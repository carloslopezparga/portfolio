import {
  AmbientLight,
  BufferAttribute,
  BufferGeometry,
  Color,
  DirectionalLight,
  Group,
  HalfFloatType,
  HemisphereLight,
  LinearFilter,
  LinearMipmapLinearFilter,
  type Material,
  Mesh,
  MeshBasicMaterial,
  NoToneMapping,
  PCFShadowMap,
  PerspectiveCamera,
  Plane,
  PlaneGeometry,
  PMREMGenerator,
  Points,
  Raycaster,
  Scene,
  SphereGeometry,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderer,
  WebGLRenderTarget,
  BoxGeometry,
} from "three";
import { Kit, P } from "./kit";
import { buildLine } from "./line";
import { LOOK } from "./look";
import { clamp01, col, lerp, rng, SKY, smooth } from "./palette";
import { Post } from "./post";
import { mix, resolve, STATIONS, type StationId, type View, X } from "./shots";
import { BUILDERS } from "./stations";
import type { Built, Env, Tick, Tier } from "./types";
import { beamMaterial, contactMaterial, MAX_LAMPS, moteMaterial, sharedUniforms, skyMaterial, steamMaterial, uber } from "./uber";

export interface WorldOptions {
  canvas: HTMLCanvasElement;
  tier: Tier;
  /** deja el lienzo listo para capturarlo (solo en los scripts de render) */
  capture?: boolean;
}

const tmpC = new Color();
const V = new Vector3();

/**
 * El mundo entero: una escena, una cámara que recorre la línea al ritmo del scroll y un solo lienzo detrás del texto.
 * Las paradas se construyen de una en una, cuando el navegador está libre o cuando la cámara se acerca.
 */
export class World {
  readonly renderer: WebGLRenderer;
  readonly scene = new Scene();
  readonly camera = new PerspectiveCamera(24, 1, 2, 700);
  readonly shared = sharedUniforms();
  readonly built = new Map<StationId, Built>();
  private post: Post;
  private env: Env;
  private shadowMat: Material;
  private floor: Mesh;
  private sky: Mesh<SphereGeometry, ReturnType<typeof skyMaterial>>;
  private skyline: Group;
  private motes: Points;
  private key = new DirectionalLight(0xffffff, 1);
  private hemi = new HemisphereLight(0xffffff, 0x000000, 1);
  private line: ReturnType<typeof buildLine>;
  private refl: WebGLRenderTarget | null = null;
  private mirror = new PerspectiveCamera();
  views: View[] = [];
  private w = 2;
  private h = 2;
  private dpr = 1;
  private raf = 0;
  private last = 0;
  private slow = 0;
  private shadowAt = "";
  private ray = new Raycaster();
  private ground = new Plane(new Vector3(0, 1, 0), 0);
  private hit = new Vector3(0, 0, -9999);
  time = 0;
  /** posición en el recorrido, en paradas (2,5 = entre la tercera y la cuarta) */
  u = 0;
  target = 0;
  private p = new Vector2();
  private ps = new Vector2();
  private hasPointer = false;
  signAt = 0;
  running = false;
  onFrame?: (w: World) => void;
  onEmit?: (name: string, value: number) => void;
  /** último gesto de quien visita: sin gestos, la maqueta baja a la mitad de fotogramas */
  touched = 0;
  onQuality?: (what: "dpr" | "still") => void;

