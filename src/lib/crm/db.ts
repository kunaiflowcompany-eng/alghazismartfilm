import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

/* The browser never talks to Supabase. Our server does, as the signed-in person,
   with the publishable key: the database rules decide what that person can see. */
function env() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Supabase environment variables are not set");
  return { url, key };
}

export const crmDb = cache(async () => {
  const { url, key } = env();
  const [jar, head] = await Promise.all([cookies(), headers()]);
  return createServerClient(url, key, {
    cookieOptions: { httpOnly: true, secure: head.get("x-forwarded-proto") === "https", sameSite: "lax", path: "/" },
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => jar.set(name, value, options));
        } catch {
          // Pages cannot write cookies. src/proxy.ts refreshes them instead.
        }
      },
    },
  });
});

/** Without a login. May only call crm_public_quote and crm_intake. */
export function publicDb() {
  const { url, key } = env();
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export type Member = { email: string; name: string; role: "admin" | "owner" | "sales" };

/** The signed-in team member, "denied" for a login that is not on the team, or null. */
export const currentMember = cache(async (): Promise<Member | "denied" | null> => {
  const db = await crmDb();
  const { data } = await db.auth.getClaims();
  if (!data) return null;
  const { data: rows, error } = await db.from("crm_members").select("email,name,role").eq("user_id", data.claims.sub).eq("active", true);
  if (error) throw new Error(error.message);
  if (rows.length) return rows[0] as Member;
  const claim = await db.rpc("crm_claim");
  return (claim.data as Member | null) ?? "denied";
});

export async function requireMember(): Promise<Member> {
  const me = await currentMember();
  if (!me || me === "denied") redirect("/admin/login");
  return me;
}

export const isBoss = (m: Member) => m.role !== "sales";

export const EXAMPLE_COOKIE = "crm-example";
/** True while this browser shows the example data instead of the real leads. */
export const isExample = cache(async () => (await cookies()).get(EXAMPLE_COOKIE)?.value === "1");
