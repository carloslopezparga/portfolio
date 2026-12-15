"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/content/types";
import { useLenis } from "@/components/providers/SmoothScroll";
import { LazyCooling, LazyMailFlow, LazyTerminal } from "@/components/demos/lazy";
import { MediaStrip } from "@/components/media/MediaStrip";
import { Figures, Meta, ProjectLinks, StackChips } from "./ProjectParts";
import type { ProjectLabels, ProjectView } from "./types";

/** A project's demo, as it was in the old panels: a recorded terminal run, the mail flow (and its real screenshot), the cooling chart. */
function Demo({ p, labels }: { p: ProjectView; labels: ProjectLabels }) {
  const [real, setReal] = useState(false);
  const demo = p.demo;
  if (!demo) return null;
  if (demo.kind === "terminal") return <LazyTerminal script={demo.script} title={`${p.name} — zsh`} badge="Replay" />;
  if (demo.kind === "cooling")
    return (
      <div className="grid h-full place-items-center p-2">
        <LazyCooling labels={labels.cooling} />
      </div>
    );
  return (
    <div className="relative grid h-full place-items-center p-2">
      {p.screenshot ? (
        <div className="absolute right-2 top-2 z-10 flex gap-1 rounded-full bg-[var(--bg)] p-1 shadow-[inset_0_0_0_1px_var(--line)]" role="group">
          {([false, true] as const).map((v) => (
            <button
              key={String(v)}
              type="button"
              aria-pressed={real === v}
              onClick={() => setReal(v)}
              className={`rounded-full px-3 py-1 text-[12px] font-medium ${real === v ? "bg-[var(--btn)] text-[var(--btn-fg)]" : "text-muted"}`}
            >
              {v ? labels.realFlow : labels.animated}
            </button>
          ))}
        </div>
      ) : null}
      {real && p.screenshot ? (
        <div className="relative size-full overflow-hidden rounded-[12px]">
          <Image src={p.screenshot} alt={labels.realFlow} fill sizes="(min-width: 900px) 800px, 100vw" className="object-contain" />
        </div>
      ) : (
        <LazyMailFlow labels={labels.mail} />
      )}
    </div>
  );
}

/**
 * The whole case of a project, in a modal <dialog> over the page: what it solves, what was built, what comes next,
 * what it does not claim, its figures, its demo and its media. Focus starts on the close button and stays inside;
 * Escape, the button or a click outside close it, and the focus goes back to the button that opened it (the caller's
 * job, once the dialog is gone and the page is no longer inert). The page behind does not scroll meanwhile.
 */
export default function ProjectCase({ p, labels, lang, onClose }: { p: ProjectView; labels: ProjectLabels; lang: Locale; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const lenis = useLenis();
  const titleId = `pj-case-title-${p.id}`;

  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    d.querySelector<HTMLButtonElement>("[data-close]")?.focus();
    lenis?.stop();
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = prev;
      lenis?.start();
    };
  }, [lenis]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      data-domain={p.domain}
      data-lenis-prevent
      className="pj-case"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="pj-case-sheet card">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <Meta p={p} />
            <h2 id={titleId} className="mt-3 text-[clamp(1.6rem,3vw,2.1rem)] leading-tight text-fg">
              {p.name}
            </h2>
            <p className="mt-1.5 text-[16px] font-semibold leading-snug text-fg">{p.oneLiner}</p>
          </div>
          <button type="button" data-close onClick={onClose} aria-label={labels.close} className="btn btn-secondary !size-11 shrink-0 !p-0">
            <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden>
              <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
            </svg>
          </button>
        </div>

        <Figures p={p} lang={lang} labels={labels} className="mt-7" />

        <dl className="pj-case-text mt-7">
          <div>
            <dt className="eyebrow">{labels.problem}</dt>
            <dd>{p.problem}</dd>
          </div>
          <div>
            <dt className="eyebrow">{labels.built}</dt>
            <dd>{p.built}</dd>
          </div>
          {p.highlights.length ? (
            <div>
              <dt className="eyebrow">{labels.highlights}</dt>
              <dd>
                <ul className="pj-points">
                  {p.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </dd>
            </div>
          ) : null}
          {p.next ? (
            <div>
              <dt className="eyebrow">{labels.next}</dt>
              <dd>{p.next}</dd>
            </div>
          ) : null}
          {p.caveat ? (
            <div>
              <dt className="eyebrow">{labels.caveat}</dt>
              <dd className="text-muted">{p.caveat}</dd>
            </div>
          ) : null}
        </dl>

        {p.demo ? (
          <div className="pj-case-demo mt-8 h-[300px] md:h-[380px]">
            <Demo p={p} labels={labels} />
          </div>
        ) : null}

        <StackChips p={p} className="mt-8" label={labels.stack} />
        <ProjectLinks p={p} labels={labels} className="mt-6" />
        {p.media.length ? <MediaStrip items={p.media} alt={p.name} labels={labels.media} className="mt-8" /> : null}
      </div>
    </dialog>
  );
}
