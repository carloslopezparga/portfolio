import { story } from "@/content/chapters";
import { minute } from "@/content/minute";
import { problems, solved } from "@/content/problems";
import { profile } from "@/content/profile";
import { STATES, works } from "@/content/projects";
import { interview, questions } from "@/content/questions";
import type { Locale } from "@/content/types";
import { v2 } from "@/content/v2";
import { languages, record, topics } from "@/lib/evidence";
import { read } from "@/lib/fit";
import { cardPath, dossierPath, figuresPath, minutePath, problemsPath, questionsPath, workPath, worksPath } from "@/lib/site";
import type { UIAction } from "@/lib/ui-bus";
import { chapterAt, experience, facts } from "@/lib/works";

/**
 * El agente sin la IA: contesta con los datos de la web a lo que se puede contestar así (un proyecto o una empresa por su nombre,
 * una herramienta, los idiomas, el contacto…). Es lo que hay cuando /api/chat está apagado, no llega o se ha pasado del tope.
 * Si no lo sabe, devuelve null: no adivina.
 */
export interface LocalAnswer {
  text: string;
  go?: UIAction;
}
/** Las preparadas que manda el layout, por su nombre */
type Ready = { id: string; a: string; go?: UIAction };

const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const says = (q: string, phrase: string) => new RegExp(`(^|[^a-z0-9])${plain(phrase).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![a-z0-9])`).test(q);

/** Otras maneras de nombrar un proyecto */
const ALIAS: Record<string, string[]> = {
  "cooling-agent": ["tfg", "trabajo de fin de grado", "trabajo fin de grado", "final-year project", "final year project", "thesis", "bachelor's thesis"],
  "quant-vol-stack": ["polymarket", "bitcoin"],
  "odds-arbitrage": ["arbitraje", "arbitrage"],
  "job-hunt-copilot": ["job hunt copilot", "job-hunt-copilot"],
  "weekly-report": ["informe semanal", "weekly report"],
  "payout-system": ["sistema de pagos", "payout system"],
  "mail-autopilot": ["email autopilot"],
  "machined-part": ["316l"],
  "cs50-ai": ["cs50"],
  portfolio: ["esta web", "esta pagina", "this site", "this website"],
};
/** Con qué palabras se cuenta el problema que resuelve cada uno. Solo se mira si quien escribe habla de lo suyo («perdemos horas con los informes»). */
const TROUBLE: Record<string, RegExp> = {
  "weekly-report": /\binformes?\b|\breports?\b|reporting/,
  "leadership-brief": /\bdireccion\b|\bcomite|\bjefes?\b|management|\bboard\b|leadership/,
  "launch-readiness": /lanzamiento|\blanzar|\blaunch|\bplazos?\b|deadline/,
  "renovation-queue": /\bparad[oa]s?\b|atascad|\bcola\b|esperando|\bqueue\b|\bstuck\b|backlog|waiting/,
  "client-timeline": /(fechas?|plazos?).{0,24}cliente|(dates?|deadlines?).{0,24}(client|customer)/,
  "billing-sheet": /de una hoja a otra|copiar? (las )?(cifras|datos)|copiamos|copying|from one sheet to another/,
  "partner-pipeline": /\bcontactos\b|\bleads?\b|\bcrm\b|\bcontacts\b|follow-?ups?\b/,
  "office-3d": /\bagentes\b|\bagents\b/,
  "payout-system": /\bpagos\b|pagamos a|pagar a|payments?\b|payouts?\b|\bpaying\b/,
  "revenue-dashboard": /factura|\bcobros\b|finanzas|no cuadra|invoic|finance|reconcil/,
  "contract-revenue": /\bcontratos\b|cada contrato|\bcontracts\b|every contract/,
  "handover-demo": /traspas|faltan datos|datos (sin rellenar|incompletos)|handover|hand-?off|missing (data|fields)/,
  "job-hunt-copilot": /documentos|curriculums|candidatos|documents|resumes|candidates/,
  "mail-autopilot": /\bcorreos?\b|bandeja|\be-?mails?\b|inbox/,
  "quant-vol-stack": /\bmodelos?\b|prediccion|\bmodels?\b|forecast|backtest/,
  oleacarb: /residuos?\b|\bwaste\b/,
  "machined-part": /fabricar|mecaniza|\bplanos?\b|\bpiezas?\b|manufactur|machining/,
  portfolio: /nuestra (web|pagina)|our (web ?)?site/,
  motionforge: /\bvideos?\b|animacion|animation/,
};
const OURS = /\b(nosotros|nuestr[oa]s?|tenemos|perdemos|hacemos|gastamos|tardamos|recibimos|pagamos|mi (equipo|empresa)|nos (pasa|cuesta|lleva|falta|llegan)|we|our|my (team|company))\b/;
const JOBS: Record<string, string> = { prophero: "prophero", "grupo-lalala": "lalala", induforum: "induforum", "classy-night-society": "classy" };

