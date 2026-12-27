import { Color, type IUniform, Matrix4, MeshStandardMaterial, ShaderMaterial, type Texture, Vector3, Vector4 } from "three";
import { NOISE, PATTERNS } from "./glsl";
import { col, HEX, SKY } from "./palette";

/** Luces de la maqueta que llegan al material (farolas, ventanas, focos): las más cercanas a la cámara. */
export const MAX_LAMPS = 12;

export interface Shared {
  [k: string]: IUniform;
  uTime: IUniform<number>;
  uSign: IUniform<number>;
  uLP: IUniform<Vector4[]>;
  uLC: IUniform<Vector3[]>;
  uFogC: IUniform<Color>;
  uFogH: IUniform<Color>;
  uFogD: IUniform<number>;
  uFogS: IUniform<number>;
  uRefl: IUniform<Texture | null>;
  uReflM: IUniform<Matrix4>;
  uReflOn: IUniform<number>;
  uWet: IUniform<number>;
  uPud: IUniform<number>;
}

export function sharedUniforms(): Shared {
  return {
    uTime: { value: 0 },
    uSign: { value: 99 },
    uLampA: { value: col(HEX.lamp) },
    uCyan: { value: col(HEX.cyan) },
    uLP: { value: Array.from({ length: MAX_LAMPS }, () => new Vector4(0, -999, 0, 1)) },
    uLC: { value: Array.from({ length: MAX_LAMPS }, () => new Vector3()) },
    uFogC: { value: new Color(SKY.fog[0]) },
    uFogH: { value: new Color(SKY.horizon[0]) },
    uFogD: { value: 0.013 },
    uFogS: { value: 30 },
    uRefl: { value: null },
    uReflM: { value: new Matrix4() },
    uReflOn: { value: 0 },
    uWet: { value: 1 },
    uPud: { value: 1 },
  };
}

export const FOG = /* glsl */ `
uniform vec3 uFogC; uniform vec3 uFogH; uniform float uFogD; uniform float uFogS;
vec3 applyFog(vec3 c, vec3 w){
  float d = distance(w, cameraPosition);
  float f = 1. - exp(-pow(max(d - uFogS, 0.) * uFogD, 1.35));
  float low = exp(-max(w.y, 0.) * .055);
  vec3 fc = mix(uFogC, uFogH, .12 + .5 * low * smoothstep(uFogS + 25., uFogS + 110., d));
  return mix(c, fc, clamp(f * (.55 + .45 * low), 0., .97));
}`;

const LAMPS = /* glsl */ `
#define NL ${MAX_LAMPS}
uniform vec4 uLP[NL]; uniform vec3 uLC[NL];
`;

/**
 * El material de casi todo: PBR de three.js más (1) acabado por vértice, (2) dibujos por código, (3) luces locales
 * baratas en el fragmento y (4) niebla con altura. Con FLOOR hace de suelo mojado y mira el reflejo de la escena.
 */
