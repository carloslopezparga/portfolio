import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageIn } from "@/components/v2/page";
import { Portrait } from "@/components/v2/Portrait";
import { PrintButton } from "@/components/v2/PrintButton";
import { Education, Volunteering } from "@/components/v2/Record";
import { profile } from "@/content/profile";
import { work, works } from "@/content/projects";
import { has, type L, LOCALES } from "@/content/types";
import { v2 } from "@/content/v2";
import { formatRange, hasLocale } from "@/lib/i18n";
import { CV_URL, cvPath, LAUNCHED, SITE_URL, versionPath, workPath } from "@/lib/site";
import { today } from "@/lib/today";
import { experience, madeAt } from "@/lib/works";

export const generateStaticParams = () => LOCALES.map((lang) => ({ lang }));

export async function generateMetadata({ params }: PageProps<"/v2/[lang]/cv">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const title = `CV. ${profile.name}`;
  const description = profile.summary[lang];
  const url = cvPath(lang);
  const images = [{ url: `/v2/og/portada-${lang}.jpg`, width: 1200, height: 630, alt: v2.meta.ogAlt[lang] }];
  return {
    title,
    description,
    alternates: { canonical: url, languages: { en: cvPath("en"), es: cvPath("es"), "x-default": cvPath("en") } },
    openGraph: { type: "profile", url, title, description, locale: lang === "en" ? "en_US" : "es_ES", siteName: profile.name, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

/** El CV en una página, para leerlo o imprimirlo: lo mismo que cuenta la portada, sin figuras y sin nada que descargar. */
export default async function CvPage({ params }: PageProps<"/v2/[lang]/cv">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = <T,>(x: L<T>) => x[lang];
  const p = profile;
  const c = v2.cv;
  const home = versionPath("v2", lang);
  const year = new Date(await today()).getUTCFullYear();
  const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "");
  const out = (label: string, url: string) => (
    <div>
      <dt>{label}</dt>
      <dd>
        <a href={url} target="_blank" rel="noreferrer">
          {bare(url)}
        </a>
      </dd>
    </div>
  );

  return (
    <>
      <main id="main" className="vitae">
        <div className="paper" data-cover="">
          <div className="wrap">
            <header id="top">
              <p className="crumb">
                <Link href={home}>
                  <span aria-hidden="true">← </span>
                  {t(c.home)}
                </Link>
              </p>
              <h1>{p.name}</h1>
              <div className="about">
                <p className="lead">{t(p.summary)}</p>
                <p>{t(v2.hero.now)}</p>
                <p className="acts">
                  <a href={CV_URL} download className="btn-ink">
                    {t(c.pdf)}
                  </a>
                  <PrintButton className="btn-line">{t(c.print)}</PrintButton>
                </p>
              </div>
              <div className="card-side">
                <Portrait sizes="(min-width: 761px) 200px, 132px" />
                <dl className="reach">
                  <div>
                    <dt>Email</dt>
                    <dd>
                      <a href={`mailto:${p.email}`}>{p.email}</a>
                    </dd>
                  </div>
                  {out("LinkedIn", p.links.linkedin)}
                  {out("GitHub", p.links.github)}
                  {out("Web", new URL(home, SITE_URL).href)}
                </dl>
              </div>
            </header>

            <section className="row" id="experience">
              <h2>{t(v2.experience.title)}</h2>
              <div className="cv">
                {experience.map((e) => {
                  const mine = madeAt(e.id);
                  return (
                    <article key={e.id} data-target-id={e.id}>
                      <h3>{e.company}</h3>
                      <p className="when">{formatRange(e.start, e.end, lang)}</p>
                      <div>
                        <p>
                          {t(e.role)}
                          {e.context && has(e.context) ? `. ${t(e.context)}` : null}
                        </p>
                        <ul className="pts">
                          {e.bullets.filter(has).map((b) => (
                            <li key={(b as L).en}>{t(b as L)}</li>
                          ))}
                          {mine.length ? (
                            <li className="no-print">
                              {t(v2.projects.here)}:{" "}
                              {mine.map((w, i) => (
                                <span key={w.id}>
                                  {i ? ", " : null}
                                  <Link href={workPath(lang, w.id)}>{t(w.name)}</Link>
                                </span>
                              ))}
                              .
                            </li>
                          ) : null}
                        </ul>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

            <section className="row" id="projects">
              <div>
                <h2>{t(c.projects)}</h2>
                <p className="under no-print">
                  <Link href={`${home}#projects`}>{t(c.all).replace("{n}", String(works.length))}</Link>
                </p>
              </div>
              <ul className="index">
                {c.works.map((id) => {
                  const w = work(id)!;
                  return (
                    <li key={id}>
                      <Link href={workPath(lang, id)} data-figure={id}>
                        <b>{t(w.name)}</b>{" "}
                        <span>
                          {t(w.line)} <small>{t(w.where)}.</small>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>

            <Education lang={lang} cv />

            <section className="row" id="skills">
              <h2>{t(c.tools)}</h2>
              <dl className="kit">
                {/* operaciones y ventas no son herramientas: están contadas en la experiencia */}
                {p.domains
                  .filter((d) => d.id !== "ops")
                  .map((d) => (
                    <div key={d.id}>
                      <dt>{t(d.label)}</dt>
                      <dd>
                        {p.stack
                          .filter((s) => s.domain === d.id)
                          .map((s) => t(s.label))
                          .join(", ")}
                      </dd>
                    </div>
                  ))}
                <div>
                  <dt>{t(c.also)}</dt>
                  <dd>{p.alsoKnows.map((x) => x.label).join(", ")}</dd>
                </div>
                <div>
                  <dt>{t(v2.skills.languages)}</dt>
                  <dd>{p.languages.map((x) => `${t(x.name)}: ${t(x.level)}`).join(". ")}</dd>
                </div>
              </dl>
            </section>

            <Volunteering lang={lang} cv />

            <section className="row">
              <h2>{t(c.off)}</h2>
              <p>{p.offTheClock.map((x) => t(x.label)).join(", ")}.</p>
            </section>
          </div>
        </div>
        <footer data-foot="">
          <p>
            © {year} {p.name}.
          </p>
          {LAUNCHED ? null : (
            <p>
              <a href={versionPath("v1", lang)}>{t(v2.nav.other)}</a>
            </p>
          )}
        </footer>
      </main>
      <PageIn />
    </>
  );
}
