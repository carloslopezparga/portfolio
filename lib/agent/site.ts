import { profile, registry } from "@/content/profile";
import { workIds } from "@/content/projects";

/** Which version of the site the visitor is on. Each one has its own sections and its own list of projects. */
export type Site = "v1" | "v2";
export const asSite = (x: unknown): Site => (x === "v2" ? "v2" : "v1");

const PROJECTS = new Set<string>([...profile.projects.map((p) => p.id), "this-site"]);

/** The ids the agent may use on each version: nothing outside these lists reaches the browser. */
const IDS: Record<Site, { sections: string[]; targets: string[]; projects: string[] }> = {
  v1: registry,
  v2: {
    sections: ["top", "projects", "method", "experience", "education", "skills", "volunteering", "contact"],
    // in v2 a project is a page (open_project), not an element to outline
    targets: registry.targets.filter((t) => !PROJECTS.has(t)),
    projects: workIds,
  },
};
export const idsFor = (site: Site) => IDS[site];
