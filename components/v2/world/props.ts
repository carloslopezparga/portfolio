import { Group, Mesh, PlaneGeometry, ConeGeometry, InstancedMesh, Color, type Material } from "three";
import { Kit, P, put } from "./kit";
import { HEX, rng } from "./palette";
import type { Built, Env, Lamp } from "./types";

/** Cierra una parada: malla única + sombras de contacto. */
export function finish(env: Env, k: Kit, shadowMat: Material, lamps: Lamp[], extra: Group["children"] = []): Built & { group: Group } {
  const group = new Group();
  group.add(k.mesh(env.mat));
  const s = k.shadowMesh(shadowMat);
  if (s) group.add(s);
  extra.forEach((o) => group.add(o));
  return { group, lamps };
}

export function lampPost(k: Kit, lamps: Lamp[], x: number, z: number, h = 5, dir = 1, power = 1) {
  k.cyl(0.16, 0.12, 0.35, x, 0, z, { c: HEX.steelDark, r: 0.5, m: 0.6, seg: 12 });
  k.cyl(0.06, 0.045, h, x, 0.3, z, { c: HEX.steelDark, r: 0.45, m: 0.7, seg: 10, sh: false });
  k.bar([x, h + 0.25, z], [x + 0.9 * dir, h + 0.5, z], 0.035, { c: HEX.steelDark, r: 0.4, m: 0.7 });
  k.box(0.7, 0.09, 0.26, x + 1.1 * dir, h + 0.44, z, { c: HEX.steelDark, r: 0.4, m: 0.7 });
  k.box(0.56, 0.03, 0.18, x + 1.1 * dir, h + 0.41, z, { c: HEX.lamp, e: 9, b: 0 });
  lamps.push({ x: x + 1.1 * dir, y: h + 0.2, z, c: HEX.lamp, i: 20 * power, r: 10 });
}

export function pallet(k: Kit, x: number, z: number, ry = 0, y = 0) {
  k.push(x, y, z, ry);
  for (const dz of [-0.42, 0, 0.42]) k.box(1.2, 0.09, 0.12, 0, 0, dz, { c: HEX.wood, r: 0.9, b: 0.01, sh: dz === 0 && y === 0 });
  for (let i = 0; i < 5; i++) k.box(0.18, 0.045, 1.0, -0.5 + i * 0.25, 0.09, 0, { c: HEX.wood, r: 0.9, b: 0.01, sh: false });
  k.pop();
}

/** Montón de papeles: capas giradas unos grados, con gomas y alguna hoja que se sale. */
export function papers(k: Kit, x: number, y: number, z: number, n: number, seed: number, s = 1) {
  const r = rng(seed);
  let h = y;
  for (let i = 0; i < n; i++) {
    const t = 0.05 + r() * 0.12;
    k.box(0.62 * s, t, 0.84 * s, x + (r() - 0.5) * 0.09, h, z + (r() - 0.5) * 0.09, { c: r() < 0.16 ? "#d9b38a" : r() < 0.12 ? "#9fb4d8" : HEX.paper, r: 0.92, ry: (r() - 0.5) * 0.5, b: 0.008, sh: i === 0 && y < 0.01 });
    h += t;
  }
  return h;
}

export function crate(k: Kit, x: number, y: number, z: number, s: number, c: string, ry = 0) {
  k.box(s, s * 0.8, s, x, y, z, { c, r: 0.7, ry, b: 0.03 * s });
  k.box(s * 1.02, s * 0.07, s * 1.02, x, y + s * 0.62, z, { c: "#c9a77c", r: 0.8, ry, b: 0, sh: false });
}

export function container(k: Kit, x: number, y: number, z: number, c: string, ry = 0, len = 6) {
  k.push(x, y, z, ry);
  k.box(len, 2.5, 2.3, 0, 0, 0, { c, r: 0.62, m: 0.25, p: P.sheet, b: 0.05 });
  for (const dx of [-len / 2, len / 2]) for (const dz of [-1.12, 1.12]) k.box(0.18, 2.6, 0.18, dx, 0, dz, { c, r: 0.55, m: 0.4, sh: false });
  k.pop();
}

