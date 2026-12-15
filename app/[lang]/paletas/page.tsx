import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PaletteLab } from "@/components/paletas/PaletteLab";
import { Samples } from "@/components/paletas/Samples";
import { PAGE_CSS } from "@/components/paletas/styles";
import { Footer } from "@/components/site/Footer";
import { PALETTES, RECOMMENDED, sitePalette } from "@/lib/paletas";
import { today } from "@/lib/today";

/**
 * /paletas: six palettes on the same sample content, to choose one. Internal: linked from nowhere,
 * noindex even after launch (also the X-Robots-Tag in next.config.ts), Spanish only. It changes
 * nothing on the site; lib/paletas.ts says how to apply the one chosen.
 */
export const metadata: Metadata = {
  title: "Paletas · muestras internas",
  description: "Seis paletas para elegir, sobre el mismo contenido de muestra. Página interna.",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  alternates: { canonical: "/paletas" },
  openGraph: null,
};

const bases = Object.fromEntries(PALETTES.map((p) => [p.id, p.base]));
const letters = Object.fromEntries(PALETTES.map((p) => [p.letter.toLowerCase(), p.id]));
/** Before the first paint: the palette (id or letter) and theme from the URL, else the recommended one in its main theme. */
const prePaint = `(function(){try{var d=document.documentElement,q=new URLSearchParams(location.search),B=${JSON.stringify(bases)},L=${JSON.stringify(letters)},h=function(o,k){return Object.prototype.hasOwnProperty.call(o,k)},v=(q.get('paleta')||'').trim().toLowerCase(),id=h(B,v)?v:h(L,v)?L[v]:'${RECOMMENDED}',m=(q.get('modo')||'').trim().toLowerCase();d.dataset.paleta=id;d.dataset.theme=m==='claro'||m==='light'?'light':m==='oscuro'||m==='dark'?'dark':B[id]}catch(e){}})();`;

export default async function Paletas({ params }: PageProps<"/[lang]/paletas">) {
  const { lang } = await params;
  if (lang !== "es") notFound();
  const year = new Date(await today()).getUTCFullYear();
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: prePaint }} />
      <style dangerouslySetInnerHTML={{ __html: PAGE_CSS }} />
      <main id="main">
        <header className="pl-sec !pb-8">
          <div className="wrap">
            <p className="eyebrow">paletas · página interna</p>
            <h1 className="mt-4 max-w-[18ch] text-[clamp(2.5rem,6vw,4.25rem)] leading-[1] tracking-[-0.03em] text-fg">Seis paletas para elegir</h1>
            <p className="mt-5 max-w-[66ch] text-[17px] leading-relaxed text-fg">
              Cada una pinta la misma muestra: el hero, una tarjeta de proyecto con su gráfico, un fragmento de la red de habilidades, botones, enlaces, chips, estados, un bloque de código, la banda de contacto y el pie. Son los componentes y los tokens de la web; solo cambian los colores.
            </p>
            <p className="mt-3 max-w-[66ch] text-[15px] leading-relaxed text-muted">
              {sitePalette ? (
                <>
                  La web usa la {sitePalette.letter} · {sitePalette.name} (<code className="pl-kbd">SITE_PALETTE</code> en <code className="pl-kbd">lib/paletas.ts</code>; con <code className="pl-kbd">null</code> vuelve a la de antes).
                </>
              ) : (
                "La web no cambia: sigue con su paleta de hoy."
              )}{" "}
              Esta página no está enlazada ni se indexa, y los datos de la muestra son ilustrativos. Para compartir una, basta el enlace: <code className="pl-kbd">/paletas?paleta=teal</code> (o su letra, <code className="pl-kbd">?paleta=c</code>), con <code className="pl-kbd">&amp;modo=claro</code> u <code className="pl-kbd">&amp;modo=oscuro</code> para ver el otro tema.
            </p>
            <noscript>
              <p className="mt-3 max-w-[66ch] text-[15px] text-muted">Sin JavaScript la página se ve con la paleta de hoy; el selector necesita JavaScript.</p>
            </noscript>
          </div>
        </header>
        <PaletteLab>
          <Samples />
        </PaletteLab>
      </main>
      <Footer lang="es" year={year} />
    </>
  );
}
