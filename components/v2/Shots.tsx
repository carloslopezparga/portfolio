"use client";

import { useEffect, useRef, useState } from "react";

export interface ShotView {
  id: string;
  name: string;
  text: string;
  src: string;
}

/**
 * Capturas de verdad del proyecto: una lista para elegir, la imagen y, al pulsarla, a pantalla completa (con las flechas se
 * pasa de una a otra; en el móvil se arrastra hacia los lados). Cada imagen se descarga la primera vez que se pide.
 */
export function Shots({ items, t }: { items: ShotView[]; t: { title: string; list: string; open: string; prev: string; next: string; close: string; of: string } }) {
  const [at, setAt] = useState(0);
  const [seen, setSeen] = useState<ReadonlySet<number>>(() => new Set([0]));
  const [full, setFull] = useState(false);
  const box = useRef<HTMLDialogElement>(null);
  const it = items[at];
  const show = (i: number) => {
    const k = (i + items.length) % items.length;
    setAt(k);
    if (!seen.has(k)) setSeen(new Set(seen).add(k));
  };

  useEffect(() => {
    const d = box.current;
    if (!full || !d) return;
    d.showModal();
    // también al salir de la página, que Next deja montada detrás
    return () => d.close();
  }, [full]);

  return (
    <section className="shots" aria-labelledby="shots">
      <div className="shots-side">
        <h2 id="shots">{t.title}</h2>
        {items.length > 1 ? (
          <div role="group" aria-label={t.list} className="opts">
            {items.map((x, i) => (
              <button key={x.id} type="button" aria-pressed={i === at} onClick={() => show(i)} onPointerEnter={() => new Image().setAttribute("src", `${x.src}.webp`)}>
                {x.name}
              </button>
            ))}
          </div>
        ) : null}
        <p aria-live="polite">{it.text}</p>
      </div>
      <button type="button" className="shot" aria-haspopup="dialog" onClick={() => setFull(true)}>
        {items.map((x, i) =>
          seen.has(i) ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={x.id} src={`${x.src}.webp`} srcSet={`${x.src}-800.webp 800w, ${x.src}.webp 1600w`} sizes="(min-width: 1024px) 70vw, 94vw" width={1600} height={1000} alt={i === at ? x.text : ""} aria-hidden={i !== at} data-on={i === at || undefined} loading="lazy" decoding="async" />
          ) : null,
        )}
        <span>{t.open}</span>
      </button>
      <dialog
        ref={box}
        className="big-shot"
        aria-labelledby="big-shot"
        onClose={() => setFull(false)}
        onKeyDown={(e) => {
          const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
          if (d && items.length > 1) show(at + d);
        }}
      >
        <div className="big-shot-bar">
          <p id="big-shot">
            <b>{it.name}</b>
            {items.length > 1 ? ` ${t.of.replace("{i}", String(at + 1)).replace("{n}", String(items.length))}` : null}
          </p>
          {items.length > 1 ? (
            <>
              <button type="button" onClick={() => show(at - 1)}>
                {t.prev}
              </button>
              <button type="button" onClick={() => show(at + 1)}>
                {t.next}
              </button>
            </>
          ) : null}
          <button type="button" onClick={() => setFull(false)}>
            {t.close}
          </button>
        </div>
        <div className="big-shot-view" data-lenis-prevent="" tabIndex={0} role="group" aria-label={it.name}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {full ? <img key={it.id} src={`${it.src}.webp`} width={1600} height={1000} alt={it.text} /> : null}
        </div>
        <p className="big-shot-cap" aria-live="polite">
          {it.text}
        </p>
      </dialog>
    </section>
  );
}
