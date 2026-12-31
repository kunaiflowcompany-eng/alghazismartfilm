"use client";

import { useEffect, useState } from "react";
import { countAudience, deleteCampaign, deleteTemplate, saveCampaign, saveTemplate } from "@/app/admin/actions";
import type { Audience } from "@/lib/crm/data";
import { areas, emirates, languages, num, purposes, stages, timelines, type Template } from "@/lib/crm/types";
import { useCrm } from "./Context";
import { Ic } from "./icons";
import { ActForm, Dialog, Field, Options, Sure, useAct } from "./ui";

const groups: { key: keyof Audience; name: string; from: Record<string, string> }[] = [
  { key: "status", name: "Stage", from: { ...Object.fromEntries(stages.filter((s) => s.id !== "won").map((s) => [s.id, s.name])), lost: "Not going ahead" } },
  { key: "timeline", name: "When they want it", from: timelines },
  { key: "area", name: "Size", from: areas },
  { key: "emirate", name: "Emirate", from: Object.fromEntries(emirates.map((e) => [e, e])) },
];
/** The parts of a saved message that change for each person */
const sample: Record<string, string> = { name: "Name", emirate: "Emirate", area: "size", estimate: "AED estimate", quote: "quote number", link: "link", visit: "day and time" };
const show = (body: string) => body.replace(/\{\{(\w+)\}\}/g, (_, k: string) => `[${sample[k] ?? k}]`);

export function NewCampaign() {
  const { templates } = useCrm();
  const [open, setOpen] = useState(false);
  const [who, setWho] = useState<Audience>({ status: ["new"], timeline: [], area: [], emirate: [] });
  const [people, setPeople] = useState<number | null>(null);
  const [tpl, setTpl] = useState(() => templates.find((t) => t.purpose === "old_leads")?.id ?? templates[0]?.id ?? 0);
  const [perDay, setPerDay] = useState("50");
  const { busy, run } = useAct();
  useEffect(() => {
    if (!open) return;
    let old = false;
    countAudience(who).then((n) => { if (!old) setPeople(n); }, () => { if (!old) setPeople(null); });
    return () => { old = true; };
  }, [who, open]);
  const flip = (k: keyof Audience, v: string) => setWho({ ...who, [k]: who[k].includes(v) ? who[k].filter((x) => x !== v) : [...who[k], v] });
  const text = templates.find((t) => t.id === tpl)?.body ?? "";
  const days = people && Number(perDay) > 0 ? Math.ceil(people / Number(perDay)) : 0;
  return (
    <>
      <button type="button" className="b go" onClick={() => setOpen(true)}><Ic n="plus" s={18} />Prepare a bulk message</button>
      {open && (
        <Dialog title="Prepare a bulk message" wide onClose={() => setOpen(false)}>
          <form style={{ display: "grid", gap: 18 }} onSubmit={(e) => { e.preventDefault(); const name = String(new FormData(e.currentTarget).get("name") ?? ""); run(() => saveCampaign(name, tpl, who, Number(perDay)), () => setOpen(false)); }}>
            {groups.map((g) => (
              <div key={g.key}>
                <p style={{ fontWeight: 600, marginBottom: 7 }}>{g.name} <span className="note">{who[g.key].length ? "" : "everyone"}</span></p>
                <div className="chips">{Object.entries(g.from).map(([k, v]) => <button key={k} type="button" aria-pressed={who[g.key].includes(k)} onClick={() => flip(g.key, k)}>{v}</button>)}</div>
              </div>
            ))}
            <Field label="Message"><select value={tpl} onChange={(e) => setTpl(Number(e.target.value))}>{templates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></Field>
            <p className="msg out" style={{ alignSelf: "auto", maxWidth: "100%" }} dir="auto">{show(text)}</p>
            <div className="fgrid">
              <Field label="How many people a day"><input inputMode="numeric" value={perDay} onChange={(e) => setPerDay(e.target.value.replace(/\D/g, ""))} /></Field>
              <Field label="Name of this list" hint="only for you"><input name="name" required maxLength={120} placeholder="Old leads from November" /></Field>
            </div>
            <p style={{ fontSize: 17 }}><b>{people === null ? "Counting" : `${num(people)} people`}</b>{days > 0 && `, done in ${days} ${days === 1 ? "day" : "days"}`}</p>
            <div className="acts"><button className="b go big" disabled={busy || !people}>Save</button></div>
          </form>
        </Dialog>
      )}
    </>
  );
}

export const DeleteCampaign = ({ id }: { id: number }) => <Sure label="Delete" ask="This prepared list is deleted. The leads stay." yes="Delete it" work={() => deleteCampaign(id)} />;

export function Templates() {
  const { templates, boss } = useCrm();
  const [open, setOpen] = useState<Template | "new" | null>(null);
  const edit = open !== "new" ? open : null;
  return (
    <>
      <div className="sec" style={{ alignItems: "center", marginTop: 34 }}>
        <h2>Ready messages</h2>
        <span className="note">You also find these when you write to one person.</span>
        <button type="button" className="b line" style={{ marginLeft: "auto" }} onClick={() => setOpen("new")}><Ic n="plus" s={18} />New message</button>
      </div>
      <div className="kb">
        {templates.map((t) => (
          <button key={t.id} type="button" className="card" onClick={() => setOpen(t)}>
            <b>{t.name}</b><span dir="auto">{show(t.body)}</span>
            {t.buttons.length > 0 && <span className="note">Buttons: {t.buttons.join(", ")}</span>}
          </button>
        ))}
      </div>
      {open && (
        <Dialog title={edit ? "Change the message" : "New message"} wide onClose={() => setOpen(null)}>
          <ActForm action={saveTemplate} button="Save message" after={() => setOpen(null)} extra={edit && boss && <Sure label="Delete" className="b line" ask="This message is deleted for good." yes="Delete it" work={() => deleteTemplate(edit.id)} after={() => setOpen(null)} />}>
            {edit && <input type="hidden" name="id" value={edit.id} />}
            <Field label="Name"><input name="name" defaultValue={edit?.name} required maxLength={120} /></Field>
            <Field label="Used for"><select name="purpose" defaultValue={edit?.purpose ?? "other"}><Options from={purposes} /></select></Field>
            <Field label="Text" hint="{{name}}, {{emirate}}, {{area}} and {{estimate}} are filled in for each person" wide><textarea name="body" defaultValue={edit?.body} required maxLength={1024} rows={6} dir="auto" /></Field>
            <Field label="Language"><select name="language" defaultValue={edit?.language ?? "en"}><Options from={languages} /></select></Field>
            <Field label="Buttons" hint="with a comma between, up to 3"><input name="buttons" defaultValue={edit?.buttons.join(", ")} maxLength={200} /></Field>
            <Field label="Kind for WhatsApp" wide><select name="category" defaultValue={edit?.category ?? "marketing"}><option value="marketing">Offer or reminder</option><option value="utility">About a quote, visit or order</option></select></Field>
          </ActForm>
        </Dialog>
      )}
    </>
  );
}
