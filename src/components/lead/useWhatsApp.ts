"use client";

import { usePathname } from "next/navigation";
import { useLocale } from "@/components/i18n/LanguageProvider";
import { getDictionary } from "@/i18n";
import { whatsappLink, whatsappText } from "@/lib/whatsapp";

/** WhatsApp link whose ready-made message names the page the visitor is on. */
export function usePageWhatsApp(): string {
  const locale = useLocale();
  const pathname = usePathname();
  const { nav } = getDictionary(locale);
  const text = whatsappText[locale];
  const pages: Record<string, string> = {
    "/about": nav.about,
    "/services": nav.services,
    "/smart-film": nav.smartFilm,
    "/car-tint": nav.carTint,
    "/home-automation": nav.homeAutomation,
    "/applications": nav.applications,
    "/contact": nav.contact,
  };
  const page = pages[pathname];
  return whatsappLink(page ? text.page(page) : text.home);
}
