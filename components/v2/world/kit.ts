import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  type Color,
  CylinderGeometry,
  Euler,
  InstancedMesh,
  type Material,
  Matrix3,
  Matrix4,
  Mesh,
  Quaternion,
  SphereGeometry,
  TorusGeometry,
  Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { col } from "./palette";

/** Dibujos que el material hace por código (ver uber.ts). Sin texturas: nitidez a cualquier distancia. */
export const P = { none: 0, brick: 1, sheet: 2, concrete: 3, windows: 4, city: 5, panel: 6, belt: 7, asphalt: 8, screen: 9, sign: 10 } as const;

export interface Surf {
  /** color base (hex) */
  c?: string | Color;
  /** rugosidad y metal */
  r?: number;
  m?: number;
  /** emisión: multiplica el color base (HDR; el bloom sale de aquí) */
  e?: number;
  /** patrón de P */
  p?: number;
}
export interface Place extends Surf {
  rx?: number;
  ry?: number;
  rz?: number;
  /** bisel (0 = arista viva) */
  b?: number;
  /** sombra de contacto en el suelo (por defecto, si la pieza toca el suelo) */
  sh?: boolean;
  seg?: number;
}

const M = new Matrix4();
const N = new Matrix3();
const Q = new Quaternion();
const E = new Euler();
const V = new Vector3();
const S = new Vector3(1, 1, 1);

/**
 * Junta cientos de piezas pequeñas en una sola malla (una llamada de dibujo por parada). Cada vértice lleva su color y
 * su acabado (aSurf: rugosidad, metal, emisión, patrón), así que metal, ladrillo y luz conviven en el mismo material.
 */
export class Kit {
  private pos: number[] = [];
  private nor: number[] = [];
  private color: number[] = [];
  private surf: number[] = [];
  private idx: number[] = [];
  private n = 0;
  /** sombras de contacto: centro, medio tamaño, giro, suavidad y fuerza */
  readonly shadows: { x: number; z: number; w: number; d: number; ry: number; soft: number; a: number }[] = [];
  /** transformación que se aplica a todo lo que se añade (para montar conjuntos girados) */
  private stack: Matrix4[] = [new Matrix4()];

  push(x = 0, y = 0, z = 0, ry = 0, s = 1, rx = 0, rz = 0) {
    const m = new Matrix4().compose(new Vector3(x, y, z), new Quaternion().setFromEuler(new Euler(rx, ry, rz)), new Vector3(s, s, s));
    this.stack.push(this.stack[this.stack.length - 1].clone().multiply(m));
    return this;
  }
  pop() {
    this.stack.pop();
    return this;
  }

  add(g: BufferGeometry, x: number, y: number, z: number, o: Place = {}) {
    M.compose(V.set(x, y, z), Q.setFromEuler(E.set(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0)), S);
    M.premultiply(this.stack[this.stack.length - 1]);
    N.getNormalMatrix(M);
    const p = g.attributes.position;
    const q = g.attributes.normal;
    const c = typeof o.c === "object" ? o.c : col(o.c ?? "#8a97ab");
    const { r = 0.6, m = 0, e = 0, p: pat = 0 } = o;
    for (let i = 0; i < p.count; i++) {
      V.fromBufferAttribute(p, i).applyMatrix4(M);
      this.pos.push(V.x, V.y, V.z);
      V.fromBufferAttribute(q, i).applyMatrix3(N).normalize();
      this.nor.push(V.x, V.y, V.z);
      this.color.push(c.r, c.g, c.b);
      this.surf.push(r, m, e, pat);
    }
    const id = g.index;
    if (id) for (let i = 0; i < id.count; i++) this.idx.push(id.getX(i) + this.n);
    else for (let i = 0; i < p.count; i++) this.idx.push(i + this.n);
    this.n += p.count;
    return this;
  }

