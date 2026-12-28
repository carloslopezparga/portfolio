import { profile } from "./profile";
import { isRunning, type Work, works } from "./projects";
import type { Leg, Point } from "./projects/types";
import type { L } from "./types";

/**
 * Las etapas con página propia: /es/v2/trayectoria/<slug> y /v2/background/<slug>. Cuentan entero lo que la portada resume.
 *
 * Aquí van los textos que son de la etapa. Los proyectos no se repiten: cada uno dice en su ficha en qué tramo entra (`leg`) y
 * de ella salen el estado, el antes y el ahora, lo que falta y con qué está hecho. Un proyecto nuevo con su `leg` sale solo.
 *
 * Una etapa solo tiene página si hay con qué llenarla. Todo lo que dice está ya en las fichas, en el CV o en el perfil.
 */
export interface Chapter {
  /** el puesto o los estudios, en content/profile.ts */
  id: "prophero" | "upm";
  slug: L;
  /** su figura (components/v2/stops.ts), y qué representa */
  stop: "prophero" | "etsii";
  figure: L;
  name: L;
  /** debajo del nombre. {n}: cuántos proyectos; {m}: cuántos en marcha. En letra */
  lead: L;
  /** qué hace él, antes de los proyectos */
  part?: { title: L; text: L[] };
  /** los tramos, en su orden, con la pregunta que contestan */
  path: { title: L; text: L; legs: { id: Leg; name: L; ask: L }[] };
  /** de la asignatura al proyecto */
  subjects?: { title: L; text: L; list: { name: L; honours?: boolean; at: string; text: L }[]; rest: L };
  /** decisiones que se repiten. `seen`: la ficha y el nombre, en español, de la decisión o el paso donde se ve */
  habits?: { title: L; text: L; list: (Point & { seen: [work: string, point: string][] })[] };
  /** lo que falta para que pasen a producción los que no están: sale de `limits`, en sus fichas */
  left?: { title: L; text: L };
  /** con qué están hechos, contado en las fichas */
  stack?: { title: L; text: L };
  /** lo que hay además de los proyectos. `at`: una parte de la portada */
  besides?: { title: L; list: { text: L; at?: string }[] };
  /** preguntas de entrevista que vienen a cuento (content/questions.ts) */
  asked: string[];
}

