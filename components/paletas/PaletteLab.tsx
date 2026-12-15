"use client";

import { type ReactNode, useEffect, useState, useSyncExternalStore } from "react";
import { type Check, checks, passes, ratioText } from "@/lib/contraste";
import {
  DEFAULT_THEME,
  getPalette,
  MODE_PARAM,
  type Mode,
  type ModeTokens,
  type Palette,
  type PaletteId,
  PALETTES,
  paletteCssPretty,
  parseModeParam,
  parsePaletteParam,
  RECOMMENDATION_REASONS,
  RECOMMENDED,
  sitePalette,
} from "@/lib/paletas";

/**
 * The /paletas controls: which palette and which of its two themes the page wears. The choice lives
 * on <html> (`data-paleta`, `data-theme`), where the page's script put it before the first paint, and
 * in the URL (`?paleta=teal&modo=claro`), so a link opens the same view. Nothing is saved: the site's
 * own theme setting is left as it was.
 */

const root = () => document.documentElement;
function subscribe(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(root(), { attributes: true, attributeFilter: ["data-paleta", "data-theme"] });
  return () => mo.disconnect();
}
const SERVER = `${RECOMMENDED}:${getPalette(RECOMMENDED).base}`;
const read = () => `${parsePaletteParam(root().dataset.paleta) ?? RECOMMENDED}:${root().dataset.theme === "light" ? "light" : "dark"}`;

function useSelection() {
  const [id, mode] = useSyncExternalStore(subscribe, read, () => SERVER).split(":") as [PaletteId, Mode];
  return { p: getPalette(id), mode };
}

function select(id: PaletteId, mode: Mode) {
  const d = root();
  d.dataset.paleta = id;
  d.dataset.theme = mode;
  const q = `?paleta=${id}${mode === getPalette(id).base ? "" : `&modo=${MODE_PARAM[mode]}`}`;
  window.history.replaceState(null, "", `${location.pathname}${q}`);
}

const MODE_LABEL: Record<Mode, string> = { dark: "Oscuro", light: "Claro" };
/** in the bar, from 1024 px; the full name is in the sheet */
const SHORT: Record<PaletteId, string> = { actual: "Actual", apple: "Apple", teal: "Grafito", noche: "Noche", oliva: "Oliva", granate: "Granate" };

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // no Clipboard API (an insecure origin, an old browser): the textarea way
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;opacity:0;pointer-events:none";
    document.body.append(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}

/* ------------------------------------------------------------------ */

function Dots({ p }: { p: Palette }) {
  const t = p[p.base];
  return (
    <span className="pl-dots" aria-hidden>
      {[t.bg, t.accent, t.roles.orange[0]].map((c, i) => (
        <i key={i} style={{ background: c }} />
      ))}
    </span>
  );
}