export function uber(shared: Shared, opts: { floor?: boolean; lamps?: number; extra?: string } = {}) {
  const mat = new MeshStandardMaterial({ vertexColors: !opts.floor, roughness: 1, metalness: 0, envMapIntensity: 0.55 });
  mat.defines = { ...mat.defines, ...(opts.floor ? { FLOOR: "" } : {}), LAMPS_ON: opts.lamps ?? MAX_LAMPS };
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, shared);
    s.vertexShader = s.vertexShader
      .replace(
        "#include <common>",
        /* glsl */ `#include <common>
        ${opts.floor ? "" : "attribute vec4 aSurf;"}
        varying vec4 vSurf; varying vec3 vWp; varying vec3 vOp; varying vec3 vOn;
        uniform mat4 uReflM; varying vec4 vRefl;`,
      )
      .replace(
        "#include <worldpos_vertex>",
        /* glsl */ `#include <worldpos_vertex>
        vec4 wpos = vec4(transformed, 1.);
        #ifdef USE_INSTANCING
          wpos = instanceMatrix * wpos;
        #endif
        wpos = modelMatrix * wpos; vWp = wpos.xyz; vOp = position; vOn = normal;
        #ifdef FLOOR
          vSurf = vec4(.6, 0., 0., 0.); vOp = wpos.xyz; vRefl = uReflM * wpos;
        #else
          vSurf = aSurf; vRefl = vec4(0.);
        #endif`,
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        "#include <common>",
        /* glsl */ `#include <common>
        varying vec4 vSurf; varying vec3 vWp; varying vec3 vOp; varying vec3 vOn; varying vec4 vRefl;
        uniform sampler2D uRefl; uniform float uReflOn; uniform float uWet; uniform float uPud;
        ${PATTERNS}
        ${LAMPS}
        ${FOG}
        float gWet = 0.; Pat gP;
        vec3 bumpN(vec3 N, vec3 P, float h, float k){
          vec3 dx = dFdx(P), dy = dFdy(P); vec3 r1 = cross(dy, N), r2 = cross(N, dx); float det = dot(dx, r1);
          vec3 g = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2); return normalize(abs(det) * N - k * g);
        }`,
      )
      .replace(
        "#include <color_fragment>",
        /* glsl */ `#include <color_fragment>
        #ifdef FLOOR
          float pud = fbm(vWp.xz * .11 + 4.); gWet = mix(.62, .35 + .65 * smoothstep(.36, .54, pud), uPud) * uWet;
          float grit = vn(vWp.xz * 26.) * .55 + vn(vWp.xz * 71.) * .45; float slab = fbm(vWp.xz * .9);
          gP = pattern(0., vWp, vec3(0., 1., 0.)); gP.bump = grit * .16 * (1. - gWet) + fbm(vWp.xz * 1.6 + uTime * .02) * .05 * gWet;
          diffuseColor.rgb = mix(vec3(.036, .043, .062) * (.6 + .8 * grit) * (.7 + .6 * slab), vec3(.008, .011, .02), gWet);
        #else
          gP = pattern(vSurf.w, vOp, normalize(vOn)); vec3 gBase = diffuseColor.rgb; diffuseColor.rgb *= gP.tint;
        #endif`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        /* glsl */ `float roughnessFactor = clamp(vSurf.x + gP.rough, .06, 1.);
        #ifdef FLOOR
          roughnessFactor = mix(.62 + .2 * grit, .07, gWet);
        #endif`,
      )
      .replace("#include <metalnessmap_fragment>", "float metalnessFactor = vSurf.y;")
      .replace("#include <normal_fragment_maps>", /* glsl */ `#include <normal_fragment_maps>
        normal = bumpN(normal, -vViewPosition, gP.bump, .05);`)
      .replace(
        "#include <emissivemap_fragment>",
        /* glsl */ `#include <emissivemap_fragment>
        #ifndef FLOOR
          float em = vSurf.z;
          if (vSurf.w > 9.5) { // rótulo: las letras prenden una a una, con su parpadeo de neón
            float i = vSurf.w - 10.; float t = uSign - i * .085; float fl = step(.3, h11(floor(t * 17.) + i * 3.)); em *= t < 0. ? .015 : (t < .5 ? fl : 1.);
            em *= .94 + .06 * sin(uTime * 2.3 + i);
          }
          totalEmissiveRadiance += gBase * em + gP.glow;
        #endif`,
      )
      .replace(
        "#include <lights_fragment_end>",
        /* glsl */ `#include <lights_fragment_end>
        {
          vec3 Nw = inverseTransformDirection(normal, viewMatrix); vec3 Vw = normalize(cameraPosition - vWp);
          float rgh = material.roughness; float shin = 2. / max(rgh * rgh * rgh * rgh, 2e-4); vec3 acc = vec3(0.), spc = vec3(0.);
          for (int i = 0; i < LAMPS_ON; i++) {
            vec3 L = uLP[i].xyz - vWp; float d2 = dot(L, L), R = uLP[i].w; float w = clamp(1. - d2 / (R * R), 0., 1.); if (w <= 0.) continue;
            w *= w; float a = w / (1. + d2 * .22); L /= sqrt(d2 + 1e-4);
            float nl = clamp(dot(Nw, L) * .86 + .14, 0., 1.); acc += uLC[i] * a * nl;
            float nh = max(dot(Nw, normalize(L + Vw)), 0.); spc += uLC[i] * a * nl * min(pow(nh, min(shin, 900.)) * (min(shin, 900.) + 8.) * .012, 26.);
          }
          reflectedLight.directDiffuse += acc * material.diffuseColor;
          reflectedLight.directSpecular += spc * mix(vec3(.05), material.specularColor, metalnessFactor);
        }`,
      )
      .replace(
        "#include <opaque_fragment>",
        /* glsl */ `
        #ifdef FLOOR
          { vec3 V = normalize(cameraPosition - vWp); vec3 Nf = inverseTransformDirection(normal, viewMatrix);
            float fr = .16 + .84 * pow(1. - clamp(V.y, 0., 1.), 2.2);
            vec2 ruv = vRefl.xy / vRefl.w + Nf.xz * .035;
            vec3 rc = textureLod(uRefl, ruv, mix(4.4, .6, gWet)).rgb;
            outgoingLight += min(rc, vec3(9.)) * fr * mix(.3, .95, gWet) * uReflOn; }
        #endif
        #include <opaque_fragment>
        gl_FragColor.rgb = applyFog(gl_FragColor.rgb, vWp);`,
      );
  };
  mat.customProgramCacheKey = () => `uber-${opts.floor ? "floor" : "std"}-${opts.lamps ?? MAX_LAMPS}`;
  return mat;
}

