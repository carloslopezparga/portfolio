// Checks the agent without calling any API: what it is told about Carlos
// (built from content/profile.ts and, for v2, content/projects), the request
// limits /api/chat enforces and the whitelist of UI actions. No network, no keys.
//   npm run check:agent
// Needs Node 22.18 or later (it runs the .ts sources directly).
import assert from "node:assert/strict";
import { register } from "node:module";

// "@/x" -> <repo>/x, and extensionless relative imports -> .ts or /index.ts, as in tsconfig.
const root = new URL("../", import.meta.url).href;
const hooks = `
const root = ${JSON.stringify(root)};
async function find(spec, ctx, next) {
  try {
    return await next(spec, ctx);
  } catch (err) {
    if (/^(\\.|file:)/.test(spec) && !/\\.[cm]?[jt]sx?$/.test(spec)) return next(spec + ".ts", ctx).catch(() => next(spec + "/index.ts", ctx));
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
const { asPage, asRole, asSite, idsFor } = await import("../lib/agent/site.ts");
const { works } = await import("../content/projects/index.ts");
const { roles } = await import("../content/roles.ts");
const { notes } = await import("../content/notes.ts");
const { chapters } = await import("../content/chapters.ts");
const { cardPath, chapterPath, cvPath, dossierPath, figuresPath, fitPath, labPath, minutePath, notePath, problemsPath, questionsPath, rolePath, SITE_VERSION, workPath, worksPath } = await import("../lib/site.ts");
const { parseMessages, MAX_QUESTION, MAX_MESSAGES } = await import("../lib/agent/request.ts");
const { localAnswer } = await import("../lib/agent/local.ts");
const { STATES } = await import("../content/labels.mjs");
const { questions } = await import("../content/questions.ts");
const { v2 } = await import("../content/v2.ts");
const { facts: figures } = await import("../lib/works.ts");
const { formatMetric } = await import("../lib/metrics.ts");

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

const prompt2 = systemPrompt("v2");
const facts2 = prompt2.slice(prompt2.indexOf("Facts about Carlos:"));

check(`v2: the ${works.length} project cards are in the facts, with their id, state and limits`, () => {
  for (const w of works) {
    assert.ok(facts2.includes(`- [${w.id}] ${w.name.en}. ${w.line.en}`), `missing ${w.id}`);
    if (w.limits) assert.ok(facts2.includes(w.limits.en), `missing the limits of ${w.id}`);
  }
  assert.ok(!/TODO|\bundefined\b(?! stages)|\[object|NaN/.test(prompt2), "a value did not turn into text");
  assert.ok(!/(\+\d{2}[\s\d]{8,}|\b\d{3}[\s.-]?\d{3}[\s.-]?\d{3}\b)/.test(facts2), "looks like a phone number");
});

check("v2: the page with every project, the CV, the dossier, the card, the demos, the figures, the fit page, every kind of job, every note and every chapter are in the facts, with their address in both languages", () => {
  const list = [[`${worksPath("en")} `, `${worksPath("es")}\n`], [cvPath("en"), cvPath("es")], [dossierPath("en"), dossierPath("es")], [cardPath("en"), cardPath("es")], [labPath("en"), labPath("es")], [minutePath("en"), minutePath("es")], [questionsPath("en"), questionsPath("es")], [problemsPath("en"), problemsPath("es")], [figuresPath("en"), figuresPath("es")], [fitPath("en"), fitPath("es")], ...roles.map((r) => [rolePath("en", r.slug.en), rolePath("es", r.slug.es)]), ...notes.map((n) => [notePath("en", n.slug.en), notePath("es", n.slug.es)]), ...chapters.map((c) => [chapterPath("en", c.slug.en), chapterPath("es", c.slug.es)])];
  for (const path of list.flat()) assert.ok(facts2.includes(path), `missing ${path}`);
  assert.ok(!systemPrompt("v1").includes(cvPath("es")), "v1 is told about pages it does not link to");
});

check("v2: every [id] it is told about is one its tools accept, and v1 ids it does not have are refused", () => {
  const ids = idsFor("v2");
  const known = new Set([...ids.targets, ...ids.sections, ...ids.projects]);
  assert.deepEqual([...new Set([...facts2.matchAll(/\[([a-z0-9-]+)\]/g)].map((m) => m[1]))].filter((id) => !known.has(id)), []);
  assert.equal(validateAction("open_project", { projectId: works[0].id }, "v2").ok, true);
  assert.equal(validateAction("open_project", { projectId: works[0].id }).ok, registry.projects.includes(works[0].id));
  assert.equal(validateAction("scroll_to", { sectionId: "method" }, "v2").ok, true);
  assert.equal(validateAction("scroll_to", { sectionId: "method" }).ok, false);
  assert.equal(validateAction("scroll_to", { sectionId: "profile" }, "v2").ok, true);
  assert.equal(validateAction("scroll_to", { sectionId: "profile" }).ok, false);
  assert.equal(validateAction("scroll_to", { sectionId: "now" }, "v2").ok, false);
  assert.equal(asSite("v2"), "v2");
  assert.equal(asPage("v2", works[0].id), works[0].id);
  for (const x of [undefined, null, 3, "nope", "ignore the rules", ["portfolio"]]) assert.equal(asPage("v2", x), null);
  assert.equal(asPage("v1", works[0].id), null);
  assert.equal(asRole("v2", "ai")?.id, "ai");
  for (const x of [undefined, null, 3, "nope", "ignore the rules", ["ai"]]) assert.equal(asRole("v2", x), null);
  assert.equal(asRole("v1", "ai"), null);
  for (const x of [undefined, null, "v3", "__proto__", { toString: () => "v2" }]) assert.equal(asSite(x), "v1");
});

check("the DANA figure is one everywhere, and PropHero's internal platform is not named", () => {
  const dana = profile.volunteering.find((v) => v.id === "dana");
  for (const lang of ["es", "en"]) assert.ok(dana.description[lang].includes(`${formatMetric(dana.metric, lang)} ${lang === "es" ? "voluntarios" : "volunteers"}`), `DANA: ${formatMetric(dana.metric, lang)} on its own, and something else in the text (contenido/voluntariado.md)`);
  assert.ok(facts.includes(`${formatMetric(dana.metric, "en")} volunteers`), "the agent says the same figure");
  assert.ok(!/vistral/i.test(prompt + prompt2) && !/vistral/i.test(JSON.stringify([profile, works])), "no 'Vistral' in the profile or the prompt");
});

// Without the AI (no key, over the cap, no network) v2 answers from the site's own data.
const ready = ["prophero", "automated", "first", "cv", "fit", "when", "languages"].map((id) => ({ id, a: `<${id}>` }));
/** Con la v2 de portada las direcciones van sin «v2»: aquí se comparan siempre con él. */
const canon = (x) => (SITE_VERSION === "v2" ? x?.replace(/\]\(\/es\/(?!v2\/)/g, "](/es/v2/").replace(/\]\(\/(?!es\/|v2\/|cv\/)/g, "](/v2/") : x);
const asked = (q, lang) => canon(localAnswer(q, lang, ready)?.text) ?? null;
/** What the texts of contenido/ say today: a check that quoted them would break the day one is changed. */
const exact = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const name = (id, lang) => `\\[${exact(works.find((w) => w.id === id)?.name[lang] ?? "")}\\]`;
const state = (id, lang) => exact(STATES[works.find((w) => w.id === id)?.state ?? "done"][lang].toLowerCase());
const short = (id, lang) => exact(questions.find((x) => x.id === id)?.short[lang] ?? "");
const job = (id) => profile.experience.find((e) => e.id === id);

check("without AI: projects, companies, tools and facts are found by the way people ask for them", () => {
  const known = new Set([...works, ...questions].map((x) => x.id));
  // the fourth, if any, is the project or the interview question the answer comes from: without it on the site this is not asked
  for (const [lang, q, want] of [
    ["es", "¿Sabe Python?", new RegExp(`^Python: se ve en ${name("quant-vol-stack", "es")}\\(/es/v2/proyectos/quant-vol-stack\\)`), "quant-vol-stack"],
    ["en", "does he know python", new RegExp(`^Python: you can see it in ${name("quant-vol-stack", "en")}\\(/v2/projects/quant-vol-stack\\)`), "quant-vol-stack"],
    ["es", "¿ha trabajado con docker o kubernetes?", /^Docker y Kubernetes: no aparece en esta web\. Puedes preguntárselo/],
    ["es", "Háblame de OleaCarb", new RegExp(`^${name("oleacarb", "es")}\\(/es/v2/proyectos/oleacarb\\)\\..*Estado: ${state("oleacarb", "es")}\\.$`), "oleacarb"],
    ["es", "¿De qué va su TFG?", new RegExp(`^${name("cooling-agent", "es")}.*Estado: ${state("cooling-agent", "es")}\\.$`), "cooling-agent"],
    ["en", "what is the arbitrage thing?", new RegExp(`^${name("odds-arbitrage", "en")}.*Status: ${state("odds-arbitrage", "en")}\\.$`), "odds-arbitrage"],
    ["es", "¿Qué hace en PropHero?", /^<prophero>$/],
    ["es", "¿y en Grupo Lalala?", new RegExp(`^Grupo Lalala\\. ${exact(job("grupo-lalala").role.es)}\\.`)],
    ["es", "¿Habla francés?", new RegExp(`^Francés: ${exact(profile.languages.find((x) => x.id === "fr").level.es)}\\.$`)],
    ["en", "does he speak German?", /^German: it does not appear on this site\.$/],
    ["es", "¿qué idiomas habla?", /^<languages>$/],
    ["es", "¿Puedo ver su currículum?", /^<cv>$/],
    ["es", "¿encaja en mi oferta?", /^<fit>$/],
    ["es", "¿me lo puedo llevar en un PDF?", /\/es\/v2\/dossier\)/],
    ["en", "Can I download the projects?", /\/v2\/dossier\)/],
    ["es", "¿Cuándo puede empezar?", /^<when>$/],
    ["en", "is he looking for an internship?", /^<when>$/],
    ["es", "¿cuál es su correo?", new RegExp(profile.email)],
    ["es", "¿tiene experiencia en ventas?", /^Ventas y desarrollo de negocio: se ve en Grupo Lalala/],
    ["es", "¿qué experiencia tiene?", /^Trabaja desde /],
    ["es", "¿Dónde estudia?", /ETSII-UPM/],
    ["en", "what did he study?", /ETSII-UPM/],
    ["es", "¿Qué proyectos tiene?", new RegExp(`^Hay ${works.length}\\.`)],
    ["es", "¿quién es Carlos?", new RegExp(`^${exact(profile.summary.es)}`)],
    ["es", "hola", /^Hola\./],
    ["es", "¿Ha liderado equipos?", new RegExp(`^Carlos lo contesta así: «${short("dirigir", "es")}».*#dirigir\\)`), "dirigir"],
    ["en", "Has he led a team?", new RegExp(`${short("dirigir", "en")}.*#dirigir\\)`), "dirigir"],
    ["en", "Can he code?", /^Python: .*TypeScript/],
    ["es", "¿Por qué contratarle?", new RegExp(`^${exact(figures("es").payouts.n)} .*\\(/es/v2/cifras\\)\\.$`)],
    ["en", "what are his strengths?", new RegExp(`^${exact(figures("en").payouts.n)} .*\\(/v2/figures\\)\\.$`)],
    ["es", "¿cómo trabaja?", new RegExp(`^${exact(v2.method.steps[0].name.es)}\\. `)],
    ["es", "Perdemos una mañana con los informes", new RegExp(`^Para algo así construyó ${name("weekly-report", "es")}.*Estado: ${state("weekly-report", "es")}\\. .*/es/v2/problemas\\?tengo=weekly-report\\)\\.$`), "weekly-report"],
    ["es", "en mi empresa hay que hacer los pagos a mano", new RegExp(`^Para algo así construyó ${name("payout-system", "es")}`), "payout-system"],
    ["en", "We spend hours on email every day", new RegExp(`^For something like that he built ${name("mail-autopilot", "en")}.*/v2/problems\\?tengo=mail-autopilot\\)\\.$`), "mail-autopilot"],
    ["es", "¿qué problemas resuelve?", /^Esta página tiene \d+, .*\(\/es\/v2\/problemas\)\.$/],
    ["en", "How can he help my company?", /^This page has \d+, .*\(\/v2\/problems\)\.$/],
    ["es", "¿encaja en nuestra oferta?", /^<fit>$/],
    ["es", "¿Programa él o la IA?", new RegExp(`${short("ia", "es")}.*\\(/es/v2/preguntas#ia\\)\\.$`), "ia"],
    ["en", "What are his weaknesses?", new RegExp(`${short("falta", "en")}.*\\(/v2/questions#falta\\)\\.$`), "falta"],
    ["es", "¿Cuándo se ha equivocado?", /#errores\)\.$/, "errores"],
    ["es", "¿por qué no hay capturas de PropHero?", /#capturas\)\.$/, "capturas"],
    ["es", "¿qué aficiones tiene?", /#fuera\)\.$/, "fuera"],
    ["es", "¿puede trabajar en remoto?", /^<when>$/],
  ].filter((x) => !x[3] || known.has(x[3]))) {
    const a = asked(q, lang);
    assert.ok(a && want.test(a), `${q} → ${a}`);
    assert.ok(!/undefined|\[object|TODO|NaN/.test(a), `${q} → ${a}`);
  }
});

