/** Paradas del recorrido, en el orden de la página: cada [data-stop] del HTML es una. Sin three.js, para no cargarlo de entrada. */
export const STATIONS = ["portada", "detecto", "automatizo", "mido", "prophero", "lalala", "induforum", "classy", "motionforge", "quant", "oleacarb", "contacto"] as const;
export type StationId = (typeof STATIONS)[number];

/** Rótulos que una figura puede llevar encima, y en qué parada. */
export const MARKS = { antes: "mido", despues: "mido", up: "quant", down: "quant", cierre: "quant", carbono: "oleacarb", sodio: "oleacarb", madrid: "contacto" } as const satisfies Record<string, StationId>;
export type MarkId = keyof typeof MARKS;
