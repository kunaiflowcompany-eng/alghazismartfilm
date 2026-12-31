"use server";

import { refresh } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { crmDb, currentMember, EXAMPLE_COOKIE, isBoss, isExample, type Member } from "@/lib/crm/db";
import { areas, dayKey, addDays, emirates, languages, lostReasons, productNames, purposes, kbGroups, stages, timelines, type QuoteItem, type QuoteSettings, type Result } from "@/lib/crm/types";
import { audience, type Audience } from "@/lib/crm/data";
import { normalisePhone } from "@/lib/leads";
import { estimateFilm } from "@/lib/smart-film";

type Db = Awaited<ReturnType<typeof crmDb>>;
class Say extends Error {}
const stop = (why: string): never => { throw new Say(why); };

/** Every change goes through here: checks the login, runs it, and answers in plain words. */
async function act(work: (db: Db, me: Member) => Promise<string | Result | void>, bossOnly = false): Promise<Result> {
  try {
    const me = await currentMember();
    if (!me || me === "denied") return { error: "You are signed out. Sign in again." };
    if (bossOnly && !isBoss(me)) return { error: "Only the owner can change this." };
    const out = await work(await crmDb(), me);
    refresh();
    return typeof out === "string" ? { done: out } : (out ?? { done: "Saved" });
  } catch (e) {
    if (e instanceof Say) return { error: e.message };
    console.error("CRM:", e instanceof Error ? e.message : e);
    return { error: "Not saved. Check your connection and try again." };
  }
}
/** Throws on a database error, and when nothing was changed */
function must<T>(r: { data: T; error: { message: string; code?: string } | null }): NonNullable<T> {
  if (r.error) throw new Error(r.error.message);
  if (r.data === null || (Array.isArray(r.data) && !r.data.length)) throw new Error("Nothing was saved");
  return r.data as NonNullable<T>;
}
const ok = (r: { error: { message: string } | null }) => { if (r.error) throw new Error(r.error.message); };

const str = (f: FormData, k: string, max = 300) => String(f.get(k) ?? "").trim().slice(0, max);
const orNull = (v: string) => v || null;
const oneOf = (v: string, list: Record<string, string>) => (v in list ? v : null);
const id = (v: unknown) => { const n = Number(v); return Number.isSafeInteger(n) && n > 0 ? n : stop("Something is missing. Reload the page."); };
const positive = (v: string, what: string) => { if (!v) return null; const n = Number(v.replace(/,/g, "")); return Number.isFinite(n) && n > 0 ? n : stop(`${what} is not a number.`); };
/** A day and a time typed in Dubai */
const dubaiTime = (day: string, time: string) => (/^\d{4}-\d{2}-\d{2}$/.test(day) && /^\d{2}:\d{2}$/.test(time) ? new Date(`${day}T${time}:00+04:00`).toISOString() : stop("Choose a day and a time."));

/* ------------------------------------------------------------------ login */

export async function signIn(_: string, form: FormData): Promise<string> {
  const email = str(form, "email", 200), password = String(form.get("password") ?? "");
  if (!email || !password) return "Enter your email and password.";
  try {
    const { error } = await (await crmDb()).auth.signInWithPassword({ email, password });
    if (error) return error.status === 429 ? "Too many tries. Wait a minute and try again." : "The email or password is not right.";
  } catch {
    return "Could not reach the login service. Try again in a minute.";
  }
  redirect("/admin");
}
export async function signOut() {
  await (await crmDb()).auth.signOut({ scope: "local" });
  redirect("/admin/login");
}

export async function showExample(on: boolean): Promise<Result> {
  return act(async (db) => {
    const jar = await cookies();
    if (on) {
      ok(await db.rpc("crm_example_reset"));
      jar.set(EXAMPLE_COOKIE, "1", { httpOnly: true, sameSite: "lax", path: "/admin", maxAge: 60 * 60 * 12 });
    } else jar.set(EXAMPLE_COOKIE, "", { path: "/admin", maxAge: 0 });
    return on ? "You now see example data" : "You now see your real leads";
  });
}

