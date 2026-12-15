"use client";

import { createContext, useContext, type ReactNode } from "react";
import { SITE } from "@/lib/content";

export type SiteInfoValue = { phone: string; phoneHref: string; email: string; serviceAreas: string[] };

const FALLBACK: SiteInfoValue = { phone: SITE.phone, phoneHref: SITE.phoneHref, email: SITE.email, serviceAreas: [...SITE.serviceAreas] };
const SiteInfoContext = createContext<SiteInfoValue>(FALLBACK);

/** Gives client components the phone, email and areas an admin set under Page Content → Site-wide. */
export function SiteInfoProvider({ value, children }: { value: SiteInfoValue; children: ReactNode }) {
  return <SiteInfoContext.Provider value={value}>{children}</SiteInfoContext.Provider>;
}

export const useSiteInfo = () => useContext(SiteInfoContext);
