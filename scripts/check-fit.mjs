// Checks the reader behind «¿Encajo en tu oferta?» (lib/fit.ts) without a browser: what it finds in a posting, what it must not
// find, and that everything it points to exists. No network, no keys.
//   npm run check:fit
// Needs Node 22.18 or later (it runs the .ts sources directly).
import assert from "node:assert/strict";
import { register } from "node:module";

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

const { asks, samples, tongues } = await import("../content/fit.ts");
const { works } = await import("../content/projects/index.ts");
const { profile } = await import("../content/profile.ts");
const { read, settle, toHash, fromHash } = await import("../lib/fit.ts");
const { topics } = await import("../lib/evidence.ts");
const { fuera } = await import("./contenido/index.mjs");
const gone = fuera(); // projects taken off the site: the topics that name them go on with the rest

let passed = 0;
const check = (name, run) => {
  run();
  passed++;
  console.log(`ok  ${name}`);
};
/** «python sql+ -en»: the topics found, in order; + when it is only a nice-to-have, - in front of a language */
const got = (text) => {
  const r = read(text);
  return [...r.asks.map((h) => h.id + (h.plus ? "+" : "")), ...r.tongues.map((h) => `-${h.id}${h.plus ? "+" : ""}`)].join(" ");
};
const is = (text, want) => assert.equal(got(text), want, text);

check("every project, job and tool behind a topic exists", () => {
  const labels = new Set(works.flatMap((w) => w.stack.map((s) => (typeof s === "string" ? s : s.label))));
  for (const a of asks) {
    for (const id of (a.works ?? []).filter((x) => !gone.includes(x))) assert.ok(works.some((w) => w.id === id && !w.plan), `${a.id}: no project «${id}», or it is still only a plan`);
    // not a failure: the card that named it may have been changed or taken off, and then the topic comes out as missing
    for (const u of a.uses ?? []) if (!labels.has(u)) console.log(`note  ${a.id}: no card names «${u}» today`);
    for (const id of a.jobs ?? []) assert.ok(profile.experience.some((e) => e.id === id), `${a.id}: no job «${id}»`);
    for (const id of a.volunteering ?? []) assert.ok(profile.volunteering.some((v) => v.id === id), `${a.id}: no volunteering «${id}»`);
    for (const id of a.unless ?? []) assert.ok(asks.some((x) => x.id === id), `${a.id}: no topic «${id}»`);
  }
});

check("ids are unique and fit in a link, and no term belongs to two topics", () => {
  assert.equal(new Set(asks.map((a) => a.id)).size, asks.length);
  const seen = new Map();
  for (const a of [...asks, ...tongues])
    for (const w of [a.words, a.exact].filter(Boolean).join(",").split(",").map((x) => x.trim())) {
      assert.ok(w && !seen.has(w), `«${w}» is in ${seen.get(w)} and in ${a.id}`);
      seen.set(w, a.id);
    }
  for (const a of asks) assert.match(a.id, /^[a-z0-9][a-z0-9-]*$/);
});

check("it also looks for what is not on the site, and says so", () => {
  for (const lang of ["en", "es"]) {
    const all = topics(lang);
    const none = all.filter((x) => x.level === "none");
    assert.ok(none.length >= 25, `only ${none.length} missing topics`);
    for (const x of all) assert.equal(x.level === "none", x.at.length === 0, x.id);
    for (const x of all) for (const a of x.at) assert.ok(a.label && a.href.startsWith("/"), x.id);
  }
});

check("what only comes from a course is «studied», not «done»", () => {
  for (const x of topics("en")) {
    const { jobs = [], volunteering = [] } = asks.find((a) => a.id === x.id);
    assert.ok(!x.works.includes("cs50-ai"), `${x.id}: a course is not a project`);
    assert.equal(x.level === "done", x.works.length + jobs.length + volunteering.length > 0, x.id);
  }
});

check("words that look alike stay apart", () => {
  is("- JavaScript", "typescript");
  is("- Java y JavaScript", "java typescript");
  is("- C++ y C#", "cpp dotnet");
  is("- Power BI", "bi-tools");
  is("- BI y reporting", "dashboards");
  is("- React Native", "mobile");
  is("- React", "react");
  is("- R, Python", "r python");
  is("- R&D, I+R", "r");
  is("- Google Sheets y Google Cloud", "excel cloud");
  is("- sistemas operativos", "");
  is("- operaciones", "operations");
  is("- PostgreSQL", "sql");
  is("- agentes de IA", "llm");
  is("- IA", "ai");
  is("- ahí, día, MAIA, maian", "");
  is("- base de datos vectorial", "rag");
});

check("accents, hyphens and capitals make no difference", () => {
  is("- ESTADÍSTICA", "stats");
  is("- estadistica", "stats");
  is("- front end", "react");
  is("- Front-End", "react");
  is("- análisis   de\u00a0datos", "analysis");
});

check("the company's introduction and the benefits are not requirements", () => {
  is("Sobre Acme\nUsamos Kubernetes y Go.\nRequisitos\n- Python\nBeneficios\n- Clases de inglés\n- Formación en IA", "python");
  is("About us\nWe run on AWS.\nWho you are\nSQL\nWhat we offer\nEnglish classes", "sql");
  is("Ofrecemos clases de inglés. Pedimos Python.", "python");
  is("About you\n- Python", "python");
});

