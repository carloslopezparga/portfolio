import type { Make } from "../types";

/** Las figuras, cada una en su propio archivo: solo se descarga la que hace falta. */
export const FIGURES = {
  proceso: () => import("./proceso").then((m) => m.proceso),
  medida: () => import("./medida").then((m) => m.medida),
  engranajes: () => import("./engranajes").then((m) => m.engranajes),
  globo: () => import("./globo").then((m) => m.globo),
  campana: () => import("./campana").then((m) => m.campana),
  superficie: () => import("./superficie").then((m) => m.superficie),
  laminas: () => import("./laminas").then((m) => m.laminas),
  hojas: () => import("./hojas").then((m) => m.hojas),
  columnas: () => import("./columnas").then((m) => m.columnas),
  series: () => import("./series").then((m) => m.series),
  balanza: () => import("./balanza").then((m) => m.balanza),
  lupa: () => import("./lupa").then((m) => m.lupa),
  embudo: () => import("./embudo").then((m) => m.embudo),
  secuencia: () => import("./secuencia").then((m) => m.secuencia),
  girasol: () => import("./girasol").then((m) => m.girasol),
  portal: () => import("./portal").then((m) => m.portal),
  racks: () => import("./racks").then((m) => m.racks),
  sobre: () => import("./sobre").then((m) => m.sobre),
  capas: () => import("./capas").then((m) => m.capas),
  imagen: () => import("./imagen").then((m) => m.imagen),
  oficina: () => import("./oficina").then((m) => m.oficina),
  red: () => import("./red").then((m) => m.red),
  pieza: () => import("./pieza").then((m) => m.pieza),
  anillo: () => import("./anillo").then((m) => m.anillo),
  orden: () => import("./orden").then((m) => m.orden),
  cola: () => import("./cola").then((m) => m.cola),
  calendario: () => import("./calendario").then((m) => m.calendario),
  traspaso: () => import("./traspaso").then((m) => m.traspaso),
} satisfies Record<string, () => Promise<Make>>;
export type FigureId = keyof typeof FIGURES;
