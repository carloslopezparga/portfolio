/**
 * Colour palettes to choose from (the internal /paletas page), and the one switch that applies the chosen
 * one to the whole site. (Not lib/palette.ts: that one opens the ⌘K command palette.)
 *
 * Each palette is a full set of the site's colour tokens, for both themes: the values app/globals.css
 * gives `[data-theme="dark"]` and `[data-theme="light"]`, under the same names. `paletteCss()` turns a
 * palette into CSS that overrides those tokens (and the few places that are dark in both themes).
 * Components only read tokens, so they follow without changes.
 *
 * TO APPLY ONE: set SITE_PALETTE below to its id ("noche", "teal"…). That is the whole step: the layout
 * injects its CSS, and a first visit gets the palette's main theme (`base`). Back to today's: `null`.
 * What is drawn in JS (the 3D figures, the project cards' scenes, the OG image) reads the same palette
 * through `sitePalette` and `figureColors()`, and keeps its own colours while it is null.
 */

export type PaletteId = "actual" | "apple" | "teal" | "noche" | "oliva" | "granate";
export type Mode = "light" | "dark";
/** [fill, text]: the plain value for fills, icons and lines; the AA (≥ 4.5:1) value for text. */
export type Pair = readonly [fill: string, text: string];

export type ModeTokens = {
  bg: string;
  bgAlt: string;
  /** cards on `bg`; `card2` is the card inside a `.section-alt` (on `bgAlt`) */
  card: string;
  card2: string;
  surface: string;
  surface2: string;
  fg: string;
  muted: string;
  /** labels; AA on every background */
  dim: string;
  /** decorative only, never text */
  subtle: string;
  line: string;
  lineStrong: string;
  /** links and focus */
  accent: string;
  btn: string;
  btnFg: string;
  btnHover: string;
  /**
   * The site's named colours, by the role they play (as in globals.css): `cyan` is the signal
   * (automation domain, the start of a forward pass), `orange` the mark (the small squares, the AI
   * domain, the end of a forward pass), then data (`blue`), operations (`purple`), software (`green`)
   * and two spare accents (`indigo`, `pink`). A palette fills each role with its own hue.
   */
  roles: Record<"cyan" | "orange" | "blue" | "indigo" | "purple" | "pink" | "green", Pair>;
  states: Record<"success" | "warning" | "error", Pair>;
};

export type Palette = {
  id: PaletteId;
  letter: "A" | "B" | "C" | "D" | "E" | "F";
  name: string;
  /** the idea, in one sentence */
  idea: string;
  /** the theme a first visit gets; the other one is the theme toggle's */
  base: Mode;
  /** what each accent does, in words */
  accents: { primary: string; secondary: string };
  /** its main drawback, said plainly */
  tradeoff: string;
  /** project cards: dark in both themes */
  projectCard: string;
  light: ModeTokens;
  dark: ModeTokens;
};

