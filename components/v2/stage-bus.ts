"use client";

import type { StationId } from "./world/shots";

/** Mensajes de la página a la maqueta (meter una tarea, mirar una balda). Si no hay 3D, no pasa nada. */
type Act = (id: StationId, name: string, value: number) => void;
let handler: Act | null = null;
export const setStage = (h: Act | null) => {
  handler = h;
};
export const stageAct: Act = (id, name, value) => handler?.(id, name, value);
/** ¿Está la maqueta en marcha? (la secuencia de la tarea solo se espera si se está viendo) */
export const stageLive = () => handler !== null;

/** Y al revés: la maqueta avisa de en qué puesto va la tarea (0 a 3). */
type Hear = (name: string, value: number) => void;
const ears = new Set<Hear>();
export const hearStage = (h: Hear) => {
  ears.add(h);
  return () => void ears.delete(h);
};
export const stageSays: Hear = (name, value) => ears.forEach((h) => h(name, value));
