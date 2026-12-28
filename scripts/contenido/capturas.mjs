// Las capturas que se arrastran dentro de la ficha de un proyecto, en la web de GitHub (o que se suben a contenido/proyectos/): las
// coge, las deja donde las busca la web (scripts/v2/recorta.mjs) y cambia el enlace en la ficha. Lo llama el robot de las imágenes
// (.github/workflows/imagenes.yml), que añade el resultado a la misma rama. Si no hay ninguna por preparar, no hace nada.
//   node scripts/contenido/capturas.mjs
import { appendFileSync, existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { leer, llano } from "./leer.mjs";
import { preparada } from "./proyectos.mjs";

/** De dónde se puede coger: lo que se arrastra a un archivo de GitHub acaba en una de estas dos. */
const DE_GITHUB = /^https:\/\/(?:github\.com\/user-attachments\/assets\/[\w-]+|user-images\.githubusercontent\.com\/[\w./-]+)$/;
const MAXIMO = 25e6;

async function baja(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(60_000) });
  if (!r.ok) throw new Error(`GitHub contesta ${r.status}`);
  return Buffer.from(await r.arrayBuffer());
}

/** El nombre del archivo: el título de la captura, sin tildes ni espacios. */
const corto = (s) => llano(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 32).replace(/-$/, "") || "captura";

/** `raiz`: la carpeta del repositorio. Devuelve los proyectos a los que ha puesto alguna y lo que no ha podido, con su línea. */
export async function prepara(raiz, { bajar = baja, recortar } = {}) {
  recortar ??= (await import("../v2/recorta.mjs")).recorta;
  const carpeta = path.join(raiz, "contenido/proyectos");
  const hechos = new Set();
  const avisos = [];
  for (const f of readdirSync(carpeta).filter((f) => f.endsWith(".md") && !/^(_|README)/.test(f))) {
    const id = f.slice(0, -3);
    const archivo = path.join(carpeta, f);
    const lineas = readFileSync(archivo, "utf8").split("\n");
    const doc = leer(lineas.join("\n"));
    const di = (linea, nivel, texto) => avisos.push({ archivo: `contenido/proyectos/${f}`, linea, nivel, texto });
    // lo de una empresa va sin capturas (lo dice el lector, en rojo): aquí ni se tocan
    if (doc.trozos.some((t) => /^hecho en (prophero|company|otra empresa)$/.test(llano(t.texto)))) continue;
    const capturas = doc.partes.filter((p) => llano(p.nombre) === "capturas").flatMap((p) => p.partes);
    for (const c of capturas)
      for (const img of c.trozos.filter((t) => t.tipo === "img" && !preparada(t.texto))) {
        try {
          let original = null;
          let imagen;
          if (/^https?:/.test(img.texto)) {
            if (!DE_GITHUB.test(img.texto)) throw new Error("solo cojo las que se arrastran al archivo o se suben al repositorio, no las de otras webs");
            imagen = await bajar(img.texto);
          } else {
            original = path.resolve(carpeta, decodeURIComponent(img.texto));
            if (!original.startsWith(path.resolve(raiz) + path.sep) || !existsSync(original)) throw new Error(`no encuentro «${img.texto}» en el repositorio`);
            imagen = readFileSync(original);
          }
          if (imagen.length > MAXIMO) throw new Error("pesa más de 25 MB");
          const usados = new Set([...lineas.join("\n").matchAll(/capturas\/[a-z0-9-]+\/([a-z0-9-]+)\.webp/g)].map((m) => m[1]));
          let nombre = corto(c.nombre);
          for (let k = 2; usados.has(nombre) || existsSync(path.join(raiz, "public/v2/capturas", id, `${nombre}.webp`)); k++) nombre = `${corto(c.nombre)}-${k}`;
          const { width, height, entera } = await recortar(raiz, id, nombre, imagen);
          lineas[img.linea - 1] = `![](../../public/v2/capturas/${id}/${nombre}.webp)`;
          writeFileSync(archivo, lineas.join("\n"));
          // la que se subió suelta ya no hace falta
          if (original?.startsWith(path.resolve(raiz, "contenido") + path.sep)) rmSync(original);
          hechos.add(id);
          if (width < 1200) di(img.linea, "warning", `«${c.nombre}» mide ${width} × ${height} y se verá borrosa en un ordenador. Mejor de 1.600 de ancho o más.`);
          if (entera) di(img.linea, "notice", `«${c.nombre}» mide ${width} × ${height}: va entera, con márgenes. Las que llenan el hueco son apaisadas, de 16:10.`);
        } catch (e) {
          di(img.linea, "error", `La captura «${c.nombre}» no se ha podido preparar: ${e.message}.`);
        }
      }
  }
  return { hechos: [...hechos], avisos };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const { hechos, avisos } = await prepara(path.join(path.dirname(fileURLToPath(import.meta.url)), "../.."));
  for (const { archivo, linea, nivel, texto } of avisos) console.log(process.env.GITHUB_ACTIONS ? `::${nivel} file=${archivo},line=${linea}::${texto}` : `${archivo}:${linea}  ${texto}`);
  if (hechos.length) console.log(`Capturas nuevas en: ${hechos.join(", ")}`);
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `ids=${hechos.join(",")}\n`);
  if (avisos.some((x) => x.nivel === "error")) process.exitCode = 1;
}
