import { quotes } from "@/content/quotes";
import type { L } from "@/content/types";
import { v2 } from "@/content/v2";

/** Lo que dicen de Carlos quienes han trabajado con él (contenido/citas.md). Sin ninguna, no sale nada. */
export function Quotes({ lang }: { lang: "en" | "es" }) {
  const t = <T,>(x: L<T>) => x[lang];
  if (!quotes.length) return null;
  return (
    <section className="row" id="quotes">
      <h2>{t(v2.quotes.title)}</h2>
      <div className="quotes">
        {quotes.map((q) => (
          <figure key={q.who}>
            <blockquote>
              <p>{t(q.text)}</p>
            </blockquote>
            <figcaption>
              {q.url ? (
                <a href={q.url} target="_blank" rel="noreferrer">
                  {q.who}
                </a>
              ) : (
                <b>{q.who}</b>
              )}
              . {t(q.role)}
              {q.said === lang ? null : `. ${t(v2.quotes.translated)}`}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
