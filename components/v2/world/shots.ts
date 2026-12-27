import { lerp } from "./palette";

export const STATIONS = ["planta", "linea", "prophero", "lalala", "induforum", "classy", "motionforge", "quant", "oleacarb", "almacen", "escuela", "dana", "muelle"] as const;
export type StationId = (typeof STATIONS)[number];

/** Dónde está cada parada en la línea (eje x). */
export const X: Record<StationId, number> = {
  planta: 0, linea: 46, prophero: 92, lalala: 132, induforum: 172, classy: 212, motionforge: 254, quant: 294, oleacarb: 334, almacen: 374, escuela: 414, dana: 454, muelle: 498,
};

/** Hueco de la pantalla para el objeto, en fracciones: [izquierda, derecha, arriba, abajo]. El texto ocupa el resto. */
type Area = [number, number, number, number];
export interface Shot {
  /** centro de lo que se enseña, relativo a la parada */
  c: [number, number, number];
  /** ancho y alto que tienen que caber en el hueco */
  w: number;
  h: number;
  yaw: number;
  pitch: number;
  fov: number;
  /** apaisado y vertical */
  l: Area;
  p: Area;
  /** ajustes del encuadre vertical */
  pw?: number;
  ph?: number;
  pyaw?: number;
}

const R: Area = [0.44, 1.02, 0.14, 0.94];
const L: Area = [-0.02, 0.56, 0.14, 0.94];
const T: Area = [0, 1, 0.1, 0.52];

export const SHOTS: Record<StationId, Shot> = {
  planta: { c: [1.2, 3.6, 0], w: 25, h: 11, yaw: -0.2, pitch: 0.12, fov: 24, l: [0.17, 0.99, 0.43, 0.985], p: [0.0, 1.0, 0.6, 0.93], pw: 21.5, pyaw: -0.06 },
  linea: { c: [0, 2.6, 0], w: 21, h: 8.5, yaw: 0.1, pitch: 0.24, fov: 24, l: [0.03, 0.97, 0.34, 0.92], p: [0, 1, 0.33, 0.62], pw: 18.5 },
  prophero: { c: [0, 4.2, 0], w: 14, h: 11, yaw: -0.42, pitch: 0.2, fov: 24, l: R, p: T },
  lalala: { c: [0.4, 3.2, 1], w: 18.6, h: 10.5, yaw: 0.36, pitch: 0.26, fov: 24, l: L, p: T },
  induforum: { c: [0, 1.6, 0], w: 17, h: 10, yaw: -0.5, pitch: 0.46, fov: 24, l: R, p: T },
  classy: { c: [0.6, 1.6, 0], w: 15, h: 9, yaw: 0.45, pitch: 0.44, fov: 24, l: L, p: T, pw: 17.5 },
  motionforge: { c: [0, 3.4, 0], w: 11, h: 9.5, yaw: -0.25, pitch: 0.12, fov: 24, l: R, p: T },
  quant: { c: [0.3, 3.2, 0], w: 17.4, h: 9.5, yaw: 0.42, pitch: 0.2, fov: 24, l: L, p: T },
  oleacarb: { c: [0, 3.8, 0], w: 17, h: 11, yaw: -0.42, pitch: 0.22, fov: 24, l: R, p: T },
  almacen: { c: [0.2, 3.5, 0], w: 13, h: 8.4, yaw: -0.3, pitch: 0.1, fov: 24, l: [0.5, 1.02, 0.12, 0.92], p: T },
  escuela: { c: [0, 3.9, 0], w: 15, h: 10, yaw: -0.34, pitch: 0.13, fov: 24, l: R, p: T },
  dana: { c: [0.6, 1.8, 0], w: 20.5, h: 9, yaw: 0.4, pitch: 0.24, fov: 24, l: L, p: T, pw: 20 },
  muelle: { c: [0, 2.8, 0], w: 15, h: 9.5, yaw: -0.22, pitch: 0.13, fov: 24, l: [0.44, 1.0, 0.24, 0.93], p: [0, 1, 0.66, 0.97], pw: 13 },
};

/** Encuadre ya resuelto para un tamaño de pantalla. */
export interface View {
  x: number; y: number; z: number; d: number; yaw: number; pitch: number; fov: number; sx: number; sy: number;
}
export function resolve(id: StationId, aspect: number): View {
  const s = SHOTS[id];
  const portrait = aspect < 0.95;
  const a = portrait ? s.p : s.l;
  const w = portrait ? (s.pw ?? s.w) : s.w;
  const h = portrait ? (s.ph ?? s.h) : s.h;
  const t = Math.tan((s.fov * Math.PI) / 360) * 2;
  const d = Math.max(w / ((a[1] - a[0]) * aspect), h / (a[3] - a[2])) / t;
  return { x: X[id] + s.c[0], y: s.c[1], z: s.c[2], d, yaw: portrait ? (s.pyaw ?? s.yaw) : s.yaw, pitch: s.pitch, fov: s.fov, sx: (a[0] + a[1]) / 2 - 0.5, sy: (a[2] + a[3]) / 2 - 0.5 };
}
/** Entre dos paradas la cámara se aleja y sube un poco: se ve la línea que las une. */
export function mix(a: View, b: View, f: number): View {
  const k = f * f * f * (f * (f * 6 - 15) + 10);
  const arc = Math.sin(Math.PI * k);
  const o = {} as View;
  (Object.keys(a) as (keyof View)[]).forEach((n) => (o[n] = lerp(a[n], b[n], k)));
  o.d *= 1 + arc * 0.22;
  o.pitch += arc * 0.07;
  return o;
}
