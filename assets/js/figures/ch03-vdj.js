// ch03-vdj · Figure 3.1 "Shuffle the deck", on the Focus kit (assets/js/focus/).
// FIGURE-AUDIT §2 H (owns mechanism and waste; ch03-numbers owns magnitudes), §4 A–F, rules 1, 2, 9,
// 10, 13, 17–19, 21, 22; §7.9 (≈325 light-chain choices).
//
// One young B cell (top left, persistent context) and, magnified from its nucleus, the inherited
// heavy-chain DNA as a deck: one double helix, each of its 69 segments one turn-over of the two
// strands (the lens between two crossings) in its family's tone: V mauve, D olive, J indigo, C sand;
// plain DNA stone; added letters gold, the colour of the receptor's binding site. Each step zooms one
// level further in, in a window joined to the part of the strand it magnifies:
//   1  the whole locus (the deck), and one segment of each family (the ones this cell will pick) drawn large.
//   2  D and J, magnified. Before: the strand looped, its two cut points held in the RAG enzyme. After:
//      the loop closed into a circle of its own ("cut out and lost") and D touching J, repair enzymes
//      at the join.
//   3  the D–J junction, letter by letter: the helix untwists into a ladder with a letter on every
//      rung; trimmed rungs fall out of the cut ends; gold ones with nothing above them fill the gap
//      (copied from no template); the junction's tally.
//   4  V, magnified: the same loop, cut and join bring in one V; the V–D junction's letters and tally.
//   5  the joined gene read in threes against J's own frame: copy 1's triplets miss by one letter (✕);
//      the other parent's copy (its D–J join made already, only its V join new) lines up (✓). The
//      sums show that frame depends on both junctions together. Two failures: the cell dies.
//   6  the cell gains its receptor (many copies, every tip cut to one key), magnified from one of them;
//      the two new genes (heavy, and light from one V and one J); its descendants, all with that receptor.
// Free play (main's controls and readout strings): Build another (a fresh random cell, replayed
// fast), Same segments, new junctions, Build 100 (after three builds), Reset. The end state of every
// build (step 6, or step 5 for a cell that died) shows the tallies ("Cells built: N", "Different
// receptors: N", "Failed: N", whole sequences compared, never forced), the choices line, the link
// to ch03-numbers and the library: a tray with a place for every cell, one small B cell in it per cell built,
// bearing its identity sign (a receptor's head cut to its clone's shape, from V; five bars from the junction
// letters: rule 13 extended past six identities), or, drained grey, a small cell dying by apoptosis. The sign is
// explained once, in the library's key.
// Each step's windows are as tall as what they hold: on narrow stages the strand's window closes up as the strand
// shortens, and the window below it takes the room.
// The randomness is seeded (named states are stable); Reset restores the load state.
// Captions are the draft's (content/drafts/03-adaptive.md). Hover, tap or keyboard names every
// part (F.namer). Nothing moves on its own; reduced motion lands on end states.
//
// Local to this figure: the helix in units that can slide, loop and close into a circle (lens, seg),
// the lettered ladder it untwists into (ladder), the RAG enzyme and the repair enzymes (rag, mender),
// a receptor's binding end, an orange lump with an empty hollow cut to its clone's key: one outline at every scale
// (tipOf), on the receptor at cell scale (receptor), magnified (pocket) and in the library mark (libMark). Tones are the kit's: segmentTone() for the families (palcheck passed), MOL and CELL for the rest.
import * as F from '../focus/index.js';
import { lateSteps } from './shared/late.js';

const ID = 'ch03-vdj';
const { INK, ROLE, MOL, CELL, PAPER, el, g, mix, fx, polar, clamp } = F;
const MOVE = F.EASE.move;

// ------------------------------------------------------------------ layouts (1 unit = 1 px)
const LAYOUTS = { desktop: { w: 1152, h: 680 }, tablet: { w: 600, h: 776 }, compact: { w: 328, h: 984 } };

// ================================================================== the model
const NV = 40, ND = 23, NJ = 6, BASES = 'ACGT';
// germline letters drawn at a segment's joined end: V's last 12, D's 9, J's first 12. 12 + 9 is a
// multiple of 3, so a join that trims and adds nothing reads J in its own frame
const VLEN = 12, DLEN = 9, JLEN = 12;
const SHAPES = ['bulb', 'slab', 'hook', 'finger', 'twin', 'bell'];
const SEED = 3031;
const mod3 = (n) => ((n % 3) + 3) % 3;
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rand(seed) { const r = F.rng(seed); r.int = (a, b) => a + Math.floor(r() * (b - a + 1)); return r; }
const lettersOf = (key, n) => { const r = rand(hashStr(key)); let s = ''; for (let i = 0; i < n; i++) s += BASES[r.int(0, 3)]; return s; };
const GERM = { V: (v) => lettersOf(`V${v}`, VLEN), D: (d) => lettersOf(`D${d}`, DLEN), J: (j) => lettersOf(`J${j}`, JLEN) };
const net = (jn) => jn.add.length - jn.tl - jn.tr;
const sgn = (n) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0');
/** a junction: tl letters trimmed from the left segment's end, tr from the right one's start, add the random letters */
function junction(R) { return { tl: R.int(0, 4), tr: R.int(0, 4), add: Array.from({ length: R.int(0, 6) }, () => BASES[R.int(0, 3)]).join('') }; }
/** one parental copy's rearranged gene */
function copyOf(v, d, j, vd, dj) {
  const V = GERM.V(v), D = GERM.D(d), J = GERM.J(j);
  const seq = [];
  const push = (s, fam, from) => [...s].forEach((ch, k) => seq.push({ ch, fam, at: from + k }));
  push(V.slice(0, VLEN - vd.tl), 'V', 0);
  push(vd.add, 'N', 0);
  push(D.slice(vd.tr, DLEN - dj.tl), 'D', vd.tr);
  push(dj.add, 'N', 0);
  push(J.slice(dj.tr), 'J', dj.tr);
  const total = net(vd) + net(dj);
  // where J's own first (germline) letter would sit in the gene: its frame runs from there in threes
  const jg = VLEN - vd.tl + vd.add.length + (DLEN - vd.tr - dj.tl) + dj.add.length - dj.tr;
  return { v, d, j, vd, dj, seq, total, jg, ok: mod3(total) === 0, cdr3: seq.map((q) => q.ch).join('') };
}
function lightOf(R, base = null) {
  const fam = base ? base.fam : R() < 175 / 325 ? 'κ' : 'λ';
  return { fam, v: base ? base.v : R.int(1, fam === 'κ' ? 35 : 30), j: base ? base.j : R.int(1, 5), add: Array.from({ length: R.int(0, 3) }, () => BASES[R.int(0, 3)]).join('') };
}
/** the identity sign: the clone key's head from V, five bars (0..3) from the junction letters */
function markOf(c) {
  const h = hashStr(c.cdr3);
  return { shape: SHAPES[(c.v - 1) % SHAPES.length], bars: [0, 1, 2, 3, 4].map((i) => (h >>> (i * 6 + 1)) & 3) };
}
function finish(b) {
  b.final = b.copies[b.copies.length - 1];
  b.ok = b.final.ok;
  b.key = b.ok ? `${b.final.v}.${b.final.d}.${b.final.j}|${b.final.cdr3}|${b.light.fam}${b.light.v}.${b.light.j}.${b.light.add}` : null;
  b.mark = b.ok ? markOf(b.final) : null;
  return b;
}
// the guided first cell: copy 1 breaks frame (V–D 0, D–J +1); the other parent's copy reads true (+1, −1)
const GUIDED = () => finish({
  n: 0, same: false,
  copies: [
    copyOf(7, 4, 2, { tl: 1, tr: 2, add: 'GTC' }, { tl: 2, tr: 1, add: 'GGAC' }),
    copyOf(22, 11, 4, { tl: 0, tr: 1, add: 'AG' }, { tl: 3, tr: 1, add: 'CTA' }),
  ],
  light: { fam: 'κ', v: 12, j: 2, add: 'G' },
});
function makeBuild(n, R, same = null) {
  const seg = same ? { v: same.final.v, d: same.final.d, j: same.final.j } : null;
  const pick = () => seg || { v: R.int(1, NV), d: R.int(1, ND), j: R.int(1, NJ) };
  const s1 = pick();
  const copies = [copyOf(s1.v, s1.d, s1.j, junction(R), junction(R))];
  if (!copies[0].ok) { const s2 = pick(); copies.push(copyOf(s2.v, s2.d, s2.j, junction(R), junction(R))); }
  return finish({ n, same: !!same, copies, light: lightOf(R, same ? same.light : null) });
}
const tallies = (list) => {
  const ok = list.filter((b) => b.ok);
  return { built: list.length, diff: new Set(ok.map((b) => b.key)).size, failed: list.length - ok.length };
};

// ================================================================== the deck: items on the ribbon
const KEYS = (() => {
  const k = [];
  for (let i = 1; i <= NV; i++) k.push(`V${i}`);
  k.push('b1');
  for (let i = 1; i <= ND; i++) k.push(`D${i}`);
  k.push('b2');
  for (let i = 1; i <= NJ; i++) k.push(`J${i}`);
  k.push('b3', 'C');
  return k;
})();
const famOf = (k) => (k[0] === 'b' ? 'brk' : k[0]);
const numOf = (k) => +k.slice(1);
/** the stretch the D–J cut removes, and the V–D cut */
const cutDJ = (c) => KEYS.filter((k) => (k[0] === 'D' && numOf(k) > c.d) || k === 'b2' || (k[0] === 'J' && numOf(k) < c.j));
const cutVD = (c) => KEYS.filter((k) => (k[0] === 'V' && numOf(k) > c.v) || k === 'b1' || (k[0] === 'D' && numOf(k) < c.d));

// ================================================================== tones
// segment tones (F.segmentTone): each family walks its palette anchor's ramp to a fixed lightness, so
// V, D and J read apart in hue at equal value (dev/palcheck.js, the DNA scenes: C2 and C3 pass for every
// pair, with gold and the B cell). C is paler at every emphasis; the added letters (N) are the gold role
const SEG_ANCHOR = { V: 'geneV', D: 'mdsc', J: 'mastGranule', C: 'healthy' };
const C_L = { subject: 0.7, context: 0.82, faint: 0.91 };
const segTone = (fam, emph = 'context') => (fam === 'N' ? F.segmentTone(ROLE.gold, emph) : F.segmentTone(SEG_ANCHOR[fam], emph, fam === 'C' ? { levels: C_L } : {}));
const segText = (fam) => (fam === 'N' ? ROLE.gold.text : segTone(fam, 'subject').text);
const bt = F.tone('bCell');
// plain DNA: stone, quieter than any segment. The enzymes that cut and mend it: the grey teal of the
// guide's RNA polymerase, and stone
const PLAIN = { front: mix(MOL.ptC.base, PAPER, 0.2), back: mix(MOL.ptC.deep, PAPER, 0.25), ink: mix(F.inkAt('context'), PAPER, 0.12), rung: mix(MOL.ptC.deep, PAPER, 0.3), fill: null };
const RAG = F.T(mix(MOL.fcr.base, MOL.fcr.deep, 0.1), mix(MOL.fcr.deep, MOL.fcr.core, 0.1), mix(MOL.fcr.core, INK.pen, 0.3));
const RAG2 = F.T(mix(MOL.fcr.base, MOL.fcr.paper, 0.42), mix(MOL.fcr.deep, MOL.fcr.paper, 0.35), RAG.core);
const MEND = F.T(mix(MOL.pol.base, PAPER, 0.1), mix(MOL.pol.deep, PAPER, 0.1), MOL.pol.core);
const RAG_TEXT = F.textOn(RAG.core);
const paints = new Map();
/** the inks of a stretch of helix: its strands in front and behind, their contour, its rungs, the tint between the strands */
function paintOf(fam, emph) {
  if (!fam || fam === 'p') return PLAIN;
  const k = `${fam}/${emph}`; let q = paints.get(k);
  if (!q) {
    const t = segTone(fam, emph), sub = emph === 'subject';
    paints.set(k, q = { front: t.lit, back: mix(t.lit, t.line, sub ? 0.45 : 0.36), ink: sub ? INK.pen : mix(F.inkAt('context'), t.line, 0.4), rung: mix(t.lit, t.line, sub ? 0.3 : 0.5), fill: mix(t.lit, INK.paper, sub ? 0.45 : 0.42) });
  }
  return q;
}

// ================================================================== the double helix, in units that can move
// The two strands cross at the ends of every half turn. A segment is one such lens (C is a few): its strands
// in its own tone, plain DNA at the crossings, so the lenses can be counted and any two fit end to end.
const T = (x, y, a = 0, sx = 1) => `translate(${fx(x)} ${fx(y)}) rotate(${fx(a)}) scale(${fx(sx)} 1)`;
/** from the crossing at (x, y) to the crest q along and a across: a quarter of a strand's wave, without its first move */
const quarter = (x, y, q, a) => `C${fx(x + 0.32613 * q)},${fx(y + 0.51229 * a)} ${fx(x + 0.63809 * q)},${fx(y + a)} ${fx(x + q)},${fx(y + a)}`;
/** the same from the crest back to the crossing */
const quarterBack = (x, y, q, a) => `M${fx(x + q)},${fx(y + a)}C${fx(x + 0.63809 * q)},${fx(y + a)} ${fx(x + 0.32613 * q)},${fx(y + 0.51229 * a)} ${fx(x)},${fx(y)}`;
/** the paths of n lenses over w px about the origin: strands in front (falling left to right, a right-handed helix) and behind, the plain bits `gap` px long at both ends, the tint between, the rungs */
function lensD(w, n, amp, gap, bw) {
  return F.I.memo(`vdj/${fx(w)}/${n}/${fx(amp)}/${fx(gap)}/${fx(bw)}`, () => {
    const hp = w / n, q = hp / 2, x0 = -w / 2, o = { front: '', back: '', frontN: '', backN: '', fill: '', up: '', down: '' }, m = (amp * Math.PI) / hp;
    for (let i = 0; i <= n; i++) {
      const x = x0 + i * hp;
      for (const [key, s] of [['front', 1], ['back', -1]]) {
        if (i && i < n) o[key] += quarterBack(x, 0, -q, -s * amp) + quarter(x, 0, q, s * amp);
        else if (!i) o[key] += `M${fx(x - 0.4)},${fx(-0.4 * s * m)}L${fx(x)},0` + quarter(x, 0, q, s * amp);
        else o[key] += quarterBack(x, 0, -q, -s * amp) + `L${fx(x + 0.4)},${fx(0.4 * s * m)}`;
      }
      if (i === n) break;
      o.fill += `M${fx(x)},0${quarter(x, 0, q, -amp)}C${fx(x + 2 * q - 0.63809 * q)},${fx(-amp)} ${fx(x + 2 * q - 0.32613 * q)},${fx(-0.51229 * amp)} ${fx(x + hp)},0C${fx(x + 2 * q - 0.32613 * q)},${fx(0.51229 * amp)} ${fx(x + 2 * q - 0.63809 * q)},${fx(amp)} ${fx(x + q)},${fx(amp)}C${fx(x + 0.63809 * q)},${fx(amp)} ${fx(x + 0.32613 * q)},${fx(0.51229 * amp)} ${fx(x)},0Z`;
      const room = hp - 1.5 * bw, k = Math.max(1, Math.round(room / Math.max(4.2, amp * 0.42)));
      for (let j = 0; j < k; j++) {
        const u = q + (j - (k - 1) / 2) * (room / k), h = amp * Math.sin((Math.PI * u) / hp);
        if (h > bw * 0.9) { o.up += `M${fx(x + u)},${fx(-h)}V0`; o.down += `M${fx(x + u)},0V${fx(h)}`; }
      }
    }
    if (gap) {
      const y = amp * Math.sin((Math.PI * gap) / hp), x1 = -x0;
      for (const [key, s] of [['frontN', 1], ['backN', -1]]) o[key] = `M${fx(x0 - 0.4)},${fx(-0.4 * s * m)}L${fx(x0 + gap)},${fx(s * y)}M${fx(x1 - gap)},${fx(-s * y)}L${fx(x1 + 0.4)},${fx(0.4 * s * m)}`;
    }
    return o;
  });
}
const widthOf = (amp) => Math.max(1.9, amp * 0.27);
const stroke = (p, d, color, w, cap = null) => el('path', { d, fill: 'none', stroke: color, 'stroke-width': fx(w), ...(cap ? { 'stroke-linecap': cap } : {}) }, p);
const lenses = new Map();   // each stretch is drawn once and copied: the strands repeat a few lenses hundreds of times
/** n lenses of helix, w px long, centred on (x, y), in family fam's tone (null: plain DNA) → its group */
function seg(p, { x = 0, y = 0, w, n = 1, amp, fam = null, emph = 'context', gap = null, bw = widthOf(amp) }) {
  const key = `${fx(w)}/${n}/${fx(amp)}/${fam}/${emph}/${gap}/${fx(bw)}`;
  if (!lenses.has(key)) lenses.set(key, helix({ w, n, amp, fam, emph, gap, bw }));
  const grp = lenses.get(key).cloneNode(true);
  if (x || y) grp.setAttribute('transform', `translate(${fx(x)} ${fx(y)})`);
  return p.appendChild(grp);
}
/** the drawing of one such stretch about the origin, in a group of its own */
function helix({ w, n, amp, fam, emph, gap, bw }) {
  const grp = g(null), P = paintOf(fam, emph), lw = clamp(amp * 0.075, 0.6, 1.15), big = amp >= 16;
  const D = lensD(w, n, amp, gap ?? (fam ? Math.min(bw * 0.95, (w / n) * 0.2) : 0), bw), rw = clamp(amp * 0.13, 1, 3.4);
  if (P.fill) el('path', { d: D.fill, fill: P.fill }, grp);
  stroke(grp, D.back, P.ink, bw * 0.9 + 2 * lw); stroke(grp, D.back, P.back, bw * 0.9);
  if (D.backN) stroke(grp, D.backN, PLAIN.back, bw * 0.9);
  if (big) { stroke(grp, D.up + D.down, P.ink, rw + 1.5); stroke(grp, D.up, P.rung, rw); stroke(grp, D.down, mix(P.rung, P.front, 0.75), rw); } else stroke(grp, D.up + D.down, P.rung, rw);
  stroke(grp, D.front, P.ink, bw + 2 * lw); stroke(grp, D.front, P.front, bw);
  if (big) stroke(grp, D.front, mix(P.front, PAPER, 0.5), bw * 0.2).setAttribute('transform', `translate(${fx(bw * 0.13)} ${fx(-bw * 0.16)})`);
  if (D.frontN) stroke(grp, D.frontN, PLAIN.front, bw);
  return grp;
}
/** a break in the strand, w px long: its two strands run into the "//" from either side (a long stretch of DNA not drawn) */
function gapMark(p, { w, amp }) {
  const grp = g(p), bw = widthOf(amp), q = Math.max(3, (w - Math.max(9, w * 0.3)) / 2), a = amp * 0.86;
  for (const [s, c, k] of [[-1, PLAIN.back, 0.9], [1, PLAIN.front, 1]]) {
    const d = `M${fx(-w / 2)},0${quarter(-w / 2, 0, q, s * a)}` + quarterBack(w / 2, 0, -q, -s * a);
    stroke(grp, d, PLAIN.ink, bw * k + 1.4); stroke(grp, d, c, bw * k);
  }
  const h = amp * 0.86, l = h * 0.38;
  stroke(grp, [-2.6, 2.6].map((dx) => `M${fx(dx - l)},${fx(h)}L${fx(dx + l)},${fx(-h)}`).join(''), F.INK2, 1.2, 'round');
  return grp;
}
/** where two cut ends were joined, at (x, y): a short stretch of gold helix, w long, if letters were added there; else nothing, for the two segments meet */
function joinMark(p, { x = 0, y = 0, w, amp, added }) {
  const grp = g(p, { transform: `translate(${fx(x)} ${fx(y)})` });
  if (added) seg(grp, { w, amp, fam: 'N', emph: 'subject', gap: 0 });
  return grp;
}
/** one item of the deck at (0, 0), its axis along x: a segment, a break, or a lens of plain DNA; tail: plain lenses beyond its left (−1) or right (+1) end */
function drawItem(p, key, { pitch, amp, emph = 'context', tail = 0 }) {
  const fam = famOf(key), w = pitch[fam], hp = amp * 1.6;
  const grp = g(p);
  if (tail) seg(grp, { x: tail * (w / 2 + hp / 2), w: hp, amp });
  if (fam === 'brk') gapMark(grp, { w, amp });
  else seg(grp, { w, n: fam === 'C' ? Math.max(2, Math.round(w / (amp * 1.5))) : 1, amp, fam: fam === 'p' ? null : fam, emph });
  return grp;
}
/**
 * Lay keys out along rows [{ y, x0, x1 }]: a new row when the next item overflows, or before a key in
 * `breaks`; a join (n1, n2) stays with the segment after it. Pitches shrink (one factor for all) until everything fits. → { pos: { key: [x, y] }, k, pitch }
 */
