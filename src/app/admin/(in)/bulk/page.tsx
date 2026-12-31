import { DeleteCampaign, NewCampaign, Templates } from "@/components/crm/Bulk";
import { connected } from "@/lib/crm/connections";
import { listCampaigns, listTemplates } from "@/lib/crm/data";
import { isBoss, requireMember } from "@/lib/crm/db";
import { areas, num, stages, timelines } from "@/lib/crm/types";

const words: Record<string, string> = { ...areas, ...timelines, ...Object.fromEntries(stages.map((s) => [s.id, s.name])), lost: "Not going ahead" };

export default async function BulkPage() {
  const me = await requireMember();
  const [campaigns, templates] = await Promise.all([listCampaigns(), listTemplates()]);
  return (
    <>
      <div className="head">
        <div><h1>Bulk messages</h1><p>Write to many old leads at once in WhatsApp, a few each day, the warmest first.</p></div>
        <div className="r"><NewCampaign /></div>
      </div>
      {!connected.whatsapp() && <div className="glow" style={{ marginBottom: 22, maxWidth: 820 }}><b>Sending starts after WhatsApp is connected.</b> Until then you can prepare everything here. Nothing is sent by itself.</div>}
      {campaigns.map((c) => {
        const days = Math.ceil(c.people / c.per_day);
        const who = [...(c.filters.status ?? []), ...(c.filters.timeline ?? []), ...(c.filters.area ?? []), ...(c.filters.emirate ?? [])].map((k) => words[k] ?? k);
        return (
          <section key={c.id} className="card" style={{ maxWidth: 820, marginBottom: 12 }}>
            <div className="sec" style={{ marginBottom: 6 }}><h2>{c.name}</h2><span className="pill">{connected.whatsapp() ? "Ready" : "Waiting for WhatsApp"}</span></div>
            <p>{num(c.people)} people, {c.per_day} a day, done in {days} {days === 1 ? "day" : "days"}. Message: {templates.find((t) => t.id === c.template_id)?.name ?? "deleted, choose a new one"}.</p>
            <p className="mut">To: {who.length ? who.join(", ") : "everyone"}</p>
            {isBoss(me) && <p style={{ marginTop: 6 }}><DeleteCampaign id={c.id} /></p>}
          </section>
        );
      })}
      {!campaigns.length && <div className="empty"><b>Nothing prepared yet</b>Choose who should get a message and what it says. You see at once how many people that is.</div>}
      <Templates />
    </>
  );
}
