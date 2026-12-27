/**
 * Revisa la v2 en un navegador de verdad: accesibilidad (axe), contraste sobre los píxeles, desbordes, teclado y, con
 * --directo, que el 3D pase por todas las paradas sin errores y que, cuando no puede ir, queden las fotos. Sale con
 * código 1 si algo falla.
 *
 *   npm i --no-save playwright axe-core      (no son dependencias de la web)
 *   npm run build && npx next start -p 3100
 *   node scripts/v2/check.mjs [http://localhost:3100] [--directo]
 *
 * CHROME=/ruta/chrome para usar un Chrome ya instalado; NAVEGADOR=firefox (con xvfb-run) o NAVEGADOR=webkit para otro motor.
 */
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const bases = [ROOT + "/", process.env.TOOLS ? process.env.TOOLS + "/" : null, "/opt/npm-tools/"].filter(Boolean);
const need = (n, f = (r) => r(n)) => {
  for (const b of bases) {
    try {
      return f(createRequire(b));
    } catch {}
  }
  throw new Error(`Falta ${n}: npm i --no-save playwright axe-core`);
};
const kind = process.env.NAVEGADOR || "chromium"; // o firefox, o webkit
const browser = need("playwright")[kind];
const sharp = need("sharp");
const axe = fs.readFileSync(need("axe-core", (r) => r.resolve("axe-core/axe.min.js")), "utf8");
const args = process.argv.slice(2);
const BASE = args.find((a) => a.startsWith("http")) ?? "http://localhost:3100";
const paths = JSON.parse(process.env.RUTAS ?? '["/es/v2","/v2"]');

