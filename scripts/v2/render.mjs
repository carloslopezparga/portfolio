/**
 * Saca imágenes y vídeos del 3D de la v2 desde su propio código, fotograma a fotograma (el reloj lo lleva el script, así que
 * el resultado no depende de lo rápido que sea el equipo).
 *
 *   npm i --no-save esbuild playwright        (no son dependencias de la web)
 *   node scripts/v2/render.mjs fotos [parada,parada]                 → public/v2/figuras/<parada>-{h,v}.webp
 *   node scripts/v2/render.mjs foto <parada[,parada]> <WxH> <carpeta> → una por parada, para mirar
 *   node scripts/v2/render.mjs og                                     → public/v2/og-{en,es}.jpg
 *   node scripts/v2/render.mjs video <parada> <WxH> <seg> <fps> <salida.mp4> [hasta=<parada>] [pausa=0.5] [kbps=1800]
 *
 * HEX='{"signal":"#ffffff"}' prueba otro color sin tocar el código (components/v2/world/util.ts).
 * CHROME=/ruta/chrome para usar un navegador ya instalado. Para los vídeos hace falta ffmpeg.
 */
import { spawn } from "node:child_process";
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

const STATIONS = ["portada", "detecto", "automatizo", "mido", "prophero", "lalala", "induforum", "classy", "motionforge", "quant", "oleacarb", "contacto"];
/** el segundo en el que cada figura se lee mejor */
const AT = { portada: 12, detecto: 18.6, automatizo: 12, mido: 9, prophero: 3, lalala: 3, induforum: 3, classy: 3, motionforge: 4, quant: 5.4, oleacarb: 8, contacto: 1.6 };

const entry = `
import { World } from "${ROOT}/components/v2/world/engine";
import { STATIONS } from "${ROOT}/components/v2/stops";
import { HEX } from "${ROOT}/components/v2/world/util";
Object.assign(HEX, ${process.env.HEX || "{}"});
window.boot = (w, h, tier) => { const canvas = document.querySelector("canvas"); canvas.style.cssText = "display:block;width:"+w+"px;height:"+h+"px";
  const W = new World({ canvas, tier, capture: true }); W.resize(w, h, 1); window.W = W; };
window.at = (id, t) => { const W = window.W; W.u = W.target = STATIONS.indexOf(id); W.still(t); };
window.marks = () => { const W = window.W, o = []; W.onMark = (id, x, y, s) => s > 0.5 && o.push([id, +(x * 100).toFixed(2), +(y * 100).toFixed(2)]); W.frame(0); W.onMark = undefined; return o; };
window.step = (dt, u) => { if (u !== undefined) window.W.u = window.W.target = u; window.W.frame(dt); };
`;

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
const grab = async (p, type = "image/png", q = 1) => Buffer.from((await p.evaluate(([t, q]) => document.querySelector("canvas").toDataURL(t, q), [type, q])).split(",")[1], "base64");

/** Recorrido por varias paradas: en cada una se queda un rato (pausa, de 0 a 1) y viaja el resto. */
const trip = (q, span, hold) => {
  const x = Math.min(0.99999, q) * (span + hold);
  const i = Math.min(span, Math.floor(x));
  return i >= span ? span : i + Math.max(0, (x - i - hold) / (1 - hold));
};

