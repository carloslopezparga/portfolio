"use client";

import { useState } from "react";
import { pieces } from "@/content/pieces";
import { type DemoProps, Panel } from "./kit";

/** Qué correo sale el lunes según lo que pase antes. */
type Step = readonly [text: string, state?: "off" | "hot"];
const T = {
  es: {
    title: pieces.paths.es,
    lead: "Elige qué se tuerce y mira qué recibe quien lee el correo.",
    list: "Qué pasa",
    steps: ["La nota", "El resumen", "La revisión", "El lunes"],
    note: "Es el recorrido real del informe, contado en general.",
    ways: [
      { name: "Todo va bien", out: "Sale el resumen.", s: [["Quien lleva el proyecto escribe su nota."], ["El modelo la resume."], ["Quien firma lo ve y no toca nada."], ["El correo lleva el resumen.", "hot"]] },
      { name: "El modelo falla", out: "Sale la nota original.", s: [["Quien lleva el proyecto escribe su nota."], ["El modelo no contesta.", "off"], ["La nota ocupa su sitio."], ["El correo lleva la nota, tal como se escribió.", "hot"]] },
      { name: "Alguien cambia su nota después", out: "Sale la nota nueva.", s: [["La nota cambia cuando el resumen ya está hecho."], ["Ese resumen ya no vale.", "off"], ["La nota ocupa su sitio."], ["El correo lleva lo último que se escribió.", "hot"]] },
      { name: "El resumen no convence", out: "Sale el texto corregido.", s: [["Quien lleva el proyecto escribe su nota."], ["El modelo la resume."], ["Quien firma cambia el texto."], ["El correo lleva su versión.", "hot"]] },
      { name: "Hay que pararlo todo", out: "No sale nada.", s: [["Las notas siguen en su sitio."], ["El resumen se queda guardado."], ["Se pulsa la pausa general.", "hot"], ["Ni avisos ni correo.", "off"]] },
    ] satisfies { name: string; out: string; s: Step[] }[],
  },
  en: {
    title: pieces.paths.en,
    lead: "Pick what goes wrong and see what the reader gets.",
    list: "What happens",
    steps: ["The note", "The summary", "The review", "Monday"],
    note: "This is the report's real path, described in general terms.",
    ways: [
      { name: "All goes well", out: "The summary goes out.", s: [["The project's owner writes a note."], ["The model sums it up."], ["The person signing sees it and changes nothing."], ["The email carries the summary.", "hot"]] },
      { name: "The model fails", out: "The original note goes out.", s: [["The project's owner writes a note."], ["The model does not answer.", "off"], ["The note takes its place."], ["The email carries the note, exactly as written.", "hot"]] },
      { name: "Someone changes their note later", out: "The new note goes out.", s: [["The note changes once the summary is done."], ["That summary is no longer valid.", "off"], ["The note takes its place."], ["The email carries the last thing written.", "hot"]] },
      { name: "The summary is not good enough", out: "The edited text goes out.", s: [["The project's owner writes a note."], ["The model sums it up."], ["The person signing changes the text."], ["The email carries their version.", "hot"]] },
      { name: "Everything has to stop", out: "Nothing goes out.", s: [["The notes stay where they are."], ["The summary is kept."], ["Someone presses the general pause.", "hot"], ["No reminders and no email.", "off"]] },
    ] satisfies { name: string; out: string; s: Step[] }[],
  },
};

export default function Paths({ lang }: DemoProps) {
  const t = T[lang];
  const [at, setAt] = useState(0);
  const way: { name: string; out: string; s: Step[] } = t.ways[at];
  return (
    <Panel
      title={t.title}
      lead={t.lead}
      note={t.note}
      controls={
        <div role="group" aria-label={t.list} className="opts">
          {t.ways.map((x, i) => (
            <button key={x.name} type="button" aria-pressed={i === at} onClick={() => setAt(i)}>
              {x.name}
            </button>
          ))}
        </div>
      }
    >
      <p className="say-big" aria-live="polite">
        {way.out}
      </p>
      <ol className="path">
        {way.s.map(([text, state], i) => (
          <li key={t.steps[i]} data-state={state}>
            <b>{t.steps[i]}</b>
            <span>{text}</span>
          </li>
        ))}
      </ol>
    </Panel>
  );
}
