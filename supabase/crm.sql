-- Al Ghazi CRM (admin panel at /admin).
-- The website's own tables `leads` and `enquiries` stay as they are. Triggers copy
-- every new row into crm_leads, and can never stop the website from saving it.
-- Only signed-in people listed in crm_members can read or change anything here.

create schema if not exists crm_private;
revoke all on schema crm_private from public;
grant usage on schema crm_private to authenticated;

-- ---------------------------------------------------------------- people
create table public.crm_members (
  email text primary key check (email = lower(btrim(email)) and position('@' in email) > 1),
  name text not null check (char_length(name) between 1 and 80),
  role text not null check (role in ('admin','owner','sales')),
  user_id uuid unique references auth.users(id) on delete set null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create function crm_private.role() returns text language sql stable security definer set search_path = '' as
$$ select m.role from public.crm_members m where m.user_id = (select auth.uid()) and m.active $$;

create function crm_private.is_boss() returns boolean language sql stable security definer set search_path = '' as
$$ select coalesce(crm_private.role() in ('admin','owner'), false) $$;

create function crm_private.actor() returns text language sql stable security definer set search_path = '' as
$$ select coalesce(nullif(current_setting('crm.actor', true), ''), (select m.name from public.crm_members m where m.user_id = (select auth.uid())), 'System') $$;

-- Links a login to its line in crm_members the first time the person signs in.
-- Works only for a confirmed email, so nobody can take a place by signing up with someone's address.
create function public.crm_claim() returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare v_mail text; v_member public.crm_members;
begin
  select lower(u.email) into v_mail from auth.users u where u.id = (select auth.uid()) and u.email_confirmed_at is not null;
  if v_mail is null then return null; end if;
  update public.crm_members set user_id = (select auth.uid()) where email = v_mail and user_id is null;
  select * into v_member from public.crm_members where user_id = (select auth.uid()) and active;
  if not found then return null; end if;
  return jsonb_build_object('email', v_member.email, 'name', v_member.name, 'role', v_member.role);
end $$;

-- ---------------------------------------------------------------- leads
create function crm_private.rank(s text) returns int language sql immutable set search_path = '' as
$$ select case s when 'new' then 0 when 'contacted' then 1 when 'interested' then 2 when 'quoted' then 3 when 'visit_booked' then 4 when 'visited' then 5 when 'won' then 6 else -1 end $$;

create function crm_private.stage_name(s text) returns text language sql immutable set search_path = '' as
$$ select case s when 'new' then 'New' when 'contacted' then 'Contacted' when 'interested' then 'Interested' when 'quoted' then 'Quote sent' when 'visit_booked' then 'Visit booked' when 'visited' then 'Visited' when 'won' then 'Won' else 'Not going ahead' end $$;

create table public.crm_leads (
  id bigint generated always as identity primary key,
  name text not null default 'No name' check (char_length(name) between 1 and 160),
  phone text check (phone ~ '^\+\d{8,15}$'),
  email text check (char_length(email) <= 200),
  language text not null default 'en' check (language in ('en','ar','hi')),
  emirate text check (char_length(emirate) <= 60),
  place text check (char_length(place) <= 300),
  area_bucket text check (area_bucket in ('under_5','5_15','15_30','over_30')),
  area_sqm numeric(8,2) check (area_sqm > 0 and area_sqm <= 10000),
  timeline text check (timeline in ('within_2_weeks','within_1_month','in_2_3_months','just_checking')),
  product text not null default 'smart_film' check (product in ('smart_film','film_only','frosted','car_tint','home_automation','other')),
  request text check (char_length(request) <= 4500),
  source text not null default 'manual' check (source in ('meta_form','whatsapp','website','manual','import')),
  campaign_id text, campaign_name text, adset_id text, ad_id text, ad_name text, form_id text,
  meta_lead_id text unique,
  platform text,
  status text not null default 'new' check (status in ('new','contacted','interested','quoted','visit_booked','visited','won','lost')),
  status_since timestamptz not null default now(),
  reached int not null default 0,
  lost_reason text check (lost_reason in ('price','no_reply','timing','competitor','outside_area','just_checking','wrong_number','not_interested','other')),
  is_hot boolean not null default false,
  hot_reason text check (char_length(hot_reason) <= 200),
  hot_since timestamptz,
  ai_enabled boolean not null default true,
  opted_out boolean not null default false,
  estimate_aed numeric(12,2),
  won_aed numeric(12,2),
  won_at timestamptz,
  assigned_to text references public.crm_members(email) on update cascade on delete set null,
  notes text not null default '' check (char_length(notes) <= 8000),
  first_contact_at timestamptz,
  last_contact_at timestamptz,
  last_customer_msg_at timestamptz,
  followups_sent int not null default 0,
  next_followup_at timestamptz,
  imported boolean not null default false,
  example boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  waiting boolean generated always as (last_customer_msg_at is not null and (last_contact_at is null or last_customer_msg_at > last_contact_at)) stored,
  score int generated always as (
    (case timeline when 'within_2_weeks' then 4 when 'within_1_month' then 3 when 'in_2_3_months' then 1 else 0 end)
    + (case when area_sqm > 30 or (area_sqm is null and area_bucket = 'over_30') then 4
            when area_sqm > 15 or (area_sqm is null and area_bucket = '15_30') then 3
            when area_sqm > 5 or (area_sqm is null and area_bucket = '5_15') then 2
            when area_sqm is not null or area_bucket is not null then 1 else 0 end)
  ) stored,
  check (lost_reason is null or status = 'lost')
);
create unique index crm_leads_phone on public.crm_leads (phone, example) where phone is not null;
create index crm_leads_status on public.crm_leads (example, status, created_at desc);
create index crm_leads_call on public.crm_leads (example, is_hot desc, score desc, created_at desc);
create index crm_leads_assigned on public.crm_leads (assigned_to);

create table public.crm_events (
  id bigint generated always as identity primary key,
  lead_id bigint not null references public.crm_leads(id) on delete cascade,
  kind text not null check (kind in ('created','request','status','call','note','message','quote','visit','question','photo')),
  body text not null check (char_length(body) <= 4500),
  actor text not null default 'System',
  created_at timestamptz not null default now()
);
create index crm_events_lead on public.crm_events (lead_id, created_at desc);

create table public.crm_messages (
  id bigint generated always as identity primary key,
  lead_id bigint not null references public.crm_leads(id) on delete cascade,
  direction text not null check (direction in ('in','out')),
  sender text not null check (sender in ('customer','ai','team','system')),
  kind text not null default 'text' check (kind in ('text','template','image','document','button')),
  body text not null default '' check (char_length(body) <= 4500),
  buttons jsonb,
  media_url text,
  wa_message_id text unique,
  status text not null default 'by_hand' check (status in ('by_hand','sent','delivered','read','failed','received')),
  created_at timestamptz not null default now()
);
create index crm_messages_lead on public.crm_messages (lead_id, created_at);

create table public.crm_photos (
  id bigint generated always as identity primary key,
  lead_id bigint not null references public.crm_leads(id) on delete cascade,
  path text not null unique,
  created_at timestamptz not null default now()
);
create index crm_photos_lead on public.crm_photos (lead_id);

create table public.crm_appointments (
  id bigint generated always as identity primary key,
  lead_id bigint not null references public.crm_leads(id) on delete cascade,
  kind text not null check (kind in ('site_visit','installation')),
  starts_at timestamptz not null,
  address text not null default '' check (char_length(address) <= 300),
  status text not null default 'booked' check (status in ('booked','done','cancelled','no_show')),
  notes text not null default '' check (char_length(notes) <= 2000),
  created_at timestamptz not null default now()
);
create index crm_appointments_when on public.crm_appointments (starts_at);
create index crm_appointments_lead on public.crm_appointments (lead_id);

create sequence crm_private.quote_no;
create table public.crm_quotes (
  id bigint generated always as identity primary key,
  number text not null unique,
  lead_id bigint not null references public.crm_leads(id) on delete cascade,
  items jsonb not null check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) between 1 and 40),
  subtotal numeric(12,2) not null check (subtotal >= 0),
  vat_percent numeric(5,2),
  vat numeric(12,2) not null default 0,
  total numeric(12,2) not null check (total >= 0),
  valid_until date,
  terms text not null default '' check (char_length(terms) <= 4000),
  status text not null default 'draft' check (status in ('draft','sent','accepted','rejected')),
  needs_approval boolean not null default false,
  approved_by text,
  sent_at timestamptz,
  token uuid not null unique default gen_random_uuid(),
  created_at timestamptz not null default now()
);
create index crm_quotes_lead on public.crm_quotes (lead_id);

