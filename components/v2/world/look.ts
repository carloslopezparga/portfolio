/**
 * Ambiente de la portada. Las tres opciones que hay en docs/v2/muestras son estos tres pares de valores:
 *   A · noche     { hour: 0, sign: "#ff6a00" }      (la que está puesta)
 *   B · amanecer  { hour: 0.86, sign: "#ff5a10" }
 *   C · cian      { hour: 0, sign: "#18c4dc" }
 * Al cambiarlos, vuelve a sacar las fotos de respaldo: node scripts/v2/render.mjs fotos planta && node scripts/v2/render.mjs og
 */
export const LOOK: { hour: number; sign: string } = { hour: 0, sign: "#ff6a00" };
