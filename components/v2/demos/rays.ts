/**
 * Un trazador de rayos pequeño: sigue la luz al revés, desde la cámara, y rebota al azar hasta dar con un foco. Es lo mismo que
 * hace Cycles en Blender, en cien líneas. Cada pasada añade una muestra por píxel y la media se va limpiando.
 */
export const W = 288;
export const H = 180;

type V = [number, number, number];
/** centro, radio, color, metal (0 difuso, 1 espejo) y rugosidad */
const BALLS: [V, number, V, number, number][] = [
  [[-1.3, 0.85, -0.1], 0.85, [0.82, 0.86, 0.92], 1, 0.03],
  [[0.55, 0.55, 0.75], 0.55, [0.74, 0.79, 0.86], 1, 0.22],
  [[1.6, 0.98, -0.55], 0.98, [0.2, 0.52, 0.68], 0, 1],
  [[-0.28, 0.18, 1.35], 0.18, [0.86, 0.9, 0.95], 1, 0.05],
  [[-0.82, 0.16, 1.5], 0.16, [0.86, 0.9, 0.95], 1, 0.12],
  [[1.45, 0.17, 1.4], 0.17, [0.86, 0.9, 0.95], 1, 0.05],
  [[-2.35, 0.2, 0.85], 0.2, [0.86, 0.9, 0.95], 1, 0.08],
  [[0.25, 0.2, -1.5], 0.2, [0.86, 0.9, 0.95], 1, 0.08],
];
const EYE: V = [0, 1.75, 6.4];
const TAN = Math.tan((29 * Math.PI) / 360);

export class Rays {
  sum = new Float32Array(W * H * 3);
  /** suma de cuadrados del brillo, para medir el ruido que queda */
  sq = new Float32Array(W * H);
  passes = 0;
  private row = 0;
  private s = 1234567;

