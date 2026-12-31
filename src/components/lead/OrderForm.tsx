"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useLocale } from "@/components/i18n/LanguageProvider";
import { LeadFields, LeadSubmit, Thanks } from "@/components/lead/LeadFields";
import { useLeadForm } from "@/components/lead/useLeadForm";
import { ColourDots } from "@/components/smart-film/ColourDots";
import { PayLogos } from "@/components/ui/PayLogos";
import { Segmented } from "@/components/ui/Segmented";
import { Stepper } from "@/components/ui/Stepper";
import { getDictionary } from "@/i18n";
import { estimateFilm, filmColours, formatAed, type FilmColourId } from "@/lib/smart-film";
import { whatsappLink, whatsappText } from "@/lib/whatsapp";

export type OrderStart = { colour: FilmColourId; sqm: number; installed: boolean };

/** Cash-on-delivery order for Smart Film, with the price kept in view. */
export function OrderForm({ start, onDone }: { start: OrderStart; onDone: () => void }) {
  const locale = useLocale();
  const d = getDictionary(locale);
  const t = d.lead;
  const s = d.shop;
  const page = usePathname();
  const form = useLeadForm();
  const [colour, setColour] = useState(start.colour);
  const [sqm, setSqm] = useState(start.sqm);
  const [installed, setInstalled] = useState(start.installed);
  const e = estimateFilm(sqm, installed);
  const image = filmColours.find((c) => c.id === colour)!.image;

  if (form.reference) {
    return (
      <Thanks
        reference={form.reference}
        message={t.thanksOrder}
        whatsapp={whatsappLink(
          whatsappText[locale].orderSent(form.reference, `${e.area} ${s.sqm} ${s.name} (${s.colours[colour]})`),
        )}
        onDone={onDone}
      />
    );
  }

  return (
    <form
      noValidate
      className="grid gap-2.5 [@media(max-height:650px)]:gap-2"
      onSubmit={(ev) => {
        ev.preventDefault();
        void form.submit(e.area > 0, (c) => ({
          kind: "order",
          locale,
          page,
          colour,
          sqm: e.area,
          installation: installed,
          ...c,
        }));
      }}
    >
      {/* What is being ordered, and what it costs */}
      <div className="grid gap-2.5 rounded-md bg-near-black p-3 text-warm-white [@media(max-height:650px)]:gap-2 [@media(max-height:650px)]:p-2.5">
        <div className="flex items-center gap-3">
          <span className="flex h-[4.4rem] [@media(max-height:650px)]:h-[3.2rem] w-[36%] max-w-[10rem] shrink-0 items-center justify-center rounded-sm bg-warm-white p-1.5">
            <Image src={image} alt="" width={330} height={190} className="max-h-full w-full object-contain" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[0.86rem] leading-tight font-semibold" aria-live="polite">
              {s.name}{s.comma}{s.colours[colour]}
            </p>
            <p className="mt-1 leading-none" aria-live="polite">
              <strong className="font-display text-[1.9rem] font-extrabold whitespace-nowrap text-orange tabular-nums">
                {formatAed(e.total, locale)}
              </strong>
              <span className="ms-2 text-[0.76rem] text-warm-white/65">{s.estimate}</span>
            </p>
          </div>
        </div>
        <ColourDots value={colour} onChange={setColour} tone="dark" />
      </div>

      <div className="grid gap-2 sm:grid-cols-2 sm:items-center sm:gap-3">
        <Segmented
          label={s.installLabel}
          value={installed ? "yes" : "no"}
          options={[
            { value: "yes", label: s.installed },
            { value: "no", label: s.filmOnly },
          ]}
          onChange={(v) => setInstalled(v === "yes")}
        />
        <Stepper label={s.area} value={sqm} onChange={setSqm} unit={s.sqm} />
      </div>

      <LeadFields form={form} />
      <LeadSubmit
        form={form}
        label={t.sendOrder}
        fallbackText={whatsappText[locale].estimate({
          sqm: e.area,
          colour: s.colours[colour],
          installed,
          total: formatAed(e.total, locale),
        })}
      />
      <PayLogos className="-my-1 justify-center gap-1.5 max-[374px]:flex-nowrap max-[374px]:gap-1 max-[374px]:[&>li:not(:last-child)]:px-1.5 max-[374px]:[&>li]:text-[0.72rem]" />
    </form>
  );
}
