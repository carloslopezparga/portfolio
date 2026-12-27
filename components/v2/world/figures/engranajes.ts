import { CylinderGeometry, ExtrudeGeometry, Group, Path, Shape } from "three";
import { Parts, type Steel, steel } from "../solid";
import type { Make } from "../types";
import { clamp01, HEX, rng, smooth } from "../util";

const M = 0.17;
/** Un engranaje por trabajo: PropHero, Grupo Lalala, Induforum y Classy. Dientes y sitio; giran encajados de verdad. */
export const TRAIN = [
  { z: 26, x: 0.1, y: 1.02 },
  { z: 36, x: 0, y: 0, from: 0, ang: -2.42 },
  { z: 18, x: 0, y: 0, from: 0, ang: -0.32 },
  { z: 22, x: 0, y: 0, from: 2, ang: -1.52 },
].map((g) => ({ ...g, r: (g.z * M) / 2, w: 0, a: 0 }));
TRAIN.forEach((g, i) => {
  if (g.from === undefined) {
    g.w = 0.2;
    return;
  }
  const p = TRAIN[g.from];
  g.x = p.x + Math.cos(g.ang!) * (p.r + g.r);
  g.y = p.y + Math.sin(g.ang!) * (p.r + g.r);
  g.w = (-p.w * p.z) / g.z;
  // el diente de uno entra en el hueco del otro
  g.a = g.ang! + Math.PI + ((g.ang! - p.a) * p.z - Math.PI) / g.z;
  void i;
});
const DEEP = 0.42;

/** Contorno de un engranaje: dientes trapezoidales con flancos algo curvos, que a esta escala se leen como evolventes. */
function outline(z: number): [number, number][] {
  const R = (z * M) / 2;
  const add = M * 0.92;
  const ded = M * 1.12;
  const pts: [number, number][] = [];
  const pitch = (Math.PI * 2) / z;
  const at = (a: number, r: number) => pts.push([Math.cos(a) * r, Math.sin(a) * r]);
  for (let k = 0; k < z; k++) {
    const a = k * pitch;
    at(a - pitch * 0.335, R - ded);
    at(a - pitch * 0.295, R - ded * 0.62);
    at(a - pitch * 0.235, R);
    at(a - pitch * 0.165, R + add * 0.62);
    at(a - pitch * 0.115, R + add);
    at(a + pitch * 0.115, R + add);
    at(a + pitch * 0.165, R + add * 0.62);
    at(a + pitch * 0.235, R);
    at(a + pitch * 0.295, R - ded * 0.62);
    at(a + pitch * 0.335, R - ded);
  }
  return pts;
}

