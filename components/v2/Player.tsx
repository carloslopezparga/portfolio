"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useLenis } from "@/components/providers/SmoothScroll";
import { useReducedMotion } from "@/lib/prefs";
import { inPage } from "./dom";
import { live } from "./page";

interface Props {
  /** lo que se queda cada escena, en ms */
  holds: number[];
  names: string[];
  t: Record<"controls" | "play" | "pause" | "again" | "full" | "exit" | "scene", string>;
}

/** Lo que tarda en pasar de una escena a la siguiente. */
const MOVE = 1700;
/** La primera espera a que el 3D esté en marcha, pero no más que esto. */
const PATIENCE = 7500;
const ease = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2);
const never = () => () => {};
const onFull = (cb: () => void) => {
  document.addEventListener("fullscreenchange", cb);
  return () => document.removeEventListener("fullscreenchange", cb);
};

/**
 * Pasa las escenas de «En un minuto» bajando por la página, que por debajo es una página normal: sin JavaScript, con menos
 * movimiento o en cuanto alguien la mueve a mano, se lee con el scroll. A pantalla completa vuelve a empezar sola, para dejarla
 * puesta en una feria.
 */
export function Player({ holds, names, t }: Props) {
  const reduced = useReducedMotion();
  const lenis = useLenis();
  /** null: nadie ha dicho nada, y se reproduce sola si no se ha pedido menos movimiento */
  const [asked, setAsked] = useState<boolean | null>(null);
  const [at, setAt] = useState(0);
  const [over, setOver] = useState(false);
  const [away, setAway] = useState(false);
  const canFull = useSyncExternalStore(never, () => !!document.fullscreenEnabled, () => false);
  const full = useSyncExternalStore(onFull, () => !!document.fullscreenElement, () => false);
  const playing = asked ?? !reduced;
  const bar = useRef<HTMLDivElement>(null);
  const fills = useRef<(HTMLElement | null)[]>([]);
  const film = useRef<{ play: (on: boolean) => void; go: (k: number) => void; again: () => void } | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    const scenes = inPage(".scene");
    const foot = inPage("[data-foot]")[0];
    const n = scenes.length;
    let on = false;
    let raf = 0;
    let last = 0;
    let i = 0;
    let held = 0;
    let dark = 0;
    let shown = 0;
    let move: { from: number; to: number; k: number; m: number } | null = null;

    const top = (k: number) => scenes[k].getBoundingClientRect().top + window.scrollY;
    /** hasta dónde la escena se queda quieta: el texto está fijo y la cámara no se mueve */
    const rest = (k: number) => Math.max(top(k), top(k) + scenes[k].offsetHeight - window.innerHeight);
    const scroll = (y: number) => (lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : window.scrollTo({ top: y, behavior: "instant" }));
    const paint = (k: number, p: number) => fills.current.forEach((el, j) => el && (el.style.transform = `scaleX(${j < k ? 1 : j > k ? 0 : p})`));
    const wake = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const start = (k: number) => {
      // el resto de la pausa no se nota: se salta, para que la escena siguiente empiece a llegar ya
      if (k === i + 1 && window.scrollY >= top(i) - 2 && window.scrollY < rest(i)) scroll(rest(i));
      move = { from: window.scrollY, to: top(k), k, m: 0 };
      paint(k, 0);
      wake();
    };
    /** vuelve a la primera con un fundido, sin desandar todas las figuras a la vista */
    const again = () => {
      window.clearTimeout(dark);
      root.dataset.cut = "";
      dark = window.setTimeout(() => {
        scroll(top(0));
        i = 0;
        held = 0;
        move = null;
        paint(0, 0);
        dark = window.setTimeout(() => {
          dark = 0;
          delete root.dataset.cut;
          wake();
        }, 900);
      }, 600);
    };
    const tick = (now: number) => {
      const dt = Math.min(100, now - last);
      last = now;
      raf = 0;
      if (dark) return;
      if (move) {
        move.m = reduced ? 1 : Math.min(1, move.m + dt / MOVE);
        scroll(move.from + (move.to - move.from) * ease(move.m));
        if (move.m === 1) {
          i = move.k;
          held = 0;
          move = null;
        }
      } else if (on) {
        held += dt;
        const wait = i === 0 && !live.get() && held < PATIENCE;
        const p = held / holds[i];
        paint(i, Math.min(wait ? 0.9 : 1, p));
        if (p >= 1 && !wait) {
          if (i < n - 1) start(i + 1);
          else if (document.fullscreenElement) again();
          else {
            on = false;
            setAsked(false);
            setOver(true);
          }
        }
      }
      if ((move || on) && !raf) raf = requestAnimationFrame(tick);
    };

    film.current = {
      play: (yes) => {
        on = yes;
        if (yes) wake();
      },
      go: start,
      again,
    };

    const see = () => {
      const half = window.innerHeight / 2;
      const k = move ? move.k : Math.max(0, scenes.findLastIndex((s) => s.getBoundingClientRect().top < half));
      if (k !== shown) setAt((shown = k));
      if (!move && k !== i) {
        i = k;
        held = 0;
        paint(k, 0);
      }
      if (k < n - 1) setOver(false);
      setAway(!!foot && foot.getBoundingClientRect().top < window.innerHeight - 24);
    };
    /** en cuanto alguien toma el mando, deja de moverse sola */
    const yield_ = () => {
      move = null;
      if (!on) return;
      on = false;
      setAsked(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || (e.target as Element).closest?.("input, textarea, select, dialog, [role=dialog]")) return;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        start(Math.min(n - 1, Math.max(0, (move ? move.k : i) + (e.key === "ArrowRight" ? 1 : -1))));
      } else if (["PageDown", "PageUp", "ArrowDown", "ArrowUp", "Home", "End"].includes(e.key) || (e.key === " " && !(e.target as Element).closest?.("button, a"))) yield_();
    };
    const focus = (e: FocusEvent) => {
      if (!bar.current?.contains(e.target as Node)) yield_();
    };
    // a pantalla completa y sin tocar nada, los mandos se quitan de en medio
    let idle = 0;
    const stir = () => {
      delete root.dataset.idle;
      window.clearTimeout(idle);
      idle = window.setTimeout(() => (root.dataset.idle = ""), 2600);
    };

    see();
    window.addEventListener("scroll", see, { passive: true });
    window.addEventListener("wheel", yield_, { passive: true });
    window.addEventListener("touchmove", yield_, { passive: true });
    window.addEventListener("keydown", key);
    window.addEventListener("pointermove", stir, { passive: true });
    document.addEventListener("focusin", focus);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(dark);
      window.clearTimeout(idle);
      delete root.dataset.cut;
      delete root.dataset.idle;
      window.removeEventListener("scroll", see);
      window.removeEventListener("wheel", yield_);
      window.removeEventListener("touchmove", yield_);
      window.removeEventListener("keydown", key);
      window.removeEventListener("pointermove", stir);
      document.removeEventListener("focusin", focus);
      film.current = null;
    };
  }, [holds, lenis, reduced]);

  useEffect(() => film.current?.play(playing), [playing, holds, lenis, reduced]);

  // mientras se ve sola, que la pantalla no se apague
  useEffect(() => {
    if (!playing || !navigator.wakeLock) return;
    let lock: WakeLockSentinel | undefined;
    let gone = false;
    const hold = () => {
      if (document.visibilityState === "visible")
        navigator.wakeLock.request("screen").then(
          (x) => (gone ? void x.release() : (lock = x)),
          () => {},
        );
    };
    hold();
    document.addEventListener("visibilitychange", hold);
    return () => {
      gone = true;
      document.removeEventListener("visibilitychange", hold);
      void lock?.release();
    };
  }, [playing]);

  const toggle = () => {
    if (over) film.current?.again();
    setOver(false);
    setAsked(over || !playing);
  };
  const screen = () => {
    if (document.fullscreenElement) return void document.exitFullscreen();
    document.documentElement.requestFullscreen({ navigationUI: "hide" }).then(
      () => setAsked(true),
      () => {},
    );
  };

  return (
    <div className="player" ref={bar} role="group" aria-label={t.controls} data-away={away ? "" : undefined}>
      <button type="button" onClick={toggle}>
        {over ? t.again : playing ? t.pause : t.play}
      </button>
      <ol>
        {names.map((x, k) => (
          <li key={x}>
            <button type="button" aria-label={t.scene.replace("{i}", String(k + 1)).replace("{n}", String(names.length)).replace("{x}", x)} aria-current={k === at ? "step" : undefined} onClick={() => film.current?.go(k)}>
              <span>
                <i ref={(el) => void (fills.current[k] = el)} />
              </span>
            </button>
          </li>
        ))}
      </ol>
      {canFull ? (
        <button type="button" onClick={screen}>
          {full ? t.exit : t.full}
        </button>
      ) : null}
    </div>
  );
}
