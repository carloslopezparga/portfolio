import Link from "next/link";
import { problems } from "@/content/problems";
import type { L } from "@/content/types";
import { v2 } from "@/content/v2";
import { figuresPath, labPath, problemsPath } from "@/lib/site";

/** Cómo trabaja, en una pantalla: tres pasos, cada uno encima de su parte de la figura (lo suelto, la red y los lotes iguales). */
export function Method({ lang }: { lang: "en" | "es" }) {
  const t = <T,>(x: L<T>) => x[lang];
  const c = v2.method;
  /** a dónde sigue cada paso */
  const further: Record<(typeof c.steps)[number]["id"], { href: string; label: L }> = {
    detecto: { href: problemsPath(lang), label: problems.short },
    automatizo: { href: labPath(lang), label: v2.lab.name },
    mido: { href: figuresPath(lang), label: v2.figures.short },
  };
  return (
    <section className="trio" id="method" data-stop="metodo" data-nav="method" data-target-id="method">
      <div className="trio-in">
        <h2>{t(c.title)}</h2>
        <ol>
          {c.steps.map((s) => (
            <li key={s.id}>
              <h3>
                <span className="lbl">{t(s.name)}</span> {t(s.lead)}
              </h3>
              <p>{t(s.text)}</p>
              <p className="seen">
                <Link href={further[s.id].href}>{t(further[s.id].label)}</Link>
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