create table public.crm_questions (
  id bigint generated always as identity (start with 101) primary key,
  lead_id bigint references public.crm_leads(id) on delete cascade,
  question text not null check (char_length(question) between 1 and 2000),
  answer text check (char_length(answer) <= 4000),
  status text not null default 'open' check (status in ('open','answered','expired')),
  saved_to_kb boolean not null default false,
  asked_at timestamptz not null default now(),
  answered_at timestamptz,
  answered_by text
);
create index crm_questions_lead on public.crm_questions (lead_id);

create table public.crm_knowledge (
  id bigint generated always as identity primary key,
  category text not null check (category in ('price','product','faq','objection','policy','area')),
  title text not null check (char_length(title) between 1 and 200),
  content text not null check (char_length(content) between 1 and 4000),
  active boolean not null default true,
  updated_by text not null default 'System',
  updated_at timestamptz not null default now()
);

create table public.crm_templates (
  id bigint generated always as identity primary key,
  name text not null unique check (char_length(name) between 1 and 120),
  purpose text not null default 'other' check (purpose in ('first','followup','quote','visit','old_leads','other')),
  category text not null default 'utility' check (category in ('marketing','utility')),
  language text not null default 'en' check (language in ('en','ar','hi')),
  body text not null check (char_length(body) between 1 and 1024),
  buttons jsonb not null default '[]',
  meta_status text not null default 'draft' check (meta_status in ('draft','pending','approved','rejected')),
  updated_at timestamptz not null default now()
);

create table public.crm_campaigns (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 120),
  template_id bigint references public.crm_templates(id) on delete set null,
  filters jsonb not null default '{}',
  per_day int not null default 50 check (per_day between 1 and 1000),
  status text not null default 'draft' check (status in ('draft','running','paused','done')),
  example boolean not null default false,
  created_at timestamptz not null default now()
);
create index crm_campaigns_template on public.crm_campaigns (template_id);
create table public.crm_campaign_sends (
  campaign_id bigint not null references public.crm_campaigns(id) on delete cascade,
  lead_id bigint not null references public.crm_leads(id) on delete cascade,
  status text not null default 'sent' check (status in ('sent','delivered','read','replied','failed')),
  sent_at timestamptz not null default now(),
  primary key (campaign_id, lead_id)
);
create index crm_campaign_sends_lead on public.crm_campaign_sends (lead_id);

