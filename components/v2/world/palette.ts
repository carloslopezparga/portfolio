import { Color } from "three";

/**
 * La paleta del mundo 3D. Los dos acentos son los de la identidad (perfil de GitHub y MotionForge):
 * naranja = trabajo en marcha, cian = dato o señal. Lo demás es noche y lámparas.
 */
export const HEX = {
  orange: "#ff6a2b",
  cyan: "#3fd0e0",
  lamp: "#ffb26b",
  paper: "#efe6d6",
  steel: "#8a97ab",
  steelDark: "#2a3446",
  slate: "#3b4a66",
  navy: "#121c36",
  brick: "#8a4f3c",
  brickDark: "#5d352c",
  concrete: "#7d8798",
  rubber: "#12161f",
  wood: "#8a623f",
  green: "#4fae74",
  prophero: "#2f62ff",
  lalala: "#ff9f0a",
  classy: "#b3333a",
} as const;

const cache = new Map<string, Color>();
/** Color lineal a partir de un hex (con caché: los módulos de escena piden los mismos miles de veces). */
export function col(hex: string): Color {
  let c = cache.get(hex);
  if (!c) cache.set(hex, (c = new Color(hex)));
  return c;
}

/** Momentos del turno: de la noche cerrada (0) al amanecer (1). */
export const SKY = {
  zenith: ["#02040c", "#12385e"],
  mid: ["#07112a", "#6d9db8"],
  horizon: ["#1f4468", "#ff9c54"],
  haze: ["#1a3a59", "#c4825c"],
  key: ["#9fc0ff", "#ffb37a"],
  fog: ["#081428", "#3f5a70"],
} as const;

/** Azar con semilla: la misma maqueta en cada visita y en cada render. */
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
