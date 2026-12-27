import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Chrome, MotionButton } from "@/components/v2/Chrome";
import { CopyEmail } from "@/components/v2/CopyEmail";
import { Formats } from "@/components/v2/Formats";
import { Stage } from "@/components/v2/Stage";
import type { ReadyAnswer } from "@/components/v2/Ask";
import { profile, refLabels } from "@/content/profile";
import { has, isTodo, type L, type Metric, type ProjectId, type StackRef } from "@/content/types";
import { v2 } from "@/content/v2";
import { bookingUrl } from "@/lib/booking";
import { copy } from "@/lib/copy";
import { formatRange, hasLocale } from "@/lib/i18n";
import { projectFormats } from "@/lib/media";
import { formatMetric } from "@/lib/metrics";
import { CV_URL, LAUNCHED, versionPath } from "@/lib/site";
import { today } from "@/lib/today";

type Lang = "en" | "es";
const JOBS = ["prophero", "grupo-lalala", "induforum", "classy-night-society"] as const;
/** Orden de los formatos de MotionForge en esta versión: primero los más sobrios. */
const FORMATS = ["explotada", "pasos", "boceto", "producto", "datos", "revelado", "maqueta"];
const MORE: ProjectId[] = ["job-hunt-copilot", "handover-demo", "cooling-agent", "mail-autopilot", "portfolio", "cs50-ai"];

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

const stackLabel = (s: StackRef, lang: Lang) => (typeof s === "string" ? profile.stack.find((x) => x.id === s)!.label[lang] : s.label);

/** Una parada: el texto a la izquierda y la figura a la derecha (en el móvil, la figura arriba). */
function Act({ id, nav, target, wide, children }: { id?: string; nav: string; target?: string; wide?: ReactNode; children: ReactNode }) {
  return (
    <section className={wide ? "act act-wide" : "act"} data-stop="" id={id} data-nav={nav} data-target-id={target}>
      <div className="act-text">{children}</div>
      {wide}
    </section>
  );
}

/** Portadilla de sección: titular y una frase. */
const Head = ({ id, title, text }: { id: string; title: string; text: string }) => (
  <header className="head" id={id} data-nav={id}>
    <h2>{title}</h2>
    <p>{text}</p>
  </header>
);

