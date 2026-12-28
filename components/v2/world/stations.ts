import type { FigureId } from "./figures";
import { TRAIN } from "./figures/tren";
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
  /** lo que cambia en la portada de la galería, que es apaisada y la enseña entera */
  cover?: Partial<Pick<Shot, "c" | "w" | "h" | "yaw" | "pitch">>;
}

const R: Area = [0.47, 1.0, 0.12, 0.94];
const T: Area = [0, 1, 0.1, 0.5];
/** En la página de un proyecto, en vertical, arriba está además el enlace para volver: la figura empieza por debajo. */
const UNDER: Area = [0, 1, 0.142, 0.51];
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

/** Los proyectos comparten hueco: el texto a la izquierda y la figura a la derecha; en vertical, arriba. */
const work = (fig: FigureId, x: Partial<Shot> = {}): Shot => ({ fig, c: [0, 0, 0], w: 8.6, h: 6.6, yaw: -0.46, pitch: 0.18, l: R, p: UNDER, ...x });

const SHOTS: Record<string, Shot> = {
  portada: { fig: "proceso", c: [0.3, 0, 0], w: 19.6, h: 5.6, yaw: -0.3, pitch: 0.13, l: [0, 1, 0.425, 0.865], p: [0, 1, 0.56, 0.93], pc: [0.6, 0, 0], pw: 10.6, pyaw: -0.42 },
  detecto: { fig: "proceso", k: 1, c: [-6.2, 0, 0], w: 6.4, h: 6.4, yaw: 0.36, pitch: 0.1, l: [0.52, 1.06, 0.12, 0.94], p: T },
  automatizo: { fig: "proceso", c: [0.4, 0, 0], w: 7.6, h: 6, yaw: -0.52, pitch: 0.14, l: R, p: T },
  // el proceso entero otra vez, de lado a lado: cada paso se lee encima de su parte
  metodo: { fig: "proceso", c: [0.3, 0, 0], w: 18.8, h: 5.4, yaw: -0.16, pitch: 0.1, l: [0, 1, 0.53, 0.95], p: T, pc: [0.4, 0, 0], pw: 9.4, pyaw: -0.42 },
  // los estudios: el tablero entero y, después, la campana de frente
  etsii: { fig: "campana", c: [0, 0.16, 0], w: 8.9, h: 7.5, yaw: -0.4, pitch: 0.1, l: R, p: T },
  estudios: { fig: "campana", c: [0.25, -1.55, 0], w: 8, h: 4.4, yaw: 0.2, pitch: 0.2, l: R, p: T, pw: 7.4 },
  prophero: { ...gear(0), yaw: -0.42, pitch: 0.16, l: R, p: T },
  lalala: { ...gear(1), yaw: -0.5, pitch: 0.12, l: R, p: T },
  induforum: { ...gear(2), yaw: -0.34, pitch: 0.2, l: R, p: T },
  classy: { ...gear(3), yaw: -0.46, pitch: 0.24, l: R, p: T },
  // su apertura no llena la pantalla: la figura acaba donde empieza la galería
  proyectos: { fig: "orden", c: [0.6, 0, 0], w: 7, h: 5.4, yaw: -0.42, pitch: 0.2, l: [0.5, 1, 0.12, 0.74], p: UNDER },
  contacto: { fig: "globo", c: [0, 0, 0], w: 7.8, h: 7.6, yaw: 0, pitch: 0.1, l: [0.5, 1, 0.1, 0.92], p: [0, 1, 0.655, 0.985], pw: 7.2 },

  "weekly-report": work("hojas", { c: [-0.5, 0, 0], w: 8.6, h: 6.8, cover: { c: [-0.8, 0, 0], w: 9.6 } }),
  "launch-readiness": work("columnas", { c: [0, -0.1, 0], w: 9.2, h: 6.4, yaw: -0.24, pitch: 0.16 }),
  "revenue-dashboard": work("series", { c: [0.1, -0.2, 0], w: 9, h: 6.6, yaw: -0.52, pitch: 0.22 }),
  "contract-revenue": work("balanza", { c: [0, -0.3, 0], w: 8.4, h: 6.4, yaw: -0.4, pitch: 0.15 }),
  "renovation-queue": work("cola", { c: [0.9, 0.1, 0], w: 10.2, h: 5, yaw: -0.8, pitch: 0.26, cover: { w: 11 } }),
  "client-timeline": work("calendario", { c: [0, 0, 0], w: 8.9, h: 6.4, yaw: -0.4, pitch: 0.14 }),
  "billing-sheet": work("traspaso", { c: [0.35, -0.1, 0], w: 10.6, h: 5.8, yaw: -0.2, pitch: 0.18, cover: { w: 11.4 } }),
  "leadership-brief": work("lupa", { w: 8.6, h: 6.6, yaw: -0.34, pitch: 0.08 }),
  "partner-pipeline": work("embudo", { c: [0, 0.05, 0], w: 7.6, h: 6.4, yaw: -0.3, pitch: 0.24 }),
  motionforge: work("secuencia", { c: [-0.9, 0, 0], w: 12.4, h: 5, yaw: -0.72, pitch: 0.15 }),
  "quant-vol-stack": work("superficie", { c: [0, -0.1, 0], w: 12.4, h: 7, yaw: -0.62, pitch: 0.42, p: [0, 1, 0.12, 0.488], cover: { w: 11.6, h: 6.4 } }),
  oleacarb: work("laminas", { w: 9, h: 6.2, yaw: -0.5, pitch: 0.17, cover: { w: 8.6 } }),
  "job-hunt-copilot": work("girasol", { c: [0, 0.35, 0], w: 9.4, h: 6, yaw: -0.3, pitch: 0.4 }),
  "handover-demo": work("portal", { c: [0.1, 0, 0], w: 9.6, h: 5, yaw: -0.5, pitch: 0.24, cover: { c: [-0.2, 0, 0], w: 12.7, h: 5.4 } }),
  "cooling-agent": work("racks", { c: [0, -0.4, 0], w: 9.6, h: 6.6, yaw: -0.62, pitch: 0.44, cover: { c: [0, -0.6, 0], w: 10.6, h: 7.4 } }),
  "mail-autopilot": work("sobre", { c: [0, 0.3, 0], w: 7.4, h: 6.9, yaw: -0.36, pitch: 0.12 }),
  portfolio: work("capas", { w: 7.8, h: 5.6, yaw: -0.82, pitch: 0.2 }),
  "github-profile": work("imagen", { c: [0, -0.2, 0], w: 8.4, h: 6.8, yaw: -0.34, pitch: 0.1 }),
  "office-3d": work("oficina", { c: [0, -0.75, 0], w: 10, h: 6, yaw: -0.56, pitch: 0.52, cover: { w: 11.3 } }),
  "cs50-ai": work("red", { c: [-0.75, 0, 0], w: 9.4, h: 6, yaw: -0.8, pitch: 0.16 }),
  "payout-system": work("medida", { c: [0.1, -0.1, 0], w: 7.8, h: 6.6, pitch: 0.2 }),
  "odds-arbitrage": work("anillo", { w: 8.2, h: 7.2, yaw: -0.5, pitch: 0.2, cover: { w: 7.6, h: 7.2 } }),
  "machined-part": work("pieza", { c: [0.2, -0.3, 0], w: 10.2, h: 4.8, yaw: -0.3, pitch: 0.24, cover: { w: 10.9 } }),
};
/** Un proyecto nuevo sin figura propia sale con la de reserva. */
const SPARE = work("orden");
const shot = (id: string) => SHOTS[id] ?? SPARE;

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
export const figureOf = (id: string) => shot(id).fig;

export function resolve(id: string, aspect: number, area?: Area): View {
  const s = area ? { ...shot(id), ...shot(id).cover } : shot(id);
  const portrait = !area && aspect < 0.95;
  const a = area ?? (portrait ? s.p : s.l);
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
