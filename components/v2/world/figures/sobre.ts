import { Group, Mesh, Shape, ShapeGeometry } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { basic, fill, TAU } from "../kit";
import { Parts, steel } from "../solid";
import type { Make } from "../types";
import { HEX, lerp, rng, smooth } from "../util";

const W = 5.4;
const H = 3.5;
const Y = -1.15;

/** Correo en piloto automático: un montón de mensajes que cae, en orden, dentro de un solo sobre. */
export const sobre: Make = (n, low) => {
  const r = rng(88);
  const parts = new Parts();
  parts.add(new RoundedBoxGeometry(W + 0.24, H + 0.24, 0.07, 3, 0.03).translate(0, Y, -0.42), { c: HEX.graphite, rough: 0.46, metal: 0.88 });
  const bar = { rough: 0.2 };
  const z = 0.42;
  const c = [[-W / 2, Y - H / 2], [W / 2, Y - H / 2], [W / 2, Y + H / 2], [-W / 2, Y + H / 2]];
  parts.rod([c[0][0], c[0][1], z], [c[1][0], c[1][1], z], 0.035, bar, 10);
  parts.rod([c[1][0], c[1][1], z], [c[2][0], c[2][1], z], 0.035, bar, 10);
  parts.rod([c[3][0], c[3][1], z], [c[0][0], c[0][1], z], 0.035, bar, 10);
  c.forEach((p) => parts.ball(0.055, p[0], p[1], z, bar, 14));
  const mat = steel();
  mat.u.uWipe.value.set(-3, 3);
  // la solapa, abierta hacia atrás
  const s = new Shape();
  s.moveTo(-W / 2, 0);
  s.lineTo(W / 2, 0);
  s.lineTo(0, 2.05);
  s.closePath();
  const flap = new Parts();
  flap.add(new ShapeGeometry(s), { c: HEX.graphite, rough: 0.42, metal: 0.9 });
  flap.rod([-W / 2, 0, 0], [0, 2.05, 0], 0.03, bar, 10);
  flap.rod([W / 2, 0, 0], [0, 2.05, 0], 0.03, bar, 10);
  const lid: Mesh = flap.mesh(mat);
  lid.position.set(0, Y + H / 2, -0.4);
  lid.rotation.x = -0.5;
  const group = new Group();
  group.add(parts.mesh(mat), lid);
  // el frente: una malla de bolas con la V del cierre encendida
  const step = low ? 0.2 : 0.125;
  const face: [number, number, boolean][] = [];
  const nx = Math.floor((W - 0.2) / step);
  const ny = Math.floor((H - 0.2) / step);
  for (let j = 0; j <= ny; j++)
    for (let i = 0; i <= nx; i++) {
      const x = (i / nx - 0.5) * (W - 0.2);
      const y = (j / ny - 0.5) * (H - 0.2);
      const v = H / 2 - 0.1 - (1 - Math.abs(x) / (W / 2)) * 2.0;
      if (y > v + 0.02) continue; // por ahí se ve lo que hay dentro
      face.push([x, y, y > v - step * 0.95]);
    }
  const m = low ? 900 : 2900;
  const rain = Array.from({ length: m }, () => ({ s: r(), a: r() * TAU, q: Math.sqrt(r()), x: (r() - 0.5) * (W - 0.7), y: r() ** 1.6, z: (r() - 0.5) * 0.55, k: r() }));
  return basic(group, mat, {
    solids: (t) => {
      lid.rotation.x = -0.5 + Math.sin(t * 0.5) * 0.02;
    },
    beads: fill(
      [
        {
          n: face.length,
          put: (i, o) => {
            const q = face[i];
            o.x = q[0];
            o.y = Y + q[1];
            o.z = 0.42;
            o.r = step * 0.46;
            o.l = 0.8;
            if (q[2]) {
              o.a = 1;
              o.g = 0.25;
            }
          },
        },
        {
          n: m,
          put: (i, o, t) => {
            const q = rain[i];
            const u = (q.s + t * 0.055) % 1;
            // cae en remolino desde arriba, se estrecha en la boca y se posa dentro, por capas
            const k = smooth(0, 0.62, u);
            const a = q.a + (1 - k) * 2.6 + t * 0.05;
            const wide = lerp(2.7, 1.5, k) * q.q;
            const y0 = lerp(3.5, Y + H / 2 + 0.1, k) + (q.k - 0.5) * 0.9 * (1 - k);
            const set = smooth(0.6, 0.78, u);
            const y1 = Y + H / 2 - 0.5 - q.y * 1.5;
            o.x = lerp(Math.cos(a) * wide, q.x, set);
            o.z = lerp(Math.sin(a) * wide * 0.5, q.z, set);
            o.y = lerp(y0, y1, set);
            o.r = (low ? 0.062 : 0.045) * (0.8 + q.k * 0.5) * smooth(0, 0.05, u) * smooth(1, 0.95, u);
            o.l = lerp(0.55 + q.k * 0.3, 0.85, set);
          },
        },
      ],
      n,
    ),
  });
};
