"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/prefs";
import { inPage } from "./dom";
import photoMarks from "./marks.json";
import { live as liveStore, pages } from "./page";
import { poster } from "./Poster";
import { type MarkId, MARKS } from "./stops";
import { Track } from "./track";
import type { World } from "./world/engine";

const idle = (cb: () => void, timeout = 1200) => {
  const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
  if (w.requestIdleCallback) w.requestIdleCallback(cb, { timeout });
  else window.setTimeout(cb, 120);
};
const portraitNow = () => window.innerWidth / window.innerHeight < 0.95;

/**
 * ?3d fuerza el 3D en directo (?3d=alta o ?3d=ligera, además, su nivel) y ?foto las fotos: para revisarlo en cualquier equipo.
 * Se lee al entrar y vale para toda la visita, aunque al cambiar de página la dirección ya no lo lleve.
 */
const ENTRY = typeof window === "undefined" ? "" : window.location.search;
const FORCED = /[?&]3d\b/.test(ENTRY);

/** Si este equipo ya no pudo con el 3D, en esta visita no se vuelve a intentar (al cambiar de idioma, por ejemplo). */
const KEY = "v2:fotos";
const gave = () => {
  try {
    return !FORCED && sessionStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
};
const remember = () => {
  try {
    sessionStorage.setItem(KEY, "1");
  } catch {}
};

/** Una foto en su parada. La primera de la página ya está puesta, en el HTML (Poster): al volver a ella solo se retiran las demás. */
interface Shot {
  id: string;
  first: boolean;
  portrait: boolean;
  /** para no confundir dos pasos por la misma parada */
  n: number;
}

/** Qué gráfica hay: ninguna que sirva, una integrada (menos píxeles) o una dedicada. */
function gpu(): "no" | "integrada" | "dedicada" {
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2", { failIfMajorPerformanceCaveat: !FORCED });
    // el iPhone solo tiene la de media precisión, que es la que usa el motor
    if (!gl || !(gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"))) return "no";
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const name = String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    if (/swiftshader|llvmpipe|basic render|software/i.test(name)) return FORCED ? "dedicada" : "no";
    return /intel|iris|uhd|mali|adreno|powervr|radeon\(tm\) graphics|vega \d/i.test(name) ? "integrada" : "dedicada";
  } catch {
    return "no";
  }
}

/**
 * El fondo de toda la v2. Vive en el layout: al pasar de una página a otra no se desmonta, y las bolas vuelan a la figura
 * nueva. Primero se ve una foto (Poster, en el HTML de cada página) y, cuando el navegador está libre, el 3D en directo.
 * Sin WebGL2, con movimiento reducido, con ahorro de datos o si el equipo no llega, se quedan las fotos, una por parada,
 * y no se descarga nada más.
 */
export function Stage({ marks }: { marks: Record<MarkId, string> }) {
  const tags = useRef<Partial<Record<MarkId, HTMLSpanElement | null>>>({});
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const [live, setLive] = useState(false);
  /** el 3D ya ha entrado del todo: hasta entonces la foto sigue debajo, o en su lugar asomaría la de la portada */
  const [covered, setCovered] = useState(false);
  /** ¿se está quedando en fotos? (null: aún no se sabe) */
  const live3d = useRef<boolean | null>(null);
  /** Las fotos, de abajo arriba: la de antes aguanta debajo mientras entra la nueva. Sin ella, en cada cambio asomaría la de la portada. */
  const [shots, setShots] = useState<Shot[]>([]);
  const shown = shots.at(-1) ?? null;
  const [gaveUp, setGaveUp] = useState(false);
  /** el sistema puede quitarle la gráfica a la página (el iPhone lo hace en segundo plano): se vuelve a montar una vez */
  const [round, setRound] = useState(0);

  // qué foto toca: siempre, haya 3D o no
  useEffect(() => {
    let raf = 0;
    let prev = -1;
    let count = 0;
    let foot = inPage("[data-foot]").at(0);
    let lift = 0;
    const read = () => {
      raf = 0;
      const n = track.ids.length;
      if (!n) return setShots([]); // una página sin figuras
      const u = track.at(window.scrollY);
      // el pie, al entrar, empuja la figura hacia arriba en vez de taparla
      if (foot && (lift || u > n - 2)) {
        const f = foot.getBoundingClientRect();
        const now = Math.round(Math.min(f.height, Math.max(0, window.innerHeight - f.top)));
        if (now !== lift) box.current!.style.transform = (lift = now) ? `translateY(${-now}px)` : "";
      }
      const near = Math.round(u);
      // en un móvil el texto pasa por encima de la figura: mientras pasa, sin rótulos que se le crucen
      const under = portraitNow() && track.past(window.scrollY, near) > 0.2;
      if (under !== box.current!.hasAttribute("data-under")) box.current!.toggleAttribute("data-under", under);
      if (near !== prev) {
        prev = near;
        const next: Shot = { id: track.ids[near], first: near === 0, portrait: portraitNow(), n: ++count };
        setShots((s) => {
          const last = s.at(-1);
          return last && last.id === next.id && last.first === next.first && last.portrait === next.portrait ? s : [...s.slice(-2), next];
        });
        // en modo foto, la siguiente se va trayendo para que no parpadee
        const after = track.ids[near + 1];
        if (after && live3d.current === false) new Image().src = poster(after, portraitNow());
      }
    };
    const ask = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    const track = new Track(() => {
      prev = -1;
      ask();
    });
    read();
    window.addEventListener("scroll", ask, { passive: true });
    const off = pages.subscribe(() => {
      prev = -1;
      foot = inPage("[data-foot]").at(0);
      if (lift) box.current!.style.transform = "";
      lift = 0;
      track.measure();
      read();
    });
    return () => {
      off();
      window.removeEventListener("scroll", ask);
      cancelAnimationFrame(raf);
      track.stop();
    };
  }, []);

  // las de debajo se quitan cuando la nueva ya ha entrado
  useEffect(() => {
    if (shots.length < 2) return;
    const t = window.setTimeout(() => setShots((s) => s.slice(-1)), 800);
    return () => window.clearTimeout(t);
  }, [shots]);

  // el 3D en directo
  useEffect(() => {
    const el = canvas.current;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (!el || reduced || gaveUp || gave() || conn?.saveData || matchMedia("(forced-colors: active)").matches || /[?&]foto\b/.test(ENTRY)) {
      live3d.current = !!conn?.saveData; // con ahorro de datos, nada por adelantado
      return;
    }
    let dead = false;
    let world: World | null = null;
    let track: Track | null = null;
    let ready = false;
    let cover = 0;
    const show = (on: boolean) => {
      setLive(on);
      liveStore.set(on);
      window.clearTimeout(cover);
      if (on) cover = window.setTimeout(() => setCovered(true), 1000);
      else setCovered(false);
    };
    /** la página a la que se está yendo, por si se cambia otra vez antes de llegar */
    let turn = 0;
    const off: (() => void)[] = [];

    const boot = async () => {
      if (dead || !inPage("[data-stop]").length) return;
      const card = gpu();
      live3d.current = card !== "no";
      if (card === "no") return;
      const engine = await import("./world/engine").catch(() => null);
      if (dead) return;
      if (!engine) return setGaveUp(true); // sin red, o la web se ha actualizado mientras se leía
      const nav = navigator as Navigator & { deviceMemory?: number };
      const touch = matchMedia("(hover: none), (pointer: coarse)").matches;
      const level = /[?&]3d=(alta|ligera)\b/.exec(ENTRY)?.[1];
      const low = level ? level === "ligera" : touch || window.innerWidth < 820 || (nav.deviceMemory ?? 8) <= 4 || (nav.hardwareConcurrency ?? 8) <= 4;
      let w: World;
      try {
        w = new engine.World({ canvas: el, tier: low ? "low" : "high" });
      } catch {
        return setGaveUp(true);
      }
      world = w;
      const size = () => {
        const W = el.clientWidth;
        const H = el.clientHeight;
        const cap = Math.sqrt((low ? 1.15e6 : card === "integrada" ? 1.7e6 : 2.9e6) / (W * H));
        w.resize(W, H, Math.max(0.75, Math.min(window.devicePixelRatio || 1, low ? 1.6 : 1.8, cap)));
      };
      size();
      track = new Track(() => {
        w.target = track!.at(window.scrollY);
      });
      // con una sección que tapa toda la pantalla no hay nada que dibujar
      let covers = inPage("[data-cover]");
      const hidden = () => document.hidden || covers.some((c) => {
        const r = c.getBoundingClientRect();
        return r.top <= 0 && r.bottom >= window.innerHeight;
      });
      const go = () => {
        w.target = track!.at(window.scrollY);
        if (!ready) return;
        if (hidden()) {
          w.stop();
          w.u = w.target; // al salir del papel ya está en su sitio: solo se ve formarse la figura
        } else w.start();
      };
      await w.route(track.ids, track.at(window.scrollY));
      if (dead) return;
      await w.warm(() => track!.at(window.scrollY));
      if (dead) return;
      if (w.renderer.getContext().isContextLost()) return setGaveUp(true);
      // el resto de figuras, de una en una y empezando por las cercanas
      const next = async () => {
        if (!dead && (await w.buildNext())) idle(next);
      };
      box.current!.dataset.tier = low ? "low" : "high";
      const at: Partial<Record<MarkId, string>> = {};
      w.onMark = (id, x, y, show) => {
        const tag = tags.current[id];
        const key = show ? `${(x * el.clientWidth).toFixed(1)}px,${(y * el.clientHeight).toFixed(1)}px,${show.toFixed(2)}` : "0";
        if (!tag || at[id] === key) return;
        at[id] = key;
        if (show) tag.style.transform = `translate(${key.split(",").slice(0, 2).join(",")})`;
        tag.style.opacity = String(show);
      };
      w.onQuality = (q) => {
        box.current?.setAttribute("data-quality", q);
        if (q !== "still" || FORCED) return;
        remember();
        setGaveUp(true);
      };
      const on = (target: Window | Document, type: string, fn: EventListener, o?: AddEventListenerOptions) => {
        target.addEventListener(type, fn, o);
        off.push(() => target.removeEventListener(type, fn));
      };
      on(window, "scroll", go, { passive: true });
      let W0 = el.clientWidth;
      let H0 = el.clientHeight;
      on(window, "resize", () => {
        // la barra del móvil cambia el alto a cada rato: el lienzo mide 100lvh y no se entera
        if (el.clientWidth === W0 && Math.abs(el.clientHeight - H0) < 2) return;
        W0 = el.clientWidth;
        H0 = el.clientHeight;
        size();
      });
      if (!touch) {
        on(window, "pointermove", ((e: PointerEvent) => w.pointer((e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2)) as EventListener, { passive: true });
        on(document, "pointerleave", () => w.pointer(0, 0, false));
      }
      on(document, "visibilitychange", go);
      on(window, "pagehide", () => w.stop());
      el.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
        if (dead) return; // la suelta la propia página al desmontar
        if (round) return setGaveUp(true);
        const again = () => {
          if (document.hidden) return;
          document.removeEventListener("visibilitychange", again);
          setRound(1);
        };
        w.stop();
        show(false); // mientras tanto, la foto
        document.addEventListener("visibilitychange", again);
        off.push(() => document.removeEventListener("visibilitychange", again));
        again();
      });
      const enter = async () => {
        const mine = ++turn;
        track!.measure();
        covers = inPage("[data-cover]");
        if (!track!.ids.length) return w.stop(); // una página sin figuras
        await w.route(track!.ids, track!.at(window.scrollY));
        if (dead || mine !== turn) return;
        go();
        idle(next, 2500);
      };
      off.push(pages.subscribe(() => void enter()));
      // con el ratón sobre el enlace de un proyecto, su figura se va trayendo
      on(document, "pointerover", ((e: PointerEvent) => {
        const a = (e.target as Element).closest?.<HTMLElement>("a[data-figure]");
        if (a) w.hint(a.dataset.figure!);
      }) as EventListener, { passive: true });
      ready = true;
      go();
      show(true);
      idle(next, 2500);
    };

    const start = () => idle(() => void boot());
    if (document.readyState === "complete") start();
    else {
      window.addEventListener("load", start, { once: true });
      off.push(() => window.removeEventListener("load", start));
    }
    return () => {
      dead = true;
      off.forEach((f) => f());
      track?.stop();
      show(false);
      world?.dispose();
    };
  }, [reduced, gaveUp, round]);

  return (
    <div className="stage" aria-hidden="true" data-live={live ? "" : undefined} ref={box}>
      {covered
        ? null
        : shots
            .filter((s) => !s.first)
            .map((s) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={s.n} src={poster(s.id, s.portrait)} alt="" width={s.portrait ? 828 : 1920} height={s.portrait ? 1792 : 1200} data-on={s === shown ? "" : undefined} data-out={shown?.first ? "" : undefined} />
            ))}
      <canvas ref={canvas} key={reduced || gaveUp ? "off" : `on${round}`} />
      {live ? (
        <div className="marks">
          {(Object.keys(MARKS) as MarkId[]).map((m) => (
            <span key={m} ref={(n) => void (tags.current[m] = n)} data-mark={m} style={{ opacity: 0 }}>
              <b>{marks[m]}</b>
            </span>
          ))}
        </div>
      ) : (
        // en las fotos, los rótulos van en el sitio que calculó el script que las hizo
        (["h", "v"] as const).map((o) => (
          <div key={o} className={`marks marks-${o}`} data-stop-id={shown?.id}>
            {(photoMarks as unknown as Record<string, Record<"h" | "v", [string, number, number][]>>)[shown?.id ?? ""]?.[o].map(([m, x, y]) => (
              <span key={m} data-mark={m} style={{ left: `${x}%`, top: `${y}%` }}>
                <b>{marks[m as MarkId]}</b>
              </span>
            ))}
          </div>
        ))
      )}
    </div>
  );
}
