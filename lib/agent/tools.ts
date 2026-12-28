import type Anthropic from "@anthropic-ai/sdk";
import { bookingEnabled } from "@/lib/booking";
import { idsFor, type Site } from "./site";

export { bookingEnabled };

/**
 * UI-only tools. They never touch data or leave the site: the browser runs
 * them (scroll, highlight, open a project…). Every id is an enum: the ones
 * the visitor's version of the site has (./site.ts).
 */
export function agentTools(site: Site = "v1"): Anthropic.Tool[] {
  const ids = idsFor(site);
  const tools: Anthropic.Tool[] = [
    {
      name: "scroll_to",
      description: "Scroll the visitor's page to one of the site's sections. Use when the answer is best seen on the page.",
      eager_input_streaming: true,
      input_schema: {
        type: "object",
        properties: { sectionId: { type: "string", enum: ids.sections, description: site === "v2" ? "top = opening, profile = who he is, his current job and degree, experience, education, method = how he works, projects = six projects to start with (all of them are on their own page), skills = tools, volunteering, contact." : "top = hero, now = current job and studies, experience, education, projects, skills, volunteering, contact." } },
        required: ["sectionId"],
        additionalProperties: false,
      },
    },
    {
      name: "highlight",
      description: `Scroll to and outline one element on the page (a job, school, course, ${site === "v2" ? "tool" : "project, skill"}, language or volunteering item)${site === "v2" ? "." : " while the rest dims for a moment."}`,
      eager_input_streaming: true,
      input_schema: {
        type: "object",
        properties: { targetId: { type: "string", enum: ids.targets } },
        required: ["targetId"],
        additionalProperties: false,
      },
    },
    {
      name: "open_project",
      description: site === "v2" ? "Open one project's own page: what happened before, what happens now, how it works and the decisions behind it." : "Scroll to Projects and open one project's panel with its demo and case study.",
      eager_input_streaming: true,
      input_schema: {
        type: "object",
        properties: { projectId: { type: "string", enum: ids.projects } },
        required: ["projectId"],
        additionalProperties: false,
      },
    },
    {
      name: "download_cv",
      description: "Download Carlos's CV as a PDF (it is in English). Only when the visitor asks for the CV.",
      eager_input_streaming: true,
      input_schema: { type: "object", properties: {}, additionalProperties: false },
    },
  ];
  if (bookingEnabled()) {
    tools.push({
      name: "open_booking",
      description: "Open the calendar to book a 15-minute call with Carlos. Only when the visitor shows real interest in talking to him (hiring, an internship, a collaboration). Offer it; don't push it.",
      eager_input_streaming: true,
      input_schema: { type: "object", properties: {}, additionalProperties: false },
    });
  }
  return tools;
}

type Validated =
  | { ok: true; action: { type: "scroll_to"; sectionId: string } | { type: "highlight"; targetId: string } | { type: "open_project"; projectId: string } | { type: "download_cv" } | { type: "open_booking" } }
  | { ok: false; error: string };

const isStr = (v: unknown): v is string => typeof v === "string";

/** Server-side whitelist check — nothing outside the lists in ./site.ts reaches the browser. */
export function validateAction(name: string, input: unknown, site: Site = "v1"): Validated {
  const o = (input ?? {}) as Record<string, unknown>;
  const ids = idsFor(site);
  switch (name) {
    case "scroll_to":
      return isStr(o.sectionId) && ids.sections.includes(o.sectionId)
        ? { ok: true, action: { type: "scroll_to", sectionId: o.sectionId } }
        : { ok: false, error: "unknown sectionId" };
    case "highlight":
      return isStr(o.targetId) && ids.targets.includes(o.targetId)
        ? { ok: true, action: { type: "highlight", targetId: o.targetId } }
        : { ok: false, error: "unknown targetId" };
    case "open_project":
      return isStr(o.projectId) && ids.projects.includes(o.projectId)
        ? { ok: true, action: { type: "open_project", projectId: o.projectId } }
        : { ok: false, error: "unknown projectId" };
    case "download_cv":
      return { ok: true, action: { type: "download_cv" } };
    case "open_booking":
      return bookingEnabled() ? { ok: true, action: { type: "open_booking" } } : { ok: false, error: "booking unavailable" };
    default:
      return { ok: false, error: "unknown tool" };
  }
}
