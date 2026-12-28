import { Group } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { basic, fill } from "../kit";
import { Parts, steel } from "../solid";
import type { Make } from "../types";
import { HEX, smooth } from "../util";

/** Alturas de los dos libros. Solo una no coincide: la séptima. */
const A = [1.35, 1.9, 1.65, 2.45, 2.2, 3.05, 3.7, 3.25, 4.5];
const ODD = 6;
const B = A.map((h, i) => (i === ODD ? 2.35 : h));
const BASE = -2.3;

/** Cuadro de ingresos: dos filas de barras que deberían ser iguales. La que no cuadra enseña cuánto le falta. */
export const series: Make = (n, low) => {
  const side = low ? 3 : 4;
  const s = low ? 0.225 : 0.165;
  const gap = 0.98;
  const x0 = -((A.length - 1) / 2) * gap;
  const list: { x: number; y: number; z: number; k: number; miss: boolean; h: number }[] = [];
  for (const [row, set] of [B, A].entries())
    set.forEach((h, k) => {
      const all = Math.round(A[k] / s);
      const own = Math.round(h / s);
      for (let y = 0; y < all; y++)
        for (let j = 0; j < side * side; j++) {
          const m = (side - 1) / 2;
          list.push({ x: x0 + k * gap + ((j % side) - m) * s, y: BASE + (y + 0.5) * s, z: (row ? -0.95 : 0.95) + (Math.floor(j / side) - m) * s, k, miss: y >= own, h: y / all });
        }
    });
  const parts = new Parts();
  parts.add(new RoundedBoxGeometry(A.length * gap + 0.7, 0.18, 3.5, 4, 0.05).translate(0, BASE - 0.12, 0), { c: HEX.graphite, rough: 0.42, metal: 0.9 });
  const mat = steel();
  const group = new Group();
  group.add(parts.mesh(mat));
  return basic(group, mat, {
    beads: fill(
      [
        {
          n: list.length,
          put: (i, o, t, e) => {
            const q = list[i];
            const grow = smooth(0, 0.35, e * 0.55 - q.k * 0.07 - q.h * 0.4);
            o.x = q.x;
            o.y = q.y + (1 - grow) * 0.5;
            o.z = q.z;
            o.r = s * 0.49 * grow;
            o.l = q.z > 0 ? 0.98 : 0.68;
            if (q.miss) {
              // lo que falta: solo el hueco, encendido y respirando
              const on = 0.72 + 0.28 * Math.sin(t * 1.6 - q.y * 1.4);
              o.r = s * 0.27 * grow * on;
              o.a = 1;
              o.g = 0.4;
            }
          },
        },
      ],
      n,
    ),
  });
};
