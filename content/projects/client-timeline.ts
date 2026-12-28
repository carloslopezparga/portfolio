import type { Work } from "./types";

export const clientTimeline: Work = {
  id: "client-timeline",
  name: { es: "Plazos para el cliente", en: "Client timeline" },
  line: { es: "Calcula las fechas que se le dan a un cliente a partir de las de la obra, listas para copiar.", en: "Works out the dates a client is given from those of the building work, ready to copy." },
  place: "prophero",
  where: { es: "PropHero", en: "PropHero" },
  fields: ["automation"],
  leg: "sell",
  state: "review",
  from: "2026-12",
  pain: { area: "repeat", es: "Las fechas que damos a cada cliente se calculan a mano, una por una.", en: "The dates we give each client are worked out by hand, one by one." },
  before: { es: "Las fechas del documento para el cliente se ponían a mano.", en: "The dates in the client's document were filled in by hand." },
  now: { es: "Salen calculadas en la ficha del proyecto, con su origen y un botón para copiarlas.", en: "They come already worked out on the project's page, with their source and a button to copy them." },
  problem: {
    es: "Cuando se vende una vivienda, el cliente recibe un documento con plazos: cuándo acaba la obra, cuándo estará el papeleo y cuándo habrá luz y agua. Unos dependen de otros, así que si la obra se mueve hay que rehacerlos.",
    en: "When a home is sold, the client gets a document with dates: when the work ends, when the paperwork will be ready and when there will be power and water. Some depend on others, so if the work moves they have to be redone.",
  },
  built: [
    {
      es: "Una tarjeta dentro de la herramienta de lanzamientos que calcula esas fechas con una regla escrita una sola vez, dice de dónde sale cada una y las copia con el formato del documento.",
      en: "A card inside the launch tool that works out those dates with a rule written only once, says where each one comes from and copies them in the document's format.",
    },
    {
      es: "La segunda parte, que el documento se rellene solo a partir de una plantilla, está escrita y probada con datos inventados.",
      en: "The second part, a document that fills itself in from a template, is written and tested with made-up data.",
    },
  ],
  role: { es: "Leer los documentos que ya se mandaban, sacar la regla, y construirlo con Claude Code.", en: "Reading the documents already being sent, working out the rule, and building it with Claude Code." },
  steps: [
    { name: { es: "Coge la fecha real, o la prevista", en: "It takes the real date, or the planned one" }, text: { es: "Si la obra aún no ha acabado usa la prevista, y lo marca.", en: "If the work has not ended yet it uses the planned one, and marks it." } },
    { name: { es: "Aplica la regla", en: "It applies the rule" }, text: { es: "Cada plazo son unos días contados desde esa fecha.", en: "Each deadline is a number of days counted from that date." } },
    { name: { es: "Avisa si algo no encaja", en: "It warns if something does not fit" }, text: { es: "Falta un dato, o algo saldría antes de que acabe la obra.", en: "A date is missing, or something would come before the work ends." } },
    { name: { es: "Se copia y se pega", en: "Copy and paste" }, text: { es: "Un botón deja el bloque entero listo para el documento.", en: "One button leaves the whole block ready for the document." } },
  ],
  choices: [
    {
      name: { es: "Días de calendario, no horas", en: "Calendar days, not hours" },
      text: { es: "Sumar sesenta días en horas daba un día menos al cruzar un cambio de hora. Ahora suma fechas.", en: "Adding sixty days as hours came out a day short when it crossed a clock change. Now it adds dates." },
    },
    {
      name: { es: "Si la fecha es de otro sitio, lo dice", en: "If the date comes from elsewhere, it says so" },
      text: { es: "Un proyecto en venta no tiene obra propia: la toma del edificio al que está vinculado, y la tarjeta lo cuenta.", en: "A project for sale has no building work of its own: it takes the date from the building it is linked to, and the card says so." },
    },
    {
      name: { es: "Primero a la vista, después automático", en: "First in view, then automatic" },
      text: { es: "Mientras las fechas se copian a mano se puede comprobar la regla. Rellenar el documento solo viene después, cuando ya nadie dude de ella.", en: "While the dates are copied by hand, the rule can be checked. A document that fills itself in comes later, once nobody doubts it." },
    },
  ],
  limits: { es: "Falta que quien lleva las ventas confirme los plazos y la plantilla. No cambia documentos ya enviados.", en: "Whoever runs the sales still has to confirm the deadlines and the template. It does not change documents already sent." },
  stack: ["nextjs", { label: "TypeScript" }, { label: "Airtable" }, { label: "Google Apps Script" }, { label: "Playwright" }, "claude-code"],
  figure: { es: "Un año, con una bola por día. Encendidos, los que van del fin de la obra a la fecha del cliente.", en: "A year, one bead per day. Lit, the ones between the end of the work and the client's date." },
  demo: "days",
};
