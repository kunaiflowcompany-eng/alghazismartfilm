import Link from "next/link";
import { Ic } from "@/components/crm/icons";
import { VisitEvent } from "@/components/crm/Visits";
import { openPastVisits, visitsBetween } from "@/lib/crm/data";
import { requireMember } from "@/lib/crm/db";
import { addDays, dayKey } from "@/lib/crm/types";

const say = (d: string, o: Intl.DateTimeFormatOptions) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { timeZone: "UTC", ...o });
/** The week starts on Monday */
const monday = (d: string) => addDays(d, -((new Date(`${d}T12:00:00Z`).getUTCDay() + 6) % 7));

export default async function CalendarPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireMember();
  const today = dayKey();
  const w = String((await searchParams).week ?? "");
  const start = monday(/^20\d{2}-\d{2}-\d{2}$/.test(w) && !Number.isNaN(Date.parse(w)) ? w : today);
  const [visits, past] = await Promise.all([visitsBetween(start, 7), openPastVisits()]);
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const now = start === monday(today);
  return (
    <>
      <div className="head">
        <div><h1>Calendar</h1><p>{say(start, { day: "numeric", month: "long" })} to {say(days[6], { day: "numeric", month: "long", year: "numeric" })}</p></div>
        <div className="r">
          <Link className="b line sq" href={`/admin/calendar?week=${addDays(start, -7)}`} aria-label="Week before"><Ic n="back" /></Link>
          <Link className="b line" href="/admin/calendar" aria-current={now ? "true" : undefined}>This week</Link>
          <Link className="b line sq" href={`/admin/calendar?week=${addDays(start, 7)}`} aria-label="Week after"><Ic n="next" /></Link>
        </div>
      </div>
      {past.length > 0 && (
        <section className="glow" style={{ marginBottom: 22 }}>
          <h2 style={{ fontSize: 22 }}>How did these visits go?</h2>
          <p className="mut" style={{ marginBottom: 4 }}>Open one and mark it as done, moved or not there.</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))" }}>{past.map((v) => <VisitEvent key={v.id} v={v} />)}</div>
        </section>
      )}
      <div className="week">
        {days.map((d) => {
          const list = visits.filter((v) => dayKey(v.starts_at) === d);
          return (
            <section key={d} className={`day${d === today ? " today" : ""}${list.length ? "" : " none"}`} aria-label={say(d, { weekday: "long", day: "numeric", month: "long" })}>
              <header><span className="d">{say(d, { day: "numeric" })}</span><span>{say(d, { weekday: "long" })}</span></header>
              {list.map((v) => <VisitEvent key={v.id} v={v} />)}
            </section>
          );
        })}
      </div>
      <p className="note" style={{ marginTop: 14 }}>To book a visit, open the <Link className="lnk" href="/admin/leads">lead</Link> and press “Book a visit”.</p>
    </>
  );
}
