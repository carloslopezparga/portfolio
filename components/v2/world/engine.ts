import { BoxGeometry, DirectionalLight, Group, HemisphereLight, type Material, Mesh, MeshBasicMaterial, NoToneMapping, type Object3D, PCFShadowMap, PerspectiveCamera, PMREMGenerator, Raycaster, Scene, SphereGeometry, Vector2, Vector3, WebGLRenderer } from "three";
import { Beads } from "./beads";
import { FIGURES, type FigureId } from "./figures";
import { Post } from "./post";
import { depthCue } from "./solid";
import { type MarkId, STATIONS } from "../stops";
import { figureOf, FOV, mix, resolve, type View } from "./stations";
import type { Figure, Tier } from "./types";
import { smooth } from "./util";

export interface WorldOptions {
  canvas: HTMLCanvasElement;
  tier: Tier;
  /** deja el lienzo listo para capturarlo (solo en los scripts de imágenes) */
  capture?: boolean;
}
const ORDER = [...new Set(STATIONS.map(figureOf))];
const ZERO = new Vector2();
const V = new Vector3();
/** Devuelve el hilo a la página un momento. */
const rest = (ms = 0) => new Promise<void>((r) => setTimeout(r, ms));

/**
 * Un solo objeto que se reorganiza. Hay una cámara, un juego de bolas de acero y siete figuras; el scroll dice en qué parada
 * se está, la cámara va con él y, a mitad de camino entre dos figuras, las bolas vuelan de una a la otra.
 */
export class World {
  readonly renderer: WebGLRenderer;
  readonly scene = new Scene();
  readonly camera = new PerspectiveCamera(FOV, 1, 1, 200);
  readonly built = new Map<FigureId, Figure>();
  readonly beads: Beads;
  private post: Post;
  private key = new DirectionalLight(0xf6f9ff, 2.1);
  private rig = new Group();
  private views: View[] = [];
  private w = 2;
  private h = 2;
  private dpr = 1;
  private raf = 0;
  private last = 0;
  /** milisegundos perdidos en fotogramas lentos, y cuántos han sido */
  private debt = 0;
  private late = 0;
  private ray = new Raycaster();
  private p = new Vector2();
  private ps = new Vector2();
  private seen = new Vector2();
  private hasPointer = false;
  private now: FigureId = ORDER[0];
  /** segundos que lleva en escena la figura actual */
  private e = 0;
  time = 0;
  /** posición en el recorrido, en paradas (2,5 = entre la tercera y la cuarta) */
  u = 0;
  target = 0;
  running = false;
  /** último gesto de quien visita: sin gestos, baja a la mitad de fotogramas */
  touched = 0;
  onQuality?: (what: "fine" | "dpr" | "still") => void;
  /** rótulos de la figura en escena: sitio en pantalla (0 a 1) y opacidad */
  onMark?: (id: MarkId, x: number, y: number, show: number) => void;
  private fresh = 0;
  private gone = false;
  private screen = true;

  constructor(private o: WorldOptions) {
    const low = o.tier === "low";
    const r = (this.renderer = new WebGLRenderer({ canvas: o.canvas, antialias: false, alpha: false, powerPreference: "high-performance", stencil: false, preserveDrawingBuffer: !!o.capture }));
    r.toneMapping = NoToneMapping;
    r.setClearColor(0x000000, 0);
    r.shadowMap.enabled = true;
    r.shadowMap.type = PCFShadowMap;
    this.beads = new Beads(low ? 3600 : 9600, !low);
    this.post = new Post(r, low ? 2 : 4, low ? 5 : 6, !low);

    this.scene.environmentIntensity = 1.05;
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(low ? 1024 : 2048, low ? 1024 : 2048);
    const c = this.key.shadow.camera;
    c.left = c.bottom = -7.5;
    c.right = c.top = 7.5;
    c.near = 2;
    c.far = 40;
    this.key.shadow.bias = -0.0008;
    this.key.shadow.normalBias = 0.02;
    this.key.shadow.radius = 5;
    this.key.position.set(-9, 13, 13);
    this.rig.add(this.key, this.key.target, new HemisphereLight(0x8fb0d6, 0x0a111c, 0.5));
    this.scene.add(this.rig, this.beads.mesh);
  }

