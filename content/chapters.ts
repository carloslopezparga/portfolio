import { etapas } from "./generado/etapas";
import { LEGS } from "./labels.mjs";
import { profile } from "./profile";
import { isRunning, type Work, works } from "./projects";
import type { Leg, Point } from "./projects/types";
import type { L } from "./types";

/**
 * Las etapas con página propia: /es/v2/trayectoria/<slug> y /v2/background/<slug>. Cuentan entero lo que la portada resume.
 *
 * Los textos que son de la etapa están en contenido/trayectoria. Los proyectos no se repiten: cada uno dice en su archivo en qué
 * tramo entra y de él salen el estado, el antes y el ahora, lo que falta y con qué está hecho. Un proyecto nuevo con su tramo sale solo.
 *
 * Una etapa solo tiene página si hay con qué llenarla. Todo lo que dice está ya en las fichas, en el CV o en el perfil.
 */
export interface Chapter {
  /** el puesto o los estudios, en content/profile.ts */
  id: "prophero" | "upm";
  /** su parte de la portada */
  home: "prophero" | "education";
  slug: L;
  /** su figura (components/v2/stops.ts), y qué representa */
  stop: "prophero" | "etsii";
  figure: L;
  name: L;
  /** debajo del nombre. {n}: cuántos proyectos; {m}: cuántos en marcha. En letra */
  lead: L;
  /** qué hace él, antes de los proyectos */
  part?: { title: L; text: L[] };
  /** los tramos, en su orden, con la pregunta que contestan. Sus nombres están en labels.mjs */
  path: { title: L; text: L; legs: { id: Leg; ask: L }[] };
  /** de la asignatura al proyecto */
  subjects?: { title: L; text: L; list: { name: L; honours?: boolean; at: string; text: L }[]; rest: L };
  /** decisiones que se repiten. `seen`: la ficha y el nombre, en español, de la decisión o el paso donde se ve */
  habits?: { title: L; text: L; list: (Point & { seen: [work: string, point: string][] })[] };
  /** lo que falta para que pasen a producción los que no están: sale de `limits`, en sus fichas */
  left?: { title: L; text: L };
  /** con qué están hechos, contado en las fichas */
  stack?: { title: L; text: L };
  /** lo que hay además de los proyectos. `at`: una parte de la portada */
  besides?: { title: L; list: { text: L; at?: string }[] };
  /** preguntas de entrevista que vienen a cuento (contenido/preguntas.md) */
  asked: string[];
}

/** Como sale de contenido/trayectoria */
export type RawChapter = Omit<Chapter, "home" | "stop">;
/** Lo que no es texto: su parte de la portada y su figura. */
const WHERE: Record<Chapter["id"], Pick<Chapter, "home" | "stop">> = { prophero: { home: "prophero", stop: "prophero" }, upm: { home: "education", stop: "etsii" } };

export const chapters: Chapter[] = etapas.map((c) => ({ ...c, ...WHERE[c.id] }));

export const chapter = (id: string) => chapters.find((c) => c.id === id);
export const chapterBySlug = (lang: "en" | "es", slug: string) => chapters.find((c) => c.slug[lang] === slug);

/** Los proyectos de una etapa, en el orden de sus tramos y, dentro de cada uno, por peso. */
export const legsOf = (c: Chapter) => c.path.legs.map((l) => ({ ...l, name: LEGS[l.id], works: works.filter((w) => w.leg === l.id) }));
export const worksOf = (c: Chapter): Work[] => legsOf(c).flatMap((l) => l.works);

/** Una decisión o un paso de una ficha, por su nombre en español. */
export const pointOf = (id: string, name: string) => {
  const w = works.find((x) => x.id === id);
  const point = [...(w?.choices ?? []), ...(w?.steps ?? [])].find((p) => p.name.es === name);
  if (!w || !point) throw new Error(`contenido/trayectoria: en la ficha «${id}» ya no hay ninguna decisión ni ningún paso que se llame «${name}»`);
  return { work: w, point };
};

/** Rótulos de la página. */
export const story = {
  role: { es: "Puesto", en: "Role" },
  degree: { es: "Estudios", en: "Degree" },
  when: { es: "Cuándo", en: "When" },
  honours: { es: "Matrículas de Honor", en: "Honours" },
  /** {n}: cuántas */
  honoursOf: { es: "{n}", en: "{n} Matrículas de Honor, the top distinction" },
  away: { es: "Intercambio", en: "Exchange" },
  before: { es: "Antes", en: "Before" },
  now: { es: "Ahora", en: "Now" },
  states: { es: "Estado", en: "Status" },
  pdf: { es: "Los {n} en un PDF", en: "All {n} in a PDF" },
  try: { es: "Probar la demo", en: "Try the demo" },
  seen: { es: "Se ve en", en: "Seen in" },
  read: { es: "Para seguir", en: "To read next" },
  mh: { es: "Matrícula de Honor", en: "Matrícula de Honor, the top distinction" },
  /** desde la portada, el perfil y las fichas */
  more: {
    prophero: { es: "Los {n}, de la captación a la factura", en: "All {n}, from partners to invoices" },
    upm: { es: "De la asignatura al proyecto", en: "From the course to the project" },
  },
} satisfies Record<string, L | Record<string, L>>;

/** «nueve», «Nueve»: hasta doce, en letra. */
const WORDS = {
  es: ["cero", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once", "doce"],
  en: ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"],
};
export const inWords = (n: number, lang: "en" | "es") => WORDS[lang][n] ?? String(n);

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** El texto de debajo del nombre, con sus cuentas hechas. */
export const leadOf = (c: Chapter, lang: "en" | "es") => {
  const all = worksOf(c);
  return c.lead[lang].replace("{n}", cap(inWords(all.length, lang))).replace("{m}", cap(inWords(all.filter(isRunning).length, lang)));
};

/** Los estudios o el puesto de una etapa. */
export const entryOf = (c: Chapter) => profile.experience.find((e) => e.id === c.id) ?? profile.education.find((e) => e.id === c.id)!;
