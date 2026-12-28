import type { L } from "./types";

/**
 * «En un minuto»: lo más fuerte, en nueve escenas que pasan solas. Cada una es una figura (la de su proyecto, o una parada de
 * la portada), una frase y dos líneas. Todo lo que se dice aquí está ya en las fichas o en el perfil.
 */
export interface Scene {
  /** la figura, que es también la parada: el id de un proyecto o una de las de components/v2/stops.ts */
  stop: string;
  title: L;
  text: L;
  /** el proyecto que se abre desde la escena */
  work?: string;
}

export const scenes: Scene[] = [
  {
    stop: "portada",
    title: { es: "Convierto operaciones manuales en sistemas automatizados.", en: "I turn manual operations into automated systems." },
    text: { es: "Soy Carlos López Parga, estudiante de Ingeniería Industrial en la ETSII-\u2060UPM y Tech Operations Intern en PropHero.", en: "I am Carlos López Parga, an Industrial Engineering student at ETSII-\u2060UPM and Tech Operations Intern at PropHero." },
  },
  {
    stop: "payout-system",
    work: "payout-system",
    title: { es: "Un ciclo de pagos un 80\u00a0% más corto.", en: "A payment cycle, 80% shorter." },
    text: { es: "Lo que cobra cada artista, sala y persona del staff, calculado en un Excel que hice mientras organizaba los eventos.", en: "What every artist, venue and staff member is paid, worked out in an Excel file I built while I was organising the events." },
  },
  {
    stop: "weekly-report",
    work: "weekly-report",
    title: { es: "Un informe que sale solo cada lunes.", en: "A report that sends itself every Monday." },
    text: { es: "Lee las notas de cada proyecto y las resume con IA. Una persona puede corregirlo. En producción en PropHero.", en: "It reads each project's notes and sums them up with AI. A person can correct it. In production at PropHero." },
  },
  {
    stop: "launch-readiness",
    work: "launch-readiness",
    title: { es: "Qué le falta a cada lanzamiento, cada mañana.", en: "What every launch still needs, every morning." },
    text: { es: "Junta lo que sabe cada equipo y dice si se llega a la fecha. Con más de 600 pruebas automáticas.", en: "It gathers what each team knows and says whether the date will be met. With more than 600 automated tests." },
  },
  {
    stop: "quant-vol-stack",
    work: "quant-vol-stack",
    title: { es: "Una ventaja del 10,2\u00a0% que se quedó en cero.", en: "A 10.2% edge that came to nothing." },
    text: { es: "Congelé las reglas, las probé en 10.752 mercados nuevos y publiqué el resultado tal cual.", en: "I froze the rules, tried them on 10,752 new markets and published the result as it was." },
  },
  {
    stop: "oleacarb",
    work: "oleacarb",
    title: { es: "Una planta industrial que se puede recorrer.", en: "An industrial plant you can walk through." },
    text: { es: "De hueso de aceituna a material para baterías de sodio. Dirigí el proyecto, con un equipo de ocho.", en: "From olive pits to material for sodium batteries. I led the project, with a team of eight." },
  },
  {
    stop: "motionforge",
    work: "motionforge",
    title: { es: "De una escena 3D, la web y el vídeo.", en: "One 3D scene, for the web page and the video." },
    text: { es: "Se anima una sola vez. Siete formatos y veinte plantillas, en código abierto.", en: "Animated only once. Seven formats and twenty templates, open source." },
  },
  {
    stop: "lalala",
    title: { es: "Unos 400 eventos al año, vistos desde dentro.", en: "Some 400 events a year, seen from the inside." },
    text: { es: "En Grupo Lalala llevo ventas y operaciones. Sé lo que es llevar una operación, no solo programarla.", en: "I run sales and operations at Grupo Lalala. I know what it is to run an operation, not only to code one." },
  },
  {
    stop: "contacto",
    title: { es: "¿Hablamos?", en: "Shall we talk?" },
    text: { es: "Busco prácticas para 2027.", en: "I am looking for internships for 2027." },
  },
];

export const minute = {
  name: { es: "En un minuto", en: "In one minute" },
  link: { es: "Verlo en un minuto", en: "See it in one minute" },
  title: { es: "En un minuto", en: "In one minute" },
  line: { es: "Qué hago y dónde ha funcionado, en nueve escenas.", en: "What I do and where it has worked, in nine scenes." },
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
