"use client";

import { useEffect, useRef } from "react";
import { DESKTOP_QUERY } from "@/lib/chip-config";
import { rgb, sitePalette } from "@/lib/paletas";
import { usePrefs } from "@/lib/prefs";
import type { SceneId } from "./scenes";

export { hasScene, type SceneId } from "./scenes";

/** Each scene's code, loaded as its card nears the screen. */
const SCENES: Record<SceneId, () => Promise<{ default: (canvas: HTMLCanvasElement, css: { getPropertyValue: (name: string) => string }) => unknown }>> = {
  "job-hunt-copilot": () => import("./loops/shortlist"),
  "mail-autopilot": () => import("./loops/mail-autopilot"),
  "cooling-agent": () => import("./loops/cooling-agent"),
  "cs50-ai": () => import("./loops/cs50-ai"),
};

/** A palette applied in lib/paletas.ts: its dark tokens (the card is dark in both themes). None: the profile's own. */
const DARK = sitePalette?.dark;
const SIGNAL = DARK ? rgb(DARK.roles.cyan[0]) : "63 208 224";
const HEAT = DARK ? rgb(DARK.roles.orange[0]) : "255 106 43";
/** Each scene's accent: the profile's signal (cyan) or heat (orange). */
const ACCENT: Record<SceneId, string> = {
  "job-hunt-copilot": SIGNAL,
  "mail-autopilot": HEAT,
  "cooling-agent": SIGNAL,
  "cs50-ai": HEAT,
};
/** The card is dark in both themes: the profile's dark ink, its orange, and the card's own background (app/globals.css). */
const VARS: Record<string, string> = { "--fg-rgb": DARK ? rgb(DARK.fg) : "232 238 244", "--orange-rgb": HEAT, "--project-card": sitePalette?.projectCard ?? "#0c131d" };

interface Scene {
  width: number;
  height: number;
  seconds: number;
  fps: number;
  draw: (phase: number) => void;
}

/**
 * A project card's looping background, drawn live on a 2D canvas (no video, no WebGL: the page keeps its one WebGL
 * context for the figures). The scene loads as the card nears the screen and draws its first frame at once; on
 * desktop it then plays, at its own frame rate, only while the card is on screen. On phones (only the hero moves
 * there) and with reduced motion it stays on that first frame. Decorative: the card's text is not in it.
 */
export function ProjectScene({ id }: { id: SceneId }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { reduced } = usePrefs();

  useEffect(() => {
    const canvas = ref.current!;
    const still = reduced || !matchMedia(DESKTOP_QUERY).matches;
    const css = { getPropertyValue: (name: string) => (name === "--d-rgb" ? ACCENT[id] : (VARS[name] ?? "")) };
    let alive = true;
    let scene: Scene | null = null;
    let seen = false;
    let raf = 0;
    let last = 0;
    let t = 0;

    const tick = (now: number) => {
      raf = 0;
      if (!alive || !seen || !scene) return;
      if (!last) last = now;
      if (now - last >= 1000 / scene.fps - 2) {
        t += Math.min(now - last, 100) / 1000;
        last = now;
        scene.draw((t / scene.seconds) % 1);
      }
      raf = requestAnimationFrame(tick);
    };
    const play = () => {
      if (!still && seen && scene && !raf) {
        last = 0;
        raf = requestAnimationFrame(tick);
      }
    };

    const seenIO = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      play();
    }, { threshold: 0.2 });
    const nearIO = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        nearIO.disconnect();
        SCENES[id]()
          .then((m) => {
            if (!alive) return;
            scene = m.default(canvas, css) as Scene;
            scene.draw(0);
            play();
          })
          .catch(() => {});
      },
      { rootMargin: "60% 40%" },
    );
    nearIO.observe(canvas);
    seenIO.observe(canvas);
    return () => {
      alive = false;
      nearIO.disconnect();
      seenIO.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [id, reduced]);

  return (
    <div className="project-loop" aria-hidden>
      <canvas ref={ref} width={600} height={900} />
    </div>
  );
}