check("a nice-to-have is marked as one, by its heading or in its own sentence", () => {
  is("Requisitos\n- Python\nValorable\n- SAP\n- Docker", "python erp+ docker+");
  is("Requisitos\nPython\nValorable\nSAP\nExperiencia con Docker", "python erp+ docker+");
  is("- Python. Se valora SQL.", "python sql+");
  is("- Docker is a plus", "docker+");
  is("Nice to have\n- French", "-fr+");
  is("Preferred qualifications\n- SQL\nMinimum qualifications\n- Python", "sql+ python");
});

check("a nice-to-have can be only part of a sentence", () => {
  is("- Python (C++ or R is a plus)", "python cpp+ r+");
  is("- Python (imprescindible), SQL (deseable)", "python sql+");
  is("- Fluent in English and Spanish, German is a plus", "-en -es -de+");
  is("- Inglés alto, francés valorable", "-en -fr+");
  is("- Python, se valora SQL", "python sql+");
  is("- SQL, Python or R is a plus", "sql+ python+ r+");
});

check("a list item that says «valorable» is not a heading, and «Aspen Plus» is not a nice-to-have", () => {
  is("Requisitos\nPython\nConocimientos de SAP valorables\nInglés medio", "python erp+ -en");
  is("- Simulación de procesos en Aspen Plus", "simulation process-sim");
  is("Python\nY si además…\nSabes SQL", "python sql+");
  is("Plus\nSQL", "sql+");
});

check("when one of a list is enough, the others are not missing", () => {
  // the levels are made up: the real ones change with the cards
  const level = { python: "done", react: "done", svelte: "done", ml: "studied" };
  const left = (text) => {
    const r = settle(read(text), (id) => level[id] ?? "none");
    return [r.asks.map((h) => h.id).join(" "), ...Object.entries(r.instead).map(([k, v]) => `${k} for ${v.join(", ")}`)].join(" | ");
  };
  assert.equal(left("- Java, C++ or Python"), "python | python for Java, C++");
  assert.equal(left("- One or more of: Java, Go, Python"), "python | python for Java");
  assert.equal(left("- Dominio de al menos uno de estos lenguajes: C++, Java, Python"), "python | python for C++, Java");
  assert.equal(left("- React, Svelte o Vue"), "react svelte | react for Vue");
  assert.equal(left("- PyTorch or TensorFlow"), "ml | ml for PyTorch");
  // si pide las dos, o la nombra suelta en otro sitio, sí falta
  assert.equal(left("- Java, C++ and Python"), "java cpp python");
  assert.equal(left("- Java or Python\n- Java"), "java python");
  assert.equal(left("- Docker or AWS"), "docker cloud");
});

check("what the posting waives is not asked for", () => {
  is("No es necesaria experiencia en Python. Pedimos SQL.", "sql");
  is("SQL. No Python experience is required.", "sql");
  is("You don't need Java.", "");
});

check("who you report to is not a requirement", () => is("You will be reporting to the Head of Sales and Marketing.\n- Python", "python"));

check("years, degree and contract are read as facts", () => {
  assert.equal(read("- 3+ years of professional experience in Python").years, "3+ years of professional experience");
  assert.equal(read("- Al menos 2 años de experiencia").years, "2 años de experiencia");
  assert.equal(read("- Experiencia mínima de 2 años").years, "Experiencia mínima de 2 años");
  assert.equal(read("- 3+ years of software engineering or technical consulting experience").years, "3+ years of software engineering or technical consulting experience");
  assert.equal(read("- Empresa con 20 años de historia").years, undefined);
  assert.deepEqual(read("- Grado en Ingeniería Industrial").degree.said, ["Grado en", "Ingeniería Industrial"]);
  assert.deepEqual(read("Qué ofrecemos\n- Prácticas en Madrid").deal.said, ["Prácticas", "Madrid"]);
});

check("the examples ask for something in every group and read the same in both languages", () => {
  const level = Object.fromEntries(topics("es").map((x) => [x.id, x.level]));
  for (const s of samples) {
    const [es, en] = ["es", "en"].map((l) => read(s.text[l]));
    const ids = (r) => r.asks.map((h) => h.id + (h.plus ? "+" : "")).sort().join(" ");
    assert.equal(ids(es), ids(en), s.id);
    const levels = new Set(es.asks.map((h) => level[h.id]));
    assert.ok(levels.has("done") && levels.has("none"), `${s.id}: ${[...levels]}`);
  }
});

check("a result fits in a link and comes back the same, and a broken link is ignored", () => {
  const r = read(samples[2].text.es);
  const back = fromHash(toHash(r));
  assert.deepEqual(back.asks.map((h) => [h.id, h.plus]), r.asks.map((h) => [h.id, h.plus]));
  assert.deepEqual(back.tongues.map((h) => [h.id, h.plus]), r.tongues.map((h) => [h.id, h.plus]));
  assert.ok(!toHash(r).includes("ventaja") && toHash(r).length < 400);
  for (const x of ["", "#top", "#pide=", "#pide=nada", "#pide=<script>", "#pide=" + "a".repeat(5000)]) assert.equal(fromHash(x), null, x);
});

check("a very long text does not hang it", () => {
  const t = performance.now();
  read("Python y SQL, con 3 años de experiencia en ventas.\n".repeat(2000));
  read("a".repeat(20000));
  read("- ".repeat(10000));
  assert.ok(performance.now() - t < 3000, `${Math.round(performance.now() - t)} ms`);
});

console.log(`\n${passed} checks passed.`);
