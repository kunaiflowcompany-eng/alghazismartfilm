"use client";

import { useState } from "react";
import { num } from "@/lib/crm/types";

const W = 560, H = 132;
const short = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

/** New leads for each day. One colour, today stands out. */
export function Bars({ days, today }: { days: { d: string; n: number }[]; today: string }) {
  const [at, setAt] = useState<number | null>(null);
  const most = Math.max(4, ...days.map((d) => d.n));
  const step = [2, 5, 10, 20, 25, 50, 100, 200, 500].find((s) => s * 2 >= most) ?? Math.ceil(most / 2);
  const top = step * 2;
  const w = W / days.length;
  const gap = Math.min(6, w * 0.3);
  const y = (v: number) => H - (v / top) * H;
  const every = Math.ceil(days.length / 5);
  const labels = days.map((_, i) => i).filter((i) => i === days.length - 1 || (i % every === 0 && days.length - 1 - i >= every * 0.7));
  return (
    <div className="chart" onMouseLeave={() => setAt(null)}>
      <svg viewBox={`-30 -10 ${W + 44} ${H + 34}`} role="img" aria-label={`New leads each day, ${num(days.reduce((a, d) => a + d.n, 0))} in total`}>
        {[0, step, top].map((v) => (
          <g key={v} pointerEvents="none">
            <path d={`M0 ${y(v)}H${W}`} stroke={v ? "rgba(23,26,29,.12)" : "rgba(23,26,29,.4)"} />
            <text x={-8} y={y(v) + 4} textAnchor="end">{v}</text>
          </g>
        ))}
        {days.map((d, i) => {
          const x = i * w + gap / 2, bw = w - gap, h = Math.max(d.n ? 3 : 0, H - y(d.n)), r = Math.min(3, bw / 2, h);
          return (
            <g key={d.d} onMouseEnter={() => setAt(i)} onClick={() => setAt(i)}>
              <rect className="hit" x={i * w} y={0} width={w} height={H} />
              {h > 0 && <path className="bar" d={`M${x} ${H}V${H - h + r}q0-${r} ${r}-${r}h${bw - 2 * r}q${r} 0 ${r} ${r}V${H}z`} fill={d.d === today ? "#F47C00" : "#7A858B"} />}
            </g>
          );
        })}
        {labels.map((i) => <text key={i} x={(i + 0.5) * w} y={H + 19} textAnchor="middle">{short(days[i].d)}</text>)}
      </svg>
      {at !== null && days[at] && (
        <span className="tip" style={{ left: `${(((at + 0.5) * w + 30) / (W + 44)) * 100}%`, top: `${((y(days[at].n) + 4) / (H + 34)) * 100}%` }}>{short(days[at].d)}: <b>{days[at].n}</b> {days[at].n === 1 ? "lead" : "leads"}</span>
      )}
    </div>
  );
}
