"use client";

import { useState } from "react";
import { useLocale } from "@/components/i18n/LanguageProvider";
import { getDictionary } from "@/i18n";
import { cn } from "@/lib/cn";

/** Minus, a field to type in, plus. A tap on the number selects it. */
export function Stepper({
  label,
  value,
  onChange,
  min = 1,
  max = 1000,
  unit,
  big = false,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  unit: string;
  big?: boolean;
}) {
  const t = getDictionary(useLocale()).shop;
  const [typed, setTyped] = useState<string | null>(null);

  const go = (n: number) => {
    setTyped(null);
    onChange(Math.min(max, Math.max(min, n)));
  };
  const type = (raw: string) => {
    // Arabic keyboards send Arabic-Indic digits and their own decimal mark
    const text = raw.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/[,٫]/g, ".");
    if (!/^\d*\.?\d{0,2}$/.test(text)) return;
    const n = Number(text);
    if (n > max) return;
    setTyped(text);
    if (n > 0) onChange(n);
  };

  const button = cn(
    "flex shrink-0 items-center justify-center rounded-xs bg-charcoal pb-0.5 leading-none text-white transition-[background-color,transform] duration-200 hover:bg-orange active:scale-95 disabled:pointer-events-none disabled:opacity-30",
    big ? "h-12 w-12 text-[1.7rem]" : "h-10 w-10 text-[1.4rem]",
  );

  return (
    <div role="group" aria-label={label} className="flex w-full items-center gap-2.5">
      <button type="button" className={button} disabled={value <= min} onClick={() => go(Math.ceil(value) - 1)} aria-label={`${label}: ${t.less}`}>
        −
      </button>
      <label
        className={cn(
          "flex min-w-0 flex-1 cursor-text items-baseline justify-center gap-1.5 rounded-sm border border-line-strong bg-white px-2 transition-colors duration-200 focus-within:border-orange hover:border-orange",
          big ? "h-14 leading-[3.4rem]" : "h-11 leading-[2.6rem]",
        )}
      >
        <input
          inputMode="decimal"
          enterKeyHint="done"
          autoComplete="off"
          aria-label={`${label}, ${unit}`}
          value={typed ?? String(value)}
          size={Math.max(1, (typed ?? String(value)).length)}
          onFocus={(e) => e.target.select()}
          onChange={(e) => type(e.target.value)}
          onBlur={() => setTyped(null)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              e.currentTarget.blur();
            }
            if (e.key === "ArrowUp") {
              e.preventDefault();
              go(Math.floor(value) + 1);
            }
            if (e.key === "ArrowDown") {
              e.preventDefault();
              go(Math.ceil(value) - 1);
            }
          }}
          className={cn(
            "field-sizing-content min-w-[1ch] bg-transparent text-end font-display font-extrabold text-ink-strong tabular-nums outline-none",
            big ? "text-[2.1rem]" : "text-[1.4rem]",
          )}
        />
        <span className="text-[0.9rem] text-ink-muted">{unit}</span>
      </label>
      <button type="button" className={button} disabled={value >= max} onClick={() => go(Math.floor(value) + 1)} aria-label={`${label}: ${t.more}`}>
        +
      </button>
    </div>
  );
}
