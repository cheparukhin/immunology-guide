// Focus kit dev page · a small stand-in for the figure framework's ctx (assets/js/ui/figures.js),
// with only what the kit and the demos use: the stage size and compact flag, setAspect (the same CSS
// variables, so the site's stage CSS and container query apply unchanged), createSVG, uid, onResize,
// refreshTextScale, on, loop, reducedMotion, announce, gsap and ctx.ui (the site's controls).
// The dev page cannot mount through the real loader: tools/check.mjs expects every
// figure.fig[data-figure] on a root page to have a module in assets/js/figures/.
import { loadGsap, COMPACT_BELOW } from '../../ui/figures.js';
import { createUI } from '../../ui/controls.js';

const NS = 'http://www.w3.org/2000/svg';
const rmQuery = matchMedia('(prefers-reduced-motion: reduce)');

export async function devContext(fig) {
  const gsap = await loadGsap();
  const id = fig.id || 'dev';
  const stage = fig.querySelector(':scope > .fig__stage');
  const controls = fig.querySelector(':scope > .fig__controls');
  const caption = fig.querySelector(':scope > .fig__caption');
  const abort = new AbortController();
  const resizeFns = [];
  const roots = new Set();
  let size = { width: Math.round(stage.clientWidth), height: Math.round(stage.clientHeight) };
  let compact = size.width > 0 && size.width < COMPACT_BELOW;
  fig.classList.toggle('is-compact', compact);
  const live = document.createElement('p');
  live.className = 'visually-hidden';
  live.setAttribute('aria-live', 'polite');
  fig.append(live);
  const counts = new Map();
  let lastW = -1, lastH = -1;
  const fire = () => {
    const w = Math.round(stage.clientWidth), hh = Math.round(stage.clientHeight);
    if (!w || (w === lastW && hh === lastH)) return;
    lastW = w; lastH = hh;
    size = { width: w, height: hh };
    compact = w < COMPACT_BELOW;
    fig.classList.toggle('is-compact', compact);
    for (const fn of resizeFns) { try { fn({ ...size, compact }); } catch (e) { console.error(`[dev ${id}] onResize threw`, e); } }
    textScale();
  };
  const textScale = () => {
    for (const r of roots) {
      const vb = r.viewBox?.baseVal, b = r.getBoundingClientRect();
      if (vb?.width && b.width) r.style.setProperty('--u', (vb.width / b.width).toFixed(3));
    }
  };
  new ResizeObserver(() => requestAnimationFrame(fire)).observe(stage);
  const ctx = {
    id, fig, stage, controls, caption, gsap, signal: abort.signal,
    get width() { return size.width; },
    get compact() { return compact; },
    get reducedMotion() { return rmQuery.matches; },
    uid(kind = 'id') { const n = (counts.get(kind) || 0) + 1; counts.set(kind, n); return `${id}-${kind}-${n}`; },
    createSVG({ viewBox = '0 0 960 540', className = '', interactive = false, parent = stage, label } = {}) {
      const r = document.createElementNS(NS, 'svg');
      r.setAttribute('viewBox', viewBox);
      r.setAttribute('class', `fig__svg ${className}`.trim());
      r.setAttribute('preserveAspectRatio', 'xMidYMid meet');
      r.setAttribute('focusable', 'false');
      if (interactive) { r.setAttribute('role', 'group'); if (label) r.setAttribute('aria-label', label); } else r.setAttribute('aria-hidden', 'true');
      r.defs = document.createElementNS(NS, 'defs');
      r.append(r.defs);
      parent.append(r);
      roots.add(r);
      return r;
    },
    setAspect(d, c) {
      stage.style.setProperty('--fig-aspect', String(d));
      stage.style.setProperty('--fig-aspect-compact', String(c ?? d));
      requestAnimationFrame(fire);
    },
    refreshTextScale: textScale,
    onResize(fn) { resizeFns.push(fn); if (size.width) fn({ ...size, compact }); },
    on(target, type, fn, opts = {}) { target.addEventListener(type, fn, { ...opts, signal: abort.signal }); },
    loop(fn, { autoplay = false } = {}) {
      let raf = 0, last = 0, t = 0;
      const frame = (now) => { raf = requestAnimationFrame(frame); const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60; last = now; t += dt; fn(dt, t); };
      const h = {
        play() { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } return h; },
        pause() { cancelAnimationFrame(raf); raf = 0; return h; },
        tick(dt = 0) { fn(dt, t); return h; },
        get playing() { return raf !== 0; },
      };
      if (autoplay) h.play();
      return h;
    },
    announce(text) { live.textContent = ''; requestAnimationFrame(() => { live.textContent = text; }); },
  };
  ctx.ui = createUI(ctx);
  requestAnimationFrame(fire);
  return ctx;
}
