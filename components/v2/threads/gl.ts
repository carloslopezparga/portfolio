import { FORMS, type FormId } from "./forms";
import { Loom, WIDE } from "./loom";
import { lens, type Shot } from "./project";

export type { Shot } from "./project";

/**
 * Quien dibuja. Todo lo que se mueve en la v2 son bolitas de uno a tres píxeles que hacen hilos, y unas pocas cuentas que
 * corren por ellos. No hay modelos ni biblioteca de 3D: una figura es una fórmula (forms.ts) o una lista de hilos (figures.ts),
 * y dónde cae cada bolita lo calcula la gráfica en cada fotograma. Sobre negro y sumando luz, donde se juntan muchas brillan.
 */
export interface Shape {
  /** una fórmula de forms.ts… */
  form?: FormId;
  /** …o los hilos, uno a uno */
  make?: (l: Loom) => void;
  /** con fórmula: cuántos hilos, bolitas por hilo y cuentas por hilo */
  threads?: number;
  beads?: number;
  pearls?: number;
  /** vueltas por segundo que da una cuenta (con fórmula) */
  run?: number;
  /** grosor de las cuentas */
  size?: number;
  /** lo que cada fórmula necesite */
  k?: readonly [number, number, number, number];
  seed?: number;
  /** la cinta: cuánto avanza, cada cuántos segundos y a qué distancia del centro se apaga */
  belt?: readonly [step: number, every: number, half: number];
  /** cuánto respira la figura (0, nada) */
  sway?: number;
  /** cuánto fondo tiene: lo de atrás se ve más apagado */
  deep?: number;
  gap?: number;
  /** se desvanece hacia los lados: para lo que no cabe entero en su caja */
  fade?: boolean;
}

const HEAD = /* glsl */ `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform mat4 uView, uProj; uniform float uT, uIn, uPx, uFocus, uSeed, uMode, uRun, uBead, uSway, uDeep, uFade; uniform int uM, uP; uniform float uN;
uniform vec4 uK, uPtr, uBelt; uniform vec3 uA, uB; uniform vec2 uRes; uniform sampler2D uD; uniform ivec3 uO;
out vec3 vC; out float vA; out float vS;
const float PI = 3.14159265, TAU = 6.2831853;
const vec3 SILVER = vec3(.87, .9, .95);
struct Bead { vec3 p; float r, l; vec3 c; };
float hash(float n){ uint x = uint(int(n * 8.) + 7919) * 1664525u + 1013904223u; x ^= x >> 16; x *= 2246822519u; x ^= x >> 13; x *= 3266489917u; x ^= x >> 16; return float(x) / 4294967295.; }
float h2(float a, float b){ return hash(a * 57.31 + b * 131.7 + uSeed * 17.); }
mat3 rx(float a){ float c = cos(a), s = sin(a); return mat3(1., 0., 0., 0., c, s, 0., -s, c); }
mat3 ry(float a){ float c = cos(a), s = sin(a); return mat3(c, 0., -s, 0., 1., 0., s, 0., c); }
mat3 rz(float a){ float c = cos(a), s = sin(a); return mat3(c, s, 0., -s, c, 0., 0., 0., 1.); }
`;

/** Con fórmula: el hilo i y el sitio s (de 0 a 1) salen del número de vértice. */
const BY_FORM = /* glsl */ `
void pick(bool pearl, inout Bead b){
  int per = pearl ? uP : uM; float i = float(gl_VertexID / per), k = float(gl_VertexID % per), s = k / float(per);
#ifdef ONE
  // un solo hilo: las cuentas lo recorren entero, a la misma distancia
  if (pearl) { s = fract((float(gl_VertexID) + .5) / (uN * float(uP)) + uT * uRun / uN) * uN; i = floor(s); s = fract(s); k = float(gl_VertexID); }
#else
  if (pearl) s = fract((k + h2(i, 11. + k)) / float(uP) + uT * uRun * (.7 + .6 * h2(i, 23.)));
#endif
  bead(i, s, b);
  if (pearl) b.r = uBead * (.72 + .56 * h2(i, 31. + k));
}`;

