import { Color, CylinderGeometry, type Material, Mesh, MeshPhysicalMaterial, PlaneGeometry } from "three";
import { Kit, P, put } from "../kit";
import { HEX, rng } from "../palette";
import { finish, lampPost, papers, personKit } from "../props";
import type { Builder, Lamp } from "../types";

const ROWS = 13;
const DX = 0.52;
const DY = 0.36;
const TOP = 7.5;
const N = 300;
const CYCLE = 24;
const FALL = 2.6;

/**
 * Formación: una máquina de Galton. Cada bola rebota al azar en los clavos y todas juntas dibujan la campana. Al lado,
 * una nube de puntos con su recta de regresión. Son las dos asignaturas con Matrícula de Honor.
 */
export const escuela = (shadowMat: Material): Builder => (env) => {
  const k = new Kit();
  const lamps: Lamp[] = [];
  const r = rng(1812);
  k.box(17.6, 0.16, 8.6, 0, 0, 0.2, { c: "#55627c", r: 0.55, p: P.concrete, b: 0.04 });

  // bastidor
  const gx = -2.7;
  const W = (ROWS + 1) * DX;
  k.box(W + 1.4, 0.55, 1.7, gx, 0.16, -0.6, { c: "#2b3f6b", r: 0.4, m: 0.45, p: P.panel });
  k.box(W + 1.42, 0.05, 1.72, gx, 0.42, -0.6, { c: HEX.cyan, e: 2.2, b: 0, sh: false });
  k.box(W + 0.5, 7.7, 0.12, gx, 0.7, -0.98, { c: "#13203a", r: 0.55, m: 0.2, p: P.panel, b: 0.02, sh: false });
  for (const s of [-1, 1]) k.box(0.22, 7.9, 0.75, gx + s * (W / 2 + 0.36), 0.7, -0.62, { c: "#c7d2e4", r: 0.28, m: 0.8, b: 0.03, sh: false });
  k.box(W + 1.1, 0.26, 0.85, gx, 8.5, -0.62, { c: "#c7d2e4", r: 0.28, m: 0.8, sh: false });
  // embudo
  for (const s of [-1, 1]) k.bar([gx + s * 1.5, 8.5, -0.6], [gx + s * 0.17, 7.75, -0.6], 0.06, { c: HEX.orange, r: 0.4, e: 0.5 });
  k.box(3.2, 0.7, 1.0, gx, 8.76, -0.6, { c: "#2b3f6b", r: 0.4, m: 0.45, p: P.panel, sh: false });
  for (let i = 0; i < 22; i++) k.ball(0.13, gx - 1.25 + (i % 11) * 0.25, 9.5 + Math.floor(i / 11) * 0.14, -0.75 + Math.floor(i / 11) * 0.28, { c: HEX.orange, e: 0.7, r: 0.4, seg: 10 });
  // clavos
  const peg = new CylinderGeometry(0.045, 0.045, 0.5, 8);
  for (let j = 0; j < ROWS; j++)
    for (let i = 0; i <= j; i++) {
      const x = gx + (i - j / 2) * DX;
      k.add(peg, x, TOP - 0.18 - j * DY, -0.72, { c: "#dfe7f5", r: 0.2, m: 0.9, rx: Math.PI / 2 });
    }
  // separadores
  const baseY = 0.74;
  for (let i = 0; i <= ROWS + 1; i++) k.box(0.035, 1.95, 0.42, gx + (i - (ROWS + 1) / 2) * DX, baseY, -0.7, { c: "#9fb0cc", r: 0.3, m: 0.7, b: 0, sh: false });
  // la campana teórica
  const pts = Array.from({ length: 44 }, (_, i) => {
    const x = -W / 2 + (i / 43) * W;
    const sd = (Math.sqrt(ROWS) / 2) * DX;
    return [gx + x, baseY + 2.15 * Math.exp(-(x * x) / (2 * sd * sd)) + 0.06] as const;
  });
  for (let i = 0; i < pts.length - 1; i++) k.bar([pts[i][0], pts[i][1], -0.36], [pts[i + 1][0], pts[i + 1][1], -0.36], 0.026, { c: HEX.cyan, e: 4.2, seg: 6 });

  // regresión: nube de varillas y su recta
  const rx = 4.9;
  k.box(5.6, 0.34, 3.6, rx, 0.16, -0.3, { c: "#2b3f6b", r: 0.4, m: 0.45, p: P.panel });
  k.box(5.62, 0.04, 3.62, rx, 0.34, -0.3, { c: HEX.orange, e: 2.0, b: 0, sh: false });
  const obs = Array.from({ length: 34 }, () => {
    const u = r();
    const noise = (r() + r() + r() - 1.5) * 1.15;
    return [rx - 2.4 + u * 4.8, 1.05 + u * 2.7 + noise * 0.62, -0.3 + (r() - 0.5) * 2.7] as const;
  });
  obs.forEach(([x, y, z]) => {
    k.bar([x, 0.5, z], [x, y, z], 0.016, { c: "#8fa3c4", r: 0.4, m: 0.6, seg: 5 });
    k.ball(0.125, x, y, z, { c: "#ffb26b", e: 0.75, r: 0.35, seg: 12 });
  });
  k.push(rx, 1.05 + 1.35, -0.3, 0, 1, 0, Math.atan2(2.7, 4.8));
  k.box(5.9, 0.03, 3.0, 0, 0, 0, { c: "#16304a", r: 0.15, m: 0.2, b: 0, sh: false });
  for (const z of [-1.5, 1.5]) k.box(5.9, 0.05, 0.05, 0, 0, z, { c: HEX.cyan, e: 4, b: 0, sh: false });
  k.pop();

  papers(k, -7.6, 0.16, 2.6, 7, 41, 1);
  papers(k, -6.9, 0.16, 3.1, 4, 43, 1);
  lampPost(k, lamps, 8.2, 3.4, 4.6, -1, 1);
  lamps.push({ x: gx - 2, y: 6.6, z: 2.4, c: HEX.lamp, i: 24, r: 9 }, { x: gx + 2, y: 3.2, z: 2.0, c: "#a9c4ff", i: 15, r: 7.5 }, { x: rx, y: 4.6, z: 2.4, c: HEX.lamp, i: 20, r: 7.5 }, { x: gx, y: 1.4, z: 1.2, c: HEX.orange, i: 9, r: 5 });

  const ball = new Kit();
  ball.ball(0.115, 0, 0, 0, { c: "#ff7a2b", r: 0.32, e: 0.85, seg: 12 });
  const balls = ball.instanced(env.mat, N, false);
  // cada bola: su camino por los clavos y su sitio en la columna
  const count = new Array(ROWS + 1).fill(0);
  const road = Array.from({ length: N }, () => {
    const steps: number[] = [];
    let x = 0;
    for (let j = 0; j < ROWS; j++) {
      x += r() < 0.5 ? -0.5 : 0.5;
      steps.push(x);
    }
    const bin = Math.round(x + ROWS / 2);
    const n = count[bin]++;
    return { steps, bin, n };
  });
  const maxN = Math.max(...count);
  const lay = Math.max(3, Math.ceil(maxN / 14)); // bolas por capa para que la columna quepa

  // cristal delante
  const glass = new Mesh(new PlaneGeometry(W + 0.5, 7.6), new MeshPhysicalMaterial({ color: 0x9fc4ff, transparent: true, opacity: 0.07, roughness: 0.05, metalness: 0, envMapIntensity: 1.6 }));
  glass.position.set(gx, 4.6, -0.28);
  glass.renderOrder = 7;

  const people = personKit(env.tier === "low").instanced(env.mat, 2);
  const c = new Color();
  put(people, 0, -7.2, 0.16, 1.4, 0, 2.0, 0, 1.75);
  put(people, 1, 1.5, 0.16, 2.5, 0, -2.6, 0, 1.75);
  people.setColorAt(0, c.set("#e8edf6"));
  people.setColorAt(1, c.set("#2f4a7a"));

  const out = finish(env, k, shadowMat, lamps, [balls, glass, people]);
  out.update = ({ t }) => {
    const T = (t + 9) % CYCLE;
    const empty = Math.max(0, (T - (CYCLE - 1.6)) / 1.6); // al acabar el ciclo, el fondo se abre
    for (let i = 0; i < N; i++) {
      const s = (i / N) * (CYCLE - 6.5);
      const e = T - s;
      const { steps, bin, n } = road[i];
      const restX = gx + (bin - ROWS / 2) * DX + ((n % lay) - (lay - 1) / 2) * (0.36 / lay);
      const restY = baseY + 0.12 + Math.floor(n / lay) * 0.155 - empty * empty * 3.4;
      const restZ = -0.7 + ((n * 7) % 3) * 0.12 - 0.12;
      if (e < 0) {
        put(balls, i, gx, 8.2, -0.7, 0, 0, 0, 0.0001);
        continue;
      }
      if (e < FALL) {
        const q = (e / FALL) * (ROWS + 2.4);
        const j = Math.floor(q);
        const f = q - j;
        if (j < ROWS) {
          const a = j ? steps[j - 1] : 0;
          const x = a + (steps[j] - a) * f;
          put(balls, i, gx + x * DX, TOP + 0.05 - (j + f * f) * DY + Math.sin(f * Math.PI) * 0.1, -0.7);
        } else {
          const u = Math.min(1, (q - ROWS) / 2.4);
          const x0 = gx + steps[ROWS - 1] * DX;
          const y0 = TOP + 0.05 - ROWS * DY;
          put(balls, i, x0 + (restX - x0) * u, y0 + (restY - y0) * u * u, -0.7 + (restZ + 0.7) * u);
        }
      } else put(balls, i, restX, restY, restZ, 0, 0, 0, empty > 0.75 ? 0.0001 : 1);
    }
    balls.instanceMatrix.needsUpdate = true;
  };
  return out;
};
