"use client";

import { useLocale } from "@/components/i18n/LanguageProvider";
import { getDictionary } from "@/i18n";
import { cn } from "@/lib/cn";
import { filmColours, type FilmColourId } from "@/lib/smart-film";

export function ColourDots({
  value,
  onChange,
  tone = "light",
}: {
  tone?: "light" | "dark";
  value: FilmColourId;
  onChange: (c: FilmColourId) => void;
}) {
  const t = getDictionary(useLocale()).shop;
  return (
    <div role="group" aria-label={t.colourLabel} className="flex gap-1 lg:gap-2">
      {filmColours.map((c) => (
        <button
          key={c.id}
          type="button"
          aria-label={t.colours[c.id]}
          aria-pressed={c.id === value}
          onClick={() => onChange(c.id)}
          className="group flex h-9 w-9 items-center justify-center lg:h-10 lg:w-10"
        >
          <span
            aria-hidden="true"
            className={cn(
              "h-7 w-7 rounded-full border outline-2 outline-offset-2 transition-[outline-color] duration-200 lg:h-8 lg:w-8",
              tone === "dark" ? "border-white/35" : "border-charcoal/25",
              c.id === value ? "outline-orange" : "outline-transparent group-hover:outline-line-strong",
            )}
            style={{ backgroundColor: c.swatch }}
          />
        </button>
      ))}
    </div>
  );
}
