/**
 * Saca imágenes y vídeos del 3D de la v2 desde su propio código, fotograma a fotograma (el reloj lo lleva el script, así que
 * el resultado no depende de lo rápido que sea el equipo).
 *
 *   npm i --no-save esbuild playwright        (no son dependencias de la web)
 *   node scripts/v2/render.mjs proyecto [proyecto,proyecto]           → todo lo de un proyecto: fotos, portada, giro, imagen de compartir y hoja del PDF. Sin nombres, lo que falte
 *   node scripts/v2/render.mjs proyecto todo                          → todas las imágenes de la web, de cero: cuando cambia el acento o la luz (unos veinte minutos)
 *   node scripts/v2/render.mjs faltan                                 → los que no tienen alguna imagen, o han cambiado de nombre o de frase
 *   node scripts/v2/render.mjs fotos [parada,parada]                 → public/v2/figuras/<parada>-{h,v}.webp
 *   node scripts/v2/render.mjs portadas [proyecto,proyecto]           → public/v2/portadas/<proyecto>{,-640}.webp
 *   node scripts/v2/render.mjs papel [proyecto,proyecto]              → public/v2/papel/<proyecto>{,-captura}.jpg: lo mismo, y la primera captura, para el PDF
 *   node scripts/v2/render.mjs tarjeta                                → public/v2/papel/tarjeta.jpg: el anverso de la tarjeta
 *   node scripts/v2/render.mjs giros [proyecto,proyecto]              → public/v2/portadas/<proyecto>.mp4: la portada al pasar el ratón
 *   node scripts/v2/render.mjs foto <parada[@segundo],…> <WxH> <carpeta> → una por parada, para mirar (FONDO=1: como portada)
 *   node scripts/v2/render.mjs og [portada,proyecto,proyectos,puesto-ai,nota-edge,cifras,encaje,probar,minuto,preguntas,problemas,dossier] → public/v2/og/<página>-{en,es}.jpg: lo que se ve al compartir el enlace
 *   node scripts/v2/render.mjs banner <carpeta>                       → linkedin-{en,es}.png: la portada para el perfil de LinkedIn (1584 × 396, al doble)
 *   node scripts/v2/render.mjs cabecera                               → docs/hero.webp: la cabecera del README
 *   node scripts/v2/render.mjs video <parada> <WxH> <seg> <fps> <salida.mp4> [hasta=<parada>] [pausa=0.5] [kbps=1800]
 *
 * HEX='{"signal":"#ffffff"}' prueba otro color sin tocar el código (components/v2/world/util.ts).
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

/** Las paradas de la portada, los proyectos, los puestos y las notas, leídos del propio código. */
async function lists() {
  const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "v2-")), "l.mjs");
  await esbuild.build({ stdin: { contents: `export { HOME, INNER } from "./components/v2/stops"; export { works, workIds } from "./content/projects"; export { roles } from "./content/roles"; export { chapters, leadOf } from "./content/chapters"; export { notes } from "./content/notes"; export { v2 } from "./content/v2"; export { minute } from "./content/minute"; export { interview, questions } from "./content/questions"; export { problems, solved } from "./content/problems";`, resolveDir: ROOT, loader: "ts" }, bundle: true, format: "esm", platform: "node", outfile: out, alias: { "@": ROOT }, logLevel: "error" });
  return import(out);
}
const { HOME, INNER, works, workIds, roles, chapters, leadOf, notes, v2, minute, interview, questions, problems, solved } = await lists();
const STATIONS = [...HOME, ...INNER, ...workIds];
/** el segundo en el que cada figura se lee mejor (las demás, a los 8) */
const AT = { portada: 12, detecto: 18.6, automatizo: 12, metodo: 12, etsii: 7, estudios: 7, prophero: 3, lalala: 3, induforum: 3, classy: 3, contacto: 1.6, "quant-vol-stack": 5.4, "payout-system": 9, "weekly-report": 6.4, "leadership-brief": 17, motionforge: 9.6, "handover-demo": 1.6, "github-profile": 9.5, "office-3d": 3, "cs50-ai": 2.4 };
const when = (id) => AT[id] ?? 8;

