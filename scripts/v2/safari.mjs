/**
 * La v2 en el Safari de verdad: el de un Mac y el de un iPhone o un iPad simulados. El motor «webkit» que usa check.mjs no es el mismo:
 * en Safari 26 las hojas del dossier salían en blanco y allí se veían bien.
 *
 *   npm run build && npx next start -p 3100
 *   ABRE="open -a Safari %" node scripts/v2/safari.mjs                                  # en un Mac
 *   ABRE="xcrun simctl openurl booted %" MOVIL=1 node scripts/v2/safari.mjs             # en el simulador que esté abierto
 *
 * No necesita control remoto ni permisos: sirve la web por otra puerta, con una página que las va abriendo dentro de un marco, las recorre
 * de arriba abajo y cuenta lo que ve. En cada una mira que nada se salga por la derecha, que no haya errores (tampoco que Safari monte
 * algo distinto de lo que mandó el servidor), que carguen las imágenes y las letras, que se lea lo que está a la altura de los ojos y que
 * las hojas y las tarjetas caigan en su sitio. Al final, que se pongan en marcha todas las figuras de la portada.
 *
 * BASE: dónde está la web. FOTO: con qué hacer una foto de la pantalla (% es el archivo; «screencapture -x %»), y OUT, dónde dejarlas.
 * SOLO=dossier,tarjeta: solo las direcciones que lo lleven. SIN3D=1: sin las figuras en marcha, si la máquina no puede con ellas. Con
 * ABRE="google-chrome …" vale también para probar esta misma prueba.
 */
import { exec } from "node:child_process";
import { mkdirSync } from "node:fs";
import http from "node:http";

const BASE = process.env.BASE || "http://localhost:3100";
const PORT = Number(process.env.PUERTO || 3200);
const { ABRE = "open -a Safari %", FOTO, OUT = "fotos-safari", MOVIL, SOLO, SIN3D } = process.env;
/** Lo que puede tardar en dar señales de vida, y entre una página y la siguiente: un simulador recién encendido va muy despacio. */
const [FIRST, NEXT] = [240_000, 200_000];

/** Las páginas de la v2: se empieza por las dos portadas y se siguen los enlaces. */
async function pages() {
  const seen = new Set(["/es/v2", "/v2"]);
  for (const u of seen) {
    const html = await (await fetch(BASE + u)).text();
    for (const [, to] of html.matchAll(/href="((?:\/es)?\/v2(?:\/[a-z0-9/-]*)?)(?:[?#][^"]*)?"/g)) if (!/\.\w+$/.test(to)) seen.add(to.replace(/(.)\/$/, "$1"));
  }
  const only = SOLO?.split(",");
  return [...seen].filter((u) => !only || only.some((x) => u.includes(x)));
}

/** Va en la cabecera de cada página: apunta los fallos desde el primer momento. */
const EARS = `<script>window.__fallos=[];addEventListener("error",(e)=>window.__fallos.push(e.message||"no carga "+(e.target?.src||e.target?.href)),true);addEventListener("unhandledrejection",(e)=>window.__fallos.push(String(e.reason?.message??e.reason)))</script>`;

