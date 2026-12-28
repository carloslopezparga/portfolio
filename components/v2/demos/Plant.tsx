"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { pieces } from "@/content/pieces";
import { type DemoProps, num, Panel, path, pct, per, Pick, Range, scale, Tiles, useWidth } from "./kit";
import { type MCConfig, runBatch } from "./oleacarb/montecarlo";
import { minPrice, simulate, YEARS } from "./oleacarb/sim";

/** El caso realista de la memoria final y las distribuciones de su Monte Carlo «con lo que se sabe hoy». */
const REAL = { price_hc: 8, char_yield: 0.32, mill: 0.75, ms: 21500, capex_f: 1, p_bone: 150, aid_ier: 0 };
const TODAY: MCConfig = {
  modo: { price_hc: [6, 7.5, 10.5], char_yield: [0.205, 0.32, 0.37], mill: [0.6, 0.75, 0.866] },
  comunes: { capex_f: [0.85, 1, 1.35], p_bone: [130, 150, 200], p_el: [80, 110, 160], aid_ier: { valores: [0, 0.2, 0.3], prob: [0.4, 0.35, 0.25] }, delay: { valores: [0, 1, 2], prob: [0.6, 0.3, 0.1] } },
};
const RUNS = 1000;

const T = {
  es: {
    title: pieces.plant.es,
    lead: "El modelo económico de la memoria, en directo. Mueve lo que nadie puede asegurar.",
    price: "Precio del hard carbon",
    yield: "Carbonizado que da el hueso",
    capex: "Inversión frente a la estimada",
    bone: "Coste del hueso",
    aid: "Ayuda a la inversión",
    aids: [[0, "No"], [0.1, "10\u00a0%"], [0.2, "20\u00a0%"], [0.3, "30\u00a0%"]] as const,
    reset: "Volver al caso de la memoria",
    irr: "TIR real",
    npv: "VAN al 8\u00a0%",
    pay: "Se recupera en",
    years: (n: string) => `${n} años`,
    never: "no se recupera",
    from: "desde que arranca",
    min: "Precio mínimo",
    minSub: "para no perder dinero",
    yes: "Sale a cuenta: rinde más del 8\u00a0% que se le pide.",
    no: "No sale a cuenta: rinde menos del 8\u00a0% que se le pide.",
    cash: "Dinero acumulado, en millones de euros",
    this: "tu caso",
    memo: "memoria",
    mc: "Lanzar 1.000 escenarios al azar",
    mcAgain: "Otros 1.000",
    mcText: (a: string, b: string) => `En ${a} de ${b} escenarios la planta sale a cuenta.`,
    mcHint: "Cada escenario sortea todos los datos a la vez, dentro de lo que se sabe hoy. No depende de los mandos.",
    mcAxis: "VAN de cada escenario, en millones de euros",
    note: "Es el mismo código que usa la web del proyecto. Cifras de estudio, en euros constantes de 2026, no de una planta en marcha.",
  },
  en: {
    title: pieces.plant.en,
    lead: "The report's economic model, live. Move the things nobody can be sure of.",
    price: "Price of hard carbon",
    yield: "Char obtained from the olive pits",
    capex: "Investment against the estimate",
    bone: "Cost of the olive pits",
    aid: "Investment grant",
    aids: [[0, "None"], [0.1, "10%"], [0.2, "20%"], [0.3, "30%"]] as const,
    reset: "Back to the report's case",
    irr: "Real IRR",
    npv: "NPV at 8%",
    pay: "Paid back in",
    years: (n: string) => `${n} years`,
    never: "never paid back",
    from: "from start-up",
    min: "Lowest price",
    minSub: "that does not lose money",
    yes: "It pays off: it returns more than the 8% asked of it.",
    no: "It does not pay off: it returns less than the 8% asked of it.",
    cash: "Cumulative cash, in millions of euros",
    this: "your case",
    memo: "report",
    mc: "Run 1,000 random scenarios",
    mcAgain: "Another 1,000",
    mcText: (a: string, b: string) => `In ${a} of ${b} scenarios the plant pays off.`,
    mcHint: "Each scenario draws every input at once, within what is known today. It does not depend on the controls.",
    mcAxis: "NPV of each scenario, in millions of euros",
    note: "This is the same code the project's website runs. Study figures, in constant 2026 euros, not those of a running plant.",
  },
};

