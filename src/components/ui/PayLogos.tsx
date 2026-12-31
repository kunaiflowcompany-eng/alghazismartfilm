"use client";

import Image from "next/image";
import { useLocale } from "@/components/i18n/LanguageProvider";
import { Icon } from "@/components/ui/Icon";
import { getDictionary } from "@/i18n";
import { cn } from "@/lib/cn";

/** Tabby and Tamara under a send button: every service and product can be paid in instalments. */
export function PayLater({ tone, className }: { tone?: "light" | "dark"; className?: string }) {
  const t = getDictionary(useLocale()).common;
  return (
    <div className={cn("flex items-center justify-center gap-x-3 gap-y-1.5 max-[340px]:flex-wrap", className)}>
      <span className={cn("text-[0.78rem] leading-tight font-semibold sm:text-[0.84rem]", tone === "dark" ? "text-warm-white/80" : "text-ink")}>{t.payLater}</span>
      <PayLogos tone={tone} cash={false} className="shrink-0 flex-nowrap" />
    </div>
  );
}

/** Cash on delivery, Tabby and Tamara. Shown in the calculator, the order card and the footer. */
export function PayLogos({ tone = "light", cash = true, className }: { tone?: "light" | "dark"; cash?: boolean; className?: string }) {
  const t = getDictionary(useLocale()).common;
  return (
    <ul className={cn("flex flex-wrap items-center gap-2", className)}>
      {cash && (
        <li
          className={cn(
            "flex h-8 items-center gap-1.5 rounded-sm border px-2.5 text-[0.78rem] font-semibold whitespace-nowrap",
            tone === "dark" ? "border-line-dark text-warm-white" : "border-line text-ink",
          )}
        >
          <Icon name="cash" className="h-4 w-4 text-orange" />
          {t.cashOnDelivery}
        </li>
      )}
      <li className={cn("flex h-8 items-center rounded-sm bg-white px-2.5", tone === "light" && "border border-line")}>
        <Image src="/media/pay/tabby.svg" alt="Tabby" width={75} height={32} className="h-[18px] w-auto" unoptimized />
      </li>
      <li className="flex h-8 items-center">
        <Image src="/media/pay/tamara.webp" alt="Tamara" width={291} height={96} className="h-[28px] w-auto" />
      </li>
    </ul>
  );
}
