/**
 * Textos propios de la v2. Los datos siguen saliendo de content/profile.ts, que es la fuente única: aquí solo está lo
 * editorial (titulares, el método y botones). Nada de esto añade cifras nuevas: lo que lleva número sale del perfil o repite
 * uno que ya está allí.
 */
import type { L } from "./types";

export const v2 = {
  meta: {
    description: {
      en: "Industrial Engineering student at ETSII-UPM and Tech Operations Intern at PropHero. I find the manual work in an operation and turn it into a system.",
      es: "Estudiante de Ingeniería Industrial en la ETSII-UPM y Tech Operations Intern en PropHero. Encuentro el trabajo manual de una operación y lo convierto en un sistema.",
    } satisfies L,
    ogAlt: {
      en: "Carlos López Parga. I turn manual operations into automated systems. Behind the text, loose steel beads enter a network and come out in even batches.",
      es: "Carlos López Parga. Convierto operaciones manuales en sistemas automatizados. Detrás, bolas de acero sueltas entran en una red y salen en lotes iguales.",
    } satisfies L,
  },
  nav: {
    skip: { en: "Skip to content", es: "Saltar al contenido" },
    main: { en: "Main", es: "Principal" },
    menu: { en: "Menu", es: "Menú" },
    close: { en: "Close", es: "Cerrar" },
    home: { en: "Back to the top", es: "Volver arriba" },
    lang: { en: "Español", es: "English" },
    langShort: { en: "ES", es: "EN" },
    cv: { en: "Download CV", es: "Descargar CV" },
    agent: { en: "Ask about Carlos", es: "Pregunta por Carlos" },
    pause: { en: "Stop the 3D animation", es: "Parar la animación 3D" },
    resume: { en: "Play the 3D animation", es: "Reanudar la animación 3D" },
    other: { en: "Previous version", es: "Versión anterior" },
  },
  stops: {
    top: { en: "Home", es: "Inicio" },
    method: { en: "How I work", es: "Cómo trabajo" },
    results: { en: "Results", es: "Resultados" },
    experience: { en: "Experience", es: "Experiencia" },
    projects: { en: "Projects", es: "Proyectos" },
    education: { en: "Education", es: "Formación" },
    skills: { en: "Tools", es: "Herramientas" },
    volunteering: { en: "Volunteering", es: "Voluntariado" },
    contact: { en: "Contact", es: "Contacto" },
  },
  hero: {
    who: { en: "I study Industrial Engineering at ETSII-UPM and work at PropHero as a Tech Operations Intern.", es: "Estudio Ingeniería Industrial en la ETSII-UPM y trabajo en PropHero como Tech Operations Intern." },
    now: { en: "Based in Madrid. Open to internships in 2027.", es: "Vivo en Madrid. Busco prácticas para 2027." },
    work: { en: "See my experience", es: "Ver mi experiencia" },
    facts: { en: "In figures", es: "En cifras" },
  },
  /** Las cuatro cifras de la portada: salen del perfil (métricas de cada puesto y matrículas de honor). */
  facts: {
    payouts: { en: "in the payment cycle at Classy Night Society, with a system I built in Excel/VBA", es: "en el ciclo de pagos de Classy Night Society, con un sistema que hice en Excel/VBA" },
    tools: { en: "internal tools in my first month at PropHero", es: "herramientas internas en mi primer mes en PropHero" },
    events: { en: "events a year at Grupo Lalala, where I lead sales and operations", es: "eventos al año en Grupo Lalala, donde llevo ventas y operaciones" },
    honours: { en: "Matrículas de Honor, the top distinction: Statistics, and Design of Experiments and Regression", es: "Matrículas de Honor: Estadística, y Diseño de Experimentos y Regresión" },
  },
  method: {
    title: { en: "How I work", es: "Cómo trabajo" },
    steps: [
      {
        id: "detecto",
        name: { en: "Detect", es: "Detecto" },
        lead: { en: "First I look for what people keep doing by hand.", es: "Primero busco lo que se repite a mano." },
        text: {
          en: "I shadow whoever runs the process, follow it step by step and write the requirements: what gets copied, what is missing and what is repeated every week.",
          es: "Acompaño a quien lleva el proceso, lo sigo paso a paso y escribo los requisitos: qué se copia, qué falta y qué se repite cada semana.",
        },
      },
      {
        id: "automatizo",
        name: { en: "Automate", es: "Automatizo" },
        lead: { en: "Then I turn it into a system.", es: "Después lo convierto en un sistema." },
        text: {
          en: "With code and AI when the problem needs them, and with Excel when Excel is enough. A person still reviews what matters before it goes out.",
          es: "Con código e IA cuando el problema lo pide, y con Excel cuando basta con Excel. Lo importante lo sigue revisando una persona antes de que salga.",
        },
      },
      {
        id: "mido",
        name: { en: "Measure", es: "Mido" },
        lead: { en: "And I check that the change shows.", es: "Y compruebo que el cambio se nota." },
        text: {
          en: "The two columns are the payment cycle at Classy Night Society before and after my system: 80% shorter.",
          es: "Las dos columnas son el ciclo de pagos de Classy Night Society antes y después de mi sistema: un 80\u00a0% menos.",
        },
      },
    ],
  },
  results: {
    title: { en: "What stopped being done by hand", es: "Lo que ya no se hace a mano" },
    intro: { en: "Four processes, what I built for each one and what changed.", es: "Cuatro procesos, lo que construí para cada uno y qué cambió." },
    cols: {
      task: { en: "Process", es: "Proceso" },
      before: { en: "Before", es: "Antes" },
      built: { en: "What I built", es: "Lo que construí" },
      after: { en: "Now", es: "Ahora" },
    },
    /** Lo que ha pasado de verdad con cada tarea: viene de experiencia y proyectos del perfil. */
    tasks: [
      {
        id: "payouts",
        label: { en: "Paying artists, venues and staff", es: "Pagos a artistas, salas y staff" },
        where: { en: "Classy Night Society", es: "Classy Night Society" },
        before: { en: "Every payout was settled by hand.", es: "Cada pago se liquidaba a mano." },
        built: { en: "An Excel/VBA system that automates the payouts.", es: "Un sistema en Excel/VBA que automatiza los pagos." },
        after: { en: "The payment cycle is 80% shorter.", es: "El ciclo de pagos dura un 80\u00a0% menos." },
      },
      {
        id: "report",
        label: { en: "Weekly project status report", es: "Informe semanal de proyectos" },
        where: { en: "PropHero", es: "PropHero" },
        before: { en: "Compiled by hand every week.", es: "Se montaba a mano cada semana." },
        built: { en: "A tool that drafts it from Airtable notes and sends it for review.", es: "Una herramienta que lo redacta con las notas de Airtable y lo pasa a revisión." },
        after: { en: "In production: it goes out by email every Monday.", es: "En producción: sale por correo cada lunes." },
      },
      {
        id: "openings",
        label: { en: "Reading job boards", es: "Lectura de ofertas de empleo" },
        where: { en: "Shortlist, own project", es: "Shortlist, proyecto propio" },
        before: { en: "Dozens of company job boards, one by one.", es: "Decenas de tableros de empresas, uno a uno." },
        built: { en: "A CLI and a Telegram bot that score each posting from 0 to 100.", es: "Una CLI y un bot de Telegram que puntúan cada oferta de 0 a 100." },
        after: { en: "Over 6,400 postings read. I still do the applying.", es: "Más de 6.400 ofertas leídas. Postularme lo sigo haciendo yo." },
      },
      {
        id: "handover",
        label: { en: "Handing homes over to renovations", es: "Traspaso de viviendas a reformas" },
        where: { en: "Prototype, fictional data", es: "Prototipo, datos ficticios" },
        before: { en: "Signed homes arrived with gaps in the record.", es: "Las viviendas firmadas llegaban con la ficha incompleta." },
        built: { en: "A record that cannot be signed while a field is missing.", es: "Una ficha que no deja firmar mientras falte un dato." },
        after: { en: "It counts the handovers that were complete first time.", es: "Cuenta los traspasos completos a la primera." },
      },
    ],
  },
  experience: {
    title: { en: "Experience", es: "Experiencia" },
    intro: { en: "Operations first, then the technology that makes them run on their own.", es: "Primero las operaciones; después, la tecnología que hace que funcionen solas." },
  },
  projects: {
    title: { en: "Projects", es: "Proyectos" },
    intro: { en: "What I build on my own or with a team, with the code open where possible.", es: "Lo que construyo por mi cuenta o en equipo, con el código abierto cuando se puede." },
    code: { en: "Code", es: "Código" },
    site: { en: "Website", es: "Web" },
    film: { en: "Watch the film (1:53)", es: "Ver el vídeo (1:53)" },
    formats: { en: "MotionForge formats", es: "Formatos de MotionForge" },
    more: { en: "Other projects", es: "Otros proyectos" },
    next: { en: "Next", es: "Lo siguiente" },
  },
  /** Qué representa la figura, cuando no se entiende sola. */
  figure: {
    quant: {
      en: "The figure: the probability of closing up, by price and time left. Illustrative, with a simulated price path.",
      es: "La figura: la probabilidad de cerrar al alza según el precio y el tiempo que queda. Ilustrativa, con un precio simulado.",
    },
    oleacarb: {
      en: "The figure: hard carbon from the inside. Loosely stacked carbon sheets, with sodium moving in between.",
      es: "La figura: el hard carbon por dentro. Láminas de carbono mal apiladas y el sodio que entra entre ellas.",
    },
  },
  /** Rótulos sobre las figuras. Son un apoyo visual: el texto de la sección ya lo cuenta. */
  marks: {
    antes: { en: "Before", es: "Antes" },
    despues: { en: "After", es: "Después" },
    up: { en: "Up", es: "Up" },
    down: { en: "Down", es: "Down" },
    cierre: { en: "Market close", es: "Cierre" },
    carbono: { en: "Carbon", es: "Carbono" },
    sodio: { en: "Sodium", es: "Sodio" },
    madrid: { en: "Madrid", es: "Madrid" },
  } satisfies Record<string, L>,
  education: {
    title: { en: "Education", es: "Formación" },
    honours: { en: "Matrícula de Honor, the top distinction, in Statistics and in Design of Experiments and Regression.", es: "Matrícula de Honor en Estadística y en Diseño de Experimentos y Regresión." },
    exchange: { en: "Exchange at École des Ponts ParisTech, September to December 2027.", es: "Intercambio en la École des Ponts ParisTech, de septiembre a diciembre de 2027." },
  },
  skills: {
    title: { en: "Tools, and where I have used them", es: "Herramientas y dónde las he usado" },
    skill: { en: "Tool", es: "Herramienta" },
    used: { en: "Used in", es: "Usada en" },
    also: { en: "Also", es: "También" },
    languages: { en: "Languages", es: "Idiomas" },
  },
  volunteering: {
    title: { en: "Volunteering", es: "Voluntariado" },
  },
  contact: {
    title: { en: "Let's talk", es: "Hablemos" },
    text: {
      en: "I am looking for an internship in 2027. And if your team has a process that still depends on someone doing it by hand, I would like to hear about it.",
      es: "Busco prácticas para 2027. Y si en tu equipo hay un proceso que sigue dependiendo de que alguien lo haga a mano, me interesa conocerlo.",
    },
    copy: { en: "Copy email", es: "Copiar el correo" },
    copied: { en: "Email copied", es: "Correo copiado" },
    book: { en: "Book 15 minutes", es: "Reservar 15 minutos" },
    offclock: { en: "Outside work: drums, DJing, golf and sailing.", es: "Fuera del trabajo: batería, DJ, golf y vela." },
  },
  notFound: {
    title: { en: "This page does not exist", es: "Esta página no existe" },
    home: { en: "Go to the portfolio", es: "Ir al portfolio" },
  },
  agent: {
    title: { en: "Ask about Carlos", es: "Pregunta por Carlos" },
    note: { en: "An AI agent, not Carlos. It only knows what is on this page and in the CV.", es: "Es un agente de IA, no Carlos. Solo sabe lo que hay en esta página y en el CV." },
    ready: { en: "Prepared answers", es: "Respuestas preparadas" },
    readyTag: { en: "Prepared answer, from the CV", es: "Respuesta preparada, del CV" },
    placeholder: { en: "Or write your own question", es: "O escribe tu pregunta" },
    send: { en: "Send", es: "Enviar" },
    offline: { en: "The live agent is off right now. The prepared answers still work, or write to", es: "El agente en directo está apagado ahora mismo. Las respuestas preparadas sí funcionan, o escribe a" },
    rate: { en: "Too many questions for now. Try again in a few minutes.", es: "Demasiadas preguntas por ahora. Prueba dentro de unos minutos." },
    error: { en: "That answer did not arrive. Try again, or write to", es: "Esa respuesta no ha llegado. Prueba otra vez o escribe a" },
    refusal: { en: "I can't help with that one, but I can tell you about his work.", es: "Con eso no puedo ayudarte, pero sí contarte sobre su trabajo." },
    thinking: { en: "Thinking", es: "Pensando" },
  },
} as const;
