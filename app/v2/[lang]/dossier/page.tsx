import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Dossier from "@/components/v2/Dossier";
import { Foot } from "@/components/v2/Foot";
import { RecordLeaf, webOf, WorkLeaf } from "@/components/v2/Leaf";
import { PageIn } from "@/components/v2/page";
import { profile } from "@/content/profile";
import { work, works } from "@/content/projects";
import { roles } from "@/content/roles";
import { type L, LOCALES } from "@/content/types";
import { v2 } from "@/content/v2";
import { hasLocale, inLang } from "@/lib/i18n";
import { cvPath, dossierPath, versionPath, workPath } from "@/lib/site";
import { today } from "@/lib/today";

export const generateStaticParams = () => LOCALES.map((lang) => ({ lang }));

export async function generateMetadata({ params }: PageProps<"/v2/[lang]/dossier">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const c = v2.dossier;
  // el navegador propone este título como nombre del PDF
  const title = `${profile.name}. ${c.name[lang]}`;
  const description = c.lead[lang];
  const url = dossierPath(lang);
  const images = [{ url: `/v2/og/dossier-${lang}.jpg`, width: 1200, height: 630, alt: work("weekly-report")!.figure[lang] }];
  return {
    title,
    description,
    alternates: { canonical: url, languages: { en: dossierPath("en"), es: dossierPath("es"), "x-default": dossierPath("en") } },
    openGraph: { type: "website", url, title, description, locale: lang === "en" ? "en_US" : "es_ES", siteName: profile.name, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

/** Cuántos lleva la selección de entrada: los primeros de content/projects/index.ts. */
const FIRST = 6;

/** Los proyectos en un PDF: se eligen, se ven en hojas A4 y se guardan desde el diálogo de imprimir. */
export default async function DossierPage({ params }: PageProps<"/v2/[lang]/dossier">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = <T,>(x: L<T>) => x[lang];
  const c = v2.dossier;
  const p = profile;
  const home = versionPath("v2", lang);
  const month = new Intl.DateTimeFormat(lang === "es" ? "es-ES" : "en-GB", { month: "long", year: "numeric", timeZone: "Europe/Madrid" }).format(new Date(await today()));
  const date = month[0].toUpperCase() + month.slice(1);
  const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "");

  return (
    <>
      <main id="main" className="vitae">
        <div className="paper" data-cover="">
          <div className="wrap">
            <header id="top" className="fit-head no-print">
              <p className="crumb">
                <Link href={home}>
                  <span aria-hidden="true">← </span>
                  {t(v2.cv.home)}
                </Link>
              </p>
              <h1>{t(c.title)}</h1>
              <p className="lead">{t(c.lead)}</p>
            </header>
            <Dossier
              leaves={works.map((w) => ({ id: w.id, name: t(w.name), web: webOf(workPath(lang, w.id)), node: <WorkLeaf w={w} lang={lang} /> }))}
              last={{ id: "record", name: t(c.record), web: webOf(cvPath(lang)), node: <RecordLeaf lang={lang} /> }}
              presets={[
                { id: "best", label: t(c.ui.best), title: t(p.tagline), lead: "", works: works.slice(0, FIRST).map((w) => w.id) },
                ...roles.map((r) => ({ id: r.id, label: t(r.name), title: t(r.name), lead: t(r.lead), works: [...r.proof.map((x) => x.work.id), ...r.more.map((w) => w.id)] })),
              ]}
              person={{ name: p.name, who: t(v2.hero.who), now: t(v2.hero.now), email: p.email, links: [p.links.linkedin, p.links.github].map((href) => ({ href, text: bare(href) })).concat(webOf(home)) }}
              date={date}
              t={inLang(c.ui, lang)}
            />
          </div>
        </div>
        <Foot lang={lang} still />
      </main>
      <PageIn />
    </>
  );
}
