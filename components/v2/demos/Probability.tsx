"use client";

import { useState } from "react";
import { pieces } from "@/content/pieces";
import { type DemoProps, num, Panel, path, pct, Pick, Range, scale, Tiles, useWidth } from "./kit";
import { npdf, nsf, tpdf, tsf } from "./stats";

/**
 * La misma cuenta que hace volstack/pricing.py, con los parámetros ajustados del repositorio (models/model.json, tcal): ν y c
 * de la t de Student para cada plazo de 1 a 14 minutos. El mercado se resuelve con la media del último minuto, que se mueve
 * menos que el precio: por eso la varianza no crece con todo el tiempo que queda.
 */
const NU = [3.0602, 3.6263, 3.843, 3.9352, 4.0001, 4.0762, 4.134, 4.1668, 4.19, 4.2039, 4.2088, 4.2234, 4.2277, 4.2252];
const C = [1.6863, 1.6159, 1.6223, 1.6094, 1.601, 1.5947, 1.586, 1.5778, 1.5732, 1.5658, 1.5624, 1.5582, 1.5534, 1.5501];
const FEE = 0.07;
const EDGE = 0.03;

const T = {
  es: {
    title: pieces.probability.es,
    lead: "Bitcoin abrió a un precio y quedan unos minutos. ¿Cerrará por encima? Mueve la situación y compara con lo que pide el mercado.",
    left: "Quedan",
    mins: (n: number) => (n === 1 ? "1 minuto" : `${n} minutos`),
    dist: "Ahora está",
    above: (x: string) => `${x} por encima`,
    below: (x: string) => `${x} por debajo`,
    at: "donde abrió",
    vol: "El precio se mueve",
    vols: [[4, "Poco"], [6, "Normal"], [12, "Mucho"]] as const,
    ask: "El mercado vende Up a",
    up: "Cierra por encima",
    down: "Cierra por debajo",
    p: "Probabilidad de Up",
    n: "Con una normal",
    nSub: "sin colas gordas",
    cost: "Coste de Up",
    fee: (x: string) => `${x} ¢ son comisión`,
    edge: "Ventaja",
    per: "por contrato",
    buy: (s: string) => `El simulador compraría ${s}, con dinero ficticio.`,
    no: "El simulador no opera: la ventaja no llega a los 3\u00a0¢ que exige.",
    open: "precio de apertura",
    now: "ahora",
    t: "t de Student",
    norm: "normal",
    note: "La fórmula y los parámetros son los del repositorio. Que aquí salga ventaja no quiere decir que la haya: con las reglas congeladas, en 10.752 mercados nuevos fue del 0,0\u00a0%. No es asesoramiento financiero.",
  },
  en: {
    title: pieces.probability.en,
    lead: "Bitcoin opened at a price and there are a few minutes left. Will it close above it? Change the situation and compare it with what the market asks.",
    left: "Time left",
    mins: (n: number) => (n === 1 ? "1 minute" : `${n} minutes`),
    dist: "It is now",
    above: (x: string) => `${x} above`,
    below: (x: string) => `${x} below`,
    at: "where it opened",
    vol: "The price moves",
    vols: [[4, "A little"], [6, "As usual"], [12, "A lot"]] as const,
    ask: "The market sells Up at",
    up: "Closes above",
    down: "Closes below",
    p: "Probability of Up",
    n: "With a normal",
    nSub: "no fat tails",
    cost: "Cost of Up",
    fee: (x: string) => `${x}¢ of it is the fee`,
    edge: "Edge",
    per: "per contract",
    buy: (s: string) => `The simulator would buy ${s}, with fake money.`,
    no: "The simulator stays out: the edge is below the 3¢ it asks for.",
    open: "opening price",
    now: "now",
    t: "Student-t",
    norm: "normal",
    note: "The formula and the parameters are the repository's. An edge here does not mean there is one: with the rules frozen, over 10,752 new markets it was 0.0%. This is not financial advice.",
  },
};