export const chapters: Chapter[] = [
  {
    id: "prophero",
    slug: { es: "prophero", en: "prophero" },
    stop: "prophero",
    figure: { es: "Dos engranajes que giran juntos: Operaciones y Tecnología.", en: "Two gears that turn together: Operations and Technology." },
    name: { es: "PropHero", en: "PropHero" },
    lead: { es: "{n} proyectos, de la captación a la factura. {m} ya están en marcha.", en: "{n} projects, from finding partners to sending the invoice. {m} are already up and running." },
    part: {
      title: { es: "Qué hago yo", en: "What I do" },
      text: [
        {
          es: "Hablo con quien lleva cada proceso y lo sigo hasta entenderlo. Escribo qué tiene que hacer la herramienta, la construyo con Claude Code y hago las rondas de cambios con quien la va a usar. Si hace falta, dejo un manual.",
          en: "I talk to whoever runs each process and follow it until I understand it. I write down what the tool has to do, build it with Claude Code and go through the rounds of changes with the people who will use it. If one is needed, I leave a manual.",
        },
        {
          es: "Son herramientas internas: aquí van sin capturas, nombres ni importes, y las demos llevan datos inventados.",
          en: "They are internal tools: here they come without screenshots, names or amounts, and the demos use made-up data.",
        },
      ],
    },
    path: {
      title: { es: "En qué parte del trabajo entra cada uno", en: "Where each one comes in" },
      text: { es: "Cada parte de la empresa tiene su pregunta. Las herramientas están para contestarla.", en: "Every part of the company has its own question. The tools are there to answer it." },
      legs: [
        { id: "find", name: { es: "Captar", en: "Finding partners" }, ask: { es: "¿Quién está esperando una respuesta?", en: "Who is waiting for an answer?" } },
        { id: "renovate", name: { es: "Reformar", en: "Renovating" }, ask: { es: "¿Qué obra no arranca, y por qué?", en: "Which renovation is not starting, and why?" } },
        { id: "sell", name: { es: "Vender", en: "Selling" }, ask: { es: "¿Qué falta para salir al mercado, y qué fecha le damos al cliente?", en: "What is missing before going to market, and what date do we give the client?" } },
        { id: "collect", name: { es: "Facturar y cobrar", en: "Billing and collecting" }, ask: { es: "¿Coincide lo que decimos con lo firmado y con lo cobrado?", en: "Does what we say match what was signed and what was paid?" } },
        { id: "run", name: { es: "Dirigir", en: "Running the business" }, ask: { es: "¿Qué ha cambiado esta semana, y qué urge?", en: "What has changed this week, and what is urgent?" } },
      ],
    },
    habits: {
      title: { es: "Lo que se repite", en: "What they have in common" },
      text: { es: "Decisiones que he tomado más de una vez, y dónde se ven.", en: "Decisions I have made more than once, and where they show." },
      list: [
        {
          name: { es: "Cada equipo sigue en su hoja", en: "Each team stays in its own sheet" },
          text: { es: "La herramienta lee donde el equipo ya trabaja y no toca el original. Nadie tiene que cambiar de costumbres para que funcione.", en: "The tool reads where the team already works and leaves the original alone. Nobody has to change their habits for it to work." },
          seen: [["renovation-queue", "Lee, y no toca"], ["leadership-brief", "Nunca escribe en el original"], ["billing-sheet", "Sin tocar los originales"]],
        },
        {
          name: { es: "Si algo no cuadra, se dice", en: "If something does not match, it says so" },
          text: { es: "Una diferencia sale como diferencia, y un hueco, como hueco. Un cero inventado queda más bonito y engaña.", en: "A difference shows up as a difference, and a gap as a gap. A made-up zero looks neater and misleads." },
          seen: [["launch-readiness", "Si dos fuentes no cuadran, lo dice"], ["renovation-queue", "Mejor «pendiente» que un cero"], ["leadership-brief", "«Sin estimar» no es cero"]],
        },
        {
          name: { es: "La IA redacta; decide una persona", en: "AI writes; a person decides" },
          text: { es: "El modelo resume y pone en palabras. Qué importa lo dicen unas reglas que se pueden leer, y lo que sale lo puede parar alguien.", en: "The model sums up and puts things into words. What matters is set by rules anyone can read, and someone can stop what goes out." },
          seen: [["weekly-report", "El correo no depende de la IA"], ["weekly-report", "Un resumen no puede inventar"], ["leadership-brief", "Las reglas eligen, la IA redacta"]],
        },
        {
          name: { es: "Se enciende cuando ya se fían", en: "It goes live once they trust it" },
          text: { es: "Una herramienta nueva empieza con datos de ejemplo, en una copia o a la vista de quien la va a usar. En automático, después.", en: "A new tool starts with sample data, on a copy or in view of the people who will use it. Automatic comes later." },
          seen: [["renovation-queue", "Montada antes de tener los datos"], ["client-timeline", "Primero a la vista, después automático"], ["billing-sheet", "Sin tocar los originales"]],
        },
        {
          name: { es: "Mis fallos también salen", en: "My own mistakes are here too" },
          text: { es: "Un planificador que llegaba tarde, dos totales mal sumados, un día de menos al cambiar la hora. Cada ficha cuenta el suyo, con su arreglo.", en: "A scheduler that ran late, two totals added up wrong, a day lost when the clocks changed. Each page tells its own, with the fix." },
          seen: [["weekly-report", "Un reloj puntual"], ["revenue-dashboard", "Primero, dudar de la herramienta"], ["client-timeline", "Días de calendario, no horas"]],
        },
      ],
    },
    left: {
      title: { es: "Lo que falta", en: "What is left" },
      text: { es: "Los que todavía no están en producción, y en qué punto está cada uno.", en: "The ones that are not in production yet, and where each one stands." },
    },
    stack: {
      title: { es: "Con qué están hechos", en: "What they are made with" },
      text: { es: "El número dice en cuántos.", en: "The number says in how many." },
    },
    asked: ["camino", "ia", "equipo", "errores"],
  },
  {
    id: "upm",
    slug: { es: "etsii-upm", en: "etsii-upm" },
    stop: "etsii",
    figure: { es: "Una distribución normal. Encendido, el 5\u00a0% de arriba, que es para quien se da una Matrícula de Honor.", en: "A normal distribution. Lit, the top 5%, which is who a Matrícula de Honor is for." },
    name: { es: "ETSII-UPM", en: "ETSII-UPM" },
    lead: { es: "Estudio Ingeniería Industrial, y lo que aprendo acaba en un proyecto.", en: "I study Industrial Engineering, and what I learn ends up in a project." },
    path: {
      title: { es: "Lo que he construido en la escuela", en: "What I have built at school" },
      text: { es: "Tres encargos distintos, cada uno con su pregunta.", en: "Three different assignments, each with its own question." },
      legs: [
        { id: "plant", name: { es: "Diseñar una planta", en: "Designing a plant" }, ask: { es: "¿Sale a cuenta aprovechar el hueso de aceituna?", en: "Is it worth making something out of olive pits?" } },
        { id: "research", name: { es: "Investigar", en: "Research" }, ask: { es: "¿Puede una IA enfriar mejor un centro de datos?", en: "Can an AI cool a data centre better?" } },
        { id: "part", name: { es: "Fabricar una pieza", en: "Making a part" }, ask: { es: "¿Cómo se hace, y cuánto cuesta?", en: "How is it made, and what does it cost?" } },
      ],
    },
    subjects: {
      title: { es: "De la asignatura al proyecto", en: "From the course to the project" },
      text: { es: "Dónde he usado lo que se estudia en clase.", en: "Where I have used what we study in class." },
      list: [
        {
          name: { es: "Estadística", en: "Statistics" },
          honours: true,
          at: "quant-vol-stack",
          text: { es: "Pasar de una volatilidad a una probabilidad, con una t de Student porque la normal se quedaba corta.", en: "Going from a volatility to a probability, with a Student-t because the normal fell short." },
        },
        {
          name: { es: "Diseño de Experimentos y Regresión", en: "Design of Experiments and Regression" },
          honours: true,
          at: "quant-vol-stack",
          text: { es: "Un modelo que se reajusta solo con datos anteriores, y una prueba con las reglas congeladas antes de mirar el resultado.", en: "A model refitted only on earlier data, and a test with the rules frozen before looking at the result." },
        },
        {
          name: { es: "Programación", en: "Programming" },
          at: "job-hunt-copilot",
          text: { es: "Un programa en Python que lee ofertas de empleo, las puntúa y no deja que un CV invente nada.", en: "A Python program that reads job postings, scores them and does not let a CV make anything up." },
        },
        {
          name: { es: "Ingeniería de Control", en: "Control Engineering" },
          at: "cooling-agent",
          text: { es: "Mi Trabajo de Fin de Grado, todavía en diseño: un control de temperatura escrito por una IA que un ingeniero pueda leer y firmar.", en: "My final-year project, still at the design stage: a temperature control written by an AI that an engineer can read and sign off." },
        },
        {
          name: { es: "Sistemas de Producción", en: "Production Systems" },
          at: "oleacarb",
          text: { es: "El proceso, los balances y las cuentas de una planta, en una web donde se pueden mover.", en: "The process, the balances and the numbers of a plant, on a website where you can change them." },
        },
        {
          name: { es: "Fabricación", en: "Manufacturing" },
          at: "machined-part",
          text: { es: "Una pieza de acero inoxidable, del plano a sus cuatro fases, con el coste calculado.", en: "A stainless steel part, from the drawing to its four stages, with the cost worked out." },
        },
      ],
      rest: { es: "También: Álgebra Lineal, Ecuaciones Diferenciales y Dinámica de Sistemas.", en: "Also: Linear Algebra, Differential Equations and System Dynamics." },
    },
    besides: {
      title: { es: "Además de las clases", en: "Beyond the classroom" },
      list: [
        { text: { es: "Programa Mentor ETSII: seleccionado dos años seguidos como mentor de alumnos de primero.", en: "ETSII Mentor Programme: selected two years running as peer mentor for first-year students." } },
        { text: { es: "Induforum 2027: llevo las carteras de IA, Tecnología y Logística de la feria de empleo de la escuela.", en: "Induforum 2027: I own the AI, Technology and Logistics portfolios of the school's careers fair." }, at: "induforum" },
        { text: { es: "Intercambio en la École des Ponts ParisTech, de septiembre a diciembre de 2027.", en: "Exchange at École des Ponts ParisTech, September to December 2027." } },
        { text: { es: "Cursos CS50 de Harvard, de programación y de IA con Python.", en: "Harvard's CS50 courses, on programming and on AI with Python." }, at: "cs50-ai" },
      ],
    },
    asked: ["dirigir", "prueba", "ritmo"],
  },
];

