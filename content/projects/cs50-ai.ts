import type { Work } from "./types";

export const cs50ai: Work = {
  id: "cs50-ai",
  name: { es: "Proyectos de IA (CS50)", en: "AI projects (CS50)" },
  line: { es: "Redes neuronales, búsqueda, probabilidad y lenguaje, en los proyectos del curso de Harvard.", en: "Neural networks, search, probability and language, in the projects of Harvard's course." },
  place: "university",
  where: { es: "CS50 AI, HarvardX", en: "CS50 AI, HarvardX" },
  fields: ["ai"],
  state: "done",
  to: "2026-10",
  before: { es: "Usar la IA sin saber qué hay debajo.", en: "Using AI without knowing what is underneath." },
  now: { es: "Haber construido una pieza de cada tipo.", en: "Having built one piece of each kind." },
  problem: {
    es: "Llamar a un modelo es fácil. Saber cuándo se va a equivocar exige haber construido uno.",
    en: "Calling a model is easy. Knowing when it will be wrong takes having built one.",
  },
  built: [
    {
      es: "Los proyectos de CS50's Introduction to Artificial Intelligence with Python: una red convolucional que reconoce señales de tráfico, un jugador de Nim que aprende contra sí mismo, un clasificador por vecinos, redes bayesianas, búsqueda, y un análisis de a qué atiende BERT cuando lee.",
      en: "The projects of CS50's Introduction to Artificial Intelligence with Python: a convolutional network that recognises traffic signs, a Nim player that learns against itself, a nearest-neighbour classifier, Bayesian networks, search, and an analysis of what BERT attends to when it reads.",
    },
  ],
  steps: [
    { name: { es: "Buscar", en: "Search" }, text: { es: "BFS y minimax: encontrar el camino y la mejor jugada.", en: "BFS and minimax: finding the path and the best move." } },
    { name: { es: "Dudar", en: "Doubt" }, text: { es: "Redes bayesianas: decidir con información incompleta.", en: "Bayesian networks: deciding with incomplete information." } },
    { name: { es: "Aprender", en: "Learn" }, text: { es: "Vecinos cercanos, Q-learning y una red convolucional.", en: "Nearest neighbours, Q-learning and a convolutional network." } },
    { name: { es: "Leer", en: "Read" }, text: { es: "Gramáticas y los patrones de atención de BERT.", en: "Grammars and BERT's attention patterns." } },
  ],
  choices: [
    {
      name: { es: "Mirar dentro del modelo", en: "Looking inside the model" },
      text: { es: "En el último proyecto no se entrena nada: se dibuja a qué palabra atiende cada cabeza de BERT y se intenta explicar por qué.", en: "The last project trains nothing: it draws which word each of BERT's heads attends to, and tries to explain why." },
    },
    {
      name: { es: "Un jugador que empieza de cero", en: "A player that starts from zero" },
      text: { es: "El de Nim no conoce la estrategia: juega miles de partidas contra sí mismo hasta que la descubre.", en: "The Nim player does not know the strategy: it plays thousands of games against itself until it finds it." },
    },
  ],
  stack: ["python", { label: "TensorFlow/Keras" }, { label: "OpenCV" }, { label: "scikit-learn" }, { label: "NLTK" }, { label: "Transformers" }],
  figure: { es: "Una red convolucional: la imagen entra por un lado y sale una sola respuesta.", en: "A convolutional network: the image goes in one side and a single answer comes out." },
  demo: "classify",
};
