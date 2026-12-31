import Link from "next/link";
import { Answer } from "@/components/crm/Answer";
import { Bars } from "@/components/crm/Bars";
import { Search } from "@/components/crm/Filters";
import { Wall } from "@/components/crm/Glass";
import { Ic } from "@/components/crm/icons";
import { AddLead } from "@/components/crm/LeadForm";
import { LeadLine } from "@/components/crm/LeadLine";
import { mapLink } from "@/components/crm/links";
import { getNumbers, getToday } from "@/lib/crm/data";
import { requireMember } from "@/lib/crm/db";
import { addDays, aed, clock, dayKey, greeting, longDay, num, sizeText, visitKinds } from "@/lib/crm/types";

const some = (n: number, one: string, many: string) => (n ? `${n} ${n === 1 ? one : many}` : "");
const list = (parts: string[]) => { const p = parts.filter(Boolean); return p.length < 2 ? p.join("") : `${p.slice(0, -1).join(", ")} and ${p.at(-1)}`; };

export default async function TodayPage() {
  const me = await requireMember();
  const today = dayKey();
  const [t, n] = await Promise.all([getToday(), getNumbers(addDays(today, -29), today)]);
  const visits = t.visits.filter((v) => v.kind === "site_visit").length;
  const todo = list([
    some(t.hot + t.due, "person to call", "people to call"),
    some(visits, "site visit", "site visits"),
    some(t.visits.length - visits, "installation", "installations"),
    some(t.waiting, "customer waiting for a reply", "customers waiting for a reply"),
    some(t.questions, "question from the AI", "questions from the AI"),
  ]);
  const fresh = t.counts.new ?? 0;
  const lost = t.counts.lost ?? 0;
  const total = Object.values(t.counts).reduce((a, b) => a + b, 0);
  return (
    <>
      <div className="head">
        <div>
          <h1>{greeting()}, {me.name.split(" ")[0]}</h1>
          <p>{todo ? `${todo}.` : fresh ? `${num(fresh)} new leads wait for a first call. The best ones are on top below.` : "Nothing is waiting for you right now."}</p>
        </div>
        <div className="r"><Search /><AddLead /></div>
      </div>

      <div className="sec">
        <h2>Where every lead stands</h2>
        <span className="note">The clearer the glass, the closer the job.</span>
        {lost > 0 ? <Link className="lnk" href="/admin/reports#why">{num(lost)} not going ahead, see why</Link> : total > 0 && <Link className="lnk" href="/admin/leads">All {num(total)} leads</Link>}
      </div>
      <Wall counts={t.counts} />

      <div className="two">
        <section>
          <div className="sec"><h2>Call these first</h2><Link className="lnk" href={t.hot ? "/admin/leads?hot=1" : "/admin/leads?status=new"}>{t.hot ? "All hot leads" : "All new leads"}</Link></div>
          {t.call.map((l) => <LeadLine key={l.id} lead={l} />)}
          {!t.call.length && <div className="empty"><b>Nobody to call now</b>New leads, and people you asked to be reminded about, come here by themselves.</div>}
        </section>
        <div>
          <section>
            <div className="sec"><h2>{longDay(new Date().toISOString()).replace(",", "")}</h2><Link className="lnk" href="/admin/calendar">Calendar</Link></div>
            {t.visits.map((v) => (
              <div className="vis" key={v.id}>
                <span className="d">{clock(v.starts_at)}</span>
                <div><b><Link href={`/admin/leads/${v.lead_id}`}>{visitKinds[v.kind]}, {v.name}</Link></b><em>{[v.address, sizeText(v)].filter(Boolean).join(", ")}</em></div>
                <a className="b line sq" href={mapLink(v)} target="_blank" rel="noreferrer" aria-label={`Show ${v.name} on the map`}><Ic n="pin" s={19} /></a>
              </div>
            ))}
            {!t.visits.length && <p className="mut" style={{ borderTop: "1px solid var(--line)", padding: "13px 0" }}>No visits today.</p>}
          </section>
          {t.question && (
            <section className="glow" style={{ marginTop: 14 }}>
              <h2 style={{ fontSize: 22 }}>The AI needs your answer</h2>
              <p style={{ margin: "5px 0 12px", fontSize: 16 }}>{t.question.name ?? "A customer"} asks: “{t.question.question}”</p>
              <Answer id={t.question.id} small key={t.question.id} />
            </section>
          )}
        </div>
      </div>

      <div className="mon">
        <section>
          <h2>Last 30 days</h2>
          <p className="say">
            {n.spend ? <>{aed(n.spend)} on ads brought <b>{num(n.ad_leads)} {n.ad_leads === 1 ? "lead" : "leads"}</b></> : <><b>{num(n.leads)} new {n.leads === 1 ? "lead" : "leads"}</b></>}
            {n.jobs ? <> and <b>{n.jobs} {n.jobs === 1 ? "job" : "jobs"}</b> worth <b>{aed(n.jobs_aed)}</b></> : null}.
          </p>
          <div className="facts">
            {!!n.spend && n.ad_leads > 0 && <span><b>{aed(n.spend / n.ad_leads)}</b> for each lead</span>}
            {!!n.spend && n.jobs > 0 && <span><b>{aed(n.spend / n.jobs)}</b> for each job</span>}
            {n.reply_min !== null && <span>First reply in <b>{n.reply_min < 90 ? `${num(n.reply_min)} min` : `${num(n.reply_min / 60)} hours`}</b></span>}
            {!n.jobs && <span>Mark a lead as won to see your jobs here.</span>}
          </div>
        </section>
        <section>
          <div className="sec" style={{ marginBottom: 0 }}><h3>New leads each day</h3><span className="note">Today {n.days.at(-1)?.n ?? 0}</span></div>
          <Bars days={n.days} today={today} />
        </section>
      </div>
    </>
  );
}