export const chapter = (id: string) => chapters.find((c) => c.id === id);
export const chapterBySlug = (lang: "en" | "es", slug: string) => chapters.find((c) => c.slug[lang] === slug);

/** Los proyectos de una etapa, en el orden de sus tramos y, dentro de cada uno, por peso. */
export const legsOf = (c: Chapter) => c.path.legs.map((l) => ({ ...l, works: works.filter((w) => w.leg === l.id) }));
export const worksOf = (c: Chapter): Work[] => legsOf(c).flatMap((l) => l.works);

/** Una decisión o un paso de una ficha, por su nombre en español. */
export const pointOf = (id: string, name: string) => {
  const w = works.find((x) => x.id === id);
  const point = [...(w?.choices ?? []), ...(w?.steps ?? [])].find((p) => p.name.es === name);
  if (!w || !point) throw new Error(`content/chapters.ts: en la ficha «${id}» ya no hay ninguna decisión ni ningún paso que se llame «${name}»`);
  return { work: w, point };
};

/** Rótulos de la página. */
export const story = {
  role: { es: "Puesto", en: "Role" },
  degree: { es: "Estudios", en: "Degree" },
  when: { es: "Cuándo", en: "When" },
  honours: { es: "Matrículas de Honor", en: "Honours" },
  /** {n}: cuántas */
  honoursOf: { es: "{n}", en: "{n} Matrículas de Honor, the top distinction" },
  away: { es: "Intercambio", en: "Exchange" },
  before: { es: "Antes", en: "Before" },
  now: { es: "Ahora", en: "Now" },
  states: { es: "Estado", en: "Status" },
  pdf: { es: "Los {n} en un PDF", en: "All {n} in a PDF" },
  try: { es: "Probar la demo", en: "Try the demo" },
  seen: { es: "Se ve en", en: "Seen in" },
  read: { es: "Para seguir", en: "To read next" },
  mh: { es: "Matrícula de Honor", en: "Matrícula de Honor, the top distinction" },
  /** desde la portada, el perfil y las fichas */
  more: {
    prophero: { es: "Los {n}, de la captación a la factura", en: "All {n}, from partners to invoices" },
    upm: { es: "De la asignatura al proyecto", en: "From the course to the project" },
  },
} satisfies Record<string, L | Record<string, L>>;

/** «nueve», «Nueve»: hasta doce, en letra. */
const WORDS = {
  es: ["cero", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once", "doce"],
  en: ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"],
};
export const inWords = (n: number, lang: "en" | "es") => WORDS[lang][n] ?? String(n);

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** El texto de debajo del nombre, con sus cuentas hechas. */
export const leadOf = (c: Chapter, lang: "en" | "es") => {
  const all = worksOf(c);
  return c.lead[lang].replace("{n}", cap(inWords(all.length, lang))).replace("{m}", cap(inWords(all.filter(isRunning).length, lang)));
};

/** Los estudios o el puesto de una etapa. */
export const entryOf = (c: Chapter) => profile.experience.find((e) => e.id === c.id) ?? profile.education.find((e) => e.id === c.id)!;
