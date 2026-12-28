import type { Work } from "./types";

export const payoutSystem: Work = {
  id: "payout-system",
  name: { es: "Sistema de pagos para eventos", en: "Event payout system" },
  line: { es: "Automatiza los pagos a artistas, salas y staff. El ciclo dura un 80\u00a0% menos.", en: "Settles payments to artists, venues and staff by itself. The cycle is 80% shorter." },
  place: "company",
  where: { es: "Classy Night Society", en: "Classy Night Society" },
  fields: ["automation"],
  state: "done",
  when: { es: "Entre 2024 y 2025", en: "Between 2024 and 2025" },
  pain: { area: "money", es: "Pagamos a mucha gente, cada uno con su acuerdo, y se calcula a mano.", en: "We pay a lot of people, each on their own deal, and work it out by hand." },
  before: { es: "Cada pago se liquidaba a mano.", en: "Every payout was settled by hand." },
  now: { es: "El sistema los calcula y el ciclo de pagos dura un 80\u00a0% menos.", en: "The system works them out and the payment cycle is 80% shorter." },
  problem: {
    es: "Después de cada evento hay que pagar a mucha gente, cada uno con su acuerdo. Hacer esas cuentas a mano es lento, y un error se nota enseguida: es el dinero de otra persona.",
    en: "After every event many people have to be paid, each with their own deal. Doing those sums by hand is slow, and a mistake shows right away: it is someone else's money.",
  },
  built: [
    {
      es: "Un sistema en Excel con VBA que toma los datos del evento, aplica las condiciones de cada artista, sala y persona del staff y deja la liquidación hecha. Lo construí siendo Event Manager, mientras organizaba los eventos.",
      en: "An Excel and VBA system that takes the event's data, applies the terms of each artist, venue and staff member and leaves the settlement done. I built it as Event Manager, while running the events.",
    },
  ],
  steps: [
    { name: { es: "Entran los datos", en: "Data goes in" }, text: { es: "Los del evento, una sola vez.", en: "The event's data, once." } },
    { name: { es: "Se aplica cada acuerdo", en: "Every deal is applied" }, text: { es: "Artistas, salas y staff, cada uno con sus condiciones.", en: "Artists, venues and staff, each with their own terms." } },
    { name: { es: "Sale la liquidación", en: "The settlement comes out" }, text: { es: "Lista para pagar.", en: "Ready to pay." } },
  ],
  choices: [
    {
      name: { es: "Excel, porque bastaba", en: "Excel, because it was enough" },
      text: { es: "No todo pide una aplicación. Esto se resolvía con una hoja y algo de VBA, y así se hizo.", en: "Not everything calls for an app. This could be solved with a workbook and some VBA, so that is what I built." },
    },
    {
      name: { es: "Premiar el margen, no el volumen", en: "Reward margin, not volume" },
      text: { es: "En el mismo puesto rediseñé el modelo de comisiones del equipo comercial, para que premiara vender bien y no solo vender mucho.", en: "In the same job I redesigned the sales team's commission model, so that it rewarded selling well and not just selling a lot." },
    },
  ],
  figures: [{ prefix: "−", value: 80, suffix: { en: "%", es: "\u00a0%" }, label: { es: "duración del ciclo de pagos", en: "length of the payment cycle" } }],
  stack: ["excel-vba", "operations"],
  figure: { es: "El ciclo de pagos antes y después: la segunda columna mide un 20\u00a0% de la primera.", en: "The payment cycle before and after: the second column is 20% of the first." },
  demo: "byhand",
};
