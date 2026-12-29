/**
 * Graba «En un minuto» en un vídeo, fotograma a fotograma. El reloj de la página lo lleva el script, así que el resultado no
 * depende de lo rápido que sea el equipo. Salen solo las escenas: sin la cabecera ni los botones, y con el correo y el LinkedIn
 * en la última. Cuando cambien los textos (contenido/minuto.md), se vuelve a grabar y ya está. No lleva sonido.
 *
 *   npm i --no-save playwright        (no es una dependencia de la web; también hace falta ffmpeg)
 *   npm run build && npx next start -p 3100
 *   node scripts/v2/pelicula.mjs <es|en> <h|v> <salida.mp4> [http://localhost:3100]
 *
 * h: 1920 × 1080. v: 1080 × 1920, para el móvil. Sin tarjeta gráfica tarda unos 20 minutos cada uno.
 * TRAMO=2 graba solo los dos primeros segundos, para probar. CHROME=/ruta/chrome para usar un Chrome ya instalado.
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const [lang = "es", shape = "h", out = `minuto-${lang}-${shape}.mp4`, BASE = "http://localhost:3100"] = process.argv.slice(2);
if (!["es", "en"].includes(lang) || !["h", "v"].includes(shape)) throw new Error("node scripts/v2/pelicula.mjs <es|en> <h|v> <salida.mp4> [http://localhost:3100]");
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const need = (n) => {
  for (const base of [ROOT + "/", process.env.TOOLS ? process.env.TOOLS + "/" : null, "/opt/npm-tools/"].filter(Boolean)) {
    try {
      return createRequire(base)(n);
    } catch {}
  }
  throw new Error(`Falta ${n}: npm i --no-save playwright`);
};
const { chromium } = need("playwright");

const FPS = 30;
const DT = 1000 / FPS;
const UNTIL = process.env.TRAMO ? +process.env.TRAMO : Infinity;
/** El tamaño al que se compone, por cuánto se multiplica y a cuánto se dibuja el 3D. */
const { w, h, dpr, sharp, top, low } = shape === "h" ? { w: 1280, h: 720, dpr: 1.5, sharp: 1.5, top: 18, low: 14 } : { w: 432, h: 768, dpr: 2.5, sharp: 1.7, top: 34, low: 26 };
const front = /SITE_VERSION[^=]*=\s*"v2"/.test(fs.readFileSync(path.join(ROOT, "lib/site.ts"), "utf8"));
const home = `${lang === "es" ? "/es" : ""}${front ? "" : "/v2"}`;
const linkedin = (await (await fetch(BASE + (home || "/"))).text()).match(/linkedin\.com\/in\/[\w-]+/)[0];

const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ["--no-sandbox", "--use-gl=angle", "--use-angle=" + (process.env.ANGLE || "swiftshader"), "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--hide-scrollbars"] });
// se arranca en pequeño, que es más rápido, y se pasa a su tamaño justo antes de grabar
const c = await b.newContext({ viewport: { width: Math.round(w / 4), height: Math.round(h / 4) }, deviceScaleFactor: dpr, reducedMotion: "no-preference" });
const p = await c.newPage();
p.on("pageerror", (e) => console.log("ERROR", e.message));
await p.addInitScript(`Object.defineProperty(window, "devicePixelRatio", { get: () => ${sharp} })`);
await p.clock.install({ time: new Date("2026-01-01T10:00:00Z") });
await p.goto(`${BASE}${home}/${lang === "es" ? "minuto" : "minute"}?3d`, { waitUntil: "load" });
await p.clock.pauseAt(new Date("2026-01-01T10:05:00Z"));
/** Deja correr el reloj de la página; `real` es lo que se espera de verdad en cada paso, para lo que se hace en los ratos libres. */
const run = async (ms, real = 0) => {
  for (let t = 0; t < ms; t += DT) {
    await p.clock.runFor(DT);
    if (real) await p.waitForTimeout(real);
  }
};
const play = () => p.evaluate(() => document.querySelector(".player button").click());
const go = (i) => p.evaluate((i) => scrollTo({ top: document.querySelectorAll(".scene")[i].offsetTop, behavior: "instant" }), i);
await run(1300, 10);

await p.addStyleTag({
  content: `:root { --hd: ${top}px !important } .hd, .player > button, .scene .acts, [data-foot] { display: none !important }
    .player { grid-template-columns: minmax(0, 1fr) !important; padding-bottom: ${low}px !important } .film-end { display: grid; gap: 4px }
    html body::after { content: ""; position: fixed; inset: 0; z-index: 99; pointer-events: none; background: #07080b; opacity: var(--negro, 1) }`,
});
await p.evaluate((linkedin) => {
  const last = [...document.querySelectorAll(".scene")].at(-1);
  const end = document.createElement("p");
  end.className = "film-end";
  for (const x of [last.querySelector('a[href^="mailto:"]').href.slice(7).split("?")[0], linkedin]) end.append(Object.assign(document.createElement("span"), { textContent: x }));
  last.querySelector(".scene-in > div").append(end);
}, linkedin);
// una vuelta por todas las escenas, para que esté descargado lo que dibuja cada figura, y otra vez a la primera
await play();
const scenes = await p.evaluate(() => document.querySelectorAll(".scene").length);
for (let k = 0; k < scenes; k++) {
  await go(k);
  const on = () => p.evaluate((k) => document.querySelectorAll(".scene")[k].querySelector(".fig")?.dataset.live !== undefined, k);
  for (let i = 0; i < 600 && !(await on()); i++) await run(DT, 8);
  if (!(await on())) throw new Error(`La figura de la escena ${k + 1} no ha arrancado: saldría sin ella`);
}
await go(0);
await run(3000, 4);
await p.setViewportSize({ width: w, height: h });
await run(400);
await play();

const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-r", String(FPS), "-i", "-", "-an", "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-c:v", "libx264", "-crf", "23", "-preset", "medium", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out], { stdio: ["pipe", "inherit", "inherit"] });
const fade = 0.8 * FPS;
let left = Infinity; // lo que le queda, en fotogramas, desde que llega la última escena
let seen = -1;
for (let f = 0; left > 0 && f / FPS <= UNTIL; f++) {
  await run(DT);
  const black = Math.max(0, 1 - f / fade, left < fade ? 1 - left / fade : 0);
  const at = await p.evaluate((x) => {
    document.documentElement.style.setProperty("--negro", x);
    return [...document.querySelectorAll(".scene")].findLastIndex((e) => e.getBoundingClientRect().top < 2);
  }, String(black));
  if (left !== Infinity) left--;
  else if (at === scenes - 1) left = 5.5 * FPS;
  if (at !== seen) console.log(`escena ${at + 1} de ${scenes}, en el segundo ${(f / FPS).toFixed(1)}`);
  seen = at;
  if (!ff.stdin.write(await p.screenshot({ type: "jpeg", quality: 95 }))) await new Promise((ok) => ff.stdin.once("drain", ok));
}
ff.stdin.end();
await new Promise((ok) => ff.on("close", ok));
console.log(out, (fs.statSync(out).size / 1e6).toFixed(1) + " MB");
await b.close();