const [cmd, ...a] = process.argv.slice(2);
if (cmd === "fotos") {
  const ids = a[0] ? a[0].split(",") : STATIONS;
  const out = path.join(ROOT, "public/v2/figuras");
  fs.mkdirSync(out, { recursive: true });
  // los rótulos de cada foto (% del ancho y del alto), para components/v2/Stage.tsx
  const MARKS = path.join(ROOT, "components/v2/marks.json");
  const marks = fs.existsSync(MARKS) ? JSON.parse(fs.readFileSync(MARKS, "utf8")) : {};
  for (const [k, w, h, q] of [["h", 1920, 1200, 80], ["v", 828, 1792, 78]]) {
    const { p, close } = await open(w, h);
    for (const id of ids) {
      await p.evaluate(([i, t]) => window.at(i, t), [id, AT[id]]);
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
} else if (cmd === "og") {
  // la portada con el nombre y el titular encima, en la misma letra que la web
  const { p, close } = await open(1200, 630);
  await p.evaluate((t) => { window.at("portada", t); const v = window.W.views[0]; Object.assign(v, { sy: 0.2, d: v.d * 0.98 }); window.W.still(t); }, AT.portada);
  const bg = (await grab(p, "image/png")).toString("base64");
  const font = (w) => fs.readFileSync(path.join(ROOT, `assets/og/IBMPlexSans-${w}.woff`)).toString("base64");
  for (const [lang, title] of [["en", "I turn manual operations into automated systems."], ["es", "Convierto operaciones manuales en sistemas automatizados."]]) {
    await p.setContent(`<style>@font-face{font-family:P;font-weight:400;src:url(data:font/woff;base64,${font("Regular")})}@font-face{font-family:P;font-weight:500;src:url(data:font/woff;base64,${font("Medium")})}
      body{margin:0;width:1200px;height:630px;background:url(data:image/png;base64,${bg});color:#eef2f7;font-family:P;box-sizing:border-box;padding:56px 64px}p{margin:0 0 20px;font:500 27px/1.2 P}h1{margin:0;font:400 58px/1.08 P;letter-spacing:-.03em;max-width:17em;text-wrap:balance}</style><p>Carlos López Parga</p><h1>${title}</h1>`);
    await p.evaluate(() => document.fonts.ready);
    const f = path.join(ROOT, `public/v2/og-${lang}.jpg`);
    await sharp(await p.screenshot()).jpeg({ quality: 88, mozjpeg: true }).toFile(f);
    console.log(path.relative(ROOT, f), Math.round(fs.statSync(f).size / 1024) + " KB");
  }
  await close();
} else if (cmd === "foto") {
  const [ids, size, out] = a;
  const [w, h] = size.split("x").map(Number);
  const { p, close } = await open(w, h, process.env.TIER || "high");
  for (const x of ids.split(",")) {
    const [id, t] = x.split("@");
    await p.evaluate(([i, t]) => window.at(i, t), [id, t ? +t : AT[id]]);
    await sharp(await grab(p)).toFile(path.join(out, `${id}${t ? "@" + t : ""}.png`));
  }
  await close();
} else if (cmd === "video") {
  const [id, size, secs, fps, out, ...vars] = a;
  const [w, h] = size.split("x").map(Number);
  const v = Object.fromEntries(vars.map((x) => x.split("=")));
  const { p, close } = await open(w, h);
  const i = STATIONS.indexOf(id);
  const span = v.hasta ? STATIONS.indexOf(v.hasta) - i : 0;
  const n = Math.round(+secs * +fps);
  const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-r", fps, "-i", "-", "-an", "-c:v", "libx264", "-b:v", (v.kbps || "1800") + "k", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out], { stdio: ["pipe", "inherit", "inherit"] });
  await p.evaluate(([id, t]) => window.at(id, t), [id, v.t0 ? +v.t0 : AT[id]]);
  // el grano de la web evita el bandeado, pero en vídeo solo engorda el archivo
  await p.evaluate(() => (window.W.post.out.uniforms.uGrain.value = 0));
  if (v.entra) await p.evaluate(() => { const W = window.W; W.e = 0; for (const f of W.built.values()) for (const m of f.mats) m.u.uShow.value = 0; });
  for (let f = 0; f < n; f++) {
    await p.evaluate(([dt, u]) => window.step(dt, u), [1 / +fps, i + (span ? trip(f / (n - 1), span, v.pausa ? +v.pausa : 0) : 0)]);
    if (!ff.stdin.write(await grab(p, "image/jpeg", 0.96))) await new Promise((ok) => ff.stdin.once("drain", ok));
  }
  ff.stdin.end();
  await new Promise((ok) => ff.on("close", ok));
  await close();
  console.log(out, Math.round(fs.statSync(out).size / 1024) + " KB");
} else console.log("fotos | foto | og | video");
