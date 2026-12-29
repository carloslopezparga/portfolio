"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { getPrefs } from "@/lib/prefs";
import { BLACK, type Pair } from "./threads/colors";
import { mount } from "./threads/mount";

/**
 * La portada de un proyecto. Con ratón, al pasar por encima, la figura se pone en marcha desde donde está en la imagen. Hasta
 * entonces no se descarga nada, y no lo hace si se ha pedido menos movimiento.
 */
export function Cover({ id, colors, sizes }: { id: string; colors: Pair; sizes: string }) {
  const box = useRef<HTMLSpanElement>(null);
  const [on, setOn] = useState(false);
  const wait = useRef(0);
  const [a, b] = colors;
  useEffect(() => {
    if (on && box.current) return mount(box.current, { id, n: 1, colors: [a, b], bg: BLACK, onLive: () => {}, onStill: () => {} });
  }, [on, id, a, b]);
  const start = () => {
    if (getPrefs().reduced || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    window.clearTimeout(wait.current);
    // un paso rápido del ratón por la galería no enciende nada
    wait.current = window.setTimeout(() => setOn(true), 90);
  };
  const stop = () => {
    window.clearTimeout(wait.current);
    box.current?.toggleAttribute("data-out", true);
    wait.current = window.setTimeout(() => {
      box.current?.removeAttribute("data-out");
      setOn(false);
    }, 260);
  };
  const src = `/v2/portadas/${id}`;
  return (
    <span className="cover" ref={box} onPointerEnter={start} onPointerLeave={stop} style={{ "--a": a, "--b": b } as CSSProperties}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${src}-640.webp`} srcSet={`${src}-640.webp 640w, ${src}.webp 1280w`} sizes={sizes} alt="" width={1280} height={800} loading="lazy" decoding="async" />
    </span>
  );
}
