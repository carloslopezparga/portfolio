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
  /** «Java, C++ o Python»: las otras de la lista, cuando la oferta se conforma con una y no la nombra suelta en otro sitio */
  or?: string[];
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
  new RegExp(`\\+?\\s?\\d{1,2}\\s?\\+?(?:\\s?(?:-|–|a|to|o|or|y)\\s?\\d{1,2}\\s?\\+?)?\\s?(?:años?|years?|yrs?)['’]?(?:\\s[${LETTER}-]+){0,8}?\\s(?:experiencia|experience)`, "i"),
  new RegExp(`(?:experiencia|experience)(?:\\s[(${LETTER}-]+){0,5}?\\s\\+?\\d{1,2}\\s?\\+?(?:\\s?(?:-|–|a|to|o)\\s?\\d{1,2})?\\s?(?:años?|years?|yrs?)`, "i"),
];

const TOOLS = TOPICS.filter((x) => x.kind === "asks" || x.kind === "tongues");
const TALK = TOPICS.filter((x) => x.kind === "tongues");
const names = (text: string, list = TOOLS) => list.some((x) => find(x.res, text).length);
const blank = (text: string) => " ".repeat(text.length);

/**
 * Qué trozo de una frase es el valorable, si no lo es entera. «Inglés y español, alemán es un plus»: solo el alemán. «Excel, se valora
 * VBA»: de la coma en adelante. «SQL, Python or R is a plus»: todo, porque la lista va junta.
 */
function valued(part: string, at: number): number {
  const cut = part.lastIndexOf(",", at);
  if (cut < 0 || !names(part.slice(0, cut))) return 0;
  const between = part.slice(cut + 1, at);
  if (!names(between)) return cut + 1;
  const alone = !/\s(?:or|and|o|u|y|e)\s/i.test(between);
  return alone && (/\s(?:is|es|ser[íi]?a|would be)\s/i.test(`${between} `) || names(between, TALK)) ? cut + 1 : 0;
}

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
      // «Valorable» es un título; «Conocimientos de SAP valorables», un punto de la lista
      else if (find(PLUS, raw).length || /^\W*plus(?:es)?\W*$/i.test(bare)) mode = names(raw) ? mode : "plus";
      // «Experiencia» es un título; «Experiencia con Docker», no
      else if (bare.endsWith(":") || (!/\s(con|en|with|in|of|using)\s/i.test(bare) && find(NEED, raw).reduce((n, [a, b]) => n + b - a, 0) >= bare.length / 2)) mode = "need";
    }
    const cuts = [0, ...[...raw.matchAll(/[.;!?]\s+/g)].map((m) => m.index + m[0].length), raw.length];
    for (let i = 0; i + 1 < cuts.length; i++) {
      const start = line.index + cuts[i];
      const whole = raw.slice(cuts[i], cuts[i + 1]);
      // lo que va entre paréntesis se mira aparte: «Python (C++ is a plus)» pide Python
      const inside = [...whole.matchAll(/\([^()]*\)/g)];
      const part = inside.reduce((x, m) => x.slice(0, m.index) + blank(m[0]) + x.slice(m.index + m[0].length), whole);
      const add = (from: number, to: number, own: Mode) => out.push({ from: start + from, to: start + to, mode: mode === "need" || own === "skip" ? own : mode });
      const offer = find(SKIP, part)[0];
      const [good] = find(PLUS, part);
      if (find(WAIVED, part).length || (offer && !/[0-9A-Za-zÀ-ÿ]/.test(part.slice(0, offer[0])))) add(0, whole.length, "skip");
      else {
        const from = good ? valued(part, good[0]) : whole.length;
        add(0, from, "need");
        add(from, whole.length, "plus");
      }
      for (const m of inside) {
        const [x] = find(PLUS, m[0]);
        if (!x) continue;
        // «SQL (valorable)» habla de lo de delante; «(C++ es un plus)», de lo de dentro
        add(names(m[0]) ? m.index : Math.max(part.lastIndexOf(",", m.index), part.lastIndexOf(":", m.index)) + 1, m.index + m[0].length, "plus");
      }
    }
  }
  return out.filter((z) => z.to > z.from);
}

