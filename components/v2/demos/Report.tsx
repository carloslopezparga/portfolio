"use client";

import { useState } from "react";
import { Check, type DemoProps, MADE_UP, Panel, Pick } from "./kit";

/** Una semana del informe: lo que hace la herramienta cada día y lo que acaba saliendo en el correo. */
const JOBS = [
  {
    id: "olivar",
    name: { es: "Residencial Olivar", en: "Olivar Homes" },
    raw: { es: "hablado con el arquitecto el martes, faltan 2 planos de la baja, los manda el jueves. licencia sigue en el ayto, dicen q unas 3 semanas", en: "spoke to the architect tue, 2 ground-floor drawings missing, he sends them thu. licence still w/ the council, abt 3 weeks they say" },
    sum: { es: "La licencia tardará unas tres semanas. Faltan dos planos de la planta baja, que llegan el jueves.", en: "The licence will take about three weeks. Two ground-floor drawings are missing and arrive on Thursday." },
  },
  {
    id: "levante",
    name: { es: "Torre Levante", en: "Levante Tower" },
    raw: { es: "empezamos a vender el lunes 12!! quedan 3 pisos sin precio, lo está mirando finanzas", en: "sales open monday 12!! 3 flats still w/o a price, finance is on it" },
    sum: { es: "La venta empieza el lunes 12. Finanzas está revisando los tres pisos que siguen sin precio.", en: "Sales open on Monday 12. Finance is reviewing the three flats that still have no price." },
  },
  {
    id: "norte",
    late: true,
    name: { es: "Parque Norte", en: "North Park" },
    raw: { es: "ok todo. renders aprobados ayer, a imprenta el miércoles", en: "all ok. renders approved yesterday, off to print wed" },
    sum: { es: "Los renders están aprobados y van a imprenta el miércoles.", en: "The renders are approved and go to print on Wednesday." },
  },
  {
    id: "muelle",
    name: { es: "Muelle 9", en: "Pier 9" },
    raw: { es: "parado hasta q el banco conteste. les escribo otra vez el lunes si no dicen nada", en: "on hold til the bank replies. writing again monday if nothing" },
    sum: { es: "En espera de la respuesta del banco. Si no llega, se les vuelve a escribir el lunes.", en: "Waiting for the bank to reply. If nothing comes, they get another email on Monday." },
  },
] as const;

const T = {
  es: {
    title: "Una semana en el informe",
    lead: "Elige el día y mira qué hace la herramienta. Después, ponle problemas.",
    day: "Día",
    days: ["Jueves", "Viernes", "Domingo", "Lunes"],
    in: "Proyectos de esta semana",
    late: "sin actualizar",
    came: "Parque Norte contesta al aviso",
    fail: "El modelo de IA falla",
    pause: "Pausa general",
    open: (n: number) => `Se abre la semana con ${n} ${n === 1 ? "proyecto" : "proyectos"}. Cada responsable escribe su nota donde siempre.`,
    slack: "Aviso por Slack",
    nudge: (x: string) => `${x} sigue sin novedades esta semana. ¿Lo actualizas antes del domingo?`,
    none: "Todos están al día: no se avisa a nadie.",
    draft: "Borrador para revisar",
    sent: "Enviado el lunes a las 9:00",
    stop: "Pausa general: no se avisa a nadie ni sale ningún correo.",
    subject: "Informe semanal de proyectos",
    empty: "Sin novedades esta semana.",
    raw: "Sale la nota original, tal como se escribió.",
    note: "Nota original",
  },
  en: {
    title: "One week in the report",
    lead: "Pick a day and see what the tool does. Then make it harder.",
    day: "Day",
    days: ["Thursday", "Friday", "Sunday", "Monday"],
    in: "Projects this week",
    late: "no update yet",
    came: "North Park answers the reminder",
    fail: "The AI model fails",
    pause: "General pause",
    open: (n: number) => `The week opens with ${n} ${n === 1 ? "project" : "projects"}. Each owner writes a note in the usual place.`,
    slack: "Slack reminder",
    nudge: (x: string) => `${x} still has no update this week. Can you add it before Sunday?`,
    none: "Everyone is up to date: nobody gets a reminder.",
    draft: "Draft, for review",
    sent: "Sent on Monday at 9:00",
    stop: "General pause: nobody is reminded and no email goes out.",
    subject: "Weekly project report",
    empty: "No news this week.",
    raw: "The original note goes out, just as it was written.",
    note: "Original note",
  },
};

export default function Report({ lang }: DemoProps) {
  const t = T[lang];
  const [day, setDay] = useState(2);
  const [out, setOut] = useState<string[]>([]);
  const [came, setCame] = useState(false);
  const [fail, setFail] = useState(false);
  const [pause, setPause] = useState(false);
  const jobs = JOBS.filter((j) => !out.includes(j.id));
  const missing = jobs.filter((j) => "late" in j && (day < 2 || !came));
  return (
    <Panel
      title={t.title}
      lead={t.lead}
      note={MADE_UP[lang]}
      controls={
        <>
          <Pick label={t.day} options={t.days.map((d, i) => [i, d] as const)} value={day} onChange={setDay} />
          <fieldset className="chks">
            <legend>{t.in}</legend>
            {JOBS.map((j) => (
              <Check key={j.id} checked={!out.includes(j.id)} onChange={(on) => setOut(on ? out.filter((x) => x !== j.id) : [...out, j.id])} hint={"late" in j && missing.includes(j) ? t.late : undefined}>
                {j.name[lang]}
              </Check>
            ))}
          </fieldset>
          <div className="chks">
            <Check checked={came} onChange={setCame}>
              {t.came}
            </Check>
            <Check checked={fail} onChange={setFail}>
              {t.fail}
            </Check>
            <Check checked={pause} onChange={setPause}>
              {t.pause}
            </Check>
          </div>
        </>
      }
    >
      <div className="sheet-box" aria-live="polite">
        {day === 0 ? (
          <p className="say-big">{t.open(jobs.length)}</p>
        ) : pause ? (
          <p className="say-big">{t.stop}</p>
        ) : day === 1 ? (
          missing.length ? (
            missing.map((j) => (
              <div key={j.id} className="sheet">
                <p className="tag">{t.slack}</p>
                <p className="msg">{t.nudge(j.name[lang])}</p>
              </div>
            ))
          ) : (
            <p className="say-big">{t.none}</p>
          )
        ) : (
          <div className="sheet">
            <p className="tag">{day === 2 ? t.draft : t.sent}</p>
            <h3>{t.subject}</h3>
            <dl>
              {jobs.map((j) => (
                <div key={j.id}>
                  <dt>{j.name[lang]}</dt>
                  <dd>
                    {missing.includes(j) ? t.empty : fail ? j.raw[lang] : j.sum[lang]}
                    {!fail && !missing.includes(j) ? (
                      <small>
                        <b>{t.note}:</b> {j.raw[lang]}
                      </small>
                    ) : null}
                  </dd>
                </div>
              ))}
            </dl>
            {fail ? <p className="foot">{t.raw}</p> : null}
          </div>
        )}
      </div>
    </Panel>
  );
}
