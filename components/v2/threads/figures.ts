import { GLOBE, MADRID, PARIS, place } from "./globe";
import { LAND, LAND_H, LAND_W } from "./land";
import { clamp01, lerp, type Loom, type P, rng, smooth, TAU, type Thread } from "./loom";

/**
 * Las figuras de los proyectos, hilo a hilo. Lo que está en plata es el trabajo; lo que lleva color, lo que importa. Cada una
 * dibuja lo que dice «La figura» en la ficha del proyecto. Las medidas: unas 9 unidades de ancho por 6 de alto, con el centro en 0.
 */
type Make = (l: Loom) => void;
const rad = Math.PI / 180;

/** Un renglón de palabras. `at` pone cada punto de la hoja en su sitio. */
function words(l: Loom, at: (x: number, y: number) => P, x: number, y: number, long: number, r: () => number, o: Thread = {}) {
  for (let k = x; k < x + long - 0.08; ) {
    const w = Math.min(x + long - k, 0.16 + r() * 0.42);
    l.path([at(k, y), at(k + w, y)], o);
    k += w + 0.12;
  }
}
/** Un cilindro de aros. */
function drum(l: Loom, c: P, r: number, h: number, n: number, o: (k: number) => Thread) {
  for (let k = 0; k < n; k++) l.ring([c[0], c[1] - h / 2 + (h * k) / Math.max(1, n - 1), c[2]], r, o(n > 1 ? k / (n - 1) : 0));
}
/** Un arco de paso, de perfil: dos patas y media vuelta. */
const arch = (l: Loom, x: number, base: number, r: number, leg: number, o: Thread) =>
  l.curve((u) => {
    const a = u * 3 - 1;
    return a < 0 ? [x, base + (a + 1) * leg, -r] : a > 1 ? [x, base + (2 - a) * leg, r] : [x, base + leg + Math.sin(a * Math.PI) * r, -Math.cos(a * Math.PI) * r];
  }, o, 120);

/** Notas sueltas que acaban ordenadas en una página: de cada nota salen seis hilos, y cada hilo es un renglón. */
const report: Make = (l) => {
  const r = rng(12);
  const NOTES = 11;
  const PER = 6;
  const rows = NOTES * PER;
  // a qué renglón va cada hilo: repartidos, para que se crucen por el camino
  const row = (i: number) => (i * 25) % rows;
  const y = (j: number) => 2.75 - j * 0.0835;
  for (const k of [2, 1]) l.frame([2.72 + k * 0.24, 0.14 * k, -k * 0.7], 3.6, 5.95, { light: 0.34 / k });
  l.frame([2.72, 0, 0], 3.6, 5.95, { light: 0.75 });
  for (let n = 0; n < NOTES; n++) {
    const c: P = [-3.1 + (r() - 0.5) * 3.3, -2.45 + (n / (NOTES - 1)) * 4.9, (r() - 0.5) * 3.2];
    const a = (r() - 0.5) * 1.1;
    const put = (x: number, v: number): P => [c[0] + x * Math.cos(a) - v * Math.sin(a), c[1] + x * Math.sin(a) + v * Math.cos(a), c[2]];
    l.path([put(-0.62, -0.4), put(0.62, -0.4), put(0.62, 0.4), put(-0.62, 0.4), put(-0.62, -0.4)], { light: 0.6 });
    for (let k = 0; k < PER; k++) {
      const v = 0.27 - k * 0.108;
      const j = row(n * PER + k);
      const from = put(-0.46, v);
      const to = put(0.46 - (k % 3) * 0.12, v);
      const head = j < 4;
      const end = head ? 2.6 : j % 13 === 12 ? 2.2 + r() * 0.9 : 3.95 + r() * 0.26;
      const at: P = [1.2, y(j), 0];
      const pts: P[] = [from, to];
      for (let q = 1; q <= 40; q++) {
        const u = q / 40;
        const e = u * u * (3 - 2 * u);
        pts.push([lerp(to[0], at[0], u), lerp(to[1], at[1], e) + Math.sin(u * Math.PI) * 0.1 * (k - 2.5) * 0.4, lerp(to[2], 0, e)]);
      }
      pts.push([end, y(j), 0]);
      l.path(pts, { hue: [0, 1], light: head ? 1.35 : 0.62, r: head ? 1.3 : 1, pearls: k % 2 ? 1 : 0, speed: 0.8, size: 0.85, gap: 0.045 });
    }
  }
};

/** Cada columna es un proyecto que se va llenando; el anillo marca cuándo está listo. */
const launch: Make = (l) => {
  l.gain = 1.25;
  [0.42, 0.66, 1, 0.3, 0.84, 1, 0.55].forEach((f, i) => {
    const x = (i - 3) * 1.28;
    drum(l, [x, -0.3, 0], 0.46, 4.4, 28, (k) => (k <= f ? { hue: k, light: 1.05, pearls: k > f - 0.04 ? 2 : 0, speed: 0.5 } : { light: 0.16 }));
    for (const d of [0.62, 0.67, 0.72]) l.ring([x, 2.2, 0], d, f === 1 ? { hue: 1, light: 1.3 } : { light: 0.3 });
  });
};

