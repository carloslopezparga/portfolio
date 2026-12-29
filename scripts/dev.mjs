// npm run dev: la web en marcha, y los textos de contenido/ al día cada vez que se guarda uno.
import { spawn } from "node:child_process";
import { watch } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { compilar, cuenta } from "./contenido/index.mjs";

const raiz = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const leer = () => {
  try {
    const { avisos, cambios } = compilar();
    cuenta(avisos);
    if (avisos.fallos.length) console.error("La web sigue con los textos de antes.");
    else if (cambios) console.log("Textos al día.");
  } catch (err) {
    console.error(err.message);
  }
};
leer();
let luego;
watch(path.join(raiz, "contenido"), { recursive: true }, () => {
  clearTimeout(luego);
  luego = setTimeout(leer, 150);
});
spawn(process.execPath, [path.join(raiz, "node_modules/next/dist/bin/next"), "dev", ...process.argv.slice(2)], { stdio: "inherit", cwd: raiz }).on("close", (code) => process.exit(code ?? 0));
