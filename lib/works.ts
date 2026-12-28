import { profile } from "@/content/profile";
import { FIELDS, PLACES, STATES, type Work, works } from "@/content/projects";
import type { Experience, Locale, StackRef } from "@/content/types";
import { v2 } from "@/content/v2";
import { workPath } from "./site";

export const stackLabel = (s: StackRef, lang: Locale) => (typeof s === "string" ? profile.stack.find((x) => x.id === s)!.label[lang] : s.label);

/** Los puestos, con lo que la v2 cuenta de otra manera. */
export const experience: Experience[] = profile.experience.map((e) => ({ ...e, ...(v2.jobs as Record<string, Partial<Experience>>)[e.id] }));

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
    before: w.before[lang],
    now: w.now[lang],
    tags: [w.place, ...w.fields] as string[],
    text: plain([w.name[lang], w.line[lang], w.where[lang], STATES[w.state][lang], ...w.fields.map((f) => FIELDS[f][lang]), ...w.stack.map((s) => stackLabel(s, lang)), ...w.built.map((b) => b[lang])].join(" ")),
  }));

/** Filtros que tienen algún proyecto, en orden. */
export const filters = (lang: Locale) =>
  [...Object.entries(PLACES), ...Object.entries(FIELDS)].map(([id, label]) => ({ id, label: label![lang] })).filter((f) => works.some((w) => ([w.place, ...w.fields] as string[]).includes(f.id)));

/** El siguiente, para el final de cada página: da la vuelta al llegar al último. */
export const nextOf = (w: Work) => works[(works.indexOf(w) + 1) % works.length];
