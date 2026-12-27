// ch01-gene-to-protein · "From gene to protein" (Figure 1.2), in the Focus language.
//
// One magnified window across the edge of a developing red cell's nucleus: the nucleus above its
// envelope, the cytoplasm below. DNA, the mRNA copy and the amino acids lie in rows on one column
// grid, so a column always reads DNA base → mRNA base → amino acid. A base is rooted in its strand's
// backbone, carries its letter and has a shaped end (A a point and T/U the notch that takes it; G a knob
// and C its socket), in DNA, mRNA and anticodon alike, so a pair visibly fits; at both ends of the gene the
// two strands run on as the double helix. A band under the window holds the larger view: the pairing rule and
// the cell, which keep their places from step to step, the protein, and in the sandbox what the change does to it.
//
// Steps 1–5 run on ctx.ui.stepper. Each step has its own layer (window art, band, labels); a step
// cross-fades the layers and moves the parts that carry the story inside the new one (the coding
// strand lifts, the copy threads the pore 5′ end first, the ribosome steps along the message). The
// window's view moves: at the gene (step 1), higher for the polymerase (step 2), and lower from
// step 3 on, so that the idle nucleus shrinks and the busy cytoplasm has the room.
// Step 6 is the sandbox: the "Try this" chips, or a tap on any letter of the coding strand (the
// window's own tiles on desktop, the sequence strip under the band on tablets and phones), change
// one base; the sandbox layer is redrawn for the change and the codon's column lights from DNA to
// amino acid. Leaving step 6 undoes the change.
//
// Science: NCBI RefSeq NM_000518.5, CDS 1–27 (ATG GTG CAT CTG ACT CCT GAG GAG AAG). The start
// methionine is trimmed, so Val is residue 1 and the mature chain has 146 amino acids; it is drawn
// trimmed from step 5 on. Histidine is drawn as "other" (mostly uncharged at body pH). Transcription
// opens about a dozen bases at a time: the polymerase holds four codons open, the newest eight bases
// of the copy paired to the template, and the DNA closes behind it; the copy is one strand that
// peels off the template where those eight end and runs back along its own lane.
import * as F from '../focus/index.js';
import { holdLabels, settleLabels } from '../focus/labels.js';

const ID = 'ch01-gene-to-protein';
const { INK, el, g, mix, fx } = F;

// ================================================================ the sequence and the code
const SEQ = 'ATGGTGCATCTGACTCCTGAGGAGAAG';
const CODE = {};
for (const [aa, list] of Object.entries({
  Phe: 'TTT TTC', Leu: 'TTA TTG CTT CTC CTA CTG', Ile: 'ATT ATC ATA', Met: 'ATG', Val: 'GTT GTC GTA GTG',
  Ser: 'TCT TCC TCA TCG AGT AGC', Pro: 'CCT CCC CCA CCG', Thr: 'ACT ACC ACA ACG', Ala: 'GCT GCC GCA GCG',
  Tyr: 'TAT TAC', Stop: 'TAA TAG TGA', His: 'CAT CAC', Gln: 'CAA CAG', Asn: 'AAT AAC', Lys: 'AAA AAG',
  Asp: 'GAT GAC', Glu: 'GAA GAG', Cys: 'TGT TGC', Trp: 'TGG', Arg: 'CGT CGC CGA CGG AGA AGG', Gly: 'GGT GGC GGA GGG',
})) for (const c of list.split(' ')) CODE[c] = aa;
const NAME = {
  Ala: 'alanine', Arg: 'arginine', Asn: 'asparagine', Asp: 'aspartic acid', Cys: 'cysteine', Gln: 'glutamine',
  Glu: 'glutamic acid', Gly: 'glycine', His: 'histidine', Ile: 'isoleucine', Leu: 'leucine', Lys: 'lysine',
  Met: 'methionine', Phe: 'phenylalanine', Pro: 'proline', Ser: 'serine', Thr: 'threonine', Trp: 'tryptophan',
  Tyr: 'tyrosine', Val: 'valine', Stop: 'stop',
};
const OILY = ['Gly', 'Ala', 'Val', 'Leu', 'Ile', 'Met', 'Phe', 'Trp', 'Pro'], POS = ['Lys', 'Arg'], NEG = ['Asp', 'Glu'];
const aaClass = (a) => (OILY.includes(a) ? 'oily' : POS.includes(a) ? 'pos' : NEG.includes(a) ? 'neg' : 'other');
const CLASS_GLOSS = { oily: 'Hydrophobic', pos: 'Charged, positive', neg: 'Charged, negative', other: 'Other: polar, not charged' };
const COMP = { A: 'T', T: 'A', G: 'C', C: 'G' };
const ANTI = { A: 'U', T: 'A', U: 'A', G: 'C', C: 'G' };        // a codon base → its anticodon base
const rna = (b) => (b === 'T' ? 'U' : b);
const codons = (seq) => Array.from({ length: 9 }, (_, k) => seq.slice(k * 3, k * 3 + 3));
const tr = (c) => CODE[c.replace(/U/g, 'T')];
const anticodon = (c) => [...c].map((b) => ANTI[b]).join('');
const cname = (k) => (k === 0 ? 'Start' : String(k));
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mix2 = (q, k) => q.y0 + (q.y1 - q.y0) * k;
const withBase = (seq, i, b) => seq.slice(0, i) + b + seq.slice(i + 1);

// the "Try this" chips (hemoglobin numbering: START, 1–8)
const PRESETS = [
  { value: 'silent', label: 'A silent change', k: 6, j: 2, b: 'A' },
  { value: 'sickle', label: 'The sickle-cell change', k: 6, j: 1, b: 'T' },
  { value: 'hbc', label: 'Hemoglobin C', k: 6, j: 0, b: 'A' },
  { value: 'stop', label: 'A stop', k: 6, j: 0, b: 'T' },
];

/** what a change does: { kind, kicker, badge, title, text } (the verdict card, verbatim from the spec) */
function verdict(m) {
  const orig = SEQ.slice(m.k * 3, m.k * 3 + 3);
  const next = orig.slice(0, m.j) + m.b + orig.slice(m.j + 1);
  const a0 = CODE[orig], a1 = CODE[next];
  const kicker = `Codon ${m.k} · ${orig} → ${next}`;
  if (a1 === a0) return { kind: 'silent', kicker, badge: 'yes', title: 'Silent', text: `Silent. ${orig}→${next} still means ${NAME[a0]}: several codons can stand for the same amino acid. The protein is unchanged.` };
  if (a1 === 'Stop') return { kind: 'stop', kicker, badge: 'no', title: 'Stop', text: `Stop codon. The ribosome halts here, so the chain ends after ${m.k - 1} amino acids instead of 146. No working beta-globin can be made from this copy of the gene.` };
  if (m.k === 6 && next === 'GTG') return { kind: 'sickle', kicker, badge: 'no', title: 'The sickle-cell mutation', text: 'This is the sickle-cell mutation. Valine, a hydrophobic amino acid, replaces glutamic acid, a charged one, on the protein’s surface. When oxygen is low, hemoglobin changes shape, and the valine fits a hydrophobic pocket on the next molecule; the molecules stack into long fibers that bend red blood cells into rigid sickles. The disease develops mainly when both copies of the gene, one from each parent, carry this change.' };
  if (m.k === 6 && next === 'AAG') return { kind: 'hbc', kicker, badge: 'partial', title: 'Hemoglobin C', text: 'Same position, another real variant: lysine instead of glutamic acid. This is hemoglobin C. Lysine is charged (positively, where glutamic acid is negative), not hydrophobic, so hemoglobin C does not form sickle fibers. It is less soluble than normal hemoglobin, though, and can form crystals inside red cells. One copy causes no symptoms; two usually cause only mild anemia. Inherited together with the sickle-cell change from the other parent, it causes a form of sickle-cell disease (HbSC).' };
  return { kind: 'swap', kicker, badge: 'varies', title: 'One amino acid swapped', text: `One amino acid swapped: ${cap(NAME[a0])} → ${cap(NAME[a1])}. Whether this matters depends on where it sits in the folded protein and how different the new amino acid is. Many swaps like this are harmless; some are not.` };
}

// ================================================================ tones
const { MOL, CELL, PAPER } = F;
const set = (base, deep, core) => F.T(base, deep, core);
/** a tone set as { lit, sh, line, text }, for what is drawn from paths here */
const flat = (t, text = null) => ({ lit: t.base, sh: mix(t.base, t.deep, 0.7), line: t.core, text: text || F.textOn(t.core) });
const DNA = set(mix(MOL.ptA.base, CELL.nk.cyt.core, 0.5), mix(MOL.ptB.deep, CELL.nk.cyt.core, 0.25), mix(MOL.ptB.core, CELL.nk.nuc.deep, 0.3));
const RNA = set(mix(CELL.treg.nuc.base, CELL.treg.nuc.deep, 0.7), mix(CELL.treg.nuc.deep, CELL.treg.nuc.core, 0.4), CELL.treg.nuc.core);
/** a set taken toward the plate: what stands by while another row leads */
const back = (t, k) => set(mix(t.base, PAPER, k), mix(t.deep, PAPER, k), mix(t.core, PAPER, k * 0.35));
const DNA_BY = back(DNA, 0.66), RNA_BY = back(MOL.trna, 0.12), RNA_FAINT = back(MOL.trna, 0.6);
/** a letter tile's tone: its wash and shade, its contour and its letter's ink */
const tileTone = (t, { ink = INK.pen, type = INK.type, lw = 1.1 } = {}) => ({ lit: t.base, sh: mix(t.base, t.deep, 0.62), base: t.base, deep: t.deep, line: t.core, ink, type, lw });
const BY = F.inkAt('context');
const TILE = {
  dna: { subject: tileTone(DNA), context: tileTone(DNA_BY, { ink: BY, type: INK.type2, lw: 0.9 }) },
  rna: { subject: tileTone(RNA, { type: INK.white }), context: tileTone(RNA_BY, { ink: BY, type: INK.type2, lw: 0.9 }), faint: tileTone(RNA_FAINT, { ink: F.inkAt('faint'), type: INK.type3, lw: 0.9 }) },
  anti: { subject: tileTone(set(MOL.trna.deep, mix(MOL.trna.deep, MOL.trna.core, 0.6), MOL.trna.core)), context: tileTone(back(MOL.trna, 0.4), { ink: BY, type: INK.type3, lw: 0.9 }) },
};
const QUIET = mix(INK.type3, INK.type2, 0.4);   // the letters of a strand that is not being read
const CHANGED = { ...TILE.rna.subject, lw: 1.6 };
const RIBO = F.T(mix(MOL.ribo.deep, CELL.treg.cyt.base, 0.4), mix(MOL.ribo.deep, MOL.ribo.core, 0.4), MOL.ribo.core, mix(CELL.treg.nuc.paper, INK.paper, 0.5));
const POL = set(mix(MOL.fcr.base, MOL.fcr.deep, 0.12), mix(MOL.fcr.deep, MOL.fcr.core, 0.12), mix(MOL.fcr.core, INK.pen, 0.3));
const BETA = set(mix(CELL.rbc.nuc.base, CELL.rbc.nuc.deep, 0.5), mix(CELL.rbc.nuc.deep, CELL.rbc.nuc.core, 0.4), CELL.rbc.nuc.core);
const ALPHA = set(mix(CELL.rbc.cyt.base, PAPER, 0.36), mix(CELL.rbc.cyt.base, CELL.rbc.cyt.deep, 0.35), CELL.rbc.cyt.core);
const T = {
  // the classes: hydrophobic orange gold, charged blue (+ or − is the drawn sign), other green
  oily: F.ROLE.gold, pos: flat(CELL.killer.nuc), neg: flat(CELL.killer.nuc), other: flat(CELL.dc.nuc),
  rna: { text: F.textOn(RNA.base) }, ribo: { text: F.textOn(mix(MOL.ribo.core, INK.pen, 0.3)) }, pol: { text: F.textOn(POL.core) },
  rf: { text: F.textOn(MOL.factor.core) }, beta: { text: F.textOn(BETA.core) },
  // the window's two grounds, in the hues of the cell it looks into: its nucleus and its cytoplasm
  nuc: mix(CELL.mast.cyt.base, INK.paper, 0.62), nucLine: mix(CELL.mast.cyt.base, INK.paper, 0.55), cyt: mix(CELL.rbc.cyt.base, INK.paper, 0.88),
};
const fadeT = (r, t) => ({ lit: mix(r.lit, PAPER, t), sh: mix(r.sh, PAPER, t), line: mix(r.line, PAPER, t * 0.8), text: r.text });
const beadRole = (a) => T[aaClass(a)];
const RBC_TEXT = F.tone('rbc').text;

// ================================================================ parts drawn here
/**
 * A base's outline: rooted in its backbone at y0 by a neck, it widens to w and reaches h toward its partner (dir +1
 * down, −1 up). Its far end is shaped, d deep: A and G (purines, the longer ones) stand out, A as a point and G as a
 * round knob; T, U and C take them in, T/U as the notch and C as the socket. e draws the outline in from the right
 * and from below (the lit face).
 */
function baseD(x, y0, dir, ch, w, h, d, e = 0) {
  const s = 'AG'.includes(ch) ? 1 : -1, a = (w - e) / 2, q = (w / 2) * 0.6 - e / 2, sh = h * 0.24, r = w * 0.13, c = x - e / 2;
  const y1 = dir > 0 ? y0 : y0 - e * 0.5, hh = h * (1 + s * 0.05) - (dir > 0 ? e : e * 0.5);
  const X = (u) => fx(c + u), Y = (v) => fx(y1 + dir * v);
  let end;
  if ('GC'.includes(ch)) { const k = w * 0.27; end = `L${X(-k)},${Y(hh)}A${fx(k)},${fx(d)} 0 0 ${dir * s > 0 ? 0 : 1} ${X(k)},${Y(hh)}`; }
  else end = `L${X(-1.4)},${Y(hh + s * (d - 1))}Q${X(0)},${Y(hh + s * (d + 0.4))} ${X(1.4)},${Y(hh + s * (d - 1))}`;
  return `M${X(-q)},${Y(0)}C${X(-q - (a - q) * 0.12)},${Y(sh * 0.34)} ${X(-a)},${Y(sh * 0.42)} ${X(-a)},${Y(sh * 1.15)}V${Y(hh - r)}Q${X(-a)},${Y(hh)} ${X(-a + r)},${Y(hh)}${end}L${X(a - r)},${Y(hh)}Q${X(a)},${Y(hh)} ${X(a)},${Y(hh - r)}V${Y(sh * 1.15)}C${X(a)},${Y(sh * 0.42)} ${X(q + (a - q) * 0.12)},${Y(sh * 0.34)} ${X(q)},${Y(0)}Z`;
}
/**
 * Bases, each { x, y0, dir, ch, tone, w, h, d, size, letter, bold }: one contour, one shade and one wash for all of a
 * tone, then their letters (a base is its letter's ground). → the group; its first path is the contour
 */
function bases(p, list) {
  const grp = g(p), by = new Map();
  for (const b of list) { const k = b.tone; if (!by.has(k)) by.set(k, { ink: '', lit: '' }); const o = by.get(k), h = b.h ?? 32, d = b.d ?? b.w * 0.26, e = F.facet(b.w) * 0.8; o.ink += baseD(b.x, b.y0, b.dir, b.ch, b.w, h, d); o.lit += baseD(b.x, b.y0, b.dir, b.ch, b.w, h, d, e); }
  for (const [t, o] of by) {
    el('path', { d: o.ink, fill: t.ink, stroke: t.ink, 'stroke-width': fx(t.lw * 2), 'stroke-linejoin': 'round', transform: `translate(${fx(t.lw * 0.35)},${fx(t.lw * 0.4)})`, 'data-fk-ground': '' }, grp);
    el('path', { d: o.ink, fill: t.sh, 'data-fk-ground': '' }, grp);
    el('path', { d: o.lit, fill: t.lit, 'data-fk-ground': '' }, grp);
  }
  for (const b of list) {
    if (b.letter === false) continue;
    const h = b.h ?? 32, c = h * ('AG'.includes(b.ch) ? 0.51 : 0.415), size = b.size ?? 19, ink = b.type || b.tone.type;
    F.text(grp, b.x, b.y0 + b.dir * c + size * 0.35, b.ch, 'fk-head', { anchor: 'middle', fill: ink, attrs: { style: `fill:${ink};font-size:${size}px;letter-spacing:0;font-weight:${b.bold ? 720 : 580}` } });
  }
  return grp;
}
/**
 * A strand's backbone along the path d, th thick, in a tileTone. beads: [x, y] of its sugars, small swellings where
 * the bases are rooted; lap: the same path run a little further at its ends, so that it joins another without a seam
 */
