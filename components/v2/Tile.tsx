import Link from "next/link";
import type { CSSProperties } from "react";
import { Cover } from "./Cover";

export interface Tile {
  id: string;
  href: string;
  name: string;
  line: string;
  where: string;
  state: string;
  on: boolean;
  before: string;
  now: string;
  /** filtros en los que sale */
  tags: string[];
  /** todo lo que se puede buscar, sin acentos y en minúsculas */
  text: string;
}

/** Un proyecto en la pared: su figura, qué hace, en qué punto está y dónde. `span`: cuántas columnas de doce ocupa (rows.ts). */
export function TileItem({ x, span, style }: { x: Tile; span: number; style?: CSSProperties }) {
  return (
    <li data-span={span} style={style}>
      <Link href={x.href} data-figure={x.id}>
        <Cover id={x.id} sizes={span === 6 ? "(max-width: 820px) 92vw, 46vw" : span === 4 ? "(max-width: 820px) 45vw, 30vw" : "(max-width: 820px) 45vw, 22vw"} />
        <h3>{x.name}</h3>
        <p>{x.line}</p>
        <p className="meta">
          <span className={x.on ? "st on" : "st"}>{x.state}</span>
          <span>{x.where}</span>
        </p>
      </Link>
    </li>
  );
}
