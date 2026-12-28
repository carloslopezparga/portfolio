"use client";

import { useState } from "react";
import { pieces } from "@/content/pieces";
import { Check, Checks, type DemoProps, num, Panel, pct, Range, Tiles } from "./kit";

/**
 * Llenar una feria, al revés: de las empresas que se quieren confirmar a las que hay que escribir. Los números son inventados. Lo que
 * se ve es que el paso más flojo es el que más pesa, y que un segundo correo ahorra más trabajo del que da.
 */
type Step = "reply" | "meet" | "sign";
type Rates = Record<Step, number>;
/** El segundo correo convence a la mitad que el primero, de los que no contestaron. */
const again = (p: number) => p + (1 - p) * (p / 2);
/** Cuántas tienen que llegar a cada paso para acabar con las que se quieren: escritas, contestan, reunión, confirman. */
function chain(want: number, r: Rates, twice: boolean) {
  // un pelo menos antes de redondear hacia arriba: 20 / 0,4 no puede dar 51
  const up = (n: number, p: number) => Math.ceil(n / p - 1e-9);
  const meet = up(want, r.sign);
  const reply = up(meet, r.meet);
  return [up(reply, twice ? again(r.reply) : r.reply), reply, meet, want];
}
const STEPS: Step[] = ["reply", "meet", "sign"];
const MORE = 0.1;

const T = {
  es: {
    title: pieces.reach.es,
    lead: "Una feria se llena por pasos, y en cada uno se quedan algunas por el camino. Di cuántas quieres y cambia lo que pasa en cada paso.",
    note: "Ejemplo con números inventados: no son los de Induforum ni los de ninguna feria. Cuenta que un segundo correo convence a la mitad que el primero.",
    want: "Empresas que quiero confirmar",
    weeks: "Semanas que quedan",
    rates: { reply: "Contestan", meet: "De esas, aceptan una reunión", sign: "Y de esas, confirman" } satisfies Record<Step, string>,
    twice: "Escribir otra vez a quien no contesta",
    says: (want: string, n: string, week: string, weeks: number) => `Para confirmar ${want} hay que escribir a ${n}${weeks > 1 ? `: ${week} por semana` : ", y en una semana"}.`,
    rows: ["Escribo a", "Contestan", "Aceptan una reunión", "Confirman"],
    worst: "El paso que más pesa",
    names: { reply: "Contestar", meet: "La reunión", sign: "Confirmar" } satisfies Record<Step, string>,
    worstSub: (n: string) => `10 puntos más ahorran ${n}`,
    second: "Lo que ahorra insistir",
    secondSub: "correos a empresas nuevas",
    each: "Por cada una que confirma",
    eachSub: "empresas escritas",
  },
  en: {
    title: pieces.reach.en,
    lead: "A fair fills up in steps, and some companies drop out at each one. Say how many you want and change what happens at each step.",
    note: "An example with made-up numbers: they are not Induforum's or any other fair's. It counts a second email as half as convincing as the first.",
    want: "Companies I want to confirm",
    weeks: "Weeks left",
    rates: { reply: "Reply", meet: "Of those, agree to a meeting", sign: "And of those, confirm" } satisfies Record<Step, string>,
    twice: "Write again to those who do not reply",
    says: (want: string, n: string, week: string, weeks: number) => `To confirm ${want} you have to write to ${n}${weeks > 1 ? `: ${week} a week` : ", within a week"}.`,
    rows: ["I write to", "Reply", "Agree to a meeting", "Confirm"],
    worst: "The step that weighs most",
    names: { reply: "The reply", meet: "The meeting", sign: "Confirming" } satisfies Record<Step, string>,
    worstSub: (n: string) => `10 more points save ${n}`,
    second: "What writing again saves",
    secondSub: "emails to new companies",
    each: "For each one that confirms",
    eachSub: "companies written to",
  },
};

export default function Reach({ lang }: DemoProps) {
  const t = T[lang];
  const [want, setWant] = useState(20);
  const [weeks, setWeeks] = useState(10);
  const [r, setR] = useState<Rates>({ reply: 0.35, meet: 0.6, sign: 0.4 });
  const [twice, setTwice] = useState(false);
  const n = (x: number) => num(lang, x);

  const now = chain(want, r, twice);
  const [write] = now;
  // qué paso, mejorando lo mismo que los demás, ahorra más empresas
  const saves = STEPS.map((s) => [s, write - chain(want, { ...r, [s]: Math.min(1, r[s] + MORE) }, twice)[0]] as const).reduce((a, b) => (b[1] > a[1] ? b : a));
  const once = chain(want, r, false)[0] - chain(want, r, true)[0];
  const each = Math.round((write / want) * 10) / 10;

  return (
    <Panel
      title={t.title}
      lead={t.lead}
      note={t.note}
      controls={
        <>
          <Range label={t.want} value={want} min={5} max={80} onChange={setWant} show={n(want)} />
          <Range label={t.weeks} value={weeks} min={1} max={26} onChange={setWeeks} show={n(weeks)} />
          {STEPS.map((s) => (
            <Range key={s} label={t.rates[s]} value={Math.round(r[s] * 100)} min={10} max={90} step={5} onChange={(v) => setR({ ...r, [s]: v / 100 })} show={pct(lang, r[s])} />
          ))}
          <Checks>
            <Check checked={twice} onChange={setTwice}>
              {t.twice}
            </Check>
          </Checks>
        </>
      }
    >
      <p className="say-big" role="status">
        {t.says(n(want), n(write), n(Math.ceil(write / weeks)), weeks)}
      </p>
      <dl className="falls">
        {now.map((x, i) => (
          <div key={t.rows[i]} style={{ ["--p" as string]: `${((x / write) * 100).toFixed(2)}%` }}>
            <dt>{t.rows[i]}</dt>
            <dd>{n(x)}</dd>
          </div>
        ))}
      </dl>
      <Tiles
        items={[
          { label: t.worst, value: t.names[saves[0]], sub: t.worstSub(n(saves[1])) },
          { label: t.second, value: n(once), sub: t.secondSub },
          { label: t.each, value: num(lang, each, each % 1 ? 1 : 0), sub: t.eachSub },
        ]}
      />
    </Panel>
  );
}