export function truck(k: Kit, lamps: Lamp[], x: number, z: number, ry: number, c: string, box = "#d8dde6", len = 4.6, lightsOn = true) {
  k.push(x, 0, z, ry);
  k.box(len, 2.25, 2.0, -0.9, 0.75, 0, { c: box, r: 0.55, m: 0.1, p: P.panel, sh: false });
  k.box(len + 2.1, 0.22, 1.7, -0.1, 0.55, 0, { c: HEX.rubber, r: 0.7, sh: false });
  const f = len / 2 - 0.9;
  k.box(1.7, 1.25, 1.95, f + 1.0, 0.55, 0, { c, r: 0.35, m: 0.35, b: 0.1, sh: false });
  k.box(1.35, 0.85, 1.85, f + 0.86, 1.7, 0, { c, r: 0.35, m: 0.35, b: 0.14, sh: false });
  k.box(0.06, 0.6, 1.55, f + 1.52, 1.82, 0, { c: "#0a1424", r: 0.08, m: 0.4, b: 0.02, sh: false });
  for (const s of [-1, 1]) {
    k.box(0.75, 0.5, 0.03, f + 0.9, 1.88, s * 0.93, { c: "#0a1424", r: 0.08, m: 0.4, b: 0.01, sh: false });
    k.box(0.05, 0.17, 0.32, f + 1.86, 0.85, s * 0.68, { c: "#ffe2b8", e: lightsOn ? 9 : 0.4, b: 0.02, sh: false });
    k.box(0.05, 0.14, 0.2, -len / 2 - 0.92, 0.85, s * 0.8, { c: "#ff2a1c", e: lightsOn ? 4 : 0.4, b: 0.01, sh: false });
    for (const wx of [f + 0.95, -len / 2 + 0.1, -len / 2 + 1.0]) {
      k.cyl(0.42, 0.42, 0.3, wx, 0.42 - 0.15, s * 0.86, { c: HEX.rubber, r: 0.9, rx: Math.PI / 2, seg: 18, sh: false });
      k.cyl(0.2, 0.2, 0.33, wx, 0.42 - 0.165, s * 0.86, { c: HEX.steel, r: 0.35, m: 0.8, rx: Math.PI / 2, seg: 12, sh: false });
    }
  }
  k.pop();
  k.shade(x, z, (len + 2.4) * Math.abs(Math.cos(ry)) + 2 * Math.abs(Math.sin(ry)), (len + 2.4) * Math.abs(Math.sin(ry)) + 2 * Math.abs(Math.cos(ry)), 0.9, 0.9);
  if (lightsOn) {
    const cx = x + Math.cos(ry) * (f + 4.2);
    const cz = z - Math.sin(ry) * (f + 4.2);
    lamps.push({ x: cx, y: 0.9, z: cz, c: "#ffdcae", i: 7, r: 6 });
  }
}

/** Figura de maqueta: cuerpo y cabeza. Se usa instanciada: cada una es una persona contada. */
export function personKit(low: boolean) {
  const k = new Kit();
  const seg = low ? 6 : 9;
  k.cyl(0.13, 0.085, 0.34, 0, 0, 0, { c: "#ffffff", r: 0.8, seg, sh: false });
  k.cyl(0.15, 0.12, 0.34, 0, 0.32, 0, { c: "#ffffff", r: 0.75, seg, sh: false });
  k.ball(0.1, 0, 0.79, 0, { c: "#e9bd97", r: 0.6, seg: low ? 6 : 9 });
  return k;
}

const CLOTHES = ["#c94f35", "#d9d3c4", "#2f4a7a", "#3b3f4d", "#e0a04b", "#5b7f86", "#8c3f58", "#1f2937", "#b9c3d3"];
export const clothes = (r: number) => CLOTHES[Math.floor(r * CLOTHES.length) % CLOTHES.length];

export function steam(env: Env, x: number, y: number, z: number, w: number, h: number) {
  const m = new Mesh(new PlaneGeometry(1, 1).translate(0, 0.5, 0), env.steam);
  m.position.set(x, y, z);
  m.scale.set(w, h, 1);
  m.renderOrder = 8;
  m.frustumCulled = false;
  return m;
}

/** Haces de luz instanciados: vértice arriba, abierto hacia abajo (uv.y = 1 en el foco). */
export function beams(env: Env, list: { x: number; y: number; z: number; len: number; r: number; c: string; i: number; rx?: number; rz?: number }[]) {
  const g = new ConeGeometry(1, 1, 28, 1, true).translate(0, -0.5, 0);
  const m = new InstancedMesh(g, env.beam, list.length);
  const c = new Color();
  list.forEach((b, i) => {
    put(m, i, b.x, b.y, b.z, b.rx ?? 0, 0, b.rz ?? 0, b.r, b.len, b.r);
    m.setColorAt(i, c.set(b.c).multiplyScalar(b.i));
  });
  m.renderOrder = 9;
  m.frustumCulled = false;
  return m;
}
