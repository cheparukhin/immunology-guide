//# allFunctionsCalledOnLoad
// Focus kit · the loupe: a magnified view of one place, tied to its source by a dashed ring round the source and the
// two outer tangents between the circles, its paper window inside a rim that swells with the light; and the
// magnifier, a rectangular window.
import { el, g, fx, uid } from './svg.js';
import { INK, PEN } from './tokens.js';
import * as I from './ink.js';
import { sourceRing } from './contact.js';
import { label as drawLabel, badge as drawBadge } from './labels.js';

/** the rim of a lens of radius r about (0, 0): the pen's line, 2.2 px nominal, as filled path data (evenodd) */
const rimD = (r) => I.memo(`lens/${fx(r)}`, () => I.ring([I.ellipse(0, 0, r, r, 0, 16)], 2.2, I.LIGHT, 2, 0.55, 1.5));

/**
 * loupe(parent, { cx, cy, r, from: { x, y, r }, k = 1, fill = INK.paper, connector = true, rim = the pen's ink, layout })
 *   → { grp, inner, labels, map(lx, ly) → [x, y], k, R, label(opts), badge(at, n, opts), ring, tangents, rim }
 * Draw the magnified content into `inner`, in local units: (0, 0) is the loupe's centre and its rim
 * is at radius R = r / k (so k = 2 draws local units twice as large). Content is clipped to the rim.
 * The rim is drawn above the content, and the `labels` layer above the rim. A lens holds at most about three kinds
 * of part.
 * k scales shades and line widths with the drawing; for molecules, keep k = 1 and draw at a larger
 * s (px per nm) instead, so shades and contours stay the weight they are everywhere else.
 * The source is contact.js sourceRing()'s, returned as `source` (its set() moves it, for a source that moves; null
 * without `from`); `ring` is its dashed ring, `tangents` its two lines (x1, y1 on the source) and `rim` the lens rim's
 * <path>, for a figure that fades them.
 *
 * Labels never go inside `inner` (they would scale with k). Place them with label() or badge(): the
 * target is a local point (mapped through k), the text sits at a fixed offset from it in stage px,
 * so the type keeps its size whatever the magnification:
 *   lp.label({ at: [lx, ly], off: [dx, dy], name, gloss, ...label() options })
 *   lp.badge([lx, ly], 2, { off: [14, -12], fill })
 * off may be one [dx, dy] or one per layout ({ desktop: [..], compact: [..] }), read with the
 * loupe's `layout` name. A label gets a leader from its block to the target; a badge has none.
 * parent: the group to draw into (default the loupe's labels layer).
 */
export function loupe(parent, { cx, cy, r, from = null, k = 1, fill = INK.paper, connector = true, rim = PEN, layout = null }) {
  const grp = g(parent, { class: 'fk-loupe' });
  const source = from ? sourceRing(grp, { ...from, to: connector ? { cx, cy, r } : null, color: rim }) : null;
  const id = uid(parent, 'lp');
  const cp = el('clipPath', { id }, grp);
  el('circle', { cx, cy, r }, cp);
  const win = g(grp, { 'clip-path': `url(#${id})` });
  // the paper window is ground: text on it is not "text on art" (audit.js)
  el('circle', { cx, cy, r, fill, class: 'fk-ground' }, win);
  const inner = g(win, { transform: `translate(${fx(cx)},${fx(cy)}) scale(${fx(k)})` });
  const rimEl = el('path', { d: rimD(r), fill: rim, 'fill-rule': 'evenodd', transform: `translate(${fx(cx)},${fx(cy)})`, class: 'fk-pen' }, grp);
  const labels = g(grp, { class: 'fk-loupe-labels' });
  const map = (lx, ly) => [cx + lx * k, cy + ly * k];
  const offOf = (off) => {
    if (!off) return [0, 0];
    if (Array.isArray(off)) return off;
    return off[layout] || off.default || [0, 0];
  };
  return {
    grp, inner, labels, k, R: r / k, map, layout, source, ring: source && source.ring, tangents: source ? source.lines : [], rim: rimEl,
    /** a label at a fixed px offset from a local point, with a leader to it */
    label({ at, off, parent: pp = labels, ...o }) {
      const t = map(at[0], at[1]), [dx, dy] = offOf(off);
      return drawLabel(pp, { ...o, x: t[0] + dx, y: t[1] + dy, to: o.to === undefined ? t : o.to });
    },
    /** a numbered disc at a fixed px offset from a local point (phone keys) */
    badge(at, n, { off, parent: pp = labels, ...o } = {}) {
      const t = map(at[0], at[1]), [dx, dy] = offOf(off);
      return drawBadge(pp, t[0] + dx, t[1] + dy, n, o);
    },
  };
}

/**
 * magnifier(parent, { x, y, w, h, from = null, fill = INK.paper, rim = the pen's ink }) → { grp, inner, rim, source }
 * A rectangular magnified window (a contact drawn larger, beside the scene): a clipped paper ground
 * (fk-ground, so text on it is not text on art) and a rim drawn above the content. Draw into `inner`
 * in stage units; it is clipped to the window. from: the spot it magnifies, { x, y, r } or a box { x0, y0, x1, y1 }
 * (sourceRing()'s, with its `side` and `inset`): drawn under the window, ringed and tied to it by two lines, and
 * returned as `source`, whose set() moves it. rim: the rim's rect element.
 */
export function magnifier(parent, { x, y, w, h, from = null, fill = INK.paper, rim = PEN }) {
  const grp = g(parent, { class: 'fk-magnifier' });
  const source = from ? sourceRing(grp, { ...from, to: { x, y, w, h }, color: rim }) : null;
  const id = uid(parent, 'mg');
  const cp = el('clipPath', { id }, grp);
  el('rect', { x, y, width: w, height: h }, cp);
  const win = g(grp, { 'clip-path': `url(#${id})` });
  el('rect', { x, y, width: w, height: h, fill, class: 'fk-ground' }, win);
  const inner = g(win);
  const rimEl = el('rect', { x, y, width: w, height: h, fill: 'none', stroke: rim, 'stroke-width': 1.1 }, grp);
  return { grp, inner, rim: rimEl, source };
}
