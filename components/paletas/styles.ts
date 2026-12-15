import { PALETTES, paletteCss } from "@/lib/paletas";

/**
 * The /paletas page's CSS: the six palettes, each scoped to `html[data-paleta="…"]` (the page sets that
 * attribute before the first paint), and the few rules of its own UI. Only on this page.
 */
const LAB = `
.pl-sec{padding-block:56px}
@media (min-width:768px){.pl-sec{padding-block:72px}}
.pl-bar{position:sticky;top:0;z-index:40;background:rgb(var(--bg-rgb) / 0.94);border-bottom:1px solid var(--line)}
#ficha{scroll-margin-top:64px}
.pl-bar-in{display:flex;flex-wrap:wrap;align-items:center;gap:10px 18px;padding-block:10px}
.pl-group{display:flex;flex-wrap:wrap;gap:6px;margin:0;padding:0;border:0;min-width:0}
.pl-opt{position:relative;display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 12px;border-radius:999px;border:1px solid var(--line-strong);color:var(--muted);font-size:14px;font-weight:500;cursor:pointer;user-select:none;transition:color .15s,border-color .15s,background-color .15s}
.pl-opt input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}
.pl-opt:hover{color:var(--fg);border-color:rgb(var(--fg-rgb) / 0.5)}
.pl-opt:has(:checked){background:var(--fg);border-color:var(--fg);color:var(--bg)}
.pl-opt:has(:focus-visible){outline:2px solid var(--accent);outline-offset:2px}
.pl-letter{font-family:var(--font-label);font-size:14px}
.pl-dots{display:inline-flex}
.pl-dots i{width:11px;height:11px;border-radius:999px;box-shadow:0 0 0 1px rgb(var(--fg-rgb) / 0.28)}
.pl-opt:has(:checked) .pl-dots i{box-shadow:0 0 0 1px rgb(var(--bg-rgb) / 0.5)}
.pl-dots i+i{margin-left:-3px}
.pl-swatches{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,210px),1fr));gap:14px 18px}
.pl-sw{display:flex;align-items:center;gap:12px;min-width:0}
.pl-sw-chip{flex:none;display:flex;width:44px;height:44px;border-radius:10px;overflow:hidden;box-shadow:inset 0 0 0 1px rgb(var(--fg-rgb) / 0.16)}
.pl-sw-chip span{flex:1}
.pl-sw dt{font-size:14px;font-weight:500;color:var(--fg);line-height:1.3}
.pl-sw dd{font-family:var(--font-label);font-size:12px;color:var(--muted);line-height:1.45;overflow-wrap:anywhere}
.pl-tiles{display:grid;gap:12px}
@media (min-width:640px){.pl-tiles{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (min-width:1024px){.pl-tiles{grid-template-columns:repeat(3,minmax(0,1fr))}}
.pl-tile{position:relative;display:flex;flex-direction:column;gap:10px;min-height:170px;padding:18px;border-radius:16px;text-align:left;cursor:pointer;box-shadow:inset 0 0 0 1px rgb(var(--fg-rgb) / 0.12)}
.pl-tile[aria-pressed="true"]{outline:2px solid var(--fg);outline-offset:3px}
.pl-tile:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
.pl-tile-name{font-family:var(--font-heading);font-size:19px;font-weight:600;line-height:1.15;letter-spacing:-0.01em}
.pl-tile-btn{display:inline-flex;align-items:center;height:28px;padding:0 12px;border-radius:999px;font-size:12px;font-weight:600}
.pl-axis{font-family:var(--font-label);font-size:12px;fill:var(--muted)}
.pl-net{position:relative;aspect-ratio:400 / 340}
.net.pl-net{cursor:default}
.pl-net .net-node{opacity:1;translate:-50% -50%;cursor:default;--k:0.72}
.pl-code{margin:0;padding:18px 20px;overflow-x:auto;font-family:var(--font-label);font-size:13px;line-height:1.75;color:var(--fg)}
.pl-table{width:100%;border-collapse:collapse;font-size:13px}
.pl-table th,.pl-table td{padding:8px 10px;border-bottom:1px solid var(--line);text-align:left;vertical-align:middle}
.pl-table th{font-family:var(--font-label);font-weight:500;color:var(--muted)}
.pl-table td:last-child,.pl-table th:last-child{text-align:right;white-space:nowrap}
.pl-pair{display:inline-flex;align-items:center;justify-content:center;width:34px;height:24px;border-radius:6px;font-size:12px;font-weight:600;box-shadow:inset 0 0 0 1px rgb(var(--fg-rgb) / 0.16)}
.pl-details summary{cursor:pointer;width:fit-content;font-size:14px;font-weight:500;color:var(--accent)}
.pl-details summary:focus-visible{outline:2px solid var(--accent);outline-offset:3px;border-radius:4px}
.pl-kbd{font-family:var(--font-label);font-size:0.92em;padding:1px 6px;border-radius:6px;background:rgb(var(--fg-rgb) / 0.07);color:var(--fg)}
/* phones: the diagrams' type grows in their own units, so it stays readable once scaled down */
@media (max-width:639px){.pl-axis{font-size:17px}.pl-net{aspect-ratio:400 / 620}.pl-net .net-node{--k:0.6}.pl-net .net-label{font-size:12px;max-width:84px}}
@media (prefers-reduced-motion:reduce){.pl-opt{transition:none}}
`;

export const PAGE_CSS = PALETTES.map((p) => paletteCss(p, `[data-paleta="${p.id}"]`)).join("\n") + LAB;
