"use client";

import { useSyncExternalStore } from "react";
import { createStore } from "./ui-bus";

/**
 * Lo que se elige en una página (los proyectos del dossier, una pieza) vive en su dirección: así el enlace lo lleva y al volver
 * atrás sigue igual. La página es la misma para todos, así que se lee en el navegador; en el servidor, nada elegido.
 */
const turn = createStore(0);
export const useSearch = () => useSyncExternalStore(turn.subscribe, () => window.location.search, () => "");
/** `search`: con su «?», o vacío para quitarlo. No añade un paso al historial. */
export function setSearch(search: string) {
  window.history.replaceState(null, "", window.location.pathname + search);
  turn.set((n) => n + 1);
}