const T = {
  es: {
    seen: (x: string, at: string, more: number) => `${x}: se ve en ${at}${more ? ` y ${more} más` : ""}.`,
    studied: (x: string, at: string) => `${x}: lo ha estudiado, en ${at}.`,
    none: (x: string) => `${x}: no aparece en esta web.`,
    ask: `Puedes preguntárselo a él: ${profile.email}.`,
    state: "Estado",
    private: "Eso no está en esta web.",
    contact: `Su correo es ${profile.email}. Al final de la página están su LinkedIn y su GitHub, y en [su tarjeta](${cardPath("es")}) puedes guardar el contacto.`,
    since: (x: string) => `Trabaja desde ${x}, a la vez que estudia.`,
    projects: (n: number, x: string) => `Hay ${n}. Para empezar: ${x}.`,
    near: (x: string) => `Para algo así construyó ${x}`,
    solves: (n: number) => `Esta página tiene ${n}, con lo que construyó para cada uno. Marca los que te suenen:`,
    hello: "Hola. Pregunta por un proyecto, una herramienta, una empresa o su experiencia.",
    y: "y",
  },
  en: {
    seen: (x: string, at: string, more: number) => `${x}: you can see it in ${at}${more ? ` and ${more} more` : ""}.`,
    studied: (x: string, at: string) => `${x}: he has studied it, at ${at}.`,
    none: (x: string) => `${x}: it does not appear on this site.`,
    ask: `You can ask him: ${profile.email}.`,
    state: "Status",
    private: "That is not on this site.",
    contact: `His email is ${profile.email}. His LinkedIn and GitHub are at the bottom of the page, and you can save his contact from [his card](${cardPath("en")}).`,
    since: (x: string) => `He has been working since ${x}, alongside his degree.`,
    projects: (n: number, x: string) => `There are ${n}. To start with: ${x}.`,
    near: (x: string) => `For something like that he built ${x}`,
    solves: (n: number) => `This page has ${n}, with what he built for each. Tick the ones that sound familiar:`,
    hello: "Hello. Ask about a project, a tool, a company or his experience.",
    y: "and",
  },
};
const link = (id: string, lang: Locale) => `[${works.find((w) => w.id === id)!.name[lang]}](${workPath(lang, id)})`;
const join = (x: string[], y: string) => (x.length > 1 ? `${x.slice(0, -1).join(", ")} ${y} ${x.at(-1)}` : (x[0] ?? ""));

