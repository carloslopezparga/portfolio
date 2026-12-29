import type { Options } from "./live";
import { graphics, KEY } from "./gpu";

/** ?3d fuerza las figuras en marcha en cualquier equipo y ?foto las deja en imágenes: para revisarlo. Vale para toda la visita. */
export const FORCED = typeof window !== "undefined" && /[?&]3d\b/.test(window.location.search);

/** Desde aquí y hasta que se cierre la pestaña, imágenes. El CSS las enseña solo (html[data-figs="still"]). */
export function stay() {
  document.documentElement.dataset.figs = "still";
  try {
    sessionStorage.setItem(KEY, "1");
  } catch {}
}

/** Lo que se sabe del equipo lo ha dejado escrito en <html> el script de la cabecera; si aún no ha dado tiempo, se pregunta aquí. */
export function allowed(): boolean {
  const { dataset: d } = document.documentElement;
  if (d.figs === "still" || d.motion === "reduce") return false;
  return FORCED || (d.gpu ??= graphics() ? "yes" : "no") === "yes";
}

/** Pone en marcha una figura dentro de una caja y devuelve cómo quitarla. El motor se descarga aparte, una sola vez y sin que nada lo espere. */
export function mount(box: HTMLElement, o: Options): () => void {
  if (!allowed()) return () => {};
  let gone = false;
  let off = () => {};
  import("./live").then(
    (m) => void (gone || (off = m.live(box, o))),
    () => gone || o.onStill(), // sin red: su imagen
  );
  return () => {
    gone = true;
    off();
  };
}
