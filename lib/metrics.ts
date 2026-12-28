import type { L, Locale, Metric, StackRef } from "@/content/types";

/** Thousands with the language's separator, always grouped: "6,400" / "6.400"; with decimals, "7.02" / "7,02". */
export function formatNumber(n: number, lang: Locale, decimals = 0) {
  const [int, frac] = n.toFixed(decimals).split(".");
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, lang === "es" ? "." : ",");
  return frac ? `${grouped}${lang === "es" ? "," : "."}${frac}` : grouped;
}

export const metricSuffix = (m: Pick<Metric, "suffix">, lang: Locale) => (typeof m.suffix === "string" ? m.suffix : (m.suffix?.[lang] ?? ""));

/** "~400", "6,400+", "−80%" (or the Spanish "6.400+", "−80 %"). */
export function formatMetric(m: Omit<Metric, "prefix"> & { prefix?: string | L }, lang: Locale, value = m.value) {
  return `${typeof m.prefix === "object" ? m.prefix[lang] : (m.prefix ?? "")}${formatNumber(value, lang, m.decimals)}${metricSuffix(m, lang)}`;
}

/** Label of a project's stack entry (a skill id is resolved by the caller). */
export const isSkill = (s: StackRef): s is Exclude<StackRef, { label: string }> => typeof s === "string";
