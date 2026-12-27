import { BoxGeometry, Group } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Parts, steel } from "../solid";
import type { Make } from "../types";
import { HEX, lerp, rng, smooth } from "../util";

/** Altura de la columna «antes», en unidades de escena; la de «después» mide exactamente un 20 % (el ciclo de pagos bajó un 80 %). */
export const TALL = 5.2;
const LAYERS = 40;

/**
 * El resultado, medido: dos columnas hechas de bolas. La de la derecha pierde ocho capas de cada diez; de las que faltan
 * queda el hueco, en polvo fino.
 */
export const medida: Make = (n, low) => {
  const side = low ? 8 : 12;
  const step = low ? 0.2 : 0.134;
  const dy = TALL / LAYERS;
  const per = side * side;
  const A = per * LAYERS;
  const B = per * LAYERS * 0.2;
  const r = rng(5);
  const base = -TALL / 2;
  const ax = -1.75;
  const bx = 1.75;
  const home = new Float32Array(n * 3);
  const kind = new Uint8Array(n);
  const seed = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    seed[i] = r();
    let j = i;
    let x = ax;
    let layer: number;
    if (i < A) layer = Math.floor(j / per);
    else {
      j = i - A;
      x = bx;
      layer = Math.floor(j / per);
      kind[i] = 1;
      if (i >= A + B) {
        kind[i] = 2;
        layer = LAYERS * 0.2 + Math.floor(r() * LAYERS * 0.8);
        j = Math.floor(r() * per);
      }
    }
    const h = (side - 1) / 2;
    home.set([x + ((j % side) - h) * step, base + (layer + 0.5) * dy, ((Math.floor(j / side) % side) - h) * step], i * 3);
  }
  const parts = new Parts();
  const W = side * step;
  parts.add(new RoundedBoxGeometry(7.4, 0.2, 3.1, 4, 0.05).translate(0, base - 0.12, 0), { c: HEX.graphite, rough: 0.42, metal: 0.9 });
  for (const x of [ax, bx]) parts.add(new BoxGeometry(W + 0.3, 0.05, W + 0.3).translate(x, base + 0.0, 0), { rough: 0.24 });
  // cotas: una a la altura de antes y otra a la de después
  const bar = { c: HEX.steel, rough: 0.25 };
  const zf = W / 2 + 0.16;
  const top = base + TALL;
  parts.rod([ax - W / 2 - 0.1, top + 0.05, zf], [bx + W / 2 + 0.62, top + 0.05, zf], 0.012, bar, 6);
  parts.rod([bx - W / 2 - 0.1, base + TALL * 0.2 + 0.05, zf], [bx + W / 2 + 0.62, base + TALL * 0.2 + 0.05, zf], 0.012, bar, 6);
  parts.rod([bx + W / 2 + 0.5, base + TALL * 0.2 + 0.05, zf], [bx + W / 2 + 0.5, top + 0.05, zf], 0.014, { ...bar, seed: 0, c: HEX.steel }, 6);
  const mat = steel();
  mat.u.uWipe.value.set(-4, 4);
  const group = new Group();
  group.add(parts.mesh(mat));
  return {
    group,
    mats: [mat],
    solids: (t) => {
      mat.u.uT.value = t;
    },
    marks: [
      { id: "antes", from: 1.2, at: (_t, o) => o.set(ax, base + TALL + 0.42, 0) },
      { id: "despues", from: 3.4, at: (_t, o) => o.set(bx, base + TALL * 0.2 + 0.5, W / 2) },
    ],
    beads: (t, e, { p, c }) => {
      // al llegar, las dos miden lo mismo; después la segunda se vacía de arriba abajo
      const fall = smooth(1.5, 3.6, e);
      const cut = lerp(LAYERS + 4, LAYERS * 0.2 - 2, fall);
      for (let i = 0; i < n; i++) {
        const q = i * 3;
        const j = i * 4;
        const k = kind[i];
        const y = home[q + 1];
        p[j] = home[q];
        p[j + 1] = y;
        p[j + 2] = home[q + 2];
        const full = Math.min(step, dy) * 0.49;
        if (k < 2) {
          p[j + 3] = full;
          c[q] = 0;
          c[q + 1] = k ? 1 : 0.62;
          c[q + 2] = 0;
          if (k && y > base + TALL * 0.2 - dy) c[q] = fall;
        } else {
          const gone = smooth(cut - 3, cut + 3, (y - base) / dy);
          p[j] += Math.sin(t * 0.5 + seed[i] * 40) * 0.05 * gone;
          p[j + 1] += Math.sin(t * 0.4 + seed[i] * 90) * 0.06 * gone;
          p[j + 3] = lerp(full, 0.012, gone);
          c[q] = 0;
          c[q + 1] = lerp(1, 0.7, gone);
          c[q + 2] = 0;
        }
      }
    },
  };
};
