"use client";

import { useState } from "react";
import { pieces } from "@/content/pieces";
import { Check, Checks, type DemoProps, MADE_UP, Panel, path, pct, Range, scale, Tiles, useWidth } from "./kit";

/** Un lanzamiento con sus puntos: qué falta, qué va tarde y si eso para la salida. Las semanas se cuentan hacia atrás desde el día de salida. */
const TASKS = [
  { id: "licencia", due: 10, stops: true, say: { es: "la licencia", en: "the licence" }, name: { es: "Licencia concedida", en: "Licence granted" }, team: { es: "Legal", en: "Legal" } },
  { id: "precios", due: 8, stops: true, say: { es: "los precios", en: "the prices" }, name: { es: "Precios cerrados", en: "Prices agreed" }, team: { es: "Finanzas", en: "Finance" } },
  { id: "planos", due: 7, stops: false, say: { es: "los planos", en: "the drawings" }, name: { es: "Planos definitivos", en: "Final drawings" }, team: { es: "Producto", en: "Product" } },
  { id: "contrato", due: 6, stops: true, say: { es: "el contrato tipo", en: "the standard contract" }, name: { es: "Contrato tipo", en: "Standard contract" }, team: { es: "Legal", en: "Legal" } },
  { id: "renders", due: 5, stops: false, say: { es: "las fotos", en: "the photos" }, name: { es: "Fotos y renders", en: "Photos and renders" }, team: { es: "Marketing", en: "Marketing" } },
  { id: "piloto", due: 4, stops: false, say: { es: "el piso piloto", en: "the show flat" }, name: { es: "Piso piloto", en: "Show flat" }, team: { es: "Producto", en: "Product" } },
  { id: "ficha", due: 3, stops: false, say: { es: "la ficha", en: "the listing" }, name: { es: "Ficha publicada", en: "Listing published" }, team: { es: "Marketing", en: "Marketing" } },
  { id: "equipo", due: 1, stops: false, say: { es: "la formación del equipo", en: "training the team" }, name: { es: "Equipo comercial formado", en: "Sales team trained" }, team: { es: "Ventas", en: "Sales" } },
];
const WEEKS = 12;

const T = {
  es: {
    title: pieces.readiness.es,
    lead: "Marca lo que esté hecho y acerca el día de la salida. El color no lo pone nadie: sale de las reglas.",
    when: "Faltan para la salida",
    weeks: (n: number) => (n === 0 ? "es hoy" : n === 1 ? "1 semana" : `${n} semanas`),
    list: "Puntos para poder salir",
    pilot: "Este proyecto lleva piso piloto",
    progress: "Avance",
    of: (a: number, b: number) => `${a} hechos de ${b} que aplican`,
    late: "Vencidos",
    stop: "Bloquean la salida",
    done: "Verde: todo listo para salir.",
    redWhy: (x: string) => `Rojo: vamos tarde con ${x}, y sin eso no se puede salir.`,
    amberWhy: (x: string) => `Ámbar: vamos tarde con ${x}, pero eso no para la salida.`,
    greenWhy: "Verde: no hay nada vencido.",
    and: "y",
    today: "hoy",
    out: "salida",
    axis: "semanas antes de la salida",
  },
  en: {
    title: pieces.readiness.en,
    lead: "Tick what is done and bring the launch closer. Nobody sets the colour: it comes out of the rules.",
    when: "Time to launch",
    weeks: (n: number) => (n === 0 ? "it is today" : n === 1 ? "1 week" : `${n} weeks`),
    list: "What it needs before launch",
    pilot: "This project has a show flat",
    progress: "Progress",
    of: (a: number, b: number) => `${a} done of ${b} that apply`,
    late: "Overdue",
    stop: "Blocking the launch",
    done: "Green: everything is ready to go.",
    redWhy: (x: string) => `Red: running late on ${x}, and there is no launch without that.`,
    amberWhy: (x: string) => `Amber: running late on ${x}, but that does not stop the launch.`,
    greenWhy: "Green: nothing is overdue.",
    and: "and",
    today: "today",
    out: "launch",
    axis: "weeks before launch",
  },
};

