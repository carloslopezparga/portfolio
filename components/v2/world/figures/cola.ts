import { Group, Matrix4, TorusGeometry } from "three";
import { basic, fill } from "../kit";
import { Parts, steel } from "../solid";
import type { Make } from "../types";
import { clamp01, HEX, lerp, rng, smooth } from "../util";

/** Lo que mide la cola, de la última pieza al arco, y cuántas caben. */
const LONG = 10.4;
const SLOTS = 6;
const STEP = LONG / SLOTS;
/** Segundos que tarda cada una en avanzar un puesto. */
const BEAT = 4.2;

/** La cola de obra: bloques a medio completar que esperan delante de un arco. Los que llevan demasiado se encienden; el que está entero, pasa. */
export const cola: Make = (n, low) => {
  const r = rng(77);
  const parts = new Parts();
  const fine = { c: HEX.steelDark, rough: 0.32 };
  for (const z of [-0.66, 0.66]) parts.rod([-LONG / 2 - 1.2, -1.02, z], [LONG / 2 + 3.6, -1.02, z], 0.03, { rough: 0.22 }, 8);
  for (let x = -LONG / 2 - 1; x < LONG / 2 + 3.2; x += 0.62) parts.rod([x, -1.02, -0.66], [x, -1.02, 0.66], 0.018, fine, 6);
  // el arco por el que se entra en obra
  const gate = LONG / 2 + 0.55;
  parts.add(new TorusGeometry(1.78, 0.085, 18, 120).applyMatrix4(new Matrix4().makeRotationY(Math.PI / 2)).translate(gate, -0.12, 0), { rough: 0.18 });
  parts.add(new TorusGeometry(1.58, 0.03, 12, 100).applyMatrix4(new Matrix4().makeRotationY(Math.PI / 2)).translate(gate, -0.12, 0), { glow: 0.55, rough: 0.2 });
  const mat = steel();
  mat.u.uWipe.value.set(-LONG / 2 - 2, LONG / 2 + 3);
  mat.u.uGlow.value = 1;
  const group = new Group();
  group.add(parts.mesh(mat));

  const side = low ? 6 : 8;
  const s = 1.36 / side;
  const size = side ** 3;
  const all = Math.min(SLOTS + 2, Math.floor(n / size));
  /** qué parte de cada bloque está ya, cuando se pone a la cola */
  const start = Array.from({ length: 24 }, () => 0.28 + r() * 0.42);
  const seed = Array.from({ length: size }, () => r());
  return basic(group, mat, {
    beads: fill(
      [
        {
          n: all * size,
          put: (i, o, t) => {
            const b = Math.floor(i / size);
            const j = i % size;
            const T = t / BEAT;
            // el puesto de cada bloque: 0 es el último de la cola; al pasar el arco vuelve a empezar, ya como otro
            const run = b + T;
            const turn = Math.floor(run / all);
            const k = run - turn * all;
            const slot = Math.floor(k);
            // avanzan todos a la vez, con una parada en cada puesto
            const at = slot + smooth(0.62, 1, k - slot);
            const ix = j % side;
            const iy = Math.floor(j / side) % side;
            const iz = Math.floor(j / side / side);
            const h = (side - 1) / 2;
            // se va llenando mientras espera, y al llegar al arco está entero
            const part = lerp(start[(b + turn * 7) % 24], 1, smooth(1.5, SLOTS - 0.7, k));
            const here = smooth(part, part - 0.06, (iy + seed[j] * 0.8) / side);
            o.x = -LONG / 2 + (at + 0.1) * STEP + (ix - h) * s;
            o.y = -0.98 + (iy + 0.5) * s;
            o.z = (iz - h) * s;
            const life = smooth(0, 0.5, k) * smooth(all, all - 0.5, k);
            // lo que falta es un hueco en polvo
            o.r = lerp(0.012, s * 0.49, here) * life;
            o.l = lerp(0.5, 0.92, clamp01(k / SLOTS));
            // de cada tres, uno lleva demasiado tiempo
            if ((b + turn * 5) % 3 === 0 && k > 1.2 && k < SLOTS - 0.3) {
              const on = smooth(1.2, 2, k) * smooth(SLOTS - 0.3, SLOTS - 1, k);
              o.a = on;
              o.g = on * 0.26;
            }
          },
        },
      ],
      n,
    ),
  });
};
