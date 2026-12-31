import Link from "next/link";
import { rank, stages } from "@/lib/crm/types";
import { Ic } from "./icons";

/** Blur and milk of each pane, from frosted (new lead) to clear (job won) */
const frost = [[24, 0.74], [19, 0.6], [14, 0.46], [9, 0.32], [4.5, 0.18], [1.2, 0.05], [0, 0]];
export const frostOf = (i: number, soft = 1) => ({ "--b": `${frost[i][0] * soft}px`, "--a": frost[i][1], "--x": `${i * 16.6}%` }) as React.CSSProperties;

/** How many leads stand at each step. Every pane opens its list. */
export function Wall({ counts }: { counts: Record<string, number> }) {
  return (
    <div className="wallbox">
      <div className="wall">
        {stages.map((s, i) => (
          <Link key={s.id} href={`/admin/leads?status=${s.id}`} className="pane" prefetch={false}>
            <i style={frostOf(i)} />
            <span>
              <b className="d">{counts[s.id] ?? 0}</b> {s.name}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

/** Where one lead stands */
export function Track({ status }: { status: string }) {
  const at = rank(status);
  return (
    <div className="wallbox">
      <ol className="track">
        {stages.map((s, i) => (
          <li key={s.id} className={i < at ? "past" : i === at ? "now" : undefined} aria-current={i === at ? "step" : undefined}>
            <i style={frostOf(i, 0.7)} />
            <span>
              {i < at && <Ic n="check" s={15} />}
              {s.name}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
