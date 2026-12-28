/**
 * Lo que se ve de la página. Al cambiar de página, Next deja la anterior montada pero oculta, para que «atrás» la encuentre
 * como estaba: sin este filtro se mezclarían las paradas y las anclas de las dos.
 */
export const inPage = (q: string) => Array.from(document.querySelectorAll<HTMLElement>(q)).filter((e) => e.getClientRects().length > 0);
export const byId = (id: string) => inPage(`#${CSS.escape(id)}`)[0] ?? null;
