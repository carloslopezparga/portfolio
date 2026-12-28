import { Group, Matrix4, TorusGeometry } from "three";
import { basic, fill, TAU } from "../kit";
import { Parts, steel } from "../solid";
import type { Make } from "../types";
import { HEX, lerp, rng, smooth } from "../util";

const RADII = [3.1, 2.25, 1.5, 0.86, 0.36];
const Y = [2.45, 1.2, -0.05, -1.3, -2.5];

/** Embudo de captación: cinco anillos. En cada uno quedan menos bolas; las que llegan abajo se encienden. */
export const embudo: Make = (n, low) => {
  const r = rng(12);
  const parts = new Parts();
  const flat = new Matrix4().makeRotationX(Math.PI / 2);
  RADII.forEach((R, k) => {
    parts.add(new TorusGeometry(R + 0.12, 0.05, 14, 110).applyMatrix4(flat).translate(0, Y[k] - 0.06, 0), { rough: 0.2, ...(k === 4 ? { glow: 0.5 } : {}) });
    if (k < 4) parts.add(new TorusGeometry(Math.max(0.1, RADII[k + 1] + 0.12), 0.028, 10, 90).applyMatrix4(flat).translate(0, Y[k] - 0.06, 0), { c: HEX.steelDark, rough: 0.3 });
  });
  for (let j = 0; j < 6; j++) {
    const a = (j / 6) * TAU + 0.26;
    for (let k = 0; k < 4; k++) parts.rod([Math.cos(a) * (RADII[k] + 0.12), Y[k] - 0.06, Math.sin(a) * (RADII[k] + 0.12)], [Math.cos(a) * (RADII[k + 1] + 0.12), Y[k + 1] - 0.06, Math.sin(a) * (RADII[k + 1] + 0.12)], 0.02, { rough: 0.22 }, 6);
  }
  const mat = steel();
  mat.u.uWipe.value.set(-4, 4);
  mat.u.uGlow.value = 1;
  const group = new Group();
  group.add(parts.mesh(mat));
  const b = low ? 0.082 : 0.058;
  // cada piso es una corona entre su anillo y el hueco por el que se baja al siguiente
  const share = low ? [900, 420, 150, 34, 7] : [2500, 1150, 420, 96, 16];
  const tier = share.flatMap((m, k) =>
    Array.from({ length: m }, () => {
      const lo = k < 4 ? RADII[k + 1] + 0.2 : 0;
      const hi = RADII[k] - 0.02;
      return { k, a: r() * TAU, q: Math.sqrt(lerp(lo * lo, hi * hi, r())), h: r() * r() * (k < 3 ? 0.5 : 0.28), s: r() };
    }),
  );
  const drops = Array.from({ length: low ? 130 : 420 }, () => ({ k: Math.min(3, Math.floor(r() * r() * 4.4)), a: r() * TAU, s: r(), v: 0.16 + r() * 0.12 }));
  return basic(group, mat, {
    beads: fill(
      [
        {
          n: tier.length,
          put: (i, o, t) => {
            const q = tier[i];
            const a = q.a + t * (0.05 + q.k * 0.035);
            o.x = Math.cos(a) * q.q;
            o.z = Math.sin(a) * q.q;
            o.y = Y[q.k] + b + q.h + Math.sin(t * 0.9 + q.s * 40) * 0.012;
            o.r = b * (0.82 + q.s * 0.3) * (1 + q.k * 0.07);
            o.l = 0.55 + q.k * 0.13;
            if (q.k === 4) {
              o.a = 1;
              o.g = 0.35;
              o.r *= 1.25;
            }
          },
        },
        {
          n: drops.length,
          put: (i, o, t) => {
            const q = drops[i];
            const u = (q.s + t * q.v) % 1;
            // resbala hacia el centro y cae al piso de abajo
            const slide = smooth(0, 0.55, u);
            const fall = smooth(0.42, 1, u);
            const a = q.a + t * (0.05 + q.k * 0.035) + slide * 1.3;
            const R0 = lerp(RADII[q.k] * 0.92, RADII[q.k + 1] * 0.8, slide);
            o.x = Math.cos(a) * R0;
            o.z = Math.sin(a) * R0;
            o.y = lerp(Y[q.k] + 0.34, Y[q.k + 1] + 0.14, fall * fall);
            o.r = b * 1.05 * smooth(0, 0.08, u) * smooth(1, 0.94, u);
            o.a = smooth(0.35, 0.7, u) * 0.9;
            o.l = 0.95;
          },
        },
      ],
      n,
    ),
  });
};
