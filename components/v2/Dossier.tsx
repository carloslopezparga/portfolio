"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { Pick } from "./demos/kit";

/** Una hoja ya hecha en el servidor: aquí solo se decide si sale, en qué sitio y con qué número. */
export interface Leaf {
  id: string;
  name: string;
  web: { href: string; text: string };
  node: ReactNode;
}
/** Una selección con nombre: la de siempre o la de un tipo de puesto. */
export interface Preset {
  id: string;
  label: string;
  title: string;
  lead: string;
  works: string[];
}
interface Props {
  leaves: Leaf[];
  /** la hoja con la que acaba */
  last: Leaf;
  presets: Preset[];
  person: { name: string; who: string; now: string; email: string; links: { href: string; text: string }[] };
  date: string;
  t: Record<"what" | "own" | "list" | "who" | "whoFine" | "save" | "how" | "share" | "copied" | "count" | "one" | "none" | "preview" | "to" | "cover", string>;
}

const OWN = "own";
/** El enlace guarda lo elegido: #puesto=ai, o #fichas=motionforge.oleacarb si se ha marcado a mano. */
const toHash = (pick: string, ids: string[], first: string) => (pick === first ? "" : pick === OWN ? `#fichas=${ids.join(".")}` : `#puesto=${pick}`);

export default function Dossier({ leaves, last, presets, person, date, t }: Props) {
  const [pick, setPick] = useState(presets[0].id);
  const [ids, setIds] = useState(presets[0].works);
  const [who, setWho] = useState("");
  const [ok, setOk] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const wait = useRef(0);
  useEffect(() => () => window.clearTimeout(wait.current), []);

  useEffect(() => {
    const load = () => {
      const [, key, value] = /^#(puesto|fichas)=([a-z0-9.-]{1,600})$/.exec(window.location.hash) ?? [];
      const set = key === "puesto" ? presets.find((p) => p.id === value) : undefined;
      const own = key === "fichas" ? [...new Set(value.split("."))].filter((id) => leaves.some((l) => l.id === id)) : [];
      if (!set && !own.length) return;
      setPick(set?.id ?? OWN);
      setIds(set?.works ?? own);
    };
    load();
    window.addEventListener("hashchange", load);
    return () => window.removeEventListener("hashchange", load);
  }, [leaves, presets]);

  const choose = (id: string, works: string[]) => {
    setPick(id);
    setIds(works);
    window.history.replaceState(null, "", window.location.pathname + window.location.search + toHash(id, works, presets[0].id));
  };
  const mark = (id: string, on: boolean) => choose(OWN, on ? [...ids, id] : ids.filter((x) => x !== id));
  // las imágenes tienen que estar antes de imprimir; si ya están, sin esperar: Safari solo imprime en respuesta a un toque
  const save = () => {
    const late = [...box.current!.querySelectorAll("img")].filter((i) => !i.complete);
    if (late.length) Promise.all(late.map((i) => i.decode().catch(() => {}))).then(() => window.print());
    else window.print();
  };

  const front = presets.find((p) => p.id === pick) ?? presets[0];
  const chosen = ids.map((id) => leaves.find((l) => l.id === id)!);
  const pages = chosen.length + 2;
  const foot = (web: Leaf["web"], n: number) => (
    <footer className="a4-foot">
      <span>
        {person.name}. {person.email}
      </span>
      <a href={web.href}>{web.text}</a>
      <span>
        {n} / {pages}
      </span>
    </footer>
  );

  return (
    <section className="try doss" aria-labelledby="doss-what">
      <div className="try-side">
        <h2 id="doss-what">{t.what}</h2>
        <Pick
          label={t.what}
          hidden
          options={[...presets.map((p) => [p.id, p.label] as const), [OWN, t.own] as const]}
          value={pick}
          onChange={(id) => choose(id, presets.find((p) => p.id === id)?.works ?? (id === OWN && pick !== OWN ? [] : ids))}
        />
        <div className="doss-out">
          <p aria-live="polite">{chosen.length ? (chosen.length === 1 ? t.one : t.count).replace("{n}", String(chosen.length)).replace("{p}", String(pages)) : t.none}</p>
          <p className="acts">
            <button type="button" className="btn" disabled={!chosen.length} onClick={save}>
              {t.save}
            </button>
            <button
              type="button"
              className="btn-txt"
              disabled={!chosen.length}
              onClick={() =>
                navigator.clipboard?.writeText(window.location.href).then(
                  () => {
                    setOk(true);
                    window.clearTimeout(wait.current);
                    wait.current = window.setTimeout(() => setOk(false), 2200);
                  },
                  () => {},
                )
              }
            >
              <span aria-live="polite">{ok ? t.copied : t.share}</span>
            </button>
          </p>
          <p className="fine">{t.how}</p>
        </div>
        <div className="chks" role="group" aria-labelledby="doss-list">
          <p id="doss-list">{t.list}</p>
          <div className="doss-list" data-lenis-prevent>
            {leaves.map((l) => (
              <label key={l.id} className="chk">
                <input type="checkbox" checked={ids.includes(l.id)} onChange={(e) => mark(l.id, e.target.checked)} />
                <span>{l.name}</span>
              </label>
            ))}
          </div>
        </div>
        <div className="fld">
          <label htmlFor="doss-to">
            <span>{t.who}</span>
          </label>
          <input id="doss-to" type="text" value={who} maxLength={60} autoComplete="off" aria-describedby="doss-who" onChange={(e) => setWho(e.target.value)} />
          <small id="doss-who">{t.whoFine}</small>
        </div>
      </div>

      <div className="try-out a4s" ref={box}>
        <h2 className="sr-only">{t.preview}</h2>
        <article className="a4 a4-front" aria-label={t.cover}>
          <div className="a4-in">
            <p className="a4-who">
              <span>{person.name}</span> <span>{date}</span>
            </p>
            <h3 data-short={front.title.length < 32 ? "" : undefined}>{front.title}</h3>
            <p className="a4-lead">{front.lead}</p>
            <div className="a4-me">
              <p>
                {person.who} {person.now}
              </p>
              <ul>
                <li>
                  <a href={`mailto:${person.email}`}>{person.email}</a>
                </li>
                {person.links.map((l) => (
                  <li key={l.href}>
                    <a href={l.href}>{l.text}</a>
                  </li>
                ))}
              </ul>
            </div>
            {who.trim() ? <p className="a4-for">{t.to.replace("{x}", who.trim())}</p> : null}
            <ol className="a4-index" data-cols={chosen.length <= 6 ? 3 : chosen.length <= 12 ? 4 : 5}>
              {chosen.map((l, i) => (
                <li key={l.id}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/v2/papel/${l.id}.jpg`} alt="" width={960} height={720} decoding="async" />
                  <span>{i + 2}</span> <b>{l.name}</b>
                </li>
              ))}
            </ol>
          </div>
        </article>
        {[...chosen, ...(chosen.length ? [last] : [])].map((l, i) => (
          <article key={l.id} className="a4">
            <div className="a4-in">
              {l.node}
              {foot(l.web, i + 2)}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
