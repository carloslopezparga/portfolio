import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Contact } from "@/components/v2/Contact";
import { lost } from "@/components/v2/lost";
import { PageIn } from "@/components/v2/page";
import { Poster } from "@/components/v2/Poster";
import { PrintButton } from "@/components/v2/PrintButton";
import { notes } from "@/content/notes";
import { profile } from "@/content/profile";
import { STATES, work } from "@/content/projects";
import { type Proof, roleBySlug, roles } from "@/content/roles";
import { type L, LOCALES } from "@/content/types";
import { v2 } from "@/content/v2";
import { hasLocale } from "@/lib/i18n";
import { formatMetric } from "@/lib/metrics";
import { CV_URL, dossierPath, fitPath, notePath, rolePath, SITE_URL, versionPath, workPath } from "@/lib/site";
import { others, partPath, stackLabel } from "@/lib/works";

export function generateStaticParams() {
  return LOCALES.flatMap((lang) => roles.map((r) => ({ lang, role: r.slug[lang] })));
}

export async function generateMetadata({ params }: PageProps<"/v2/[lang]/roles/[role]">): Promise<Metadata> {
  const { lang, role } = await params;
  const r = hasLocale(lang) ? roleBySlug(lang, role) : undefined;
  if (!r || !hasLocale(lang)) return lost(lang);
  const title = `${r.name[lang]}. ${profile.name}`;
  const description = r.lead[lang];
  const url = rolePath(lang, r.slug[lang]);
  const images = [{ url: `/v2/og/puesto-${r.id}-${lang}.jpg`, width: 1200, height: 630, alt: r.figure[lang] }];
  return {
    title,
    description,
    alternates: { canonical: url, languages: { en: rolePath("en", r.slug.en), es: rolePath("es", r.slug.es), "x-default": rolePath("en", r.slug.en) } },
    openGraph: { type: "website", url, title, description, locale: lang === "en" ? "en_US" : "es_ES", siteName: profile.name, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

/** La página de un tipo de puesto: lo que Carlos enseñaría a quien contrata para eso. Todo sale de contenido/puestos y de las fichas. */
export default async function RolePage({ params }: PageProps<"/v2/[lang]/roles/[role]">) {
  const { lang, role } = await params;
  const r = hasLocale(lang) ? roleBySlug(lang, role) : undefined;
  if (!r || !hasLocale(lang)) notFound();
  const t = <T,>(x: L<T>) => x[lang];
  const c = v2.roles;
  const home = versionPath("v2", lang);
  const subject = t(c.subject).replace("{x}", t(r.name));
  const to = (at: string) => (work(at) ? workPath(lang, at) : partPath(at, lang));
  const picture = ({ work: w, shot }: Proof) => {
    const src = shot ? `/v2/capturas/${w.id}/${shot}` : `/v2/portadas/${w.id}`;
    const small = shot ? `${src}-800.webp 800w` : `${src}-640.webp 640w`;
    return { src: `${src}.webp`, srcSet: `${small}, ${src}.webp ${shot ? 1600 : 1280}w` };
  };

  return (
    <>
      <Poster id={r.stop} />
      <main id="main" className="work">
        {/* solo en papel: de quién es la hoja y dónde está */}
        <p className="only-print">
          <b>{profile.name}</b> {profile.email}. {new URL(rolePath(lang, r.slug[lang]), SITE_URL).href.replace(/^https?:\/\//, "")}
        </p>
        <section className="open" id="top" data-stop={r.stop}>
          <div className="open-in">
            <p className="crumb">
              <Link href={home}>
                <span aria-hidden="true">← </span>
                {profile.name}
              </Link>
            </p>
            <h1>{t(r.name)}</h1>
            <p className="lead">{t(r.lead)}</p>
            <p>
              {t(c.jobs)} {t(r.jobs)}. {t(v2.hero.who)}
            </p>
            <p className="acts">
              <a href={`mailto:${profile.email}?subject=${encodeURIComponent(subject)}`} className="btn">
                {t(c.write)}
              </a>
              <a href={CV_URL} download className="btn-2">
                {t(v2.nav.cv)}
              </a>
              <PrintButton className="btn-2">{t(c.print)}</PrintButton>
            </p>
          </div>
          <p className="fig-cap">
            <b>{t(v2.work.figure)}</b> {t(r.figure)}
          </p>
        </section>

        <article className="paper" data-cover="">
          <div className="wrap">
            <section className="proofs">
              <h2>{t(c.proof)}</h2>
              <ol>
                {r.proof.map((x) => {
                  const w = x.work;
                  const m = x.figure === undefined ? null : w.figures![x.figure];
                  return (
                    <li key={w.id}>
                      <Link href={workPath(lang, w.id)} data-figure={w.id}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img {...picture(x)} sizes="(min-width: 761px) 42vw, 94vw" alt="" width={1600} height={1000} loading="lazy" decoding="async" />
                        <span className="proof-text">
                          {m ? (
                            <span className="proof-n">
                              <b>{formatMetric(m, lang)}</b> {t(m.label)}
                            </span>
                          ) : (
                            <span className="proof-n">
                              <b>{t(STATES[w.state])}</b>
                            </span>
                          )}{" "}
                          <span className="proof-name">{t(w.name)}</span> <span>{t(x.text)}</span>{" "}
                          <span className="proof-where">{t(w.where)}</span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </section>

            <section className="row">
              <h2>{t(c.back)}</h2>
              <ul className="backs">
                {r.back.map((b) => (
                  <li key={b.text.en}>{b.at ? <Link href={to(b.at)}>{t(b.text)}</Link> : t(b.text)}</li>
                ))}
              </ul>
            </section>

            <section className="row">
              <h2>{t(c.stack)}</h2>
              <div>
              <ul className="mats">
                {r.stack.map((s) => {
                  const href = others(s, lang);
                  return <li key={typeof s === "string" ? s : s.label}>{href ? <Link href={href}>{stackLabel(s, lang)}</Link> : stackLabel(s, lang)}</li>;
                })}
              </ul>
              <p className="under no-print">
                <Link href={fitPath(lang)}>{t(v2.fit.link)}</Link>
              </p>
              </div>
            </section>

            {r.read ? (
              <section className="row no-print">
                <h2>{t(c.read)}</h2>
                <ul className="index">
                  {notes
                    .filter((n) => r.read!.includes(n.id))
                    .map((n) => (
                      <li key={n.id}>
                        <Link href={notePath(lang, n.slug[lang])} data-figure={n.figure ?? n.work}>
                          <b>{t(n.title)}</b> <span>{t(n.line)}</span>
                        </Link>
                      </li>
                    ))}
                </ul>
              </section>
            ) : null}

            <section className="row">
              <div>
                <h2>{t(c.more)}</h2>
                <p className="under no-print">
                  <Link href={`${dossierPath(lang)}?puesto=${r.id}`}>{t(v2.dossier.link)}</Link>
                </p>
              </div>
              <ul className="index">
                {r.more.map((w) => (
                  <li key={w.id}>
                    <Link href={workPath(lang, w.id)} data-figure={w.id}>
                      <b>{t(w.name)}</b> <span>{t(w.line)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>

            <section className="row no-print">
              <h2>{t(c.other)}</h2>
              <ul className="index">
                {roles
                  .filter((x) => x !== r)
                  .map((x) => (
                    <li key={x.id}>
                      <Link href={rolePath(lang, x.slug[lang])}>
                        <b>{t(x.name)}</b> <span>{t(x.line)}</span>
                      </Link>
                    </li>
                  ))}
              </ul>
            </section>
          </div>
        </article>

        <Contact lang={lang} subject={subject} />
      </main>
      <PageIn />
    </>
  );
}
