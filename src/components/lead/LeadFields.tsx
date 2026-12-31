"use client";

import { useId, useState } from "react";
import { useLocale } from "@/components/i18n/LanguageProvider";
import type { LeadFormState } from "@/components/lead/useLeadForm";
import { Button, ButtonSubmit } from "@/components/ui/Button";
import { getDictionary } from "@/i18n";
import { cn } from "@/lib/cn";
import { whatsappLink } from "@/lib/whatsapp";

const labelCls = "text-[0.84rem] font-semibold text-ink-strong";
// 16px text: anything smaller makes an iPhone zoom into the field
const field =
  "h-11 w-full min-w-0 rounded-xs border bg-white px-3 text-[1rem] text-ink placeholder:text-ink-soft/70 focus:border-orange focus:outline-none focus-visible:outline-none";

export function FieldError({ id, tone = "light", children }: { id?: string; tone?: "light" | "dark"; children: React.ReactNode }) {
  return (
    <p
      id={id}
      role="alert"
      className={cn("flex gap-1.5 text-[0.8rem] leading-snug font-medium", tone === "dark" ? "text-warm-white" : "text-ink-strong")}
    >
      <span aria-hidden="true" className="font-bold text-orange">!</span>
      {children}
    </p>
  );
}

export function Choice({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "h-10 min-w-0 rounded-xs border px-0.5 text-[0.82rem] font-semibold whitespace-nowrap max-[400px]:text-[0.76rem] max-[400px]:tracking-tight transition-colors duration-200",
        active
          ? "border-charcoal bg-charcoal text-white"
          : "border-line-strong bg-white text-ink hover:border-charcoal",
      )}
    >
      {children}
    </button>
  );
}

/** Name, WhatsApp number and place. */
export function LeadFields({ form }: { form: LeadFormState }) {
  const t = getDictionary(useLocale()).lead;
  const uid = useId();
  const places = Object.keys(t.emirates) as (keyof typeof t.emirates)[];
  const known = (places as string[]).includes(form.emirate);
  const [other, setOther] = useState(form.emirate !== "" && !known);
  const errors = {
    name: form.tried && form.invalid.name,
    phone: form.tried && form.invalid.phone,
    emirate: form.tried && form.invalid.emirate,
  };

  return (
    <>
      <div className="grid grid-cols-2 items-start gap-x-3 gap-y-1">
        <div className="grid gap-1">
          <label htmlFor={`${uid}-name`} className={labelCls}>
            {t.name}
          </label>
          <input
            id={`${uid}-name`}
            autoComplete="name"
            maxLength={120}
            value={form.name}
            onChange={(e) => form.setName(e.target.value)}
            aria-invalid={errors.name}
            aria-describedby={errors.name ? `${uid}-name-e` : undefined}
            className={cn(field, errors.name ? "border-orange" : "border-line-strong")}
          />
          {errors.name && <FieldError id={`${uid}-name-e`}>{t.errName}</FieldError>}
        </div>
        <div className="grid gap-1">
          <label htmlFor={`${uid}-phone`} className={labelCls}>
            {t.phone}
          </label>
          <input
            id={`${uid}-phone`}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            dir="ltr"
            maxLength={24}
            placeholder={t.phonePlaceholder}
            value={form.phone}
            onChange={(e) => form.setPhone(e.target.value)}
            aria-invalid={errors.phone}
            aria-describedby={errors.phone ? `${uid}-phone-e` : undefined}
            className={cn(field, "rtl:text-right", errors.phone ? "border-orange" : "border-line-strong")}
          />
          {errors.phone && <FieldError id={`${uid}-phone-e`}>{t.errPhone}</FieldError>}
        </div>
      </div>

      <div className="grid gap-1.5">
        <p id={`${uid}-where`} className={labelCls}>
          {t.where}
        </p>
        <div role="group" aria-labelledby={`${uid}-where`} className="grid grid-cols-3 gap-1.5">
          {places.map((p) => (
            <Choice
              key={p}
              active={!other && form.emirate === p}
              onClick={() => {
                setOther(false);
                form.setEmirate(p);
              }}
            >
              {t.emirates[p]}
            </Choice>
          ))}
          <Choice
            active={other}
            onClick={() => {
              setOther(true);
              if (known) form.setEmirate("");
            }}
          >
            {t.other}
          </Choice>
        </div>
        {other && (
          <input
            aria-label={t.otherPlaceholder}
            placeholder={t.otherPlaceholder}
            maxLength={60}
            value={form.emirate}
            onChange={(e) => form.setEmirate(e.target.value)}
            className={cn(field, errors.emirate ? "border-orange" : "border-line-strong")}
          />
        )}
        {errors.emirate && <FieldError>{t.errWhere}</FieldError>}
      </div>
    </>
  );
}

export function LeadSubmit({
  form,
  label,
  fallbackText,
}: {
  form: LeadFormState;
  label: string;
  /** WhatsApp message offered when the form cannot be sent */
  fallbackText: string;
}) {
  const t = getDictionary(useLocale()).lead;
  return (
    <div className="grid gap-2">
      {form.status === "failed" && (
        <>
          <FieldError>{t.failed}</FieldError>
          <Button href={whatsappLink(fallbackText)} external variant="whatsapp" className="w-full">
            {t.failedWhatsApp}
          </Button>
        </>
      )}
      <ButtonSubmit
        type="submit"
        size="lg"
        disabled={form.status === "sending"}
        withArrow={false}
        className="w-full px-3!"
      >
        {form.status === "sending" ? t.sending : label}
      </ButtonSubmit>
    </div>
  );
}

export function Thanks({
  reference,
  message,
  whatsapp,
  onDone,
  tone = "light",
}: {
  tone?: "light" | "dark";
  reference: string;
  message: string;
  whatsapp: string;
  onDone: () => void;
}) {
  const t = getDictionary(useLocale()).lead;
  const dark = tone === "dark";
  return (
    <div role="status" className="flex flex-col items-center gap-4 py-3 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-whatsapp/15 text-whatsapp-hover">
        <svg viewBox="0 0 24 24" aria-hidden="true" className="h-7 w-7">
          <path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <div>
        <h3 className={cn("display-md", dark ? "text-warm-white" : "text-ink-strong")}>{t.thanks}</h3>
        <p className={cn("mt-2 max-w-[38ch]", dark ? "text-warm-white/75" : "text-ink-muted")}>{message}</p>
      </div>
      <p className={cn("w-full rounded-sm py-3 text-[0.88rem]", dark ? "bg-near-black text-warm-white/70" : "bg-warm-white text-ink-muted")}>
        {t.yourNumber}
        <strong dir="ltr" className="display-sm mt-1 block text-orange select-all">
          {reference}
        </strong>
      </p>
      <div className="grid w-full gap-2 sm:grid-cols-[1.6fr_1fr]">
        <Button href={whatsapp} external variant="whatsapp" size="lg" className="px-3!">
          {t.continueWhatsApp}
        </Button>
        <ButtonSubmit type="button" variant={dark ? "outline-dark" : "outline"} size="lg" withArrow={false} onClick={onDone}>
          {t.done}
        </ButtonSubmit>
      </div>
    </div>
  );
}