create table public.crm_ai_logs (
  id bigint generated always as identity primary key,
  lead_id bigint references public.crm_leads(id) on delete cascade,
  input text not null default '', tools jsonb not null default '[]', output text not null default '',
  tokens int not null default 0, cost_usd numeric(10,5) not null default 0,
  created_at timestamptz not null default now()
);
create index crm_ai_logs_lead on public.crm_ai_logs (lead_id);

create table public.crm_ad_spend (
  day date not null,
  campaign text not null check (char_length(campaign) between 1 and 200),
  spend_aed numeric(10,2) not null check (spend_aed >= 0),
  example boolean not null default false,
  primary key (day, campaign, example)
);

create table public.crm_settings (
  key text primary key check (key in ('followup','quote')),
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create table crm_private.intake_key (
  only_one boolean primary key default true check (only_one),
  hash text not null, created_at timestamptz not null default now(), last_used_at timestamptz
);

-- ---------------------------------------------------------------- what happens by itself
create function crm_private.say(p_lead bigint, p_kind text, p_body text, p_at timestamptz default now()) returns void
language sql volatile security definer set search_path = '' as
$$ insert into public.crm_events (lead_id, kind, body, actor, created_at) values (p_lead, p_kind, left(p_body, 4500), crm_private.actor(), p_at) $$;

create function crm_private.lead_before() returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  if new.status is distinct from old.status then
    new.status_since := now();
    new.reached := greatest(old.reached, crm_private.rank(new.status));
    if new.status <> 'lost' then new.lost_reason := null; end if;
    if new.status = 'won' then new.won_at := coalesce(new.won_at, now()); else new.won_at := null; new.won_aed := null; end if;
    if new.status in ('won','lost') then new.is_hot := false; new.next_followup_at := null; end if;
  end if;
  if new.is_hot and not old.is_hot then new.hot_since := now(); end if;
  if not new.is_hot then new.hot_since := null; new.hot_reason := null; end if;
  return new;
end $$;
create trigger crm_lead_before before update on public.crm_leads for each row execute function crm_private.lead_before();

create function crm_private.lead_after() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.status is distinct from old.status then
    perform crm_private.say(new.id, 'status', case when new.status = 'lost' then 'Marked as not going ahead' else 'Moved to ' || crm_private.stage_name(new.status) end);
  end if;
  return null;
end $$;
create trigger crm_lead_after after update on public.crm_leads for each row execute function crm_private.lead_after();

create function crm_private.message_after() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.direction = 'in' then
    update public.crm_leads set last_customer_msg_at = greatest(last_customer_msg_at, new.created_at), next_followup_at = null, followups_sent = 0,
      status = case when status = 'new' then 'contacted' else status end where id = new.lead_id;
  else
    update public.crm_leads set last_contact_at = greatest(last_contact_at, new.created_at), first_contact_at = coalesce(first_contact_at, new.created_at),
      status = case when status = 'new' then 'contacted' else status end where id = new.lead_id;
  end if;
  return null;
end $$;
create trigger crm_message_after after insert on public.crm_messages for each row execute function crm_private.message_after();

create function crm_private.next_try(p_count int) returns timestamptz language plpgsql stable security definer set search_path = '' as $$
declare v_days jsonb;
begin
  select value -> 'days' into v_days from public.crm_settings where key = 'followup';
  v_days := coalesce(v_days, '[1,3]');
  if p_count > jsonb_array_length(v_days) then return null; end if;
  return ((now() at time zone 'Asia/Dubai')::date + (v_days ->> (p_count - 1))::int + time '09:00') at time zone 'Asia/Dubai';
end $$;

create function crm_private.appointment_after() returns trigger language plpgsql security definer set search_path = '' as $$
declare v_what text := case new.kind when 'site_visit' then 'Site visit' else 'Installation' end;
        v_when text := to_char(new.starts_at at time zone 'Asia/Dubai', 'FMDD Mon, HH24:MI');
begin
  if tg_op = 'INSERT' then
    perform crm_private.say(new.lead_id, 'visit', v_what || ' booked for ' || v_when);
    if new.kind = 'site_visit' and new.status = 'booked' then
      update public.crm_leads set status = case when crm_private.rank(status) between 0 and 3 then 'visit_booked' else status end, is_hot = false, next_followup_at = null where id = new.lead_id;
    end if;
  elsif new.status is distinct from old.status then
    perform crm_private.say(new.lead_id, 'visit', v_what || ' on ' || v_when || ': ' || case new.status when 'done' then 'done' when 'cancelled' then 'cancelled' when 'no_show' then 'customer was not there' else 'booked again' end);
    if new.kind = 'site_visit' and new.status = 'done' then
      update public.crm_leads set status = case when crm_private.rank(status) between 0 and 4 then 'visited' else status end, is_hot = status not in ('won','lost'), hot_reason = 'Visited, not decided yet' where id = new.lead_id;
    end if;
  elsif new.starts_at is distinct from old.starts_at then
    perform crm_private.say(new.lead_id, 'visit', v_what || ' moved to ' || v_when);
  end if;
  return null;
end $$;
create trigger crm_appointment_after after insert or update on public.crm_appointments for each row execute function crm_private.appointment_after();

create function crm_private.quote_before() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select l.example from public.crm_leads l where l.id = new.lead_id) then
    new.number := 'AG-Q-X' || lpad((select count(*) + 1 from public.crm_quotes q where q.number like 'AG-Q-X%')::text, 3, '0');
  else
    new.number := 'AG-Q-' || lpad(nextval('crm_private.quote_no')::text, 4, '0');
  end if;
  return new;
