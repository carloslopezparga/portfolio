import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Demo } from "@/components/v2/demos";
import { Ld } from "@/components/v2/Ld";
import { PageIn } from "@/components/v2/page";
import { Poster } from "@/components/v2/Poster";
import { PrintButton } from "@/components/v2/PrintButton";
import { Shots } from "@/components/v2/Shots";
import { Foot } from "@/components/v2/Foot";
import { lost } from "@/components/v2/lost";
import { notes } from "@/content/notes";
import { profile } from "@/content/profile";
import { FIELDS, STATES, work, works } from "@/content/projects";
import { type L, LOCALES } from "@/content/types";
import { v2 } from "@/content/v2";
import { hasLocale, inLang } from "@/lib/i18n";
import { formatMetric } from "@/lib/metrics";
import { lastChange } from "@/lib/repo";
import { notePath, problemsPath, SITE_URL, workPath, worksPath } from "@/lib/site";
import { chapterFor, dates, nextOf, others, stackLabel } from "@/lib/works";

/** Con el selector que pide la versión de texto: sin él, el iPhone la pinta como un emoji. */
const ARROW = "\u00a0\u2197\ufe0e";

export function generateStaticParams() {
  return LOCALES.flatMap((lang) => works.map((w) => ({ lang, id: w.id })));
}