/** Sombras de contacto: oscurecen el suelo donde algo se apoya. */
export function contactMaterial() {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `attribute vec2 aLocal; attribute vec4 aBox; varying vec2 vL; varying vec4 vB;
      void main(){ vL = aLocal; vB = aBox; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: /* glsl */ `varying vec2 vL; varying vec4 vB;
      void main(){ vec2 q = abs(vL) - vB.xy + vB.z * .15; float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.);
        float a = 1. - smoothstep(-vB.z * .5, vB.z * .85, d); gl_FragColor = vec4(0., .004, .016, a * a * vB.w); }`,
  });
}

/** Cielo: degradado, resplandor de ciudad, estrellas y nubes finas. Al final del recorrido amanece. */
export function skyMaterial() {
  return new ShaderMaterial({
    depthWrite: false,
    depthTest: false,
    side: 1,
    uniforms: { uZ: { value: new Color() }, uM: { value: new Color() }, uH: { value: new Color() }, uDawn: { value: 0 }, uTime: { value: 0 } },
    vertexShader: /* glsl */ `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }`,
    fragmentShader: /* glsl */ `${NOISE}
      varying vec3 vD; uniform vec3 uZ, uM, uH; uniform float uDawn, uTime;
      void main(){ vec3 d = normalize(vD); float y = max(d.y, 0.);
        vec3 c = mix(uH, uM, smoothstep(0., .16, y)); c = mix(c, uZ, smoothstep(.1, .55, y));
        float az = atan(d.x, -d.z);
        float sun = exp(-pow((az - .32) * 2.1, 2.)) * exp(-y * 9.); c += vec3(1.3, .5, .16) * sun * uDawn * 1.6;
        float cl = fbm(vec2(az * 3.2 + uTime * .003, y * 15.)); cl = smoothstep(.52, .8, cl) * smoothstep(.02, .1, y) * smoothstep(.5, .16, y);
        c += mix(uM * .8, vec3(1., .52, .34) * .55, uDawn) * cl * .55;
        vec2 g = vec2(az * 90., d.y * 110.); vec2 i = floor(g); float s = h21(i); vec2 o = fract(g) - .5 - (vec2(h21(i + 3.), h21(i + 9.)) - .5) * .6;
        float st = step(.965, s) * smoothstep(.12, .0, length(o)) * (.6 + .4 * sin(uTime * (1. + s * 3.) + s * 40.));
        c += vec3(.75, .85, 1.) * st * 1.4 * smoothstep(.12, .4, y) * (1. - uDawn);
        gl_FragColor = vec4(c, 1.); }`,
  });
}

/** Motas de polvo y lluvia fina de luz en el aire: dan escala y profundidad. */
export function moteMaterial(shared: Shared) {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: 2,
    uniforms: { uTime: shared.uTime, uC: { value: new Vector3() }, uPx: { value: 1 }, uA: { value: col(HEX.lamp) }, uB: { value: col(HEX.cyan) } },
    vertexShader: /* glsl */ `attribute vec3 aSeed; uniform float uTime, uPx; uniform vec3 uC; varying float vA; varying float vM;
      void main(){ vec3 box = vec3(46., 15., 34.); vec3 p = position + vec3(uTime * (.12 + aSeed.x * .3), sin(uTime * .25 + aSeed.y * 40.) * .5 + uTime * .05 * aSeed.z, 0.);
        p.x = mod(p.x - uC.x + box.x * .5, box.x) - box.x * .5 + uC.x; p.y = mod(p.y, box.y); p.z = p.z + uC.z;
        vec4 v = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v; float z = -v.z;
        float blur = smoothstep(24., 8., z); gl_PointSize = uPx * (26. + 190. * blur) * (.35 + aSeed.x) / z; vA = (.5 + .5 * sin(uTime * .8 + aSeed.y * 60.)) * mix(.55, .1, blur) * smoothstep(60., 38., z); vM = aSeed.z; }`,
    fragmentShader: /* glsl */ `uniform vec3 uA, uB; varying float vA; varying float vM;
      void main(){ float r = length(gl_PointCoord - .5); float a = smoothstep(.5, .32, r) * vA; gl_FragColor = vec4(mix(uA, uB, step(.72, vM)) * a * 1.1, a); }`,
  });
}

/** Haz de luz en el aire (focos del escenario, farolas, faros). */
export function beamMaterial(shared: Shared) {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: 2,
    blending: 2,
    uniforms: { uTime: shared.uTime, uFogC: shared.uFogC },
    vertexShader: /* glsl */ `attribute vec3 aCol; varying vec3 vC; varying float vT; varying vec3 vN; varying vec3 vV; varying vec3 vW;
      #ifndef USE_INSTANCING_COLOR
      #endif
      void main(){ vT = uv.y; mat4 m = modelMatrix;
        #ifdef USE_INSTANCING
          m = m * instanceMatrix;
        #endif
        vC = vec3(1.);
        #ifdef USE_INSTANCING_COLOR
          vC = instanceColor;
        #endif
        vec4 w = m * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(m) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `${NOISE} uniform float uTime; varying vec3 vC; varying float vT; varying vec3 vN; varying vec3 vV; varying vec3 vW;
      void main(){ float e = pow(abs(dot(vN, vV)), 2.2); float f = pow(clamp(vT, 0., 1.), 1.7); float n = .7 + .6 * vn(vW.xy * .7 + vec2(uTime * .25, 0.));
        gl_FragColor = vec4(vC * e * f * n, 1.); }`,
  });
}

