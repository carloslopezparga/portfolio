"use client";

import Link from "next/link";
import { setSearch, useSearch } from "@/lib/search";

/** Un problema y el proyecto que lo resuelve, ya en el idioma de la página. */
export interface Pain {
  id: string;
  says: string;
  name: string;
  line: string;
  state: string;
  live: boolean;
  href: string;
  /** la demo del proyecto, si tiene */
  demo?: string;
}
interface Props {
  groups: { id: string; name: string; pains: Pain[] }[];
  email: string;
  /** la página del dossier: con ?fichas= salen solo las de los problemas marcados */
  dossier: string;
  t: Record<"try" | "hint" | "one" | "many" | "write" | "sheets" | "clear" | "subject" | "body", string>;
}

/**
 * Los problemas, para marcar los que suenan. Cada uno marcado es una bola en la barra de abajo, que escribe el correo con ellos o
 * lleva a sus fichas. Lo marcado va en la dirección (?tengo=<id>.<id>): se puede mandar a otra persona, y al volver atrás sigue ahí.
 */
export default function Pains({ groups, email, dossier, t }: Props) {
  const asked = new URLSearchParams(useSearch()).get("tengo") ?? "";
  const all = groups.flatMap((g) => g.pains);
  const have = [...new Set(asked.split("."))].flatMap((id) => all.find((p) => p.id === id) ?? []);
  const mark = (id: string, on: boolean) => {
    const ids = have.map((p) => p.id).filter((x) => x !== id);
    if (on) ids.push(id);
    setSearch(ids.length ? `?tengo=${ids.join(".")}` : "");
  };
  const mail = `mailto:${email}?subject=${encodeURIComponent(t.subject)}&body=${encodeURIComponent(t.body.replace("{x}", have.map((p) => `- ${p.says}`).join("\n")))}`;

  return (
    <div className="pains">
      {groups.map((g) => (
        <section className="row" key={g.id} aria-labelledby={`grupo-${g.id}`}>
          <h2 id={`grupo-${g.id}`}>{g.name}</h2>
          <ul>
            {g.pains.map((p) => (
              <li key={p.id}>
                <label className="pain">
                  <input type="checkbox" checked={have.includes(p)} aria-describedby={`cura-${p.id}`} onChange={(e) => mark(p.id, e.target.checked)} />
                  <i aria-hidden="true" />
                  <span>{p.says}</span>
                </label>
                <div className="cure">
                  <p id={`cura-${p.id}`}>
                    <Link href={p.href} data-figure={p.id}>
                      {p.name}
                    </Link>
                    . {p.line}
                  </p>
                  <p className="cure-at">
                    <span className={p.live ? "st on" : "st"}>{p.state}</span>{" "}
                    {p.demo ? (
                      <Link href={p.demo}>
                        {t.try}
                        <span className="sr-only">: {p.name}</span>
                      </Link>
                    ) : null}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <div className="tally no-print" data-on={have.length ? "" : undefined}>
        <p aria-live="polite">
          {have.length ? (
            <>
              <span className="tally-balls" aria-hidden="true">
                {have.map((p) => (
                  <i key={p.id} />
                ))}
              </span>
              {have.length === 1 ? t.one : t.many.replace("{n}", String(have.length))}
            </>
          ) : (
            t.hint
          )}
        </p>
        {have.length ? (
          <div className="acts">
            <a href={mail} className="btn">
              {t.write}
            </a>
            <Link href={`${dossier}?fichas=${have.map((p) => p.id).join(".")}`} className="btn-txt">
              {t.sheets}
            </Link>
            <button type="button" className="btn-txt" onClick={() => setSearch("")}>
              {t.clear}
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