/* ------------------------------------------------------------------ leads */

export async function saveLead(form: FormData): Promise<Result> {
  return act(async (db) => {
    const existing = form.get("id") ? id(form.get("id")) : null;
    const name = str(form, "name", 160);
    const typed = str(form, "phone", 40);
    const phone = typed ? normalisePhone(typed) : null;
    if (!name) stop("Enter a name.");
    if (typed && !phone) stop("This phone number does not look right.");
    if (!phone && !existing) stop("Enter a phone number.");
    const sqm = positive(str(form, "area_sqm", 12), "Glass area");
    const product = oneOf(str(form, "product"), productNames) ?? "smart_film";
    const film = product === "smart_film" || product === "film_only";
    const row = {
      name, phone, email: orNull(str(form, "email", 200)), language: oneOf(str(form, "language"), languages) ?? "en",
      emirate: emirates.includes(str(form, "emirate")) ? str(form, "emirate") : orNull(str(form, "emirate", 60)), place: orNull(str(form, "place")),
      area_sqm: sqm, area_bucket: sqm ? (sqm < 5 ? "under_5" : sqm <= 15 ? "5_15" : sqm <= 30 ? "15_30" : "over_30") : oneOf(str(form, "area_bucket"), areas),
      timeline: oneOf(str(form, "timeline"), timelines), product, request: orNull(str(form, "request", 4000)),
      ...(sqm && film ? { estimate_aed: estimateFilm(sqm, product === "smart_film").total } : {}),
    };
    if (existing) {
      const r = await db.from("crm_leads").update(row).eq("id", existing).select("id");
      if (r.error?.code === "23505") stop("Another lead already has this phone number.");
      must(r);
      return "Saved";
    }
    const example = await isExample();
    const r = await db.from("crm_leads").insert({ ...row, source: "manual", example }).select("id");
    if (r.error?.code === "23505") {
      const { data } = await db.from("crm_leads").select("id").eq("phone", phone).eq("example", example);
      return { error: "This phone number is already in your leads.", value: data?.[0]?.id };
    }
    const [lead] = must(r) as { id: number }[];
    ok(await db.from("crm_events").insert({ lead_id: lead.id, kind: "created", body: "Added by hand", actor: (await currentMember() as Member).name }));
    return { done: "Lead added", value: lead.id };
  });
}

export async function outcome(lead: number, what: string, reason?: string, value?: string): Promise<Result> {
  return act(async (db) => {
    if (reason && !(reason in lostReasons)) stop("Choose a reason.");
    const { error } = await db.rpc("crm_outcome", { p_lead: id(lead), p_outcome: what, p_reason: reason ?? null, p_value: value ? positive(value, "Amount") : null });
    if (error) throw new Error(error.message);
    const { data } = await db.from("crm_leads").select("status,next_followup_at").eq("id", lead).single();
    if (what === "no_answer") return data?.status === "lost" ? "That was the last try. Moved to Not going ahead" : "Saved. It comes back on the list for the next try";
    return what === "won" ? "Well done, job won" : what === "interested" ? "Saved as interested" : what === "reopen" ? "Back on your list" : "Saved as not going ahead";
  });
}

export async function setStage(lead: number, status: string): Promise<Result> {
  return act(async (db) => {
    const s = stages.find((x) => x.id === status);
    if (!s || s.id === "won") return stop("Choose a stage.");
    must(await db.from("crm_leads").update({ status: s.id }).eq("id", id(lead)).select("id"));
    return `Moved to ${s.name}`;
  });
}

