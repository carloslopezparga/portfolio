/**
 * Single source of truth for the website and the agent. It mirrors Carlos's
 * own CV (public/cv/), which is what the CV buttons download.
 *
 * What is said about him (contact, jobs, studies, languages, volunteering) is
 * written in contenido/ (perfil.md, trabajos.md, estudios.md, voluntariado.md)
 * and read here: change it there. This file adds what is not text (logos,
 * colours, chips) and holds the rest: the cards of v1's projects, the skills.
 *
 * - Every user-facing string has an `en` and an `es` version.
 * - Unknown data is a string that starts with TODO: and is never rendered:
 *   a metric, a sentence or a whole item disappears until it is filled in.
 * - `npm run todos` lists what is still missing.
 * - `registry` (bottom) is the whitelist of ids the agent's UI tools may use.
 */
import { cursos, estudios, proximo, quien, trabajos, voluntariado } from "./generado/perfil";
import type { Accent, Brand, DomainId, Education, Experience, ExperienceId, L, Locale, ProjectId, Profile, RefId, SectionId } from "./types";

/** "80%" in English, "80 %" (non-breaking space) in Spanish. */
const PCT: L = { en: "%", es: "\u00a0%" };

/** What is not text of each job: its logo and colour, its chips (by default, every skill used there) and whether it is the current one. */
const LOOK: Record<ExperienceId, Pick<Experience, "brand" | "skills" | "featured">> = {
  prophero: {
    brand: { logo: "prophero", monogram: "PH", color: "#2050F6", tile: "fill" },
    skills: ["nextjs", "supabase", "claude-code", { label: "Cursor", brand: "cursor" }, { label: "Airtable" }, "automation"],
    featured: true,
  },
  "grupo-lalala": {
    // Black-and-white logo: the accent is a fixed Apple orange.
    brand: { logo: "grupo-lalala", monogram: "GL", color: "#FF9F0A", fixed: true, tile: "white" },
  },
  induforum: {
    brand: { logo: "induforum", monogram: "IF", color: "#5E5CE6", tile: "white" },
  },
  "classy-night-society": {
    brand: { logo: "classy-night-society", monogram: "CNS", color: "#7A1616", tile: "fill" },
  },
};
/** What v1 said about PropHero the day v2 arrived. It goes away with v1. */
const V1_PROPHERO: Pick<Experience, "summary" | "bullets" | "metrics"> = {
  summary: {
    en: "Bridge between Operations and Product & Tech at a proptech: I find the manual work in each workflow and turn it into internal tools built with AI coding agents.",
    es: "Hago de puente entre Operaciones y Producto y Tecnología en una proptech: encuentro el trabajo manual de cada flujo y lo convierto en herramientas internas hechas con agentes de programación con IA.",
  },
  bullets: [
    {
      en: "Shadow the owner of each workflow, write the requirements and ship with Claude Code on Vercel, Supabase and Airtable. Hired after presenting a product business case; 25 h a week alongside my degree.",
      es: "Acompaño a quien lleva cada flujo, escribo los requisitos y lo construyo con Claude Code sobre Vercel, Supabase y Airtable. Entré tras presentar un business case de producto; 25 h a la semana junto con la carrera.",
    },
    {
      en: "In production: a tool that drafts the weekly project-status report from Airtable notes, gets it reviewed and emails it every Monday, replacing a report compiled by hand.",
      es: "En producción: una herramienta que redacta el informe semanal de estado de proyectos a partir de las notas de Airtable, lo pasa a revisión y lo envía cada lunes, en lugar del informe que se hacía a mano.",
    },
    {
      en: "In review with their users: a revenue dashboard synced with the new-build team's master spreadsheet, to reconcile figures with Finance, and a launch-readiness tracker for property projects.",
      es: "En revisión con sus usuarios: un dashboard de revenue sincronizado con la hoja maestra del equipo de obra nueva, para cuadrar cifras con Finanzas, y un tracker de readiness de lanzamientos de proyectos.",
    },
  ],
  metrics: [{ value: 3, label: { en: "internal tools in the first month", es: "herramientas internas el primer mes" } }],
};
/** The jobs, as v2 tells them. */
export const jobs: Experience[] = trabajos.map((x) => ({ ...x, ...LOOK[x.id] }));

const SCHOOLS: Record<Education["id"], Pick<Education, "brand" | "featured">> = {
  upm: { brand: { logo: "upm", monogram: "UPM", color: "#003262", tile: "fill" }, featured: true },
  // (the file has a wide white margin around the crest)
  retamar: { brand: { logo: "retamar", monogram: "R", color: "#001E60", tile: "white", bleed: true } },
};
const COURSES: Record<"cs50", Brand> = { cs50: { logo: "cs50", monogram: "CS50", color: "#A51C30", tile: "white" } };
const ACCENTS: Record<string, Accent> = { dana: "orange", "food-bank": "green", orphanage: "cyan" };

