import type { NextConfig } from "next";
import { etapas } from "./content/generado/etapas";
import { notas } from "./content/generado/notas";
import { fichas } from "./content/generado/proyectos";
import { puestos } from "./content/generado/puestos";
import { cardPath, chapterPath, cvPath, dossierPath, figuresPath, fitPath, labPath, LAUNCHED, minutePath, notePath, problemsPath, questionsPath, rolePath, SITE_VERSION, vcardPath, versionPath, workPath, worksPath } from "./lib/site";

type Lang = "en" | "es";

/**
 * Las páginas de dentro de la v2: su sitio en app/v2/[lang]/, su dirección en cada idioma y, si hay una por proyecto, por puesto, por nota o
 * por etapa, cuáles son. Las demás no existen.
 */
const INNER: [string, (lang: Lang) => string, ((lang: Lang) => string[])?][] = [
  ["projects", worksPath],
  ["projects/:slug", (l) => workPath(l, ":slug"), () => fichas.map((w) => w.id)],
  ["roles/:slug", (l) => rolePath(l, ":slug"), (l) => puestos.map((r) => r.slug[l])],
  ["notes/:slug", (l) => notePath(l, ":slug"), (l) => notas.map((n) => n.slug[l])],
  ["background/:slug", (l) => chapterPath(l, ":slug"), (l) => etapas.map((c) => c.slug[l])],
  ["cv", cvPath],
  ["figures", figuresPath],
  ["fit", fitPath],
  ["dossier", dossierPath],
  ["lab", labPath],
  ["minute", minutePath],
  ["questions", questionsPath],
  ["problems", problemsPath],
  ["card", cardPath],
  ["contact.vcf", vcardPath],
];
/** La dirección con sus páginas contadas. Con `npm run dev`, cualquiera: esto se lee al arrancar, y un proyecto nuevo tiene que verse sin parar. */
const known = (path: string, slugs?: string[]) => (slugs && process.env.NODE_ENV === "production" ? path.replace(":slug", `:slug(${slugs.join("|")})`) : path);

/** Lo que queda al quitarle el final a una dirección (/es/v2/notas), que no es ninguna página: a su parte de la portada. */
const PARENTS: [(lang: Lang) => string, string][] = [
  [(l) => chapterPath(l, ""), "experience"],
  [(l) => rolePath(l, ""), "projects"],
  [(l) => notePath(l, ""), "notes"],
];

/**
 * What every response asks of the browser: not to guess the type of a file, not to let another site show this one inside a frame, to tell
 * other sites only the domain a visitor comes from, and that nothing here needs the camera, the microphone or the location.
 */
const SAFE = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

/**
 * Una dirección que no es ninguna página: a la de «no existe» de la v2, en su idioma (app/v2/[lang]/[...rest]). Es una para todas, ya
 * compuesta. Va después de los archivos, porque en /v2 están también las imágenes.
 */
const LOST = [
  { source: "/v2/:rest((?!(?:en|es)(?:/|$)).+)", destination: "/v2/en/404" },
  ...(SITE_VERSION === "v2"
    ? [
        { source: "/es/:rest((?!(?:v1|paletas|opengraph-image)(?:/|$)).+)", destination: "/v2/es/404" },
        { source: "/:rest((?!(?:en|es|v1|v2|paletas|chip|api|_next|_vercel)(?:/|$)).+)", destination: "/v2/en/404" },
      ]
    : []),
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  experimental: {
    // The persistent build cache once served a stale globals.css (old styles
    // shipped). The build is quick, so production builds always start clean.
    turbopackFileSystemCacheForBuild: false,
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    formats: ["image/avif", "image/webp"],
    // Covers of external videos (profile.media): YouTube, Vimeo and Vercel Blob.
    remotePatterns: [
      { protocol: "https", hostname: "i.ytimg.com", pathname: "/vi/**" },
      { protocol: "https", hostname: "i.vimeocdn.com" },
      { protocol: "https", hostname: "**.public.blob.vercel-storage.com" },
    ],
  },
  // English lives at "/", Spanish at "/es". Internally both render app/[lang].
  // /paletas (the internal palette samples) is Spanish only.
  // The site has two complete versions with their own root layout: app/[lang] (v1) and app/v2/[lang] (v2).
  // SITE_VERSION (lib/site.ts) says which one answers at "/" and "/es"; the other one stays at its own path.
  async rewrites() {
    return {
      beforeFiles: [
        { source: versionPath("v1", "en"), destination: "/en" },
        { source: versionPath("v2", "en"), destination: "/v2/en" },
        { source: versionPath("v2", "es"), destination: "/v2/es" },
        ...INNER.flatMap(([at, path, slugs]) => (["en", "es"] as const).map((lang) => ({ source: known(path(lang), slugs?.(lang)), destination: `/v2/${lang}/${at}` }))),
        // en español, también con los nombres en inglés (/es/v2/projects), y ninguna más
        ...INNER.map(([at, , slugs]) => ({ source: `/es/v2/${known(at, slugs?.("es"))}`, destination: `/v2/es/${at}` })),
        { source: "/es/v2/:rest+", destination: "/v2/es/404" },
        ...(SITE_VERSION === "v2" ? [{ source: versionPath("v1", "es"), destination: "/es" }] : []),
        { source: "/paletas", destination: "/es/paletas" },
      ],
      afterFiles: LOST,
      fallback: [],
    };
  },
  async redirects() {
    // the front page's own path (/v1 or /v2) goes to the front page, so shared links survive a change of SITE_VERSION
    const own = (["en", "es"] as const).map((lang) => ({ source: `${lang === "es" ? "/es" : ""}/${SITE_VERSION}`, destination: versionPath(SITE_VERSION, lang), permanent: false }));
    const inner = SITE_VERSION === "v2" ? INNER.flatMap(([, path]) => [{ source: `/v2${path("en")}`, destination: path("en"), permanent: false }, { source: path("es").replace("/es/", "/es/v2/"), destination: path("es"), permanent: false }]) : [];
    // con la v2 de portada, también las direcciones de antes, las que llevan /v2
    const parents = PARENTS.flatMap(([path, id]) =>
      (["en", "es"] as const).flatMap((l) => {
        const at = path(l).replace(/\/$/, "");
        const old = l === "es" ? at.replace("/es/", "/es/v2/") : `/v2${at}`;
        return [at, ...(SITE_VERSION === "v2" ? [old] : [])].map((source) => ({ source, destination: `${versionPath("v2", l)}#${id}`, permanent: false }));
      }),
    );
    return [{ source: "/en", destination: "/", permanent: true }, ...own, ...inner, ...parents];
  },
  // Until launch, every response carries noindex (robots.ts and metadata do the same).
  // The palette samples keep it after launch too: they are internal.
  async headers() {
    const safe = { source: "/:path*", headers: SAFE };
    const noindex = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];
    // …and so does the version of the site that is not the front page.
    const other = SITE_VERSION === "v1" ? "v2" : "v1";
    if (LAUNCHED) return [safe, ...["/paletas", "/:lang/paletas", versionPath(other, "en"), versionPath(other, "es"), ...(other === "v2" ? INNER.flatMap(([, path]) => [path("en"), path("es")]) : [])].map((source) => ({ source, headers: noindex }))];
    return [safe, { source: "/:path*", headers: noindex }];
  },
};

export default nextConfig;