const flags = { is_hot: ["Marked as hot", "No longer hot"], ai_enabled: ["The AI answers this chat", "You answer this chat"], opted_out: ["No more bulk messages for this person", "Can get bulk messages again"] } as const;
export async function setFlag(lead: number, flag: keyof typeof flags, on: boolean): Promise<Result> {
  return act(async (db) => {
    if (!(flag in flags)) stop("Something is missing. Reload the page.");
    must(await db.from("crm_leads").update({ [flag]: on === true }).eq("id", id(lead)).select("id"));
    return flags[flag][on ? 0 : 1];
  });
}
export async function saveNotes(lead: number, notes: string): Promise<Result> {
  return act(async (db) => { must(await db.from("crm_leads").update({ notes: String(notes).slice(0, 8000) }).eq("id", id(lead)).select("id")); return "Note saved"; });
}
export async function assignLead(lead: number, email: string): Promise<Result> {
  return act(async (db) => { must(await db.from("crm_leads").update({ assigned_to: email || null }).eq("id", id(lead)).select("id")); });
}
export async function deleteLead(lead: number): Promise<Result> {
  return act(async (db) => { must(await db.from("crm_leads").delete().eq("id", id(lead)).select("id")); return "Lead deleted"; }, true);
}

/** Keeps a copy of a message that the person sends or receives in their own WhatsApp */
export async function logMessage(lead: number, body: string, direction: "in" | "out"): Promise<Result> {
  return act(async (db) => {
    const text = String(body).trim().slice(0, 4000);
    if (!text) stop("Write the message first.");
    const incoming = direction === "in";
    must(await db.from("crm_messages").insert({ lead_id: id(lead), direction: incoming ? "in" : "out", sender: incoming ? "customer" : "team", body: text, status: incoming ? "received" : "by_hand" }).select("id"));
    if (!incoming) {
      // Written to them: ask again tomorrow if no answer is written down by then
      const next = new Date(`${addDays(dayKey(), 1)}T09:00:00+04:00`).toISOString();
      ok(await db.from("crm_leads").update({ next_followup_at: next }).eq("id", lead).in("status", ["new", "contacted", "interested", "quoted"]));
    }
    return incoming ? "Reply saved" : "Copy kept in the chat";
  });
}

export async function addPhoto(form: FormData): Promise<Result> {
  return act(async (db) => {
    const lead = id(form.get("lead")), file = form.get("photo");
    if (!(file instanceof File) || !file.size) return stop("Choose a photo.");
    if (file.type !== "image/jpeg" || file.size > 950_000) return stop("This photo is too big.");
    const path = `${lead}/${crypto.randomUUID()}.jpg`;
    const up = await db.storage.from("crm-photos").upload(path, await file.arrayBuffer(), { contentType: "image/jpeg" });
    if (up.error) throw new Error(up.error.message);
    must(await db.from("crm_photos").insert({ lead_id: lead, path }).select("id"));
    return "Photo added";
  });
}
export async function deletePhoto(photo: number): Promise<Result> {
  return act(async (db) => {
    const [row] = must(await db.from("crm_photos").delete().eq("id", id(photo)).select("path")) as { path: string }[];
    await db.storage.from("crm-photos").remove([row.path]);
    return "Photo deleted";
  }, true);
}

const field = (row: Record<string, unknown>, ...names: string[]) => { for (const n of names) if (typeof row[n] === "string" && row[n]) return (row[n] as string).slice(0, 4000); return undefined; };
/** Leads read from a Facebook export or any table with a name and a phone column */
export async function importLeads(rows: Record<string, string>[]): Promise<Result> {
  return act(async (db) => {
    if (!Array.isArray(rows) || !rows.length) stop("There are no leads in this file.");
    if (rows.length > 500) stop("Send at most 500 leads at once.");
    const clean = rows.map((r) => ({
      id: field(r, "id"), created_time: field(r, "created_time", "created", "date"), name: field(r, "full_name", "name", "full name", "customer"),
      phone: field(r, "phone_number", "phone", "mobile", "whatsapp", "whatsapp_number", "phone number"), email: field(r, "email"),
      emirate: field(r, "which_emirate_is_the_project_in?", "emirate", "city"), area: field(r, "approximate_glass_area?", "area", "size"), timeline: field(r, "when_do_you_want_it_done?", "timeline", "when"),
      ad_id: field(r, "ad_id"), ad_name: field(r, "ad_name"), adset_id: field(r, "adset_id"), campaign_id: field(r, "campaign_id"), campaign_name: field(r, "campaign_name"), form_id: field(r, "form_id"), platform: field(r, "platform"), request: field(r, "request", "message", "notes"),
    }));
    const { data, error } = await db.rpc("crm_import", { p_rows: clean, p_source: rows[0].form_id ? "meta_form" : "import" });
    if (error) throw new Error(error.message);
    const n = data as { added: number; again: number; skipped: number };
    return { done: `${n.added} new, ${n.again} already known, ${n.skipped} skipped`, value: n.added };
  });
}

