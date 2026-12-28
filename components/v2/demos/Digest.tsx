"use client";

import { useState } from "react";
import { pieces } from "@/content/pieces";
import { Check, type DemoProps, MADE_UP, Panel, Pick } from "./kit";

/** Un día de correo y su resumen. El resumen agrupa por lo que hay que hacer, no por orden de llegada. */
type Kind = "do" | "know" | "skip";
const MAIL: { from: { es: string; en: string }; at: string; subject: { es: string; en: string }; kind: Kind; sum?: { es: string; en: string } }[] = [
  { from: { es: "Secretaría", en: "Student office" }, at: "8:12", subject: { es: "Plazo de matrícula ampliado", en: "Enrolment deadline extended" }, kind: "do", sum: { es: "Matrícula: el plazo se amplía hasta el viernes. Falta subir un justificante.", en: "Enrolment: the deadline moves to Friday. One receipt still to upload." } },
  { from: { es: "Tienda", en: "Shop" }, at: "8:40", subject: { es: "Últimas horas: −20\u00a0%", en: "Last hours: −20%" }, kind: "skip" },
  { from: { es: "Lab. de Automática", en: "Control lab" }, at: "9:05", subject: { es: "Re: grupo del jueves", en: "Re: Thursday group" }, kind: "do", sum: { es: "Laboratorio: preguntan si puedes cambiar al grupo del jueves. Esperan respuesta hoy.", en: "Lab: they ask if you can move to the Thursday group. They need an answer today." } },
  { from: { es: "Banco", en: "Bank" }, at: "9:30", subject: { es: "Extracto disponible", en: "Statement available" }, kind: "know", sum: { es: "Banco: ya está el extracto del mes.", en: "Bank: this month's statement is ready." } },
  { from: { es: "Boletín de IA", en: "AI newsletter" }, at: "10:02", subject: { es: "Diez noticias de esta semana", en: "Ten stories from this week" }, kind: "skip" },
  { from: { es: "Biblioteca", en: "Library" }, at: "11:15", subject: { es: "Tu reserva ha llegado", en: "Your book has arrived" }, kind: "know", sum: { es: "Biblioteca: ha llegado el libro que reservaste. Lo guardan tres días.", en: "Library: the book you reserved is in. They keep it for three days." } },
  { from: { es: "Aerolínea", en: "Airline" }, at: "12:20", subject: { es: "Cuéntanos qué tal tu vuelo", en: "How was your flight?" }, kind: "skip" },
  { from: { es: "Proyecto en grupo", en: "Group project" }, at: "13:48", subject: { es: "Versión final de la memoria", en: "Final version of the report" }, kind: "do", sum: { es: "Memoria del grupo: hay versión final. Piden que la revises antes de mañana.", en: "Group report: the final version is out. They ask you to review it by tomorrow." } },
  { from: { es: "Red social", en: "Social network" }, at: "15:10", subject: { es: "Tienes 5 notificaciones", en: "You have 5 notifications" }, kind: "skip" },
  { from: { es: "Club de vela", en: "Sailing club" }, at: "17:35", subject: { es: "Salida del sábado confirmada", en: "Saturday outing confirmed" }, kind: "know", sum: { es: "Vela: la salida del sábado sigue en pie, a las 10:00.", en: "Sailing: Saturday's outing is on, at 10:00." } },
];

const T = {
  es: {
    title: pieces.digest.es,
    lead: "La bandeja de un día y lo que queda después de pasar por el flujo.",
    view: "Ver",
    views: [["in", "La bandeja"], ["out", "El resumen"]] as const,
    ads: "Contar también la publicidad",
    subject: "Tu correo de hoy",
    do: "Pide algo de ti",
    know: "Para que lo sepas",
    skip: (n: number) => `Otros ${n} correos eran publicidad o avisos automáticos.`,
    skipList: "Publicidad y avisos",
    words: (a: number, b: number) => `De ${a} correos a ${b} líneas.`,
    reply: "Las respuestas las escribes tú: el flujo solo lee.",
  },
  en: {
    title: pieces.digest.en,
    lead: "One day's inbox, and what is left after it goes through the flow.",
    view: "Show",
    views: [["in", "The inbox"], ["out", "The digest"]] as const,
    ads: "Count the adverts too",
    subject: "Your email today",
    do: "Needs something from you",
    know: "Good to know",
    skip: (n: number) => `Another ${n} emails were adverts or automatic notices.`,
    skipList: "Adverts and notices",
    words: (a: number, b: number) => `From ${a} emails to ${b} lines.`,
    reply: "You write the replies: the flow only reads.",
  },
};

export default function Digest({ lang }: DemoProps) {
  const t = T[lang];
  const [view, setView] = useState<"in" | "out">("in");
  const [ads, setAds] = useState(false);
  const of = (k: Kind) => MAIL.filter((m) => m.kind === k);
  const lines = of("do").length + of("know").length + 1;
  return (
    <Panel
      title={t.title}
      lead={t.lead}
      note={MADE_UP[lang]}
      controls={
        <>
          <Pick label={t.view} options={t.views} value={view} onChange={setView} />
          <Check checked={ads} onChange={setAds} disabled={view === "in"}>
            {t.ads}
          </Check>
        </>
      }
    >
      <div className="sheet-box" aria-live="polite">
        {view === "in" ? (
          <table className="tbl inbox">
            <tbody>
              {MAIL.map((m) => (
                <tr key={m.at}>
                  <th scope="row">{m.from[lang]}</th>
                  <td>{m.subject[lang]}</td>
                  <td className="r">{m.at}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="sheet">
            <p className="tag">{t.words(MAIL.length, lines)}</p>
            <h3>{t.subject}</h3>
            {(["do", "know"] as const).map((k) => (
              <section key={k} className="lot">
                <h4>{t[k]}</h4>
                <ul>
                  {of(k).map((m) => (
                    <li key={m.at}>{m.sum![lang]}</li>
                  ))}
                </ul>
              </section>
            ))}
            {ads ? (
              <section className="lot">
                <h4>{t.skipList}</h4>
                <p>{of("skip").map((m) => m.from[lang]).join(", ")}.</p>
              </section>
            ) : (
              <p className="foot">{t.skip(of("skip").length)}</p>
            )}
            <p className="foot">{t.reply}</p>
          </div>
        )}
      </div>
    </Panel>
  );
}
