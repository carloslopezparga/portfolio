/*
 * The hero's figure as a cloud of points: a neural network running forward
 * passes (the GitHub profile's «fig. 01»), plus the sphere the points start
 * from. (The names keep the word "chip": it was an exploded AI chip until
 * Block 3, and the scene, the shaders and the posters still call it that.) Pure and deterministic (seeded), shared by
 * the WebGL scene (components/figures/scene.ts), the SVG posters that stand
 * in for its first frame (app/chip/[file]/route.ts) and the social card.
 *
 * World units, y up.
 */

import { figureColors, sitePalette } from "./paletas";

export { CLOUD_SIZE, DESKTOP_QUERY } from "./chip-config";

/**
 * Camera: perspective, at (0, 0, dist) looking at the origin. The network is
 * turned (yaw, about y) and then tipped towards the viewer (tilt, about x):
 * v' = Rx(tilt) · Ry(yaw) · v. A three-quarter view from a little above, like
 * the profile's desk instrument.
 */
export const CAM = { fov: 30, dist: 7.9, tilt: 0.2, yaw: -0.42 };

/**
 * The network's slow turn: a sway of ±amp radians about its 3/4 view (a full
 * turn passes angles where the layers line up and it stops reading).
 * yaw(t) = CAM.yaw + amp · sin(speed · t), so at t = 0 it is CAM.yaw.
 */
export const SWAY = { amp: 0.16, speed: 0.17 };

/**
 * The chip's frame (what the posters cover, and where the scene maps ±1) is
 * its square plus this margin on each side, as a fraction of the square.
 */
export const BLEED = 0.15;

/**
 * Accent colours of the points that light up (packets, cores, the figures' coloured dots): the GitHub profile's
 * signal and heat, cyan and orange, each with a second tone. AI is the dark theme's (and the posters'); AI_LIGHT the
 * light theme's, the profile's light tones, which hold on white. A palette applied in lib/paletas.ts brings its own.
 */
export const AI = sitePalette ? [...figureColors(sitePalette, "dark").points] : ["#3fd0e0", "#ff6a2b", "#69c9ff", "#ff9a6b"];
export const AI_LIGHT = sitePalette ? [...figureColors(sitePalette, "light").points] : ["#0e97a6", "#e4521b", "#1f86c7", "#c2410c"];

/**
 * Dot diameters in world units: many tiny ones, some medium, a few large
 * (the hierarchy of evolve.es's sphere). At the desktop size one unit is
 * about 157 px, so these are roughly 1.7, 2.6, 4.2, 6.6 and 9 px.
 */
export const DOT = { xs: 0.0108, s: 0.0166, m: 0.027, l: 0.042, xl: 0.058 };

/** How a part is drawn: its mix of dot sizes and of opacities, as [value, weight] pairs. */
export interface Look {
  sizes: [number, number][];
  alphas: [number, number][];
}
export const look = (sizes: [number, number][], alphas: [number, number][] = [[1, 1]]): Look => ({ sizes, alphas });
export function pick(rnd: () => number, pairs: [number, number][]) {
  let r = rnd() * pairs.reduce((s, p) => s + p[1], 0);
  for (const [v, w] of pairs) if ((r -= w) < 0) return v;
  return pairs[pairs.length - 1][0];
}

export interface Cloud {
  n: number;
  /** assembled position, xyz per point */
  chip: Float32Array;
  /** starting position on the sphere, xyz per point */
  sphere: Float32Array;
  /** world-space diameter */
  size: Float32Array;
  alpha: Float32Array;
  /** four random numbers per point (stagger, headings, twinkle) */
  seed: Float32Array;
  /** layer: 0 inputs, 1–2 hidden, 3 outputs (fractional along an edge), -1 dust */
  layer: Float32Array;
  /** a node's firing slot (coreOf(layer)), or -1 (the nodes are the last points, so they draw on top) */
  core: Float32Array;
  /** die and traces: distance from the chip's axis, for the wave of light that crosses them; -1 elsewhere */
  ring: Float32Array;
}