/* ------------------------------------------------------------------ visits */

export async function saveVisit(form: FormData): Promise<Result> {
  return act(async (db) => {
    const row = { starts_at: dubaiTime(str(form, "day"), str(form, "time")), address: str(form, "address"), notes: str(form, "notes", 2000) };
    if (form.get("id")) { must(await db.from("crm_appointments").update({ ...row, status: "booked" }).eq("id", id(form.get("id"))).select("id")); return "Moved"; }
    const kind = str(form, "kind") === "installation" ? "installation" : "site_visit";
    must(await db.from("crm_appointments").insert({ ...row, kind, lead_id: id(form.get("lead")) }).select("id"));
    return kind === "installation" ? "Installation booked" : "Site visit booked";
  });
}
export async function visitStatus(visit: number, status: string): Promise<Result> {
  return act(async (db) => {
    if (!["done", "cancelled", "no_show"].includes(status)) stop("Something is missing. Reload the page.");
    must(await db.from("crm_appointments").update({ status }).eq("id", id(visit)).select("id"));
    return status === "done" ? "Marked as done" : status === "cancelled" ? "Cancelled" : "Saved: customer was not there";
  });
}

/* ------------------------------------------------------------------ quotes */

async function quoteSettings(db: Db): Promise<QuoteSettings> {
  const { data } = await db.from("crm_settings").select("value").eq("key", "quote").single();
  return data?.value as QuoteSettings;
}
export async function saveQuote(lead: number, lines: { label: string; qty: number; unit: string; price: number }[], existing?: number): Promise<Result> {
  return act(async (db) => {
    const items: QuoteItem[] = (Array.isArray(lines) ? lines : []).slice(0, 40).map((l) => {
      const qty = Number(l.qty), price = Number(l.price), label = String(l.label ?? "").trim().slice(0, 200);
      if (!label) stop("Every line needs a name.");
      if (!(qty > 0 && qty <= 100_000) || !(price >= 0 && price <= 1_000_000)) stop(`Check the amount and price of "${label}".`);
      return { label, qty, unit: String(l.unit ?? "").slice(0, 20), price, amount: Math.round(qty * price * 100) / 100 };
    });
    if (!items.length) stop("Add at least one line.");
    const s = await quoteSettings(db);
    const subtotal = Math.round(items.reduce((a, i) => a + i.amount, 0) * 100) / 100;
    const vat = s.vat_percent ? Math.round(subtotal * s.vat_percent) / 100 : 0;
    const film = items.filter((i) => i.unit === "sq.m").reduce((a, i) => a + i.qty, 0);
    const terms = [s.advance_percent ? `${s.advance_percent}% to be paid in advance.` : "", s.terms].filter(Boolean).join("\n");
    const row = { items, subtotal, vat_percent: s.vat_percent, vat, total: subtotal + vat, valid_until: s.valid_days ? addDays(dayKey(), s.valid_days) : null, terms, needs_approval: film > 30 };
    if (existing) { must(await db.from("crm_quotes").update({ ...row, status: "draft", approved_by: null }).eq("id", id(existing)).select("id")); return "Quote changed"; }
    must(await db.from("crm_quotes").insert({ ...row, number: "-", lead_id: id(lead), status: "draft" }).select("id"));
    return "Quote is ready";
  });
}
export async function quoteStatus(quote: number, status: string, message?: string): Promise<Result> {
  return act(async (db, me) => {
    if (!["sent", "accepted", "rejected"].includes(status)) stop("Something is missing. Reload the page.");
    const { data: q } = await db.from("crm_quotes").select("id,lead_id,needs_approval,number").eq("id", id(quote)).single();
    if (!q) return stop("This quote is gone. Reload the page.");
    if (status === "sent" && q.needs_approval && !isBoss(me)) stop("Quotes over 30 sq.m need the owner's OK first.");
    must(await db.from("crm_quotes").update({ status, ...(status === "sent" ? { sent_at: new Date().toISOString(), approved_by: me.name } : {}) }).eq("id", q.id).select("id"));
    if (status === "sent" && message) must(await db.from("crm_messages").insert({ lead_id: q.lead_id, direction: "out", sender: "team", kind: "document", body: String(message).slice(0, 4000), status: "by_hand" }).select("id"));
    return status === "sent" ? "Quote sent" : status === "accepted" ? "Quote accepted" : "Quote refused";
  });
}
export async function deleteQuote(quote: number): Promise<Result> {
  return act(async (db) => { must(await db.from("crm_quotes").delete().eq("id", id(quote)).eq("status", "draft").select("id")); return "Quote deleted"; }, true);
}

