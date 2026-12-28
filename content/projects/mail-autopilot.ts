import type { Work } from "./types";

export const mailAutopilot: Work = {
  id: "mail-autopilot",
  name: { es: "Correo en piloto automático", en: "Email on autopilot" },
  line: { es: "Cada día lee mi correo y me deja un resumen escrito con IA.", en: "Reads my email every day and leaves me an AI-written summary." },
  place: "own",
  where: { es: "Automatización personal", en: "Personal automation" },
  fields: ["automation", "ai"],
  state: "building",
  from: "2026-10",
  pain: { area: "repeat", es: "El correo se come la primera hora del día.", en: "Email eats up the first hour of the day." },
  before: { es: "Revisar el correo cada día, por si había algo importante.", en: "Checking email every day, in case something mattered." },
  now: { es: "Un solo resumen al día, en la propia bandeja.", en: "One summary a day, in the inbox itself." },
  problem: {
    es: "Mirar todo el correo para no perderse uno importante se come horas que deberían ir a construir cosas.",
    en: "Reading all your email so as not to miss the one that matters eats hours that should go into building things.",
  },
  built: [
    {
      es: "Un flujo de n8n que recoge el correo del día, se lo pasa a Claude y me devuelve el resumen en la propia bandeja. Fue mi primera automatización con n8n.",
      en: "An n8n workflow that collects the day's email, hands it to Claude and delivers the summary to my own inbox. It was my first n8n automation.",
    },
  ],
  steps: [
    { name: { es: "Un reloj lo despierta", en: "A clock wakes it up" }, text: { es: "Una vez al día, sin que yo haga nada.", en: "Once a day, without me doing anything." } },
    { name: { es: "Recoge", en: "It collects" }, text: { es: "Los correos del día, con la cuenta de Gmail.", en: "The day's messages, from the Gmail account." } },
    { name: { es: "Resume", en: "It sums up" }, text: { es: "Claude deja el día en unas pocas líneas.", en: "Claude gets the day down to a few lines." } },
    { name: { es: "Entrega", en: "It delivers" }, text: { es: "Llega como un correo más, que se lee en el móvil.", en: "It arrives as one more email, easy to read on a phone." } },
  ],
  choices: [
    {
      name: { es: "Lee, no contesta", en: "It reads, it does not reply" },
      text: { es: "Contestar en mi nombre es otra cosa. El flujo resume, y las respuestas las escribo yo.", en: "Replying on my behalf is another matter. The workflow sums up, and I write the answers." },
    },
    {
      name: { es: "Piezas que ya existen", en: "Parts that already exist" },
      text: { es: "Para esto no hacía falta una aplicación: basta un flujo visual, que se entiende de un vistazo y se cambia sin programar.", en: "This did not need an app: a visual workflow is enough, easy to follow and to change without coding." },
    },
  ],
  next: { es: "En construcción: una búsqueda diaria de prácticas con avisos por Telegram.", en: "In progress: a daily internship search with Telegram alerts." },
  stack: ["n8n", "llm-apis", "automation", { label: "Gmail" }],
  figure: { es: "Un montón de correos que entra en un solo sobre.", en: "A pile of messages that goes into a single envelope." },
  demo: "digest",
};
