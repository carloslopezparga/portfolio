import { type Pair, PAIRS } from "@/components/v2/threads/colors";
import { chapters } from "@/content/chapters";
import { notes } from "@/content/notes";
import { pieces } from "@/content/pieces";
import { jobs, profile, refLabels } from "@/content/profile";
import { FIELDS, PLACES, STATES, type Work, workIds, works } from "@/content/projects";
import type { DemoId } from "@/content/projects/types";
import { type Experience, has, type Locale, type RefId, type StackRef } from "@/content/types";
import { v2 } from "@/content/v2";
import { formatRange } from "./i18n";
import { formatMetric } from "./metrics";
import { chapterPath, notePath, versionPath, workPath, worksPath } from "./site";

export const stackLabel = (s: StackRef, lang: Locale) => (typeof s === "string" ? profile.stack.find((x) => x.id === s)!.label[lang] : s.label);

/** Cuándo se hizo, tal como se lee en su ficha: un intervalo, un mes o nada si no se sabe. */
export function dates(w: Work, lang: Locale) {
  const month = (d: NonNullable<Work["from"]>) => formatRange(d, d, lang).split(" – ")[0];
  return w.when ? w.when[lang] : w.from ? (w.to || w.state !== "done" ? formatRange(w.from, w.to ?? null, lang) : month(w.from)) : w.to ? month(w.to) : null;
}

/** Los puestos, con lo que la v2 cuenta de otra manera. */
export const experience: Experience[] = jobs.map((e) => ({ ...e, ...(v2.jobs as Record<string, Partial<Experience>>)[e.id] }));

/** Las cuatro cifras de la portada, que son también las de la última hoja del dossier. Salen del perfil. La de PropHero, si tiene algún proyecto en marcha. */
type Fact = { n: string; text: string };
export function facts(lang: Locale): Record<Exclude<keyof typeof v2.facts, "tools">, Fact> & { tools?: Fact } {
  const fact = (id: keyof typeof v2.facts, n: string): Fact => ({ n, text: v2.facts[id][lang] });
  const metric = (id: string) => experience.find((e) => e.id === id)!.metrics?.[0];
  const honours = profile.education.flatMap((e) => e.chips ?? []).filter((c) => has(c) && /Matrícula/.test(c.label.en)).length;
  const tools = metric("prophero");
  return {
    payouts: fact("payouts", formatMetric(metric("classy-night-society")!, lang)),
    ...(tools ? { tools: fact("tools", formatMetric(tools, lang)) } : {}),
    events: fact("events", formatMetric(metric("grupo-lalala")!, lang)),
    honours: fact("honours", String(honours)),
  };
}

/** Dónde está cada trabajo en la portada. */
export const jobAt: Record<string, string> = { prophero: "prophero", "grupo-lalala": "lalala", induforum: "induforum", "classy-night-society": "classy" };

/** Los proyectos hechos en cada trabajo. */
export const madeAt = (id: string) => works.filter((w) => (id === "prophero" ? w.place === "prophero" : id === "classy-night-society" && w.place === "company"));

/** La página de una etapa (content/chapters.ts), por el id de su puesto o de sus estudios, o por su parte de la portada. */
export const chapterAt = (id: string, lang: Locale) => {
  const c = chapters.find((x) => x.id === id || x.home === id);
  return c ? chapterPath(lang, c.slug[lang]) : null;
};
/** A dónde mandar a quien quiera saber más de un trabajo, de los estudios o de una parte de la portada: a su página, si la tiene. */
export const partPath = (id: string, lang: Locale) => chapterAt(id, lang) ?? `${versionPath("v2", lang)}#${jobAt[id] ?? id}`;
/** La de un proyecto: la etapa que tiene un tramo para él. */
export const chapterFor = (w: Work, lang: Locale) => chapterAt(chapters.find((c) => c.path.legs.some((l) => l.id === w.leg))?.id ?? "", lang);

/** Las demos que se pueden probar, en su orden (content/pieces.ts), de dónde es cada una y con qué colores (`fig`). Si su proyecto ya no está en la web, ella tampoco. */
export const demos = (lang: Locale) =>
  (Object.keys(pieces) as DemoId[]).flatMap((id) => {
    const w = works.find((x) => x.demo === id);
    const e = experience.find((x) => x.demo === id);
    const n = notes.find((x) => x.parts.some((p) => p.demo === id));
    const at = w
      ? { from: w.name[lang], href: workPath(lang, w.id), of: "work" as const, fig: w.id }
      : e
        ? { from: e.company, href: partPath(e.id, lang), of: "job" as const, fig: jobAt[e.id] }
        : n && { from: n.title[lang], href: notePath(lang, n.slug[lang]), of: "note" as const, fig: n.work };
    return at ? [{ id, name: pieces[id][lang], ...at }] : [];
  });