export const profile: Profile = {
  name: quien.name,
  initials: "CL",

  tagline: quien.tagline,
  summary: quien.summary,
  location: quien.location,
  availability: quien.availability,
  email: quien.email,
  links: quien.links,

  // Skill domains and their colours (see globals.css): ai purple, automation blue, data cyan, ops orange, software green.
  domains: [
    { id: "ai", label: { en: "AI", es: "IA" } },
    { id: "automation", label: { en: "Automation", es: "Automatización" } },
    { id: "data", label: { en: "Data & quant", es: "Datos y quant" } },
    { id: "ops", label: { en: "Operations", es: "Operaciones" } },
    { id: "software", label: { en: "Software", es: "Software" } },
  ],

  // «How I work», right under the hero. Short on purpose, and with no figures: those live in the experience and project cards.
  method: [
    { id: "detect", title: { en: "Detect", es: "Detecto" }, text: { en: "Manual tasks and inefficiencies in operations.", es: "Tareas manuales e ineficiencias en operaciones." } },
    { id: "automate", title: { en: "Automate", es: "Automatizo" }, text: { en: "With code, low-code and AI.", es: "Con código, low-code e IA." } },
    { id: "measure", title: { en: "Measure", es: "Mido" }, text: { en: "Time saved, errors and volume processed.", es: "Tiempo ahorrado, errores y volumen procesado." } },
  ],

  // Brand colours are read from the logo in public/logos; `color` in LOOK is the
  // fallback (or the fixed accent when `fixed` is set).
  experience: jobs.map((x) => (x.id === "prophero" ? { ...x, ...V1_PROPHERO } : x)),
  education: estudios.map((x) => ({ ...x, ...SCHOOLS[x.id] })),
  courses: cursos.map((x) => ({ ...x, brand: COURSES[x.id] })),
  // What comes after: the Erasmus row in the ETSII card, and what the agent knows about 2028.
  future: proximo,

  // In order of relevance: the featured project, the two large cards, then the grid.
  // Every fact comes from the project's own README (or, for the older ones, from the CV).
  projects: [
    {
      id: "motionforge",
      domain: "software",
      tier: "featured",
      name: { en: "MotionForge", es: "MotionForge" },
      kicker: { en: "Open-source template", es: "Plantilla open source" },
      oneLiner: { en: "3D motion graphics for the web and for video, from one timeline", es: "Motion graphics 3D para la web y para vídeo, desde una sola timeline" },
      status: "live",
      problem: {
        en: "Motion graphics for a website and for a video usually mean animating the same thing twice, in two different tools.",
        es: "Hacer motion graphics para una web y para un vídeo suele obligar a animar lo mismo dos veces, en dos herramientas distintas.",
      },
      built: {
        en: "A template where each 3D scene is a React Three Fiber component plus one GSAP timeline. Next.js plays that timeline live, on its own or scrubbed by scroll, and Remotion seeks the same timeline frame by frame to render a 1080×1920 reel or a 16:9 video. The animated cards of my GitHub profile are made with it.",
        es: "Una plantilla en la que cada escena 3D es un componente de React Three Fiber más una timeline de GSAP. Next.js reproduce esa timeline en directo, sola o al ritmo del scroll, y Remotion recorre la misma timeline fotograma a fotograma para renderizar un reel de 1080×1920 o un vídeo 16:9. Las tarjetas animadas de mi perfil de GitHub están hechas con ella.",
      },
      highlights: {
        en: [
          "One timeline, two outputs: the web plays it, Remotion renders it frame by frame.",
          "Seven formats defined as data, each with its own scene, camera, lighting and parameters.",
          "Voice-over with Qwen3-TTS on Modal, and captions timed word by word with Whisper.cpp.",
          "Ships a Claude Code skill with the architecture rules and a quality checklist.",
        ],
        es: [
          "Una timeline, dos salidas: la web la reproduce y Remotion la renderiza fotograma a fotograma.",
          "Siete formatos definidos como datos, cada uno con su escena, cámara, luz y parámetros.",
          "Locución con Qwen3-TTS en Modal y subtítulos sincronizados palabra a palabra con Whisper.cpp.",
          "Incluye una skill de Claude Code con las reglas de arquitectura y una checklist de calidad.",
        ],
      },
      stack: ["nextjs", { label: "React Three Fiber" }, { label: "three.js" }, { label: "GSAP" }, { label: "Remotion" }, "claude-code"],
      repo: { url: "https://github.com/carloslopezparga/motionforge", public: true },
      // The site set as the repository's homepage on GitHub.
      site: { url: "https://motionforge-gamma.vercel.app", label: { en: "Live site", es: "Web" } },
      // The clips are MotionForge's own previews of each format (public/formatos/ in its repo), re-encoded for the web.
      showcase: {
        kind: "formats",
        start: "producto",
        items: [
          {
            id: "producto",
            name: { en: "Product", es: "Producto" },
            text: { en: "A can drops onto a plinth and the camera reads its label, painted by code for a sample brand.", es: "Una lata cae sobre un pedestal y la cámara lee su etiqueta, pintada por código para una marca de ejemplo." },
          },
          {
            id: "maqueta",
            name: { en: "Miniature", es: "Maqueta" },
            text: { en: "A neighbourhood at night as a scale model: the camera comes down to a shop and its neon sign lights up.", es: "Un barrio de noche visto como maqueta: la cámara baja hasta una tienda y se enciende su rótulo de neón." },
          },
          {
            id: "datos",
            name: { en: "Data city", es: "Ciudad de datos" },
            text: { en: "Figures as the towers of a city at night, with a counter running alongside them (sample data).", es: "Las cifras como torres de una ciudad de noche, con un contador que sube con ellas (datos de ejemplo)." },
          },
          {
            id: "explotada",
            name: { en: "Exploded view", es: "Vista explosionada" },
            text: { en: "A phone lifts apart into its layers, and each one is named.", es: "Un móvil se separa en sus capas y cada una lleva su nombre." },
          },
          {
            id: "boceto",
            name: { en: "Sketch to object", es: "Del boceto al objeto" },
            text: { en: "A pencil draws an object on paper, and the object rises out of the drawing.", es: "Un lápiz dibuja un objeto en el papel y el objeto sale del dibujo." },
          },
          {
            id: "revelado",
            name: { en: "Reveal", es: "Revelado" },
            text: { en: "A forged core and its rings come together, then the headline.", es: "Un núcleo forjado y sus anillos se ensamblan, y después aparece el titular." },
          },
          {
            id: "pasos",
            name: { en: "Step by step", es: "Paso a paso" },
            text: { en: "Floating steps come out of a concrete wall, one per stage, and the goal lights up at the top (sample text).", es: "Unos peldaños flotantes salen de un muro de hormigón, uno por paso, y arriba se enciende la meta (textos de ejemplo)." },
          },
        ],
      },
    },
    {
      id: "quant-vol-stack",
      domain: "data",
      tier: "major",
      name: { en: "Quant Vol Stack", es: "Quant Vol Stack" },
      kicker: { en: "Quant research · simulation only", es: "Investigación cuant · solo simulación" },
      oneLiner: { en: "Prices Polymarket's 5- and 15-minute Bitcoin Up/Down markets", es: "Valora los mercados Up/Down de Bitcoin a 5 y 15 minutos de Polymarket" },
      status: "rnd",
      problem: {
        en: "Judging a 5- or 15-minute Up/Down contract takes a calibrated probability that the price closes up, set against the order book after fees.",
        es: "Valorar un contrato Up/Down a 5 o 15 minutos exige una probabilidad calibrada de que el precio cierre al alza, comparada con el libro de órdenes después de comisiones.",
      },
      built: {
        en: "A HAR model on 1-minute realised variance forecasts how far the price can move before the window closes, and a Student-t turns that into P(Up), compared with Polymarket's live order book after the taker fee. On top: a paper-trading simulator with fake money and a live dashboard, a walk-forward backtest and a replay against recorded order books. It only reads public market data: it never signs or sends orders.",
        es: "Un modelo HAR sobre la varianza realizada a 1 minuto predice cuánto puede moverse el precio antes del cierre, y una t de Student lo convierte en P(Up), que se compara con el libro de órdenes de Polymarket después de la comisión. Encima, un simulador de paper trading con dinero ficticio y un panel en directo, un backtest walk-forward y una reproducción contra libros de órdenes grabados. Solo lee datos públicos de mercado: nunca firma ni envía órdenes.",
      },
      metrics: [
        { value: 1.51, decimals: 2, suffix: " M", label: { en: "out-of-sample decisions", es: "decisiones fuera de muestra" } },
        { prefix: "−", value: 7.02, decimals: 2, suffix: PCT, label: { en: "log loss vs. naive · 5 min", es: "log loss frente al ingenuo · 5 min" } },
        { prefix: "−", value: 6.13, decimals: 2, suffix: PCT, label: { en: "log loss vs. naive · 15 min", es: "log loss frente al ingenuo · 15 min" } },
      ],
      metricsNote: {
        en: "Walk-forward calibration backtest on Bitstamp BTC/USD 1-minute bars, Apr 2025 – Nov 2026, refitted every month. Lower log loss means better probabilities.",
        es: "Backtest walk-forward de calibración con barras de 1 minuto de BTC/USD en Bitstamp, abr 2025 – nov 2026, reajustado cada mes. Menos log loss, mejores probabilidades.",
      },
      caveat: {
        en: "What it does not show: profit. Being calibrated is not an edge against the book, and the simulator fills at the book it just read, with no latency or queue. Nothing here is financial advice.",
        es: "Lo que no muestra: beneficios. Estar calibrado no es tener ventaja frente al libro, y el simulador ejecuta al precio que acaba de leer, sin latencia ni cola. Nada de esto es asesoramiento financiero.",
      },
      stack: ["python", "stats", { label: "HAR" }, { label: "Student-t" }, { label: "WebSockets" }, { label: "pytest" }],
      repo: { url: "https://github.com/carloslopezparga/quant-vol-stack", public: true },
      // The loop is the 3D panel of the project's card on my GitHub profile (rendered with MotionForge), cropped.
      showcase: {
        kind: "loop",
        text: {
          en: "Illustrative animation: the BTC price up to now, a fan of simulated paths to the close and a Student-t density that splits them into Up and Down around the price to beat.",
          es: "Animación ilustrativa: el precio de BTC hasta ahora, un abanico de trayectorias simuladas hasta el cierre y una densidad t de Student que las reparte entre Up y Down alrededor del precio a batir.",
        },
      },
    },
    {
      id: "oleacarb",
      domain: "ops",
      tier: "major",
      name: { en: "OleaCarb", es: "OleaCarb" },
      kicker: { en: "Team project · ETSII-UPM", es: "Proyecto de equipo · ETSII-UPM" },
      oneLiner: { en: "A plant that turns olive pits into hard carbon for sodium-ion batteries", es: "Una planta que convierte hueso de aceituna en hard carbon para baterías de ion-sodio" },
      status: "done",
      date: "2026-12",
      problem: {
        en: "Make a basic-engineering plant design (process, plant, balances and economics) something anyone can explore and check, not just a PDF report.",
        es: "Que un diseño de planta en ingeniería básica (proceso, planta, balances y economía) se pueda explorar y comprobar, no solo leer en un PDF.",
      },
      built: {
        en: "The project's interactive site, built on the final report's data: a live process flow diagram, a 2D plan and a 3D model of the plant, mass and energy Sankeys, a schedule and an economic simulator with Monte Carlo in a web worker. Its model reproduces the report's 11 test cases to 1e-6. With a 1:53 presentation film.",
        es: "La web interactiva del proyecto, con los datos de la memoria final: diagrama de proceso vivo, plano 2D y maqueta 3D de la planta, Sankeys de materia y energía, calendario y simulador económico con Monte Carlo en un worker. Su modelo reproduce los 11 casos de prueba de la memoria con tolerancia 1e-6. Con un vídeo de presentación de 1:53.",
      },
      metrics: [
        { value: 4071, label: { en: "t/yr of hard carbon", es: "t/año de hard carbon" } },
        { value: 71.24, decimals: 2, suffix: " M€", label: { en: "plant investment (±30%)", es: "inversión en la planta (±30 %)" } },
        { value: 13.59, decimals: 2, suffix: PCT, label: { en: "real project IRR", es: "TIR real del proyecto" } },
      ],
      metricsNote: {
        en: "Realistic case of the final report (basic engineering, Dec 2026), in constant 2026 euros: study figures, not a plant in operation.",
        es: "Caso realista de la memoria final (ingeniería básica, dic 2026), en euros constantes de 2026: cifras de estudio, no de una planta en marcha.",
      },
      stack: [{ label: "Astro" }, { label: "Svelte" }, { label: "three.js" }, { label: "d3" }, { label: "GSAP" }, { label: "Playwright" }],
      repo: { url: "https://github.com/carloslopezparga/oleacarb-project", public: true },
      site: { url: "https://oleacarb.vercel.app", label: { en: "Live site", es: "Web" } },
      // The film lives on the project's own site; only its poster is in this repo.
      showcase: {
        kind: "film",
        src: "https://oleacarb.vercel.app/video/oleacarb-720.mp4",
        page: "https://oleacarb.vercel.app/video",
        duration: "1:53",
        text: {
          en: "Presentation film: from the olive pit to the sodium-ion anode. Synthetic voice-over (ElevenLabs), with Spanish subtitles in the picture.",
          es: "Vídeo de presentación: del hueso de aceituna al ánodo de sodio. Locución sintética (ElevenLabs), con subtítulos en español en la imagen.",
        },
      },
    },
    {
      id: "job-hunt-copilot",
      domain: "automation",
      // Shown as «Shortlist»; the id and the repository keep the old name.
      name: { en: "Shortlist", es: "Shortlist" },
      kicker: { en: "Python CLI · Telegram bot", es: "CLI en Python · bot de Telegram" },
      oneLiner: { en: "Finds, scores and prepares applications", es: "Busca, puntúa y prepara candidaturas" },
      status: "building",
      problem: {
        en: "Finding relevant roles across dozens of company job boards and preparing tailored material for each one is slow, repetitive work.",
        es: "Encontrar ofertas relevantes en decenas de tableros de empleo y preparar material adaptado para cada una es un trabajo lento y repetitivo.",
      },
      built: {
        en: "A CLI and Telegram bot that read the public Greenhouse, Lever and Ashby job-board APIs, score every posting 0–100 against a profile file with a one-line reason, track the pipeline in SQLite and draft a tailored CV, cover letter and LinkedIn note from your own facts only. It never applies for you. Lint and tests run in CI on Python 3.12 and 3.13.",
        es: "Una CLI y un bot de Telegram que leen las APIs públicas de Greenhouse, Lever y Ashby, puntúan cada oferta de 0 a 100 frente a un archivo de perfil con una línea de motivo, siguen las candidaturas en SQLite y preparan CV, carta y nota de LinkedIn adaptados solo con tus propios datos. Nunca se postula por ti. Lint y tests en CI con Python 3.12 y 3.13.",
      },
      metrics: [{ value: 6400, suffix: "+", label: { en: "postings", es: "ofertas" } }],
      stack: ["python", { label: "REST APIs" }, { label: "SQLite" }, { label: "pytest" }, { label: "CI" }, { label: "Telegram" }, "claude-code"],
      repo: { url: "https://github.com/carloslopezparga/job-hunt-copilot", public: true },
      demo: { kind: "terminal", file: "content/demos/job-hunt-copilot.txt" },
    },
    {
      id: "handover-demo",
      domain: "ops",
      name: { en: "Property handover", es: "Handover de viviendas" },
      kicker: { en: "Operations tool · fictional data", es: "Herramienta de operaciones · datos ficticios" },
      oneLiner: { en: "Blocks incomplete records and hands each property to renovations on signing", es: "Bloquea las fichas incompletas y traspasa la vivienda a reformas al firmar" },
      status: "prototype",
      problem: {
        en: "When a signed property passes from the supply team to renovations with data missing, someone has to chase it by hand.",
        es: "Cuando una vivienda firmada pasa de Supply a Reformas con datos que faltan, alguien tiene que perseguirlos a mano.",
      },
      built: {
        en: "A single property record with required fields at every stage, from lead to signing. It won't advance or sign while a field is missing and lists exactly which; signing creates the handover to Renovations, who accept it or send it back with a reason. A metrics page counts first-time-complete handovers and returns. No backend: the demo data lives in the browser.",
        es: "Una ficha única de vivienda con campos obligatorios en cada etapa, del lead a la firma. No deja avanzar ni firmar mientras falte un dato y dice exactamente cuál; al firmar crea el traspaso a Reformas, que lo acepta o lo devuelve con un motivo. Un panel de métricas cuenta los traspasos completos a la primera y las devoluciones. Sin backend: los datos de la demo viven en el navegador.",
      },
      stack: ["nextjs", { label: "TypeScript" }, { label: "Tailwind CSS" }, "operations"],
      repo: { url: "https://github.com/carloslopezparga/handover-demo", public: true },
      site: { url: "https://handover-demo.vercel.app", label: { en: "Demo", es: "Demo" } },
      showcase: {
        kind: "stages",
        steps: [
          { en: "Lead", es: "Lead" },
          { en: "Qualification", es: "Cualificación" },
          { en: "Visit", es: "Visita" },
          { en: "Offer", es: "Oferta" },
          { en: "Signing", es: "Firma" },
        ],
        to: { en: "Renovations", es: "Reformas" },
      },
    },
    {
      id: "cooling-agent",
      domain: "data",
      name: { en: "CoolEvolve", es: "CoolEvolve" },
      kicker: { en: "Final-year project · phase F0", es: "TFG · fase F0" },
      oneLiner: { en: "An LLM that evolves readable cooling controllers", es: "Un LLM que evoluciona controladores de refrigeración legibles" },
      status: "rnd",
      problem: {
        en: "Good cooling control policies for data centres are hard to design by hand and slow to iterate on.",
        es: "Las buenas políticas de control de refrigeración de centros de datos son difíciles de diseñar a mano y lentas de iterar.",
      },
      built: {
        en: "So far, the project document (problem, loop, metrics, risks and sources) and its site. Planned for phase F1: the evolutionary engine, where an LLM proposes controllers as Python code, Sinergym + EnergyPlus simulate them, an evaluator scores them and the best survive.",
        es: "Por ahora, el documento del proyecto (problema, bucle, métricas, riesgos y fuentes) y su web. Previsto para la fase F1: el motor evolutivo, en el que un LLM propone controladores en Python, Sinergym + EnergyPlus los simulan, un evaluador los puntúa y sobreviven los mejores.",
      },
      next: "TODO: resultados reales del simulador",
      caveat: { en: "No results yet: the animation is illustrative.", es: "Aún no hay resultados: la animación es ilustrativa." },
      stack: ["python", "llm-apis", { label: "Sinergym" }, { label: "EnergyPlus" }],
      repo: { url: "https://github.com/carloslopezparga/coolevolve", public: true },
      demo: { kind: "cooling", illustrative: true },
    },
    {
      id: "mail-autopilot",
      domain: "ai",
      name: { en: "Email on autopilot", es: "Correo en piloto automático" },
      kicker: { en: "Personal automation", es: "Automatización personal" },
      oneLiner: { en: "n8n + Claude daily digest", es: "Resumen diario con n8n + Claude" },
      status: "building",
      problem: {
        en: "Checking email and hunting for internships every day eats hours that should go into building things.",
        es: "Revisar el correo y buscar prácticas a diario se come horas que deberían ir a construir cosas.",
      },
      built: {
        en: "An n8n + Claude workflow that writes a daily AI summary of my email and delivers it to my inbox.",
        es: "Un flujo de n8n + Claude que redacta un resumen diario de mi correo con IA y me lo entrega en la bandeja.",
      },
      next: {
        en: "In progress: a daily internship search with Telegram alerts, plus a CV and cover letter tailored to each posting.",
        es: "En construcción: búsqueda diaria de prácticas con avisos por Telegram y CV + carta adaptados a cada oferta.",
      },
      stack: ["n8n", "llm-apis", "automation"],
      demo: { kind: "mail-flow" },
      screenshot: "n8n-flow",
    },
    {
      id: "portfolio",
      domain: "software",
      name: { en: "This site and its agent", es: "Esta web y su agente" },
      kicker: { en: "Next.js · Anthropic SDK", es: "Next.js · Anthropic SDK" },
      oneLiner: { en: "An agent that answers about my work and points at it on the page", es: "Un agente que responde sobre mi trabajo y lo señala en la página" },
      status: "building",
      problem: {
        en: "A CV can't answer questions, and a recruiter rarely has time to dig through repositories.",
        es: "Un CV no responde preguntas, y quien recluta rara vez tiene tiempo de bucear en repositorios.",
      },
      built: {
        en: "A bilingual (EN/ES) site in Next.js and TypeScript with a three.js point cloud, and an agent on the Anthropic SDK that answers from this profile, downloads the CV and scrolls to or highlights things on the page through a closed list of UI tools, with per-IP and daily limits.",
        es: "Una web bilingüe (EN/ES) en Next.js y TypeScript con una nube de puntos en three.js, y un agente con el SDK de Anthropic que responde a partir de este perfil, descarga el CV y lleva a cada cosa de la página o la resalta con una lista cerrada de herramientas, con límites por IP y por día.",
      },
      stack: ["nextjs", { label: "TypeScript" }, { label: "three.js" }, "llm-apis", "claude-code"],
      repo: { url: "https://github.com/carloslopezparga/portfolio", public: true },
      showcase: { kind: "prompt", question: { en: "Which projects use Python?", es: "¿Qué proyectos usan Python?" }, tools: ["highlight", "open_project"] },
    },
    {
      id: "cs50-ai",
      domain: "ai",
      name: { en: "AI projects (CS50)", es: "Proyectos de IA (CS50)" },
      kicker: { en: "HarvardX course", es: "Curso de HarvardX" },
      oneLiner: { en: "HarvardX · CS50's Introduction to AI with Python", es: "HarvardX · CS50's Introduction to AI with Python" },
      status: "done",
      date: "2026-10",
      problem: {
        en: "Learning AI by building it: the projects of HarvardX's CS50's Introduction to AI with Python.",
        es: "Aprender IA construyéndola: los proyectos de CS50's Introduction to AI with Python, de HarvardX.",
      },
      built: {
        en: "A CNN that classifies traffic signs (GTSRB), a Q-learning Nim agent, a k-NN classifier, Bayesian networks, minimax and BFS search, and an analysis of BERT's attention patterns.",
        es: "Una CNN que clasifica señales de tráfico (GTSRB), un agente de Nim con Q-learning, un clasificador k-NN, redes bayesianas, búsqueda minimax y BFS, y un análisis de los patrones de atención de BERT.",
      },
      stack: ["python", { label: "TensorFlow/Keras" }, { label: "OpenCV" }, { label: "scikit-learn" }, { label: "NLTK" }, { label: "Transformers" }],
    },
  ],

  // Skills graph: the twelve key skills (weights 3 and 2). weight = importance (1–3); usedIn {id, w} = line thickness.
  // (Cursor is not one of them: it is a chip on PropHero's card and one of `alsoKnows`.)
  stack: [
    { id: "llm-apis", label: { en: "LLM APIs", es: "APIs de LLMs" }, domain: "ai", weight: 3, usedIn: ["mail-autopilot", "cooling-agent", "this-site"] },
    { id: "claude-code", label: { en: "Claude Code", es: "Claude Code" }, domain: "ai", weight: 3, usedIn: ["prophero", "job-hunt-copilot", "this-site"] },
    { id: "automation", label: { en: "Process automation", es: "Automatización de procesos" }, domain: "automation", weight: 3, usedIn: ["prophero", "mail-autopilot", "job-hunt-copilot"] },
    { id: "n8n", label: { en: "n8n", es: "n8n" }, domain: "automation", weight: 2, usedIn: ["mail-autopilot"] },
    { id: "excel-vba", label: { en: "Excel/VBA", es: "Excel/VBA" }, domain: "automation", weight: 2, usedIn: ["classy-night-society"] },
    { id: "python", label: { en: "Python", es: "Python" }, domain: "data", weight: 3, usedIn: ["job-hunt-copilot", "cooling-agent", "cs50-ai", "cs50"] },
    { id: "stats", label: { en: "Statistics & regression", es: "Estadística y regresión" }, domain: "data", weight: 2, usedIn: ["giti"] },
    { id: "sql", label: { en: "SQL", es: "SQL" }, domain: "data", weight: 2, usedIn: ["cs50"] },
    { id: "nextjs", label: { en: "Next.js", es: "Next.js" }, domain: "software", weight: 2, usedIn: ["prophero", "this-site"] },
    { id: "supabase", label: { en: "Supabase", es: "Supabase" }, domain: "software", weight: 2, usedIn: ["prophero"] },
    { id: "operations", label: { en: "Operations", es: "Operaciones" }, domain: "ops", weight: 3, usedIn: ["grupo-lalala", "classy-night-society"] },
    { id: "sales", label: { en: "Sales", es: "Ventas" }, domain: "ops", weight: 2, usedIn: ["grupo-lalala", "induforum"] },
  ],

  // The rest of the CV's «Skills» lines (plus TypeScript, this site's language): not nodes of the graph, but the agent knows them.
  alsoKnows: [
    { label: "Cursor", usedIn: ["prophero"] },
    { label: "C", usedIn: ["giti"] },
    { label: "MATLAB", usedIn: ["giti"] },
    { label: "LaTeX" },
    { label: "TypeScript", usedIn: ["this-site"] },
    { label: "pandas", usedIn: ["cs50-ai"] },
    { label: "NumPy", usedIn: ["cs50-ai"] },
    { label: "scikit-learn", usedIn: ["cs50-ai"] },
    { label: "TensorFlow/Keras", usedIn: ["cs50-ai"] },
    { label: "OpenCV", usedIn: ["cs50-ai"] },
    { label: "NLTK", usedIn: ["cs50-ai"] },
    { label: "Transformers", usedIn: ["cs50-ai"] },
    { label: "Playwright" },
    { label: "pytest", usedIn: ["job-hunt-copilot"] },
    { label: "Git/GitHub", usedIn: ["job-hunt-copilot"] },
    { label: "REST APIs", usedIn: ["job-hunt-copilot"] },
    { label: "CI", usedIn: ["job-hunt-copilot"] },
  ],

  languages: quien.languages,

  // Volunteering only (the ETSII Mentor Programme is a line in the ETSII card).
  volunteering: voluntariado.map((x) => ({ accent: "blue", ...x, ...(ACCENTS[x.id] ? { accent: ACCENTS[x.id] } : {}) })),

  offTheClock: [
    { id: "drums", label: { en: "Drums", es: "Batería" } },
    { id: "dj", label: { en: "DJ (DJ CHARLY)", es: "DJ (DJ CHARLY)" } },
    { id: "golf", label: { en: "Golf · handicap 18.5", es: "Golf · hándicap 18,5" } },
    { id: "sailing", label: { en: "Sailing", es: "Vela" } },
  ],

  // Photos and videos live in public/media/<section>/<folder>/ and are found
  // automatically (see public/media/README.md). Here only what a file can't
  // say by itself: captions by file name, and videos hosted elsewhere.
  // Folders: experience/{prophero, grupo-lalala, induforum, classy-night-society},
  // education/{etsii, retamar, cs50}, projects/{motionforge, quant-vol-stack, oleacarb,
  // job-hunt-copilot, handover-demo, cooling-agent, mail-autopilot, portfolio, cs50-ai},
  // volunteering/{dana, food-bank, orphanage}.
  // Example:
  //   "experience/prophero": {
  //     captions: { "01-first-day.jpg": { en: "First day", es: "Primer día" } },
  //     external: [{ kind: "youtube", id: "dQw4w9WgXcQ", caption: { en: "Demo", es: "Demo" } }],
  //   },
  media: {},
};

