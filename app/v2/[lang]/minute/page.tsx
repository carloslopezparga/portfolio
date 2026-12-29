import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fig } from "@/components/v2/Fig";
import { Foot } from "@/components/v2/Foot";
import { PageIn } from "@/components/v2/page";
import { Player } from "@/components/v2/Player";
import { Printed } from "@/components/v2/Printed";
import { minute, scenes } from "@/content/minute";
import { profile } from "@/content/profile";
import { work, works } from "@/content/projects";
import { type L, LOCALES } from "@/content/types";
import { v2 } from "@/content/v2";
import { hasLocale, inLang } from "@/lib/i18n";
import { cvPath, minutePath, versionPath, workPath, worksPath } from "@/lib/site";
import { chapterAt } from "@/lib/works";

export const generateStaticParams = () => LOCALES.map((lang) => ({ lang }));

export async function generateMetadata({ params }: PageProps<"/v2/[lang]/minute">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const title = `${profile.name}. ${minute.title[lang]}`;
  const description = minute.line[lang];
  const url = minutePath(lang);
  const images = [{ url: `/v2/og/minuto-${lang}.jpg`, width: 1200, height: 630, alt: v2.meta.ogAlt[lang] }];
  return {
    title,
    description,
    alternates: { canonical: url, languages: { en: minutePath("en"), es: minutePath("es"), "x-default": minutePath("en") } },
    openGraph: { type: "website", url, title, description, locale: lang === "en" ? "en_US" : "es_ES", siteName: profile.name, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

/** Lo que se tarda en leer una escena, a unas cuatro palabras y media por segundo, más un respiro para mirar la figura. */
const hold = (s: string) => Math.round(1000 * Math.max(4, s.split(/\s+/).length / 4.5 + 0.7));

/** Lo más fuerte, en un minuto y sin tocar nada. Las escenas están en contenido/minuto.md. */
export default async function MinutePage({ params }: PageProps<"/v2/[lang]/minute">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = <T,>(x: L<T>) => x[lang];
  const last = scenes.length - 1;

  return (
    <>
      <main id="main" className="minute">
        <Printed path={minutePath(lang)} />
        <h1 className="sr-only">
          {profile.name}. {t(minute.title)}
        </h1>
        {scenes.map((s, i) => (
          <section key={s.stop} className="scene" data-scene={s.stop} id={i ? undefined : "top"}>
            <div className="scene-in">
              <h2>{t(s.title)}</h2>
              <div>
                <p>{t(s.text)}</p>
                {s.work ? (
                  <p className="acts">
                    <Link className="btn-2" href={workPath(lang, s.work)} data-figure={s.work}>
                      {t(minute.see)}
                      <span className="sr-only">: {t(work(s.work)!.name)}</span>
                    </Link>
                  </p>
                ) : null}
                {s.part ? (
                  <p className="acts">
                    <Link className="btn-2" href={chapterAt(s.part.id, lang) ?? `${versionPath("v2", lang)}#${s.part.id}`}>
                      {t(s.part.label)}
                    </Link>
                  </p>
                ) : null}
                {i === last ? (
                  <p className="acts">
                    <a className="btn" href={`mailto:${profile.email}`}>
                      {t(v2.work.write)}
                    </a>
                    <Link className="btn-2" href={worksPath(lang)}>
                      {t(v2.hero.work).replace("{n}", String(works.length))}
                    </Link>
                    <Link className="btn-2" href={cvPath(lang)}>
                      {t(v2.cv.see)}
                    </Link>
                  </p>
                ) : null}
              </div>
            </div>
            <Fig id={s.stop} lang={lang} ratio={i ? 1 : 2} sizes={i ? "(min-width: 761px) 52vw, 100vw" : "100vw"} wide first={!i} />
          </section>
        ))}
        <Player holds={scenes.map((s) => hold(`${t(s.title)} ${t(s.text)}`))} names={scenes.map((s) => t(s.title))} t={inLang(minute.ui, lang)} />
        <Foot lang={lang} />
      </main>
      <PageIn />
    </>
  );
}
