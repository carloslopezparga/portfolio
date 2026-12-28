import { Group } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { basic, fill, lines, TAU } from "../kit";
import { Parts, steel } from "../solid";
import type { Make } from "../types";
import { HEX, rng, smooth } from "../util";

const W = 5.5;
const H = 3.7;
const GAP = 2.15;

/** Esta web: una página despiezada. Delante el texto, en medio la interfaz y detrás el 3D. */
export const capas: Make = (n, low) => {
  const r = rng(15);
  const parts = new Parts();
  const z = (k: number) => (1 - k) * GAP;
  for (let k = 0; k < 3; k++) {
    const e = [[-W / 2, -H / 2], [W / 2, -H / 2], [W / 2, H / 2], [-W / 2, H / 2]];
    e.forEach((p, i) => {
      const q = e[(i + 1) % 4];
      parts.rod([p[0], p[1], z(k)], [q[0], q[1], z(k)], 0.03, { rough: 0.2 }, 10);
      parts.ball(0.052, p[0], p[1], z(k), { rough: 0.2 }, 14);
      if (k < 2) parts.rod([p[0], p[1], z(k)], [p[0], p[1], z(k + 1)], 0.01, { c: HEX.steelDark, rough: 0.3, seed: i / 4 }, 5);
    });
  }
  // la interfaz: cabecera, botones y la fila de cifras
  const slab = (x: number, y: number, w: number, h: number, f = {}) => parts.add(new RoundedBoxGeometry(w, h, 0.07, 3, 0.02).translate(x, y, z(1)), { rough: 0.3, ...f });
  slab(0, H / 2 - 0.24, W - 0.3, 0.2, { c: HEX.graphite, rough: 0.4 });
  slab(1.05, 0.62, 0.95, 0.27);
  slab(2.12, 0.62, 0.86, 0.27, { c: HEX.graphite, rough: 0.4 });
  for (let i = 0; i < 4; i++) slab(-W / 2 + 0.78 + i * 1.32, -H / 2 + 0.4, 1.2, 0.5, { c: HEX.graphite, rough: 0.4 });
  const mat = steel();
  mat.u.uWipe.value.set(-3.4, 3.4);
  const group = new Group();
  group.add(parts.mesh(mat));
  const step = low ? 0.13 : 0.088;
  // el titular va con bolas gordas; el texto, con finas
  const big = low ? 0.16 : 0.112;
  const head: [number, number][] = [];
  [2.5, 2.9, 1.9].forEach((len, j) => {
    for (let a = 0; a < 2; a++) for (let x = 0; x < len; x += big) if ((Math.floor(x / big) + j * 3) % 8 !== 7) head.push([-W / 2 + 0.35 + x, H / 2 - 0.72 - j * 0.4 - a * big]);
  });
  const text = lines(1.95, 0.62, step, step * 1.75, r, 0).map((q) => [q.x + 1.55, q.y + 1.16]);
  const small = [0, 1, 2, 3].flatMap((i) => lines(0.98, 0.34, step, step * 1.6, r, 0).map((q) => [q.x - W / 2 + 0.78 + i * 1.32, q.y - H / 2 + 0.4]));
  const S = low ? 900 : 3400;
  return basic(group, mat, {
    beads: fill(
      [
        {
          n: head.length,
          put: (i, o) => {
            [o.x, o.y] = head[i];
            o.z = z(0);
            o.r = big * 0.46;
            o.l = 1.1;
          },
        },
        {
          n: text.length + small.length,
          put: (i, o) => {
            const q = i < text.length ? text[i] : small[i - text.length];
            o.x = q[0];
            o.y = q[1];
            o.z = z(0);
            o.r = step * 0.42;
            o.l = 0.75;
          },
        },
        {
          n: S,
          put: (i, o, t) => {
            // una esfera que gira detrás, con una vena encendida
            const y = 1 - ((i + 0.5) / S) * 2;
            const a = i * 2.399963 + t * 0.14;
            const q = Math.sqrt(1 - y * y);
            const R = 1.42;
            o.x = Math.cos(a) * q * R + 0.55;
            o.y = y * R - 0.18;
            o.z = z(2) + Math.sin(a) * q * R * 0.94;
            o.r = low ? 0.052 : 0.031;
            const band = Math.abs(y - Math.sin(a * 1.0 - t * 0.14 + t * 0.3) * 0.45);
            o.a = smooth(0.11, 0.04, band);
            o.g = o.a * 0.2;
            o.l = 0.85;
          },
        },
        {
          n: low ? 40 : 90,
          put: (i, o, t) => {
            // datos que van de una capa a otra
            const m = low ? 40 : 90;
            const u = (i / m + t * 0.045) % 1;
            const k = i % 4;
            o.x = (k % 2 ? 1 : -1) * (W / 2) * (k < 2 ? 1 : 0.999);
            o.y = (k < 2 ? 1 : -1) * (H / 2);
            o.z = z(0) - u * GAP * 2;
            o.r = 0.028;
            o.a = 1;
            o.g = 0.3;
            void TAU;
          },
        },
      ],
      n,
    ),
  });
};
