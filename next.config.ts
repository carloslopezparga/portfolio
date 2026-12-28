import type { NextConfig } from "next";
import { LAUNCHED, rolePath, SITE_VERSION, versionPath, workPath } from "./lib/site";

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
        { source: workPath("en", ":id"), destination: "/v2/en/projects/:id" },
        { source: workPath("es", ":id"), destination: "/v2/es/projects/:id" },
        { source: rolePath("en", ":role"), destination: "/v2/en/roles/:role" },
        { source: rolePath("es", ":role"), destination: "/v2/es/roles/:role" },
        { source: "/es/v2/:rest+", destination: "/v2/es/:rest+" },
        ...(SITE_VERSION === "v2" ? [{ source: versionPath("v1", "es"), destination: "/es" }] : []),
        { source: "/paletas", destination: "/es/paletas" },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  async redirects() {
    // the front page's own path (/v1 or /v2) goes to the front page, so shared links survive a change of SITE_VERSION
    const own = (["en", "es"] as const).map((lang) => ({ source: `${lang === "es" ? "/es" : ""}/${SITE_VERSION}`, destination: versionPath(SITE_VERSION, lang), permanent: false }));
    const inner =
      SITE_VERSION === "v2"
        ? [
            { source: "/v2/projects/:id", destination: workPath("en", ":id"), permanent: false },
            { source: "/es/v2/proyectos/:id", destination: workPath("es", ":id"), permanent: false },
            { source: "/v2/for/:role", destination: rolePath("en", ":role"), permanent: false },
            { source: "/es/v2/para/:role", destination: rolePath("es", ":role"), permanent: false },
          ]
        : [];
    return [{ source: "/en", destination: "/", permanent: true }, ...own, ...inner];
  },
  // Until launch, every response carries noindex (robots.ts and metadata do the same).
  // The palette samples keep it after launch too: they are internal.
  async headers() {
    const noindex = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];
    // …and so does the version of the site that is not the front page.
    const other = SITE_VERSION === "v1" ? "v2" : "v1";
    if (LAUNCHED) return ["/paletas", "/:lang/paletas", versionPath(other, "en"), versionPath(other, "es"), ...(other === "v2" ? [workPath("en", ":id"), workPath("es", ":id"), rolePath("en", ":role"), rolePath("es", ":role")] : [])].map((source) => ({ source, headers: noindex }));
    return [{ source: "/:path*", headers: noindex }];
  },
};

export default nextConfig;
