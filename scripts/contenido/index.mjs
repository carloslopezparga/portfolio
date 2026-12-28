// De contenido/ (los textos, en Markdown) a content/generado/ (lo mismo, como lo lee la web). Corre solo al instalar, antes de
// compilar y antes de cada comprobación; en `npm run dev`, cada vez que se guarda un texto. Lo generado no se sube al repositorio.
//   npm run contenido
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { Avisos } from "./leer.mjs";
import { orden, proyecto } from "./proyectos.mjs";

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), "../..");
const DE = path.join(RAIZ, "contenido");
const A = path.join(RAIZ, "content/generado");
const lee = (...p) => readFileSync(path.join(RAIZ, ...p), "utf8");

/** Los textos de una carpeta: los que no empiezan por _ ni son la guía. */
const textos = (carpeta) =>
  readdirSync(path.join(DE, carpeta))
    .filter((f) => f.endsWith(".md") && !/^(_|README)/.test(f))
    .sort();

/** Escribe solo si cambia, y de una vez: mientras se compila puede haber varios a la vez. */
function escribe(nombre, tipo, valor) {
  const texto = `// Hecho con los textos de contenido/ (scripts/contenido). No se edita: se cambia allí.\n${tipo}\n${valor}\n`;
  const f = path.join(A, nombre);
  if (existsSync(f) && readFileSync(f, "utf8") === texto) return false;
  const temporal = `${f}.${process.pid}`;
  writeFileSync(temporal, texto);
  renameSync(temporal, f);
  return true;
}

/** Los nombres de las demos: los de DemoId, en content/projects/types.ts. */
const demos = () => [...lee("content/projects/types.ts").split("export type DemoId =")[1].split(";")[0].matchAll(/"([a-z0-9-]+)"/g)].map((m) => m[1]);

/** Lee todos los textos. Devuelve los avisos; si no hay fallos, además escribe. */
export function compilar() {
  const avisos = new Avisos();
  const de = "contenido/proyectos";
  const nombres = demos();
  const fichas = Object.fromEntries(textos("proyectos").map((f) => [f.slice(0, -3), proyecto(`${de}/${f}`, f.slice(0, -3), lee(de, f), avisos, { demos: nombres })]));
  const ids = orden(`${de}/README.md`, lee(de, "README.md"), avisos, Object.keys(fichas));
  let cambios = 0;
  if (!avisos.fallos.length) {
    mkdirSync(A, { recursive: true });
    cambios += escribe("proyectos.ts", 'import type { RawWork } from "../projects/types";\n', `export const fichas: RawWork[] = ${JSON.stringify(ids.map((id) => fichas[id]), null, 1)};`);
  }
  return { avisos, cambios };
}

/** Los avisos, para leerlos en la terminal o, en GitHub, al lado de la línea. */
export function cuenta({ fallos, dudas }) {
  const escapa = (s) => s.replace(/%/g, "%25").replace(/\r?\n/g, "%0A");
  for (const [lista, nivel] of [[dudas, "warning"], [fallos, "error"]])
    for (const { archivo, linea, texto } of lista) console[nivel === "error" ? "error" : "log"](process.env.GITHUB_ACTIONS ? `::${nivel} file=${archivo},line=${linea}::${escapa(texto)}` : `${archivo}:${linea}  ${texto}`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const { avisos, cambios } = compilar();
  cuenta(avisos);
  if (avisos.fallos.length) {
    console.error(`\n${avisos.fallos.length === 1 ? "Hay 1 cosa" : `Hay ${avisos.fallos.length} cosas`} que arreglar en contenido/. Mientras tanto, la web se queda como estaba.`);
    // al instalar no se corta nada: se corta al compilar, que es donde se lee
    process.exit(process.argv.includes("--instalar") ? 0 : 1);
  }
  if (cambios) console.log("contenido/ leído.");
}
