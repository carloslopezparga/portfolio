"use client";

import { useState } from "react";
import { pieces } from "@/content/pieces";
import { Check, clamp, type DemoProps, num, Panel, path, pct, scale, Tiles, useWidth } from "./kit";

/**
 * El bucle de CoolEvolve en un juguete: un día de una sala de servidores con física de cuatro líneas y un controlador de cuatro
 * números. En cada generación sobreviven los que menos gastan sin pasarse de temperatura, y sus copias cambian un poco.
 */
type Genes = [set: number, gain: number, air: number, ahead: number];
interface One {
  g: Genes;
  /** energía frente al control estándar y temperatura más alta del día */
  e: number;
  hot: number;
}
const LIMIT = 27;
const SIZE = 24;
const STANDARD: Genes = [22, 1, 0, 0];

function day([set, gain, air, ahead]: Genes) {
  let T = 23;
  let used = 0;
  let hot = 0;
  const dt = 1 / 12;
  for (let i = 0; i < 576; i++) {
    const h = (i * dt) % 24;
    const out = 16 + 9 * Math.sin(((h - 9) / 24) * 2 * Math.PI);
    const load = 0.5 + 0.45 * Math.exp(-(((h - 15) / 4.5) ** 2));
    const want = clamp(gain * (T - set) + ahead * load, 0, 1.1);
    const free = out < air ? Math.min(want, Math.max(0, (T - out) / 14)) : 0;
    const chill = want - free;
    if (i >= 288) {
      used += (chill * (0.24 + 0.014 * (out - 8)) + 0.05 * want) * dt;
      hot = Math.max(hot, T);
    }
    T += (13 * load - 17 * want + 0.2 * (out - T)) * dt;
  }
  return { used, hot };
}
const BASE = day(STANDARD).used;
const test = (g: Genes): One => {
  const { used, hot } = day(g);
  return { g, e: used / BASE, hot };
};
/** Azar con semilla: la primera vista es la misma en el servidor y en el navegador. */
const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const change = (g: Genes, k: number, r: () => number): Genes => {
  const n = () => (r() + r() + r() - 1.5) * k;
  return [clamp(g[0] + n() * 3, 18, 34), clamp(g[1] + n() * 0.6, 0.05, 2), clamp(g[2] + n() * 8, 0, 24), clamp(g[3] + n() * 0.4, 0, 1)];
};
const first = (seed: number) => {
  const r = rng(seed);
  return [STANDARD, ...Array.from({ length: SIZE - 1 }, () => change(STANDARD, 1.1, r))].map(test);
};
const sort = (xs: One[], strict: boolean) => [...xs].sort((a, b) => (strict ? Number(a.hot > LIMIT) - Number(b.hot > LIMIT) : 0) || a.e - b.e);
const next = (xs: One[], strict: boolean, n: number, seed: number) => {
  const r = rng(seed * 7919 + n);
  const top = sort(xs, strict).slice(0, 6);
  const k = Math.max(0.18, 0.9 * 0.9 ** n);
  return [...top, ...Array.from({ length: SIZE - 6 }, () => {
    const a = top[Math.floor(r() * 6)].g;
    const b = top[Math.floor(r() * 6)].g;
    return test(change(a.map((x, i) => (r() < 0.5 ? x : b[i])) as Genes, k, r));
  })];
};

const T = {
  es: {
    title: pieces.evolve.es,
    lead: "Cada bola es un programa que enfría la misma sala el mismo día. Sobreviven los que gastan menos sin pasarse de temperatura.",
    one: "Siguiente generación",
    ten: "Diez de golpe",
    again: "Empezar otra vez",
    limit: `Exigir que no pase de ${LIMIT} °C`,
    limitHint: "Quítalo y verás qué aprende si nadie se lo exige.",
    gen: "Generación",
    save: "Energía frente al control estándar",
    hot: "Temperatura más alta",
    code: "El mejor programa hasta ahora",
    air: "aire de la calle",
    cap: "Energía de cada programa (control estándar = 100\u00a0%)",
    ok: "vale",
    bad: "se pasa de temperatura",
    best: "el mejor",
    cheat: "Ha aprendido a no enfriar: gasta poquísimo y cuece los servidores. Por eso el límite va dentro del examen.",
    fine: (x: string) => `El mejor gasta un ${x} menos que el control estándar de este juguete.`,
    start: "Todos se parecen al control estándar. Pasa de generación.",
    note: "Es un juguete para explicar el bucle, con una física muy simple. No son resultados del proyecto: todavía no los hay.",
    def: "enfriar(sala, calle, carga)",
    use: "usar",
    ret: "devolver",
    room: "sala",
    street: "calle",
    load: "carga",
    iff: "si",
  },
  en: {
    title: pieces.evolve.en,
    lead: "Every bead is a program cooling the same room on the same day. The ones that use least without overheating survive.",
    one: "Next generation",
    ten: "Ten at once",
    again: "Start again",
    limit: `Require it to stay under ${LIMIT} °C`,
    limitHint: "Switch it off to see what it learns when nobody asks for it.",
    gen: "Generation",
    save: "Energy against the standard control",
    hot: "Highest temperature",
    code: "The best program so far",
    air: "outside air",
    cap: "Energy used by each program (standard control = 100%)",
    ok: "valid",
    bad: "overheats",
    best: "the best",
    cheat: "It has learnt not to cool: it uses almost nothing and cooks the servers. That is why the limit is part of the exam.",
    fine: (x: string) => `The best one uses ${x} less than this toy's standard control.`,
    start: "They all look like the standard control. Move on a generation.",
    note: "A toy to explain the loop, with very simple physics. These are not results of the project: there are none yet.",
    def: "cool(room, outside, load)",
    use: "use",
    ret: "return",
    room: "room",
    street: "outside",
    load: "load",
    iff: "if",
  },
};

