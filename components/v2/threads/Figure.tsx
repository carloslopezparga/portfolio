"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useReducedMotion } from "@/lib/prefs";
import { BLACK, type Pair } from "./colors";
import { mount } from "./mount";

export interface FigureProps {
  id: string;
  /** la cifra que cuenta la figura, si cuenta alguna */
  n: number;
  colors: Pair;
  /** su imagen. Está siempre en la página, oculta; el CSS la enseña, y entonces se descarga, sin JavaScript, con menos movimiento o si el equipo no llega */
  img: { src: string; srcSet?: string; w: number; h: number; tall?: { src: string; w: number; h: number } };
  sizes?: string;
  /** rótulos: el texto y dónde cae, en % */
  marks?: { id: string; label: string; x: number; y: number }[];
  className?: string;
  /** el puntero se escucha en toda la sección, no solo encima */
  wide?: boolean;
  /** la que abre la página: si hace falta su imagen, se pide antes que nada */
  first?: boolean;
}

/** Una figura en su sitio de la página, como una imagen que se mueve: sube y baja con lo demás. */
export function Figure({ id, n, colors, img, sizes, marks, className, wide, first }: FigureProps) {
  const box = useRef<HTMLDivElement>(null);
  const tags = useRef<(HTMLElement | null)[]>([]);
  const reduced = useReducedMotion();
  const [live, setLive] = useState(false);
  const [still, setStill] = useState(false);
  const [a, b] = colors;
  useEffect(() => {
    const el = box.current;
    if (!el || reduced) return;
    return mount(el, { id, n, colors: [a, b], bg: BLACK, host: wide ? (el.closest("section") ?? undefined) : undefined, marks: tags.current, onLive: setLive, onStill: () => setStill(true) });
  }, [id, n, a, b, reduced, wide]);
  return (
    <div className={className ? `fig ${className}` : "fig"} ref={box} data-fig={id} data-live={live ? "" : undefined} data-still={still ? "" : undefined} aria-hidden="true" style={{ "--a": a, "--b": b } as CSSProperties}>
      <picture>
        {img.tall ? <source media="(max-width: 760px)" srcSet={img.tall.src} width={img.tall.w} height={img.tall.h} /> : null}
        <img src={img.src} srcSet={img.srcSet} sizes={sizes} alt="" width={img.w} height={img.h} loading="lazy" decoding="async" fetchPriority={first ? "high" : undefined} />
      </picture>
      {marks?.map((m, i) => (
        <span key={m.id} className="mk" data-mark={m.id} ref={(e) => void (tags.current[i] = e)} style={{ left: `${m.x}%`, top: `${m.y}%` }}>
          <b>{m.label}</b>
        </span>
      ))}
    </div>
  );
}