export interface Packets {
  n: number;
  /** four control points of the trace, xyz each (12 floats per packet point) */
  path: Float32Array;
  /** cumulative length fractions at the 2nd and 3rd control points */
  marks: Float32Array;
  /** speed (laps per clock unit), phase offset, tail index (0 head, then the tail) */
  motion: Float32Array;
  color: Float32Array;
}

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/*
 * The network: four layers side by side along x (inputs, two hidden layers, outputs), every node of a layer joined to
 * every node of the next. As on the GitHub profile's «fig. 01 — forward pass»: Mathematics, Statistics, Engineering
 * and Code in; AI, Automation and Data out. The hidden layers stand on a slight curve in depth, so the figure reads
 * as 3D when it turns. World units, y up.
 */
const LAYER_X = [-1.2, -0.4, 0.4, 1.2];
const LAYER_N = [4, 5, 5, 3];
const LAYER_GAP = [0.4, 0.34, 0.34, 0.5];
/** Lifts the network a little, so it sits in the middle of its square once tipped towards the viewer. */
const LIFT = 0.06;
/** The nodes: [x, y, z] per node, layer by layer. */
/**
 * Depth of each layer's arc (world units): every layer stands on a curve in z, the hidden ones deeper, so the
 * network has volume when it sways (21-12: was 0.3 for the hidden layers and flat inputs and outputs).
 */
const ARC = [0.2, 0.5, 0.5, 0.2];
export const NODES: [number, number, number][][] = LAYER_X.map((x, k) =>
  Array.from({ length: LAYER_N[k] }, (_, i) => {
    const off = i - (LAYER_N[k] - 1) / 2;
    const z = ARC[k] * (Math.cos(off * 0.9) - 0.55) + (k === 1 ? -0.1 : k === 2 ? 0.1 : 0);
    return [x, off * LAYER_GAP[k] + LIFT, z] as [number, number, number];
  }),
);
/** Half the network's width (to its outer nodes) and where the rails end: the wave of light runs across it. */
const HALF_W = 1.2;
const RAIL = { lo: -0.95 + LIFT, hi: 0.95 + LIFT };
/** The node a layer's points belong to fires at core = 2 · layer: the layers light up in turn, a forward pass (shaders.ts). */
export const coreOf = (layer: number) => layer * 2;
/** A lit node's colour: the outputs in orange (heat), the rest in cyan (signal), as on the profile. */
export const coreTint = (core: number, palette: string[] = AI) => palette[core > 5.5 ? 1 : 0];

// Edges a fine, light grain; nodes crisp, with a large dot at their heart; the rails a faint guide.
const EDGE = look([[DOT.xs, 0.62], [DOT.s, 0.33], [DOT.m, 0.05]], [[0.4, 0.35], [0.65, 0.4], [0.95, 0.25]]);
const EDGE_PHONE = look([[DOT.xs, 0.4], [DOT.s, 0.5], [DOT.m, 0.1]], [[0.45, 0.3], [0.7, 0.4], [1, 0.3]]);
const RAILS = look([[DOT.xs, 0.75], [DOT.s, 0.25]], [[0.25, 0.5], [0.45, 0.5]]);
const NODE = look([[DOT.s, 0.5], [DOT.m, 0.5]]);
const HEART = look([[DOT.xl, 1]]);
const DUST = look([[DOT.xs, 0.6], [DOT.s, 0.27], [DOT.m, 0.11], [DOT.l, 0.02]], [[0.6, 0.4], [1, 0.6]]);

interface Pt {
  p: [number, number, number];
  s: number;
  a: number;
  layer: number;
  core: number;
  ring: number;
}

/** Where the wave of light is at x (0 at the inputs, ~0.77 at the outputs; the scene sweeps uWave over it every 4 s). */
const ringAt = (x: number) => ((x + HALF_W) / (2 * HALF_W)) * 0.77;

