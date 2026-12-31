"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { useLocale } from "@/components/i18n/LanguageProvider";
import { BookingForm } from "@/components/lead/BookingForm";
import { OrderForm, type OrderStart } from "@/components/lead/OrderForm";
import { QuoteRequestForm } from "@/components/lead/QuoteRequestForm";
import { Popup } from "@/components/ui/Popup";
import { getDictionary } from "@/i18n";
import type { Car, Shade } from "@/lib/tint";

type QuoteStart = { product?: string; visit?: boolean };
type BookingStart = { car?: Car; shade?: Shade };

type Lead = {
  /** Opens the quote card. `product` is the English product name. */
  openQuote: (product?: string, options?: { visit?: boolean }) => void;
  openOrder: (start: OrderStart) => void;
  /** Car tint booking */
  openBooking: (start?: BookingStart) => void;
};

const LeadContext = createContext<Lead | null>(null);

export function useLead(): Lead {
  const ctx = useContext(LeadContext);
  if (!ctx) throw new Error("useLead must be used inside LeadProvider");
  return ctx;
}

/** Holds the cards that can open on top of any page: quote or site visit, order, car tint booking. */
export function LeadProvider({ children }: { children: React.ReactNode }) {
  const d = getDictionary(useLocale());
  const t = d.lead;
  const [quote, setQuote] = useState<QuoteStart | null>(null);
  const [order, setOrder] = useState<OrderStart | null>(null);
  const [booking, setBooking] = useState<BookingStart | null>(null);

  const openQuote = useCallback<Lead["openQuote"]>((product, options) => setQuote({ product, visit: options?.visit }), []);
  const openOrder = useCallback((start: OrderStart) => setOrder(start), []);
  const openBooking = useCallback((start?: BookingStart) => setBooking(start ?? {}), []);
  const value = useMemo(() => ({ openQuote, openOrder, openBooking }), [openQuote, openOrder, openBooking]);
  const visit = quote?.visit === true;

  return (
    <LeadContext.Provider value={value}>
      {children}
      <Popup
        open={quote !== null}
        onClose={() => setQuote(null)}
        title={visit ? t.visitTitle : t.quoteTitle}
        subtitle={visit ? t.visitSub : t.quoteSub}
      >
        <QuoteRequestForm product={quote?.product} visit={visit} onDone={() => setQuote(null)} />
      </Popup>
      <Popup open={order !== null} onClose={() => setOrder(null)} title={t.orderTitle} subtitle={t.orderSub}>
        {order && <OrderForm start={order} onDone={() => setOrder(null)} />}
      </Popup>
      <Popup open={booking !== null} onClose={() => setBooking(null)} title={d.tint.bookTitle} subtitle={d.tint.bookBody} dark>
        {booking && <BookingForm car={booking.car} shade={booking.shade} onDone={() => setBooking(null)} />}
      </Popup>
    </LeadContext.Provider>
  );
}
