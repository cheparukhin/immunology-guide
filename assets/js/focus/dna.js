// Focus kit · DNA at the scale of a gene. Two ways to draw it, which a figure may stack:
//   the ribbon   double-stranded DNA not resolved into letters: a pale band between two hairlines.
//                Segments sit on it as tiles, a break ("//") stands for a long stretch not drawn,
//                a cut is a pair of dark wedges, a repair join is two stitches, a cut-out stretch
//                is the ribbon closed into a circle, and a gene row is a run of blocks on one ribbon.
//   letters      nucleotides at a pitch, each over its strand bar (the bar's tone says where the
//                letter came from), with brackets that group them in threes: codons, a reading frame.
// Tones are the caller's: segmentTone() makes a tile tone from any palette anchor or role, so a
// figure's families read apart in hue at equal value. A strand bar given no tone takes DNA.strand.
// Nothing here names a gene or a segment.
import { el, g, fx, polyD } from './svg.js';
import { INK, ROLE, mix, oklab, ramp, textOn } from './tokens.js';
import { solid, tile } from './glyphs.js';
import { text } from './labels.js';

const LEVELS = Object.freeze({ subject: 0.56, context: 0.74, faint: 0.87 });
const toneCache = new Map();
/**
 * shared inks and measures: the ribbon, the cut wedge, the thin codon bracket, segmentTone's
 * lightness per emphasis, and `strand`, the bar of a letter whose origin is not told: the stone ramp
 * at lightness 0.45, deeper than any segment tile, so it reads apart from segmentTone(k) of every
 * palette anchor at every emphasis (dev/palcheck.js, the DNA scenes)
 */
export const DNA = Object.freeze({
  ribbon: Object.freeze({ fill: mix(ROLE.self.lit, INK.paper, 0.25), line: mix(INK.type3, INK.paper, 0.3) }),
  cut: Object.freeze({ lit: INK.type2, sh: INK.type, line: INK.type }),
  codon: mix(INK.type2, INK.type3, 0.35),
  levels: LEVELS,
  strand: Object.freeze({ ...segmentTone('healthy', 'subject', { levels: { subject: 0.45 } }) }),
});

// ------------------------------------------------------------------ tones
/** the mix of a and b whose OKLab lightness is L (a the lighter) */
function atL(a, b, L) {
  let lo = 0, hi = 1;
  for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (oklab(mix(a, b, m))[0] > L) lo = m; else hi = m; }
  return mix(a, b, (lo + hi) / 2);
}
/**
 * A tile's tone { lit, sh, line, text } at an emphasis ('subject', the default, | 'context' |
 * 'faint'; any other throws).
 *   key     a palette key or hex: its ramp is walked to a fixed lightness per emphasis (`levels`), so
 *           tiles from different anchors read apart in hue at equal value; or a role object
 *           { lit, sh, line, text } (ROLE.gold): itself as the subject, paled toward the paper below it.
 *   levels  { subject, context, faint } OKLab lightness (default DNA.levels); a paler set makes a
 *           family that recedes at every emphasis.
 */
export function segmentTone(key, emph = 'subject', { levels = LEVELS } = {}) {
  if (!(emph in LEVELS)) throw new Error(`focus segmentTone: no emphasis "${emph}"`);
  if (typeof key === 'object') {
    if (emph === 'subject') return { ...key };
    const t = emph === 'context' ? 0.35 : 0.6;
    return { lit: mix(key.lit, INK.paper, t), sh: mix(key.sh, INK.paper, t), line: mix(key.line, INK.paper, emph === 'context' ? 0.2 : 0.45), text: key.text };
  }
  const L = levels[emph];
  if (typeof L !== 'number') throw new Error(`focus segmentTone: levels has no "${emph}"`);
  const ck = `${key}|${emph}|${L}`;
  if (toneCache.has(ck)) return toneCache.get(ck);
  const R = ramp(key);
  const chain = [R.wash, R.body, R.mid, R.rim];
  let lit = L > oklab(chain[0])[0] ? chain[0] : chain[3];
  for (let i = 0; i < 3; i++) if (oklab(chain[i])[0] >= L && oklab(chain[i + 1])[0] <= L) { lit = atL(chain[i], chain[i + 1], L); break; }
  const line = emph === 'subject' ? R.rim : mix(lit, R.rim, emph === 'context' ? 0.55 : 0.3);
  const t = { lit, sh: mix(lit, R.rim, 0.22), line, text: textOn(mix(R.mid, R.rim, 0.55)) };
  toneCache.set(ck, t);
  return t;
}