function Bar({ p, mode, onCopy }: { p: Palette; mode: Mode; onCopy: (what: string, text: string) => void }) {
  return (
    <div className="pl-bar">
      <div className="wrap pl-bar-in">
        <fieldset className="pl-group">
          <legend className="sr-only">Paleta</legend>
          {PALETTES.map((x) => (
            <label key={x.id} className="pl-opt" title={x.name}>
              <input type="radio" name="paleta" value={x.id} checked={x.id === p.id} onChange={() => select(x.id, x.base)} />
              <span className="pl-letter" aria-hidden>
                {x.letter}
              </span>
              <span className="hidden sm:inline-flex">
                <Dots p={x} />
              </span>
              <span className="hidden lg:inline" aria-hidden>
                {SHORT[x.id]}
              </span>
              <span className="sr-only">
                {x.letter}, {x.name}
                {x.id === RECOMMENDED ? " (recomendada)" : ""}
              </span>
            </label>
          ))}
        </fieldset>
        <fieldset className="pl-group">
          <legend className="sr-only">Tema</legend>
          {(["dark", "light"] as const).map((m) => (
            <label key={m} className="pl-opt">
              <input type="radio" name="modo" value={m} checked={m === mode} onChange={() => select(p.id, m)} />
              {MODE_LABEL[m]}
              {m === p.base ? <span className="sr-only"> (tema principal)</span> : null}
            </label>
          ))}
        </fieldset>
        <button type="button" className="btn btn-secondary btn-sm ml-auto" onClick={() => onCopy("Enlace", location.href)}>
          Copiar enlace
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

type Swatch = { label: string; v: string; colors: string[] };

function swatchGroups(p: Palette, t: ModeTokens): { title: string; items: Swatch[] }[] {
  const r = t.roles;
  const s = t.states;
  const pair = (label: string, name: string, [fill, text]: readonly [string, string]): Swatch => ({
    label,
    v: fill === text ? `--${name} ${fill}` : `--${name} ${fill} · texto ${text}`,
    colors: fill === text ? [fill] : [fill, text],
  });
  return [
    {
      title: "Base",
      items: [
        { label: "Fondo", v: `--bg ${t.bg}`, colors: [t.bg] },
        { label: "Fondo alterno", v: `--bg-alt ${t.bgAlt}`, colors: [t.bgAlt] },
        { label: "Tarjeta", v: `--card ${t.card}`, colors: [t.card] },
        { label: "Superficie", v: `--surface-2 ${t.surface2}`, colors: [t.surface2] },
        { label: "Borde", v: `--line ${t.line} · fuerte ${t.lineStrong}`, colors: [t.line, t.lineStrong] },
        { label: "Tarjeta de proyecto", v: `--project-card ${p.projectCard}`, colors: [p.projectCard] },
      ],
    },
    {
      title: "Texto",
      items: [
        { label: "Texto", v: `--fg ${t.fg}`, colors: [t.fg] },
        { label: "Texto atenuado", v: `--muted ${t.muted}`, colors: [t.muted] },
        { label: "Etiquetas", v: `--dim ${t.dim}`, colors: [t.dim] },
      ],
    },
    {
      title: "Acentos",
      items: [
        { label: "Acento principal", v: `--accent ${t.accent} (enlaces, foco)`, colors: [t.accent] },
        { label: "Botón principal", v: `--btn ${t.btn} · texto ${t.btnFg}`, colors: [t.btn, t.btnFg] },
        pair("Acento secundario (marcas)", "orange", r.orange),
      ],
    },
    {
      title: "Dominios",
      items: [pair("IA", "orange", r.orange), pair("Automatización", "cyan", r.cyan), pair("Datos", "blue", r.blue), pair("Operaciones", "purple", r.purple), pair("Software", "green", r.green)],
    },
    { title: "Estados", items: [pair("Éxito", "success", s.success), pair("Aviso", "warning", s.warning), pair("Error", "error", s.error)] },
  ];
}

function Swatches({ p, mode }: { p: Palette; mode: Mode }) {
  return (
    <div className="space-y-8">
      {swatchGroups(p, p[mode]).map((g) => (
        <div key={g.title}>
          <h4 className="mono-label mb-3">{g.title}</h4>
          <dl className="pl-swatches">
            {g.items.map((s) => (
              <div key={s.label} className="pl-sw">
                <span className="pl-sw-chip" aria-hidden>
                  {s.colors.map((c, i) => (
                    <span key={i} style={{ background: c }} />
                  ))}
                </span>
                <div className="min-w-0">
                  <dt>{s.label}</dt>
                  <dd>{s.v}</dd>
                </div>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */

function tightest(list: Check[]) {
  return list.reduce((a, b) => (b.ratio - b.min < a.ratio - a.min ? b : a));
}

function Contrast({ p, mode }: { p: Palette; mode: Mode }) {
  const list = checks(p, mode);
  const ok = list.filter(passes).length;
  const t = tightest(list);
  const other: Mode = mode === "dark" ? "light" : "dark";
  const otherList = checks(p, other);
  return (
    <div>
      <p className="text-[15px] leading-relaxed text-fg">
        <span className="font-semibold">
          {ok} de {list.length} pares cumplen AA
        </span>{" "}
        en {MODE_LABEL[mode].toLowerCase()} (texto ≥ 4,5:1; anillo de foco ≥ 3:1). El más justo: {t.label.toLowerCase()}, {ratioText(t.ratio)}.
      </p>
      <p className="mt-1 text-[14px] text-muted">
        En {MODE_LABEL[other].toLowerCase()}: {otherList.filter(passes).length} de {otherList.length}.
      </p>
      <details className="pl-details mt-4">
        <summary>Ver los {list.length} pares</summary>
        <div className="mt-3 overflow-x-auto">
          <table className="pl-table">
            <thead>
              <tr>
                <th scope="col">Par</th>
                <th scope="col">Colores</th>
                <th scope="col">Contraste</th>
              </tr>
            </thead>
            <tbody>
              {list.map((c, i) => (
                <tr key={i}>
                  <td className="text-fg">{c.label}</td>
                  <td>
                    <span className="inline-flex items-center gap-2">
                      <span className="pl-pair" style={{ color: c.fg, background: c.bg }} aria-hidden>
                        Aa
                      </span>
                      <span className="font-mono text-[12px] text-muted">
                        {c.fg} / {c.bg}
                      </span>
                    </span>
                  </td>
                  <td className="tabular text-fg">
                    {ratioText(c.ratio)} {passes(c) ? <span className="text-[var(--success-text)]">✓</span> : <span className="text-[var(--error-text)]">✗</span>}
                    <span className="sr-only">{passes(c) ? " cumple" : " no cumple"}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function Sheet({ p, mode, onCopy }: { p: Palette; mode: Mode; onCopy: (what: string, text: string) => void }) {
  const json = JSON.stringify({ id: p.id, name: p.name, base: p.base, projectCard: p.projectCard, light: p.light, dark: p.dark }, null, 2);
  return (
    <section id="ficha" className="pl-sec" aria-labelledby="ficha-t">
      <div className="wrap">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
          <div>
            <p className="mono-label">Paleta {p.letter} de 6</p>
            <h2 id="ficha-t" className="mt-2 text-[clamp(2rem,4vw,2.75rem)] leading-[1.05] tracking-[-0.02em] text-fg">
              {p.letter} · {p.name}
            </h2>
            {p.id === RECOMMENDED ? (
              <p className="mt-3">
                <span className="badge" style={{ color: "var(--success-text)", background: "rgb(var(--success-rgb) / 0.1)" }}>
                  Recomendada para probar primero
                </span>
              </p>
            ) : null}
            <p className="mt-4 max-w-[52ch] text-[17px] leading-relaxed text-fg">{p.idea}</p>
            <dl className="mt-6 space-y-3 text-[15px] leading-relaxed">
              <div>
                <dt className="mono-label">Tema principal</dt>
                <dd className="text-fg">
                  {MODE_LABEL[p.base]}; el {MODE_LABEL[p.base === "dark" ? "light" : "dark"].toLowerCase()} es el del interruptor de tema.
                </dd>
              </div>
              <div>
                <dt className="mono-label">Acento principal</dt>
                <dd className="text-fg">{p.accents.primary}</dd>
              </div>
              <div>
                <dt className="mono-label">Acento secundario</dt>
                <dd className="text-fg">{p.accents.secondary}</dd>
              </div>
              <div>
                <dt className="mono-label">A tener en cuenta</dt>
                <dd className="text-muted">{p.tradeoff}</dd>
              </div>
            </dl>
            <div className="mt-7 flex flex-wrap gap-2">
              <button type="button" className="btn btn-primary btn-sm" onClick={() => onCopy("CSS", paletteCssPretty(p))}>
                Copiar tokens (CSS)
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => onCopy("JSON", json)}>
                Copiar JSON
              </button>
            </div>
            <p className="mt-5 text-[14px] leading-relaxed text-muted">
              Para aplicarla a toda la web: <code className="pl-kbd">SITE_PALETTE = &quot;{p.id}&quot;</code> en <code className="pl-kbd">lib/paletas.ts</code>. Es el único cambio.
            </p>
            <div className="mt-8 border-t border-[var(--line)] pt-6">
              <h3 className="mono-label mb-3">Contraste</h3>
              <Contrast p={p} mode={mode} />
            </div>
          </div>
          <div>
            <h3 className="sr-only">Colores en {MODE_LABEL[mode].toLowerCase()}</h3>
            <Swatches p={p} mode={mode} />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

/** The six side by side, each in its own colours (not the page's), as a second way to choose. */
function Tiles({ current }: { current: PaletteId }) {
  return (
    <div className="pl-tiles">
      {PALETTES.map((p) => {
        const t = p[p.base];
        return (
          <button
            key={p.id}
            type="button"
            className="pl-tile"
            aria-pressed={p.id === current}
            style={{ background: t.bg, color: t.fg }}
            onClick={() => {
              select(p.id, p.base);
              document.getElementById("ficha")?.scrollIntoView({ block: "start" });
            }}
          >
            <span className="flex items-center justify-between gap-3">
              <span className="font-mono text-[13px]" style={{ color: t.muted }}>
                {p.letter} · {MODE_LABEL[p.base].toLowerCase()}
              </span>
              {p.id === RECOMMENDED ? (
                <span className="font-mono text-[12px]" style={{ color: t.states.success[1] }}>
                  recomendada
                </span>
              ) : null}
            </span>
            <span className="pl-tile-name">
              {p.name}
              <span aria-hidden className="ml-[0.12em] inline-block size-[0.3em] align-baseline" style={{ background: t.roles.orange[0] }} />
            </span>
            <span className="text-[14px] leading-snug" style={{ color: t.muted }}>
              Convierto operaciones manuales en sistemas <span style={{ color: t.accent }}>automatizados</span>.
            </span>
            <span className="mt-auto flex items-center gap-2 pt-1">
              <span className="pl-tile-btn" style={{ background: t.btn, color: t.btnFg }}>
                Ver proyectos
              </span>
              <span className="pl-tile-btn" style={{ background: p.projectCard, color: "#ffffff" }}>
                Proyecto
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

function Recommendation() {
  const p = getPalette(RECOMMENDED);
  const main = checks(p, p.base);
  const t = tightest(main);
  const legibility = {
    title: "Legibilidad",
    text: `Es la oscura con más margen: sus ${main.length} pares pasan AA, el texto queda a ${ratioText(main[0].ratio)} y el par más justo (${t.label.toLowerCase()}) a ${ratioText(t.ratio)}.`,
  };
  const reasons = [RECOMMENDATION_REASONS[0], legibility, ...RECOMMENDATION_REASONS.slice(1)];
  return (
    <div className="card p-6 md:p-8">
      <p className="mono-label">Recomendada para probar primero · es solo una recomendación</p>
      <h3 className="mt-2 text-[24px] leading-tight text-fg">
        {p.letter} · {p.name}
      </h3>
      <div className="mt-5 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {reasons.map((r) => (
          <div key={r.title}>
            <h4 className="text-[15px] font-semibold text-fg">{r.title}</h4>
            <p className="mt-1.5 text-[14px] leading-relaxed text-muted">{r.text}</p>
          </div>
        ))}
      </div>
      <p className="mt-6 text-[14px] leading-relaxed text-muted">
        {sitePalette
          ? `Aplicada a toda la web: la ${sitePalette.letter} · ${sitePalette.name}. Para volver a la de antes, SITE_PALETTE = null en lib/paletas.ts.`
          : "Ninguna está aplicada: la web sigue con la paleta de hoy hasta que se elija una."}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */

export function PaletteLab({ children }: { children: ReactNode }) {
  const { p, mode } = useSelection();
  const [status, setStatus] = useState("");

  useEffect(() => {
    const d = root();
    // the script before the first paint has normally done this; if not (a client navigation), the URL decides
    if (!d.dataset.paleta) {
      const q = new URLSearchParams(location.search);
      const id = parsePaletteParam(q.get("paleta")) ?? RECOMMENDED;
      d.dataset.paleta = id;
      d.dataset.theme = parseModeParam(q.get("modo")) ?? getPalette(id).base;
    }
    return () => {
      // leaving the page: the site's own theme again
      delete d.dataset.paleta;
      let t: string | null = null;
      try {
        t = localStorage.getItem("theme");
      } catch {}
      d.dataset.theme = t === "light" || t === "dark" ? t : DEFAULT_THEME;
    };
  }, []);

  useEffect(() => {
    if (!status) return;
    const id = window.setTimeout(() => setStatus(""), 2400);
    return () => window.clearTimeout(id);
  }, [status]);

  const onCopy = async (what: string, text: string) => {
    setStatus((await copyText(text)) ? `${what} copiado.` : `No se pudo copiar el ${what.toLowerCase()}.`);
  };

  return (
    <>
      <Bar p={p} mode={mode} onCopy={onCopy} />
      <section className="pl-sec" aria-labelledby="seis-t">
        <div className="wrap space-y-6">
          <h2 id="seis-t" className="mono-label">
            Las seis, de un vistazo (cada una en su tema principal)
          </h2>
          <Tiles current={p.id} />
          <Recommendation />
        </div>
      </section>
      <Sheet p={p} mode={mode} onCopy={onCopy} />
      {children}
      <p role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-5 z-50 mx-auto w-fit">
        {status ? <span className="block rounded-full bg-[var(--fg)] px-4 py-2 text-[14px] font-medium text-[var(--bg)] shadow-lg">{status}</span> : null}
      </p>
    </>
  );
}
