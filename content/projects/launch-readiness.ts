import type { Work } from "./types";

export const launchReadiness: Work = {
  id: "launch-readiness",
  name: { es: "Preparación de lanzamientos", en: "Launch readiness" },
  line: { es: "Dice qué le falta a cada proyecto para salir al mercado y si va a llegar a su fecha.", en: "Shows what each project still needs before it goes to market, and whether it will make its date." },
  place: "prophero",
  where: { es: "PropHero", en: "PropHero" },
  fields: ["automation", "data"],
  leg: "sell",
  state: "live",
  from: "2026-11",
  pain: { area: "track", es: "No sabemos qué falta para lanzar, ni si llegamos a la fecha.", en: "We do not know what is missing before launch, or whether we will make the date." },
  before: { es: "Lo que sabía cada equipo estaba en su hoja.", en: "What each team knew was in its own spreadsheet." },
  now: { es: "Todo se ve en un sitio, que se actualiza solo cada mañana.", en: "It all shows in one place, updated by itself every morning." },
  problem: {
    es: "Antes de salir a la venta, un proyecto tiene que cumplir una lista larga de puntos que dependen de varios equipos. Saber cuánto faltaba, y si daba tiempo, obligaba a mirar en muchos sitios.",
    en: "Before it goes on sale, a project has to tick off a long list of points that depend on several teams. Knowing how much was left, and whether there was time, meant looking in many places.",
  },
  built: [
    {
      es: "Una herramienta web que lee cada mañana la base de datos y las hojas de los equipos, calcula cuánto le falta a cada proyecto y señala los que van tarde. Cada equipo sigue trabajando en su hoja: la herramienta solo lee.",
      en: "A web tool that reads the database and the teams' spreadsheets every morning, works out how much each project still needs and flags the ones running late. Each team keeps working in its own sheet: the tool only reads.",
    },
  ],
  role: { es: "Requisitos con cada equipo, diseño, desarrollo con Claude Code y un manual para cada uno.", en: "Requirements with each team, design, build with Claude Code and a manual for each of them." },
  steps: [
    { name: { es: "Lee las fuentes", en: "It reads the sources" }, text: { es: "Airtable y las hojas de cada equipo, cada mañana y cuando alguien lo pide.", en: "Airtable and each team's sheets, every morning and on request." } },
    { name: { es: "Cuenta lo que falta", en: "It counts what is left" }, text: { es: "Cada tipo de proyecto tiene su lista. El avance es lo hecho entre lo que aplica.", en: "Each kind of project has its own list. Progress is what is done over what applies." } },
    { name: { es: "Mide el ritmo", en: "It measures the pace" }, text: { es: "Verde, ámbar o rojo, según lo vencido y lo que bloquea la salida.", en: "Green, amber or red, depending on what is overdue and what blocks the launch." } },
    { name: { es: "Guarda lo prometido", en: "It keeps the promise" }, text: { es: "La fecha comprometida se fija una vez, y después se compara con la real.", en: "The committed date is set once and then compared with the real one." } },
  ],
  choices: [
    {
      name: { es: "Si dos fuentes no cuadran, lo dice", en: "If two sources disagree, it says so" },
      text: { es: "No elige por su cuenta: enseña la diferencia y deja escrita la pregunta para quien la puede resolver.", en: "It does not pick one on its own: it shows the difference and drafts the question for whoever can settle it." },
    },
    {
      name: { es: "Lo que decide una persona manda", en: "What a person decides wins" },
      text: { es: "Las hojas pueden marcar un punto como hecho, pero nunca desmarcar lo que alguien ha puesto a mano.", en: "The sheets can tick a point, but never untick what someone has set by hand." },
    },
    {
      name: { es: "Cada cifra explica su cuenta", en: "Every figure explains itself" },
      text: { es: "Al pasar por encima de un indicador se ve cómo se ha calculado. Nadie tiene que fiarse a ciegas.", en: "Hover over an indicator and you see how it was worked out. Nobody has to take it on trust." },
    },
  ],
  figures: [
    { value: 600, suffix: "+", label: { es: "pruebas automáticas del código", en: "automated code tests" } },
    { value: 100, suffix: "+", label: { es: "pruebas de uso en un navegador real", en: "usage tests in a real browser" } },
  ],
  source: { es: "Pruebas que se pasan antes de cada cambio, a diciembre de 2026.", en: "Tests run before every change, as of December 2026." },
  limits: { es: "No corrige datos: las fechas se cambian en su fuente y aquí se ven a la mañana siguiente, o al momento con un botón.", en: "It does not fix data: dates are changed at the source and show here the next morning, or right away with a button." },
  next: { es: "Que cada proyecto lleve su lista en su propia hoja financiera. La lectura ya está a prueba; falta acordar qué puntos la forman.", en: "Having each project carry its list in its own financial sheet. The reading is already on trial; what is left is agreeing on the points." },
  stack: ["nextjs", { label: "TypeScript" }, "supabase", { label: "Airtable" }, { label: "Google Sheets" }, { label: "Playwright" }, { label: "Vercel" }, "claude-code"],
  figure: { es: "Cada columna es un proyecto que se va llenando; el anillo marca cuándo está listo.", en: "Each column is a project filling up; the ring marks when it is ready." },
  demo: "readiness",
};
