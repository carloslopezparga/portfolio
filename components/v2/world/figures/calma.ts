import { Group } from "three";
import type { Make } from "../types";

/** Reposo: las bolas se tumban en una retícula que se pierde al fondo. Para las secciones donde manda otra imagen o el texto. */
export const calma: Make = (n, low) => {
  const cols = low ? 64 : 110;
  const step = low ? 0.52 : 0.42;
  return {
    group: new Group(),
    mats: [],
    beads: (t, _e, { p, c }) => {
      for (let i = 0; i < n; i++) {
        const x = ((i % cols) - (cols - 1) / 2) * step;
        const z = 8 - Math.floor(i / cols) * step;
        const h = Math.sin(x * 0.42 + t * 0.35) * Math.cos(z * 0.36 - t * 0.27);
        p.set([x, -3.3 + h * 0.26, z, 0.026], i * 4);
        c.set([0, 0.17 + h * 0.09, 0], i * 3);
      }
    },
  };
};
