import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Fit from "@/components/v2/Fit";
import { PageIn } from "@/components/v2/page";
import { asks, samples } from "@/content/fit";
import { profile } from "@/content/profile";
import { work } from "@/content/projects";
import { type L, LOCALES } from "@/content/types";
import { v2 } from "@/content/v2";
import { languages, record, topics } from "@/lib/evidence";
import { TERMS } from "@/lib/fit";
import { hasLocale } from "@/lib/i18n";
import { fitPath, LAUNCHED, SITE_URL, versionPath, workPath } from "@/lib/site";
import { today } from "@/lib/today";

export const generateStaticParams = () => LOCALES.map((lang) => ({ lang }));

export async function generateMetadata({ params }: PageProps<"/v2/[lang]/fit">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const c = v2.fit;
  const title = `${c.title[lang]} ${profile.name}`;
  const description = c.lead[lang];
  const url = fitPath(lang);
  const images = [{ url: `/v2/og/encaje-${lang}.jpg`, width: 1200, height: 630, alt: work("job-hunt-copilot")!.figure[lang] }];
  return {
    title,
    description,
    alternates: { canonical: url, languages: { en: fitPath("en"), es: fitPath("es"), "x-default": fitPath("en") } },
    openGraph: { type: "website", url, title, description, locale: lang === "en" ? "en_US" : "es_ES", siteName: profile.name, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

/** Quien contrata pega su oferta y ve qué pide, dónde está hecho y qué falta. Lo que reconoce y de dónde sale cada prueba: content/fit.ts. */
export default async function FitPage({ params }: PageProps<"/v2/[lang]/fit">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = <T,>(x: L<T>) => x[lang];
  const c = v2.fit;
  const year = new Date(await today()).getUTCFullYear();
  const all = topics(lang);
  const fill = (s: string) => s.replace("{n}", String(TERMS)).replace("{m}", String(asks.length)).replace("{k}", String(all.filter((x) => x.level === "none").length));

  return (
    <>
      <main id="main" className="vitae">
        <p className="only-print">
          <b>{profile.name}</b> {profile.email}. {new URL(fitPath(lang), SITE_URL).href.replace(/^https?:\/\//, "")}
        </p>
        <div className="paper" data-cover="">
          <div className="wrap">
            <header id="top" className="fit-head">
              <p className="crumb">
                <Link href={versionPath("v2", lang)}>
                  <span aria-hidden="true">← </span>
                  {t(v2.cv.home)}
                </Link>
              </p>
              <h1>{t(c.title)}</h1>
              <p className="lead no-print">{t(c.lead)}</p>
            </header>
            <Fit lang={lang} topics={all} languages={languages(lang)} record={record(lang)} now={t(v2.hero.now)} samples={samples.map((s) => ({ id: s.id, name: t(s.name), text: t(s.text) }))} />
            <section className="row no-print">
              <h2>{t(c.how)}</h2>
              <ul className="cv fit-how">
                {c.points.map((p) => (
                  <li key={p.name.en}>
                    <h3>{t(p.name)}</h3>
                    <p>
                      {fill(t(p.text))}
                      {"work" in p ? (
                        <>
                          {" "}
                          <Link href={workPath(lang, p.work)}>{t(v2.figures.whole)}</Link>
                        </>
                      ) : null}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
        <footer data-foot="">
          <p>
            © {year} {profile.name}.
          </p>
          <p>
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
            {LAUNCHED ? null : <a href={versionPath("v1", lang)}>{t(v2.nav.other)}</a>}
          </p>
        </footer>
      </main>
      <PageIn />
    </>
  );
}
