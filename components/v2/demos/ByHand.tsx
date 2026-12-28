"use client";

import { useState } from "react";
import { profile } from "@/content/profile";
import { type DemoProps, eur, num, Panel, pct, Range, scale, Tiles, useWidth } from "./kit";

/** Cuánto cuesta un proceso hecho a mano. La parte que se ahorra se elige; se propone la del sistema de pagos, que es la medida. */
const T = {
  es: {
    title: "¿Cuánto cuesta hacerlo a mano?",
    lead: "Pon los números de un proceso tuyo. El 80 % es lo que bajó el ciclo de pagos en Classy: aquí se puede cambiar.",
    times: "Veces al mes",
    items: "Casos cada vez",
    itemsN: (n: number) => (n === 1 ? "1 caso" : `${n} casos`),
    mins: "Minutos por caso",
    cost: "Coste de una hora",
    cut: "Parte que haría el sistema",
    now: "A mano",
    after: "Con un sistema",
    hours: (n: string) => `${n} h`,
    year: "al año",
    free: "Se liberan",
    days: (n: string) => `${n} jornadas de 8 horas`,
    money: "Coste a mano",
    ask: "Escríbeme con esta cuenta",
    subject: "Un proceso que hacemos a mano",
    body: (a: string, b: string, c: string) => `Hola, Carlos:\n\nTenemos un proceso que hacemos a mano: ${a}. Son unas ${b} horas al año (${c}).\n\nEl proceso es: `,
    each: (t: number, i: number, m: number) => `${t} veces al mes, ${i} casos cada vez, ${m} minutos por caso`,
    note: "Una estimación con los números que pongas, no una promesa: cada proceso ahorra lo suyo.",
  },
  en: {
    title: "What does doing it by hand cost?",
    lead: "Enter the numbers of a process of yours. The 80% is how much the payment cycle at Classy shrank: you can change it here.",
    times: "Times a month",
    items: "Cases each time",
    itemsN: (n: number) => (n === 1 ? "1 case" : `${n} cases`),
    mins: "Minutes per case",
    cost: "Cost of one hour",
    cut: "Share the system would do",
    now: "By hand",
    after: "With a system",
    hours: (n: string) => `${n} h`,
    year: "a year",
    free: "Freed up",
    days: (n: string) => `${n} eight-hour days`,
    money: "Cost by hand",
    ask: "Write to me with these numbers",
    subject: "A process we do by hand",
    body: (a: string, b: string, c: string) => `Hi Carlos,\n\nWe have a process we do by hand: ${a}. It takes about ${b} hours a year (${c}).\n\nThe process is: `,
    each: (t: number, i: number, m: number) => `${t} times a month, ${i} cases each time, ${m} minutes per case`,
    note: "An estimate with the numbers you enter, not a promise: every process saves its own amount.",
  },
};

export default function ByHand({ lang }: DemoProps) {
  const t = T[lang];
  const [times, setTimes] = useState(8);
  const [items, setItems] = useState(25);
  const [mins, setMins] = useState(6);
  const [cost, setCost] = useState(25);
  const [cut, setCut] = useState(80);
  const [box, w] = useWidth();
  const hours = (times * 12 * items * mins) / 60;
  const after = hours * (1 - cut / 100);
  const n = (x: number) => num(lang, x, x < 10 ? 1 : 0);
  const x = scale(0, 1, 0, w);
  const mail = `mailto:${profile.email}?subject=${encodeURIComponent(t.subject)}&body=${encodeURIComponent(t.body(t.each(times, items, mins), n(hours), eur(lang, hours * cost)))}`;
  return (
    <Panel
      title={t.title}
      lead={t.lead}
      note={t.note}
      controls={
        <>
          <Range label={t.times} value={times} min={1} max={60} onChange={setTimes} show={String(times)} />
          <Range label={t.items} value={items} min={1} max={200} onChange={setItems} show={t.itemsN(items)} />
          <Range label={t.mins} value={mins} min={1} max={60} onChange={setMins} show={`${mins} min`} />
          <Range label={t.cost} value={cost} min={10} max={100} step={5} onChange={setCost} show={eur(lang, cost)} />
          <Range label={t.cut} value={cut} min={10} max={95} step={5} onChange={setCut} show={pct(lang, cut / 100)} />
        </>
      }
    >
      <div ref={box} className="plot">
        <svg viewBox={`0 0 ${w} 176`} width={w} height={176} aria-hidden="true">
          <text x={0} y={16}>
            {t.now}
          </text>
          <rect x={0} y={28} width={x(1)} height={34} className="bar" rx={2} />
          <text x={0} y={104} className="hot">
            {t.after}
          </text>
          <rect x={0} y={116} width={x(1)} height={34} className="bar ghost" rx={2} />
          <rect x={0} y={116} width={Math.max(3, x(1 - cut / 100))} height={34} className="bar on" rx={2} />
        </svg>
      </div>
      <Tiles
        items={[
          { label: t.now, value: t.hours(n(hours)), sub: t.year },
          { label: t.after, value: t.hours(n(after)), sub: t.year },
          { label: t.free, value: t.hours(n(hours - after)), sub: t.days(num(lang, (hours - after) / 8, 0)) },
          { label: t.money, value: eur(lang, hours * cost), sub: t.year },
        ]}
      />
      <p>
        <a className="btn" href={mail}>
          {t.ask}
        </a>
      </p>
    </Panel>
  );
}
