"use client";

import { useEffect, useRef, useState } from "react";
import { pieces } from "@/content/pieces";
import { getPrefs } from "@/lib/prefs";
import { type DemoProps, num, Panel, Pick } from "./kit";

/** Las mismas bolas, otra disposición: la idea de toda la web, en dos dimensiones y con la palabra que se le pida. */
const N = 1400;
type Mode = "word" | "rows" | "loose";
const T = {
  es: {
    title: pieces.beads.es,
    lead: "Son siempre las mismas bolas. No aparece ni desaparece ninguna: solo cambian de sitio.",
    word: "Tu palabra",
    first: "Orden",
    mode: "Disposición",
    modes: [["word", "Una palabra"], ["rows", "En filas"], ["loose", "Sueltas"]] as const,
    n: (x: string) => `${x} bolas`,
    say: (w: string, u: string, r: string) => `«${w}» usa ${u}. Las otras ${r} esperan debajo.`,
    note: "La versión de esta página, en 3D, mueve 9.600 y las ilumina una a una en la gráfica del equipo.",
    alt: (w: string) => `Bolas de acero que forman: ${w}`,
  },
  en: {
    title: pieces.beads.en,
    lead: "They are always the same beads. None appears or disappears: they only change places.",
    word: "Your word",
    first: "Order",
    mode: "Arrangement",
    modes: [["word", "A word"], ["rows", "In rows"], ["loose", "Loose"]] as const,
    n: (x: string) => `${x} beads`,
    say: (w: string, u: string, r: string) => `“${w}” takes ${u}. The other ${r} wait below.`,
    note: "The version behind this page, in 3D, moves 9,600 and lights each one on the computer's graphics card.",
    alt: (w: string) => `Steel beads forming: ${w}`,
  },
};

/** Dónde va cada bola, en un lienzo de ancho 1. Devuelve también cuántas usa la palabra y el tamaño de la bola. */
function layout(mode: Mode, word: string, H: number, font: string) {
  const p = new Float32Array(N * 2);
  if (mode === "rows") {
    const cols = Math.ceil(Math.sqrt((N * 1) / (H * 0.9)));
    const s = 0.94 / cols;
    for (let i = 0; i < N; i++) {
      p[i * 2] = 0.03 + ((i % cols) + 0.5) * s;
      p[i * 2 + 1] = H / 2 - ((N / cols) * s) / 2 + (Math.floor(i / cols) + 0.5) * s;
    }
    return { p, used: N, r: s * 0.46 };
  }
  if (mode === "loose") {
    let q = 11;
    const rnd = () => ((q = (q * 16807) % 2147483647) - 1) / 2147483646;
    for (let i = 0; i < N; i++) {
      const a = rnd() * 6.2832;
      const d = Math.sqrt(-2 * Math.log(1 - rnd() * 0.96)) * 0.16;
      p[i * 2] = 0.5 + Math.cos(a) * d * 1.15;
      p[i * 2 + 1] = H / 2 + Math.sin(a) * d * (H / 0.62);
    }
    return { p, used: N, r: 0.0062 };
  }
  // la palabra: se pinta en pequeño y se busca la separación con la que casi todas las bolas caben dentro de las letras
  const W = 900;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = Math.round(W * H);
  const g = c.getContext("2d", { willReadFrequently: true })!;
  let size = W * H * 0.78;
  g.font = `600 ${size}px ${font}`;
  size *= Math.min(1, (W * 0.94) / Math.max(1, g.measureText(word).width));
  g.font = `600 ${size}px ${font}`;
  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  const m = g.measureText(word);
  const base = (W * (H - 0.07)) / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
  g.fillText(word, W / 2, base);
  const px = g.getImageData(0, 0, W, c.height).data;
  const fill = (s: number) => {
    const o: number[] = [];
    let row = 0;
    for (let y = s / 2; y < c.height; y += s * 0.87, row++) for (let x = (row % 2 ? s : s / 2); x < W; x += s) if (px[(Math.floor(y) * W + Math.floor(x)) * 4 + 3] > 120) o.push(x / W, y / W);
    return o;
  };
  let lo = 3;
  let hi = 60;
  for (let k = 0; k < 14; k++) {
    const s = (lo + hi) / 2;
    if (fill(s).length / 2 > N * 0.94) lo = s;
    else hi = s;
  }
  const inside = fill(hi);
  const used = Math.min(N, inside.length / 2);
  const left = N - used;
  for (let i = 0; i < N; i++) {
    if (i < used) {
      p[i * 2] = inside[i * 2];
      p[i * 2 + 1] = inside[i * 2 + 1];
    } else {
      const per = Math.max(60, Math.ceil(left / 2));
      const k = i - used;
      p[i * 2] = 0.03 + (((k % per) + 0.5) / per) * 0.94;
      p[i * 2 + 1] = H - 0.024 + Math.floor(k / per) * 0.013;
    }
  }
  return { p, used, r: (hi / W) * 0.5 };
}

