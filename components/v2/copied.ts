"use client";

import { useEffect, useRef, useState } from "react";

/** Lo copia. Donde el navegador no deja (el que llevan dentro algunas aplicaciones), a la antigua: seleccionándolo. */
async function put(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {}
  const was = document.activeElement as HTMLElement | null;
  const box = document.createElement("textarea");
  box.value = text;
  box.readOnly = true;
  box.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px";
  // con un cuadro abierto, lo de fuera no se puede seleccionar
  (document.querySelector("dialog[open]") ?? document.body).append(box);
  box.select();
  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    box.remove();
    was?.focus({ preventScroll: true });
  }
}

/** Un botón de copiar: lo que copia, y si acaba de hacerlo, para decirlo un par de segundos. */
export function useCopy() {
  const [ok, setOk] = useState(false);
  const wait = useRef(0);
  useEffect(() => () => window.clearTimeout(wait.current), []);
  const copy = async (text: string) => {
    const done = await put(text);
    if (done) {
      setOk(true);
      window.clearTimeout(wait.current);
      wait.current = window.setTimeout(() => setOk(false), 2200);
    }
    return done;
  };
  return [ok, copy] as const;
}
