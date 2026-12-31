"use client";

import { useRef, useState } from "react";
import { normalisePhone, sendLead, type LeadDraft, type LeadPayload } from "@/lib/leads";

const KEY = "ag-contact";
type Saved = { name: string; phone: string; emirate: string };

function readSaved(): Saved {
  try {
    const v = JSON.parse(window.localStorage.getItem(KEY) ?? "{}");
    const s = (x: unknown) => (typeof x === "string" ? x : "");
    return { name: s(v.name), phone: s(v.phone), emirate: s(v.emirate) };
  } catch {
    return { name: "", phone: "", emirate: "" };
  }
}

/** crypto.randomUUID is missing on plain http, e.g. a phone testing over the local network */
export function newId(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

/**
 * Name, number and place, shared by the quote and order cards. They are kept in
 * this browser so a returning visitor does not type them again. The cards are
 * only mounted after a press; the booking form on the Car Tint page is mounted
 * once the page runs in the browser. So reading localStorage here is safe.
 */
export function useLeadForm({ name: needsName = true }: { name?: boolean } = {}) {
  const [saved] = useState(readSaved);
  const [name, setName] = useState(saved.name);
  const [phone, setPhone] = useState(saved.phone);
  const [emirate, setEmirate] = useState(saved.emirate);
  const [tried, setTried] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "failed">("idle");
  const [reference, setReference] = useState<string | null>(null);
  // One id per card, so a second press or a retry cannot create a second order
  const requestId = useRef<string | null>(null);

  const invalid = {
    name: needsName && !name.trim(),
    phone: !normalisePhone(phone),
    emirate: !emirate.trim(),
  };

  async function submit(
    ready: boolean,
    build: (common: Saved) => LeadDraft,
  ) {
    setTried(true);
    if (status === "sending") return;
    if (!ready || invalid.name || invalid.phone || invalid.emirate) return;
    setStatus("sending");
    const common = { name: name.trim(), phone: phone.trim(), emirate: emirate.trim() };
    try {
      window.localStorage.setItem(KEY, JSON.stringify(common));
    } catch {
      /* storage unavailable: the visitor types it again next time */
    }
    try {
      requestId.current ??= newId();
      const res = await sendLead({ ...build(common), requestId: requestId.current } as LeadPayload);
      setReference(res.reference);
      setStatus("idle");
    } catch (e) {
      console.error("Request was not sent:", e);
      setStatus("failed");
    }
  }

  /** Ready for a second request, for a form that stays on the page */
  const reset = () => {
    requestId.current = null;
    setReference(null);
    setTried(false);
  };

  return { reset, name, setName, phone, setPhone, emirate, setEmirate, tried, invalid, status, reference, submit };
}

export type LeadFormState = ReturnType<typeof useLeadForm>;
