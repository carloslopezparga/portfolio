import type { Group, InstancedMesh, MeshStandardMaterial, ShaderMaterial, Vector3 } from "three";
import type { Shared } from "./uber";

export type Tier = "high" | "low";
export interface Env {
  shared: Shared;
  mat: MeshStandardMaterial;
  beam: ShaderMaterial;
  steam: ShaderMaterial;
  tier: Tier;
  /** avisos de la escena a la página (en qué puesto va la tarea) */
  emit: (name: string, value: number) => void;
}
/** Una luz de la maqueta, en coordenadas de la parada. */
export interface Lamp {
  x: number;
  y: number;
  z: number;
  c: string;
  i: number;
  r: number;
}
export interface Tick {
  t: number;
  dt: number;
  /** 0 lejos · 1 en el centro de la pantalla */
  near: number;
  /** el puntero sobre el suelo, en coordenadas de la parada (muy lejos si no hay) */
  px: number;
  pz: number;
}
export interface Built {
  group: Group;
  lamps: Lamp[];
  update?: (k: Tick) => void;
  /** acciones que la página puede pedirle a la parada (meter una tarea, encender una caja…) */
  act?: (name: string, value: number) => void;
  dynamic?: InstancedMesh[];
}
export type Builder = (env: Env) => Built;
export type { Vector3 };
