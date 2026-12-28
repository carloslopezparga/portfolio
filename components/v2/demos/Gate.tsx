"use client";

import { useState } from "react";
import { pieces } from "@/content/pieces";
import { Check, Checks, type DemoProps, Panel } from "./kit";

/** La ficha que no deja firmar si falta algo, y el traspaso que se crea al firmar. */
const FIELDS = [
  { id: "address", name: { es: "Dirección", en: "Address" }, value: { es: "Calle del Olmo 14, 3.º B", en: "14 Olmo Street, 3B" }, set: true },
  { id: "owner", name: { es: "Propietario", en: "Owner" }, value: { es: "Lucía Prado", en: "Lucía Prado" }, set: true },
  { id: "price", name: { es: "Precio acordado", en: "Agreed price" }, value: { es: "238.000\u00a0€", en: "€238,000" }, set: true },
  { id: "keys", name: { es: "Entrega de llaves", en: "Key handover" }, value: { es: "15 de marzo", en: "15 March" }, set: false },
  { id: "debts", name: { es: "Deudas con la comunidad", en: "Building fees owed" }, value: { es: "Ninguna", en: "None" }, set: false },
];
const START = FIELDS.filter((f) => f.set).map((f) => f.id);
type Stage = "form" | "signed" | "accepted" | "back";

const T = {
  es: {
    title: pieces.gate.es,
    lead: "Faltan dos datos. Prueba a firmar sin ellos, y después con el modo piloto.",
    pilot: "Modo piloto",
    pilotHint: "avisa, pero deja seguir",
    fields: "Datos de la vivienda",
    missing: "falta",
    step: "Etapa: firma",
    form: "Ficha de la vivienda",
    sign: "Firmar",
    left: (n: number) => (n === 1 ? "Falta un dato." : `Faltan ${n} datos.`),
    no: (x: string) => `No se puede firmar. Falta: ${x}.`,
    warn: (x: string) => `Deja firmar, pero queda apuntado que falta: ${x}.`,
    ready: "Está todo. Se puede firmar.",
    pass: "Traspaso para el equipo que la recibe",
    made: "Se ha creado al firmar, con una copia de la ficha. Nadie ha copiado nada.",
    full: "Completo a la primera",
    part: "Incompleto",
    accept: "Aceptar",
    send: "Devolver",
    ok: "Aceptado. El equipo tiene todo lo que necesita y nadie ha tenido que preguntar.",
    bad: (x: string) => `Devuelto a quien firmó. Motivo: falta ${x}.`,
    badNone: "Devuelto para otra revisión. El motivo queda escrito.",
    again: "Empezar otra vez",
    note: "Ejemplo con datos inventados. La demo completa se abre desde el botón de arriba.",
  },
  en: {
    title: pieces.gate.en,
    lead: "Two details are missing. Try to sign without them, and then in pilot mode.",
    pilot: "Pilot mode",
    pilotHint: "warns, but lets you go on",
    fields: "Details of the home",
    missing: "missing",
    step: "Stage: signing",
    form: "Record of the home",
    sign: "Sign",
    left: (n: number) => (n === 1 ? "One detail is missing." : `${n} details are missing.`),
    no: (x: string) => `It cannot be signed. Missing: ${x}.`,
    warn: (x: string) => `It lets you sign, but it is on record that this is missing: ${x}.`,
    ready: "Everything is there. It can be signed.",
    pass: "Handover for the team that takes over",
    made: "Created on signing, with a copy of the record. Nobody copied anything.",
    full: "Complete first time",
    part: "Incomplete",
    accept: "Accept",
    send: "Send back",
    ok: "Accepted. The team has all it needs, and nobody had to ask.",
    bad: (x: string) => `Sent back to whoever signed. Reason: ${x} missing.`,
    badNone: "Sent back for another look. The reason is on record.",
    again: "Start again",
    note: "An example with made-up data. The full demo opens from the button at the top.",
  },
};

export default function Gate({ lang }: DemoProps) {
  const t = T[lang];
  const [have, setHave] = useState(START);
  const [pilot, setPilot] = useState(false);
  const [stage, setStage] = useState<Stage>("form");
  const [tried, setTried] = useState(false);
  const gone = FIELDS.filter((f) => !have.includes(f.id));
  const names = gone.map((f) => f.name[lang].toLowerCase()).join(lang === "es" ? " y " : " and ");
  const back = (next?: string[]) => {
    if (next) setHave(next);
    setTried(false);
    setStage("form");
  };
  const say = stage === "accepted" ? t.ok : stage === "back" ? (gone.length ? t.bad(names) : t.badNone) : stage === "signed" ? t.made : !gone.length ? t.ready : pilot ? t.warn(names) : tried ? t.no(names) : t.left(gone.length);
  return (
    <Panel
      title={t.title}
      lead={t.lead}
      note={t.note}
      controls={
        <>
          <Checks label={t.fields}>
            {FIELDS.map((f) => (
              <Check key={f.id} checked={have.includes(f.id)} onChange={(on) => back(on ? [...have, f.id] : have.filter((x) => x !== f.id))}>
                {f.name[lang]}
              </Check>
            ))}
          </Checks>
          <Check
            checked={pilot}
            hint={t.pilotHint}
            onChange={(v) => {
              setPilot(v);
              back();
            }}
          >
            {t.pilot}
          </Check>
        </>
      }
    >
      <div className="sheet gate" data-stage={stage}>
        <p className="tag">{stage === "form" ? t.step : gone.length ? t.part : t.full}</p>
        <h3>{stage === "form" ? t.form : t.pass}</h3>
        <dl>
          {FIELDS.map((f) => (
            <div key={f.id}>
              <dt>{f.name[lang]}</dt>
              <dd>{have.includes(f.id) ? f.value[lang] : <b className="hot">{t.missing}</b>}</dd>
            </div>
          ))}
        </dl>
        <p className="msg" aria-live="polite">
          {say}
        </p>
        <div className="acts">
          {stage === "form" ? (
            <button
              type="button"
              className="btn-ink"
              onClick={() => {
                setTried(true);
                if (!gone.length || pilot) setStage("signed");
              }}
            >
              {t.sign}
            </button>
          ) : stage === "signed" ? (
            <>
              <button type="button" className="btn-ink" onClick={() => setStage("accepted")}>
                {t.accept}
              </button>
              <button type="button" className="btn-ink" onClick={() => setStage("back")}>
                {t.send}
              </button>
            </>
          ) : (
            <button type="button" className="btn-ink" onClick={() => back(START)}>
              {t.again}
            </button>
          )}
        </div>
      </div>
    </Panel>
  );
}
