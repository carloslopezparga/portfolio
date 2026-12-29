import { v2 } from "@/content/v2";
import { colorsOf, countOf } from "@/lib/figures";
import { Figure } from "./threads/Figure";
import { picture } from "./threads/images";
import { onScreen } from "./threads/project";
import { shotOf, stationOf } from "./threads/stations";

/** Una figura, con sus colores, su imagen y sus rótulos. `ratio` es el de su caja: con él se coloca el rótulo antes de que haya nada en marcha. */
export function Fig({ id, lang, ratio = 4 / 3, ...rest }: { id: string; lang: "en" | "es"; ratio?: number; className?: string; wide?: boolean; first?: boolean; sizes?: string }) {
  const st = stationOf(id);
  const marks = st.marks?.map(([m, p]) => {
    const [x, y] = onScreen(p, shotOf(st, ratio), ratio);
    return { id: m, label: v2.marks[m][lang], x: +(x * 100).toFixed(2), y: +(y * 100).toFixed(2) };
  });
  return <Figure id={id} n={countOf(id)} colors={colorsOf(id)} img={picture(id)} marks={marks} {...rest} />;
}

/** La figura que abre una página, al lado del título, y qué representa. */
export function OpenFig({ id, lang, say }: { id: string; lang: "en" | "es"; say?: string }) {
  return (
    <figure className="open-fig">
      <Fig id={id} lang={lang} sizes="(min-width: 761px) 56vw, 100vw" wide first />
      {say ? (
        <figcaption className="fig-cap">
          <b>{v2.work.figure[lang]}</b> {say}
        </figcaption>
      ) : null}
    </figure>
  );
}
