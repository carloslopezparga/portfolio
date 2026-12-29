import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AskButton } from "@/components/v2/Chrome";
import { Contact } from "@/components/v2/Contact";
import { PageIn } from "@/components/v2/page";
import { Poster } from "@/components/v2/Poster";
import { note } from "@/content/notes";
import { profile } from "@/content/profile";
import { figureOf, work } from "@/content/projects";
import { interview, type Question, questions } from "@/content/questions";
import { type L, LOCALES } from "@/content/types";
import { v2 } from "@/content/v2";
import { hasLocale } from "@/lib/i18n";
import { cvPath, figuresPath, fitPath, labPath, notePath, questionsPath, SITE_URL, versionPath, workPath } from "@/lib/site";
import { partPath } from "@/lib/works";

export const generateStaticParams = () => LOCALES.map((lang) => ({ lang }));

/** La figura que la abre: una lupa sobre una tabla larga. */
const FIGURE = "leadership-brief";
const count = (x: string) => x.replace("{n}", String(questions.length));

export async function generateMetadata({ params }: PageProps<"/v2/[lang]/questions">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const title = `${interview.title[lang]}. ${profile.name}`;
  const description = count(interview.line[lang]);
  const url = questionsPath(lang);
  const images = [{ url: `/v2/og/preguntas-${lang}.jpg`, width: 1200, height: 630, alt: figureOf(FIGURE)[lang] }];
  return {
    title,
    description,
    alternates: { canonical: url, languages: { en: questionsPath("en"), es: questionsPath("es"), "x-default": questionsPath("en") } },
    openGraph: { type: "website", url, title, description, locale: lang === "en" ? "en_US" : "es_ES", siteName: profile.name, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

/** A dónde lleva cada prueba, y cómo se llama. */
function place(s: Question["see"][number], lang: "en" | "es"): { href: string; label: string; figure?: string } {
  if ("work" in s) return { href: workPath(lang, s.work), label: work(s.work)!.name[lang], figure: s.work };
  if ("note" in s) return { href: notePath(lang, note(s.note)!.slug[lang]), label: note(s.note)!.title[lang] };
  if ("home" in s) return { href: partPath(s.home, lang), label: s.label[lang] };
  const pages = { figures: [figuresPath, v2.figures.name], fit: [fitPath, v2.fit.title], lab: [labPath, v2.lab.name], cv: [cvPath, v2.cv.see] } as const;
  const [path, label] = pages[s.page];
  return { href: path(lang), label: label[lang] };
}

/** Las preguntas de una entrevista, contestadas. Están en contenido/preguntas.md. */
export default async function QuestionsPage({ params }: PageProps<"/v2/[lang]/questions">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = <T,>(x: L<T>) => x[lang];
  const c = interview;
  const faq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    url: SITE_URL + questionsPath(lang),
    inLanguage: lang,
    mainEntity: questions.map((x) => ({ "@type": "Question", name: t(x.q), acceptedAnswer: { "@type": "Answer", text: x.a.map(t).join(" ") } })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faq).replace(/</g, "\\u003c") }} />
      <Poster id={FIGURE} />
      <main id="main" className="work note faq">
        <p className="only-print">
          <b>{profile.name}</b> {profile.email} {(SITE_URL + questionsPath(lang)).replace(/^https?:\/\//, "")}
        </p>
        <section className="open" id="top" data-stop={FIGURE}>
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
        </section>

        <article className="paper" data-cover="">
          <div className="wrap">
            <nav className="row no-print" aria-labelledby="en-una-linea">
              <h2 id="en-una-linea">{t(c.index)}</h2>
              <ul className="index">
                {questions.map((x) => (
                  <li key={x.id}>
                    <a href={`#${x.id}`}>
                      <b>{t(x.q)}</b> <span>{t(x.short)}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            {questions.map((x) => (
              <section className="row" key={x.id} id={x.id}>
                <h2>{t(x.q)}</h2>
                <div className="say">
                  {x.a.map((p) => (
                    <p key={p.en}>{t(p)}</p>
                  ))}
                  <p className="part">
                    {t(c.see)}{" "}
                    {x.see.map((s, i) => {
                      const { href, label, figure } = place(s, lang);
                      return (
                        <span key={href}>
                          {i ? ", " : null}
                          <Link href={href} data-figure={figure}>
                            {label}
                          </Link>
                        </span>
                      );
                    })}
                  </p>
                </div>
              </section>
            ))}
            <section className="row asks">
              <h2>{t(c.more)}</h2>
              <div className="say">
                <p>{t(c.moreText)}</p>
                <p className="acts">
                  <AskButton className="btn-ink">{t(v2.nav.agent)}</AskButton>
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
