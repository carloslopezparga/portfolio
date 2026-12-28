import { Group } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { basic, fill, lines, TAU } from "../kit";
import { Parts, steel } from "../solid";
import type { Make } from "../types";
import { HEX, lerp, rng, smooth } from "../util";

const W = 4.1;
const H = 5.5;
/** segundos que tarda en escribirse una página y lo que dura entera */
const WRITE = 9;
const CYCLE = 14;

/** Informe semanal: notas sueltas que se van colocando, renglón a renglón, en una página. Detrás, las de las semanas anteriores. */
export const hojas: Make = (n, low) => {
  const r = rng(7);
  const pages = low ? 3 : 5;
  const step = low ? 0.15 : 0.104;
  const gap = low ? 0.33 : 0.235;
  const at = (k: number) => [1.1 + k * 0.42, 0.02 + k * 0.1, 1.1 - k * 0.92] as const;
  const parts = new Parts();
  for (let k = 0; k < pages; k++) {
    const [x, y, z] = at(k);
    parts.add(new RoundedBoxGeometry(W + 0.5, H + 0.5, 0.05, 3, 0.02).translate(x, y, z - 0.07), { c: HEX.graphite, rough: 0.5, metal: 0.85 });
  }
  const text = Array.from({ length: pages }, () => lines(W, H, step, gap, r, 1));
  const front = text[0];
  const cloud = front.map(() => {
    const a = r() * TAU;
    const b = Math.acos(r() * 2 - 1);
    const q = 0.35 + 0.65 * Math.cbrt(r());
    return [-3.5 + Math.sin(b) * Math.cos(a) * 1.5 * q, -0.5 + Math.cos(b) * 2.5 * q, 1.5 + Math.sin(b) * Math.sin(a) * 1.7 * q, r()];
  });
  const loose = Array.from({ length: low ? 260 : 900 }, () => [-3.9 + (r() + r() - 1) * 1.7, (r() + r() + r() - 1.5) * 2.1, 1.2 + (r() + r() - 1) * 2, r()]);
  const mat = steel();
  mat.u.uWipe.value.set(-2, 6);
  const group = new Group();
  group.add(parts.mesh(mat));
  const rest = text.slice(1).flatMap((l, k) => l.map((q) => ({ ...q, k: k + 1 })));
  const size = step * 0.44;
  return basic(group, mat, {
    beads: fill(
      [
        {
          n: front.length,
          put: (i, o, t) => {
            const q = front[i];
            const c = cloud[i];
            const [px, py, pz] = at(0);
            const now = ((t % CYCLE) / WRITE) * 1.16;
            // por orden de lectura, cada bola con su propio retraso
            const k = smooth(0, 0.15, now - (i / front.length) * 0.96 - c[3] * 0.05);
            const lift = Math.sin(Math.PI * k);
            const s = t * 0.16 + c[3] * 6;
            o.x = lerp(c[0] + Math.sin(s) * 0.16, q.x + px, k);
            o.y = lerp(c[1] + Math.cos(s * 1.3) * 0.18, q.y + py, k) + lift * 0.5;
            o.z = lerp(c[2], pz, k) + lift * 0.9;
            o.r = lerp(0.05 + c[3] * 0.045, q.head ? size * 1.2 : size, k);
            o.l = lerp(0.62, q.head ? 1.15 : 0.95, k);
            o.a = Math.max(q.head ? k : 0, lift * 0.9);
            o.g = lift * 0.3;
          },
        },
        {
          n: rest.length,
          put: (i, o) => {
            const q = rest[i];
            const [px, py, pz] = at(q.k);
            o.x = q.x + px;
            o.y = q.y + py;
            o.z = pz;
            o.r = size;
            o.l = 0.62 - q.k * 0.09;
          },
        },
        {
          n: loose.length,
          put: (i, o, t) => {
            const c = loose[i];
            const s = t * 0.2 + c[3] * 6;
            o.x = c[0] + Math.sin(s) * 0.2;
            o.y = c[1] + Math.cos(s * 1.2) * 0.2;
            o.z = c[2];
            o.r = 0.028 + c[3] * c[3] * 0.075;
            o.l = 0.45 + c[3] * 0.3;
          },
        },
      ],
      n,
    ),
  });
};
