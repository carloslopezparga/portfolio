"use client";

import { useState, useSyncExternalStore } from "react";
import { live } from "./page";

export const poster = (id: string, portrait: boolean) => `/v2/figuras/${id}-${portrait ? "v" : "h"}.webp`;

/** La foto de la primera figura de la página: va en el HTML y es lo primero que se ve, detrás del 3D. */
export function Poster({ id, small }: { id: string; small?: boolean }) {
  // al llegar desde otra página con el 3D ya en marcha no hace falta descargarla; si después el 3D se retira, sí
  const on = useSyncExternalStore(live.subscribe, live.get, () => false);
  const [skip] = useState(on);
  if (skip && on) return null;
  const src = poster(id, false);
  return (
    <picture className="poster" aria-hidden="true">
      <source media="(max-aspect-ratio: 95/100)" srcSet={poster(id, true)} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} srcSet={small ? `${src.replace(".webp", "-1280.webp")} 1280w, ${src} 1920w` : undefined} sizes={small ? "max(100vw, 160vh)" : undefined} alt="" width={1920} height={1200} fetchPriority="high" decoding="async" />
    </picture>
  );
}
