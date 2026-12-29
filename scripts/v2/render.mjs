/**
 * Saca las imágenes de las figuras de la v2 desde su propio código, con el reloj puesto por el script: salen iguales en
 * cualquier equipo.
 *
 *   npm i --no-save esbuild playwright        (no son dependencias de la web)
 *   node scripts/v2/render.mjs proyecto [proyecto,proyecto]           → todo lo de un proyecto: portada, hoja del PDF e imagen de compartir. Sin nombres, lo que falte
 *   node scripts/v2/render.mjs proyecto todo                          → todas las imágenes de la web, de cero: cuando cambian los colores (unos tres minutos)
 *   node scripts/v2/render.mjs faltan                                 → los que no tienen alguna imagen, o han cambiado de nombre o de frase
 *   node scripts/v2/render.mjs figuras [figura,figura]                → public/v2/figuras/<figura>.webp: las de la portada y las que abren página
 *   node scripts/v2/render.mjs portadas [proyecto,proyecto]           → public/v2/portadas/<proyecto>{,-640}.webp
 *   node scripts/v2/render.mjs papel [proyecto,proyecto]              → public/v2/papel/<proyecto>{,-captura}.jpg: lo mismo, y la primera captura, para el PDF
 *   node scripts/v2/render.mjs tarjeta                                → public/v2/papel/tarjeta.jpg: el anverso de la tarjeta
 *   node scripts/v2/render.mjs og [portada,proyecto,proyectos,puesto-ai,nota-edge,cifras,encaje,probar,minuto,preguntas,problemas,dossier] → public/v2/og/<página>-{en,es}.jpg: lo que se ve al compartir el enlace
 *   node scripts/v2/render.mjs banner <carpeta>                       → linkedin-{en,es}.png: la portada para el perfil de LinkedIn (1584 × 396, al doble)
 *   node scripts/v2/render.mjs cabecera                               → docs/hero.webp: la cabecera del README
 *   node scripts/v2/render.mjs foto <figura[@segundo],…> <WxH> <carpeta> → una por figura, para mirar. DPR=2 al doble; COLORES='#ff6a55,#5b7cff' con otros colores
 *   node scripts/v2/render.mjs encuadre [proyecto,proyecto]           → el ancho, el alto y el centro que necesita su figura para salir centrada y con aire: van en su línea de threads/stations.ts
 *   node scripts/v2/render.mjs video <figura> <WxH> <seg> <fps> <salida.mp4> [kbps=6000] [giro=0.4]
 *
 * CHROME=/ruta/chrome para usar un navegador ya instalado. Para los vídeos hace falta ffmpeg.
 */
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const need = (n) => {
  for (const base of [ROOT + "/", process.env.TOOLS ? process.env.TOOLS + "/" : null, "/opt/npm-tools/"].filter(Boolean)) {
    try {
      return createRequire(base)(n);
    } catch {}
  }
  throw new Error(`Falta ${n}: npm i --no-save esbuild playwright`);
};
const esbuild = need("esbuild");
const { chromium } = need("playwright");
const sharp = need("sharp");

/** Los proyectos, los puestos y las notas, y con qué colores y qué cifra va cada figura, leídos del propio código. */
async function lists() {
  const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "v2-")), "l.mjs");
  await esbuild.build({ stdin: { contents: `export { OWN } from "./components/v2/threads/images"; export { FIGURES } from "./components/v2/threads/figures"; export { Loom } from "./components/v2/threads/loom"; export { onScreen } from "./components/v2/threads/project"; export { STATIONS } from "./components/v2/threads/stations"; export { BLACK } from "./components/v2/threads/colors"; export { colorsOf, countOf } from "./lib/figures"; export { works, workIds } from "./content/projects"; export { roles } from "./content/roles"; export { chapters, leadOf } from "./content/chapters"; export { notes } from "./content/notes"; export { v2 } from "./content/v2"; export { minute } from "./content/minute"; export { interview, questions } from "./content/questions"; export { problems, solved } from "./content/problems";`, resolveDir: ROOT, loader: "ts" }, bundle: true, format: "esm", platform: "node", outfile: out, alias: { "@": ROOT }, logLevel: "error" });
  return import(out);
}
const { OWN, FIGURES, Loom, onScreen, STATIONS, BLACK, colorsOf, countOf, works, workIds, roles, chapters, leadOf, notes, v2, minute, interview, questions, problems, solved } = await lists();

