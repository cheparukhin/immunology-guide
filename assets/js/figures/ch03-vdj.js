// ch03-vdj · Figure 3.1 "Shuffle the deck", on the Focus kit (assets/js/focus/).
// FIGURE-AUDIT §2 H (owns mechanism and waste; ch03-numbers owns magnitudes), §4 A–F, rules 1, 2, 9,
// 10, 13, 17–19, 21, 22; §7.9 (≈325 light-chain choices).
//
// One young B cell (top left, persistent context) and, magnified from its nucleus, the inherited
// heavy-chain DNA as a deck: all 69 segments as tiles on one ribbon, V, D, J and C each with its own
// tile shape and tone (mauve, olive, indigo, sand; added letters gold, the colour of the receptor's
// binding loops and clone key). Each step zooms one level further in, in a window joined to the
// part of the strand it magnifies:
//   1  the whole locus (the deck).
//   2  D and J, magnified: the DNA before; RAG cuts at both ends of a stretch; the same DNA after, its
//      stretch lifted out as a closed circle ("cut out and lost") and D touching J at a repair seam.
//   3  the D–J seam, letter by letter: trimmed letters fall out of the cut ends; gold letters with
//      nothing above them fill the gap (copied from no template); the junction's tally.
//   4  V, magnified: the same cut brings in one V; the V–D junction's letters and tally.
//   5  the joined gene read in threes against J's own frame: copy 1's triplets miss by one letter (✕);
//      the other parent's copy (its D–J join made already, only its V join new) lines up (✓). The
//      sums show that frame depends on both junctions together. Two failures: the cell dies.
//   6  the cell gains its receptor (many copies, one key on every tip), magnified from one pin; the
//      two new genes (heavy, and light from one V and one J); its library mark explained once.
// Free play (main's controls and readout strings): Build another (a fresh random cell, replayed
// fast), Same segments, new junctions, Build 100 (after three builds), Reset. The end state of every
// build (step 6, or step 5 for a cell that died) shows the tallies ("Cells built: N", "Different
// receptors: N", "Failed: N", whole sequences compared, never forced), the choices line, the link
// to ch03-numbers and the library: one tile per cell, an identity sign (the clone key's head from
// V, five bars from the junction letters: rule 13 extended past six identities) or two crosses.
// The randomness is seeded (named states are stable); Reset restores the load state.
// Captions are the draft's (content/drafts/03-adaptive.md). Hover, tap or keyboard names every
// part (F.namer). Nothing moves on its own; reduced motion lands on end states.
//
// Drawn locally in the kit's grammar (kit requests): segment tiles and tones (segTone, palcheck
// passed), the DNA ribbon, break marks, the RAG cut mark, the repair seam, the excised DNA circle,
// letter rows (nucleotides over strand bars), triplet and frame brackets, gene blocks, and the
// identity sign's bars (its head is F.cloneKey).
import * as F from '../focus/index.js';

const ID = 'ch03-vdj';
const { INK, ROLE, el, g, mix, fx } = F;
const MOVE = F.EASE.move;

// ------------------------------------------------------------------ layouts (1 unit = 1 px)
const LAYOUTS = { desktop: { w: 1152, h: 680 }, tablet: { w: 600, h: 1080 }, compact: { w: 328, h: 1024 } };

// ================================================================== the model
const NV = 40, ND = 23, NJ = 6, BASES = 'ACGT';
// germline letters drawn at a segment's joined end: V's last 12, D's 9, J's first 12. 12 + 9 is a
// multiple of 3, so a join that trims and adds nothing reads J in its own frame
const VLEN = 12, DLEN = 9, JLEN = 12;
const SHAPES = ['circle', 'square', 'diamond', 'triangle', 'star', 'pentagon'];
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

// segment tones: each family walks its palette anchor's ramp to a fixed lightness, so V, D and J read
// apart in hue at equal value (tools/out/batch5/ch03-vdj/palcheck2.mjs: C2 and C3 pass for every
// pair, with gold and the B cell)
const SEG_ANCHOR = { V: 'm2', D: 'mdsc', J: 'mastGranule', C: 'healthy' };
const SEG_L = { deep: 0.56, mid: 0.74, faint: 0.87 }, C_L = { deep: 0.72, mid: 0.85, faint: 0.91 };
const segCache = new Map();
function atL(a, b, L) {
  let lo = 0, hi = 1;
  for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (F.oklab(mix(a, b, m))[0] > L) lo = m; else hi = m; }
  return mix(a, b, (lo + hi) / 2);
}
function segTone(fam, emph = 'mid') {
  const key = `${fam}|${emph}`;
  if (segCache.has(key)) return segCache.get(key);
  let t;
  if (fam === 'N') {
    const G0 = ROLE.gold;
    t = emph === 'deep' ? { ...G0 } : { lit: mix(G0.lit, INK.paper, emph === 'mid' ? 0.35 : 0.6), sh: mix(G0.sh, INK.paper, emph === 'mid' ? 0.35 : 0.6), line: mix(G0.line, INK.paper, emph === 'mid' ? 0.2 : 0.45), text: G0.text };
  } else {
    const R = F.ramp(SEG_ANCHOR[fam]);
    const L = (fam === 'C' ? C_L : SEG_L)[emph];
    const chain = [R.wash, R.body, R.mid, R.rim];
    let lit = L > F.oklab(chain[0])[0] ? chain[0] : chain[3];
    for (let i = 0; i < 3; i++) if (F.oklab(chain[i])[0] >= L && F.oklab(chain[i + 1])[0] <= L) { lit = atL(chain[i], chain[i + 1], L); break; }
    const line = emph === 'deep' ? R.rim : mix(lit, R.rim, emph === 'mid' ? 0.55 : 0.3);
    t = { lit, sh: mix(lit, R.rim, 0.22), line, text: F.textOn(mix(R.mid, R.rim, 0.55)) };
  }
  segCache.set(key, t);
  return t;
}
const segText = (fam) => (fam === 'N' ? ROLE.gold.text : segTone(fam, 'deep').text);
const RIB = { fill: mix(ROLE.self.lit, INK.paper, 0.25), line: mix(INK.type3, INK.paper, 0.3) };
const RAG = { lit: INK.type2, sh: INK.type, line: INK.type };
const TRIP = mix(INK.type2, INK.type3, 0.35);   // the gene's triplet brackets
const bt = F.tone('bCell');
const T = (x, y, a = 0, s = 1) => `translate(${fx(x)} ${fx(y)}) rotate(${fx(a)}) scale(${fx(s)})`;

/** a cheap faceted rounded rect (no clip path): the shade, the lit face toward the light, the contour */
function tileRect(p, cx, cy, w, h, r, t, lw = 1) {
  const e = F.facet(Math.min(w, h)), ex = e * 0.55, ey = e * 0.835;
  const x = cx - w / 2, y = cy - h / 2, rr = Math.min(r, w / 2, h / 2);
  el('rect', { x: fx(x), y: fx(y), width: fx(w), height: fx(h), rx: fx(rr), fill: t.sh }, p);
  el('rect', { x: fx(x), y: fx(y), width: fx(Math.max(0.5, w - ex)), height: fx(Math.max(0.5, h - ey)), rx: fx(rr), fill: t.lit }, p);
  el('rect', { x: fx(x), y: fx(y), width: fx(w), height: fx(h), rx: fx(rr), fill: 'none', stroke: t.line, 'stroke-width': lw }, p);
}
/** a tile's size for family fam at pitch p and strand height H */
function tileSize(fam, p, H) {
  if (fam === 'V') { const w = p * 0.68; return [w, H, Math.min(2.4, w * 0.3)]; }
  if (fam === 'D') return [p * 0.64, H * 0.62, Math.min(1.8, p * 0.12)];
  if (fam === 'J') { const w = p * 0.72; return [w, H * 0.8, w / 2]; }
  return [p * 0.86, H, Math.min(6, H * 0.2)];
}
/**
 * One item of the deck at (0, 0), its ribbon running along x: a segment tile on its stretch of
 * ribbon, or a break mark ("//": a long stretch of DNA not drawn). ends: extend the ribbon left/right.
 */
function drawItem(p, key, { pitch, H, th, emph = 'mid', ends = [0, 0], paper = INK.paper }) {
  const fam = famOf(key), w = pitch[fam];
  const grp = g(p);
  const x0 = -w / 2 - ends[0], x1 = w / 2 + ends[1];
  if (fam === 'brk') {
    const gap = Math.min(10, w * 0.34);
    for (const [a, b] of [[x0, -gap / 2], [gap / 2, x1]]) {
      el('rect', { x: fx(a), y: fx(-th / 2), width: fx(b - a), height: fx(th), fill: RIB.fill }, grp);
      for (const dy of [-th / 2, th / 2]) el('line', { x1: fx(a), y1: fx(dy), x2: fx(b), y2: fx(dy), stroke: RIB.line, 'stroke-width': 1.1 }, grp);
    }
    for (const dx of [-2.6, 2.6]) el('line', { x1: fx(dx - 3.2), y1: fx(th / 2 + 4), x2: fx(dx + 3.2), y2: fx(-th / 2 - 4), stroke: INK.type3, 'stroke-width': 1.3, 'stroke-linecap': 'round' }, grp);
    return grp;
  }
  el('rect', { x: fx(x0), y: fx(-th / 2), width: fx(x1 - x0), height: fx(th), fill: RIB.fill }, grp);
  for (const dy of [-th / 2, th / 2]) el('line', { x1: fx(x0), y1: fx(dy), x2: fx(x1), y2: fx(dy), stroke: RIB.line, 'stroke-width': 1.1 }, grp);
  const [tw, tH, tr] = tileSize(fam, w, H);
  tileRect(grp, 0, 0, tw, tH, tr, segTone(fam, emph), emph === 'deep' ? 1.3 : 1);
  return grp;
}
/**
 * Lay keys out along rows [{ y, x0, x1 }]: a new row when the next item overflows, or before a key in
 * `breaks`. Pitches shrink (one factor for all) until everything fits. → { pos: { key: [x, y] }, k, pitch }
 */
