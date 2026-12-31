import Link from "next/link";
import { notFound } from "next/navigation";
import { Chat } from "@/components/crm/Chat";
import { Track } from "@/components/crm/Glass";
import { Ic } from "@/components/crm/icons";
import { LeadButtons, ResultButton } from "@/components/crm/LeadActions";
import { LeadMore, Notes, Photos, Reopen } from "@/components/crm/LeadExtras";
import { EditLead } from "@/components/crm/LeadForm";
import { QuoteCard } from "@/components/crm/QuoteCard";
import { NextStep } from "@/components/crm/Visits";
import { getLead, listMembers } from "@/lib/crm/data";
import { isExample, requireMember } from "@/lib/crm/db";
import { aed, lostReasons, phoneText, priceText, productNames, sizeText, sources, timelines, whenText } from "@/lib/crm/types";

export default async function LeadPage({ params }: { params: Promise<{ id: string }> }) {
  await requireMember();
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id < 1) notFound();
  const [data, members, example] = await Promise.all([getLead(id), listMembers(), isExample()]);
  if (!data || data.lead.example !== example) notFound();
  const { lead, messages, events, visits, quotes, photos, questions } = data;
  const first = lead.name === "No name" ? "the customer" : lead.name.split(/\s+/)[0];
  const price = priceText(lead);
  const from = lead.source === "meta_form" ? `${lead.platform === "ig" ? "Instagram" : lead.platform === "fb" ? "Facebook" : "Facebook or Instagram"} form` : lead.source === "website" ? "website" : lead.source === "whatsapp" ? "WhatsApp" : "";
  return (
    <>
      <div className="head" style={{ alignItems: "center", marginBottom: 20 }}>
        <Link className="b line sq" href="/admin/leads" aria-label="Back to all leads"><Ic n="back" /></Link>
        <div style={{ flex: "1 1 240px" }}>
          <h1>{lead.name}</h1>
          <p style={{ marginTop: 4, fontSize: 15.5 }}>{lead.is_hot && <span className="pill hot" style={{ marginRight: 8 }}>{lead.hot_reason ?? "Hot"}</span>}{from ? `Came from the ${from}`.replace("the WhatsApp", "WhatsApp") : sources[lead.source]}, {whenText(lead.created_at).replace(/^[TY]/, (c) => c.toLowerCase())}</p>
        </div>
        <div className="r"><ResultButton lead={lead} /><LeadButtons lead={lead} words /></div>
      </div>
      {lead.status === "lost" ? (
        <div className="glow" style={{ display: "flex", flexWrap: "wrap", gap: 14, alignItems: "center", marginBottom: 24 }}>
          <p style={{ flex: 1, fontSize: 16 }}><b>Not going ahead.</b> {lostReasons[lead.lost_reason ?? "other"]}.</p><Reopen id={lead.id} />
        </div>
      ) : (
        <Track status={lead.status} />
      )}
      {lead.status === "won" && lead.won_aed && <p style={{ margin: "-8px 0 20px", fontSize: 17 }}><b>Job won for {aed(lead.won_aed)}</b>{lead.won_at && `, ${whenText(lead.won_at)}`}</p>}
      <div className="lead">
        <div style={{ display: "grid", gap: 28, minWidth: 0 }}>
          <Chat lead={lead} messages={messages} questions={questions} aiOn={lead.ai_enabled} title={<h2>WhatsApp chat</h2>} />
          <Photos id={lead.id} photos={photos} />
          <Notes id={lead.id} notes={lead.notes} key={lead.notes} />
          <section>
            <div className="sec"><h2>What happened</h2></div>
            <ul className="hist">{events.map((e) => <li key={e.id}><span>{whenText(e.created_at)}</span><span style={{ overflowWrap: "anywhere" }}>{e.body}</span><span>{e.actor === "System" ? "" : e.actor}</span></li>)}</ul>
          </section>
        </div>
        <div className="aside">
          <section>
            <div className="sec" style={{ marginBottom: 0 }}><h2>What {first} needs</h2><EditLead lead={lead} /></div>
            <dl className="dl">
              {([
                ["Product", productNames[lead.product]],
                ["Glass area", sizeText(lead)],
                ["Place", [lead.place, lead.emirate].filter(Boolean).join(", ")],
                ["When", lead.timeline ? timelines[lead.timeline] : ""],
                ["Estimate", price ? `AED ${price.text}` : ""],
                ["Phone", lead.phone ? phoneText(lead.phone) : ""],
                ["Email", lead.email ?? ""],
                ["Ad", lead.ad_name ?? ""],
              ] as const).filter(([, v]) => v).map(([k, v]) => [<dt key={k}>{k}</dt>, <dd key={`${k}v`}>{v}</dd>])}
            </dl>
            {lead.request && <p style={{ borderTop: "1px solid var(--line)", paddingTop: 9, overflowWrap: "anywhere" }}>{lead.request}</p>}
          </section>
          <QuoteCard lead={lead} quotes={quotes} />
          <NextStep lead={lead} visits={visits} />
          <LeadMore lead={lead} members={members.filter((m) => m.active)} />
        </div>
      </div>
    </>
  );
}
