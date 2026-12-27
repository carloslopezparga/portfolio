import { BufferAttribute, BufferGeometry, ExtrudeGeometry, Shape, ShapePath } from "three";
import letters from "../letters.json";
import { Kit, P, put } from "../kit";
import { LOOK } from "../look";
import { HEX, rng } from "../palette";
import { beams, container, crate, finish, lampPost, pallet, papers, steam, truck } from "../props";
import type { Builder, Lamp } from "../types";
import type { Material } from "three";

type Glyph = { w: number; d: (string | number)[][] };
const FONT = letters as unknown as Record<string, Glyph>;

/** Las letras del rótulo, en volumen: frente encendido y canto metálico. */
export function sign(k: Kit, text: string, x: number, y: number, z: number, size: number, depth: number, color: string, from = 0, glow = 5.2) {
  const width = [...text].reduce((s, ch) => s + FONT[ch].w * size, 0);
  let cx = x - width / 2;
  let n = from;
  for (const ch of text) {
    const g = FONT[ch];
    if (g.d.length) {
      const path = new ShapePath();
      for (const [op, ...v] of g.d as [string, ...number[]][]) {
        const p = v.map((q) => q * size);
        if (op === "M") path.moveTo(p[0], p[1]);
        else if (op === "L") path.lineTo(p[0], p[1]);
        else if (op === "Q") path.quadraticCurveTo(p[0], p[1], p[2], p[3]);
        else if (op === "C") path.bezierCurveTo(p[0], p[1], p[2], p[3], p[4], p[5]);
      }
      const shapes: Shape[] = path.toShapes();
      const geo = new ExtrudeGeometry(shapes, { depth, bevelEnabled: false, curveSegments: 5 });
      // separa el frente (encendido) del canto (metal)
      const pos = geo.attributes.position;
      const nor = geo.attributes.normal;
      const front: number[] = [];
      const side: number[] = [];
      const fn: number[] = [];
      const sn: number[] = [];
      for (let i = 0; i < pos.count; i += 3) {
        const isFront = nor.getZ(i) > 0.9;
        for (let j = i; j < i + 3; j++) {
          (isFront ? front : side).push(pos.getX(j), pos.getY(j), pos.getZ(j));
          (isFront ? fn : sn).push(nor.getX(j), nor.getY(j), nor.getZ(j));
        }
      }
      const mk = (p: number[], q: number[]) => {
        const b = new BufferGeometry();
        b.setAttribute("position", new BufferAttribute(new Float32Array(p), 3));
        b.setAttribute("normal", new BufferAttribute(new Float32Array(q), 3));
        return b;
      };
      k.add(mk(front, fn), cx, y, z, { c: color, e: glow, p: P.sign + n });
      k.add(mk(side, sn), cx, y, z, { c: color, r: 0.5, m: 0.4, e: 0.12 });
      n++;
      geo.dispose();
    }
    cx += g.w * size;
  }
  return width;
}

const BAYS = 7;
const BW = 3.1;
const HALF = (BAYS * BW) / 2;
const D = 4.2;
const EAVE = 4.3;