export const PALETTES: readonly Palette[] = [
  {
    id: "actual",
    letter: "A",
    name: "Actual, en voz baja",
    idea: "La identidad de hoy (tinta oscura y cian de señal) sobre neutros cálidos, con el naranja reducido a un punto ámbar tenue.",
    base: "dark",
    accents: { primary: "Cian: enlaces y foco (el botón es de tinta)", secondary: "Ámbar tenue: solo las marcas pequeñas" },
    tradeoff: "Es el cambio más pequeño, pero los neutros cálidos en oscuro la acercan al tono de Claude aunque el acento sea cian.",
    projectCard: "#1a1713",
    light: {
      bg: "#fefcfb", bgAlt: "#f5f2ef", card: "#f5f2ef", card2: "#ffffff", surface: "#ffffff", surface2: "#efece8",
      fg: "#1d1a17", muted: "#4e4a45", dim: "#6d6863", subtle: "#a9a49e", line: "#e5e1de", lineStrong: "#d6d2cd",
      accent: "#0a747d", btn: "#1d1a17", btnFg: "#fefcfb", btnHover: "#36322d",
      roles: { cyan: ["#2a96a1", "#00707b"], orange: ["#c9884c", "#955816"], blue: ["#4371b7", "#3865aa"], indigo: ["#2e84ab", "#076c92"], purple: ["#7857ab", "#7554a8"], pink: ["#b54879", "#a93d6f"], green: ["#33854a", "#1f743a"] },
      states: { success: ["#33854a", "#1f743a"], warning: ["#cf9a35", "#8f5d00"], error: ["#c53732", "#ba2c29"] },
    },
    dark: {
      bg: "#0e0c09", bgAlt: "#14110e", card: "#1a1713", card2: "#1a1713", surface: "#1a1713", surface2: "#26221e",
      fg: "#efeae5", muted: "#bcb6af", dim: "#97918a", subtle: "#514c47", line: "#2d2925", lineStrong: "#3f3b36",
      accent: "#6bd0db", btn: "#efeae5", btnFg: "#0e0c09", btnHover: "#fdfbf9",
      roles: { cyan: ["#6bd0db", "#6bd0db"], orange: ["#d29661", "#d29661"], blue: ["#80a7d9", "#80a7d9"], indigo: ["#81bedb", "#81bedb"], purple: ["#b09cd6", "#b09cd6"], pink: ["#d590aa", "#d590aa"], green: ["#82c38f", "#82c38f"] },
      states: { success: ["#7cc58c", "#7cc58c"], warning: ["#e2c06c", "#e2c06c"], error: ["#e97871", "#e97871"] },
    },
  },
  {
    id: "apple",
    letter: "B",
    name: "Apple, con carácter",
    idea: "Blanco y gris cálido, tinta grafito y el azul del sistema, con bloques de grafito que le dan el peso que le faltaba a la versión anterior.",
    base: "light",
    accents: { primary: "Azul sistema: botón y enlaces", secondary: "Grafito: marcas y bloques oscuros" },
    tradeoff: "La más legible de día y la más segura, pero sigue siendo la familia Apple: puede volver a sonar conocida.",
    projectCard: "#1d1b1a",
    light: {
      bg: "#ffffff", bgAlt: "#f6f4f1", card: "#f6f4f1", card2: "#ffffff", surface: "#ffffff", surface2: "#f0edea",
      fg: "#1d1b1a", muted: "#4f4c4a", dim: "#6d6a68", subtle: "#a7a4a0", line: "#e5e2df", lineStrong: "#d3d0cd",
      accent: "#0066cc", btn: "#0071e3", btnFg: "#ffffff", btnHover: "#0067d1",
      roles: { cyan: ["#0071e3", "#0061d2"], orange: ["#302d2b", "#302d2b"], blue: ["#1d9bb2", "#007087"], indigo: ["#5856d6", "#5754d4"], purple: ["#a550d6", "#923cc2"], pink: ["#e8325a", "#cb0043"], green: ["#2fa84f", "#007920"] },
      states: { success: ["#2fa84f", "#007920"], warning: ["#f5a623", "#a05700"], error: ["#e5352b", "#ca090c"] },
    },
    dark: {
      bg: "#0c0b0a", bgAlt: "#121110", card: "#1b1a19", card2: "#1b1a19", surface: "#1b1a19", surface2: "#2a2827",
      fg: "#f5f3f1", muted: "#bcbab8", dim: "#979593", subtle: "#514f4e", line: "#2c2b2a", lineStrong: "#3f3d3b",
      accent: "#2997ff", btn: "#0071e3", btnFg: "#ffffff", btnHover: "#0067d1",
      roles: { cyan: ["#2997ff", "#2997ff"], orange: ["#d9d7d5", "#d9d7d5"], blue: ["#40c8e0", "#40c8e0"], indigo: ["#7d7aff", "#8482ff"], purple: ["#c77dff", "#c77dff"], pink: ["#ff5a7a", "#ff5a7a"], green: ["#30d158", "#30d158"] },
      states: { success: ["#30d158", "#30d158"], warning: ["#ffb340", "#ffb340"], error: ["#ff6961", "#ff6961"] },
    },
  },
  {
    id: "teal",
    letter: "C",
    name: "Grafito técnico",
    idea: "Neutros fríos de plano de ingeniería, tinta grafito y teal como única señal; una chispa lima marca lo importante.",
    base: "light",
    accents: { primary: "Teal: botón y enlaces", secondary: "Lima: marcas" },
    tradeoff: "Limpia y técnica; en claro, la red 3D y las figuras de puntos lucen menos que sobre un fondo oscuro.",
    projectCard: "#161b1e",
    light: {
      bg: "#fbfdfd", bgAlt: "#eef3f5", card: "#eef3f5", card2: "#ffffff", surface: "#ffffff", surface2: "#e7edef",
      fg: "#13191d", muted: "#41494f", dim: "#5f676d", subtle: "#97a0a4", line: "#dbe2e5", lineStrong: "#c9d1d4",
      accent: "#00736a", btn: "#006a61", btnFg: "#ffffff", btnHover: "#005b53",
      roles: { cyan: ["#0d8d82", "#007268"], orange: ["#a0da3e", "#447600"], blue: ["#3566c7", "#2f60c0"], indigo: ["#3383ad", "#136b94"], purple: ["#7750b1", "#7750b1"], pink: ["#c4406a", "#b4315d"], green: ["#358660", "#1d734e"] },
      states: { success: ["#298954", "#037440"], warning: ["#daa932", "#8e6000"], error: ["#cc3336", "#be222a"] },
    },
    dark: {
      bg: "#0b0f11", bgAlt: "#101417", card: "#161b1e", card2: "#161b1e", surface: "#161b1e", surface2: "#21272b",
      fg: "#e9edf0", muted: "#b3babf", dim: "#8d959a", subtle: "#4a5156", line: "#282d32", lineStrong: "#383f45",
      accent: "#52d7c1", btn: "#52d7c1", btnFg: "#0b0f11", btnHover: "#76e9d4",
      roles: { cyan: ["#52d7c1", "#52d7c1"], orange: ["#bdeb58", "#bdeb58"], blue: ["#73a5f5", "#73a5f5"], indigo: ["#79c2e7", "#79c2e7"], purple: ["#b494ed", "#b494ed"], pink: ["#f3829f", "#f3829f"], green: ["#73cd9f", "#73cd9f"] },
      states: { success: ["#6cd092", "#6cd092"], warning: ["#eec55e", "#eec55e"], error: ["#f5746d", "#f5746d"] },
    },
  },
  {
    id: "noche",
    letter: "D",
    name: "Azul noche",
    idea: "Azul noche profundo con cian y violeta suaves: la red 3D y el movimiento ponen la luz, y el resto de la página se retira.",
    base: "dark",
    accents: { primary: "Cian suave: botón y enlaces", secondary: "Violeta suave: marcas" },
    tradeoff: "El violeta se asocia a interfaces hechas con IA; aquí solo marca detalles pequeños y se puede cambiar por el mismo cian.",
    projectCard: "#12192d",
    light: {
      bg: "#fafcfe", bgAlt: "#eff2fa", card: "#eff2fa", card2: "#ffffff", surface: "#ffffff", surface2: "#e7ecf5",
      fg: "#131b34", muted: "#424c66", dim: "#5f6881", subtle: "#989fad", line: "#dbe0ea", lineStrong: "#c8cedb",
      accent: "#077288", btn: "#182448", btnFg: "#ffffff", btnHover: "#263561",
      roles: { cyan: ["#1b8fa5", "#006f85"], orange: ["#765bc6", "#6e52bc"], blue: ["#2a67bd", "#2562b8"], indigo: ["#3383ad", "#136b94"], purple: ["#9c3b96", "#9c3b96"], pink: ["#c24976", "#af3766"], green: ["#1a9064", "#007349"] },
      states: { success: ["#1f8959", "#007445"], warning: ["#d3a23b", "#8d5f00"], error: ["#c5353e", "#ba2a35"] },
    },
    dark: {
      bg: "#080d1d", bgAlt: "#0c1325", card: "#12192d", card2: "#12192d", surface: "#12192d", surface2: "#1d253d",
      fg: "#ecf0f8", muted: "#b8c1d4", dim: "#909cb2", subtle: "#495269", line: "#242c41", lineStrong: "#343e56",
      accent: "#83deee", btn: "#83deee", btnFg: "#080d1d", btnHover: "#9eedfb",
      roles: { cyan: ["#83deee", "#83deee"], orange: ["#b6a6fa", "#b6a6fa"], blue: ["#7aaeef", "#7aaeef"], indigo: ["#8dcaed", "#8dcaed"], purple: ["#d991d2", "#d991d2"], pink: ["#f09fb8", "#f09fb8"], green: ["#86dcb7", "#86dcb7"] },
      states: { success: ["#78dca9", "#78dca9"], warning: ["#efcd79", "#efcd79"], error: ["#f38183", "#f38183"] },
    },
  },
  {
    id: "oliva",
    letter: "E",
    name: "Marfil y oliva",
    idea: "Papel marfil, verde bosque y dorado tenue (un guiño a OleaCarb): editorial, serena, pensada para leer despacio.",
    base: "light",
    accents: { primary: "Verde bosque: botón y enlaces", secondary: "Dorado tenue: marcas" },
    tradeoff: "La más personal y serena, pero se aleja del aire de ingeniería e IA de los proyectos, y el marfil acerca la página al papel.",
    projectCard: "#1a1d15",
    light: {
      bg: "#f8f6ed", bgAlt: "#f0ede2", card: "#f0ede2", card2: "#fcfaf4", surface: "#fcfaf4", surface2: "#eae7da",
      fg: "#192017", muted: "#464c41", dim: "#64685b", subtle: "#a29f91", line: "#e0dcd0", lineStrong: "#cecbbc",
      accent: "#3e6033", btn: "#2f4b25", btnFg: "#f8f6ed", btnHover: "#3d5c32",
      roles: { cyan: ["#526d33", "#4e692f"], orange: ["#c29741", "#855d00"], blue: ["#327382", "#286a79"], indigo: ["#537693", "#426581"], purple: ["#874d6f", "#874d6f"], pink: ["#ab575f", "#9b4851"], green: ["#398071", "#236d5e"] },
      states: { success: ["#417843", "#356c38"], warning: ["#cc9c42", "#885b00"], error: ["#b33830", "#ae332c"] },
    },
    dark: {
      bg: "#0e100b", bgAlt: "#131610", card: "#1a1d15", card2: "#1a1d15", surface: "#1a1d15", surface2: "#262920",
      fg: "#f0ede1", muted: "#bebdb0", dim: "#98988b", subtle: "#50544a", line: "#2c2f27", lineStrong: "#3e4138",
      accent: "#a5cf96", btn: "#a5cf96", btnFg: "#0e100b", btnHover: "#b6dfa8",
      roles: { cyan: ["#a3c885", "#a3c885"], orange: ["#e8c270", "#e8c270"], blue: ["#7fc0d0", "#7fc0d0"], indigo: ["#9bbfdf", "#9bbfdf"], purple: ["#d39aba", "#d39aba"], pink: ["#e89da2", "#e89da2"], green: ["#89caba", "#89caba"] },
      states: { success: ["#8dcd8e", "#8dcd8e"], warning: ["#ebc573", "#ebc573"], error: ["#ef7f72", "#ef7f72"] },
    },
  },
  {
    id: "granate",
    letter: "F",
    name: "Pizarra y granate",
    idea: "Pizarra cálida con granate y arena: oscura y con temperatura, sin acercarse al naranja de Claude.",
    base: "dark",
    accents: { primary: "Granate: botón y marcas", secondary: "Arena: enlaces y foco" },
    tradeoff: "Mucho carácter; el granate pide dosis pequeñas, y en IA (marcas) se aclara hasta un rosa para leerse sobre oscuro.",
    projectCard: "#211a1a",
    light: {
      bg: "#fdfbf8", bgAlt: "#f6f0e9", card: "#f6f0e9", card2: "#ffffff", surface: "#ffffff", surface2: "#f0e9e1",
      fg: "#221919", muted: "#544a4a", dim: "#706666", subtle: "#a59d94", line: "#e4ddd6", lineStrong: "#d4cbc2",
      accent: "#922940", btn: "#85253a", btnFg: "#ffffff", btnHover: "#992f45",
      roles: { cyan: ["#a37f4d", "#815f2d"], orange: ["#9c2a44", "#9c2a44"], blue: ["#39688e", "#38678c"], indigo: ["#407a90", "#316b81"], purple: ["#764980", "#764980"], pink: ["#ac4c6e", "#a24365"], green: ["#3f704a", "#3c6d47"] },
      states: { success: ["#397949", "#307041"], warning: ["#cc9c42", "#8b5e00"], error: ["#b63132", "#b63132"] },
    },
    dark: {
      bg: "#130e0e", bgAlt: "#191313", card: "#211a1a", card2: "#211a1a", surface: "#211a1a", surface2: "#2e2525",
      fg: "#f3ece1", muted: "#c4baae", dim: "#a0948a", subtle: "#5a504f", line: "#342c2b", lineStrong: "#473d3d",
      accent: "#e4ca9e", btn: "#922940", btnFg: "#f3ece1", btnHover: "#a6344c",
      roles: { cyan: ["#e4ca9e", "#e4ca9e"], orange: ["#ad3a51", "#e1697c"], blue: ["#8fb3d2", "#8fb3d2"], indigo: ["#99c2d3", "#99c2d3"], purple: ["#bf9dc7", "#bf9dc7"], pink: ["#dc9caf", "#dc9caf"], green: ["#95c19d", "#95c19d"] },
      states: { success: ["#8ac596", "#8ac596"], warning: ["#ecc980", "#ecc980"], error: ["#f17776", "#f17776"] },
    },
  },
];