/** Dos filas de barras que deberían ser iguales. La encendida es la que no cuadra. */
const revenue: Make = (l) => {
  const h = [1.1, 1.5, 1.35, 2, 2.35, 2.1, 2.9, 3.3, 3.9];
  const S = 0.6;
  h.forEach((v, i) => {
    const x = (i - 4) * 0.98;
    for (const [z, odd] of [[-1.1, false], [1.1, i === 6]] as const) {
      const tall = odd ? v * 0.62 : v;
      const n = Math.round(tall / 0.1);
      const o = (k: number): Thread => (odd ? { hue: k, light: 1.15 } : { light: z > 0 ? 0.55 : 0.28 });
      for (let k = 0; k <= n; k++) l.slab([x, -2.35 + (tall * k) / n, z], S, S, { ...o(k / n), light: k === n ? 1.25 : o(k / n).light, pearls: odd && k === n ? 3 : 0 });
      for (const a of [-S / 2, S / 2]) for (const b of [-S / 2, S / 2]) l.path([[x + a, -2.35, z + b], [x + a, -2.35 + tall, z + b]], odd ? { hue: [0, 1], light: 1.2 } : { light: z > 0 ? 0.8 : 0.4 });
      // hasta dónde tenía que llegar
      if (odd) l.slab([x, -2.35 + v, z], S, S, { hue: 1, light: 1, pearls: 2 }).path([[x, -2.35 + tall, z], [x, -2.35 + v, z]], { hue: 1, light: 0.9, pearls: 1 });
    }
  });
  for (const z of [-1.75, -0.45, 0.45, 1.75]) l.path([[-4.8, -2.45, z], [4.8, -2.45, z]], { light: 0.35 });
};

/** Una balanza: a un lado la cifra calculada; al otro, la registrada. */
const scales: Make = (l) => {
  l.gain = 1.25;
  const top = 2.45;
  for (let k = 0; k < 7; k++) l.path([[(k - 3) * 0.045, -2.75, 0], [(k - 3) * 0.045, top + 0.1, 0]], { light: 0.75 });
  for (let k = 0; k < 10; k++) l.ring([0, -2.75 + k * 0.014, 0], 1.45 - k * 0.12, { light: 0.6 });
  for (let k = 0; k < 7; k++) l.curve((u) => [lerp(-3.05, 3.05, u), top - 0.12 + (k - 3) * 0.045 + Math.sin(u * Math.PI) * 0.3, 0], { light: 0.85, pearls: k === 3 ? 3 : 0, speed: 0.6 });
  for (let k = 0; k < 5; k++) l.ring([0, top + 0.2, 0.05], 0.1 + k * 0.045, { plane: "frente", hue: 0.5, light: 1.2 });
  for (const s of [-1, 1]) {
    const x = s * 3.05;
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * TAU;
      l.path([[x, top - 0.1, 0], [x + Math.cos(a) * 1.4, -0.85, Math.sin(a) * 1.4]], { light: 0.34 });
    }
    for (let k = 0; k < 10; k++) l.ring([x, -0.85 - (k / 9) ** 2 * 0.32, 0], 1.4 - k * 0.13, { light: 0.6 });
    drum(l, [x, 0.02, 0], 0.74, 1.6, 21, (k) => ({ hue: s < 0 ? 0.3 * k : 1 - 0.3 * k, light: 1.1, pearls: k === 1 ? 3 : 0 }));
  }
};

/** Bloques a medio completar, en fila hacia un arco. Encendidos, los que llevan demasiado esperando. */
const queue: Make = (l) => {
  const S = 1.42;
  [1, 0.78, 0.6, 0.42, 0.2].forEach((f, i) => {
    const x = 1.75 - i * 1.78;
    const hot = i === 1 || i === 3;
    const o: Thread = hot ? { hue: [0, 1], light: 1.1 } : { light: 0.72 };
    l.box([x, -0.4, 0], S, S, S, o);
    const n = Math.round(f * 20);
    for (let k = 1; k <= n; k++) l.slab([x, -0.4 - S / 2 + (k / 21) * S, 0], S, S, hot ? { hue: k / 20, light: 0.95, pearls: k === n ? 2 : 0 } : { light: k === n ? 0.95 : 0.42 });
  });
  for (const z of [-1.05, -0.95, 0.95, 1.05]) l.path([[-6.4, -1.22, z], [5.2, -1.22, z]], { light: 0.55, pearls: Math.abs(z) > 1 ? 6 : 0, speed: 0.5 });
  for (let k = 0; k < 18; k++) arch(l, 3.55 + k * 0.065, -1.22, 1.35, 1.5, { hue: k / 17, light: k % 17 ? 0.62 : 1.2, pearls: k % 6 === 3 ? 2 : 0 });
};

/** Un año, con una cuenta por día. Encendidos, los que van del fin de la obra a la fecha del cliente. */
const calendar: Make = (l) => {
  const days = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  // la hoja, un poco ondulada; los meses, por filas
  const at = (m: number, d: number): P => {
    const x = -4 + d * 0.267;
    return [x, 2.75 - m * 0.5, 0.85 * Math.sin(x * 0.62 + m * 0.24) + 0.25 * Math.sin(m * 0.7)];
  };
  const [a, b] = [196, 252];
  let from = 0;
  days.forEach((n, m) => {
    const line = (i: number, j: number) => Array.from({ length: j - i + 1 }, (_, k) => at(m, i + k));
    const [i, j] = [Math.max(a - from, 0), Math.min(b - from, n) - 1];
    const hot = i < n && j >= i;
    l.path(line(0, n - 1), { light: 0.4 });
    l.path([at(m, -1.6), at(m, -0.9)], { light: 0.7, r: 1.5 });
    const cold = (p: number, q: number) => q >= p && l.path(line(p, q), { light: 0, pearls: q - p + 1, speed: 0, size: 0.72 });
    if (hot) {
      cold(0, i - 1);
      cold(j + 1, n - 1);
      l.path(line(i, j), { hue: [(from + i - a) / (b - a), (from + j - a) / (b - a)], light: 1.4, r: 1.6, pearls: j - i + 1, speed: 0, size: 1.35 });
    } else cold(0, n - 1);
    from += n;
  });
};