  constructor(private o: WorldOptions) {
    const low = o.tier === "low";
    const r = (this.renderer = new WebGLRenderer({ canvas: o.canvas, antialias: false, alpha: false, powerPreference: "high-performance", stencil: false, preserveDrawingBuffer: !!o.capture }));
    r.toneMapping = NoToneMapping;
    r.setClearColor(0x050918, 1);
    r.shadowMap.enabled = true;
    r.shadowMap.type = PCFShadowMap;
    r.shadowMap.autoUpdate = false;
    r.info.autoReset = false;

    this.shared.uPud.value = low ? 0 : 1;
    const lamps = low ? 6 : MAX_LAMPS;
    this.env = { shared: this.shared, mat: uber(this.shared, { lamps }), beam: beamMaterial(this.shared), steam: steamMaterial(this.shared), tier: o.tier, emit: (n, v) => this.onEmit?.(n, v) };
    this.shadowMat = contactMaterial();
    this.post = new Post(r, low ? 2 : 4, low ? 5 : 6);

    // entorno para los reflejos: noche azul con paneles cálidos y fríos
    this.scene.environment = this.buildEnv();
    this.scene.environmentIntensity = 0.9;

    this.sky = new Mesh(new SphereGeometry(300, 40, 24), skyMaterial());
    this.sky.frustumCulled = false;
    this.sky.renderOrder = -20;
    this.scene.add(this.sky);

    this.floor = new Mesh(new PlaneGeometry(520, 300).rotateX(-Math.PI / 2), uber(this.shared, { floor: true, lamps }));
    this.floor.receiveShadow = true;
    this.scene.add(this.floor);

    this.key.position.set(-18, 30, 16);
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(low ? 1024 : 2048, low ? 1024 : 2048);
    const sc = this.key.shadow.camera;
    sc.left = -24;
    sc.right = 24;
    sc.top = 24;
    sc.bottom = -24;
    sc.near = 4;
    sc.far = 90;
    this.key.shadow.bias = -0.0006;
    this.key.shadow.normalBias = 0.03;
    this.key.shadow.radius = 3;
    this.scene.add(this.key, this.key.target, this.hemi, new AmbientLight(0x1c3050, 0.3));

    this.skyline = this.buildSkyline();
    this.scene.add(this.skyline);
    this.motes = this.buildMotes(low ? 60 : 150);
    this.scene.add(this.motes);
    this.line = buildLine(this.env, this.shadowMat);
    this.scene.add(this.line.group);

    if (!low) {
      this.refl = new WebGLRenderTarget(4, 4, { type: HalfFloatType, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, generateMipmaps: true, samples: 0 });
      this.shared.uRefl.value = this.refl.texture;
      this.shared.uReflOn.value = 1;
    }
  }

  /* ---------------------------------------------------------------- piezas fijas */

