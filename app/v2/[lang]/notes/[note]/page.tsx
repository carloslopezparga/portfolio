import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MotionButton } from "@/components/v2/Chrome";
import { Demo } from "@/components/v2/demos";
import { Ld } from "@/components/v2/Ld";
import { PageIn } from "@/components/v2/page";
import { Poster } from "@/components/v2/Poster";
import { minutes, nextNote, noteBySlug, notes } from "@/content/notes";
import { profile } from "@/content/profile";
import { work } from "@/content/projects";
import { type L, LOCALES } from "@/content/types";
import { v2 } from "@/content/v2";
import { formatMonth, hasLocale } from "@/lib/i18n";
import { LAUNCHED, notePath, SITE_URL, versionPath, workPath } from "@/lib/site";
import { today } from "@/lib/today";

export function generateStaticParams() {
  return LOCALES.flatMap((lang) => notes.map((n) => ({ lang, note: n.slug[lang] })));
}

export async function generateMetadata({ params }: PageProps<"/v2/[lang]/notes/[note]">): Promise<Metadata> {
  const { lang, note } = await params;
  const n = hasLocale(lang) ? noteBySlug(lang, note) : undefined;
  if (!n || !hasLocale(lang)) return {};
  const title = `${n.title[lang]}. ${profile.name}`;
  const description = n.line[lang];
  const url = notePath(lang, n.slug[lang]);
  const images = [{ url: `/v2/og/nota-${n.id}-${lang}.jpg`, width: 1200, height: 630, alt: work(n.figure ?? n.work)!.figure[lang] }];
  return {
    title,
    description,
    alternates: { canonical: url, languages: { en: notePath("en", n.slug.en), es: notePath("es", n.slug.es), "x-default": notePath("en", n.slug.en) } },
    openGraph: { type: "article", url, title, description, locale: lang === "en" ? "en_US" : "es_ES", siteName: profile.name, publishedTime: n.date, authors: [profile.name], images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

/** Una nota (content/notes.ts): la figura de su proyecto, el texto en apartados y su pieza para tocar. */
export default async function NotePage({ params }: PageProps<"/v2/[lang]/notes/[note]">) {
  const { lang, note } = await params;
  const n = hasLocale(lang) ? noteBySlug(lang, note) : undefined;
  if (!n || !hasLocale(lang)) notFound();
  const t = <T,>(x: L<T>) => x[lang];
  const c = v2.notes;
  const w = work(n.work)!;
  /** la figura que la abre, que suele ser la de su proyecto */
  const f = work(n.figure ?? n.work)!;
  const after = nextNote(n);
  const year = new Date(await today()).getUTCFullYear();

  return (
    <>
      <Ld type="Article" name={t(n.title)} description={t(n.line)} path={notePath(lang, n.slug[lang])} image={`/v2/og/nota-${n.id}-${lang}.jpg`} lang={lang} date={n.date} />
      <Poster id={f.id} />
      <main id="main" className="work note">
        {/* solo en papel: de quién es la nota y dónde está */}
        <p className="only-print">
          <b>{profile.name}</b> {profile.email} {new URL(notePath(lang, n.slug[lang]), SITE_URL).href.replace(/^https?:\/\//, "")}
        </p>
        <section className="open" id="top" data-stop={f.id} data-nav="notes">
          <div className="open-in">
            <p className="crumb">
              <Link href={`${versionPath("v2", lang)}#notes`}>
                <span aria-hidden="true">← </span>
                {t(c.title)}
              </Link>
            </p>
            <h1>{t(n.title)}</h1>
            <p className="lead">{t(n.line)}</p>
            <dl className="card">
              <div>
                <dt>{t(c.about)}</dt>
                <dd>
                  <Link href={workPath(lang, w.id)} data-figure={w.id}>
                    {t(w.name)}
                  </Link>
                </dd>
              </div>
              <div>
                <dt>{t(c.date)}</dt>
                <dd>{formatMonth(n.date, lang)}</dd>
              </div>
              <div>
                <dt>{t(c.read)}</dt>
                <dd>{t(c.minutes).replace("{n}", String(minutes(n, lang)))}</dd>
              </div>
            </dl>
          </div>
          <p className="fig-cap">
            <b>{t(v2.work.figure)}</b> {t(f.figure)}
          </p>
        </section>

        <article className="paper" data-cover="" data-nav="notes">
          <div className="wrap">
            {n.parts.map((p) => (
              <div className="part-of" key={p.text[0].en}>
                <section className={p.title ? "row" : "row first"}>
                  {p.title ? <h2>{t(p.title)}</h2> : null}
                  <div className="say">
                    {p.text.map((x) => (
                      <p key={x.en}>{t(x)}</p>
                    ))}
                  </div>
                </section>
                {p.demo ? <Demo id={p.demo} lang={lang} /> : null}
              </div>
            ))}
            <section className="row">
              <h2>{t(c.whole)}</h2>
              <ul className="index">
                <li>
                  <Link href={workPath(lang, w.id)} data-figure={w.id}>
                    <b>{t(w.name)}</b> <span>{t(w.line)}</span>
                  </Link>
                </li>
              </ul>
            </section>
          </div>
        </article>

        <section className="then" data-stop={after.figure ?? after.work} data-nav="notes">
          <Link href={notePath(lang, after.slug[lang])} data-figure={after.figure ?? after.work}>
            <span className="lbl">{t(c.next)}</span>
            <span className="name">{t(after.title)}</span>
            <span className="lead">{t(after.line)}</span>
          </Link>
          <footer data-foot="">
            <p>
              © {year} {profile.name}.
            </p>
            <p>
              <MotionButton pause={t(v2.nav.pause)} resume={t(v2.nav.resume)} />
              {LAUNCHED ? null : <a href={versionPath("v1", lang)}>{t(v2.nav.other)}</a>}
            </p>
          </footer>
        </section>
      </main>
      <PageIn />
    </>
  );
}
