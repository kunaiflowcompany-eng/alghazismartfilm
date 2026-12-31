"use client";

import { useState } from "react";
import { logMessage, outcome, saveVisit, setStage } from "@/app/admin/actions";
import { dayKey, fillMessage, lostReasons, phoneText, stages, visitKinds, waLink, type LeadRow, type Visit } from "@/lib/crm/types";
import { useCrm } from "./Context";
import { Ic, Wa } from "./icons";
import { ActForm, Dialog, Field, Options, toast, useAct } from "./ui";

/** Call and WhatsApp. After a call the panel asks how it went, so nothing is forgotten. */
export function LeadButtons({ lead, words }: { lead: LeadRow; words?: boolean }) {
  const { example } = useCrm();
  const [open, setOpen] = useState<"call" | "wa" | null>(null);
  const first = lead.name.split(/\s+/)[0];
  if (!lead.phone) return <span className="note">No phone number</span>;
  const call = <><Ic n="phone" s={17} />Call</>;
  return (
    <>
      {example ? (
        <button type="button" className="b dark" onClick={() => setOpen("call")}>{call}</button>
      ) : (
        <a className="b dark" href={`tel:${lead.phone}`} onClick={() => setOpen("call")}>{call}</a>
      )}
      <button type="button" className={`b line${words ? "" : " sq"}`} onClick={() => setOpen("wa")} aria-label={`WhatsApp to ${first}`}>
        <span className="wa"><Wa s={21} /></span>
        {words && "WhatsApp"}
      </button>
      {open === "call" && <ResultDialog lead={lead} called onClose={() => setOpen(null)} />}
      {open === "wa" && <WriteDialog lead={lead} onClose={() => setOpen(null)} />}
    </>
  );
}

/** "What happened?" on the lead's own page */
export function ResultButton({ lead }: { lead: LeadRow }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="b line res" onClick={() => setOpen(true)}><Ic n="edit" s={17} />What happened?</button>
      {open && <ResultDialog lead={lead} onClose={() => setOpen(false)} />}
    </>
  );
}

function ResultDialog({ lead, called, onClose }: { lead: LeadRow; called?: boolean; onClose: () => void }) {
  const { example } = useCrm();
  const { busy, run } = useAct();
  const [step, setStep] = useState<"" | "won" | "lost" | "visit" | "stage">("");
  const save = (what: string, reason?: string, value?: string) => run(() => outcome(lead.id, what, reason, value), onClose);
  const first = lead.name === "No name" ? "the customer" : lead.name.split(/\s+/)[0];
  const title = step === "won" ? "Job won" : step === "lost" ? "Why not?" : step === "visit" ? "Book a visit" : step === "stage" ? "Move to a stage" : called ? `How did it go with ${first}?` : `What happened with ${first}?`;
  return (
    <Dialog title={title} onClose={onClose}>
      {step === "" && (
        <>
          {called && <p className="mut">{example ? "This is an example, so no real call is made. " : ""}Number: <b style={{ color: "var(--ink)", fontSize: 18 }}>{phoneText(lead.phone ?? "")}</b></p>}
          <div className="pick">
            <button type="button" className="b line" disabled={busy} onClick={() => save("no_answer")}><Ic n="clock" />No answer, remind me again</button>
            <button type="button" className="b line" disabled={busy} onClick={() => save("interested")}><Ic n="check" />Interested</button>
            <button type="button" className="b line" disabled={busy} onClick={() => setStep("visit")}><Ic n="cal" />Book a visit</button>
            <button type="button" className="b line" disabled={busy} onClick={() => setStep("won")}><Ic n="flame" />Job won</button>
            <button type="button" className="b line" disabled={busy} onClick={() => setStep("lost")}><Ic n="x" />Not going ahead</button>
          </div>
          {!called && <button type="button" className="lnk" onClick={() => setStep("stage")}>Move to another stage by hand</button>}
        </>
      )}
      {step === "won" && (
        <form className="fgrid" onSubmit={(e) => { e.preventDefault(); save("won", undefined, String(new FormData(e.currentTarget).get("aed") ?? "")); }}>
          <Field label="Price of the job in AED" wide><input name="aed" inputMode="decimal" defaultValue={lead.estimate_aed ?? ""} required /></Field>
          <div className="w acts"><button className="b go" disabled={busy}>Save the won job</button></div>
        </form>
      )}
      {step === "lost" && (
        <div className="pick">
          {Object.entries(lostReasons).map(([k, v]) => <button key={k} type="button" className="b line" style={{ minHeight: 48 }} disabled={busy} onClick={() => save("lost", k)}>{v}</button>)}
        </div>
      )}
      {step === "visit" && <VisitForm lead={lead} after={onClose} />}
      {step === "stage" && (
        <div className="pick">
          {stages.filter((s) => s.id !== "won").map((s) => <button key={s.id} type="button" className="b line" style={{ minHeight: 48 }} disabled={busy || s.id === lead.status} onClick={() => run(() => setStage(lead.id, s.id), onClose)}>{s.name}{s.id === lead.status && " (now)"}</button>)}
        </div>
      )}
    </Dialog>
  );
}

