"use client";

import { useEffect } from "react";
import { useLenis } from "@/components/providers/SmoothScroll";
import { createStore } from "@/lib/ui-bus";

/** Sube uno cada vez que entra una página: el fondo, que no se desmonta, vuelve a leer sus paradas. */
export const pages = createStore(0);
/** El 3D está en directo: las páginas nuevas ya no necesitan su foto. */
export const live = createStore(false);

/** Sube uno cada vez que una página pide abrir el agente, que vive en la cabecera. */
export const asked = createStore(0);

/** Va al final de cada página de la v2. */
export function PageIn() {
  const lenis = useLenis();
  useEffect(() => {
    pages.set((n) => n + 1);
    // la que entre después lo hará con un fundido (v2.css); la primera, no: es lo primero que se lee
    return () => void (document.documentElement.dataset.turn = "");
  }, []);
  useEffect(() => {
    // el desplazamiento suave venía de otra página, con otro largo: que mida esta y se quede donde está
    lenis?.resize();
    lenis?.scrollTo(window.scrollY, { immediate: true, force: true });
  }, [lenis]);
  return null;
}
