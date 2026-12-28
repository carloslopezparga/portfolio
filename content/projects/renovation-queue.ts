import type { Work } from "./types";

export const renovationQueue: Work = {
  id: "renovation-queue",
  name: { es: "Cola de reformas", en: "Renovation queue" },
  line: { es: "Enseña qué proyectos esperan para entrar en obra, desde cuándo y qué les falta.", en: "Shows which projects are waiting to go into renovation, for how long and what they lack." },
  place: "prophero",
  where: { es: "PropHero", en: "PropHero" },
  fields: ["automation", "data"],
  leg: "renovate",
  state: "live",
  from: "2026-12",
  pain: { area: "track", es: "Hay expedientes parados y nadie sabe desde cuándo.", en: "Some files are stuck and nobody can say for how long." },
  before: { es: "Para saber qué estaba parado había que entrar en otra plataforma y mirarlo.", en: "To know what was stuck, someone had to open another platform and look." },
  now: { es: "Se ve en una pantalla, en directo, y va cada lunes en el informe semanal.", en: "It shows on one screen, live, and goes out every Monday in the weekly report." },
  problem: {
    es: "Antes de empezar una obra, cada proyecto tiene que reunir sus documentos. Los que no los completan se quedan esperando sin hacer ruido, en una plataforma que no todo el mundo abre.",
    en: "Before any building work starts, each project has to gather its documents. The ones that do not complete them wait in silence, on a platform that not everyone opens.",
  },
  built: [
    {
      es: "Una pantalla y una tabla dentro del informe semanal que leen esa plataforma en directo. De cada proyecto se ve en qué fase está, cuántas viviendas tiene, cuánto lleva esperando, qué documentos le faltan y a quién le toca moverlo.",
      en: "A screen, and a table inside the weekly report, that read that platform live. For each project you see its stage, how many homes it has, how long it has been waiting, which documents are missing and whose turn it is.",
    },
  ],
  role: {
    es: "Acordar qué tenía que verse con quien lo pidió, escribir para el equipo de Tecnología la lista de datos que hacían falta, y construirlo con Claude Code. El acceso a la plataforma lo abrieron ellos.",
    en: "Agreeing on what had to show with whoever asked for it, writing the list of data needed for the Technology team, and building it with Claude Code. They opened the access to the platform.",
  },
  steps: [
    { name: { es: "Lee, y no toca", en: "It reads and does not touch" }, text: { es: "Un acceso de solo lectura, con su clave. Desde aquí no se puede cambiar nada.", en: "Read-only access, with its own key. Nothing can be changed from here." } },
    { name: { es: "Cuenta los días", en: "It counts the days" }, text: { es: "Desde que se creó el proyecto hasta hoy, o hasta el cierre de la semana en el correo.", en: "From the day the project was created until today, or until the week closes in the email." } },
    { name: { es: "Dice qué falta", en: "It says what is missing" }, text: { es: "Cada tipo de proyecto tiene sus documentos obligatorios: salen los que quedan por entregar.", en: "Each kind of project has its own required documents: the ones still to come are listed." } },
    { name: { es: "Señala los que se eternizan", en: "It flags the ones that drag on" }, text: { es: "Pasado un límite de días, la espera sale en rojo.", en: "Past a set number of days, the wait turns red." } },
  ],
  choices: [
    {
      name: { es: "Mejor «pendiente» que un cero", en: "“Pending” rather than a zero" },
      text: { es: "Al principio el acceso no daba ni el tamaño ni la fecha de creación. La tabla lo decía en vez de poner un cero, y se rellenó sola el día en que llegaron.", en: "At first the access gave neither the size nor the creation date. The table said so instead of showing a zero, and filled itself in the day they arrived." },
    },
    {
      name: { es: "Montada antes de tener los datos", en: "Built before the data was there" },
      text: { es: "La tabla se hizo con datos de ejemplo y se quedó apagada. Cuando llegó el acceso solo hubo que conectarla, probarla y encenderla.", en: "The table was made with sample data and left switched off. When the access came, it only had to be connected, tested and switched on." },
    },
    {
      name: { es: "Las pruebas, en otra puerta", en: "Tests through another door" },
      text: { es: "Los datos de prueba solo se ven en una pantalla de ajustes. El correo de verdad nunca los lee.", en: "Test data only shows on a settings screen. The real email never reads it." },
    },
  ],
  limits: { es: "Enseña la cola, no la mueve: los documentos se siguen entregando en su plataforma.", en: "It shows the queue, it does not move it: the documents are still handed in on their own platform." },
  stack: ["nextjs", { label: "TypeScript" }, "supabase", { label: "REST APIs" }, { label: "Vercel" }, "claude-code"],
  figure: { es: "Bloques a medio completar que avanzan hacia un arco. Encendidos, los que llevan demasiado esperando.", en: "Half-finished blocks moving towards an arch. The lit ones have been waiting too long." },
  demo: "queue",
};
