/**
 * El color de la v2. La interfaz va en blanco y negro; el color lo pone cada etapa, con una pareja que llevan su figura y las de
 * los proyectos que salieron de ella. Así se sabe dónde se hizo algo antes de leerlo. Cambiar una pareja es cambiar su línea y
 * volver a hacer las imágenes (docs/v2/README.md, «El color»).
 */
export type Pair = readonly [string, string];
export const PAIRS = {
  prophero: ["#ff6a55", "#5b7cff"],
  lalala: ["#25d8ff", "#ff4fa3"],
  induforum: ["#ffc48a", "#2fd47a"],
  classy: ["#9a6bff", "#e4f56a"],
  upm: ["#ffd98a", "#ff8a3d"],
  own: ["#4db4ff", "#eaf6ff"],
} as const satisfies Record<string, Pair>;
/** El negro de la página: las figuras se dibujan sobre él. El mismo que --navy en app/v2/v2.css. Es uno que una imagen WebP repite igual, y así no se ve dónde acaba. */
export const BLACK = "#07090a";
