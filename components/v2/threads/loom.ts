/**
 * El telar: con esto se dibuja la figura de un proyecto. Una figura es una lista de hilos; cada hilo es un camino en el
 * espacio, y el telar lo convierte en bolitas finas a la misma distancia unas de otras. Algunas cuentas, más gordas, corren por
 * él. Las figuras están en figures.ts; quien las dibuja, en gl.ts.
 */
export type P = readonly [number, number, number];

export interface Thread {
  /** en qué punto del degradado de la etapa va, de 0 a 1 (dos números: el principio y el final). Sin él, plata */
  hue?: number | readonly [number, number];
  /** cuánta luz lleva, frente a los demás hilos de su figura, de 0 a 1,5 */
  light?: number;
  /** grosor de las bolitas, sobre el normal */
  r?: number;
  /** distancia entre bolitas */
  gap?: number;
  /** cuentas que corren por el hilo, su grosor y su velocidad (unidades por segundo; 0, quietas) */
  pearls?: number;
  size?: number;
  speed?: number;
  /** avanza con la cinta (la figura tiene que tener `belt`) */
  belt?: boolean;
  /** los hilos se dibujan en este orden al entrar, de 0 a 1 */
  order?: number;
}

export const TAU = Math.PI * 2;
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** Azar repetible: la misma figura en cada visita y en cada imagen. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Ancho de la textura donde viaja la figura a la gráfica. */
export const WIDE = 1024;

export class Loom {
  private made: { pts: number[]; o: Thread; loose?: boolean }[] = [];
  /** la luz de toda la figura: multiplica la de cada hilo, que nunca pasa de 1,5 para que el color no se queme */
  gain = 1.45;
  /** distancia entre bolitas si el hilo no dice otra */
  constructor(private gap = 0.05) {}

