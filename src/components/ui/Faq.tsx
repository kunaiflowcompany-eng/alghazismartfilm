import { cn } from "@/lib/cn";

/** Questions that open on a tap. Works without scripts, and search engines read all of it. */
export function Faq({ items, tone = "light", className }: { items: readonly { q: string; a: string }[]; tone?: "light" | "dark"; className?: string }) {
  const dark = tone === "dark";
  return (
    <div className={cn("grid items-start lg:grid-cols-2 lg:gap-x-12", className)}>
      {items.map((it) => (
        <details key={it.q} className={cn("group border-t", dark ? "border-line-dark-strong" : "border-line-strong")}>
          <summary
            className={cn(
              "flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-[1rem] leading-snug font-semibold lg:text-[1.08rem] [&::-webkit-details-marker]:hidden",
              dark ? "text-warm-white" : "text-ink-strong",
            )}
          >
            {it.q}
            <svg viewBox="0 0 16 16" aria-hidden="true" className="h-4 w-4 shrink-0 text-orange transition-transform duration-300 group-open:rotate-180">
              <path d="m3 6 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.8" />
            </svg>
          </summary>
          <p className={cn("max-w-[62ch] pb-5 leading-relaxed", dark ? "text-warm-white/70" : "text-ink-muted")}>{it.a}</p>
        </details>
      ))}
    </div>
  );
}
