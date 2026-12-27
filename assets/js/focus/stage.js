//# allFunctionsCalledOnLoad
// Focus kit · the stage: one root <svg class="fk-svg"> per figure, a fixed layout per stage width
// (designed at 1 user unit = 1 CSS px at the narrowest stage it serves), redrawn when the layout
// changes, and fitted to the stage so that it is never drawn below scale 1 (text keeps its px size).
import { resetIds } from './svg.js';
import { audit } from './audit.js';
import { heroOf, inHero } from './tokens.js';
import { holdLabels, settleLabels } from './labels.js';
import { breathe } from './motion.js';

/** Fitting defaults: a layout grows with its stage up to `max` (×), then stays at that scale, centred. */
export const FIT = { max: 1.5, widest: 1600 };
/** ms of small steps done in one go while a figure mounts */
const SLICE = 12;
/** the clip that keeps a stage out of sight until its figure is mounted */
export const UNSEEN = 'inset(50%)';

/**
 * await focusStage(ctx, { layouts, draw, onLayout, pick, setAspect = true, svg, names })
 *   layouts  { desktop: { w, h }, tablet?: { w, h }, compact: { w, h }, ...more }: design sizes in px.
 *            Each layout is designed at the narrowest stage width it serves: compact 328 (a 360 px
 *            phone), tablet 600, desktop 1152. Optional per layout: from (the narrowest stage width it
 *            may be picked at; default w), max (the largest scale; default FIT.max).
 *   draw     (root, L, st) => void, L = { name, w, h, x0, x1, scale }: draws the whole scene into
 *            root. x0..x1 is the widest band of user units the plate can show for this layout (it
 *            is wider than 0..w when the layout is centred on a wide plate): full-bleed fills draw
 *            from x0 to x1. scale is the stage px per unit at draw time (it can change later
 *            without a redraw; st.view has the current value). In a figure set on a hero ground (the cover's
 *            data-ground) it runs inside inHero(): tone() then gives that ground's tones.
 *            It may be a generator (`*draw(root, L, st) { ...; yield; ... }`): while the figure mounts the page
 *            gets a turn at every `yield`, so that a large scene does not hold up scrolling; a redraw runs it through.
 *            Nothing of the scene shows before the figure is mounted.
 *   onLayout (L) => void: called after draw() on every later layout change (not the first draw)
 *   pick     ({ width, compact, layouts }) => layout name; default: see pickLayout()
 *   setAspect  true: the kit sets the stage's aspect to the picked layout's (fitted) shape on every
 *            layout or width change. false if the module calls ctx.setAspect itself; then the
 *            viewBox is the design box and the site's meet scaling applies (no centring).
 *   svg      { interactive, label }: passed to ctx.createSVG; interactive: true for a stage with
 *            keyboard-reachable hit targets (it drops aria-hidden and names the group)
 *   names    a namer(ctx) (name.js): attached to the root, cleared before each draw and synced after
 * → { root, layout, view, redraw(), audit() }
 * Waits for Jost before the first draw, so labels measure in the right face. Registers
 * window.__fk.audit for tools/shot.mjs and the console.
 */