/** Only a recommendation: the one to try first. Nothing on the site depends on it. */
export const RECOMMENDED: PaletteId = "noche";
/** Why, by the criteria asked for (the /paletas page adds the measured contrast). */
export const RECOMMENDATION_REASONS: readonly { title: string; text: string }[] = [
  {
    title: "Identidad",
    text: "Conserva lo que ya funciona de la actual (fondo oscuro, el cian de señal del perfil de GitHub, Chakra Petch e IBM Plex) y quita el naranja del todo, en vez de solo rebajarlo.",
  },
  {
    title: "Projects y Skills",
    text: "Las tarjetas de proyecto ya son oscuras en los dos temas y encajan sin costura. Los cinco dominios de Skills se distinguen bien (violeta, cian, azul, orquídea y menta), y sobre azul noche la red 3D y Motion son la luz de la página.",
  },
  {
    title: "Distancia de Claude y de Apple",
    text: "Ni naranja ni terracota ni neutros cálidos, que es lo que la acerca a Claude; y oscura, con color en el fondo y acentos propios, lejos del blanco con azul sistema.",
  },
];

/**
 * The palette the whole site wears. `null`: the one in app/globals.css, exactly as it is today.
 * To apply a palette, put its id here (and nothing else).
 */
export const SITE_PALETTE: PaletteId | null = "noche";

