/** La cuenta del detector de arbitraje, aparte de su pieza para poder comprobarla (scripts/v2/check.mjs). */

/** Lo que paga cada plataforma por cada resultado, por cada euro puesto. */
export type Quote = readonly number[];

export interface Leg {
  /** qué plataforma paga más por este resultado, y cuánto */
  at: number;
  odds: number;
  /** la probabilidad que hay detrás de esa cuota */
  p: number;
  /** cuánto poner y cuánto se cobra si sale */
  stake: number;
  back: number;
}

const cents = (x: number) => Math.round(x * 100) / 100;

/** Se queda con la mejor cuota de cada resultado y reparte el dinero para cobrar lo mismo en todos. */
export function split(quotes: readonly Quote[], money: number): { legs: Leg[]; sum: number; gain: number } {
  const best = quotes[0].map((_, i) => {
    const odds = Math.max(...quotes.map((q) => q[i]));
    return { odds, at: quotes.findIndex((q) => q[i] === odds), p: 1 / odds };
  });
  const sum = best.reduce((a, b) => a + b.p, 0);
  const legs = best.map((b) => {
    const stake = cents((money * b.p) / sum);
    return { ...b, stake, back: cents(stake * b.odds) };
  });
  return { legs, sum, gain: 1 / sum - 1 };
}

/** Lo que se queda cada plataforma: por eso las cuotas casi siempre suman más del 100 %. */
const CUT = [0.05, 0.058, 0.054];
const START = [0.42, -0.32, -0.1];

/**
 * Lecturas inventadas, siempre las mismas. La probabilidad de cada resultado se mueve y en cada lectura una sola plataforma
 * pone al día sus cuotas. Las otras dos llegan tarde, y de ahí salen los huecos.
 */
export function readings(n: number, seed = 1983): Quote[][] {
  const r = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  let z = START;
  const quote = (k: number) => {
    const e = z.map(Math.exp);
    const all = e.reduce((a, b) => a + b, 0);
    return e.map((x) => cents(1 / ((x / all) * (1 + CUT[k]))));
  };
  let now: Quote[] = CUT.map((_, k) => quote(k));
  const out = [now];
  while (out.length < n) {
    z = z.map((x) => x + (r() + r() - 1) * 0.1).map((x, i) => x * 0.97 + START[i] * 0.03);
    const k = Math.floor(r() * CUT.length);
    now = now.map((q, i) => (i === k ? quote(k) : q));
    out.push(now);
  }
  return out;
}
