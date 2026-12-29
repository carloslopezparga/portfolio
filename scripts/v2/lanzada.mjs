/**
 * ¿Está bien lanzada la web? Se pasa el día del lanzamiento, o en un ensayo en local, y no cambia nada: solo mira.
 *
 *   node scripts/v2/lanzada.mjs https://<dominio>                     # en producción
 *   node scripts/v2/lanzada.mjs http://localhost:3000 https://<dominio>   # un ensayo: dónde está y qué dirección tiene que decir que tiene
 *
 * Mira que robots.txt deje pasar, que el mapa del sitio lleve todas las páginas en los dos idiomas y que cada una se pueda indexar, diga
 * bien su dirección y la de su otro idioma, tenga imagen para compartir y no enlace a la ruta de antes. Y que lo que no es portada (la otra
 * versión, las paletas) siga sin indexarse. PAUSA=6000: los milisegundos entre una petición y la siguiente; Vercel corta a quien va deprisa.
 */
const [, , AT = "http://localhost:3000", SAID = AT] = process.argv;
const BASE = AT.replace(/\/$/, "");
const SITE = SAID.replace(/\/$/, "");
const PAUSE = Number(process.env.PAUSA ?? (BASE.startsWith("https") ? 6000 : 0));
const wrong = [];
const say = (ok, text, why = "") => {
  if (!ok) wrong.push(text);
  console.log(`${ok ? "bien " : "FALLA"} ${text}${!ok && why ? `  ${why}` : ""}`);
};
let first = true;
const get = async (path, o) => {
  if (!first) await new Promise((r) => setTimeout(r, PAUSE));
  first = false;
  return fetch(BASE + path, { redirect: "manual", ...o });
};
const one = (html, re) => re.exec(html)?.[1];

const robots = await (await get("/robots.txt")).text();
say(/^Allow: \/$/m.test(robots) && !/^Disallow: \/$/m.test(robots), "robots.txt deja pasar", robots.replace(/\n/g, " · "));
say(robots.includes(`Sitemap: ${SITE}/sitemap.xml`), "robots.txt dice dónde está el mapa del sitio");

const map = await get("/sitemap.xml");
const xml = await map.text();
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
say(map.status === 200 && urls.length > 1, `el mapa del sitio lleva ${urls.length} direcciones`);
say(urls.length > 0 && urls.every((u) => u === SITE || u.startsWith(`${SITE}/`)), "todas con el dominio bueno", urls.find((u) => !u.startsWith(SITE)));
say(new Set(urls).size === urls.length, "y ninguna repetida");

const home = await (await get("/es")).text();
const v2 = home.includes("/v2/figuras/");
say(true, `en la portada está la ${v2 ? "v2" : "v1"}`);

for (const u of urls) {
  const path = u.slice(SITE.length) || "/";
  const r = await get(path);
  const html = await r.text();
  const bad = [];
  if (r.status !== 200) bad.push(`contesta ${r.status}`);
  if (/noindex/.test(r.headers.get("x-robots-tag") ?? "") || /noindex/.test(one(html, /<meta name="robots" content="([^"]*)"/) ?? "")) bad.push("no se deja indexar");
  const self = one(html, /<link rel="canonical" href="([^"]+)"/);
  if (self?.replace(/\/$/, "") !== u.replace(/\/$/, "")) bad.push(`dice que su dirección es ${self}`);
  const langs = Object.fromEntries([...html.matchAll(/<link rel="alternate" hrefLang="([^"]+)" href="([^"]+)"/gi)].map((m) => [m[1], m[2].replace(/\/$/, "")]));
  const lang = one(html, /<html[^>]* lang="([^"]+)"/);
  if (langs[lang] !== u.replace(/\/$/, "") || !langs[lang === "es" ? "en" : "es"]) bad.push(`el idioma no cuadra: ${lang} y ${JSON.stringify(langs)}`);
  const image = one(html, /<meta property="og:image" content="([^"]+)"/);
  if (!image?.startsWith(`${SITE}/`)) bad.push(`la imagen para compartir: ${image}`);
  if (!one(html, /<meta name="description" content="([^"]{30,})"/)) bad.push("sin descripción");
  const old = v2 && [...html.matchAll(/href="((?:\/es)?\/v2(?:\/[^"]*)?)"/g)].map((m) => m[1]).find((h) => !/\.\w+$/.test(h));
  if (old) bad.push(`enlaza a ${old}`);
  say(!bad.length, path, bad.join(" | "));
}

for (const path of v2 ? ["/v1", "/es/v1", "/paletas"] : ["/v2", "/es/v2", "/es/v2/proyectos", "/paletas"]) {
  const r = await get(path);
  say(/noindex/.test(r.headers.get("x-robots-tag") ?? ""), `${path} sigue sin indexarse`);
}
console.log(wrong.length ? `\n${wrong.length} cosas por arreglar` : "\nTodo bien");
process.exit(wrong.length ? 1 : 0);
