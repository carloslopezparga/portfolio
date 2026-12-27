/**
 * Textos propios de la v2 («Turno de noche»). Los datos siguen saliendo de content/profile.ts, que es la fuente única:
 * aquí solo está lo editorial (titulares, enlaces entre la maqueta y los datos, y botones). Nada de esto añade cifras
 * nuevas: lo que lleva número sale del perfil o repite uno que ya está allí.
 */
import type { L } from "./types";

export const v2 = {
  meta: {
    description: {
      en: "Industrial Engineering student at ETSII-UPM and Tech Operations Intern at PropHero. I find the manual work in an operation and turn it into a system. Portfolio told as a night-shift scale model.",
      es: "Estudiante de Ingeniería Industrial en la ETSII-UPM y Tech Operations Intern en PropHero. Encuentro el trabajo manual de una operación y lo convierto en un sistema. Portfolio contado como una maqueta en turno de noche.",
    } satisfies L,
    ogAlt: {
      en: "Scale model of a brick factory at night with the name Carlos López Parga as a lit sign on its roof",
      es: "Maqueta de una fábrica de ladrillo de noche con el nombre Carlos López Parga como rótulo luminoso en el tejado",
    } satisfies L,
  },
  nav: {
    skip: { en: "Skip to content", es: "Saltar al contenido" },
    main: { en: "Main", es: "Principal" },
    line: { en: "Stops on the line", es: "Paradas de la línea" },
    menu: { en: "Menu", es: "Menú" },
    close: { en: "Close", es: "Cerrar" },
    home: { en: "Back to the top", es: "Volver arriba" },
    lang: { en: "Español", es: "English" },
    langShort: { en: "ES", es: "EN" },
    cv: { en: "CV", es: "CV" },
    agent: { en: "Ask the agent", es: "Pregunta al agente" },
    pause: { en: "Stop the 3D animation", es: "Parar la animación 3D" },
    resume: { en: "Play the 3D animation", es: "Reanudar la animación 3D" },
    other: { en: "Previous version", es: "Versión anterior" },
  },
  stops: {
    top: { en: "Home", es: "Inicio" },
    method: { en: "How I work", es: "Cómo trabajo" },
    experience: { en: "Experience", es: "Experiencia" },
    projects: { en: "Projects", es: "Proyectos" },
    education: { en: "Education", es: "Formación" },
    skills: { en: "Skills", es: "Skills" },
    volunteering: { en: "Volunteering", es: "Voluntariado" },
    contact: { en: "Contact", es: "Contacto" },
  },
  hero: {
    who: { en: "I study Industrial Engineering at ETSII-UPM and work as a Tech Operations Intern at PropHero.", es: "Estudio Ingeniería Industrial en la ETSII-UPM y soy Tech Operations Intern en PropHero." },
    now: { en: "Madrid. Open to internships in 2027.", es: "Madrid. Busco prácticas para 2027." },
    projects: { en: "See the projects", es: "Ver los proyectos" },
    cv: { en: "Download my CV", es: "Descargar mi CV" },
    cue: { en: "Follow the line", es: "Sigue la línea" },
  },
  method: {
    title: { en: "Paper goes in, a system comes out", es: "Entra papel, sale un sistema" },
    at: { en: "At {x}", es: "En {x}" },
    intro: { en: "Pick something people used to do by hand and send it down the line.", es: "Elige algo que se hacía a mano y mételo en la línea." },
    steps: {
      detect: { en: "Detect", es: "Detecto" },
      automate: { en: "Automate", es: "Automatizo" },
      measure: { en: "Measure", es: "Mido" },
    },
    /** Lo que ha pasado de verdad con cada tarea: viene de experiencia y proyectos del perfil. */
    tasks: [
      {
        id: "payouts",
        label: { en: "Paying artists, venues and staff", es: "Pagar a artistas, salas y staff" },
        where: { en: "Classy Night Society", es: "Classy Night Society" },
        detect: { en: "Every payout was settled by hand.", es: "Cada pago se liquidaba a mano." },
        automate: { en: "An Excel/VBA system I built on my own initiative.", es: "Un sistema en Excel/VBA que monté por iniciativa propia." },
        measure: { en: "Payment cycle down 80%.", es: "El ciclo de pagos bajó un 80 %." },
      },
      {
        id: "report",
        label: { en: "Writing the weekly status report", es: "Redactar el informe semanal" },
        where: { en: "PropHero", es: "PropHero" },
        detect: { en: "A project report compiled by hand every week.", es: "Un informe de proyectos que se hacía a mano cada semana." },
        automate: { en: "A tool drafts it from Airtable notes and gets it reviewed.", es: "Una herramienta lo redacta con las notas de Airtable y lo pasa a revisión." },
        measure: { en: "In production: it goes out by email every Monday.", es: "En producción: sale por correo cada lunes." },
      },
      {
        id: "openings",
        label: { en: "Checking job boards one by one", es: "Mirar ofertas tablero a tablero" },
        where: { en: "Shortlist", es: "Shortlist" },
        detect: { en: "Dozens of company job boards to read.", es: "Decenas de tableros de empleo que leer." },
        automate: { en: "A CLI and a Telegram bot score each posting from 0 to 100.", es: "Una CLI y un bot de Telegram puntúan cada oferta de 0 a 100." },
        measure: { en: "Over 6,400 postings read. I still do the applying.", es: "Más de 6.400 ofertas leídas. Postularme lo sigo haciendo yo." },
      },
      {
        id: "handover",
        label: { en: "Chasing missing property data", es: "Perseguir datos que faltan" },
        where: { en: "Property handover (prototype)", es: "Handover de viviendas (prototipo)" },
        detect: { en: "Signed homes passed to renovations with gaps in the record.", es: "Viviendas firmadas que pasaban a reformas con la ficha incompleta." },
        automate: { en: "A record that will not sign while a field is missing.", es: "Una ficha que no deja firmar mientras falte un dato." },
        measure: { en: "It counts handovers that were complete first time.", es: "Cuenta los traspasos completos a la primera." },
      },
    ],
  },
  /** La frase que une la maqueta con el dato. `n` sale del perfil o de la escena. */
  model: {
    prophero: { en: "In the model: one screen per tool. The first is in production; the amber ones are in review.", es: "En la maqueta: una pantalla por herramienta. La primera está en producción; las ámbar, en revisión." },
    "grupo-lalala": { en: "In the model: 2,000 figures, one per person at an average event.", es: "En la maqueta: 2.000 figuras, una por cada asistente de un evento medio." },
    induforum: { en: "In the model: 50 stands, for the 50+ employers of each year.", es: "En la maqueta: 50 stands, por las 50+ empresas de cada año." },
    "classy-night-society": { en: "In the model: a sheet that recalculates itself and, behind it, the payment cycle before and after.", es: "En la maqueta: una hoja que se recalcula sola y, detrás, el ciclo de pagos antes y después." },
    motionforge: { en: "On the screens: MotionForge's own formats.", es: "En las pantallas: los formatos de la propia MotionForge." },
    quant: { en: "Illustrative: simulated paths to the close and the density that splits them into Up and Down.", es: "Ilustrativo: trayectorias simuladas hasta el cierre y la densidad que las reparte en Up y Down." },
    oleacarb: { en: "In the model: olive pits on the left, the kiln, and hard carbon next to the battery.", es: "En la maqueta: el hueso de aceituna a la izquierda, el horno y el hard carbon junto a la batería." },
    education: { en: "In the model: a Galton board. Each ball bounces at random and together they draw the bell curve.", es: "En la maqueta: una máquina de Galton. Cada bola rebota al azar y entre todas dibujan la campana." },
    dana: { en: "In the model: {n} figures, one per volunteer.", es: "En la maqueta: {n} figuras, una por cada voluntario." },
  },
  experience: {
    title: { en: "Experience", es: "Experiencia" },
  },
  projects: {
    title: { en: "Projects", es: "Proyectos" },
    code: { en: "Code", es: "Código" },
    site: { en: "Website", es: "Web" },
    film: { en: "Watch the film (1:53)", es: "Ver el vídeo (1:53)" },
    formats: { en: "MotionForge formats", es: "Formatos de MotionForge" },
    more: { en: "And on the shelf", es: "Y en la estantería" },
    problem: { en: "The problem", es: "El problema" },
    built: { en: "What I built", es: "Lo que hice" },
    next: { en: "Next", es: "Lo siguiente" },
  },
  education: {
    title: { en: "Industrial Engineering at ETSII-UPM", es: "Ingeniería Industrial en la ETSII-UPM" },
    honours: { en: "Matrícula de Honor, the top distinction, in Statistics and in Design of Experiments and Regression.", es: "Matrícula de Honor en Estadística y en Diseño de Experimentos y Regresión." },
    exchange: { en: "Exchange at École des Ponts ParisTech, September to December 2027.", es: "Intercambio en la École des Ponts ParisTech, de septiembre a diciembre de 2027." },
  },
  skills: {
    title: { en: "Delivery note: skills", es: "Albarán de skills" },
    intro: { en: "Each line says where I have used it.", es: "Cada línea dice dónde lo he usado." },
    skill: { en: "Skill", es: "Skill" },
    used: { en: "Used in", es: "Usado en" },
    also: { en: "Also in the van", es: "También va en la furgoneta" },
    languages: { en: "Languages", es: "Idiomas" },
    stamp: { en: "Checked", es: "Revisado" },
  },
  volunteering: {
    title: { en: "When the line is people", es: "Cuando la línea son personas" },
  },
  contact: {
    title: { en: "The next bay is free", es: "La siguiente plaza está libre" },
    text: {
      en: "I am looking for an internship in 2027. And if someone on your team still does something by hand that a system should be doing, tell me about it.",
      es: "Busco prácticas para 2027. Y si en tu equipo alguien sigue haciendo a mano algo que debería hacer un sistema, cuéntamelo.",
    },
    copy: { en: "Copy email", es: "Copiar el correo" },
    copied: { en: "Email copied", es: "Correo copiado" },
    book: { en: "Book 15 minutes", es: "Reservar 15 minutos" },
    offclock: { en: "Off shift: drums, DJing, golf and sailing.", es: "Fuera de turno: batería, DJ, golf y vela." },
    built: { en: "Every model on this page is drawn with code. No downloaded 3D.", es: "Todas las maquetas de esta página están dibujadas con código. Sin 3D descargado." },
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
