import type { Group, Vector3 } from "three";
import type { MarkId } from "../stops";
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
  /** Rótulos: qué punto de la figura señala cada uno (los textos están en content/v2.ts) y desde cuándo se ven. */
  marks?: { id: MarkId; from?: number; at: (t: number, out: Vector3) => void }[];
}
export type Make = (n: number, low: boolean) => Figure;
