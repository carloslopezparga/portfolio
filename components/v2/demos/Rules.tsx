"use client";

import { useState } from "react";
import { pieces } from "@/content/pieces";
import { Check, type DemoProps, eur, num, Panel, pct, Pick, Range } from "./kit";

/** Un contrato escrito como reglas: la misma venta deja un ingreso distinto según lo que se firmó. Los dos contratos son inventados. */
type Input = { price: number; day: number; partner: boolean };
type Step = { rule: { es: string; en: string }; how: string; add: number };

const steps = (id: "a" | "b", { price, day, partner }: Input, lang: "es" | "en"): Step[] => {
  const E = (n: number) => eur(lang, n);
  const P = (x: number, d = 1) => pct(lang, x, d);
  if (id === "a") {
    const base = price * 0.03;
    const early = day <= 90 ? price * 0.005 : 0;
    const floor = Math.max(0, 9000 - base - early);
    return [
      { rule: { es: "El 3\u00a0% del precio de venta", en: "3% of the sale price" }, how: `${E(price)} × ${P(0.03, 0)}`, add: base },
      { rule: { es: "Un 0,5\u00a0% más si se vende en los primeros 90 días", en: "0.5% more if it sells in the first 90 days" }, how: day <= 90 ? `${E(price)} × ${P(0.005)}` : { es: `Se vendió el día ${day}: no aplica`, en: `Sold on day ${day}: does not apply` }[lang], add: early },
      { rule: { es: "Nunca menos de 9.000\u00a0€", en: "Never less than €9,000" }, how: floor ? { es: `Faltan ${E(floor)} para llegar`, en: `${E(floor)} short of it` }[lang] : { es: "Ya se pasa: no aplica", en: "Already above it: does not apply" }[lang], add: floor },
    ];
  }
  const low = Math.min(price, 300000) * 0.02;
  const high = Math.max(0, price - 300000) * 0.04;
  const cut = partner ? -(low + high) * 0.25 : 0;
  return [
    { rule: { es: "El 2\u00a0% de los primeros 300.000\u00a0€", en: "2% of the first €300,000" }, how: `${E(Math.min(price, 300000))} × ${P(0.02, 0)}`, add: low },
    { rule: { es: "El 4\u00a0% de lo que pase de 300.000\u00a0€", en: "4% of anything above €300,000" }, how: high ? `${E(price - 300000)} × ${P(0.04, 0)}` : { es: "No llega: no aplica", en: "It does not get there: does not apply" }[lang], add: high },
    { rule: { es: "Si la trae un colaborador, una cuarta parte es suya", en: "If a partner brings it, a quarter is theirs" }, how: partner ? `${E(low + high)} × ${P(0.25, 0)}` : { es: "Venta directa: no aplica", en: "Direct sale: does not apply" }[lang], add: cut },
  ];
};

const T = {
  es: {
    title: pieces.rules.es,
    lead: "Cambia el contrato, el precio o las condiciones y mira de qué regla sale cada euro.",
    contract: "Contrato",
    price: "Precio de venta",
    day: "Se vende el día",
    dayN: (n: number) => `día ${n}`,
    partner: "La trae un colaborador",
    rule: "Regla del contrato",
    how: "Cuenta",
    add: "Importe",
    total: "Ingreso según contrato",
    sheet: "Lo que ponía en la hoja (un 3\u00a0% a secas)",
    gap: "Diferencia",
    same: "Coinciden: aquí la hoja acertaba.",
    why: (x: string, up: boolean) => `La hoja se quedaba ${up ? "corta" : "larga"}. Lo explica esta regla: ${x}.`,
    note: "Contratos y cifras inventados. El método es el de la herramienta: cada condición se escribe una vez y se aplica venta a venta.",
  },
  en: {
    title: pieces.rules.en,
    lead: "Change the contract, the price or the terms and see which rule every euro comes from.",
    contract: "Contract",
    price: "Sale price",
    day: "Sold on",
    dayN: (n: number) => `day ${n}`,
    partner: "A partner brings it",
    rule: "Contract rule",
    how: "Sum",
    add: "Amount",
    total: "Revenue under the contract",
    sheet: "What the sheet said (a flat 3%)",
    gap: "Difference",
    same: "They agree: the sheet was right here.",
    why: (x: string, up: boolean) => `The sheet came up ${up ? "short" : "long"}. This rule explains it: ${x}.`,
    note: "Made-up contracts and figures. The method is the tool's: each term is written once and applied sale by sale.",
  },
};

export default function Rules({ lang }: DemoProps) {
  const t = T[lang];
  const [id, setId] = useState<"a" | "b">("a");
  const [price, setPrice] = useState(420000);
  const [day, setDay] = useState(60);
  const [partner, setPartner] = useState(true);
  const list = steps(id, { price, day, partner }, lang);
  const total = list.reduce((a, s) => a + s.add, 0);
  const flat = price * 0.03;
  const gap = Math.round(total - flat);
  // la regla que más aparta el resultado de ese 3 %, en el sentido de la diferencia
  const rest = id === "a" ? list.slice(1) : list.map((s, i) => ({ ...s, add: i === 2 ? s.add : s.add - [Math.min(price, 300000), Math.max(0, price - 300000)][i] * 0.03 }));
  const main = [...rest].sort((a, b) => (gap > 0 ? b.add - a.add : a.add - b.add))[0];
  return (
    <Panel
      title={t.title}
      lead={t.lead}
      note={t.note}
      controls={
        <>
          <Pick label={t.contract} options={[["a", "A"], ["b", "B"]] as const} value={id} onChange={setId} />
          <Range label={t.price} value={price} min={150000} max={600000} step={5000} onChange={setPrice} show={eur(lang, price)} />
          {id === "a" ? (
            <Range label={t.day} value={day} min={1} max={180} onChange={setDay} show={t.dayN(day)} />
          ) : (
            <Check checked={partner} onChange={setPartner}>
              {t.partner}
            </Check>
          )}
        </>
      }
    >
      <table className="tbl sums">
        <thead>
          <tr>
            <th scope="col">{t.rule}</th>
            <th scope="col">{t.how}</th>
            <th scope="col" className="r">
              {t.add}
            </th>
          </tr>
        </thead>
        <tbody>
          {list.map((s) => (
            <tr key={s.rule.en} data-off={s.add ? undefined : ""}>
              <th scope="row">
                {s.rule[lang]}
                {/* en el móvil la cuenta va debajo de su regla, sin columna */}
                <small>{s.how}</small>
              </th>
              <td>{s.how}</td>
              <td className="r">{s.add > 0 && s !== list[0] ? "+" : ""}{num(lang, s.add)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="total">
            <th scope="row">{t.total}</th>
            <td />
            <td className="r">{eur(lang, total)}</td>
          </tr>
          <tr>
            <th scope="row">{t.sheet}</th>
            <td />
            <td className="r">{eur(lang, flat)}</td>
          </tr>
          <tr data-bad={gap ? "" : undefined}>
            <th scope="row">{t.gap}</th>
            <td />
            <td className="r">{gap > 0 ? "+" : ""}{eur(lang, gap)}</td>
          </tr>
        </tfoot>
      </table>
      <p className="say-big" role="status">
        {gap ? t.why(main.rule[lang].replace(/^./, (c) => c.toLowerCase()), gap > 0) : t.same}
      </p>
    </Panel>
  );
}
