import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Foot } from "@/components/v2/Foot";
import { Lab } from "@/components/v2/Lab";
import { PageIn } from "@/components/v2/page";
import { Printed } from "@/components/v2/Printed";
import { profile } from "@/content/profile";
import { figureOf } from "@/content/projects";
import { type L, LOCALES } from "@/content/types";
import { v2 } from "@/content/v2";
import { wear } from "@/lib/figures";
import { hasLocale, inLang } from "@/lib/i18n";
import { labPath, versionPath } from "@/lib/site";
import { demos } from "@/lib/works";

export const generateStaticParams = () => LOCALES.map((lang) => ({ lang }));

export async function generateMetadata({ params }: PageProps<"/v2/[lang]/lab">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const c = v2.lab;
  const title = `${c.title[lang]}. ${profile.name}`;
  const description = c.lead[lang];
  const url = labPath(lang);
  const images = [{ url: `/v2/og/probar-${lang}.jpg`, width: 1200, height: 630, alt: figureOf("quant-vol-stack")[lang] }];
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
  return (
    <>
      <main id="main" className="vitae">
        <Printed path={labPath(lang)} />
        <div className="paper">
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
            <Lab lang={lang} items={demos(lang).map((x) => ({ ...x, colors: wear(x.fig) }))} t={inLang(c.ui, lang)} />
          </div>
        </div>
        <Foot lang={lang} still />
      </main>
      <PageIn />
    </>
  );
}
