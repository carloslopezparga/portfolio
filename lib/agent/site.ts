import { profile, registry } from "@/content/profile";
import { workIds } from "@/content/projects";
import { type Role, roles } from "@/content/roles";

/** Which version of the site the visitor is on. Each one has its own sections and its own list of projects. */
export type Site = "v1" | "v2";
export const asSite = (x: unknown): Site => (x === "v2" ? "v2" : "v1");

/** The project page the visitor is on, if any: only ids on the list, because it ends up in the prompt. */
export const asPage = (site: Site, x: unknown): string | null => (site === "v2" && typeof x === "string" && workIds.includes(x) ? x : null);

/** The kind of job the visitor is hiring for, if they are on one of those pages. Same rule: only what is on the list. */
export const asRole = (site: Site, x: unknown): Role | null => (site === "v2" && typeof x === "string" ? (roles.find((r) => r.id === x) ?? null) : null);

const PROJECTS = new Set<string>([...profile.projects.map((p) => p.id), "this-site"]);

/** The ids the agent may use on each version: nothing outside these lists reaches the browser. */
const IDS: Record<Site, { sections: string[]; targets: string[]; projects: string[] }> = {
  v1: registry,
  v2: {
    sections: ["top", "profile", "experience", "education", "method", "projects", "skills", "volunteering", "contact"],
    // in v2 a project is a page (open_project), not an element to outline
    targets: registry.targets.filter((t) => !PROJECTS.has(t)),
    projects: workIds,
  },
};
export const idsFor = (site: Site) => IDS[site];
