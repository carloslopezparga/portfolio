import type { Shape } from "./gl";
import { stationOf, STATIONS } from "./stations";

/** Qué dibuja cada figura. Los hilos de los proyectos se descargan aparte: la portada no los necesita. */
export async function shapeOf(id: string, n: number): Promise<Shape> {
  const own = stationOf(id).shape?.(n);
  if (own?.form) return own;
  const { FIGURES } = await import("./figures");
  const make = (FIGURES as Record<string, Shape["make"]>)[id];
  return make ? { ...own, make } : STATIONS.automatizo.shape!(0);
}
