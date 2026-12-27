import { Group, type Material } from "three";
import { Kit, P, put } from "./kit";
import { HEX, rng, smooth } from "./palette";
import type { Env } from "./types";
import { X } from "./shots";

/** La línea: una cinta que atraviesa toda la maqueta y une las paradas. Pasa por delante en «Cómo trabajo» y por detrás del resto. */
export const LINE_Y = 1.05;
export const lineZ = (x: number) => -8.2 * smooth(X.linea + 13, X.linea + 27, x) * (1 - smooth(X.muelle - 26, X.muelle - 11, x));
const START = -58;
const END = X.muelle + 1.5;
const MOD = 4;

export function buildLine(env: Env, shadowMat: Material) {
  const k = new Kit();
  k.box(MOD, 0.1, 1.0, 0, LINE_Y - 0.12, 0, { c: HEX.rubber, r: 0.65, p: P.belt, b: 0, sh: false });
  for (const s of [-1, 1]) {
    k.box(MOD + 0.02, 0.24, 0.09, 0, LINE_Y - 0.2, s * 0.56, { c: "#4d5f86", r: 0.35, m: 0.7, b: 0.015, sh: false });
    k.box(MOD + 0.02, 0.035, 0.02, 0, LINE_Y - 0.1, s * 0.612, { c: HEX.orange, e: 3.4, b: 0, sh: false });
  }
  for (const x of [-1, 1]) for (const s of [-1, 1]) k.box(0.1, LINE_Y - 0.15, 0.1, x, 0, s * 0.5, { c: HEX.steelDark, r: 0.5, m: 0.6, sh: false });
  for (const x of [-1, 1]) k.box(0.07, 0.07, 1.0, x, 0.35, 0, { c: HEX.steelDark, r: 0.5, m: 0.6, sh: false });

  // dentro de la planta no hay módulos: los tapa el edificio
  const xs: number[] = [];
  for (let x = START; x < END; x += MOD) if (x + MOD < -10.6 || x > 11.2) xs.push(x + MOD / 2);
  const mesh = k.instanced(env.mat, xs.length);
  const ground = new Kit();
  xs.forEach((x, i) => {
    const z0 = lineZ(x - MOD / 2);
    const z1 = lineZ(x + MOD / 2);
    const a = Math.atan2(-(z1 - z0), MOD);
    put(mesh, i, x, 0, (z0 + z1) / 2, 0, a, 0, Math.hypot(MOD, z1 - z0) / MOD, 1, 1);
    ground.shade(x, (z0 + z1) / 2, MOD, 0.9, 0.7, 0.55, a);
  });

  // lo que viaja: papel antes de la planta, bloques encendidos después
  const paper = new Kit();
  paper.box(0.6, 0.1, 0.78, 0, 0, 0, { c: HEX.paper, r: 0.9, b: 0.01, sh: false });
  paper.box(0.56, 0.08, 0.76, 0.04, 0.1, 0.02, { c: "#d9c6a5", r: 0.9, b: 0.01, ry: 0.2, sh: false });
  paper.box(0.58, 0.12, 0.74, -0.03, 0.18, -0.02, { c: HEX.paper, r: 0.9, b: 0.01, ry: -0.24, sh: false });
  const cube = new Kit();
  cube.box(0.52, 0.52, 0.52, 0, 0, 0, { c: "#1d2b45", r: 0.3, m: 0.5, b: 0.05, sh: false });
  for (const [x, z, w, d] of [[0, 0.262, 0.36, 0.012], [0, -0.262, 0.36, 0.012], [0.262, 0, 0.012, 0.36], [-0.262, 0, 0.012, 0.36]]) cube.box(w, 0.3, d, x, 0.11, z, { c: HEX.cyan, e: 3.2, b: 0, sh: false });
  cube.box(0.3, 0.012, 0.3, 0, 0.522, 0, { c: HEX.cyan, e: 3.2, b: 0, sh: false });
  const NP = 26;
  const NC = 56;
  const papers = paper.instanced(env.mat, NP);
  const cubes = cube.instanced(env.mat, NC);
  const r = rng(5);
  const rot = Array.from({ length: 64 }, () => (r() - 0.5) * 0.9);

  const group = new Group();
  group.add(mesh, papers, cubes);
  const sh = ground.shadowMesh(shadowMat);
  if (sh) group.add(sh);

  const GAP = 2.4;
  const SPEED = 0.9;
  /** zona en la que «Cómo trabajo» lleva sus propias piezas */
  const own: [number, number] = [X.linea - 12.5, X.linea + 12.5];
  return {
    group,
    update(t: number, cx: number) {
      const off = (t * SPEED) % GAP;
      const k0 = Math.floor((t * SPEED) / GAP);
      for (let i = 0; i < NP; i++) {
        const x = -11 - i * GAP + off;
        const j = (((k0 - i) % 64) + 64) % 64;
        put(papers, i, x, LINE_Y - 0.02, rot[j] * 0.25, 0, rot[j], 0, x > -11 ? 0.001 : 1);
      }
      const base = Math.floor((cx - (NC * GAP) / 2) / GAP) * GAP;
      for (let i = 0; i < NC; i++) {
        const x = base + i * GAP + off;
        const hide = x < 11.2 || x > END - 1.4 || (x > own[0] && x < own[1]);
        const z = lineZ(x);
        put(cubes, i, x, LINE_Y - 0.02, z, 0, Math.atan2(-(lineZ(x + 0.5) - z), 0.5), 0, hide ? 0.0001 : 1);
      }
      papers.visible = cx < 40;
      papers.instanceMatrix.needsUpdate = true;
      cubes.instanceMatrix.needsUpdate = true;
    },
  };
}
