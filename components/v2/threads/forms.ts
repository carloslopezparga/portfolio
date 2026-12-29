/**
 * Las figuras que son una fórmula, en GLSL. Cada una dice, para el sitio s (de 0 a 1) del hilo i, dónde está la bolita (b.p), su
 * radio (b.r), su luz (b.l) y su color (b.c). uT es el reloj, uN cuántos hilos hay, uA y uB los dos colores y uK lo propio de cada una.
 */

/** La portada: hilos enredados que entran en una red y salen ordenados. Es la idea de la página en una imagen. */
const PROCESO = /* glsl */ `
vec3 node(int l, float j){
  float n = l == 0 ? 4. : 5., y = (j - (n - 1.) * .5) * (l == 0 ? 1.12 : l == 3 ? 1.04 : .98);
  if (l == 3) return vec3(2.68, y, 0.);
  return vec3(-3. + float(l) * 1.86 + (hash(j * 7. + float(l)) - .5) * .5, y + (hash(j * 5. + float(l) * 3.) - .5) * .3, (hash(float(l) * 9. + j * 3. + 2.) - .5) * 2.4);
}
void bead(float i, float s, inout Bead b){
  const float X0 = -12., X1 = 16.5, C = .53, R = .71;
  float r1 = h2(i, 1.), r2 = h2(i, 2.), r3 = h2(i, 3.), r4 = h2(i, 4.), r5 = h2(i, 5.), r6 = h2(i, 6.);
  float u = fract(s + uT * .009), per = floor(uN / 5.), bun = mod(i, 5.), lane = floor(i / 5.), tone = 0.;
  vec3 n0 = node(0, floor(r1 * 4.)), n1 = node(1, floor(r2 * 5.)), n2 = node(2, floor(r3 * 5.)), n3 = node(3, bun);
  if (u < C) {
    // la madeja: rizos cada vez más pequeños hasta el primer nudo. Unos pocos hilos se siguen con la vista; los demás son fondo
    float c = u / C, open = pow(1. - c, .62), A = (.3 + 1.35 * r2) * open;
    float th = TAU * ((1.6 + floor(r4 * 4.)) * c + r5) + sin(uT * .09 + r1 * TAU) * .7;
    vec3 e1 = normalize(vec3(r1 - .5, r2 - .5, r3 - .5) + 1e-3), e2 = normalize(cross(e1, vec3(.3, .8, .5)));
    vec3 p = vec3(mix(X0, n0.x, c), (r3 - .5) * 4.2 * open, (r5 - .5) * 4. * open);
    p += .3 * open * vec3(sin(uT * .23 + i), sin(uT * .31 + i * 2.1 + c * 5.), cos(uT * .27 + i * 1.3 + c * 4.));
    p += A * (cos(th) * e1 + sin(th) * e2) * vec3(1.5, 1., 1.);
    b.p = mix(p, n0, smoothstep(.7, 1., c));
    bool lead = r6 > .8; b.l = (lead ? 1. : .22) * smoothstep(0., .06, c); b.r = lead ? .0138 : .0112;
  } else if (u < R) {
    // la red: cada hilo pasa por un nudo de cada capa
    float g = (u - C) / (R - C) * 3., f = fract(g);
    b.p = mix(g < 1. ? n0 : g < 2. ? n1 : n2, g < 1. ? n1 : g < 2. ? n2 : n3, f) + (vec3(r4, r5, r1) - .5) * .26 * sin(PI * f);
    b.l = mix(.55, 1., g / 3.); b.r = .012; tone = smoothstep(.9, 2.8, g);
  } else {
    // la salida: todos a la misma distancia y a la vez
    float h = (u - R) / (1. - R), e = smoothstep(0., .18, h), rows = ceil(per / 3.);
    vec3 to = vec3(0., (bun - 2.) * 1.04 + (mod(lane, rows) - (rows - 1.) * .5) * (1.04 / rows), (floor(lane / rows) - 1.) * .8);
    to.y += .06 * sin(uT * .5 + h * 9. + to.y * .8) * e;
    b.p = vec3(mix(n3.x, X1, h), mix(n3.yz, to.yz, e)); b.l = 1.5 * smoothstep(1., .92, h); b.r = .0145; tone = 1.;
  }
  b.c = mix(SILVER, mix(uA, uB, clamp(.5 - b.p.y / 4.8, 0., 1.)), tone);
}`;

/**
 * Las esferas de las etapas. Cambia cómo están tejidas (net) y, con ello, qué cuentan: un hilo por proyecto, una cuenta por
 * evento, un meridiano por empresa. uK.x es cuánto ondulan y uK.y, con cuántas vueltas.
 */
