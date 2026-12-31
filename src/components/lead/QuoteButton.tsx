"use client";

import { useLocale } from "@/components/i18n/LanguageProvider";
import { useLead } from "@/components/lead/LeadProvider";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { getDictionary } from "@/i18n";
import type { Car, Shade } from "@/lib/tint";

type Rest = Omit<React.ComponentProps<typeof Button>, "href" | "external" | "onClick">;

/* Real links to /contact, so they still work before scripts load, and in a new tab. */
const contactHref = (product?: string) => (product ? `/contact?product=${encodeURIComponent(product)}` : "/contact");
const handled = (e: React.MouseEvent) => e.metaKey || e.ctrlKey || e.shiftKey;

/** Opens the quote card on top of the page. */
export function QuoteButton({ product, onOpen, ...rest }: Rest & { product?: string; onOpen?: () => void }) {
  const { openQuote } = useLead();
  return (
    <Button
      href={contactHref(product)}
      onClick={(e) => {
        if (handled(e)) return;
        e.preventDefault();
        onOpen?.();
        openQuote(product);
      }}
      {...rest}
    />
  );
}

/** Opens the same card, asking for a site visit instead of a price. */
export function VisitButton({ product, ...rest }: Omit<Rest, "children"> & { product?: string }) {
  const { openQuote } = useLead();
  const t = getDictionary(useLocale()).common;
  return (
    <Button
      href={contactHref(product)}
      variant="outline"
      withArrow={false}
      onClick={(e) => {
        if (handled(e)) return;
        e.preventDefault();
        openQuote(product, { visit: true });
      }}
      {...rest}
    >
      <Icon name="ruler" className="h-4.5 w-4.5 text-orange" />
      {t.bookVisit}
    </Button>
  );
}

/** "Book Now", and under it that we come to the customer */
export function BookLabel() {
  const t = getDictionary(useLocale()).common;
  return (
    <span className="grid text-start leading-[1.15]">
      <span>{t.bookNow}</span>
      <span className="text-[0.76em] font-medium">{t.homeVisit}</span>
    </span>
  );
}

/** Car tint: opens the booking card with the chosen car and shade filled in. */
export function BookButton({ car, shade, children, ...rest }: Omit<Rest, "children"> & { car?: Car; shade?: Shade; children?: React.ReactNode }) {
  const { openBooking } = useLead();
  return (
    <Button
      href="/car-tint#book"
      variant="garage"
      plain
      withArrow={false}
      onClick={(e) => {
        if (handled(e)) return;
        e.preventDefault();
        openBooking({ car, shade });
      }}
      {...rest}
    >
      <Icon name="calendar" className="h-5 w-5" />
      {children ?? <BookLabel />}
    </Button>
  );
}