function flow(keys, { rows, pitch, breaks = [] }) {
  const bset = new Set(breaks);
  const run = (k) => {
    const pos = {};
    let r = 0, x = rows[0].x0, fits = true;
    for (const key of keys) {
      const w = pitch[famOf(key)] * k;
      if ((bset.has(key) && x > rows[r].x0 + 0.5) || x + w > rows[r].x1 + 0.5) {
        if (r < rows.length - 1) { r++; x = rows[r].x0; } else if (x + w > rows[r].x1 + 0.5) fits = false;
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
/** the RAG cut: a dark wedge above and below the ribbon, pointing at the cut, and the cut line */
function cutMark(p, x, y, { th, s = 1 }) {
  const grp = g(p);
  for (const sg of [-1, 1]) {
    const y0 = y + sg * (th / 2 + 3 * s);
    F.solid(grp, F.polyD([[x, y0], [x - 6 * s, y0 + sg * 11 * s], [x + 6 * s, y0 + sg * 11 * s]], true), RAG, { size: 10 * s });
  }
  el('line', { x1: fx(x), y1: fx(y - th / 2 - 2), x2: fx(x), y2: fx(y + th / 2 + 2), stroke: INK.type, 'stroke-width': 1.8 }, grp);
  return grp;
}
/** the repair seam: two stitches across the ribbon where DNA-repair enzymes joined the cut ends */
function seamMark(p, x, y, { th, h = 0 }) {
  const grp = g(p);
  const hh = Math.max(th / 2 + 5, h / 2 + 3);
  for (const dx of [-2.2, 2.2]) el('line', { x1: fx(x + dx), y1: fx(y - hh), x2: fx(x + dx), y2: fx(y + hh), stroke: INK.type, 'stroke-width': 1.4, 'stroke-linecap': 'round' }, grp);
  return grp;
}
/** the excised stretch's ring: the ribbon closed into a circle (its tiles move onto it) */
function ringMark(p, cx, cy, r, th) {
  const grp = g(p);
  el('circle', { cx: fx(cx), cy: fx(cy), r: fx(r), fill: 'none', stroke: RIB.fill, 'stroke-width': th }, grp);
  for (const dr of [-th / 2, th / 2]) el('circle', { cx: fx(cx), cy: fx(cy), r: fx(r + dr), fill: 'none', stroke: RIB.line, 'stroke-width': 1.1 }, grp);
  return grp;
}
/** a bracket over (up = -1) or under (+1) x0..x1 at y */
const bracketD = (x0, x1, y, dir, d = 5) => `M${fx(x0)},${fx(y + dir * d)}V${fx(y)}H${fx(x1)}V${fx(y + dir * d)}`;
/** the identity sign: the clone key's head (F.cloneKey, gold) over five bars set by the junction letters */
function idSign(p, { cx, cy, mark, s = 10 }) {
  const grp = g(p);
  F.cloneKey(grp, { x: cx, y: cy - s * 0.42, r: s * 0.42, shape: mark.shape });
  const n = mark.bars.length, bw = s * 0.22, gp = s * 0.13, w = n * bw + (n - 1) * gp, x0 = cx - w / 2, yb = cy + s * 0.92;
  mark.bars.forEach((hv, i) => {
    const bh = s * 0.16 * (hv + 1.4);
    el('rect', { x: fx(x0 + i * (bw + gp)), y: fx(yb - bh), width: fx(bw), height: fx(bh), rx: 0.5, fill: ROLE.gold.line }, grp);
  });
  return grp;
}
/** a library tile: the sign on pale ochre for a cell with a receptor; two crosses on paper for one that died */
function libTile(p, { cx, cy, c, b }) {
  const grp = g(p);
  if (b.ok) {
    el('rect', { x: fx(cx - c / 2), y: fx(cy - c / 2), width: c, height: c, rx: 3, fill: mix(bt.lit, INK.paper, 0.5), stroke: mix(bt.line, INK.paper, 0.45), 'stroke-width': 1 }, grp);
    idSign(grp, { cx, cy: cy - c * 0.06, mark: b.mark, s: c * 0.42 });
  } else {
    el('rect', { x: fx(cx - c / 2), y: fx(cy - c / 2), width: c, height: c, rx: 3, fill: INK.paper, stroke: mix(INK.type3, INK.paper, 0.45), 'stroke-width': 1 }, grp);
    for (const dx of [-c * 0.2, c * 0.2]) F.verdictMark(grp, { x: cx + dx, y: cy, kind: 'no', s: c * 0.3, w: 1.4 });
  }
  return grp;
}

// ================================================================== geometry per layout
function geom(name) {
  if (name === 'desktop') {
    return {
      name, narrow: false,
      cell: { x: 104, y: 144, r: 46, lab: { x: 24, y: 44 }, pinDeg: 96 },
      map: { x: 228, y: 72, w: 900, h: 140, title: [250, 98], rows: [{ y: 152, x0: 262, x1: 1100 }], breaks: [], capDy: 36, nameDy: 42,
        pitch: { V: 9.5, D: 8.5, J: 12, C: 44, brk: 24 }, H: 26, th: 7, conn: 'left' },
      low: { x: 24, y: 232, w: 1104, h: 424 },
      zoom: { pitch: { V: 15, D: 26, J: 36, C: 60, brk: 38 }, H: 40, th: 10 },
      w2: { before: 318, after: 566, ring: [0.5, 442, 74] },
      w4: { before: 318, after: 566, ring: [0.3, 442, 84], fixed: true, vd: { x: 770, y: 430, letters: true } },
      w3: { P: 40, cls: 'fk-read', rowA: 352, rowB: 548, x0: 230, labX: 48, tally: [928, 470] },
      w5: { w: 724, P: 27, cls: 'fk-head', block: 166, top: 290, ly: 50, sumDy: 58, verdictAt: 392, vShow: 3 },
      w6: { box: [24, 232, 400, 424], s: 11.5 },
      key: { x: 448, y: 404 },
      read: { x: 768, y: 232, w: 360, cols: 14, c: 23, gap: 3, rows: 8, stats: 'rows' },
      genes: { inMap: true },
      lin: { x0: 470, yc: 596, dx: 80, pitch: 32, r: 11, c: 20, lab: [448, 504], gloss: ['each inherits both new genes: the same key and mark'] },
    };
  }
  if (name === 'tablet') {
    return {
      name, narrow: true,
      cell: { x: 58, y: 62, r: 36, lab: { x: 108, y: 34 }, pinDeg: 30 },
      map: { x: 16, y: 120, w: 568, h: 196, title: [36, 146], rows: [{ y: 190, x0: 40, x1: 560 }, { y: 262, x0: 40, x1: 560 }], breaks: ['b1'], capDy: 34, nameDy: 38,
        pitch: { V: 13, D: 11, J: 16, C: 44, brk: 22 }, H: 26, th: 7, conn: 'top' },
      low: { x: 16, y: 334, w: 568, h: 560 },
      zoom: { pitch: { V: 12, D: 18, J: 26, C: 50, brk: 26 }, H: 34, th: 9 },
      w2: { before: 456, after: 744, ring: [0.5, 600, 70], rowsW: [40, 560] },
      w4: { before: 456, after: 800, ring: [0.27, 620, 76], rowsW: [40, 560], ringSide: 'right', vd: { x: 300, y: 700, letters: true } },
      w3: { P: 36, cls: 'fk-read', rowA: 484, rowB: 720, labX: 32, tally: [36, 860], stacked: true },
      w5: { w: 568, h: 420, P: 26, cls: 'fk-head', block: 186, top: 384, ly: 50, sumDy: 58, verdictAt: 380, vShow: 2, arrowLeft: true },
      w6: { box: [16, 120, 568, 196], s: 7.6 },
      key: { x: 36, y: 352 },
      read: { x: 16, y: 766, yOk: 780, w: 568, cols: 22, c: 22, gap: 2, rows: 5, stats: 'line', tight: true },
      genes: { inMap: false, y: 474 },
      lin: { x0: 330, yc: 706, dx: 80, pitch: 30, r: 11, c: 20, lab: [36, 690], gloss: ['each inherits both new genes:', 'the same key, the same mark'] },
    };
  }
  return {
    name, narrow: true, compact: true,
    cell: { x: 32, y: 54, r: 24, lab: { x: 76, y: 34 }, pinDeg: 40 },
    map: { x: 8, y: 104, w: 312, h: 240, title: [20, 128], rows: [{ y: 166, x0: 18, x1: 310 }, { y: 214, x0: 18, x1: 310 }, { y: 262, x0: 18, x1: 310 }, { y: 310, x0: 18, x1: 310 }], breaks: ['V21', 'b1'], capDy: 28, nameDy: 34,
      pitch: { V: 14.5, D: 12, J: 18, C: 40, brk: 20 }, H: 22, th: 6, conn: 'top' },
    low: { x: 8, y: 360, w: 312, h: 560 },
    zoom: { pitch: { V: 14, D: 16, J: 22, C: 44, brk: 20 }, H: 30, th: 8 },
    w2: { before: 476, beforeRows: 2, rowGap: 36, after: 806, ring: [0.28, 664, 64], rowsW: [14, 300], ringSide: 'right' },
    w4: { before: 476, beforeRows: 3, rowGap: 36, after: 842, ring: [0.28, 708, 64], rowsW: [14, 300], ringSide: 'right', vd: { x: 184, y: 796, letters: false } },
    w3: { P: 24, cls: 'fk-head', rowA: 478, rowB: 660, x0: 22, labX: 20, tally: [20, 800], stacked: true },
    w5: { w: 312, h: 300, P: 22, cls: 'fk-head', block: 0, top: 432, ly: 50, sumDy: 58, dj: true, inPlace: true },
    w6: { box: [8, 104, 312, 176], s: 5 },
    key: { x: 20, y: 292 },
    read: { x: 8, y: 672, yOk: 666, w: 312, cols: 13, c: 20, gap: 2, rows: 8, stats: 'two', tight: true },
    genes: { inMap: false, y: 404, dy: 84 },
    lin: { x0: 26, yc: 610, dx: 64, pitch: 26, r: 9, c: 18, lab: [202, 598], gloss: ['same genes,', 'same key and mark'] },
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
  receptor: ['B-cell receptor', 'An antibody anchored in the cell’s membrane: two heavy and two light chains.'],
  heavy: ['Heavy chain', 'Its variable end comes from the V, D and J this cell joined.'],
  light: ['Light chain', 'From the light-chain gene’s V and J.'],
  site: ['Binding site', 'Where the variable ends of a heavy and a light chain meet. The junctions’ letters code its centre (CDR3).'],
  igab: ['Igα and Igβ', 'Partner proteins that pass the receptor’s signal into the cell.'],
  key: ['Clone key', 'The receptor’s identity: one shape on every receptor of this cell.'],
  sign: ['Library mark', 'One per cell built: the key’s head from its V segment, the bars from its junction letters.'],
  dead: ['A cell that died', 'Both copies broke frame: one cross per copy.'],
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
    onChange: (rec) => { for (const n of E?.root.querySelectorAll('.vdj-labels') || []) n.classList.toggle('is-off', !!rec); },
  });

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

  // ================================================================ drawing
  function draw(root, L) {
    G = geom(L.name);
    E = { root, L, G, b: current };
    E.back = g(root);
    E.art = g(root);
    E.labs = g(root, { class: 'vdj-labels' });
    E.top = g(root);
    drawCell(E);
    drawMap(E);
    drawW2(E);
    drawW3(E);
    drawW4(E);
    drawW5(E);
    drawW6(E);
    drawKey(E);
    drawGenes(E);
    drawLineage(E);
    drawReadouts(E);
    drawRecipe(E);
  }

  // ---------------------------------------------------------------- the cell
  function drawCell(e) {
    const C = G.cell, b = e.b;
    const w = g(e.art);
    e.cell = { grp: w };
    e.cell.young = g(w, { class: 'vdj-cell-young' });
    const young = F.bCell(e.cell.young, { x: C.x, y: C.y, r: C.r, bcr: false, emph: 'context' });
    names.add(e.cell.young, nm('cellYoung', bt.text, { kind: 'cell' }));
    // with its receptor: many copies of one receptor, the same key on every tip
    e.cell.done = hidden(g(w, { class: 'vdj-cell-done' }));
    const done = F.bCell(e.cell.done, { x: C.x, y: C.y, r: C.r, bcr: false, emph: 'subject' });
    const n = 12, size = Math.max(6, C.r * 0.24);
    e.cell.pins = [];
    const shape = b.ok ? b.mark.shape : 'circle';
    for (let i = 0; i < n; i++) {
      const deg = C.pinDeg + (i * 360) / n;
      const [px, py, a] = done.edge(deg);
      F.bcrPin(e.cell.done, { x: px, y: py, ang: a, size });
      const s6 = size / 6, th = (a - 90) * F.D2R;
      for (const sx of [-1, 1]) {
        const u = sx * 3.2 * s6 * 1.18, v = 7 * s6 + size * 0.26;
        F.cloneKey(e.cell.done, { x: px + u * Math.cos(th) - v * Math.sin(th), y: py + u * Math.sin(th) + v * Math.cos(th), r: Math.max(1.8, size * 0.24), shape, ang: a });
      }
      e.cell.pins.push([px, py, a]);
    }
    names.add(e.cell.done, nm('cellDone', bt.text, { kind: 'cell' }));
    // died: an apoptotic body and fragments where the cell was
    e.cell.dead = hidden(g(w));
    // fragments of unequal size, scattered, one condensed piece in some: never a pair side by side
    for (const [dx, dy, rr, ch, sd] of [[-0.3, 0.12, 0.4, 1, 3], [0.36, -0.34, 0.3, 1, 5], [0.42, 0.42, 0.2, 0, 7], [-0.22, -0.52, 0.15, 0, 9], [0.02, 0.62, 0.13, 1, 11]]) {
      F.apoptoticBody(e.cell.dead, { x: C.x + C.r * dx, y: C.y + C.r * dy, r: C.r * rr, entity: 'bCell', emph: 'context', chromatin: ch, seed: sd, lw: 1.3 });
    }
    names.add(e.cell.dead, nm('cellDead', INK.type2, { kind: 'cell' }));
    // the source ring on its nucleus (the map window is magnified from here)
    const nc = young.at.nucleus, nr = C.r * 0.64 + 3;
    e.cell.nuc = { x: nc[0], y: nc[1], r: nr };
    // labels: young, with receptor, dead
    const lab = (name, gloss, fill) => hidden(F.label(e.labs, { x: C.lab.x, y: C.lab.y, name, gloss, fill }).grp);
    e.cell.labYoung = lab('One young B cell', ['in the bone marrow'], bt.text);
    const same = b.same, short = G.compact;
    e.cell.labDone = lab('B cell with its receptor', [same ? (short ? 'same segments, new receptor' : 'same V, D and J: a new receptor') : 'many copies, all the same'], bt.text);
    e.cell.labDead = lab('The cell dies', [same ? (short ? 'same segments, both failed' : 'same V, D and J: both copies failed') : 'both copies failed'], INK.type);
    F.setAlpha(e.cell.labYoung, 1);
  }

  /** two connector lines from a source (a ring or a box) to a window's two corners (left or top edge) */
  function connect(p, src, W, side, { ring = true } = {}) {
    const grp = g(p);
    const corners = side === 'left' ? [[W.x, W.y], [W.x, W.y + W.h]] : [[W.x, W.y], [W.x + W.w, W.y]];
    if (src.r != null) {
      if (ring) el('circle', { cx: fx(src.x), cy: fx(src.y), r: fx(src.r), fill: 'none', stroke: INK.lead, 'stroke-width': 1.3 }, grp);
      for (const [x, y] of corners) {
        const a = Math.atan2(y - src.y, x - src.x);
        el('line', { x1: fx(src.x + Math.cos(a) * src.r), y1: fx(src.y + Math.sin(a) * src.r), x2: fx(x), y2: fx(y), stroke: INK.lead, 'stroke-width': 1, opacity: 0.8 }, grp);
      }
    } else {
      el('rect', { x: fx(src.x0), y: fx(src.y0), width: fx(src.x1 - src.x0), height: fx(src.y1 - src.y0), rx: 4, fill: 'none', stroke: INK.lead, 'stroke-width': 1.2 }, grp);
      const from = [[src.x0, src.y1], [src.x1, src.y1]];
      corners.forEach(([x, y], i) => el('line', { x1: fx(from[i][0]), y1: fx(from[i][1]), x2: fx(x), y2: fx(y), stroke: INK.lead, 'stroke-width': 1, opacity: 0.8 }, grp));
    }
    return grp;
  }

  // ---------------------------------------------------------------- the map: the locus, magnified from the nucleus
  function strand(p, c, M, { stage = 0, copy = 0 }) {
    // positions: P0 intact, P1 after the D–J cut, P2 after the V cut
    const all = KEYS;
    const dj = new Set(cutDJ(c)), vd = new Set(cutVD(c));
    const keys1 = all.filter((k) => !dj.has(k)), keys2 = keys1.filter((k) => !vd.has(k));
    const spec = { rows: M.rows, pitch: M.pitch, breaks: M.breaks };
    const P0 = flow(all, spec), P1 = flow(keys1, { ...spec, pitch: P0.pitch }), P2 = flow(keys2, { ...spec, pitch: P0.pitch });
    const S = { grp: g(p), items: {}, deep: {}, P: [P0.pos, P1.pos, P2.pos], dj, vd, c, pitch: P0.pitch };
    const start = S.P[stage];
    for (const k of all) {
      if (stage >= 1 && dj.has(k)) continue;
      if (stage >= 2 && vd.has(k)) continue;
      const fam = famOf(k);
      const ends = k === 'V1' ? [10, 0] : k === 'C' ? [0, 10] : [0, 0];
      const w = g(S.grp, { transform: T(start[k][0], start[k][1]) });
      drawItem(w, k, { pitch: P0.pitch, H: M.H, th: M.th, emph: 'mid', ends });
      if ((fam === 'V' && numOf(k) === c.v) || (fam === 'D' && numOf(k) === c.d) || (fam === 'J' && numOf(k) === c.j)) {
        S.deep[fam] = hidden(drawItem(w, k, { pitch: P0.pitch, H: M.H, th: M.th, emph: 'deep', ends }));
        // the repair seams ride on their right-hand segment: D–J on J, V–D on D
        if (fam === 'J') S.seamDJ = seamMark(w, -P0.pitch.J / 2, 0, { th: M.th, h: M.H });
        if (fam === 'D') S.seamVD = seamMark(w, -P0.pitch.D / 2, 0, { th: M.th, h: M.H });
      }
      S.items[k] = w;
    }
    // named groups (one card per family)
    for (const fam of ['V', 'D', 'J', 'C', 'brk']) {
      const grp = g(S.grp);
      for (const k of all) if (famOf(k) === fam && S.items[k]) grp.append(S.items[k]);
      names.add(grp, nm(fam, fam === 'brk' ? INK.type2 : segText(fam), { kind: fam }));
    }
    return S;
  }
  function drawMap(e) {
    const M = G.map, b = e.b;
    e.map = { grp: hidden(g(e.art)) };
    const W = { x: M.x, y: M.y, w: M.w, h: M.h };
    e.map.conn = connect(e.map.grp, e.cell.nuc, W, M.conn);
    e.map.win = F.magnifier(e.map.grp, W);
    const I = e.map.win.inner;
    const labs = g(e.map.grp, { class: 'vdj-labels' });
    e.map.labs = labs;
    e.map.title = [
      F.caps(labs, M.title[0], M.title[1], G.narrow ? 'Inherited DNA, one copy' : 'Inherited DNA · the copy from one parent', { fill: INK.type2 }),
      hidden(F.caps(labs, M.title[0], M.title[1], 'Copy from the other parent', { fill: INK.type2 })),
    ];
    // copy 1: the guided story; copy 2 (if the cell tries it) arrives with its D–J join made
    e.map.s1 = strand(I, b.copies[0], M, { stage: 0 });
    e.map.s2 = b.copies[1] ? strand(I, b.copies[1], M, { stage: 1 }) : null;
    if (e.map.s2) F.setAlpha(e.map.s2.grp, 0);
    // group captions (step 1)
    const P0 = e.map.s1.P[0];
    e.map.caps = g(labs);
    const span = (fam, lo, hi) => { const xs = KEYS.filter((k) => famOf(k) === fam && numOf(k) >= lo && numOf(k) <= hi).map((k) => P0[k]); return xs; };
    const capUnder = (pts, str) => {
      const rowY = Math.max(...pts.map((q) => q[1]));
      const onRow = pts.filter((q) => q[1] === rowY);
      const x = (Math.min(...onRow.map((q) => q[0])) + Math.max(...onRow.map((q) => q[0]))) / 2;
      F.caps(e.map.caps, x, rowY + M.capDy, str, { anchor: 'middle', fill: INK.type3 });
    };
    capUnder(span('V', 1, NV), G.compact ? '≈40 V' : '≈40 V segments');
    capUnder(span('D', 1, ND), '23 D');
    capUnder(span('J', 1, NJ), '6 J');
    capUnder([P0.C], 'C');
    // chosen names under the joined segments (step 2: D·J; step 4 on: V·D·J), with a leader to the seam
    const nameRow = (S, P, keys, at) => {
      const grp = hidden(g(labs));
      // the names sit under the joined segments' row (the last one, where the seams are)
      const y = Math.max(...keys.map((k) => P[k][1]));
      const pts = keys.map((k) => P[k]).filter((q) => q[1] === y);
      const x = (Math.min(...pts.map((q) => q[0])) + Math.max(...pts.map((q) => q[0]))) / 2;
      const parts = [];
      keys.forEach((k, i) => { if (i) parts.push([' · ', 'fk-gloss', INK.type3]); parts.push([k, 'fk-name', segText(famOf(k))]); });
      const half = keys.length * 22 + 6;
      const tx = Math.max(M.x + 12 + half, Math.min(M.x + M.w - 12 - half, x));
      F.text(grp, tx, y + M.nameDy, parts, 'fk-name', { anchor: 'middle' });
      F.leader(grp, [[tx, y + M.nameDy - 14], [x, y + M.H / 2 + 3]]);
      return grp;
    };
    const c1 = b.copies[0], S1 = e.map.s1;
    e.map.nameDJ = nameRow(S1, S1.P[1], [`D${c1.d}`, `J${c1.j}`]);
    e.map.nameVDJ = nameRow(S1, S1.P[2], [`V${c1.v}`, `D${c1.d}`, `J${c1.j}`]);
    if (e.map.s2) { const c2 = b.copies[1]; e.map.nameVDJ2 = nameRow(e.map.s2, e.map.s2.P[2], [`V${c2.v}`, `D${c2.d}`, `J${c2.j}`]); }
    // the seams in the map ride on their segments (strand())
    e.map.seamDJ = S1.seamDJ; e.map.seamVD = S1.seamVD;
    if (e.map.s2) { e.map.seamDJ2 = e.map.s2.seamDJ; e.map.seamVD2 = e.map.s2.seamVD; }
    // source frames and rings for the zoom windows (drawn with their windows)
    e.map.box = (S, P, keys, pad = 8) => {
      const pts = keys.map((k) => P[k]).filter(Boolean);
      const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
      return { x0: Math.min(...xs) - 8 - pad / 2, x1: Math.max(...xs) + 8 + pad / 2, y0: Math.min(...ys) - M.H / 2 - pad, y1: Math.max(...ys) + M.H / 2 + pad };
    };
  }

  // ---------------------------------------------------------------- zoomed rows (W2: D and J; W4: V)
  function zoomRows(I, keys, { rows, emph = 'mid', chosen = [] }) {
    const Z = G.zoom;
    const fl = flow(keys, { rows, pitch: Z.pitch, breaks: [] });
    const items = {};
    for (const k of keys) {
      const w = g(I, { transform: T(fl.pos[k][0], fl.pos[k][1]) });
      const first = k === keys[0], last = k === keys[keys.length - 1];
      drawItem(w, k, { pitch: fl.pitch, H: Z.H, th: Z.th, emph: chosen.includes(k) ? 'deep' : emph, ends: [first ? 14 : 0, last ? 14 : 0] });
      items[k] = w;
    }
    return { items, pos: fl.pos, pitch: fl.pitch };
  }
  /** a cut window: before (context) and after rows, RAG cut marks, the excised stretch lifting into a circle */
  function cutWindow(e, { keysBefore, cut, leftKey, rightKey, spec, W, labels }) {
    const Z = G.zoom, w = { grp: hidden(g(e.art)) };
    w.conn = g(w.grp);
    w.mg = F.magnifier(w.grp, W);
    const I = w.mg.inner, labs = g(w.grp, { class: 'vdj-labels' });
    w.labs = labs;
    const rowGap = Z.H + (spec.rowGap || 22);
    const rowsOf = (y, n) => Array.from({ length: n }, (_, i) => ({ y: y + i * rowGap, x0: spec.rowsW ? spec.rowsW[0] : W.x + 130, x1: spec.rowsW ? spec.rowsW[1] : W.x + W.w - 40 }));
    // before (context): the DNA as it was
    const nB = spec.beforeRows || 1;
    w.before = g(I);
    const B = zoomRows(w.before, keysBefore, { rows: rowsOf(spec.before, nB), emph: 'mid' });
    // the cut marks on the before row, at the two cut points
    const iL = keysBefore.indexOf(leftKey), iR = keysBefore.indexOf(rightKey);
    const cutX = (k, side) => B.pos[k][0] + side * B.pitch[famOf(k)] / 2;
    const cuts = [[cutX(leftKey, 1), B.pos[leftKey][1]], [cutX(keysBefore[iR - 1], 1), B.pos[keysBefore[iR - 1]][1]]];
    w.cuts = cuts.map(([x, y]) => hidden(cutMark(I, x, y, { th: Z.th, s: G.narrow ? 0.85 : 1 })));
    names.add(w.cuts[0], nm('rag', INK.type)); names.add(w.cuts[1], nm('rag', INK.type));
    // after: an intact copy of the same DNA, then the stretch between the cuts lifts out
    const keep = keysBefore.filter((k) => !cut.has(k));
    const exc = keysBefore.filter((k) => cut.has(k));
    const after = g(I);
    w.after = after;
    const A0 = flow(keysBefore, { rows: rowsOf(spec.after, nB), pitch: B.pitch, breaks: [] });
    const A1 = flow(keep, { rows: rowsOf(spec.after, 1), pitch: B.pitch, breaks: [] });
    w.items = {};
    for (const k of keysBefore) {
      const it = g(after, { transform: T(A0.pos[k][0], A0.pos[k][1]) });
      const first = k === keysBefore[0], last = k === keysBefore[keysBefore.length - 1];
      const deep = k === leftKey || k === rightKey;
      drawItem(it, k, { pitch: B.pitch, H: Z.H, th: Z.th, emph: deep ? 'deep' : 'mid', ends: [first ? 14 : 0, last ? 14 : 0] });
      w.items[k] = it;
    }
    w.A0 = A0.pos; w.A1 = A1.pos;
    // the circle: centred under the excised stretch (or at the layout's fraction), its tiles round it
    const [fxr, cy, rMax] = spec.ring;
    const excX = exc.map((k) => B.pos[k][0]);
    const midX = (Math.min(...excX) + Math.max(...excX)) / 2;
    const len = exc.reduce((s, k) => s + B.pitch[famOf(k)], 0);
    const r = Math.max(Z.th + 12, Math.min(rMax, len / (2 * Math.PI * 0.94)));
    const cxMin = W.x + rMax + 30, cxMax = W.x + W.w - rMax - 30;
    const cx0 = Math.max(cxMin, Math.min(cxMax, G.narrow || spec.fixed ? W.x + W.w * fxr : midX));
    const left = spec.ringSide ? spec.ringSide === 'left' : cx0 - r - 24 > W.x + 230;
    // its label sits beside it, measured: the circle gives way when the label would reach the window's
    // edge, and where it can't give way enough (a phone), the count drops the word "segments"
    const ringLabel = { name: 'Cut out and lost', gloss: labels.ring(exc), fill: INK.type };
    const widthOf = () => { const b = F.measureLabel(labs, { x: 0, y: 0, ...ringLabel }); return b.x1 - b.x0; };
    const fit = (lw) => (left ? Math.min(cxMax, Math.max(cx0, W.x + 16 + lw + 22 + r)) : Math.max(cxMin, Math.min(cx0, W.x + W.w - 16 - lw - 20 - r)));
    const fits = (c, lw) => (left ? c - r - 22 - lw >= W.x + 16 : c + r + 20 + lw <= W.x + W.w - 16);
    let lw = widthOf(), cx = fit(lw);
    if (!fits(cx, lw)) { ringLabel.gloss = labels.ring(exc, true); lw = widthOf(); cx = fit(lw); }
    const sc = Math.min(1, (2 * Math.PI * r * 0.94) / len);
    w.ring = hidden(ringMark(I, cx, cy, r, Z.th * sc));
    w.ring.setAttribute('class', 'vdj-ring');
    names.add(w.ring, nm('ring', INK.type));
    let acc = 0;
    w.ringPos = {};
    for (const k of exc) {
      const p = B.pitch[famOf(k)] * sc;
      const a = -90 + ((acc + p / 2) / (len * sc)) * 360;
      acc += p;
      const [x, y] = F.polar(cx, cy, r, a);
      w.ringPos[k] = [x, y, a + 90, sc];
    }
    w.exc = exc; w.keep = keep; w.circle = [cx, cy, r];
    // the seam on the after row, where the two cut ends meet
    const sx = A1.pos[rightKey][0] - B.pitch[famOf(rightKey)] / 2, sy = A1.pos[rightKey][1];
    w.seam = hidden(seamMark(I, sx, sy, { th: Z.th, h: Z.H }));
    names.add(w.seam, nm('seam', INK.type));
    w.seamAt = [sx, sy];
    // faint links: the stretch between the cut marks became the circle
    w.links = hidden(g(I));
    cuts.forEach(([x, y], i) => {
      const [ex, ey] = F.polar(cx, cy, r + Z.th, i ? -20 : -160);
      el('line', { x1: fx(x), y1: fx(y + Z.H / 2 + 4), x2: fx(ex), y2: fx(ey), stroke: INK.lead, 'stroke-width': 1, opacity: 0.6 }, w.links);
    });
    // labels
    // the window's title, and each row named at its left (on a phone, above it)
    F.caps(labs, W.x + 20, W.y + 30, labels.title, { fill: INK.type2 });
    const rowCap = (y, str) => (G.narrow ? F.caps(labs, W.x + 20, y - Z.H / 2 - 14, str, { fill: INK.type3 }) : F.caps(labs, W.x + 20, y + 4, str, { fill: INK.type3 }));
    w.capBefore = rowCap(spec.before, 'Before');
    w.capAfter = hidden(rowCap(spec.after, 'After'));
    const top = spec.before - Z.H / 2 - (G.narrow ? 12 : 8);
    const midCut = (cuts[0][0] + cuts[1][0]) / 2;
    const tops = cuts.map(([x, y]) => [x, y - Z.th / 2 - 15]);
    if (Math.abs(cuts[0][1] - cuts[1][1]) > 1) {
      // the cuts fall on two rows: the label above the first, a leader round to the second between the rows
      // (down the right margin, past the rows' ends, then along the gap over the second cut's row)
      const gapY = cuts[1][1] - rowGap / 2, xr = W.x + W.w - 7;
      w.labRag = hidden(F.label(labs, {
        x: W.x + W.w - 16, y: top - 20, name: 'RAG cuts', anchor: 'end', fill: INK.type, dot: false,
        to: tops, via: [[[tops[0][0] + 0.5, top - 22]], [[xr, top - 8], [xr, gapY], [tops[1][0], gapY]]],
      }).grp);
    } else {
      w.labRag = hidden(F.label(labs, {
        x: Math.max(W.x + 120, Math.min(W.x + W.w - 120, midCut)), y: top - 38 + (G.narrow ? 6 : 0), name: 'RAG cuts', gloss: G.compact ? [] : ['at both ends of the stretch'],
        anchor: 'middle', fill: INK.type, to: tops, dot: false,
      }).grp);
    }
    // the cut-out stretch, counted
    w.labRing = hidden(F.label(labs, { x: left ? cx - r - 22 : cx + r + 20, y: cy - 8, ...ringLabel, anchor: left ? 'end' : 'start' }).grp);
    // the join, under the after row: both segments named in their tones, a leader to the seam
    const jy = spec.after + Z.H / 2 + 34;
    const jx = Math.max(W.x + 110, Math.min(W.x + W.w - 110, sx));
    w.labJoin = hidden(g(labs));
    F.text(w.labJoin, jx, jy, [[leftKey, 'fk-name', segText(famOf(leftKey))], [' now touches ', 'fk-name', INK.type], [rightKey, 'fk-name', segText(famOf(rightKey))]], 'fk-name', { anchor: 'middle' });
    F.text(w.labJoin, jx, jy + 17, 'joined by DNA-repair enzymes', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
    F.leader(w.labJoin, [[jx + (sx - jx) * 0.3, jy - 15], [sx, sy + Z.H / 2 + 4]]);
    return w;
  }
  function excText(exc, short = false) {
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
    return G.compact ? [s, 'gone for good'] : [`${s},`, 'gone from the chromosome for good'];
  }
  function drawW2(e) {
    const c = e.b.copies[0], W = boxOf(G.low);
    const keys = ['b1', ...KEYS.filter((k) => famOf(k) === 'D'), 'b2', ...KEYS.filter((k) => famOf(k) === 'J'), 'b3'];
    const S1 = e.map.s1;
    e.w2 = cutWindow(e, {
      keysBefore: keys, cut: new Set(cutDJ(c)), leftKey: `D${c.d}`, rightKey: `J${c.j}`, spec: G.w2, W,
      labels: { title: G.compact ? 'D and J, magnified' : 'The D and J segments, magnified', ring: excText },
    });
    e.w2.src = connect(e.w2.conn, e.map.box(S1, S1.P[1], KEYS.filter((k) => famOf(k) === 'D' || famOf(k) === 'J')), W, 'top');
  }
  function drawW4(e) {
    const c = e.b.copies[0], W = boxOf(G.low);
    const dj = new Set(cutDJ(c));
    const keys = [...KEYS.filter((k) => famOf(k) === 'V'), 'b1', ...KEYS.filter((k) => (famOf(k) === 'D' || famOf(k) === 'J') && !dj.has(k)), 'b3'];
    const S1 = e.map.s1;
    e.w4 = cutWindow(e, {
      keysBefore: keys, cut: new Set(cutVD(c)), leftKey: `V${c.v}`, rightKey: `D${c.d}`, spec: G.w4, W,
      labels: { title: G.compact ? 'V, magnified' : 'The V segments, magnified', ring: excText },
    });
    e.w4.src = connect(e.w4.conn, e.map.box(S1, S1.P[2], KEYS.filter((k) => famOf(k) !== 'brk' && famOf(k) !== 'C' && !dj.has(k))), W, 'top');
    // the V–D junction's letters: trimmed and added, as at the D–J junction
    const V = G.w4.vd;
    e.w4.vd = hidden(g(e.w4.grp));
    const jl = junctionLetters(c, 'vd');
    const P = G.narrow ? 22 : 26;
    const x0 = V.x + (G.narrow ? 0 : 16);
    F.caps(e.w4.vd, V.x, V.y - (V.letters ? 36 : 34), G.compact ? 'The V–D junction' : `The V${c.v}–D${c.d} junction`, { fill: INK.type2 });
    const nA = c.vd.add.length;
    let ty = V.y - 8;
    if (V.letters) {
      const row = letterRow(e.w4.vd, jl.joined, { x: x0, y: V.y, P, cls: 'fk-head', barH: 6 });
      if (nA) {
        const bx0 = row.xs[jl.nL] - P / 2 + 2, bx1 = row.xs[jl.nL + nA - 1] + P / 2 - 2;
        el('path', { d: bracketD(bx0, bx1, V.y + 18, -1), fill: 'none', stroke: ROLE.gold.line, 'stroke-width': 1.6 }, e.w4.vd);
      }
      ty = V.y + 46;
    }
    F.text(e.w4.vd, V.x, ty, [[`−${c.vd.tl + c.vd.tr}`, 'fk-name', INK.type2], [' trimmed  ', 'fk-gloss', INK.type2], [`+${nA}`, 'fk-name', ROLE.gold.text], [' added', 'fk-gloss', INK.type2]], 'fk-gloss');
    F.text(e.w4.vd, V.x, ty + 20, [[sgn(net(c.vd)), 'fk-name', INK.type], [Math.abs(net(c.vd)) === 1 ? ' letter, net' : ' letters, net', 'fk-gloss', INK.type2]], 'fk-gloss');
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
  /** a row of nucleotides, each over its strand bar in its origin's tone; the added (N) letters in their own group. → { grp, n, xs } */
  function letterRow(p, letters, { x, y, P, cls, barH = 7, emph = 'deep' }) {
    const grp = g(p), n = g(grp), xs = [];
    letters.forEach((L, i) => {
      const cx = x + i * P + P / 2;
      xs.push(cx);
      if (!L) return;
      const q = L.fam === 'N' ? n : grp;
      tileRect(q, cx, y + 10, P - 5, barH, 2, segTone(L.fam, L.emph || emph), 1);
      F.text(q, cx, y, L.ch, cls, { anchor: 'middle', fill: INK.type });
    });
    return { grp, n, xs };
  }
  function drawW3(e) {
    const c = e.b.copies[0], W = boxOf(G.low), S = G.w3, S1 = e.map.s1;
    const w = { grp: hidden(g(e.art)) };
    e.w3 = w;
    const sx = S1.P[1][`J${c.j}`][0] - S1.pitch.J / 2, sy = S1.P[1][`J${c.j}`][1];
    w.conn = connect(w.grp, { x: sx, y: sy, r: 14 }, W, 'top');
    w.mg = F.magnifier(w.grp, W);
    const I = w.mg.inner, labs = g(w.grp, { class: 'vdj-labels' });
    const jl = junctionLetters(c, 'dj');
    const nA = c.dj.add.length, gap = Math.max(1, Math.min(3, net(c.dj)));
    const P = Math.min(S.P, (W.w - (S.stacked ? 40 : 360)) / Math.max(jl.L.length + gap + jl.R.length, jl.joined.length));
    const nMax = Math.max(jl.L.length + gap + jl.R.length, jl.joined.length);
    const x0 = S.stacked ? W.x + (W.w - nMax * P) / 2 : S.x0;
    // row A: the cut ends as inherited (trimmed letters fall out of it)
    w.rowA = g(I);
    const rowA = [...[...jl.L].map((ch, i) => ({ ch, fam: 'D', cut: i >= jl.L.length - c.dj.tl })), ...Array(gap).fill(null), ...[...jl.R].map((ch, i) => ({ ch, fam: 'J', cut: i < c.dj.tr }))];
    w.fall = [];
    rowA.forEach((L, i) => {
      if (!L) return;
      const cx = x0 + i * P + P / 2;
      const it = g(w.rowA, { transform: T(cx, S.rowA) });
      tileRect(it, 0, 10, P - 5, 7, 2, segTone(L.fam, 'deep'), 1);
      const ltr = F.text(it, 0, 0, L.ch, S.cls, { anchor: 'middle', fill: INK.type });
      if (L.cut) {
        const pale = hidden(g(it));
        tileRect(pale, 0, 10, P - 5, 7, 2, segTone(L.fam, 'faint'), 1);
        const k = w.fall.length;
        // each falls outward from the gap, the farther ones farther, so no two land on each other
        const side = L.fam === 'D' ? -1 : 1;
        const order = L.fam === 'D' ? jl.L.length - 1 - i : i - jl.L.length - gap;
        w.fall.push({ it, pale, ltr, from: T(cx, S.rowA), to: T(cx + side * (G.compact ? 3 + order * 5 : 6 + order * 10), S.rowA + (G.compact ? 40 : 62) + (k % 2) * 10, side * (k % 2 ? 8 : 13)), x: cx });
      }
    });
    w.trimmed = g(w.rowA);
    for (const f of w.fall) w.trimmed.append(f.it);
    names.add(w.trimmed, nm('trimmed', INK.type2));
    // row B: the joined sequence
    w.rowB = hidden(g(I));
    const rowB = letterRow(w.rowB, jl.joined, { x: x0, y: S.rowB, P, cls: S.cls });
    w.added = hidden(g(I));
    const xs = rowB.xs;
    if (nA) {
      const bx0 = xs[jl.nL] - P / 2 + 3, bx1 = xs[jl.nL + nA - 1] + P / 2 - 3, by = S.rowB + 24;
      el('path', { d: bracketD(bx0, bx1, by, -1, 6), fill: 'none', stroke: ROLE.gold.line, 'stroke-width': 1.6 }, w.added);
      w.labAdded = F.label(w.added, { x: (bx0 + bx1) / 2, y: by + 26, name: 'Added at random', gloss: ['copied from no template'], anchor: 'middle', fill: ROLE.gold.text }).grp;
    }
    // the added letters, as their own entity
    rowB.n.setAttribute('class', 'vdj-added');
    if (nA) names.add(rowB.n, nm('added', ROLE.gold.text));
    // labels
    w.caps = g(labs);
    F.caps(labs, W.x + 20, W.y + 30, G.compact ? 'The D–J junction' : `The D${c.d}–J${c.j} junction, letter by letter`, { fill: INK.type2 });
    if (S.stacked) {
      const up = S.cls === 'fk-read' ? 78 : 56;
      F.text(labs, W.x + 20, S.rowA - up, [['Cut ends', 'fk-name', INK.type], ['  as inherited', 'fk-gloss', INK.type2]], 'fk-name');
      w.labB = hidden(F.text(labs, W.x + 20, S.rowB - up + 12, [['Joined', 'fk-name', INK.type], ['  after trim and add', 'fk-gloss', INK.type2]], 'fk-name'));
    } else {
      F.label(labs, { x: S.labX, y: S.rowA - 6, name: 'Cut ends', gloss: ['as inherited'], fill: INK.type });
      w.labB = hidden(F.label(labs, { x: S.labX, y: S.rowB - 6, name: 'Joined', gloss: ['after trim and add'], fill: INK.type }).grp);
    }
    const dIdx = [0, jl.L.length - 1], jIdx = [jl.L.length + gap, jl.L.length + gap + jl.R.length - 1];
    const ax = (i) => x0 + i * P + P / 2;
    F.text(labs, (ax(dIdx[0]) + ax(dIdx[1])) / 2, S.rowA - (S.cls === 'fk-read' ? 44 : 26), `end of D${c.d}`, 'fk-gloss', { anchor: 'middle', fill: segText('D') });
    F.text(labs, (ax(jIdx[0]) + ax(jIdx[1])) / 2, S.rowA - (S.cls === 'fk-read' ? 44 : 26), `start of J${c.j}`, 'fk-gloss', { anchor: 'middle', fill: segText('J') });
    // the trimmed letters' label (after they fall)
    const fx0 = Math.min(...w.fall.map((f) => f.x)), fx1 = Math.max(...w.fall.map((f) => f.x));
    const dropY = S.rowA + (G.compact ? 40 : 62) + 18 + 30;
    w.labTrim = w.fall.length ? hidden(F.label(labs, {
      x: (fx0 + fx1) / 2, y: dropY + (G.compact ? 6 : 14), name: 'Trimmed away', gloss: [`${c.dj.tl} from D${c.d}, ${c.dj.tr} from J${c.j}`], anchor: 'middle', fill: INK.type2,
    }).grp) : null;
    // the tally
    const [tx, ty] = S.tally;
    w.tally = hidden(g(labs));
    F.caps(w.tally, tx, ty - 50, 'This junction', { fill: INK.type2 });
    if (S.stacked) {
      F.text(w.tally, tx, ty - 22, [[`−${c.dj.tl + c.dj.tr}`, 'fk-name', INK.type2], [' trimmed   ', 'fk-gloss', INK.type2], [`+${nA}`, 'fk-name', ROLE.gold.text], [' added   ', 'fk-gloss', INK.type2], [sgn(net(c.dj)), 'fk-name', INK.type], [' letter' + (Math.abs(net(c.dj)) === 1 ? '' : 's') + ', net', 'fk-gloss', INK.type2]], 'fk-gloss');
    } else {
      F.text(w.tally, tx, ty - 22, [[`−${c.dj.tl + c.dj.tr}`, 'fk-name', INK.type2], ['  trimmed', 'fk-gloss', INK.type2]], 'fk-name');
      F.text(w.tally, tx, ty, [[`+${nA}`, 'fk-name', ROLE.gold.text], ['  added', 'fk-gloss', INK.type2]], 'fk-name');
      el('line', { x1: tx, y1: ty + 12, x2: tx + 132, y2: ty + 12, stroke: INK.lead, 'stroke-width': 1 }, w.tally);
      F.text(w.tally, tx, ty + 34, [[sgn(net(c.dj)), 'fk-name', INK.type], ['  letter' + (Math.abs(net(c.dj)) === 1 ? '' : 's') + ', net', 'fk-gloss', INK.type2]], 'fk-name');
    }
    w.note = hidden(F.note(labs, W.x + 20, W.y + W.h - 18, 'The joined sequence is in no parent’s DNA.'));
  }

  // ---------------------------------------------------------------- W5: the joined genes, read in threes
  function drawW5(e) {
    const b = e.b, S = G.w5, L0 = G.low;
    const W = { x: L0.x, y: L0.y, w: S.w, h: S.h || L0.h };
    const w = { grp: hidden(g(e.art)), blocks: [] };
    e.w5 = w;
    w.conn = g(w.grp);
    w.mg = F.magnifier(w.grp, W);
    const I = w.mg.inner, labs = g(w.grp, { class: 'vdj-labels' });
    w.labs = labs;
    w.ents = g(w.grp);
    F.caps(labs, W.x + 20, W.y + 30, G.compact ? 'Read in threes' : 'The joined gene, read three letters at a time', { fill: INK.type2 });
    const big = S.cls === 'fk-read';
    b.copies.forEach((c, ci) => {
      const y0 = S.top + ci * S.block;
      if (S.inPlace && ci === 1) {
        // a phone shows one copy at a time: the first shrinks to a line above the second
        const c0 = b.copies[0];
        w.summary = hidden(g(labs));
        F.verdictMark(w.summary, { x: W.x + 26, y: S.top - 30, kind: 'no', s: 11, color: INK.type });
        F.text(w.summary, W.x + 40, S.top - 25, [['Copy from one parent: ', 'fk-gloss', INK.type2], ['out of frame', 'fk-name', INK.type], [` (${sgn(c0.total)})`, 'fk-gloss', INK.type2]], 'fk-gloss');
      }
      const blk = { grp: hidden(g(I)), labs: hidden(g(labs)) };
      w.blocks.push(blk);
      // the letters shown: from V's end into J (phone: from D's end into J)
      const jStart = c.seq.findIndex((q) => q.fam === 'J');
      const lastJ = Math.min(c.seq.length - 1, c.jg + 8);
      let i0;
      if (S.dj) { const dEnd = c.seq.findLastIndex((q) => q.fam === 'D'); i0 = Math.max(0, (dEnd >= 0 ? dEnd - 1 : jStart - 2)); }
      else { const vEnd = c.seq.findLastIndex((q) => q.fam === 'V'); i0 = Math.max(0, vEnd - (S.vShow - 1)); }
      const shown = c.seq.slice(i0, lastJ + 1);
      const avail = W.w - 72;
      const P = Math.min(S.P, avail / shown.length);
      const x0 = W.x + 40;
      const ly = y0 + S.ly;
      F.caps(blk.labs, W.x + 20, y0, ci === 0 ? 'Copy from one parent' : 'Copy from the other parent', { fill: INK.type2 });
      if (ci === 1 && !G.compact) F.text(blk.labs, W.x + 20 + 222, y0, '· its D–J join was made already', 'fk-gloss', { fill: INK.type3 });
      letterRow(blk.grp, shown.map((q) => ({ ch: q.ch, fam: q.fam })), { x: x0, y: ly, P, cls: S.cls, barH: 6 });
      const xL = (i) => x0 + (i - i0) * P;            // left edge of gene letter i
      F.text(blk.labs, x0 - 6, ly, '…', S.cls, { anchor: 'end', fill: INK.type3 });
      F.text(blk.labs, x0 + shown.length * P + 6, ly, '…', S.cls, { fill: INK.type3 });
      // the gene's triplets, in threes from its start, under the bars (swept in by a clip)
      const yb = ly + 22;
      blk.trip = g(blk.grp);
      const clipId = `${ID}-rf-${G.name}-${ci}`;
      const cp = el('clipPath', { id: clipId }, blk.grp);
      blk.clip = el('rect', { x: fx(x0 - 2), y: fx(yb - 10), width: 0, height: 22 }, cp);
      blk.trip.setAttribute('clip-path', `url(#${clipId})`);
      // thin and grey, one tone along the whole gene: J's own frame (below) is the heavy indigo one
      for (let t = Math.ceil(i0 / 3) * 3; t + 3 <= lastJ + 1; t += 3) {
        el('path', { d: bracketD(xL(t) + 1.5, xL(t + 3) - 1.5, yb, -1, 5), fill: 'none', stroke: TRIP, 'stroke-width': 1.3 }, blk.trip);
      }
      names.add(blk.trip, nm('triplets', INK.type));
      // J's own frame, over the J letters, from J's inherited first letter
      const yt = ly - (big ? 44 : 27);
      blk.jf = hidden(g(blk.grp, { class: ci ? 'vdj-jframe vdj-jframe2' : 'vdj-jframe' }));
      const jt = segTone('J', 'deep'), jLine = mix(jt.lit, jt.line, 0.4);   // J's frame: heavy, in J's own indigo
      const jTicks = [];
      for (let t = c.jg; t + 3 <= lastJ + 1; t += 3) {
        if (t < jStart) continue;
        el('path', { d: bracketD(xL(t) + 2.6, xL(t + 3) - 2.6, yt, 1, 6), fill: 'none', stroke: jLine, 'stroke-width': 3.4, 'stroke-linejoin': 'miter' }, blk.jf);
        jTicks.push(t);
      }
      names.add(blk.jf, nm('jFrame', segText('J')));
      // where they meet: a guide from J's first frame boundary down through the letters
      const tJ = jTicks[0] ?? c.jg + 3;
      const gx = xL(tJ);
      blk.guide = hidden(g(blk.grp));
      // the guide drops from J's frame, in J's tone: on a working copy it meets a triplet boundary
      el('line', { x1: fx(gx), y1: fx(yt + 2), x2: fx(gx), y2: fx(yb + 9), stroke: jLine, 'stroke-width': 1.6, 'stroke-dasharray': '3 2.5' }, blk.guide);
      // any remainder is a one-letter shift: +1 puts the gene's nearer boundary one letter left of J's, −1 one right
      const off = mod3(c.total + 1) - 1;
      if (!c.ok) {
        // the miss: from the gene's triplet boundary nearer J's to J's own, one letter
        const tg = tJ - off;
        el('path', { d: `M${fx(xL(tg))},${fx(yb + 12)}H${fx(gx)}`, fill: 'none', stroke: INK.type, 'stroke-width': 1.8 }, blk.guide);
        for (const xx of [xL(tg), gx]) el('line', { x1: fx(xx), y1: fx(yb + 7), x2: fx(xx), y2: fx(yb + 17), stroke: INK.type, 'stroke-width': 1.8 }, blk.guide);
      }
      const missTxt = c.ok ? 'Triplets fall on J’s frame' : 'Triplets miss J’s frame by one letter';
      const gl = G.compact ? { x: W.x + 20, anchor: 'start' } : { x: Math.min(gx + 12, W.x + W.w - 300), anchor: 'start' };
      blk.labGuide = hidden(F.label(blk.labs, { ...gl, y: yb + 32, name: missTxt, fill: c.ok ? segText('J') : INK.type }).grp);
      // the sum, and the verdict beside it
      const sy = yb + S.sumDy;
      const n1 = net(c.vd), n2 = net(c.dj);
      blk.sum = hidden(g(blk.labs));
      const sumParts = [['V–D ', 'fk-gloss', INK.type2], [sgn(n1), 'fk-name', INK.type], ['  ·  D–J ', 'fk-gloss', INK.type2], [sgn(n2), 'fk-name', INK.type], ['  ·  total ', 'fk-gloss', INK.type2], [sgn(c.total), 'fk-name', INK.type]];
      if (!G.compact) sumParts.push([c.ok ? ': a multiple of 3' : ': not a multiple of 3', 'fk-gloss', INK.type2]);
      F.text(blk.sum, W.x + 20, sy, sumParts, 'fk-gloss');
      blk.verdict = hidden(g(w.ents, { class: c.ok ? 'vdj-verdict vdj-verdict-yes' : 'vdj-verdict vdj-verdict-no' }));
      const [vx, vy] = S.verdictAt ? [W.x + S.verdictAt, sy] : [W.x + 28, sy + 30];
      F.verdictMark(blk.verdict, { x: vx, y: vy - 5, kind: c.ok ? 'yes' : 'no', s: 14, color: INK.type });
      F.label(blk.verdict, { x: vx + 18, y: vy, name: c.ok ? 'In frame' : 'Out of frame', gloss: [c.ok ? 'the gene can be read' : 'no working protein'], fill: INK.type });
      names.add(blk.verdict, { kind: 'verdict', name: c.ok ? 'In frame' : 'Out of frame', gloss: c.ok ? 'Read in threes from its start, the gene reaches J in J’s own frame, so the cell can make the chain.' : 'Read in threes from its start, the gene reaches J out of step with J’s frame: every codon after the junction is misread, and a stop signal usually follows soon.', fill: INK.type });
      blk.full = shown.length * P + 4;
    });
    // between the blocks: the cell moves to its other copy
    if (b.copies[1] && !S.inPlace) {
      w.arrow = hidden(g(labs));
      if (S.arrowLeft) {
        const ay = S.top + 22 + S.ly + S.sumDy + 8, ax = W.x + 26;
        F.arrow(w.arrow, [[ax, ay], [ax, ay + 24]], { color: INK.lead, w: 1.2 });
        F.text(w.arrow, ax + 14, ay + 16, 'the cell tries its other copy', 'fk-gloss', { fill: INK.type2 });
      } else {
        const ay = S.top + S.block - 26;
        const ax = W.x + W.w - 30;
        F.arrow(w.arrow, [[ax, ay - 30], [ax, ay + 2]], { color: INK.lead, w: 1.2 });
        F.lines(w.arrow, ax - 12, ay - 20, ['the cell tries', 'its other copy'], 'fk-gloss', { anchor: 'end', fill: INK.type2 });
      }
    }
    w.note = hidden(G.compact
      ? F.lines(labs, W.x + 20, W.y + W.h - 32, ['Simplified: in frame is needed,', 'but not always enough.'], 'fk-note', { fill: INK.type3 })
      : F.note(labs, W.x + 20, W.y + W.h - 16, 'Simplified: in frame is needed but not always enough (a junction can also make a stop signal).'));
    // source: the joined region on the map (copy 1, then copy 2)
    const box = (S0) => e.map.box(S0, S0.P[2], KEYS.filter((k) => !S0.dj.has(k) && !S0.vd.has(k) && famOf(k) !== 'C' && famOf(k) !== 'brk' && (famOf(k) !== 'V' || numOf(k) >= S0.c.v - 3) && (famOf(k) !== 'J' || numOf(k) <= S0.c.j + 1)));
    w.src1 = connect(w.conn, box(e.map.s1), W, 'top');
    w.src2 = e.map.s2 ? hidden(connect(w.conn, box(e.map.s2), W, 'top')) : null;
  }

  // ---------------------------------------------------------------- W6: one receptor, magnified from a pin
  function drawW6(e) {
    const b = e.b, S = G.w6;
    const [x, y, ww, hh] = S.box;
    const W = { x, y, w: ww, h: hh };
    const w = { grp: hidden(g(e.art)) };
    e.w6 = w;
    if (!b.ok) return;
    const pin = e.cell.pins[0];
    const [px, py, pa] = pin;
    const src = F.polar(px, py, 9, pa);
    w.conn = connect(w.grp, { x: src[0], y: src[1], r: 12 }, W, G.narrow ? 'top' : 'top');
    w.mg = F.magnifier(w.grp, W);
    const I = w.mg.inner, labs = g(w.grp, { class: 'vdj-labels' });
    const s = S.s, th = F.SYN.th * s;
    const my = y + hh - (G.narrow ? 30 : 48);
    F.el('rect', { x: x, y: my, width: ww, height: hh, fill: bt.wash, class: 'fk-ground' }, I);
    F.membrane(I, x - 10, x + ww + 10, my, th, F.membraneTone('bCell', 'subject'));
    const cx = x + ww / 2;
    const rg = g(I, { class: 'vdj-receptor' });
    const ab = F.bcr(rg, { x: cx, y: my - th / 2, s, dir: -1, k: 0.9, arms: 38, labels: false });
    names.add(rg, nm('receptor', ROLE.ab.text, { kind: 'site' }));
    // the key on both binding sites
    const keys = g(I);
    const kr = Math.max(4, 0.95 * s);
    for (const [t, ang] of [[ab.at.tip1, -38], [ab.at.tip2, 38]]) {
      const [kx, ky] = [t[0] + Math.sin(ang * F.D2R) * kr * 0.9, t[1] - Math.cos(ang * F.D2R) * kr * 0.9];
      F.cloneKey(keys, { x: kx, y: ky, r: kr, shape: b.mark.shape, ang: ang - 90 });
    }
    names.add(keys, nm('key', ROLE.gold.text));
    const at = ab.at;
    const L = G.narrow ? { l: x + 14, r: x + ww - 14 } : { l: x + 18, r: x + ww - 18 };
    const top = y + 30;
    F.label(labs, { x: L.l, y: top, name: 'Binding site', gloss: G.compact ? [] : ['the junctions sit here'], fill: ROLE.gold.text, to: [at.tip1[0] - kr * 1.4, at.tip1[1] - kr * 0.4] });
    F.label(labs, { x: L.r, y: top, name: 'Light chain', anchor: 'end', fill: ROLE.ab.text, to: [at.fab2[0] + 0.9 * s, at.fab2[1] - 0.6 * s] });
    F.label(labs, { x: L.r, y: my - (G.narrow ? 54 : 70), name: 'Heavy chain', anchor: 'end', fill: ROLE.ab.text, to: [at.fc[0] + 1.2 * s, at.fc[1] + 0.3 * s] });
    F.label(labs, { x: L.l, y: my - (G.narrow ? 54 : 70), name: 'Igα / Igβ', gloss: G.compact ? [] : ['pass the signal in'], fill: bt.text, to: [at.iga[0] - 1.2 * s, at.iga[1] - 1.2 * s] });
  }

  // ---------------------------------------------------------------- the identity sign, explained once (step 6)
  function drawKey(e) {
    const b = e.b, K = G.key;
    e.key = { grp: hidden(g(e.top)) };
    if (!b.ok) return;
    const grp = e.key.grp;
    const sz = 44, cx = K.x + sz / 2, cy = K.y + 30;
    el('rect', { x: fx(cx - sz / 2), y: fx(cy - sz / 2), width: sz, height: sz, rx: 4, fill: mix(bt.lit, INK.paper, 0.5), stroke: mix(bt.line, INK.paper, 0.45), 'stroke-width': 1 }, grp);
    const sg = idSign(grp, { cx, cy: cy - 2, mark: b.mark, s: sz * 0.42 });
    names.add(sg, nm('sign', bt.text));
    F.label(grp, { x: K.x + sz + 16, y: cy - 10, name: 'Its library mark', gloss: ['head: from its V segment', 'bars: from its junction letters'], fill: bt.text });
  }

  // ---------------------------------------------------------------- step 6: the two new genes, as blocks
  function geneRow(p, x, y, w, parts, { h = 24 }) {
    const grp = g(p);
    const total = parts.reduce((s, q) => s + q.w, 0);
    const k = w / total;
    let xx = x;
    el('rect', { x: fx(x - 10), y: fx(y - 3.5), width: fx(w + 20), height: 7, fill: RIB.fill }, grp);
    for (const dy of [-3.5, 3.5]) el('line', { x1: fx(x - 10), y1: fx(y + dy), x2: fx(x + w + 10), y2: fx(y + dy), stroke: RIB.line, 'stroke-width': 1.1 }, grp);
    const centres = [];
    for (const q of parts) {
      const ww = q.w * k;
      if (q.fam === 'brk') {
        el('rect', { x: fx(xx + 2), y: fx(y - 5), width: fx(ww - 4), height: 10, fill: INK.paper }, grp);
        for (const dx of [-2.6, 2.6]) el('line', { x1: fx(xx + ww / 2 + dx - 3), y1: fx(y + 7), x2: fx(xx + ww / 2 + dx + 3), y2: fx(y - 7), stroke: INK.type3, 'stroke-width': 1.3, 'stroke-linecap': 'round' }, grp);
      } else {
        tileRect(grp, xx + ww / 2, y, Math.max(2, ww - 2), q.fam === 'N' ? h * 0.6 : h, q.fam === 'N' ? 2 : 4, segTone(q.fam, 'deep'), 1.2);
      }
      centres.push(xx + ww / 2);
      xx += ww;
    }
    return { grp, centres };
  }
  function drawGenes(e) {
    const b = e.b;
    e.genes = { grp: hidden(g(e.top)) };
    if (!b.ok) return;
    const c = b.final, grp = e.genes.grp;
    let X, Y, Wd, dy;
    if (G.genes.inMap) { const M = G.map; X = M.x + 40; Y = M.y + 70; Wd = (M.w - 140) / 2; dy = 0; }
    else { X = G.low.x + 24; Y = G.genes.y; Wd = G.low.w - 48; dy = G.genes.dy || 92; }
    const heavy = [{ fam: 'V', w: 120 }, { fam: 'N', w: Math.max(3, c.vd.add.length * 3) }, { fam: 'D', w: 34 }, { fam: 'N', w: Math.max(3, c.dj.add.length * 3) }, { fam: 'J', w: 46 }, { fam: 'brk', w: 20 }, { fam: 'C', w: 90 }];
    const light = [{ fam: 'V', w: 120 }, { fam: 'N', w: Math.max(3, b.light.add.length * 3) }, { fam: 'J', w: 46 }, { fam: 'brk', w: 20 }, { fam: 'C', w: 90 }];
    const rowAt = (i) => (G.genes.inMap ? [X + i * (Wd + 60), Y] : [X, Y + i * dy]);
    const [hx, hy] = rowAt(0), [lx, ly] = rowAt(1);
    F.caps(grp, hx, hy - 30, 'Heavy-chain gene', { fill: INK.type2 });
    const H = geneRow(grp, hx, hy, Wd, heavy, {});
    const hn = [[0, `V${c.v}`, 'V'], [2, `D${c.d}`, 'D'], [4, `J${c.j}`, 'J'], [6, 'C', 'C']];
    for (const [i, s, f] of hn) F.text(grp, H.centres[i], hy + 32, s, 'fk-name', { anchor: 'middle', fill: segText(f) });
    names.add(H.grp, nm('heavyGene', INK.type, { kind: 'gene' }));
    F.caps(grp, lx, ly - 30, G.compact ? 'Light-chain gene' : 'Light-chain gene: one V, one J', { fill: INK.type2 });
    F.text(grp, lx + Wd, ly - 30, '≈325 choices', 'fk-gloss', { anchor: 'end', fill: INK.type2 });
    const Lg = geneRow(grp, lx, ly, Wd, light, {});
    for (const [i, s, f] of [[0, 'V', 'V'], [2, 'J', 'J'], [4, 'C', 'C']]) F.text(grp, Lg.centres[i], ly + 32, s, 'fk-name', { anchor: 'middle', fill: segText(f) });
    names.add(Lg.grp, nm('lightGene', INK.type, { kind: 'gene' }));
    F.note(grp, lx, ly + 52, 'Simplified: here the light chain always works.');
  }

  // ---------------------------------------------------------------- step 6: its descendants, one clone
  /** the finished cell divides (gen 0), into two daughters, then four; each carries its key and its library mark */
  function drawLineage(e) {
    const b = e.b, Q = G.lin;
    e.lin = { grp: hidden(g(e.top, { class: 'vdj-lineage' })) };
    if (!b.ok) return;
    const grp = e.lin.grp, links = g(grp), art = g(grp);
    const { x0, yc, dx, pitch, r, c } = Q, kr = Math.max(2.8, r * 0.34), shape = b.mark.shape, tileDx = r + 8 + c / 2;
    const curve = (xa, ya, xb, yb) => el('path', { d: `M${fx(xa)},${fx(ya)}C${fx((xa + xb) / 2)},${fx(ya)} ${fx((xa + xb) / 2)},${fx(yb)} ${fx(xb)},${fx(yb)}`, fill: 'none', stroke: INK.lead, 'stroke-width': 1 }, links);
    // the cell dividing: pinched in two, a nucleus in each half (its key with it)
    const rd = r * 1.6;   // its halves about a daughter's size
    const div = F.bCell(art, { x: x0, y: yc, r: rd, state: 'dividing', ang: 90, emph: 'subject' });
    F.cloneKey(art, { x: x0 + rd * 0.62, y: yc - rd * 0.86, r: kr, shape });
    const x1 = x0 + dx, x2 = x0 + 2 * dx;
    const gen1 = [yc - pitch, yc + pitch], gen2 = [-1.5, -0.5, 0.5, 1.5].map((k) => yc + k * pitch);
    const daughter = (x, y) => {
      F.bCell(art, { x, y, r, bcr: false, emph: 'subject' });
      F.cloneKey(art, { x: x + r * 0.95, y: y - r * 0.95, r: kr, shape });
      libTile(art, { cx: x + tileDx, cy: y, c, b });
    };
    div.at.halves.forEach((h, i) => curve(h.x + h.r + 1, h.y, x1 - r - 2, gen1[i]));
    gen1.forEach((y, i) => { daughter(x1, y); for (const y2 of gen2.slice(i * 2, i * 2 + 2)) curve(x1 + tileDx + c / 2 + 3, y, x2 - r - 2, y2); });
    gen2.forEach((y) => daughter(x2, y));
    names.add(art, nm('lineage', bt.text, { kind: 'lineage' }));
    F.label(g(grp, { class: 'vdj-labels' }), { x: Q.lab[0], y: Q.lab[1], name: 'Its descendants', gloss: Q.gloss, fill: bt.text });
  }

  // ---------------------------------------------------------------- step 1: one gene takes one of each
  function drawRecipe(e) {
    const grp = g(e.top);
    e.recipe = grp;
    const L0 = G.low, Z = G.zoom;
    const narrow = G.narrow;
    const cy = L0.y + (narrow ? 104 : 176);
    const mid = L0.x + L0.w / 2;
    F.caps(grp, mid, cy - (narrow ? 66 : 84), 'One heavy-chain gene takes one of each', { fill: INK.type2, anchor: 'middle' });
    const items = [['V', '1 of ≈40'], ['D', '1 of 23'], ['J', '1 of 6'], ['C', 'the constant part']];
    const gap = narrow ? (L0.w - 24) / 4 : 170;
    const x0 = mid - 1.5 * gap;
    items.forEach(([fam, gl], i) => {
      const x = x0 + i * gap;
      const k = fam === 'C' ? `C` : `${fam}1`;
      const w = g(grp, { transform: T(x, cy) });
      const kk = narrow ? 1.25 : 1.6;
      const pitch = { V: Z.pitch.V * 2 * kk, D: Z.pitch.D * kk, J: Z.pitch.J * kk, C: Z.pitch.C * kk, brk: 30 };
      drawItem(w, k, { pitch, H: Z.H * kk, th: Z.th * 1.2, emph: 'mid', ends: [16, 16] });
      names.add(w, nm(fam, segText(fam), { kind: fam }));
      const ty = cy + (Z.H * kk) / 2 + 26;
      F.text(grp, x, ty, fam, 'fk-name', { anchor: 'middle', fill: segText(fam) });
      F.text(grp, x, ty + 17, gl, 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
    });
    const ly = cy + (Z.H * (narrow ? 1.25 : 1.6)) / 2 + (narrow ? 86 : 96);
    if (!narrow) F.text(grp, mid, ly, [['69 segments on offer; ', 'fk-gloss', INK.type2], ['one receptor’s heavy chain uses three of them', 'fk-name', INK.type]], 'fk-gloss', { anchor: 'middle' });
    else F.lines(grp, mid, ly, [[['69 segments on offer;', 'fk-gloss', INK.type2]], [['its heavy chain uses three', 'fk-name', INK.type]]], 'fk-gloss', { lh: 18, anchor: 'middle' });
  }

  // ---------------------------------------------------------------- the readouts (the end of every build)
  function drawReadouts(e) {
    const Rd = G.read, b = e.b;
    const grp = hidden(g(e.top));
    e.read = { grp };
    const t = tallies(builds);
    const x = Rd.x + (G.narrow ? 16 : 0), x1 = Rd.x + Rd.w - (G.narrow ? 16 : 0);
    let y = (b.ok && Rd.yOk != null ? Rd.yOk : Rd.y) + 26;
    const stat = (label, n, yy) => {
      const tx = el('text', { class: 'fk-name', style: { fill: INK.type } }, grp);
      el('tspan', { x: fx(x), y: fx(yy), class: 'fk-name', style: { fill: INK.type2 }, text: `${label}: ` }, tx);
      el('tspan', { x: fx(G.narrow ? x + 190 : x1), y: fx(yy), class: 'fk-head fk-num', 'text-anchor': G.narrow ? null : 'end', style: { fill: INK.type }, text: String(n) }, tx);
      return tx;
    };
    if (Rd.stats === 'rows') {
      stat('Cells built', t.built, y);
      stat('Different receptors', t.diff, y + 26);
      stat('Failed', t.failed, y + 52);
      y += 84;
    } else {
      const line = (parts, yy) => F.text(grp, x, yy, parts.flatMap(([l, n], i) => [[`${i ? '   ·   ' : ''}${l}: `, 'fk-gloss', INK.type2], [String(n), 'fk-name fk-num', INK.type]]), 'fk-gloss');
      if (Rd.stats === 'line') { line([['Cells built', t.built], ['Different receptors', t.diff], ['Failed', t.failed]], y); y += 30; }
      else { line([['Cells built', t.built], ['Failed', t.failed]], y); line([['Different receptors', t.diff]], y + 22); y += 52; }
    }
    F.text(grp, x, y, [['Heavy-chain choices: ', 'fk-gloss', INK.type2], ['≈40 × 23 × 6 = 5,520', 'fk-name', INK.type]], 'fk-gloss');
    // the link to the next figure
    const tg = target();
    const a = el('a', { href: tg?.id ? `#${tg.id}` : '#', class: 'vdj-link' }, grp);
    const ly = y + (Rd.tight ? 24 : 28);
    el('rect', { x: fx(x - 4), y: fx(ly - 20), width: 196, height: 30, fill: 'transparent', 'data-fk-ground': '' }, a);
    F.text(a, x, ly, 'How big is the library? ↓', 'fk-gloss', { fill: INK.type, attrs: { 'text-decoration': 'underline' } });
    ctx.on(a, 'click', (ev) => {
      const t2 = target();
      if (!t2) return;
      ev.preventDefault();
      t2.scrollIntoView({ behavior: RM() ? 'auto' : 'smooth', block: 'start' });
    });
    y += Rd.tight ? 56 : 66;
    F.caps(grp, x, y, G.compact ? 'One mark per cell' : 'One mark per cell built', { fill: INK.type2 });
    // the grid (newest last); capped, with the count left out
    const cap = Rd.cols * Rd.rows;
    const list = builds.length > cap ? builds.slice(builds.length - (cap - 1)) : builds;
    const more = builds.length - list.length;
    const pitch = Rd.c + Rd.gap, gx = x + Rd.c / 2, gy = y + (Rd.tight ? 12 : 14) + Rd.c / 2;
    e.read.tiles = g(grp);
    list.forEach((bb, i) => {
      const cx = gx + (i % Rd.cols) * pitch, cy = gy + Math.floor(i / Rd.cols) * pitch;
      const tile = libTile(e.read.tiles, { cx, cy, c: Rd.c, b: bb });
      tile.setAttribute('class', 'vdj-mark');
      const nmStr = bb.ok ? `Cell ${bb.n + 1}: V${bb.final.v} · D${bb.final.d} · J${bb.final.j}` : `Cell ${bb.n + 1} died`;
      names.add(tile, { kind: 'mark', name: nmStr, gloss: bb.ok ? (bb.copies.length > 1 ? 'Its first copy broke frame; the other worked.' : 'Its first copy worked.') : 'Both copies broke frame: one cross per copy.', fill: bb.ok ? bt.text : INK.type2 });
      if (bb === b) el('rect', { x: fx(cx - Rd.c / 2 - 3.5), y: fx(cy - Rd.c / 2 - 3.5), width: Rd.c + 7, height: Rd.c + 7, rx: 5, fill: 'none', stroke: INK.type, 'stroke-width': 1.4 }, grp);
    });
    const rowsUsed = Math.ceil(list.length / Rd.cols);
    if (more > 0) F.text(grp, x1, y, G.compact ? `+${more} earlier` : `+${more} earlier not shown`, 'fk-gloss', { anchor: 'end', fill: INK.type2 });
    // the key: one receptor, one cell that died
    const ky = gy + Math.max(1, rowsUsed) * pitch + (Rd.tight ? 4 : 8);
    const k1 = libTile(grp, { cx: x + 11, cy: ky, c: 22, b: { ok: true, mark: { shape: 'triangle', bars: [1, 3, 0, 2, 1] } } });
    names.add(k1, nm('sign', bt.text));
    F.text(grp, x + 30, ky + 5, 'one receptor', 'fk-gloss', { fill: INK.type2 });
    const k2 = libTile(grp, { cx: x + 150, cy: ky, c: 22, b: { ok: false } });
    names.add(k2, nm('dead', INK.type2));
    F.text(grp, x + 169, ky + 5, 'the cell died', 'fk-gloss', { fill: INK.type2 });
  }

  const boxOf = (B) => ({ x: B.x, y: B.y, w: B.w, h: B.h });

  // ================================================================ states
  function reset() {
    if (!E) return;
    const e = E;
    // the cell: young
    F.setAlpha(e.cell.young, 1); F.setAlpha([e.cell.done, e.cell.dead], 0);
    F.setAlpha(e.cell.labYoung, 1); F.setAlpha([e.cell.labDone, e.cell.labDead], 0);
    // the map: closed, copy 1 intact
    F.setAlpha(e.map.grp, 0);
    resetStrand(e.map.s1, 0);
    F.setAlpha(e.map.s1.grp, 1);
    for (const k of KEYS) if (e.map.s1.items[k]) F.setAlpha(e.map.s1.items[k], 0);
    if (e.map.s2) { resetStrand(e.map.s2, 1); F.setAlpha(e.map.s2.grp, 0); }
    F.setAlpha(e.map.caps, 0);
    F.setAlpha(e.map.title[0], 1); F.setAlpha(e.map.title[1], 0);
    for (const n of [e.map.nameDJ, e.map.nameVDJ, e.map.nameVDJ2, e.map.seamDJ, e.map.seamVD, e.map.seamVD2]) if (n) F.setAlpha(n, 0);
    if (e.map.seamDJ2) F.setAlpha(e.map.seamDJ2, 1);
    F.setAlpha(e.recipe, 0);
    // the windows
    for (const w of [e.w2, e.w4]) resetCut(w);
    resetW3(e.w3);
    resetW5(e.w5);
    F.setAlpha([e.w6.grp, e.key.grp, e.genes.grp, e.lin.grp, e.read.grp], 0);
  }
  function resetStrand(S, stage) {
    const P = S.P[stage];
    for (const [k, it] of Object.entries(S.items)) { it.setAttribute('transform', T(P[k][0], P[k][1])); F.setAlpha(it, 1); }
    for (const d of Object.values(S.deep)) F.setAlpha(d, 0);
  }
  function resetCut(w) {
    F.setAlpha(w.grp, 0);
    F.setAlpha(w.before, 1);
    F.setAlpha(w.after, 0);
    for (const [k, it] of Object.entries(w.items)) it.setAttribute('transform', T(w.A0[k][0], w.A0[k][1]));
    F.setAlpha([...w.cuts, w.ring, w.seam, w.links, w.capAfter, w.labRag, w.labRing, w.labJoin], 0);
    if (w.vd) F.setAlpha(w.vd, 0);
  }
  function resetW3(w) {
    F.setAlpha(w.grp, 0);
    for (const f of w.fall) { f.it.setAttribute('transform', f.from); F.setAlpha(f.pale, 0); f.ltr.style.fill = INK.type; }
    F.setAlpha([w.rowB, w.added, w.labB, w.tally, w.note], 0);
    if (w.labTrim) F.setAlpha(w.labTrim, 0);
  }
  function resetW5(w) {
    F.setAlpha(w.grp, 0);
    for (const blk of w.blocks) {
      F.setAlpha([blk.grp, blk.labs, blk.jf, blk.guide, blk.labGuide, blk.sum, blk.verdict], 0);
      blk.clip.setAttribute('width', 0);
    }
    if (w.arrow) F.setAlpha(w.arrow, 0);
    if (w.summary) F.setAlpha(w.summary, 0);
    F.setAlpha(w.note, 0);
    F.setAlpha(w.src1, 1);
    if (w.src2) F.setAlpha(w.src2, 0);
  }

  // ---- tweens shared by the cut steps
  /** the map strand S to its position after cut b: the cut items fade, the rest slide */
  function mapCut(tl, S, b, gone, at) {
    for (const k of gone) if (S.items[k]) F.fade(tl, S.items[k], 0, at, 0.4);
    const P = S.P[b];
    for (const [k, it] of Object.entries(S.items)) if (P[k]) tl.to(it, { attr: { transform: T(P[k][0], P[k][1]) }, duration: 0.9, ease: MOVE }, at + 0.35);
  }
  /** a cut window's animation */
  function cutAnim(tl, w, at) {
    F.fade(tl, w.grp, 1, at, 0.4);
    w.cuts.forEach((c, i) => F.fade(tl, c, 1, at + 0.4 + i * 0.15, 0.3));
    F.fade(tl, w.labRag, 1, at + 0.5);
    F.fade(tl, w.after, 1, at + 0.7, 0.4);
    F.fade(tl, w.capAfter, 1, at + 0.7);
    // the stretch lifts into a circle; the right part slides to close the gap
    const t1 = at + 1.3;
    w.exc.forEach((k, i) => { const [x, y, a, s] = w.ringPos[k]; tl.to(w.items[k], { attr: { transform: T(x, y, a, s) }, duration: 1.1, ease: MOVE }, t1 + (i / Math.max(1, w.exc.length)) * 0.25); });
    for (const k of w.keep) tl.to(w.items[k], { attr: { transform: T(w.A1[k][0], w.A1[k][1]) }, duration: 1.0, ease: MOVE }, t1 + 0.25);
    F.fade(tl, w.ring, 1, t1 + 0.9, 0.4);
    F.fade(tl, w.seam, 1, t1 + 1.25, 0.3);
    F.fade(tl, w.links, 1, t1 + 1.2, 0.4);
    F.fade(tl, [w.labRing, w.labJoin], 1, t1 + 1.4);
    return t1 + 1.8;
  }

  // ---- steps
  function enter1(tl) {
    const e = E;
    F.fade(tl, e.map.grp, 1, 0.05, 0.45);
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
    F.fade(tl, e.map.seamDJ, 1, 2.6, 0.3);
    F.fade(tl, e.map.nameDJ, 1, 2.6);
  }
  function enter3(tl) {
    const e = E, w = e.w3;
    F.fade(tl, e.w2.grp, 0, 0, 0.35);
    F.fade(tl, w.grp, 1, 0.25, 0.45);
    const t1 = 0.9;
    w.fall.forEach((f, i) => {
      tl.to(f.it, { attr: { transform: f.to }, duration: 0.8, ease: 'power2.in' }, t1 + i * 0.12);
      tl.to(f.ltr, { style: { fill: INK.type3 }, duration: 0.4 }, t1 + 0.3 + i * 0.12);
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
    F.fade(tl, e.map.nameDJ, 0, 0.3, 0.3);
    cutAnim(tl, e.w4, 0.15);
    mapCut(tl, S, 2, cutVD(S.c), 1.45);
    F.fade(tl, e.map.seamVD, 1, 2.6, 0.3);
    F.fade(tl, e.map.nameVDJ, 1, 2.65);
    F.fade(tl, e.w4.vd, 1, 3.0);
  }
  function frameAnim(tl, blk, at) {
    F.fade(tl, [blk.grp, blk.labs], 1, at, 0.4);
    tl.to(blk.clip, { attr: { width: blk.full + 6 }, duration: 1.0, ease: 'none' }, at + 0.45);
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
      F.fade(tl, [S1.grp, e.map.nameVDJ, e.map.seamVD, e.map.seamDJ, e.map.title[0], w.src1], 0, t + 0.2, 0.4);
      F.fade(tl, [S2.grp, e.map.title[1]], 1, t + 0.5, 0.4);
      F.fade(tl, [S2.deep.V, S2.deep.D, S2.deep.J], 1, t + 0.7, 0.4);
      mapCut(tl, S2, 2, cutVD(S2.c), t + 0.8);
      F.fade(tl, [e.map.seamVD2, e.map.nameVDJ2, w.src2], 1, t + 2.0, 0.4);
      t = frameAnim(tl, w.blocks[1], t + 1.0);
    }
    F.fade(tl, w.note, 1, t - 0.4);
    if (!b.ok) {
      F.fade(tl, e.cell.young, 0, t + 0.2, 0.6);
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
      F.fade(tl, [S.grp, e.map.title[0], e.map.title[1], e.map.nameVDJ, e.map.nameVDJ2, e.map.seamVD, e.map.seamDJ, e.map.seamVD2, e.map.seamDJ2].filter(Boolean), 0, 0.3, 0.4);
      F.fade(tl, e.map.conn, 1, 0.3);
      F.fade(tl, e.genes.grp, 1, 0.7, 0.5);
    } else {
      F.fade(tl, e.map.grp, 0, 0.3, 0.4);
      F.fade(tl, e.genes.grp, 1, 1.2, 0.5);
    }
    F.fade(tl, e.w6.grp, 1, 0.9, 0.5);
    F.fade(tl, e.key.grp, 1, 1.5, 0.45);
    F.fade(tl, e.lin.grp, 1, 1.65, 0.45);
    F.fade(tl, e.read.grp, 1, 1.8, 0.5);
  }

  // ================================================================ stage, stepper, controls
  injectCSS();
  const st = await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'Figure 3.1: a young B cell cuts and rejoins its own DNA to build a receptor gene' },
    draw,
    onLayout: () => { names.hide(); stepper?.rebuild(); names.sync(); },
  });
  ctx.tag('Not to scale');
  ctx.tag('Illustrative');

  let fast = null;        // the fast replay of a new build (sweep)
  let fastGo = false;     // true while landOn() moves the stepper itself, so onChange keeps the sweep
  const words =(i) => (ctx.steps?.[i]?.text || '').split(/\s+/).filter(Boolean).length;
  stepper = ctx.ui.stepper({
    steps: [{ enter: enter1 }, { enter: enter2 }, { enter: enter3 }, { enter: enter4 }, { enter: enter5 }, { enter: enter6 }],
    reset,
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
[data-figure="${ID}"] .vdj-labels { transition: opacity 0.2s ease-out; }
[data-figure="${ID}"] .vdj-labels.is-off { opacity: 0; }
@media (prefers-reduced-motion: reduce) { [data-figure="${ID}"] .vdj-labels { transition: none; } }
[data-figure="${ID}"] .vdj-link { cursor: pointer; }
[data-figure="${ID}"] .vdj-link:hover text { fill: var(--fk-type) !important; }
[data-figure="${ID}"] .vdj-link:focus { outline: none; }
[data-figure="${ID}"] .vdj-link:focus-visible { outline: 2px solid var(--stage-focus, #1d1c1a); outline-offset: 3px; }
`;
    document.head.append(s);
  }
}
