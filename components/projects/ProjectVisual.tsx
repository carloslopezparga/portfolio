"use client";

import { askAgent } from "@/lib/agent/store";
import { hasScene, ProjectScene } from "./ProjectScene";
import { AmbientVideo, FilmPlayer } from "./ProjectVideo";
import type { ProjectLabels, ProjectView } from "./types";

const ARROW = (
  <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M3 8h10M9 4l4 4-4 4" />
  </svg>
);

/** A pipeline's stages as a row of steps (they wrap on narrow cards), the last one handing over to the next team. */
function Stages({ steps, to }: { steps: string[]; to: string }) {
  return (
    <ol className="pj-stages">
      {steps.map((s, i) => (
        <li key={s} className={i === steps.length - 1 ? "pj-stage-last" : undefined}>
          {s}
        </li>
      ))}
      <li className="pj-stage-to">
        {ARROW}
        {to}
      </li>
    </ol>
  );
}

/** A question to the agent and the page tools it can answer with; the button asks it for real. */
function Prompt({ question, tools, ask }: { question: string; tools: string[]; ask: string }) {
  return (
    <div className="pj-prompt">
      <p className="pj-prompt-q">{question}</p>
      <p className="pj-prompt-tools mono-label" aria-hidden>
        {tools.map((t) => (
          <span key={t}>{`${t}()`}</span>
        ))}
      </p>
      <button type="button" className="pj-prompt-ask" onClick={() => askAgent(question)}>
        {ask}
        {ARROW}
      </button>
    </div>
  );
}

/**
 * The dark top of a project card: its loop, its film, a diagram in HTML or the scene drawn in code. Everything that
 * moves follows usePrefs (still with reduced motion and on phones) and loads only as the card nears the screen.
 */
export function CardVisual({ p, labels, captionId, sizes }: { p: ProjectView; labels: ProjectLabels; captionId: string; sizes: string }) {
  const v = p.visual;
  if (!v) return null;
  if (v.kind === "loop")
    return <AmbientVideo src={v.mp4} poster={v.poster} sizes={sizes} fit="contain" describedBy={captionId} labels={{ play: labels.play, pause: labels.pause }} />;
  if (v.kind === "film")
    return <FilmPlayer src={v.src} poster={v.poster} title={`${p.name} — ${labels.watch}`} duration={v.duration} sizes={sizes} describedBy={captionId} labels={{ watch: labels.watch }} />;
  if (v.kind === "stages") return <Stages steps={v.steps} to={v.to} />;
  if (v.kind === "prompt") return <Prompt question={v.question} tools={v.tools} ask={labels.ask} />;
  if (v.kind === "scene" && hasScene(p.id)) return <ProjectScene id={p.id} />;
  return null;
}

/** The caption under a card's video: what it shows (it has no words of its own), and where else to watch it. */
export function VisualCaption({ p, labels, id }: { p: ProjectView; labels: ProjectLabels; id: string }) {
  const v = p.visual;
  if (!v || (v.kind !== "loop" && v.kind !== "film")) return null;
  return (
    <p id={id} className="pj-caption">
      {v.text}
      {v.kind === "film" ? (
        <>
          {" "}
          <a href={v.page} target="_blank" rel="noreferrer noopener" className="pj-caption-link">
            {labels.filmPage}&nbsp;↗<span className="sr-only"> ({labels.newTab})</span>
          </a>
        </>
      ) : null}
    </p>
  );
}
