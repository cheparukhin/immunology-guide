// Focus kit · the loupe: a magnified view of one place, joined to its source by a ring round the
// source and the two outer tangents between the circles; and the magnifier, a rectangular window.
import { el, g, fx, uid, tangents } from './svg.js';
import { INK } from './tokens.js';
import { label as drawLabel, badge as drawBadge } from './labels.js';

/**
 * loupe(parent, { cx, cy, r, from: { x, y, r }, k = 1, fill = INK.paper, connector = true, layout })
 *   → { grp, inner, labels, map(lx, ly) → [x, y], k, R, label(opts), badge(at, n, opts) }
 * Draw the magnified content into `inner`, in local units: (0, 0) is the loupe's centre and its rim
 * is at radius R = r / k (so k = 2 draws local units twice as large). Content is clipped to the rim.
 * The rim is drawn above the content, and the `labels` layer above the rim.
 * k scales facets and line widths with the drawing; for molecules, keep k = 1 and draw at a larger
 * s (px per nm) instead, so facets and contours stay the weight they are everywhere else.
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
export function loupe(parent, { cx, cy, r, from = null, k = 1, fill = INK.paper, connector = true, rim = INK.lead, layout = null }) {
  const grp = g(parent, { class: 'fk-loupe' });
  if (from) {
    if (connector) for (const [a, b] of tangents(from.x, from.y, from.r, cx, cy, r)) el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: rim, 'stroke-width': 1, opacity: 0.7 }, grp);
    el('circle', { cx: from.x, cy: from.y, r: from.r, fill: 'none', stroke: rim, 'stroke-width': 1.3 }, grp);
  }
  const id = uid(parent, 'lp');
  const cp = el('clipPath', { id }, grp);
  el('circle', { cx, cy, r }, cp);
  const win = g(grp, { 'clip-path': `url(#${id})` });
  // the paper window is ground: text on it is not "text on art" (audit.js)
  el('circle', { cx, cy, r, fill, class: 'fk-ground' }, win);
  const inner = g(win, { transform: `translate(${fx(cx)},${fx(cy)}) scale(${fx(k)})` });
  el('circle', { cx, cy, r, fill: 'none', stroke: rim, 'stroke-width': 1.6 }, grp);
  const labels = g(grp, { class: 'fk-loupe-labels' });
  const map = (lx, ly) => [cx + lx * k, cy + ly * k];
  const offOf = (off) => {
    if (!off) return [0, 0];
    if (Array.isArray(off)) return off;
    return off[layout] || off.default || [0, 0];
  };
  return {
    grp, inner, labels, k, R: r / k, map, layout,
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
 * magnifier(parent, { x, y, w, h, fill = INK.paper, rim = INK.lead }) → { grp, inner, rim }
 * A rectangular magnified window (a contact drawn larger, beside the scene): a clipped paper ground
 * (fk-ground, so text on it is not text on art) and a rim drawn above the content. Draw into `inner`
 * in stage units; it is clipped to the window. No connector: when the window joins a source that
 * moves, the figure draws (and updates) the lines; `rim` is the rim's rect element.
 */
export function magnifier(parent, { x, y, w, h, fill = INK.paper, rim = INK.lead }) {
  const grp = g(parent, { class: 'fk-magnifier' });
  const id = uid(parent, 'mg');
  const cp = el('clipPath', { id }, grp);
  el('rect', { x, y, width: w, height: h }, cp);
  const win = g(grp, { 'clip-path': `url(#${id})` });
  el('rect', { x, y, width: w, height: h, fill, class: 'fk-ground' }, win);
  const inner = g(win);
  const rimEl = el('rect', { x, y, width: w, height: h, fill: 'none', stroke: rim, 'stroke-width': 1.6 }, grp);
  return { grp, inner, rim: rimEl };
}
