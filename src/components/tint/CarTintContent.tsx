"use client";

import Image from "next/image";
import { useState, useSyncExternalStore } from "react";
import { useLocale } from "@/components/i18n/LanguageProvider";
import { BookingForm } from "@/components/lead/BookingForm";
import { BookButton } from "@/components/lead/QuoteButton";
import { AutoVideo } from "@/components/media/AutoVideo";
import { ShadeChooser } from "@/components/tint/ShadeChooser";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Faq } from "@/components/ui/Faq";
import { Icon, type IconName } from "@/components/ui/Icon";
import { instagramHref } from "@/content/site";
import { getDictionary } from "@/i18n";
import type { Car, Shade } from "@/lib/tint";
import { whatsappLink, whatsappText } from "@/lib/whatsapp";

const featureIcons: IconName[] = ["padlock", "shield", "sun", "scissors"];

/* Called while the tap is still being handled: iPhones only allow playing then */
function startPlaying(video: HTMLVideoElement | null) {
  video?.play().catch(() => {});
}

const never = () => () => {};
/** True once the page runs in the browser: the form reads what was typed last time */
const useInBrowser = () => useSyncExternalStore(never, () => true, () => false);

export function CarTintContent() {
  const locale = useLocale();
  const d = getDictionary(locale);
  const t = d.tint;
  const [car, setCar] = useState<Car>("suv");
  const [shade, setShade] = useState<Shade>(50);
  const [chosen, setChosen] = useState(false);
  const [playing, setPlaying] = useState<number | null>(null);
  const inBrowser = useInBrowser();
  const whatsapp = whatsappLink(whatsappText[locale].tint({ car: "", shade: "" }));

  return (
    <div className="bg-near-black text-warm-white">
      {/* Hero. The installers stand on the right of the film, so in Arabic the words stay on the left too */}
      <section dir="ltr" className="relative isolate overflow-hidden border-b border-line-dark pt-[60px] lg:pt-[84px]">
        <div className="absolute inset-0 -z-10 pt-[60px] lg:pt-[84px]">
          <AutoVideo
            eager
            src="/media/tint/hero.mp4"
            srcSm="/media/tint/hero-sm.mp4"
            poster="/media/tint/hero-poster.jpg"
            alt={t.heroAlt}
            className="h-full w-full"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(0deg,rgba(17,19,21,0.94)_0%,rgba(17,19,21,0.55)_55%,rgba(17,19,21,0.2)_100%)] lg:bg-[linear-gradient(90deg,#111315_6%,rgba(17,19,21,0.86)_28%,rgba(17,19,21,0.25)_52%,transparent_70%)]"
          />
        </div>
        <Container size="wide">
          <div dir={locale === "ar" ? "rtl" : undefined} className="flex min-h-[290px] max-w-[34rem] flex-col justify-end py-6 sm:min-h-[340px] lg:min-h-[400px] lg:justify-center lg:py-10">
            <h1 className="display-lg garage text-warm-white">
              {t.title1}
              <br />
              {t.title2}
            </h1>
            <p className="mt-3 text-[1.05rem] leading-snug text-warm-white/90 lg:mt-4 lg:text-[1.35rem]">
              {t.lead1} <br />
              {t.lead2}
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:flex lg:mt-7">
              <BookButton size="lg" className="px-5! lg:px-8!" />
              <Button href={whatsapp} external variant="outline-dark" plain whatsappIcon size="lg" className="px-5! lg:px-8!">
                {d.contact.whatsapp}
              </Button>
            </div>
          </div>
        </Container>
      </section>

      <ShadeChooser
        car={car}
        shade={shade}
        onCar={(c) => {
          setCar(c);
          setChosen(true);
        }}
        onShade={(s) => {
          setShade(s);
          setChosen(true);
        }}
      />

      <Container size="wide">
        <ul className="grid grid-cols-2 rounded-sm border border-line-dark-strong lg:grid-cols-4">
          {t.features.map((f, i) => (
            <li
              key={f}
              className="flex items-center gap-3 border-line-dark-strong px-4 py-5 text-[0.92rem] leading-tight font-semibold odd:border-e nth-[n+3]:border-t lg:gap-5 lg:px-8 lg:py-7 lg:text-[1.05rem] lg:not-last:border-e lg:nth-[n+3]:border-t-0"
            >
              <Icon name={featureIcons[i]} className="h-7 w-7 text-orange lg:h-9 lg:w-9" />
              {f}
            </li>
          ))}
        </ul>
      </Container>

      {/* How we work */}
      <section className="pt-12 lg:pt-20">
        <Container size="wide">
          <h2 className="display-md garage">{t.how}</h2>
          <ol className="mt-5 grid grid-cols-2 gap-x-3.5 gap-y-6 lg:mt-7 lg:grid-cols-4 lg:gap-5">
            {t.steps.map((s, i) => (
              <li key={s.title}>
                <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-charcoal lg:rounded-md">
                  <Image src={`/media/tint/step-${i + 1}.webp`} alt={t.stepAlts[i]} fill sizes="(max-width: 1023px) 48vw, 24vw" className="object-cover" />
                </div>
                <div className="mt-3 flex gap-2.5 lg:mt-4 lg:gap-4">
                  <span aria-hidden="true" className="display-md garage leading-none text-orange tabular-nums">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="text-[0.98rem] leading-tight font-semibold lg:text-[1.1rem]">{s.title}</h3>
                    <p className="mt-1 text-[0.84rem] leading-snug text-warm-white/65 lg:text-[0.95rem]">{s.body}</p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* Projects: our own clips from the workshop */}
      <section className="pt-12 lg:pt-20">
        <Container size="wide">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="display-md garage">{t.projects}</h2>
            <Button href={instagramHref} external variant="outline-dark" plain withArrow={false} className="px-4! lg:px-6!">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                <rect x="4" y="4" width="16" height="16" rx="4" />
                <circle cx="12" cy="12" r="3.4" />
                <path d="M16.500 7.500v.010" strokeLinecap="round" />
              </svg>
              {t.moreInstagram}
            </Button>
          </div>
          <ul className="swipe-row swipe-row-narrow mt-5 grid grid-cols-2 gap-4 lg:mt-7 lg:grid-cols-4 lg:gap-5">
            {t.projectAlts.map((alt, i) => (
              <li key={alt} className="relative aspect-[3/4] overflow-hidden rounded-sm bg-charcoal lg:rounded-md">
                {playing === i ? (
                  <video
                    src={`/media/tint/project-${i + 1}.mp4`}
                    poster={`/media/tint/project-${i + 1}.webp`}
                    ref={startPlaying}
                    controls
                    loop
                    muted
                    playsInline
                    aria-label={alt}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                ) : (
                  <button type="button" onClick={() => setPlaying(i)} aria-label={`${d.common.playVideo}: ${alt}`} className="group absolute inset-0">
                    <Image
                      src={`/media/tint/project-${i + 1}.webp`}
                      alt={alt}
                      fill
                      sizes="(max-width: 767px) 66vw, (max-width: 1023px) 48vw, 24vw"
                      className="object-cover transition-transform duration-[900ms] ease-[var(--ease-brand)] group-hover:scale-[1.03]"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute bottom-4 left-4 flex h-13 w-13 items-center justify-center rounded-full bg-orange text-near-black transition-transform duration-300 group-hover:scale-110 lg:h-15 lg:w-15"
                    >
                      <svg viewBox="0 0 24 24" className="ms-0.5 h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    </span>
                  </button>
                )}
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="pt-12 lg:pt-20">
        <Container size="wide">
          <h2 className="display-md garage">{t.faqTitle}</h2>
          <Faq items={t.faq} tone="dark" className="mt-5 border-b border-line-dark-strong lg:mt-7" />
        </Container>
      </section>

      {/* Booking */}
      <section id="book" className="scroll-mt-[60px] py-12 lg:scroll-mt-[84px] lg:py-20">
        <Container size="wide">
          <div className="relative isolate overflow-hidden rounded-sm border border-line-dark-strong bg-charcoal/60 lg:grid lg:grid-cols-[0.55fr_1fr]">
            <div className="relative px-4 pt-6 pb-1 sm:px-6 lg:p-9">
              <h2 className="display-md garage max-w-[12ch] max-lg:max-w-none">{t.bookTitle}</h2>
              <p className="mt-2 text-[0.98rem] text-warm-white/80 lg:mt-3 lg:text-[1.05rem]">{t.bookBody}</p>
              <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 hidden h-[62%] overflow-hidden [mask-image:linear-gradient(180deg,transparent,#000_45%)] lg:block">
                <Image src="/media/car/still/sedan-night-50-lit.webp" alt="" fill sizes="760px" className="origin-[92%_58%] scale-[1.5] object-cover rtl:origin-[60%_58%] rtl:-scale-x-[1.5]" />
              </div>
            </div>
            <div className="min-h-[17.5rem] px-4 pt-4 pb-5 sm:px-6 lg:min-h-[19rem] lg:p-9 lg:ps-2">
              {inBrowser && <BookingForm car={chosen ? car : undefined} shade={chosen ? shade : undefined} wide />}
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
