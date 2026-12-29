import Link from "next/link";
import { MotionButton } from "@/components/v2/Chrome";
import { minute } from "@/content/minute";
import { problems } from "@/content/problems";
import { profile } from "@/content/profile";
import { interview } from "@/content/questions";
import { v2 } from "@/content/v2";
import { cardPath, cvPath, dossierPath, figuresPath, fitPath, labPath, LAUNCHED, minutePath, problemsPath, questionsPath, versionPath } from "@/lib/site";
import { today } from "@/lib/today";

/** Las páginas que no cuelgan de una sección: en el pie y en el menú del móvil. */
export const extras = (lang: "en" | "es") => [
  { href: cvPath(lang), label: v2.cv.see[lang] },
  { href: minutePath(lang), label: minute.name[lang] },
  { href: questionsPath(lang), label: interview.name[lang] },
  { href: problemsPath(lang), label: problems.name[lang] },
  { href: dossierPath(lang), label: v2.dossier.name[lang] },
  { href: labPath(lang), label: v2.lab.name[lang] },
  { href: cardPath(lang), label: v2.card.title[lang] },
  { href: figuresPath(lang), label: v2.figures.name[lang] },
  { href: fitPath(lang), label: v2.fit.title[lang] },
];

/**
 * El pie de todas las páginas de la v2. `still`: sin nada que se mueva, no hay nada que parar. `below`: va debajo de la sección de
 * contacto. En las demás páginas, el pie empieza por el enlace que lleva a ella: que ninguna acabe sin forma de escribir.
 */
export async function Foot({ lang, say, still, below }: { lang: "en" | "es"; say?: string; still?: boolean; below?: boolean }) {
  const year = new Date(await today()).getUTCFullYear();
  return (
    <footer data-foot="">
      <p>
        © {year} {profile.name}. {say}
      </p>
      <nav aria-label={v2.nav.more[lang]}>
        {below ? null : <Link href={`${versionPath("v2", lang)}#contact`}>{v2.stops.contact[lang]}</Link>}
        {extras(lang).map((x) => (
          <Link key={x.href} href={x.href}>
            {x.label}
          </Link>
        ))}
      </nav>
      <p>
        {still ? null : <MotionButton pause={v2.nav.pause[lang]} resume={v2.nav.resume[lang]} />}
        {LAUNCHED ? null : <a href={versionPath("v1", lang)}>{v2.nav.other[lang]}</a>}
      </p>
    </footer>
  );
}
