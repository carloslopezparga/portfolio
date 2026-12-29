import type { ReactNode } from "react";
import { profile } from "@/content/profile";
import { STATES, type Work } from "@/content/projects";
import { has, type L, type Locale } from "@/content/types";
import { v2 } from "@/content/v2";
import { formatMonth, formatRange } from "@/lib/i18n";
import { formatMetric } from "@/lib/metrics";
import { SITE_URL, workPath } from "@/lib/site";
import { dates, experience, facts, stackLabel } from "@/lib/works";

/**
 * Las hojas del dossier, en A4. Se ven a escala en la pantalla y salen iguales en el PDF: todo se mide en milímetros de papel
 * («--u», en app/v2/v2.css). No dicen nada que no esté en la ficha del proyecto o en el perfil.
 */
const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
/** Las imágenes, en JPEG (scripts/v2/render.mjs papel): el navegador las mete tal cual en el PDF; las WebP las descomprime, y pesa diez veces más. */
const PAPER = "/v2/papel";
const Part = ({ title, children }: { title: string; children: ReactNode }) => (
  <section>
    <h4>{title}</h4>
    {children}
  </section>
);

/** Un proyecto en una hoja. */
export function WorkLeaf({ w, lang }: { w: Work; lang: Locale }) {
  const t = <T,>(x: L<T>) => x[lang];
  const c = v2.work;
  const when = dates(w, lang);
  const shot = w.shots?.[0];
  return (
    <>
      <div className="a4-top" data-shot={shot ? "" : undefined}>
        {shot ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`${PAPER}/${w.id}-captura.jpg`} alt={t(shot.name)} width={1280} height={800} fetchPriority="low" decoding="async" />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`${PAPER}/${w.id}.jpg`} alt="" width={960} height={600} fetchPriority="low" decoding="async" />
        )}
        <div>
          <h3>
            <a href={workPath(lang, w.id)}>{t(w.name)}</a>
          </h3>
          <p>{t(w.line)}</p>
          <dl>
            <div>
              <dt>{t(c.where)}</dt>
              <dd>{t(w.where)}</dd>
            </div>
            <div>
              <dt>{t(c.state)}</dt>
              <dd>{t(STATES[w.state])}</dd>
            </div>
            {when ? (
              <div>
                <dt>{t(c.when)}</dt>
                <dd>{when}</dd>
              </div>
            ) : null}
          </dl>
        </div>
      </div>
      <dl className="a4-turn">
        <div>
          <dt>{t(w.ask?.[0] ?? c.before)}</dt>
          <dd>{t(w.before)}</dd>
        </div>
        <div>
          <dt>{t(w.ask?.[1] ?? c.now)}</dt>
          <dd>{t(w.now)}</dd>
        </div>
      </dl>
      <div className="a4-two">
        <div>
          <Part title={t(c.problem)}>
            <p>{t(w.problem)}</p>
          </Part>
          <Part title={t(c.built)}>
            {w.built.map((b) => (
              <p key={b.en}>{t(b)}</p>
            ))}
            {w.role ? (
              <p>
                <b>{t(c.role)}.</b> {t(w.role)}
              </p>
            ) : null}
          </Part>
        </div>
        <div>
          <Part title={t(c.choices)}>
            <dl>
              {w.choices.map((x) => (
                <div key={x.name.en}>
                  <dt>{t(x.name)}</dt>
                  <dd>{t(x.text)}</dd>
                </div>
              ))}
            </dl>
          </Part>
        </div>
      </div>
      <section className="a4-steps">
        <h4>{t(c.steps)}</h4>
        <ol data-n={w.steps.length}>
          {w.steps.map((x) => (
            <li key={x.name.en}>
              <b>{t(x.name)}</b> {t(x.text)}
            </li>
          ))}
        </ol>
      </section>
      {w.figures ? (
        <section className="a4-figs">
          <h4>{t(c.figures)}</h4>
          <dl>
            {w.figures.map((m) => (
              <div key={m.label.en}>
                <dt>{t(m.label)}</dt>
                <dd>{formatMetric(m, lang)}</dd>
              </div>
            ))}
          </dl>
          {w.source ? <p>{t(w.source)}</p> : null}
        </section>
      ) : null}
      <div className="a4-two a4-end">
        {w.limits || w.next ? (
          <Part title={t(w.limits ? c.limits : c.next)}>
            <p>
              {w.limits ? t(w.limits) : null}
              {w.next ? (
                <>
                  {w.limits ? <b> {t(c.next)}. </b> : null}
                  {t(w.next)}
                </>
              ) : null}
            </p>
          </Part>
        ) : null}
        <Part title={t(w.plan ? c.plan : c.stack)}>
          <p>{w.stack.map((s) => stackLabel(s, lang)).join(", ")}</p>
          {w.links?.map((l) => {
            const url = typeof l.url === "string" ? l.url : t(l.url);
            return (
              <p key={l.kind}>
                <a href={url} target="_blank" rel="noreferrer">
                  {bare(url)}
                </a>
              </p>
            );
          })}
        </Part>
      </div>
    </>
  );
}