end $$;
create trigger crm_quote_before before insert on public.crm_quotes for each row execute function crm_private.quote_before();

create function crm_private.quote_after() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' and new.status = 'draft' then perform crm_private.say(new.lead_id, 'quote', 'Quote ' || new.number || ' made, AED ' || to_char(new.total, 'FM999,999,990')); end if;
  if new.status <> 'draft' and (tg_op = 'INSERT' or new.status is distinct from old.status) then
    perform crm_private.say(new.lead_id, 'quote', 'Quote ' || new.number || case new.status when 'sent' then ' sent' when 'accepted' then ' accepted' else ' refused' end);
    if new.status = 'sent' then
      update public.crm_leads set status = case when crm_private.rank(status) between 0 and 2 then 'quoted' else status end, estimate_aed = new.total,
        last_contact_at = now(), first_contact_at = coalesce(first_contact_at, now()), followups_sent = 0, is_hot = false, next_followup_at = case when status in ('won','lost','visit_booked') then next_followup_at else crm_private.next_try(1) end where id = new.lead_id;
    elsif new.status = 'accepted' then
      update public.crm_leads set is_hot = true, hot_reason = 'Accepted the quote' where id = new.lead_id and status not in ('won','lost');
    end if;
  end if;
  return null;
end $$;
create trigger crm_quote_after after insert or update on public.crm_quotes for each row execute function crm_private.quote_after();

-- ---------------------------------------------------------------- after a call
create function public.crm_outcome(p_lead bigint, p_outcome text, p_reason text default null, p_value numeric default null) returns void
language plpgsql volatile security invoker set search_path = '' as $$
declare v_lead public.crm_leads; v_next timestamptz;
begin
  select * into v_lead from public.crm_leads where id = p_lead for update;
  if not found then raise exception 'Lead not found'; end if;
  if p_outcome = 'no_answer' then
    v_next := crm_private.next_try(v_lead.followups_sent + 1);
    -- Someone we already visit is never given up by itself
    if v_next is null and crm_private.rank(v_lead.status) >= 4 then v_next := now() + interval '7 days'; end if;
    perform crm_private.say(p_lead, 'call', case when v_next is null then 'Called, no answer. That was the last try' else 'Called, no answer. Next try ' || to_char(v_next at time zone 'Asia/Dubai', 'FMDD Mon') end);
    update public.crm_leads set last_contact_at = now(), first_contact_at = coalesce(first_contact_at, now()), followups_sent = followups_sent + 1, next_followup_at = v_next,
      status = case when v_next is null then 'lost' when status = 'new' then 'contacted' else status end,
      lost_reason = case when v_next is null then 'no_reply' end where id = p_lead;
  elsif p_outcome = 'interested' then
    perform crm_private.say(p_lead, 'call', 'Talked, the customer is interested');
    update public.crm_leads set last_contact_at = now(), first_contact_at = coalesce(first_contact_at, now()), followups_sent = 0, next_followup_at = crm_private.next_try(1),
      status = case when crm_private.rank(status) between 0 and 1 then 'interested' else status end where id = p_lead;
  elsif p_outcome = 'won' then
    update public.crm_leads set last_contact_at = now(), first_contact_at = coalesce(first_contact_at, now()), status = 'won', won_aed = coalesce(p_value, v_lead.estimate_aed) where id = p_lead;
  elsif p_outcome = 'lost' then
    update public.crm_leads set last_contact_at = case when p_reason = 'wrong_number' then last_contact_at else now() end, first_contact_at = coalesce(first_contact_at, now()), status = 'lost', lost_reason = coalesce(p_reason, 'other') where id = p_lead;
  elsif p_outcome = 'reopen' then
    update public.crm_leads set status = 'contacted', followups_sent = 0, next_followup_at = null where id = p_lead;
  else raise exception 'Unknown outcome'; end if;
end $$;

-- ---------------------------------------------------------------- leads coming in
create function crm_private.clean_phone(p text) returns text language plpgsql immutable set search_path = '' as $$
declare v text := regexp_replace(coalesce(p, ''), '[^0-9+]', '', 'g'); d text;
begin
  d := replace(v, '+', '');
  if left(v, 1) = '+' then null;
  elsif left(d, 2) = '00' then d := substr(d, 3);
  elsif left(d, 1) = '0' then d := '971' || substr(d, 2);
  elsif d ~ '^5\d{8}$' then d := '971' || d; end if;
  if left(d, 4) = '9710' then d := '971' || substr(d, 5); end if;
  return case when d ~ '^\d{8,15}$' then '+' || d end;
end $$;

