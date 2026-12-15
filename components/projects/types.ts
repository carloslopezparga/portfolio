import type { DomainId, ProjectId, StackId } from "@/content/types";
import type { MediaItem } from "@/lib/media";
import type { MediaLabels } from "@/components/media/MediaStrip";

/** What a project's card shows at its top, resolved on the server (files found, text in one language). */
export type ProjectVisual =
  | { kind: "formats"; start: string; items: { id: string; name: string; text: string; mp4: string; poster: string }[] }
  | { kind: "loop"; mp4: string; poster: string; text: string }
  | { kind: "film"; src: string; page: string; duration: string; poster: string; text: string }
  | { kind: "stages"; steps: string[]; to: string }
  | { kind: "prompt"; question: string; tools: string[] }
  /** the scene drawn in code (components/projects/ProjectScene.tsx) */
  | { kind: "scene" }
  | null;

export type ProjectDemo = { kind: "terminal"; script: string } | { kind: "mail" } | { kind: "cooling" };

export interface ProjectView {
  id: ProjectId;
  domain: DomainId;
  tier: "featured" | "major" | "more";
  name: string;
  kicker: string | null;
  oneLiner: string;
  status: string;
  problem: string;
  built: string;
  next: string | null;
  caveat: string | null;
  highlights: string[];
  stack: { id: StackId | null; label: string; domain: DomainId | null }[];
  metrics: { value: number; decimals: number; prefix: string; suffix: string; label: string }[];
  metricsNote: string | null;
  /** a public repository (a private one is not linked) */
  repo: string | null;
  site: { url: string; label: string } | null;
  visual: ProjectVisual;
  demo: ProjectDemo | null;
  screenshot: string | null;
  media: MediaItem[];
}

export interface ProjectLabels {
  featured: string;
  more: string;
  formats: string;
  format: string;
  play: string;
  pause: string;
  watch: string;
  filmPage: string;
  case: string;
  newTab: string;
  close: string;
  problem: string;
  built: string;
  highlights: string;
  next: string;
  caveat: string;
  figures: string;
  stack: string;
  illustrative: string;
  realFlow: string;
  animated: string;
  ask: string;
  media: MediaLabels;
  mail: { gmail: string; claude: string; digest: string; inbox: string; search: string; telegram: string; tailored: string; building: string; steps: [string, string, string, string] };
  cooling: { illustrative: string; x: string; y: string; baseline: string; best: string; gen: string };
}

/** Whether a project has more to show than its card: the case, opened in a dialog. */
export const hasCase = (p: ProjectView) => !!(p.built || p.next || p.caveat || p.demo || p.media.length);
