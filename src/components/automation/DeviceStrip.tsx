"use client";

import { useLocale } from "@/components/i18n/LanguageProvider";
import { deviceIcons, devices, type House } from "@/components/automation/useHouse";
import { Icon } from "@/components/ui/Icon";
import { getDictionary } from "@/i18n";
import { cn } from "@/lib/cn";

/** The app on phones: five dark tiles under the house instead of a picture of a phone */
export function DeviceStrip({ house, className }: { house: House; className?: string }) {
  const t = getDictionary(useLocale()).auto;
  return (
    <div role="group" aria-label={t.try} className={cn("grid grid-cols-5 gap-1.5 rounded-md bg-near-black p-1.5", className)}>
      {devices.map((d) => {
        const on = d === house.active;
        return (
          <button
            key={d}
            type="button"
            aria-pressed={on}
            onClick={() => house.tap(d)}
            className={cn(
              "flex h-[4.3rem] min-w-0 flex-col items-center justify-center gap-1 rounded-sm border px-0.5 text-center transition-colors duration-300",
              on ? "border-orange bg-orange/15 shadow-[0_0_14px_rgba(244,124,0,0.35)]" : "border-line-dark-strong bg-charcoal",
            )}
          >
            <Icon name={deviceIcons[d]} className="h-6 w-6 text-orange" strokeWidth={1.5} />
            <span className="w-full truncate text-[0.68rem] leading-none font-medium text-white">{t.devices[d].short}</span>
            <span className={cn("w-full truncate text-[0.62rem] leading-none font-semibold", on ? "text-orange" : "text-white/55")}>
              {house.state[d] ? t.devices[d].on : t.devices[d].off}
            </span>
          </button>
        );
      })}
    </div>
  );
}
