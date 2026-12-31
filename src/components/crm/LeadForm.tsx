"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { importLeads, saveLead } from "@/app/admin/actions";
import { decodeTable, parseTable } from "@/lib/crm/csv";
import { areas, emirates, languages, productNames, timelines, type Lead } from "@/lib/crm/types";
import { Ic } from "./icons";
import { ActForm, Dialog, Field, Options, toast } from "./ui";

export function LeadFields({ lead }: { lead?: Lead }) {
  return (
    <>
      {lead && <input type="hidden" name="id" value={lead.id} />}
      <Field label="Name"><input name="name" defaultValue={lead?.name} required maxLength={160} autoComplete="off" /></Field>
      <Field label="Phone number"><input name="phone" type="tel" defaultValue={lead?.phone ?? ""} required={!lead} placeholder="050 123 4567" autoComplete="off" /></Field>
      <Field label="Emirate">
        <select name="emirate" defaultValue={lead?.emirate ?? ""}>
          <option value="">Not known</option>
          {[...new Set([...emirates, ...(lead?.emirate ? [lead.emirate] : [])])].map((e) => <option key={e}>{e}</option>)}
        </select>
      </Field>
      <Field label="Area or building"><input name="place" defaultValue={lead?.place ?? ""} maxLength={300} /></Field>
      <Field label="What they need"><select name="product" defaultValue={lead?.product}><Options from={productNames} /></select></Field>
      <Field label="Glass area in sq.m" hint="if they know it"><input name="area_sqm" inputMode="decimal" defaultValue={lead?.area_sqm ?? ""} /></Field>
      <Field label="About how big"><select name="area_bucket" defaultValue={lead?.area_bucket ?? ""}><Options from={areas} empty="Not known" /></select></Field>
      <Field label="When"><select name="timeline" defaultValue={lead?.timeline ?? ""}><Options from={timelines} empty="Not known" /></select></Field>
      <Field label="Email" hint="if any"><input name="email" type="email" defaultValue={lead?.email ?? ""} autoComplete="off" /></Field>
      <Field label="Language"><select name="language" defaultValue={lead?.language ?? "en"}><Options from={languages} /></select></Field>
      <Field label="What they asked for" wide><textarea name="request" defaultValue={lead?.request ?? ""} maxLength={4000} /></Field>
    </>
  );
}

export function AddLead() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  return (
    <>
      <button type="button" className="b go" onClick={() => setOpen(true)}><Ic n="plus" s={18} />Add lead</button>
      {open && (
        <Dialog title="Add a lead" wide onClose={() => setOpen(false)}>
          <ActForm action={saveLead} button="Save lead" after={(r) => { if (r.value) { setOpen(false); router.push(`/admin/leads/${r.value}`); } }}>
            <LeadFields />
          </ActForm>
        </Dialog>
      )}
    </>
  );
}

export function EditLead({ lead }: { lead: Lead }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="lnk" onClick={() => setOpen(true)}>Change</button>
      {open && (
        <Dialog title="Change the details" wide onClose={() => setOpen(false)}>
          <ActForm action={saveLead} button="Save changes" after={() => setOpen(false)}><LeadFields lead={lead} /></ActForm>
        </Dialog>
      )}
    </>
  );
}

/** Reads a Facebook lead file in the browser and sends the rows in small groups */
export function ImportLeads() {
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState<Record<string, string>[]>([]);
  const [state, setState] = useState("");
  const router = useRouter();
  const read = async (file?: File) => {
    setRows([]);
    setState("");
    if (!file) return;
    const list = parseTable(decodeTable(await file.arrayBuffer()));
    const ok = list.length > 0 && ["phone_number", "phone", "mobile", "whatsapp", "whatsapp_number", "phone number"].some((k) => k in list[0]);
    if (!ok) return setState("This file has no phone column. Use the file you download from Facebook Lead Center, or a table with the columns name and phone.");
    setRows(list);
  };
  const send = async () => {
    let added = 0;
    for (let i = 0; i < rows.length; i += 300) {
      setState(`Reading ${Math.min(i + 300, rows.length)} of ${rows.length}`);
      const r = await importLeads(rows.slice(i, i + 300)).catch(() => ({ error: "The connection stopped. Choose the file again, leads already saved are skipped." }));
      if ("error" in r && r.error) return setState(r.error);
      added += Number((r as { value?: number }).value ?? 0);
    }
    toast(`${added} new leads added`);
    setOpen(false);
    setRows([]);
    setState("");
    router.refresh();
  };
  const busy = state.startsWith("Reading");
  return (
    <>
      <button type="button" className="b line" onClick={() => setOpen(true)}><Ic n="up" s={18} />Add from a file</button>
      {open && (
        <Dialog title="Add leads from a file" onClose={() => !busy && setOpen(false)}>
          <p className="mut">Choose the file from Facebook Lead Center. People who are already here are not added twice.</p>
          <Field label="File"><input type="file" accept=".csv,.tsv,.txt,text/csv" onChange={(e) => read(e.target.files?.[0])} style={{ paddingTop: 9 }} /></Field>
          {rows.length > 0 && <p><b>{rows.length} leads found.</b> The first one: {rows[0].full_name || rows[0].name || "no name"}</p>}
          {state && <p className={busy ? "mut" : "err"} role="status">{state}</p>}
          <div className="acts"><button type="button" className="b go" disabled={!rows.length || busy} onClick={send}>Add them</button></div>
        </Dialog>
      )}
    </>
  );
}
