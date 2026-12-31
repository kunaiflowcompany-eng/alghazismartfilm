"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/components/i18n/LanguageProvider";
import { usePageWhatsApp } from "@/components/lead/useWhatsApp";
import { Button } from "@/components/ui/Button";
import { Popup } from "@/components/ui/Popup";
import { Segmented } from "@/components/ui/Segmented";
import { contact, instagramHref } from "@/content/site";
import { getDictionary, localeMeta, locales } from "@/i18n";
import { cn } from "@/lib/cn";

/** The menu on phones and tablets, a sheet from the bottom edge. */
export function MobileMenu({ open, onClose, nav }: { open: boolean; onClose: () => void; nav: { label: string; href: string }[] }) {
  const { locale, setLocale } = useLanguage();
  const d = getDictionary(locale);
  const pathname = usePathname();
  const whatsapp = usePageWhatsApp();

  return (
    <Popup open={open} onClose={onClose} title={d.common.menu} sheet>
      <nav aria-label={d.common.menu}>
        <ul className="grid grid-cols-2 gap-2">
          {nav.map((item) => {
            const active = pathname === item.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onClose}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex h-13 items-center rounded-sm border px-4 text-[0.92rem] font-semibold",
                    active ? "border-orange text-orange-hover" : "border-line bg-warm-white text-ink-strong",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <a
        href={instagramHref}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-2 flex h-14 items-center justify-between rounded-sm border border-line bg-warm-white px-4 text-[0.95rem] font-semibold text-ink-strong"
      >
        {d.common.discoverProjects}
        <span className="text-[0.82rem] font-medium text-ink-muted">Instagram</span>
      </a>
      <div className="mt-4">
        <Segmented
          label={d.common.languageLabel}
          value={locale}
          options={locales.map((l) => ({ value: l, label: localeMeta[l].name }))}
          onChange={setLocale}
        />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button href={contact.phone.href} external variant="outline" size="lg" withArrow={false} className="px-2!">
          {d.common.callUs}
        </Button>
        <Button href={whatsapp} external variant="whatsapp" size="lg" className="px-2!">
          {d.contact.whatsapp}
        </Button>
      </div>
    </Popup>
  );
}
