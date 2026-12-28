"use client";

import { useRef, useState } from "react";
import { getPrefs } from "@/lib/prefs";

/**
 * La portada de un proyecto. Con ratón, al pasar por encima (o al llegar con el teclado) la figura se pone en marcha: un vídeo
 * corto que empieza en la misma imagen. Solo se descarga entonces, y no si se ha pedido menos movimiento o ahorro de datos.
 */
export function Cover({ id, sizes }: { id: string; sizes: string }) {
  const [play, setPlay] = useState(false);
  const [on, setOn] = useState(false);
  const wait = useRef(0);
  const src = `/v2/portadas/${id}`;
  const start = () => {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (getPrefs().reduced || conn?.saveData || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    window.clearTimeout(wait.current);
    // un paso rápido del ratón por la galería no descarga nada
    wait.current = window.setTimeout(() => setPlay(true), 110);
  };
  const stop = () => {
    window.clearTimeout(wait.current);
    setOn(false);
    wait.current = window.setTimeout(() => setPlay(false), 320);
  };
  return (
    <span className="cover" onPointerEnter={start} onPointerLeave={stop} data-on={on ? "" : undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${src}-640.webp`} srcSet={`${src}-640.webp 640w, ${src}.webp 1280w`} sizes={sizes} alt="" width={1280} height={960} loading="lazy" decoding="async" />
      {play ? (
        <video src={`${src}.mp4`} muted playsInline autoPlay preload="auto" aria-hidden="true" onPlaying={() => setOn(true)} />
      ) : null}
    </span>
  );
}
