"use client";

import { useState } from "react";
import { pieces } from "@/content/pieces";
import { type DemoProps, Panel } from "./kit";

/**
 * El mismo control que `fact_guard` en job-hunt-copilot (src/jobhunt/generator/llm.py): un texto pulido no puede traer números,
 * enlaces ni nombres propios que no estén en lo que ya se podía decir.
 */
const NUMBER = /\d+(?:[.,]\d+)?/g;
const LINK = /https?:\/\/\S+|www\.\S+/g;
const WORD = /[\p{L}\p{N}_][\p{L}\p{N}_&+#.-]*/gu;
/** la mayúscula de principio de frase no cuenta como nombre */
const START = /(?:^|[.!?:;]\s+|\n\s*|[«"“(]\s*)$/;
const all = (re: RegExp, s: string) => [...s.matchAll(re)].map((m) => m[0]);
const added = (re: RegExp, text: string, allowed: string) => [...new Set(all(re, text))].filter((x) => !all(re, allowed).includes(x));
function guard(text: string, allowed: string) {
  const low = allowed.toLowerCase();
  const names = [...text.replace(LINK, " ").matchAll(WORD)].filter((m) => /^[A-ZÁÉÍÓÚÑ]/.test(m[0]) && !START.test(text.slice(0, m.index))).map((m) => m[0].replace(/[&.-]+$/, ""));
  return { numbers: added(NUMBER, text.replace(LINK, " "), allowed), links: added(LINK, text, allowed), names: [...new Set(names)].filter((x) => !low.includes(x.toLowerCase())) };
}

const T = {
  es: {
    title: pieces.guard.es,
    lead: "El cuadro tiene la versión pulida. Cámbiala, o prueba con uno de estos.",
    tries: [
      ["Un número", " Eso ahorró un 40\u00a0% del tiempo del equipo."],
      ["Un nombre", " Después lo presenté en Google."],
      ["Un enlace", " Está en https://mi-proyecto.com."],
      ["Un adjetivo", " Tengo una amplia experiencia con datos."],
    ],
    reset: "Volver a empezar",
    may: "Lo que se puede decir",
    facts: "Estudiante de Ingeniería Industrial en Madrid. Automatizó con Python y pandas la limpieza de los datos de telemetría de su equipo: el análisis pasó de dos días a medio día. Dio clases particulares a 12 alumnos.",
    text: "Versión pulida",
    start: "Con Python y pandas automaticé la limpieza de la telemetría del equipo, y un análisis que llevaba dos días pasó a hacerse en medio. También he dado clases a 12 alumnos.",
    ok: "Pasa: no añade ningún dato.",
    no: "Se descarta y se queda la plantilla.",
    numbers: "Número nuevo",
    links: "Enlace nuevo",
    names: "Nombre nuevo",
    adj: "Y un adjetivo también pasa. Eso ya le toca a la persona que lo lee.",
    note: "La misma regla que el repositorio, con un candidato inventado. Lo que escribas no sale de tu navegador.",
  },
  en: {
    title: pieces.guard.en,
    lead: "The box holds the polished version. Change it, or try one of these.",
    tries: [
      ["A number", " That saved 40% of the team's time."],
      ["A name", " I later presented it at Google."],
      ["A link", " It is at https://my-project.com."],
      ["An adjective", " I have extensive experience with data."],
    ],
    reset: "Start again",
    may: "What may be said",
    facts: "Industrial Engineering student in Madrid. Automated the cleaning of the team's telemetry data with Python and pandas: the analysis went from two days to half a day. Tutored 12 students.",
    text: "Polished version",
    start: "With Python and pandas I automated the cleaning of the team's telemetry, and an analysis that took two days now takes half. I have also tutored 12 students.",
    ok: "It passes: it adds no facts.",
    no: "Thrown away, and the template stays.",
    numbers: "New number",
    links: "New link",
    names: "New name",
    adj: "An adjective gets through as well. That one is up to the person reading it.",
    note: "The same rule as the repository, with a made-up candidate. What you type does not leave your browser.",
  },
};

export default function Guard({ lang }: DemoProps) {
  const t = T[lang];
  const [text, setText] = useState(t.start);
  const found = guard(text, t.facts);
  const bad = (["numbers", "links", "names"] as const).filter((k) => found[k].length);
  const adjective = text.includes(t.tries[3][1].trim());
  return (
    <Panel
      title={t.title}
      lead={t.lead}
      note={t.note}
      controls={
        <>
          <p className="acts">
            {t.tries.map(([name, more]) => (
              <button key={name} type="button" className="btn-2" onClick={() => setText((x) => (x.includes(more.trim()) ? x : x.trimEnd() + more))}>
                {name}
              </button>
            ))}
          </p>
          <div>
            <p className="tag">{t.may}</p>
            <p className="soft">{t.facts}</p>
          </div>
          <p>
            <button type="button" className="btn-txt" onClick={() => setText(t.start)} disabled={text === t.start}>
              {t.reset}
            </button>
          </p>
        </>
      }
    >
      <label className="fld">
        <span>{t.text}</span>
        <textarea rows={6} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />
      </label>
      <div aria-live="polite" className="verdict">
        <p className="say-big light" data-state={bad.length ? "red" : "green"}>
          <i aria-hidden="true" />
          {bad.length ? t.no : t.ok}
        </p>
        {bad.map((k) => (
          <p key={k}>
            {t[k]}: <b>{found[k].map((x) => x.replace(/[.,;]+$/, "")).join(", ")}</b>
          </p>
        ))}
        {!bad.length && adjective ? <p className="soft">{t.adj}</p> : null}
      </div>
    </Panel>
  );
}
