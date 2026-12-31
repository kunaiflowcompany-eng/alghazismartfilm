import "server-only";
import { crmDb, isExample } from "./db";
import { addDays, dayKey, rowColumns, type Lead, type LeadRow, type Message, type Question, type Quote, type Template, type Visit } from "./types";

/* Everything the pages read. Row Level Security limits it to the team. */

function got<T>(r: { data: unknown; error: { message: string } | null }): T {
  if (r.error) throw new Error(r.error.message);
  return r.data as T;
}
const cleanSearch = (q: string) => q.replace(/[^\p{L}\p{N}@.+\- ]/gu, "").trim().slice(0, 60);

export type Today = { counts: Record<string, number>; call: LeadRow[]; hot: number; due: number; waiting: number; questions: number; visits: Visit[]; question: Question | null };
export type Group = { g: string; k: string; leads: number; contacted: number; quoted: number; visited: number; won: number };
export type Numbers = { leads: number; contacted: number; interested: number; quoted: number; booked: number; visited: number; jobs: number; jobs_aed: number; spend: number | null; ad_leads: number; reply_min: number | null; days: { d: string; n: number }[]; lost: { k: string; n: number }[]; groups: Group[] };

export async function getToday() {
  const [db, ex] = await Promise.all([crmDb(), isExample()]);
  return got<Today>(await db.rpc("crm_today", { p_example: ex }));
}
export async function getNumbers(from: string, to: string) {
  const [db, ex] = await Promise.all([crmDb(), isExample()]);
  return got<Numbers>(await db.rpc("crm_numbers", { p_from: from, p_to: to, p_example: ex }));
}
export async function getBadges() {
  const [db, ex] = await Promise.all([crmDb(), isExample()]);
  return got<{ chats: number; questions: number }>(await db.rpc("crm_badges", { p_example: ex }));
}

export type Filters = { q?: string; status?: string; source?: string; emirate?: string; area?: string; timeline?: string; ad?: string; hot?: string };
export const PAGE = 50;

async function leadQuery(f: Filters, columns: string, count = false) {
  const [db, ex] = await Promise.all([crmDb(), isExample()]);
  let q = db.from("crm_leads").select(columns, count ? { count: "exact" } : undefined).eq("example", ex);
  if (f.status === "open") q = q.not("status", "in", "(won,lost)");
  else if (f.status) q = q.eq("status", f.status);
  if (f.source) q = q.eq("source", f.source);
  if (f.emirate) q = q.eq("emirate", f.emirate);
  if (f.area) q = q.eq("area_bucket", f.area);
  if (f.timeline) q = q.eq("timeline", f.timeline);
  if (f.ad) q = q.eq("ad_name", f.ad);
  if (f.hot) q = q.eq("is_hot", true);
  const s = cleanSearch(f.q ?? "");
  if (s) {
    const digits = s.replace(/\D/g, "").replace(/^(00971|971|0)/, "");
    const parts = [`name.ilike.*${s}*`, `email.ilike.*${s}*`, `place.ilike.*${s}*`];
    if (digits.length > 3) parts.push(`phone.ilike.*${digits}*`);
    q = q.or(parts.join(","));
  }
  // In an object, because an async function would otherwise run the query here
  return { q };
}
export async function listLeads(f: Filters, page: number) {
  const r = await (await leadQuery(f, rowColumns, true)).q.order("created_at", { ascending: false }).range((page - 1) * PAGE, page * PAGE - 1);
  // A page past the end is answered with an error by the database
  if (r.error?.code === "PGRST103") return { rows: [], count: 0 };
  return { rows: got<LeadRow[]>(r), count: r.count ?? 0 };
}
export async function boardLeads(f: Filters, statuses: readonly string[], each: number) {
  return Promise.all(statuses.map(async (status) => {
    const r = await (await leadQuery({ ...f, status }, rowColumns, true)).q.order("is_hot", { ascending: false }).order("score", { ascending: false }).order("created_at", { ascending: false }).range(0, each - 1);
    return { status, rows: got<LeadRow[]>(r), count: r.count ?? 0 };
  }));
}
export async function exportLeads(f: Filters) {
  const all: Lead[] = [];
  for (let at = 0; at < 20_000; at += 1000) {
    const rows = got<Lead[]>(await (await leadQuery(f, "*")).q.order("created_at", { ascending: false }).order("id").range(at, at + 999));
    all.push(...rows);
    if (rows.length < 1000) break;
  }
  return all;
}
export async function adNames() {
  const [db, ex] = await Promise.all([crmDb(), isExample()]);
  const rows = got<{ ad_name: string }[]>(await db.from("crm_leads").select("ad_name").eq("example", ex).not("ad_name", "is", null).order("created_at", { ascending: false }).limit(1000));
  return [...new Set(rows.map((r) => r.ad_name))].sort();
}

