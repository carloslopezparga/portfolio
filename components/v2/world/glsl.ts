/** Trozos de GLSL que comparten el material, el suelo, el cielo y los efectos. */
export const NOISE = /* glsl */ `
float h11(float p){ p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
float h21(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for(int i=0;i<4;i++){ s += a*vn(p); p = p*2.03 + 17.1; a *= .5; } return s; }
`;

/**
 * Los dibujos de cada superficie. Entra la posición de la pieza y sale: color multiplicador, relieve, rugosidad extra y
 * emisión. Todo en la GPU: ladrillo, chapa, hormigón, ventanas encendidas, cinta que avanza, pantallas y el rótulo.
 */
export const PATTERNS = /* glsl */ `
${NOISE}
uniform float uTime;
uniform float uSign;
uniform vec3 uLampA;
uniform vec3 uCyan;
struct Pat { vec3 tint; float bump; float rough; vec3 glow; float emit; float metal; };
vec2 faceUV(vec3 p, vec3 n){ vec3 a = abs(n); return a.x > a.y && a.x > a.z ? p.zy : (a.y > a.z ? p.xz : p.xy); }
float aaStep(float e, float x){ float w = fwidth(x)*.75 + 1e-4; return smoothstep(e - w, e + w, x); }
float lineAA(float x, float w){ float f = fwidth(x)*.75 + 1e-4; return 1. - smoothstep(w - f, w + f, abs(x)); }
Pat pattern(float id, vec3 p, vec3 n){
  Pat o; o.tint = vec3(1.); o.bump = 0.; o.rough = 0.; o.glow = vec3(0.); o.emit = 1.; o.metal = 0.;
  vec2 uv = faceUV(p, n);
  float grime = fbm(uv * 1.7 + 3.1);
  o.tint *= .82 + .34 * grime;
  o.rough += (grime - .5) * .35;
  bool wall = abs(n.y) < .5;
  if (id < .5) return o;
  if (id < 1.5) { // ladrillo
    vec2 b = uv / vec2(.36, .13); float row = floor(b.y); b.x += .5 * mod(row, 2.); vec2 c = floor(b), f = fract(b);
    float mort = max(1. - aaStep(.05, min(f.x, 1.-f.x) * 2.7 / 2.7), 1. - aaStep(.1, min(f.y, 1.-f.y)));
    float v = h21(c + 7.);
    float far = clamp(fwidth(uv.y) / .05, 0., 1.);
    o.tint *= mix(mix(.68 + .62 * v, .5, mort * .8), .86, far); o.bump = mix(1. - mort, .5, far) * .55; o.rough += .15;
  } else if (id < 2.5) { // chapa grecada
    float s = sin(uv.x * 22.4); float far = clamp(fwidth(uv.x) / .1, 0., 1.);
    o.bump = mix(s, 0., far) * .5; o.tint *= mix(.84 + .16 * s, .86, far) * (.86 + .2 * vn(vec2(uv.x * 3., uv.y * .35)));
  } else if (id < 3.5) { // hormigón con juntas de encofrado
    float j = max(lineAA(fract(uv.x / 2.2) - .5, .006), lineAA(fract(uv.y / 1.4) - .5, .009));
    o.tint *= (1. - .35 * j) * (.88 + .22 * fbm(uv * vec2(.8, 3.2))); o.bump = -j * .4 + fbm(uv * 9.) * .1;
  } else if (id < 5.5) { // ventanas: edificio cercano (4) o ciudad al fondo (5)
    if (wall) {
      vec2 cell = id < 4.5 ? vec2(.95, 1.15) : vec2(1.15, 1.5); vec2 g = uv / cell; vec2 c = floor(g), f = fract(g);
      vec2 lo = id < 4.5 ? vec2(.2, .2) : vec2(.24, .28); vec2 hi = 1. - lo * vec2(1., .8);
      float in_ = aaStep(lo.x, f.x) * aaStep(f.x, hi.x) * aaStep(lo.y, f.y) * aaStep(f.y, hi.y);
      float s = h21(c + floor(p.z * .13) * 11. + n.x * 5.); float on = step(id < 4.5 ? .42 : .72, s);
      on *= step(.035, fract(s * 91. + floor(uTime * .11 + s * 9.) * .37)); // alguna se apaga y se enciende
      vec3 w = mix(vec3(1., .62, .3), vec3(1., .84, .6), fract(s * 7.3)); w = mix(w, vec3(.5, .8, 1.), step(.93, fract(s * 13.7)));
      float shade = .55 + .45 * f.y; shade *= .75 + .25 * step(.5, fract(f.x * 2. + .02)); // cortina
      o.glow = w * in_ * on * shade * (id < 4.5 ? 2.2 : 1.05) * (.5 + .7 * fract(s * 3.7));
      o.tint *= mix(1., .25, in_); o.rough -= .45 * in_; o.bump = (1. - in_) * .3;
    }
  } else if (id < 6.5) { // panel atornillado
    vec2 g = uv / vec2(1.1, .8); vec2 f = fract(g) - .5; float j = max(lineAA(abs(f.x) - .5, .012), lineAA(abs(f.y) - .5, .016));
    float riv = 1. - smoothstep(.02, .035, length((abs(f) - vec2(.44, .42)) * vec2(1.1, .8)));
    o.tint *= (1. - .5 * j) * (.9 + .2 * h21(floor(g))); o.bump = -j * .5 + riv * .5;
  } else if (id < 7.5) { // cinta en marcha
    float s = fract((uv.x - uTime * .9) / .42); float r = lineAA(s - .5, .09); o.bump = r * .7; o.tint *= .8 + .5 * r;
  } else if (id < 8.5) { // asfalto / losa
    float g = vn(uv * 34.) * .6 + vn(uv * 90.) * .4; o.bump = g * .22; o.tint *= .8 + .35 * g;
  } else if (id < 9.5) { // pantalla con filas que se van completando
    vec2 g = uv * vec2(3.2, 5.2); vec2 c = floor(g), f = fract(g); float t = fract(uTime * .045);
    float bar = step(.12, f.x) * step(.34, f.y) * step(f.y, .66) * step(f.x, .25 + .7 * h21(c + 3.));
    float done = step(h21(vec2(c.y, 2.)), t * 1.25);
    o.glow = mix(vec3(.9, .35, .14) * .5, uCyan, done) * bar * 1.7 + uCyan * .05; o.tint = vec3(.15);
  }
  return o;
}
`;
