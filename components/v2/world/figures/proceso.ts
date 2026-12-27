import { Group, Matrix4 } from "three";
import { NODES } from "@/lib/chip-cloud";
import { Parts, steel } from "../solid";
import type { Make } from "../types";
import { clamp01, fract, HEX, lerp, rng, smooth } from "../util";

/** La red de la versión anterior (4-5-5-3), a otra escala y con más fondo. */
const K = 2.5;
const NET = NODES.map((l) => l.map(([x, y, z]) => [x * K, (y - 0.06) * K * 1.12, z * K * 1.5] as const));
/** Las tres salidas siguen por raíles paralelos. */
const LANE = [-1.35, 0, 1.35];
const X0 = -10.4;
const X1 = 11.2;
const T = 46;

/**
 * El proceso entero, de izquierda a derecha: trabajo suelto y desordenado, la red que lo lee y, a la salida, lotes iguales
 * que avanzan solos. Es la idea de la página en una imagen. Cada bola recorre todo el camino.
 */
export const proceso: Make = (n, low) => {
  const r = rng(7);
  const side = low ? 4 : 5;
  const size = side ** 3;
  const gap = low ? 0.15 : 0.122;
  const packs = Math.floor(n / size / 3) * 3; // los tres raíles, igual de llenos
  const perLane = Math.ceil(packs / 3);
  const EXIT = 0.7;
  const speed = (X1 - 4.1) / (1 - EXIT);

  const phase = new Float32Array(n);
  const slot = new Float32Array(n * 3);
  const wild = new Float32Array(n * 8);
  const route = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    const p = Math.floor(i / size) % packs;
    const lane = p % 3;
    const j = i % size;
    const ix = j % side;
    const iy = Math.floor(j / side) % side;
    const iz = Math.floor(j / side / side);
    const h = (side - 1) / 2;
    phase[i] = Math.floor(p / 3) / perLane + ((ix - h) * gap) / speed;
    slot.set([0, (iy - h) * gap, (iz - h) * gap], i * 3);
    // nube: más densa en el centro, con tamaños dispares
    const a = r() * Math.PI * 2;
    const q = Math.pow(r(), 0.62);
    wild.set([Math.cos(a) * q * 2.75, Math.sin(a) * q * 2.3, (r() - 0.5) * 3.4, r() * 6.283, r() * 6.283, 0.25 + r() * 0.5, Math.pow(r(), 3.2), r()], i * 8);
    route.set([Math.floor(r() * 4), Math.floor(r() * 5), Math.floor(r() * 5), lane], i * 4);
  }

  const parts = new Parts();
  const fine = { c: HEX.steelDark, rough: 0.34 };
  let s = 0;
  for (let l = 0; l < 3; l++)
    for (const a of NET[l])
      for (const b of NET[l + 1]) {
        parts.rod(a, b, low ? 0.016 : 0.013, { ...fine, seed: fract(s * 0.6180339) - l * 0.34 * 0.9 }, low ? 5 : 8);
        s++;
      }
  const turn = new Matrix4().makeRotationY(Math.PI / 2);
  NET.forEach((l, k) =>
    l.forEach(([x, y, z]) => {
      parts.ball(0.17, x, y, z, { rough: 0.3, wave: k + 1 }, low ? 20 : 32);
      for (const s of [-1, 1]) parts.ring(0.11, 0.02, turn.clone().setPosition(x + s * 0.15, y, z), { rough: 0.25 }, 24);
    }),
  );
  // raíles de salida
  for (const [k, y] of LANE.entries()) {
    const o = NET[3][k];
    for (const dz of [-0.3, 0.3]) {
      parts.rod([o[0] + 0.24, o[1], o[2]], [4.1, y - 0.4, dz], 0.013, fine, 6);
      parts.rod([4.1, y - 0.4, dz], [16, y - 0.4, dz], 0.016, fine, 6);
    }
  }
  const mat = steel();
  mat.u.uWipe.value.set(-3.4, 13);
  const group = new Group();
  group.add(parts.mesh(mat));

  const HOLD = 0.44;
  const IN = 0.52;
  const OUT = 0.655;
  return {
    group,
    mats: [mat],
    solids: (t) => {
      mat.u.uT.value = t;
    },
    // k: 0 la vista general; 1 el barrido que marca lo manual
    beads: (t, _e, { p, c }, k) => {
      const scan = lerp(-9.6, -3.4, fract(t / 7));
      for (let i = 0; i < n; i++) {
        const f = fract(phase[i] + t / T + 0.013);
        const w = i * 8;
        const j = i * 4;
        const q = i * 3;
        // sitio en la nube
        const cx = lerp(X0, -4.3, clamp01(f / HOLD)) + wild[w] * 0.72;
        const fr = wild[w + 5];
        const taper = 1 - 0.45 * smooth(-7.5, -3.8, cx);
        const cy = (wild[w + 1] + Math.sin(t * fr + wild[w + 3]) * 0.24) * taper;
        const cz = (wild[w + 2] + Math.cos(t * fr * 0.8 + wild[w + 4]) * 0.3) * taper;
        const big = wild[w + 6];
        const rc = 0.02 + big * 0.115;
        let x = cx;
        let y = cy;
        let z = cz;
        let rad = rc * smooth(0, 0.05, f);
        let lum = 0.22 + wild[w + 7] * 0.62 + big * 0.2;
        let tone = 0;
        let glow = 0;
        if (f > HOLD) {
          const a = NET[0][route[j]];
          const b = NET[1][route[j + 1]];
          const d = NET[2][route[j + 2]];
          const o = NET[3][route[j + 3]];
          if (f < IN) {
            const g = smooth(HOLD, IN, f);
            x = lerp(cx, a[0], g);
            y = lerp(cy, a[1], g * g);
            z = lerp(cz, a[2], g * g);
            rad = lerp(rc, 0.03, g);
            lum = lerp(lum, 0.9, g);
          } else if (f < OUT) {
            const g = ((f - IN) / (OUT - IN)) * 3;
            const m = Math.min(2, Math.floor(g));
            const u = g - m;
            const A = m === 0 ? a : m === 1 ? b : d;
            const B = m === 0 ? b : m === 1 ? d : o;
            const jit = Math.sin(Math.PI * u) * 0.05;
            x = lerp(A[0], B[0], u);
            y = lerp(A[1], B[1], u) + wild[w + 1] * jit;
            z = lerp(A[2], B[2], u) + wild[w + 2] * jit;
            rad = 0.026;
            lum = 0.95;
            tone = wild[w + 7] > 0.8 ? 1 : 0;
            glow = tone * 0.9;
          } else {
            const g = smooth(OUT, EXIT + 0.03, f);
            const lx = 4.1 + (f - EXIT) * speed;
            const y0 = LANE[route[j + 3]] + slot[q + 1];
            x = lerp(o[0] + (f - OUT) * 6, Math.max(lx, o[0]), g);
            y = lerp(o[1], y0, g);
            z = lerp(o[2], slot[q + 2], g);
            rad = lerp(0.026, gap * 0.44, g) * smooth(1, 0.965, f);
            lum = 0.98;
          }
        } else if (big > 0.62 && x < -3) {
          // lo que se repite a mano: se enciende cuando pasa el barrido
          const hit = smooth(1.9, 0, scan - x) * (scan > x ? 1 : 0);
          tone = hit * k;
          glow = hit * k * 0.55;
        }
        p[j] = x;
        p[j + 1] = y;
        p[j + 2] = z;
        p[j + 3] = rad;
        c[q] = tone;
        c[q + 1] = lum;
        c[q + 2] = glow;
      }
    },
  };
};