/** Cada línea de una hoja viaja por su hilo hasta su columna. Encendidas, las dos que faltaban en la suma. */
const billing: Make = (l) => {
  l.gain = 1.7;
  const ROWS = 15;
  const PER = 5;
  const y = (i: number, k: number) => 2.68 - i * 0.372 - k * 0.052;
  l.frame([-3.75, 0, 0], 2.5, 5.9, { light: 0.6 });
  for (let i = 0; i < ROWS; i++) {
    const hot = i === 4 || i === 10;
    const col = (i * 3 + 1) % 5;
    const slot = Math.floor(i / 5) * 1.9 + (i % 2) * 0.7;
    for (let k = 0; k < PER; k++) {
      const a: P = [-4.8, y(i, k), 0];
      const z: P = [1.55 + col * 0.82, 2.45 - slot - k * 0.052, 0];
      const pts: P[] = [a];
      for (let q = 0; q <= 40; q++) {
        const u = q / 40;
        const e = u * u * u * (u * (u * 6 - 15) + 10);
        pts.push([lerp(-2.7, z[0], u), lerp(a[1], z[1], e), Math.sin(u * Math.PI) * (col - 2) * 0.55]);
      }
      pts.push([z[0] + 0.62, z[1], 0]);
      l.path(pts, hot ? { hue: [0, 1], light: 1.2, r: 1.5, pearls: k === 2 ? 5 : 0, speed: 0.9, size: 1.1 } : { light: 0.42, pearls: k === 2 ? 1 : 0, speed: 0.8, size: 0.75 });
    }
  }
  for (let c = 0; c < 5; c++) l.frame([1.86 + c * 0.82, 0, 0], 0.72, 5.9, { light: 0.6 });
};

/** Una lupa sobre una tabla larga: dentro quedan tres líneas. */
const brief: Make = (l) => {
  const c: P = [0.65, 0.2, 0.75];
  const R = 1.85;
  const r = rng(8);
  for (let j = 0; j < 40; j++)
    for (let i = 0; i < 6; i++) {
      const y = 3.1 - j * 0.158;
      const x = -4.05 + i * 1.38;
      const w = i ? 0.55 + r() * 0.55 : 1.02;
      if (Math.hypot(x + w / 2 - c[0] + 0.1, y - c[1]) > R + 0.5) l.path([[x, y, 0], [x + w, y, 0]], { light: j ? 0.42 : 1.1, r: j ? 1 : 1.4 });
    }
  for (let k = 0; k < 13; k++) l.ring(c, R + k * 0.034, { plane: "frente", hue: [0, 1], light: k % 12 ? 0.85 : 1.3, r: 1.15, pearls: k === 6 ? 7 : 0, speed: 0.6 });
  for (let k = 0; k < 9; k++) {
    const d = (k - 4) * 0.034;
    const [a, b] = [c[0] + (R + 0.42) * 0.707, c[1] - (R + 0.42) * 0.707];
    l.path([[a + d, b + d, c[2]], [a + 1.2 + d, b - 1.2 + d, c[2]]], { hue: 0, light: 0.95 });
  }
  [1.2, 0.94, 1.12].forEach((w, i) => {
    for (let k = 0; k < 6; k++) words(l, (x, y) => [c[0] + x, c[1] + y, c[2]], -1.2, 0.72 - i * 0.6 - k * 0.042, w * 2, rng(40 + i), { hue: 0.1 + i * 0.4, light: 1.25, r: 1.5 });
  });
};

/** Un embudo de hilos: de aro en aro pasan menos, y mejores. */
const funnel: Make = (l) => {
  const Y = [2.35, 1.2, 0.05, -1.1, -2.25];
  const R = [2.95, 2.2, 1.5, 0.92, 0.42];
  const at = (u: number) => {
    const k = Math.min(3.999, u * 4);
    const i = Math.floor(k);
    return [lerp(R[i], R[i + 1], smooth(0, 1, k - i)), lerp(Y[0], Y[4], u)];
  };
  for (let i = 0; i < 84; i++) {
    const a = (i / 84) * TAU;
    l.curve((u) => {
      const [r, y] = at(u);
      return [Math.cos(a + u * 0.9) * r, y, Math.sin(a + u * 0.9) * r];
    }, { hue: [0, 1], light: 0.3, pearls: i % 7 === 0 ? 1 : 0, speed: 0.55, size: 0.8 });
  }
  [40, 24, 13, 7, 3].forEach((n, i) => {
    for (const d of [-0.045, 0, 0.045]) l.ring([0, Y[i], 0], R[i] + d, { hue: i / 4, light: 1.1, pearls: d ? 0 : n, speed: 0.32, size: 1 + i * 0.14 });
  });
};

/** El mismo objeto en siete instantes: cada marco es un fotograma. */
const frames: Make = (l) => {
  const N = 7;
  const mid = (u: number): P => [lerp(-5.2, 5.2, u), -0.85 + 4 * 1.35 * u * (1 - u), 0];
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1);
    const [x, y] = mid(u);
    for (const s of [1, 1.03]) l.path([[x, -2 * s, -1.75 * s], [x, 2 * s, -1.75 * s], [x, 2 * s, 1.75 * s], [x, -2 * s, 1.75 * s], [x, -2 * s, -1.75 * s]], { light: s > 1 ? 0.35 : 0.75 });
    // un cubo que da media vuelta en el aire; sus caras, de hilos
    const [ca, sa] = [Math.cos(u * Math.PI), Math.sin(u * Math.PI)];
    const [cb, sb] = [Math.cos(0.6), Math.sin(0.6)];
    const turn = (p: P): P => {
      const [a, b] = [p[0] * ca - p[1] * sa, p[0] * sa + p[1] * ca];
      return [x + a * cb - p[2] * sb, y + b, a * sb + p[2] * cb];
    };
    const S = 0.62;
    for (let k = 0; k <= 9; k++) {
      const h = lerp(-S, S, k / 9);
      l.path([[-S, h, -S], [S, h, -S], [S, h, S], [-S, h, S], [-S, h, -S]].map((p) => turn(p as unknown as P)), { hue: u, light: k % 9 ? 0.55 : 1.1 });
    }
    for (const a of [-S, S]) for (const b of [-S, S]) l.path([turn([a, -S, b]), turn([a, S, b])], { hue: u, light: 1.1 });
  }
  l.curve(mid, { hue: [0, 1], light: 1, pearls: 5, speed: 1.1, size: 1.3 });
};

