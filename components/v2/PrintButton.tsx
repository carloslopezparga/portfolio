"use client";

import type { ReactNode } from "react";

/** Abre el diálogo de imprimir, donde se puede guardar en PDF. Cómo queda en papel: «impresión», en app/v2/v2.css. */
export function PrintButton({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.print()}>
      {children}
    </button>
  );
}