/** Lo que corre en Safari. */
async function walk({ list, sizes, shots, flat }) {
  const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const frame = () => new Promise((ok) => requestAnimationFrame(ok));
  const say = (path, body) => fetch(path, { method: "POST", body: JSON.stringify(body) }).then((r) => r.text());
  const until = async (f, ms) => {
    for (const t = performance.now(); performance.now() - t < ms; await wait(60)) if (f()) return true;
    return false;
  };
  const open = async (u, w, h) => {
    const f = document.createElement("iframe");
    f.width = w;
    f.height = h;
    // si no llega a la primera, otra vez
    for (let k = 0; k < 2 && !f.contentWindow?.__fallos; k++) {
      const there = new Promise((ok) => (f.onload = ok));
      f.src = u;
      document.body.replaceChildren(f);
      await Promise.race([there, wait(80_000)]);
    }
    return [f.contentWindow, f.contentDocument];
  };
  /** Lo que se ve de un texto, contando lo que apagan sus cajas. */
  const light = (e) => {
    let o = 1;
    for (let x = e; x; x = x.parentElement) o *= Number(x.ownerDocument.defaultView.getComputedStyle(x).opacity);
    return o;
  };

  const gl = document.createElement("canvas").getContext("webgl2");
  const card = gl && (gl.getExtension("WEBGL_debug_renderer_info") ? gl.getParameter(0x9246) : gl.getParameter(gl.RENDERER));
  gl?.getExtension("WEBGL_lose_context")?.loseContext();
  await say("/_dice", { hola: `${navigator.userAgent} · ${innerWidth}x${innerHeight}@${devicePixelRatio} · ${card ?? "sin WebGL2"}` });
  for (const [w, h] of sizes ?? [[innerWidth, innerHeight]])
    for (const u of list) {
      const wrong = [];
      const [W, D] = await open(`${u}?foto`, w, h);
      const there = !!W?.__fallos;
      if (!there) wrong.push("no abre");
      else {
        await Promise.race([D.fonts.ready, wait(8000)]);
        const paper = () => [...D.querySelectorAll(".a4, .face")].filter((e) => e.getClientRects().length);
        if (paper().length && !(await until(() => D.querySelector("[data-fit]"), 4000))) wrong.push("no se mide la hoja");
        const dim = new Set();
        const tall = D.documentElement.scrollHeight;
        for (let y = 0; y < tall; y += h * 0.6) {
          W.scrollTo({ top: y, behavior: "instant" });
          await frame();
          await wait(70);
          await frame();
          // lo que está a la altura de los ojos; las escenas de «En un minuto» no, que se van apagando mientras pasan solas
          for (const e of D.querySelectorAll("main:not(.minute) :is(h1, h2, h3, h4, p, li, dt, dd)")) {
            const r = e.getBoundingClientRect();
            const eyes = (r.top + r.bottom) / 2 / h;
            if (r.width < 2 || !e.textContent.trim() || eyes < 0.42 || eyes > 0.55 || e.closest("[aria-hidden], .sr-only, [hidden]")) continue;
            if (light(e) < 0.9) dim.add(e.textContent.trim().slice(0, 40));
          }
        }
        if (dim.size) wrong.push(`${dim.size} textos a medio apagar a la altura de los ojos: «${[...dim][0]}»`);
        const over = D.documentElement.scrollWidth - W.innerWidth;
        if (over > 0) wrong.push(`se sale ${over}px`);
        const off = paper().filter((box) => {
          const [a, b] = [box, box.firstElementChild].map((x) => x.getBoundingClientRect());
          return ["left", "top", "width", "height"].some((k) => Math.abs(a[k] - b[k]) > 2.5);
        });
        if (off.length) wrong.push(`${off.length} hojas o tarjetas mal encogidas: no se ve lo que llevan dentro`);
        const images = [...D.images].filter((i) => i.getClientRects().length && !i.closest("[hidden]"));
        // la que se ha pasado de largo antes de que saliera se carga al volver
        for (const i of images.filter((i) => !(i.complete && i.naturalWidth))) {
          i.scrollIntoView({ block: "center", behavior: "instant" });
          await until(() => i.complete && i.naturalWidth, 6000);
        }
        const lost = images.filter((i) => !i.naturalWidth);
        if (lost.length) wrong.push(`${lost.length} imágenes que no cargan: ${lost[0].currentSrc || lost[0].src}`);
        if (![...D.fonts].some((f) => f.status === "loaded")) wrong.push("no cargan las letras");
        // las medidas de uso las sirve Vercel: aquí no están
        wrong.push(...W.__fallos.filter((x) => !/_vercel/.test(x)));
      }
      await say("/_dice", { u, w, wrong });
      for (const at of (there && shots[u]) || []) {
        W.scrollTo({ top: at ? D.querySelector(at).getBoundingClientRect().top + W.scrollY - 72 : 0, behavior: "instant" });
        await wait(900);
        await say(`/_foto?${w}-${u.replace(/\W+/g, "-").slice(1)}${at.replace(/\W+/g, "-")}`);
      }
    }
  if (card && !flat) {
    const [W, D] = await open(`${list[0]}?3d`, innerWidth, innerHeight);
    const wrong = [];
    for (const [i, f] of [...D.querySelectorAll(".fig")].entries()) {
      f.scrollIntoView({ block: "center", behavior: "instant" });
      if (!(await until(() => "live" in f.dataset, i ? 15_000 : 45_000))) wrong.push(`${f.dataset.fig} no arranca`);
      await wait(1500);
      if (i < 3) await say(`/_foto?3d-${f.dataset.fig}`);
    }
    await say("/_dice", { u: `${list[0]} con las figuras en marcha`, w: innerWidth, wrong: [...wrong, ...W.__fallos.filter((x) => !/_vercel/.test(x))] });
  } else await say("/_dice", { hola: "Aquí no se prueban las figuras en marcha." });
  await say("/_dice", { fin: true });
}

