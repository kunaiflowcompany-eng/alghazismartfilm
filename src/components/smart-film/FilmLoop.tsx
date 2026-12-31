"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { PhoneApp } from "@/components/automation/PhoneApp";
import { useLocale } from "@/components/i18n/LanguageProvider";
import { getDictionary } from "@/i18n";
import { cn } from "@/lib/cn";

/** Where the ON and OFF buttons are on the picture of the remote */
const keys = { on: { top: "20.1%", height: "10.5%" }, off: { top: "41.3%", height: "10.2%" } };

/**
 * Top of the Smart Film page: the glass turns clear and private by itself. The
 * small remote lights up in step, green for ON and red for OFF, and on
 * computers the app beside it too. A tap on any of them switches the glass.
 */
export function FilmLoop() {
  const locale = useLocale();
  const d = getDictionary(locale);
  const t = d.filmPage;
  const [clear, setClear] = useState(true);
  const [visible, setVisible] = useState(false);
  const [taps, setTaps] = useState(0);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    let id = 0;
    const next = () => {
      setClear((v) => !v);
      id = window.setTimeout(next, 3200);
    };
    // After a tap the glass stays as chosen for a while
    id = window.setTimeout(next, taps ? 9000 : 2600);
    return () => window.clearTimeout(id);
  }, [visible, taps]);

  const set = (v: boolean) => {
    setClear(v);
    setTaps((n) => n + 1);
  };
  const state = clear ? t.loopClear : t.loopPrivate;

  return (
    <section className="bg-near-black pt-[60px] lg:pt-[84px]">
      <div ref={box} className="mx-auto max-w-[1560px] lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-10 lg:px-12 lg:py-7">
        <button
          type="button"
          role="switch"
          aria-checked={clear}
          aria-label={t.loopSwitch}
          onClick={() => set(!clear)}
          dir="ltr"
          className="relative block h-[clamp(13.5rem,58vw,24rem)] w-full overflow-hidden text-start lg:h-[clamp(24rem,58svh,32rem)] lg:rounded-md"
        >
          <Image src="/media/img/privacy-clear.webp" alt={t.loopClearAlt} fill priority sizes="(max-width: 1023px) 100vw, 80vw" className="object-cover" />
          <Image
            src="/media/img/privacy-frosted.webp"
            alt={t.loopPrivateAlt}
            fill
            loading="eager"
            sizes="(max-width: 1023px) 100vw, 80vw"
            className={cn("object-cover transition-opacity duration-500", clear ? "opacity-0" : "opacity-100")}
          />
          <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-near-black/75 via-near-black/10 to-transparent" />
          <span dir={locale === "ar" ? "rtl" : undefined} className="absolute bottom-4 left-4 max-w-[70%] font-display text-[1.75rem] leading-[0.98] font-extrabold text-white uppercase lg:bottom-8 lg:left-9 lg:text-[3.6rem] rtl:lg:text-[2.7rem]">
            {t.loopTitle}
            <span className="text-orange">{t.loopAccent}</span>
          </span>
          <span
            aria-hidden="true"
            className={cn(
              "absolute top-3.5 left-4 rounded-xs px-3 py-1.5 text-[0.84rem] font-semibold text-white transition-colors duration-300 lg:top-7 lg:left-9 lg:px-4 lg:py-2 lg:text-[1rem]",
              clear ? "bg-near-black/75" : "bg-orange",
            )}
          >
            {state}
          </span>
          <span aria-hidden="true" className="absolute right-3.5 bottom-3 w-[3.3rem] drop-shadow-[0_8px_16px_rgba(0,0,0,0.5)] lg:right-8 lg:bottom-7 lg:w-[5.4rem]">
            <Image src="/media/img/remote.png" alt="" width={300} height={824} sizes="90px" className="block h-auto w-full" />
            <span
              className={cn("absolute left-[12.65%] w-[75.05%] rounded-[3px] transition-opacity duration-300", clear ? "opacity-100" : "opacity-0")}
              style={{ ...keys.on, background: "rgba(52,199,89,.42)", boxShadow: "0 0 0 1.5px #34c759, 0 0 16px 4px rgba(52,199,89,.75)" }}
            />
            <span
              className={cn("absolute left-[12.65%] w-[75.05%] rounded-[3px] transition-opacity duration-300", clear ? "opacity-0" : "opacity-100")}
              style={{ ...keys.off, background: "rgba(255,59,48,.42)", boxShadow: "0 0 0 1.5px #ff3b30, 0 0 16px 4px rgba(255,59,48,.75)" }}
            />
          </span>
        </button>

        <PhoneApp
          label={t.appTitle}
          title={t.appTitle}
          className="hidden w-[clamp(11.5rem,27svh,15rem)] lg:block"
          tiles={[
            { id: "glass", icon: "glass", label: `${t.appGlass}: ${state}`, active: false, wide: true, onTap: () => set(!clear) },
            { id: "clear", icon: "power", label: t.loopClear, state: "ON", active: clear, onTap: () => set(true) },
            { id: "private", icon: "power", label: t.loopPrivate, state: "OFF", active: !clear, onTap: () => set(false) },
          ]}
          tabs={[
            { id: "scenes", icon: "star", label: d.auto.scenes, active: false },
            { id: "home", icon: "home", label: d.auto.home, active: false },
            { id: "rooms", icon: "grid", label: d.auto.rooms, active: true },
          ]}
        />
      </div>
    </section>
  );
}