export const getPalette = (id: PaletteId) => PALETTES.find((p) => p.id === id)!;
export const sitePalette: Palette | null = SITE_PALETTE ? getPalette(SITE_PALETTE) : null;
/** The theme of a first visit: the chosen palette's main one; dark (as today) until one is chosen. */
export const DEFAULT_THEME: Mode = sitePalette?.base ?? "dark";

/** `?paleta=` takes an id or a letter (`?paleta=noche`, `?paleta=d`); `?modo=` takes claro or oscuro. */
export function parsePaletteParam(value: string | null | undefined): PaletteId | null {
  const v = (value ?? "").trim().toLowerCase();
  return PALETTES.find((p) => p.id === v || p.letter.toLowerCase() === v)?.id ?? null;
}
export const MODE_PARAM: Record<Mode, string> = { light: "claro", dark: "oscuro" };
export function parseModeParam(value: string | null | undefined): Mode | null {
  const v = (value ?? "").trim().toLowerCase();
  return v === "claro" || v === "light" ? "light" : v === "oscuro" || v === "dark" ? "dark" : null;
}

/* ------------------------------------------------------------------ */
/* From a palette to CSS                                               */
/* ------------------------------------------------------------------ */

export const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(" ");
/** `t` of `a` over `b`, as hex */
export function mixHex(a: string, b: string, t: number) {
  const A = rgb(a).split(" ").map(Number);
  const B = rgb(b).split(" ").map(Number);
  return "#" + A.map((v, i) => Math.round(v * t + B[i] * (1 - t)).toString(16).padStart(2, "0")).join("");
}

