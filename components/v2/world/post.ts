import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DepthTexture,
  GLSL3,
  HalfFloatType,
  LinearFilter,
  Matrix4,
  Mesh,
  NearestFilter,
  type Object3D,
  OrthographicCamera,
  type PerspectiveCamera,
  RawShaderMaterial,
  Scene,
  type Texture,
  UnsignedIntType,
  Vector2,
  type WebGLRenderer,
  WebGLRenderTarget,
} from "three";

const VERT = /* glsl */ `precision highp float; in vec3 position; out vec2 vUv; void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }`;
const HASH = /* glsl */ `float h(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }`;

/**
 * Postproceso propio y corto. Primero compone la escena (que viene con su transparencia) sobre el fondo de plató, con la
 * oclusión de los contactos en los equipos que pueden; después una cadena de reducciones sirve a la vez para el brillo y para
 * el desenfoque de lo que no está en foco, y al final va la curva de película y un grano que evita el bandeado del azul.
 */
export class Post {
  private levels: WebGLRenderTarget[] = [];
  private ups: WebGLRenderTarget[] = [];
  readonly main: WebGLRenderTarget;
  private flat: WebGLRenderTarget;
  private ao: WebGLRenderTarget | null = null;
  private scene = new Scene();
  private cam = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private tri: Mesh;
  private down: RawShaderMaterial;
  private up: RawShaderMaterial;
  private occ: RawShaderMaterial | null = null;
  private comp: RawShaderMaterial;
  private out: RawShaderMaterial;
  private n: number;

