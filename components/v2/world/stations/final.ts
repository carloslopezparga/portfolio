import { Color, type Material } from "three";
import { profile } from "@/content/profile";
import { Kit, P, put } from "../kit";
import { HEX, rng } from "../palette";
import { beams, clothes, container, crate, finish, pallet, personKit, truck } from "../props";
import type { Builder, Lamp } from "../types";

/** Las personas de la escena son las del perfil: si la cifra cambia allí, cambia aquí. */
export const VOLUNTEERS = profile.volunteering.find((v) => v.id === "dana")?.metric?.value ?? 0;

/** DANA: un camión, dos tráileres, coches con material y una cadena humana. Una figura por persona. */
export const dana = (shadowMat: Material): Builder => (env) => {
  const k = new Kit();
  const lamps: Lamp[] = [];
  const r = rng(97);
  k.box(21, 0.1, 12.6, 0, 0, 0.2, { c: "#5b4a3c", r: 0.72, p: P.asphalt, b: 0.05 });
  for (let i = 0; i < 26; i++) k.box(0.6 + r() * 1.6, 0.02, 0.3 + r() * 0.9, -9.6 + r() * 19, 0.095, -5 + r() * 10.4, { c: "#3f3229", r: 0.18, ry: r() * 3, b: 0, sh: false });
  // camión y dos tráileres
  truck(k, lamps, -6.6, -3.6, 0.06, "#d6532a", "#d9dee7", 4.2);
  for (const [x, c] of [[1.0, "#3b5ea6"], [8.2, "#4a7a66"]] as const) {
    k.push(x, 0.1, -3.9, -0.03);
    k.box(5.6, 2.2, 2.1, 0, 0.72, 0, { c, r: 0.6, m: 0.2, p: P.sheet, sh: false });
    k.box(5.8, 0.18, 1.8, 0, 0.54, 0, { c: HEX.rubber, r: 0.7, sh: false });
    k.box(0.06, 1.8, 1.8, -2.82, 0.9, 0, { c: "#ffcf9a", e: 1.0, b: 0, sh: false });
    for (const wx of [0.9, 1.7, 2.4]) for (const s of [-1, 1]) k.cyl(0.4, 0.4, 0.3, wx, 0.27, s * 0.88, { c: HEX.rubber, r: 0.9, rx: Math.PI / 2, seg: 18, sh: false });
    k.pop();
    k.shade(x, -3.9, 5.8, 2.2, 0.9, 0.85);
    lamps.push({ x: x - 3.4, y: 1.6, z: -3.4, c: HEX.lamp, i: 9, r: 4.5 });
  }
  // coches
  const car = (x: number, z: number, ry: number, c: string) => {
    k.push(x, 0.1, z, ry);
    k.box(2.0, 0.46, 0.95, 0, 0.2, 0, { c, r: 0.35, m: 0.35, b: 0.1, sh: false });
    k.box(1.15, 0.4, 0.84, -0.12, 0.62, 0, { c: "#0e1728", r: 0.12, m: 0.4, b: 0.12, sh: false });
    k.box(1.0, 0.05, 0.8, -0.12, 1.0, 0, { c, r: 0.35, m: 0.35, b: 0.02, sh: false });
    for (const wx of [-0.62, 0.62]) for (const s of [-1, 1]) k.cyl(0.2, 0.2, 0.16, wx, 0.12, s * 0.44, { c: HEX.rubber, r: 0.9, rx: Math.PI / 2, seg: 14, sh: false });
    for (const s of [-1, 1]) k.box(0.03, 0.1, 0.18, 1.0, 0.42, s * 0.32, { c: "#ffe2b8", e: 6, b: 0, sh: false });
    k.pop();
    k.shade(x, z, 1.9, 1.0, 0.5, 0.8, ry);
  };
  const paint = ["#c9d2e2", "#33466e", "#a34a28", "#8d93a3", "#e0dccf", "#2f5b57"];
  for (let i = 0; i < 6; i++) car(-8.6 + i * 3.3, 5.3 + (i % 2) * 0.12, (i % 2 ? 0 : 0.05) + Math.PI * (i % 3 === 0 ? 0 : 1), paint[i]);
  // material: cajas, garrafas, palas
  for (const [x, z, s] of [[-2.9, -1.5, 1], [-1.9, -1.7, 2], [4.6, -1.6, 3], [5.6, -1.4, 4]]) {
    pallet(k, x, z, 0.1 * s, 0.1);
    for (let i = 0; i < 4; i++) crate(k, x - 0.27 + (i % 2) * 0.54, 0.24 + Math.floor(i / 2) * 0.42, z, 0.5, i % 2 ? "#a87f56" : "#b58a5e", (r() - 0.5) * 0.2);
  }
  for (let i = 0; i < 12; i++) k.cyl(0.16, 0.14, 0.42, 7.6 + (i % 4) * 0.4, 0.1, -1.6 + Math.floor(i / 4) * 0.42, { c: "#7fb4d8", r: 0.2, m: 0.1, e: 0.08, seg: 10 });
  // torres de luz
  for (const [x, z, ry] of [[-9.6, 1.4, 0.5], [9.8, 1.2, -0.5], [0.6, -6.0, 0]]) {
    k.box(1.2, 0.6, 0.8, x, 0.1, z, { c: "#f0a52c", r: 0.5, b: 0.05 });
    k.bar([x, 0.6, z], [x, 5.4, z], 0.06, { c: HEX.steel, r: 0.4, m: 0.7 });
    k.push(x, 5.3, z, ry);
    for (const dx of [-0.42, 0.42]) k.box(0.7, 0.42, 0.12, dx, 0, 0.1, { c: "#fff2dc", e: 10, b: 0.02, rx: 0.4, sh: false });
    k.pop();
    lamps.push({ x: x * 0.86, y: 4.7, z: z + (z < 0 ? 1.6 : 0.4), c: "#ffe0b8", i: 34, r: 12 });
  }
  lamps.push({ x: 0, y: 3.6, z: 3.4, c: HEX.lamp, i: 16, r: 9 });

  // la gente: dos cadenas que pasan cajas y grupos que trabajan
  const N = VOLUNTEERS;
  const people = personKit(env.tier === "low").instanced(env.mat, Math.max(1, N));
  const c = new Color();
  const chainN = Math.min(N, 52);
  const chain = (u: number, line: number): [number, number] => {
    const x = -8.8 + u * 17.6;
    return [x, (line ? 2.9 : 0.35) + Math.sin(u * 7 + line * 1.7) * 0.75];
  };
  const spots: [number, number, number, number, number][] = [];
  for (let i = 0; i < N; i++) {
    people.setColorAt(i, c.set(i % 4 === 0 ? HEX.orange : clothes(r())));
    if (i < chainN) {
      const line = i < chainN / 2 ? 0 : 1;
      const u = (i % (chainN / 2)) / (chainN / 2 - 1);
      const [x, z] = chain(u, line);
      spots.push([x, z, i % 2 ? 0.35 : Math.PI - 0.35, r(), 0]);
    } else spots.push([-9 + r() * 18, [-2.2, 1.7, 4.2][i % 3] + (r() - 0.5) * 0.7, r() * 6.28, r(), 1]);
    k.shade(spots[i][0], spots[i][1], 0.26, 0.26, 0.24, 0.6);
  }
  const bk = new Kit();
  bk.box(0.42, 0.32, 0.36, 0, 0, 0, { c: "#b98c5c", r: 0.8, b: 0.02, sh: false });
  bk.box(0.43, 0.05, 0.1, 0, 0.14, 0, { c: HEX.orange, r: 0.5, e: 0.5, b: 0, sh: false });
  const NB = 18;
  const boxes = bk.instanced(env.mat, NB);
  const out = finish(env, k, shadowMat, lamps, [people, boxes]);
  out.update = ({ t }) => {
    for (let i = 0; i < N; i++) {
      const [x, z, ry, p, free] = spots[i];
      const bend = free ? 0.16 + Math.abs(Math.sin(t * 1.7 + p * 9)) * 0.3 : Math.sin(t * 2.2 + x * 1.4) * 0.05;
      put(people, i, x, 0.1, z, free ? bend : 0, ry + (free ? 0 : Math.sin(t * 1.9 + x * 0.9) * 0.35), free ? 0 : bend, 1.42);
    }
    people.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < NB; i++) {
      const line = i % 2;
      const u = (t * 0.035 + i / NB) % 1;
      const [x, z] = chain(line ? 1 - u : u, line);
      const hop = Math.abs(Math.sin(u * Math.PI * (chainN / 2 - 1)));
      put(boxes, i, x, 0.66 + hop * 0.12, z + 0.26, 0, u * 9, 0, u < 0.02 || u > 0.98 ? 0.001 : 1);
    }
    boxes.instanceMatrix.needsUpdate = true;
  };
  return out;
};

