/**
 * WCAG 2 contrast for the palettes in lib/paletas.ts: every pair of a palette where text sits on a
 * background, with its ratio. The /paletas page shows it; `npm run check:palettes` fails if one is
 * under AA.
 */
import { btn2OnCard, mixHex, navMuted, type Mode, type Palette } from "./paletas";

const channel = (v: number) => {
  const s = v / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
export function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => channel(parseInt(hex.slice(i, i + 2), 16)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a: string, b: string) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

export type Check = {
  /** what it is, in words */
  label: string;
  fg: string;
  /** the background it is worst on */
  bg: string;
  ratio: number;
  /** 4.5 for text, 3 for focus rings and large type */
  min: number;
};

/** The worst of `fg` over several backgrounds. */
function worst(label: string, fg: string, bgs: string[], min = 4.5): Check {
  let pick = { bg: bgs[0], ratio: Infinity };
  for (const bg of bgs) {
    const ratio = contrast(fg, bg);
    if (ratio < pick.ratio) pick = { bg, ratio };
  }
  return { label, fg, ...pick, min };
}

const DOMAIN: Record<string, string> = {
  orange: "IA (marcas)",
  cyan: "Automatización (señal)",
  blue: "Datos",
  purple: "Operaciones",
  green: "Software",
  indigo: "Acento extra 1",
  pink: "Acento extra 2",
};
const STATE: Record<string, string> = { success: "Éxito", warning: "Aviso", error: "Error" };

/** Every text pair of one theme of a palette. */
export function checks(p: Palette, mode: Mode): Check[] {
  const t = p[mode];
  const d = p.dark;
  const grounds = [t.bg, t.bgAlt, t.card, t.card2, t.surface2];
  const out: Check[] = [
    worst("Texto", t.fg, grounds),
    worst("Texto atenuado", t.muted, grounds),
    worst("Etiquetas", t.dim, grounds),
    worst("Enlaces", t.accent, grounds),
    worst("Foco (anillo)", t.accent, [t.bg, t.bgAlt, t.card, t.card2], 3),
    worst("Botón principal", t.btnFg, [t.btn, t.btnHover]),
  ];
  // the secondary button: translucent ink in dark, a grey of its own in light (globals.css and paletteCss)
  const btn2 =
    mode === "dark"
      ? [t.bg, t.bgAlt, t.card].flatMap((b) => [mixHex(t.fg, b, 0.08), mixHex(t.fg, b, 0.14), mixHex(t.fg, b, 0.16)])
      : [t.bgAlt, mixHex(t.fg, t.bgAlt, 0.04), ...btn2OnCard(t)];
  out.push(worst("Botón secundario", t.fg, btn2));
  for (const [name, [fill, text]] of Object.entries(t.roles)) {
    // on every background, and on its own 10 % tint (badges)
    const tints = [t.bg, t.card, t.card2].map((b) => mixHex(fill, b, 0.1));
    out.push(worst(`Dominio: ${DOMAIN[name]}`, text, [...grounds, ...tints]));
  }
  for (const [name, [fill, text]] of Object.entries(t.states)) {
    const tints = [t.bg, t.card].map((b) => mixHex(fill, b, 0.1));
    out.push(worst(`Estado: ${STATE[name]}`, text, [...grounds, ...tints]));
  }
  if (mode === "light") out.push(worst("Navegación (gris sobre fondo oscuro)", navMuted(t), ["#b8b8b8", t.bg]));
  // dark in both themes: the contact band and the footer, the terminal, the project cards
  const band = [d.bg, d.card];
  out.push(
    worst("Banda oscura: texto", d.fg, band),
    worst("Banda oscura: atenuado", d.muted, band),
    worst("Banda oscura: enlaces", d.accent, band),
    worst("Banda oscura: botón", d.btnFg, [d.btn, d.btnHover]),
    worst("Terminal", d.muted, [d.card, d.surface2]),
    worst("Tarjeta de proyecto", "#ffffff", [p.projectCard]),
  );
  return out;
}

export const passes = (c: Check) => c.ratio >= c.min;
/** 4.5:1 → "4,5:1" (Spanish decimals) */
export const ratioText = (r: number) => `${(Math.floor(r * 10) / 10).toFixed(1).replace(".", ",")}:1`;
