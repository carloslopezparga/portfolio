"use client";

import { useState } from "react";
import { pieces } from "@/content/pieces";
import { type DemoProps, eur, num, Panel, pct, Range, Tiles } from "./kit";
import { readings, split } from "./odds";

const READS = readings(400);
const gap = (i: number) => split(READS[i], 100).sum < 1;

const T = {
  es: {
    title: pieces.arbitrage.es,
    lead: "Tres plataformas ponen precio a lo mismo y nunca a la vez. Pide lecturas hasta que las mejores cuotas sumen menos del 100\u00a0%.",
    one: "Otra lectura",
    until: "Leer hasta que haya hueco",
    money: "Dinero para repartir",
    what: "Resultado",
    houses: ["Norte", "Sur", "Este"],
    outs: ["Local", "Empate", "Visitante"],
    best: "La mejor, en probabilidad",
    sum: "Suman",
    yes: (x: string) => `Hay hueco: repartiendo así se gana un ${x} salga lo que salga.`,
    no: (x: string) => `No hay hueco: repartiendo así se perdería un ${x} salga lo que salga.`,
    took: (n: number) => (n === 1 ? "Ha salido a la primera lectura." : `Han hecho falta ${n} lecturas.`),
    alert: "Avisa",
    quiet: "Sin aviso",
    leg: (out: string, at: string) => `${out}, en ${at}`,
    back: (x: string) => `si sale, cobra ${x}`,
    ring: (s: string, x: string, open: boolean) => `Las mejores cuotas suman ${s}: ${open ? `falta un ${x} para cerrar el anillo` : `el anillo se cierra y sobra un ${x}`}.`,
    note: "Plataformas y cuotas inventadas. Un hueco de verdad dura poco, y la cuota puede cambiar antes de llegar. No es asesoramiento financiero ni una invitación a apostar.",
  },
  en: {
    title: pieces.arbitrage.en,
    lead: "Three platforms price the same thing, and never at the same time. Ask for readings until the best odds add up to less than 100%.",
    one: "Another reading",
    until: "Read until there is a gap",
    money: "Money to split",
    what: "Outcome",
    houses: ["North", "South", "East"],
    outs: ["Home", "Draw", "Away"],
    best: "The best, as a probability",
    sum: "Total",
    yes: (x: string) => `There is a gap: split this way, it makes ${x} whatever happens.`,
    no: (x: string) => `No gap: split this way, it would lose ${x} whatever happens.`,
    took: (n: number) => (n === 1 ? "It came up on the first reading." : `It took ${n} readings.`),
    alert: "Alert",
    quiet: "No alert",
    leg: (out: string, at: string) => `${out}, at ${at}`,
    back: (x: string) => `if it happens, pays ${x}`,
    ring: (s: string, x: string, open: boolean) => `The best odds add up to ${s}: ${open ? `${x} short of closing the ring` : `the ring closes, with ${x} to spare`}.`,
    note: "Made-up platforms and odds. A real gap does not last, and the odds can change before you get there. Not financial advice, and not an invitation to bet.",
  },
};

const SIZE = 216;
const C = SIZE / 2;
/** Un arco del anillo: de qué parte a qué parte de la vuelta, en el sentido del reloj. */
const arc = (r: number, a: number, b: number) => {
  const at = (f: number) => {
    const w = (f - 0.25) * Math.PI * 2;
    return `${(C + r * Math.cos(w)).toFixed(2)} ${(C + r * Math.sin(w)).toFixed(2)}`;
  };
  return `M${at(a)}A${r} ${r} 0 ${b - a > 0.5 ? 1 : 0} 1 ${at(b)}`;
};

export default function Arbitrage({ lang }: DemoProps) {
  const t = T[lang];
  const [i, setI] = useState(0);
  const [took, setTook] = useState(0);
  const [money, setMoney] = useState(100);
  const { legs, sum, gain } = split(READS[i], money);
  const open = sum < 1;
  const after = (from: number) => (from + 1) % READS.length;
  const hunt = () => {
    let n = 1;
    let k = after(i);
    while (!gap(k)) {
      k = after(k);
      n++;
    }
    setI(k);
    setTook(n);
  };
  // el hueco queda arriba a la derecha, como en la figura
  const from = 0.12 + Math.max(0, 1 - sum) / 2;
  const cuts = legs.reduce((a, l) => [...a, a[a.length - 1] + l.p / Math.max(1, sum)], [from]);
  return (
    <Panel
      title={t.title}
      lead={t.lead}
      note={t.note}
      controls={
        <>
          <div className="acts">
            <button
              type="button"
              className="btn"
              onClick={() => {
                setI(after(i));
                setTook(0);
              }}
            >
              {t.one}
            </button>
            <button type="button" className="btn-2" onClick={hunt}>
              {t.until}
            </button>
          </div>
          <Range label={t.money} value={money} min={50} max={1000} step={50} onChange={setMoney} show={eur(lang, money)} />
        </>
      }
    >
      <p className="say-big" aria-live="polite">
        {(open ? t.yes : t.no)(pct(lang, Math.abs(gain), 1))} {open && took ? t.took(took) : null}
      </p>
      <div className="odds">
        <table className="tbl">
          <thead>
            <tr>
              <th scope="col">{t.what}</th>
              {t.houses.map((h) => (
                <th key={h} scope="col" className="r">
                  {h}
                </th>
              ))}
              <th scope="col" className="r">
                {t.best}
              </th>
            </tr>
          </thead>
          <tbody>
            {legs.map((l, j) => (
              <tr key={t.outs[j]}>
                <th scope="row">{t.outs[j]}</th>
                {READS[i].map((q, k) => (
                  <td key={t.houses[k]} className={k === l.at ? "r hot" : "r soft"}>
                    {num(lang, q[j], 2)}
                  </td>
                ))}
                <td className="r">{pct(lang, l.p, 1)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row" colSpan={4}>
                {t.sum}
              </th>
              <td className={open ? "r hot" : "r"}>{pct(lang, sum, 1)}</td>
            </tr>
          </tfoot>
        </table>
        <svg className="loop" viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={t.ring(pct(lang, sum, 1), pct(lang, Math.abs(1 - sum), 1), open)}>
          {t.outs.map((o, j) => (
            <path key={o} data-n={j} d={arc(82, cuts[j] + 0.004, cuts[j + 1] - 0.004)} />
          ))}
          {open ? <path className="miss" d={arc(82, cuts[3] + 0.001, from + 1 - 0.001)} /> : null}
          {/* por fuera, lo que falta o lo que sobra */}
          <path className={open ? "over on" : "over"} d={open ? arc(103, cuts[3], from + 1) : arc(103, from, from + sum - 1)} />
          <text x={C} y={C + 4} textAnchor="middle">
            {pct(lang, sum, 1)}
          </text>
          <text className="soft" x={C} y={C + 28} textAnchor="middle">
            {open ? t.alert : t.quiet}
          </text>
        </svg>
      </div>
      <Tiles items={legs.map((l, j) => ({ label: t.leg(t.outs[j], t.houses[l.at]), value: eur(lang, l.stake, 2), sub: t.back(eur(lang, l.back, 2)) }))} />
    </Panel>
  );
}
