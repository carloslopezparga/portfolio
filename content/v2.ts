/**
 * Textos propios de la v2: titulares, el método y botones. Los datos no van aquí: los de Carlos están en content/profile.ts y
 * los de cada proyecto, en su ficha de content/projects/.
 */
import { works } from "./projects";
import type { Experience, L, Metric, RefId } from "./types";

/** Los de PropHero que están en marcha: en producción, en validación o listos para activar. Un piloto no cuenta. */
const RUNNING = works.filter((w) => w.place === "prophero" && ["live", "review", "ready"].includes(w.state)).length;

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
    pause: { en: "Stop the animations", es: "Parar las animaciones" },
    resume: { en: "Play the animations", es: "Reanudar las animaciones" },
    other: { en: "Previous version", es: "Versión anterior" },
    more: { en: "More pages", es: "Más páginas" },
  },
  stops: {
    top: { en: "Home", es: "Inicio" },
    profile: { en: "Profile", es: "Perfil" },
    method: { en: "How I work", es: "Cómo trabajo" },
    experience: { en: "Experience", es: "Trayectoria" },
    projects: { en: "Projects", es: "Proyectos" },
    education: { en: "Education", es: "Formación" },
    skills: { en: "Tools", es: "Herramientas" },
    notes: { en: "Notes", es: "Notas" },
    volunteering: { en: "Volunteering", es: "Voluntariado" },
    contact: { en: "Contact", es: "Contacto" },
  },
  hero: {
    // \u2060: que «ETSII-UPM» no se parta en dos renglones
    who: { en: "I study Industrial Engineering at ETSII-\u2060UPM and work at PropHero as a Tech Operations Intern.", es: "Estudio Ingeniería Industrial en la ETSII-\u2060UPM y trabajo en PropHero como Tech Operations Intern." },
    now: { en: "Based in Madrid. Open to internships in 2027.", es: "Vivo en Madrid. Busco prácticas para 2027." },
    /** {n}: cuántos hay en content/projects */
    work: { en: "See the {n} projects", es: "Ver los {n} proyectos" },
    projects: { en: "See the projects", es: "Ver los proyectos" },
    facts: { en: "In figures", es: "En cifras" },
  },
  /** Quién es, justo debajo de la portada. Los datos (puesto, carrera, idiomas, herramientas) salen del perfil. */
  profile: {
    title: { en: "Profile", es: "Perfil" },
    lead: {
      en: "I have worked in operations since 2024 while studying engineering. What joins the two is the software I build: tools that take manual work off a team.",
      es: "Trabajo en operaciones desde 2024 y estudio ingeniería a la vez. Lo que une las dos cosas es el software que construyo: herramientas que le quitan trabajo manual a un equipo.",
    },
    now: { en: "Right now", es: "Ahora mismo" },
    work: { en: "Work", es: "Trabajo" },
    studies: { en: "Studies", es: "Estudios" },
    moreWork: { en: "What I do at PropHero", es: "Qué hago en PropHero" },
    moreStudies: { en: "What I study at ETSII", es: "Qué estudio en la ETSII" },
    lives: { en: "Based in", es: "Vivo en" },
    wants: { en: "Looking for", es: "Busco" },
    wantsText: { en: "Internships in 2027", es: "Prácticas para 2027" },
    uses: { en: "I work with", es: "Trabajo con" },
    /** ids de content/profile.ts */
    stack: ["llm-apis", "claude-code", "n8n", "excel-vba", "python", "sql", "nextjs", "supabase"],
    allTools: { en: "Where I have used each one", es: "Dónde he usado cada una" },
    off: { en: "Outside work", es: "Fuera del trabajo" },
    offText: { en: "Drums, DJing, golf and sailing", es: "Batería, DJ, golf y vela" },
  },
  /** Las cuatro cifras de la portada: salen del perfil (métricas de cada puesto y matrículas de honor). */
  facts: {
    payouts: { en: "in the payment cycle at Classy Night Society, with a system I built in Excel/VBA", es: "en el ciclo de pagos de Classy Night Society, con un sistema que hice en Excel/VBA" },
    tools: { en: "projects up and running at PropHero in my first two months", es: "proyectos en marcha en PropHero en mis dos primeros meses" },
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
          en: "Before and after, with the same yardstick. The payment cycle at Classy Night Society came out 80% shorter.",
          es: "Antes y después, con la misma vara. El ciclo de pagos de Classy Night Society quedó en un 80\u00a0% menos.",
        },
      },
    ],
  },
  experience: {
    title: { en: "Experience", es: "Experiencia" },
    intro: { en: "Operations first, then the technology that makes them run on their own.", es: "Primero las operaciones; después, la tecnología que hace que funcionen solas." },
    /** en la línea de años */
    today: { en: "today", es: "hoy" },
    away: { en: "École des Ponts", es: "École des Ponts" },
  },
  /**
   * Lo que la v2 cuenta de un puesto de otra manera que content/profile.ts, que también usa la v1 y por eso no se toca. El día en
   * que la v2 sea la portada, esto pasa al perfil. Lo de PropHero resume sus fichas de content/projects: a propósito en
   * genérico, sin nombres internos ni cifras de la empresa. Cuántos hay en marcha se cuenta solo, con el estado de cada ficha.
   */
  jobs: {
    prophero: {
      summary: {
        en: "I am the bridge between Operations and Technology at a proptech: I find the manual work in each workflow and turn it into internal tools, which I build with AI coding agents.",
        es: "Hago de puente entre Operaciones y Tecnología en una proptech: encuentro el trabajo manual de cada flujo y lo convierto en herramientas internas, que construyo con agentes de programación.",
      },
      bullets: [
        {
          en: "I am the bridge between Operations and Technology: I shadow whoever owns each workflow, write the requirements and build it with Claude Code on Vercel, Supabase and Airtable. Hired after presenting a product business case; 25 h a week alongside my degree.",
          es: "Soy el puente entre Operaciones y Tecnología: acompaño a quien lleva cada flujo, escribo los requisitos y lo construyo con Claude Code sobre Vercel, Supabase y Airtable. Entré tras presentar un business case de producto; 25 h a la semana junto con la carrera.",
        },
        {
          en: "In production: the weekly project report, which drafts itself from the team's notes, a tracker that shows what each launch still needs, and the renovation queue.",
          es: "En producción: el informe semanal de proyectos, que se redacta con las notas del equipo; un tracker que dice qué le falta a cada lanzamiento, y la cola de entrada en obra.",
        },
        {
          en: "Being validated: a revenue dashboard that matches the team's figures with Finance's, revenue by contract, the dates each client is given, a partner pipeline and a leadership brief.",
          es: "En validación: un cuadro que cruza las cifras del equipo con las de Finanzas, los ingresos según contrato, los plazos de cada cliente, la captación y un resumen para dirección.",
        },
      ],
      metrics: [{ value: RUNNING, label: { en: "projects up and running in two months", es: "proyectos en marcha en dos meses" } }],
    },
  } satisfies Record<string, Partial<Experience>>,
  /** El CV en una página: todo sale del perfil y de las fichas. Aquí, qué proyectos lleva y sus rótulos. */
  cv: {
    see: { en: "View CV", es: "Ver el CV" },
    home: { en: "Home", es: "Inicio" },
    pdf: { en: "Download the PDF", es: "Descargar el PDF (en inglés)" },
    print: { en: "Print or save this page", es: "Imprimir o guardar esta página" },
    works: ["motionforge", "quant-vol-stack", "odds-arbitrage", "oleacarb", "job-hunt-copilot", "cooling-agent"],
    projects: { en: "Selected projects", es: "Proyectos escogidos" },
    /** {n}: cuántos hay */
    all: { en: "See all {n}", es: "Ver los {n}" },
    courses: { en: "Courses", es: "Asignaturas" },
    /** lo que el CV en PDF cuenta de los estudios y la portada no */
    rank: { en: "UPM ranks first in Spain for Engineering and Technology (QS by Subject 2026).", es: "La UPM es la primera de España en Ingeniería y Tecnología (QS por materias, 2026)." },
    school: { en: "Selected by the Chemistry Department for the Chemistry Olympiad (2022), and elected class delegate.", es: "Seleccionado por el departamento de Química para la Olimpiada de Química (2022) y elegido delegado de clase." },
    tools: { en: "Tools", es: "Herramientas" },
    also: { en: "Other", es: "Otras" },
    off: { en: "Outside work", es: "Fuera del trabajo" },
  },
  /**
   * El dossier: un PDF con los proyectos que se elijan, una hoja A4 por cada uno. Las hojas salen de las fichas y del perfil; aquí
   * están sus rótulos y lo que se lee en la página que lo monta.
   */
  dossier: {
    title: { en: "Take the projects as a PDF", es: "Llévate los proyectos en un PDF" },
    lead: { en: "One sheet per project, to read later or pass on. Say what you are hiring for, or tick the ones you want.", es: "Una hoja por proyecto, para leerlos luego o pasárselos a otra persona. Di para qué puesto es, o marca los que te interesen." },
    /** al compartir el enlace */
    short: { en: "One sheet per project. You choose which.", es: "Una hoja por proyecto. Tú eliges cuáles." },
    /** en el pie, en el menú y como nombre del documento */
    name: { en: "PDF dossier", es: "Dossier en PDF" },
    /** desde las páginas por puesto y el CV */
    link: { en: "These projects in a PDF", es: "Estos proyectos, en un PDF" },
    ui: {
      what: { en: "What goes in it", es: "Qué lleva" },
      best: { en: "A selection", es: "Una selección" },
      own: { en: "Your own pick", es: "Los que tú marques" },
      list: { en: "Projects, in the order you tick them", es: "Proyectos, en el orden en que los marques" },
      who: { en: "Who it is for", es: "Para quién es" },
      whoFine: { en: "Optional. It goes on the cover and is not stored.", es: "Opcional. Sale en la portada y no se guarda." },
      save: { en: "Save as PDF", es: "Guardar en PDF" },
      how: { en: "The print dialog opens: choose “Save as PDF”.", es: "Se abre el diálogo de imprimir: elige «Guardar como PDF»." },
      share: { en: "Copy the link", es: "Copiar el enlace" },
      copied: { en: "Copied", es: "Copiado" },
      /** {n}: proyectos; {p}: páginas */
      count: { en: "{n} projects, {p} pages", es: "{n} proyectos, {p} páginas" },
      one: { en: "1 project, {p} pages", es: "1 proyecto, {p} páginas" },
      none: { en: "Tick at least one project.", es: "Marca al menos un proyecto." },
      preview: { en: "This is how it looks", es: "Así queda" },
      /** en la portada; {x}: lo que se escriba */
      to: { en: "Prepared for {x}", es: "Preparado para {x}" },
      cover: { en: "Cover", es: "Portada" },
    },
    record: { en: "Background", es: "Trayectoria" },
    tools: { en: "What I work with", es: "Con qué trabajo" },
  },
  /** Todas las piezas interactivas, juntas. Sus títulos y su orden, en content/pieces.ts. */
  lab: {
    title: { en: "Projects you can try", es: "Proyectos que se pueden probar" },
    lead: { en: "One demo for every project and every note. Move the controls and see what changes; if the data is made up, it says so.", es: "Una demo por cada proyecto y cada nota. Mueve los mandos y mira qué cambia; si los datos son inventados, lo dice." },
    /** en el pie y en el menú */
    name: { en: "Try the demos", es: "Demos para probar" },
    /** desde la galería y desde la pieza de la portada; {n}: cuántas hay */
    all: { en: "Try the {n} demos", es: "Probar las {n} demos" },
    ui: {
      pick: { en: "Pick one", es: "Elige una" },
      work: { en: "From the project", es: "Del proyecto" },
      note: { en: "From the note", es: "De la nota" },
      next: { en: "Next:", es: "La siguiente:" },
    },
  },
  /** La tarjeta: el contacto para guardarlo, un código que abre la página que se elija y diez tarjetas por hoja, para imprimir. */
  card: {
    title: { en: "My card", es: "Mi tarjeta" },
    lead: { en: "Save my contact, or point a camera at the code: it opens the page you choose.", es: "Guarda mi contacto, o apunta con la cámara al código: abre la página que elijas." },
    ui: {
      opens: { en: "What the code opens", es: "Qué abre el código" },
      home: { en: "Home", es: "Inicio" },
      cv: { en: "CV", es: "CV" },
      save: { en: "Save contact", es: "Guardar contacto" },
      share: { en: "Share", es: "Compartir" },
      copy: { en: "Copy the link", es: "Copiar el enlace" },
      copied: { en: "Copied", es: "Copiado" },
      print: { en: "Print ten cards", es: "Imprimir diez tarjetas" },
      how: { en: "Two A4 pages, printed on both sides. Each card is 85\u00a0×\u00a055 mm.", es: "Dos páginas A4, a doble cara. Cada tarjeta mide 85\u00a0×\u00a055 mm." },
      /** {x}: la dirección */
      code: { en: "QR code that opens {x}", es: "Código QR que abre {x}" },
      front: { en: "Front", es: "Anverso" },
      back: { en: "Back", es: "Reverso" },
    },
  },
  /** ¿Encajo en tu oferta? Lo que reconoce y de dónde sale cada prueba: content/fit.ts. */
  fit: {
    title: { en: "Do I fit your opening?", es: "¿Encajo en tu oferta?" },
    lead: { en: "Paste the posting and see what it asks for, where I have done it and what is missing.", es: "Pégala y lo ves: qué pide, dónde lo he hecho y qué me falta." },
    /** en la portada y en las páginas por puesto */
    link: { en: "Have a posting? Paste it and see where I fit", es: "¿Tienes una oferta? Pégala y mira en qué encajo" },
    how: { en: "How it reads", es: "Cómo la lee" },
    /** {n}: términos que reconoce; {m}: temas en los que los junta; {k}: de ellos, los que no están en la web */
    points: [
      {
        name: { en: "It looks for words, not intentions", es: "Busca palabras, no intenciones" },
        text: { en: "It knows {n} terms, in English and Spanish, and groups them into {m} topics. What it does not recognise does not count, for or against.", es: "Conoce {n} términos, en español y en inglés, y los junta en {m} temas. Lo que no reconoce no cuenta, ni a favor ni en contra." },
      },
      {
        name: { en: "It looks for what I do not have, too", es: "También busca lo que no tengo" },
        text: { en: "{k} of those topics are not on this site: Java, SAP, AWS or Figma come out as missing. A list that only knew my strengths would always give top marks.", es: "{k} de esos temas no están en esta web: Java, SAP, AWS o Figma salen como ausentes. Una lista que solo conociera lo mío pondría siempre un diez." },
      },
      {
        name: { en: "It tells a must from a nice-to-have", es: "Distingue lo que pide de lo que valora" },
        text: { en: "It skips the company's introduction and the benefits, and marks what is only a plus. In “Java, C++ or Python”, one is enough.", es: "Se salta la presentación de la empresa y los beneficios, y marca lo que solo es valorable. En «Java, C++ o Python», basta con una." },
      },
      {
        name: { en: "It is my Shortlist, the other way round", es: "Es mi Shortlist, al revés" },
        text: { en: "That program reads postings and scores them for me. This page does the same job for whoever is hiring.", es: "Aquel programa lee ofertas y las puntúa para mí. Esta página hace lo mismo para quien contrata." },
        work: "job-hunt-copilot",
      },
    ],
  },
  /** Todas las cifras, con su fuente. Las de los proyectos salen de sus fichas; aquí, de dónde salen las demás. */
  /** Las frases, en content/quotes.ts. */
  quotes: {
    title: { en: "What people I have worked with say", es: "Lo que dicen quienes han trabajado conmigo" },
    translated: { en: "Translated from Spanish", es: "Traducido del inglés" },
  },
  figures: {
    title: { en: "The figures, and where they come from", es: "Las cifras, y de dónde salen" },
    short: { en: "All the figures, with their source", es: "Todas las cifras, con su fuente" },
    name: { en: "All the figures", es: "Todas las cifras" },
    lead: { en: "Every figure on this site, in one place. The ones you can check link to where to check them.", es: "Todas las de esta web, en un solo sitio. Las que se pueden comprobar llevan a donde se comprueban." },
    work: { en: "At work", es: "En el trabajo" },
    projects: { en: "In the projects", es: "En los proyectos" },
    studies: { en: "At school", es: "En los estudios" },
    whole: { en: "See the project", es: "Ver el proyecto" },
    sources: {
      prophero: { en: "They are all on this site, each with its status. Pilots do not count.", es: "Están todos en esta web, cada uno con su estado. Los pilotos no cuentan." },
      "grupo-lalala": { en: "From the CV. Approximate, for the whole company.", es: "Del CV. Aproximadas, de toda la empresa." },
      induforum: { en: "From the CV. Employers that take part in each edition of the fair.", es: "Del CV. Empresas que participan en cada edición de la feria." },
      "classy-night-society": { en: "From the CV. The payment cycle before and after the system.", es: "Del CV. El ciclo de pagos antes y después del sistema." },
      studies: { en: "From the CV. A Matrícula de Honor goes to at most 5% of each class.", es: "Del CV. Una Matrícula de Honor se da como mucho al 5\u00a0% de cada clase." },
    } satisfies Record<string, L>,
    marks: [
      { value: 2, label: { en: "Matrículas de Honor, the top distinction, at ETSII-UPM", es: "Matrículas de Honor en la ETSII-UPM" } },
      { value: 9.41, decimals: 2, label: { en: "high-school grade, out of 10", es: "de media en bachillerato, sobre 10" } },
      { value: 12.97, decimals: 2, label: { en: "in the university entrance exam, out of 14", es: "en la EvAU, sobre 14" } },
    ] satisfies Metric[],
  },
  /** Las páginas por puesto (content/roles.ts) y su lista en la portada. */
  roles: {
    title: { en: "If you are hiring for", es: "Si buscas a alguien para" },
    jobs: { en: "For jobs such as", es: "Para puestos como" },
    proof: { en: "Three proofs", es: "Tres pruebas" },
    back: { en: "What backs it up", es: "Qué lo respalda" },
    stack: { en: "What I use", es: "Con qué trabajo" },
    read: { en: "To read", es: "Para leer" },
    more: { en: "More projects", es: "Más proyectos" },
    other: { en: "Hiring for something else?", es: "¿Buscas otra cosa?" },
    write: { en: "Write to me", es: "Escríbeme" },
    print: { en: "Save as PDF", es: "Guardar en PDF" },
    /** {x}: el nombre del puesto */
    subject: { en: "Opportunity: {x}", es: "Oportunidad: {x}" },
  },
  /** Las notas (content/notes.ts): su lista en la portada y su página. */
  notes: {
    title: { en: "Notes", es: "Notas" },
    intro: { en: "One decision from a project, told in full.", es: "Una decisión de un proyecto, contada entera." },
    about: { en: "Project", es: "Proyecto" },
    date: { en: "Date", es: "Fecha" },
    read: { en: "Reading", es: "Lectura" },
    /** {n}: minutos */
    minutes: { en: "{n} min", es: "{n} min" },
    whole: { en: "The whole project", es: "El proyecto entero" },
    next: { en: "Next note", es: "Siguiente nota" },
  },
  /** La ventana de la portada y la página con todos. */
  projects: {
    title: { en: "Projects", es: "Proyectos" },
    intro: {
      en: "Tools a company works with, open-source code and engineering work. Every one has its page: what happened before, what happens now, how it was done and a demo to try it.",
      es: "Herramientas con las que trabaja una empresa, código abierto y trabajos de ingeniería. Cada uno tiene su página: qué pasaba antes, qué pasa ahora, cómo está hecho y una demo para probarlo.",
    },
    all: { en: "All", es: "Todos" },
    filter: { en: "Filter projects", es: "Filtrar proyectos" },
    search: { en: "Search by topic or tool", es: "Buscar por tema o herramienta" },
    searchShort: { en: "Search", es: "Buscar" },
    view: { en: "View", es: "Vista" },
    gallery: { en: "Gallery", es: "Galería" },
    list: { en: "List", es: "Lista" },
    cols: { project: { en: "Project", es: "Proyecto" }, before: { en: "Before", es: "Antes" }, now: { en: "Now", es: "Ahora" }, state: { en: "Status", es: "Estado" } },
    /** {n} proyectos a la vista, para lectores de pantalla */
    count: { en: "{n} projects shown", es: "{n} proyectos a la vista" },
    none: { en: "No project mentions “{q}”.", es: "Ningún proyecto menciona «{q}»." },
    clear: { en: "Show them all", es: "Ver todos" },
    here: { en: "What I have built here", es: "Lo que he construido aquí" },
    /** en un puesto con muchos; {n}: los que no caben */
    moreHere: { en: "and {n} more", es: "y {n} más" },
    /** la ventana de la portada: unos pocos, y de todo */
    few: { en: "To start with: tools a company works with, open source, research and engineering.", es: "Para empezar: herramientas con las que trabaja una empresa, código abierto, investigación e ingeniería." },
    /** {n}: cuántos hay */
    see: { en: "See all {n} projects", es: "Ver los {n} proyectos" },
    /** en su página; al compartir el enlace */
    meta: { en: "Tools in production, open source, research and engineering work, each with its page and a demo.", es: "Herramientas en producción, código abierto, investigación y trabajos de ingeniería, cada uno con su página y una demo." },
  },
  /** La página de un proyecto. */
  work: {
    back: { en: "All projects", es: "Todos los proyectos" },
    state: { en: "Status", es: "Estado" },
    where: { en: "Where", es: "Dónde" },
    when: { en: "When", es: "Cuándo" },
    topics: { en: "Topics", es: "Temas" },
    before: { en: "Before", es: "Antes" },
    now: { en: "Now", es: "Ahora" },
    problem: { en: "The problem", es: "El problema" },
    built: { en: "What I built", es: "Lo que construí" },
    role: { en: "My part", es: "Mi parte" },
    steps: { en: "How it works", es: "Cómo funciona" },
    choices: { en: "Decisions that explain it", es: "Decisiones que lo explican" },
    told: { en: "Told in full", es: "Contado entero" },
    figures: { en: "In figures", es: "En cifras" },
    limits: { en: "What it does not do", es: "Lo que no hace" },
    next: { en: "What comes next", es: "Lo siguiente" },
    stack: { en: "Made with", es: "Hecho con" },
    open: { en: "The code is public. Last change: {d}.", es: "El código es público. Último cambio: {d}." },
    /** si todavía es un diseño */
    plan: { en: "To be made with", es: "Se hará con" },
    figure: { en: "The figure:", es: "La figura:" },
    shots: {
      title: { en: "What it looks like", es: "Así se ve" },
      list: { en: "Screenshots", es: "Capturas" },
      open: { en: "Enlarge", es: "Ampliar" },
      prev: { en: "Previous", es: "Anterior" },
      next: { en: "Next", es: "Siguiente" },
      close: { en: "Close", es: "Cerrar" },
      of: { en: "{i} of {n}", es: "{i} de {n}" },
    },
    more: { en: "Next project", es: "Siguiente proyecto" },
    ask: { en: "Something like this in your team?", es: "¿Algo así en tu equipo?" },
    askText: { en: "If there is a process that still depends on someone doing it by hand, tell me about it.", es: "Si hay un proceso que sigue dependiendo de que alguien lo haga a mano, cuéntamelo." },
    write: { en: "Write to me", es: "Escríbeme" },
    /** {x}: el nombre del proyecto */
    subject: { en: "About {x}", es: "Sobre {x}" },
    print: { en: "Save this page as a PDF", es: "Guardar esta ficha en PDF" },
    pains: { en: "Other problems like this", es: "Otros problemas parecidos" },
    links: { site: { en: "Website", es: "Web" }, demo: { en: "Open the demo", es: "Abrir la demo" }, film: { en: "Watch the film", es: "Ver el vídeo" }, code: { en: "Code", es: "Código" } },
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
    honor: { en: "Top 5%", es: "El 5\u00a0% de arriba" },
  } satisfies Record<string, L>,
  education: {
    title: { en: "Education", es: "Formación" },
    honours: { en: "Matrícula de Honor, the top distinction (at most 5% of each class), in Statistics and in Design of Experiments and Regression.", es: "Matrícula de Honor, que se da como mucho al 5\u00a0% de cada clase, en Estadística y en Diseño de Experimentos y Regresión." },
    /** desde el curso, a lo que hizo en él */
    course: { en: "The models I built in the course", es: "Los modelos que hice en el curso" },
    /** el rótulo del «2» */
    honoursFigure: { en: "Matrículas de Honor, in Statistics and in Design of Experiments and Regression. At most 5% of each class get one.", es: "Matrículas de Honor, en Estadística y en Diseño de Experimentos y Regresión. Se dan como mucho al 5\u00a0% de cada clase." },
    exchange: { en: "Exchange at École des Ponts ParisTech, September to December 2027.", es: "Intercambio en la École des Ponts ParisTech, de septiembre a diciembre de 2027." },
  },
  skills: {
    title: { en: "Tools, and where I have used them", es: "Herramientas y dónde las he usado" },
    skill: { en: "Tool", es: "Herramienta" },
    used: { en: "Used in", es: "Usada en" },
    /** dónde más, además de lo que dice el perfil, que también usa la v1 */
    extra: { operations: ["prophero"] } as Partial<Record<string, RefId[]>>,
    /** lleva a la galería con esa herramienta en el buscador */
    more: { en: "and {n} more", es: "y {n} más" },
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
    note: { en: "An AI agent, not Carlos. It only knows what is on this site and in the CV.", es: "Es un agente de IA, no Carlos. Solo sabe lo que hay en esta web y en el CV." },
    ready: { en: "Prepared answers", es: "Respuestas preparadas" },
    readyTag: { en: "Prepared answer, from the CV", es: "Respuesta preparada, del CV" },
    readyCard: { en: "Prepared answer, from this page", es: "Respuesta preparada, de esta página" },
    readyData: { en: "Taken from this site's data, without AI", es: "Sacada de los datos de esta web, sin IA" },
    /** {x}: un proyecto o Carlos */
    about: { en: "About {x}", es: "Sobre {x}" },
    work: {
      why: { en: "What does it solve?", es: "¿Qué resuelve?" },
      part: { en: "Which part did Carlos do?", es: "¿Qué parte hizo Carlos?" },
      limits: { en: "What does it not do yet?", es: "¿Qué no hace todavía?" },
      stack: { en: "What is it made with?", es: "¿Con qué está hecho?" },
    },
    role: {
      done: { en: "What has he done in this?", es: "¿Qué ha hecho de esto?" },
      back: { en: "What backs it up?", es: "¿Qué lo respalda?" },
      stack: { en: "What does he work with?", es: "¿Con qué trabaja?" },
    },
    placeholder: { en: "Or write your own question", es: "O escribe tu pregunta" },
    send: { en: "Send", es: "Enviar" },
    offline: { en: "I cannot answer that without the AI, which is off right now. Try the questions below, or the name of a project or a tool, or write to", es: "Eso no lo sé contestar sin la IA, que ahora está apagada. Prueba con las preguntas de abajo o con el nombre de un proyecto o una herramienta, o escribe a" },
    rate: { en: "Too many questions for now. Try again in a few minutes.", es: "Demasiadas preguntas por ahora. Prueba dentro de unos minutos." },
    error: { en: "That answer did not arrive. Try again, or write to", es: "Esa respuesta no ha llegado. Prueba otra vez o escribe a" },
    refusal: { en: "I can't help with that one, but I can tell you about his work.", es: "Con eso no puedo ayudarte, pero sí contarte sobre su trabajo." },
    thinking: { en: "Thinking", es: "Pensando" },
  },
} as const;
