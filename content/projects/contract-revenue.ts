import type { Work } from "./types";

export const contractRevenue: Work = {
  id: "contract-revenue",
  name: { es: "Ingresos según contrato", en: "Revenue by contract" },
  line: { es: "Recalcula el ingreso de cada venta con las reglas de su contrato y lo compara con las otras fuentes.", en: "Recomputes the revenue of every sale from its contract's rules and compares it with the other sources." },
  place: "prophero",
  where: { es: "PropHero", en: "PropHero" },
  fields: ["data", "automation"],
  leg: "collect",
  state: "review",
  from: "2026-11",
  pain: { area: "money", es: "Para comprobar una cifra hay que abrir el contrato y rehacer la cuenta.", en: "To check a figure, someone has to open the contract and redo the sum." },
  before: { es: "Comprobar una cifra era abrir el contrato y rehacer la cuenta.", en: "Checking a figure meant opening the contract and redoing the sum." },
  now: { es: "La cuenta se rehace sola cada hora y la diferencia queda a la vista.", en: "The sum redoes itself every hour and the difference is there to see." },
  problem: {
    es: "Cada contrato reparte el dinero a su manera. Para saber cuánto corresponde a una venta hay que leerlo, aplicar sus condiciones y mirar si coincide con lo que dicen las demás fuentes.",
    en: "Every contract splits the money its own way. To know what a sale should bring in, you have to read it, apply its terms and see whether it matches what the other sources say.",
  },
  built: [
    {
      es: "El segundo bloque del cuadro de ingresos. Traduce las condiciones de cada contrato a reglas, las aplica venta a venta y pone el resultado al lado de las otras dos cifras.",
      en: "The second block of the revenue dashboard. It turns each contract's terms into rules, applies them sale by sale and puts the result next to the other two figures.",
    },
  ],
  role: { es: "Leer los contratos, escribir las reglas con quien los conoce, y construirlo con Claude Code.", en: "Reading the contracts, writing the rules with the people who know them, and building it with Claude Code." },
  steps: [
    { name: { es: "Del contrato a la regla", en: "From contract to rule" }, text: { es: "Cada condición se escribe una vez y se aplica siempre igual.", en: "Each term is written once and always applied the same way." } },
    { name: { es: "Venta a venta", en: "Sale by sale" }, text: { es: "La regla se aplica a cada operación, no a un total.", en: "The rule is applied to each deal, not to a total." } },
    { name: { es: "Tres cifras juntas", en: "Three figures together" }, text: { es: "La calculada, la de la base de datos y la del equipo, en la misma fila.", en: "The computed one, the database's and the team's, on the same row." } },
    { name: { es: "La diferencia, explicada", en: "The difference, explained" }, text: { es: "Se ve de qué condición sale, para corregirla en su origen.", en: "You see which term it comes from, so it can be fixed at the source." } },
  ],
  choices: [
    {
      name: { es: "Manda el contrato", en: "The contract rules" },
      text: { es: "Cuando dos cifras no coincidían, la pregunta no era cuál gustaba más, sino qué se firmó. La cifra principal es la que sale de aplicarlo.", en: "When two figures disagreed, the question was not which one looked better but what had been signed. The main figure is the one that comes from applying it." },
    },
    {
      name: { es: "Las dudas, por escrito y con dueño", en: "Doubts in writing, with an owner" },
      text: { es: "Lo que no estaba claro en un contrato quedó en una lista con su pregunta y la persona que la puede contestar.", en: "Whatever was unclear in a contract went on a list with its question and the person who can answer it." },
    },
    {
      name: { es: "Una hoja menos", en: "One spreadsheet fewer" },
      text: { es: "Empezó leyendo una hoja hecha a mano. Cuando las reglas funcionaron, la quité.", en: "It started by reading a hand-made sheet. Once the rules worked, I removed it." },
    },
  ],
  limits: { es: "Está en validación: en una parte de las ventas la cuenta ya coincide al euro, y el resto se está revisando contrato a contrato.", en: "It is being validated: for part of the sales the sum already matches to the euro, and the rest is being reviewed contract by contract." },
  stack: ["nextjs", { label: "TypeScript" }, "supabase", { label: "Airtable" }, { label: "Google Sheets" }, "claude-code"],
  figure: { es: "Una balanza: a un lado la cifra calculada; al otro, la registrada.", en: "A balance: the computed figure on one side, the recorded one on the other." },
  demo: "rules",
};
