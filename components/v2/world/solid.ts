import { type BufferGeometry, BufferAttribute, Color, Matrix4, Mesh, MeshStandardMaterial, Quaternion, Vector2, Vector3, SphereGeometry, CylinderGeometry, TorusGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { STUDIO } from "./studio";
import { col, HEX } from "./util";

/** Acabado de una pieza. `run`: por ella circula una señal (0 a 1 a lo largo de la pieza, con su propio desfase). */
export interface Finish {
  c?: string;
  rough?: number;
  metal?: number;
  glow?: number;
  seed?: number;
  /** cara torneada: brillo en abanico alrededor del eje z de la pieza, como el de una esfera de reloj */
  turned?: boolean;
  /** se enciende cuando pasa la onda por su capa (1, 2, 3…) */
  wave?: number;
}

const up = new Vector3(0, 1, 0);
const q = new Quaternion();
const m4 = new Matrix4();
const a = new Vector3();
const b = new Vector3();
const one = new Vector3(1, 1, 1);

/** Junta las piezas de una figura en una sola geometría, con el acabado en los vértices: una llamada de dibujo por figura. */
export class Parts {
  private list: BufferGeometry[] = [];

  add(g: BufferGeometry, f: Finish = {}, along?: (x: number, y: number, z: number) => number) {
    const s = g.index ? g.toNonIndexed() : g;
    if (s !== g) g.dispose();
    s.deleteAttribute("uv");
    const n = s.attributes.position.count;
    const p = s.attributes.position;
    const c = col(f.c ?? HEX.steel);
    const cc = new Float32Array(n * 3);
    const fin = new Float32Array(n * 4);
    const run = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      cc.set([c.r, c.g, c.b], i * 3);
      fin.set([f.rough ?? 0.3, f.metal ?? 1, f.glow ?? 0, f.wave ? f.wave + 1 : f.turned ? 1 : 0], i * 4);
      run.set([along ? along(p.getX(i), p.getY(i), p.getZ(i)) : -1, f.seed ?? 0], i * 2);
    }
    s.setAttribute("color", new BufferAttribute(cc, 3));
    s.setAttribute("aFin", new BufferAttribute(fin, 4));
    s.setAttribute("aRun", new BufferAttribute(run, 2));
    this.list.push(s);
    return s;
  }

  ball(r: number, x: number, y: number, z: number, f?: Finish, seg = 24) {
    this.add(new SphereGeometry(r, seg, Math.round(seg * 0.7)).translate(x, y, z), f);
  }

  /** Varilla entre dos puntos. */
  rod(p0: ArrayLike<number>, p1: ArrayLike<number>, r: number, f?: Finish, seg = 8) {
    a.set(p0[0], p0[1], p0[2]);
    b.set(p1[0], p1[1], p1[2]);
    const len = a.distanceTo(b);
    const g = new CylinderGeometry(r, r, len, seg, 1, true);
    const y = g.attributes.position;
    const along = Array.from({ length: y.count }, (_, i) => y.getY(i) / len + 0.5);
    const idx = g.index!;
    const flat = Array.from({ length: idx.count }, (_, i) => along[idx.getX(i)]);
    q.setFromUnitVectors(up, b.clone().sub(a).normalize());
    g.applyMatrix4(m4.compose(a.clone().add(b).multiplyScalar(0.5), q, one));
    const s = this.add(g, f);
    if (f?.seed !== undefined) flat.forEach((v, i) => s.attributes.aRun.setX(i, v));
  }

  ring(R: number, r: number, m: Matrix4 | [number, number, number], f?: Finish, seg = 48) {
    const g = new TorusGeometry(R, r, 10, seg);
    if (Array.isArray(m)) g.translate(m[0], m[1], m[2]);
    else g.applyMatrix4(m);
    this.add(g, f);
  }

  mesh(mat: MeshStandardMaterial) {
    const g = mergeGeometries(this.list);
    this.list.forEach((x) => x.dispose());
    this.list = [];
    const m = new Mesh(g, mat);
    m.castShadow = m.receiveShadow = true;
    m.frustumCulled = false;
    return m;
  }
}

export interface Steel extends MeshStandardMaterial {
  u: { uShow: { value: number }; uGlow: { value: number }; uT: { value: number }; uWipe: { value: Vector2 }; uSig: { value: Color }; uRun: { value: number } };
}

