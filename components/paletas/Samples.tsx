import { SectionHeader } from "@/components/sections/SectionHeader";
import { StackIcon, stackColor } from "@/components/ui/icons";
import { profile } from "@/content/profile";
import type { StackId } from "@/content/types";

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
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label="Curva de capital de la estrategia frente al índice, de 2019 a 2026 (datos ilustrativos)">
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

const PROJECT_STACK: { id?: StackId; label: string }[] = [{ id: "python", label: "Python" }, { label: "pandas" }, { id: "sql", label: "SQL" }, { id: "nextjs", label: "Next.js" }, { id: "claude-code", label: "Claude Code" }];

function Chip({ id, label }: { id?: StackId; label: string }) {
  return (
    <li className="chip">
      {id ? (
        <span style={{ color: stackColor(id) }} className="inline-flex" data-domain={profile.stack.find((s) => s.id === id)?.domain}>
          <StackIcon id={id} className="size-3.5" />
        </span>
      ) : null}
      {label}
    </li>
  );
}

function Project() {
  return (
    <article id="muestra-proyecto" className="card overflow-hidden" aria-labelledby="muestra-proyecto-t">
      {/* the illustration, full bleed at the top: dark in both themes, like the project cards (the dark band's tokens, on the card's colour) */}
      <div className="band-dark" style={{ background: "var(--project-card)", boxShadow: "none" }}>
        <div className="px-5 pt-5 pb-3">
          <Chart />
        </div>
      </div>
      <div className="p-6">
        <div className="flex flex-wrap gap-2">
          <span className="badge" data-domain="data">
            Datos y quant
          </span>
          <span className="badge" style={{ color: "var(--warning-text)", background: "rgb(var(--warning-rgb) / 0.1)" }}>
            En construcción
          </span>
        </div>
        <h3 id="muestra-proyecto-t" className="mt-4 text-[22px] leading-tight text-fg">
          MotionForge
        </h3>
        <p className="mt-2 text-[15px] leading-relaxed text-muted">Backtesting y señales de trading: de una idea de estrategia a un informe que se puede comparar.</p>
        <dl className="mt-5 grid grid-cols-3 gap-3">
          {[
            ["12", "estrategias"],
            ["7 años", "de datos diarios"],
            ["0,8 s", "por backtest"],
          ].map(([v, l]) => (
            <div key={l}>
              <dt className="sr-only">{l}</dt>
              <dd className="tabular font-display text-[22px] font-semibold leading-none text-fg">{v}</dd>
              <dd className="mt-1.5 text-[13px] text-dim">{l}</dd>
            </div>
          ))}
        </dl>
        <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Stack">
          {PROJECT_STACK.map((s) => (
            <Chip key={s.label} {...s} />
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a href="#muestra-proyecto" className="btn btn-secondary btn-sm">
            Ver demo
          </a>
          <a href="#muestra-proyecto" className="group inline-flex items-center gap-1.5 text-[14px] font-medium text-[var(--accent)]">
            <span className="link-draw">Leer el caso</span>
            <span className="link-nudge">{arrow}</span>
          </a>
        </div>
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* Skills: a fragment of the network (real data: content/profile.ts)  */
/* ------------------------------------------------------------------ */

type Dom = "ai" | "automation" | "data" | "ops" | "software";
const DOM_VAR: Record<Dom, string> = { ai: "orange", automation: "cyan", data: "blue", ops: "purple", software: "green" };
const DOMAINS: { id: Dom; label: string }[] = profile.domains.map((d) => ({ id: d.id as Dom, label: d.label.es }));
/** six skills, one or two per domain, and where each is used (stack.usedIn) */
const SKILLS: StackId[] = ["llm-apis", "claude-code", "n8n", "python", "sales", "nextjs"];
const WHERE: { id: string; label: string }[] = [
  { id: "job-hunt-copilot", label: "Shortlist" },
  { id: "mail-autopilot", label: "Correo" },
  { id: "cooling-agent", label: "Refrigeración" },
  { id: "prophero", label: "PropHero" },
  { id: "grupo-lalala", label: "Grupo Lalala" },
];
/** the lit path: a forward pass, as on the hero (signal in, mark out) */
const LIT = { domain: "ai", skill: "llm-apis", where: "mail-autopilot" };

function Network() {
  const W = 400;
  const H = 300;
  const col = [62, 200, 338];
  const ys = (n: number) => Array.from({ length: n }, (_, i) => 26 + (i * (H - 64)) / (n - 1));
  const skills = SKILLS.map((id) => profile.stack.find((s) => s.id === id)!);
  const dy = ys(DOMAINS.length);
  const sy = ys(skills.length);
  const wy = ys(WHERE.length);
  const edges: { x1: number; y1: number; x2: number; y2: number; lit: boolean }[] = [];
  skills.forEach((s, i) => {
    const d = DOMAINS.findIndex((x) => x.id === s.domain);
    edges.push({ x1: col[0], y1: dy[d], x2: col[1], y2: sy[i], lit: s.domain === LIT.domain && s.id === LIT.skill });
    s.usedIn.forEach((u) => {
      const id = typeof u === "string" ? u : u.id;
      const w = WHERE.findIndex((x) => x.id === id);
      if (w >= 0) edges.push({ x1: col[1], y1: sy[i], x2: col[2], y2: wy[w], lit: s.id === LIT.skill && id === LIT.where });
    });
  });
  const node = (x: number, y: number, label: string, color: string, lit: boolean, key: string) => (
    <g key={key}>
      {lit ? <circle cx={x} cy={y} r="12" fill={color} fillOpacity="0.18" /> : null}
      <circle cx={x} cy={y} r="6.5" fill="var(--card)" stroke={color} strokeWidth="2" />
      {lit ? <circle cx={x} cy={y} r="3" fill={color} /> : null}
      <text x={x} y={y + 22} textAnchor="middle" className="pl-node">
        {label}
      </text>
    </g>
  );
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto block h-auto w-full max-w-[460px]" role="img" aria-label="Fragmento de la red de habilidades: dominios, habilidades y dónde se usan; encendido el camino IA → APIs de LLMs → Correo">
      {edges
        .sort((a, b) => Number(a.lit) - Number(b.lit))
        .map((e, i) => (
          <line key={i} x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2} stroke={e.lit ? "var(--cyan)" : "var(--line-strong)"} strokeWidth={e.lit ? 2 : 1} />
        ))}
      {DOMAINS.map((d, i) => node(col[0], dy[i], d.label, `var(--${DOM_VAR[d.id]})`, d.id === LIT.domain, d.id))}
      {skills.map((s, i) => node(col[1], sy[i], s.label.es, `var(--${DOM_VAR[s.domain as Dom]})`, s.id === LIT.skill, s.id))}
      {WHERE.map((w, i) => node(col[2], wy[i], w.label, w.id === LIT.where ? "var(--orange)" : "var(--dim)", w.id === LIT.where, w.id))}
    </svg>
  );
}

function Skills() {
  return (
    <article className="card p-6" aria-labelledby="muestra-skills-t">
      <h3 id="muestra-skills-t" className="text-[22px] leading-tight text-fg">
        Habilidades, en red
      </h3>
      <p className="mt-2 text-[15px] leading-relaxed text-muted">Cada habilidad, unida a su dominio y a donde la he usado.</p>
      <div className="mt-5">
        <Network />
      </div>
      <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Dominios">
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
        <SectionHeader eyebrow="proyectos y habilidades" title="Sistemas que funcionan solos." intro="Una tarjeta de proyecto (de ejemplo, con datos ilustrativos) y un fragmento de la red de habilidades." />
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
