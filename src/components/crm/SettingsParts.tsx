"use client";

import { useState } from "react";
import { memberActive, newIntakeKey, saveFollowup, saveMember, saveQuoteSettings, saveSpend, showExample } from "@/app/admin/actions";
import type { MemberRow } from "@/lib/crm/data";
import { dayKey, type QuoteSettings } from "@/lib/crm/types";
import { Ic } from "./icons";
import { ActForm, Dialog, Field, toast, useAct } from "./ui";

export function ExampleSwitch({ on }: { on: boolean }) {
  const { busy, run } = useAct();
  return <button type="button" role="switch" aria-checked={on} className="sw" disabled={busy} onClick={() => run(() => showExample(!on))}><span>{busy ? "One moment" : on ? "Showing example data" : "Show example data"}</span><i /></button>;
}
export function ExampleOff() {
  const { busy, run } = useAct();
  return <button type="button" className="lnk" disabled={busy} onClick={() => run(() => showExample(false))}>Back to the real leads</button>;
}

export function QuoteTerms({ s }: { s: QuoteSettings }) {
  return (
    <ActForm action={saveQuoteSettings} button="Save quote terms">
      <Field label="Quote is valid for" hint="days"><input name="valid_days" inputMode="numeric" defaultValue={s.valid_days ?? ""} /></Field>
      <Field label="Advance" hint="percent"><input name="advance_percent" inputMode="decimal" defaultValue={s.advance_percent ?? ""} /></Field>
      <Field label="VAT" hint="percent, empty means no VAT line"><input name="vat_percent" inputMode="decimal" defaultValue={s.vat_percent ?? ""} /></Field>
      <Field label="TRN" hint="tax number"><input name="trn" defaultValue={s.trn} maxLength={40} /></Field>
      <Field label="Terms at the bottom of the quote" hint="one per line" wide><textarea name="terms" defaultValue={s.terms} maxLength={3000} rows={4} /></Field>
    </ActForm>
  );
}

export function FollowupForm({ days }: { days: number[] }) {
  return (
    <ActForm action={saveFollowup} button="Save days">
      {[0, 1, 2].map((i) => <Field key={i} label={`${["First", "Second", "Third"][i]} reminder`} hint="days after no answer"><input name={`d${i + 1}`} inputMode="numeric" defaultValue={days[i] ?? ""} /></Field>)}
    </ActForm>
  );
}

const roles: Record<string, string> = { admin: "Full access", owner: "Owner", sales: "Sales person" };
export function Team({ members, me }: { members: MemberRow[]; me: string }) {
  const { busy, run } = useAct();
  const [open, setOpen] = useState(false);
  return (
    <>
      {members.map((m) => (
        <div key={m.email} className="conn">
          <div><b>{m.name}</b><p>{m.email}. {roles[m.role]}. {!m.active ? "Switched off." : m.user_id ? "Has signed in." : "Has not signed in yet."}</p></div>
          {m.email !== me && <button type="button" className="b line" disabled={busy} onClick={() => run(() => memberActive(m.email, !m.active))}>{m.active ? "Switch off" : "Switch on"}</button>}
        </div>
      ))}
      <button type="button" className="b line" style={{ marginTop: 14 }} onClick={() => setOpen(true)}><Ic n="plus" s={18} />Add a person</button>
      {open && (
        <Dialog title="Add a person" onClose={() => setOpen(false)}>
          <ActForm action={saveMember} button="Add" after={() => setOpen(false)}>
            <Field label="Name"><input name="name" required maxLength={80} /></Field>
            <Field label="Email"><input name="email" type="email" required maxLength={200} /></Field>
            <Field label="What they may do" wide><select name="role" defaultValue="sales"><option value="sales">Sales person: leads, chats, visits and quotes</option><option value="owner">Owner: everything, also deleting and settings</option></select></Field>
          </ActForm>
        </Dialog>
      )}
    </>
  );
}

export function IntakeKey({ has, url }: { has: boolean; url: string }) {
  const { busy, run } = useAct();
  const [key, setKey] = useState("");
  const [ask, setAsk] = useState(false);
  const make = () => run(newIntakeKey, (r) => { setAsk(false); if (r.value) setKey(String(r.value)); });
  return (
    <>
      {key ? (
        <div className="card" style={{ display: "grid", gap: 10 }}>
          <p><b>Copy this key now.</b> It is shown only once.</p>
          <p className="key">{key}</p>
          <p className="note">In Make, send new leads to <b>{url}</b> with the header <b>x-crm-key</b>.</p>
          <button type="button" className="b dark" style={{ justifySelf: "start" }} onClick={() => navigator.clipboard.writeText(key).then(() => toast("Key copied"), () => toast("Copy it by hand", true))}>Copy key</button>
        </div>
      ) : (
        <button type="button" className="b line" disabled={busy} onClick={() => (has ? setAsk(true) : make())}>{has ? "Make a new key" : "Make the connection key"}</button>
      )}
      {ask && (
        <Dialog title="Make a new key?" onClose={() => setAsk(false)}>
          <p>The old key stops working at once. Leads from Facebook wait until the new key is in Make.</p>
          <div className="acts"><button type="button" className="b line" onClick={() => setAsk(false)}>Keep the old key</button><button type="button" className="b dark" disabled={busy} onClick={make}>Make a new key</button></div>
        </Dialog>
      )}
    </>
  );
}

export function AddSpend() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="b line" onClick={() => setOpen(true)}><Ic n="plus" s={18} />Add ad cost</button>
      {open && (
        <Dialog title="Add what the ads cost" onClose={() => setOpen(false)}>
          <ActForm action={saveSpend} button="Save ad cost" after={() => setOpen(false)}>
            <Field label="From"><input name="from" type="date" max={dayKey()} defaultValue={dayKey()} required /></Field>
            <Field label="To"><input name="to" type="date" max={dayKey()} defaultValue={dayKey()} required /></Field>
            <Field label="Amount in AED" hint="for all these days together" wide><input name="amount" inputMode="decimal" required /></Field>
            <Field label="Ad campaign" hint="if you know it" wide><input name="campaign" maxLength={200} /></Field>
          </ActForm>
        </Dialog>
      )}
    </>
  );
}
