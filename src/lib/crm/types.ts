import { estimateFilm } from "@/lib/smart-film";

/* Words and small helpers used by both the server and the browser. */

export const stages = [
  { id: "new", name: "New" },
  { id: "contacted", name: "Contacted" },
  { id: "interested", name: "Interested" },
  { id: "quoted", name: "Quote sent" },
  { id: "visit_booked", name: "Visit booked" },
  { id: "visited", name: "Visited" },
  { id: "won", name: "Won" },
] as const;
export type Stage = (typeof stages)[number]["id"];
export type Status = Stage | "lost";
export const statusName = (s: string) => stages.find((x) => x.id === s)?.name ?? "Not going ahead";
export const rank = (s: string) => stages.findIndex((x) => x.id === s);

export const lostReasons: Record<string, string> = {
  price: "Price is too high",
  no_reply: "No reply",
  timing: "Wants it later",
  competitor: "Chose another company",
  outside_area: "Outside our area",
  just_checking: "Only checking prices",
  wrong_number: "Wrong number",
  not_interested: "Not interested",
  other: "Other reason",
};
export const areas: Record<string, string> = { under_5: "Under 5 sq.m", "5_15": "5 to 15 sq.m", "15_30": "15 to 30 sq.m", over_30: "Over 30 sq.m" };
export const timelines: Record<string, string> = { within_2_weeks: "Within 2 weeks", within_1_month: "Within 1 month", in_2_3_months: "In 2 to 3 months", just_checking: "Only checking prices" };
export const productNames: Record<string, string> = { smart_film: "Smart Film", film_only: "Smart Film, film only", frosted: "Frosted film", car_tint: "Car tint", home_automation: "Home automation", other: "Something else" };
export const sources: Record<string, string> = { meta_form: "Facebook or Instagram form", whatsapp: "WhatsApp", website: "Website", manual: "Added by hand", import: "Old list" };
export const emirates = ["Dubai", "Abu Dhabi", "Sharjah", "Ajman", "Ras Al Khaimah", "Fujairah", "Umm Al Quwain"];
export const languages: Record<string, string> = { en: "English", ar: "Arabic", hi: "Hindi or Urdu" };
export const visitKinds: Record<string, string> = { site_visit: "Site visit", installation: "Installation" };
export const quoteStates: Record<string, string> = { draft: "Not sent yet", sent: "Sent", accepted: "Accepted", rejected: "Refused" };
export const kbGroups: Record<string, string> = { price: "Prices", product: "Product", policy: "Our rules", area: "Where we work", faq: "Common questions", objection: "When a customer doubts" };
export const purposes: Record<string, string> = { first: "First message", followup: "Follow-up", quote: "Sending a quote", visit: "Visit", old_leads: "Old leads", other: "Other" };

export type Lead = {
  id: number; name: string; phone: string | null; email: string | null; language: string; emirate: string | null; place: string | null;
  area_bucket: string | null; area_sqm: number | null; timeline: string | null; product: string; request: string | null; source: string;
  ad_name: string | null; campaign_name: string | null; platform: string | null; status: Status; status_since: string; reached: number; lost_reason: string | null;
  is_hot: boolean; hot_reason: string | null; hot_since: string | null; ai_enabled: boolean; opted_out: boolean; estimate_aed: number | null; won_aed: number | null; won_at: string | null;
  assigned_to: string | null; notes: string; first_contact_at: string | null; last_contact_at: string | null; last_customer_msg_at: string | null;
  followups_sent: number; next_followup_at: string | null; waiting: boolean; example: boolean; created_at: string;
};
/** What a row in a list needs */
export type LeadRow = Pick<Lead, "id" | "name" | "phone" | "emirate" | "place" | "area_sqm" | "area_bucket" | "timeline" | "status" | "is_hot" | "hot_reason" | "hot_since" | "estimate_aed" | "created_at" | "followups_sent" | "next_followup_at" | "waiting" | "product" | "request" | "language">;
export const rowColumns = "id,name,phone,emirate,place,area_sqm,area_bucket,timeline,status,is_hot,hot_reason,hot_since,estimate_aed,created_at,followups_sent,next_followup_at,waiting,product,request,language";

export type Message = { id: number; lead_id: number; direction: "in" | "out"; sender: "customer" | "ai" | "team" | "system"; kind: string; body: string; buttons: string[] | null; media_url: string | null; status: string; created_at: string };
export type Visit = { id: number; lead_id: number; kind: "site_visit" | "installation"; starts_at: string; address: string; status: "booked" | "done" | "cancelled" | "no_show"; notes: string; name: string; phone: string | null; emirate: string | null; area_sqm: number | null; area_bucket: string | null; example: boolean };
export type QuoteItem = { label: string; qty: number; unit: string; price: number; amount: number };
export type Quote = { id: number; number: string; lead_id: number; items: QuoteItem[]; subtotal: number; vat_percent: number | null; vat: number; total: number; valid_until: string | null; terms: string; status: "draft" | "sent" | "accepted" | "rejected"; needs_approval: boolean; approved_by: string | null; sent_at: string | null; token: string; created_at: string; name: string; phone: string | null; emirate: string | null; example: boolean };
export type Question = { id: number; lead_id: number | null; question: string; answer: string | null; status: string; saved_to_kb: boolean; asked_at: string; answered_at: string | null; answered_by: string | null; name: string | null };
export type Template = { id: number; name: string; purpose: string; category: string; language: string; body: string; buttons: string[]; meta_status: string };
export type QuoteSettings = { valid_days: number | null; advance_percent: number | null; vat_percent: number | null; trn: string; terms: string };
export type Result = { error?: string; done?: string; value?: string | number };

