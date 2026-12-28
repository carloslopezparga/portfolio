import { BoxGeometry, Group } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { basic, fill } from "../kit";
import { Parts, steel } from "../solid";
import type { Make } from "../types";
import { HEX, lerp, smooth } from "../util";

/** Un año: un renglón por mes y una bola por día. */
const DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const CELL = 0.27;
const ROW = 0.46;
const SPAN = 60;

/** Los plazos: de la fecha en que acaba la obra salen los sesenta días que hay hasta la que se le da al cliente. La fecha se mueve y el tramo va con ella. */
export const calendario: Make = (n, low) => {
  const days = DAYS.flatMap((len, m) => Array.from({ length: len }, (_, d) => ({ x: (d - 15) * CELL, y: (5.5 - m) * ROW, m, d })));
  const parts = new Parts();
  parts.add(new RoundedBoxGeometry(31 * CELL + 0.7, 12 * ROW + 0.62, 0.16, 5, 0.06).translate(0, 0, -0.34), { c: HEX.graphite, rough: 0.44, metal: 0.92 });
  DAYS.forEach((len, m) => {
    const y = (5.5 - m) * ROW;
    parts.rod([-15.6 * CELL, y - 0.15, -0.2], [(len - 15.4) * CELL, y - 0.15, -0.2], 0.01, { c: HEX.steelDark, rough: 0.34 }, 6);
    parts.add(new BoxGeometry(0.05, 0.2, 0.05).translate(-16.1 * CELL, y, -0.2), { rough: 0.24 });
  });
  const mat = steel();
  mat.u.uWipe.value.set(-4.8, 4.8);
  const group = new Group();
  group.add(parts.mesh(mat));
  // cada día lleva detrás dos bolas más, para que el panel tenga cuerpo
  const deep = low ? 1 : 3;
  /** el día en que acaba la obra: se queda un rato en una fecha y se va a otra */
  const STOPS = [41, 118, 203, 272, 160, 77];
  const start = (t: number) => {
    const k = t / 5.5;
    const i = Math.floor(k);
    return lerp(STOPS[i % 6], STOPS[(i + 1) % 6], smooth(0.62, 1, k - i));
  };
  return basic(group, mat, {
    beads: fill(
      [
        {
          n: days.length * deep,
          put: (i, o, t, e) => {
            const k = i % days.length;
            const layer = Math.floor(i / days.length);
            const q = days[k];
            const a = start(t);
            const come = smooth(0, 0.5, e * 0.9 - k / 520);
            const into = k - a;
            const on = smooth(-0.6, 0.4, into) * smooth(SPAN + 0.6, SPAN - 0.4, into);
            const edge = Math.max(smooth(1.4, 0, Math.abs(into)), smooth(1.4, 0, Math.abs(into - SPAN)));
            // una luz recorre el tramo, del fin de obra a la fecha del cliente
            const run = smooth(5, 0, Math.abs(into - ((t * 26) % (SPAN + 22))));
            o.x = q.x;
            o.y = q.y;
            o.z = -0.06 + on * 0.16 + edge * 0.3 - layer * 0.12;
            o.r = (0.1 + on * 0.022 + edge * 0.07) * come * (layer ? 0.7 : 1);
            o.l = lerp(0.62, 1, Math.max(on, edge));
            o.a = layer ? 0 : Math.max(on * (0.35 + run * 0.65), edge);
            o.g = layer ? 0 : on * run * 0.5 + edge * 0.45;
          },
        },
      ],
      n,
    ),
  });
};