/** El muelle: amanece y la última plaza de la línea está libre. */
export const muelle = (shadowMat: Material): Builder => (env) => {
  const k = new Kit();
  const lamps: Lamp[] = [];
  k.box(15.5, 0.5, 8.2, 1.4, 0, 0, { c: "#5a667e", r: 0.62, p: P.concrete, b: 0.05 });
  for (let i = 0; i < 19; i++) k.box(0.42, 0.012, 0.26, -5.8 + i * 0.8, 0.502, 3.85, { c: i % 2 ? "#141a26" : HEX.orange, r: 0.7, b: 0, sh: false });
  for (let i = 0; i < 6; i++) k.cyl(0.17, 0.2, 0.42, -5.4 + i * 2.7, 0.5, 3.4, { c: "#1b2436", r: 0.5, m: 0.5, seg: 16, sh: false });
  // plaza libre: marco encendido en el suelo y su +
  const px = 4.2;
  const pz = 0.2;
  for (const [x, z, w, d] of [[0, -2, 4.0, 0.09], [0, 2, 4.0, 0.09], [-2, 0, 0.09, 4.0], [2, 0, 0.09, 4.0]]) k.box(w, 0.03, d, px + x, 0.5, pz + z, { c: HEX.orange, e: 4.2, b: 0, sh: false });
  for (const [x, z] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) k.box(0.3, 0.05, 0.3, px + x, 0.5, pz + z, { c: "#ffd2a0", e: 4, b: 0, sh: false });
  // el bloque que falta, en alambre: la operación de quien lee
  const wire = new Kit();
  const W = 1.05;
  for (const a of [-W, W])
    for (const b of [-W, W]) {
      wire.bar([a, -W, b], [a, W, b], 0.035, { c: HEX.orange, e: 4.2, seg: 6 });
      wire.bar([-W, a, b], [W, a, b], 0.035, { c: HEX.orange, e: 4.2, seg: 6 });
      wire.bar([a, b, -W], [a, b, W], 0.035, { c: HEX.orange, e: 4.2, seg: 6 });
      for (const c of [-W, W]) wire.box(0.16, 0.16, 0.16, a, b - 0.08, c, { c: "#ffd2a0", e: 5, b: 0, sh: false });
    }
  wire.box(0.5, 0.5, 0.5, 0, -0.25, 0, { c: "#2a1a14", r: 0.3, m: 0.4, sh: false });
  for (const [x, z, w, d] of [[0, 0.252, 0.36, 0.01], [0, -0.252, 0.36, 0.01], [0.252, 0, 0.01, 0.36], [-0.252, 0, 0.01, 0.36]]) wire.box(w, 0.3, d, x, -0.15, z, { c: HEX.orange, e: 3, b: 0, sh: false });
  const ghost = wire.mesh(env.mat);
  ghost.position.set(px, 2.4, pz);
  // foco
  k.box(0.22, 6.6, 0.22, px - 3.1, 0.5, -3.0, { c: "#33466e", r: 0.45, m: 0.6, sh: false });
  k.bar([px - 3.1, 7.0, -3.0], [px, 7.0, -0.4], 0.07, { c: "#33466e", r: 0.45, m: 0.6 });
  k.cyl(0.6, 0.14, 0.42, px, 6.45, -0.3, { c: "#23345a", r: 0.35, m: 0.55, seg: 28, sh: false });
  k.cyl(0.48, 0.48, 0.03, px, 6.42, -0.3, { c: "#ffd9a6", e: 12, seg: 24, sh: false });
  lamps.push({ x: px, y: 5.8, z: 0.2, c: "#ffc890", i: 46, r: 10 }, { x: px, y: 2.0, z: 1.8, c: HEX.orange, i: 13, r: 6 });
  // contenedores y grúa de muelle
  container(k, -9.6, 0, -4.8, "#27457f", 0.05, 6);
  container(k, -9.3, 2.52, -4.9, "#a34a28", -0.03, 6);
  container(k, -10.4, 0, -7.6, "#2f5b57", 0.02, 6);
  container(k, 12.8, 0, -5.4, "#a34a28", -0.08, 6);
  container(k, 13.3, 0, -8.1, "#33466e", 0.04, 6);
  container(k, 13.0, 2.52, -8.0, "#8d93a3", 0.0, 6);
  const gx = -8.0;
  for (const [a, b] of [[-1.4, -1.6], [1.4, -1.6], [-1.4, 1.6], [1.4, 1.6]]) k.bar([gx + a, 0, -13 + b], [gx + a * 0.7, 11, -13 + b * 0.8], 0.16, { c: "#c4532d", r: 0.5, m: 0.3 });
  k.box(3.4, 0.7, 3.4, gx, 10.8, -13, { c: "#c4532d", r: 0.5, m: 0.3, sh: false });
  k.bar([gx - 4, 11.6, -13], [gx + 13, 12.6, -13], 0.16, { c: "#c4532d", r: 0.5, m: 0.3 });
  k.bar([gx, 11.2, -13], [gx, 15.4, -13], 0.12, { c: "#c4532d", r: 0.5, m: 0.3 });
  k.bar([gx, 15.4, -13], [gx + 11, 12.5, -13], 0.05, { c: "#c4532d", r: 0.5 });
  k.bar([gx, 15.4, -13], [gx - 4, 11.6, -13], 0.05, { c: "#c4532d", r: 0.5 });
  k.bar([gx + 10, 12.4, -13], [gx + 10, 7.6, -13], 0.03, { c: "#1b2436" });
  // una persona esperando el siguiente turno
  const person = personKit(env.tier === "low").instanced(env.mat, 1);
  put(person, 0, px - 3.0, 0.5, pz + 1.9, 0, 2.3, 0, 1.9);
  person.setColorAt(0, new Color("#e8edf6"));
  const out = finish(env, k, shadowMat, lamps, [ghost, person, beams(env, [{ x: px, y: 6.4, z: -0.2, len: 5.7, r: 2.7, c: "#ffc890", i: 0.2 }])]);
  out.update = ({ t }) => {
    ghost.rotation.set(Math.sin(t * 0.4) * 0.08, t * 0.35, 0);
    ghost.position.y = 2.4 + Math.sin(t * 0.9) * 0.12;
  };
  return out;
};