/** La probabilidad de cerrar al alza según el precio y el tiempo que queda. */
const phi = (x: number) => 1 / (1 + Math.exp(-1.702 * x));
const surface: Make = (l) => {
  l.gain = 1.9;
  const W = 5.4;
  const D = 3.3;
  const left = (z: number) => lerp(1, 0.02, clamp01((z + D) / (2 * D)));
  const y = (x: number, z: number) => -1.75 + 3.5 * phi(x / (1.75 * Math.sqrt(left(z))));
  for (let j = 0; j <= 34; j++) {
    const z = lerp(-D, D, j / 34);
    l.curve((u) => [lerp(-W, W, u), y(lerp(-W, W, u), z), z], { hue: [0, 1], light: j % 34 ? 0.5 : 1 }, 160);
  }
  for (let i = 0; i <= 44; i++) {
    const x = lerp(-W, W, i / 44);
    l.curve((u) => [x, y(x, lerp(-D, D, u)), lerp(-D, D, u)], { hue: i / 44, light: 0.26 }, 120);
  }
  const path = (u: number): P => {
    const z = lerp(-D, D, u);
    const x = 0.9 * Math.sin(u * 5.2) + 0.55 * Math.sin(u * 13 + 1) + 0.24 * Math.sin(u * 31) + u * 1.1 - 0.4;
    return [x, y(x, z) + 0.05, z];
  };
  for (const d of [0, 0.03]) l.curve((u) => [path(u)[0], path(u)[1] + d, path(u)[2]], { light: 1.5, r: 1.6, pearls: d ? 0 : 4, speed: 0.9, size: 1.4 }, 240);
};

/** El hard carbon por dentro: láminas de carbono mal apiladas y el sodio que entra entre ellas. */
const carbon: Make = (l) => {
  const S = 0.36;
  const r = rng(17);
  for (let k = 0; k < 5; k++) {
    const a = (r() - 0.5) * 0.7;
    const [ca, sa] = [Math.cos(a), Math.sin(a)];
    const y0 = (k - 2) * 1.2;
    const up = (x: number, z: number) => y0 + 0.17 * Math.sin(x * 0.9 + k * 1.7) + 0.13 * Math.sin(z * 1.4 + x * 0.6 + k);
    const node = (x: number, z: number): P => {
      const [X, Z] = [x * ca - z * sa, x * sa + z * ca];
      return [X, up(X, Z), Z];
    };
    for (let j = -4; j <= 4; j++)
      for (let i = -7; i <= 7; i++) {
        const cx = (i + (j & 1) * 0.5) * S * 1.732;
        const cz = j * S * 1.5;
        if ((cx / 4.4) ** 2 + (cz / 2.4) ** 2 > 1) continue;
        const v = [30, 90, 150, 210].map((q) => [cx + Math.cos(q * rad) * S, cz + Math.sin(q * rad) * S]);
        l.path(v.map(([x, z]) => node(x, z)), { light: 0.6 });
      }
    if (k < 4)
      for (let i = 0; i < 9; i++) {
        const z = (i - 4) * 0.5;
        l.curve((u) => {
          const x = lerp(-4.7, 4.7, u);
          return [x, up(x, z) + 0.6 + 0.1 * Math.sin(x * 2 + i), z];
        }, { hue: [0, 1], light: 0.16, pearls: 3, speed: 0.34, size: 1.55 });
      }
  }
};

/** Cada bolita es una oferta leída, 6.400 en total. Las que mejor encajan suben al centro. */
const shortlist: Make = (l) => {
  l.gain = 1.1;
  const all = Array.from({ length: 6400 }, (_, i): P => {
    const r = 0.0565 * Math.sqrt(i + 0.5);
    const a = i * 2.39996;
    return [Math.cos(a) * r, 1.9 * Math.exp(-((r / 0.95) ** 2)) - 0.7 + 0.1 * Math.sin(r * 3), Math.sin(a) * r];
  });
  l.cloud(all.slice(0, 320), { hue: [0, 1], light: 1.5, r: 2.5 });
  for (const [a, b, light, r] of [[320, 1200, 0.95, 1.9], [1200, 2800, 0.7, 1.6], [2800, 4700, 0.5, 1.4], [4700, 6400, 0.32, 1.25]] as const) l.cloud(all.slice(a, b), { light, r });
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * TAU;
    l.curve((u) => {
      const r = lerp(4.5, 0.25, u);
      const b = a + u * 2.4;
      return [Math.cos(b) * r, 1.9 * Math.exp(-((r / 0.95) ** 2)) - 0.62 + Math.sin(u * Math.PI) * 0.5, Math.sin(b) * r];
    }, { hue: [1, 0], light: 0.5, pearls: 2, speed: 0.8 });
  }
};

