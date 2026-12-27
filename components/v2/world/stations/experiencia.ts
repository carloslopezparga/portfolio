import { BoxGeometry, Color, IcosahedronGeometry, type Material } from "three";
import { Kit, P, put } from "../kit";
import { HEX, lerp, rng, smooth } from "../palette";
import { beams, clothes, finish, lampPost, pallet, papers, personKit } from "../props";
import type { Builder, Lamp } from "../types";
import { sign } from "./planta";

function tree(k: Kit, x: number, z: number, s: number, seed: number) {
  const r = rng(seed);
  k.cyl(0.07 * s, 0.05 * s, 0.8 * s, x, 0, z, { c: "#5b4632", r: 0.9, seg: 8 });
  for (let i = 0; i < 4; i++) {
    const g = new IcosahedronGeometry((0.42 + r() * 0.2) * s, 1);
    k.add(g, x + (r() - 0.5) * 0.5 * s, (1.05 + r() * 0.55) * s, z + (r() - 0.5) * 0.5 * s, { c: ["#2f6b57", "#275a52", "#3a7a5a"][i % 3], r: 0.95 });
    g.dispose();
  }
  k.shade(x, z, 1.0 * s, 1.0 * s, 0.7 * s, 0.6);
}

/** PropHero: un edificio terminado, otro en obra y las tres herramientas del primer mes (una en producción, dos en revisión). */
export const prophero = (shadowMat: Material): Builder => (env) => {
  const k = new Kit();
  const lamps: Lamp[] = [];
  const r = rng(101);
  k.box(17, 0.16, 11, 0, 0, 0, { c: "#5d6880", r: 0.62, p: P.concrete, b: 0.04 });
  k.box(6.4, 0.03, 5.2, 4.2, 0.16, 2.4, { c: "#2d5a4c", r: 0.95, b: 0, sh: false });

  // edificio terminado
  const floors = 6;
  const bx = -2.6;
  const bz = -1.7;
  k.box(6.2, 0.9, 4.6, bx, 0.16, bz, { c: "#2a3c63", r: 0.5, p: P.panel, sh: false });
  k.box(5.4, 0.62, 0.05, bx, 0.3, bz + 2.31, { c: "#ffc58a", e: 1.5, p: P.panel, b: 0, sh: false });
  for (let f = 0; f < floors; f++) {
    const y = 1.06 + f * 1.15;
    k.box(6.0, 1.0, 4.4, bx, y, bz, { c: "#5f7195", r: 0.7, p: P.windows, b: 0.02, sh: false });
    k.box(6.3, 0.15, 4.7, bx, y + 1.0, bz, { c: "#aab6cc", r: 0.6, b: 0.02, sh: false });
    for (const dx of [-1.9, 0, 1.9]) {
      k.box(1.3, 0.09, 0.7, bx + dx, y - 0.02, bz + 2.5, { c: "#aab6cc", r: 0.6, b: 0.02, sh: false });
      k.box(1.3, 0.42, 0.03, bx + dx, y + 0.06, bz + 2.84, { c: HEX.prophero, r: 0.12, m: 0.3, b: 0, sh: false, e: 0.14 });
    }
  }
  k.box(2.0, 0.7, 1.6, bx - 1.2, 1.06 + floors * 1.15, bz, { c: "#8894aa", r: 0.6, p: P.panel, sh: false });
  k.box(6.3, 0.05, 0.05, bx, 1.12 + floors * 1.15, bz + 2.34, { c: HEX.prophero, e: 5, b: 0, sh: false });

  // en obra: forjados, pilares, andamio y grúa
  const ox = 4.4;
  const oz = -2.4;
  for (let f = 0; f <= 3; f++) {
    k.box(4.2, 0.18, 3.6, ox, 0.16 + f * 1.25, oz, { c: "#9aa3b4", r: 0.85, p: P.concrete, b: 0.01, sh: false });
    if (f < 3 || true) for (const dx of [-1.8, 0, 1.8]) for (const dz of [-1.5, 1.5]) k.box(0.2, f === 3 ? 0.7 : 1.08, 0.2, ox + dx, 0.34 + f * 1.25, oz + dz, { c: "#8a93a5", r: 0.85, b: 0, sh: false });
    if (f < 3) k.box(1.6, 0.05, 0.03, ox - 0.9 + f * 0.7, 1.2 + f * 1.25, oz + 1.7, { c: HEX.lamp, e: 5, b: 0, sh: false });
  }
  for (let i = 0; i <= 5; i++) k.bar([ox - 2.2 + i * 0.88, 0.16, oz + 2.15], [ox - 2.2 + i * 0.88, 5.2, oz + 2.15], 0.025, { c: HEX.orange, r: 0.5, m: 0.4 });
  for (let i = 1; i <= 4; i++) {
    k.bar([ox - 2.2, i * 1.22, oz + 2.15], [ox + 2.2, i * 1.22, oz + 2.15], 0.025, { c: HEX.orange, r: 0.5, m: 0.4 });
    k.box(4.3, 0.04, 0.42, ox, i * 1.22 - 0.05, oz + 1.98, { c: HEX.wood, r: 0.9, b: 0, sh: false });
  }
  const gx = 7.4;
  const gz = -3.6;
  const H = 10.2;
  for (const [a, b] of [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]]) k.bar([gx + a, 0, gz + b], [gx + a, H, gz + b], 0.045, { c: "#f0b23c", r: 0.5, m: 0.3 });
  for (let i = 0; i < 16; i++) {
    const y = (i * H) / 16;
    const s = i % 2 ? 1 : -1;
    k.bar([gx - 0.3 * s, y, gz + 0.3], [gx + 0.3 * s, y + H / 16, gz + 0.3], 0.022, { c: "#f0b23c", r: 0.5 });
    k.bar([gx - 0.3, y, gz - 0.3 * s], [gx - 0.3, y + H / 16, gz + 0.3 * s], 0.022, { c: "#f0b23c", r: 0.5 });
  }
  k.box(0.8, 0.8, 0.8, gx, H, gz, { c: "#f0b23c", r: 0.5, sh: false });
  k.ball(0.1, gx, H + 1.9, gz, { c: "#ff3b2a", e: 7, seg: 8 });
  const jib = new Kit();
  for (const [y, z] of [[0, -0.22], [0, 0.22], [0.42, 0]]) jib.bar([-2.6, y, z], [8.0, y * 0.9, z], 0.035, { c: "#f0b23c", r: 0.5, m: 0.3 });
  for (let i = 0; i < 20; i++) jib.bar([-2.6 + i * 0.53, i % 2 ? 0 : 0.42, i % 2 ? 0.22 : 0], [-2.07 + i * 0.53, i % 2 ? 0.42 : 0, i % 2 ? 0 : 0.22], 0.018, { c: "#f0b23c", r: 0.5 });
  jib.box(0.9, 0.7, 0.7, -2.3, -0.5, 0, { c: "#7d8798", r: 0.8, p: P.concrete, sh: false });
  jib.bar([0, 0, 0], [0, 1.6, 0], 0.05, { c: "#f0b23c", r: 0.5 });
  jib.bar([0, 1.6, 0], [6.4, 0.38, 0], 0.016, { c: "#c9d2e2", r: 0.5 });
  jib.bar([0, 1.6, 0], [-2.4, 0.2, 0], 0.016, { c: "#c9d2e2", r: 0.5 });
  jib.bar([5.2, 0, 0], [5.2, -3.4, 0], 0.014, { c: "#c9d2e2", r: 0.5 });
  jib.box(1.1, 0.5, 0.7, 5.2, -3.95, 0, { c: "#b7583a", r: 0.8, p: P.brick, b: 0.01, sh: false });
  const crane = jib.mesh(env.mat);
  crane.position.set(gx, H + 0.85, gz);

  // tres herramientas: la primera en producción (cian fijo), las otras dos en revisión (ámbar que late)
  const totems: [number, number][] = [[-5.2, 3.5], [-2.7, 3.9], [-0.2, 3.5]];
  totems.forEach(([x, z], i) => {
    k.box(1.7, 0.14, 0.9, x, 0.16, z, { c: "#18233b", r: 0.4, m: 0.5 });
    k.box(1.5, 2.1, 0.16, x, 0.3, z, { c: "#0d1729", r: 0.3, m: 0.4, b: 0.05, sh: false });
    k.box(1.3, 1.62, 0.02, x, 0.62, z + 0.09, { c: "#ffffff", p: P.screen, b: 0, sh: false });
    k.box(1.5, 0.06, 0.18, x, 2.4, z, { c: i ? "#ffb02e" : HEX.cyan, e: 4.5, b: 0, sh: false });
    k.box(1.5, 0.05, 0.2, x, 0.3, z, { c: HEX.prophero, e: 4, b: 0, sh: false });
    lamps.push({ x, y: 1.4, z: z + 1.1, c: i ? "#ffb02e" : HEX.cyan, i: 4.4, r: 3.6 });
  });

  lampPost(k, lamps, -7.6, 1.2, 3.9, 1, 1);
  lampPost(k, lamps, 7.6, 3.6, 3.9, -1, 0.9);
  lamps.push({ x: bx, y: 0.9, z: 1.9, c: HEX.lamp, i: 8, r: 5 }, { x: ox, y: 3.2, z: 1.6, c: HEX.lamp, i: 16, r: 7 }, { x: bx - 1, y: 6.2, z: 4.4, c: "#7fa8ff", i: 6, r: 8 });
  tree(k, 2.4, 3.6, 1.1, 1);
  tree(k, 4.6, 4.3, 1.3, 2);
  tree(k, 6.6, 1.6, 1.0, 3);
  tree(k, 3.8, 1.4, 0.9, 4);
  pallet(k, 6.2, -0.1, 0.3);
  k.box(0.9, 0.6, 0.8, 6.2, 0.3, -0.1, { c: "#b7583a", r: 0.85, p: P.brick, ry: 0.3, b: 0.01, sh: false });

  const people = personKit(env.tier === "low").instanced(env.mat, 14);
  const c = new Color();
  for (let i = 0; i < 14; i++) people.setColorAt(i, c.set(i < 3 ? "#e8edf6" : clothes(r())));
  const walk = Array.from({ length: 14 }, () => [r(), r(), r()]);
  const out = finish(env, k, shadowMat, lamps, [crane, people, beams(env, [{ x: -6.5, y: 4.3, z: 1.2, len: 4.1, r: 2.0, c: HEX.lamp, i: 0.14 }, { x: 6.5, y: 4.3, z: 3.6, len: 4.1, r: 2.0, c: HEX.lamp, i: 0.12 }])]);
  out.update = ({ t }) => {
    crane.rotation.y = 2.75 + Math.sin(t * 0.16) * 0.5;
    walk.forEach(([a, b, d], i) => {
      if (i < 3) return put(people, i, totems[i][0] + 0.2, 0.16, totems[i][1] + 1.0, 0, Math.PI, 0, 1.5);
      const u = (t * (0.012 + a * 0.012) + b) % 1;
      const dir = d > 0.5 ? 1 : -1;
      put(people, i, dir * (u * 15 - 7.5), 0.16 + Math.abs(Math.sin(t * 6 + b * 9)) * 0.03, 1.4 + d * 3.6, 0, (dir * Math.PI) / 2, 0, 1.5);
    });
    people.instanceMatrix.needsUpdate = true;
  };
  return out;
};