/** Vapor y humo: un plano que mira a cámara con ruido que sube. */
export function steamMaterial(shared: Shared) {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uTime: shared.uTime, uTint: { value: new Color("#7f93c8") } },
    vertexShader: /* glsl */ `varying vec2 vU; varying float vS; void main(){ vU = uv; vec4 c = modelMatrix * vec4(0., 0., 0., 1.); vS = c.x;
        vec3 sx = vec3(modelMatrix[0]), sy = vec3(modelMatrix[1]); vec4 v = viewMatrix * c; v.xy += position.xy * vec2(length(sx), length(sy)); gl_Position = projectionMatrix * v; }`,
    fragmentShader: /* glsl */ `${NOISE} uniform float uTime; uniform vec3 uTint; varying vec2 vU; varying float vS;
      void main(){ vec2 p = vU; p.x += (p.y * p.y) * .18 * sin(uTime * .3 + vS); float w = .1 + .34 * p.y; float side = smoothstep(w, w * .2, abs(p.x - .5));
        float n = fbm(vec2(p.x * 4. + vS, p.y * 3.2 - uTime * .22)); float a = side * smoothstep(0., .1, p.y) * smoothstep(1., .35, p.y) * smoothstep(.28, .75, n);
        gl_FragColor = vec4(uTint * (.35 + n * .5), a * .5); }`,
  });
}