/** Un arco por el que solo pasan los cubos completos. */
const gate: Make = (l) => {
  const S = 0.72;
  const cube = (c: P, f: number, skip: number[], o: Thread, fill: (k: number) => Thread) => {
    const v = (i: number): P => [c[0] + (i & 1 ? S : -S), c[1] + (i & 2 ? S : -S), c[2] + (i & 4 ? S : -S)];
    const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
    E.forEach(([a, b], i) => l.path([v(a), v(b)], skip.includes(i) ? { ...o, light: 0.14 } : o));
    for (let k = 1; k <= Math.round(f * 18); k++) l.slab([c[0], c[1] - S + (k / 19) * S * 2, c[2]], S * 2, S * 2, fill(k / 18));
  };
  ([[-5.1, 0.3, [1, 5, 11, 3, 7]], [-3.15, 0.55, [3, 7, 11]], [-1.2, 0.85, [3]]] as const).forEach(([x, f, skip]) => cube([x, -0.5, 0], f, [...skip], { light: 0.9 }, () => ({ light: 0.42 })));
  for (const [x, h] of [[2.75, 0.2], [4.7, 0.9]] as const) cube([x, -0.5, 0], 1, [], { hue: h, light: 1.25 }, (k) => ({ hue: lerp(h, 1 - h, k), light: 0.85 }));
  for (let k = 0; k < 24; k++) arch(l, 0.05 + k * 0.06, -1.24, 1.35, 1.55, { hue: k / 23, light: k % 23 ? 0.6 : 1.3, pearls: k % 8 === 4 ? 2 : 0, speed: 0.7 });
  for (const z of [-1.05, -0.95, 0.95, 1.05]) l.path([[-6.3, -1.24, z], [6, -1.24, z]], { light: 0.55, pearls: Math.abs(z) > 1 ? 6 : 0, speed: 0.6 });
};

/** Dos filas de servidores y el aire frío que pasa entre ellas. */
const cooling: Make = (l) => {
  for (const z of [-1.95, 1.95])
    for (let i = 0; i < 6; i++) {
      const x = (i - 2.5) * 1.42;
      l.box([x, -0.55, z], 1.16, 2.5, 0.95, { light: 0.7 });
      for (let k = 1; k < 14; k++) for (const f of [-1, 1]) l.path([[x - 0.48, -1.8 + k * 0.178, z + f * 0.475], [x + 0.48, -1.8 + k * 0.178, z + f * 0.475]], { light: f * z < 0 ? 0.55 : 0.24 });
    }
  const r = rng(6);
  for (let i = 0; i < 46; i++) {
    const [y, z, q] = [-1.6 + r() * 2.1, (r() - 0.5) * 2, r() * TAU];
    l.curve((u) => {
      const x = lerp(-5.3, 5.3, u);
      return [x, y + u * u * 1.5 + 0.12 * Math.sin(x * 1.5 + q), z * (1 + u * 0.35) + 0.16 * Math.sin(x * 1.1 + q)];
    }, { hue: [0, 1], light: 0.72, pearls: 1, speed: 1 });
  }
  l.slab([0, -1.86, 0], 9.6, 5.6, { light: 0.4 });
};

/** Un montón de correos que entra en un solo sobre. */
const mail: Make = (l) => {
  const [W, H] = [5, 3.1];
  const y0 = -1.45;
  const N = 20;
  l.frame([0, y0, 0], W, H, { hue: [0, 1], light: 1.2 });
  // el cuerpo, en uves; la solapa, abierta por detrás
  for (let k = 0; k <= N; k++) {
    const d = (k / N) * H;
    const low = y0 + H / 2 - d;
    const mid = Math.max(y0 - H / 2, low - 1.55);
    const x = W / 2;
    const reach = (low - mid) / 1.55;
    l.path([[-x, low, 0.02], [-x + (W / 2) * reach, mid, 0.02]], { hue: [0, 0.5], light: k ? 0.62 : 1.3 }).path([[x - (W / 2) * reach, mid, 0.02], [x, low, 0.02]], { hue: [0.5, 1], light: k ? 0.62 : 1.3 });
    const h = k / N;
    l.path([[(-W / 2) * (1 - h), y0 + H / 2 + h * 1.45, -0.5 * h], [(W / 2) * (1 - h), y0 + H / 2 + h * 1.45, -0.5 * h]], { hue: [0, 1], light: 0.36 });
  }
  l.path([[-W / 2, y0 + H / 2, 0], [0, y0 + H / 2 + 1.45, -0.5], [W / 2, y0 + H / 2, 0]], { hue: [0, 1], light: 1 });
  const r = rng(21);
  for (let i = 0; i < 17; i++) {
    const a = lerp(-1.3, 1.3, i / 16);
    const c: P = [Math.sin(a) * (2.8 + r() * 1.3), 1.5 + Math.cos(a) * (1.1 + r() * 0.95), (r() - 0.5) * 3];
    const q = (r() - 0.5) * 1.2;
    const at = (x: number, y: number): P => [c[0] + x * Math.cos(q) - y * Math.sin(q), c[1] + x * Math.sin(q) + y * Math.cos(q), c[2]];
    const [w, h] = [0.42, 0.27];
    l.path([at(-w, -h), at(w, -h), at(w, h), at(-w, h), at(-w, -h)], { light: 0.95 }).path([at(-w, h), at(0, -h * 0.1), at(w, h)], { light: 0.95 });
    for (let k = 0; k < 4; k++) {
      const to: P = [(i - 8) * 0.24 + (k - 1.5) * 0.05, y0 + H / 2 - 0.5, -0.1];
      const s = at(-w + ((k + 0.5) / 4) * w * 2, -h);
      l.curve((u) => [lerp(s[0], to[0], u * u * (3 - 2 * u)), lerp(s[1], to[1], u) + Math.sin(u * Math.PI) * 0.2, lerp(s[2], to[2], u)], { hue: 0.5 + a * 0.38, light: 0.75, pearls: k === 1 ? 1 : 0, speed: 0.8 });
    }
  }
};