// ------------------------------------------------------------------ the ribbon
/** the two slashes of a break, across the ribbon at (x, y) */
function slashes(p, x, y, reach, lean) {
  for (const dx of [-2.6, 2.6]) el('line', { x1: fx(x + dx - lean), y1: fx(y + reach), x2: fx(x + dx + lean), y2: fx(y - reach), stroke: INK.type3, 'stroke-width': 1.3, 'stroke-linecap': 'round' }, p);
}
/**
 * The ribbon from x0 to x1 along y, th thick. breaks: [{ x, gap }], where the ribbon stops for `gap`
 * px under a "//" mark: a long stretch of DNA not drawn. → its group
 */
export function dnaRibbon(p, { x0, x1, y = 0, th = 7, breaks = [] }) {
  const grp = g(p);
  const cuts = [...breaks].sort((a, b) => a.x - b.x);
  let a = x0;
  for (const b of [...cuts.map((q) => [q.x - q.gap / 2, q.x + q.gap / 2]), [x1, x1]]) {
    el('rect', { x: fx(a), y: fx(y - th / 2), width: fx(b[0] - a), height: fx(th), fill: DNA.ribbon.fill }, grp);
    for (const dy of [-th / 2, th / 2]) el('line', { x1: fx(a), y1: fx(y + dy), x2: fx(b[0]), y2: fx(y + dy), stroke: DNA.ribbon.line, 'stroke-width': 1.1 }, grp);
    a = b[1];
  }
  for (const q of cuts) slashes(grp, q.x, y, th / 2 + 4, 3.2);
  return grp;
}
/**
 * One segment on its stretch of ribbon, centred on (cx, cy): the ribbon w wide (ends: [left, right]
 * px more), and on it the tile { w, h, r } in `tone` (segmentTone(), or any { lit, sh, line }).
 * A figure tells its families apart by the tile's shape as well as its tone. → its group
 */
export function dnaSegment(p, { cx = 0, cy = 0, w, th = 7, tile: box, tone, lw = 1, ends = [0, 0] }) {
  const grp = dnaRibbon(p, { x0: cx - w / 2 - ends[0], x1: cx + w / 2 + ends[1], y: cy, th });
  tile(grp, cx, cy, box.w, box.h, box.r, tone, { lw });
  return grp;
}
/** the ribbon closed into a circle of radius r: a stretch cut out of the chromosome. → its group */
export function dnaRing(p, { cx, cy, r, th = 7 }) {
  const grp = g(p);
  el('circle', { cx: fx(cx), cy: fx(cy), r: fx(r), fill: 'none', stroke: DNA.ribbon.fill, 'stroke-width': th }, grp);
  for (const dr of [-th / 2, th / 2]) el('circle', { cx: fx(cx), cy: fx(cy), r: fx(r + dr), fill: 'none', stroke: DNA.ribbon.line, 'stroke-width': 1.1 }, grp);
  return grp;
}
/** a cut across the ribbon at (x, y): a dark wedge above and below it, pointing at the cut, and the cut line. → its group */
export function dnaCut(p, { x, y, th = 7, s = 1 }) {
  const grp = g(p);
  for (const sg of [-1, 1]) {
    const y0 = y + sg * (th / 2 + 3 * s);
    solid(grp, polyD([[x, y0], [x - 6 * s, y0 + sg * 11 * s], [x + 6 * s, y0 + sg * 11 * s]], true), DNA.cut, { size: 10 * s });
  }
  el('line', { x1: fx(x), y1: fx(y - th / 2 - 2), x2: fx(x), y2: fx(y + th / 2 + 2), stroke: INK.type, 'stroke-width': 1.8 }, grp);
  return grp;
}
/** a repair join at (x, y): two stitches across the ribbon where two cut ends were joined; h: the height of the tiles beside it. → its group */
export function dnaSeam(p, { x, y, th = 7, h = 0 }) {
  const grp = g(p);
  const hh = Math.max(th / 2 + 5, h / 2 + 3);
  for (const dx of [-2.2, 2.2]) el('line', { x1: fx(x + dx), y1: fx(y - hh), x2: fx(x + dx), y2: fx(y + hh), stroke: INK.type, 'stroke-width': 1.4, 'stroke-linecap': 'round' }, grp);
  return grp;
}
/**
 * A gene as blocks on one ribbon: from x, w wide along y, the ribbon running `over` px past both
 * ends. parts, left to right, share w in proportion to their own w: { w, tone, h?, r? } a block
 * (h: its height, default the row's), { w, brk: true } a break (dnaRibbon's, the ribbon stopping
 * 2 px inside the part's ends), { w } bare ribbon.
 * → { grp, centres, spans } (each part's centre x, and its [x0, x1])
 */
