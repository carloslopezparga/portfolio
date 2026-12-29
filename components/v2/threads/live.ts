import type { Pair } from "./colors";
import { type Shape, Threads } from "./gl";
import { allowed, FORCED, stay } from "./mount";
import { onScreen } from "./project";
import { shapeOf } from "./shapes";
import { shotOf, stationOf } from "./stations";

/**
 * Las figuras en marcha. Todas comparten un reloj, y solo se dibujan las que se ven. Si el equipo no llega, primero se dibuja con
 * menos detalle y, si ni así, se quedan las imágenes; no se vuelve a intentar en toda la visita.
 */
type Draw = (now: number, dt: number) => void;
const running = new Set<Draw>();
/** para lo que hay que hacer cuando se pasa a imágenes, y cuando se baja el detalle */
const watching = new Set<(level: number) => void>();
let raf = 0;
let last = 0;
/** último gesto de quien visita: sin gestos, la mitad de fotogramas */
let touched = 0;
let started = 0;
/** milisegundos perdidos en fotogramas lentos, y cuántos han sido */
let debt = 0;
let late = 0;
/** 0, todo · 1, menos detalle · 2, imágenes */
let level = 0;

function lower() {
  if (++level > 1) stay();
  else document.documentElement.dataset.figs = "light";
  watching.forEach((f) => f(level));
}

/** Se cuenta el tiempo perdido, no los fotogramas. Ir a 30 por segundo no es ir mal: es lo que da un iPhone en ahorro de batería. */
function budget(now: number, ms: number) {
  if (FORCED || now - started < 1200) return;
  if (ms <= 40) {
    debt = Math.max(0, debt - ms * 0.5);
    if (!debt) late = 0;
    return;
  }
  debt += Math.min(ms, 1000);
  if (++late < 4 || debt < 1600) return;
  debt = late = 0;
  lower();
}

function loop(now: number) {
  raf = requestAnimationFrame(loop);
  const ms = Math.max(0, now - last);
  if (now - touched > 12000 && ms < 30) return;
  last = now;
  running.forEach((f) => f(now, Math.min(0.05, ms / 1000)));
  budget(now, ms);
}
const wake = () => (touched = performance.now());
function run(f: Draw) {
  if (running.has(f)) return;
  running.add(f);
  if (raf) return;
  if (!touched) for (const e of ["scroll", "pointermove", "touchstart", "keydown"]) window.addEventListener(e, wake, { passive: true });
  last = started = wake();
  debt = late = 0;
  raf = requestAnimationFrame(loop);
}
function stop(f: Draw) {
  running.delete(f);
  if (running.size || !raf) return;
  cancelAnimationFrame(raf);
  raf = 0;
}

export interface Options {
  id: string;
  n: number;
  colors: Pair;
  bg: string;
  /** de quién se escucha el puntero: la sección entera, si el texto va encima */
  host?: HTMLElement;
  /** los rótulos, en el orden de stations.ts */
  marks?: (HTMLElement | null)[];
  onLive: (on: boolean) => void;
  /** esta no se puede poner en marcha: hace falta su imagen */
  onStill: () => void;
}

const soft = (low: boolean, s: Shape): Shape => (low && s.form ? { ...s, threads: s.form === "proceso" ? 95 : s.threads, beads: Math.round(s.beads! * 0.6) } : s);

