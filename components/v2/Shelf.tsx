"use client";

import type { ReactNode } from "react";
import { stageAct } from "./stage-bus";

/** Una balda del almacén: al pasar por encima (o con el foco), su caja se adelanta en la maqueta. */
export function ShelfRow({ index, id, children }: { index: number; id: string; children: ReactNode }) {
  const look = () => stageAct("almacen", "focus", index);
  const leave = () => stageAct("almacen", "focus", -1);
  return (
    <li data-target-id={id} onPointerEnter={look} onPointerLeave={leave} onFocus={look} onBlur={leave}>
      {children}
    </li>
  );
}
