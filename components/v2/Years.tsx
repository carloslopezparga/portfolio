import { profile } from "@/content/profile";
import type { DateISO, L } from "@/content/types";
import { v2 } from "@/content/v2";
import { wear } from "@/lib/figures";
import { formatRange } from "@/lib/i18n";
import { today } from "@/lib/today";
import { experience, jobAt } from "@/lib/works";

/** «2026-11» o «2026-11-03», en años. Un final cuenta el mes entero. */
const year = (d: string, end = false) => {
  const [y, m, day] = d.split("-").map(Number);
  return y + (m - 1 + (day ? (day - 1) / 30.4 : end ? 1 : 0)) / 12;
};

/** Qué se ha hecho a la vez que qué: los trabajos, la carrera y el intercambio, en una línea de años. Cada fila lleva a su sitio. */
export async function Years({ lang }: { lang: "en" | "es" }) {
  const t = <T,>(x: L<T>) => x[lang];
  const c = v2.experience;
  const now = year(new Date(await today()).toISOString().slice(0, 10));
  const upm = profile.education[0];
  const away = profile.future.erasmus;
  const rows: { id: string; name: string; start: DateISO; end: DateISO | null; to: string; fig: string }[] = [
    ...experience.map((e) => ({ id: e.id, name: e.company, start: e.start as DateISO, end: e.end as DateISO | null, to: jobAt[e.id], fig: jobAt[e.id] })),
    { id: "upm", name: upm.short, start: upm.start as DateISO, end: upm.end as DateISO, to: "education", fig: "etsii" },
    { id: "ponts", name: t(c.away), start: away.start as DateISO, end: away.end as DateISO, to: "education", fig: "etsii" },
  ];
  const a = Math.min(...rows.map((r) => year(r.start)));
  const z = Math.max(...rows.map((r) => (r.end ? year(r.end, true) : now)));
  const at = (x: number) => `${(((x - a) / (z - a)) * 100).toFixed(2)}%`;
  const ticks = Array.from({ length: Math.floor(z) - Math.ceil(a) + 1 }, (_, i) => Math.ceil(a) + i);
  return (
    <div className="years" style={{ ["--now" as string]: at(now) }}>
      <p className="years-axis" aria-hidden="true">
        {ticks.map((y) => (
          <span key={y} style={{ left: at(y) }}>
            {y}
          </span>
        ))}
      </p>
      <ul>
        {rows.map((r) => {
          const [from, to] = [year(r.start), r.end ? year(r.end, true) : now];
          return (
            <li key={r.id} style={wear(r.fig)}>
              <a href={`#${r.to}`}>
                <b>{r.name}</b>
                <span className="sr-only">, {formatRange(r.start, r.end, lang)}</span>
                <span className="years-row" aria-hidden="true">
                  {from < now ? <i style={{ left: at(from), right: `calc(100% - ${at(Math.min(to, now))})` }} data-on={r.end ? undefined : ""} /> : null}
                  {to > now ? <i data-next="" style={{ left: at(Math.max(from, now)), right: `calc(100% - ${at(to)})` }} data-whole={from > now ? "" : undefined} /> : null}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
      <p className="years-now" aria-hidden="true">
        <span>{t(c.today)}</span>
      </p>
    </div>
  );
}
