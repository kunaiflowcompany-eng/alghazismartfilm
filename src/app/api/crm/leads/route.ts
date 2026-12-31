import { publicDb } from "@/lib/crm/db";

/**
 * New leads from Facebook or Instagram, sent by Make.
 * Header `x-crm-key` with the key from the CRM settings, body: one lead or a list of leads.
 * Fields: id, created_time, name, phone, email, emirate, area, timeline, ad_id, ad_name,
 * adset_id, campaign_id, campaign_name, form_id, platform. The database checks the key.
 */
export async function POST(request: Request) {
  const key = request.headers.get("x-crm-key") ?? "";
  if (!/^[0-9a-f]{64}$/.test(key)) return Response.json({ error: "Wrong key" }, { status: 401 });
  const text = await request.text();
  if (text.length > 500_000) return Response.json({ error: "Too big" }, { status: 413 });
  let body: unknown;
  try { body = JSON.parse(text); } catch { return Response.json({ error: "Not JSON" }, { status: 400 }); }
  const rows = (Array.isArray(body) ? body : [body]).filter((r) => r && typeof r === "object");
  if (!rows.length || rows.length > 500) return Response.json({ error: "Send 1 to 500 leads" }, { status: 400 });
  const { data, error } = await publicDb().rpc("crm_intake", { p_key: key, p_rows: rows });
  if (error) {
    if (error.code === "42501") return Response.json({ error: "Wrong key" }, { status: 401 });
    console.error("CRM intake:", error.message);
    return Response.json({ error: "Not saved, try again" }, { status: 503 });
  }
  return Response.json(data);
}
