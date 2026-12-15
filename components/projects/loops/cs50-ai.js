// A scene ported as it is from scripts/loops/cs50-ai.html (plain JavaScript, the source of the clip it replaces).
/*
 * A project card's looping background, drawn live in code instead of played from a video (Block 3: no uploaded
 * video; the card in the GitHub profile's identity). The scene is the one in scripts/loops/cs50-ai.html, unchanged but
 * for where it draws (`canvas`) and where it reads its colours (`css`: the dark theme's ink, the card's accent and
 * background, from components/projects/ProjectScene.tsx). It draws one frame per phase, from 0 to 1, and phase 1
 * draws the same picture as phase 0.
 */
export default function scene(canvas, css) {

        /* ------------------------------ the clip ------------------------------ */
  // The frame. The scene fits itself to it (see the camera): another size or shape only needs these two numbers.
  const W = 600;
  const H = 900;
  /** Where the network goes (shares of the frame): under the card's pills, above its text. */
  const BOX = { x0: 0.07, x1: 0.93, y0: 0.12, y1: 0.63 };
  const SECONDS = 7;
  const FPS = 24;
  const query = new URLSearchParams();
  
  /* ---------------- randomness (same generator as lib/chip-cloud.ts) ---------------- */
  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const rnd = mulberry32(20261113);
  function pick(pairs) {
    let r = rnd() * pairs.reduce((s, p) => s + p[1], 0);
    for (const [v, w] of pairs) if ((r -= w) < 0) return v;
    return pairs[pairs.length - 1][0];
  }

  const TAU = Math.PI * 2;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, x) => {
    const t = clamp((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  };

  /* ---------------- the stack ---------------- */
  /*
   * World: y is up, and the signal travels down it. Each layer is a
   * horizontal plane of nodes (x across, z towards the viewer), wide and
   * shallow so that the stack fills a frame that is wider than tall: the
   * input at y = 0, the hidden layer and the row of outputs under it.
   * The sign stands upright on the middle of the input layer, on its
   * post, facing the viewer: its face is drawn in (u, v) = (x, y − FACE).
   *
   * (An odd number of hidden columns: the wires of the two middle columns
   * of the input fan out to the one in the middle. With an even number
   * they ran straight down, one over another, and made two dark lines.)
   */
  const INPUT = { nx: 14, nz: 6, pitch: 0.25, y: 0 };
  const HIDDEN = { nx: 7, nz: 3, pitch: 0.33, y: -1.32 };
  const OUTPUT = { n: 5, gap: 0.42, y: -2.2 };
  for (const L of [INPUT, HIDDEN]) Object.assign(L, { halfX: (L.nx * L.pitch) / 2, halfZ: (L.nz * L.pitch) / 2 });
  /** which output answers to each sign (0: the octagon, 1: the triangle), counted from the left */
  const ANSWER = [1, 3];
  /** the post, from the input layer up to the foot of the face; and the height of the face's centre */
  const POST = 0.54;
  const FACE = POST + 0.756;
  const octagon = Array.from({ length: 8 }, (_, k) => {
    const a = ((22.5 + 45 * k) * Math.PI) / 180;
    return [0.721 * Math.cos(a), 0.721 * Math.sin(a)];
  });
  const triangle = [[-0.781, 0.598], [0.781, 0.598], [0, -0.756]]; // a yield sign: equilateral, point down
  const FRAME = { input: [INPUT.halfX + 0.09, INPUT.halfZ + 0.09], hidden: [HIDDEN.halfX + 0.1, HIDDEN.halfZ + 0.1], output: [((OUTPUT.n - 1) / 2) * OUTPUT.gap + 0.19, 0.14] };

  /* ---------------- camera ---------------- */
  /*
   * From the front and a little above: v' = Rx(tilt) · v, then
   * perspective, so each layer is a trapezium that narrows towards the
   * back. The zoom and the centre are worked out so that the sign and the
   * three layers fill the central 80 % of the frame, whatever its shape.
   *
   * The camera does not move, and neither does the network. A sway,
   * however slight, shifts every dot a fraction of a pixel per frame: the
   * encoder then redraws the whole picture each time, softer than its
   * first frame, and the loop shows a beat where it starts again (and
   * weighs a third more).
   */
  const CAM = { tilt: 0.5, dist: 8, focal: 1, cx: 0, cy: 0 };
  const cosT = Math.cos(CAM.tilt);
  const sinT = Math.sin(CAM.tilt);
  /** world → [screen x, screen y, px per world unit, distance from the camera] */
  function project(x, y, z, out) {
    const y2 = cosT * y - sinT * z;
    const depth = CAM.dist - (sinT * y + cosT * z);
    const s = CAM.focal / depth;
    out[0] = CAM.cx + x * s;
    out[1] = CAM.cy - y2 * s;
    out[2] = s;
    out[3] = depth;
    return out;
  }
  {
    // fit: everything that has to stay in the middle, seen with a focal length of 1
    const corners = [];
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        corners.push([sx * FRAME.input[0], INPUT.y, sz * FRAME.input[1]], [sx * FRAME.hidden[0], HIDDEN.y, sz * FRAME.hidden[1]], [sx * FRAME.output[0], OUTPUT.y, sz * FRAME.output[1]]);
      }
    for (const [u, v] of [...octagon, ...triangle]) corners.push([u, FACE + v, 0]);
    const o = [0, 0, 0, 0];
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const c of corners) {
      project(c[0], c[1], c[2], o);
      x0 = Math.min(x0, o[0]);
      x1 = Math.max(x1, o[0]);
      y0 = Math.min(y0, o[1]);
      y1 = Math.max(y1, o[1]);
    }
    const PAD = 8; // the dots' own radius, and a little air
    const bw = W * (BOX.x1 - BOX.x0);
    const bh = H * (BOX.y1 - BOX.y0);
    CAM.focal = Math.min((bw - 2 * PAD) / (x1 - x0), (bh - 2 * PAD) / (y1 - y0));
    CAM.cx = W * (BOX.x0 + BOX.x1) / 2 - (CAM.focal * (x0 + x1)) / 2;
    CAM.cy = H * (BOX.y0 + BOX.y1) / 2 - (CAM.focal * (y0 + y1)) / 2;
  }
  /** px per world unit at the distance of the scene's middle */
  const UNIT = CAM.focal / CAM.dist;
  /** a length given in px at that distance, in world units: the dots and their spacing keep their size whatever the zoom */
  const px = (n) => n / UNIT;
  /** far things are fainter as well as smaller */
  const haze = (depth) => mix(1, 0.55, smooth(CAM.dist - 1.2, CAM.dist + 2.2, depth));

  /* ---------------- the look: dot sizes and mixes ---------------- */
  // Diameters in px at the middle distance: many fine, some medium, a few large.
  const DOT = { xs: px(2.1), s: px(3.1), m: px(4.7), l: px(7.0), xl: px(9.6) };
  const look = (sizes, alphas = [[1, 1]]) => ({ sizes, alphas });
  const EDGE = look([[DOT.s, 0.56], [DOT.m, 0.38], [DOT.l, 0.06]]);
  const RIM = look([[DOT.xs, 0.5], [DOT.s, 0.5]]);
  const CORNER = look([[DOT.l, 1]]);
  const GRAIN = look([[DOT.xs, 0.74], [DOT.s, 0.22], [DOT.m, 0.04]], [[0.6, 0.22], [1, 0.78]]);
  const POLE = look([[DOT.xs, 0.55], [DOT.s, 0.45]]);
  const BORDER = look([[DOT.xs, 0.8], [DOT.s, 0.2]], [[0.55, 1]]);
  const DUST = look([[DOT.xs, 0.6], [DOT.s, 0.27], [DOT.m, 0.11], [DOT.l, 0.02]], [[0.6, 0.4], [1, 0.6]]);

  /* ---------------- the network ---------------- */
  // (row j runs from the back, j = 0, to the front; column i from left to right)
  const grid = (L, size) => {
    const nodes = [];
    for (let j = 0; j < L.nz; j++) for (let i = 0; i < L.nx; i++) nodes.push({ p: [-L.halfX + (i + 0.5) * L.pitch, L.y, -L.halfZ + (j + 0.5) * L.pitch], size });
    return nodes;
  };
  const inputNodes = grid(INPUT, DOT.m * 0.9);
  const hiddenNodes = grid(HIDDEN, DOT.l * 0.95);
  const outputNodes = [];
  for (let i = 0; i < OUTPUT.n; i++) outputNodes.push({ p: [(i - (OUTPUT.n - 1) / 2) * OUTPUT.gap, OUTPUT.y, 0], size: DOT.xl });

  // Wires. Input to hidden: each hidden node gathers a 2 × 2 patch (a small
  // receptive field), so the hidden layer ends up holding a coarse copy of
  // the sign. Hidden to output: every hidden node to every output.
  const wiresIn = inputNodes.map((_, k) => {
    const i = k % INPUT.nx;
    const j = Math.floor(k / INPUT.nx);
    return { a: k, b: Math.floor(j / 2) * HIDDEN.nx + Math.floor(i / 2), seed: rnd() };
  });
  const wiresOut = [];
  hiddenNodes.forEach((_, a) => outputNodes.forEach((_, b) => wiresOut.push({ a, b, seed: rnd() })));

  // The planes' edges: a fine dotted frame around each layer, a larger dot on each corner.
  const frames = [];
  function frame(y, halfX, halfZ) {
    const corners = [[-halfX, -halfZ], [halfX, -halfZ], [halfX, halfZ], [-halfX, halfZ]];
    corners.forEach(([x, z], c) => {
      const [x1, z1] = corners[(c + 1) % 4];
      const count = Math.max(1, Math.round(Math.hypot(x1 - x, z1 - z) / px(6.4)));
      for (let i = 0; i < count; i++) {
        const t = (i + 0.5 + (rnd() - 0.5) * 0.3) / count;
        frames.push({ p: [mix(x, x1, t), y, mix(z, z1, t)], size: pick(BORDER.sizes), alpha: pick(BORDER.alphas) });
      }
      frames.push({ p: [x, y, z], size: DOT.m, alpha: 0.9 });
    });
  }
  frame(INPUT.y, ...FRAME.input);
  frame(HIDDEN.y, ...FRAME.hidden);
  frame(OUTPUT.y, ...FRAME.output);

  /* ---------------- the signs ---------------- */
  /*
   * A dense outer edge, a finer inner rim, a light grain inside and a
   * post down to the input layer. Every dot also knows the input node it
   * falls into: the sign lies down on the layer, its top at the back and
   * spread over the layer's width (LENS), so the layer lights up the
   * sign's own silhouette, seen flat.
   */
  const centroid = (poly) => poly.reduce((c, p) => [c[0] + p[0] / poly.length, c[1] + p[1] / poly.length], [0, 0]);
  /** the polygon shrunk towards its centre so that its sides move in by `inset` (regular polygons only) */
  function shrink(poly, inset) {
    const c = centroid(poly);
    const m = [(poly[0][0] + poly[1][0]) / 2, (poly[0][1] + poly[1][1]) / 2];
    const apothem = Math.hypot(m[0] - c[0], m[1] - c[1]);
    const k = (apothem - inset) / apothem;
    return poly.map((p) => [c[0] + (p[0] - c[0]) * k, c[1] + (p[1] - c[1]) * k]);
  }
  function inside(poly, u, v) {
    let sign = 0;
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i];
      const b = poly[(i + 1) % poly.length];
      const cross = (b[0] - a[0]) * (v - a[1]) - (b[1] - a[1]) * (u - a[0]);
      if (cross !== 0) {
        if (sign !== 0 && Math.sign(cross) !== sign) return false;
        sign = Math.sign(cross);
      }
    }
    return true;
  }
  const colOf = (x) => clamp(Math.floor((x + INPUT.halfX) / INPUT.pitch), 0, INPUT.nx - 1);
  const rowOf = (z) => clamp(Math.floor((z + INPUT.halfZ) / INPUT.pitch), 0, INPUT.nz - 1);
  /** how the sign lands on the layer: spread across its width, and no deeper than it is */
  const LENS = [2.05, 0.86];

  function buildSign(poly, rimInset) {
    const dots = [];
    const middle = centroid(poly)[1];
    /** a dot at (u, v) on the sign's plane; on the layer it lands at (x, z) */
    const add = (u, v, x, z, lk, alpha = 1) => {
      const heading = rnd() * TAU;
      dots.push({
        p: [u, FACE + v, 0],
        size: pick(lk.sizes),
        alpha: pick(lk.alphas) * alpha,
        node: rowOf(z) * INPUT.nx + colOf(x),
        // where it comes from as the sign forms: a little way off, mostly across the sign's plane
        from: [Math.cos(heading), Math.sin(heading), (rnd() - 0.5) * 0.9],
        reach: px(20) + px(56) * rnd(),
        seed: [rnd(), rnd(), rnd()],
      });
    };
    const face = (u, v, lk) => add(u, v, LENS[0] * u, -LENS[1] * (v - middle), lk);
    const line = (a, b, lk, pitch) => {
      const count = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / pitch));
      for (let i = 0; i < count; i++) {
        const t = (i + 0.5 + (rnd() - 0.5) * 0.3) / count;
        face(mix(a[0], b[0], t), mix(a[1], b[1], t), lk);
      }
    };
    const outline = (pts, lk, pitch) => pts.forEach((p, k) => line(p, pts[(k + 1) % pts.length], lk, pitch));

    outline(poly, EDGE, px(4.8));
    poly.forEach((p) => face(p[0], p[1], CORNER));
    const rim = shrink(poly, rimInset);
    outline(rim, RIM, px(4.8));
    // grain: a loose grid, regular enough to read as a face, never ruled
    const field = shrink(poly, rimInset + px(10));
    const gap = px(12.5);
    for (let u = -1; u < 1; u += gap)
      for (let v = -1; v < 1; v += gap) {
        const gu = u + (rnd() - 0.5) * gap * 0.7;
        const gv = v + (rnd() - 0.5) * gap * 0.7;
        if (inside(field, gu, gv)) face(gu, gv, GRAIN);
      }
    // post: two fine columns from the sign's lowest point down to the layer, where they land around its middle
    const low = Math.min(...poly.map((p) => p[1]));
    const count = Math.round((low + FACE) / px(5.1));
    for (const u of [-px(3.6), px(3.6)])
      for (let i = 0; i < count; i++) {
        const t = (i + 0.5 + (rnd() - 0.5) * 0.3) / count;
        add(u, mix(low - px(3), -FACE, t), (rnd() - 0.5) * 0.3, (rnd() - 0.5) * 0.3, POLE);
      }
    return dots;
  }
  const signs = [buildSign(octagon, px(12)), buildSign(triangle, px(18))];

  /* ---------------- what each sign does to the network ---------------- */
  /*
   * Times in seconds within a sign's own cycle (the two signs are half a
   * loop apart): it forms, holds, falls into the input layer, and the
   * wave it starts goes down to the hidden layer and then to its output.
   */
  const T = {
    form: [0, 1.0],
    fall: 2.2, // the first dots leave
    fallSpread: 0.6, // …and the last ones this much later
    flight: 0.65,
    inputFade: [3.6, 4.2],
    wave1: 3.3,
    wave1Spread: 0.3,
    travel1: 0.7,
    hiddenFade: [4.6, 5.2],
    wave2: 4.35,
    wave2Spread: 0.25,
    travel2: 0.65,
    // (everything is over before the cycle ends: nothing to carry across the seam)
    outputFade: [6.1, 6.85],
  };
  /** the loop starts with the octagon formed and still, and the triangle's output lit */
  const START = 1.9;

  const plans = signs.map((dots, s) => {
    // when each dot leaves: the sign crumbles from the foot up, with some disorder
    const top = Math.max(...dots.map((d) => d.p[1]));
    for (const d of dots) d.leave = T.fall + T.fallSpread * (0.55 * d.seed[0] + 0.45 * (d.p[1] / top));
    const input = inputNodes.map(() => ({ level: 0, at: Infinity }));
    const weight = inputNodes.map(() => 0);
    for (const d of dots) {
      weight[d.node] += d.alpha * (d.size / DOT.s);
      input[d.node].at = Math.min(input[d.node].at, d.leave + T.flight);
    }
    input.forEach((n, k) => (n.level = weight[k] > 0 ? clamp(0.35 + weight[k] * 0.11) : 0));
    const hidden = hiddenNodes.map(() => ({ level: 0, at: Infinity }));
    const beads1 = [];
    for (const w of wiresIn) {
      if (input[w.a].level === 0) continue;
      const leave = T.wave1 + T.wave1Spread * w.seed;
      beads1.push({ wire: w, leave, level: input[w.a].level });
      hidden[w.b].level += input[w.a].level / 4;
      hidden[w.b].at = Math.min(hidden[w.b].at, leave + T.travel1);
    }
    for (const n of hidden) n.level = n.level < 0.3 ? 0 : clamp(n.level * 1.25);
    const beads2 = [];
    let at = Infinity;
    for (const w of wiresOut) {
      if (w.b !== ANSWER[s] || hidden[w.a].level === 0) continue;
      const leave = T.wave2 + T.wave2Spread * w.seed;
      beads2.push({ wire: w, leave, level: hidden[w.a].level });
      at = Math.min(at, leave + T.travel2);
    }
    return { input, hidden, beads1, beads2, outputAt: at };
  });

  /* ---------------- impulses that never stop ---------------- */
  // A bead and its tail on some of the wires, each with a whole number of
  // laps per loop (so the loop closes) and its own offset.
  const TAIL = 3;
  const ambient = [];
  for (const w of wiresIn) if (rnd() < 0.3) ambient.push({ wire: w, stage: 0, laps: rnd() < 0.5 ? 2 : 3, offset: rnd() });
  for (const w of wiresOut) if (rnd() < 0.18) ambient.push({ wire: w, stage: 1, laps: rnd() < 0.5 ? 2 : 3, offset: rnd() });

  /* ---------------- dust ---------------- */
  // All over the frame, at every distance; the column the network stands in is kept almost clear.
  const dust = [];
  {
    const spanX = (W / UNIT / 2) * 1.25;
    const spanY = (H / UNIT / 2) * 1.25;
    const midY = (FACE + 0.8 + OUTPUT.y) / 2;
    while (dust.length < 180) {
      const p = [(rnd() * 2 - 1) * spanX, midY + (rnd() * 2 - 1) * spanY, (rnd() + rnd() - 1) * 2.6];
      const inNet = Math.abs(p[0]) < INPUT.halfX + 0.4 && Math.abs(p[2]) < 1.5 && p[1] > OUTPUT.y - 0.4 && p[1] < FACE + 1.2;
      if (inNet && rnd() > 0.1) continue;
      // (a third of it wanders; the rest stays put)
      dust.push({ p, size: pick(DUST.sizes), alpha: pick(DUST.alphas), seed: rnd(), laps: rnd() < 0.7 ? 1 : 2, amp: rnd() < 0.3 ? px(7) : 0 });
    }
  }

  /* ---------------- drawing ---------------- */
  const ctx = canvas.getContext("2d");
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = W * dpr;
  canvas.height = H * dpr;

  // the site's ink and the card's domain colour (--d-rgb: the purple, on #card[data-domain="ai"]), as "r g b"
  const rgbOf = (name) => css.getPropertyValue(name).trim().split(/\s+/).map(Number);
  if (!css.getPropertyValue("--project-card").trim()) throw new Error("no background: --project-card is not in app/globals.css");
  const INK = rgbOf("--fg-rgb");
  const ACCENT = rgbOf("--d-rgb");
  /** the hero's ink on dark: 85 % (components/figures/scene.ts) */
  const INK_ALPHA = 0.85;
  const WIRE_ALPHA = 0.2;

  /** A speck of dust's slow wander: a small loop of its own, a whole number of times per clip (so it closes). */
  function wander(d, phase, out) {
    const a = TAU * (phase * d.laps + d.seed);
    out[0] = d.p[0] + d.amp * Math.cos(a);
    out[1] = d.p[1] + d.amp * Math.sin(a);
    out[2] = d.p[2] + d.amp * 0.6 * Math.sin(a + 1.1);
    return out;
  }

  const sprites = [];
  const v3 = [0, 0, 0];
  const scr = [0, 0, 0, 0];
  /** queue a dot: world position, world diameter, opacity, how purple (0 ink … 1 accent), and its halo */
  function dot(p, size, alpha, hue = 0, glow = 0) {
    if (alpha <= 0.004) return;
    project(p[0], p[1], p[2], scr);
    // (what is lit keeps most of its strength in the distance: it is the signal)
    // (the lower third is the card's text: only the faintest dust there)
    const low = 1 - 0.8 * smooth(H * 0.62, H * 0.78, scr[1]);
    sprites.push({ x: scr[0], y: scr[1], r: (size * scr[2]) / 2, a: alpha * mix(haze(scr[3]), 1, hue * 0.7) * low, hue, glow, depth: scr[3] });
  }
  const along = (a, b, u, out) => {
    out[0] = mix(a[0], b[0], u);
    out[1] = mix(a[1], b[1], u);
    out[2] = mix(a[2], b[2], u);
    return out;
  };

  // (the network is rigid, as the hero's figures are: its nodes stay where they were built)
  const place = { input: inputNodes.map((n) => n.p), hidden: hiddenNodes.map((n) => n.p), output: outputNodes.map((n) => n.p) };
  const lit = { input: new Float32Array(inputNodes.length), hidden: new Float32Array(hiddenNodes.length), output: new Float32Array(outputNodes.length) };

  function draw(phase) {
    phase = ((phase % 1) + 1) % 1;
    sprites.length = 0;
    const seconds = phase * SECONDS;
    const tOf = (s) => (seconds + START + s * (SECONDS / 2)) % SECONDS;

    // how lit each node is
    lit.input.fill(0);
    lit.hidden.fill(0);
    lit.output.fill(0);
    plans.forEach((plan, s) => {
      const t = tOf(s);
      const inFade = 1 - smooth(T.inputFade[0], T.inputFade[1], t);
      plan.input.forEach((n, k) => n.level && (lit.input[k] = Math.max(lit.input[k], n.level * smooth(n.at - 0.12, n.at + 0.22, t) * inFade)));
      const hidFade = 1 - smooth(T.hiddenFade[0], T.hiddenFade[1], t);
      plan.hidden.forEach((n, k) => n.level && (lit.hidden[k] = Math.max(lit.hidden[k], n.level * smooth(n.at - 0.08, n.at + 0.3, t) * hidFade)));
      const o = ANSWER[s];
      lit.output[o] = Math.max(lit.output[o], smooth(plan.outputAt - 0.05, plan.outputAt + 0.45, t) * (1 - smooth(T.outputFade[0], T.outputFade[1], t)));
    });

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // wires, behind everything: hairlines in ink
    const a2 = [0, 0, 0, 0];
    const b2 = [0, 0, 0, 0];
    ctx.lineWidth = 1;
    ctx.lineCap = "round";
    // (each bundle is one path, stroked once: where wires run over each other they do not add up into a darker line)
    const wires = (list, from, to, alpha) => {
      let depth = 0;
      ctx.beginPath();
      for (const w of list) {
        const a = from[w.a];
        const b = to[w.b];
        project(a[0], a[1], a[2], a2);
        project(b[0], b[1], b[2], b2);
        ctx.moveTo(a2[0], a2[1]);
        ctx.lineTo(b2[0], b2[1]);
        depth += (a2[3] + b2[3]) / 2 / list.length;
      }
      ctx.strokeStyle = `rgb(${INK[0]} ${INK[1]} ${INK[2]} / ${(alpha * INK_ALPHA * haze(depth)).toFixed(3)})`;
      ctx.stroke();
    };
    wires(wiresIn, place.input, place.hidden, WIRE_ALPHA);
    wires(wiresOut, place.hidden, place.output, WIRE_ALPHA * 0.62);

    // dust
    for (const d of dust) dot(d.amp ? wander(d, phase, v3) : d.p, d.size, d.alpha);

    // the layers: frames and nodes
    for (const f of frames) dot(f.p, f.size, f.alpha);
    inputNodes.forEach((n, k) => dot(place.input[k], n.size * (1 + 0.4 * lit.input[k]), 1, lit.input[k], lit.input[k] * 0.55));
    hiddenNodes.forEach((n, k) => dot(place.hidden[k], n.size * (1 + 0.42 * lit.hidden[k]), 1, lit.hidden[k], lit.hidden[k]));
    outputNodes.forEach((n, k) => dot(place.output[k], n.size * (1 + 0.7 * lit.output[k]), 1, lit.output[k], lit.output[k] * 2));

    // impulses: the ones that never stop…
    for (const b of ambient) {
      const a = b.stage === 0 ? place.input[b.wire.a] : place.hidden[b.wire.a];
      const c = b.stage === 0 ? place.hidden[b.wire.b] : place.output[b.wire.b];
      for (let k = 0; k <= TAIL; k++) {
        const u = (((phase * b.laps + b.offset - k * 0.045) % 1) + 1) % 1;
        const ends = smooth(0, 0.07, u) * (1 - smooth(0.9, 1, u));
        dot(along(a, c, u, v3), DOT.s * 1.15 * (1 - k * 0.17), (1 - k * 0.22) * ends, 1, k === 0 ? 0.8 : 0);
      }
    }
    // …and each sign's wave
    plans.forEach((plan, s) => {
      const t = tOf(s);
      const wave = (beads, from, to, travel) => {
        for (const b of beads) {
          const a = from[b.wire.a];
          const c = to[b.wire.b];
          const eased = (u) => smooth(0, 1, u) * 0.35 + u * 0.65;
          const head = (t - b.leave) / travel;
          if (head <= 0 || head >= 1.35) continue;
          // the wire itself lights up behind the bead
          const u1 = eased(clamp(head));
          const u0 = eased(clamp(head - 0.34));
          const fade = smooth(0, 0.12, head) * (1 - smooth(1, 1.35, head));
          project(mix(a[0], c[0], u0), mix(a[1], c[1], u0), mix(a[2], c[2], u0), a2);
          project(mix(a[0], c[0], u1), mix(a[1], c[1], u1), mix(a[2], c[2], u1), b2);
          if (Math.hypot(b2[0] - a2[0], b2[1] - a2[1]) > 0.5) {
            const trail = ctx.createLinearGradient(a2[0], a2[1], b2[0], b2[1]);
            trail.addColorStop(0, `rgb(${ACCENT[0]} ${ACCENT[1]} ${ACCENT[2]} / 0)`);
            trail.addColorStop(1, `rgb(${ACCENT[0]} ${ACCENT[1]} ${ACCENT[2]} / ${(0.75 * mix(0.6, 1, b.level) * fade).toFixed(3)})`);
            ctx.strokeStyle = trail;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(a2[0], a2[1]);
            ctx.lineTo(b2[0], b2[1]);
            ctx.stroke();
          }
          if (head < 1) {
            const ends = smooth(0, 0.1, head) * (1 - smooth(0.9, 1, head));
            dot(along(a, c, u1, v3), DOT.s * 1.4, mix(0.75, 1, b.level) * ends, 1, 1);
          }
        }
      };
      wave(plan.beads1, place.input, place.hidden, T.travel1);
      wave(plan.beads2, place.hidden, place.output, T.travel2);
    });

    // the signs
    signs.forEach((dots, s) => {
      const t = tOf(s);
      if (t > T.fall + T.fallSpread + T.flight) return;
      const form = clamp((t - T.form[0]) / (T.form[1] - T.form[0]));
      for (const d of dots) {
        // forming, as the hero's figures do: each dot arrives from a little way off (here it also grows: a fine dust that sets)
        const f = smooth(0, 1, clamp(form * 1.4 - d.seed[1] * 0.4));
        const gone = 1 - f;
        const off = d.reach * gone * gone;
        v3[0] = d.p[0] + d.from[0] * off;
        v3[1] = d.p[1] + d.from[1] * off;
        v3[2] = d.p[2] + d.from[2] * off;
        let size = d.size * (1 - 0.4 * gone);
        let alpha = d.alpha * f * Math.sqrt(f);
        let hue = 0;
        // falling into the input layer: it drops faster and faster while it slides to its node
        const u = clamp((t - d.leave) / T.flight);
        if (u > 0) {
          const node = place.input[d.node];
          const slide = u * u * (3 - 2 * u);
          v3[0] = mix(v3[0], node[0], slide);
          v3[1] = mix(v3[1], node[1], Math.pow(u, 1.7));
          v3[2] = mix(v3[2], node[2], slide);
          size = mix(size, DOT.s, slide);
          alpha *= 1 - smooth(0.8, 1, u);
          hue = smooth(0.1, 0.6, u);
        }
        dot(v3, size, alpha, hue);
      }
    });

    // far to near
    sprites.sort((a, b) => b.depth - a.depth);
    for (const sp of sprites) {
      const r = Math.round(mix(INK[0], ACCENT[0], sp.hue));
      const g = Math.round(mix(INK[1], ACCENT[1], sp.hue));
      const b = Math.round(mix(INK[2], ACCENT[2], sp.hue));
      const a = sp.a * mix(INK_ALPHA, 1, sp.hue);
      if (sp.glow > 0.01) {
        // a bead of colour with a soft halo, as the chip's packets have
        const R = sp.r * (2.4 + 0.5 * Math.max(0, sp.glow - 1));
        const halo = ctx.createRadialGradient(sp.x, sp.y, sp.r * 0.75, sp.x, sp.y, R);
        halo.addColorStop(0, `rgb(${ACCENT[0]} ${ACCENT[1]} ${ACCENT[2]} / ${(0.32 * Math.min(1, sp.glow) * sp.a).toFixed(3)})`);
        halo.addColorStop(1, `rgb(${ACCENT[0]} ${ACCENT[1]} ${ACCENT[2]} / 0)`);
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, R, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = `rgb(${r} ${g} ${b} / ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, Math.max(0.35, sp.r), 0, TAU);
      ctx.fill();
    }

    if (query.has("safe")) {
      ctx.strokeStyle = "rgb(255 0 80 / 0.7)";
      ctx.lineWidth = 1;
      ctx.strokeRect(W * BOX.x0 + 0.5, H * BOX.y0 + 0.5, W * (BOX.x1 - BOX.x0), H * (BOX.y1 - BOX.y0));
    }
  }

  return { width: W, height: H, seconds: SECONDS, fps: FPS, draw };
}
