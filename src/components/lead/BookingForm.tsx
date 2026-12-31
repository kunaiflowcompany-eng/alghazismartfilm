"use client";

import { usePathname } from "next/navigation";
import { useId, useState } from "react";
import { useLocale } from "@/components/i18n/LanguageProvider";
import { FieldError, Thanks } from "@/components/lead/LeadFields";
import { BookLabel } from "@/components/lead/QuoteButton";
import { useLeadForm } from "@/components/lead/useLeadForm";
import { Button, ButtonSubmit } from "@/components/ui/Button";
import { Icon, type IconName } from "@/components/ui/Icon";
import { PayLater } from "@/components/ui/PayLogos";
import { getDictionary } from "@/i18n";
import { cn } from "@/lib/cn";
import { cars, shades, tintProduct, UAE_LIMIT, type Car, type Shade } from "@/lib/tint";
import { whatsappLink, whatsappText } from "@/lib/whatsapp";

const box =
  "h-12 w-full min-w-0 appearance-none rounded-sm border bg-near-black ps-11 text-[1rem] text-warm-white placeholder:text-warm-white/45 focus:border-orange focus:outline-none focus-visible:outline-none";

function Field({ label, icon, id, error, select, children }: { label: string; icon: IconName; id: string; error?: string | false; select?: boolean; children: React.ReactNode }) {
  return (
    <div className="grid content-start gap-1.5">
      <label htmlFor={id} className="text-[0.86rem] font-semibold text-warm-white">
        {label}
      </label>
      <div className="relative">
        <Icon name={icon} className={cn(!select && "max-sm:hidden", "pointer-events-none absolute start-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-orange")} />
        {children}
        {select && (
          <svg viewBox="0 0 16 16" aria-hidden="true" className="pointer-events-none absolute end-4 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-warm-white/70">
            <path d="m3 6 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.8" />
          </svg>
        )}
      </div>
      {error && <FieldError id={`${id}-e`} tone="dark">{error}</FieldError>}
    </div>
  );
}

/** Car tint booking: four answers, our team calls back. On the page and in its own card. */
export function BookingForm({
  car: startCar,
  shade: startShade,
  onDone,
  wide = false,
}: {
  car?: Car;
  shade?: Shade;
  onDone?: () => void;
  wide?: boolean;
}) {
  const locale = useLocale();
  const d = getDictionary(locale);
  const t = d.tint;
  const uid = useId();
  const page = usePathname();
  const form = useLeadForm({ name: false });
  // What was chosen on the page counts until something is picked here
  const [carPick, setCar] = useState<Car | null>(null);
  const [shadePick, setShade] = useState<Shade | null>(null);
  const car: Car | "" = carPick ?? startCar ?? "";
  const shade: Shade | "" = shadePick ?? startShade ?? "";
  const areas = { ...d.lead.emirates, ...t.moreAreas };
  const known = form.emirate in areas;
  const carLabel = car ? t[car] : "";
  const text = whatsappText[locale].tint({
    car: carLabel,
    shade: shade ? `${shade}%` : "",
    area: known ? areas[form.emirate as keyof typeof areas] : "",
  });

  if (form.reference) {
    return (
      <Thanks
        tone="dark"
        reference={form.reference}
        message={t.thanks}
        whatsapp={whatsappLink(whatsappText[locale].quoteSent(form.reference, tintProduct))}
        onDone={onDone ?? form.reset}
      />
    );
  }

  const border = (bad: boolean) => (bad ? "border-orange" : "border-line-dark-strong");
  const badCar = form.tried && !car;
  const badShade = form.tried && !shade;
  const badArea = form.tried && !known;
  const badPhone = form.tried && form.invalid.phone;

  return (
    <form
      noValidate
      className="grid gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        void form.submit(car !== "" && shade !== "" && known, (c) => ({
          kind: "booking",
          locale,
          page,
          car: car as Car,
          shade: shade as Shade,
          phone: c.phone,
          emirate: c.emirate,
        }));
      }}
    >
      <div className={cn("grid grid-cols-2 gap-3", wide && "lg:gap-5")}>
        <Field label={t.carType} icon={car === "sedan" ? "sedan" : "suv"} id={`${uid}-car`} error={badCar && t.errCar} select>
          <select
            id={`${uid}-car`}
            value={car}
            onChange={(e) => setCar(e.target.value as Car)}
            aria-invalid={badCar}
            className={cn(box, "truncate pe-9", border(badCar), !car && "text-warm-white/60")}
          >
            <option value="" disabled>{t.selectCar}</option>
            {cars.map((c) => (
              <option key={c} value={c}>{t[c]}</option>
            ))}
          </select>
        </Field>
        <Field label={t.shade} icon="shade" id={`${uid}-shade`} error={badShade && t.errShade} select>
          <select
            id={`${uid}-shade`}
            value={shade}
            onChange={(e) => setShade(Number(e.target.value) as Shade)}
            aria-invalid={badShade}
            className={cn(box, "truncate pe-9", border(badShade), !shade && "text-warm-white/60")}
          >
            <option value="" disabled>{t.selectShade}</option>
            {shades.map((s) => (
              <option key={s} value={s}>{s}%</option>
            ))}
          </select>
        </Field>
        <Field label={t.area} icon="pin" id={`${uid}-area`} error={badArea && d.lead.errWhere} select>
          <select
            id={`${uid}-area`}
            value={known ? form.emirate : ""}
            onChange={(e) => form.setEmirate(e.target.value)}
            aria-invalid={badArea}
            className={cn(box, "truncate pe-9", border(badArea), !known && "text-warm-white/60")}
          >
            <option value="" disabled>{t.selectArea}</option>
            {(Object.keys(areas) as (keyof typeof areas)[]).map((a) => (
              <option key={a} value={a}>{areas[a]}</option>
            ))}
          </select>
        </Field>
        <Field label={t.phone} icon="phone" id={`${uid}-phone`} error={badPhone && d.lead.errPhone}>
          <input
            id={`${uid}-phone`}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            dir="ltr"
            maxLength={24}
            placeholder={d.lead.phonePlaceholder}
            value={form.phone}
            onChange={(e) => form.setPhone(e.target.value)}
            aria-invalid={badPhone}
            className={cn(box, "pe-3 max-sm:ps-3 rtl:ps-3 rtl:pe-3 rtl:text-right sm:rtl:pe-11", border(badPhone))}
          />
        </Field>
      </div>

      {shade !== "" && shade < UAE_LIMIT && (
        <p className="flex gap-2.5 rounded-sm border border-line-dark bg-near-black px-3.5 py-2.5 text-[0.84rem] leading-snug text-warm-white/80">
          <span aria-hidden="true" className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#e5483f]" />
          {d.lead.darkNote}
        </p>
      )}
      {form.status === "failed" && <FieldError tone="dark">{d.lead.failed}</FieldError>}

      <div className={cn("grid grid-cols-2 gap-3", wide && "lg:gap-5")}>
        <ButtonSubmit type="submit" variant="garage" plain size="lg" withArrow={false} disabled={form.status === "sending"} className="px-3!">
          <Icon name="calendar" className="h-5 w-5" />
          {form.status === "sending" ? d.lead.sending : <BookLabel />}
        </ButtonSubmit>
        <Button href={whatsappLink(text)} external variant="outline-dark" plain size="lg" whatsappIcon className="px-3!">
          {d.contact.whatsapp}
        </Button>
      </div>
      <PayLater tone="dark" />
    </form>
  );
}
