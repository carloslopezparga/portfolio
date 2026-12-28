"use client";

import { useEffect, useRef, useState } from "react";
import { pieces } from "@/content/pieces";
import { profile } from "@/content/profile";
import { useReducedMotion } from "@/lib/prefs";
import { type DemoProps, Panel } from "./kit";

const show = profile.projects.find((p) => p.id === "motionforge")!.showcase;
const ITEMS = show?.kind === "formats" ? show.items : [];

const T = {
  es: { title: pieces.formats.es, lead: "Cada formato es un archivo de datos: escena, cámara, luz y textos. Elige uno.", label: "Formato", note: "Vídeos renderizados por MotionForge, con marcas y datos de ejemplo." },
  en: { title: pieces.formats.en, lead: "Each format is a data file: scene, camera, light and text. Pick one.", label: "Format", note: "Films rendered by MotionForge, with sample brands and data." },
};

/** Solo se descarga el vídeo que se ve, y solo corre cuando está a la vista. Son mudos. */
export default function Formats({ lang }: DemoProps) {
  const t = T[lang];
  const [id, setId] = useState(ITEMS[0].id);
  const ref = useRef<HTMLVideoElement>(null);
  const reduced = useReducedMotion();
  const cur = ITEMS.find((f) => f.id === id) ?? ITEMS[0];
  const base = `/media/projects/motionforge/formats/${cur.id}`;
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (reduced) return v.pause();
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? void v.play().catch(() => {}) : v.pause()), { threshold: 0.35 });
    io.observe(v);
    return () => io.disconnect();
  }, [id, reduced]);
  return (
    <Panel
      title={t.title}
      lead={t.lead}
      note={t.note}
      controls={
        <div className="opts" role="group" aria-label={t.label}>
          {ITEMS.map((f) => (
            <button key={f.id} type="button" aria-pressed={f.id === cur.id} onClick={() => setId(f.id)}>
              {f.name[lang]}
            </button>
          ))}
        </div>
      }
    >
      <figure className="film">
        <video key={cur.id} ref={ref} muted loop playsInline preload="none" poster={`${base}.poster.webp`} controls={reduced} width={960} height={540} aria-label={`MotionForge: ${cur.name[lang]}`}>
          <source src={`${base}.mp4`} type="video/mp4" />
        </video>
        <figcaption>{cur.text[lang]}</figcaption>
      </figure>
    </Panel>
  );
}