const entry = `
import { World } from "${ROOT}/components/v2/world/engine";
import { figureOf } from "${ROOT}/components/v2/world/stations";
import { HEX } from "${ROOT}/components/v2/world/util";
Object.assign(HEX, ${process.env.HEX || "{}"});
window.boot = (w, h, tier) => { const canvas = document.querySelector("canvas"); canvas.style.cssText = "display:block;width:"+w+"px;height:"+h+"px";
  const W = new World({ canvas, tier, capture: true }); W.resize(w, h, 1); window.W = W; };
window.at = async (ids, t, area) => { const W = window.W; ids = [].concat(ids); W.area = area; for (const id of ids) await W.load(figureOf(id)); await W.route(ids, 0); W.still(t); };
window.marks = () => { const W = window.W, o = []; W.onMark = (id, x, y, s) => s > 0.5 && o.push([id, +(x * 100).toFixed(2), +(y * 100).toFixed(2)]); W.frame(0); W.onMark = undefined; return o; };
window.step = (dt, u) => { if (u !== undefined) window.W.u = window.W.target = u; window.W.frame(dt); };
// fondo liso, del mismo azul que la página: se busca el color que, después de la curva de película, da ese
window.flat = (rgb) => { const W = window.W, c = W.post.comp.uniforms, gl = W.renderer.getContext(), px = new Uint8Array(4), x = [0.004, 0.006, 0.01];
  W.post.out.uniforms.uGrain.value = 0;
  for (let k = 0; k < 24; k++) { for (const u of ["A", "B", "C"]) c[u].value.setRGB(...x); W.frame(0); gl.readPixels(2, 2, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); for (let i = 0; i < 3; i++) x[i] *= Math.min(1.6, Math.max(0.6, ((rgb[i] + 1.5) / (px[i] + 1.5)) ** 1.1)); } return [...px]; };
`;

/** Las imágenes del dossier. En JPEG, que es lo que un PDF lleva dentro sin recomprimir: con las WebP pesaría diez veces más. */
async function paper(id) {
  const out = path.join(ROOT, "public/v2/papel");
  fs.mkdirSync(out, { recursive: true });
  const shot = works.find((w) => w.id === id).shots?.[0].id;
  for (const [from, to, width] of [[`portadas/${id}.webp`, `${id}.jpg`, 960], ...(shot ? [[`capturas/${id}/${shot}.webp`, `${id}-captura.jpg`, 1280]] : [])]) {
    // un proyecto nuevo todavía no tiene su portada: se hace después, con lo demás
    if (!fs.existsSync(path.join(ROOT, "public/v2", from))) continue;
    await sharp(path.join(ROOT, "public/v2", from)).resize(width).jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(out, to));
    console.log(`papel/${to}`, Math.round(fs.statSync(path.join(out, to)).size / 1024), "KB");
  }
}

async function open(w, h, tier = "high") {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "v2-"));
  fs.writeFileSync(path.join(tmp, "entry.ts"), entry);
  await esbuild.build({ entryPoints: [path.join(tmp, "entry.ts")], bundle: true, outfile: path.join(tmp, "b.js"), format: "iife", target: "es2022", nodePaths: [path.join(ROOT, "node_modules")], alias: { "@": ROOT }, logLevel: "error" });
  const srv = http.createServer((q, r) => {
    if (q.url === "/b.js") return r.writeHead(200).end(fs.readFileSync(path.join(tmp, "b.js")));
    r.writeHead(200, { "content-type": "text/html" }).end('<!doctype html><body style="margin:0"><canvas></canvas><script src="/b.js"></script>');
  });
  await new Promise((ok) => srv.listen(0, "127.0.0.1", ok));
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ["--no-sandbox", "--use-gl=angle", "--use-angle=" + (process.env.ANGLE || "swiftshader"), "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const p = await b.newPage({ viewport: { width: w, height: h } });
  p.on("pageerror", (e) => console.error(e.message));
  p.on("console", (m) => m.type() === "error" && console.error(m.text().slice(0, 1500)));
  await p.goto(`http://127.0.0.1:${srv.address().port}/`);
  await p.evaluate(([w, h, t]) => window.boot(w, h, t), [w, h, tier]);
  return { p, close: async () => (await b.close(), srv.close(), fs.rmSync(tmp, { recursive: true, force: true })) };
}
/** El azul de la página (--navy en app/v2/v2.css) y el hueco de la figura en su portada. */
const NAVY = [8, 13, 22];
const COVER = [0.05, 0.95, 0.05, 0.95];
const grab = async (p, type = "image/png", q = 1) => Buffer.from((await p.evaluate(([t, q]) => document.querySelector("canvas").toDataURL(t, q), [type, q])).split(",")[1], "base64");