  private buildEnv() {
    const s = new Scene();
    const geo = new SphereGeometry(50, 24, 16);
    const sky = new Mesh(geo, new MeshBasicMaterial({ side: 1, vertexColors: true }));
    const c: number[] = [];
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i) / 50;
      const k = tmpC.set("#070d20").lerp(col("#1c3a5c"), clamp01(1 - Math.abs(y) * 2.2));
      if (y < -0.05) k.multiplyScalar(0.35);
      c.push(k.r, k.g, k.b);
    }
    geo.setAttribute("color", new BufferAttribute(new Float32Array(c), 3));
    s.add(sky);
    const box = new BoxGeometry(1, 1, 1);
    const panel = (hex: string, i: number, x: number, y: number, z: number, w: number, h: number, d: number) => {
      const m = new Mesh(box, new MeshBasicMaterial({ color: tmpC.set(hex).clone().multiplyScalar(i) }));
      m.position.set(x, y, z);
      m.scale.set(w, h, d);
      s.add(m);
    };
    panel("#ffb070", 5, 26, 10, 14, 1, 7, 16);
    panel("#8fb4ff", 4, -24, 22, 10, 16, 1, 16);
    panel("#3fd0e0", 2.2, -30, 6, -12, 1, 5, 20);
    panel("#ff7a3a", 3, 6, 5, 34, 26, 2.4, 1);
    panel("#ffffff", 2.4, 4, 34, -6, 18, 1, 8);
    const pm = new PMREMGenerator(this.renderer);
    const t = pm.fromScene(s, 0.02).texture;
    pm.dispose();
    geo.dispose();
    box.dispose();
    return t;
  }

  private buildSkyline() {
    const k = new Kit();
    const r = rng(12);
    for (let layer = 0; layer < 3; layer++) {
      const z = -78 - layer * 34;
      const step = 6.4 + layer * 1.6;
      for (let x = -270; x < 330; x += step * (0.75 + r() * 0.8)) {
        const w = 3 + r() * (4 + layer * 1.5);
        const h = 3 + Math.pow(r(), 2.1) * (15 + layer * 10);
        const c = ["#16233f", "#12203c", "#182a4a"][layer];
        k.box(w, h, 5, x, 0, z - r() * 12, { c, r: 0.85, p: P.city, b: 0, sh: false });
        if (r() > 0.6) k.box(w * 0.4, 1.4, 2, x, h, z - 2, { c, r: 0.85, b: 0, sh: false });
        if (h > 14 && r() > 0.45) k.ball(0.16, x, h + 0.4, z, { c: "#ff4a36", e: 6, seg: 6 });
      }
    }
    const m = k.mesh(this.env.mat, false);
    m.receiveShadow = false;
    m.frustumCulled = false;
    const g = new Group();
    g.add(m);
    return g;
  }

  private buildMotes(n: number) {
    const r = rng(77);
    const pos = new Float32Array(n * 3);
    const seed = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      pos.set([r() * 46, r() * 15, (r() - 0.35) * 44], i * 3);
      seed.set([r(), r(), r()], i * 3);
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new BufferAttribute(seed, 3));
    const m = new Points(g, moteMaterial(this.shared));
    m.frustumCulled = false;
    m.renderOrder = 12;
    return m;
  }

  /* ---------------------------------------------------------------- paradas */

  /** Construye una parada (si no lo está). Devuelve true cuando ha hecho trabajo. */
  build(id: StationId): boolean {
    if (this.built.has(id)) return false;
    const b = BUILDERS[id](this.shadowMat)(this.env);
    b.group.position.x = X[id];
    b.group.traverse((o) => {
      if (!(o as { frustumCulled?: boolean }).frustumCulled) return;
      o.matrixAutoUpdate = true;
    });
    this.scene.add(b.group);
    this.built.set(id, b);
    this.shadowAt = "";
    return true;
  }

  act(id: StationId, name: string, value: number) {
    this.built.get(id)?.act?.(name, value);
  }

  /** Compila los programas sin parar el hilo principal. */
  async warm() {
    this.frame(0);
    await this.renderer.compileAsync(this.scene, this.camera).catch(() => {});
  }

  /* ---------------------------------------------------------------- tamaño y cámara */

  resize(w: number, h: number, dpr: number) {
    this.w = Math.max(2, w);
    this.h = Math.max(2, h);
    this.dpr = dpr;
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(this.w, this.h, false);
    const W = Math.round(this.w * dpr);
    const H = Math.round(this.h * dpr);
    this.post.resize(W, H);
    this.refl?.setSize(Math.max(2, W >> 1), Math.max(2, H >> 1));
    (this.motes.material as ReturnType<typeof moteMaterial>).uniforms.uPx.value = H / 500;
    const aspect = this.w / this.h;
    this.camera.aspect = aspect;
    this.views = STATIONS.map((id) => resolve(id, aspect));
  }

  pointer(nx: number, ny: number, on = true) {
    this.p.set(nx, ny);
    this.hasPointer = on;
    this.touched = performance.now();
  }

  private place() {
    const n = STATIONS.length - 1;
    const u = Math.min(n, Math.max(0, this.u));
    const i = Math.min(n - 1, Math.floor(u));
    const v = mix(this.views[i], this.views[i + 1], u - i);
    const t = this.time;
    const yaw = v.yaw + this.ps.x * 0.055 + Math.sin(t * 0.13) * 0.012;
    const pitch = Math.max(0.03, v.pitch + this.ps.y * 0.03 + Math.sin(t * 0.17 + 1) * 0.006);
    const c = this.camera;
    c.fov = v.fov;
    c.near = Math.max(1, v.d * 0.12);
    c.far = v.d + 420;
    c.updateProjectionMatrix();
    c.position.set(v.x + v.d * Math.sin(yaw) * Math.cos(pitch), v.y + v.d * Math.sin(pitch), v.z + v.d * Math.cos(yaw) * Math.cos(pitch));
    c.lookAt(v.x, v.y, v.z);
    c.updateMatrixWorld();
    // desplaza el encuadre sin girar la cámara: el objeto cae en el hueco que deja el texto
    c.projectionMatrix.elements[8] = -2 * v.sx;
    c.projectionMatrix.elements[9] = 2 * v.sy;
    c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    this.shared.uFogS.value = v.d * 1.02;
    this.shared.uFogD.value = 0.0175 * Math.min(1, 60 / v.d);
    return { v, i, f: u - i };
  }

  /* ---------------------------------------------------------------- un fotograma */

  frame(dt: number) {
    const r = this.renderer;
    r.info.reset();
    this.time += dt;
    const k = 1 - Math.exp(-dt * 5);
    this.ps.lerp(this.hasPointer ? this.p : V2ZERO, dt ? k : 1);
    const { v } = this.place();
    const t = this.time;
    this.shared.uTime.value = t;
    this.shared.uSign.value = this.signAt < 0 ? 99 : t - this.signAt;

    // la hora: noche hasta el final y amanecer en el muelle
    const dawn = Math.max(LOOK.hour * (1 - smooth(0.25, 0.95, this.u)), smooth(STATIONS.length - 2.35, STATIONS.length - 1.05, this.u));
    const m = this.sky.material.uniforms;
    m.uZ.value.set(SKY.zenith[0]).lerp(tmpC.set(SKY.zenith[1]), dawn);
    m.uM.value.set(SKY.mid[0]).lerp(tmpC.set(SKY.mid[1]), dawn);
    m.uH.value.set(SKY.horizon[0]).lerp(tmpC.set(SKY.horizon[1]), dawn);
    m.uDawn.value = dawn;
    m.uTime.value = t;
    this.shared.uFogC.value.set(SKY.fog[0]).lerp(tmpC.set(SKY.fog[1]), dawn);
    this.shared.uFogH.value.set(SKY.haze[0]).lerp(tmpC.set(SKY.haze[1]), dawn);
    this.key.color.set(SKY.key[0]).lerp(tmpC.set(SKY.key[1]), dawn);
    this.key.intensity = lerp(1.15, 2.6, dawn);
    this.hemi.color.set("#5a86c4").lerp(tmpC.set("#ffb48a"), dawn);
    this.hemi.groundColor.set("#0b1024").lerp(tmpC.set("#3a3238"), dawn);
    this.hemi.intensity = lerp(0.5, 1.1, dawn);

    // lo que va con la cámara
    const cx = v.x;
    this.sky.position.copy(this.camera.position);
    this.floor.position.x = cx;
    this.skyline.position.x = cx * 0.55 + 20;
    (this.motes.material as ReturnType<typeof moteMaterial>).uniforms.uC.value.set(cx, 0, v.z);

    // puntero sobre el suelo
    if (this.hasPointer) {
      this.ray.setFromCamera(this.p, this.camera);
      if (!this.ray.ray.intersectPlane(this.ground, this.hit)) this.hit.set(0, 0, -9999);
    } else this.hit.set(0, 0, -9999);

    // paradas a la vista
    const reach = 30 + v.d * 0.35 * Math.max(1, this.camera.aspect * 0.7);
    const tick: Tick = { t, dt, near: 0, px: 0, pz: 0 };
    const pool: { d: number; l: Built["lamps"][number]; x: number }[] = [];
    let active = "";
    let best = 1e9;
    for (const [id, b] of this.built) {
      const d = Math.abs(X[id] - cx);
      b.group.visible = d < reach;
      if (d < best) {
        best = d;
        active = id;
      }
      if (!b.group.visible) continue;
      tick.near = clamp01(1 - d / 22);
      tick.px = this.hit.x - X[id];
      tick.pz = this.hit.z;
      b.update?.(tick);
      for (const l of b.lamps) pool.push({ d: Math.abs(X[id] + l.x - cx), l, x: X[id] + l.x });
    }
    this.line.update(t, cx);

    // las luces más cercanas, con entrada y salida suaves
    pool.sort((a, b) => a.d - b.d);
    for (let i = 0; i < MAX_LAMPS; i++) {
      const p = pool[i];
      const lp = this.shared.uLP.value[i] as Vector4;
      const lc = this.shared.uLC.value[i] as Vector3;
      if (!p) {
        lp.set(0, -999, 0, 1);
        lc.set(0, 0, 0);
        continue;
      }
      const w = p.l.i * (1 - smooth(20, 34, p.d));
      lp.set(p.x, p.l.y, p.l.z, p.l.r);
      const c = col(p.l.c);
      lc.set(c.r * w, c.g * w, c.b * w);
    }

    // sombra de la luna: sigue a la parada activa
    const at = `${active}:${Math.round(cx / 6)}`;
    if (this.o.tier === "high" || at !== this.shadowAt) {
      this.key.target.position.set(cx, 0, 0);
      this.key.position.set(cx + lerp(-18, 26, dawn), lerp(30, 11, dawn), lerp(16, -20, dawn));
      this.key.target.updateMatrixWorld();
      r.shadowMap.needsUpdate = true;
      this.shadowAt = at;
    }

    if (this.refl) this.reflect();
    this.post.set({ focus: 1 - (0.5 + v.sy) - 0.02, tilt: 0.7 });
    this.post.render(this.scene, this.camera, t);
    this.onFrame?.(this);
  }

  /** Reflejo del suelo mojado: la misma escena vista desde debajo, a media resolución. */
  private reflect() {
    const c = this.camera;
    const q = this.mirror;
    q.fov = c.fov;
    q.aspect = c.aspect;
    q.near = c.near;
    q.far = c.far;
    q.updateProjectionMatrix();
    q.position.set(c.position.x, -c.position.y, c.position.z);
    V.set(0, 0, -1).applyQuaternion(c.quaternion);
    q.up.set(0, -1, 0);
    q.lookAt(q.position.x + V.x, q.position.y - V.y, q.position.z + V.z);
    q.updateMatrixWorld();
    q.projectionMatrix.elements[8] = -c.projectionMatrix.elements[8];
    q.projectionMatrix.elements[9] = c.projectionMatrix.elements[9];
    q.projectionMatrixInverse.copy(q.projectionMatrix).invert();
    this.shared.uReflM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(q.projectionMatrix).multiply(q.matrixWorldInverse);
    const vis = [this.floor.visible, this.motes.visible];
    this.floor.visible = false;
    this.motes.visible = false;
    const r = this.renderer;
    r.setRenderTarget(this.refl);
    r.clear();
    r.render(this.scene, q);
    [this.floor.visible, this.motes.visible] = vis;
  }

  /* ---------------------------------------------------------------- bucle */

  start() {
    if (this.running) return;
    this.running = true;
    this.last = this.touched = performance.now();
    const loop = (now: number) => {
      if (!this.running) return;
      this.raf = requestAnimationFrame(loop);
      const ms = now - this.last;
      if (now - this.touched > 12000 && ms < 30) return;
      this.last = now;
      const dt = Math.min(0.05, ms / 1000);
      this.u += (this.target - this.u) * (1 - Math.exp(-dt * 7));
      if (Math.abs(this.target - this.u) < 0.0004) this.u = this.target;
      else this.touched = now;
      this.frame(dt);
      // si el equipo no llega, primero baja la resolución y después se queda en imagen fija
      this.slow = ms > 34 && ms < 400 ? this.slow + 1 : Math.max(0, this.slow - 0.5);
      if (this.slow > 45) {
        this.slow = 0;
        if (this.dpr > 0.8) {
          this.resize(this.w, this.h, Math.max(0.75, this.dpr * 0.78));
          this.onQuality?.("dpr");
        } else this.onQuality?.("still");
      }
    };
    this.raf = requestAnimationFrame(loop);
  }
  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  dispose() {
    this.stop();
    this.scene.traverse((o) => {
      const m = o as Mesh;
      m.geometry?.dispose?.();
      const mt = m.material as Material | Material[] | undefined;
      if (Array.isArray(mt)) mt.forEach((x) => x.dispose());
      else mt?.dispose?.();
    });
    this.post.dispose();
    this.refl?.dispose();
    this.renderer.dispose();
  }
}
const V2ZERO = new Vector2();
