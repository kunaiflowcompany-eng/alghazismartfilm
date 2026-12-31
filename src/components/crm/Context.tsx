"use client";

import { createContext, useContext } from "react";
import type { Template } from "@/lib/crm/types";

export type Crm = { example: boolean; boss: boolean; templates: Template[]; vat: number | null; ai: boolean; whatsapp: boolean };
const Ctx = createContext<Crm>({ example: false, boss: false, templates: [], vat: null, ai: false, whatsapp: false });
export const useCrm = () => useContext(Ctx);
export function CrmProvider({ value, children }: { value: Crm; children: React.ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
