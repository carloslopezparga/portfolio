import Link from "next/link";
import { notFound } from "next/navigation";
import { Contact } from "@/components/v2/Contact";
import { Fig } from "@/components/v2/Fig";
import { Hire } from "@/components/v2/Hire";
import { Method } from "@/components/v2/Method";
import { PageIn } from "@/components/v2/page";
import { Portrait } from "@/components/v2/Portrait";
import { Profile } from "@/components/v2/Profile";
import { Quotes } from "@/components/v2/Quotes";
import { Volunteering } from "@/components/v2/Record";
import { spans } from "@/components/v2/rows";
import { Studies } from "@/components/v2/Studies";
import { TileItem } from "@/components/v2/Tile";
import { Years } from "@/components/v2/Years";
import { story } from "@/content/chapters";
import { minute } from "@/content/minute";
import { notes } from "@/content/notes";
import { pieces } from "@/content/pieces";
import { profile } from "@/content/profile";
import { SHOWN, STATES, work, works } from "@/content/projects";
import { has, type L, type Metric } from "@/content/types";
import { v2 } from "@/content/v2";
import { inWords } from "@/content/words";
import { wear } from "@/lib/figures";
import { formatRange, hasLocale } from "@/lib/i18n";
import { formatMetric } from "@/lib/metrics";
import { cvPath, labPath, minutePath, notePath, workPath, worksPath } from "@/lib/site";
import { chapterAt, demos, experience, facts, madeAt, partPath, tiles, uses } from "@/lib/works";

type Lang = "en" | "es";
/** Cada trabajo y su figura, que es también su ancla. */
const JOBS = [["prophero", "prophero"], ["grupo-lalala", "lalala"], ["induforum", "induforum"], ["classy-night-society", "classy"]] as const;
/** Cuántos proyectos se nombran dentro de un trabajo; si hay más, la lista acaba en un enlace a los demás. */
const FEW = 6;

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

/**
 * La portada, en el orden en que se conoce a alguien: quién es, dónde ha trabajado, qué ha estudiado, cómo trabaja, qué ha
 * construido, con qué y cómo hablar con él. Los proyectos son una ventana más; todos juntos están en su página.
 */
