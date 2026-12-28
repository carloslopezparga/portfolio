"use client";

import { useState } from "react";
import { pieces } from "@/content/pieces";
import { type DemoProps, eur, MADE_UP, Panel, Pick } from "./kit";

/** Dos hojas con las mismas facturas. Los totales cuadran y aun así hay dos mal: por eso se cruza factura a factura. */
const BILLS = [
  { id: "F-201", amount: 12400, team: true, fin: true },
  { id: "F-202", amount: 8900, team: true, fin: false },
  { id: "F-203", amount: 15250, team: false, fin: false },
  { id: "F-204", amount: 8900, team: false, fin: true },
  { id: "F-205", amount: 6300, team: true, fin: true },
];

const T = {
  es: {
    title: pieces.match.es,
    lead: "Compara primero los totales y después factura a factura. Pulsa un estado para corregirlo.",
    mode: "Comparar",
    modes: [["total", "Los totales"], ["bill", "Factura a factura"]] as const,
    bill: "Factura",
    amount: "Importe",
    team: "Hoja del equipo",
    fin: "Finanzas",
    paid: "cobrada",
    open: "pendiente",
    sum: "Cobrado",
    match: "Cuadra. Lo cobrado suma lo mismo en las dos hojas, y si solo se mira el total nadie busca más.",
    off: (x: string) => `No cuadra: hay ${x} de diferencia. Pero el total no dice en qué factura.`,
    all: "Cuadra de verdad: las dos hojas dicen lo mismo en cada factura.",
    n: (k: number, same: boolean) => `${k === 1 ? "Un aviso" : `${k} avisos`}${same ? ", aunque los totales coincidan" : ""}.`,
    toFin: (id: string) => `${id}: el equipo la da por cobrada y Finanzas no.`,
    toTeam: (id: string) => `${id}: Finanzas la ha cobrado y en la hoja sigue pendiente.`,
    who: "Lo resuelve",
    whoFin: "Finanzas",
    whoTeam: "quien lleva la hoja",
    change: (id: string, where: string) => `${id}, ${where}: cambiar`,
  },
  en: {
    title: pieces.match.en,
    lead: "Compare the totals first and then invoice by invoice. Press a status to correct it.",
    mode: "Compare",
    modes: [["total", "The totals"], ["bill", "Invoice by invoice"]] as const,
    bill: "Invoice",
    amount: "Amount",
    team: "Team's sheet",
    fin: "Finance",
    paid: "paid",
    open: "pending",
    sum: "Collected",
    match: "It adds up. Both sheets have collected the same, and if you only look at the total nobody looks any further.",
    off: (x: string) => `It does not add up: they are ${x} apart. But the total does not say which invoice.`,
    all: "Now it really adds up: both sheets say the same about every invoice.",
    n: (k: number, same: boolean) => `${k === 1 ? "One alert" : `${k} alerts`}${same ? ", even though the totals agree" : ""}.`,
    toFin: (id: string) => `${id}: the team has it as paid and Finance does not.`,
    toTeam: (id: string) => `${id}: Finance has collected it and the sheet still says pending.`,
    who: "To be settled by",
    whoFin: "Finance",
    whoTeam: "whoever keeps the sheet",
    change: (id: string, where: string) => `${id}, ${where}: change`,
  },
};

export default function Match({ lang }: DemoProps) {
  const t = T[lang];
  const [rows, setRows] = useState(BILLS);
  const [mode, setMode] = useState<"total" | "bill">("total");
  const sum = (k: "team" | "fin") => rows.filter((r) => r[k]).reduce((a, r) => a + r.amount, 0);
  const gap = Math.abs(sum("team") - sum("fin"));
  const bad = rows.filter((r) => r.team !== r.fin);
  const flip = (id: string, k: "team" | "fin") => setRows(rows.map((r) => (r.id === id ? { ...r, [k]: !r[k] } : r)));
  const cell = (r: (typeof BILLS)[number], k: "team" | "fin") => (
    <button type="button" className={r[k] ? "stt on" : "stt"} onClick={() => flip(r.id, k)} aria-label={`${r[k] ? t.paid : t.open}. ${t.change(r.id, t[k])}`}>
      {r[k] ? t.paid : t.open}
    </button>
  );
  return (
    <Panel title={t.title} lead={t.lead} note={MADE_UP[lang]} controls={<Pick label={t.mode} options={t.modes} value={mode} onChange={setMode} />}>
      <table className="tbl">
        <thead>
          <tr>
            <th scope="col">{t.bill}</th>
            <th scope="col" className="r">
              {t.amount}
            </th>
            <th scope="col">{t.team}</th>
            <th scope="col">{t.fin}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} data-bad={mode === "bill" && r.team !== r.fin ? "" : undefined}>
              <th scope="row">{r.id}</th>
              <td className="r">{eur(lang, r.amount)}</td>
              <td>{cell(r, "team")}</td>
              <td>{cell(r, "fin")}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" colSpan={2}>
              {t.sum}
            </th>
            <td>{eur(lang, sum("team"))}</td>
            <td>{eur(lang, sum("fin"))}</td>
          </tr>
        </tfoot>
      </table>
      <div aria-live="polite" className="alerts">
        {mode === "total" ? (
          <p className="say-big">{gap ? t.off(eur(lang, gap)) : t.match}</p>
        ) : !bad.length ? (
          <p className="say-big">{t.all}</p>
        ) : (
          <>
            <p className="say-big">{t.n(bad.length, !gap)}</p>
            <ul>
              {bad.map((r) => (
                <li key={r.id}>
                  {r.team ? t.toFin(r.id) : t.toTeam(r.id)}
                  <small>
                    {t.who}: {r.team ? t.whoFin : t.whoTeam}
                  </small>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </Panel>
  );
}