/** Los colores de un proyecto son los de la etapa en la que se hizo (components/v2/threads/colors.ts). */
const BY_PLACE = { prophero: PAIRS.prophero, university: PAIRS.upm, company: PAIRS.classy, own: PAIRS.own } as const;
export const pairOf = (w: Work): Pair => BY_PLACE[w.place];

const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Lo que la galería necesita de cada ficha, ya en un idioma. */
export const tiles = (lang: Locale) =>
  works.map((w) => ({
    id: w.id,
    href: workPath(lang, w.id),
    name: w.name[lang],
    line: w.line[lang],
    where: w.where[lang],
    state: STATES[w.state][lang],
    on: w.state === "live",
    colors: pairOf(w),
    before: w.before[lang],
    now: w.now[lang],
    tags: [w.place, ...w.fields] as string[],
    text: plain([w.name[lang], w.line[lang], w.where[lang], STATES[w.state][lang], ...w.fields.map((f) => FIELDS[f][lang]), ...w.stack.map((s) => stackLabel(s, lang)), ...w.built.map((b) => b[lang]), w.pain?.[lang] ?? ""].join(" ")),
  }));

/**
 * Dónde se ha usado una herramienta: los proyectos cuya ficha la nombra (SQLite cuenta como SQL) y, además, los trabajos y
 * estudios del perfil que no salgan ya por uno de esos proyectos.
 */
export function uses(id: (typeof profile.stack)[number]["id"], lang: Locale) {
  const has = (w: Work) => w.stack.includes(id) || (id === "automation" && w.fields.includes("automation")) || (id === "sql" && w.stack.some((s) => typeof s !== "string" && s.label === "SQLite"));
  const list = works.filter((w) => !w.plan && has(w));
  const said = new Set<string>([...workIds, ...(list.some((w) => w.place === "prophero") ? ["prophero"] : []), ...(list.some((w) => w.place === "company") ? ["classy-night-society"] : []), "this-site"]);
  const refs = [...(v2.skills.extra[id] ?? []), ...profile.stack.find((s) => s.id === id)!.usedIn.map((u) => (typeof u === "string" ? u : (u as { id: RefId }).id))];
  return { find: id === "automation" ? FIELDS.automation[lang] : stackLabel(id, lang), works: list.map((w) => ({ id: w.id, name: w.name[lang], href: workPath(lang, w.id) })), others: refs.filter((r) => !said.has(r)).map((r) => (r === "giti" ? "ETSII-UPM" : refLabels[r][lang])) };
}

/** Con qué están hechos varios proyectos: cada cosa, y en cuántos. Primero lo que más se repite. */
export function stackCount(list: Work[], lang: Locale) {
  const seen = new Map<string, { ref: StackRef; label: string; n: number }>();
  for (const ref of list.flatMap((w) => (w.plan ? [] : w.stack))) {
    const label = stackLabel(ref, lang);
    const x = seen.get(label);
    if (x) x.n++;
    else seen.set(label, { ref, label, n: 1 });
  }
  return [...seen.values()].sort((a, b) => b.n - a.n);
}

/** Todos los proyectos con una herramienta en el buscador, si la usa más de uno. */
export function others(s: StackRef, lang: Locale): string | null {
  const label = stackLabel(s, lang);
  return works.filter((w) => w.stack.some((x) => stackLabel(x, lang) === label)).length > 1 ? `${worksPath(lang)}?con=${encodeURIComponent(label)}` : null;
}

/** Filtros que tienen algún proyecto, en orden. */
export const filters = (lang: Locale) =>
  [...Object.entries(PLACES), ...Object.entries(FIELDS)].map(([id, label]) => ({ id, label: label![lang] })).filter((f) => works.some((w) => ([w.place, ...w.fields] as string[]).includes(f.id)));

/** El siguiente, para el final de cada página: da la vuelta al llegar al último. */
export const nextOf = (w: Work) => works[(works.indexOf(w) + 1) % works.length];