export default async function V2Page({ params }: PageProps<"/v2/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = <T,>(x: L<T>) => x[lang];
  const p = profile;
  const job = (id: string) => experience.find((e) => e.id === id)!;
  const all = worksPath(lang);
  // cada cifra lleva a donde se explica, y va con los colores de su etapa
  const four = facts(lang);
  const lead: { n: string; text: string; href: string; fig: string }[] = [
    { ...four.payouts, href: work("payout-system") ? workPath(lang, "payout-system") : "#classy", fig: "classy" },
    ...(four.tools ? [{ ...four.tools, href: partPath("prophero", lang), fig: "prophero" }] : []),
    { ...four.events, href: "#lalala", fig: "lalala" },
    { ...four.honours, href: "#education", fig: "etsii" },
  ];
  const P = v2.projects;
  const shown = tiles(lang).slice(0, SHOWN);
  const cols = spans(shown.length);

  return (
    <>
      <main id="main">
        <section className="hero" id="top" data-nav="top">
          <div className="hero-in">
            <h1>
              <span className="sr-only">{p.name}. </span>
              {t(p.tagline)}
            </h1>
            <div className="hero-side">
              <Portrait sizes="112px" />
              <p>{t(v2.hero.who)}</p>
              <p>{t(v2.hero.now)}</p>
              <div className="acts">
                <Link href={cvPath(lang)} className="btn">
                  {t(v2.cv.see)}
                </Link>
                <a href="#projects" className="btn-2">
                  {t(v2.hero.projects)}
                </a>
                <Link href={minutePath(lang)} className="btn-txt minute-link">
                  {t(minute.link)}
                </Link>
              </div>
            </div>
          </div>
          <Fig id="portada" lang={lang} sizes="100vw" wide first />
          <dl className="facts" aria-label={t(v2.hero.facts)}>
            {lead.map((f) => (
              <div key={f.text} style={wear(f.fig)}>
                <dt>{f.href.startsWith("#") ? <a href={f.href}>{f.text}</a> : <Link href={f.href}>{f.text}</Link>}</dt>
                <dd>{f.n}</dd>
              </div>
            ))}
          </dl>
        </section>

        <Profile lang={lang} />

        <section className="stops" id="experience" data-nav="experience">
          <header className="head">
            <div>
              <h2>{t(v2.stops.experience)}</h2>
              <p>{t(v2.experience.intro)}</p>
            </div>
            <Years lang={lang} />
          </header>
          {JOBS.map(([id, stop]) => {
            const e = job(id);
            const mine = madeAt(id);
            const told = chapterAt(id, lang);
            // con muchos proyectos enlazados, la lista ya cuenta lo que dirían los demás puntos
            const points = e.bullets.filter(has).slice(0, mine.length > 2 ? 1 : undefined);
            return (
              <article className="act" key={id} id={stop} data-target-id={e.id} style={wear(stop)}>
                <figure>
                  <Fig id={stop} lang={lang} ratio={1} sizes="(min-width: 761px) 26vw, 44vw" />
                  {e.figure ? <figcaption>{t(e.figure)}</figcaption> : null}
                </figure>
                <div className="act-text">
                  <h3 className="name">{e.company}</h3>
                  <p className="role">
                    {t(e.role)}{" "}
                    <span>
                      {formatRange(e.start, e.end, lang)}
                      {e.context && has(e.context) ? `. ${e.context[lang]}` : ""}
                    </span>
                  </p>
                  {points.length === 1 ? (
                    <p className="pt">{t(points[0] as L)}</p>
                  ) : (
                    <ul className="pts">
                      {points.map((b) => (
                        <li key={(b as L).en}>{t(b as L)}</li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="act-side">
                  <Figures items={e.metrics} lang={lang} />
                  {mine.length ? (
                    <div className="made">
                      <h4>{t(P.here)}</h4>
                      <ul>
                        {mine.slice(0, told ? FEW : undefined).map((w) => (
                          <li key={w.id}>
                            <Link href={workPath(lang, w.id)} data-figure={w.id}>
                              {t(w.name)}
                            </Link>{" "}
                            <span>{t(STATES[w.state])}</span>
                          </li>
                        ))}
                      </ul>
                      {told ? (
                        <Link href={told} className="made-all">
                          {t(story.more.prophero).replace("{n}", inWords(mine.length, lang))}
                        </Link>
                      ) : null}
                    </div>
                  ) : null}
                  {e.demo ? (
                    <div className="made">
                      <h4>{t(v2.lab.job)}</h4>
                      <ul>
                        <li>
                          <Link href={`${labPath(lang)}?pieza=${e.demo}`}>{t(pieces[e.demo])}</Link> <span>{t(v2.lab.demo)}</span>
                        </li>
                      </ul>
                    </div>
                  ) : null}
                </div>
              </article>
            );
          })}
        </section>

        <Studies lang={lang} />

        <Method lang={lang} />

        <section className="show" id="projects" data-nav="projects" data-target-id="projects">
          <header>
            <h2>{t(P.title)}</h2>
            <p>
              {t(P.few)} <Link href={labPath(lang)}>{t(v2.lab.all).replace("{n}", String(demos(lang).length))}</Link>
            </p>
          </header>
          <ul className="wall">
            {shown.map((x, i) => (
              <TileItem key={x.id} x={x} span={cols[i]} />
            ))}
          </ul>
          <p className="show-all">
            <Link href={all} className="btn">
              {t(P.see).replace("{n}", String(works.length))}
            </Link>
          </p>
          <Hire lang={lang} />
        </section>

        <div className="paper">
          <div className="wrap">
            <Quotes lang={lang} />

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
                                    <Link href={`${all}?con=${encodeURIComponent(find)}`}>{t(v2.skills.more).replace("{n}", String(more))}</Link>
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

            <Volunteering lang={lang} />

            <section className="row" id="notes" data-nav="notes">
              <div>
                <h2>{t(v2.notes.title)}</h2>
                <p className="under">{t(v2.notes.intro)}</p>
              </div>
              <ul className="index big-index">
                {notes.map((n) => (
                  <li key={n.id}>
                    <Link href={notePath(lang, n.slug[lang])} data-figure={n.figure ?? n.work}>
                      <b>{t(n.title)}</b> <span>{t(n.line)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>

        <Contact lang={lang} />
      </main>
      <PageIn />
    </>
  );
}