export type LeadEvent = { id: number; kind: string; body: string; actor: string; created_at: string };
export type Photo = { id: number; url: string };
export async function getLead(id: number) {
  const db = await crmDb();
  const lead = got<Lead[]>(await db.from("crm_leads").select("*").eq("id", id))[0];
  if (!lead) return null;
  const [messages, events, visits, quotes, photos, questions] = await Promise.all([
    db.from("crm_messages").select("*").eq("lead_id", id).order("created_at").order("id").limit(500),
    db.from("crm_events").select("id,kind,body,actor,created_at").eq("lead_id", id).order("created_at", { ascending: false }).order("id", { ascending: false }).limit(200),
    db.from("crm_v_appointments").select("*").eq("lead_id", id).order("starts_at", { ascending: false }),
    db.from("crm_v_quotes").select("*").eq("lead_id", id).order("id", { ascending: false }),
    db.from("crm_photos").select("id,path").eq("lead_id", id).order("id"),
    db.from("crm_v_questions").select("*").eq("lead_id", id).eq("status", "open").order("id"),
  ]);
  const paths = got<{ id: number; path: string }[]>(photos);
  let signed: Photo[] = [];
  if (paths.length) {
    const { data } = await db.storage.from("crm-photos").createSignedUrls(paths.map((p) => p.path), 3600);
    signed = paths.map((p, i) => ({ id: p.id, url: data?.[i]?.signedUrl ?? "" })).filter((p) => p.url);
  }
  return { lead, messages: got<Message[]>(messages), events: got<LeadEvent[]>(events), visits: got<Visit[]>(visits), quotes: got<Quote[]>(quotes), photos: signed, questions: got<Question[]>(questions) };
}

export type ChatRow = { id: number; name: string; emirate: string | null; waiting: boolean; status: string; last_body: string; last_direction: string; last_sender: string; last_kind: string; last_at: string };
export async function listChats() {
  const [db, ex] = await Promise.all([crmDb(), isExample()]);
  return got<ChatRow[]>(await db.from("crm_v_chats").select("*").eq("example", ex).order("waiting", { ascending: false }).order("last_at", { ascending: false }).limit(200));
}

export async function visitsBetween(from: string, days: number) {
  const [db, ex] = await Promise.all([crmDb(), isExample()]);
  return got<Visit[]>(await db.from("crm_v_appointments").select("*").eq("example", ex).gte("starts_at", `${from}T00:00:00+04:00`).lt("starts_at", `${addDays(from, days)}T00:00:00+04:00`).order("starts_at"));
}
/** Visits whose day has passed and that nobody marked */
export async function openPastVisits() {
  const [db, ex] = await Promise.all([crmDb(), isExample()]);
  return got<Visit[]>(await db.from("crm_v_appointments").select("*").eq("example", ex).eq("status", "booked").lt("starts_at", `${dayKey()}T00:00:00+04:00`).order("starts_at").limit(20));
}

