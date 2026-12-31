import Link from "next/link";
import { ExampleSwitch, FollowupForm, IntakeKey, QuoteTerms, Team } from "@/components/crm/SettingsParts";
import { connected } from "@/lib/crm/connections";
import { getSettings, listAiLogs, listMembers } from "@/lib/crm/data";
import { isBoss, isExample, requireMember } from "@/lib/crm/db";
import { whenText } from "@/lib/crm/types";
import { SITE_URL } from "@/lib/seo";

export default async function SettingsPage() {
  const me = await requireMember();
  const [s, members, logs, example] = await Promise.all([getSettings(), listMembers(), listAiLogs(), isExample()]);
  const boss = isBoss(me);
  const facebook = s.intake?.last_used_at ? `Working. Last used ${whenText(s.intake.last_used_at)}.` : s.intake ? "The key is made. Put it into Make to finish." : "Not connected yet. Until then, add leads from the Facebook file.";
  const rows: [string, string, boolean][] = [
    ["Website", "Working. Orders, quote requests and messages come in by themselves.", true],
    ["Facebook and Instagram leads", facebook, !!s.intake?.last_used_at],
    ["WhatsApp", connected.whatsapp() ? "Connected." : "Not connected yet. Messages open in your own WhatsApp and a copy stays here.", connected.whatsapp()],
    ["AI answers", connected.ai() ? "Connected." : "Not connected yet. It comes after WhatsApp.", connected.ai()],
    ["Email alerts", connected.email() ? "Connected." : "Not connected yet. It needs the Gmail app password on Hostinger.", connected.email()],
  ];
  return (
    <>
      <div className="head"><div><h1>Settings</h1><p>What is connected, and how quotes and reminders work.</p></div></div>
      <div className="set">
        <div>
          <section>
            <h2>Example data</h2>
            <p>Shows the panel full of made-up leads, for a meeting or to try things out. Your real leads stay hidden and safe. Only this browser changes.</p>
            <ExampleSwitch on={example} />
          </section>
          <section>
            <h2>Connections</h2>
            <div style={{ marginTop: 12 }}>
              {rows.map(([name, text, on]) => <div key={name} className="conn"><div><b>{name}</b><p>{text}</p></div><span className={`pill ${on ? "ok" : "lost"}`}>{on ? "On" : "Not yet"}</span></div>)}
            </div>
            {boss && <div style={{ marginTop: 14 }}><IntakeKey has={!!s.intake} url={`${SITE_URL}/api/crm/leads`} /></div>}
          </section>
          {boss && <section><h2>People</h2><p>Only people on this list can sign in. First add them here, then make their login in Supabase with the same email.</p><Team members={members} me={me.email} /></section>}
        </div>
        <div>
          {boss && <section><h2>Quotes</h2><p>These lines go on every new quote. Leave a box empty and it is left out.</p><QuoteTerms s={s.quote} /></section>}
          {boss && <section><h2>Reminders</h2><p>After “No answer”, the lead comes back to your Today page on these days. After the last one it moves to Not going ahead.</p><FollowupForm days={s.followup.days} /></section>}
          <section>
            <h2>What the AI did</h2>
            <p>Every answer of the AI is written down here, so you can check it.</p>
            {logs.length ? (
              <ul className="hist">{logs.map((l) => <li key={l.id}><span>{whenText(l.created_at)}</span><span><Link className="lnk" href={`/admin/leads/${l.lead_id}`}>{l.name}</Link><br />“{l.input}”<br /><b>{l.output}</b></span><span>${Number(l.cost_usd).toFixed(3)}</span></li>)}</ul>
            ) : (
              <p className="mut">Nothing yet.</p>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
