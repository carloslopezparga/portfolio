/**
 * Una captura de verdad para la página de un proyecto (el campo `shots` de su ficha).
 *
 *   node scripts/v2/captura.mjs oleacarb portada https://oleacarb.vercel.app
 *   node scripts/v2/captura.mjs oleacarb portada captura-que-ya-tengo.png
 *
 * Con una dirección, abre la página a 1.280 × 800 y al doble de resolución (ANCHO=1440 para más ancho; ESPERA=6000, los
 * milisegundos que tarda en estar lista). Con un archivo, lo recorta (recorta.mjs). Deja las dos medidas que usa la web en
 * public/v2/capturas/<proyecto>/. Solo cosas públicas y sin datos de nadie: si algo es de ejemplo, que lo diga la ficha.
 * Desde la web de GitHub no hace falta: la imagen se arrastra dentro de la ficha y el robot hace lo demás (contenido/README.md).
 *
 * Usa el Chrome del sistema y Playwright, que no es dependencia del proyecto (ver scripts/v2/check.mjs).
 */
import { createRequire } from "node:module";
import { join } from "node:path";
import { recorta } from "./recorta.mjs";

const [work, name, from] = process.argv.slice(2);
if (!work || !name || !from) {
  console.log("Uso: node scripts/v2/captura.mjs <proyecto> <nombre> <dirección o imagen>");
  process.exit(1);
}

let image = from;
if (/^https?:/.test(from)) {
  const w = Number(process.env.ANCHO || 1280);
  const { chromium } = createRequire(join(process.env.TOOLS || process.cwd(), "x.js"))("playwright");
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, channel: process.env.CHROME ? undefined : "chrome", args: ["--hide-scrollbars"] });
  const p = await b.newPage({ viewport: { width: w, height: Math.round(w / 1.6) }, deviceScaleFactor: 2 });
  await p.goto(from, { waitUntil: "load" });
  await p.waitForTimeout(Number(process.env.ESPERA || 3000));
  image = await p.screenshot();
  await b.close();
}

for (const [archivo, size] of (await recorta(".", work, name, image)).hechas) console.log(`${archivo}  ${Math.round(size / 1024)} KB`);