  /** Plató de producto para los reflejos: paneles de luz neutra sobre azul oscuro. Nada de colores. */
  private studio() {
    const s = new Scene();
    const geo = new SphereGeometry(60, 24, 16);
    s.add(new Mesh(geo, new MeshBasicMaterial({ side: 1, color: 0x0c1624 })));
    const box = new BoxGeometry(1, 1, 1);
    const panel = (hex: number, k: number, x: number, y: number, z: number, w: number, h: number, d: number) => {
      const m = new Mesh(box, new MeshBasicMaterial({ color: hex }));
      m.material.color.multiplyScalar(k);
      m.position.set(x, y, z);
      m.scale.set(w, h, d);
      m.lookAt(0, 0, 0);
      s.add(m);
    };
    panel(0xffffff, 7, -20, 20, 16, 22, 13, 0.5);
    panel(0xf2f7ff, 6, 6, 30, -4, 34, 4, 0.5);
    panel(0xd4e6ff, 5.5, 30, 3, -10, 4, 26, 0.5);
    panel(0xdce9ff, 1.7, 24, -4, 24, 12, 3, 0.5);
    // pantalla ancha de frente: la que se ve en las caras planas
    panel(0xe8f0fa, 0.85, 6, 12, 40, 60, 22, 0.5);
    panel(0x9fb8d8, 0.8, -26, -10, 14, 14, 8, 0.5);
    const pm = new PMREMGenerator(this.renderer);
    const t = pm.fromScene(s, 0.012).texture;
    pm.dispose();
    geo.dispose();
    box.dispose();
    return t;
  }

  /** Prepara una figura (si no lo está). Devuelve true cuando ha hecho trabajo. */
  build(id: FigureId): boolean {
    if (this.built.has(id)) return false;
    const f = FIGURES[id](this.beads.n, this.o.tier === "low");
    f.group.visible = false;
    this.scene.add(f.group);
    this.built.set(id, f);
    return true;
  }
  /**
   * La siguiente figura que falta, empezando por las cercanas, con sus programas ya estrenados: si no, el primer fotograma
   * en que aparece da un tirón. Devuelve si quedan más.
   */
  async buildNext(): Promise<boolean> {
    const i = ORDER.indexOf(this.now);
    const left = ORDER.filter((id) => !this.built.has(id)).sort((a, b) => Math.abs(ORDER.indexOf(a) - i) - Math.abs(ORDER.indexOf(b) - i));
    if (!left.length) return false;
    this.build(left[0]);
    const g = this.built.get(left[0])!.group;
    await this.renderer.compileAsync(g, this.camera, this.scene).catch(() => {});
    if (this.gone) return false;
    const seen = this.scene.children.filter((o) => o !== this.rig && o.visible);
    const culled: Object3D[] = [];
    seen.forEach((o) => (o.visible = false));
    g.traverse((o) => {
      if (o.frustumCulled) culled.push(o);
      o.frustumCulled = false;
    });
    g.visible = true;
    this.post.prime(this.scene, this.camera);
    g.visible = false;
    culled.forEach((o) => (o.frustumCulled = true));
    seen.forEach((o) => (o.visible = true));
    await this.idle();
    return left.length > 1;
  }

  /**
   * Prepara el primer fotograma sin parar la página: a trozos, y dejando paso entre uno y otro a quien esté leyendo.
   * where dice en qué punto del recorrido está quien lee, que habrá seguido bajando mientras tanto.
   * Antes de llamarla hay que dar el tamaño (resize): cambiarlo con trabajo pendiente en la gráfica obliga a esperar a que acabe.
   */
  async warm(where?: () => number) {
    await rest();
    this.scene.environment ??= this.studio();
    await this.idle();
    this.now = figureOf(STATIONS[Math.round(this.u)]);
    this.build(this.now);
    const f = this.built.get(this.now)!;
    f.group.visible = true;
    await rest();
    await this.renderer.compileAsync(this.scene, this.camera).catch(() => {});
    await this.idle();
    if (this.gone) return;
    // el primer fotograma, a escondidas: es el que estrena todos los programas
    this.screen = false;
    this.still(this.time);
    this.screen = true;
    await this.idle();
    if (this.gone) return;
    if (where) this.u = this.target = where();
    this.still(this.time);
  }

