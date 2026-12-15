#!/usr/bin/env node
/**
 * Reads the site's real design values from the code and writes them to
 * .design/tokens.json. Nothing here is hand-typed: every value comes from
 *   - app/globals.css                  (colour, layout, radius, motion and type tokens; component recipes)
 *   - lib/fonts.ts                     (the next/font families)
 *   - lib/motion.ts                    (the JS side of the motion tokens)
 *   - app/[lang]/layout.tsx            (theme-color meta)
 *   - components/**, app/** (.tsx)     (radius and type-size classes in use)
 *   - node_modules/tailwindcss/theme.css (Tailwind defaults the site relies on without overriding)
 *
 *   node .design/extract-tokens.mjs           write .design/tokens.json
 *   node .design/extract-tokens.mjs --check   exit 1 if tokens.json is out of date
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, ".design", "tokens.json");
const read = (p) => readFileSync(join(ROOT, p), "utf8");
const norm = (s) => s.replace(/\s+/g, " ").trim();

/**
 * Values that were asked for, and whether the code uses them. Each run searches
 * the repo for them again, so the audit in tokens.json stays true. Phase 0 asked
 * for the first three (the code does not use them); Block 3, for the GitHub
 * profile's identity (carloslopezparga/carloslopezparga, scripts/svgkit.py).
 */