/** Display names for every node a skill can point to. */
export const refLabels: Record<RefId, { en: string; es: string }> = {
  motionforge: { en: "MotionForge", es: "MotionForge" },
  "quant-vol-stack": { en: "Quant Vol Stack", es: "Quant Vol Stack" },
  oleacarb: { en: "OleaCarb", es: "OleaCarb" },
  "handover-demo": { en: "Property handover", es: "Handover de viviendas" },
  portfolio: { en: "This site and its agent", es: "Esta web y su agente" },
  "job-hunt-copilot": { en: "Shortlist", es: "Shortlist" },
  "mail-autopilot": { en: "Email on autopilot", es: "Correo en piloto automático" },
  "cooling-agent": { en: "CoolEvolve", es: "CoolEvolve" },
  prophero: { en: "PropHero", es: "PropHero" },
  "grupo-lalala": { en: "Grupo Lalala", es: "Grupo Lalala" },
  "classy-night-society": { en: "Classy Night Society", es: "Classy Night Society" },
  induforum: { en: "Induforum 2027", es: "Induforum 2027" },
  giti: { en: "GITI degree", es: "Grado GITI" },
  cs50: { en: "CS50 (HarvardX)", es: "CS50 (HarvardX)" },
  "cs50-ai": { en: "AI projects (CS50)", es: "Proyectos de IA (CS50)" },
  "this-site": { en: "This website", es: "Esta web" },
};