/** Personas en el concierto de Grupo Lalala: la media de asistentes de un evento. */
export const CROWD = 2000;

/** Grupo Lalala: un escenario y 2.000 personas delante, una figura por asistente de media. */
export const lalala = (shadowMat: Material): Builder => (env) => {
  const k = new Kit();
  const lamps: Lamp[] = [];
  const low = env.tier === "low";
  const r = rng(202);
  // escenario
  k.box(13, 1.0, 5.4, 0, 0, -4.4, { c: "#1a2338", r: 0.6, p: P.panel });
  k.box(12.8, 0.06, 5.2, 0, 1.0, -4.4, { c: "#10182a", r: 0.25, m: 0.2, b: 0, sh: false });
  k.box(13.04, 0.05, 0.05, 0, 0.93, -1.68, { c: HEX.lalala, e: 5, b: 0, sh: false });
  const truss = (a: [number, number, number], b: [number, number, number]) => {
    const v = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const n = Math.max(4, Math.round(Math.hypot(...v) / 0.7));
    const up = Math.abs(v[1]) > 0.5;
    const o: [number, number, number][] = up ? [[0.16, 0, 0.16], [-0.16, 0, 0.16], [0.16, 0, -0.16], [-0.16, 0, -0.16]] : [[0, 0.16, 0.16], [0, -0.16, 0.16], [0, 0.16, -0.16], [0, -0.16, -0.16]];
    const st = { c: "#9fb0cc", r: 0.32, m: 0.8, seg: 6 };
    o.forEach((q) => k.bar([a[0] + q[0], a[1] + q[1], a[2] + q[2]], [b[0] + q[0], b[1] + q[1], b[2] + q[2]], 0.035, st));
    for (let i = 0; i < n; i++) {
      const p = (j: number, q: [number, number, number]): [number, number, number] => [a[0] + (v[0] * j) / n + q[0], a[1] + (v[1] * j) / n + q[1], a[2] + (v[2] * j) / n + q[2]];
      k.bar(p(i, o[0]), p(i + 1, o[1]), 0.018, st);
      k.bar(p(i, o[2]), p(i + 1, o[0]), 0.018, st);
    }
  };
  for (const x of [-6.1, 6.1]) for (const z of [-6.6, -2.0]) truss([x, 0.9, z], [x, 7.4, z]);
  for (const z of [-6.6, -2.0]) truss([-6.4, 7.4, z], [6.4, 7.4, z]);
  for (const x of [-6.1, 0, 6.1]) truss([x, 7.4, -6.6], [x, 7.4, -2.0]);
  k.box(13.2, 0.1, 5.2, 0, 7.62, -4.3, { c: "#141c2e", r: 0.6, p: P.sheet, sh: false });
  // rótulo y altavoces
  sign(k, "LALALA", 0, 7.85, -2.2, 2.3, 0.22, "#ff9a1a", 0, 1.8);
  for (let i = 0; i < 5; i++) k.bar([-2.6 + i * 1.3, 7.6, -2.3], [-2.6 + i * 1.3, 9.4, -2.3], 0.03, { c: "#9fb0cc", r: 0.4, m: 0.7 });
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) k.box(0.95, 0.42, 0.7, s * 7.3, 5.9 - i * 0.44, -1.9 + i * i * 0.012, { c: "#0d1320", r: 0.6, b: 0.05, rx: i * 0.05, sh: false });
    k.bar([s * 7.3, 7.4, -1.9], [s * 7.3, 6.3, -1.9], 0.03, { c: "#9fb0cc", r: 0.4, m: 0.7 });
    k.bar([s * 6.1, 7.4, -2], [s * 7.5, 7.4, -1.9], 0.07, { c: "#9fb0cc", r: 0.4, m: 0.7 });
    for (let i = 0; i < 3; i++) k.box(1.1, 0.8, 0.9, s * (4.4 + (i % 2) * 1.15), i > 1 ? 0.8 : 0, -1.15, { c: "#0d1320", r: 0.6, b: 0.05, sh: i < 2 });
    k.box(1.5, 2.9, 0.08, s * 9.4, 0.9, -2.8, { c: s > 0 ? "#ff8a00" : HEX.cyan, r: 0.6, e: 0.7, ry: -s * 0.4, b: 0.02, sh: false });
    for (const dx of [-0.6, 0.6]) k.bar([s * 9.4 + dx, 0, -2.8], [s * 9.4 + dx, 3.9, -2.8], 0.05, { c: "#9fb0cc", r: 0.4, m: 0.7 });
  }
  // cabina
  k.box(3.0, 0.95, 0.9, 0, 1.06, -3.6, { c: "#141c2e", r: 0.5, b: 0.05, sh: false });
  k.box(2.7, 0.6, 0.02, 0, 1.2, -3.14, { c: HEX.lalala, e: 2.6, b: 0, sh: false });
  for (const dx of [-0.85, 0, 0.85]) k.cyl(dx ? 0.26 : 0.16, dx ? 0.26 : 0.16, 0.05, dx, 2.01, -3.6, { c: "#2a3752", r: 0.3, m: 0.6, sh: false, seg: 20 });
  k.push(0, 1.06, -4.2, 0, 1.75);
  k.cyl(0.15, 0.12, 0.66, 0, 0, 0, { c: "#0f1626", r: 0.8, seg: 10, sh: false });
  k.ball(0.1, 0, 0.79, 0, { c: "#e9bd97", r: 0.6, seg: 10 });
  k.pop();
  // valla
  for (let i = 0; i < 17; i++) k.box(0.82, 0.62, 0.05, -7.0 + i * 0.875, 0, 0.0, { c: "#8595b0", r: 0.35, m: 0.7, p: P.sheet, b: 0, sh: false });

  // pantalla de LED: columnas que suben y bajan
  const bar = new Kit();
  bar.box(0.24, 1, 0.1, 0, 0, 0, { c: "#ffffff", e: 2.3, b: 0, sh: false });
  const NB = 34;
  const led = bar.instanced(env.mat, NB, false);
  const cc = new Color();
  for (let i = 0; i < NB; i++) led.setColorAt(i, cc.set(HEX.orange).lerp(new Color(HEX.cyan), smooth(0.15, 0.95, Math.abs(i / (NB - 1) - 0.5) * 2)));

  // público
  const crowd = personKit(true).instanced(env.mat, CROWD, false);
  const seat: number[] = [];
  const cols = 62;
  for (let i = 0; i < CROWD; i++) {
    const row = Math.floor(i / cols);
    const x = (i % cols) * 0.33 - (cols * 0.33) / 2 + (row % 2) * 0.16 + (r() - 0.5) * 0.14;
    const z = 0.55 + row * 0.34 + (r() - 0.5) * 0.12;
    seat.push(x * (1 + row * 0.006), z, r(), 1.0 + r() * 0.24);
    crowd.setColorAt(i, cc.set(clothes(r())).multiplyScalar(0.8));
    put(crowd, i, seat[i * 4], 0, z, 0, Math.PI + (r() - 0.5) * 0.7, 0, seat[i * 4 + 3]);
  }
  k.shade(0, 6.2, 21, 11.2, 1.6, 0.6);
  lamps.push(
    { x: -4, y: 4.6, z: -1.2, c: "#ff8a2b", i: 34, r: 11 }, { x: 4, y: 4.6, z: -1.2, c: HEX.cyan, i: 26, r: 11 },
    { x: 0, y: 5.4, z: -4.6, c: "#ffc890", i: 34, r: 9 }, { x: 0, y: 3.6, z: 1.8, c: "#ffb26b", i: 20, r: 10 }, { x: -7, y: 3.4, z: 5.5, c: HEX.cyan, i: 9, r: 9 }, { x: 7, y: 3.4, z: 5.5, c: "#ff8a2b", i: 11, r: 9 },
  );
  const heads = [-5.2, -3.7, -2.2, -0.75, 0.75, 2.2, 3.7, 5.2];
  const colors = [HEX.orange, "#ffd9a6", HEX.cyan, HEX.orange, HEX.cyan, "#ffd9a6", HEX.orange, HEX.cyan];
  const bm = beams(env, heads.map((x, i) => ({ x, y: 7.1, z: -2.0, len: 12, r: 1.0, c: colors[i], i: 0.75 })));
  heads.forEach((x) => k.box(0.3, 0.42, 0.3, x, 6.85, -2.0, { c: "#0d1320", r: 0.5, sh: false }));

  const out = finish(env, k, shadowMat, lamps, [led, crowd, bm]);
  const arr = crowd.instanceMatrix.array as Float32Array;
  const base = lamps.map((l) => l.i);
  out.update = ({ t, near, px, pz }) => {
    if (near <= 0) return;
    const beat = Math.pow(0.5 + 0.5 * Math.sin(t * Math.PI * 2 * (124 / 60) * 0.5), 6);
    for (let i = 0; i < NB; i++) {
      const h = 0.35 + (0.5 + 0.5 * Math.sin(t * 5.1 + i * 0.7)) * (0.5 + 0.5 * Math.sin(t * 3.3 - i * 0.31)) * 2.6 + beat * 0.7;
      put(led, i, -4.95 + i * 0.3, 1.5, -6.5, 0, 0, 0, 1, h, 1);
    }
    led.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < CROWD; i++) {
      const s = i * 4;
      const d = Math.hypot(seat[s] - px, seat[s + 1] - pz);
      const wave = Math.max(0, 1 - d / 2.6); // al pasar el ratón, ese grupo salta
      const y = Math.max(0, Math.sin(t * 7.8 + seat[s + 2] * 5)) * (0.07 + seat[s + 2] * 0.09 + wave * 0.42);
      arr[i * 16 + 13] = y;
    }
    crowd.instanceMatrix.needsUpdate = true;
    heads.forEach((x, i) => put(bm, i, x, 6.85, -1.95, -0.62 + Math.sin(t * 0.8 + i * 0.9) * 0.3, 0, Math.sin(t * 0.63 + i * 1.7) * 0.42, 1.25, 12, 1.25));
    bm.instanceMatrix.needsUpdate = true;
    lamps[0].i = base[0] * (0.7 + beat * 0.8);
    lamps[1].i = base[1] * (0.7 + (1 - beat) * 0.6);
  };
  return low ? out : out;
};

