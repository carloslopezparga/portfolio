import { Group } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { basic, fill, lines } from "../kit";
import { Parts, steel } from "../solid";
import type { Make } from "../types";
import { HEX, lerp, rng, smooth } from "../util";

/** Las partidas: cuánto lleva cada una. Las dos últimas están más abajo en la hoja, y son las que hacen que la suma no dé. */
const ITEMS = [3.6, 1.5, 1.05, 0.8, 0.62, 1.9, 0.44, 0.3];
const LOST = 6;

/** De la hoja a la factura: cada línea de una hoja viaja por su hilo hasta su columna en la tabla, y debajo se suma todo. */
export const traspaso: Make = (n, low) => {
  const r = rng(9);
  const parts = new Parts();
  // la hoja, de pie a la izquierda
  const HX = -3.5;
  const turn = 0.62;
  const cos = Math.cos(turn);
  const sin = Math.sin(turn);
  const onSheet = (u: number, v: number, w = 0) => [HX + u * cos + w * sin, 0.2 + v, -u * sin + w * cos] as const;
  const sheet = new RoundedBoxGeometry(3.1, 5.2, 0.07, 4, 0.03).rotateY(turn).translate(HX, 0.2, 0);
  parts.add(sheet, { c: HEX.graphite, rough: 0.42, metal: 0.9 });
  // la tabla, tumbada a la derecha
  const BASE = -2.3;
  const colX = (k: number) => 0.25 + k * 0.66;
  parts.add(new RoundedBoxGeometry(ITEMS.length * 0.66 + 0.5, 0.16, 1.7, 4, 0.05).translate(colX((ITEMS.length - 1) / 2), BASE - 0.1, 0), { c: HEX.graphite, rough: 0.42, metal: 0.9 });
  const rowY = (k: number) => 1.95 - k * 0.42 - (k >= LOST ? 0.62 : 0);
  // los hilos: del renglón a lo alto de su columna, con caída
  const wire = (k: number, u: number) => {
    const [x0, y0, z0] = onSheet(1.42, rowY(k), 0.05);
    const x1 = colX(k);
    const y1 = BASE + ITEMS[k] + 0.34;
    const x = lerp(x0, x1, u);
    const lift = Math.sin(Math.PI * u) * 0.55;
    return [x, lerp(y0, y1, smooth(0.1, 1, u)) + lift, lerp(z0, 0, u)] as const;
  };
  const seg = low ? 14 : 24;
  ITEMS.forEach((_, k) => {
    for (let j = 0; j < seg; j++) parts.rod(wire(k, j / seg), wire(k, (j + 1) / seg), 0.012, { c: HEX.steelDark, rough: 0.3, ...(k >= LOST ? { glow: 0.5 } : {}) }, 5);
  });
  const mat = steel();
  mat.u.uWipe.value.set(-5.4, 5.6);
  mat.u.uGlow.value = 1;
  const group = new Group();
  group.add(parts.mesh(mat));

  // los renglones: unos cuantos de adorno arriba y uno por partida
  const step = low ? 0.105 : 0.082;
  const text = lines(2.5, 5.2, step, 0.21, r).filter((p) => !p.head);
  const rows = ITEMS.flatMap((_, k) => Array.from({ length: low ? 17 : 24 }, (_, j) => ({ k, u: -1.22 + j * (2.44 / (low ? 16 : 23)) })));
  const side = low ? 4 : 5;
  const s = 0.46 / side;
  const bars = ITEMS.flatMap((h, k) => Array.from({ length: Math.round(h / s) * side * side }, (_, j) => ({ k, y: Math.floor(j / side / side), ix: j % side, iz: Math.floor(j / side) % side, h: Math.round(h / s) })));
  const runs = Array.from({ length: low ? 150 : 420 }, () => ({ k: Math.floor(r() * ITEMS.length), s: r(), v: 0.16 + r() * 0.1, d: r() - 0.5 }));
  return basic(group, mat, {
    beads: fill(
      [
        {
          n: rows.length,
          put: (i, o) => {
            const q = rows[i];
            const [x, y, z] = onSheet(q.u, rowY(q.k), 0.1);
            o.x = x;
            o.y = y;
            o.z = z;
            o.r = low ? 0.05 : 0.042;
            const on = q.k >= LOST ? 1 : 0;
            o.a = on;
            o.g = on * 0.3;
            o.l = 0.95;
          },
        },
        {
          n: Math.min(text.length, low ? 220 : 520),
          put: (i, o) => {
            const q = text[i];
            const [x, y, z] = onSheet(q.x, q.y, -0.09);
            o.x = x;
            o.y = y;
            o.z = z;
            o.r = step * 0.34;
            o.l = 0.4;
          },
        },
        {
          n: bars.length,
          put: (i, o, _t, e) => {
            const q = bars[i];
            const m = (side - 1) / 2;
            const grow = smooth(0, 0.4, e * 0.6 - q.k * 0.08 - (q.y / q.h) * 0.4);
            o.x = colX(q.k) + (q.ix - m) * s;
            o.y = BASE + (q.y + 0.5) * s;
            o.z = (q.iz - m) * s;
            o.r = s * 0.49 * grow;
            o.l = 0.9;
            if (q.k >= LOST) {
              o.a = 1;
              o.g = 0.3;
            }
          },
        },
        {
          n: runs.length,
          put: (i, o, t) => {
            const q = runs[i];
            const u = (q.s + t * q.v) % 1;
            const [x, y, z] = wire(q.k, u);
            o.x = x;
            o.y = y + q.d * 0.05;
            o.z = z + q.d * 0.05;
            o.r = 0.045 * smooth(0, 0.05, u) * smooth(1, 0.95, u);
            o.l = 1;
            if (q.k >= LOST) {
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
