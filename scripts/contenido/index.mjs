// De contenido/ (los textos, en Markdown) a content/generado/ (lo mismo, como lo lee la web). Corre solo al instalar, antes de
// compilar y antes de cada comprobación; en `npm run dev`, cada vez que se guarda un texto. Lo generado no se sube al repositorio.
//   npm run contenido
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { Avisos } from "./leer.mjs";
import { etapa } from "./etapas.mjs";
import { citas, minuto, nota, preguntas, puesto } from "./otros.mjs";
import { estudios, perfil, trabajos, voluntariado } from "./perfil.mjs";
import { portada } from "./portada.mjs";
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

/** Los nombres que conoce el código, de sus tipos: las demos, los trabajos, los centros y los cursos. */
const nombres = (archivo, desde) => [...lee(archivo).split(desde)[1].split(";")[0].matchAll(/"([a-z0-9-]+)"/g)].map((m) => m[1]);

/** Los que están guardados: su archivo empieza por un guion bajo. */
const guardados = (carpeta) => readdirSync(path.join(DE, carpeta)).flatMap((f) => /^_(.+)\.md$/.exec(f)?.[1] ?? []).filter((id) => id !== "plantilla");
/** Los proyectos que ya no salen: los guardados y los borrados, que se conocen porque la web sigue teniendo su figura. */
const quitados = (hay) => [...lee("components/v2/threads/stations.ts").matchAll(/^ {2}"?([a-z0-9-]+)"?: work\(/gm)].map((m) => m[1]).concat(guardados("proyectos")).filter((id) => !hay.includes(id));
/** Los que faltan ahora mismo, para no pedirle a la web nada suyo en las pruebas. */
export const fuera = () => quitados(textos("proyectos").map((f) => f.slice(0, -3)));

/** Lee todos los textos. Devuelve los avisos; si no hay fallos, además escribe. `sin`: como si esos proyectos no estuvieran, y sin escribir (las pruebas). */
export function compilar({ sin } = {}) {
  const avisos = new Avisos();
  const piezas = nombres("content/projects/types.ts", "export type DemoId =");
  const ids = (carpeta) => textos(carpeta).map((f) => f.slice(0, -3)).filter((id) => carpeta !== "proyectos" || !sin?.includes(id));
  const saben = { demos: piezas, proyectos: ids("proyectos"), notas: ids("notas"), fuera: { proyectos: quitados(ids("proyectos")), notas: guardados("notas") } };
  /** Una carpeta con un archivo por cosa, en el orden de la lista de su README. */
  const carpeta = (nombre, leer, mas = {}) => {
    const de = `contenido/${nombre}`;
    const todo = Object.fromEntries(ids(nombre).map((id) => [id, leer(`${de}/${id}.md`, id, lee(de, `${id}.md`), avisos, { ...saben, ...mas })]));
    return orden(`${de}/README.md`, lee(de, "README.md"), avisos, Object.keys(todo), saben.fuera[nombre] ?? guardados(nombre)).map((id) => todo[id]).filter(Boolean);
  };
  const suelto = (nombre, leer, mas = {}) => leer(`contenido/${nombre}.md`, lee("contenido", `${nombre}.md`), avisos, { ...saben, ...mas });

  const fichas = carpeta("proyectos", proyecto);
  const porId = { fichas: Object.fromEntries(fichas.map((w) => [w.id, w])) };
  // las notas van antes que quien las nombra: la de un proyecto que ya no está se va con él
  const escritas = carpeta("notas", nota);
  saben.fuera.notas.push(...saben.notas.filter((id) => !escritas.some((n) => n.id === id)));
  saben.notas = escritas.map((n) => n.id);
  const entrevista = suelto("preguntas", preguntas);
  const sale = {
    proyectos: ["fichas", 'import type { RawWork } from "../projects/types";', "RawWork", fichas],
    preguntas: ["preguntas", 'import type { RawQuestion } from "../questions";', "RawQuestion", entrevista],
    notas: ["notas", 'import type { Note } from "../notes";', "Note", escritas],
    puestos: ["puestos", 'import type { RawRole } from "../roles";', "RawRole", carpeta("puestos", puesto, porId)],
    etapas: ["etapas", 'import type { RawChapter } from "../chapters";', "RawChapter", carpeta("trayectoria", etapa, { ...porId, preguntas: entrevista.map((q) => q.id) })],
    minuto: ["escenas", 'import type { Scene } from "../minute";', "Scene", suelto("minuto", minuto)],
    citas: ["citas", 'import type { Quote } from "../quotes";', "Quote", suelto("citas", citas)],
  };
  const TIPOS = "content/types.ts";
  const { education, courses, future } = suelto("estudios", estudios, { centros: nombres(TIPOS, "export interface Education {"), cursos: nombres(TIPOS, "export interface Course {") });
  const quien = {
    quien: ['Pick<Profile, "name" | "email" | "links" | "location" | "tagline" | "summary" | "availability" | "languages"> & { wants: L; lead: L; now: L; off: L }', suelto("perfil", perfil)],
    trabajos: ['Omit<Experience, "brand">[]', suelto("trabajos", trabajos, { trabajos: nombres(TIPOS, "export type ExperienceId =") })],
    estudios: ['Omit<Education, "brand">[]', education],
    cursos: ['Omit<Course, "brand">[]', courses],
    proximo: ["FuturePlan", future],
    voluntariado: ['Omit<Volunteering, "accent">[]', suelto("voluntariado", voluntariado)],
  };
  const casa = suelto("portada", portada);
  let cambios = 0;
  if (!avisos.fallos.length && !sin) {
    mkdirSync(A, { recursive: true });
    // lo que quedara de otra rama
    for (const f of readdirSync(A)) if (f.endsWith(".ts") && !["perfil.ts", "portada.ts"].includes(f) && !(f.slice(0, -3) in sale)) rmSync(path.join(A, f));
    for (const [archivo, [nombre, importa, tipo, valor]] of Object.entries(sale)) cambios += escribe(`${archivo}.ts`, `${importa}\n`, `export const ${nombre}: ${tipo}[] = ${JSON.stringify(valor, null, 1)};`);
    cambios += escribe("portada.ts", 'import type { L } from "../types";\n', `export const portada: { who: L; facts: Record<"payouts" | "tools" | "events" | "honours", L>; experience: L; education: Record<"honours" | "honoursFigure" | "exchange" | "rank" | "school", L>; method: { name: L; lead: L; text: L }[]; projects: L; contact: L } = ${JSON.stringify(casa, null, 1)};`);
    cambios += escribe("perfil.ts", 'import type { Course, Education, Experience, FuturePlan, L, Profile, Volunteering } from "../types";\n', Object.entries(quien).map(([nombre, [tipo, valor]]) => `export const ${nombre}: ${tipo} = ${JSON.stringify(valor, null, 1)};`).join("\n"));
  }
  return { avisos, cambios, sale: Object.fromEntries(Object.entries(sale).map(([k, x]) => [k, x[3]])) };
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