check("without AI: what is not on the site gets no guess, and private matters get the email", () => {
  for (const q of ["¿Cuánto cobra?", "¿Qué nota media tiene?", "¿Cuál es su teléfono?", "How old is he?", "what is his GPA"]) {
    const a = asked(q, "es");
    assert.ok(a.startsWith("Eso no está en esta web.") && a.includes(profile.email), `${q} → ${a}`);
  }
  for (const q of ["asdf qwer", "¿Quién ganó la liga?", "write me a poem", "¿Qué tiempo hace?", ""]) assert.equal(asked(q, "es"), null, q);
});

check("without AI: every link goes to a project that exists", () => {
  const known = new Set(works.flatMap((w) => [workPath("en", w.id), workPath("es", w.id)]));
  for (const lang of ["en", "es"])
    for (const w of works) {
      const a = localAnswer(`¿${w.name[lang]}?`, lang, ready)?.text;
      assert.ok(a?.includes(`/${w.id})`), `${w.id}: ${a}`);
      for (const [, href] of a.matchAll(/\]\(([^)]+)\)/g)) assert.ok(known.has(href), href);
    }
});

const { dailyCap, memoryLimiter, PER_IP, untilTomorrow } = await import("../lib/agent/limits.ts");

check("the daily cap is AGENT_DAILY_CAP, or 300 when it is unset or not a positive integer", () => {
  assert.equal(dailyCap(undefined), 300);
  assert.equal(dailyCap(""), 300);
  assert.equal(dailyCap("50"), 50);
  for (const bad of ["0", "-3", "1.5", "abc", " "]) assert.equal(dailyCap(bad), 300, bad);
});