  constructor(
    private r: WebGLRenderer,
    samples: number,
    levels: number,
    /** oclusión de contacto y desenfoque de lo que no está en foco */
    public fine: boolean,
  ) {
    this.n = levels;
    const opt = { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false } as const;
    const depth = fine ? new DepthTexture(4, 4, UnsignedIntType) : null;
    if (depth) depth.minFilter = depth.magFilter = NearestFilter;
    this.main = new WebGLRenderTarget(4, 4, { ...opt, depthBuffer: true, samples, ...(depth ? { depthTexture: depth } : {}) });
    this.flat = new WebGLRenderTarget(4, 4, opt);
    for (let i = 0; i < levels; i++) this.levels.push(new WebGLRenderTarget(4, 4, opt));
    for (let i = 0; i < levels - 1; i++) this.ups.push(new WebGLRenderTarget(4, 4, opt));
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    const mk = (fragmentShader: string, uniforms: RawShaderMaterial["uniforms"]) =>
      new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: VERT, fragmentShader, uniforms, depthTest: false, depthWrite: false });
    if (fine) {
      this.ao = new WebGLRenderTarget(4, 4, { ...opt });
      this.occ = mk(
        /* glsl */ `precision highp float; precision highp sampler2D; in vec2 vUv; out vec4 o; uniform sampler2D z; uniform mat4 PI; uniform vec2 px; uniform float R, S;
        ${HASH}
        vec3 at(vec2 uv){ float d = texture(z, uv).r; vec4 p = PI * vec4(uv * 2. - 1., d * 2. - 1., 1.); return p.xyz / p.w; }
        void main(){
          float d = texture(z, vUv).r; if (d > .99999) { o = vec4(1.); return; }
          vec3 P = at(vUv), N = normalize(cross(dFdx(P), dFdy(P)));
          float a0 = h(gl_FragCoord.xy) * 6.283, s = 0.; float rad = S * R / -P.z;
          for (int i = 0; i < 11; i++) { float k = (float(i) + .5) / 11.; float a = a0 + k * 13.8; vec2 q = vec2(cos(a), sin(a)) * k * rad;
            vec3 v = at(vUv + q * vec2(px.x / px.y, 1.)) - P; float vv = dot(v, v); float f = max(0., R * R - vv) / (R * R); s += f * f * max(0., dot(v, N) - .012) / (sqrt(vv) + .02); }
          o = vec4(clamp(1. - s / 11. * 2.1, 0., 1.)); }`,
        { z: { value: depth }, PI: { value: new Matrix4() }, px: { value: new Vector2() }, R: { value: 0.42 }, S: { value: 1 } },
      );
    }
    this.comp = mk(
      /* glsl */ `precision highp float; precision highp sampler2D; in vec2 vUv; out vec4 o; uniform sampler2D t, ao; uniform float uAO, asp; uniform vec2 aopx, uLight; uniform vec3 A, B, C;
      void main(){
        vec4 c = texture(t, vUv);
        if (uAO > .5) { float a = 0.; for (int i = 0; i < 4; i++) a += texture(ao, vUv + (vec2(i & 1, i >> 1) * 2. - 1.) * aopx).r; c.rgb *= mix(.12, 1., a * .25); }
        // fondo de plató: azul noche con una luz ancha detrás de la figura
        float g = smoothstep(0., 1.05, length((vUv - uLight) * vec2(asp * .62, 1.)));
        vec3 bg = mix(C, mix(B, A, smoothstep(.1, 1., vUv.y)), g);
        o = vec4(c.rgb + bg * (1. - c.a), 1.); }`,
      { t: { value: null }, ao: { value: null }, uAO: { value: fine ? 1 : 0 }, asp: { value: 1 }, aopx: { value: new Vector2() }, uLight: { value: new Vector2(0.7, 0.5) }, A: { value: new Color("#080e17") }, B: { value: new Color("#060a11") }, C: { value: new Color("#111a26") } },
    );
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
      /* glsl */ `precision highp float; precision highp sampler2D; in vec2 vUv; out vec4 o;
      uniform sampler2D t, bl, b1, b2, z; uniform float uBloom, uFocus, uRange, uDof, uTime, uExp, uGrain, n, f;
      ${HASH}
      vec3 film(vec3 x){ // AgX aproximado
        const mat3 A = mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104);
        const mat3 B = mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);
        x = A * max(x, vec3(1e-6)); x = clamp((log2(x) + 12.47393) / (4.026069 + 12.47393), 0., 1.);
        vec3 x2 = x*x, x4 = x2*x2; x = 15.5*x4*x2 - 40.14*x4*x + 31.96*x4 - 6.868*x2*x + .4298*x2 + .1191*x - .00232;
        float l = dot(x, vec3(.2126,.7152,.0722)); x = l + 1.18 * (x - l); return B * x; }
      void main(){
        vec3 c = texture(t, vUv).rgb;
        if (uDof > .0) { float d = texture(z, vUv).r; float v = n * f / (f - d * (f - n)); float k = d > .99999 ? 0. : smoothstep(.0, 1., (abs(v - uFocus) - uRange * .42) / (uRange * 1.7)) * uDof;
          c = mix(c, texture(b1, vUv).rgb, smoothstep(0., .5, k)); c = mix(c, texture(b2, vUv).rgb, smoothstep(.5, 1., k)); }
        c += texture(bl, vUv).rgb * uBloom;
        c = film(c * uExp); c = mix(c, c * c * (3. - 2. * c), .34);
        c += (h(gl_FragCoord.xy + fract(uTime * 7.13) * 311.) + h(gl_FragCoord.xy * 1.7 + fract(uTime * 3.7) * 97.) - 1.) * uGrain;
        o = vec4(clamp(c, 0., 1.), 1.); }`,
      {
        t: { value: null }, bl: { value: null }, b1: { value: null }, b2: { value: null }, z: { value: depth }, n: { value: 1 }, f: { value: 100 },
        uBloom: { value: 0.07 }, uFocus: { value: 30 }, uRange: { value: 5 }, uDof: { value: fine ? 0.85 : 0 }, uTime: { value: 0 }, uExp: { value: 1.55 }, uGrain: { value: 0.0075 },
      },
    );
    this.tri = new Mesh(g, this.down);
    this.tri.frustumCulled = false;
    this.scene.add(this.tri);
  }

  /** Para equipos que no llegan: sin oclusión ni desenfoque. No tiene vuelta. */
  simplify() {
    this.fine = false;
    this.comp.uniforms.uAO.value = 0;
    this.out.uniforms.uDof.value = 0;
  }

  /** Dónde está el foco (distancia), cuánto fondo tiene la figura y dónde cae la luz del fondo (en pantalla, 0 a 1). */
  set(focus: number, range: number, lx: number, ly: number) {
    this.out.uniforms.uFocus.value = focus;
    this.out.uniforms.uRange.value = range;
    this.comp.uniforms.uLight.value.set(lx, ly);
  }

  resize(w: number, h: number) {
    this.main.setSize(w, h);
    this.flat.setSize(w, h);
    this.ao?.setSize(Math.max(2, w >> 1), Math.max(2, h >> 1));
    this.occ?.uniforms.px.value.set(1 / w, 1 / h);
    this.comp.uniforms.aopx.value.set(2 / w, 2 / h);
    this.comp.uniforms.asp.value = w / h;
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

  render(scene: Scene, camera: PerspectiveCamera, time: number) {
    const r = this.r;
    r.setRenderTarget(this.main);
    r.clear();
    r.render(scene, camera);
    if (this.fine && this.occ && this.ao) {
      this.occ.uniforms.PI.value.copy(camera.projectionMatrixInverse);
      this.occ.uniforms.S.value = camera.projectionMatrix.elements[5] * 0.5;
      this.pass(this.occ, this.ao);
      this.comp.uniforms.ao.value = this.ao.texture;
    }
    this.comp.uniforms.t.value = this.main.texture;
    this.pass(this.comp, this.flat);
    let src: Texture = this.flat.texture;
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
    u.n.value = camera.near;
    u.f.value = camera.far;
    u.t.value = this.flat.texture;
    u.bl.value = low;
    u.b1.value = this.levels[0].texture;
    u.b2.value = this.levels[1].texture;
    u.uTime.value = time;
    this.pass(this.out, null);
  }

  /** Las pasadas propias, en el orden en que se usan. */
  get passes() {
    return [this.occ, this.comp, this.down, this.up, this.out].filter((m) => m !== null);
  }

  /**
   * Compila en paralelo un trozo de la escena o una pasada propia, sin esperar a que acabe. Se hace apuntando al mismo destino
   * en el que se va a dibujar: three guarda un programa por espacio de color, y si no, compila otro que no se usa.
   */
  compile(what: Object3D | RawShaderMaterial, camera: PerspectiveCamera, scene: Scene): Promise<unknown> {
    this.r.setRenderTarget(this.main);
    const job = what instanceof RawShaderMaterial ? this.r.compileAsync(new Mesh(this.tri.geometry, what), camera) : this.r.compileAsync(what, camera, scene);
    this.r.setRenderTarget(null);
    return job.catch(() => {});
  }

  /** Dibuja la escena en una esquina de 2 × 2 píxeles que nadie ve: la gráfica prepara lo que le falta con el mismo formato que usará luego. */
  prime(scene: Scene, camera: PerspectiveCamera) {
    this.main.scissor.set(0, 0, 2, 2);
    this.main.scissorTest = true;
    this.r.setRenderTarget(this.main);
    this.r.render(scene, camera);
    this.main.scissor.set(0, 0, this.main.width, this.main.height);
    this.main.scissorTest = false;
    this.r.setRenderTarget(null);
  }

  /** Lo mismo con una pasada. La última va al lienzo, que tiene otro formato. */
  primePass(m: RawShaderMaterial) {
    const to = m === this.out ? null : this.flat;
    if (to) {
      to.scissor.set(0, 0, 2, 2);
      to.scissorTest = true;
    } else {
      this.r.setScissor(0, 0, 2, 2);
      this.r.setScissorTest(true);
    }
    this.pass(m, to);
    if (to) {
      to.scissor.set(0, 0, to.width, to.height);
      to.scissorTest = false;
      this.r.setRenderTarget(null);
    } else this.r.setScissorTest(false);
  }

  dispose() {
    this.main.depthTexture?.dispose();
    this.main.dispose();
    this.flat.dispose();
    this.ao?.dispose();
    [...this.levels, ...this.ups].forEach((t) => t.dispose());
    this.tri.geometry.dispose();
    [this.down, this.up, this.comp, this.out].forEach((m) => m.dispose());
    this.occ?.dispose();
  }
}
