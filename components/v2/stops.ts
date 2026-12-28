/**
 * Una parada es una figura con su encuadre. Cada página dice las suyas en el HTML, con data-stop="…", en el orden en que se leen:
 * las de la portada tienen nombre propio y las de los proyectos se llaman como el proyecto. Sin three.js, para no cargarlo de entrada.
 */
export const HOME = ["portada", "prophero", "lalala", "induforum", "classy", "etsii", "estudios", "metodo", "contacto"] as const;
/** Las que solo abren una página de dentro: la de todos los proyectos, la de los problemas y la de un tipo de puesto. */
export const INNER = ["proyectos", "detecto", "automatizo"] as const;

/** Rótulos que una figura puede llevar encima, y en qué parada. */
export const MARKS = { antes: "payout-system", despues: "payout-system", up: "quant-vol-stack", down: "quant-vol-stack", cierre: "quant-vol-stack", carbono: "oleacarb", sodio: "oleacarb", madrid: "contacto", honor: "etsii" } as const;
export type MarkId = keyof typeof MARKS;