export default function Plant({ lang }: DemoProps) {
  const t = T[lang];
  const [v, setV] = useState(REAL);
  const [hover, setHover] = useState<number | null>(null);
  const [runs, setRuns] = useState<number[]>([]);
  const seed = useRef(7);
  const raf = useRef(0);
  const [box, w] = useWidth();
  const r = useMemo(() => simulate(v), [v]);
  const floor = useMemo(() => minPrice(v), [v]);
  const memo = useMemo(() => simulate(REAL), []);
  const set = (k: keyof typeof REAL) => (x: number) => setV({ ...v, [k]: x });
  const M = (x: number, d = 1) => (lang === "es" ? `${num("es", x, d)}\u00a0M€` : `${x < 0 ? "−" : ""}€${num("en", Math.abs(x), d)}M`);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const launch = () => {
    cancelAnimationFrame(raf.current);
    let all: number[] = [];
    const step = () => {
      all = [...all, ...runBatch(50, seed.current++, TODAY)];
      setRuns(all);
      if (all.length < RUNS) raf.current = requestAnimationFrame(step);
    };
    setRuns([]);
    step();
  };

  // dinero acumulado
  const H = 300;
  const B = H - 28;
  const lo = Math.min(-60, ...r.cum, ...memo.cum);
  const hi = Math.max(120, ...r.cum, ...memo.cum);
  const x = scale(YEARS[0], YEARS.at(-1)!, 40, w - 6);
  const y = scale(lo, hi, B, 26);
  const ticks = [-100, 0, 100, 200, 300, 400].filter((k) => k >= lo && k <= hi);
  const at = hover ?? null;

  // histograma
  const HH = 190;
  const bins = 32;
  const hx = scale(-60, 100, 0, w);
  const count = Array.from({ length: bins }, () => 0);
  runs.forEach((n) => count[Math.max(0, Math.min(bins - 1, Math.floor(((n + 60) / 160) * bins)))]++);
  const top = Math.max(1, ...count) * Math.max(1, RUNS / Math.max(1, runs.length)) ;
  const good = runs.filter((n) => n > 0).length;
  return (
    <Panel
      title={t.title}
      lead={t.lead}
      note={t.note}
      controls={
        <>
          <Range label={t.price} value={v.price_hc} min={4} max={11} step={0.1} onChange={set("price_hc")} show={per(lang, v.price_hc, "kg", 1)} />
          <Range label={t.yield} value={v.char_yield} min={0.2} max={0.38} step={0.005} onChange={set("char_yield")} show={pct(lang, v.char_yield, 1)} />
          <Range label={t.capex} value={v.capex_f} min={0.7} max={1.5} step={0.01} onChange={set("capex_f")} show={pct(lang, v.capex_f)} />
          <Range label={t.bone} value={v.p_bone} min={100} max={230} onChange={set("p_bone")} show={per(lang, v.p_bone, "t")} />
          <Pick label={t.aid} options={t.aids} value={v.aid_ier} onChange={set("aid_ier")} />
          <p>
            <button type="button" className="btn-txt" onClick={() => setV(REAL)} disabled={JSON.stringify(v) === JSON.stringify(REAL)}>
              {t.reset}
            </button>
          </p>
        </>
      }
    >
      <p className="say-big" role="status">
        {r.npv > 0 ? t.yes : t.no}
      </p>
      <Tiles
        items={[
          { label: t.irr, value: Number.isFinite(r.irr) ? pct(lang, r.irr, 1) : "–" },
          { label: t.npv, value: M(r.npv) },
          { label: t.pay, value: Number.isFinite(r.pb) ? t.years(num(lang, r.pb, 1)) : t.never, sub: Number.isFinite(r.pb) ? t.from : undefined },
          { label: t.min, value: per(lang, floor, "kg", 2), sub: t.minSub },
        ]}
      />
      <div ref={box} className="plot">
        <p className="cap">{t.cash}</p>
        <svg
          viewBox={`0 0 ${w} ${H}`}
          width={w}
          height={H}
          aria-hidden="true"
          onPointerMove={(e) => {
            const b = e.currentTarget.getBoundingClientRect();
            setHover(Math.max(0, Math.min(YEARS.length - 1, Math.round(x.inv(((e.clientX - b.left) / b.width) * w)) - YEARS[0])));
          }}
          onPointerLeave={() => setHover(null)}
        >
          {ticks.map((k) => (
            <g key={k}>
              <line x1={0} x2={w} y1={y(k)} y2={y(k)} className={k ? "grid" : "zero"} />
              <text x={0} y={y(k) - 6} className="soft">
                {num(lang, k)}
              </text>
            </g>
          ))}
          <path d={path(memo.cum.map((c, i) => [x(YEARS[i]), y(c)] as const))} className="ln" />
          <path d={path(r.cum.map((c, i) => [x(YEARS[i]), y(c)] as const))} className="ln on" />
          {[2030, 2040, 2050].map((k) => (
            <text key={k} x={x(k)} y={H - 6} textAnchor={k === 2050 ? "end" : "middle"} className="soft">
              {k}
            </text>
          ))}
          {at !== null ? (
            <g>
              <line x1={x(YEARS[at])} x2={x(YEARS[at])} y1={26} y2={B} className="now" />
              <circle cx={x(YEARS[at])} cy={y(memo.cum[at])} r={5} className="dot" />
              <circle cx={x(YEARS[at])} cy={y(r.cum[at])} r={6} className="dot on" />
              <text x={x(YEARS[at])} y={14} textAnchor={at > 16 ? "end" : at < 6 ? "start" : "middle"}>
                {YEARS[at]}: <tspan className="hot">{M(r.cum[at])}</tspan>
              </text>
            </g>
          ) : null}
        </svg>
        <p className="key" aria-hidden="true">
          <span>
            <i className="k on" /> {t.this}
          </span>
          <span>
            <i className="k" /> {t.memo}
          </span>
        </p>
      </div>
      <div className="mc">
        <button type="button" className="btn-2" onClick={launch}>
          {runs.length >= RUNS ? t.mcAgain : t.mc}
        </button>
        <p className="soft">{t.mcHint}</p>
        {runs.length ? (
          <div className="plot">
            <p className="say-big" role="status">
              {runs.length >= RUNS ? t.mcText(num(lang, good), num(lang, runs.length)) : "…"}
            </p>
            <svg viewBox={`0 0 ${w} ${HH}`} width={w} height={HH} aria-hidden="true">
              {count.map((c, i) => {
                const a = hx(-60 + (160 * i) / bins);
                const h = (c / top) * (HH - 44);
                return <rect key={i} x={a + 1} y={HH - 26 - h} width={Math.max(1, w / bins - 2)} height={h} className={i >= 12 ? "bar on" : "bar"} />;
              })}
              <line x1={0} x2={w} y1={HH - 26} y2={HH - 26} className="grid" />
              <line x1={hx(0)} x2={hx(0)} y1={8} y2={HH - 26} className="now" />
              {[-40, 0, 40, 80].map((k) => (
                <text key={k} x={hx(k)} y={HH - 6} textAnchor="middle" className="soft">
                  {num(lang, k)}
                </text>
              ))}
            </svg>
            <p className="cap">{t.mcAxis}</p>
          </div>
        ) : null}
      </div>
    </Panel>
  );
}
