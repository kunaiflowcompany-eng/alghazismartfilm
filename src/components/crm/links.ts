import type { Visit } from "@/lib/crm/types";

export const mapLink = (v: Pick<Visit, "address" | "emirate">) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(v.address || v.emirate || "Dubai")}`;
