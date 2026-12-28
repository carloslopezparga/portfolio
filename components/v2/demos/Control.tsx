"use client";

import { useState } from "react";
import { pieces } from "@/content/pieces";
import { Check, Checks, type DemoProps, eur, MADE_UP, Panel, Range } from "./kit";

/** Una hoja de proyecto y la tabla con la que se factura. Las dos últimas partidas están más abajo en la hoja, fuera del bloque. */
const ITEMS = [
  { id: "obra", amount: 84000, es: "Obra", en: "Building work" },
  { id: "tecnicos", amount: 6200, es: "Técnicos", en: "Technical staff" },
  { id: "tasas", amount: 3900, es: "Tasas y licencias", en: "Fees and permits" },
  { id: "altas", amount: 1450, es: "Altas de suministros", en: "Utility connections" },
  { id: "seguro", amount: 640, es: "Seguro", en: "Insurance", low: true },
  { id: "comunidad", amount: 380, es: "Comunidad", en: "Building charges", low: true },
] as const;

const T = {
  es: {
    title: pieces.control.es,
    lead: "Cambia el coste de la obra en la hoja del proyecto y mira qué pasa en la tabla de facturar.",
    work: "Obra, en la hoja del proyecto",
    how: "Cómo se rellena la tabla",
    linked: "La tabla lee la hoja",
    linkedHint: "Si no, se queda con lo que se copió el primer día.",
    low: "Contar los gastos de más abajo",
    lowHint: "Seguro y comunidad van fuera del bloque.",
    item: "Partida",
    sheet: "Hoja",
    table: "Tabla",
    total: "Total",
    ok: "Cuadra: la tabla suma lo mismo que la hoja.",
    off: (x: string) => `No cuadra: faltan ${x}.`,
    over: (x: string) => `No cuadra: sobran ${x}.`,
    lowWhy: "Son los dos gastos que la hoja apunta más abajo.",
    copyWhy: "La obra cambió y la copia no se ha enterado.",
    bothWhy: "La copia se quedó vieja y, además, faltan los gastos de más abajo.",
    none: "sin contar",
  },
  en: {
    title: pieces.control.en,
    lead: "Change the cost of the building work in the project's sheet and see what happens in the billing table.",
    work: "Building work, in the project's sheet",
    how: "How the table is filled in",
    linked: "The table reads the sheet",
    linkedHint: "Otherwise it keeps what was copied on the first day.",
    low: "Count the costs further down",
    lowHint: "Insurance and building charges sit outside the block.",
    item: "Item",
    sheet: "Sheet",
    table: "Table",
    total: "Total",
    ok: "It adds up: the table comes to the same as the sheet.",
    off: (x: string) => `It does not add up: ${x} short.`,
    over: (x: string) => `It does not add up: ${x} too much.`,
    lowWhy: "They are the two costs the sheet lists further down.",
    copyWhy: "The building work changed and the copy never heard about it.",
    bothWhy: "The copy is out of date and the costs further down are missing too.",
    none: "not counted",
  },
};

export default function Control({ lang }: DemoProps) {
  const t = T[lang];
  const [work, setWork] = useState(91000);
  const [linked, setLinked] = useState(true);
  const [low, setLow] = useState(false);
  const rows = ITEMS.map((x) => {
    const sheet = x.id === "obra" ? work : x.amount;
    const table = "low" in x && !low ? null : linked ? sheet : x.amount;
    return { id: x.id, name: x[lang], sheet, table };
  });
  const sum = (k: "sheet" | "table") => rows.reduce((a, r) => a + (r[k] ?? 0), 0);
  const gap = sum("sheet") - sum("table");
  const stale = !linked && work !== ITEMS[0].amount;
  return (
    <Panel
      title={t.title}
      lead={t.lead}
      note={MADE_UP[lang]}
      controls={
        <>
          <Range label={t.work} value={work} min={70000} max={110000} step={500} onChange={setWork} show={eur(lang, work)} />
          <Checks label={t.how}>
            <Check checked={linked} onChange={setLinked} hint={t.linkedHint}>
              {t.linked}
            </Check>
            <Check checked={low} onChange={setLow} hint={t.lowHint}>
              {t.low}
            </Check>
          </Checks>
        </>
      }
    >
      <p className="say-big" aria-live="polite">
        {!gap ? t.ok : `${gap > 0 ? t.off(eur(lang, gap)) : t.over(eur(lang, -gap))} ${stale && !low ? t.bothWhy : stale ? t.copyWhy : t.lowWhy}`}
      </p>
      <table className="tbl">
        <thead>
          <tr>
            <th scope="col">{t.item}</th>
            <th scope="col" className="r">
              {t.sheet}
            </th>
            <th scope="col" className="r">
              {t.table}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} data-bad={r.sheet !== r.table ? "" : undefined}>
              <th scope="row">{r.name}</th>
              <td className="r">{eur(lang, r.sheet)}</td>
              <td className="r">{r.table === null ? t.none : eur(lang, r.table)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">{t.total}</th>
            <td className="r">{eur(lang, sum("sheet"))}</td>
            <td className="r">{eur(lang, sum("table"))}</td>
          </tr>
        </tfoot>
      </table>
    </Panel>
  );
}
