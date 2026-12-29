import { fichas } from "../generado/proyectos";
import { profile } from "../profile";
import type { L, StackRef } from "../types";
import type { Place, Work } from "./types";

export { FIELDS, STATES } from "../labels.mjs";
export type { Work } from "./types";

/** Una herramienta por su nombre: si es una de las del CV, su id; si no, el nombre tal cual. */
export const tool = (label: string): StackRef => profile.stack.find((s) => s.label.es === label || s.label.en === label)?.id ?? { label };

/**
 * Todos los proyectos, en el orden en que salen: el orden es el peso. Los textos están en contenido/proyectos, un archivo por
 * proyecto, y el orden, en la lista de su README. Aquí no se toca nada para añadir uno ni para cambiarlo.
 */
export const works: Work[] = fichas.map((w) => ({ ...w, stack: w.stack.map(tool) }));

/** Cuántos caben en la portada. Los demás, en su página. */
export const SHOWN = 6;

/** En marcha: en producción, en validación o listo para activar. Un piloto no cuenta. */
export const isRunning = (w: Work) => ["live", "review", "ready"].includes(w.state);

export const workIds = works.map((w) => w.id);
export const work = (id: string) => works.find((w) => w.id === id);
/** Qué representa la figura de un proyecto. La figura se queda aunque su proyecto ya no esté en la web. */
export const figureOf = (id: string): L => work(id)?.figure ?? { es: "Una figura hecha con bolas de acero.", en: "A figure made of steel balls." };

/** Filtro por sitio: solo el que lo merece por número. */
export const PLACES: Partial<Record<Place, { es: string; en: string }>> = { prophero: { es: "En PropHero", en: "At PropHero" } };
