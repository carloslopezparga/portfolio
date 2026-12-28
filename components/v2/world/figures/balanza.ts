import { CylinderGeometry, Group, LatheGeometry, Mesh, SphereGeometry, Vector2 } from "three";
import { basic, disc, fill, TAU } from "../kit";
import { Parts, steel } from "../solid";
import type { Make } from "../types";
import { HEX, smooth } from "../util";

const ARM = 2.75;
const PIVOT = 2.15;
const DROP = 2.75;

/** Ingresos según contrato: una balanza. Entran las últimas bolas, se equilibra, y se queda a nivel. */
export const balanza: Make = (n, low) => {
  const mat = steel();
  mat.u.uWipe.value.set(-4.4, 4.4);
  const still = new Parts();
  still.add(new CylinderGeometry(1.35, 1.5, 0.2, 72).translate(0, -3.05, 0), { c: HEX.graphite, rough: 0.4, metal: 0.92 });
  still.add(new CylinderGeometry(0.8, 0.95, 0.14, 64).translate(0, -2.88, 0), { rough: 0.24 });
  still.add(new CylinderGeometry(0.085, 0.16, 4.95, 32).translate(0, -0.36, 0), { rough: 0.22 });
  for (const y of [-2.72, -0.6, 1.5]) still.add(new CylinderGeometry(0.2, 0.2, 0.1, 32).translate(0, y, 0), { rough: 0.2 });
  still.add(new SphereGeometry(0.19, 32, 24).translate(0, PIVOT, 0), { rough: 0.16 });
  const beam = new Parts();
  beam.rod([-ARM, 0, 0], [ARM, 0, 0], 0.062, { rough: 0.2 }, 16);
  for (const x of [-ARM, ARM]) beam.add(new SphereGeometry(0.12, 24, 16).translate(x, 0, 0), { rough: 0.16 });
  beam.rod([0, 0, 0.14], [0, -1.3, 0.14], 0.022, { rough: 0.2 }, 8);
  const pan = () => {
    const p = new Parts();
    const prof = [new Vector2(0.001, 0), new Vector2(0.8, 0.02), new Vector2(1.18, 0.1), new Vector2(1.38, 0.26), new Vector2(1.42, 0.26), new Vector2(1.22, 0.06), new Vector2(0.82, -0.05), new Vector2(0.001, -0.07)];
    p.add(new LatheGeometry(prof, 72).translate(0, -DROP, 0), { rough: 0.24 });
    for (let j = 0; j < 3; j++) {
      const a = (j / 3) * TAU + 0.6;
      p.rod([0, 0, 0], [Math.cos(a) * 1.39, -DROP + 0.26, Math.sin(a) * 1.39], 0.014, { rough: 0.24 }, 6);
    }
    return p.mesh(mat);
  };
  const group = new Group();
  const arm: Mesh = beam.mesh(mat);
  arm.position.y = PIVOT;
  const pans = [pan(), pan()];
  group.add(still.mesh(mat), arm, ...pans);

  const step = low ? 0.2 : 0.142;
  const heap: [number, number, number][] = [];
  for (let l = 0; l < (low ? 6 : 9); l++) for (const [x, z] of disc(1.02 - l * (low ? 0.155 : 0.108), step)) heap.push([x + (l % 2) * step * 0.5, l * step * 0.8 + step * 0.55, z + (l % 3) * step * 0.29]);
  const late = low ? 10 : 26;
  /** Inclinación: el lado derecho pesa menos hasta que llegan las que faltaban. */
  const tilt = (t: number, e: number) => {
    const s = e - 2.6;
    const off = 0.17 * (s < 0 ? 1 - Math.exp(-e * 1.6) : Math.exp(-s * 0.85) * Math.cos(s * 2.4));
    return off + Math.sin(t * 0.5) * 0.006;
  };
  let now = 0;
  return basic(group, mat, {
    solids: (t, e) => {
      now = tilt(t, e);
      arm.rotation.z = now;
      pans.forEach((p, i) => {
        const s = i ? 1 : -1;
        p.position.set(s * ARM * Math.cos(now), PIVOT + s * ARM * Math.sin(now), 0);
      });
    },
    beads: fill(
      [
        {
          n: heap.length * 2,
          put: (i, o, t, e) => {
            const side = i < heap.length ? -1 : 1;
            const j = i % heap.length;
            const q = heap[j];
            const a = tilt(t, e);
            o.x = side * ARM * Math.cos(a) + q[0];
            o.y = PIVOT + side * ARM * Math.sin(a) - DROP + q[1];
            o.z = q[2];
            o.r = step * 0.49;
            o.l = 0.92;
            if (side > 0 && j >= heap.length - late) {
              const k = j - heap.length + late;
              const fall = smooth(0, 1, (e - 1.9 - k * 0.05) / 0.75);
              o.y += (1 - fall * fall) * 3.4;
              o.a = 1;
              o.g = 0.3;
            }
          },
        },
      ],
      n,
    ),
  });
};
