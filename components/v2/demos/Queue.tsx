"use client";

import { useState } from "react";
import { pieces } from "@/content/pieces";
import { type DemoProps, MADE_UP, Panel, Pick, Range, Tiles } from "./kit";

/** Ocho proyectos que esperan para entrar en obra. Los días se cuentan desde que se creó cada uno. */
const DOCS = {
  nota: { es: "nota simple", en: "land registry note", one: { es: "la nota simple", en: "the land registry note" } },
  estatutos: { es: "estatutos", en: "building statutes", one: { es: "los estatutos", en: "the building statutes" } },
  planos: { es: "planos", en: "floor plans", one: { es: "los planos", en: "the floor plans" } },
  licencia: { es: "licencia", en: "permit", one: { es: "la licencia", en: "the permit" } },
  fotos: { es: "fotos", en: "photos", one: { es: "las fotos", en: "the photos" } },
  presupuesto: { es: "presupuesto", en: "quote", one: { es: "el presupuesto", en: "the quote" } },
} as const;
const ITEMS: { id: string; days: number; homes: number; miss: (keyof typeof DOCS)[] }[] = [
  { id: "A", days: 82, homes: 14, miss: ["licencia", "presupuesto", "planos"] },
  { id: "B", days: 61, homes: 6, miss: ["nota"] },
  { id: "C", days: 57, homes: 22, miss: ["licencia", "planos"] },
  { id: "D", days: 48, homes: 9, miss: ["fotos"] },
  { id: "E", days: 34, homes: 31, miss: ["estatutos", "presupuesto"] },
  { id: "F", days: 26, homes: 4, miss: ["nota", "estatutos", "planos", "fotos"] },
  { id: "G", days: 15, homes: 12, miss: ["presupuesto"] },
  { id: "H", days: 6, homes: 8, miss: ["planos", "licencia"] },
];
const TOP = 90;

const T = {
  es: {
    title: pieces.queue.es,
    lead: "Elige cuántos días son demasiados y cómo ordenar la cola. Lo que se puede cerrar hoy sale el primero en el aviso.",
    limit: "Son demasiados a partir de",
    days: (n: number) => `${n} días`,
    sort: "Primero",
    sorts: [["days", "Los que más esperan"], ["homes", "Los que más viviendas tienen"], ["miss", "A los que menos les falta"]] as const,
    none: "Nadie lleva demasiado esperando.",
    say: (n: number) => (n === 1 ? "Uno lleva demasiado esperando." : `${n} llevan demasiado esperando.`),
    easy: (id: string, x: string) => `El más fácil de sacar es el ${id}: solo le falta ${x}.`,
    hard: (id: string, n: number) => `El más fácil de sacar es el ${id}, y le faltan ${n} documentos.`,
    late: "Parados de más",
    homes: "Viviendas detrás",
    oldest: "El más antiguo",
    row: (id: string) => `Proyecto ${id}`,
    homesOf: (n: number) => `${n} viviendas`,
    miss: "Falta:",
  },
  en: {
    title: pieces.queue.en,
    lead: "Choose how many days are too many and how to sort the queue. Whatever can be closed today comes first in the message.",
    limit: "Too long is from",
    days: (n: number) => `${n} days`,
    sort: "First",
    sorts: [["days", "Waiting the longest"], ["homes", "With the most homes"], ["miss", "Missing the least"]] as const,
    none: "Nobody has been waiting too long.",
    say: (n: number) => (n === 1 ? "One has been waiting too long." : `${n} have been waiting too long.`),
    easy: (id: string, x: string) => `The easiest to clear is ${id}: it only lacks ${x}.`,
    hard: (id: string, n: number) => `The easiest to clear is ${id}, and it lacks ${n} documents.`,
    late: "Stuck for too long",
    homes: "Homes behind them",
    oldest: "The oldest",
    row: (id: string) => `Project ${id}`,
    homesOf: (n: number) => `${n} homes`,
    miss: "Missing:",
  },
};

export default function Queue({ lang }: DemoProps) {
  const t = T[lang];
  const [limit, setLimit] = useState(45);
  const [sort, setSort] = useState<"days" | "homes" | "miss">("days");
  const late = ITEMS.filter((x) => x.days >= limit);
  const easy = [...late].sort((a, b) => a.miss.length - b.miss.length || b.days - a.days)[0];
  const rows = [...ITEMS].sort((a, b) => (sort === "miss" ? a.miss.length - b.miss.length || b.days - a.days : b[sort] - a[sort]));
  return (
    <Panel
      title={t.title}
      lead={t.lead}
      note={MADE_UP[lang]}
      controls={
        <>
          <Range label={t.limit} value={limit} min={5} max={TOP} step={5} onChange={setLimit} show={t.days(limit)} />
          <Pick label={t.sort} options={t.sorts} value={sort} onChange={setSort} />
        </>
      }
    >
      <p className="say-big" role="status">
        {late.length ? `${t.say(late.length)} ${easy.miss.length === 1 ? t.easy(easy.id, DOCS[easy.miss[0]].one[lang]) : t.hard(easy.id, easy.miss.length)}` : t.none}
      </p>
      <Tiles
        items={[
          { label: t.late, value: String(late.length) },
          { label: t.homes, value: String(late.reduce((a, x) => a + x.homes, 0)) },
          { label: t.oldest, value: t.days(ITEMS[0].days) },
        ]}
      />
      <ul className="waits">
        {rows.map((x) => (
          <li key={x.id} data-late={x.days >= limit ? "" : undefined}>
            <b>{t.row(x.id)}</b>{" "}
            <span className="waits-bar" aria-hidden="true">
              <i style={{ width: `${(x.days / TOP) * 100}%` }} />
              <em style={{ left: `${(limit / TOP) * 100}%` }} />
            </span>
            <span className="waits-n">{t.days(x.days)}</span>{" "}
            <small>
              {t.homesOf(x.homes)}. {t.miss} {x.miss.map((m) => DOCS[m][lang]).join(", ")}.
            </small>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
