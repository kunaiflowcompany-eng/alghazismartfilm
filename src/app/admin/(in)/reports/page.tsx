import Link from "next/link";
import { Bars } from "@/components/crm/Bars";
import { AddSpend } from "@/components/crm/SettingsParts";
import { getNumbers, type Group } from "@/lib/crm/data";
import { isBoss, requireMember } from "@/lib/crm/db";
import { addDays, aed, areas, dayKey, lostReasons, num, sources, timelines } from "@/lib/crm/types";

const spans = { "7": "7 days", "30": "30 days", "90": "90 days", all: "Everything" } as const;
const tables: { g: string; name: string; words?: Record<string, string> }[] = [
  { g: "ad", name: "Which ad works best" },
  { g: "area", name: "Size of the glass", words: { ...areas, unknown: "Not known" } },
  { g: "timeline", name: "When they want it", words: { ...timelines, unknown: "Not known" } },
  { g: "emirate", name: "Emirate" },
  { g: "source", name: "Where they came from", words: sources },
];

export default async function ReportsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const me = await requireMember();
  const s = String((await searchParams).days ?? "30");
  const span = (s in spans ? s : "30") as keyof typeof spans;
  const today = dayKey();
  const n = await getNumbers(span === "all" ? "2026-01-01" : addDays(today, 1 - Number(span)), today);
  const steps = [["New leads", n.leads], ["Contacted", n.contacted], ["Interested", n.interested], ["Quote sent", n.quoted], ["Visit booked", n.booked], ["Visited", n.visited], ["Won", n.groups.filter((g) => g.g === "source").reduce((a, g) => a + g.won, 0)]] as const;
  const lost = n.lost.reduce((a, l) => a + l.n, 0);
  // Everything shows the days since the first lead, not empty months before it
  const from = Math.max(0, Math.min(n.days.findIndex((d) => d.n > 0), n.days.length - 14));
  return (
    <>
      <div className="head">
        <div><h1>Reports</h1><p>What the ads bring and where leads stop.</p></div>
        <div className="r">
          <div className="seg">{Object.entries(spans).map(([k, v]) => <Link key={k} href={`/admin/reports?days=${k}`} aria-current={k === span ? "true" : undefined}>{v}</Link>)}</div>
          {isBoss(me) && <AddSpend />}
        </div>
      </div>
      <div className="mon" style={{ marginTop: 0 }}>
        <section>
          <h2>{span === "all" ? "Since the start" : `Last ${spans[span]}`}</h2>
          <p className="say">{n.spend ? <>{aed(n.spend)} on ads, <b>{num(n.leads)} {n.leads === 1 ? "lead" : "leads"}</b></> : <b>{num(n.leads)} {n.leads === 1 ? "lead" : "leads"}</b>}, <b>{n.jobs} {n.jobs === 1 ? "job" : "jobs"}</b>{n.jobs ? <> worth <b>{aed(n.jobs_aed)}</b></> : null}.</p>
          <div className="facts">
            {!!n.spend && n.ad_leads > 0 && <span><b>{aed(n.spend / n.ad_leads)}</b> for each lead from an ad</span>}
            {!!n.spend && n.visited > 0 && <span><b>{aed(n.spend / n.visited)}</b> for each visit</span>}
            {!!n.spend && n.jobs > 0 && <span><b>{aed(n.spend / n.jobs)}</b> for each job</span>}
            {n.reply_min !== null && <span>First reply in <b>{n.reply_min < 90 ? `${num(n.reply_min)} min` : `${num(n.reply_min / 60)} hours`}</b></span>}
          </div>
        </section>
        <section><h3>New leads each day</h3><Bars days={span === "all" && from > 0 ? n.days.slice(from) : n.days} today={today} /></section>
      </div>
      <div className="two" style={{ gridTemplateColumns: undefined }}>
        <section>
          <div className="sec"><h2>How far they come</h2></div>
          {steps.map(([name, v]) => <div key={name} className="hbar"><span>{name}</span><i style={{ width: `${n.leads ? (v / n.leads) * 100 : 0}%` }} /><span><b>{num(v)}</b> <span className="mut">{n.leads ? `${Math.round((v / n.leads) * 100)}%` : ""}</span></span></div>)}
        </section>
        <section id="why">
          <div className="sec"><h2>Why not going ahead</h2>{lost > 0 && <Link className="lnk" href="/admin/leads?status=lost">See them</Link>}</div>
          {n.lost.map((l) => <div key={l.k} className="hbar" style={{ gridTemplateColumns: "minmax(0, 1.3fr) minmax(0, 1fr) 34px" }}><span>{lostReasons[l.k]}</span><i style={{ width: `${(l.n / n.lost[0].n) * 100}%` }} /><b>{num(l.n)}</b></div>)}
          {!lost && <p className="mut">Nobody said no in this time.</p>}
        </section>
      </div>
      {n.leads > 0 && <div className="cmp">{tables.map((t) => <Compare key={t.g} name={t.name} words={t.words} rows={n.groups.filter((g) => g.g === t.g)} />)}</div>}
    </>
  );
}

function Compare({ name, words, rows }: { name: string; words?: Record<string, string>; rows: Group[] }) {
  if (!rows.length) return null;
  const most = Math.max(...rows.map((r) => r.leads));
  return (
    <section style={{ minWidth: 0 }}>
      <div className="sec"><h2>{name}</h2></div>
      <div className="scroll">
        <table className="tbl" style={{ minWidth: 560 }}>
          <thead><tr><th style={{ width: "30%" }} /><th style={{ width: "26%" }}>Leads</th><th className="n">Contacted</th><th className="n">Quote sent</th><th className="n">Visited</th><th className="n">Won</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.k}>
                <td><b style={{ fontWeight: 600 }}>{words?.[r.k] ?? r.k}</b></td>
                <td><div className="hbar" style={{ gridTemplateColumns: "minmax(0, 1fr) 44px", padding: 0 }}><i style={{ width: `${(r.leads / most) * 100}%`, height: 14 }} /><b>{num(r.leads)}</b></div></td>
                <td className="n">{num(r.contacted)}</td><td className="n">{num(r.quoted)}</td><td className="n">{num(r.visited)}</td><td className="n"><b>{num(r.won)}</b></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
