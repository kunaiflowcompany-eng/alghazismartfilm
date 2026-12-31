"use client";

import Link from "next/link";
import { useState } from "react";
import { visitStatus } from "@/app/admin/actions";
import { clock, dayKey, isPast, longDay, sizeText, visitKinds, whenText, type LeadRow, type Visit } from "@/lib/crm/types";
import { Ic } from "./icons";
import { mapLink } from "./links";
import { VisitForm } from "./LeadActions";
import { Dialog, useAct } from "./ui";

const states: Record<string, string> = { done: "Done", cancelled: "Cancelled", no_show: "Customer was not there" };

function VisitActs({ visit, after }: { visit: Visit; after?: () => void }) {
  const { busy, run } = useAct();
  const [move, setMove] = useState(false);
  const past = isPast(visit.starts_at) || dayKey(visit.starts_at) === dayKey();
  return (
    <>
      <div className="acts">
        <button type="button" className="b dark" disabled={busy} onClick={() => run(() => visitStatus(visit.id, "done"), after)}><Ic n="check" s={17} />Done</button>
        <button type="button" className="b line" onClick={() => setMove(true)}>Move</button>
        {past && <button type="button" className="b line" disabled={busy} onClick={() => run(() => visitStatus(visit.id, "no_show"), after)}>Not there</button>}
        <button type="button" className="b line" disabled={busy} onClick={() => run(() => visitStatus(visit.id, "cancelled"), after)}>Cancel it</button>
      </div>
      {move && <Dialog title="Move to another time" onClose={() => setMove(false)}><VisitForm visit={visit} after={() => { setMove(false); after?.(); }} /></Dialog>}
    </>
  );
}

/** "Next step" on the lead page */
export function NextStep({ lead, visits }: { lead: LeadRow; visits: Visit[] }) {
  const [book, setBook] = useState(false);
  const open = visits.filter((v) => v.status === "booked").sort((a, b) => a.starts_at.localeCompare(b.starts_at));
  const closed = lead.status === "lost" || lead.status === "won";
  return (
    <section>
      <h2>Next step</h2>
      {open.map((v) => (
        <div key={v.id} style={{ marginBottom: 12 }}>
          <div className="nx"><Ic n={v.kind === "installation" ? "tool" : "cal"} s={22} /><div><b>{visitKinds[v.kind]}, {longDay(v.starts_at)}, {clock(v.starts_at)}</b>{v.address && <em>{v.address}</em>}</div></div>
          <VisitActs visit={v} />
        </div>
      ))}
      {!open.length && (
        <div className="nx">
          <Ic n="clock" s={22} />
          <div>
            {closed ? <b>Nothing planned</b> : lead.next_followup_at ? <><b>{isPast(lead.next_followup_at) ? "Follow up now" : `Follow up on ${whenText(lead.next_followup_at)}`}</b><em>It comes back to your Today page by itself</em></> : <b>{lead.status === "new" ? "Call or write for the first time" : "Call, send a quote or book a visit"}</b>}
          </div>
        </div>
      )}
      <button type="button" className="b line" onClick={() => setBook(true)}><Ic n="cal" s={18} />{lead.status === "won" ? "Book the installation" : "Book a visit"}</button>
      {book && <Dialog title="Book a visit" onClose={() => setBook(false)}><VisitForm lead={lead} after={() => setBook(false)} /></Dialog>}
    </section>
  );
}

/** One visit in the calendar */
export function VisitEvent({ v }: { v: Visit }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={`ev ${v.kind} ${v.status}`} onClick={() => setOpen(true)}>
        <b>{clock(v.starts_at)} {v.name}</b>
        <span>{visitKinds[v.kind]}{v.address && `, ${v.address}`}</span>
        {v.status !== "booked" && <span><strong>{states[v.status]}</strong></span>}
      </button>
      {open && (
        <Dialog title={v.name} onClose={() => setOpen(false)}>
          <div>
            <p style={{ fontSize: 17, fontWeight: 600 }}>{visitKinds[v.kind]}, {longDay(v.starts_at)}, {clock(v.starts_at)}</p>
            <p className="mut">{[v.address, sizeText(v)].filter(Boolean).join(", ")}</p>
            {v.notes && <p style={{ marginTop: 6 }}>{v.notes}</p>}
          </div>
          <p style={{ display: "flex", gap: 20 }}>
            <Link className="lnk" href={`/admin/leads/${v.lead_id}`}>Open the lead</Link>
            <a className="lnk" href={mapLink(v)} target="_blank" rel="noreferrer">Show on the map</a>
          </p>
          {v.status === "booked" ? <VisitActs visit={v} after={() => setOpen(false)} /> : <p><b>{states[v.status]}</b></p>}
        </Dialog>
      )}
    </>
  );
}
