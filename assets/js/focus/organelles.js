// Focus kit · compartments inside a cell, at cell scale: the vesicles of antigen processing and the
// endoplasmic reticulum. Membranes are cased lines, as cellBody draws a cell's.
// Each returns { grp, x, y, r, at }. Common opts: { x, y, host: the cell's entity (its tone), emph, opacity }.
import { el, g, fx, circleD, polyD, polar, rng } from './svg.js';
import { INK, ROLE, tone, mix, emphOpacity } from './tokens.js';
import { solid, dot } from './glyphs.js';

const wrap = (p, opacity, cls) => { const o = emphOpacity(null, opacity); return g(p, { ...(o != null && o < 1 ? { opacity: o } : {}), class: cls }); };
const membraneLine = (p, d, t, lw) => {
  el('path', { d, fill: 'none', stroke: t.line, 'stroke-width': lw }, p);
  el('path', { d, fill: 'none', stroke: mix(t.lit, INK.white, 0.3), 'stroke-width': lw * 0.36 }, p);
};

/**
 * endosome: a bubble of membrane holding what the cell swallowed: cargo (small broken pieces),
 * `tagged` of them carrying a vermilion piece of tumour protein. host: the cell's entity.
 */
export function endosome(p, { x, y, r = 14, cargo = 4, tagged = 1, host = 'dc', seed = 3, emph = 'subject', opacity } = {}) {
  const t = tone(host, emph), grp = wrap(p, opacity, 'fk-endosome');
  el('path', { d: circleD(x, y, r), fill: mix(t.wash, INK.paper, 0.4) }, grp);
  const q = rng(seed * 31 + 7), at = { cargo: [] };
  for (let i = 0; i < cargo; i++) {
    const a = (i / cargo) * 360 + q() * 40, d = r * (0.2 + q() * 0.38), [cx, cy] = polar(x, y, d, a), s = r * (0.17 + q() * 0.08);
    const pts = Array.from({ length: 5 }, (_, k) => polar(cx, cy, s * (0.7 + q() * 0.5), k * 72 + q() * 30));
    solid(grp, polyD(pts, true), i < tagged ? 'hot' : { lit: mix(t.nuc, INK.type3, 0.25), sh: mix(t.nucSh, INK.type3, 0.35) }, { size: 2 * s, e: Math.max(0.8, s * 0.25) });
    at.cargo.push([cx, cy]);
  }
  membraneLine(grp, circleD(x, y, r), t, Math.max(2.4, r * 0.2));
  return { grp, x, y, r, at };
}

/** lysosome: a small dense vesicle of digestive enzymes, granular inside */
export function lysosome(p, { x, y, r = 7, host = 'dc', emph = 'subject', opacity } = {}) {
  const t = tone(host, emph), grp = wrap(p, opacity, 'fk-lysosome');
  solid(grp, circleD(x, y, r), { lit: mix(t.nuc, t.line, 0.25), sh: mix(t.nucSh, t.line, 0.4) }, { size: 2 * r });
  for (const [u, v] of [[-0.3, -0.25], [0.3, -0.1], [-0.05, 0.32], [0.12, 0.1]]) el('circle', { cx: x + u * r, cy: y + v * r, r: Math.max(0.8, r * 0.13), fill: t.line, opacity: 0.7 }, grp);
  el('path', { d: circleD(x, y, r), fill: 'none', stroke: t.line, 'stroke-width': Math.max(1.2, r * 0.16) }, grp);
  return { grp, x, y, r, at: {} };
}

/**
 * endoplasmic reticulum, rough: flattened sacs of membrane stacked in folds, ribosomes (small dots)
 * on their outer faces. w, h: the stack's size; sacs: how many. MHC class I is loaded here.
 */
export function er(p, { x, y, w = 120, h = 60, sacs = 3, host = 'healthy', emph = 'subject', opacity } = {}) {
  const t = tone(host, emph), grp = wrap(p, opacity, 'fk-er');
  const step = h / sacs, th = step * 0.42, at = { sacs: [] };
  for (let i = 0; i < sacs; i++) {
    const cy = y - h / 2 + step * (i + 0.5), hw = w / 2 - i * w * 0.06;
    const top = [], bot = [];
    for (let k = 0; k <= 24; k++) { const u = -hw + (k * 2 * hw) / 24, wave = Math.sin(k / 3.4 + i) * step * 0.12; top.push([x + u, cy - th / 2 + wave]); bot.push([x + u, cy + th / 2 + wave]); }
    const d = polyD([...top, ...bot.reverse()], true);
    el('path', { d, fill: mix(t.wash, INK.paper, 0.2), stroke: t.line, 'stroke-width': 1.4, 'stroke-linejoin': 'round' }, grp);
    for (let k = 1; k < 24; k += 2) { const [rx, ry] = top[k]; dot(grp, rx, ry - Math.max(1.6, step * 0.1), Math.max(1.3, step * 0.075), { lit: mix(t.line, t.nuc, 0.35), sh: t.line }); }
    at.sacs.push([x, cy]);
  }
  return { grp, x, y, r: w / 2, at };
}
