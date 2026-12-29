/**
 * Flip to `true` on launch day: removes noindex (robots.txt, meta tags and
 * X-Robots-Tag header) and publishes the sitemap.
 */
export const LAUNCHED = false;

/**
 * Qué portfolio sale en la portada:
 * - "v1": el de siempre (partículas) en `/` y `/es`; la v2 se ve en `/v2` y `/es/v2`.
 * - "v2": la versión ejecutiva (hilos de colores sobre negro) en `/` y `/es`; el de siempre queda en `/v1` y `/es/v1`.
 * Cambiar de una a otra, en los dos sentidos, es cambiar esta palabra. No se borra ni se mueve nada (docs/v2/VOLVER-ATRAS.md).
 */
export const SITE_VERSION: "v1" | "v2" = "v1";

/** Ruta pública de cada versión en cada idioma, según cuál sea la portada. */
export function versionPath(version: "v1" | "v2", lang: "en" | "es"): string {
  const base = lang === "en" ? "" : "/es";
  return version === SITE_VERSION ? base || "/" : `${base}/${version}`;
}

/** Una página de dentro de la v2: /v2/<en>/<slug> en inglés y /es/v2/<es>/<slug> en español (sin «v2» cuando es la portada). */
const inner = (en: string, es: string) => (lang: "en" | "es", slug: string) => {
  const base = versionPath("v2", lang);
  return `${base === "/" ? "" : base}/${lang === "en" ? en : es}/${slug}`;
};
/** Un proyecto (content/projects) */
export const workPath = inner("projects", "proyectos");
/** Un tipo de puesto (contenido/puestos) */
export const rolePath = inner("for", "para");
/** Una nota (contenido/notas) */
export const notePath = inner("notes", "notas");
/** Una etapa: PropHero, la ETSII (content/chapters.ts) */
export const chapterPath = inner("background", "trayectoria");
/** Las páginas sueltas: una dirección por idioma */
const single = (en: string, es: string) => (lang: "en" | "es") => `${versionPath("v2", lang) === "/" ? "" : versionPath("v2", lang)}/${lang === "en" ? en : es}`;
/** Todos los proyectos. Con ?tema=<filtro> o ?con=<palabra>, ya filtrados. */
export const worksPath = single("projects", "proyectos");
/** El CV en una página */
export const cvPath = single("cv", "cv");
/** Todas las cifras, con su fuente */
export const figuresPath = single("figures", "cifras");
/** ¿Encajo en tu oferta? */
export const fitPath = single("fit", "encaje");
/** Los proyectos en un PDF. Con ?puesto=<id> o ?fichas=<id>.<id>, ya elegidos. */
export const dossierPath = single("dossier", "dossier");
/** Todas las piezas interactivas. Con ?pieza=<id>, una de ellas. */
export const labPath = single("try", "probar");
/** Quién es, en unas pocas escenas que pasan solas (contenido/minuto.md) */
export const minutePath = single("minute", "minuto");
/** Las preguntas de una entrevista (contenido/preguntas.md). Cada una, en #<id>. */
export const questionsPath = single("questions", "preguntas");
/** Los proyectos, por el problema que resuelven (content/problems.ts). Con ?tengo=<id>.<id>, ya marcados. */
export const problemsPath = single("problems", "problemas");
/** La tarjeta, y el contacto que se guarda en la agenda */
export const cardPath = single("card", "tarjeta");
export const vcardPath = single("contact.vcf", "contacto.vcf");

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
