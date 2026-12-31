"use client";

import Image from "next/image";
import { useLocale } from "@/components/i18n/LanguageProvider";
import { FilmLoop } from "@/components/smart-film/FilmLoop";
import { FilmShop } from "@/components/smart-film/FilmShop";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getDictionary } from "@/i18n";
import { cn } from "@/lib/cn";
import { whatsappLink, whatsappText } from "@/lib/whatsapp";

const partImages = ["/media/shop/power-supply.webp", "/media/shop/remote.webp", "/media/shop/cable.webp"];
const teamImages = [
  "/media/team/measuring-film.webp",
  "/media/team/cutting-film.webp",
  "/media/team/pressing-film.webp",
  "/media/team/sharjah-clear.webp",
];
const guideImages = ["clean", "dry", "carry", "press", "electric", "trim"].map((n) => `/media/shop/step-${n}.webp`);

/** The Smart Film page: buy it, see the parts, meet the team, know the steps. */
export function SmartFilmContent() {
  const locale = useLocale();
  const t = getDictionary(locale).filmPage;
  const c = getDictionary(locale).common;

  return (
    <>
      <FilmLoop />

      <section id="price" className="scroll-mt-[60px] bg-white pt-4 pb-10 lg:scroll-mt-[84px] lg:pt-12 lg:pb-16">
        <Container size="wide" className="max-lg:px-3!">
          <FilmShop headingLevel="h1" />
          <div className="mt-6 flex justify-center lg:mt-10">
            <Button href="/services" variant="outline" plain size="lg" className="max-sm:w-full">
              {c.exploreServices}
            </Button>
          </div>
        </Container>
      </section>

      {/* Parts */}
      <section className="section-y-sm bg-warm-white">
        <Container size="wide">
          <div className="reveal">
            <SectionHeading eyebrow={t.partsEyebrow} accent={t.partsAccent}>
              {t.partsBefore}
            </SectionHeading>
          </div>
          <ul className="swipe-row mt-8 grid gap-5 md:grid-cols-3 lg:mt-12">
            {t.parts.map((p, i) => (
              <li key={p.title} className="flex flex-col overflow-hidden rounded-md border border-line bg-white">
                <div className="relative aspect-[4/3] overflow-hidden border-b border-line bg-white">
                  <Image
                    src={partImages[i]}
                    alt={p.alt}
                    fill
                    sizes="(max-width: 767px) 82vw, 33vw"
                    className={i === 1 ? "object-contain p-5" : "object-cover"}
                  />
                </div>
                <div className="flex flex-col gap-2 p-5 lg:p-6">
                  <h3 className="display-sm text-ink-strong">{p.title}</h3>
                  <p className="text-[0.92rem] leading-relaxed text-ink-muted">{p.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Team */}
      <section className="section-y-sm bg-near-black">
        <Container size="wide">
          <div className="reveal">
            <SectionHeading eyebrow={t.teamEyebrow} accent={t.teamAccent} tone="light">
              {t.teamBefore}
            </SectionHeading>
          </div>
          <ol className="swipe-row mt-8 grid gap-4 md:grid-cols-2 lg:mt-12 lg:grid-cols-4 lg:gap-5">
            {t.team.map((s, i) => (
              <li key={s.title} className="flex flex-col gap-4">
                <div className="relative aspect-[4/5] overflow-hidden rounded-md bg-charcoal">
                  <Image
                    src={teamImages[i]}
                    alt={s.alt}
                    fill
                    sizes="(max-width: 767px) 82vw, (max-width: 1023px) 50vw, 25vw"
                    className={cn("object-cover", i === 0 && "object-[50%_30%]", i === 3 && "object-[50%_60%]")}
                  />
                </div>
                <div className="flex gap-3.5">
                  <span aria-hidden="true" className="display-md leading-none text-orange tabular-nums">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="display-sm text-warm-white">{s.title}</h3>
                    <p className="mt-1.5 text-[0.92rem] leading-relaxed text-warm-white/70">{s.body}</p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* Guide */}
      <section id="guide" className="section-y-sm scroll-mt-16 bg-warm-white">
        <Container size="wide">
          <div className="reveal flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <SectionHeading eyebrow={t.guideEyebrow} accent={t.guideAccent}>
              {t.guideBefore}
            </SectionHeading>
            <p className="max-w-[44ch] text-ink-muted">{t.guideLead}</p>
          </div>
          <ol className="swipe-row mt-8 grid gap-5 md:grid-cols-2 lg:mt-12 lg:grid-cols-3">
            {t.guideSteps.map((s, i) => (
              <li key={s.title} className="overflow-hidden rounded-md border border-line bg-white">
                <div className="relative aspect-[16/10] overflow-hidden">
                  <Image
                    src={guideImages[i]}
                    alt=""
                    fill
                    sizes="(max-width: 767px) 82vw, (max-width: 1023px) 50vw, 33vw"
                    className={cn("object-cover", i === 1 && "object-[50%_12%]")}
                  />
                </div>
                <div className="p-5 lg:p-6">
                  <h3 className="display-sm text-ink-strong">
                    <span className="text-orange">{i + 1}.</span> {s.title}
                  </h3>
                  <p className="mt-2 text-[0.92rem] leading-relaxed text-ink-muted">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-6 flex flex-col gap-6 rounded-md border border-line bg-white p-5 lg:mt-8 lg:flex-row lg:items-center lg:justify-between lg:gap-12 lg:p-9">
            <div className="flex-1">
              <h3 className="display-sm text-ink-strong">{t.rulesTitle}</h3>
              <ul className="mt-4 grid gap-x-8 gap-y-2.5 sm:grid-cols-2 xl:grid-cols-3">
                {t.rules.map((r) => (
                  <li key={r} className="flex gap-2.5 text-[0.92rem] leading-snug text-ink">
                    <svg viewBox="0 0 16 16" aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-orange">
                      <path d="m2.5 8.5 3.5 3.5 7.5-8" fill="none" stroke="currentColor" strokeWidth="2" />
                    </svg>
                    {r}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex shrink-0 flex-col gap-3">
              <a
                href="/media/docs/Al-Ghazi-Smart-Film-Installation-Guide.pdf"
                download
                className="inline-flex h-[3.25rem] items-center justify-center gap-2.5 rounded-xs bg-orange px-4 text-[0.92rem] font-semibold whitespace-nowrap text-white transition-colors duration-300 hover:bg-orange-hover"
              >
                <Icon name="download" className="h-5 w-5" />
                {t.guideDownload}
              </a>
              <Button href={whatsappLink(whatsappText[locale].guide)} external variant="whatsapp" plain size="lg">
                {t.guideWhatsApp}
              </Button>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
