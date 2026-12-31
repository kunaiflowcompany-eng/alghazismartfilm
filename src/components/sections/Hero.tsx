"use client";

import Image from "next/image";
import { useState } from "react";
import { useLocale } from "@/components/i18n/LanguageProvider";
import { BookButton, QuoteButton } from "@/components/lead/QuoteButton";
import { usePageWhatsApp } from "@/components/lead/useWhatsApp";
import { AutoVideo } from "@/components/media/AutoVideo";
import { Swap } from "@/components/media/Swap";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { getDictionary } from "@/i18n";
import { cn } from "@/lib/cn";
import { homeProduct, tintProduct } from "@/lib/tint";
import { whatsappLink, whatsappText } from "@/lib/whatsapp";

const layer = "absolute inset-0 transition-opacity duration-1000 ease-[var(--ease-brand)]";

/** Glass, car tint, home automation: three slides that change by themselves. */
export function Hero() {
  const locale = useLocale();
  const whatsapp = usePageWhatsApp();
  const t = getDictionary(locale).hero;
  const c = getDictionary(locale).common;
  const nav = getDictionary(locale).nav;
  const [slide, setSlide] = useState(0);
  // The pictures of the other slides are loaded with the first change
  const [seen, setSeen] = useState(1);

  const go = (n: number) => {
    setSlide(n);
    setSeen(3);
  };

  const slides = [
    { name: nav.smartFilm, ...t },
    { name: nav.carTint, eyebrow: t.eyebrow, titleAfter: "", ...t.tint },
    { name: nav.homeAutomation, eyebrow: t.eyebrow, titleAfter: "", ...t.auto },
  ];
  const wa = [whatsapp, whatsappLink(whatsappText[locale].product(tintProduct)), whatsappLink(whatsappText[locale].product(homeProduct))];

  return (
    <section aria-roledescription="carousel" className="relative isolate min-h-[92svh] w-full overflow-hidden bg-near-black lg:min-h-[100svh]">
      <div className={cn(layer, slide !== 0 && "opacity-0")}>
        <AutoVideo
          eager
          src="/media/video/hero.mp4"
          srcSm="/media/video/hero-sm.mp4"
          poster="/media/video/hero-poster.jpg"
          alt="An executive office glass partition switching from clear to private"
          className="h-full w-full"
        />
      </div>
      {seen > 1 && (
        <>
          <div className={cn(layer, slide !== 1 && "opacity-0")}>
            <Image src="/media/tint/at-home.webp" alt="" fill sizes="100vw" className="object-cover object-[74%_50%] lg:object-[60%_50%]" />
          </div>
          <div className={cn(layer, slide !== 2 && "opacity-0")}>
            <Swap a="/media/home/living-closed.webp" b="/media/home/living-open.webp" alt="" sizes="100vw" delay={1} className="h-full w-full" />
          </div>
        </>
      )}

      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-near-black/85 via-near-black/50 to-near-black/40 lg:hidden" />
      <div aria-hidden="true" className="scrim-left absolute inset-0 hidden lg:block" />

      <Container size="wide" className="relative flex min-h-[92svh] flex-col justify-end pt-28 pb-7 lg:min-h-[100svh] lg:pb-14">
        {/* All slides lie in one grid cell, so the height never jumps */}
        <div className="grid items-end">
          {slides.map((s, i) => {
            const Title = i === 0 ? "h1" : "h2";
            const on = i === slide;
            return (
              <div
                key={s.name}
                role="group"
                aria-roledescription="slide"
                aria-label={s.name}
                inert={!on}
                className={cn(
                  "col-start-1 row-start-1 max-w-[52rem] transition-[opacity,translate] duration-700 ease-[var(--ease-brand)]",
                  on ? "opacity-100" : "pointer-events-none translate-y-3 opacity-0",
                )}
              >
                <p className="eyebrow mb-5 flex items-center gap-3 text-warm-white/80 lg:mb-7">
                  <span aria-hidden="true" className="h-px w-8 bg-orange" />
                  {i === 0 ? s.eyebrow : s.name}
                </p>
                <Title className="display-xl text-warm-white">
                  {s.titleBefore}
                  <span className="text-orange">{s.titleAccent}</span>
                  {s.titleAfter}
                </Title>
                <p className="lead mt-5 max-w-[46ch] text-warm-white/80 lg:mt-7">{s.lead}</p>
                <div className="mt-7 grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:gap-4 lg:mt-10">
                  {i === 0 ? (
                    <QuoteButton size="lg" className="max-sm:px-3!">{c.getQuote}</QuoteButton>
                  ) : (
                    <Button href={i === 1 ? "/car-tint#shade" : "/home-automation"} size="lg" className="max-sm:col-span-2">
                      {c.explore}
                    </Button>
                  )}
                  {i === 1 && <BookButton variant="outline-dark" plain={false} size="lg" className="max-sm:px-3!" />}
                  {i === 2 && (
                    <QuoteButton product={homeProduct} variant="outline-dark" withArrow={false} size="lg" className="max-sm:px-3!">
                      {c.getQuote}
                    </QuoteButton>
                  )}
                  <Button href={wa[i]} external variant="whatsapp" size="lg" className="max-sm:px-3! max-sm:tracking-[0.08em]!">
                    <span className="sm:hidden">{getDictionary(locale).contact.whatsapp}</span>
                    <span className="max-sm:hidden">{c.chatWhatsApp}</span>
                  </Button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-8 flex gap-2.5 lg:mt-12" role="group" aria-label={c.slide}>
          {slides.map((s, i) => (
            <button key={s.name} type="button" aria-current={i === slide} onClick={() => go(i)} className="group flex min-h-11 flex-1 flex-col justify-center gap-2 text-start sm:max-w-[13rem]">
              <span className="relative h-[3px] w-full overflow-hidden rounded-full bg-white/30">
                {i === slide && (
                  <span
                    key={slide}
                    className="hero-dot absolute inset-0 bg-orange"
                    onAnimationEnd={() => {
                      // With reduced motion the bar ends at once, and the slides wait for a tap
                      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) go((slide + 1) % slides.length);
                    }}
                  />
                )}
              </span>
              <span className={cn("text-[0.78rem] leading-tight font-semibold lg:text-[0.9rem]", i === slide ? "text-white" : "text-white/65 group-hover:text-white")}>{s.name}</span>
            </button>
          ))}
        </div>
      </Container>

      {/* Hairline rail. The words belong to the slide */}
      <div className="relative border-t border-line-dark bg-near-black/55 backdrop-blur-sm">
        <Container size="wide">
          <dl className="grid grid-cols-2 divide-line-dark sm:grid-cols-4 sm:divide-x">
            {slides[slide].stats.map((s, i) => (
              <div
                key={i}
                className={`px-1 py-4 sm:px-6 sm:py-6 ${i < 2 ? "border-b border-line-dark sm:border-b-0" : ""} ${
                  i % 2 === 1 ? "border-s border-line-dark ps-4 sm:border-s-0" : ""
                }`}
              >
                <dt className="sr-only">{s.k}</dt>
                <dd>
                  <span className="display-sm block text-orange">{s.v}</span>
                  <span className="mt-1.5 block min-h-[2.4em] text-[0.84rem] leading-[1.2] text-warm-white/65 lg:min-h-0">{s.k}</span>
                </dd>
              </div>
            ))}
          </dl>
        </Container>
      </div>
    </section>
  );
}
