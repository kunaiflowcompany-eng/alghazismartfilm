"use client";

import { Icon, type IconName } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

export type Tile = { id: string; icon: IconName; label: string; state?: string; active: boolean; wide?: boolean; onTap: () => void };
export type Tab = { id: string; icon: IconName; label: string; active: boolean; onTap?: () => void };

/** One px of the 260 wide design. The phone scales with the box it is put in. */
const u = (n: number) => `calc(100cqw / 260 * ${n})`;

/** The Al Ghazi app on a phone. Also the control: the tiles can be pressed. */
export function PhoneApp({ title, tiles, tabs, label, className }: { title: string; tiles: Tile[]; tabs: Tab[]; label: string; className?: string }) {
  return (
    <div className={cn("[container-type:inline-size]", className)} role="group" aria-label={label}>
      <div
        className="relative flex flex-col overflow-hidden bg-[#0d0f11] text-white"
        style={{
          aspectRatio: "260 / 557",
          borderRadius: u(42),
          border: `${u(7)} solid #17191c`,
          boxShadow: `0 0 0 ${u(1.6)} #8e9196, 0 0 0 ${u(2.6)} #2a2d31, 0 ${u(22)} ${u(44)} rgba(17,19,21,.32)`,
        }}
      >
        <div aria-hidden="true" className="flex shrink-0 items-center justify-between font-semibold" style={{ height: u(36), paddingInline: u(24), fontSize: u(11) }}>
          <span>9:41</span>
          <span className="absolute left-1/2 -translate-x-1/2 rounded-full bg-black" style={{ width: u(66), height: u(19), top: u(9) }} />
          <svg viewBox="0 0 30 12" style={{ width: u(30) }} fill="none" stroke="currentColor">
            <path d="M1 5a8 8 0 0 1 10 0M3 7.400a5 5 0 0 1 6 0M5.200 9.600a1.500 1.500 0 0 1 1.600 0" strokeWidth="1.3" strokeLinecap="round" />
            <rect x="16" y="2.500" width="11" height="7" rx="2" strokeWidth="1" />
            <path d="M18 4.500h6v3h-6z" fill="currentColor" strokeWidth="1" />
          </svg>
        </div>
        <div className="flex shrink-0 items-center justify-between" style={{ height: u(46), paddingInline: u(16) }}>
          <span aria-hidden="true" style={{ width: u(17) }}>
            <Icon name="back" className="w-full opacity-80" />
          </span>
          <span className="truncate font-bold tracking-[0.05em] uppercase" style={{ fontSize: u(14) }}>
            {title}
          </span>
          <span aria-hidden="true" style={{ width: u(17) }}>
            <Icon name="gear" className="w-full opacity-80" />
          </span>
        </div>

        <div className="grid flex-1 grid-cols-2" style={{ gap: u(10), padding: u(13) }}>
          {tiles.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={t.active}
              onClick={t.onTap}
              className={cn(
                "relative flex flex-col items-center justify-center transition-[background-color,border-color,box-shadow] duration-400 focus-visible:outline-white",
                t.active ? "border-orange" : "border-[#2c3035] bg-[#15181b] hover:border-[#4a4f55]",
                t.wide && "col-span-2",
              )}
              style={{
                borderWidth: u(1.5),
                borderRadius: u(12),
                gap: u(13),
                ...(t.active ? { background: "rgba(244,124,0,.14)", boxShadow: `0 0 ${u(18)} rgba(244,124,0,.38)` } : {}),
              }}
            >
              {t.active && t.state && (
                <span className="absolute font-bold tracking-[0.04em] text-orange uppercase" style={{ top: u(8), insetInlineEnd: u(9), fontSize: u(10) }}>
                  {t.state}
                </span>
              )}
              <span style={{ width: u(t.wide ? 56 : 42) }}>
                <Icon name={t.icon} className="w-full text-orange" strokeWidth={1.4} />
              </span>
              <span className="text-center leading-tight font-medium" style={{ fontSize: u(13.5) }}>
                {t.label}
              </span>
            </button>
          ))}
        </div>

        <div className="grid shrink-0 grid-cols-3 bg-[#1b1e22]" style={{ height: u(80), paddingInline: u(8) }}>
          {tabs.map((t) => {
            const inner = (
              <>
                {t.active && <span aria-hidden="true" className="absolute top-0 bg-orange" style={{ width: u(44), height: u(2) }} />}
                <span style={{ width: u(23) }}>
                  <Icon name={t.icon} className="w-full" strokeWidth={1.6} />
                </span>
                <span style={{ fontSize: u(11) }}>{t.label}</span>
              </>
            );
            const cls = cn("relative flex flex-col items-center", t.active ? "text-white" : "text-white/65");
            const style = { gap: u(4), paddingTop: u(14) };
            return t.onTap ? (
              <button key={t.id} type="button" onClick={t.onTap} className={cls} style={style}>
                {inner}
              </button>
            ) : (
              <span key={t.id} aria-hidden="true" className={cls} style={style}>
                {inner}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
