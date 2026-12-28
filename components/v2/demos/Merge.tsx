"use client";

import { useState } from "react";
import { pieces } from "@/content/pieces";
import { Check, Checks, type DemoProps, Panel } from "./kit";

/** Las reglas con las que un cambio del agente entra en la web: las de este repositorio (docs/v2/VOLVER-ATRAS.md y scripts/v2/check.mjs). */
const T = {
  es: {
    title: pieces.merge.es,
    lead: "Así se decide si un cambio del agente llega a la web. Marca y desmarca.",
    list: "El cambio",
    tests: "Pasa las pruebas en los tres navegadores",
    copy: "Hay una copia para volver atrás",
    mine: "Toca algo reservado",
    mineHint: "Lanzar la web, el dominio o publicar datos míos.",
    steps: ["La rama", "Las pruebas", "La copia", "La web"],
    s: {
      branch: "El agente trabaja aparte, sin tocar la web.",
      green: "Todo en verde.",
      red: "Algo sale en rojo.",
      kept: "La web entera, guardada con la fecha.",
      none: "Todavía no está.",
      wait: "No se llega hasta aquí.",
      in: "El cambio ya está dentro.",
      out: "Sigue como estaba.",
      ask: "Lo decido yo.",
    },
    ok: "Entra solo.",
    bad: "No entra. Vuelve a la rama con la lista de lo que falla.",
    first: "Primero, la copia. Sin vuelta atrás no entra nada.",
    hold: "Espera, aunque todo esté en verde.",
    note: "Son las reglas reales de este repositorio.",
  },
  en: {
    title: pieces.merge.en,
    lead: "This is how a change by the agent gets into the site, or not. Tick and untick.",
    list: "The change",
    tests: "Passes the tests in the three browsers",
    copy: "There is a copy to go back to",
    mine: "Touches something reserved",
    mineHint: "Launching the site, the domain or publishing anything about me.",
    steps: ["The branch", "The tests", "The copy", "The site"],
    s: {
      branch: "The agent works apart, without touching the site.",
      green: "All green.",
      red: "Something comes out red.",
      kept: "The whole site, saved with the date.",
      none: "Not there yet.",
      wait: "It does not get this far.",
      in: "The change is in.",
      out: "It stays as it was.",
      ask: "I decide.",
    },
    ok: "It goes in by itself.",
    bad: "It stays out, and goes back to the branch with the list of what fails.",
    first: "The copy comes first. With no way back, nothing goes in.",
    hold: "It waits, even if everything is green.",
    note: "These are the actual rules of this repository.",
  },
};

export default function Merge({ lang }: DemoProps) {
  const t = T[lang];
  const [tests, setTests] = useState(true);
  const [copy, setCopy] = useState(true);
  const [mine, setMine] = useState(false);
  const ok = tests && copy && !mine;
  const path: [string, ("off" | "hot")?][] = [
    [t.s.branch],
    tests ? [t.s.green] : [t.s.red, "off"],
    !tests ? [t.s.wait, "off"] : copy ? [t.s.kept] : [t.s.none, "off"],
    ok ? [t.s.in, "hot"] : tests && copy ? [t.s.ask, "off"] : [t.s.out, "off"],
  ];
  return (
    <Panel
      title={t.title}
      lead={t.lead}
      note={t.note}
      controls={
        <Checks label={t.list}>
          <Check checked={tests} onChange={setTests}>
            {t.tests}
          </Check>
          <Check checked={copy} onChange={setCopy}>
            {t.copy}
          </Check>
          <Check checked={mine} onChange={setMine} hint={t.mineHint}>
            {t.mine}
          </Check>
        </Checks>
      }
    >
      <p className="say-big" aria-live="polite">
        {!tests ? t.bad : !copy ? t.first : mine ? t.hold : t.ok}
      </p>
      <ol className="path">
        {path.map(([text, state], i) => (
          <li key={t.steps[i]} data-state={state}>
            <b>{t.steps[i]}</b>
            <span>{text}</span>
          </li>
        ))}
      </ol>
    </Panel>
  );
}
