"use client";

import { useState } from "react";
import { pieces } from "@/content/pieces";
import { type DemoProps, eur, num, Panel, path, per, Range, scale, Tiles, useWidth } from "./kit";

/**
 * La cuenta de un cilindrado: cortar más deprisa ahorra máquina y gasta filo. Tiempo de corte = π·D·L/(1000·V·f) por pasada;
 * vida del filo por Taylor, V·Tⁿ = C. Valores de ejemplo para acero 316L con placa de metal duro.
 */
const D = 60; // mm
const L = 90; // mm
const PASSES = 3;
const N = 0.25;
const C = 260; // m/min con f = 0,2
const EDGE = 4; // € por filo
const CHANGE = 3; // min por cambio
const FIXED = 3.5; // min de carga y descarga

const calc = (V: number, f: number, hour: number) => {
  const cut = ((Math.PI * D * L) / (1000 * V * f)) * PASSES;
  const life = ((C * (0.2 / f) ** 0.35) / V) ** (1 / N);
  const m = hour / 60;
  const edges = cut / life;
  const machine = m * (FIXED + cut);
  const tool = edges * (EDGE + m * CHANGE);
  return { cut, life, machine, tool, total: machine + tool, time: FIXED + cut + edges * CHANGE, rpm: (1000 * V) / (Math.PI * D), pieces: 1 / edges };
};

const T = {
  es: {
    title: pieces.cutting.es,
    lead: "Despacio se paga máquina; deprisa, herramienta. En medio hay una velocidad que cuesta menos.",
    speed: "Velocidad de corte",
    feed: "Avance",
    hour: "Hora de máquina",
    best: "Ir a la más barata",
    cost: "Coste por pieza",
    costSub: "sin material",
    time: "Tiempo por pieza",
    rpm: "Giro del husillo",
    edge: "Piezas por filo",
    less: "menos de 1",
    machine: "máquina",
    tool: "herramienta",
    total: "total",
    cap: "Coste por pieza según la velocidad de corte (€)",
    at: (x: string) => `Lo más barato está en ${x} m/min.`,
    over: (x: string) => `Aquí cada pieza cuesta ${x} más.`,
    note: "Valores de ejemplo para cilindrar una barra de 316L de 60 mm, no los del trabajo. La fórmula de la vida del filo es la de Taylor.",
  },
  en: {
    title: pieces.cutting.en,
    lead: "Go slowly and you pay for the machine; go fast and you pay for the tool. Somewhere in between there is a cheapest speed.",
    speed: "Cutting speed",
    feed: "Feed",
    hour: "Machine hour",
    best: "Go to the cheapest",
    cost: "Cost per part",
    costSub: "without material",
    time: "Time per part",
    rpm: "Spindle speed",
    edge: "Parts per edge",
    less: "less than 1",
    machine: "machine",
    tool: "tool",
    total: "total",
    cap: "Cost per part by cutting speed (€)",
    at: (x: string) => `The cheapest is at ${x} m/min.`,
    over: (x: string) => `Here each part costs ${x} more.`,
    note: "Sample values for turning a 60 mm bar of 316L, not the ones in the coursework. The tool-life formula is Taylor's.",
  },
};

export default function Cutting({ lang }: DemoProps) {
  const t = T[lang];
  const [V, setV] = useState(210);
  const [f, setF] = useState(0.2);
  const [hour, setHour] = useState(55);
  const [box, w] = useWidth();
  const c = calc(V, f, hour);
  const speeds = Array.from({ length: 111 }, (_, i) => 40 + i * 2);
  const all = speeds.map((s) => calc(s, f, hour));
  const best = speeds[all.reduce((a, x, i) => (x.total < all[a].total ? i : a), 0)];
  const min = calc(best, f, hour);
  const H = 300;
  const B = H - 28;
  const top = Math.max(min.total * 2.1, 8);
  const x = scale(40, 260, 34, w - 6);
  const y = scale(0, top, B, 12);
  const line = (k: "machine" | "tool" | "total") => path(speeds.map((s, i) => [x(s), y(Math.min(all[i][k], top * 1.2))] as const).filter(([, q]) => q >= 8));
  const step = top > 20 ? 5 : 2;
  const gap = c.total - min.total;
  return (
    <Panel
      title={t.title}
      lead={t.lead}
      note={t.note}
      controls={
        <>
          <Range label={t.speed} value={V} min={40} max={260} step={2} onChange={setV} show={`${V} m/min`} />
          <Range label={t.feed} value={f} min={0.1} max={0.35} step={0.01} onChange={setF} show={`${num(lang, f, 2)} mm/${lang === "es" ? "vuelta" : "rev"}`} />
          <Range label={t.hour} value={hour} min={20} max={120} step={5} onChange={setHour} show={per(lang, hour, "h")} />
          <p>
            <button type="button" className="btn-txt" onClick={() => setV(best)} disabled={V === best}>
              {t.best}
            </button>
          </p>
        </>
      }
    >
      <p className="say-big" aria-live="polite">
        {t.at(String(best))} {gap > 0.005 ? t.over(eur(lang, gap, 2)) : null}
      </p>
      <div ref={box} className="plot">
        <p className="cap">{t.cap}</p>
        <svg viewBox={`0 0 ${w} ${H}`} width={w} height={H} aria-hidden="true">
          {Array.from({ length: Math.floor(top / step) + 1 }, (_, i) => i * step).map((k) => (
            <g key={k}>
              <line x1={0} x2={w} y1={y(k)} y2={y(k)} className="grid" />
              {k ? (
                <text x={0} y={y(k) - 6} className="soft">
                  {k}
                </text>
              ) : null}
            </g>
          ))}
          <path d={line("machine")} className="ln" />
          <path d={line("tool")} className="ln dash" />
          <path d={line("total")} className="ln on" />
          <line x1={x(V)} x2={x(V)} y1={12} y2={B} className="now" />
          <circle cx={x(best)} cy={y(min.total)} r={5} className="dot" />
          <circle cx={x(V)} cy={y(Math.min(c.total, top))} r={7} className="dot on" />
          {[50, 100, 150, 200, 250].map((k) => (
            <text key={k} x={x(k)} y={H - 6} textAnchor="middle" className="soft">
              {k}
            </text>
          ))}
        </svg>
        <p className="key" aria-hidden="true">
          <span>
            <i className="k on" /> {t.total}
          </span>
          <span>
            <i className="k" /> {t.machine}
          </span>
          <span>
            <i className="k dash" /> {t.tool}
          </span>
        </p>
      </div>
      <Tiles
        items={[
          { label: t.cost, value: eur(lang, c.total, 2), sub: t.costSub },
          { label: t.time, value: `${num(lang, c.time, 1)} min` },
          { label: t.rpm, value: `${num(lang, c.rpm)} rpm` },
          { label: t.edge, value: c.pieces < 1 ? t.less : num(lang, Math.floor(c.pieces)) },
        ]}
      />
    </Panel>
  );
}
