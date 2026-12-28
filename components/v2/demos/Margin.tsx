"use client";

import { useState } from "react";
import { pieces } from "@/content/pieces";
import { type DemoProps, eur, num, Panel, path, pct, Pick, Range, scale, Tiles, useWidth } from "./kit";

/**
 * Lo que deja un evento según la gente que va, en cuatro formatos. Los números son inventados. Lo que se ve es que cada formato
 * reparte el riesgo de otra manera: con entradas, cada persona de más suma; a precio cerrado, resta.
 */
type Format = "night" | "day" | "sport" | "private";
interface Event {
  /** aforo y asistentes de partida */
  cap: number;
  people: number;
  /** lo que deja cada persona: entrada y barra */
  ticket: number;
  bar: number;
  /** lo que paga el cliente, si es a precio cerrado */
  fee?: number;
  sponsor: number;
  fixed: number;
  /** lo que cuesta cada persona: seguridad, limpieza, comida */
  each: number;
}
const FORMATS: Record<Format, Event> = {
  night: { cap: 1500, people: 900, ticket: 15, bar: 7, sponsor: 2000, fixed: 14500, each: 2.5 },
  day: { cap: 1200, people: 800, ticket: 20, bar: 5, sponsor: 5000, fixed: 17500, each: 4 },
  sport: { cap: 2000, people: 1500, ticket: 10, bar: 4, sponsor: 18000, fixed: 28000, each: 4.5 },
  private: { cap: 400, people: 180, ticket: 0, bar: 0, fee: 19000, sponsor: 0, fixed: 5500, each: 38 },
};
const PER = 50;
const WAGE = 110;

const income = (e: Event, n: number) => (e.fee ?? n * (e.ticket + e.bar)) + e.sponsor;
const profit = (e: Event, n: number) => income(e, n) - e.fixed - n * e.each - Math.ceil(n / PER) * WAGE;
/** Con entradas, desde cuántos se gana; a precio cerrado, hasta cuántos. Nada, si no pasa dentro del aforo. */
function turn(e: Event) {
  const ok = (n: number) => profit(e, n) >= 0;
  if (e.fee !== undefined) {
    let n = 0;
    while (n < e.cap && ok(n + 1)) n++;
    return ok(0) ? n : null;
  }
  // con las cuentas del personal a saltos, el primero desde el que ya no se vuelve a perder
  let n = e.cap;
  if (!ok(n)) return null;
  while (n > 0 && ok(n - 1)) n--;
  return n;
}

const T = {
  es: {
    title: pieces.margin.es,
    lead: "Cada formato reparte el riesgo de otra manera. Elige uno y mueve la gente que va.",
    note: `Ejemplo con números inventados: no son los de ninguna empresa ni de ningún evento. Cuenta una persona de staff por cada ${PER} asistentes, a ${WAGE}\u00a0€.`,
    format: "Formato",
    names: { night: "Noche", day: "Día", sport: "Deportivo", private: "Privado" } satisfies Record<Format, string>,
    people: "Asistentes",
    ticket: "Entrada",
    fee: "Precio cerrado",
    sponsor: "Patrocinio",
    fixed: "Sala, artistas y montaje",
    wins: (n: string, x: string) => `Con ${n} asistentes gana ${x}.`,
    loses: (n: string, x: string) => `Con ${n} asistentes pierde ${x}.`,
    from: (n: string) => `Empieza a ganar a partir de ${n}.`,
    upTo: (n: string) => `Aguanta hasta ${n}: a precio cerrado, cada invitado de más cuesta.`,
    never: "Con esas cuentas no gana ni llenando.",
    noFee: "Con ese precio pierde vaya quien vaya.",
    cap: "Resultado según la gente que va",
    even: "Punto de equilibrio",
    result: "Resultado",
    margin: "Margen",
    marginSub: "de lo que entra",
    less: "Si va un 20\u00a0% menos",
    none: "No hay",
    persons: "asistentes",
  },
  en: {
    title: pieces.margin.en,
    lead: "Each format spreads the risk in its own way. Pick one and change how many people come.",
    note: `An example with made-up numbers: they are not those of any company or event. It counts one staff member for every ${PER} people, at €${WAGE}.`,
    format: "Format",
    names: { night: "Night", day: "Day", sport: "Sports", private: "Private" } satisfies Record<Format, string>,
    people: "People",
    ticket: "Ticket",
    fee: "Fixed price",
    sponsor: "Sponsors",
    fixed: "Venue, artists and set-up",
    wins: (n: string, x: string) => `With ${n} people it makes ${x}.`,
    loses: (n: string, x: string) => `With ${n} people it loses ${x}.`,
    from: (n: string) => `It pays off from ${n} up.`,
    upTo: (n: string) => `It holds up to ${n}: at a fixed price, every extra guest costs money.`,
    never: "With those numbers it does not pay off even when full.",
    noFee: "At that price it loses money whoever comes.",
    cap: "Result by number of people",
    even: "Break-even",
    result: "Result",
    margin: "Margin",
    marginSub: "of what comes in",
    less: "With 20% fewer people",
    none: "None",
    persons: "people",
  },
};

