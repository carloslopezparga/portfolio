import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Card from "@/components/v2/Card";
import { Foot } from "@/components/v2/Foot";
import { PageIn } from "@/components/v2/page";
import { profile } from "@/content/profile";
import { roles } from "@/content/roles";
import { type L, LOCALES } from "@/content/types";
import { v2 } from "@/content/v2";
import { hasLocale, inLang } from "@/lib/i18n";
import { cardPath, cvPath, rolePath, SITE_URL, vcardPath, versionPath } from "@/lib/site";

export const generateStaticParams = () => LOCALES.map((lang) => ({ lang }));

export async function generateMetadata({ params }: PageProps<"/v2/[lang]/card">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const title = `${v2.card.title[lang]}. ${profile.name}`;
  const description = v2.card.lead[lang];
  const url = cardPath(lang);
  const images = [{ url: `/v2/og/portada-${lang}.jpg`, width: 1200, height: 630, alt: v2.meta.ogAlt[lang] }];
  return {
    title,
    description,
    alternates: { canonical: url, languages: { en: cardPath("en"), es: cardPath("es"), "x-default": cardPath("en") } },
    openGraph: { type: "profile", url, title, description, locale: lang === "en" ? "en_US" : "es_ES", siteName: profile.name, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

/** La tarjeta: guardar el contacto, enseñar el código en el móvil o imprimir diez por hoja. */
export default async function CardPage({ params }: PageProps<"/v2/[lang]/card">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = <T,>(x: L<T>) => x[lang];
  const c = v2.card;
  const p = profile;
  const full = (path: string) => new URL(path, SITE_URL).href;
  const home = versionPath("v2", lang);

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
            <Card
              name={p.name}
              line={t(p.tagline)}
              reach={[
                { label: p.email, href: `mailto:${p.email}` },
                { label: p.links.linkedin.replace(/^https?:\/\/(www\.)?/, ""), href: p.links.linkedin },
                { label: p.links.github.replace(/^https?:\/\/(www\.)?/, ""), href: p.links.github },
              ]}
              doors={[
                { id: "home", label: t(c.ui.home), url: full(home) },
                { id: "cv", label: t(c.ui.cv), url: full(cvPath(lang)) },
                ...roles.map((r) => ({ id: r.id, label: t(r.name), url: full(rolePath(lang, r.slug[lang])) })),
              ]}
              vcard={vcardPath(lang)}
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