export function localAnswer(question: string, lang: Locale, ready: Ready[]): LocalAnswer | null {
  const q = plain(question);
  const t = T[lang];
  const has = (re: RegExp) => re.test(q);
  const prepared = (id: string): LocalAnswer | null => {
    const r = ready.find((x) => x.id === id);
    return r ? { text: r.a, go: r.go } : null;
  };

  // un proyecto por su nombre: el más largo manda («Informe semanal de proyectos» antes que «proyectos»)
  const named = works
    .map((w) => ({ w, n: Math.max(0, ...[w.name.es, w.name.en, ...(ALIAS[w.id] ?? [])].filter((x) => says(q, x)).map((x) => x.length)) }))
    .filter((x) => x.n)
    .sort((a, b) => b.n - a.n)
    .slice(0, 2);
  if (named.length) return { text: named.map(({ w }) => `${link(w.id, lang)}. ${w.line[lang]} ${w.now[lang]} ${t.state}: ${STATES[w.state][lang].toLowerCase()}.`).join(" ") };

  // lo que no está en la web no se intenta
  if (has(/salari|sueldo|\bcobra|\bpaid\b|telefono|\bmovil\b|\bphone|whatsapp|\bdireccion\b|\baddress\b|\bedad\b|how old|cuantos anos tiene\b(?!.*experien)|nota media|expediente|\bgpa\b|average grade|\bnovi[ao]\b|\bpareja\b|girlfriend|boyfriend|politic|religi/)) return { text: `${t.private} ${t.ask}` };
  // quien cuenta un problema suyo: el proyecto que resuelve uno parecido
  const near = has(OURS) ? solved.filter((w) => TROUBLE[w.id]?.test(q)).slice(0, 2) : [];
  if (near.length) return { text: `${near.map((w) => `${t.near(link(w.id, lang))}. ${w.line[lang]} ${t.state}: ${STATES[w.state][lang].toLowerCase()}.`).join(" ")} [${problems.name[lang]}](${problemsPath(lang)}?tengo=${near.map((w) => w.id).join(".")}).` };
  if (has(/que problemas?\b|(en que|como) .{0,14}ayudar|servicios|que (podria|puede) hacer (por|para)|(what|which) problems?\b|(can|could) he (help|do for)|\bservices\b/)) return { text: `${t.solves(solved.length)} [${problems.name[lang]}](${problemsPath(lang)}).` };
  if (has(/encaj|\bfit\b|\bvacante|(mi|nuestra|la|una) oferta|job posting|job description|\bopening\b/)) return prepared("fit");
  if (has(/\bcv\b|curricul|\bresume\b/)) return prepared("cv");
  if (has(/\bpdf\b|dossier|descarg|download|imprimi|\bprint\b/)) return { text: `[${v2.dossier.title[lang]}](${dossierPath(lang)}). ${v2.dossier.lead[lang]}` };
  if (has(/contact|\bcorreo de|su correo|\be-?mail\b(?! autopilot)|escribirle|hablar con (el|carlos)|reach him|get in touch|linkedin/)) return { text: t.contact, go: { type: "scroll_to", sectionId: "contact" } };

  // lo que se pregunta en una entrevista: contesta él, y se dice que es él
  const own = questions.find((x) => x.ask.test(q));
  if (own) return { text: `${interview.says[lang].replace("{x}", own.short[lang])} [${interview.whole[lang]}](${questionsPath(lang)}#${own.id}).` };

  const at = Object.entries(JOBS).filter(([, word]) => says(q, word)).map(([id]) => experience.find((e) => e.id === id)!);
  if (at.length === 1 && at[0].id === "prophero") return prepared("prophero");
  if (at.length) return { text: at.map((e) => `${e.company}. ${e.role[lang]}. ${typeof e.summary === "object" ? e.summary[lang] : ""}`).join(" "), go: { type: "highlight", targetId: at[0].id } };

  if (has(/disponib|availab|cuando (puede|podria|empez|esta)|when can|start date|incorpor|(busca|quiere|looking for).*(practicas|internship|trabajo|job)|donde vive|where (is he|does he live)|based in|\bremot|hibrid|hybrid|presencial|on-?site/)) return prepared("when");
  // «¿sabe programar?», «¿es bueno en matemáticas?»: se contesta con lo que lo demuestra
  const r = read(has(/\bcode\b|programa(r|dor)|programmer/) ? "Python, TypeScript" : has(/matemat|\bmaths?\b|mathemat/) ? "Estadística, álgebra lineal" : question);
  if (r.tongues.length) {
    const all = languages(lang);
    return { text: r.tongues.map((h) => all.find((x) => x.id === h.id)!).map((x) => (x.level ? `${x.name}: ${x.level}.` : t.none(x.name))).join(" ") };
  }
  if (has(/idioma|language(?! model)|\bhabla\b|speak/)) return prepared("languages");

  // herramientas y temas, con la misma lista que lee las ofertas
  if (r.asks.length) {
    const all = topics(lang);
    const text = r.asks.slice(0, 3).map((h) => {
      const x = all.find((y) => y.id === h.id)!;
      const places = x.at.map((a) => (/\/(projects|proyectos)\//.test(a.href) ? `[${a.label}](${a.href})` : a.label));
      if (x.level === "none") return t.none(x.name);
      return `${x.level === "studied" ? t.studied(x.name, join(places, t.y)) : t.seen(x.name, x.more ? places.join(", ") : join(places, t.y), x.more?.n ?? 0)}${x.also ? ` ${x.also}.` : ""}`;
    });
    return { text: `${text.join(" ")}${r.asks.slice(0, 3).every((h) => all.find((y) => y.id === h.id)!.level === "none") ? ` ${t.ask}` : ""}` };
  }

  if (has(/contrat|\bhire\b|hiring|destaca|diferencia|stand out|fortaleza|punto fuerte|strength|logro|achiev|impact|lo mejor|\bbest\b(?!.*project)|cifras|figures|numbers/)) return { text: `${Object.values(facts(lang)).map((f) => `${f.n} ${f.text}.`).join(" ")} [${v2.figures.short[lang]}](${figuresPath(lang)}).` };
  if (has(/como trabaja|metodo|how does he work|method|approach|proceso de trabajo/)) return { text: v2.method.steps.map((s) => `${s.name[lang]}. ${s.lead[lang]}`).join(" "), go: { type: "scroll_to", sectionId: "method" } };
  if (has(/voluntari|volunteer|\bdana\b|sudafrica|south africa|banco de alimentos|food bank/)) return { text: `${join(profile.volunteering.map((v) => v.title[lang]), t.y)}.`, go: { type: "scroll_to", sectionId: "volunteering" } };
  if (has(/experien|donde (ha )?trabaj|where (has|does) he work|jobs?\b|empleos/)) return { text: `${t.since(record(lang).since)} ${join(experience.map((e) => e.company), t.y)}.`, go: { type: "scroll_to", sectionId: "experience" } };
  if (has(/estudi|carrera|universidad|\bgrado\b|degree|universit|\bstud(y|ies|ied)|matricula|intercambio|exchange|erasmus/)) return { text: `${record(lang).degree}. ${v2.education.honours[lang]} ${v2.education.exchange[lang]} [${story.more.upm[lang]}](${chapterAt("upm", lang)}).`, go: { type: "scroll_to", sectionId: "education" } };
  if (has(/que ha automatizado|what has he automated/)) return prepared("automated");
  if (has(/(mejor|primer|first|best|start).*(proyecto|project)|(proyecto|project).*(primero|first|mejor|best)/)) return prepared("first");
  if (has(/proyecto|project/)) return { text: `${t.projects(works.length, join(works.slice(0, 4).map((w) => link(w.id, lang)), t.y))} [${v2.projects.see[lang].replace("{n}", String(works.length))}](${worksPath(lang)}).`, go: { type: "scroll_to", sectionId: "projects" } };
  if (has(/quien es|who is|sobre (el|carlos)|about (him|carlos)|hablame de|a que se dedica|what does he do|resum(en|e)|summar|sum (him|it) up|un minuto|one minute/)) return { text: `${profile.summary[lang]} [${minute.link[lang]}](${minutePath(lang)}).`, go: { type: "scroll_to", sectionId: "profile" } };
  if (has(/^\W*(hola|buenas|buenos dias|hey|hi|hello)\b.{0,20}$/)) return { text: t.hello };
  return null;
}
