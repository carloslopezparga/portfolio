"use client";

import type Lenis from "lenis";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useReducedMotion } from "@/lib/prefs";

const LenisContext = createContext<Lenis | null>(null);
export const useLenis = () => useContext(LenisContext);

const idle = (cb: () => void) => {
  const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
  if (w.requestIdleCallback) w.requestIdleCallback(cb, { timeout: 1500 });
  else window.setTimeout(cb, 300);
};

/**
 * Lenis smooth scroll, loaded after the page is idle so it never competes
 * with the first paint or hydration. It scrolls the window natively, so any
 * ScrollTrigger (lab) keeps working without a shared ticker.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    if (reduced) return;
    let cancelled = false;
    let instance: Lenis | null = null;
    idle(async () => {
      // si no se descarga, queda el scroll del navegador
      const LenisCtor = (await import("lenis").catch(() => null))?.default;
      if (cancelled || !LenisCtor) return;
      instance = new LenisCtor({
        autoRaf: true,
        lerp: 0.12,
        prevent: (node) => node.closest("[data-lenis-prevent]") !== null,
        // a sideways gesture over a row of cards is the row's own (native) scroll, never the page's
        virtualScroll: ({ deltaX, deltaY, event }) => !(Math.abs(deltaX) > Math.abs(deltaY) && event.target instanceof Element && event.target.closest(".carousel-track, .media-strip") !== null),
      });
      setLenis(instance);
    });
    return () => {
      cancelled = true;
      instance?.destroy();
      setLenis(null);
    };
  }, [reduced]);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}