/** Books a new visit, or moves an existing one */
export function VisitForm({ lead, visit, after }: { lead?: Pick<LeadRow, "id" | "place" | "emirate">; visit?: Visit; after: () => void }) {
  const at = visit && new Date(Date.parse(visit.starts_at) + 4 * 36e5).toISOString();
  return (
    <ActForm action={saveVisit} after={after} button={visit ? "Save the new time" : "Book it"}>
      {visit ? <input type="hidden" name="id" value={visit.id} /> : <input type="hidden" name="lead" value={lead?.id} />}
      {!visit && <Field label="What for" wide><select name="kind"><Options from={visitKinds} /></select></Field>}
      <Field label="Day"><input type="date" name="day" min={visit ? undefined : dayKey()} defaultValue={at?.slice(0, 10)} required /></Field>
      <Field label="Time"><input type="time" name="time" step={900} defaultValue={at?.slice(11, 16) ?? "10:00"} required /></Field>
      <Field label="Address" hint="area, building" wide><input name="address" defaultValue={visit?.address ?? [lead?.place, lead?.emirate].filter(Boolean).join(", ")} /></Field>
      <Field label="Note" hint="if needed" wide><input name="notes" defaultValue={visit?.notes} /></Field>
    </ActForm>
  );
}

/** Writes with the person's own WhatsApp and keeps a copy in the chat */
export function WriteDialog({ lead, onClose, start, extra, title, onSend }: { lead: LeadRow; onClose: () => void; start?: string; extra?: Record<string, string>; title?: string; onSend?: (text: string) => void }) {
  const { templates, example } = useCrm();
  const { run } = useAct();
  const usable = templates.filter((t) => extra || !["quote", "visit"].includes(t.purpose));
  const wanted = lead.status === "new" ? "first" : "followup";
  const best = usable.filter((t) => t.purpose === wanted);
  const [text, setText] = useState(() => start ?? fillMessage((best.find((t) => t.language === lead.language) ?? best[0])?.body ?? "", lead, extra));
  const send = () => {
    if (onSend) onSend(text);
    else run(() => logMessage(lead.id, text, "out"));
    if (example) toast("Example: saved in the chat, nothing was really sent");
    onClose();
  };
  return (
    <Dialog title={title ?? `Write to ${lead.name === "No name" ? "the customer" : lead.name.split(/\s+/)[0]}`} onClose={onClose}>
      {!start && usable.length > 0 && (
        <Field label="Ready messages">
          <select defaultValue="" onChange={(e) => { const t = usable.find((x) => String(x.id) === e.target.value); if (t) setText(fillMessage(t.body, lead, extra)); }}>
            <option value="">Choose one</option>
            {usable.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </Field>
      )}
      <Field label="Message"><textarea value={text} onChange={(e) => setText(e.target.value)} rows={7} dir="auto" maxLength={4000} /></Field>
      <p className="note">{example ? "This is an example lead. Nothing is really sent." : "WhatsApp opens with this text. Press send there. A copy stays in the chat here."}</p>
      <div className="acts">
        {example || !text.trim() ? (
          <button type="button" className="b go big" disabled={!text.trim()} onClick={send}><Wa />Send</button>
        ) : (
          <a className="b go big" href={waLink(lead.phone ?? "", text)} target="_blank" rel="noreferrer" onClick={send}><Wa />Open in WhatsApp</a>
        )}
      </div>
    </Dialog>
  );
}
