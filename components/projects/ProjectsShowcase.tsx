"use client";

import Image from "next/image";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import type { Locale, ProjectId } from "@/content/types";
import { dispatchUI, onUI } from "@/lib/ui-bus";
import { CardVisual, VisualCaption } from "./ProjectVisual";
import { AmbientVideo } from "./ProjectVideo";
import { Figures, Meta, ProjectLinks, StackChips } from "./ProjectParts";
import type { ProjectLabels, ProjectView } from "./types";

const ProjectCase = lazy(() => import("./ProjectCase"));

type Open = (id: ProjectId, opener: HTMLElement) => void;

/** «Read the case»: opens the dialog (only with JavaScript; without it, the case is printed in the card). */
function CaseButton({ p, labels, onOpen }: { p: ProjectView; labels: ProjectLabels; onOpen: Open }) {
  return (
    <button type="button" className="pj-open btn btn-sm" aria-haspopup="dialog" onClick={(e) => onOpen(p.id, e.currentTarget)}>
      {labels.case}
      <span className="sr-only">: {p.name}</span>
      <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M6 3.5 10.5 8 6 12.5" />
      </svg>
    </button>
  );
}

/** The case printed in the card, for when there is no JavaScript to open the dialog (hidden otherwise). */
function NoScriptCase({ p, labels }: { p: ProjectView; labels: ProjectLabels }) {
  return (
    <dl className="pj-more pj-case-text">
      <div>
        <dt className="eyebrow">{labels.built}</dt>
        <dd>{p.built}</dd>
      </div>
      {p.next ? (
        <div>
          <dt className="eyebrow">{labels.next}</dt>
          <dd>{p.next}</dd>
        </div>
      ) : null}
      {p.caveat ? (
        <div>
          <dt className="eyebrow">{labels.caveat}</dt>
          <dd>{p.caveat}</dd>
        </div>
      ) : null}
    </dl>
  );
}

/**
 * The featured project: its formats are the show. A stage plays the chosen format's clip (muted, in a loop, only on
 * screen; see AmbientVideo), the caption under it says what the clip shows, and a row of posters switches formats.
 * The text sits beside it from 1024 px, under it below.
 */