/** Uniformes comunes a todo lo que se dibuja: cuánto se funde con el fondo según la distancia. */
export const depthCue = { value: new Vector2(30, 60) };

/**
 * Acero mecanizado: el material estándar de three con los reflejos del plató (studio.ts), un barrido de aparición (la pieza se «forma» de izquierda a derecha),
 * la señal que circula por las varillas y el fundido con el fondo en el canal alfa.
 */
export function steel(): Steel {
  const m = new MeshStandardMaterial({ vertexColors: true, metalness: 1, roughness: 1 }) as Steel;
  m.u = { uShow: { value: 0 }, uGlow: { value: 0 }, uT: { value: 0 }, uWipe: { value: new Vector2(-6, 6) }, uSig: { value: col(HEX.signal).clone() }, uRun: { value: 1 } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, m.u, { uCue: depthCue });
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec4 aFin; attribute vec2 aRun; varying vec4 vFin; varying vec2 vRun; varying vec3 vW; varying vec3 vO, vON;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvFin = aFin; vRun = aRun; vW = (modelMatrix * vec4(position, 1.)).xyz; vO = position; vON = normal;");
    s.fragmentShader = s.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        varying vec4 vFin; varying vec2 vRun; varying vec3 vW; varying vec3 vO, vON; uniform mat3 normalMatrix; uniform float uShow, uGlow, uT, uRun; uniform vec2 uWipe, uCue; uniform vec3 uSig;
        ${STUDIO}
        float h31(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }`,
      )
      .replace(
        "#include <clipping_planes_fragment>",
        `float wipe = (vW.x + vW.y * .25 - uWipe.x) / (uWipe.y - uWipe.x) * .88 + h31(floor(vW * 40.)) * .03 + .04;
        float edge = uShow * 1.12 - wipe; if (edge < 0.) discard;`,
      )
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = vFin.x;")
      .replace("#include <metalnessmap_fragment>", "float metalnessFactor = vFin.y;")
      .replace(
        "#include <emissivemap_fragment>",
        `float sig = vFin.z * (vFin.z > 0. ? uGlow : 0.);
        if (vRun.x >= 0.) { float k = fract(vRun.x * .34 - uT * .16 + vRun.y); sig += smoothstep(.86, .99, k) * smoothstep(1., .985, k) * uRun * 2.6; }
        if (vFin.w > 1.5) { float q = fract(uT * .22) * 6.4 - (vFin.w - 1.); sig += smoothstep(-.25, .05, q) * smoothstep(1.5, .1, q) * 1.15; }
        sig += smoothstep(.022, 0., edge) * step(uShow, .999) * 1.1;
        totalEmissiveRadiance += uSig * sig;`,
      )
      .replace(
        "#include <lights_fragment_maps>",
        `vec3 rd = normalize(mix(reflect(-geometryViewDir, geometryNormal), geometryNormal, pow4(material.roughness)));
        radiance += studio((vec4(rd, 0.) * viewMatrix).xyz, material.roughness) * 1.05;
        if (vFin.y < .99) iblIrradiance += PI * studio((vec4(geometryNormal, 0.) * viewMatrix).xyz, 1.) * 1.05;`,
      )
      .replace(
        "#include <lights_fragment_end>",
        `#include <lights_fragment_end>
        #if NUM_DIR_LIGHTS > 0
        if (vFin.w > .5 && vFin.w < 1.5 && vON.z > .9) {
          vec3 tg = normalize(normalMatrix * vec3(-vO.y, vO.x, 0.)); vec3 hv = normalize(directionalLights[0].direction + geometryViewDir);
          float th = dot(tg, hv); float an = pow(max(0., 1. - th * th), 26.) + .5 * pow(max(0., 1. - pow(dot(tg, normalize(vec3(.8, .25, .55) + geometryViewDir)), 2.)), 34.);
          float fine = .9 + .1 * sin(length(vO.xy) * 210.);
          reflectedLight.directSpecular += material.specularColor * an * fine * 1.5;
        }
        #endif`,
      )
      .replace(
        "#include <dithering_fragment>",
        `float vis = 1. - smoothstep(uCue.x, uCue.y, length(vViewPosition));
        gl_FragColor = vec4(gl_FragColor.rgb * vis, vis);`,
      );
  };
  m.customProgramCacheKey = () => "acero";
  return m;
}