export async function listQuotes(status?: string) {
  const [db, ex] = await Promise.all([crmDb(), isExample()]);
  let q = db.from("crm_v_quotes").select("*").eq("example", ex);
  if (status) q = q.eq("status", status);
  return got<Quote[]>(await q.order("id", { ascending: false }).limit(200));
}
export async function getQuote(id: number) {
  const db = await crmDb();
  return got<Quote[]>(await db.from("crm_v_quotes").select("*").eq("id", id))[0] ?? null;
}

export async function listQuestions() {
  const [db, ex] = await Promise.all([crmDb(), isExample()]);
  return got<Question[]>(await db.from("crm_v_questions").select("*").eq("example", ex).order("status", { ascending: false }).order("id", { ascending: false }).limit(100));
}
export type Knowledge = { id: number; category: string; title: string; content: string; active: boolean; updated_by: string; updated_at: string };
export const listKnowledge = async () => got<Knowledge[]>(await (await crmDb()).from("crm_knowledge").select("*").order("id"));
export const listTemplates = async () => got<Template[]>(await (await crmDb()).from("crm_templates").select("*").order("id"));

export type Audience = { status: string[]; timeline: string[]; area: string[]; emirate: string[] };
/** How many people a bulk message would reach: a UAE number, not opted out, not already a customer */
export async function audience(who: Audience) {
  const [db, ex] = await Promise.all([crmDb(), isExample()]);
  let q = db.from("crm_leads").select("id", { count: "exact" }).eq("example", ex).eq("opted_out", false).like("phone", "+971%");
  const pick = (col: string, list?: string[]) => { if (Array.isArray(list) && list.length) q = q.in(col, list.map(String).slice(0, 20)); };
  pick("status", who?.status);
  pick("timeline", who?.timeline);
  pick("area_bucket", who?.area);
  pick("emirate", who?.emirate);
  const r = await q.limit(1);
  if (r.error) throw new Error(r.error.message);
  return r.count ?? 0;
}
export type Campaign = { id: number; name: string; template_id: number | null; filters: Audience; per_day: number; status: string; created_at: string };
export async function listCampaigns() {
  const [db, ex] = await Promise.all([crmDb(), isExample()]);
  const rows = got<Campaign[]>(await db.from("crm_campaigns").select("*").eq("example", ex).order("id", { ascending: false }));
  return Promise.all(rows.map(async (c) => ({ ...c, people: await audience(c.filters) })));
}

export type MemberRow = { email: string; name: string; role: string; active: boolean; user_id: string | null };
export const listMembers = async () => got<MemberRow[]>(await (await crmDb()).from("crm_members").select("email,name,role,active,user_id").order("created_at"));
export async function getSettings() {
  const db = await crmDb();
  const rows = got<{ key: string; value: Record<string, unknown> }[]>(await db.from("crm_settings").select("key,value"));
  const key = await db.rpc("crm_intake_info");
  return { followup: rows.find((r) => r.key === "followup")?.value as { days: number[] }, quote: rows.find((r) => r.key === "quote")?.value as import("./types").QuoteSettings, intake: (key.data ?? null) as { created_at: string; last_used_at: string | null } | null };
}
export type AiLog = { id: number; lead_id: number | null; input: string; tools: string[]; output: string; tokens: number; cost_usd: number; created_at: string };
export async function listAiLogs() {
  const [db, ex] = await Promise.all([crmDb(), isExample()]);
  const rows = got<AiLog[]>(await db.from("crm_ai_logs").select("*").order("id", { ascending: false }).limit(100));
  if (!rows.length) return [];
  const leads = got<{ id: number; name: string }[]>(await db.from("crm_leads").select("id,name").eq("example", ex).in("id", [...new Set(rows.map((r) => r.lead_id ?? 0))]));
  return rows.flatMap((r) => { const l = leads.find((x) => x.id === r.lead_id); return l ? [{ ...r, name: l.name }] : []; });
}