function strand(p, d, tone, { th = 5.4, beads = [], br = 3.4, lap = d } = {}) {
  const grp = g(p), dots = beads.map(([x, y]) => F.ellipseD(x, y, br * 2.1, br)).join(''), o = { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, sh = { transform: `translate(${fx(tone.lw * 0.35)},${fx(tone.lw * 0.4)})` };
  if (dots) el('path', { d: dots, fill: tone.ink, stroke: tone.ink, 'stroke-width': fx(tone.lw * 1.9), ...sh }, grp);
  el('path', { d, ...o, stroke: tone.ink, 'stroke-width': fx(th + tone.lw * 1.9), ...sh }, grp);
  if (dots) el('path', { d: dots, fill: tone.base }, grp);
  el('path', { d: lap, ...o, stroke: tone.base, 'stroke-width': fx(th) }, grp);
  el('path', { d: lap, ...o, stroke: mix(tone.base, INK.paper, 0.3), 'stroke-width': fx(th * 0.26), transform: `translate(0,${fx(-th * 0.17)})` }, grp);
  return grp;
}
/** the guide's break mark ("//": more of it this way), across a strand at (x, y) */
function breakMark(p, x, y) {
  for (const dx of [-2.6, 2.6]) el('line', { x1: fx(x + dx - 2.6), y1: fx(y + 6), x2: fx(x + dx + 2.6), y2: fx(y - 6), stroke: INK.type3, 'stroke-width': 1.3, 'stroke-linecap': 'round' }, p);
}
/**
 * One end of the stretch that is laid flat to be read: beyond xJ its two backbones (at yA over yB) swing together and
 * run on as the double helix. side: −1 its left end, +1 its right (the same turned half round, as a helix may be).
 */
function helixEnd(p, { xJ, yA, yB, side, tone, len = 150 }) {
  const grp = g(p, { 'data-fk-ground': '' }), A = 13, L = 46, ym = (yA + yB) / 2, xc = xJ + side * 27, out = side > 0;
  // the helix ends where its strands cross, the one in front falling away from the other: there they part
  const n = Math.max(1, Math.round(len / L)), dx = L * (n + 0.1605), t = (q) => ({ base: q, deep: tone.deep, core: tone.line, paper: mix(q, PAPER, 0.8) });
  const em = tone.ink === INK.pen ? 'subject' : 'context', up = (c) => (em === 'subject' ? c : mix(c, tone.deep, 0.25));
  const h = F.dnaHelix(grp, { x0: xc + side * dx, x1: xc + side * dx + dx, y: ym + side * 0.397 * A, amp: A, period: L, bw: 5.6, emph: em, ang: out ? 180 : 0, front: t(up(tone.base)), back: t(up(mix(tone.base, tone.deep, 0.35))) });
  // its pairs in the strand's own two values, as the gene's bases are: along here no base is told from another
  for (const n of [...h.grp.children]) if (n.getAttribute('fill') === 'none') n.remove();
  const rungs = (a, b, stroke, w) => h.grp.insertBefore(el('path', { d: h.pairs.map((q) => `M${fx(q.x)},${fx(mix2(q, a))}V${fx(mix2(q, b))}`).join(''), fill: 'none', stroke, 'stroke-width': w }), h.grp.lastChild);
  rungs(0, 1, tone.ink, 4.6); rungs(0, 0.5, tone.lit, 3.1); rungs(0.5, 1, tone.sh, 3.1);
  const arm = (y, from, lap) => { const sg = Math.sign(y - ym), x0 = xc + side * from, y0 = ym - sg * from * 1.6; return `M${fx(x0)},${fx(y0)}C${fx(x0 - side * (8 + from))},${fx(y0 + sg * (13 + from * 1.6))} ${fx(xJ + side * 13)},${fx(y)} ${fx(xJ)},${fx(y)}H${fx(xJ - side * lap)}`; };
  for (const [y, from] of out ? [[yB, 0], [yA, 4]] : [[yA, 0], [yB, 4]]) strand(grp, arm(y, from, 0), tone, { lap: arm(y, from + 3, 9) });
  return grp;
}
/** a release factor's upper edge, cut to the stop codon it reads: the partners' ends of baseD(), as points from left to right */
function stopTip(codon, { cx, y, pitch, w, d }) {
  const out = [];
  [...codon].forEach((ch, j) => {
    const x = cx + (j - 1) * pitch, s = 'AG'.includes(ch) ? 1 : -1, k = w * 0.27;
    out.push([x - w / 2, y + s * 1.6]);
    if ('GC'.includes(ch)) for (let i = 0; i <= 8; i++) { const a = Math.PI * (1 - i / 8); out.push([x + Math.cos(a) * k, y + s * (1.6 + Math.sin(a) * d)]); }
    else out.push([x, y + s * (1.6 + d)]);
    out.push([x + w / 2, y + s * 1.6]);
  });
  return out;
}
/**
 * Amino acids, each { x, y, r, aa }, told by class: hydrophobic a round ochre bead, charged a round blue bead with a
 * drawn + or −, other a green rounded square. One set of paths for each class. fade: toward the plate
 */
function beadRow(p, list, { fade = 0 } = {}) {
  const grp = g(p), ink = fade ? F.inkAt(Math.max(0.26, 1 - fade)) : INK.pen, one = (b, k, dx, dy) => (aaClass(b.aa) === 'other' ? F.shapeD('square', b.x + dx * b.r, b.y + dy * b.r, b.r * 1.02 * k) : F.circleD(b.x + dx * b.r, b.y + dy * b.r, b.r * k));
  const all = (l, k = 1, dx = 0, dy = 0) => l.map((b) => one(b, k, dx, dy)).join('');
  const lw = Math.max(0.8, Math.min(1.3, list[0].r * 0.11));
  el('path', { d: all(list), fill: ink, stroke: ink, 'stroke-width': fx(lw * 1.9), 'stroke-linejoin': 'round', transform: `translate(${fx(lw * 0.4)},${fx(lw * 0.45)})` }, grp);
  for (const c of ['oily', 'charged', 'other']) {
    const l = list.filter((b) => { const q = aaClass(b.aa); return c === 'charged' ? q === 'pos' || q === 'neg' : q === c; });
    if (!l.length) continue;
    const t = c === 'charged' ? T.pos : T[c], q = fade ? fadeT(t, fade) : t;
    el('path', { d: all(l), fill: q.sh }, grp);
    el('path', { d: all(l, 0.84, -0.1, -0.11), fill: q.lit }, grp);
    if (c === 'charged') {
      const d = l.map((b) => { const s = b.r * 0.5; return `M${fx(b.x - s)},${fx(b.y)}H${fx(b.x + s)}${aaClass(b.aa) === 'pos' ? `M${fx(b.x)},${fx(b.y - s)}V${fx(b.y + s)}` : ''}`; }).join('');
      el('path', { d, fill: 'none', stroke: fade ? mix(INK.white, PAPER, fade) : INK.white, 'stroke-width': fx(Math.max(1.3, l[0].r * 0.24)), 'stroke-linecap': 'round' }, grp);
    }
  }
  return grp;
}
const bead = (p, x, y, r, aa, o) => beadRow(p, [{ x, y, r, aa }], o);
/** the chain's own backbone through its amino acids */
function thread(p, d, w = 3, { fade = 0 } = {}) {
  const c = mix(MOL.self.deep, PAPER, fade), grp = g(p);
  el('path', { d, fill: 'none', stroke: fade ? BY : INK.pen, 'stroke-width': fx(w + 1.4), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, grp);
  el('path', { d, fill: 'none', stroke: mix(c, PAPER, 0.35), 'stroke-width': fx(w), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, grp);
  return grp;
}
function arrow(p, x0, x1, y, col = INK.type2) { return F.arrow(p, [[x0, y], [x1, y]], { color: col, w: 1.5, head: 8 }); }

// ---- hemoglobin, in units of a 50th of its radius: each chain a globin fold of an uneven body and two of its helices in
// front; the two α chains meet behind the β pair, so that the molecule is closed at its middle
const HB = { u: 50, beta: [28, 0], alpha: [0, -28], spot: 60, kr: 10, pocket: [-51.5, 0, 12.4] };
const FOLDS = {
  beta: [[[-23, -6], [-20, -22], [-6, -31], [10, -30], [22, -19], [26.5, -3], [24, 13], [14, 27], [-2, 32], [-17, 25], [-25, 10]], [[-16, -15], [-6, -22], [8, -11], [18, 3], [16, 12], [6, 11], [-6, 0], [-17, -7]], [[-19, 10], [-6, 6], [8, 15], [12, 24], [1, 30], [-13, 25]]],
  alpha: [[[-30, 3], [-28, -13], [-15, -25], [3, -27], [19, -22], [30, -8], [29, 12], [17, 28], [-2, 33], [-20, 27]], [[-24, -1], [-21, -14], [-9, -21], [2, -17], [0, -7], [-11, -2]], [[3, -11], [9, -21], [20, -15], [25, -3], [16, 4], [6, -3]]],
};
/** a lobe's outline with a round bite c = [x, y, r] taken out of its edge */
function bitten(pts, [cx, cy, r]) {
  const poly = F.I.flat(F.PAINT.lump(pts), 8), n = poly.length, inn = poly.map(([x, y]) => Math.hypot(x - cx, y - cy) < r);
  const s = inn.findIndex((v, i) => !v && inn[(i + 1) % n]); let run = 0; while (inn[(s + 1 + run) % n]) run++;
  const A = poly[s], B = poly[(s + 1 + run) % n], a0 = Math.atan2(A[1] - cy, A[0] - cx); let da = Math.atan2(B[1] - cy, B[0] - cx) - a0;
  while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
  if (Math.cos(a0 + da / 2) < 0) da -= Math.sign(da) * 2 * Math.PI;
  const arc = Array.from({ length: 11 }, (_, i) => [cx + r * Math.cos(a0 + (da * i) / 10), cy + r * Math.sin(a0 + (da * i) / 10)]);
  return F.polyD([...Array.from({ length: n - run - 1 }, (_, i) => poly[(s + 2 + run + i) % n]), ...arc], true);
}
let hbParts = null;
function hbShapes() {
  if (hbParts) return hbParts;
  const { hand, lump } = F.PAINT, at = ([cx, cy], pts, f = 1) => pts.map(([x, y]) => [f * (cx + x), f * (cy + y)]);
  const lobe = (id, c, folds, pale, f) => folds.map((pts, i) => ({ ...hand(`${id}${i}`, 'cyt', lump(at(c, pts, f)), { at: [f * c[0], f * c[1]], glint: i === 0, depth: i ? 3.4 : 7 }), set: i ? pale : null }));
  const left = lobe('hbBl', HB.beta, FOLDS.beta, 'pale', -1);
  const holed = { ...hand('hbBp', 'cyt', bitten(at(HB.beta, FOLDS.beta[0], -1), HB.pocket), { at: [-28, 0], glint: true, depth: 6 }), set: null };
  return (hbParts = { alpha: [...lobe('hbAt', HB.alpha, FOLDS.alpha, 'pale', 1), ...lobe('hbAb', HB.alpha, FOLDS.alpha, 'pale', -1)], right: lobe('hbBr', HB.beta, FOLDS.beta, 'pale', 1), left, holed: [holed, left[2]] });
}
/**
 * Hemoglobin seen whole: four chains as folded lobes, α above and below (pale), β left and right (deep).
 * The right β carries the residue at position 6 (spot) on its outer edge; the left β has the hydrophobic pocket, lined
 * with ochre, that a valine there can fill. → { grp, alpha, beta, spot, spotR, pocketAt, betaR }
 */
function hemoglobin(p, { cx, cy, r, spot = 'Glu', pocket = true, fade = 0 }) {
  const grp = g(p), k = r / HB.u, S = hbShapes(), X = (u) => cx + u * k, emph = fade ? 0.42 : 1, kr = HB.kr * k;
  const lay = (parts, t, id) => F.put(g(grp), F.PAINT.paintParts(parts, { k, level: 'M', paint: 'M', emph, id, node: grp, tones: (q) => (q.set ? set(mix(t.base, t.paper, 0.13), mix(t.deep, t.paper, 0.08), t.core) : t) }), { transform: `translate(${fx(cx)} ${fx(cy)}) scale(${k.toFixed(3)})` });
  const alpha = lay(S.alpha, ALPHA, 'hbA');
  if (spot) el('path', { d: `M${fx(X(50))},${fx(cy)}H${fx(X(HB.spot))}`, stroke: fade ? BY : INK.pen, 'stroke-width': fx(Math.max(2.4, 5 * k)) }, grp);
  const beta = lay(pocket ? [...S.holed, ...S.right] : [...S.left, ...S.right], BETA, 'hbB');
  if (pocket) { const [px, py, pr] = HB.pocket, q = fade ? fadeT(T.oily, fade) : T.oily; for (const a of [-52, 0, 52]) { const t = (a * Math.PI) / 180; F.dot(grp, X(px + (pr + 3.2) * Math.cos(t)), cy + (py + (pr + 3.2) * Math.sin(t)) * k, Math.max(1.9, 2.5 * k), q); } }
  if (spot) bead(grp, X(HB.spot), cy, kr, spot, { fade });
  return { grp, alpha, beta, spot: [X(HB.spot), cy], spotR: kr, pocketAt: [X(HB.pocket[0]), cy, HB.pocket[2] * k], betaR: [X(28), cy] };
}
/**
 * hemoglobin molecules in a row from cx0, no two at one angle: joined knob in pocket, a fiber that bends as it grows;
 * or apart, each free to turn. Their spots and centres are given as they stand
 */
function molecules(p, { cx0, cy, r, n, spot, joined, fade = 0 }) {
  const mols = [], k = r / HB.u, tilt = joined ? (i) => (i - (n - 1) / 2) * 5.5 : (i) => [-9, 7][i % 2], from = (c, u, deg) => F.polar(c[0], c[1], u * k, deg);
  let c = [cx0, cy + r * 0.05];
  for (let i = 0; i < n; i++) {
    const a = tilt(i), grp = g(p, { transform: `rotate(${fx(a)} ${fx(c[0])} ${fx(c[1])})` }), m = hemoglobin(grp, { cx: c[0], cy: c[1], r, spot, fade });
    m.spot = from(c, HB.spot, a); m.cx = c[0]; mols.push(m);
    // the next one: its pocket on this one's residue, or clear of it
    c = joined ? from(from(m.spot, -HB.kr * 0.1, a), -HB.pocket[0], tilt(i + 1)) : [m.spot[0] + (-HB.pocket[0] + HB.kr * 3.2) * k, cy - r * 0.06];
  }
  return mols;
}
/** the folded beta chain: the chain wound into a globule, its hydrophobic amino acids inside, its charged ones at the edge */
function foldedChain(p, { cx, cy, r, fade = 0, seed = 4 }) {
  const grp = g(p), n = r >= 70 ? 44 : r >= 50 ? 36 : 28;
  const pale = set(mix(BETA.base, PAPER, 0.52), mix(BETA.deep, PAPER, 0.42), BETA.core);
  const f = F.foldedProtein(grp, { x: cx, y: cy, r, n, seed, role: pale, beads: false, emph: fade ? 1 - fade : 1 });
  // the runs spread to the outline, so that the chain's outer amino acids lie at the surface
  const pts = f.pts.map(([x, y]) => [cx + (x - cx) * 1.1, cy + (y - cy) * 1.12]);
  let near = Infinity; for (let i = 0; i < pts.length; i++) for (let j = 0; j < i; j++) near = Math.min(near, Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]));
  const br = Math.max(3.6, Math.min(r * 0.092, near * 0.47)); let q = 0;
  thread(grp, F.I.toD(F.I.spline(pts, false, 0.5), 1), Math.max(1.4, br * 0.36), { fade });
  beadRow(grp, pts.map(([x, y]) => { const out = Math.hypot((x - cx) / f.rx, (y - cy) / f.ry) > 0.62; return { x, y, r: br, aa: out ? ['Lys', 'Glu', 'Glu', 'Lys', 'Thr'][q++ % 5] : 'Leu' }; }), { fade });
  return grp;
}
/** a developing red cell (bone marrow): the red cell's tone, still with a nucleus */
function devRedCell(p, { x, y, r }) {
  const at = [-0.08, -0.05], k = 0.45;
  const c = F.shapedCell(p, { x, y, r, shape: (a) => r * (1 + 0.014 * Math.sin(2 * a + 0.8) + 0.012 * Math.sin(3 * a + 2)), entity: 'rbc', nucleus: { at, r: k, style: 'coarse', entity: 'mast', nucleoli: 0 }, seed: 3 });
  return { grp: c.grp, nuc: [x + at[0] * r, y + at[1] * r, k * r] };
}
/** a sickled red cell: a rigid crescent, the fibers that bend it running its length */
function sickleCell(p, { x, y, r, ang = -14 }) {
  const a = (ang * Math.PI) / 180, M = ([u, v]) => [(u * Math.cos(a) - v * Math.sin(a)) * r, (u * Math.sin(a) + v * Math.cos(a)) * r];
  const c = F.shapedCell(p, { x, y, r: r * 0.8, shape: [[-1.04, 0.3], [-0.86, -0.06], [-0.5, -0.4], [0, -0.55], [0.5, -0.42], [0.86, -0.1], [1.04, 0.24], [0.7, 0.13], [0.34, 0], [0, -0.03], [-0.36, 0.02], [-0.72, 0.17]].map(M), entity: 'rbc', nucleus: false, tension: 0.46 });
  const L = (s, k) => F.I.stroke(F.I.spline([[-0.86 * s, 0.13 - k * 0.7], [-0.44 * s, -0.09 - k * 0.92], [0.01, -0.12 - k], [0.45 * s, -0.11 - k * 0.92], [0.86 * s, 0.07 - k * 0.7]].map(M), false, 0.5), 1.5, 0.5, null, 1);
  el('path', { d: [[0.98, 0], [0.94, 0.1], [0.86, 0.2], [0.72, 0.3]].map(([s, k]) => L(s, k)).join(''), fill: BETA.core, transform: `translate(${fx(x)} ${fx(y)})` }, c.grp);
  return c.grp;
}

/**
 * A nuclear pore cut through, at a size where its parts read: on either side the three rings that hold the envelope
 * open, the inner one reaching farther into the channel; the ring's far side behind them; filaments hanging into the
 * cytoplasm; and in the nucleus the basket, its filaments gathered by a small ring. (x, y) the channel's middle, W its
 * width, th the envelope's; the nucleus is above
 */
function porePart(p, { x, y, W, th }) {
  const grp = g(p, { 'data-fk-ground': '' }), h = th / 2, c = MOL.linker, ink = mix(c.core, INK.pen, 0.35), deep = h + W * 0.66, dr = W * 0.17;
  const back = { lit: mix(c.paper, c.base, 0.12), sh: mix(c.paper, c.base, 0.3), line: mix(c.deep, PAPER, 0.35) }, front = { lit: mix(c.paper, c.base, 0.5), sh: mix(c.base, c.deep, 0.25), line: ink };
  const X = (u) => x + u * W, thin = (d, col, w) => el('path', { d, fill: 'none', stroke: col, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, grp);
  // a filament of the basket from u on the ring to its place on the small ring; of the cytoplasm, a loose one
  const strut = (u) => `M${fx(X(u))},${fx(y - h - 1)}C${fx(X(u * 1.12))},${fx(y - h - W * 0.24)} ${fx(X(u * 0.8))},${fx(y - deep + W * 0.16)} ${fx(X(u * 0.36))},${fx(y - deep)}`;
  const loose = (u, l, s) => `M${fx(X(u))},${fx(y + h + 2)}q${fx(s * 2.6)},${fx(l * 0.4)} ${fx(s * 0.6)},${fx(l * 0.62)}t${fx(s * 1.4)},${fx(l * 0.38)}`;
  thin([-0.2, 0.17].map(strut).join('') + [[-0.17, 8, 1], [0.2, 9, -1]].map((q) => loose(...q)).join(''), back.line, 0.9);
  const lobes = (list, t, lw) => { const d = list.map(([u, v, a, b]) => F.ellipseD(X(u), y + v, a * W, b)); el('path', { d: d.join(''), fill: t.line, stroke: t.line, 'stroke-width': fx(lw * 2) }, grp); el('path', { d: d.join(''), fill: t.sh }, grp); el('path', { d: list.map(([u, v, a, b]) => F.ellipseD(X(u) - a * W * 0.12, y + v - b * 0.14, a * W * 0.78, b * 0.74)).join(''), fill: t.lit }, grp); };
  lobes([-0.22, 0, 0.22].flatMap((u) => [[u, -h * 0.72, 0.115, h * 0.42], [u, h * 0.72, 0.115, h * 0.42]]), back, 0.45);
  thin([-0.44, -0.33, 0.31, 0.43].map(strut).join('') + [[-0.46, 12, -1], [-0.34, 9, 1], [0.35, 11, 1], [0.47, 9, -1]].map((q) => loose(...q)).join(''), ink, 1.05);
  for (const s of [-1, 1]) lobes([[s * 0.46, h * 0.98, 0.135, h * 0.5], [s * 0.46, -h * 0.98, 0.135, h * 0.5], [s * 0.4, 0, 0.125, h * 0.62]], front, 0.55);
  hoop(grp, F.ellipseD(x, y - deep, dr, dr * 0.42));
  return grp;
}
/** the small ring that gathers the basket's filaments, along d */
function hoop(p, d) {
  const c = MOL.linker;
  for (const [col, w] of [[mix(c.core, INK.pen, 0.35), 3.4], [mix(c.paper, c.base, 0.5), 1.7]]) el('path', { d, fill: 'none', stroke: col, 'stroke-width': w, 'data-fk-ground': '' }, p);
}
/** its near half, over a strand that passes through it: porePart()'s x, y, W and th */
const hoopFront = (p, { x, y, W, th }) => { const r = W * 0.17, yy = y - th / 2 - W * 0.66; hoop(p, `M${fx(x - r)},${fx(yy)}A${fx(r)},${fx(r * 0.42)} 0 0 0 ${fx(x + r)},${fx(yy)}`); };

// ================================================================== layouts
// Desktop: all nine codons in the window, row names in its left margin, the coding tiles are the
// sandbox's control. Tablet: a five-codon window; compact: three. Both pan the window to what is
// working, and carry the whole sequence in a strip under the band (the sandbox's control there).
const LAYOUTS = { desktop: { w: 1152, h: 760 }, tablet: { w: 600, h: 966 }, compact: { w: 328, h: 990 } };
const BASE = { H: 32, lift: 60 };
// The window looks at four heights (`views`): `gene`, the DNA over the envelope; `copy`, higher, where the
// polymerase works in the nucleus; and from step 3 on lower: the idle nucleus shrinks and the busy cytoplasm
// grows, with room under the pore for the message to come out (`exit`), then for the ribosome (`work`). The envelope moves from one to the next (E.shell); every other row is drawn where its view has it.
// yC and yR: the backbones of the coding strand and of the copy in the nucleus; yM: of the message in the cytoplasm.
// strip: `per` codons to a row, its tiles a thumb wide (pad × tall, pitch apart); lead: the start codon, which is
// locked, has the first row to itself and leaves the place beside it to the amino acids' key.
const GEO = {
  desktop: { ...BASE, tile: 32, pitch: 33, cgap: 9, X0: 146, K: 9, size: 19, bead: 13, hS: 26, yNum: 62, win: [12, 40, 1128, 476], pore: 1080, pw: 44, band: [526, 760], strip: null, more: 18,
    views: { gene: { yC: 126, yR: 250, yEnv: 250, yM: 306 }, copy: { yC: 178, yR: 314, yEnv: 430, yM: 480 }, exit: { yC: 84, yR: 200, yEnv: 226, yM: 306 }, work: { yC: 84, yR: 200, yEnv: 226, yM: 286 } }, beadY: 446, codeY: 490 },
  tablet: { ...BASE, tile: 30, pitch: 32, cgap: 9, X0: 34, K: 5, size: 18, bead: 12, hS: 24, yNum: 62, win: [8, 40, 584, 494], pore: 538, pw: 38, band: [540, 728], more: 22, strip: { y: 754, per: 3, pad: 50, pitch: 56, cgap: 30, tall: 40, rowH: 66, ay: 58 },
    views: { gene: { yC: 124, yR: 250, yEnv: 288, yM: 334 }, copy: { yC: 166, yR: 300, yEnv: 430, yM: 482 }, exit: { yC: 88, yR: 206, yEnv: 234, yM: 316 }, work: { yC: 88, yR: 206, yEnv: 234, yM: 296 } }, beadY: 466, codeY: 506 },
  compact: { ...BASE, tile: 27, pitch: 29, cgap: 10, X0: 24, K: 3, size: 17, bead: 11, hS: 18, yNum: 55, win: [4, 40, 320, 420], pore: 280, pw: 32, band: [466, 622], more: 19, strip: { y: 652, per: 2, lead: true, pad: 44, pitch: 50, cgap: 24, tall: 40, rowH: 64, ay: 57 },
    views: { gene: { yC: 120, yR: 244, yEnv: 278, yM: 320 }, copy: { yC: 148, yR: 278, yEnv: 415, yM: 457 }, exit: { yC: 74, yR: 190, yEnv: 220, yM: 300 }, work: { yC: 74, yR: 190, yEnv: 204, yM: 262 } }, beadY: 396, codeY: 432 },
};
const VIEW = ['gene', 'copy', 'exit', 'work', 'work', 'work'];   // each step's
/** a layout's geometry in one of its views */
const seen = (P, v) => { const V = P.views[v]; return { ...P, ...V, yT: V.yC + 2 * P.H + 6, yL: V.yC - P.lift }; };

/** the column grid, with codon k0 first in the window */
function grid(P, k0 = 0) {
  const { tile, pitch, cgap, X0 } = P;
  const cw = 2 * pitch + tile, cp = cw + cgap;
  return {
    k0, k1: Math.min(8, k0 + P.K - 1), cw, cp, tile, pitch, base: tile - 3,
    x: (i) => X0 + (Math.floor(i / 3) - k0) * cp + (i % 3) * pitch + tile / 2,
    cx: (k) => X0 + (k - k0) * cp + cw / 2,
    l: (i) => X0 + (Math.floor(i / 3) - k0) * cp + (i % 3) * pitch,
  };
}
// the window's first codon in each state (desktop shows all nine)
const K0 = {
  tablet: { s1: 0, s2: 3, s3: 0, s4: 4, s5: 4 },
  compact: { s1: 0, s2: 3, s3: 0, s4: 6, s5: 6 },
};
const k0Of = (P, s) => (P.K === 9 ? 0 : K0[P.name][s]);
const sandK0 = (P, k) => (P.K === 9 ? 0 : P.K === 5 ? clamp(k - 2, 0, 4) : clamp(k - 1, 0, 6));

// transcription in step 2: the polymerase holds codons 4–7 open; the copy so far is bases 0–22;
// its newest eight (15–22) sit on the template, base 23 is arriving, and 0–14 hang in their own lane
const BUB = { i0: 12, i1: 23, hy0: 15, hy1: 22, next: 23, lane1: 14 };
const RIBO_AT = { P: 7, A: 8 };
const ROOT = 3;   // px from a backbone's middle to its bases' roots

// ================================================================ the figure
export default async function mount(fig, ctx) {
  const { gsap } = ctx;
  injectCSS();
  let stepper = null, st = null;
  let E = null;               // the drawn scene (refilled by draw)
  let P = null;               // the current layout's geometry, in the view being drawn
  let mut = null;             // the sandbox's change: { k, j, b, i }
  let stepIndex = -1;
  let mutTl = null;
  let open = null;            // the tile whose choices are open: { i }
  let idle = null;            // the drawing of the layers that wait
  const live = () => stepIndex === 5;

  ctx.track({ pause() { mutTl?.progress(1); }, resume() {}, stop() { mutTl?.kill(); mutTl = null; } });

  const names = F.namer(ctx, {
    order: () => (stepIndex === 5 ? ['column', 'aa', 'trna', 'rf', 'hb', 'cell'] : ['dna', 'pol', 'mrna', 'ribosome', 'trna', 'aa', 'fold', 'hb', 'cell']),
    onChange: (rec) => {
      if (E?.riboName) F.setAlpha(E.riboName, rec?.kind === 'ribosome' ? 0 : 1);   // a phone: the ribosome's card opens on its name's line
      if (E?.polName) F.setAlpha(E.polName, rec?.kind === 'pol' ? 0 : 1);          // the polymerase's card has its name
      if (rec?.seat) seat(rec);
    },
  });
  /**
   * a card with a place of its own, `seat`: (its ring's box, its width) → [x, y, the x of its line], goes there from where the namer
   * put it, with a line to its ring if they are apart, level or (from under it) upright; `frame`: the ring's box, where the part's own will not do
   */
  function seat(rec) {
    const cardG = st.root.querySelector(`.fk-card[data-fk-for="${rec.id}"]`), plate = cardG?.querySelector('.fk-card-plate'), body = cardG?.querySelector(':scope > g');
    if (!body) return;
    if (rec.frame) { const [x0, y0, x1, y1] = rec.frame; cardG.firstElementChild.replaceWith(el('rect', { x: fx(x0), y: fx(y0), width: fx(x1 - x0), height: fx(y1 - y0), rx: 6, fill: 'none', stroke: INK.type, 'stroke-width': 1.5 })); }
    const [x, y, w] = ['x', 'y', 'width'].map((k) => +plate.getAttribute(k)), q = cardG.firstElementChild.getBBox(), [nx, ny, lx] = rec.seat(q, w);
    plate.setAttribute('x', fx(nx)); plate.setAttribute('y', fx(ny));
    body.setAttribute('transform', `translate(${fx(nx - x)},${fx(ny - y)}) ${body.getAttribute('transform')}`);
    cardG.querySelector('.fk-lead')?.remove();
    if (lx != null) F.leader(cardG, [[lx, ny], [lx, q.y + q.height]], { dot: false });
    else if (nx - q.x - q.width > 14) F.leader(cardG, [[nx, ny + 22], [q.x + q.width, ny + 22]], { dot: false });
  }
  const nm = (node, kind, name, gloss, fill = INK.type, keepOut = null) => (node ? names.add(node, { kind, name, gloss, fill, ...(keepOut ? { keepOut } : {}) }) : null);

  // ---------------------------------------------------------------- shared drawing helpers
  /**
   * the ribosome over codons k and k + 1, the same size in every state: the small subunit down to just under the
   * anticodons, the large one a cup under them as deep as the amino acids hang
   */
  function riboAt(p, G, k, { emph = 'subject', open = 0, y = P.yM, yBot = null, rim = P.K === 9 ? 16 : P.K === 5 ? 14 : 7, bulge = P.K === 9 ? 12 : P.K === 5 ? 10 : 0 } = {}) {
    const cgap = G.cp - G.cw, W = seen(P, 'work');
    return F.ribosome(p, { cx: (G.cx(k) + G.cx(k + 1)) / 2, y, hw: G.cw + cgap / 2 + (P.K === 3 ? 4 : 5), hS: P.hS, ySplit: y + 3 + 2 * P.H + 6, yRim: y + 3 + P.H + 17, yBot: yBot ?? y + W.codeY - 21 - W.yM, rim, bulge, tone: RIBO, open, emph });
  }
  /** the ribosome waiting for a message: its subunits apart, under the envelope */
  const idleRibo = (p, G, k, o = {}) => riboAt(p, G, k, { emph: 'context', open: 6, ...o });
  /** a tRNA under codon k: its anticodon's bases point up into the codon's (the same fit), its far end holds the bead */
  function trnaAt(p, G, k, ac, { quiet = false } = {}) {
    const grp = g(p), y0 = P.yM + 3 + 2 * P.H;
    const tone = TILE.anti[quiet ? 'context' : 'subject'], x = [-1, 0, 1].map((j) => G.cx(k) + j * G.pitch);
    F.trna(grp, { cx: G.cx(k), y0: y0 + 3, y1: P.beadY - P.bead * 0.6, w: G.cw * 0.5, stem: P.K === 3 ? 17 : 22, bases: false, emph: quiet ? 'context' : 'subject' });
    strand(grp, `M${fx(x[0] - G.base * 0.36)},${y0 + ROOT}H${fx(x[2] + G.base * 0.36)}`, tone, { beads: x.map((q) => [q, y0 + ROOT + 1.6]) });
    bases(grp, [...ac].map((ch, j) => ({ x: G.cx(k) + (j - 1) * G.pitch, y0, dir: -1, ch, w: G.base, h: P.H, tone, size: P.size - 2 })));
    return grp;
  }
  /** a release factor in the tRNA's place: its tip fits the stop codon where an anticodon would, its arm ends empty */
  function factorAt(p, G, k, codon) {
    const y = P.yM + 3 + P.H, d = G.base * 0.26;
    return F.releaseFactor(p, { cx: G.cx(k), y0: y + 9, y1: P.beadY + P.bead * 0.7, w: G.cw + 2, stem: P.K === 3 ? 22 : 28, tip: stopTip(codon, { cx: G.cx(k), y: y + 0.6, pitch: G.pitch, w: G.base, d }) });
  }
  /** the pore's name, beside it in the nucleus (above) or the cytoplasm (below) */
  function poreName(lab, { below = false, y = P.yEnv + (below ? 28 : -22) } = {}) {
    const x = P.pore - P.pw / 2 - (P.K === 3 ? 8 : 13);
    return F.label(lab, { x, y, name: 'Pore', anchor: 'end', ...(below ? { to: [P.pore - P.pw * 0.46, P.yEnv + 6], from: [x + 3, y - 12] } : { to: [P.pore - P.pw * 0.38, P.yEnv - 8] }) });
  }
  /** the DNA rows: coding strand (top, bases hang down) and template (bottom, bases point up), closing into the double helix at the gene's two ends */
  function dnaRows(a, G, o) {
    const { seq = SEQ, emph = 'context', bubble = null, changed = -1, cInk = null, tInk = null, buttons = false, lead = false } = o;
    const tc = TILE.dna[emph], tDeep = { ...TILE.dna.subject, lw: 1.5 };
    const i0 = G.k0 * 3, i1 = G.k1 * 3 + 2, off = ROOT;
    const out = { coding: [], lifted: [] };
    const grp = g(a), helix = { yA: P.yC, yB: P.yT, tone: tc };
    // where the margin has room the helix is seen; on a narrow stage the two strands stop at a break mark
    let xa = P.win[0] - 10, xb = P.win[0] + P.win[2] + 10;
    const ends = [];
    const end = (x, side) => { if (side < 0 ? x - P.win[0] > 40 : P.win[0] + P.win[2] - x > 30) ends.push({ ...helix, xJ: x, side }); else for (const y of [P.yC, P.yT]) breakMark(grp, x + side * 9, y); return x; };
    if (G.k0 === 0) xa = end(G.l(0) - 5, -1);
    if (G.k1 === 8) xb = end(G.l(26) + P.tile + 5, 1);
    const all = Array.from({ length: i1 - i0 + 1 }, (_, q) => i0 + q), inB = (i) => bubble && i >= bubble.i0 && i <= bubble.i1;
    const row = (y, side, list) => list.map((i) => [G.x(i), y + side * 1.6]);
    strand(grp, `M${fx(xa)},${P.yT}H${fx(xb)}`, tc, { beads: row(P.yT, 1, all) });
    if (bubble) {
      const b0 = G.l(bubble.i0) - 4, b1 = G.l(bubble.i1) + P.tile + 4;
      strand(grp, `M${fx(xa)},${P.yC}H${fx(b0 - 20)}C${fx(b0 - 6)},${P.yC} ${fx(b0 - 14)},${P.yL} ${fx(b0)},${P.yL}H${fx(b1)}C${fx(b1 + 14)},${P.yL} ${fx(b1 + 6)},${P.yC} ${fx(b1 + 20)},${P.yC}H${fx(xb)}`, tc, { beads: [...row(P.yC, -1, all.filter((i) => !inB(i))), ...row(P.yL, -1, all.filter(inB))] });
    } else strand(grp, `M${fx(xa)},${P.yC}H${fx(xb)}`, tc, { beads: row(P.yC, -1, all) });
    for (const o2 of ends) helixEnd(grp, o2);
    const B = (i, ch, y0, dir, o2 = {}) => ({ x: G.x(i), y0, dir, ch, w: G.base, h: P.H, tone: i === changed ? tDeep : tc, size: P.size, bold: i === changed, ...o2 });
    bases(grp, all.map((i) => B(i, COMP[seq[i]], P.yT - off, -1, { type: i === changed ? null : tInk })));
    const code = (i) => B(i, seq[i], (inB(i) ? P.yL : P.yC) + off, 1, { type: i === changed ? null : cInk, ...(lead ? { tone: TILE.dna.subject } : {}) });
    if (buttons) for (const i of all) { out.coding[i] = bases(grp, [code(i)]); out.coding[i].classList.add('g2p-base'); }
    else { bases(grp, all.filter((i) => !inB(i)).map(code)); if (bubble) out.lifted.push(bases(grp, all.filter(inB).map(code))); }
    out.grp = grp;
    return out;
  }
  /** an mRNA row hanging from its backbone at `by`: tiles i0..i1 (deep, context or faint per base) */
  function mrnaRow(a, G, o) {
    const { seq = SEQ, by, i0 = G.k0 * 3, i1 = G.k1 * 3 + 2, emph = 'context', deep = [], faint = [], xEnd = null, changed = -1, startMark = true, single = false } = o;
    const grp = g(a), tiles = [], bb = g(grp), list = [];
    const x0 = i0 === 0 ? G.l(0) - 10 : Math.min(G.l(i0) - 10, P.win[0] - 10), xs = [];
    for (let i = i0; i <= i1; i++) xs.push([G.x(i), by - 1.6]);
    strand(bb, `M${fx(x0)},${by}H${fx(xEnd ?? G.l(i1) + P.tile + 3)}`, TILE.rna[emph === 'subject' ? 'subject' : 'context'], { beads: xs });
    if (i0 === 0 && startMark) breakMark(bb, x0 - 7, by);
    for (let i = i0; i <= i1; i++) {
      const e = deep.includes(i) ? 'subject' : faint.includes(i) ? 'faint' : emph;
      const b = { x: G.x(i), y0: by + ROOT, dir: 1, ch: rna(seq[i]), w: G.base, h: P.H, tone: i === changed ? CHANGED : TILE.rna[e], size: P.size, bold: i === changed };
      if (single) tiles[i] = bases(grp, [b]); else list.push(b);
    }
    if (list.length) bases(grp, list);
    return { grp, tiles, bb };
  }
  /** fine guides from each codon to the amino acid it stands for */
  function codonLines(a, G, ks) {
    const y0 = P.yM + 3 + P.H + P.tile * 0.26 + 5, y1 = P.beadY - P.bead - 6, half = G.cw / 2 - 6;
    el('path', { d: ks.filter((k) => k >= G.k0 && k <= G.k1).map((k) => `M${fx(G.cx(k) - half)},${fx(y0)}Q${fx(G.cx(k) - half)},${fx(y0 + 7)} ${fx(G.cx(k) - half + 8)},${fx(y0 + 7)}H${fx(G.cx(k) + half - 8)}Q${fx(G.cx(k) + half)},${fx(y0 + 7)} ${fx(G.cx(k) + half)},${fx(y0)}M${fx(G.cx(k))},${fx(y0 + 7)}V${fx(y1)}`).join(''), fill: 'none', stroke: INK.lead, 'stroke-width': 1, 'stroke-linecap': 'round', 'data-fk-ground': '' }, a);
  }
  /** the amino-acid row: one bead per codon on the bead line, the code under it. link: the codons the chain's line runs
   *  between; one before the window's first takes it on to the window's edge */
  function aaRow(a, lab, G, o) {
    const { seq = SEQ, to = 9, link = null, trimmed = false, stopAt = -1, unread = [], was = {}, fadeExcept = null } = o;
    const cs = codons(seq), grp = g(a), beads = [], codes = [];
    const x0 = link ? G.cx(link[0]) : 0, x1 = link ? G.cx(link[1]) : 0;
    const linkG = link ? thread(grp, `M${fx(x0)},${P.beadY}H${fx(x1)}`, P.K === 3 ? 2.6 : 3, { fade: fadeExcept != null ? 0.3 : 0 }) : null;
    for (let k = G.k0; k <= G.k1; k++) {
      const x = G.cx(k);
      if (k === stopAt) {
        codes[k] = F.text(lab, x, P.codeY, 'Stop', 'fk-name', { anchor: 'middle', fill: T.rf.text });
        if (was[k]) wasText(lab, x, was[k]);
        continue;
      }
      if (unread.includes(k)) { F.text(lab, x, P.codeY, 'not read', 'fk-gloss', { anchor: 'middle', fill: INK.type3 }); continue; }
      if (k >= to) continue;
      const aa = tr(cs[k]);
      const met = trimmed && k === 0;
      const fade = met ? 0.72 : fadeExcept != null && fadeExcept !== k ? 0.45 : 0;
      beads[k] = bead(grp, x, P.beadY, fadeExcept === k ? P.bead + 2 : P.bead, aa, { fade });
      if (met) beads[k].classList.add('g2p-met');
      nm(beads[k], 'aa', cap(NAME[aa]), met ? ['Methionine: the start signal’s amino acid,', 'trimmed off the finished chain'] : [`${CLASS_GLOSS[aaClass(aa)]}.`, k === 0 ? 'Made from the start codon' : `Amino acid ${k} of the chain`], beadRole(aa).text || INK.type);
      codes[k] = F.text(lab, x, P.codeY, aa, 'fk-name', { anchor: 'middle', fill: met ? INK.type3 : fadeExcept != null && fadeExcept !== k ? INK.type2 : INK.type });
      if (met) F.text(lab, x, P.codeY + 16, 'trimmed', 'fk-gloss', { anchor: 'middle', fill: INK.type3 });
      if (was[k]) wasText(lab, x, was[k]);
    }
    return { grp, beads, codes, link: linkG ? [...linkG.children] : null, linkLen: x1 - x0 };
  }
  /** what the changed codon's amino acid was, under its code (name size: it is the change's readout) */
  const wasText = (lab, x, aa) => F.text(lab, x, P.codeY + 18, `was ${aa}`, 'fk-name', { anchor: 'middle', fill: INK.type2 });
  /** the count past the window's last amino acid */
  const moreText = (lab) => F.text(lab, P.win[0] + P.win[2] - 8, P.codeY + P.more, '+ 138 more', 'fk-name', { anchor: 'end', fill: INK.type2 });
  /** codon numbers over the window's columns */
  function numbers(lab, G) {
    for (let k = G.k0; k <= G.k1; k++) F.caps(lab, G.cx(k), P.yNum, cname(k), { anchor: 'middle', fill: INK.type3 });
  }
  /** a row's name: in the desktop margin as a label; on narrower stages as caps over the row */
  function rowName(lab, y, name, gloss = [], fill = INK.type) {
    if (P.K === 9) return F.label(lab, { x: 26, y, name, gloss, fill });
    return null;
  }
  /** the DNA's name in the desktop margin, over the helix, with a line under it */
  function dnaName(lab, { over = [], under = [], fill = INK.type, underCls = 'fk-gloss' } = {}) {
    rowName(lab, P.yC + 6 - 17 * over.length, 'DNA', over, fill);
    if (under.length) F.lines(lab, 26, P.yT + 6, under, underCls, { fill: INK.type2 });
  }
  /** the paper column that lights codon k from the DNA to its amino acid: one box in the nucleus, one in the cytoplasm */
  function column(p, G, k) {
    const x = fx(G.cx(k) - G.cw / 2 - 7), w = fx(G.cw + 14);
    const grp = g(p);
    for (const [y0, y1] of [[P.yC - 10, P.yT + 12], [P.yM - 9, P.codeY + 25]]) el('rect', { x, y: fx(y0), width: w, height: fx(y1 - y0), rx: 8, fill: INK.paper, stroke: INK.lead, 'stroke-width': 1, 'data-fk-ground': '' }, grp);
    return grp;
  }
  /** the band's class key */
  function legend(lab, x, y) {
    F.caps(lab, x, y, 'Amino acids', { fill: INK.type2 });
    const items = [['Leu', 'Hydrophobic', ''], ['Lys', 'Charged', '+ or −'], ['Thr', 'Other', '']];
    const grp = g(lab);
    items.forEach(([aa, n, gl], i) => {
      const yy = y + 30 + i * 32;
      beadRow(grp, aa === 'Lys' ? [{ x: x + 9, y: yy, r: 9, aa: 'Lys' }, { x: x + 31, y: yy, r: 9, aa: 'Glu' }] : [{ x: x + 9, y: yy, r: 9, aa }]);
      F.text(lab, aa === 'Lys' ? x + 50 : x + 28, yy + 5, [[n, 'fk-name', INK.type], gl ? [` ${gl}`, 'fk-gloss', INK.type2] : null].filter(Boolean), 'fk-name');
    });
    return grp;
  }
  function legendRow(lab, x, y) {
    const grp = g(lab);
    bead(grp, x + 8, y, 8, 'Leu'); F.text(lab, x + 21, y + 4.5, 'Hydrophobic', 'fk-gloss', { fill: INK.type });
    beadRow(grp, [{ x: x + 112, y, r: 8, aa: 'Lys' }, { x: x + 131, y, r: 8, aa: 'Glu' }]); F.text(lab, x + 144, y + 4.5, 'Charged', 'fk-gloss', { fill: INK.type });
    bead(grp, x + 213, y, 8, 'Thr'); F.text(lab, x + 226, y + 4.5, 'Other', 'fk-gloss', { fill: INK.type });
    return grp;
  }
  /** the class key in three short lines, for the phone's place beside the start codon */
  function legendList(lab, x, y) {
    const grp = g(lab);
    [['Leu', 'Hydrophobic'], ['Lys', 'Charged'], ['Thr', 'Other']].forEach(([aa, n], i) => {
      const yy = y + i * 21;
      beadRow(grp, aa === 'Lys' ? [{ x: x + 8, y: yy, r: 8, aa: 'Lys' }, { x: x + 27, y: yy, r: 8, aa: 'Glu' }] : [{ x: x + 8, y: yy, r: 8, aa }]);
      F.text(lab, x + 42, yy + 4.5, n, 'fk-gloss', { fill: INK.type });
    });
  }
  /** the pairing rule at a size where the fit reads: a rung of the ladder, rooted in its two backbones */
  function pairKey(band, lab, x, y, pairs, { w = 54, h = 54, step = 170, under = false } = {}) {
    F.caps(lab, x, y, 'Only partners fit', { fill: INK.type2 });
    const grp = g(band), over = under ? 6 : 17, k = w / 54;
    pairs.forEach(([a, b, gloss, ta = TILE.dna.subject, tb = TILE.dna.subject], i) => {
      const cx = x + over + w / 2 + i * step, y0 = y + 22, y1 = y0 + 2 * h + 6 * k, fs = Math.round(w * 0.48);
      const rail = (yy, side, t) => strand(grp, `M${fx(cx - w / 2 - over + 4)},${fx(yy)}H${fx(cx + w / 2 + over - 4)}`, t, { th: 7 * k, beads: [[cx, yy + side * 2.4 * k]], br: 5 * k });
      rail(y0, -1, ta); rail(y1, 1, tb);
      bases(grp, [{ x: cx, y0: y1 - 3 * k, dir: -1, ch: b, w, h, tone: tb, size: fs }]);
      bases(grp, [{ x: cx, y0: y0 + 3 * k, dir: 1, ch: a, w, h, tone: ta, size: fs }]);
      if (under) F.lines(lab, x + i * step, y1 + 22, gloss, 'fk-gloss', { fill: INK.type2 });
      else F.lines(lab, cx + w / 2 + over + 8, y0 + h + 7, gloss, 'fk-gloss', { fill: INK.type2 });
    });
    nm(grp, 'dna', 'Base pairs', ['A fits only T (or U, in RNA), and G fits', 'only C: each strand fixes the other'], INK.type);
  }
  /** the pairing rule's pairs: in DNA; with the copy's U; and, in the ribosome, a codon's bases over an anticodon's */
  const PAIRS = { at: ['A', 'T', ['A fits T']], gc: ['G', 'C', ['G fits C']], au: (gloss) => ['A', 'U', gloss, TILE.dna.subject, TILE.rna.subject], codon: [['A', 'U', ['A fits U'], TILE.rna.subject, TILE.anti.subject], ['G', 'C', ['G fits C'], TILE.rna.subject, TILE.anti.subject]] };
  /** the band's two standing parts on the desktop, in one place from step to step: the pairing rule, the cell */
  const bandPairs = (band, lab, pairs, x = 124) => pairKey(band, lab, x, P.band[0] + 26, pairs, { w: 68, h: 74, step: 196 });
  const bandCell = (band, lab, o) => devCell(band, lab, { cx: 1004, cy: midY() + 5, r: 101, gloss: ['in the bone marrow'], ...o });
  /** the cell with its message on a narrow stage, in one place in steps 3 and 4 */
  const narrowCell = (sm, o) => ({ ...(sm ? { cx: 250, cy: P.band[0] + 74, r: 60, connect: false } : { cx: 330, cy: midY() + 2, r: 80 }), mrna: true, ...o });
  /** the developing red cell, ringed where the window looks */
  function devCell(band, lab, { cx, cy, r, gloss, connect = true, mrna = false, labelAt }) {
    const c = devRedCell(band, { x: cx, y: cy, r });
    const [nx, ny, nr] = c.nuc;
    const a = -0.8, rx = nx + nr * Math.cos(a), ry = ny + nr * Math.sin(a), [wx, wy, ww, wh] = P.win;
    F.sourceRing(band, { x: rx, y: ry, r: Math.max(8, r * 0.11), to: connect ? [[wx + ww - Math.min(330, ww * 0.55), wy + wh], [wx + ww, wy + wh]] : null });
    let ribo = null;
    if (mrna) {
      ribo = [nx - nr * 1.18, ny + nr * 0.95];
      const d = `M${fx(nx - nr * 0.3)},${fx(ny + nr * 0.2)}C${fx(nx - nr * 0.1)},${fx(ny + nr * 0.95)} ${fx(nx - nr * 0.7)},${fx(ny + nr * 0.85)} ${fx(ribo[0] - r * 0.15)},${fx(ribo[1] + 3)}`;
      strand(band, d, TILE.rna.subject, { th: 3.4 });
      F.ribosome(band, { x: ribo[0], y: ribo[1], r: Math.max(8, r * 0.105), tone: RIBO });
    }
    const L0 = labelAt || { x: cx - r - 18, y: cy + 4, anchor: 'end' };
    F.label(lab, { x: L0.x, y: L0.y, name: 'Developing red cell', gloss, fill: RBC_TEXT, anchor: L0.anchor });
    nm(c.grp, 'cell', 'Developing red blood cell', ['In the bone marrow. It still has a nucleus;', 'it loses it before entering the blood'], RBC_TEXT);
    return { ...c, ribo, cx, cy, r };
  }
  function matureCell(band, lab, { x, y, r, name = 'Red blood cell, no nucleus', labelAt, emph = 'subject' }) {
    const c = F.redBloodCell(band, { x, y, r, emph });
    if (name) F.label(lab, { x: labelAt?.x ?? x, y: labelAt?.y ?? y - r - 14, name, gloss: [], fill: RBC_TEXT, anchor: labelAt?.anchor ?? 'middle' });
    nm(c.grp, 'cell', 'Red blood cell', ['Packed with hemoglobin; it lost its', 'nucleus as it matured'], RBC_TEXT);
    return c;
  }

  // ---------------------------------------------------------------- the strip (tablet and phone)
  /** the whole sequence: nine codons of three letters over strand bars, numbers and amino acids */
  function strip(p, lab, o) {
    const S = P.strip;
    if (!S) return null;
    const { mode = 'dna', seq = SEQ, aaTo = 0, reading = -1, changed = -1, buttons = false, stopAt = -1, trimmed = false, made = 9 } = o;   // made: how many codons the copy has so far
    const cw = 2 * S.pitch + S.pad, cp = cw + S.cgap;
    const x0 = (P.w - (S.per * cw + (S.per - 1) * S.cgap)) / 2, x1 = P.w - x0;
    const grp = g(p), out = { grp, tiles: [], xs: [], ys: [], x0, cw, cp };
    F.caps(lab, x0, S.y, mode === 'dna' ? 'DNA · coding strand' : 'mRNA copy · part of the message', { fill: mode === 'dna' ? INK.type2 : T.rna.text });
    // the amino acids' key, once there are any: beside the start codon, or at the end of the heading's line
    if (aaTo && S.lead) legendList(lab, x0 + cp + 6, S.y + 22);
    else if (aaTo) legendRow(lab, x1 - 262, S.y - 4);
    const cs = codons(seq);
    const bar = flat(mode === 'dna' ? DNA : RNA), barTo = flat(RNA_FAINT);
    const chK = changed >= 0 ? Math.floor(changed / 3) : -1, words = [];
    for (let k = 0; k < 9; k++) {
      const at = S.lead && k ? k + 1 : k, r = Math.floor(at / S.per), c = at % S.per;
      const cx0 = x0 + c * cp, top = S.y + 14 + r * S.rowH, mx = cx0 + cw / 2;
      if (k === reading) el('rect', { x: fx(cx0 - 4), y: fx(top - 3), width: fx(cw + 8), height: S.tall + 6, rx: 8, fill: 'none', stroke: INK.type, 'stroke-width': 1.4 }, grp);
      for (let j = 0; j < 3; j++) {
        const i = k * 3 + j, tx = cx0 + j * S.pitch + S.pad / 2;
        const isCh = i === changed;
        const cell = g(grp);
        if (buttons) el('rect', { class: 'g2p-pad', x: fx(tx - S.pad / 2), y: fx(top), width: S.pad, height: S.tall, rx: 6, fill: INK.paper, stroke: isCh ? INK.type : INK.frame, 'stroke-width': isCh ? 2 : 1, 'data-fk-ground': '' }, cell);
        const t = F.nucleotide(cell, { x: tx, y: top + S.tall - 17, ch: mode === 'rna' ? rna(seq[i]) : seq[i], pitch: S.pad + 3, cls: 'fk-head', tone: k < made ? bar : barTo, barH: 5, barDy: 9, fill: k < made ? INK.type : INK.type3 });
        if (isCh && t) t.setAttribute('style', `${t.getAttribute('style') || ''};font-weight:750`);
        out.tiles[i] = cell; out.xs[i] = tx; out.ys[i] = top;
      }
      const ay = top + S.ay;
      const num = [`${cname(k)} · `, 'fk-gloss', INK.type3];
      if (k === stopAt) F.text(lab, mx, ay, [num, ['Stop', 'fk-name', T.rf.text]], 'fk-name', { anchor: 'middle' });
      else if (stopAt >= 0 && k > stopAt) F.text(lab, mx, ay, [num, ['not read', 'fk-gloss', INK.type3]], 'fk-gloss', { anchor: 'middle' });
      else if (k < aaTo) {
        const aa = tr(cs[k]), met = trimmed && k === 0;
        const t = F.text(lab, mx + 10, ay, met ? [['Met ', 'fk-name', INK.type3], ['trimmed', 'fk-gloss', INK.type3]] : [num, [aa, 'fk-name', k === chK ? INK.type : INK.type2]], 'fk-name', { anchor: 'middle' });
        words.push({ t, at: g(grp), x: mx + 10, y: ay - 5, k, aa, fade: met ? 0.7 : 0 });
      } else F.text(lab, mx, ay, k < made ? cname(k) : `${cname(k)} · not copied yet`, 'fk-gloss', { anchor: 'middle', fill: INK.type3 });
    }
    // the amino acids' beads, before their names: all the names are measured first, in one layout
    words.map((q) => (q.t.getComputedTextLength ? q.t.getComputedTextLength() : 60)).forEach((w, i) => {
      const { at, x, y, k, aa, fade } = words[i], bx = x - w / 2 - (k === chK ? 17 : 13);
      bead(at, bx, y, 7, aa, { fade });
      if (k === chK) el('circle', { cx: fx(bx), cy: fx(y), r: 10.5, fill: 'none', stroke: INK.type, 'stroke-width': 1.4 }, at);
    });
    return out;
  }


  // ================================================================ the steps' layers
  // Each step's layer is three groups, there from the start; what they hold is drawn for the step on screen, and for the others
  // in the browser's idle time, or when their step is asked for. A layer's drawing works in parts (`yield`), its own
  // view's geometry in P (within()).
  function layer(i) {
    const ly = { art: g(E.mid, { class: `g2p-l${i}` }), band: g(E.bandRoot), lab: g(E.labRoot), anim: {}, parts: null, drawn: false, move: null };
    E.layers[i] = ly;
    return ly;
  }
  /** fn() with the stage at the scale its first layer was drawn at: a browser that sets letters on whole pixels measures a text a
   *  little differently at another scale, and a layer must look the same whenever it is drawn */
  function atScale(fn) {
    const { root, scale } = E, now = root.getScreenCTM()?.a, k = now / scale;
    if (!(k > 0) || Math.abs(k - 1) < 1e-3) return fn();
    const box = root.getAttribute('viewBox'), [x, y, w, h] = box.split(' ').map(Number);
    root.setAttribute('viewBox', `${x} ${y} ${w * k} ${h * k}`);
    try { return holdLabels(fn); } finally { settleLabels(); root.setAttribute('viewBox', box); }
  }
  /** draw layer i, or its next part (all: false) → whether it is complete; its step's tweens then take their places in the timeline */
  function drawLayer(i, all = true) {
    const ly = E.layers[i];
    if (ly.drawn) return true;
    ly.parts ??= [s1, s2, s3, s4, s5, s6][i](ly);
    while (!atScale(() => within(seen(P, VIEW[i]), () => ly.parts.next())).done) if (!all) return false;
    ly.drawn = true;
    if (ly.move) {
      ly.move();
      // played through once and back to where the timeline stands, as the stepper does with what it is built from
      const m = stepper?.timeline, t = m?.time();
      m?.progress(1, true).time(t, true);
    }
    return true;
  }
  // Drawing a layer the moment its step is asked for would count as time played, and the step would start partway in: GSAP's next
  // tick passes for one frame, however long it took (then its own limits are back)
  const uncounted = () => { const { ticker } = ctx.gsap; ticker.lagSmoothing(33, 16); requestAnimationFrame(() => ticker.lagSmoothing(500, 33)); };
  const midY = () => (P.band[0] + P.band[1]) / 2;

  function* s1(ly) {
    const G = grid(P, k0Of(P, 's1'));
    const { art, band, lab } = ly;
    const rk = P.K === 9 ? G.k0 : G.k1 - 1;   // narrow stages keep the waiting ribosome clear of the row names
    const rb = idleRibo(art, G, rk, P.K === 3 ? { open: 5, y: P.yM + 8, yBot: P.win[1] + P.win[3] - 12 } : {});
    const D = dnaRows(art, G, { emph: 'subject' });
    nm(D.grp, 'dna', 'DNA', ['Two strands; each base pairs with', 'its partner across the middle'], INK.type);
    yield;
    numbers(lab, G);
    const xa = G.l(G.k0 * 3), xb = G.l(G.k1 * 3 + 2) + P.tile, yb = P.yC - 16;
    el('path', { d: P.K === 9 ? F.bracketD(xa, xb, yb, 1, 6) : `M${fx(xa)},${fx(yb + 6)}V${fx(yb)}H${fx(xb + 10)}`, fill: 'none', stroke: INK.type2, 'stroke-width': 1.2 }, lab);
    if (P.K === 9) {
      F.label(lab, { x: (xa + xb) / 2, y: yb - 28, name: 'HBB gene (beta-globin)', gloss: ['the first 27 letters of its protein-coding part'], anchor: 'middle' });
      dnaName(lab, { over: ['coding strand'], under: ['template strand'] });
      F.label(lab, { x: rb.right[0] + 24, y: P.yM + 88, name: 'Ribosome', gloss: ['waiting for a message'], fill: T.ribo.text });
      poreName(lab);
      bandPairs(band, lab, [PAIRS.at, PAIRS.gc]);
      bandCell(band, lab, { gloss: ['in the bone marrow;', 'it still has its nucleus'] });
    } else {
      const sm = P.K === 3;
      F.label(lab, { x: 12, y: yb - 26, name: 'HBB gene (beta-globin)', gloss: ['the start of its protein-coding part'] });
      F.label(lab, { x: 12, y: P.yT + (sm ? 21 : 24), name: 'DNA', gloss: ['coding strand on top,', 'template strand below'] });
      F.label(lab, sm ? { x: 12, y: P.yEnv + 86, name: 'Ribosome', gloss: ['waiting for a', 'message'], fill: T.ribo.text } : { x: rb.left[0] - 20, y: P.yM + 88, name: 'Ribosome', gloss: ['waiting for a message'], fill: T.ribo.text, anchor: 'end' });
      poreName(lab);
      pairKey(band, lab, 12, P.band[0] + (sm ? 16 : 24), [PAIRS.at, PAIRS.gc], sm ? { w: 38, h: 38, step: 92, under: true } : { w: 54, h: 52, step: 142 });
      devCell(band, lab, sm ? { cx: 262, cy: P.band[0] + 66, r: 48, gloss: ['still has its nucleus'], labelAt: { x: 316, y: P.band[0] + 138, anchor: 'end' }, connect: false } : { cx: 500, cy: midY() - 14, r: 70, gloss: ['in the bone marrow;', 'it still has its nucleus'], labelAt: { x: 418, y: midY() + 54, anchor: 'end' } });
    }
    nm(rb.grp, 'ribosome', 'Ribosome', ['The protein-building machine: a small', 'and a large subunit, apart until a message comes'], T.ribo.text);
    strip(band, lab, { mode: 'dna' });
  }

  function* s2(ly) {
    const G = grid(P, k0Of(P, 's2'));
    const { art, band, lab } = ly;
    const rt = TILE.rna.subject;
    // the polymerase: a claw whose cleft runs through it, the open DNA lying across
    const x0 = G.l(BUB.i0) - 26, x1 = G.l(BUB.i1) + P.tile + 30, y0 = P.yL - 13, y1 = P.yR + (P.K === 3 ? 9 : 13);
    const pol = F.rnaPolymerase(art, { x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0, tone: POL });
    const D = dnaRows(art, G, { emph: 'context', bubble: BUB });
    ly.anim.lifted = D.lifted;
    // the hybrid: the newest eight bases on the template
    const vis = (i) => i >= G.k0 * 3 && i <= G.k1 * 3 + 2;
    const copy = g(art), hy = g(art), lane = g(art), arrive = g(art);
    const tile = (i, y, dir) => ({ x: G.x(i), y0: y, dir, ch: rna(SEQ[i]), w: G.base, h: P.H, tone: rt, size: P.size });
    // the copy is one strand: where its newest eight bases end, it peels off the template, drops
    // through the gap between two codons (past the template's backbone) and runs back along its lane
    const i0 = G.k0 * 3, l0 = G.l(i0) - (i0 === 0 ? 10 : 30);
    const xg = G.l(BUB.hy0) - (G.cp - G.cw) / 2 - 1, rc = 11, seenOf = (a, b) => Array.from({ length: b - a + 1 }, (_, q) => a + q).filter(vis);
    strand(copy, `M${fx(G.l(BUB.hy1) + P.tile + 2)},${P.yC}H${fx(xg + rc)}Q${fx(xg)},${P.yC} ${fx(xg)},${P.yC + rc}V${P.yR - rc}Q${fx(xg)},${P.yR} ${fx(xg - rc)},${P.yR}H${fx(l0)}`, rt, { beads: [...seenOf(BUB.hy0, BUB.hy1).map((i) => [G.x(i), P.yC - 1.6]), ...seenOf(i0, BUB.lane1).map((i) => [G.x(i), P.yR + 1.6])] });
    ly.anim.hy = seenOf(BUB.hy0, BUB.hy1).map((i) => bases(hy, [tile(i, P.yC + ROOT, 1)]));
    // the base arriving over its socket
    if (vis(BUB.next)) {
      strand(arrive, `M${fx(G.l(BUB.next) + 5)},${P.yC - 11}H${fx(G.l(BUB.next) + P.tile - 5)}`, rt, { beads: [[G.x(BUB.next), P.yC - 12.6]] });
      bases(arrive, [tile(BUB.next, P.yC - 11 + ROOT, 1)]);
    }
    // the copy made so far, in its own lane under the template, still column for column
    if (i0 === 0) breakMark(lane, l0 - 7, P.yR);
    ly.anim.lane = seenOf(i0, BUB.lane1).map((i) => bases(lane, [tile(i, P.yR - ROOT, -1)]));
    ly.anim.pol = pol.grp; ly.anim.arrive = arrive;
    yield;
    // its ring takes in the whole body: its sides stand in the seams between two letters or inside the window's frame, and the
    // card keeps to the ground under it, clear of the letters and of the pore
    const pb = pol.grp.getBBox(), frame = [G.l(BUB.i0 - 1) - (P.pitch - P.tile) / 2, pb.y - 5, P.K === 9 ? G.l(25) - 0.5 : Math.min(pb.x + pb.width + 5, P.win[0] + P.win[2] - 6), pb.y + pb.height + 4];
    const polHit = el('rect', { x: fx(frame[0]), y: fx(frame[1]), width: fx(frame[2] - frame[0]), height: fx(frame[3] - frame[1]), fill: 'transparent' }, pol.grp);
    polHit.classList.add('g2p-pol');
    const pn = nm(polHit, 'pol', 'RNA polymerase', P.K === 5 ? ['Opens about a dozen bases of DNA, builds the copy on', 'the template strand, and lets the DNA close behind it'] : ['Opens about a dozen bases of DNA,', 'builds the copy on the template strand,', 'and lets the DNA close behind it'], T.pol.text);
    const lane1 = P.yR + 16;
    pn.frame = frame;
    pn.seat = P.K === 9 ? (q, w) => [q.x - 10 - w, lane1] : (q, w) => [P.pore - P.pw / 2 - 11 - w, q.y + q.height + 3];
    nm(lane, 'mrna', 'Messenger RNA (mRNA)', ['The copy: each base fits the template’s,', 'so it reads like the coding strand,', 'with U where DNA has T'], T.rna.text);
    nm(D.grp, 'dna', 'DNA', ['Opened only where the polymerase is;', 'closed again behind it'], INK.type);
    numbers(lab, G);
    if (P.K === 9) {
      dnaName(lab, { over: ['coding strand'], under: ['template strand'] });
      rowName(lab, P.yR - 30, 'mRNA copy', ['part of the', 'message'], T.rna.text);
      E.polName = F.label(lab, { x: G.cx(6) - 14, y: P.yR + 52, name: 'RNA polymerase', gloss: ['copies a short stretch,', 'base by base'], fill: T.pol.text, to: [G.cx(6) + 6, P.yR] }).grp;
      poreName(lab);
      yield;
      bandPairs(band, lab, [PAIRS.at, PAIRS.gc, PAIRS.au(['U takes T’s', 'place in RNA'])]);
      bandCell(band, lab, {});
    } else {
      const sm = P.K === 3;
      F.lines(lab, 12, P.yC - (sm ? 28 : 12), sm ? ['coding', 'strand'] : ['coding strand'], 'fk-gloss', { fill: INK.type2 });
      const lx2 = G.x(BUB.i0);
      const yl = P.yR + (sm ? 44 : 50);
      F.label(lab, { x: 12, y: yl, name: 'mRNA copy', gloss: ['part of the message'], fill: T.rna.text, to: [lx2, P.yR + 4], from: [sm ? 98 : 96, yl - 5] });
      F.label(lab, { x: P.w - 12, y: yl, name: 'RNA polymerase', gloss: ['copies a short stretch,', 'base by base'], fill: T.pol.text, anchor: 'end', to: [G.cx(5) + (sm ? -6 : 10), P.yR] });
      poreName(lab, { below: true });
      yield;
      pairKey(band, lab, 12, P.band[0] + (sm ? 16 : 24), [PAIRS.at, PAIRS.gc, PAIRS.au(sm ? ['U takes', 'T’s place'] : ['U takes T’s', 'place in RNA'])], sm ? { w: 36, h: 36, step: 104, under: true } : { w: 50, h: 52, step: 172 });
    }
    strip(band, lab, { mode: 'rna', seq: SEQ, made: Math.ceil((BUB.next + 1) / 3) });
  }

  function* s3(ly) {
    const G = grid(P, k0Of(P, 's3'));
    const { art, band, lab } = ly;
    const rt = TILE.rna.subject;
    // the message's start already lies in its small subunit
    const rb = idleRibo(art, G, G.k0, P.K === 3 ? { open: 5, yBot: P.win[1] + P.win[3] - 14 } : P.K === 5 ? { rim: 9, bulge: 4 } : {});
    dnaRows(art, G, { emph: 'context', tInk: QUIET });
    // the route the copy takes: along its lane (3′ end first in the picture, so it can turn), back under itself to the
    // pore (5′ end leading), down through its basket and its channel, and round into the cytoplasm's row
    const i1 = G.k1 * 3 + 2, xs = G.l(G.k0 * 3) - 10, px = P.pore, xr = G.l(i1) + P.tile + (P.K === 3 ? -13 : 3), xOut = P.win[0] + P.win[2] + 20;
    const yLane = P.yR - 14, ySub = P.yEnv - 19 - P.pw * 0.62, yOut = P.yEnv + 8 + P.pw * 0.42, dy = P.yM - yOut, xb = Math.max(px, xr) + (P.K === 3 ? 19 : 23);
    const lane = `M${fx(xOut)},${fx(yLane)}H${fx(xs)}C${fx(xs - 16)},${fx(yLane)} ${fx(xs - 16)},${fx(ySub)} ${fx(xs)},${fx(ySub)}H${fx(px - (P.K === 9 ? 100 : P.K === 5 ? 64 : 42))}`;
    const threadG = strand(art, `${lane}H${fx(px - 17)}C${fx(px - 5)},${fx(ySub)} ${fx(px)},${fx(ySub + 5)} ${fx(px)},${fx(ySub + 17)}V${fx(yOut)}C${fx(px)},${fx(yOut + dy * 0.42)} ${fx(xb)},${fx(yOut + dy * 0.2)} ${fx(xb)},${fx(yOut + dy * 0.62)}C${fx(xb)},${fx(P.yM - dy * 0.1)} ${fx(xr + (xb - xr) * 0.6)},${P.yM} ${fx(xr)},${P.yM}H${fx(xs)}`, rt), runs = [...threadG.children];
    const probe = el('path', { d: lane, fill: 'none' }, art), total = runs[0].getTotalLength();
    const lenT = total - probe.getTotalLength();            // the 27 bases, the way through the pore and a tail in the nucleus
    probe.remove();
    for (const pth of runs) pth.setAttribute('stroke-dasharray', `${fx(lenT)} ${fx(total + 10)}`);
    const off0 = -((xOut - xs) - lenT), offEnd = -(total - lenT);
    for (const pth of runs) pth.setAttribute('stroke-dashoffset', fx(offEnd));
    ly.anim.thread = runs; ly.anim.threadFrom = off0; ly.anim.threadTo = offEnd;
    yield;
    // the copy, re-lettered in the cytoplasm
    const M = mrnaRow(art, G, { by: P.yM, emph: 'subject', xEnd: xr, single: true });
    // its backbone lies on the thread, which runs on past its end: cut square there, the ink a little short, so that no seam shows
    [...M.bb.firstChild.querySelectorAll('[stroke-linecap]')].forEach((n, q) => { n.setAttribute('stroke-linecap', 'butt'); if (q) n.setAttribute('d', n.getAttribute('d').replace(/H[-\d.]+$/, `H${fx(xr + 2)}`)); });
    const tail = g(art), end = runs[0].getPointAtLength(total - lenT);   // more of the message, still in the nucleus
    breakMark(tail, end.x - 9, end.y);
    hoopFront(tail, { x: P.pore, y: P.yEnv, W: P.pw, th: 16 });   // the strand runs through the basket's ring
    ly.anim.cyto = [M.bb, tail, ...M.tiles.filter(Boolean)];
    nm(M.grp, 'mrna', 'Messenger RNA (mRNA)', ['The copy, now in the cytoplasm.', 'Only part of it is drawn: the full message', 'has more before and after these 27 letters'], T.rna.text);
    yield;
    nm(rb.grp, 'ribosome', 'Ribosome', ['The protein-building machine: a small', 'and a large subunit, closing on the message'], T.ribo.text);
    numbers(lab, G);
    poreName(lab, { y: P.yEnv - (P.K === 3 ? 14 : 17) });
    F.text(lab, end.x - 22, end.y + 4.5, 'the rest of the message follows', 'fk-gloss', { anchor: 'end', fill: INK.type2 });
    if (P.K === 9) {
      dnaName(lab, { under: ['stays in the', 'nucleus'], fill: INK.type2 });
      rowName(lab, P.yM + 24, 'mRNA copy', ['part of the', 'message'], T.rna.text);
      F.label(lab, { x: rb.right[0] + 22, y: P.yM + 116, name: 'Ribosome', gloss: ['the protein-building machine'], fill: T.ribo.text, to: [G.cx(1) + 22, P.yM + 116] });
      bandPairs(band, lab, [PAIRS.at, PAIRS.gc, PAIRS.au(['U takes T’s', 'place in RNA'])]);
      const c = bandCell(band, lab, { mrna: true, labelAt: { x: 884, y: midY() - 44, anchor: 'end' } });
      F.label(lab, { x: c.cx - c.r - 18, y: c.ribo[1] + 4, name: 'mRNA', gloss: ['out of the nucleus,', 'to a ribosome'], anchor: 'end', fill: T.rna.text, to: [c.ribo[0] - 8, c.ribo[1]] });
    } else {
      const sm = P.K === 3;
      F.caps(lab, 12, P.yT + (sm ? 20 : 24), 'DNA · stays in the nucleus', { fill: INK.type2 });
      const xl = rb.right[0] + (sm ? 12 : 26);   // both names stand in the room beside the ribosome
      F.label(lab, { x: xl, y: P.yM + (sm ? 66 : 74), name: 'mRNA copy', gloss: sm ? ['part of the', 'message'] : ['part of the message'], fill: T.rna.text });
      F.label(lab, { x: xl, y: P.yM + (sm ? 134 : 132), name: 'Ribosome', gloss: sm ? [] : ['the protein-building machine'], fill: T.ribo.text, to: [rb.right[0] - (sm ? 22 : 34), P.yM + (sm ? 129 : 127)] });
      const c = devCell(band, lab, narrowCell(sm, { gloss: ['in the bone marrow'], labelAt: sm ? { x: 12, y: P.band[0] + 22, anchor: 'start' } : { x: 428, y: midY() - 34, anchor: 'start' } }));
      F.label(lab, { x: c.cx - c.r - 12, y: c.ribo[1] + (sm ? 6 : 4), name: 'mRNA', gloss: ['out to a ribosome'], anchor: 'end', fill: T.rna.text, to: [c.ribo[0] - 8, c.ribo[1]] });
    }
    strip(band, lab, { mode: 'rna', seq: SEQ });
  }

  function* s4(ly) {
    const G = grid(P, k0Of(P, 's4'));
    const { art, band, lab } = ly;
    const cs = codons(SEQ), { P: kP, A: kA } = RIBO_AT;
    const yK = P.yM + ROOT + P.H, r = P.bead;
    dnaRows(art, G, { emph: 'context', tInk: QUIET });
    const mv = g(art);       // the ribosome and its tRNAs, moved along the message as one
    const rb = riboAt(mv, G, kP);
    const msg = mrnaRow(art, G, { by: P.yM, emph: 'context', deep: [kP * 3, kP * 3 + 1, kP * 3 + 2, kA * 3, kA * 3 + 1, kA * 3 + 2], xEnd: P.win[0] + P.win[2] + 10 });
    yield;
    const tr1 = trnaAt(art, G, kP, anticodon(rna(cs[kP])));
    const tr2 = trnaAt(art, G, kA, anticodon(rna(cs[kA])));
    const A = aaRow(art, lab, G, { to: 9, link: [Math.max(0, G.k0 - 1), kP] });
    const ar = g(art);
    el('path', { d: `M${fx(G.cx(kP) + r + 6)},${P.beadY}H${fx(G.cx(kA) - r - 13)}`, fill: 'none', stroke: INK.pen, 'stroke-width': 1.8, 'stroke-dasharray': '2 4.5', 'stroke-linecap': 'round' }, ar);
    el('path', { d: F.polyD([[G.cx(kA) - r - 14, P.beadY - 5], [G.cx(kA) - r - 5, P.beadY], [G.cx(kA) - r - 14, P.beadY + 5]], true), fill: INK.pen }, ar);
    for (const pth of A.link) pth.setAttribute('stroke-dasharray', `${fx(A.linkLen)} ${fx(A.linkLen + 10)}`);
    const late = g(lab);
    ly.anim = { rib: rb, mv, trnas: [tr1, tr2, ar], beads: A.beads, codes: A.codes, dx: G.cx(G.k0 === 0 ? 0 : G.k0) - G.cx(kP), link: A.link, linkGrow: G.cx(kP) - G.cx(G.k0), late };
    yield;
    nm(rb.small, 'ribosome', 'Ribosome, small subunit', ['Holds the message and checks', 'each codon–anticodon fit'], T.ribo.text, () => [msg.grp, tr1, tr2]);
    const big = nm(rb.large, 'ribosome', 'Ribosome, large subunit', ['Joins each new amino acid', 'to the growing chain'], T.ribo.text);
    // (its card stands beside it; on a phone under the names of the amino acids it joins, its line between two of them)
    const level = P.yM + (P.K === 9 ? 66 : 62), between = (G.cx(kP - 1) + G.cx(kP)) / 2;
    big.seat = P.K === 3 ? () => [6, P.codeY + 6, between] : (q, w) => [q.x - 10 - w, level];
    rb.large.classList.add('g2p-ribo-large');
    nm(tr1, 'trna', 'Transfer RNA (tRNA)', ['Its anticodon fits codon 7 (GAG); it holds', 'the chain so far, ending in glutamic acid'], T.rna.text);
    nm(tr2, 'trna', 'Transfer RNA (tRNA)', ['Its anticodon fits codon 8 (AAG);', 'it brings lysine'], T.rna.text);
    numbers(lab, G);
    const arm = [G.cx(kP) - G.cw / 2 + 6, yK + P.H + 5];   // the near end of the tRNA's foot
    if (P.K === 9) {
      dnaName(lab, { fill: INK.type2 });
      rowName(lab, P.yM + 24, 'mRNA copy', ['part of the', 'message'], T.rna.text);
      rowName(lab, P.beadY + 5, 'Amino acids', ['one per codon']);
      const xl = rb.left[0] - 16;
      F.label(late, { x: xl, y: yK + P.H + 20, name: 'tRNA', gloss: ['fits one codon;', 'carries its amino acid'], fill: T.rna.text, anchor: 'end', to: arm });
      F.label(late, { x: xl, y: P.yM - 32, name: 'Ribosome', gloss: ['moves on three bases at a time'], fill: T.ribo.text, anchor: 'end', to: [rb.top[0] - rb.hw + 12, P.yM - 12] });
      moreText(lab);
      poreName(lab);
      legend(lab, 26, P.band[0] + 26);
      yield;
      bandPairs(band, lab, PAIRS.codon, 320);
      bandCell(band, lab, { mrna: true });
    } else {
      F.caps(lab, 12, P.yT + 24, 'DNA', { fill: INK.type3 });
      F.caps(lab, 12, P.yM - 13, 'mRNA copy', { fill: T.rna.text });
      const sm = P.K === 3;
      moreText(lab);
      poreName(lab);
      if (sm) {
        const x0 = rb.bottom[0], y0 = P.band[0] + 22, yt = P.yM + 60;
        F.label(late, { x: 12, y: yt, name: 'tRNA', gloss: ['fits one codon;', 'carries its', 'amino acid'], fill: T.rna.text, to: arm, from: [49, yt - 5], via: [[rb.left[0] - 2, yt - 5]] });
        E.riboName = F.label(late, { x: 12, y: y0, name: 'Ribosome', gloss: ['moves on three', 'bases at a time'], fill: T.ribo.text, to: [x0, rb.bottom[1] - 6], from: [82, y0 - 5], via: [[x0, y0 - 5]] }).grp;
      } else {
        F.label(late, { x: 12, y: P.yM + 82, name: 'tRNA', gloss: ['its three bases fit one codon;', 'it carries that codon’s amino acid'], fill: T.rna.text, to: arm });
        F.label(late, { x: P.w - 12, y: P.band[0] + 30, name: 'Ribosome', gloss: ['moves on three bases at a time'], fill: T.ribo.text, anchor: 'end', to: [rb.bottom[0], rb.bottom[1] - 6], from: [rb.bottom[0], P.band[0] + 16] });
      }
      devCell(band, lab, narrowCell(sm, sm ? { gloss: [], labelAt: { x: 12, y: P.band[0] + 104, anchor: 'start' } } : { gloss: [], connect: false, labelAt: { x: 232, y: midY() + 6, anchor: 'end' } }));
    }
    strip(band, lab, { mode: 'rna', seq: SEQ, aaTo: 8, reading: 8 });
  }

  function* s5(ly) {
    const G = grid(P, k0Of(P, 's5'));
    const { art, band, lab } = ly;
    dnaRows(art, G, { emph: 'context', tInk: QUIET });
    codonLines(art, G, [1, 2, 3, 4, 5, 6, 7, 8]);
    const mv = g(art);
    riboAt(mv, G, RIBO_AT.P);
    mrnaRow(art, G, { by: P.yM, emph: 'context', xEnd: P.win[0] + P.win[2] + 10 });
    aaRow(art, lab, G, { to: 9, link: [1, 8], trimmed: true });
    ly.anim.rib = mv;
    yield;
    numbers(lab, G);
    const bands = [], b1 = g(band), b2 = g(band), b3 = g(band), l1 = g(lab), l2 = g(lab), l3 = g(lab);
    let f, m;
    if (P.K === 9) {
      dnaName(lab, { fill: INK.type2 });
      rowName(lab, P.yM + 24, 'mRNA copy', ['part of the', 'message'], T.rna.text);
      rowName(lab, P.beadY + 5, 'Amino acids', []);
      moreText(lab);
      poreName(lab);
      const cy = midY() + 12;
      legend(lab, 26, P.band[0] + 26);
      f = foldedChain(b1, { cx: 360, cy, r: 96 });
      F.label(l1, { x: 360, y: P.band[0] + 18, name: 'The chain, folded', gloss: [], anchor: 'middle', fill: T.beta.text });
      arrow(b1, 476, 546, cy);
      yield;
      m = hemoglobin(b2, { cx: 670, cy, r: 86, spot: null, pocket: false });
      F.label(l2, { x: 670, y: P.band[0] + 18, name: 'Hemoglobin', gloss: [], anchor: 'middle', fill: RBC_TEXT });
      F.label(l2, { x: 794, y: cy + 46, name: 'Four chains', gloss: ['two of them', 'like this one'], fill: T.beta.text, to: [m.betaR[0] + 24, m.betaR[1] + 26] });
      arrow(b3, 880, 936, cy);
      matureCell(b3, l3, { x: 1040, y: cy, r: 86, labelAt: { x: 1040, y: P.band[0] + 18 } });
    } else {
      const sm = P.K === 3;
      F.caps(lab, 12, P.yT + 24, 'DNA', { fill: INK.type3 });
      F.caps(lab, 12, P.yM - 13, 'mRNA copy · part of the message', { fill: T.rna.text });
      moreText(lab);
      poreName(lab);
      const cy = P.band[0] + (sm ? 78 : 92), r = sm ? 42 : 58, gy = cy + r + 24;
      const xs = sm ? [54, 166, 280] : [96, 300, 504];
      f = foldedChain(b1, { cx: xs[0], cy, r });
      F.label(l1, { x: xs[0], y: P.band[0] + (sm ? 22 : 20), name: sm ? 'Folded' : 'The chain, folded', gloss: [], anchor: 'middle', fill: T.beta.text });
      const c = sm ? 5 : 11;   // an arrow's clearance (hemoglobin is a little wider than its r)
      arrow(b1, xs[0] + r * 1.04 + c, xs[1] - r * 1.04 - c, cy);
      yield;
      m = hemoglobin(b2, { cx: xs[1], cy, r: r * (sm ? 0.95 : 0.9), spot: null, pocket: false });
      F.label(l2, { x: xs[1], y: P.band[0] + (sm ? 22 : 20), name: 'Hemoglobin', gloss: [], anchor: 'middle', fill: RBC_TEXT });
      F.text(l2, xs[1], gy, 'four chains, two like this', 'fk-gloss', { anchor: 'middle', fill: T.beta.text });
      arrow(b3, xs[1] + r * 1.04 + c, xs[2] - r * 0.78 - c, cy);
      matureCell(b3, l3, { x: xs[2], y: cy, r: r * 0.78, name: sm ? 'Red cell' : 'Red blood cell', labelAt: { x: xs[2], y: P.band[0] + (sm ? 22 : 20) } });
      F.text(l3, xs[2], gy, 'no nucleus', 'fk-gloss', { anchor: 'middle', fill: RBC_TEXT });
    }
    nm(f, 'fold', 'The beta chain, folded', ['146 amino acids. Hydrophobic ones pack', 'inside; charged ones face the water'], T.beta.text);
    // its cards stand in the free ground beside it (desktop) or under it, so that its name and the rows above stay in sight (on a
    // tablet in one line, over the codon list's heading and key and left of the red cell's words)
    hbNames(m, P.K === 9 ? () => [778, P.band[0] + 26] : (q, w) => [Math.min(clamp(q.x + q.width / 2 - w / 2, 6, P.w - w - 6), P.K === 5 ? 464 - w : Infinity), P.K === 5 ? P.strip.y - 55.5 : q.y + q.height + 7]);
    bands.push([b1, l1], [b2, l2], [b3, l3]);
    ly.anim.band = bands;
    strip(band, lab, { mode: 'rna', seq: SEQ, aaTo: 9, trimmed: true });
  }
  function hbNames(m, seat = null) {
    m.alpha.classList.add('g2p-alpha');
    // narrow beside the molecule; under it, one line of words, on a tablet in the name's own line
    const form = !seat ? 0 : P.K === 9 ? 1 : 2;
    const add = (node, name, words, fill) => (form === 2 && P.K === 5 ? names.add(node, { kind: 'hb', name: '', label: name, gloss: [[[`${name}  `, 'fk-name', fill], [words[form], 'fk-gloss', INK.type2]]], fill }) : nm(node, 'hb', name, [].concat(words[form]), fill));
    const a = add(m.alpha, 'Alpha chains', [['Two of hemoglobin’s four chains,', 'made from two other genes'], ['Two of hemoglobin’s', 'four chains, made from', 'two other genes'], 'Two of the four chains, made from two other genes'], RBC_TEXT);
    const b = add(m.beta, 'Beta chains', [['Two of the four: the chain', 'this gene makes'], ['Two of the four:', 'the chain this gene', 'makes'], 'Two of the four: the chain this gene makes'], T.beta.text);
    a.seat = b.seat = seat;
  }

  // ---------------------------------------------------------------- the sandbox (step 6)
  function* s6(ly) {
    ly.content = sandbox(ly, mut);
    yield;
    bindTiles();
  }
  /** the sandbox's look for a change m (or none): drawn into ly's three groups */
  function sandbox(ly, m) {
    const seq = m ? withBase(SEQ, m.i, m.b) : SEQ;
    const v = m ? verdict(m) : null;
    const kind = v ? v.kind : 'none';
    const k = m ? m.k : 6;
    const G = grid(P, sandK0(P, k));
    const { art, band, lab } = ly;
    const cs = codons(seq), aa = tr(cs[k]), aa0 = tr(codons(SEQ)[k]);
    const parts = { column: g(art), dna: g(art), mrna: g(art), trna: g(art), aa: g(art), band: g(band), strip: g(band), lab: g(lab) };
    if (m) column(parts.column, G, k);
    const stop = kind === 'stop';
    codonLines(parts.column, G, stop ? Array.from({ length: k - 2 }, (_, q) => q + 1) : [1, 2, 3, 4, 5, 6, 7, 8].filter((q) => !m || q !== k));
    let rb = null;
    if (stop) {
      rb = riboAt(parts.column, G, k - 1);
      nm(rb.small, 'ribosome', 'Ribosome, small subunit', ['Reached a stop codon:', 'no tRNA fits it'], T.ribo.text);
      nm(rb.large, 'ribosome', 'Ribosome, large subunit', ['Lets the finished part of the chain go'], T.ribo.text);
    }
    const D = dnaRows(parts.dna, G, { seq, emph: 'context', tInk: QUIET, changed: m ? m.i : -1, cInk: INK.type, buttons: true, lead: !m && P.K === 9 });   // before a change, the letters to tap lead
    E.tiles = D.coding;
    const after = [];
    if (stop) for (let i = (k + 1) * 3; i < 27; i++) after.push(i);
    mrnaRow(parts.mrna, G, { seq, by: P.yM, emph: 'context', deep: m ? [k * 3, k * 3 + 1, k * 3 + 2] : [], faint: after, changed: m ? m.i : -1, xEnd: P.win[0] + P.win[2] + 10 });
    let rf = null;
    if (m && !stop) {
      const t = trnaAt(parts.trna, G, k, anticodon(rna(cs[k])));
      nm(t, 'trna', 'Transfer RNA (tRNA)', [`Its anticodon ${anticodon(rna(cs[k]))} fits the codon ${rna(cs[k])};`, `it brings ${NAME[aa]}`], T.rna.text);
    }
    if (stop) {
      const tp = trnaAt(parts.trna, G, k - 1, anticodon(rna(cs[k - 1])), { quiet: true });
      nm(tp, 'trna', 'Transfer RNA (tRNA)', ['Holds the chain made so far'], T.rna.text);
      rf = factorAt(parts.trna, G, k, rna(cs[k]));
      rf.grp.classList.add('g2p-rf');
      // the ring takes in the stop codon the factor fits (passing over its letters and inside the
      // neighbours'), so the card opens above the message, clear of the letters
      const rr = G.cw / 2 + (G.cp - G.cw) + P.tile / 2 - P.size * 0.35 - 6, ry = P.yM + 55;
      names.add(rf.grp, { kind: 'rf', name: 'Release factor', gloss: ['Shaped like a tRNA; its tip fits any', 'of the three stop codons. It carries no', 'amino acid, so the chain is let go'], fill: T.rf.text, at: () => [G.cx(k), ry, rr] });
    }
    const was = m && aa !== aa0 && !stop ? { [k]: aa0 } : {};
    const A = aaRow(parts.aa, parts.lab, G, { seq, to: stop ? k : 9, link: stop ? [1, k - 1] : [1, 8], trimmed: true, stopAt: stop ? k : -1, unread: stop ? [...Array(9).keys()].filter((q) => q > k) : [], was: stop ? { [k]: aa0 } : was, fadeExcept: m ? k : null });
    if (m && !stop) A.beads[k]?.setAttribute('data-g2p', 'new');
    numbers(parts.lab, G);
    if (m) nm(parts.column.firstChild, 'column', `Codon ${k}: ${cs[k]}`, [`was ${codons(SEQ)[k]} (${NAME[aa0]})`, stop ? 'now a stop codon' : `now ${NAME[aa]}`], INK.type);

    // names on the window
    const L = parts.lab;
    poreName(L);
    if (P.K === 9) {
      dnaName(L, { over: ['coding strand'], under: ['Tap a letter'], underCls: 'fk-name' });
      rowName(L, P.yM + 24, 'mRNA copy', ['part of the', 'message'], T.rna.text);
      rowName(L, P.beadY + 5, 'Amino acids', []);
      // right of the ribosome; at the last codon, where it stands against the frame, under the window, its line up the strip between the codon's readout and the frame, to the factor's outer rim
      if (stop && k < 8) F.label(L, { x: rb.right[0] + (k < 7 ? 18 : 10), y: P.yM + (k < 7 ? 100 : 92), name: 'Release factor', gloss: k < 7 ? ['fits a stop codon,', 'carries no amino acid'] : ['fits a stop', 'codon, carries', 'no amino acid'], fill: T.rf.text, to: [rf.mid[0], rf.mid[1]] });
      else if (stop) F.label(L, { x: P.win[0] + P.win[2] - 6, y: P.band[0] + 34, name: 'Release factor', gloss: ['fits a stop codon,', 'carries no amino acid'], fill: T.rf.text, anchor: 'end', to: [rf.mid[0] + 17, rf.mid[1] - 15], from: [P.win[0] + P.win[2] - 9, P.band[0] + 20] });
    } else {
      F.caps(L, 12, P.yT + 24, P.K === 5 ? 'DNA · coding strand' : 'DNA', { fill: INK.type2 });
      if (stop) mrnaNameBeside(L, rb, T.rna.text);
      else F.caps(L, 12, P.yM - 13, 'mRNA copy · part of the message', { fill: T.rna.text });
      if (stop && k < 8) F.label(L, { x: P.w - (P.K === 3 ? 9 : 12), y: P.beadY - 24, name: 'Release factor', gloss: [], fill: T.rf.text, anchor: 'end', to: [rf.mid[0], rf.mid[1]] });
      // (at the last codon as on desktop: under the window, its line up beside the codon's readout to the factor's outer rim)
      else if (stop) { const xr = P.win[0] + P.win[2]; F.label(L, { x: xr - 4, y: P.band[0] + (P.K === 3 ? 19 : 24), name: 'Release factor', gloss: [], fill: T.rf.text, anchor: 'end', to: [rf.mid[0] + (P.K === 3 ? 12 : 15), rf.mid[1] - 10], from: [xr - (P.K === 3 ? 8 : 12), P.band[0] + (P.K === 3 ? 6 : 10)] }); }
    }
    E.sandG = G;
    outcome(parts, kind, { k, aa, aa0, seq, G });
    // the strip (tablet, phone): the control there
    const S = strip(parts.strip, parts.lab, { mode: 'dna', seq, aaTo: 9, changed: m ? m.i : -1, buttons: true, stopAt: stop ? k : -1, trimmed: true });
    if (S) E.tiles = S.tiles;
    E.stripGeo = S;
    E.sandG = G;
    return parts;
  }


  /**
   * the mRNA row's name on a narrow stage where a ribosome sits on the row: one line on the left if
   * it clears the ribosome; else two lines right-aligned just over the row; else the short name (as
   * on step 4) on whichever side of the dome has room; else two lines level with "Cytoplasm"
   */
  function mrnaNameBeside(L, rb, fill) {
    const [cx, top] = rb.top, x0 = cx - rb.hw, x1 = cx + rb.hw, room = 10;
    const clear = (t) => { const b = t.getBBox(); return b.y + b.height <= top - 2 || b.x + b.width + room <= x0 || b.x - room >= x1; };
    const two = (xR, y) => [F.caps(L, xR, y, 'mRNA copy', { fill, anchor: 'end' }), F.caps(L, xR, y + 16, 'part of the message', { fill, anchor: 'end' })];
    const tries = [
      () => [F.caps(L, 12, P.yM - 12, 'mRNA copy · part of the message', { fill })],
      () => two(P.w - 12, P.yM - 25),
      () => [F.caps(L, 12, P.yM - 12, 'mRNA copy', { fill })],
      () => [F.caps(L, P.w - 12, P.yM - 12, 'mRNA copy', { fill, anchor: 'end' })],
    ];
    for (const t of tries) {
      const ts = t();
      if (ts.every(clear)) return;
      for (const n of ts) n.remove();
    }
    two(P.pore - P.pw / 2 - 12, P.yEnv + 24);
  }

  /** what the change does, in the band */
  function outcome(parts, kind, { k, aa, aa0 }) {
    const b = parts.band, L = parts.lab;
    const wide = P.K === 9, sm = P.K === 3;
    const bx0 = wide ? 232 : 12, by0 = P.band[0];
    if (wide) legend(L, 26, by0 + 26);
    const ly0 = by0 + (sm ? 18 : 24);
    const line = (txt, txt2) => { F.caps(L, bx0, ly0, txt, { fill: INK.type2 }); if (txt2) F.caps(L, bx0, ly0 + 16, txt2, { fill: INK.type2 }); };
    if (kind === 'sickle' || kind === 'hbc' || kind === 'none' || (kind === 'silent' && k === 6)) {
      const joined = kind === 'sickle';
      const spot = kind === 'none' || kind === 'silent' ? 'Glu' : aa;
      const r = wide ? 76 : sm ? 34 : 52, cy = by0 + (wide ? 133 : sm ? 82 : 112);
      const ny = cy + r + 21;   // the phone's names, under the row: the residue's (left) and the cell's (right)
      const n = wide && joined ? 3 : 2;
      // the phone's names lie under the row: their leader runs beside the name, then up to the residue
      const under = (name, m) => ({ from: [F.measureLabel(L, { x: bx0, y: ny, name }).x1 + 6, ny - 5], via: [[m.spot[0], ny - 5]] });
      // the original sequence: its outcome stays context, so the letters to change lead
      const mols = molecules(b, { cx0: wide ? (joined ? 322 : 360) : sm ? 56 : 84, cy, r, n, spot, joined, fade: kind === 'none' ? 0.34 : 0 });
      for (const m of mols) hbNames(m);
      const last = mols[n - 1];
      const cellAt = wide ? { x: 1040, y: cy + 4, r: 80 } : sm ? { x: 290, y: cy, r: 26 } : { x: 546, y: cy + 6, r: 40 };
      const side = !sm;   // the residue's label beside the last molecule (desktop, tablet) or under the row (phone)
      if (joined) {
        if (wide) line('Both copies changed, low oxygen: the molecules chain into a fiber');
        else if (sm) line('Both copies changed, low oxygen:', 'the molecules chain into a fiber');
        else line('Both copies changed, low oxygen: the molecules', 'chain into a fiber');
        // one leader, to the valine at the fiber's free end: the same bead sits in a pocket at every joint
        F.label(L, side ? { x: last.spot[0] + (wide ? 34 : 24), y: cy - (wide ? 44 : 34), name: 'Valine at 6', gloss: wide ? ['hydrophobic: it fits the', 'next molecule’s pocket'] : ['hydrophobic: it fits', 'the next pocket'], fill: T.oily.text, to: [last.spot[0] + (wide ? 6 : 4), last.spot[1] - last.spotR - 1] } : { x: bx0, y: ny, ...under('Valine at 6', last), name: 'Valine at 6', gloss: ['hydrophobic: it fits the pocket'], fill: T.oily.text, to: [last.spot[0], last.spot[1] + last.spotR + 1] });
        const cell = sickleCell(b, wide ? { x: 1040, y: cy + 12, r: 94 } : { x: cellAt.x - (sm ? 7 : 8), y: cy + 4, r: sm ? 31 : 46 });
        F.label(L, wide ? { x: 1132, y: P.band[1] - 20, name: 'Sickled red cell', gloss: [], fill: RBC_TEXT, anchor: 'end' } : { x: P.w - 12, y: sm ? ny : cy + 52, name: sm ? 'Sickled' : 'Sickled cell', gloss: [], fill: RBC_TEXT, anchor: 'end' });
        nm(cell, 'cell', 'Sickled red blood cell', ['Rigid fibers bend it into a crescent;', 'it breaks early and blocks small vessels'], RBC_TEXT);
      } else {
        const glu = spot === 'Glu';
        line(kind === 'hbc' ? 'Low oxygen: no fibers form' : 'Low oxygen: the molecules stay apart');
        const nmx = glu ? 'Glutamic acid at 6' : 'Lysine at 6';
        F.label(L, side ? { x: last.spot[0] + (wide ? 30 : 22), y: cy - 30, name: nmx, gloss: ['charged: it does not fit', 'the hydrophobic pocket'], fill: T[glu ? 'neg' : 'pos'].text, to: [last.spot[0] + 5, last.spot[1] - last.spotR] } : { x: bx0, y: ny, ...under(nmx, last), name: nmx, gloss: ['charged: no fit, so no fiber'], fill: T[glu ? 'neg' : 'pos'].text, to: [last.spot[0], last.spot[1] + last.spotR + 1] });
        const nmCell = kind === 'none' ? 'Red blood cell' : 'The red cell does not sickle';
        const emph = kind === 'none' ? 'context' : 'subject';
        if (wide) matureCell(b, L, { ...cellAt, emph, name: nmCell, labelAt: { x: cellAt.x, y: by0 + 24 } });
        else {
          matureCell(b, L, { ...cellAt, emph, name: null });
          F.label(L, { x: P.w - 12, y: sm ? ny : cellAt.y - cellAt.r - 28, name: kind === 'none' ? 'Red blood cell' : 'The red cell', gloss: kind === 'none' ? [] : ['does not sickle'], fill: RBC_TEXT, glossFill: RBC_TEXT, anchor: 'end' });
        }
      }
      return;
    }
    if (kind === 'stop') {
      const n = k - 1;
      F.text(L, bx0, by0 + (wide ? 56 : sm ? 40 : 44), [[String(n), 'fk-read fk-num', INK.type], [' of 146 amino acids', 'fk-name', INK.type2]], 'fk-read');
      const cy = by0 + (wide ? 124 : sm ? 92 : 104);
      const fr = wide ? { cx: 520, r: 78 } : sm ? { cx: 50, r: 34 } : { cx: 84, r: 44 };
      const fc = foldedChain(b, { cx: fr.cx, cy: cy + (wide ? 10 : 0), r: fr.r, fade: 0.62 });
      nm(fc, 'fold', 'The full chain, folded', ['146 amino acids: what this copy', 'of the gene can no longer make'], INK.type3);
      F.label(L, wide ? { x: bx0, y: cy + 36, name: 'The full chain', gloss: ['folded'], fill: INK.type3, glossFill: INK.type3, to: [fr.cx - fr.r - 4, cy + 30] } : { x: fr.cx, y: cy + fr.r + 22, name: 'The full chain', gloss: [], fill: INK.type3, anchor: sm ? 'start' : 'middle', ...(sm ? { x: 12 } : {}) });
      const sp = wide ? 34 : sm ? 24 : 30, fx0 = wide ? E.sandG.cx(n) - ((n - 1) * sp) / 2 : sm ? 130 : 220;   // under the chain's last amino acid
      const pts = Array.from({ length: n }, (_, i) => [fx0 + i * sp, cy - 6 + (i % 2 ? 9 : -7)]);
      const frag = g(b);
      thread(frag, F.I.toD(F.I.spline(pts, false, 0.5), 1), wide ? 3 : 2.4);
      beadRow(frag, codons(SEQ).slice(1, k).map(tr).map((a, i) => ({ x: pts[i][0], y: pts[i][1], r: wide ? 13 : 9.5, aa: a })));
      nm(frag, 'fold', `The released chain: ${n} amino acids`, ['Far too short to fold into', 'beta-globin’s shape'], INK.type);
      F.label(L, { x: fx0 - 10, y: cy + (wide ? 44 : 34), name: 'Released', gloss: ['too short to fold'], fill: INK.type });
      if (wide) { const ax = E.sandG.cx(n); F.arrow(b, [[ax, P.win[1] + P.win[3] + 6], [ax, cy - 30]], { color: INK.type2, w: 1.5, head: 8 }); }
      return;
    }
    if (kind === 'silent') {
      if (wide) line('Same amino acid: the protein is unchanged'); else line('Same amino acid:', 'the protein is unchanged');
      const cy = by0 + (wide ? 128 : sm ? 84 : 106), r = wide ? 84 : sm ? 36 : 56;
      const xs = wide ? [420, 700, 980] : sm ? [52, 164, 276] : [96, 300, 504], c = wide ? 14 : 6, hw = r * 1.09;   // c: an arrow's clearance; hw: hemoglobin's half-width
      const f = foldedChain(b, { cx: xs[0], cy, r });
      nm(f, 'fold', 'The beta chain, folded', ['Unchanged: the same 146 amino acids'], T.beta.text);
      arrow(b, xs[0] + r * 1.04 + c, xs[1] - hw - c, cy);
      const m = hemoglobin(b, { cx: xs[1], cy, r, spot: null, pocket: false });
      hbNames(m);
      arrow(b, xs[1] + hw + c, xs[2] - r * 0.85 - c, cy);
      matureCell(b, L, { x: xs[2], y: cy, r: r * 0.85, name: null });
      return;
    }
    // any other swap: the old amino acid and the new, by class
    line(wide ? `One amino acid swapped at position ${k}` : `One amino acid swapped at ${k}`);
    const cy = by0 + (wide ? 118 : sm ? 62 : 84), r = wide ? 26 : 18, ny = cy + r + (sm ? 22 : 24);
    const x1 = wide ? 360 : sm ? 60 : 90, x2 = wide ? 640 : sm ? 230 : 330;
    bead(b, x1, cy, r, aa0, { fade: 0.35 }); bead(b, x2, cy, r, aa);
    arrow(b, x1 + r + 16, x2 - r - 16, cy);
    F.label(L, { x: x1, y: ny, name: cap(NAME[aa0]), gloss: [CLASS_GLOSS[aaClass(aa0)].toLowerCase()], anchor: 'middle', fill: INK.type2 });
    F.label(L, { x: x2, y: ny, name: cap(NAME[aa]), gloss: [CLASS_GLOSS[aaClass(aa)].toLowerCase()], anchor: 'middle', fill: beadRole(aa).text || INK.type });
    if (wide) F.lines(L, 780, cy - 6, ['Whether it matters depends on', 'where it sits in the folded chain'], 'fk-gloss', { fill: INK.type2 });
    else F.text(L, bx0, ny + (sm ? 46 : 52), 'Its effect depends on where it sits in the fold', 'fk-gloss', { fill: INK.type2 });
  }

  // ================================================================ draw
  function* draw(root, Ld) {
    idle?.cancel();
    P = { ...GEO[Ld.name], name: Ld.name, w: Ld.w, h: Ld.h, x0: Ld.x0, x1: Ld.x1 };
    E = { root, scale: root.getScreenCTM()?.a, layers: [] };
    closeChoices(true);
    const [wx, wy, ww, wh] = P.win;
    E.bandRoot = g(root);
    const mag = F.magnifier(root, { x: wx, y: wy, w: ww, h: wh, fill: T.cyt });
    // the nucleus and its envelope: one group, drawn where the first view has it and moved to each step's
    // (its top runs above the window, so the fill still meets the window's edge)
    const y0 = P.views.gene.yEnv, top = wy - 200;
    const shell = g(mag.inner);
    const nucRect = el('rect', { x: wx - 2, y: top, width: ww + 4, height: y0 - top, fill: T.nuc, class: 'fk-ground' }, shell);
    chromatin(shell, { x0: wx - 20, x1: wx + ww + 20, y0: top, y1: y0 - 22 });
    const env = F.nuclearEnvelope(shell, { x0: wx - 20, x1: wx + ww + 20, y: y0, th: 16, side: -1, pores: [P.pore], pw: P.pw, entity: 'rbc', emph: 0.8 });
    env.grp.setAttribute('data-fk-ground', '');
    env.pores[0].grp.replaceChildren(); porePart(env.pores[0].grp, { x: P.pore, y: y0, W: P.pw, th: 16 });
    E.mid = g(mag.inner);
    E.labRoot = g(root, { class: 'g2p-labels' });
    const base = g(E.labRoot), cx = P.K === 9 ? 26 : 12;
    E.shell = [shell, base];
    E.shellY = VIEW.map((v) => P.views[v].yEnv - y0);
    F.caps(base, cx, y0 - 14, 'Nucleus', { fill: INK.type2 });
    F.caps(base, cx, y0 + 25, 'Cytoplasm', { fill: INK.type2 });
    names.add(nucRect, { kind: 'nucleus', name: 'Nucleus', gloss: ['Holds the DNA, which never leaves it'], fill: INK.type });
    names.add(env.pores[0].grp, { kind: 'pore', name: 'Nuclear pore', gloss: ['A channel through the nucleus’s envelope;', 'the mRNA copy leaves through it'], fill: INK.type, pad: 8 });
    VIEW.forEach((_, i) => layer(i));
    E.popRoot = g(root);
    for (const ly of E.layers) F.setAutoAlpha([ly.art, ly.band, ly.lab], 0);
    yield;
    while (!drawLayer(Math.max(0, stepIndex), false)) yield;
    const own = E;
    idle = F.later(() => { const i = own.layers.findIndex((ly) => !ly.drawn); if (i >= 0) drawLayer(i, false); else names.sync(); return i < 0; });
  }
  /** run fn with the geometry of one view as P */
  function within(V, fn) {
    const keep = P;
    P = V;
    try { return fn(); } finally { P = keep; }
  }
  /** the loose chromatin of the nucleus, tone on tone: the rest of the DNA, a long fiber folded to and fro */
  function chromatin(p, { x0, x1, y0, y1 }) {
    const rnd = F.rng(5), rows = Math.round((y1 - y0) / 34);
    let d = '';
    for (let j = 0; j < rows; j++) {
      const pts = [], y = y0 + ((j + 0.6) / rows) * (y1 - y0);
      for (let x = x0; x <= x1 + 40; x += 34 + rnd() * 26) pts.push([x, y + (rnd() - 0.5) * 34]);
      d += F.I.toD(F.I.spline(pts, false, 0.6), 1);
    }
    el('path', { d, fill: 'none', stroke: T.nucLine, 'stroke-width': 9, 'stroke-linecap': 'round', class: 'fk-ground' }, p);
  }

  // ================================================================ the stepper
  const LY = (i) => [E.layers[i].art, E.layers[i].band, E.layers[i].lab];
  const swap = (tl, from, to, at = 0, d = 0.5) => {
    F.fade(tl, LY(to), 1, at, d);
    if (from >= 0) F.fade(tl, LY(from), 0, at + d * 0.6, d);
  };
  /** the window moves to step i's view: the envelope goes with it */
  const look = (tl, i) => tl.to(E.shell, { y: E.shellY[i], duration: 0.6, ease: F.EASE.fade }, 0);
  /** the tweens of what a layer holds: move(its parts) puts them on the step's timeline, now or once the layer is drawn (drawLayer());
   *  meanwhile and after, an empty tween as long as all of them (last: s) keeps the step's length */
  const act = (tl, i, last, move) => {
    const ly = E.layers[i];
    tl.to({}, { duration: last }, 0);
    ly.move = () => move(ly.anim);
    if (ly.drawn) ly.move();
  };
  const steps = [
    { enter(tl) { swap(tl, -1, 0, 0, 0.6); } },
    { // the strands part where the polymerase sits; the copy is built on the template
      enter(tl) {
        swap(tl, 0, 1, 0, 0.45);
        look(tl, 1);
        act(tl, 1, Math.max(1.85, 1.5 + 0.03 * (BUB.lane1 - 3 * k0Of(P, 's2'))), (a) => {
          tl.fromTo(a.pol, { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0.1);
          tl.fromTo(a.lifted, { y: P.lift }, { y: 0, duration: F.DUR.move, ease: F.EASE.move }, 0.3);
          tl.fromTo(a.hy, { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.3, stagger: 0.06, ease: F.EASE.fade }, 0.9);
          tl.fromTo(a.lane, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.3, stagger: 0.03, ease: F.EASE.fade }, 1.2);
          tl.fromTo(a.arrive, { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.35 }, 1.5);
        });
      },
    },
    { // the copy threads the pore, 5′ end first, and is re-lettered in the cytoplasm
      enter(tl) {
        swap(tl, 1, 2, 0, 0.45);
        look(tl, 2);
        act(tl, 2, 2.75 + 0.025 * (3 * P.K + 1), (a) => {
          tl.fromTo(a.thread, { attr: { 'stroke-dashoffset': a.threadFrom } }, { attr: { 'stroke-dashoffset': a.threadTo }, duration: 2.2, ease: 'power1.inOut' }, 0.6);
          tl.fromTo(a.cyto, { opacity: 0 }, { opacity: 1, duration: 0.25, stagger: 0.025 }, 2.5);
        });
      },
    },
    { // the ribosome closes on the message and reads it, codon by codon
      enter(tl) {
        const per = 0.26;
        swap(tl, 2, 3, 0, 0.45);
        look(tl, 3);
        act(tl, 3, 0.95 + per * 7, (a) => {
          tl.fromTo(a.rib.small, { y: -12 }, { y: 0, duration: 0.5 }, 0.2).fromTo(a.rib.large, { y: 12 }, { y: 0, duration: 0.5 }, 0.2);
          const n = a.beads.filter(Boolean).length;
          // a fixed origin: measured from the box, it would depend on whether the small subunit had yet closed
          tl.fromTo(a.mv, { x: a.dx }, { x: 0, svgOrigin: '0 0', duration: per * 7, ease: 'none' }, 0.6);
          const bs = a.beads.filter(Boolean), cs = a.codes.filter(Boolean);
          tl.fromTo(bs, { opacity: 0 }, { opacity: 1, duration: 0.2, stagger: (per * 7) / Math.max(1, n - 1) }, 0.6);
          tl.fromTo(cs, { opacity: 0 }, { opacity: 1, duration: 0.2, stagger: (per * 7) / Math.max(1, n - 1) }, 0.7);
          tl.fromTo(a.trnas, { opacity: 0 }, { opacity: 1, duration: 0.35 }, 0.6 + per * 7 - 0.2);
          tl.fromTo(a.late, { opacity: 0 }, { opacity: 1, duration: 0.35 }, 0.6 + per * 7);
          if (a.link) tl.fromTo(a.link, { attr: { 'stroke-dashoffset': a.linkGrow } }, { attr: { 'stroke-dashoffset': 0 }, duration: per * 7, ease: 'none' }, 0.6);
        });
      },
    },
    { // the ribosome lets go; the chain folds; four chains make hemoglobin, which fills red cells
      enter(tl) {
        swap(tl, 3, 4, 0, 0.4);
        act(tl, 4, 1.95, (a) => {
          tl.fromTo(a.rib, { x: 0, opacity: 1 }, { x: 260, opacity: 0, duration: 0.9, ease: 'power1.in' }, 0.2);
          a.band.forEach((pair, q) => tl.fromTo(pair, { opacity: 0 }, { opacity: 1, duration: 0.45 }, 0.6 + q * 0.45));
        });
      },
    },
    { enter(tl) { swap(tl, 4, 5, 0, 0.5); } },
  ];

  // ================================================================ sandbox behaviour
  const card = ctx.ui.infoCard({ placement: 'below', empty: null, closable: false });
  function sandboxIntro() {
    card.show({ kicker: 'Change one base', title: 'Edit the gene', body: `<p>Try one of the suggestions, or tap any letter of the coding strand after the start codon to pick a replacement. One change at a time.</p>` });
  }
  function redrawSandbox(animate) {
    const ly = E.layers[5];
    const old = ly.content;
    const keep = [ly.art, ly.band, ly.lab];
    mutTl?.progress(1); mutTl?.kill(); mutTl = null;
    const parts = within(seen(P, 'work'), () => sandbox(ly, mut));
    ly.content = parts;
    bindTiles();
        const kill = () => { for (const n of Object.values(old)) n.remove(); };
    if (!animate || ctx.reducedMotion || !ctx.visible || document.hidden) { kill(); names.sync(); return; }
    const tl = gsap.timeline({ onComplete: () => { kill(); mutTl = null; names.sync(); } });
    mutTl = tl;
    // old out, then the change ripples down the column: DNA → mRNA → tRNA → amino acid → outcome
    tl.to(Object.values(old), { opacity: 0, duration: 0.3 }, 0);
    tl.fromTo([parts.dna, parts.lab, parts.strip], { opacity: 0 }, { opacity: 1, duration: 0.35 }, 0.05);
    tl.fromTo(parts.column, { opacity: 0 }, { opacity: 1, duration: 0.35 }, 0.1);
    tl.fromTo(parts.mrna, { opacity: 0 }, { opacity: 1, duration: 0.35 }, 0.3);
    tl.fromTo(parts.trna, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, ease: F.EASE.move }, 0.5);
    tl.fromTo(parts.aa, { opacity: 0 }, { opacity: 1, duration: 0.35 }, 0.7);
    tl.fromTo(parts.band, { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0.9);
    void keep;
  }
  function applyChange(m, { quiet = false } = {}) {
    closeChoices(true);
    hideTag();
    const was = mut;
    mut = m ? { ...m, i: m.k * 3 + m.j } : null;
    if (!mut) {
      chips?.set(null);
      if (was) redrawSandbox(true);
      if (!quiet) sandboxIntro();
      return;
    }
    const v = verdict(mut);
    const preset = PRESETS.find((x) => x.k === mut.k && x.j === mut.j && x.b === mut.b);
    chips?.set(preset ? preset.value : null);
    redrawSandbox(true);
    verdictCard();
    if (!quiet) ctx.announce(`${v.kicker}. ${v.title}.`);
  }

  // the letter buttons: the coding tiles (desktop) or the strip (tablet, phone)
  function tileLabel(i, seq) { const k = Math.floor(i / 3), j = i % 3; return `${k === 0 ? 'start codon' : `codon ${k}`}, base ${j + 1}, ${seq[i]}`; }
  function bindTiles() {
    if (!E?.tiles) return;
    const seq = mut ? withBase(SEQ, mut.i, mut.b) : SEQ;
    const boxes = E.tiles.map((t) => (t && !t.querySelector('.g2p-hit') ? t.getBBox() : null));   // (read together, before any is written)
    E.tiles.forEach((t, i) => {
      if (!t) return;
      t.classList.add('g2p-btn');
      t.setAttribute('role', 'button');
      t.setAttribute('aria-label', tileLabel(i, seq));
      t.setAttribute('aria-haspopup', 'dialog');
      t.setAttribute('aria-expanded', 'false');
      t.setAttribute('tabindex', live() ? '0' : '-1');
      t.setAttribute('aria-disabled', live() ? 'false' : 'true');
      if (boxes[i]) {
        const b = boxes[i];
        const hw = Math.max(b.width + 2, P.strip ? P.strip.pad : P.pitch - 1), hh = Math.max(44, b.height);
        el('rect', { class: 'g2p-hit', x: fx(b.x + b.width / 2 - hw / 2), y: fx(b.y + b.height / 2 - hh / 2), width: fx(hw), height: fx(hh), fill: 'transparent' }, t);
      }
      t.onclick = (e) => { e.stopPropagation(); onTile(i); };
      t.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTile(i); } };
      t.onfocus = () => showTag(i);
      t.onblur = () => hideTag();
      t.onpointerenter = () => { if (!open) showTag(i); };
      t.onpointerleave = () => hideTag();
    });
  }
  function tileAnchor(i) {
    if (P.strip) { const S = E.stripGeo; return { x: S.xs[i], top: S.ys[i], bottom: S.ys[i] + P.strip.tall, tag: [S.xs[Math.floor(i / 3) * 3 + 1], S.ys[i] + P.strip.tall + 1] }; }
    const G = E.sandG;
    const W = seen(P, 'work');
    return { x: G.x(i), top: W.yC + ROOT, bottom: W.yC + ROOT + P.H + 8, tag: [G.cx(Math.floor(i / 3)), W.yT + 12] };
  }
  // a small paper tag naming the codon a tile belongs to (focus or hover)
  let tagG = null;
  function showTag(i) {
    if (!live() || open) return;
    hideTag();
    const k = Math.floor(i / 3), seq = mut ? withBase(SEQ, mut.i, mut.b) : SEQ, cod = seq.slice(k * 3, k * 3 + 3), a = tr(cod);
    const txt = `${k === 0 ? 'Start codon' : `Codon ${k}`} · ${cod} → ${a === 'Stop' ? 'stop' : NAME[a]}`;
    const an = tileAnchor(i);
    tagG = g(E.popRoot, { class: 'fk-card', 'pointer-events': 'none' });
    const t = F.text(tagG, 0, 0, txt, 'fk-gloss', { anchor: 'middle', fill: INK.type });
    const bb = t.getBBox(), w = bb.width + 16, h = P.strip ? 22 : 24;
    // under the codon in the window, clear of the pore and its name; in the strip under its letters, over the amino acid it spells out
    const cx = clamp(an.tag[0], P.win[0] + w / 2 + 4, (P.strip ? P.win[0] + P.win[2] : P.pore - P.pw / 2 - 34) - w / 2 - 4), y = an.tag[1];
    t.setAttribute('x', fx(cx)); t.setAttribute('y', fx(y + h - 7.5));
    tagG.insertBefore(el('rect', { class: 'fk-card-plate', x: fx(cx - w / 2), y: fx(y), width: fx(w), height: h, rx: 5, fill: INK.paper, stroke: INK.lead, 'stroke-width': 1 }), t);
  }
  function hideTag() { tagG?.remove(); tagG = null; }

  // the choices: a card in the stage on desktop and tablet; the info card under the stage on phones
  let pop = null;
  function verdictCard() {
    if (!mut) { sandboxIntro(); return; }
    const v = verdict(mut);
    card.show({ kicker: v.kicker, title: v.title, badge: { kind: v.badge, label: '' }, body: `<p>${v.text}</p>` });
  }
  function closeChoices(silent = false) {
    if (pop) { pop.remove(); pop = null; }
    if (open && P?.K === 3 && live()) verdictCard();
    if (open && E?.tiles?.[open.i]) { E.tiles[open.i].setAttribute('aria-expanded', 'false'); if (!silent) E.tiles[open.i].focus({ preventScroll: true }); }
    open = null;
  }
  function onTile(i) {
    if (!live()) return;
    if (open && open.i === i) { closeChoices(); return; }
    closeChoices(true);
    hideTag();
    open = { i };
    const t = E.tiles[i];
    t.setAttribute('aria-expanded', 'true');
    const k = Math.floor(i / 3), j = i % 3;
    const seq = mut ? withBase(SEQ, mut.i, mut.b) : SEQ;
    const cod = seq.slice(k * 3, k * 3 + 3), now = cod[j];
    const choices = [...'ACGT'].filter((b) => b !== now).map((b) => ({ b, next: cod.slice(0, j) + b + cod.slice(j + 1) }));
    const pick = (b) => { const orig = SEQ[i]; open = null; applyChange(b === orig ? null : { k, j, b }); E.tiles[i]?.focus({ preventScroll: true }); };
    if (P.K === 3) {
      if (k === 0) { card.show({ kicker: 'Start codon · ATG', title: 'Locked', badge: { kind: 'no', label: '' }, body: '<p>Changing the start signal would stop the protein being made at all.</p>', scroll: true }); return; }
      const body = ctx.h('div', null, ctx.h('p', { class: 'g2p-codonline' }, `Codon ${k} reads ${cod}. Replace base ${j + 1} (${now}) with:`));
      const row = ctx.h('div', { class: 'g2p-choices' });
      for (const c of choices) {
        const btn = ctx.h('button', { type: 'button', class: 'g2p-choice', 'aria-label': `Change to ${c.b}, making ${c.next}` }, ctx.h('span', null, c.b), ctx.h('small', null, c.next));
        btn.addEventListener('click', () => pick(c.b));
        row.append(btn);
      }
      body.append(row);
      card.show({ kicker: `Codon ${k} · base ${j + 1}`, title: 'Choose a new base', body, scroll: true });
      return;
    }
    // the in-stage card
    const an = tileAnchor(i);
    pop = g(E.popRoot, { class: 'fk-card g2p-pop', role: 'dialog', 'aria-label': k === 0 ? 'Start codon: locked' : `Codon ${k}, base ${j + 1}: choose a new base` });
    const plate = el('rect', { class: 'fk-card-plate', rx: 8, fill: INK.paper, stroke: INK.lead, 'stroke-width': 1 }, pop);
    const bw = 58, bh = 50, gap = 8, locked = k === 0;
    // Its edges fall between letters and between rows, so that nothing under it is left in halves. Desktop: from under the coding
    // letters down over the template's, over six columns round the tile. Tablet: over the codon's own column of the strip,
    // from under its tiles down to the next row but one, and for the last row as far up
    const S = E.stripGeo, G = E.sandG, row = P.strip ? Math.floor(k / P.strip.per) : 0;
    const below = !P.strip || row < 2;
    const h = locked && !P.strip ? 62 : 84, i0 = clamp(i - 3, 0, 21);
    const [x0, x1] = P.strip ? [S.xs[k * 3] - P.strip.pad / 2 - 23, S.xs[k * 3 + 2] + P.strip.pad / 2 + 23] : locked ? [G.l(0) - 6, G.l(7) + G.tile + 0.5] : [G.l(i0) - 2, G.l(i0 + 5) + G.tile + 2];
    const w = x1 - x0, y0 = below ? an.bottom + (P.strip ? 5 : -2) : an.top - h - 5, pad = locked ? 12 : (w - 3 * bw - 2 * gap) / 2;
    plate.setAttribute('x', fx(x0)); plate.setAttribute('y', fx(y0)); plate.setAttribute('width', fx(w)); plate.setAttribute('height', fx(h));
    // a notch pointing at the tile
    const nx = clamp(an.x, x0 + 14, x0 + w - 14);
    el('path', { d: below ? `M${fx(nx - 8)},${fx(y0 + 0.5)}L${fx(nx)},${fx(y0 - 7)}L${fx(nx + 8)},${fx(y0 + 0.5)}` : `M${fx(nx - 8)},${fx(y0 + h - 0.5)}L${fx(nx)},${fx(y0 + h + 7)}L${fx(nx + 8)},${fx(y0 + h - 0.5)}`, fill: INK.paper, stroke: INK.lead, 'stroke-width': 1 }, pop);
    if (k === 0) {
      F.caps(pop, x0 + pad, y0 + 21, 'Start codon · locked', { fill: INK.type2 });
      F.lines(pop, x0 + pad, y0 + 39, P.strip ? ['Changing the start signal', 'would stop the protein', 'being made at all.'] : ['Changing the start signal would stop', 'the protein being made at all.'], 'fk-gloss', { fill: INK.type });
      t.focus({ preventScroll: true });
      return;
    }
    F.caps(pop, x0 + pad, y0 + 18, `Codon ${k}: change ${now} to`, { fill: INK.type2 });
    const btns = [];
    choices.forEach((c, q) => {
      const bx = x0 + pad + q * (bw + gap), by = y0 + 26;
      const b = g(pop, { class: 'g2p-btn g2p-choice-s', role: 'button', tabindex: '0', 'aria-label': `Change to ${c.b}, making ${c.next}` });
      el('rect', { class: 'g2p-pad', x: fx(bx), y: fx(by), width: bw, height: bh, rx: 6, fill: INK.plate, stroke: INK.frame, 'stroke-width': 1 }, b);
      F.text(b, bx + bw / 2, by + 23, c.b, 'fk-head', { anchor: 'middle', fill: INK.type, attrs: { style: `fill:${INK.type};font-size:22px` } });
      F.text(b, bx + bw / 2, by + 41, c.next, 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
      b.onclick = (e) => { e.stopPropagation(); pick(c.b); };
      b.onkeydown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(c.b); }
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); btns[(q + (e.key === 'ArrowRight' ? 1 : 2)) % 3].focus(); }
      };
      btns.push(b);
    });
    btns[0].focus({ preventScroll: true });
  }
  // Escape and a tap elsewhere close the choices
  const onKey = (e) => { if (e.key === 'Escape' && open) { e.preventDefault(); closeChoices(); } };
  const onDown = (e) => { if (open && pop && !pop.contains(e.target) && !E.tiles?.[open.i]?.contains(e.target)) closeChoices(true); };
  fig.addEventListener('keydown', onKey);
  fig.addEventListener('pointerdown', onDown);

  // ================================================================ stage, stepper, controls
  st = await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: `Figure ${ctx.number || '1.2'}: the start of the beta-globin gene is copied into messenger RNA, which leaves the nucleus and is read by a ribosome into a chain of amino acids; in the last step any one letter can be changed` },
    draw,
    onLayout: () => { names.hide(); stepper?.rebuild(); syncLive(); names.sync(); },
  });
  ctx.tag('Not to scale');
  await F.breathe();

  // the chips are the sandbox's first path: right under the stage, above the verdict card
  const tryRow = ctx.h('div', { class: 'g2p-try', hidden: true });
  ctx.stage.after(tryRow);
  const chips = ctx.ui.chips({
    label: 'Try this', parent: tryRow,
    options: PRESETS.map((p) => ({ value: p.value, label: p.label })),
    onChange(v) {
      if (!v) { applyChange(null); return; }
      const p = PRESETS.find((x) => x.value === v);
      applyChange({ k: p.k, j: p.j, b: p.b });
    },
  });
  const resetBtn = ctx.ui.button({ label: 'Reset', icon: 'reset', variant: 'ghost', parent: tryRow, onClick: () => { applyChange(null); ctx.announce('Original sequence restored'); } });
  resetBtn.el.setAttribute('aria-label', 'Reset to the original sequence');
  chips.el.querySelector('.chips__tray')?.append(resetBtn.el);
  { const lab = chips.el.querySelector('.chips__label'), tray = chips.el.querySelector('.chips__tray'); if (lab && tray) { lab.id = `${ID}-try-label`; tray.setAttribute('aria-labelledby', lab.id); } }

  const skip = ctx.h('button', { type: 'button', class: 'g2p-skip' }, 'Skip to the sandbox ›');
  skip.addEventListener('click', () => stepper.go(5));
  (ctx.el.querySelector('.fig__head') || ctx.stage).after(skip);

  stepper = ctx.ui.stepper({
    steps,
    reset() { if (!E) return; for (const ly of E.layers) F.setAutoAlpha([ly.art, ly.band, ly.lab], 0); gsap.set(E.shell, { y: 0 }); },
    onChange(i) {
      const was = stepIndex;
      stepIndex = i;
      const due = [i - 1, i].filter((k) => k >= 0 && !E.layers[k].drawn);
      for (const k of due) drawLayer(k);
      if (due.length) uncounted();
      if (i !== 5) {
        closeChoices(true); hideTag();
        if (mut) { mut = null; redrawSandbox(false); }
        chips?.set(null);
        if (was === 5) card.hide();
      } else if (!mut) sandboxIntro();
      syncLive();
      names.hide();
      names.syncAfter(stepper);
    },
  });

  function syncLive() {
    const on = live();
    tryRow.hidden = !on;
    skip.setAttribute('aria-hidden', String(on));
    skip.tabIndex = on ? -1 : 0;
    E?.tiles?.forEach((t) => { if (!t) return; t.setAttribute('tabindex', on ? '0' : '-1'); t.setAttribute('aria-disabled', on ? 'false' : 'true'); });
    st?.root.classList.toggle('g2p-live', on);
  }
  syncLive();
  if (/[?&]g2p-debug/.test(location.search)) fig.__g2p = { get E() { return E; }, get P() { return P; }, applyChange, verdict };

  return {
    destroy() { mutTl?.kill(); idle?.cancel(); names.hide(); fig.removeEventListener('keydown', onKey); fig.removeEventListener('pointerdown', onDown); },
  };
}

