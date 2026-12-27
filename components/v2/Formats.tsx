"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/prefs";

export interface FormatView {
  id: string;
  name: string;
  text: string;
  mp4: string;
  poster: string;
}

/** Los formatos de MotionForge en vídeo. Solo se descarga el que se ve, y solo suena a la vista (son mudos). */
export function Formats({ items, start, label }: { items: FormatView[]; start: string; label: string }) {
  const [id, setId] = useState(start);
  const ref = useRef<HTMLVideoElement>(null);
  const reduced = useReducedMotion();
  const cur = items.find((f) => f.id === id) ?? items[0];
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (reduced) return v.pause();
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? void v.play().catch(() => {}) : v.pause()), { threshold: 0.35 });
    io.observe(v);
    return () => io.disconnect();
  }, [id, reduced]);
  return (
    <figure className="formats">
      <video key={cur.id} ref={ref} muted loop playsInline preload="none" poster={cur.poster} controls={reduced} width={960} height={540} aria-label={`MotionForge: ${cur.name}`}>
        <source src={cur.mp4} type="video/mp4" />
      </video>
      <figcaption>{cur.text}</figcaption>
      <div role="group" aria-label={label}>
        {items.map((f) => (
          <button key={f.id} type="button" aria-pressed={f.id === cur.id} onClick={() => setId(f.id)}>
            {f.name}
          </button>
        ))}
      </div>
    </figure>
  );
}
