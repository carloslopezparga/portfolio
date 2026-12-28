import Link from "next/link";
import { profile } from "@/content/profile";
import type { L } from "@/content/types";
import { v2 } from "@/content/v2";
import { formatRange } from "@/lib/i18n";
import { chapterAt, experience } from "@/lib/works";
import { Portrait } from "./Portrait";

/**
 * Quién es, antes de cualquier proyecto: una frase, dónde está ahora (el trabajo y los estudios, uno al lado del otro) y lo que
 * se pregunta primero. Los datos salen de content/profile.ts; las frases, de v2.profile.
 */
export function Profile({ lang }: { lang: "en" | "es" }) {
  const t = <T,>(x: L<T>) => x[lang];
  const c = v2.profile;
  const p = profile;
  const job = experience.find((e) => e.featured)!;
  const upm = p.education.find((e) => e.featured)!;
  const both = [
    { id: job.id, what: c.work, name: job.company, role: t(job.role), when: formatRange(job.start, job.end, lang), text: t(job.summary as L), go: chapterAt(job.id, lang)!, more: c.moreWork },
    { id: upm.id, what: c.studies, name: upm.short, role: t(upm.degree), when: formatRange(upm.start, upm.end, lang), text: `${t(v2.education.honours)} ${t(v2.education.exchange)}`, go: chapterAt(upm.id, lang)!, more: c.moreStudies },
  ];
  return (
    <section className="paper about-me" id="profile" data-nav="profile" data-cover="">
      <div className="wrap">
        <div className="me">
          <h2>{t(c.title)}</h2>
          <p className="me-lead">{t(c.lead)}</p>
          <Portrait sizes="(min-width: 761px) 240px, 140px" />
        </div>
        <h3 className="me-now">{t(c.now)}</h3>
        <div className="me-both">
          {both.map((x) => (
            <article key={x.id}>
              <p className="me-what">{t(x.what)}</p>
              <h4>{x.name}</h4>
              <p className="me-role">
                {x.role} <span>{x.when}</span>
              </p>
              <p>{x.text}</p>
              <Link href={x.go}>{t(x.more)}</Link>
            </article>
          ))}
        </div>
        <dl className="me-facts">
          <div>
            <dt>{t(c.lives)}</dt>
            <dd>{t(p.location)}</dd>
            <dt>{t(c.wants)}</dt>
            <dd>{t(c.wantsText)}</dd>
          </div>
          <div>
            <dt>{t(v2.skills.languages)}</dt>
            {p.languages.map((x) => (
              <dd key={x.id}>
                {t(x.name)}: {t(x.level).replace(/^\p{Lu}(?=\p{Ll})/u, (l) => l.toLowerCase()).replace(" · ", ", ")}
              </dd>
            ))}
          </div>
          <div>
            <dt>{t(c.uses)}</dt>
            <dd>
              {p.stack
                .filter((s) => (c.stack as readonly string[]).includes(s.id))
                .map((s) => t(s.label))
                .join(", ")}
              . <a href="#skills">{t(c.allTools)}</a>
            </dd>
          </div>
          <div>
            <dt>{t(c.off)}</dt>
            <dd>{t(c.offText)}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
