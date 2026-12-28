/** Lo justo de estadística para las demos: la t de Student y la normal, sin librerías. */

/** log Γ(z), Lanczos */
function lg(z: number) {
  const g = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
  let x = 1.000000000190015;
  g.forEach((c, i) => (x += c / (z + i + 1)));
  const t = z + 5.5;
  return (z + 0.5) * Math.log(t) - t + Math.log((2.5066282746310005 * x) / z);
}

/** Beta incompleta regularizada, por fracción continua. */
function ibeta(x: number, a: number, b: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  if (x > (a + 1) / (a + b + 2)) return 1 - ibeta(1 - x, b, a);
  const front = Math.exp(lg(a + b) - lg(a) - lg(b) + a * Math.log(x) + b * Math.log(1 - x)) / a;
  let c = 1;
  let d = 1 / Math.max(1e-300, 1 - ((a + b) * x) / (a + 1));
  let h = d;
  for (let m = 1; m < 200; m++) {
    const e = (m * (b - m) * x) / ((a + 2 * m - 1) * (a + 2 * m));
    d = 1 / (1 + e * d);
    c = 1 + e / c;
    h *= d * c;
    const o = (-(a + m) * (a + b + m) * x) / ((a + 2 * m) * (a + 2 * m + 1));
    d = 1 / (1 + o * d);
    c = 1 + o / c;
    const k = d * c;
    h *= k;
    if (Math.abs(k - 1) < 1e-12) break;
  }
  return front * h;
}

/** P(T > x) y densidad de una t de Student con `nu` grados de libertad */
export const tsf = (x: number, nu: number) => {
  const p = 0.5 * ibeta(nu / (nu + x * x), nu / 2, 0.5);
  return x > 0 ? p : 1 - p;
};
export const tpdf = (x: number, nu: number) => (Math.exp(lg((nu + 1) / 2) - lg(nu / 2)) / Math.sqrt(nu * Math.PI)) * (1 + (x * x) / nu) ** (-(nu + 1) / 2);
/** Lo mismo para la normal: es una t con muchísimos grados de libertad. */
export const nsf = (x: number) => tsf(x, 1e6);
export const npdf = (x: number) => Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI);
