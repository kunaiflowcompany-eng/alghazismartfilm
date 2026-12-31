"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/cn";

/**
 * A titled block. From 1024px it is always open, with a plain heading. On
 * phones and tablets it is one row that opens on a tap, so long pages stay
 * short. The text is always in the page, for search engines too.
 */
export function Fold({
  title,
  desktopTitle = true,
  children,
}: {
  title: string;
  /** Set to false when the heading is only needed for the phone row */
  desktopTitle?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();

  return (
    <div className={cn("border-t border-line", desktopTitle ? "lg:pt-7" : "lg:border-0")}>
      <h3 className="eyebrow text-ink-soft">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((v) => !v)}
          className="flex min-h-13 w-full items-center justify-between gap-4 text-start text-[0.95rem] font-semibold tracking-normal text-ink-strong normal-case lg:hidden"
        >
          {title}
          <svg
            viewBox="0 0 16 16"
            aria-hidden="true"
            className={cn("h-4 w-4 shrink-0 text-orange transition-transform duration-300", open && "rotate-180")}
          >
            <path d="m3 6 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.8" />
          </svg>
        </button>
        {desktopTitle && <span className="mb-4 hidden lg:block">{title}</span>}
      </h3>
      <div id={id} className={cn("pb-5 lg:block lg:pb-0", !open && "hidden")}>
        {children}
      </div>
    </div>
  );
}
