import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Contact } from "@/components/v2/Contact";
import { Ld } from "@/components/v2/Ld";
import { lost } from "@/components/v2/lost";
import { PageIn } from "@/components/v2/page";
import { Poster } from "@/components/v2/Poster";
import { type Chapter, chapterBySlug, chapters, entryOf, leadOf, legsOf, pointOf, story, worksOf } from "@/content/chapters";
import { notes } from "@/content/notes";
import { profile } from "@/content/profile";
import { STATES, type Work, work } from "@/content/projects";
import { questions } from "@/content/questions";
import { has, type L, LOCALES } from "@/content/types";
import { v2 } from "@/content/v2";
import { inWords } from "@/content/words";
import { formatRange, hasLocale } from "@/lib/i18n";
import { chapterPath, dossierPath, labPath, notePath, questionsPath, SITE_URL, versionPath, workPath } from "@/lib/site";
import { others, stackCount } from "@/lib/works";

type Lang = "en" | "es";

export function generateStaticParams() {
  return LOCALES.flatMap((lang) => chapters.map((c) => ({ lang, stage: c.slug[lang] })));
}

export async function generateMetadata({ params }: PageProps<"/v2/[lang]/background/[stage]">): Promise<Metadata> {
  const { lang, stage } = await params;
  const c = hasLocale(lang) ? chapterBySlug(lang, stage) : undefined;
  if (!c || !hasLocale(lang)) return lost(lang);
  const title = `${c.name[lang]}. ${profile.name}`;
  const description = leadOf(c, lang);
  const at = (l: Lang) => chapterPath(l, c.slug[l]);
  const images = [{ url: `/v2/og/etapa-${c.id}-${lang}.jpg`, width: 1200, height: 630, alt: c.figure[lang] }];
  return {
    title,
    description,
    alternates: { canonical: at(lang), languages: { en: at("en"), es: at("es"), "x-default": at("en") } },
    openGraph: { type: "article", url: at(lang), title, description, locale: lang === "en" ? "en_US" : "es_ES", siteName: profile.name, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

/** Un proyecto dentro de su tramo: la figura, el estado y qué ha cambiado. */
function Entry({ w, lang }: { w: Work; lang: Lang }) {
  const t = <T,>(x: L<T>) => x[lang];
  const src = `/v2/portadas/${w.id}`;
  return (
    <article className="entry">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${src}.webp`} srcSet={`${src}-640.webp 640w, ${src}.webp 1280w`} sizes="(min-width: 761px) 27vw, 92vw" alt="" width={1280} height={800} loading="lazy" decoding="async" />
      <div>
        <p className={w.state === "live" ? "st on" : "st"}>{t(STATES[w.state])}</p>
        <h4>
          <Link href={workPath(lang, w.id)} data-figure={w.id}>
            {t(w.name)}
          </Link>
        </h4>
        <dl>
          <div>
            <dt>{t(w.ask?.[0] ?? story.before)}</dt>
            <dd>{t(w.before)}</dd>
          </div>
          <div>
            <dt>{t(w.ask?.[1] ?? story.now)}</dt>
            <dd>{t(w.now)}</dd>
          </div>
        </dl>
        {w.demo ? (
          <p className="entry-try no-print">
            <Link href={`${labPath(lang)}?pieza=${w.demo}`}>
              {t(story.try)}
              <span className="sr-only">: {t(w.name)}</span>
            </Link>
          </p>
        ) : null}
      </div>
    </article>
  );
}

/** La página de una etapa: lo que la portada resume, entero. Los textos son de content/chapters.ts; lo demás, de cada ficha. */
export default async function ChapterPage({ params }: PageProps<"/v2/[lang]/background/[stage]">) {
  const { lang, stage } = await params;
  const c = hasLocale(lang) ? chapterBySlug(lang, stage) : undefined;
  if (!c || !hasLocale(lang)) notFound();
  const t = <T,>(x: L<T>) => x[lang];
  const home = versionPath("v2", lang);
  const all = worksOf(c);
  const legs = legsOf(c).filter((l) => l.works.length);
  const n = inWords(all.length, lang);
  const pending = all.filter((w) => w.state !== "live" && w.limits);
  const told = notes.filter((x) => all.some((w) => w.id === x.work));
  const path = chapterPath(lang, c.slug[lang]);
  const to = (at: string) => (work(at) ? workPath(lang, at) : `${home}#${at}`);

  return (
    <>
      <Ld type="WebPage" name={`${t(c.name)}. ${profile.name}`} description={leadOf(c, lang)} path={path} image={`/v2/og/etapa-${c.id}-${lang}.jpg`} lang={lang} />
      <Poster id={c.stop} />
      <main id="main" className="work chapter">
        {/* solo en papel: de quién es la hoja y dónde está */}
        <p className="only-print">
          <b>{profile.name}</b> {profile.email}. {new URL(path, SITE_URL).href.replace(/^https?:\/\//, "")}
        </p>
        <section className="open" id="top" data-stop={c.stop}>
          <div className="open-in">
            <p className="crumb">
              <Link href={`${home}#${c.id === "upm" ? "education" : "experience"}`}>
                <span aria-hidden="true">← </span>
                {t(c.id === "upm" ? v2.stops.education : v2.stops.experience)}
              </Link>
            </p>
            <h1>{t(c.name)}</h1>
            <p className="lead">{leadOf(c, lang)}</p>
            <Facts c={c} all={all} lang={lang} />
            <p className="acts">
              <Link href={`${dossierPath(lang)}?fichas=${all.map((w) => w.id).join(".")}`} className="btn">
                {t(story.pdf).replace("{n}", n)}
              </Link>
              <a href={`mailto:${profile.email}`} className="btn-2">
                {t(v2.work.write)}
              </a>
            </p>
          </div>
          <p className="fig-cap">
            <b>{t(v2.work.figure)}</b> {t(c.figure)}
          </p>
        </section>

        <article className="paper" data-cover="">
          <div className="wrap">
            {c.part ? (
              <section className="row">
                <h2>{t(c.part.title)}</h2>
                <div className="say">
                  {c.part.text.map((x) => (
                    <p key={x.en}>{t(x)}</p>
                  ))}
                </div>
              </section>
            ) : null}

            <section className="way">
              <header>
                <h2>{t(c.path.title)}</h2>
                <p>{t(c.path.text)}</p>
                <ol className="way-map no-print" data-n={legs.length}>
                  {legs.map((l) => (
                    <li key={l.id}>
                      <a href={`#${l.id}`}>{t(l.name)}</a>
                      {l.works.map((w) => (
                        <span key={w.id}>{t(w.name)}</span>
                      ))}
                    </li>
                  ))}
                </ol>
              </header>
              {legs.map((l) => (
                <section key={l.id} id={l.id} className="leg">
                  <div>
                    <h3>{t(l.name)}</h3>
                    <p>{t(l.ask)}</p>
                  </div>
                  <div>
                    {l.works.map((w) => (
                      <Entry key={w.id} w={w} lang={lang} />
                    ))}
                  </div>
                </section>
              ))}
            </section>

            {c.subjects ? (
              <Row title={t(c.subjects.title)} text={t(c.subjects.text)}>
                <dl className="why seen-in">
                  {c.subjects.list.map((s) => (
                    <div key={s.name.en}>
                      <dt>
                        {t(s.name)}
                        {s.honours ? <span>{t(story.mh)}</span> : null}
                      </dt>
                      <dd>
                        <p>{t(s.text)}</p>
                        <p>
                          <Link href={workPath(lang, s.at)} data-figure={s.at}>
                            {t(work(s.at)!.name)}
                          </Link>
                        </p>
                      </dd>
                    </div>
                  ))}
                </dl>
                <p className="fine">{t(c.subjects.rest)}</p>
              </Row>
            ) : null}

            {c.habits ? (
              <Row title={t(c.habits.title)} text={t(c.habits.text)}>
                <dl className="why seen-in">
                  {c.habits.list.map((h) => (
                    <div key={h.name.en}>
                      <dt>{t(h.name)}</dt>
                      <dd>
                        <p>{t(h.text)}</p>
                        <ul aria-label={t(story.seen)}>
                          {h.seen.map(([id, name]) => {
                            const { work: w, point } = pointOf(id, name);
                            return (
                              <li key={id + name}>
                                <Link href={workPath(lang, w.id)} data-figure={w.id}>
                                  {t(w.name)}
                                </Link>
                                : {t(point.name)}
                              </li>
                            );
                          })}
                        </ul>
                      </dd>
                    </div>
                  ))}
                </dl>
              </Row>
            ) : null}

            {c.left && pending.length ? (
              <Row title={t(c.left.title)} text={t(c.left.text)}>
                <dl className="why">
                  {pending.map((w) => (
                    <div key={w.id}>
                      <dt>
                        <Link href={workPath(lang, w.id)} data-figure={w.id}>
                          {t(w.name)}
                        </Link>
                        <span>{t(STATES[w.state])}</span>
                      </dt>
                      <dd>{t(w.limits!)}</dd>
                    </div>
                  ))}
                </dl>
              </Row>
            ) : null}

            {c.besides ? (
              <section className="row">
                <h2>{t(c.besides.title)}</h2>
                <ul className="backs">
                  {c.besides.list.map((b) => (
                    <li key={b.text.en}>{b.at ? <Link href={to(b.at)}>{t(b.text)}</Link> : t(b.text)}</li>
                  ))}
                </ul>
              </section>
            ) : null}

            {c.stack ? (
              <Row title={t(c.stack.title)} text={t(c.stack.text)}>
                <ul className="mats counted">
                  {stackCount(all, lang).map((s) => {
                    const href = others(s.ref, lang);
                    return (
                      <li key={s.label}>
                        {href ? <Link href={href}>{s.label}</Link> : s.label} <span>{s.n}</span>
                      </li>
                    );
                  })}
                </ul>
              </Row>
            ) : null}

            <section className="row no-print">
              <h2>{t(story.read)}</h2>
              <ul className="index">
                {told.map((x) => (
                  <li key={x.id}>
                    <Link href={notePath(lang, x.slug[lang])} data-figure={x.figure ?? x.work}>
                      <b>{t(x.title)}</b> <span>{t(x.line)}</span>
                    </Link>
                  </li>
                ))}
                {c.asked.map((id) => {
                  const q = questions.find((x) => x.id === id)!;
                  return (
                    <li key={id}>
                      <Link href={`${questionsPath(lang)}#${id}`}>
                        <b>{t(q.q)}</b> <span>{t(q.short)}</span>
                      </Link>
                    </li>
                  );
                })}
                {chapters
                  .filter((x) => x !== c)
                  .map((x) => (
                    <li key={x.id}>
                      <Link href={chapterPath(lang, x.slug[lang])} data-figure={x.stop}>
                        <b>{t(x.name)}</b> <span>{leadOf(x, lang)}</span>
                      </Link>
                    </li>
                  ))}
              </ul>
            </section>
          </div>
        </article>

        <Contact lang={lang} />
      </main>
      <PageIn />
    </>
  );
}

function Row({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <section className="row">
      <div>
        <h2>{title}</h2>
        <p className="under">{text}</p>
      </div>
      <div>{children}</div>
    </section>
  );
}

/** Lo que se mira primero: el puesto y cuántos hay en cada estado, o el grado, las matrículas y el intercambio. */
function Facts({ c, all, lang }: { c: Chapter; all: Work[]; lang: Lang }) {
  const t = <T,>(x: L<T>) => x[lang];
  const e = entryOf(c);
  const rows: [string, string][] = [];
  if ("role" in e) {
    rows.push([t(story.role), t(e.role)], [t(story.when), formatRange(e.start, e.end, lang)]);
    const states = (Object.keys(STATES) as Work["state"][]).map((id) => ({ name: t(STATES[id]).toLowerCase(), n: all.filter((w) => w.state === id).length }));
    rows.push([t(story.states), states.filter((x) => x.n).map((x) => `${x.n}\u00a0${x.name}`).join(", ")]);
  } else {
    const [honours] = v2.figures.marks;
    const { start, end, destination } = profile.future.erasmus;
    rows.push([t(story.degree), t(e.degree)], [t(story.when), formatRange(e.start, e.end, lang)], [t(story.honours), t(story.honoursOf).replace("{n}", String(honours.value))]);
    if (has(destination)) rows.push([t(story.away), `${t(destination as L)}, ${formatRange(start, end, lang)}`]);
  }
  return (
    <dl className="card">
      {rows.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}
