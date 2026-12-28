/** Módulo: el tamaño del diente. */
export const M = 0.17;
/** Un engranaje por trabajo: PropHero, Grupo Lalala, Induforum y Classy. Dientes y sitio; giran encajados de verdad. */
export const TRAIN = [
  { z: 26, x: 0.1, y: 1.02 },
  { z: 36, x: 0, y: 0, from: 0, ang: -2.42 },
  { z: 18, x: 0, y: 0, from: 0, ang: -0.32 },
  { z: 22, x: 0, y: 0, from: 2, ang: -1.52 },
].map((g) => ({ ...g, r: (g.z * M) / 2, w: 0, a: 0 }));
TRAIN.forEach((g) => {
  if (g.from === undefined) {
    g.w = 0.2;
    return;
  }
  const p = TRAIN[g.from];
  g.x = p.x + Math.cos(g.ang!) * (p.r + g.r);
  g.y = p.y + Math.sin(g.ang!) * (p.r + g.r);
  g.w = (-p.w * p.z) / g.z;
  // el diente de uno entra en el hueco del otro
  g.a = g.ang! + Math.PI + ((g.ang! - p.a) * p.z - Math.PI) / g.z;
});
