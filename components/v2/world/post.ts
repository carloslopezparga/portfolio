import {
  BufferAttribute,
  BufferGeometry,
  type Camera,
  HalfFloatType,
  LinearFilter,
  Mesh,
  OrthographicCamera,
  RawShaderMaterial,
  GLSL3,
  Scene,
  type Texture,
  Vector2,
  type WebGLRenderer,
  WebGLRenderTarget,
} from "three";

const VERT = /* glsl */ `precision highp float; in vec3 position; out vec2 vUv; void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }`;

/**
 * Postproceso propio y corto: una cadena de reducciones que sirve a la vez para el bloom (sin umbral: brilla lo que de
 * verdad es más luminoso) y para el desenfoque de maqueta (arriba y abajo). Después, curva de película, etalonaje, viñeta y
 * grano. Sale en una sola pasada final, así que cuesta poco también en un portátil.
 */
export class Post {
  private levels: WebGLRenderTarget[] = [];
  private ups: WebGLRenderTarget[] = [];
  readonly main: WebGLRenderTarget;
  private scene = new Scene();
  private cam = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private tri: Mesh;
  private down: RawShaderMaterial;
  private up: RawShaderMaterial;
  private out: RawShaderMaterial;
  private n: number;

  constructor(
    private r: WebGLRenderer,
    samples: number,
    levels: number,
  ) {
    this.n = levels;
    const opt = { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false } as const;
    this.main = new WebGLRenderTarget(4, 4, { ...opt, depthBuffer: true, samples });
    for (let i = 0; i < levels; i++) this.levels.push(new WebGLRenderTarget(4, 4, opt));
    for (let i = 0; i < levels - 1; i++) this.ups.push(new WebGLRenderTarget(4, 4, opt));
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    const mk = (fragmentShader: string, uniforms: RawShaderMaterial["uniforms"]) =>
      new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: VERT, fragmentShader, uniforms, depthTest: false, depthWrite: false });
    this.down = mk(
      /* glsl */ `precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D t; uniform vec2 px; uniform float k;
      vec3 s(vec2 d){ return min(texture(t, vUv + d * px).rgb, vec3(40.)); }
      void main(){ vec3 a = s(vec2(-1,-1)), b = s(vec2(1,-1)), c = s(vec2(-1,1)), d = s(vec2(1,1)), e = s(vec2(0));
        vec4 w = vec4(1.); if (k > .5) w = 1. / (1. + vec4(dot(a, vec3(.33)), dot(b, vec3(.33)), dot(c, vec3(.33)), dot(d, vec3(.33))));
        vec3 q = (a*w.x + b*w.y + c*w.z + d*w.w) / dot(w, vec4(1.)); o = vec4(mix(q, e, k > .5 ? .2 : .32), 1.); }`,
      { t: { value: null }, px: { value: new Vector2() }, k: { value: 0 } },
    );
    this.up = mk(
      /* glsl */ `precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D t, b; uniform vec2 px; uniform float w;
      void main(){ vec3 c = texture(t, vUv).rgb * 4.;
        c += (texture(t, vUv + px*vec2(-1,0)).rgb + texture(t, vUv + px*vec2(1,0)).rgb + texture(t, vUv + px*vec2(0,-1)).rgb + texture(t, vUv + px*vec2(0,1)).rgb) * 2.;
        c += texture(t, vUv + px*vec2(-1,-1)).rgb + texture(t, vUv + px*vec2(1,-1)).rgb + texture(t, vUv + px*vec2(-1,1)).rgb + texture(t, vUv + px*vec2(1,1)).rgb;
        o = vec4(mix(texture(b, vUv).rgb, c / 16., w), 1.); }`,
      { t: { value: null }, b: { value: null }, px: { value: new Vector2() }, w: { value: 0.62 } },
    );
    this.out = mk(
      /* glsl */ `precision highp float; in vec2 vUv; out vec4 o;
      uniform sampler2D t, bl, b1, b2; uniform float uBloom, uTilt, uFocus, uTime, uVig, uExp, uGrain; uniform vec2 res;
      float h(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      vec3 film(vec3 x){ // AgX aproximado: los naranjas no se queman a amarillo
        const mat3 A = mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104);
        const mat3 B = mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);
        x = A * max(x, vec3(1e-6)); x = clamp((log2(x) + 12.47393) / (4.026069 + 12.47393), 0., 1.);
        vec3 x2 = x*x, x4 = x2*x2; x = 15.5*x4*x2 - 40.14*x4*x + 31.96*x4 - 6.868*x2*x + .4298*x2 + .1191*x - .00232;
        float l = dot(x, vec3(.2126,.7152,.0722)); x = pow(x, vec3(1.06, 1.05, 1.02)) ; x = l + 1.32 * (x - l); return B * x; }
      void main(){
        vec3 c = texture(t, vUv).rgb;
        float d = abs(vUv.y - uFocus); float k = smoothstep(.2, .62, d) * uTilt;
        vec3 s1 = texture(b1, vUv).rgb, s2 = texture(b2, vUv).rgb; c = mix(c, s1, smoothstep(0., .4, k)); c = mix(c, s2, smoothstep(.4, 1., k));
        vec3 b = texture(bl, vUv).rgb; c = mix(c, b, uBloom); c += b * uBloom * .8;
        c *= uExp; vec2 v = (vUv - .5) * vec2(1., .86); c *= mix(1., smoothstep(.92, .22, length(v)), uVig);
        c = film(c); c = mix(c, c * c * (3. - 2. * c), .38); float l = dot(c, vec3(.2126,.7152,.0722)); c += mix(vec3(-.006, .0, .016), vec3(.014, .004, -.012), smoothstep(.05, .7, l));
        float g = h(gl_FragCoord.xy + fract(uTime * 7.13) * 311.) + h(gl_FragCoord.xy * 1.7 + fract(uTime * 3.7) * 97.) - 1.; c += g * uGrain;
        o = vec4(clamp(c, 0., 1.), 1.); }`,
      {
        t: { value: null }, bl: { value: null }, b1: { value: null }, b2: { value: null },
        uBloom: { value: 0.075 }, uTilt: { value: 0.75 }, uFocus: { value: 0.42 }, uTime: { value: 0 }, uVig: { value: 0.5 }, uExp: { value: 1.35 }, uGrain: { value: 0.012 }, res: { value: new Vector2() },
      },
    );
    this.tri = new Mesh(g, this.down);
    this.tri.frustumCulled = false;
    this.scene.add(this.tri);
  }

  set(p: Partial<{ bloom: number; tilt: number; focus: number; vig: number; exp: number; grain: number }>) {
    const u = this.out.uniforms;
    if (p.bloom !== undefined) u.uBloom.value = p.bloom;
    if (p.tilt !== undefined) u.uTilt.value = p.tilt;
    if (p.focus !== undefined) u.uFocus.value = p.focus;
    if (p.vig !== undefined) u.uVig.value = p.vig;
    if (p.exp !== undefined) u.uExp.value = p.exp;
    if (p.grain !== undefined) u.uGrain.value = p.grain;
  }

  resize(w: number, h: number) {
    this.main.setSize(w, h);
    let a = w;
    let b = h;
    for (let i = 0; i < this.n; i++) {
      a = Math.max(2, a >> 1);
      b = Math.max(2, b >> 1);
      this.levels[i].setSize(a, b);
      if (i < this.n - 1) this.ups[i].setSize(a, b);
    }
  }

  private pass(m: RawShaderMaterial, to: WebGLRenderTarget | null) {
    this.tri.material = m;
    this.r.setRenderTarget(to);
    this.r.render(this.scene, this.cam);
  }

  render(scene: Scene, camera: Camera, time: number) {
    const r = this.r;
    r.setRenderTarget(this.main);
    r.clear();
    r.render(scene, camera);
    let src: Texture = this.main.texture;
    let w = this.main.width;
    let h = this.main.height;
    for (let i = 0; i < this.n; i++) {
      this.down.uniforms.t.value = src;
      this.down.uniforms.px.value.set(1 / w, 1 / h);
      this.down.uniforms.k.value = i === 0 ? 1 : 0;
      this.pass(this.down, this.levels[i]);
      src = this.levels[i].texture;
      w = this.levels[i].width;
      h = this.levels[i].height;
    }
    let low: Texture = src;
    let lw = w;
    let lh = h;
    for (let i = this.n - 2; i >= 0; i--) {
      this.up.uniforms.t.value = low;
      this.up.uniforms.b.value = this.levels[i].texture;
      this.up.uniforms.px.value.set(1 / lw, 1 / lh);
      this.pass(this.up, this.ups[i]);
      low = this.ups[i].texture;
      lw = this.ups[i].width;
      lh = this.ups[i].height;
    }
    const u = this.out.uniforms;
    u.t.value = this.main.texture;
    u.bl.value = low;
    u.b1.value = this.levels[0].texture;
    u.b2.value = this.levels[1].texture;
    u.uTime.value = time;
    this.pass(this.out, null);
  }

  dispose() {
    this.main.dispose();
    [...this.levels, ...this.ups].forEach((t) => t.dispose());
    this.tri.geometry.dispose();
    [this.down, this.up, this.out].forEach((m) => m.dispose());
  }
}