const list = await pages();
const SHOTS = { "/es/v2": ["", "#profile", "#prophero", "#lalala", "#projects", "#contact"], "/es/v2/trayectoria/prophero": ["", ".way"], "/es/v2/dossier": [".a4:nth-of-type(1)", ".a4:nth-of-type(2)"], "/es/v2/tarjeta": [".faces"], "/es/v2/encaje": [""], "/es/v2/minuto": [""] };
const TASK = { list, sizes: MOVIL ? null : [[1280, 860], [390, 780]], shots: FOTO ? SHOTS : {}, flat: !!SIN3D };
const HARNESS = `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Repaso de la v2</title><style>html, body { margin: 0; height: 100%; overflow: hidden; background: #fff; } iframe { position: fixed; inset: 0 auto auto 0; border: 0; }</style><body><script type="module">(${walk})(${JSON.stringify(TASK)}).catch((e) => fetch("/_dice", { method: "POST", body: JSON.stringify({ roto: String(e?.stack ?? e) }) }))</script></body></html>`;

const run = (command, what, timeout) => new Promise((ok) => exec(command.replace("%", () => what), { timeout }, (e, out, err) => ok(e ? String(err || e.message).trim().slice(0, 300) : "")));
let bad = 0;
let seen = 0;
let hello = false;
let clock;
const beat = (ms) => {
  clearTimeout(clock);
  clock = setTimeout(() => {
    console.log(`::error::Safari ${hello ? `se ha parado después de ${seen} páginas` : "no ha abierto la página"}`);
    process.exit(1);
  }, ms);
};
const text = async (q) => {
  let s = "";
  for await (const x of q) s += x;
  return s;
};

const server = http.createServer(async (q, r) => {
  if (q.url === "/_repaso") return r.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" }).end(HARNESS);
  if (q.url.startsWith("/_foto?")) {
    await text(q);
    if (FOTO) {
      mkdirSync(OUT, { recursive: true });
      const e = await run(FOTO, `${OUT}/${q.url.slice(7).replace(/[^\w-]/g, "")}.png`, 30_000);
      if (e) console.log(`foto: ${e}`);
      beat(NEXT);
    }
    return r.end("ok");
  }
  if (q.url === "/_dice") {
    const x = JSON.parse(await text(q));
    r.end("ok");
    beat(NEXT);
    if (x.hola) {
      hello = true;
      console.log(x.hola);
    } else if (x.roto) {
      console.log(`::error::La propia prueba se ha roto: ${x.roto.replace(/\n/g, " ")}`);
      process.exit(1);
    } else if (x.fin) {
      console.log(bad ? `\n${bad} páginas con algo que arreglar` : `\nTodo bien: ${seen} repasos, de ${list.length} páginas`);
      process.exit(bad ? 1 : 0);
    } else {
      seen++;
      if (x.wrong.length) {
        bad++;
        console.log(`FALLA ${x.u} a ${x.w}px  ${x.wrong.slice(0, 4).join(" | ")}`);
        if (process.env.GITHUB_ACTIONS) console.log(`::error::${x.u} a ${x.w}px: ${x.wrong[0]}`);
      } else console.log(`bien  ${x.u} a ${x.w}px`);
    }
    return;
  }
  // lo demás, de la web; a las páginas se les pone el oído
  const to = new URL(q.url, BASE);
  http
    .get(to, { headers: { ...q.headers, host: to.host, "accept-encoding": "identity" } }, (u) => {
      const h = { ...u.headers };
      if (!/text\/html/.test(h["content-type"] ?? "")) return u.pipe(r.writeHead(u.statusCode, h));
      delete h["content-length"];
      text(u.setEncoding("utf8")).then((html) => r.writeHead(u.statusCode, h).end(html.replace("<head>", () => `<head>${EARS}`)));
    })
    .on("error", (e) => r.writeHead(502).end(e.message));
});
server.listen(PORT, async () => {
  console.log(`${list.length} páginas`);
  beat(FIRST);
  // un simulador recién encendido puede no hacer caso a la primera
  for (let k = 0; !hello && k < 5; k++) {
    const e = await run(ABRE, `http://localhost:${PORT}/_repaso`, 60_000);
    if (e) console.log(`abrir: ${e}`);
    for (let t = 0; !hello && t < 40; t++) await new Promise((ok) => setTimeout(ok, 1000));
  }
});
