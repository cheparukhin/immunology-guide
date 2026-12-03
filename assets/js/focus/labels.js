// Focus kit · type in the stage: text blocks, labels with leaders, small caps, notes, numbered keys.
// A label is a name (15 px, 600, in its entity's text colour) over glosses (13 px, 450, type-2),
// shown in full and never truncated. Leaders are 1 px hairlines in the leader ink, straight or
// through the points you give, ending on a small dot when they point into a group.
import { el, g, fx, polyD, uid } from './svg.js';
import { INK, TYPE } from './tokens.js';

/** text at (x, y): parts is a string or [[str, cls?, fill?], ...] tspans. opts: anchor, fill, cls attrs */
export function text(p, x, y, parts, cls = 'fk-gloss', { anchor = null, fill = null, attrs = {} } = {}) {
  const t = el('text', { x, y, class: cls, 'text-anchor': anchor, style: fill ? { fill } : null, ...attrs }, p);
  if (typeof parts === 'string') t.textContent = parts;
  else for (const [s, c, f] of parts) el('tspan', { class: c || null, style: f ? { fill: f } : null, text: s }, t);
  return t;
}

/** several lines from (x, y), each a string or a parts array; lh: line step */
export function lines(p, x, y, ls, cls = 'fk-gloss', { lh = TYPE.glossStep, anchor = null, fill = null } = {}) {
  const t = el('text', { class: cls, 'text-anchor': anchor, style: fill ? { fill } : null }, p);
  ls.forEach((L, i) => {
    const ts = el('tspan', { x, y: y + i * lh }, t);
    if (typeof L === 'string') ts.textContent = L;
    else for (const [s, c, f] of L) el('tspan', { class: c || null, style: f ? { fill: f } : null, text: s }, ts);
  });
  return t;
}

/** tracked small capitals (cell names on bands, section heads): 12 px 600 */
export const caps = (p, x, y, str, { fill = INK.type2, anchor = null } = {}) => text(p, x, y, str, 'fk-caps', { fill, anchor });
/** a note such as "Not to scale; illustrative": 12 px italic, type-3 */
export const note = (p, x, y, str, { anchor = null } = {}) => text(p, x, y, str, 'fk-note', { fill: INK.type3, anchor });

/**
 * An in-stage clock (a figure's HUD): the clock sign and a value in tabular name type, drawn in the stage
 * so it never covers a name card and the audit reads it (ctx.ui.clock is an HTML pill over the stage).
 * (x, y): the sign's left edge, on the value's baseline. → { grp, text, set(value) } (set writes the text
 * only when it changes, so a frame loop can call it)
 */
export function clock(p, { x, y, value = '' }) {
  const grp = g(p, { class: 'fk-clock' });
  el('circle', { cx: x + 7, cy: y - 5, r: 7, fill: 'none', stroke: INK.type2, 'stroke-width': 1.4 }, grp);
  el('path', { d: `M${fx(x + 7)},${fx(y - 9.5)}V${fx(y - 5)}H${fx(x + 10.5)}`, fill: 'none', stroke: INK.type2, 'stroke-width': 1.4, 'stroke-linecap': 'round' }, grp);
  const t = text(grp, x + 22, y, String(value), 'fk-name fk-num', { fill: INK.type });
  return { grp, text: t, set(v) { const s = String(v); if (t.textContent !== s) t.textContent = s; } };
}

/** a leader through pts (px); dot: a small dot on the last point. owner: the label id it belongs to (audit). */
export function leader(p, pts, { dot = true, owner = null } = {}) {
  const path = el('path', { d: polyD(pts), class: 'fk-lead', 'data-fk-label': owner }, p);
  let c = null;
  if (dot) { const q = pts[pts.length - 1]; c = el('circle', { cx: q[0], cy: q[1], r: 2.6, fill: INK.lead }, p); }
  return { path, dot: c, set(pp) { path.setAttribute('d', polyD(pp)); if (c) { const q = pp[pp.length - 1]; c.setAttribute('cx', fx(q[0])); c.setAttribute('cy', fx(q[1])); } } };
}

/**
 * label(p, { x, y, name, gloss, anchor, fill, to, via, from, dot, nameCls, measure })
 *   name   the name line ('' or null for a gloss-only label); fill: its colour (tone(...).text)
 *   gloss  a string or an array of lines, under the name
 *   to     the target point, or an array of points (one leader to each), or a function
 *          (box) => point | [points], called with the measured block (e.g. nearestClear(...))
 *   via    points the leader passes through (one array, or one per target)
 *   from   the leader's start; default: the side of the label block that faces the target
 *   measure  true: measure the block and remove it (nothing stays in p) → { box }
 * → { grp, id, box, leaders, retarget(to, { via, i }) }
 * retarget() moves leader i (default 0) to a new target, re-attaching its start to the side of the
 * block that faces it (or keeping `from`), e.g. while the thing it names moves.
 */