  private rnd() {
    let t = (this.s = (this.s + 0x6d2b79f5) | 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /** Trabaja hasta gastar `ms`. Devuelve true cuando completa una pasada. */
  work(ms: number): boolean {
    const end = performance.now() + ms;
    do {
      this.line(this.row);
      if (++this.row === H) {
        this.row = 0;
        this.passes++;
        return true;
      }
    } while (performance.now() < end);
    return false;
  }

  private line(j: number) {
    for (let i = 0; i < W; i++) {
      const u = ((i + this.rnd()) / W) * 2 - 1;
      const v = 1 - ((j + this.rnd()) / H) * 2;
      // la cámara mira un poco hacia abajo
      let dx = u * TAN * (W / H);
      let dy = v * TAN - 0.15;
      let dz = -1;
      let l = 1 / Math.hypot(dx, dy, dz);
      dx *= l;
      dy *= l;
      dz *= l;
      let [ox, oy, oz] = EYE;
      let r = 1;
      let g = 1;
      let b = 1;
      let R = 0;
      let G = 0;
      let B = 0;
      for (let k = 0; k < 6; k++) {
        let t = 1e9;
        let hit = -1; // 0…n bolas, 100 suelo, 200 foco
        for (let q = 0; q < BALLS.length; q++) {
          const [c, rad] = BALLS[q];
          const x = ox - c[0];
          const y = oy - c[1];
          const z = oz - c[2];
          const h = x * dx + y * dy + z * dz;
          const d = h * h - (x * x + y * y + z * z - rad * rad);
          if (d <= 0) continue;
          const s = -h - Math.sqrt(d);
          if (s > 1e-3 && s < t) {
            t = s;
            hit = q;
          }
        }
        if (dy < -1e-5) {
          const s = -oy / dy;
          if (s > 1e-3 && s < t) {
            t = s;
            hit = 100;
          }
        }
        if (dy > 1e-5) {
          // caja de luz en el techo
          const s = (4.2 - oy) / dy;
          if (s > 1e-3 && s < t) {
            const x = ox + dx * s;
            const z = oz + dz * s;
            if (Math.abs(x) < 2.6 && z > -1.8 && z < 2.6) {
              t = s;
              hit = 200;
            }
          }
        }
        if (dx < -1e-5) {
          // y una tira a la izquierda
          const s = (-4.6 - ox) / dx;
          if (s > 1e-3 && s < t) {
            const y = oy + dy * s;
            const z = oz + dz * s;
            if (y > 0.2 && y < 3.4 && z > -0.6 && z < 2.4) {
              t = s;
              hit = 201;
            }
          }
        }
        if (hit < 0) {
          const up = 0.12 + Math.max(0, dy);
          R += r * 0.02 * up;
          G += g * 0.034 * up;
          B += b * 0.062 * up;
          break;
        }
        if (hit >= 200) {
          const e = hit === 200 ? 3.1 : 4.2;
          R += r * e * 0.94;
          G += g * e;
          B += b * e * 1.06;
          break;
        }
        ox += dx * t;
        oy += dy * t;
        oz += dz * t;
        let nx = 0;
        let ny = 1;
        let nz = 0;
        let metal = 0;
        let rough = 1;
        if (hit === 100) {
          const far = Math.exp(-0.03 * (ox * ox + oz * oz));
          r *= 0.1 * far + 0.02;
          g *= 0.135 * far + 0.028;
          b *= 0.2 * far + 0.045;
          if (this.rnd() < 0.3) {
            metal = 1;
            rough = 0.16;
            r *= 1.5;
            g *= 1.5;
            b *= 1.5;
          }
        } else {
          const [c, rad, col, m, f] = BALLS[hit];
          nx = (ox - c[0]) / rad;
          ny = (oy - c[1]) / rad;
          nz = (oz - c[2]) / rad;
          r *= col[0];
          g *= col[1];
          b *= col[2];
          metal = m;
          rough = f;
        }
        // un punto al azar en la esfera unidad: difuso si se suma a la normal, reflejo borroso si se suma al espejo
        const z = this.rnd() * 2 - 1;
        const a = this.rnd() * 6.283185;
        const q = Math.sqrt(1 - z * z);
        const sx = q * Math.cos(a);
        const sy = q * Math.sin(a);
        if (metal) {
          const h = 2 * (dx * nx + dy * ny + dz * nz);
          const w = rough * Math.cbrt(this.rnd());
          dx = dx - h * nx + w * sx;
          dy = dy - h * ny + w * sy;
          dz = dz - h * nz + w * z;
          if (dx * nx + dy * ny + dz * nz <= 0) break;
        } else {
          dx = nx + sx;
          dy = ny + sy;
          dz = nz + z;
        }
        l = 1 / Math.max(1e-6, Math.hypot(dx, dy, dz));
        dx *= l;
        dy *= l;
        dz *= l;
      }
      const p = j * W + i;
      this.sum[p * 3] += R;
      this.sum[p * 3 + 1] += G;
      this.sum[p * 3 + 2] += B;
      const y = Math.min(1, 0.21 * R + 0.72 * G + 0.07 * B);
      this.sq[p] += y * y;
    }
  }

  /** La imagen con lo que lleva sumado, y el ruido medio que le queda (error típico del brillo, de 0 a 1). */
  image(): { data: ImageData; noise: number } {
    const n = this.passes;
    const out = new ImageData(W, H);
    const tone = (x: number) => 255 * Math.min(1, Math.max(0, (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14))) ** (1 / 2.2);
    let noise = 0;
    for (let p = 0; p < W * H; p++) {
      const r = this.sum[p * 3] / n;
      const g = this.sum[p * 3 + 1] / n;
      const b = this.sum[p * 3 + 2] / n;
      out.data[p * 4] = tone(r * 0.72);
      out.data[p * 4 + 1] = tone(g * 0.72);
      out.data[p * 4 + 2] = tone(b * 0.72);
      out.data[p * 4 + 3] = 255;
      const y = Math.min(1, 0.21 * r + 0.72 * g + 0.07 * b);
      noise += Math.sqrt(Math.max(0, this.sq[p] / n - y * y) / Math.max(1, n - 1));
    }
    return { data: out, noise: noise / (W * H) };
  }
}