/** Lo que puede haber entre dos cosas de una misma lista: comas, barras, «o» y alguna palabra suelta que no se reconoce. Un paréntesis la corta. */
const GAP = /^(?:[\s,/|«»"“”]|\b(?:or|o|u|and\/or|y\/o)\b)*$/i;
const OR = /(?:^|[\s,])(?:or|o|u|and\/or|y\/o)(?=\s)/i;
/** Y lo que, delante de la lista, dice que basta con una. */
const ONE = /\b(?:one or more|one or several|at least one|(?:one|any|some) of|either|such as|like|e\.g\.|algun[oa]s? de|al menos un[oa]?|un[oa] o (?:m[áa]s|vari[oa]s)|un[oa] de|cualquiera de|como|tipo|por ejemplo|p\. ?ej\.)\b[^.;\n]{0,60}$/i;

/** Las listas en las que basta con una: «Java, C++ o Python», «one or more of: Java, Go, Python». */
function lists(text: string, spans: { id: string; s: Span }[]) {
  const out: string[][] = [];
  let run: { id: string; s: Span }[] = [];
  let or = false;
  const close = () => {
    const first = run[0]?.s[0] ?? 0;
    if (run.length > 1 && (or || ONE.test(text.slice(Math.max(0, first - 90), first)))) out.push(run.map((x) => `${x.id}@${x.s[0]}`));
    run = [];
    or = false;
  };
  for (const x of spans) {
    const prev = run.at(-1);
    if (prev) {
      const gap = text.slice(prev.s[1], x.s[0]);
      // una palabra suelta entre dos comas: algo de la lista que no se reconoce
      const plain = gap.replace(/([,/]|\so[ru]?\s)\s*[\w.+#-]{1,20}(?=\s*(?:[,/]|\so[ru]?\s))/gi, "$1");
      if (gap.length > 50 || /\n/.test(gap) || !GAP.test(plain) || !/\S/.test(gap)) close();
      else or ||= OR.test(gap);
    }
    run.push(x);
  }
  close();
  return out;
}

export function read(input: string): Reading {
  const text = input.slice(0, 20000);
  const cover = (over: string, spans: Span[]) => {
    const chars = over.split("");
    for (const [from, to] of spans) chars.fill(" ", from, to);
    return chars.join("");
  };
  // se tapa, sin mover nada de sitio, lo que parece un requisito y no lo es; y para casi todo, también lo que no pide
  const whole = cover(text, find(NOISE, text));
  const parts = zones(text);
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
  const spots = [...spans].filter(([x]) => x.kind === "asks").flatMap(([x, list]) => list.map((s) => ({ id: x.id, s })));
  const groups = lists(asked, spots.sort((a, b) => a.s[0] - b.s[0]));
  for (const h of mine) {
    const own = spots.filter((x) => x.id === h.id).map((x) => groups.find((g) => g.includes(`${x.id}@${x.s[0]}`)));
    if (own.every(Boolean)) h.or = [...new Set(own.flatMap((g) => g!.map((k) => k.split("@")[0])))].filter((id) => id !== h.id);
  }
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

/**
 * Lo que no tengo, pero la oferta se conforma con otra cosa de la misma lista que sí: no falta. Se quita de lo que pide y se dice al lado
 * de la que vale. `level` dice si algo está hecho, solo estudiado o no está.
 */
export function settle(r: Reading, level: (id: string) => "done" | "studied" | "none"): Reading & { instead: Record<string, string[]> } {
  const instead: Record<string, string[]> = {};
  const list = r.asks.filter((h) => {
    if (level(h.id) !== "none") return true;
    const good = ["done", "studied"].flatMap((l) => (h.or ?? []).filter((id) => level(id) === l && r.asks.some((x) => x.id === id)))[0];
    if (!good) return true;
    (instead[good] ??= []).push(...h.said);
    return false;
  });
  return { ...r, asks: list, instead };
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
