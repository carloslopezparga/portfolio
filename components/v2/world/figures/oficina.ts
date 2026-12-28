import { BoxGeometry, Group } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { basic, fill, TAU } from "../kit";
import { Parts, steel } from "../solid";
import type { Make } from "../types";
import { HEX, rng, smooth } from "../util";

const FLOOR = -1.35;
const WIDE = 9.2;
const DEEP = 6.6;

/** Oficina 3D: la maqueta. Una mesa por proyecto; sobre cada una, el agente que trabaja en él. El que espera, se enciende. */
export const oficina: Make = (n, low) => {
  const r = rng(77);
  const parts = new Parts();
  parts.add(new RoundedBoxGeometry(WIDE, 0.22, DEEP, 3, 0.06).translate(0, FLOOR - 0.13, 0), { c: HEX.graphite, rough: 0.46, metal: 0.88 });
  // tabiques bajos que separan las tres zonas
  parts.add(new RoundedBoxGeometry(WIDE, 0.95, 0.09, 2, 0.02).translate(0, FLOOR + 0.46, -DEEP / 2 + 0.05), { c: HEX.steelDark, rough: 0.32 });
  parts.add(new RoundedBoxGeometry(0.09, 0.95, DEEP, 2, 0.02).translate(WIDE / 2 - 0.05, FLOOR + 0.46, 0), { c: HEX.steelDark, rough: 0.32 });
  for (const x of [-WIDE / 6, WIDE / 6]) parts.add(new RoundedBoxGeometry(0.07, 0.6, DEEP * 0.56, 2, 0.02).translate(x, FLOOR + 0.29, -DEEP * 0.2), { c: HEX.steelDark, rough: 0.3 });
  const desks: { x: number; z: number; s: number }[] = [];
  for (let a = 0; a < 3; a++)
    for (let b = 0; b < 2; b++)
      for (let c = 0; c < 2; c++) desks.push({ x: -WIDE / 3 + (a * WIDE) / 3 + (c - 0.5) * 1.42, z: -1.95 + b * 2.35, s: r() });
  for (const d of desks) {
    const y = FLOOR + 0.62;
    parts.add(new RoundedBoxGeometry(1.14, 0.07, 0.66, 3, 0.02).translate(d.x, y, d.z), { rough: 0.24 });
    for (const [u, v] of [[-0.5, -0.27], [0.5, -0.27], [-0.5, 0.27], [0.5, 0.27]]) parts.rod([d.x + u, FLOOR, d.z + v], [d.x + u, y, d.z + v], 0.022, { c: HEX.steelDark, rough: 0.3 }, 6);
    parts.add(new RoundedBoxGeometry(0.6, 0.36, 0.035, 3, 0.012).translate(d.x, y + 0.29, d.z - 0.2), { c: HEX.graphite, rough: 0.3, metal: 0.92 });
    parts.add(new BoxGeometry(0.52, 0.28, 0.008).translate(d.x, y + 0.29, d.z - 0.178), { c: "#22384c", rough: 0.35, metal: 0.5, glow: 0.16 });
    parts.rod([d.x, y, d.z - 0.21], [d.x, y + 0.13, d.z - 0.21], 0.025, { rough: 0.24 }, 6);
  }
  const mat = steel();
  mat.u.uWipe.value.set(-5, 5);
  mat.u.uGlow.value = 1;
  const group = new Group();
  group.add(parts.mesh(mat));
  // quién espera una respuesta: uno cada vez, y va cambiando
  const wait = (t: number) => Math.floor(t / 7) * 5 % desks.length;
  const body = low ? 26 : 70;
  const px = low ? 44 : 84;
  const pz = Math.round((px * DEEP) / WIDE);
  return basic(group, mat, {
    beads: fill(
      [
        {
          // cada agente: cuerpo y cabeza, hechos de bolas
          n: desks.length * body,
          put: (i, o, t) => {
            const k = Math.floor(i / body);
            const j = i % body;
            const d = desks[k];
            const up = k === wait(t) ? 1 : 0;
            const y = 1 - ((j + 0.5) / body) * 2;
            const a = j * 2.399963;
            const q = Math.sqrt(1 - y * y);
            const head = j < body * 0.3;
            const v = head ? 1 - ((j + 0.5) / (body * 0.3)) * 2 : 1 - ((j - body * 0.3 + 0.5) / (body * 0.7)) * 2;
            const w = Math.sqrt(1 - v * v);
            const work = Math.sin(t * (2.2 + d.s * 2) + d.s * 20) * 0.012;
            const R = head ? 0.125 : 0.18;
            o.x = d.x + Math.cos(a) * w * R;
            o.z = d.z + 0.52 + Math.sin(a) * w * R;
            o.y = FLOOR + (head ? 0.98 : 0.6) + v * (head ? 0.125 : 0.27) + (up ? Math.abs(Math.sin(t * 2.4)) * 0.09 : work);
            o.r = low ? 0.058 : 0.037;
            o.l = 1;
            o.a = up;
            o.g = up * 0.3;
            void y;
            void q;
          },
        },
        {
          n: desks.length,
          put: (i, o, t) => {
            // la baliza: solo encima de quien espera
            const d = desks[i];
            const up = i === wait(t) ? 1 : 0;
            o.x = d.x;
            o.z = d.z + 0.52;
            o.y = FLOOR + 1.62 + Math.sin(t * 2) * 0.03;
            o.r = up ? 0.1 : 0.0001;
            o.a = 1;
            o.g = 0.6;
          },
        },
        {
          n: px * pz,
          put: (i, o) => {
            o.x = ((i % px) / (px - 1) - 0.5) * (WIDE - 0.4);
            o.z = (Math.floor(i / px) / (pz - 1) - 0.5) * (DEEP - 0.4);
            o.y = FLOOR;
            o.r = 0.014;
            o.l = 0.5;
          },
        },
        {
          n: low ? 60 : 150,
          put: (i, o, t) => {
            // los avisos van de cada mesa al centro, por el suelo
            const d = desks[i % desks.length];
            const u = (i * 0.137 + t * (0.1 + d.s * 0.05)) % 1;
            const bend = Math.sin(u * Math.PI) * 0.4;
            o.x = d.x * (1 - u) + Math.cos(d.s * TAU) * bend * 0.4;
            o.z = (d.z + 0.5) * (1 - u) + 2.75 * u;
            o.y = FLOOR + 0.05;
            o.r = 0.034 * smooth(0, 0.1, u) * smooth(1, 0.9, u);
            o.a = 0.8;
          },
        },
      ],
      n,
    ),
  });
};
