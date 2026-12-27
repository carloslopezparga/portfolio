import type { StationId } from "../stops";
import type { FigureId } from "./figures";
import { TRAIN } from "./figures/engranajes";
import { lerp } from "./util";

/** Hueco de la pantalla para la figura, en fracciones: [izquierda, derecha, arriba, abajo]. El texto ocupa el resto. */
type Area = [number, number, number, number];
interface Shot {
  fig: FigureId;
  /** qué parte de la figura manda (en los engranajes, cuál; en el proceso, si pasa el barrido) */
  k?: number;
  /** centro y tamaño de lo que tiene que caber en el hueco */
  c: [number, number, number];
  w: number;
  h: number;
  yaw: number;
  pitch: number;
  l: Area;
  p: Area;
  /** lo mismo en vertical, si cambia */
  pc?: [number, number, number];
  pw?: number;
  ph?: number;
  pyaw?: number;
}

const R: Area = [0.47, 1.0, 0.12, 0.94];
const T: Area = [0, 1, 0.1, 0.5];
/** Los cuatro engranajes caben enteros; la cámara solo se inclina hacia el del trabajo que se está leyendo. */
const X = TRAIN.flatMap((t) => [t.x - t.r, t.x + t.r]);
const Y = TRAIN.flatMap((t) => [t.y - t.r, t.y + t.r]);
const MID = [(Math.min(...X) + Math.max(...X)) / 2, (Math.min(...Y) + Math.max(...Y)) / 2];
const gear = (i: number): Pick<Shot, "fig" | "k" | "c" | "w" | "h"> => ({
  fig: "engranajes",
  k: i,
  c: [MID[0] + (TRAIN[i].x - MID[0]) * 0.3, MID[1] + (TRAIN[i].y - MID[1]) * 0.3, 0],
  w: Math.max(...X) - Math.min(...X) - 0.4,
  h: Math.max(...Y) - Math.min(...Y) + 0.8,
});

const SHOTS: Record<StationId, Shot> = {
  portada: { fig: "proceso", c: [0.3, 0, 0], w: 19.6, h: 5.6, yaw: -0.3, pitch: 0.13, l: [0, 1, 0.425, 0.865], p: [0, 1, 0.56, 0.93], pc: [0.6, 0, 0], pw: 10.6, pyaw: -0.42 },
  detecto: { fig: "proceso", k: 1, c: [-6.2, 0, 0], w: 6.4, h: 6.4, yaw: 0.36, pitch: 0.1, l: [0.52, 1.06, 0.12, 0.94], p: T },
  automatizo: { fig: "proceso", c: [0.4, 0, 0], w: 7.6, h: 6, yaw: -0.52, pitch: 0.14, l: R, p: T },
  mido: { fig: "medida", c: [0.1, -0.1, 0], w: 7.8, h: 6.6, yaw: -0.46, pitch: 0.2, l: R, p: T },
  prophero: { ...gear(0), yaw: -0.42, pitch: 0.16, l: R, p: T },
  lalala: { ...gear(1), yaw: -0.5, pitch: 0.12, l: R, p: T },
  induforum: { ...gear(2), yaw: -0.34, pitch: 0.2, l: R, p: T },
  classy: { ...gear(3), yaw: -0.46, pitch: 0.24, l: R, p: T },
  motionforge: { fig: "calma", c: [0, -1, 0], w: 16, h: 9, yaw: 0, pitch: 0.16, l: [0, 1, 0.1, 1], p: [0, 1, 0.1, 1], pw: 9 },
  quant: { fig: "superficie", c: [0, -0.1, 0], w: 12.4, h: 7, yaw: -0.62, pitch: 0.42, l: R, p: T },
  oleacarb: { fig: "laminas", c: [0, 0, 0], w: 9, h: 6.2, yaw: -0.5, pitch: 0.17, l: R, p: T },
  contacto: { fig: "globo", c: [0, 0, 0], w: 7.8, h: 7.6, yaw: 0, pitch: 0.1, l: [0.5, 1, 0.1, 0.92], p: [0, 1, 0.655, 0.985], pw: 7.2 },
};

/** Encuadre ya resuelto para un tamaño de pantalla. */
export interface View {
  x: number;
  y: number;
  z: number;
  d: number;
  yaw: number;
  pitch: number;
  sx: number;
  sy: number;
  k: number;
}
export const FOV = 22;
export const figureOf = (id: StationId) => SHOTS[id].fig;

export function resolve(id: StationId, aspect: number): View {
  const s = SHOTS[id];
  const portrait = aspect < 0.95;
  const a = portrait ? s.p : s.l;
  const w = portrait ? (s.pw ?? s.w) : s.w;
  const h = portrait ? (s.ph ?? s.h) : s.h;
  const c = portrait ? (s.pc ?? s.c) : s.c;
  const t = Math.tan((FOV * Math.PI) / 360) * 2;
  const d = Math.max(w / ((a[1] - a[0]) * aspect), h / (a[3] - a[2])) / t;
  return { x: c[0], y: c[1], z: c[2], d, yaw: portrait ? (s.pyaw ?? s.yaw) : s.yaw, pitch: s.pitch, sx: (a[0] + a[1]) / 2 - 0.5, sy: (a[2] + a[3]) / 2 - 0.5, k: s.k ?? 0 };
}

/** De una parada a la siguiente la cámara se aleja un poco y vuelve: se ve la figura entera antes de mirar otra parte. */
export function mix(a: View, b: View, f: number, far: number): View {
  const k = f * f * f * (f * (f * 6 - 15) + 10);
  const o = {} as View;
  (Object.keys(a) as (keyof View)[]).forEach((n) => (o[n] = lerp(a[n], b[n], k)));
  o.d *= 1 + Math.sin(Math.PI * k) * far;
  return o;
}