export default function Probability({ lang }: DemoProps) {
  const t = T[lang];
  const [mins, setMins] = useState(5);
  const [bp, setBp] = useState(4);
  const [vol, setVol] = useState<4 | 6 | 12>(6);
  const [ask, setAsk] = useState(60);
  const [box, w] = useWidth();

  const v = (vol * 1e-4) ** 2 * (mins - 1 + 1 / 3); // varianza hasta la media del último minuto
  const nu = NU[mins - 1];
  const sd = C[mins - 1] * Math.sqrt(v);
  const s = sd * Math.sqrt((nu - 2) / nu);
  const d = bp * 1e-4;
  const p = tsf(-d / s, nu);
  const pn = nsf(-d / sd);
  const fee = FEE * (ask / 100) * (1 - ask / 100);
  const edgeUp = p - ask / 100 - fee;
  const edgeDown = 1 - p - (1 - ask / 100) - fee;
  const side = edgeUp >= edgeDown ? "Up" : "Down";
  const edge = Math.max(edgeUp, edgeDown);
  const cents = (x: number) => `${num(lang, x * 100, 1)}${lang === "es" ? "\u00a0" : ""}¢`;
  const dist = pct(lang, Math.abs(d), 2);

  const H = 270;
  const base = H - 36;
  const X = 0.0055;
  const x = scale(-X, X, 0, w);
  const N = 220;
  const xs = Array.from({ length: N + 1 }, (_, i) => -X + (2 * X * i) / N);
  const peak = Math.max(tpdf(0, nu) / s, npdf(0) / sd);
  const y = (f: number) => base - (f / peak) * (base - 34);
  const tp = xs.map((r) => [x(r), y(tpdf((r - d) / s, nu) / s)] as const);
  const np = xs.map((r) => [x(r), y(npdf((r - d) / sd) / sd)] as const);
  const area = (pts: (readonly [number, number])[]) => (pts.length ? `${path(pts)}L${pts.at(-1)![0].toFixed(1)} ${base}L${pts[0][0].toFixed(1)} ${base}Z` : "");
  return (
    <Panel
      title={t.title}
      lead={t.lead}
      note={t.note}
      controls={
        <>
          <Range label={t.left} value={mins} min={1} max={14} onChange={setMins} show={t.mins(mins)} />
          <Range label={t.dist} value={bp} min={-30} max={30} onChange={setBp} show={bp > 0 ? t.above(dist) : bp < 0 ? t.below(dist) : t.at} />
          <Pick label={t.vol} options={t.vols} value={vol} onChange={setVol} />
          <Range label={t.ask} value={ask} min={5} max={95} onChange={setAsk} show={`${ask}${lang === "es" ? "\u00a0" : ""}¢`} />
        </>
      }
    >
      <div ref={box} className="plot">
        <svg viewBox={`0 0 ${w} ${H}`} width={w} height={H} aria-hidden="true">
          <path d={area(tp.filter(([a]) => a <= x(0)))} className="fill" />
          <path d={area(tp.filter(([a]) => a >= x(0)))} className="fill on" />
          <path d={path(np)} className="ln dash" />
          <path d={path(tp)} className="ln on" />
          <line x1={0} x2={w} y1={base} y2={base} className="grid" />
          <line x1={x(0)} x2={x(0)} y1={24} y2={base} className="now" />
          <text x={x(0)} y={14} textAnchor="middle" className="soft">
            {t.open}
          </text>
          <circle cx={x(d)} cy={base} r={6} className="dot full" />
          <text x={x(d)} y={base + 24} textAnchor="middle">
            {t.now}
          </text>
          <text x={0} y={52}>
            {t.down}
            <tspan x={0} dy={30} className="n">
              {pct(lang, 1 - p, 1)}
            </tspan>
          </text>
          <text x={w} y={52} textAnchor="end">
            {t.up}
            <tspan x={w} dy={30} className="n hot">
              {pct(lang, p, 1)}
            </tspan>
          </text>
        </svg>
        <p className="key" aria-hidden="true">
          <span>
            <i className="k on" /> {t.t}
          </span>
          <span>
            <i className="k dash" /> {t.norm}
          </span>
        </p>
      </div>
      <Tiles
        items={[
          { label: t.p, value: pct(lang, p, 1) },
          { label: t.n, value: pct(lang, pn, 1), sub: t.nSub },
          { label: t.cost, value: cents(ask / 100 + fee), sub: t.fee(num(lang, fee * 100, 1)) },
          { label: `${t.edge} (${side})`, value: `${edge > 0 ? "+" : ""}${cents(edge)}`, sub: t.per },
        ]}
      />
      <p className="say-big" role="status">
        {edge >= EDGE ? t.buy(side) : t.no}
      </p>
    </Panel>
  );
}