  /** Espera a que la gráfica acabe lo que tiene pendiente, sin parar la página (y como mucho 5 segundos). */
  private async idle() {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const s = this.gone ? null : gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (!s) return;
    gl.flush();
    for (let i = 0; i < 300 && !this.gone && !gl.isContextLost(); i++) {
      await rest(16);
      if (gl.getSyncParameter(s, gl.SYNC_STATUS) === gl.SIGNALED) break;
    }
    gl.deleteSync(s);
  }

  /** Deja la figura actual entera y quieta en un instante: primer fotograma e imágenes. */
  still(t: number, e = 6) {
    this.scene.environment ??= this.studio();
    this.time = t;
    this.e = e;
    const s = STATIONS[Math.round(this.u)];
    this.now = figureOf(s);
    this.build(this.now);
    for (const [id, f] of this.built) for (const m of f.mats) m.u.uShow.value = id === this.now ? 1 : 0;
    this.built.get(this.now)!.beads(t, e, this.beads.slots, this.view().k);
    this.beads.settle();
    this.frame(0);
  }

  resize(w: number, h: number, dpr: number) {
    this.w = Math.max(2, w);
    this.h = Math.max(2, h);
    this.dpr = dpr;
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(this.w, this.h, false);
    this.post.resize(Math.round(this.w * dpr), Math.round(this.h * dpr));
    this.camera.aspect = this.w / this.h;
    this.views = STATIONS.map((id) => resolve(id, this.camera.aspect));
  }

  pointer(nx: number, ny: number, on = true) {
    this.p.set(nx, ny);
    if (!this.hasPointer) this.seen.copy(this.p);
    this.hasPointer = on;
    this.touched = performance.now();
  }

  /** El encuadre en el punto del recorrido en que se está. */
  view(): View {
    const n = STATIONS.length - 1;
    const u = Math.min(n, Math.max(0, this.u));
    const i = Math.min(n - 1, Math.floor(u));
    const same = figureOf(STATIONS[i]) === figureOf(STATIONS[i + 1]);
    return mix(this.views[i], this.views[i + 1], u - i, same ? 0.06 : 0.16);
  }

  private place(v: View) {
    const t = this.time;
    const yaw = v.yaw + this.ps.x * 0.09 + Math.sin(t * 0.16) * 0.022;
    const pitch = v.pitch - this.ps.y * 0.05 + Math.sin(t * 0.21 + 1) * 0.01;
    const c = this.camera;
    c.near = Math.max(0.5, v.d * 0.3);
    c.far = v.d + 60;
    c.position.set(v.x + v.d * Math.sin(yaw) * Math.cos(pitch), v.y + v.d * Math.sin(pitch), v.z + v.d * Math.cos(yaw) * Math.cos(pitch));
    c.lookAt(v.x, v.y, v.z);
    c.updateProjectionMatrix();
    // desplaza el encuadre sin girar la cámara: la figura cae en el hueco que deja el texto
    c.projectionMatrix.elements[8] = -2 * v.sx;
    c.projectionMatrix.elements[9] = 2 * v.sy;
    c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    c.updateMatrixWorld();
    depthCue.value.set(v.d + 4.5, v.d + 24);
    this.post.set(v.d, 6.5, 0.5 + v.sx * 0.8, 0.5 - v.sy);
    // la luz va con la cámara a medias: el modelado se mantiene al girar
    this.rig.rotation.y = v.yaw * 0.6;
    this.rig.position.set(v.x, v.y, 0);
  }