/** Con hilos: se leen de una textura (lo que cuenta Loom.weave). Las bolitas avanzan despacio de su sitio al siguiente. */
const BY_THREAD = /* glsl */ `
vec4 tx(int i){ return texelFetch(uD, ivec2(i % ${WIDE}, i / ${WIDE}), 0); }
void pick(bool pearl, inout Bead b){
  vec4 A, B; vec3 p; float s;
  if (pearl) {
    vec4 q = tx(uO.x + gl_VertexID); int t = int(q.x + .5); A = tx(t * 2); B = tx(t * 2 + 1);
    s = fract(q.y + uT * q.z); float x = s * max(0., A.y - 1.); int k = int(x), n = uO.y + int(A.x + .5);
    p = mix(tx(n + k).xyz, tx(n + min(k + 1, int(A.y + .5) - 1)).xyz, fract(x));
    b.r = uBead * q.w; b.l = max(.75, B.x);
  } else {
    vec4 q = tx(uO.y + gl_VertexID); int t = int(q.w + .5); A = tx(t * 2); B = tx(t * 2 + 1);
    float k = float(gl_VertexID) - A.x, go = fract(uT * uRun);
    s = k / max(1., A.y - 1.); p = k < A.y - 1.5 && B.z < 1.5 ? mix(q.xyz, tx(uO.y + gl_VertexID + 1).xyz, go) : q.xyz;
    b.r *= B.y; b.l = B.x;
  }
  if (B.z == 1.) {
    float g = fract(uT / uBelt.y); p.x += uBelt.x * smoothstep(.12, .88, g);
    b.l *= smoothstep(uBelt.z, uBelt.z - uBelt.x * .8, abs(p.x));
  }
  p += uSway * vec3(sin(p.y * 1.3 + uT * .5), sin(p.x * .9 + uT * .43 + p.z), sin(p.x * .7 + p.y * .8 + uT * .37)) * .05;
  float h = mix(A.z, A.w, s);
  b.c = h < 0. ? SILVER : mix(uA, uB, h);
  b.p = p; b.l *= smoothstep(0., .12, uIn * 1.3 - s * .5 - B.w * .6);
}`;

const MAIN = /* glsl */ `
void main(){
  bool pearl = uMode > .5;
  Bead b; b.p = vec3(0.); b.r = .0125; b.l = 1.; b.c = SILVER;
  pick(pearl, b);
  vec4 v = uView * vec4(b.p, 1.);
  gl_Position = uProj * v;
  // el puntero aparta los hilos, como un dedo en unas cuerdas
  vec2 d = (gl_Position.xy / gl_Position.w - uPtr.xy) * vec2(uRes.x / uRes.y, 1.); float m = length(d) + 1e-4;
  gl_Position.xy += d / m * exp(-m * m * uPtr.w) * uPtr.z * vec2(uRes.y / uRes.x, 1.) * gl_Position.w;
  float px = b.r * 2. * uProj[1][1] * uRes.y * .5 / -v.z;     // diámetro en píxeles
  float far = (-v.z - uFocus) / uDeep, coc = abs(far) * uPx * 1.1; // lo que no está en foco se abre un poco
  float size = sqrt(px * px + coc * coc), a = px * px / (size * size);
  if (uMode > 1.5) { size = size * 6. + 6. * uPx; a *= .16; }  // el halo de una cuenta
  float low = 1.3 * uPx; if (size < low) { a *= size / low; size = low; }
  gl_PointSize = size + 1.; vS = size;
  vA = a * b.l * mix(.3, 1., smoothstep(1., -1., far)) * (pearl ? 1.15 : 1.) * (1. - uFade * smoothstep(.62, .98, abs(gl_Position.x / gl_Position.w)));
  vC = pearl && uMode < 1.5 ? mix(b.c, vec3(1.), .6) : b.c;
}`;

const FRAG = /* glsl */ `#version 300 es
precision highp float;
in vec3 vC; in float vA; in float vS; uniform float uMode; out vec4 o;
void main(){
  float r = length(gl_PointCoord * 2. - 1.) * (vS + 1.) * .5, R = vS * .5;
  float a = uMode > 1.5 ? exp(-r * r / (R * R) * 5.) : clamp(R - r + .5, 0., 1.);
  if (a < .004) discard;
  o = vec4(vC * vA * a, 1.);
}`;

export const rgb = (h: string): [number, number, number] => {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};
export class Threads {
  readonly gl: WebGL2RenderingContext;
  private prog: WebGLProgram;
  private parts: WebGLShader[];
  private apart: { COMPLETION_STATUS_KHR: number } | null;
  private u: Record<string, WebGLUniformLocation | null> = {};
  private n: { fine: number; pearls: number; at: [number, number, number] };
  private w = 2;
  private h = 2;
  private dpr = 1;
  /** el puntero (x, y de −1 a 1) y cuánto aparta */
  ptr = { x: 0, y: 0, push: 0 };

