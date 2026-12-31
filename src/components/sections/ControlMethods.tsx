"use client";

import Image from "next/image";
import { useLocale } from "@/components/i18n/LanguageProvider";
import { Fold } from "@/components/ui/Fold";
import { getDictionary } from "@/i18n";

/**
 * Control methods for the switchable products — mobile app and smart remote.
 *
 * The two device renders are supplied brand assets, used as-is. They carry
 * their own transparency, so each sits on a small white tile with a hairline
 * edge: the white remote body stays readable on both the warm-white and white
 * section grounds without recolouring the artwork.
 *
 * Shown beside Smart Glass and Smart Film on the services page.
 */
const methods = [
  { key: "mobileApp", src: "/media/icons/control-mobile-app.png", w: 90, h: 180 },
  { key: "smartRemote", src: "/media/icons/control-smart-remote.png", w: 66, h: 180 },
] as const;

export function ControlMethods() {
  const locale = useLocale();
  const t = getDictionary(locale).controls;

  const items = methods.map((m) => (
    <li key={m.key} className="flex items-center gap-3">
      <span
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xs border border-line bg-white"
      >
        <Image
          src={m.src}
          alt=""
          width={m.w}
          height={m.h}
          className="h-7 w-auto object-contain"
        />
      </span>
      <span
        className="text-[0.92rem] font-semibold text-ink"
      >
        {t[m.key]}
      </span>
    </li>
  ));

  return (
    <Fold title={t.title}>
      <ul className="flex flex-wrap gap-x-9 gap-y-4">{items}</ul>
      <p className="mt-4 text-[0.88rem] leading-relaxed text-ink-muted">{t.lead}</p>
    </Fold>
  );
}