/** Una página despiezada: el texto delante, la interfaz en medio y el 3D detrás. */
const layers: Make = (l) => {
  l.gain = 1.2;
  const Z = 2.3;
  for (const z of [-Z, 0, Z]) l.frame([0, 0, z], 5.6, 3.7, { light: z ? 0.6 : 0.75 });
  for (const x of [-2.8, 2.8]) for (const y of [-1.85, 1.85]) l.path([[x, y, -Z], [x, y, Z]], { light: 0.22 });
  const r = rng(9);
  const at = (x: number, y: number): P => [x, y, Z];
  for (const d of [-0.06, 0, 0.06]) {
    words(l, at, -2.4, 1.1 + d, 3.4, rng(3), { light: 1.2, r: 1.2 });
    words(l, at, -2.4, 0.66 + d, 2.6, rng(4), { light: 1.2, r: 1.2 });
  }
  for (let j = 0; j < 5; j++) words(l, at, -2.4, 0.1 - j * 0.24, j === 4 ? 1.2 : 2.3, r, { light: 0.7 });
  l.path([[-2.8, 1.45, 0], [2.8, 1.45, 0]], { light: 0.6 });
  for (const x of [-2.45, -2.2, -1.95]) l.ring([x, 1.65, 0], 0.07, { plane: "frente", light: 0.9 });
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) l.frame([-1.72 + i * 1.72, 0.62 - j * 1.4, 0], 1.5, 1.15, { light: 0.6 });
  l.path([[1.3, 1.65, 0], [2.5, 1.65, 0]], { hue: 0.5, light: 1.2, r: 1.6 });
  for (let k = 0; k < 17; k++) {
    const f = (k + 0.5) / 17;
    const a = (f - 0.5) * Math.PI;
    l.curve((u) => {
      const b = u * TAU;
      const w = 1 + 0.1 * Math.sin(3 * b + k * 0.5);
      return [Math.cos(a) * Math.cos(b) * 1.45 * w, Math.sin(a) * 1.45 + 0.1 * Math.sin(2 * b + k * 0.3), -Z + Math.cos(a) * Math.sin(b) * 0.55];
    }, { hue: f, light: 1.05, pearls: k % 3 ? 0 : 1, speed: 0.6 });
  }
};

/** Una imagen que pasa del ruido a la forma, casilla a casilla. */
const pixels: Make = (l) => {
  l.gain = 1;
  const [nx, ny] = [46, 34];
  const [W, H] = [7.4, 5.4];
  const r = rng(14);
  const gear = (x: number, y: number) => {
    const d = Math.hypot(x, y);
    const a = Math.atan2(y, x);
    const rim = 1.72 + 0.26 * clamp01(0.5 + 3 * Math.cos(a * 10));
    return d < rim && d > 0.62 && !(d > 0.95 && d < 1.32 && Math.cos(a * 5) > -0.35);
  };
  const on: P[] = [];
  const off: P[] = [];
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const x = ((i + 0.5) / nx - 0.5) * W;
      const y = ((j + 0.5) / ny - 0.5) * H;
      const wild = smooth(0.6, -3.2, x) * 1.5;
      (gear(x - 0.35, y) ? on : off).push([x + (r() - 0.5) * wild, y + (r() - 0.5) * wild, (r() - 0.5) * wild * 1.6]);
    }
  on.sort((a, b) => a[0] - b[0]);
  l.cloud(on, { hue: [0, 1], light: 1.25, r: 3.6 }).cloud(off, { light: 0.42, r: 1.7 });
  l.frame([0, 0, 0], W + 0.35, H + 0.35, { light: 0.6 });
  for (const d of [-0.03, 0.03]) l.path([[-0.75 + d, -H / 2 - 0.3, 0.1], [-0.75 + d, H / 2 + 0.3, 0.1]], { light: 1.3, pearls: d > 0 ? 3 : 0, speed: 0.9 });
};

/** La maqueta de la oficina: una mesa por proyecto. */
const office: Make = (l) => {
  const y0 = -1.4;
  for (let i = 0; i <= 20; i++) l.path([[-5 + i / 2, y0, -3], [-5 + i / 2, y0, 3]], { light: i % 20 ? 0.2 : 0.8 });
  for (let j = 0; j <= 12; j++) l.path([[-5, y0, -3 + j / 2], [5, y0, -3 + j / 2]], { light: j % 12 ? 0.2 : 0.8 });
  // dos paredes de cristal, al fondo
  for (let k = 1; k <= 14; k++) l.path([[-5, y0 + k * 0.13, -3], [5, y0 + k * 0.13, -3], [5, y0 + k * 0.13, 3]], { light: k === 14 ? 0.9 : 0.2 });
  let n = 0;
  for (const z of [-1.5, 1.45])
    for (const x of [-3.5, -1.2, 1.1, 3.4]) {
      const h = y0 + 0.78;
      const hue = n / 7;
      l.slab([x, h, z], 1.75, 0.9, { light: 1.2 }).slab([x, h - 0.05, z], 1.75, 0.9, { light: 0.6 });
      for (let k = 1; k < 9; k++) l.path([[x - 0.87, h, z - 0.45 + k * 0.1], [x + 0.87, h, z - 0.45 + k * 0.1]], { light: 0.42 });
      for (const a of [-0.82, 0.82]) for (const b of [-0.4, 0.4]) l.path([[x + a, y0, z + b], [x + a, h, z + b]], { light: 0.7 });
      // la pantalla, con el trabajo de su agente
      l.frame([x, h + 0.5, z - 0.26], 1.1, 0.72, { hue, light: 1.35 });
      for (let k = 0; k < 9; k++) l.path([[x - 0.46, h + 0.78 - k * 0.068, z - 0.26], [x - 0.46 + [0.9, 0.5, 0.74, 0.34, 0.62][(k * 2 + n) % 5], h + 0.78 - k * 0.068, z - 0.26]], { hue, light: 0.95, pearls: (k + n) % 5 === 0 ? 1 : 0, speed: 0.4, size: 0.7 });
      for (let k = 0; k < 4; k++) l.ring([x + 0.1, y0 + 0.48, z + 0.82], 0.26 - k * 0.055, { light: 0.75 });
      l.path([[x + 0.1, y0, z + 0.82], [x + 0.1, y0 + 0.48, z + 0.82]], { light: 0.6 });
      n++;
    }
};

