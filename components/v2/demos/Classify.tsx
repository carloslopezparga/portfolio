"use client";

import { type PointerEvent, useEffect, useMemo, useRef, useState } from "react";
import { pieces } from "@/content/pieces";
import { type DemoProps, Panel, Pick } from "./kit";

/** Lo que hace la primera capa de una red convolucional: pasar un filtro de 3 × 3 por la imagen y quedarse con lo que resalta. */
const N = 28;
type Sign = "warn" | "ban" | "turn";
type Filter = "v" | "h" | "d" | "blur";
const K: Record<Filter, number[]> = {
  v: [-1, 0, 1, -2, 0, 2, -1, 0, 1],
  h: [-1, -2, -1, 0, 0, 0, 1, 2, 1],
  d: [0, 1, 2, -1, 0, 1, -2, -1, 0],
  blur: [1, 2, 1, 2, 4, 2, 1, 2, 1],
};

/** Tres señales dibujadas a mano, en gris de 0 a 1. */
function draw(s: Sign) {
  const a = new Float32Array(N * N);
  const m = (N - 1) / 2;
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const x = (i - m) / m;
      const y = (j - m) / m;
      const r = Math.hypot(x, y);
      let v = 0;
      if (s === "warn") {
        const e = Math.max(-0.5 * (y + 0.78) + Math.abs(x) * 0.87 - 0.02, y - 0.68);
        if (e < 0) v = e > -0.15 ? 1 : 0.22;
        if (Math.abs(x) < 0.09 && y > -0.2 && y < 0.28) v = 1;
        if (Math.hypot(x, y - 0.44) < 0.1) v = 1;
      } else if (s === "ban") {
        if (r < 0.92) v = r > 0.7 ? 1 : 0.22;
        if (r < 0.75 && Math.abs(x - y) < 0.16) v = 1;
      } else {
        if (r < 0.94) v = 0.32;
        if (x > -0.52 && x < 0.12 && Math.abs(y + 0.12) < 0.13) v = 1;
        if (x > -0.52 && x < -0.26 && y > -0.12 && y < 0.55) v = 1;
        if (x >= 0.05 && x < 0.62 && Math.abs(y + 0.12) < 0.42 * (1 - (x - 0.05) / 0.57)) v = 1;
      }
      a[j * N + i] = v;
    }
  return a;
}
const conv = (a: Float32Array, k: number[]) => {
  const n = N - 2;
  const o = new Float32Array(n * n);
  const sum = k.reduce((p, q) => p + q, 0) || 4;
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      let s = 0;
      for (let q = 0; q < 9; q++) s += k[q] * a[(j + Math.floor(q / 3)) * N + i + (q % 3)];
      o[j * n + i] = Math.min(1, Math.abs(s) / sum);
    }
  return o;
};
const pool = (a: Float32Array) => {
  const n = N - 2;
  const m = n / 2;
  const o = new Float32Array(m * m);
  for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) o[j * m + i] = Math.max(a[2 * j * n + 2 * i], a[2 * j * n + 2 * i + 1], a[(2 * j + 1) * n + 2 * i], a[(2 * j + 1) * n + 2 * i + 1]);
  return o;
};

/** Una rejilla de bolitas: el tamaño y el brillo son el valor. */
function Dots({ data, n, hot, label, onPaint }: { data: Float32Array; n: number; hot?: boolean; label: string; onPaint?: (i: number, j: number, first: boolean) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const paint = () => {
      const size = Math.round(c.clientWidth * Math.min(2, window.devicePixelRatio || 1));
      if (!size) return;
      c.width = c.height = size;
      const g = c.getContext("2d")!;
      const s = size / n;
      // lo que sale del filtro, en el color de la etapa
      const a = parseInt(getComputedStyle(c).getPropertyValue("--a").trim().slice(1), 16);
      const tint = (v: number) => `rgb(${[16, 8, 0].map((k) => Math.round(((a >> k) & 255) * (0.35 + 0.65 * v))).join(" ")})`;
      for (let j = 0; j < n; j++)
        for (let i = 0; i < n; i++) {
          const v = data[j * n + i];
          const r = s * (0.13 + 0.32 * Math.sqrt(v));
          g.fillStyle = v < 0.06 ? "#2d3037" : hot ? tint(v) : `rgb(${78 + 166 * v} ${82 + 163 * v} ${90 + 157 * v})`;
          g.beginPath();
          g.arc((i + 0.5) * s, (j + 0.5) * s, r, 0, 7);
          g.fill();
        }
    };
    paint();
    const ro = new ResizeObserver(paint);
    ro.observe(c);
    return () => ro.disconnect();
  }, [data, n, hot]);
  const at = (e: PointerEvent<HTMLCanvasElement>, first: boolean) => {
    const b = e.currentTarget.getBoundingClientRect();
    onPaint?.(Math.floor(((e.clientX - b.left) / b.width) * n), Math.floor(((e.clientY - b.top) / b.height) * n), first);
  };
  return (
    <canvas
      ref={ref}
      role="img"
      aria-label={label}
      className={onPaint ? "dots pen" : "dots"}
      onPointerDown={onPaint ? (e) => (e.currentTarget.setPointerCapture(e.pointerId), at(e, true)) : undefined}
      onPointerMove={onPaint ? (e) => e.buttons && at(e, false) : undefined}
    />
  );
}

