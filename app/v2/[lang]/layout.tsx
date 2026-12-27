import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "../v2.css";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { profile } from "@/content/profile";
import { LOCALES } from "@/content/types";
import { v2 } from "@/content/v2";
import { hasLocale } from "@/lib/i18n";
import { robotsMeta, SITE_URL, SITE_VERSION, versionPath } from "@/lib/site";
import { sans } from "../fonts";

/**
 * Raíz de la v2, independiente de la de la v1 (app/[lang]/layout.tsx): otras fuentes, otro CSS y otro <html>.
 * Así ninguna de las dos versiones puede romper a la otra.
 */
export async function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export const viewport: Viewport = { themeColor: "#080d16", colorScheme: "dark" };

export async function generateMetadata({ params }: LayoutProps<"/v2/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  const l = hasLocale(lang) ? lang : "en";
  const title = `${profile.name}: ${profile.tagline[l]}`;
  const url = versionPath("v2", l);
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description: v2.meta.description[l],
    // mientras no sea la portada, esta versión no se indexa aunque la web esté lanzada
    robots: SITE_VERSION === "v2" ? robotsMeta : { index: false, follow: false, nocache: true },
    alternates: { canonical: url, languages: { en: versionPath("v2", "en"), es: versionPath("v2", "es"), "x-default": versionPath("v2", "en") } },
    icons: { icon: "/icon.svg" },
    openGraph: {
      type: "profile",
      url,
      title,
      description: v2.meta.description[l],
      locale: l === "en" ? "en_US" : "es_ES",
      siteName: profile.name,
      images: [{ url: `/v2/og-${l}.jpg`, width: 1200, height: 630, alt: v2.meta.ogAlt[l] }],
    },
    twitter: { card: "summary_large_image", title, description: v2.meta.description[l], images: [{ url: `/v2/og-${l}.jpg`, alt: v2.meta.ogAlt[l] }] },
  };
}

/** Antes del primer pintado: hay JS, y qué prefiere quien visita (movimiento y ratón o dedo). Mismas claves que la v1. */
const HEAD = `(function(){var d=document.documentElement;try{var m=sessionStorage.getItem('pref:motion');var r=matchMedia('(prefers-reduced-motion: reduce)').matches;
d.dataset.motion=(m==='reduce'||(m!=='full'&&r))?'reduce':'full';d.dataset.input=matchMedia('(hover: none), (pointer: coarse)').matches?'touch':'fine'}catch(e){}d.classList.add('js')})()`;

function person(lang: "en" | "es") {
  const job = profile.experience.find((e) => e.featured)!;
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    url: SITE_URL,
    email: `mailto:${profile.email}`,
    jobTitle: job.role[lang],
    worksFor: { "@type": "Organization", name: job.company },
    description: v2.meta.description[lang],
    address: { "@type": "PostalAddress", addressLocality: "Madrid", addressCountry: "ES" },
    alumniOf: { "@type": "CollegeOrUniversity", name: "Universidad Politécnica de Madrid" },
    knowsAbout: profile.stack.map((s) => s.label[lang]),
    sameAs: [profile.links.linkedin, profile.links.github],
  }).replace(/</g, "\\u003c");
}

export default async function V2Layout({ children, params }: LayoutProps<"/v2/[lang]">) {
  const { lang: asked } = await params;
  // un idioma que no existe (/v2/xx) sigue necesitando <html>: la página es la que responde «no existe»
  const lang = hasLocale(asked) ? asked : "en";
  return (
    <html lang={lang} suppressHydrationWarning className={sans.variable}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: HEAD }} />
      </head>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: person(lang) }} />
        <SmoothScroll>{children}</SmoothScroll>
        <Suspense fallback={null}>
          <Analytics />
          <SpeedInsights />
        </Suspense>
      </body>
    </html>
  );
}
