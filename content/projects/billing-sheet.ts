import type { Work } from "./types";

export const billingSheet: Work = {
  id: "billing-sheet",
  name: { es: "De la hoja a la factura", en: "From sheet to invoice" },
  line: { es: "Lleva las cifras de cada proyecto a la tabla con la que se factura, y comprueba que suman.", en: "Carries each project's figures to the table used for billing, and checks that they add up." },
  place: "prophero",
  where: { es: "PropHero", en: "PropHero" },
  fields: ["data", "automation"],
  leg: "collect",
  state: "prototype",
  from: "2026-12",
  pain: { area: "money", es: "Antes de facturar, las cifras se copian a mano de una hoja a otra.", en: "Before billing, the figures are copied by hand from one sheet to another." },
  before: { es: "Un documento con una pestaña por proyecto, rellenada aparte, y notas sueltas sobre qué facturar.", en: "A document with one tab per project, filled in separately, and loose notes about what to bill." },
  now: { es: "En el piloto, la fila se rellena sola desde la hoja del proyecto y dos controles dicen si suma.", en: "In the pilot, the row fills itself in from the project's sheet and two checks say whether it adds up." },
  problem: {
    es: "Para facturar una reforma hacen falta una docena de partidas que ya están en la hoja financiera del proyecto. Pasarlas a otro documento es trabajo repetido, y las instrucciones de cada factura vivían en notas de texto.",
    en: "Billing a renovation takes a dozen items that are already in the project's financial sheet. Moving them to another document is repeated work, and the instructions for each invoice lived in text notes.",
  },
  built: [
    {
      es: "Primero, el estudio: qué tiene cada pestaña, de dónde sale cada columna y qué dicen las notas, que son muchas pero de pocas clases. Después, un piloto con un proyecto nuevo: una fila que lee la hoja financiera con fórmulas y un control que comprueba la suma.",
      en: "First, the study: what each tab holds, where each column comes from and what the notes say, which are many but of few kinds. Then, a pilot with one new project: a row that reads the financial sheet through formulas and a check on the total.",
    },
  ],
  role: { es: "El estudio, el piloto y la propuesta, con ayuda de Claude.", en: "The study, the pilot and the proposal, with help from Claude." },
  steps: [
    { name: { es: "Inventario", en: "Inventory" }, text: { es: "Qué hay en cada pestaña, cuáles están rotas y qué columnas se repiten.", en: "What each tab holds, which ones are broken and which columns repeat." } },
    { name: { es: "Cada columna, con su origen", en: "Every column, with its source" }, text: { es: "Se casa con su línea en la hoja financiera. Las que no la tienen quedan como pregunta.", en: "It is matched to its line in the financial sheet. The ones without a match become a question." } },
    { name: { es: "La fila lee el origen", en: "The row reads the source" }, text: { es: "Si una cifra cambia en la hoja, cambia en la tabla.", en: "If a figure changes in the sheet, it changes in the table." } },
    { name: { es: "El control", en: "The check" }, text: { es: "Dos sumas hechas por caminos distintos que tienen que dar el total del proyecto.", en: "Two sums made in different ways that must both give the project's total." } },
  ],
  choices: [
    {
      name: { es: "Cuadrar sirve para encontrar", en: "Adding up is how you find things" },
      text: { es: "La primera suma no daba. Faltaban unos gastos pequeños que la hoja apunta más abajo, fuera del bloque: sin el control nadie los habría echado en falta.", en: "The first sum was off. It was missing some small costs that the sheet lists further down, outside the block: without the check nobody would have noticed." },
    },
    {
      name: { es: "Una fórmula antes que un programa", en: "A formula before a program" },
      text: { es: "Entre dos hojas basta con que una lea a la otra. No todo necesita una herramienta nueva.", en: "Between two sheets, it is enough for one to read the other. Not everything needs a new tool." },
    },
    {
      name: { es: "Sin tocar los originales", en: "The originals stay as they are" },
      text: { es: "El piloto vive en una copia. El documento de verdad no cambia hasta que lo aprueben quienes facturan con él.", en: "The pilot lives in a copy. The real document does not change until the people who bill with it approve." },
    },
  ],
  limits: { es: "Es un piloto con un solo proyecto y falta que lo valide Finanzas.", en: "It is a pilot with a single project, and Finance has yet to validate it." },
  next: { es: "Convertir las clases de notas en columnas fijas, para que ninguna instrucción dependa de leer un texto.", en: "Turn the kinds of notes into fixed columns, so that no instruction depends on reading a text." },
  stack: [{ label: "Google Sheets" }, { label: "Excel" }, "claude-code"],
  figure: { es: "Cada línea de una hoja viaja por su hilo hasta su columna. Encendidas, las dos que faltaban en la suma.", en: "Each line of a sheet travels along its thread to its column. Lit, the two that were missing from the sum." },
  demo: "control",
};
