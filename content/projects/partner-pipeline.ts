import type { Work } from "./types";

export const partnerPipeline: Work = {
  id: "partner-pipeline",
  name: { es: "Embudo de captación", en: "Partner pipeline" },
  line: { es: "En qué punto está cada contacto, por zonas, y a cuál le falta el siguiente paso.", en: "Where every contact stands, by area, and which ones are missing a next step." },
  place: "prophero",
  where: { es: "PropHero", en: "PropHero" },
  fields: ["data"],
  leg: "find",
  state: "review",
  from: "2026-12",
  pain: { area: "track", es: "Hay contactos esperando respuesta y no sabemos cuáles.", en: "There are contacts waiting for an answer and we do not know which ones." },
  before: { es: "El seguimiento era una hoja de cálculo que había que saber leer.", en: "Tracking was a spreadsheet you had to know how to read." },
  now: { es: "El embudo, el mapa y las dos últimas semanas se ven de un vistazo.", en: "The funnel, the map and the last two weeks are clear at a glance." },
  problem: {
    es: "Varias personas contactan a la vez con posibles socios en distintas zonas. Con todo en una hoja cuesta ver dónde se atasca el proceso y quién espera una respuesta.",
    en: "Several people contact possible partners in different areas at the same time. With everything in one sheet it is hard to see where the process gets stuck and who is waiting for an answer.",
  },
  built: [
    {
      es: "Un panel con el embudo por etapas, un mapa de las zonas, la ficha de cada contacto y el resumen de la quincena, listo para copiarlo y mandarlo por correo.",
      en: "A dashboard with the funnel by stage, a map of the areas, a card for each contact and a summary of the fortnight, ready to copy and send by email.",
    },
  ],
  role: { es: "Diseño, desarrollo con Claude Code, manual y las primeras rondas de cambios con el equipo.", en: "Design, build with Claude Code, manual and the first rounds of changes with the team." },
  steps: [
    { name: { es: "Una definición por etapa", en: "One definition per stage" }, text: { es: "Contactado es quien tiene fecha de primer contacto. Sin fecha, no cuenta.", en: "Contacted means having a first-contact date. No date, no count." } },
    { name: { es: "El embudo, por zonas", en: "The funnel, by area" }, text: { es: "Cuántos hay en cada etapa, en total y en cada provincia.", en: "How many there are at each stage, overall and in each province." } },
    { name: { es: "Lo que falta, delante", en: "What is missing comes first" }, text: { es: "Los contactos sin próximo paso salen señalados.", en: "Contacts with no next step are flagged." } },
    { name: { es: "La quincena, resumida", en: "The fortnight, summed up" }, text: { es: "Contactos nuevos frente al objetivo, y qué ha avanzado.", en: "New contacts against the target, and what moved forward." } },
  ],
  choices: [
    {
      name: { es: "Enseña, no escribe a nadie", en: "It shows, it contacts nobody" },
      text: { es: "No guarda teléfonos ni correos y no manda nada por su cuenta. El trato lo lleva una persona.", en: "It stores no phone numbers or emails and sends nothing on its own. A person handles the relationship." },
    },
    {
      name: { es: "Antes de pintar, preguntar", en: "Ask before drawing" },
      text: { es: "Había duplicados, fechas raras y etapas sin definir. Los apunté como preguntas para su dueño en vez de arreglarlos por mi cuenta.", en: "There were duplicates, odd dates and undefined stages. I wrote them down as questions for their owner instead of fixing them on my own." },
    },
    {
      name: { es: "Pensado para cambiar de fuente", en: "Built to change sources" },
      text: { es: "Hoy sale de una hoja. Si mañana hay un CRM, cambia la lectura y las pantallas se quedan.", en: "Today it comes from a sheet. If there is a CRM tomorrow, the reading changes and the screens stay." },
    },
  ],
  limits: { es: "Trabaja con una foto fija de los datos: el siguiente paso es que los lea en vivo.", en: "It works from a snapshot of the data: the next step is reading it live." },
  stack: ["nextjs", { label: "TypeScript" }, { label: "Vercel" }, "claude-code"],
  figure: { es: "Un embudo de cinco anillos: en cada uno quedan menos bolas, y mejores.", en: "A funnel of five rings: each one holds fewer beads, and better ones." },
  demo: "funnel",
};
