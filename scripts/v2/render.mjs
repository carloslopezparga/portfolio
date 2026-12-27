/**
 * Saca imágenes y bucles de la maqueta de la v2 desde su propio código, fotograma a fotograma (el reloj lo lleva el script,
 * así que el resultado no depende de lo rápido que sea el equipo).
 *
 *   npm i --no-save esbuild playwright        (no son dependencias de la web)
 *   node scripts/v2/render.mjs fotos [parada,parada]      → public/v2/maqueta/<parada>-{h,v}.webp
 *   node scripts/v2/render.mjs og                          → public/v2/og.jpg
 *   node scripts/v2/render.mjs bucle <parada> <WxH> <seg> <fps> <salida.mp4> [t0] [var=valor…]
 *
 * Variables del bucle: hasta=<parada> pausa=0.5 (recorrido), fundido=1 (cierra el bucle), tarea=1, rotulo=0, crf=24.
 * LOOK='{"hour":0.86}' prueba otro ambiente sin tocar el código (components/v2/world/look.ts).
 * CHROME=/ruta/chrome para usar un navegador ya instalado. Hace falta ffmpeg para los bucles.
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

const STATIONS = ["planta", "linea", "prophero", "lalala", "induforum", "classy", "motionforge", "quant", "oleacarb", "almacen", "escuela", "dana", "muelle"];
/** el segundo de cada parada en el que su escena se lee mejor */
const AT = { planta: 6, linea: 6, prophero: 4, lalala: 3.2, induforum: 6, classy: 3, motionforge: 7.4, quant: 7.6, oleacarb: 5, almacen: 5.4, escuela: 8, dana: 5, muelle: 3 };

const entry = `
import { World } from "${ROOT}/components/v2/world/engine";
import { STATIONS } from "${ROOT}/components/v2/world/shots";
import { LOOK } from "${ROOT}/components/v2/world/look";
Object.assign(LOOK, ${process.env.LOOK || "{}"});
window.boot = (w, h, tier, ids) => { const canvas = document.querySelector("canvas"); canvas.style.cssText = "display:block;width:"+w+"px;height:"+h+"px";
  const W = new World({ canvas, tier, capture: true }); W.signAt = -1; ids.forEach((i) => W.build(i)); W.resize(w, h, 1); window.W = W; };
window.at = (id, t, du) => { const W = window.W; W.time = t; W.u = W.target = STATIONS.indexOf(id) + (du || 0); W.frame(0); };
window.step = (dt) => { window.W.frame(dt); };
`;

