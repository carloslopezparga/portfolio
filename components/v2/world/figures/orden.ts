import { Group } from "three";
import { basic, fill, TAU } from "../kit";
import { Parts, steel } from "../solid";
import type { Make } from "../types";
import { HEX, lerp, rng, smooth } from "../util";

/** Figura de reserva, para un proyecto nuevo que aún no tiene la suya: del desorden a un cubo exacto. */
export const orden: Make = (n, low) => {
  const r = rng(101);
  const m = low ? 13 : 19;
  const s = 3.9 / m;
  const cube = m ** 3;
  const from = Array.from({ length: cube }, () => {
    const a = r() * TAU;
    const b = Math.acos(r() * 2 - 1);
    const q = 3.3 * Math.cbrt(r());
    return [Math.sin(b) * Math.cos(a) * q - 1.2, Math.cos(b) * q * 0.86, Math.sin(b) * Math.sin(a) * q * 0.8, r()];
  });
  const parts = new Parts();
  const h = 2.12;
  const c = 1.0;
  const e = [-1, 1];
  for (const u of e)
    for (const v of e) {
      const f = { rough: 0.22, c: HEX.steel };
      parts.rod([c - h, u * h, v * h], [c + h, u * h, v * h], 0.028, f, 8);
      parts.rod([c + u * h, -h, v * h], [c + u * h, h, v * h], 0.028, f, 8);
      parts.rod([c + u * h, v * h, -h], [c + u * h, v * h, h], 0.028, f, 8);
    }
  const mat = steel();
  mat.u.uWipe.value.set(-2, 4);
  const group = new Group();
  group.add(parts.mesh(mat));
  return basic(group, mat, {
    beads: fill(
      [
        {
          n: cube,
          put: (i, o, t) => {
            const q = from[i];
            const g = (m - 1) / 2;
            const x = c + ((i % m) - g) * s;
            const y = (Math.floor(i / m) % m) - g;
            const z = Math.floor(i / (m * m)) - g;
            const u = 0.62 + Math.sin(t * 0.21) * 0.3;
            const k = smooth(0, 0.3, u * 1.3 - (1 - (x - c + h) / (2 * h)) * 0.9 - q[3] * 0.12);
            const w = t * 0.15 + q[3] * 6;
            o.x = lerp(q[0] - 1.9 + Math.sin(w) * 0.2, x, k);
            o.y = lerp(q[1] + Math.cos(w) * 0.2, y * s, k);
            o.z = lerp(q[2], z * s, k);
            o.r = lerp(0.045 + q[3] * 0.05, s * 0.46, k);
            o.l = lerp(0.6, 0.92, k);
            o.a = k * (1 - k) * 3.4;
          },
        },
      ],
      n,
    ),
  });
};
