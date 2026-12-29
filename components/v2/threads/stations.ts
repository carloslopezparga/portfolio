import type { Shape } from "./gl";
import { GLOBE, MADRID, place } from "./globe";
import type { Shot } from "./project";

/** Los rótulos que puede llevar una figura; el texto está en content/v2.ts. */
export type MarkId = "antes" | "despues" | "up" | "down" | "cierre" | "carbono" | "sodio" | "madrid" | "honor";

/**
 * Cada figura: qué dibuja, desde dónde se mira y qué rótulos lleva. Las de los proyectos se llaman como su ficha y sus hilos están
 * en figures.ts. Aquí no hay nada que pese: también lo lee el servidor, para saber dónde van los rótulos.
 */
export interface Station {
  shot: Shot;
  /** lo que cambia en una caja más alta que ancha */
  tall?: Partial<Shot>;
  /** lo más que se ve de ancho: en una caja muy apaisada se acerca, para que llegue de lado a lado */
  wide?: number;
  /** el segundo en el que mejor se lee: el de su imagen, y en el que se pone en marcha (si no, el 8) */
  at?: number;
  /** lo que no viene de figures.ts: una fórmula, o ajustes. `n` es la cifra que cuenta la figura, si cuenta alguna */
  shape?: (n: number) => Shape;
  marks?: readonly (readonly [MarkId, readonly [number, number, number]])[];
}

const orbe: Shot = { c: [0, 0, 0], w: 6.1, h: 6.1, yaw: 0, pitch: 0 };
const proceso = (n?: Partial<Shape>): Shape => ({ form: "proceso", threads: 135, beads: 720, pearls: 7, size: 0.036, run: 0.03, deep: 9, ...n });
/** Un proyecto: lo que tiene que caber (ancho y alto), desde dónde se mira y, si no es el 0, su centro. */
const work = (w: number, h: number, yaw: number, pitch: number, c: Shot["c"] = [0, 0, 0], marks?: Station["marks"]): Station => ({ shot: { c, w, h, yaw, pitch }, marks });

