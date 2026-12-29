import { STATIONS } from "./stations";

/** Las que tienen imagen propia en public/v2/figuras, y su proporción; las demás son de un proyecto y usan su portada. */
export const OWN: Record<string, [w: number, h: number]> = {
  portada: [1920, 740], "portada-alta": [828, 850],
  prophero: [800, 800], lalala: [800, 800], induforum: [800, 800], classy: [800, 800], proyectos: [800, 800], contacto: [960, 960],
  etsii: [1280, 960], detecto: [1280, 960], automatizo: [1280, 960], metodo: [1280, 960],
};

/** Las imágenes de una figura, hechas por scripts/v2/render.mjs. */
export function picture(id: string) {
  const at = (x: string) => ({ src: `/v2/figuras/${x}.webp`, w: OWN[x][0], h: OWN[x][1] });
  if (id === "portada") return { ...at(id), srcSet: "/v2/figuras/portada-1280.webp 1280w, /v2/figuras/portada.webp 1920w", tall: at("portada-alta") };
  if (OWN[id]) return at(id);
  const src = `/v2/portadas/${STATIONS[id] ? id : "reserva"}`;
  return { src: `${src}-640.webp`, srcSet: `${src}-640.webp 640w, ${src}.webp 1280w`, w: 1280, h: 960 };
}
