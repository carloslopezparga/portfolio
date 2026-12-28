import type { Work } from "./types";

export const coolevolve: Work = {
  id: "cooling-agent",
  name: { es: "CoolEvolve", en: "CoolEvolve" },
  line: { es: "Un agente de IA que escribe, prueba y mejora el código que enfría un centro de datos.", en: "An AI agent that writes, tests and improves the code that cools a data centre." },
  place: "university",
  where: { es: "Trabajo de Fin de Grado en la ETSII-UPM", en: "Final-year project at ETSII-UPM" },
  fields: ["ai", "engineering"],
  leg: "research",
  state: "research",
  plan: true,
  from: "2026-11",
  ask: [
    { es: "La pregunta", en: "The question" },
    { es: "En qué punto está", en: "Where it stands" },
  ],
  before: { es: "¿Puede una IA encontrar un control mejor que el estándar, y que un ingeniero lo pueda leer?", en: "Can an AI find better control than the standard one, and keep it readable for an engineer?" },
  now: { es: "Fase F0: el diseño y su web están hechos. El motor viene ahora, y todavía no hay resultados.", en: "Phase F0: the design and its site are done. The engine comes next, and there are no results yet." },
  problem: {
    es: "Enfriar un centro de datos se lleva buena parte de su electricidad. El control estándar es sencillo y mejorable; el que aprende solo suele ser una caja negra en la que un operador no confía.",
    en: "Cooling takes a good share of a data centre's electricity. Standard control is simple and could be better; control that learns by itself tends to be a black box no operator trusts.",
  },
  built: [
    {
      es: "Por ahora, el documento del proyecto (el problema, el bucle, las métricas, los riesgos y las fuentes) y su web. El motor evolutivo es la fase F1.",
      en: "So far, the project document (the problem, the loop, the metrics, the risks and the sources) and its website. The evolutionary engine is phase F1.",
    },
  ],
  steps: [
    { name: { es: "Propone", en: "Propose" }, text: { es: "Un modelo de lenguaje escribe una variante del controlador en Python.", en: "A language model writes a variant of the controller in Python." } },
    { name: { es: "Simula", en: "Simulate" }, text: { es: "Un simulador de edificios la pone a trabajar en un centro de datos virtual.", en: "A building simulator puts it to work in a virtual data centre." } },
    { name: { es: "Puntúa", en: "Score" }, text: { es: "Menos energía, y la temperatura siempre dentro de sus límites.", en: "Less energy, with the temperature always within limits." } },
    { name: { es: "Selecciona", en: "Select" }, text: { es: "Los mejores sobreviven y dan pie a la siguiente generación.", en: "The best survive and seed the next generation." } },
  ],
  choices: [
    {
      name: { es: "Código, no una caja negra", en: "Code, not a black box" },
      text: { es: "Lo que evoluciona es un programa de pocas líneas. Un ingeniero puede leerlo, discutirlo y firmarlo.", en: "What evolves is a program a few lines long. An engineer can read it, argue with it and sign it off." },
    },
    {
      name: { es: "Exámenes que no ha visto", en: "Exams it has not seen" },
      text: { es: "Los finalistas se validan en semanas que no se usaron para seleccionarlos.", en: "The finalists are validated on weeks that were not used to select them." },
    },
    {
      name: { es: "Los objetivos no son logros", en: "Goals are not achievements" },
      text: { es: "El documento lo dice en la primera página: las cifras describen el problema, no lo conseguido.", en: "The document says it on its first page: the figures describe the problem, not what has been achieved." },
    },
  ],
  limits: { es: "Aún no hay resultados. La simulación de esta página es un juguete para explicar la idea.", en: "There are no results yet. The simulation on this page is a toy that explains the idea." },
  next: { es: "Escribir el motor y compararlo con el control por defecto y con aprendizaje por refuerzo.", en: "Write the engine and compare it with the default control and with reinforcement learning." },
  stack: ["python", "llm-apis", { label: "Sinergym" }, { label: "EnergyPlus" }],
  links: [
    { kind: "demo", url: { es: "https://motionforge-gamma.vercel.app/taller/coolevolve#evoluciona", en: "https://motionforge-gamma.vercel.app/workshop/coolevolve#evoluciona" } },
    { kind: "code", url: "https://github.com/carloslopezparga/coolevolve" },
  ],
  shots: [
    { id: "portada", name: { es: "La web", en: "The website" }, text: { es: "La portada de la web del proyecto. El muro de racks es una ilustración, y ahí mismo lo dice.", en: "The front page of the project's website, in Spanish. The rack wall is an illustration, and says so right there." } },
    { id: "bucle", name: { es: "El bucle", en: "The loop" }, text: { es: "El bucle evolutivo, contado paso a paso según se baja por la página.", en: "The evolutionary loop, told step by step as you scroll." } },
    { id: "arquitectura", name: { es: "La arquitectura", en: "The architecture" }, text: { es: "Las piezas del sistema. Cada una explica su papel al señalarla.", en: "The parts of the system. Each explains its role when you point at it." } },
  ],
  figure: { es: "Dos filas de servidores y el aire frío que pasa entre ellas.", en: "Two rows of servers and the cold air running between them." },
  demo: "evolve",
};
