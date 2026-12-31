"use client";

import Link from "next/link";
import { useState } from "react";
import { outcome, setStage } from "@/app/admin/actions";
import { priceText, sizeText, stages, type LeadRow } from "@/lib/crm/types";
import { useAct } from "./ui";

/** Every stage as a column. On a PC a card can be dragged to the next column. */
export function Board({ cols, frost }: { cols: { status: string; rows: LeadRow[]; count: number; more: string }[]; frost: React.CSSProperties[] }) {
  const [over, setOver] = useState("");
  const { run } = useAct();
  const drop = (e: React.DragEvent, status: string) => {
    e.preventDefault();
    setOver("");
    const [id, from] = e.dataTransfer.getData("text/plain").split(" ");
    if (Number(id) && from !== status) run(() => (status === "won" ? outcome(Number(id), "won") : setStage(Number(id), status)));
  };
  return (
    <div className="board">
      {cols.map((c, i) => (
        <section
          key={c.status}
          className={`col${over === c.status ? " over" : ""}`}
          onDragOver={(e) => { e.preventDefault(); setOver(c.status); }}
          onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(""); }}
          onDrop={(e) => drop(e, c.status)}
        >
          <header style={frost[i]}><i /><span>{stages[i].name}</span><span>{c.count}</span></header>
          {c.rows.map((l) => {
            const price = priceText(l);
            return (
              <Link key={l.id} href={`/admin/leads/${l.id}`} prefetch={false} className="kcard" draggable onDragStart={(e) => e.dataTransfer.setData("text/plain", `${l.id} ${l.status}`)}>
                <b>{l.name}</b>
                <p>{[sizeText(l), l.emirate].filter(Boolean).join(", ") || "No details yet"}</p>
                {price && <p>AED {price.text}</p>}
                {l.is_hot && <span className="pill hot" style={{ marginTop: 6 }}>Hot</span>}
              </Link>
            );
          })}
          {c.count > c.rows.length && <p style={{ padding: "2px 14px 12px" }}><Link className="lnk" href={c.more}>See all {c.count}</Link></p>}
        </section>
      ))}
    </div>
  );
}
