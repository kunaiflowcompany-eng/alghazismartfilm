"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "@/components/i18n/LanguageProvider";
import { QuoteButton } from "@/components/lead/QuoteButton";
import { ShadeCar } from "@/components/tint/ShadeCar";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/SectionHeading";
import { getDictionary } from "@/i18n";
import { cn } from "@/lib/cn";
import { shades, tintProduct, type Shade } from "@/lib/tint";
import { whatsappLink, whatsappText } from "@/lib/whatsapp";

/** Car tint on Home: the windows change by themselves until a shade is pressed. */
export function CarTintSection() {
  const locale = useLocale();
  const d = getDictionary(locale);
  const t = d.tint;
  const [shade, setShade] = useState<Shade>(70);
  const [auto, setAuto] = useState(true);
  const [near, setNear] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!auto || !near || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setShade((s) => shades[(shades.indexOf(s) + 1) % shades.length]), 1900);
    return () => window.clearInterval(id);
  }, [auto, near]);

  const buttons = (
    <>
      <Button href="/car-tint#shade" variant="garage" plain size="lg" className="col-span-2">
        {t.homeButton}
      </Button>
      <QuoteButton product={tintProduct} variant="outline-dark" plain withArrow={false} size="lg" className="px-3!">
        {d.common.getQuote}
      </QuoteButton>
      <Button href={whatsappLink(whatsappText[locale].tint({ car: "", shade: "" }))} external variant="whatsapp" plain size="lg" className="px-3!">
        {d.contact.whatsapp}
      </Button>
    </>
  );

  return (
    <section className="overflow-hidden bg-near-black text-warm-white">
      <Container size="wide" className="py-10 lg:py-20">
        <div className="grid items-center gap-6 lg:grid-cols-[1fr_1.5fr] lg:gap-14">
          <div>
            <Eyebrow>{t.homeEyebrow}</Eyebrow>
            <h2 className="display-lg garage mt-4">
              {t.homeBefore}
              <span className="text-orange">{t.homeAccent}</span>
            </h2>
            <p className="mt-3 max-w-[44ch] text-warm-white/75 lg:mt-5 lg:text-[1.1rem]">{t.homeBody}</p>
            <div className="mt-7 hidden max-w-[27rem] grid-cols-2 gap-3 lg:grid">
              {buttons}
            </div>
          </div>

          <div ref={box}>
            <ShadeCar
              car="suv"
              shade={shade}
              both={false}
              alt={`${t.suv} ${t.carAlt}`}
              sizes="(max-width: 1023px) 100vw, 58vw"
              className="aspect-video rounded-md max-lg:-mx-5 max-lg:rounded-none max-lg:sm:-mx-8"
            />
            <div role="group" aria-label={t.shade} className="mt-3 grid grid-cols-5 gap-2 lg:mt-4 lg:gap-3">
              {shades.map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={s === shade}
                  onClick={() => {
                    setAuto(false);
                    setShade(s);
                  }}
                  className={cn(
                    "h-11 rounded-sm border font-display text-[1.15rem] font-extrabold tabular-nums transition-colors duration-300 lg:h-13 lg:text-[1.4rem]",
                    s === shade ? "border-orange text-orange" : "border-line-dark-strong text-warm-white hover:border-warm-white/60",
                  )}
                >
                  {s}%
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 lg:hidden">
            {buttons}
          </div>
        </div>
      </Container>
    </section>
  );
}