export function geneRow(p, { x, y, w, parts, h = 24, th = 7, over = 10 }) {
  const k = w / parts.reduce((s, q) => s + q.w, 0);
  const ws = parts.map((q) => q.w * k), centres = [], spans = [];
  let xx = x;
  for (const ww of ws) { centres.push(xx + ww / 2); spans.push([xx, xx + ww]); xx += ww; }
  const breaks = parts.flatMap((q, i) => (q.brk ? [{ x: centres[i], gap: Math.max(0, ws[i] - 4) }] : []));
  const grp = dnaRibbon(p, { x0: x - over, x1: x + w + over, y, th, breaks });
  parts.forEach((q, i) => { if (q.tone && !q.brk) tile(grp, centres[i], y, Math.max(2, ws[i] - 2), q.h ?? h, q.r ?? 4, q.tone, { lw: 1.2 }); });
  return { grp, centres, spans };
}

// ------------------------------------------------------------------ letters
const PAIR = { A: 'T', T: 'A', G: 'C', C: 'G', U: 'A' };
/** the paired strand's letters, letter under letter (not reversed); rna: written with U */
export const pairedStrand = (seq, { rna = false } = {}) => [...seq].map((ch) => { const c = PAIR[ch] || ch; return rna && c === 'T' ? 'U' : c; }).join('');
/**
 * One nucleotide: its letter, centred on x with its baseline at y, and its strand bar (pitch − 5
 * wide, barH high, centred barDy under the baseline; a negative barDy puts the bar over the
 * letter, for the second strand of a pair). The letter stands clear of its bar: a barDy or barH
 * that puts the bar behind the letter fails the label audit. tone: the bar's (default DNA.strand);
 * fill: the letter's. rna writes T as U. No ch: the bar alone. Draws into p.
 * → the letter's text node (or null)
 */
export function nucleotide(p, { x = 0, y = 0, ch = null, pitch, cls = 'fk-head', tone = null, barH = 7, barDy = 10, fill = INK.type, rna = false }) {
  tile(p, x, y + barDy, pitch - 5, barH, 2, tone || DNA.strand, { lw: 1 });
  return ch ? text(p, x, y, rna && ch === 'T' ? 'U' : ch, cls, { anchor: 'middle', fill }) : null;
}
/**
 * A row of nucleotides from x, one per `pitch`. letters: a string, or an array of letters,
 * { ch, tone?, fill?, part? } and null (an empty place). A letter's own tone (its bar) and fill
 * (the letter) beat the row's. Each place is drawn into its own group, so a figure can move, fade
 * or redraw one letter; letters that share a `part` go into one group, parts[part], to name or
 * fade together.
 * → { grp, parts, xs, items } (xs: every place's centre, the empty ones too; items[i]: place i's
 *   { grp, text }, text its letter's node, or null for an empty place)
 */
export function letterRow(p, letters, { x, y, pitch, cls = 'fk-head', tone = null, fill = INK.type, barH = 7, barDy = 10, rna = false }) {
  const grp = g(p), parts = {}, xs = [], items = [];
  [...letters].forEach((L, i) => {
    const cx = x + i * pitch + pitch / 2;
    xs.push(cx);
    if (!L || L === ' ') { items.push(null); return; }
    const q = typeof L === 'string' ? { ch: L } : L;
    const it = g(q.part ? (parts[q.part] ||= g(grp)) : grp);
    items.push({ grp: it, text: nucleotide(it, { x: cx, y, ch: q.ch, pitch, cls, tone: q.tone || tone, barH, barDy, fill: q.fill || fill, rna }) });
  });
  return { grp, parts, xs, items };
}
/** the path of a bracket from x0 to x1 at y, its ends d px toward dir (−1 up, so it opens upward under a row; +1 down) */
export const bracketD = (x0, x1, y, dir = -1, d = 5) => `M${fx(x0)},${fx(y + dir * d)}V${fx(y)}H${fx(x1)}V${fx(y + dir * d)}`;
/**
 * Brackets that group a letterRow in threes: one per codon, from place `from` while a whole codon
 * fits before place `to`; x and pitch are the row's. Thin and grey by default (the codons a gene
 * is read in); a heavier colour and width make a second frame to set against it. inset: the gap
 * left at each end of a bracket. → { grp, starts } (starts: the place each bracket starts on)
 */
export function codonBrackets(p, { x, pitch, from = 0, to, y, dir = -1, d = 5, inset = 1.5, color = DNA.codon, w = 1.3 }) {
  const grp = g(p), starts = [];
  for (let t = from; t + 3 <= to; t += 3) {
    el('path', { d: bracketD(x + t * pitch + inset, x + (t + 3) * pitch - inset, y, dir, d), fill: 'none', stroke: color, 'stroke-width': w }, grp);
    starts.push(t);
  }
  return { grp, starts };
}
