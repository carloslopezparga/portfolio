import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Chrome, MotionButton } from "@/components/v2/Chrome";
import { CopyEmail } from "@/components/v2/CopyEmail";
import { Formats } from "@/components/v2/Formats";
import { ShelfRow } from "@/components/v2/Shelf";
import { Stage } from "@/components/v2/Stage";
import { Tasks } from "@/components/v2/Tasks";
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

const ACTS = ["prophero", "grupo-lalala", "induforum", "classy-night-society"] as const;
const SHELF: ProjectId[] = ["job-hunt-copilot", "handover-demo", "cooling-agent", "mail-autopilot", "portfolio", "cs50-ai"];

function Figures({ items, lang }: { items?: Metric[]; lang: "en" | "es" }) {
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

const stackLabel = (s: StackRef, lang: "en" | "es") => (typeof s === "string" ? profile.stack.find((x) => x.id === s)!.label[lang] : s.label);
const Stack = ({ items, lang }: { items: StackRef[]; lang: "en" | "es" }) => <p className="stack">{items.map((s) => stackLabel(s, lang)).join(", ")}</p>;

/** Una parada de la línea: el texto a un lado y la maqueta al otro (en el móvil, la maqueta arriba). */
function Act({ stop, side, id, nav, target, children }: { stop?: boolean; side: "l" | "r"; id?: string; nav: string; target?: string; children: ReactNode }) {
  return (
    <section className="act" data-side={side} data-stop={stop === false ? undefined : ""} id={id} data-nav={nav} data-target-id={target}>
      <div className="act-text">{children}</div>
    </section>
  );
}

export default async function V2Page({ params }: PageProps<"/v2/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const year = new Date(await today()).getUTCFullYear();
  const t = <T,>(x: L<T>) => x[lang];
  const p = profile;
  const project = (id: ProjectId) => p.projects.find((x) => x.id === id)!;
  const booking = bookingUrl();
  const fmt = project("motionforge").showcase;
  const formats = fmt?.kind === "formats" ? await projectFormats("motionforge", fmt.items.map((f) => f.id)) : {};
  const upm = p.education.find((e) => e.id === "upm")!;
  const school = p.education.find((e) => e.id === "retamar")!;
  const dana = p.volunteering.find((x) => x.id === "dana")!;
  const others = p.volunteering.filter((x) => x.id !== "dana");
  const steps = v2.method.steps;
  const link = (href: string, label: string) => (
    <a href={href} target="_blank" rel="noreferrer">
      {label}
      <span aria-hidden="true"> ↗</span>
    </a>
  );
  const links = (id: ProjectId) => {
    const x = project(id);
    const film = x.showcase?.kind === "film" ? x.showcase.page : null;
    return (
      <p className="links">
        {x.site ? link(x.site.url, t(v2.projects.site)) : null}
        {film ? link(film, t(v2.projects.film)) : null}
        {x.repo?.public ? link(x.repo.url, t(v2.projects.code)) : null}
      </p>
    );
  };

  const job = p.experience.find((e) => e.id === "prophero")!;
  const mf = project("motionforge");
  const answers: ReadyAnswer[] = [
    { q: lang === "en" ? "What does he do at PropHero?" : "¿Qué hace en PropHero?", a: [job.summary, job.bullets[1]].filter(has).map((x) => t(x)).join(" "), go: { type: "highlight", targetId: "prophero" } },
    { q: lang === "en" ? "What has he automated?" : "¿Qué ha automatizado?", a: v2.method.tasks.map((x) => `${t(x.label)} (${t(x.where)}): ${t(x.measure)}`).join(" "), go: { type: "highlight", targetId: "method" } },
    { q: lang === "en" ? "Which project should I open first?" : "¿Qué proyecto abro primero?", a: `MotionForge. ${t(mf.oneLiner)}. ${has(mf.built) ? t(mf.built).split(". ").slice(0, 2).join(". ") : ""}.`, go: { type: "open_project", projectId: "motionforge" } },
    { q: lang === "en" ? "When is he available?" : "¿Cuándo está disponible?", a: `${t(v2.hero.now)} ${t(v2.education.exchange)}`, go: { type: "scroll_to", sectionId: "contact" } },
    { q: lang === "en" ? "Which languages does he speak?" : "¿Qué idiomas habla?", a: `${p.languages.map((x) => `${t(x.name)}: ${t(x.level)}`).join(". ")}.`, go: { type: "scroll_to", sectionId: "skills" } },
  ];
  const nav = [
    { id: "top", label: t(v2.stops.top) },
    { id: "method", label: t(v2.stops.method) },
    { id: "experience", label: t(v2.stops.experience), main: true },
    { id: "projects", label: t(v2.stops.projects), main: true },
    { id: "education", label: t(v2.stops.education), main: true },
    { id: "skills", label: t(v2.stops.skills) },
    { id: "volunteering", label: t(v2.stops.volunteering) },
    { id: "contact", label: t(v2.stops.contact), main: true },
  ];
  const N = v2.nav;

  return (
    <>
      <a href="#method" className="skip">
        {t(N.skip)}
      </a>
      <MotionButton className="skip skip-2" pause={t(N.pause)} resume={t(N.resume)} />
      <Stage />
      <Chrome
        lang={lang}
        name={p.name}
        other={versionPath("v2", lang === "en" ? "es" : "en")}
        nav={nav}
        answers={answers}
        t={{ main: t(N.main), line: t(N.line), menu: t(N.menu), close: t(N.close), home: t(N.home), lang: t(N.lang), langShort: t(N.langShort), cv: t(N.cv), agent: t(N.agent) }}
      />
      <main>
        <section className="hero" id="top" data-stop="" data-nav="top">
          <h1>
            <span className="sr-only">{p.name}. </span>
            {t(p.tagline)}
          </h1>
          <div className="hero-row">
            <p>
              {t(v2.hero.who)} <strong>{t(v2.hero.now)}</strong>
            </p>
            <div className="hero-act">
              <a href="#projects" className="btn">
                {t(v2.hero.projects)}
              </a>
              <a href={CV_URL} download className="btn-2">
                {t(v2.hero.cv)}
              </a>
            </div>
          </div>
          <a href="#method" className="cue">
            {t(v2.hero.cue)}
          </a>
        </section>

        <section className="method" id="method" data-stop="" data-nav="method" data-target-id="method">
          <div className="method-in">
          <h2>{t(v2.method.title)}</h2>
          <Tasks
            legend={t(v2.method.intro)}
            steps={[t(steps.detect), t(steps.automate), t(steps.measure)]}
            tasks={v2.method.tasks.map((x) => ({ id: x.id, label: t(x.label), where: t(v2.method.at).replace("{x}", t(x.where)), steps: [t(x.detect), t(x.automate), t(x.measure)] }))}
          />
          </div>
        </section>

        <h2 className="sr-only" id="experience">
          {t(v2.experience.title)}
        </h2>
        {ACTS.map((id, i) => {
          const e = p.experience.find((x) => x.id === id)!;
          return (
            <Act key={id} side={i % 2 ? "r" : "l"} nav="experience" target={e.id}>
              <h3 className="big">{e.company}</h3>
              <p className="role">
                {t(e.role)}
                <span>
                  {formatRange(e.start, e.end, lang)}
                  {e.context && has(e.context) ? `. ${e.context[lang]}` : ""}
                </span>
              </p>
              <Figures items={e.metrics} lang={lang} />
              <ul>
                {e.bullets.filter(has).map((b) => (
                  <li key={(b as L).en}>{t(b as L)}</li>
                ))}
              </ul>
              <p className="model">{t(v2.model[id])}</p>
            </Act>
          );
        })}

        <h2 className="sr-only" id="projects">
          {t(v2.projects.title)}
        </h2>
        <Act side="l" nav="projects" target="motionforge">
          <h3 className="big">MotionForge</h3>
          <p className="lead">{t(project("motionforge").oneLiner)}.</p>
          <p>{t(project("motionforge").built)}</p>
          {fmt?.kind === "formats" ? (
            <Formats
              label={t(v2.projects.formats)}
              start={fmt.start}
              items={fmt.items.filter((f) => formats[f.id]).map((f) => ({ id: f.id, name: t(f.name), text: t(f.text), ...formats[f.id] }))}
            />
          ) : null}
          {links("motionforge")}
        </Act>
        <Act side="r" nav="projects" target="quant-vol-stack">
          <h3 className="big">Quant Vol Stack</h3>
          <p className="lead">{t(project("quant-vol-stack").oneLiner)}.</p>
          <p>{t(project("quant-vol-stack").built)}</p>
          <Figures items={project("quant-vol-stack").metrics} lang={lang} />
          <p className="fine">{t(project("quant-vol-stack").metricsNote!)}</p>
          <p className="fine">{t(project("quant-vol-stack").caveat!)}</p>
          <p className="model">{t(v2.model.quant)}</p>
          {links("quant-vol-stack")}
        </Act>
        <Act side="l" nav="projects" target="oleacarb">
          <h3 className="big">OleaCarb</h3>
          <p className="lead">{t(project("oleacarb").oneLiner)}.</p>
          <p>{t(project("oleacarb").built)}</p>
          <Figures items={project("oleacarb").metrics} lang={lang} />
          <p className="fine">{t(project("oleacarb").metricsNote!)}</p>
          <p className="model">{t(v2.model.oleacarb)}</p>
          {links("oleacarb")}
        </Act>
        <Act side="l" nav="projects">
          <h3 className="big">{t(v2.projects.more)}</h3>
          <ul className="shelf">
            {SHELF.map((id, i) => {
              const x = project(id);
              return (
                <ShelfRow key={id} index={i} id={id}>
                  <details name="estanteria">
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
                      <Stack items={x.stack} lang={lang} />
                      {links(id)}
                    </div>
                  </details>
                </ShelfRow>
              );
            })}
          </ul>
        </Act>

        <Act side="l" nav="education" id="education" target="upm">
          <h2 className="big">{t(v2.education.title)}</h2>
          <p className="role">
            {t(upm.degree)}
            <span>
              {formatRange(upm.start, upm.end, lang)}
            </span>
          </p>
          <ul>
            <li>{t(v2.education.honours)}</li>
            <li data-target-id="erasmus">{t(v2.education.exchange)}</li>
            {(upm.notes ?? []).map((n) => (
              <li key={n.id} data-target-id={n.id}>
                {t(n.detail)}
              </li>
            ))}
            {p.courses.map((c) => (
              <li key={c.id} data-target-id={c.id}>
                {c.provider}: {t(c.detail)}.
              </li>
            ))}
            <li data-target-id={school.id}>
              {school.short}: {t(school.degree)}. {[...(school.chips ?? []).filter(has).map((c) => t(c.label)), ...(upm.chips ?? []).filter(has).map((c) => t(c.label)).filter((c) => c.startsWith("EvAU"))].join(". ")}.
            </li>
          </ul>
          <p className="model">{t(v2.model.education)}</p>
        </Act>

        <section className="slip" id="skills" data-nav="skills">
          <div className="sheet">
            <header>
              <h2>{t(v2.skills.title)}</h2>
              <p>{t(v2.skills.intro)}</p>
            </header>
            <table>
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
            <div className="slip-foot">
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

        <Act side="r" nav="volunteering" id="volunteering" target="dana">
          <h2 className="big">{t(v2.volunteering.title)}</h2>
          <p className="role">
            {t(dana.title)}
            <span>{has(dana.start) && has(dana.end) ? formatRange(dana.start, dana.end, lang) : null}</span>
          </p>
          <Figures items={dana.metric ? [dana.metric] : []} lang={lang} />
          <p>{t(dana.description)}</p>
          {dana.metric ? <p className="model">{t(v2.model.dana).replace("{n}", String(dana.metric.value))}</p> : null}
          {others.map((o) => (
            <div key={o.id} className="also" data-target-id={o.id}>
              <h3>{t(o.title)}</h3>
              <p>{t(o.description)}</p>
            </div>
          ))}
        </Act>

        <section className="contact" id="contact" data-stop="" data-nav="contact">
          <div>
            <h2 className="big">{t(v2.contact.title)}</h2>
            <p>{t(v2.contact.text)}</p>
            <a href={`mailto:${p.email}`} className="mail">
              {p.email}
            </a>
            <div className="hero-act">
              <CopyEmail email={p.email} copy={t(v2.contact.copy)} copied={t(v2.contact.copied)} />
              {booking ? (
                <a href={booking} target="_blank" rel="noreferrer" className="btn-2" data-target-id="booking">
                  {t(v2.contact.book)}
                </a>
              ) : null}
              {link(p.links.linkedin, "LinkedIn")}
              {link(p.links.github, "GitHub")}
              <a href={CV_URL} download>
                {t(v2.hero.cv)}
              </a>
            </div>
          </div>
          <footer>
            <p>
              © {year} {p.name}. {t(v2.contact.offclock)} {t(v2.contact.built)}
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
