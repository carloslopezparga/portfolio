import type { NextConfig } from "next";
import { LAUNCHED } from "./lib/site";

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
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/", destination: "/en" },
        { source: "/paletas", destination: "/es/paletas" },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  async redirects() {
    return [{ source: "/en", destination: "/", permanent: true }];
  },
  // Until launch, every response carries noindex (robots.ts and metadata do the same).
  // The palette samples keep it after launch too: they are internal.
  async headers() {
    const noindex = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];
    if (LAUNCHED) return ["/paletas", "/:lang/paletas"].map((source) => ({ source, headers: noindex }));
    return [{ source: "/:path*", headers: noindex }];
  },
};

export default nextConfig;
