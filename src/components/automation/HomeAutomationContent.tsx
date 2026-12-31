"use client";

import Image from "next/image";
import { useRef } from "react";
import { DeviceStrip } from "@/components/automation/DeviceStrip";
import { HouseScene } from "@/components/automation/HouseScene";
import { deviceIcons, devices, useHouse, type Device } from "@/components/automation/useHouse";
import { useLocale } from "@/components/i18n/LanguageProvider";
import { useLead } from "@/components/lead/LeadProvider";
import { QuoteButton, VisitButton } from "@/components/lead/QuoteButton";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Faq } from "@/components/ui/Faq";
import { Icon, type IconName } from "@/components/ui/Icon";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { getDictionary } from "@/i18n";
import { cn } from "@/lib/cn";
import { homeProduct } from "@/lib/tint";
import { whatsappLink, whatsappText } from "@/lib/whatsapp";

const roomIcons: Record<Device, IconName> = { curtains: "sofa", lights: "lamp", climate: "bed", panel: "panel", lock: "door" };

/** Photo of each room; `off` is the same room with the device in its other state */
const rooms: Record<Device, { src: string; off?: string }> = {
  curtains: { src: "/media/home/living-open.webp", off: "/media/home/living-closed.webp" },
  lights: { src: "/media/home/dining-on.webp", off: "/media/home/dining-off.webp" },
  climate: { src: "/media/home/bedroom-ac.webp" },
  panel: { src: "/media/home/hallway-panel-ui.webp" },
  lock: { src: "/media/home/entrance-lock.webp" },
};

const products: { id: Device; src: string }[] = [
  { id: "lock", src: "/media/home/product-lock.webp" },
  { id: "panel", src: "/media/home/product-panel-ui.webp" },
  { id: "curtains", src: "/media/home/product-curtain.webp" },
  { id: "lights", src: "/media/home/product-switch.webp" },
  { id: "climate", src: "/media/home/product-thermostat.webp" },
];
const stepIcons: IconName[] = ["climate", "door", "curtains", "tool"];
const sceneIcons: IconName[] = ["sun", "door", "home", "bed"];

