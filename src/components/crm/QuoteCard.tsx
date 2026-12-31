"use client";

import { useState } from "react";
import { deleteQuote, quoteStatus, saveQuote } from "@/app/admin/actions";
import { dateText, num, quoteStates, whenText, type LeadRow, type Quote, type QuoteItem } from "@/lib/crm/types";
import { estimateFilm, filmPrices } from "@/lib/smart-film";
import { useCrm } from "./Context";
import { Ic } from "./icons";
import { WriteDialog } from "./LeadActions";
import { Dialog, Sure, useAct } from "./ui";

type Line = { label: string; qty: string; unit: string; price: string };
const toLine = (i: Pick<QuoteItem, "label" | "qty" | "unit" | "price">): Line => ({ label: i.label, qty: String(i.qty), unit: i.unit, price: String(i.price) });

/** First lines of a new quote, worked out from the size of the glass with the website's prices */
function firstLines(lead: LeadRow): Line[] {
  if (lead.product !== "smart_film" && lead.product !== "film_only") return [{ label: "", qty: "1", unit: "pc", price: "" }];
  const installed = lead.product === "smart_film";
  const e = lead.area_sqm ? estimateFilm(Number(lead.area_sqm), installed) : null;
  return [
    { label: installed ? "Smart film with installation" : "Smart film, film only", qty: e ? String(e.area) : "", unit: "sq.m", price: String(installed ? filmPrices.installed : filmPrices.filmOnly) },
    { label: "Transformer", qty: e ? String(e.transformers) : "", unit: "pc", price: String(filmPrices.transformer) },
  ];
}

export function QuoteCard({ lead, quotes }: { lead: LeadRow; quotes: Quote[] }) {
  const { boss } = useCrm();
  const [edit, setEdit] = useState<Quote | "new" | null>(null);
  const [send, setSend] = useState(false);
  const { busy, run } = useAct();
  const q = quotes[0];
  const editor = edit && <QuoteEditor lead={lead} quote={edit === "new" ? undefined : edit} onClose={() => setEdit(null)} />;
  if (!q)
    return (
      <section className="qt">
        <h2>Quote</h2>
        <p className="mut" style={{ margin: "6px 0 12px" }}>{lead.area_sqm ? "The prices are filled in for you from the size of the glass." : "No quote yet."}</p>
        <button type="button" className="b go" onClick={() => setEdit("new")}><Ic n="doc" s={18} />Make a quote</button>
        {editor}
      </section>
    );
  const waits = q.needs_approval && q.status === "draft" && !boss;
  return (
    <section className="qt">
      <div className="sec" style={{ justifyContent: "space-between", marginBottom: 8 }}>
        <h2>Quote {q.number}</h2>
        <span className="note" style={q.status === "draft" ? undefined : { color: q.status === "rejected" ? "var(--red)" : "var(--edge)", fontWeight: 600 }}>
          {q.status === "sent" && q.sent_at ? `Sent ${whenText(q.sent_at).replace("Today", "today")}` : quoteStates[q.status]}
        </span>
      </div>
      <dl className="dl" style={{ marginTop: 0 }}>
        {q.items.map((i, n) => [
          <dt key={`t${n}`}>{i.label}<em>{i.qty} {i.unit === "pc" ? "" : i.unit} at AED {num(i.price)}</em></dt>,
          <dd key={`d${n}`}>{num(i.amount)}</dd>,
        ])}
        {q.vat > 0 && [<dt key="v">VAT {q.vat_percent}%</dt>, <dd key="vv">{num(q.vat)}</dd>]}
      </dl>
      <div className="tot">Total<span className="d"><span className="aed">AED</span>{num(q.total)}</span></div>
      {q.needs_approval && q.status === "draft" && <p className="note" style={{ marginBottom: 10 }}>Over 30 sq.m. {boss ? "Check it, then send it yourself." : "The owner has to check and send it."}</p>}
      <div className="acts">
        <button type="button" className="b line" onClick={() => setEdit(q)}>Change</button>
        <a className="b line" href={`/admin/quotes/${q.id}/pdf`} target="_blank">PDF</a>
        <button type="button" className="b go" disabled={waits || !lead.phone} onClick={() => setSend(true)}><Ic n="send" s={17} />{q.status === "draft" ? "Send" : "Send again"}</button>
      </div>
      {q.status === "sent" && (
        <div className="acts" style={{ marginTop: 9 }}>
          <button type="button" className="b line" disabled={busy} onClick={() => run(() => quoteStatus(q.id, "accepted"))}>They accepted</button>
          <button type="button" className="b line" disabled={busy} onClick={() => run(() => quoteStatus(q.id, "rejected"))}>They refused</button>
        </div>
      )}
      <p style={{ marginTop: 10, display: "flex", gap: 18 }}>
        <button type="button" className="lnk" onClick={() => setEdit("new")}>New quote</button>
        {q.status === "draft" && boss && <Sure label="Delete quote" ask={`Quote ${q.number} is deleted and cannot be brought back.`} yes="Delete it" work={() => deleteQuote(q.id)} />}
      </p>
      {quotes.length > 1 && (
        <ul className="hist" style={{ marginTop: 8 }}>
          {quotes.slice(1).map((o) => (
            <li key={o.id} style={{ gridTemplateColumns: "1fr auto" }}>
              <a className="lnk" href={`/admin/quotes/${o.id}/pdf`} target="_blank">{o.number}, AED {num(o.total)}</a>
              <span>{quoteStates[o.status]}, {dateText(o.created_at)}</span>
            </li>
          ))}
        </ul>
      )}
      {editor}
      {send && (
        <WriteDialog
          lead={lead}
          title={`Send quote ${q.number}`}
          extra={{ quote: q.number, link: `${location.origin}/quote/${q.token}` }}
          start={`Hi ${lead.name === "No name" ? "" : lead.name.split(/\s+/)[0]}, here is your quote ${q.number} from Al Ghazi Smart Film. Total: AED ${num(q.total)}.\n${location.origin}/quote/${q.token}`.replace("Hi ,", "Hi,")}
          onClose={() => setSend(false)}
          onSend={(text) => run(() => quoteStatus(q.id, "sent", text))}
        />
      )}
    </section>
  );
}

