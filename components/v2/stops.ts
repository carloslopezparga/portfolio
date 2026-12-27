/** Paradas del recorrido, en el orden de la página: cada [data-stop] del HTML es una. Sin three.js, para no cargarlo de entrada. */
export const STATIONS = ["portada", "detecto", "automatizo", "mido", "prophero", "lalala", "induforum", "classy", "motionforge", "quant", "oleacarb", "contacto"] as const;
export type StationId = (typeof STATIONS)[number];