export function label(p, o) {
  const L = labelText(p, o);
  return labelLeaders(L, measure(L.grp, L.m));
}

/**
 * labels([[p, opts], ...]) → [label(p, opts), ...], the same labels drawn the same way, with every block
 * measured in one pass after all are written: drawn one by one, each measurement lays the scene out again.
 * For labels whose places and targets do not depend on one another's boxes.
 */
export function labels(items) {
  const b = labelBatch();
  const out = items.map(([p, o]) => b.add(p, o));
  b.end();
  return out;
}
/**
 * labelBatch() → { add(p, opts), end() }: labels() for a loop that draws other things between its
 * labels. add() writes the block where label() would (its result has grp and id at once, the rest after
 * end()); end() measures every block added and draws the leaders.
 */
export function labelBatch() {
  const made = [];
  return {
    add(p, o) { const L = labelText(p, o), out = { grp: L.grp, id: L.id }; made.push([L, out]); return out; },
    end() {
      const boxes = made.map(([L]) => measure(L.grp, L.m));
      made.forEach(([L, out], i) => Object.assign(out, labelLeaders(L, boxes[i])));
      made.length = 0;
    },
  };
}

/** a label's block written (no measuring yet) */
function labelText(p, o) {
  const { x, y, name = null, gloss = [], anchor = 'start', fill = INK.type, nameCls = 'fk-name', glossFill = INK.type2 } = o;
  const id = uid(p, 'l'); // scoped to the figure's root, so it doesn't depend on which figure mounted first
  const grp = g(p, { class: 'fk-label', 'data-fk-label': id });
  const gl = Array.isArray(gloss) ? gloss : gloss ? [gloss] : [];
  if (name) text(grp, x, y, name, nameCls, { anchor, fill });
  if (gl.length) lines(grp, x, y + (name ? TYPE.nameToGloss : 0), gl, 'fk-gloss', { anchor, fill: glossFill });
  return { o, id, grp, m: { x, y, name, gl, anchor } };
}

/** a label's leaders, once its block is measured */
function labelLeaders({ o, id, grp }, box) {
  const { to = null, via = null, from = null, dot = true, measure: only = false } = o;
  if (only) { grp.remove(); return { box }; }
  const leaders = [];
  const vias = [];
  const start = (t, v) => from || leaderFrom(box, v && v.length ? v[0] : t);
  const tt = typeof to === 'function' ? to(box) : to;
  if (tt) {
    const targets = Array.isArray(tt[0]) ? tt : [tt];
    targets.forEach((t, i) => {
      const v = via ? (Array.isArray(via[0]?.[0]) ? via[i] : via) : [];
      vias.push(v || []);
      leaders.push(leader(grp, [start(t, v), ...(v || []), t], { dot, owner: id }));
    });
  }
  const retarget = (t, { via: v = null, i = 0 } = {}) => {
    const vv = v ?? vias[i] ?? [];
    if (!leaders[i]) { vias[i] = vv; leaders[i] = leader(grp, [start(t, vv), ...vv, t], { dot, owner: id }); return leaders[i]; }
    vias[i] = vv;
    leaders[i].set([start(t, vv), ...vv, t]);
    return leaders[i];
  };
  return { grp, id, box, leaders, retarget };
}

/** label(..., measure: true): the block's box { x0, x1, y0, y1, nameY } without drawing anything */
export const measureLabel = (p, o) => label(p, { ...o, to: null, measure: true }).box;

// the label block's box: measured when the text is in the document, else estimated from its characters
function measure(grp, { x, y, name, gl, anchor }) {
  try {
    if (grp.isConnected) { const b = grp.getBBox(); if (b.width > 0) return { x0: b.x, x1: b.x + b.width, y0: b.y, y1: b.y + b.height, nameY: y }; }
  } catch { /* not rendered */ }
  const wName = name ? name.length * 8.2 : 0, wGloss = Math.max(0, ...gl.map((s) => (typeof s === 'string' ? s.length : 20) * 6.6));
  const w = Math.max(wName, wGloss), x0 = anchor === 'end' ? x - w : anchor === 'middle' ? x - w / 2 : x;
  return { x0, x1: x0 + w, y0: y - (name ? 12 : 10), y1: y + (name ? TYPE.nameToGloss : 0) + (gl.length ? (gl.length - 1) * TYPE.glossStep + 4 : 4), nameY: y };
}

