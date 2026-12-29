import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Contact } from "@/components/v2/Contact";
import { OpenFig } from "@/components/v2/Fig";
import { PageIn } from "@/components/v2/page";
import Pains from "@/components/v2/Pains";
import { Printed } from "@/components/v2/Printed";
import { byArea, problems, solved, stateOf } from "@/content/problems";
import { profile } from "@/content/profile";
import { type L, LOCALES } from "@/content/types";
import { v2 } from "@/content/v2";
import { hasLocale } from "@/lib/i18n";
import { dossierPath, labPath, problemsPath, versionPath, workPath } from "@/lib/site";

export const generateStaticParams = () => LOCALES.map((lang) => ({ lang }));

/** La figura que la abre: el enredo, antes de entrar en la red. */
const STOP = "detecto";
const count = (x: string) => x.replace("{n}", String(solved.length));

export async function generateMetadata({ params }: PageProps<"/v2/[lang]/problems">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const title = `${problems.title[lang]} ${profile.name}`;
  const description = count(problems.line[lang]);
  const url = problemsPath(lang);
  const images = [{ url: `/v2/og/problemas-${lang}.jpg`, width: 1200, height: 630, alt: problems.title[lang] }];
  return {
    title,
    description,
    alternates: { canonical: url, languages: { en: problemsPath("en"), es: problemsPath("es"), "x-default": problemsPath("en") } },
    openGraph: { type: "website", url, title, description, locale: lang === "en" ? "en_US" : "es_ES", siteName: profile.name, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

/** Los proyectos, por el problema que resuelven. Cada problema está en la ficha de su proyecto; los grupos, en content/problems.ts. */
export default async function ProblemsPage({ params }: PageProps<"/v2/[lang]/problems">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = <T,>(x: L<T>) => x[lang];
  const c = problems;
  const lab = labPath(lang);

  return (
    <>
      <main id="main" className="work note">
        <Printed path={problemsPath(lang)} />
        <section className="open" id="top">
          <div className="open-in">
            <p className="crumb">
              <Link href={versionPath("v2", lang)}>
                <span aria-hidden="true">← </span>
                {t(v2.cv.home)}
              </Link>
            </p>
            <h1>{t(c.title)}</h1>
            <p className="lead">{count(t(c.line))}</p>
          </div>
          <OpenFig id={STOP} lang={lang} />
        </section>

        <article className="paper">
          <div className="wrap">
            <Pains
              groups={byArea.map((g) => ({
                id: g.id,
                name: t(g.name),
                pains: g.works.map((w) => ({ id: w.id, says: t(w.pain), name: t(w.name), line: t(w.line), state: stateOf(w, lang), live: w.state === "live", href: workPath(lang, w.id), demo: w.demo ? `${lab}?pieza=${w.demo}` : undefined })),
              }))}
              email={profile.email}
              dossier={dossierPath(lang)}
              t={{ try: t(c.try), hint: t(c.hint), one: t(c.one), many: t(c.many), write: t(c.write), sheets: t(c.sheets), clear: t(c.clear), subject: t(c.subject), body: t(c.body) }}
            />
            <section className="row asks">
              <h2>{t(c.more)}</h2>
              <div className="say">
                <p>{t(c.moreText)}</p>
                <p className="acts">
                  <Link href={`${lab}?pieza=byhand`} className="btn-ink">
                    {t(c.hours)}
                  </Link>
                </p>
              </div>
            </section>
          </div>
        </article>
        <Contact lang={lang} subject={t(c.subject)} />
      </main>
      <PageIn />
    </>
  );
}
