/**
 * Reparte n piezas en filas de 2, 3 o 4, alternando para que la galería no parezca una cuadrícula: 19 → 2, 3, 4, 3, 4, 3.
 * Devuelve cuántas columnas de 12 ocupa cada pieza. Así la galería queda entera con cualquier número de proyectos y con
 * cualquier filtro.
 */
export function spans(n: number): number[] {
  const fit = (left: number, last: number): number[] | null => {
    if (!left) return [];
    const order = !last ? [2, 3, 4] : last === 3 ? [4, 3, 2] : [3, 4, 2];
    for (const k of order) {
      const rest = k <= left ? fit(left - k, k) : null;
      if (rest) return [k, ...rest];
    }
    return null;
  };
  return (n === 1 ? [2] : (fit(n, 0) ?? [])).flatMap((k) => Array<number>(Math.min(k, n)).fill(12 / k));
}
