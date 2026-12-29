"use client";

import Link from "next/link";
import { type CSSProperties, useRef } from "react";
import type { DemoId } from "@/content/projects/types";
import { setSearch, useSearch } from "@/lib/search";
import { Demo } from "./demos";

interface Props {
  lang: "es" | "en";
  items: { id: DemoId; name: string; from: string; href: string; of: "work" | "note" | "job"; colors: CSSProperties }[];
  t: Record<"pick" | "work" | "note" | "job" | "next", string>;
}

/** Todas las piezas interactivas, de una en una: a la izquierda se eligen y a la derecha se tocan. ?pieza=plant abre una. */
export function Lab({ lang, items, t }: Props) {
  const asked = new URLSearchParams(useSearch()).get("pieza");
  const at = Math.max(0, items.findIndex((x) => x.id === asked));
  const now = items[at];
  const next = items[(at + 1) % items.length];
  const top = useRef<HTMLDivElement>(null);
  const open = (id: string) => setSearch(id === items[0].id ? "" : `?pieza=${id}`);

  return (
    <div className="lab" ref={top}>
      <div className="lab-list">
        <label>
          <span>{t.pick}</span>
          <select value={now.id} onChange={(e) => open(e.target.value)}>
            {items.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name}
              </option>
            ))}
          </select>
        </label>
        <div className="opts" role="group" aria-label={t.pick}>
          {items.map((x) => (
            <button key={x.id} type="button" aria-pressed={x === now} onClick={() => open(x.id)}>
              {x.name}
            </button>
          ))}
        </div>
      </div>
      <div className="lab-out">
        <p className="lab-from">
          {t[now.of]} <Link href={now.href}>{now.from}</Link>
        </p>
        <div className="lab-piece" style={now.colors}>
          <Demo key={now.id} id={now.id} lang={lang} />
        </div>
        <p className="lab-next">
          {t.next}{" "}
          <button
            type="button"
            className="btn-txt"
            onClick={() => {
              open(next.id);
              top.current?.scrollIntoView({ block: "start" });
            }}
          >
            {next.name}
          </button>
        </p>
      </div>
    </div>
  );
}
