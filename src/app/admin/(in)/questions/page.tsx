import Link from "next/link";
import { Answer, KnowledgeList } from "@/components/crm/Answer";
import { listKnowledge, listQuestions } from "@/lib/crm/data";
import { isExample, requireMember } from "@/lib/crm/db";
import { connected } from "@/lib/crm/connections";
import { sinceText, whenText } from "@/lib/crm/types";

export default async function QuestionsPage() {
  await requireMember();
  const [questions, knowledge, example] = await Promise.all([listQuestions(), listKnowledge(), isExample()]);
  const open = questions.filter((q) => q.status === "open");
  const done = questions.filter((q) => q.status === "answered");
  return (
    <>
      <div className="head"><div><h1>AI questions</h1><p>{open.length ? "The AI did not know these. Answer once, and it remembers." : "When the AI does not know something, it asks you here. It never guesses."}</p></div></div>
      {open.map((q) => (
        <section key={q.id} className="glow" style={{ maxWidth: 820, marginBottom: 14 }}>
          <p className="mut">{q.lead_id ? <Link className="lnk" href={`/admin/leads/${q.lead_id}`}>{q.name}</Link> : "A customer"} asked {sinceText(q.asked_at)} ago</p>
          <h2 style={{ margin: "4px 0 12px" }}>{q.question}</h2>
          <Answer id={q.id} />
        </section>
      ))}
      {!open.length && <div className="empty">{connected.ai() || example ? <><b>No open questions</b>The AI has every answer it needs right now.</> : <><b>The AI is not connected yet</b>Below is what it will know from the first day. You can already add to it.</>}</div>}
      {done.length > 0 && (
        <section style={{ marginTop: 30 }}>
          <div className="sec"><h2>Answered</h2></div>
          <ul className="hist">{done.map((q) => <li key={q.id}><span>{q.answered_at && whenText(q.answered_at)}</span><span><b>{q.question}</b><br />{q.answer}</span><span>{q.saved_to_kb ? "Remembered" : "Only this time"}</span></li>)}</ul>
        </section>
      )}
      <div style={{ marginTop: 34 }}><KnowledgeList items={knowledge} /></div>
    </>
  );
}