/**
 * Each edge's weight, 0.2–1 (same seed → same weights): a few strong connections and many faint ones, as in a
 * trained layer. Strong edges get dots closer together and more opaque; faint ones are sparse and see-through,
 * so the forward pass reads as paths instead of a mesh.
 */
function edgeWeights(): number[] {
  const rnd = mulberry32(51);
  const out: number[] = [];
  for (let l = 0; l < 3; l++)
    for (let a = 0; a < LAYER_N[l]; a++)
      for (let b = 0; b < LAYER_N[l + 1]; b++) {
        const r = rnd();
        out.push(r < 0.3 ? 0.85 + 0.15 * rnd() : 0.2 + 0.35 * rnd());
      }
  return out;
}
const WEIGHTS = edgeWeights();

/** The network's parts as dots `pitch` apart along the edges. Returns the ink points and, apart, the nodes (drawn last, on top). */
function sample(rnd: () => number, pitch: number, k: number, phone: boolean): [Pt[], Pt[]] {
  const ink: Pt[] = [];
  const nodes: Pt[] = [];
  type V = [number, number, number];
  const add = (v: V, lk: Look, layer: number, core = -1, dim = 1) =>
    (core >= 0 ? nodes : ink).push({ p: v, s: pick(rnd, lk.sizes) * k, a: pick(rnd, lk.alphas) * dim, layer, core, ring: ringAt(v[0]) });
  /** from a to b, leaving `skip` free at each end; the layer runs from la to lb along it (so hovering stretches it) */
  const line = (a: V, b: V, lk: Look, la: number, lb: number, gap = pitch, skip = 0, dim = 1) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const t0 = skip / len;
    const count = Math.max(1, Math.round((len - 2 * skip) / gap));
    for (let i = 0; i < count; i++) {
      const t = t0 + ((i + 0.5 + (rnd() - 0.5) * 0.4) / count) * (1 - 2 * t0);
      add([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], lk, la + (lb - la) * t, -1, dim);
    }
  };

  // every edge of the forward pass, weighted: strong ones dense and bright, faint ones sparse and see-through
  let e = 0;
  for (let l = 0; l < 3; l++)
    for (const a of NODES[l])
      for (const b of NODES[l + 1]) {
        const w = WEIGHTS[e++];
        line(a, b, phone ? EDGE_PHONE : EDGE, l, l + 1, pitch / (0.15 + 0.85 * w ** 1.3), 0.07, 0.2 + 0.8 * w ** 1.5);
      }
  // the rail each layer stands on (the base line under the instrument is gone: on its own it read as a stray stroke)
  NODES.forEach((layer, l) => {
    const zs = layer.map((n) => n[2]);
    const z = zs.reduce((s, v) => s + v, 0) / zs.length;
    line([LAYER_X[l], RAIL.lo, z], [LAYER_X[l], RAIL.hi, z], RAILS, l, l, pitch * 2.6);
  });

  // the nodes: a small shell of dots round a large one, lit in turn
  const shell = phone ? 9 : 16;
  const golden = Math.PI * (3 - Math.sqrt(5));
  NODES.forEach((layer, l) =>
    layer.forEach((n) => {
      add(n, HEART, l, coreOf(l));
      for (let j = 0; j < shell; j++) {
        const y = 1 - (2 * (j + 0.5)) / shell;
        const q = Math.sqrt(1 - y * y);
        const r = 0.055;
        add([n[0] + r * q * Math.cos(golden * j), n[1] + r * y, n[2] + r * q * Math.sin(golden * j)], NODE, l, coreOf(l));
      }
    }),
  );
  return [ink, nodes];
}