/** La última hoja: dónde ha trabajado, qué estudia y cómo escribirle. */
export function RecordLeaf({ lang }: { lang: Locale }) {
  const t = <T,>(x: L<T>) => x[lang];
  const p = profile;
  const upm = p.education.find((e) => e.id === "upm")!;
  const school = p.education.find((e) => e.id === "retamar")!;
  return (
    <>
      <h3 className="a4-title">{t(v2.dossier.record)}</h3>
      <dl className="a4-facts">
        {Object.values(facts(lang)).map((f) => (
          <div key={f.text}>
            <dt>{f.text}</dt>
            <dd>{f.n}</dd>
          </div>
        ))}
      </dl>
      <div className="a4-two a4-record">
        <div>
          <Part title={t(v2.experience.title)}>
            <dl>
              {experience.map((e) => (
                <div key={e.id}>
                  <dt>
                    {e.company} <small>{formatRange(e.start, e.end, lang)}</small>
                  </dt>
                  <dd>
                    <b>{t(e.role)}.</b> {has(e.summary) ? t(e.summary) : null}
                  </dd>
                </div>
              ))}
            </dl>
          </Part>
        </div>
        <div>
          <Part title={t(v2.education.title)}>
            <dl>
              <div>
                <dt>
                  {upm.short} <small>{formatRange(upm.start, upm.end, lang)}</small>
                </dt>
                <dd>
                  {t(upm.degree)}. {t(v2.education.honours)} {t(v2.education.exchange)}
                </dd>
              </div>
              {p.courses.map((x) => (
                <div key={x.id}>
                  <dt>
                    {x.provider} {x.name} <small>{x.date ? formatMonth(x.date, lang) : null}</small>
                  </dt>
                  <dd lang="en">{t(x.detail)}.</dd>
                </div>
              ))}
              <div>
                <dt>
                  {t(school.institution)} <small>{formatMonth(school.end!, lang)}</small>
                </dt>
                <dd>{t(school.degree)}.</dd>
              </div>
            </dl>
          </Part>
          <Part title={t(v2.dossier.tools)}>
            <p>{p.stack.filter((s) => s.domain !== "ops").map((s) => t(s.label)).join(", ")}.</p>
          </Part>
          <Part title={t(v2.skills.languages)}>
            <p>{p.languages.map((x) => `${t(x.name)}: ${t(x.level)}`).join(". ")}.</p>
          </Part>
          <Part title={t(v2.volunteering.title)}>
            <p>{p.volunteering.map((x) => t(x.title)).join(", ")}.</p>
          </Part>
        </div>
      </div>
      <div className="a4-call">
        <h4>{t(v2.contact.title)}</h4>
        <p>{t(v2.contact.text)}</p>
        <p>
          <a href={`mailto:${p.email}`}>{p.email}</a>
        </p>
      </div>
    </>
  );
}

/** Al pie de cada hoja, dónde está lo mismo en la web. */
export const webOf = (path: string) => ({ href: path, text: bare(new URL(path, SITE_URL).href) });