create function crm_private.add_leads(p_rows jsonb, p_source text, p_imported boolean) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare r jsonb; v_phone text; v_id bigint; v_new int := 0; v_again int := 0; v_skip int := 0; v_at timestamptz; v_area text; v_time text; v_raw text; v_ad text;
begin
  if jsonb_typeof(p_rows) <> 'array' or jsonb_array_length(p_rows) > 2000 then raise exception 'Send a list of at most 2000 leads'; end if;
  for r in select x from jsonb_array_elements(p_rows) x order by x ->> 'created_time' nulls last loop
    if nullif(r ->> 'id', '') is not null and exists (select 1 from public.crm_leads where meta_lead_id = r ->> 'id') then v_skip := v_skip + 1; continue; end if;
    v_phone := crm_private.clean_phone(regexp_replace(coalesce(r ->> 'phone', ''), '^p:', ''));
    if v_phone is null and nullif(btrim(r ->> 'name'), '') is null then v_skip := v_skip + 1; continue; end if;
    begin v_at := least(coalesce(nullif(r ->> 'created_time', '')::timestamptz, now()), now()); exception when others then v_at := now(); end;
    v_raw := lower(coalesce(r ->> 'area', ''));
    v_area := case when v_raw ~ '(under|less).*5' then 'under_5' when v_raw ~ '15.*30' then '15_30' when v_raw ~ '5.*15' then '5_15' when v_raw ~ '30' then 'over_30' end;
    v_raw := lower(coalesce(r ->> 'timeline', ''));
    v_time := case when v_raw ~ '2.*week' then 'within_2_weeks' when v_raw ~ '2.*3.*month' then 'in_2_3_months' when v_raw ~ '1.*month' then 'within_1_month' when v_raw ~ 'check' then 'just_checking' end;
    v_ad := left(nullif(r ->> 'ad_name', ''), 200);
    v_id := null;
    if v_phone is not null then select id into v_id from public.crm_leads where phone = v_phone and not example; end if;
    if v_id is not null then
      v_again := v_again + 1;
      perform crm_private.say(v_id, 'request', 'Asked again' || coalesce(' from the ad "' || v_ad || '"', ''), v_at);
      update public.crm_leads set area_bucket = coalesce(v_area, area_bucket), timeline = coalesce(v_time, timeline),
        status = case when status = 'lost' and not p_imported then 'new' else status end, next_followup_at = null where id = v_id;
      continue;
    end if;
    insert into public.crm_leads (name, phone, email, language, emirate, area_bucket, timeline, product, request, source, campaign_id, campaign_name, adset_id, ad_id, ad_name, form_id, meta_lead_id, platform, imported, created_at, status_since)
    values (left(coalesce(nullif(btrim(r ->> 'name'), ''), 'No name'), 160), v_phone, left(nullif(r ->> 'email', ''), 200), case when r ->> 'language' in ('ar','hi') then r ->> 'language' else 'en' end,
      left(nullif(replace(initcap(replace(coalesce(r ->> 'emirate', ''), '_', ' ')), 'Al-', 'Al '), ''), 60), v_area, v_time,
      case when r ->> 'product' in ('film_only','frosted','car_tint','home_automation','other') then r ->> 'product' else 'smart_film' end,
      left(nullif(r ->> 'request', ''), 4500), p_source, r ->> 'campaign_id', left(r ->> 'campaign_name', 200), r ->> 'adset_id', r ->> 'ad_id', v_ad, r ->> 'form_id', nullif(r ->> 'id', ''), r ->> 'platform', p_imported, v_at, v_at)
    returning id into v_id;
    v_new := v_new + 1;
    perform crm_private.say(v_id, 'created', case p_source when 'meta_form' then 'Filled the ' || case when r ->> 'platform' = 'ig' then 'Instagram' else 'Facebook' end || ' form' || coalesce(' from the ad "' || v_ad || '"', '') when 'whatsapp' then 'Wrote on WhatsApp' when 'website' then 'Came from the website' else 'Added to the CRM' end, v_at);
  end loop;
  return jsonb_build_object('added', v_new, 'again', v_again, 'skipped', v_skip);
end $$;

create function public.crm_import(p_rows jsonb, p_source text default 'import') returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  if crm_private.role() is null then raise exception 'Not allowed'; end if;
  return crm_private.add_leads(p_rows, case when p_source = 'meta_form' then 'meta_form' else 'import' end, true);
end $$;

-- For Make / Facebook Lead Ads. The key is made in the CRM settings; only its hash is kept.
create function public.crm_intake(p_key text, p_rows jsonb) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  update crm_private.intake_key set last_used_at = now() where hash = encode(sha256(convert_to(coalesce(p_key, ''), 'UTF8')), 'hex');
  if not found then raise exception 'Wrong key' using errcode = '42501'; end if;
  return crm_private.add_leads(p_rows, 'meta_form', false);
end $$;
create function public.crm_new_intake_key() returns text language plpgsql volatile security definer set search_path = '' as $$
declare v text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
begin
  if not crm_private.is_boss() then raise exception 'Not allowed'; end if;
  insert into crm_private.intake_key (hash) values (encode(sha256(convert_to(v, 'UTF8')), 'hex'))
    on conflict (only_one) do update set hash = excluded.hash, created_at = now(), last_used_at = null;
  return v;
end $$;
create function public.crm_intake_info() returns jsonb language sql stable security definer set search_path = '' as
$$ select jsonb_build_object('created_at', k.created_at, 'last_used_at', k.last_used_at) from crm_private.intake_key k where crm_private.role() is not null $$;

create function crm_private.product_code(p text) returns text language sql immutable set search_path = '' as
$$ select case when p ilike '%tint%' then 'car_tint' when p ilike '%automation%' then 'home_automation' when p ilike '%frosted%' then 'frosted' when p ilike '%smart film%' or p ilike '%smart glass%' then 'smart_film' else 'other' end $$;