/** What goes on an accent-filled shape (MailFlow's node): the page's own background or white, whichever reads better. */
export function onAccent(t: ModeTokens) {
  const L = (h: string) => {
    const c = rgb(h).split(" ").map((v) => {
      const s = Number(v) / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const ratio = (a: string, b: string) => {
    const [x, y] = [L(a), L(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  };
  return ratio(t.accent, t.bg) >= ratio(t.accent, "#ffffff") ? t.bg : "#ffffff";
}

/** The light theme's quiet text inside the translucent nav pill, which turns grey over dark content (globals.css, .nav-pill). */
export const navMuted = (t: ModeTokens) => mixHex(t.fg, t.muted, 0.35);

/** Secondary buttons on grey (light theme): a touch of ink over the card. */
export const btn2OnCard = (t: ModeTokens) => [mixHex(t.fg, t.card, 0.055), mixHex(t.fg, t.card, 0.1)] as const;

/** Every token a theme block of globals.css sets that depends on the palette, by its CSS name. */
export function modeVars(t: ModeTokens, mode: Mode): Record<string, string> {
  const dark = mode === "dark";
  const r = t.roles;
  const v: Record<string, string> = {
    "--bg": t.bg,
    "--bg-rgb": rgb(t.bg),
    "--bg-alt": t.bgAlt,
    "--card": t.card,
    "--card-2": t.card2,
    "--surface": t.surface,
    "--surface-2": t.surface2,
    "--fg": t.fg,
    "--fg-rgb": rgb(t.fg),
    "--muted": t.muted,
    "--dim": t.dim,
    "--subtle": t.subtle,
    "--line": t.line,
    "--line-strong": t.lineStrong,
    "--accent": t.accent,
    "--on-accent": onAccent(t),
    "--glow": rgb(r.cyan[0]),
    "--material": `rgb(${rgb(t.surface)} / 0.72)`,
    "--material-strong": `rgb(${rgb(t.surface)} / 0.9)`,
    "--material-solid": t.surface,
    "--material-line": `rgb(${rgb(t.fg)} / 0.1)`,
    "--panel": `rgb(${rgb(t.surface)} / ${dark ? 0.94 : 0.96})`,
    "--btn": t.btn,
    "--btn-fg": t.btnFg,
    "--btn-hover": t.btnHover,
    "--btn-2": dark ? `rgb(${rgb(t.fg)} / 0.08)` : t.bgAlt,
    "--btn-2-hover": dark ? `rgb(${rgb(t.fg)} / 0.14)` : mixHex(t.fg, t.bgAlt, 0.04),
  };
  for (const [name, [fill, text]] of Object.entries(r)) {
    v[`--${name}`] = fill;
    v[`--${name}-text`] = text;
    v[`--${name}-rgb`] = rgb(fill);
  }
  for (const [name, [fill, text]] of Object.entries(t.states)) {
    v[`--${name}`] = fill;
    v[`--${name}-text`] = text;
    v[`--${name}-rgb`] = rgb(fill);
  }
  v["--ai-fill"] = `linear-gradient(90deg, ${r.cyan[0]}, ${r.cyan[0]} 35%, ${r.orange[0]} 80%, ${r.orange[0]})`;
  return v;
}

const decl = (vars: Record<string, string>) =>
  Object.entries(vars)
    .map(([k, v]) => `${k}:${v}`)
    .join(";");

/**
 * What is dark in both themes (the contact band and the footer, the terminal) takes the palette's
 * dark tokens: text, lines, buttons and the named colours.
 */
export function darkVars(p: Palette): Record<string, string> {
  const d = p.dark;
  const v: Record<string, string> = {
    "color-scheme": "dark",
    "--fg": d.fg,
    "--fg-rgb": rgb(d.fg),
    "--muted": d.muted,
    "--dim": d.muted,
    "--line": d.line,
    "--line-strong": d.lineStrong,
    "--btn": d.btn,
    "--btn-fg": d.btnFg,
    "--btn-hover": d.btnHover,
    "--btn-2": `rgb(${rgb(d.fg)} / 0.08)`,
    "--btn-2-hover": `rgb(${rgb(d.fg)} / 0.14)`,
    "--accent": d.accent,
  };
  for (const [name, [fill, text]] of [...Object.entries(d.roles), ...Object.entries(d.states)]) {
    v[`--${name}`] = fill;
    v[`--${name}-text`] = text;
    v[`--${name}-rgb`] = rgb(fill);
  }
  return v;
}

/**
 * The CSS that puts a palette on the page. `scope` narrows it to `<html>` elements that match (the
 * /paletas page uses `[data-paleta="noche"]`); with none, it is the whole site's. Every selector
 * starts at `html[data-theme…]`, one step more specific than globals.css, so it wins wherever the
 * stylesheet loads.
 */
export function paletteCss(p: Palette, scope = ""): string {
  const root = `html${scope}`;
  const d = p.dark;
  const l = p.light;
  const conic = (t: ModeTokens) => {
    const r = t.roles;
    return `conic-gradient(from var(--ai-angle), ${r.cyan[0]}, ${r.indigo[0]}, ${r.cyan[0]}, ${r.orange[0]}, ${mixHex(r.orange[0], "#ffffff", 0.7)}, ${r.orange[0]}, ${r.cyan[0]})`;
  };
  const [l2, l2h] = btn2OnCard(l);
  const rules: [string, Record<string, string>][] = [
    [`${root}[data-theme="dark"]`, { "color-scheme": "dark", ...modeVars(d, "dark") }],
    [`${root}[data-theme="light"]`, { "color-scheme": "light", ...modeVars(l, "light") }],
    // an element that sets its own theme inside the page (a project card's visual is `data-theme="dark"`)
    [`${root}[data-theme] [data-theme="dark"]`, { "color-scheme": "dark", ...modeVars(d, "dark") }],
    [`${root}[data-theme] [data-theme="light"]`, { "color-scheme": "light", ...modeVars(l, "light") }],
    [`${root}[data-theme]`, { "--project-card": p.projectCard }],
    [`${root}[data-theme] :is(.band-dark, .mac-window)`, darkVars(p)],
    [`${root}[data-theme] .band-dark`, { background: d.bg }],
    [`${root}[data-theme="dark"] .band-dark`, { background: d.card, "box-shadow": `inset 0 1px 0 ${d.line}, inset 0 -1px 0 ${d.line}` }],
    [`${root}[data-theme] .mac-window`, { background: d.card, color: d.fg }],
    [`${root}[data-theme] .mac-window .mac-bar`, { background: d.surface2, color: d.muted }],
    [`${root}[data-theme] .photo-card`, { background: p.projectCard }],
    // the Skills network's discs in the dark theme: glass tinted by the node's colour over the palette's card (globals.css has the profile's #0b121c)
    [
      `${root}[data-theme="dark"] .net-node:not(.net-logo) .net-disc`,
      { background: `radial-gradient(circle at 34% 26%, rgb(var(--d-rgb) / 0.3), rgb(var(--d-rgb) / 0.08) 52%, rgb(var(--d-rgb) / 0.02) 74%), ${d.card}` },
    ],
    [`${root}[data-theme="dark"] .ai-glow`, { "--ai-grad": conic(d) }],
    [`${root}[data-theme="light"] .ai-glow`, { "--ai-grad": conic(l) }],
    [`${root}[data-theme="dark"] .nav-pill`, { background: `rgb(${rgb(d.surface)} / 0.72)` }],
    [`${root}[data-theme="light"] .nav-pill`, { background: `rgb(${rgb(l.surface)} / 0.72)`, "--muted": navMuted(l) }],
    [`${root}[data-theme="light"] :is(.section-alt, .card)`, { "--btn-2": l2, "--btn-2-hover": l2h }],
    [`${root}[data-theme="light"] .section-alt .card`, { "--btn-2": l.bgAlt, "--btn-2-hover": mixHex(l.fg, l.bgAlt, 0.04) }],
  ];
  return rules.map(([sel, vars]) => `${sel}{${decl(vars)}}`).join("\n");
}

/** The browser bar's colour (the layout's `themeColor`): the palette's background in each theme. */
export function themeColors(p: Palette) {
  return (["dark", "light"] as const).map((m) => ({ media: `(prefers-color-scheme: ${m})`, color: p[m].bg }));
}

/** The same, laid out to read or paste (the «copy tokens» button). */
export function paletteCssPretty(p: Palette): string {
  const head = `/* Paleta ${p.letter} · ${p.name} (tema principal: ${p.base === "dark" ? "oscuro" : "claro"}).\n   Para aplicarla a toda la web: SITE_PALETTE = "${p.id}" en lib/paletas.ts. */\n`;
  return (
    head +
    paletteCss(p)
      .split("\n")
      .map((rule) => {
        const i = rule.indexOf("{");
        const body = rule.slice(i + 1, -1).split(/;(?![^(]*\))/);
        return `${rule.slice(0, i)} {\n${body.map((d) => `  ${d.replace(":", ": ")};`).join("\n")}\n}`;
      })
      .join("\n")
  );
}

/**
 * The colours the 3D figures and the project scenes are drawn in, in the order lib/chip-cloud.ts
 * lists them (`AI`, `AI_LIGHT`): signal, mark, a second signal, a second mark. lib/chip-cloud.ts,
 * components/figures/scene.ts and components/projects/ProjectScene.tsx read them (and
 * app/[lang]/opengraph-image.tsx the dark tokens) when a palette is applied; with none they keep their own.
 */
export function figureColors(p: Palette, mode: Mode) {
  const t = p[mode];
  return { ink: t.fg, points: [t.roles.cyan[0], t.roles.orange[0], t.roles.indigo[0], t.roles.orange[1]] as const };
}
