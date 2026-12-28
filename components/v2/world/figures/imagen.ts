import { Group } from "three";
import { basic, fill } from "../kit";
import { Parts, steel } from "../solid";
import type { Make } from "../types";
import { HEX, lerp, rng, smooth } from "../util";

const TX = 9;
const TY = 7;
const W = 7.4;
const CYCLE = 26;

/** Perfil de GitHub: una imagen que se renderiza casilla a casilla, del ruido a la forma. Lo que sale es una máquina en relieve. */
export const imagen: Make = (n, low) => {
  const r = rng(9);
  const per = low ? 6 : 11;
  const s = W / (TX * per);
  const H = s * TY * per;
  const nx = TX * per;
  const ny = TY * per;
  /** Relieve: dos ruedas dentadas engranadas. */
  const gear = (x: number, y: number, R: number, teeth: number, ph: number) => {
    const d = Math.hypot(x, y);
    const a = Math.atan2(y, x);
    const edge = R + smooth(-0.35, 0.35, Math.sin(a * teeth + ph)) * 0.24;
    if (d > edge) return 0;
    if (d < R * 0.2) return 0.05;
    if (d > R * 0.42 && d < R * 0.76) return Math.abs(Math.sin((a + ph / teeth) * 2.5)) < 0.36 ? 0.62 : 0.12;
    return 0.62 + (d < R * 0.42 ? 0.12 : 0);
  };
  const high = (x: number, y: number) => Math.max(gear(x + 1.08, y + 0.32, 1.72, 18, 0.3), gear(x - 1.72, y - 0.92, 1.12, 12, 1.9));
  const cells = Array.from({ length: nx * ny }, (_, i) => {
    const x = ((i % nx) + 0.5) * s - W / 2;
    const y = (Math.floor(i / nx) + 0.5) * s - H / 2;
    const h = high(x, y);
    // luz de arriba a la izquierda sobre el relieve: así se lee la forma
    const lit = (high(x + s * 1.2, y - s * 1.2) - high(x - s * 1.2, y + s * 1.2)) * 0.55;
    // en espiral desde el centro, como trabaja un motor de render
    const tx = Math.floor((i % nx) / per);
    const ty = Math.floor(Math.floor(i / nx) / per);
    const cx = tx - (TX - 1) / 2;
    const cy = ty - (TY - 1) / 2;
    const ring = Math.max(Math.abs(cx), Math.abs(cy));
    return { x, y, h, l: h > 0.05 ? 0.78 + lit : 0.2 + lit * 0.4, ord: ring * 100 + ((Math.atan2(cy, cx) + Math.PI) / 6.2832) * 99, q: r(), v: r(), tx, ty };
  });
  const order = [...new Set(cells.map((c) => c.ord))].sort((a, b) => a - b);
  const rank = new Map(order.map((o, i) => [o, i]));
  cells.forEach((c) => (c.ord = rank.get(c.ord)!));
  const parts = new Parts();
  const e = [[-W / 2, -H / 2], [W / 2, -H / 2], [W / 2, H / 2], [-W / 2, H / 2]].map(([x, y]) => [x * 1.035, y * 1.045]);
  e.forEach((p, i) => {
    const q = e[(i + 1) % 4];
    parts.rod([p[0], p[1], 0], [q[0], q[1], 0], 0.04, { rough: 0.2 }, 10);
    parts.ball(0.07, p[0], p[1], 0, { rough: 0.2 }, 16);
  });
  parts.rod([-1.5, -H / 2 - 0.1, 0], [-1.9, -H / 2 - 0.8, 0.5], 0.035, { c: HEX.steelDark, rough: 0.28 }, 8);
  parts.rod([1.5, -H / 2 - 0.1, 0], [1.9, -H / 2 - 0.8, 0.5], 0.035, { c: HEX.steelDark, rough: 0.28 }, 8);
  const mat = steel();
  const group = new Group();
  group.add(parts.mesh(mat));
  const all = TX * TY;
  return basic(group, mat, {
    beads: fill(
      [
        {
          n: cells.length,
          put: (i, o, t) => {
            const c = cells[i];
            // cuántas casillas van hechas; dos o tres se trabajan a la vez
            const p = Math.min(1.12, ((t % CYCLE) / CYCLE) * 1.5) * all;
            const k = smooth(0, 2.6, p - c.ord);
            const busy = k > 0 && k < 1 ? 1 : 0;
            const noise = Math.sin(t * (2 + c.v * 3) + c.q * 40);
            o.x = c.x;
            o.y = c.y;
            o.z = lerp((c.q - 0.5) * 0.9, c.h, k) + busy * noise * 0.05 * (1 - k);
            o.r = s * lerp(0.2 + c.v * 0.3, 0.485, k);
            o.l = lerp(0.18 + c.q * 0.55, Math.max(0.08, c.l), k);
            o.a = busy * (1 - k) * 0.9;
            o.g = busy * (1 - k) * 0.15;
          },
        },
      ],
      n,
    ),
  });
};