/** Una red convolucional: la imagen entra por un lado y sale una sola respuesta. */
const network: Make = (l) => {
  const plane = (x: number, s: number, z0: number, n: number, o: Thread) => {
    l.path([[x, -s, z0 - s], [x, s, z0 - s], [x, s, z0 + s], [x, -s, z0 + s], [x, -s, z0 - s]], o);
    for (let k = 1; k < n; k++) l.path([[x, lerp(-s, s, k / n), z0 - s], [x, lerp(-s, s, k / n), z0 + s]], { ...o, light: (o.light ?? 0.6) * 0.5 });
  };
  // la imagen: un siete escrito a mano
  const seven = (y: number, z: number) => (y > 0.95 && y < 1.4 && Math.abs(z) < 1.15) || (y <= 1.05 && y > -1.6 && Math.abs(z + 1.05 - lerp(-0.45, 0.95, (y + 1.6) / 2.7)) < 0.24);
  const on: P[] = [];
  const off: P[] = [];
  for (let j = 0; j < 26; j++) for (let i = 0; i < 26; i++) {
    const [y, z] = [lerp(-2.1, 2.1, j / 25), lerp(-2.1, 2.1, i / 25)];
    (seven(y, z) ? on : off).push([-4.9, y, z]);
  }
  l.cloud(on, { light: 1.4, r: 3 }).cloud(off, { light: 0.4, r: 1.6 });
  const L: [number, number, number][] = [[-2.7, 1.65, 3], [-0.7, 1.15, 5], [1.2, 0.7, 7]];
  L.forEach(([x, s, n], k) => {
    for (let i = 0; i < n; i++) plane(x + i * 0.17, s, 0, 16, { hue: k * 0.3, light: i ? 0.42 : 1.05 });
  });
  const steps: [number, number][] = [[-4.9, 2.1], ...L.map(([x, s]) => [x, s] as [number, number])];
  for (let k = 0; k < 3; k++) for (const a of [-1, 1]) for (const b of [-1, 1]) l.path([[steps[k][0], steps[k][1] * a, steps[k][1] * b], [steps[k + 1][0], steps[k + 1][1] * a, steps[k + 1][1] * b]], { light: 0.4, pearls: 1, speed: 1 });
  const col = Array.from({ length: 22 }, (_, i): P => [3.4, lerp(-2, 2, i / 21), 0]);
  l.cloud(col, { hue: 0.85, light: 1.3, r: 3.6 });
  col.forEach((p, i) => {
    l.wire([2.4, lerp(-0.7, 0.7, i / 21), 0], p, { hue: [0.6, 0.85], light: 0.42 });
    l.wire(p, [5.1, 0, 0], { hue: [0.85, 1], light: 0.6, pearls: i % 3 ? 0 : 1, speed: 0.9 });
  });
  for (const r of [0.1, 0.18, 0.26]) l.ring([5.15, 0, 0], r, { plane: "frente", hue: 1, light: 1.4 });
};

/** El ciclo de pagos antes y después: la segunda columna mide un 20 % de la primera. */
export const PAYOUT = { x: 1.75, r: 1.18, h: 4.9, base: -2.5 };
const payout: Make = (l) => {
  const { x, r, h, base } = PAYOUT;
  const n = 40;
  for (let k = 0; k <= n; k++) {
    const y = base + (h * k) / n;
    l.ring([-x, y, 0], r, { light: k === n ? 1.1 : 0.62, pearls: k % 8 ? 0 : 2, speed: 0.7 });
    l.ring([x, y, 0], r, k <= n * 0.2 ? { hue: k / (n * 0.2), light: 1.25, pearls: k % 4 ? 0 : 3, speed: 0.7 } : { light: k === n ? 0.3 : 0.075 });
  }
  l.ring([0, base - 0.1, 0], 3.6, { light: 0.3, squash: 0.5 });
};

/** La probabilidad de cada resultado según su mejor cuota. Lo que falta para cerrar el anillo es la ganancia, aquí exagerada. */
const odds: Make = (l) => {
  let at = 0.25;
  [0.42, 0.28, 0.2].forEach((p, i) => {
    for (let k = 0; k < 24; k++) l.ring([0, 0, 0], 2.15 + k * 0.0405, { plane: "frente", from: at + 0.006, to: at + p - 0.006, hue: i / 2, light: k % 23 ? 0.95 : 1.4, pearls: k % 6 === 2 ? 1 : 0, speed: 0.55 });
    at += p;
  });
  // el hueco: radios sueltos, encendidos
  for (let k = 0; k <= 12; k++) {
    const a = (at + 0.01 + (k / 12) * 0.08) * TAU;
    l.path([[Math.cos(a) * 2.15, Math.sin(a) * 2.15, 0], [Math.cos(a) * 3.08, Math.sin(a) * 3.08, 0]], { light: k % 12 ? 0.7 : 1.3, pearls: k % 3 ? 0 : 1, speed: 0.6, size: 0.9 });
  }
  for (const [r, z, light] of [[1.75, 0, 0.4], [3.45, 0, 0.35], [2.6, -0.7, 0.24], [2.6, 0.7, 0.24]]) l.ring([0, 0, z], r, { plane: "frente", light });
};

