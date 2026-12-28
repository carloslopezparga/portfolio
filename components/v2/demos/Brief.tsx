"use client";

import { useState } from "react";
import { pieces } from "@/content/pieces";
import { type DemoProps, eur, MADE_UP, num, Panel, Range } from "./kit";

/** De una hoja de siete asuntos al correo de tres líneas: qué entra lo deciden dos reglas, no la IA. `null`: sin estimar, que no es cero. */
const ITEMS: { id: number; name: { es: string; en: string }; days: number; money: number | null; moved: boolean; line: { es: string; en: string } }[] = [
  { id: 1, name: { es: "Licencia de Torre Levante", en: "Levante Tower licence" }, days: 6, money: 240000, moved: true, line: { es: "falta la firma del ayuntamiento", en: "the council still has to sign" } },
  { id: 2, name: { es: "Contrato con la constructora", en: "Contract with the builder" }, days: 12, money: 410000, moved: true, line: { es: "han pedido cambiar los plazos de pago", en: "they want to change the payment terms" } },
  { id: 3, name: { es: "Permiso de obra de Parque Norte", en: "North Park building permit" }, days: 9, money: null, moved: true, line: { es: "piden un informe más", en: "one more report has been requested" } },
  { id: 4, name: { es: "Recepción de material", en: "Delivery of materials" }, days: 28, money: 85000, moved: false, line: { es: "sin cambios desde la última vez", en: "no change since last time" } },
  { id: 5, name: { es: "Seguro de Muelle 9", en: "Pier 9 insurance" }, days: 21, money: null, moved: false, line: { es: "a la espera de presupuesto", en: "waiting for a quote" } },
  { id: 6, name: { es: "Cambio de proveedor de renders", en: "New renders supplier" }, days: 40, money: 12000, moved: false, line: { es: "dos ofertas sobre la mesa", en: "two offers on the table" } },
  { id: 7, name: { es: "Renovación de la web", en: "Website renewal" }, days: 55, money: 2000, moved: false, line: { es: "sin prisa", en: "no rush" } },
];

const T = {
  es: {
    title: pieces.brief.es,
    lead: "Mueve las dos reglas y mira qué llega a dirección. La IA solo escribe lo que las reglas eligen.",
    near: "Es urgente si vence antes de",
    days: (n: number) => `${n} días`,
    fit: "Caben en el correo",
    items: (n: number) => (n === 1 ? "1 asunto" : `${n} asuntos`),
    sheet: "La hoja",
    topic: "Asunto",
    due: "Vence en",
    money: "En juego",
    none: "sin estimar",
    moved: "ha cambiado",
    mail: "El correo",
    subject: "Lo que necesita vuestra atención",
    line: (d: number, what: string) => `Vence en ${d} días: ${what}.`,
    stake: "En juego",
    quiet: "Nada urgente estos días. Ningún asunto vence dentro del plazo.",
    rest: (n: number) => (n === 1 ? "Queda otro asunto en la hoja, sin urgencia." : `Quedan otros ${n} asuntos en la hoja, sin urgencia.`),
    over: (n: number) => `${n === 1 ? "Queda uno urgente fuera" : `Quedan ${n} urgentes fuera`} por espacio: están en la hoja.`,
    sum: (x: string, k: number) => `En total: ${x}${k ? `, y ${k === 1 ? "un importe" : `${k} importes`} sin estimar` : ""}.`,
    ok: (n: number) => `${n} de ${n} cifras y fechas del texto están en la hoja.`,
  },
  en: {
    title: pieces.brief.en,
    lead: "Move the two rules and see what reaches leadership. The AI only writes what the rules pick.",
    near: "Urgent if due within",
    days: (n: number) => `${n} days`,
    fit: "Room in the email for",
    items: (n: number) => (n === 1 ? "1 item" : `${n} items`),
    sheet: "The sheet",
    topic: "Item",
    due: "Due in",
    money: "At stake",
    none: "not estimated",
    moved: "changed",
    mail: "The email",
    subject: "What needs your attention",
    line: (d: number, what: string) => `Due in ${d} days: ${what}.`,
    stake: "At stake",
    quiet: "Nothing urgent these days. No item is due within the window.",
    rest: (n: number) => (n === 1 ? "One more item stays in the sheet, not urgent." : `Another ${n} items stay in the sheet, not urgent.`),
    over: (n: number) => `${n === 1 ? "One urgent item is" : `${n} urgent items are`} left out for lack of room: they are in the sheet.`,
    sum: (x: string, k: number) => `In all: ${x}${k ? `, and ${k === 1 ? "one amount" : `${k} amounts`} not estimated` : ""}.`,
    ok: (n: number) => `${n} of ${n} figures and dates in the text are in the sheet.`,
  },
};

export default function Brief({ lang }: DemoProps) {
  const t = T[lang];
  const [near, setNear] = useState(15);
  const [fit, setFit] = useState(3);
  // lo que vence antes del plazo; dentro de eso, primero lo que más dinero mueve, y lo que está sin estimar justo detrás de lo conocido
  const urgent = ITEMS.filter((x) => x.days < near).sort((a, b) => (b.money ?? 1) - (a.money ?? 1) || a.days - b.days);
  const top = urgent.slice(0, fit);
  const cut = urgent.length - top.length;
  const rest = ITEMS.length - urgent.length;
  const known = top.reduce((a, x) => a + (x.money ?? 0), 0);
  const blank = top.filter((x) => x.money === null).length;
  const figures = top.length * 2 - blank + (known ? 1 : 0);
  return (
    <Panel
      title={t.title}
      lead={t.lead}
      note={MADE_UP[lang]}
      controls={
        <>
          <Range label={t.near} value={near} min={5} max={60} onChange={setNear} show={t.days(near)} />
          <Range label={t.fit} value={fit} min={1} max={5} onChange={setFit} show={t.items(fit)} />
          <div>
            <p className="tag">{t.sheet}</p>
            <table className="tbl mini">
              <thead className="sr-only">
                <tr>
                  <th scope="col">{t.topic}</th>
                  <th scope="col">{t.due}</th>
                  <th scope="col">{t.money}</th>
                </tr>
              </thead>
              <tbody>
                {ITEMS.map((x) => (
                  <tr key={x.id} data-on={top.includes(x) ? "" : undefined}>
                    <th scope="row">
                      {x.name[lang]}
                      {x.moved ? " " : null}
                      {x.moved ? <small>{t.moved}</small> : null}
                    </th>
                    <td className="r">{t.days(x.days)}</td>
                    <td className="r">{x.money === null ? t.none : eur(lang, x.money)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      }
    >
      <div className="sheet" aria-live="polite">
        <p className="tag">{t.mail}</p>
        <h3>{t.subject}</h3>
        {top.length ? (
          <>
            <ol className="brief">
              {top.map((x) => (
                <li key={x.id}>
                  <b>{x.name[lang]}</b>
                  <p>{t.line(x.days, x.line[lang])}</p>
                  <p className="soft">
                    {t.stake}: {x.money === null ? t.none : eur(lang, x.money)}
                  </p>
                </li>
              ))}
            </ol>
            <p className="msg">
              {known ? t.sum(eur(lang, known), blank) : null} {cut ? t.over(cut) : null} {rest ? t.rest(rest) : null}
            </p>
          </>
        ) : (
          <p className="msg">{t.quiet}</p>
        )}
        {figures ? <p className="foot">{t.ok(Number(num("en", figures)))}</p> : null}
      </div>
    </Panel>
  );
}
