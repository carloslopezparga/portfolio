import type { Material } from "three";
import type { StationId } from "../shots";
import type { Builder } from "../types";
import { classy, induforum, lalala, prophero } from "./experiencia";
import { escuela } from "./escuela";
import { dana, muelle } from "./final";
import { linea } from "./linea";
import { planta } from "./planta";
import { almacen, motionforge, oleacarb, quant } from "./proyectos";

export const BUILDERS: Record<StationId, (shadow: Material) => Builder> = {
  planta, linea, prophero, lalala, induforum, classy, motionforge, quant, oleacarb, almacen, escuela, dana, muelle,
};
