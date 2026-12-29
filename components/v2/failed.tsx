"use client";

import { Component, type ReactNode } from "react";
import { versionPath } from "@/lib/site";
import { PageIn } from "./page";

/** Lo que no llega a descargarse: sin cobertura, o porque la web se ha actualizado con la pestaña abierta. */
const T = {
  es: { demo: "Esta demo no se ha cargado", page: "Esta página no se ha cargado", text: "Puede ser la conexión, o que la web se haya actualizado mientras la tenías abierta.", again: "Volver a cargar", home: "Inicio" },
  en: { demo: "This demo did not load", page: "This page did not load", text: "It may be the connection, or the site may have been updated while you had it open.", again: "Load it again", home: "Home" },
};

const again = () => window.location.reload();

/** Una demo que falla lo dice en su sitio y el resto de la página sigue. Sin esto, se iba la página entera. */
export class Safe extends Component<{ lang: "es" | "en"; children: ReactNode }, { broken: boolean }> {
  state = { broken: false };
  static getDerivedStateFromError() {
    return { broken: true };
  }
  render() {
    if (!this.state.broken) return this.props.children;
    const t = T[this.props.lang];
    return (
      <section className="try try-none" role="alert">
        <h2>{t.demo}</h2>
        <p className="try-lead">{t.text}</p>
        <button type="button" className="btn" onClick={again}>
          {t.again}
        </button>
      </section>
    );
  }
}

/** La página entera. No sabe en qué idioma está, así que van los dos y la hoja de estilos enseña el suyo (.lost en v2.css). */
export function Failed() {
  return (
    <main id="main" className="work note lost lost-bare">
      {(["en", "es"] as const).map((lang) => (
        <div key={lang} lang={lang}>
          <section className="open" role="alert">
            <div className="open-in">
              <h1>{T[lang].page}</h1>
              <p className="lead">{T[lang].text}</p>
              <p className="acts">
                <button type="button" className="btn" onClick={again}>
                  {T[lang].again}
                </button>
                <a href={versionPath("v2", lang)} className="btn-2">
                  {T[lang].home}
                </a>
              </p>
            </div>
          </section>
        </div>
      ))}
      <PageIn />
    </main>
  );
}
