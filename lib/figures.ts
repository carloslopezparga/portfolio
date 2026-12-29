import type { CSSProperties } from "react";
import { type Pair, PAIRS } from "@/components/v2/threads/colors";
import { work, works } from "@/content/projects";
import { experience, jobAt, pairOf } from "./works";

/** Con qué colores va cada figura: los de la etapa, o los de la etapa en la que se hizo el proyecto. El proceso (la portada y sus trozos), con los de ahora. */
const BY_STOP: Record<string, Pair> = { portada: PAIRS.prophero, metodo: PAIRS.prophero, detecto: PAIRS.prophero, automatizo: PAIRS.prophero, prophero: PAIRS.prophero, lalala: PAIRS.lalala, induforum: PAIRS.induforum, classy: PAIRS.classy, etsii: PAIRS.upm };
export const colorsOf = (id: string): Pair => {
  const w = work(id);
  return w ? pairOf(w) : (BY_STOP[id] ?? PAIRS.own);
};

/** La cifra que cuenta una figura: proyectos en marcha, eventos al año, empresas y el recorte del ciclo de pagos. Sale del perfil. */
export const countOf = (id: string): number => (id === "proyectos" ? works.length : (experience.find((e) => jobAt[e.id] === id)?.metrics?.[0].value ?? 1));

/** Los dos colores, para el CSS: los lleva la página de un proyecto o de una etapa, y cada fila de la trayectoria. */
export const wear = (id: string) => ({ "--a": colorsOf(id)[0], "--b": colorsOf(id)[1] }) as CSSProperties;