/** Recorrido por varias paradas: en cada una se queda un rato (pausa, de 0 a 1) y viaja el resto. */
const trip = (q, span, hold) => {
  const x = Math.min(0.99999, q) * (span + hold);
  const i = Math.min(span, Math.floor(x));
  return i >= span ? span : i + Math.max(0, (x - i - hold) / (1 - hold));
};

const text = (x, lang) => (typeof x === "string" ? x : x[lang]);
/** Lo que se ve al compartir un enlace: la figura a la derecha y, encima, de qué va la página, en la misma letra que la web. */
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
/** El texto con el que se hizo cada una, para saber cuáles se han quedado viejas. */
const OG = path.join(ROOT, "scripts/v2/og.json");
const print = (c) => createHash("sha1").update(JSON.stringify([c.stop, c.title, c.line ?? ""])).digest("hex").slice(0, 10);
const made = () => (fs.existsSync(OG) ? JSON.parse(fs.readFileSync(OG, "utf8")) : {});

/** Las imágenes que tiene que tener cada proyecto para salir completo. */
const FILES = (w) => [`figuras/${w.id}-h.webp`, `figuras/${w.id}-v.webp`, `portadas/${w.id}.webp`, `portadas/${w.id}-640.webp`, `portadas/${w.id}.mp4`, `og/${w.id}-en.jpg`, `og/${w.id}-es.jpg`, `papel/${w.id}.jpg`, ...(w.shots?.length ? [`papel/${w.id}-captura.jpg`] : [])];
const bare = () => works.filter((w) => FILES(w).some((f) => !fs.existsSync(path.join(ROOT, "public/v2", f)))).map((w) => w.id);
/** Lo que falta: proyectos sin alguna imagen, y tarjetas de compartir cuyo texto ha cambiado. */
const missing = () => [...new Set([...bare(), ...CARDS.filter((c) => made()[c.id] !== print(c)).map((c) => c.id)])];

