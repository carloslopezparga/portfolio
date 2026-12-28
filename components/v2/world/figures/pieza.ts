import { CylinderGeometry, ExtrudeGeometry, Group, LatheGeometry, Path, Shape, Vector2 } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { basic, fill, TAU } from "../kit";
import { Parts, steel } from "../solid";
import type { Make } from "../types";
import { HEX, rng, smooth } from "../util";

const X = [-3.75, -1.3, 1.25, 3.85];

/** Una pieza en 316L: la misma pieza en sus cuatro fases, del cilindro en bruto a la acabada. Las bolas son la viruta. */
export const pieza: Make = (n, low) => {
  const r = rng(316);
  const seg = low ? 48 : 96;
  const parts = new Parts();
  parts.add(new RoundedBoxGeometry(10.4, 0.18, 3.1, 3, 0.05).translate(0, -1.62, 0), { c: HEX.graphite, rough: 0.42, metal: 0.9 });
  X.forEach((x) => parts.add(new CylinderGeometry(1.16, 1.22, 0.1, seg).translate(x, -1.49, 0), { c: HEX.steelDark, rough: 0.32 }));
  const y0 = -1.44;
  // 1 · el bruto
  parts.add(new CylinderGeometry(1.0, 1.0, 2.75, seg).translate(X[0], y0 + 1.375, 0), { c: "#8f99a6", rough: 0.55 });
  /** Perfil torneado: brida, cuello, eje y punta. */
  const lathe = (x: number, prof: [number, number][], f = {}) => parts.add(new LatheGeometry(prof.map(([a, b]) => new Vector2(a, b)), seg).translate(x, y0, 0), { rough: 0.2, turned: false, ...f });
  // 2 · desbaste en el torno
  lathe(X[1], [[0.001, 0], [0.98, 0], [0.98, 0.62], [0.72, 0.62], [0.72, 1.3], [0.6, 1.3], [0.6, 2.62], [0.001, 2.62]], { rough: 0.34 });
  // 3 · acabado en el torno
  const fin: [number, number][] = [[0.34, 0], [0.92, 0], [0.96, 0.04], [0.96, 0.42], [0.92, 0.46], [0.62, 0.46], [0.56, 0.52], [0.56, 1.15], [0.52, 1.19], [0.46, 1.19], [0.46, 1.27], [0.44, 1.3], [0.44, 2.36], [0.36, 2.5], [0.26, 2.5], [0.26, 0.6], [0.34, 0.5], [0.34, 0]];
  lathe(X[2], fin);
  // 4 · fresado y taladrado: la brida, con dos caras planas y seis taladros
  const s = new Shape();
  const cut = 0.72;
  const a0 = Math.acos(cut / 0.96);
  s.absarc(0, 0, 0.96, a0, Math.PI - a0, false);
  s.absarc(0, 0, 0.96, Math.PI + a0, TAU - a0, false);
  s.closePath();
  const hole = (x: number, y: number, R: number) => {
    const p = new Path();
    p.absarc(x, y, R, 0, TAU, true);
    s.holes.push(p);
  };
  hole(0, 0, 0.3);
  for (let j = 0; j < 6; j++) hole(Math.cos((j / 6) * TAU + TAU / 12) * 0.7 * (j % 3 === 1 ? 1 : 0.88), Math.sin((j / 6) * TAU + TAU / 12) * 0.74, 0.085);
  parts.add(new ExtrudeGeometry(s, { depth: 0.4, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 2, curveSegments: low ? 24 : 48 }).rotateX(-Math.PI / 2).translate(X[3], y0 + 0.03, 0), { rough: 0.17 });
  lathe(X[3], fin.map(([a, b]) => [a >= 0.6 ? 0.56 : a, a >= 0.6 ? Math.max(0.44, Math.min(0.5, b)) : b] as [number, number]), { rough: 0.17 });
  // ranura para la chaveta
  parts.add(new RoundedBoxGeometry(0.17, 0.62, 0.1, 3, 0.03).translate(X[3], y0 + 1.78, 0.42), { c: HEX.graphite, rough: 0.5 });
  const mat = steel();
  mat.u.uWipe.value.set(-5, 5);
  const group = new Group();
  group.add(parts.mesh(mat));
  // viruta: hélices que saltan del torno en las fases 2 y 3, y polvo fino en la 4
  const curls = low ? 10 : 22;
  const L = low ? 44 : 90;
  const curl = Array.from({ length: curls }, (_, k) => ({ x: X[1 + (k % 3)] ?? X[1], a: r() * TAU, h: 0.5 + r() * 1.5, s: r(), v: 0.09 + r() * 0.05, w: 0.055 + r() * 0.05, p: r() * TAU, f: k % 3 }));
  const ring = low ? 40 : 84;
  return basic(group, mat, {
    beads: fill(
      [
        {
          n: curls * L,
          put: (i, o, t) => {
            const q = curl[Math.floor(i / L)];
            const j = (i % L) / L;
            const u = (q.s + t * q.v) % 1;
            const R0 = q.f === 0 ? 0.74 : 0.62;
            // cada viruta nace en la pieza, se enrosca y cae
            const away = smooth(0, 0.7, u);
            const d = R0 + away * 1.15 + j * 0.55 * smooth(0, 0.3, u);
            const c = j * 26 + q.p;
            const y = q.h + 0.35 * Math.sin(Math.PI * Math.min(1, u * 1.3)) - smooth(0.35, 1, u) * (q.h - 0.02);
            o.x = q.x + Math.cos(q.a) * d + Math.cos(c) * q.w * 0.8;
            o.z = Math.sin(q.a) * d + Math.sin(c) * q.w;
            o.y = y0 + Math.max(0.03, y + Math.cos(c) * q.w);
            o.r = 0.02 * smooth(0, 0.06, u) * smooth(1, 0.9, u) * (1 - j * 0.4);
            o.l = 1.1;
            o.a = smooth(0.24, 0, u);
            o.g = o.a * 0.3;
          },
        },
        {
          // cota de la pieza acabada
          n: ring,
          put: (i, o, t) => {
            const a = (i / ring) * TAU + t * 0.1;
            o.x = X[3] + Math.cos(a) * 1.3;
            o.z = Math.sin(a) * 1.3;
            o.y = y0 + 0.03;
            o.r = 0.022;
            o.a = 1;
            o.g = 0.3;
          },
        },
      ],
      n,
    ),
  });
};
