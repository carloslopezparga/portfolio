// Checks the texts of v2 without a browser: no id is used twice, both languages say the same (numbers, placeholders, final stops), each one is written its
// own way (10,2 % and «» in Spanish, 10.2% and “” in English), and every figure quoted in a summary is on a project card or in the
// profile. And that the colours are written in one place, so that they can be changed. No network, no keys.
//   npm run check:data
// Needs Node 22.18 or later (it runs the .ts sources directly).
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { register } from "node:module";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = new URL("../", import.meta.url).href;
const hooks = `
const root = ${JSON.stringify(root)};
async function find(spec, ctx, next) {
  try {
    return await next(spec, ctx);
  } catch (err) {
    if (/^(\\.|file:)/.test(spec) && !/\\.[cm]?[jt]sx?$/.test(spec)) return next(spec + ".ts", ctx).catch(() => next(spec + "/index.ts", ctx));
    throw err;
  }
}
export async function resolve(spec, ctx, next) {
  const res = await find(spec.startsWith("@/") ? root + spec.slice(2) : spec, ctx, next);
  return res.url.endsWith(".ts") ? { ...res, format: "module-typescript" } : res;
}`;
register("data:text/javascript," + encodeURIComponent(hooks), import.meta.url);

/** The cards, the profile and the notes, each told in full: where every figure comes from. */
const SOURCES = ["projects/index", "profile", "notes"];
/** What sums them up. */
const SUMMARIES = ["minute", "chapters", "roles", "questions", "problems", "v2"];
const OTHERS = ["pieces", "quotes", "fit"];
/** Differences that are meant: in Spain a school mark is out of 10 without saying so, 3.12 is a version of Python and a card is measured in millimetres. */
const MEANT = { numbers: ["retamar.chips", "job-hunt-copilot.built"], figures: ["v2.card.ui.how"] };
const load = async (name) => [name, await import(`../content/${name}.ts`)];
const mods = Object.fromEntries(await Promise.all([...SOURCES, ...SUMMARIES, ...OTHERS].map(load)));
/** Projects taken off the site: a stretch of a chapter may be left with none, and then it does not show. */
const { fuera } = await import("./contenido/index.mjs");
const gone = fuera();

/** Every { es, en } pair of strings, with its path. A project card reached from two places counts once. */
function pairs(value, path, seen = new Set(), out = []) {
  if (!value || typeof value !== "object" || seen.has(value)) return out;
  seen.add(value);
  if (typeof value.es === "string" && typeof value.en === "string") out.push({ path, es: value.es, en: value.en });
  else if (Array.isArray(value.es) && Array.isArray(value.en)) value.es.forEach((es, i) => out.push({ path: `${path}.${i}`, es, en: value.en[i] ?? "" }));
  else for (const [k, v] of Object.entries(value)) pairs(v, `${path}.${Array.isArray(value) && v?.id ? v.id : k}`, seen, out);
  return out;
}
const cards = new Set(mods["projects/index"].works);
/** A summary points at whole cards (`work`): their texts are the card's, not the summary's. */
const own = (name) => pairs(mods[name], name, new Set(SOURCES.includes(name) ? [] : cards));
/** « %» or «M€» go next to a figure: they are not texts. */
const all = Object.keys(mods).flatMap(own).filter((x) => !/\.(prefix|suffix)$/.test(x.path));
const meant = (kind, x) => MEANT[kind].some((p) => x.path.includes(p));

let passed = 0;
const failed = [];
const check = (name, run) => {
  try {
    run();
    passed++;
    console.log(`ok  ${name}`);
  } catch (err) {
    failed.push(name);
    console.log(`FAIL  ${name}\n${err.message}`);
  }
};
const none = (list) => assert.ok(!list.length, list.slice(0, 40).map((x) => `      ${x}`).join("\n"));

/** 3D, 316L, v2 or CS50 are names, not amounts. */
const plain = (s) => s.replace(/https?:\S+|\b[A-Za-z]+-?\d[\w.]*|\b\d+(?!M\b)[A-Z][A-Za-z]*\b/g, " ");
const NUM = { es: /\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:,\d+)?/g, en: /\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?/g };
const numbers = (s, lang) => (plain(s).match(NUM[lang]) ?? []).map((x) => (lang === "es" ? x.replaceAll(".", "").replace(",", ".") : x.replaceAll(",", ""))).map(Number);

