import type { L } from "./types";
import { v2 } from "./v2";

/**
 * «En un minuto»: quién es, en nueve escenas que pasan solas. Va como la portada, con un poco de todo: cada trabajo con un ejemplo de
 * lo que hizo en él, los estudios con otro, el método y el contacto. Cada una es una figura (la de un proyecto, o una parada de la
 * portada), una frase y dos líneas. Todo lo que se dice aquí está ya en las fichas o en el perfil.
 */
export interface Scene {
  /** la figura, que es también la parada: el id de un proyecto o una de las de components/v2/stops.ts */
  stop: string;
  title: L;
  text: L;
  /** el proyecto que se abre desde la escena */
  work?: string;
  /** o la etapa con página propia (content/chapters.ts) o la parte de la portada donde se cuenta */
  part?: { id: string; label: L };
}

/** Cuántos proyectos lleva en marcha en PropHero: se cuenta con el estado de cada ficha. */
const running = v2.jobs.prophero.metrics[0].value;

export const scenes: Scene[] = [
  {
    stop: "portada",
    title: { es: "Convierto operaciones manuales en sistemas automatizados.", en: "I turn manual operations into automated systems." },
    text: { es: "Soy Carlos López Parga, estudiante de Ingeniería Industrial en la ETSII-\u2060UPM y Tech Operations Intern en PropHero.", en: "I am Carlos López Parga, an Industrial Engineering student at ETSII-\u2060UPM and Tech Operations Intern at PropHero." },
  },
  {
    stop: "prophero",
    part: { id: "prophero", label: v2.profile.moreWork },
    title: { es: "Un puente entre Operaciones y Tecnología.", en: "A bridge between Operations and Technology." },
    text: {
      es: `En PropHero acompaño a quien lleva cada proceso, escribo los requisitos y lo construyo. En dos meses, ${running}\u00a0proyectos en marcha.`,
      en: `At PropHero I shadow whoever runs each process, write the requirements and build it. In two months, ${running}\u00a0projects up and running.`,
    },
  },
  {
    stop: "weekly-report",
    work: "weekly-report",
    title: { es: "Un informe que sale solo cada lunes.", en: "A report that sends itself every Monday." },
    text: { es: "Lee las notas de cada proyecto y las resume con IA. Una persona puede corregirlo. En producción en PropHero.", en: "It reads each project's notes and sums them up with AI. A person can correct it. In production at PropHero." },
  },
  {
    stop: "lalala",
    part: { id: "lalala", label: { es: "Qué hago en Grupo Lalala", en: "What I do at Grupo Lalala" } },
    title: { es: "Unos 400 eventos al año, vistos desde dentro.", en: "Some 400 events a year, seen from the inside." },
    text: { es: "En Grupo Lalala llevo ventas y operaciones. Sé lo que es llevar una operación, no solo programarla.", en: "I run sales and operations at Grupo Lalala. I know what it is to run an operation, not only to code one." },
  },
  {
    stop: "payout-system",
    work: "payout-system",
    title: { es: "Un ciclo de pagos un 80\u00a0% más corto.", en: "A payment cycle, 80% shorter." },
    text: { es: "Lo que cobra cada artista, sala y persona del staff, calculado en un Excel que hice mientras organizaba los eventos.", en: "What every artist, venue and staff member is paid, worked out in an Excel file I built while I was organising the events." },
  },
  {
    stop: "etsii",
    part: { id: "upm", label: v2.profile.moreStudies },
    title: { es: "Ingeniería Industrial, con dos Matrículas de Honor.", en: "Industrial Engineering, with two top distinctions." },
    text: {
      es: "En Estadística y en Diseño de Experimentos y Regresión. En septiembre de 2027 me voy de intercambio a la École des Ponts ParisTech.",
      en: "In Statistics and in Design of Experiments and Regression. In September 2027 I go on exchange to École des Ponts ParisTech.",
    },
  },
  {
    stop: "oleacarb",
    work: "oleacarb",
    title: { es: "Una planta industrial que se puede recorrer.", en: "An industrial plant you can walk through." },
    text: { es: "Un proyecto de la carrera: de hueso de aceituna a material para baterías de sodio. Dirigí un equipo de ocho.", en: "A university project: from olive pits to material for sodium batteries. I led a team of eight." },
  },
  {
    stop: "metodo",
    part: { id: "method", label: v2.method.title },
    title: { es: "Detecto, automatizo y mido.", en: "I detect, automate and measure." },
    text: { es: "Busco lo que se repite a mano, lo convierto en un sistema y compruebo que el cambio se nota.", en: "I look for what people keep doing by hand, turn it into a system and check that the change shows." },
  },
  {
    stop: "contacto",
    title: { es: "¿Hablamos?", en: "Shall we talk?" },
    text: v2.hero.now,
  },
];

export const minute = {
  name: { es: "En un minuto", en: "In one minute" },
  link: { es: "Verlo en un minuto", en: "See it in one minute" },
  title: { es: "En un minuto", en: "In one minute" },
  line: { es: "Quién soy, qué hago y dónde ha funcionado, en nueve escenas.", en: "Who I am, what I do and where it has worked, in nine scenes." },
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
