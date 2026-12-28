/**
 * Una parada es una figura con su encuadre. Cada página dice las suyas en el HTML, con data-stop="…", en el orden en que se leen:
 * las de la portada tienen nombre propio y las de los proyectos se llaman como el proyecto. Sin three.js, para no cargarlo de entrada.
 */
export const HOME = ["portada", "detecto", "automatizo", "mido", "prophero", "lalala", "induforum", "classy", "contacto"] as const;

/** Rótulos que una figura puede llevar encima, y en qué parada. */
export const MARKS = { antes: "payout-system", despues: "payout-system", up: "quant-vol-stack", down: "quant-vol-stack", cierre: "quant-vol-stack", carbono: "oleacarb", sodio: "oleacarb", madrid: "contacto" } as const;
export type MarkId = keyof typeof MARKS;
