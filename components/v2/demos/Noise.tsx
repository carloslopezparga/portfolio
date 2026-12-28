"use client";

import { useEffect, useRef, useState } from "react";
import { pieces } from "@/content/pieces";
import { type DemoProps, num, Panel, pct, Range, Tiles } from "./kit";
import { H, Rays, W } from "./rays";

/** Una imagen que se está calculando en el navegador de quien mira: se guarda en 1, 2, 4… 256 muestras por píxel. */
const TOP = 8;
const T = {
  es: {
    title: pieces.noise.es,
    lead: "Esta imagen se está calculando ahora mismo en tu navegador, rayo a rayo, como lo hace Blender.",
    samples: "Muestras por píxel",
    ends: ["1", "256"] as [string, string],
    noise: "Ruido que queda",
    time: "Ha tardado",
    split: "Repartido en 16 trozos",
    splitSub: "a la vez, como en la nube",
    wait: (a: string) => `Calculando: ${a} de 256`,
    half: "Para dejar la mitad de ruido hacen falta cuatro veces más muestras. Por eso el render se reparte entre muchos ordenadores.",
    sec: (x: string) => `${x} s`,
    alt: "Bolas de acero sobre un suelo oscuro, iluminadas por una caja de luz",
    note: "Un trazador de rayos de cien líneas escrito para esta página. Las imágenes del perfil las hace Blender.",
  },
  en: {
    title: pieces.noise.en,
    lead: "This picture is being computed right now in your browser, ray by ray, the way Blender does it.",
    samples: "Samples per pixel",
    ends: ["1", "256"] as [string, string],
    noise: "Noise left",
    time: "It took",
    split: "Split into 16 pieces",
    splitSub: "at once, as in the cloud",
    wait: (a: string) => `Computing: ${a} of 256`,
    half: "To halve the noise it takes four times as many samples. That is why the render is shared out among many computers.",
    sec: (x: string) => `${x} s`,
    alt: "Steel balls on a dark floor, lit by a softbox",
    note: "A hundred-line ray tracer written for this page. The profile's pictures are made by Blender.",
  },
};

export default function Noise({ lang }: DemoProps) {
  const t = T[lang];
  const ref = useRef<HTMLCanvasElement>(null);
  /** la imagen con 1, 2, 4… muestras por píxel */
  const [shots, setShots] = useState<{ data: ImageData; noise: number; ms: number }[]>([]);
  const have = shots.length - 1;
  /** null: se va viendo cómo avanza, hasta que alguien toca el mando */
  const [pick, setPick] = useState<number | null>(null);
  const [passes, setPasses] = useState(0);
  const seen = Math.min(have, pick ?? TOP);

  useEffect(() => {
    const c = ref.current!;
    const rays = new Rays();
    let raf = 0;
    let used = 0;
    let on = false;
    const step = () => {
      raf = 0;
      if (!on || document.hidden || rays.passes >= 2 ** TOP) return;
      const t0 = performance.now();
      const full = rays.work(10);
      used += performance.now() - t0;
      const n = rays.passes;
      if (full && (n & (n - 1)) === 0) {
        const shot = { ...rays.image(), ms: used };
        setShots((x) => [...x, shot]);
      }
      if (full) setPasses(n);
      raf = requestAnimationFrame(step);
    };
    const wake = () => {
      if (!raf && on) raf = requestAnimationFrame(step);
    };
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting;
      wake();
    });
    io.observe(c);
    document.addEventListener("visibilitychange", wake);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", wake);
      cancelAnimationFrame(raf);
      setShots([]);
    };
  }, []);
  const s = shots[seen];
  useEffect(() => {
    if (s) ref.current?.getContext("2d")?.putImageData(s.data, 0, 0);
  }, [s]);
  const n = 2 ** Math.max(0, pick ?? Math.max(0, have));
  return (
    <Panel
      title={t.title}
      lead={t.lead}
      note={t.note}
      controls={
        <>
          <Range label={t.samples} value={pick ?? Math.max(0, have)} min={0} max={TOP} onChange={setPick} show={num(lang, n)} ends={t.ends} />
          <p className="soft">{t.half}</p>
        </>
      }
    >
      <div className="render">
        <canvas ref={ref} width={W} height={H} role="img" aria-label={t.alt} />
        {passes < 2 ** TOP ? <p className="tag">{t.wait(num(lang, passes))}</p> : null}
      </div>
      <Tiles
        items={[
          { label: t.noise, value: s && n > 1 ? pct(lang, s.noise, 1) : "–" },
          { label: t.time, value: s ? t.sec(num(lang, s.ms / 1000, s.ms < 950 ? 2 : 1)) : "–" },
          { label: t.split, value: s ? t.sec(num(lang, s.ms / 16000, 2)) : "–", sub: t.splitSub },
        ]}
      />
    </Panel>
  );
}