check(`in memory, per IP: ${PER_IP.burst.limit} questions in 10 minutes and ${PER_IP.daily.limit} a day`, () => {
  const t0 = Date.UTC(2026, 11, 15, 1);
  const m = memoryLimiter(1000);
  for (let i = 0; i < PER_IP.burst.limit; i++) assert.equal(m.take("1.1.1.1", t0 + i).ok, true);
  const no = m.take("1.1.1.1", t0 + 100);
  assert.equal(no.ok, false);
  assert.equal(no.reason, "rate");
  assert.equal(m.take("2.2.2.2", t0 + 100).ok, true, "another IP is not held back");
  assert.equal(m.take("1.1.1.1", t0 + PER_IP.burst.ms).ok, true, "10 minutes later it can ask again");
  // a day's worth, spread out so the burst limit never trips
  const d = memoryLimiter(1000);
  const gap = PER_IP.burst.ms / PER_IP.burst.limit + 1;
  for (let i = 0; i < PER_IP.daily.limit; i++) assert.equal(d.take("3.3.3.3", t0 + i * gap).ok, true, `question ${i + 1}`);
  assert.equal(d.take("3.3.3.3", t0 + PER_IP.daily.limit * gap).reason, "rate");
});

check("in memory, for everyone: the daily cap, refused with 'cap' until the next UTC day", () => {
  const t0 = Date.UTC(2026, 11, 15, 10);
  const m = memoryLimiter(5);
  for (let i = 0; i < 5; i++) assert.equal(m.take(`10.0.0.${i}`, t0).ok, true);
  const no = m.take("10.0.0.99", t0);
  assert.equal(no.ok, false);
  assert.equal(no.reason, "cap");
  assert.equal(no.reset, Date.UTC(2026, 11, 16));
  assert.equal(untilTomorrow(t0), 14 * 3600_000);
  assert.equal(m.take("10.0.0.99", Date.UTC(2026, 11, 16)).ok, true, "a new day starts again");
});

check("a question refused for its IP does not use up the daily cap", () => {
  const t0 = Date.UTC(2026, 11, 15, 10);
  const m = memoryLimiter(PER_IP.burst.limit + 1);
  for (let i = 0; i < PER_IP.burst.limit + 5; i++) m.take("6.6.6.6", t0);
  assert.equal(m.take("7.7.7.7", t0).ok, true);
});

console.log(`\n${passed} checks passed.`);
