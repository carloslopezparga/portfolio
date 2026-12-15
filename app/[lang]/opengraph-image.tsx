import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { profile } from "@/content/profile";
import { LOCALES } from "@/content/types";
import { buildCloud, CLOUD_SIZE, coreTint, project, projectedSize } from "@/lib/chip-cloud";
import { hasLocale } from "@/lib/i18n";
import { sitePalette } from "@/lib/paletas";

const size = { width: 1200, height: 630 };

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

/** One card per language, so its alt text (og:image:alt, twitter:image:alt) is in the page's language too. */
export function generateImageMetadata({ params }: { params: { lang: string } }) {
  const lang = hasLocale(params.lang) ? params.lang : "en";
  return [{ id: "card", alt: `${profile.name} — ${profile.tagline[lang]}`, size, contentType: "image/png" }];
}

/** The GitHub profile's dark identity (app/globals.css): background, ink, secondary ink, cyan, orange and the status green; or the dark theme of a palette applied in lib/paletas.ts. */
const D = sitePalette?.dark;
const BG = D?.bg ?? "#070b12";
const INK = D?.fg ?? "#e8eef4";
const GREY = D?.muted ?? "#a7b4c2";
const LINE = D?.line ?? "#1b2735";
const CYAN = D?.roles.cyan[1] ?? "#3fd0e0";
const ORANGE = D?.roles.orange[0] ?? "#ff6a2b";
const GREEN = D?.states.success[0] ?? "#3fb950";
/** a space in the name (Chakra Petch 700 at 76 px, with its letter-spacing), between words laid out one by one */
const NAME_SPACE = 17;
/** side of the box the chip's canvas maps to (the chip itself sits in its middle) */
const BOX = 560;

// the site's faces (WOFF2 on the page; WOFF here, which the card renderer reads)
const font = (file: string) => readFile(join(process.cwd(), "assets/og", file));
const [chakra600, chakra700, plex400, plex500] = await Promise.all(
  ["ChakraPetch-SemiBold.woff", "ChakraPetch-Bold.woff", "IBMPlexSans-Regular.woff", "IBMPlexSans-Medium.woff"].map(font),
);
const FONTS = [
  { name: "Chakra", data: chakra600, weight: 600 as const, style: "normal" as const },
  { name: "Chakra", data: chakra700, weight: 700 as const, style: "normal" as const },
  { name: "Plex", data: plex400, weight: 400 as const, style: "normal" as const },
  { name: "Plex", data: plex500, weight: 500 as const, style: "normal" as const },
];

/** The hero's network as it draws at rest: the phone point cloud, assembled, its nodes in colour. */
function ChipDots() {
  const c = buildCloud(CLOUD_SIZE.mobile);
  const dots = [];
  for (let i = 0; i < c.n; i++) {
    const [u, v, depth] = project(c.chip.subarray(i * 3, i * 3 + 3));
    const core = c.core[i];
    dots.push(<circle key={i} cx={(u * BOX).toFixed(1)} cy={(v * BOX).toFixed(1)} r={((projectedSize(c.size[i], depth) * BOX) / 2).toFixed(2)} fill={core >= 0 ? coreTint(core) : INK} fillOpacity={core >= 0 ? 0.9 : c.alpha[i]} />);
  }
  return (
    <svg width={BOX} height={BOX} viewBox={`0 0 ${BOX} ${BOX}`}>
      {dots}
    </svg>
  );
}

/** Social card, in the site's dark look (the GitHub profile's): name with its orange mark, availability, the tagline in ink with one word in cyan, summary, and the hero's figure. */
export default async function Image({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  const lang = hasLocale(raw) ? raw : "en";
  const [now, ...rest] = profile.availability[lang].split(" · ");
  const nameWords = profile.name.split(" ");
  const lastName = nameWords.pop();
  // word by word, so the line wraps naturally; «automated / automatizados» in cyan, its full stop in ink
  const words = profile.tagline[lang].split(" ").flatMap((w) => (/^automat/i.test(w) ? [{ t: w.replace(/[.,]$/, ""), blue: true, tail: w.match(/[.,]$/)?.[0] ?? "" }] : [{ t: w, blue: false, tail: "" }]));
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: BG, color: INK, padding: "56px 0 56px 64px", fontFamily: "Plex", boxShadow: `inset 0 0 0 1px ${LINE}` }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", width: 660 }}>
          {/* word by word, so the orange mark travels with the last word («Parga■», as on the site) on whichever line it lands */}
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", fontFamily: "Chakra", fontSize: 76, lineHeight: 1, letterSpacing: -2.2, fontWeight: 700 }}>
            {nameWords.map((w, i) => (
              <span key={i} style={{ marginRight: NAME_SPACE }}>
                {w}
              </span>
            ))}
            <div style={{ display: "flex", alignItems: "flex-end" }}>
              {lastName}
              {/* the site's .name-mark: ~0.15 em, ~0.1 em after the last letter's ink, its foot on the baseline (12 px above the line box's bottom) */}
              <div style={{ width: 12, height: 12, background: ORANGE, marginBottom: 12 }} />
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", fontSize: 21, marginTop: 20 }}>
            <div style={{ width: 10, height: 10, borderRadius: 10, background: GREEN, marginRight: 12 }} />
            <span style={{ fontWeight: 500 }}>{now}</span>
            {rest.length ? <span style={{ color: GREY, marginLeft: 8 }}>{`· ${rest.join(" · ")}`}</span> : null}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", fontFamily: "Chakra", fontSize: 38, lineHeight: 1.18, marginTop: 30, fontWeight: 600, letterSpacing: -0.6 }}>
            {words.map((w, i) => (
              // one flex item per word, its punctuation glued on in ink
              <div key={i} style={{ display: "flex", marginRight: 9 }}>
                <span style={{ color: w.blue ? CYAN : INK }}>{w.t}</span>
                {w.tail ? <span style={{ color: INK }}>{w.tail}</span> : null}
              </div>
            ))}
          </div>
          <div style={{ fontSize: 21, lineHeight: 1.45, marginTop: 22, color: INK }}>{profile.summary[lang]}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", flex: 1 }}>
          <ChipDots />
        </div>
      </div>
    ),
    { ...size, fonts: FONTS },
  );
}
