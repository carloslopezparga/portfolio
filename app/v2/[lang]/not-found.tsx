import Link from "next/link";
import { lang as langOf } from "next/root-params";
import { Foot } from "@/components/v2/Foot";
import { lost } from "@/components/v2/lost";
import { PageIn } from "@/components/v2/page";
import { Poster } from "@/components/v2/Poster";
import { works } from "@/content/projects";
import { v2 } from "@/content/v2";
import { hasLocale } from "@/lib/i18n";
import { cvPath, versionPath, worksPath } from "@/lib/site";
import { chapterAt } from "@/lib/works";

/** Lo suelto, y una luz que lo va leyendo: la misma figura que abre los proyectos por problema. */
const STOP = "detecto";

export async function generateMetadata() {
  return lost(await langOf());
}

/** Una dirección que no existe, o una ficha, una nota o un puesto que no se encuentra. */
export default async function NotFound() {
  const at = await langOf();
  const lang = hasLocale(at) ? at : "en";
  const c = v2.notFound;
  const home = versionPath("v2", lang);
  return (
    <>
      <Poster id={STOP} />
      <main id="main" className="work note lost">
        <div>
          <section className="open" data-stop={STOP}>
            <div className="open-in">
              <h1>{c.title[lang]}</h1>
              <p className="lead">{c.text[lang]}</p>
              <nav className="made" aria-label={c.next[lang]}>
                <ul>
                  {[
                    [home, v2.cv.home[lang]],
                    [worksPath(lang), v2.projects.see[lang].replace("{n}", String(works.length))],
                    [chapterAt("prophero", lang)!, v2.profile.moreWork[lang]],
                    [cvPath(lang), v2.cv.see[lang]],
                    [`${home}#contact`, v2.stops.contact[lang]],
                  ].map(([href, label]) => (
                    <li key={href}>
                      <Link href={href}>{label}</Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </section>
          <Foot lang={lang} />
        </div>
      </main>
      <PageIn />
    </>
  );
}
