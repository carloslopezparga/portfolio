"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import { Safe } from "@/components/v2/failed";
import type { DemoId } from "@/content/projects/types";
import type { DemoProps } from "./kit";

/** La pieza de cada proyecto, de cada nota y de algún trabajo. Cada una va en su propio archivo y solo se descarga en su página. */
const DEMOS: Record<DemoId, ComponentType<DemoProps>> = {
  report: dynamic(() => import("./Report")),
  readiness: dynamic(() => import("./Readiness")),
  match: dynamic(() => import("./Match")),
  rules: dynamic(() => import("./Rules")),
  brief: dynamic(() => import("./Brief")),
  funnel: dynamic(() => import("./Funnel")),
  formats: dynamic(() => import("./Formats")),
  probability: dynamic(() => import("./Probability")),
  plant: dynamic(() => import("./Plant")),
  ranking: dynamic(() => import("./Ranking")),
  gate: dynamic(() => import("./Gate")),
  evolve: dynamic(() => import("./Evolve")),
  digest: dynamic(() => import("./Digest")),
  beads: dynamic(() => import("./Beads")),
  noise: dynamic(() => import("./Noise")),
  classify: dynamic(() => import("./Classify")),
  byhand: dynamic(() => import("./ByHand")),
  cutting: dynamic(() => import("./Cutting")),
  events: dynamic(() => import("./Events")),
  arbitrage: dynamic(() => import("./Arbitrage")),
  queue: dynamic(() => import("./Queue")),
  days: dynamic(() => import("./Days")),
  control: dynamic(() => import("./Control")),
  // las de las notas
  edge: dynamic(() => import("./Edge")),
  paths: dynamic(() => import("./Paths")),
  guard: dynamic(() => import("./Guard")),
  stall: dynamic(() => import("./Stall")),
  merge: dynamic(() => import("./Merge")),
  // las de un trabajo
  margin: dynamic(() => import("./Margin")),
  reach: dynamic(() => import("./Reach")),
};

export function Demo({ id, lang }: { id: DemoId } & DemoProps) {
  const D = DEMOS[id];
  return (
    <Safe lang={lang}>
      <D lang={lang} />
    </Safe>
  );
}