/** La planta: ladrillo, cubierta en diente de sierra y el nombre en el tejado. Papel a la izquierda, sistemas a la derecha. */
export const planta = (shadowMat: Material): Builder => (env) => {
  const k = new Kit();
  const lamps: Lamp[] = [];
  const r = rng(7);

  // zócalo y suelo interior
  k.box(BAYS * BW + 1.2, 0.22, D * 2 + 1.2, 0, 0, 0, { c: HEX.concrete, r: 0.8, p: P.concrete });
  k.box(BAYS * BW, 0.05, D * 2, 0, 0.22, 0, { c: "#6b7487", r: 0.35, p: P.asphalt, sh: false });

  // fachada por tramos
  for (let i = 0; i <= BAYS; i++) {
    const x = -HALF + i * BW;
    for (const z of [D, -D]) {
      k.box(0.52, EAVE, 0.52, x, 0.22, z, { c: HEX.brick, r: 0.86, p: P.brick, b: 0.02, sh: false });
      k.box(0.66, 0.24, 0.66, x, EAVE + 0.1, z, { c: HEX.concrete, r: 0.8, p: P.concrete, sh: false });
    }
  }
  for (let i = 0; i < BAYS; i++) {
    const x = -HALF + (i + 0.5) * BW;
    const dock = i === 5;
    // antepecho, dintel, cornisa
    if (!dock) k.box(BW - 0.4, 0.95, 0.34, x, 0.22, D, { c: HEX.brick, r: 0.86, p: P.brick, b: 0.02, sh: false });
    if (!dock) k.box(BW - 0.3, 0.12, 0.5, x, 1.17, D + 0.02, { c: HEX.concrete, r: 0.75, p: P.concrete, sh: false });
    k.box(BW - 0.4, 0.62, 0.34, x, EAVE - 0.52, D, { c: HEX.brick, r: 0.86, p: P.brick, b: 0.02, sh: false });
    // carpintería: retícula fina
    const y0 = dock ? 0.27 : 1.29;
    const y1 = EAVE - 0.52;
    const w = BW - 0.62;
    if (!dock) {
      for (let a = 0; a <= 4; a++) k.box(0.05, y1 - y0, 0.07, x - w / 2 + (a * w) / 4, y0, D - 0.02, { c: "#18202f", r: 0.5, m: 0.5, b: 0, sh: false });
      for (let a = 0; a <= 3; a++) k.box(w, 0.05, 0.07, x, y0 + (a * (y1 - y0)) / 3 - 0.02, D - 0.02, { c: "#18202f", r: 0.5, m: 0.5, b: 0, sh: false });
    } else {
      k.box(w, 1.0, 0.1, x, y1 - 1.0, D - 0.02, { c: "#9aa6ba", r: 0.4, m: 0.6, p: P.sheet, b: 0, sh: false }); // persiana a medio subir
      k.box(w + 0.5, 0.16, 1.5, x, 0.06, D + 1.1, { c: HEX.concrete, r: 0.8, p: P.concrete });
      k.box(w + 0.7, 0.08, 1.5, x, y1 + 0.1, D + 0.8, { c: "#20304f", r: 0.4, m: 0.6, sh: false });
    }
    // fondo de la nave, encendido
    k.box(BW, EAVE - 0.3, 0.2, x, 0.22, -D + 0.5, { c: i % 2 ? "#e09a58" : "#d98d4c", r: 0.8, e: 0.34, p: P.panel, b: 0, sh: false });
    // lámpara de nave
    k.bar([x, EAVE + 0.4, 0.6], [x, 3.5, 0.6], 0.018, { c: "#18202f" });
    k.cyl(0.34, 0.1, 0.24, x, 3.28, 0.6, { c: "#23304a", r: 0.4, m: 0.5, sh: false });
    k.cyl(0.28, 0.28, 0.03, x, 3.25, 0.6, { c: "#ffd9a6", e: 11, sh: false });
    // máquinas dentro (siluetas con piloto)
    const mh = 0.9 + r() * 1.1;
    k.box(1.5, mh, 1.2, x + (r() - 0.5) * 0.6, 0.27, -1.9, { c: i % 3 === 1 ? "#a85a34" : "#3b4f78", r: 0.5, m: 0.3, p: P.panel, sh: false });
    k.box(0.5, 0.3, 0.06, x, mh - 0.1, -1.27, { c: i % 2 ? HEX.cyan : HEX.orange, e: 4.5, b: 0.01, sh: false });
    if (i % 2 === 0) k.cyl(0.42, 0.42, 1.9, x + 0.9, 0.27, -2.2, { c: HEX.steel, r: 0.3, m: 0.8, sh: false });
  }
  // cinta que cruza la nave
  k.box(BAYS * BW - 0.4, 0.16, 0.9, 0, 1.0, 1.3, { c: HEX.rubber, r: 0.7, p: P.belt, sh: false });
  for (let i = 0; i < 9; i++) k.box(0.42, 0.42, 0.42, -HALF + 1.6 + i * 2.35, 1.17, 1.3, { c: i < 4 ? HEX.paper : HEX.cyan, e: i < 4 ? 0.2 : 2.2, sh: false });

  // costados
  for (const s of [-1, 1]) {
    for (const z of [-2.55, 2.55]) k.box(0.34, EAVE, 3.0, s * HALF, 0.22, z, { c: HEX.brick, r: 0.86, p: P.brick, b: 0.02, sh: false });
    k.box(0.34, 1.9, 2.2, s * HALF, EAVE - 1.7, 0, { c: HEX.brick, r: 0.86, p: P.brick, b: 0.02, sh: false });
    k.box(0.5, 0.18, 2.5, s * HALF, 2.5, 0, { c: HEX.orange, r: 0.5, e: 0.5, sh: false });
  }

  // cubierta en diente de sierra: cristal a la izquierda, chapa en la pendiente
  const tooth = (x0: number) => {
    const h = 1.35;
    const A = [x0, EAVE + 0.3];
    const B = [x0, EAVE + 0.3 + h];
    const C = [x0 + BW, EAVE + 0.3];
    const quad = (p: number[][], n: number[]) => {
      const g = new BufferGeometry();
      g.setAttribute("position", new BufferAttribute(new Float32Array(p.flat()), 3));
      g.setAttribute("normal", new BufferAttribute(new Float32Array(p.flatMap(() => n)), 3));
      g.setIndex(p.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2]);
      return g;
    };
    const sl = Math.hypot(BW, h);
    k.add(quad([[B[0], B[1], D + 0.2], [C[0], C[1], D + 0.2], [C[0], C[1], -D - 0.2], [B[0], B[1], -D - 0.2]], [h / sl, BW / sl, 0]), 0, 0, 0, { c: "#4a5f88", r: 0.42, m: 0.55, p: P.sheet });
    k.add(quad([[A[0], A[1], D], [B[0], B[1], D], [B[0], B[1], -D], [A[0], A[1], -D]], [-1, 0, 0]), 0, 0, 0, { c: "#ffb672", e: 1.15, p: P.panel });
    k.add(quad([[A[0], A[1], D + 0.02], [C[0], C[1], D + 0.02], [B[0], B[1], D + 0.02]], [0, 0, 1]), 0, 0, 0, { c: HEX.brick, r: 0.86, p: P.brick });
    k.bar([B[0], B[1], D + 0.2], [C[0], C[1] + 0.02, D + 0.2], 0.05, { c: "#25324e", r: 0.4, m: 0.6 });
    k.bar([B[0], B[1] + 0.02, D + 0.2], [B[0], B[1] + 0.02, -D - 0.2], 0.06, { c: "#25324e", r: 0.4, m: 0.6 });
    for (let a = 0; a <= 5; a++) k.box(0.05, h, 0.05, A[0] - 0.02, A[1], -D + (a * 2 * D) / 5, { c: "#18202f", r: 0.5, b: 0, sh: false });
  };
  for (let i = 0; i < BAYS; i++) tooth(-HALF + i * BW);
  k.box(BAYS * BW + 0.6, 0.16, 0.3, 0, EAVE + 0.18, D + 0.1, { c: "#25324e", r: 0.4, m: 0.6, sh: false });

  // rótulo con su estructura
  const SY = EAVE + 2.35;
  const SZ = 2.6;
  const W = sign(k, "CARLOS LÓPEZ PARGA", 0, SY, SZ, 2.55, 0.26, LOOK.sign, 0, 1.5);
  for (const y of [SY - 0.16, SY + 1.98]) k.bar([-W / 2 - 0.3, y, SZ - 0.12], [W / 2 + 0.3, y, SZ - 0.12], 0.045, { c: "#2d3b58", r: 0.4, m: 0.7 });
  for (let i = 0; i <= 12; i++) {
    const x = -W / 2 + (i * W) / 12;
    k.bar([x, EAVE + 0.5, SZ - 0.14], [x, SY + 2.0, SZ - 0.14], 0.03, { c: "#2d3b58", r: 0.4, m: 0.7 });
    if (i % 2 === 0) k.bar([x, SY + 1.4, SZ - 0.14], [x, EAVE + 0.6, SZ - 1.9], 0.028, { c: "#2d3b58", r: 0.4, m: 0.7 });
    if (i < 12) k.bar([x, SY - 0.16, SZ - 0.16], [x + W / 12, SY + 1.98, SZ - 0.16], 0.018, { c: "#2d3b58", r: 0.4, m: 0.7 });
  }
  lamps.push({ x: -6.5, y: SY + 0.6, z: SZ + 2.6, c: LOOK.sign, i: 13, r: 11 }, { x: 0.5, y: SY + 0.6, z: SZ + 2.6, c: LOOK.sign, i: 13, r: 11 }, { x: 7.5, y: SY + 0.6, z: SZ + 2.6, c: LOOK.sign, i: 13, r: 11 });
  lamps.push({ x: -5.5, y: 2.6, z: 1.2, c: HEX.lamp, i: 26, r: 9 }, { x: 1.5, y: 2.6, z: 1.2, c: HEX.lamp, i: 26, r: 9 }, { x: 7.6, y: 2.4, z: 3.0, c: HEX.lamp, i: 30, r: 9 });

  // chimeneas, depósito y tubos detrás
  for (const [x, h] of [[5.2, 11.6], [7.6, 10.2]]) {
    k.cyl(0.75, 0.5, h, x, 0, -6.6, { c: HEX.brick, r: 0.86, p: P.brick, seg: 24 });
    k.cyl(0.6, 0.6, 0.35, x, h - 0.7, -6.6, { c: HEX.concrete, r: 0.7, seg: 24, sh: false });
    k.cyl(0.56, 0.56, 0.35, x, h - 1.9, -6.6, { c: "#c94f35", r: 0.7, seg: 24, sh: false });
    k.ball(0.09, x, h + 0.12, -6.2, { c: "#ff3b2a", e: 7, seg: 8 });
  }
  for (const [dx, dz] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]]) k.bar([-8.2 + dx, 0, -6.4 + dz], [-8.2 + dx * 0.8, 6.8, -6.4 + dz * 0.8], 0.07, { c: HEX.steelDark, r: 0.5, m: 0.6 });
  k.cyl(1.35, 1.35, 2.3, -8.2, 6.8, -6.4, { c: "#5d6f95", r: 0.45, m: 0.55, p: P.sheet, seg: 28, sh: false });
  k.cyl(1.45, 0.1, 0.8, -8.2, 9.1, -6.4, { c: "#42547c", r: 0.45, m: 0.55, seg: 28, sh: false });
  k.bar([-6.8, 7.2, -6.4], [-3, 5.2, -5], 0.12, { c: HEX.steel, r: 0.35, m: 0.8 });

  // patio: farolas, camión, contenedores
  lampPost(k, lamps, -14.2, 6.6, 4.6, 1, 1);
  lampPost(k, lamps, 14.4, 6.2, 4.6, -1, 0.9);
  truck(k, lamps, 6.2, 8.4, -Math.PI / 2, "#d6532a", "#cfd7e4", 3.4);
  container(k, 15.6, 0, -4.4, "#27457f", 0.12, 5.4);
  container(k, 15.9, 2.52, -4.6, "#a34a28", 0.2, 5.4);
  // papeles que llegan
  pallet(k, -13.6, 3.2, 0.2);
  papers(k, -13.8, 0.14, 3.1, 14, 3, 0.95);
  papers(k, -13.1, 0.14, 3.3, 9, 5, 0.9);
  pallet(k, -15.4, 4.4, -0.25);
  papers(k, -15.4, 0.14, 4.4, 17, 9, 1.05);
  papers(k, -12.1, 0, 5.2, 6, 11);
  crate(k, -16.8, 0, 2.7, 1.0, "#a87f56", 0.3);
  crate(k, -16.6, 0.82, 2.8, 0.8, "#b58a5e", -0.1);
  const s = rng(21);
  for (let i = 0; i < 16; i++) k.box(0.42, 0.012, 0.56, -17 + s() * 7.5, 0.02, 5.2 + s() * 3.4, { c: HEX.paper, r: 0.95, ry: s() * 6, b: 0, sh: false });
  // y lo que sale: palés de cubos iguales
  for (const [x, z] of [[12.9, 3.6], [14.6, 3.4]]) {
    pallet(k, x, z);
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) k.box(0.42, 0.42, 0.42, x - 0.24 + a * 0.48, 0.14 + c * 0.46, z - 0.24 + b * 0.48, { c: HEX.cyan, e: 1.5, r: 0.3, b: 0.05, sh: false });
    lamps.push({ x, y: 1.2, z: z + 0.6, c: HEX.cyan, i: 3.2, r: 4.5 });
  }
  // carretera
  for (let i = 0; i < 12; i++) k.box(1.6, 0.015, 0.12, -24 + i * 4.4, 0.012, 11.4, { c: "#c8cfdb", r: 0.8, b: 0, sh: false });
  for (let i = 0; i < 8; i++) k.cyl(0.1, 0.09, 0.62, -9.5 + i * 2.05, 0, 6.4, { c: i % 2 ? "#e9e2d2" : HEX.orange, r: 0.6, seg: 10, e: 0.05 });

  // hojas sueltas que el aire mete en la planta
  const sheet = new Kit();
  sheet.box(0.46, 0.012, 0.62, 0, 0, 0, { c: HEX.paper, r: 0.95, b: 0, sh: false, e: 0.06 });
  const N = 26;
  const fly = sheet.instanced(env.mat, N);
  const seeds = Array.from({ length: N }, () => [r(), r(), r(), r()]);

  const out = finish(env, k, shadowMat, lamps, [
    fly,
    steam(env, 5.2, 11.5, -6.6, 5.5, 7.5),
    steam(env, 7.6, 10.1, -6.6, 4.8, 6.5),
    beams(env, [
      { x: -13.1, y: 4.95, z: 6.6, len: 4.7, r: 2.5, c: HEX.lamp, i: 0.16 },
      { x: 13.3, y: 4.95, z: 6.2, len: 4.7, r: 2.5, c: HEX.lamp, i: 0.14 },
    ]),
  ]);
  out.update = ({ t }) => {
    for (let i = 0; i < N; i++) {
      const [a, b, c, d] = seeds[i];
      const u = (t * (0.045 + a * 0.03) + b) % 1; // de la calle a la boca de la cinta
      const x = -23 + u * 12.2;
      const y = 0.5 + Math.sin(u * Math.PI) * (2.2 + c * 3.4) + u * 1.0 + Math.sin(t * 1.6 + d * 20) * 0.2;
      const z = (4.5 - 9 * d) * (1 - u) * (1 - u) + 5 * c * (1 - u);
      put(fly, i, x, y, z, Math.sin(t * 1.3 + a * 9) * 0.9, t * 0.5 + b * 6, Math.cos(t * 1.1 + c * 9) * 0.8, u > 0.96 ? (1 - u) * 25 : Math.min(1, u * 12));
    }
    fly.instanceMatrix.needsUpdate = true;
  };
  return out;
};