const [cmd, ...a] = process.argv.slice(2);
if (cmd === "faltan") {
  console.log(missing().join(","));
} else if (cmd === "proyecto") {
  const all = a[0] === "todo";
  const ids = all ? CARDS.map((c) => c.id) : a[0] ? a[0].split(",") : missing();
  const odd = ids.filter((id) => !CARDS.some((c) => c.id === id));
  if (odd.length) throw new Error(`No hay ficha de ${odd.join(", ")} en contenido/proyectos`);
  if (!ids.length) console.log("No falta ninguna imagen.");
  // si solo ha cambiado el texto, basta con la imagen de compartir
  const full = a[0] ? ids.filter((id) => workIds.includes(id)) : bare();
  for (const [c, list] of [["fotos", all ? STATIONS : full], ["portadas", full], ["giros", full], ["og", ids], ...(all ? [["tarjeta", [""]], ["cabecera", [""]]] : [])]) {
    if (!list.length) continue;
    const code = await new Promise((ok) => spawn(process.execPath, [fileURLToPath(import.meta.url), c, list.join(",")], { stdio: "inherit" }).on("close", ok));
    if (code) process.exit(code);
  }
} else if (cmd === "fotos") {
  const ids = a[0] ? a[0].split(",") : STATIONS;
  const out = path.join(ROOT, "public/v2/figuras");
  fs.mkdirSync(out, { recursive: true });
  // los rótulos de cada foto (% del ancho y del alto), para components/v2/Stage.tsx
  const MARKS = path.join(ROOT, "components/v2/marks.json");
  const marks = fs.existsSync(MARKS) ? JSON.parse(fs.readFileSync(MARKS, "utf8")) : {};
  for (const [k, w, h, q] of [["h", 1920, 1200, 80], ["v", 828, 1792, 78]]) {
    const { p, close } = await open(w, h);
    for (const id of ids) {
      await p.evaluate(([i, t]) => window.at(i, t), [id, when(id)]);
      const m = await p.evaluate(() => window.marks());
      if (m.length) (marks[id] ??= {})[k] = m;
      const f = path.join(out, `${id}-${k}.webp`);
      await sharp(await grab(p)).webp({ quality: q, effort: 6, smartSubsample: true }).toFile(f);
      console.log(path.relative(ROOT, f), Math.round(fs.statSync(f).size / 1024) + " KB");
      // la portada es lo primero que se descarga: también en pequeño, para portátiles
      if (id === "portada" && k === "h") await sharp(f).resize(1280).webp({ quality: 78, effort: 6, smartSubsample: true }).toFile(f.replace(".webp", "-1280.webp"));
    }
    await close();
  }
  fs.writeFileSync(MARKS, JSON.stringify(marks) + "\n");
} else if (cmd === "portadas") {
  const out = path.join(ROOT, "public/v2/portadas");
  fs.mkdirSync(out, { recursive: true });
  const kb = (f) => Math.round(fs.statSync(f).size / 1024);
  const ids = a[0] ? a[0].split(",") : workIds;
  const { p, close } = await open(1280, 960);
  for (const id of ids) {
    await p.evaluate(([i, t, area]) => window.at(i, t, area), [id, when(id), COVER]);
    await p.evaluate((c) => window.flat(c), NAVY);
    const f = path.join(out, id);
    const img = await grab(p);
    await sharp(img).webp({ quality: 82, effort: 6, smartSubsample: true }).toFile(f + ".webp");
    await sharp(img).resize(640).webp({ quality: 80, effort: 6, smartSubsample: true }).toFile(f + "-640.webp");
    console.log(id, `${kb(f + ".webp")} y ${kb(f + "-640.webp")} KB`);
    await paper(id);
  }
  await close();
} else if (cmd === "tarjeta") {
  // el anverso de la tarjeta: 85 × 55 mm a 305 ppp, sobre el mismo azul que la página
  const { p, close } = await open(1020, 660);
  await p.evaluate(([t, area]) => window.at("portada", t, area), [when("portada"), [-0.02, 1.02, 0.06, 0.62]]);
  await p.evaluate((c) => window.flat(c), NAVY);
  const f = path.join(ROOT, "public/v2/papel/tarjeta.jpg");
  await sharp(await grab(p)).jpeg({ quality: 86, mozjpeg: true }).toFile(f);
  console.log(path.relative(ROOT, f), Math.round(fs.statSync(f).size / 1024), "KB");
  await close();
} else if (cmd === "papel") {
  for (const id of a[0] ? a[0].split(",") : workIds) await paper(id);
} else if (cmd === "giros") {
  // empieza en la misma imagen que la portada y la cámara rodea la figura mientras trabaja
  const [W, H, FPS, N] = [720, 540, 30, 84];
  /** cuánto gira, en radianes; las que de frente no se entienden giran menos, o al revés */
  const TURN = { "cs50-ai": -0.3, motionforge: 0.25 };
  const ids = a[0] ? a[0].split(",") : workIds;
  const { p, close } = await open(W, H);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "v2-giro-"));
  for (const id of ids) {
    await p.evaluate(([i, t, area]) => window.at(i, t, area), [id, when(id), COVER]);
    await p.evaluate((c) => window.flat(c), NAVY);
    await p.evaluate(() => (window.yaw0 = window.W.views[0].yaw));
    for (let f = 0; f < N; f++) {
      const k = f / (N - 1);
      await p.evaluate(([dt, turn]) => ((window.W.views[0].yaw = window.yaw0 + turn), window.step(dt)), [f ? 1 / FPS : 0, (TURN[id] ?? 0.5) * k * k * (3 - 2 * k)]);
      fs.writeFileSync(path.join(tmp, `${String(f).padStart(3, "0")}.png`), await grab(p));
    }
    const out = path.join(ROOT, "public/v2/portadas", id + ".mp4");
    // aq-mode 3: los bits, a las zonas oscuras, que es donde se notarían los escalones
    await new Promise((ok, no) => spawn("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(FPS), "-i", path.join(tmp, "%03d.png"), "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-pix_fmt", "yuv420p", "-c:v", "libx264", "-crf", "30", "-preset", "slower", "-aq-mode", "3", "-bf", "5", "-movflags", "+faststart", out], { stdio: "inherit" }).on("close", (c) => (c ? no(new Error("ffmpeg")) : ok())));
    console.log(id, Math.round(fs.statSync(out).size / 1024), "KB");
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  await close();
} else if (cmd === "og") {
  const cards = CARDS.filter((c) => !a[0] || a[0].split(",").includes(c.id));
  const out = path.join(ROOT, "public/v2/og");
  fs.mkdirSync(out, { recursive: true });
  const font = (w) => fs.readFileSync(path.join(ROOT, `assets/og/IBMPlexSans-${w}.woff`)).toString("base64");
  const { p, close } = await open(1200, 630);
  const page = await p.context().browser().newPage({ viewport: { width: 1200, height: 630 } });
  for (const c of cards) {
    const front = c.id === "portada";
    await p.evaluate(([i, t, area]) => window.at(i, t, area), [c.stop, when(c.stop), front ? undefined : [0.47, 0.98, 0.1, 0.9]]);
    if (front) await p.evaluate((t) => (Object.assign(window.W.views[0], { sy: 0.2, d: window.W.views[0].d * 0.98 }), window.W.still(t)), when(c.stop));
    const bg = (await grab(p, "image/png")).toString("base64");
    for (const lang of ["en", "es"]) {
      await page.setContent(`<style>@font-face{font-family:P;font-weight:400;src:url(data:font/woff;base64,${font("Regular")})}@font-face{font-family:P;font-weight:500;src:url(data:font/woff;base64,${font("Medium")})}
      body{margin:0;width:1200px;height:630px;background:${front ? "" : "linear-gradient(90deg,#080d16 0 26%,#080d16cc 40%,transparent 58%),"}url(data:image/png;base64,${bg});color:#eef2f7;font-family:P;box-sizing:border-box;padding:56px 64px}
      p{margin:0;font:500 27px/1.2 P}h1{margin:${front ? 20 : 150}px 0 0;font:400 ${front ? 58 : 64}px/1.08 P;letter-spacing:-.03em;max-width:${front ? "17em" : "7.6em"};text-wrap:balance}h1.largo{margin-top:120px;font-size:50px;max-width:9.8em}h1+p{margin-top:24px;max-width:17em;font:400 28px/1.4 P;color:#b6c1cf;text-wrap:pretty}</style>
      <p>Carlos López Parga</p><h1>${text(c.title, lang)}</h1>${c.line ? `<p>${text(c.line, lang)}</p>` : ""}`);
      await page.evaluate(() => document.fonts.ready);
      // un nombre que no cabe en dos líneas va más pequeño
      if (!front) await page.evaluate(() => { const h = document.querySelector("h1"); h.classList.toggle("largo", h.offsetHeight > 160); });
      const f = path.join(out, `${c.id}-${lang}.jpg`);
      await sharp(await page.screenshot()).jpeg({ quality: 86, mozjpeg: true }).toFile(f);
      console.log(path.relative(ROOT, f), Math.round(fs.statSync(f).size / 1024) + " KB");
    }
  }
  fs.writeFileSync(OG, JSON.stringify(Object.fromEntries(CARDS.map((c) => [c.id, cards.includes(c) ? print(c) : made()[c.id]]).filter(([, v]) => v)), null, 1) + "\n");
  await close();
} else if (cmd === "cabecera") {
  // la cabecera del README, al doble de como se ve
  const { p, close } = await open(2560, 880);
  await p.evaluate(([t, area]) => window.at("portada", t, area), [when("portada"), [0.42, 1.05, 0.06, 0.94]]);
  const bg = (await grab(p, "image/png")).toString("base64");
  const page = await p.context().browser().newPage({ viewport: { width: 1280, height: 440 }, deviceScaleFactor: 2 });
  const font = (w) => fs.readFileSync(path.join(ROOT, `assets/og/IBMPlexSans-${w}.woff`)).toString("base64");
  await page.setContent(`<style>@font-face{font-family:P;font-weight:400;src:url(data:font/woff;base64,${font("Regular")})}@font-face{font-family:P;font-weight:500;src:url(data:font/woff;base64,${font("Medium")})}
  body{margin:0;width:1280px;height:440px;box-sizing:border-box;padding:64px 68px;color:#eef2f7;font-family:P;background:linear-gradient(90deg,#080d16 0 36%,#080d16cc 46%,transparent 62%),url(data:image/png;base64,${bg}) 0 0/1280px 440px}
  p{margin:0;font:500 26px/1.2 P}h1{margin:52px 0 0;max-width:10.4em;font:400 52px/1.1 P;letter-spacing:-.03em}h1+p{margin-top:26px;font:400 21px/1.4 P;color:#b6c1cf}</style>
  <p>Carlos López Parga</p><h1>I turn manual operations into automated systems.</h1><p>Industrial Engineering at ETSII-UPM<br>Tech Operations at PropHero</p>`);
  await page.evaluate(() => document.fonts.ready);
  const f = path.join(ROOT, "docs/hero.webp");
  await sharp(await page.screenshot()).webp({ quality: 84, effort: 6, smartSubsample: true }).toFile(f);
  console.log(path.relative(ROOT, f), Math.round(fs.statSync(f).size / 1024) + " KB");
  await close();
} else if (cmd === "banner") {
  // abajo a la izquierda va la foto de perfil: el texto se queda arriba y la figura, a la derecha
  const { p, close } = await open(3168, 792);
  await p.evaluate(([t, area]) => window.at("portada", t, area), [when("portada"), [0.3, 1.03, 0.04, 0.96]]);
  const bg = (await grab(p, "image/png")).toString("base64");
  const page = await p.context().browser().newPage({ viewport: { width: 1584, height: 396 }, deviceScaleFactor: 2 });
  const font = (w) => fs.readFileSync(path.join(ROOT, `assets/og/IBMPlexSans-${w}.woff`)).toString("base64");
  for (const lang of ["en", "es"]) {
    await page.setContent(`<style>@font-face{font-family:P;font-weight:400;src:url(data:font/woff;base64,${font("Regular")})}
    body{margin:0;width:1584px;height:396px;box-sizing:border-box;padding:44px 60px;color:#eef2f7;background:linear-gradient(90deg,#080d16 0 24%,#080d16cc 34%,transparent 48%),url(data:image/png;base64,${bg}) 0 0/1584px 396px}
    p{margin:0;max-width:11.4em;font:400 43px/1.12 P;letter-spacing:-.03em;text-wrap:balance}</style><p>${text(CARDS[0].title, lang)}</p>`);
    await page.evaluate(() => document.fonts.ready);
    const f = path.join(a[0] ?? ".", `linkedin-${lang}.png`);
    await sharp(await page.screenshot()).png({ compressionLevel: 9, palette: false }).toFile(f);
    console.log(f, Math.round(fs.statSync(f).size / 1024) + " KB");
  }
  await close();
} else if (cmd === "foto") {
  const [ids, size, out] = a;
  const [w, h] = size.split("x").map(Number);
  const { p, close } = await open(w, h, process.env.TIER || "high");
  for (const x of ids.split(",")) {
    const [id, t] = x.split("@");
    await p.evaluate(([i, t, area]) => window.at(i, t, area), [id, t ? +t : when(id), process.env.FONDO ? COVER : undefined]);
    if (process.env.FONDO) await p.evaluate((c) => window.flat(c), NAVY);
    await sharp(await grab(p)).toFile(path.join(out, `${id}${t ? "@" + t : ""}.png`));
  }
  await close();
} else if (cmd === "video") {
  const [id, size, secs, fps, out, ...vars] = a;
  const [w, h] = size.split("x").map(Number);
  const v = Object.fromEntries(vars.map((x) => x.split("=")));
  const { p, close } = await open(w, h);
  const ids = v.hasta ? HOME.slice(HOME.indexOf(id), HOME.indexOf(v.hasta) + 1) : [id];
  const span = ids.length - 1;
  const n = Math.round(+secs * +fps);
  const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-r", fps, "-i", "-", "-an", "-c:v", "libx264", "-b:v", (v.kbps || "1800") + "k", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out], { stdio: ["pipe", "inherit", "inherit"] });
  await p.evaluate(([ids, t]) => window.at(ids, t), [ids, v.t0 ? +v.t0 : when(id)]);
  // el grano de la web evita el bandeado, pero en vídeo solo engorda el archivo
  await p.evaluate(() => (window.W.post.out.uniforms.uGrain.value = 0));
  if (v.entra) await p.evaluate(() => { const W = window.W; W.e = 0; for (const f of W.built.values()) for (const m of f.mats) m.u.uShow.value = 0; });
  for (let f = 0; f < n; f++) {
    await p.evaluate(([dt, u]) => window.step(dt, u), [1 / +fps, (span ? trip(f / (n - 1), span, v.pausa ? +v.pausa : 0) : 0)]);
    if (!ff.stdin.write(await grab(p, "image/jpeg", 0.96))) await new Promise((ok) => ff.stdin.once("drain", ok));
  }
  ff.stdin.end();
  await new Promise((ok) => ff.on("close", ok));
  await close();
  console.log(out, Math.round(fs.statSync(out).size / 1024) + " KB");
} else console.log("proyecto | faltan | fotos | portadas | papel | tarjeta | giros | foto | og | banner | cabecera | video");
