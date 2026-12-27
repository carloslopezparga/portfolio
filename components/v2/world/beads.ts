import { AddEquation, BufferAttribute, Color, CustomBlending, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, NoBlending, OneFactor, OneMinusSrcAlphaFactor, ShaderMaterial, type PerspectiveCamera, Vector3 } from "three";
import { depthCue } from "./solid";
import { col, HEX, rng } from "./util";

/** Lo que rellena cada figura: por bola, sitio y radio (p) y acento, claridad y luz propia (c). */
export interface Slots {
  p: Float32Array;
  c: Float32Array;
}

/**
 * Las bolas. Vienen de los puntos planos de la versión anterior: aquí cada una es una esfera de acero con su luz, su brillo
 * y su profundidad, dibujada en un cuadrado (cuatro vértices) y calculada en el fragmento. Todas las figuras se hacen con
 * las mismas: al cambiar de sección no desaparecen, vuelan a su sitio nuevo como un muelle sin rebote.
 */
export class Beads {
  readonly mesh: Mesh<InstancedBufferGeometry, ShaderMaterial>;
  readonly slots: Slots;
  /** dónde está cada bola ahora y su desvío respecto a su sitio */
  private now: Float32Array;
  private off: Float32Array;
  private vel: Float32Array;
  private tint: Float32Array;
  private delay: Float32Array;
  private rand: Float32Array;
  private aP: InstancedBufferAttribute;
  private aC: InstancedBufferAttribute;
  private since = 99;
  private jump = false;
  private calm = true;

