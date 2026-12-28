import type { L } from "./types";

/**
 * Lo que alguien preguntaría en una entrevista, contestado en primera persona. Va con el nombre de Carlos: no se publica
 * ninguna que él no haya leído. Solo cuentan lo que ya está en las fichas, en las notas o en el perfil, y cada una lleva a donde se ve.
 *
 * El agente usa las mismas: con la IA apagada contesta con `short` y manda aquí.
 */
export interface Question {
  /** su dirección: /es/v2/preguntas#errores */
  id: string;
  q: L;
  /** la respuesta en una línea, para quien solo mira el índice */
  short: L;
  a: L[];
  /** dónde se ve: un proyecto, una nota, una página suelta o una parte de la portada */
  see: ({ work: string } | { note: string } | { page: "figures" | "fit" | "lab" | "cv" } | { home: string; label: L })[];
  /** cómo la preguntaría alguien al agente: sin tildes y en minúsculas */
  ask: RegExp;
}

export const questions: Question[] = [
  {
    id: "camino",
    q: { es: "¿Cómo has llegado hasta aquí?", en: "How did you get here?" },
    short: { es: "Por las operaciones: primero un Excel de pagos, después PropHero.", en: "Through operations: first an Excel file for payments, then PropHero." },
    a: [
      {
        es: "Por las operaciones. En Classy Night Society organizaba eventos, y los pagos a artistas, salas y staff se liquidaban a mano. Hice un Excel que los calculaba, y el ciclo de pagos pasó a durar un 80\u00a0% menos.",
        en: "Through operations. At Classy Night Society I organised events, and payments to artists, venues and staff were settled by hand. I built an Excel file that worked them out, and the payment cycle became 80% shorter.",
      },
      {
        es: "En PropHero entré tras presentar un business case de producto. Hago lo mismo con más herramientas: busco el trabajo que se repite y lo convierto en algo que usa el equipo.",
        en: "I joined PropHero after presenting a product business case. I do the same there with more tools: I look for work that repeats itself and turn it into something the team uses.",
      },
    ],
    see: [{ work: "payout-system" }, { home: "experience", label: { es: "Trayectoria", en: "Experience" } }],
    ask: /como (has|ha) llegado|(su|tu) historia|(su|tu) trayectoria|how did (you|he) get|(your|his) (story|background)|\bpath\b/,
  },
  {
    id: "ia",
    q: { es: "¿Programas tú o programa la IA?", en: "Do you write the code, or does AI?" },
    short: { es: "El código, un agente. Las reglas y las pruebas, yo.", en: "An agent writes the code. The rules and the tests are mine." },
    a: [
      {
        es: "El código lo escribe casi siempre un agente, Claude Code. Yo pongo lo demás: qué hay que construir, qué no puede hacer sin preguntar y qué pruebas tiene que pasar para que algo entre.",
        en: "An agent, Claude Code, writes most of it. The rest is mine: what has to be built, what it may not do without asking and which tests it has to pass before anything goes in.",
      },
      {
        es: "Debajo hay base para discutirle: Python, Matrícula de Honor en Estadística y los proyectos de CS50 AI, que van de construir modelos y no de usarlos.",
        en: "Underneath there is enough to argue with it: Python, the top distinction in Statistics and the CS50 AI projects, which are about building models rather than using them.",
      },
    ],
    see: [{ note: "agent" }, { work: "cs50-ai" }],
    ask: /(programa|codigo|escribe|\bcode\b|\bwrites?\b|coding).*(\bia\b|\bai\b|claude|agente|agent)|(\bia\b|\bai\b|claude|agente|agent).*(programa|codigo|escribe|\bcode\b|\bwrites?\b|coding)/,
  },
  {
    id: "errores",
    q: { es: "¿Cuándo te has equivocado?", en: "When have you got it wrong?" },
    short: { es: "Más de tres veces, pero estas tres están contadas aquí.", en: "More than three times, but these three are told here." },
    a: [
      {
        es: "Un modelo mío daba un 10,2\u00a0% de ventaja y, en mercados nuevos, se quedó en cero. En el cuadro de ingresos dos totales no cuadraban, y el fallo era de mi herramienta: sumaba juntos conceptos distintos. Y el informe de los lunes llegaba a lanzarse una hora tarde, porque el planificador que elegí no era puntual.",
        en: "A model of mine showed a 10.2% edge and, on new markets, it came to nothing. In the revenue dashboard two totals did not match, and the fault was in my tool: it was adding different things together. And the Monday report could start up to an hour late, because the scheduler I had picked was not punctual.",
      },
      {
        es: "Las tres salieron porque había con qué comparar: datos nuevos, la hoja original y un reloj.",
        en: "All three came to light because there was something to compare with: new data, the original sheet and a clock.",
      },
    ],
    see: [{ note: "edge" }, { work: "revenue-dashboard" }, { work: "weekly-report" }],
    ask: /equivoca|errores|\berror\b|fallo suyo|fracas|mistake|\bfail(ed|ure|ures)?\b|got (it )?wrong/,
  },
  {
    id: "equipo",
    q: { es: "¿Cómo trabajas con alguien que no es técnico?", en: "How do you work with someone who is not technical?" },
    short: { es: "Por rondas: lo usa, me dice qué no se entiende y lo cambio.", en: "In rounds: they use it, tell me what is not clear, and I change it." },
    a: [
      {
        es: "Sigo su proceso paso a paso y escribimos juntos lo que hace falta. Después va por rondas: lo usa, me dice qué no se entiende y lo cambio.",
        en: "I follow their process step by step and we write down together what is needed. Then it goes in rounds: they use it, they tell me what is not clear, and I change it.",
      },
      {
        es: "En el cuadro de ingresos, las primeras gráficas eran de líneas y a quien las usaba no le decían mucho. Las cambié todas por barras.",
        en: "In the revenue dashboard the first charts were lines, and they said little to the people using them. I turned them all into bars.",
      },
    ],
    see: [{ work: "revenue-dashboard" }, { home: "method", label: { es: "Cómo trabajo", en: "How I work" } }],
    ask: /no (es|son|sea|sean) tecnic|non-?technical|not technical|usuarios de negocio|business users/,
  },
  {
    id: "relevo",
    q: { es: "¿Qué pasa con tus herramientas si un día no estás?", en: "What happens to your tools if one day you are not there?" },
    short: { es: "Quedan los manuales, las pruebas y un botón para pararlo todo.", en: "The manuals, the tests and a button that stops everything." },
    a: [
      {
        es: "Están pensadas para eso. Los datos siguen en las hojas de cada equipo, que es donde estaban. Tres de las de PropHero llevan su manual, el informe semanal tiene un botón que lo para todo, y la de lanzamientos pasa más de 600 pruebas automáticas antes de cada cambio.",
        en: "They are built with that in mind. The data stays in each team's sheets, which is where it was. Three of the ones at PropHero come with a manual, the weekly report has a button that stops everything, and the launch tracker runs more than 600 automated tests before every change.",
      },
    ],
    see: [{ work: "launch-readiness" }, { work: "weekly-report" }],
    ask: /si (un dia )?(no estas?|se va|te vas|falta)|quien (lo |las? )?mantiene|mantenimiento|maintain|if (he|you) leaves?|handover plan|\bmanuales?\b|\bmanuals?\b/,
  },
  {
    id: "dirigir",
    q: { es: "¿Has dirigido a gente?", en: "Have you led people?" },
    short: { es: "Sí: un equipo de ocho, y voluntarios.", en: "Yes: a team of eight, and volunteers." },
    a: [
      {
        es: "En OleaCarb fui el director de proyecto de un equipo de ocho: de septiembre a diciembre diseñamos una planta industrial, con su memoria, sus cuentas y una web que la explica.",
        en: "On OleaCarb I was project director for a team of eight: between September and December we designed an industrial plant, with its report, its numbers and a website that explains it.",
      },
      {
        es: "Fuera de clase, tras la DANA de 2024 coordiné parte de la recogida, el transporte y a qué zona iba cada voluntario. Antes había sido uno de los coordinadores de las campañas del Banco de Alimentos de Madrid.",
        en: "Outside class, after the 2024 floods in Valencia I coordinated part of the collection, the transport and which zone each volunteer worked in. Before that I was one of the coordinators of the Madrid Food Bank's collection drives.",
      },
    ],
    see: [{ work: "oleacarb" }, { home: "volunteering", label: { es: "Voluntariado", en: "Volunteering" } }],
    ask: /(has|ha) (dirigido|liderado|gestionado|coordinado|tenido .*a (tu|su) cargo)|(dirigir|liderar|gestionar) (a )?(un |equipos?|gente|personas)|liderazgo|leadership|(have|has) (you|he) (ever )?(led|managed)|(led|lead|leading|managed|managing) (a team|people|teams)/,
  },
  {
    id: "prueba",
    q: { es: "¿Cómo sabes que un cambio ha funcionado?", en: "How do you know a change has worked?" },
    short: { es: "Midiendo lo mismo antes y después.", en: "By measuring the same thing before and after." },
    a: [
      {
        es: "Midiendo lo mismo antes y después. Y si es un modelo, intentando que falle: con reglas que ya no puedo tocar y datos que no ha visto.",
        en: "By measuring the same thing before and after. And if it is a model, by trying to make it fail: with rules I can no longer touch and data it has not seen.",
      },
      {
        es: "Todas las cifras de esta web están en una página, con su fuente. Las que se pueden comprobar llevan a donde se comprueban.",
        en: "Every figure on this site is on one page, with its source. The ones you can check link to where to check them.",
      },
    ],
    see: [{ page: "figures" }, { work: "quant-vol-stack" }],
    ask: /como (sabes?|mides?|compruebas?|demuestras?) (si|que)\b|ha funcionado|how (do|does) (you|he) (know|measure|prove) (if|that|whether)/,
  },
  {
    id: "falta",
    q: { es: "¿Qué no sabes hacer?", en: "What can't you do?" },
    short: { es: "Java, SAP, AWS o Figma, por ejemplo.", en: "Java, SAP, AWS or Figma, for example." },
    a: [
      {
        es: "En esta web no vas a encontrar Java, SAP, AWS ni Figma, entre otras cosas. Pega tu oferta y te dirá qué me falta de lo que pides.",
        en: "You will not find Java, SAP, AWS or Figma on this site, among other things. Paste your posting and it will tell you what I am missing from what you ask for.",
      },
    ],
    see: [{ page: "fit" }],
    ask: /no sabes? hacer|(punto|puntos) (debil|debiles|flojo|flojos)|debilidad|weakness|(que|what) (le|te) falta|can'?t (he|you) do|not good at|a mejorar|to improve/,
  },
  {
    id: "ritmo",
    q: { es: "¿Cómo haces tantos proyectos en tan poco tiempo?", en: "How do you get through so many projects so quickly?" },
    short: { es: "Escribir el código ya no es lo lento.", en: "Writing the code is no longer the slow part." },
    a: [
      {
        es: "Porque escribir el código ya no es lo lento. Lo que lleva tiempo es entender el problema, acordar qué hace falta y comprobar que funciona.",
        en: "Because writing the code is no longer the slow part. What takes time is understanding the problem, agreeing on what is needed and checking that it works.",
      },
      {
        es: "Y porque no todos están en el mismo punto. Cada ficha dice el suyo: hay herramientas en producción, otras en validación y también prototipos.",
        en: "And because they are not all at the same stage. Each one says where it is: some tools are in production, some are being validated and some are prototypes.",
      },
    ],
    see: [{ home: "projects", label: { es: "Los proyectos, con su estado", en: "The projects, with their status" } }],
    ask: /tantos proyectos|tan (poco tiempo|rapido)|so many projects|so (fast|quickly)/,
  },
  {
    id: "capturas",
    q: { es: "¿Por qué lo de PropHero va sin capturas?", en: "Why are there no screenshots of the PropHero work?" },
    short: { es: "Son herramientas internas. Hay una demo de cada una.", en: "They are internal tools. There is a demo of each one." },
    a: [
      {
        es: "Porque son herramientas internas, con datos de la empresa. Cuento qué hacen y qué decisiones hay detrás, y cada una tiene una demo con datos inventados para que se pueda tocar.",
        en: "Because they are internal tools, with company data. I tell what they do and the decisions behind them, and each one has a demo with made-up data so you can try it.",
      },
    ],
    see: [{ page: "lab" }],
    ask: /captura|pantallazo|screenshot|confidencial|confidential/,
  },
  {
    id: "cuando",
    q: { es: "¿Qué buscas, y cuándo?", en: "What are you looking for, and when?" },
    short: { es: "Prácticas para 2027. Vivo en Madrid.", en: "An internship in 2027. I live in Madrid." },
    a: [
      {
        es: "Prácticas para 2027, en un equipo donde haya procesos que todavía dependan de que alguien los haga a mano. Vivo en Madrid, y de septiembre a diciembre de 2027 estaré de intercambio en la École des Ponts ParisTech.",
        en: "An internship in 2027, in a team with processes that still depend on someone doing them by hand. I live in Madrid, and from September to December 2027 I will be on exchange at École des Ponts ParisTech.",
      },
    ],
    see: [{ page: "cv" }, { home: "contact", label: { es: "Contacto", en: "Contact" } }],
    ask: /(?!)/, // nunca: la contesta ya la preparada de la disponibilidad
  },
  {
    id: "fuera",
    q: { es: "¿Y fuera del trabajo?", en: "And outside work?" },
    short: { es: "Batería, DJ, golf y vela.", en: "Drums, DJing, golf and sailing." },
    a: [
      {
        es: "Toco la batería, pincho, juego al golf y navego. Y cuando hay que organizarse, me apunto: tras la DANA de 2024 monté con dos antiguos compañeros un envío a Valencia: un camión, dos tráilers y decenas de coches.",
        en: "I play the drums, DJ, play golf and sail. And when something needs organising, I join in: after the 2024 floods in Valencia, two former classmates and I put together a shipment: a truck, two trailers and dozens of cars.",
      },
    ],
    see: [{ home: "volunteering", label: { es: "Voluntariado", en: "Volunteering" } }],
    ask: /fuera del trabajo|tiempo libre|aficion|hobb(y|ies)|free time|outside work|\bbateria\b|\bdrums?\b|\bdj\b|\bgolf\b/,
  },
];

export const interview = {
  name: { es: "Preguntas de entrevista", en: "Interview questions" },
  title: { es: "Lo que me preguntarías en una entrevista", en: "What you would ask me in an interview" },
  line: { es: "{n} preguntas, contestadas con lo que hay en esta web.", en: "{n} questions, answered with what is on this site." },
  index: { es: "En una línea", en: "In one line" },
  see: { es: "Se ve en", en: "You can see it in" },
  more: { es: "¿Falta la tuya?", en: "Is yours missing?" },
  moreText: { es: "Pregúntasela al agente, que contesta con los datos de esta web. O escríbeme, que contesto yo.", en: "Ask the agent, which answers with the data on this site. Or write to me, and I will." },
  subject: { es: "Una pregunta", en: "A question" },
  /** con la IA apagada, el agente contesta con la respuesta corta y manda a la entera */
  says: { es: "Carlos lo contesta así: «{x}»", en: "This is how Carlos answers it: “{x}”" },
  whole: { es: "La respuesta entera", en: "The full answer" },
} satisfies Record<string, L>;
