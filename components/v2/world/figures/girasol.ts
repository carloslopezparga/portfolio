import { Group, Matrix4, TorusGeometry } from "three";
import { basic, fill, TAU } from "../kit";
import { Parts, steel } from "../solid";
import type { Make } from "../types";
import { HEX, lerp, rng, smooth } from "../util";

const GOLD = Math.PI * (3 - Math.sqrt(5));

/** Shortlist: cada bola es una oferta. Se colocan por nota, en espiral: las mejores suben al centro y se encienden. */
export const girasol: Make = (n, low) => {
  const r = rng(64);
  const all = low ? 2900 : 6400;
  const c = 4.05 / Math.sqrt(all);
  const seed = Array.from({ length: all }, () => [r(), r(), r()]);
  const parts = new Parts();
  const flat = new Matrix4().makeRotationX(Math.PI / 2);
  parts.add(new TorusGeometry(4.3, 0.045, 14, 160).applyMatrix4(flat).translate(0, -1.15, 0), { rough: 0.2 });
  parts.add(new TorusGeometry(0.62, 0.028, 12, 72).applyMatrix4(flat).translate(0, 1.32, 0), { rough: 0.2 });
  for (let j = 0; j < 60; j++) {
    const a = (j / 60) * TAU;
    const l = j % 5 ? 0.09 : 0.2;
    parts.rod([Math.cos(a) * 4.42, -1.15, Math.sin(a) * 4.42], [Math.cos(a) * (4.42 + l), -1.15, Math.sin(a) * (4.42 + l)], 0.014, { c: HEX.steelDark, rough: 0.3 }, 5);
  }
  const mat = steel();
  mat.u.uWipe.value.set(-5, 5);
  const group = new Group();
  group.add(parts.mesh(mat));
  const best = low ? 28 : 60;
  return basic(group, mat, {
    beads: fill(
      [
        {
          n: all,
          put: (i, o, t, e) => {
            const s = seed[i];
            const R = c * Math.sqrt(i + 0.5);
            // cada cierto tiempo, una bola sale de la espiral, se lee otra vez y vuelve a su puesto
            const u = (s[0] + t * 0.02) % 1;
            const away = smooth(0.0, 0.03, u) * smooth(0.16, 0.08, u) * (s[1] > 0.86 ? 1 : 0);
            const a = i * GOLD + t * 0.045;
            const up = 3.75 * Math.exp(-R / 1.05) + 0.42 * Math.exp(-((R / 3) ** 2));
            const inn = smooth(0, 1.2, e - s[2] * 1.4);
            o.x = Math.cos(a) * R;
            o.z = Math.sin(a) * R;
            o.y = -1.1 + up + away * (0.6 + s[2] * 1.5) + (1 - inn) * 2;
            o.r = c * lerp(1.0, 0.88, R / 4) * inn;
            o.l = lerp(1.05, 0.5, smooth(0.2, 3.6, R));
            o.a = i < best ? 1 : away * 0.85;
            o.g = i < best ? 0.35 : away * 0.2;
            if (i < best) o.r *= 1.25;
          },
        },
      ],
      n,
    ),
  });
};
