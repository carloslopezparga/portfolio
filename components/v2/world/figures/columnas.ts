import { CylinderGeometry, Group } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { basic, disc, fill, TAU } from "../kit";
import { Parts, steel } from "../solid";
import type { Make } from "../types";
import { HEX, smooth } from "../util";

const TOP = 4.7;
const BASE = -2.55;
/** Cuánto lleva cada proyecto al empezar. */
const START = [1, 0.58, 0.86, 0.34, 1, 0.71, 0.46];

/** Preparación de lanzamientos: cada columna es un proyecto que se va llenando; al llegar al anillo, está listo. */
export const columnas: Make = (n, low) => {
  const step = low ? 0.29 : 0.183;
  const spots = disc(low ? 0.31 : 0.42, step);
  const pitch = step * 0.82;
  const layers = Math.floor(TOP / pitch);
  const cols = START.map((_, k) => {
    const a = (k - 3) * 0.23;
    return [Math.sin(a) * 6.1, BASE, (Math.cos(a) - 1) * 6.1 + 1.2] as const;
  });
  const parts = new Parts();
  const R = low ? 0.5 : 0.54;
  for (const [x, y, z] of cols) {
    parts.add(new CylinderGeometry(R + 0.12, R + 0.16, 0.16, 48).translate(x, y - 0.08, z), { rough: 0.26 });
    for (let j = 0; j < 4; j++) {
      const a = (j / 4) * TAU + 0.5;
      parts.rod([x + Math.cos(a) * R, y, z + Math.sin(a) * R], [x + Math.cos(a) * R, y + TOP + 0.28, z + Math.sin(a) * R], 0.018, { rough: 0.24 }, 6);
    }
  }
  parts.add(new RoundedBoxGeometry(9.4, 0.16, 2.9, 3, 0.05).translate(0, BASE - 0.24, 0.75), { c: HEX.graphite, rough: 0.42, metal: 0.9 });
  const mat = steel();
  const group = new Group();
  group.add(parts.mesh(mat));
  const per = spots.length;
  const ring = low ? 26 : 40;
  /** Nivel de una columna: sube despacio; la que llega se queda llena un rato y vuelve a empezar. */
  const level = (k: number, t: number) => {
    if (START[k] === 1) return 1;
    const u = (START[k] + t * 0.012) % 1.35;
    return u < 1 ? u : u < 1.28 ? 1 : 1 - smooth(1.28, 1.35, u) * 0.92;
  };
  return basic(group, mat, {
    beads: fill(
      [
        {
          n: per * layers * cols.length,
          put: (i, o, t, e) => {
            const k = Math.floor(i / (per * layers));
            const j = i - k * per * layers;
            const layer = Math.floor(j / per);
            const s = spots[j % per];
            const turn = layer * 0.42;
            const h = level(k, t) * layers * smooth(0.2, 2.4, e);
            const inn = smooth(0, 1, h - layer);
            const [x, y, z] = cols[k];
            o.x = x + s[0] * Math.cos(turn) - s[1] * Math.sin(turn);
            o.z = z + s[0] * Math.sin(turn) + s[1] * Math.cos(turn);
            o.y = y + (layer + 0.5) * pitch + (1 - inn) * 0.7;
            o.r = step * 0.485 * inn;
            const top = smooth(2.4, 0.2, h - layer);
            const full = level(k, t) === 1 ? 1 : 0;
            o.l = 0.72 + full * 0.25;
            o.a = full ? 0 : top * 0.95;
          },
        },
        {
          n: ring * cols.length,
          put: (i, o, t) => {
            const k = Math.floor(i / ring);
            const a = ((i % ring) / ring) * TAU + t * 0.12;
            const [x, y, z] = cols[k];
            const full = level(k, t) === 1 ? 1 : 0;
            o.x = x + Math.cos(a) * (R + 0.03);
            o.z = z + Math.sin(a) * (R + 0.03);
            o.y = y + TOP + 0.06;
            o.r = low ? 0.05 : 0.036;
            o.a = full;
            o.g = full * 0.35;
            o.l = 0.8;
          },
        },
      ],
      n,
    ),
  });
};
