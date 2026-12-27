/** Se ejecuta dentro de la página: recorre las paradas y mide los fotogramas de cada una. */
export const MEDIR = `return (async () => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const t0 = performance.now(); while (!document.querySelector('.stage[data-live]') && performance.now() - t0 < 20000) await wait(100);
  const st = document.querySelector('.stage'); const c = document.createElement('canvas').getContext('webgl2'); const d = c && c.getExtension('WEBGL_debug_renderer_info');
  const out = { directo: st.hasAttribute('data-live'), tarda: Math.round(performance.now() - t0), nivel: st.dataset.tier, gpu: c ? c.getParameter(d ? d.UNMASKED_RENDERER_WEBGL : c.RENDERER) : null, f: !!(c && c.getExtension('EXT_color_buffer_float')), hf: !!(c && c.getExtension('EXT_color_buffer_half_float')), dpr: devicePixelRatio, ventana: innerWidth + 'x' + innerHeight, paradas: [] };
  const fps = (ms) => new Promise((r) => { const a = []; let l = performance.now(); const t = l; const f = (n) => { a.push(n - l); l = n; n - t < ms ? requestAnimationFrame(f) : r(a.slice(1).sort((x, y) => x - y)); }; requestAnimationFrame(f); });
  const list = [...document.querySelectorAll('[data-stop]')];
  for (const s of list) { const y0 = scrollY, y1 = Math.max(0, s.getBoundingClientRect().top + scrollY); const t = performance.now(); const go = (async () => { while (performance.now() - t < 900) { const k = Math.min(1, (performance.now() - t) / 900); window.scrollTo(0, y0 + (y1 - y0) * k); await new Promise(requestAnimationFrame); } window.scrollTo(0, y1); })();
    const viaje = await fps(1800); await go; const quieto = await fps(1200); const m = (a, q) => +(a[Math.min(a.length - 1, Math.floor(a.length * q))] || 0).toFixed(1);
    out.paradas.push([s.dataset.targetId || s.id || s.querySelector('.lbl')?.textContent, 'viaje', m(viaje, .5), m(viaje, .95), 'quieto', m(quieto, .5), m(quieto, .95)]); }
  out.sigue = st.hasAttribute('data-live'); out.calidad = st.dataset.quality || 'completa'; const cv = document.querySelector('.stage canvas'); out.lienzo = cv && cv.width + 'x' + cv.height; return out; })()`;
