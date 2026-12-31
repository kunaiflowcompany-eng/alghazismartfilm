"use client";

import { useLocale } from "@/components/i18n/LanguageProvider";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { BookButton, BookLabel, QuoteButton } from "@/components/lead/QuoteButton";
import { usePageWhatsApp } from "@/components/lead/useWhatsApp";
import { Container } from "@/components/ui/Container";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { getDictionary } from "@/i18n";
import { cn } from "@/lib/cn";
import { homeProduct } from "@/lib/tint";

export function Header() {
  const locale = useLocale();
  const t = getDictionary(locale);
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const whatsapp = usePageWhatsApp();
  // Pages without a dark banner for a see-through bar to sit on
  const light = pathname === "/home-automation";
  const solid = scrolled || light || pathname === "/car-tint";

  const nav = [
    { label: t.nav.home, href: "/" },
    { label: t.nav.services, href: "/services" },
    { label: t.nav.smartFilm, href: "/smart-film" },
    { label: t.nav.carTint, href: "/car-tint" },
    { label: t.nav.homeAutomation, href: "/home-automation" },
    { label: t.nav.applications, href: "/applications" },
    { label: t.nav.about, href: "/about" },
    { label: t.nav.contact, href: "/contact" },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (href: string) => {
    const full = href;
    return href === "/" ? pathname === full : pathname.startsWith(full);
  };

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[100] focus:bg-orange focus:px-4 focus:py-2 focus:text-[0.75rem] focus:font-semibold focus:uppercase focus:tracking-widest focus:text-white"
      >
        {t.common.skipToContent}
      </a>

      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 border-b transition-[background-color,backdrop-filter,border-color] duration-500 ease-[var(--ease-brand)]",
          light
            ? "border-line bg-white/95 backdrop-blur-md"
            : solid
            ? "border-line-dark bg-near-black/95 backdrop-blur-md"
            : "border-transparent bg-gradient-to-b from-near-black/70 to-transparent",
        )}
      >
        <Container size="wide">
          <div className="flex h-[60px] items-center justify-between gap-4 lg:h-[84px] lg:gap-6">
            <Link href={"/"} aria-label={t.common.homeAria} className="shrink-0">
              <Image
                src={light ? "/media/brand/logo-full-onlight.png" : "/media/brand/logo-full-ondark.png"}
                alt="Al Ghazi Smart Film"
                width={340}
                height={340}
                priority
                className="h-10 w-auto lg:h-[52px]"
              />
            </Link>

            {/* Desktop navigation */}
            <nav aria-label="Primary" className="hidden lg:block">
              <ul className="flex items-center gap-4 min-[1400px]:gap-6 2xl:gap-7">
                {nav.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "relative py-2 font-sans text-[0.84rem] font-medium whitespace-nowrap transition-colors duration-300 xl:text-[0.92rem]",
                          active
                            ? light ? "text-orange-hover" : "text-orange"
                            : light ? "text-ink hover:text-orange-hover" : "text-warm-white/90 hover:text-warm-white",
                        )}
                      >
                        {item.label}
                        <span
                          aria-hidden="true"
                          className={cn(
                            "absolute -bottom-0.5 start-0 h-0.5 bg-orange transition-[width] duration-400 ease-[var(--ease-brand)]",
                            active ? "w-full" : "w-0",
                          )}
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="flex items-center gap-2.5">
              <span className="hidden lg:block">
                <LanguageSwitcher tone={light ? "light" : "dark"} />
              </span>

              <span className="hidden xl:block">
                {pathname === "/car-tint" ? (
                  <BookButton className="px-5!">
                    <BookLabel />
                  </BookButton>
                ) : (
                  <QuoteButton product={light ? homeProduct : undefined} plain withArrow={false}>
                    {t.common.getQuote}
                  </QuoteButton>
                )}
              </span>

              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.common.whatsappAria}
                className="inline-flex h-11 w-11 items-center justify-center rounded-xs bg-whatsapp text-white transition-colors duration-300 hover:bg-whatsapp-hover"
              >
                <WhatsAppIcon className="h-[18px] w-[18px]" />
              </a>

              {/* Mobile trigger */}
              <button
                type="button"
                onClick={() => setOpen(true)}
                aria-haspopup="dialog"
                aria-label={t.common.openMenu}
                className={cn(
                  "flex h-11 w-11 items-center justify-center rounded-xs border lg:hidden",
                  light ? "border-line-strong text-ink-strong" : "border-line-dark-strong text-warm-white",
                )}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
                  <path d="M3 6h18M3 12h18M3 18h18" fill="none" stroke="currentColor" strokeWidth="1.8" />
                </svg>
              </button>
            </div>
          </div>
        </Container>
      </header>

      <MobileMenu open={open} onClose={() => setOpen(false)} nav={nav} />
    </>
  );
}
