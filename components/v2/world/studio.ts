import { Color, Vector3 } from "three";

/**
 * El plató que reflejan las piezas de acero: un fondo azul muy oscuro y seis pantallas de luz. No se dibuja ni se guarda en
 * ninguna textura: cada píxel calcula lo que refleja. three lo haría fotografiando el plató y desenfocándolo por niveles, y
 * prepararlo paraba la página al arrancar.
 *
 * color, intensidad, posición de la pantalla (mira al centro), ancho y alto
 */
const PANELS: [number, number, [number, number, number], number, number][] = [
  [0xffffff, 7, [-20, 20, 16], 22, 13],
  [0xf2f7ff, 6, [6, 30, -4], 34, 4],
  [0xd4e6ff, 5.5, [30, 3, -10], 4, 26],
  [0xdce9ff, 1.7, [24, -4, 24], 12, 3],
  // pantalla ancha de frente: la que se ve en las caras planas
  [0xe8f0fa, 0.85, [6, 12, 40], 60, 22],
  [0x9fb8d8, 0.8, [-26, -10, 14], 14, 8],
];
const BACK = new Color(0x0c1624);

const f = (n: number) => n.toFixed(5);
const v3 = (v: { x: number; y: number; z: number }) => `vec3(${f(v.x)}, ${f(v.y)}, ${f(v.z)})`;
/** De ángulo a la proyección en la que el lóbulo de GGX es exacto: 2 · tan(θ / 2). */
const flat = (half: number) => f(2 * Math.tan(Math.atan(half) / 2));

const lines = PANELS.map(([hex, k, at, w, h]) => {
  const p = new Vector3(...at);
  const far = p.length();
  const n = p.normalize();
  const r = new Vector3(0, 1, 0).cross(n).normalize();
  const u = n.clone().cross(r);
  const c = new Color(hex).multiplyScalar(k).sub(BACK);
  return `e += vec3(${f(c.r)}, ${f(c.g)}, ${f(c.b)}) * panel(d, ${v3(n)}, ${v3(r)}, ${v3(u)}, vec2(${flat(w / 2 / far)}, ${flat(h / 2 / far)}), s);`;
});

/**
 * `studio(d, rough)`: la luz que llega de la dirección d, ya desenfocada para esa rugosidad. El ancho (s) y la ganancia (g)
 * están ajustados contra la integral de GGX con 3.000 muestras: error medio de 0,02 a 0,03 sobre pantallas de hasta 7.
 */
export const STUDIO = /* glsl */ `
float panel(vec3 d, vec3 n, vec3 r, vec3 u, vec2 h, float s){
  vec2 p = 2. * vec2(dot(d, r), dot(d, u)) / (1.0001 + dot(d, n));
  vec2 a = (p + h) / s, b = (p - h) / s; vec2 k = .5 * (a / sqrt(1. + a * a) - b / sqrt(1. + b * b));
  return k.x * k.y;
}
vec3 studio(vec3 d, float rough){
  float s = max(rough * rough * (2. - .5 * rough * (1. + rough * .5)), .002); vec3 e = vec3(0.);
  ${lines.join("\n  ")}
  return ${v3({ x: BACK.r, y: BACK.g, z: BACK.b })} + e * (1. + 1.15 * pow(rough, 2.5));
}`;
