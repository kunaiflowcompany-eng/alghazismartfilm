-- Example data for showing the CRM. Every row belongs to a lead with example = true,
-- so it never mixes with real leads. Making it again moves all dates to today.
create or replace function public.crm_example_reset() returns void language plpgsql volatile security definer set search_path = '' as $$
declare v_day date := (now() at time zone 'Asia/Dubai')::date; v_id bigint; i int; v_status text; v_at timestamptz; v_area numeric; v_ad text;
  v_first text[] := array['Ahmed','Fatima','Rohan','Maria','Yusuf','Anita','Hassan','Leila','David','Noor','Vikram','Sana','Tariq','Elena','Bilal','Meera','Samir','Aisha','John','Reem','Arjun','Dina','Faisal','Grace','Karim','Nadia','Peter','Salma','Zain','Lina'];
  v_last text[] := array['Saleh','Kapoor','Mansour','Lopez','Farooq','Menon','Hamdan','Wilson','Aziz','Shah','Darwish','Santos','Qureshi','Nasser','Iyer','Khan','Jaber','Fernandes','Rahman','Said','Verma'];
  v_em text[] := array['Dubai','Dubai','Dubai','Dubai','Dubai','Abu Dhabi','Abu Dhabi','Sharjah','Ajman','Ras Al Khaimah'];
  v_why text[] := array['no_reply','no_reply','no_reply','price','price','just_checking','just_checking','timing','not_interested','wrong_number','competitor'];
  -- how many leads stand at each stage
  v_n int[] := array[13,113,42,25,7,4,6,148]; v_st text[] := array['new','contacted','interested','quoted','visit_booked','visited','won','lost']; v_s int; v_k int := 0;
