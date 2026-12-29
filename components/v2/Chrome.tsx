"use client";

import Link from "next/link";
import { useRouter, useSelectedLayoutSegments } from "next/navigation";
import { type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useLenis } from "@/components/providers/SmoothScroll";
import { getPrefs, toggleMotion, useReducedMotion } from "@/lib/prefs";
import { CV_URL, versionPath, workPath } from "@/lib/site";
import { onUI } from "@/lib/ui-bus";
import type { ReadyAnswer } from "./Ask";
import { byId, inPage } from "./dom";
import { asked, pages } from "./page";
import "./translated";

type AskC = (typeof import("./Ask"))["default"];

export interface ChromeProps {
  lang: "en" | "es";
  name: string;
  nav: { id: string; label: string; main?: boolean }[];
  /** las páginas que no cuelgan de una sección, para el menú del móvil */
  more: { href: string; label: string }[];
  t: Record<"main" | "more" | "menu" | "close" | "home" | "lang" | "langShort" | "cv" | "agent", string>;
  answers: ReadyAnswer[];
  /** las páginas que no son proyectos: su dirección en este idioma y en el otro */
  twins: Record<string, [here: string, other: string]>;
}

/**
 * Cabecera, menú y panel del agente. Vive en el layout, así que la conversación sigue abierta al cambiar de página. También
 * ejecuta lo que pide el agente (ir a una sección, resaltar, abrir un proyecto), aunque esté en otra página.
 */
export function Chrome({ lang, name, nav, more, t, answers, twins }: ChromeProps) {
  const lenis = useLenis();
  const router = useRouter();
  const seg = useSelectedLayoutSegments();
  const work = seg[0] === "projects" ? seg[1] : undefined;
  /** en la portada, las secciones son anclas; en las demás páginas, enlaces a la portada */
  const home = seg.length ? versionPath("v2", lang) : "";
  const flip = lang === "en" ? "es" : "en";
  const other = work ? workPath(flip, work) : (twins[seg[1] ?? seg[0]]?.[1] ?? versionPath("v2", flip));
  const page = useSyncExternalStore(pages.subscribe, pages.get, () => 0);
  /** la sección que se está leyendo, y en qué página: al llegar a otra, la de antes ya no vale */
  const [seen, setSeen] = useState({ page: 0, id: "top" });
  const active = seen.page === page ? seen.id : "top";
  const [Ask, setAsk] = useState<AskC | null>(null);
  const [asking, setAsking] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  const openAsk = () => {
    opener.current = document.activeElement as HTMLElement;
    menu.current?.close();
    setAsking(true);
    if (Ask) return;
    import("./Ask").then(
      (m) => setAsk(() => m.default),
      () => {
        // sin red: el botón no se queda mudo, lleva al correo
        setAsking(false);
        byId("contact")?.scrollIntoView();
      },
    );
  };

  const opens = useRef(openAsk);
  useEffect(() => {
    opens.current = openAsk;
  });
  useEffect(() => {
    const off = asked.subscribe(() => opens.current());
    return () => void off();
  }, []);

  useEffect(() => {
    const ids = nav.map((n) => n.id);
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setSeen({ page, id: (e.target as HTMLElement).dataset.nav! })), { rootMargin: "-45% 0px -50% 0px" });
    inPage("[data-nav]").forEach((el) => ids.includes(el.dataset.nav!) && io.observe(el));
    return () => io.disconnect();
  }, [nav, page]);

  useEffect(() => {
    const go = (el: HTMLElement | null, focus = false) => {
      const y = el && el.id !== "top" ? Math.max(0, el.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(el).scrollMarginTop) || 0)) : 0;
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
      const el = a && byId(a.getAttribute("href")!.slice(1));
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
    const find = (id: string) => inPage(`[data-target-id="${CSS.escape(id)}"]`)[0];
    const offs = [
      onUI("scroll_to", ({ sectionId }) => {
        const id = sectionId === "now" ? "profile" : sectionId;
        const el = byId(id);
        if (el) go(el);
        else router.push(`${versionPath("v2", lang)}#${id}`);
      }),
      onUI("highlight", ({ targetId }) => {
        const el = find(targetId);
        // lo que no está en esta página está en la portada, o es un proyecto y tiene la suya
        if (!el) return router.push(inPage(`a[data-figure="${CSS.escape(targetId)}"]`).length ? workPath(lang, targetId) : `${versionPath("v2", lang)}#experience`);
        const r = el.getBoundingClientRect();
        if (r.top < 60 || r.bottom > window.innerHeight) go(el.closest<HTMLElement>("section") ?? el);
        mark(el);
      }),
      onUI("open_project", ({ projectId }) => router.push(workPath(lang, projectId))),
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
  }, [lenis, router, lang]);

  const links = nav.filter((n) => n.main);
  const actions = (
    <>
      <button type="button" className="hd-ask" onClick={openAsk} aria-haspopup="dialog">
        {t.agent}
      </button>
      <a href={other} hrefLang={flip} lang={flip} aria-label={`${t.langShort}, ${t.lang}`} className="hd-lang">
        {t.langShort}
      </a>
      <a href={CV_URL} download className="hd-cv">
        {t.cv}
      </a>
    </>
  );
  const item = (id: string, label: string, mark = false) =>
    // las páginas por puesto acaban en su propio contacto
    home && !(id === "contact" && seg[0] === "roles") ? (
      <Link key={id} href={id === "top" ? home : `${home}#${id}`} aria-current={mark && active === id ? "true" : undefined} onClick={() => menu.current?.close()}>
        {label}
      </Link>
    ) : (
      <a key={id} href={`#${id}`} aria-current={mark && active === id ? "true" : undefined}>
        {label}
      </a>
    );
  return (
    <>
      <header className="hd">
        {home ? (
          <Link href={home} className="hd-name">
            {name}
          </Link>
        ) : (
          <a href="#top" className="hd-name" aria-label={`${name}. ${t.home}`}>
            {name}
          </a>
        )}
        <nav aria-label={t.main} className="hd-nav">
          {links.map((n) => item(n.id, n.label, true))}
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
          {nav.map((n) => item(n.id, n.label))}
        </nav>
        <nav aria-label={t.more} className="menu-more">
          {more.map((x) => (
            <Link key={x.href} href={x.href} onClick={() => menu.current?.close()}>
              {x.label}
            </Link>
          ))}
        </nav>
        <div className="menu-act">{actions}</div>
      </dialog>
      {asking && Ask ? (
        <Ask
          lang={lang}
          answers={answers}
          pages={Object.values(twins).flat()}
          page={work}
          role={seg[0] === "roles" ? seg[1] : undefined}
          onClose={() => {
            setAsking(false);
            opener.current?.focus({ preventScroll: true });
          }}
        />
      ) : null}
    </>
  );
}

/** Abre el agente desde dentro de una página. */
export function AskButton({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <button type="button" className={className} aria-haspopup="dialog" onClick={() => asked.set((n) => n + 1)}>
      {children}
    </button>
  );
}

/** WCAG 2.2.2: parar lo que se mueve (el 3D, si lo hay, y el vídeo de MotionForge). Va en el pie y, para teclado, al principio de la página. */
export function MotionButton({ pause, resume, className }: { pause: string; resume: string; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <button type="button" className={className} onClick={toggleMotion}>
      {reduced ? resume : pause}
    </button>
  );
}
