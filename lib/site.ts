/**
 * Flip to `true` on launch day: removes noindex (robots.txt, meta tags and
 * X-Robots-Tag header) and publishes the sitemap.
 */
export const LAUNCHED = false;

/**
 * Qué portfolio sale en la portada:
 * - "v1": el de siempre (partículas) en `/` y `/es`; la v2 se ve en `/v2` y `/es/v2`.
 * - "v2": la versión ejecutiva (acero sobre azul noche) en `/` y `/es`; el de siempre queda en `/v1` y `/es/v1`.
 * Cambiar de una a otra, en los dos sentidos, es cambiar esta palabra. No se borra ni se mueve nada (docs/v2/VOLVER-ATRAS.md).
 */
export const SITE_VERSION: "v1" | "v2" = "v1";

/** Ruta pública de cada versión en cada idioma, según cuál sea la portada. */
export function versionPath(version: "v1" | "v2", lang: "en" | "es"): string {
  const base = lang === "en" ? "" : "/es";
  return version === SITE_VERSION ? base || "/" : `${base}/${version}`;
}

/** La página de un proyecto de la v2: /v2/projects/<id> en inglés y /es/v2/proyectos/<id> en español (sin «v2» cuando es la portada). */
export function workPath(lang: "en" | "es", id: string): string {
  const base = versionPath("v2", lang);
  return `${base === "/" ? "" : base}/${lang === "en" ? "projects" : "proyectos"}/${id}`;
}

/** La página para un tipo de puesto (content/roles.ts): /v2/for/<slug> en inglés y /es/v2/para/<slug> en español. */
export function rolePath(lang: "en" | "es", slug: string): string {
  const base = versionPath("v2", lang);
  return `${base === "/" ? "" : base}/${lang === "en" ? "for" : "para"}/${slug}`;
}

/** Carlos's own CV (English only), uploaded to public/cv/. Every CV button and the agent's download_cv point here. */
export const CV_URL = "/cv/CV_Carlos_Lopez_Parga.pdf";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const robotsMeta = LAUNCHED
  ? { index: true, follow: true }
  : { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } };
