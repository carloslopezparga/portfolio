/**
 * Revisa la v2 en un navegador de verdad: accesibilidad (axe), contraste sobre los píxeles, desbordes, teclado, la galería,
 * el CV, el dossier, la tarjeta, las demos juntas, las cifras, «¿Encajo en tu oferta?», las páginas por puesto, las notas, las de todos los proyectos con sus capturas y sus piezas y, con --directo, que el 3D
 * pase por todas las paradas y de una página a otra sin errores, y que, cuando no puede ir, queden las fotos. Sale con código 1
 * si algo falla.
 *
 *   npm i --no-save playwright axe-core jsqr esbuild   (no son dependencias de la web)
 *   npm run build && npx next start -p 3100
 *   node scripts/v2/check.mjs [http://localhost:3100] [--directo]
 *
 * SOLO=peso,portada,axe,ancho,contraste,teclado,agente,aspecto,galeria,indice,proyectos,puestos,notas,cifras,cv,encaje,dossier,tarjeta,probar,idiomas,minuto,preguntas,problemas,capturas,piezas,cuentas,fotos,directo,paseo para repasar solo una parte.
 * TROZO=1/2 para repasar solo la mitad de los proyectos (así GitHub los reparte entre dos máquinas).
 * IDS=oleacarb,cs50-ai para mirar solo esos proyectos, y TAM=1366x633,390x844 para mirar el contraste solo en esas pantallas.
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
  throw new Error(`Falta ${n}: npm i --no-save playwright axe-core jsqr esbuild`);
};
const kind = process.env.NAVEGADOR || "chromium"; // o firefox, o webkit
const browser = need("playwright")[kind];
const sharp = need("sharp");
// axe da por bueno un mando metido dentro de un <label>, y el navegador le pone el rótulo al primero que haya dentro: si no es él, se queda sin nombre
const axe =
  fs.readFileSync(
    need("axe-core", (r) => r.resolve("axe-core/axe.min.js")),
    "utf8",
  ) +
  `;axe.configure({
    checks: [{ id: "con-nombre", evaluate: (e) => !!(e.labels?.length || e.title || ["aria-label", "aria-labelledby"].some((a) => e.getAttribute(a)?.trim())) }],
    rules: [{ id: "mando-sin-nombre", selector: "input:not([type=hidden]), select, textarea", any: ["con-nombre"], metadata: { description: "", help: "" } }],
  });`;
const args = process.argv.slice(2);
const BASE = args.find((a) => a.startsWith("http")) ?? "http://localhost:3100";
/** La v2 en español y en inglés: su sitio cambia cuando es la portada (lib/site.ts). */
const front = /SITE_VERSION[^=]*=\s*"v2"/.test(fs.readFileSync(path.join(ROOT, "lib/site.ts"), "utf8"));
const paths = JSON.parse(process.env.RUTAS ?? (front ? '["/es","/"]' : '["/es/v2","/v2"]'));
const only = process.env.SOLO?.split(",");
/** Una parte del repaso: si se cae, cuenta como fallo y se sigue con la siguiente. */
const part = async (name, run) => {
  if (only && !only.includes(name)) return;
  const t = Date.now();
  try {
    await run();
  } catch (e) {
    say(false, `${name}: se ha parado`, e.message.split("\n")[0]);
  }
  console.log(`      (${name}: ${Math.round((Date.now() - t) / 1000)} s)`);
};

let bad = 0;
const lost = [];
const say = (ok, what, more = "") => {
  if (!ok) {
    bad++;
    lost.push(`${what} ${more}`.trim());
  }
  console.log(ok ? "bien " : "FALLA", what, more);
};
const b = await browser.launch(
  kind === "chromium" ? { executablePath: process.env.CHROME || undefined, args: ["--no-sandbox", "--use-gl=angle", "--use-angle=" + (process.env.ANGLE || "swiftshader"), "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] } : { headless: !(kind === "firefox" && process.env.DISPLAY) },
); // Firefox en Linux solo tiene WebGL con pantalla (xvfb-run)
/** Firefox no sabe imitar un móvil: se queda con el ancho. */
const phone = (w) => (w < 500 ? { hasTouch: true, ...(kind === "firefox" ? {} : { isMobile: true }) } : {});
/** Next deja la página anterior montada y oculta: `__v` busca solo en la que se ve. */
const context = async (o) => {
  const c = await b.newContext(o);
  if (o.javaScriptEnabled !== false)
    await c.addInitScript(() => {
      window.__v = (q) => [...document.querySelectorAll(q)].filter((e) => e.getClientRects().length);
      // si lo de dentro no cae justo encima de su caja: mal encogido, no se ve nada
      window.__off = (box, inner) => ["left", "top", "width", "height"].some((k) => Math.abs(box.getBoundingClientRect()[k] - inner.getBoundingClientRect()[k]) > 2.5);
    });
  return c;
};
/** La página con todos los proyectos y, en su orden, las de cada uno. */
const WORKS = paths.map((h, i) => `${h === "/" ? "" : h}/${i ? "projects" : "proyectos"}`);
const works = async (page) => [...new Set([...(await (await fetch(BASE + page)).text()).split('class="wall"')[1].matchAll(/href="([^"]*\/(?:projects|proyectos)\/[a-z0-9-]+)"/g)].map((m) => m[1]))];
const some = (list) => (process.env.IDS ? list.filter((u) => process.env.IDS.split(",").includes(u.split("/").pop())) : list);
/** La parte que le toca a esta máquina, con TROZO=1/2. */
const mine = (list) => {
  const [k, n] = (process.env.TROZO || "1/1").split("/").map(Number);
  return list.filter((_, i) => i % n === k - 1);
};
const [ES, EN] = [some(await works(WORKS[0])), some(await works(WORKS[1]))];
/** Las páginas a las que lleva una lista de la portada. Lo que va a otra parte de la portada no cuenta. */
const listed = async (home, from, to) => [...new Set([...(await (await fetch(BASE + home)).text()).split(from)[1].split(to)[0].matchAll(/href="([^"#]+)"/g)].map((m) => m[1]))];
const NOTES = await Promise.all(paths.map((h) => listed(h, 'id="notes"', "</section>")));
const ROLES = await Promise.all(paths.map((h) => listed(h, 'class="hire"', "</ul>")));
/** PropHero y la ETSII, enteros: se llega desde el perfil. */
const STAGES = await Promise.all(paths.map((h) => listed(h, 'class="me-both"', "</div>")));
const CV = paths.map((h) => `${h === "/" ? "" : h}/cv`);
const NUMBERS = paths.map((h, i) => `${h === "/" ? "" : h}/${i ? "figures" : "cifras"}`);
const FIT = paths.map((h, i) => `${h === "/" ? "" : h}/${i ? "fit" : "encaje"}`);
const DOSS = paths.map((h) => `${h === "/" ? "" : h}/dossier`);
const LAB = paths.map((h, i) => `${h === "/" ? "" : h}/${i ? "try" : "probar"}`);
const MINUTE = paths.map((h, i) => `${h === "/" ? "" : h}/${i ? "minute" : "minuto"}`);
const QUESTIONS = paths.map((h, i) => `${h === "/" ? "" : h}/${i ? "questions" : "preguntas"}`);
const PAINS = paths.map((h, i) => `${h === "/" ? "" : h}/${i ? "problems" : "problemas"}`);
const CARD = paths.map((h, i) => `${h === "/" ? "" : h}/${i ? "card" : "tarjeta"}`);
const DESK = [1440, 900];
const HAND = [390, 844];
const open = async (url, w, h, o = {}) => {
  const c = await context({ viewport: { width: w, height: h }, reducedMotion: "reduce", ...phone(w), ...o });
  const p = await c.newPage();
  const errs = [];
  // lo de ResizeObserver no es un fallo: el navegador avisa de que deja una medida para el fotograma siguiente
  p.on("pageerror", (e) => /^ResizeObserver loop/.test(e.message) || errs.push(e.message));
  p.on("console", (m) => m.type() === "error" && !/404|_vercel/.test(m.text()) && errs.push(m.text().slice(0, 200)));
  // lo que la página pide y no existe (los guiones de Vercel solo están en Vercel)
  p.on("response", (r) => r.status() >= 400 && r.url().startsWith(BASE) && !r.url().includes("/_vercel/") && errs.push(`${r.status()} ${r.url().slice(BASE.length)}`));
  await p.goto(BASE + url, { waitUntil: "load" });
  await p.waitForTimeout(600);
  return { p, c, errs };
};

// 0. lo que pesa: hasta que se puede leer y, después, bajando hasta el final. Comprimido y sin el 3D, que viene luego y solo si el equipo puede
await part("peso", async () => {
  if (kind !== "chromium" || process.env.IDS) return;
  /** KB que no se pueden pasar: lo que hay hoy y un poco de aire. Si una mejora de verdad pide más, se cambia aquí y se dice por qué en la PR. */
  const ARRIVE = { js: 185, css: 30, letra: 45, foto: 320, todo: 620 };
  const READ = { js: 260, foto: 1100, todo: 1700 };
  const kb = (n) => Math.round(n / 1024);
  for (const [u, w, h] of [paths[0], STAGES[0][0], ES[0], CV[0]].flatMap((u) => [[u, ...DESK], [u, ...HAND]])) {
    const { p, c } = await open("/robots.txt", w, h, { deviceScaleFactor: w < 500 ? 3 : 1 });
    const cdp = await c.newCDPSession(p);
    const seen = new Map();
    const got = { js: 0, css: 0, letra: 0, foto: 0, todo: 0 };
    await cdp.send("Network.enable");
    await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
    cdp.on("Network.responseReceived", (e) => seen.set(e.requestId, e));
    cdp.on("Network.loadingFinished", (e) => {
      const r = seen.get(e.requestId);
      if (!r || r.response.url.includes("/_vercel/")) return;
      // por lo que es, y no por quién lo pide: lo que se adelanta de otra página cuenta igual
      const what = [["foto", /^image/], ["js", /javascript/], ["css", /css/], ["letra", /font/]].find(([, re]) => re.test(r.response.mimeType))?.[0];
      got.todo += e.encodedDataLength;
      if (what) got[what] += e.encodedDataLength;
    });
    const over = (most) => Object.keys(most).filter((k) => kb(got[k]) > most[k]).map((k) => `${k} no puede pasar de ${most[k]} KB`);
    const list = () => `${Object.entries(got).map(([k, n]) => `${k} ${kb(n)}`).join(", ")} KB`;
    await p.goto(BASE + u + "?foto", { waitUntil: "load" });
    await p.waitForTimeout(1200);
    say(!over(ARRIVE).length, `${u} a ${w}px, al llegar: ${list()}`, over(ARRIVE).join(" | "));
    const end = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < end; y += 700) {
      await p.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), y);
      await p.waitForTimeout(120);
    }
    await p.waitForTimeout(900);
    say(!over(READ).length, `${u} a ${w}px, leída entera: ${list()}`, over(READ).join(" | "));
    await c.close();
  }
});

// 1. axe, con el agente y el menú abiertos
const scan = async (p, what, rules = {}) => {
  await p.evaluate(axe);
  const v = await p.evaluate((rules) => window.axe.run(document, { resultTypes: ["violations"], rules }).then((r) => r.violations.map((x) => `${x.id} (${x.nodes.length}): ${x.nodes[0].target.join(" ")}`)), rules);
  say(!v.length, `axe ${what}`, v.join(" | "));
};
await part("axe", async () => {
  for (const u of paths)
    for (const [w, h] of [
      [1440, 900],
      [390, 844],
    ]) {
      const { p, c } = await open(u + "?foto", w, h);
      await scan(p, `${u} ${w}px`);
      await p.click(w > 500 ? ".hd-ask" : ".hd-menu");
      await p.waitForTimeout(500);
      await scan(p, `${u} ${w}px, ${w > 500 ? "agente" : "menú"} abierto`);
      await c.close();
    }
});

// 2. nada se sale por los lados
await part("ancho", async () => {
  // todas: cada proyecto tiene su pieza. Se estrecha sin recargar, como al girar una tableta
  for (const u of [paths[0], ...ES, ...(process.env.IDS ? [] : [WORKS[0], ...ROLES[0], ...NOTES[0], ...STAGES[0], CV[0], NUMBERS[0], FIT[0], DOSS[0], CARD[0], LAB[0], MINUTE[0], QUESTIONS[0], PAINS[0]])]) {
    const { p, c } = await open(u + "?foto", 1440, 900);
    const over = [];
    for (const w of [320, 360, 390, 768, 820, 1024, 1121, 1201, 1280, 1920]) {
      await p.setViewportSize({ width: w, height: 800 });
      await p.waitForTimeout(120);
      const x = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (x > 0) over.push(`a ${w}px se sale ${x}px`);
      // lo que se lee en una sección acaba dentro de ella: lo que sobrara quedaría debajo de la siguiente
      const under = await p.evaluate(() =>
        __v("main section").flatMap((s) => {
          const end = s.getBoundingClientRect().bottom + 6; // el aire de un enlace dentro de un renglón asoma 3 px
          const e = [...s.querySelectorAll("h1, h2, h3, h4, p, a, li, dd, button")].find((e) => e.checkVisibility() && e.getBoundingClientRect().height > 1 && e.getBoundingClientRect().bottom > end);
          return e ? [`«${e.textContent.trim().slice(0, 30)}» (${s.id || s.className})`] : [];
        }),
      );
      if (under.length) over.push(`a ${w}px se queda debajo de lo siguiente: ${under.slice(0, 3).join(", ")}`);
      // en la cabecera, cada cosa en un renglón
      const two = await p.evaluate(() => __v(".hd a, .hd button").filter((e) => e.getBoundingClientRect().height > 50).map((e) => e.textContent));
      if (two.length) over.push(`a ${w}px la cabecera se parte: ${two.join(", ")}`);
      // en el móvil, lo que se pulsa mide 40 px de alto o más. Menos los enlaces de dentro de una frase, y las hojas del dossier y la tarjeta, que son la muestra de un papel
      const small = w !== 390 ? [] : await p.evaluate(() => {
        const say = (e) => (e.getAttribute("aria-label") || e.textContent || e.name || "").replace(/\s+/g, " ").trim();
        return __v("a[href], button, select, input, textarea, summary")
          .filter((e) => !e.disabled && !e.closest(".a4, .face, .skip, .sr-only") && !(getComputedStyle(e).display === "inline" && e.closest("p, li, dd, td, figcaption")?.textContent.trim().length > say(e).length + 3))
          .map((e) => [say(e).slice(0, 24), Math.round((e.closest("label") ?? e).getBoundingClientRect().height)])
          .filter(([, h]) => h < 40)
          .map(([n, h]) => `«${n}» ${h}px`);
      });
      if (small.length) over.push(`para el dedo son pequeños: ${[...new Set(small)].slice(0, 4).join(", ")}`);
    }
    say(!over.length, `${u}: de 320 a 1920px no se sale ni se tapa nada, y en el móvil se acierta con el dedo`, over.join(" | "));
    await c.close();
  }
});

// 3. contraste: el color del texto contra los píxeles que tiene debajo (se queda con el peor 5 %)
const lum = (r, g, b) => {
  const f = (c) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const contrast = async (u, w, h) => {
  const { p, c } = await open(u + "?foto", w, h);
  await p.addStyleTag({ content: "body.sin *{color:transparent!important;text-shadow:none!important;text-decoration-color:transparent!important}body.sin text,body.sin tspan{fill:transparent!important}" });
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
        if (!n.textContent.trim() || !e.checkVisibility({ contentVisibilityAuto: true, opacityProperty: true }) || e.closest(".sr-only,dialog,script,style,.skip,.hd")) continue;
        if (/^\s*[\u2190-\u2199]\ufe0e?\s*$/.test(n.textContent)) continue; // una flecha suelta es un adorno
        if (e.closest("thead") && getComputedStyle(e.closest("thead")).clipPath !== "none") continue;
        const s = getComputedStyle(e);
        const r = document.createRange();
        r.selectNodeContents(n);
        // lo que en ese momento queda detrás de la barra de filtros o de los mandos no cuenta
        const seen = (q) => e.closest(".gal-bar, .player") || [q.top + 1, q.bottom - 1].every((y) => !document.elementFromPoint(q.left + q.width / 2, y)?.closest(".gal-bar, .player"));
        // ni lo que queda fuera de una lista que se desplaza por dentro
        const box = e.closest(".doss-list, .lab .opts")?.getBoundingClientRect();
        for (const q of r.getClientRects()) if ((!box || (q.top >= box.top && q.bottom <= box.bottom)) && q.top > 84 && q.bottom < innerHeight - 4 && q.width > 4 && seen(q)) o.push({ x: q.left, y: q.top, w: q.width, h: q.height, c: e instanceof SVGElement ? s.fill : s.color, big: parseFloat(s.fontSize) >= 24, t: n.textContent.trim().slice(0, 40) });
      }
      return o;
    });
    await p.evaluate(() => document.body.classList.add("sin"));
    const { data } = await sharp(await p.screenshot())
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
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
  await c.close();
  return { n: worst.size, low: low.map(([t]) => t) };
};
await part("contraste", async () => {
  // los últimos: iPhone SE con las barras de Safari, móviles tumbados y un portátil con zoom del 200 % y del 400 %
  const sizes = process.env.TAM?.split(",").map((x) => x.split("x").map(Number)) ?? [
    [1440, 900],
    [390, 844],
    [820, 1180],
    [1366, 633],
    [375, 553],
    [844, 390],
    [667, 375],
    [640, 400],
    [320, 256],
  ];
  for (const [u, list] of [
    [paths[0], sizes],
    [ES[0], sizes],
  ])
    for (const [w, h] of list) {
      const { n, low } = await contrast(u, w, h);
      say(!low.length, `contraste AA en ${u} a ${w} × ${h} (${n} textos)`, low.slice(0, 5).join(" | "));
    }
});

await part("teclado", async () => {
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
  for (const u of [...paths, ES[0], EN[3], CV[0]]) {
    const { p, c } = await open(u + "?foto", 1440, 900);
    const total = await p.evaluate(() => [...document.querySelectorAll("a[href],button,summary,input,textarea,video[controls]")].filter((e) => e.checkVisibility({ visibilityProperty: true }) && !e.disabled && !e.closest("dialog:not([open])")).length);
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
});

// 5 bis. los enlaces del agente: con palabras, solo a páginas que existen, y en un móvil el panel se aparta al seguirlos.
// Lo que se escribe se contesta aquí mismo, sin llamar a la IA.
await part("agente", async () => {
  for (const [w, h] of [
    [1440, 900],
    [390, 844],
  ]) {
    const { p, c, errs } = await open(paths[0] + "?foto", w, h);
    const ask = async () => {
      if (w < 500) await p.click(".hd-menu");
      await p.locator(".hd-ask").filter({ visible: true }).first().click();
      await p.waitForSelector(".ask");
    };
    let sent = null;
    const said = `Mira [las cifras](${NUMBERS[0]}), [un sitio que no existe](/es/v2/nada) y [otra web](https://example.com/cv). También [un proyecto](${ES[0]}) y [su CV](${CV[0].slice(0, 5)}`;
    await p.route("**/api/chat", (r) => {
      sent = r.request().postDataJSON();
      return r.fulfill({ status: 200, contentType: "application/x-ndjson", body: said.match(/.{1,9}/gs).map((v) => JSON.stringify({ t: "text", v })).join("\n") + "\n" });
    });
    await ask();
    await p.fill(".ask input", "¿Qué cifras hay?");
    await p.keyboard.press("Enter");
    await p.waitForFunction(() => /su CV/.test(document.querySelector(".ask .it")?.textContent ?? ""));
    const got = await p.evaluate(() => ({ text: document.querySelector(".ask .it p").textContent, links: [...document.querySelectorAll(".ask .it a")].map((a) => a.getAttribute("href")) }));
    say(!/[[\]]/.test(got.text) && got.links.join() === [NUMBERS[0], ES[0]].join() && sent?.site === "v2", `agente a ${w}px: enlaza solo a páginas que existen y no enseña corchetes`, JSON.stringify(got).slice(0, 220));
    // con la IA apagada contesta con los datos de la web, no vuelve a llamar y, si no lo sabe, lo dice
    await p.unroute("**/api/chat");
    let calls = 0;
    await p.route("**/api/chat", (r) => (calls++, r.fulfill({ status: 503, contentType: "application/json", body: '{"error":"offline"}' })));
    const type = async (q) => {
      const n = await p.locator(".ask .it").count();
      await p.fill(".ask input", q);
      await p.keyboard.press("Enter");
      await p.waitForFunction((n) => document.querySelectorAll(".ask .it").length > n && !/Pensando/.test([...document.querySelectorAll(".ask .it")].at(-1).textContent), n);
      return p.evaluate(() => ({ text: [...document.querySelectorAll(".ask .it")].at(-1).textContent, links: [...document.querySelectorAll(".ask .it")].at(-1).querySelectorAll("a").length }));
    };
    const [py, sql, no] = [await type("¿Sabe Python?"), await type("¿y SQL?"), await type("asdf qwer")];
    say(/^Python: se ve en/.test(py.text) && py.links > 2 && /sin IA/.test(py.text) && /^SQL/.test(sql.text) && calls === 1 && /apagada/.test(no.text) && no.links === 1, `agente a ${w}px: sin IA contesta con los datos de la web`, `${py.text.slice(0, 90)} · ${calls} llamadas · ${no.text.slice(0, 60)}`);
    errs.splice(0, errs.length, ...errs.filter((e) => !/503/.test(e)));
    say((await p.locator(".ask-ready button").count()) === 3, `agente a ${w}px: con la conversación empezada deja sitio a las respuestas`);
    await type("¿Puedo ver su CV?");
    await p.locator(".ask .it a").last().click();
    await p.waitForURL("**" + CV[0]);
    await p.waitForTimeout(400);
    say((await p.locator(".ask").count()) === (w < 500 ? 0 : 1) && !errs.length, `agente a ${w}px: la respuesta del CV lleva al CV${w < 500 ? " y el panel se aparta" : ""}`, errs.join(" | "));
    await c.close();
  }
});

// 6. con el sistema en claro o en oscuro se ve igual (la v2 tiene un solo diseño) y con colores forzados se sigue leyendo
await part("aspecto", async () => {
  const shots = [];
  for (const colorScheme of ["light", "dark"])
    for (const [w, h] of [
      [1440, 900],
      [390, 844],
    ]) {
      const { p, c } = await open(paths[0] + "?foto", w, h, { colorScheme });
      await scan(p, `sistema en ${colorScheme === "light" ? "claro" : "oscuro"} ${w}px`);
      // sin las figuras, que no dependen de esto: son miles de puntos, y Chrome no siempre los encoge igual
      await p.addStyleTag({ content: ".fig img, .cover img { visibility: hidden !important }" });
      const parts = [];
      for (const y of [0, 0.3, 0.75]) {
        await p.evaluate((y) => window.scrollTo(0, document.documentElement.scrollHeight * y), y);
        await p.waitForTimeout(500);
        parts.push(
          await sharp(await p.screenshot())
            .removeAlpha()
            .raw()
            .toBuffer(),
        );
      }
      shots.push(Buffer.concat(parts));
      await c.close();
    }
  for (const [i, w] of [
    [0, 1440],
    [1, 390],
  ]) {
    let far = 0;
    for (let k = 0; k < shots[i].length; k++) if (Math.abs(shots[i][k] - shots[i + 2][k]) > 6) far++;
    say(far / shots[i].length < 0.001, `mismo aspecto en claro y en oscuro a ${w}px`, far ? `${((far / shots[i].length) * 100).toFixed(3)} % distinto` : "");
  }
  // con los colores del sistema (alto contraste de Windows): sin fotos detrás del texto, y lo elegido, las bolas y los mandos se siguen viendo
  if (kind === "chromium")
    for (const colorScheme of ["light", "dark"]) {
      const { p, c } = await open(paths[0], 1280, 800, { forcedColors: "active", colorScheme });
      const wrong = [];
      if (!(await p.evaluate(() => matchMedia("(forced-colors: active)").matches))) wrong.push("no se ha activado");
      const under = await p.evaluate(() => {
        const figs = __v(".fig").map((e) => e.getBoundingClientRect());
        return __v("h1, h2, h3, main p, dt, dd, .btn").filter((e) => { const r = e.getBoundingClientRect(); return figs.some((f) => Math.min(f.right, r.right) - Math.max(f.left, r.left) > 4 && Math.min(f.bottom, r.bottom) - Math.max(f.top, r.top) > 4); }).map((e) => e.textContent.trim().slice(0, 40));
      });
      if (under.length) wrong.push(`queda una figura detrás de: ${under.slice(0, 3).join(", ")}`);
      const paper = await p.evaluate(() => getComputedStyle(document.body).backgroundColor);
      await p.goto(BASE + WORKS[0], { waitUntil: "load" });
      await p.waitForTimeout(500);
      if ((await p.evaluate(() => getComputedStyle(__v('.chips [aria-pressed="true"]')[0], "::after").backgroundColor)) === paper) wrong.push("no se ve qué filtro está puesto");
      const byhand = (await (await fetch(BASE + LAB[0])).text()).includes('\\"byhand\\"');
      await p.goto(BASE + LAB[0] + "?pieza=byhand", { waitUntil: "load" });
      if (byhand) await p.waitForSelector(".try .balls i", { timeout: 6000 }).catch(() => wrong.push("no se abre la pieza de la cuenta"));
      if (!(await p.evaluate(() => { const box = getComputedStyle(__v(".try")[0]).backgroundColor; return __v(".try .balls i").every((e) => { const s = getComputedStyle(e); return s.boxShadow !== "none" || (s.backgroundColor !== box && !/, 0\)$/.test(s.backgroundColor)); }); }))) wrong.push("se pierden las bolitas de la cuenta");
      await p.goto(BASE + PAINS[0], { waitUntil: "load" });
      await p.waitForTimeout(500);
      await p.locator(".pain input").first().click({ force: true });
      if ([paper, "rgba(0, 0, 0, 0)"].includes(await p.evaluate(() => getComputedStyle(__v(".pain input:checked + i")[0], "::after").backgroundColor))) wrong.push("no se ve qué problema está marcado");
      say(!wrong.length, `colores del sistema, en ${colorScheme === "light" ? "claro" : "oscuro"}`, wrong.join(" | "));
      await c.close();
    }
  // sin nada en marcha, cada figura enseña su imagen, en su sitio de la página
  {
    const { p, c } = await open(paths[0] + "?foto", 1440, 900, { reducedMotion: "no-preference" });
    const { n, wrong } = await photos(p);
    await c.close();
    say(!wrong.length && n > 5, `las ${n} figuras de la portada tienen su imagen`, wrong.slice(0, 3).join(" | "));
  }
  const { p, c } = await open(paths[0], 1440, 900, { forcedColors: "active", colorScheme: "light", reducedMotion: "no-preference" });
  // los colores los pone el sistema; axe mira los de la hoja de estilos y se equivoca
  await scan(p, "colores forzados 1440px", { "color-contrast": { enabled: false } });
  say(await p.evaluate(() => !document.querySelector(".fig[data-live], .fig canvas")), "con colores forzados no se monta el 3D");
  await c.close();
});

// 7. la galería: filtros, buscador, vista en lista e imágenes
await part("galeria", async () => {
  say(ES.length === EN.length && ES.length > 3, `${ES.length} proyectos, los mismos en los dos idiomas`);
  for (const [w, h] of [
    [1280, 800],
    [390, 780],
  ]) {
    const { p, c, errs } = await open(WORKS[0] + "?foto", w, h);
    const count = () => p.locator(".wall li, .ledger tbody tr").count();
    const wrong = [];
    for (const x of await p.locator(".gal-bar .chips").first().locator("button").all()) {
      await x.click();
      await p.waitForTimeout(80);
      const says = Number(await x.locator("span").textContent());
      if ((await count()) !== says) wrong.push(`${await x.textContent()}: se ven ${await count()}`);
      // la última fila queda llena: las columnas suman 12
      const fill = await p.evaluate(() => [...document.querySelectorAll(".wall li")].reduce((a, e) => a + +e.dataset.span, 0));
      if (says > 1 && fill % 12) wrong.push(`${await x.textContent()}: fila a medias`);
    }
    await p.locator(".gal-bar .chips button").first().click();
    await p.fill(".gal-bar input", "AUTOMATIZACIÓN n8n");
    await p.waitForTimeout(150);
    if ((await count()) < 1) wrong.push("el buscador no encuentra con acentos y mayúsculas");
    await p.fill(".gal-bar input", "zzzz");
    await p.waitForTimeout(150);
    if ((await count()) !== 0 || !(await p.locator(".gal-none").textContent()).includes("zzzz")) wrong.push("sin resultados no lo dice");
    await p.click(".gal-none button");
    await p.waitForTimeout(150);
    if ((await count()) !== ES.length) wrong.push("«ver todos» no los trae de vuelta");
    await p.locator(".gal-view button").nth(1).click();
    await p.waitForTimeout(150);
    if ((await p.locator(".ledger tbody tr").count()) !== ES.length) wrong.push("la lista no está entera");
    await scan(p, `galería en lista ${w}px`);
    await p.locator(".gal-view button").nth(0).click();
    await p.evaluate(async () => {
      for (const i of document.querySelectorAll(".wall img")) {
        i.loading = "eager";
        await i.decode().catch(() => {});
      }
    });
    const broken = await p.evaluate(() => [...document.querySelectorAll(".wall img")].filter((i) => !i.naturalWidth).map((i) => i.currentSrc));
    if (broken.length) wrong.push(`portadas que faltan: ${broken.join(", ")}`);
    say(!wrong.length && !errs.length, `galería a ${w}px`, [...wrong, ...errs].slice(0, 4).join(" | "));
    await c.close();
  }
});

/** Cuántas hojas ocupa en papel (solo Chrome sabe sacar el PDF). */
const sheets = async (p) => (kind === "chromium" ? (await p.pdf({ format: "A4", preferCSSPageSize: true })).toString("latin1").match(/\/Type\s*\/Page[^s]/g).length : null);
/** En papel ocupa lo que ocuparía seguida, y poco más. Si no, algún apartado ha saltado de hoja entero y la de antes se queda a medias, o con el título solo. */
const sparse = async (p) => {
  const n = await sheets(p);
  if (!n) return [];
  const { width, height } = p.viewportSize();
  await p.emulateMedia({ media: "print" });
  await p.setViewportSize({ width: 680, height: 1002 }); // un A4 menos los márgenes
  const full = (await p.evaluate(() => document.body.scrollHeight)) / 1002;
  await p.emulateMedia({ media: null });
  await p.setViewportSize({ width, height });
  return n > Math.ceil(full * 1.12) ? [`en papel son ${n} hojas, y seguido ocuparía ${full.toFixed(1)}`] : [];
};
/** Lo que tiene que cumplir cualquier página interior: axe, ancho, imagen para compartir, noindex, sus figuras (la que la abre y la del final), papel y contraste. */
const inner = async (u, sizes, deep) => {
  const wrong = [];
  for (const [w, h] of sizes) {
    const { p, c, errs } = await open(u + "?foto", w, h);
    wrong.push(...errs);
    await p.evaluate(axe);
    wrong.push(...(await p.evaluate(() => window.axe.run(document, { resultTypes: ["violations"] }).then((r) => r.violations.map((x) => `${x.id}: ${x.nodes[0].target.join(" ")}`)))));
    const x = await p.evaluate(() => ({
      over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      desc: document.querySelector("meta[name=description]")?.content.length ?? 0,
      og: document.querySelector("meta[property='og:image']")?.content,
      robots: document.querySelector("meta[name=robots]")?.content,
    }));
    if (x.over > 0) wrong.push(`a ${w}px se sale ${x.over}px`);
    if (x.desc < 30) wrong.push("sin descripción");
    if (!x.og || !(await fetch(BASE + new URL(x.og).pathname)).ok) wrong.push("sin imagen para compartir");
    if (!/noindex/.test(x.robots ?? "")) wrong.push("se indexa");
    // dos figuras, la suya y la del final, cada una con su imagen
    const figs = await photos(p);
    if (figs.n !== 2) wrong.push(`${figs.n} figuras`);
    wrong.push(...figs.wrong);
    wrong.push(...errs.filter((e) => !wrong.includes(e)));
    if (w > 500) wrong.push(...(await sparse(p)));
    await c.close();
    if (deep) {
      const { low } = await contrast(u, w, h);
      wrong.push(...low.slice(0, 3).map((t) => `contraste a ${w}px: ${t}`));
    }
  }
  return wrong;
};

// 8. las páginas de los proyectos, todas y en los dos idiomas
await part("proyectos", async () => {
  for (const u of mine([...ES, ...EN])) {
    const wrong = await inner(u, ES.includes(u) ? [DESK, HAND] : [DESK], ES.includes(u));
    say(!wrong.length, u, wrong.slice(0, 5).join(" | "));
  }
});

const known = new Map();
/** Existe la página y, si lleva ancla, algo con ese id. */
const exists = async (href) => {
  const [page, id] = href.split("#");
  if (!known.has(page)) known.set(page, await fetch(BASE + page).then(async (r) => (r.ok ? r.text() : null)));
  const html = known.get(page);
  return html !== null && (!id || html.includes(`id="${id}"`));
};

/** Que carguen sus imágenes, que exista todo a lo que enlaza y que el botón de idioma lleve a su gemela. */
const linked = async (u, twin) => {
  const wrong = [];
  const { p, c } = await open(u + "?foto", ...DESK);
  const x = await p.evaluate(async () => {
    for (const im of document.querySelectorAll("main img")) {
      im.loading = "eager";
      await im.decode().catch(() => {});
    }
    return { links: [...document.querySelectorAll('main a[href^="/"]')].map((a) => a.getAttribute("href")), lost: [...document.querySelectorAll("main img")].filter((im) => !im.naturalWidth).map((im) => im.src), other: document.querySelector(".hd-lang").getAttribute("href") };
  });
  if (x.lost.length) wrong.push(`imágenes que faltan: ${x.lost.join(", ")}`);
  for (const href of new Set(x.links)) if (!(await exists(href))) wrong.push(`no existe ${href}`);
  if (x.other !== twin) wrong.push(`el otro idioma lleva a ${x.other}`);
  await c.close();
  return wrong;
};

// la portada es un portfolio entero, no un catálogo: sus apartados, en su orden, y los proyectos, una ventana que no se lleva el recorrido
await part("portada", async () => {
  // en todas las respuestas, también en una imagen y en la versión anterior
  {
    const wrong = [];
    for (const u of [...paths, WORKS[0], "/v2/og/portada-es.jpg", paths.includes("/v2") ? "/es" : "/es/v1"]) {
      const { headers: h } = await fetch(BASE + u);
      const bad = [["x-content-type-options", /nosniff/], ["x-frame-options", /SAMEORIGIN/], ["content-security-policy", /frame-ancestors 'self'/], ["referrer-policy", /strict-origin/], ["permissions-policy", /camera=\(\)/]].filter(([k, re]) => !re.test(h.get(k) ?? ""));
      if (bad.length) wrong.push(`${u}: sin ${bad.map(([k]) => k).join(", ")}`);
    }
    say(!wrong.length, "las cabeceras de seguridad van en todas las respuestas", wrong.join(" | "));
  }
  const ORDER = ["top", "profile", "experience", "prophero", "education", "method", "projects", "skills", "volunteering", "notes", "contact"];
  for (const [i, u] of paths.entries()) {
    const wrong = await linked(u, paths[1 - i]);
    for (const [w, h] of [DESK, HAND]) {
      const { p, c, errs } = await open(u + "?foto", w, h);
      const r = await p.evaluate((ids) => {
        const box = (id) => document.getElementById(id)?.getBoundingClientRect();
        return { at: ids.map((id) => (box(id) ? Math.round(box(id).top + scrollY) : -1)), share: box("projects").height / document.documentElement.scrollHeight, tiles: document.querySelectorAll("#projects .wall li").length, nav: [...document.querySelectorAll(".hd-nav a")].map((a) => a.getAttribute("href")) };
      }, ORDER);
      const odd = ORDER.filter((_, k) => r.at[k] < 0 || (k && r.at[k] <= r.at[k - 1]));
      if (odd.length) wrong.push(`a ${w}px falta o está fuera de su sitio: ${odd.join(", ")}`);
      if (r.share > 0.18) wrong.push(`a ${w}px los proyectos ocupan el ${Math.round(r.share * 100)} % de la página`);
      if (r.tiles < 4 || r.tiles > 8) wrong.push(`${r.tiles} proyectos en la ventana`);
      // el rótulo de la campana se lee entero y no cae encima de ningún texto
      const tag = await p.evaluate(async () => {
        const e = document.querySelector("#education .mk b");
        e.scrollIntoView({ block: "center", behavior: "instant" });
        await new Promise((f) => setTimeout(f, 900));
        const r = e.getBoundingClientRect();
        const hit = [...document.querySelectorAll("#education p, #education h2, #education h3, #education li, #education dt, #education dd")].find((x) => { const q = x.getBoundingClientRect(); return Math.min(q.right, r.right) - Math.max(q.left, r.left) > 0 && Math.min(q.bottom, r.bottom) - Math.max(q.top, r.top) > 0; });
        return { on: getComputedStyle(e.parentElement).opacity, in: r.left >= 0 && r.right <= innerWidth, hit: hit?.textContent.slice(0, 40) };
      });
      if (tag.on !== "1" || !tag.in || tag.hit) wrong.push(`a ${w}px, el rótulo de la campana: ${JSON.stringify(tag)}`);
      const lost = r.nav.filter((x) => !ORDER.includes(x.slice(1)));
      if (lost.length) wrong.push(`la cabecera lleva a ${lost.join(", ")}`);
      wrong.push(...errs);
      await c.close();
    }
    // al llegar a una parte desde el menú, su título se ve entero y cerca de la cabecera
    for (const [w, h] of [DESK, HAND, [320, 640], [820, 1180], [1920, 1080]]) {
      const { p, c } = await open(u + "?foto", w, h);
      const off = await p.evaluate((ids) => {
        const hd = document.querySelector(".hd").getBoundingClientRect().bottom;
        return ids.flatMap((id) => {
          const e = document.getElementById(id);
          e.scrollIntoView({ block: "start", behavior: "instant" });
          const text = document.createRange();
          text.selectNodeContents(e.querySelector("h2, h3"));
          const top = Math.round(text.getBoundingClientRect().top - hd);
          return top < 8 || top > innerHeight * 0.35 ? `${id} (${top}px)` : [];
        });
      }, ORDER.slice(1));
      if (off.length) wrong.push(`a ${w}px, desde el menú el título no queda a la vista: ${off.join(", ")}`);
      await c.close();
    }
    say(!wrong.length, `${u}: perfil, trayectoria, formación, método, proyectos, herramientas y contacto`, wrong.slice(0, 5).join(" | "));
  }
  // el scroll es el del navegador: la rueda mueve lo que mueve, y mientras se baja nada se queda fijo, se apaga ni cambia de sitio
  for (const [w, h] of [DESK, HAND]) {
    const { p, c } = await open(paths[1] + "?foto", w, h, { reducedMotion: "no-preference" });
    const dim = await p.evaluate(async () => {
      const out = [];
      if (document.documentElement.classList.contains("lenis")) out.push("hay un suavizado por JavaScript");
      const all = [...document.querySelectorAll("main *")];
      for (const e of all) if (["fixed", "sticky"].includes(getComputedStyle(e).position)) out.push(`se queda fijo ${e.className || e.tagName}`);
      const texts = [...document.querySelectorAll("main h1, main h2, main h3, main p, main li, main dd")];
      const top = texts.map((e) => e.getBoundingClientRect().top + scrollY);
      for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 0.45) {
        scrollTo({ top: y, behavior: "instant" });
        await new Promise((f) => requestAnimationFrame(() => requestAnimationFrame(f)));
        texts.forEach((e, i) => {
          const r = e.getBoundingClientRect();
          if (r.bottom < 0 || r.top > innerHeight) return;
          for (let q = e; q && q.tagName !== "MAIN"; q = q.parentElement) if (Number(getComputedStyle(q).opacity) < 1) return void out.push(`se apaga «${e.textContent.slice(0, 30)}»`);
          if (Math.abs(r.top + scrollY - top[i]) > 2) out.push(`se mueve «${e.textContent.slice(0, 30)}»`);
        });
      }
      scrollTo({ top: 0, behavior: "instant" });
      return [...new Set(out)];
    });
    if (w > 500) {
      await p.mouse.move(w / 2, h / 2);
      await p.mouse.wheel(0, 700);
      await p.waitForTimeout(1200);
      const y = await p.evaluate(() => scrollY);
      if (Math.abs(y - 700) > 2) dim.push(`una vuelta de rueda de 700 baja ${y}`);
    }
    const paper = w > 500 ? await sparse(p) : [];
    await c.close();
    say(!dim.length, `a ${w}px el scroll es el del navegador`, dim.slice(0, 5).join(", "));
    if (w > 500) say(!paper.length, "la portada, en papel", paper.join(" "));
  }
  // al quitarle el final a la dirección de una etapa, un puesto o una nota se llega a su parte de la portada
  for (const [list, id] of [[STAGES, "experience"], [ROLES, "projects"], [NOTES, "notes"]])
    for (const [i, home] of paths.entries()) {
      const up = list[i][0].replace(/\/[^/]+$/, "");
      const to = (await fetch(BASE + up, { redirect: "manual" })).headers.get("location");
      say(to?.endsWith(`${home === "/" ? "/" : home}#${id}`), `${up} lleva a #${id}`, to ?? "no lleva a ningún sitio");
    }
});

// 8 a. las páginas por puesto, las notas y la de las cifras
for (const [name, [es, en]] of [
  ["indice", WORKS.map((u) => [u])],
  ["puestos", ROLES],
  ["notas", NOTES],
  ["cifras", NUMBERS.map((u) => [u])],
])
  await part(name, async () => {
    if (es.length > 1 || en.length > 1) say(es.length === en.length && es.length > 3, `${es.length} ${name}, en los dos idiomas`);
    for (const [i, u] of [...es, ...en].entries()) {
      const wrong = [...(await inner(u, i < es.length ? [DESK, HAND] : [DESK], i < es.length)), ...(await linked(u, [...en, ...es][i]))];
      say(!wrong.length, u, wrong.slice(0, 5).join(" | "));
    }
  });

// 8 a cero. una etapa entera (PropHero, la ETSII): el mapa y los tramos cuentan lo mismo, no falta ninguno de sus proyectos y se llega desde sus fichas
await part("etapas", async () => {
  const [es, en] = STAGES;
  say(es.length === en.length && es.length > 0, `${es.length} etapas, en los dos idiomas`);
  const N = { es: ["cero", "un", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once", "doce"], en: ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"] };
  for (const [i, u] of [...es, ...en].entries()) {
    const spanish = i < es.length;
    const wrong = [...(await inner(u, spanish ? [DESK, HAND] : [DESK], spanish)), ...(await linked(u, [...en, ...es][i]))];
    const { p, c, errs } = await open(u + "?foto", ...DESK);
    const x = await p.evaluate(() => {
      const said = (q) => [...document.querySelectorAll(q)].map((e) => e.textContent.trim());
      return {
        map: [...document.querySelectorAll(".way-map li")].map((e) => [e.querySelector("a").hash.slice(1), ...[...e.querySelectorAll("span")].map((s) => s.textContent)].join("|")),
        legs: [...document.querySelectorAll(".leg")].map((e) => [e.id, ...[...e.querySelectorAll("h4")].map((s) => s.textContent.trim())].join("|")),
        works: [...document.querySelectorAll(".leg h4 a")].map((a) => a.getAttribute("href")),
        pdf: document.querySelector(".acts .btn").getAttribute("href").split("fichas=")[1]?.split("."),
        pdfSays: said(".acts .btn")[0],
        lead: said(".open .lead")[0],
        states: said(".entry .st"),
      };
    });
    const n = x.works.length;
    if (!n || x.map.join() !== x.legs.join()) wrong.push(`el mapa y los tramos no dicen lo mismo: ${x.map.join(" / ")} y ${x.legs.join(" / ")}`);
    if (x.pdf?.join() !== x.works.map((w) => w.split("/").pop()).join() || !x.pdfSays.includes(N[spanish ? "es" : "en"][n])) wrong.push(`«${x.pdfSays}» lleva ${x.pdf?.length} fichas y hay ${n}`);
    if (u.endsWith("/prophero")) {
      const all = (await (await fetch(BASE + WORKS[0])).text()).split('class="wall"')[1].match(/>(?:PropHero|En PropHero)[^<]*</g)?.length ?? 0;
      const word = new RegExp(`^${N[spanish ? "es" : "en"][n]}\\b`, "i");
      if (!word.test(x.lead) || (all && all !== n)) wrong.push(`dice «${x.lead}», hay ${n} y en la galería, ${all}`);
    }
    // desde el mapa se llega al tramo, y desde la ficha se vuelve a la etapa
    await p.locator(".way-map a").last().click();
    await p.waitForTimeout(900);
    if (!(await p.evaluate(() => Math.abs(document.querySelector(".leg:last-of-type").getBoundingClientRect().top) < 160))) wrong.push("el mapa no lleva a su tramo");
    const back = await (await fetch(BASE + x.works[0])).text();
    if (!back.includes(`href="${u}"`)) wrong.push(`${x.works[0]} no lleva a su etapa`);
    wrong.push(...errs);
    await c.close();
    say(!wrong.length, u, wrong.slice(0, 5).join(" | "));
  }
});

// 8 a bis. las preguntas de una entrevista: el índice y las respuestas casan, y desde ahí se abre el agente
await part("preguntas", async () => {
  for (const [i, u] of QUESTIONS.entries()) {
    const wrong = [...(await inner(u, i ? [DESK] : [DESK, HAND], !i)), ...(await linked(u, QUESTIONS[1 - i]))];
    const { p, c, errs } = await open(u + "?foto", ...DESK);
    const x = await p.evaluate(() => ({ to: [...document.querySelectorAll(".faq nav.row a")].map((a) => a.hash.slice(1)), at: [...document.querySelectorAll(".faq section.row[id]")].map((e) => e.id), lead: document.querySelector(".open .lead").textContent }));
    if (x.to.length < 8 || x.to.join() !== x.at.join()) wrong.push("el índice y las respuestas no son las mismas");
    if (!x.lead.startsWith(`${x.at.length} `)) wrong.push(`dice «${x.lead}» y hay ${x.at.length}`);
    await p.locator(".faq nav.row a").nth(2).click();
    await p.waitForTimeout(500);
    if (!(await p.evaluate((id) => Math.abs(document.getElementById(id).getBoundingClientRect().top) < 140, x.to[2]))) wrong.push("el índice no lleva a su respuesta");
    await p.locator(".asks button").click();
    await p.waitForSelector(".ask", { timeout: 6000 }).catch(() => wrong.push("el botón no abre el agente"));
    wrong.push(...errs);
    await c.close();
    say(!wrong.length, u, wrong.slice(0, 5).join(" | "));
  }
});

// 8 a ter. los problemas: se marcan con el teclado, el correo y el dossier llevan los marcados, y la dirección los recuerda
await part("problemas", async () => {
  for (const [i, u] of PAINS.entries()) {
    const wrong = [...(await inner(u, i ? [DESK] : [DESK, HAND], !i)), ...(await linked(u, PAINS[1 - i]))];
    const { p, c, errs } = await open(u, ...DESK);
    const list = await p.evaluate(() => [...document.querySelectorAll(".pain")].map((e) => e.textContent));
    const lead = await p.locator(".open .lead").textContent();
    if (list.length < 10 || !lead.includes(` ${list.length}, `)) wrong.push(`dice «${lead}» y hay ${list.length}`);
    if (await p.locator(".tally .acts").count()) wrong.push("la barra ofrece escribir sin nada marcado");
    for (const n of [0, 4]) {
      await p.locator(".pain input").nth(n).focus();
      await p.keyboard.press("Space");
    }
    await p.waitForTimeout(500);
    const read = () => p.evaluate(() => ({ on: [...document.querySelectorAll(".pain input:checked")].length, says: document.querySelector(".tally p").textContent, balls: document.querySelectorAll(".tally-balls i").length, mail: decodeURIComponent(document.querySelector(".tally .btn")?.href ?? ""), pdf: document.querySelector(".tally a.btn-txt")?.getAttribute("href") ?? "", search: location.search }));
    const x = await read();
    if (x.on !== 2 || x.balls !== 2 || !x.says.includes("2")) wrong.push(`marcados dos y sale ${JSON.stringify(x)}`);
    if (!x.mail.includes(list[0]) || !x.mail.includes(list[4]) || x.mail.includes(list[1])) wrong.push("el correo no lleva los marcados");
    if (!/\?fichas=[a-z0-9-]+\.[a-z0-9-]+$/.test(x.pdf) || x.pdf.split("=")[1] !== x.search.split("=")[1]) wrong.push(`el dossier no lleva los marcados: ${x.pdf} ${x.search}`);
    // lo que tiene el foco no puede quedar debajo de la barra
    const links = p.locator(".cure a");
    const hidden = [];
    for (let k = 4; k < Math.min(14, await links.count()); k++) {
      await links.nth(k).focus();
      if (await p.evaluate(() => document.activeElement.getBoundingClientRect().bottom > document.querySelector(".tally").getBoundingClientRect().top && document.activeElement.getBoundingClientRect().top < document.querySelector(".tally").getBoundingClientRect().bottom)) hidden.push(k);
    }
    if (hidden.length) wrong.push(`el foco se esconde bajo la barra en ${hidden.length} enlaces`);
    await p.reload();
    await p.waitForTimeout(700);
    if ((await read()).on !== 2) wrong.push("al recargar se pierde lo marcado");
    await p.locator(".tally a.btn-txt").click();
    await p.waitForURL(/dossier/, { timeout: 8000 }).catch(() => {});
    await p.waitForTimeout(900);
    const sheets = await p.evaluate(() => __v(".a4").length);
    if (sheets !== 4) wrong.push(`el dossier de los dos sale con ${sheets} hojas`);
    await p.goBack();
    await p.waitForTimeout(900);
    if ((await p.evaluate(() => __v(".pains")[0]?.querySelectorAll("input:checked").length)) !== 2) wrong.push("al volver se pierde lo marcado");
    await p.evaluate(() => __v(".tally button")[0].click());
    await p.waitForTimeout(300);
    if (await p.evaluate(() => __v(".pains")[0].querySelectorAll("input:checked").length || location.search.length)) wrong.push("«Borrar» no borra");
    wrong.push(...errs);
    await c.close();
    say(!wrong.length, u, wrong.slice(0, 5).join(" | "));
  }
});

// 8 b. el CV: sin figuras ni 3D que descargar, legible, y en papel son dos hojas
await part("cv", async () => {
  for (const [i, u] of CV.entries()) {
    const wrong = await linked(u, CV[1 - i]);
    for (const [w, h] of [DESK, HAND]) {
      const { p, c, errs } = await open(u, w, h, { reducedMotion: "no-preference" });
      const got = [];
      p.on("request", (r) => got.push(r.url()));
      await p.evaluate(axe);
      wrong.push(...errs, ...(await p.evaluate(() => window.axe.run(document, { resultTypes: ["violations"] }).then((r) => r.violations.map((x) => `${x.id}: ${x.nodes[0].target.join(" ")}`)))));
      await p.waitForTimeout(2500);
      if (await p.evaluate(() => __v(".fig").length)) wrong.push("lleva figuras");
      if (got.some((x) => /figuras/.test(x))) wrong.push("descarga figuras");
      const n = w > 500 ? await sheets(p) : null;
      if (n && n !== 2) wrong.push(`en papel son ${n} hojas`);
      await c.close();
      wrong.push(...(await contrast(u, w, h)).low.slice(0, 3).map((t) => `contraste a ${w}px: ${t}`));
    }
    say(!wrong.length, u, wrong.slice(0, 5).join(" | "));
  }
});

// ¿Encajo en tu oferta?: cómo lee, en scripts/check-fit.mjs; aquí, la página: los ejemplos, la propia, el enlace, el papel y que no se envía nada
await part("encaje", async () => {
  for (const [i, u] of FIT.entries()) {
    const wrong = await linked(u, FIT[1 - i]);
    for (const [w, h] of [DESK, HAND]) {
      const { p, c, errs } = await open(u, w, h, { reducedMotion: "no-preference" });
      const sent = [];
      p.on("request", (r) => sent.push(`${r.url()} ${r.postData() ?? ""}`));
      await p.evaluate(() => {
        window.__copied = "";
        Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async (x) => void (window.__copied = x) } });
      });
      const now = () => p.evaluate(() => ({ said: document.querySelector(".say-big").textContent, rows: Object.fromEntries(["done", "studied", "none"].map((k) => [k, [...document.querySelectorAll(`.fit-group:has(h3 i[data-level="${k}"]) dt`)].map((e) => e.firstChild.textContent)])), beads: document.querySelectorAll(".fit .balls i").length }));
      const tabs = p.locator(".fit .pick button");
      for (let k = 0; k < (await tabs.count()) - 1; k++) {
        await tabs.nth(k).click();
        await p.waitForTimeout(150);
        const x = await now();
        if (!x.rows.done.length || !x.rows.none.length || x.beads !== Object.values(x.rows).flat().length) wrong.push(`ejemplo ${k + 1}: ${JSON.stringify(x).slice(0, 160)}`);
        const { over, bad } = await p.evaluate(async () => ({ over: document.documentElement.scrollWidth - document.documentElement.clientWidth, bad: /undefined|NaN|\[object/.test(document.querySelector(".fit").textContent) }));
        if (over > 0 || bad) wrong.push(`ejemplo ${k + 1}: ${over ? `se sale ${over}px` : "texto roto"}`);
      }
      await p.evaluate(axe);
      wrong.push(...errs, ...(await p.evaluate(() => window.axe.run(document, { resultTypes: ["violations"] }).then((r) => r.violations.map((x) => `${x.id}: ${x.nodes[0].target.join(" ")}`)))));
      const n = w > 500 ? await sheets(p) : null;
      if (n && n > 1) wrong.push(`en papel son ${n} hojas`);
      // la propia
      await tabs.last().click();
      await p.waitForTimeout(120);
      if (!(await p.evaluate(() => document.activeElement.tagName === "TEXTAREA" && !document.activeElement.value))) wrong.push("«La tuya» no deja la caja vacía y lista");
      await p.keyboard.type("- Python, Java, pandas zanahoria");
      await p.waitForTimeout(250);
      let x = await now();
      // pandas solo se ha estudiado hasta que lo use un proyecto
      if (!x.rows.done.includes("Python") || x.rows.none.join() !== "Java" || Object.values(x.rows).flat().length !== 3) wrong.push(`la propia: ${JSON.stringify(x.rows)}`);
      const acts = p.locator(".fit .acts button");
      await acts.nth(0).click();
      const sum = await p.evaluate(() => window.__copied);
      await acts.nth(1).click();
      const link = await p.evaluate(() => window.__copied);
      if (!/Python/.test(sum) || !/Java/.test(sum) || /zanahoria/.test(sum + link) || !link.endsWith("#pide=python.java.pandas")) wrong.push(`lo que copia: ${sum.slice(0, 80)} · ${link}`);
      await p.fill(".fit textarea", "zanahoria");
      await p.waitForTimeout(200);
      x = await now();
      if (x.beads || (await acts.count())) wrong.push("dice algo de un texto que no reconoce");
      if (sent.some((r) => /zanahoria/i.test(r))) wrong.push("lo que se escribe sale del navegador");
      // un resultado en un enlace
      const q = await c.newPage();
      await q.goto(BASE + u + "#pide=python.erp+.-de.-fr");
      await q.waitForFunction(() => document.querySelectorAll(".fit .balls i").length === 2, null, { timeout: 4000 }).catch(() => wrong.push("no lee el enlace"));
      if (await q.evaluate(() => document.querySelector(".fit textarea").value)) wrong.push("el enlace trae un texto");
      await c.close();
      wrong.push(...(await contrast(u, w, h)).low.slice(0, 3).map((t) => `contraste a ${w}px: ${t}`));
    }
    say(!wrong.length, u, wrong.slice(0, 5).join(" | "));
  }
});

// el dossier: por puesto, a mano y por enlace; que ninguna hoja se salga del A4, en los dos idiomas, y que el PDF tenga las páginas que dice
await part("dossier", async () => {
  for (const [i, u] of DOSS.entries()) {
    const wrong = await linked(u, DOSS[1 - i]);
    for (const [w, h] of [DESK, HAND]) {
      const { p, c, errs } = await open(u, w, h, { reducedMotion: "no-preference" });
      await p.evaluate(() => {
        window.__copied = "";
        window.__prints = 0;
        window.print = () => void window.__prints++;
        Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async (x) => void (window.__copied = x) } });
      });
      const now = () =>
        p.evaluate(async () => {
          for (const im of document.querySelectorAll(".a4 img")) await im.decode().catch(() => {});
          const leaves = [...document.querySelectorAll(".a4")];
          return {
            said: document.querySelector(".doss-out p").textContent,
            n: leaves.length,
            names: leaves.slice(1, -1).map((a) => a.querySelector("h3").textContent),
            index: [...document.querySelectorAll(".a4-index li")].map((l) => l.textContent),
            // no se sale nada, y lo de dentro, ya encogido, cae justo encima de su hoja
            over: leaves.filter((a) => __off(a, a.firstElementChild) || a.firstElementChild.scrollHeight > a.firstElementChild.clientHeight + 1 || a.firstElementChild.scrollWidth > a.firstElementChild.clientWidth + 1).map((a) => a.querySelector("h3").textContent),
            // el pie de la última línea no puede pisar el texto
            tight: leaves.filter((a) => a.querySelector(".a4-foot") && a.querySelector(".a4-foot").getBoundingClientRect().top < a.querySelector(".a4-foot").previousElementSibling.getBoundingClientRect().bottom - 1).map((a) => a.querySelector("h3").textContent),
            lost: [...document.querySelectorAll(".a4 img")].filter((im) => !im.naturalWidth).map((im) => im.src),
            broken: /undefined(?! stages)|NaN|\[object/.test(document.querySelector(".doss").textContent),
            wide: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          };
        });
      const right = (x, what) => {
        const pages = Number(/(\d+) (?:páginas|pages)/.exec(x.said)?.[1]);
        if (x.n !== pages || x.index.length !== x.n - 2) wrong.push(`${what}: dice ${x.said} y son ${x.n} hojas`);
        if (x.over.length || x.tight.length) wrong.push(`${what}: no cabe ${[...new Set([...x.over, ...x.tight])].join(", ")}`);
        if (x.lost.length || x.broken || x.wide > 0) wrong.push(`${what}: ${x.lost.length ? `faltan ${x.lost.join(", ")}` : x.broken ? "texto roto" : `se sale ${x.wide}px`}`);
      };
      right(await now(), "al entrar");
      const tabs = p.locator(".doss .pick button");
      for (let k = 1; k < (await tabs.count()) - 1; k++) {
        await tabs.nth(k).click();
        right(await now(), await tabs.nth(k).textContent());
        if (!/^\?puesto=[a-z]+$/.test(new URL(p.url()).search)) wrong.push(`el enlace no guarda el puesto: ${p.url()}`);
      }
      // a mano: ninguno, dos en orden y todos
      await tabs.last().click();
      if ((await now()).n !== 1 || !(await p.locator(".doss-out .btn").isDisabled())) wrong.push("sin proyectos, deja guardar");
      const boxes = p.locator(".doss-list input");
      for (const k of [4, 1]) await boxes.nth(k).check();
      let x = await now();
      const names = await p.locator(".doss-list label").allTextContents();
      if (x.names.join() !== [names[4], names[1]].join()) wrong.push(`el orden no es el de marcar: ${x.names.join(", ")}`);
      await p.fill("#doss-to", "Zanahorias & Cía");
      if (!/Zanahorias & Cía/.test(await p.locator(".a4-front").textContent())) wrong.push("la portada no lleva para quién es");
      await p.locator(".doss-out .btn").click();
      await p.waitForTimeout(100);
      if ((await p.evaluate(() => window.__prints)) !== 1) wrong.push("«Guardar en PDF» no abre el diálogo");
      await p.locator(".doss-out .btn-txt").click();
      const link = await p.evaluate(() => window.__copied);
      if (!/\?fichas=[a-z0-9-]+\.[a-z0-9-]+$/.test(link) || /anahoria/i.test(link)) wrong.push(`lo que copia: ${link}`);
      for (let k = 0; k < (await boxes.count()); k++) await boxes.nth(k).check();
      x = await now();
      right(x, "con todos");
      if (x.n !== names.length + 2) wrong.push(`con todos, ${x.n} hojas`);
      const n = w > 500 ? await sheets(p) : null;
      if (n && n !== x.n) wrong.push(`el PDF tiene ${n} páginas y son ${x.n} hojas`);
      await p.evaluate(axe);
      wrong.push(...errs, ...(await p.evaluate(() => window.axe.run(document, { resultTypes: ["violations"] }).then((r) => r.violations.map((v) => `${v.id}: ${v.nodes[0].target.join(" ")}`)))));
      // por enlace
      const q = await c.newPage();
      await q.goto(link.replace(/^https?:\/\/[^/]+/, BASE));
      await q.waitForFunction((y) => [...document.querySelectorAll(".a4 h3")].slice(1, -1).map((e) => e.textContent).join() === y, [names[4], names[1]].join(), { timeout: 4000 }).catch(() => wrong.push("no lee el enlace"));
      await c.close();
      wrong.push(...(await contrast(u, w, h)).low.slice(0, 3).map((t) => `contraste a ${w}px: ${t}`));
    }
    say(!wrong.length, u, wrong.slice(0, 5).join(" | "));
  }
});

// todas las piezas juntas: cada una se abre con el título que dice la lista, lleva a su proyecto o a su nota y cabe; y el enlace abre la que pide
await part("probar", async () => {
  for (const [i, u] of LAB.entries()) {
    const wrong = await linked(u, LAB[1 - i]);
    for (const [w, h] of [DESK, HAND]) {
      const { p, c, errs } = await open(u, w, h, { reducedMotion: "no-preference" });
      const list = await p.locator(".lab-list .opts button").allTextContents();
      const homes = new Set();
      let third = "";
      for (const [k, name] of list.entries()) {
        if (w > 500) await p.locator(".lab-list .opts button").nth(k).click();
        else await p.locator(".lab select").selectOption({ label: name });
        await p.waitForFunction((n) => document.querySelector(".lab-piece h2")?.textContent === n, name, { timeout: 5000 }).catch(() => wrong.push(`«${name}» no se abre`));
        await p.waitForTimeout(120);
        if (k === 2) third = new URL(p.url()).searchParams.get("pieza");
        const x = await p.evaluate(() => ({ href: document.querySelector(".lab-from a").getAttribute("href"), wide: document.documentElement.scrollWidth - document.documentElement.clientWidth, broken: /undefined|NaN|\[object/.test(document.querySelector(".lab-piece").textContent) }));
        if (x.wide > 0 || x.broken) wrong.push(`«${name}» a ${w}px: ${x.broken ? "texto roto" : `se sale ${x.wide}px`}`);
        if (!(await exists(x.href))) wrong.push(`«${name}» lleva a ${x.href}, que no existe`);
        homes.add(x.href);
        // dentro de esta página la demo se lee igual y no pierde ningún mando
        const off = await p.evaluate(() => {
          const lost = [...document.querySelectorAll(".lab-piece :is(button, input, select, textarea)")].filter((e) => !e.getClientRects().length).length;
          const rgb = (c) => c.match(/[\d.]+/g).map(Number);
          const light = (c) => [0.2126, 0.7152, 0.0722].reduce((n, k, i) => n + k * (c[i] <= 10 ? c[i] / 3294.6 : ((c[i] / 255 + 0.055) / 1.055) ** 2.4), 0);
          const under = (e) => (e ? ((c) => (c.length < 4 || c[3] > 0.9 ? c : under(e.parentElement)))(rgb(getComputedStyle(e).backgroundColor)) : [255, 255, 255]);
          const dim = [...document.querySelectorAll(".lab-piece *")].filter((e) => {
            if (!e.getClientRects().length || e.closest("svg, :disabled, .sr-only") || ![...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim())) return false;
            const [a, b] = [light(rgb(getComputedStyle(e).color)), light(under(e))].sort((x, y) => y - x);
            return (a + 0.05) / (b + 0.05) < (parseFloat(getComputedStyle(e).fontSize) >= 24 ? 3 : 4.5);
          });
          return [lost ? `${lost} mandos escondidos` : "", ...dim.map((e) => `no se lee «${e.textContent.trim().slice(0, 30)}»`)].filter(Boolean);
        });
        if (off.length) wrong.push(`«${name}» a ${w}px: ${off.slice(0, 2).join(", ")}`);
      }
      if (homes.size !== list.length) wrong.push(`${list.length} piezas y ${homes.size} sitios`);
      // de la última se vuelve a la primera, y la primera no ensucia la dirección
      await p.locator(".lab-next button").click();
      await p.waitForFunction((n) => document.querySelector(".lab-piece h2")?.textContent === n, list[0], { timeout: 5000 }).catch(() => wrong.push("la siguiente a la última no es la primera"));
      if (new URL(p.url()).search) wrong.push(`la primera deja ${p.url()}`);
      await p.evaluate(axe);
      wrong.push(...errs, ...(await p.evaluate(() => window.axe.run(document, { resultTypes: ["violations"] }).then((r) => r.violations.map((v) => `${v.id}: ${v.nodes[0].target.join(" ")}`)))));
      if (w > 500) wrong.push(...(await sparse(p)));
      await p.goto(`${BASE}${u}?pieza=${third}`);
      await p.waitForFunction((n) => document.querySelector(".lab-piece h2")?.textContent === n, list[2], { timeout: 5000 }).catch(() => wrong.push("no lee el enlace"));
      await c.close();
      wrong.push(...(await contrast(u, w, h)).low.slice(0, 3).map((t) => `contraste a ${w}px: ${t}`));
    }
    say(!wrong.length, u, wrong.slice(0, 5).join(" | "));
  }
});

// los dos idiomas dicen lo mismo: las mismas partes y los mismos números, y nada escrito en el otro. Y en cada página, ningún id repetido ni enlace a una
// parte que no está. Los textos, uno a uno, en scripts/check-data.mjs
await part("idiomas", async () => {
  const { p, c } = await open(paths[1], 800, 600);
  const twins = [paths, WORKS, ...[[ES, EN], ROLES, NOTES, STAGES].flatMap(([a, b]) => a.map((u, i) => [u, b[i]])), CV, NUMBERS, FIT, DOSS, LAB, MINUTE, QUESTIONS, PAINS, CARD];
  for (const [es, en] of twins) {
    const wrong = await p.evaluate(
      async ([es, en]) => {
        const out = [];
        const read = async (u) => {
          const d = new DOMParser().parseFromString(await (await fetch(u)).text(), "text/html");
          // cada id, una vez; y cada enlace a una parte de la misma página, a una que esté
          const ids = [...d.querySelectorAll("[id]")].map((e) => e.id);
          const twice = ids.find((id, i) => ids.indexOf(id) !== i);
          if (twice) out.push(`dos cosas con id «${twice}» en ${u}`);
          const loose = [...d.querySelectorAll("a[href]")].map((e) => new URL(e.getAttribute("href"), new URL(u, location.origin))).find((h) => h.pathname === u && h.hash.length > 1 && !h.hash.includes("=") && !ids.includes(decodeURIComponent(h.hash.slice(1))));
          if (loose) out.push(`${loose.hash} no lleva a ningún sitio en ${u}`);
          const m = d.querySelector("main");
          m.querySelectorAll("script, style, svg, textarea").forEach((e) => e.remove());
          return m;
        };
        const [a, b] = [await read(es), await read(en)];
        for (const q of ["h1", "h2", "h3", "h4", "section", "a", "button", "img", "figure", "li", "dt", "dd", "p", "input"]) {
          const [x, y] = [a, b].map((m) => m.querySelectorAll(q).length);
          if (x !== y) out.push(`${q}: ${x} y ${y}`);
        }
        // sin nombres (3D, 316L, 3.º B), direcciones ni minutos de lectura; en el CV, la nota de aquí no dice «sobre 10»
        const text = (m) => m.innerHTML.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\S+\.(?:com|app|dev)\S*|\d+ min\b|\b[A-Za-z]+-?\d[\w.]*|\b\d+(?!M\b)[A-Z]\w*|\d+\.?[ºª]|9[.,]41(?:\/10)?/g, " ");
        const count = (m, re, tidy) => (text(m).match(re) ?? []).map(tidy).reduce((n, x) => n.set(x, (n.get(x) ?? 0) + 1), new Map());
        const x = count(a, /\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:,\d+)?/g, (n) => n.replaceAll(".", "").replace(",", "."));
        const y = count(b, /\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?/g, (n) => n.replaceAll(",", ""));
        const odd = [...new Set([...x.keys(), ...y.keys()])].filter((n) => x.get(n) !== y.get(n));
        if (odd.length) out.push(`números: ${odd.slice(0, 5).map((n) => `${n} (${x.get(n) ?? 0} y ${y.get(n) ?? 0})`).join(", ")}`);
        // una frase con más palabras de las corrientes del otro idioma que del suyo
        const words = { es: /(?<![\p{L}])(?:el|la|los|las|de|del|que|con|una|un|para|por|cada|se|su|lo|al|más|sin|cuando|está)(?![\p{L}])/giu, en: /(?<![\p{L}])(?:the|of|and|to|with|for|is|are|that|what|which|every|each|from|by|how|when|its|on)(?![\p{L}])/giu };
        const n = (t, l) => (t.match(words[l]) ?? []).length;
        for (const [m, own, other] of [[a, "es", "en"], [b, "en", "es"]]) {
          const lost = [...m.querySelectorAll("p, li, dt, dd, h1, h2, h3, h4, a, button, span, figcaption, label, th, td")].filter((e) => !e.children.length && !e.closest("[lang]") && n(e.textContent, other) >= 2 && n(e.textContent, other) > n(e.textContent, own));
          if (lost.length) out.push(`en ${own}: «${lost[0].textContent.trim().slice(0, 60)}»`);
        }
        return out;
      },
      [es, en],
    );
    say(!wrong.length, `${es} y ${en} dicen lo mismo`, wrong.slice(0, 4).join(" | "));
  }
  await c.close();
});

// una dirección que no existe: en su idioma, con su figura y con salida a lo importante
await part("perdido", async () => {
  const [es, en] = paths.map((h) => (h === "/" ? "" : h));
  const say404 = { es: "Esta página no existe", en: "This page does not exist" };
  for (const [u, lang] of [[`${es}/no-existe`, "es"], [`${en}/no-existe`, "en"], [`${es}/proyectos/no-existe`, "es"], [`${en}/notes/no/existe`, "en"], [`${en}/background/no-existe`, "en"]]) {
    const wrong = [];
    // entera en lo que manda el servidor, sin esperar al JavaScript, y con el código de lo que no existe
    const r = await fetch(BASE + u);
    const sent = await r.text();
    if (r.status !== 404 || !sent.includes(`<html lang="${lang}"`) || !sent.includes(`<title>${say404[lang]}`) || !sent.includes(`<h1>${say404[lang]}</h1>`)) wrong.push(`responde ${r.status} y no trae la página hecha`);
    for (const [w, h] of [DESK, HAND]) {
      const { p, c, errs } = await open(`${u}?foto`, w, h);
      wrong.push(...errs.filter((e) => !e.includes("existe")));
      await p.waitForFunction(() => document.querySelector("main.lost"), null, { timeout: 6000 }).catch(() => wrong.push("no sale la página"));
      const x = await p.evaluate(() => {
        const seen = (q) => [...document.querySelectorAll(q)].filter((e) => e.getClientRects().length);
        return {
          title: document.title,
          lang: document.documentElement.lang,
          h1: seen("h1").map((e) => e.textContent),
          over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          ways: seen(".lost .made a").map((a) => a.getAttribute("href")),
          feet: seen("footer").length,
        };
      });
      if (!x.title.startsWith(say404[lang]) || x.lang !== lang || x.h1.join() !== say404[lang]) wrong.push(`dice «${x.h1.join(" / ")}», con el título «${x.title}» y en «${x.lang}»`);
      if (x.over > 0) wrong.push(`a ${w}px se sale ${x.over}px`);
      wrong.push(...(await photos(p)).wrong);
      if (x.feet !== 1) wrong.push(`${x.feet} pies`);
      const dead = (await Promise.all(x.ways.map(async (h) => (await fetch(BASE + h)).ok || h))).filter((r) => r !== true);
      if (x.ways.length < 5 || dead.length) wrong.push(`salidas: ${x.ways.length}, y no van a ningún sitio ${dead.join(", ") || "ninguna"}`);
      await p.evaluate(axe);
      wrong.push(...(await p.evaluate(() => window.axe.run(document, { resultTypes: ["violations"] }).then((r) => r.violations.map((x) => `${x.id}: ${x.nodes[0].target.join(" ")}`)))));
      await c.close();
    }
    const { low } = await contrast(u, ...DESK);
    wrong.push(...low.slice(0, 3).map((t) => `contraste: ${t}`));
    say(!wrong.length, `${u} dice que no existe, en su idioma y con salida`, wrong.slice(0, 5).join(" | "));
  }
  // y lo que sí existe sigue en su sitio: la otra versión, con la imagen que sale al compartirla
  for (const u of paths.includes("/v2") ? ["/es", "/"] : ["/es/v1", "/v1"]) {
    const r = await fetch(BASE + u);
    const og = (await r.text()).match(/property="og:image" content="([^"]+)"/)?.[1];
    const at = og && new URL(og);
    const img = at && (await fetch(BASE + at.pathname + at.search));
    say(r.ok && !!img?.ok, `${u}, la versión anterior, sigue entera y con su imagen`, `${r.status}, ${og}: ${img?.status}`);
  }
});

// sin cobertura, o con la web actualizada mientras la pestaña estaba abierta: lo que no se descarga lo dice en su sitio, y lo demás sigue
await part("cortes", async () => {
  const CHUNKS = "**/_next/static/chunks/**";
  const seen = (p, q) => p.evaluate((q) => [...document.querySelectorAll(q)].filter((e) => e.getClientRects().length).map((e) => e.textContent.trim()), q);
  for (const [i, lang] of ["es", "en"].entries()) {
    const t = { es: ["Esta demo no se ha cargado", "Esta página no se ha cargado", "Volver a cargar"], en: ["This demo did not load", "This page did not load", "Load it again"] }[lang];
    const wrong = [];
    // una demo, al elegirla en la página que las tiene todas
    {
      const { p, c } = await open(`${LAB[i]}?foto`, ...DESK);
      const names = await p.locator(".lab-list .opts button").allTextContents();
      await p.route(CHUNKS, (r) => r.abort());
      await p.locator(".lab-list .opts button").nth(9).click();
      if (!(await p.waitForFunction((x) => document.querySelector(".lab-piece h2")?.textContent === x, t[0], { timeout: 8000 }).catch(() => null))) wrong.push(`la demo no lo dice: ${await seen(p, ".lab-piece h2")}`);
      if (!(await seen(p, "h1")).length || !(await seen(p, ".hd-nav a")).length) wrong.push("se ha llevado la página");
      await p.evaluate(axe);
      wrong.push(...(await p.evaluate(() => window.axe.run(document, { resultTypes: ["violations"] }).then((r) => r.violations.map((x) => `${x.id}: ${x.nodes[0].target.join(" ")}`)))));
      await p.unroute(CHUNKS);
      await p.getByRole("button", { name: t[2] }).first().click();
      if (!(await p.waitForFunction((x) => document.querySelector(".lab-piece h2")?.textContent === x, names[9], { timeout: 8000 }).catch(() => null))) wrong.push("al volver a cargar no sale la demo");
      await c.close();
    }
    // la demo de un proyecto, al llegar: se corta el archivo que la trae, sea el que sea
    {
      const { p, c } = await open(`${[ES, EN][i][0]}?foto`, ...HAND);
      const files = await p.evaluate(() => performance.getEntriesByType("resource").map((e) => e.name).filter((n) => n.includes("/static/chunks/") && n.endsWith(".js")));
      const title = (await seen(p, "h1")).join();
      for (const f of files) {
        await p.route(f, (r) => r.abort());
        await p.goto(`${BASE}${[ES, EN][i][0]}?foto`);
        await p.waitForTimeout(500);
        if ((await seen(p, "h1")).join() !== title) wrong.push(`sin ${f.split("/").pop()} la página se queda en «${(await p.evaluate(() => document.body.innerText)).slice(0, 40)}»`);
        await p.unroute(f);
      }
      await c.close();
    }
    // una página entera, al ir a ella
    for (const [w, h] of [DESK, HAND]) {
      const { p, c } = await open(`${paths[i]}?foto`, w, h);
      const a = p.locator(`footer a[href="${FIT[i]}"]`).last();
      await a.scrollIntoViewIfNeeded();
      await p.waitForTimeout(400);
      await p.route(CHUNKS, (r) => r.abort());
      await a.click();
      await p.waitForURL(`**${FIT[i]}`, { timeout: 8000 }).catch(() => wrong.push("no llega a la página"));
      await p.waitForTimeout(1200);
      const [h1] = await seen(p, "h1");
      // si ya la tenía descargada, sale; si no, lo dice
      if (!h1 || !(await seen(p, ".hd-name")).length) wrong.push(`a ${w}px se queda en blanco`);
      if (h1 === t[1]) {
        await p.unroute(CHUNKS);
        await p.getByRole("button", { name: t[2] }).first().click();
        if (!(await p.waitForFunction((x) => ![...document.querySelectorAll("h1")].some((e) => e.textContent === x), t[1], { timeout: 8000 }).catch(() => null))) wrong.push("al volver a cargar no sale la página");
      }
      // y en el menú no se queda encendida la sección de la que se viene
      const lit = await seen(p, ".hd-nav [aria-current]");
      if (lit.length) wrong.push(`sigue encendido «${lit}»`);
      await c.close();
    }
    say(!wrong.length, `si algo no se descarga, lo dice en su sitio (${lang})`, wrong.slice(0, 5).join(" | "));
  }
});

// traducida por el navegador: Chrome y Edge cambian cada texto por un <font>, y Safari, por otro texto. La misma sesión, con y sin traductor, tiene que
// acabar diciendo lo mismo (components/v2/translated.ts). Sin eso, media página se quedaba en la cifra de antes o se caía
await part("traducida", async () => {
  /** Hace de traductor: pone cada texto en mayúsculas, también los que van apareciendo. */
  const translate = (font) => {
    const mine = new WeakSet();
    const swap = (t) => {
      const up = t.parentNode;
      if (mine.has(t) || !t.data.trim() || !up || /^(SCRIPT|STYLE|TEXTAREA|FONT)$/.test(up.nodeName) || up.closest("svg")) return;
      const y = font ? document.createElement("font") : document.createTextNode("");
      y.textContent = t.data.toUpperCase();
      mine.add(y);
      if (font) return up.replaceChild(y, t);
      up.insertBefore(y, t);
      up.removeChild(t);
    };
    const all = (root) => {
      const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      const list = [];
      while (walk.nextNode()) list.push(walk.currentNode);
      list.forEach(swap);
    };
    all(document.body);
    new MutationObserver((ms) => {
      for (const m of ms) {
        for (const n of m.addedNodes) {
          if (!n.isConnected) continue;
          if (n.nodeType === 3) swap(n);
          else if (n.nodeType === 1 && n.nodeName !== "FONT") all(n);
        }
        if (m.type === "characterData" && m.target.isConnected) swap(m.target);
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  };
  const move = async (p) => {
    for (const x of await p.locator(".lab-piece input[type=range]").all()) {
      await x.focus();
      for (let n = 0; n < 3; n++) await p.keyboard.press("ArrowRight");
    }
    for (const x of await p.locator(".lab-piece .pick").all()) await x.locator("button").nth(1).click();
    for (const x of (await p.locator(".lab-piece input[type=checkbox]").all()).slice(0, 3)) await x.click();
  };
  const mark = async (p) => {
    for (const k of [0, 2, 3, 2]) await p.locator(".pain input").nth(k).click({ force: true });
  };
  const choose = async (p) => {
    for (const k of [2, 3, 7]) await p.locator(".doss input[type=checkbox]").nth(k).click();
  };
  // traducidos, los nombres son más largos: la cabecera pasa al menú y no se sale nada
  for (const w of [1280, 390]) {
    const { p, c } = await open(paths[1] + "?foto", w, 800);
    const x = await p.evaluate(() => {
      document.documentElement.classList.add("translated-ltr");
      for (const e of document.querySelectorAll(".hd a, .hd button")) e.append(" und noch etwas");
      const box = (q) => [...document.querySelectorAll(q)].filter((e) => e.getClientRects().length).map((e) => e.getBoundingClientRect());
      return { nav: box(".hd-nav").length, menu: box(".hd-menu").length, right: Math.max(...box(".hd a, .hd button").map((r) => r.right)), room: document.documentElement.clientWidth };
    });
    say(!x.nav && x.menu === 1 && x.right <= x.room && x.right > x.room - 140, `traducida, la cabecera cabe a ${w}px`, JSON.stringify(x));
    await c.close();
  }
  for (const [u, at, use] of [...["rules", "plant", "days", "queue", "margin", "reach"].map((id) => [`${LAB[1]}?pieza=${id}&foto`, ".lab-piece", move]), [`${PAINS[1]}?foto`, "main", mark], [`${DOSS[1]}?foto`, ".doss", choose]]) {
    const said = [];
    const wrong = [];
    for (const how of [null, true, false]) {
      const { p, c, errs } = await open(u, ...DESK);
      if (how !== null) await p.evaluate(translate, how);
      await use(p).catch((e) => wrong.push(`no se puede usar: ${e.message.split("\n")[0]}`));
      await p.waitForTimeout(400);
      said.push(await p.evaluate((q) => document.querySelector(q)?.textContent.replace(/\s+/g, " ").toUpperCase() ?? "", at));
      wrong.push(...errs);
      await c.close();
    }
    for (const [k, name] of [[1, "Chrome"], [2, "Safari"]]) {
      let i = 0;
      while (i < said[0].length && said[0][i] === said[k][i]) i++;
      if (said[0] !== said[k]) wrong.push(`con el traductor de ${name}: «${said[k].slice(Math.max(0, i - 20), i + 30)}» en vez de «${said[0].slice(Math.max(0, i - 20), i + 30)}»`);
    }
    say(said[0].length > 100 && !wrong.length, `${u} traducida por el navegador sigue funcionando`, wrong.slice(0, 3).join(" | "));
  }
});

// copiar, donde el navegador no da el portapapeles (el que llevan dentro algunas aplicaciones): lo hace a la antigua y lo dice. Y si ni eso, no se rompe
await part("copiar", async () => {
  for (const [i, said] of [[0, /copiad/i], [1, /copied/i]]) {
    const wrong = [];
    for (const [u, q, name] of [[paths[i], ".contact .acts button", "el correo"], [CARD[i], ".kard .btn-txt", "la tarjeta"], [DOSS[i], ".doss .btn-txt", "el dossier"], [FIT[i], ".fit .btn-txt", "la oferta"]]) {
      const { p, c, errs } = await open(`${u}?foto`, ...DESK);
      const got = await p.evaluate(() => {
        Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true });
        window.__got = [];
        const exec = document.execCommand.bind(document);
        document.execCommand = (x) => (window.__got.push(String(document.activeElement?.value ?? getSelection())), exec(x), true);
        return true;
      });
      const b = p.locator(q).filter({ hasText: /copi|copy|enlace|link/i }).first();
      await b.scrollIntoViewIfNeeded().catch(() => {});
      await b.click({ timeout: 4000 }).catch((e) => wrong.push(`${name}: ${e.message.split("\n")[0]}`));
      await p.waitForFunction((re) => [...document.querySelectorAll("main button")].some((e) => new RegExp(re, "i").test(e.textContent)), said.source, { timeout: 3000 }).catch(() => wrong.push(`${name}: no dice que lo ha copiado`));
      const text = await p.evaluate(() => window.__got.join());
      if (!got || !/@|https?:|Carlos/.test(text)) wrong.push(`${name}: copia «${text.slice(0, 40)}»`);
      wrong.push(...errs);
      await c.close();
    }
    say(!wrong.length, `copiar sin portapapeles (${i ? "en" : "es"})`, wrong.slice(0, 4).join(" | "));
  }
});

// en un minuto: pasa sola, se para en cuanto alguien toma el mando, y se puede ir a cualquier escena
await part("minuto", async () => {
  for (const [i, u] of MINUTE.entries()) {
    const wrong = await linked(u, MINUTE[1 - i]);
    for (const [w, h] of [DESK, HAND]) {
      const { p, c, errs } = await open(u + "?foto", w, h, { reducedMotion: "no-preference" });
      const main = p.locator(".player > button").first();
      const label = () => main.textContent();
      const reach = (k, ms = 6000) => p.waitForFunction((k) => Math.abs([...document.querySelectorAll(".scene")].at(k).getBoundingClientRect().top) < 2, k, { timeout: ms }).then(() => true, () => false);
      const n = await p.locator(".scene").count();
      if (n < 6 || n !== (await p.locator(".player li").count())) wrong.push(`${n} escenas y ${await p.locator(".player li").count()} mandos`);
      const stop = await label();
      if (!(await reach(1, 18000))) wrong.push(`a ${w}px no pasa sola a la segunda`);
      await main.click();
      const play = await label();
      if (play === stop) wrong.push("el botón de parar no cambia");
      const fill = () => p.evaluate(() => document.querySelectorAll(".player i")[1].style.transform);
      const was = await fill();
      await p.waitForTimeout(700);
      if (was !== (await fill())) wrong.push("sigue después de pararla");
      await p.locator(".player li button").nth(4).click();
      if (!(await reach(4))) wrong.push("no va a la quinta");
      await p.keyboard.press("ArrowRight");
      if (!(await reach(5))) wrong.push("la flecha no pasa a la siguiente");
      await main.click();
      if ((await label()) !== stop) wrong.push("no se reanuda");
      if (w > 500) await p.mouse.wheel(0, 120);
      else await p.evaluate(() => document.querySelector("main").dispatchEvent(new Event("touchmove", { bubbles: true })));
      await p.waitForTimeout(200);
      if ((await label()) !== play) wrong.push("al mover la página a mano no se para");
      // al final se puede ver otra vez, y vuelve a la primera
      await p.locator(".player li button").last().click();
      if (!(await reach(-1))) wrong.push("no va a la última");
      await main.click();
      await p.waitForFunction((t) => !t.includes(document.querySelector(".player > button").textContent), [play, stop], { timeout: 9000 }).catch(() => wrong.push("al acabar no ofrece verla otra vez"));
      await main.click();
      if (!(await reach(0))) wrong.push("no vuelve a empezar");
      for (const href of await p.evaluate(() => [...document.querySelectorAll(".scene a[href^='/']")].map((a) => a.getAttribute("href")))) {
        const [to, part] = href.split("#");
        if (!(await exists(to)) || (part && !(await (await fetch(BASE + to)).text()).includes(`id="${part}"`))) wrong.push(`${href} no existe`);
      }
      await p.evaluate(axe);
      wrong.push(...errs, ...(await p.evaluate(() => window.axe.run(document, { resultTypes: ["violations"] }).then((r) => r.violations.map((v) => `${v.id}: ${v.nodes[0].target.join(" ")}`)))));
      if (w > 500) wrong.push(...(await sparse(p)));
      await c.close();
    }
    for (const [w, h] of [DESK, HAND, [375, 553], [667, 375], [844, 390], [320, 256]]) wrong.push(...(await contrast(u, w, h)).low.slice(0, 3).map((t) => `contraste a ${w} × ${h}: ${t}`));
    // con menos movimiento no se mueve sola, y con el zoom al máximo los mandos no tapan el texto
    const calm = await open(u, 320, 256);
    await calm.p.waitForTimeout(1200);
    const x = await calm.p.evaluate(() => ({ y: scrollY, fixed: getComputedStyle(document.querySelector(".player")).position }));
    if (x.y) wrong.push("con menos movimiento se mueve sola");
    if (x.fixed === "fixed") wrong.push("con mucho zoom los mandos tapan el texto");
    await calm.c.close();
    say(!wrong.length, u, wrong.slice(0, 5).join(" | "));
  }
});

// la tarjeta: el código, leído con otro programa, abre la página elegida; el contacto que se guarda y las dos páginas para imprimir
await part("tarjeta", async () => {
  const jsqr = need("jsqr").default ?? need("jsqr");
  const scan = async (el) => {
    const { data, info } = await sharp(await el.screenshot()).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    return jsqr(new Uint8ClampedArray(data), info.width, info.height)?.data;
  };
  for (const [i, u] of CARD.entries()) {
    const wrong = await linked(u, CARD[1 - i]);
    for (const [w, h] of [DESK, HAND]) {
      const { p, c, errs } = await open(u, w, h, { reducedMotion: "no-preference" });
      await p.evaluate(() => {
        window.__copied = "";
        Object.defineProperty(navigator, "share", { configurable: true, value: undefined });
        Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async (x) => void (window.__copied = x) } });
      });
      const doors = p.locator(".kard .pick button");
      const seen = new Set();
      for (let k = 0; k < (await doors.count()); k++) {
        await doors.nth(k).click();
        await p.waitForTimeout(80);
        const url = await p.locator(".kard-reach li:last-child a").getAttribute("href");
        const got = await scan(p.locator(w > 500 ? ".faces .qr" : ".kard-code .qr"));
        if (got !== url) wrong.push(`a ${w}px, «${await doors.nth(k).textContent()}» se lee ${got} y es ${url}`);
        if (!(await exists(new URL(url).pathname))) wrong.push(`el código abre ${url}, que no existe`);
        seen.add(url);
      }
      if (seen.size !== (await doors.count())) wrong.push("dos opciones abren lo mismo");
      const x = await p.evaluate(() => ({ wide: document.documentElement.scrollWidth - document.documentElement.clientWidth, over: [...document.querySelectorAll(".faces .face > div")].some((d) => d.scrollHeight > d.clientHeight + 1 || d.scrollWidth > d.clientWidth + 1 || __off(d.parentElement, d)), vcf: document.querySelector('.kard a[href$=".vcf"]').getAttribute("href") }));
      if (x.wide > 0) wrong.push(`a ${w}px se sale ${x.wide}px`);
      if (x.over) wrong.push(`a ${w}px no cabe en la tarjeta`);
      const card = await fetch(BASE + x.vcf);
      const text = await card.text();
      if (!/^text\/vcard/.test(card.headers.get("content-type")) || !/^BEGIN:VCARD\r\n[^]*\r\nEND:VCARD\r\n$/.test(text) || !/\r\nEMAIL[^:]*:\S+@\S+\r\n/.test(text) || /\r\n(TEL|ADR)/.test(text)) wrong.push(`el contacto: ${text.slice(0, 120)}`);
      const n = w > 500 ? await sheets(p) : null;
      if (n && n !== 2) wrong.push(`en papel son ${n} páginas`);
      await p.evaluate(axe);
      wrong.push(...errs, ...(await p.evaluate(() => window.axe.run(document, { resultTypes: ["violations"] }).then((r) => r.violations.map((v) => `${v.id}: ${v.nodes[0].target.join(" ")}`)))));
      await c.close();
      wrong.push(...(await contrast(u, w, h)).low.slice(0, 3).map((t) => `contraste a ${w}px: ${t}`));
    }
    say(!wrong.length, u, wrong.slice(0, 5).join(" | "));
  }
});