  /** Caja con bisel. (x, y, z) es el centro de la base: las cosas se apoyan. */
  box(w: number, h: number, d: number, x: number, y: number, z: number, o: Place = {}) {
    const b = Math.min(o.b ?? 0.035, w / 2.1, h / 2.1, d / 2.1);
    const g = b > 0.004 ? new RoundedBoxGeometry(w, h, d, 1, b) : new BoxGeometry(w, h, d);
    this.add(g, x, y + h / 2, z, o);
    g.dispose();
    this.ground(x, y, z, w, d, o);
    return this;
  }
  cyl(r0: number, r1: number, h: number, x: number, y: number, z: number, o: Place = {}) {
    const g = new CylinderGeometry(r1, r0, h, o.seg ?? 20);
    this.add(g, x, y + h / 2, z, o);
    g.dispose();
    this.ground(x, y, z, Math.max(r0, r1) * 1.8, Math.max(r0, r1) * 1.8, o);
    return this;
  }
  /** Tubo entre dos puntos. */
  bar(a: [number, number, number], b: [number, number, number], r: number, o: Place = {}) {
    const from = new Vector3(...a);
    const to = new Vector3(...b);
    const len = from.distanceTo(to);
    const g = new CylinderGeometry(r, r, len, o.seg ?? 8);
    const q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), to.clone().sub(from).normalize());
    g.applyQuaternion(q);
    const mid = from.add(to).multiplyScalar(0.5);
    this.add(g, mid.x, mid.y, mid.z, { ...o, rx: 0, ry: 0, rz: 0 });
    g.dispose();
    return this;
  }
  ball(r: number, x: number, y: number, z: number, o: Place = {}) {
    const g = new SphereGeometry(r, o.seg ?? 16, Math.max(6, Math.round((o.seg ?? 16) * 0.6)));
    this.add(g, x, y, z, o);
    g.dispose();
    return this;
  }
  ring(R: number, r: number, x: number, y: number, z: number, o: Place = {}) {
    const g = new TorusGeometry(R, r, 10, o.seg ?? 48);
    this.add(g, x, y, z, o);
    g.dispose();
    return this;
  }

  private ground(x: number, y: number, z: number, w: number, d: number, o: Place) {
    if (o.sh === false) return;
    V.set(x, y, z).applyMatrix4(this.stack[this.stack.length - 1]);
    if (o.sh !== true && (V.y > 0.06 || o.rx || o.rz)) return;
    const top = this.stack[this.stack.length - 1].elements;
    const s = Math.hypot(top[0], top[2]);
    this.shadows.push({ x: V.x, z: V.z, w: (w * s) / 2, d: (d * s) / 2, ry: (o.ry ?? 0) + Math.atan2(-top[2], top[0]), soft: Math.min(1.5, 0.35 + Math.min(w, d) * 0.28), a: 0.72 });
  }
  shade(x: number, z: number, w: number, d: number, soft = 0.8, a = 0.7, ry = 0) {
    this.shadows.push({ x, z, w: w / 2, d: d / 2, ry, soft, a });
    return this;
  }

  geometry() {
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(new Float32Array(this.pos), 3));
    g.setAttribute("normal", new BufferAttribute(new Float32Array(this.nor), 3));
    g.setAttribute("color", new BufferAttribute(new Float32Array(this.color), 3));
    g.setAttribute("aSurf", new BufferAttribute(new Float32Array(this.surf), 4));
    g.setIndex(this.n > 65535 ? new BufferAttribute(new Uint32Array(this.idx), 1) : new BufferAttribute(new Uint16Array(this.idx), 1));
    g.computeBoundingSphere();
    return g;
  }
  mesh(mat: Material, shadow = true) {
    const m = new Mesh(this.geometry(), mat);
    m.castShadow = shadow;
    m.receiveShadow = true;
    return m;
  }
  instanced(mat: Material, count: number, shadow = true) {
    const m = new InstancedMesh(this.geometry(), mat, count);
    m.castShadow = shadow;
    m.receiveShadow = true;
    m.frustumCulled = false;
    return m;
  }

  /** Las sombras de contacto de todas las piezas, en una malla de cuadrados que se dibuja sobre el suelo. */
  shadowMesh(mat: Material): Mesh | null {
    if (!this.shadows.length) return null;
    const pos: number[] = [];
    const uv: number[] = [];
    const box: number[] = [];
    const idx: number[] = [];
    this.shadows.forEach((s, k) => {
      const W = s.w + s.soft;
      const D = s.d + s.soft;
      const co = Math.cos(s.ry);
      const si = Math.sin(s.ry);
      for (const [u, v] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ]) {
        const lx = u * W;
        const lz = v * D;
        pos.push(s.x + lx * co + lz * si, 0.012 + (k % 7) * 0.0006, s.z - lx * si + lz * co);
        uv.push(lx, lz);
        box.push(s.w, s.d, s.soft, s.a);
      }
      const o = k * 4;
      idx.push(o, o + 2, o + 1, o, o + 3, o + 2);
    });
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
    g.setAttribute("aLocal", new BufferAttribute(new Float32Array(uv), 2));
    g.setAttribute("aBox", new BufferAttribute(new Float32Array(box), 4));
    g.setIndex(idx);
    const m = new Mesh(g, mat);
    m.renderOrder = 2;
    return m;
  }
}

const im = new Matrix4();
const iq = new Quaternion();
const ie = new Euler();
const ip = new Vector3();
const is = new Vector3();
/** Coloca la instancia i. */
export function put(mesh: InstancedMesh, i: number, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
  im.compose(ip.set(x, y, z), iq.setFromEuler(ie.set(rx, ry, rz)), is.set(sx, sy, sz));
  mesh.setMatrixAt(i, im);
}
