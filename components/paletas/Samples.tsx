import { SectionHeader } from "@/components/sections/SectionHeader";
import Image from "next/image";
import { Glyph, type GlyphName, StackIcon, stackColor } from "@/components/ui/icons";
import { profile, refLabels, refTone } from "@/content/profile";
import { copy } from "@/lib/copy";
import { formatMetric, isSkill } from "@/lib/metrics";
import type { RefId, StackId } from "@/content/types";
import { brandOf, logoSrc } from "@/lib/assets";
import { brandStyle } from "@/lib/brand";

/**
 * The same content under every palette (the /paletas page): the site's real classes and tokens
 * (.btn, .badge, .chip, .card, .eyebrow, .name-mark, .link-draw, .mac-window, .band-dark; the page
 * adds the real footer), so what each palette shows is what the site would get. Server-rendered once; the
 * palette only changes the tokens around it.
 */

const arrow = (
  <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M3.5 8h9M8.5 4l4 4-4 4" />
  </svg>
);
const down = (
  <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M8 3v9M4.5 8.5 8 12l3.5-3.5M3.5 13.5h9" />
  </svg>
);

function Label({ children }: { children: string }) {
  return <p className="mono-label mb-4">{children}</p>;
}

/** The tagline in ink, its «automatizados» in the accent (as in the hero). */
function Tagline() {
  const parts = profile.tagline.es.split(/(automat\p{L}*)/iu);
  return (
    <p className="max-w-[24ch] font-display text-[clamp(1.5rem,2.6vw,2rem)] font-semibold leading-[1.12] tracking-[-0.03em] text-fg">
      {parts.map((p, i) => (i % 2 ? <span key={i} className="text-[var(--accent)]">{p}</span> : p))}
    </p>
  );
}

function Hero() {
  const [now, ...rest] = profile.availability.es.split(" · ");
  return (
    <section className="pl-sec" aria-labelledby="muestra-hero">
      <div className="wrap">
        <Label>Hero</Label>
        <h2 id="muestra-hero" className="text-[clamp(2.75rem,7vw,5rem)] leading-[0.98] tracking-[-0.03em] text-fg">
          {profile.name}
          <span className="name-mark" aria-hidden />
        </h2>
        <p className="mt-4 text-[14px] leading-snug md:text-[15px]">
          <span className="pulse-dot mr-2" style={{ background: "var(--success)" }} aria-hidden />
          <span className="font-medium text-fg">{now}</span>
          <span className="text-muted"> · {rest.join(" · ")}</span>
        </p>
        <div className="mt-7">
          <Tagline />
          <p className="mt-4 max-w-[62ch] text-[16px] leading-relaxed text-fg md:text-[17px]">{profile.summary.es}</p>
          <div className="mt-7 flex flex-wrap items-center gap-2">
            <a href="#muestra-proyecto" className="btn btn-primary">
              Ver proyectos {arrow}
            </a>
            <a href="#muestra-proyecto" className="btn btn-secondary">
              Descargar CV {down}
            </a>
            <a href="#muestra-contacto" className="group ml-2 inline-flex items-center gap-1.5 text-[15px] font-medium text-[var(--accent)]">
              <span className="link-draw">Escríbeme</span>
              <span className="link-nudge">{arrow}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Project card (MotionForge, a trading project: illustrative data)    */
/* ------------------------------------------------------------------ */

/** A deterministic walk: the same curve under every palette. */
function curve(seed: number, n: number, drift: number, vol: number) {
  let s = seed;
  let v = 0;
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    s = (s * 16807) % 2147483647;
    v += drift + ((s / 2147483647) * 2 - 1) * vol;
    out.push(v);
  }
  return out;
}
function Chart() {
  const W = 400;
  const H = 170;
  const pad = { l: 8, r: 8, t: 22, b: 26 };
  const strategy = curve(7, 84, 0.55, 2.6);
  const bench = curve(11, 84, 0.25, 1.6);
  const all = [...strategy, ...bench];
  const lo = Math.min(...all);
  const hi = Math.max(...all);
  const x = (i: number) => pad.l + (i / (strategy.length - 1)) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - (v - lo) / (hi - lo)) * (H - pad.t - pad.b);
  const line = (vs: number[]) => vs.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("");
  const area = `${line(strategy)}L${x(strategy.length - 1).toFixed(1)} ${H - pad.b}L${pad.l} ${H - pad.b}Z`;
  const last = strategy.length - 1;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-full w-full" role="img" aria-label="Curva de capital de la estrategia frente al índice, de 2019 a 2026 (datos ilustrativos)">
      <defs>
        <linearGradient id="pl-area" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--cyan)", stopOpacity: 0.32 }} />
          <stop offset="1" style={{ stopColor: "var(--cyan)", stopOpacity: 0 }} />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75].map((f) => (
        <line key={f} x1={pad.l} x2={W - pad.r} y1={pad.t + f * (H - pad.t - pad.b)} y2={pad.t + f * (H - pad.t - pad.b)} stroke="var(--line)" strokeWidth="1" />
      ))}
      <line x1={pad.l} x2={W - pad.r} y1={H - pad.b} y2={H - pad.b} stroke="var(--line-strong)" strokeWidth="1" />
      <path d={area} fill="url(#pl-area)" />
      <path d={line(bench)} fill="none" stroke="rgb(var(--fg-rgb) / 0.4)" strokeWidth="1.5" strokeDasharray="4 4" />
      <path d={line(strategy)} fill="none" stroke="var(--cyan)" strokeWidth="2" strokeLinejoin="round" />
      <circle cx={x(last)} cy={y(strategy[last])} r="4.5" fill="var(--orange)" />
      <text x={pad.l} y={H - 8} className="pl-axis">
        2019
      </text>
      <text x={W - pad.r} y={H - 8} textAnchor="end" className="pl-axis">
        2026
      </text>
      <text x={pad.l} y={14} className="pl-axis">
        estrategia vs. índice
      </text>
    </svg>
  );
}

