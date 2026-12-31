"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { addPhoto, assignLead, deleteLead, deletePhoto, outcome, saveNotes, setFlag } from "@/app/admin/actions";
import type { Lead } from "@/lib/crm/types";
import { useCrm } from "./Context";
import { Ic } from "./icons";
import { Sure, toast, useAct } from "./ui";

export function Notes({ id, notes }: { id: number; notes: string }) {
  const [text, setText] = useState(notes);
  const { busy, run } = useAct();
  return (
    <section>
      <h2>Your notes</h2>
      <div className="fld" style={{ marginTop: 10 }}>
        <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Only your team sees this" aria-label="Your notes" maxLength={8000} rows={3} />
      </div>
      {text !== notes && <button type="button" className="b dark" style={{ marginTop: 9 }} disabled={busy} onClick={() => run(() => saveNotes(id, text))}>Save note</button>}
    </section>
  );
}

/** Makes a phone photo small enough to send quickly */
async function shrink(file: File): Promise<Blob> {
  const img = await createImageBitmap(file, { imageOrientation: "from-image" });
  for (const [side, quality] of [[1600, 0.82], [1280, 0.72], [960, 0.6]]) {
    const k = Math.min(1, side / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.round(img.width * k);
    c.height = Math.round(img.height * k);
    c.getContext("2d")?.drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise<Blob | null>((ok) => c.toBlob(ok, "image/jpeg", quality));
    if (blob && blob.size < 900_000) return blob;
  }
  throw new Error("too big");
}

export function Photos({ id, photos }: { id: number; photos: { id: number; url: string }[] }) {
  const input = useRef<HTMLInputElement>(null);
  const { boss } = useCrm();
  const { busy, run } = useAct();
  const add = async (file?: File) => {
    if (!file) return;
    const blob = await shrink(file).catch(() => null);
    if (!blob) return toast("This photo could not be read. Try a JPG or a screenshot.", true);
    const f = new FormData();
    f.set("lead", String(id));
    f.set("photo", blob, "photo.jpg");
    run(() => addPhoto(f));
  };
  return (
    <section>
      <div className="sec"><h2>Photos of the glass</h2></div>
      <div className="photos">
        {photos.map((p) => (
          <figure key={p.id}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <a href={p.url} target="_blank" rel="noreferrer"><img src={p.url} alt="Glass at the customer" loading="lazy" /></a>
            {boss && <DeletePhoto id={p.id} />}
          </figure>
        ))}
        <button type="button" className="b line" disabled={busy} onClick={() => input.current?.click()}><Ic n="plus" s={18} />{busy ? "Saving" : "Add a photo"}</button>
        <input ref={input} type="file" accept="image/*" hidden onChange={(e) => { add(e.target.files?.[0]); e.target.value = ""; }} />
      </div>
    </section>
  );
}
function DeletePhoto({ id }: { id: number }) {
  return <Sure label="Delete photo" className="b sq photo-x" ask="This photo is deleted and cannot be brought back." yes="Delete it" work={() => deletePhoto(id)} />;
}

export function LeadMore({ lead, members }: { lead: Lead; members: { email: string; name: string }[] }) {
  const { boss } = useCrm();
  const { busy, run } = useAct();
  const router = useRouter();
  return (
    <section>
      <h2>More</h2>
      <div style={{ display: "grid", gap: 6, marginTop: 8, borderTop: "1px solid var(--line)", paddingTop: 10 }}>
        {members.length > 1 && (
          <label className="fld"><span>Who looks after this lead</span>
            <select value={lead.assigned_to ?? ""} disabled={busy} onChange={(e) => run(() => assignLead(lead.id, e.target.value))}>
              <option value="">Nobody yet</option>
              {members.map((m) => <option key={m.email} value={m.email}>{m.name}</option>)}
            </select>
          </label>
        )}
        <button type="button" role="switch" aria-checked={lead.is_hot} className="sw" style={{ justifyContent: "space-between" }} disabled={busy} onClick={() => run(() => setFlag(lead.id, "is_hot", !lead.is_hot))}><span>Hot lead, keep on top</span><i /></button>
        <button type="button" role="switch" aria-checked={lead.opted_out} className="sw" style={{ justifyContent: "space-between" }} disabled={busy} onClick={() => run(() => setFlag(lead.id, "opted_out", !lead.opted_out))}><span>No bulk messages</span><i /></button>
        {boss && <Sure label="Delete this lead" ask={`${lead.name} is deleted with the chat, quotes, visits and photos. This cannot be brought back. If the job is just not happening, use "Not going ahead" instead.`} yes="Delete for good" work={() => deleteLead(lead.id)} after={() => router.push("/admin/leads")} />}
      </div>
    </section>
  );
}

export function Reopen({ id }: { id: number }) {
  const { busy, run } = useAct();
  return <button type="button" className="b line" disabled={busy} onClick={() => run(() => outcome(id, "reopen"))}>Open it again</button>;
}
