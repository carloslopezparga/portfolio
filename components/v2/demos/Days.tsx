"use client";

import { useState } from "react";
import { pieces } from "@/content/pieces";
import { MONTHS as SHORT } from "@/lib/i18n";
import { type DemoProps, Panel, Pick, Range, Tiles } from "./kit";

/**
 * Sesenta días contados de dos maneras. En España, el último domingo de octubre tiene 25 horas: quien suma 60 × 24 horas desde las
 * doce de la noche llega a las once de la noche del día anterior.
 */
const YEAR = 2026;
const DAY = 86400000;
const ADD = 60;
const utc = (m: number, d: number) => Date.UTC(YEAR, m, d);
const lastSunday = (m: number) => {
  const end = new Date(Date.UTC(YEAR, m + 1, 0));
  return Math.round((end.getTime() - utc(0, 1)) / DAY) - end.getUTCDay();
};
/** días del año en que cambia la hora */
const SPRING = lastSunday(2);
const AUTUMN = lastSunday(9);
/** horas que gana (o pierde) el reloj entre dos días, contando desde las doce de la noche */
const drift = (a: number, b: number) => (a <= AUTUMN && b > AUTUMN ? -1 : 0) + (a <= SPRING && b > SPRING ? 1 : 0);
const byHours = (a: number) => a + ADD + (drift(a, a + ADD) < 0 ? -1 : 0);
const WRONG = Array.from({ length: 365 - ADD }, (_, a) => a).filter((a) => byHours(a) !== a + ADD).length;
const MONTHS = Array.from({ length: 12 }, (_, m) => new Date(Date.UTC(YEAR, m + 1, 0)).getUTCDate());

const LONG = {
  es: ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
};

const T = {
  es: {
    title: pieces.days.es,
    lead: "Mueve el día en que acaba la obra. La fecha del cliente es sesenta días después, y depende de cómo se cuenten.",
    end: "Acaba la obra",
    how: "Sumar",
    hows: [["hours", "60\u00a0×\u00a024 horas"], ["days", "60 días de calendario"]] as const,
    fine: "Las dos cuentas dan lo mismo.",
    short: (x: string) => `Un día menos. Entre medias cambia la hora y la cuenta se queda en las once de la noche del ${x}.`,
    right: "Cuenta fechas, no horas: el cambio de hora le da igual.",
    client: "Fecha para el cliente",
    good: "La buena",
    wrong: "Fallos al año",
    wrongSub: `de ${365 - ADD} días posibles`,
    note: "Cambios de hora de España en 2026. Los plazos son de ejemplo.",
    chart: "Un punto por día. Encendidos, los del plazo; con aro, los días en que cambia la hora.",
  },
  en: {
    title: pieces.days.en,
    lead: "Move the day the work ends. The client's date is sixty days later, and it depends on how they are counted.",
    end: "The work ends",
    how: "Add",
    hows: [["hours", "60\u00a0×\u00a024 hours"], ["days", "60 calendar days"]] as const,
    fine: "Both sums give the same.",
    short: (x: string) => `One day short. The clocks change in between and the sum stops at eleven at night on ${x}.`,
    right: "It counts dates, not hours: the clock change makes no difference.",
    client: "Date for the client",
    good: "The right one",
    wrong: "Wrong in a year",
    wrongSub: `out of ${365 - ADD} possible days`,
    note: "Clock changes in Spain in 2026. The deadlines are an example.",
    chart: "One dot per day. Lit, the ones in the deadline; ringed, the days when the clocks change.",
  },
};

export default function Days({ lang }: DemoProps) {
  const t = T[lang];
  const [a, setA] = useState(252);
  const [how, setHow] = useState<"hours" | "days">("hours");
  // sin Intl: Safari abrevia septiembre de otra manera que el servidor, y React tiraba la página y la hacía de nuevo
  const say = (n: number, long = false) => {
    const d = new Date(utc(0, 1) + n * DAY);
    return `${d.getUTCDate()} ${long && lang === "es" ? "de " : ""}${(long ? LONG : SHORT)[lang][d.getUTCMonth()]}`;
  };
  const good = a + ADD;
  const got = how === "hours" ? byHours(a) : good;
  let day = 0;
  return (
    <Panel
      title={t.title}
      lead={t.lead}
      note={t.note}
      controls={
        <>
          <Range label={t.end} value={a} min={0} max={364 - ADD} onChange={setA} show={say(a, true)} />
          <Pick label={t.how} options={t.hows} value={how} onChange={setHow} />
        </>
      }
    >
      <p className="say-big" role="status">
        {got !== good ? t.short(say(got, true)) : how === "days" ? t.right : t.fine}
      </p>
      <Tiles
        items={[
          { label: t.client, value: say(got) },
          { label: t.good, value: say(good) },
          { label: t.wrong, value: String(how === "hours" ? WRONG : 0), sub: t.wrongSub },
        ]}
      />
      <div className="year" role="img" aria-label={t.chart}>
        {MONTHS.map((len, m) => (
          <p key={m}>
            <span>{SHORT[lang][m]}</span>
            {Array.from({ length: len }, () => {
              const n = day++;
              return <i key={n} data-on={n >= a && n <= got ? "" : undefined} data-end={n === a || n === got ? "" : undefined} data-miss={got !== good && n === good ? "" : undefined} data-clock={n === SPRING || n === AUTUMN ? "" : undefined} />;
            })}
          </p>
        ))}
      </div>
      <p className="fine">{t.chart}</p>
    </Panel>
  );
}
