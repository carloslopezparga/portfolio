// Checks the palettes in lib/paletas.ts without a browser: every text pair is AA (4.5:1; focus
// rings 3:1), every palette sets every colour token the themes in app/globals.css set, and the
// ids, letters and switches are valid.
//   npm run check:palettes          (pass/fail, one line per palette and theme)
//   npm run check:palettes -- --md  (also prints the contrast tables in Markdown, for the PR)
// Needs Node 22.18 or later (it runs the .ts sources directly).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { register } from "node:module";

// "@/x" -> <repo>/x, and extensionless relative imports -> .ts, as in tsconfig.
const root = new URL("../", import.meta.url).href;
const hooks = `
const root = ${JSON.stringify(root)};
async function find(spec, ctx, next) {
  try {
    return await next(spec, ctx);
  } catch (err) {
    if (/^(\\.|file:)/.test(spec) && !/\\.[cm]?[jt]sx?$/.test(spec)) return next(spec + ".ts", ctx);
    throw err;
  }
}
export async function resolve(spec, ctx, next) {
  const res = await find(spec.startsWith("@/") ? root + spec.slice(2) : spec, ctx, next);
  return res.url.endsWith(".ts") ? { ...res, format: "module-typescript" } : res;
}`;
register("data:text/javascript," + encodeURIComponent(hooks), import.meta.url);

const P = await import("../lib/paletas.ts");
const { checks, passes, ratioText } = await import("../lib/contraste.ts");
const md = process.argv.includes("--md");

let passed = 0;
const check = (name, fn) => {
  fn();
  passed++;
  console.log(`ok  ${name}`);
};

check("six palettes, ids and letters A–F, each once", () => {
  assert.equal(P.PALETTES.length, 6);
  assert.deepEqual(P.PALETTES.map((p) => p.letter), ["A", "B", "C", "D", "E", "F"]);
  assert.equal(new Set(P.PALETTES.map((p) => p.id)).size, 6);
  for (const p of P.PALETTES) assert.ok(p.name && p.idea && p.tradeoff && p.accents.primary && p.accents.secondary, p.id);
});

check("the recommendation and the site switch name real palettes (the switch is off: today's colours)", () => {
  assert.ok(P.PALETTES.some((p) => p.id === P.RECOMMENDED));
  assert.ok(P.SITE_PALETTE === null || P.PALETTES.some((p) => p.id === P.SITE_PALETTE));
  assert.equal(P.DEFAULT_THEME, P.SITE_PALETTE ? P.getPalette(P.SITE_PALETTE).base : "dark");
});

check("?paleta= takes an id or a letter; ?modo= takes claro or oscuro", () => {
  assert.equal(P.parsePaletteParam("teal"), "teal");
  assert.equal(P.parsePaletteParam("D"), "noche");
  assert.equal(P.parsePaletteParam(" Oliva "), "oliva");
  assert.equal(P.parsePaletteParam("naranja"), null);
  assert.equal(P.parseModeParam("claro"), "light");
  assert.equal(P.parseModeParam("oscuro"), "dark");
  assert.equal(P.parseModeParam("x"), null);
});

const HEX = /^#[0-9a-f]{6}$/;
check("every value is a 6-digit lowercase hex", () => {
  const walk = (v, path) => {
    if (typeof v === "string") return assert.match(v, HEX, path);
    for (const [k, x] of Object.entries(v)) walk(x, `${path}.${k}`);
  };
  for (const p of P.PALETTES) {
    walk(p.light, `${p.id}.light`);
    walk(p.dark, `${p.id}.dark`);
    assert.match(p.projectCard, HEX, `${p.id}.projectCard`);
  }
});

// Every colour token a theme block of globals.css sets must come from the palette, or the palette
// would leave today's value behind. (Shadows, glow strength and stars depend on the theme, not the palette.)
const THEME_ONLY = new Set(["--shadow", "--shadow-lg", "--star", "--glow-a", "--glow-base", "--glow-blend"]);
const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
const block = (selector) => {
  const i = css.indexOf(selector);
  assert.ok(i >= 0, `globals.css has ${selector}`);
  const body = css.slice(css.indexOf("{", i) + 1, css.indexOf("\n}", i));
  return [...body.matchAll(/^\s*(--[\w-]+):/gm)].map((m) => m[1]).filter((v) => !THEME_ONLY.has(v));
};
check("each palette sets every colour token of both themes in globals.css", () => {
  const dark = block(':root,\n[data-theme="dark"] {');
  const light = block('[data-theme="light"] {');
  for (const p of P.PALETTES) {
    const d = Object.keys(P.modeVars(p.dark, "dark"));
    const l = Object.keys(P.modeVars(p.light, "light"));
    for (const v of dark) assert.ok(d.includes(v), `${p.id} (dark) is missing ${v}`);
    for (const v of light) assert.ok(l.includes(v), `${p.id} (light) is missing ${v}`);
  }
});

check("the CSS a palette makes overrides both themes, the dark band and the terminal", () => {
  for (const p of P.PALETTES) {
    const out = P.paletteCss(p, `[data-paleta="${p.id}"]`);
    for (const s of [`[data-theme="dark"]{`, `[data-theme="light"]{`, `[data-theme] [data-theme="dark"]{`, ` .band-dark{`, ` .mac-window{`, `--project-card:${p.projectCard}`]) {
      assert.ok(out.includes(s), `${p.id}: ${s}`);
    }
    assert.ok(!/undefined|NaN/.test(out), `${p.id}: no undefined values`);
  }
});

const tables = [];
check("AA contrast: every text pair ≥ 4.5:1 (focus ring ≥ 3:1), in both themes of every palette", () => {
  const fails = [];
  for (const p of P.PALETTES) {
    for (const mode of ["dark", "light"]) {
      const list = checks(p, mode);
      const bad = list.filter((c) => !passes(c));
      for (const c of bad) fails.push(`${p.letter} ${p.id} ${mode}: ${c.label} ${c.fg} on ${c.bg} = ${c.ratio.toFixed(2)} < ${c.min}`);
      const lowest = list.filter((c) => c.min === 4.5).sort((a, b) => a.ratio - b.ratio)[0];
      console.log(
        `    ${p.letter} ${p.id.padEnd(7)} ${mode.padEnd(5)} ${String(list.length).padStart(2)} pares, ${list.length - bad.length} pasan; el más justo: ${lowest.label} ${ratioText(lowest.ratio)}`,
      );
      tables.push({ p, mode, list });
    }
  }
  assert.deepEqual(fails, [], fails.join("\n"));
});

console.log(`\n${passed} checks passed`);

if (md) {
  const name = (mode, p) => (mode === p.base ? `${mode === "dark" ? "oscuro" : "claro"} (principal)` : mode === "dark" ? "oscuro" : "claro");
  console.log("\n| Paleta | Tema | Texto | Atenuado | Etiquetas | Enlaces | Botón | Par más justo |\n|---|---|---|---|---|---|---|---|");
  for (const { p, mode, list } of tables) {
    const g = (l) => ratioText(list.find((c) => c.label === l).ratio);
    const lowest = list.filter((c) => c.min === 4.5).sort((a, b) => a.ratio - b.ratio)[0];
    console.log(`| ${p.letter} · ${p.name} | ${name(mode, p)} | ${g("Texto")} | ${g("Texto atenuado")} | ${g("Etiquetas")} | ${g("Enlaces")} | ${g("Botón principal")} | ${lowest.label}: ${ratioText(lowest.ratio)} |`);
  }
}
