import type { NextConfig } from "next";
import { cardPath, chapterPath, cvPath, dossierPath, figuresPath, fitPath, labPath, LAUNCHED, minutePath, notePath, problemsPath, questionsPath, rolePath, SITE_VERSION, vcardPath, versionPath, workPath, worksPath } from "./lib/site";

/** Las páginas de dentro de la v2: su sitio en app/v2/[lang]/ y su dirección en cada idioma. */
const INNER: [string, (lang: "en" | "es") => string][] = [
  ["projects", worksPath],
  ["projects/:slug", (l) => workPath(l, ":slug")],
  ["roles/:slug", (l) => rolePath(l, ":slug")],
  ["notes/:slug", (l) => notePath(l, ":slug")],
  ["background/:slug", (l) => chapterPath(l, ":slug")],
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

/** Lo que queda al quitarle el final a una dirección (/es/v2/notas), que no es ninguna página: a su parte de la portada. */
const PARENTS: [(lang: "en" | "es") => string, string][] = [
  [(l) => chapterPath(l, ""), "experience"],
  [(l) => rolePath(l, ""), "projects"],
  [(l) => notePath(l, ""), "notes"],
];

/**
 * Una dirección que no es ninguna página: a la de «no existe» de la v2, en su idioma. Va después de los archivos, porque en /v2
 * están también las imágenes.
 */
const LOST = [
  { source: "/v2/:rest((?!(?:en|es)(?:/|$)).+)", destination: "/v2/en/:rest" },
  ...(SITE_VERSION === "v2"
    ? [
        { source: "/es/:rest((?!(?:v1|paletas|opengraph-image)(?:/|$)).+)", destination: "/v2/es/:rest" },
        { source: "/:rest((?!(?:en|es|v1|v2|paletas|chip|api|_next|_vercel)(?:/|$)).+)", destination: "/v2/en/:rest" },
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
        ...INNER.flatMap(([at, path]) => (["en", "es"] as const).map((lang) => ({ source: path(lang), destination: `/v2/${lang}/${at}` }))),
        { source: "/es/v2/:rest+", destination: "/v2/es/:rest+" },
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
    const noindex = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];
    // …and so does the version of the site that is not the front page.
    const other = SITE_VERSION === "v1" ? "v2" : "v1";
    if (LAUNCHED) return ["/paletas", "/:lang/paletas", versionPath(other, "en"), versionPath(other, "es"), ...(other === "v2" ? INNER.flatMap(([, path]) => [path("en"), path("es")]) : [])].map((source) => ({ source, headers: noindex }));
    return [{ source: "/:path*", headers: noindex }];
  },
};

export default nextConfig;