export const engranajes: Make = (n, low) => {
  const group = new Group();
  const wheels: { g: Group; m: Steel }[] = [];
  const seg = low ? 2 : 3;
  for (const [i, t] of TRAIN.entries()) {
    const parts = new Parts();
    const s = new Shape();
    outline(t.z).forEach(([x, y], k) => (k ? s.lineTo(x, y) : s.moveTo(x, y)));
    s.closePath();
    // aligeramiento: ventanas entre radios, como en una rueda de maquinaria
    const spokes = t.z > 30 ? 6 : t.z > 20 ? 5 : 0;
    const ri = 0.62;
    const ro = t.r - 0.5;
    for (let k = 0; k < spokes; k++) {
      const a0 = (k / spokes) * Math.PI * 2;
      const a1 = ((k + 1) / spokes) * Math.PI * 2;
      const wi = 0.13 / ri;
      const wo = 0.13 / ro;
      const h = new Path();
      h.absarc(0, 0, ro, a0 + wo, a1 - wo, false);
      h.absarc(0, 0, ri, a1 - wi, a0 + wi, true);
      h.closePath();
      s.holes.push(h);
    }
    const bore = new Path();
    bore.absarc(0, 0, 0.3, 0, Math.PI * 2, true);
    s.holes.push(bore);
    const face = { c: i === 3 ? HEX.steelDark : HEX.steel, rough: 0.36, turned: true };
    parts.add(new ExtrudeGeometry(s, { depth: DEEP - 0.08, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.03, bevelOffset: -0.03, bevelSegments: seg, curveSegments: low ? 10 : 18 }).translate(0, 0, -DEEP / 2 + 0.04), face);
    // cubo central, aro de señal y tornillos
    const cyl = (r: number, h: number, z: number, f: object, sg = low ? 28 : 48) => parts.add(new CylinderGeometry(r, r, h, sg).rotateX(Math.PI / 2).translate(0, 0, z), f);
    const hub = new Shape();
    hub.absarc(0, 0, 0.5, 0, Math.PI * 2, false);
    const hb = new Path();
    hb.absarc(0, 0, 0.3, 0, Math.PI * 2, true);
    hub.holes.push(hb);
    parts.add(new ExtrudeGeometry(hub, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.025, bevelOffset: -0.025, bevelSegments: 2, curveSegments: low ? 14 : 24 }).translate(0, 0, DEEP / 2 - 0.02), { c: HEX.steel, rough: 0.24, turned: true });
    parts.ring(0.565, 0.022, [0, 0, DEEP / 2 + 0.004], { c: HEX.steel, rough: 0.3, glow: 1 }, low ? 40 : 72);
    const bolts = 6;
    for (let k = 0; k < bolts; k++) {
      const a = (k / bolts) * Math.PI * 2;
      parts.add(new CylinderGeometry(0.036, 0.036, 0.04, 6).rotateX(Math.PI / 2).translate(Math.cos(a) * 0.4, Math.sin(a) * 0.4, DEEP / 2 + 0.13), { c: HEX.steelDark, rough: 0.3 });
    }
    void cyl;
    const m = steel();
    const g = new Group();
    g.position.set(t.x, t.y, 0);
    g.add(parts.mesh(m));
    group.add(g);
    wheels.push({ g, m });
  }
  // ejes y pletina de fondo: recoge las sombras y une las cuatro ruedas
  const fix = new Parts();
  for (const t of TRAIN) {
    const f = { c: HEX.steel, rough: 0.16 };
    fix.add(new CylinderGeometry(0.27, 0.27, 0.9, low ? 28 : 48).rotateX(Math.PI / 2).translate(t.x, t.y, 0.02), f);
    fix.add(new CylinderGeometry(0.12, 0.12, 0.05, 24).rotateX(Math.PI / 2).translate(t.x, t.y, 0.49), { c: HEX.graphite, rough: 0.35 });
    const plate = new Shape();
    plate.absarc(0, 0, t.r + 0.55, 0, Math.PI * 2, false);
    fix.add(new ExtrudeGeometry(plate, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2, curveSegments: low ? 36 : 72 }).translate(t.x, t.y, -0.72), { c: HEX.graphite, rough: 0.46, metal: 0.92 });
  }
  const fm = steel();
  group.add(fix.mesh(fm));
  const mats = [...wheels.map((w) => w.m), fm];
  const x0 = Math.min(...TRAIN.map((t) => t.x - t.r)) - 0.8;
  const x1 = Math.max(...TRAIN.map((t) => t.x + t.r)) + 1.4;
  mats.forEach((m) => m.u.uWipe.value.set(x0, x1));

  // las bolas: rodamientos alrededor de cada eje y el contorno de cada rueda en puntos, como en la versión anterior
  const r = rng(3);
  const wheel = new Uint8Array(n);
  const pos = new Float32Array(n * 3);
  const rad = new Float32Array(n);
  const total = TRAIN.reduce((a, t) => a + t.r, 0);
  let i = 0;
  TRAIN.forEach((t, w) => {
    const balls = 12;
    for (let k = 0; k < balls && i < n; k++, i++) {
      const a = (k / balls) * Math.PI * 2;
      wheel[i] = w + 4;
      pos.set([Math.cos(a) * 0.42, Math.sin(a) * 0.42, -0.36], i * 3);
      rad[i] = 0.085;
    }
    const pts = outline(t.z);
    const len: number[] = [0];
    pts.forEach((p, k) => {
      const b = pts[(k + 1) % pts.length];
      len.push(len[k] + Math.hypot(b[0] - p[0], b[1] - p[1]));
    });
    const L = len[len.length - 1];
    const want = Math.min(Math.round((n * 0.8 * t.r) / total), Math.round(L / 0.03));
    for (let k = 0, e = 0; k < want && i < n; k++, i++) {
      const d = (k / want) * L;
      while (len[e + 1] < d) e++;
      const u = (d - len[e]) / (len[e + 1] - len[e]);
      const p = pts[e];
      const b = pts[(e + 1) % pts.length];
      const s = 1 - 0.075 / t.r;
      wheel[i] = w;
      pos.set([(p[0] + (b[0] - p[0]) * u) * s, (p[1] + (b[1] - p[1]) * u) * s, DEEP / 2 + 0.012], i * 3);
      rad[i] = 0.0105;
    }
  });
  const used = i;
  for (; i < n; i++) {
    const w = Math.floor(r() * 4);
    wheel[i] = w;
    const a = r() * 6.283;
    pos.set([Math.cos(a) * 0.4, Math.sin(a) * 0.4, 0], i * 3);
    rad[i] = 0;
  }
  void used;

  const live = [0, 0, 0, 0];
  const turnOf = (w: number, t: number) => TRAIN[w].a + TRAIN[w].w * t;
  return {
    group,
    mats,
    solids: (t, _e, k, dt) => {
      wheels.forEach(({ g, m }, w) => {
        g.rotation.z = turnOf(w, t);
        const on = clamp01(1 - Math.abs(k - w) * 1.6);
        live[w] += (on - live[w]) * (dt ? 1 - Math.exp(-dt * 6) : 1);
        m.u.uGlow.value = live[w] * 1.5;
        // el que toca, a plena luz; los demás acompañan
        m.color.setScalar(0.42 + live[w] * 0.62);
        m.u.uT.value = t;
      });
      fm.u.uT.value = t;
    },
    beads: (t, e, { p, c }) => {
      const cs = TRAIN.map((_, w) => [Math.cos(turnOf(w, t)), Math.sin(turnOf(w, t)), Math.cos(turnOf(w, t) * 0.45), Math.sin(turnOf(w, t) * 0.45)]);
      const land = smooth(0.2, 1, e);
      for (let b = 0; b < n; b++) {
        const q = b * 3;
        const j = b * 4;
        const w = wheel[b] % 4;
        const roll = wheel[b] > 3 ? 2 : 0;
        const co = cs[w][roll];
        const si = cs[w][roll + 1];
        const T = TRAIN[w];
        p[j] = T.x + pos[q] * co - pos[q + 1] * si;
        p[j + 1] = T.y + pos[q] * si + pos[q + 1] * co;
        p[j + 2] = pos[q + 2];
        p[j + 3] = rad[b];
        c[q] = roll ? 0 : live[w];
        c[q + 1] = roll ? 1 : 0.5;
        c[q + 2] = roll ? 0 : live[w] * 0.7 * land;
      }
    },
  };
};
