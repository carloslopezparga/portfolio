import { type Ask, asks, tongues } from "@/content/fit";
import { profile, refLabels } from "@/content/profile";
import { works } from "@/content/projects";
import type { Locale } from "@/content/types";
import { formatMonth } from "./i18n";
import { versionPath, workPath, worksPath } from "./site";
import { experience, partPath } from "./works";

/** Lo que hay en esta web de cada cosa que puede pedir una oferta, ya en un idioma. */
export interface Topic {
  id: string;
  name: string;
  /** hecho en un proyecto o un trabajo, solo estudiado, o no está */
  level: "done" | "studied" | "none";
  at: { label: string; href: string }[];
  /** cuántos proyectos más, y dónde verlos todos */
  more?: { n: number; href: string };
  also?: string;
  /** los proyectos que lo demuestran, del que más al que menos: con ellos se monta el dossier de una oferta */
  works: string[];
}

/** Los proyectos de un curso cuentan como estudiado, no como hecho. */
const COURSE = ["cs50-ai"];
const SHOWN = 4;

export function topics(lang: Locale): Topic[] {
  const home = versionPath("v2", lang);
  const all = worksPath(lang);
  // lo que aún es un plan no prueba nada
  const built = works.filter((w) => !w.plan);
  return asks.map((a: Ask) => {
    const uses = (w: (typeof works)[number]) => !!a.uses?.some((u) => w.stack.some((s) => (typeof s === "string" ? s : s.label) === u));
    const first = (a.works ?? []).flatMap((id) => works.find((w) => w.id === id) ?? []);
    const list = [...first, ...built.filter((w) => !first.includes(w) && (uses(w) || (a.field && w.fields.includes(a.field))))];
    const real = list.filter((w) => !COURSE.includes(w.id));
    const jobs = (a.jobs ?? []).map((id) => ({ label: experience.find((e) => e.id === id)!.company, href: partPath(id, lang) }));
    const good = (a.volunteering ?? []).map((id) => ({ label: profile.volunteering.find((v) => v.id === id)!.title[lang], href: `${home}#volunteering` }));
    const studies = (a.studies ?? []).map((id) => ({ label: id === "upm" ? "ETSII-UPM" : refLabels[id][lang], href: id === "upm" ? partPath(id, lang) : `${home}#education` }));
    const level = real.length || jobs.length || good.length ? "done" : list.length || studies.length ? "studied" : "none";
    const room = Math.max(1, SHOWN - jobs.length - good.length);
    const shown = list.length > room + 1 ? list.slice(0, room) : list;
    const tool = a.uses?.length === 1 ? built.flatMap((w) => w.stack).find((s) => (typeof s === "string" ? s : s.label) === a.uses![0]) : undefined;
    const label = typeof tool === "string" ? profile.stack.find((s) => s.id === tool)!.label[lang] : tool?.label;
    return {
      id: a.id,
      name: a.name[lang],
      level,
      at: [...jobs, ...shown.map((w) => ({ label: w.name[lang], href: workPath(lang, w.id) })), ...good, ...(level === "studied" || !list.length ? studies : [])],
      ...(list.length > shown.length ? { more: { n: list.length - shown.length, href: a.field ? `${all}?tema=${a.field}` : label && !first.length ? `${all}?con=${encodeURIComponent(label)}` : all } } : {}),
      ...(a.also ? { also: a.also[lang] } : {}),
      works: real.map((w) => w.id),
    };
  });
}

/** Los idiomas que puede pedir una oferta, con el nivel del perfil si está. */
export const languages = (lang: Locale) => tongues.map((x) => ({ id: x.id, name: x.name[lang], level: profile.languages.find((l) => l.id === x.id)?.level[lang] ?? null }));

/** Lo que se pone al lado cuando la oferta habla de años o de titulación. */
export function record(lang: Locale) {
  const since = profile.experience.map((e) => e.start).filter((x) => typeof x === "string").sort()[0];
  const upm = profile.education[0];
  return {
    since: formatMonth(since, lang),
    degree: `${upm.degree[lang]}, ${upm.short}, ${String(upm.start).slice(0, 4)}–${String(upm.end).slice(0, 4)}`,
  };
}
