import { DirectionalLight, Group, HemisphereLight, type Material, Mesh, NoToneMapping, type Object3D, PCFShadowMap, PerspectiveCamera, Raycaster, Scene, Vector2, Vector3, WebGLRenderer } from "three";
import { Beads } from "./beads";
import { FIGURES, type FigureId } from "./figures";
import { Post } from "./post";
import { depthCue } from "./solid";
import type { MarkId } from "../stops";
import { figureOf, FOV, mix, resolve, type View } from "./stations";
import type { Figure, Make, Tier } from "./types";
import { smooth } from "./util";

export interface WorldOptions {
  canvas: HTMLCanvasElement;
  tier: Tier;
  /** deja el lienzo listo para capturarlo (solo en los scripts de imágenes) */
  capture?: boolean;
}
/** Segundos que tarda la cámara en ir de una página a otra, y figuras que se guardan montadas por si se vuelve. */
const TRIP = 1.5;
const KEEP = 7;
const ZERO = new Vector2();
const V = new Vector3();
/** Devuelve el hilo a la página un momento. */
const rest = (ms = 0) => new Promise<void>((r) => setTimeout(r, ms));

/**
 * Un solo objeto que se reorganiza. Hay una cámara, un juego de bolas de acero y una figura por parada; el scroll dice en qué
 * parada se está, la cámara va con él y, a mitad de camino entre dos figuras, las bolas vuelan de una a la otra. Al cambiar de
 * página pasa lo mismo: el mundo no se cierra, solo recibe otra lista de paradas (route).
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
  private now: FigureId = "proceso";
  /** paradas de la página, por su nombre */
  private ids: string[] = [];
  private makers = new Map<FigureId, Make>();
  private asked = new Map<FigureId, Promise<boolean>>();
  /** viaje de una página a otra: de dónde salió la cámara y cuánto lleva */
  private trip: { from: View; t: number } | null = null;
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

  constructor(private o: WorldOptions) {
    const low = o.tier === "low";
    const r = (this.renderer = new WebGLRenderer({ canvas: o.canvas, antialias: false, alpha: false, powerPreference: "high-performance", stencil: false, preserveDrawingBuffer: !!o.capture }));
    // preguntar por errores obliga a esperar a la gráfica
    r.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
    r.toneMapping = NoToneMapping;
    r.setClearColor(0x000000, 0);
    r.shadowMap.enabled = true;
    r.shadowMap.type = PCFShadowMap;
    this.beads = new Beads(low ? 3600 : 9600, !low);
    this.post = new Post(r, low ? 2 : 4, low ? 5 : 6, !low);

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

  /** Trae el código de una figura. Devuelve si ya se puede montar. */
  load(id: FigureId): Promise<boolean> {
    let job = this.asked.get(id);
    if (!job) {
      job = FIGURES[id]().then(
        (make) => (this.makers.set(id, make), true),
        () => (this.asked.delete(id), false), // sin red: se volverá a pedir
      );
      this.asked.set(id, job);
    }
    return job;
  }
  /** Lo mismo, por el nombre de la parada: para adelantar la de un enlace sobre el que está el ratón. */
  hint(stop: string) {
    void this.load(figureOf(stop));
  }

  /** Monta una figura (si no lo está). Su código tiene que haber llegado. */
  build(id: FigureId): boolean {
    const make = this.makers.get(id);
    if (this.built.has(id) || !make) return this.built.has(id);
    const f = make(this.beads.n, this.o.tier === "low");
    f.group.visible = false;
    this.scene.add(f.group);
    this.built.set(id, f);
    return true;
  }

  /** Página nueva: sus paradas y en cuál se está. Si ya había una, la cámara viaja y las bolas vuelan a la figura nueva. */
  async route(ids: string[], u: number) {
    const from = this.running && this.ids.length ? this.view() : null;
    await this.load(figureOf(ids[Math.min(ids.length - 1, Math.max(0, Math.round(u)))]));
    if (this.gone) return;
    this.ids = ids;
    this.reframe();
    this.u = this.target = u;
    this.trip = from && { from, t: 0 };
    this.touched = performance.now();
    // las que ya no salen en esta página se sueltan, menos las últimas
    const use = new Set(ids.map(figureOf));
    const old = [...this.built.keys()].filter((id) => !use.has(id) && id !== this.now);
    for (const id of old.slice(0, Math.max(0, old.length - KEEP))) this.drop(id);
  }

  private drop(id: FigureId) {
    const f = this.built.get(id)!;
    this.scene.remove(f.group);
    f.group.traverse((o) => (o as Mesh).geometry?.dispose?.());
    f.mats.forEach((m) => m.dispose());
    this.built.delete(id);
  }

  /** otro hueco de pantalla para la figura (solo en los scripts de imágenes) */
  area?: [number, number, number, number];
  private reframe() {
    this.views = this.ids.map((id) => resolve(id, this.camera.aspect, this.area));
  }
  private get here() {
    return figureOf(this.ids[Math.min(this.ids.length - 1, Math.max(0, Math.round(this.u)))]);
  }

  /**
   * La siguiente figura que falta, empezando por las cercanas, con sus programas ya estrenados: si no, el primer fotograma
   * en que aparece da un tirón. Devuelve si quedan más.
   */
  async buildNext(): Promise<boolean> {
    const order = [...new Set(this.ids.map(figureOf))];
    const i = order.indexOf(this.now);
    const left = order.filter((id) => !this.built.has(id)).sort((a, b) => Math.abs(order.indexOf(a) - i) - Math.abs(order.indexOf(b) - i));
    if (!left.length || !(await this.load(left[0])) || this.gone) return false;
    this.build(left[0]);
    const g = this.built.get(left[0])!.group;
    await this.post.compile(g, this.camera, this.scene);
    await this.debut(g);
    return !this.gone && left.length > 1;
  }

  /** Dibuja una sola cosa donde no se ve, para que la gráfica la prepare, y espera a que acabe. */
  private async debut(what: Object3D) {
    if (this.gone) return;
    const others = this.scene.children.filter((o) => o !== this.rig && o !== what && o.visible);
    const culled: Object3D[] = [];
    const was = what.visible;
    others.forEach((o) => (o.visible = false));
    what.traverse((o) => {
      if (o.frustumCulled) culled.push(o);
      o.frustumCulled = false;
    });
    what.visible = true;
    this.post.prime(this.scene, this.camera);
    what.visible = was;
    culled.forEach((o) => (o.frustumCulled = true));
    others.forEach((o) => (o.visible = true));
    await this.idle();
  }

  /**
   * Prepara el primer fotograma sin parar la página: a trozos, y dejando paso entre uno y otro a quien esté leyendo.
   * where dice en qué punto del recorrido está quien lee, que habrá seguido bajando mientras tanto.
   * Antes de llamarla hay que dar el tamaño (resize) y la página (route): cambiar el tamaño con trabajo pendiente en la gráfica obliga a esperar a que acabe.
   */
  async warm(where?: () => number) {
    await rest();
    this.now = this.here;
    this.build(this.now);
    const parts = [this.beads.mesh, this.built.get(this.now)!.group];
    // primero se encargan todos los programas, que se compilan a la vez, y después se estrena cada uno por separado
    const jobs: Promise<unknown>[] = [];
    for (const what of [...parts, ...this.post.passes]) {
      if (this.gone) return;
      jobs.push(this.post.compile(what, this.camera, this.scene));
      await this.idle();
    }
    await Promise.all(jobs);
    for (const o of parts) await this.debut(o);
    for (const m of this.post.passes) {
      if (this.gone) return;
      this.post.primePass(m);
      await this.idle();
    }
    if (this.gone) return;
    if (where) this.u = this.target = where();
    if (this.here !== this.now) await this.load(this.here);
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
    this.time = t;
    this.e = e;
    if (this.build(this.here)) this.now = this.here;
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
    this.reframe();
  }

  pointer(nx: number, ny: number, on = true) {
    this.p.set(nx, ny);
    if (!this.hasPointer) this.seen.copy(this.p);
    this.hasPointer = on;
    this.touched = performance.now();
  }

  /** El encuadre en el punto del recorrido en que se está. */
  view(): View {
    const n = this.ids.length - 1;
    const u = Math.min(n, Math.max(0, this.u));
    const i = Math.max(0, Math.min(n - 1, Math.floor(u)));
    const j = Math.min(n, i + 1);
    const same = figureOf(this.ids[i]) === figureOf(this.ids[j]);
    const v = mix(this.views[i], this.views[j], u - i, same ? 0.06 : 0.16);
    return this.trip ? mix(this.trip.from, v, this.trip.t / TRIP, 0.14) : v;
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
    if (this.trip && (this.trip.t += dt) >= TRIP) this.trip = null;
    const v = this.view();
    this.place(v);

    const want = this.here;
    if (want !== this.now) {
      // si su código aún no ha llegado, la figura de antes se queda hasta que llegue
      if (this.build(want)) {
        this.now = want;
        this.e = 0;
        this.beads.depart();
      } else void this.load(want);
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
    this.post.render(this.scene, this.camera, t);
  }

  /** Coloca los rótulos: solo los de la figura en escena, cuando ya está formada y la cámara está cerca de su parada. */
  private label(t: number) {
    const near = this.trip ? 0 : 1 - smooth(0.16, 0.42, Math.abs(this.u - Math.round(this.u)));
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
      // el primer fotograma puede llevar una hora anterior a la de arranque
      const ms = Math.max(0, now - this.last);
      if (now - this.touched > 12000 && ms < 30) return;
      this.last = now;
      const dt = Math.min(0.05, ms / 1000);
      this.u += (this.target - this.u) * (1 - Math.exp(-dt * 7));
      if (Math.abs(this.target - this.u) < 0.0004) this.u = this.target;
      else this.touched = now;
      if (this.trip) this.touched = now;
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
    this.beads.dispose();
    this.post.dispose();
    this.renderer.dispose();
  }
}
