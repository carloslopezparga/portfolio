"use client";

import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import { formatNumber } from "@/lib/metrics";

/** Piezas comunes de las demos: el marco, los mandos y los formatos. Los mandos son los del navegador, con otra ropa. */
export type Lang = "es" | "en";
export type DemoProps = { lang: Lang };

export const num = (lang: Lang, n: number, d = 0) => (n < 0 && Number(n.toFixed(d)) !== 0 ? "−" : "") + formatNumber(Math.abs(n), lang, d);
export const pct = (lang: Lang, x: number, d = 0) => `${num(lang, x * 100, d)}${lang === "es" ? "\u00a0%" : "%"}`;
/** 12.400 € · €12,400 */
export const eur = (lang: Lang, n: number, d = 0) => (lang === "es" ? `${num("es", n, d)}\u00a0€` : `${n < 0 ? "−" : ""}€${num("en", Math.abs(n), d)}`);
/** 8,0 €/kg · €8.0/kg */
export const per = (lang: Lang, n: number, unit: string, d = 0) => `${eur(lang, n, d)}/${unit}`;
export const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

export const MADE_UP = { es: "Ejemplo con datos inventados.", en: "An example with made-up data." };

/** A la izquierda, qué se puede tocar; a la derecha, lo que cambia. */
/** `second`: lo activo va con el segundo color de la etapa. Para una demo con semáforo, donde el rojo tiene que ser solo suyo. */
export function Panel({ title, lead, note, controls, second, children }: { title: string; lead: string; note: string; controls?: ReactNode; second?: boolean; children: ReactNode }) {
  const id = useId();
  return (
    <section className="try" aria-labelledby={id} data-second={second ? "" : undefined}>
      <div className="try-side">
        <h2 id={id}>{title}</h2>
        <p className="try-lead">{lead}</p>
        {controls}
      </div>
      <div className="try-out">
        {children}
        <p className="fine">{note}</p>
      </div>
    </section>
  );
}

export function Range({ label, value, onChange, min, max, step = 1, show, ends }: { label: string; value: number; onChange: (v: number) => void; min: number; max: number; step?: number; show: string; ends?: [string, string] }) {
  return (
    <label className="rng">
      <span>{label}</span>
      {/* no es un <output>: el rótulo nombra al primer control que lleva dentro, y el mando se quedaba sin nombre. El valor lo dice él */}
      <b aria-hidden="true">{show}</b>
      <input type="range" min={min} max={max} step={step} value={value} aria-valuetext={show} onChange={(e) => onChange(Number(e.target.value))} style={{ ["--p" as string]: `${(((value - min) / (max - min)) * 100).toFixed(2)}%` }} />
      {ends ? (
        <span className="rng-ends" aria-hidden="true">
          <i>{ends[0]}</i>
          <i>{ends[1]}</i>
        </span>
      ) : null}
    </label>
  );
}

export function Check({ children, hint, checked, onChange, disabled }: { children: ReactNode; hint?: ReactNode; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <label className="chk">
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span>
        {children} {hint ? <small>{hint}</small> : null}
      </span>
    </label>
  );
}

/** Un grupo de casillas. No es un <fieldset>: Safari deja su rótulo con el ancho de antes al girar el móvil. */
export function Checks({ label, children }: { label?: string; children: ReactNode }) {
  const id = useId();
  return (
    <div className="chks" role={label ? "group" : undefined} aria-labelledby={label ? id : undefined}>
      {label ? <p id={id}>{label}</p> : null}
      {children}
    </div>
  );
}

/** Una entre varias. */
export function Pick<T extends string | number>({ label, options, value, onChange, hidden }: { label: string; options: readonly (readonly [T, string])[]; value: T; onChange: (v: T) => void; hidden?: boolean }) {
  return (
    <div className="pick">
      <span className={hidden ? "sr-only" : undefined} aria-hidden="true">
        {label}
      </span>
      <div role="group" aria-label={label}>
        {options.map(([id, text]) => (
          <button key={id} type="button" aria-pressed={id === value} onClick={() => onChange(id)}>
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Cifras en fila: rótulo pequeño y número grande. `hero` destaca la primera. */
export function Tiles({ items }: { items: { label: string; value: string; sub?: string }[] }) {
  return (
    <dl className="tiles" data-n={items.length}>
      {items.map((x) => (
        <div key={x.label}>
          <dt>{x.label}</dt>
          <dd>
            {x.value} {x.sub ? <small>{x.sub}</small> : null}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** El ancho real del hueco, para dibujar las gráficas a su tamaño y que la letra no encoja en el móvil. */
export function useWidth(start = 760) {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(start);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(260, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

/** x → píxeles, y su inversa */
export const scale = (a: number, b: number, p: number, q: number) => Object.assign((x: number) => p + ((x - a) / (b - a)) * (q - p), { inv: (y: number) => a + ((y - p) / (q - p)) * (b - a) });
export const path = (pts: (readonly [number, number])[]) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");
