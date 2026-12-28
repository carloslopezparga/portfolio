import Link from "next/link";
import { interview } from "@/content/questions";
import { roles } from "@/content/roles";
import type { L } from "@/content/types";
import { v2 } from "@/content/v2";
import { dossierPath, fitPath, questionsPath, rolePath } from "@/lib/site";

/** Por dónde empezar según a quién se busque: las páginas por puesto (contenido/puestos) y tres atajos. */
export function Hire({ lang }: { lang: "en" | "es" }) {
  const t = <T,>(x: L<T>) => x[lang];
  return (
    <nav className="hire" aria-labelledby="hire">
      <h2 id="hire">{t(v2.roles.title)}</h2>
      <ul>
        {roles.map((r) => (
          <li key={r.id}>
            <Link href={rolePath(lang, r.slug[lang])}>
              <b>{t(r.name)}</b> <span>{t(r.line)}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p>
        <Link href={fitPath(lang)}>{t(v2.fit.link)}</Link>
        <Link href={questionsPath(lang)}>{t(interview.title)}</Link>
        <Link href={dossierPath(lang)}>{t(v2.dossier.title)}</Link>
      </p>
    </nav>
  );
}
