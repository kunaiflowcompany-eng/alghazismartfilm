"use client";

import Image from "next/image";
import { useState } from "react";
import { useLocale } from "@/components/i18n/LanguageProvider";
import { BookButton } from "@/components/lead/QuoteButton";
import { CarViewer, type Scene } from "@/components/tint/CarViewer";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Icon, type IconName } from "@/components/ui/Icon";
import { getDictionary } from "@/i18n";
import { cn } from "@/lib/cn";
import { cars, shadeBars, shades, UAE_LIMIT, type Car, type Shade } from "@/lib/tint";
import { whatsappLink, whatsappText } from "@/lib/whatsapp";

/* How dark the small view from inside gets, by eye */
const veil: Record<Shade, number> = { 70: 0.12, 50: 0.34, 35: 0.55, 20: 0.74, 5: 0.91 };

const bars: { key: "privacy" | "glare" | "view"; icon: IconName }[] = [
  { key: "privacy", icon: "padlock" },
  { key: "glare", icon: "sun" },
  { key: "view", icon: "eye" },
];

/**
 * Car, shade, booking. On phones the ads open the page here (/car-tint#shade),
 * so all of it has to fit on one screen between the header and the tab bar.
 */
export function ShadeChooser({
  car,
  shade,
  onCar,
  onShade,
}: {
  car: Car;
  shade: Shade;
  onCar: (car: Car) => void;
  onShade: (shade: Shade) => void;
}) {
  const locale = useLocale();
  const d = getDictionary(locale);
  const t = d.tint;
  const [scene, setScene] = useState<Scene>("day");
  const [light, setLight] = useState(false);
  const note = t.viewNote[scene][light ? "on" : "off"];
  const within = shades.filter((s) => s >= UAE_LIMIT).length;

  return (
    <section id="shade" className="scroll-mt-[60px] pt-3 pb-9 lg:scroll-mt-[84px] lg:py-12">
      <Container size="wide" className="max-lg:px-4!">
        <div className="grid gap-x-8 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,26rem)] lg:items-stretch">
          <div className="min-w-0">
            <div className="flex items-center justify-between gap-3">
              <h2 className="display-md garage text-warm-white max-lg:text-[1.75rem]! max-[350px]:text-[1.5rem]!">{t.choose}</h2>
              <div role="group" aria-label={t.carLabel} className="flex shrink-0 rounded-sm border border-line-dark-strong p-px">
                {cars.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={c === car}
                    onClick={() => onCar(c)}
                    className={cn(
                      "flex h-10 items-center gap-1.5 rounded-xs px-2.5 text-[0.88rem] font-semibold transition-colors duration-200 sm:px-5 lg:h-12 lg:gap-2.5 lg:px-7 lg:text-[1rem]",
                      c === car ? "bg-orange text-near-black" : "text-warm-white hover:bg-white/10",
                    )}
                  >
                    <Icon name={c} className="h-5 w-5 max-[359px]:hidden lg:h-6 lg:w-6" />
                    {t[c]}
                  </button>
                ))}
              </div>
            </div>

            <CarViewer
              car={car}
              shade={shade}
              scene={scene}
              light={light}
              onScene={setScene}
              onLight={setLight}
              alt={`${t[car]} ${t.carAlt} ${shade}%`}
              sizes="(max-width: 1023px) 100vw, 68vw"
              className="mt-2.5 aspect-video rounded-sm max-lg:-mx-4 max-lg:rounded-none max-md:max-h-[34svh] max-md:w-screen lg:mt-6 lg:rounded-md"
            />

            <div className="mt-2 grid grid-cols-5 gap-1.5 lg:mt-5 lg:gap-4" role="group" aria-label={t.shade}>
              {shades.map((s) => {
                const active = s === shade;
                return (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={active}
                    aria-label={`${s}%, ${s >= UAE_LIMIT ? t.within : t.darker}`}
                    onClick={() => onShade(s)}
                    className={cn(
                      "overflow-hidden rounded-sm border bg-charcoal transition-colors duration-200",
                      active ? "border-orange shadow-[0_0_0_1px_var(--color-orange)]" : "border-line-dark-strong hover:border-warm-white/50",
                    )}
                  >
                    <span className="relative block h-9 overflow-hidden sm:h-14 lg:h-[5.2rem]">
                      <Image src="/media/tint/inside.webp" alt="" fill sizes="(max-width: 1023px) 20vw, 220px" className="scale-[1.35] object-cover" />
                      <span className="absolute inset-0 bg-[#07090b]" style={{ opacity: veil[s] }} />
                    </span>
                    <span
                      className={cn(
                        "block py-1 font-display text-[1.25rem] leading-tight font-extrabold tabular-nums lg:py-2.5 lg:text-[1.9rem]",
                        active ? "text-orange" : "text-warm-white",
                      )}
                    >
                      {s}%
                    </span>
                  </button>
                );
              })}
            </div>

            <div aria-hidden="true" className="mt-1.5 grid grid-cols-5 gap-1.5 text-[0.74rem] leading-tight sm:text-[0.8rem] lg:mt-3.5 lg:gap-4 lg:text-[0.95rem]">
              <p className="border-t-2 border-[#3ea45b] pt-1 text-[#79d492] lg:pt-2" style={{ gridColumn: `span ${within}` }}>
                {t.within}
              </p>
              <p className="border-t-2 border-[#d9483f] pt-1 text-[#ff8d84] lg:pt-2" style={{ gridColumn: `span ${shades.length - within}` }}>
                {t.darker}
              </p>
            </div>
            <p className="mt-2.5 hidden text-[0.95rem] text-warm-white/60 lg:block">{t.hint}</p>
          </div>

          {/* Your selection: a box on computers, bars and buttons on phones */}
          <div className="flex flex-col max-lg:mt-2 lg:rounded-sm lg:border lg:border-line-dark-strong lg:bg-charcoal/60 lg:p-8">
            <h3 className="display-sm garage hidden text-warm-white lg:block lg:text-[1.9rem]!">{t.selection}</h3>
            <dl className="mt-4 hidden text-[1.02rem] lg:block" aria-live="polite">
              {(
                [
                  [t.carLabel, t[car]],
                  [t.shade, `${shade}%`],
                  [t.windows, t.sideRear],
                ] as const
              ).map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-line-dark-strong py-3.5">
                  <dt className="text-warm-white/65">{k}</dt>
                  <dd className="font-semibold text-warm-white">{v}</dd>
                </div>
              ))}
            </dl>

            <ul className="grid grid-cols-3 gap-3 lg:mt-6 lg:grid-cols-1 lg:gap-6">
              {bars.map((b) => {
                const level = shadeBars[shade][b.key];
                return (
                  <li key={b.key} className="lg:flex lg:items-center lg:gap-5">
                    <Icon name={b.icon} className="hidden h-7 w-7 text-orange lg:block" />
                    <div className="lg:flex-1">
                      <p className="truncate text-[0.74rem] leading-tight text-warm-white sm:text-[0.86rem] lg:text-[0.98rem]">
                        {t[b.key]}
                        <span className="sr-only">
                          {" "}
                          {level} {t.levelOf}
                        </span>
                      </p>
                      <div aria-hidden="true" className="mt-1 grid grid-cols-5 gap-1 lg:mt-2 lg:gap-1.5">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <span
                            key={n}
                            className={cn("h-1.5 transition-colors duration-300 lg:h-2", n <= level ? "bg-orange" : "bg-warm-white/18")}
                          />
                        ))}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <p className="mt-6 hidden border-s-2 border-orange ps-4 text-[0.95rem] leading-relaxed text-warm-white/80 lg:block" aria-live="polite">
              {note}
            </p>

            <div className="mt-3 grid grid-cols-2 gap-2.5 lg:mt-auto lg:grid-cols-1 lg:gap-3 lg:pt-8">
              <BookButton car={car} shade={shade} size="lg" className="px-3!" />
              <Button
                href={whatsappLink(whatsappText[locale].tint({ car: t[car], shade: `${shade}%` }))}
                external
                variant="outline-dark"
                plain
                whatsappIcon
                size="lg"
                className="px-3!"
              >
                <span className="lg:hidden">{d.contact.whatsapp}</span>
                <span className="hidden lg:inline">{t.quoteWhatsApp}</span>
              </Button>
            </div>
            <p className="mt-3 text-[0.84rem] leading-relaxed text-warm-white/80 lg:hidden">{note}</p>
            <p className="mt-2 text-[0.8rem] leading-relaxed text-warm-white/60 lg:mt-5 lg:text-[0.88rem]">{t.limitNote}</p>
          </div>
        </div>
      </Container>
    </section>
  );
}
