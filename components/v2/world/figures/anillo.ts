import { CylinderGeometry, Group, type Mesh } from "three";
import { basic, disc, fill, TAU } from "../kit";
import { Parts, steel } from "../solid";
import type { Make } from "../types";
import { HEX, smooth } from "../util";

/** Radio del anillo y del rollo. */
const R = 2.62;
const TUBE = 0.74;
/** La probabilidad de cada resultado según su mejor cuota. Suman 0,9: lo que falta es el hueco (exagerado, para que se vea). */
const P = [0.42, 0.28, 0.2];
/** Dónde queda el hueco, y lo que se balancea el anillo entero. */
const AT = 0.62;
const sway = (t: number) => Math.sin((t - 8) * 0.16) * 0.2;

/**
 * Detector de arbitraje: un anillo hecho de monedas de bolas, con un tramo por resultado. Si las probabilidades de las mejores
 * cuotas no llegan a cerrarlo, el tramo que falta se enciende: esa es la ganancia.
 */
export const anillo: Make = (n, low) => {
  const s = low ? 0.19 : 0.13;
  const coin = disc(TUBE - s * 0.5, s);
  // las monedas se tocan por dentro del anillo y se abren por fuera
  const all = Math.floor((TAU * (R - TUBE)) / (s * 1.1));
  const cuts = P.reduce<number[]>((a, p) => [...a, a.at(-1)! + p], [0]);
  const at = Array.from({ length: all }, (_, i) => (i + 0.5) / all);
  const part = at.map((f) => cuts.findIndex((_, k) => f < (cuts[k + 1] ?? 1)));

  const mat = steel();
  mat.u.uWipe.value.set(-R - TUBE - 0.4, R + TUBE + 0.4);
  const group = new Group();
  // bridas: separan un tramo de otro y rematan el hueco
  const flange = () => {
    const p = new Parts();
    p.add(new CylinderGeometry(TUBE + 0.14, TUBE + 0.14, 0.11, 72), { rough: 0.18 });
    p.add(new CylinderGeometry(TUBE + 0.03, TUBE + 0.03, 0.125, 64), { c: HEX.graphite, rough: 0.36, metal: 0.92 });
    return p.mesh(mat);
  };
  const flanges: Mesh[] = cuts.map(flange);
  group.add(...flanges);
  const angle = (f: number, t: number) => AT - TAU * (f - (1 + cuts.at(-1)!) / 2) + sway(t);

  return basic(group, mat, {
    solids: (t) => {
      flanges.forEach((m, i) => {
        const a = angle(cuts[i], t);
        m.position.set(Math.cos(a) * R, Math.sin(a) * R, 0);
        m.rotation.z = a;
      });
    },
    beads: fill(
      [
        {
          n: all * coin.length,
          put: (i, o, t, e) => {
            const k = Math.floor(i / coin.length);
            const [u, v] = coin[i % coin.length];
            const f = at[k];
            const a = angle(f, t);
            const grow = smooth(0, 0.3, e * 0.52 - f * 0.9);
            const miss = part[k] === P.length;
            // cerca de una brida la moneda se aparta para no atravesarla
            const near = Math.min(...cuts.map((c) => Math.abs(f - c)));
            const d = R + u;
            o.x = Math.cos(a) * d;
            o.y = Math.sin(a) * d;
            o.z = v;
            o.r = s * 0.49 * grow * smooth(0, 0.006, near - 0.001);
            o.l = [1, 0.74, 0.52][part[k]] ?? 1;
            if (miss) {
              const on = 0.74 + 0.26 * Math.sin(t * 1.7 - f * 60);
              o.r = s * 0.25 * smooth(0.4, 1, grow) * on;
              o.a = 1;
              o.g = 0.42;
            }
          },
        },
      ],
      n,
    ),
  });
};
