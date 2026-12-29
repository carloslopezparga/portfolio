"use client";

import { useEffect } from "react";
import { createStore } from "@/lib/ui-bus";

/** Sube uno cada vez que entra una página: la cabecera, que no se desmonta, vuelve a mirar qué secciones tiene. */
export const pages = createStore(0);

/** Sube uno cada vez que una página pide abrir el agente, que vive en la cabecera. */
export const asked = createStore(0);

/** Va al final de cada página de la v2. */
export function PageIn() {
  useEffect(() => pages.set((n) => n + 1), []);
  return null;
}
