import type { Work } from "./types";

export const machinedPart: Work = {
  id: "machined-part",
  name: { es: "Una pieza en acero 316L", en: "A part in 316L steel" },
  line: { es: "Del plano al coste: el proceso completo para fabricar una pieza de acero inoxidable.", en: "From drawing to cost: the full process to manufacture a stainless-steel part." },
  place: "university",
  where: { es: "Fabricación, ETSII-UPM", en: "Manufacturing, ETSII-UPM" },
  fields: ["engineering"],
  leg: "part",
  state: "done",
  pain: { area: "decide", es: "Tenemos el plano, pero no sabemos cuánto costaría la pieza.", en: "We have the drawing, but no idea what the part would cost." },
  before: { es: "Un plano dice cómo tiene que quedar la pieza, no cómo se hace.", en: "A drawing says what the part should look like, not how to make it." },
  now: { es: "Cuatro fases definidas, con sus planos, sus tiempos y su coste.", en: "Four defined phases, with their drawings, times and cost." },
  problem: {
    es: "Decidir cómo se fabrica una pieza es elegir en cadena: qué máquina, qué herramienta, a qué velocidad y en qué orden. Cada elección cambia el tiempo y el coste de las demás.",
    en: "Deciding how to make a part is a chain of choices: which machine, which tool, how fast and in what order. Every choice changes the time and cost of the others.",
  },
  built: [
    {
      es: "El proceso en cuatro fases, con los planos de cada una y un libro de Excel con las fórmulas vivas: si cambia una velocidad de corte, cambian los tiempos y el coste por pieza.",
      en: "The process in four phases, with drawings for each and an Excel workbook with live formulas: change a cutting speed and the times and the cost per part follow.",
    },
  ],
  steps: [
    { name: { es: "Leer el plano", en: "Read the drawing" }, text: { es: "Material, tolerancias y superficies que mandan.", en: "Material, tolerances and the surfaces that matter most." } },
    { name: { es: "Dividir en fases", en: "Split into phases" }, text: { es: "Cuatro, cada una con su sujeción.", en: "Four, each with its own clamping." } },
    { name: { es: "Calcular", en: "Work it out" }, text: { es: "Velocidades, avances y tiempos de corte.", en: "Speeds, feeds and cutting times." } },
    { name: { es: "Poner precio", en: "Price it" }, text: { es: "Material, máquina, herramienta y mano de obra, por pieza.", en: "Material, machine, tools and labour, per part." } },
  ],
  choices: [
    {
      name: { es: "Fórmulas, no números", en: "Formulas, not numbers" },
      text: { es: "El libro calcula, no copia resultados. Así se puede preguntar «¿y si…?» sin rehacer la cuenta.", en: "The workbook calculates instead of holding pasted results. That way you can ask “what if…?” without redoing the sum." },
    },
    {
      name: { es: "El 316L manda", en: "316L calls the shots" },
      text: { es: "Es un acero inoxidable que se endurece al cortarlo, y obliga a elegir bien la velocidad y el avance.", en: "It is a stainless steel that hardens as you cut it, so speed and feed have to be chosen with care." },
    },
  ],
  figures: [
    { value: 4, label: { es: "fases, cada una con su plano", en: "phases, each with its drawing" } },
    { prefix: { es: "~", en: "~€" }, value: 12, suffix: { es: "\u00a0€", en: "" }, label: { es: "coste de cada pieza", en: "cost of each part" } },
  ],
  source: { es: "Del trabajo de la asignatura de Fabricación: un coste calculado, no el de un taller.", en: "From the Manufacturing course project: a calculated cost, not a workshop's quote." },
  stack: [{ label: "Excel" }, { label: "CAD" }],
  demo: "cutting",
  figure: { es: "La misma pieza en sus cuatro fases, del cilindro en bruto a la pieza acabada.", en: "The same part in its four phases, from raw cylinder to finished piece." },
};