  /** Un hilo que pasa por esos puntos, en línea recta de uno a otro. */
  path(p: readonly P[], o: Thread = {}) {
    const step = o.gap ?? this.gap;
    let total = 0;
    for (let i = 1; i < p.length; i++) total += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1], p[i][2] - p[i - 1][2]);
    const n = Math.max(1, Math.round(total / step));
    const pts: number[] = [];
    let seg = 1;
    let done = 0;
    let len = p.length > 1 ? Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1], p[1][2] - p[0][2]) : 0;
    for (let i = 0; i <= n; i++) {
      const at = (i / n) * total;
      while (seg < p.length - 1 && at > done + len) {
        done += len;
        seg++;
        len = Math.hypot(p[seg][0] - p[seg - 1][0], p[seg][1] - p[seg - 1][1], p[seg][2] - p[seg - 1][2]);
      }
      const k = len ? clamp01((at - done) / len) : 0;
      const a = p[seg - 1];
      const b = p[Math.min(seg, p.length - 1)];
      pts.push(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k));
    }
    this.made.push({ pts, o });
    return this;
  }

  /** Un hilo que sigue una fórmula; u va de 0 a 1. */
  curve(f: (u: number) => P, o: Thread = {}, detail = 96) {
    return this.path(Array.from({ length: detail + 1 }, (_, i) => f(i / detail)), o);
  }

  /** De un punto a otro con una curva suave: sale y llega en horizontal. */
  wire(a: P, b: P, o: Thread = {}, bend = 0.5) {
    const c = lerp(a[0], b[0], bend);
    return this.curve((u) => {
      const v = 1 - u;
      const w = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u];
      return [w[0] * a[0] + (w[1] + w[2]) * c + w[3] * b[0], (w[0] + w[1]) * a[1] + (w[2] + w[3]) * b[1], (w[0] + w[1]) * a[2] + (w[2] + w[3]) * b[2]];
    }, o, 64);
  }

  /** Un aro (o un arco) en el plano horizontal, de frente o de perfil. */
  ring(c: P, r: number, o: Thread & { plane?: "suelo" | "frente" | "perfil"; from?: number; to?: number; squash?: number } = {}) {
    const { plane = "suelo", from = 0, to = 1, squash = 1 } = o;
    return this.curve((u) => {
      const a = lerp(from, to, u) * TAU;
      const [x, y] = [Math.cos(a) * r, Math.sin(a) * r * squash];
      return plane === "suelo" ? [c[0] + x, c[1], c[2] + y] : plane === "frente" ? [c[0] + x, c[1] + y, c[2]] : [c[0], c[1] + y, c[2] + x];
    }, o, Math.max(24, Math.round(Math.abs(to - from) * r * 40)));
  }

  /** Un rectángulo de frente, con su centro y su tamaño. */
  frame(c: P, w: number, h: number, o: Thread = {}) {
    const [x, y, z] = c;
    return this.path([[x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z], [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z], [x - w / 2, y - h / 2, z]], o);
  }

  /** Un cuadrado tumbado. */
  slab(c: P, w: number, d: number, o: Thread = {}) {
    const [x, y, z] = c;
    return this.path([[x - w / 2, y, z - d / 2], [x + w / 2, y, z - d / 2], [x + w / 2, y, z + d / 2], [x - w / 2, y, z + d / 2], [x - w / 2, y, z - d / 2]], o);
  }

  /** Las aristas de una caja. */
  box(c: P, w: number, h: number, d: number, o: Thread = {}) {
    const [x, y, z] = c;
    this.slab([x, y - h / 2, z], w, d, o).slab([x, y + h / 2, z], w, d, o);
    for (const i of [-1, 1]) for (const k of [-1, 1]) this.path([[x + (i * w) / 2, y - h / 2, z + (k * d) / 2], [x + (i * w) / 2, y + h / 2, z + (k * d) / 2]], o);
    return this;
  }

  /** Bolitas sueltas, cada una en su sitio: no hacen hilo ni se mueven. Con dos colores, van del primero al último. */
  cloud(p: readonly P[], o: Thread = {}) {
    this.made.push({ pts: p.flat() as number[], o, loose: true });
    return this;
  }

  /**
   * Lo que se le da a la gráfica: por hilo, dos casillas (dónde empieza, cuántas bolitas, color y luz, grosor, si va en la
   * cinta o suelto, y su turno); por cuenta, una (hilo, sitio, velocidad y grosor), y por bolita, una (sitio e hilo).
   */
  weave(): { data: Float32Array; high: number; threads: number; pearls: number; beads: number } {
    const threads = this.made.length;
    const pearls = this.made.reduce((n, t) => n + (t.o.pearls ?? 0), 0);
    const beads = this.made.reduce((n, t) => n + t.pts.length / 3, 0);
    const high = Math.ceil((threads * 2 + pearls + beads) / WIDE);
    const data = new Float32Array(high * WIDE * 4);
    const r = rng(29);
    let q = threads * 2;
    let k = 0;
    this.made.forEach(({ pts, o, loose }, i) => {
      const n = pts.length / 3;
      const [h0, h1] = typeof o.hue === "number" ? [o.hue, o.hue] : (o.hue ?? [-1, -1]);
      data.set([k, n, h0, h1, Math.min(1.5, (o.light ?? 0.6) * this.gain), o.r ?? 1, loose ? 2 : o.belt ? 1 : 0, o.order ?? 0], i * 8);
      const long = Math.max(1, n - 1) * (o.gap ?? this.gap);
      for (let j = 0; j < (o.pearls ?? 0); j++) data.set([i, o.speed === 0 ? (o.pearls! > 1 ? (j / (o.pearls! - 1)) * 0.99999 : 0.5) : (j + r() * 0.6) / o.pearls!, (o.speed ?? 0.5) / long, o.size ?? 1], q++ * 4);
      const at = (threads * 2 + pearls + k) * 4;
      for (let j = 0; j < n; j++) data.set([pts[j * 3], pts[j * 3 + 1], pts[j * 3 + 2], i], at + j * 4);
      k += n;
    });
    return { data, high, threads, pearls, beads };
  }
}
