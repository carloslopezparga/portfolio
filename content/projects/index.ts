import { billingSheet } from "./billing-sheet";
import { clientTimeline } from "./client-timeline";
import { contractRevenue } from "./contract-revenue";
import { coolevolve } from "./cooling-agent";
import { cs50ai } from "./cs50-ai";
import { githubProfile } from "./github-profile";
import { handover } from "./handover-demo";
import { shortlist } from "./job-hunt-copilot";
import { launchReadiness } from "./launch-readiness";
import { leadershipBrief } from "./leadership-brief";
import { machinedPart } from "./machined-part";
import { mailAutopilot } from "./mail-autopilot";
import { motionforge } from "./motionforge";
import { office3d } from "./office-3d";
import { oddsArbitrage } from "./odds-arbitrage";
import { oleacarb } from "./oleacarb";
import { partnerPipeline } from "./partner-pipeline";
import { payoutSystem } from "./payout-system";
import { thisSite } from "./portfolio";
import { quantVolStack } from "./quant-vol-stack";
import { renovationQueue } from "./renovation-queue";
import { revenueDashboard } from "./revenue-dashboard";
import type { Field, Place, State, Work } from "./types";
import { weeklyReport } from "./weekly-report";

export type { Work } from "./types";

/**
 * Todos los proyectos, en el orden en que salen: el orden es el peso. Los primeros (SHOWN) son los de la ventana de la portada, y
 * los dos primeros van en grande; conviene que ahí haya de todo (empresa, código abierto, datos, universidad).
 * Añadir uno: una ficha nueva en esta carpeta y su línea aquí (docs/v2/PROYECTOS.md). Lo demás sale solo.
 */
export const works: Work[] = [
  weeklyReport,
  motionforge,
  launchReadiness,
  payoutSystem,
  quantVolStack,
  oleacarb,
  revenueDashboard,
  shortlist,
  renovationQueue,
  coolevolve,
  leadershipBrief,
  contractRevenue,
  thisSite,
  oddsArbitrage,
  partnerPipeline,
  clientTimeline,
  handover,
  githubProfile,
  cs50ai,
  office3d,
  mailAutopilot,
  billingSheet,
  machinedPart,
];

/** Cuántos caben en la portada. Los demás, en su página. */
export const SHOWN = 6;

/** En marcha: en producción, en validación o listo para activar. Un piloto no cuenta. */
export const isRunning = (w: Work) => ["live", "review", "ready"].includes(w.state);

export const workIds = works.map((w) => w.id);
export const work = (id: string) => works.find((w) => w.id === id);

/** Rótulos de cada estado y de cada filtro. */
export const STATES: Record<State, { es: string; en: string }> = {
  live: { es: "En producción", en: "In production" },
  review: { es: "En validación", en: "Being validated" },
  ready: { es: "Listo para activar", en: "Ready to switch on" },
  open: { es: "Publicado", en: "Published" },
  building: { es: "En construcción", en: "In progress" },
  research: { es: "En investigación", en: "Research" },
  prototype: { es: "Prototipo", en: "Prototype" },
  done: { es: "Terminado", en: "Completed" },
};
export const FIELDS: Record<Field, { es: string; en: string }> = {
  ai: { es: "IA", en: "AI" },
  automation: { es: "Automatización", en: "Automation" },
  data: { es: "Datos", en: "Data" },
  web: { es: "Web y 3D", en: "Web and 3D" },
  engineering: { es: "Ingeniería", en: "Engineering" },
};
/** Filtro por sitio: solo el que lo merece por número. */
export const PLACES: Partial<Record<Place, { es: string; en: string }>> = { prophero: { es: "En PropHero", en: "At PropHero" } };
