import type { Work } from "./types";

export const leadershipBrief: Work = {
  id: "leadership-brief",
  name: { es: "Resumen para dirección", en: "Leadership brief" },
  line: { es: "Lee la hoja de seguimiento, elige lo importante y redacta el correo para dirección.", en: "Reads the tracking sheet, picks what matters and writes the email for leadership." },
  place: "prophero",
  where: { es: "PropHero", en: "PropHero" },
  fields: ["ai", "automation"],
  leg: "run",
  state: "ready",
  from: "2026-12",
  pain: { area: "track", es: "Dirección pregunta cómo va y le mandamos una tabla enorme.", en: "Management asks how it is going and we send them a huge table." },
  before: { es: "El correo se escribía a mano a partir de la hoja.", en: "The email was written by hand from the sheet." },
  now: { es: "El borrador se prepara solo y una persona decide si sale.", en: "The draft prepares itself and a person decides whether it goes out." },
  problem: {
    es: "Quien dirige no necesita la hoja entera: necesita saber qué ha cambiado, qué urge y cuánto hay en juego. Sacar eso de una tabla larga cada dos semanas es un trabajo de editor.",
    en: "Whoever runs the company does not need the whole sheet: they need to know what changed, what is urgent and how much is at stake. Getting that out of a long table every two weeks is an editor's job.",
  },
  built: [
    {
      es: "Una herramienta que lee la última actualización, la compara con la anterior, ordena los asuntos con reglas acordadas y redacta el correo con IA. Antes de enseñarlo, comprueba cada cifra y cada fecha contra la hoja.",
      en: "A tool that reads the latest update, compares it with the previous one, orders the items by agreed rules and writes the email with AI. Before showing it, it checks every figure and every date against the sheet.",
    },
  ],
  role: { es: "Reglas acordadas con el equipo, diseño, desarrollo con Claude Code y manual de uso.", en: "Rules agreed with the team, design, build with Claude Code and a user manual." },
  steps: [
    { name: { es: "Lee y compara", en: "It reads and compares" }, text: { es: "La actualización nueva contra la anterior: lo que ha cambiado sube.", en: "The new update against the last one: whatever changed moves up." } },
    { name: { es: "Elige con reglas", en: "It picks by rules" }, text: { es: "Primero lo que tiene fecha cercana y dinero en juego. El resto va en una frase.", en: "First whatever has a close date and money at stake. The rest goes in one sentence." } },
    { name: { es: "Redacta", en: "It writes" }, text: { es: "La IA pone el orden en palabras, corto y sin adornos.", en: "The AI puts the order into words, short and plain." } },
    { name: { es: "Comprueba", en: "It checks" }, text: { es: "Cada cifra y cada fecha del texto tiene que estar en la hoja.", en: "Every figure and every date in the text has to be in the sheet." } },
    { name: { es: "Decide una persona", en: "A person decides" }, text: { es: "Se revisa en pantalla y sale desde su cuenta.", en: "It is reviewed on screen and goes out from their account." } },
  ],
  choices: [
    {
      name: { es: "Las reglas eligen, la IA redacta", en: "Rules choose, AI writes" },
      text: { es: "Qué es importante no lo decide un modelo: son reglas que se pueden leer y discutir.", en: "What matters is not up to a model: it is a set of rules anyone can read and argue with." },
    },
    {
      name: { es: "«Sin estimar» no es cero", en: "“Not estimated” is not zero" },
      text: { es: "Un hueco en la hoja se cuenta como hueco. Sumarlo como 0 habría dado una cifra bonita y falsa.", en: "A gap in the sheet is reported as a gap. Adding it as 0 would have given a neat, false figure." },
    },
    {
      name: { es: "Nunca escribe en el original", en: "It never writes to the original" },
      text: { es: "La hoja es de quien la lleva. La herramienta solo la lee.", en: "The sheet belongs to whoever keeps it. The tool only reads it." },
    },
  ],
  limits: { es: "Funciona con datos reales, pero el envío está apagado hasta que lo apruebe quien lo firma.", en: "It runs on real data, but sending is switched off until whoever signs it approves." },
  stack: ["nextjs", "llm-apis", "supabase", { label: "Google Sheets" }, { label: "Gmail" }, "claude-code"],
  figure: { es: "Una lupa sobre una tabla larga: dentro quedan tres líneas.", en: "A loupe over a long table: three lines are left inside." },
  demo: "brief",
};