function QuoteEditor({ lead, quote, onClose }: { lead: LeadRow; quote?: Quote; onClose: () => void }) {
  const { vat } = useCrm();
  const { busy, run } = useAct();
  const [lines, setLines] = useState<Line[]>(() => (quote ? quote.items.map(toLine) : firstLines(lead)));
  const set = (i: number, k: keyof Line, v: string) => setLines(lines.map((l, n) => (n === i ? { ...l, [k]: v } : l)));
  const sums = lines.map((l) => (Number(l.qty) || 0) * (Number(l.price) || 0));
  const sub = sums.reduce((a, b) => a + b, 0);
  const tax = vat ? (sub * vat) / 100 : 0;
  // Typing the size also fills in how many transformers are needed
  const size = (i: number, v: string) => {
    const pieces = Number(v) > 0 ? String(Math.ceil(Number(v) / filmPrices.sqmPerTransformer)) : "";
    setLines(lines.map((l, n) => (n === i ? { ...l, qty: v } : lines[i].unit === "sq.m" && l.label === "Transformer" ? { ...l, qty: pieces } : l)));
  };
  return (
    <Dialog title={quote ? `Change quote ${quote.number}` : `Quote for ${lead.name}`} wide onClose={onClose}>
      <form
        className="body"
        style={{ padding: 0 }}
        onSubmit={(e) => { e.preventDefault(); run(() => saveQuote(lead.id, lines.map((l) => ({ label: l.label, qty: Number(l.qty), unit: l.unit, price: Number(l.price) })), quote?.id), onClose); }}
      >
        {lines.map((l, i) => (
          <div key={i} className="qline">
            <input aria-label="What" placeholder="What" value={l.label} onChange={(e) => set(i, "label", e.target.value)} required />
            <input aria-label="Amount" placeholder="Amount" inputMode="decimal" value={l.qty} onChange={(e) => size(i, e.target.value)} required />
            <input aria-label="Unit" placeholder="Unit" value={l.unit} onChange={(e) => set(i, "unit", e.target.value)} />
            <input aria-label="Price in AED" placeholder="AED each" inputMode="decimal" value={l.price} onChange={(e) => set(i, "price", e.target.value)} required />
            <b className="sum" style={{ textAlign: "right" }}>{num(sums[i])}</b>
            <button type="button" className="b sq" style={{ width: 40 }} aria-label="Remove this line" disabled={lines.length === 1} onClick={() => setLines(lines.filter((_, n) => n !== i))}><Ic n="x" s={18} /></button>
          </div>
        ))}
        <button type="button" className="lnk" style={{ justifySelf: "start" }} onClick={() => setLines([...lines, { label: "", qty: "1", unit: "pc", price: "" }])}><Ic n="plus" s={16} />Add a line</button>
        <div style={{ borderTop: "2px solid var(--ink)", paddingTop: 10, textAlign: "right" }}>
          {vat ? <p className="mut">VAT {vat}%: {num(tax)}</p> : null}
          <p className="d" style={{ fontSize: 32, fontWeight: 800 }}><span className="aed">Total AED</span>{num(sub + tax)}</p>
        </div>
        <div className="acts"><button className="b go big" disabled={busy}>Save quote</button></div>
      </form>
    </Dialog>
  );
}
