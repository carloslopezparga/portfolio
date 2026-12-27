import { Group, type Material, type Mesh } from "three";
import { Kit, P, put } from "../kit";
import { LINE_Y } from "../line";
import { clamp01, HEX, lerp, rng, smooth } from "../palette";
import { beams, clothes, finish, papers, personKit } from "../props";
import { TASK } from "../task";
import type { Builder, Lamp } from "../types";
import { Color } from "three";

const GAP = 2.4;
const SPEED = 0.9;
const AX = -7;
const BX = 0;
const CX = 7;

/** «Cómo trabajo»: el arco que detecta, el brazo que automatiza y la báscula que mide. La tarea elegida pasa por los tres. */
export const linea = (shadowMat: Material): Builder => (env) => {
  const k = new Kit();
  const lamps: Lamp[] = [];
  const r = rng(31);

  // losa con bandas de seguridad
  k.box(25, 0.12, 9.4, 0, 0, -0.4, { c: "#59647a", r: 0.62, p: P.concrete, b: 0.03 });
  for (const z of [4.0, -4.8]) for (let i = 0; i < 31; i++) k.box(0.42, 0.012, 0.3, -12 + i * 0.8, 0.122, z, { c: i % 2 ? "#141a26" : HEX.orange, r: 0.7, b: 0, sh: false });

  // pórtico del que cuelgan las lámparas
  for (const x of [-11.6, -3.6, 3.6, 11.6]) {
    k.box(0.26, 7.9, 0.26, x, 0.12, -4.2, { c: "#33466e", r: 0.45, m: 0.6 });
    k.box(0.5, 0.16, 0.5, x, 0.12, -4.2, { c: HEX.steelDark, r: 0.5, m: 0.6 });
    k.bar([x, 7.9, -4.2], [x, 7.9, 1.2], 0.09, { c: "#33466e", r: 0.45, m: 0.6 });
    k.bar([x, 6.6, -4.2], [x, 7.9, -2.6], 0.05, { c: "#33466e", r: 0.45, m: 0.6 });
  }
  for (const z of [-4.2, 1.2]) for (const y of [7.72, 8.1]) k.bar([-11.8, y, z], [11.8, y, z], 0.06, { c: "#33466e", r: 0.45, m: 0.6 });
  for (let i = 0; i < 24; i++) k.bar([-11.6 + i * 0.97, 7.72, 1.2], [-11.6 + (i + 1) * 0.97, 8.1, 1.2], 0.025, { c: "#33466e", r: 0.45, m: 0.6 });
  for (const [x, c, i] of [[AX + 2.4, HEX.lamp, 36], [BX + 1.9, "#ffd2a0", 40], [CX + 2.7, HEX.lamp, 34]] as const) {
    k.bar([x, 7.7, 1.2], [x, 6.52, 1.2], 0.02, { c: "#18202f" });
    k.cyl(0.62, 0.12, 0.42, x, 6.1, 1.2, { c: "#23345a", r: 0.35, m: 0.55, sh: false, seg: 28 });
    k.cyl(0.5, 0.5, 0.03, x, 6.07, 1.2, { c: "#ffd9a6", e: 12, sh: false, seg: 24 });
    lamps.push({ x, y: 5.7, z: 1.2, c, i, r: 10.5 });
  }

  // A · arco de detección
  for (const z of [-1.35, 1.35]) {
    k.box(1.15, 3.5, 0.5, AX, 0.12, z, { c: "#2b3f6b", r: 0.4, m: 0.45, p: P.panel, b: 0.06 });
    k.box(0.07, 2.9, 0.06, AX - 0.35, 0.5, z - Math.sign(z) * 0.27, { c: HEX.cyan, e: 6, b: 0, sh: false });
    k.box(0.07, 2.9, 0.06, AX + 0.35, 0.5, z - Math.sign(z) * 0.27, { c: HEX.cyan, e: 6, b: 0, sh: false });
  }
  k.box(1.5, 0.75, 3.4, AX, 3.5, 0, { c: "#2b3f6b", r: 0.4, m: 0.45, p: P.panel, b: 0.08, sh: false });
  k.box(1.52, 0.1, 3.42, AX, 3.62, 0, { c: HEX.cyan, e: 2.4, b: 0, sh: false });
  k.box(2.0, 1.15, 0.12, AX, 4.35, 0.9, { c: "#0a1322", r: 0.25, m: 0.3, sh: false, rx: -0.12 });
  k.box(1.82, 0.98, 0.02, AX, 4.43, 0.975, { c: "#ffffff", p: P.screen, r: 0.3, sh: false, rx: -0.12, b: 0 });
  k.box(0.9, 1.7, 0.8, AX - 2.1, 0.12, -2.6, { c: "#33466e", r: 0.45, m: 0.5, p: P.panel });
  for (let i = 0; i < 4; i++) k.box(0.1, 0.1, 0.03, AX - 2.35 + i * 0.17, 1.45, -2.18, { c: i === 1 ? HEX.orange : HEX.cyan, e: 4, b: 0.01, sh: false });
  lamps.push({ x: AX, y: 2.0, z: 0.5, c: HEX.cyan, i: 13, r: 5.5 });
  papers(k, AX - 3.6, 0.12, 2.5, 13, 61, 0.9);
  papers(k, AX - 2.7, 0.12, 2.8, 8, 63, 0.9);

  // B · celda del brazo
  k.box(2.5, 0.42, 2.3, BX, 0.12, -2.7, { c: "#3a4d78", r: 0.5, m: 0.4, p: P.panel });
  k.cyl(0.72, 0.62, 0.36, BX, 0.54, -2.7, { c: HEX.steelDark, r: 0.4, m: 0.7, sh: false, seg: 32 });
  for (const s of [-1, 1]) {
    k.box(1.0, 1.5, 0.7, BX + s * 2.6, 0.12, -3.2, { c: "#33466e", r: 0.45, m: 0.5, p: P.panel });
    k.box(0.72, 0.5, 0.03, BX + s * 2.6, 0.95, -2.84, { c: "#ffffff", p: P.screen, b: 0, sh: false });
    k.cyl(0.07, 0.07, 0.5, BX + s * 2.95, 1.62, -3.2, { c: s > 0 ? HEX.orange : "#54e08a", e: 3.2, sh: false, seg: 12 });
    for (let i = 0; i < 4; i++) k.cyl(0.05, 0.05, 1.05, BX + s * (1.7 + i * 0.75), 0.12, 2.3, { c: "#e8c34a", r: 0.5, seg: 8 });
    k.bar([BX + s * 1.7, 1.12, 2.3], [BX + s * 3.95, 1.12, 2.3], 0.035, { c: "#e8c34a", r: 0.5 });
    k.bar([BX + s * 1.7, 0.7, 2.3], [BX + s * 3.95, 0.7, 2.3], 0.03, { c: "#e8c34a", r: 0.5 });
  }

  // C · báscula y cuadrante
  k.box(2.4, 0.16, 1.5, CX, LINE_Y - 0.1, 0, { c: HEX.steel, r: 0.3, m: 0.85, p: P.panel, sh: false });
  k.box(1.9, LINE_Y - 0.2, 1.2, CX, 0.12, 0, { c: "#2b3f6b", r: 0.45, m: 0.45 });
  k.box(0.5, 2.7, 0.5, CX, 0.12, -2.2, { c: "#2b3f6b", r: 0.4, m: 0.45, p: P.panel });
  k.cyl(1.38, 1.38, 0.34, CX, 3.9, -2.2, { c: "#1c2944", r: 0.35, m: 0.5, rx: Math.PI / 2, seg: 48, sh: false });
  k.ring(1.34, 0.07, CX, 4.07, -2.02, { c: HEX.steel, r: 0.25, m: 0.9 });
  k.cyl(1.2, 1.2, 0.02, CX, 4.06, -2.02, { c: "#efe6d6", r: 0.8, rx: Math.PI / 2, seg: 48, e: 0.35, sh: false });
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * (1.22 - (i / 10) * 1.44);
    k.box(0.045, i % 5 ? 0.14 : 0.24, 0.02, CX + Math.cos(a) * 1.02, 4.07 + Math.sin(a) * 1.02 - (i % 5 ? 0.07 : 0.12), -1.99, { c: i < 3 ? HEX.orange : "#1c2433", rz: a - Math.PI / 2, b: 0, sh: false, e: i < 3 ? 1.2 : 0 });
  }
  for (let i = 0; i < 6; i++) k.box(0.42, 0.12, 0.05, CX + 1.9, 1.0 + i * 0.24, -2.1, { c: i < 4 ? HEX.cyan : "#26344f", e: i < 4 ? 3.4 : 0, b: 0.01, sh: false });
  k.box(0.7, 2.3, 0.3, CX + 1.9, 0.12, -2.3, { c: "#33466e", r: 0.45, m: 0.5 });
  for (const [x, z] of [[10.4, 2.2], [11.3, 1.5]]) for (let c = 0; c < 2; c++) k.box(0.62, 0.62, 0.62, x, 0.12 + c * 0.66, z, { c: HEX.cyan, e: 1.0, r: 0.3, b: 0.06, ry: c * 0.12 });
  lamps.push({ x: 10.8, y: 1.6, z: 2.6, c: HEX.cyan, i: 5, r: 4 });

  // brazo articulado
  const arm = new Kit();
  arm.cyl(0.5, 0.44, 0.62, 0, 0, 0, { c: HEX.orange, r: 0.35, m: 0.25, sh: false, seg: 28 });
  arm.box(0.34, 0.86, 0.62, -0.32, 0.45, 0, { c: HEX.orange, r: 0.35, m: 0.25, b: 0.08, sh: false });
  arm.box(0.34, 0.86, 0.62, 0.32, 0.45, 0, { c: HEX.orange, r: 0.35, m: 0.25, b: 0.08, sh: false });
  const L1 = 2.15;
  const L2 = 2.05;
  const link = (len: number, w: number) => {
    const q = new Kit();
    q.cyl(w * 0.8, w * 0.8, w * 1.9, 0, -w * 0.95, 0, { c: "#1b2436", r: 0.4, m: 0.7, rz: Math.PI / 2, sh: false, seg: 24 });
    q.box(w * 1.15, len, w * 1.3, 0, 0, 0, { c: HEX.orange, r: 0.35, m: 0.25, b: 0.09, sh: false });
    q.box(w * 0.5, len * 0.62, w * 1.34, 0, len * 0.2, 0, { c: "#1b2436", r: 0.5, m: 0.4, b: 0.02, sh: false });
    q.cyl(w * 0.66, w * 0.66, w * 1.6, 0, len - w * 0.8, 0, { c: "#1b2436", r: 0.4, m: 0.7, rz: Math.PI / 2, sh: false, seg: 24 });
    return q;
  };
  const hand = new Kit();
  hand.cyl(0.17, 0.2, 0.34, 0, -0.34, 0, { c: "#1b2436", r: 0.4, m: 0.7, sh: false, seg: 20 });
  hand.box(0.72, 0.1, 0.3, 0, -0.44, 0, { c: HEX.steel, r: 0.3, m: 0.8, sh: false });
  for (const s of [-1, 1]) hand.box(0.08, 0.42, 0.26, s * 0.34, -0.84, 0, { c: HEX.steel, r: 0.3, m: 0.8, sh: false });
  hand.box(0.2, 0.05, 0.2, 0, -0.5, 0, { c: HEX.cyan, e: 6, b: 0, sh: false });
  const turret = new Group();
  const upper = new Group();
  const fore = new Group();
  const wrist = new Group();
  turret.position.set(BX, 0.9, -2.7);
  upper.position.set(0, 1.05, 0);
  fore.position.set(0, L1, 0);
  wrist.position.set(0, L2, 0);
  turret.add(arm.mesh(env.mat), upper);
  upper.add(link(L1, 0.36).mesh(env.mat), fore);
  fore.add(link(L2, 0.28).mesh(env.mat), wrist);
  wrist.add(hand.mesh(env.mat));
  const reach = (x: number, y: number, z: number) => {
    // cinemática inversa de dos eslabones en el plano vertical que mira al objetivo
    const dx = x - BX;
    const dz = z + 2.7;
    turret.rotation.y = Math.atan2(dx, dz);
    const R = Math.min(L1 + L2 - 0.02, Math.max(0.9, Math.hypot(Math.hypot(dx, dz), y - 1.95)));
    const a = Math.atan2(Math.hypot(dx, dz), y - 1.95);
    const c1 = Math.acos(clamp01((L1 * L1 + R * R - L2 * L2) / (2 * L1 * R)));
    const c2 = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + L2 * L2 - R * R) / (2 * L1 * L2))));
    upper.rotation.x = a - c1;
    fore.rotation.x = Math.PI - c2;
    wrist.rotation.x = Math.PI - (upper.rotation.x + fore.rotation.x) + Math.PI;
  };

  // aguja
  const needle = new Kit();
  needle.box(0.05, 1.05, 0.03, 0, -0.14, 0, { c: "#d63a12", r: 0.5, b: 0.01, sh: false, e: 0.8 });
  needle.cyl(0.1, 0.1, 0.06, 0, -0.03, 0, { c: "#1c2433", rx: Math.PI / 2, sh: false, seg: 16 });
  const nd = needle.mesh(env.mat);
  nd.position.set(CX, 4.07, -1.95);

  // hoja de láser
  const laser = new Kit();
  laser.box(0.03, 0.02, 2.2, 0, 0, 0, { c: HEX.cyan, e: 8, b: 0, sh: false });
  const beam = laser.mesh(env.mat, false);
  beam.position.set(AX, 1.4, 0);

  // lo que pasa por la cinta en este tramo
  const pk = new Kit();
  pk.box(0.6, 0.1, 0.78, 0, 0, 0, { c: HEX.paper, r: 0.9, b: 0.01, sh: false });
  pk.box(0.56, 0.1, 0.76, 0.04, 0.1, 0.02, { c: "#d9c6a5", r: 0.9, b: 0.01, ry: 0.2, sh: false });
  pk.box(0.58, 0.12, 0.74, -0.03, 0.2, -0.02, { c: HEX.paper, r: 0.9, b: 0.01, ry: -0.24, sh: false });
  const ck = new Kit();
  ck.box(0.56, 0.56, 0.56, 0, 0, 0, { c: "#1d2b45", r: 0.3, m: 0.5, b: 0.05, sh: false });
  for (const [x, z, w, d] of [[0, 0.282, 0.38, 0.012], [0, -0.282, 0.38, 0.012], [0.282, 0, 0.012, 0.38], [-0.282, 0, 0.012, 0.38]]) ck.box(w, 0.32, d, x, 0.12, z, { c: HEX.cyan, e: 3.4, b: 0, sh: false });
  ck.box(0.32, 0.012, 0.32, 0, 0.562, 0, { c: HEX.cyan, e: 3.4, b: 0, sh: false });
  const N = 13;
  const ps = pk.instanced(env.mat, N);
  const cs = ck.instanced(env.mat, N);

  // la tarea que mete la visita: caja naranja que sale convertida en bloque
  const tk = new Kit();
  tk.box(0.95, 0.72, 0.95, 0, 0, 0, { c: "#b06a35", r: 0.75, b: 0.03, sh: false });
  tk.box(0.98, 0.07, 0.24, 0, 0.67, 0, { c: HEX.orange, e: 1.6, b: 0, sh: false });
  tk.box(0.24, 0.5, 0.98, 0, 0.1, 0, { c: HEX.orange, e: 1.1, b: 0, sh: false });
  papers(tk, 0.05, 0.72, 0, 5, 91, 0.8);
  const task: Mesh = tk.mesh(env.mat);
  const dk = new Kit();
  dk.box(0.86, 0.86, 0.86, 0, 0, 0, { c: "#3a2016", r: 0.28, m: 0.5, b: 0.07, sh: false });
  for (const [x, z, w, d] of [[0, 0.432, 0.6, 0.014], [0, -0.432, 0.6, 0.014], [0.432, 0, 0.014, 0.6], [-0.432, 0, 0.014, 0.6]]) dk.box(w, 0.52, d, x, 0.17, z, { c: HEX.orange, e: 3.6, b: 0, sh: false });
  dk.box(0.52, 0.014, 0.52, 0, 0.862, 0, { c: HEX.orange, e: 3.6, b: 0, sh: false });
  const done: Mesh = dk.mesh(env.mat);
  task.visible = done.visible = false;

  // gente de la planta
  const people = personKit(env.tier === "low").instanced(env.mat, 5);
  const c = new Color();
  [[-4.6, 2.6, 2.6], [3.1, -1.4, 0.4], [9.4, 2.9, -2.4], [-10.6, 1.9, 1.2], [5.0, 3.2, 3.0]].forEach(([x, z, ry], i) => {
    put(people, i, x, 0.12, z, 0, ry, 0, 1.75);
    people.setColorAt(i, c.set(clothes(r())));
    k.shade(x, z, 0.35, 0.35, 0.3, 0.7);
  });

  const out = finish(env, k, shadowMat, lamps, [
    turret, nd, beam, ps, cs, task, done, people,
    beams(env, [
      { x: AX + 2.4, y: 6.05, z: 1.2, len: 5.9, r: 2.7, c: HEX.lamp, i: 0.13 },
      { x: BX + 1.9, y: 6.05, z: 1.2, len: 5.9, r: 2.7, c: HEX.lamp, i: 0.16 },
      { x: CX + 2.7, y: 6.05, z: 1.2, len: 5.9, r: 2.7, c: HEX.lamp, i: 0.13 },
    ]),
  ]);

  let started = -99;
  let nv = 0.8;
  let phase = 3;
  out.act = (name) => {
    if (name === "task") started = -1;
  };
  out.update = ({ t }) => {
    if (started === -1) started = t;
    const e = t - started;
    const on = e >= 0 && e < TASK.end;
    const off = (t * SPEED) % GAP;
    const ph0 = e < TASK.detect ? 0 : e < TASK.automate + 0.5 ? 1 : e < TASK.measure + 0.3 ? 2 : 3;
    if (started > -90 && ph0 !== phase) env.emit("task", (phase = ph0));
    // la tarea: avanza, se para en cada puesto y sigue
    let tx = -99;
    if (on) {
      const pts: [number, number][] = [[0, -12.4], [TASK.detect, AX], [TASK.detect + 0.9, AX], [TASK.automate, BX], [TASK.automate + 1.2, BX], [TASK.measure, CX], [TASK.measure + 1.0, CX], [TASK.end, 12.6]];
      for (let i = 0; i < pts.length - 1; i++) if (e >= pts[i][0] && e <= pts[i + 1][0]) tx = lerp(pts[i][1], pts[i + 1][1], smooth(pts[i][0], pts[i + 1][0], e));
    }
    const made = e > TASK.automate + 0.65;
    task.visible = on && !made;
    done.visible = on && made;
    const m = made ? done : task;
    m.position.set(tx, LINE_Y - 0.02, 0);
    const pop = made ? 1 + 0.35 * Math.exp(-(e - TASK.automate - 0.65) * 5) * Math.cos((e - TASK.automate - 0.65) * 16) : 1;
    m.scale.setScalar(pop);

    for (let i = 0; i < N; i++) {
      const x = -13.2 + i * GAP + off * 1;
      const near = on && Math.abs(x - tx) < 1.5 ? 0.0001 : 1;
      const edge = clamp01((x + 12.6) * 3) * clamp01((12.6 - x) * 3);
      put(ps, i, x, LINE_Y - 0.02, 0, 0, ((i * 7 + Math.floor((t * SPEED) / GAP) * 0) % 5) * 0.12 - 0.2, 0, x < BX ? near * edge + 0.0001 : 0.0001);
      put(cs, i, x, LINE_Y - 0.02, 0, 0, 0, 0, x >= BX ? near * edge * (1 + 0.25 * Math.exp(-(x - BX) * 5)) + 0.0001 : 0.0001);
    }
    ps.instanceMatrix.needsUpdate = cs.instanceMatrix.needsUpdate = true;

    // brazo: baja cuando llega algo, toca y se retira
    const ph = on && Math.abs(tx - BX) < 0.05 ? clamp01((e - TASK.automate) / 1.2) : ((off / GAP + 0.42) % 1);
    const dip = Math.exp(-Math.pow((ph - 0.42) * 5.2, 2));
    const sway = Math.sin(ph * Math.PI * 2) * (1 - dip) * 1.15;
    reach(BX + sway, lerp(3.55, LINE_Y + (on && Math.abs(tx - BX) < 2 ? 1.72 : 1.5), dip), lerp(-0.7, 0, dip));

    beam.position.y = LINE_Y + 0.05 + (0.5 + 0.5 * Math.sin(t * 2.6)) * 2.0;
    beam.position.x = AX + Math.sin(t * 1.3) * 0.22;
    const goal = on && e > TASK.measure ? 0.16 : 0.62 + Math.sin(t * 0.7) * 0.1;
    nv += (goal - nv) * 0.06;
    nd.rotation.z = Math.PI * (1.22 - (1 - nv) * 1.44) - Math.PI / 2;
  };
  return out;
};
