"use client";

import { useState } from "react";
import { pieces } from "@/content/pieces";
import { Check, type DemoProps, MADE_UP, Panel, Pick } from "./kit";

/** Un embudo en el que cada contacto es una bola: se ve cuántos hay en cada etapa y a cuáles les falta el siguiente paso. */
const STAGES = [
  { es: "Por contactar", en: "To contact" },
  { es: "Contactado", en: "Contacted" },
  { es: "Reunión", en: "Meeting" },
  { es: "Propuesta", en: "Proposal" },
  { es: "Acuerdo", en: "Agreement" },
];
const ZONES = [
  { es: "Centro", en: "Centre" },
  { es: "Levante", en: "East" },
  { es: "Sur", en: "South" },
];
/** por zona y etapa: [con próximo paso, sin próximo paso] */
const COUNT = [
  [[5, 0], [4, 1], [2, 3], [2, 0], [2, 0]],
  [[6, 0], [3, 0], [3, 1], [1, 0], [1, 0]],
  [[3, 0], [3, 4], [1, 0], [0, 1], [0, 0]],
];

const T = {
  es: {
    title: pieces.funnel.es,
    lead: "Cada bola es un contacto. Elige una zona y busca los que nadie está moviendo.",
    zone: "Zona",
    all: "Todas",
    show: "Señalar los que no tienen próximo paso",
    of: (n: number, k: number) => (k ? `${n}, ${k} sin próximo paso` : String(n)),
    copy: "Copiar el resumen",
    copied: "Resumen copiado",
    head: "El resumen, listo para pegar",
    text: (zone: string, n: number, deals: number, idle: number, stage: string, k: number) =>
      `${zone}: ${n} contactos y ${deals === 1 ? "1 acuerdo" : `${deals} acuerdos`}. ${idle ? `${idle === 1 ? "A uno le falta" : `A ${idle} les falta`} el próximo paso${idle > 1 ? `, ${k === idle ? "todos" : `${k} de ellos`} en «${stage}»: ahí es donde se atasca` : ` en «${stage}»`}.` : "Todos tienen su próximo paso."}`,
    allZones: "Todas las zonas",
  },
  en: {
    title: pieces.funnel.en,
    lead: "Every bead is a contact. Pick an area and look for the ones nobody is moving.",
    zone: "Area",
    all: "All",
    show: "Point out the ones with no next step",
    of: (n: number, k: number) => (k ? `${n}, ${k} with no next step` : String(n)),
    copy: "Copy the summary",
    copied: "Summary copied",
    head: "The summary, ready to paste",
    text: (zone: string, n: number, deals: number, idle: number, stage: string, k: number) =>
      `${zone}: ${n} contacts and ${deals === 1 ? "1 agreement" : `${deals} agreements`}. ${idle ? `${idle === 1 ? "One has" : `${idle} have`} no next step${idle > 1 ? `, ${k === idle ? "all" : `${k}`} of them at “${stage}”: that is where it gets stuck` : ` at “${stage}”`}.` : "They all have a next step."}`,
    allZones: "All areas",
  },
};

export default function Funnel({ lang }: DemoProps) {
  const t = T[lang];
  const [zone, setZone] = useState(-1);
  const [mark, setMark] = useState(true);
  const [ok, setOk] = useState(false);
  const pick = zone < 0 ? COUNT : [COUNT[zone]];
  const rows = STAGES.map((s, i) => ({ s, go: pick.reduce((a, z) => a + z[i][0], 0), idle: pick.reduce((a, z) => a + z[i][1], 0) }));
  const n = rows.reduce((a, r) => a + r.go + r.idle, 0);
  const idle = rows.reduce((a, r) => a + r.idle, 0);
  const worst = rows.reduce((a, r) => (r.idle > a.idle ? r : a));
  const text = t.text(zone < 0 ? t.allZones : ZONES[zone][lang], n, rows[4].go + rows[4].idle, idle, worst.s[lang], worst.idle);
  return (
    <Panel
      title={t.title}
      lead={t.lead}
      note={MADE_UP[lang]}
      controls={
        <>
          <Pick
            label={t.zone}
            options={[[-1, t.all] as const, ...ZONES.map((z, i) => [i, z[lang]] as const)]}
            value={zone}
            onChange={(z) => {
              setZone(z);
              setOk(false);
            }}
          />
          <Check checked={mark} onChange={setMark}>
            {t.show}
          </Check>
        </>
      }
    >
      <dl className="stages">
        {rows.map((r) => (
          <div key={r.s.en}>
            <dt>{r.s[lang]}</dt>
            <dd>
              <span className="balls" aria-hidden="true">
                {Array.from({ length: r.go + r.idle }, (_, i) => (
                  <i key={i} data-idle={mark && i >= r.go ? "" : undefined} />
                ))}
              </span>
              <span className="n">{t.of(r.go + r.idle, mark ? r.idle : 0)}</span>
            </dd>
          </div>
        ))}
      </dl>
      <div className="sheet">
        <p className="tag">{t.head}</p>
        <p className="msg" aria-live="polite">
          {text}
        </p>
        <button type="button" className="btn-ink" onClick={() => void navigator.clipboard?.writeText(text).then(() => setOk(true), () => {})}>
          {ok ? t.copied : t.copy}
        </button>
      </div>
    </Panel>
  );
}
