//# allFunctionsCalledOnLoad
// Focus kit · compartments inside a cell, at cell scale: the vesicles of antigen processing and the endoplasmic
// reticulum. A vesicle's membrane is a line of the host's membrane tint cased in the pen's ink, heavier on the side
// away from the light; what lies inside a cell is drawn with inner lines, the ink warmed with the host's own hue.
// Each returns { grp, x, y, r, at }. Common opts: { x, y, host: the cell's entity (its tone), emph, opacity }.
// Flat fills and strokes only: a crowd's canvas (sprites.js) reads these glyphs back.
import { el, g, fx, circleD, polar, rng } from './svg.js';
import { INK, MOL, tone, membraneTone, quiet, innerInk, mix, emphOpacity } from './tokens.js';
import { solid } from './glyphs.js';
import * as I from './ink.js';

const wrap = (p, opacity, cls) => { const o = emphOpacity(null, opacity); return g(p, { ...(o != null && o < 1 ? { opacity: o } : {}), class: cls }); };
const inner = (t) => mix(t.ink || t.line, t.line, 0.6);
/** a vesicle's membrane on the outline d, lw thick: → [casing, line], two stroked paths (set `d` on both to reshape it) */
function vesicleWall(p, d, t, leaf, lw) {
  const e = Math.max(0.6, Math.min(1, lw * 0.3)), s = e * 0.4;
  const casing = el('path', { d, fill: 'none', stroke: t.ink || t.line, 'stroke-width': fx(lw + 2 * e), 'stroke-linejoin': 'round', transform: `translate(${fx(-I.LIGHT[0] * s)},${fx(-I.LIGHT[1] * s)})`, class: 'fk-pen' }, p);
  const line = el('path', { d, fill: 'none', stroke: leaf, 'stroke-width': fx(lw), 'stroke-linejoin': 'round' }, p);
  return [casing, line];
}

/**
 * endosome: a bubble of membrane holding what the cell swallowed: cargo (small broken pieces),
 * `tagged` of them carrying a vermilion piece of tumour protein. host: the cell's entity.
 * → also `lumen` (the fill inside, a path) and `membrane` ([casing, line]: the two stroked paths of its wall, both on
 *   the same outline, for a figure that opens or reshapes it), and at.cargo, each piece's centre.
 *   Things added to `grp` afterwards are drawn over the wall.
 */
export function endosome(p, { x, y, r = 14, cargo = 4, tagged = 1, host = 'dc', seed = 3, emph = 'subject', opacity } = {}) {
  const t = tone(host, emph), grp = wrap(p, opacity, 'fk-endosome');
  const d = circleD(x, y, r);
  const lumen = el('path', { d, fill: mix(t.wash, INK.paper, 0.4) }, grp);
  const q = rng(seed * 31 + 7), at = { cargo: [] };
  const hot = quiet(MOL.pep, emph), ink = inner(t);
  for (let i = 0; i < cargo; i++) {
    const a = (i / cargo) * 360 + q() * 40, dd = r * (0.2 + q() * 0.38), [cx, cy] = polar(x, y, dd, a), s = r * (0.17 + q() * 0.08);
    // a fragment: an uneven lump, cornered where it broke
    const pts = Array.from({ length: 6 }, (_, k) => polar(cx, cy, s * (0.68 + q() * 0.52), k * 60 + q() * 34));
    const role = i < tagged ? { lit: hot.base, sh: mix(hot.base, hot.deep, 0.7), line: innerInk(hot, emph) } : { lit: mix(t.nuc, INK.type3, 0.25), sh: mix(t.nucSh, INK.type3, 0.35), line: ink };
    solid(grp, I.toD(I.spline(pts, true, 0.32), 1), role, { size: 2 * s, e: Math.max(0.8, s * 0.25), line: role.line, lw: Math.max(0.5, Math.min(0.9, s * 0.14)) });
    at.cargo.push([cx, cy]);
  }
  const membrane = vesicleWall(grp, d, t, membraneTone(host, emph).leaf, Math.max(1.8, Math.min(5, r * 0.15)));
  return { grp, x, y, r, at, lumen, membrane };
}

/**
 * lysosome: a pale sac of digestive enzymes in its host's own hue, one membrane round it, and in it, scattered,
 * the dark specks of what it is still digesting. (A killer cell's lytic granule, marks.js granule(), is the
 * dark green one.) Under r 6 the specks alone.
 * → at.specks: [[x, y, r]], each speck's place and size
 */
