import { BoxGeometry, Group } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { basic, fill } from "../kit";
import { Parts, steel } from "../solid";
import type { Make } from "../types";
import { HEX, lerp, rng, smooth } from "../util";

const STEP = 2.35;
const COUNT = 5;
const FLOOR = -1.55;
/** segundos de un cubo al siguiente */
const BEAT = 5.2;

/** Traspaso de viviendas: los cubos llegan con huecos; el arco no deja pasar a ninguno hasta que está completo. */
export const portal: Make = (n, low) => {
  const m = low ? 5 : 8;
  const size = 1.36;
  const s = size / m;
  const cube = m ** 3;
  const r = rng(23);
  const parts = new Parts();
  parts.add(new RoundedBoxGeometry(13.4, 0.2, 2.6, 3, 0.05).translate(0, FLOOR - 0.14, 0), { c: HEX.graphite, rough: 0.4, metal: 0.92 });
  for (const z of [-0.95, 0.95]) parts.rod([-6.6, FLOOR, z], [6.6, FLOOR, z], 0.03, { rough: 0.22 }, 8);
  for (const z of [-1.28, 1.28]) parts.add(new RoundedBoxGeometry(0.42, 3.35, 0.26, 4, 0.06).translate(0, FLOOR + 1.62, z), { rough: 0.24 });
  parts.add(new RoundedBoxGeometry(0.42, 0.34, 2.82, 4, 0.07).translate(0, FLOOR + 3.36, 0), { rough: 0.24 });
  parts.add(new BoxGeometry(0.05, 2.9, 0.05).translate(-0.24, FLOOR + 1.6, 1.28), { glow: 1 });
  parts.add(new BoxGeometry(0.05, 2.9, 0.05).translate(-0.24, FLOOR + 1.6, -1.28), { glow: 1 });
  parts.add(new BoxGeometry(0.05, 0.05, 2.5).translate(-0.24, FLOOR + 3.18, 0), { glow: 1 });
  const mat = steel();
  mat.u.uWipe.value.set(-6, 6);
  const group = new Group();
  group.add(parts.mesh(mat));
  // qué le falta a cada cubo: una esquina mordida y algunas bolas sueltas
  const gap = Array.from({ length: COUNT + 1 }, () => {
    // la que da a la cámara, para que el hueco se vea
    const cx = 0;
    const cy = m - 1;
    const cz = m - 1;
    const R = m * (0.4 + r() * 0.24);
    return Array.from({ length: cube }, (_, j) => {
      const d = Math.hypot((j % m) - cx, (Math.floor(j / m) % m) - cy, Math.floor(j / (m * m)) - cz);
      return d < R || r() < 0.035;
    });
  });
  const time = (t: number) => {
    const b = t / BEAT;
    const k = Math.floor(b);
    const f = b - k;
    // mitad del tiempo parado, rellenando; la otra mitad, avanzando
    return { k, go: smooth(0.5, 0.96, f), full: smooth(0.06, 0.42, f) };
  };
  return basic(group, mat, {
    solids: (t) => {
      const { full, go } = time(t);
      mat.u.uGlow.value = 0.15 + full * (1 - go) * 1.4;
    },
    beads: fill(
      [
        {
          n: cube * (COUNT + 1),
          put: (i, o, t) => {
            const { k, go, full } = time(t);
            const c = Math.floor(i / cube);
            const j = i % cube;
            // sitio en la fila: 2 es justo delante del arco
            const place = (((c + k) % (COUNT + 1)) + COUNT + 1) % (COUNT + 1);
            const who = c;
            const x = (place - 2.62) * STEP + go * STEP;
            const h = (m - 1) / 2;
            o.x = x + ((j % m) - h) * s;
            o.y = FLOOR + 0.06 + ((Math.floor(j / m) % m) + 0.5) * s;
            o.z = (Math.floor(j / (m * m)) - h) * s;
            o.r = s * 0.49;
            o.l = 0.8;
            const miss = gap[who][j];
            const done = place > 2 ? 1 : place === 2 ? full : 0;
            if (miss) {
              const q = place === 2 ? smooth(0, 0.35, full * 1.35 - ((j * 37) % 97) / 97) : done;
              o.y += place === 2 ? (1 - q) * 1.5 : 0;
              o.r = lerp(place === 2 ? s * 0.3 * smooth(0, 0.2, full) : s * 0.13, s * 0.49, q);
              o.a = place === 2 ? 1 : place > 2 ? smooth(1.4, 0, x - 0.6) * 0.8 : 0.9;
              o.g = place === 2 ? 0.25 : 0;
            }
            if (place > 2) o.l = 1;
            // al principio y al final de la cinta aparecen y se van
            const edge = smooth(-7.2, -5.6, x) * smooth(7.4, 6, x);
            o.r *= edge;
          },
        },
      ],
      n,
    ),
  });
};
