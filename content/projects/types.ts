import type { DateISO, L, Metric, StackRef } from "../types";

/** Dónde se hizo: ordena la ficha y da el filtro «PropHero». */
export type Place = "prophero" | "company" | "own" | "university";
/** De qué va: los filtros de la galería. Un proyecto puede tener varios. */
export type Field = "ai" | "automation" | "data" | "web" | "engineering";
/** En qué punto está hoy. Es lo primero que hay que cambiar cuando un proyecto avanza. */
export type State = "live" | "review" | "ready" | "open" | "building" | "research" | "prototype" | "done";

/** De qué va el problema que resuelve: los grupos de la página de los problemas (content/problems.ts). */
export type Area = "repeat" | "money" | "track" | "explain" | "decide";

/** En qué parte del trabajo entra, en la página de su etapa (content/chapters.ts). En PropHero, de captar a dirigir; en la ETSII, qué tipo de encargo fue. */
export type Leg = "find" | "renovate" | "sell" | "collect" | "run" | "plant" | "research" | "part";

/** Un punto con título: un paso de «Cómo funciona» o una decisión. */
export interface Point {
  name: L;
  text: L;
}

/** Una captura de verdad del proyecto, de 1.600 × 1.000: public/v2/capturas/<proyecto>/<id>.webp (scripts/v2/captura.mjs). */
export interface Shot {
  id: string;
  /** Rótulo corto: es el botón que la elige. */
  name: L;
  /** Qué se ve, en una o dos frases. Si los datos son de ejemplo, se dice aquí. */
  text: L;
}

/**
 * La ficha de un proyecto. Se escribe en contenido/proyectos/<id>.md (la guía, en contenido/README.md), y con ella se montan solas
 * la galería, los filtros, la página del proyecto, los enlaces desde la experiencia y las herramientas, y lo que sabe el agente.
 *
 * Regla de la casa: solo datos comprobables. Lo que no se sabe no se pone; lo que no funciona todavía, se dice en `limits`.
 */
export interface Work {
  /** Dirección de su página y nombre de sus imágenes: minúsculas y guiones. No se cambia después. */
  id: string;
  name: L;
  /** Qué hace, en una frase. Es lo que se lee en la galería. */
  line: L;
  place: Place;
  /** Dónde, tal como se lee: «PropHero», «Proyecto propio», «TFG en la ETSII-UPM». */
  where: L;
  fields: Field[];
  /** Con él, sale en la página de su etapa: /es/v2/trayectoria/prophero o /etsii-upm. */
  leg?: Leg;
  state: State;
  /** Mes en que empezó y, si terminó, en que terminó. Si no se sabe, se deja fuera. */
  from?: DateISO;
  to?: DateISO;
  /** En vez de las dos anteriores, si solo se sabe más o menos. */
  when?: L;
  /** El problema, en una frase y tal como lo contaría una empresa que lo tenga («Cada semana alguien pierde…»). Con ella, el proyecto sale en la página de los problemas. */
  pain?: L & { area: Area };
  /** Antes y ahora, en una frase cada uno. En los de investigación, la pregunta y la respuesta (`ask`). */
  before: L;
  now: L;
  /** Rótulos de los dos anteriores, si no son «Antes» y «Ahora». */
  ask?: [L, L];
  /** Qué había que resolver. */
  problem: L;
  /** Qué construí. Un párrafo por elemento. */
  built: L[];
  /** Qué parte es mía, cuando es un trabajo de equipo o hecho con ayuda. */
  role?: L;
  /** Cómo funciona, paso a paso (de 3 a 5). */
  steps: Point[];
  /** Decisiones que lo explican (de 2 a 4): qué y por qué. */
  choices: Point[];
  /** `prefix` y `suffix` pueden cambiar con el idioma: 71,24 M€ y €71.24M. */
  figures?: (Omit<Metric, "prefix"> & { prefix?: string | L })[];
  /** De dónde salen las cifras. */
  source?: L;
  /** Lo que no hace, o lo que no demuestra. */
  limits?: L;
  next?: L;
  stack: StackRef[];
  /** Todavía es un diseño: lo que nombra `stack` es lo que llevará, así que no cuenta como herramienta usada ni como prueba. */
  plan?: boolean;
  /** `url`: una dirección, o una por idioma. */
  links?: { kind: "site" | "demo" | "film" | "code"; url: string | L }[];
  /** Capturas: solo de lo que ya es público. */
  shots?: Shot[];
  /** Qué representa la figura de acero. */
  figure: L;
  /** Pieza interactiva de su página, si la tiene (components/v2/demos). */
  demo?: DemoId;
}

/** Como sale de contenido/proyectos: las herramientas, por su nombre. */
export type RawWork = Omit<Work, "stack"> & { stack: string[] };

export type DemoId = "report" | "readiness" | "match" | "rules" | "brief" | "funnel" | "formats" | "probability" | "plant" | "ranking" | "gate" | "evolve" | "digest" | "beads" | "noise" | "classify" | "byhand" | "cutting" | "events" | "arbitrage" | "queue" | "days" | "control" | "edge" | "paths" | "guard" | "stall" | "merge" | "margin" | "reach";