/** The point cloud for n points (same n → same cloud, always). */
export function buildCloud(n: number): Cloud {
  const phone = n < 4000;
  const k = phone ? 1.3 : 1; // fewer points on phones: a little larger
  const dustShare = phone ? 0.03 : 0.035;
  // Dots as close along the edges as the budget allows (phones: a wider pitch), leaving a share for the dust.
  let pitch = phone ? 0.016 : 0.0075;
  let ink: Pt[] = [];
  let cores: Pt[] = [];
  for (let guard = 0; guard < 80; guard++) {
    [ink, cores] = sample(mulberry32(20261215 + n), pitch, k, phone);
    if (ink.length + cores.length <= n * (1 - dustShare)) break;
    pitch *= 1.02;
  }
  const rnd = mulberry32(977 + n);

  // dust: a loose belt around the network (the scene makes it orbit), the rest of the budget
  const dust: Pt[] = [];
  for (let left = n - ink.length - cores.length; left > 0; left--) {
    const th = rnd() * Math.PI * 2;
    const r = 1.45 + 0.35 * rnd();
    dust.push({ p: [r * Math.cos(th), LIFT + (rnd() + rnd() - 1) * 0.7, r * Math.sin(th) * 0.6], s: pick(rnd, DUST.sizes) * k, a: pick(rnd, DUST.alphas), layer: -1, core: -1, ring: -1 });
  }
  const pts = [...dust, ...ink, ...cores];
  pts.length = n;

  // Sphere: a Fibonacci sphere with a little depth, shuffled so each point flies to a random place.
  const order = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const R = 1.3;
  const golden = Math.PI * (3 - Math.sqrt(5));
  const cloud: Cloud = {
    n,
    chip: new Float32Array(n * 3),
    sphere: new Float32Array(n * 3),
    size: new Float32Array(n),
    alpha: new Float32Array(n),
    seed: new Float32Array(n * 4),
    layer: new Float32Array(n),
    core: new Float32Array(n),
    ring: new Float32Array(n),
  };
  pts.forEach((pt, i) => {
    const j = order[i];
    const y = 1 - (2 * (j + 0.5)) / n;
    const q = Math.sqrt(1 - y * y);
    const r = R * (0.86 + 0.14 * rnd());
    cloud.sphere.set([r * q * Math.cos(golden * j), r * y, r * q * Math.sin(golden * j)], i * 3);
    cloud.chip.set(pt.p, i * 3);
    cloud.size[i] = pt.s;
    cloud.alpha[i] = pt.a;
    cloud.seed.set([rnd(), rnd(), rnd(), rnd()], i * 4);
    cloud.layer[i] = pt.layer;
    cloud.core[i] = pt.core;
    cloud.ring[i] = pt.ring;
  });
  return cloud;
}

/** The network's outline per layer (its rail's ends, front and back): what has to keep clear of the texts over it. */
export const NET_BOX: { p: [number, number, number]; layer: number }[] = NODES.flatMap((_, l) =>
  [RAIL.lo, RAIL.hi + 0.07].flatMap((y) => [-0.5, 0.35].map((z) => ({ p: [LAYER_X[l], y, z] as [number, number, number], layer: l }))),
);

/** Data packets: a head and a tail of four points per path, each one input → hidden → hidden → output, with its own pace. */
export const PACKET_TAIL = 5;
const PATHS = 22;
export function buildPackets(): Packets {
  const rnd = mulberry32(7);
  const per = PACKET_TAIL;
  const n = PATHS * per;
  const out: Packets = { n, path: new Float32Array(n * 12), marks: new Float32Array(n * 2), motion: new Float32Array(n * 3), color: new Float32Array(n * 3) };
  for (let ti = 0; ti < PATHS; ti++) {
    const pts = NODES.map((layer) => layer[Math.floor(rnd() * layer.length)]);
    const lens = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2]));
    const total = lens[0] + lens[1] + lens[2];
    const speed = 0.3 + rnd() * 0.3;
    const phase = rnd();
    // (an index into the theme's accents, uAI: the passes that end in AI glow orange, the rest cyan or its second tone)
    const tint = pts[3] === NODES[3][0] ? 1 : ti % 3 === 0 ? 2 : 0;
    for (let k = 0; k < per; k++) {
      const i = ti * per + k;
      out.path.set(pts.flat(), i * 12);
      out.marks.set([lens[0] / total, (lens[0] + lens[1]) / total], i * 2);
      out.motion.set([speed, phase, k], i * 3);
      out.color.set([tint, 0, 0], i * 3);
    }
  }
  return out;
}

