//# allFunctionsCalledOnLoad
// Focus kit · SVG primitives and geometry. No colour here (tokens.js), no glyphs (glyphs.js).
import { fx as str } from './ink.js';

// Safari leaves letter-spacing out of getComputedTextLength (SVG 2 counts it, as other browsers do), so that what stands
// beside spaced capitals would touch them. The first spaced line measured shows which browser this is; there the spacing is added.
const TEXT = globalThis.SVGTextContentElement?.prototype, textLength = TEXT?.getComputedTextLength;
if (textLength) {
  const spacing = (t) => parseFloat(getComputedStyle(t).letterSpacing) || 0;
  const leavesOut = () => {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), t = s.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'text'));
    s.style.cssText = 'position:absolute;width:0;height:0;visibility:hidden'; t.style.letterSpacing = '20px'; t.textContent = 'II';
    document.body.append(s);
    try { return textLength.call(t) < 30; } finally { s.remove(); }
  };
  TEXT.getComputedTextLength = function () {
    const ls = spacing(this);
    if (!ls) return textLength.call(this);
    TEXT.getComputedTextLength = leavesOut() ? function () { return textLength.call(this) + spacing(this) * this.getNumberOfChars(); } : textLength;
    return this.getComputedTextLength();
  };
}

export const NS = 'http://www.w3.org/2000/svg';
export const D2R = Math.PI / 180;
export const fx = (v) => Math.round(v * 100) / 100;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;

/** Create an SVG element. attrs: plain attributes, plus `text` (textContent) and `style` (object). */
export function el(tag, attrs = {}, parent = null) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) {
    const v = attrs[k];
    if (v === undefined || v === null || v === false) continue;
    if (k === 'text') e.textContent = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(e.style, v);
    else e.setAttribute(k, typeof v === 'number' ? str(v, 2) : v);
  }
  if (parent) parent.appendChild(e);
  return e;
}
export const g = (parent, attrs = {}) => el('g', attrs, parent);

// ------------------------------------------------------------------ ids
// clipPath ids must be unique on the page and must not depend on which figure loaded first. A root
// made by focusStage() carries data-fk-ids="<figure-id>-fk-1" and its own counter; anything else
// (kit.html, detached groups) falls back to a page-wide counter.
const counters = new WeakMap();
let pageCount = 0;
export function uid(node, kind = 'c') {
  let n = node;
  while (n && !(n.getAttribute && n.getAttribute('data-fk-ids'))) n = n.parentNode;
  if (!n) return `fk-${kind}${++pageCount}`;
  const c = (counters.get(n) || 0) + 1;
  counters.set(n, c);
  return `${n.getAttribute('data-fk-ids')}-${kind}${c}`;
}
/** Reset a root's id counter (call after clearing it, so a redraw reuses the same ids). */
export const resetIds = (root) => counters.delete(root);

// ------------------------------------------------------------------ paths
// (str(v, 2) writes fx(v): the same digits, each number's string made once)
const P = (q) => `${str(q[0], 2)},${str(q[1], 2)}`;
export const polyD = (pts, close = false) => { let d = '', c = 'M'; for (const q of pts) { d += c + P(q); c = 'L'; } return close ? d + 'Z' : d; };
export const circleD = (cx, cy, r) => `M${fx(cx - r)},${fx(cy)}a${fx(r)},${fx(r)} 0 1 0 ${fx(2 * r)},0a${fx(r)},${fx(r)} 0 1 0 ${fx(-2 * r)},0Z`;
export const ellipseD = (cx, cy, rx, ry) => `M${fx(cx - rx)},${fx(cy)}a${fx(rx)},${fx(ry)} 0 1 0 ${fx(2 * rx)},0a${fx(rx)},${fx(ry)} 0 1 0 ${fx(-2 * rx)},0Z`;
/** rounded rectangle centred on (cx, cy) */
export function rrect(cx, cy, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  const x = cx - w / 2, y = cy - h / 2;
  if (!r) return `M${fx(x)},${fx(y)}H${fx(x + w)}V${fx(y + h)}H${fx(x)}Z`;
  return `M${fx(x + r)},${fx(y)}H${fx(x + w - r)}A${fx(r)},${fx(r)} 0 0 1 ${fx(x + w)},${fx(y + r)}V${fx(y + h - r)}A${fx(r)},${fx(r)} 0 0 1 ${fx(x + w - r)},${fx(y + h)}H${fx(x + r)}A${fx(r)},${fx(r)} 0 0 1 ${fx(x)},${fx(y + h - r)}V${fx(y + r)}A${fx(r)},${fx(r)} 0 0 1 ${fx(x + r)},${fx(y)}Z`;
}
/** point at distance r from (cx, cy) in direction deg (0 = east, 90 = south: screen angles) */
export const polar = (cx, cy, r, deg) => [cx + r * Math.cos(deg * D2R), cy + r * Math.sin(deg * D2R)];
/** closed outline from a radial function R(t), t in radians; smooth: quadratic midpoints */
export function blobD(cx, cy, R, { n = 64, smooth = true } = {}) {
  const pts = [];
  for (let i = 0; i < n; i++) { const t = (i / n) * 2 * Math.PI, r = R(t); pts.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); }
  if (!smooth) return polyD(pts, true);
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let d = `M${P(mid(pts[n - 1], pts[0]))}`;
  for (let i = 0; i < n; i++) d += `Q${P(pts[i])} ${P(mid(pts[i], pts[(i + 1) % n]))}`;
  return d + 'Z';
}
/**
 * A smooth curve through control points (Catmull-Rom), sampled by arc length, for anything drawn along
 * a path (vesselAlong(), a route): → { pts: n + 1 points [x, y, deg], at(t) → [x, y, deg], len }.
 * t runs 0..1 along the length; deg is the heading there (screen degrees).
 */
export function spline(ctrl, n = 120) {
  const P = ctrl;
  const cr = (p0, p1, p2, p3, t) => {
    const t2 = t * t, t3 = t2 * t;
    return [0, 1].map((k) => 0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3));
  };
  const dense = [];
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    for (let k = 0; k < 24; k++) dense.push(cr(p0, p1, p2, p3, k / 24));
  }
  dense.push(P[P.length - 1]);
  const cum = [0];
  for (let i = 1; i < dense.length; i++) cum.push(cum[i - 1] + Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]));
  const len = cum[cum.length - 1];
  const at = (t) => {
    const d = clamp(t, 0, 1) * len;
    let i = 1;
    while (i < cum.length - 1 && cum[i] < d) i++;
    const k = (d - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1);
    const a = dense[i - 1], b = dense[i];
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, Math.atan2(b[1] - a[1], b[0] - a[0]) / D2R];
  };
  const pts = Array.from({ length: n + 1 }, (_, i) => at(i / n));
  return { pts, at, len };
}
/** the outer tangents of two circles: [[p1, p2], [q1, q2]] (each pair: point on circle a, on circle b) */
export function tangents(ax, ay, ar, bx, by, br) {
  const dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy);
  if (d <= Math.abs(ar - br)) return [];
  const phi = Math.atan2(dy, dx), beta = Math.acos((ar - br) / d);
  return [1, -1].map((s) => { const t = phi + s * beta, c = Math.cos(t), si = Math.sin(t); return [[ax + ar * c, ay + ar * si], [bx + br * c, by + br * si]]; });
}

/** deterministic PRNG (mulberry32): the same shapes on every load */
export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