function injectCSS() {
  if (document.getElementById(`${ID}-css`)) return;
  const s = document.createElement('style');
  s.id = `${ID}-css`;
  s.textContent = `
[data-figure="${ID}"] .g2p-skip { display: inline-flex; align-items: center; gap: .3rem; margin: 0 0 var(--s-2); padding: .35rem 0; min-height: 2.25rem;
  border: 0; background: none; color: var(--accent); font: 560 var(--text-xs)/1.2 var(--font-ui); cursor: pointer; text-decoration: underline; text-decoration-color: var(--accent-line); text-underline-offset: .2em; }
[data-figure="${ID}"] .g2p-skip:hover { text-decoration-color: currentColor; }
[data-figure="${ID}"] .g2p-skip[aria-hidden="true"] { visibility: hidden; }
[data-figure="${ID}"] .g2p-try { display: flex; flex-wrap: wrap; align-items: center; gap: .5rem .75rem; width: 100%; margin: var(--s-3, .75rem) 0 0; }
[data-figure="${ID}"] .g2p-try[hidden] { display: none; }
[data-figure="${ID}"] .g2p-try .chips { flex-direction: row; align-items: center; flex-wrap: wrap; gap: .4rem .6rem; }
[data-figure="${ID}"] .g2p-try .chip, [data-figure="${ID}"] .g2p-try .btn { min-height: 2.75rem; }
[data-figure="${ID}"] .g2p-btn { cursor: default; }
[data-figure="${ID}"] .g2p-live .g2p-btn { cursor: pointer; }
[data-figure="${ID}"] .g2p-btn:focus { outline: none; }
[data-figure="${ID}"] .g2p-live .g2p-btn:focus-visible { outline: 2px solid ${INK.type}; outline-offset: 2px; }
[data-figure="${ID}"] .g2p-live .g2p-base:hover path:first-child, [data-figure="${ID}"] .g2p-live .g2p-base[aria-expanded="true"] path:first-child { stroke: ${INK.type}; stroke-width: 3.6px; }
[data-figure="${ID}"] .g2p-live .g2p-btn:hover .g2p-pad { stroke: ${INK.type}; stroke-width: 1.6px; }
[data-figure="${ID}"] .g2p-live .g2p-btn[aria-expanded="true"] .g2p-pad { stroke: ${INK.type}; stroke-width: 2px; }
[data-figure="${ID}"] .info-card .g2p-codonline { font: 600 var(--text-xs)/1.4 var(--font-ui); color: var(--ink-2); letter-spacing: .02em; }
[data-figure="${ID}"] .g2p-choices { display: grid; grid-template-columns: repeat(3, 1fr); gap: .5rem; margin-top: .2rem; }
[data-figure="${ID}"] .g2p-choice { display: grid; justify-items: center; gap: .15rem; min-height: 3.6rem; padding: .45rem .3rem; border-radius: var(--r-md);
  border: 1px solid var(--rule-strong); background: var(--surface); color: var(--ink); font: 650 1.35rem/1 var(--font-ui); cursor: pointer; }
[data-figure="${ID}"] .g2p-choice small { font: 500 var(--text-2xs)/1.2 var(--font-ui); color: var(--ink-3); letter-spacing: .04em; }
[data-figure="${ID}"] .g2p-choice:hover { border-color: var(--accent); }
`;
  document.head.append(s);
}