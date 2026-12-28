import { citas } from "./generado/citas";
import type { L } from "./types";

/** Lo que dicen de Carlos quienes han trabajado con él: contenido/citas.md. Mientras no haya ninguna, la sección no sale en la portada. */
export interface Quote {
  text: L;
  /** el idioma en que la dijo: en el otro se avisa de que está traducida */
  said: "es" | "en";
  who: string;
  role: L;
  /** su recomendación en LinkedIn, si la ha escrito allí */
  url?: string;
}

export const quotes: Quote[] = citas;
