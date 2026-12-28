import { Group } from "three";
import { basic, fill, TAU } from "../kit";
import { Parts, steel } from "../solid";
import type { Make } from "../types";
import { clamp01, HEX, smooth } from "../util";

const FRAMES = 7;
const FW = 1.86;
const FH = 3.05;

/** MotionForge: el mismo objeto en siete instantes, uno por marco. La señal recorre la línea de tiempo y enciende el que toca. */
export const secuencia: Make = (n, low) => {
  const m = low ? 6 : 9;
  const s = low ? 0.165 : 0.108;
  // en fila y girados hacia quien mira, como una tira de película puesta de canto
  const at = (k: number) => [(k - (FRAMES - 1) / 2) * 2.1, 0.35, 0, -0.42] as const;
  const parts = new Parts();
  for (let k = 0; k < FRAMES; k++) {
    const [x, y, z, a] = at(k);
    const c = Math.cos(a);
    const d = Math.sin(a);
    const pt = (u: number, v: number, w = 0) => [x + u * c + w * d, y + v, z - u * d + w * c];
    const f = { rough: 0.22 };
    const e = [pt(-FW / 2, -FH / 2), pt(FW / 2, -FH / 2), pt(FW / 2, FH / 2), pt(-FW / 2, FH / 2)];
    e.forEach((p, i) => {
      parts.rod(p, e[(i + 1) % 4], 0.032, f, 10);
      parts.ball(0.05, p[0], p[1], p[2], f, 14);
    });
    // la regla de tiempo, debajo
    const lo = pt(0, -FH / 2 - 0.62);
    parts.rod(lo, [lo[0], lo[1] + 0.26, lo[2]], 0.018, { c: HEX.steelDark, rough: 0.3 }, 6);
    if (k) {
      const [px, py, pz, pa] = at(k - 1);
      parts.rod([px + 0 * Math.cos(pa), py - FH / 2 - 0.62, pz], lo, 0.024, { rough: 0.24 }, 8);
    }
  }
  const mat = steel();
  const group = new Group();
  group.add(parts.mesh(mat));
  const cube = m * m * m;
  /** El objeto en el instante u: cerrado, se abre en capas que giran, y se vuelve a cerrar. */
  const shape = (j: number, u: number, o: { x: number; y: number; z: number }) => {
    const h = (m - 1) / 2;
    const x = (j % m) - h;
    const y = (Math.floor(j / m) % m) - h;
    const z = Math.floor(j / (m * m)) - h;
    const open = Math.sin(Math.PI * clamp01(u));
    const a = 0.5 + u * TAU * 0.25 + (y / h) * open * 1.15;
    const g = s * (1 + open * 0.12);
    o.x = (x * Math.cos(a) - z * Math.sin(a)) * g;
    o.z = (x * Math.sin(a) + z * Math.cos(a)) * g;
    o.y = y * s * (1 + open * 1.05);
  };
  const v = { x: 0, y: 0, z: 0 };
  return basic(group, mat, {
    beads: fill(
      [
        {
          n: cube * FRAMES,
          put: (i, o, t) => {
            const k = Math.floor(i / cube);
            const [x, y, z, a] = at(k);
            shape(i % cube, k / (FRAMES - 1), v);
            const head = ((t * 0.34) % (FRAMES + 1.4)) - 0.7;
            const lit = smooth(0.75, 0, Math.abs(head - k));
            o.x = x + v.x * Math.cos(a) + v.z * Math.sin(a);
            o.y = y + v.y;
            o.z = z - v.x * Math.sin(a) + v.z * Math.cos(a);
            o.r = s * 0.485;
            o.l = 0.66 + lit * 0.4;
            o.a = lit * 0.55;
          },
        },
        {
          n: 1,
          put: (_i, o, t) => {
            const head = Math.max(0, Math.min(FRAMES - 1, ((t * 0.34) % (FRAMES + 1.4)) - 0.7));
            const k = Math.min(FRAMES - 2, Math.floor(head));
            const p = at(k);
            const q = at(k + 1);
            const f = head - k;
            o.x = p[0] + (q[0] - p[0]) * f;
            o.y = p[1] - FH / 2 - 0.62;
            o.z = p[2] + (q[2] - p[2]) * f + 0.02;
            o.r = 0.1;
            o.a = 1;
            o.g = 0.5;
          },
        },
      ],
      n,
    ),
  });
};
