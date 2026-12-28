import Link from "next/link";
import { profile } from "@/content/profile";
import { has, type L } from "@/content/types";
import { v2 } from "@/content/v2";
import { formatMonth, formatRange } from "@/lib/i18n";
import { chapterAt } from "@/lib/works";

type Lang = "en" | "es";

/**
 * Lo que va igual en la portada y en el CV: estudios y voluntariado, tal y como están en el perfil. En el CV (`cv`) salen
 * también las asignaturas, y la sección no se marca en la cabecera, que ahí lleva a la portada.
 */
export function Education({ lang, cv }: { lang: Lang; cv?: boolean }) {
  const t = <T,>(x: L<T>) => x[lang];
  const p = profile;
  const upm = p.education.find((e) => e.id === "upm")!;
  const school = p.education.find((e) => e.id === "retamar")!;
  const chips = (e: typeof upm) => (e.chips ?? []).filter(has).map((c) => t(c.label));
  return (
    <section className="row" id="education" data-nav={cv ? undefined : "education"}>
      <h2>{t(v2.education.title)}</h2>
      <div className="cv">
        <article data-target-id="upm">
          <h3>{cv ? <Link href={chapterAt(upm.id, lang)!}>{t(upm.institution)}</Link> : t(upm.institution)}</h3>
          <p className="when">{formatRange(upm.start, upm.end, lang)}</p>
          <div>
            <p>{t(upm.degree)}</p>
            {cv ? <p>{t(v2.cv.rank)}</p> : null}
            <ul className="pts">
              <li>{t(v2.education.honours)}</li>
              <li data-target-id="erasmus">{t(v2.education.exchange)}</li>
              {(upm.notes ?? []).map((n) => (
                <li key={n.id} data-target-id={n.id}>
                  {t(n.label)}. {t(n.detail)}
                </li>
              ))}
              {cv && upm.coursework ? (
                <li>
                  {t(v2.cv.courses)}: {upm.coursework[lang].join(", ")}.
                </li>
              ) : null}
            </ul>
          </div>
        </article>
        {p.courses.map((c) => (
          <article key={c.id} data-target-id={c.id}>
            <h3>
              {c.provider} {c.name}
            </h3>
            <p className="when">{c.date ? formatMonth(c.date, lang) : null}</p>
            <div>
              <p lang="en">{t(c.detail)}.</p>
            </div>
          </article>
        ))}
        <article data-target-id={school.id}>
          <h3>{t(school.institution)}</h3>
          <p className="when">{formatMonth(school.end!, lang)}</p>
          <div>
            <p>
              {t(school.degree)}. {[...chips(school), ...chips(upm).filter((c) => c.startsWith("EvAU"))].join(". ").replace("EvAU ", "EvAU\u00a0")}.
            </p>
            {cv ? <p>{t(v2.cv.school)}</p> : null}
          </div>
        </article>
      </div>
    </section>
  );
}

export function Volunteering({ lang, cv }: { lang: Lang; cv?: boolean }) {
  const t = <T,>(x: L<T>) => x[lang];
  return (
    <section className="row" id="volunteering" data-nav={cv ? undefined : "volunteering"}>
      <h2>{t(v2.volunteering.title)}</h2>
      <div className="cv">
        {profile.volunteering.map((o) => (
          <article key={o.id} data-target-id={o.id}>
            <h3>{t(o.title)}</h3>
            <p className="when">{has(o.start) && has(o.end) ? formatRange(o.start, o.end, lang) : null}</p>
            <div>
              <p>{t(o.description)}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
