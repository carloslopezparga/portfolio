import { type Work, work } from "./projects";
import type { L, StackRef } from "./types";

/** Una prueba: un proyecto y por qué cuenta para este puesto. */
export interface Proof {
  work: Work;
  /** Cuál de las cifras de su ficha encabeza la prueba. Sin ella, encabeza su estado. */
  figure?: number;
  /** Cuál de sus capturas sale. Sin ella, su portada. */
  shot?: string;
  text: L;
}

/**
 * Una página para cada tipo de puesto: /es/v2/para/<slug> y /v2/for/<slug>. Sirve para mandar, con cada candidatura, el enlace
 * que va al grano. No dice nada que no esté ya en una ficha o en el perfil: elige y ordena.
 */
export interface Role {
  id: string;
  /** Lo que va en la dirección. No se cambia después: puede estar en un correo. */
  slug: L;
  name: L;
  /** En la lista de la portada */
  line: L;
  /** Bajo el título, en su página */
  lead: L;
  /** Con qué nombres se anuncia este puesto en una oferta: quien selecciona busca el suyo */
  jobs: L;
  /** La figura que la abre: una parada de components/v2/world/stations.ts, y qué representa */
  stop: string;
  figure: L;
  proof: Proof[];
  /** Qué más lo respalda: trabajos y estudios. `at`: a qué sección o proyecto lleva */
  back: { text: L; at?: string }[];
  stack: StackRef[];
  /** Las notas (content/notes.ts) que le interesan a quien contrata para esto */
  read?: string[];
  more: Work[];
}

const w = (id: string): Work => {
  const x = work(id);
  if (!x) throw new Error(`content/roles.ts: no hay ningún proyecto «${id}»`);
  return x;
};

