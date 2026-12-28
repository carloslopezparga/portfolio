import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment, type ReactNode } from "react";
import { Contact } from "@/components/v2/Contact";
import { Demo } from "@/components/v2/demos";
import { Gallery } from "@/components/v2/Gallery";
import { PageIn } from "@/components/v2/page";
import { Poster } from "@/components/v2/Poster";
import type { HOME } from "@/components/v2/stops";
import { notes } from "@/content/notes";
import { profile } from "@/content/profile";
import { STATES, work, works } from "@/content/projects";
import { roles } from "@/content/roles";
import { has, type L, type Metric } from "@/content/types";
import { v2 } from "@/content/v2";
import { formatRange, hasLocale } from "@/lib/i18n";
import { formatMetric } from "@/lib/metrics";
import { CV_URL, notePath, rolePath, workPath } from "@/lib/site";
import { experience, filters, tiles, uses } from "@/lib/works";

type Lang = "en" | "es";
/** Cada trabajo y su engranaje. */
const JOBS = [["prophero", "prophero"], ["grupo-lalala", "lalala"], ["induforum", "induforum"], ["classy-night-society", "classy"]] as const;

function Figures({ items, lang }: { items?: Metric[]; lang: Lang }) {
  if (!items?.length) return null;
  return (
    <dl className="figs" data-n={items.length}>
      {items.map((m) => (
        <div key={m.label.en}>
          <dt>{m.label[lang]}</dt>
          <dd>{formatMetric(m, lang)}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Una parada: el texto a la izquierda y la figura a la derecha (en el móvil, la figura arriba). */
function Act({ stop, nav, target, children }: { stop: (typeof HOME)[number]; nav: string; target?: string; children: ReactNode }) {
  return (
    <section className="act" id={stop} data-stop={stop} data-nav={nav} data-target-id={target}>
      <div className="act-text">{children}</div>
    </section>
  );
}

export default async function V2Page({ params }: PageProps<"/v2/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = <T,>(x: L<T>) => x[lang];
  const p = profile;
  const job = (id: string) => experience.find((e) => e.id === id)!;
  const upm = p.education.find((e) => e.id === "upm")!;
  const school = p.education.find((e) => e.id === "retamar")!;
  const metric = (id: string, i = 0) => formatMetric(job(id).metrics![i], lang);
  // cada cifra lleva a donde se explica
  const facts: { n: string; text: string; href: string; only?: string }[] = [
    { n: metric("classy-night-society"), text: t(v2.facts.payouts), href: workPath(lang, "payout-system") },
    { n: metric("prophero"), text: t(v2.facts.tools), href: "#projects", only: "prophero" },
    { n: metric("grupo-lalala"), text: t(v2.facts.events), href: "#lalala" },
    { n: String((upm.chips ?? []).filter((c) => has(c) && /Matrícula/.test(c.label.en)).length), text: t(v2.facts.honours), href: "#education" },
  ];
  /** Los proyectos hechos en cada trabajo, para enlazarlos desde la experiencia. */
  const made = (id: string) => works.filter((w) => (id === "prophero" ? w.place === "prophero" : id === "classy-night-society" && w.place === "company"));
  const N = v2.nav;
  const P = v2.projects;

  return (
    <>
      <Poster id="portada" small />
      <main id="main">
        <section className="hero" id="top" data-stop="portada" data-nav="top">
          <div className="hero-in">
            <h1>
              <span className="sr-only">{p.name}. </span>
              {t(p.tagline)}
            </h1>
            <div className="hero-side">
              <p>{t(v2.hero.who)}</p>
              <p>{t(v2.hero.now)}</p>
              <div className="acts">
                <a href="#projects" className="btn">
                  {t(v2.hero.work).replace("{n}", String(works.length))}
                </a>
                <a href={CV_URL} download className="btn-2">
                  {t(N.cv)}
                </a>
              </div>
            </div>
          </div>
          <dl className="facts" aria-label={t(v2.hero.facts)}>
            {facts.map((f) => (
              <div key={f.text}>
                <dt>{f.href.startsWith("#") ? <a href={f.href} data-only={f.only}>{f.text}</a> : <Link href={f.href}>{f.text}</Link>}</dt>
                <dd>{f.n}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="show" id="projects" data-nav="projects" data-target-id="projects" data-cover="">
          <nav className="hire" aria-labelledby="hire">
            <h2 id="hire">{t(v2.roles.title)}</h2>
            <ul>
              {roles.map((r) => (
                <li key={r.id}>
                  <Link href={rolePath(lang, r.slug[lang])}>
                    <b>{t(r.name)}</b> <span>{t(r.line)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <header>
            <h2>{t(P.title)}</h2>
            <p>{t(P.intro)}</p>
          </header>
          <Gallery
            tiles={tiles(lang)}
            filters={filters(lang)}
            t={{ all: t(P.all), filter: t(P.filter), search: t(P.search), searchShort: t(P.searchShort), view: t(P.view), gallery: t(P.gallery), list: t(P.list), count: t(P.count), none: t(P.none), clear: t(P.clear), cols: { project: t(P.cols.project), before: t(P.cols.before), now: t(P.cols.now), state: t(P.cols.state) } }}
          />
        </section>

        <div id="method" data-nav="method" data-target-id="method">
          <h2 className="sr-only">{t(v2.method.title)}</h2>
          {v2.method.steps.map((s) => (
            <Act key={s.id} stop={s.id} nav="method">
              <h3 className="big">
                <span className="lbl">{t(s.name)}</span>{" "}
                {t(s.lead)}
              </h3>
              <p className="lead">{t(s.text)}</p>
              <p className="seen">
                {t(v2.method.seen)}{" "}
                {s.proof.map((id, i) => (
                  <Fragment key={id}>
                    {i ? ", " : null}
                    <Link href={workPath(lang, id)}>{t(work(id)!.name)}</Link>
                  </Fragment>
                ))}
              </p>
            </Act>
          ))}
        </div>

        <header className="head" id="experience" data-nav="experience">
          <h2>{t(v2.experience.title)}</h2>
          <p>{t(v2.experience.intro)}</p>
        </header>
        {JOBS.map(([id, stop]) => {
          const e = job(id);
          const mine = made(id);
          // con muchos proyectos enlazados, la lista ya cuenta lo que dirían los demás puntos
          const points = e.bullets.filter(has).slice(0, mine.length > 2 ? 1 : undefined);
          return (
            <Act key={id} stop={stop} nav="experience" target={e.id}>
              <h3 className="name">{e.company}</h3>
              <p className="role">
                {t(e.role)}
                <span>
                  {formatRange(e.start, e.end, lang)}
                  {e.context && has(e.context) ? `. ${e.context[lang]}` : ""}
                </span>
              </p>
              <Figures items={e.metrics} lang={lang} />
              {points.length === 1 ? (
                <p className="pt">{t(points[0] as L)}</p>
              ) : (
                <ul className="pts">
                  {points.map((b) => (
                    <li key={(b as L).en}>{t(b as L)}</li>
                  ))}
                </ul>
              )}
              {mine.length ? (
                <div className="made">
                  <h4>{t(P.here)}</h4>
                  <ul>
                    {mine.map((w) => (
                      <li key={w.id}>
                        <Link href={workPath(lang, w.id)} data-figure={w.id}>
                          {t(w.name)}
                        </Link>
                        <span>{t(STATES[w.state])}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </Act>
          );
        })}

        <div className="paper" data-cover="">
          <div className="wrap">
            <section className="row" id="notes" data-nav="notes">
              <div>
                <h2>{t(v2.notes.title)}</h2>
                <p className="under">{t(v2.notes.intro)}</p>
              </div>
              <ul className="index big-index">
                {notes.map((n) => (
                  <li key={n.id}>
                    <Link href={notePath(lang, n.slug[lang])} data-figure={n.work}>
                      <b>{t(n.title)}</b> <span>{t(n.line)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>

            <section className="row" id="education" data-nav="education">
              <h2>{t(v2.education.title)}</h2>
              <div className="cv">
                <article data-target-id="upm">
                  <h3>{t(upm.institution)}</h3>
                  <p className="when">{formatRange(upm.start, upm.end, lang)}</p>
                  <div>
                    <p>{t(upm.degree)}</p>
                    <ul className="pts">
                      <li>{t(v2.education.honours)}</li>
                      <li data-target-id="erasmus">{t(v2.education.exchange)}</li>
                      {(upm.notes ?? []).map((n) => (
                        <li key={n.id} data-target-id={n.id}>
                          {t(n.label)}. {t(n.detail)}
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
                {p.courses.map((c) => (
                  <article key={c.id} data-target-id={c.id}>
                    <h3>
                      {c.provider} {c.name}
                    </h3>
                    <p className="when">{c.date ? formatRange(c.date, c.date, lang).split(" – ")[0] : null}</p>
                    <div>
                      <p>{t(c.detail)}.</p>
                    </div>
                  </article>
                ))}
                <article data-target-id={school.id}>
                  <h3>{t(school.institution)}</h3>
                  <p className="when">{formatRange(school.end!, school.end, lang).split(" – ")[0]}</p>
                  <div>
                    <p>
                      {t(school.degree)}. {[...(school.chips ?? []).filter(has).map((c) => t(c.label)), ...(upm.chips ?? []).filter(has).map((c) => t(c.label)).filter((c) => c.startsWith("EvAU"))].join(". ")}.
                    </p>
                  </div>
                </article>
              </div>
            </section>

            <section className="row" id="skills" data-nav="skills">
              <h2>{t(v2.skills.title)}</h2>
              <div>
                <table className="tools">
                  <thead className="sr-only">
                    <tr>
                      <th scope="col">{t(v2.skills.skill)}</th>
                      <th scope="col">{t(v2.skills.used)}</th>
                    </tr>
                  </thead>
                  {p.domains.map((d) => (
                    <tbody key={d.id}>
                      <tr className="dom">
                        <th scope="rowgroup" colSpan={2}>
                          {t(d.label)}
                        </th>
                      </tr>
                      {p.stack
                        .filter((s) => s.domain === d.id)
                        .map((s) => {
                          const { works: list, others, find } = uses(s.id, lang);
                          const more = list.length > 5 ? list.length - 4 : 0;
                          return (
                            <tr key={s.id} data-target-id={s.id}>
                              <th scope="row">{t(s.label)}</th>
                              <td>
                                {list.slice(0, more ? 4 : undefined).map((w, i) => (
                                  <span key={w.id}>
                                    {i ? ", " : null}
                                    <Link href={w.href}>{w.name}</Link>
                                  </span>
                                ))}
                                {more ? (
                                  <>
                                    {" "}
                                    <a href="#projects" data-find={find}>
                                      {t(v2.skills.more).replace("{n}", String(more))}
                                    </a>
                                  </>
                                ) : null}
                                {others.length ? `${list.length ? ", " : ""}${others.join(", ")}` : null}
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  ))}
                </table>
                <div className="pair">
                  <div>
                    <h3>{t(v2.skills.also)}</h3>
                    <p>{p.alsoKnows.map((x) => x.label).join(", ")}.</p>
                  </div>
                  <div>
                    <h3>{t(v2.skills.languages)}</h3>
                    <ul>
                      {p.languages.map((x) => (
                        <li key={x.id} data-target-id={`lang-${x.id}`}>
                          {t(x.name)}: {t(x.level)}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </section>

            <section className="row" id="volunteering" data-nav="volunteering">
              <h2>{t(v2.volunteering.title)}</h2>
              <div className="cv">
                {p.volunteering.map((o) => (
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

            {/* antes de hablar, la cuenta de quien lee: la misma pieza que en el sistema de pagos */}
            <Demo id="byhand" lang={lang} />
          </div>
        </div>

        <Contact lang={lang} />
      </main>
      <PageIn />
    </>
  );
}
