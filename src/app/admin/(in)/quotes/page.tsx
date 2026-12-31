import Link from "next/link";
import { listQuotes } from "@/lib/crm/data";
import { requireMember } from "@/lib/crm/db";
import { aed, dateText, num, quoteStates } from "@/lib/crm/types";

export default async function QuotesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireMember();
  const asked = String((await searchParams).status ?? "");
  const all = await listQuotes();
  const rows = asked in quoteStates ? all.filter((q) => q.status === asked) : all;
  const sent = all.filter((q) => q.status === "sent");
  const check = all.filter((q) => q.status === "draft" && q.needs_approval).length;
  return (
    <>
      <div className="head"><div><h1>Quotes</h1><p>{sent.length ? `${sent.length} sent and waiting for an answer, worth ${aed(sent.reduce((a, q) => a + Number(q.total), 0))}.` : "Every quote you made."}{check ? ` ${check} over 30 sq.m ${check === 1 ? "needs" : "need"} the owner's OK.` : ""}</p></div></div>
      <div className="bar">
        <div className="seg">
          <Link href="/admin/quotes" aria-current={asked in quoteStates ? undefined : "true"}>All</Link>
          {Object.entries(quoteStates).map(([k, v]) => <Link key={k} href={`/admin/quotes?status=${k}`} aria-current={asked === k ? "true" : undefined}>{v}</Link>)}
        </div>
      </div>
      {rows.length ? (
        <table className="tbl stack">
          <thead><tr><th>Customer</th><th>Quote</th><th>State</th><th className="n">Total</th><th>Made</th><th /></tr></thead>
          <tbody>
            {rows.map((q) => (
              <tr key={q.id}>
                <td><Link className="nm" href={`/admin/leads/${q.lead_id}`} prefetch={false}>{q.name}</Link><div className="mut">{q.emirate}</div></td>
                <td style={{ whiteSpace: "nowrap" }}>{q.number}</td>
                <td><span className={`pill ${q.status === "accepted" ? "won" : q.status === "rejected" ? "lost" : q.status === "sent" ? "ok" : ""}`}>{q.status === "draft" && q.needs_approval ? "Owner has to check" : quoteStates[q.status]}</span></td>
                <td className="n"><span className="d" style={{ fontSize: 24 }}><span className="aed">AED</span>{num(q.total)}</span></td>
                <td className="mut">{dateText(q.created_at)}</td>
                <td className="n"><a className="lnk" href={`/admin/quotes/${q.id}/pdf`} target="_blank">Open PDF</a></td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="empty"><b>No quotes here</b>Open a lead and press “Make a quote”. The prices are filled in from the size of the glass.</div>
      )}
    </>
  );
}
