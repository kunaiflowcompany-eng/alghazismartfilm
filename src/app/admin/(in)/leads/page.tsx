import Link from "next/link";
import { Board } from "@/components/crm/Board";
import { Pick, Search } from "@/components/crm/Filters";
import { frostOf } from "@/components/crm/Glass";
import { Ic } from "@/components/crm/icons";
import { LeadButtons } from "@/components/crm/LeadActions";
import { AddLead, ImportLeads } from "@/components/crm/LeadForm";
import { Price } from "@/components/crm/LeadLine";
import { adNames, boardLeads, listLeads, PAGE, type Filters } from "@/lib/crm/data";
import { requireMember } from "@/lib/crm/db";
import { areas, callReason, emirates, num, sizeText, sources, stages, statusName, timelines, whenText } from "@/lib/crm/types";

type Params = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

export default async function LeadsPage({ searchParams }: { searchParams: Promise<Params> }) {
  await requireMember();
  const p = await searchParams;
  const f: Filters = { q: one(p.q), status: one(p.status), source: one(p.source), emirate: one(p.emirate), area: one(p.area), timeline: one(p.timeline), ad: one(p.ad), hot: one(p.hot) };
  const board = one(p.view) === "board";
  const page = Math.max(1, Math.floor(Number(one(p.page))) || 1);
  const link = (set: Record<string, string | undefined>) => {
    const next = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...f, view: board ? "board" : undefined, ...set })) if (v) next.set(k, v);
    return `/admin/leads${next.size ? `?${next}` : ""}`;
  };
  const [ads, list, cols] = await Promise.all([adNames(), board ? null : listLeads(f, page), board ? boardLeads({ ...f, status: undefined }, stages.map((s) => s.id), 25) : null]);
  const filtered = Object.values(f).some(Boolean);
  const count = list?.count ?? cols?.reduce((a, c) => a + c.count, 0) ?? 0;
  const pages = Math.max(1, Math.ceil(count / PAGE));
  const csv = new URLSearchParams(Object.entries(f).filter((e): e is [string, string] => !!e[1]));
  return (
    <>
      <div className="head">
        <div><h1>Leads</h1><p>{num(count)} {count === 1 ? "person" : "people"}{filtered ? " match your choice" : ""}</p></div>
        <div className="r"><ImportLeads /><AddLead /></div>
      </div>
      <div className="bar pickers">
        <Search live />
        {!board && <Pick name="status" label="Every stage" options={{ open: "Still open", ...Object.fromEntries(stages.map((s) => [s.id, s.name])), lost: "Not going ahead" }} />}
        <Pick name="timeline" label="Any time" options={timelines} />
        <Pick name="area" label="Any size" options={areas} />
        <Pick name="emirate" label="All emirates" options={Object.fromEntries(emirates.map((e) => [e, e]))} />
        <Pick name="source" label="From anywhere" options={sources} />
        {ads.length > 1 && <Pick name="ad" label="All ads" options={Object.fromEntries(ads.map((a) => [a, a]))} />}
        {filtered && <Link className="lnk" href={board ? "/admin/leads?view=board" : "/admin/leads"}>Clear</Link>}
      </div>
      <div className="bar" style={{ justifyContent: "space-between" }}>
        <div className="seg">
          <Link href={link({ view: undefined })} aria-current={board ? undefined : "true"}><Ic n="list" s={18} />List</Link>
          <Link href={link({ view: "board", status: undefined })} aria-current={board ? "true" : undefined}><Ic n="cols" s={18} />Board</Link>
        </div>
        {count > 0 && <a className="lnk" href={`/admin/leads.csv?${csv}`} download><Ic n="down" s={17} />Download as Excel table</a>}
      </div>

      {cols && <Board cols={cols.map((c) => ({ ...c, more: link({ view: undefined, status: c.status }) }))} frost={stages.map((_, i) => frostOf(i, 0.6))} />}

      {list && list.rows.length > 0 && (
        <>
          <table className="tbl stack">
            <thead><tr><th>Name</th><th>Stage</th><th>Glass</th><th>When</th><th className="n">Price</th><th>Came</th><th /></tr></thead>
            <tbody>
              {list.rows.map((l) => (
                <tr key={l.id}>
                  <td><Link className="nm" href={`/admin/leads/${l.id}`} prefetch={false}>{l.name}</Link><div className="mut">{l.is_hot || l.waiting ? callReason(l) : (l.request ?? "").slice(0, 70)}</div></td>
                  <td><span className={`pill ${l.status === "won" || l.status === "lost" ? l.status : l.is_hot ? "hot" : ""}`}>{statusName(l.status)}</span></td>
                  <td style={{ gridColumn: "1 / -1" }}>{[sizeText(l), l.emirate].filter(Boolean).join(", ") || <span className="mut">Not known</span>}</td>
                  <td className="mut">{l.timeline ? timelines[l.timeline] : ""}</td>
                  <td className="n"><Price lead={l} /></td>
                  <td className="mut" style={{ whiteSpace: "nowrap" }}>{whenText(l.created_at)}</td>
                  <td style={{ gridColumn: "1 / -1" }}><div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}><LeadButtons lead={l} /></div></td>
                </tr>
              ))}
            </tbody>
          </table>
          {pages > 1 && (
            <div className="pages">
              {page > 1 && <Link className="b line" href={link({ page: page > 2 ? String(page - 1) : undefined })}><Ic n="back" s={18} />Newer</Link>}
              <span className="mut">Page {page} of {pages}</span>
              {page < pages && <Link className="b line" href={link({ page: String(page + 1) })}>Older<Ic n="next" s={18} /></Link>}
            </div>
          )}
        </>
      )}
      {list && !list.rows.length && (
        <div className="empty">{filtered ? <><b>Nobody matches</b>Change a filter, or <Link className="lnk" href="/admin/leads">show everyone</Link>.</> : <><b>No leads yet</b>Orders and messages from the website come here by themselves. You can also add one by hand or from a Facebook file.</>}</div>
      )}
    </>
  );
}