// 8 bis. la pieza interactiva de cada proyecto: se tocan todos los mandos, uno a uno, y nada se rompe ni se queda sin texto
// las capturas: todas se cargan, se eligen, se abren a pantalla completa, caben y se cierran con Escape
await part("capturas", async () => {
  let n = 0;
  for (const u of [...ES, EN[0]])
    for (const [w, h] of [
      [1280, 800],
      [390, 780],
      [844, 390],
    ]) {
      const { p, c, errs } = await open(u + "?foto", w, h);
      const box = p.locator(".shots");
      if (await box.count()) {
        n++;
        const wrong = [];
        const all = await box.locator(".opts button").count();
        const loaded = async (q) => p.waitForFunction((q) => [...document.querySelectorAll(q)].some((i) => i.complete && i.naturalWidth && i.alt), q, { timeout: 6000 }).then(() => true, () => false);
        await box.scrollIntoViewIfNeeded();
        for (let i = 0; i < Math.max(1, all); i++) {
          if (all) await box.locator(".opts button").nth(i).click();
          if (!(await loaded(".shot img[data-on]"))) wrong.push(`la ${i + 1} no carga`);
        }
        await box.locator(".shot").click();
        if (!(await loaded(".big-shot[open] img"))) wrong.push("a pantalla completa no carga");
        const fit = async () =>
          p.evaluate(() => {
            const r = (q) => document.querySelector(q).getBoundingClientRect();
            const i = r(".big-shot-view img");
            const cap = r(".big-shot-cap");
            const top = r(".big-shot-bar").bottom - 1;
            const end = (cap.height ? cap.top : innerHeight) + 1;
            return i.top >= top && i.bottom <= end && i.left >= -1 && i.height > 200 ? "" : `mal puesta: ${[i.top, i.bottom, i.left, top, end].map(Math.round)}`;
          });
        wrong.push(await fit());
        if (all) {
          const name = () => p.locator("#big-shot").innerText();
          const was = await name();
          await p.keyboard.press("ArrowRight");
          if ((await name()) === was) wrong.push("las flechas no cambian de captura");
          await loaded(".big-shot[open] img");
          wrong.push(await fit());
        }
        await p.keyboard.press("Escape");
        await p.waitForTimeout(150);
        if (await p.evaluate(() => document.querySelector(".big-shot").open || document.activeElement.className !== "shot")) wrong.push("Escape no la cierra o el foco no vuelve");
        const bad = [...wrong.filter(Boolean), ...errs];
        say(!bad.length, `capturas de ${u} a ${w}px: ${all || 1}`, bad.join(" | "));
      }
      await c.close();
    }
  say(process.env.IDS || n > 12, `${n} repasos de capturas`);
});