let bad = 0;
const say = (ok, what, more = "") => {
  if (!ok) bad++;
  console.log(ok ? "bien " : "FALLA", what, more);
};
const b = await browser.launch(kind === "chromium" ? { executablePath: process.env.CHROME || undefined, args: ["--no-sandbox", "--use-gl=angle", "--use-angle=" + (process.env.ANGLE || "swiftshader"), "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] } : { headless: !(kind === "firefox" && process.env.DISPLAY) }); // Firefox en Linux solo tiene WebGL con pantalla (xvfb-run)
/** Firefox no sabe imitar un móvil: se queda con el ancho. */
const phone = (w) => (w < 500 ? { hasTouch: true, ...(kind === "firefox" ? {} : { isMobile: true }) } : {});
const open = async (url, w, h, o = {}) => {
  const c = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce", ...phone(w), ...o });
  const p = await c.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  p.on("console", (m) => m.type() === "error" && !/404|_vercel/.test(m.text()) && errs.push(m.text().slice(0, 200)));
  await p.goto(BASE + url, { waitUntil: "load" });
  await p.waitForTimeout(600);
  return { p, c, errs };
};

// 1. axe, con el agente y el menú abiertos
const scan = async (p, what, rules = {}) => {
  await p.evaluate(axe);
  const v = await p.evaluate((rules) => window.axe.run(document, { resultTypes: ["violations"], rules }).then((r) => r.violations.map((x) => `${x.id} (${x.nodes.length}): ${x.nodes[0].target.join(" ")}`)), rules);
  say(!v.length, `axe ${what}`, v.join(" | "));
};
for (const u of paths)
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const { p, c } = await open(u + "?foto", w, h);
    await scan(p, `${u} ${w}px`);
    await p.click(w > 500 ? ".hd-ask" : ".hd-menu");
    await p.waitForTimeout(500);
    await scan(p, `${u} ${w}px, ${w > 500 ? "agente" : "menú"} abierto`);
    await c.close();
  }

// 2. nada se sale por los lados
{
  const { p, c } = await open(paths[0] + "?foto", 1440, 900);
  for (const w of [320, 360, 390, 768, 820, 1024, 1280, 1920]) {
    await p.setViewportSize({ width: w, height: 800 });
    await p.waitForTimeout(120);
    const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    say(over <= 0, `ancho ${w}px`, over > 0 ? `se sale ${over}px` : "");
  }
  await c.close();
}

// 3. contraste: el color del texto contra los píxeles que tiene debajo (se queda con el peor 5 %)
const lum = (r, g, b) => {
  const f = (c) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
// los últimos: iPhone SE con las barras de Safari, móviles tumbados y un portátil con zoom del 200 % y del 400 %
for (const [w, h] of [[1440, 900], [390, 844], [820, 1180], [1366, 633], [375, 553], [844, 390], [667, 375], [640, 400], [320, 256]]) {
  const { p, c } = await open(paths[0] + "?foto", w, h);
  await p.addStyleTag({ content: "body.sin *{color:transparent!important;text-shadow:none!important;text-decoration-color:transparent!important}" });
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  const worst = new Map();
  for (let y = 0; y < H - h * 0.5; y += h * 0.5) {
    await p.evaluate((y) => window.scrollTo(0, y), y);
    await p.waitForTimeout(220);
    const items = await p.evaluate(() => {
      const o = [];
      const t = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (t.nextNode()) {
        const n = t.currentNode;
        const e = n.parentElement;
        if (!n.textContent.trim() || !e.checkVisibility({ contentVisibilityAuto: true, opacityProperty: true }) || e.closest(".sr-only,dialog,script,style,.skip,.hd,.marks")) continue;
        if (e.closest("thead") && getComputedStyle(e.closest("thead")).clipPath !== "none") continue;
        const s = getComputedStyle(e);
        const r = document.createRange();
        r.selectNodeContents(n);
        for (const q of r.getClientRects()) if (q.top > 84 && q.bottom < innerHeight - 4 && q.width > 4) o.push({ x: q.left, y: q.top, w: q.width, h: q.height, c: s.color, big: parseFloat(s.fontSize) >= 24, t: n.textContent.trim().slice(0, 40) });
      }
      return o;
    });
    await p.evaluate(() => document.body.classList.add("sin"));
    const { data } = await sharp(await p.screenshot()).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    await p.evaluate(() => document.body.classList.remove("sin"));
    for (const i of items) {
      const [r, g, bl] = i.c.match(/[\d.]+/g).map(Number);
      const fg = lum(r, g, bl);
      const rs = [];
      for (let yy = Math.max(0, i.y | 0); yy < Math.min(h, i.y + i.h); yy += 2)
        for (let xx = Math.max(0, i.x | 0); xx < Math.min(w, i.x + i.w); xx += 2) {
          const k = (yy * w + xx) * 3;
          const bg = lum(data[k], data[k + 1], data[k + 2]);
          rs.push((Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05));
        }
      if (!rs.length) continue;
      rs.sort((a, b) => a - b);
      const v = rs[(rs.length * 0.05) | 0] / (i.big ? 3 : 4.5);
      if (!worst.has(i.t) || worst.get(i.t) > v) worst.set(i.t, v);
    }
  }
  const low = [...worst].filter(([, v]) => v < 1);
  say(!low.length, `contraste AA a ${w} × ${h} (${worst.size} textos)`, low.slice(0, 5).map(([t]) => t).join(" | "));
  await c.close();
}

// 4. el agente se abre y se cierra con el teclado y devuelve el foco
{
  const { p, c } = await open(paths[0] + "?foto", 1440, 900);
  await p.focus(".hd-ask");
  await p.keyboard.press("Enter");
  await p.waitForSelector(".ask");
  await p.keyboard.press("Escape");
  await p.waitForTimeout(120);
  say(await p.evaluate(() => document.activeElement.className === "hd-ask"), "el agente devuelve el foco al cerrarse");
  await c.close();
}

// 5. con el tabulador se llega a todo, siempre se ve dónde se está y no se queda atrapado
for (const u of paths) {
  const { p, c } = await open(u + "?foto", 1440, 900);
  const total = await p.evaluate(() => [...document.querySelectorAll("a[href],button,summary,input,textarea,video[controls]")].filter((e) => e.checkVisibility({ visibilityProperty: true }) && !e.closest("dialog:not([open])")).length);
  const seen = new Set();
  const lost = [];
  for (let i = 0; i < total + 12; i++) {
    await p.keyboard.press("Tab");
    await p.waitForTimeout(30);
    const f = await p.evaluate(() => {
      const e = document.activeElement;
      if (!e || e === document.body) return null;
      e.dataset.n ??= String((window.__n = (window.__n ?? 0) + 1));
      const s = getComputedStyle(e);
      const r = e.getBoundingClientRect();
      const ring = (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) >= 1) || s.boxShadow !== "none";
      const inside = r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
      return { n: e.dataset.n, ok: ring && inside, t: (e.textContent || e.getAttribute("aria-label") || e.tagName).trim().slice(0, 30) };
    });
    if (!f) continue;
    if (!f.ok && !seen.has(f.n)) lost.push(f.t);
    seen.add(f.n);
  }
  say(seen.size >= total && !lost.length, `teclado ${u}: ${seen.size} de ${total} elementos, con el foco a la vista`, lost.slice(0, 5).join(" | "));
  await c.close();
}

// 6. con el sistema en claro o en oscuro se ve igual (la v2 tiene un solo diseño) y con colores forzados se sigue leyendo
{
  const shots = [];
  for (const colorScheme of ["light", "dark"])
    for (const [w, h] of [[1440, 900], [390, 844]]) {
      const { p, c } = await open(paths[0] + "?foto", w, h, { colorScheme });
      await scan(p, `sistema en ${colorScheme === "light" ? "claro" : "oscuro"} ${w}px`);
      const parts = [];
      for (const y of [0, 0.3, 0.75]) {
        await p.evaluate((y) => window.scrollTo(0, document.documentElement.scrollHeight * y), y);
        await p.waitForTimeout(500);
        parts.push(await sharp(await p.screenshot()).removeAlpha().raw().toBuffer());
      }
      shots.push(Buffer.concat(parts));
      await c.close();
    }
  for (const [i, w] of [[0, 1440], [1, 390]]) {
    let far = 0;
    for (let k = 0; k < shots[i].length; k++) if (Math.abs(shots[i][k] - shots[i + 2][k]) > 6) far++;
    say(far / shots[i].length < 0.001, `mismo aspecto en claro y en oscuro a ${w}px`, far ? `${((far / shots[i].length) * 100).toFixed(3)} % distinto` : "");
  }
  const { p, c } = await open(paths[0], 1440, 900, { forcedColors: "active", colorScheme: "light", reducedMotion: "no-preference" });
  // los colores los pone el sistema; axe mira los de la hoja de estilos y se equivoca
  await scan(p, "colores forzados 1440px", { "color-contrast": { enabled: false } });
  say(await p.evaluate(() => !document.querySelector(".stage[data-live]")), "con colores forzados no se monta el 3D");
  await c.close();
}

// 7. cuando el 3D no puede ir, quedan las fotos: una por parada, cargada, y sin errores
const fake = (o) => {
  const get = HTMLCanvasElement.prototype.getContext;
  if (o.sin) HTMLCanvasElement.prototype.getContext = function (t, a) { return /webgl/.test(t) ? null : get.call(this, t, a); };
  else {
    // que la gráfica por software de este navegador pase por una de verdad
    HTMLCanvasElement.prototype.getContext = function (t, a) { return get.call(this, t, a && { ...a, failIfMajorPerformanceCaveat: false }); };
    const q = WebGL2RenderingContext.prototype.getParameter;
    WebGL2RenderingContext.prototype.getParameter = function (k) { const v = q.call(this, k); return typeof v === "string" && /swiftshader|llvmpipe/i.test(v) ? "Tarjeta de prueba" : v; };
  }
  if (o.ahorro) Object.defineProperty(navigator, "connection", { value: { saveData: true }, configurable: true });
  if (o.freno) (function f() { requestAnimationFrame(f); const t = performance.now(); while (performance.now() - t < o.freno); })();
};
const photos = async (p) => {
  const n = await p.evaluate(() => document.querySelectorAll("[data-stop]").length);
  const wrong = [];
  const srcs = new Set();
  for (let i = 0; i < n; i++) {
    await p.evaluate((i) => window.scrollTo({ top: document.querySelectorAll("[data-stop]")[i].getBoundingClientRect().top + scrollY, behavior: "instant" }), i);
    await p.waitForTimeout(450);
    const r = await p.evaluate(() => [...document.querySelectorAll(".stage img[data-on]")].map((e) => [e.currentSrc.split("/").pop(), e.complete && e.naturalWidth > 0, getComputedStyle(e).opacity]));
    if (r.length !== 1 || !r[0][1]) wrong.push(`parada ${i}: ${JSON.stringify(r)}`);
    else srcs.add(r[0][0]);
  }
  if (await p.evaluate(() => !!document.querySelector(".stage[data-live]"))) wrong.push("sigue en directo");
  return { n, wrong, kinds: srcs.size };
};
const gl = await b.newPage().then(async (p) => {
  const ok = await p.evaluate(() => !!document.createElement("canvas").getContext("webgl2"));
  await p.close();
  return ok;
});
if (args.includes("--directo") && !gl) say(false, "este navegador no tiene WebGL2 aquí: el 3D en directo no se puede probar");
if (args.includes("--directo")) {
  const cases = [
    ["sin WebGL", { sin: true }, {}],
    ["con movimiento reducido", {}, { reducedMotion: "reduce" }],
    ["con ahorro de datos", { ahorro: true }, {}],
    ["si el 3D no se descarga", { corta: true }, {}],
  ];
  for (const [what, o, ctx] of cases)
    for (const [w, h] of [[1280, 800], [390, 780]]) {
      const c = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: "no-preference", ...phone(w), ...ctx });
      const p = await c.newPage();
      const errs = [];
      p.on("pageerror", (e) => errs.push(e.message));
      await p.addInitScript(fake, o);
      let cut = 0;
      if (o.corta) {
        // pasa lo que pide el HTML; lo que la página se baja después, no
        const html = await (await fetch(BASE + paths[0])).text();
        await p.route(/_next\/static\/chunks\//, (r) => (html.includes(r.request().url().split("/").pop().split("?")[0]) ? r.continue() : (cut++, r.abort())));
      }
      await p.goto(BASE + paths[0]);
      await p.waitForTimeout(2500);
      const r = await photos(p);
      if (o.corta && !cut) r.wrong.push("no se ha cortado ninguna descarga");
      say(!r.wrong.length && !errs.length && r.kinds >= 9, `fotos ${what} a ${w}px: ${r.n} paradas, ${r.kinds} fotos`, [...r.wrong, ...errs].slice(0, 3).join(" | "));
      await c.close();
    }

  // un equipo que no llega pasa a las fotos en pocos segundos y no lo vuelve a intentar en la misma visita
  for (const freno of gl ? [60, 160, 450] : []) {
    const c = await b.newContext({ viewport: { width: 390, height: 780 }, reducedMotion: "no-preference" });
    const p = await c.newPage();
    await p.addInitScript(fake, { freno });
    await p.goto(BASE + paths[0]);
    await p.waitForSelector(".stage[data-live]", { timeout: 90000 });
    const t = Date.now();
    const out = await p.waitForSelector(".stage:not([data-live])", { timeout: 30000 }).then(() => (Date.now() - t) / 1000, () => null);
    say(out !== null && out < 12, `a ${freno} ms o más por fotograma pasa a las fotos`, out === null ? "no se rinde" : `en ${out.toFixed(1)} s`);
    if (out !== null && freno === 60) {
      await p.goto(BASE + paths[1]);
      await p.waitForTimeout(5000);
      say(await p.evaluate(() => !document.querySelector(".stage[data-live]")), "y al cambiar de idioma sigue en fotos");
    }
    await c.close();
  }

  // si el sistema le quita la gráfica, la recupera una vez; a la segunda, fotos
  if (gl) {
    const { p, c, errs } = await open(paths[0] + "?3d=ligera", 640, 420, { reducedMotion: "no-preference" });
    const drop = () => p.evaluate(() => document.querySelector(".stage canvas").getContext("webgl2").getExtension("WEBGL_lose_context").loseContext());
    await p.waitForSelector(".stage[data-live]", { timeout: 90000 });
    await drop();
    await p.waitForSelector(".stage:not([data-live])", { timeout: 5000 }).catch(() => {});
    const back = await p.waitForSelector(".stage[data-live]", { timeout: 60000 }).then(() => true, () => false);
    say(back, "tras perder la gráfica, el 3D vuelve");
    if (back) await drop();
    await p.waitForTimeout(6000);
    say(await p.evaluate(() => !document.querySelector(".stage[data-live]")) && !errs.length, "si la pierde otra vez, fotos", errs.slice(0, 2).join(" | "));
    await c.close();
  }

  // sin JavaScript se lee todo
  {
    const c = await b.newContext({ viewport: { width: 1280, height: 800 }, javaScriptEnabled: false });
    const p = await c.newPage();
    await p.goto(BASE + paths[0]);
    const texts = await p.locator("main h1, main h2, main h3").all();
    let hid = 0;
    for (const t of texts) if (!(await t.isVisible())) hid++;
    say(texts.length > 20 && !hid, `sin JavaScript se ven los ${texts.length} títulos`, hid ? `${hid} ocultos` : "");
    await c.close();
  }
}

// 8. el 3D en directo, por todas las paradas
if (args.includes("--directo") && gl)
  for (const [w, h] of [[900, 560], [390, 780]]) {
    const { p, c, errs } = await open(paths[0] + "?3d", w, h, { reducedMotion: "no-preference" });
    await p.waitForSelector(".stage[data-live]", { timeout: 90000 });
    const n = await p.evaluate(() => document.querySelectorAll("[data-stop]").length);
    for (let i = 0; i < n; i++) {
      await p.evaluate((i) => window.scrollTo({ top: document.querySelectorAll("[data-stop]")[i].getBoundingClientRect().top + scrollY, behavior: "instant" }), i);
      await p.waitForTimeout(1800);
    }
    say(!errs.length && (await p.evaluate(() => !!document.querySelector(".stage[data-live]"))), `3D en directo a ${w}px, ${n} paradas`, [...new Set(errs)].slice(0, 3).join(" | "));
    await c.close();
  }

await b.close();
console.log(bad ? `\n${bad} cosas por arreglar` : "\nTodo bien");
process.exit(bad ? 1 : 0);
