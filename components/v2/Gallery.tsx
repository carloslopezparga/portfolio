"use client";

import Link from "next/link";
import { useDeferredValue, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { getPrefs } from "@/lib/prefs";
import { Cover } from "./Cover";
import { spans } from "./rows";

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
export interface GalleryCopy {
  all: string;
  filter: string;
  search: string;
  searchShort: string;
  view: string;
  gallery: string;
  list: string;
  count: string;
  none: string;
  clear: string;
  cols: { project: string; before: string; now: string; state: string };
}

const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** ?con=Supabase abre la galería con esa búsqueda y ?tema=ai con ese filtro: es como llega quien los pulsa en la página de un proyecto. */
const asked = () => {
  const q = new URLSearchParams(window.location.search);
  return `${q.get("tema") ?? ""}|${q.get("con") ?? ""}`;
};
const never = () => () => {};

/** Los proyectos: en galería o en lista, con filtros y buscador. Sin JavaScript salen todos, en galería. */
export function Gallery({ tiles, filters, t }: { tiles: Tile[]; filters: { id: string; label: string }[]; t: GalleryCopy }) {
  const url = useSyncExternalStore(never, asked, () => "|");
  /** null: nadie ha tocado nada todavía, vale lo que diga la dirección */
  const [picked, setTag] = useState<string | null>(null);
  const [typed, setQuery] = useState<string | null>(null);
  // la galería sigue montada mientras se ven otras páginas: si se vuelve con otra dirección, manda la nueva
  const [last, setLast] = useState(url);
  if (last !== url) {
    setLast(url);
    setTag(null);
    setQuery(null);
  }
  const [theme, word] = [url.slice(0, url.indexOf("|")), url.slice(url.indexOf("|") + 1)];
  const tag = picked ?? (filters.some((f) => f.id === theme) ? theme : "");
  const query = typed ?? word;
  const [list, setList] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const q = useDeferredValue(query);
  const shown = useMemo(() => {
    const words = plain(q).split(/\s+/).filter(Boolean);
    return tiles.filter((x) => (!tag || x.tags.includes(tag)) && words.every((w) => x.text.includes(w)));
  }, [tiles, tag, q]);
  const cols = spans(shown.length);

  // «y 7 más», en la tabla de herramientas, trae a la galería con esa herramienta en el buscador; la cifra de PropHero, con su filtro
  useEffect(() => {
    const click = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.<HTMLElement>("[data-find], [data-only]");
      if (!a) return;
      setTag(a.dataset.only ?? "");
      setQuery(a.dataset.find ?? "");
    };
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, []);

  /** Cambia lo que se ve dejando que las piezas viajen a su sitio nuevo, donde el navegador sabe. */
  const move = (change: () => void) => {
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } };
    if (!doc.startViewTransition || getPrefs().reduced) return change();
    box.current?.setAttribute("data-move", "");
    void doc.startViewTransition(() => flushSync(change)).finished.finally(() => box.current?.removeAttribute("data-move"));
  };
  const chip = (id: string, label: string, n: number) => (
    <button key={id || "all"} type="button" aria-pressed={tag === id} onClick={() => move(() => setTag(id))}>
      {label} <span>{n}</span>
    </button>
  );

  return (
    <div className="gal" ref={box}>
      <div className="gal-bar">
        <div className="chips" role="group" aria-label={t.filter}>
          {chip("", t.all, tiles.length)}
          {filters.map((f) => chip(f.id, f.label, tiles.filter((x) => x.tags.includes(f.id)).length))}
        </div>
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.searchShort} aria-label={t.search} enterKeyHint="search" />
        <div className="chips gal-view" role="group" aria-label={t.view}>
          <button type="button" aria-pressed={!list} onClick={() => move(() => setList(false))}>
            {t.gallery}
          </button>
          <button type="button" aria-pressed={list} onClick={() => move(() => setList(true))}>
            {t.list}
          </button>
        </div>
      </div>
      <p className="sr-only" role="status">
        {t.count.replace("{n}", String(shown.length))}
      </p>
      {!shown.length ? (
        <p className="gal-none">
          {t.none.replace("{q}", q.trim())}{" "}
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setTag("");
            }}
          >
            {t.clear}
          </button>
        </p>
      ) : list ? (
        <table className="ledger">
          <thead>
            <tr>
              <th scope="col">{t.cols.project}</th>
              <th scope="col">{t.cols.before}</th>
              <th scope="col">{t.cols.now}</th>
              <th scope="col">{t.cols.state}</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((x) => (
              <tr key={x.id}>
                <th scope="row">
                  <Link href={x.href} data-figure={x.id}>
                    {x.name}
                  </Link>
                  <span>{x.where}</span>
                </th>
                <td data-col={t.cols.before}>{x.before}</td>
                <td data-col={t.cols.now}>{x.now}</td>
                <td data-col={t.cols.state}>
                  <span className={x.on ? "st on" : "st"}>{x.state}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <ul className="wall">
          {shown.map((x, i) => (
            <li key={x.id} data-span={cols[i]} style={{ viewTransitionName: `p-${x.id}` }}>
              <Link href={x.href} data-figure={x.id}>
                <Cover id={x.id} sizes={cols[i] === 6 ? "(max-width: 820px) 92vw, 46vw" : cols[i] === 4 ? "(max-width: 820px) 45vw, 30vw" : "(max-width: 820px) 45vw, 22vw"} />
                <h3>{x.name}</h3>
                <p>{x.line}</p>
                <p className="meta">
                  <span className={x.on ? "st on" : "st"}>{x.state}</span>
                  <span>{x.where}</span>
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