-- A new order, quote request, booking or message from the website.
create function crm_private.from_website() returns trigger language plpgsql security definer set search_path = '' as $$
declare j jsonb := to_jsonb(new); v_id bigint; v_text text; v_phone text; v_hot text; v_area numeric; v_name text;
begin
  begin
    v_phone := crm_private.clean_phone(new.phone);
    v_name := case when new.name = 'Not given' then 'No name' else btrim(new.name) end;
    if tg_table_name = 'leads' then
      v_area := (j ->> 'area_sqm')::numeric;
      if j ->> 'kind' = 'order' then
        v_text := 'Order ' || (j ->> 'reference') || ': ' || new.product || ', ' || (j ->> 'colour') || ', ' || trim_scale(v_area) || ' sq.m, ' || case when (j ->> 'installation')::boolean then 'with installation' else 'film only' end || ', AED ' || to_char((j ->> 'estimate_aed')::numeric, 'FM999,999,990');
        v_hot := 'Ordered on the website';
      elsif new.product ilike '%site visit%' then v_text := 'Site visit request ' || (j ->> 'reference') || ': ' || new.product; v_hot := 'Wants a site visit';
      elsif new.product ilike '%tint%(%' then v_text := 'Car tint booking ' || (j ->> 'reference') || ': ' || new.product; v_hot := 'Wants to book car tint';
      else v_text := 'Quote request ' || (j ->> 'reference') || ': ' || new.product; v_hot := 'Asked for a quote on the website'; end if;
    else
      v_text := 'Message about ' || new.product || coalesce(': ' || (j ->> 'message'), '');
      v_hot := 'Wrote on the website';
    end if;
    select id into v_id from public.crm_leads where phone = v_phone and not example;
    if v_id is null then
      insert into public.crm_leads (name, phone, email, language, emirate, area_sqm, product, request, source, estimate_aed, is_hot, hot_reason, hot_since, created_at, status_since)
      values (left(v_name, 160), v_phone, left(j ->> 'email', 200), new.locale, j ->> 'emirate', v_area, case when (j ->> 'installation') = 'false' then 'film_only' else crm_private.product_code(new.product) end,
        left(v_text, 4500), 'website', (j ->> 'estimate_aed')::numeric, true, v_hot, new.created_at, new.created_at, new.created_at) returning id into v_id;
      insert into public.crm_events (lead_id, kind, body, actor, created_at) values (v_id, 'created', 'Came from the website', 'Website', new.created_at);
    else
      update public.crm_leads set request = left(v_text, 4500), area_sqm = coalesce(v_area, area_sqm), emirate = coalesce(emirate, j ->> 'emirate'), email = coalesce(email, j ->> 'email'),
        name = case when name = 'No name' then left(v_name, 160) else name end, estimate_aed = coalesce((j ->> 'estimate_aed')::numeric, estimate_aed),
        status = case when status = 'lost' then 'new' else status end, next_followup_at = null where id = v_id;
      update public.crm_leads set is_hot = true, hot_reason = v_hot where id = v_id;
    end if;
    insert into public.crm_events (lead_id, kind, body, actor, created_at) values (v_id, 'request', left(v_text, 4500), 'Website', new.created_at);
  exception when others then
    raise warning 'CRM copy failed: %', sqlerrm;
  end;
  return null;
end $$;
create trigger crm_from_website after insert on public.leads for each row execute function crm_private.from_website();
create trigger crm_from_website after insert on public.enquiries for each row execute function crm_private.from_website();

-- ---------------------------------------------------------------- lists with the lead's name
create view public.crm_v_appointments with (security_invoker = true) as
  select a.*, l.name, l.phone, l.emirate, l.area_sqm, l.area_bucket, l.product, l.example from public.crm_appointments a join public.crm_leads l on l.id = a.lead_id;
create view public.crm_v_quotes with (security_invoker = true) as
  select q.*, l.name, l.phone, l.emirate, l.email, l.example from public.crm_quotes q join public.crm_leads l on l.id = q.lead_id;
create view public.crm_v_questions with (security_invoker = true) as
  select q.*, l.name, coalesce(l.example, false) as example from public.crm_questions q left join public.crm_leads l on l.id = q.lead_id;
create view public.crm_v_chats with (security_invoker = true) as
  select l.id, l.name, l.emirate, l.waiting, l.status, l.example, m.body as last_body, m.direction as last_direction, m.sender as last_sender, m.kind as last_kind, m.created_at as last_at
  from public.crm_leads l join lateral (select * from public.crm_messages x where x.lead_id = l.id order by x.created_at desc, x.id desc limit 1) m on true;