export async function generateMetadata({ params }: PageProps<"/v2/[lang]/projects/[id]">): Promise<Metadata> {
  const { lang, id } = await params;
  const w = work(id);
  if (!w || !hasLocale(lang)) return lost(lang);
  const title = `${w.name[lang]}. ${profile.name}`;
  const description = w.line[lang];
  const url = workPath(lang, id);
  const images = [{ url: `/v2/og/${id}-${lang}.jpg`, width: 1200, height: 630, alt: w.figure[lang] }];
  return {
    title,
    description,
    alternates: { canonical: url, languages: { en: workPath("en", id), es: workPath("es", id), "x-default": workPath("en", id) } },
    openGraph: { type: "article", url, title, description, locale: lang === "en" ? "en_US" : "es_ES", siteName: profile.name, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

/** La página de un proyecto. Todo sale de su ficha (contenido/proyectos/<id>.md): lo que la ficha no dice, aquí no sale. */
export default async function WorkPage({ params }: PageProps<"/v2/[lang]/projects/[id]">) {
  const { lang, id } = await params;
  const w = work(id);
  if (!w || !hasLocale(lang)) notFound();
  const t = <T,>(x: L<T>) => x[lang];
  const c = v2.work;
  const after = nextOf(w);
  const told = notes.filter((n) => n.work === w.id);
  const whole = chapterFor(w, lang);
  const all = worksPath(lang);
  const when = dates(w, lang);
  const code = w.links?.find((l) => l.kind === "code")?.url;
  const touched = typeof code === "string" ? await lastChange(code) : null;

  return (
    <>
      <Ld type="CreativeWork" name={t(w.name)} description={t(w.line)} path={workPath(lang, w.id)} image={`/v2/og/${w.id}-${lang}.jpg`} lang={lang} />
      <Poster id={w.id} />
      <main id="main" className="work">
        {/* solo en papel: de quién es la ficha y dónde está */}
        <p className="only-print">
          <b>{profile.name}</b> {profile.email} {SITE_URL.replace(/^https?:\/\//, "")}
          {workPath(lang, w.id)}
        </p>
        <section className="open" data-stop={w.id} data-nav="projects">
          <div className="open-in">
            <p className="crumb">
              <Link href={all}>
                <span aria-hidden="true">← </span>
                {t(c.back)}
              </Link>
            </p>
            <h1>{t(w.name)}</h1>
            <p className="lead">{t(w.line)}</p>
            <dl className="card">
              <div>
                <dt>{t(c.where)}</dt>
                <dd>{whole ? <Link href={whole}>{t(w.where)}</Link> : t(w.where)}</dd>
              </div>
              <div>
                <dt>{t(c.state)}</dt>
                <dd>
                  <span className={w.state === "live" ? "st on" : "st"}>{t(STATES[w.state])}</span>
                </dd>
              </div>
              {when ? (
                <div>
                  <dt>{t(c.when)}</dt>
                  <dd>{when}</dd>
                </div>
              ) : null}
              <div>
                <dt>{t(c.topics)}</dt>
                <dd>
                  {w.fields.map((f, i) => (
                    <span key={f}>
                      {i ? ", " : null}
                      <Link href={`${all}?tema=${f}`}>{t(FIELDS[f])}</Link>
                    </span>
                  ))}
                </dd>
              </div>
            </dl>
            {w.links ? (
              <p className="acts">
                {w.links.map((l, i) => (
                  <a key={l.kind} href={typeof l.url === "string" ? l.url : t(l.url)} target="_blank" rel="noreferrer" className={i ? "btn-2" : "btn"}>
                    {t(c.links[l.kind])}
                    <span aria-hidden="true">{ARROW}</span>
                  </a>
                ))}
              </p>
            ) : null}
          </div>
          <p className="fig-cap">
            <b>{t(c.figure)}</b> {t(w.figure)}
          </p>
        </section>

        <article className="paper" data-cover="" data-nav="projects">
          <div className="wrap">
            <dl className="turn">
              <div>
                <dt>{t(w.ask?.[0] ?? c.before)}</dt>
                <dd>{t(w.before)}</dd>
              </div>
              <div>
                <dt>{t(w.ask?.[1] ?? c.now)}</dt>
                <dd>{t(w.now)}</dd>
              </div>
            </dl>

            <section className="row">
              <h2>{t(c.problem)}</h2>
              <p className="say">{t(w.problem)}</p>
            </section>
            <section className="row">
              <h2>{t(c.built)}</h2>
              <div className="say">
                {w.built.map((b) => (
                  <p key={b.en}>{t(b)}</p>
                ))}
                {w.role ? (
                  <p className="part">
                    <b>{t(c.role)}.</b> {t(w.role)}
                  </p>
                ) : null}
              </div>
            </section>

            {w.shots ? <Shots items={w.shots.map((s) => ({ id: s.id, name: t(s.name), text: t(s.text), src: `/v2/capturas/${w.id}/${s.id}` }))} t={inLang(c.shots, lang)} /> : null}

            {w.demo ? <Demo id={w.demo} lang={lang} /> : null}

            <section className="steps" data-n={w.steps.length}>
              <h2>{t(c.steps)}</h2>
              <ol>
                {w.steps.map((s) => (
                  <li key={s.name.en}>
                    <h3>{t(s.name)}</h3>
                    <p>{t(s.text)}</p>
                  </li>
                ))}
              </ol>
            </section>

            <section className="row">
              <h2>{t(c.choices)}</h2>
              <dl className="why">
                {w.choices.map((s) => (
                  <div key={s.name.en}>
                    <dt>{t(s.name)}</dt>
                    <dd>{t(s.text)}</dd>
                  </div>
                ))}
              </dl>
            </section>

            {told.length ? (
              <section className="row no-print">
                <h2>{t(c.told)}</h2>
                <ul className="index">
                  {told.map((n) => (
                    <li key={n.id}>
                      <Link href={notePath(lang, n.slug[lang])}>
                        <b>{t(n.title)}</b> <span>{t(n.line)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {w.figures ? (
              <section className="row">
                <h2>{t(c.figures)}</h2>
                <div>
                  <dl className="figs" data-n={w.figures.length}>
                    {w.figures.map((m) => (
                      <div key={m.label.en}>
                        <dt>{t(m.label)}</dt>
                        <dd>{formatMetric(m, lang)}</dd>
                      </div>
                    ))}
                  </dl>
                  {w.source ? <p className="fine">{t(w.source)}</p> : null}
                </div>
              </section>
            ) : null}

            {w.limits || w.next ? (
              <section className="row">
                <h2>{t(w.limits ? c.limits : c.next)}</h2>
                <div className="say">
                  {w.limits ? <p>{t(w.limits)}</p> : null}
                  {w.next ? (
                    <p>
                      {w.limits ? <b>{t(c.next)}. </b> : null}
                      {t(w.next)}
                    </p>
                  ) : null}
                </div>
              </section>
            ) : null}

            <section className="row">
              <h2>{t(w.plan ? c.plan : c.stack)}</h2>
              <div>
                <ul className="mats">
                  {w.stack.map((s) => {
                    const href = others(s, lang);
                    return <li key={typeof s === "string" ? s : s.label}>{href ? <Link href={href}>{stackLabel(s, lang)}</Link> : stackLabel(s, lang)}</li>;
                  })}
                </ul>
                {touched ? <p className="fine no-print">{t(c.open).replace("{d}", new Intl.DateTimeFormat(lang === "es" ? "es-ES" : "en-GB", { dateStyle: "long", timeZone: "Europe/Madrid" }).format(new Date(touched)))}</p> : null}
              </div>
            </section>

            <section className="row asks">
              <h2>{t(c.ask)}</h2>
              <div className="say">
                <p>{t(c.askText)}</p>
                <p className="acts">
                  <a className="btn-ink" href={`mailto:${profile.email}?subject=${encodeURIComponent(t(c.subject).replace("{x}", t(w.name)))}`}>
                    {t(c.write)}
                  </a>
                  <PrintButton className="btn-line">{t(c.print)}</PrintButton>
                  {w.pain ? (
                    <Link href={`${problemsPath(lang)}?tengo=${w.id}`} className="btn-txt">
                      {t(c.pains)}
                    </Link>
                  ) : null}
                </p>
              </div>
            </section>
          </div>
        </article>

        <section className="then" data-stop={after.id} data-nav="projects">
          <Link href={workPath(lang, after.id)} data-figure={after.id}>
            <span className="lbl">{t(c.more)}</span>{" "}
            <span className="name">{t(after.name)}</span>{" "}
            <span className="lead">{t(after.line)}</span>
          </Link>
          <Foot lang={lang} />
        </section>
      </main>
      <PageIn />
    </>
  );
}
