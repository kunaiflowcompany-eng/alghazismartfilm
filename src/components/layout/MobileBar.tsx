"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale } from "@/components/i18n/LanguageProvider";
import { useLead } from "@/components/lead/LeadProvider";
import { getDictionary } from "@/i18n";
import { cn } from "@/lib/cn";
import { homeProduct } from "@/lib/tint";

const icons = {
  home: <path d="M4 11 12 4l8 7v9h-5.5v-5.5h-5V20H4v-9Z" />,
  products: <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />,
  film: <path d="M4 5h16v14H4zM4 9.5h16M9 5v4.5M12.5 14.5h4" />,
  car: <path d="M5 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0M15 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0M5 17H3v-6l2-5h9l4 5h1a2 2 0 0 1 2 2v4h-2m-4 0H9m-6-6h15m-6 0V6" />,
  book: <path d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7M16 3v4M8 3v4M4 11h16" />,
  quote: <path d="M4 5h16v11H9.5L5.5 19.5V16H4V5ZM8 9h8M8 12h5" />,
};

/** Phones and tablets: the tab bar at the bottom, like in an app. */
export function MobileBar() {
  const d = getDictionary(useLocale());
  const pathname = usePathname();
  const { openQuote, openBooking } = useLead();
  // The Car Tint page is dark from top to bottom, and there the button books
  const dark = pathname === "/car-tint";
  const tabs = [
    { href: "/", label: d.nav.home, icon: icons.home },
    { href: "/services", label: d.nav.servicesShort, icon: icons.products },
    { href: "/smart-film", label: d.nav.smartFilm, icon: icons.film },
    { href: "/car-tint", label: d.nav.carTint, icon: icons.car },
  ];
  const item =
    "flex h-full w-full flex-col items-center justify-center gap-0.5 text-[0.68rem] font-semibold whitespace-nowrap";
  const icon = (paths: React.ReactNode) => (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[22px] w-[22px]" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round">
      {paths}
    </svg>
  );

  return (
    <nav
      aria-label={d.common.menu}
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 h-[var(--bar)] border-t pb-[env(safe-area-inset-bottom)] lg:hidden",
        dark ? "border-line-dark bg-near-black" : "border-line bg-white",
      )}
    >
      <ul className="mx-auto grid h-full max-w-[36rem] grid-cols-5">
        {tabs.map((t) => {
          const active = pathname === t.href;
          return (
            <li key={t.href}>
              <Link
                href={t.href}
                aria-current={active ? "page" : undefined}
                className={cn(item, dark ? (active ? "text-orange" : "text-warm-white/70") : active ? "text-orange-hover" : "text-ink-muted")}
              >
                {icon(t.icon)}
                {t.label}
              </Link>
            </li>
          );
        })}
        <li className="p-1.5">
          <button
            type="button"
            onClick={() => (dark ? openBooking() : openQuote(pathname === "/home-automation" ? homeProduct : undefined))}
            className={cn(item, "rounded-sm bg-orange", dark ? "text-near-black" : "text-white")}
          >
            {icon(dark ? icons.book : icons.quote)}
            {dark ? d.common.bookNow : d.common.quoteShort}
          </button>
        </li>
      </ul>
    </nav>
  );
}
