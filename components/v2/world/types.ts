import type { Group } from "three";
import type { Slots } from "./beads";
import type { Steel } from "./solid";

export type Tier = "high" | "low";

/** Una forma del mismo objeto: sus piezas de acero y el sitio de cada bola. */
export interface Figure {
  group: Group;
  mats: Steel[];
  /** t: reloj · e: segundos desde que esta figura está en escena · k: a qué parte se mira (en los engranajes, cuál) */
  beads: (t: number, e: number, s: Slots, k: number) => void;
  solids?: (t: number, e: number, k: number, dt: number) => void;
}
export type Make = (n: number, low: boolean) => Figure;
