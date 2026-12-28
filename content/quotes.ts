import type { L } from "./types";

/**
 * Lo que dicen de Carlos quienes han trabajado con él. Mientras no haya ninguna, la sección no sale en la portada.
 *
 * Solo frases de verdad, copiadas tal cual y de alguien que haya dicho que sí a que salgan con su nombre. Una o dos frases con
 * un hecho dentro valen más que un párrafo de elogios. Con dos o tres basta. Ejemplo de entrada:
 *
 *   {
 *     text: { es: "La frase, tal cual.", en: "The sentence, translated." },
 *     said: "es",
 *     who: "Nombre y apellido",
 *     role: { es: "Su puesto, empresa", en: "Their role, company" },
 *   }
 */
export interface Quote {
  text: L;
  /** el idioma en que la dijo: en el otro se avisa de que está traducida */
  said: "es" | "en";
  who: string;
  role: L;
  /** su recomendación en LinkedIn, si la ha escrito allí */
  url?: string;
}

export const quotes: Quote[] = [];
