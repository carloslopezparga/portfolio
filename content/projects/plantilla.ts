import type { Work } from "./types";

/**
 * Ficha en blanco. Para un proyecto nuevo: copiar este archivo con el nombre del `id`, rellenarlo y añadirlo a la lista de
 * index.ts. Esta no está en la lista, así que no sale en la web. Los campos que faltan aquí (role, figures, source, next,
 * links, ask, from, to…) son opcionales y están explicados en types.ts.
 */
export const plantilla: Work = {
  id: "mi-proyecto",
  name: { es: "Nombre", en: "Name" },
  line: { es: "Qué hace, en una frase que empiece por el verbo.", en: "What it does, in one sentence that starts with the verb." },
  place: "own",
  where: { es: "Proyecto propio", en: "Own project" },
  fields: ["automation"],
  state: "building",
  pain: { area: "repeat", es: "El problema, como lo contaría una empresa que lo tenga.", en: "The problem, the way a company that has it would put it." },
  before: { es: "Qué pasaba antes.", en: "What happened before." },
  now: { es: "Qué pasa ahora.", en: "What happens now." },
  problem: { es: "Qué había que resolver y por qué importaba.", en: "What had to be solved, and why it mattered." },
  built: [{ es: "Qué construí.", en: "What I built." }],
  steps: [
    { name: { es: "Primero", en: "First" }, text: { es: "Qué entra.", en: "What goes in." } },
    { name: { es: "Después", en: "Then" }, text: { es: "Qué hace con ello.", en: "What it does with it." } },
    { name: { es: "Al final", en: "Finally" }, text: { es: "Qué sale.", en: "What comes out." } },
  ],
  choices: [
    { name: { es: "Una decisión", en: "A decision" }, text: { es: "Qué elegí y por qué.", en: "What I chose, and why." } },
    { name: { es: "Otra", en: "Another" }, text: { es: "Qué elegí y por qué.", en: "What I chose, and why." } },
  ],
  limits: { es: "Lo que no hace todavía.", en: "What it does not do yet." },
  stack: ["claude-code"],
  figure: { es: "Qué representa la figura de acero.", en: "What the steel figure stands for." },
};
