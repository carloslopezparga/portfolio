import type { Work } from "./types";

export const revenueDashboard: Work = {
  id: "revenue-dashboard",
  name: { es: "Cuadro de ingresos", en: "Revenue dashboard" },
  line: { es: "Lo facturado, lo cobrado y lo pendiente, cruzado con Finanzas.", en: "What is billed, collected and outstanding, matched against Finance." },
  place: "prophero",
  where: { es: "PropHero", en: "PropHero" },
  fields: ["data"],
  leg: "collect",
  state: "review",
  from: "2026-11",
  pain: { area: "money", es: "Nuestra hoja dice una cosa y la de Finanzas, otra.", en: "Our spreadsheet says one thing and Finance's says another." },
  before: { es: "Para cuadrar dos hojas había que ponerlas una al lado de la otra.", en: "Reconciling two spreadsheets meant putting them side by side." },
  now: { es: "Las dos se leen solas y cada diferencia sale como un aviso.", en: "Both are read automatically and every difference shows up as an alert." },
  problem: {
    es: "El equipo de obra nueva lleva sus facturas en una hoja maestra y Finanzas lleva los cobros por su lado. Cuando una factura está pagada en un sitio y pendiente en el otro, alguien tiene que darse cuenta.",
    en: "The new-build team keeps its invoices in a master sheet and Finance tracks collections on its side. When an invoice is paid in one place and pending in the other, someone has to notice.",
  },
  built: [
    {
      es: "Un panel que lee la hoja maestra cada hora y los cobros de Finanzas cada día, los cruza factura a factura y enseña lo facturado, lo cobrado, lo vencido y la previsión por meses.",
      en: "A dashboard that reads the master sheet every hour and Finance's collections every day, matches them invoice by invoice and shows what is billed, collected, overdue and forecast by month.",
    },
  ],
  role: { es: "Requisitos, diseño, desarrollo con Claude Code y las rondas de cambios con quien lo usa.", en: "Requirements, design, build with Claude Code and the rounds of changes with the people who use it." },
  steps: [
    { name: { es: "Lee las dos fuentes", en: "It reads both sources" }, text: { es: "Cada una a su ritmo, con una segunda lectura por si la primera falla.", en: "Each at its own pace, with a second read in case the first one fails." } },
    { name: { es: "Las cruza", en: "It matches them" }, text: { es: "Factura a factura, no por totales: así se ve dónde está la diferencia.", en: "Invoice by invoice, not by totals, so you can see where the difference is." } },
    { name: { es: "Avisa", en: "It alerts" }, text: { es: "Cada diferencia se asigna a quien la puede resolver y se cierra sola cuando las dos fuentes coinciden.", en: "Each difference goes to whoever can settle it, and closes itself once both sources agree." } },
    { name: { es: "Prevé", en: "It looks ahead" }, text: { es: "Lo facturado y lo previsto, en la misma tabla y con las mismas columnas.", en: "Billed and forecast in the same table, with the same columns." } },
  ],
  choices: [
    {
      name: { es: "Primero, dudar de la herramienta", en: "Doubt the tool first" },
      text: { es: "Dos totales no cuadraban con la hoja. El fallo era mío: la herramienta sumaba juntos conceptos distintos. Lo corregí y los dejé separados, como en el original.", en: "Two totals did not match the sheet. The mistake was mine: the tool was adding different items together. I fixed it and kept them apart, as in the original." },
    },
    {
      name: { es: "Barras, porque se leen mejor", en: "Bars, because they read better" },
      text: { es: "Las primeras gráficas eran de líneas y a quien las usaba no le decían mucho. Las cambié todas por barras.", en: "The first charts were lines, and they did not say much to the people using them. I changed them all to bars." },
    },
    {
      name: { es: "Entra solo quien debe", en: "Only the right people get in" },
      text: { es: "Se abre con la cuenta de la empresa. Desde fuera no se ve nada.", en: "It opens with the company account. Nothing is visible from outside." },
    },
  ],
  limits: { es: "Está en validación: funciona con datos reales, y sus usuarios están revisando que cada cifra sea la que esperan.", en: "It is being validated: it runs on real data, and its users are checking that every figure is the one they expect." },
  stack: ["nextjs", "supabase", { label: "Google Sheets" }, { label: "Vercel" }, "claude-code"],
  figure: { es: "Dos filas de barras que deberían ser iguales. La encendida es la que no cuadra.", en: "Two rows of bars that should be the same. The lit one is the one that does not match." },
  demo: "match",
};