export function HomeAutomationContent() {
  const locale = useLocale();
  const d = getDictionary(locale);
  const t = d.auto;
  const hero = useRef<HTMLElement>(null);
  const house = useHouse(hero);
  const { openQuote } = useLead();
  const { active, state } = house;
  const whatsapp = whatsappLink(whatsappText[locale].product(homeProduct));
  const ask = (name: string) => whatsappLink(whatsappText[locale].product(name));

  return (
    <div className="bg-warm-white">
      <section
        ref={hero}
        className="house-hero overflow-hidden bg-[radial-gradient(70%_90%_at_52%_62%,#FBF1E2_0,#F7F1E8_45%,#F4EEE5_100%)] pt-[60px] lg:pt-[84px]"
      >
        <div dir="ltr" className="relative mx-auto lg:w-[var(--sw)]">
          <div
            dir={locale === "ar" ? "rtl" : undefined}
            className="px-4 pt-3.5 sm:px-8 lg:absolute rtl:lg:w-[29%] lg:top-[4.6%] lg:left-[2.8%] lg:z-20 lg:p-0"
          >
            <h1 className="font-display text-[clamp(2rem,9.6vw,3.2rem)] leading-[0.94] font-extrabold tracking-[-0.01em] text-ink-strong uppercase lg:text-[calc(var(--sw)*0.052)] rtl:lg:text-[calc(var(--sw)*0.038)] rtl:lg:leading-[1.1]">
              {t.title1} <br />
              {t.title2}
            </h1>
            <p className="mt-1.5 text-[0.98rem] leading-snug text-ink lg:mt-[calc(var(--sw)*0.008)] lg:max-w-[19em] lg:text-[calc(var(--sw)*0.0155)]">{t.lead}</p>
            <div className="mt-[calc(var(--sw)*0.016)] hidden gap-3 lg:flex">
              <QuoteButton product={homeProduct} plain>
                {d.common.getQuote}
              </QuoteButton>
              <Button href={whatsapp} external variant="outline" plain whatsappIcon className="bg-white">
                {d.contact.whatsapp}
              </Button>
            </div>
          </div>

          <HouseScene house={house} phone priority sizes="(max-width: 1023px) 760px, 100vw" className="mt-1 h-[clamp(12.5rem,34svh,24rem)] lg:mt-0 lg:h-auto" />

          <div className="px-3 pt-2 pb-4 sm:px-8 lg:hidden">
            <DeviceStrip house={house} />
            <div className="mt-2.5 grid grid-cols-2 gap-2.5">
              <QuoteButton product={homeProduct} plain size="lg" className="px-3!" withArrow={false}>
                {d.common.getQuote}
              </QuoteButton>
              <Button href={whatsapp} external variant="whatsapp" plain size="lg" className="px-3!">
                {d.contact.whatsapp}
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Rooms, in step with the house above */}
      <section id="rooms" className="scroll-mt-[60px] pt-5 lg:scroll-mt-[84px] lg:pt-7">
        <Container size="wide" className="max-lg:px-3!">
          <div role="group" aria-label={t.rooms} className="grid grid-cols-5 overflow-hidden rounded-sm border border-line-strong bg-white">
            {devices.map((r) => {
              const on = r === active;
              return (
                <button
                  key={r}
                  type="button"
                  aria-pressed={on}
                  onClick={() => house.show(r)}
                  className={cn(
                    "flex min-w-0 flex-col items-center gap-1 border-line-strong px-0.5 py-2.5 text-center transition-colors duration-300 not-first:border-s lg:flex-row lg:gap-4 lg:px-6 lg:py-4 lg:text-start",
                    on ? "bg-orange text-near-black" : "text-ink-strong hover:bg-warm-white",
                  )}
                >
                  <Icon name={roomIcons[r]} className={cn("h-6 w-6 lg:h-8 lg:w-8", !on && "text-orange")} strokeWidth={1.6} />
                  <span className="w-full min-w-0">
                    <span className="block truncate text-[0.7rem] leading-tight font-semibold tracking-[-0.01em] max-[374px]:text-[0.64rem] sm:text-[0.9rem] lg:text-[1.05rem]">{t.devices[r].room}</span>
                    <span className={cn("hidden truncate text-[0.92rem] leading-tight lg:block", !on && "text-ink-muted")}>{t.roomSub[r]}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-3 grid items-center gap-4 lg:mt-10 lg:grid-cols-[1.66fr_1fr] lg:gap-12">
            <div className="relative aspect-[16/10] overflow-hidden rounded-md bg-charcoal lg:aspect-[2.2]">
              {devices.map((r) =>
                [rooms[r].off, rooms[r].src].map((src, i) => {
                  if (!src) return null;
                  const visible = r === active && (i === 0 || !rooms[r].off || state[r]);
                  return (
                    <Image
                      key={src}
                      src={src}
                      alt={r === active && i === 1 ? t.roomAlt[r] : ""}
                      fill
                      sizes="(max-width: 1023px) 100vw, 62vw"
                      className={cn("object-cover transition-opacity duration-700", visible ? "opacity-100" : "opacity-0")}
                    />
                  );
                }),
              )}
              <button
                type="button"
                onClick={() => house.tap(active)}
                className="absolute end-3 bottom-3 flex h-11 items-center gap-2 rounded-sm bg-near-black/85 px-3.5 text-[0.88rem] font-semibold text-white backdrop-blur-sm transition-colors duration-200 hover:bg-near-black"
              >
                <Icon name={deviceIcons[active]} className="h-5 w-5 text-orange" />
                {t.devices[active].tile}
                <span className="text-orange">{state[active] ? t.devices[active].on : t.devices[active].off}</span>
              </button>
            </div>
            <div>
              {/* All five lie in one grid cell, so the page does not move when the room changes */}
              <div className="grid">
                {devices.map((r) => (
                  <div key={r} aria-hidden={r !== active || undefined} className={cn("col-start-1 row-start-1 transition-opacity duration-500", r === active ? "opacity-100" : "invisible opacity-0")}>
                    <h2 className="font-display text-[2rem] leading-none font-extrabold text-ink-strong lg:text-[3.6rem]">{t.devices[r].room}</h2>
                    <p className="mt-2 max-w-[44ch] text-[1rem] leading-relaxed text-ink-muted lg:mt-4 lg:text-[1.12rem]">{t.roomText[r]}</p>
                    <ul className="mt-2.5 grid gap-1.5 lg:mt-4 lg:gap-2">
                      {t.products[r].points.map((p) => (
                        <li key={p} className="flex items-center gap-2.5 text-[0.95rem] font-medium text-ink lg:text-[1.02rem]">
                          <Icon name="check" className="h-4.5 w-4.5 text-orange" strokeWidth={2.4} />
                          {p}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2.5 sm:flex lg:mt-6 lg:gap-3">
                <QuoteButton product={homeProduct} plain withArrow={false} size="lg" className="px-4! lg:px-7!">
                  {d.common.getQuote}
                </QuoteButton>
                <Button href={ask(t.products[active].name)} external variant="outline" plain whatsappIcon size="lg" className="bg-white px-4! lg:px-7!">
                  {d.contact.whatsapp}
                </Button>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Scenes */}
      <section className="pt-10 lg:pt-16">
        <Container size="wide" className="max-lg:px-3!">
          <div className="rounded-md bg-near-black px-4 py-6 text-warm-white lg:grid lg:grid-cols-[0.62fr_1fr] lg:items-center lg:gap-12 lg:px-10 lg:py-9">
            <div>
              <h2 className="font-display text-[1.8rem] leading-none font-extrabold lg:text-[2.7rem]">{t.scenesTitle}</h2>
              <p className="mt-2 text-warm-white/70 lg:text-[1.05rem]">{t.scenesLead}</p>
            </div>
            <ul className="mt-5 grid grid-cols-2 gap-2.5 lg:mt-0 lg:gap-3">
              {t.sceneList.map((s, i) => (
                <li key={s.title} className="flex gap-3 rounded-sm border border-line-dark-strong bg-charcoal p-3 max-lg:flex-col max-lg:gap-2 lg:items-center lg:p-4">
                  <Icon name={sceneIcons[i]} className="h-7 w-7 text-orange lg:h-9 lg:w-9" strokeWidth={1.5} />
                  <div>
                    <h3 className="text-[0.98rem] leading-tight font-semibold lg:text-[1.08rem]">{s.title}</h3>
                    <p className="mt-1 text-[0.84rem] leading-snug text-warm-white/65 lg:text-[0.94rem]">{s.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      {/* The five devices */}
      <section className="pt-12 lg:pt-20">
        <Container size="wide" className="max-lg:px-3!">
          <h2 className="font-display text-[2rem] leading-none font-extrabold text-ink-strong lg:text-[3.1rem]">{t.five}</h2>
          <ul className="mt-5 grid grid-cols-2 gap-3 lg:mt-8 lg:grid-cols-[1.18fr_1fr_1fr] lg:grid-rows-2 lg:gap-5">
            {products.map(({ id, src }, i) => {
              const p = t.products[id];
              const big = i === 0;
              return (
                <li key={id} className={cn("flex flex-col overflow-hidden rounded-md border border-line bg-white", big && "max-lg:col-span-2 lg:row-span-2")}>
                  <div className={cn("relative overflow-hidden bg-line", big ? "aspect-[16/9] lg:aspect-auto lg:min-h-[20rem] lg:flex-1" : "aspect-[4/3] lg:aspect-[1.4]")}>
                    <Image src={src} alt="" fill sizes={big ? "(max-width: 1023px) 100vw, 37vw" : "(max-width: 1023px) 48vw, 31vw"} className="object-cover" />
                  </div>
                  <div className={cn("flex flex-1 flex-col p-3.5 lg:p-6", big && "lg:flex-none")}>
                    <h3 className={cn("font-display text-[1.2rem] leading-[1.05] font-extrabold text-ink-strong", big ? "max-lg:text-[1.5rem] lg:text-[2.2rem]" : "lg:text-[1.65rem]")}>
                      {p.name}
                    </h3>
                    <p className="mt-1.5 text-[0.88rem] leading-snug text-ink-muted lg:text-[1rem]">{p.line}</p>
                    <ul className={cn("mt-2 grid gap-1", !big && "max-lg:hidden")}>
                      {p.points.map((x) => (
                        <li key={x} className="flex items-center gap-2 text-[0.88rem] leading-snug text-ink lg:text-[0.95rem]">
                          <Icon name="check" className="h-4 w-4 text-orange" strokeWidth={2.4} />
                          {x}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <button
                        type="button"
                        onClick={() => openQuote(homeProduct)}
                        className="-ms-1 flex min-h-11 items-center gap-1.5 px-1 text-[0.9rem] font-semibold whitespace-nowrap text-orange-hover hover:text-ink-strong lg:text-[1rem]"
                      >
                        {d.common.getQuote}
                        <span className="sr-only">: {p.name}</span>
                        <svg viewBox="0 0 16 16" aria-hidden="true" className="h-3.5 w-3.5 rtl:-scale-x-100">
                          <path d="M1 8h13M9 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.7" />
                        </svg>
                      </button>
                      <a
                        href={ask(p.name)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${d.contact.whatsapp}: ${p.name}`}
                        className="-me-2 flex h-11 w-11 items-center justify-center rounded-full text-whatsapp transition-colors hover:bg-whatsapp hover:text-white"
                      >
                        <WhatsAppIcon className="h-6 w-6" />
                      </a>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </Container>
      </section>

      {/* What has to fit, and questions */}
      <section className="py-12 lg:py-20">
        <Container size="wide" className="max-lg:px-4!">
          <h2 className="font-display text-[2rem] leading-none font-extrabold text-ink-strong lg:text-[3.1rem]">{t.how}</h2>
          <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:mt-9 lg:grid-cols-4 lg:gap-8">
            {t.steps.map((s, i) => (
              <li key={s.title} className="flex gap-4 lg:gap-5">
                <Icon name={stepIcons[i]} className="h-11 w-11 text-orange lg:h-13 lg:w-13" strokeWidth={1.5} />
                <div>
                  <h3 className="text-[1.05rem] leading-tight font-bold text-ink-strong lg:text-[1.25rem]">
                    {s.title}
                  </h3>
                  <p className="mt-1.5 leading-snug text-ink-muted lg:text-[1.05rem]">{s.body}</p>
                </div>
              </li>
            ))}
          </ul>

          <h2 className="mt-12 font-display text-[2rem] leading-none font-extrabold text-ink-strong lg:mt-20 lg:text-[3.1rem]">{t.faqTitle}</h2>
          <Faq items={t.faq} className="mt-5 border-b border-line-strong lg:mt-7" />
        </Container>
      </section>

      <section className="relative isolate overflow-hidden bg-near-black">
        <div aria-hidden="true" className="absolute inset-y-0 end-0 -z-10 w-full lg:w-1/2">
          <Image src="/media/home/living-open.webp" alt="" fill sizes="(max-width: 1023px) 100vw, 50vw" className="object-cover" />
          <div className="absolute inset-0 bg-near-black/72 lg:bg-transparent lg:bg-gradient-to-r lg:from-near-black lg:via-near-black/55 lg:to-near-black/10 lg:rtl:bg-gradient-to-l" />
        </div>
        <Container size="wide" className="py-12 max-lg:px-4! lg:py-24">
          <h2 className="font-display text-[2.4rem] leading-none font-extrabold text-warm-white lg:text-[4rem]">{t.last}</h2>
          <div className="mt-6 flex flex-wrap gap-3 lg:mt-8">
            <QuoteButton product={homeProduct} plain withArrow={false} size="lg" className="max-sm:flex-1 max-sm:px-3!">
              {d.common.getQuote}
            </QuoteButton>
            <Button href={whatsapp} external variant="outline-dark" plain whatsappIcon size="lg" className="max-sm:flex-1 max-sm:px-3!">
              {d.contact.whatsapp}
            </Button>
            <VisitButton product={homeProduct} variant="outline-dark" plain size="lg" className="max-sm:w-full" />
          </div>
          <p className="mt-6 text-[0.9rem] text-warm-white/70 lg:mt-8 lg:text-[1rem]">{t.note}</p>
        </Container>
      </section>
    </div>
  );
}
