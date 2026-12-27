/**
 * Revisa la v2 en un navegador de verdad: accesibilidad (axe), contraste sobre los píxeles, desbordes, teclado y, con
 * --directo, que el 3D pase por todas las paradas sin errores. Sale con código 1 si algo falla.
 *
 *   npm i --no-save playwright axe-core      (no son dependencias de la web)
 *   npm run build && npx next start -p 3100
 *   node scripts/v2/check.mjs [http://localhost:3100] [--directo]
 *
 * CHROME=/ruta/chrome para usar un navegador ya instalado.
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
const { chromium } = need("playwright");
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
const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ["--no-sandbox", "--use-gl=angle", "--use-angle=" + (process.env.ANGLE || "swiftshader"), "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const open = async (url, w, h, o = {}) => {
  const c = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce", isMobile: w < 500, hasTouch: w < 500, ...o });
  const p = await c.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  p.on("console", (m) => m.type() === "error" && !/404|_vercel/.test(m.text()) && errs.push(m.text().slice(0, 200)));
  await p.goto(BASE + url, { waitUntil: "load" });
  await p.waitForTimeout(600);
  return { p, c, errs };
};

// 1. axe, con el agente y el menú abiertos
const scan = async (p, what) => {
  await p.evaluate(axe);
  const v = await p.evaluate(() => window.axe.run(document, { resultTypes: ["violations"] }).then((r) => r.violations.map((x) => `${x.id} (${x.nodes.length}): ${x.nodes[0].target.join(" ")}`)));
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
for (const [w, h] of [[1440, 900], [390, 844]]) {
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
  say(!low.length, `contraste AA a ${w}px (${worst.size} textos)`, low.slice(0, 5).map(([t]) => t).join(" | "));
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

// 5. el 3D en directo, por todas las paradas
if (args.includes("--directo"))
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