const entry = `
import { Threads } from "${ROOT}/components/v2/threads/gl";
import { shapeOf } from "${ROOT}/components/v2/threads/shapes";
import { shotOf, stationOf } from "${ROOT}/components/v2/threads/stations";
let T, last;
// area: el hueco del lienzo para la figura, en fracciones: [izquierda, derecha, arriba, abajo]
window.at = async ({ id, n, colors, bg, w, h, dpr, t, area, turn }) => {
  const key = [id, w, h, dpr, colors].join();
  if (key !== last) {
    T?.dispose();
    document.body.innerHTML = "<canvas></canvas>";
    T = new Threads(document.querySelector("canvas"), await shapeOf(id, n), colors, bg, true);
    await T.ready();
    T.resize(w, h, dpr);
    last = key;
  }
  const [a, b, c, d] = area ?? [0, 1, 0, 1], st = stationOf(id), at = t ?? st.at ?? 8;
  const s = shotOf(st, ((b - a) * w) / ((d - c) * h), at);
  T.draw(at, 1, { ...s, yaw: s.yaw + (turn ?? 0), w: s.w / (b - a), h: s.h / (d - c), sx: (a + b) / 2 - 0.5, sy: (c + d) / 2 - 0.5 });
};`;

let srv;
let browser;
let page;
async function open() {
  if (page) return page;
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "v2-"));
  fs.writeFileSync(path.join(tmp, "entry.ts"), entry);
  await esbuild.build({ entryPoints: [path.join(tmp, "entry.ts")], bundle: true, outfile: path.join(tmp, "b.js"), format: "iife", target: "es2022", alias: { "@": ROOT }, logLevel: "error" });
  srv = http.createServer((q, r) => {
    if (q.url === "/b.js") return r.writeHead(200).end(fs.readFileSync(path.join(tmp, "b.js")));
    r.writeHead(200, { "content-type": "text/html" }).end('<!doctype html><body style="margin:0"><script src="/b.js"></script>');
  });
  await new Promise((ok) => srv.listen(0, "127.0.0.1", ok));
  browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ["--no-sandbox", "--use-gl=angle", "--use-angle=" + (process.env.ANGLE || "swiftshader"), "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  page = await browser.newPage();
  page.on("pageerror", (e) => console.error(e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/`);
  return page;
}
const close = async () => {
  await browser?.close();
  srv?.close();
};
/** Una figura, dibujada para w × h píxeles de pantalla a dpr. Devuelve la imagen. */
async function shoot(id, w, h, dpr, more = {}, type = "image/png", q = 1) {
  const p = await open();
  await p.evaluate((x) => window.at(x), { id, n: countOf(id), colors: process.env.COLORES?.split(",") ?? colorsOf(id), bg: BLACK, w, h, dpr, ...more });
  return Buffer.from((await p.evaluate(([t, q]) => document.querySelector("canvas").toDataURL(t, q), [type, q])).split(",")[1], "base64");
}
const kb = (f) => Math.round(fs.statSync(f).size / 1024);
const webp = (img, f, quality) => sharp(img).webp({ quality, effort: 6, smartSubsample: true }).toFile(f);

/** Las imágenes del dossier. En JPEG, que es lo que un PDF lleva dentro sin recomprimir: con las WebP pesaría diez veces más. */
async function paper(id) {
  const out = path.join(ROOT, "public/v2/papel");
  fs.mkdirSync(out, { recursive: true });
  const shot = works.find((w) => w.id === id).shots?.[0].id;
  for (const [from, to, width] of [[`portadas/${id}.webp`, `${id}.jpg`, 960], ...(shot ? [[`capturas/${id}/${shot}.webp`, `${id}-captura.jpg`, 1280]] : [])]) {
    // un proyecto nuevo todavía no tiene su portada: se hace después, con lo demás
    if (!fs.existsSync(path.join(ROOT, "public/v2", from))) continue;
    await sharp(path.join(ROOT, "public/v2", from)).resize(width).jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(out, to));
    console.log(`papel/${to}`, kb(path.join(out, to)), "KB");
  }
}

const text = (x, lang) => (typeof x === "string" ? x : x[lang]);
/** Lo que se ve al compartir un enlace: la figura a la derecha y, a su lado, de qué va la página, en la misma letra que la web. */
const CARDS = [
  { id: "portada", stop: "portada", title: { en: "I turn manual operations into automated systems.", es: "Convierto operaciones manuales en sistemas automatizados." } },
  ...works.map((w) => ({ id: w.id, stop: w.id, title: w.name, line: w.line })),
  ...roles.map((r) => ({ id: `puesto-${r.id}`, stop: r.stop, title: r.name, line: r.line })),
  ...notes.map((n) => ({ id: `nota-${n.id}`, stop: n.figure ?? n.work, title: n.title, line: n.line })),
  ...chapters.map((c) => ({ id: `etapa-${c.id}`, stop: c.stop, title: c.name, line: { en: leadOf(c, "en"), es: leadOf(c, "es") } })),
  { id: "proyectos", stop: "proyectos", title: v2.projects.title, line: v2.projects.meta },
  { id: "cifras", stop: "payout-system", title: v2.figures.title, line: v2.figures.lead },
  { id: "encaje", stop: "job-hunt-copilot", title: v2.fit.title, line: v2.fit.lead },
  { id: "probar", stop: "quant-vol-stack", title: v2.lab.title, line: { en: "Each one, with its own demo.", es: "Cada uno, con su demo." } },
  { id: "preguntas", stop: "leadership-brief", title: interview.title, line: { en: interview.line.en.replace("{n}", String(questions.length)), es: interview.line.es.replace("{n}", String(questions.length)) } },
  { id: "problemas", stop: "detecto", title: problems.title, line: { en: problems.line.en.replace("{n}", String(solved.length)), es: problems.line.es.replace("{n}", String(solved.length)) } },
  { id: "minuto", stop: "lalala", title: minute.title, line: minute.line },
  { id: "dossier", stop: "weekly-report", title: v2.dossier.title, line: v2.dossier.short },
];
/** El texto, los colores y la cifra con los que se hizo cada una, para saber cuáles se han quedado viejas. */
const OG = path.join(ROOT, "scripts/v2/og.json");
const print = (c) => createHash("sha1").update(JSON.stringify([c.stop, colorsOf(c.stop), countOf(c.stop), c.title, c.line ?? ""])).digest("hex").slice(0, 10);
const made = () => (fs.existsSync(OG) ? JSON.parse(fs.readFileSync(OG, "utf8")) : {});
/** Las figuras con imagen propia que cuentan una cifra: si cambia, su imagen también. */
const figure = (id) => createHash("sha1").update(JSON.stringify([colorsOf(id.replace("-alta", "")), countOf(id.replace("-alta", ""))])).digest("hex").slice(0, 10);

/** Las imágenes que tiene que tener cada proyecto para salir completo. */
const FILES = (w) => [`portadas/${w.id}.webp`, `portadas/${w.id}-640.webp`, `og/${w.id}-en.jpg`, `og/${w.id}-es.jpg`, `papel/${w.id}.jpg`, ...(w.shots?.length ? [`papel/${w.id}-captura.jpg`] : [])];
const bare = () => works.filter((w) => FILES(w).some((f) => !fs.existsSync(path.join(ROOT, "public/v2", f)))).map((w) => w.id);
const stale = () => Object.keys(OWN).filter((id) => made()[`figura:${id}`] !== figure(id) || !fs.existsSync(path.join(ROOT, `public/v2/figuras/${id}.webp`)));
/** Lo que falta: proyectos sin alguna imagen, tarjetas de compartir cuyo texto ha cambiado y esferas cuya cifra ha cambiado. */
const missing = () => [...new Set([...bare(), ...CARDS.filter((c) => made()[c.id] !== print(c)).map((c) => c.id), ...stale().map((id) => `figura:${id}`)])];
const note = (more) => {
  const all = { ...made(), ...more };
  const known = [...CARDS.map((c) => c.id), ...Object.keys(OWN).map((id) => `figura:${id}`)];
  fs.writeFileSync(OG, JSON.stringify(Object.fromEntries(known.filter((k) => all[k]).map((k) => [k, all[k]])), null, 1) + "\n");
};

const font = (w) => fs.readFileSync(path.join(ROOT, `assets/og/IBMPlexSans-${w}.woff`)).toString("base64");
const FACES = `@font-face{font-family:P;font-weight:400;src:url(data:font/woff;base64,${font("Regular")})}@font-face{font-family:P;font-weight:500;src:url(data:font/woff;base64,${font("Medium")})}`;
/** Una composición de letra sobre una figura. */
async function compose(w, h, dpr, html) {
  await open();
  const p = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr });
  await p.setContent(html);
  await p.evaluate(() => document.fonts.ready);
  return { p, shot: () => p.screenshot() };
}

/** Mide lo que ocupa una figura vista desde su sitio y dice qué encuadre la deja centrada en 16:10, con un 7,5 % de aire por cada lado. */
function framing(id) {
  const { shot, marks = [] } = STATIONS[id] ?? { shot: { c: [0, 0, 0], w: 10, h: 6.5, yaw: -0.4, pitch: 0.15 } };
  const { yaw, pitch } = shot;
  const l = new Loom();
  FIGURES[id](l);
  const pts = l.made.flatMap(({ pts, o }) => ((o.light ?? 0.6) < 0.13 && !o.pearls ? [] : Array.from({ length: Math.ceil(pts.length / 9) }, (_, i) => pts.slice(i * 9, i * 9 + 3))));
  let [c, h] = [[...shot.c], shot.h];
  /** lo que ocupa, de 0 a 1: izquierda, derecha, arriba y abajo. Unas pocas bolitas sueltas no cuentan, y un rótulo sí */
  const box = () => {
    const [x, y] = [0, 1].map((k) => pts.map((p) => onScreen(p, { c, w: 0.01, h, yaw, pitch }, 1.6)[k]).sort((a, b) => a - b));
    const b = [x, y].flatMap((v) => [v[Math.round(v.length * 0.001)], v[Math.round((v.length - 1) * 0.999)]]);
    for (const [, p] of marks) {
      const [x, y] = onScreen(p, { c, w: 0.01, h, yaw, pitch }, 1.6);
      b.splice(0, 4, Math.min(b[0], x - 0.03), Math.max(b[1], x + 0.03), Math.min(b[2], y - 0.05), Math.max(b[3], y));
    }
    return b;
  };
  const [sy, cy, sp, cp] = [Math.sin(yaw), Math.cos(yaw), Math.sin(pitch), Math.cos(pitch)];
  const [X, Y] = [[cy, 0, -sy], [-sy * sp, cp, -cy * sp]];
  let size;
  for (let k = 0; k < 40; k++) {
    const [a, b, d, e] = box();
    size = [((b - a) * h * 1.6) / 0.85, ((e - d) * h) / 0.85];
    const [dx, dy] = [((a + b) / 2 - 0.5) * h * 1.6, (0.5 - (d + e) / 2) * h];
    c = c.map((v, i) => v + X[i] * dx + Y[i] * dy);
    h = Math.max(size[0] / 1.6, size[1]);
  }
  const n = (x) => +x.toFixed(2);
  return `"${id}": work(${n(size[0])}, ${n(size[1])}, ${yaw}, ${pitch}, [${c.map(n).join(", ")}]${marks.length ? ", …" : ""})`;
}

async function figures(ids) {
  const out = path.join(ROOT, "public/v2/figuras");
  fs.mkdirSync(out, { recursive: true });
  for (const id of ids) {
    const [w, h] = OWN[id];
    const f = path.join(out, `${id}.webp`);
    // la portada se ve a lo ancho de la pantalla; las demás, a la mitad de su tamaño
    const dpr = id === "portada" ? 1.35 : id === "portada-alta" ? 2.1 : 2;
    await webp(await shoot(id.replace("-alta", ""), w / dpr, h / dpr, dpr), f, 72);
    // la portada es lo primero que se descarga: también en pequeño, para portátiles
    if (id === "portada") await webp(await shoot(id, 1280, Math.round((1280 * h) / w), 1), f.replace(".webp", "-1280.webp"), 72);
    console.log(path.relative(ROOT, f), kb(f), "KB");
    note({ [`figura:${id}`]: figure(id) });
  }
}
async function covers(ids) {
  const out = path.join(ROOT, "public/v2/portadas");
  fs.mkdirSync(out, { recursive: true });
  // cada tamaño se dibuja para él: encogida, a una figura de puntos se le apagan los hilos
  const pair = async (id, name) => {
    const f = path.join(out, name);
    await webp(await shoot(id, 640, 400, 2), `${f}.webp`, 74);
    await webp(await shoot(id, 320, 200, 2), `${f}-640.webp`, 74);
    console.log(`portadas/${name}`, `${kb(`${f}.webp`)} y ${kb(`${f}-640.webp`)} KB`);
  };
  for (const id of ids) {
    await pair(id, id);
    await paper(id);
  }
  // la de un proyecto que todavía no tiene figura propia
  if (ids.length === workIds.length) await pair("automatizo", "reserva");
}
async function cards(list) {
  const out = path.join(ROOT, "public/v2/og");
  fs.mkdirSync(out, { recursive: true });
  for (const c of list) {
    const front = c.id === "portada";
    const bg = (await shoot(c.stop, 1200, 630, 1.25, { area: front ? [0, 1, 0.42, 1] : [0.44, 0.985, 0.07, 0.93] })).toString("base64");
    for (const lang of ["en", "es"]) {
      const { p, shot } = await compose(1200, 630, 1, `<style>${FACES}
      body{margin:0;width:1200px;height:630px;background:${front ? "" : `linear-gradient(90deg,${BLACK} 0 30%,${BLACK}cc 42%,transparent 56%),`}url(data:image/png;base64,${bg}) 0 0/1200px 630px;color:#f4f5f7;font-family:P;box-sizing:border-box;padding:56px 64px}
      p{margin:0;font:500 27px/1.2 P}h1{margin:${front ? 20 : 150}px 0 0;font:400 ${front ? 58 : 64}px/1.08 P;letter-spacing:-.03em;max-width:${front ? "17em" : "7.6em"};text-wrap:balance}h1.largo{margin-top:120px;font-size:50px;max-width:9.8em}h1+p{margin-top:24px;max-width:17em;font:400 28px/1.4 P;color:#b2b7c0;text-wrap:pretty}</style>
      <p>Carlos López Parga</p><h1>${text(c.title, lang)}</h1>${c.line ? `<p>${text(c.line, lang)}</p>` : ""}`);
      // un nombre que no cabe en dos líneas va más pequeño
      if (!front) await p.evaluate(() => { const h = document.querySelector("h1"); h.classList.toggle("largo", h.offsetHeight > 160); });
      const f = path.join(out, `${c.id}-${lang}.jpg`);
      await sharp(await shot()).jpeg({ quality: 88, mozjpeg: true }).toFile(f);
      await p.close();
      console.log(path.relative(ROOT, f), kb(f), "KB");
    }
    note({ [c.id]: print(c) });
  }
}
async function card() {
  // el anverso de la tarjeta: 85 × 55 mm a 305 ppp, sobre el mismo negro que la página
  const f = path.join(ROOT, "public/v2/papel/tarjeta.jpg");
  await sharp(await shoot("portada", 510, 330, 2, { area: [-0.02, 1.02, 0.04, 0.66] })).jpeg({ quality: 88, mozjpeg: true }).toFile(f);
  console.log(path.relative(ROOT, f), kb(f), "KB");
}
async function header() {
  // la cabecera del README, al doble de como se ve
  const bg = (await shoot("portada", 1280, 440, 2, { area: [0.38, 1.08, 0.08, 0.92] })).toString("base64");
  const { p, shot } = await compose(1280, 440, 2, `<style>${FACES}
  body{margin:0;width:1280px;height:440px;box-sizing:border-box;padding:64px 68px;color:#f4f5f7;font-family:P;background:linear-gradient(90deg,${BLACK} 0 34%,${BLACK}cc 44%,transparent 58%),url(data:image/png;base64,${bg}) 0 0/1280px 440px}
  p{margin:0;font:500 26px/1.2 P}h1{margin:52px 0 0;max-width:10.4em;font:400 52px/1.1 P;letter-spacing:-.03em}h1+p{margin-top:26px;font:400 21px/1.4 P;color:#b2b7c0}</style>
  <p>Carlos López Parga</p><h1>I turn manual operations into automated systems.</h1><p>Industrial Engineering at ETSII-UPM<br>Tech Operations at PropHero</p>`);
  const f = path.join(ROOT, "docs/hero.webp");
  await webp(await shot(), f, 84);
  await p.close();
  console.log(path.relative(ROOT, f), kb(f), "KB");
}

const [cmd, ...a] = process.argv.slice(2);
const some = (all) => (a[0] ? a[0].split(",") : all);
if (cmd === "faltan") {
  console.log(missing().join(","));
} else if (cmd === "proyecto") {
  const all = a[0] === "todo";
  const ids = all ? [...CARDS.map((c) => c.id), ...Object.keys(OWN).map((id) => `figura:${id}`)] : a[0] ? a[0].split(",") : missing();
  const own = ids.filter((id) => id.startsWith("figura:")).map((id) => id.slice(7));
  const rest = ids.filter((id) => !id.startsWith("figura:"));
  const odd = [...rest.filter((id) => !CARDS.some((c) => c.id === id)), ...own.filter((id) => !OWN[id])];
  if (odd.length) throw new Error(`No hay ficha de ${odd.join(", ")} en contenido/proyectos`);
  if (!ids.length) console.log("No falta ninguna imagen.");
  await figures(own);
  // si solo ha cambiado el texto, basta con la imagen de compartir
  await covers((a[0] ? rest : bare()).filter((id) => workIds.includes(id)));
  await cards(CARDS.filter((c) => rest.includes(c.id)));
  if (all) {
    await card();
    await header();
  }
} else if (cmd === "encuadre") for (const id of some(Object.keys(FIGURES).filter((id) => workIds.includes(id)))) console.log(framing(id));
else if (cmd === "figuras") await figures(some(Object.keys(OWN)));
else if (cmd === "portadas") await covers(some(workIds));
else if (cmd === "og") await cards(CARDS.filter((c) => !a[0] || a[0].split(",").includes(c.id)));
else if (cmd === "tarjeta") await card();
else if (cmd === "cabecera") await header();
else if (cmd === "papel") for (const id of some(workIds)) await paper(id);
else if (cmd === "banner") {
  // abajo a la izquierda va la foto de perfil: el texto se queda arriba y la figura, a la derecha
  const bg = (await shoot("portada", 1584, 396, 2, { area: [0.26, 1.04, 0.05, 0.95] })).toString("base64");
  for (const lang of ["en", "es"]) {
    const { p, shot } = await compose(1584, 396, 2, `<style>${FACES}
    body{margin:0;width:1584px;height:396px;box-sizing:border-box;padding:44px 60px;color:#f4f5f7;background:linear-gradient(90deg,${BLACK} 0 24%,${BLACK}cc 34%,transparent 48%),url(data:image/png;base64,${bg}) 0 0/1584px 396px}
    p{margin:0;max-width:11.4em;font:400 43px/1.12 P;letter-spacing:-.03em;text-wrap:balance}</style><p>${text(CARDS[0].title, lang)}</p>`);
    const f = path.join(a[0] ?? ".", `linkedin-${lang}.png`);
    await sharp(await shot()).png({ compressionLevel: 9, palette: false }).toFile(f);
    await p.close();
    console.log(f, kb(f), "KB");
  }
} else if (cmd === "foto") {
  const [ids, size, out] = a;
  const [w, h] = size.split("x").map(Number);
  for (const x of ids === "todas" ? Object.keys(STATIONS) : ids.split(",")) {
    const [id, t] = x.split("@");
    await sharp(await shoot(id, w, h, +(process.env.DPR || 1), t ? { t: +t } : {})).toFile(path.join(out, `${id}${t ? "@" + t : ""}.png`));
  }
} else if (cmd === "video") {
  const [id, size, secs, fps, out, ...vars] = a;
  const [w, h] = size.split("x").map(Number);
  const v = Object.fromEntries(vars.map((x) => x.split("=")));
  const n = Math.round(+secs * +fps);
  const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-r", fps, "-i", "-", "-an", "-c:v", "libx264", "-b:v", (v.kbps || "6000") + "k", "-preset", "slow", "-aq-mode", "3", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out], { stdio: ["pipe", "inherit", "inherit"] });
  for (let f = 0; f < n; f++) {
    const k = f / (n - 1);
    const img = await shoot(id, w / 1.5, h / 1.5, 1.5, { t: (STATIONS[id]?.at ?? 8) + f / +fps, turn: v.giro ? +v.giro * (k * k * (3 - 2 * k) - 0.5) : 0 }, "image/jpeg", 0.96);
    if (!ff.stdin.write(img)) await new Promise((ok) => ff.stdin.once("drain", ok));
  }
  ff.stdin.end();
  await new Promise((ok) => ff.on("close", ok));
  console.log(out, kb(out), "KB");
} else console.log("proyecto | faltan | figuras | portadas | papel | tarjeta | og | banner | cabecera | foto | encuadre | video");
await close();