function flow(keys, { rows, pitch, breaks = [] }) {
  const bset = new Set(breaks);
  const run = (k) => {
    const pos = {};
    let r = 0, x = rows[0].x0, fits = true;
    for (const [i, key] of keys.entries()) {
      const w = pitch[famOf(key)] * k, need = w + (key[0] === 'n' ? pitch[famOf(keys[i + 1])] * k : 0);
      if ((bset.has(key) && x > rows[r].x0 + 0.5) || x + need > rows[r].x1 + 0.5) {
        if (r < rows.length - 1) { r++; x = rows[r].x0; } else if (x + need > rows[r].x1 + 0.5) fits = false;
      }
      pos[key] = [x + w / 2, rows[r].y, r];
      x += w;
    }
    return { pos, fits };
  };
  let k = 1, out = run(1);
  for (let i = 0; i < 40 && !out.fits; i++) { k *= 0.96; out = run(k); }
  const pk = Object.fromEntries(Object.entries(pitch).map(([f, v]) => [f, v * k]));
  return { pos: out.pos, k, pitch: pk };
}

// ------------------------------------------------------------------ the loop between two cuts, and the circle it closes into
/** a smooth line sampled by its length: at(s) → [x, y] */
function measured(pts) {
  const acc = [0];
  for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const len = acc[acc.length - 1];
  return { len, at(s) { let i = 1; while (i < acc.length - 1 && acc[i] < s) i++; const t = clamp((s - acc[i - 1]) / (acc[i] - acc[i - 1] || 1), 0, 1); return [F.lerp(pts[i - 1][0], pts[i][0], t), F.lerp(pts[i - 1][1], pts[i][1], t)]; } };
}
const bez = (a, b, c, d, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]); });
/** the strand between the cut points (x ∓ e, y): up through a neck nw to either side of x, nk tall, and round a circle of radius r above it */
function loopLine(x, y, r, { e, nw, nk }) {
  const b = 40 * F.D2R, yc = y - nk - 1.12 * r, half = (s) => {
    const A = [x + s * e, y], B = [x + s * nw, y - nk], C = [x + s * r * Math.sin(b), yc + r * Math.cos(b)], d = r * 0.34;
    return [...bez(A, [x + s * (e + nw) * 0.42, y - nk * 0.02], [x + s * nw, y - nk * 0.35], B), ...bez(B, [B[0], B[1] - d * 0.8], [C[0] - s * Math.cos(b) * d * 0.8, C[1] + Math.sin(b) * d * 0.8], C).slice(1)];
  };
  const n = 60, arc = Array.from({ length: n + 1 }, (_, i) => { const a = 90 + 40 + (280 * i) / n; return polar(x, yc, r, a); });
  return { ...measured([...half(-1), ...arc.slice(1, -1), ...half(1).reverse()]), yc, top: yc - r };
}
/** units of widths ws laid end to end along a line (scaled along it to fit): [x, y, angle, scale] for each */
function strung(line, ws) {
  const k = line.len / ws.reduce((a, b) => a + b, 0); let s = 0;
  return ws.map((w) => { const a = line.at(s), b = line.at(s += w * k); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(b[1] - a[1], b[0] - a[0]) / F.D2R, Math.hypot(b[0] - a[0], b[1] - a[1]) / w]; });
}

// ------------------------------------------------------------------ the letters: the helix untwisted into a ladder
/** a base pair's rung between rails at y ∓ h: narrow at the rails, w wide between; e draws it in from the right and below */
function rungD(x, y, w, h, e = 0) {
  const a = w / 2, n = w * 0.27, s = h * 0.36, r = x + a - e, b = y + h - e * 0.6;
  return `M${fx(x - n)},${fx(y - h)}C${fx(x - n)},${fx(y - h + s * 0.7)} ${fx(x - a)},${fx(y - h + s * 0.5)} ${fx(x - a)},${fx(y - h + s * 1.5)}V${fx(b - s * 1.5)}C${fx(x - a)},${fx(b - s * 0.5)} ${fx(x - n)},${fx(b - s * 0.7)} ${fx(x - n)},${fx(b)}H${fx(x + n - e)}C${fx(x + n - e)},${fx(b - s * 0.7)} ${fx(r)},${fx(b - s * 0.5)} ${fx(r)},${fx(b - s * 1.5)}V${fx(y - h + s * 1.5)}C${fx(r)},${fx(y - h + s * 0.5)} ${fx(x + n - e)},${fx(y - h + s * 0.7)} ${fx(x + n - e)},${fx(y - h)}Z`;
}
const rungTint = (fam, pale) => { const t = segTone(fam, 'subject'), k = fam === 'N' ? 0.42 : 0.6; return pale ? { lit: mix(t.lit, PAPER, 0.82), sh: mix(t.lit, PAPER, 0.72), rail: mix(t.lit, PAPER, 0.58), ink: F.inkAt('faint') } : { lit: mix(t.lit, INK.paper, k), sh: mix(t.lit, INK.paper, k - 0.18), rail: fam === 'N' ? mix(t.lit, t.line, 0.55) : t.lit, ink: INK.pen }; };
/** a run of base pairs of one origin: `chs` letters from the edge x, P apart, between rails at y ∓ h → [each letter's text] */
function pairs(p, chs, { x, y, P, h, th, fam, size, pale = false, letters = true }) {
  const c = rungTint(fam, pale), w = P * 0.74, x1 = x + chs.length * P, xs = chs.map((_, i) => x + (i + 0.5) * P), lw = pale ? 0.8 : 1, ground = { 'data-fk-ground': '' };
  // the added letters stand out in value as well as in hue: deeper rails that swell outward, a firmer line round each
  const own = fam === 'N' && !pale, up = own ? clamp(h * 0.13, 1.6, 3.4) : 0, yr = h + up / 2;
  const rails = `M${fx(x)},${fx(y - yr)}H${fx(x1)}M${fx(x)},${fx(y + yr)}H${fx(x1)}`;
  el('path', { d: xs.map((q) => rungD(q, y, w, h)).join(''), fill: c.sh, stroke: c.ink, 'stroke-width': 2 * lw + (own ? 1.2 : 0), 'stroke-linejoin': 'round', ...ground }, p);
  el('path', { d: xs.map((q) => rungD(q, y, w, h)).join(''), fill: c.sh, ...ground }, p);
  el('path', { d: xs.map((q) => rungD(q, y, w, h, Math.max(1.2, w * 0.09))).join(''), fill: c.lit, ...ground }, p);
  for (const [col, k] of [[c.ink, th + up + 2 * lw], [c.rail, th + up]]) stroke(p, rails, col, k).setAttribute('data-fk-ground', '');
  if (!letters) return [];
  const type = pale ? INK.type3 : INK.type;
  return chs.map((ch, i) => F.text(p, xs[i], y + size * 0.355, ch, 'fk-head', { anchor: 'middle', attrs: { style: `fill:${type};font-size:${size}px;letter-spacing:0;font-weight:600` } }));
}
/** the helix beyond a ladder's end at x (side −1 left, +1 right), its rails swinging together and winding on for n lenses */
function wind(p, { x, y, h, th, side, fam, n = 1, hp = h * 1.75 }) {
  const grp = g(p, { 'data-fk-ground': '' }), P = paintOf(fam, 'subject'), c = rungTint(fam), q = hp / 2, xc = x + side * q;
  if (n) seg(grp, { x: xc + (side * n * hp) / 2, y, w: n * hp, n, amp: h, fam, emph: 'subject', gap: 0, bw: th });
  const u = q * 0.58, rung = `M${fx(xc - side * u)},${fx(y - h * 0.79)}V${fx(y + h * 0.79)}`;
  for (const [s, col] of [[1, P.back], [-1, P.front]]) {   // the strand behind, a rung, the strand in front
    const a = side * s * h, d = `M${fx(xc + side * 0.4)},${fx(y - (0.4 * a * Math.PI) / hp)}L${fx(xc)},${fx(y)}${quarter(xc, y, -side * q, a)}H${fx(x - side * 0.5)}`;
    stroke(grp, d, INK.pen, th + 2); stroke(grp, d, col, th);
    if (s > 0) { stroke(grp, rung, INK.pen, 3.6); stroke(grp, rung, c.lit, 1.9); }
  }
  return grp;
}
/** a strand's two rails alone, from x0 to x1: where a ladder runs on past its last letter */
function rails(p, { x0, x1, y, h, th, fam }) {
  const c = rungTint(fam), d = `M${fx(x0)},${fx(y - h)}H${fx(x1)}M${fx(x0)},${fx(y + h)}H${fx(x1)}`;
  for (const [col, w] of [[c.ink, th + 2], [c.rail, th]]) stroke(p, d, col, w).setAttribute('data-fk-ground', '');
}
/**
 * A sequence as a ladder: letters [{ ch, fam } | null] from x, P apart, its rails h above and below the axis y;
 * wound: [left, right] lenses of helix it runs on into (0: their crossing alone). → { grp, xs, added } (added: the gold letters' group, or null)
 */
function ladder(p, letters, { x, y, P, h, th = Math.max(3.2, h * 0.2), size, wound = [0, 0], hp }) {
  const grp = g(p), xs = letters.map((_, i) => x + (i + 0.5) * P); let added = null;
  if (wound[0] != null) wind(grp, { x, y, h, th, side: -1, fam: letters[0].fam, n: wound[0], hp });
  if (wound[1] != null) wind(grp, { x: x + letters.length * P, y, h, th, side: 1, fam: letters[letters.length - 1].fam, n: wound[1], hp });
  for (let i = 0; i < letters.length;) {
    if (!letters[i]) { i++; continue; }
    let j = i; const fam = letters[i].fam; while (j < letters.length && letters[j] && letters[j].fam === fam) j++;
    const run = g(grp); if (fam === 'N') added = run;
    pairs(run, letters.slice(i, j).map((q) => q.ch), { x: x + i * P, y, P, h, th, fam, size });
    i = j;
  }
  return { grp, xs, added };
}

// ------------------------------------------------------------------ the enzymes
// RAG as its structure is built (a pair of RAG1, their joined ends clasping the DNA of the loop, a RAG2 on the outer
// side of each), in px about the middle of the two cuts, y down
const RAG_PARTS = {
  r2L: [[-47, -40], [-60, -42], [-73, -33], [-78, -18], [-73, -2], [-61, 6], [-47, 3], [-38, -12], [-38, -28]],
  r2R: [[45, -38], [57, -43], [71, -37], [78, -23], [75, -6], [64, 5], [50, 5], [40, -8], [37, -26]],
  r1L: [[-3, -52], [-16, -61], [-33, -58], [-45, -45], [-48, -27], [-46, -8], [-49, 8], [-40, 21], [-24, 24], [-9, 19], [-1, 8], [1, -20]],
  r1R: [[2, -50], [14, -59], [30, -60], [43, -49], [49, -31], [45, -13], [48, 6], [42, 20], [27, 26], [11, 21], [1, 9], [-1, -22]],
  clasp: [[-31, -49], [-29, -60], [-17, -66], [-5, -62], [6, -67], [20, -66], [31, -56], [30, -45], [19, -39], [5, -43], [-9, -38], [-24, -40]],
};
const RAG_FOLDS = ['M-41 -44C-30 -38 -24 -28 -26 -14', 'M-44 4C-34 0 -26 4 -22 14', 'M40 -46C31 -40 27 -28 31 -16', 'M44 2C35 -1 28 6 24 15'];
/** one protein of several masses in the kit's hand: parts back to front, k px per unit */
function mass(p, id, list, { x, y, k = 1, emph = 'subject', folds = null, ink = null }) {
  const parts = list.map(([key, set, pts]) => ({ ...F.PAINT.hand(`${id}/${key}`, 'cyt', F.PAINT.lump(pts, 0.5), { at: [0, 0], depth: 9, glint: true }), set }));
  const s = F.PAINT.paintParts(parts, { k, level: 'M', paint: 'M', emph, id: `vdj/${id}`, node: p, tones: (q) => q.set });
  return F.put(p, s + (folds ? `<path d="${folds.join('')}" fill="none" stroke="${ink}" stroke-width="${fx(1 / k)}" stroke-linecap="round"/>` : ''), { transform: `translate(${fx(x)} ${fx(y)}) scale(${fx(k)})`, 'data-fk-ground': '' });
}
/** the RAG enzyme at the neck of a loop: its body into `under`, the clasp that closes over the loop's two strands into `over` */
function rag(under, over, { x, y, k }) {
  const P = RAG_PARTS, o = { x, y, k };
  return [mass(under, 'rag', [['r2L', RAG2, P.r2L], ['r2R', RAG2, P.r2R], ['r1L', RAG, P.r1L], ['r1R', RAG, P.r1R]], { ...o, folds: RAG_FOLDS, ink: mix(RAG.core, RAG.deep, 0.35) }), mass(over, 'clasp', [['clasp', RAG, P.clasp]], o)];
}
/** the repair enzymes at a join: two pale masses round the mended strand */
const mender = (p, { x, y, k }) => mass(p, 'mend', [
  ['a', MEND, [[-34, -8], [-29, -24], [-13, -31], [3, -27], [9, -12], [8, 10], [2, 26], [-14, 30], [-29, 22], [-36, 8]]],
  ['b', MEND, [[4, -24], [17, -30], [31, -23], [37, -7], [34, 11], [24, 24], [9, 25], [1, 12], [1, -10]]],
], { x, y, k });
/** a cut across the strand at (x, y): two thorns of the pen, their points meeting on its axis */
function cutMark(p, { x, y, amp }) {
  const h = amp + 9, w = 3.4, grp = g(p, { transform: `translate(${fx(x)} ${fx(y)})` });
  const d = [-1, 1].map((s) => `M0,${fx(s * 0.4)}C${fx(-w * 0.12)},${fx(s * h * 0.5)} ${fx(-w * 0.5)},${fx(s * h * 0.8)} ${fx(-w)},${fx(s * h)}Q0,${fx(s * (h - 2.6))} ${fx(w)},${fx(s * h)}C${fx(w * 0.5)},${fx(s * h * 0.8)} ${fx(w * 0.12)},${fx(s * h * 0.5)} 0,${fx(s * 0.4)}Z`).join('');
  el('path', { d, fill: INK.pen, stroke: INK.pen, 'stroke-width': 0.9, 'stroke-linejoin': 'round' }, grp);
  return grp;
}

// ------------------------------------------------------------------ the finished receptor at cell scale, and the library mark
/**
 * The outline of an arm's binding end: a lump hollowed to the clone's key (the hollow is cloneSocket()'s own), its mouth
 * up (-y), the key's place at the origin; turn: which of its two outlines it takes. Its walls follow the hollow, so that a narrow one stands in a narrow tip. → { bay: the hollow from the left lip
 * round to the right, round: the outside from there back, yf: the lips' height, half: its half-width, d(at): its path,
 * through a point map }
 */
const tipOf = (shape, r, turn = 0) => F.I.memo(`vdj/tip/${shape}/${fx(r)}/${turn}`, () => {
  const n = F.cloneSocket(g(null), { x: 0, y: 0, r, shape, ang: -90 }).grp.firstElementChild.getAttribute('d').match(/-?[\d.]+/g).map(Number), bay = [];
  for (let i = 0; i < n.length; i += 2) bay.push([n[i], n[i + 1]]);
  // from the right lip round the back to the left one, each side its own
  const l = bay[0], e = bay[bay.length - 1], yf = l[1], w = Math.max(1.86 * r, Math.max(e[0], -l[0]) + 0.84 * r), k = turn ? 1 : -1;
  const lip = (s, u) => [[s * (u + 0.22 * r), yf - 0.05 * r], [s * (u + (w - u) * 0.66), yf + 0.02 * r], [s * w * 0.97, yf + 0.42 * r], [s * w * 1.01, 0.28 * r]];
  const round = [e, ...lip(1, e[0]), [w * (0.98 - 0.03 * k), 0.95 * r], [w * 0.66, (1.78 + 0.1 * k) * r], [0.1 * k * r, 2.06 * r], [-w * 0.68, (1.76 - 0.1 * k) * r], [-w * (0.98 + 0.03 * k), 0.95 * r], ...lip(-1, -l[0]).reverse(), l];
  const d = (at = (v) => v) => `M${bay.map((v) => at(v).map((c) => fx(c)).join(',')).join('L')}${F.I.toD(F.I.spline(round.map(at), false, 0.5), 2).replace(/^M[^A-Za-z]*/, '')}Z`;
  return { bay, round, yf, half: w, d, ...F.hollowFloor(bay, r) };
});
const FLOOR = mix(MOL.cdr.base, MOL.cdr.paper, 0.68);   // an empty hollow's floor: the pale gold of the kit's cups
/** a binding end at cell scale, set on the end of its arm (back), its hollow open toward ang and empty */
function tip(p, { back, r, shape, ang }) {
  const [x, y] = polar(...back, 1.95 * r, ang), c = Math.cos((ang + 90) * F.D2R), q = Math.sin((ang + 90) * F.D2R), t = MOL.cdr, at = ([u, v]) => [x + u * c - v * q, y + u * q + v * c], G = tipOf(shape, r);
  el('path', { d: F.polyD(G.pool.map(at), true), fill: FLOOR }, p);
  return F.solid(p, G.d(at), { lit: t.base, sh: mix(t.base, t.deep, 0.7), ink: F.inkAt('subject') }, { size: 2.4 * r, line: true, lw: clamp(r / 4.5, 0.8, 1.3) }).grp;
}
/** a B-cell receptor standing on its stem at (x, y) along ang: a small antibody, each arm ending in a gold tip notched to the clone's key */
function receptor(p, { x, y, ang, size, r, shape }) {
  // drawn once for each eighth of a turn (the light falls on it from one side), then copied and turned by the rest
  const turn = Math.round((((ang % 360) + 360) % 360) / 45) * 45, key = `${size}/${r}/${shape}/${turn}`;
  if (!stamps.has(key)) {
    const one = g(null), H = polar(0, 0, size, turn), Y = F.yPin(one, { x: H[0], y: H[1], ang: turn + 180, size, variant: 'antibody', lobed: true });
    for (const e of Y.at.arms) tip(one, { back: e, r, shape, ang: Math.atan2(e[1] - H[1], e[0] - H[0]) / F.D2R });
    stamps.set(key, one);
  }
  const grp = stampOf(p, key);
  grp.setAttribute('class', 'fk-pin');
  grp.setAttribute('transform', `translate(${fx(x)} ${fx(y)}) rotate(${fx(ang - turn)})`);
  return grp;
}
/** the ring that holds a whole receptor, clear of its tips: its middle's height over the cell's edge, its radius */
function receptorRing({ size, r }) {
  const k = size / 7, up = size + 6 * k + 1.44 * r, out = 5.5 * k + 1.32 * r, q = 1 - 2.45 * r, c = (up * up + out * out - q * q) / (2 * (up + q));   // through the outlines of both tips and a point just inside the edge
  return { c, r: c + 2.2 };
}
/**
 * The same end magnified (tipOf), the loops of its two chains as one modelled lump, its hollow empty and pale, its mouth
 * along ang and the key's place at (x, y). → { lips, half, ang, floor: a point in its wall, behind the hollow's deepest part,
 * open: the hollow's own path, a hair inside its wall }
 */