  constructor(
    readonly canvas: HTMLCanvasElement,
    readonly shape: Shape,
    private colors: readonly [string, string],
    private bg: string,
    /** deja el lienzo listo para capturarlo (solo en el script de imágenes) */
    capture = false,
  ) {
    const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "high-performance", preserveDrawingBuffer: capture });
    if (!gl) throw new Error("sin WebGL2");
    this.gl = gl;
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    this.apart = gl.getExtension("KHR_parallel_shader_compile");
    const p = (this.prog = gl.createProgram()!);
    this.parts = [sh(gl.VERTEX_SHADER, HEAD + (shape.form ? FORMS[shape.form] + BY_FORM : BY_THREAD) + MAIN), sh(gl.FRAGMENT_SHADER, FRAG)];
    for (const s of this.parts) gl.attachShader(p, s);
    gl.linkProgram(p);
    gl.bindVertexArray(gl.createVertexArray());
    if (shape.make) {
      const l = new Loom(shape.gap);
      shape.make(l);
      const w = l.weave();
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, WIDE, w.high, 0, gl.RGBA, gl.FLOAT, w.data);
      for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
      this.n = { fine: w.beads, pearls: w.pearls, at: [w.threads * 2, w.threads * 2 + w.pearls, 0] };
    } else this.n = { fine: shape.threads! * shape.beads!, pearls: shape.threads! * (shape.pearls ?? 0), at: [0, 0, 0] };
  }

  /** La gráfica prepara el dibujo por su cuenta. Preguntarle antes de que acabe para la página, así que se espera a que lo diga. */
  async ready() {
    const { gl, prog: p, apart } = this;
    while (apart && !gl.getProgramParameter(p, apart.COMPLETION_STATUS_KHR)) await new Promise((ok) => setTimeout(ok, 12));
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error([...this.parts.map((s) => gl.getShaderInfoLog(s)), gl.getProgramInfoLog(p)].join("\n"));
    const count = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) as number;
    for (let i = 0; i < count; i++) {
      const { name } = gl.getActiveUniform(p, i)!;
      this.u[name] = gl.getUniformLocation(p, name);
    }
  }

  resize(w: number, h: number, dpr: number) {
    this.dpr = dpr;
    this.w = this.canvas.width = Math.max(2, Math.round(w * dpr));
    this.h = this.canvas.height = Math.max(2, Math.round(h * dpr));
  }

  /** t: el reloj, en segundos · enter: cuánto ha entrado la figura, de 0 a 1 */
  draw(t: number, enter: number, f: Shot) {
    const { gl, u, shape, n } = this;
    const { view, proj, d } = lens(f, this.w / this.h);
    gl.viewport(0, 0, this.w, this.h);
    gl.clearColor(...rgb(this.bg), 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(this.prog);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR);
    gl.uniformMatrix4fv(u.uProj, false, proj);
    gl.uniformMatrix4fv(u.uView, false, view);
    const one: [string, number][] = [["uT", t], ["uIn", enter], ["uPx", this.dpr], ["uFocus", d], ["uSeed", shape.seed ?? 1], ["uN", shape.threads ?? 0], ["uRun", shape.run ?? (shape.form ? 0.03 : 1.6)], ["uBead", shape.size ?? 0.045], ["uSway", shape.sway ?? 0.6], ["uDeep", shape.deep ?? 5], ["uFade", shape.fade ? 1 : 0]];
    for (const [k, x] of one) gl.uniform1f(u[k] ?? null, x);
    gl.uniform1i(u.uM ?? null, shape.beads ?? 0);
    gl.uniform1i(u.uP ?? null, shape.pearls ?? 0);
    gl.uniform1i(u.uD ?? null, 0);
    gl.uniform3i(u.uO ?? null, ...n.at);
    gl.uniform4f(u.uK ?? null, ...(shape.k ?? [0, 0, 0, 0]));
    gl.uniform4f(u.uBelt ?? null, ...(shape.belt ?? [0, 1, 1]), 0);
    gl.uniform3f(u.uA, ...rgb(this.colors[0]));
    gl.uniform3f(u.uB, ...rgb(this.colors[1]));
    gl.uniform4f(u.uPtr, this.ptr.x, this.ptr.y, this.ptr.push, 26);
    gl.uniform2f(u.uRes, this.w, this.h);
    gl.uniform1f(u.uMode, 0);
    gl.drawArrays(gl.POINTS, 0, n.fine);
    if (n.pearls)
      for (const mode of [2, 1]) {
        gl.uniform1f(u.uMode, mode);
        gl.drawArrays(gl.POINTS, 0, n.pearls);
      }
  }

  dispose() {
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}
