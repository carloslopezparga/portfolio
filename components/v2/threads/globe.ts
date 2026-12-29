import type { P } from "./loom";

/** El globo: su radio y cómo está girado para que Madrid mire a la cámara. Aparte, porque el servidor coloca con esto el rótulo. */
export const GLOBE = 2.75;
export const MADRID = [40.42, -3.7] as const;
export const PARIS = [48.84, 2.59] as const;
const RAD = Math.PI / 180;
const SPIN = 0.12;
const TILT = 0.42;

/** De latitud y longitud a un punto de la figura. */
export function place([lat, lon]: readonly [number, number], r = GLOBE): P {
  const [a, o] = [lat * RAD, (lon + 4) * RAD - SPIN];
  const [x, y, z] = [Math.cos(a) * Math.sin(o) * r, Math.sin(a) * r, Math.cos(a) * Math.cos(o) * r];
  const [c, s] = [Math.cos(TILT), Math.sin(TILT)];
  return [x, y * c - z * s, y * s + z * c];
}