export function lysosome(p, { x, y, r = 7, host = 'dc', emph = 'subject', seed = 1, opacity } = {}) {
  const t = tone(host, emph), grp = wrap(p, opacity, 'fk-lysosome'), q = rng(seed * 23 + 4), ph = q() * 6.283, dark = mix(t.line, t.lit, 0.18);
  const d = I.toD(I.polar(x, y, (a) => r * (1 + 0.035 * Math.sin(2 * a + ph) + 0.03 * Math.sin(3 * a + ph * 2)), 12), 2), lw = Math.max(1.1, Math.min(3, r * 0.13));
  el('path', { d, fill: mix(t.lit, INK.paper, 0.42) }, grp);
  // the specks: one dense body off the middle, the rest unlike in size and scattered clear of it
  const at = { specks: [] }, lay = q() * 360;
  let specks = '';
  for (const [a, dd, k] of (r >= 6 ? [[0, 0.42, 0.19], [74, 0.6, 0.09], [128, 0.18, 0.1], [192, 0.58, 0.13], [262, 0.46, 0.075], [306, 0.66, 0.1]] : [[0, 0.38, 0.24], [130, 0.44, 0.15], [235, 0.5, 0.18]])) {
    const [sx, sy] = polar(x, y, r * dd, lay + a + (q() - 0.5) * 22), sr = Math.max(0.7, r * k), p1 = q() * 6.283;
    specks += r >= 6 ? I.toD(I.polar(sx, sy, (b) => sr * (1 + 0.2 * Math.sin(2 * b + p1) + 0.1 * Math.sin(3 * b + p1)), 7), 2) : circleD(sx, sy, sr);
    at.specks.push([sx, sy, sr]);
  }
  el('path', { d: specks, fill: dark }, grp);
  vesicleWall(grp, d, t, membraneTone(host, emph).leaf, lw);
  return { grp, x, y, r, at };
}

/**
 * endoplasmic reticulum, rough: flattened sacs of membrane stacked in folds, each a pale lumen between two fine
 * lines with rounded ends, ribosomes (small dots) on both of its faces. w, h: the stack's size; sacs: how many.
 * MHC class I is loaded here. → at.sacs: each sac's centre; at.top: the top sac's upper face at x (its crest line)
 */
export function er(p, { x, y, w = 120, h = 60, sacs = 3, host = 'healthy', emph = 'subject', opacity } = {}) {
  const t = tone(host, emph), grp = wrap(p, opacity, 'fk-er');
  const step = h / sacs, th = step * 0.42, at = { sacs: [] };
  const line = inner(t), lumen = mix(t.wash, INK.paper, 0.35), rr = Math.max(1.1, Math.min(2.2, step * 0.075));
  let sacD = '', ribo = '';
  for (let i = 0; i < sacs; i++) {
    const cy = y - h / 2 + step * (i + 0.5), hw = w / 2 - i * w * 0.06, n = 24;
    const wave = (k) => Math.sin(k / 3.4 + i) * step * 0.12;
    const top = [], bot = [];
    for (let k = 0; k <= n; k++) { const u = -hw + th / 2 + (k * 2 * (hw - th / 2)) / n; top.push([x + u, cy - th / 2 + wave(k)]); bot.push([x + u, cy + th / 2 + wave(k)]); }
    // the sac: its two faces joined by a rounded end at either side
    const endR = [x + hw, cy + wave(n)], endL = [x - hw, cy + wave(0)];
    sacD += I.toD(I.spline([...top, endR, ...bot.reverse(), endL], true, 0.5), 1);
    // ribosomes ride on the outer faces, a dot's width off the membrane
    for (let k = 1; k < n; k += 2) { ribo += circleD(top[k][0], top[k][1] - rr * 1.25, rr); const b = bot[n - k]; ribo += circleD(b[0] + (hw / n) * 1, b[1] + rr * 1.25, rr); }
    at.sacs.push([x, cy]);
    if (i === 0) at.top = [x, cy - th / 2 + wave(n / 2)];
  }
  // one ink copy under the sacs, moved away from the light, gives their line its swell
  const lw = Math.max(0.9, Math.min(1.3, step * 0.05));
  el('path', { d: sacD, fill: line, stroke: line, 'stroke-width': fx(2 * lw), 'stroke-linejoin': 'round', transform: `translate(${fx(-I.LIGHT[0] * lw * 0.3)},${fx(-I.LIGHT[1] * lw * 0.3)})` }, grp);
  el('path', { d: sacD, fill: lumen }, grp);
  el('path', { d: ribo, fill: mix(t.line, t.nuc, 0.35) }, grp);
  return { grp, x, y, r: w / 2, at };
}