export const roles: Role[] = [
  {
    id: "product",
    slug: { es: "producto-y-automatizacion", en: "product-and-automation" },
    name: { es: "Producto y automatización", en: "Product and automation" },
    line: { es: "Herramientas hechas con quien las va a usar.", en: "Tools built with the people who will use them." },
    lead: { es: "Aprendo cómo trabaja un equipo, escribo con él lo que hace falta y construyo la herramienta.", en: "I learn how a team works, write down with them what is needed and build the tool." },
    jobs: { es: "Forward Deployed Engineer, Product Builder, Technical Product Manager", en: "Forward Deployed Engineer, Product Builder, Technical Product Manager" },
    stop: "automatizo",
    figure: { es: "Entra trabajo suelto, la red lo lee y salen lotes iguales.", en: "Loose work goes in, the network reads it and even batches come out." },
    proof: [
      {
        work: w("weekly-report"),
        text: { es: "El estado de todos los proyectos, redactado con las notas del equipo, revisado por una persona y enviado cada lunes. Antes se montaba a mano.", en: "The status of every project, drafted from the team's notes, reviewed by a person and sent every Monday. It used to be put together by hand." },
      },
      {
        work: w("payout-system"),
        figure: 0,
        text: { es: "Lo que cobra cada artista, cada sala y cada persona del staff, calculado según su acuerdo. En Excel, porque bastaba con Excel.", en: "What every artist, venue and staff member is paid, worked out from their own deal. In Excel, because Excel was enough." },
      },
      {
        work: w("launch-readiness"),
        text: { es: "Reúne lo que sabe cada equipo y dice qué le falta a cada proyecto para salir al mercado, y si va a llegar a su fecha.", en: "It gathers what each team knows and says what every project still needs before launch, and whether it will make its date." },
      },
    ],
    back: [
      { text: { es: "En PropHero entré tras presentar un business case de producto. Escribo los requisitos con quien hace el trabajo y ajusto la herramienta con sus comentarios.", en: "I was hired at PropHero after presenting a product business case. I write the requirements with the people who do the work, and adjust the tool with their comments." }, at: "prophero" },
      { text: { es: "Conozco el otro lado: en Grupo Lalala llevo ventas y operaciones, con unos 400 eventos al año.", en: "I know the other side: at Grupo Lalala I lead sales and operations, with around 400 events a year." }, at: "lalala" },
      { text: { es: "En la ETSII-UPM estudio, entre otras cosas, Sistemas de Producción, Estadística e Ingeniería de Control.", en: "At ETSII-UPM I study, among other things, Production Systems, Statistics and Control Engineering." }, at: "education" },
    ],
    stack: ["claude-code", "supabase", { label: "Airtable" }, "nextjs", "excel-vba", "n8n", "python"],
    read: ["monday", "agent"],
    more: [w("handover-demo"), w("partner-pipeline"), w("contract-revenue"), w("revenue-dashboard"), w("job-hunt-copilot")],
  },
  {
    id: "ai",
    slug: { es: "ia-aplicada", en: "applied-ai" },
    name: { es: "IA aplicada", en: "Applied AI" },
    line: { es: "Modelos de lenguaje que ahorran trabajo, con una persona al mando.", en: "Language models that save work, with a person in charge." },
    lead: { es: "Uso la IA donde ahorra trabajo de verdad y le pongo límites: sus cifras se comprueban y una persona decide qué sale.", en: "I use AI where it really saves work, and I set it limits: its figures are checked and a person decides what goes out." },
    jobs: { es: "Applied AI Engineer, AI Agent Developer", en: "Applied AI Engineer, AI Agent Developer" },
    stop: "cs50-ai",
    figure: w("cs50-ai").figure,
    proof: [
      {
        work: w("weekly-report"),
        text: { es: "Un modelo de lenguaje lee las notas de cada proyecto y redacta el informe. Si falla, sale la nota original: el correo no depende de la IA.", en: "A language model reads each project's notes and drafts the report. If it fails, the original note goes out: the email does not depend on AI." },
      },
      {
        work: w("leadership-brief"),
        text: { es: "Unas reglas que se pueden discutir eligen lo importante y la IA lo redacta. Cada cifra y cada fecha se comprueban contra la hoja.", en: "Rules anyone can argue with pick what matters, and AI writes it up. Every figure and every date is checked against the sheet." },
      },
      {
        work: w("job-hunt-copilot"),
        figure: 0,
        shot: "lista",
        text: { es: "Puntúa ofertas y prepara el CV y la carta. Si la IA añade un número o un nombre que no estaba en el perfil, su versión se descarta.", en: "It scores postings and prepares the CV and the letter. If the AI adds a number or a name that was not in the profile, its version is thrown away." },
      },
    ],
    back: [
      { text: { es: "CS50 AI, de HarvardX: búsqueda, probabilidad, redes neuronales y lenguaje.", en: "CS50 AI, by HarvardX: search, probability, neural networks and language." }, at: "cs50-ai" },
      { text: { es: "Matrícula de Honor en Estadística.", en: "Matrícula de Honor, the top distinction, in Statistics." }, at: "education" },
      { text: { es: "Esta web tiene su propio agente, con una lista cerrada de acciones y límites por persona y por día.", en: "This site has its own agent, with a closed list of actions and limits per person and per day." }, at: "portfolio" },
    ],
    stack: ["llm-apis", "claude-code", "python", { label: "TensorFlow/Keras" }, { label: "scikit-learn" }, { label: "Transformers" }, "n8n"],
    read: ["agent", "monday", "guard"],
    more: [w("cooling-agent"), w("portfolio"), w("cs50-ai"), w("mail-autopilot"), w("office-3d")],
  },
  {
    id: "data",
    slug: { es: "datos-y-mercados", en: "data-and-markets" },
    name: { es: "Datos y mercados", en: "Data and markets" },
    line: { es: "Modelos que intento tumbar antes de creérmelos.", en: "Models I try to break before I believe them." },
    lead: { es: "Mido, predigo y publico también lo que no sale.", en: "I measure, I forecast, and I publish what does not work too." },
    jobs: { es: "Quant Research, Quant Trading, Data Science", en: "Quant Research, Quant Trading, Data Science" },
    stop: "quant-vol-stack",
    figure: w("quant-vol-stack").figure,
    proof: [
      {
        work: w("quant-vol-stack"),
        figure: 0,
        shot: "nucleo",
        text: { es: "Volatilidad y una t de Student para poner precio a mercados de 5 y 15 minutos. Una ventaja del 10,2\u00a0% se quedó en 0,0\u00a0% al congelar las reglas y probarla en 10.752 mercados nuevos. Está publicado tal cual.", en: "Volatility and a Student-t to price 5- and 15-minute markets. A 10.2% edge became 0.0% once I froze the rules and tried it on 10,752 new markets. It is published as is." },
      },
      {
        work: w("oleacarb"),
        figure: 2,
        shot: "simulador",
        text: { es: "El modelo económico de una planta industrial, con Monte Carlo para las dudas. Reproduce los 11 casos de la memoria con una tolerancia de una millonésima.", en: "The economic model of an industrial plant, with Monte Carlo for the doubts. It reproduces the report's 11 test cases to within one part in a million." },
      },
      {
        work: w("revenue-dashboard"),
        text: { es: "Dos hojas que cuentan lo mismo de distinta manera, cruzadas factura a factura. Cada diferencia sale como un aviso.", en: "Two sheets that tell the same story differently, matched invoice by invoice. Every difference shows up as an alert." },
      },
    ],
    back: [
      { text: { es: "Matrícula de Honor en Estadística y en Diseño de Experimentos y Regresión.", en: "Matrícula de Honor, the top distinction, in Statistics and in Design of Experiments and Regression." }, at: "education" },
      { text: { es: "CS50 de HarvardX: programación e IA con Python.", en: "CS50 by HarvardX: programming and AI with Python." }, at: "education" },
    ],
    stack: ["python", "stats", { label: "HAR" }, { label: "pytest" }, "sql", { label: "Excel" }],
    read: ["edge"],
    more: [w("odds-arbitrage"), w("contract-revenue"), w("cs50-ai"), w("job-hunt-copilot"), w("cooling-agent")],
  },
  {
    id: "business",
    slug: { es: "negocio", en: "business" },
    name: { es: "Negocio y consultoría", en: "Business and consulting" },
    line: { es: "De un problema sin forma a una decisión con números.", en: "From a shapeless problem to a decision with numbers." },
    lead: { es: "Hablo con quien tiene el problema, le pongo números y dejo algo que se pueda decidir.", en: "I talk to whoever has the problem, put numbers on it and leave something that can be decided." },
    jobs: { es: "Business Analyst, estrategia, consultoría", en: "Business Analyst, strategy, consulting" },
    stop: "contract-revenue",
    figure: w("contract-revenue").figure,
    proof: [
      {
        work: w("oleacarb"),
        figure: 1,
        shot: "balances",
        text: { es: "Una planta industrial contada como una inversión: cuánto cuesta, cuándo se recupera y qué tendría que pasar para que no saliera a cuenta.", en: "An industrial plant told as an investment: what it costs, when it pays back and what would have to happen for it not to." },
      },
      {
        work: w("leadership-brief"),
        text: { es: "Lo que necesita saber quien dirige: qué ha cambiado, qué urge y cuánto hay en juego. El borrador se prepara solo y una persona decide si sale.", en: "What leadership needs to know: what has changed, what is urgent and how much is at stake. The draft prepares itself and a person decides whether it goes out." },
      },
      {
        work: w("contract-revenue"),
        text: { es: "Lo que corresponde a cada venta según su contrato, al lado de lo que dicen las demás fuentes. La diferencia queda a la vista y explicada.", en: "What each sale is worth under its contract, next to what the other sources say. The difference is there to see, and explained." },
      },
    ],
    back: [
      { text: { es: "Entré en PropHero tras presentar un business case de producto.", en: "I was hired at PropHero after presenting a product business case." }, at: "prophero" },
      { text: { es: "En Grupo Lalala llevo las ventas y negocio con patrocinadores y marcas.", en: "At Grupo Lalala I lead sales and negotiate with sponsors and brands." }, at: "lalala" },
      { text: { es: "En Induforum llevo las carteras de IA, Tecnología y Logística de una feria con más de 50 empresas al año.", en: "At Induforum I own the AI, Technology and Logistics portfolios of a careers fair with more than 50 employers a year." }, at: "induforum" },
      { text: { es: "Dirigí el equipo de ocho que diseñó OleaCarb, una planta con 71,24\u00a0M€ de inversión.", en: "I led the team of eight that designed OleaCarb, a plant with an investment of €71.24M." }, at: "oleacarb" },
      { text: { es: "En Classy Night Society rediseñé las comisiones del equipo comercial para premiar el margen, no el volumen.", en: "At Classy Night Society I redesigned the sales commissions to reward margin, not volume." }, at: "classy" },
    ],
    stack: ["operations", "sales", "excel-vba", { label: "Airtable" }, "python"],
    read: ["monday"],
    more: [w("partner-pipeline"), w("revenue-dashboard"), w("payout-system"), w("launch-readiness")],
  },
  {
    id: "engineering",
    slug: { es: "ingenieria", en: "engineering" },
    name: { es: "Ingeniería industrial", en: "Industrial engineering" },
    line: { es: "Del plano al coste, y del modelo a la planta.", en: "From drawing to cost, and from model to plant." },
    lead: { es: "Estudio en la ETSII-UPM y llevo lo que estudio a algo que se pueda comprobar.", en: "I study at ETSII-UPM and turn what I study into something that can be checked." },
    jobs: { es: "Ingeniería de procesos, energía, fabricación", en: "Process engineering, energy, manufacturing" },
    stop: "machined-part",
    figure: w("machined-part").figure,
    proof: [
      {
        work: w("oleacarb"),
        figure: 0,
        shot: "planta",
        text: { es: "Una planta que convierte hueso de aceituna en material para baterías de sodio. Dirigí el proyecto, con un equipo de ocho. La web, con su simulador, está en mi GitHub.", en: "A plant that turns olive pits into material for sodium batteries. I led the project, with a team of eight. The website, with its simulator, is on my GitHub." },
      },
      {
        work: w("machined-part"),
        figure: 1,
        text: { es: "El proceso completo para fabricar una pieza de acero 316L: cuatro fases, con sus planos, sus tiempos y su coste.", en: "The full process to make a part in 316L steel: four stages, with their drawings, times and costs." },
      },
      {
        work: w("cooling-agent"),
        shot: "arquitectura",
        text: { es: "Mi Trabajo de Fin de Grado: un agente que escribe y mejora el control de la refrigeración de un centro de datos. Está en investigación y aún no tiene resultados.", en: "My final-year project: an agent that writes and improves the cooling control of a data centre. It is at the research stage and has no results yet." },
      },
    ],
    back: [
      { text: { es: "Grado en Ingeniería en Tecnologías Industriales en la ETSII-UPM, de 2023 a 2028.", en: "B.Sc. in Industrial Engineering at ETSII-UPM, 2023 to 2028." }, at: "education" },
      { text: { es: "Intercambio en la École des Ponts ParisTech, de septiembre a diciembre de 2027.", en: "Exchange at École des Ponts ParisTech, September to December 2027." }, at: "education" },
      { text: { es: "Entre las asignaturas, Ingeniería de Control, Dinámica de Sistemas y Sistemas de Producción.", en: "Courses include Control Engineering, System Dynamics and Production Systems." }, at: "education" },
    ],
    stack: ["python", { label: "Excel" }, { label: "CAD" }, { label: "Sinergym" }, { label: "EnergyPlus" }, { label: "three.js" }],
    more: [w("quant-vol-stack"), w("launch-readiness"), w("payout-system")],
  },
  {
    id: "web",
    slug: { es: "web-y-3d", en: "web-and-3d" },
    name: { es: "Web y 3D", en: "Web and 3D" },
    line: { es: "Webs que explican algo al moverse.", en: "Websites that explain something when they move." },
    lead: { es: "Diseño y programo webs en las que el movimiento cuenta algo, y que también funcionan en un móvil y con teclado.", en: "I design and build websites where motion has a point, and that also work on a phone and with a keyboard." },
    jobs: { es: "Frontend Engineer, Creative Developer", en: "Frontend Engineer, Creative Developer" },
    stop: "motionforge",
    figure: w("motionforge").figure,
    proof: [
      {
        work: w("motionforge"),
        figure: 0,
        shot: "portada",
        text: { es: "Una escena 3D se anima una vez, y de la misma línea de tiempo salen la web y el vídeo.", en: "A 3D scene is animated once, and the same timeline gives both the web page and the video." },
      },
      {
        work: w("oleacarb"),
        shot: "viaje",
        text: { es: "Una memoria de ingeniería convertida en una web que se recorre: el viaje de una tonelada, el diagrama vivo, la planta en 3D y un simulador.", en: "An engineering report turned into a site you can walk through: one tonne's journey, the live diagram, the plant in 3D and a simulator." },
      },
      {
        work: w("portfolio"),
        figure: 0,
        text: { es: "Esta web. Las bolas se reorganizan en una figura para cada proyecto, con un motor propio sobre three.js.", en: "This site. The beads rearrange into a figure for every project, with an engine of its own on top of three.js." },
      },
    ],
    back: [
      { text: { es: "Primero sale una foto y después el 3D. Si el equipo no llega, se queda la foto.", en: "A photo comes first and the 3D after it. If the device cannot keep up, the photo stays." }, at: "portfolio" },
      { text: { es: "Cada cambio se prueba en los motores de Chrome, Firefox y Safari, con teclado y con el movimiento reducido.", en: "Every change is tested on the Chrome, Firefox and Safari engines, with a keyboard and with reduced motion." }, at: "portfolio" },
    ],
    stack: ["nextjs", { label: "TypeScript" }, { label: "three.js" }, { label: "GSAP" }, { label: "Remotion" }, { label: "Svelte" }, { label: "Blender" }],
    read: ["stall"],
    more: [w("github-profile"), w("office-3d"), w("handover-demo")],
  },
];

export const roleBySlug = (lang: "en" | "es", slug: string) => roles.find((r) => r.slug[lang] === slug);
