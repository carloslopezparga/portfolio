import { asks, facts, need, noise, plus, skip, soft, tongues, waived } from "@/content/fit";

/**
 * Lee una oferta y dice qué pide de lo que hay en content/fit.ts. Es una búsqueda de palabras, sin IA: corre en el navegador y no
 * envía nada. Lo que no reconoce no cuenta, ni a favor ni en contra.
 */
export interface Hit {
  id: string;
  /** cómo lo dice la oferta, tal cual */
  said: string[];
  /** la oferta lo pone como valorable, no como requisito */
  plus: boolean;
}
export interface Reading {
  asks: Hit[];
  tongues: Hit[];
  degree?: Hit;
  deal?: Hit;
  soft?: Hit;
  /** «3 años de experiencia», tal como lo escribe la oferta */
  years?: string;
}

const LETTER = "0-9A-Za-zÀ-ÖØ-öø-ÿ";
const ALIKE: Record<string, string> = { a: "[aáàâä]", e: "[eéèêë]", i: "[iíìîï]", o: "[oóòôö]", u: "[uúùûü]", n: "[nñ]", c: "[cç]" };
/** De una lista separada por comas a una expresión: las más largas primero, para que «Power BI» gane a «BI». */
function pattern(words: string, exact = "") {
  const one = (w: string, loose: boolean) =>
    [...w.trim()]
      .map((ch) => (ch === "*" ? `[${LETTER}]*` : ch === "…" ? "[^.;\\n]{0,90}" : ch === " " || ch === "-" ? "[\\s\\u00a0\\-–/]+" : /[a-z]/i.test(ch) ? (loose ? (ALIKE[ch] ?? ch) : ch) : ch === "'" ? "['’]" : ch.replace(/[^\w]/, "\\$&")))
      .join("");
  const long = (x: string) => x.split(",").map((w) => w.trim()).filter(Boolean).sort((a, b) => b.length - a.length);
  const wrap = (list: string[], loose: boolean) => new RegExp(`(^|[^${LETTER}])(${list.map((w) => one(w, loose)).join("|")})(?![${LETTER}])`, loose ? "gi" : "g");
  return [words ? wrap(long(words), true) : null, exact ? wrap(long(exact), false) : null].filter((x) => x !== null);
}

type Span = [from: number, to: number];
function find(res: RegExp[], text: string): Span[] {
  const out: Span[] = [];
  for (const re of res) {
    re.lastIndex = 0;
    for (let m: RegExpExecArray | null; (m = re.exec(text)); ) {
      const from = m.index + m[1].length;
      out.push([from, from + m[2].length]);
      re.lastIndex = from + m[2].length;
    }
  }
  return out;
}

const TOPICS = [
  ...asks.map((a) => ({ kind: "asks" as const, id: a.id, res: pattern(a.words, a.exact) })),
  ...tongues.map((x) => ({ kind: "tongues" as const, id: x.id, res: pattern(x.words) })),
  { kind: "degree" as const, id: "degree", res: pattern(facts.degree) },
  { kind: "soft" as const, id: "soft", res: pattern(soft) },
];
const DEAL = pattern(facts.deal);
const [NOISE, NEED, SKIP, PLUS, WAIVED] = [noise, need, skip, plus, waived].map((w) => pattern(w));
/** «About Acme», «Sobre Acme»: la presentación de la empresa, salvo que hable del puesto o de quien se busca */
const ABOUT = /^\W*(?:about|sobre|acerca de)\s+(?!you\b|ti\b|the (?:role|job|position|team|opportunity)|this |your |el (?:puesto|rol|empleo|equipo)|la (?:posici|oferta|vacante)|tu )/i;
const YEARS = [
  new RegExp(`\\+?\\s?\\d{1,2}\\s?\\+?(?:\\s?(?:-|–|a|to|o|or|y)\\s?\\d{1,2}\\s?\\+?)?\\s?(?:años?|years?|yrs?)['’]?(?:\\s[${LETTER}-]+){0,5}?\\s(?:experiencia|experience)`, "i"),
  new RegExp(`(?:experiencia|experience)(?:\\s[(${LETTER}-]+){0,5}?\\s\\+?\\d{1,2}\\s?\\+?(?:\\s?(?:-|–|a|to|o)\\s?\\d{1,2})?\\s?(?:años?|years?|yrs?)`, "i"),
];

