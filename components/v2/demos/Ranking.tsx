"use client";

import Link from "next/link";
import { useState } from "react";
import { pieces } from "@/content/pieces";
import { fitPath } from "@/lib/site";
import { type DemoProps, Panel, Range } from "./kit";

/**
 * La nota de Shortlist con sus reglas de verdad (src/jobhunt/scoring.py): media ponderada de siete criterios, un
 * multiplicador por ubicación y un tope de 40 si falla un requisito duro. Las ofertas son inventadas.
 */
const KEYS = ["role", "contract", "location", "skills", "sector", "dates", "remote"] as const;
type Key = (typeof KEYS)[number];
const REAL: Record<Key, number> = { role: 20, contract: 20, location: 20, skills: 15, sector: 10, dates: 10, remote: 5 };
const CAP = 40;
const JOBS: { id: number; name: { es: string; en: string }; where: { es: string; en: string }; mult: number; v: Record<Key, number>; cap?: { es: string; en: string } }[] = [
  { id: 1, name: { es: "Prácticas de datos", en: "Data internship" }, where: { es: "Madrid", en: "Madrid" }, mult: 1, v: { role: 0.8, contract: 1, location: 1, skills: 0.8, sector: 0.6, dates: 1, remote: 0.5 } },
  { id: 2, name: { es: "Prácticas de ingeniería de IA", en: "AI engineering internship" }, where: { es: "En remoto, desde España", en: "Remote, from Spain" }, mult: 0.88, v: { role: 1, contract: 1, location: 0.65, skills: 0.6, sector: 1, dates: 0.6, remote: 1 } },
  { id: 3, name: { es: "Analista junior", en: "Junior analyst" }, where: { es: "Barcelona", en: "Barcelona" }, mult: 0.92, v: { role: 0.8, contract: 0.5, location: 0.8, skills: 0.6, sector: 0.8, dates: 0.6, remote: 0.4 } },
  { id: 4, name: { es: "Prácticas de análisis cuantitativo", en: "Quant research internship" }, where: { es: "Londres", en: "London" }, mult: 0.8, v: { role: 0.9, contract: 1, location: 0.45, skills: 1, sector: 1, dates: 1, remote: 0 } },
  { id: 5, name: { es: "Ingeniero de datos sénior", en: "Senior data engineer" }, where: { es: "Madrid", en: "Madrid" }, mult: 1, v: { role: 0.6, contract: 0, location: 1, skills: 1, sector: 0.6, dates: 0.4, remote: 0.5 }, cap: { es: "pide cinco años de experiencia", en: "asks for five years of experience" } },
];

const T = {
  es: {
    title: pieces.ranking.es,
    lead: "Cinco ofertas y siete criterios. Mueve un peso y la lista se vuelve a ordenar.",
    k: { role: "Puesto", contract: "Contrato", location: "Ubicación", skills: "Habilidades", sector: "Sector", dates: "Fechas", remote: "Teletrabajo" },
    reset: "Volver a los pesos del programa",
    good: "Suma",
    bad: "Resta",
    cap: (x: string) => `Tope de ${CAP}: ${x}. No pasa por mucho que sume lo demás.`,
    note: "Ofertas inventadas. Los pesos, los topes y la cuenta son los del programa.",
    flip: "¿Contratas tú? Dale la vuelta: pega tu oferta y mira en qué encajo",
    list: "Ofertas, de mejor a peor",
  },
  en: {
    title: pieces.ranking.en,
    lead: "Five postings and seven criteria. Move a weight and the list sorts itself again.",
    k: { role: "Role", contract: "Contract", location: "Location", skills: "Skills", sector: "Sector", dates: "Dates", remote: "Remote work" },
    reset: "Back to the program's weights",
    good: "Adds",
    bad: "Takes away",
    cap: (x: string) => `Capped at ${CAP}: ${x}. It does not get through, however well the rest scores.`,
    note: "Made-up postings. The weights, the caps and the sum are the program's.",
    flip: "Are you hiring? Turn it around: paste your posting and see where I fit",
    list: "Postings, best first",
  },
};

export default function Ranking({ lang }: DemoProps) {
  const t = T[lang];
  const [w, setW] = useState(REAL);
  const all = KEYS.reduce((a, k) => a + w[k], 0) || 1;
  const scored = JOBS.map((j) => {
    const raw = (KEYS.reduce((a, k) => a + w[k] * j.v[k], 0) / all) * 100 * j.mult;
    const order = [...KEYS].sort((a, b) => w[b] * j.v[b] - w[a] * j.v[a]);
    const loss = [...KEYS].sort((a, b) => w[b] * (1 - j.v[b]) - w[a] * (1 - j.v[a]));
    return { j, score: Math.round(j.cap ? Math.min(CAP, raw) : raw), good: order.filter((k) => w[k] * j.v[k] > 0).slice(0, 2), bad: loss.filter((k) => w[k] * (1 - j.v[k]) > 0.02 * all)[0] };
  });
  const rank = [...scored].sort((a, b) => b.score - a.score || a.j.id - b.j.id).map((x) => x.j.id);
  return (
    <Panel
      title={t.title}
      lead={t.lead}
      note={t.note}
      controls={
        <>
          {KEYS.map((k) => (
            <Range key={k} label={t.k[k]} value={w[k]} min={0} max={40} step={5} onChange={(x) => setW({ ...w, [k]: x })} show={String(w[k])} />
          ))}
          <p>
            <button type="button" className="btn-txt" onClick={() => setW(REAL)} disabled={KEYS.every((k) => w[k] === REAL[k])}>
              {t.reset}
            </button>
          </p>
        </>
      }
    >
      {/* las filas no cambian de sitio en el HTML, solo a la vista: así se las ve subir y bajar. El puesto va escrito en cada una */}
      <ul className="rank" aria-label={t.list} style={{ ["--rows" as string]: JOBS.length }}>
        {scored.map(({ j, score, good, bad }) => (
          <li key={j.id} style={{ ["--i" as string]: rank.indexOf(j.id) }} data-first={rank[0] === j.id ? "" : undefined}>
            <b className="score">{score}</b>
            <div>
              <h3>
                <span className="sr-only">{rank.indexOf(j.id) + 1}. </span>
                {j.name[lang]} <span>{j.where[lang]}</span>
              </h3>
              <span className="track" aria-hidden="true">
                <i style={{ width: `${score}%` }} data-cap={j.cap ? "" : undefined} />
              </span>
              <small>{j.cap ? t.cap(j.cap[lang]) : `${t.good}: ${good.map((k) => t.k[k].toLowerCase()).join(", ")}.${bad ? ` ${t.bad}: ${t.k[bad].toLowerCase()}.` : ""}`}</small>
            </div>
          </li>
        ))}
      </ul>
      <p>
        <Link href={fitPath(lang)}>{t.flip}</Link>
      </p>
    </Panel>
  );
}
