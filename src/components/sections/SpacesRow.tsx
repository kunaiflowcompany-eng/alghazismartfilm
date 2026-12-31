"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useLocale } from "@/components/i18n/LanguageProvider";
import { SpaceMedia } from "@/components/spaces/SpaceMedia";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { rowOrder, spaces } from "@/content/spaces";
import { getDictionary } from "@/i18n";

const tiles = rowOrder.map((id) => spaces.find((s) => s.id === id)!);
/** Pixels per second */
const SPEED = 38;

/**
 * Designed for Every Environment: one large row that moves on by itself. It is
 * a normal scroller too, so it can be swiped. A touch, the mouse or the
 * keyboard on it stops it; it goes on a moment later.
 */
export function SpacesRow() {
  const locale = useLocale();
  const d = getDictionary(locale);
  const t = d.applicationsSection;
  const row = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = row.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let last = 0;
    let at = el.scrollLeft;
    let held = false;
    let quietAt = 0;

    const move = (now: number) => {
      raf = requestAnimationFrame(move);
      const dt = Math.min(64, now - last);
      last = now;
      // The list is there twice; after the first one it starts again unseen
      const loop = el.scrollWidth / 2;
      if (held || now < quietAt) {
        at = el.scrollLeft;
        return;
      }
      at += (SPEED * dt) / 1000;
      if (at >= loop) at -= loop;
      el.scrollLeft = at;
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) raf = requestAnimationFrame((n) => ((last = n), move(n)));
    });
    const hold = () => {
      held = true;
    };
    const release = () => {
      held = false;
      quietAt = performance.now() + 2500;
    };
    const mouseIn = (e: PointerEvent) => e.pointerType === "mouse" && hold();
    const mouseOut = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      held = false;
    };
    io.observe(el);
    el.addEventListener("pointerenter", mouseIn);
    el.addEventListener("pointerleave", mouseOut);
    el.addEventListener("touchstart", hold, { passive: true });
    el.addEventListener("touchend", release);
    el.addEventListener("touchcancel", release);
    el.addEventListener("focusin", hold);
    el.addEventListener("focusout", release);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      el.removeEventListener("pointerenter", mouseIn);
      el.removeEventListener("pointerleave", mouseOut);
      el.removeEventListener("touchstart", hold);
      el.removeEventListener("touchend", release);
      el.removeEventListener("touchcancel", release);
      el.removeEventListener("focusin", hold);
      el.removeEventListener("focusout", release);
    };
  }, []);

  return (
    <section className="overflow-hidden bg-warm-white pt-[clamp(3rem,6vw,6rem)] pb-[clamp(2.5rem,5vw,5rem)]">
      <Container size="wide">
        <div className="reveal flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading eyebrow={t.eyebrow} size="lg" accent={t.headingAccent}>
            {t.headingBefore}
          </SectionHeading>
          <div className="flex max-w-[36ch] flex-col items-start gap-4 lg:gap-6">
            <p className="text-ink-muted">{t.lead}</p>
            <Button href="/applications" variant="outline">
              {d.common.allApplications}
            </Button>
          </div>
        </div>
      </Container>

      <div ref={row} dir="ltr" role="region" aria-label={d.spaces.rowLabel} className="no-scrollbar mt-7 overflow-x-auto overscroll-x-contain lg:mt-12">
        <ul className="flex w-max">
          {[0, 1].flatMap((copy) =>
            tiles.map((s, i) => {
              const w = d.spaces.tiles[s.id];
              return (
                <li key={`${copy}-${s.id}`} aria-hidden={copy === 1 || undefined} dir={locale === "ar" ? "rtl" : undefined} className="pe-3 lg:pe-5 rtl:ps-3 rtl:pe-0 rtl:lg:ps-5">
                  <Link
                    href={`/applications#${s.group}`}
                    tabIndex={copy === 1 ? -1 : undefined}
                    draggable={false}
                    className="group relative block h-[23rem] w-[17.5rem] overflow-hidden rounded-md lg:h-[31rem] lg:w-[25rem]"
                  >
                    <SpaceMedia
                      space={s}
                      alt={copy ? "" : w.alt}
                      sizes="(max-width: 1023px) 560px, 800px"
                      delay={(i * 1.9) % 7}
                      className="h-full w-full"
                    />
                    <span aria-hidden="true" className="scrim-bottom absolute inset-0" />
                    {s.real && (
                      <span className="absolute start-4 top-4 rounded-xs bg-orange px-2.5 py-1.5 text-[0.76rem] leading-none font-semibold text-white">
                        {d.spaces.real}
                      </span>
                    )}
                    <span className="absolute inset-x-0 bottom-0 p-4 lg:p-6">
                      <span className="display-sm block text-white lg:text-[1.7rem]!">{w.name}</span>
                      <span className="mt-1 block text-[0.88rem] leading-snug text-white/80 lg:text-[0.98rem]">{w.line}</span>
                    </span>
                  </Link>
                </li>
              );
            }),
          )}
        </ul>
      </div>
    </section>
  );
}
