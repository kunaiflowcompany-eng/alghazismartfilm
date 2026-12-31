import type { FilmColourId } from "@/lib/smart-film";
import type { Car, Shade } from "@/lib/tint";

/** What the browser sends to /api/lead. The price is worked out again on the server. */
export type LeadPayload = { requestId: string; locale: "en" | "ar"; page: string; website?: string } & (
  | { kind: "quote"; name: string; phone: string; emirate: string; product: string; visit?: boolean }
  | { kind: "booking"; phone: string; emirate: string; car: Car; shade: Shade }
  | {
      kind: "order";
      name: string;
      phone: string;
      emirate: string;
      colour: FilmColourId;
      installation: boolean;
      sqm: number;
    }
  | { kind: "contact"; name: string; phone: string; email: string; product: string; message: string }
);

/** Turns "050 123 4567" into "+971501234567". Returns null when it cannot be a phone number. */
export function normalisePhone(raw: string): string | null {
  const latin = raw.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
  if (/[^\d+\s().-]/.test(latin)) return null;
  let digits = latin.replace(/\D/g, "");
  if (latin.trim().startsWith("+")) {
    /* already international */
  } else if (digits.startsWith("00")) digits = digits.slice(2);
  else if (digits.startsWith("0")) digits = `971${digits.slice(1)}`;
  else if (/^5\d{8}$/.test(digits)) digits = `971${digits}`;
  if (digits.startsWith("9710")) digits = `971${digits.slice(4)}`;
  if (digits.startsWith("971") && !/^971\d{8,9}$/.test(digits)) return null;
  return digits.length >= 8 && digits.length <= 15 ? `+${digits}` : null;
}

/** Sends a lead. Throws when nothing was saved, so the form can keep what was typed. */
export async function sendLead(payload: LeadPayload): Promise<{ reference: string }> {
  const res = await fetch("/api/lead", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(25_000),
  });
  if (!res.ok) throw new Error(`Lead was not accepted (${res.status})`);
  return res.json();
}

type WithoutId<T> = T extends unknown ? Omit<T, "requestId"> : never;
/** A lead before it has its id */
export type LeadDraft = WithoutId<LeadPayload>;
