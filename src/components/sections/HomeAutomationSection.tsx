"use client";

import { useRef } from "react";
import { DeviceStrip } from "@/components/automation/DeviceStrip";
import { HouseScene } from "@/components/automation/HouseScene";
import { useHouse } from "@/components/automation/useHouse";
import { useLocale } from "@/components/i18n/LanguageProvider";
import { QuoteButton } from "@/components/lead/QuoteButton";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getDictionary } from "@/i18n";
import { homeProduct } from "@/lib/tint";
import { whatsappLink, whatsappText } from "@/lib/whatsapp";

/** Home automation on Home: the open house plays by itself and can be tapped. */
export function HomeAutomationSection() {
  const locale = useLocale();
  const d = getDictionary(locale);
  const t = d.auto;
  const view = useRef<HTMLDivElement>(null);
  const house = useHouse(view);

  const buttons = (
    <>
      <Button href="/home-automation" plain size="lg" className="col-span-2">
        {t.homeButton}
      </Button>
      <QuoteButton product={homeProduct} variant="outline" plain withArrow={false} size="lg" className="bg-white px-3!">
        {d.common.getQuote}
      </QuoteButton>
      <Button href={whatsappLink(whatsappText[locale].product(homeProduct))} external variant="whatsapp" plain size="lg" className="px-3!">
        {d.contact.whatsapp}
      </Button>
    </>
  );

  return (
    <section className="overflow-hidden bg-[radial-gradient(60%_90%_at_70%_60%,#FBF1E2_0,#F7F1E8_50%,#F4EEE5_100%)]">
      <Container size="wide" className="py-10 lg:py-16">
        <div className="grid items-center gap-5 lg:grid-cols-[1fr_1.95fr] lg:gap-10">
          <div>
            <SectionHeading eyebrow={t.homeEyebrow} size="lg" accent={t.homeAccent}>
              {t.homeBefore}
            </SectionHeading>
            <p className="mt-3 max-w-[44ch] text-ink-muted lg:mt-5 lg:text-[1.1rem]">{t.homeBody}</p>
            <div className="mt-7 hidden max-w-[27rem] grid-cols-2 gap-3 lg:grid">{buttons}</div>
          </div>
          <div ref={view}>
            <HouseScene house={house} sizes="(max-width: 1023px) 760px, 62vw" className="h-[15rem] max-lg:-mx-5 sm:h-[22rem] max-lg:sm:-mx-8 lg:h-auto" />
            <DeviceStrip house={house} className="mt-2 lg:hidden" />
          </div>
          <div className="grid grid-cols-2 gap-2.5 lg:hidden">{buttons}</div>
        </div>
      </Container>
    </section>
  );
}
