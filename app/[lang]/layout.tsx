import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "../globals.css";
import { Providers } from "@/components/providers/Providers";
import { profile } from "@/content/profile";
import { LOCALES } from "@/content/types";
import { chakra, plexMono, plexSans } from "@/lib/fonts";
import { headScript } from "@/lib/head-script";
import { hasLocale } from "@/lib/i18n";
import { DEFAULT_THEME, paletteCss, sitePalette, themeColors } from "@/lib/paletas";
import { robotsMeta, SITE_URL } from "@/lib/site";

export async function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export const viewport: Viewport = {
  // the browser bar takes the page's background; a palette applied in lib/paletas.ts brings its own
  themeColor: sitePalette
    ? themeColors(sitePalette)
    : [
        { media: "(prefers-color-scheme: dark)", color: "#070B12" },
        { media: "(prefers-color-scheme: light)", color: "#ffffff" },
      ],
  colorScheme: "light dark",
};

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  const l = hasLocale(lang) ? lang : "en";
  const title = `${profile.name} — ${profile.tagline[l]}`;
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description: profile.summary[l],
    robots: robotsMeta,
    alternates: {
      canonical: l === "en" ? "/" : "/es",
      languages: { en: "/", es: "/es", "x-default": "/" },
    },
    openGraph: {
      type: "profile",
      url: l === "en" ? "/" : "/es",
      title,
      description: profile.summary[l],
      locale: l === "en" ? "en_US" : "es_ES",
      siteName: profile.name,
    },
  };
}

function personJsonLd(lang: "en" | "es") {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    url: SITE_URL,
    email: `mailto:${profile.email}`,
    jobTitle: profile.experience.find((e) => e.featured)!.role[lang],
    worksFor: { "@type": "Organization", name: profile.experience.find((e) => e.featured)!.company },
    description: profile.summary[lang],
    address: { "@type": "PostalAddress", addressLocality: "Madrid", addressCountry: "ES" },
    alumniOf: { "@type": "CollegeOrUniversity", name: "Universidad Politécnica de Madrid" },
    sameAs: [profile.links.linkedin, profile.links.github],
  }).replace(/</g, "\\u003c");
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return (
    <html lang={lang} data-theme={DEFAULT_THEME} suppressHydrationWarning className={`${chakra.variable} ${plexSans.variable} ${plexMono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: headScript }} />
        {/* the palette chosen in lib/paletas.ts (SITE_PALETTE); none until one is chosen, and the page is today's */}
        {sitePalette ? <style dangerouslySetInnerHTML={{ __html: paletteCss(sitePalette) }} /> : null}
      </head>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: personJsonLd(lang) }} />
        <Providers>{children}</Providers>
        {/* Vercel Web Analytics and Speed Insights: no keys; they read the route, so they wait in Suspense (Cache Components) */}
        <Suspense fallback={null}>
          <Analytics />
          <SpeedInsights />
        </Suspense>
      </body>
    </html>
  );
}
