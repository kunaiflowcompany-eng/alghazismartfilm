"use client";

import { useLocale } from "@/components/i18n/LanguageProvider";
import { FilmShop } from "@/components/smart-film/FilmShop";
import { TextLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getDictionary } from "@/i18n";

/** Smart Film calculator on the Home page. */
export function PriceSection() {
  const t = getDictionary(useLocale()).shop;
  return (
    <section id="price" className="section-y-sm scroll-mt-12 bg-white">
      <Container size="wide" className="max-lg:px-3!">
        <div className="reveal mb-7 flex flex-col gap-5 max-lg:px-2 lg:mb-12 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading eyebrow={t.eyebrow} accent={t.headingAccent}>
            {t.headingBefore}
          </SectionHeading>
          <TextLink href="/smart-film">{t.details}</TextLink>
        </div>
        <FilmShop />
      </Container>
    </section>
  );
}
