// Deja una captura en las dos medidas que usa la web: public/v2/capturas/<proyecto>/<nombre>.webp, de 1.600 × 1.000, y <nombre>-800.webp.
// Se recorta a 16:10 desde arriba. Si es muy alta (la de un móvil) o muy ancha, recortada no se entendería: va entera sobre el azul de la página.
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const NAVY = "#080d16";

/** `raiz`: la carpeta del repositorio. Devuelve lo que ha hecho y las medidas de la original. Los datos que una foto lleva dentro (dónde se hizo) no pasan. */
export async function recorta(raiz, proyecto, nombre, imagen) {
  // de pie, como se ve: un móvil guarda la foto tumbada y apunta cuánto hay que girarla
  const { data, info } = await sharp(imagen).rotate().flatten({ background: NAVY }).toBuffer({ resolveWithObject: true });
  const ancha = info.width / info.height;
  const entera = ancha < 1.25 || ancha > 2.2;
  const dir = join(raiz, "public/v2/capturas", proyecto);
  mkdirSync(dir, { recursive: true });
  const hechas = [];
  for (const [w, cola, quality] of [
    [1600, "", 80],
    [800, "-800", 76],
  ]) {
    const archivo = join(dir, `${nombre}${cola}.webp`);
    const { size } = await sharp(data)
      .resize(w, w / 1.6, entera ? { fit: "contain", background: NAVY } : { fit: "cover", position: "top" })
      .webp({ quality, effort: 6, smartSubsample: true })
      .toFile(archivo);
    hechas.push([archivo, size]);
  }
  return { hechas, width: info.width, height: info.height, entera };
}
