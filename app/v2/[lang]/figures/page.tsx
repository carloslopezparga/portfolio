import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Contact } from "@/components/v2/Contact";
import { PageIn } from "@/components/v2/page";
import { Poster } from "@/components/v2/Poster";
import { profile } from "@/content/profile";
import { work, works } from "@/content/projects";
import type { L } from "@/content/types";
import { LOCALES } from "@/content/types";
import { v2 } from "@/content/v2";
import { hasLocale } from "@/lib/i18n";
import { formatMetric } from "@/lib/metrics";
import { figuresPath, SITE_URL, versionPath, workPath } from "@/lib/site";
import { experience, madeAt } from "@/lib/works";

/** La figura que la abre: las dos columnas del ciclo de pagos. */
const STOP = "payout-system";

export const generateStaticParams = () => LOCALES.map((lang) => ({ lang }));

export async function generateMetadata({ params }: PageProps<"/v2/[lang]/figures">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const c = v2.figures;
  const title = `${c.title[lang]}. ${profile.name}`;
  const description = c.lead[lang];
  const url = figuresPath(lang);
  const images = [{ url: `/v2/og/cifras-${lang}.jpg`, width: 1200, height: 630, alt: work(STOP)!.figure[lang] }];
  return {
    title,
    description,
    alternates: { canonical: url, languages: { en: figuresPath("en"), es: figuresPath("es"), "x-default": figuresPath("en") } },
    openGraph: { type: "website", url, title, description, locale: lang === "en" ? "en_US" : "es_ES", siteName: profile.name, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

type Shown = Parameters<typeof formatMetric>[0];
/** Un bloque: de qué son, las cifras y de dónde salen. */
function Block({ name, href, figure, items, source, lang }: { name: ReactNode; href?: string; figure?: string; items: Shown[]; source?: string; lang: "en" | "es" }) {
  return (
    <article>
      <h3>
        {href ? (
          <Link href={href} data-figure={figure}>
            {name}
          </Link>
        ) : (
          name
        )}
      </h3>
      <div>
        <dl className="figs">
          {items.map((m) => (
            <div key={m.label.en}>
              <dt>{m.label[lang]}</dt>
              <dd>{formatMetric(m, lang)}</dd>
            </div>
          ))}
        </dl>
        {source ? <p className="fine">{source}</p> : null}
      </div>
    </article>
  );
}

/** Todas las cifras de la web en un sitio, cada una con su fuente. No tiene datos propios: los lee de las fichas y del perfil. */
export default async function FiguresPage({ params }: PageProps<"/v2/[lang]/figures">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = <T,>(x: L<T>) => x[lang];
  const c = v2.figures;
  const home = versionPath("v2", lang);
  // la del sistema de pagos ya sale con su trabajo
  const told = works.filter((w) => w.figures && !madeAt("classy-night-society").includes(w));
  /** a dónde lleva cada trabajo: a sus proyectos si tiene uno solo, o a su sitio en la portada */
  const at: Record<string, string> = { prophero: "prophero", "grupo-lalala": "lalala", induforum: "induforum", "classy-night-society": "classy" };

  return (
    <>
      <Poster id={STOP} />
      <main id="main" className="work">
        <p className="only-print">
          <b>{profile.name}</b> {profile.email}. {new URL(figuresPath(lang), SITE_URL).href.replace(/^https?:\/\//, "")}
        </p>
        <section className="open" id="top" data-stop={STOP}>
          <div className="open-in">
            <p className="crumb">
              <Link href={home}>
                <span aria-hidden="true">← </span>
                {t(v2.cv.home)}
              </Link>
            </p>
            <h1>{t(c.title)}</h1>
            <p className="lead">{t(c.lead)}</p>
          </div>
          <p className="fig-cap">
            <b>{t(v2.work.figure)}</b> {t(work(STOP)!.figure)}
          </p>
        </section>

        <article className="paper" data-cover="">
          <div className="wrap">
            <section className="row">
              <h2>{t(c.work)}</h2>
              <div className="ledge">
                {experience
                  .filter((e) => e.metrics?.length)
                  .map((e) => (
                    <Block key={e.id} name={e.company} href={`${home}#${at[e.id]}`} items={e.metrics!} source={t(c.sources[e.id as keyof typeof c.sources])} lang={lang} />
                  ))}
              </div>
            </section>
            <section className="row">
              <h2>{t(c.projects)}</h2>
              <div className="ledge">
                {told.map((w) => (
                  <Block key={w.id} name={t(w.name)} href={workPath(lang, w.id)} figure={w.id} items={w.figures!} source={w.source ? t(w.source) : undefined} lang={lang} />
                ))}
              </div>
            </section>
            <section className="row">
              <h2>{t(c.studies)}</h2>
              <div className="ledge">
                <Block name={t(v2.education.title)} href={`${home}#education`} items={c.marks} source={t(c.sources.studies)} lang={lang} />
              </div>
            </section>
          </div>
        </article>

        <Contact lang={lang} />
      </main>
      <PageIn />
    </>
  );
}
