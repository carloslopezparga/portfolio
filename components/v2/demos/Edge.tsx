"use client";

import { useState } from "react";
import { pieces } from "@/content/pieces";
import { type DemoProps, num, Panel, scale, useWidth } from "./kit";

/** reports/holdout.md de quant-vol-stack: rendimiento por dólar de cada regla, en %. `study` es la segunda mitad del estudio. */
const RULES = [
  { id: "C", study: 5.3, now: -0.9, ci: [-5, 3], hoped: 16, name: { es: "Diferencia de 5 céntimos o más", en: "A gap of 5 cents or more" } },
  { id: "D", study: 10.2, now: 0, ci: [-10, 8], hoped: 26, name: { es: "Diferencia de 8 céntimos o más", en: "A gap of 8 cents or more" } },
  { id: "E", study: 7.1, now: 0.3, ci: [-5, 6], hoped: 17, name: { es: "5 céntimos, últimos 6 minutos", en: "5 cents, last 6 minutes" } },
] as const;

const T = {
  es: {
    title: pieces.edge.es,
    lead: "Lo que ganaba cada una por cada 100 dólares ficticios en el estudio. Ahora toca probarlas donde no se eligieron.",
    test: "Probarlas en siete días nuevos",
    back: "Volver al estudio",
    was: "En el estudio ganan las tres. La mejor, un 10,2\u00a0%.",
    is: "En días nuevos, las tres se quedan alrededor de cero, y el cero cabe en todos los intervalos.",
    study: "estudio de noviembre",
    fresh: "siete días nuevos, con su intervalo del 90\u00a0%",
    hoped: "lo que esperaba el modelo",
    note: "Datos del repositorio (reports/holdout.md). Simulación con dinero ficticio, sin profundidad del libro ni latencia. No es asesoramiento financiero.",
    row: (n: string, a: string, b: string) => `${n}: ${a} en el estudio y ${b} en días nuevos.`,
  },
  en: {
    title: pieces.edge.en,
    lead: "What each one made per 100 fake dollars in the study. Now they have to work where nobody picked them.",
    test: "Try them on seven new days",
    back: "Back to the study",
    was: "In the study all three win. The best one, by 10.2%.",
    is: "On new days all three land around zero, and zero fits inside every interval.",
    study: "November study",
    fresh: "seven new days, with their 90% interval",
    hoped: "what the model expected",
    note: "Data from the repository (reports/holdout.md). A simulation with fake money, with no book depth or latency. Not financial advice.",
    row: (n: string, a: string, b: string) => `${n}: ${a} in the study and ${b} on new days.`,
  },
};

export default function Edge({ lang }: DemoProps) {
  const t = T[lang];
  const [fresh, setFresh] = useState(false);
  const [box, w] = useWidth();
  const pc = (x: number) => `${x > 0 ? "+" : ""}${num(lang, x, 1)}${lang === "es" ? "\u00a0%" : "%"}`;
  const H = 74;
  const top = 6;
  const x = scale(-12, 28, 10, w - 10);
  const h = top + RULES.length * H + 30;
  return (
    <Panel
      title={t.title}
      lead={t.lead}
      note={t.note}
      controls={
        <p>
          <button type="button" className={fresh ? "btn-2" : "btn"} onClick={() => setFresh(!fresh)}>
            {fresh ? t.back : t.test}
          </button>
        </p>
      }
    >
      <p className="say-big" aria-live="polite">
        {fresh ? t.is : t.was}
      </p>
      <div className="plot edge" ref={box} data-fresh={fresh || undefined}>
        <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={RULES.map((r) => t.row(r.name[lang], pc(r.study), pc(r.now))).join(" ")}>
          {[-10, 0, 10, 20].map((v) => (
            <g key={v}>
              <line className={v ? "grid" : "zero"} x1={x(v)} x2={x(v)} y1={top + 22} y2={h - 26} />
              <text className="soft" x={x(v)} y={h - 6} textAnchor="middle">
                {v > 0 ? "+" : ""}
                {num(lang, v)}
                {lang === "es" ? "\u00a0%" : "%"}
              </text>
            </g>
          ))}
          {RULES.map((r, i) => {
            const y = top + i * H + 46;
            return (
              <g key={r.id}>
                <text x={0} y={y - 24}>
                  {r.name[lang]}
                </text>
                <text className={fresh ? "hot" : undefined} x={w} y={y - 24} textAnchor="end">
                  {pc(fresh ? r.now : r.study)}
                </text>
                <g className="after">
                  <line className="ln on" x1={x(r.ci[0])} x2={x(r.ci[1])} y1={y} y2={y} />
                  <line className="now" x1={x(r.hoped)} x2={x(r.hoped)} y1={y - 11} y2={y + 11} />
                </g>
                <circle className="dot" cx={x(r.study)} cy={y} r={7} />
                <circle className="dot on after" cx={x(r.now)} cy={y} r={8} />
              </g>
            );
          })}
        </svg>
        <p className="key">
          <span>
            <i className="k ball off" />
            {t.study}
          </span>
          {fresh ? (
            <>
              <span>
                <i className="k on" />
                {t.fresh}
              </span>
              <span>
                <i className="k dash" />
                {t.hoped}
              </span>
            </>
          ) : null}
        </p>
      </div>
    </Panel>
  );
}
