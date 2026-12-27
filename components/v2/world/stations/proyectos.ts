import {
  AdditiveBlending, BufferAttribute, BufferGeometry, Color, DoubleSide, Group, IcosahedronGeometry, type Material, Mesh, MeshBasicMaterial,
  PlaneGeometry, ShaderMaterial, SRGBColorSpace, type Texture, TextureLoader, TubeGeometry, CatmullRomCurve3, Vector3,
} from "three";
import { Kit, P, put } from "../kit";
import { clamp01, HEX, rng } from "../palette";
import { beams, clothes, finish, lampPost, pallet, papers, personKit, steam } from "../props";
import type { Builder, Lamp } from "../types";

/** Los formatos de MotionForge que se ven en las pantallas (los pósteres de public/media). */
export const FORMATS = ["maqueta", "datos", "producto", "revelado", "explotada", "boceto", "pasos"] as const;

/** MotionForge: el núcleo forjado y sus anillos, rodeado de pantallas con los formatos reales. */
export const motionforge = (shadowMat: Material): Builder => (env) => {
  const k = new Kit();
  const lamps: Lamp[] = [];
  for (let i = 0; i < 3; i++) k.cyl(3.9 - i * 0.75, 3.8 - i * 0.75, 0.28, 0, i * 0.28, 0, { c: ["#1a2740", "#22324f", "#2b3e61"][i], r: 0.35, m: 0.45, seg: 64, sh: i === 0 });
  k.ring(3.92, 0.035, 0, 0.27, 0, { c: HEX.orange, e: 4.4, rx: Math.PI / 2, seg: 96 });
  k.ring(3.17, 0.025, 0, 0.55, 0, { c: HEX.orange, e: 2.6, rx: Math.PI / 2, seg: 96 });
  k.cyl(0.5, 0.34, 0.8, 0, 0.84, 0, { c: HEX.steel, r: 0.25, m: 0.9, seg: 32, sh: false });
  // pórticos de luz
  for (const [x, z, c] of [[-5.6, -1.2, HEX.orange], [5.6, -1.2, HEX.cyan]] as const) {
    k.box(0.5, 0.16, 0.5, x, 0, z, { c: HEX.steelDark, r: 0.4, m: 0.7 });
    k.cyl(0.07, 0.07, 6.2, x, 0.16, z, { c, e: 5.5, seg: 12, sh: false });
    lamps.push({ x: x * 0.92, y: 3.2, z: z + 0.8, c, i: 17, r: 9 });
  }
  lamps.push({ x: 0, y: 3.4, z: 2.6, c: "#ff8a4a", i: 15, r: 8 }, { x: 0, y: 5.8, z: -1, c: "#ffd2a0", i: 12, r: 8 });

  const core = new Kit();
  const ico = new IcosahedronGeometry(1.18, 1);
  ico.computeVertexNormals();
  core.add(ico, 0, 0, 0, { c: "#ff5a1c", r: 0.34, m: 0.1, e: 0.34 });
  const cm = core.mesh(env.mat);
  cm.position.y = 3.5;
  const rings = [2.0, 2.35, 2.7].map((R, i) => {
    const q = new Kit();
    q.ring(R, 0.055, 0, 0, 0, { c: i === 1 ? "#ff8a4a" : "#dfe7f5", r: 0.12, m: 1, e: i === 1 ? 1.4 : 0.02, seg: 120 });
    q.ball(0.15, R, 0, 0, { c: i === 1 ? "#dfe7f5" : HEX.orange, r: 0.2, m: 0.6, e: i === 1 ? 0.2 : 2.6, seg: 14 });
    const m = q.mesh(env.mat);
    m.position.y = 3.5;
    return m;
  });

  // pantallas en arco
  const screens = new Group();
  const loader = new TextureLoader();
  const A = 1.32;
  FORMATS.forEach((f, i) => {
    const a = -A + (i * 2 * A) / (FORMATS.length - 1);
    const R = 6.4;
    const x = Math.sin(a) * R;
    const z = -Math.cos(a) * R + 1.2;
    const y = 3.0 + (i % 2) * 2.15;
    const ry = -a;
    k.push(x, y, z, ry);
    k.box(3.3, 1.96, 0.12, 0, -0.98, -0.08, { c: "#0d1626", r: 0.35, m: 0.5, b: 0.05, sh: false });
    k.pop();
    k.bar([x, 0, z - 0.1], [x, y - 0.95, z - 0.1], 0.05, { c: HEX.steelDark, r: 0.4, m: 0.7 });
    k.shade(x, z, 0.8, 0.8, 0.6, 0.6);
    const mat = new MeshBasicMaterial({ color: 0x0a1424, fog: false });
    const p = new Mesh(new PlaneGeometry(3.12, 1.76), mat);
    p.position.set(x + Math.sin(ry) * 0.0 + Math.sin(-a) * -0.0, y, z);
    p.rotation.y = ry;
    p.translateZ(0.001);
    screens.add(p);
    loader.load(
      `/media/projects/motionforge/formats/${f}.poster.webp`,
      (t: Texture) => {
        t.colorSpace = SRGBColorSpace;
        t.anisotropy = 4;
        mat.map = t;
        mat.color.setScalar(0.95);
        mat.needsUpdate = true;
      },
      undefined,
      () => {},
    );
  });

  // chispas
  const sk = new Kit();
  sk.box(0.05, 0.05, 0.05, 0, 0, 0, { c: "#ff9a5c", e: 9, b: 0, sh: false });
  const N = 70;
  const sparks = sk.instanced(env.mat, N, false);
  const r = rng(9);
  const sd = Array.from({ length: N }, () => [r(), r(), r(), r()]);
  const out = finish(env, k, shadowMat, lamps, [cm, ...rings, screens, sparks]);
  out.update = ({ t, px, near }) => {
    const push = Math.abs(px) < 20 && near > 0 ? px * 0.05 : 0;
    cm.rotation.set(t * 0.21, t * 0.33 + push, 0);
    cm.position.y = 3.5 + Math.sin(t * 0.8) * 0.09;
    rings[0].rotation.set(1.15 + t * 0.32, t * 0.21, 0.2);
    rings[1].rotation.set(0.5 - t * 0.26, 0.7 + t * 0.29 + push, 0);
    rings[2].rotation.set(1.5 + Math.sin(t * 0.3) * 0.3, t * -0.18, 0.5);
    sd.forEach(([a, b, c, d], i) => {
      const u = (t * (0.08 + a * 0.12) + b) % 1;
      const R = 0.9 + u * (2.4 + c * 3.2);
      const an = d * 6.283 + t * (0.25 + a * 0.4);
      put(sparks, i, Math.cos(an) * R, 1.4 + u * 4.6 + Math.sin(t + d * 9) * 0.2, Math.sin(an) * R * 0.8, t + a * 6, t * 1.3, 0, (1 - u) * (0.5 + c) * Math.min(1, u * 8));
    });
    sparks.instanceMatrix.needsUpdate = true;
  };
  return out;
};