/** Reparte el texto en frases y dice de cada una si pide, si solo valora o si no pide nada. */
function zones(text: string) {
  type Mode = "need" | "plus" | "skip";
  const out: { from: number; to: number; mode: Mode }[] = [];
  let mode: Mode = "need";
  for (const line of text.matchAll(/[^\n]+/g)) {
    const raw = line[0];
    const bare = raw.trim();
    if (!bare) continue;
    // un título: corto, sin viñeta ni punto final. Uno que no se reconoce no cambia nada: puede ser un punto de la lista sin su viñeta
    if (bare.length <= 70 && bare.split(/\s+/).length <= 9 && !/^([-–—•*·▪●◦✓✔]|\d+[.)])\s*/.test(bare) && !/[.;,]$/.test(bare)) {
      if (find(SKIP, raw).length || ABOUT.test(bare)) mode = "skip";
      else if (find(PLUS, raw).length) mode = "plus";
      // «Experiencia» es un título; «Experiencia con Docker», no
      else if (bare.endsWith(":") || (!/\s(con|en|with|in|of|using)\s/i.test(bare) && find(NEED, raw).reduce((n, [a, b]) => n + b - a, 0) >= bare.length / 2)) mode = "need";
    }
    const cuts = [0, ...[...raw.matchAll(/[.;!?]\s+/g)].map((m) => m.index + m[0].length), raw.length];
    for (let i = 0; i + 1 < cuts.length; i++) {
      const part = raw.slice(cuts[i], cuts[i + 1]);
      const offer = find(SKIP, part)[0];
      const own: Mode = find(WAIVED, part).length || (offer && !/[0-9A-Za-zÀ-ÿ]/.test(part.slice(0, offer[0]))) ? "skip" : find(PLUS, part).length ? "plus" : "need";
      out.push({ from: line.index + cuts[i], to: line.index + cuts[i + 1], mode: mode === "need" || own === "skip" ? own : mode });
    }
  }
  return out;
}

export function read(input: string): Reading {
  const text = input.slice(0, 20000);
  const parts = zones(text);
  const cover = (over: string, spans: Span[]) => {
    const chars = over.split("");
    for (const [from, to] of spans) chars.fill(" ", from, to);
    return chars.join("");
  };
  // se tapa, sin mover nada de sitio, lo que parece un requisito y no lo es; y para casi todo, también lo que no pide
  const whole = cover(text, find(NOISE, text));
  const asked = cover(whole, parts.filter((z) => z.mode === "skip").map((z) => [z.from, z.to]));
  const plusAt = (i: number) => parts.some((z) => z.mode === "plus" && i >= z.from && i < z.to);

  // lo más largo se queda con el sitio
  const taken = new Uint8Array(text.length);
  const got = TOPICS.flatMap((x) => find(x.res, asked).map((s) => ({ x, s }))).sort((a, b) => b.s[1] - b.s[0] - (a.s[1] - a.s[0]) || a.s[0] - b.s[0]);
  const spans = new Map<(typeof TOPICS)[number], Span[]>();
  for (const { x, s } of got) {
    if (taken.subarray(s[0], s[1]).includes(1)) continue;
    taken.fill(1, s[0], s[1]);
    spans.set(x, [...(spans.get(x) ?? []), s]);
  }
  const hit = (id: string, list: Span[]): Hit => {
    const said = list.sort((a, b) => a[0] - b[0]).map(([a, b]) => text.slice(a, b).replace(/\s+/g, " "));
    return { id, said: said.filter((w, i) => said.findIndex((v) => v.toLowerCase() === w.toLowerCase()) === i), plus: list.every(([a]) => plusAt(a)) };
  };
  const of = (kind: string) =>
    [...spans]
      .filter(([x]) => x.kind === kind)
      .sort((a, b) => Math.min(...a[1].map((s) => s[0])) - Math.min(...b[1].map((s) => s[0])))
      .map(([x, list]) => hit(x.id, list));
  const mine = of("asks");
  const ids = new Set(mine.map((h) => h.id));
  // el contrato y el sitio suelen ir con lo que se ofrece: se buscan en todo el texto
  const deal = find(DEAL, whole);
  return {
    asks: mine.filter((h) => !asks.find((a) => a.id === h.id)!.unless?.some((u) => ids.has(u))),
    tongues: of("tongues"),
    degree: of("degree")[0],
    deal: deal.length ? hit("deal", deal) : undefined,
    soft: of("soft")[0],
    years: YEARS.map((re) => re.exec(asked)?.[0].trim().replace(/\s+/g, " ")).find(Boolean),
  };
}

/** Cuántas maneras de decirlo conoce. */
export const TERMS = asks.reduce((n, a) => n + [a.words, a.exact].filter(Boolean).join(",").split(",").length, 0);

/** El resultado en el enlace: solo los temas, con + los valorables. El texto de la oferta no va. */
export const toHash = (r: Reading) => `#pide=${[...r.asks, ...r.tongues.map((x) => ({ ...x, id: `-${x.id}` }))].map((h) => h.id + (h.plus ? "+" : "")).join(".")}`;
export function fromHash(hash: string): Reading | null {
  const list = /^#pide=([a-z0-9.+-]{1,1500})$/.exec(hash)?.[1].split(".");
  if (!list) return null;
  const hit = (x: string): Hit => ({ id: x.replace(/^-|\+$/g, ""), said: [], plus: x.endsWith("+") });
  const r: Reading = {
    asks: list.filter((x) => x[0] !== "-").map(hit).filter((h) => asks.some((a) => a.id === h.id)),
    tongues: list.filter((x) => x[0] === "-").map(hit).filter((h) => tongues.some((t) => t.id === h.id)),
  };
  return r.asks.length + r.tongues.length ? r : null;
}
