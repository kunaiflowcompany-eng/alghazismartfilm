"use client";

import { useLocale } from "@/components/i18n/LanguageProvider";
import { QuoteButton } from "@/components/lead/QuoteButton";
import { usePageWhatsApp } from "@/components/lead/useWhatsApp";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { getDictionary } from "@/i18n";

type Variant = "home" | "products" | "applications" | "about";

/**
 * Closing conversion band.
 *
 * The headline is stored as explicit parts per locale rather than a string plus
 * a word to highlight — that keeps the orange emphasis exact instead of relying
 * on a substring match, which does not survive translation.
 */
export function FinalCta({ variant = "home" }: { variant?: Variant }) {
  const locale = useLocale();
  const whatsapp = usePageWhatsApp();
  const d = getDictionary(locale);
  const copy = d.finalCta[variant];

  return (
    <section className="border-y border-line bg-white">
      <Container size="wide">
        <div className="reveal flex flex-col gap-7 py-12 lg:flex-row lg:items-center lg:justify-between lg:py-20">
          <div className="flex flex-col gap-3">
            <h2 className="display-lg max-w-[20ch] text-ink-strong">
              {copy.before}
              <span className="text-orange">{copy.accent}</span>
              {copy.after}
            </h2>
            <p className="max-w-[46ch] text-ink-muted">{copy.body}</p>
          </div>

          <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
            <QuoteButton size="lg">{d.common.getQuote}</QuoteButton>
            <Button href={whatsapp} external variant="whatsapp" size="lg">
              {d.common.chatWhatsApp}
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
