"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { HouseScene } from "@/components/automation/HouseScene";
import { useHouse } from "@/components/automation/useHouse";
import { useLocale } from "@/components/i18n/LanguageProvider";
import { BookButton, QuoteButton, VisitButton } from "@/components/lead/QuoteButton";
import { AutoVideo } from "@/components/media/AutoVideo";
import { Swap } from "@/components/media/Swap";
import { ColourSelector } from "@/components/sections/ColourSelector";
import { ControlMethods } from "@/components/sections/ControlMethods";
import { ShadeCar } from "@/components/tint/ShadeCar";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Fold } from "@/components/ui/Fold";
import { Icon } from "@/components/ui/Icon";
import { Eyebrow } from "@/components/ui/SectionHeading";
import { getProducts } from "@/content/localized";
import { hasSmartControls, type Product } from "@/content/products";
import { services } from "@/content/services";
import { getDictionary } from "@/i18n";
import { cn } from "@/lib/cn";
import { filmPrices, formatAed } from "@/lib/smart-film";
import { homeProduct, tintProduct } from "@/lib/tint";
import { whatsappLink, whatsappText } from "@/lib/whatsapp";

/** Our Services: six pictures to choose from, a large band for each film and glass, then car tint and home automation. */
export function ServicesContent() {
  const locale = useLocale();
  const d = getDictionary(locale);
  const t = d.services;
  const all = getProducts(locale);
  const coloured = all.find((p) => p.slug === "coloured-smart-film");
  const bands = all.filter((p) => p.slug !== "coloured-smart-film");

  return (
    <>
      <nav aria-label={d.productDetail.productIndex} className="bg-near-black pb-8 lg:pb-14">
        <Container size="wide" className="max-lg:px-3!">
          <ul className="grid grid-cols-2 gap-2.5 pt-4 sm:grid-cols-3 lg:gap-4 lg:pt-8">
            {services.map((s, i) => {
              // Everything on this page stays on this page; the two big services have their own panel below
              const here = s.slug === "car-tint" || s.slug === "home-automation" || s.slug === "smart-film" ? `#${s.slug}` : s.href.replace("/services", "");
              return (
                <li key={s.slug}>
                  <a href={here} className="group relative block aspect-[16/11] overflow-hidden rounded-md lg:aspect-[16/9]">
                    <Swap a={s.a} b={s.b} alt="" sizes="(max-width: 639px) 48vw, 32vw" delay={(i * 1.7) % 7} priority={i < 2} className="h-full w-full" />
                    <span aria-hidden="true" className="scrim-bottom absolute inset-0" />
                    <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3 lg:p-5">
                      <span className="font-display text-[1.12rem] leading-[1.02] font-bold text-white uppercase lg:text-[1.7rem]">{t.cards[s.slug].name}</span>
                      <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-orange text-white transition-transform duration-300 group-hover:translate-y-1 lg:h-10 lg:w-10">
                        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 lg:h-4 lg:w-4">
                          <path d="M8 2v11M3.500 8.500 8 13l4.500-4.500" fill="none" stroke="currentColor" strokeWidth="1.8" />
                        </svg>
                      </span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </Container>
      </nav>

      {bands.map((p, i) => (
        <Band key={p.slug} product={p} index={i} coloured={p.slug === "smart-film" ? coloured : undefined} />
      ))}

      {/* Car tint and home automation: a door to their own pages */}
      <section id="car-tint" className="relative scroll-mt-[60px] overflow-hidden bg-near-black text-warm-white lg:scroll-mt-[84px]">
        <Container size="wide" className="grid items-center gap-6 py-10 lg:grid-cols-[1fr_1.45fr] lg:gap-14 lg:py-20">
          <div>
            <h2 className="display-lg garage">
              {t.carBefore}
              <span className="text-orange">{t.carAccent}</span>
            </h2>
            <p className="mt-3 max-w-[42ch] text-warm-white/75 lg:mt-5 lg:text-[1.1rem]">{t.carBody}</p>
            <div className="mt-6 grid max-w-[27rem] grid-cols-2 gap-2.5 max-sm:max-w-none lg:mt-7 lg:gap-3">
              <Button href="/car-tint" variant="garage" plain size="lg" className="col-span-2">
                {t.openPage}
              </Button>
              <BookButton size="lg" variant="outline-dark" className="px-3!" />
              <Button href={whatsappLink(whatsappText[locale].product(tintProduct))} external variant="whatsapp" plain size="lg" className="px-3!">
                {d.contact.whatsapp}
              </Button>
            </div>
          </div>
          <Link href="/car-tint#shade" aria-label={d.tint.homeButton} className="block max-lg:order-first">
            <ShadeCar car="suv" shade={35} both={false} alt={t.cards["car-tint"].alt} sizes="(max-width: 1023px) 100vw, 56vw" className="aspect-video rounded-md" />
          </Link>
        </Container>
      </section>

      <HomePanel />
    </>
  );
}

function HomePanel() {
  const locale = useLocale();
  const d = getDictionary(locale);
  const t = d.services;
  const view = useRef<HTMLDivElement>(null);
  const house = useHouse(view);
  return (
    <section id="home-automation" className="scroll-mt-[60px] overflow-hidden bg-[radial-gradient(60%_90%_at_70%_60%,#FBF1E2_0,#F7F1E8_50%,#F4EEE5_100%)] lg:scroll-mt-[84px]">
      <Container size="wide" className="grid items-center gap-5 py-10 lg:grid-cols-[1fr_1.85fr] lg:gap-10 lg:py-16">
        <div>
          <h2 className="display-lg text-ink-strong">
            {t.homeBefore}
            <span className="text-orange">{t.homeAccent}</span>
          </h2>
          <p className="mt-3 max-w-[42ch] text-ink-muted lg:mt-5 lg:text-[1.1rem]">{t.homeBody}</p>
          <div className="mt-6 grid max-w-[27rem] grid-cols-2 gap-2.5 max-sm:max-w-none lg:mt-7 lg:gap-3">
            <Button href="/home-automation" plain size="lg" className="col-span-2">
              {t.openPage}
            </Button>
            <QuoteButton product={homeProduct} variant="outline" plain withArrow={false} size="lg" className="bg-white px-3!">
              {d.common.getQuote}
            </QuoteButton>
            <Button href={whatsappLink(whatsappText[locale].product(homeProduct))} external variant="whatsapp" plain size="lg" className="px-3!">
              {d.contact.whatsapp}
            </Button>
          </div>
        </div>
        <div ref={view} className="max-lg:order-first">
          <HouseScene house={house} sizes="(max-width: 1023px) 760px, 60vw" className="h-[15rem] max-lg:-mx-5 sm:h-[22rem] max-lg:sm:-mx-8 lg:h-auto" />
        </div>
      </Container>
    </section>
  );
}

/** One service: a large moving picture with the offer beside it, and the facts in three columns below. */
function Band({ product: p, index, coloured }: { product: Product; index: number; coloured?: Product }) {
  const locale = useLocale();
  const d = getDictionary(locale);
  const t = d.services;
  const film = p.slug === "smart-film";
  const flip = index % 2 === 1;
  const card = t.cards[p.slug as keyof typeof t.cards];
  const sizes = "(max-width: 1023px) 100vw, 58vw";
  const box = "aspect-[4/3] w-full sm:aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[34rem] lg:rounded-md";

  return (
    <section id={p.slug} aria-labelledby={`${p.slug}-title`} className={cn("scroll-mt-[60px] lg:scroll-mt-[84px]", flip ? "bg-white" : "bg-warm-white")}>
      <Container size="wide" className="pb-9 max-lg:px-0! lg:py-20">
        <div className={cn("grid lg:gap-12", flip ? "lg:grid-cols-[1fr_1.4fr]" : "lg:grid-cols-[1.4fr_1fr]")}>
          <div className={cn(flip && "lg:order-2")}>
            {p.media.kind === "video" ? (
              <AutoVideo src={p.media.src} srcSm={p.media.srcSm} poster={p.media.poster} alt={p.media.alt} className={box} />
            ) : p.slug === "frosted-sticker-film" ? (
              <Swap a="/media/home/frosted-before.webp" b="/media/home/frosted-after.webp" alt={d.spaces.tiles.meeting.alt} sizes={sizes} className={box} />
            ) : (
              <Swap a={p.media.src} b="/media/img/ppf-kitchen.webp" alt={p.media.alt} sizes={sizes} className={cn("sheen", box)} />
            )}
          </div>

          <div className="flex flex-col justify-center px-5 pt-6 sm:px-8 lg:px-0 lg:py-4">
            <Eyebrow>{p.family}</Eyebrow>
            <h2 id={`${p.slug}-title`} className="display-lg mt-3 text-ink-strong lg:mt-5">
              {card.name}
            </h2>
            <p className="lead mt-3 text-ink lg:mt-5">{p.summary}</p>

            {film ? (
              <div className="mt-5 rounded-md border border-line bg-warm-white p-4 lg:mt-7 lg:p-6">
                <p className="flex flex-wrap items-baseline gap-x-2 text-ink-muted">
                  {t.from}
                  <strong className="font-display text-[2.3rem] leading-none font-extrabold text-orange lg:text-[2.9rem]">{formatAed(filmPrices.filmOnly, locale)}</strong>
                  {t.perSqm}
                </p>
              </div>
            ) : (
              p.badges && (
                <ul className="mt-5 flex flex-wrap gap-2 lg:mt-6">
                  {p.badges.map((b) => (
                    <li key={b} className="flex items-center gap-2 rounded-sm border border-line-strong px-3 py-2 text-[0.86rem] font-semibold text-ink">
                      <Icon name="check" className="h-4 w-4 text-orange" strokeWidth={2.4} />
                      {b}
                    </li>
                  ))}
                </ul>
              )
            )}

            <div className="mt-5 grid grid-cols-2 gap-2.5 lg:mt-7 lg:gap-3">
              {film ? (
                <Button href="/smart-film" plain size="lg" className="col-span-2 px-3!">
                  {d.shop.seePrice}
                </Button>
              ) : (
                <QuoteButton product={p.name} plain size="lg" className="col-span-2 px-3!">
                  {d.common.getQuote}
                </QuoteButton>
              )}
              <VisitButton product={p.name} plain size="lg" className="px-2!" />
              <Button href={whatsappLink(whatsappText[locale].product(card.name))} external variant="whatsapp" plain size="lg" className="px-2!">
                {d.contact.whatsapp}
              </Button>
            </div>
            {hasSmartControls(p.slug) && (
              <div className="mt-6 hidden lg:block">
                <ControlMethods />
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 grid border-b border-line px-5 sm:px-8 lg:mt-12 lg:grid-cols-3 lg:gap-12 lg:border-0 lg:px-0">
          <Fold title={d.productDetail.keyBenefits}>
            <ul className="grid gap-2.5">
              {p.benefits.map((b) => (
                <li key={b} className="flex gap-3 text-[0.95rem] leading-snug text-ink">
                  <Icon name="check" className="mt-0.5 h-4 w-4 text-orange" strokeWidth={2.4} />
                  {b}
                </li>
              ))}
            </ul>
          </Fold>
          <Fold title={p.specs ? d.productDetail.specifications : d.productDetail.aboutProduct}>
            {p.specs ? (
              <dl className="grid">
                {p.specs.map((s) => (
                  <div key={s.label} className="flex items-baseline justify-between gap-4 border-b border-line py-2.5 first:pt-0">
                    <dt className="text-[0.95rem] text-ink-muted">{s.label}</dt>
                    <dd className="font-display text-[1.25rem] leading-none font-extrabold text-ink-strong">{s.value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <div className="grid gap-3 text-[0.95rem] leading-relaxed text-ink-muted">
                {p.description.map((x) => (
                  <p key={x.slice(0, 30)}>{x}</p>
                ))}
              </div>
            )}
          </Fold>
          <Fold title={d.productDetail.whereUsed}>
            <ul className="flex flex-wrap gap-2">
              {p.applications.map((a) => (
                <li key={a} className="rounded-sm bg-charcoal/6 px-3 py-2 text-[0.9rem] text-ink">
                  {a}
                </li>
              ))}
            </ul>
            {p.gallery && p.slug !== "smart-glass" && (
              <ul className="mt-4 grid grid-cols-2 gap-3">
                {p.gallery.map((g) => (
                  <li key={g.src} className="relative aspect-[3/2] overflow-hidden rounded-sm">
                    <Image src={g.src} alt={g.alt} fill sizes="(max-width: 1023px) 48vw, 16vw" className="object-cover" />
                  </li>
                ))}
              </ul>
            )}
          </Fold>
        </div>

        {coloured?.colourVariants && (
          <div id={coloured.slug} className="mx-5 mt-8 scroll-mt-20 overflow-hidden rounded-md bg-near-black p-4 text-warm-white sm:mx-8 lg:mx-0 lg:mt-14 lg:grid lg:scroll-mt-28 lg:grid-cols-[1fr_1.4fr] lg:items-center lg:gap-12 lg:p-9">
            <div>
              <h3 className="display-md">{t.coloured}</h3>
              <p className="mt-3 max-w-[44ch] text-warm-white/75 lg:text-[1.05rem]">{t.colouredLine}</p>
              <div className="mt-5 hidden gap-3 lg:flex">
                <QuoteButton product={coloured.name} plain withArrow={false}>
                  {d.common.getQuote}
                </QuoteButton>
                <Button href={whatsappLink(whatsappText[locale].product(coloured.name))} external variant="whatsapp" plain>
                  {d.contact.whatsapp}
                </Button>
              </div>
            </div>
            <div className="mt-4 lg:mt-0">
              <ColourSelector variants={coloured.colourVariants} />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2.5 lg:hidden">
              <QuoteButton product={coloured.name} plain withArrow={false} size="lg" className="px-2!">
                {d.common.getQuote}
              </QuoteButton>
              <Button href={whatsappLink(whatsappText[locale].product(coloured.name))} external variant="whatsapp" plain size="lg" className="px-2!">
                {d.contact.whatsapp}
              </Button>
            </div>
          </div>
        )}
      </Container>
    </section>
  );
}
