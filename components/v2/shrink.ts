import { type CSSProperties, useEffect, useRef, useState } from "react";

/** Lo que miden en pantalla, a tamaño de verdad, una hoja A4 y una tarjeta: 210 y 85 mm (en v2.css, junto a [data-fit]). */
export const SHEET = 793.8;
export const CARD = 321.3;

/**
 * Cuánto hay que encoger lo que se compone a tamaño de papel para que quepa en su hueco. El hueco es el primero de `paper` dentro de la
 * caja. Se mide aquí porque la cuenta en CSS, tan(atan2(100cqw, ancho)), sale mal en Safari 26: toma los grados por radianes, y las
 * hojas se quedaban en blanco.
 */
export function useShrink<T extends HTMLElement>(paper: string, width: number) {
  const box = useRef<T>(null);
  const [k, setK] = useState(0);
  useEffect(() => {
    const el = box.current?.querySelector(paper);
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setK(e.contentRect.width / width));
    ro.observe(el);
    return () => ro.disconnect();
  }, [paper, width]);
  return [box, k ? { "data-fit": "", style: { "--k": k.toFixed(5) } as CSSProperties } : {}] as const;
}
