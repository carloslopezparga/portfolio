import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Contact } from "@/components/v2/Contact";
import { Gallery } from "@/components/v2/Gallery";
import { Hire } from "@/components/v2/Hire";
import { PageIn } from "@/components/v2/page";
import { Poster } from "@/components/v2/Poster";
import { pieces } from "@/content/pieces";
import { profile } from "@/content/profile";
import { type L, LOCALES } from "@/content/types";
import { v2 } from "@/content/v2";
import { hasLocale } from "@/lib/i18n";
import { labPath, versionPath, worksPath } from "@/lib/site";
import { filters, tiles } from "@/lib/works";

export const generateStaticParams = () => LOCALES.map((lang) => ({ lang }));

/** La figura que la abre: del desorden a un cubo exacto. */
const STOP = "proyectos";

export async function generateMetadata({ params }: PageProps<"/v2/[lang]/projects">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const title = `${v2.projects.title[lang]}. ${profile.name}`;
  const description = v2.projects.meta[lang];
  const url = worksPath(lang);
  const images = [{ url: `/v2/og/proyectos-${lang}.jpg`, width: 1200, height: 630, alt: v2.projects.title[lang] }];
  return {
    title,
    description,
    alternates: { canonical: url, languages: { en: worksPath("en"), es: worksPath("es"), "x-default": worksPath("en") } },
    openGraph: { type: "website", url, title, description, locale: lang === "en" ? "en_US" : "es_ES", siteName: profile.name, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

/** Todos los proyectos, con filtros, buscador y vista en lista. La portada solo enseña los primeros (content/projects/index.ts). */
export default async function ProjectsPage({ params }: PageProps<"/v2/[lang]/projects">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = <T,>(x: L<T>) => x[lang];
  const P = v2.projects;

  return (
    <>
      <Poster id={STOP} />
      <main id="main" className="work">
        <section className="open open-low" id="top" data-stop={STOP} data-nav="projects">
          <div className="open-in">
            <p className="crumb">
              <Link href={versionPath("v2", lang)}>
                <span aria-hidden="true">← </span>
                {t(v2.cv.home)}
              </Link>
            </p>
            <h1>{t(P.title)}</h1>
            <p className="lead">{t(P.intro)}</p>
            <p className="acts">
              <Link href={labPath(lang)} className="btn-2">
                {t(v2.lab.all).replace("{n}", String(Object.keys(pieces).length))}
              </Link>
            </p>
          </div>
        </section>
        <section className="show show-page" data-nav="projects" data-cover="">
          <h2 className="sr-only">{t(v2.work.back)}</h2>
          <Gallery
            tiles={tiles(lang)}
            filters={filters(lang)}
            t={{ all: t(P.all), filter: t(P.filter), search: t(P.search), searchShort: t(P.searchShort), view: t(P.view), gallery: t(P.gallery), list: t(P.list), count: t(P.count), none: t(P.none), clear: t(P.clear), cols: { project: t(P.cols.project), before: t(P.cols.before), now: t(P.cols.now), state: t(P.cols.state) } }}
          />
          <Hire lang={lang} />
        </section>
        <Contact lang={lang} />
      </main>
      <PageIn />
    </>
  );
}