const T = {
  es: {
    title: pieces.classify.es,
    lead: "Una red no mira la señal entera: pasa filtros pequeños. Elige señal y filtro, o dibuja encima.",
    sign: "Señal",
    signs: [["warn", "Peligro"], ["ban", "Prohibido"], ["turn", "Giro"]] as const,
    filter: "Filtro",
    filters: [["v", "Bordes verticales"], ["h", "Bordes horizontales"], ["d", "Diagonales"], ["blur", "Desenfoque"]] as const,
    why: {
      v: "Se enciende donde la imagen cambia de izquierda a derecha.",
      h: "Se enciende donde cambia de arriba abajo.",
      d: "Se enciende en los bordes inclinados: por eso le va bien al triángulo.",
      blur: "No busca nada: suaviza. Sirve para comparar.",
    },
    a: "La imagen",
    b: "Lo que resalta el filtro",
    c: "Resumida a la mitad",
    k: "El filtro, 3\u00a0×\u00a03",
    foot: "Al entrenar, la red encuentra sola qué filtros le sirven. Aquí los eliges tú.",
    note: "La operación es la de verdad, calculada en tu navegador. Las señales son dibujos.",
    alt: { a: "Señal dibujada con bolitas", b: "Resultado del filtro", c: "Resultado reducido a la mitad" },
  },
  en: {
    title: pieces.classify.en,
    lead: "A network does not look at the whole sign: it slides small filters over it. Pick a sign and a filter, or draw on top.",
    sign: "Sign",
    signs: [["warn", "Warning"], ["ban", "No entry"], ["turn", "Turn"]] as const,
    filter: "Filter",
    filters: [["v", "Vertical edges"], ["h", "Horizontal edges"], ["d", "Diagonals"], ["blur", "Blur"]] as const,
    why: {
      v: "It lights up where the image changes from left to right.",
      h: "It lights up where it changes from top to bottom.",
      d: "It lights up on slanted edges: that is why it suits the triangle.",
      blur: "It looks for nothing: it softens. Useful to compare.",
    },
    a: "The image",
    b: "What the filter brings out",
    c: "Summed up at half the size",
    k: "The filter, 3\u00a0×\u00a03",
    foot: "During training the network finds out which filters it needs. Here you pick them.",
    note: "The operation is the real one, computed in your browser. The signs are drawings.",
    alt: { a: "Sign drawn with beads", b: "Result of the filter", c: "Result reduced to half" },
  },
};

export default function Classify({ lang }: DemoProps) {
  const t = T[lang];
  const [sign, setSign] = useState<Sign>("warn");
  const [filter, setFilter] = useState<Filter>("d");
  const [img, setImg] = useState(() => draw("warn"));
  const ink = useRef(1);
  const map = useMemo(() => conv(img, K[filter]), [img, filter]);
  const half = useMemo(() => pool(map), [map]);
  const paint = (i: number, j: number, first: boolean) => {
    if (i < 0 || j < 0 || i >= N || j >= N) return;
    if (first) ink.current = img[j * N + i] > 0.6 ? 0 : 1;
    setImg((o) => {
      const a = new Float32Array(o);
      for (const [p, q] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (i + p < N && j + q < N) a[(j + q) * N + i + p] = ink.current;
      return a;
    });
  };
  return (
    <Panel
      title={t.title}
      lead={t.lead}
      note={t.note}
      controls={
        <>
          <Pick
            label={t.sign}
            options={t.signs}
            value={sign}
            onChange={(s) => {
              setSign(s);
              setImg(draw(s));
            }}
          />
          <Pick label={t.filter} options={t.filters} value={filter} onChange={setFilter} />
          <div>
            <p className="tag">{t.k}</p>
            <div className="kern" aria-hidden="true">
              {K[filter].map((v, i) => (
                <span key={i} data-s={Math.sign(v)}>
                  {v < 0 ? `−${-v}` : v}
                </span>
              ))}
            </div>
          </div>
        </>
      }
    >
      <p className="say-big" role="status">
        {t.why[filter]}
      </p>
      <div className="maps">
        <figure>
          <Dots data={img} n={N} label={t.alt.a} onPaint={paint} />
          <figcaption>
            {t.a}, {N} × {N}
          </figcaption>
        </figure>
        <figure>
          <Dots data={map} n={N - 2} hot label={t.alt.b} />
          <figcaption>
            {t.b}, {N - 2} × {N - 2}
          </figcaption>
        </figure>
        <figure>
          <Dots data={half} n={(N - 2) / 2} hot label={t.alt.c} />
          <figcaption>
            {t.c}, {(N - 2) / 2} × {(N - 2) / 2}
          </figcaption>
        </figure>
      </div>
      <p className="soft">{t.foot}</p>
    </Panel>
  );
}
