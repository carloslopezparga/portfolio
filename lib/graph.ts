/*
 * The skills network: three layers in depth, like a neural network: the
 * skills (input), the projects (hidden) and the jobs and studies (output).
 * Each layer is a sheet of nodes; the sheets stand one behind another,
 * further right each time, and the camera looks at them turned, in a real
 * perspective, so they recede. The input sheet has a column per domain.
 * Pure geometry: the server lays the nodes out in 3D and composes two views
 * of them (the desktop network, with its labels, and the small one drawn on
 * phones); the client projects them on every frame (skillsNet.ts).
 */

const DEG = Math.PI / 180;

export const NET = {
  /** The camera at rest: how far it is from the middle sheet (px, so nodes there are drawn at their own size), and its turn (rad). */
  focal: 2400,
  yaw: 20 * DEG,
  pitch: 7 * DEG,
  /** What moves it by itself: a slow sway about that view (rad, and rad/s of its phase) and a slower nod (pitch)… */
  sway: 6 * DEG,
  swaySpeed: 0.27,
  nod: 1.5 * DEG,
  nodSpeed: 0.17,
  /** …and how far the cursor over the network turns it (yaw, pitch). */
  parallax: [3 * DEG, 2 * DEG],
  /** A drag turns it this much per pixel (the nearest sheet about follows the pointer), and it comes home like a critically damped spring of this stiffness (with the speed it was let go at). */
  turn: 0.0025,
  home: 14,
  /** The sheets: how far apart in depth, where each is across (its middle), and the spacing of its columns and rows (wider further back, where the perspective draws them closer, since the labels keep their size). */
  depth: 200,
  x: [-560, 60, 560],
  col: [124, 160, 220],
  row: [108, 120, 134],
  /** Each node stands a little in front of or behind its sheet (± px, fixed per node), so the sheets have some thickness. */
  thick: 34,
  /** A node's reach, for the frame of the view: half its label's width, its disc's radius (scaled by the depth) and the label under it (not scaled). */
  node: { half: 54, disc: 32, label: 40 },
  /** The margin around the network at rest (px), where the glow and the sway's reach go. */
  margin: [16, 6],
  /** How far a lit node comes towards the camera (px). */
  lift: 120,
  /** The panes of glass behind each layer: how far they reach past its nodes (px; below, past the labels too) and their corners' radius. */
  pane: { side: 72, above: 62, below: 104, r: 36 },
  /** The phones' view: no labels, the network seen from a little higher (so the depth also spreads it down the screen), with larger nodes (their radius, px of the network). */
  mini: { focal: 1800, yaw: 22 * DEG, pitch: 20 * DEG, radius: 40, margin: [6, 6] as [number, number], pane: { side: 70, above: 66, below: 66, r: 38 } },
};

export interface NetNode {
  id: string;
  /** 0 skills, 1 projects, 2 jobs and studies */
  layer: number;
  x: number;
  y: number;
  z: number;
}
/** A composition of the network: the camera at rest, the middle of what it sees (the stage is centred on it) and the size it takes (px). */
export interface NetView {
  focal: number;
  yaw: number;
  pitch: number;
  centre: [number, number];
  size: [number, number];
}
/** A layer's pane: its outline in the sheet's plane (x, y) and the plane's depth. */
export interface NetPane {
  pts: [number, number][];
  z: number;
}
export interface NetLayout {
  nodes: NetNode[];
  /** the layers' panes, for each view (the phones' have no labels to reach past) */
  panes: { full: NetPane[]; mini: NetPane[] };
  /** the desktop network, with its labels */
  full: NetView;
  /** the phones' small network, drawn on a canvas */
  mini: NetView;
}

/**
 * The camera at a yaw and a pitch: a function from a point of the network
 * (and how far it is lifted towards the camera) to where it is seen (x right,
 * y down, from the point the camera looks at), how large (1 on the middle
 * sheet) and how near (larger is nearer).
 */
export function camera(yaw: number, pitch: number, focal = NET.focal) {
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  return (x: number, y: number, z: number, lift = 0): [number, number, number, number] => {
    const x1 = x * cy + z * sy;
    const z1 = -x * sy + z * cy;
    const near = y * sp + z1 * cp + lift;
    const k = focal / (focal - near);
    return [x1 * k, -(y * cp - z1 * sp) * k, k, near];
  };
}

