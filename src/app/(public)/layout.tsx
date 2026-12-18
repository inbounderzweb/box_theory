import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";

import { SITE } from "@/lib/content";

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SiteInfoProvider } from "@/components/common/site-info";
import { AosInit } from "@/components/common/AosInit";
import { PageTracker } from "@/components/common/PageTracker";
import { getSiteInfo } from "@/services/site-content.service";

import "./globals.css";

/** The one brand typeface, used for every piece of text on the public site: headings, body, buttons and forms. */
// Self-hosted (variable, Latin subset): next/font/google kept failing under Turbopack when Google
// served "/l/font?kit=…" URLs, so the site no longer depends on fetching fonts at build time.
const archivo = localFont({
  src: "./fonts/archivo-latin-variable.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  variable: "--font-archivo",
});

export const metadata: Metadata = {
  title: {
    default: `${SITE.name} — ${SITE.tagline}`,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
  keywords: [
    "packaging consultancy",
    "packaging sourcing",
    "packaging design and development",
    "manufacturing coordination",
    "B2B packaging solutions",
    "custom corrugated boxes",
    "rigid box manufacturing",
    "packaging India",
  ],
  authors: [{ name: SITE.name }],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE.url,
    siteName: SITE.name,
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description,
    images: [
      {
        url: "/images/hero-packaging.svg",
        width: 1600,
        height: 900,
        alt: SITE.tagline,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description,
    images: ["/images/hero-packaging.svg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  // No explicit `icons` override — Next.js picks up the generated icon from
  // src/app/icon.tsx (and favicon.ico) via file convention.
};

export const viewport: Viewport = {
  themeColor: "#4a3831",
  width: "device-width",
  initialScale: 1,
};

// Fonts, the public-only stylesheet (./globals.css, not loaded on admin
// routes), and the marketing header/footer live here instead of the shared
// root layout, so admin pages never inherit this site's fonts, tokens, or
// chrome. See src/app/layout.tsx for why the split works.
export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const site = await getSiteInfo();
  return (
    <SiteInfoProvider value={site}>
    <div
      className={`${archivo.variable} min-h-screen font-sans antialiased`}
      style={{
        background: "#ffffff",
      }}
    >
      <AosInit />
      <PageTracker />
      <Header />
      <main id="main">{children}</main>
      <Footer site={site} />
    </div>
    </SiteInfoProvider>
  );
}