/* ------------------------------------------------------------------ AI questions and what the AI knows */

export async function answerQuestion(form: FormData): Promise<Result> {
  return act(async (db, me) => {
    const answer = str(form, "answer", 4000), keep = form.get("keep") === "on";
    if (!answer) stop("Write the answer first.");
    const [q] = must(await db.from("crm_questions").update({ answer, status: "answered", answered_at: new Date().toISOString(), answered_by: me.name, saved_to_kb: keep }).eq("id", id(form.get("id"))).select("question")) as { question: string }[];
    if (keep) ok(await db.from("crm_knowledge").insert({ category: "faq", title: q.question.slice(0, 200), content: answer, updated_by: me.name }));
    return keep ? "Answer saved, the AI will remember it" : "Answer saved";
  });
}
export async function saveKnowledge(form: FormData): Promise<Result> {
  return act(async (db, me) => {
    const row = { category: oneOf(str(form, "category"), kbGroups) ?? "faq", title: str(form, "title", 200), content: str(form, "content", 4000), active: form.get("active") === "on", updated_by: me.name, updated_at: new Date().toISOString() };
    if (!row.title || !row.content) stop("Fill in both boxes.");
    must(form.get("id") ? await db.from("crm_knowledge").update(row).eq("id", id(form.get("id"))).select("id") : await db.from("crm_knowledge").insert({ ...row, active: true }).select("id"));
  }, true);
}
export async function deleteKnowledge(entry: number): Promise<Result> {
  return act(async (db) => { must(await db.from("crm_knowledge").delete().eq("id", id(entry)).select("id")); return "Deleted"; }, true);
}

/* ------------------------------------------------------------------ bulk messages */

export async function saveTemplate(form: FormData): Promise<Result> {
  return act(async (db) => {
    const row = { name: str(form, "name", 120), purpose: oneOf(str(form, "purpose"), purposes) ?? "other", language: oneOf(str(form, "language"), languages) ?? "en", category: str(form, "category") === "marketing" ? "marketing" : "utility",
      body: str(form, "body", 1024), buttons: str(form, "buttons", 200).split(",").map((b) => b.trim().slice(0, 25)).filter(Boolean).slice(0, 3), meta_status: "draft", updated_at: new Date().toISOString() };
    if (!row.name || !row.body) stop("Give the message a name and a text.");
    const r = form.get("id") ? await db.from("crm_templates").update(row).eq("id", id(form.get("id"))).select("id") : await db.from("crm_templates").insert(row).select("id");
    if (r.error?.code === "23505") stop("Another message already has this name.");
    must(r);
  });
}
export async function deleteTemplate(template: number): Promise<Result> {
  return act(async (db) => { must(await db.from("crm_templates").delete().eq("id", id(template)).select("id")); return "Deleted"; }, true);
}
export async function countAudience(who: Audience): Promise<number> {
  const me = await currentMember();
  return !me || me === "denied" ? 0 : audience(who);
}
export async function saveCampaign(name: string, template: number, who: Audience, perDay: number): Promise<Result> {
  return act(async (db) => {
    const title = String(name).trim().slice(0, 120);
    if (!title) stop("Give this list a name.");
    must(await db.from("crm_campaigns").insert({ name: title, template_id: id(template), filters: who, per_day: Math.min(1000, Math.max(1, Math.round(Number(perDay)) || 50)), example: await isExample() }).select("id"));
    return "Saved. It can start when WhatsApp is connected";
  });
}
export async function deleteCampaign(campaign: number): Promise<Result> {
  return act(async (db) => { must(await db.from("crm_campaigns").delete().eq("id", id(campaign)).select("id")); return "Deleted"; }, true);
}

