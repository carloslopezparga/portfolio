import type { Work } from "./types";

export const weeklyReport: Work = {
  id: "weekly-report",
  name: { es: "Informe semanal de proyectos", en: "Weekly project report" },
  line: { es: "Reúne las novedades de cada proyecto, redacta el informe y lo envía cada lunes.", en: "Gathers every project's updates, drafts the report and sends it every Monday." },
  place: "prophero",
  where: { es: "PropHero", en: "PropHero" },
  fields: ["automation", "ai"],
  leg: "run",
  state: "live",
  from: "2026-11",
  pain: { area: "repeat", es: "Cada semana alguien pierde una mañana escribiendo el informe.", en: "Every week someone loses a morning writing the report." },
  before: { es: "El informe se montaba a mano cada semana.", en: "The report was put together by hand every week." },
  now: { es: "Sale solo cada lunes, y hasta el último momento se puede corregir o parar.", en: "It goes out by itself every Monday, and can be edited or stopped until the last moment." },
  problem: {
    es: "Contar cómo va cada proyecto es leer las notas de todos, resumirlas y escribir un correo. Cada semana, y a mano.",
    en: "Telling people where every project stands means reading everyone's notes, summing them up and writing an email. Every week, by hand.",
  },
  built: [
    {
      es: "Una herramienta web que lleva la semana entera: abre el ciclo, avisa a quien falta por actualizar, lee las notas de Airtable, las resume con IA y prepara el correo. Quien lo firma puede corregirlo, pararlo o adelantarlo desde la propia herramienta.",
      en: "A web tool that runs the whole week: it opens the cycle, nudges whoever still has to update, reads the notes in Airtable, sums them up with AI and prepares the email. Whoever signs it can edit it, stop it or send it early from the tool itself.",
    },
  ],
  role: {
    es: "Los requisitos con quien hacía el informe, el diseño, el desarrollo con Claude Code y la puesta en marcha.",
    en: "The requirements with the people who wrote the report, the design, the build with Claude Code and the launch.",
  },
  steps: [
    { name: { es: "Se abre la semana", en: "The week opens" }, text: { es: "Una persona valida qué proyectos entran.", en: "A person confirms which projects are in." } },
    { name: { es: "Avisa a quien falta", en: "It nudges who is missing" }, text: { es: "Un mensaje en Slack con los proyectos que siguen sin novedades.", en: "A Slack message with the projects that still have no update." } },
    { name: { es: "Lee y resume", en: "It reads and sums up" }, text: { es: "Deja cada nota en una o dos frases, sin añadir nada que no esté en ella.", en: "Each note becomes one or two sentences, with nothing that was not in it." } },
    { name: { es: "Se revisa", en: "It gets reviewed" }, text: { es: "El borrador llega por Slack y por correo, con un enlace para corregirlo.", en: "The draft arrives by Slack and email, with a link to edit it." } },
    { name: { es: "Se envía", en: "It goes out" }, text: { es: "El lunes sale solo, desde la cuenta de quien lo firma.", en: "On Monday it sends itself, from the account of whoever signs it." } },
  ],
  choices: [
    {
      name: { es: "El correo no depende de la IA", en: "The email does not depend on the AI" },
      text: { es: "Si el modelo falla, o si alguien cambia la nota después del resumen, sale la nota original. El informe llega siempre.", en: "If the model fails, or someone edits the note after it was summed up, the original note goes out. The report always arrives." },
    },
    {
      name: { es: "Un resumen no puede inventar", en: "A summary cannot make things up" },
      text: { es: "Solo usa lo que dice la nota, con sus fechas y sus matices. Los primeros se compararon uno a uno con el original.", en: "It only uses what the note says, dates and nuances included. The first ones were checked one by one against the original." },
    },
    {
      name: { es: "Un reloj puntual", en: "A clock that is on time" },
      text: { es: "El planificador que usaba al principio llegaba hasta una hora tarde. Moví la comprobación a la base de datos y ahora se lanza cada cinco minutos.", en: "The scheduler I started with could be up to an hour late. I moved the check into the database and it now runs every five minutes." },
    },
    {
      name: { es: "Un botón que lo para todo", en: "One switch that stops everything" },
      text: { es: "Una pausa general corta los avisos y los envíos sin tocar el código.", en: "A general pause stops every reminder and every send without touching the code." },
    },
  ],
  limits: { es: "No decide nada: ordena, redacta y avisa. Lo que se envía lo puede cambiar una persona.", en: "It decides nothing: it sorts, drafts and reminds. A person can change what goes out." },
  stack: ["nextjs", "supabase", { label: "Airtable" }, "llm-apis", { label: "Slack" }, { label: "Gmail" }, { label: "Vercel" }, "claude-code"],
  figure: { es: "Notas sueltas que acaban ordenadas en una página.", en: "Loose notes that end up in order on a page." },
  demo: "report",
};