export async function focusStage(ctx, { layouts, draw, onLayout = null, pick = null, setAspect = true, svg = {}, names = null }) {
  const keys = Object.keys(layouts);
  const wide = layouts.desktop ? 'desktop' : keys.filter((n) => n !== 'compact').sort((a, b) => layouts[b].w - layouts[a].w)[0] || keys[0];
  const narrow = layouts.compact ? 'compact' : keys.slice().sort((a, b) => layouts[a].w - layouts[b].w)[0];
  // the reserve the site build reads (desktop, compact); render() then sets the picked layout's shape
  if (setAspect) ctx.setAspect(layouts[wide].w / layouts[wide].h, layouts[narrow].w / layouts[narrow].h);
  const choose = pick || ((o) => pickLayout(layouts, o));
  const widest = Math.max(FIT.widest, ...keys.map((k) => layouts[k].w));
  const bleed = (L) => {
    const vw = Math.max(L.w, widest / Math.min(widest / L.w, L.max ?? FIT.max));
    return [-(vw - L.w) / 2, L.w + (vw - L.w) / 2];
  };
  const fit = (L, W) => {
    if (!setAspect || !(W > 0)) return { s: W > 0 ? W / L.w : 1, vw: L.w };   // the site's meet scaling
    const s = Math.min(W / L.w, L.max ?? FIT.max);
    return { s, vw: Math.max(L.w, W / s) };
  };
  const interactive = !!svg.interactive || !!names;
  const first = layouts[choose({ width: ctx.width, compact: ctx.compact, layouts })];
  const root = ctx.createSVG({ viewBox: `0 0 ${first.w} ${first.h}`, className: 'fk-svg', interactive, label: svg.label });
  root.dataset.fkIds = ctx.uid('fk');
  await fontsReady();
  let current = null, view = null, ratio = 0, drawnAt = 0;
  const render = (force) => { for (const part of rendering(force)) void part; };
  const st = {
    root,
    names,
    get layout() { return current && { name: current, ...layouts[current] }; },
    /** the visible box in user units and the current scale: { x0, x1, w, h, s } */
    get view() { return view && { ...view }; },
    redraw: () => render(true),
    audit: (o) => audit(root, o),
  };
  names?.mount(root, st);
  // a render in parts: at a `yield` the page may have a turn (the mount), or the next part follows at once
  function* rendering(force) {
    const W = drawnAt = ctx.width;
    const name = choose({ width: W, compact: ctx.compact, layouts });
    const L = layouts[name];
    const f = fit(L, W);
    const x0 = -(f.vw - L.w) / 2;
    view = { x0, x1: x0 + f.vw, w: f.vw, h: L.h, s: f.s, name };
    const relayout = name !== current;
    const changed = relayout && current !== null;
    root.setAttribute('viewBox', `${Math.round(x0 * 100) / 100} 0 ${Math.round(f.vw * 100) / 100} ${L.h}`);
    if (relayout || force) {
      current = name;
      for (const c of [...root.childNodes]) if (c !== root.defs) c.remove();
      // The text scale (--u: user units per CSS px, ctx.refreshTextScale), as it will read once
      // the stage takes this layout's shape, set while the root is empty: set after the draw, a new value
      // restyles everything drawn. Only at 1 or under, where every size that scales by it (the .t-*
      // classes) stays at its floor, so the scene draws and measures exactly as it would without it.
      const u = (1 / f.s).toFixed(3), u0 = root.style.getPropertyValue('--u');
      if (+u <= 1 && (!u0 || +u0 <= 1)) root.style.setProperty('--u', u);
      resetIds(root);
      names?.reset();
      const [bx0, bx1] = bleed(L);
      const paint = () => draw(root, { name, ...L, x0: Math.min(bx0, x0), x1: Math.max(bx1, x0 + f.vw), scale: f.s }, st);
      const hero = heroOf(root), part = (fn) => holdLabels(() => (hero ? inHero(fn, hero) : fn()));
      const parts = part(paint);
      if (typeof parts?.next === 'function') while (!part(() => parts.next()).done) { yield; settleLabels(); }
      yield;
      settleLabels();
      yield;
      if (names) yield* names.fitting();
    } else names?.refresh();
    if (setAspect) {
      const r = f.vw / L.h;
      if (Math.abs(r - ratio) > 1e-4) { ratio = r; ctx.setAspect(r, r); }
    }
    ctx.refreshTextScale();
    if (changed && onLayout) onLayout({ name, ...L });
  }
  // The first draw. While a figure mounts, the page has a turn between its parts; a half-drawn scene, or one the figure has
  // not set its state on, is kept out of sight till it is mounted (by a clip: the namer reads opacity and visibility),
  // and with it a crowd's canvas (sprites.js). A stage made later draws at once.
  const fig = root.closest('figure.is-loading');
  if (fig) {
    root.style.clipPath = UNSEEN;
    fig.addEventListener('so:figure-mounted', () => { for (const n of root.parentNode?.children || []) if (n.style?.clipPath === UNSEEN) n.style.removeProperty('clip-path'); }, { once: true });
    for (let t = 0, r = rendering(true); ;) {
      const t0 = performance.now(), p = r.next(); t += performance.now() - t0;
      if (p.done) break;
      if (p.value !== 'small' || t > SLICE) { t = 0; await breathe(); }
    }
  } else render(true);
  // ctx.onResize calls its handler at once, mostly at the width just drawn at: that call would change nothing
  // (the same layout, viewBox, shape and text scale) and only lay the page out again, so it is skipped
  let now = true;
  ctx.onResize(() => { if (now && ctx.width === drawnAt) return; render(false); });
  now = false;
  window.__fk = Object.assign(window.__fk || {}, { audit });
  return st;
}

/**
 * The default layout pick at a stage width:
 *   - compact (or the narrowest layout) when the site's figure frame says compact (stage < 600 px);
 *   - else the widest other layout whose `from` (default: its design width) the stage reaches, so a
 *     layout is never drawn below scale 1 and its 12 px text stays 12 px;
 *   - else (a stage narrower than every wide layout, and no tablet layout) compact, fitted: it grows
 *     up to its `max` scale and is centred on the plate.
 */
export function pickLayout(layouts, { width, compact }) {
  const keys = Object.keys(layouts);
  const narrow = layouts.compact ? 'compact' : keys.slice().sort((a, b) => layouts[a].w - layouts[b].w)[0];
  if (compact) return narrow;
  const wide = keys.filter((n) => n !== narrow).sort((a, b) => layouts[b].w - layouts[a].w);
  for (const n of wide) if (!(width > 0) || width >= (layouts[n].from ?? layouts[n].w)) return n;
  return narrow;
}

/** resolves when the in-stage faces have loaded (or after 3 s) */
export function fontsReady() {
  if (!document.fonts?.load) return Promise.resolve();
  const load = Promise.all(['600 15px Jost', '450 13px Jost', '500 40px Jost'].map((f) => document.fonts.load(f))).catch(() => {});
  return Promise.race([load, new Promise((r) => setTimeout(r, 3000))]);
}