/* ------------------------------------------------------------------ settings */

export async function saveQuoteSettings(form: FormData): Promise<Result> {
  return act(async (db) => {
    const value: QuoteSettings = { valid_days: positive(str(form, "valid_days", 6), "Days"), advance_percent: positive(str(form, "advance_percent", 6), "Advance"), vat_percent: positive(str(form, "vat_percent", 6), "VAT"), trn: str(form, "trn", 40), terms: str(form, "terms", 3000) };
    if ((value.advance_percent ?? 0) > 100 || (value.vat_percent ?? 0) > 100) stop("A percentage cannot be over 100.");
    must(await db.from("crm_settings").update({ value, updated_at: new Date().toISOString() }).eq("key", "quote").select("key"));
  }, true);
}
export async function saveFollowup(form: FormData): Promise<Result> {
  return act(async (db) => {
    const days = [str(form, "d1", 3), str(form, "d2", 3), str(form, "d3", 3)].map(Number).filter((n) => Number.isInteger(n) && n > 0 && n < 61);
    if (!days.length) stop("Enter at least one follow-up.");
    must(await db.from("crm_settings").update({ value: { days }, updated_at: new Date().toISOString() }).eq("key", "followup").select("key"));
  }, true);
}
export async function saveMember(form: FormData): Promise<Result> {
  return act(async (db) => {
    const email = str(form, "email", 200).toLowerCase(), name = str(form, "name", 80), role = str(form, "role");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !name) stop("Enter a name and an email.");
    const r = await db.from("crm_members").insert({ email, name, role: role === "owner" ? "owner" : "sales" }).select("email");
    if (r.error?.code === "23505") stop("This email is already on the team.");
    must(r);
    return "Added. Now make their login in Supabase";
  }, true);
}
export async function memberActive(email: string, active: boolean): Promise<Result> {
  return act(async (db, me) => {
    if (email === me.email) stop("You cannot switch yourself off.");
    must(await db.from("crm_members").update({ active: active === true }).eq("email", email).select("email"));
    return active ? "Can sign in again" : "Can no longer see anything";
  }, true);
}
export async function newIntakeKey(): Promise<Result> {
  return act(async (db) => {
    const { data, error } = await db.rpc("crm_new_intake_key");
    if (error) throw new Error(error.message);
    return { done: "New key made. Copy it now", value: data as string };
  }, true);
}
/** One amount for some days, spread evenly over them */
export async function saveSpend(form: FormData): Promise<Result> {
  return act(async (db) => {
    const from = str(form, "from"), to = str(form, "to") || from, total = positive(str(form, "amount", 14), "Amount") ?? stop("Enter the amount."), campaign = str(form, "campaign", 200) || "Added by hand";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to) || to < from) stop("Choose the days.");
    const days: string[] = [];
    for (let d = from; d <= to && days.length < 370; d = addDays(d, 1)) days.push(d);
    const example = await isExample();
    must(await db.from("crm_ad_spend").upsert(days.map((day) => ({ day, campaign, spend_aed: Math.round((total / days.length) * 100) / 100, example })), { onConflict: "day,campaign,example" }).select("day"));
    return "Ad cost saved";
  }, true);
}
