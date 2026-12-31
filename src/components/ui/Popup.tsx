"use client";

import { useEffect, useRef } from "react";
import { useLocale } from "@/components/i18n/LanguageProvider";
import { getDictionary } from "@/i18n";
import { cn } from "@/lib/cn";

/**
 * A card in the middle of the screen, or a sheet from the bottom edge.
 * Built on the native <dialog>: focus stays inside and Escape closes it.
 * A press on the backdrop closes it too.
 */
export function Popup({
  open,
  onClose,
  title,
  sheet = false,
  subtitle,
  dark = false,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  sheet?: boolean;
  /** One line under the title; also gives the card its dark header */
  subtitle?: string;
  /** The whole card in the dark garage look */
  dark?: boolean;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const t = getDictionary(useLocale()).lead;
  const darkTop = dark || Boolean(subtitle);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      className={cn("popup", sheet && "popup-sheet", dark && "popup-dark")}
      onClose={onClose}
      // Only a press that starts on the backdrop: a text selection that ends there must not close it
      onPointerDown={(e) => e.target === ref.current && onClose()}
    >
      {open && (
        <div className="flex max-h-[inherit] flex-col">
          <div
            className={cn(
              "flex shrink-0 items-center justify-between gap-3 py-2 ps-5 pe-2.5",
              darkTop ? "border-b-2 border-orange bg-near-black" : "border-b border-line",
            )}
          >
            <div className="min-w-0">
              <h2 className={cn("display-sm", darkTop ? "text-warm-white" : "text-ink-strong", dark && "garage")}>{title}</h2>
              {subtitle && <p className="mt-1 text-[0.8rem] leading-tight text-warm-white/70">{subtitle}</p>}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.close}
              className={cn(
                "flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors duration-200",
                darkTop
                  ? "bg-white/10 text-warm-white hover:bg-orange"
                  : "bg-warm-white text-ink-strong hover:bg-charcoal hover:text-white",
              )}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
                <path d="M5 5l14 14M19 5 5 19" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <div className="min-h-0 overflow-y-auto overscroll-contain px-4 pt-3 pb-4 sm:px-5">{children}</div>
        </div>
      )}
    </dialog>
  );
}