/** La misma pieza en sus cuatro fases, del cilindro en bruto a la pieza acabada. */
const part: Make = (l) => {
  const profile: [number, number][][] = [
    [[-0.95, 1.6], [0.95, 1.6]],
    [[-0.95, 1.6], [-0.45, 1.6], [-0.45, 0.8], [0.95, 0.8]],
    [[-0.95, 1.6], [-0.45, 1.6], [-0.45, 0.8], [0.95, 0.8]],
    [[-0.95, 1.5], [-0.86, 1.6], [-0.54, 1.6], [-0.45, 1.5], [-0.45, 0.88], [-0.36, 0.79], [0.85, 0.79], [0.95, 0.68]],
  ];
  profile.forEach((p, i) => {
    const x0 = (i - 1.5) * 2.9;
    const o: Thread = i === 3 ? { hue: [0, 1], light: 0.95 } : { light: 0.6 };
    for (let k = 0; k < 54; k++) {
      const a = (k / 54) * TAU;
      l.path(p.map(([x, r]): P => [x0 + x, Math.sin(a) * r, Math.cos(a) * r]), { ...o, light: i === 3 ? 0.62 : 0.36 });
    }
    p.forEach(([x, r]) => l.ring([x0 + x, 0, 0], r, { plane: "perfil", ...o, light: i === 3 ? 1.3 : 0.95, pearls: i === 3 ? 1 : 0 }));
    const face = x0 - 0.95;
    if (i > 1) {
      for (const r of [0.4, 0.44]) l.ring([face, 0, 0], r, { plane: "perfil", ...o, light: 1.1 });
      for (let k = 0; k < 6; k++) l.ring([face, Math.sin((k / 6) * TAU) * 1.16, Math.cos((k / 6) * TAU) * 1.16], 0.18, { plane: "perfil", ...o, light: 1.1 });
    } else for (const r of [0.4, 0.8, 1.2]) l.ring([face, 0, 0], r, { plane: "perfil", light: 0.34 });
  });
  l.path([[-5.6, 0, 0], [5.6, 0, 0]], { light: 0.35, pearls: 4, speed: 0.8 });
};

/** El mundo, con una luz en Madrid y un hilo a París, a donde va de intercambio. */
const globe: Make = (l) => {
  l.gain = 1;
  const raw = atob(LAND);
  const dry = (lat: number, lon: number) => {
    const k = Math.min(LAND_H - 1, Math.floor(((90 - lat) / 180) * LAND_H)) * LAND_W + Math.min(LAND_W - 1, Math.floor(((lon + 180) / 360) * LAND_W));
    return (raw.charCodeAt(k >> 3) >> (k & 7)) & 1;
  };
  const N = 21000;
  const land: P[] = [];
  for (let i = 0; i < N; i++) {
    const y = 1 - ((i + 0.5) / N) * 2;
    const [lat, lon] = [Math.asin(y) / rad, ((((i * 2.39996323) / rad) % 360) + 360) % 360 - 180];
    if (dry(lat, lon)) land.push(place([lat, lon]));
  }
  l.cloud(land, { light: 1.05, r: 1.25 });
  for (let k = -5; k <= 5; k++) l.curve((u) => place([k * 15, u * 360 - 180], GLOBE - 0.02), { light: k ? 0.13 : 0.22, gap: 0.07 }, 120);
  for (let k = 0; k < 12; k++) l.curve((u) => place([u * 360, k * 15], GLOBE - 0.02), { light: 0.11, gap: 0.07 }, 120);
  for (const s of [0.6, 1.6, 2.7, 3.9]) l.curve((u) => place([MADRID[0] + Math.sin(u * TAU) * s, MADRID[1] + (Math.cos(u * TAU) * s) / Math.cos(MADRID[0] * rad)], GLOBE + 0.03), { hue: 0, light: 1.5 - s * 0.28, pearls: s > 2 ? 2 : 0, speed: 0.12, size: 0.7 }, 60);
  for (const d of [0, 0.03]) l.curve((u) => place([lerp(MADRID[0], PARIS[0], u), lerp(MADRID[1], PARIS[1], u)], GLOBE + 0.04 + d + Math.sin(u * Math.PI) * 0.34), { hue: [0, 1], light: 1.4, r: 1.2, gap: 0.03, pearls: d ? 0 : 2, speed: 0.22 }, 60);
  for (const s of [0.5, 1.1]) l.curve((u) => place([PARIS[0] + Math.sin(u * TAU) * s, PARIS[1] + (Math.cos(u * TAU) * s) / Math.cos(PARIS[0] * rad)], GLOBE + 0.03), { hue: 1, light: 1.3 }, 40);
};

export const FIGURES = {
  "weekly-report": report, "launch-readiness": launch, "revenue-dashboard": revenue, "contract-revenue": scales, "renovation-queue": queue, "client-timeline": calendar,
  "billing-sheet": billing, "leadership-brief": brief, "partner-pipeline": funnel, motionforge: frames, "quant-vol-stack": surface, oleacarb: carbon, "job-hunt-copilot": shortlist,
  "handover-demo": gate, "cooling-agent": cooling, "mail-autopilot": mail, portfolio: layers, "github-profile": pixels, "office-3d": office, "cs50-ai": network,
  "payout-system": payout, "odds-arbitrage": odds, "machined-part": part, contacto: globe,
} satisfies Record<string, Make>;
