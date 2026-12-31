import { makeCsv } from "@/lib/crm/csv";
import { exportLeads } from "@/lib/crm/data";
import { currentMember } from "@/lib/crm/db";
import { areas, dayKey, lostReasons, productNames, sources, statusName, timelines } from "@/lib/crm/types";

const day = (v: string | null) => (v ? new Date(Date.parse(v) + 4 * 36e5).toISOString().slice(0, 16).replace("T", " ") : "");

export async function GET(request: Request) {
  const me = await currentMember();
  if (!me || me === "denied") return new Response("Sign in first", { status: 401 });
  const p = new URL(request.url).searchParams;
  const get = (k: string) => p.get(k) || undefined;
  const rows = await exportLeads({ q: get("q"), status: get("status"), source: get("source"), emirate: get("emirate"), area: get("area"), timeline: get("timeline"), ad: get("ad"), hot: get("hot") });
  const csv = makeCsv(
    ["Name", "Phone", "Email", "Stage", "Why not", "Emirate", "Place", "Size", "Exact sq.m", "When", "Product", "Asked for", "Estimate AED", "Job AED", "Came from", "Ad", "Came on", "First contact", "Next reminder", "Notes"],
    rows.map((l) => [l.name, l.phone && ` ${l.phone}`, l.email, statusName(l.status), l.lost_reason && lostReasons[l.lost_reason], l.emirate, l.place, l.area_bucket && areas[l.area_bucket], l.area_sqm && Number(l.area_sqm), l.timeline && timelines[l.timeline], productNames[l.product], l.request, l.estimate_aed && Number(l.estimate_aed), l.won_aed && Number(l.won_aed), sources[l.source], l.ad_name, day(l.created_at), day(l.first_contact_at), day(l.next_followup_at), l.notes]),
  );
  return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="al-ghazi-leads-${dayKey()}.csv"`, "Cache-Control": "private, no-store" } });
}
