"use client";

import { answerQuestion, deleteKnowledge, saveKnowledge } from "@/app/admin/actions";
import type { Knowledge } from "@/lib/crm/data";
import { kbGroups } from "@/lib/crm/types";
import { useState } from "react";
import { useCrm } from "./Context";
import { Ic } from "./icons";
import { ActForm, Dialog, Field, Options, Sure, useAct } from "./ui";

/** A box to answer one question the AI could not */
export function Answer({ id, small }: { id: number; small?: boolean }) {
  const { busy, run } = useAct();
  return (
    <form style={{ display: "grid", gap: 6 }} onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); run(() => answerQuestion(f)); }}>
      <input type="hidden" name="id" value={id} />
      <div style={{ display: "flex", gap: 8 }} className="fld">
        {small ? <input name="answer" placeholder="Type your answer" aria-label="Your answer" required maxLength={4000} autoComplete="off" /> : <textarea name="answer" placeholder="Type your answer" aria-label="Your answer" required maxLength={4000} rows={2} style={{ minHeight: 48 }} />}
        <button className="b go" disabled={busy}>Send</button>
      </div>
      <label className="ck"><input type="checkbox" name="keep" defaultChecked />The AI remembers this for next time</label>
    </form>
  );
}

export function KnowledgeList({ items }: { items: Knowledge[] }) {
  const { boss } = useCrm();
  const [open, setOpen] = useState<Knowledge | "new" | null>(null);
  const edit = open !== "new" ? open : null;
  return (
    <>
      <div className="sec" style={{ alignItems: "center" }}>
        <h2>What the AI knows</h2>
        <span className="note">It only answers from this list. Everything else it asks you.</span>
        {boss && <button type="button" className="b line" style={{ marginLeft: "auto" }} onClick={() => setOpen("new")}><Ic n="plus" s={18} />Add something</button>}
      </div>
      {Object.entries(kbGroups).map(([k, name]) => {
        const list = items.filter((i) => i.category === k);
        return list.length > 0 && (
          <section key={k}>
            <h3 style={{ margin: "14px 0 9px" }}>{name}</h3>
            <div className="kb">
              {list.map((i) => (
                <button key={i.id} type="button" className={`card${i.active ? "" : " off"}`} disabled={!boss} onClick={() => setOpen(i)}>
                  <b>{i.title}</b><span>{i.content}</span>{!i.active && <span className="note">Switched off</span>}
                </button>
              ))}
            </div>
          </section>
        );
      })}
      {open && (
        <Dialog title={edit ? "Change what the AI knows" : "Teach the AI something"} onClose={() => setOpen(null)}>
          <ActForm action={saveKnowledge} button="Save" after={() => setOpen(null)} extra={edit && <Sure label="Delete" className="b line" ask="The AI forgets this for good." yes="Delete it" work={() => deleteKnowledge(edit.id)} after={() => setOpen(null)} />}>
            {edit && <input type="hidden" name="id" value={edit.id} />}
            <Field label="Kind" wide><select name="category" defaultValue={edit?.category ?? "faq"}><Options from={kbGroups} /></select></Field>
            <Field label="Topic or question" wide><input name="title" defaultValue={edit?.title} required maxLength={200} /></Field>
            <Field label="What the AI should say" wide><textarea name="content" defaultValue={edit?.content} required maxLength={4000} rows={5} /></Field>
            {edit && <label className="ck w"><input type="checkbox" name="active" defaultChecked={edit.active} />The AI may use this</label>}
          </ActForm>
        </Dialog>
      )}
    </>
  );
}