export default function Readiness({ lang }: DemoProps) {
  const t = T[lang];
  const [left, setLeft] = useState(5);
  const [done, setDone] = useState(["licencia", "precios", "planos"]);
  const [pilot, setPilot] = useState(false);
  const [box, w] = useWidth();
  const tasks = TASKS.filter((x) => pilot || x.id !== "piloto");
  const ok = (id: string) => done.includes(id);
  const late = tasks.filter((x) => !ok(x.id) && left < x.due);
  const stop = late.filter((x) => x.stops);
  const n = tasks.filter((x) => ok(x.id)).length;
  const state = stop.length ? "red" : late.length ? "amber" : "green";
  const join = (xs: typeof TASKS) => {
    const s = xs.map((x) => x.say[lang]);
    return s.length > 1 ? `${s.slice(0, -1).join(", ")} ${t.and} ${s.at(-1)}` : s[0];
  };
  const why = state === "red" ? t.redWhy(join(stop)) : state === "amber" ? t.amberWhy(join(late)) : n === tasks.length ? t.done : t.greenWhy;

  const small = w < 560;
  const L = small ? 0 : 250;
  const R = 18;
  const row = small ? 48 : 36;
  const x = scale(WEEKS, 0, L + 10, w - R);
  const H = tasks.length * row + 46;
  return (
    <Panel
      second
      title={t.title}
      lead={t.lead}
      note={MADE_UP[lang]}
      controls={
        <>
          <Range label={t.when} value={WEEKS - left} min={0} max={WEEKS} onChange={(v) => setLeft(WEEKS - v)} show={t.weeks(left)} />
          <Checks label={t.list}>
            {tasks.map((x) => (
              <Check key={x.id} checked={ok(x.id)} onChange={(on) => setDone(on ? [...done, x.id] : done.filter((d) => d !== x.id))}>
                {x.name[lang]}
              </Check>
            ))}
          </Checks>
          <Check checked={pilot} onChange={setPilot}>
            {t.pilot}
          </Check>
        </>
      }
    >
      <p className="say-big light" data-state={state} role="status">
        <i aria-hidden="true" />
        {why}
      </p>
      <Tiles
        items={[
          { label: t.progress, value: pct(lang, n / tasks.length), sub: t.of(n, tasks.length) },
          { label: t.late, value: String(late.length) },
          { label: t.stop, value: String(stop.length) },
        ]}
      />
      <div ref={box} className="plot">
        <svg viewBox={`0 0 ${w} ${H}`} width={w} height={H} aria-hidden="true">
          {tasks.map((q, i) => {
            const y = i * row + (small ? 34 : 24);
            const bad = late.includes(q);
            const fine = ok(q.id);
            return (
              <g key={q.id}>
                <text x={0} y={small ? y - 16 : y + 5} className={bad ? "hot" : undefined}>
                  {q.name[lang]}
                  <tspan className="soft">{small ? `  ${q.team[lang]}` : ""}</tspan>
                </text>
                <line x1={x(WEEKS)} x2={x(0)} y1={y} y2={y} className="grid" />
                {bad ? <line x1={x(q.due)} x2={x(left)} y1={y} y2={y} className="due" data-halt={q.stops ? "" : undefined} /> : null}
                <circle cx={x(q.due)} cy={y} r={7} className={fine ? "dot full" : bad ? "dot bad" : "dot"} data-halt={bad && q.stops ? "" : undefined} />
              </g>
            );
          })}
          <path d={path([[x(left), 4], [x(left), H - 30]])} className="now" />
          <text x={x(left)} y={H - 12} textAnchor={left > 10 ? "start" : left < 1.5 ? "end" : "middle"} className="hot">
            {t.today}
          </text>
          {left > 2.4 ? (
            <text x={x(0)} y={H - 12} textAnchor="end" className="soft">
              {t.out}
            </text>
          ) : null}
        </svg>
      </div>
    </Panel>
  );
}