check("nothing in a list shares its name with something else in it", () => {
  // the id is the address on the page (#id), the file of its pictures and the key of its list
  const wrong = [];
  const seen = new Set();
  (function dig(v, path) {
    if (!v || typeof v !== "object" || seen.has(v)) return;
    seen.add(v);
    const ids = Array.isArray(v) ? v.map((x) => x?.id).filter(Boolean) : [];
    for (const id of new Set(ids.filter((x, i) => ids.indexOf(x) !== i))) wrong.push(`${path}: ${id}, ${ids.filter((x) => x === id).length} times`);
    for (const [k, x] of Object.entries(v)) dig(x, `${path}.${k}`);
  })(Object.fromEntries(Object.entries(mods).map(([k, m]) => [k, { ...m }])), "content");
  none(wrong);
});

check("both languages are there", () => none(all.filter((x) => !x.es.trim() !== !x.en.trim()).map((x) => x.path)));

check("both languages give the same numbers", () =>
  none(
    all
      .filter((x) => !meant("numbers", x) && numbers(x.es, "es").sort().join() !== numbers(x.en, "en").sort().join())
      .map((x) => `${x.path}: «${x.es.slice(0, 90)}» / “${x.en.slice(0, 90)}”`),
  ));

check("both languages have the same gaps to fill in", () => {
  const gaps = (s) => (s.match(/\{\w+\}/g) ?? []).sort().join();
  none(all.filter((x) => gaps(x.es) !== gaps(x.en)).map((x) => `${x.path}: ${gaps(x.es)} / ${gaps(x.en)}`));
});

check("both languages end the same way", () => {
  const end = (s) => /[.?!:…]$/.exec(s.trim().replace(/[»”)]+$/, ""))?.[0] ?? "";
  none(all.filter((x) => end(x.es) !== end(x.en)).map((x) => `${x.path}: «…${x.es.slice(-40)}» / “…${x.en.slice(-40)}”`));
});