export default function Margin({ lang }: DemoProps) {
  const t = T[lang];
  const [format, setFormat] = useState<Format>("night");
  const [e, setE] = useState<Event>(FORMATS.night);
  const set = (k: keyof Event) => (v: number) => setE({ ...e, [k]: v });
  const [box, w] = useWidth();
  const closed = e.fee !== undefined;
  const now = profit(e, e.people);
  const even = turn(e);
  const n = (x: number) => num(lang, x);

  const H = 290;
  const B = H - 28;
  // un punto por cada persona de staff: entre dos, el salto de su sueldo se vería como dientes de sierra
  const at = Array.from({ length: e.cap / PER + 1 }, (_, i) => i * PER);
  const all = at.map((x) => profit(e, x));
  const step = [1000, 2000, 5000, 10000, 20000].find((s) => (Math.max(...all, 0) - Math.min(...all, 0)) / s <= 6) ?? 50000;
  const top = Math.ceil(Math.max(...all, step) / step) * step;
  const low = Math.floor(Math.min(...all, 0) / step) * step;
  // a la izquierda, sitio para los importes: la línea no pasa por encima
  const x = scale(0, e.cap, 76, w - 8);
  const y = scale(low, top, B, 16);
  const ticks = Array.from({ length: Math.round((top - low) / step) + 1 }, (_, i) => low + i * step);
  const marks = [0, 0.25, 0.5, 0.75, 1].map((k) => Math.round((e.cap * k) / 25) * 25);
  const says = `${now >= 0 ? t.wins(n(e.people), eur(lang, now)) : t.loses(n(e.people), eur(lang, -now))} ${even === null ? (closed ? t.noFee : t.never) : closed ? t.upTo(n(even)) : t.from(n(even))}`;

  return (
    <Panel
      title={t.title}
      lead={t.lead}
      note={t.note}
      controls={
        <>
          <Pick
            label={t.format}
            options={(Object.keys(FORMATS) as Format[]).map((k) => [k, t.names[k]] as const)}
            value={format}
            onChange={(k) => {
              setFormat(k);
              setE(FORMATS[k]);
            }}
          />
          <Range label={t.people} value={e.people} min={0} max={e.cap} step={10} onChange={set("people")} show={n(e.people)} />
          {closed ? <Range label={t.fee} value={e.fee!} min={4000} max={40000} step={500} onChange={set("fee")} show={eur(lang, e.fee!)} /> : <Range label={t.ticket} value={e.ticket} min={0} max={50} onChange={set("ticket")} show={eur(lang, e.ticket)} />}
          <Range label={t.fixed} value={e.fixed} min={1000} max={50000} step={500} onChange={set("fixed")} show={eur(lang, e.fixed)} />
          {closed ? null : <Range label={t.sponsor} value={e.sponsor} min={0} max={40000} step={500} onChange={set("sponsor")} show={eur(lang, e.sponsor)} />}
        </>
      }
    >
      <p className="say-big" role="status">
        {says}
      </p>
      <div ref={box} className="plot">
        <p className="cap">{t.cap}</p>
        <svg viewBox={`0 0 ${w} ${H}`} width={w} height={H} aria-hidden="true">
          {ticks.map((k) => (
            <g key={k}>
              <line x1={0} x2={w} y1={y(k)} y2={y(k)} className={k ? "grid" : "zero"} />
              <text x={0} y={y(k) - 6} className="soft">
                {eur(lang, k)}
              </text>
            </g>
          ))}
          <path d={path(at.map((p, i) => [x(p), y(all[i])] as const))} className="ln on" />
          {even !== null && even > 0 && even < e.cap ? <circle cx={x(even)} cy={y(0)} r={5} className="dot" /> : null}
          <line x1={x(e.people)} x2={x(e.people)} y1={16} y2={B} className="now" />
          <circle cx={x(e.people)} cy={y(now)} r={7} className={now >= 0 ? "dot on" : "dot bad"} />
          {marks.map((k, i) => (
            <text key={i} x={x(k)} y={H - 6} textAnchor={i === 0 ? "start" : i === marks.length - 1 ? "end" : "middle"} className="soft">
              {n(k)}
            </text>
          ))}
        </svg>
      </div>
      <Tiles
        items={[
          { label: t.even, value: even === null ? t.none : n(even), sub: even === null ? undefined : t.persons },
          { label: t.result, value: eur(lang, now) },
          { label: t.margin, value: income(e, e.people) ? pct(lang, now / income(e, e.people)) : "–", sub: t.marginSub },
          { label: t.less, value: eur(lang, profit(e, Math.round(e.people * 0.8))) },
        ]}
      />
    </Panel>
  );
}
