"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { logMessage, setFlag } from "@/app/admin/actions";
import { clock, dateText, dayKey, waLink, type LeadRow, type Message, type Question } from "@/lib/crm/types";
import { useCrm } from "./Context";
import { Ic, Wa } from "./icons";
import { WriteDialog } from "./LeadActions";
import { toast, useAct } from "./ui";

/** The WhatsApp chat. While the AI answers, the writing box is frosted, like the film. */
export function Chat({ lead, messages, questions, aiOn, title }: { lead: LeadRow; messages: Message[]; questions: Question[]; aiOn: boolean; title: React.ReactNode }) {
  const { example, ai } = useCrm();
  const live = example || ai;
  const frosted = live && aiOn;
  const { busy, run } = useAct();
  const [text, setText] = useState("");
  const [theirs, setTheirs] = useState(false);
  const [ready, setReady] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => { if (list.current) list.current.scrollTop = list.current.scrollHeight; }, [messages.length]);
  const save = (dir: "in" | "out") => run(() => logMessage(lead.id, text, dir), () => { setText(""); setTheirs(false); });

  return (
    <section className="chat">
      <div className="ch">
        {title}
        {live ? (
          <button type="button" role="switch" aria-checked={aiOn} className="sw" disabled={busy} onClick={() => run(() => setFlag(lead.id, "ai_enabled", !aiOn))}><span>AI answers for you</span><i /></button>
        ) : (
          <span className="note">The AI is not connected yet</span>
        )}
      </div>
      <div className="th" ref={list} tabIndex={0} aria-label="Messages">
        {!messages.length && <p className="mut" style={{ margin: "auto", textAlign: "center", maxWidth: 330 }}>No messages yet. Write to them in WhatsApp and a copy stays here.</p>}
        {messages.map((m, i) => (
          <MessageItem key={m.id} m={m} day={i === 0 || dayKey(m.created_at) !== dayKey(messages[i - 1].created_at)} />
        ))}
        {questions.map((q) => (
          <p key={q.id} className="askline"><Ic n="ask" s={18} />The AI does not know: “{q.question}” <Link className="lnk" href="/admin/questions">Answer it</Link></p>
        ))}
      </div>
      <div className={`cp${frosted ? " frost" : ""}`}>
        {frosted ? (
          <>
            <textarea rows={1} disabled placeholder="Type a message" aria-hidden />
            <p><Ic n="chat" s={18} />Switch the AI off to write yourself</p>
          </>
        ) : (
          <>
            <textarea rows={2} value={text} onChange={(e) => setText(e.target.value)} placeholder={theirs ? "What did they write?" : "Type a message"} aria-label={theirs ? "What the customer wrote" : "Your message"} dir="auto" maxLength={4000} />
            <div className="rw">
              <button type="button" className="lnk" onClick={() => setReady(true)}>Ready messages</button>
              <button type="button" className="lnk" onClick={() => setTheirs(!theirs)}>{theirs ? "Write to them" : "Note what they wrote"}</button>
              {theirs ? (
                <button type="button" className="b dark" disabled={busy || !text.trim()} onClick={() => save("in")}>Save their message</button>
              ) : example || !text.trim() || !lead.phone ? (
                <button type="button" className="b go" disabled={busy || !text.trim() || !lead.phone} onClick={() => { save("out"); toast("Example: nothing was really sent"); }}><Wa />{example ? "Send" : "Open in WhatsApp"}</button>
              ) : (
                <a className="b go" href={waLink(lead.phone, text)} target="_blank" rel="noreferrer" onClick={() => save("out")}><Wa />Open in WhatsApp</a>
              )}
            </div>
          </>
        )}
      </div>
      {ready && <WriteDialog lead={lead} onClose={() => setReady(false)} />}
    </section>
  );
}

function MessageItem({ m, day }: { m: Message; day: boolean }) {
  const out = m.direction === "out";
  const safe = m.media_url && /^(\/|https:\/\/)/.test(m.media_url) ? m.media_url : null;
  return (
    <>
      {day && <span className="daysep">{dayKey(m.created_at) === dayKey() ? "Today" : dateText(m.created_at)}</span>}
      <div className={`msg${out ? " out" : ""}${m.sender === "ai" ? " ai" : ""}`} dir="auto">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {m.kind === "image" && safe && <img src={safe} alt="Photo from the customer" loading="lazy" />}
        {out && <small>{m.sender === "ai" ? "AI" : m.sender === "team" ? "You" : ""}</small>}
        {m.body}
        <time dateTime={m.created_at}>{clock(m.created_at)}</time>
        {m.kind === "document" && safe && <a className="pdf" href={safe} target="_blank"><Ic n="doc" s={19} />Quote PDF</a>}
        {m.buttons && m.buttons.length > 0 && <div className="qr">{m.buttons.map((b) => <span key={b}>{b}</span>)}</div>}
      </div>
    </>
  );
}
