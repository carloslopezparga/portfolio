"use client";

import { useState } from "react";
import { pieces } from "@/content/pieces";
import { type DemoProps, Panel } from "./kit";

/** Lo que avisa un agente, lo que se tira antes de enseñarlo y cómo queda la oficina. */
type State = "read" | "write" | "test" | "wait" | "done" | "idle";
const DESKS = [
  { id: "web", name: { es: "Tienda", en: "Shop" } },
  { id: "bot", name: { es: "Bot de avisos", en: "Alerts bot" } },
  { id: "doc", name: { es: "Manual", en: "Handbook" } },
  { id: "app", name: { es: "Reservas", en: "Bookings" } },
];
/** keep: lo que se queda. drop: lo que se tira. */
const FEED: { desk: number; state: State; keep: [string, string][]; drop: [string, string][] }[] = [
  { desk: 0, state: "write", keep: [["event", "PreToolUse"], ["tool", "Edit"]], drop: [["file", "src/checkout/pay.ts"], ["text", "const total = cart.sum()…"]] },
  { desk: 1, state: "read", keep: [["event", "PreToolUse"], ["tool", "Read"]], drop: [["file", ".env.local"]] },
  { desk: 3, state: "test", keep: [["event", "PreToolUse"], ["tool", "Bash"]], drop: [["command", "npm test -- --watch=false"]] },
  { desk: 1, state: "wait", keep: [["event", "Notification"], ["kind", "permission"]], drop: [["message", "Allow: git push origin main?"]] },
  { desk: 2, state: "write", keep: [["event", "PreToolUse"], ["tool", "Write"]], drop: [["file", "docs/start.md"], ["text", "# Getting started…"]] },
  { desk: 0, state: "done", keep: [["event", "Stop"]], drop: [["last_message", "The payment page now…"]] },
  { desk: 3, state: "wait", keep: [["event", "Notification"], ["kind", "permission"]], drop: [["message", "Allow: rm -rf dist?"]] },
];

const T = {
  es: {
    title: pieces.events.es,
    lead: "Cada aviso de un agente pasa por aquí. Púlsalo y mira qué se queda, qué se tira y qué cambia en la oficina.",
    next: "Llega otro aviso",
    again: "Empezar otra vez",
    raw: "Lo que manda el agente",
    kept: "Se queda",
    dropped: "Se tira aquí mismo",
    office: "La oficina",
    s: { read: "lee", write: "escribe", test: "prueba", wait: "necesita tu permiso", done: "ha terminado", idle: "sin nada que hacer" },
    first: (x: string) => `${x} está parado esperando tu permiso.`,
    many: (n: number, x: string) => `Hay ${n} esperando tu permiso. El que más lleva: ${x}.`,
    ok: "Dar permiso",
    calm: "Nadie te espera: todos trabajan.",
    note: "Simulación con avisos inventados. Las reglas son las del diseño: fuera del ordenador no sale ni el código, ni las órdenes, ni los mensajes.",
    start: "Aún no ha llegado ningún aviso.",
  },
  en: {
    title: pieces.events.en,
    lead: "Every notice from an agent goes through here. Press the button and see what stays, what is thrown away and what changes in the office.",
    next: "Another notice arrives",
    again: "Start again",
    raw: "What the agent sends",
    kept: "Stays",
    dropped: "Thrown away on the spot",
    office: "The office",
    s: { read: "reading", write: "writing", test: "testing", wait: "needs your permission", done: "finished", idle: "nothing to do" },
    first: (x: string) => `${x} is stopped, waiting for your permission.`,
    many: (n: number, x: string) => `There are ${n} waiting for your permission. Longest wait: ${x}.`,
    ok: "Allow",
    calm: "Nobody is waiting: everyone is working.",
    note: "A simulation with made-up notices. The rules are the design's: no code, no commands and no messages ever leave the computer.",
    start: "No notice has arrived yet.",
  },
};

export default function Events({ lang }: DemoProps) {
  const t = T[lang];
  const [n, setN] = useState(4);
  const [fine, setFine] = useState<number[]>([]);
  const ev = n ? FEED[n - 1] : null;
  const state = DESKS.map((_, d) => {
    for (let i = n - 1; i >= 0; i--) if (FEED[i].desk === d) return FEED[i].state === "wait" && fine.includes(i) ? "test" : FEED[i].state;
    return "idle" as State;
  });
  // los que esperan, por orden de llegada: un aviso posterior de la misma mesa ya lo ha resuelto
  const waiting = FEED.slice(0, n).map((f, i) => ({ ...f, i })).filter((f) => f.state === "wait" && !fine.includes(f.i) && !FEED.slice(f.i + 1, n).some((g) => g.desk === f.desk));
  const name = (d: number) => DESKS[d].name[lang];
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
                if (n < FEED.length) return setN(n + 1);
                setN(0);
                setFine([]);
              }}
            >
              {n < FEED.length ? t.next : t.again}
            </button>
          </div>
          <div className="raw">
            <p className="tag">{t.raw}</p>
            {ev ? (
              <dl>
                <dt>{t.kept}</dt>
                {ev.keep.map(([k, v]) => (
                  <dd key={k}>
                    <code>
                      {k}: {v}
                    </code>
                  </dd>
                ))}
                <dt>{t.dropped}</dt>
                {ev.drop.map(([k, v]) => (
                  <dd key={k}>
                    <code>
                      <del>
                        {k}: {v}
                      </del>
                    </code>
                  </dd>
                ))}
              </dl>
            ) : (
              <p className="soft">{t.start}</p>
            )}
          </div>
        </>
      }
    >
      <p className="say-big" aria-live="polite">
        {!waiting.length ? t.calm : waiting.length === 1 ? t.first(name(waiting[0].desk)) : t.many(waiting.length, name(waiting[0].desk))}
      </p>
      {waiting.length ? (
        <p>
          <button type="button" className="btn-2" onClick={() => setFine([...fine, waiting[0].i])}>
            {t.ok}: {name(waiting[0].desk)}
          </button>
        </p>
      ) : null}
      <ul className="desks" aria-label={t.office}>
        {DESKS.map((d, i) => (
          <li key={d.id} data-state={state[i]}>
            <i aria-hidden="true" />
            <b>{d.name[lang]}</b>
            <span>{t.s[state[i]]}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
