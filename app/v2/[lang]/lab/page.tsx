import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Foot } from "@/components/v2/Foot";
import { Lab } from "@/components/v2/Lab";
import { PageIn } from "@/components/v2/page";
import { notes } from "@/content/notes";
import { pieces } from "@/content/pieces";
import { profile } from "@/content/profile";
import { work, works } from "@/content/projects";
import type { DemoId } from "@/content/projects/types";
import { type L, LOCALES } from "@/content/types";
import { v2 } from "@/content/v2";
import { hasLocale, inLang } from "@/lib/i18n";
import { labPath, notePath, versionPath, workPath } from "@/lib/site";
import { experience, partPath } from "@/lib/works";

export const generateStaticParams = () => LOCALES.map((lang) => ({ lang }));

export async function generateMetadata({ params }: PageProps<"/v2/[lang]/lab">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const c = v2.lab;
  const title = `${c.title[lang]}. ${profile.name}`;
  const description = c.lead[lang];
  const url = labPath(lang);
  const images = [{ url: `/v2/og/probar-${lang}.jpg`, width: 1200, height: 630, alt: work("quant-vol-stack")!.figure[lang] }];
  return {
    title,
    description,
    alternates: { canonical: url, languages: { en: labPath("en"), es: labPath("es"), "x-default": labPath("en") } },
    openGraph: { type: "website", url, title, description, locale: lang === "en" ? "en_US" : "es_ES", siteName: profile.name, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

/** Todas las piezas interactivas de la web, juntas. Cuáles hay y en qué orden: content/pieces.ts. */
export default async function LabPage({ params }: PageProps<"/v2/[lang]/lab">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = <T,>(x: L<T>) => x[lang];
  const c = v2.lab;
  const items = (Object.keys(pieces) as DemoId[]).map((id) => {
    const w = works.find((x) => x.demo === id);
    if (w) return { id, name: t(pieces[id]), from: t(w.name), href: workPath(lang, w.id), of: "work" as const };
    const e = experience.find((x) => x.demo === id);
    if (e) return { id, name: t(pieces[id]), from: e.company, href: partPath(e.id, lang), of: "job" as const };
    const n = notes.find((x) => x.parts.some((p) => p.demo === id))!;
    return { id, name: t(pieces[id]), from: t(n.title), href: notePath(lang, n.slug[lang]), of: "note" as const };
  });

  return (
    <>
      <main id="main" className="vitae">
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
              <p className="lead">{t(c.lead)}</p>
            </header>
            <Lab lang={lang} items={items} t={inLang(c.ui, lang)} />
          </div>
        </div>
        <Foot lang={lang} still />
      </main>
      <PageIn />
    </>
  );
}
