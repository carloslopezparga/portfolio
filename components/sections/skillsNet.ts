import { camera, NET, type NetLayout } from "@/lib/graph";

export interface NetLink {
  from: string;
  to: string;
}
export interface NetLit {
  active: string | null;
  ids: Set<string>;
  on: (from: string, to: string) => boolean;
}
export interface NetOptions {
  layout: NetLayout;
  /** each node's element, by id: placed here on every frame (the small network only reads its colour from it) */
  els: Map<string, HTMLElement>;
  links: NetLink[];
  /** no motion: the view at rest, drawn as a still of a forward pass, and redrawn only when something changes */
  reduced: boolean;
  /** the phones' network: the nodes are drawn on the canvas, nothing follows the pointer, fewer motes, a lower resolution */
  mini?: boolean;
  /** what is lit now: the active node (if any), the nodes linked to it, and whether a link is one of its own */
  lit: () => NetLit;
}
export interface NetHandle {
  dispose: () => void;
  /** something changed (the active node, the theme): read the colours again and draw */
  refresh: () => void;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const damp = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
/** a fixed sequence of pseudo-random numbers (the motes are the same on every visit) */
const random = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const rgbOf = (s: string) => s.split(/[\s,]+/).map(Number) as [number, number, number];
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(" ");

/** How fast a signal runs along a link (px of the network per second): from the skills to the projects in about a second, to the jobs in about two. */
const SPEED = 560;
/** Every so often the whole input layer fires, softly, from front to back: a forward pass. */
const WAVE = 7;
/** The active node fires as it lights, and again every so often while it stays lit. */
const REFIRE = 2.4;
/** A disc's radius at scale 1 (CSS: 56 and 64 px), and the small network's spheres (px of the network). */
const DISC = { skill: 28, ref: 32 };
const SPHERE = { skill: 29, ref: 34 };
const SPRITE = 64;
/** a tail's image: its length and its width (the line is the middle third) */
const STREAK = [128, 9];

interface Signal {
  /** the link, its progress (0 → 1; below 0 it has not left yet), its speed (progress per second) and strength (0 → 1) */
  l: number;
  t: number;
  v: number;
  s: number;
}

/**
 * The skills network in motion, in a real perspective. The nodes are DOM
 * elements (logos and text stay crisp and accessible): on every frame each is
 * placed where the camera sees it, its disc sized, blurred and the node faded
 * by its depth (the label keeps its size, so it stays legible) and stacked
 * nearest on top. Behind them, on a 2D canvas: motes of dust in the volume
 * around the network, the links (a gradient from the skill's colour to its
 * project's, fainter with depth), a contained glow behind each node and the
 * signals that run along the links. No WebGL.
 *
 * The signals are a forward pass: the active node fires (it lights, a ring
 * spreads from it) and its signals run to where the skill was used; a node
 * lights when a signal reaches it. Every few seconds the whole input layer
 * fires softly, front to back, and the pass reaches the projects and then the
 * jobs and studies. The focus follows the active node: discs at its depth are
 * sharp, the rest a little soft.
 *
 * The view sways and nods slowly, leans towards the cursor, and a drag
 * orbits it: let go, it keeps its speed for a moment and comes home. The loop
 * only runs while the network is on screen and the tab is visible, and the
 * sway holds while the pointer or the focus is on it. With reduced motion it
 * draws once, a still of a pass halfway through, and again on each change.
 *
 * The phones' network (mini) is the same engine with no DOM nodes: they are
 * spheres on the canvas, it drifts by itself, and it is lighter (fewer motes,
 * a resolution of at most 1.5). On either, if the frames come slowly the
 * canvas steps down to a lower resolution (the nodes' DOM stays sharp).
 */
export function mountNet(stage: HTMLElement, canvas: HTMLCanvasElement, opts: NetOptions): NetHandle {
  const ctx = canvas.getContext("2d");
  if (!ctx) return { dispose: () => {}, refresh: () => {} };
  const html = document.documentElement;
  const mini = !!opts.mini;
  const view = mini ? opts.layout.mini : opts.layout.full;
  const { nodes } = opts.layout;
  const N = nodes.length;
  const els = nodes.map((n) => opts.els.get(n.id) ?? null);
  const index = new Map(nodes.map((n, i) => [n.id, i]));
  const disc = nodes.map((n) => (n.layer === 0 ? DISC.skill : DISC.ref));
  const sphere = nodes.map((n) => (n.layer === 0 ? SPHERE.skill : SPHERE.ref));
  // where each node is seen: x, y (stage px), scale, nearness
  const seen = nodes.map(() => [0, 0, 1, 0]);
  const lift = new Float32Array(N);
  const shade = new Float32Array(N).fill(1);
  /** how lit each node is by the signals (decays), and how long ago a ring spread from it (-1: none) */
  const act = new Float32Array(N);
  const ring = new Float32Array(N).fill(-1);
  const blur = new Float32Array(N);
  const rgb = nodes.map(() => "128 128 128");
  const logo = els.map((el) => !!el?.classList.contains("net-logo"));
  const links = opts.links
    .map((l) => ({ a: index.get(l.from)!, b: index.get(l.to)!, from: l.from, to: l.to }))
    .filter((l) => l.a !== undefined && l.b !== undefined)
    .map((l, i) => {
      const A = nodes[l.a];
      const B = nodes[l.b];
      const len = Math.hypot(B.x - A.x, B.y - A.y, B.z - A.z);
      return { ...l, len, v: SPEED / len, phase: (i * 0.618) % 1, pace: 0.12 + 0.07 * ((i * 0.37) % 1) };
    });
  const out = nodes.map((_, i) => links.flatMap((l, j) => (l.a === i ? [j] : [])));
  const into = nodes.map((_, i) => links.flatMap((l, j) => (l.b === i ? [j] : [])));
  const signals: Signal[] = [];
  /** fires waiting for their turn in a wave (engine time, node, strength) */
  const queue: { at: number; i: number; s: number }[] = [];
  /** the DOM values last written, so an unchanged one is not written again */
  const wrote = nodes.map(() => ({ t: "", k: "", o: "", z: "", b: "" }));

  // the depth cues are relative to how near the nodes are at rest: 0 the furthest, 1 the nearest
  const rest = camera(view.yaw, view.pitch, view.focal);
  const nears = nodes.map((n) => rest(n.x, n.y, n.z)[3]);
  const nearMin = Math.min(...nears);
  const nearMax = Math.max(...nears);
  const depthOf = (near: number) => clamp((near - nearMin) / Math.max(1, nearMax - nearMin), 0, 1);

  // the layers' panes (lib/graph.ts): glass behind each layer's nodes, in its plane (they show the layers as layers, and turn with them)
  const panes = mini ? opts.layout.panes.mini : opts.layout.panes.full;

  // motes of dust in a box around the network (they show its volume as it turns)
  const rand = random(mini ? 7 : 11);
  const ext = nodes.reduce((b, n) => [Math.min(b[0], n.x), Math.max(b[1], n.x), Math.min(b[2], n.y), Math.max(b[3], n.y), Math.min(b[4], n.z), Math.max(b[5], n.z)], [Infinity, -Infinity, Infinity, -Infinity, Infinity, -Infinity]);
  const box = [ext[0] - 220, ext[1] + 220, ext[2] - 150, ext[3] + 150, ext[4] - 380, ext[5] + 320];
  const motes = Array.from({ length: mini ? 18 : 56 }, () => ({
    x: box[0] + rand() * (box[1] - box[0]),
    y: box[2] + rand() * (box[3] - box[2]),
    z: box[4] + rand() * (box[5] - box[4]),
    vx: (rand() - 0.5) * 7,
    vy: 3 + rand() * 6,
    vz: (rand() - 0.5) * 7,
    r: 0.7 + rand() * 1.1,
    tw: rand() * Math.PI * 2,
  }));

  let w = 1;
  let h = 1;
  let pad = 0;
  let fit = 1;
  let dpr = 1;
  /** the highest resolution the canvas is drawn at: it steps down (2 → 1.5 → 1) if the frames come slowly, and stays there */
  let cap = mini ? 1.5 : 2;
  const gaps: number[] = [];
  let strikes = 0;
  let dark = true;
  let glowRgb = "63 208 224";
  let fgRgb = "232 238 244";
  let raf = 0;
  let last = 0;
  let time = 0;
  let onScreen = false;
  let over = false;
  let sway = 0;
  let waveAt = 1.2;
  let lastActive: string | null | undefined;
  let refireAt = 0;
  let focus = 0;
  /** the cursor over the stage, -1..1 each way, and the lean it has eased to */
  const aim = { x: 0, y: 0 };
  const lean = { x: 0, y: 0 };
  /** the drag's turn and its speed */
  const orbit = { yaw: 0, pitch: 0, vyaw: 0, vpitch: 0 };
  let drag: { id: number; x: number; y: number; t: number; moved: boolean } | null = null;

  // pre-drawn glows (a soft disc per colour) and sparks (a signal's head), so a frame draws images and builds no gradients for them
  const glows = new Map<string, HTMLCanvasElement>();
  const sparks = new Map<string, HTMLCanvasElement>();
  const spheres = new Map<string, HTMLCanvasElement>();
  const streaks = new Map<string, HTMLCanvasElement>();
  const sprite = (paint: (g: CanvasRenderingContext2D, r: number) => void, width = SPRITE, height = SPRITE) => {
    const c = document.createElement("canvas");
    c.width = width;
    c.height = height;
    paint(c.getContext("2d")!, SPRITE / 2);
    return c;
  };
  const glowOf = (c: string) => {
    let s = glows.get(c);
    if (!s)
      glows.set(
        c,
        (s = sprite((g, r) => {
          const grad = g.createRadialGradient(r, r, 0, r, r, r);
          grad.addColorStop(0, `rgb(${c} / 1)`);
          grad.addColorStop(0.22, `rgb(${c} / 0.62)`);
          grad.addColorStop(0.5, `rgb(${c} / 0.2)`);
          grad.addColorStop(0.78, `rgb(${c} / 0.05)`);
          grad.addColorStop(1, `rgb(${c} / 0)`);
          g.fillStyle = grad;
          g.fillRect(0, 0, SPRITE, SPRITE);
        })),
      );
    return s;
  };
  const sparkOf = (c: string) => {
    let s = sparks.get(c);
    if (!s)
      sparks.set(
        c,
        (s = sprite((g, r) => {
          const grad = g.createRadialGradient(r, r, 0, r, r, r);
          // on the dark theme a white-hot core; on the light one the colour itself, deeper in the middle
          grad.addColorStop(0, dark ? `rgb(${mix(rgbOf(c), [255, 255, 255], 0.75)} / 1)` : `rgb(${mix(rgbOf(c), [0, 0, 0], 0.15)} / 1)`);
          grad.addColorStop(0.14, `rgb(${c} / 1)`);
          grad.addColorStop(0.34, `rgb(${c} / ${dark ? 0.32 : 0.22})`);
          grad.addColorStop(1, `rgb(${c} / 0)`);
          g.fillStyle = grad;
          g.fillRect(0, 0, SPRITE, SPRITE);
        })),
      );
    return s;
  };
  // a signal's tail: a soft line that fades in from nothing to its head (an image, drawn turned along the link: cheaper than a stroked gradient)
  const streakOf = (c: string) => {
    let s = streaks.get(c);
    if (!s)
      streaks.set(
        c,
        (s = sprite(
          (g) => {
            const along = g.createLinearGradient(0, 0, STREAK[0], 0);
            along.addColorStop(0, `rgb(${c} / 0)`);
            along.addColorStop(1, `rgb(${c} / 0.85)`);
            g.fillStyle = along;
            g.fillRect(0, 0, STREAK[0], STREAK[1]);
            const across = g.createLinearGradient(0, 0, 0, STREAK[1]);
            across.addColorStop(0, "rgb(0 0 0 / 0)");
            across.addColorStop(0.35, "rgb(0 0 0 / 1)");
            across.addColorStop(0.65, "rgb(0 0 0 / 1)");
            across.addColorStop(1, "rgb(0 0 0 / 0)");
            g.globalCompositeOperation = "destination-in";
            g.fillStyle = across;
            g.fillRect(0, 0, STREAK[0], STREAK[1]);
          },
          STREAK[0],
          STREAK[1],
        )),
      );
    return s;
  };
  // the small network's nodes: a sphere lit from the top left, in a rim of its colour
  const sphereOf = (c: string) => {
    let s = spheres.get(c);
    if (!s)
      spheres.set(
        c,
        (s = sprite((g, r) => {
          const col = rgbOf(c);
          const base = dark ? [11, 18, 28] : [255, 255, 255];
          const body = g.createRadialGradient(r * 0.72, r * 0.6, r * 0.05, r, r, r * 0.94);
          body.addColorStop(0, `rgb(${mix(col, [255, 255, 255], dark ? 0.55 : 0.75)})`);
          body.addColorStop(0.45, `rgb(${mix(col, base, dark ? 0.35 : 0.45)})`);
          body.addColorStop(1, `rgb(${mix(col, base, dark ? 0.72 : 0.2)})`);
          g.fillStyle = body;
          g.beginPath();
          g.arc(r, r, r * 0.94, 0, Math.PI * 2);
          g.fill();
          g.strokeStyle = `rgb(${c})`;
          g.lineWidth = r * 0.1;
          g.stroke();
        })),
      );
    return s;
  };

  const colours = () => {
    dark = html.dataset.theme !== "light";
    const css = getComputedStyle(stage);
    glowRgb = css.getPropertyValue("--glow").trim() || glowRgb;
    fgRgb = css.getPropertyValue("--fg-rgb").trim() || fgRgb;
    els.forEach((el, i) => {
      if (el) rgb[i] = getComputedStyle(el).getPropertyValue("--d-rgb").trim() || rgb[i];
    });
    glows.clear();
    sparks.clear();
    spheres.clear();
    streaks.clear();
  };
  const size = () => {
    w = stage.clientWidth || 1;
    h = stage.clientHeight || 1;
    pad = Math.max(0, (canvas.clientWidth - w) / 2);
    fit = Math.min(w / view.size[0], h / view.size[1]);
    dpr = Math.min(window.devicePixelRatio || 1, cap);
    canvas.width = Math.round((w + 2 * pad) * dpr);
    canvas.height = Math.round((h + 2 * pad) * dpr);
  };
  const resize = () => {
    size();
    draw(0);
  };

  /** a node lights (and a ring spreads from it, if this is more than it already had) */
  const bump = (i: number, s: number) => {
    if (s > act[i] + 0.15 || ring[i] < 0 || ring[i] > 0.5) ring[i] = 0;
    act[i] = Math.max(act[i], s);
  };
  /** a node fires: it lights and sends a signal along each of its links; a node with none (a project, a job) draws them in from the skills that feed it */
  const fire = (i: number, s: number) => {
    if (out[i].length) {
      bump(i, s);
      for (const l of out[i]) signals.push({ l, t: 0, v: links[l].v, s });
    } else
      into[i].forEach((l, j) => {
        bump(links[l].a, s * 0.75);
        signals.push({ l, t: -j * 0.16 * links[l].v, v: links[l].v, s });
      });
    if (signals.length > 180) signals.splice(0, signals.length - 180);
  };

  const draw = (dt: number) => {
    const { active, ids, on } = opts.lit();
    const still = opts.reduced || dt === 0;
    const t = sway;
    const yaw = view.yaw + NET.sway * Math.sin(t * NET.swaySpeed) + lean.x * NET.parallax[0] + orbit.yaw;
    const pitch = view.pitch + NET.nod * Math.sin(t * NET.nodSpeed + 1.3) - lean.y * NET.parallax[1] + orbit.pitch;
    const see = camera(yaw, pitch, view.focal);
    const { centre } = view;
    const activeIndex = active ? (index.get(active) ?? -1) : -1;

    // where the focus is: the active node's depth (or the network's middle), eased
    if (!mini) {
      const want = activeIndex >= 0 ? seen[activeIndex][3] : (nearMin + nearMax) / 2;
      focus = still ? want : damp(focus, want, 3, dt);
    }

    nodes.forEach((n, i) => {
      // the active node and the ones linked to it come towards the camera
      const up = active && ids.has(n.id) ? 1 : 0;
      lift[i] = still ? up : damp(lift[i], up, 9, dt);
      const [x, y, k, near] = see(n.x, n.y, n.z, lift[i] * NET.lift);
      const s = seen[i];
      s[0] = w / 2 + (x - centre[0]) * fit;
      s[1] = h / 2 + (y - centre[1]) * fit;
      s[2] = k * fit;
      s[3] = near;
      const el = els[i];
      if (mini || !el) return;
      const o = wrote[i];
      // the depth scales the disc only (CSS reads --k): the label stays at its real 13 px
      const tr = `translate(${s[0].toFixed(1)}px, ${s[1].toFixed(1)}px) translate(-50%, -50%)`;
      if (tr !== o.t) el.style.transform = o.t = tr;
      const ks = s[2].toFixed(3);
      if (ks !== o.k) el.style.setProperty("--k", (o.k = ks));
      const zs = String(1000 + Math.round(near / 4));
      if (zs !== o.z) el.style.zIndex = o.z = zs;
      // far nodes are fainter, and so are the ones that are not lit while one is (never under 0.65: their labels stay at AA contrast)
      const depth = 0.74 + 0.26 * depthOf(near);
      const to = active && !ids.has(n.id) ? Math.max(0.65, depth * 0.86) : Math.max(depth, up);
      shade[i] = still ? to : damp(shade[i], to, 9, dt);
      const os = shade[i].toFixed(2);
      if (os !== o.o) el.style.opacity = o.o = os;
      // the depth of field: discs away from the focus are a little soft (never a lit one, nor its label)
      const soft = up ? 0 : smooth(240, 720, Math.abs(near - focus)) * (logo[i] ? 0.5 : 0.9);
      blur[i] = still ? soft : damp(blur[i], soft, 6, dt);
      const bs = (Math.round(blur[i] * 5) / 5).toFixed(1);
      if (bs !== o.b) el.style.setProperty("--blur", `${(o.b = bs)}px`);
    });

    ctx.setTransform(dpr, 0, 0, dpr, pad * dpr, pad * dpr);
    ctx.clearRect(-pad, -pad, w + 2 * pad, h + 2 * pad);
    ctx.lineCap = "round";
    const fadeK = (near: number) => 0.3 + 0.7 * depthOf(near);
    const at = (x: number, y: number, z: number): [number, number] => {
      const [sx, sy] = see(x, y, z);
      return [w / 2 + (sx - centre[0]) * fit, h / 2 + (sy - centre[1]) * fit];
    };

    // the panes: glass in the signal's tint, lit along the top edge
    ctx.globalCompositeOperation = "source-over";
    ctx.lineJoin = "round";
    for (const p of panes) {
      let top = Infinity;
      let bottom = -Infinity;
      ctx.beginPath();
      p.pts.forEach(([x, y], j) => {
        const [X, Y] = at(x, y, p.z);
        if (j) ctx.lineTo(X, Y);
        else ctx.moveTo(X, Y);
        top = Math.min(top, Y);
        bottom = Math.max(bottom, Y);
      });
      ctx.closePath();
      const fill = ctx.createLinearGradient(0, top, 0, bottom);
      fill.addColorStop(0, `rgb(${glowRgb} / ${dark ? 0.06 : 0.05})`);
      fill.addColorStop(1, `rgb(${glowRgb} / ${dark ? 0.012 : 0.008})`);
      ctx.globalAlpha = 1;
      ctx.fillStyle = fill;
      ctx.fill();
      const edge = ctx.createLinearGradient(0, top, 0, bottom);
      edge.addColorStop(0, `rgb(${fgRgb} / ${dark ? 0.14 : 0.13})`);
      edge.addColorStop(0.6, `rgb(${fgRgb} / ${dark ? 0.05 : 0.05})`);
      edge.addColorStop(1, `rgb(${fgRgb} / 0.015)`);
      ctx.strokeStyle = edge;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.globalCompositeOperation = dark ? "lighter" : "source-over";

    // the motes: tiny and faint far away, larger and softer near (a bokeh), never in the way
    const mote = glowOf(glowRgb);
    for (const m of motes) {
      if (!still) {
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        m.z += m.vz * dt;
        if (m.y > box[3]) m.y = box[2];
        if (m.x < box[0]) m.x = box[1];
        else if (m.x > box[1]) m.x = box[0];
        if (m.z < box[4]) m.z = box[5];
        else if (m.z > box[5]) m.z = box[4];
      }
      const [x, y, k, near] = see(m.x, m.y, m.z);
      const sx = w / 2 + (x - centre[0]) * fit;
      const sy = h / 2 + (y - centre[1]) * fit;
      const d = depthOf(near);
      const r = m.r * k * fit * (2.2 + 4 * d * d) * (mini ? 1.6 : 1);
      const edge = smooth(-pad, 40, sx) * smooth(w + pad, w - 40, sx) * smooth(-pad, 30, sy) * smooth(h + pad, h - 30, sy);
      ctx.globalAlpha = (dark ? 0.32 : 0.22) * (0.35 + 0.65 * (1 - d * 0.6)) * edge * (0.75 + 0.25 * Math.sin(time * 0.9 + m.tw));
      ctx.drawImage(mote, sx - r, sy - r, r * 2, r * 2);
    }

    // the links: a gradient from the skill's colour to its project's, fainter with depth; the active node's own on top, brighter
    for (const pass of [false, true])
      for (const l of links) {
        const lit = !!active && on(l.from, l.to);
        if (lit !== pass) continue;
        const a = seen[l.a];
        const b = seen[l.b];
        const g = ctx.createLinearGradient(a[0], a[1], b[0], b[1]);
        const fa = fadeK(a[3]);
        const fb = fadeK(b[3]);
        const base = lit ? (dark ? 0.85 : 0.9) : (mini ? 0.34 : dark ? 0.2 : 0.22) * (active ? 0.6 : 1);
        g.addColorStop(0, `rgb(${rgb[l.a]} / ${(base * fa).toFixed(3)})`);
        g.addColorStop(1, `rgb(${rgb[l.b]} / ${(base * fb).toFixed(3)})`);
        const k = (a[2] + b[2]) / 2;
        if (lit && dark) {
          // a soft glow under the lit links
          ctx.globalAlpha = 0.16;
          ctx.strokeStyle = g;
          ctx.lineWidth = 6 * k;
          ctx.beginPath();
          ctx.moveTo(a[0], a[1]);
          ctx.lineTo(b[0], b[1]);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        ctx.strokeStyle = g;
        ctx.lineWidth = Math.max(mini ? 0.7 : 0, (lit ? 1.7 : 0.9) * k);
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        ctx.lineTo(b[0], b[1]);
        ctx.stroke();
      }

    // the nodes' glow (behind each disc, contained), and the ring that spreads when one fires
    const order = mini ? nodes.map((_, i) => i).sort((p, q) => seen[p][3] - seen[q][3]) : null;
    const halo = (i: number) => {
      const s = seen[i];
      const lit = active && ids.has(nodes[i].id) ? 1 : 0;
      const rad = (mini ? sphere[i] : disc[i]) * s[2];
      const glow = dark ? 0.07 + 0.22 * lit + 0.5 * act[i] : 0.05 + 0.12 * lit + 0.3 * act[i];
      const r = rad * (1.8 + 0.7 * act[i] + 0.3 * lit);
      ctx.globalAlpha = glow * fadeK(s[3]);
      ctx.drawImage(glowOf(rgb[i]), s[0] - r, s[1] - r, r * 2, r * 2);
      if (ring[i] >= 0) {
        const p = ring[i] / 0.9;
        ctx.globalAlpha = (1 - p) * (1 - p) * (dark ? 0.7 : 0.55) * Math.min(1, act[i] + 0.2);
        ctx.strokeStyle = `rgb(${rgb[i]})`;
        ctx.lineWidth = 1.3 * s[2];
        ctx.beginPath();
        ctx.arc(s[0], s[1], rad * (1.05 + 0.75 * p), 0, Math.PI * 2);
        ctx.stroke();
      }
    };
    if (!mini) for (let i = 0; i < N; i++) halo(i);

    // the signals: the steady trickle along every link (faster on the active node's), and the fired ones, brighter
    const comet = (l: (typeof links)[number], u: number, alpha: number, size: number, tail: number) => {
      if (alpha < 0.01) return;
      const a = seen[l.a];
      const b = seen[l.b];
      const x = a[0] + (b[0] - a[0]) * u;
      const y = a[1] + (b[1] - a[1]) * u;
      const k = a[2] + (b[2] - a[2]) * u;
      const f = fadeK(a[3] + (b[3] - a[3]) * u);
      const u0 = Math.max(0, u - tail);
      const x0 = a[0] + (b[0] - a[0]) * u0;
      const y0 = a[1] + (b[1] - a[1]) * u0;
      const c = rgb[l.a];
      const len = Math.hypot(x - x0, y - y0);
      ctx.globalAlpha = alpha * f;
      if (len > 1) {
        // the tail, turned along the link (its image's middle third is the line: 1.6 px at scale 1)
        const cos = ((x - x0) / len) * dpr;
        const sin = ((y - y0) / len) * dpr;
        const thick = 1.6 * k * 3;
        ctx.setTransform(cos, sin, -sin, cos, (pad + x0) * dpr, (pad + y0) * dpr);
        ctx.drawImage(streakOf(c), 0, -thick / 2, len, thick);
        ctx.setTransform(dpr, 0, 0, dpr, pad * dpr, pad * dpr);
      }
      const r = size * k;
      ctx.drawImage(sparkOf(c), x - r, y - r, r * 2, r * 2);
    };
    const env = (u: number) => smooth(0, 0.08, u) * (1 - smooth(0.9, 1, u));
    for (const l of links) {
      const lit = !!active && on(l.from, l.to);
      if (still && !opts.reduced) continue;
      if (opts.reduced) {
        // the still: one signal per link, all the same distance from their skill (a wavefront halfway through), two on the active node's links
        if (lit) for (const u of [0.32, 0.72]) comet(l, u, 0.95, 7, 0.12);
        else comet(l, clamp(420 / l.len, 0.05, 0.95), active ? 0.4 : 0.7, 6, 0.1);
        continue;
      }
      l.phase = (l.phase + dt * l.pace * (lit ? 2.6 : 1)) % 1;
      const n = lit ? 2 : 1;
      for (let j = 0; j < n; j++) {
        const u = (l.phase + j / n) % 1;
        comet(l, u, env(u) * (lit ? 0.95 : active ? 0.22 : 0.42) * (mini ? 0.8 : 1), lit ? 6.5 : 5, lit ? 0.14 : 0.08);
      }
    }
    if (!opts.reduced)
      for (let j = signals.length - 1; j >= 0; j--) {
        const sg = signals[j];
        if (!still) sg.t += sg.v * dt;
        if (sg.t >= 1) {
          bump(links[sg.l].b, sg.s * 0.9);
          signals.splice(j, 1);
          continue;
        }
        if (sg.t > 0) comet(links[sg.l], sg.t, env(sg.t) * (0.45 + 0.55 * sg.s), 6 + 3.5 * sg.s, 0.12 + 0.1 * sg.s);
      }

    if (mini && order) {
      // the small network's nodes, furthest first: their glow, then the sphere over the links
      for (const i of order) halo(i);
      ctx.globalCompositeOperation = "source-over";
      for (const i of order) {
        const s = seen[i];
        const r = sphere[i] * s[2] * (1 + 0.12 * act[i]);
        ctx.globalAlpha = 0.55 + 0.45 * fadeK(s[3]);
        ctx.drawImage(sphereOf(rgb[i]), s[0] - r, s[1] - r, r * 2, r * 2);
      }
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  };

  const step = (dt: number) => {
    time += dt;
    // the waves: the whole input layer fires, from front to back
    if (time >= waveAt) {
      waveAt = time + WAVE;
      const inputs = nodes.map((n, i) => ({ n, i })).filter(({ n }) => n.layer === 0);
      const xs = inputs.map(({ i }) => seen[i][0]);
      const x0 = Math.min(...xs);
      const x1 = Math.max(...xs);
      for (const { i } of inputs) queue.push({ at: time + 0.05 + 0.7 * ((seen[i][0] - x0) / Math.max(1, x1 - x0)), i, s: mini ? 0.55 : 0.4 });
    }
    for (let j = queue.length - 1; j >= 0; j--)
      if (queue[j].at <= time) {
        fire(queue[j].i, queue[j].s);
        queue.splice(j, 1);
      }
    // the active node fires as it lights, and again every so often while it stays lit
    const { active } = opts.lit();
    if (active !== lastActive) {
      lastActive = active;
      refireAt = time;
    }
    if (active && time >= refireAt) {
      const i = index.get(active);
      if (i !== undefined) fire(i, 1);
      refireAt = time + REFIRE;
    }
    for (let i = 0; i < N; i++) {
      act[i] *= Math.exp(-dt * 1.4);
      if (ring[i] >= 0) ring[i] = ring[i] + dt > 0.9 ? -1 : ring[i] + dt;
    }
  };

  const frame = (now: number) => {
    raf = 0;
    const gap = now - last;
    const dt = Math.min(0.05, gap / 1000);
    last = now;
    // a machine that draws the canvas slowly (no GPU, a busy processor) gets fewer pixels: if more than one frame in eight
    // comes late (half again the screen's own interval) for two stretches of 90 in a row, a lower resolution
    if (dpr > 1 && gap < 200) {
      gaps.push(gap);
      if (gaps.length === 90) {
        gaps.sort((a, b) => a - b);
        const late = gaps.filter((g) => g > gaps[9] * 1.5).length / gaps.length;
        gaps.length = 0;
        strikes = late > 0.12 ? strikes + 1 : 0;
        if (strikes === 2) {
          strikes = 0;
          cap = Math.max(1, dpr - 0.5);
          size();
        }
      }
    }
    // the sway holds while the pointer or the keyboard is on the network
    if (mini || (!over && !drag && !stage.contains(document.activeElement))) sway += dt;
    lean.x = damp(lean.x, over ? aim.x : 0, 4, dt);
    lean.y = damp(lean.y, over ? aim.y : 0, 4, dt);
    if (!drag?.moved) {
      const c = 2 * Math.sqrt(NET.home);
      orbit.vyaw += (-NET.home * orbit.yaw - c * orbit.vyaw) * dt;
      orbit.vpitch += (-NET.home * orbit.pitch - c * orbit.vpitch) * dt;
      orbit.yaw += orbit.vyaw * dt;
      orbit.pitch += orbit.vpitch * dt;
    }
    step(dt);
    draw(Math.max(dt, 1e-4));
    schedule();
  };
  const schedule = () => {
    if (!raf && !opts.reduced && onScreen && !document.hidden) raf = requestAnimationFrame(frame);
  };
  const wake = () => {
    if (raf) return;
    last = performance.now();
    schedule();
  };

  const io = new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting;
    wake();
  });
  io.observe(stage);
  const ro = new ResizeObserver(resize);
  ro.observe(stage);
  document.addEventListener("visibilitychange", wake);

  // the pointer: the lean, and the drag that orbits (a mouse only; a finger scrolls the page)
  const move = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const r = stage.getBoundingClientRect();
    aim.x = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
    aim.y = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);
    over = true;
    if (!drag || drag.id !== e.pointerId) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 5) {
      drag.moved = true;
      drag.x = e.clientX;
      drag.y = e.clientY;
      stage.setPointerCapture(e.pointerId);
      html.dataset.grabbing = "";
    }
    if (!drag.moved) return;
    const dt = Math.max(0.004, (e.timeStamp - drag.t) / 1000);
    const dyaw = (e.clientX - drag.x) * NET.turn;
    const dpitch = (e.clientY - drag.y) * NET.turn * 0.6;
    drag.x = e.clientX;
    drag.y = e.clientY;
    drag.t = e.timeStamp;
    orbit.yaw = clamp(orbit.yaw + dyaw, -1.1, 0.9);
    orbit.pitch = clamp(orbit.pitch - dpitch, -0.5, 0.5);
    orbit.vyaw = clamp(orbit.vyaw * 0.5 + (dyaw / dt) * 0.5, -3, 3);
    orbit.vpitch = clamp(orbit.vpitch * 0.5 - (dpitch / dt) * 0.5, -2, 2);
  };
  const down = (e: PointerEvent) => {
    if (e.pointerType === "mouse" && e.button === 0) drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, moved: false };
  };
  const up = (e: PointerEvent) => {
    if (!drag || drag.id !== e.pointerId) return;
    // a drag is not a click on the node it began on
    if (drag.moved) stage.addEventListener("click", (c) => c.stopPropagation(), { capture: true, once: true });
    drag = null;
    delete html.dataset.grabbing;
  };
  const leave = () => (over = false);
  const interactive = !mini && !opts.reduced;
  if (interactive) {
    stage.addEventListener("pointermove", move);
    stage.addEventListener("pointerdown", down);
    stage.addEventListener("pointerup", up);
    stage.addEventListener("pointercancel", up);
    stage.addEventListener("pointerleave", leave);
  }

  // the still (reduced motion): the input layer has just fired and the pass is halfway to the jobs
  if (opts.reduced)
    nodes.forEach((n, i) => {
      act[i] = n.layer === 0 ? 0.35 : n.layer === 1 ? 0.25 : 0;
    });
  colours();
  resize();
  return {
    dispose: () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", wake);
      if (interactive) {
        stage.removeEventListener("pointermove", move);
        stage.removeEventListener("pointerdown", down);
        stage.removeEventListener("pointerup", up);
        stage.removeEventListener("pointercancel", up);
        stage.removeEventListener("pointerleave", leave);
      }
      delete html.dataset.grabbing;
    },
    refresh: () => {
      colours();
      if (opts.reduced || !raf) draw(0);
    },
  };
}