export default function Evolve({ lang }: DemoProps) {
  const t = T[lang];
  const [seed, setSeed] = useState(3);
  const [strict, setStrict] = useState(true);
  /** ya empezado, para que la gráfica se entienda de entrada; «Empezar otra vez» vuelve al principio */
  const [gens, setGens] = useState(() => {
    const o = [first(3)];
    while (o.length < 5) o.push(next(o[o.length - 1], true, o.length, 3));
    return o;
  });
  const [box, w] = useWidth();
  const go = (n: number) =>
    setGens((g) => {
      const o = [...g];
      for (let i = 0; i < n; i++) o.push(next(o[o.length - 1], strict, o.length, seed));
      return o;
    });
  const bests = gens.map((g) => sort(g, strict)[0]);
  const b = bests[bests.length - 1];
  const n = gens.length - 1;
  const span = Math.max(12, n);
  const H = 290;
  const B = H - 28;
  const x = scale(0, span, 40, w - 10);
  const low = Math.min(0.5, ...bests.map((q) => q.e - 0.04));
  const y = scale(Math.max(0, low), 1.25, B, 12);
  const ticks = [0, 0.25, 0.5, 0.75, 1].filter((k) => k >= Math.max(0, low));
  const cooked = b.hot > LIMIT;
  const f = (v: number, d: number) => num(lang, v, d);
  return (
    <Panel
      title={t.title}
      lead={t.lead}
      note={t.note}
      controls={
        <>
          <div className="acts">
            <button type="button" className="btn" onClick={() => go(1)} disabled={n >= 60}>
              {t.one}
            </button>
            <button type="button" className="btn-2" onClick={() => go(10)} disabled={n > 50}>
              {t.ten}
            </button>
          </div>
          <Check
            checked={strict}
            hint={t.limitHint}
            onChange={(v) => {
              setStrict(v);
              setGens([first(seed)]);
            }}
          >
            {t.limit}
          </Check>
          <div>
            <p className="tag">{t.code}</p>
            <pre className="code">
              <code>
                {`def ${t.def}:\n    ${t.iff} ${t.street} < ${f(b.g[2], 1)}:\n        ${t.use}(${t.air.replace(/ /g, "_")})\n    ${t.ret} ${f(b.g[1], 2)} × (${t.room} − ${f(b.g[0], 1)})${b.g[3] > 0.005 ? `\n           + ${f(b.g[3], 2)} × ${t.load}` : ""}`}
              </code>
            </pre>
          </div>
          <p>
            <button
              type="button"
              className="btn-txt"
              onClick={() => {
                setSeed(seed + 1);
                setGens([first(seed + 1)]);
              }}
              disabled={!n}
            >
              {t.again}
            </button>
          </p>
        </>
      }
    >
      <p className="say-big" role="status">
        {!n ? t.start : cooked ? t.cheat : t.fine(pct(lang, 1 - b.e))}
      </p>
      <Tiles
        items={[
          { label: t.gen, value: String(n) },
          { label: t.save, value: pct(lang, b.e) },
          { label: t.hot, value: `${f(b.hot, 1)} °C` },
        ]}
      />
      <div ref={box} className="plot">
        <p className="cap">{t.cap}</p>
        <svg viewBox={`0 0 ${w} ${H}`} width={w} height={H} aria-hidden="true">
          {ticks.map((k) => (
            <g key={k}>
              <line x1={0} x2={w} y1={y(k)} y2={y(k)} className={k === 1 ? "zero" : "grid"} />
              <text x={0} y={y(k) - 6} className="soft">
                {num(lang, k * 100)}
              </text>
            </g>
          ))}
          {gens.map((g, i) =>
            g.map((o, j) => {
              const cy = clamp(y(o.e), 8, B);
              const spread = Math.min(9, (w - 60) / span / 3.2);
              return <circle key={`${i}-${j}`} cx={x(i) + (((j * 7) % 11) / 5 - 1) * spread} cy={cy} r={3.4} className={o.hot > LIMIT ? "pt off" : "pt"} />;
            }),
          )}
          <path d={path(bests.map((q, i) => [x(i), y(q.e)] as const))} className="ln on" />
          <circle cx={x(n)} cy={y(b.e)} r={6.5} className="dot on" />
          {Array.from({ length: Math.floor(span / (span > 30 ? 10 : span > 14 ? 5 : 2)) + 1 }, (_, i) => i * (span > 30 ? 10 : span > 14 ? 5 : 2)).map((k) => (
            <text key={k} x={x(k)} y={H - 6} textAnchor="middle" className="soft">
              {k}
            </text>
          ))}
        </svg>
        <p className="key" aria-hidden="true">
          <span>
            <i className="k on" /> {t.best}
          </span>
          <span>
            <i className="k ball" /> {t.ok}
          </span>
          <span>
            <i className="k ball off" /> {t.bad}
          </span>
        </p>
      </div>
    </Panel>
  );
}