/**
 * Colour of each big node: organisations use their brand (by logo name),
 * projects and this site use their skill domain.
 */
export const refTone: Record<RefId, { domain: DomainId } | { brand: Brand }> = (() => {
  const org = (brand: Brand) => ({ brand });
  const xp = (id: string) => org(profile.experience.find((e) => e.id === id)!.brand);
  return {
    motionforge: { domain: "software" },
    "quant-vol-stack": { domain: "data" },
    oleacarb: { domain: "ops" },
    "handover-demo": { domain: "ops" },
    portfolio: { domain: "software" },
    "job-hunt-copilot": { domain: "automation" },
    "mail-autopilot": { domain: "ai" },
    "cooling-agent": { domain: "data" },
    "cs50-ai": { domain: "ai" },
    "this-site": { domain: "software" },
    prophero: xp("prophero"),
    "grupo-lalala": xp("grupo-lalala"),
    induforum: xp("induforum"),
    "classy-night-society": xp("classy-night-society"),
    giti: org(profile.education[0].brand),
    cs50: org(profile.courses[0].brand),
  };
})();

export const sectionLabels: Record<SectionId, { en: string; es: string }> = {
  top: { en: "Home", es: "Inicio" },
  now: { en: "Right now", es: "Ahora mismo" },
  experience: { en: "Experience", es: "Experiencia" },
  education: { en: "Education", es: "Formación" },
  projects: { en: "Projects", es: "Proyectos" },
  skills: { en: "Skills", es: "Skills" },
  volunteering: { en: "Volunteering", es: "Voluntariado" },
  contact: { en: "Contact", es: "Contacto" },
};

