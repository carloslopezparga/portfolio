import { notas } from "./generado/notas";
import type { DemoId } from "./projects/types";
import type { DateISO, L } from "./types";

/** Un trozo de una nota: un apartado con su título (o sin él, el primero), sus párrafos y, si la tiene, una pieza para tocar debajo. */
export interface Part {
  title?: L;
  text: L[];
  demo?: DemoId;
}

/**
 * Notas: una decisión de un proyecto, contada entera. Cortas, con sus datos a la vista y sin nada que no esté ya en el
 * repositorio o en la ficha del proyecto. Su página es /es/v2/notas/<slug> y /v2/notes/<slug>.
 * Se escriben en contenido/notas, un archivo por nota.
 */
export interface Note {
  id: string;
  /** Lo que va en la dirección. No se cambia después. */
  slug: L;
  title: L;
  line: L;
  date: DateISO;
  /** De qué proyecto habla: de ahí salen la figura y el enlace. La nota sale también en su página. */
  work: string;
  /** La figura de otro proyecto, si cuenta mejor de qué va */
  figure?: string;
  parts: Part[];
}

export const notes: Note[] = notas;

export const note = (id: string) => notes.find((n) => n.id === id);
export const noteBySlug = (lang: "en" | "es", slug: string) => notes.find((n) => n.slug[lang] === slug);
export const nextNote = (n: Note) => notes[(notes.indexOf(n) + 1) % notes.length];
/** Minutos de lectura, a 180 palabras por minuto y con uno para la pieza. */
export const minutes = (n: Note, lang: "en" | "es") => 1 + Math.round(n.parts.flatMap((p) => p.text.map((x) => x[lang])).join(" ").split(/\s+/).length / 180);
