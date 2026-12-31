import "server-only";

/**
 * Adds one row through Supabase's REST API. Runs on the server only.
 *
 * Uses the PUBLISHABLE key. Both tables have Row Level Security with a single
 * INSERT policy, so this can add a row and can never read, change or delete one.
 * The secret / service-role key must never be used here.
 *
 * Returns true when the row is stored, also when the same id was stored before
 * (a retry must not create a second order).
 */
export async function insertRow(
  table: "leads" | "enquiries",
  row: Record<string, unknown>,
): Promise<boolean> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    console.error("Supabase environment variables are not set");
    return false;
  }
  try {
    const res = await fetch(`${url}/rest/v1/${table}`, {
      method: "POST",
      headers: { apikey: key, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify(row),
      signal: AbortSignal.timeout(9000),
      cache: "no-store",
    });
    if (res.ok) return true;
    const { code, message } = await res.json().catch(() => ({ code: "", message: "" }));
    if (code === "23505") return true;
    console.error(`Saving to ${table} failed:`, res.status, code, message);
  } catch (e) {
    console.error(`Saving to ${table} failed:`, e instanceof Error ? e.message : e);
  }
  return false;
}