/** Quant Vol Stack: precio hasta ahora, abanico de trayectorias simuladas y la t de Student que las reparte. Ilustrativo. */
export const quant = (shadowMat: Material): Builder => (env) => {
  const k = new Kit();
  const lamps: Lamp[] = [];
  const r = rng(1515);
  k.box(17.4, 0.26, 7.6, 0, 0, 0, { c: "#141f36", r: 0.3, m: 0.35, p: P.panel, b: 0.06 });
  k.box(17.44, 0.04, 7.64, 0, 0.14, 0, { c: HEX.cyan, e: 1.7, b: 0, sh: false });
  const Y0 = 3.4;
  const X0 = -1.2;
  const X1 = 5.4;
  // rejilla
  for (let i = 0; i <= 16; i++) k.box(0.015, 0.012, 7.0, -8 + i, 0.262, 0, { c: "#5a7fb0", e: 0.35, b: 0, sh: false });
  for (let i = 0; i <= 7; i++) k.box(16.4, 0.012, 0.015, 0, 0.262, -3.5 + i, { c: "#5a7fb0", e: 0.35, b: 0, sh: false });
  // normal aproximada → cola de Student con 4 grados de libertad
  const gauss = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.28318 * r());
  const student = () => gauss() / Math.sqrt((gauss() ** 2 + gauss() ** 2 + gauss() ** 2 + gauss() ** 2) / 4);

  // precio pasado
  const past: Vector3[] = [];
  let y = Y0 - 0.7;
  for (let i = 0; i <= 46; i++) {
    y += gauss() * 0.13 + (Y0 - y) * 0.06;
    if (i > 40) y += (Y0 - y) * 0.35;
    past.push(new Vector3(-7.8 + ((X0 + 7.8) * i) / 46, i === 46 ? Y0 : y, 0));
  }
  const pg = new TubeGeometry(new CatmullRomCurve3(past, false, "catmullrom", 0.2), 220, 0.05, 6);
  k.add(pg, 0, 0, 0, { c: "#ffffff", e: 1.9 });
  pg.dispose();
  past.forEach((p, i) => {
    if (i % 2) return;
    const up = i ? p.y >= past[Math.max(0, i - 2)].y : true;
    k.box(0.16, p.y - 0.42, 0.16, p.x, 0.26, 0, { c: up ? "#1f6f83" : "#7a3a22", r: 0.4, m: 0.2, e: 0.32, b: 0.02, sh: false });
  });
  k.ball(0.17, X0, Y0, 0, { c: "#ffffff", e: 5, seg: 16 });

  // abanico: cada trayectoria es una cinta con un pulso que la recorre
  const NP = 90;
  const SEG = 34;
  const pos: number[] = [];
  const at: number[] = [];
  const colr: number[] = [];
  const idx: number[] = [];
  const bins = new Array(17).fill(0);
  const cy = new Color(HEX.cyan);
  const or = new Color(HEX.orange);
  for (let n = 0; n < NP; n++) {
    const scale = 0.17;
    let v = Y0;
    const z1 = (r() - 0.5) * 5.6;
    const pts: number[] = [v];
    for (let i = 1; i <= SEG; i++) {
      v += Math.max(-2.4, Math.min(2.4, student())) * scale;
      v = Math.max(0.8, Math.min(6.3, v));
      pts.push(v);
    }
    const end = pts[SEG];
    bins[Math.min(16, Math.max(0, Math.floor(((end - 0.7) / 5.6) * 17)))]++;
    const c = end >= Y0 ? cy : or;
    const b0 = pos.length / 3;
    for (let i = 0; i <= SEG; i++) {
      const u = i / SEG;
      const z = z1 * Math.pow(u, 0.85);
      const x = X0 + (X1 - X0) * u;
      const w = 0.017;
      pos.push(x, pts[i] - w, z, x, pts[i] + w, z);
      at.push(u, n / NP, u, n / NP);
      for (let q = 0; q < 2; q++) colr.push(c.r, c.g, c.b);
      if (i < SEG) {
        const o = b0 + i * 2;
        idx.push(o, o + 2, o + 1, o + 1, o + 2, o + 3);
      }
    }
  }
  const fg = new BufferGeometry();
  fg.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  fg.setAttribute("aT", new BufferAttribute(new Float32Array(at), 2));
  fg.setAttribute("color", new BufferAttribute(new Float32Array(colr), 3));
  fg.setIndex(idx);
  const fan = new Mesh(
    fg,
    new ShaderMaterial({
      transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending, vertexColors: true,
      uniforms: { uTime: env.shared.uTime },
      vertexShader: /* glsl */ `attribute vec2 aT; varying vec2 vT; varying vec3 vC; void main(){ vT = aT; vC = color; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
      fragmentShader: /* glsl */ `uniform float uTime; varying vec2 vT; varying vec3 vC;
        void main(){ float cyc = fract(uTime * .11); float head = clamp(cyc * 1.7, 0., 1.); float shown = step(vT.x, head) ; float fade = 1. - smoothstep(.9, 1., cyc);
          float p = fract(uTime * .35 + vT.y * 7.3); float pulse = smoothstep(.05, 0., abs(vT.x - p)); float tip = smoothstep(.06, 0., abs(vT.x - head)) * step(head, .999);
          gl_FragColor = vec4(vC * (.42 + pulse * 2.2 + tip * 4.) * shown * fade * (.5 + .5 * vT.x + .3), 1.); }`,
    }),
  );
  fan.frustumCulled = false;
  fan.renderOrder = 6;

  // la densidad, en barras
  const max = Math.max(...bins);
  const bar = new Kit();
  bar.box(1, 0.27, 1.3, 0.5, -0.135, 0, { c: "#ffffff", r: 0.35, e: 0.75, b: 0.02, sh: false });
  const bars = bar.instanced(env.mat, 17);
  bins.forEach((_, i) => bars.setColorAt(i, 0.7 + ((i + 0.5) / 17) * 5.6 >= Y0 ? cy : or));
  // plano del precio a batir
  k.box(X1 - X0 + 3.6, 0.018, 5.9, (X0 + X1 + 3.4) / 2, Y0 - 0.009, 0, { c: "#0c1a2e", r: 0.1, m: 0.2, b: 0, sh: false });
  k.box(X1 - X0 + 3.6, 0.03, 0.03, (X0 + X1 + 3.4) / 2, Y0, 2.95, { c: "#ffffff", e: 2.6, b: 0, sh: false });
  for (const z of [-2.9, 2.9]) k.bar([X1 + 3.4, 0.2, z], [X1 + 3.4, 6.6, z], 0.045, { c: HEX.steelDark, r: 0.4, m: 0.7 });
  for (const z of [-2.9, 2.9]) k.bar([X1 + 0.02, 0.2, z], [X1 + 0.02, 6.6, z], 0.03, { c: HEX.steelDark, r: 0.4, m: 0.7 });
  lamps.push({ x: 4.6, y: 5.2, z: 3.4, c: HEX.cyan, i: 13, r: 7.5 }, { x: 4.6, y: 1.5, z: 3.4, c: HEX.orange, i: 13, r: 7 }, { x: -5.4, y: 4.4, z: 3.4, c: "#bcd0ff", i: 12, r: 8 }, { x: -1.2, y: 3.6, z: 1.6, c: "#ffffff", i: 5, r: 4 });
  const out = finish(env, k, shadowMat, lamps, [fan, bars]);
  out.update = ({ t }) => {
    const cyc = (t * 0.11) % 1;
    const g = clamp01((cyc - 0.5) * 4.5) * (1 - clamp01((cyc - 0.92) * 14));
    bins.forEach((n, i) => {
      const e = 1 - Math.pow(1 - g, 3);
      put(bars, i, X1 + 0.05, 0.7 + ((i + 0.5) / 17) * 5.6, 0, 0, 0, 0, 0.04 + (n / max) * 3.1 * e, 1, 1);
    });
    bars.instanceMatrix.needsUpdate = true;
  };
  return out;
};

/** OleaCarb: la planta que convierte hueso de aceituna en hard carbon para baterías de sodio. */
export const oleacarb = (shadowMat: Material): Builder => (env) => {
  const k = new Kit();
  const lamps: Lamp[] = [];
  const r = rng(55);
  k.box(18.4, 0.14, 11.4, 0, 0, 0, { c: "#4d5a72", r: 0.62, p: P.concrete, b: 0.04 });
  const steel = { c: "#aebbd0", r: 0.28, m: 0.85 };
  // montaña de hueso de aceituna
  const pit = new Kit();
  pit.ball(0.16, 0, 0, 0, { c: "#ffffff", r: 0.75, seg: 8 });
  const NP = 420;
  const pits = pit.instanced(env.mat, NP);
  const c = new Color();
  const tones = ["#8a5a34", "#744a2b", "#9c6b3f", "#5e6b34", "#6b4327"];
  for (let i = 0; i < NP; i++) {
    const a = r() * 6.283;
    const q = Math.pow(r(), 0.62);
    const h = (1 - q) * 1.9;
    put(pits, i, -7.0 + Math.cos(a) * q * 1.9, 0.18 + h * (0.72 + r() * 0.3), 1.6 + Math.sin(a) * q * 1.9, r() * 3, r() * 3, 0, 1, 0.78, 0.78);
    pits.setColorAt(i, c.set(tones[Math.floor(r() * tones.length)]));
  }
  k.cyl(2.0, 0.2, 1.7, -7.0, 0.14, 1.6, { c: "#5b3c25", r: 0.95, seg: 24 });
  // tolva y elevador
  k.bar([-5.6, 0.8, 0.6], [-3.4, 5.4, -1.6], 0.34, { c: "#3b4f78", r: 0.45, m: 0.4, seg: 4 });
  k.cyl(0.35, 1.15, 1.3, -3.2, 5.0, -1.8, { ...steel, seg: 28, sh: false });
  k.cyl(1.15, 1.15, 0.7, -3.2, 6.3, -1.8, { ...steel, seg: 28, sh: false });
  for (const [a, b] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) k.bar([-3.2 + a, 0.14, -1.8 + b], [-3.2 + a, 6.4, -1.8 + b], 0.07, { c: HEX.steelDark, r: 0.5, m: 0.6 });
  // horno rotatorio
  for (const x of [-1.4, 2.2]) k.box(0.9, 1.5, 1.9, x, 0.14, 0.2, { c: "#7d8798", r: 0.85, p: P.concrete });
  k.box(1.1, 2.6, 2.3, -2.5, 0.9, 0.2, { c: "#a34a28", r: 0.6, m: 0.2, p: P.panel, sh: false });
  k.box(1.3, 2.4, 2.4, 3.5, 0.5, 0.2, { c: "#a34a28", r: 0.6, m: 0.2, p: P.panel, sh: false });
  k.cyl(0.4, 0.4, 0.04, 4.18, 1.7 - 0.02, 0.2, { c: "#ffb24a", e: 11, rz: Math.PI / 2, seg: 24, sh: false });
  const kiln = new Kit();
  kiln.cyl(0.92, 0.92, 5.6, 0, -2.8, 0, { c: "#8b5a45", r: 0.45, m: 0.55, seg: 40, sh: false, e: 0.1 });
  for (let i = 0; i < 5; i++) kiln.cyl(1.03, 1.03, 0.22, 0, -2.4 + i * 1.15, 0, { ...steel, seg: 40, sh: false });
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * 6.283;
    kiln.box(0.07, 0.3, 0.1, Math.cos(a) * 1.1, -0.28, Math.sin(a) * 1.1, { c: HEX.steelDark, r: 0.4, m: 0.7, ry: -a, b: 0, sh: false });
  }
  for (let i = 0; i < 9; i++) kiln.box(0.03, 5.2, 0.12, Math.cos(i * 0.7) * 0.915, -2.6, Math.sin(i * 0.7) * 0.915, { c: "#ff5a1c", e: 1.7, ry: -i * 0.7, b: 0, sh: false });
  const kl = new Group();
  const km = kiln.mesh(env.mat);
  kl.add(km);
  kl.position.set(0.5, 2.15, 0.2);
  kl.rotation.z = Math.PI / 2 + 0.055;
  // ciclón, chimenea y tubos
  k.cyl(0.3, 0.8, 1.6, 1.0, 4.2, -3.2, { ...steel, seg: 26, sh: false });
  k.cyl(0.8, 0.8, 1.5, 1.0, 5.8, -3.2, { ...steel, seg: 26, sh: false });
  k.cyl(0.42, 0.34, 9.2, 5.9, 0.14, -3.6, { ...steel, seg: 26 });
  k.cyl(0.4, 0.4, 0.5, 5.9, 8.4, -3.6, { c: "#c94f35", r: 0.6, seg: 26, sh: false });
  for (const [a, b] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) k.bar([1 + a, 0.14, -3.2 + b], [1 + a, 5.9, -3.2 + b], 0.06, { c: HEX.steelDark, r: 0.5, m: 0.6 });
  k.bar([-2.5, 3.4, 0.2], [-2.5, 7.6, -1.2], 0.2, steel);
  k.bar([-2.5, 7.6, -1.2], [1.0, 7.6, -3.2], 0.2, steel);
  k.bar([1.8, 6.6, -3.2], [5.9, 6.6, -3.6], 0.18, steel);
  // silos
  for (let i = 0; i < 3; i++) {
    const x = 4.4 + i * 1.9;
    const z = 3.4 - i * 0.2;
    k.cyl(0.82, 0.82, 3.0, x, 1.0, z - 1.0, { c: "#c3cede", r: 0.34, m: 0.7, seg: 32, p: P.sheet, sh: false });
    k.cyl(0.86, 0.12, 0.6, x, 4.0, z - 1.0, { ...steel, seg: 32, sh: false });
    k.cyl(0.3, 0.82, 0.6, x, 0.42, z - 1.0, { ...steel, seg: 32, sh: false });
    for (const a of [0.8, 2.4, 3.9, 5.5]) k.bar([x + Math.cos(a) * 0.72, 0.14, z - 1 + Math.sin(a) * 0.72], [x + Math.cos(a) * 0.72, 1.4, z - 1 + Math.sin(a) * 0.72], 0.05, { c: HEX.steelDark, r: 0.5, m: 0.6 });
    k.shade(x, z - 1, 1.6, 1.6, 0.6, 0.7);
  }
  // sacas de carbón y la batería
  for (let i = 0; i < 6; i++) {
    const x = -2.6 + (i % 3) * 1.15;
    pallet(k, x, 4.2 - Math.floor(i / 3) * 0.02 + 0, 0);
    if (i < 3) k.box(1.0, 0.86, 0.95, x, 0.28, 4.2, { c: "#14181f", r: 0.55, m: 0.15, b: 0.12, sh: false });
    else k.box(0.92, 0.8, 0.9, x, 1.12, 4.2, { c: "#191e27", r: 0.55, m: 0.15, b: 0.12, sh: false });
  }
  k.box(1.7, 2.1, 1.1, 1.9, 0.14, 4.1, { c: "#16233d", r: 0.35, m: 0.5, p: P.panel, b: 0.06 });
  for (let i = 0; i < 5; i++) k.box(1.2, 0.17, 0.02, 1.9, 0.5 + i * 0.29, 4.66, { c: i < 4 ? HEX.cyan : "#23324d", e: i < 4 ? 3.4 : 0, b: 0, sh: false });
  k.box(0.5, 0.16, 0.4, 1.9, 2.24, 4.1, { ...steel, sh: false });
  lamps.push({ x: 1.9, y: 1.4, z: 5.4, c: HEX.cyan, i: 6, r: 4 }, { x: 0.4, y: 1.3, z: 1.8, c: "#ff6a2b", i: 22, r: 6.5 }, { x: 4.9, y: 1.7, z: 0.3, c: "#ffae4a", i: 13, r: 5 });
  lampPost(k, lamps, -8.4, 4.4, 4.6, 1, 1.2);
  lampPost(k, lamps, 8.8, 4.4, 4.6, -1, 1);
  lamps.push({ x: 1.5, y: 6.6, z: -1.6, c: HEX.lamp, i: 20, r: 8 }, { x: -3.4, y: 6.2, z: 0.6, c: HEX.lamp, i: 14, r: 7 });
  const people = personKit(env.tier === "low").instanced(env.mat, 4);
  [[-4.6, 3.4, 1.9], [3.4, 2.6, -1.2], [0.4, 3.0, 0.3], [6.4, 4.6, 2.6]].forEach(([x, z, ry], i) => {
    put(people, i, x, 0.14, z, 0, ry, 0, 1.5);
    people.setColorAt(i, c.set(i % 2 ? HEX.orange : "#e8edf6"));
  });
  const out = finish(env, k, shadowMat, lamps, [pits, kl, people, steam(env, 5.9, 9.2, -3.6, 5, 6.5), beams(env, [{ x: -7.3, y: 4.95, z: 4.4, len: 4.7, r: 2.4, c: HEX.lamp, i: 0.14 }, { x: 7.7, y: 4.95, z: 4.4, len: 4.7, r: 2.4, c: HEX.lamp, i: 0.12 }])]);
  out.update = ({ t }) => {
    km.rotation.y = t * 0.9;
  };
  return out;
};

/** El almacén: una balda por proyecto. La caja que se mira se adelanta y se enciende. */
export const SHELF = ["job-hunt-copilot", "handover-demo", "cooling-agent", "mail-autopilot", "portfolio", "cs50-ai"] as const;
export const almacen = (shadowMat: Material): Builder => (env) => {
  const k = new Kit();
  const lamps: Lamp[] = [];
  const r = rng(808);
  k.box(16.4, 0.14, 8.4, 0, 0, 0.4, { c: "#465369", r: 0.45, p: P.concrete, b: 0.04 });
  const CW = 3.7;
  const CH = 3.0;
  const cell = (i: number): [number, number] => [(i % 3) * CW - CW, i < 3 ? 0.62 + CH : 0.62];
  // estantería
  for (let c = 0; c <= 3; c++) for (const z of [-1.35, 0.75]) k.box(0.17, 7.2, 0.17, -CW * 1.5 + c * CW, 0.14, z, { c: "#2f62b8", r: 0.45, m: 0.5 });
  for (let l = 0; l < 3; l++) {
    const y = 0.46 + l * CH;
    for (const z of [-1.35, 0.75]) k.box(CW * 3 + 0.2, 0.17, 0.09, 0, y - 0.02, z, { c: HEX.orange, r: 0.45, m: 0.4, b: 0.015, sh: false });
    k.box(CW * 3, 0.05, 2.1, 0, y + 0.1, -0.3, { c: "#8a97ab", r: 0.6, m: 0.4, p: P.sheet, b: 0, sh: false });
  }
  for (let c = 0; c < 3; c++) k.bar([-CW * 1.5 + c * CW, 0.4, -1.4], [-CW * 1.5 + (c + 1) * CW, 6.8, -1.4], 0.03, { c: "#8a97ab", r: 0.4, m: 0.7 });
  k.box(CW * 3 + 0.4, 7.0, 0.1, 0, 0.14, -1.9, { c: "#1c2a47", r: 0.7, p: P.panel, b: 0, sh: false });
  // cajas de relleno arriba
  for (let i = 0; i < 9; i++) k.box(0.8 + r() * 0.5, 0.5 + r() * 0.5, 1.0, -4.9 + i * 1.22, 6.6, -0.4, { c: ["#a87f56", "#b58a5e", "#93704b", "#3b4f78"][Math.floor(r() * 4)], r: 0.8, ry: (r() - 0.5) * 0.2, sh: false });

  const items = SHELF.map((id, i) => {
    const q = new Kit();
    q.box(2.3, 0.16, 1.5, 0, 0, 0, { c: "#17233c", r: 0.35, m: 0.45, b: 0.03, sh: false });
    q.box(2.32, 0.035, 1.52, 0, 0.06, 0, { c: i % 2 ? HEX.cyan : HEX.orange, e: 2.4, b: 0, sh: false });
    const y = 0.16;
    if (id === "job-hunt-copilot") {
      // ofertas puntuadas: la mejor, arriba
      for (let n = 0; n < 9; n++) q.box(1.05, 0.035, 0.72, -0.35 + (r() - 0.5) * 0.08, y + n * 0.045, 0.05, { c: n === 8 ? "#ffd2a0" : HEX.paper, r: 0.85, ry: (r() - 0.5) * 0.2, b: 0, sh: false });
      for (let n = 0; n < 5; n++) q.box(0.13, 0.25 + n * 0.21, 0.13, 0.38 + n * 0.19, y, 0.05, { c: n === 4 ? HEX.orange : "#5876ab", e: n === 4 ? 1.9 : 0.12, b: 0.02, sh: false });
    } else if (id === "handover-demo") {
      q.box(0.95, 0.62, 0.85, -0.42, y, 0, { c: "#dfe5ef", r: 0.7, p: P.none, b: 0.02, sh: false });
      for (const s of [-1, 1]) q.box(0.72, 0.07, 1.0, -0.42 + s * 0.27, y + 0.75, 0, { c: "#c4532d", r: 0.7, rz: -s * 0.66, b: 0.01, sh: false });
      q.box(0.2, 0.36, 0.03, -0.42, y, 0.43, { c: HEX.lamp, e: 2.4, b: 0, sh: false });
      for (const s of [-1, 1]) q.box(0.09, 1.0, 0.09, 0.55, y, s * 0.42, { c: "#8a97ab", r: 0.4, m: 0.6, sh: false });
      q.box(0.09, 0.09, 1.0, 0.55, y + 1.0, 0, { c: "#4fd08a", e: 2.6, b: 0, sh: false });
    } else if (id === "cooling-agent") {
      for (const x of [-0.55, 0.12]) {
        q.box(0.56, 1.25, 0.8, x, y, 0, { c: "#121a2b", r: 0.4, m: 0.5, b: 0.03, sh: false });
        for (let n = 0; n < 7; n++) q.box(0.42, 0.035, 0.02, x, y + 0.14 + n * 0.155, 0.41, { c: n % 3 ? HEX.cyan : HEX.orange, e: 3, b: 0, sh: false });
      }
      q.ring(0.36, 0.045, 0.85, y + 0.6, 0.1, { c: "#aebbd0", r: 0.3, m: 0.8, ry: -0.5 });
      for (let n = 0; n < 5; n++) q.box(0.12, 0.31, 0.02, 0.85 + Math.sin(n * 1.257) * 0.17, y + 0.445 + Math.cos(n * 1.257) * 0.17, 0.1, { c: HEX.cyan, e: 0.7, rz: -n * 1.257, b: 0, sh: false });
    } else if (id === "mail-autopilot") {
      q.box(1.35, 0.85, 0.12, -0.12, y + 0.05, 0.1, { c: HEX.paper, r: 0.8, rx: -0.2, b: 0.02, sh: false });
      for (const s of [-1, 1]) q.box(0.82, 0.03, 0.03, -0.12 + s * 0.33, y + 0.66, 0.13, { c: HEX.orange, e: 1.5, rz: -s * 0.6, b: 0, sh: false });
      papers(q, 0.88, y, 0.1, 5, 17, 0.6);
    } else if (id === "portfolio") {
      q.box(1.7, 0.42, 0.8, 0, y, 0, { c: HEX.brick, r: 0.8, p: P.brick, b: 0.01, sh: false });
      for (let n = 0; n < 4; n++) {
        q.box(0.42, 0.05, 0.86, -0.62 + n * 0.43, y + 0.5, 0, { c: "#4a5f88", r: 0.4, m: 0.5, rz: -0.55, b: 0, sh: false });
        q.box(0.26, 0.2, 0.02, -0.62 + n * 0.43, y + 0.1, 0.41, { c: "#ffc98e", e: 2.2, b: 0, sh: false });
      }
      q.box(1.35, 0.17, 0.05, 0, y + 0.82, 0.2, { c: "#ff6410", e: 2.2, b: 0, sh: false });
      for (const x of [-0.5, 0.5]) q.bar([x, y + 0.4, 0.2], [x, y + 0.85, 0.2], 0.015, { c: HEX.steelDark });
      q.cyl(0.08, 0.06, 1.05, 0.6, y, -0.5, { c: HEX.brick, r: 0.8, seg: 12, sh: false });
    } else {
      // señal de tráfico: el clasificador de CS50
      q.cyl(0.035, 0.035, 0.75, -0.2, y, 0, { c: "#aebbd0", r: 0.3, m: 0.8, sh: false, seg: 10 });
      q.cyl(0.52, 0.52, 0.05, -0.2, y + 0.92, 0, { c: "#d83a24", r: 0.45, rx: Math.PI / 2, ry: 0, seg: 3, sh: false, e: 0.35 });
      q.cyl(0.34, 0.34, 0.055, -0.2, y + 0.92, 0.004, { c: "#f3efe6", r: 0.5, rx: Math.PI / 2, seg: 3, sh: false, e: 0.25 });
      for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) q.ball(0.06, 0.42 + a * 0.24, y + 0.32 + b * 0.27, 0.05, { c: (a + b) % 2 ? HEX.cyan : HEX.orange, e: 2.4, seg: 10 });
    }
    const m = q.mesh(env.mat);
    const [x, y1] = cell(i);
    m.position.set(x, y1, -0.35);
    m.scale.setScalar(1.18);
    return m;
  });
  const cells: Lamp[] = SHELF.map((_, i) => {
    const [x, y1] = cell(i);
    k.box(CW - 0.8, 0.045, 0.12, x, y1 + CH - 0.42, 0.55, { c: "#ffd9a6", e: 5.5, b: 0, sh: false });
    return { x, y: y1 + 2.1, z: 1.0, c: HEX.lamp, i: 8, r: 4.2 };
  });
  lamps.push(...cells);

  // carretilla
  k.push(6.6, 0.14, 3.0, -2.2);
  k.box(1.9, 0.75, 1.1, 0, 0.28, 0, { c: "#f0a52c", r: 0.4, m: 0.2, b: 0.08, sh: false });
  k.box(0.7, 0.5, 1.05, -0.62, 1.0, 0, { c: "#1b2436", r: 0.5, b: 0.08, sh: false });
  for (const [a, b] of [[-0.2, -0.45], [-0.2, 0.45], [0.75, -0.45], [0.75, 0.45]]) k.bar([a, 1.0, b], [a * 0.8, 2.2, b], 0.035, { c: "#1b2436", r: 0.4, m: 0.6 });
  k.box(1.05, 0.06, 1.0, 0.22, 2.2, 0, { c: "#1b2436", r: 0.4, m: 0.6, sh: false });
  for (const z of [-0.3, 0.3]) {
    k.box(0.1, 2.4, 0.1, 1.05, 0.14, z, { c: "#2a3446", r: 0.4, m: 0.7, sh: false });
    k.box(1.2, 0.06, 0.13, 1.65, 0.24, z, { c: "#2a3446", r: 0.4, m: 0.7, sh: false });
  }
  for (const [x, z] of [[-0.6, -0.5], [-0.6, 0.5], [0.65, -0.5], [0.65, 0.5]]) k.cyl(0.27, 0.27, 0.2, x, 0.17, z, { c: HEX.rubber, r: 0.9, rx: Math.PI / 2, seg: 18, sh: false });
  k.pop();
  k.shade(6.6, 3.0, 2.2, 2.0, 0.8, 0.8);
  pallet(k, -6.4, 3.0, 0.4);
  papers(k, -6.4, 0.28, 3.0, 12, 33, 1.0);
  lamps.push({ x: 5.6, y: 3.6, z: 4.2, c: HEX.lamp, i: 14, r: 7 }, { x: -5.6, y: 3.6, z: 4.2, c: HEX.lamp, i: 10, r: 7 });

  const person = personKit(env.tier === "low").instanced(env.mat, 1);
  put(person, 0, 3.7, 0.14, 3.2, 0, 2.6, 0, 1.75);
  person.setColorAt(0, new Color(clothes(0.3)));
  const out = finish(env, k, shadowMat, lamps, [...items, person]);
  let focus = -1;
  const on = SHELF.map(() => 0);
  out.act = (name, v) => {
    if (name === "focus") focus = v;
  };
  out.update = ({ t, dt }) => {
    const auto = focus < 0 ? Math.floor(t / 2.4) % 6 : focus;
    items.forEach((m, i) => {
      on[i] += ((i === auto ? 1 : 0) - on[i]) * (dt ? 1 - Math.exp(-dt * 6) : 1);
      const [x, y1] = cell(i);
      m.position.set(x, y1 + on[i] * 0.12, -0.35 + on[i] * 1.15);
      m.rotation.y = Math.sin(t * 0.5 + i) * 0.06 + on[i] * Math.sin(t * 0.9) * 0.28;
      cells[i].i = 6 + on[i] * 26;
    });
  };
  return out;
};