export const STANDS = 50;

/** Induforum: el pabellón de la feria con 50 stands, las 50+ empresas de cada año. */
export const induforum = (shadowMat: Material): Builder => (env) => {
  const k = new Kit();
  const lamps: Lamp[] = [];
  const r = rng(303);
  k.box(21, 0.14, 13.4, 0, 0, 0, { c: "#4e5a75", r: 0.5, p: P.concrete, b: 0.04 });
  for (let i = 0; i < 4; i++) k.box(20, 0.012, 1.15, 0, 0.142, -3.95 + i * 2.62, { c: "#7a2f1c", r: 0.95, b: 0, sh: false });
  let n = 0;
  const tones = ["#e9edf5", "#e9edf5", "#d8c3a2", "#cfd8ea", "#f0e3cf"];
  const canopy = [HEX.orange, HEX.cyan, "#f3efe6", "#ffb26b", "#7fa8ff"];
  for (let row = 0; row < 5; row++)
    for (let i = 0; i < 10; i++) {
      const x = -8.6 + i * 1.91;
      const z = -5.25 + row * 2.62;
      const c = tones[Math.floor(r() * tones.length)];
      const a = canopy[Math.floor(r() * canopy.length)];
      k.push(x, 0.14, z, row % 2 ? Math.PI : 0);
      k.box(1.62, 1.35, 0.06, 0, 0, -0.55, { c, r: 0.7, b: 0, sh: false });
      k.box(0.06, 1.35, 1.05, -0.78, 0, -0.04, { c, r: 0.7, b: 0, sh: false });
      k.box(0.06, 1.35, 1.05, 0.78, 0, -0.04, { c, r: 0.7, b: 0, sh: false });
      k.box(1.66, 0.26, 0.05, 0, 1.12, 0.5, { c: a, r: 0.5, e: 1.35, b: 0, sh: false });
      k.box(0.8, 0.46, 0.34, (r() - 0.5) * 0.4, 0, 0.24, { c: "#22304e", r: 0.4, b: 0.03, sh: false });
      k.box(1.0, 0.56, 0.02, 0, 0.6, -0.51, { c: "#ffffff", p: r() > 0.35 ? P.screen : P.none, e: 0.1, b: 0, sh: false });
      k.pop();
      k.shade(x, z, 1.7, 1.2, 0.5, 0.55);
      n++;
    }
  if (n !== STANDS) throw new Error("stands");
  // cubierta de cerchas con lámparas y el nombre de la feria
  for (const x of [-10.2, 0, 10.2]) for (const z of [-6.5, 6.5]) if (!(x === 0 && z > 0)) k.box(0.24, 5.4, 0.24, x, 0.14, z, { c: "#9fb0cc", r: 0.35, m: 0.7 });
  for (const z of [-6.5]) for (const y of [5.4, 5.9]) k.bar([-10.4, y, z], [10.4, y, z], 0.06, { c: "#9fb0cc", r: 0.35, m: 0.7 });
  for (let i = 0; i < 26; i++) k.bar([-10.4 + i * 0.8, i % 2 ? 5.4 : 5.9, -6.5], [-9.6 + i * 0.8, i % 2 ? 5.9 : 5.4, -6.5], 0.025, { c: "#9fb0cc", r: 0.35, m: 0.7 });
  for (const x of [-10.2, 10.2]) k.bar([x, 5.5, -6.5], [x, 5.5, 6.5], 0.07, { c: "#9fb0cc", r: 0.35, m: 0.7 });
  sign(k, "INDUFORUM 2027", 0, 6.15, -6.5, 1.95, 0.18, "#2fc6da", 0, 1.9);
  for (const [x, z] of [[-6.6, -2.6], [0, -2.6], [6.6, -2.6], [-6.6, 2.7], [0, 2.7], [6.6, 2.7]]) lamps.push({ x, y: 3.7, z, c: HEX.lamp, i: 20, r: 7.5 });
  lamps.push({ x: 0, y: 6.6, z: -4.4, c: HEX.cyan, i: 12, r: 8 });

  const N = 130;
  const people = personKit(env.tier === "low").instanced(env.mat, N);
  const c = new Color();
  const w = Array.from({ length: N }, (_, i) => {
    people.setColorAt(i, c.set(clothes(r())));
    return [r(), r(), r(), Math.floor(r() * 4)];
  });
  const out = finish(env, k, shadowMat, lamps, [people]);
  out.update = ({ t }) => {
    w.forEach(([a, b, d, lane], i) => {
      const dir = d > 0.5 ? 1 : -1;
      const stop = a > 0.62; // los que se paran en un stand
      const u = stop ? b : (t * (0.008 + a * 0.012) + b) % 1;
      const z = -3.95 + lane * 2.62 + (d - 0.5) * 1.0;
      put(people, i, dir * (u * 19 - 9.5), 0.14 + (stop ? 0 : Math.abs(Math.sin(t * 6 + b * 9)) * 0.025), z, 0, stop ? (d > 0.5 ? 0 : Math.PI) + Math.sin(t * 0.4 + b * 9) * 0.5 : (dir * Math.PI) / 2, 0, 1.18);
    });
    people.instanceMatrix.needsUpdate = true;
  };
  return out;
};