function Featured({ p, labels, onOpen }: { p: ProjectView; labels: ProjectLabels; onOpen: Open }) {
  const v = p.visual?.kind === "formats" ? p.visual : null;
  const [current, setCurrent] = useState(() => v?.items.find((f) => f.id === v.start)?.id ?? v?.items[0]?.id ?? "");
  const [picks, setPicks] = useState(0);
  const f = v?.items.find((x) => x.id === current) ?? null;
  const cap = `pj-cap-${p.id}`;

  return (
    <article data-target-id={p.id} data-domain={p.domain} suppressHydrationWarning className="pj-featured card reveal">
      {v && f ? (
        <div className="pj-featured-media" data-theme="dark" data-domain={p.domain}>
          <div className="pj-stagebox">
            <AmbientVideo
              src={f.mp4}
              poster={f.poster}
              sizes="(min-width: 1024px) 680px, 100vw"
              describedBy={cap}
              playToken={picks}
              labels={{ play: labels.play, pause: labels.pause }}
            />
          </div>
          <p id={cap} className="pj-format-caption" aria-live="polite">
            <span className="mono-label">
              {labels.format} · {f.name}
            </span>
            <span className="block">{f.text}</span>
          </p>
          <div role="group" aria-label={labels.formats} className="pj-formats">
            {v.items.map((x) => (
              <button
                key={x.id}
                type="button"
                aria-pressed={x.id === current}
                onClick={() => {
                  if (x.id === current) return;
                  setCurrent(x.id);
                  setPicks((n) => n + 1);
                }}
                className="pj-format"
              >
                <span className="pj-format-thumb">
                  <Image src={x.poster} alt="" fill sizes="(min-width: 1024px) 110px, 31vw" />
                </span>
                <span className="pj-format-name">{x.name}</span>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="pj-featured-body">
        <p className="mono-label text-muted">{labels.featured}</p>
        <div className="mt-4">
          <Meta p={p} />
        </div>
        <h3 className="mt-3 text-[clamp(2rem,4vw,2.9rem)] leading-[1.04] text-fg">{p.name}</h3>
        <p className="mt-2 text-[17px] font-semibold leading-snug text-fg md:text-[19px]">{p.oneLiner}</p>
        {p.highlights.length ? (
          <ul className="pj-points mt-5" aria-label={labels.highlights}>
            {p.highlights.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        ) : null}
        <StackChips p={p} className="mt-6" label={labels.stack} />
        <ProjectLinks p={p} labels={labels} className="mt-6">
          <CaseButton p={p} labels={labels} onOpen={onOpen} />
        </ProjectLinks>
        <NoScriptCase p={p} labels={labels} />
      </div>
    </article>
  );
}

/** A card: the dark visual on top (edge to edge), then what the project is, its figures, its stack and its links. */
function Card({ p, labels, lang, onOpen, delay }: { p: ProjectView; labels: ProjectLabels; lang: Locale; onOpen: Open; delay: number }) {
  const major = p.tier === "major";
  const cap = `pj-cap-${p.id}`;
  return (
    <article
      data-target-id={p.id}
      data-domain={p.domain}
      data-tier={p.tier}
      suppressHydrationWarning
      className="pj-card card reveal"
      style={{ ["--rd" as string]: `${delay}ms` }}
    >
      {p.visual ? (
        <div className="pj-media" data-theme="dark" data-domain={p.domain} data-kind={p.visual.kind}>
          <CardVisual p={p} labels={labels} captionId={cap} sizes={major ? "(min-width: 1024px) 590px, 100vw" : "(min-width: 1024px) 380px, (min-width: 768px) 50vw, 100vw"} />
        </div>
      ) : null}
      <div className="pj-body">
        <VisualCaption p={p} labels={labels} id={cap} />
        <Meta p={p} />
        <h3 className={`mt-3 leading-[1.1] text-fg ${major ? "text-[clamp(1.6rem,2.6vw,2.05rem)]" : "text-[22px]"}`}>{p.name}</h3>
        <p className={`mt-1.5 font-semibold leading-snug text-fg ${major ? "text-[16.5px]" : "text-[15px]"}`}>{p.oneLiner}</p>
        <Figures p={p} lang={lang} labels={labels} className="mt-5" compact={!major} />
        <p className={`mt-4 leading-relaxed text-muted ${major ? "text-[15px]" : "text-[14.5px]"}`}>{p.problem}</p>
        <StackChips p={p} className="mt-5" label={labels.stack} max={major ? undefined : 4} />
        <ProjectLinks p={p} labels={labels} className="pj-actions">
          <CaseButton p={p} labels={labels} onOpen={onOpen} />
        </ProjectLinks>
        <NoScriptCase p={p} labels={labels} />
      </div>
    </article>
  );
}

/**
 * The projects as a showcase, by relevance: the featured one across the width, the two major ones as large cards
 * under it, the rest in a grid. Every card links to its repository and site and opens its case in a dialog. When the
 * agent asks to open a project, the page goes to its card and lights it up (the dialog stays closed: the agent's
 * console keeps the focus).
 */
export function ProjectsShowcase({ items, labels, lang }: { items: ProjectView[]; labels: ProjectLabels; lang: Locale }) {
  const [open, setOpen] = useState<ProjectId | null>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => onUI("open_project", (a) => window.setTimeout(() => dispatchUI({ type: "highlight", targetId: a.projectId }), 0)), []);

  const onOpen: Open = (id, el) => {
    opener.current = el;
    setOpen(id);
  };
  const close = () => setOpen(null);
  // back to the button that opened the case, once the dialog has gone (while it is open the page is inert)
  useEffect(() => {
    if (open || !opener.current) return;
    opener.current.focus({ preventScroll: true });
    opener.current = null;
  }, [open]);

  const featured = items.filter((p) => p.tier === "featured");
  const major = items.filter((p) => p.tier === "major");
  const more = items.filter((p) => p.tier === "more");
  const current = items.find((p) => p.id === open) ?? null;

  return (
    <div className="wrap">
      {featured.map((p) => (
        <Featured key={p.id} p={p} labels={labels} onOpen={onOpen} />
      ))}
      {major.length ? (
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          {major.map((p, i) => (
            <Card key={p.id} p={p} labels={labels} lang={lang} onOpen={onOpen} delay={i * 80} />
          ))}
        </div>
      ) : null}
      {more.length ? (
        <>
          <p className="eyebrow mt-16 md:mt-20">{labels.more}</p>
          <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {more.map((p, i) => (
              <Card key={p.id} p={p} labels={labels} lang={lang} onOpen={onOpen} delay={(i % 3) * 80} />
            ))}
          </div>
        </>
      ) : null}
      {current ? (
        <Suspense fallback={null}>
          <ProjectCase p={current} labels={labels} lang={lang} onClose={close} />
        </Suspense>
      ) : null}
    </div>
  );
}