/**
 * leaderFrom(box, target) → [x, y]: where a label's leader leaves its block: the side facing the
 * target (at the name's mid-height), or the top or bottom edge when the target is above or below.
 */
export function leaderFrom(b, t) {
  const pad = 6, my = b.nameY - 5;
  if (t[0] < b.x0 - pad) return [b.x0 - pad, my];
  if (t[0] > b.x1 + pad) return [b.x1 + pad, my];
  const cx = Math.min(Math.max(t[0], b.x0 + 4), b.x1 - 4);
  return t[1] < b.y0 ? [cx, b.y0 - 4] : [cx, b.y1 + 4];
}

const segDist = (a, b, c) => {
  const vx = b[0] - a[0], vy = b[1] - a[1], L2 = vx * vx + vy * vy || 1;
  const t = Math.min(1, Math.max(0, ((c[0] - a[0]) * vx + (c[1] - a[1]) * vy) / L2));
  return Math.hypot(a[0] + vx * t - c[0], a[1] + vy * t - c[1]);
};

/**
 * nearestTarget(box, targets, { blockers, from, others = 4 }) → { point, target, clear }
 * Of several things a label could point at (targets: [x, y, r], e.g. every killer T cell), the one
 * nearest the label block whose straight leader crosses no other cell: no blocker ([x, y, r]: a cell,
 * a vessel) and no other target of radius > `others`. point is on the target's rim, toward the
 * label. If every leader crosses something, the nearest target overall (clear: false).
 * from: the point distance is measured from (default: the block's centre).
 */
export function nearestTarget(box, targets, { blockers = [], from = null, others = 4 } = {}) {
  const c = from || [(box.x0 + box.x1) / 2, (box.y0 + box.y1) / 2];
  const ok = (t) => [...blockers, ...targets.filter((o) => o !== t && (o[2] || 0) > others)]
    .every((o) => Math.hypot(o[0] - t[0], o[1] - t[1]) < 1 || segDist(leaderFrom(box, t), t, o) > (o[2] || 0));
  const byDist = targets.slice().sort((p, q) => Math.hypot(p[0] - c[0], p[1] - c[1]) - Math.hypot(q[0] - c[0], q[1] - c[1]));
  const clearOne = byDist.find(ok);
  const t = clearOne || byDist[0];
  if (!t) return { point: null, target: null, clear: false };
  const s = leaderFrom(box, t), dx = s[0] - t[0], dy = s[1] - t[1], d = Math.hypot(dx, dy) || 1, r = t[2] || 0;
  return { point: [t[0] + (dx / d) * r, t[1] + (dy / d) * r], target: t, clear: !!clearOne };
}
/** nearestClear(targets, opts): a `to` for label() that picks with nearestTarget() once the block is measured */
export const nearestClear = (targets, opts) => (box) => nearestTarget(box, targets, opts).point;

/** a numbered disc (phone keys): white figure on the given colour */
export function badge(p, x, y, n, { fill = INK.type2, r = 9 } = {}) {
  const grp = g(p, { class: 'fk-badge' });
  el('circle', { cx: x, cy: y, r, fill }, grp);
  text(grp, x, y + 4.2, String(n), 'fk-key', { anchor: 'middle', fill: INK.white });
  return grp;
}

/** break a string into lines of at most `chars` characters, at spaces */
export function wrap(str, chars = 44) {
  const out = []; let cur = '';
  for (const w of String(str).split(' ')) { if ((cur + ' ' + w).trim().length > chars && cur) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }
  if (cur) out.push(cur);
  return out;
}

/**
 * A numbered key under a phone loupe: items [{ name, gloss, fill }], numbered from 1 (or item.n).
 * Glosses wrap at `chars`. Returns the y below the last item.
 */
export function key(p, x, y, items, { chars = 44, gap = 10 } = {}) {
  let ky = y;
  items.forEach((it, i) => {
    badge(p, x + 9, ky - 5, it.n ?? i + 1, { fill: it.fill || INK.type2 });
    text(p, x + 26, ky, it.name, 'fk-name', { fill: it.nameFill || INK.type });
    const ls = it.gloss ? wrap(it.gloss, chars) : [];
    if (ls.length) lines(p, x + 26, ky + TYPE.nameToGloss, ls, 'fk-gloss', { fill: INK.type2 });
    ky += 22 + ls.length * TYPE.glossStep + gap;
  });
  return ky;
}
