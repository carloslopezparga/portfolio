/** The projects whose card shows a scene drawn in code (components/projects/loops/, from scripts/loops/). Shared by the server and the client. */
export const SCENE_IDS = ["job-hunt-copilot", "mail-autopilot", "cooling-agent", "cs50-ai"] as const;
export type SceneId = (typeof SCENE_IDS)[number];
export const hasScene = (id: string): id is SceneId => (SCENE_IDS as readonly string[]).includes(id);
