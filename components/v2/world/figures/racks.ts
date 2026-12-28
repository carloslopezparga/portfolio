import { BoxGeometry, Group } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { basic, fill } from "../kit";
import { Parts, steel } from "../solid";
import type { Make } from "../types";
import { HEX, lerp, rng, smooth } from "../util";

const N = 5;
const PITCH = 1.42;
const FLOOR = -2.45;
const TALL = 3.5;
const ROW = 1.95;

/** CoolEvolve: dos filas de servidores. El aire frío sube por el pasillo, encendido; los cruza, se calienta y se va por arriba. */
export const racks: Make = (n, low) => {
  const r = rng(52);
  const parts = new Parts();
  parts.add(new RoundedBoxGeometry(N * PITCH + 1.3, 0.18, 6.4, 3, 0.05).translate(0, FLOOR - 0.12, 0), { c: HEX.graphite, rough: 0.42, metal: 0.9 });
  for (const side of [-1, 1])
    for (let k = 0; k < N; k++) {
      const x = (k - (N - 1) / 2) * PITCH;
      const z = side * ROW;
      parts.add(new RoundedBoxGeometry(1.16, TALL, 1.15, 3, 0.045).translate(x, FLOOR + TALL / 2, z), { c: HEX.graphite, rough: 0.34, metal: 0.92 });
      const f = z - side * 0.585;
      const slots = low ? 9 : 15;
      for (let j = 0; j < slots; j++) {
        const y = FLOOR + 0.24 + (j / (slots - 1)) * (TALL - 0.48);
        parts.add(new BoxGeometry(0.98, 0.085, 0.03).translate(x, y, f), { rough: 0.24, c: HEX.steel });
        if (r() > 0.45) parts.add(new BoxGeometry(0.05, 0.03, 0.02).translate(x + 0.4, y, f - side * 0.02), { glow: 1 });
      }
      // el lado de fuera también tiene sus bandejas: es el que se ve en la fila de delante
      for (let j = 0; j < slots; j++) parts.add(new BoxGeometry(0.98, 0.05, 0.03).translate(x, FLOOR + 0.24 + (j / (slots - 1)) * (TALL - 0.48), z + side * 0.585), { rough: 0.3, c: HEX.steelDark });
    }
  const mat = steel();
  mat.u.uWipe.value.set(-4.4, 4.4);
  mat.u.uGlow.value = 0.9;
  const group = new Group();
  group.add(parts.mesh(mat));
  const L = low ? 60 : 130;
  const D = low ? 46 : 70;
  const line = Array.from({ length: L }, () => ({ side: r() > 0.5 ? 1 : -1, x: (r() - 0.5) * (N * PITCH - 0.3), h: 0.25 + r() * 0.72, z: (r() - 0.5) * 1.5, s: r(), v: 0.05 + r() * 0.035, w: r() }));
  return basic(group, mat, {
    beads: fill(
      [
        {
          n: L * D,
          put: (i, o, t) => {
            const q = line[i % L];
            const u = (Math.floor(i / L) / D + q.s + t * q.v) % 1;
            // sube por el pasillo · cruza el armario · sale por detrás y se va hacia arriba
            const y1 = FLOOR + q.h * TALL;
            const up = smooth(0, 0.34, u);
            const cross = smooth(0.26, 0.62, u);
            const out = smooth(0.46, 1, u);
            o.x = q.x + Math.sin(u * 7 + q.w * 6) * 0.07;
            o.y = lerp(FLOOR + 0.02, y1, up) + out * out * 2.6;
            o.z = lerp(q.z, q.side * (ROW + 0.72), cross) + q.side * Math.sin(out * 1.57) * 0.75;
            const cold = 1 - smooth(0.35, 0.62, cross);
            const inside = smooth(0.34, 0.4, cross) * smooth(0.78, 0.7, cross);
            o.r = (low ? 0.052 : 0.04) * smooth(0, 0.04, u) * smooth(0.9, 0.55, u) * (1 - inside) * (0.55 + 0.45 * cold);
            o.a = cold;
            o.g = cold * 0.22;
            o.l = 0.45;
          },
        },
      ],
      n,
    ),
  });
};