await part("piezas", async () => {
  // las de un trabajo no están en ninguna ficha: la portada enlaza a su sitio en la página de las demos
  const jobs = (await Promise.all(paths.map(async (h) => [...(await (await fetch(BASE + h)).text()).split('id="experience"')[1].split('id="education"')[0].matchAll(/href="([^"]+\?pieza=[a-z]+)"/g)].map((m) => m[1])))).flat();
  if (!process.env.IDS) say(jobs.length > 1, `${jobs.length / 2} demos de un trabajo, en los dos idiomas`);
  for (const u of mine([...ES, ...EN, ...(process.env.IDS ? [] : [...NOTES.flat(), ...jobs])])) {
    const wrong = [];
    const { p, c, errs } = await open(`${u}${u.includes("?") ? "&" : "?"}foto`, u.startsWith("/es") ? 1280 : 390, 900);
    const box = p.locator(".try");
    if (!(await box.count())) {
      say(true, `${u}: sin pieza interactiva`);
      await c.close();
      continue;
    }
    await box.scrollIntoViewIfNeeded();
    await p.waitForTimeout(250);
    const look = async (what) => {
      const t = await box.innerText();
      const odd = /undefined|NaN|Infinity|\[object|null/.exec(t);
      if (odd) wrong.push(`${what}: «${odd[0]}»`);
      const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (over > 0) wrong.push(`${what}: se sale ${over}px`);
      return t;
    };
    const first = await look("al entrar");
    let changed = false;
    const n = await box.locator("input[type=range]").count();
    for (let i = 0; i < n; i++) {
      const r = box.locator("input[type=range]").nth(i);
      const label = await r.evaluate((e) => e.closest("label").querySelector("span").textContent);
      await r.focus();
      for (const key of ["Home", "End", "ArrowLeft", "ArrowLeft"]) {
        await p.keyboard.press(key);
        await p.waitForTimeout(25);
        changed = (await look(`${label} (${key})`)) !== first || changed;
      }
    }
    for (const what of ["input[type=checkbox]", "button"]) {
      const m = await box.locator(what).count();
      for (let i = 0; i < m; i++) {
        const e = box.locator(what).nth(i);
        if (!(await e.count()) || (await e.isDisabled())) continue;
        const label = (await e.evaluate((x) => (x.closest("label") ?? x).textContent)).trim().slice(0, 30);
        await e.click();
        await p.waitForTimeout(60);
        changed = (await look(label)) !== first || changed;
      }
    }
    if (!changed) wrong.push("al tocarla no cambia nada");
    await p.evaluate(axe);
    wrong.push(...(await p.evaluate(() => window.axe.run(document.querySelector(".try"), { resultTypes: ["violations"] }).then((r) => r.violations.map((x) => `${x.id}: ${x.nodes[0].target.join(" ")}`)))));
    say(!wrong.length && !errs.length, `pieza de ${u}`, [...new Set([...wrong, ...errs])].slice(0, 4).join(" | "));
    await c.close();
  }
});

// 8 ter. las cuentas de las piezas que usan un modelo de verdad, contra las cifras de sus fichas
await part("cuentas", async () => {
  const out = path.join(ROOT, ".next", "cuentas.mjs");
  await need("esbuild").build({
    stdin: { contents: `export { simulate } from "./components/v2/demos/oleacarb/sim"; export { runBatch } from "./components/v2/demos/oleacarb/montecarlo"; export { tsf, nsf, tpdf } from "./components/v2/demos/stats"; export { readings, split } from "./components/v2/demos/odds"; export { work } from "./content/projects";`, resolveDir: ROOT, loader: "ts" },
    bundle: true,
    format: "esm",
    platform: "node",
    outfile: out,
    alias: { "@": ROOT },
    logLevel: "error",
  });
  const m = await import(`file://${out}?${Date.now()}`);
  fs.rmSync(out);
  const near = (a, b, tol) => Math.abs(a - b) <= tol;
  const r = m.simulate({ price_hc: 8, char_yield: 0.32, mill: 0.75, ms: 21500, capex_f: 1, p_bone: 150, aid_ier: 0 });
  const [hc, capex, irr] = (m.work("oleacarb")?.figures ?? []).map((f) => f.value);
  if (hc) say(near(r.bal.hc, hc, 0.5) && near(r.capex, capex, 0.005) && near(r.irr * 100, irr, 0.005), "OleaCarb: la pieza da lo mismo que la ficha", `${r.bal.hc.toFixed(0)} t, ${r.capex.toFixed(2)} M€, ${(r.irr * 100).toFixed(2)} %`);
  // el arbitraje: el reparto suma el dinero que hay y cobra lo mismo en todos los resultados; y ni sale siempre ni no sale nunca
  const seen = m.readings(400).map((q) => m.split(q, 1000));
  const fair = seen.every(({ legs, sum }) => near(legs.reduce((a, l) => a + l.stake, 0), 1000, 0.02) && legs.every((l) => near(l.back, 1000 / sum, 0.05)));
  const gaps = seen.filter((x) => x.sum < 1).length;
  say(fair && gaps > 8 && gaps < 80, "Detector de arbitraje: el reparto cobra lo mismo en todos los resultados", `${gaps} huecos en 400 lecturas`);
  // valores de tabla de la t de Student y de la normal
  say(near(m.tsf(2.776445, 4), 0.025, 1e-6) && near(m.tsf(-1.637744, 3), 0.9, 1e-6) && near(m.nsf(1.959964), 0.025, 1e-6) && near(m.tpdf(0, 4), 0.375, 1e-9), "Quant Vol Stack: la t de Student cuadra con las tablas");
});

// 9. cuando el 3D no puede ir, quedan las fotos: una por parada, cargada, y sin errores
const fake = (o) => {
  const get = HTMLCanvasElement.prototype.getContext;
  if (o.sin)
    HTMLCanvasElement.prototype.getContext = function (t, a) {
      return /webgl/.test(t) ? null : get.call(this, t, a);
    };
  else
    HTMLCanvasElement.prototype.getContext = function (t, a) {
      return get.call(this, t, a && { ...a, failIfMajorPerformanceCaveat: false });
    };
  // que la gráfica por software de este navegador pase por una de verdad
  if (!o.sin && !o.procesador) {
    const q = WebGL2RenderingContext.prototype.getParameter;
    WebGL2RenderingContext.prototype.getParameter = function (k) {
      const v = q.call(this, k);
      return typeof v === "string" && /swiftshader|llvmpipe/i.test(v) ? "Tarjeta de prueba" : v;
    };
  }
  if (o.ahorro) Object.defineProperty(navigator, "connection", { value: { saveData: true }, configurable: true });
  if (o.freno)
    (function f() {
      requestAnimationFrame(f);
      const t = performance.now();
      while (performance.now() - t < o.freno);
    })();
};
/** Va de figura en figura y mira que cada una enseñe su imagen, entera, y que no haya ninguna en marcha. */
async function photos(p) {
  const n = await p.evaluate(() => __v(".fig").length);
  const wrong = [];
  const srcs = new Set();
  for (let i = 0; i < n; i++) {
    await p.evaluate((i) => __v(".fig")[i].scrollIntoView({ block: "center", behavior: "instant" }), i);
    const r = await p
      .waitForFunction((i) => { const f = __v(".fig")[i]; const e = f.querySelector("img"); return e?.complete && e.naturalWidth && getComputedStyle(e).visibility === "visible" && !f.querySelector("canvas") ? e.currentSrc.split("/").pop() : null; }, i, { timeout: 8000 })
      .then((x) => x.jsonValue(), () => null);
    if (r) srcs.add(r);
    else wrong.push(`${await p.evaluate((i) => __v(".fig")[i].dataset.fig, i)} no enseña su imagen`);
  }
  return { n, wrong, kinds: srcs.size };
}
const gl = await b.newPage().then(async (p) => {
  const ok = await p.evaluate(() => !!document.createElement("canvas").getContext("webgl2"));
  await p.close();
  return ok;
});
const live = args.includes("--directo");
if (live && !gl) say(false, "este navegador no tiene WebGL2 aquí: el 3D en directo no se puede probar");
if (live)
  await part("fotos", async () => {
    const cases = [
      ["sin WebGL", { sin: true }, {}],
      ["si la gráfica la hace el procesador", { procesador: true }, {}],
      ["con movimiento reducido", {}, { reducedMotion: "reduce" }],
      ["con ahorro de datos", { ahorro: true }, {}],
      ["si el 3D no se descarga", { corta: true }, {}],
      ["si no llega el JavaScript de la página", { nada: true }, {}],
    ];
    for (const [what, o, ctx] of cases)
      for (const [w, h] of [
        [1280, 800],
        [390, 780],
      ]) {
        const c = await context({ viewport: { width: w, height: h }, reducedMotion: "no-preference", ...phone(w), ...ctx });
        const p = await c.newPage();
        const errs = [];
        p.on("pageerror", (e) => errs.push(e.message));
        await p.addInitScript(fake, o);
        let cut = 0;
        if (o.corta) {
          // pasa todo menos lo que dibuja en 3D
          await p.route(/_next\/static\/chunks\/.*\.js/, async (r) => (/gl_Position/.test(await (await fetch(r.request().url())).text()) ? (cut++, r.abort()) : r.continue()));
        }
        if (o.nada) await p.route(/_next\/static\/chunks\/.*\.js/, (r) => r.abort());
        await p.goto(BASE + paths[0]);
        await p.waitForTimeout(2500);
        const r = await photos(p);
        // si se van a quedar las imágenes, no se descarga lo que dibuja
        if (!o.corta && !o.nada)
          for (const u of await p.evaluate(() => performance.getEntriesByType("resource").map((e) => e.name).filter((u) => /_next\/static\/chunks\/.*\.js/.test(u))))
            if (/gl_Position/.test(await (await fetch(u)).text())) r.wrong.push("se ha descargado el motor de las figuras");
        // y al entrar en un proyecto también
        await p.locator(".wall a").first().click();
        await p.waitForFunction((n) => location.pathname.split("/").length > n, paths[0].split("/").length, { timeout: 15000 }).catch(() => r.wrong.push("no se abre el proyecto"));
        await p.waitForTimeout(900);
        const r2 = o.corta || o.nada ? { wrong: [] } : await photos(p);
        r.wrong.push(...r2.wrong.map((x) => `proyecto, ${x}`));
        if (o.corta && !cut) r.wrong.push("no se ha cortado ninguna descarga");
        say(!r.wrong.length && !errs.length && r.kinds >= 7, `imágenes ${what} a ${w}px: ${r.n} figuras, ${r.kinds} imágenes`, [...r.wrong, ...errs].slice(0, 3).join(" | "));
        await c.close();
      }

    // un equipo que no llega dibuja con menos detalle, y si ni así, pasa a las imágenes en pocos segundos y no lo vuelve a intentar en la misma visita
    for (const freno of gl ? [60, 160, 450] : []) {
      const c = await context({ viewport: { width: 390, height: 780 }, reducedMotion: "no-preference" });
      const p = await c.newPage();
      await p.addInitScript(fake, { freno });
      await p.addInitScript(() => {
        window.__pasos = [];
        new MutationObserver(() => window.__pasos.push(document.documentElement.dataset.figs)).observe(document, { subtree: true, attributes: true, attributeFilter: ["data-figs"] });
      });
      await p.goto(BASE + paths[0]);
      await p.waitForSelector(".fig[data-live]", { timeout: 90000 });
      const t = Date.now();
      const out = await p.waitForSelector("html[data-figs=still]", { timeout: 30000 }).then(
        () => (Date.now() - t) / 1000,
        () => null,
      );
      const steps = await p.evaluate(() => window.__pasos.join());
      say(out !== null && out < 14 && steps === "light,still", `a ${freno} ms o más por fotograma baja el detalle y luego pasa a las imágenes`, out === null ? `no se rinde (${steps})` : `en ${out.toFixed(1)} s (${steps})`);
      if (out !== null && freno === 60) {
        const now = await photos(p);
        say(!now.wrong.length, "y todas enseñan su imagen", now.wrong.slice(0, 3).join(" | "));
        await p.goto(BASE + paths[1]);
        await p.waitForTimeout(5000);
        say(await p.evaluate(() => !document.querySelector(".fig canvas")), "y al cambiar de idioma sigue en imágenes");
      }
      await c.close();
    }

    // si el sistema le quita la gráfica, la recupera una vez; a la segunda, fotos
    if (gl) {
      const { p, c, errs } = await open(paths[0] + "?3d", 640, 420, { reducedMotion: "no-preference" });
      const drop = () => p.evaluate(() => document.querySelector(".fig canvas").getContext("webgl2").getExtension("WEBGL_lose_context").loseContext());
      await p.waitForSelector(".fig[data-live]", { timeout: 90000 });
      await p.evaluate(() => (window.__una = document.querySelector(".fig[data-live]")));
      await drop();
      const back = await p.waitForFunction(() => { const c = window.__una.querySelector("canvas"); return window.__una.dataset.live !== undefined && c && !c.getContext("webgl2").isContextLost(); }, null, { timeout: 60000 }).then(
        () => true,
        () => false,
      );
      say(back, "tras perder la gráfica, la figura vuelve");
      if (back) await drop();
      await p.waitForTimeout(4000);
      say((await p.evaluate(() => window.__una.dataset.live === undefined && window.__una.querySelector("img")?.naturalWidth > 0)) && !errs.length, "si la pierde otra vez, su imagen", errs.slice(0, 2).join(" | "));
      await c.close();
    }

    // sin JavaScript se lee todo
    {
      const c = await context({ viewport: { width: 1280, height: 800 }, javaScriptEnabled: false });
      const p = await c.newPage();
      await p.goto(BASE + paths[0]);
      const texts = await p.locator("main h1, main h2, main h3").all();
      let hid = 0;
      for (const t of texts) if (!(await t.isVisible())) hid++;
      const pics = await p.locator(".fig img").count();
      if (pics < 5) hid += 100;
      say(texts.length > 20 && !hid, `sin JavaScript se ven los ${texts.length} títulos y las ${pics} imágenes`, hid ? `${hid % 100} ocultos` : "");
      await c.close();
    }
  });

// 10. las figuras en marcha, por toda la portada: cada una se enciende al llegar y se apaga al irse
if (live && gl)
  await part("directo", async () => {
    for (const [w, h] of [
      [900, 560],
      [390, 780],
    ]) {
      const { p, c, errs } = await open(paths[0] + "?3d", w, h, { reducedMotion: "no-preference" });
      const wrong = [];
      const n = await p.evaluate(() => __v(".fig").length);
      let most = 0;
      for (let i = 0; i < n; i++) {
        await p.evaluate((i) => __v(".fig")[i].scrollIntoView({ block: "center", behavior: "instant" }), i);
        const on = await p.waitForFunction((i) => __v(".fig")[i].dataset.live !== undefined, i, { timeout: 30000 }).catch(() => null);
        if (!on) wrong.push(`${await p.evaluate((i) => __v(".fig")[i].dataset.fig, i)} no arranca`);
        await p.waitForTimeout(700);
        most = Math.max(most, await p.evaluate(() => document.querySelectorAll("canvas").length));
        // lo que pasa por debajo de la cabecera no deja huecos sin pintar
        await p.evaluate((i) => scrollBy({ top: __v(".fig")[i].getBoundingClientRect().top + 8, behavior: "instant" }), i);
        await p.waitForTimeout(250);
        if (!(await sharp(await p.screenshot()).stats()).isOpaque) wrong.push(`con la figura ${i + 1} debajo de la cabecera queda un trozo sin pintar`);
      }
      if (most > 5) wrong.push(`${most} figuras encendidas a la vez`);
      const img = await p.evaluate(() => performance.getEntriesByType("resource").filter((e) => /\/figuras\//.test(e.name)).length);
      if (img) wrong.push(`descarga ${img} imágenes que no hacen falta`);
      say(!wrong.length && !errs.length, `figuras en marcha a ${w}px: ${n}, y como mucho ${most} a la vez`, [...wrong, ...new Set(errs)].slice(0, 4).join(" | "));
      // «Parar las animaciones», con figuras en marcha a la vista: se quedan en su imagen, y al reanudar vuelven a moverse
      const press = () => p.evaluate(() => __v("[data-foot] button")[0].click());
      await press();
      await p.waitForTimeout(600);
      const still = await photos(p);
      await press();
      const again = await p.waitForFunction((i) => { const f = __v(".fig")[i]; return f.dataset.live !== undefined && f.querySelector("canvas") && getComputedStyle(f.querySelector("picture")).display === "none"; }, n - 1, { timeout: 30000 }).catch(() => null);
      say(!still.wrong.length && !!again, `al parar las animaciones a ${w}px quedan las ${still.n} imágenes, y al reanudarlas vuelven`, [...still.wrong, ...(again ? [] : ["no vuelven a moverse"])].slice(0, 4).join(" | "));
      await c.close();
    }
  });

// 11. un paseo con todo en marcha: de la portada a un proyecto, por todos los demás, atrás y a una sección de la portada
if (live && gl)
  await part("paseo", async () => {
    const { p, c, errs } = await open(paths[0] + "?3d", 1280, 720, { reducedMotion: "no-preference" });
    const wrong = [];
    const at = () => p.evaluate(() => location.pathname);
    await p.locator(".wall a").first().click();
    for (let i = 0; i < ES.length; i++) {
      await p.waitForFunction((u) => location.pathname === u && __v("main.work").length, ES[i], { timeout: 20000 }).catch(() => wrong.push(`en vez de ${ES[i]}`));
      await p.waitForFunction(() => __v(".open-fig .fig")[0]?.dataset.live !== undefined, null, { timeout: 15000 }).catch(async () => wrong.push(`${await at()}: su figura no arranca`));
      if (await p.evaluate(() => scrollY > 2)) wrong.push(`${await at()} no empieza arriba`);
      const many = await p.evaluate(() => document.querySelectorAll("canvas:not(.beads):not(.dots)").length);
      if (many > 3) wrong.push(`${await at()}: ${many} lienzos, se quedan los de otras páginas`);
      await p.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
      await p.waitForTimeout(500);
      await p.locator(".then > a").filter({ visible: true }).click();
    }
    await p.waitForFunction((u) => location.pathname === u, ES[0], { timeout: 20000 }).catch(() => wrong.push("el último no lleva al primero"));
    await p.goBack();
    await p.waitForTimeout(1200);
    if ((await at()) !== ES.at(-1)) wrong.push("atrás no vuelve al anterior");
    await p.click('.hd-nav a[href$="#experience"]');
    await p.waitForTimeout(2500);
    const off = await p.evaluate(() => Math.abs(__v("#experience")[0]?.getBoundingClientRect().top ?? 9999));
    if (off > 80) wrong.push(`a la sección de la portada no se llega (se queda a ${Math.round(off)}px)`);
    say(!wrong.length && !errs.length, `paseo por los ${ES.length} proyectos con las figuras en marcha`, [...wrong, ...new Set(errs)].slice(0, 5).join(" | "));
    await c.close();
  });

await b.close();
// en GitHub, lo que falla se ve arriba, en la página de la comprobación, sin abrir el registro
if (process.env.GITHUB_ACTIONS) for (const x of lost.slice(0, 10)) console.log(`::error title=${kind}::${x.replace(/%/g, "%25").replace(/\r?\n/g, "%0A").slice(0, 900)}`);
console.log(bad ? `\n${bad} cosas por arreglar` : "\nTodo bien");
process.exit(bad ? 1 : 0);