export const num = (n: number) => Math.round(n).toLocaleString("en-US");
export const aed = (n: number) => `AED ${num(n)}`;

export const sizeText = (l: Pick<Lead, "area_sqm" | "area_bucket">) =>
  l.area_sqm ? `${Number(l.area_sqm)} sq.m` : l.area_bucket ? areas[l.area_bucket] : "";

/** The estimate for a lead. An exact one when the size is known, otherwise the range of the size they ticked. */
export function priceText(l: Pick<Lead, "estimate_aed" | "area_sqm" | "area_bucket" | "product">): { text: string; exact: boolean } | null {
  if (l.estimate_aed) return { text: num(l.estimate_aed), exact: true };
  if (l.product !== "smart_film" && l.product !== "film_only") return null;
  const cost = (sqm: number) => num(estimateFilm(sqm, l.product === "smart_film").total);
  if (l.area_sqm) return { text: cost(Number(l.area_sqm)), exact: true };
  switch (l.area_bucket) {
    case "under_5": return { text: `up to ${cost(5)}`, exact: false };
    case "5_15": return { text: `${cost(5)} to ${cost(15)}`, exact: false };
    case "15_30": return { text: `${cost(15)} to ${cost(30)}`, exact: false };
    case "over_30": return { text: `over ${cost(30)}`, exact: false };
  }
  return null;
}

/** One short reason why this lead is on the call list */
export function callReason(l: LeadRow): string {
  if (l.waiting) return "Wrote to you, waiting for a reply";
  if (l.hot_reason) return l.hot_reason;
  if (l.is_hot) return "Marked as hot";
  if (l.status === "quoted") return "Quote sent, ask for the answer";
  if (l.status === "interested") return "Interested, send a quote";
  if (l.status === "contacted") return l.followups_sent ? "No answer last time, try again" : "Time to follow up";
  if (l.timeline === "within_2_weeks" || l.timeline === "within_1_month") return `Wants it ${timelines[l.timeline].toLowerCase()}`;
  return l.request ?? "New lead";
}

const DUBAI = "Asia/Dubai";
const fmt = (iso: string, o: Intl.DateTimeFormatOptions) => new Date(iso).toLocaleString("en-GB", { timeZone: DUBAI, ...o });
/** 2026-12-31 in Dubai */
export const dayKey = (at: string | number | Date = Date.now()) => new Date(new Date(at).getTime() + 4 * 36e5).toISOString().slice(0, 10);
export const addDays = (day: string, n: number) => new Date(Date.parse(`${day}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
export const isPast = (iso: string) => Date.parse(iso) <= Date.now();
export const clock = (iso: string) => fmt(iso, { hour: "2-digit", minute: "2-digit" });
export const dateText = (iso: string) => fmt(iso, { day: "numeric", month: "short", year: dayKey(iso).slice(0, 4) === dayKey().slice(0, 4) ? undefined : "numeric" });
export const longDay = (iso: string) => fmt(iso, { weekday: "long", day: "numeric", month: "long" });
export function whenText(iso: string) {
  const k = dayKey(iso), t = dayKey();
  return `${k === t ? "Today" : k === addDays(t, -1) ? "Yesterday" : k === addDays(t, 1) ? "Tomorrow" : dateText(iso)}, ${clock(iso)}`;
}
/** "25 min", "3 hours", "5 days" since a moment */
export function sinceText(iso: string) {
  const m = Math.max(1, Math.round((Date.now() - Date.parse(iso)) / 6e4));
  if (m < 60) return `${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} ${h === 1 ? "hour" : "hours"}`;
  const d = Math.round(h / 24);
  return `${d} ${d === 1 ? "day" : "days"}`;
}
export const greeting = () => {
  const h = new Date(Date.now() + 4 * 36e5).getUTCHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
};

export const phoneText = (p: string) => p.replace(/^\+971(\d{2})(\d{3})(\d+)$/, "+971 $1 $2 $3");
export const waLink = (phone: string, text = "") => `https://wa.me/${phone.replace(/\D/g, "")}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

/** Puts the lead's details into a saved message */
export function fillMessage(body: string, l: LeadRow, extra: Record<string, string> = {}) {
  const price = priceText(l);
  const first = l.name === "No name" ? "" : l.name.split(/\s+/)[0];
  const words: Record<string, string> = { name: first, emirate: l.emirate ?? "the UAE", area: sizeText(l) || "your glass", estimate: price ? `AED ${price.text}` : "ready after we know the size", ...extra };
  return body.replace(/\s?\{\{(\w+)\}\}/g, (all, k: string) => { const v = words[k] ?? ""; return v ? (all.startsWith(" ") ? " " : "") + v : ""; });
}