  constructor(
    readonly n: number,
    msaa: boolean,
  ) {
    this.slots = { p: new Float32Array(n * 4), c: new Float32Array(n * 3) };
    this.now = new Float32Array(n * 4);
    this.off = new Float32Array(n * 3);
    this.vel = new Float32Array(n * 3);
    this.tint = new Float32Array(n * 3);
    this.delay = new Float32Array(n);
    this.rand = new Float32Array(n * 3);
    const r = rng(41);
    for (let i = 0; i < n * 3; i++) this.rand[i] = r() * 2 - 1;
    const g = new InstancedBufferGeometry();
    g.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    this.aP = new InstancedBufferAttribute(this.now, 4);
    this.aC = new InstancedBufferAttribute(this.tint, 3);
    this.aP.setUsage(35048);
    this.aC.setUsage(35048);
    g.setAttribute("aP", this.aP);
    g.setAttribute("aC", this.aC);
    g.instanceCount = n;
    const m = new ShaderMaterial({
      uniforms: { uCue: depthCue, uSteel: { value: col(HEX.steel) }, uSig: { value: col(HEX.signal) }, uKey: { value: new Vector3(-0.5, 0.72, 0.5).normalize() }, uAmb: { value: new Color("#33485f") } },
      vertexShader: /* glsl */ `
        attribute vec4 aP; attribute vec3 aC; varying vec2 vQ; varying vec3 vC; varying vec3 vV; varying float vR;
        void main(){
          vQ = position.xy * 1.08; vC = aC; vR = aP.w;
          vec4 c = modelViewMatrix * vec4(aP.xyz, 1.);
          // el cuadrado mira a la cámara desde el centro de la bola (corrige la deformación de los bordes)
          vec3 f = normalize(-c.xyz), r = normalize(cross(vec3(0., 1., 0.), f)), u = cross(f, r);
          vV = c.xyz + (r * vQ.x + u * vQ.y) * aP.w;
          gl_Position = aP.w < .0004 ? vec4(0., 0., 9., 1.) : projectionMatrix * vec4(vV, 1.);
        }`,
      fragmentShader: /* glsl */ `
        varying vec2 vQ; varying vec3 vC; varying vec3 vV; varying float vR;
        uniform mat4 projectionMatrix; uniform vec3 uSteel, uSig, uKey, uAmb; uniform vec2 uCue;
        float box(vec3 d, vec3 c, vec2 s, float b){ vec3 x = normalize(cross(vec3(0., 1., 0.), c)), y = cross(c, x); float k = dot(d, c); vec2 p = vec2(dot(d, x), dot(d, y)) / max(k, .001);
          vec2 e = smoothstep(s + b, s - b, abs(p)); return step(0., k) * e.x * e.y; }
        void main(){
          float r2 = dot(vQ, vQ), w = fwidth(r2) + 1e-5; float a = 1. - smoothstep(1. - w, 1. + w * .5, r2); if (a < .03) discard;
          vec3 f = normalize(-vV), r = normalize(cross(vec3(0., 1., 0.), f)), u = cross(f, r);
          float z = sqrt(max(0., 1. - r2)); vec3 n = normalize(r * vQ.x + u * vQ.y + f * z);
          vec3 v = f, d = reflect(-v, n);
          // plató: cielo tenue, un panel grande arriba a la izquierda, una tira a la derecha
          float sky = smoothstep(-.6, 1., d.y);
          vec3 env = mix(vec3(.012, .02, .034), vec3(.16, .22, .31), sky * sky);
          env += vec3(1., 1.02, 1.06) * box(d, normalize(vec3(-.62, .68, .5)), vec2(.62, .42), .22) * 3.1;
          env += vec3(.8, .95, 1.15) * box(d, normalize(vec3(.94, .12, -.3)), vec2(.16, .9), .12) * 1.7;
          float fr = pow(1. - max(0., dot(n, v)), 5.);
          float key = max(0., dot(n, uKey) * .72 + .28);
          vec3 base = uSteel * vC.y;
          vec3 c = base * (env * .78 + uAmb * .34 + key * .36) + env * fr * .5 * vC.y;
          c *= mix(.42, 1., smoothstep(-1., .35, n.y));               // la bola de al lado tapa por abajo
          c = mix(c, uSig * (.22 + key * .75 + env.g * .4), vC.x);
          c += uSig * vC.z * (.55 + .45 * z);
          float vis = 1. - smoothstep(uCue.x, uCue.y, length(vV));
          vec4 q = projectionMatrix * vec4(vV + f * z * vR, 1.);
          gl_FragDepth = clamp(q.z / q.w * .5 + .5, 0., 1.);
          #ifdef MSAA
          a = sqrt(a);                                                // la cobertura ya pone la otra mitad
          #endif
          gl_FragColor = vec4(c * vis, vis) * a;
        }`,
      // con antialias por muestras, el borde sale de la cobertura y no importa el orden en que se dibujen; sin él, por mezcla
      defines: msaa ? { MSAA: "" } : {},
      alphaToCoverage: msaa,
      blending: msaa ? NoBlending : CustomBlending,
      blendEquation: AddEquation,
      blendSrc: OneFactor,
      blendDst: OneMinusSrcAlphaFactor,
      transparent: false,
      depthWrite: true,
      depthTest: true,
    });
    this.mesh = new Mesh(g, m);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 5;
  }

  /** Cambia de figura: cada bola guarda de dónde viene y sale con un pequeño retraso, de izquierda a derecha. */
  depart() {
    this.jump = true;
  }

  /** Coloca sin vuelo (primer fotograma e imágenes). */
  settle() {
    const { p, c } = this.slots;
    this.off.fill(0);
    this.vel.fill(0);
    this.now.set(p);
    this.tint.set(c);
    this.jump = false;
    this.since = 99;
    this.upload();
  }