const orb = (net: string) => /* glsl */ `
${net}
void bead(float i, float s, inout Bead b){
  float t = uT; vec3 p = net(i, s, b);
  float w1 = sin(p.x * uK.y + t * .62 + p.y * 2.2), w2 = sin(p.y * (uK.y + 1.3) - t * .48 + p.z * 2.6), w3 = sin(p.z * (uK.y - .7) + t * .4 - p.x * 1.9);
  p *= 1. + uK.x * (.42 * w1 + .34 * w2 + .3 * w3);
  p += uK.x * .5 * vec3(w2 * w3, w3 * w1, w1 * w2);
  p = rz(.42) * rx(.5 + .12 * sin(t * .13)) * ry(t * .16) * p;
  b.p = p * 2.5; b.r += .004 * p.z; b.l *= .16 + 1.05 * smoothstep(-1., 1., p.z);
  b.c = mix(uA, uB, smoothstep(.12, .88, .5 + (p.x * .62 - p.y * .5) * .62));
}`;
/** Un aro por cosa, de uK.z hilos cada uno. */
const HEBRAS = orb(/* glsl */ `
vec3 net(float i, float s, inout Bead b){
  float g = uN / uK.z, f = (floor(i / uK.z) + .5) / g + (mod(i, uK.z) - (uK.z - 1.) * .5) * .3 / (g * uK.z), la = (f - .5) * PI * .94, th = TAU * (s + uT * .012);
  return vec3(cos(la) * cos(th), sin(la), cos(la) * sin(th));
}`);
/** Un solo hilo enrollado, del polo de arriba al de abajo. */
const OVILLO = `#define ONE\n${orb(/* glsl */ `
vec3 net(float i, float s, inout Bead b){
  float g = (i + s) / uN, y = 1. - 2. * g, th = TAU * g * uN, r = sqrt(max(0., 1. - y * y)); return vec3(r * cos(th), y, r * sin(th));
}`)}`;
/** Un meridiano por cosa: todos pasan por los dos polos. */
const MERIDIANOS = orb(/* glsl */ `
vec3 net(float i, float s, inout Bead b){ float a = TAU * (s + uT * .012); return ry((i + .5) / uN * PI) * vec3(sin(a), cos(a), 0.); }`);
/** Aros cruzados. Uno de cada uK.z está encendido. */
const CRUZADOS = orb(/* glsl */ `
vec3 net(float i, float s, inout Bead b){
  float th = TAU * (s + uT * .012), on = step(mod(i, uK.z), .5); b.l = mix(.2, 1.25, on); b.r *= mix(.9, 1.3, on);
  return ry((i + .5) / uN * TAU) * rx(1.05) * vec3(cos(th), 0., sin(th));
}`);

/** Los estudios: la curva de una clase. De la raya a la derecha queda el 5 %, a quien como mucho se le da una Matrícula de Honor. */
const BELL = { sigma: 1.3, tall: 4.3, cut: 1.3 * 1.645, half: 4.5, deep: 2.4, base: -2.1 };
const CAMPANA = /* glsl */ `
void bead(float i, float s, inout Bead b){
  float x = mix(-${BELL.half.toFixed(2)}, ${BELL.half.toFixed(2)}, fract(s + uT * .006)), z = ((i + .5) / uN - .5) * 2. * ${BELL.deep.toFixed(2)};
  float y = ${BELL.tall.toFixed(2)} * exp(-x * x / ${(2 * BELL.sigma ** 2).toFixed(4)});
  y *= 1. + .035 * sin(z * 2.1 + uT * .7 + x * .8); y += .05 * sin(x * 2.4 - uT * .6 + z * 1.7) * exp(-x * x * .08);
  float top = smoothstep(${(BELL.cut - 0.03).toFixed(3)}, ${(BELL.cut + 0.03).toFixed(3)}, x);
  b.p = vec3(x, ${BELL.base.toFixed(2)} + y, z); b.l = mix(.62, 1.6, top) * smoothstep(${BELL.half.toFixed(2)}, ${(BELL.half - 0.7).toFixed(2)}, abs(x)); b.r *= mix(.95, 1.25, top);
  b.c = mix(SILVER, mix(uA, uB, clamp((x - ${BELL.cut.toFixed(3)}) / 1.7, 0., 1.)), top);
}`;

export const FORMS = { proceso: PROCESO, hebras: HEBRAS, ovillo: OVILLO, meridianos: MERIDIANOS, cruzados: CRUZADOS, campana: CAMPANA };
export type FormId = keyof typeof FORMS;
