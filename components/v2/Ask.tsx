"use client";

import { useEffect, useRef, useState } from "react";
import { profile } from "@/content/profile";
import { v2 } from "@/content/v2";
import { MAX_MESSAGES, MAX_QUESTION } from "@/lib/agent/request";
import { dispatchUI, type UIAction } from "@/lib/ui-bus";

export interface ReadyAnswer {
  q: string;
  a: string;
  go?: UIAction;
}
type Turn = { who: "you"; text: string } | { who: "it"; text: string; ready?: boolean; busy?: boolean; fail?: "offline" | "rate" | "error" | "refusal" };

/**
 * El panel del agente. Las preguntas de arriba tienen respuesta preparada (sale del perfil, sin IA y sin gastar nada);
 * lo que se escribe va a /api/chat, el mismo agente que la v1. La conversación no se guarda en ningún sitio.
 */
export default function Ask({ lang, answers, onClose }: { lang: "en" | "es"; answers: ReadyAnswer[]; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const abort = useRef<AbortController | null>(null);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const c = v2.agent;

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

  const ready = (r: ReadyAnswer) => {
    setTurns((t) => [...t, { who: "you", text: r.q }, { who: "it", text: r.a, ready: true }]);
    if (r.go) window.setTimeout(() => dispatchUI(r.go!), 500);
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
    try {
      const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: slice, lang, site: "v2" }), signal: ctl.signal });
      if (!res.ok || !res.body) return patch((t) => ({ ...t, busy: false, fail: res.status === 503 ? "offline" : res.status === 429 ? "rate" : "error" }));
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
      if (!ctl.signal.aborted) patch((t) => ({ ...t, busy: false, fail: "error" }));
    } finally {
      setBusy(false);
    }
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
              {t.text ? <p>{t.text}</p> : null}
              {t.busy && !t.text ? <p className="dim">{c.thinking[lang]}…</p> : null}
              {t.ready ? <p className="dim">{c.readyTag[lang]}</p> : null}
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
      <div className="ask-ready" role="group" aria-label={c.ready[lang]}>
        {answers.map((r) => (
          <button key={r.q} type="button" onClick={() => ready(r)}>
            {r.q}
          </button>
        ))}
      </div>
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