/* ---------------- projection (posters and social card) ---------------- */

/** 1 / tan(fov / 2): a point at distance d from the camera lands at focal · x / d, in frame units. */
export const FOCAL = 1 / Math.tan(((CAM.fov / 2) * Math.PI) / 180);

/** Project a world point the way the WebGL scene does at rest: returns 0..1 coordinates over the chip's frame and the view depth. */
export function project(v: ArrayLike<number>, yaw = CAM.yaw, tilt = CAM.tilt): [number, number, number] {
  const x = v[0];
  const y = v[1];
  const z = v[2];
  // rotation about y (yaw), then about x (tilt): v' = Rx · Ry · v
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const x1 = cy * x + sy * z;
  const z1 = -sy * x + cy * z;
  const ct = Math.cos(tilt);
  const st = Math.sin(tilt);
  const y2 = ct * y - st * z1;
  const z2 = st * y + ct * z1;
  const depth = CAM.dist - z2; // distance in front of the camera
  return [(1 + (FOCAL * x1) / depth) / 2, (1 - (FOCAL * y2) / depth) / 2, depth];
}

/** Diameter, as a fraction of the frame, of a point of world size s at a given depth. */
export const projectedSize = (s: number, depth: number) => (s * FOCAL) / depth / 2;

export interface SvgDot {
  /** centre and diameter, in viewBox units */
  x: number;
  y: number;
  d: number;
  alpha: number;
  colour: string;
}

/** Dots as round-capped zero-length strokes, grouped by diameter, opacity and colour, on integer coordinates (finer than a poster is ever drawn). */
export function dotsSVG(dots: SvgDot[], width: number, height: number): string {
  const groups = new Map<string, string[]>();
  for (const dot of dots) {
    if (dot.alpha <= 0) continue;
    const key = `${Math.max(0.5, Math.round(dot.d * 4) / 4)}|${Math.round(dot.alpha * 100) / 100}|${dot.colour}`;
    const list = groups.get(key) ?? [];
    list.push(`M${Math.round(dot.x)} ${Math.round(dot.y)}h0`);
    groups.set(key, list);
  }
  const paths = [...groups.entries()]
    .map(([key, list]) => {
      const [d, a, colour] = key.split("|");
      return `<path stroke="${colour}" stroke-width="${d}"${a === "1" ? "" : ` stroke-opacity="${a}"`} d="${list.join("")}"/>`;
    })
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"><g fill="none" stroke-linecap="round">${paths}</g></svg>`;
}

/**
 * An SVG of the cloud's first frame (the sphere) or of the assembled network
 * without its nodes' colour (for reduced motion and no JavaScript): black dots on
 * transparent, used as a CSS mask so the page paints them in its own ink. Or
 * the cores alone, in their accent colours, used as a plain image.
 */
export function posterSVG(n: number, mode: "sphere" | "still" | "cores"): string {
  const c = buildCloud(n);
  const V = 1000;
  const dots: SvgDot[] = [];
  for (let i = 0; i < c.n; i++) {
    const isCore = c.core[i] >= 0;
    if ((mode === "still" && isCore) || (mode === "cores" && !isCore)) continue;
    const src = mode === "sphere" ? c.sphere : c.chip;
    const [u, v, depth] = project(src.subarray(i * 3, i * 3 + 3));
    dots.push({ x: u * V, y: v * V, d: projectedSize(c.size[i], depth) * V, alpha: mode === "cores" ? 1 : c.alpha[i], colour: mode === "cores" ? coreTint(c.core[i]) : "#000" });
  }
  return dotsSVG(dots, V, V);
}
