import type { Make } from "../types";
import { calma } from "./calma";
import { engranajes } from "./engranajes";
import { globo } from "./globo";
import { laminas } from "./laminas";
import { medida } from "./medida";
import { proceso } from "./proceso";
import { superficie } from "./superficie";

export const FIGURES = { proceso, medida, engranajes, calma, superficie, laminas, globo } satisfies Record<string, Make>;
export type FigureId = keyof typeof FIGURES;
