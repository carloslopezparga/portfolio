import type { Group } from "three";
import type { Slots } from "./beads";
import type { Steel } from "./solid";
import type { Figure } from "./types";

/** Una bola: sitio, radio, acento (0 a 1), claridad y luz propia. */
export interface Spot {
  x: number;
  y: number;
  z: number;
  r: number;
  a: number;
  l: number;
  g: number;
}
export interface Part {
  /** cuántas bolas usa */
  n: number;
  /** pone la bola i: solo hay que decir lo que cambia */
  put: (i: number, o: Spot, t: number, e: number) => void;
}

/** Reparte las bolas entre las partes de una figura. Las que sobran esperan, sin verse, donde hay otra: de ahí saldrán volando. */
export function fill(parts: Part[], all: number): Figure["beads"] {
  const o: Spot = { x: 0, y: 0, z: 0, r: 0.05, a: 0, l: 1, g: 0 };
  return (t, e, { p, c }: Slots) => {
    let k = 0;
    for (const s of parts) {
      const m = Math.min(s.n, all - k);
      for (let i = 0; i < m; i++, k++) {
        o.r = 0.05;
        o.a = o.g = 0;
        o.l = 1;
        s.put(i, o, t, e);
        const j = k * 4;
        const q = k * 3;
        p[j] = o.x;
        p[j + 1] = o.y;
        p[j + 2] = o.z;
        p[j + 3] = o.r;
        c[q] = o.a;
        c[q + 1] = o.l;
        c[q + 2] = o.g;
      }
    }
    const used = Math.max(1, k);
    for (; k < all; k++) {
      const s = (k % used) * 4;
      p.copyWithin(k * 4, s, s + 3);
      p[k * 4 + 3] = 0;
    }
  };
}

/** Lo que comparten casi todas: una sola pieza de acero con su reloj. */
export const basic = (group: Group, mat: Steel, rest: Omit<Figure, "group" | "mats">): Figure => ({
  group,
  mats: [mat],
  ...rest,
  solids: (t, e, k, dt) => {
    mat.u.uT.value = t;
    rest.solids?.(t, e, k, dt);
  },
});

/** Sitios de un empaquetado hexagonal dentro de un círculo, del centro hacia fuera. */
export function disc(radius: number, step: number): [number, number][] {
  const out: [number, number][] = [];
  const n = Math.ceil(radius / step) + 1;
  for (let j = -n; j <= n; j++)
    for (let i = -n; i <= n; i++) {
      const x = (i + (j & 1) * 0.5) * step;
      const y = j * step * 0.866;
      if (x * x + y * y <= radius * radius) out.push([x, y]);
    }
  return out.sort((a, b) => a[0] ** 2 + a[1] ** 2 - b[0] ** 2 - b[1] ** 2);
}

/** Renglones de texto hechos de bolas: sitios de cada una en una página de ancho w y alto h centrada en 0. */
export function lines(w: number, h: number, step: number, gap: number, rand: () => number, head = 1) {
  const out: { x: number; y: number; row: number; head: boolean }[] = [];
  const rows = Math.floor(h / gap);
  let block = 0;
  for (let j = 0; j < rows; j++) {
    const top = j < head;
    if (!top && block === 0) {
      block = 4 + Math.floor(rand() * 2);
      if (j > head) continue; // un renglón en blanco entre párrafos
    }
    if (!top) block--;
    const end = top ? w * 0.62 : block === 0 ? w * (0.35 + rand() * 0.4) : w * (0.88 + rand() * 0.12);
    let x = 0;
    while (x < end) {
      const word = Math.min(end - x, step * (2 + Math.floor(rand() * 7)));
      for (let q = 0; q < word - step * 0.4; q += step) out.push({ x: x + q - w / 2 + step / 2, y: h / 2 - (j + 0.5) * gap, row: j, head: top });
      x += word + step;
    }
  }
  return out;
}

export const TAU = Math.PI * 2;
export const wave = (t: number, k: number, s: number) => Math.sin(t * k + s * TAU);
