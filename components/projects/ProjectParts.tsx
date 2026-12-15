"use client";

import type { Locale } from "@/content/types";
import { StackIcon, stackColor } from "@/components/ui/icons";
import { CountUp } from "@/components/ui/CountUp";
import type { ProjectLabels, ProjectView } from "./types";

/** The project's real figures (counted up as they come on screen), and where they come from. */
export function Figures({ p, lang, labels, className = "", compact = false }: { p: ProjectView; lang: Locale; labels: ProjectLabels; className?: string; compact?: boolean }) {
  if (!p.metrics.length) return null;
  return (
    <div className={className}>
      <dl className={`pj-figures ${compact ? "pj-figures-sm" : ""}`} aria-label={labels.figures}>
        {p.metrics.map((m) => (
          <div key={m.label}>
            <dt>{m.label}</dt>
            <dd className="tabular">
              <CountUp value={m.value} decimals={m.decimals} prefix={m.prefix} suffix={m.suffix} lang={lang} />
            </dd>
          </div>
        ))}
      </dl>
      {p.metricsNote ? <p className="pj-note">{p.metricsNote}</p> : null}
    </div>
  );
}

/** The stack as chips: the graph's skills with their logo, the other tools as plain labels. */
export function StackChips({ p, className = "", label, max }: { p: ProjectView; className?: string; label: string; max?: number }) {
  const shown = max ? p.stack.slice(0, max) : p.stack;
  const rest = p.stack.length - shown.length;
  return (
    <ul className={`flex flex-wrap gap-1.5 ${className}`} aria-label={label}>
      {shown.map((s) => (
        <li key={s.label} data-domain={s.domain ?? undefined} className="chip">
          {s.id ? (
            <span style={{ color: stackColor(s.id) }}>
              <StackIcon id={s.id} className="size-3.5" />
            </span>
          ) : null}
          {s.label}
        </li>
      ))}
      {rest > 0 ? (
        <li className="chip text-muted" title={p.stack.slice(shown.length).map((s) => s.label).join(", ")}>
          +{rest}
        </li>
      ) : null}
    </ul>
  );
}

const external = (url: string) => url.replace(/^https?:\/\//, "").replace(/\/$/, "");

/** The project's public repository and live site, each in a new tab. */
export function ProjectLinks({ p, labels, className = "", children }: { p: ProjectView; labels: ProjectLabels; className?: string; children?: React.ReactNode }) {
  if (!p.repo && !p.site && !children) return null;
  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      {p.repo ? (
        <a href={p.repo} target="_blank" rel="noreferrer noopener" className="btn btn-secondary btn-sm" title={external(p.repo)}>
          GitHub&nbsp;↗<span className="sr-only"> ({labels.newTab})</span>
        </a>
      ) : null}
      {p.site ? (
        <a href={p.site.url} target="_blank" rel="noreferrer noopener" className="btn btn-secondary btn-sm" title={external(p.site.url)}>
          {p.site.label}&nbsp;↗<span className="sr-only"> ({labels.newTab})</span>
        </a>
      ) : null}
      {children}
    </div>
  );
}

/** Status badge and the short context next to it. */
export function Meta({ p }: { p: ProjectView }) {
  return (
    <p className="pj-meta">
      <span className="badge">
        <i className="pj-dot" aria-hidden />
        {p.status}
      </span>
      {p.kicker ? <span>{p.kicker}</span> : null}
    </p>
  );
}
