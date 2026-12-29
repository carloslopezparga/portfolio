import type { Options } from "./live";

/** Pone en marcha una figura dentro de una caja y devuelve cómo quitarla. El motor se descarga aparte, una sola vez y sin que nada lo espere. */
export function mount(box: HTMLElement, o: Options): () => void {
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
