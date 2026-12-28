import { Group } from "three";
import { basic, fill } from "../kit";
import { Parts, steel } from "../solid";
import type { Make } from "../types";
import { HEX, rng, smooth } from "../util";

/** Capas de la red: sitio en x, bolas por lado, separación, copias y separación entre copias. */
const LAYERS = [
  { x: -4.1, m: 26, s: 0.15, c: 1, g: 0 },
  { x: -1.9, m: 13, s: 0.17, c: 4, g: 0.32 },
  { x: 0.35, m: 7, s: 0.185, c: 7, g: 0.26 },
];
const OUT = [2.35, 3.75];

/** Proyectos de IA: una red convolucional. Entra la imagen de una señal, se va resumiendo capa a capa y sale una respuesta. */
export const red: Make = (n, low) => {
  const r = rng(3);
  const sign = (u: number, v: number) => {
    // una señal de tráfico: triángulo con borde y un trazo dentro
    const e = Math.max(-v - 0.62, 0.866 * Math.abs(u) + 0.5 * v - 0.5);
    if (e > 0) return 0;
    if (e > -0.16) return 1;
    return Math.abs(u) < 0.075 && v < 0.12 && v > -0.42 && !(v > -0.3 && v < -0.2) ? 1 : 0.35;
  };
  const list: { x: number; y: number; z: number; r: number; l: number; w: number; hot: number }[] = [];
  LAYERS.forEach((L, k) => {
    const m = low ? Math.max(5, Math.round(L.m * 0.62)) : L.m;
    const s = (L.s * L.m) / m;
    for (let c = 0; c < L.c; c++) {
      const a = r() * 6;
      const b = 1 + r() * 2;
      for (let j = 0; j < m * m; j++) {
        const u = (j % m) - (m - 1) / 2;
        const v = Math.floor(j / m) - (m - 1) / 2;
        const U = u / ((m - 1) / 2);
        const V = v / ((m - 1) / 2);
        const on = k === 0 ? sign(U * 1.12, V * 1.05) : Math.max(0, sign(U * 1.12, V * 1.05) * (0.4 + 0.6 * Math.abs(Math.sin(U * b * 2 + a) * Math.cos(V * b * 2 - a))));
        list.push({ x: L.x + (c - (L.c - 1) / 2) * L.g, y: v * s, z: -u * s, r: s * 0.44, l: 0.16 + on * 0.9, w: k, hot: k ? on * 0.7 : 0 });
      }
    }
  });
  const dense = low ? 9 : 16;
  const col = Array.from({ length: dense }, (_, i) => [OUT[0], ((i - (dense - 1) / 2) * 5.6) / dense, 0]);
  const last = Array.from({ length: 6 }, (_, i) => [OUT[1], (i - 2.5) * 0.72, 0]);
  const parts = new Parts();
  const WIN = 3;
  for (const [i, a] of col.entries())
    for (const [j, b] of last.entries()) if ((i + j) % (low ? 3 : 2) === 0 || j === WIN) parts.rod(a, b, j === WIN ? 0.014 : 0.008, { c: j === WIN ? HEX.steel : HEX.steelDark, rough: 0.28, ...(j === WIN ? { seed: i / dense } : {}) }, 5);
  // marcos de cada capa
  LAYERS.forEach((L) => {
    const h = (L.m * L.s) / 2 + 0.12;
    const x = L.x - ((L.c - 1) / 2) * L.g;
    const e = [[-h, -h], [h, -h], [h, h], [-h, h]];
    e.forEach((p, i) => parts.rod([x, p[1], p[0]], [x, e[(i + 1) % 4][1], e[(i + 1) % 4][0]], 0.022, { rough: 0.2 }, 8));
  });
  const mat = steel();
  mat.u.uWipe.value.set(-4.6, 4.6);
  const group = new Group();
  group.add(parts.mesh(mat));
  const pulse = (t: number, k: number) => {
    const u = (t * 0.2) % 1;
    return smooth(0.16, 0, Math.abs(u - (0.08 + k * 0.2)));
  };
  return basic(group, mat, {
    beads: fill(
      [
        {
          n: list.length,
          put: (i, o, t) => {
            const q = list[i];
            const on = pulse(t, q.w);
            o.x = q.x;
            o.y = q.y;
            o.z = q.z;
            o.r = q.r * (0.86 + q.l * 0.14);
            o.l = q.l;
            o.a = Math.min(1, q.hot * (0.3 + on * 1.1));
            o.g = q.hot * on * 0.35;
          },
        },
        {
          n: dense,
          put: (i, o, t) => {
            [o.x, o.y, o.z] = col[i];
            o.r = low ? 0.15 : 0.115;
            const on = pulse(t, 3) * (0.3 + ((i * 7) % 10) / 14);
            o.a = on;
            o.g = on * 0.3;
          },
        },
        {
          n: last.length,
          put: (i, o, t) => {
            [o.x, o.y, o.z] = last[i];
            const w = i === WIN;
            o.r = w ? 0.25 : 0.17;
            o.a = w ? 1 : 0;
            o.g = w ? 0.25 + pulse(t, 4) * 0.5 : 0;
            o.l = 0.85;
          },
        },
      ],
      n,
    ),
  });
};