export const STATIONS: Record<string, Station> = {
  // de lado a lado de la pantalla. En vertical se ve el centro: la red, y lo que entra y sale de ella
  portada: { shot: { c: [0.5, 0, 0], w: 19.6, h: 7.4, yaw: -0.3, pitch: 0.13 }, tall: { c: [0.3, 0, 0], w: 9.2, h: 6.6, yaw: -0.42 }, wide: 24.5, at: 12, shape: () => proceso() },
  detecto: { shot: { c: [-5.4, 0, 0], w: 8.2, h: 6.4, yaw: 0.3, pitch: 0.1 }, shape: () => proceso({ fade: true }) },
  automatizo: { shot: { c: [0.2, 0, 0], w: 8.6, h: 6, yaw: -0.5, pitch: 0.14 }, shape: () => proceso({ fade: true }) },
  metodo: { shot: { c: [0.5, 0, 0], w: 12, h: 6, yaw: -0.4, pitch: 0.12 }, shape: () => proceso({ fade: true }) },

  // las etapas. Un aro de tres hilos por proyecto en marcha; una cuenta por evento del año; un meridiano por empresa; y, de los aros
  // del ciclo de pagos, encendidos solo los que quedan
  prophero: { shot: orbe, shape: (n) => ({ form: "hebras", threads: n * 3, beads: 420, pearls: 1, size: 0.05, run: 0.05, k: [0.15, 2.5, 3, 0] }) },
  lalala: { shot: orbe, shape: (n) => ({ form: "ovillo", threads: 25, beads: 420, pearls: Math.round(n / 25), size: 0.046, run: 0.16, k: [0.17, 2.9, 0, 0] }) },
  induforum: { shot: orbe, shape: (n) => ({ form: "meridianos", threads: n, beads: 300, pearls: 1, size: 0.046, run: 0.05, k: [0.18, 2.1, 0, 0] }) },
  classy: { shot: orbe, shape: (n) => ({ form: "cruzados", threads: 30, beads: 420, pearls: 1, size: 0.05, run: 0.05, k: [0.12, 2.4, Math.round(100 / (100 - Math.abs(n))), 0] }) },
  proyectos: { shot: orbe, shape: (n) => ({ form: "hebras", threads: n * 2, beads: 420, pearls: 1, size: 0.05, run: 0.04, k: [0.2, 2.9, 2, 0], seed: 3 }) },
  etsii: { shot: { c: [0.15, 0.05, 0], w: 10, h: 6.6, yaw: -0.36, pitch: 0.2 }, shape: () => ({ form: "campana", threads: 46, beads: 220, pearls: 2, size: 0.05, run: 0.035, deep: 4.5 }), marks: [["honor", [3.6, -0.25, 0]]] },
  contacto: { shot: { c: [0, 0, 0], w: 6.2, h: 6.2, yaw: 0, pitch: 0 }, shape: () => ({ sway: 0, deep: 2.6, size: 0.036 }), marks: [["madrid", place(MADRID, GLOBE + 0.05)]] },

  "weekly-report": work(10.47, 7.25, -0.44, 0.14, [-0.73, 0.16, -0.25]),
  "launch-readiness": work(10.52, 6.1, -0.3, 0.2, [-0.29, -0.28, -0.05]),
  "revenue-dashboard": work(10.32, 6.31, -0.5, 0.24, [-0.18, -0.86, 0.08]),
  "contract-revenue": work(9.97, 7.06, -0.36, 0.14, [-0.23, -0.09, -0.09]),
  "renovation-queue": work(11.9, 5.36, -0.62, 0.24, [-1.13, -0.26, -0.16]),
  "client-timeline": work(9.92, 7.09, -0.36, 0.16, [-0.41, -0.22, -0.12]),
  "billing-sheet": work(11.92, 7.39, -0.3, 0.12, [-0.16, -0.1, -0.04]),
  "leadership-brief": work(8.9, 7.69, -0.34, 0.08, [-0.32, -0.04, -0.11]),
  "partner-pipeline": work(7.49, 5.88, -0.3, 0.3, [0.03, 0.26, -0.08]),
  motionforge: work(11.71, 6.28, -0.78, 0.14, [-0.6, -0.58, -0.28]),
  "quant-vol-stack": work(14.46, 9.99, -0.62, 0.42, [-0.05, -0.39, 0.12], [["up", [4.3, 2.45, -1.2]], ["down", [-3.6, -1.15, -1.8]], ["cierre", [1.2, -2.35, 3.3]]]),
  oleacarb: work(11.62, 7.96, -0.5, 0.17, [-0.12, 0.1, -0.08], [["carbono", [-3.4, 3.1, 0]], ["sodio", [4.75, 0.7, 0]]]),
  "job-hunt-copilot": work(10.53, 4.84, -0.3, 0.46, [-0.14, -0.79, 0.44]),
  "handover-demo": work(12.3, 4.94, -0.6, 0.22, [-0.87, -0.31, -0.11]),
  "cooling-agent": work(12.04, 8.11, -0.62, 0.42, [-0.28, -0.77, 0]),
  "mail-autopilot": work(8.8, 8.18, -0.36, 0.1, [-0.05, 0.33, -0.02]),
  portfolio: work(8.67, 5.96, -0.8, 0.2, [-0.14, -0.51, 0]),
  "github-profile": work(9, 7.54, -0.34, 0.08, [-0.36, -0.03, -0.13]),
  "office-3d": work(13.76, 7.49, -0.56, 0.5, [-0.13, -1.06, 0.09]),
  "cs50-ai": work(10.25, 6.35, -0.66, 0.14, [-1.05, -0.5, -0.42]),
  "payout-system": work(7.83, 7.45, -0.36, 0.2, [-0.15, -0.05, -0.05], [["antes", [-1.75, 2.88, 0]], ["despues", [1.75, -0.98, 0]]]),
  "odds-arbitrage": work(7.11, 8, -0.5, 0.2, [-0.2, 0.08, -0.13]),
  "machined-part": work(10.32, 5.13, -0.76, 0.2, [-1.24, -0.35, -0.19]),
};
/** Un proyecto nuevo sin figura propia sale con la de reserva: el proceso, que es lo que hacen todos. */
export const stationOf = (id: string): Station => STATIONS[id] ?? STATIONS.automatizo;
/** El encuadre para una caja de esa proporción, y con el vaivén que lleva en cada momento. */
export function shotOf(st: Station, aspect: number, t = st.at ?? 8, tilt = { x: 0, y: 0 }): Shot {
  const s = aspect < 1.25 && st.tall ? { ...st.shot, ...st.tall } : st.shot;
  return { ...s, h: st.wide ? Math.min(s.h, st.wide / aspect) : s.h, yaw: s.yaw + Math.sin(t * 0.16) * 0.05 + tilt.x * 0.07, pitch: s.pitch + Math.sin(t * 0.21 + 1) * 0.015 - tilt.y * 0.045 };
}