function pocket(p, { x, y, r, shape, ang, turn = 0 }) {
  const { bay, yf, half, pool, rim, d: outline } = tipOf(shape, r, turn), d = outline(), place = `translate(${fx(x)} ${fx(y)}) rotate(${fx(ang + 90)})`;
  const o = { rot: ang + 90, k: 1, level: 'M', paint: 'M', emph: 'subject', id: 'vdj/pocket' }, grp = g(p, { class: 'fk-key' });
  el('path', { d: F.polyD(pool, true), fill: FLOOR, transform: place }, grp);
  el('path', { d: F.polyD(rim, false), fill: 'none', stroke: mix(MOL.cdr.base, MOL.cdr.deep, 0.6), 'stroke-width': 1, 'stroke-linecap': 'round', transform: place }, grp);
  const art = F.put(grp, F.PAINT.paintParts([{ ...F.PAINT.hand(`pocket/${shape}/${fx(r)}/${turn}`, 'cdr', d, { at: [0, r], depth: r * 0.62, glint: true }) }], o), { transform: place });
  // its shade and light, kept off the points of its lips
  const id = F.uid(grp, 'lump'), lit = g(null, { 'clip-path': `url(#${id})` });
  lit.append(...[...art.children].filter((q) => q.getAttribute('fill') !== INK.pen));
  el('path', { d }, el('clipPath', { id }, art));
  art.append(lit);
  const c = Math.cos(o.rot * F.D2R), q = Math.sin(o.rot * F.D2R), at = ([u, v]) => [x + u * c - v * q, y + u * q + v * c];
  const mid = [0, 1].map((i) => bay.reduce((a, v) => a + v[i], 0) / bay.length), inner = bay.map((v) => { const h = Math.hypot(v[0] - mid[0], v[1] - mid[1]) || 1, m = Math.max(0, 1 - 1.2 / h); return [mid[0] + (v[0] - mid[0]) * m, mid[1] + (v[1] - mid[1]) * m]; });
  const open = [[inner[0][0], yf - r], ...inner, [inner[inner.length - 1][0], yf - r]].map((v) => at(v).map((c) => fx(c)).join(','));
  return { lips: at([0, yf]), half, ang, floor: at([0, Math.max(...bay.map((v) => v[1])) + 0.42 * r]), open: `M${open.join('L')}Z` };
}
const stamps = new Map();
/** a copy of the drawing kept under `key`, its clip paths under names of their own */
function stampOf(p, key) {
  const grp = stamps.get(key).cloneNode(true);
  for (const c of grp.querySelectorAll('clipPath')) { const id = F.uid(p, 'rc'); for (const n of grp.querySelectorAll(`[clip-path="url(#${c.id})"]`)) n.setAttribute('clip-path', `url(#${id})`); c.id = id; }
  return p.appendChild(grp);
}
const roundD = (R, wob, n = 14) => F.I.toD(F.I.polar(0, 0, (t) => R * (1 + wob(t)), n), 2);
/** the identity sign: a receptor's head notched to the clone's shape (from the V segment), over five bars set by the junction letters; R: the mark's radius */
function idSign(p, mark, R) {
  const grp = g(p), bw = R * 0.19, gp = R * 0.08, x0 = -(5 * bw + 4 * gp) / 2, yb = R * 0.68, key = `head/${fx(R)}/${mark.shape}`;
  if (!stamps.has(key)) { const one = g(null); tip(one, { back: [0, R * 0.07], r: R * 0.28, shape: mark.shape, ang: -90 }); stamps.set(key, one); }
  stampOf(grp, key);
  el('path', { d: mark.bars.map((v, i) => { const h = R * (0.12 + 0.12 * v), x = x0 + i * (bw + gp); return `M${fx(x)},${fx(yb)}V${fx(yb - h)}h${fx(bw)}V${fx(yb)}Z`; }).join(''), fill: ROLE.gold.line }, grp);
  return grp;
}
/** a cell that died, in shares of a mark's radius, drawn as the large one is: shrunken, with low uneven blebs, its nucleus broken in two unequal pieces that still touch and a crumb (never two alike apart: they would make eyes), and, unless `alone`, a body come away; rot turns the outline (deg), lean the nucleus */
const deadD = (R, rot, lean, alone) => {
  const blebs = [[14, 0.15], [78, 0.09], [150, 0.17], [212, 0.11], [282, 0.16]].map(([a, h]) => [(a + rot) * F.D2R, h]), far = (t) => Math.abs(Math.atan2(Math.sin(t), Math.cos(t)));
  const cell = F.I.polar(0, 0, (t) => R * (0.74 + blebs.reduce((m, [b, h]) => Math.max(m, h * Math.exp(-((far(t - b) / 0.3) ** 4))), 0)), 40), body = polar(0, 0, R * 1.02, 318 + rot);
  const bits = [[0.26, -74, 0.19, 0.07], [0.2, 41, 0.25, 0.1], [0.36, 170, 0.12, 0.14]].map(([d, a, q, k], i) => { const c = polar(0, 0, R * d, a + lean); return F.I.toD(F.I.polar(c[0], c[1], (t) => R * q * (1 + k * Math.sin(2 * t + i * 2 + lean)), 10), 2); });
  return { cell: F.I.toD(cell, 2) + (alone ? '' : F.I.toD(F.I.ellipse(body[0], body[1], R * 0.14, R * 0.11, rot), 2)), bits: bits.join('') };
};
/** a library mark, c across, on (cx, cy): a small B cell bearing its receptor's sign, or a cell that died, drained grey; ringed: the ring of the latest cell goes round it, so nothing stands off it */
function libMark(p, { cx, cy, c, b, v = 0, ringed = false }) {
  const grp = g(p, { transform: `translate(${fx(cx)} ${fx(cy)})` }), R = c / 2, lw = clamp(R * 0.09, 0.9, 1.5);
  if (b.ok) {
    el('path', { d: F.I.memo(`vdj/mk/${c}/${v % 3}`, () => roundD(R - lw, (t) => 0.02 * Math.sin(3 * t + (v % 3) * 2) + 0.012 * Math.sin(5 * t + (v % 3)))), fill: mix(CELL.b.cyt.base, PAPER, 0.38), stroke: mix(INK.pen, bt.line, 0.45), 'stroke-width': fx(lw) }, grp);
    idSign(grp, b.mark, R);
  } else {
    const D = F.I.memo(`vdj/dead/${c}/${v % 3}/${ringed}`, () => deadD(R, [0, 98, 214][v % 3], [0, -26, 22][v % 3], ringed));
    el('path', { d: D.cell, fill: mix(MOL.none.base, PAPER, 0.5), stroke: mix(INK.type3, PAPER, 0.12), 'stroke-width': 0.9 }, grp);
    el('path', { d: D.bits, fill: mix(INK.type2, MOL.none.core, 0.3) }, grp);
  }
  return grp;
}

// ================================================================== geometry per layout
// cell.pins.at: where its receptors stand (deg), the magnified one first; no line to a window runs through one.
// map.hs: its height at step 1, at steps 2 and 3, and from step 4 on. map.open: how much lower the row of the joined
// segments stands, for its name above it. map.one: on a narrow stage, the one row left once V is joined, plain ends
// and all: what does not fit on its left stands behind a break. (Elsewhere x0 and x1 are the segments', and the plain ends lie beyond them.) recipe: cy, capY, sumY from the foot of the strand's window at step 1.
// loop windows (w2: D and J; w4: V): in `before` and `after`, [x, y] is where the cut points and the join stand on the
// strand's axis; rLoop and rMax the largest loop and circle; left and right the room for the strand that stays on
// either side. w5: for a cell that lives; w5.dies: for one that dies, whose window makes room for the tallies.
// seats: where a few cards open, over their own label or on free ground: [x, y, no line to the ring, width]; a negative x
// is the card's right edge. diesSeats: those of a cell that dies. (An entity may bring its own: seat, a function of the card's size and the ring.)
// w6.site: the length of the binding site's line, and its turn from the notch's axis; light, heavy: how far those names stand below the parts.
// lin.gen2: the granddaughters' heights, stand: where each daughter's receptors stand on it (deg), split: the dividing cell's
function geom(name) {
  if (name === 'desktop') {
    return {
      name, narrow: false, seats: { 'Its descendants': [456, 229] }, diesSeats: { 'Out of frame': [-740, 214, true] },
      cell: { x: 104, y: 139, r: 47, lab: { x: 24, y: 35 }, pins: { at: [112.5, 52, 155, 194, 234, 273, 311], size: 10.6, r: 3.4 } },
      map: { x: 228, y: 72, w: 900, hs: [140, 140, 140], title: [250, 98], rows: [{ y: 150, x0: 264, x1: 1104 }], breaks: [], capDy: 36, nameDy: -27,
        pitch: { V: 11.6, D: 8, J: 11.4, C: 60, brk: 24, n: 6 }, amp: 10.5, H: 26, conn: 'left' },
      recipe: { cy: 232, capY: 380, sumY: 407, amp: 47, hp: 72, n: { V: 3, D: 1, J: 2, C: 4 }, tail: 0.4, gap: 48, x: 24, w: 1104 },
      w2: { box: [24, 232, 1104, 424], pitch: { V: 24, D: 24, J: 31, C: 60, brk: 42, p: 18 }, amp: 13, before: [306, 566], after: [796, 566], rLoop: 98, rMax: 102, left: 210, right: 236, rag: 1.12, capY: 294, afterX: 600, lab: 56, arrow: [514, 436] },
      w4: { box: [24, 232, 1104, 424], pitch: { V: 19.5, D: 17, J: 22, C: 60, brk: 38, p: 15 }, amp: 10.5, before: [240, 566], after: [676, 566], rLoop: 98, rMax: 104, left: 188, right: 196, rag: 1.12, capY: 294, afterX: 500, lab: 56, arrow: [434, 436], vd: { x: 886, y: 484, P: 22, h: 14, size: 16, lens: true } },
      w3: { box: [24, 232, 1104, 424], P: 42, h: 25, size: 30, rowA: 346, rowB: 548, x0: 300, drop: 66, labX: 48, trimDy: 38, tally: [968, 462], wound: 2, hp: 48 },
      w5: { box: [24, 232, 1104, 424], P: 40, block: 166, top: 290, ly: 50, rung: 18, size: 22, sumDy: 54, verdictAt: 392, vShow: 4, pad: 104, beside: true, dies: { box: [24, 232, 724, 424], P: 27, ly: 46, rung: 14, size: 17, labDy: 33, sumDy: 57, vShow: 3, pad: 62, beside: false } },
      w6: { box: [24, 232, 400, 424], s: 13.4, key: 11.4, from: [160, 45], site: [106, 6], light: 38, heavy: 0 },
      read: { x: 768, y: 254, w: 360, cols: 14, c: 23, gap: 3, rows: 8, stats: 'rows', key: 40 },
      genes: { inMap: true, amp: 11.5 },
      lin: { x0: 498, yc: 494, dx: 104, gen2: [-126, -43, 45, 125], r: 20.5, pin: { size: 8.2, r: 3 }, lab: [460, 258], split: [-134, -78, 84, 131], stand: [[-126, 66], [-62, 58, 134], [-118, 16], [-38, 122], [-58, 22], [-136, 60]] },
    };
  }
  if (name === 'tablet') {
    return {
      name, narrow: true, seats: { 'Its descendants': [330, 66], 'B-cell receptor': [112, 27] },
      cell: { x: 58, y: 56, r: 29, lab: { x: 112, y: 32 }, pins: { at: [30, 134, 177, 223, 266, 312], size: 7.4, r: 2.6 } },
      map: { x: 16, y: 112, w: 568, hs: [184, 166, 110], title: [36, 138], rows: [{ y: 178, x0: 40, x1: 560 }, { y: 246, x0: 40, x1: 560 }], one: { y: 190, x0: 25, x1: 575 }, breaks: ['b1'], capDy: 33, nameDy: -23,
        pitch: { V: 13, D: 11, J: 14, C: 60, brk: 24, n: 6 }, amp: 10, H: 24, conn: 'top' },
      recipe: { cy: 110, capY: 38, sumY: 432, amp: 40, hp: 56, n: { V: 4, D: 1, J: 2, C: 4 }, gut: 20, row: 172, x: 16, w: 568 },
      w2: { box: [16, 296, 568, 464], pitch: { V: 19, D: 19, J: 25, C: 50, brk: 34, p: 15 }, amp: 11, before: [160, 630], after: [440, 630], rLoop: 92, rMax: 92, left: 108, right: 112, rag: 1.05, capY: 354, afterX: 318, lab: 54, inside: true },
      w4: { box: [16, 240, 568, 520], pitch: { V: 14.4, D: 13, J: 17, C: 50, brk: 28, p: 12 }, amp: 9, before: [160, 548], after: [440, 548], rLoop: 88, rMax: 90, left: 110, right: 114, rag: 1.05, capY: 298, afterX: 318, lab: 52, inside: true, vd: { x: 36, y: 700, P: 30, h: 17, size: 20, tally: [404, 694] } },
      w3: { box: [16, 296, 568, 464], P: 36, h: 22, size: 26, rowA: 420, rowB: 604, drop: 52, labX: 32, trimDy: 32, tally: [452, 706], stacked: true, wound: 1, hp: 40 },
      w5: { box: [16, 240, 568, 520], P: 25, block: 251, top: 302, ly: 50, rung: 14, size: 17, sumDy: 60, verdictAt: 380, vShow: 2, arrowLeft: true, pad: 44, dies: { box: [16, 240, 568, 277], inPlace: true, top: 316, ly: 46, rung: 13, size: 16, labDy: 33, sumDy: 57 } },
      w6: { box: [16, 112, 300, 242], s: 8.2, key: 7.2, from: [125, 15], site: [26, 0], light: 26, heavy: 10 },
      read: { x: 32, y: 541, yOk: 522, w: 536, cols: 22, c: 22, gap: 2, rows: 5, stats: 'line', key: 34 },
      genes: { beside: true, x: 36, y: 412, w: 236, gap: 58, amp: 10.5 },
      lin: { x0: 356, yc: 266, dx: 82, gen2: [-66, -22, 23, 65], r: 13.5, pin: { size: 6, r: 2.5 }, lab: [338, 134], split: [-134, -78, 84, 131], stand: [[-116, 58], [-62, 132], [-128, 6], [-14], [8], [22, 118]] },
    };
  }
  return {
    name, narrow: true, compact: true, seats: { 'Its descendants': [-324, 482, true], 'B-cell receptor': [12, 286, false, 304] },
    cell: { x: 41, y: 51, r: 20, lab: { x: 79, y: 34 }, pins: { at: [50, 131, 174, 227, 273, 318], size: 5.4, r: 2.1 } },
    map: { x: 8, y: 96, w: 312, hs: [226, 192, 106], title: [20, 119], rows: [{ y: 160, x0: 30, x1: 306 }, { y: 202, x0: 30, x1: 306 }, { y: 244, x0: 30, x1: 297 }, { y: 286, x0: 30, x1: 297 }], one: { y: 171, x0: 17, x1: 311 }, breaks: ['V21', 'b1', 'b2'], capDy: 25, nameDy: -23,
      pitch: { V: 14, D: 11.2, J: 15, C: 56, brk: 20, n: 6 }, amp: 9.5, H: 22, open: 14, conn: 'top' },
    recipe: { cy: 122, capY: 33, sumY: 598, amp: 36, hp: 50, n: { V: 4, D: 1, J: 2, C: 4 }, row: 121, x: 102, w: 218, labX: 20 },
    w2: { box: [8, 306, 312, 662], pitch: { V: 16, D: 16, J: 20.5, C: 40, brk: 28, p: 12.5 }, amp: 9, before: [96, 560], after: [96, 862], rLoop: 71, rMax: 71, left: 64, right: 164, rag: 0.92, capX: 194, capY: 448, afterY: 720, lab: 47 },
    w4: { box: [8, 220, 312, 748], pitch: { V: 11.6, D: 11, J: 14.5, C: 40, brk: 24, p: 10 }, amp: 7.6, before: [100, 464], after: [100, 742], rLoop: 67, rMax: 69, left: 70, right: 152, rag: 0.88, capX: 192, capY: 356, afterY: 616, lab: 45, vd: { x: 20, y: 884, P: 22, h: 15, size: 16.5, tally: [20, 928], line: true } },
    w3: { box: [8, 306, 312, 662], P: 22, h: 20, size: 17.5, rowA: 452, rowB: 680, drop: 52, labX: 20, trimDy: 30, tally: [28, 874], stacked: true, big: true, wound: 1, hp: 27 },
    w5: { box: [8, 220, 312, 748], P: 20.5, block: 330, top: 289, ly: 44, lines: 74, rung: 13.5, size: 15.5, sumDy: 60, vShow: 4, arrowLeft: true, pad: 30, dies: { box: [8, 220, 312, 342], inPlace: true, dj: true, lines: 0, top: 302, ly: 50, sumDy: 60 } },
    w6: { box: [8, 96, 312, 184], s: 7.4, key: 6.6, from: [125, 15], site: [28, 0], light: 18, heavy: 10 },
    read: { x: 24, y: 602, yOk: 639, w: 288, cols: 13, c: 20, gap: 2, rows: 8, stats: 'two', key: 42 },
    genes: { x: 34, y: 328, dy: 80, w: 260, amp: 10, capUp: 27 },
    lin: { x0: 33, yc: 555, dx: 67, gen2: [-44, -14, 16, 45], r: 10.5, pin: { size: 4.8, r: 2.2 }, lab: [212, 544], split: [-116, 120], stand: [[-118, 52], [-58, 128], [-142, -30], [-15], [16], [30, 142]] },
  };
}

// ================================================================== names (cards)
const NM = {
  cellYoung: ['Young B cell', 'Still in the bone marrow, with no receptor yet. Its DNA is magnified in the window.'],
  cellDone: ['B cell with its receptor', 'Every receptor on it is the same. Still immature: before it leaves the bone marrow it is tested against the body’s own molecules.'],
  cellDead: ['A cell that died', 'Both copies of its heavy-chain gene went out of frame, so it can make no receptor. Such cells die by apoptosis.'],
  V: ['V segments', 'About 40 working V (variable) gene segments. A cell joins one of them, picked at random.'],
  D: ['D segments', '23 short D (diversity) segments, between the V and the J segments.'],
  J: ['J segments', '6 J (joining) segments. J carries the reading frame the rest of the gene must keep.'],
  C: ['Constant part', 'Codes the antibody’s constant region, the same in every receptor of this type.'],
  brk: ['Not drawn', 'The segments lie far apart along the DNA: about a million letters in all.'],
  rag: ['RAG cut', 'RAG1 and RAG2 bind beside the two segments they pick and cut the DNA at both.'],
  ring: ['Cut-out DNA', 'The stretch between the two cuts, closed into a circle. It is not copied when the cell divides, so it is lost.'],
  seam: ['Repair join', 'DNA-repair enzymes join the two cut ends.'],
  trimmed: ['Trimmed letters', 'Nucleotides removed from the cut ends before they are joined.'],
  added: ['Added letters', 'Random nucleotides added by the enzyme TdT, copied from no template.'],
  jFrame: ['J’s own frame', 'J’s codons as inherited: the three-letter grouping that J and the constant part are read in.'],
  triplets: ['Codons', 'The gene is read three letters at a time from its start.'],
  heavyGene: ['Heavy-chain gene', 'One V, one D and one J, joined with new letters at both junctions.'],
  lightGene: ['Light-chain gene', 'Built the same way from one V and one J, about 325 choices. Here it always works; a real one can fail too, and the cell tries again.'],
  receptor: ['B-cell receptor', 'A membrane-anchored antibody: two heavy chains, two light, and a little sugar (green).'],
  heavy: ['Heavy chain', 'Its variable end comes from the V, D and J this cell joined.'],
  light: ['Light chain', 'From the light-chain gene’s V and J.'],
  igab: ['Igα and Igβ', 'Partner proteins that pass the receptor’s signal into the cell.'],
  key: ['Binding sites', 'The receptor’s identity: one shape, cut into the tips of every receptor of this cell.'],
  sign: ['Library mark', 'One per cell built: the head from its V segment, the bars from its junction letters.'],
  dead: ['A cell that died', 'Both copies of its heavy-chain gene broke frame.'],
  lineage: ['Its descendants', 'Each daughter inherits both rearranged genes, so the whole family, a clone, carries one receptor.'],
};

