"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/prefs";
import { setStage, stageSays } from "./stage-bus";
import { Track } from "./track";
import type { World } from "./world/engine";
import { STATIONS, type StationId } from "./world/shots";

const poster = (id: StationId, portrait: boolean) => `/v2/maqueta/${id}-${portrait ? "v" : "h"}.webp`;
const idle = (cb: () => void, timeout = 1200) => {
  const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
  if (w.requestIdleCallback) w.requestIdleCallback(cb, { timeout });
  else window.setTimeout(cb, 120);
};
const portraitNow = () => window.innerWidth / window.innerHeight < 0.95;

/** ?3d fuerza la maqueta en directo y ?foto las fotos: para revisar las dos en cualquier equipo. */
const forced = () => /[?&]3d\b/.test(window.location.search);

/** Qué gráfica hay: ninguna que sirva, una integrada (menos píxeles) o una dedicada. */
function gpu(): "no" | "integrada" | "dedicada" {
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2", { failIfMajorPerformanceCaveat: !forced() });
    if (!gl || !gl.getExtension("EXT_color_buffer_float")) return "no";
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const name = String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    if (/swiftshader|llvmpipe|basic render|software/i.test(name)) return forced() ? "dedicada" : "no";
    return /intel|iris|uhd|mali|adreno|powervr|radeon\(tm\) graphics|vega \d/i.test(name) ? "integrada" : "dedicada";
  } catch {
    return "no";
  }
}

/**
 * El fondo de la página: primero una foto de la maqueta (está en el HTML y es lo primero que se ve) y, cuando el
 * navegador está libre, la maqueta en 3D. Sin WebGL2, con movimiento reducido, con ahorro de datos o si el equipo no llega,
 * se quedan las fotos, una por parada, y no se descarga nada más.
 */
export function Stage() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const [live, setLive] = useState(false);
  const [shown, setShown] = useState<{ id: StationId; portrait: boolean } | null>(null);
  const [gaveUp, setGaveUp] = useState(false);

  // fotos y barra de progreso: siempre, haya 3D o no
  useEffect(() => {
    const root = document.documentElement;
    let raf = 0;
    let prev = -1;
    const read = () => {
      raf = 0;
      const u = track.at(window.scrollY);
      root.style.setProperty("--u", (u / (STATIONS.length - 1)).toFixed(4));
      const near = Math.round(u);
      if (near !== prev) {
        prev = near;
        setShown({ id: STATIONS[near], portrait: portraitNow() });
      }
      root.toggleAttribute("data-dawn", near === STATIONS.length - 1);
      root.toggleAttribute("data-arrived", u > STATIONS.length - 1.22);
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
    return () => {
      window.removeEventListener("scroll", ask);
      cancelAnimationFrame(raf);
      track.stop();
    };
  }, []);

  // la maqueta en directo
  useEffect(() => {
    const el = canvas.current;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (!el || reduced || gaveUp || conn?.saveData || /[?&]foto\b/.test(window.location.search)) return;
    let dead = false;
    let world: World | null = null;
    let track: Track | null = null;
    const off: (() => void)[] = [];

    const boot = async () => {
      const card = dead ? "no" : gpu();
      if (card === "no") return;
      const { World } = await import("./world/engine");
      if (dead) return;
      const nav = navigator as Navigator & { deviceMemory?: number };
      const touch = matchMedia("(hover: none), (pointer: coarse)").matches;
      const low = touch || window.innerWidth < 820 || (nav.deviceMemory ?? 8) <= 4 || (nav.hardwareConcurrency ?? 8) <= 4;
      let w: World;
      try {
        w = new World({ canvas: el, tier: low ? "low" : "high" });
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
      const go = () => {
        w.target = track!.at(window.scrollY);
      };
      go();
      w.u = w.target;
      const first = STATIONS[Math.round(w.u)];
      w.build(first);
      await w.warm();
      if (dead) return;
      w.signAt = w.time + 0.15;
      // el resto, de una en una y empezando por las cercanas
      const next = () => {
        if (dead) return;
        const left = STATIONS.filter((id) => !w.built.has(id)).sort((a, b) => Math.abs(STATIONS.indexOf(a) - w.target) - Math.abs(STATIONS.indexOf(b) - w.target));
        if (!left.length) return;
        w.build(left[0]);
        idle(next);
      };
      w.onFrame = () => {
        const i = Math.floor(w.u);
        for (const n of [i, i + 1]) if (n < STATIONS.length && (n === Math.round(w.u) || n === Math.ceil(w.u))) w.build(STATIONS[n]);
      };
      w.onEmit = stageSays;
      w.onQuality = (q) => {
        if (q === "still") setGaveUp(true);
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
      on(document, "visibilitychange", () => (document.hidden ? w.stop() : w.start()));
      on(window, "pagehide", () => w.stop());
      el.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
        setGaveUp(true);
      });
      setStage((id, name, value) => {
        w.build(id);
        w.act(id, name, value);
      });
      w.start();
      setLive(true);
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
      setStage(null);
      setLive(false);
      world?.dispose();
    };
  }, [reduced, gaveUp]);

  const id = shown?.id ?? "planta";
  return (
    <div className="stage" aria-hidden="true" data-live={live ? "" : undefined}>
      <picture>
        <source media="(max-aspect-ratio: 95/100)" srcSet={poster("planta", true)} />
        <img src={poster("planta", false)} alt="" width={1920} height={1200} fetchPriority="high" decoding="async" data-on={id === "planta" ? "" : undefined} />
      </picture>
      {!live && shown && shown.id !== "planta" ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={shown.id} src={poster(shown.id, shown.portrait)} alt="" width={shown.portrait ? 828 : 1920} height={shown.portrait ? 1792 : 1200} data-on="" />
      ) : null}
      <canvas ref={canvas} key={reduced || gaveUp ? "off" : "on"} />
    </div>
  );
}