export default function Beads({ lang }: DemoProps) {
  const t = T[lang];
  const [mode, setMode] = useState<Mode>("word");
  const [text, setText] = useState(t.first);
  const [used, setUsed] = useState<number | null>(null);
  const ref = useRef<HTMLCanvasElement>(null);
  const run = useRef<((mode: Mode, word: string) => void) | null>(null);
  const word = text.trim() || t.first;

  useEffect(() => {
    const c = ref.current!;
    const g = c.getContext("2d")!;
    const at = new Float32Array(N * 2);
    const vel = new Float32Array(N * 2);
    const wait = new Float32Array(N);
    let to: Float32Array | null = null;
    let rad = 0.006;
    let radTo = 0.006;
    let raf = 0;
    let last = 0;
    let clock = 0;
    let now: [Mode, string] | null = null;
    let sprite: HTMLCanvasElement | null = null;
    const font = getComputedStyle(document.body).fontFamily;

    const ball = (r: number) => {
      const s = document.createElement("canvas");
      const d = Math.max(4, Math.ceil(r * 2 + 2));
      s.width = s.height = d;
      const q = s.getContext("2d")!;
      const f = q.createRadialGradient(d * 0.38, d * 0.3, 0, d / 2, d / 2, r);
      for (const [k, col] of [[0, "#fff"], [0.24, "#e6ecf3"], [0.6, "#a3b0c1"], [0.88, "#4b5a70"], [1, "#6d7c92"]] as const) f.addColorStop(k, col);
      q.fillStyle = f;
      q.beginPath();
      q.arc(d / 2, d / 2, r, 0, 7);
      q.fill();
      return s;
    };
    const paint = () => {
      const W = c.width;
      g.clearRect(0, 0, W, c.height);
      const r = Math.max(1.2, rad * W);
      if (!sprite || Math.abs(sprite.width - Math.ceil(r * 2 + 2)) > 0.5) sprite = ball(r);
      const o = sprite.width / 2;
      for (let i = 0; i < N; i++) g.drawImage(sprite, at[i * 2] * W - o, at[i * 2 + 1] * W - o);
    };
    const tick = (ms: number) => {
      const dt = Math.min(0.033, Math.max(0.001, (ms - last) / 1000));
      last = ms;
      clock += dt;
      let moving = false;
      for (let i = 0; i < N; i++) {
        if (clock < wait[i]) {
          moving = true;
          continue;
        }
        for (let k = i * 2; k < i * 2 + 2; k++) {
          const dx = to![k] - at[k];
          vel[k] += (dx * 95 - vel[k] * 15.5) * dt;
          at[k] += vel[k] * dt;
          if (Math.abs(dx) > 0.0004 || Math.abs(vel[k]) > 0.002) moving = true;
        }
      }
      rad += (radTo - rad) * Math.min(1, dt * 7);
      paint();
      raf = moving ? requestAnimationFrame(tick) : 0;
    };
    const go = (m: Mode, w: string, jump = false) => {
      now = [m, w];
      const H = c.height / c.width;
      const { p, used, r } = layout(m, w, H, font);
      setUsed(m === "word" ? used : null);
      const born = !to;
      to = p;
      radTo = r;
      if (born || jump || getPrefs().reduced) {
        at.set(p);
        vel.fill(0);
        rad = r;
        cancelAnimationFrame(raf);
        raf = 0;
        return paint();
      }
      clock = 0;
      for (let i = 0; i < N; i++) wait[i] = p[i * 2] * 0.35 + (i % 7) * 0.02;
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    run.current = (m, w) => go(m, w);
    const size = () => {
      const w = Math.round(c.clientWidth * Math.min(2, window.devicePixelRatio || 1));
      const h = Math.round((w * c.clientHeight) / c.clientWidth);
      if (!w || (c.width === w && c.height === h)) return;
      c.width = w;
      c.height = h;
      sprite = null;
      if (now) go(now[0], now[1], true);
    };
    const ro = new ResizeObserver(size);
    ro.observe(c);
    size();
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
      run.current = null;
    };
  }, []);
  // la letra de la página puede llegar después: se dibuja con ella puesta
  useEffect(() => {
    let off = false;
    document.fonts.ready.then(() => !off && run.current?.(mode, word));
    return () => void (off = true);
  }, [mode, word]);

  return (
    <Panel
      title={t.title}
      lead={t.lead}
      note={t.note}
      controls={
        <>
          <Pick label={t.mode} options={t.modes} value={mode} onChange={setMode} />
          <label className="fld">
            <span>{t.word}</span>
            <input
              value={text}
              maxLength={10}
              autoComplete="off"
              spellCheck={false}
              onChange={(e) => {
                setText(e.target.value);
                setMode("word");
              }}
            />
          </label>
        </>
      }
    >
      <canvas ref={ref} className="beads" role="img" aria-label={t.alt(mode === "word" ? word : t.modes.find(([m]) => m === mode)![1])} />
      <p className="soft">{used !== null ? t.say(word, num(lang, used), num(lang, N - used)) : t.n(num(lang, N))}</p>
    </Panel>
  );
}
