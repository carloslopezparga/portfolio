"use client";

import { notFound } from "next/navigation";

const server = typeof window === "undefined";

// React avisa en la consola de que el servidor dejó este trozo a medias. Es lo que se busca, así que el aviso sobra
if (!server) addEventListener("error", (e) => String(e.error?.digest).startsWith("NEXT_HTTP_ERROR_FALLBACK") && e.preventDefault());

/** Dentro de un <Suspense>: la respuesta sale con un 404, y la página de fuera, entera. En el navegador no hace nada. */
export function Says404() {
  if (server) notFound();
  return null;
}