-- ---------------------------------------------------------------- numbers
create function public.crm_numbers(p_from date, p_to date, p_example boolean) returns jsonb language sql stable security invoker set search_path = '' as $$
  with l as (select *, (created_at at time zone 'Asia/Dubai')::date as d from public.crm_leads where example = p_example),
  r as (select * from l where d between p_from and p_to),
  w as (select * from public.crm_leads where example = p_example and status = 'won' and (won_at at time zone 'Asia/Dubai')::date between p_from and p_to),
  s as (select * from public.crm_ad_spend where example = p_example and day between p_from and p_to),
  g as (
    select 'ad' as g, coalesce(ad_name, 'Not from an ad') as k, r.* from r union all select 'source', source, r.* from r union all
    select 'emirate', coalesce(emirate, 'Not known'), r.* from r union all select 'area', coalesce(area_bucket, case when area_sqm > 30 then 'over_30' when area_sqm > 15 then '15_30' when area_sqm > 5 then '5_15' when area_sqm > 0 then 'under_5' else 'unknown' end), r.* from r union all
    select 'timeline', coalesce(timeline, 'unknown'), r.* from r
  ),
  gs as (select g, k, count(*) as leads, count(*) filter (where first_contact_at is not null or reached > 0) as contacted, count(*) filter (where reached >= 3) as quoted, count(*) filter (where reached >= 5) as visited, count(*) filter (where status = 'won') as won from g group by g, k)
  select jsonb_build_object(
    'leads', (select count(*) from r),
    'contacted', (select count(*) from r where first_contact_at is not null or reached > 0),
    'interested', (select count(*) from r where reached >= 2),
    'quoted', (select count(*) from r where reached >= 3),
    'booked', (select count(*) from r where reached >= 4),
    'visited', (select count(*) from r where reached >= 5),
    'jobs', (select count(*) from w),
    'jobs_aed', (select coalesce(sum(won_aed), 0) from w),
    'spend', (select sum(spend_aed) from s),
    'ad_leads', (select count(*) from r where source = 'meta_form'),
    'reply_min', (select round((extract(epoch from percentile_cont(0.5) within group (order by first_contact_at - created_at)) / 60)::numeric) from r where first_contact_at is not null and not imported),
    'days', (select jsonb_agg(jsonb_build_object('d', x::date, 'n', (select count(*) from r where r.d = x::date)) order by x) from generate_series(greatest(p_from, p_to - 120)::timestamp, p_to::timestamp, interval '1 day') x),
    'lost', (select coalesce(jsonb_agg(jsonb_build_object('k', k, 'n', n) order by n desc), '[]') from (select coalesce(lost_reason, 'other') k, count(*) n from r where status = 'lost' group by 1) z),
    'groups', (select coalesce(jsonb_agg(to_jsonb(gs) order by gs.leads desc, gs.k), '[]') from gs)
  )
$$;

create function public.crm_today(p_example boolean) returns jsonb language sql stable security invoker set search_path = '' as $$
  with l as (select * from public.crm_leads where example = p_example),
  o as (select * from l where status not in ('won','lost') and not opted_out),
  c as (select id, name, phone, emirate, place, area_sqm, area_bucket, timeline, status, is_hot, hot_reason, hot_since, estimate_aed, created_at, followups_sent, next_followup_at, waiting, product, request, language from o
        where (next_followup_at is null or next_followup_at <= now()) and (is_hot or status in ('new','contacted','interested','quoted')) order by is_hot desc, waiting desc, score desc, created_at desc limit 6)
  select jsonb_build_object(
    'counts', (select coalesce(jsonb_object_agg(status, n), '{}') from (select status, count(*) n from l group by status) z),
    'call', (select coalesce(jsonb_agg(to_jsonb(c)), '[]') from c),
    'hot', (select count(*) from o where is_hot),
    'due', (select count(*) from o where next_followup_at <= now()),
    'waiting', (select count(*) from l where waiting),
    'questions', (select count(*) from public.crm_v_questions where status = 'open' and example = p_example),
    'visits', (select coalesce(jsonb_agg(to_jsonb(a) order by a.starts_at), '[]') from public.crm_v_appointments a where a.example = p_example and a.status = 'booked' and (a.starts_at at time zone 'Asia/Dubai')::date = (now() at time zone 'Asia/Dubai')::date),
    'question', (select to_jsonb(q) from public.crm_v_questions q where q.status = 'open' and q.example = p_example order by q.asked_at limit 1)
  )
$$;

create function public.crm_badges(p_example boolean) returns jsonb language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object('chats', (select count(*) from public.crm_leads where example = p_example and waiting), 'questions', (select count(*) from public.crm_v_questions where status = 'open' and example = p_example))
$$;