export default async function V2Page({ params }: PageProps<"/v2/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const year = new Date(await today()).getUTCFullYear();
  const t = <T,>(x: L<T>) => x[lang];
  const p = profile;
  const project = (id: ProjectId) => p.projects.find((x) => x.id === id)!;
  const job = (id: string) => p.experience.find((e) => e.id === id)!;
  const booking = bookingUrl();
  const mf = project("motionforge");
  const fmt = mf.showcase;
  const formats = fmt?.kind === "formats" ? await projectFormats("motionforge", fmt.items.map((f) => f.id)) : {};
  const upm = p.education.find((e) => e.id === "upm")!;
  const school = p.education.find((e) => e.id === "retamar")!;
  const link = (href: string, label: string) => (
    <a href={href} target="_blank" rel="noreferrer">
      {label}
      <span aria-hidden="true"> ↗</span>
    </a>
  );
  const links = (id: ProjectId) => {
    const x = project(id);
    const film = x.showcase?.kind === "film" ? x.showcase.page : null;
    if (!x.site && !film && !x.repo?.public) return null;
    return (
      <p className="links">
        {x.site ? link(x.site.url, t(v2.projects.site)) : null}
        {film ? link(film, t(v2.projects.film)) : null}
        {x.repo?.public ? link(x.repo.url, t(v2.projects.code)) : null}
      </p>
    );
  };

  const metric = (id: string, i = 0) => formatMetric(job(id).metrics![i], lang);
  const facts = [
    { n: metric("classy-night-society"), text: t(v2.facts.payouts) },
    { n: metric("prophero"), text: t(v2.facts.tools) },
    { n: metric("grupo-lalala"), text: t(v2.facts.events) },
    { n: String((upm.chips ?? []).filter((c) => has(c) && /Matrícula/.test(c.label.en)).length), text: t(v2.facts.honours) },
  ];
  const answers: ReadyAnswer[] = [
    { q: lang === "en" ? "What does he do at PropHero?" : "¿Qué hace en PropHero?", a: [job("prophero").summary, job("prophero").bullets[1]].filter(has).map((x) => t(x)).join(" "), go: { type: "highlight", targetId: "prophero" } },
    { q: lang === "en" ? "What has he automated?" : "¿Qué ha automatizado?", a: v2.results.tasks.map((x) => `${t(x.label)} (${t(x.where)}): ${t(x.after)}`).join(" "), go: { type: "highlight", targetId: "results" } },
    { q: lang === "en" ? "Which project should I open first?" : "¿Qué proyecto abro primero?", a: `MotionForge. ${t(mf.oneLiner)}. ${has(mf.built) ? t(mf.built).split(". ").slice(0, 2).join(". ") : ""}.`, go: { type: "open_project", projectId: "motionforge" } },
    { q: lang === "en" ? "When is he available?" : "¿Cuándo está disponible?", a: `${t(v2.hero.now)} ${t(v2.education.exchange)}`, go: { type: "scroll_to", sectionId: "contact" } },
    { q: lang === "en" ? "Which languages does he speak?" : "¿Qué idiomas habla?", a: `${p.languages.map((x) => `${t(x.name)}: ${t(x.level)}`).join(". ")}.`, go: { type: "scroll_to", sectionId: "skills" } },
  ];
  const nav = [
    { id: "top", label: t(v2.stops.top) },
    { id: "method", label: t(v2.stops.method) },
    { id: "results", label: t(v2.stops.results) },
    { id: "experience", label: t(v2.stops.experience), main: true },
    { id: "projects", label: t(v2.stops.projects), main: true },
    { id: "education", label: t(v2.stops.education), main: true },
    { id: "skills", label: t(v2.stops.skills), main: true },
    { id: "volunteering", label: t(v2.stops.volunteering) },
    { id: "contact", label: t(v2.stops.contact), main: true },
  ];
  const N = v2.nav;
  const R = v2.results;

  return (
    <>
      <a href="#method" className="skip">
        {t(N.skip)}
      </a>
      <MotionButton className="skip skip-2" pause={t(N.pause)} resume={t(N.resume)} />
      <Stage marks={Object.fromEntries(Object.entries(v2.marks).map(([k, x]) => [k, x[lang]])) as Record<keyof typeof v2.marks, string>} />
      <Chrome
        lang={lang}
        name={p.name}
        other={versionPath("v2", lang === "en" ? "es" : "en")}
        nav={nav}
        answers={answers}
        t={{ main: t(N.main), menu: t(N.menu), close: t(N.close), home: t(N.home), lang: t(N.lang), langShort: t(N.langShort), cv: t(N.cv), agent: t(N.agent) }}
      />
      <main>
        <section className="hero" id="top" data-stop="" data-nav="top">
          <div className="hero-in">
            <h1>
              <span className="sr-only">{p.name}. </span>
              {t(p.tagline)}
            </h1>
            <div className="hero-side">
              <p>{t(v2.hero.who)}</p>
              <p>{t(v2.hero.now)}</p>
              <div className="acts">
                <a href="#experience" className="btn">
                  {t(v2.hero.work)}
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
                <dt>{f.text}</dt>
                <dd>{f.n}</dd>
              </div>
            ))}
          </dl>
        </section>

        <div id="method" data-nav="method" data-target-id="method">
          <h2 className="sr-only">{t(v2.method.title)}</h2>
          {v2.method.steps.map((s) => (
            <Act key={s.id} nav="method">
              <h3 className="big">
                <span className="lbl">{t(s.name)}</span>{" "}
                {t(s.lead)}
              </h3>
              <p className="lead">{t(s.text)}</p>
            </Act>
          ))}
        </div>

        <section className="paper" id="results" data-nav="results" data-target-id="results" data-cover="">
          <div className="wrap">
            <header className="paper-head">
              <h2>{t(R.title)}</h2>
              <p>{t(R.intro)}</p>
            </header>
            <table className="results">
              <thead>
                <tr>
                  <th scope="col">{t(R.cols.task)}</th>
                  <th scope="col">{t(R.cols.before)}</th>
                  <th scope="col">{t(R.cols.built)}</th>
                  <th scope="col">{t(R.cols.after)}</th>
                </tr>
              </thead>
              <tbody>
                {R.tasks.map((x) => (
                  <tr key={x.id}>
                    <th scope="row">
                      {t(x.label)}
                      <span>{t(x.where)}</span>
                    </th>
                    <td data-col={t(R.cols.before)}>{t(x.before)}</td>
                    <td data-col={t(R.cols.built)}>{t(x.built)}</td>
                    <td data-col={t(R.cols.after)}>{t(x.after)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <Head id="experience" title={t(v2.experience.title)} text={t(v2.experience.intro)} />
        {JOBS.map((id) => {
          const e = job(id);
          return (
            <Act key={id} nav="experience" target={e.id}>
              <h3 className="name">{e.company}</h3>
              <p className="role">
                {t(e.role)}
                <span>
                  {formatRange(e.start, e.end, lang)}
                  {e.context && has(e.context) ? `. ${e.context[lang]}` : ""}
                </span>
              </p>
              <Figures items={e.metrics} lang={lang} />
              <ul className="pts">
                {e.bullets.filter(has).map((b) => (
                  <li key={(b as L).en}>{t(b as L)}</li>
                ))}
              </ul>
            </Act>
          );
        })}

        <Head id="projects" title={t(v2.projects.title)} text={t(v2.projects.intro)} />
        <Act
          nav="projects"
          target="motionforge"
          wide={
            fmt?.kind === "formats" ? (
              <Formats label={t(v2.projects.formats)} start={FORMATS[0]} items={fmt.items.filter((f) => formats[f.id]).sort((a, b) => FORMATS.indexOf(a.id) - FORMATS.indexOf(b.id)).map((f) => ({ id: f.id, name: t(f.name), text: t(f.text), ...formats[f.id] }))} />
            ) : null
          }
        >
          <h3 className="name">MotionForge</h3>
          <p className="lead">{t(mf.oneLiner)}.</p>
          <p>{t(mf.built)}</p>
          {links("motionforge")}
        </Act>
        <Act nav="projects" target="quant-vol-stack">
          <h3 className="name">Quant Vol Stack</h3>
          <p className="lead">{t(project("quant-vol-stack").oneLiner)}.</p>
          <p>{t(project("quant-vol-stack").built)}</p>
          <Figures items={project("quant-vol-stack").metrics} lang={lang} />
          <p className="fine">{t(project("quant-vol-stack").metricsNote!)}</p>
          <p className="fine">{t(project("quant-vol-stack").caveat!)}</p>
          {links("quant-vol-stack")}
          <p className="fig-note">{t(v2.figure.quant)}</p>
        </Act>
        <Act nav="projects" target="oleacarb">
          <h3 className="name">OleaCarb</h3>
          <p className="lead">{t(project("oleacarb").oneLiner)}.</p>
          <p>{t(project("oleacarb").built)}</p>
          <Figures items={project("oleacarb").metrics} lang={lang} />
          <p className="fine">{t(project("oleacarb").metricsNote!)}</p>
          {links("oleacarb")}
          <p className="fig-note">{t(v2.figure.oleacarb)}</p>
        </Act>

        <div className="paper" data-cover="">
          <div className="wrap">
            <section className="row" data-nav="projects">
              <h2>{t(v2.projects.more)}</h2>
              <ul className="more">
                {MORE.map((id) => {
                  const x = project(id);
                  return (
                    <li key={id} data-target-id={id}>
                      <details name="proyectos">
                        <summary>
                          <strong>{t(x.name)}</strong>
                          <span>{t(x.oneLiner)}</span>
                          <em>{t(copy.status[x.status])}</em>
                        </summary>
                        <div>
                          <p>{t(x.problem)}</p>
                          <p>{t(x.built)}</p>
                          {x.next && !isTodo(x.next) ? (
                            <p>
                              <b>{t(v2.projects.next)}.</b> {t(x.next as L)}
                            </p>
                          ) : null}
                          {x.caveat ? <p className="fine">{t(x.caveat)}</p> : null}
                          <p className="fine">{x.stack.map((s) => stackLabel(s, lang)).join(", ")}</p>
                          {links(id)}
                        </div>
                      </details>
                    </li>
                  );
                })}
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
                        .map((s) => (
                          <tr key={s.id} data-target-id={s.id}>
                            <th scope="row">{t(s.label)}</th>
                            <td>{s.usedIn.map((u) => refLabels[typeof u === "string" ? u : (u as { id: keyof typeof refLabels }).id][lang]).join(", ")}</td>
                          </tr>
                        ))}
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
          </div>
        </div>

        <section className="contact" id="contact" data-stop="" data-nav="contact">
          <div className="contact-in">
            <h2 className="big">{t(v2.contact.title)}</h2>
            <p className="lead">{t(v2.contact.text)}</p>
            <a href={`mailto:${p.email}`} className="mail">
              {p.email}
            </a>
            <div className="acts">
              <CopyEmail email={p.email} copy={t(v2.contact.copy)} copied={t(v2.contact.copied)} />
              {booking ? (
                <a href={booking} target="_blank" rel="noreferrer" className="btn-2" data-target-id="booking">
                  {t(v2.contact.book)}
                </a>
              ) : null}
              <a href={CV_URL} download className="btn-2">
                {t(N.cv)}
              </a>
            </div>
            <p className="links">
              {link(p.links.linkedin, "LinkedIn")}
              {link(p.links.github, "GitHub")}
            </p>
          </div>
          <footer>
            <p>
              © {year} {p.name}. {t(v2.contact.offclock)}
            </p>
            <p>
              <MotionButton pause={t(N.pause)} resume={t(N.resume)} />
              {LAUNCHED ? null : <a href={versionPath("v1", lang)}>{t(N.other)}</a>}
            </p>
          </footer>
        </section>
      </main>
    </>
  );
}
