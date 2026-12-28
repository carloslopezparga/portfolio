"use client";

import Link from "next/link";
import { Fragment, useEffect, useRef, useState } from "react";
import { profile } from "@/content/profile";
import { work, works } from "@/content/projects";
import { type Role, roleBySlug } from "@/content/roles";
import { LOCALES } from "@/content/types";
import { v2 } from "@/content/v2";
import { localAnswer } from "@/lib/agent/local";
import { MAX_MESSAGES, MAX_QUESTION } from "@/lib/agent/request";
import { workPath } from "@/lib/site";
import { dispatchUI, type UIAction } from "@/lib/ui-bus";
import { stackLabel } from "@/lib/works";

export interface ReadyAnswer {
  /** con qué nombre la busca el agente cuando contesta sin la IA (lib/agent/local.ts) */
  id: string;
  q: string;
  a: string;
  go?: UIAction;
}
type Turn = { who: "you"; text: string } | { who: "it"; text: string; ready?: "cv" | "card" | "data"; busy?: boolean; fail?: "offline" | "rate" | "error" | "refusal" };

/** En una respuesta, [palabras](dirección) es un enlace. */
const LINK = /\[([^\]]+)\]\(([^)\s]*)\)/;

/** El texto de una respuesta. Solo se enlaza a páginas de esta web que existen: con cualquier otra dirección se quedan las palabras. */
function Answer({ text, pages, onGo }: { text: string; pages: string[]; onGo: () => void }) {
  // lo que llega a medias no se enseña como corchetes
  const cut = text.replace(/\[([^\]]*)(\](\([^)]*)?)?$/, "$1").split(LINK);
  return (
    <p>
      {cut.map((x, i) =>
        i % 3 === 0 ? (
          x
        ) : i % 3 === 1 ? (
          pages.includes(cut[i + 1]) || works.some((w) => LOCALES.some((l) => workPath(l, w.id) === cut[i + 1])) ? (
            <Link key={i} href={cut[i + 1]} onClick={onGo}>
              {x}
            </Link>
          ) : (
            x
          )
        ) : null,
      )}
    </p>
  );
}

/** Lo que se puede contestar de un proyecto con su ficha en la mano. */
function about(id: string, lang: "en" | "es"): { name: string; list: ReadyAnswer[] } | null {
  const w = work(id);
  if (!w) return null;
  const q = v2.agent.work;
  const list: (Omit<ReadyAnswer, "id"> | null)[] = [
    { q: q.why[lang], a: `${w.problem[lang]} ${w.now[lang]}` },
    w.role ? { q: q.part[lang], a: w.role[lang] } : null,
    w.limits ? { q: q.limits[lang], a: `${w.limits[lang]}${w.next ? ` ${w.next[lang]}` : ""}` } : null,
    { q: q.stack[lang], a: `${w.plan ? `${v2.work.plan[lang]}: ` : ""}${w.stack.map((s) => stackLabel(s, lang)).join(", ")}.` },
  ];
  return { name: w.name[lang], list: list.filter((x) => x !== null).map((x) => ({ id: x.q, ...x })) };
}

/** Y de un tipo de puesto, con lo que dice su página. */
function fits(r: Role, lang: "en" | "es"): { name: string; list: ReadyAnswer[] } {
  const q = v2.agent.role;
  return {
    name: r.name[lang],
    list: [
      { id: "done", q: q.done[lang], a: r.proof.map((p) => `${p.work.name[lang]}: ${p.text[lang]}`).join(" ") },
      { id: "back", q: q.back[lang], a: r.back.map((b) => b.text[lang]).join(" ") },
      { id: "stack", q: q.stack[lang], a: `${r.stack.map((s) => stackLabel(s, lang)).join(", ")}.` },
    ],
  };
}

