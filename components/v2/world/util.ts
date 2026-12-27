import { Color } from "three";

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const fract = (v: number) => v - Math.floor(v);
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

/**
 * La paleta entera del 3D: azul noche, acero y un solo acento (el cian de la versión anterior, más apagado).
 * El acento es siempre «señal»: lo que se detecta, lo que circula, lo que importa en esa sección. No decora.
 */
export const HEX = {
  steel: "#c2ccd8",
  steelDark: "#5d6b7e",
  graphite: "#1f2937",
  signal: "#69bfe8",
} as const;

const cache = new Map<string, Color>();
export function col(hex: string): Color {
  let c = cache.get(hex);
  if (!c) cache.set(hex, (c = new Color(hex)));
  return c;
}
