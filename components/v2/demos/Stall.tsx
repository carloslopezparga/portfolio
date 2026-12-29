"use client";

import { useState } from "react";
import { pieces } from "@/content/pieces";
import { type DemoProps, num, Panel, Pick } from "./kit";

/** Medianas de 4 cargas en macOS 15, navegador recién abierto y cachés vacías: antes y después de calcular los reflejos (PR #39). */
const DATA = {
  safari: { longest: [611, 129], total: [1171, 451], live: [2500, 1800] },
  chrome: { longest: [1154, 1198], total: [2706, 2232], live: [3600, 3000] },
} as const;

const T = {
  es: {
    title: pieces.stall.es,
    lead: "El arranque de la primera versión, antes y después de calcular los reflejos.",
    in: "Navegador",
    rows: { longest: "Parón más largo", total: "Parones en total", live: "3D en marcha a los" },
    was: "antes",
    is: "después",
    safari: "En Safari, el parón más largo dura casi cinco veces menos.",
    chrome: "En Chrome, el parón más largo se queda igual: allí lo que tarda es compilar los programas de la gráfica. El total sí baja.",
    note: "Medianas de cuatro cargas en un Mac virtual, con el navegador recién abierto y las cachés vacías. Sin gráfica de verdad, los tiempos son más largos que en un equipo normal.",
  },
  en: {
    title: pieces.stall.en,
    lead: "The first version starting up, before and after computing the reflections.",
    in: "Browser",
    rows: { longest: "Longest stall", total: "Stalls in total", live: "3D running after" },
    was: "before",
    is: "after",
    safari: "In Safari the longest stall is almost five times shorter.",
    chrome: "In Chrome the longest stall stays the same: what takes time there is compiling the graphics programs. The total does drop.",
    note: "Medians of four loads on a virtual Mac, with the browser just opened and empty caches. Without a real graphics card, times are longer than on a normal computer.",
  },
};

export default function Stall({ lang }: DemoProps) {
  const t = T[lang];
  const [who, setWho] = useState<keyof typeof DATA>("safari");
  const d = DATA[who];
  const max = 3600;
  const time = (ms: number) => (ms < 1000 ? `${num(lang, ms)}\u00a0ms` : `${num(lang, ms / 1000, 1)}\u00a0s`);
  return (
    <Panel title={t.title} lead={t.lead} note={t.note} controls={<Pick label={t.in} options={[["safari", "Safari"], ["chrome", "Chrome"]] as const} value={who} onChange={setWho} />}>
      <p className="say-big" role="status">
        {t[who]}
      </p>
      <dl className="pairs">
        {(["longest", "total", "live"] as const).map((k) => (
          <div key={k}>
            <dt>{t.rows[k]}</dt>
            {d[k].map((ms, i) => (
              <dd key={i} data-on={i || undefined}>
                <span>{i ? t.is : t.was}</span>
                <i style={{ width: `${(ms / max) * 100}%` }} />
                <b>{time(ms)}</b>
              </dd>
            ))}
          </div>
        ))}
      </dl>
    </Panel>
  );
}