/**
 * El panel del agente. Las preguntas de arriba tienen respuesta preparada (sale de los datos, sin IA y sin gastar nada): en la
 * página de un proyecto (`page`) o de un puesto (`role`), primero las suyas. Lo que se escribe va a /api/chat, el mismo agente que la v1. La
 * conversación no se guarda en ningún sitio. Si la IA no contesta, se busca en los datos de la web (lib/agent/local.ts).
 */
export default function Ask({ lang, answers, pages, page, role, onClose }: { lang: "en" | "es"; answers: ReadyAnswer[]; pages: string[]; page?: string; role?: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const abort = useRef<AbortController | null>(null);
  /** la IA está apagada: no hace falta volver a llamar en esta visita */
  const off = useRef(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const c = v2.agent;
  const job = role ? roleBySlug(lang, role) : undefined;
  const here = page ? about(page, lang) : job ? fits(job, lang) : null;
  // las que ya se han hecho se quitan de la lista: dejan sitio a las respuestas
  const asked = new Set(turns.map((t) => (t.who === "you" ? t.text : "")));
  // y con la conversación empezada solo quedan tres
  let room = turns.length ? 3 : Infinity;
  const groups = [
    { from: "card" as const, name: here?.name ?? "", list: here?.list ?? [] },
    { from: "cv" as const, name: "Carlos", list: here ? answers.slice(0, 2) : answers },
  ]
    .map((g) => {
      const list = g.list.filter((r) => !asked.has(r.q)).slice(0, room);
      room -= list.length;
      return { ...g, list };
    })
    .filter((g) => g.list.length);

  useEffect(() => {
    const d = ref.current;
    d?.show();
    d?.querySelector<HTMLElement>("button.ask-x")?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("keydown", key);
      abort.current?.abort();
    };
  }, [onClose]);
  useEffect(() => {
    body.current?.scrollTo({ top: body.current.scrollHeight });
  }, [turns]);

  const ready = (r: ReadyAnswer, from: "cv" | "card") => {
    setTurns((t) => [...t, { who: "you", text: r.q }, { who: "it", text: r.a, ready: from }]);
    if (r.go) window.setTimeout(() => dispatchUI(r.go!), 500);
    // el botón pulsado desaparece: el foco pasa a la conversación, donde está la respuesta
    window.requestAnimationFrame(() => body.current?.focus({ preventScroll: true }));
  };

  const send = async () => {
    const q = text.trim().slice(0, MAX_QUESTION);
    if (!q || busy) return;
    setText("");
    setBusy(true);
    const past = turns.filter((t) => !(t.who === "it" && (t.fail || !t.text)));
    const messages: { role: "user" | "assistant"; content: string }[] = [];
    for (const t of past) {
      const role = t.who === "you" ? "user" : "assistant";
      if (messages.at(-1)?.role === role) messages[messages.length - 1] = { role, content: t.text };
      else messages.push({ role, content: t.text });
    }
    if (messages.at(-1)?.role === "user") messages.pop();
    messages.push({ role: "user", content: q });
    const slice = messages.slice(-(MAX_MESSAGES - 1));
    if (slice[0].role !== "user") slice.shift();
    setTurns((t) => [...t, { who: "you", text: q }, { who: "it", text: "", busy: true }]);
    const patch = (f: (t: Extract<Turn, { who: "it" }>) => Turn) => setTurns((t) => [...t.slice(0, -1), f(t[t.length - 1] as Extract<Turn, { who: "it" }>)]);
    const ctl = (abort.current = new AbortController());
    /** sin IA: lo que se sepa con los datos de la web y, si no, por qué no hay respuesta */
    const own = (fail: "offline" | "rate" | "error") => {
      const a = localAnswer(q, lang, answers);
      patch((t) => (a && !t.text ? { ...t, text: a.text, busy: false, ready: "data" } : { ...t, busy: false, fail }));
      if (a?.go) window.setTimeout(() => dispatchUI(a.go!), 500);
    };
    try {
      if (off.current) return own("offline");
      const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: slice, lang, site: "v2", page, role: job?.id }), signal: ctl.signal });
      if (!res.ok || !res.body) {
        off.current = res.status === 503;
        return own(res.status === 503 ? "offline" : res.status === 429 ? "rate" : "error");
      }
      const rd = res.body.getReader();
      const dec = new TextDecoder();
      let buf = "";
      for (;;) {
        const { value, done } = await rd.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        for (let nl; (nl = buf.indexOf("\n")) >= 0; ) {
          const line = buf.slice(0, nl).trim();
          buf = buf.slice(nl + 1);
          if (!line) continue;
          const ev = JSON.parse(line) as { t: string; v?: string; a?: UIAction; code?: string };
          if (ev.t === "text" && ev.v) patch((t) => ({ ...t, text: t.text + ev.v }));
          else if (ev.t === "action" && ev.a) window.setTimeout(() => dispatchUI(ev.a!), 250);
          else if (ev.t === "error") patch((t) => ({ ...t, fail: ev.code === "refusal" ? "refusal" : ev.code === "busy" ? "rate" : "error" }));
        }
      }
      patch((t) => ({ ...t, busy: false }));
    } catch {
      if (!ctl.signal.aborted) own("error");
    } finally {
      setBusy(false);
    }
  };

  // en un móvil el panel tapa la página a la que lleva el enlace: se cierra
  const left = () => {
    if (window.matchMedia("(max-width: 760px)").matches) onClose();
  };
  const mail = <a href={`mailto:${profile.email}`}>{profile.email}</a>;
  return (
    <dialog ref={ref} className="ask" aria-label={c.title[lang]} data-lenis-prevent>
      <div className="ask-hd">
        <h2>{c.title[lang]}</h2>
        <button type="button" className="ask-x" onClick={onClose}>
          {v2.nav.close[lang]}
        </button>
        <p>{c.note[lang]}</p>
      </div>
      <div ref={body} className="ask-log" tabIndex={turns.length ? 0 : undefined} role={turns.length ? "log" : undefined} aria-label={turns.length ? c.title[lang] : undefined}>
        {turns.map((t, i) =>
          t.who === "you" ? (
            <p key={i} className="you">
              {t.text}
            </p>
          ) : (
            <div key={i} className="it" aria-live={i === turns.length - 1 && !t.busy ? "polite" : "off"}>
              {t.text ? <Answer text={t.text} pages={pages} onGo={left} /> : null}
              {t.busy && !t.text ? <p className="dim">{c.thinking[lang]}…</p> : null}
              {t.ready ? <p className="dim">{(t.ready === "card" ? c.readyCard : t.ready === "data" ? c.readyData : c.readyTag)[lang]}</p> : null}
              {t.fail === "offline" || t.fail === "error" ? (
                <p>
                  {c[t.fail][lang]} {mail}.
                </p>
              ) : null}
              {t.fail === "rate" || t.fail === "refusal" ? <p>{c[t.fail][lang]}</p> : null}
            </div>
          ),
        )}
      </div>
      {groups.length ? (
        <div className="ask-ready" role="group" aria-label={c.ready[lang]}>
          {groups.map((g) => (
            <Fragment key={g.from}>
              {here ? <p className="dim">{c.about[lang].replace("{x}", g.name)}</p> : null}
              {g.list.map((r) => (
                <button key={r.q} type="button" onClick={() => ready(r, g.from)}>
                  {r.q}
                </button>
              ))}
            </Fragment>
          ))}
        </div>
      ) : null}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
      >
        <input value={text} onChange={(e) => setText(e.target.value)} maxLength={MAX_QUESTION} placeholder={c.placeholder[lang]} aria-label={c.placeholder[lang]} enterKeyHint="send" />
        <button type="submit" className="btn" disabled={busy || !text.trim()}>
          {c.send[lang]}
        </button>
      </form>
    </dialog>
  );
}
