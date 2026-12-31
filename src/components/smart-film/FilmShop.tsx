"use client";

import Image from "next/image";
import { useState } from "react";
import { useLocale } from "@/components/i18n/LanguageProvider";
import { useLead } from "@/components/lead/LeadProvider";
import { ColourDots } from "@/components/smart-film/ColourDots";
import { Button, ButtonSubmit } from "@/components/ui/Button";
import { PayLogos } from "@/components/ui/PayLogos";
import { Segmented } from "@/components/ui/Segmented";
import { Stepper } from "@/components/ui/Stepper";
import { getDictionary } from "@/i18n";
import { cn } from "@/lib/cn";
import { cleanArea, estimateFilm, filmColours, formatAed, type FilmColourId } from "@/lib/smart-film";
import { whatsappLink, whatsappText } from "@/lib/whatsapp";

/** Smart Film as a product: colours, price, live calculator, order. One screen on a phone. */
export function FilmShop({ headingLevel: H = "h2" }: { headingLevel?: "h1" | "h2" }) {
  const locale = useLocale();
  const t = getDictionary(locale).shop;
  const { openOrder } = useLead();
  const [colour, setColour] = useState<FilmColourId>("clear");
  const [installed, setInstalled] = useState(true);
  const [mode, setMode] = useState<"area" | "size">("area");
  const [area, setArea] = useState(12);
  const [width, setWidth] = useState(3);
  const [height, setHeight] = useState(2);

  const sqm = cleanArea(mode === "area" ? area : width * height);
  const e = estimateFilm(sqm, installed);

  return (
    <div className="grid gap-2.5 lg:grid-cols-2 lg:gap-5">
      {/* Product */}
      <div className="relative flex min-h-[9.5rem] items-center short:min-h-0 short:py-2.5 overflow-hidden rounded-md border border-line bg-warm-white p-4 lg:min-h-[32rem] lg:items-start lg:p-9">
        <div className="relative z-10 max-lg:w-[56%]">
          <H className="font-display text-[1.55rem] leading-none font-extrabold text-ink-strong uppercase lg:text-[3.3rem]">
            {t.name}
          </H>
          <p className="mt-1.5 leading-tight lg:mt-4" aria-live="polite">
            <span className="font-display text-[1.7rem] font-extrabold whitespace-nowrap text-orange-hover lg:text-[2.4rem]">
              {formatAed(e.rate, locale)}
            </span>
            <span className="block text-[0.84rem] font-semibold text-ink lg:text-[1rem]">
              {t.perSqm}{t.comma}{(installed ? t.installed : t.filmOnly).toLowerCase()}
            </span>
          </p>
          <div className="mt-1.5 -ms-1 lg:mt-6">
            <ColourDots value={colour} onChange={setColour} />
          </div>
          <p className="text-[0.8rem] text-ink-muted lg:mt-1 lg:text-[0.95rem]" aria-live="polite">
            <span className="font-semibold text-ink">{t.colours[colour]}</span>{t.comma}{t.samePrice}
          </p>
        </div>
        {filmColours.map((c) => (
          <Image
            key={c.id}
            src={c.image}
            alt={c.id === colour ? `${t.sheetAlt} ${t.colours[c.id]}` : ""}
            width={1100}
            height={636}
            sizes="(max-width: 1023px) 50vw, 44vw"
            className={cn(
              "absolute object-contain transition-opacity duration-500",
              "max-lg:end-[-4%] max-lg:top-1/2 max-lg:w-[47%] max-lg:-translate-y-1/2 md:max-lg:end-[3%] md:max-lg:w-[36%]",
              "lg:end-6 lg:bottom-6 lg:w-[74%]",
              c.id === colour ? "opacity-100" : "opacity-0",
            )}
          />
        ))}
      </div>

      {/* Calculator */}
      <div className="flex flex-col justify-between gap-2.5 rounded-md border border-line bg-white p-3.5 lg:gap-5 lg:p-9">
        <Segmented
          label={t.installLabel}
          value={installed ? "yes" : "no"}
          options={[
            { value: "yes", label: t.installed },
            { value: "no", label: t.filmOnly },
          ]}
          onChange={(v) => setInstalled(v === "yes")}
        />
        <Segmented
          label={t.sizeMode}
          value={mode}
          options={[
            { value: "area", label: t.totalArea },
            { value: "size", label: t.widthHeight },
          ]}
          onChange={setMode}
        />

        <div className="grid min-h-[5.75rem] content-center short:min-h-0 gap-1.5">
          {mode === "area" ? (
            <>
              <Stepper big label={t.area} value={area} onChange={setArea} unit={t.sqm} />
              <input
                type="range"
                min={1}
                max={100}
                step={1}
                aria-label={`${t.area}, ${t.sqm}`}
                value={Math.min(100, Math.max(1, area))}
                onChange={(ev) => setArea(Number(ev.target.value))}
                className="slider w-full short:hidden"
              />
            </>
          ) : (
            (
              [
                [t.width, width, setWidth],
                [t.height, height, setHeight],
              ] as const
            ).map(([label, value, set]) => (
              <div key={label} className="grid grid-cols-[4.2rem_1fr] items-center gap-2">
                <span className="text-[0.9rem] font-semibold text-ink-strong">{label}</span>
                <Stepper label={label} value={value} onChange={set} max={50} unit={t.m} />
              </div>
            ))
          )}
        </div>

        <dl className="border-t border-line pt-2.5 lg:pt-5" aria-live="polite">
          <div className="flex justify-between gap-4 text-[0.86rem] short:hidden text-ink-muted lg:text-[0.95rem]">
            <dt>
              {t.film}{t.comma}{e.area} {t.sqm}
            </dt>
            <dd className="tabular-nums">{formatAed(e.film, locale)}</dd>
          </div>
          <div className="mt-0.5 flex justify-between gap-4 short:hidden text-[0.86rem] text-ink-muted lg:mt-1.5 lg:text-[0.95rem]">
            <dt>
              {e.transformers} {e.transformers === 1 ? t.transformer : t.transformers}
            </dt>
            <dd className="tabular-nums">{formatAed(e.power, locale)}</dd>
          </div>
          <div className="mt-1.5 flex items-baseline justify-between gap-4 lg:mt-3">
            <dt className="display-sm text-ink-strong">
              {t.estimate}
              <span className="mt-1 hidden font-sans text-[0.76rem] font-normal text-ink-muted normal-case short:block">
                {e.area} {t.sqm}{t.comma}{e.transformers} {e.transformers === 1 ? t.transformer : t.transformers}
              </span>
            </dt>
            <dd className="font-display text-[1.9rem] leading-none font-extrabold whitespace-nowrap text-orange tabular-nums lg:text-[2.7rem]">
              {formatAed(e.total, locale)}
            </dd>
          </div>
        </dl>

        <div className="grid gap-2">
          <div className="grid grid-cols-2 gap-2.5">
            <ButtonSubmit
              type="button"
              size="lg"
              withArrow={false}
              className="px-2!"
              onClick={() => openOrder({ colour, sqm: e.area, installed })}
            >
              {t.orderNow}
            </ButtonSubmit>
            <Button
              href={whatsappLink(
                whatsappText[locale].estimate({
                  sqm: e.area,
                  colour: t.colours[colour],
                  installed,
                  total: formatAed(e.total, locale),
                }),
              )}
              external
              variant="whatsapp"
              size="lg"
              className="px-2! whitespace-nowrap max-[400px]:tracking-[0.06em]!"
            >
              {t.sendEstimate}
            </Button>
          </div>
          <PayLogos className="justify-center gap-1.5 pt-0.5" />
          <p className="text-center text-[0.8rem] leading-snug text-ink-muted max-lg:sr-only">{t.note}</p>
        </div>
      </div>
    </div>
  );
}
