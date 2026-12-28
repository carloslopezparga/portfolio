"use client";

import Link from "next/link";
import { type ReactNode, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { profile } from "@/content/profile";
import type { Topic } from "@/lib/evidence";
import { fromHash, type Hit, read, type Reading, settle, toHash } from "@/lib/fit";
import { dossierPath } from "@/lib/site";
import { type Lang, Pick } from "./demos/kit";
import { PrintButton } from "./PrintButton";

/** Pega una oferta y dice qué pide, dónde está eso en esta web y qué no está. Todo ocurre en el navegador de quien pregunta. */
interface Props {
  lang: Lang;
  topics: Topic[];
  languages: { id: string; name: string; level: string | null }[];
  record: { since: string; degree: string };
  /** lo que la web dice de la disponibilidad */
  now: string;
  samples: { id: string; name: string; text: string }[];
}
type Shown = Topic & { hit: Hit };

const and = (list: string[], y: string) => (list.length > 1 ? `${list.slice(0, -1).join(", ")} ${y} ${list.at(-1)}` : (list[0] ?? ""));
const T = {
  es: {
    box: "La oferta",
    try: "Un ejemplo, o la tuya",
    own: "La tuya",
    link: "La del enlace",
    place: "Pega aquí el texto de la oferta",
    how: "Se lee en tu navegador, sin IA. No se envía ni se guarda.",
    sum: (n: number, a: number, b: number, c: number) =>
      `Pide ${n === 1 ? "una cosa" : `${n} cosas`} que esta página reconoce. ${a === n ? (n === 1 ? "La he hecho" : "Las he hecho todas") : and([a ? `${a} ${a === 1 ? "la" : "las"} he hecho` : "", b ? `${b} ${b === 1 ? "la" : "las"} he estudiado` : "", c ? `${c} no ${c === 1 ? "aparece" : "aparecen"} aquí` : ""].filter(Boolean), "y")}.`,
    none: "No reconozco nada en este texto. O es muy corto, o pide algo de lo que esta web no habla: mejor escríbeme.",
    empty: "Pega la oferta y sale aquí.",
    groups: { done: "Lo he hecho", studied: "Lo he estudiado", none: "No aparece en esta web" },
    must: "Si algo de esto es imprescindible, mejor saberlo ahora.",
    plus: "valorable",
    or: "o",
    more: (n: number) => `y ${n} más`,
    facts: "Para comparar",
    asked: "Pide",
    years: (since: string) => `Trabajo desde ${since}, a la vez que estudio.`,
    deal: "Contrato y lugar",
    exp: "Experiencia",
    degree: "Titulación",
    absent: "No aparece en esta web",
    soft: (x: string) => `También nombra ${x}. Eso no se ve en una web: mejor en una conversación.`,
    given: "El enlace guarda lo que pedía la oferta, no su texto.",
    write: "Escríbeme sobre esta oferta",
    copy: "Copiar el resumen",
    share: "Copiar el enlace",
    print: "Imprimir o guardar",
    match: "Los proyectos que encajan, en un PDF",
    copied: "Copiado",
    subject: "Una oferta",
    body: (a: string, c: string) => `Hola, Carlos:\n\nTe escribo por una oferta.${a ? ` De lo que pide, en tu web he visto: ${a}.` : ""}${c ? ` No he visto: ${c}.` : ""}\n\nLa oferta: `,
    text: { title: "Carlos López Parga y esta oferta", done: "Lo ha hecho", studied: "Lo ha estudiado", none: "No aparece en su web" },
    y: "y",
  },
  en: {
    box: "The posting",
    try: "An example, or yours",
    own: "Yours",
    link: "From the link",
    place: "Paste the text of the posting here",
    how: "Read in your browser, with no AI. It is not sent or stored.",
    sum: (n: number, a: number, b: number, c: number) =>
      `It asks for ${n === 1 ? "one thing" : `${n} things`} this page recognises. ${and([a ? `I have done ${a === n ? (n === 1 ? "it" : "all of them") : a}` : "", b ? `${a ? "" : "I have "}studied ${b}` : "", c ? `${c} ${c === 1 ? "does" : "do"} not appear here` : ""].filter(Boolean), "and")}.`,
    none: "I do not recognise anything in this text. It is either very short or asks for something this site does not cover: better to write to me.",
    empty: "Paste the posting and the result shows up here.",
    groups: { done: "I have done it", studied: "I have studied it", none: "Not on this site" },
    must: "If any of these is a must, better to know now.",
    plus: "nice to have",
    or: "or",
    more: (n: number) => `and ${n} more`,
    facts: "To compare",
    asked: "Asks for",
    years: (since: string) => `I have been working since ${since}, alongside my degree.`,
    deal: "Contract and place",
    exp: "Experience",
    degree: "Degree",
    absent: "Not on this site",
    soft: (x: string) => `It also mentions ${x}. A website cannot show that: a conversation can.`,
    given: "The link keeps what the posting asked for, not its text.",
    write: "Write to me about this posting",
    copy: "Copy the summary",
    share: "Copy the link",
    print: "Print or save",
    match: "The projects that match, in a PDF",
    copied: "Copied",
    subject: "A job posting",
    body: (a: string, c: string) => `Hi Carlos,\n\nI am writing about a job posting.${a ? ` Of what it asks for, I have seen on your site: ${a}.` : ""}${c ? ` I have not seen: ${c}.` : ""}\n\nThe posting: `,
    text: { title: "Carlos López Parga and this posting", done: "Has done it", studied: "Has studied it", none: "Not on his site" },
    y: "and",
  },
};

function Copy({ text, children, done }: { text: () => string; children: ReactNode; done: string }) {
  const [ok, setOk] = useState(false);
  const wait = useRef(0);
  useEffect(() => () => window.clearTimeout(wait.current), []);
  return (
    <button
      type="button"
      className="btn-txt"
      onClick={() =>
        navigator.clipboard?.writeText(text()).then(
          () => {
            setOk(true);
            window.clearTimeout(wait.current);
            wait.current = window.setTimeout(() => setOk(false), 2200);
          },
          () => {},
        )
      }
    >
      <span aria-live="polite">{ok ? done : children}</span>
    </button>
  );
}

export default function Fit({ lang, topics, languages, record, now, samples }: Props) {
  const t = T[lang];
  const [pick, setPick] = useState(samples[0].id);
  const [text, setText] = useState(samples[0].text);
  const [given, setGiven] = useState<Reading | null>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const late = useDeferredValue(text);
  const found = useMemo(() => settle(read(late), (id) => topics.find((x) => x.id === id)!.level), [late, topics]);
  const r: Reading & { instead?: Record<string, string[]> } = given ?? found;

  // un enlace con un resultado: solo trae los temas
  useEffect(() => {
    const load = () => {
      const got = fromHash(window.location.hash);
      if (!got) return;
      setGiven(got);
      setText("");
      setPick("link");
    };
    load();
    window.addEventListener("hashchange", load);
    return () => window.removeEventListener("hashchange", load);
  }, []);

  const write = (id: string, value: string) => {
    setGiven(null);
    setPick(id);
    setText(value);
  };
  const list: Shown[] = r.asks.map((hit) => ({ ...topics.find((x) => x.id === hit.id)!, hit }));
  const of = (level: Topic["level"]) => list.filter((x) => x.level === level);
  const [done, studied, none] = [of("done"), of("studied"), of("none")];
  const quoted = (list: string[]) => list.map((w) => (lang === "es" ? `«${w}»` : `“${w}”`));
  const quote = (h?: Hit) => (h ? quoted(h.said.slice(0, 3)).join(", ") : undefined);
  /** las palabras de la oferta, las otras que también le valían y si solo las valora */
  const words = (h: Hit) => {
    const other = r.instead?.[h.id];
    return [[quote(h), other ? `(${t.or} ${quoted(other.slice(0, 4)).join(", ")})` : ""].filter(Boolean).join(" "), h.plus ? t.plus : ""].filter(Boolean).join(", ");
  };
  /** Los proyectos para el dossier: los que demuestran más cosas de las que pide. Lo que solo valora pesa la mitad. */
  const best = () => {
    const sum = new Map<string, number>();
    for (const x of done) x.works.forEach((id, i) => sum.set(id, (sum.get(id) ?? 0) + (x.hit.plus ? 0.5 : 1) * (i < 3 ? 1.5 : 1)));
    return [...sum].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([id]) => id);
  };
  const names = (x: Shown[]) => x.map((i) => i.name).join(", ");
  const speak = r.tongues.map((h) => ({ h, x: languages.find((l) => l.id === h.id)! }));
  const plain = () => {
    const line = (x: Shown[]) => x.map((i) => (i.at.length ? `${i.name} (${i.at.map((a) => a.label).join(", ")})` : `${i.name}${i.hit.plus ? ` (${t.plus})` : ""}`)).join("; ");
    return [t.text.title, ...([["done", done], ["studied", studied], ["none", none]] as const).filter(([, x]) => x.length).map(([k, x]) => `${t.text[k]}: ${line(x)}.`), ...speak.map(({ x }) => `${x.name}: ${x.level ?? t.absent}.`), url()].join("\n\n");
  };
  const url = () => `${window.location.origin}${window.location.pathname}${toHash(r)}`;
  const mail = `mailto:${profile.email}?subject=${encodeURIComponent(t.subject)}&body=${encodeURIComponent(t.body(names([...done, ...studied]), names(none)))}`;

  const picks = best();

  return (
    <section className="try fit" aria-labelledby="fit-box">
      <div className="try-side">
        <h2 id="fit-box">{t.box}</h2>
        <Pick
          label={t.try}
          options={[...(given ? [["link", t.link] as const] : []), ...samples.map((s) => [s.id, s.name] as const), ["own", t.own] as const]}
          value={pick}
          onChange={(id) => {
            const s = samples.find((x) => x.id === id);
            if (id !== "link") write(id, s?.text ?? "");
            if (id === "own") box.current?.focus();
          }}
        />
        <label className="fld">
          <span className="sr-only">{t.box}</span>
          <textarea ref={box} rows={16} value={text} placeholder={t.place} spellCheck={false} maxLength={20000} onChange={(e) => write("own", e.target.value)} />
        </label>
        <p className="fine">{given ? t.given : t.how}</p>
      </div>
      <div className="try-out">
        <div aria-live="polite">
          <p className="say-big">{list.length ? t.sum(list.length, done.length, studied.length, none.length) : text.trim() ? t.none : t.empty}</p>
        </div>
        {list.length ? (
          <div className="balls" aria-hidden="true">
            {list.map((x) => (
              <i key={x.id} data-level={x.level} />
            ))}
          </div>
        ) : null}
        {([["done", done], ["studied", studied], ["none", none]] as const).map(([level, items]) =>
          items.length ? (
            <section key={level} className="fit-group" aria-label={t.groups[level]}>
              <h3>
                <i data-level={level} aria-hidden="true" />
                {t.groups[level]}
              </h3>
              {level === "none" ? <p className="soft">{t.must}</p> : null}
              <dl>
                {items.map((x) => (
                  <div key={x.id}>
                    <dt>
                      {x.name}
                      {level !== "none" && words(x.hit) ? <small>{words(x.hit)}</small> : null}
                    </dt>
                    <dd>
                      {x.at.map((a, i) => (
                        <span key={a.href + a.label}>
                          {i ? ", " : null}
                          <Link href={a.href}>{a.label}</Link>
                        </span>
                      ))}
                      {x.more ? (
                        <>
                          {" "}
                          <Link href={x.more.href}>{t.more(x.more.n)}</Link>
                        </>
                      ) : null}
                      {x.also ? `. ${x.also}` : null}
                      {level === "none" ? words(x.hit) : null}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          ) : null,
        )}
        {speak.length || r.years || r.degree || r.deal ? (
          <section className="fit-group" aria-label={t.facts}>
            <h3>{t.facts}</h3>
            <dl>
              {speak.map(({ h, x }) => (
                <div key={x.id}>
                  <dt>
                    {x.name}
                    {h.plus ? <small>{t.plus}</small> : null}
                  </dt>
                  <dd>{x.level ?? t.absent}</dd>
                </div>
              ))}
              {r.years ? (
                <div>
                  <dt>
                    {t.exp}
                    <small>{lang === "es" ? `«${r.years}»` : `“${r.years}”`}</small>
                  </dt>
                  <dd>{t.years(record.since)}</dd>
                </div>
              ) : null}
              {r.degree ? (
                <div>
                  <dt>
                    {t.degree}
                    <small>{quote(r.degree)}</small>
                  </dt>
                  <dd>{record.degree}</dd>
                </div>
              ) : null}
              {r.deal ? (
                <div>
                  <dt>
                    {t.deal}
                    <small>{quote(r.deal)}</small>
                  </dt>
                  <dd>{now}</dd>
                </div>
              ) : null}
            </dl>
          </section>
        ) : null}
        {r.soft ? <p className="soft">{t.soft(and(r.soft.said.slice(0, 3).map((w) => w.toLowerCase()), t.y))}</p> : null}
        {list.length ? (
          <p className="acts">
            <a className="btn" href={mail}>
              {t.write}
            </a>
            <Copy text={plain} done={t.copied}>
              {t.copy}
            </Copy>
            <Copy text={url} done={t.copied}>
              {t.share}
            </Copy>
            <PrintButton className="btn-txt">{t.print}</PrintButton>
            {picks.length ? (
              <Link className="btn-txt" href={`${dossierPath(lang)}?fichas=${picks.join(".")}`}>
                {t.match}
              </Link>
            ) : null}
          </p>
        ) : null}
      </div>
    </section>
  );
}