begin
  if crm_private.role() is null then raise exception 'Not allowed'; end if;
  delete from public.crm_leads where example;
  delete from public.crm_campaigns where example;
  delete from public.crm_ad_spend where example;
  perform set_config('crm.actor', 'Example', true);

  for v_s in 1..8 loop
    for i in 1..v_n[v_s] loop
      v_k := v_k + 1; v_status := v_st[v_s];
      v_at := case when v_s = 1 then now() - make_interval(mins => 20 + i * 41) else (v_day - ((v_k * 17) % 29 + 1) + time '08:00' + make_interval(mins => (v_k * 137) % 760)) at time zone 'Asia/Dubai' end;
      v_area := (array[4,8,12,16,18,22,25,35,42,60])[(v_k * 7) % 10 + 1];
      v_ad := case when v_k % 5 = 0 then 'Timelapse, real work' else 'Easy install, full privacy' end;
      insert into public.crm_leads (name, phone, emirate, area_sqm, area_bucket, timeline, source, platform, ad_name, status, reached, lost_reason, estimate_aed, won_aed, won_at, first_contact_at, last_contact_at, next_followup_at, followups_sent, created_at, status_since, example)
      values (v_first[(v_k * 7) % 30 + 1] || ' ' || v_last[(v_k * 11) % 21 + 1], '+97150000' || lpad((1000 + v_k)::text, 4, '0'), v_em[(v_k * 3) % 10 + 1], v_area,
        case when v_area < 5 then 'under_5' when v_area <= 15 then '5_15' when v_area <= 30 then '15_30' else 'over_30' end,
        (array['within_2_weeks','within_1_month','in_2_3_months','just_checking','within_2_weeks'])[v_k % 5 + 1],
        case when v_k % 9 = 0 then 'website' else 'meta_form' end, case when v_k % 9 = 0 then null when v_k % 2 = 0 then 'ig' else 'fb' end, case when v_k % 9 = 0 then null else v_ad end,
        v_status, case when v_status = 'lost' then (v_k % 4) else crm_private.rank(v_status) end, case when v_status = 'lost' then v_why[v_k % 11 + 1] end,
        v_area * 550 + ceil(v_area / 10) * 500, case when v_status = 'won' then v_area * 550 + ceil(v_area / 10) * 500 end, case when v_status = 'won' then least(v_at + interval '6 days', now() - interval '3 hours') end,
        case when v_status <> 'new' then v_at + make_interval(mins => 1 + v_k % 4) end, case when v_status <> 'new' then v_at + interval '1 hour' end,
        case when v_status in ('contacted','interested','quoted') then now() + make_interval(hours => (v_k % 60) - 4) end, case when v_status = 'contacted' then 1 else 0 end, v_at, v_at, true) returning id into v_id;
      insert into public.crm_events (lead_id, kind, body, actor, created_at) values (v_id, 'created', case when v_k % 9 = 0 then 'Came from the website' else 'Filled the Facebook form from the ad "' || v_ad || '"' end, 'System', v_at);
    end loop;
  end loop;

  -- People to call today
  insert into public.crm_leads (name, phone, emirate, place, area_sqm, area_bucket, timeline, source, platform, ad_name, status, reached, estimate_aed, is_hot, hot_reason, hot_since, first_contact_at, last_contact_at, created_at, example)
  select x.n, x.p, x.e, x.pl, x.a, x.b, 'within_2_weeks', 'meta_form', 'fb', 'Easy install, full privacy', x.s, crm_private.rank(x.s), x.a * 550 + ceil(x.a / 10) * 500, true, x.r, now() - x.w, now() - interval '2 days', now() - x.w, now() - interval '2 days', true
  from (values ('Omar Haddad','+971500000101','Dubai','Business Bay',40,'over_30','quoted','Wants the final price',interval '25 minutes'),
    ('Imran Sheikh','+971500000102','Sharjah','Al Nahda',25,'15_30','quoted','Asked for a discount',interval '1 hour'),
    ('Khalid Rashid','+971500000103','Abu Dhabi','Al Reem Island',32,'over_30','interested','Asked to speak to you',interval '2 hours'),
    ('Sara Thomas','+971500000104','Ajman','Al Rashidiya',18,'15_30','visited','Visited, not decided yet',interval '20 hours')) as x(n,p,e,pl,a,b,s,r,w);

  -- Today on the road
  for i in 1..2 loop
    insert into public.crm_leads (name, phone, emirate, place, area_sqm, area_bucket, timeline, source, platform, ad_name, status, reached, estimate_aed, won_aed, first_contact_at, last_contact_at, created_at, example)
    values ((array['Daniel Mathew','Huda Salem'])[i], '+97150000010' || (4 + i), (array['Dubai','Sharjah'])[i], (array['Al Barsha','Al Majaz'])[i], (array[12,18])[i], (array['5_15','15_30'])[i], 'within_2_weeks', 'meta_form', 'ig', 'Timelapse, real work',
      'interested', 2, (array[7600,10900])[i], null, now() - interval '4 days', now() - interval '1 day', now() - interval '5 days', true) returning id into v_id;
    insert into public.crm_appointments (lead_id, kind, starts_at, address) values (v_id, (array['site_visit','installation'])[i], (v_day + (array[time '10:30', time '15:00'])[i]) at time zone 'Asia/Dubai', (array['Al Barsha, Dubai','Al Majaz, Sharjah'])[i]);
    if i = 2 then update public.crm_leads set status = 'won', won_aed = 10900 where id = v_id; end if;
  end loop;

  -- One full conversation
  insert into public.crm_leads (name, phone, emirate, place, area_sqm, area_bucket, timeline, source, platform, ad_name, status, reached, estimate_aed, created_at, example, request)
  values ('Priya Nair', '+971500000142', 'Sharjah', 'Al Khan', 25, '15_30', 'within_2_weeks', 'meta_form', 'fb', 'Easy install, full privacy', 'new', 0, 15250, now() - interval '96 minutes', true, 'Office meeting room, 4 glass panels') returning id into v_id;
  insert into public.crm_events (lead_id, kind, body, actor, created_at) values (v_id, 'created', 'Filled the Facebook form from the ad "Easy install, full privacy"', 'System', now() - interval '96 minutes');
  insert into public.crm_messages (lead_id, direction, sender, body, buttons, media_url, kind, status, created_at) values
    (v_id, 'out', 'ai', 'Hi Priya, you asked Al Ghazi about smart film: 25 sq.m in Sharjah. The estimate is AED 15,250 with installation, final after we measure. Shall we book a free site visit?', '["Book a visit","Ask a question"]', null, 'template', 'read', now() - interval '95 minutes'),
    (v_id, 'in', 'customer', 'Yes please. It is for this meeting room, 4 glass panels.', null, '/crm/example-room.jpg', 'image', 'received', now() - interval '88 minutes'),
    (v_id, 'out', 'ai', 'Thank you, the photo helps. Here is your quote. Is 11:00 the day after tomorrow good for a free visit to measure?', null, null, 'document', 'read', now() - interval '87 minutes'),
    (v_id, 'in', 'customer', 'That is ok. One panel is curved, can the film go on curved glass?', null, null, 'text', 'received', now() - interval '85 minutes'),
    (v_id, 'out', 'ai', 'Let me check this with our specialist. I will write back here.', null, null, 'text', 'delivered', now() - interval '85 minutes');
  insert into public.crm_quotes (number, lead_id, items, subtotal, total, status, sent_at) values ('-', v_id, '[{"label":"Smart film with installation","qty":25,"unit":"sq.m","price":550,"amount":13750},{"label":"Transformer","qty":3,"unit":"pc","price":500,"amount":1500}]', 15250, 15250, 'sent', now() - interval '87 minutes');
  update public.crm_messages set media_url = '/admin/quotes/' || (select id from public.crm_quotes where lead_id = v_id) || '/pdf' where lead_id = v_id and kind = 'document';
  insert into public.crm_appointments (lead_id, kind, starts_at, address) values (v_id, 'site_visit', (v_day + 2 + time '11:00') at time zone 'Asia/Dubai', 'Al Khan, Sharjah');
  insert into public.crm_questions (lead_id, question, asked_at) values (v_id, 'Can the film go on curved glass?', now() - interval '85 minutes');
  insert into public.crm_ai_logs (lead_id, input, tools, output, tokens, cost_usd, created_at) values (v_id, 'Can the film go on curved glass?', '["ask_owner"]', 'Not in the knowledge base. Asked Ankit.', 1840, 0.0092, now() - interval '85 minutes');

  -- Customers who wrote and wait
  for i in 1..3 loop
    select id into v_id from public.crm_leads where example and status = (array['interested','quoted','contacted'])[i] and not is_hot order by id offset i limit 1;
    insert into public.crm_messages (lead_id, direction, sender, body, status, created_at) values
      (v_id, 'out', 'ai', 'Hi, thank you for asking Al Ghazi Smart Film. Shall we book a free site visit to measure the glass?', 'read', now() - make_interval(hours => 5 + i)),
      (v_id, 'in', 'customer', (array['How long is the warranty?','Can I pay with Tabby?','Please send me photos of your work.'])[i], 'received', now() - make_interval(mins => 12 * i));
  end loop;

  -- More visits this week, and quotes
  i := 0;
  for v_id in select id from public.crm_leads where example and status = 'visit_booked' and id not in (select lead_id from public.crm_appointments) order by id loop
    i := i + 1;
    insert into public.crm_appointments (lead_id, kind, starts_at, address) select v_id, 'site_visit', (v_day + 1 + (i / 2) + (array[time '10:00', time '16:30'])[i % 2 + 1]) at time zone 'Asia/Dubai', l.emirate from public.crm_leads l where l.id = v_id;
  end loop;
  i := 0;
  for v_id, v_area in select id, area_sqm from public.crm_leads where example and status in ('quoted','won') and not is_hot order by created_at desc limit 14 loop
    i := i + 1;
    insert into public.crm_quotes (number, lead_id, items, subtotal, total, status, needs_approval, created_at) values ('-', v_id,
      jsonb_build_array(jsonb_build_object('label','Smart film with installation','qty',v_area,'unit','sq.m','price',550,'amount',v_area*550), jsonb_build_object('label','Transformer','qty',ceil(v_area/10),'unit','pc','price',500,'amount',ceil(v_area/10)*500)),
      v_area*550+ceil(v_area/10)*500, v_area*550+ceil(v_area/10)*500, 'draft', v_area > 30, now() - make_interval(hours => i * 7));
  end loop;
  update public.crm_quotes set status = 'sent', sent_at = created_at where status = 'draft' and not needs_approval and lead_id in (select id from public.crm_leads where example);

  insert into public.crm_ad_spend (day, campaign, spend_aed, example) select d::date, 'Smart Film form (example)', 52 + (extract(day from d)::int * 7) % 21, true from generate_series(v_day - 29, v_day, interval '1 day') d;
  insert into public.crm_campaigns (name, template_id, filters, per_day, example) values ('Old leads, warmest first', (select id from public.crm_templates where purpose = 'old_leads' limit 1), '{"status":["new","contacted"],"timeline":["within_2_weeks","within_1_month"]}', 50, true);
end $$;
revoke execute on function public.crm_example_reset() from public, anon, authenticated;
grant execute on function public.crm_example_reset() to authenticated;
