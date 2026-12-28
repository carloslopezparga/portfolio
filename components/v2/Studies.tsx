import Link from "next/link";
import { story } from "@/content/chapters";
import { profile } from "@/content/profile";
import { STATES, works } from "@/content/projects";
import type { L } from "@/content/types";
import { v2 } from "@/content/v2";
import { formatMonth, formatRange } from "@/lib/i18n";
import { formatMetric } from "@/lib/metrics";
import { workPath } from "@/lib/site";
import { chapterAt } from "@/lib/works";

/**
 * La formación en la portada: la ETSII con su propia figura (una distribución normal con el 5 % de arriba encendido) y, con la
 * cámara más cerca, lo de antes y lo de al lado. En el CV va la misma información en papel (Record.tsx).
 */
export function Studies({ lang }: { lang: "en" | "es" }) {
  const t = <T,>(x: L<T>) => x[lang];
  const c = v2.education;
  const upm = profile.education.find((e) => e.id === "upm")!;
  const school = profile.education.find((e) => e.id === "retamar")!;
  const [honours, grade, exam] = v2.figures.marks;
  /** lo hecho en la carrera; lo de los cursos va con su curso */
  const made = works.filter((w) => w.place === "university" && !profile.courses.some((x) => w.id.startsWith(x.id)));
  return (
    <>
      <section className="act study" id="education" data-stop="etsii" data-nav="education" data-target-id="upm">
        <div className="act-text">
          <h2>{t(c.title)}</h2>
          <h3 className="name">{t(upm.institution)}</h3>
          <p className="role">
            {t(upm.degree)} <span>{formatRange(upm.start, upm.end, lang)}</span>
          </p>
          <dl className="figs" data-n={1}>
            <div>
              <dt>{t(c.honoursFigure)}</dt>
              <dd>{formatMetric(honours, lang)}</dd>
            </div>
          </dl>
          <ul className="pts">
            <li>{t(v2.cv.rank)}</li>
            <li data-target-id="erasmus">{t(c.exchange)}</li>
            {(upm.notes ?? []).map((n) => (
              <li key={n.id} data-target-id={n.id}>
                {t(n.label)}. {t(n.detail)}
              </li>
            ))}
          </ul>
          <div className="made">
            <h4>{t(v2.projects.here)}</h4>
            <ul>
              {made.map((w) => (
                <li key={w.id}>
                  <Link href={workPath(lang, w.id)} data-figure={w.id}>
                    {t(w.name)}
                  </Link>{" "}
                  <span>{t(STATES[w.state])}</span>
                </li>
              ))}
            </ul>
            <Link href={chapterAt(upm.id, lang)!} className="made-all">
              {t(story.more.upm)}
            </Link>
          </div>
        </div>
      </section>
      <section className="act study" data-stop="estudios" data-nav="education">
        <div className="act-text">
          {profile.courses.map((x) => (
            <article key={x.id} data-target-id={x.id}>
              <h3 className="name">
                {x.provider} {x.name}
              </h3>
              <p className="role">
                <i lang="en">{t(x.detail)}</i> <span>{x.date ? formatMonth(x.date, lang) : null}</span>
              </p>
              {works
                .filter((w) => w.id.startsWith(x.id))
                .map((w) => (
                  <p key={w.id} className="seen">
                    <Link href={workPath(lang, w.id)} data-figure={w.id}>
                      {t(c.course)}
                    </Link>
                  </p>
                ))}
            </article>
          ))}
          <article data-target-id={school.id}>
            <h3 className="name">{t(school.institution)}</h3>
            <p className="role">
              {t(school.degree)} <span>{formatMonth(school.end!, lang)}</span>
            </p>
            <dl className="figs" data-n={2}>
              {[grade, exam].map((m) => (
                <div key={m.label.en}>
                  <dt>{t(m.label)}</dt>
                  <dd>{formatMetric(m, lang)}</dd>
                </div>
              ))}
            </dl>
            <p>{t(v2.cv.school)}</p>
          </article>
        </div>
      </section>
    </>
  );
}
