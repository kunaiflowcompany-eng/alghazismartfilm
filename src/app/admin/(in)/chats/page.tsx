import Link from "next/link";
import { Chat } from "@/components/crm/Chat";
import { Ic } from "@/components/crm/icons";
import { getLead, listChats } from "@/lib/crm/data";
import { isExample, requireMember } from "@/lib/crm/db";
import { whenText } from "@/lib/crm/types";

export default async function ChatsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireMember();
  const [chats, example] = await Promise.all([listChats(), isExample()]);
  const asked = Number((await searchParams).lead) || 0;
  const id = chats.some((c) => c.id === asked) ? asked : (chats[0]?.id ?? 0);
  const data = id ? await getLead(id) : null;
  const waiting = chats.filter((c) => c.waiting).length;
  const open = data && data.lead.example === example ? data : null;
  return (
    <>
      <div className="head"><div><h1>Chats</h1><p>{waiting ? `${waiting} ${waiting === 1 ? "customer waits" : "customers wait"} for your reply.` : chats.length ? "Everyone has an answer." : "WhatsApp chats with your customers."}</p></div></div>
      {!chats.length && <div className="empty"><b>No chats yet</b>When you write to a lead in WhatsApp from here, a copy stays on this page. After WhatsApp is connected, every message comes in by itself.</div>}
      {chats.length > 0 && (
        <div className={`chats${asked ? " open" : ""}`}>
          <nav className="clist" aria-label="Chats">
            {chats.map((c) => (
              <Link key={c.id} href={`/admin/chats?lead=${c.id}`} prefetch={false} scroll={false} className={c.waiting ? "wait" : undefined} aria-current={c.id === id ? "true" : undefined}>
                <b>{c.name}</b><span className="note">{whenText(c.last_at).replace("Today, ", "")}</span>
                <p>{c.last_direction === "out" ? (c.last_sender === "ai" ? "AI: " : "You: ") : ""}{c.last_kind === "image" ? "Photo. " : ""}{c.last_body}</p>
                {c.waiting && <span className="dot" role="img" aria-label="Waiting for a reply" />}
              </Link>
            ))}
          </nav>
          {open && (
            <div className="cbox">
              <Link className="lnk only-phone" href="/admin/chats"><Ic n="back" s={17} />All chats</Link>
              <Chat key={open.lead.id} lead={open.lead} messages={open.messages} questions={open.questions} aiOn={open.lead.ai_enabled} title={<h2><Link href={`/admin/leads/${open.lead.id}`} className="lnk" style={{ font: "inherit" }}>{open.lead.name}</Link></h2>} />
            </div>
          )}
        </div>
      )}
    </>
  );
}
