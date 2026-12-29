import { escenas } from "./generado/minuto";
import type { L } from "./types";
import { counted, v2 } from "./v2";
import { inWords } from "./words";

/**
 * «En un minuto»: quién es, en unas pocas escenas que pasan solas. Va como la portada, con un poco de todo: cada trabajo con un ejemplo de
 * lo que hizo en él, los estudios con otro, el método y el contacto. Cada una es una figura (la de un proyecto, o una parada de la
 * portada), una frase y dos líneas. Todo lo que se dice aquí está ya en las fichas o en el perfil.
 */
export interface Scene {
  /** la figura, que es también la parada: el id de un proyecto o una de las de components/v2/threads/stations.ts */
  stop: string;
  title: L;
  text: L;
  /** el proyecto que se abre desde la escena */
  work?: string;
  /** o la etapa con página propia (content/chapters.ts) o la parte de la portada donde se cuenta */
  part?: { id: string; label: L };
}

/** Lo que se cuenta solo: {marcha} y {meses}, los proyectos en marcha en PropHero y en cuántos meses, y {disponibilidad}, la frase de la portada. */
const fill = (text: L): L => {
  const x = counted(text);
  const one = (lang: "en" | "es") => x[lang].replace("{disponibilidad}", v2.hero.now[lang]).replaceAll("ETSII-UPM", "ETSII-\u2060UPM");
  return { es: one("es"), en: one("en") };
};

/** Las escenas, en contenido/minuto.md. */
export const scenes: Scene[] = escenas.map((s) => ({ ...s, text: fill(s.text) }));

export const minute = {
  name: { es: "En un minuto", en: "In one minute" },
  link: { es: "Verlo en un minuto", en: "See it in one minute" },
  title: { es: "En un minuto", en: "In one minute" },
  line: { es: `Quién soy, qué hago y dónde ha funcionado, en ${inWords(scenes.length, "es")} escenas.`, en: `Who I am, what I do and where it has worked, in ${inWords(scenes.length, "en")} scenes.` },
  see: { es: "Ver el proyecto", en: "See the project" },
  ui: {
    controls: { es: "Reproducción", en: "Playback" },
    play: { es: "Seguir", en: "Play" },
    pause: { es: "Parar", en: "Pause" },
    again: { es: "Verlo otra vez", en: "Watch again" },
    full: { es: "Pantalla completa", en: "Full screen" },
    exit: { es: "Salir de pantalla completa", en: "Exit full screen" },
    scene: { es: "Escena {i} de {n}: {x}", en: "Scene {i} of {n}: {x}" },
  },
} satisfies Record<string, L | Record<string, L>>;
