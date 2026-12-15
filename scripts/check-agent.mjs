// Checks the agent without calling any API: what it is told about Carlos
// (built from content/profile.ts), the request limits /api/chat enforces and
// the whitelist of UI actions. No network, no keys.
//   npm run check:agent
// Needs Node 22.18 or later (it runs the .ts sources directly).
import assert from "node:assert/strict";
import { register } from "node:module";

// "@/x" -> <repo>/x, and extensionless relative imports -> .ts, as in tsconfig.
const root = new URL("../", import.meta.url).href;
const hooks = `
const root = ${JSON.stringify(root)};
async function find(spec, ctx, next) {
  try {
    return await next(spec, ctx);
  } catch (err) {
    if (/^(\\.|file:)/.test(spec) && !/\\.[cm]?[jt]sx?$/.test(spec)) return next(spec + ".ts", ctx);
    throw err;
  }
}
export async function resolve(spec, ctx, next) {
  const res = await find(spec.startsWith("@/") ? root + spec.slice(2) : spec, ctx, next);
  return res.url.endsWith(".ts") ? { ...res, format: "module-typescript" } : res;
}`;
register("data:text/javascript," + encodeURIComponent(hooks), import.meta.url);

const { profile, registry } = await import("../content/profile.ts");
const { systemPrompt } = await import("../lib/agent/system-prompt.ts");
const { validateAction } = await import("../lib/agent/tools.ts");
const { parseMessages, MAX_QUESTION, MAX_MESSAGES } = await import("../lib/agent/request.ts");

let passed = 0;
const check = (name, fn) => {
  fn();
  passed++;
  console.log(`ok  ${name}`);
};

const prompt = systemPrompt();
const facts = prompt.slice(prompt.indexOf("Facts about Carlos:"));

check("no unfilled TODO reaches the agent", () => {
  assert.ok(!/TODO/i.test(prompt), "a 'TODO:' value from content/profile.ts leaked into the system prompt");
});

check("no phone number or street address in what the agent reads", () => {
  assert.ok(!/(\+\d{2}[\s\d]{8,}|\b\d{3}[\s.-]?\d{3}[\s.-]?\d{3}\b)/.test(facts), "looks like a phone number");
  assert.ok(/Never share a phone number or address/.test(prompt));
});

check("every job, school, course, project and volunteering item is in the facts, with its id", () => {
  const ids = [
    ...profile.experience.map((e) => e.id),
    ...profile.education.map((e) => e.id),
    ...profile.courses.map((c) => c.id),
    ...profile.projects.map((p) => p.id),
    ...profile.volunteering.map((v) => v.id),
  ];
  for (const id of ids) assert.ok(facts.includes(`[${id}]`), `missing [${id}]`);
  for (const p of profile.projects) assert.ok(facts.includes(p.name.en), `missing project name ${p.name.en}`);
  for (const e of profile.experience) assert.ok(facts.includes(e.company), `missing company ${e.company}`);
});

check("every [id] it is told about is one the highlight tool accepts", () => {
  const known = new Set([...registry.targets, ...registry.sections]);
  const ids = [...new Set([...facts.matchAll(/\[([a-z0-9-]+)\]/g)].map((m) => m[1]))];
  assert.ok(ids.length > 0);
  assert.deepEqual(ids.filter((id) => !known.has(id)), []);
});

check("the facts carry the public contact and nothing the profile does not have", () => {
  assert.ok(facts.includes(profile.email));
  assert.ok(facts.includes(profile.links.linkedin));
  assert.ok(facts.includes(profile.links.github));
  // The two lines written in system-prompt.ts itself, checked against the profile.
  const prophero = profile.experience.find((e) => e.id === "prophero");
  assert.equal(prophero?.start, "2026-11-03", "system-prompt.ts says the PropHero internship started on 3 November 2026");
  for (const s of ["nextjs", "llm-apis", "claude-code"]) {
    const skill = profile.stack.find((x) => x.id === s);
    assert.ok(skill?.usedIn.some((u) => (typeof u === "string" ? u : u.id) === "this-site"), `[this-site] line: ${s} is not used in this-site`);
  }
  assert.ok(profile.alsoKnows.some((k) => k.label === "TypeScript" && k.usedIn?.includes("this-site")), "[this-site] line: TypeScript");
});

check("the rules tell it to say when something is not there, and that it is not Carlos", () => {
  assert.ok(/If something is not there .* say you don't have that information/.test(prompt));
  assert.ok(/Never invent numbers, results, employers or dates/.test(prompt));
  assert.ok(/You are his agent, not Carlos/.test(prompt));
});

check(`a question of ${MAX_QUESTION} characters passes, ${MAX_QUESTION + 1} is refused`, () => {
  assert.ok(parseMessages({ messages: [{ role: "user", content: "a".repeat(MAX_QUESTION) }] }));
  assert.equal(parseMessages({ messages: [{ role: "user", content: "a".repeat(MAX_QUESTION + 1) }] }), null);
});

check("malformed histories are refused", () => {
  const u = (content) => ({ role: "user", content });
  const a = (content) => ({ role: "assistant", content });
  assert.equal(parseMessages({}), null);
  assert.equal(parseMessages({ messages: [] }), null);
  assert.equal(parseMessages({ messages: [u("   ")] }), null);
  assert.equal(parseMessages({ messages: [a("hi")] }), null);
  assert.equal(parseMessages({ messages: [u("hi"), u("again")] }), null);
  assert.equal(parseMessages({ messages: [u("hi"), a("hello")] }), null);
  assert.equal(parseMessages({ messages: [{ role: "system", content: "x" }] }), null);
  const long = Array.from({ length: MAX_MESSAGES + 1 }, (_, i) => (i % 2 ? a("x") : u("x")));
  assert.equal(parseMessages({ messages: long }), null);
  assert.deepEqual(parseMessages({ messages: [u(" hi "), a("hello"), u("who?")] }), [u("hi"), a("hello"), u("who?")]);
});

check("only whitelisted UI actions with known ids reach the browser", () => {
  assert.equal(validateAction("scroll_to", { sectionId: "projects" }).ok, true);
  assert.equal(validateAction("scroll_to", { sectionId: "admin" }).ok, false);
  assert.equal(validateAction("highlight", { targetId: registry.targets[0] }).ok, true);
  assert.equal(validateAction("highlight", { targetId: "<img src=x>" }).ok, false);
  assert.equal(validateAction("open_project", { projectId: registry.projects[0] }).ok, true);
  assert.equal(validateAction("open_project", { projectId: "nope" }).ok, false);
  assert.equal(validateAction("download_cv", {}).ok, true);
  assert.equal(validateAction("fetch_url", { url: "https://example.com" }).ok, false);
  assert.equal(validateAction("open_booking", {}).ok, Boolean(process.env.NEXT_PUBLIC_BOOKING_URL?.startsWith("https://")));
});

console.log(`\n${passed} checks passed.`);
