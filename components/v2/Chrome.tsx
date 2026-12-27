"use client";

import { useEffect, useRef, useState } from "react";
import { useLenis } from "@/components/providers/SmoothScroll";
import { getPrefs, toggleMotion, useReducedMotion } from "@/lib/prefs";
import { CV_URL } from "@/lib/site";
import { onUI } from "@/lib/ui-bus";
import type { ReadyAnswer } from "./Ask";

type AskC = (typeof import("./Ask"))["default"];

export interface ChromeProps {
  lang: "en" | "es";
  name: string;
  other: string;
  nav: { id: string; label: string; main?: boolean }[];
  t: Record<"main" | "line" | "menu" | "close" | "home" | "lang" | "langShort" | "cv" | "agent", string>;
  answers: ReadyAnswer[];
}

/** Cabecera, mapa de la línea y panel del agente. También ejecuta lo que pide el agente (ir a una sección, resaltar, abrir). */
export function Chrome({ lang, name, other, nav, t, answers }: ChromeProps) {
  const lenis = useLenis();
  const [active, setActive] = useState("top");
  const [Ask, setAsk] = useState<AskC | null>(null);
  const [asking, setAsking] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  const openAsk = () => {
    opener.current = document.activeElement as HTMLElement;
    menu.current?.close();
    setAsking(true);
    if (!Ask) void import("./Ask").then((m) => setAsk(() => m.default));
  };

  useEffect(() => {
    const ids = nav.map((n) => n.id);
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive((e.target as HTMLElement).dataset.nav!)), { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll<HTMLElement>("[data-nav]").forEach((el) => ids.includes(el.dataset.nav!) && io.observe(el));
    return () => io.disconnect();
  }, [nav]);

  useEffect(() => {
    const go = (el: HTMLElement | null, focus = false) => {
      const y = el && el.id !== "top" ? el.getBoundingClientRect().top + window.scrollY : 0;
      const reduced = getPrefs().reduced;
      if (lenis && !reduced) lenis.scrollTo(y, { duration: Math.min(2.4, 0.9 + Math.abs(y - window.scrollY) / 9000), force: true });
      else window.scrollTo({ top: y, behavior: "auto" });
      if (focus && el) {
        el.setAttribute("tabindex", "-1");
        el.focus({ preventScroll: true });
      }
    };
    const click = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href^="#"]');
      const el = a && document.getElementById(a.getAttribute("href")!.slice(1));
      if (!el) return;
      e.preventDefault();
      menu.current?.close();
      go(el, true);
      history.replaceState(null, "", el.id === "top" ? window.location.pathname + window.location.search : `#${el.id}`);
    };
    document.addEventListener("click", click);
    let t0 = 0;
    const mark = (el: Element | null) => {
      if (!el) return;
      document.querySelectorAll("[data-hl]").forEach((x) => x.removeAttribute("data-hl"));
      el.setAttribute("data-hl", "");
      window.clearTimeout(t0);
      t0 = window.setTimeout(() => el.removeAttribute("data-hl"), 2400);
    };
    const find = (id: string) => document.querySelector<HTMLElement>(`[data-target-id="${CSS.escape(id)}"]`);
    const offs = [
      onUI("scroll_to", ({ sectionId }) => go(document.getElementById(sectionId === "now" ? "top" : sectionId))),
      onUI("highlight", ({ targetId }) => {
        const el = find(targetId);
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (r.top < 60 || r.bottom > window.innerHeight) go(el.closest<HTMLElement>("section") ?? el);
        mark(el);
      }),
      onUI("open_project", ({ projectId }) => {
        const el = find(projectId);
        el?.querySelector("details")?.setAttribute("open", "");
        go(el?.closest<HTMLElement>("section") ?? document.getElementById("projects"));
        mark(el);
      }),
      onUI("download_cv", () => {
        const a = document.createElement("a");
        a.href = CV_URL;
        a.download = "";
        a.click();
      }),
    ];
    return () => {
      document.removeEventListener("click", click);
      offs.forEach((f) => f());
    };
  }, [lenis]);

  const links = nav.filter((n) => n.main);
  const actions = (
    <>
      <button type="button" className="hd-ask" onClick={openAsk} aria-haspopup="dialog">
        {t.agent}
      </button>
      <a href={other} hrefLang={lang === "en" ? "es" : "en"} lang={lang === "en" ? "es" : "en"} aria-label={`${t.langShort}, ${t.lang}`} className="hd-lang">
        {t.langShort}
      </a>
      <a href={CV_URL} download className="hd-cv">
        {t.cv}
      </a>
    </>
  );
  return (
    <>
      <header className="hd">
        <a href="#top" className="hd-name" aria-label={`${name}. ${t.home}`} data-hidden={active === "top" ? "" : undefined}>
          {name}
        </a>
        <nav aria-label={t.main} className="hd-nav">
          {links.map((n) => (
            <a key={n.id} href={`#${n.id}`} aria-current={active === n.id ? "true" : undefined}>
              {n.label}
            </a>
          ))}
        </nav>
        <div className="hd-act">{actions}</div>
        <button type="button" className="hd-menu" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>
          {t.menu}
        </button>
      </header>
      <dialog ref={menu} className="menu" aria-label={t.menu} data-lenis-prevent>
        <button type="button" className="menu-x" onClick={() => menu.current?.close()}>
          {t.close}
        </button>
        <nav aria-label={t.main}>
          {nav.map((n) => (
            <a key={n.id} href={`#${n.id}`}>
              {n.label}
            </a>
          ))}
        </nav>
        <div className="menu-act">{actions}</div>
      </dialog>
      <nav className="rail" aria-label={t.line}>
        <span className="rail-fill" aria-hidden="true" />
        <ol>
          {nav.map((n) => (
            <li key={n.id}>
              <a href={`#${n.id}`} aria-current={active === n.id ? "true" : undefined}>
                <span>{n.label}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
      {asking && Ask ? (
        <Ask
          lang={lang}
          answers={answers}
          onClose={() => {
            setAsking(false);
            opener.current?.focus({ preventScroll: true });
          }}
        />
      ) : null}
    </>
  );
}

/** WCAG 2.2.2: parar la maqueta. Va en el pie y, para teclado, al principio de la página. */
export function MotionButton({ pause, resume, className }: { pause: string; resume: string; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <button type="button" className={className} onClick={toggleMotion}>
      {reduced ? resume : pause}
    </button>
  );
}