/** Una figura en marcha dentro de una caja; devuelve cómo quitarla. Se llega por mount.ts. */
export function live(box: HTMLElement, o: Options): () => void {
  const st = stationOf(o.id);
  let fig: Threads | null = null;
  let gone = false;
  let near = false;
  let seen = false;
  let busy = false;
  let lost = 0;
  /** empieza donde está la imagen: no se nota el cambio */
  let t = st.at ?? 8;
  let enter = 0;
  let aspect = 1;
  const at = { x: 0, y: 0, push: 0, want: 0, tx: 0, ty: 0 };
  const off: (() => void)[] = [];
  const low = matchMedia("(hover: none), (pointer: coarse)").matches || window.innerWidth < 820 || (navigator.hardwareConcurrency ?? 8) <= 4;

  const size = () => {
    if (!fig) return;
    const { clientWidth: w, clientHeight: h } = fig.canvas;
    if (!w || !h) return;
    aspect = w / h;
    const cap = Math.sqrt((low ? 1.3e6 : 3.2e6) / (w * h));
    fig.resize(w, h, Math.max(0.75, Math.min(window.devicePixelRatio || 1, 2, cap) * (level ? 0.72 : 1)));
  };
  const draw: Draw = (_, dt) => {
    if (!fig) return;
    t += dt;
    enter = Math.min(1, enter + dt * 1.1);
    const k = 1 - Math.exp(-dt * 5);
    at.push += (at.want - at.push) * k;
    at.want *= Math.exp(-dt * 1.6);
    at.tx += (at.x - at.tx) * k * 0.6;
    at.ty += (at.y - at.ty) * k * 0.6;
    Object.assign(fig.ptr, { x: at.x, y: at.y, push: at.push });
    const f = shotOf(st, aspect, t, { x: at.tx, y: at.ty });
    fig.draw(t, enter, f);
    if (st.marks && o.marks)
      st.marks.forEach(([, p], i) => {
        const el = o.marks![i];
        if (!el) return;
        const [x, y] = onScreen(p, f, aspect);
        el.style.left = `${(x * 100).toFixed(2)}%`;
        el.style.top = `${(y * 100).toFixed(2)}%`;
      });
  };

  const drop = () => {
    stop(draw);
    fig?.dispose();
    fig?.canvas.remove();
    fig = null;
  };
  /** El sistema le ha quitado la gráfica: se vuelve a montar una vez; a la segunda, su imagen. */
  const again = () => {
    if (++lost < 2) window.setTimeout(() => near && void make(), 400);
    else o.onStill();
  };
  /** La figura, lista para dibujar; o nada, si aquí no puede ser */
  const build = async (): Promise<Threads | null> => {
    const shape = await shapeOf(o.id, o.n).catch(() => null);
    if (gone || !near) return null;
    if (!shape) return (o.onStill(), null); // sin red, o la web se ha actualizado mientras se leía
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "high-performance", failIfMajorPerformanceCaveat: !FORCED });
    if (!gl) return (lower2(), null);
    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      if (gone || fig?.canvas !== canvas) return; // la suelta la propia página, o aún se estaba montando
      drop();
      o.onLive(false);
      again();
    });
    try {
      const it = new Threads(canvas, soft(low, shape), o.colors, o.bg);
      await it.ready();
      return it;
    } catch {
      if (gone) return null;
      if (gl.isContextLost()) again();
      else lower2();
      return null;
    }
  };
  const make = async () => {
    if (fig || busy || gone || !allowed()) return;
    busy = true;
    const next = await build();
    busy = false;
    if (!next) return;
    if (gone || !near || !allowed()) return next.dispose();
    fig = next;
    const { canvas } = fig;
    box.append(canvas);
    size();
    draw(0, 0);
    o.onLive(true);
    if (seen) run(draw);
  };
  /** este equipo no puede: imágenes, para todas y toda la visita */
  const lower2 = () => {
    level = 1;
    lower();
  };

  const wide = new IntersectionObserver(([e]) => {
    near = e.isIntersecting;
    if (near) void make();
    else {
      drop();
      o.onLive(false);
    }
  }, { rootMargin: "60% 0px" });
  const tight = new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen && fig) run(draw);
    else stop(draw);
  });
  const ro = new ResizeObserver(() => {
    size();
    if (fig && !running.has(draw)) draw(0, 0);
  });
  wide.observe(box);
  tight.observe(box);
  ro.observe(box);
  const onLevel = (l: number) => {
    if (l > 1) {
      drop();
      o.onLive(false);
    } else size();
  };
  watching.add(onLevel);

  if (!matchMedia("(hover: none), (pointer: coarse)").matches) {
    const host = o.host ?? box;
    const move = (e: PointerEvent) => {
      const r = (fig?.canvas ?? box).getBoundingClientRect();
      const [x, y] = [((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2];
      at.want = Math.min(0.075, at.want + Math.hypot(x - at.x, y - at.y) * 0.1);
      at.x = x;
      at.y = y;
    };
    const leave = () => (at.want = at.x = at.y = 0);
    host.addEventListener("pointermove", move, { passive: true });
    host.addEventListener("pointerleave", leave);
    off.push(() => (host.removeEventListener("pointermove", move), host.removeEventListener("pointerleave", leave)));
  }

  return () => {
    gone = true;
    watching.delete(onLevel);
    wide.disconnect();
    tight.disconnect();
    ro.disconnect();
    off.forEach((f) => f());
    drop();
    // si se han parado las animaciones, la caja sigue ahí: que enseñe su imagen
    o.onLive(false);
  };
}
