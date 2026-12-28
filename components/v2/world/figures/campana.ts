import { Group, Matrix4, TorusGeometry } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { basic, fill, TAU } from "../kit";
import { Parts, steel } from "../solid";
import type { Make } from "../types";
import { HEX, lerp, rng, smooth } from "../util";

/** Un tablero de Galton: diez filas de clavos. Cada bola cae a izquierda o a derecha en cada una, y abajo sale una campana. */
const ROWS = 10;
const DX = 0.8;
const DY = 0.27;
/** La desviación que dan esas diez filas. */
const SIGMA = (Math.sqrt(ROWS) / 2) * DX;
const TALL = 3;
const BASE = -3.25;
const LAST = BASE + TALL + 0.45;
const FIRST = LAST + (ROWS - 1) * DY;
/** De aquí a la derecha queda el 5 % de la campana: a cuánta gente, como mucho, se le da una Matrícula de Honor. */
const CUT = SIGMA * 1.645;
/** alto de la marca */
const MARK = 2.12;
const bell = (x: number) => TALL * Math.exp((-x * x) / (2 * SIGMA * SIGMA));

/** Los estudios: las bolas caen por el tablero, se reparten en una distribución normal y se enciende el 5 % de arriba. */
export const campana: Make = (n, low) => {
  const r = rng(1848);
  const s = low ? 0.13 : 0.0925;
  const deep = low ? 4 : 6;
  const D = (deep * s) / 2;
  const parts = new Parts();
  parts.add(new RoundedBoxGeometry(8.7, 0.18, 2.1, 4, 0.05).translate(0, BASE - 0.12, 0), { c: HEX.graphite, rough: 0.42, metal: 0.9 });

  // los clavos, cada fila en su raíl y al tresbolillo; dos montantes los sujetan
  const back = -D - 0.34;
  const wide = 4.16;
  for (let k = 0; k < ROWS; k++) {
    const y = FIRST - k * DY;
    parts.rod([-wide, y, back], [wide, y, back], 0.012, { c: HEX.steelDark, rough: 0.34 }, 6);
    for (let x = ((k % 2) / 2) * DX - 5 * DX; x < wide; x += DX) {
      if (Math.abs(x) > wide - 0.1) continue;
      parts.rod([x, y, back], [x, y, D + 0.04], 0.03, { rough: 0.22 }, low ? 6 : 10);
      parts.ball(0.046, x, y, D + 0.06, { rough: 0.2 }, low ? 10 : 16);
    }
  }
  for (const q of [-wide, wide]) parts.rod([q, BASE, back], [q, FIRST + 0.22, back], 0.03, { rough: 0.22 }, 8);
  parts.rod([-wide, FIRST + 0.22, back], [wide, FIRST + 0.22, back], 0.03, { rough: 0.22 }, 8);
  // la tolva
  const flat = new Matrix4().makeRotationX(Math.PI / 2);
  const mouth = FIRST + 0.3;
  const rim = mouth + 0.82;
  parts.add(new TorusGeometry(0.2, 0.03, 10, 48).applyMatrix4(flat).translate(0, mouth, 0), { rough: 0.2 });
  parts.add(new TorusGeometry(1.02, 0.04, 12, 90).applyMatrix4(flat).translate(0, rim, 0), { rough: 0.2 });
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * TAU + 0.31;
    parts.rod([Math.cos(a) * 0.2, mouth, Math.sin(a) * 0.2], [Math.cos(a) * 1.02, rim, Math.sin(a) * 1.02], 0.016, { rough: 0.24 }, 6);
  }
  parts.rod([0, mouth, back], [0, mouth, -0.2], 0.022, { rough: 0.24 }, 6);
  // la curva, en alambre, y la marca del 5 %
  const steps = low ? 44 : 72;
  const zf = D + 0.1;
  const at = (k: number) => {
    const x = lerp(-4.05, 4.05, k / steps);
    return [x, BASE + bell(x) + 0.13, zf] as const;
  };
  for (let k = 0; k < steps; k++) {
    const on = at(k)[0] >= CUT - 0.05;
    parts.rod(at(k), at(k + 1), 0.022, { rough: 0.2, ...(on ? { glow: 1 } : {}) }, 8);
  }
  parts.rod([CUT, BASE, zf], [CUT, BASE + MARK, zf], 0.014, { rough: 0.24 }, 6);

  const mat = steel();
  mat.u.uWipe.value.set(-4.6, 4.6);
  mat.u.uGlow.value = 1;
  const group = new Group();
  group.add(parts.mesh(mat));

  // el montón: columnas de bolas tan altas como la campana
  const heap: { x: number; y: number; z: number; h: number; on: boolean; q: number }[] = [];
  const cols = Math.floor(8.1 / s);
  for (let c = 0; c < cols; c++) {
    const x = (c - (cols - 1) / 2) * s;
    for (let k = 0; k < deep; k++) {
      const layers = Math.round((bell(x) - 0.02 + (r() - 0.5) * s * 1.1) / s);
      for (let j = 0; j < layers; j++) heap.push({ x, y: BASE + (j + 0.5) * s, z: (k - (deep - 1) / 2) * s, h: j * s, on: x >= CUT, q: r() });
    }
  }
  // las que caen: un paseo de verdad, a cara o cruz en cada fila
  const drops = Array.from({ length: low ? 120 : 330 }, () => {
    const way: number[] = [0];
    for (let k = 0; k < ROWS; k++) way.push(way[k] + (r() < 0.5 ? -0.5 : 0.5) * DX);
    const end = way[ROWS] + (r() - 0.5) * DX * 0.86;
    return { way, end, z: (r() - 0.5) * D * 1.5, s: r(), hop: 0.05 + r() * 0.07 };
  });
  const bin = Array.from({ length: low ? 260 : 760 }, () => ({ a: r() * TAU, q: Math.sqrt(r()), h: r(), s: r() }));

  return basic(group, mat, {
    marks: [{ id: "honor", from: 1.4, at: (_t, o) => o.set(CUT, BASE + MARK + 0.12, zf) }],
    beads: fill(
      [
        {
          n: heap.length,
          put: (i, o, _t, e) => {
            const q = heap[i];
            // al llegar, el montón crece de abajo arriba
            const g = smooth(0, 0.32, e * 0.62 - (q.h / TALL) * 0.9 - q.q * 0.12);
            o.x = q.x;
            o.y = q.y + (1 - g) * 0.9;
            o.z = q.z;
            o.r = s * 0.49 * g;
            o.l = 0.62 + (q.h / TALL) * 0.34;
            if (q.on) {
              o.a = 1;
              o.g = 0.32;
            }
          },
        },
        {
          n: drops.length,
          put: (i, o, t, e) => {
            const q = drops[i];
            const u = (q.s + t * 0.15) % 1;
            // tolva, clavos y caída final
            const IN = 0.06;
            const OUT = 0.8;
            if (u < IN) {
              const k = u / IN;
              o.x = 0;
              o.y = lerp(mouth + 0.1, FIRST + 0.09, k * k);
            } else if (u < OUT) {
              const g = ((u - IN) / (OUT - IN)) * ROWS;
              const k = Math.min(ROWS - 1, Math.floor(g));
              const f = g - k;
              o.x = lerp(q.way[k], q.way[k + 1], f);
              // bota un poco en el clavo y baja a la fila siguiente
              o.y = FIRST + 0.09 - (k + f * f) * DY + Math.sin(Math.PI * Math.min(1, f * 1.7)) * q.hop;
            } else {
              const f = (u - OUT) / (1 - OUT);
              const top = BASE + bell(q.end) + s * 0.5;
              o.x = lerp(q.way[ROWS], q.end, Math.min(1, f * 1.6));
              o.y = lerp(FIRST + 0.09 - ROWS * DY, top, f * f);
            }
            o.z = q.z;
            o.r = s * 0.5 * smooth(0, 0.03, u) * smooth(1, 0.985, u) * smooth(0.2, 1, e);
            o.l = 1;
            const luck = q.end >= CUT ? smooth(0.55, 0.78, u) : 0;
            o.a = luck;
            o.g = luck * 0.4;
          },
        },
        {
          n: bin.length,
          put: (i, o, t) => {
            const q = bin[i];
            // la tolva: giran y se hunden hacia la boca
            const h = (q.h + 1 - ((t * 0.05 + q.s * 0.2) % 1)) % 1;
            const R = lerp(0.12, 0.9, h);
            const a = q.a + t * 0.12 + (1 - h) * 1.6;
            o.x = Math.cos(a) * q.q * R;
            o.z = Math.sin(a) * q.q * R;
            o.y = mouth + 0.06 + h * 0.8 - (1 - q.q) * 0.04;
            o.r = s * 0.5 * smooth(0, 0.06, h) * smooth(1, 0.93, h);
            o.l = 0.55 + q.s * 0.4;
          },
        },
      ],
      n,
    ),
  });
};
