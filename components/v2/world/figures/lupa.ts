import { CylinderGeometry, Group, Matrix4, TorusGeometry } from "three";
import { basic, fill, lines } from "../kit";
import { Parts, steel } from "../solid";
import type { Make } from "../types";
import { HEX, rng, smooth } from "../util";

const W = 8.6;
const H = 6.2;
const R = 1.72;
/** Aumento de la lente. */
const X = 2.05;

/** Resumen para dirección: una tabla larga y una lupa que la recorre. Dentro se ve lo que importa, más grande y encendido. */
export const lupa: Make = (n, low) => {
  const r = rng(31);
  const step = low ? 0.17 : 0.112;
  const gap = low ? 0.36 : 0.25;
  const text = [-1, 0, 1].flatMap((c) => lines(W / 3 - 0.4, H, step, gap, r, 1).map((q) => ({ ...q, x: q.x + (c * W) / 3, c })));
  // renglones que importan: uno por columna, a alturas distintas
  const key = new Set(["-1:7", "-1:8", "0:12", "0:13", "1:6", "1:17", "-1:18", "0:4"].map((k) => k.split(":").map((v, i) => (i && low ? String(Math.round(+v * 0.7)) : v)).join(":")));
  const mat = steel();
  mat.u.uWipe.value.set(-2.4, 2.4);
  const lens = new Group();
  const p = new Parts();
  p.add(new TorusGeometry(R + 0.05, 0.1, 20, 96), { rough: 0.18 });
  p.add(new TorusGeometry(R + 0.05, 0.045, 12, 96).translate(0, 0, 0.12), { c: HEX.steelDark, rough: 0.3 });
  const handle = new Matrix4().makeRotationZ(0.72);
  p.add(new CylinderGeometry(0.07, 0.07, 0.4, 24).translate(0, -R - 0.32, 0).applyMatrix4(handle), { rough: 0.2 });
  p.add(new CylinderGeometry(0.14, 0.17, 1.75, 32).translate(0, -R - 1.35, 0).applyMatrix4(handle), { c: HEX.steelDark, rough: 0.3 });
  lens.add(p.mesh(mat));
  const group = new Group();
  group.add(lens);
  const at = (t: number) => [Math.sin(t * 0.17) * 2.15, 0.35 + Math.sin(t * 0.26 + 0.9) * 1.25] as const;
  const size = step * 0.43;
  return basic(group, mat, {
    solids: (t) => {
      const [x, y] = at(t);
      lens.position.set(x, y, 0.75);
    },
    beads: fill(
      [
        {
          n: text.length,
          put: (i, o, t) => {
            const q = text[i];
            const [cx, cy] = at(t);
            const dx = q.x - cx;
            const dy = q.y - cy;
            const d = Math.sqrt(dx * dx + dy * dy);
            const hot = key.has(`${q.c}:${q.row}`);
            o.x = q.x;
            o.y = q.y;
            o.z = 0;
            o.r = size;
            o.l = q.head ? 0.8 : 0.55;
            const inn = R / X;
            if (d < inn) {
              // dentro de la lente: más grande, más cerca y con lo importante encendido
              const edge = smooth(inn, inn * 0.86, d);
              o.x = cx + dx * X;
              o.y = cy + dy * X;
              o.z = 0.62;
              o.r = size * X * 0.94 * edge;
              o.l = 1.05;
              o.a = hot ? 1 : 0;
              o.g = hot ? 0.3 : 0;
            } else if (d < R + 0.02) o.r = 0;
          },
        },
      ],
      n,
    ),
  });
};