check("numbers and quotes are written each language's way", () => {
  const wrong = [];
  for (const x of all) {
    const [es, en] = [plain(x.es), plain(x.en)];
    if (/\d\.\d{1,2}(?!\d)/.test(es) && !meant("numbers", x)) wrong.push(`${x.path}: a decimal point in «${x.es.slice(0, 80)}»`);
    if (/(?<!\d)\d+,\d{1,2}(?!\d)/.test(en)) wrong.push(`${x.path}: a decimal comma in “${x.en.slice(0, 80)}”`);
    if (/\d ?%|\d (?:M?€|¢)/.test(es)) wrong.push(`${x.path}: a unit without its no-break space in «${x.es.slice(0, 80)}»`);
    if (/\d\s%/.test(en)) wrong.push(`${x.path}: a space before % in “${x.en.slice(0, 80)}”`);
    if (/["“”]/.test(x.es)) wrong.push(`${x.path}: quotes in «${x.es.slice(0, 80)}»`);
    if (/["«»]/.test(x.en)) wrong.push(`${x.path}: quotes in “${x.en.slice(0, 80)}”`);
    for (const s of [x.es, x.en]) if (/ {2}| [,.;:?!](?!\w)| $|^ /.test(s)) wrong.push(`${x.path}: a stray space in «${s.slice(0, 80)}»`);
  }
  none(wrong);
});

check("the demos do not let a line end between a figure and its unit", () => {
  const dir = new URL("../components/v2/", import.meta.url);
  const wrong = [];
  for (const f of readdirSync(dir, { recursive: true }).filter((f) => f.endsWith(".tsx")))
    readFileSync(new URL(f.replaceAll("\\", "/"), dir), "utf8")
      .split("\n")
      .forEach((line, i) => {
        if (/^\s*(?:\/\/|\/?\*)/.test(line)) return;
        for (const s of line.replace(/\{?\/\*.*?\*\/\}?/g, "").match(/"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`/g) ?? []) if (/\d (?:%|M?€|¢|× \d)/.test(s)) wrong.push(`${f}:${i + 1}: ${s.slice(0, 90)}`);
      });
  none(wrong);
});

check("every figure in a summary is on a card or in the profile", () => {
  // the metrics of the profile and the cards are plain numbers, not texts
  const known = new Set();
  const seen = new Set();
  (function dig(v) {
    if (typeof v === "number") known.add(v);
    if (typeof v === "string") for (const l of ["es", "en"]) for (const n of numbers(v, l)) known.add(n);
    if (!v || typeof v !== "object" || seen.has(v)) return;
    seen.add(v);
    Object.values(v).forEach(dig);
  })(SOURCES.map((s) => ({ ...mods[s] })));
  const wrong = [];
  for (const name of SUMMARIES)
    for (const x of own(name)) for (const n of numbers(x.es, "es")) if ((n >= 10 || n % 1) && !known.has(n) && !meant("figures", x)) wrong.push(`${x.path}: ${n} in «${x.es.slice(0, 110)}»`);
  if (wrong.length && gone.length) wrong.push(`Has quitado ${gone.join(", ")}. Si la cifra era suya, cambia también esa frase: está en contenido/, y la lupa de GitHub la encuentra.`);
  none(wrong);
});

check("every project of a chapter has its stretch, every stretch has a project, and what a chapter quotes is still on the cards", () => {
  const { chapters, legsOf, pointOf } = mods.chapters;
  const { works } = mods["projects/index"];
  const wrong = [];
  const legs = chapters.flatMap((c) => c.path.legs.map((l) => l.id));
  for (const w of works) {
    if (w.leg && !legs.includes(w.leg)) wrong.push(`${w.id}: no chapter has a stretch called ${w.leg}`);
    if (w.place === "prophero" && !w.leg) wrong.push(`${w.id}: a PropHero project without its \`leg\` does not show on the PropHero page`);
  }
  for (const c of chapters) {
    for (const l of legsOf(c)) if (!l.works.length && !gone.length) wrong.push(`${c.id}: nothing in ${l.id}`);
    for (const [id, name] of (c.habits?.list ?? []).flatMap((h) => h.seen)) {
      try {
        pointOf(id, name);
      } catch (err) {
        wrong.push(err.message);
      }
    }
    for (const s of c.subjects?.list ?? []) if (!works.some((w) => w.id === s.at)) wrong.push(`${c.id}: ${s.at} is not a project`);
    for (const id of c.asked) if (!mods.questions.questions.some((q) => q.id === id)) wrong.push(`${c.id}: ${id} is not a question`);
  }
  none(wrong);
});

check("no text counts PropHero's projects when there are none left on the site", () => {
  const { isRunning, works } = mods["projects/index"];
  if (works.some((w) => w.place === "prophero" && isRunning(w))) return;
  const text = readFileSync(new URL("../contenido/minuto.md", import.meta.url), "utf8").split("\n");
  none(text.flatMap((x, i) => (i > 6 && /\{(marcha|meses)\}/.test(x) ? [`contenido/minuto.md:${i + 1}: «${x.slice(0, 90)}…» cuenta los proyectos de PropHero en marcha, y en la web ya no hay ninguno. Cambia la frase.`] : [])));
});

const { PAIRS, BLACK } = await import("../components/v2/threads/colors.ts");
check("the colours are written once, in threads/colors.ts", () => {
  const css = readFileSync(new URL("../app/v2/v2.css", import.meta.url), "utf8").toLowerCase();
  const value = (name) => css.match(new RegExp(`--${name}: ([^;]+);`))?.[1] ?? assert.fail(`--${name} is missing`);
  // the pair of the pages that belong to no stage, and the black the figures are drawn on, are repeated at the top of the stylesheet
  none([["a", PAIRS.prophero[0]], ["b", PAIRS.prophero[1]], ["navy", BLACK]].filter(([k, x]) => value(k) !== x).map(([k, x]) => `--${k} is ${value(k)} in app/v2/v2.css and ${x} in components/v2/threads/colors.ts`));
  none(value("navy-rgb") === BLACK.slice(1).match(/../g).map((x) => parseInt(x, 16)).join(" ") ? [] : ["--navy-rgb is not --navy"]);
  none([...new Set(Object.values(PAIRS).flat())].filter((x) => css.split(x).length - 1 > (PAIRS.prophero.includes(x) ? 1 : 0)).map((x) => `${x} is also written by hand in app/v2/v2.css: use var(--a), var(--b) or var(--signal)`));
});

const drawn = new URL("../public/v2/figuras/", import.meta.url);
/** The colour most of a corner has, by channel: a lossy picture is never quite flat. */
const corner = async (file) => {
  const px = await sharp(fileURLToPath(new URL(file, drawn))).removeAlpha().extract({ left: 0, top: 0, width: 40, height: 40 }).raw().toBuffer();
  return [0, 1, 2].map((c) => [...px].filter((_, i) => i % 3 === c).sort((a, b) => a - b)[800]).join(" ");
};
const corners = await Promise.all(readdirSync(drawn).filter((f) => f.endsWith(".webp")).map(async (f) => [f, await corner(f)]));
check("the pictures of the figures end in the black of the page, so that their edge does not show", () => {
  const page = BLACK.slice(1).match(/../g).map((x) => parseInt(x, 16)).join(" ");
  assert.ok(corners.length > 8, "the pictures are missing");
  none(corners.filter(([, c]) => c !== page).map(([f, c]) => `public/v2/figuras/${f} ends in rgb(${c}) and the page is rgb(${page})`));
});

console.log(`\n${passed} checks passed, over ${all.length} texts.`);
if (failed.length) process.exit(1);