  /** Aparta las bolas que caen cerca del rayo del puntero. */
  push(o: Vector3, d: Vector3, reach: number, force: number) {
    const { now, vel } = this;
    for (let i = 0; i < this.n; i++) {
      const j = i * 4;
      const x = now[j] - o.x;
      const y = now[j + 1] - o.y;
      const z = now[j + 2] - o.z;
      const k = x * d.x + y * d.y + z * d.z;
      const qx = x - d.x * k;
      const qy = y - d.y * k;
      const qz = z - d.z * k;
      const r2 = qx * qx + qy * qy + qz * qz;
      if (r2 > reach * reach || now[j + 3] < 0.001) continue;
      const r = Math.sqrt(r2) + 1e-4;
      const f = (force * (1 - r / reach) ** 2) / r;
      vel[i * 3] += qx * f;
      vel[i * 3 + 1] += qy * f;
      vel[i * 3 + 2] += qz * f;
      this.calm = false;
    }
  }

  step(dt: number, stiff = 15) {
    const { now, off, vel, tint, delay, rand, n } = this;
    const { p, c } = this.slots;
    if (this.jump) {
      this.jump = false;
      this.since = 0;
      this.calm = false;
      for (let i = 0; i < n; i++) {
        const j = i * 4;
        const k = i * 3;
        // las que no se ven (radio 0) salen ya desde su sitio
        const gone = now[j + 3] < 0.0006 || p[j + 3] < 0.0006;
        const dx = gone ? 0 : now[j] - p[j];
        const dy = gone ? 0 : now[j + 1] - p[j + 1];
        const dz = gone ? 0 : now[j + 2] - p[j + 2];
        off[k] = dx;
        off[k + 1] = dy;
        off[k + 2] = dz;
        const far = Math.min(6, Math.sqrt(dx * dx + dy * dy + dz * dz));
        vel[k] += rand[k] * far * 0.5;
        vel[k + 1] += rand[k + 1] * far * 0.5 + far * 0.35;
        vel[k + 2] += rand[k + 2] * far * 0.8;
        delay[i] = 0.05 + Math.max(0, Math.min(1, (p[j] + 6) / 12)) * 0.34 + Math.abs(rand[k]) * 0.16;
      }
    }
    this.since += dt;
    const flying = this.since < 3;
    const kr = 1 - Math.exp(-dt * 5);
    if (!this.calm) {
      let left = 0;
      const h = Math.min(dt, 0.034);
      for (let i = 0; i < n; i++) {
        const k = i * 3;
        const w = flying ? Math.min(1, Math.max(0.03, (this.since - delay[i]) / 0.5)) : 1;
        const s = stiff * w;
        const dmp = 2 * Math.sqrt(s) * 0.92;
        for (let q = k; q < k + 3; q++) {
          vel[q] += (-off[q] * s - vel[q] * dmp) * h;
          off[q] += vel[q] * h;
          left += Math.abs(off[q]);
        }
      }
      if (left / n < 0.0004 && !flying) {
        off.fill(0);
        vel.fill(0);
        this.calm = true;
      }
    }
    for (let i = 0; i < n; i++) {
      const j = i * 4;
      const k = i * 3;
      now[j] = p[j] + off[k];
      now[j + 1] = p[j + 1] + off[k + 1];
      now[j + 2] = p[j + 2] + off[k + 2];
      if (flying) {
        // en vuelo no se quedan en nada: guardan cuerpo hasta que están cerca de su sitio
        const away = Math.min(1, (Math.abs(off[k]) + Math.abs(off[k + 1]) + Math.abs(off[k + 2])) * 0.7);
        const body = p[j + 3] > 0.0006 ? Math.max(p[j + 3], 0.046 * away) : 0;
        now[j + 3] += (body - now[j + 3]) * kr;
        tint[k] += (c[k] - tint[k]) * kr;
        tint[k + 1] += (c[k + 1] - tint[k + 1]) * kr;
        tint[k + 2] += (c[k + 2] - tint[k + 2]) * kr;
      } else {
        now[j + 3] = p[j + 3];
        tint[k] = c[k];
        tint[k + 1] = c[k + 1];
        tint[k + 2] = c[k + 2];
      }
    }
    this.upload();
  }

  private upload() {
    this.aP.needsUpdate = true;
    this.aC.needsUpdate = true;
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}
export type { PerspectiveCamera };