async function open(w, h) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "v2-"));
  fs.writeFileSync(path.join(tmp, "entry.ts"), entry);
  await esbuild.build({ entryPoints: [path.join(tmp, "entry.ts")], bundle: true, outfile: path.join(tmp, "b.js"), format: "iife", target: "es2022", nodePaths: [path.join(ROOT, "node_modules")], alias: { "@": ROOT }, logLevel: "error" });
  const srv = http.createServer((q, r) => {
    const u = decodeURIComponent(q.url.split("?")[0]);
    const f = u === "/" ? null : u === "/b.js" ? path.join(tmp, "b.js") : path.join(ROOT, "public", path.normalize(u));
    if (!f) return r.writeHead(200, { "content-type": "text/html" }).end('<!doctype html><body style="margin:0"><canvas></canvas><script src="/b.js"></script>');
    fs.readFile(f, (e, d) => (e ? r.writeHead(404).end() : r.writeHead(200).end(d)));
  });
  await new Promise((ok) => srv.listen(0, "127.0.0.1", ok));
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ["--no-sandbox", "--use-gl=angle", "--use-angle=" + (process.env.ANGLE || "swiftshader"), "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const p = await b.newPage({ viewport: { width: w, height: h } });
  p.on("pageerror", (e) => console.error(e.message));
  await p.goto(`http://127.0.0.1:${srv.address().port}/`);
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
  const out = path.join(ROOT, "public/v2/maqueta");
  fs.mkdirSync(out, { recursive: true });
  for (const [k, w, h, tier, q] of [["h", 1920, 1200, "high", 74], ["v", 828, 1792, "low", 72]]) {
    const { p, close } = await open(w, h);
    await p.evaluate(([w, h, t, l]) => window.boot(w, h, t, l), [w, h, tier, ids]);
    await p.waitForTimeout(ids.includes("motionforge") ? 1500 : 0); // los pósteres de las pantallas
    for (const id of ids) {
      await p.evaluate(([i, t]) => (window.at(i, t - 0.4), window.step(0.4)), [id, AT[id]]);
      const f = path.join(out, `${id}-${k}.webp`);
      await sharp(await grab(p)).webp({ quality: q, effort: 5 }).toFile(f);
      console.log(path.relative(ROOT, f), Math.round(fs.statSync(f).size / 1024) + " KB");
    }
    await close();
  }
} else if (cmd === "og") {
  const { p, close } = await open(1200, 630);
  await p.evaluate(() => window.boot(1200, 630, "high", ["planta"]));
  await p.evaluate(() => { const v = window.W.views[0]; Object.assign(v, { sx: 0.02, sy: 0.06, d: v.d * 0.83 }); window.at("planta", 6); });
  fs.mkdirSync(path.join(ROOT, "public/v2"), { recursive: true });
  await sharp(await grab(p)).jpeg({ quality: 86, mozjpeg: true }).toFile(path.join(ROOT, "public/v2/og.jpg"));
  await close();
} else if (cmd === "foto") {
  // una imagen suelta: foto <parada> <WxH> <salida.jpg|webp|png> [t]
  const [id, size, out, t0 = String(AT[id])] = a;
  const [w, h] = size.split("x").map(Number);
  const { p, close } = await open(w, h);
  await p.evaluate(([w, h, l]) => window.boot(w, h, "high", l), [w, h, [id]]);
  await p.waitForTimeout(id === "motionforge" ? 1500 : 0);
  await p.evaluate(([i, t]) => (window.at(i, t - 0.4), window.step(0.4)), [id, +t0]);
  await sharp(await grab(p)).toFile(out);
  await close();
} else if (cmd === "bucle") {
  const [id, size, secs, fps, out, t0 = String(AT[id]), ...vars] = a;
  const [w, h] = size.split("x").map(Number);
  const v = Object.fromEntries(vars.map((x) => x.split("=")));
  const { p, close } = await open(w, h);
  const i = STATIONS.indexOf(id);
  const ids = v.hasta ? STATIONS.slice(i, STATIONS.indexOf(v.hasta) + 1) : [id];
  await p.evaluate(([w, h, l]) => window.boot(w, h, "high", l), [w, h, ids]);
  await p.waitForTimeout(ids.includes("motionforge") ? 1500 : 0);
  const n = Math.round(+secs * +fps);
  const X = Math.round(v.fundido ? +v.fundido * +fps : 0); // fotogramas que se funden con el principio para cerrar el bucle
  const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-r", fps, "-i", "-", "-an", "-c:v", "libx264", "-crf", v.crf || "23", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out], { stdio: ["pipe", "inherit", "inherit"] });
  await p.evaluate(([id, t]) => window.at(id, t), [id, +t0 - 0.5]);
  if (v.rotulo) await p.evaluate((s) => (window.W.signAt = window.W.time + 0.5 + s), +v.rotulo);
  if (v.tarea) await p.evaluate(() => window.W.act("linea", "task", 0));
  await p.evaluate(() => window.step(0.5));
  const span = ids.length - 1;
  const head = [];
  for (let f = 0; f < n + X; f++) {
    if (span) await p.evaluate(([i, u]) => (window.W.u = window.W.target = i + u), [i, trip(f / (n - 1), span, v.pausa ? +v.pausa : 0)]);
    await p.evaluate((dt) => window.step(dt), 1 / +fps);
    let img = await grab(p, "image/jpeg", 0.95);
    if (X && f < X) { head.push(img); continue; }
    if (X && f >= n) img = await sharp(img).composite([{ input: await sharp(head[f - n]).ensureAlpha((f - n + 1) / (X + 1)).png().toBuffer() }]).jpeg({ quality: 95 }).toBuffer();
    if (!ff.stdin.write(img)) await new Promise((ok) => ff.stdin.once("drain", ok));
  }
  ff.stdin.end();
  await new Promise((ok) => ff.on("close", ok));
  await close();
  console.log(out, Math.round(fs.statSync(out).size / 1024) + " KB");
} else console.log("fotos | og | foto | bucle");
