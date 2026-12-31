"use client";

import { useLocale } from "@/components/i18n/LanguageProvider";
import { usePageWhatsApp } from "@/components/lead/useWhatsApp";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { getDictionary } from "@/i18n";

/** Computers only. On a phone WhatsApp is in the top bar. */
export function WhatsAppFloat() {
  const t = getDictionary(useLocale()).common;
  return (
    <a
      href={usePageWhatsApp()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t.whatsappAria}
      className="fixed end-6 bottom-6 z-40 hidden h-14 w-14 items-center justify-center rounded-full bg-whatsapp text-white shadow-[0_6px_20px_rgba(17,19,21,0.28)] transition-[background-color,transform] duration-300 hover:scale-105 hover:bg-whatsapp-hover lg:flex"
    >
      <WhatsAppIcon className="h-7 w-7" />
    </a>
  );
}
