/**
 * Un código QR, sin dependencias: texto en bytes, corrección media (aguanta un 15 % de daño) y versiones 1 a 6, que dan para una
 * dirección de hasta 106 caracteres. Devuelve los módulos por filas: true es negro. Se comprueba leyéndolo con
 * otro programa: la parte «tarjeta» de scripts/v2/check.mjs.
 */
const DATA = [16, 28, 44, 64, 86, 108];
const CHECK = [10, 16, 26, 18, 24, 16];
const BLOCKS = [1, 1, 1, 2, 2, 4];

// aritmética de GF(256), con el polinomio del estándar
const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);
for (let i = 0, x = 1; i < 255; i++) {
  EXP[i] = EXP[i + 255] = x;
  LOG[x] = i;
  x = (x << 1) ^ (x & 128 ? 0x11d : 0);
}
const times = (a: number, b: number) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);

/** Los bytes de corrección de un bloque (Reed-Solomon). */
function correct(data: number[], n: number) {
  let gen = [1];
  for (let i = 0; i < n; i++) {
    const next = new Array<number>(gen.length + 1).fill(0);
    gen.forEach((g, j) => {
      next[j] ^= g;
      next[j + 1] ^= times(g, EXP[i]);
    });
    gen = next;
  }
  const rest = [...data, ...new Array<number>(n).fill(0)];
  for (let i = 0; i < data.length; i++) {
    const lead = rest[i];
    if (lead) gen.forEach((g, j) => (rest[i + j] ^= times(g, lead)));
  }
  return rest.slice(data.length);
}

const MASKS: ((r: number, c: number) => boolean)[] = [
  (r, c) => (r + c) % 2 === 0,
  (r) => r % 2 === 0,
  (_, c) => c % 3 === 0,
  (r, c) => (r + c) % 3 === 0,
  (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
  (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
  (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
  (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
];

/** Cuánto le costaría a una cámara leerlo: rachas, bloques, falsas esquinas y desequilibrio. */
function cost(m: boolean[][]) {
  const n = m.length;
  let sum = 0;
  let dark = 0;
  const lines = [...m, ...m.map((_, c) => m.map((row) => row[c]))];
  for (const line of lines) {
    let run = 1;
    for (let i = 1; i <= n; i++) {
      if (i < n && line[i] === line[i - 1]) run++;
      else {
        if (run >= 5) sum += run - 2;
        run = 1;
      }
    }
    const s = line.map((x) => (x ? "1" : "0")).join("");
    for (const p of ["10111010000", "00001011101"]) for (let i = s.indexOf(p); i >= 0; i = s.indexOf(p, i + 1)) sum += 40;
  }
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++) {
      if (m[r][c]) dark++;
      if (r && c && m[r][c] === m[r - 1][c] && m[r][c] === m[r][c - 1] && m[r][c] === m[r - 1][c - 1]) sum += 3;
    }
  return sum + Math.floor(Math.abs((dark * 100) / (n * n) - 50) / 5) * 10;
}

export function qr(text: string): boolean[][] {
  const bytes = [...new TextEncoder().encode(text)];
  const v = DATA.findIndex((d) => bytes.length + 2 <= d);
  if (v < 0) throw new Error(`Demasiado largo para el código (${bytes.length} bytes): ${text}`);

  // modo, longitud, texto y relleno
  const bits = `0100${bytes.length.toString(2).padStart(8, "0")}${bytes.map((x) => x.toString(2).padStart(8, "0")).join("")}`.padEnd(Math.min(DATA[v] * 8, 4 + 8 + bytes.length * 8 + 4), "0");
  const words = (bits.padEnd(Math.ceil(bits.length / 8) * 8, "0").match(/.{8}/g) ?? []).map((x) => parseInt(x, 2));
  for (let i = 0; words.length < DATA[v]; i++) words.push(i % 2 ? 0x11 : 0xec);
  // en bloques, con su corrección, y entrelazados
  const size = DATA[v] / BLOCKS[v];
  const blocks = Array.from({ length: BLOCKS[v] }, (_, i) => words.slice(i * size, (i + 1) * size));
  const checks = blocks.map((b) => correct(b, CHECK[v]));
  const weave = (list: number[][]) => list[0].flatMap((_, i) => list.map((b) => b[i]));
  const stream = [...weave(blocks), ...weave(checks)].map((x) => x.toString(2).padStart(8, "0")).join("");

  const n = 21 + v * 4;
  const m: boolean[][] = Array.from({ length: n }, () => new Array<boolean>(n).fill(false));
  /** lo que no lleva datos: esquinas, reglas, marca de alineación y formato */
  const fixed: boolean[][] = Array.from({ length: n }, () => new Array<boolean>(n).fill(false));
  const put = (r: number, c: number, on: boolean) => {
    if (r < 0 || c < 0 || r >= n || c >= n) return;
    m[r][c] = on;
    fixed[r][c] = true;
  };
  for (let i = 8; i < n - 8; i++) {
    put(6, i, i % 2 === 0);
    put(i, 6, i % 2 === 0);
  }
  for (const [r0, c0] of [[0, 0], [0, n - 7], [n - 7, 0]])
    for (let r = -1; r < 8; r++)
      for (let c = -1; c < 8; c++) {
        const ring = Math.max(Math.abs(r - 3), Math.abs(c - 3));
        put(r0 + r, c0 + c, ring !== 2 && ring < 4);
      }
  if (v) for (let r = -2; r < 3; r++) for (let c = -2; c < 3; c++) put(n - 7 + r, n - 7 + c, Math.max(Math.abs(r), Math.abs(c)) !== 1);
  /** el formato: corrección media (00) y qué máscara lleva, dos veces */
  const format = (mask: number) => {
    let x = mask << 10;
    for (let i = 14; i >= 10; i--) if ((x >> i) & 1) x ^= 0x537 << (i - 10);
    const code = ((mask << 10) | x) ^ 0x5412;
    for (let i = 0; i < 15; i++) {
      const on = ((code >> i) & 1) === 1;
      put(i < 6 ? i : i < 8 ? i + 1 : n - 15 + i, 8, on);
      put(8, i < 8 ? n - 1 - i : i < 9 ? 7 : 14 - i, on);
    }
    put(n - 8, 8, true);
  };
  format(0);

  // los datos, en zigzag de derecha a izquierda, por columnas de dos en dos
  let k = 0;
  for (let c = n - 1, up = true; c > 0; c -= 2, up = !up) {
    if (c === 6) c--;
    for (let i = 0; i < n; i++)
      for (const x of [c, c - 1]) {
        const r = up ? n - 1 - i : i;
        if (!fixed[r][x]) m[r][x] = stream[k++] === "1";
      }
  }
  // la máscara que mejor se lee
  const plain = m.map((row) => [...row]);
  let best = m;
  let least = Infinity;
  MASKS.forEach((flip, i) => {
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (!fixed[r][c]) m[r][c] = plain[r][c] !== flip(r, c);
    format(i);
    const x = cost(m);
    if (x < least) {
      least = x;
      best = m.map((row) => [...row]);
    }
  });
  return best;
}

/** El mismo código, como trazo de un <svg> con un módulo por unidad. Las filas van por rachas, que ocupan menos. */
export function qrPath(text: string) {
  const m = qr(text);
  let d = "";
  m.forEach((row, r) => {
    for (let c = 0; c < row.length; c++) {
      if (!row[c]) continue;
      const from = c;
      while (row[c + 1]) c++;
      d += `M${from} ${r}h${c - from + 1}v1h-${c - from + 1}z`;
    }
  });
  return { d, n: m.length };
}