function Chip({ id, label }: { id?: StackId; label: string }) {
  return (
    <li className="chip" data-domain={id ? profile.stack.find((s) => s.id === id)?.domain : undefined}>
      {id ? (
        <span style={{ color: stackColor(id) }} className="inline-flex">
          <StackIcon id={id} className="size-3.5" />
        </span>
      ) : null}
      {label}
    </li>
  );
}

/** The trading project's card, as Projects draws it (.pj-card: the dark visual on top, then its real data); only the chart is illustrative. */
const QUANT = profile.projects.find((p) => p.id === "quant-vol-stack")!;

function Project() {
  const p = QUANT;
  return (
    <article id="muestra-proyecto" className="pj-card card" data-domain={p.domain} data-tier="major" aria-labelledby="muestra-proyecto-t">
      <div className="pj-media" data-theme="dark" data-domain={p.domain}>
        <div className="flex h-full items-center px-5 pt-3 pb-2">
          <Chart />
        </div>
      </div>
      <div className="pj-body">
        <p className="pj-meta">
          <span className="badge">
            <i className="pj-dot" aria-hidden />
            {copy.status[p.status].es}
          </span>
          {p.kicker ? <span>{p.kicker.es}</span> : null}
        </p>
        <h3 id="muestra-proyecto-t" className="mt-3 text-[clamp(1.6rem,2.6vw,2.05rem)] leading-[1.1] text-fg">
          {p.name.es}
        </h3>
        <p className="mt-1.5 text-[16.5px] font-semibold leading-snug text-fg">{p.oneLiner.es}</p>
        <dl className="pj-figures mt-5" aria-label="Cifras">
          {(p.metrics ?? []).map((m) => (
            <div key={m.label.es}>
              <dt>{m.label.es}</dt>
              <dd className="tabular">{formatMetric(m, "es")}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-[15px] leading-relaxed text-muted">{p.problem.es}</p>
        <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Stack">
          {p.stack.map((r) =>
            isSkill(r) ? <Chip key={r} id={r} label={profile.stack.find((x) => x.id === r)!.label.es} /> : <Chip key={r.label} label={r.label} />,
          )}
        </ul>
        <div className="pj-actions flex flex-wrap items-center gap-2">
          <a href="#muestra-proyecto" className="btn btn-secondary btn-sm">
            GitHub&nbsp;↗
          </a>
          <a href="#muestra-proyecto" className="pj-open btn btn-sm">
            Ver el caso
            <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M6 3.5 10.5 8 6 12.5" />
            </svg>
          </a>
        </div>
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* Skills: a fragment of the network (real data: content/profile.ts)  */
/* ------------------------------------------------------------------ */

/**
 * As the Skills network draws it (its .net-node / .net-disc / .net-label, on the section's ground): skills in
 * their domain's colour, then the projects that use them, then where they were used at work, with one forward
 * pass lit. A still fragment: the real one is 3D and moves.
 */
const SKILLS: StackId[] = ["llm-apis", "claude-code", "n8n", "python", "sales", "nextjs"];
const PROJECTS: { id: RefId; glyph: GlyphName }[] = [
  { id: "job-hunt-copilot", glyph: "briefcase" },
  { id: "mail-autopilot", glyph: "mail" },
  { id: "cooling-agent", glyph: "fan" },
];
const WORK: RefId[] = ["prophero", "grupo-lalala"];
const LIT = { skill: "llm-apis", project: "mail-autopilot" };
const NW = 400;
const NH = 340;

async function Network() {
  const col = [56, 214, 350];
  const ys = (n: number, top: number, bottom: number) => Array.from({ length: n }, (_, i) => (n === 1 ? (top + bottom) / 2 : top + (i * (bottom - top)) / (n - 1)));
  const skills = SKILLS.map((id) => profile.stack.find((s) => s.id === id)!);
  const sy = ys(skills.length, 34, 286);
  const py = ys(PROJECTS.length, 80, 240);
  const wy = ys(WORK.length, 110, 210);
  const at = (id: string): [number, number] | null => {
    const p = PROJECTS.findIndex((x) => x.id === id);
    if (p >= 0) return [col[1], py[p]];
    const w = WORK.indexOf(id as RefId);
    return w >= 0 ? [col[2], wy[w]] : null;
  };
  const edges: { x1: number; y1: number; x2: number; y2: number; lit: boolean }[] = [];
  skills.forEach((s, i) => {
    for (const u of s.usedIn) {
      const id = typeof u === "string" ? u : u.id;
      const to = at(id);
      if (to) edges.push({ x1: col[0], y1: sy[i], x2: to[0], y2: to[1], lit: s.id === LIT.skill && id === LIT.project });
    }
  });
  const work = await Promise.all(
    WORK.map(async (id) => {
      const tone = refTone[id];
      const brand = "brand" in tone ? tone.brand : null;
      return { id, label: refLabels[id].es, logo: brand ? logoSrc(brand.logo) : null, monogram: brand?.monogram ?? null, style: brand ? brandStyle(await brandOf(brand)) : undefined };
    }),
  );
  const pos = (x: number, y: number) => ({ left: `${(x / NW) * 100}%`, top: `${(y / NH) * 100}%` });
  return (
    <div className="net pl-net" role="img" aria-label="Fragmento de la red de skills: habilidades, proyectos donde se usan y trabajos; encendido el camino APIs de LLMs → Correo en piloto automático">
      <svg viewBox={`0 0 ${NW} ${NH}`} preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden>
        {edges
          .sort((p, q) => Number(p.lit) - Number(q.lit))
          .map((e, i) => (
            <line key={i} x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2} stroke={e.lit ? "var(--cyan)" : "var(--line-strong)"} strokeWidth={e.lit ? 2 : 1} vectorEffect="non-scaling-stroke" />
          ))}
      </svg>
      {skills.map((s, i) => (
        <span key={s.id} className={`net-node ${s.id === LIT.skill ? "is-lit is-active" : ""}`} data-domain={s.domain} style={pos(col[0], sy[i])} aria-hidden>
          <span className="net-disc" style={{ color: stackColor(s.id) }}>
            <StackIcon id={s.id} className="size-7" />
          </span>
          <span className="net-label">{s.label.es}</span>
        </span>
      ))}
      {PROJECTS.map((p, i) => {
        const tone = refTone[p.id];
        return (
          <span key={p.id} className={`net-node net-ref ${p.id === LIT.project ? "is-lit" : ""}`} data-domain={"domain" in tone ? tone.domain : undefined} style={pos(col[1], py[i])} aria-hidden>
            <span className="net-disc">
              <Glyph name={p.glyph} className="size-7" />
            </span>
            <span className="net-label">{refLabels[p.id].es}</span>
          </span>
        );
      })}
      {work.map((w, i) => (
        <span key={w.id} className={`net-node net-ref brand ${w.logo ? "net-logo" : ""}`} style={{ ...w.style, ...pos(col[2], wy[i]) }} aria-hidden>
          <span className="net-disc" data-mono={!w.logo ? (w.monogram ?? undefined) : undefined}>
            {w.logo ? <Image src={w.logo} alt="" width={52} height={52} sizes="64px" className="size-full rounded-full object-contain" /> : null}
          </span>
          <span className="net-label">{w.label}</span>
        </span>
      ))}
    </div>
  );
}

const DOMAINS = profile.domains.map((d) => ({ id: d.id, label: d.label.es }));

function Skills() {
  return (
    <article className="py-6 lg:px-2" aria-labelledby="muestra-skills-t">
      <h3 id="muestra-skills-t" className="text-[22px] leading-tight text-fg">
        Skills, en red
      </h3>
      <p className="mt-2 text-[15px] leading-relaxed text-muted">Cada skill, en el color de su dominio y unida a donde la usé.</p>
      <div className="mt-8">
        <Network />
      </div>
      <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="Dominios">
        {DOMAINS.map((d) => (
          <li key={d.id} className="badge" data-domain={d.id}>
            {d.label}
          </li>
        ))}
      </ul>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* Components: buttons, links, chips, states, a block of code          */
/* ------------------------------------------------------------------ */

const STATES = [
  { k: "success", t: "Correo enviado: el resumen llegó a la bandeja a las 8:00." },
  { k: "warning", t: "Faltan datos de 2 sesiones (festivos): el informe las omite." },
  { k: "error", t: "La API de Greenhouse no respondió; se reintenta en 5 min." },
] as const;

function Components() {
  return (
    <section className="pl-sec" aria-labelledby="muestra-componentes">
      <div className="wrap grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-2 lg:gap-12">
        <div>
          <Label>Botones, enlaces, chips y estados</Label>
          <h2 id="muestra-componentes" className="sr-only">
            Componentes
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className="btn btn-primary">
              Botón principal
            </button>
            <button type="button" className="btn btn-secondary">
              Secundario
            </button>
            <button type="button" className="btn btn-primary btn-sm">
              Pequeño
            </button>
            <button type="button" className="btn btn-secondary btn-sm">
              Pequeño
            </button>
          </div>
          <p className="mt-6 max-w-[56ch] text-[16px] leading-relaxed text-fg">
            Un párrafo con un{" "}
            <a href="#muestra-componentes" className="text-[var(--accent)] underline decoration-1 underline-offset-[3px]">
              enlace en el texto
            </a>{" "}
            y otro que solo se subraya al pasar:{" "}
            <a href="#muestra-componentes" className="link-draw text-[var(--accent)]">
              ver el repositorio
            </a>
            . <span className="text-muted">El texto atenuado acompaña,</span> <span className="text-dim">y las etiquetas cierran.</span>
          </p>
          <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="Stack">
            {(["python", "n8n", "llm-apis", "claude-code", "nextjs", "supabase", "sql", "automation"] as StackId[]).map((id) => (
              <Chip key={id} id={id} label={profile.stack.find((s) => s.id === id)!.label.es} />
            ))}
          </ul>
          <ul className="mt-6 grid gap-2">
            {STATES.map((s) => (
              <li key={s.k} className="flex items-start gap-3 rounded-[12px] px-4 py-3 text-[14px] leading-snug" style={{ background: `rgb(var(--${s.k}-rgb) / 0.1)` }}>
                <span className="mt-1 size-2 flex-none rounded-full" style={{ background: `var(--${s.k})` }} aria-hidden />
                <span>
                  <b className="font-semibold" style={{ color: `var(--${s.k}-text)` }}>
                    {s.k === "success" ? "Éxito" : s.k === "warning" ? "Aviso" : "Error"}.
                  </b>{" "}
                  <span className="text-fg">{s.t}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <Label>Bloque de código</Label>
          <div className="mac-window">
            <div className="mac-bar">
              <span className="mac-dot" style={{ background: "var(--error)" }} />
              <span className="mac-dot" style={{ background: "var(--warning)" }} />
              <span className="mac-dot" style={{ background: "var(--success)" }} />
              <span className="ml-2">motionforge — zsh</span>
            </div>
            <pre className="pl-code">
              <code>
                <span style={{ color: "var(--muted)" }}>$ </span>motionforge backtest <span style={{ color: "var(--cyan-text)" }}>--estrategia</span> momentum <span style={{ color: "var(--cyan-text)" }}>--desde</span> 2019{"\n"}
                <span style={{ color: "var(--muted)" }}>▸ Cargando 1.764 sesiones…</span> listo{"\n"}
                <span style={{ color: "var(--muted)" }}>▸</span> 12 estrategias · 3 mercados · <span style={{ color: "var(--orange-text)" }}>0,8 s</span>{"\n"}
                <span style={{ color: "var(--success-text)" }}>✓ Informe:</span> informes/momentum-2019.html{"\n"}
                <span style={{ color: "var(--warning-text)" }}>! 2 sesiones sin datos</span> <span style={{ color: "var(--muted)" }}>(festivos)</span>
                {"\n\n"}
                <span style={{ color: "var(--purple-text)" }}>def</span> <span style={{ color: "var(--blue-text)" }}>señal</span>(precios, ventana=<span style={{ color: "var(--orange-text)" }}>20</span>):{"\n"}
                {"    "}media = precios.rolling(ventana).mean(){"\n"}
                {"    "}
                <span style={{ color: "var(--purple-text)" }}>return</span> (precios &gt; media).astype(<span style={{ color: "var(--green-text)" }}>int</span>)
              </code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}

function ContactBand() {
  return (
    <section id="muestra-contacto" className="band-dark pl-sec" aria-labelledby="muestra-contacto-t">
      <div className="wrap">
        <p className="eyebrow">contacto</p>
        <h2 id="muestra-contacto-t" className="mt-3 text-[clamp(2.25rem,5.2vw,3.9rem)] leading-[1.04] text-fg">
          ¿Hablamos?
        </h2>
        <p className="mt-4 max-w-[52ch] text-[17px] leading-relaxed text-muted">La banda de contacto y el pie son oscuros en los dos temas: toman los tokens oscuros de la paleta.</p>
        <div className="mt-7 flex flex-wrap gap-2">
          <a href="#muestra-contacto" className="btn btn-primary">
            Reservar 15 min
          </a>
          <a href="#muestra-contacto" className="btn btn-secondary">
            Copiar correo
          </a>
          <a href="#muestra-contacto" className="group ml-2 inline-flex items-center gap-1.5 text-[15px] font-medium text-[var(--accent)]">
            <span className="link-draw">LinkedIn</span>
            <span className="link-nudge">{arrow}</span>
          </a>
        </div>
      </div>
    </section>
  );
}

/** The page's own footer is the real one, after <main>: it is the last sample. */
export function Samples() {
  return (
    <div>
      <Hero />
      <section className="section-alt pl-sec" aria-label="Proyectos y habilidades">
        <SectionHeader eyebrow="proyectos y habilidades" title="Sistemas que funcionan solos." intro="Una tarjeta de proyecto, con sus datos reales (el gráfico es ilustrativo), y un fragmento de la red de skills." />
        <div className="wrap mt-10 grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
          <Project />
          <Skills />
        </div>
      </section>
      <Components />
      <ContactBand />
    </div>
  );
}