/** Each layer's pane: a rounded rectangle in its sheet's plane, around its nodes (and their labels). */
function netPanes(nodes: NetNode[], pane: { side: number; above: number; below: number; r: number }): NetPane[] {
  return [0, 1, 2].flatMap((l) => {
    const ns = nodes.filter((n) => n.layer === l);
    if (!ns.length) return [];
    const x0 = Math.min(...ns.map((n) => n.x)) - pane.side;
    const x1 = Math.max(...ns.map((n) => n.x)) + pane.side;
    const y0 = Math.min(...ns.map((n) => n.y)) - pane.below;
    const y1 = Math.max(...ns.map((n) => n.y)) + pane.above;
    const pts: [number, number][] = [];
    const corner = (cx: number, cy: number, a0: number) => {
      for (let j = 0; j <= 5; j++) {
        const a = a0 + (j / 5) * (Math.PI / 2);
        pts.push([Math.round(cx + Math.cos(a) * pane.r), Math.round(cy + Math.sin(a) * pane.r)]);
      }
    };
    corner(x1 - pane.r, y1 - pane.r, 0);
    corner(x0 + pane.r, y1 - pane.r, Math.PI / 2);
    corner(x0 + pane.r, y0 + pane.r, Math.PI);
    corner(x1 - pane.r, y0 + pane.r, Math.PI * 1.5);
    return [{ pts, z: Math.round(ns.reduce((t, n) => t + n.z, 0) / ns.length) }];
  });
}

/**
 * The frame of a view: the box around every node as the camera sees it, with
 * each node's reach, the panes and a margin; with sweep, over the whole of the
 * sway and the nod too (the phones' view, seen from higher, moves up and down
 * as it turns).
 */
function frame(nodes: NetNode[], panes: NetPane[], focal: number, yaw: number, pitch: number, reach: (k: number) => [number, number, number], margin: [number, number], sweep = false): NetView {
  let x0 = Infinity;
  let x1 = -Infinity;
  let y0 = Infinity;
  let y1 = -Infinity;
  const turns = sweep ? [-1, -0.5, 0, 0.5, 1] : [0];
  for (const a of turns)
    for (const b of sweep ? [-1, 1] : [0]) {
      const see = camera(yaw + a * NET.sway, pitch + b * NET.nod, focal);
      for (const p of panes)
        for (const [px, py] of p.pts) {
          const [x, y] = see(px, py, p.z);
          x0 = Math.min(x0, x);
          x1 = Math.max(x1, x);
          y0 = Math.min(y0, y);
          y1 = Math.max(y1, y);
        }
      for (const n of nodes) {
        const [x, y, k] = see(n.x, n.y, n.z);
        const [half, up, down] = reach(k);
        x0 = Math.min(x0, x - half);
        x1 = Math.max(x1, x + half);
        y0 = Math.min(y0, y - up);
        y1 = Math.max(y1, y + down);
      }
    }
  const r = (v: number) => Math.round(v);
  return { focal, yaw, pitch, centre: [(x0 + x1) / 2, (y0 + y1) / 2], size: [r(x1 - x0 + 2 * margin[0]), r(y1 - y0 + 2 * margin[1])] };
}

/**
 * The three sheets. Each is given as its columns (the skills' are their
 * domains; a list of ids is split into columns of three); a shorter column is
 * centred. Every node sits a little off its sheet's plane, by a fixed amount.
 */
export function netLayout(layers: (string[] | string[][])[]): NetLayout {
  const nodes: NetNode[] = [];
  let n = 0;
  layers.forEach((layer, l) => {
    const cols: string[][] = Array.isArray(layer[0]) ? (layer as string[][]) : Array.from({ length: Math.ceil(layer.length / 3) }, (_, c) => (layer as string[]).slice(c * 3, c * 3 + 3));
    cols.forEach((col, c) =>
      col.forEach((id, i) => {
        // a fixed, scattered offset off the sheet (golden-ratio steps: no two neighbours alike)
        const off = (((n++ * 0.618034) % 1) * 2 - 1) * NET.thick;
        nodes.push({ id, layer: l, x: NET.x[l] + (c - (cols.length - 1) / 2) * NET.col[l], y: ((col.length - 1) / 2 - i) * NET.row[l], z: (1 - l) * NET.depth + off });
      }),
    );
  });
  const m = NET.mini;
  const panes = { full: netPanes(nodes, NET.pane), mini: netPanes(nodes, m.pane) };
  return {
    nodes,
    panes,
    full: frame(nodes, panes.full, NET.focal, NET.yaw, NET.pitch, (k) => [Math.max(NET.node.half, NET.node.disc * k), NET.node.disc * k, NET.node.disc * k + NET.node.label], NET.margin as [number, number]),
    mini: frame(nodes, panes.mini, m.focal, m.yaw, m.pitch, (k) => [m.radius * k, m.radius * k, m.radius * k], m.margin, true),
  };
}