  frame(dt: number) {
    this.time += dt;
    this.e += dt;
    const t = this.time;
    this.ps.lerp(this.hasPointer ? this.p : ZERO, dt ? 1 - Math.exp(-dt * 4) : 1);
    const v = this.view();
    this.place(v);

    const want = figureOf(STATIONS[Math.min(STATIONS.length - 1, Math.max(0, Math.round(this.u)))]);
    if (want !== this.now) {
      this.build(want);
      this.now = want;
      this.e = 0;
      this.beads.depart();
    }
    for (const [id, f] of this.built) {
      const on = id === this.now;
      let show = 0;
      for (const m of f.mats) {
        const s = m.u.uShow;
        // la pieza sale deprisa y la nueva se forma cuando las bolas ya están llegando
        if (on) s.value = Math.min(1, s.value + (this.e > 0.45 ? dt * 0.95 : 0));
        else s.value = Math.max(0, s.value - dt * 2.6);
        show = Math.max(show, s.value);
      }
      f.group.visible = show > 0.001;
      if (f.group.visible) f.solids?.(t, this.e, v.k, dt);
    }
    if (dt) {
      this.built.get(this.now)!.beads(t, this.e, this.beads.slots, v.k);
      if (this.hasPointer) this.stir(dt);
      this.beads.step(dt);
    }
    if (this.onMark) this.label(t);
    this.post.render(this.scene, this.camera, t, this.screen);
  }

  /** Coloca los rótulos: solo los de la figura en escena, cuando ya está formada y la cámara está cerca de su parada. */
  private label(t: number) {
    const near = 1 - smooth(0.16, 0.42, Math.abs(this.u - Math.round(this.u)));
    for (const [id, f] of this.built)
      for (const m of f.marks ?? []) {
        const show = id === this.now ? near * smooth(0, 0.6, this.e - (m.from ?? 1)) : 0;
        if (show) {
          m.at(t, V);
          V.project(this.camera);
        }
        this.onMark!(m.id, V.x * 0.5 + 0.5, 0.5 - V.y * 0.5, show);
      }
  }

  /** El puntero remueve las bolas, como en la versión anterior: solo cuando se mueve, y según lo deprisa que vaya. */
  private stir(dt: number) {
    const go = this.p.distanceTo(this.seen);
    this.seen.copy(this.p);
    if (go < 0.0015) return;
    this.ray.setFromCamera(this.p, this.camera);
    this.beads.push(this.ray.ray.origin, this.ray.ray.direction, 0.85, Math.min(9, (go / Math.max(dt, 0.008)) * 2.2) * smooth(0.6, 1.4, this.e));
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.fresh = performance.now();
    this.debt = this.late = 0;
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
      this.budget(now, ms);
    };
    this.raf = requestAnimationFrame(loop);
  }

  /**
   * Si el equipo no llega: primero sin oclusión ni desenfoque, después con menos resolución y al final imagen fija.
   * Se cuenta el tiempo perdido, no los fotogramas: así el equipo más lento es el que antes pasa a las fotos, y si va a
   * menos de 9 por segundo no pasa por los escalones intermedios, que no lo iban a arreglar.
   * El primer segundo no cuenta: aún se están subiendo piezas a la gráfica.
   * Ir a 30 por segundo no es ir mal: es lo que da un iPhone en ahorro de batería y lo que hace esta página en reposo.
   */
  private budget(now: number, ms: number) {
    if (now - this.fresh < 1000) return;
    if (ms <= 40) {
      this.debt = Math.max(0, this.debt - ms * 0.5);
      if (!this.debt) this.late = 0;
      return;
    }
    this.debt += Math.min(ms, 1000);
    // un tirón suelto, por largo que sea, no dice nada del equipo
    if (++this.late < 4 || this.debt < 1600) return;
    const hopeless = this.debt / this.late > 110;
    this.debt = this.late = 0;
    if (!hopeless && this.post.fine) {
      this.post.simplify();
      this.onQuality?.("fine");
    } else if (!hopeless && this.dpr > 0.8) {
      this.resize(this.w, this.h, Math.max(0.75, this.dpr * 0.78));
      this.onQuality?.("dpr");
    } else this.onQuality?.("still");
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  dispose() {
    this.gone = true;
    this.stop();
    this.scene.traverse((o) => {
      const m = o as Mesh;
      m.geometry?.dispose?.();
      (m.material as Material | undefined)?.dispose?.();
    });
    this.scene.environment?.dispose();
    this.beads.dispose();
    this.post.dispose();
    this.renderer.dispose();
  }
}