const REQUESTED = [
  { label: "#0b0b0b", patterns: [/#0b0b0b\b/i, /rgb\(\s*11[\s,]+11[\s,]+11\b/i], nearestColour: "#0b0b0b" },
  { label: "Syne", patterns: [/\bSyne\b/] },
  { label: "Instrument Sans", patterns: [/instrument[\s_-]?sans/i] },
  { label: "#070B12 (profile background)", patterns: [/#070b12\b/i] },
  { label: "#FF6A2B (profile orange)", patterns: [/#ff6a2b\b/i] },
  { label: "#3FD0E0 (profile cyan)", patterns: [/#3fd0e0\b/i] },
  { label: "Chakra Petch (profile display face)", patterns: [/chakra[\s_-]?petch/i] },
  { label: "IBM Plex Sans (profile body face)", patterns: [/ibm[\s_-]?plex[\s_-]?sans/i] },
  { label: "IBM Plex Mono (profile label face)", patterns: [/ibm[\s_-]?plex[\s_-]?mono/i] },
];

/* ------------------------------------------------------------------ */
/* A small CSS reader: rules, at-rule nesting, declarations with line,  */
/* and a trailing same-line comment kept as a note.                     */
/* ------------------------------------------------------------------ */
function parseCss(src) {
  const decls = [];
  const stack = [];
  let buf = "";
  let bufLine = 1;
  let line = 1;
  let depth = 0;
  let quote = null;
  let last = null;

  const flush = () => {
    const text = buf.trim();
    buf = "";
    if (!text || text.startsWith("@")) return;
    const colon = text.indexOf(":");
    if (colon < 1) return;
    last = { prop: text.slice(0, colon).trim(), value: norm(text.slice(colon + 1)), context: [...stack], line: bufLine };
    decls.push(last);
  };

  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (!quote && c === "/" && src[i + 1] === "*") {
      const end = src.indexOf("*/", i + 2);
      const body = src.slice(i + 2, end);
      if (last && last.line === line && !buf.trim() && !last.note) last.note = norm(body);
      line += (body.match(/\n/g) || []).length;
      i = end + 1;
      continue;
    }
    if (c === "\n") line++;
    if (quote) {
      if (c === quote) quote = null;
      buf += c;
      continue;
    }
    if (c === '"' || c === "'") quote = c;
    else if (c === "(") depth++;
    else if (c === ")") depth--;
    else if (depth === 0 && c === "{") {
      stack.push(norm(buf));
      buf = "";
      last = null;
      continue;
    } else if (depth === 0 && c === ";") {
      flush();
      continue;
    } else if (depth === 0 && c === "}") {
      flush();
      stack.pop();
      last = null;
      continue;
    }
    if (!buf.trim() && c.trim()) bufLine = line;
    buf += c;
  }
  return decls.map((d) => {
    const at = d.context.filter((p) => p.startsWith("@media") || p.startsWith("@supports"));
    const rules = d.context.filter((p) => !p.startsWith("@media") && !p.startsWith("@supports") && !p.startsWith("@layer"));
    return {
      ...d,
      selector: rules.length ? rules[rules.length - 1] : null,
      media: at.length ? at.join(" and ") : null,
      inKeyframes: d.context.some((p) => p.startsWith("@keyframes")),
    };
  });
}

const byProp = (list) => {
  const out = {};
  for (const d of list) out[d.prop] = d.note ? { value: d.value, note: d.note } : d.value;
  return out;
};

/** Groups declarations by selector + media, in source order. */
function groupRules(list) {
  const groups = new Map();
  for (const d of list) {
    const key = `${d.selector}||${d.media ?? ""}`;
    if (!groups.has(key)) groups.set(key, { selector: d.selector, media: d.media, line: d.line, declarations: [] });
    groups.get(key).declarations.push(d);
  }
  return [...groups.values()].map((g) => ({
    selector: g.selector,
    ...(g.media ? { media: g.media } : {}),
    source: `app/globals.css:${g.line}`,
    declarations: byProp(g.declarations),
  }));
}

/* ------------------------------------------------------------------ */
/* Sources                                                             */
/* ------------------------------------------------------------------ */
const css = parseCss(read("app/globals.css")).filter((d) => !d.inKeyframes);
const custom = css.filter((d) => d.prop.startsWith("--"));

// Dark is the default (Block 3, the GitHub profile's identity): :root carries it, and [data-theme="light"] the light one.
const LIGHT = '[data-theme="light"]';
const DARK = ':root, [data-theme="dark"]';
const THEME = "@theme inline";

const light = custom.filter((d) => d.selector === LIGHT && !d.media);
const dark = custom.filter((d) => d.selector === DARK && !d.media);
const root = custom.filter((d) => d.selector === ":root");
const tw = custom.filter((d) => d.selector === THEME);
const scoped = custom.filter((d) => ![LIGHT, DARK, ":root", THEME].includes(d.selector));

/* Tailwind defaults the site uses as they are (spacing unit, breakpoints). */
function tailwindDefaults() {
  const p = "node_modules/tailwindcss/theme.css";
  if (!existsSync(join(ROOT, p))) return { error: `${p} not found: run npm ci first` };
  const t = parseCss(read(p)).filter((d) => d.selector === "@theme default");
  const pick = (re) => byProp(t.filter((d) => re.test(d.prop)));
  const version = JSON.parse(read("node_modules/tailwindcss/package.json")).version;
  return { version, spacing: pick(/^--spacing$/), breakpoints: pick(/^--breakpoint-/) };
}
const twDefaults = tailwindDefaults();
const overrides = (re) => css.some((d) => re.test(d.prop));

/* lib/fonts.ts */
function fonts() {
  const src = read("lib/fonts.ts");
  const out = [];
  const re = /(?:\/\*\*\s*([\s\S]*?)\s*\*\/\s*)?export const (\w+) = (\w+)\((\{[^}]*\})\);/g;
  for (const m of src.matchAll(re)) {
    const opts = m[4];
    const str = (k) => opts.match(new RegExp(`${k}: "([^"]*)"`))?.[1] ?? null;
    const arr = (k) => opts.match(new RegExp(`${k}: \\[([^\\]]*)\\]`))?.[1].match(/"([^"]*)"/g)?.map((s) => s.slice(1, -1)) ?? null;
    const bool = (k) => (opts.match(new RegExp(`${k}: (true|false)`))?.[1] ?? null);
    out.push({
      export: m[2],
      family: m[3].replace(/_/g, " "),
      cssVariable: str("variable"),
      weights: arr("weight") ?? (str("weight") ? [str("weight")] : "variable"),
      subsets: arr("subsets"),
      display: str("display"),
      preload: bool("preload") === "false" ? false : true,
      doc: m[1] ? norm(m[1].replace(/^\s*\*\s?/gm, "")) : null,
    });
  }
  return out;
}

/* lib/motion.ts */
function motionTs() {
  const src = read("lib/motion.ts");
  const block = (name) => src.match(new RegExp(`export const ${name} = \\{([\\s\\S]*?)\\n\\};`))?.[1] ?? "";
  const nums = (name) => Object.fromEntries([...block(name).matchAll(/^\s*(\w+): ([\d.]+),/gm)].map((m) => [m[1], Number(m[2])]));
  const ease = Object.fromEntries([...block("EASE").matchAll(/^\s*(\w+): \[([^\]]+)\]/gm)].map((m) => [m[1], m[2].split(",").map(Number)]));
  const spring = Object.fromEntries(
    [...block("SPRING").matchAll(/^\s*(\w+): \{([^}]*)\}/gm)].map((m) => [m[1], Object.fromEntries([...m[2].matchAll(/(\w+): ([\d.]+)/g)].map((x) => [x[1], Number(x[2])]))]),
  );
  return { EASE: ease, DUR_seconds: nums("DUR"), STAGGER_seconds: nums("STAGGER"), SPRING: spring };
}
const camel = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());

function motionDrift(ts) {
  const out = [];
  for (const d of root) {
    const dur = d.prop.match(/^--dur-(.+)$/);
    const ease = d.prop.match(/^--ease-(.+)$/);
    if (dur) {
      const key = camel(dur[1]);
      const cssMs = parseFloat(d.value);
      const tsMs = ts.DUR_seconds[key] != null ? Math.round(ts.DUR_seconds[key] * 1000) : null;
      out.push({ css: d.prop, ts: `DUR.${key}`, cssValue: d.value, tsValue: tsMs == null ? null : `${tsMs}ms`, match: tsMs === cssMs });
    } else if (ease) {
      const key = camel(ease[1]);
      const cssPts = d.value.match(/cubic-bezier\(([^)]+)\)/)?.[1].split(",").map(Number);
      const tsPts = ts.EASE[key] ?? null;
      out.push({ css: d.prop, ts: `EASE.${key}`, cssValue: d.value, tsValue: tsPts ? `cubic-bezier(${tsPts.join(", ")})` : null, match: !!tsPts && JSON.stringify(tsPts) === JSON.stringify(cssPts) });
    }
  }
  return out;
}

/* Classes in .tsx / .ts under app/ and components/, comments stripped. */
function walk(dir) {
  const abs = join(ROOT, dir);
  if (!existsSync(abs)) return [];
  return readdirSync(abs).flatMap((n) => {
    const p = join(abs, n);
    return statSync(p).isDirectory() ? walk(relative(ROOT, p)) : /\.(tsx?|mts)$/.test(n) ? [relative(ROOT, p)] : [];
  });
}
const codeFiles = [...walk("app"), ...walk("components")].sort();
const stripComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`\\])\/\/.*$/gm, "$1");
function classInventory(re) {
  const counts = new Map();
  for (const f of codeFiles) {
    for (const m of stripComments(read(f)).matchAll(re)) {
      const e = counts.get(m[0]) ?? { class: m[0], count: 0, files: new Set() };
      e.count++;
      e.files.add(f);
      counts.set(m[0], e);
    }
  }
  return [...counts.values()].sort((a, b) => b.count - a.count || a.class.localeCompare(b.class)).map((e) => ({ class: e.class, count: e.count, files: [...e.files].sort() }));
}
function cssValueInventory(prop) {
  const m = new Map();
  for (const d of css.filter((x) => x.prop === prop)) {
    const e = m.get(d.value) ?? { value: d.value, selectors: [] };
    e.selectors.push(d.media ? `${d.selector} @ ${d.media}` : d.selector);
    m.set(d.value, e);
  }
  return [...m.values()].sort((a, b) => b.selectors.length - a.selectors.length || a.value.localeCompare(b.value));
}

/* theme-color meta in app/[lang]/layout.tsx */
const themeColor = [...read("app/[lang]/layout.tsx").matchAll(/\{ media: "([^"]+)", color: "([^"]+)" \}/g)].map((m) => ({ media: m[1], color: m[2] }));

/* ------------------------------------------------------------------ */
/* Audit: requested values that are not in the code                    */
/* ------------------------------------------------------------------ */
function trackedTextFiles() {
  let files;
  try {
    files = execFileSync("git", ["ls-files"], { cwd: ROOT, encoding: "utf8" }).split("\n").filter(Boolean);
  } catch {
    files = [...walk("app"), ...walk("components"), ...walk("lib"), ...walk("content")];
  }
  return files.filter((f) => /\.(css|tsx?|mts|mjs|js|json|md|svg|html)$/.test(f) && !f.startsWith(".design/") && f !== "DESIGN.md" && f !== "package-lock.json");
}
const hexToRgb = (h) => {
  const x = h.replace("#", "");
  const full = x.length === 3 ? [...x].map((c) => c + c).join("") : x.slice(0, 6);
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
function nearest(hex) {
  const target = hexToRgb(hex);
  let best = null;
  for (const d of custom) {
    const v = d.value.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (!v) continue;
    const rgb = hexToRgb(d.value);
    const dist = Math.hypot(rgb[0] - target[0], rgb[1] - target[1], rgb[2] - target[2]);
    if (!best || dist < best.distance) best = { token: d.prop, value: d.value.toLowerCase(), selector: d.selector, source: `app/globals.css:${d.line}`, distance: Number(dist.toFixed(2)) };
  }
  return best;
}
function audit() {
  const files = trackedTextFiles();
  return REQUESTED.map((r) => {
    const foundIn = files.filter((f) => existsSync(join(ROOT, f)) && r.patterns.some((p) => p.test(read(f))));
    return { requested: r.label, inCode: foundIn.length > 0, foundIn, ...(r.nearestColour ? { nearestExistingColour: nearest(r.nearestColour) } : {}) };
  });
}

/* ------------------------------------------------------------------ */
/* Assemble                                                            */
/* ------------------------------------------------------------------ */
const ts = motionTs();
const COMPONENTS = [":focus-visible", ".eyebrow", ".mono-label", ".btn", ".btn-primary", ".btn-primary:hover", ".btn-secondary, .btn-ghost", ".btn-secondary:hover, .btn-ghost:hover", ".btn-sm", ".badge", ".chip", ".card", ".card-hover:hover", ".photo-card", ".material", ".material-blur", ".panel-blur", ".band-dark"];
const LAYOUT = [".wrap", ".section", ".section-alt"];

const tokens = {
  _generated: "Generated by .design/extract-tokens.mjs from the code. Do not edit by hand: change app/globals.css (or the files in sources) and run `node .design/extract-tokens.mjs`.",
  sources: ["app/globals.css", "lib/fonts.ts", "lib/motion.ts", "app/[lang]/layout.tsx", "app/**/*.tsx", "components/**/*.tsx", "node_modules/tailwindcss/theme.css"],
  color: {
    light: { selector: LIGHT, tokens: byProp(light) },
    dark: { selector: DARK, tokens: byProp(dark) },
    themeColorMeta: themeColor,
  },
  root: groupRules(root),
  tailwindTheme: byProp(tw),
  scopedOverrides: groupRules(scoped),
  typography: {
    families: fonts(),
    stacks: byProp([...root, ...tw].filter((d) => d.prop.startsWith("--font-"))),
    baseRules: groupRules(css.filter((d) => d.context.includes("@layer base") && /(^|[ ,])(h[1-6]|html|\.font-display)\b/.test(d.selector ?? "") && /^(font|letter|text-wrap|line)/.test(d.prop))),
    fontSizesInCss: cssValueInventory("font-size"),
    fontSizeClassesInTsx: classInventory(/(?<![\w-])(?:[a-z0-9]+:)*text-(?:\[(?:\d[^\]\s]*|clamp\([^\]\s]*)\]|xs|sm|base|lg|xl|[2-9]xl)(?![\w-])/g),
  },
  radius: {
    tokens: byProp([...root, ...tw].filter((d) => d.prop.startsWith("--radius"))),
    borderRadiusInCss: cssValueInventory("border-radius"),
    roundedClassesInTsx: classInventory(/(?<![\w-])(?:[a-z0-9]+:)*rounded(?:-[a-z]{1,2})?(?:-(?:\[[^\]\s]+\]|none|xs|sm|md|lg|xl|[2-4]xl|full))?(?![\w-])/g),
  },
  spacing: {
    tailwindSpacingUnit: twDefaults.spacing ?? null,
    tailwindSpacingOverridden: overrides(/^--spacing/),
    layout: groupRules(css.filter((d) => LAYOUT.includes(d.selector) || d.prop === "--nav-offset")),
  },
  breakpoints: {
    tailwind: twDefaults.breakpoints ?? null,
    tailwindBreakpointsOverridden: overrides(/^--breakpoint-/),
    tailwindVersion: twDefaults.version ?? null,
    mediaQueriesInCss: Object.entries(
      css.reduce((acc, d) => {
        if (d.media) acc[d.media] = (acc[d.media] ?? new Set()).add(`${d.selector}`);
        return acc;
      }, {}),
    )
      .map(([media, sels]) => ({ media, rules: sels.size }))
      .sort((a, b) => b.rules - a.rules || a.media.localeCompare(b.media)),
    prefixesInTsx: classInventory(/(?<![\w-])(?:sm|md|lg|xl|2xl):(?=[\w[-])/g).map(({ class: c, count }) => ({ prefix: c, count })),
  },
  motion: {
    css: byProp([...root, ...tw].filter((d) => /^--(ease|dur)-/.test(d.prop))),
    ts,
    cssVsTs: motionDrift(ts),
  },
  components: groupRules(css.filter((d) => COMPONENTS.includes(d.selector))),
  audit: audit(),
};

const json = `${JSON.stringify(tokens, null, 2)}\n`;
if (process.argv.includes("--check")) {
  const current = existsSync(OUT) ? readFileSync(OUT, "utf8") : "";
  if (current !== json) {
    console.error(".design/tokens.json is out of date: run `node .design/extract-tokens.mjs`.");
    process.exit(1);
  }
  console.log(".design/tokens.json is up to date.");
} else {
  writeFileSync(OUT, json);
  const absent = tokens.audit.filter((a) => !a.inCode).map((a) => a.requested);
  console.log(`Wrote ${relative(ROOT, OUT)}${absent.length ? ` (not in the code: ${absent.join(", ")})` : ""}.`);
}