/** Classy Night Society: la hoja de cálculo que se recalcula sola y el ciclo de pagos, antes (100) y después (20). */
export const classy = (shadowMat: Material): Builder => (env) => {
  const k = new Kit();
  const lamps: Lamp[] = [];
  const r = rng(404);
  k.box(17.4, 0.3, 11.2, 0, 0, 0, { c: "#2a2030", r: 0.45, p: P.panel, b: 0.08 });
  k.box(17.44, 0.05, 11.24, 0, 0.18, 0, { c: HEX.classy, e: 1.6, b: 0, sh: false });
  // cabeceras de la hoja
  const COLS = 20;
  const ROWS = 11;
  const S = 0.66;
  const x0 = -7.4;
  const z0 = -2.9;
  for (let i = 0; i < COLS; i++) k.box(S * 0.92, 0.1, S * 0.6, x0 + i * S, 0.3, z0 - S, { c: "#5a6b8f", r: 0.6, b: 0.02, sh: false });
  for (let j = 0; j < ROWS; j++) k.box(S * 0.6, 0.1, S * 0.92, x0 - S, 0.3, z0 + j * S, { c: "#5a6b8f", r: 0.6, b: 0.02, sh: false });

  // antes y después: 100 y 20
  const bz = -4.5;
  k.box(1.2, 5.2, 1.1, 0.7, 0.3, bz, { c: "#9aa1b2", r: 0.7, p: P.concrete, sh: false });
  k.box(1.42, 0.07, 1.3, 0.7, 5.5, bz, { c: "#c3c9d6", r: 0.6, sh: false });
  papers(k, 0.65, 5.57, bz, 7, 71, 1.0);
  k.box(1.2, 1.04, 1.1, 2.5, 0.3, bz, { c: HEX.orange, r: 0.4, e: 1.0, sh: false });
  k.box(1.42, 0.06, 1.3, 2.5, 1.34, bz, { c: "#ffd2a0", e: 1.8, sh: false });
  // sobres por pagar y pagados
  for (let i = 0; i < 3; i++) papers(k, -6.6 + i * 1.3, 0.3, -4.7, 6 + i * 3, 80 + i, 0.95);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 5 - i; j++) k.box(0.95, 0.08, 0.62, 4.3 + i * 1.15, 0.3 + j * 0.085, -4.6, { c: "#f2e8d8", r: 0.85, b: 0.01, sh: false });

  const tile = new Kit();
  tile.box(S * 0.92, 0.16, S * 0.92, 0, -0.08, 0, { c: "#ffffff", r: 0.55, e: 0.14, b: 0.03, sh: false });
  const T = COLS * ROWS;
  const tiles = tile.instanced(env.mat, T);
  const c = new Color();
  const manual = Array.from({ length: T }, () => new Color(["#d8cdb9", "#cbbfa9", "#e6dccb", "#b9ad98"][Math.floor(r() * 4)]).multiplyScalar(0.75));
  const ok = new Color(HEX.orange);
  const ok2 = new Color("#ffb26b");
  const rnd = Array.from({ length: T }, () => r());
  for (let i = 0; i < T; i++) tiles.setColorAt(i, manual[i]);
  lamps.push(
    { x: -5, y: 4.2, z: 0.5, c: HEX.lamp, i: 24, r: 9 }, { x: 1.5, y: 4.2, z: 0.5, c: HEX.lamp, i: 24, r: 9 },
    { x: 2.0, y: 2.6, z: -2.6, c: "#ffc890", i: 13, r: 5.5 }, { x: 0, y: 2.6, z: -5.6, c: "#ff5a4a", i: 12, r: 9 },
  );
  for (const x of [-5, 1.5]) {
    k.bar([x + (x > 0 ? 2.4 : 0), 0.3, -5.2], [x + (x > 0 ? 2.4 : 0), 5.4, -5.2], 0.06, { c: HEX.steelDark, r: 0.4, m: 0.7 });
    k.bar([x + (x > 0 ? 2.4 : 0), 5.4, -5.2], [x, 5.2, 0.4], 0.05, { c: HEX.steelDark, r: 0.4, m: 0.7 });
    k.cyl(0.55, 0.12, 0.38, x, 4.75, 0.5, { c: "#33203a", r: 0.4, m: 0.5, sh: false, seg: 26 });
    k.cyl(0.44, 0.44, 0.03, x, 4.72, 0.5, { c: "#ffd9a6", e: 11, sh: false, seg: 22 });
  }
  const person = personKit(env.tier === "low").instanced(env.mat, 2);
  put(person, 0, -8.0, 0.3, 4.6, 0, 2.3, 0, 1.8);
  put(person, 1, 5.4, 0.3, 4.4, 0, -2.2, 0, 1.8);
  person.setColorAt(0, c.set("#2f4a7a"));
  person.setColorAt(1, c.set("#e8edf6"));

  const out = finish(env, k, shadowMat, lamps, [tiles, person, beams(env, [{ x: -5, y: 4.7, z: 0.5, len: 4.3, r: 2.5, c: HEX.lamp, i: 0.12 }, { x: 1.5, y: 4.7, z: 0.5, len: 4.3, r: 2.5, c: HEX.lamp, i: 0.12 }])]);
  out.update = ({ t, near, px, pz }) => {
    if (near <= 0) return;
    const cyc = (t * 0.16) % 1; // la hoja se recalcula de izquierda a derecha
    for (let j = 0; j < ROWS; j++)
      for (let i = 0; i < COLS; i++) {
        const n = j * COLS + i;
        const x = x0 + i * S;
        const z = z0 + j * S;
        const head = (i + rnd[n] * 2.2 + j * 0.18) / (COLS + 4);
        const d = cyc * 1.9 - head;
        const turn = smooth(0, 0.14, d) * (1 - smooth(1.55, 1.75, cyc * 1.9));
        const over = Math.max(0, 1 - Math.hypot(x - px, z - pz) / 1.7);
        const up = Math.exp(-Math.pow((d - 0.07) * 14, 2)) * 0.5 + over * 0.5;
        put(tiles, n, x, 0.38 + up, z, 0, 0, turn * Math.PI, 1);
        tiles.setColorAt(n, c.copy(manual[n]).lerp(rnd[n] > 0.72 ? ok2 : ok, turn));
      }
    tiles.instanceMatrix.needsUpdate = true;
    if (tiles.instanceColor) tiles.instanceColor.needsUpdate = true;
  };
  return out;
};
export { lerp, BoxGeometry };