-- The page a customer opens from the WhatsApp link. Only a sent quote, only with its long random code.
create function public.crm_public_quote(p_token uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('number', q.number, 'name', l.name, 'emirate', l.emirate, 'items', q.items, 'subtotal', q.subtotal, 'vat_percent', q.vat_percent, 'vat', q.vat, 'total', q.total, 'valid_until', q.valid_until, 'terms', q.terms, 'created_at', q.created_at,
    'trn', (select value ->> 'trn' from public.crm_settings where key = 'quote'))
  from public.crm_quotes q join public.crm_leads l on l.id = q.lead_id where q.token = p_token and q.status <> 'draft'
$$;

-- ---------------------------------------------------------------- who may do what
do $$ declare t text; begin
  foreach t in array array['crm_members','crm_leads','crm_events','crm_messages','crm_photos','crm_appointments','crm_quotes','crm_questions','crm_knowledge','crm_templates','crm_campaigns','crm_campaign_sends','crm_ai_logs','crm_ad_spend','crm_settings'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('create policy "Team can read" on public.%I for select to authenticated using ((select crm_private.role()) is not null)', t);
  end loop;
  foreach t in array array['crm_leads','crm_events','crm_messages','crm_photos','crm_appointments','crm_quotes','crm_questions','crm_knowledge','crm_templates','crm_campaigns','crm_campaign_sends','crm_ai_logs'] loop
    execute format('create policy "Team can add" on public.%I for insert to authenticated with check ((select crm_private.role()) is not null)', t);
    execute format('create policy "Team can change" on public.%I for update to authenticated using ((select crm_private.role()) is not null) with check ((select crm_private.role()) is not null)', t);
    execute format('create policy "Owner can delete" on public.%I for delete to authenticated using ((select crm_private.is_boss()))', t);
  end loop;
  foreach t in array array['crm_members','crm_ad_spend','crm_settings'] loop
    execute format('create policy "Owner can add" on public.%I for insert to authenticated with check ((select crm_private.is_boss()))', t);
    execute format('create policy "Owner can change" on public.%I for update to authenticated using ((select crm_private.is_boss())) with check ((select crm_private.is_boss()))', t);
    execute format('create policy "Owner can delete" on public.%I for delete to authenticated using ((select crm_private.is_boss()))', t);
  end loop;
end $$;
revoke all on public.crm_v_appointments, public.crm_v_quotes, public.crm_v_questions, public.crm_v_chats from anon, authenticated;
grant select on public.crm_v_appointments, public.crm_v_quotes, public.crm_v_questions, public.crm_v_chats to authenticated;
alter table crm_private.intake_key enable row level security;

revoke execute on all functions in schema crm_private from public, anon, authenticated;
grant execute on function crm_private.role(), crm_private.is_boss(), crm_private.actor(), crm_private.rank(text), crm_private.stage_name(text), crm_private.next_try(int), crm_private.say(bigint, text, text, timestamptz) to authenticated;
revoke execute on function public.crm_claim(), public.crm_outcome(bigint, text, text, numeric), public.crm_import(jsonb, text), public.crm_intake(text, jsonb), public.crm_new_intake_key(), public.crm_intake_info(), public.crm_numbers(date, date, boolean), public.crm_today(boolean), public.crm_badges(boolean), public.crm_public_quote(uuid) from public, anon, authenticated;
grant execute on function public.crm_claim(), public.crm_outcome(bigint, text, text, numeric), public.crm_import(jsonb, text), public.crm_new_intake_key(), public.crm_intake_info(), public.crm_numbers(date, date, boolean), public.crm_today(boolean), public.crm_badges(boolean) to authenticated;
grant execute on function public.crm_intake(text, jsonb), public.crm_public_quote(uuid) to anon, authenticated;

insert into storage.buckets (id, name, public) values ('crm-photos', 'crm-photos', false) on conflict (id) do nothing;
create policy "CRM team reads photos" on storage.objects for select to authenticated using (bucket_id = 'crm-photos' and (select crm_private.role()) is not null);
create policy "CRM team adds photos" on storage.objects for insert to authenticated with check (bucket_id = 'crm-photos' and (select crm_private.role()) is not null);
create policy "CRM team deletes photos" on storage.objects for delete to authenticated using (bucket_id = 'crm-photos' and (select crm_private.role()) is not null);

-- ---------------------------------------------------------------- first content (facts confirmed by the owner)
insert into public.crm_settings (key, value) values
  ('followup', '{"days": [1, 3]}'),
  ('quote', '{"valid_days": null, "advance_percent": null, "vat_percent": null, "trn": "", "terms": ""}');
insert into public.crm_knowledge (category, title, content) values
  ('price', 'Smart Film with installation', 'AED 550 per sq.m, installation included. Always call it an estimate: the final price comes after we measure.'),
  ('price', 'Transformers', 'AED 500 for one transformer. Every 10 sq.m, or part of it, needs one.'),
  ('price', 'Film only, without installation', 'AED 499 per sq.m.'),
  ('price', 'Pay in parts', 'Tabby and Tamara are available for every service and product.'),
  ('policy', 'Warranty', '3 years.'),
  ('policy', 'Discounts', 'The AI never gives a discount. It passes the customer to Ankit.'),
  ('policy', 'Site visit', 'Free for serious customers who confirmed size, emirate and time.'),
  ('product', 'What the switch does', 'On: the glass is clear. Off: the glass is private.'),
  ('area', 'Where we work', 'All emirates of the UAE.');
insert into public.crm_templates (name, purpose, category, language, body, buttons) values
  ('First message', 'first', 'marketing', 'en', 'Hi {{name}}, thank you for asking Al Ghazi Smart Film about smart film in {{emirate}}. For {{area}} the estimate is {{estimate}}, final after we measure. Shall we book a free site visit?', '["Book a visit", "Ask a question"]'),
  ('First message in Arabic', 'first', 'marketing', 'ar', 'مرحباً {{name}}، شكراً لاهتمامك بالفيلم الذكي من الغازي في {{emirate}}. السعر التقديري لمساحة {{area}} هو {{estimate}}، والسعر النهائي بعد أخذ القياسات. هل نحدد موعداً لزيارة مجانية؟', '["احجز زيارة", "لدي سؤال"]'),
  ('Follow-up, day 1', 'followup', 'marketing', 'en', 'Hi {{name}}, did you see our estimate for the smart film? We can visit for free and measure the glass. Which day suits you?', '["Book a visit", "Not now"]'),
  ('Follow-up, day 3', 'followup', 'marketing', 'en', 'Hi {{name}}, this is our last message about your smart film. If you still plan it, write to us here any time.', '["Yes, still planning", "Not now"]'),
  ('Quote', 'quote', 'utility', 'en', 'Hi {{name}}, here is your quote {{quote}} from Al Ghazi Smart Film: {{link}}', '[]'),
  ('Visit is booked', 'visit', 'utility', 'en', 'Hi {{name}}, your free site visit is booked for {{visit}}. Please send us the location pin here.', '[]'),
  ('Old leads', 'old_leads', 'marketing', 'en', 'Hi {{name}}, you asked Al Ghazi about smart film in {{emirate}}. The price with installation starts at AED 550 per sq.m. Are you still planning it?', '["Yes, send estimate", "Not now"]');
