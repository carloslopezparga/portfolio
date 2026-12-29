/** Desde dónde se mira una figura. Sin nada de la gráfica: también lo usa el servidor, para colocar los rótulos. */
export interface Shot {
  /** centro y tamaño de lo que tiene que caber */
  c: readonly [number, number, number];
  w: number;
  h: number;
  yaw: number;
  pitch: number;
  /** desplazamiento del encuadre, en fracciones del lienzo */
  sx?: number;
  sy?: number;
}


const FOV = 0.384;

/** Las dos matrices de un encuadre. Aparte, porque también las usa quien coloca los rótulos sin dibujar nada. */
export function lens(f: Shot, aspect: number): { view: number[]; proj: number[]; d: number } {
  const F = 1 / Math.tan(FOV / 2);
  const d = (Math.max(f.w / aspect, f.h) * F) / 2;
  const near = 0.5;
  const far = d + 60;
  const proj = [F / aspect, 0, 0, 0, 0, F, 0, 0, -2 * (f.sx ?? 0), 2 * (f.sy ?? 0), (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0];
  const [sy, cy, sp, cp] = [Math.sin(f.yaw), Math.cos(f.yaw), Math.sin(f.pitch), Math.cos(f.pitch)];
  const z = [sy * cp, sp, cy * cp];
  const x = [cy, 0, -sy];
  const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
  const e = f.c.map((v, i) => v + z[i] * d);
  const dot = (a: number[]) => -(a[0] * e[0] + a[1] * e[1] + a[2] * e[2]);
  return { d, proj, view: [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, dot(x), dot(y), dot(z), 1] };
}

/** En qué punto del lienzo (de 0 a 1) cae un punto de la figura. */
export function onScreen(p: readonly [number, number, number], f: Shot, aspect: number): [number, number] {
  const { view: V, proj: Q } = lens(f, aspect);
  const v = [0, 1, 2].map((i) => V[i] * p[0] + V[4 + i] * p[1] + V[8 + i] * p[2] + V[12 + i]);
  const w = -v[2];
  return [((Q[0] * v[0] + Q[8] * v[2]) / w) * 0.5 + 0.5, 0.5 - ((Q[5] * v[1] + Q[9] * v[2]) / w) * 0.5];
}
