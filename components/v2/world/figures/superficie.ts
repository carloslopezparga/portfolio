import { BufferAttribute, BufferGeometry, Group } from "three";
import { Parts, steel } from "../solid";
import type { Make } from "../types";
import { clamp01, HEX, lerp, rng, smooth } from "../util";

const HX = 5;
const HZ = 3.1;
const TALL = 3.5;
/** t de Student con 4 grados de libertad: su función de distribución tiene forma cerrada. */
const cdf = (t: number) => {
  const k = 1 + (t * t) / 4;
  return 0.5 + 0.375 * (t / Math.sqrt(k)) * (1 - (t * t) / (12 * k));
};
/** P(Up) según lo lejos que está el precio del objetivo (d) y el tiempo que queda (tau, de 1 a 0). */
export const pUp = (d: number, tau: number) => cdf((d * 1.7) / Math.sqrt(0.012 + tau * 0.9));
const yOf = (x: number, z: number) => (pUp((x / HX) * 1.5, (z + HZ) / (2 * HZ)) - 0.5) * TALL;

/**
 * Quant Vol Stack: la probabilidad de cerrar al alza como superficie. Al fondo queda tiempo y la curva es suave; delante, en
 * el cierre, es un escalón. Una trayectoria de precio simulada la recorre hasta acabar arriba o abajo.
 */
export const superficie: Make = (n, low) => {
  const cols = low ? 72 : 120;
  const rows = Math.floor((n - 40) / cols);
  const parts = new Parts();
  // alambres: iso-tiempo e iso-distancia
  const wire = (f: (u: number) => [number, number, number], m: number, rad: number, c: string) => {
    let a = f(0);
    for (let i = 1; i <= m; i++) {
      const b = f(i / m);
      parts.rod(a, b, rad, { c, rough: 0.3 }, 5);
      a = b;
    }
  };
  const nz = low ? 5 : 8;
  for (let i = 0; i <= nz; i++) {
    const z = lerp(-HZ, HZ, i / nz);
    wire((u) => { const x = lerp(-HX, HX, u); return [x, yOf(x, z), z]; }, low ? 36 : 64, 0.012, HEX.steelDark);
  }
  const nx = low ? 8 : 12;
  for (let i = 0; i <= nx; i++) {
    const x = lerp(-HX, HX, i / nx);
    wire((u) => { const z = lerp(-HZ, HZ, u); return [x, yOf(x, z), z]; }, low ? 14 : 24, 0.012, HEX.steelDark);
  }
  // la lámina: grafito fino bajo los alambres, para que la forma tape lo que queda detrás
  const gx = low ? 60 : 110;
  const gz = low ? 26 : 44;
  const pos: number[] = [];
  const idx: number[] = [];
  for (let j = 0; j <= gz; j++)
    for (let i = 0; i <= gx; i++) {
      const x = lerp(-HX, HX, i / gx);
      const z = lerp(-HZ, HZ, j / gz);
      pos.push(x, yOf(x, z) - 0.03, z);
      if (i < gx && j < gz) {
        const a = j * (gx + 1) + i;
        idx.push(a, a + gx + 1, a + 1, a + 1, a + gx + 1, a + gx + 2);
      }
    }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  parts.add(g, { c: HEX.graphite, rough: 0.5, metal: 0.85 });
  const mat = steel();
  mat.side = 2;
  mat.u.uWipe.value.set(-HX - 0.5, HX + 1.5);
  const group = new Group();
  group.add(parts.mesh(mat));

  // cinco trayectorias de precio, siempre las mismas
  const r = rng(29);
  const STEPS = 160;
  const paths = Array.from({ length: 5 }, () => {
    const a = [0];
    let v = 0;
    for (let i = 1; i <= STEPS; i++) {
      v = v * 0.86 + (r() - 0.5) * 0.16;
      a.push(Math.max(-1.4, Math.min(1.4, a[i - 1] + v * 0.22 + (r() - 0.5) * 0.05)));
    }
    return a;
  });
  // la superficie no cambia: sus puntos se calculan una vez
  const sheet = new Float32Array(rows * cols * 3);
  for (let i = 0; i < rows * cols; i++) {
    const x = lerp(-HX, HX, (i % cols) / (cols - 1));
    const z = lerp(-HZ, HZ, Math.floor(i / cols) / (rows - 1));
    sheet.set([x, yOf(x, z), z], i * 3);
  }
  const LOOP = 9;
  const trail = n - rows * cols;
  return {
    group,
    mats: [mat],
    solids: (t) => {
      mat.u.uT.value = t;
    },
    marks: [
      { id: "up", from: 1.6, at: (_t, o) => o.set(HX * 0.66, yOf(HX * 0.66, HZ * 0.2) + 0.42, HZ * 0.2) },
      { id: "down", from: 1.6, at: (_t, o) => o.set(-HX * 0.66, yOf(-HX * 0.66, HZ * 0.2) + 0.42, HZ * 0.2) },
      { id: "cierre", from: 1.9, at: (_t, o) => o.set(-HX * 0.42, yOf(-HX * 0.42, HZ) - 0.42, HZ) },
    ],
    beads: (t, _e, { p, c }) => {
      const run = t / LOOP;
      const which = paths[Math.floor(run) % paths.length];
      const f = clamp01((run % 1) * 1.18);
      const zNow = lerp(-HZ, HZ, f);
      for (let i = 0; i < rows * cols; i++) {
        const j = i * 4;
        const q = i * 3;
        const near = smooth(0.34, 0, Math.abs(sheet[q + 2] - zNow));
        p[j] = sheet[q];
        p[j + 1] = sheet[q + 1] + 0.012;
        p[j + 2] = sheet[q + 2];
        p[j + 3] = 0.021 + near * 0.012;
        c[q] = near * 0.55;
        c[q + 1] = 0.4 + (sheet[q + 1] / TALL + 0.5) * 0.45 + near * 0.3;
        c[q + 2] = near * 0.12;
      }
      for (let k = 0; k < trail; k++) {
        const i = rows * cols + k;
        // la estela: cada bola va un poco más atrás en el tiempo
        const g = f - (k / trail) * 0.34;
        const s = clamp01(g) * STEPS;
        const a = Math.floor(s);
        const d = lerp(which[a], which[Math.min(STEPS, a + 1)], s - a);
        const x = (d / 1.5) * HX;
        const z = lerp(-HZ, HZ, clamp01(g));
        const rad = g < 0 ? 0 : k === 0 ? 0.13 : 0.052 * (1 - (k / trail) * 0.75);
        p.set([x, yOf(x, z) + (k === 0 ? 0.13 : 0.06), z, rad], i * 4);
        c.set([1, 1, 0.75], i * 3);
      }
    },
  };
};
