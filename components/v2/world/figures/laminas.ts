import { Group, Vector3 } from "three";
import { Parts, steel } from "../solid";
import type { Make } from "../types";
import { HEX, rng, smooth } from "../util";

/**
 * OleaCarb: por dentro, el hard carbon son láminas de carbono curvadas y mal apiladas; en los huecos entra el sodio.
 * Bolas pequeñas, átomos de carbono; varillas, sus enlaces; las encendidas, iones de sodio que entran y salen.
 */
export const laminas: Make = (n, low) => {
  const r = rng(19);
  const sheets = low ? 4 : 6;
  const a = low ? 0.46 : 0.37;
  const w = 7.4;
  const d = 4.4;
  const parts = new Parts();
  const atoms: [number, number, number][] = [];
  const level: { y: number; cx: number; cz: number; tx: number; tz: number; ph: number }[] = [];
  for (let s = 0; s < sheets; s++) level.push({ y: (s - (sheets - 1) / 2) * (low ? 1.06 : 0.86), cx: 0.02 + r() * 0.035, cz: 0.03 + r() * 0.05, tx: (r() - 0.5) * 0.09, tz: (r() - 0.5) * 0.13, ph: r() * 6.283 });
  const lift = (l: (typeof level)[number], x: number, z: number) => l.y + Math.sin(x * 0.62 + l.ph) * 0.24 + Math.cos(z * 0.9 + l.ph * 1.7) * 0.15 + x * l.tx + z * l.tz - x * x * l.cx * 0.5 + 0.2;
  for (const l of level) {
    const seen = new Map<string, number>();
    const spin = (r() - 0.5) * 0.7;
    const co = Math.cos(spin);
    const si = Math.sin(spin);
    const ox = r();
    const oz = r();
    // red de panal: dos átomos por celda
    const list: { x: number; z: number; id: number }[] = [];
    for (let i = -22; i <= 22; i++)
      for (let j = -22; j <= 22; j++)
        for (const b of [0, 1]) {
          const u = a * (Math.sqrt(3) * (i + j / 2)) + ox;
          const v = a * (1.5 * j + (b ? 1 : 0)) + oz;
          const x = u * co - v * si;
          const z = u * si + v * co;
          // bordes irregulares: son láminas pequeñas y rotas
          const e = (x / (w / 2)) ** 4 + (z / (d / 2)) ** 4 + Math.sin(x * 2.1 + l.ph) * 0.13 + Math.sin(z * 2.7 + l.ph * 2) * 0.13;
          if (e > 0.86) continue;
          // defectos: faltan átomos, como en el carbono duro de verdad
          if (Math.sin(x * 1.7 + l.ph * 3) * Math.cos(z * 1.9 - l.ph) > 0.93) continue;
          seen.set(`${i},${j},${b}`, atoms.length);
          list.push({ x, z, id: atoms.length });
          atoms.push([x, lift(l, x, z), z]);
        }
    const bond = { c: HEX.steelDark, rough: 0.36 };
    for (const [k, id] of seen) {
      const [i, j, b] = k.split(",").map(Number);
      if (b) continue;
      for (const o of [`${i},${j},1`, `${i},${j - 1},1`, `${i + 1},${j - 1},1`]) {
        const t = seen.get(o);
        if (t !== undefined) parts.rod(atoms[id], atoms[t], 0.022, bond, low ? 4 : 6);
      }
    }
  }
  const mat = steel();
  mat.u.uWipe.value.set(-w / 2 - 0.4, w / 2 + 1.4);
  const group = new Group();
  group.add(parts.mesh(mat));

  const ions = low ? 34 : 64;
  const ion = Array.from({ length: ions }, () => {
    const s = Math.floor(r() * (sheets - 1));
    return { s, x: (r() - 0.5) * w * 0.84, z: (r() - 0.5) * d * 0.72, f: r(), v: 0.05 + r() * 0.05, dir: r() > 0.5 ? 1 : -1 };
  });
  // el ion del rótulo se queda dentro, a la vista
  Object.assign(ion[0], { s: sheets - 2, x: 1.2, z: d * 0.34 });
  const at = new Vector3();
  /** Dónde está un ion: va y viene entre dos láminas, con paradas. */
  const place = (k: number, t: number) => {
    const o = ion[k];
    const u = (o.f + t * o.v * 0.35) % 1;
    const g = k ? smooth(0, 0.42, u) - smooth(0.5, 0.92, u) : 1;
    const x = k ? o.x + (o.dir > 0 ? 4.6 : -1.5) * (1 - g) : o.x + Math.sin(t * 0.3) * 0.5;
    return at.set(x, (lift(level[o.s], x, o.z) + lift(level[o.s + 1], x, o.z)) / 2, o.z);
  };
  const edge = atoms.reduce((a, q) => (q[1] > 0 && q[0] - q[2] < a[0] - a[2] ? q : a), atoms[0]);
  const A = Math.min(atoms.length, n - ions);
  return {
    group,
    mats: [mat],
    solids: (t) => {
      mat.u.uT.value = t;
    },
    marks: [
      { id: "carbono", from: 1.8, at: (_t, o) => o.set(edge[0], edge[1] + 0.1, edge[2]) },
      { id: "sodio", from: 2.1, at: (t, o) => o.copy(place(0, t)) },
    ],
    beads: (t, _e, { p, c }) => {
      for (let i = 0; i < n - ions; i++) {
        const q = atoms[i % A];
        p.set([q[0], q[1], q[2], i < A ? 0.074 : 0], i * 4);
        c.set([0, 0.5, 0], i * 3);
      }
      for (let k = 0; k < ions; k++) {
        const i = n - ions + k;
        place(k, t);
        p.set([at.x, at.y, at.z, 0.115], i * 4);
        c.set([1, 1, 0.22], i * 3);
      }
    },
  };
};