// ================================================================== mount
export default async function mount(fig, ctx) {
  const { gsap } = ctx;
  const RM = () => ctx.reducedMotion;
  let stepper = null;
  const ORDER = [
    ['cell', 'V', 'D', 'J', 'C', 'brk'],
    ['rag', 'ring', 'seam', 'chosen', 'cell', 'V', 'D', 'J'],
    ['added', 'trimmed', 'chosen', 'cell'],
    ['rag', 'ring', 'seam', 'added', 'chosen', 'cell'],
    ['triplets', 'jFrame', 'added', 'cell', 'mark'],
    ['cell', 'key', 'site', 'heavy', 'light', 'igab', 'gene', 'sign', 'lineage', 'mark'],
  ];
  const names = F.namer(ctx, {
    order: () => ORDER[stepper ? stepper.index : 0],
    onChange: (rec) => {
      if (E?.w6?.labs) F.setAlpha(E.w6.labs, (rec?.kind === 'site' && rec.name === NM.receptor[0]) || (G?.compact && rec?.kind === 'key') ? 0 : 1);   // their rings run through them
      if (!rec || !G) return;
      if (rec.kind === 'verdict' ? !G.compact : G.narrow && (rec.kind === 'jFrame' || rec.kind === 'triplets')) E.root.querySelector('.fk-card .fk-lead')?.remove();   // it would run through the letters
      seat(rec);
    },
  });
  /** the cards with a place of their own (the entity's seat, or its name's in seats) go there from where the namer put them, with a line to the ring (none if it would cross the drawing); any other keeps inside the plate, on a phone inside its windows' frames */
  function seat(rec) {
    const card = E.root.querySelector('.fk-card'), plate = card?.querySelector('.fk-card-plate'), body = card?.querySelector(':scope > g');
    if (!body) return;
    const [x, y, w0, h] = ['x', 'y', 'width', 'height'].map((k) => +plate.getAttribute(k)), q = card.firstElementChild.getBBox(), ring = { x0: q.x, y0: q.y, x1: q.x + q.width, y1: q.y + q.height };
    const S = (!E.b.ok && G.diesSeats?.[rec.name]) || rec.seat || G.seats?.[rec.name], at = typeof S === 'function' ? S(w0, h, ring) : S;
    const e = G.compact ? 14 : 6, w = at?.[3] || w0, nx = !at ? clamp(x, e, LAYOUTS[G.name].w - e - w) : at[0] < 0 ? -at[0] - w : at[0], ny = at ? at[1] : y;
    if (nx === x && ny === y) return;
    const lead = card.querySelector('.fk-lead'), tied = at ? !at[2] : !!lead;
    plate.setAttribute('x', fx(nx)); plate.setAttribute('y', fx(ny)); plate.setAttribute('width', fx(w));
    body.setAttribute('transform', `translate(${fx(nx - x)},${fx(ny - y)}) ${body.getAttribute('transform')}`);
    lead?.remove();
    if (!tied) return;
    // from the plate's edge to the ring's, where they are apart
    const mx = (ring.x0 + ring.x1) / 2, my = (ring.y0 + ring.y1) / 2, a = [clamp(mx, nx, nx + w), clamp(my, ny, ny + h)], d = Math.hypot(a[0] - mx, a[1] - my) || 1, r = q.width / 2;
    const z = card.firstElementChild.tagName === 'circle' ? [mx + ((a[0] - mx) / d) * r, my + ((a[1] - my) / d) * r] : [clamp(a[0], ring.x0, ring.x1), clamp(a[1], ring.y0, ring.y1)];
    if (Math.hypot(a[0] - z[0], a[1] - z[1]) > 4) F.leader(card, [a, z], { dot: false });
  }

  // ---------------------------------------------------------------- builds
  let R = null, builds = [], current = null, unlocked = false;
  function resetModel() { R = rand(SEED); builds = [GUIDED()]; current = builds[0]; }
  resetModel();
  const endIndex = () => (current.ok ? 5 : 4);

  // ---------------------------------------------------------------- the link target (ch03-numbers)
  const target = () => document.querySelector('[data-figure="ch03-numbers"]');

  let G = null, E = null;
  const hidden = (n) => { F.setAlpha(n, 0); return n; };
  const nm = (k, fill, extra = {}) => ({ kind: extra.kind || k, name: NM[k][0], gloss: NM[k][1], fill, ...extra });
  /** a card's gloss for a phone, broken by hand where the free ground beside its subject is narrow */
  const slim = (k, lines) => (G.compact ? { gloss: lines } : { gloss: NM[k][1] });

  // ================================================================ drawing
  // The figure mounts with its first cell (GUIDED, which lives) and what step 1 shows of it; each later step's window
  // is drawn after that (late.at). A yield is a turn for the page while it mounts.
  function* draw(root, L) {
    G = geom(L.name);
    E = { root, L, G, b: current };
    late.begin(root);
    E.back = g(root);
    E.art = g(root);
    E.labs = g(root, { class: 'vdj-labels' });
    E.top = g(root);
    E.over = g(root);
    drawCell(E);
    yield;
    yield* drawMap(E);
    const e = E;
    late.at(1, () => drawW2(e));
    late.at(2, () => drawW3(e));
    late.at(3, () => drawW4(e));
    late.at(4, () => drawW5(e));
    late.at(5, () => drawW6(e));
    late.at(5, () => drawGenes(e));
    late.at(5, () => drawLineage(e));
    late.at(5, () => drawReadouts(e));
    yield;
    drawRecipe(E);
  }

  // ---------------------------------------------------------------- the cell
  function drawCell(e) {
    const C = G.cell, b = e.b;
    const w = g(e.art);
    e.cell = { grp: w };
    e.cell.young = g(w, { class: 'vdj-cell-young' });
    const young = F.bCell(e.cell.young, { x: C.x, y: C.y, r: C.r, bcr: false, emph: 'context', level: 'M' });
    names.add(e.cell.young, nm('cellYoung', bt.text, { kind: 'cell' }));
    // with its receptor: many copies of one receptor, every tip cut to the same key
    e.cell.done = hidden(g(w, { class: 'vdj-cell-done' }));
    late.at(5, () => {
      const pins = g(e.cell.done), done = F.bCell(e.cell.done, { x: C.x, y: C.y, r: C.r, bcr: false, emph: 'subject', level: 'M' });
      const { at, size, r } = C.pins, shape = b.ok ? b.mark.shape : 'bulb';
      e.cell.pins = at.map((deg) => {
        const [x, y, ang] = done.edge(deg);
        receptor(pins, { x, y, ang, size, r, shape });
        return [x, y, ang];
      });
      names.add(e.cell.done, nm('cellDone', bt.text, { kind: 'cell' }));
    });
    // died: apoptosis (the bodies come away clear of the lines to the window)
    e.cell.dead = hidden(g(w));
    late.at(4, () => {
      F.dyingCell(e.cell.dead, { x: C.x, y: C.y, r: C.r * 0.92, entity: 'bCell', emph: 'context', seed: 4, bodies: [[-68, 1.2, 0.12, true], [84, 1.15, 0.09], [157, 1.2, 0.12], [222, 1.17, 0.1]], level: 'M' });
      names.add(e.cell.dead, nm('cellDead', INK.type2, { kind: 'cell' }));
    });
    // its nucleus, ringed: the map window is magnified from here
    e.cell.nuc = { x: young.nucleus.x, y: young.nucleus.y, r: young.nucleus.r + (G.compact ? 2 : 3.5) };
    // labels: young, with receptor, dead
    const lab = (name, gloss, fill) => hidden(F.label(e.labs, { x: C.lab.x, y: C.lab.y, name, gloss, fill }).grp);
    e.cell.labYoung = lab('One young B cell', ['in the bone marrow'], bt.text);
    const same = b.same, short = G.compact;
    late.at(4, () => { e.cell.labDone = lab('B cell with its receptor', !same ? ['many copies, all the same'] : short ? ['same segments,', 'new receptor'] : ['same V, D and J: a new receptor'], bt.text); });
    late.at(4, () => { e.cell.labDead = lab('The cell dies', [same ? (short ? 'same segments, both failed' : 'same V, D and J: both copies failed') : 'both copies failed'], INK.type); });
    F.setAlpha(e.cell.labYoung, 1);
  }

  // ---------------------------------------------------------------- the map: the locus, magnified from the nucleus
  function strand(p, c, M, { stage = 0 }) {
    // positions: P0 intact, P1 after the D–J cut, P2 after the V cut
    const all = KEYS;
    const dj = new Set(cutDJ(c)), vd = new Set(cutVD(c));
    // gold letters added at a join take a little room of their own in the row: n1 before J, n2 before D
    const joined = (keys, stage) => keys.flatMap((k) => (k === `J${c.j}` && c.dj.add.length ? ['n1', k] : stage > 1 && k === `D${c.d}` && c.vd.add.length ? ['n2', k] : [k]));
    const keys1 = all.filter((k) => !dj.has(k)), keys2 = keys1.filter((k) => !vd.has(k));
    const spec = { rows: M.rows, pitch: M.pitch, breaks: M.breaks };
    const P0 = flow(all, spec), pitch = P0.pitch;
    // from three segments before the join on, the strand keeps to one row, its last: where that would wrap, it turns a row early
    const tucked = new Set();
    const lay = (keys, fam) => {
      const first = `${fam}${Math.max(1, c[fam.toLowerCase()] - 3)}`, i = keys.indexOf(first), before = (b) => { const j = keys.indexOf(b); return j >= 0 && j < i; };
      let { pos } = flow(keys, { ...spec, pitch });
      if (pos[first][2] !== pos.C[2]) ({ pos } = flow(keys, { ...spec, pitch, breaks: [...M.breaks.filter(before), first] }));
      // on a phone the window holds one row under the V segments: the D segments that do not fit in it stand behind its break
      if (M.one && fam === 'D') for (let i = 1; pos.C[2] > pos.b1[2] && i < c.d - 3; i++) { tucked.add(`D${i}`); ({ pos } = flow(keys.filter((k) => !tucked.has(k)), { ...spec, pitch })); }
      for (const k of tucked) pos[k] ||= [...pos.b1];
      const row = pos.C[2];
      if (row && M.open) for (const q of Object.values(pos)) if (q[2] === row) q[1] += M.open;
      return pos;
    };
    // on a wide stage the closed strand stands in the middle of its window, both cut ends having come in to meet
    const centred = (pos) => {
      if (M.one) return pos;
      const k = Object.keys(pos), dx = M.x + M.w / 2 - (Math.min(...k.map((q) => pos[q][0] - pitch[famOf(q)] / 2)) + Math.max(...k.map((q) => pos[q][0] + pitch[famOf(q)] / 2))) / 2;
      return Object.fromEntries(k.map((q) => [q, [pos[q][0] + dx, pos[q][1], pos[q][2]]]));
    };
    // on a narrow one it keeps to one row: the V segments that do not fit stand behind a break at its left (b0)
    const out = new Set();
    const oneRow = (keys) => {
      const w = (q) => pitch[famOf(q)], { x0, x1, y } = M.one, end = M.amp * 1.6, lead = (l) => (l[0] === 'V1' ? end : 0), sum = (l) => l.reduce((a, q) => a + w(q), lead(l) + end);
      let l = keys;
      while (sum(l) > x1 - x0 && l.length > 6) { const i = l[0] === 'b0' ? 1 : 0; if (famOf(l[i]) !== 'V' || numOf(l[i]) >= c.v - 3) break; out.add(l[i]); l = ['b0', ...l.slice(i + 1)]; }
      const pos = {}; let x = (x0 + x1 - sum(l)) / 2 + lead(l);
      for (const q of l) { pos[q] = [x + w(q) / 2, y, 0]; x += w(q); }
      for (const q of out) pos[q] = pos.b0;
      return pos;
    };
    const last = joined(keys2, 2);
    const S = { grp: g(p), items: {}, deep: {}, P: [P0.pos, centred(lay(joined(keys1, 1), 'D')), M.one ? oneRow(last) : centred(lay(last, 'V'))], dj, vd, c, pitch, out, tucked };
    if (out.size) { S.items.b0 = g(S.grp, { transform: T(...S.P[2].b0) }); drawItem(S.items.b0, 'b0', { pitch, amp: M.amp }); S.P[0].b0 = S.P[1].b0 = S.P[2].b0; }
    for (const pos of S.P) for (const [n, k] of [['n1', `J${c.j}`], ['n2', `D${c.d}`]]) pos[n] ||= [pos[k][0] - pitch[famOf(k)] / 2, pos[k][1]];
    const start = S.P[stage];
    for (const k of all) {
      if (stage >= 1 && dj.has(k)) continue;
      if (stage >= 2 && vd.has(k)) continue;
      const fam = famOf(k);
      const w = g(S.grp, { transform: T(start[k][0], start[k][1]) });
      drawItem(w, k, { pitch, amp: M.amp, tail: k === 'V1' ? -1 : k === 'C' ? 1 : 0 });
      if ((fam === 'V' && numOf(k) === c.v) || (fam === 'D' && numOf(k) === c.d) || (fam === 'J' && numOf(k) === c.j)) {
        S.deep[fam] = hidden(drawItem(w, k, { pitch, amp: M.amp, emph: 'subject' }));
      }
      S.items[k] = w;
    }
    // named groups (one card per family)
    for (const fam of ['V', 'D', 'J', 'C', 'brk']) {
      const grp = g(S.grp);
      for (const k of all) if (famOf(k) === fam && S.items[k]) grp.append(S.items[k]);
      names.add(grp, nm(fam, fam === 'brk' ? INK.type2 : segText(fam), { kind: fam }));
    }
    for (const [n, jn] of [['n1', c.dj], ['n2', c.vd]]) { S.items[n] = g(S.grp, { transform: T(...start[n].slice(0, 2)) }); joinMark(S.items[n], { w: pitch.n, amp: M.amp, added: jn.add.length }); }
    S.seamDJ = S.items.n1; S.seamVD = S.items.n2;
    return S;
  }
  function* drawMap(e) {
    const M = G.map, b = e.b;
    e.map = { grp: hidden(g(e.art)) };
    const W = { x: M.x, y: M.y, w: M.w, h: M.hs[0] };
    // the two lines leave from behind the cell, the ring lies on its nucleus
    e.map.conn = hidden(g(e.back));
    const nuc = e.cell.nuc;
    F.sourceRing(e.map.conn, { ...(G.narrow ? { x: nuc.x, y: nuc.y + nuc.r * 0.7, r: nuc.r * 0.3 } : nuc), to: W, side: M.conn, ring: false });
    e.map.nuc = F.sourceRing(e.map.grp, nuc).grp;
    e.map.win = F.magnifier(e.map.grp, W);
    e.map.frame = [...e.map.win.grp.querySelectorAll('rect')];   // its ground, its clip and its rim: they close up with the strand
    const I = e.map.win.inner;
    const labs = g(e.map.grp, { class: 'vdj-labels' });
    e.map.labs = labs;
    e.map.title = [
      F.caps(labs, M.title[0], M.title[1], G.narrow ? 'Inherited DNA, one copy' : 'Inherited DNA · the copy from one parent', { fill: INK.type2 }),
      hidden(F.caps(labs, M.title[0], M.title[1], 'Copy from the other parent', { fill: INK.type2 })),
      hidden(F.caps(labs, M.title[0], M.title[1], G.narrow ? 'One copy, cut and joined' : 'Copy from one parent, cut and joined', { fill: INK.type2 })),
    ];   // as inherited, the other parent's copy, and the first copy from its first cut on
    // copy 1: the guided story; copy 2 (if the cell tries it) arrives with its D–J join made
    e.map.s1 = strand(I, b.copies[0], M, { stage: 0 });
    yield;
    late.at(4, () => {
      e.map.s2 = b.copies[1] ? strand(I, b.copies[1], M, { stage: M.one ? 2 : 1 }) : null;   // (on a narrow stage there is no room for the row before its V join)
      if (e.map.s2) F.setAlpha(e.map.s2.grp, 0);
    });
    // group captions (step 1)
    const P0 = e.map.s1.P[0];
    e.map.caps = g(labs);
    const span = (fam) => KEYS.filter((k) => famOf(k) === fam).map((k) => P0[k]);
    const capUnder = (pts, str) => {
      const rowY = Math.max(...pts.map((q) => q[1]));
      const onRow = pts.filter((q) => q[1] === rowY);
      const x = (Math.min(...onRow.map((q) => q[0])) + Math.max(...onRow.map((q) => q[0]))) / 2;
      F.caps(e.map.caps, x, rowY + M.capDy, str, { anchor: 'middle', fill: INK.type3 });
    };
    capUnder(span('V'), G.compact ? '≈40 V' : '≈40 V segments');
    capUnder(span('D'), '23 D');
    capUnder(span('J'), '6 J');
    capUnder([P0.C], 'C');
    // where the strand takes more than one row, its rows are tied end to start, and its V segments, still the longest part of
    // it after the D–J cut, keep their name (steps 2 and 3), at their last row's right end, clear of the joined pair's
    const wraps = (p, P) => {
      const at = Object.entries(P).filter(([, q]) => q.length > 2), pitch = e.map.s1.pitch, end = (r, sg) => at.filter(([, q]) => q[2] === r).map(([k, q]) => [q[0] + (sg * pitch[famOf(k)]) / 2, q[1]]).sort((a, b) => sg * (b[0] - a[0]))[0];
      for (let r = 0; end(r + 1, -1); r++) {
        // (the strand bends down out of one row and comes in from above at the next)
        const [x, y] = end(r, 1), [u, v] = end(r + 1, -1), k = 8, d = `M${fx(x)},${fx(y)}h1q${k},0 ${k},${k}v5M${fx(u)},${fx(v)}h-1q${-k},0 ${-k},${-k}v-5`;
        stroke(p, d, PLAIN.ink, 3.4); stroke(p, d, PLAIN.front, 2);
      }
    };
    wraps(e.map.caps, P0);
    e.map.capsV = null;
    if (M.rows.length > 1) {
      e.map.capsV = hidden(g(labs));
      const P1 = e.map.s1.P[1], V = KEYS.filter((k) => famOf(k) === 'V').map((k) => P1[k]), y = Math.max(...V.map((q) => q[1]));
      F.caps(e.map.capsV, Math.max(...V.filter((q) => q[1] === y).map((q) => q[0])) + e.map.s1.pitch.V / 2, y + M.capDy, G.compact ? '≈40 V' : '≈40 V segments', { anchor: 'end', fill: INK.type3 });
      wraps(e.map.capsV, P1);
    }
    // chosen names over the joined segments (step 2: D·J; step 4 on: V·D·J); pushed aside by the frame, with a line to the join
    const nameRow = (S, P, keys) => {
      const grp = hidden(g(labs));
      // the names stand over the joined segments' row (the last one, where the joins are), clear of the lines to the window below
      const y = Math.max(...keys.map((k) => P[k][1]));
      const pts = keys.map((k) => P[k]).filter((q) => q[1] === y);
      const x = (Math.min(...pts.map((q) => q[0])) + Math.max(...pts.map((q) => q[0]))) / 2;
      const parts = [];
      keys.forEach((k, i) => { if (i) parts.push([' · ', 'fk-gloss', INK.type3]); parts.push([k, 'fk-name', segText(famOf(k))]); });
      const half = keys.length * 22 + 6;
      const tx = Math.max(M.x + 12 + half, Math.min(M.x + M.w - 12 - half, x));
      F.text(grp, tx, y + M.nameDy, parts, 'fk-name', { anchor: 'middle' });
      if (Math.abs(tx - x) > 34) F.leader(grp, [[tx - half + 8, y + M.nameDy + 3], [x, y - M.amp - 1]], { dot: false });
      return grp;
    };
    const c1 = b.copies[0], S1 = e.map.s1;
    late.at(1, () => { e.map.nameDJ = nameRow(S1, S1.P[1], [`D${c1.d}`, `J${c1.j}`]); });
    late.at(3, () => { e.map.nameVDJ = nameRow(S1, S1.P[2], [`V${c1.v}`, `D${c1.d}`, `J${c1.j}`]); });
    late.at(4, () => { if (e.map.s2) { const c2 = b.copies[1]; e.map.nameVDJ2 = nameRow(e.map.s2, e.map.s2.P[2], [`V${c2.v}`, `D${c2.d}`, `J${c2.j}`]); } });
    // the joins (strand()): shown with the step that makes them
    e.map.seamDJ = S1.seamDJ; e.map.seamVD = S1.seamVD;
    late.at(4, () => { if (e.map.s2) { e.map.seamDJ2 = e.map.s2.seamDJ; e.map.seamVD2 = e.map.s2.seamVD; } });
    // the source box a zoom window magnifies
    // (those of `keys` on the row of the last of them, its ends on the crossings where its first and last lenses end)
    e.map.box = (S, P, keys, pad = G.narrow ? 4 : 6) => {
      const has = keys.filter((k) => P[k] && !(P === S.P[2] && S.out.has(k)) && !(P === S.P[1] && S.tucked.has(k))), y = P[has[has.length - 1]][1], on = has.filter((k) => P[k][1] === y), end = (k, s) => P[k][0] + (s * S.pitch[famOf(k)]) / 2;
      return { x0: Math.min(...on.map((k) => end(k, -1))), x1: Math.max(...on.map((k) => end(k, 1))), y0: y - M.H / 2 - pad, y1: y + M.H / 2 + pad };
    };
  }

  // ---------------------------------------------------------------- the loop windows (W2: D and J; W4: V)
  /** before: the strand looped, its two cut points held in the RAG enzyme; after: the loop a circle of its own, the ends joined */
  function loopWindow(e, { keys, leftKey, rightKey, spec, labels, added, made = null }) {
    const W = boxOf(spec.box);
    // made: { key, added }: the join made before stands in the strand (as 'n1'), before the segment `key` it brought in
    const w = { grp: hidden(g(e.art)) }, { amp } = spec, pitch = { ...spec.pitch, n: made?.added ? amp * 0.8 : 0 }, wOf = (k) => pitch[famOf(k)];
    w.conn = g(w.grp);
    w.mg = F.magnifier(w.grp, W);
    const I = w.mg.inner, labs = g(w.grp, { class: 'vdj-labels' });
    w.labs = labs;
    const iL = keys.indexOf(leftKey), iR = keys.indexOf(rightKey), exc = keys.slice(iL + 1, iR);
    // the strand that stays on either side, from the cut outward: what does not fit stands behind a break
    const stay = (list, room, side) => {
      const out = []; let u = 0;
      for (const [i, k] of list.entries()) { if (u + wOf(k) > room - (i < list.length - 1 ? pitch.brk : 0)) { out.push(`b${side}`); break; } out.push(k); u += wOf(k); }
      return out;
    };
    const left = stay(keys.slice(0, iL + 1).reverse(), spec.left, 8), right = stay(keys.slice(iR), spec.right, 9), rest = [...left, ...right].sort((a, b) => (a[0] === 'n') - (b[0] === 'n'));   // (a join lies over its neighbours)
    // the loop: the cut-out segments between two short stretches of plain DNA, as wide as its length asks
    const neck = { e: amp + 8, nw: amp + 4, nk: 42 * spec.rag }, rMin = amp * 2 + 12, long = (r) => loopLine(0, 0, r, neck).len;
    let legs = 4, sum = 0;
    const units = () => { const p = (s) => Array.from({ length: legs }, (_, i) => `p${s}${i}`); const u = [...p('l'), ...exc, ...p('r')]; sum = u.reduce((a, k) => a + wOf(k), 0); return u; };
    let us = units();
    while (sum < long(rMin)) { legs++; us = units(); }
    let r0 = rMin, r1 = spec.rLoop;
    for (let i = 0; i < 18; i++) { const m = (r0 + r1) / 2; if (long(m) > sum) r1 = m; else r0 = m; }
    const ws = us.map(wOf), [bx, by] = spec.before, [ax, ay] = spec.after;
    // where everything stands: in the loop at (x, y), and apart (gap: how far the cut ends stand off the middle)
    const looped = (x, y) => { const at = {}; strung(loopLine(x, y, r0, neck), ws).forEach((q, i) => { at[us[i]] = q; }); return at; };
    const sides = (x, y, gap) => { const at = {}; for (const [list, s] of [[left, -1], [right, 1]]) { let u = gap; for (const k of list) { at[k] = [x + s * (u + wOf(k) / 2), y, 0, 1]; u += wOf(k); } } return at; };
    const place = (p, k, at) => {
      const it = g(p, { transform: T(...at) });
      if (k[0] === 'n') joinMark(it, { w: pitch.n, amp, added: made.added });
      else drawItem(it, k, { pitch, amp, emph: k === leftKey || k === rightKey || k === made?.key ? 'subject' : 'context', tail: k === 'V1' ? -1 : 0 });
      return it;
    };
    // before
    const under = g(I);
    w.before = g(I);
    const over = g(I), B = { ...looped(bx, by), ...sides(bx, by, neck.e) };
    for (const k of [...us, ...rest]) place(w.before, k, B[k]);
    const ragCard = nm('rag', RAG_TEXT, G.compact ? { ...slim('rag', ['RAG1 and RAG2', 'bind beside the', 'two segments they', 'pick and cut the', 'DNA at both.']), seat: (cw, ch) => [W.x + W.w - 8 - cw, by - 50 - ch] } : {});
    for (const n of rag(under, over, { x: bx, y: by, k: spec.rag })) names.add(n, ragCard);
    w.cuts = [-1, 1].map((s) => { const n = hidden(cutMark(I, { x: bx + s * neck.e, y: by, amp })); names.add(n, ragCard); return n; });
    if (spec.arrow) w.arrow = hidden(F.arrow(I, [spec.arrow, [spec.arrow[0] + 44, spec.arrow[1]]], { color: INK.lead, w: 1.4 }));
    // after: the same loop, then a circle of its own over the joined strand
    w.mend = hidden(g(I));
    mender(w.mend, { x: ax, y: ay, k: spec.rag * 0.92 });
    names.add(w.mend, nm('seam', INK.type));
    w.after = g(I);
    w.ring = g(w.after, { class: 'vdj-ring' });
    const kept = g(w.after), rr = clamp(sum / (2 * Math.PI), rMin, spec.rMax), cy = ay - amp - 42 * spec.rag - amp - rr, nW = added ? amp * 0.8 : 0;
    w.A0 = { ...looped(ax, ay), ...sides(ax, ay, neck.e) };
    const circle = measured(Array.from({ length: 181 }, (_, i) => polar(ax, cy, rr, 90 + 2 * i))), closed = {};
    strung(circle, ws).forEach((q, i) => { closed[us[i]] = q; });
    w.A1 = { ...closed, ...sides(ax, ay, nW / 2) };
    w.items = {};
    for (const k of us) w.items[k] = place(w.ring, k, w.A0[k]);
    for (const k of rest) w.items[k] = place(kept, k, w.A0[k]);
    names.add(w.ring, nm('ring', INK.type, { ...slim('ring', ['The stretch between', 'the two cuts, closed', 'into a circle. It is', 'not copied when', 'the cell divides, so', 'it is lost.']), keepOut: () => [w.before, kept, under, e.map.s1.grp] }));
    w.exc = us; w.keep = rest;
    w.seam = hidden(g(I));
    joinMark(w.seam, { x: ax, y: ay, w: nW, amp, added });
    if (added) names.add(w.seam, nm('seam', INK.type));
    w.seamAt = [ax, ay]; w.circle = [ax, cy, rr];
    // labels: the window's title, each half named, the cuts under the enzyme
    F.caps(labs, W.x + 20, W.y + 30, labels.title, { fill: INK.type2 });
    w.capBefore = F.caps(labs, spec.capX ?? W.x + 20, spec.capY, 'Before', { fill: INK.type3 });
    w.capAfter = hidden(F.caps(labs, spec.afterX ?? spec.capX, spec.afterY ?? spec.capY, 'After', { fill: INK.type3 }));
    w.labRag = hidden(F.label(labs, {
      x: bx, y: by + spec.lab, name: 'RAG cuts', gloss: G.compact ? [] : ['at both ends of the stretch'], anchor: 'middle', fill: RAG_TEXT, dot: false,
      to: [-1, 1].map((s) => [bx + s * (neck.e + 1), by + amp + 11]),
    }).grp);
    // the cut-out stretch, counted: inside its circle where there is room, else beside it
    const inside = rr - amp >= (spec.inside ? 70 : 80), say = labels.ring(exc, !!spec.inside, inside);
    let ringLabel = inside ? { x: ax, y: cy - (spec.inside ? 12 : 20), gloss: say, anchor: 'middle' } : spec.inside ? { x: ax, y: cy - rr - amp - 14 - 17 * say.length, gloss: say, anchor: 'middle' } : spec.capX ? { x: spec.capX, y: spec.afterY + 28, gloss: say } : { x: ax + rr + amp + 16, y: Math.min(cy - 12, spec.vd ? 340 : 999), gloss: labels.ring(exc, false, true) };
    const m = F.measureLabel(labs, { name: 'Cut out and lost', ...ringLabel });
    if (!inside && m.x1 > W.x + W.w - 10) ringLabel = { ...ringLabel, gloss: labels.ring(exc, true) };
    w.labRing = hidden(F.label(labs, { name: 'Cut out and lost', fill: INK.type, ...ringLabel }).grp);
    // the join, under the strand: both segments named in their tones, a line to the join
    const jy = ay + spec.lab, jx = Math.max(ax, W.x + 104);
    w.labJoin = hidden(g(labs));
    F.text(w.labJoin, jx, jy, [[leftKey, 'fk-name', segText(famOf(leftKey))], [' now touches ', 'fk-name', INK.type], [rightKey, 'fk-name', segText(famOf(rightKey))]], 'fk-name', { anchor: 'middle' });
    F.text(w.labJoin, jx, jy + 17, 'joined by DNA-repair enzymes', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
    F.leader(w.labJoin, [[ax, jy - 14], [ax, ay + amp + 3]], { dot: false });
    return w;
  }
  function excText(exc, short = false, inside = false) {
    const byFam = (f) => exc.filter((k) => famOf(k) === f).map(numOf);
    const fams = ['V', 'D', 'J'].map((f) => [f, byFam(f)]).filter(([, l]) => l.length);
    const one = (f, l) => (l.length === 1 ? `${f}${l[0]}` : null);
    const segs = short ? '' : ' segments';   // "33 V and 3 D" where the window is too narrow for the word
    let s;
    if (!fams.length) s = 'only the DNA between them';
    else if (fams.length === 1) s = one(...fams[0]) || `${fams[0][1].length} ${fams[0][0]} segments`;
    else {
      const [[f1, l1], [f2, l2]] = fams;
      s = one(f2, l2) ? `${l1.length > 1 ? `${l1.length} ${f1}${segs}` : `${f1}${l1[0]}`} and ${f2}${l2[0]}` : `${l1.length > 1 ? l1.length : 'one'} ${f1} and ${l2.length} ${f2}${segs}`;
    }
    if (short && !fams.length) return ['only the DNA', 'between them,', 'gone for good'];
    return G.narrow ? [s, 'gone for good'] : inside ? [`${s},`, 'gone from the', 'chromosome for good'] : [`${s},`, 'gone from the chromosome for good'];
  }
  function drawW2(e) {
    const c = e.b.copies[0], W = boxOf(G.w2.box);
    const keys = ['b1', ...KEYS.filter((k) => famOf(k) === 'D'), 'b2', ...KEYS.filter((k) => famOf(k) === 'J'), 'b3'];
    const S1 = e.map.s1;
    e.w2 = loopWindow(e, {
      keys, leftKey: `D${c.d}`, rightKey: `J${c.j}`, spec: G.w2, added: c.dj.add.length,
      labels: { title: G.compact ? 'D and J, magnified' : 'The D and J segments, magnified', ring: excText },
    });
    F.sourceRing(e.w2.conn, { ...e.map.box(S1, S1.P[1], KEYS.filter((k) => famOf(k) === 'D' || famOf(k) === 'J')), to: W, side: 'top' });
  }
  function drawW4(e) {
    const c = e.b.copies[0], W = boxOf(G.w4.box), dj = new Set(cutDJ(c));
    const keys = [...KEYS.filter((k) => famOf(k) === 'V'), 'b1', ...KEYS.filter((k) => (famOf(k) === 'D' || famOf(k) === 'J') && !dj.has(k)), 'b3'].flatMap((k) => (k === `J${c.j}` ? ['n1', k] : [k]));
    const S1 = e.map.s1;
    e.w4 = loopWindow(e, {
      keys, leftKey: `V${c.v}`, rightKey: `D${c.d}`, spec: G.w4, added: c.vd.add.length, made: { key: `J${c.j}`, added: c.dj.add.length },
      labels: { title: G.compact ? 'V, magnified' : 'The V segments, magnified', ring: excText },
    });
    F.sourceRing(e.w4.conn, { ...e.map.box(S1, S1.P[2], KEYS.filter((k) => famOf(k) !== 'brk' && famOf(k) !== 'C' && !dj.has(k))), to: W, side: 'top' });
    // the V–D junction's letters: trimmed and added, as at the D–J junction
    const V = G.w4.vd;
    e.w4.vd = hidden(g(e.w4.grp));
    const jl = junctionLetters(c, 'vd'), nA = c.vd.add.length;
    F.caps(e.w4.vd, V.x, V.y - V.h - (G.narrow ? 18 : 22), `The V${c.v}–D${c.d} junction`, { fill: INK.type2 });
    const keep = nA > 4 ? 3 : 4, row = [...jl.joined.slice(0, jl.nL).slice(-keep), ...jl.joined.slice(jl.nL, jl.nL + nA), ...jl.joined.slice(jl.nL + nA).slice(0, keep)];
    const hp = V.h * 1.75, P = Math.min(V.P, ((V.tally && !V.line ? V.tally[0] - 20 : W.x + W.w - 14) - V.x - hp) / row.length);
    if (V.lens) {   // beside the join, tied to it by two lines; below it (narrow stages) they would cross its name
      const [jx, jy] = e.w4.seamAt, rj = G.w4.amp + 4;
      F.sourceRing(e.w4.vd, { x: jx, y: jy, r: rj });
      for (const [a, dy] of [[-98, -V.h - 5], [-38, V.h + 5]]) { const q = polar(jx, jy, rj, a); el('line', { x1: fx(q[0]), y1: fx(q[1]), x2: fx(V.x - 6), y2: fx(V.y + dy), stroke: F.INK2, 'stroke-width': 0.75 }, e.w4.vd); }
    }
    ladder(e.w4.vd, row, { x: V.x + hp / 2, y: V.y, P, h: V.h, size: Math.min(V.size, P * 0.78), wound: [0, 0], hp });
    const [tx, ty] = V.tally || [V.x, V.y + V.h + 27], n = net(c.vd);
    const cut = [[`−${c.vd.tl + c.vd.tr}`, 'fk-name', INK.type2], [' trimmed  ', 'fk-gloss', INK.type2], [`+${nA}`, 'fk-name', ROLE.gold.text], [' added', 'fk-gloss', INK.type2]], left = [[sgn(n), 'fk-name', INK.type], [Math.abs(n) === 1 ? ' letter, net' : ' letters, net', 'fk-gloss', INK.type2]];
    if (V.line) F.text(e.w4.vd, tx, ty, [...cut, ['   ', 'fk-gloss'], ...left], 'fk-gloss');
    else { F.text(e.w4.vd, tx, ty, cut, 'fk-gloss'); F.text(e.w4.vd, tx, ty + 20, left, 'fk-gloss'); }
  }

  // ---------------------------------------------------------------- letters
  /** the letters on either side of a junction: the cut ends as inherited, and the joined row */
  function junctionLetters(c, which) {
    const jn = c[which];
    const Lseq = which === 'dj' ? GERM.D(c.d).slice(c.vd.tr) : GERM.V(c.v);
    const Rseq = which === 'dj' ? GERM.J(c.j) : GERM.D(c.d).slice(0, DLEN - c.dj.tl);
    const lf = which === 'dj' ? 'D' : 'V', rf = which === 'dj' ? 'J' : 'D';
    const nLshow = Math.min(Lseq.length, Math.max(5, jn.tl + 2)), nRshow = Math.min(Rseq.length, Math.max(6, jn.tr + 3));
    const L = Lseq.slice(Lseq.length - nLshow), Rr = Rseq.slice(0, nRshow);
    const keptL = L.slice(0, L.length - jn.tl), keptR = Rr.slice(jn.tr);
    const joined = [...[...keptL].map((ch) => ({ ch, fam: lf })), ...[...jn.add].map((ch) => ({ ch, fam: 'N' })), ...[...keptR].map((ch) => ({ ch, fam: rf }))];
    return { L, R: Rr, lf, rf, jn, joined, nL: keptL.length };
  }
  function drawW3(e) {
    const c = e.b.copies[0], S = G.w3, W = boxOf(S.box), S1 = e.map.s1;
    const w = { grp: hidden(g(e.art)) };
    e.w3 = w;
    w.conn = g(w.grp);
    F.sourceRing(w.conn, { ...e.map.box(S1, S1.P[1], [`D${c.d}`, `J${c.j}`]), to: W, side: 'top' });
    w.mg = F.magnifier(w.grp, W);
    const I = w.mg.inner, labs = g(w.grp, { class: 'vdj-labels' });
    const jl = junctionLetters(c, 'dj');
    const nA = c.dj.add.length, gap = Math.max(1, Math.min(3, net(c.dj)));
    const nMax = Math.max(jl.L.length + gap + jl.R.length, jl.joined.length);
    const P = Math.min(S.P, (W.w - (S.stacked ? 2 * S.hp * 0.9 : 460)) / nMax);
    const x0 = S.stacked ? W.x + (W.w - nMax * P) / 2 : S.x0;
    const opt = { x: x0, P, h: S.h, size: Math.min(S.size, P * 0.8), wound: [S.wound, S.wound], hp: S.hp }, th = Math.max(3.2, S.h * 0.2);
    // row A: the cut ends as inherited (trimmed rungs fall out of it)
    w.rowA = g(I);
    const rowA = [...[...jl.L].map((ch, i) => ({ ch, fam: 'D', cut: i >= jl.L.length - c.dj.tl })), ...Array(gap).fill(null), ...[...jl.R].map((ch, i) => ({ ch, fam: 'J', cut: i < c.dj.tr }))];
    ladder(w.rowA, rowA.map((L) => (L && !L.cut ? L : null)), { ...opt, y: S.rowA });
    w.trimmed = g(w.rowA);
    w.fall = [];
    rowA.forEach((L, i) => {
      if (!L || !L.cut) return;
      const cx = x0 + i * P + P / 2, it = g(w.trimmed, { transform: T(cx, S.rowA) }), k = w.fall.length;
      const one = (pale) => { const q = g(it); pairs(q, [L.ch], { x: -P / 2, y: 0, P, h: S.h, th, fam: L.fam, size: opt.size, pale }); return q; };
      const full = one(false), pale = hidden(one(true));
      // each falls outward from the gap, the farther ones farther, so no two land on each other
      const side = L.fam === 'D' ? -1 : 1, order = L.fam === 'D' ? jl.L.length - 1 - i : i - jl.L.length - gap;
      w.fall.push({ it, full, pale, from: T(cx, S.rowA), to: T(cx + side * (G.compact ? 3 + order * 6 : 6 + order * 11), S.rowA + S.drop + (k % 2) * 9, side * (k % 2 ? 8 : 13)), x: cx });
    });
    names.add(w.trimmed, nm('trimmed', INK.type2, { keepOut: () => [w.rowB] }));
    // row B: the joined sequence
    w.rowB = hidden(g(I));
    const rowB = ladder(w.rowB, jl.joined, { ...opt, y: S.rowB }), xs = rowB.xs;
    w.added = hidden(g(I));
    if (nA) {
      const bx0 = xs[jl.nL] - P / 2 + 3, bx1 = xs[jl.nL + nA - 1] + P / 2 - 3, by = S.rowB + S.h + th + 9;
      el('path', { d: F.bracketD(bx0, bx1, by, -1, 6), fill: 'none', stroke: ROLE.gold.line, 'stroke-width': 1.6 }, w.added);
      w.labAdded = F.label(w.added, { x: (bx0 + bx1) / 2, y: by + 22, name: 'Added at random', gloss: ['copied from no template'], anchor: 'middle', fill: ROLE.gold.text }).grp;
      // the added letters, as their own entity
      rowB.added.setAttribute('class', 'vdj-added'); names.add(rowB.added, nm('added', ROLE.gold.text, { keepOut: () => [w.rowA, w.rowB] }));
    }
    // labels
    w.caps = g(labs);
    F.caps(labs, W.x + 20, W.y + 30, G.compact ? 'The D–J junction' : `The D${c.d}–J${c.j} junction, letter by letter`, { fill: INK.type2 });
    if (S.stacked) {
      const up = S.h + 44;
      F.text(labs, W.x + 20, S.rowA - up, [['Cut ends', 'fk-name', INK.type], ['  as inherited', 'fk-gloss', INK.type2]], 'fk-name');
      w.labB = hidden(F.text(labs, W.x + 20, S.rowB - S.h - 19, [['Joined', 'fk-name', INK.type], ['  after trim and add', 'fk-gloss', INK.type2]], 'fk-name'));
    } else {
      F.label(labs, { x: S.labX, y: S.rowA - 4, name: 'Cut ends', gloss: ['as inherited'], fill: INK.type });
      w.labB = hidden(F.label(labs, { x: S.labX, y: S.rowB - 4, name: 'Joined', gloss: ['after trim and add'], fill: INK.type }).grp);
    }
    const ax = (i) => x0 + i * P + P / 2, endY = S.rowA - S.h - th - 10;
    F.text(labs, (ax(0) + ax(jl.L.length - 1)) / 2, endY, `end of D${c.d}`, 'fk-gloss', { anchor: 'middle', fill: segText('D') });
    F.text(labs, (ax(jl.L.length + gap) + ax(jl.L.length + gap + jl.R.length - 1)) / 2, endY, `start of J${c.j}`, 'fk-gloss', { anchor: 'middle', fill: segText('J') });
    // the trimmed letters' label (after they fall)
    const fx0 = Math.min(...w.fall.map((f) => f.x)), fx1 = Math.max(...w.fall.map((f) => f.x));
    w.labTrim = w.fall.length ? hidden(F.label(labs, {
      x: (fx0 + fx1) / 2, y: S.rowA + S.drop + S.h + S.trimDy, name: 'Trimmed away', gloss: [`${c.dj.tl} from D${c.d}, ${c.dj.tr} from J${c.j}`], anchor: 'middle', fill: INK.type2,
    }).grp) : null;
    // the tally
    const [tx, ty] = S.tally;
    w.tally = hidden(g(labs));
    F.caps(w.tally, tx, ty - (S.big ? 56 : 50), 'This junction', { fill: INK.type2 });
    const nd = net(c.dj), netWord = `letter${Math.abs(nd) === 1 ? '' : 's'}, net`;
    if (S.big) {
      // a phone: the sum in one row, its figures large
      [[`−${c.dj.tl + c.dj.tr}`, 'trimmed', INK.type2, 0], [`+${nA}`, 'added', ROLE.gold.text, 92], [sgn(nd), netWord, INK.type, 200]].forEach(([n, word, fill, dx]) => { F.text(w.tally, tx + dx, ty - 14, n, 'fk-head fk-num', { attrs: { style: `fill:${fill};font-size:27px` } }); F.text(w.tally, tx + dx, ty + 6, word, 'fk-gloss', { fill: INK.type2 }); });
      F.text(w.tally, tx + 166, ty - 16, '=', 'fk-head', { fill: INK.type2 });
    } else {
      F.text(w.tally, tx, ty - 22, [[`−${c.dj.tl + c.dj.tr}`, 'fk-name', INK.type2], ['  trimmed', 'fk-gloss', INK.type2]], 'fk-name');
      F.text(w.tally, tx, ty, [[`+${nA}`, 'fk-name', ROLE.gold.text], ['  added', 'fk-gloss', INK.type2]], 'fk-name');
      el('line', { x1: tx, y1: ty + 12, x2: tx + (G.narrow ? 112 : 132), y2: ty + 12, stroke: INK.lead, 'stroke-width': 1 }, w.tally);
      F.text(w.tally, tx, ty + 34, [[sgn(nd), 'fk-name', INK.type], [`  ${netWord}`, 'fk-gloss', INK.type2]], 'fk-name');
    }
    w.note = hidden(F.note(labs, W.x + 20, W.y + W.h - (S.big ? 22 : 18), 'The joined sequence is in no parent’s DNA.'));
  }

  // ---------------------------------------------------------------- W5: the joined genes, read in threes
  function drawW5(e) {
    // a cell that lives has the whole room; one that dies shares it with the tallies
    const b = e.b, S = { ...G.w5, ...(b.ok ? null : G.w5.dies) }, W = boxOf(S.box);
    if (b.copies.length === 1 && G.narrow) S.top += S.block * 0.32;
    const w = { grp: hidden(g(e.art)), blocks: [] };
    e.w5 = w;
    w.conn = g(w.grp);
    w.mg = F.magnifier(w.grp, W);
    const I = w.mg.inner, labs = g(w.grp, { class: 'vdj-labels' }), th = Math.max(3.2, S.rung * 0.2);
    w.labs = labs;
    w.ents = g(w.grp);
    F.caps(labs, W.x + 20, W.y + 30, G.compact ? 'Read in threes' : 'The joined gene, read three letters at a time', { fill: INK.type2 });
    // a verdict's card, in long lines where there is room, so that it stands clear of the letters
    const say = (ok) => (ok ? (G.compact ? 'Read in threes from its start, the gene reaches J in J’s own frame, so the cell can make the chain.' : ['Read in threes from its start, the gene reaches J in J’s', 'own frame, so the cell can make the chain.'])
      : G.compact ? 'Read in threes from its start, the gene reaches J out of step with J’s frame: every codon after the junction is misread, and a stop signal usually follows soon.' : ['Read in threes from its start, the gene reaches J out of', 'step with J’s frame: every codon after the junction is', 'misread, and a stop signal usually follows soon.']);
    b.copies.forEach((c, ci) => {
      const y0 = S.top + (S.inPlace ? 0 : ci * S.block);
      if (S.inPlace && ci === 1) {
        // where there is room for one copy only, the first shrinks to a line above the second
        const c0 = b.copies[0];
        w.summary = hidden(g(labs, { class: 'fk-label' }));   // (a card that lies on its words takes the cross with them)
        F.verdictMark(w.summary, { x: W.x + 26, y: S.top - 30, kind: 'no', s: 11, color: INK.type });
        F.text(w.summary, W.x + 40, S.top - 25, [['Copy from one parent: ', 'fk-gloss', INK.type2], ['out of frame', 'fk-name', INK.type], [` (${sgn(c0.total)})`, 'fk-gloss', INK.type2]], 'fk-gloss');
      }
      const blk = { grp: hidden(g(I)), labs: hidden(g(labs)), clips: [] };
      w.blocks.push(blk);
      // the letters shown: from V's end into J (where one copy has a phone's single row: from D's end into J)
      const jStart = c.seq.findIndex((q) => q.fam === 'J'), lastJ = Math.min(c.seq.length - 1, c.jg + 8), end = (fam) => c.seq.findLastIndex((q) => q.fam === fam);
      const i0 = Math.max(0, S.dj ? (end('D') >= 0 ? end('D') - 1 : jStart - 2) : end('V') - (S.vShow - 1));
      // in two rows on a phone, broken inside D, so that each junction is whole
      const rows = [[i0, lastJ + 1]];
      if (S.lines && end('D') >= 0) { const d0 = c.seq.findIndex((q) => q.fam === 'D'), at = clamp(Math.round((i0 + lastJ + 1) / 2), Math.min(d0 + 1, end('D')), end('D')); rows.splice(0, 1, [i0, at], [at, lastJ + 1]); }
      const two = rows.length > 1, P = Math.min(S.P, (W.w - 2 * S.pad) / Math.max(...rows.map(([a, z]) => z - a)));
      const head = F.caps(blk.labs, W.x + 20, y0, ci === 0 ? 'Copy from one parent' : 'Copy from the other parent', { fill: INK.type2 });
      if (ci === 1 && !G.compact) F.text(blk.labs, W.x + 20 + (head.getComputedTextLength() || 218) + 4, y0, '· its D–J join was made already', 'fk-gloss', { fill: INK.type3 });
      const over = P * 0.32, helix = [S.wound ?? 1, S.wound ?? 1];
      let x0, ly, yb;
      blk.trip = g(null);
      rows.forEach(([a, z], ri) => {
        // the first row runs out of the window at its right, the second comes in at its left
        const first = !ri, last = ri === rows.length - 1, n = z - a;
        ly = y0 + S.ly + ri * (S.lines || 0);
        x0 = two && last ? W.x + W.w - S.pad - n * P : W.x + S.pad;
        if (!first) rails(blk.grp, { x0: W.x - 6, x1: x0 + 1, y: ly, h: S.rung, th, fam: c.seq[a].fam });
        if (!last) rails(blk.grp, { x0: x0 + n * P - 1, x1: W.x + W.w + 6, y: ly, h: S.rung, th, fam: c.seq[z - 1].fam });
        ladder(blk.grp, c.seq.slice(a, z), { x: x0, y: ly, P, h: S.rung, th, size: Math.min(S.size, P * 0.8), wound: [first ? helix[0] : null, last ? helix[1] : null], hp: S.rung * 1.75 });
        // the gene's triplets, in threes from its start, under the ladder (swept in by a clip): thin and grey, one tone
        // along the whole gene, for J's own frame (above) is the heavy indigo one
        yb = ly + S.rung + th + 7;
        const t0 = Math.ceil(a / 3) * 3 - a, t1 = n - ((n - t0) % 3), line = g(blk.trip);
        F.codonBrackets(line, { x: x0, pitch: P, from: t0, to: n, y: yb });
        // a triplet that begins before the row, or ends after it: its bracket runs on, open on that side
        const cutOff = (t0 ? `M${fx(x0 - over)},${fx(yb)}H${fx(x0 + t0 * P - 1.5)}v-5` : '') + (t1 < n ? `M${fx(x0 + t1 * P + 1.5)},${fx(yb - 5)}v5H${fx(x0 + n * P + over)}` : '');
        if (cutOff) el('path', { d: cutOff, fill: 'none', stroke: F.DNA.codon, 'stroke-width': 1.3 }, line);
        const clipId = `${ID}-rf-${G.name}-${ci}-${ri}`, cp = el('clipPath', { id: clipId }, blk.grp);
        blk.clips.push({ rect: el('rect', { x: fx(x0 - over - 2), y: fx(yb - 10), width: 0, height: 22 }, cp), full: n * P + 2 * over + 10 });
        line.setAttribute('clip-path', `url(#${clipId})`);
      });
      blk.grp.append(blk.trip);
      const clear = { keepOut: () => [blk.grp, ...w.blocks.map((q) => q.verdict)] };   // its card keeps off the letters and the verdicts
      names.add(blk.trip, nm('triplets', INK.type, clear));
      const from = rows[rows.length - 1][0], xL = (i) => x0 + (i - from) * P;   // left edge of gene letter i, on the row that holds J
      // J's own frame, over the J letters, from J's inherited first letter
      const yt = ly - S.rung - th - 8;
      blk.jf = hidden(g(blk.grp, { class: ci ? 'vdj-jframe vdj-jframe2' : 'vdj-jframe' }));
      const jt = segTone('J', 'subject'), jLine = mix(jt.lit, jt.line, 0.4);   // J's frame: heavy, in J's own indigo
      let tj = c.jg;
      while (tj < jStart) tj += 3;
      const jTicks = F.codonBrackets(blk.jf, { x: x0, pitch: P, from: tj - from, to: lastJ + 1 - from, y: yt, dir: 1, d: 6, inset: 2.6, color: jLine, w: 3.4 }).starts.map((t) => t + from);
      // its card, on a narrow stage: on the ground between the copies, or (on a phone) beside the sums, off every letter
      const ground = !G.narrow || S.inPlace ? {} : !G.compact ? { gloss: ['J’s codons as inherited: the three-letter grouping', 'that J and the constant part are read in.'], seat: (cw, ch) => [W.x + W.w - 12 - cw, y0 + (ci ? 0 : S.block) - 18 - ch, !ci] }
        : { gloss: ['J’s codons as', 'inherited: the', 'three-letter', 'grouping that J', 'and the constant', 'part are read in.'], seat: (cw) => (c.ok ? [W.x + W.w - 8 - cw, yb + 5, true] : [W.x + W.w - 4 - cw, yb + 38, true]) };
      names.add(blk.jf, nm('jFrame', segText('J'), { ...clear, ...slim('jFrame', ['J’s codons as inherited:', 'the three-letter grouping', 'that J and the constant', 'part are read in.']), ...ground }));
      // where they meet: a guide from J's first frame boundary down between the rungs
      const tJ = jTicks[0] ?? c.jg + 3;
      const gx = xL(tJ);
      blk.guide = hidden(g(blk.grp));
      // the guide drops from J's frame, in J's tone: on a working copy it meets a triplet boundary
      el('line', { x1: fx(gx), y1: fx(yt + 2), x2: fx(gx), y2: fx(yb + 9), stroke: jLine, 'stroke-width': 1.6, 'stroke-dasharray': '3 2.5' }, blk.guide);
      // any remainder is a one-letter shift: +1 puts the gene's nearer boundary one letter left of J's, −1 one right
      const off = mod3(c.total + 1) - 1;
      const missTxt = c.ok ? 'Triplets fall on J’s frame' : 'Triplets miss J’s frame by one letter';
      const gl = G.compact ? { x: W.x + 20, anchor: 'start' } : { x: Math.min(gx + 12, W.x + W.w - 300), anchor: 'start' };
      blk.labGuide = hidden(F.label(blk.labs, { ...gl, y: yb + (S.labDy || 32), name: missTxt, fill: c.ok ? segText('J') : INK.type }).grp);
      if (!c.ok) {
        // the miss, one mark with its words: from the gene's triplet boundary nearer J's to J's own, one letter
        const tg = tJ - off;
        el('path', { d: `M${fx(xL(tg))},${fx(yb + 12)}H${fx(gx)}`, fill: 'none', stroke: INK.type, 'stroke-width': 1.8 }, blk.labGuide);
        for (const xx of [xL(tg), gx]) el('line', { x1: fx(xx), y1: fx(yb + 7), x2: fx(xx), y2: fx(yb + 17), stroke: INK.type, 'stroke-width': 1.8 }, blk.labGuide);
      }
      // the sum, and the verdict beside it
      const sy = yb + (S.beside && gx > W.x + S.verdictAt + 170 ? 32 : S.sumDy);
      const n1 = net(c.vd), n2 = net(c.dj);
      blk.sum = hidden(g(blk.labs));
      const sumParts = [['V–D ', 'fk-gloss', INK.type2], [sgn(n1), 'fk-name', INK.type], ['  ·  D–J ', 'fk-gloss', INK.type2], [sgn(n2), 'fk-name', INK.type], ['  ·  total ', 'fk-gloss', INK.type2], [sgn(c.total), 'fk-name', INK.type]];
      if (!G.compact) sumParts.push([c.ok ? ': a multiple of 3' : ': not a multiple of 3', 'fk-gloss', INK.type2]);
      F.text(blk.sum, W.x + 20, sy, sumParts, 'fk-gloss');
      blk.verdict = hidden(g(w.ents, { class: c.ok ? 'vdj-verdict vdj-verdict-yes' : 'vdj-verdict vdj-verdict-no' }));
      const [vx, vy] = S.verdictAt ? [W.x + S.verdictAt, sy] : [W.x + 28, sy + 28];
      F.verdictMark(blk.verdict, { x: vx, y: vy - 5, kind: c.ok ? 'yes' : 'no', s: 14, color: INK.type });
      F.label(blk.verdict, { x: vx + 18, y: vy, name: c.ok ? 'In frame' : 'Out of frame', gloss: [c.ok ? 'the gene can be read' : 'no working protein'], fill: INK.type });
      names.add(blk.verdict, { kind: 'verdict', name: c.ok ? 'In frame' : 'Out of frame', gloss: say(c.ok), keepOut: () => w.blocks.map((q) => q.grp), fill: INK.type });
      blk.foot = vy + 17;
    });
    // between the blocks: the cell moves to its other copy
    if (b.copies[1] && !S.inPlace) {
      w.arrow = hidden(g(labs, { class: 'fk-label' }));   // (a card that lies on its words takes the arrow with them)
      if (S.arrowLeft) {
        const gap = S.top + S.block - 14 - (G.compact ? w.blocks[0].foot : w.blocks[0].foot - 17), ay = S.top + S.block - 14 - gap / 2 - 9, ax = W.x + 26;
        F.arrow(w.arrow, [[ax, ay - 2], [ax, ay + 24]], { color: INK.lead, w: 1.2 });
        F.text(w.arrow, ax + 14, ay + 15, 'the cell tries its other copy', 'fk-gloss', { fill: INK.type2 });
      } else {
        const ay = S.top + S.block - (S.beside ? 8 : 26);
        const ax = W.x + W.w - 30;
        F.arrow(w.arrow, [[ax, ay - 30], [ax, ay + 2]], { color: INK.lead, w: 1.2 });
        F.lines(w.arrow, ax - 12, ay - 20, ['the cell tries', 'its other copy'], 'fk-gloss', { anchor: 'end', fill: INK.type2 });
      }
    }
    w.note = hidden(G.compact
      ? F.lines(labs, W.x + 20, W.y + W.h - 48, ['Simplified: in frame is needed, but not always', 'enough. Every segment here has a length', 'divisible by three; real D segments vary.'], 'fk-note', { lh: 16, fill: INK.type3 })
      : F.lines(labs, W.x + 20, W.y + W.h - 33, ['Simplified: in frame is needed but not always enough (a junction can also make a stop signal).', 'Every segment drawn here has a length divisible by three; real D segments vary.'], 'fk-note', { lh: 17, fill: INK.type3 }));
    // source: the joined region on the map (copy 1, then copy 2)
    const box = (S0) => e.map.box(S0, S0.P[2], KEYS.filter((k) => !S0.dj.has(k) && !S0.vd.has(k) && famOf(k) !== 'C' && famOf(k) !== 'brk' && (famOf(k) !== 'V' || numOf(k) >= S0.c.v - 3) && (famOf(k) !== 'J' || numOf(k) <= S0.c.j + 1)));
    const from = (S0) => F.sourceRing(w.conn, { ...box(S0), to: W, side: 'top' }).grp;
    w.src1 = from(e.map.s1);
    w.src2 = e.map.s2 ? hidden(from(e.map.s2)) : null;
  }

  // ---------------------------------------------------------------- W6: one receptor, magnified from the cell's surface
  function drawW6(e) {
    const b = e.b, S = G.w6;
    const [x, y, ww, hh] = S.box;
    const W = { x, y, w: ww, h: hh };
    const w = { grp: hidden(g(e.art)) };
    e.w6 = w;
    if (!b.ok) return;
    const [px, py, pa] = e.cell.pins[0], { c: up, r: ring } = receptorRing(G.cell.pins), src = polar(px, py, up, pa);
    // ringed, with a line to each upper corner of the window, over open ground
    w.conn = hidden(g(e.back));
    F.sourceRing(w.conn, { x: src[0], y: src[1], r: ring });
    S.from.forEach((a, i) => { const q = polar(...src, ring, a); el('line', { x1: fx(q[0]), y1: fx(q[1]), x2: fx(x + i * ww), y2: fx(y), stroke: F.INK2, 'stroke-width': 0.75 }, w.conn); });
    w.mg = F.magnifier(w.grp, W);
    const I = w.mg.inner, labs = w.labs = g(w.grp, { class: 'vdj-labels' });
    // the cell's edge, gently curved, level where the receptor stands
    const s = S.s, th = F.SYN.th * s, cx = x + ww / 2 + (G.compact ? 0 : G.narrow ? 6 : 10), yb = y + hh;
    const band = F.cellBand(I, { entity: 'bCell', y: yb - (G.compact ? 12 : G.narrow ? 28 : 44) - th, dir: -1, s, x0: x, x1: x + ww, over: 14, far: yb, wave: { amp: 0.42 * s, length: 34 * s, phase: 0.4, still: [cx] }, level: 'bands' });
    const foot = band.foot(cx), my = foot.y + th / 2;
    const whole = g(I, { class: 'vdj-receptor' }), rg = g(whole), keys = g(whole);
    const { at } = F.bcr(rg, { ...foot, s, k: 0.9, labels: false });
    // the binding ends, over the arms' outer domains: a hollow cut to this clone's key, its floor pale
    const sites = [at.tip1, at.tip2].map((t, i) => { const ang = Math.atan2(t[1] - at.hinge[1], t[0] - at.hinge[0]) / F.D2R, q = polar(...t, 0.35 * s, ang); return pocket(keys, { x: q[0], y: q[1], r: S.key, shape: b.mark.shape, ang, turn: i }); });
    // nothing of the arm shows past their mouths
    const cid = F.uid(I, 'hollow'), clip = el('clipPath', { id: cid }, I);
    el('path', { d: `M${fx(x)},${fx(y)}h${fx(ww)}v${fx(hh)}h${fx(-ww)}Z${sites.map((q) => q.open).join('')}`, 'clip-rule': 'evenodd' }, clip);
    rg.setAttribute('clip-path', `url(#${cid})`);
    // its card's ring holds all of it: through the tips' outer corners and the feet of its helices
    const tipXY = [-90, 90].map((d) => polar(...sites[1].lips, sites[1].half, sites[1].ang + d)).reduce((a, q) => (Math.hypot(q[0] - cx, q[1] - my) > Math.hypot(a[0] - cx, a[1] - my) ? q : a));
    const dx = tipXY[0] - cx, bx = 2 * s, yf = my + th / 2 + 0.5 * s, yc = (dx * dx + tipXY[1] ** 2 - bx * bx - yf * yf) / (2 * (tipXY[1] - yf)), ring6 = [cx, yc, Math.hypot(bx, yf - yc) + 1];
    names.add(whole, nm('receptor', ROLE.ab.text, { kind: 'site', at: () => ring6, ...slim('receptor', ['A membrane-anchored antibody: two heavy chains,', 'two light, and a little sugar (green).']) }));
    names.add(keys, nm('key', ROLE.gold.text));
    const L = G.narrow ? { l: x + 12, r: x + ww - 12 } : { l: x + 18, r: x + ww - 18 };
    const top = y + (G.compact ? 20 : 30), low = my - (G.compact ? 62 : G.narrow ? 64 : 82);
    // the site's line goes in through the mouth and ends on the wall behind; the light chain's comes from below the tip, clear of it
    F.label(labs, { x: L.l, y: top, name: 'Binding site', gloss: G.compact ? [] : G.narrow ? ['the junctions', 'sit here'] : ['an empty socket;', 'the junctions sit here'], fill: ROLE.gold.text, to: sites[0].floor, from: polar(...sites[0].floor, S.site[0], sites[0].ang + S.site[1]) });
    F.label(labs, { x: L.r, y: at.fab2[1] + S.light, name: 'Light chain', anchor: 'end', fill: ROLE.ab.text, to: [at.fab2[0] + 2.45 * s, at.fab2[1] + 0.4 * s] });
    F.label(labs, { x: L.r, y: low + S.heavy, name: 'Heavy chain', anchor: 'end', fill: ROLE.ab.text, to: [at.fc[0] + 1.6 * s, at.fc[1] + 0.3 * s] });
    F.label(labs, { x: L.l, y: low, name: 'Igα / Igβ', gloss: G.compact ? [] : ['pass the', 'signal in'], fill: bt.text, to: [at.iga[0] - 0.9 * s, at.iga[1] - 0.6 * s] });
  }

  // ---------------------------------------------------------------- step 6: the two new genes
  /** a gene on its DNA: parts { fam, w } share the width w from x, the axis at y → { grp, centres } */
  function geneHelix(p, { x, y, w, parts, amp }) {
    const grp = g(p), k = w / parts.reduce((s, q) => s + q.w, 0), hp = amp * 1.6, centres = [];
    seg(grp, { x: x - hp / 2, y, w: hp, amp }); seg(grp, { x: x + w + hp / 2, y, w: hp, amp });
    let u = x;
    for (const q of parts) {
      const ww = q.w * k; centres.push(u + ww / 2);
      if (q.fam === 'brk') gapMark(g(grp, { transform: T(u + ww / 2, y) }), { w: ww, amp });
      else if (ww) seg(grp, { x: u + ww / 2, y, w: ww, n: q.fam === 'N' ? 1 : Math.max(1, Math.round(ww / (amp * 1.55))), amp, fam: q.fam, emph: 'subject', gap: 0 });
      u += ww;
    }
    return { grp, centres };
  }
  function drawGenes(e) {
    const b = e.b;
    e.genes = { grp: hidden(g(e.top)) };
    if (!b.ok) return;
    const c = b.final, grp = e.genes.grp, amp = G.genes.amp;
    // side by side in the strand's window (desktop) or on the plate (tablet); one over the other on a phone
    const M = G.map, Q = G.genes, row = Q.inMap || Q.beside, X = Q.inMap ? M.x + 42 : Q.x, Y = Q.inMap ? M.y + 72 : Q.y, Wd = Q.inMap ? (M.w - 150) / 2 : Q.w;
    const N = (add) => ({ fam: 'N', w: add.length * 3 });
    const heavy = [{ fam: 'V', w: 120 }, N(c.vd.add), { fam: 'D', w: 34 }, N(c.dj.add), { fam: 'J', w: 46 }, { fam: 'brk', w: 24 }, { fam: 'C', w: 90 }];
    const light = [{ fam: 'V', w: 120 }, N(b.light.add), { fam: 'J', w: 46 }, { fam: 'brk', w: 24 }, { fam: 'C', w: 90 }];
    const rowAt = (i) => (row ? [X + i * (Wd + (Q.gap || 66)), Y] : [X, Y + i * Q.dy]);
    const [hx, hy] = rowAt(0), [lx, ly] = rowAt(1), up = Q.capUp || 30;
    F.caps(grp, hx, hy - up, 'Heavy-chain gene', { fill: INK.type2 });
    e.genes.helices = g(grp);
    const H = geneHelix(e.genes.helices, { x: hx, y: hy, w: Wd, parts: heavy, amp });
    for (const [i, s, f] of [[0, `V${c.v}`, 'V'], [2, `D${c.d}`, 'D'], [4, `J${c.j}`, 'J'], [6, 'C', 'C']]) F.text(grp, H.centres[i], hy + 32, s, 'fk-name', { anchor: 'middle', fill: segText(f) });
    names.add(H.grp, nm('heavyGene', INK.type, { kind: 'gene' }));
    F.caps(grp, lx, ly - up, G.compact ? 'Light-chain gene' : 'Light-chain gene: one V, one J', { fill: INK.type2 });
    // two lines under it: how many it is picked from, and the note; in the window (desktop) there is room for the note alone
    if (!Q.inMap) F.text(grp, lx, ly + 53, '≈325 choices', 'fk-gloss', { fill: INK.type2 });
    else F.text(grp, lx + Wd, ly - up, '≈325 choices', 'fk-gloss', { anchor: 'end', fill: INK.type2 });
    const Lg = geneHelix(e.genes.helices, { x: lx, y: ly, w: Wd, parts: light, amp });
    for (const [i, s, f] of [[0, 'V', 'V'], [2, 'J', 'J'], [4, 'C', 'C']]) F.text(grp, Lg.centres[i], ly + 32, s, 'fk-name', { anchor: 'middle', fill: segText(f) });
    names.add(Lg.grp, nm('lightGene', INK.type, { kind: 'gene' }));
    F.note(grp, lx, ly + (Q.inMap ? 52 : 70), 'Simplified: here the light chain always works.');
  }

  // ---------------------------------------------------------------- step 6: its descendants, one clone
  /** the finished cell divides (gen 0), into two daughters, then four; each carries copies of the same receptor */
  function drawLineage(e) {
    const b = e.b, Q = G.lin;
    e.lin = { grp: hidden(g(e.top, { class: 'vdj-lineage' })) };
    if (!b.ok) return;
    const grp = e.lin.grp, links = g(grp), gens = [0, 1, 2].map(() => g(grp));   // (each generation answers for the family: a ring round the whole tree would cut through its cells)
    const { x0, yc, dx, r, pin } = Q, shape = b.mark.shape;
    // a branch leaves its level early, and so runs in under the daughter's receptors
    const curve = (xa, ya, xb, yb) => el('path', { d: `M${fx(xa)},${fx(ya)}C${fx(F.lerp(xa, xb, 0.42))},${fx(ya)} ${fx(F.lerp(xa, xb, 0.16))},${fx(yb)} ${fx(xb)},${fx(yb)}`, fill: 'none', stroke: INK.lead, 'stroke-width': 1 }, links);
    const wear = (cell, degs, under) => { for (const d of degs) { const [x, y, ang] = cell.edge(d); receptor(under, { x, y, ang, ...pin, shape }); } };
    // the cell dividing: pinched in two, a nucleus in each half, its receptors shared out
    const u0 = g(gens[0]), div = F.bCell(gens[0], { x: x0, y: yc, r: r * 1.6, state: 'dividing', ang: 90, emph: 'subject' });
    wear(div, Q.split, u0);
    const x1 = x0 + dx, x2 = x0 + 2 * dx;
    const gen2 = Q.gen2.map((v) => yc + v), gen1 = [0, 2].map((i) => (gen2[i] + gen2[i + 1]) / 2);
    const STAND = Q.stand;
    let v = 0;
    const daughter = (art, x, y) => {
      const u = g(art), cell = F.bCell(art, { x, y, r, bcr: false, emph: 'subject', seed: 3 + v * 2 });
      wear(cell, STAND[v % STAND.length], u); v++;
    };
    div.at.halves.forEach((h, i) => curve(h.x + h.r + 1, h.y, x1 - r - 3, gen1[i]));
    gen1.forEach((y, i) => { daughter(gens[1], x1, y); for (const y2 of gen2.slice(i * 2, i * 2 + 2)) curve(x1 + r + 2, y, x2 - r - 3, y2); });
    gen2.forEach((y) => daughter(gens[2], x2, y));
    for (const n of gens) names.add(n, nm('lineage', bt.text, { kind: 'lineage', ...slim('lineage', ['Each daughter', 'inherits both', 'rearranged genes,', 'so the whole', 'family, a clone,', 'carries one', 'receptor.']) }));
    F.label(g(grp, { class: 'vdj-labels' }), { x: Q.lab[0], y: Q.lab[1], name: 'Its descendants', gloss: G.compact ? ['same genes,', 'same receptor'] : ['each inherits both new genes:', 'the same receptor'], fill: bt.text });
  }

  // ---------------------------------------------------------------- step 1: one gene takes one of each
  /** below the strip, one segment of each family in a window of its own, joined to its lens in the strand (the segments this cell will pick); on a narrow stage, where a line would cross the rows of the strand, the lens is boxed alone */
  function drawRecipe(e) {
    const grp = g(e.over);
    e.recipe = grp;
    const R0 = G.recipe, { amp, hp } = R0, S1 = e.map.s1, c = S1.c, yTop = G.map.y + G.map.hs[0], mid = R0.labX != null ? G.map.x + G.map.w / 2 : R0.x + R0.w / 2, hh = amp + (G.narrow ? 12 : 15);
    const wide = !G.narrow, list = R0.labX != null;   // a phone: one window under another, each named at its left
    const title = ['One heavy-chain gene', 'takes one of each'];
    (G.compact ? title : [title.join(' ')]).forEach((str, i) => F.caps(grp, mid, yTop + R0.capY + i * 17, str, { fill: INK.type2, anchor: 'middle' }));
    let u = R0.x;
    [['V', ['1 of ≈40'], c.v], ['D', ['1 of 23'], c.d], ['J', ['1 of 6'], c.j], ['C', list ? ['the constant', 'part'] : ['the constant part'], '']].forEach(([fam, gl, num], i) => {
      // on a wide stage in one row, each window as long as its segment; else two by two, or in a column
      const lens = R0.n[fam] * hp, ww = list ? R0.w : wide ? lens + 2 * R0.tail * hp : (R0.w - R0.gut) / 2;
      const x = list ? R0.x + ww / 2 : wide ? u + ww / 2 : mid + (i % 2 ? 0.5 : -0.5) * (ww + R0.gut), cy = yTop + R0.cy + (list ? i : wide ? 0 : Math.floor(i / 2)) * (R0.row || 0);
      u += ww + (R0.gap || 0);
      const W = { x: x - ww / 2, y: cy - hh, w: ww, h: 2 * hh };
      F.sourceRing(grp, { ...e.map.box(S1, S1.P[0], [`${fam}${num}`], wide ? 5 : 1), ...(wide ? { to: W, side: 'top' } : {}) });
      const I = F.magnifier(grp, W).inner, more = Math.ceil((ww - lens) / 2 / hp);
      for (const s of [-1, 1]) seg(I, { x: x + (s * (lens + more * hp)) / 2, y: cy, w: more * hp, n: more, amp });   // the strand runs on past the window
      names.add(seg(I, { x, y: cy, w: lens, n: R0.n[fam], amp, fam, emph: 'subject', gap: 0 }), nm(fam, segText(fam), { kind: fam }));
      if (list) { F.label(grp, { x: R0.labX, y: cy - 4 - 8 * (gl.length - 1), name: fam, gloss: gl, fill: segText(fam) }); return; }
      F.text(grp, x, cy + hh + 21, fam, 'fk-name', { anchor: 'middle', fill: segText(fam) });
      F.text(grp, x, cy + hh + 38, gl[0], 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
    });
    const ly = yTop + R0.sumY;
    if (!G.compact) F.text(grp, mid, ly, [['69 segments on offer; ', 'fk-gloss', INK.type2], ['one receptor’s heavy chain uses three of them', 'fk-name', INK.type]], 'fk-gloss', { anchor: 'middle' });
    else F.lines(grp, mid, ly, [[['69 segments on offer;', 'fk-gloss', INK.type2]], [['its heavy chain uses three', 'fk-name', INK.type]]], 'fk-gloss', { lh: 18, anchor: 'middle' });
  }

  // ---------------------------------------------------------------- the readouts (the end of every build)
  function drawReadouts(e) {
    const Rd = G.read, b = e.b;
    const grp = hidden(g(e.top));
    e.read = { grp };
    const t = tallies(builds);
    const x = Rd.x, x1 = Rd.x + Rd.w;
    let y = b.ok && Rd.yOk != null ? Rd.yOk : Rd.y;
    const stat = (label, n, yy) => {
      const tx = el('text', { class: 'fk-name', style: { fill: INK.type } }, grp);
      el('tspan', { x: fx(x), y: fx(yy), class: 'fk-name', style: { fill: INK.type2 }, text: `${label}: ` }, tx);
      el('tspan', { x: fx(x1), y: fx(yy), class: 'fk-head fk-num', 'text-anchor': 'end', style: { fill: INK.type }, text: String(n) }, tx);
      return tx;
    };
    if (Rd.stats === 'rows') {
      stat('Cells built', t.built, y);
      stat('Different receptors', t.diff, y + 24);
      stat('Failed', t.failed, y + 48);
      y += 76;
    } else {
      const line = (parts, yy) => F.text(grp, x, yy, parts.flatMap(([l, n], i) => [[`${i ? '   ·   ' : ''}${l}: `, 'fk-gloss', INK.type2], [String(n), 'fk-name fk-num', INK.type]]), 'fk-gloss');
      if (Rd.stats === 'line') { line([['Cells built', t.built], ['Different receptors', t.diff], ['Failed', t.failed]], y); y += 25; }
      else { line([['Cells built', t.built], ['Failed', t.failed]], y); line([['Different receptors', t.diff]], y + 21); y += 46; }
    }
    F.text(grp, x, y, [['Heavy-chain choices: ', 'fk-gloss', INK.type2], ['≈40 × 23 × 6 = 5,520', 'fk-name', INK.type]], 'fk-gloss');
    // the link to the next figure
    const tg = target();
    const a = el('a', { href: tg?.id ? `#${tg.id}` : '#', class: 'vdj-link' }, grp);
    const lx = Rd.stats === 'line' ? x1 - 160 : x, ly = y + (Rd.stats === 'line' ? 0 : 23);
    el('rect', { x: fx(lx - 6), y: fx(ly - 25), width: 172, height: 40, fill: 'transparent', 'data-fk-ground': '' }, a);
    F.text(a, lx, ly, 'How big is the library? ↓', 'fk-gloss', { fill: INK.type, attrs: { 'text-decoration': 'underline' } });
    ctx.on(a, 'click', (ev) => {
      const t2 = target();
      if (!t2) return;
      ev.preventDefault();
      t2.scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', block: 'start' });
    });
    y = ly + (Rd.stats === 'line' ? 31 : 30);
    F.caps(grp, x, y, G.compact ? 'One mark per cell' : 'One mark per cell built', { fill: INK.type2 });
    // the key, where the mark is explained once: a receptor's sign drawn large, and a cell that died
    const K = Rd.key, ky = y + 9, flat = Rd.stats === 'line', kx = x + K + 12, dx = flat ? x1 - 98 : x + (G.compact ? 208 : 256);
    names.add(libMark(grp, { cx: x + K / 2, cy: ky + K / 2, c: K, b: b.ok ? b : { ok: true, mark: { shape: 'finger', bars: [1, 3, 0, 2, 1] } } }), nm('sign', bt.text));
    F.text(grp, kx, ky + 13, 'one receptor', 'fk-name', { fill: bt.text });
    if (flat) F.text(grp, kx, ky + 30, 'head: from its V segment; bars: from its junction letters', 'fk-gloss', { fill: INK.type2 });
    else F.lines(grp, kx, ky + 28, ['head: from its V segment', 'bars: from its junction letters'], 'fk-gloss', { lh: 15, fill: INK.type2 });
    const dy = ky + (flat ? K / 2 : 9);
    names.add(libMark(grp, { cx: dx, cy: dy, c: 22, b: { ok: false }, v: 1, ringed: true }), nm('dead', INK.type2));
    F.text(grp, dx + 16, dy + 4.5, 'the cell died', 'fk-gloss', { fill: INK.type2 });
    // the tray (newest last), a place for every mark; capped, with the count left out
    const cap = Rd.cols * Rd.rows;
    const list = builds.length > cap ? builds.slice(builds.length - (cap - 1)) : builds;
    const more = builds.length - list.length;
    const pitch = Rd.c + Rd.gap, gx = x + Rd.c / 2, gy = ky + K + 10 + Rd.c / 2, at = (i) => [gx + (i % Rd.cols) * pitch, gy + Math.floor(i / Rd.cols) * pitch];
    el('path', { d: Array.from({ length: cap - list.length }, (_, i) => F.circleD(...at(list.length + i), Rd.c * 0.085)).join(''), fill: mix(INK.frame, INK.type3, 0.25), 'data-fk-ground': '' }, grp);
    e.read.tiles = g(grp);
    // a mark's card lies on the tray: right under the mark's ring, over it, or beside it, so that the key stays in sight
    const tray = { x0: x - 4, x1: gx + (Rd.cols - 1) * pitch + Rd.c / 2 + 4, y0: gy - Rd.c / 2 - 2, y1: LAYOUTS[G.name].h - 8 };
    const onTray = (cw, ch, q) => {
      const nx = clamp((q.x0 + q.x1 - cw) / 2, tray.x0, tray.x1 - cw);
      if (q.y1 + 3 + ch <= tray.y1) return [nx, q.y1 + 3, true];
      if (q.y0 - 3 - ch >= tray.y0) return [nx, q.y0 - 3 - ch, true];
      return [q.x1 + 3 + cw <= tray.x1 ? q.x1 + 3 : q.x0 - 3 - cw, clamp(q.y0, tray.y0, tray.y1 - ch), true];
    };
    list.forEach((bb, i) => {
      const [cx, cy] = at(i), tile = libMark(e.read.tiles, { cx, cy, c: Rd.c, b: bb, v: bb.n, ringed: bb === b });
      tile.setAttribute('class', 'vdj-mark');
      const nmStr = bb.ok ? `Cell ${bb.n + 1}: V${bb.final.v} · D${bb.final.d} · J${bb.final.j}` : `Cell ${bb.n + 1} died`;
      names.add(tile, { kind: 'mark', name: nmStr, gloss: bb.ok ? (bb.copies.length > 1 ? 'Its first copy broke frame; the other worked.' : 'Its first copy worked.') : 'Both copies of its heavy-chain gene broke frame.', fill: bb.ok ? bt.text : INK.type2, seat: onTray });
      if (bb === b) el('circle', { cx: fx(cx), cy: fx(cy), r: fx(Rd.c / 2 + Math.min(2.6, Rd.gap * 0.6)), fill: 'none', stroke: INK.type, 'stroke-width': 1.5 }, grp);
    });
    if (more > 0) F.text(grp, x1, y, G.compact ? `+${more} earlier` : `+${more} earlier not shown`, 'fk-gloss', { anchor: 'end', fill: INK.type2 });
  }

  const boxOf = ([x, y, w, h]) => ({ x, y, w, h });

  // ================================================================ states
  /** the state before step 1: of what step 1 draws, then of what each later step brings */
  const resets = [
    () => {
      const e = E;
      // the cell: young
      F.setAlpha(e.cell.young, 1); F.setAlpha([e.cell.done, e.cell.dead], 0);
      F.setAlpha(e.cell.labYoung, 1);
      // the map: closed, copy 1 intact
      F.setAlpha([e.map.grp, e.map.conn], 0); F.setAlpha(e.map.nuc, 1);
      for (const n of e.map.frame) n.setAttribute('height', G.map.hs[0]);
      resetStrand(e.map.s1, 0);
      F.setAlpha(e.map.s1.grp, 1);
      for (const k of KEYS) if (e.map.s1.items[k]) F.setAlpha(e.map.s1.items[k], 0);
      F.setAlpha(e.map.caps, 0);
      F.setAlpha(e.map.title[0], 1); F.setAlpha(e.map.title.slice(1), 0);
      F.setAlpha([e.map.seamDJ, e.map.seamVD, e.recipe], 0);
    },
    () => { F.setAlpha([E.map.nameDJ, E.map.capsV].filter(Boolean), 0); resetCut(E.w2); },
    () => resetW3(E.w3),
    () => { F.setAlpha(E.map.nameVDJ, 0); resetCut(E.w4); },
    () => {
      const e = E;
      F.setAlpha([e.cell.labDone, e.cell.labDead], 0);
      if (e.map.s2) {
        resetStrand(e.map.s2, G.map.one ? 2 : 1); F.setAlpha(e.map.s2.grp, 0);
        F.setAlpha([e.map.nameVDJ2, e.map.seamVD2], 0); F.setAlpha(e.map.seamDJ2, 1);
      }
      resetW5(e.w5);
    },
    () => { const e = E; F.setAlpha([e.w6.grp, e.w6.conn, e.genes.grp, e.lin.grp, e.read.grp], 0); },
  ];
  function resetStrand(S, stage) {
    const P = S.P[stage];
    for (const [k, it] of Object.entries(S.items)) { it.setAttribute('transform', T(P[k][0], P[k][1])); F.setAlpha(it, stage === 2 ? !S.out.has(k) : k !== 'b0'); }
    for (const d of Object.values(S.deep)) F.setAlpha(d, 0);
  }
  function resetCut(w) {
    F.setAlpha(w.grp, 0);
    F.setAlpha(w.after, 0);
    for (const [k, it] of Object.entries(w.items)) it.setAttribute('transform', T(...w.A0[k]));
    F.setAlpha([...w.cuts, w.mend, w.seam, w.capAfter, w.labRag, w.labRing, w.labJoin, w.arrow, w.conn].filter(Boolean), 0);
    if (w.vd) F.setAlpha(w.vd, 0);
  }
  function resetW3(w) {
    F.setAlpha(w.grp, 0);
    for (const f of w.fall) { f.it.setAttribute('transform', f.from); F.setAlpha(f.full, 1); F.setAlpha(f.pale, 0); }
    F.setAlpha([w.rowB, w.added, w.labB, w.tally, w.note], 0);
    if (w.labTrim) F.setAlpha(w.labTrim, 0);
  }
  function resetW5(w) {
    F.setAlpha(w.grp, 0);
    for (const blk of w.blocks) {
      F.setAlpha([blk.grp, blk.labs, blk.jf, blk.guide, blk.labGuide, blk.sum, blk.verdict], 0);
      for (const q of blk.clips) q.rect.setAttribute('width', 0);
    }
    if (w.arrow) F.setAlpha(w.arrow, 0);
    if (w.summary) F.setAlpha(w.summary, 0);
    F.setAlpha(w.note, 0);
    F.setAlpha(w.src1, 1);
    if (w.src2) F.setAlpha(w.src2, 0);
  }

  // ---- tweens shared by the cut steps
  /** the strand's window closes up to its height at stage b (its rows have gone); the window w under it comes up with it */
  function closeUp(tl, w, b, at) {
    const dy = G.map.hs[b - 1] - G.map.hs[b];
    if (!dy) return;
    tl.to(E.map.frame, { attr: { height: G.map.hs[b] }, duration: 0.9, ease: MOVE }, at);
    tl.fromTo(w.grp, { y: dy }, { y: 0, duration: 0.9, ease: MOVE }, at);
  }
  /** the map strand S to its position after cut b: the cut items fade, the rest slide */
  function mapCut(tl, S, b, gone, at) {
    if (b === 1) for (const k of S.tucked) if (S.items[k]) F.fade(tl, S.items[k], 0, at + 0.35, 0.5);
    if (b === 2) { for (const k of S.out) if (S.items[k]) F.fade(tl, S.items[k], 0, at + 0.35, 0.5); if (S.items.b0) F.fade(tl, S.items.b0, 1, at + 0.75, 0.4); }
    for (const k of gone) if (S.items[k]) F.fade(tl, S.items[k], 0, at, 0.4);
    const P = S.P[b];
    for (const [k, it] of Object.entries(S.items)) if (P[k]) tl.to(it, { attr: { transform: T(P[k][0], P[k][1]) }, duration: 0.9, ease: MOVE }, at + 0.35);
  }
  /** a loop window's animation: the enzyme cuts; the loop closes into a circle and lifts off; the ends meet and are joined */
  function cutAnim(tl, w, at) {
    F.fade(tl, w.grp, 1, at, 0.4);
    w.cuts.forEach((c, i) => F.fade(tl, c, 1, at + 0.5 + i * 0.15, 0.3));
    F.fade(tl, w.labRag, 1, at + 0.6);
    F.fade(tl, [w.after, w.capAfter, w.arrow].filter(Boolean), 1, at + 0.9, 0.4);
    const t1 = at + 1.5;
    for (const k of w.exc) tl.to(w.items[k], { attr: { transform: T(...w.A1[k]) }, duration: 1.1, ease: MOVE }, t1);
    for (const k of w.keep) tl.to(w.items[k], { attr: { transform: T(...w.A1[k]) }, duration: 0.9, ease: MOVE }, t1 + 0.3);
    F.fade(tl, w.mend, 1, t1 + 0.9, 0.35);
    F.fade(tl, w.seam, 1, t1 + 1.15, 0.3);
    F.fade(tl, [w.labRing, w.labJoin], 1, t1 + 1.3);
    return t1 + 1.8;
  }

  // ---- steps
  function enter1(tl) {
    const e = E;
    F.fade(tl, [e.map.grp, e.map.conn], 1, 0.05, 0.45);
    const S = e.map.s1;
    KEYS.forEach((k, i) => F.fade(tl, S.items[k], 1, 0.25 + (i / KEYS.length) * 0.9, 0.25));
    F.fade(tl, e.map.caps, 1, 1.15);
    F.fade(tl, e.recipe, 1, 1.3, 0.5);
  }
  function enter2(tl) {
    const e = E, S = e.map.s1;
    F.fade(tl, [e.map.caps, e.recipe], 0, 0, 0.3);
    F.fade(tl, [S.deep.D, S.deep.J], 1, 0.2, 0.4);
    cutAnim(tl, e.w2, 0.1);
    mapCut(tl, S, 1, cutDJ(S.c), 1.4);
    F.fade(tl, e.map.title[0], 0, 1.4, 0.3);
    F.fade(tl, e.map.title[2], 1, 1.8, 0.4);
    closeUp(tl, e.w2, 1, 1.75);
    F.fade(tl, e.map.seamDJ, 1, 2.6, 0.3);
    F.fade(tl, [e.map.nameDJ, e.map.capsV, e.w2.conn].filter(Boolean), 1, 2.6);
  }
  function enter3(tl) {
    const e = E, w = e.w3;
    F.fade(tl, e.w2.grp, 0, 0, 0.35);
    F.fade(tl, w.grp, 1, 0.25, 0.45);
    const t1 = 0.9;
    w.fall.forEach((f, i) => {
      tl.to(f.it, { attr: { transform: f.to }, duration: 0.8, ease: 'power2.in' }, t1 + i * 0.12);
      F.fade(tl, f.full, 0, t1 + 0.3 + i * 0.12, 0.4);
      F.fade(tl, f.pale, 1, t1 + 0.3 + i * 0.12, 0.4);
    });
    if (w.labTrim) F.fade(tl, w.labTrim, 1, t1 + 1.0);
    F.fade(tl, [w.rowB, w.labB], 1, t1 + 1.1, 0.5);
    F.fade(tl, w.added, 1, t1 + 1.5);
    F.fade(tl, w.tally, 1, t1 + 1.8);
    F.fade(tl, w.note, 1, t1 + 2.0);
  }
  function enter4(tl) {
    const e = E, S = e.map.s1;
    F.fade(tl, e.w3.grp, 0, 0, 0.35);
    F.fade(tl, S.deep.V, 1, 0.2, 0.4);
    F.fade(tl, [e.map.nameDJ, e.map.capsV].filter(Boolean), 0, 0.3, 0.3);
    cutAnim(tl, e.w4, 0.15);
    mapCut(tl, S, 2, cutVD(S.c), 1.45);
    closeUp(tl, e.w4, 2, 1.8);
    F.fade(tl, e.map.seamVD, 1, 2.6, 0.3);
    F.fade(tl, [e.map.nameVDJ, e.w4.conn], 1, 2.65);
    F.fade(tl, e.w4.vd, 1, 3.0);
  }
  function frameAnim(tl, blk, at) {
    F.fade(tl, [blk.grp, blk.labs], 1, at, 0.4);
    const all = blk.clips.reduce((n, q) => n + q.full, 0); let t = at + 0.45;
    for (const q of blk.clips) { const d = q.full / all; tl.to(q.rect, { attr: { width: q.full }, duration: d, ease: 'none' }, t); t += d; }
    F.fade(tl, blk.jf, 1, at + 1.35, 0.35);
    F.fade(tl, [blk.guide, blk.labGuide], 1, at + 1.75);
    F.fade(tl, blk.sum, 1, at + 2.0);
    F.fade(tl, blk.verdict, 1, at + 2.2);
    return at + 2.6;
  }
  function enter5(tl) {
    const e = E, b = e.b, w = e.w5;
    F.fade(tl, e.w4.grp, 0, 0, 0.35);
    F.fade(tl, w.grp, 1, 0.25, 0.45);
    let t = frameAnim(tl, w.blocks[0], 0.6);
    if (b.copies[1]) {
      if (w.arrow) F.fade(tl, w.arrow, 1, t, 0.4);
      if (w.summary) { F.fade(tl, [w.blocks[0].grp, w.blocks[0].labs, w.blocks[0].verdict], 0, t + 0.1, 0.4); F.fade(tl, w.summary, 1, t + 0.5, 0.4); }
      // the map moves to the other copy: its D–J join already made, its V join new
      const S1 = e.map.s1, S2 = e.map.s2;
      F.fade(tl, [S1.grp, e.map.nameVDJ, e.map.seamVD, e.map.seamDJ, e.map.title[2], w.src1], 0, t + 0.2, 0.4);
      F.fade(tl, [S2.grp, e.map.title[1]], 1, t + 0.5, 0.4);
      F.fade(tl, [S2.deep.V, S2.deep.D, S2.deep.J], 1, t + 0.7, 0.4);
      mapCut(tl, S2, 2, cutVD(S2.c), t + 0.8);
      F.fade(tl, [e.map.seamVD2, e.map.nameVDJ2, w.src2], 1, t + 2.0, 0.4);
      t = frameAnim(tl, w.blocks[1], t + 1.0);
    }
    F.fade(tl, w.note, 1, t - 0.4);
    if (!b.ok) {
      F.fade(tl, [e.cell.young, e.map.nuc], 0, t + 0.2, 0.6);
      F.fade(tl, e.cell.dead, 1, t + 0.3, 0.7);
      F.fade(tl, e.cell.labYoung, 0, t + 0.2, 0.3);
      F.fade(tl, e.cell.labDead, 1, t + 0.5);
      F.fade(tl, e.read.grp, 1, t + 1.0, 0.5);
    }
  }
  function enter6(tl) {
    const e = E, b = e.b;
    if (!b.ok) return;
    F.fade(tl, e.w5.grp, 0, 0, 0.35);
    // the cell: its receptor, many copies
    F.fade(tl, e.cell.young, 0, 0.2, 0.6);
    F.fade(tl, e.cell.done, 1, 0.25, 0.6);
    F.fade(tl, e.cell.labYoung, 0, 0.2, 0.3);
    F.fade(tl, e.cell.labDone, 1, 0.5);
    // the map shows the two new genes (desktop), or gives way to the receptor (narrow)
    const S = b.copies[1] ? e.map.s2 : e.map.s1;
    if (G.genes.inMap) {
      F.fade(tl, [S.grp, ...e.map.title, e.map.nameVDJ, e.map.nameVDJ2, e.map.seamVD, e.map.seamDJ, e.map.seamVD2, e.map.seamDJ2].filter(Boolean), 0, 0.3, 0.4);
      F.fade(tl, e.map.conn, 1, 0.3);
      F.fade(tl, e.genes.grp, 1, 0.7, 0.5);
    } else {
      F.fade(tl, [e.map.grp, e.map.conn], 0, 0.3, 0.4);
      F.fade(tl, e.genes.grp, 1, 1.2, 0.5);
    }
    F.fade(tl, [e.w6.grp, e.w6.conn], 1, 0.9, 0.5);
    F.fade(tl, e.lin.grp, 1, 1.65, 0.45);
    F.fade(tl, e.read.grp, 1, 1.8, 0.5);
  }

  // ================================================================ stage, stepper, controls
  const late = lateSteps(ctx, { steps: [enter1, enter2, enter3, enter4, enter5, enter6], reset: resets, names });
  injectCSS();
  const st = await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'Figure 3.1: a young B cell cuts and rejoins its own DNA to build a receptor gene' },
    draw,
    onLayout: () => { names.hide(); stepper?.rebuild(); names.sync(); },
  });
  // a card that the keyboard opened stays when a mouse resting on the plate moves
  ctx.on(st.root, 'pointerout', (ev) => { if (names.current?.node.matches(':focus-visible')) ev.stopPropagation(); }, { capture: true });
  ctx.tag('Not to scale');
  ctx.tag('Illustrative');

  let fast = null;        // the fast replay of a new build (sweep)
  let fastGo = false;     // true while landOn() moves the stepper itself, so onChange keeps the sweep
  const words =(i) => (ctx.steps?.[i]?.text || '').split(/\s+/).filter(Boolean).length;
  await F.breathe();
  stepper = ctx.ui.stepper({
    steps: late.steps,
    reset: late.reset,
    dwell: (i) => (current.n === 0 ? undefined : i === 0 ? 0.2 : 0.35) ?? Math.min(7.5, Math.max(2.6, 1.2 + words(i) / 4.2)),
    onChange(i, { initial }) {
      if (fast && !fastGo) { fast.kill(); fast = null; }
      if (i === 5 && !unlocked) unlock();
      names.hide();
      names.syncAfter(stepper);
      if (!initial && (i === 5 || (i === 4 && !current.ok))) announceBuild();
      if (i === 4 && !current.ok && stepper?.playing) stepper.pause();
    },
  });

  late.start(stepper);

  const actions = ctx.ui.group({ className: 'vdj-actions' });
  ctx.controls.prepend(actions);
  const bBuild = ctx.ui.button({ label: 'Build a B cell', variant: 'primary', icon: 'play', parent: actions, onClick: () => runCurrent() });
  const bAnother = ctx.ui.button({ label: 'Build another', variant: 'primary', icon: 'plus', parent: actions, onClick: () => newBuild() });
  const bSame = ctx.ui.button({ label: 'Same segments, new junctions', parent: actions, onClick: () => newBuild({ same: true }) });
  const bHundred = ctx.ui.button({ label: 'Build 100', parent: actions, onClick: () => build100() });
  const bReset = ctx.ui.button({ label: 'Reset', icon: 'reset', variant: 'ghost', small: true, parent: actions, onClick: () => resetAll() });
  bReset.el.classList.add('vdj-reset');
  for (const bb of [bAnother, bSame, bHundred, bReset]) bb.el.hidden = true;

  function unlock() {
    unlocked = true;
    bBuild.el.hidden = true;
    for (const bb of [bAnother, bSame, bReset]) bb.el.hidden = false;
    bHundred.el.hidden = builds.length < 3;
  }
  function announceBuild() {
    const t = tallies(builds);
    ctx.announce(`${current.ok ? 'A B cell with a new receptor.' : 'Both copies failed; the cell died.'} Cells built: ${t.built}. Different receptors: ${t.diff}. Failed: ${t.failed}.`);
  }
  function runCurrent() {
    if (RM()) { stepper.go(endIndex(), { instant: true }); names.sync(); return; }
    if (stepper.index >= endIndex()) stepper.replay(); else stepper.play();
  }
  /** a new build: redraw for it, land on its end state, then sweep its timeline from the fresh ribbon (≈3 s) */
  function landOn(b) {
    current = b;
    names.hide();
    st.redraw();
    stepper.rebuild();
    fastGo = true;
    stepper.go(endIndex(), { instant: true });
    fastGo = false;
  }
  function sweep() {
    if (fast) { fast.kill(); fast = null; }
    if (RM()) { names.sync(); announceBuild(); return; }
    const tl = stepper.timeline;
    const end = tl.labels[`s${endIndex()}`] ?? tl.duration();
    fast = gsap.fromTo(tl, { time: 0 }, {
      time: end, duration: Math.min(3.6, Math.max(2.4, end * 0.3)), ease: 'power1.inOut', overwrite: true,
      onComplete: () => { fast = null; names.sync(); announceBuild(); },
    });
  }
  function newBuild({ same = false } = {}) {
    if (fast) { fast.kill(); fast = null; }
    stepper.pause();
    const last = builds[builds.length - 1];
    const prevOk = [...builds].reverse().find((x) => x.ok) || last;
    const b = makeBuild(builds.length, R, same ? (last.ok ? last : prevOk) : null);
    builds.push(b);
    if (builds.length >= 3) bHundred.el.hidden = false;
    landOn(b);
    sweep();
  }
  function build100() {
    if (fast) { fast.kill(); fast = null; }
    stepper.pause();
    const before = builds.length;
    for (let i = 0; i < 100; i++) builds.push(makeBuild(builds.length, R));
    landOn(builds[builds.length - 1]);
    names.sync();
    // the new marks pop in, in build order (not part of the step timeline)
    const tiles = [...E.read.tiles.children];
    const fresh = tiles.slice(Math.max(0, tiles.length - (builds.length - before)), tiles.length - 1);
    if (!RM() && fresh.length) gsap.fromTo(fresh, { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: Math.min(0.02, 1.8 / fresh.length), ease: 'power1.out' });
    const t = tallies(builds);
    ctx.announce(`Built 100 more cells. Cells built: ${t.built}. Different receptors: ${t.diff}. Failed: ${t.failed}.`);
  }
  function resetAll() {
    if (fast) { fast.kill(); fast = null; }
    stepper.pause();
    unlocked = false;
    resetModel();
    bBuild.el.hidden = false;
    for (const bb of [bAnother, bSame, bHundred, bReset]) bb.el.hidden = true;
    names.hide();
    st.redraw();
    stepper.rebuild();
    stepper.go(0, { instant: true });
    names.sync();
  }

  if (/[?&]vdj-debug/.test(location.search)) fig.__vdj = { get builds() { return builds; }, get E() { return E; }, makeBuild, tallies, GUIDED };

  return {
    destroy() { fast?.kill(); names.hide(); },
  };

  function injectCSS() {
    if (document.getElementById(`${ID}-css`)) return;
    const s = document.createElement('style');
    s.id = `${ID}-css`;
    s.textContent = `
[data-figure="${ID}"] .vdj-actions { display: flex; flex-wrap: wrap; gap: var(--s-2); width: 100%; align-items: center; }
[data-figure="${ID}"] .vdj-actions [hidden] { display: none !important; }
[data-figure="${ID}"] .vdj-actions .vdj-reset { margin-left: auto; }
@container fig (max-width: 599.98px) {
  [data-figure="${ID}"] .vdj-actions .btn:not(.vdj-reset) { flex: 1 1 100%; justify-content: center; }
  [data-figure="${ID}"] .vdj-actions .vdj-reset { margin-left: 0; }
}
[data-figure="${ID}"] .vdj-labels { pointer-events: none; }
[data-figure="${ID}"] .vdj-link { cursor: pointer; }
[data-figure="${ID}"] .vdj-link:hover text { fill: var(--fk-type) !important; }
[data-figure="${ID}"] .vdj-link:focus { outline: none; }
[data-figure="${ID}"] .vdj-link:focus-visible { outline: 2px solid var(--stage-focus, #1d1c1a); outline-offset: 3px; }
`;
    document.head.append(s);
  }
}