/** Sections in page order (their number is shown in each header). */
export const SECTIONS: SectionId[] = ["top", "now", "experience", "education", "projects", "skills", "volunteering", "contact"];


/**
 * Whitelist for the agent's UI tools. Anything not listed here is rejected
 * by /api/chat before it reaches the browser.
 */
export const registry = {
  sections: SECTIONS,
  projects: profile.projects.map((p) => p.id) as ProjectId[],
  /** Elements that carry data-target-id on the page. */
  targets: [
    ...profile.experience.map((e) => e.id),
    ...profile.education.map((e) => e.id),
    ...profile.education.flatMap((e) => (e.notes ?? []).map((n) => n.id)),
    ...profile.courses.map((c) => c.id),
    "erasmus",
    ...profile.projects.map((p) => p.id),
    ...profile.stack.map((s) => s.id),
    ...profile.languages.map((l) => `lang-${l.id}`),
    "this-site",
    ...profile.volunteering.map((l) => l.id),
  ],
};

/** Human label for any registry target (used in the agent console's action lines). */
export function targetLabel(id: string, lang: Locale): string {
  const p = profile.projects.find((x) => x.id === id);
  if (p) return p.name[lang];
  const e = profile.experience.find((x) => x.id === id);
  if (e) return e.company;
  const ed = profile.education.find((x) => x.id === id);
  if (ed) return ed.short;
  const c = profile.courses.find((x) => x.id === id);
  if (c) return c.name;
  const note = profile.education.flatMap((x) => x.notes ?? []).find((x) => x.id === id);
  if (note) return note.label[lang];
  const l = profile.volunteering.find((x) => x.id === id);
  if (l) return l.title[lang];
  const s = profile.stack.find((x) => x.id === id);
  if (s) return s.label[lang];
  const lg = profile.languages.find((x) => `lang-${x.id}` === id);
  if (lg) return lg.name[lang];
  if (id in refLabels) return refLabels[id as RefId][lang];
  if (id === "erasmus") return "Erasmus";
  const d = profile.domains.find((x) => x.id === id);
  if (d) return d.label[lang];
  return id;
}

/** Skill domain of a target, when it has one (colours the console's action line). */
export function targetDomain(id: string): DomainId | null {
  const p = profile.projects.find((x) => x.id === id);
  if (p) return p.domain;
  const s = profile.stack.find((x) => x.id === id);
  if (s) return s.domain;
  const t = refTone[id as RefId];
  if (t && "domain" in t) return t.domain;
  if (profile.domains.some((d) => d.id === id)) return id as DomainId;
  return null;
}
