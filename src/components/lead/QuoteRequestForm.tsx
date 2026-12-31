"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useLocale } from "@/components/i18n/LanguageProvider";
import { FieldError, LeadFields, LeadSubmit, Thanks } from "@/components/lead/LeadFields";
import { useLeadForm } from "@/components/lead/useLeadForm";
import { PayLater } from "@/components/ui/PayLogos";
import { getDictionary } from "@/i18n";
import { cn } from "@/lib/cn";
import { homeProduct, tintProduct } from "@/lib/tint";
import { whatsappLink, whatsappText } from "@/lib/whatsapp";

const NOT_SURE = "Not sure yet";

/** Names as the server knows them; the words on the tiles are in the dictionary. */
const choices = [
  { value: "Smart Film", image: "/media/spaces/smart-film-private.webp" },
  { value: "Smart Glass", image: "/media/video/smart-glass-poster.jpg" },
  { value: "Coloured Smart Film", image: "/media/img/colour-emerald-700.webp" },
  { value: "Frosted Sticker Film", image: "/media/img/frosted-install-700.webp", at: "72% 40%" },
  { value: tintProduct, image: "/media/tint/at-home-close.webp" },
  { value: homeProduct, image: "/media/home/hallway-panel-ui.webp" },
  { value: "Surface Protection Film (Interior PPF)", image: "/media/img/ppf-install-700.webp" },
  { value: NOT_SURE, image: "" },
] as const;

type Choice = (typeof choices)[number]["value"];

export function QuoteRequestForm({ product: initial, visit = false, onDone }: { product?: string; visit?: boolean; onDone: () => void }) {
  const locale = useLocale();
  const t = getDictionary(locale).lead;
  const page = usePathname();
  const form = useLeadForm();
  const [product, setProduct] = useState<Choice | "">(choices.find((c) => c.value === initial)?.value ?? "");
  const productName = product ? t.choices[product] : t.notSure;

  if (form.reference) {
    return (
      <Thanks
        reference={form.reference}
        message={visit ? t.thanksVisit : t.thanksQuote}
        whatsapp={whatsappLink(whatsappText[locale].quoteSent(form.reference, productName))}
        onDone={onDone}
      />
    );
  }

  return (
    <form
      noValidate
      className="grid gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        void form.submit(product !== "", (c) => ({ kind: "quote", locale, page, product, visit, ...c }));
      }}
    >
      <div className="grid gap-1.5">
        <p className="text-[0.84rem] font-semibold text-ink-strong">{t.whatNeed}</p>
        <div role="group" aria-label={t.whatNeed} className="grid grid-cols-4 gap-1.5 sm:gap-2">
          {choices.map((c) => {
            const active = c.value === product;
            return (
              <button
                key={c.value}
                type="button"
                aria-pressed={active}
                onClick={() => setProduct(c.value)}
                className={cn(
                  "group relative h-[4.6rem] overflow-hidden rounded-md bg-charcoal ring-inset transition-[box-shadow] duration-200 sm:h-[6.2rem]",
                  active ? "shadow-[0_0_0_2px_#fff,0_0_0_4px_var(--color-orange)]" : "",
                )}
              >
                {c.image ? (
                  <Image
                    src={c.image}
                    alt=""
                    fill
                    sizes="140px"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    style={"at" in c ? { objectPosition: c.at } : undefined}
                  />
                ) : (
                  <span aria-hidden="true" className="absolute inset-x-0 top-1 font-display text-[2.4rem] leading-none font-extrabold text-orange sm:top-2 sm:text-[3.4rem]">
                    ?
                  </span>
                )}
                <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-near-black/95 via-near-black/45 to-transparent" />
                <span className="absolute inset-x-1 bottom-1.5 text-[0.7rem] leading-[1.15] font-semibold text-white sm:text-[0.8rem]">
                  {t.choices[c.value]}
                </span>
                {active && (
                  <span aria-hidden="true" className="absolute end-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-orange text-white">
                    <svg viewBox="0 0 16 16" className="h-3 w-3">
                      <path d="m2.500 8.500 3.500 3.500 7.500-8" fill="none" stroke="currentColor" strokeWidth="2.4" />
                    </svg>
                  </span>
                )}
              </button>
            );
          })}
        </div>
        {form.tried && !product && <FieldError>{t.errProduct}</FieldError>}
      </div>

      <LeadFields form={form} />
      <LeadSubmit
        form={form}
        label={visit ? t.sendVisit : t.sendQuote}
        fallbackText={visit ? whatsappText[locale].visit(productName) : whatsappText[locale].quoteFallback(productName)}
      />
      <PayLater />
      <p className="-mt-1 text-center text-[0.78rem] text-ink-muted max-[380px]:hidden">{t.privacy}</p>
    </form>
  );
}
