"use client";

import Link from "next/link";
import { useLocale } from "@/components/i18n/LanguageProvider";
import { QuoteButton } from "@/components/lead/QuoteButton";
import { Swap } from "@/components/media/Swap";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { services } from "@/content/services";
import { getDictionary } from "@/i18n";
import { filmPrices, formatAed } from "@/lib/smart-film";
import { whatsappLink, whatsappText } from "@/lib/whatsapp";

/** Our services on Home: six cards, each with its own photo that changes by itself. */
export function ServicesSection() {
  const locale = useLocale();
  const d = getDictionary(locale);
  const t = d.services;

  return (
    <section className="section-y-sm bg-warm-white">
      <Container size="wide">
        <div className="reveal flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <SectionHeading eyebrow={t.eyebrow} size="lg" accent={t.headingAccent}>
            {t.headingBefore}
          </SectionHeading>
          <p className="lead max-w-[42ch] text-ink-muted">{t.lead}</p>
        </div>

        <ul className="swipe-row mt-7 grid gap-4 md:grid-cols-2 lg:mt-12 lg:grid-cols-3 lg:gap-5">
          {services.map((s, i) => {
            const c = t.cards[s.slug];
            return (
              <li key={s.slug} className="group relative flex flex-col overflow-hidden rounded-md border border-line bg-white transition-shadow duration-500 hover:shadow-[0_18px_40px_-18px_rgba(17,19,21,0.35)]">
                <Swap
                  a={s.a}
                  b={s.b}
                  alt={c.alt}
                  sizes="(max-width: 767px) 82vw, (max-width: 1023px) 48vw, 32vw"
                  delay={(i * 1.7) % 7}
                  className="aspect-[4/3] w-full lg:aspect-[16/11]"
                />
                <div className="flex flex-1 flex-col p-4 lg:p-6">
                  <h3 className="display-sm text-ink-strong lg:text-[1.75rem]!">
                    <Link href={s.href} className="transition-colors duration-200 after:absolute after:inset-0 after:content-[''] group-hover:text-orange-hover">
                      {c.name}
                    </Link>
                  </h3>
                  <p className="mt-2 text-[0.95rem] leading-snug text-ink-muted lg:text-[1rem]">{c.line}</p>
                  {s.slug === "smart-film" && (
                    <p className="mt-3 text-[0.9rem] text-ink">
                      {t.from} <strong className="font-display text-[1.45rem] leading-none font-extrabold text-orange">{formatAed(filmPrices.filmOnly, locale)}</strong> {t.perSqm}
                    </p>
                  )}
                  <div className="mt-auto flex items-center gap-2 pt-4">
                    <Button href={s.href} variant="outline" plain withArrow={false} className="flex-1 px-2! text-[0.88rem]!">
                      {d.common.explore}
                    </Button>
                    <QuoteButton product={s.product} plain withArrow={false} className="relative z-10 flex-1 px-2! text-[0.88rem]!">
                      {d.common.getQuote}
                    </QuoteButton>
                    <a
                      href={whatsappLink(whatsappText[locale].product(c.name))}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${d.contact.whatsapp}: ${c.name}`}
                      className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-xs bg-whatsapp text-white transition-colors duration-300 hover:bg-whatsapp-hover"
                    >
                      <WhatsAppIcon className="h-5 w-5" />
                    </a>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
