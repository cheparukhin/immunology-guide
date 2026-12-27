// ch06-typo-to-target · Figure 6.3 "From typo to target", on the Focus kit (assets/js/focus/).
//
// One changed letter of KRAS (G12D) meets five hurdles, kept on a rail across the top of the plate. Under it, one scene at a
// time. One thing is vermilion throughout: what the mutation changed.
//   Step 1  In the nucleus: the gene's first 18 codons of 188 (on a phone the first 12), and codon 12 large, GGT to GAT (base 35, G to A)
//   Step 2  In the cytoplasm: the chain leaves its ribosome, residue 12 G to D, and folds into KRAS, its switch arm held open, with residue 12 in the arm's crook
//   Step 3  KRAS is drawn into the proteasome; peptidases cut its peptides up; GADGVGKSA survives
//   Step 4  Patient A or B: up to six inherited class I grooves (three genes from each parent), the one that is tried large
//           from above (anchors at positions 3 and 9 for HLA-C*08:02), and the cell surface over it
//   Step 5  A T cell passes a healthy cell and stops flat against the cancer cell, one receptor closed on the mutant peptide
//           among self peptides; that pair in a lens: residue 3 sunk in its pocket, residues 5 to 8 raised to the receptor
//   Step 6  The 2016 relapse (seven lung metastases shrank, one grew back without HLA-C*08:02), and 100 mutations counted
//           (Parkhurst 2019, CD8 and CD4)
//   Part B  Five other typos on the same rail, with an info card: silent (stops at 1), unexpressed gene (2), no groove binds
//           it (3), hidden in the groove (4), frameshift (passes all five)
//
// Captions live in content/drafts/06-cancer.md and reach the module via ctx.steps.
// Interactive naming via F.namer(); no ambient motion; reduced motion lands on end states.
import * as F from '../focus/index.js';

const ID = 'ch06-typo-to-target';
const {
  el, g, fx, mix, I, INK, ROLE, MOL, CELL, SYN, DUR, solid, tone, bracketD, verdictMark, fade, setAutoAlpha,
} = F;

// ------------------------------------------------------------------ layouts (literal for build)
const LAYOUTS = {
  desktop: { w: 1152, h: 660 },
  tablet: { w: 600, h: 780 },
  compact: { w: 328, h: 740 },
};

// ------------------------------------------------------------------ biological data (verified NM_004985 / Tran 2016 / Parkhurst 2019)
const SEQ_WT = 'ATGACTGAATATAAACTTGTGGTAGTTGGAGCTGGTGGCGTAGGCAAGAGTGCC';
const SEQ_MUT = `${SEQ_WT.slice(0, 34)}A${SEQ_WT.slice(35)}`; // codon 12: GGT -> GAT (base 35 G->A)
const AA_MUT = 'MTEYKLVVVGADGVGKSA';
const FRAG = 'GADGVGKSA';
const CODONS_10_18 = ['GGA', 'GCT', 'GAT', 'GGC', 'GTA', 'GGC', 'AAG', 'AGT', 'GCC'];

const GATE_LINES_D = [
  ['Changes the', 'protein?'],
  ['Is it', 'made?'],
  ['Displayed by this', 'person’s HLA?'],
  ['Looks', 'new?'],
  ['A matching', 'T cell?'],
];
const GATE_LINES_T = [
  ['Changes', 'protein?'],
  ['Is it', 'made?'],
  ['Displayed', 'by HLA?'],
  ['Looks', 'new?'],
  ['Matching', 'T cell?'],
];
const GATE_FULL = [
  'Changes the protein?',
  'Is it made?',
  'Displayed by this person’s HLA?',
  'Looks new?',
  'A matching T cell?',
];

// Up to 6 distinct MHC class I groove pocket pairs per patient (none of B is ['triangle','square']).
// Patient A #6 = HLA-C*08:02 (GADGVGKSA's anchors: residue 3, aspartic acid, a triangle; residue 9, alanine, a square).
const GROOVES_A = [
  ['round', 'round'],
  ['round', 'square'],
  ['triangle', 'round'],
  ['square', 'round'],
  ['square', 'triangle'],
  ['triangle', 'square'], // HLA-C*08:02
];
const GROOVES_B = [
  ['square', 'square'],
  ['round', 'square'],    // the one tried: residue 3's triangle overhangs the round pocket
  ['triangle', 'triangle'],
  ['round', 'triangle'],
  ['square', 'round'],
  ['round', 'round'],
];
const FRAG_ANCHORS = ['triangle', 'square'];      // GADGVGKSA: P3-D (triangle), P9-A (square)
const NOHOLD_ANCHORS = ['circle', 'triangle'];    // generic mutant peptide: fits none of Patient A's 6 grooves

const CARDS = [
  {
    value: 'silent',
    label: 'A silent typo',
    fail: 0,
    text: 'The DNA base changed, but the new codon still means the same amino acid. The protein is untouched.',
  },
  {
    value: 'off',
    label: 'A typo in a gene this cell never uses',
    fail: 1,
    text: 'The gene is not expressed in this kind of cell, so the mutant protein is never made.',
  },
  {
    value: 'nohold',
    label: 'A typo no groove binds',
    fail: 2,
    text: 'The mutant protein is made and degraded, but none of the resulting peptides binds any of this person’s peptide-binding grooves (up to six in all).',
  },
  {
    value: 'hidden',
    label: 'A typo hidden in the groove',
    fail: 3,
    text: 'The peptide is displayed, but the changed amino acid points down into the groove. From above it looks just like the normal peptide, to which T cells are tolerant.',
  },
  {
    value: 'frameshift',
    label: 'A frameshift',
    fail: null,
    text: 'A missing base shifts the reading frame, so every amino acid after it is new — many new peptides, and a much better chance that one is recognized. (Often the cell detects the faulty mRNA and degrades it after only a little protein is made, so this is the best bet, not a sure thing.)',
  },
];

// Stepper rail configurations (Step 1..6)
const STEP_RAILS = [
  { states: ['active', 'ahead', 'ahead', 'ahead', 'ahead'], rule: false, tokenAt: 0.42, compactLine: '1 · Changes the protein?' },
  { states: ['passed', 'active', 'ahead', 'ahead', 'ahead'], rule: false, tokenAt: 1.5, compactLine: '2 · Is it made?' },
  { states: ['passed', 'passed', 'active', 'ahead', 'ahead'], rule: false, tokenAt: 2.5, compactLine: '3 · Displayed by this person’s HLA?' },
  { states: ['passed', 'passed', 'passed', 'ahead', 'ahead'], focusPass: 2, tokenAt: 3.32, compactLine: '3 · Displayed by this person’s HLA?', compactCheck: true },
  { states: ['passed', 'passed', 'passed', 'passed', 'passed'], targetReached: true, compactLine: '4–5 · Looks new & matching T cell', compactCheck: true },
  { states: ['passed', 'passed', 'failed', 'ahead', 'ahead'], failWord: 'HLA-C*08:02 lost', tokenAt: 2, compactLine: '3 · HLA-C*08:02 lost — not displayed' },
];

const OV_RAILS = {
  patientB: { states: ['passed', 'passed', 'failed', 'ahead', 'ahead'], failWord: 'not displayed', tokenAt: 2, compactLine: '3 · Not displayed' },
  silent: { rule: false, states: ['failed', 'ahead', 'ahead', 'ahead', 'ahead'], failWord: 'no change', tokenAt: 0, compactLine: '1 · Changes the protein? — no change' },
  off: { rule: false, states: ['passed', 'failed', 'ahead', 'ahead', 'ahead'], failWord: 'not made', tokenAt: 1, compactLine: '2 · Is it made? — not made' },
  nohold: { states: ['passed', 'passed', 'failed', 'ahead', 'ahead'], failWord: 'not displayed', tokenAt: 2, compactLine: '3 · Displayed by HLA? — not displayed' },
  hidden: { states: ['passed', 'passed', 'passed', 'failed', 'ahead'], failWord: 'looks like self', tokenAt: 3, compactLine: '4 · Looks new? — looks like self' },
  frameshift: { rule: false, states: ['passed', 'passed', 'passed', 'passed', 'passed'], targetReached: true, compactLine: 'All 5 hurdles cleared · Target', compactCheck: true },
};

// ------------------------------------------------------------------ scoped CSS
const CSS = `
[data-figure="${ID}"] .tt-ctl { display: contents; }
[data-figure="${ID}"] .tt-ctl > [hidden] { display: none !important; }
[data-figure="${ID}"] .tt-partb { flex: 1 1 100%; display: flex; flex-direction: column; gap: var(--s-2); padding-top: var(--s-3); border-top: 1px solid var(--rule); font-family: var(--font-ui); }
[data-figure="${ID}"] .tt-partb[hidden] { display: none; }
[data-figure="${ID}"] .tt-partb__head { margin: 0; font-size: var(--text-ui); font-weight: 620; color: var(--ink); }
[data-figure="${ID}"] .tt-partb__hint { margin: -0.25rem 0 0; font-size: var(--text-xs); color: var(--ink-2); }
[data-figure="${ID}"] .tt-partb__score { margin: 0.2rem 0 0; font-size: 13px; line-height: 1.45; color: var(--ink-2); }
[data-figure="${ID}"] .tt-partb__score[hidden] { display: none; }
[data-figure="${ID}"] .tt-partb__score strong { color: var(--ink); font-weight: 600; }
[data-figure="${ID}"] .chips--card .chip--card { flex-basis: 9.5rem; }
[data-figure="${ID}"] .tt-link { cursor: pointer; text-decoration: none; }
[data-figure="${ID}"] .tt-link:hover text { text-decoration: underline; }
[data-figure="${ID}"] .tt-link:focus { outline: none; }
[data-figure="${ID}"] .tt-link:focus-visible .tt-link-ring { stroke: ${INK.type}; stroke-width: 2; }
[data-figure="${ID}"] .fk-gloss { font-weight: 500; }
`;

function injectCSS() {
  if (document.getElementById(`${ID}-css`)) return;
  const s = document.createElement('style');
  s.id = `${ID}-css`;
  s.textContent = CSS;
  document.head.append(s);
}

// ================================================================== parts drawn here
const softly = (set, k) => F.T(mix(set.base, INK.paper, k), mix(set.deep, INK.paper, k * 0.8), mix(set.core, INK.paper, k * 0.5));
/** the protein's own amino acids: the self peptide's grey, light enough to carry letters; CHAIN_BY where they stand by; FOLDED, the protein they make */
const CHAIN = softly(MOL.self, 0.3), CHAIN_BY = softly(MOL.self, 0.62), FOLDED = softly(MOL.self, 0.1);
/** the large groove's stone, a little paler and finer in line than the kit's, so that the peptide in it leads */
const STONE = { ...softly(MOL.mhc, 0.2), ink: mix(INK.pen, MOL.mhc.deep, 0.4) };
/** DNA's tone, and a base's: standing by, in the codon that is read, in a gene seen whole, read in a shifted frame, changed, and the changed base's partner */
const STRAND = F.T(mix(MOL.ptA.base, CELL.nk.cyt.core, 0.5), mix(MOL.ptB.deep, CELL.nk.cyt.core, 0.25), mix(MOL.ptB.core, CELL.nk.nuc.deep, 0.3));
const toPlate = (t, k) => F.T(mix(t.base, F.PAPER, k), mix(t.deep, F.PAPER, k), mix(t.core, F.PAPER, k * 0.35));
const baseTone = (t, { ink = INK.pen, type = INK.type, lw = 1.2, weight = 700 } = {}) => ({ lit: t.base, sh: mix(t.base, t.deep, 0.62), base: t.base, deep: t.deep, line: t.core, ink, type, lw, weight });
const BASE = {
  by: baseTone(toPlate(STRAND, 0.66), { ink: F.inkAt('context'), type: INK.type2, lw: 0.95, weight: 580 }),
  read: baseTone(toPlate(STRAND, 0.12)),
  gene: baseTone(toPlate(STRAND, 0.34), { lw: 1 }),
  shifted: baseTone(toPlate(MOL.pep, 0.6), { ink: F.inkAt('context'), type: ROLE.hot.text, lw: 0.95, weight: 640 }),
  partner: baseTone(toPlate(MOL.pep, 0.42)),
  hot: baseTone(MOL.pep, { type: INK.white, lw: 1.5 }),
};

/**
 * A base's outline: rooted in its backbone at y0 by a neck, it widens to w and reaches h toward its partner (dir 1 down,
 * -1 up). Its far end is shaped: A and G stand out, A as a point and G as a round knob; T and C take them in. e draws
 * the outline in from the right and from below (the lit face).
 */
function baseD(x, y0, dir, ch, w, h, e = 0) {
  const s = 'AG'.includes(ch) ? 1 : -1, d = w * 0.24, a = (w - e) / 2, q = (w / 2) * 0.6 - e / 2, sh = h * 0.24, r = w * 0.15, c = x - e / 2;
  const y1 = dir > 0 ? y0 : y0 - e * 0.5, hh = h * (1 + s * 0.05) - (dir > 0 ? e : e * 0.5), X = (u) => fx(c + u), Y = (v) => fx(y1 + dir * v), k = w * 0.27, n = Math.min(1.6, w * 0.05);
  const end = 'GC'.includes(ch)
    ? `L${X(-k)},${Y(hh)}A${fx(k)},${fx(d)} 0 0 ${dir * s > 0 ? 0 : 1} ${X(k)},${Y(hh)}`
    : `L${X(-n)},${Y(hh + s * (d - 1))}Q${X(0)},${Y(hh + s * (d + 0.4))} ${X(n)},${Y(hh + s * (d - 1))}`;
  return `M${X(-q)},${Y(0)}C${X(-q - (a - q) * 0.12)},${Y(sh * 0.34)} ${X(-a)},${Y(sh * 0.42)} ${X(-a)},${Y(sh * 1.15)}V${Y(hh - r)}Q${X(-a)},${Y(hh)} ${X(-a + r)},${Y(hh)}${end}L${X(a - r)},${Y(hh)}Q${X(a)},${Y(hh)} ${X(a)},${Y(hh - r)}V${Y(sh * 1.15)}C${X(a)},${Y(sh * 0.42)} ${X(q + (a - q) * 0.12)},${Y(sh * 0.34)} ${X(q)},${Y(0)}Z`;
}
/** Bases { x, y0, dir, ch, tone, letter }, all w by h: a contour, a shade and a wash for each tone, then the letters (a base is its letter's ground). */
function bases(p, list, { w, h, size }) {
  const grp = g(p), by = new Map(), e = F.facet(w) * 0.8, ground = { 'data-fk-ground': '' };
  for (const b of list) { const o = by.get(b.tone) || { ink: '', lit: '' }; o.ink += baseD(b.x, b.y0, b.dir, b.ch, w, h); o.lit += baseD(b.x, b.y0, b.dir, b.ch, w, h, e); by.set(b.tone, o); }
  for (const [t, o] of by) {
    el('path', { d: o.ink, fill: t.ink, stroke: t.ink, 'stroke-width': fx(t.lw * 2), 'stroke-linejoin': 'round', transform: `translate(${fx(t.lw * 0.35)},${fx(t.lw * 0.4)})`, ...ground }, grp);
    el('path', { d: o.ink, fill: t.sh, ...ground }, grp);
    el('path', { d: o.lit, fill: t.lit, ...ground }, grp);
  }
  for (const b of list) {
    if (b.letter === false) continue;
    const c = h * ('AG'.includes(b.ch) ? 0.53 : 0.44);
    F.text(grp, b.x, b.y0 + b.dir * c + size * 0.35, b.ch, 'fk-name', { anchor: 'middle', fill: b.tone.type, attrs: { style: `fill:${b.tone.type};font-size:${size}px;letter-spacing:0;font-weight:${b.tone.weight}` } });
  }
  return grp;
}
/** The base that was there before, lifted out of its strand and set a little askew over its place: its foot's middle at (x, y). */
const oldBase = (p, { x, y, ch, w, h, size }) => bases(g(p, { transform: `rotate(-9 ${fx(x)} ${fx(y - h / 2)})` }), [{ x, y0: y - h, dir: 1, ch, tone: BASE.by }], { w, h, size });
/** A strand's backbone along d, th thick. sugars: swellings where the bases are rooted; lap: the same path run on, to join another without a seam. */
function backbone(p, d, tone, { th, sugars = [], lap = d }) {
  const o = { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'data-fk-ground': '' }, sh = { transform: `translate(${fx(tone.lw * 0.35)},${fx(tone.lw * 0.4)})` };
  const dots = sugars.map(([x, y]) => F.ellipseD(x, y, th * 1.3, th * 0.62)).join('');
  if (dots) el('path', { d: dots, fill: tone.ink, stroke: tone.ink, 'stroke-width': fx(tone.lw * 1.9), 'data-fk-ground': '', ...sh }, p);
  el('path', { ...o, d, stroke: tone.ink, 'stroke-width': fx(th + tone.lw * 1.9), ...sh }, p);
  if (dots) el('path', { d: dots, fill: tone.base, 'data-fk-ground': '' }, p);
  el('path', { ...o, d: lap, stroke: tone.base, 'stroke-width': fx(th) }, p);
  el('path', { ...o, d: lap, stroke: mix(tone.base, INK.paper, 0.35), 'stroke-width': fx(th * 0.26), transform: `translate(0,${fx(-th * 0.17)})` }, p);
}
/** One end of a stretch laid flat to be read: beyond xJ its two backbones swing together and run on as the double helix, at least len px (side -1 left, 1 right). */
function helixEnd(p, { xJ, yA, yB, side, tone, th, len }) {
  const grp = g(p, { 'data-fk-ground': '' }), k = th / 5.4, A = 13 * k, P = 46 * k, ym = (yA + yB) / 2, xc = xJ + side * 27 * k, out = side > 0;
  const dx = P * (Math.max(1, Math.ceil(len / P)) + 0.1605), set = (q) => ({ base: q, deep: tone.deep, core: tone.line, paper: mix(q, F.PAPER, 0.8) });
  F.dnaHelix(grp, { x0: xc + side * dx, x1: xc + side * dx + dx, y: ym + side * 0.397 * A, amp: A, period: P, bw: th, emph: 'context', ang: out ? 180 : 0, front: set(tone.base), back: set(mix(tone.base, tone.deep, 0.35)) });
  const arm = (y, from, lap) => { const sg = Math.sign(y - ym), x0 = xc + side * from, y0 = ym - sg * from * 1.6; return `M${fx(x0)},${fx(y0)}C${fx(x0 - side * (8 * k + from))},${fx(y0 + sg * (13 * k + from * 1.6))} ${fx(xJ + side * 13 * k)},${fx(y)} ${fx(xJ)},${fx(y)}H${fx(xJ - side * lap)}`; };
  for (const [y, from] of out ? [[yB, 0], [yA, 4 * k]] : [[yA, 0], [yB, 4 * k]]) backbone(grp, arm(y, from, 0), tone, { th, lap: arm(y, from + 3, 9) });
}
/**
 * Double-stranded DNA laid flat to be read: seq (a string, or an array with null for an empty place) from x0 at a pitch,
 * its upper backbone at yA. toneAt(i): a base's tone; pairTone(i): its partner's; lower: the lower strand's letters;
 * letters: false for none at all; ends: px of helix it runs on into at the left and the right, or 'on' for backbones that
 * run straight on; fork: px in which the two backbones close again at either end, into a strand not read; skip: a place
 * left empty, for a pair the figure sets there itself (pair(i, ch, tones)).
 */
function duplex(p, { x0, yA, seq, pitch, w = pitch * 0.88, h, size, th, toneAt, pairTone = toneAt, lower = true, letters = true, ends = [0, 0], fork = 0, skip = -1 }) {
  const grp = g(p), yB = yA + 2 * h + 2, xs = Array.from(seq, (_, i) => x0 + (i + 0.5) * pitch), x1 = x0 + seq.length * pitch, tone = BASE.by;
  const xa = ends[0] === 'on' ? -60 : x0, xb = ends[1] === 'on' ? x1 + 120 : x1;
  if (ends[0] > 0) helixEnd(grp, { xJ: x0, yA, yB, side: -1, tone, th, len: ends[0] });
  if (ends[1] > 0) helixEnd(grp, { xJ: x1, yA, yB, side: 1, tone, th, len: ends[1] });
  const ym = (yA + yB) / 2, run = (y) => { const e = ym + Math.sign(y - ym) * th * 0.55; return fork ? `M${fx(x0 - fork)},${fx(e)}C${fx(x0 - fork * 0.5)},${fx(e)} ${fx(x0 - fork * 0.6)},${fx(y)} ${fx(x0)},${fx(y)}H${fx(x1)}C${fx(x1 + fork * 0.6)},${fx(y)} ${fx(x1 + fork * 0.5)},${fx(e)} ${fx(x1 + fork)},${fx(e)}` : `M${fx(xa)},${fx(y)}H${fx(xb)}`; };
  for (const y of [yA, yB]) backbone(grp, run(y), tone, { th, sugars: xs.map((q) => [q, y]) });
  const two = (i, ch, t1, t2) => [{ x: xs[i], y0: yA + th * 0.4, dir: 1, ch, tone: t1, letter: letters }, { x: xs[i], y0: yB - th * 0.4, dir: -1, ch: F.pairedStrand(ch), tone: t2, letter: letters && lower }], o = { w, h: h - th * 0.4, size };
  bases(grp, Array.from(seq).flatMap((ch, i) => (ch == null || i === skip ? [] : two(i, ch, toneAt(i), pairTone(i)))), o);
  return { grp, xs, yA, yB, x0, x1, pair: (i, ch, t1, t2 = t1) => bases(grp, two(i, ch, t1, t2), o) };
}

/** The nucleus's own ground from y0 to y1: its nucleoplasm, with loose chromatin tone on tone. */
function nucleoplasm(p, { x0, x1, y0, y1, seed = 3 }) {
  const grp = g(p, { class: 'fk-ground' }), t = tone('cancer', 'context'), fill = mix(t.nuc, INK.paper, 0.84), q = F.rng(seed), box = { x: fx(x0), y: fx(y0), width: fx(x1 - x0), height: fx(y1 - y0) };
  el('rect', { ...box, fill, class: 'fk-ground' }, grp);
  const id = F.uid(p, 'np');
  el('rect', box, el('clipPath', { id }, grp));
  const rows = Math.max(2, Math.round((y1 - y0) / 58));
  let d = '';
  for (let j = 0; j < rows; j++) {
    const pts = [], yy = y0 + ((j + 0.5) / rows) * (y1 - y0), a = q() * 6;
    for (let x = x0 - 30; x <= x1 + 60; x += 62) pts.push([x + (q() - 0.5) * 26, yy + Math.sin(x / 130 + a) * 13 + (q() - 0.5) * 16]);
    d += I.toD(I.spline(pts, false, 0.55), 1);
  }
  el('path', { d, fill: 'none', stroke: mix(fill, t.nuc, 0.07), 'stroke-width': 7, 'stroke-linecap': 'round', 'clip-path': `url(#${id})`, 'data-fk-ground': '' }, grp);
  return grp;
}
/** The cancer cell's cytoplasm as a ground, from y0 to y1. */
const cytoplasm = (p, L, y0, y1 = L.h) => el('rect', { x: fx(L.x0), y: fx(y0), width: fx(L.x1 - L.x0), height: fx(y1 - y0), fill: mix(tone('cancer', 'context').wash, INK.plate, 0.42), class: 'fk-ground' }, p);
/** Nucleus above, cytoplasm below, the envelope between them at y, and the three named. */
function nucleusOverCytoplasm(p, L, { y0, y, pores }) {
  const isC = L.name === 'compact', th = isC ? 17 : 20, x = isC ? 16 : L.name === 'desktop' ? 32 : 24;
  cytoplasm(p, L, y);
  nucleoplasm(p, { x0: L.x0, x1: L.x1, y0, y1: y });
  F.nuclearEnvelope(p, { x0: L.x0, x1: L.x1, y, th, side: -1, pores, entity: 'cancer', emph: 0.75 }).grp.setAttribute('data-fk-ground', '');
  F.caps(p, x, y - th / 2 - 7, 'Nucleus', { fill: INK.type2 });
  F.caps(p, x, y + th / 2 + 18, 'Cytoplasm', { fill: INK.type2 });
  F.text(p, L.w - x, y + th / 2 + 18, 'nuclear envelope', 'fk-gloss', { anchor: 'end', fill: INK.type2 });
}
/**
 * A gene that lies unread in a nucleusWindow(): the strand between its nucleosomes opened out into its pairs, one of them
 * changed (hot), n pairs at a pitch, h px a base. → { x0, x1, top: the bracket over it }
 */
const GENE_SEQ = 'GCATGACTCAGG';
function openGene(p, nw, { n, pitch, h, th, fork, hot, ribbon }) {
  const [gx, gy] = nw.at.gene, [d0, d1] = nw.at.dna, W = n * pitch, x0 = gx - W / 2, x1 = gx + W / 2, top = gy - h - 13;
  nw.gene.remove();
  nw.dna.replaceChildren();
  for (const [a, b] of [[d0 - 2, x0 - fork + 2], [x1 + fork - 2, d1 + 2]]) F.dnaRibbon(nw.dna, { x0: a, x1: b, y: gy, th: ribbon });
  const toneAt = (i) => (i === hot ? BASE.hot : BASE.gene);
  duplex(p, { x0, yA: gy - h - 1, seq: GENE_SEQ.slice(0, n), pitch, h, size: 12, th, letters: false, fork, toneAt, pairTone: (i) => (i === hot ? BASE.partner : BASE.gene) });
  el('path', { d: bracketD(x0, x1, top, 1, 6), fill: 'none', stroke: INK.type, 'stroke-width': 1.5 }, p);
  return { x0, x1, top };
}

/**
 * A run of amino acids as beads on a thread, each with its one-letter code: letters from x at a pitch, r a bead's radius,
 * sway how far the thread wanders. mark: the changed residue, in vermilion; hot: the first residue of a run that is new
 * throughout; lit: [first, last] of the residues that lead, the others standing by; codes: false leaves the letters out;
 * more: [before, after], an ellipsis where the chain runs on.
 * → { grp, pts, marked: the changed residue's own group (bead and letter) }
 */
function aaChain(p, { x, y, pitch, letters, r = 16, sway = 0, mark = -1, hot = -1, lit = null, codes = true, more = [false, false] }) {
  const n = letters.length, pts = Array.from({ length: n }, (_, i) => [x + i * pitch, y + Math.sin(i * 1.05) * sway]), grp = g(p), sz = Math.max(12, Math.round(r * 0.92));
  el('path', { d: I.toD(I.spline(pts, false, 0.5), 1), fill: 'none', stroke: mix(CHAIN.deep, CHAIN.core, 0.4), 'stroke-width': fx(Math.max(2, r * 0.4)), 'stroke-linecap': 'round' }, grp);
  const runs = hot >= 0 ? [[0, hot, CHAIN], [hot, n, 'hot']] : lit ? [[0, lit[0], CHAIN_BY], [lit[0], lit[1] + 1, CHAIN], [lit[1] + 1, n, CHAIN_BY]] : [[0, n, CHAIN]];
  let marked = null;
  for (const [a, b, role] of runs) {
    if (b <= a) continue;
    const ch = F.beadChain(grp, { pts: pts.slice(a, b), r, role, thread: false, marks: mark >= a && mark < b ? [{ i: mark - a, role: 'hot', r: 1.14 }] : [] });
    marked = marked || ch.marked[0]?.grp || null;
  }
  for (const q of grp.querySelectorAll('path')) q.setAttribute('data-fk-ground', '');
  if (codes) pts.forEach(([bx, by], i) => {
    const red = i === mark || (hot >= 0 && i >= hot), ink = red ? INK.white : lit && (i < lit[0] || i > lit[1]) ? INK.type2 : INK.type;
    F.text(i === mark ? marked : grp, bx, by + sz * 0.35, letters[i], 'fk-name', { anchor: 'middle', fill: ink, attrs: { style: `fill:${ink};font-size:${sz}px;font-weight:${red ? 700 : 600}` } });
  });
  if (more[0]) F.text(grp, pts[0][0] - r - 9, y + 5, '…', 'fk-name', { anchor: 'end', fill: INK.type2 });
  if (more[1]) F.text(grp, pts[n - 1][0] + r + 9, y + 5, '…', 'fk-name', { anchor: 'start', fill: INK.type2 });
  return { grp, pts, marked };
}
/** One residue on its own, as it stood before it changed. */
function residue(p, [x, y], r, ch) {
  const grp = g(p), sz = Math.max(12, Math.round(r * 0.92));
  F.beadChain(grp, { pts: [[x, y]], r, role: CHAIN, thread: false });
  for (const q of grp.querySelectorAll('path')) q.setAttribute('data-fk-ground', '');
  F.text(grp, x, y + sz * 0.35, ch, 'fk-name', { anchor: 'middle', fill: INK.type, attrs: { style: `fill:${INK.type};font-size:${sz}px;font-weight:600` } });
  return grp;
}
/** Mutant KRAS whole, the kit's switch in the chain's grey, its changed residue in the crook of the arm: the top of its body at (x, y), s px per nm. → { grp, box, arm: the open arm's end } */
function foldedKras(p, { x, y, s }) {
  const q = F.kras(p, { x, y, s, form: 'whole', state: 'on', mutant: true, letter: 'D', role: FOLDED });
  return { grp: q.grp, box: q.at.box, arm: q.at.tip() };
}
/** What is left of the protein's other peptides: chains being cut up, peptidases on them, and single amino acids (specs [{ x, y, n, ang, cut }] and loose [[x, y], …]). */
function debris(p, { specs, loose, r }) {
  const grp = g(p);
  specs.forEach(({ x, y, n, ang, cut }, j) => {
    const a = (ang * Math.PI) / 180, step = r * 2.35, pts = Array.from({ length: n }, (_, i) => { const u = i * step, v = Math.sin(i * 1.15 + j * 2) * r * 0.55; return [x + Math.cos(a) * u - Math.sin(a) * v, y + Math.sin(a) * u + Math.cos(a) * v]; });
    if (cut != null) { const at = pts[Math.min(n - 1, cut)], q = r * 2.7, side = ang < 0 ? -1 : 1, up = side > 0 ? 90 : -90; F.peptidase(grp, { x: at[0], y: at[1] - side * q * 0.52, r: q, ang: up + ang, emph: 0.7 }); }
    F.beadChain(grp, { pts, r, role: MOL.self, emph: 'context' });
  });
  F.beadChain(grp, { pts: loose, r: r * 0.92, role: MOL.self, emph: 'faint', thread: false });
  return grp;
}

/** The class I groove from above with a peptide over it, as this figure shows it: no ridge residues, and the first pocket under residue 3 for HLA-C*08:02's peptide. */
const groove = (p, { x, y, u, pockets, first = 2 }) => F.grooveTop(p, { x, y, u, pockets, ridge: [], pocketAt: [first, 9], role: STONE });
/**
 * MHC class I from the side with all nine residues of its peptide in the groove, for a peptide whose changed residue is an
 * anchor. mutant: KRAS's, its residue 3 (vermilion) sunk in the first pocket, so that only its top stands over the near
 * helix (larger in a small drawing, or it would be a point), and residues 5 to 8 arched up to the receptor; otherwise a
 * self peptide, grey and level. o: as F.mhc1.
 * → { grp, at }: F.mhc1's, and at.end, the peptide's last residue
 */
const RESIDUES = {   // in ångströms, in the frame of F.mhc1's groove: x along it, y down from its rim
  mutant: [[-15.6, -73.6], [-11.8, -75.6], [-6.6, -71.6], [-1.6, -76.2], [2.4, -80], [6.8, -82], [11.2, -81], [14.8, -77.4], [17.4, -73]],
  self: [[-15.6, -73.4], [-11.6, -75.2], [-7.5, -76.2], [-3.4, -77.2], [0.7, -77.8], [4.8, -78], [8.9, -77.4], [12.9, -75.8], [16.6, -73.2]],
};
function onDisplay(p, { mutant = false, ...o }) {
  const m = F.mhc1(p, { ...o, peptide: 'none', labels: false }), k = o.s / 10, pts = RESIDUES[mutant ? 'mutant' : 'self'], [gx, gy] = m.at.groove, end = pts[8];
  F.beadChain(m.pep, { pts, r: 2.9, role: k < 0.72 ? softly(MOL.self, 0.3) : MOL.self, emph: o.emph, marks: mutant ? [{ i: 2, role: 'hot', r: k < 0.95 ? 2.05 : 1.8 }] : [] });
  return { grp: m.grp, at: { ...m.at, end: [gx + (end[0] - 2.5) * k, gy + (end[1] + 74) * k] } };
}
/** The nine residues' letters on a peptideTop() drawn at u, those that have room. */
function peptideCodes({ grp: p, bead }, { u, letters, anchorAt, mutant, all }) {
  for (const q of p.querySelectorAll('path')) q.setAttribute('data-fk-ground', '');
  [...letters].forEach((ch, k) => {
    const i = k + 1, anchor = anchorAt.includes(i);
    if (!all && !anchor) return;
    const ink = i === mutant ? INK.white : INK.type, sz = anchor ? Math.max(12, u * 0.3) : 12;
    F.text(p, bead(i)[0], bead(i)[1] + (i === anchorAt[0] ? 0.07 * u : 0) + sz * 0.35, ch, 'fk-dom', { anchor: 'middle', fill: ink, attrs: { style: `fill:${ink};font-size:${fx(sz)}px;font-weight:700` } });
  });
}
/**
 * A person's groove as a tile, with its verdict on clear ground beside it. mark: where the verdict stands ('left' | 'below' |
 * null); third: the peptide's first anchor is its third residue, so two lie before it and five between the anchors
 */
function tile(p, { x, y, w, h, pockets, hit = false, lost = false, verdict = null, mark = 'below', emph = 'context', seated = null, third = false, r = 8, gap = 7 }) {
  const m = F.grooveMini(p, { x, y, w, h, pockets, emph, highlight: hit, lost, seated });
  if (third) {
    // (the kit's tile counts from an anchor at residue 2: its row of beads gives way to this one, under the same anchors)
    const [a, b] = m.px, e = 0.5 * m.u, step = (b - a - 2 * e) / 4, q = Math.min(0.125 * m.u, 0.5 * step), row = [a - e - 2.1 * q, a - e, ...[0, 1, 2, 3, 4].map((i) => a + e + i * step)];
    m.peptide.children[2].replaceWith(F.beadChain(m.peptide, { pts: row.map((v, i) => [v, y + (i % 2 ? 0.5 : -0.5)]), r: q, role: 'pep' }).grp);
  }
  if (verdict) {
    const [vx, vy] = mark === 'left' ? [x - w / 2 - r - gap, y] : [x, y + h / 2 + r + gap];
    if (verdict === 'yes') F.verdictDisc(p, { x: vx, y: vy, r: r + 0.5, kind: 'yes' });
    else verdictMark(p, { x: vx, y: vy, kind: 'no', s: r * 1.2, color: INK.type2, w: 1.8 });
  }
  return m;
}
/** The ring round the tile that the large groove enlarges. */
const tileRing = (p, { x, y, w, h }) => el('rect', { x: fx(x - w / 2 - 6), y: fx(y - h / 2 - 6), width: fx(w + 12), height: fx(h + 12), rx: fx(h / 2 + 4), fill: 'none', stroke: ROLE.brake.lit, 'stroke-width': 1.6, 'stroke-dasharray': '5 3.5' }, p);

/**
 * The groove cut lengthwise, u px a residue, residue 5 over (x, y): the far helix behind, the platform's cut face with
 * its strands cut across, its two pockets and its closed ends, and a peptide whose residues 2 and 9 reach down into the
 * pockets while 4 to 6 stand up. mutant: residue 9 has changed. → { grp, at: { surfL, surfR, crest, p9, bottom } }: the
 * surface a T cell can touch (its two shoulders and its crest), the changed residue, the platform's foot
 */
function grooveCutaway(p, { x, y, u, mutant = false }) {
  const grp = g(p), R = F.roleOf('self'), dark = F.grooveTone('self').dark, bx = (i) => x + (i - 5) * u, P = ([a, b]) => [x + a * u, y + b * u];
  const closed = (pts) => I.toD(I.spline(pts, true, 0.5), 1);
  // the far helix, turn over turn: the coil's far half in shade, then each near turn, laid over the last
  const hy = y - 0.1 * u, hd = 1.06 * u, nT = 11, step = (8.9 * u) / nT;
  const far = { lit: mix(R.sh, INK.paper, 0.2), sh: mix(R.sh, R.line, 0.1), line: R.line, ink: mix(R.ink || R.line, INK.paper, 0.35) }, near = { lit: mix(R.lit, INK.paper, 0.32), sh: mix(R.sh, INK.paper, 0.22), line: R.line, ink: far.ink };
  solid(grp, closed(Array.from({ length: 2 * nT }, (_, i) => { const t = i < nT ? i : 2 * nT - 1 - i; return [x - 4.3 * u + (t * 8.6 * u) / (nT - 1), hy + hd * (i < nT ? -0.36 : 0.66)]; })), far, { size: hd * 0.7, line: true, lw: 0.9 });
  for (let i = 0; i < nT; i++) {
    const c = x - 4.45 * u + (i + 0.5) * step, w = step * 0.4, s = step * 0.34, hh = hd * 0.5;
    solid(grp, closed([[c - s - w, hy + hh * 0.9], [c - s + w * 0.6, hy + hh], [c + w, hy + hh * 0.2], [c + s + w * 1.1, hy - hh * 0.8], [c + s - w * 0.5, hy - hh], [c - w * 0.9, hy - hh * 0.25]]), near, { size: 2 * w, line: true, lw: 1 });
  }
  // the pockets' far walls, in shade, then the cut face
  const ft = 0.36, dp = 1.02, pw = 0.47;
  for (const i of [2, 9]) { const c = i - 5; el('path', { d: closed([[c - pw, ft - 0.08], [c + pw, ft - 0.08], [c + pw + 0.05, ft + dp * 0.6], [c, ft + dp + 0.08], [c - pw - 0.05, ft + dp * 0.6]].map(P)), fill: dark }, grp); }
  const pocket = (i) => { const c = i - 5; return [[c - pw - 0.34, ft], [c - pw - 0.06, ft + 0.05], [c - pw + 0.03, ft + 0.3], [c - pw, ft + 0.64], [c - 0.25, ft + dp - 0.07], [c, ft + dp], [c + 0.25, ft + dp - 0.07], [c + pw, ft + 0.64], [c + pw - 0.03, ft + 0.3], [c + pw + 0.06, ft + 0.05], [c + pw + 0.34, ft]]; };
  const face = I.spline([[-5.2, 0.2], [-4.98, -0.16], [-4.66, -0.2], [-4.4, 0.05], [-4.06, 0.32], ...pocket(2), [-1.5, ft + 0.04], [-0.7, ft - 0.03], [0.2, ft + 0.04], [1.2, ft - 0.03], [2.3, ft + 0.03], ...pocket(9), [4.8, 0.16], [5.02, -0.1], [5.26, 0.08],
    [5.46, 0.6], [5.38, 1.26], [4.96, 1.7], [4.0, 1.84], [2.4, 1.78], [0.8, 1.86], [-0.9, 1.78], [-2.6, 1.86], [-4.2, 1.78], [-5.08, 1.56], [-5.44, 1.02], [-5.4, 0.55]].map(P), true, 0.5);
  solid(grp, I.toD(face, 1), { ...R, lit: mix(R.lit, INK.paper, 0.14) }, { size: 1.2 * u, line: true, lw: 1.5 });
  el('path', { d: I.hatch([I.flat(face, 5)], { ang: -48, gap: Math.max(4, 0.15 * u), w: 0.7, even: true, min: 3 }), fill: mix(R.sh, R.line, 0.3), opacity: 0.5 }, grp);
  el('path', { d: [-1.95, -1.05, -0.15, 0.75, 1.65, 2.55].map((a, k) => I.toD(I.ellipse(...P([a, 1.1 + (k % 2 ? 0.05 : -0.05)]), 0.3 * u, 0.13 * u, -14, 8), 1)).join(''), fill: mix(R.sh, R.line, 0.1), stroke: mix(R.sh, R.line, 0.5), 'stroke-width': 0.9 }, grp);
  // the peptide: side chains first, then the backbone that carries them
  const arch = [0.02, 0.18, -0.1, -0.36, -0.46, -0.36, -0.08, 0.06, 0.16], pts = arch.map((v, k) => [bx(k + 1), y + v * u]), Q = F.roleOf('pep'), ink = Q.ink || Q.line;
  const lump = (cx, cy, r, sd, k = 0.06) => I.toD(I.polar(cx, cy, (a) => r * (1 + k * Math.sin(2 * a + sd) + k * 0.8 * Math.sin(3 * a + sd * 1.7)), 14, 0.5), 1);
  const chainTo = (a, b, r, role, sd, w, lw = 1.2) => {
    const q = F.roleOf(role), d = `M${fx(a[0])},${fx(a[1])}L${fx(b[0])},${fx(b[1])}`;
    el('path', { d, stroke: q.ink || q.line, 'stroke-width': fx(w + 2.2), 'stroke-linecap': 'round' }, grp);
    el('path', { d, stroke: q.sh, 'stroke-width': fx(w), 'stroke-linecap': 'round' }, grp);
    solid(grp, lump(b[0], b[1], r, sd, role === 'hot' ? 0.1 : 0.06), role, { size: 2 * r, line: role === 'hot' ? INK.pen : true, lw });
  };
  const floor = (i) => [bx(i), y + (ft + dp - 0.41) * u], hot = mutant ? 'hot' : 'pep';
  chainTo(pts[1], floor(2), 0.32 * u, 'pep', 6, 0.17 * u);
  chainTo(pts[8], floor(9), (mutant ? 0.3 : 0.32) * u, hot, mutant ? -1.57 : 13, 0.17 * u, mutant ? 2 : 1.2);
  const tips = [[4, 0.5, 0.25], [5, 0.62, 0.29], [6, 0.46, 0.23]].map(([i, up1, r]) => { const [px, py] = pts[i - 1], t = [px + (i - 5) * 0.12 * u, py - up1 * u]; chainTo([px, py], t, r * u, 'pep', i * 2.1, 0.15 * u); return t[1] - r * u; });
  const bb = I.toD(I.spline(pts, false, 0.5), 1), line = { d: bb, fill: 'none', 'stroke-linecap': 'round' };
  el('path', { ...line, stroke: ink, 'stroke-width': fx(0.2 * u + 2.4) }, grp);
  el('path', { ...line, stroke: Q.sh, 'stroke-width': fx(0.2 * u) }, grp);
  solid(grp, pts.map(([px, py], k) => lump(px, py, 0.185 * u, k * 1.7)).join(''), 'pep', { size: 0.36 * u, line: true, lw: 1 });
  // the surface a T cell can touch, along the tips
  const cy = Math.min(...tips), surf = [[2.8, 0.66], [3.5, 0.16], [4.25, -0.18], [5, -0.34], [5.75, -0.18], [6.5, 0.16], [7.2, 0.66]].map(([i, v]) => [bx(i), cy + v * u]);
  el('path', { d: I.toD(I.spline(surf, false, 0.5), 1), fill: 'none', stroke: ROLE.ink.line, 'stroke-width': 1.7, 'stroke-dasharray': '5 3.5', 'stroke-linecap': 'round' }, grp);
  return { grp, at: { surfL: surf[1], surfR: surf[5], crest: surf[3], p9: floor(9), bottom: y + 1.86 * u } };
}

/**
 * The lungs from the front, h px tall about (cx, cy): the trachea in its rings, the airways branching inside, three lobes
 * in the right lung (at the viewer's left) and two in the left, which leaves room for the heart.
 * → { grp, spots: the seven metastases' places }
 */
function lungs(p, { cx, cy, h }) {
  const s = h / 104, X = (q) => cx + q * s, Y = (q) => cy + q * s, C = F.ramp('endothelium'), grp = g(p, { class: 'fk-lungs', 'data-fk-ground': '' });
  const skin = { lit: mix(C.wash, C.body, 0.62), sh: mix(C.body, C.mid, 0.3), line: mix(C.mid, C.rim, 0.5), ink: INK.pen }, inner = mix(C.mid, C.rim, 0.35), air = { fill: mix(C.wash, INK.paper, 0.45), ink: mix(C.rim, INK.pen, 0.45) };
  const at = (pts) => pts.map(([a, b]) => [X(a), Y(b)]), open = (pts) => I.toD(I.spline(at(pts), false, 0.5), 1), round = { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
  const [rl, ll] = [
    [[-17, -39], [-25, -36], [-34, -24], [-41, -6], [-45, 14], [-47, 32], [-46, 45], [-41, 44], [-33, 37], [-23, 33], [-13, 35], [-9, 38], [-8, 28], [-9, 12], [-11, 0], [-9, -12], [-8, -25], [-11, -36]],
    [[17, -39], [25, -36], [34, -24], [41, -6], [45, 14], [47, 32], [46, 46], [40, 44], [32, 38], [23, 36], [15, 39], [14, 33], [19, 26], [20, 17], [15, 8], [10, 0], [9, -12], [8, -25], [11, -36]],
  ].map((q) => solid(grp, I.toD(I.spline(at(q), true, 0.5), 1), skin, { size: 44 * s, line: true, lw: Math.min(1.5, 0.8 * s) }));
  for (const [q, lobe] of [[[[-46, 6], [-36, 13], [-26, 22], [-17, 36]], rl], [[[-39, 10], [-28, 6], [-18, 5], [-10, 6]], rl], [[[45, 4], [37, 13], [29, 24], [25, 38]], ll]]) el('path', { ...round, d: open(q), stroke: inner, 'stroke-width': fx(Math.max(0.9, 0.6 * s)), 'clip-path': `url(#${lobe.clip})` }, grp);
  const tree = [[5.2, [0, -24], [-6, -17], [-13, -9]], [5.2, [0, -24], [6, -17], [13, -9]], [2.4, [-13, -9], [-20, -14], [-25, -22]], [2.6, [-13, -9], [-20, 0], [-28, 4]], [2.6, [-14, -7], [-17, 10], [-22, 22]], [1.7, [-20, 0], [-28, 14], [-36, 26]], [2.4, [13, -9], [20, -14], [25, -22]], [2.6, [13, -9], [22, -2], [31, 0]], [2.6, [14, -7], [23, 8], [28, 20]], [1.7, [23, 8], [31, 16], [38, 28]]].map(([w, ...q], i) => ({ d: open(q), w: w * s, main: i < 2 }));
  for (const b of tree) el('path', { ...round, d: b.d, stroke: b.main ? air.ink : mix(air.ink, skin.lit, 0.45), 'stroke-width': fx(b.w + (b.main ? 2.2 : 1.4)) }, grp);
  for (const b of tree) el('path', { ...round, d: b.d, stroke: b.main ? air.fill : mix(air.fill, skin.lit, 0.3), 'stroke-width': fx(b.w) }, grp);
  const tw = 4.1;
  solid(grp, I.toD(I.spline(at([[-tw, -56], [0, -57], [tw, -56], [tw + 0.2, -42], [tw + 0.4, -28], [tw + 2, -22], [0, -19.5], [-tw - 2, -22], [-tw - 0.4, -28], [-tw - 0.2, -42]]), true, 0.4), 1), { lit: air.fill, sh: mix(air.fill, C.mid, 0.4), line: air.ink, ink: INK.pen }, { size: 8 * s, line: true, lw: Math.min(1.3, 0.8 * s) });
  let rings = '';
  for (let v = -52; v < -25; v += 4.4) rings += `M${fx(X(-tw * 0.86))},${fx(Y(v - 0.5))}Q${fx(X(0))},${fx(Y(v + 1.7))} ${fx(X(tw * 0.86))},${fx(Y(v - 0.5))}`;
  el('path', { ...round, d: rings, stroke: mix(air.ink, air.fill, 0.25), 'stroke-width': fx(Math.max(0.9, 1.3 * s)) }, grp);
  return { grp, spots: at([[-31, -11], [-35, 9], [-38, 32], [-17, 26], [32, -11], [36, 11], [35, 35]]) };
}
/** The seven metastases: each one's former size as a dashed ring with what is left of it; the one that grew back, whole again, in its own group. */
function metastases(p, spots, r) {
  const t = tone('cancer'), lump = (x, y, q, sd) => I.toD(I.polar(x, y, (a) => q * (1 + 0.08 * Math.sin(3 * a + sd) + 0.05 * Math.cos(5 * a + sd * 2)), 14, 0.5), 1);
  const left = g(p), back = g(p);
  spots.forEach(([x, y], i) => {
    if (i === 5) return;
    const q = r * [0.72, 0.6, 0.66, 0.74, 0.62, 0, 0.7][i];
    el('path', { d: lump(x, y, q, i * 1.3), fill: mix(ROLE.paper.lit, tone('cancer', 'context').lit, 0.35), 'fill-opacity': 0.65, stroke: t.line, 'stroke-width': 1, 'stroke-dasharray': '2.4 2.2' }, left);
    solid(left, lump(x + 0.4, y + 0.6, q * 0.42, i * 2.1), { lit: t.nuc, sh: t.nucSh, line: t.line }, { size: q * 0.8 });
  });
  const [x, y] = spots[5];
  solid(back, lump(x, y, r, 1), { lit: t.lit, sh: t.sh, line: t.line, ink: INK.pen }, { size: 2 * r, line: true, lw: 1.5 });
  // its cells, their nuclei showing
  el('path', { d: [[-0.42, -0.34], [0.2, -0.5], [0.52, 0.02], [0.06, 0.02], [-0.5, 0.28], [0.3, 0.52], [-0.1, 0.56]].map(([a, b], i) => I.toD(I.ellipse(x + a * r, y + b * r, r * 0.17, r * 0.14, i * 40, 8), 1)).join(''), fill: t.nuc }, back);
  return { left, back };
}
/** Where a chain ends early: a dark bar across its thread, and the word. */
function stopEnd(p, [x, y], { len, bar, below = false }) {
  el('path', { d: `M${fx(x)},${fx(y)}H${fx(x + len)}`, stroke: ROLE.hot.sh, 'stroke-width': 4, 'stroke-linecap': 'butt' }, p);
  el('path', { d: `M${fx(x + len)},${fx(y - bar / 2)}V${fx(y + bar / 2)}`, stroke: INK.type, 'stroke-width': 4.4, 'stroke-linecap': 'round' }, p);
  F.text(p, below ? x + len : x + len + 10, below ? y + bar / 2 + 17 : y + 5, 'STOP', 'fk-caps', { anchor: below ? 'middle' : 'start', fill: INK.type, attrs: { style: `fill:${INK.type};font-weight:700` } });
}
/** "=": two short strokes. */
const equals = (p, x, y, w, gap = 5) => el('path', { d: `M${fx(x - w)},${fx(y - gap)}H${fx(x + w)}M${fx(x - w)},${fx(y + gap)}H${fx(x + w)}`, fill: 'none', stroke: INK.type, 'stroke-width': 2.5, 'stroke-linecap': 'round' }, p);
/** What a layout says: a phone's and a tablet's cards are shorter. */
const per = (L, desktop, tablet, compact = tablet) => ({ desktop, tablet, compact })[L.name];
const bold = (fill, w = 650) => ({ style: `fill:${fill};font-weight:${w}` });

/**
 * Constant 5-hurdle editorial rail across the top of the stage (desktop / tablet / compact).
 * states[i]: 'passed' | 'active' | 'failed' | 'ahead'
 * focusPass: optional index of a passed gate to emphasize as the hurdle just cleared.
 * rule: false where a ground of its own begins under the rail, and no line is needed to part them.
 */
function hurdleRail(p, {
  layout, states, failWord = null, tokenAt = null, compactLine = null,
  compactCheck = false, targetReached = false, focusPass = -1, rule = true,
}) {
  const grp = g(p, { class: 'fk-rail' });
  const failIdx = states.indexOf('failed');
  const lastPass = states.lastIndexOf('passed');
  // the changed letter on its way
  const token = (x, q) => solid(grp, F.circleD(x, layout === 'compact' ? 46 : 40, q), 'hot', { size: 2 * q, line: true, lw: 1 });

  if (layout === 'desktop' || layout === 'tablet') {
    const isT = layout === 'tablet';
    const xs = isT ? [58, 162, 266, 370, 474] : [110, 290, 470, 650, 830];
    const labels = isT ? GATE_LINES_T : GATE_LINES_D;
    const ry = 40;
    const r = isT ? 13.5 : 15;
    const xStart = isT ? 24 : 54;
    const xEnd = targetReached ? (isT ? 554 : 968) : (isT ? 520 : 906);
    const bottom = isT ? 116 : 120;

    el('line', { x1: xStart, y1: ry, x2: xEnd, y2: ry, stroke: INK.frame, 'stroke-width': 2, 'stroke-dasharray': '4 4' }, grp);
    let doneTo = xStart;
    if (targetReached) doneTo = xEnd;
    else if (failIdx >= 0) doneTo = xs[failIdx] - r - (isT ? 14 : 20);
    else if (focusPass >= 0) doneTo = xs[focusPass] + (xs[1] - xs[0]) * 0.34;
    else if (lastPass >= 0) doneTo = xs[lastPass] + (xs[1] - xs[0]) * 0.5;
    if (doneTo > xStart) {
      el('line', { x1: xStart, y1: ry, x2: fx(doneTo), y2: ry, stroke: INK.type2, 'stroke-width': 2.2 }, grp);
    }

    xs.forEach((gx, i) => {
      const st = states[i];
      const isFocusPass = i === focusPass && st === 'passed';
      const mg = g(grp, { class: 'fk-badge' });
      const bg = st === 'active' ? INK.type
        : st === 'passed' ? (isFocusPass ? mix(ROLE.go.lit, INK.paper, 0.72) : mix(ROLE.go.lit, INK.paper, 0.85))
        : st === 'failed' ? mix(ROLE.brake.lit, INK.paper, 0.88)
        : INK.plate;
      const stroke = st === 'active' ? INK.type
        : st === 'passed' ? ROLE.go.lit
        : st === 'failed' ? ROLE.brake.lit
        : INK.frame;
      if (isFocusPass) {
        el('circle', { cx: gx, cy: ry, r: r + 4.5, fill: 'none', stroke: ROLE.go.lit, 'stroke-width': 1.5, opacity: 0.55 }, grp);
      }
      el('circle', {
        cx: gx, cy: ry, r: st === 'active' || isFocusPass ? r + 1.5 : r,
        fill: bg, stroke, 'stroke-width': st === 'active' || st === 'failed' || isFocusPass ? 2.2 : 1.5,
      }, mg);
      const numInk = st === 'active' ? INK.white : st === 'passed' ? ROLE.go.text : st === 'failed' ? ROLE.brake.text : INK.type3;
      F.text(mg, gx, ry + 5, String(i + 1), 'fk-name fk-num', { anchor: 'middle', fill: numInk });

      if (st === 'passed') {
        const ck = g(grp);
        el('circle', { cx: gx + r - 1, cy: ry - r + 2, r: isT ? 7 : 8, fill: ROLE.go.lit, stroke: INK.plate, 'stroke-width': 1.4 }, ck);
        verdictMark(ck, { x: gx + r - 1, y: ry - r + 2, kind: 'yes', s: isT ? 7.5 : 8.5, color: INK.white, w: 2 });
      }
      if (st === 'failed') {
        F.blockMark(grp, { x: gx - r - (isT ? 8 : 12), y: ry, stem: isT ? 12 : 18, bar: isT ? 18 : 20 });
      }
      const lblFill = st === 'active' || st === 'failed' || isFocusPass ? INK.type : st === 'passed' ? INK.type2 : INK.type3;
      F.lines(grp, gx, ry + 32, labels[i], 'fk-gloss', {
        anchor: 'middle', fill: lblFill, lh: 15,
        attrs: isFocusPass || st === 'active' || st === 'failed' ? { style: `fill:${lblFill};font-weight:600` } : {},
      });
      if (st === 'failed' && failWord) {
        F.text(grp, gx, ry + 64, failWord, 'fk-gloss', {
          anchor: 'middle', fill: ROLE.brake.text,
          attrs: { style: `fill:${ROLE.brake.text};font-weight:650` },
        });
      }
    });

    if (tokenAt != null && !targetReached) {
      let tx;
      if (failIdx >= 0) tx = xs[failIdx] - r - (isT ? 16 : 23);
      else if (typeof tokenAt === 'number') {
        const i0 = Math.floor(tokenAt);
        const frac = tokenAt - i0;
        const a = i0 <= 0 ? xStart + 8 : xs[i0 - 1];
        const b = i0 < xs.length ? xs[i0] : xEnd;
        tx = a + (b - a) * frac;
        if (i0 === 0) tx = Math.min(tx, xs[0] - r - (isT ? 11 : 13));
      }
      if (tx != null) {
        token(tx, isT ? 5.4 : 6.2);
      }
    }

    if (targetReached) {
      const tx = isT ? 556 : 976;
      F.verdictDisc(grp, { x: tx, y: ry, r: isT ? 11 : 12, kind: 'yes' });
      F.text(grp, tx, ry + 32, 'Target', 'fk-name', { anchor: 'middle', fill: ROLE.go.text });
    }
    if (rule) el('line', { x1: isT ? 20 : 28, y1: bottom, x2: isT ? 580 : 1124, y2: bottom, stroke: INK.frame, 'stroke-width': 1 }, grp);
    return { grp, bottom };
  }

  // Compact rail (328 px wide)
  const xs = [46, 107, 168, 229, 290];
  const ry = 46;
  const r = 13;
  el('line', { x1: 16, y1: ry, x2: 312, y2: ry, stroke: INK.frame, 'stroke-width': 1.8, 'stroke-dasharray': '3 3' }, grp);
  let doneTo = 16;
  if (targetReached) doneTo = 312;
  else if (failIdx >= 0) doneTo = xs[failIdx] - r - 12;
  else if (focusPass >= 0) doneTo = xs[focusPass] + 23;
  else if (lastPass >= 0) doneTo = xs[lastPass] + 31;
  if (doneTo > 16) el('line', { x1: 16, y1: ry, x2: fx(doneTo), y2: ry, stroke: INK.type2, 'stroke-width': 2 }, grp);

  xs.forEach((gx, i) => {
    const st = states[i];
    const isFocusPass = i === focusPass && st === 'passed';
    const mg = g(grp, { class: 'fk-badge' });
    const bg = st === 'active' ? INK.type
      : st === 'passed' ? (isFocusPass ? mix(ROLE.go.lit, INK.paper, 0.72) : mix(ROLE.go.lit, INK.paper, 0.85))
      : st === 'failed' ? mix(ROLE.brake.lit, INK.paper, 0.88)
      : INK.plate;
    const stroke = st === 'active' ? INK.type
      : st === 'passed' ? ROLE.go.lit
      : st === 'failed' ? ROLE.brake.lit
      : INK.frame;
    if (isFocusPass) {
      el('circle', { cx: gx, cy: ry, r: r + 4, fill: 'none', stroke: ROLE.go.lit, 'stroke-width': 1.4, opacity: 0.55 }, grp);
    }
    el('circle', {
      cx: gx, cy: ry, r: st === 'active' || isFocusPass ? r + 1 : r,
      fill: bg, stroke, 'stroke-width': st === 'active' || st === 'failed' || isFocusPass ? 2 : 1.4,
    }, mg);
    const numInk = st === 'active' ? INK.white : st === 'passed' ? ROLE.go.text : st === 'failed' ? ROLE.brake.text : INK.type3;
    F.text(mg, gx, ry + 4.5, String(i + 1), 'fk-gloss fk-num', { anchor: 'middle', fill: numInk, attrs: { style: `fill:${numInk};font-weight:650` } });
    if (st === 'passed') {
      el('circle', { cx: gx + 11, cy: ry - 11, r: 6.5, fill: ROLE.go.lit, stroke: INK.plate, 'stroke-width': 1.2 }, grp);
      verdictMark(grp, { x: gx + 11, y: ry - 11, kind: 'yes', s: 7, color: INK.white, w: 1.8 });
    }
    if (st === 'failed') {
      F.blockMark(grp, { x: gx - r - 6, y: ry, stem: 9, bar: 17 });
    }
  });
  if (failIdx >= 0) {
    token(xs[failIdx] - r - 15, 4.6);
  } else if (focusPass >= 0) {
    token(xs[focusPass] + 23, 4.8);
  } else if (lastPass >= 0 && !targetReached) {
    token(xs[lastPass] + 31, 4.8);
  } else if (states[0] === 'active') {
    token(xs[0] - r - 9, 4.6);
  }
  if (compactLine) {
    const fill = failIdx >= 0 ? ROLE.brake.text : (targetReached || compactCheck ? ROLE.go.text : INK.type);
    const t = F.text(grp, 16, 80, compactLine, 'fk-gloss', { fill, attrs: { style: `fill:${fill};font-weight:600` } });
    if (compactCheck && failIdx < 0) {
      const bw = t.getBBox().width;
      verdictMark(grp, { x: Math.min(308, 16 + bw + 12), y: 76, kind: 'yes', s: 10, color: ROLE.go.lit, w: 2.2 });
    }
  }
  if (rule) el('line', { x1: 14, y1: 94, x2: 314, y2: 94, stroke: INK.frame, 'stroke-width': 1 }, grp);
  return { grp, bottom: 94 };
}

/** Interactive SVG Chapter 7 link with a 44 px invisible hit area (marked ground) and focus ring. */
function ch7Link(p, { x, y, anchor = 'end' }) {
  const a = el('a', {
    href: '07-escape.html#how-tumors-escape',
    class: 'tt-link',
    'aria-label': 'How tumors hide — Chapter 7',
  }, p);
  const w = 188, h = 44;
  const rx = anchor === 'end' ? x - w + 4 : anchor === 'middle' ? x - w / 2 : x - 4;
  el('rect', {
    x: fx(rx), y: fx(y - 26), width: w, height: h, rx: 6,
    fill: 'transparent', class: 'tt-link-ring', 'data-fk-ground': '',
  }, a);
  F.text(a, x, y, 'How tumors hide → Chapter 7', 'fk-gloss', {
    anchor, fill: ROLE.ink.text,
    attrs: { style: `fill:${ROLE.ink.text};font-weight:650` },
  });
  return a;
}

// ================================================================== mount
export default async function mount(fig, ctx) {
  injectCSS();
  ctx.tag('Not to scale');

  const names = F.namer(ctx, {
    keepOut: (rec) => (S ? [[0, 0, S.L.w, rec.rail ?? (S.L.name === 'desktop' ? 184 : S.L.name === 'tablet' ? 168 : 130)]] : []),
    onChange: (rec) => { if (rec?.seat) seat(rec); },
  });
  /**
   * A card with a place of its own goes there from where the namer put it, so that the note under the lens stays: right,
   * its right edge; and in the free column of a phone's key, top, its upper edge (lower under a low ring) and two, its name
   * in two lines. Its line to the ring is drawn only where nothing lies between them: a longer one would run down through
   * the molecule under the receptor and seem to point at that.
   */
  function seat({ node, fill, seat: { right, top = null, two = null } }) {
    const card = node.ownerSVGElement.querySelector('.fk-card'), plate = card?.querySelector('.fk-card-plate'), body = card?.querySelector(':scope > g');
    if (!body) return;
    if (two) {
      body.firstElementChild.replaceWith(F.lines(body, 0, 0, two, 'fk-name', { lh: 17, fill }));
      body.lastElementChild.setAttribute('transform', 'translate(0 17)');
    }
    const b = body.getBBox(), w = b.width + 20, h = b.height + 18, x = right - w, ring = card.firstElementChild.getBBox(), low = ring.y + ring.height;
    const y = top == null ? +plate.getAttribute('y') : Math.max(top, low + 8);
    for (const [k, v] of Object.entries({ x, y, width: w, height: h })) plate.setAttribute(k, fx(v));
    body.setAttribute('transform', `translate(${fx(x + 10 - b.x)},${fx(y + 9 - b.y)})`);
    card.querySelector('.fk-lead')?.remove();
    const rx = ring.x + ring.width / 2;
    if (y - low < 30) el('path', { d: `M${fx(Math.max(rx, x + 12))},${fx(y)}L${fx(rx)},${fx(low)}`, class: 'fk-lead' }, card);
  }
  let stepper = null;
  let S = null;
  let currentStep = 0;
  let activeOverlay = null; // null | 'patientB' | 'silent' | 'off' | 'nohold' | 'hidden' | 'frameshift'
  let overlayTl = null;
  let revealed = false;

  const railBottom = (L) => ({ desktop: 120, tablet: 116, compact: 94 })[L.name];
  const pad = (L) => ({ desktop: 32, tablet: 24, compact: 16 })[L.name];

  // ------------------------------------------------------------------ Part A step drawers
  /** Step 1: the start of the KRAS gene, and codons 10-14 (11-13, 12) of it large, where G becomes A. */
  function drawStep1(p, L) {
    const grp = g(p), isD = L.name === 'desktop', isC = L.name === 'compact';
    const G = {
      desktop: { yCap: 148, rows: [[0, 54, 206]], x0: 58, pitch: 19.2, h: 20, size: 12.5, th: 3.6, zoom: [27, 42], zp: 56, zy: 390, zh: 66, zs: 27, zth: 9.5, cue: 24 },
      tablet: { yCap: 142, rows: [[0, 27, 184], [27, 54, 270]], x0: 41, pitch: 19.2, h: 20, size: 12.5, th: 3.6, zoom: [30, 39], zp: 52, zy: 478, zh: 66, zs: 26, zth: 9.5, cue: 22 },
      compact: { yCap: 116, rows: [[0, 18, 138], [18, 36, 230]], x0: 16.4, pitch: 16.4, h: 18, size: 12, th: 3.2, zoom: [33, 36], zp: 72, zy: 446, zh: 82, zs: 30, zth: 10.5, cue: 18, lift: 48 },
    }[L.name];
    nucleoplasm(grp, { x0: L.x0, x1: L.x1, y0: railBottom(L), y1: L.h });
    F.caps(grp, pad(L), G.yCap, isD ? 'DNA · KRAS gene (start — codons 1–18 of 188)' : `DNA · KRAS (codons 1–${isC ? 12 : 18} of 188)`, { fill: INK.type2 });

    // the gene's first codons, both strands, the upper one lettered
    const inC12 = (i) => i >= 33 && i < 36, toneAt = (i) => (i === 34 ? BASE.hot : inC12(i) ? BASE.read : BASE.by), pairTone = (i) => (i === 34 ? BASE.partner : toneAt(i));
    const zx0 = (L.w - (G.zoom[1] - G.zoom[0]) * G.zp) / 2, zx1 = L.w - zx0, coneG = g(grp), stripG = g(grp);
    const codon = (x, y, n, hot) => F.text(stripG, x, y, `codon ${n}`, 'fk-gloss', { anchor: 'middle', fill: hot ? ROLE.hot.text : INK.type2, attrs: hot ? bold(ROLE.hot.text) : {} });
    let source = null;
    for (const [a, b, y] of G.rows) {
      const row = duplex(stripG, { x0: G.x0, yA: y, seq: SEQ_MUT.slice(a, b), pitch: G.pitch, h: G.h, size: G.size, th: G.th, lower: false, toneAt: (i) => toneAt(i + a), pairTone: (i) => pairTone(i + a), ends: isD ? [40, 60] : ['on', 'on'] });
      const yb = row.yB + 12;
      F.codonBrackets(stripG, { x: G.x0, pitch: G.pitch, from: 0, to: b - a, y: yb, dir: -1, d: 4, color: mix(INK.type3, INK.plate, 0.45), w: 1.1 });
      if (a <= 33 && b > 33) {
        F.codonBrackets(stripG, { x: G.x0, pitch: G.pitch, from: 33 - a, to: 36 - a, y: yb, dir: -1, d: 5, color: ROLE.hot.lit, w: 2 });
        codon(row.xs[34 - a], y - 14, 12, true);
        source = { x0: G.x0 + (G.zoom[0] - a) * G.pitch, x1: G.x0 + (G.zoom[1] - a) * G.pitch, y: yb + 3 };
      }
      if (isD) { codon(row.xs[1], y - 14, 1); codon(row.xs[52], y - 14, 18); }
      if (isC && b === 36) F.text(stripG, row.x1 + 2, y + G.h + 4, '…', 'fk-gloss', { anchor: 'start', fill: INK.type2, attrs: bold(INK.type2, 700) });   // (the gene runs on)
    }
    names.add(stripG, {
      kind: 'kras-dna',
      name: 'KRAS coding DNA (start)',
      fill: INK.type,
      gloss: `First ${isC ? '12 codons (36 bases)' : '18 codons (54 bases)'} of the 188-codon KRAS gene. Codon 12 is highlighted.`,
    });

    // the same codons large: the pair at base 35 is set there twice, as it was and as it is
    const zoomG = g(grp), yTop = G.zy - 14;
    for (const [a, b] of [[source.x0, zx0], [source.x1, zx1]]) el('line', { x1: fx(a), y1: fx(source.y), x2: fx(b), y2: fx(yTop), stroke: INK.lead, 'stroke-width': 1.1 }, coneG);
    const k35 = 34 - G.zoom[0], big = duplex(zoomG, { x0: zx0, yA: G.zy, seq: SEQ_MUT.slice(...G.zoom), pitch: G.zp, h: G.zh, size: G.zs, th: G.zth, toneAt: (i) => toneAt(i + G.zoom[0]), ends: [zx0 + 40, zx0 + 40], skip: k35 });
    const gOld = big.pair(k35, 'G', BASE.read), aNew = big.pair(k35, 'A', BASE.hot, BASE.partner), mx = big.xs[k35];
    const changeCue = g(zoomG), cy = G.zy - (G.lift || 62);
    oldBase(changeCue, { x: mx, y: cy + 1, ch: 'G', w: G.cue * 1.2, h: G.cue * 1.5, size: Math.round(G.cue * 0.72) });
    F.arrow(changeCue, [[mx, cy + (isC ? 11 : 12)], [mx, G.zy - (isC ? 9 : 12)]], { color: ROLE.hot.lit, w: 2.4, head: 8, solidHead: true });
    F.text(changeCue, mx + 18, cy + (isC ? 24 : 34), 'base 35', 'fk-gloss', { fill: ROLE.hot.text, attrs: bold(ROLE.hot.text, 600) });
    const by = big.yB + (isC ? 22 : 20);
    F.codonBrackets(zoomG, { x: zx0, pitch: G.zp, from: 0, to: G.zoom[1] - G.zoom[0], y: by, dir: -1, d: 6, color: mix(INK.type3, INK.plate, 0.35), w: 1.4 });
    F.codonBrackets(zoomG, { x: zx0, pitch: G.zp, from: k35 - 1, to: k35 + 2, y: by, dir: -1, d: 7, color: ROLE.hot.lit, w: 2.4 });
    const outcomeG = g(zoomG);
    F.text(outcomeG, mx, by + 33, 'Codon 12: GGT → GAT', 'fk-head', { anchor: 'middle', fill: ROLE.hot.text });
    F.text(outcomeG, mx, by + 57, 'One base changes in the KRAS gene', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
    F.caps(grp, pad(L), L.h - 18, 'Nucleus', { fill: INK.type2 });
    names.add(zoomG, {
      kind: 'codon12',
      name: 'KRAS codon 12 (GGT → GAT)',
      fill: ROLE.hot.text,
      gloss: 'A single-base substitution at base 35 changes codon 12 from GGT (glycine) to GAT (aspartic acid).',
    });
    return { grp, gOld, aNew, changeCue, outcomeG };
  }

  /** Step 2: the chain leaving its ribosome, residue 12 G to D, and folded KRAS with that residue at its surface. */
  function drawStep2(p, L) {
    const grp = g(p), nm = L.name, isD = nm === 'desktop', isC = nm === 'compact';
    const G = {
      desktop: { yCap: 148, rows: [[0, 18, 236]], x0: 62, pitch: 52, r: 17, sway: 6, title: [44, 194, 'KRAS (start)'], ribo: { x: 1074, y: 238, r: 44, ang: 90, say: [1072, 326, 'end'] }, kras: [346, 428, 42], arrow: [346, 292, 413] },
      tablet: { yCap: 142, rows: [[0, 9, 214], [9, 18, 300]], x0: 46, pitch: 50, r: 16.5, sway: 5, title: [24, 170, 'KRAS (start — 18 of 188 amino acids)'], ribo: { x: 560, y: 302, r: 31, ang: 90, say: [566, 368, 'end'] }, kras: [130, 542, 38], arrow: [130, 366, 527] },
      compact: { yCap: 118, rows: [[0, 9, 188], [9, 18, 278]], x0: 34, pitch: 31.5, r: 13, sway: 3.5, title: [16, 148, 'KRAS (start — 18 of 188 residues)'], ribo: { x: 262, y: 394, r: 26, ang: 180, say: [260, 447, 'middle'], tail: [[307, 300], [304, 320], [290, 338], [272, 354]] }, kras: [92, 486, 28], arrow: [92, 344, 472] },
    }[nm];
    cytoplasm(grp, L, railBottom(L));
    F.caps(grp, pad(L), G.yCap, 'Protein · built by ribosomes', { fill: INK.type2 });

    const chainG = g(grp);
    if (isD) F.caps(chainG, G.title[0], G.title[1], G.title[2], { fill: INK.type2 }); else F.text(chainG, ...G.title, 'fk-gloss', { fill: INK.type2 });
    let beadG = null, beadD = null, at = null, before = null;
    G.rows.forEach(([a, b, y]) => {
      const here = a <= 11 && b > 11;
      if (here && G.ribo) {
        // the ribosome on its message, turned so that the chain leaves toward the row it has made
        const { x: rx, y: ry, r: rr, ang, say, tail: way } = G.ribo, turn = (ang - 90) * F.D2R, msg = I.toD(I.spline([[0.42, -2.1], [0.24, -1.2], [0.32, 0], [0.24, 1.2], [0.5, 2.1]].map(([u, v]) => [rx + rr * (u * Math.cos(turn) - v * Math.sin(turn)), ry + rr * (u * Math.sin(turn) + v * Math.cos(turn))]), false, 0.5), 1), m = { d: msg, fill: 'none', 'stroke-linecap': 'round', 'data-fk-ground': '' };
        el('path', { ...m, stroke: MOL.trna.core, 'stroke-width': 6.4 }, chainG);
        el('path', { ...m, stroke: MOL.trna.base, 'stroke-width': 4 }, chainG);
        if (way) F.beadChain(chainG, { along: way, n: 6, r: 4, role: CHAIN });
        else {
          const tail = [];
          for (let x = G.x0 + (b - a - 1) * G.pitch + G.r + 34, i = 0; x < rx - rr * 0.55; x += 12, i++) tail.push([x, y + Math.sin(i * 0.9) * 3]);
          if (tail.length) F.beadChain(chainG, { pts: tail, r: 4.6, role: CHAIN });
        }
        F.ribosome(chainG, { x: rx, y: ry, r: rr, ang, emph: 'context' });
        F.text(chainG, say[0], say[1], 'Ribosome on mRNA', 'fk-gloss', { anchor: say[2], fill: INK.type2 });
      }
      const ch = aaChain(chainG, { x: G.x0, y, pitch: G.pitch, letters: AA_MUT.slice(a, b), r: G.r, sway: G.sway, mark: here ? 11 - a : -1, more: [false, b === 18] });
      if (!here) return;
      at = ch.pts[11 - a]; before = ch.pts; beadD = ch.marked;
      beadG = residue(chainG, at, G.r, 'G');
      const cod = (i, t, hot) => F.text(chainG, ch.pts[i - a][0], y - G.r - G.sway - 9, t, 'fk-gloss fk-num', { anchor: 'middle', fill: hot ? ROLE.hot.text : INK.type3, attrs: hot ? bold(ROLE.hot.text, 700) : {} });
      if (isD) { cod(10, 'GCT'); cod(12, 'GGC'); }
      cod(11, 'GAT', true);
      F.text(chainG, isC ? 164 : isD ? at[0] : 258, y + G.r + G.sway + 24, 'Residue 12: G → D (aspartic acid)', 'fk-name', { anchor: 'middle', fill: ROLE.hot.text });
    });
    names.add(chainG, {
      kind: 'kras-chain',
      name: 'KRAS amino-acid chain (start)',
      fill: INK.type,
      gloss: 'First 18 of KRAS’s 188 amino acids. Position 12 changes from glycine (G) to aspartic acid (D).',
    });

    const foldG = g(grp), [kx, ky, ks] = G.kras, [ax, a0, a1] = G.arrow;
    F.arrow(foldG, [[ax, a0], [ax, a1]], { color: INK.type2, w: 2, head: 7, solidHead: true });
    F.text(foldG, ax + 14, (a0 + a1) / 2 + 4, 'folds into', 'fk-gloss', { fill: INK.type2 });
    const fp = foldedKras(foldG, { x: kx, y: ky, s: ks });
    // the arm that its nucleotide holds away from the body: the switch is on
    const [ex, ey] = fp.arm, armTo = isC ? [ex - 1.3 * ks, ey + 0.55 * ks] : [ex - 0.5 * ks, ey - 0.5 * ks];
    F.label(foldG, { x: isC ? 252 : ex + 0.9 * ks, y: isC ? ey + 62 : ey - 0.95 * ks, gloss: 'switch arm, held open', anchor: isC ? 'middle' : 'start', fill: INK.type2, to: armTo });
    names.add(fp.grp, {
      kind: 'kras-folded',
      name: 'Mutant KRAS protein (G12D)',
      fill: ROLE.hot.text,
      gloss: '188 amino acids long. The G12D change locks KRAS in its active (“on”) state, driving cell division.',
    });
    if (isD) {
      const tx = fp.box.x1 + 48, ty = ky + 70;
      F.text(foldG, tx, ty, 'Mutant KRAS (G12D)', 'fk-head', { fill: INK.type });
      F.text(foldG, tx, ty + 27, '188 amino acids · locked in its active (“on”) state', 'fk-name', { fill: ROLE.hot.text });
      F.lines(foldG, tx, ty + 54, ['Drives cell growth, so the cancer', 'depends on it and keeps making it.'], 'fk-gloss', { fill: INK.type2, lh: 19 });
    } else if (nm === 'tablet') {
      const tx = fp.box.x1 + 36, ty = ky + 52;
      F.text(foldG, tx, ty, 'Mutant KRAS (G12D)', 'fk-head', { fill: INK.type });
      F.lines(foldG, tx, ty + 27, ['188 amino acids', 'locked active (“on”)'], 'fk-name', { fill: ROLE.hot.text, lh: 20 });
      F.lines(foldG, tx, ty + 73, ['Drives growth, so the', 'cancer keeps making it.'], 'fk-gloss', { fill: INK.type2, lh: 18 });
    } else {
      const ty = fp.box.y1 + 44;
      F.text(foldG, 164, ty, 'Mutant KRAS (G12D)', 'fk-head', { anchor: 'middle', fill: INK.type });
      F.text(foldG, 164, ty + 24, '188 amino acids · locked active (“on”)', 'fk-gloss', { anchor: 'middle', fill: ROLE.hot.text, attrs: bold(ROLE.hot.text, 600) });
      F.text(foldG, 164, ty + 46, 'Drives growth — the cancer keeps making it', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
    }
    return { grp, beadG, beadD, foldG, mutPos: at };
  }

  /** Step 3: KRAS fed into the proteasome; its peptides cut up, and the nine residues that survive. */
  function drawStep3(p, L) {
    const grp = g(p), nm = L.name, isD = nm === 'desktop', isC = nm === 'compact';
    const G = {
      desktop: {
        yCap: 148, chain: { x: 62, y: 236, pitch: 52, r: 17, sway: 6 }, kras: [104, 394, 19], krasName: [104, 508], feed: [[152, 482], [186, 474], [212, 454], [238, 446]], prot: [366, 440, 12.4, -90], protName: [366, 536],
        specs: [{ x: 520, y: 396, n: 6, ang: -17, cut: 4 }, { x: 514, y: 488, n: 5, ang: 13, cut: 3 }, { x: 602, y: 512, n: 4, ang: -20 }, { x: 520, y: 552, n: 7, ang: -6, cut: 5 }],
        loose: [[606, 402], [598, 378], [622, 412], [574, 470], [640, 476], [650, 518], [668, 530], [640, 536]], enzyme: { x: 636, y: 570, to: [598, 556] }, r: 5.4, lost: [578, 592], arrow: [[512, 440], [664, 440]], nine: { x: 706, y: 440, pitch: 47, r: 20.5, sway: 5 },
      },
      tablet: {
        yCap: 138, chain: { x: 92, y: 226, pitch: 52, r: 17, sway: 5 }, kras: [66, 354, 15], krasName: [74, 456], feed: [[112, 434], [136, 428], [152, 416], [168, 410]], prot: [276, 406, 10.4, -90], protName: [276, 490],
        specs: [{ x: 408, y: 352, n: 6, ang: -15, cut: 4 }, { x: 412, y: 400, n: 5, ang: -9, cut: 3 }, { x: 502, y: 386, n: 4, ang: -20 }],
        loose: [[500, 338], [516, 350], [490, 356], [500, 432], [520, 420], [540, 438], [556, 364]], enzyme: { x: 482, y: 316, to: [464, 336] }, r: 5.2, lost: [500, 474], arrow: null, nine: { x: 88, y: 658, pitch: 53, r: 20, sway: 5 },
      },
      compact: {
        yCap: 116, chain: { x: 42, y: 194, pitch: 30.5, r: 12.5, sway: 3 }, kras: [160, 242, 12.5], krasName: [116, 268], feed: [[174, 306], [170, 317], [164, 327]], prot: [164, 405, 7.4, 0], protName: [104, 409],
        specs: [{ x: 196, y: 504, n: 6, ang: 10, cut: 4 }, { x: 58, y: 512, n: 5, ang: -9, cut: 1 }, { x: 206, y: 560, n: 4, ang: -8 }],
        loose: [[286, 500], [296, 516], [280, 556], [298, 566], [24, 536], [32, 554], [126, 530], [134, 548]], enzyme: { x: 78, y: 562, anchor: 'middle', to: [71, 531] }, r: 4.7, lost: [250, 594], arrow: [[164, 493], [164, 606]], nine: { x: 33, y: 638, pitch: 32.7, r: 14.6, sway: 3 },
      },
    }[nm];
    cytoplasm(grp, L, railBottom(L));
    F.caps(grp, pad(L), G.yCap, 'Made, then degraded', { fill: INK.type2 });

    // where the nine residues come from
    const chainG = g(grp), C = G.chain, k0 = isD ? 9 : 0;
    const { pts } = aaChain(chainG, { ...C, letters: isD ? AA_MUT : FRAG, mark: isD ? 11 : 2, lit: isD ? [9, 17] : null, more: [!isD, true] });
    if (isD) F.caps(chainG, 44, 194, 'KRAS (start)', { fill: INK.type2 });
    else F.text(chainG, pad(L), isC ? 142 : 163, 'KRAS (start — residues 10–18 of 188)', 'fk-gloss', { fill: INK.type2 });
    CODONS_10_18.forEach((cod, k) => {
      const fill = k === 2 ? ROLE.hot.text : INK.type2;
      F.text(chainG, pts[k0 + k][0], C.y - C.r - C.sway - 9, cod, 'fk-dom fk-num', { anchor: 'middle', fill, attrs: { style: `fill:${fill};font-size:${isC ? 12 : 12.5}px;font-weight:${k === 2 ? 700 : 500}` } });
    });
    const by = C.y + C.r + C.sway + 12, bx0 = pts[k0][0] - C.r - 2, bx1 = pts[k0 + 8][0] + C.r + 2;
    if (isD) {
      el('path', { d: bracketD(bx0, bx1, by, -1, 6), fill: 'none', stroke: ROLE.hot.lit, 'stroke-width': 1.7 }, chainG);
      F.text(chainG, (bx0 + bx1) / 2, by + 20, 'residues 10–18', 'fk-gloss', { anchor: 'middle', fill: ROLE.hot.text });
    }
    names.add(chainG, isD ? {
      kind: 'kras-start-s3', name: 'KRAS protein (start, 18 of 188)', fill: INK.type,
      gloss: 'The surviving nine-amino-acid peptide GADGVGKSA comes from residues 10–18 (codons 10–18 above).',
    } : { kind: 'kras-start-s3', name: 'KRAS residues 10–18 (of 188)', fill: INK.type, gloss: isC ? 'Codons 10–18 encode GADGVGKSA.' : 'Codons 10–18 encode GADGVGKSA, carrying the G12D change at residue 12.' });

    // the protein, its chain drawn into the proteasome
    const [kx, ky, ks] = G.kras, [px, py, ps, pa] = G.prot, wholeG = g(grp);
    const kp = { x: kx, y: ky, s: ks }, from = [kx + 0.9 * ks, ky + 4.2 * ks];
    F.beadChain(wholeG, { along: [from, ...G.feed], n: isC ? 5 : isD ? 9 : 7, r: isC ? 4 : 5, role: CHAIN });
    foldedKras(wholeG, kp);
    const [nx, ny] = G.krasName, end = isC ? 'end' : 'middle';
    F.text(grp, nx, ny, 'Mutant KRAS', isC ? 'fk-gloss' : 'fk-name', { anchor: end, fill: INK.type, attrs: isC ? bold(INK.type, 600) : {} });
    F.text(grp, nx, ny + 18, '188 amino acids', 'fk-gloss', { anchor: end, fill: INK.type2 });
    names.add(wholeG, { kind: 'folded-kras-s3', name: 'Folded mutant KRAS', fill: ROLE.hot.text, gloss: per(L, 'Like every cellular protein, KRAS is continuously turned over and degraded by the proteasome.', '188-amino-acid protein degraded by the proteasome.', '188-amino-acid folded protein degraded by the proteasome.') });
    const prot = F.proteasome(grp, { x: px, y: py, s: ps, ang: pa });
    F.text(grp, ...G.protName, 'Proteasome', 'fk-name', { anchor: end, fill: INK.type });
    if (isD) F.text(grp, G.protName[0], G.protName[1] + 20, 'cleaves into peptides', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
    names.add(prot.grp, { kind: 'proteasome', name: 'Proteasome', fill: INK.type, gloss: per(L, 'A barrel-shaped protein-degrading complex. Unfolded proteins enter and leave as short peptides.', 'Degrades unfolded proteins into short peptides.', 'Cleaves unfolded proteins into short peptides.') });

    const debrisG = debris(grp, G);
    F.lines(debrisG, ...G.lost, ['Most peptides', 'broken down'], 'fk-gloss', { anchor: 'middle', fill: INK.type2, lh: 16 });
    F.label(debrisG, { ...G.enzyme, gloss: ['Peptidases'] });
    names.add(debrisG, { kind: 'peptidase-debris', name: isC ? 'Peptidases' : 'Peptidases and degraded fragments', fill: INK.type2, gloss: per(L, 'Peptidases (protein-cleaving enzymes inside the cell) rapidly cleave almost all proteasome fragments back into single amino acids.', 'Peptidases (enzymes inside the cell) degrade most fragments into single amino acids.') });

    const survG = g(grp), N = G.nine;
    if (G.arrow) F.arrow(survG, G.arrow, { color: ROLE.hot.lit, w: 2.6, head: 8.5, solidHead: true });
    else {
      // out of the proteasome's far end, under the fragments, and down to the peptide
      const d = 'M390,428 C418,434 422,470 404,500 C380,540 300,532 300,584 L300,612';
      el('path', { d, fill: 'none', stroke: ROLE.hot.lit, 'stroke-width': 2.6, 'stroke-linecap': 'round' }, survG);
      F.arrow(survG, [[300, 604], [300, 622]], { color: ROLE.hot.lit, w: 2.6, head: 8.5, solidHead: true });
    }
    // (named without its arrow, so that the ring lies round the peptide alone)
    const nineG = g(survG), nine = aaChain(nineG, { ...N, letters: FRAG, mark: 2 }), n0 = nine.pts[0][0] - N.r - 2, n1 = nine.pts[8][0] + N.r + 2, nb = N.y + N.r + N.sway + 14;
    if (isD) for (const [a, b] of [[bx0, n0], [bx1, n1]]) el('line', { x1: fx(a), y1: fx(by + 6), x2: fx(b), y2: fx(N.y - N.r - 16), stroke: INK.lead, 'stroke-width': 1.1 }, survG);
    el('path', { d: bracketD(n0, n1, nb, -1, 7), fill: 'none', stroke: INK.type2, 'stroke-width': 1.5 }, nineG);
    F.text(survG, (n0 + n1) / 2, nb + 24, '9 amino acids · survives', 'fk-name', { anchor: 'middle', fill: INK.type });
    names.add(nineG, { kind: 'surviving-9mer', name: 'Surviving peptide (GADGVGKSA)', fill: ROLE.hot.text, gloss: per(L, 'An unfolded nine-amino-acid peptide carrying the G12D aspartic acid (D) at position 3.', 'Nine-amino-acid peptide carrying aspartic acid (D) at position 3.', 'Unfolded nine-amino-acid peptide carrying G12D aspartic acid (D) at position 3.') });
    return { grp, debrisG, survG };
  }

  /**
   * Step 4 and Part B's no-groove scene: one person's six grooves, the one that is tried large with the peptide over it,
   * and over the membrane the surface, where only what a groove holds is shown.
   * mode: 'A' (KRAS's peptide, residues 3 and 9 its anchors, fits HLA-C*08:02), 'B' (Patient B: it fits none of six) or
   * 'nohold' (another mutant peptide, residues 2 and 9 its anchors, that fits none of Patient A's six).
   */
  function drawGrooveExport(p, L, mode) {
    const grp = g(p), isA = mode === 'A', isB = mode === 'B', isNoHold = mode === 'nohold', nm = L.name, isD = nm === 'desktop', isC = nm === 'compact';
    const grooves = isB ? GROOVES_B : GROOVES_A, first = isNoHold ? 2 : 3, anchors = isNoHold ? NOHOLD_ANCHORS : FRAG_ANCHORS, anchorAt = [first, 9];
    const heroPockets = isA ? ['triangle', 'square'] : isB ? ['round', 'square'] : ['round', 'round'], tried = isA ? 5 : isB ? 1 : 0;
    const G = {
      desktop: { s: 8.6, face: 224, feet: [214, 326, 470, 588, 742, 880], shown: 4, ax: 742, hero: [742, 446, 50], cap: [32, 288], six: [32, 310], cols: [128, 300], rows: [366, 452, 538], byParent: 'cols', w: 136, h: 62, title: 27, r: 8, disc: 13, arrow: [356, 270] },
      tablet: { s: 7.4, face: 218, feet: [300, 380, 466, 548], shown: 1, ax: 380, hero: [300, 414, 41], cap: [24, 276], six: [24, 587], cols: [104, 250, 396], rows: [631, 713], byParent: 'rows', w: 124, h: 54, title: 26, r: 7.5, disc: 12, arrow: [338, 258] },
      compact: { s: 7.1, face: 206, feet: [46, 108, 164, 232, 290], shown: 3, ax: 232, hero: [164, 384, 27.8], cap: [16, 258], six: [16, 538], cols: [59, 164, 269], rows: [580, 670], byParent: 'rows', w: 88, h: 50, title: 26, r: 7.5, disc: 11, arrow: [328, 238] },
    }[nm];
    const [gx, gy, u] = G.hero, ax = G.ax, th = SYN.th * G.s, inner = G.face + th;
    let mutMhcNode = null;

    // the surface: the cell below, its molecules standing out from it
    const surfG = g(grp), band = F.cellBand(surfG, { entity: 'cancer', y: G.face, dir: -1, s: G.s, x0: L.x0, x1: L.x1, far: L.h, emph: isA ? 'subject' : 'context', wave: { amp: isC ? 1.6 : 3, length: isC ? 210 : 430, phase: 1.1 }, wash: mix(tone('cancer', 'context').wash, INK.plate, 0.42) });
    G.feet.forEach((x, i) => {
      // no two stand alike: each leans a little its own way, and is a little larger or smaller
      const lead = isA && i === G.shown, foot = band.foot(x), [lean, size] = lead ? [2, 1.04] : [[-6, 1], [4, 0.95], [-2, 1.05], [7, 0.97], [-5, 1.02], [5, 1]][i % 6];
      const m = onDisplay(g(surfG, { transform: `rotate(${lean} ${fx(foot.x)} ${fx(foot.y)})` }), { ...foot, s: G.s * size, mutant: lead, emph: lead ? 'subject' : 'context' });
      if (lead) mutMhcNode = m.grp;
    });
    const shownFill = isA ? ROLE.hot.text : INK.type2, shownStyle = isA ? bold(shownFill, 600) : {};
    if (isD) {
      F.caps(grp, 32, 148, 'Outside cell', { fill: INK.type2 });
      F.text(grp, 1124, 180, 'Cancer cell surface', 'fk-name', { anchor: 'end', fill: tone('cancer').text });
      F.text(grp, 1124, 200, isA ? 'mutant on display' : 'self peptides only', 'fk-gloss', { anchor: 'end', fill: shownFill, attrs: shownStyle });
    } else {
      const [x, y, anchor] = isC ? [164, 116, 'middle'] : [24, 172, 'start'];
      F.text(grp, x, y, isC ? 'Outside · cancer cell surface' : 'Outside cell · cancer cell surface', 'fk-name', { anchor, fill: tone('cancer').text });
      F.text(grp, x, y + (isC ? 18 : 20), isA ? 'mutant peptide on display' : 'self peptides only', 'fk-gloss', { anchor, fill: shownFill, attrs: shownStyle });
    }
    if (isD) names.add(surfG, {
      kind: `membrane-${mode}`, name: 'Cancer-cell surface membrane', fill: tone('cancer').text,
      gloss: isA ? 'Loaded HLA-C*08:02 is exported from inside the cell to display GADGVGKSA outside.' : 'Without a matching groove inside the cell, only normal self peptides reach the surface.',
    });

    F.caps(grp, ...G.cap, isC ? `Inside cell · Patient ${isB ? 'B' : 'A'}` : `Inside cancer cell · Patient ${isB ? 'B' : isA ? 'A' : 'A’s grooves'}`, { fill: INK.type });
    if (isC) F.caps(grp, ...G.six, 'Up to 6 grooves (3 genes / parent)', { fill: INK.type2 });
    else F.text(grp, ...G.six, 'Up to six different class I grooves (three genes per parent)', 'fk-gloss', { fill: INK.type2 });

    // the six, and which of them is drawn large
    const miniWrap = g(grp), place = (i) => (G.byParent === 'cols' ? [G.cols[i < 3 ? 0 : 1], G.rows[i % 3]] : [G.cols[i % 3], G.rows[i < 3 ? 0 : 1]]), mark = isD ? 'left' : 'below';
    const [tx, ty] = place(tried), box = { x0: gx - 5.3 * u, x1: gx + 5.3 * u, y0: gy - F.GROOVE.hh * u, y1: gy + F.GROOVE.hh * u };
    if (isD) {
      // from the tile to the large groove: between the tiles of the second column where it comes from the first
      const y1 = gy + (isA ? 34 : -20), gap = isA ? ty : (G.rows[tried] + G.rows[tried + 1]) / 2, sx = tx + G.w / 2 + (isA ? 0 : 7), ex = box.x0 + 8;
      const pts = isA ? [[sx, ty], [sx + 40, ty - 12], [ex - 26, y1 + 10], [ex, y1]] : [[sx - 4, ty + 14], [sx + 24, gap], [G.cols[1] + G.w / 2 + 10, gap], [ex, y1]];
      el('path', { d: I.toD(I.spline(pts, false, 0.5), 1), fill: 'none', stroke: isA ? ROLE.go.lit : INK.lead, 'stroke-width': 1.5, 'stroke-dasharray': '4 3.5' }, miniWrap);
    }
    grooves.forEach((pk, i) => {
      const [x, y] = place(i), hit = isA && i === tried;
      tile(miniWrap, { x, y, w: G.w, h: G.h, pockets: pk, hit, verdict: hit && isC ? null : hit ? 'yes' : 'no', mark, r: G.r, gap: isD ? 7 : 9, seated: hit ? { anchors: FRAG_ANCHORS, role: 'pep', mutant: 2 } : null, third: hit });
      if (!isA && i === tried) tileRing(miniWrap, { x, y, w: G.w, h: G.h });
      if (hit) {
        if (isD) F.text(miniWrap, x, y + G.h / 2 + 20, 'HLA-C*08:02', 'fk-gloss', { anchor: 'middle', fill: INK.type, attrs: bold(INK.type) });
        else {
          const vy = y + G.h / 2 + G.r + 9, vx = isC ? x - 47 : x;
          if (isC) F.verdictDisc(miniWrap, { x: vx, y: vy, r: G.r + 0.5, kind: 'yes' });
          F.text(miniWrap, vx + G.r + 5, vy + 5, 'HLA-C*08:02', 'fk-gloss', { anchor: 'start', fill: INK.type, attrs: bold(INK.type) });
        }
      }
    });
    if (isD) ['One parent’s 3', 'Other parent’s 3'].forEach((t, k) => F.text(miniWrap, G.cols[k], 613, t, 'fk-gloss', { anchor: 'middle', fill: INK.type2 }));
    else if (!isC) ['Parent 1', 'Parent 2'].forEach((t, k) => F.text(miniWrap, 490, G.rows[k] + 5, t, 'fk-gloss', { fill: INK.type2 }));
    names.add(miniWrap, {
      kind: `grooves-6-${mode}`, name: !isD ? 'Inherited class I grooves' : isB ? 'Patient B’s inherited class I grooves' : 'Patient A’s inherited class I grooves', fill: INK.type,
      gloss: per(L, 'Three class I genes (HLA-A, -B, -C) inherited from each parent give up to six different peptide-binding grooves.', 'Three genes (HLA-A, -B, -C) from each parent give up to six grooves.', 'Up to six grooves (three genes from each parent).'),
    });

    // the large groove, and the peptide in it or lying over it
    const heroWrap = g(grp, isA ? { 'data-tt': 'groove-a' } : {});
    const gt = groove(heroWrap, { x: gx, y: gy, u, pockets: heroPockets, first });
    const pep = F.peptideTop(heroWrap, { u, anchors, face: 'TST', role: 'pep', anchorAt, mutant: isNoHold ? 5 : 3, seated: isA });
    if (!isNoHold && u > 34) peptideCodes(pep, { u, letters: FRAG, anchorAt, mutant: 3, all: isD });
    if (isA) pep.grp.setAttribute('transform', `translate(${gx} ${gy})`);
    else {
      pep.shades.forEach((q) => q.setAttribute('display', 'none'));
      const side = isNoHold ? 1 : -1;
      pep.grp.setAttribute('transform', `translate(${fx(gx + side * 0.2 * u)} ${fx(gy - (isNoHold ? 0.3 : 0.44) * u)}) rotate(${side * (isNoHold ? 7.5 : 8)})`);
    }
    names.add(heroWrap, {
      kind: `hero-groove-${mode}`,
      name: isA ? (isD ? 'HLA-C*08:02 groove with GADGVGKSA' : 'HLA-C*08:02 groove') : isD ? `Patient ${isB ? 'B' : 'A'} groove (mismatched)` : isC ? 'Mismatched groove' : 'Mismatched class I groove',
      fill: isA ? ROLE.hot.text : INK.type,
      // its card opens under it, clear of the way up to the surface
      keepOut: () => [[0, 0, L.w, box.y0 - 10]],
      gloss: F.wrap(!isD
        ? (isA ? per(L, '', 'Anchors GADGVGKSA at position 3 (aspartic acid, D) and position 9 (alanine, A) between coiled α-helix walls.', 'Anchors GADGVGKSA at position 3 (D) and position 9 (A).')
          : per(L, '', 'Anchor shape overhangs the pocket; peptide cannot seat.', 'Anchor shape cannot enter the pocket.'))
        : isA
        ? 'Two coiled α-helix walls over a β-sheet floor. While many class I alleles anchor a peptide at positions 2 and 9, HLA-C*08:02 anchors GADGVGKSA at position 3 (aspartic acid, D) and position 9 (alanine, A).'
        : isB
        ? 'Patient B lacks HLA-C*08:02. The triangle anchor at position 3 (aspartic acid, D) cannot seat in the round pocket, so the peptide is released inside the cell.'
        : 'A mutant peptide from another gene whose anchors fit none of Patient A’s class I grooves (up to six in all).', isC ? 32 : 62),
    });
    const headFill = isA ? ROLE.hot.text : ROLE.brake.text;
    F.text(grp, gx, box.y1 + G.title + 4, isA ? (isC ? 'GADGVGKSA in HLA-C*08:02' : 'GADGVGKSA fits HLA-C*08:02') : isB ? 'GADGVGKSA cannot seat' : 'Mutant peptide cannot seat', 'fk-name', { anchor: 'middle', fill: headFill });
    F.text(grp, gx, box.y1 + G.title + 24, isC ? (isA ? 'Positions 3 (D) and 9 (A) fit' : 'Triangle overhangs round pocket')
      : isA ? (isD ? 'Position 3 (D) triangle and position 9 (A) square fit the pockets' : 'Position 3 (D) and 9 (A) anchors fit matching pockets')
      : isB ? 'Position 3 triangle anchor overhangs the round pocket' : 'Triangle anchor overhangs the round pocket', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
    if (isD) F.label(grp, { x: box.x1 + 24, y: isB ? box.y1 - 12 : box.y0 - 8, name: 'α-helix wall', fill: INK.type2, to: gt.at.wall(9.2, isB ? 1 : -1) });   // (at the end of the helix that the peptide leaves clear)

    const outcomeG = g(grp);
    // (clear of the ring that a card draws round the groove: beside it, on a phone over its corner)
    F.verdictDisc(outcomeG, { x: box.x1 + (isD ? 22 : isC ? -8 : 24), y: isC ? box.y0 - 22 : gy + 6, r: G.disc, kind: isA ? 'yes' : 'no' });

    // up to the surface, or stopped on the way
    const arrowG = g(grp), [a0, a1] = [G.arrow[0], inner + 9], mid = (a0 + a1) / 2 + (isC ? 14 : 5);
    if (isA) F.arrow(arrowG, [[ax, a0], [ax, a1]], { color: ROLE.go.lit, w: 2.8, head: 9, solidHead: true });
    else {
      const stop = a0 - (a0 - a1) * 0.62;
      el('line', { x1: ax, y1: a0, x2: ax, y2: fx(stop + 14), stroke: INK.lead, 'stroke-width': 1.9, 'stroke-dasharray': '5 4' }, arrowG);
      F.blockMark(arrowG, { x: ax, y: stop, ang: -90, stem: 16, bar: 28 });
    }
    F.text(arrowG, ax + (isC ? -1 : 1) * (isA ? 16 : 24), mid, isA ? 'Carried to surface' : 'Not displayed', isC ? 'fk-gloss' : 'fk-name', { anchor: isC ? 'end' : 'start', fill: isA ? ROLE.go.text : ROLE.brake.text, attrs: isC ? bold(isA ? ROLE.go.text : ROLE.brake.text) : {} });
    return { grp, pepNode: pep.grp, outcomeG, arrowG, mutMhcNode };
  }

  /** Step 5: a T cell passes a healthy cell's self peptides and docks on the cancer cell; the pair that closes, in a lens. */
  function drawStep5(p, L) {
    const grp = g(p), nm = L.name, isD = nm === 'desktop', isC = nm === 'compact';
    const G = {
      desktop: { yCap: 148, healthy: [150, 474, 62], pass: [150, 319, 42], cancer: [430, 488, 82], killer: 61, offs: [-39, -11, 21], pin: [10, 4.6], cup: 7, neo: 5.2, gap: 22, ring: 18, lens: [792, 398, 188], s: 11.6, chip: [58, 10.5], self: -92 },
      tablet: { yCap: 140, healthy: [334, 242, 42], pass: [212, 234, 31], cancer: [122, 519, 61], killer: 48, offs: [-31, -9, 17], pin: [9, 4], cup: 5.6, neo: 4.2, gap: 17.5, ring: 14, lens: [402, 459, 142], s: 8.8, chip: [36, 8.4], self: -70, badges: [[92, -134], [98, -14], [98, 30]] },
      compact: { yCap: 114, healthy: [180, 204, 28], pass: [96, 206, 21], cancer: [56, 419, 37], killer: 30, offs: [-19, -5, 11], pin: [7, 3.2], cup: 3.9, neo: 2.9, gap: 12.5, ring: 10, lens: [212, 385, 102], s: 6.3, chip: [28.5, 7.4], self: -50, badges: [[70, -98], [73, -12], [73, 22]] },
    }[nm], hot = tone('cd8');
    F.caps(grp, pad(L), G.yCap, isC ? 'At the cell surface' : 'At the cell surface · Patient A', { fill: INK.type2 });
    const under = (x, y, a, b, fill, fillB = INK.type2, w = null) => { F.text(grp, x, y, a, 'fk-name', { anchor: 'middle', fill }); F.text(grp, x, y + 18, b, 'fk-gloss', { anchor: 'middle', fill: fillB, attrs: w ? bold(fillB, w) : {} }); };

    // the healthy cell, its peptides all self, and the T cell that goes by
    const [hx, hy, hr] = G.healthy, [tx, ty, tr] = G.pass, [cx, cy, cr] = G.cancer, kr = G.killer;
    const hc = F.healthyCell(grp, { x: hx, y: hy, r: hr, emph: 'context', seed: 5 });
    for (const deg of isC ? [-128, -84, -40, 20, 150] : [-124, -93, -58, 8, 62, 128, 178]) { const [x, y, ang] = hc.edge(deg); F.mhcPin(grp, { x, y, ang, len: G.pin[0], r: G.pin[1], role: 'pep', emph: 'context' }); }
    if (isD) under(hx, hy + hr + 34, 'Healthy cell', 'self peptides', INK.type2);
    else { const x = hx + hr + G.pin[0] + 2 * G.pin[1] + 4; F.text(grp, x, hy - 2, 'Healthy cell', 'fk-name', { fill: INK.type2 }); F.text(grp, x, hy + 16, 'self peptides', 'fk-gloss', { fill: INK.type2 }); }
    names.add(hc.grp, { kind: 'healthy-cell', name: 'Healthy cell', fill: INK.type2, gloss: 'Displays normal self peptides (normal KRAS barely binds HLA-C*08:02). T cells tolerant of self pass by.' });

    // the cancer cell, and the killer T cell docked flat on it: of the three molecules in the contact one carries the mutant
    // peptide, and a receptor is closed on it; it is the lens's, near enough to the contact's end for its two lines to run
    // out over open ground
    const pairG = g(grp), D = F.dock(pairG, {
      a: { draw: F.killerT, r: kr, state: 'activated', emph: 'subject', seed: 7 }, b: { draw: F.cancerCell, x: cx, y: cy, r: cr, emph: 'subject', seed: 6 },
      ang: -90, gap: G.gap, press: 0.17,
      pairs: G.offs.map((off, i) => (i === 2 ? { a: { pin: 'tcr', cup: G.cup }, b: { pin: 'neo', r: G.neo }, off } : { a: null, b: { pin: 'mhc', r: G.pin[1], len: G.pin[0] * 0.55 }, off })),
    }), tc = D.a, kc = D.b, at = D.pairs[D.pairs.length - 1].at, kx = tc.x, ky = tc.y;
    const receptors = (q, cell, degs, len, cup, emph) => { for (const deg of degs) { const [x, y, ang] = cell.edge(deg); F.tcrPin(q, { x, y, ang, len, cup, emph }); } };
    receptors(D.lifted, tc, isD ? [-139, -52, -16, 163] : isC ? [-140, 172] : [-138, -84, 170], G.cup * 1.5, G.cup * 0.78, 'subject');
    for (const deg of isD ? [-26, 18, 74, 132, 176] : isC ? [14, 66, 118, 172] : [14, 62, 108, 150, 190]) { const [x, y, ang] = kc.edge(deg); F.mhcPin(pairG, { x, y, ang, len: G.pin[0], r: G.pin[1], role: 'pep' }); }
    under(cx, cy + cr + (isC ? 31 : 36), 'Cancer cell', isC ? 'GADGVGKSA' : 'displays GADGVGKSA', tone('cancer').text, ROLE.hot.text, 600);
    names.add(kc.grp, { kind: 'cancer-cell-s5', name: 'Cancer cell', fill: tone('cancer').text, gloss: 'Displays the mutant KRAS peptide GADGVGKSA on HLA-C*08:02 alongside self peptides.' });
    const dockG = g(grp), lby = ky - kr - (isC ? 35 : isD ? 47 : 54);
    dockG.append(D.lifted);
    F.text(dockG, isC ? 14 : kx, lby, 'Killer T cell', 'fk-name', { anchor: isC ? 'start' : 'middle', fill: hot.text });
    F.text(dockG, isC ? 14 : kx, lby + (isC ? 16 : 18), isC ? 'stops at target' : 'stops at mutant peptide', 'fk-gloss', { anchor: isC ? 'start' : 'middle', fill: INK.type2 });
    names.add(tc.grp, { kind: 'killer-tcell', name: 'Activated killer T cell (CD8)', fill: hot.text, gloss: 'Carries a T-cell receptor specific for GADGVGKSA on HLA-C*08:02. Hurdle 5 also requires this clone to be primed.' });

    // the T cell that goes by, and its way on
    const passG = g(grp), ghost = F.killerT(passG, { x: tx, y: ty, r: tr, state: 'activated', polarity: isD ? 8 : 70, emph: 'context', seed: 3 });
    receptors(passG, ghost, isD ? [-150, -36, 62, 146] : isC ? [-152, 168] : [-146, -26, 172], G.cup * 1.2, G.cup * 0.6, 'context');
    const [S0, mid, S1] = isD ? [[tx + tr * 1.2 + 10, ty - 6], [(tx + kx) / 2 + 6, ty - 40], [kx - kr - 18, ky - 22]] : [[tx + 6, ty + tr + 9], isC ? [kx + kr + 74, ky - 62] : [kx + kr + 104, ky - 60], [kx + kr * 0.86 + 7, ky - kr * 0.62 - 5]];
    const way = F.arrow(passG, [S0, mid, S1], { color: hot.line, w: 2, head: 8, solidHead: true });
    way.shaft.setAttribute('d', `M${fx(S0[0])},${fx(S0[1])}Q${fx(mid[0])},${fx(mid[1])} ${fx(S1[0])},${fx(S1[1])}`);
    way.shaft.setAttribute('stroke-dasharray', '5 5');
    F.text(passG, tx, isD ? lby : ty - tr - (isC ? 32 : 36), 'Passing T cell', 'fk-gloss', { anchor: 'middle', fill: hot.text, attrs: bold(hot.text, 600) });
    F.text(passG, tx, isD ? lby + 18 : ty - tr - (isC ? 16 : 19), 'ignores self', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
    names.add(ghost.grp, { kind: 'passing-tcell', name: 'Passing killer T cell', fill: hot.text, gloss: 'Contacts healthy self peptides without triggering activation, then moves on.' });

    // the lens
    const [lcx, lcy, lr] = G.lens, s = G.s, lp = F.loupe(grp, { cx: lcx, cy: lcy, r: lr, k: 1, layout: nm }), I0 = lp.inner, srcG = g(lp.grp);
    lp.grp.prepend(srcG);
    // its source is ringed on the contact; the two lines leave from the ring's side, where the cells part, over open ground
    F.sourceRing(srcG, { x: at[0] + G.ring, y: at[1], to: { cx: lcx, cy: lcy, r: lr }, ring: false });
    F.sourceRing(srcG, { x: at[0], y: at[1], r: G.ring });
    const B = F.contactGround(I0, { box: [-lr, -lr, lr, lr], s, top: 'cd8', bottom: 'cancer', y: isD ? 5 : 4, round: lr, wave: { amp: isC ? 1.5 : 3, length: lr * 2.4, phase: 0.6 } });
    // beside the pair a molecule that shows a peptide of the cell's own: no receptor takes it
    const own = B.foot('bottom', G.self), selfG = g(I0);
    onDisplay(g(selfG, { transform: `rotate(-5 ${fx(own.x)} ${fx(own.y)})` }), { ...own, s, emph: 'context' });
    // the receptor stands over residues 5 to 8, its two long loops down on either side of them
    const mhc = onDisplay(I0, { ...B.foot('bottom', 0), s, mutant: true }), tcr = F.tcr(I0, { ...B.foot('top', 0.6 * s), s, cd3: true, labels: false });
    const [chipX, cr2] = G.chip, chipY = B.yT - B.th / 2 - (isC ? 10 : 15), plusChip = F.chip(I0, { x: chipX, y: chipY, r: cr2, sign: 1, state: 'on' });
    tcr.grp.setAttribute('data-tt', 'tcr-loupe');
    // a card about something in the lens opens clear of the lens, its labels, the two cells and the note: over the lens;
    // under the key, right of the note; on a phone beside the key
    const keyY = isC ? 536 : 670, keyStep = 42;
    const clear = { rail: railBottom(L), keepOut: () => (isD ? [[0, lcy - lr - 3, L.w, L.h], [0, 0, 286, L.h]] : [[0, 0, L.w, isC ? lcy + lr : keyY + 22]]) };
    const beside = (...two) => (isD ? {} : { seat: isC ? { right: L.w - 6, top: lcy + lr + 14, two } : { right: L.w - 6 } });
    const say = (t, n = 62, nB = 64) => F.wrap(t, isC ? 22 : isD ? n : nB);
    names.add(tcr.grp, { ...clear, ...beside('T-cell receptor', '(TCR + CD3)'), kind: 'tcr-loupe', name: 'T-cell receptor (TCR + CD3)', fill: hot.text, gloss: say('Its binding loops contact the displayed peptide–HLA surface (peptide positions 5 to 8 and the groove’s two α-helix walls).') });
    names.add(selfG, { ...clear, ...beside('Self peptide', 'on MHC class I'), kind: 'self-loupe', name: 'Self peptide on MHC class I', fill: INK.type2, gloss: say('The cancer cell displays normal self peptides alongside the mutant one.', 48) });
    names.add(mhc.grp, { ...clear, ...beside('GADGVGKSA', 'on HLA-C*08:02'), kind: 'mhc-loupe', name: 'GADGVGKSA on HLA-C*08:02', fill: ROLE.hot.text, gloss: say(isD ? 'Aspartic acid (D) at position 3 anchors down into a pocket in the groove floor. Normal KRAS barely binds here, so the surface looks new to T cells.' : 'Aspartic acid (D) at position 3 anchors in a pocket. Normal KRAS barely binds here, so this looks new to T cells.', 78, 60) });
    if (isD) names.add(plusChip, { ...clear, kind: 'signal-chip', name: 'Activating signal (+)', fill: ROLE.go.text, gloss: say('TCR binding triggers an activating signal inside the T cell.') });

    if (!isD) {
      // numbered, each number tied to its part
      const tie = (part, n, fill, [bx, by]) => { const dx = bx - part[0], dy = by - part[1], l = Math.hypot(dx, dy); F.leader(lp.labels, [lp.map(bx - (dx / l) * 9, by - (dy / l) * 9), lp.map(...part)], { dot: false }); lp.badge(part, n, { fill, off: [dx, dy] }); };
      // (the plus's outside the lens; the other two clear of the ring that a card draws round the receptor)
      const [b1, b2, b3] = G.badges, d1 = Math.hypot(b1[0] - chipX, b1[1] - chipY);
      tie([chipX + ((b1[0] - chipX) / d1) * cr2, chipY + ((b1[1] - chipY) / d1) * cr2], 1, ROLE.go.lit, b1);
      tie([tcr.at.beta[0] + 1.1 * s, tcr.at.beta[1]], 2, hot.line, b2);
      tie([mhc.at.end[0] + 0.2 * s, mhc.at.end[1]], 3, ROLE.hot.lit, b3);
      const rows = [
        { n: 1, fill: ROLE.go.lit, name: 'Recognized', gloss: 'activating signal' },
        { n: 2, fill: hot.line, name: 'TCR', gloss: 'binds peptide–HLA' },
        { n: 3, fill: ROLE.hot.lit, name: 'GADGVGKSA', gloss: 'on HLA-C*08:02' },
      ];
      // (each row a label of its own. The second is short: on a phone the card stands beside it)
      rows.forEach((q, i) => F.key(g(grp, { class: 'fk-label' }), isC ? 18 : [24, 212, 424][i], keyY + (isC ? i * keyStep : 0), [q], { chars: 42 }));
      if (isC) F.text(grp, L.w / 2, 692, 'Matching T cell must also exist and be primed.', 'fk-note', { anchor: 'middle', fill: INK.type2 });
      else F.lines(grp, 24, 727, ['Hurdle 5 also requires a matching', 'T cell to exist and be primed.'], 'fk-note', { fill: INK.type2 });
    } else {
      // one measuring pass for the three blocks
      const x = lcx + lr + 17;
      F.labels([
        [lp.labels, { x, y: lcy - 112, name: 'Recognized', gloss: ['activating signal'], fill: ROLE.go.text, to: lp.map(chipX + cr2, chipY) }],
        [lp.labels, { x, y: lcy - 18, name: 'T-cell receptor', gloss: ['loops contact displayed', 'peptide–HLA surface'], fill: hot.text, to: lp.map(tcr.at.beta[0] + 14, tcr.at.beta[1]) }],
        [lp.labels, { x, y: lcy + 84, name: 'GADGVGKSA', gloss: ['on HLA-C*08:02; normal', 'KRAS barely binds it'], fill: ROLE.hot.text, to: lp.map(mhc.at.end[0] + 0.27 * s, mhc.at.end[1]) }],
      ]);
      F.text(grp, lcx, 620, 'Hurdle 5 also requires a matching T cell to exist and be primed.', 'fk-gloss', { anchor: 'middle', fill: INK.type2, attrs: { style: `fill:${INK.type2};font-style:italic` } });
    }
    return { grp, passG, dockG, lp };
  }

  /** Step 6: the 2016 patient (seven metastases shrank, one grew back without HLA-C*08:02) and 100 mutations counted. */
  function drawStep6(p, L) {
    const grp = g(p), nm = L.name, isD = nm === 'desktop', isC = nm === 'compact', plum = tone('cancer').text, lossFill = ROLE.brake.text;
    const G = {
      desktop: { lung: [140, 284, 216], r: 13, cell: [430, 276, 92], cr: 56, pin: [9, 4.2], cols: [738, 896, 1054], kept: 234, lost: 346, w: 140, h: 62, capX: 668, line: [28, 1124, 468] },
      tablet: { lung: [118, 250, 180], r: 11.5, cell: [410, 250, 84], cr: 50, pin: [8, 3.8], cols: null, keptX: [63, 156, 249], lostX: [351, 444, 537], kept: 456, lost: 456, w: 82, h: 44, capX: 24, line: [20, 580, 530] },
      compact: { lung: [74, 178, 132], r: 9, cell: [60, 356, 46], cr: 27, pin: [5.4, 2.7], cols: [162, 224, 286], kept: 306, lost: 384, w: 55, h: 32, capX: 135, line: [14, 314, 494] },
    }[nm];
    if (isD) F.caps(grp, 32, 144, 'What happened next · one patient, 2016', { fill: INK.type2 });
    else if (!isC) F.caps(grp, 24, 136, 'One patient, 2016', { fill: INK.type2 });
    if (!isC) ch7Link(grp, { x: isD ? 1124 : 576, y: isD ? 144 : 136, anchor: 'end' });

    // the lungs and their seven metastases
    const [lx, ly, lh] = G.lung, lung = lungs(grp, { cx: lx, cy: ly, h: lh }), regrowNodes = g(grp), spots = metastases(grp, lung.spots, G.r);
    regrowNodes.append(spots.back);
    if (isD) F.lines(grp, lx, 420, ['T cells infused: all 7 shrank', 'Months later: 1 grew back'], 'fk-gloss', { anchor: 'middle', fill: INK.type, lh: 18 });
    else if (!isC) F.lines(grp, lx, 366, ['T cells infused: all 7 shrank', 'Months later: 1 grew back'], 'fk-gloss', { anchor: 'middle', fill: INK.type, lh: 17 });
    else {
      F.caps(grp, 152, 126, 'One patient, 2016', { fill: INK.type2 });
      F.lines(grp, 152, 154, ['T cells infused:', 'all 7 shrank'], 'fk-gloss', { fill: INK.type, lh: 17 });
      F.lines(grp, 152, 202, ['Months later:', '1 grew back'], 'fk-gloss', { fill: lossFill, lh: 17, attrs: bold(lossFill, 600) });
    }
    names.add(lung.grp, { kind: 'lungs-2016', name: isD ? '2016 colorectal-cancer case (Tran et al.)' : '2016 case (Tran et al.)', fill: plum, gloss: per(L, 'Seven lung metastases shrank after infusing KRAS-G12D-specific T cells; one grew back months later.', 'All 7 lung metastases shrank; 1 regrew.', '7 lung metastases shrank; 1 regrew.') });

    // one cell of the metastasis that grew back: self peptides only
    const [cx, cy, R] = G.cell, [sx, sy] = lung.spots[5], lens = F.loupe(grp, { cx, cy, r: R, from: { x: sx, y: sy, r: G.r + 5 }, layout: nm });
    el('rect', { x: -R, y: -R, width: 2 * R, height: 2 * R, fill: mix(tone('cancer', 'faint').lit, INK.paper, 0.72), class: 'fk-ground' }, lens.inner);
    const kc = F.cancerCell(lens.inner, { x: 0, y: isC ? 2 : 4, r: G.cr, emph: 'subject', seed: 14 });
    for (const deg of isC ? [-118, -62, 2, 118, 178] : [-128, -88, -46, 2, 48, 122, 170]) { const [x, y, ang] = kc.edge(deg); F.mhcPin(lens.inner, { x, y, ang, len: G.pin[0], r: G.pin[1], role: 'pep' }); }
    if (isC) F.lines(grp, cx, cy + R + 21, ['Regrown cell', 'no target shown'], 'fk-gloss', { anchor: 'middle', fill: plum, lh: 15 });
    else {
      F.text(grp, cx, cy + R + 26, 'Regrown tumor cell', 'fk-name', { anchor: 'middle', fill: plum });
      F.text(grp, cx, cy + R + 45, 'mutant KRAS made, not displayed', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
    }
    names.add(kc.grp, { kind: 'regrown-cell', name: 'Regrown tumor cell', fill: plum, gloss: per(L, 'Still makes mutant KRAS, but displays only self peptides because it lost the chromosome copy carrying HLA-C*08:02.', 'Displays self peptides only; HLA-C*08:02 lost.') });

    // the two chromosome copies' grooves
    const keptG = g(grp), xs = G.cols || G.keptX, cap = (q, x, y, t, fill) => F.caps(q, x, y, t, { fill });
    cap(keptG, G.capX, G.kept - G.h / 2 - (isC ? 11 : 14), isD ? 'Kept chromosome copy · none binds' : 'Kept copy · none binds', INK.type2);
    GROOVES_A.slice(0, 3).forEach((pk, i) => tile(keptG, { x: xs[i], y: G.kept, w: G.w, h: G.h, pockets: pk }));
    names.add(keptG, { kind: 'kept-copy', name: per(L, 'Kept chromosome 6 copy (3 grooves)', 'Kept chromosome copy', 'Kept copy'), fill: INK.type2, gloss: per(L, 'These three class I alleles remain intact on the other chromosome copy, but none can bind GADGVGKSA.', 'Three intact alleles; none binds GADGVGKSA.', '3 intact grooves; none binds GADGVGKSA.') });
    const lostG = g(grp), ls = G.cols || G.lostX;
    cap(lostG, G.cols ? G.capX : 312, G.lost - G.h / 2 - (isC ? 11 : 14), isD ? 'Lost chromosome copy (3 gone)' : 'Lost copy (3 gone)', lossFill);
    GROOVES_A.slice(3, 6).forEach((pk, i) => {
      tile(lostG, { x: ls[i], y: G.lost, w: G.w, h: G.h, pockets: pk, lost: true, hit: i === 2 });
    });
    const [ex, anchor] = isD ? [ls[2], 'middle'] : [ls[2] + G.w / 2, 'end'];
    F.text(lostG, ex, G.lost + G.h / 2 + (isC ? 18 : 20), 'HLA-C*08:02 lost', 'fk-gloss', { anchor, fill: lossFill, attrs: bold(lossFill) });
    names.add(lostG, { kind: 'lost-copy', name: per(L, 'Lost chromosome 6 copy (3 grooves)', 'Lost chromosome copy'), fill: lossFill, gloss: per(L, 'Loss of this chromosome copy removed all three of its class I genes, including HLA-C*08:02.', 'Lost 3 class I alleles including HLA-C*08:02.') });
    if (isC) ch7Link(grp, { x: 314, y: 456, anchor: 'end' });

    // of 100 mutations, the two that are recognized
    const [x0, x1, ly1] = G.line, tallyG = g(grp);
    el('line', { x1: x0, y1: ly1, x2: x1, y2: ly1, stroke: INK.frame, 'stroke-width': 1 }, grp);
    if (isD) {
      F.text(tallyG, 32, 510, '100 protein-changing mutations in a tumor', 'fk-name', { fill: INK.type });
      F.text(tallyG, 1124, 510, 'about 2 are recognized by the patient’s own T cells', 'fk-name', { anchor: 'end', fill: ROLE.hot.text });
      const tal = F.tally(tallyG, { x: 32, y: 532, groups: [{ n: 98, role: 'none' }, { n: 2, role: 'hot' }], rows: 2, cell: 16, gap: 6, shape: 'dot', order: 'col' });
      tal.set(98, 'hot', { ring: true }); tal.set(99, 'hot', { ring: true });
      F.text(tallyG, 32, 610, 'Measured in 75 patients with digestive-tract cancers: 1.6% of protein-changing mutations were recognized — CD8 and CD4 combined; class I alone is lower (Parkhurst et al. 2019).', 'fk-gloss', { fill: INK.type2, attrs: { style: `fill:${INK.type2};font-size:13px;font-style:italic;font-weight:450` } });
    } else if (!isC) {
      F.text(tallyG, 24, 562, '100 protein-changing mutations in a tumor', 'fk-name', { fill: INK.type });
      F.text(tallyG, 24, 584, 'about 2 are recognized by the patient’s own T cells', 'fk-name', { fill: ROLE.hot.text });
      const tal = F.tally(tallyG, { x: 24, y: 602, groups: [{ n: 98, role: 'none' }, { n: 2, role: 'hot' }], rows: 4, cell: 15, gap: 6, shape: 'dot', order: 'col' });
      tal.set(98, 'hot', { ring: true }); tal.set(99, 'hot', { ring: true });
      F.lines(tallyG, 24, 718, ['Measured in 75 patients with digestive-tract cancers: 1.6% of protein-changing mutations', 'were recognized — CD8 and CD4 combined; class I alone is lower (Parkhurst et al. 2019).'], 'fk-gloss', { fill: INK.type2, lh: 18, attrs: { style: `fill:${INK.type2};font-size:13px;font-style:italic;font-weight:450` } });
    } else {
      F.text(tallyG, 16, 526, '100 protein-changing mutations', 'fk-name', { fill: INK.type });
      F.text(tallyG, 16, 546, 'about 2 recognized by T cells', 'fk-gloss', { fill: ROLE.hot.text, attrs: bold(ROLE.hot.text) });
      const tal = F.tally(tallyG, { x: 16, y: 564, groups: [{ n: 2, role: 'hot' }, { n: 98, role: 'none' }], cols: 20, cell: 11, gap: 4, shape: 'dot', order: 'row' });
      // (rings drawn close: the kit's would touch at this pitch)
      for (const i of [0, 1]) { const m = tal.mark(i); el('circle', { cx: m.cx, cy: m.cy, r: 6.4, fill: 'none', stroke: ROLE.hot.lit, 'stroke-width': 1.1 }, tallyG); }
      F.lines(tallyG, 16, 668, ['Measured in 75 patients: 1.6% recognized,', 'CD8 and CD4 combined; class I alone', 'is lower (Parkhurst et al. 2019).'], 'fk-note', { fill: INK.type2, lh: 17 });
    }
    names.add(tallyG, { kind: 'parkhurst-tally', name: isC ? 'Parkhurst et al. 2019' : 'Measured neoantigen rate (Parkhurst et al. 2019)', fill: ROLE.hot.text, gloss: per(L, 'Across 75 patients with digestive-tract cancers, T cells recognized 1.6% of protein-changing mutations (CD8 and CD4 combined).', '1.6% recognized across CD8 and CD4 in 75 digestive-tract cancer patients.', '1.6% recognized across CD8 and CD4 in 75 patients; class I alone is lower.') });
    return { grp, regrowNodes, lostG, tallyG };
  }

  // ------------------------------------------------------------------ Part B drawers
  /** A silent change: codon 13 GGC to GGT in the nucleus, glycine still in the protein. */
  function drawPartBSilent(p, L) {
    const grp = g(p), nm = L.name, isD = nm === 'desktop', isC = nm === 'compact';
    const G = {
      desktop: { yCap: 148, pitch: 39, h: 43, size: 20, th: 6.4, y: 240, env: 384, eq: 426, bead: 496, r: 25.5, out: 584, cue: 17, pores: [210, 900] },
      tablet: { yCap: 142, pitch: 28, h: 48, size: 17, th: 5.8, y: 280, env: 450, eq: 504, bead: 594, r: 28, out: 698, cue: 19, pores: [160, 440] },
      compact: { yCap: 118, pitch: 16.6, h: 35, size: 12.5, th: 4, y: 256, env: 392, eq: 452, bead: 550, r: 21, out: 662, cue: 17, pores: [114, 194] },
    }[nm];
    nucleusOverCytoplasm(grp, L, { y0: railBottom(L), y: G.env, pores: G.pores });
    F.caps(grp, pad(L), G.yCap, 'A silent typo · codon 13: GGC → GGT', { fill: INK.type });

    // codons 10-15 with codon 13 changed: GGA GCT GGT GGT GTA GGC
    const seq = 'GGAGCTGGTGGTGTAGGC', x0 = (L.w - 18 * G.pitch) / 2, dnaG = g(grp), toneAt = (i) => (i === 11 ? BASE.hot : i >= 9 && i < 12 ? BASE.read : BASE.by);
    const row = duplex(dnaG, { x0, yA: G.y, seq, pitch: G.pitch, h: G.h, size: G.size, th: G.th, toneAt, pairTone: (i) => (i === 11 ? BASE.partner : toneAt(i)), ends: isC ? ['on', 'on'] : [x0 + 30, x0 + 30] });
    const mx = row.xs[11], cy = G.y - 58, by = row.yB + 14;
    F.codonBrackets(dnaG, { x: x0, pitch: G.pitch, from: 0, to: 18, y: by, dir: -1, d: 5, color: mix(INK.type3, INK.plate, 0.35), w: 1.3 });
    F.codonBrackets(dnaG, { x: x0, pitch: G.pitch, from: 9, to: 12, y: by, dir: -1, d: 6, color: ROLE.hot.lit, w: 2.2 });
    oldBase(dnaG, { x: mx, y: cy, ch: 'C', w: G.cue * 1.2, h: G.cue * 1.5, size: Math.max(12, Math.round(G.cue * 0.74)) });
    F.arrow(dnaG, [[mx, cy + 9], [mx, G.y - 9]], { color: ROLE.hot.lit, w: 2.2, head: 7.5, solidHead: true });
    names.add(dnaG, { kind: 'silent-dna', name: 'Silent (synonymous) change (GGC → GGT)', fill: ROLE.hot.text, gloss: 'The third base of codon 13 changes from C to T, but both codons encode glycine (G).' });

    const cx = x0 + 10.5 * G.pitch, eqG = g(grp);
    equals(eqG, cx, G.eq, 11);
    F.text(eqG, cx + 22, G.eq + 5, 'same amino acid', 'fk-gloss', { fill: INK.type2, attrs: bold(INK.type2, 600) });
    const beadG = g(grp), ch = aaChain(beadG, { x: x0 + 1.5 * G.pitch, y: G.bead, pitch: 3 * G.pitch, letters: 'GAGGVG', r: G.r, sway: isC ? 3 : 6 }), [bx, byy] = ch.pts[3];
    el('circle', { cx: fx(bx), cy: fx(byy), r: fx(G.r + 6), fill: 'none', stroke: INK.type2, 'stroke-width': 1.6, 'stroke-dasharray': '4 3' }, beadG);
    names.add(beadG, { kind: 'silent-aa', name: 'Unchanged protein chain', fill: INK.type, gloss: 'Residue 13 is still glycine (G). Nothing changes in the protein, so it stops at hurdle 1.' });
    F.text(grp, L.w / 2, G.out, 'Still G (glycine) — protein untouched', 'fk-head', { anchor: 'middle', fill: ROLE.brake.text });
    F.text(grp, L.w / 2, G.out + 24, 'Stops at hurdle 1: no mutant protein exists', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
    return { grp, eqG, beadG };
  }

  /** A gene that is not used: shut in the nucleus with its changed base; past the block, the places of the message and the protein that are never made. */
  function drawPartBOff(p, L) {
    const grp = g(p), nm = L.name, isD = nm === 'desktop', isC = nm === 'compact';
    const G = {
      desktop: { yCap: 148, nuc: [44, 224, 436, 312], gene: { n: 11, pitch: 17, h: 25, th: 4.8, fork: 21, hot: 7, ribbon: 6.5 }, name: [262, 204], sub: [262, 566], way: [[496, 380], [630, 380]], say: [563, 350], sub2: [563, 420], ghost: [[716, 344, 136], [974, 344, 68]], head: [872, 466] },
      tablet: { yCap: 142, shape: 'ellipse', nuc: [92, 204, 416, 218], gene: { n: 11, pitch: 16.5, h: 23, th: 4.6, fork: 20, hot: 7, ribbon: 6.5 }, name: [300, 184], way: [[300, 438], [300, 524]], say: [326, 474], sub2: [326, 494], ghost: [[150, 606, 120], [404, 606, 56]], head: [300, 706] },
      compact: { yCap: 118, shape: 'ellipse', nuc: [16, 180, 296, 190], gene: { n: 8, pitch: 13.4, h: 20, th: 4.2, fork: 13, hot: 5, ribbon: 6.5 }, name: [164, 162], way: [[164, 384], [164, 466]], say: [188, 430], ghost: [[42, 556, 100], [230, 556, 46]], head: [164, 654] },
    }[nm];
    cytoplasm(grp, L, railBottom(L));
    F.caps(grp, pad(L), G.yCap, 'A gene this cell never uses', { fill: INK.type });
    const dnaG = g(grp), [x, y, w, h] = G.nuc, nw = F.nucleusWindow(dnaG, { x, y, w, h, shape: G.shape, gene: { w: G.gene.n * G.gene.pitch + 2 * G.gene.fork }, seed: 4, pores: 3 });
    const gene = openGene(nw.inner, nw, G.gene);
    F.leader(dnaG, [[nw.at.gene[0], G.name[1] + 8], [nw.at.gene[0], gene.top]], { dot: false });
    F.text(dnaG, ...G.name, isD ? 'Unexpressed gene (with typo)' : isC ? 'Unexpressed gene (carries typo)' : 'Unexpressed gene (carries typo in DNA)', 'fk-name', { anchor: 'middle', fill: INK.type2 });
    if (isD) F.text(dnaG, ...G.sub, 'DNA carries the mutation', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });

    const blkG = g(grp), [[ax, ay], [bx, by]] = G.way, side = isD ? 'middle' : 'start';
    el('path', { d: `M${ax},${ay}L${bx - (isD ? 24 : 0)},${by - (isD ? 0 : 24)}`, stroke: INK.lead, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, blkG);
    F.blockMark(blkG, { x: bx, y: by, ang: isD ? 0 : 90, stem: 26, bar: 34 });
    F.text(blkG, ...G.say, 'Not expressed', 'fk-name', { anchor: side, fill: ROLE.brake.text });
    if (G.sub2) F.text(blkG, ...G.sub2, 'not copied into mRNA here', 'fk-gloss', { anchor: side, fill: INK.type2 });

    // the empty places
    const laneG = g(grp), [[gx, gy, len], [px, py, r]] = G.ghost, dash = { fill: 'none', stroke: INK.lead, 'stroke-width': 1.7, 'stroke-dasharray': '5 4.5', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
    const wave = Array.from({ length: 41 }, (_, i) => [gx + (i / 40) * len, gy + Math.sin(i * 0.46) * (isC ? 12 : 16) * (0.8 + 0.2 * Math.cos(i * 0.21))]);
    el('path', { ...dash, d: I.toD(I.spline(wave, false, 0.5), 1) }, laneG);
    el('path', { ...dash, 'stroke-width': 1.4, 'stroke-dasharray': '2 5', d: `M${fx(gx + len + 14)},${gy}H${fx(px - r - 14)}` }, laneG);
    el('path', { ...dash, d: I.toD(I.polar(px, py, (a) => r * (1 + 0.07 * Math.sin(3 * a + 1) + 0.05 * Math.cos(5 * a)) * (1 - 0.1 * Math.abs(Math.sin(a))), 18, 0.5), 1), fill: INK.paper, 'fill-opacity': 0.35 }, laneG);
    F.text(laneG, ...G.head, isC ? 'No mRNA · no protein' : 'No mRNA · no mutant protein', 'fk-head', { anchor: 'middle', fill: INK.type2 });
    if (isC) F.lines(laneG, 164, G.head[1] + 27, ['Nothing is made to degrade', 'or display on MHC class I'], 'fk-gloss', { anchor: 'middle', fill: INK.type2, lh: 18 });
    else F.text(laneG, G.head[0], G.head[1] + 27, 'Nothing enters the proteasome or reaches MHC class I', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
    names.add(dnaG, { kind: 'silent-gene', name: 'Unexpressed gene', fill: INK.type2, gloss: 'Each cell type expresses only a subset of its genes. A mutation in an unexpressed gene is never transcribed (copied into mRNA).' });
    names.add(laneG, { kind: 'empty-lane', name: 'No mutant protein made', fill: ROLE.brake.text, gloss: 'Because no mRNA or protein is made, the mutation stops at hurdle 2.' });
    return { grp, blkG, laneG };
  }

  /** Hidden in the groove: from above the two are the same; cut lengthwise, the changed residue lies in the floor's pocket. */
  function drawPartBHidden(p, L) {
    const grp = g(p), nm = L.name, isD = nm === 'desktop', isC = nm === 'compact';
    const G = {
      desktop: { yCap: 148, xs: [316, 842], top: [252, 30], cut: [[316, 470], [842, 470]], u: 39 },
      tablet: { yCap: 138, xs: [158, 442], top: [246, 22.4], cut: [[318, 440], [318, 620]], u: 40 },
      compact: { yCap: 114, xs: [84, 244], top: [186, 12.7], cut: [[164, 366], [164, 534]], u: 27 },
    }[nm], [yT, uT] = G.top, [xl, xr] = G.xs, mx = (xl + xr) / 2;
    F.caps(grp, pad(L), G.yCap, 'Hidden in the groove', { fill: INK.type });
    const topG = g(grp);
    for (const x of G.xs) {
      groove(topG, { x, y: yT, u: uT, pockets: ['round', 'round'] });
      F.peptideTop(topG, { u: uT, anchors: ['circle', 'circle'], face: 'MMM', role: 'pep', seated: true }).grp.setAttribute('transform', `translate(${x} ${yT})`);
    }
    equals(topG, mx, yT, isC ? 7 : 12, isC ? 4 : 5);
    names.add(topG, { kind: 'hidden-top', name: isD ? 'Top view (what the T cell sees)' : 'Top view (identical)', fill: INK.type, gloss: per(L, 'Because the changed residue points down into the floor pocket, the exposed peptide surface matches the normal self peptide.', 'Upward-facing surface matches normal self.', 'T-cell-facing surface looks identical to normal self.') });
    const cutL = grooveCutaway(grp, { x: G.cut[0][0], y: G.cut[0][1], u: G.u }), cutR = grooveCutaway(grp, { x: G.cut[1][0], y: G.cut[1][1], u: G.u, mutant: true });
    const buried = per(L, 'The changed residue sits inside the floor pocket out of the T-cell receptor’s reach. (By contrast, a mutation that creates a new anchor can expose a previously undisplayed peptide.)', 'The changed residue sits inside the floor pocket.', 'Points down into the groove pocket.');
    names.add(cutR.grp, { kind: 'hidden-cut', name: isC ? 'Buried anchor' : 'Buried anchor mutation', fill: ROLE.hot.text, gloss: buried });
    const p9 = [cutR.at.p9[0], cutR.at.p9[1] + 0.34 * G.u];

    if (isD) {
      F.text(grp, 1124, 148, 'Not a rule: a new anchor can sometimes create a target.', 'fk-gloss', { anchor: 'end', fill: INK.type2, attrs: { style: `fill:${INK.type2};font-size:13px;font-style:italic;font-weight:450` } });
      F.text(grp, xl, 188, 'Normal self peptide', 'fk-name', { anchor: 'middle', fill: INK.type2 });
      F.text(grp, xr, 188, 'Mutant peptide (buried change)', 'fk-name', { anchor: 'middle', fill: INK.type });
      for (const [y, a, b] of [[yT, 'View from', 'above'], [cutL.at.surfL[1] - 6, 'Cutaway', 'from side']]) { F.caps(grp, 32, y - 4, a, { fill: INK.type2 }); F.caps(grp, 32, y + 13, b, { fill: INK.type2 }); }
      F.lines(topG, mx, yT + 30, ['From above:', 'identical'], 'fk-gloss', { anchor: 'middle', fill: INK.type2, lh: 16 });
      for (const c of [cutL, cutR]) F.arrow(grp, [[c.at.crest[0], yT + 1.6 * uT], [c.at.crest[0], c.at.crest[1] - 9]], { color: INK.lead, w: 1.3, head: 6 });
      F.label(grp, { x: mx, y: cutL.at.surfL[1] - 8, name: 'Surface T cell touches', gloss: ['unchanged — looks like self'], anchor: 'middle', fill: INK.type2, to: [cutL.at.surfR, cutR.at.surfL] });
      F.label(grp, { x: xr + 40, y: cutR.at.bottom + 38, name: 'Changed amino acid', gloss: ['points down into the pocket, hidden from T cells'], anchor: 'middle', fill: ROLE.hot.text, to: p9 });
      return { grp, cutR };
    }
    if (!isC) {
      F.text(grp, xl, 194, 'Normal self', 'fk-name', { anchor: 'middle', fill: INK.type2 });
      F.text(grp, xr, 194, 'Mutant (buried)', 'fk-name', { anchor: 'middle', fill: INK.type });
      F.text(topG, mx, yT + 52, 'Identical from above', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
      F.caps(grp, 24, 166, 'View from above', { fill: INK.type2 });
      F.caps(grp, 24, 340, 'Cutaway from side', { fill: INK.type2 });
      F.text(grp, 78, cutL.at.bottom - 30, 'Normal', 'fk-gloss', { anchor: 'end', fill: INK.type2 });
      F.text(grp, 78, cutR.at.bottom - 30, 'Mutant', 'fk-gloss', { anchor: 'end', fill: INK.type, attrs: bold(INK.type, 600) });
      F.label(grp, { x: 429, y: cutL.at.crest[1] - 2, name: 'Surface T cell touches', fill: INK.type2, to: cutL.at.surfR });
      F.label(grp, { x: 429, y: cutR.at.crest[1] - 8, name: 'Unchanged', gloss: ['looks like self'], fill: INK.type2, to: cutR.at.surfR });
      F.label(grp, { x: 350, y: cutR.at.bottom + 36, name: 'Changed amino acid buried in pocket', anchor: 'middle', fill: ROLE.hot.text, to: p9 });
      F.text(grp, 300, 752, 'Not a rule: a new anchor can sometimes create a target.', 'fk-note', { anchor: 'middle', fill: INK.type2 });
      return { grp, cutR };
    }
    F.text(grp, 164, 137, 'View from above: identical (=)', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
    [['Normal', xl], ['Mutant', xr]].forEach(([t, x]) => F.text(topG, x, yT + 38, t, 'fk-gloss', { anchor: 'middle', fill: INK.type2 }));
    F.caps(grp, 16, 262, 'Cutaway from side', { fill: INK.type2 });
    F.text(grp, 16, 284, 'Normal self peptide', 'fk-gloss', { fill: INK.type2 });
    F.text(grp, 16, 456, 'Mutant peptide (same top surface)', 'fk-gloss', { fill: INK.type, attrs: bold(INK.type, 600) });
    // the surface a T cell touches: named over the first arc, and its words over the second tied to it
    F.text(grp, 314, 298, 'Surface T cell touches', 'fk-gloss', { anchor: 'end', fill: INK.type2 });
    for (const [c, y] of [[cutL, 304], [cutR, 462]]) F.leader(grp, [[c.at.surfR[0] + 12, y], c.at.surfR]);
    F.label(grp, { x: 164, y: cutR.at.bottom + 38, name: 'Changed residue buried in pocket', gloss: ['hidden from T cells'], anchor: 'middle', fill: ROLE.hot.text, to: p9 });
    F.lines(grp, 164, 700, ['Not a rule: a new anchor can', 'sometimes create a target.'], 'fk-note', { anchor: 'middle', fill: INK.type2, lh: 16 });
    return { grp, cutR };
  }

  /** A frameshift: one pair lost, every codon after it read in a shifted frame, sixteen new residues to an early stop, and grooves for the peptides cut from them. */
  function drawPartBFrameshift(p, L) {
    const grp = g(p), nm = L.name, isD = nm === 'desktop', isC = nm === 'compact';
    const G = {
      desktop: { yCap: 148, seq: 'ATGGCTCGTACAGTAGCCCTGAAGAGT', pitch: 34, h: 28, size: 15.5, th: 4.8, y: 198, env: 306, pores: [210, 900], rows: [[0, 18, 360]], x0: 144, bp: 46, r: 16.5, sway: 4, arrow: [[576, 424], [576, 466]], tiles: [326, 576, 826], ty: 526, w: 176, th2: 78, r2: 9.5, lab: 586, out: 632 },
      tablet: { yCap: 140, seq: 'ATGGCTCGTACAGTAGCCCTG', pitch: 24, h: 26, size: 13.5, th: 4.4, y: 194, env: 298, pores: [150, 440], rows: [[0, 10, 360], [10, 18, 416]], x0: 72, bp: 48, r: 16.5, sway: 3.5, arrow: [[300, 466], [300, 524]], tiles: [114, 300, 486], ty: 586, w: 162, th2: 74, r2: 9, lab: 646, out: 708 },
      compact: { yCap: 116, seq: 'ATGGCTCGTACAGTA', pitch: 17.6, h: 24, size: 12.5, th: 3.8, y: 182, env: 282, pores: [114, 194], rows: [[0, 9, 336], [9, 18, 386]], x0: 33, bp: 30.4, r: 12.6, sway: 2.5, arrow: [[164, 472], [164, 508]], tiles: [58, 164, 270], ty: 560, w: 94, th2: 52, r2: 8.5, lab: 608, out: 656 },
    }[nm];
    nucleusOverCytoplasm(grp, L, { y0: railBottom(L), y: G.env, pores: G.pores });
    F.caps(grp, pad(L), G.yCap, isD ? 'A frameshift · every amino acid after it is new' : 'A frameshift', { fill: INK.type });
    F.text(grp, L.w - (isD ? 28 : isC ? 16 : 24), G.yCap, 'Example, not guaranteed', 'fk-gloss', { anchor: 'end', fill: INK.type2, attrs: { style: `fill:${INK.type2};font-style:italic` } });

    // the reading frame: M A as before, then the letters that follow the lost pair read in new threes
    const dnaG = g(grp), lost = 6, seq = [...G.seq.slice(0, lost), null, ...G.seq.slice(lost)], x0 = (L.w - seq.length * G.pitch) / 2;
    const row = duplex(dnaG, { x0, yA: G.y, seq, pitch: G.pitch, h: G.h, size: G.size, th: G.th, toneAt: (i) => (i > lost ? BASE.shifted : BASE.by), ends: isD ? [x0 + 20, x0 + 20] : ['on', 'on'] });
    const lx = row.xs[lost], by = row.yB + 13;
    F.verdictMark(dnaG, { x: lx, y: (row.yA + row.yB) / 2, kind: 'no', s: isC ? 12 : 15, color: ROLE.brake.lit, w: 2.8 });
    F.text(dnaG, lx, G.y - 13, '1 base deleted', 'fk-gloss', { anchor: 'middle', fill: ROLE.brake.text, attrs: bold(ROLE.brake.text, 600) });
    F.codonBrackets(dnaG, { x: x0, pitch: G.pitch, from: 0, to: lost, y: by, dir: -1, d: 5, color: mix(INK.type3, INK.plate, 0.35), w: 1.4 });
    F.codonBrackets(dnaG, { x: x0, pitch: G.pitch, from: lost + 1, to: seq.length, y: by, dir: -1, d: 6, color: ROLE.hot.lit, w: 2.1 });
    if (!isD) F.text(dnaG, row.x1 + 3, G.y + G.h * 0.62, '…', 'fk-gloss', { anchor: 'start', fill: ROLE.hot.text });
    names.add(dnaG, { kind: 'fs-dna', name: 'Shifted reading frame', fill: ROLE.hot.text, gloss: 'Losing one base shifts how every downstream three-base codon is read, changing every amino acid until a premature stop codon.' });

    // the protein: two residues as before, sixteen new, an early stop
    const chainG = g(grp), fs = 'MARTVALKSPGMYQNWDF';
    let end = null;
    G.rows.forEach(([a, b, y]) => { end = aaChain(chainG, { x: G.x0, y, pitch: G.bp, letters: fs.slice(a, b), r: G.r, sway: G.sway, hot: Math.max(0, 2 - a) }).pts; });
    const last = end[end.length - 1], rowY = G.rows[G.rows.length - 1][2];
    const stopG = g(grp); chainG.prepend(stopG);
    if (isD) {
      stopEnd(stopG, last, { len: 36, bar: 30 });
      F.text(chainG, 1062, rowY + 38, 'early stop', 'fk-gloss', { anchor: 'end', fill: INK.type2, attrs: bold(INK.type2, 600) });
      F.text(chainG, 1062, rowY + 56, '(faulty mRNA often degraded)', 'fk-note', { anchor: 'end', fill: INK.type2 });
      el('path', { d: bracketD(end[2][0] - 16, last[0] + 16, rowY + 27, -1, 6), fill: 'none', stroke: ROLE.hot.lit, 'stroke-width': 1.7 }, chainG);
      F.text(chainG, (end[2][0] + end[15][0]) / 2, rowY + 52, '16 new amino acids → many new peptides', 'fk-name', { anchor: 'middle', fill: ROLE.hot.text });
    } else if (!isC) {
      stopEnd(stopG, last, { len: 34, bar: 30 });
      F.text(chainG, 300, rowY + 40, '16 new amino acids before early stop (faulty mRNA often degraded)', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
    } else {
      stopEnd(stopG, last, { len: 22, bar: 25, below: true });
      F.lines(chainG, 16, rowY + 36, ['16 new residues before early stop', '(faulty mRNA often degraded)'], 'fk-gloss', { fill: INK.type2, lh: 17 });
    }
    names.add(chainG, { kind: 'fs-protein', name: 'Frameshifted protein and early stop', fill: ROLE.hot.text, gloss: 'A long stretch of new sequence yields multiple distinct peptides before a premature stop codon, which often triggers the cell to degrade the faulty mRNA (nonsense-mediated decay).' });

    // three of the peptides, each in one of Patient A's grooves
    const grG = g(grp), shapes = { round: 'circle', square: 'square', triangle: 'triangle' };
    F.arrow(grG, G.arrow, { color: ROLE.go.lit, w: 2.6, head: 8.5, solidHead: true });
    [['round', 'square'], ['triangle', 'round'], ['square', 'triangle']].forEach((pk, i) => {
      const x = G.tiles[i];
      tile(grG, { x, y: G.ty, w: G.w, h: G.th2, pockets: pk, hit: true, seated: { anchors: pk.map((q) => shapes[q]), role: 'hot' } });
      F.verdictDisc(grG, { x: x - (isC ? 34 : 40), y: G.lab - 5, r: G.r2, kind: 'yes' });
      F.text(grG, x - (isC ? 21 : 25), G.lab, `Peptide ${i + 1}`, 'fk-gloss', { anchor: 'start', fill: INK.type, attrs: bold(INK.type) });
    });
    const say = isD ? ['Multiple new peptides bind grooves — higher chance one is recognized'] : isC ? ['Multiple new peptides can bind', 'grooves — higher chance one', 'is recognized'] : ['Multiple new peptides can bind grooves', '— better chance one is recognized'];
    F.lines(grG, L.w / 2, G.out, say, 'fk-name', { anchor: 'middle', fill: ROLE.go.text, lh: isC ? 20 : 21 });
    names.add(grG, { kind: 'fs-grooves', name: 'Anchor-matched grooves', fill: ROLE.go.text, gloss: 'Having many new peptides raises the odds that at least one matches one of the patient’s HLA grooves.' });
    return { grp, dnaG, chainG, grG };
  }

  // ------------------------------------------------------------------ full scene draw (called on mount & layout change)
  function draw(root, L) {
    const sc = { L, partALayer: g(root), rails: [], wbs: [], steps: [], ovs: {}, ovSlots: {} };

    // Build Part A: 6 synchronized rail+workbench step layers (stepper fades cleanly between them)
    STEP_RAILS.forEach((rc, i) => {
      const rg = g(sc.partALayer);
      hurdleRail(rg, { layout: L.name, ...rc });
      sc.rails.push(rg);
    });

    const wbWrap = g(sc.partALayer);
    const s1 = drawStep1(wbWrap, L);
    const s2 = drawStep2(wbWrap, L);
    const s3 = drawStep3(wbWrap, L);
    const s4 = drawGrooveExport(wbWrap, L, 'A');
    const s5 = drawStep5(wbWrap, L);
    const s6 = drawStep6(wbWrap, L);
    sc.steps = [s1, s2, s3, s4, s5, s6];
    sc.wbs = sc.steps.map((s) => s.grp);

    // Overlays (Patient B + 5 Part B typos), completely isolated from stepper timeline. Each one is
    // drawn into its slot the first time it is shown (overlay()), so the mount draws only Part A.
    const ovRoot = g(root);
    for (const key of Object.keys(OV_DRAW)) sc.ovSlots[key] = g(ovRoot);

    S = sc;
  }

  const OV_DRAW = {
    patientB: (p, L) => drawGrooveExport(p, L, 'B'),
    silent: (p, L) => drawPartBSilent(p, L),
    off: (p, L) => drawPartBOff(p, L),
    nohold: (p, L) => drawGrooveExport(p, L, 'nohold'),
    hidden: (p, L) => drawPartBHidden(p, L),
    frameshift: (p, L) => drawPartBFrameshift(p, L),
  };

  /** The overlay `key` of the current scene, drawn (hidden) on first use. */
  function overlay(key) {
    if (!S.ovs[key]) {
      const og = S.ovSlots[key];
      hurdleRail(og, { layout: S.L.name, ...OV_RAILS[key] });
      const parts = OV_DRAW[key](og, S.L);
      setAutoAlpha(og, 0);
      S.ovs[key] = { grp: og, parts };
    }
    return S.ovs[key];
  }

  // ------------------------------------------------------------------ stepper reset & transitions
  function reset() {
    if (!S) return;
    setAutoAlpha(S.partALayer, 1);
    S.rails.forEach((r, i) => setAutoAlpha(r, i === 0 ? 1 : 0));
    S.wbs.forEach((w, i) => setAutoAlpha(w, i === 0 ? 1 : 0));
    // Step 1 pre-change state: wild-type G visible, mutant A hidden
    setAutoAlpha(S.steps[0].gOld, 1);
    setAutoAlpha(S.steps[0].aNew, 0);
    setAutoAlpha(S.steps[0].changeCue, 0);
    setAutoAlpha(S.steps[0].outcomeG, 0);
    // Step 2 pre-change state: G bead visible, D bead hidden, fold hidden
    setAutoAlpha(S.steps[1].beadG, 1);
    setAutoAlpha(S.steps[1].beadD, 0);
    setAutoAlpha(S.steps[1].foldG, 0);
    // Step 3 sub-elements
    setAutoAlpha(S.steps[2].debrisG, 0);
    setAutoAlpha(S.steps[2].survG, 0);
    // Step 4 sub-elements
    setAutoAlpha(S.steps[3].outcomeG, 0);
    setAutoAlpha(S.steps[3].arrowG, 0);
    // Step 5 sub-elements
    setAutoAlpha(S.steps[4].dockG, 0);
    setAutoAlpha(S.steps[4].lp.grp, 0);
    // Step 6 sub-elements
    setAutoAlpha(S.steps[5].regrowNodes, 0);
    setAutoAlpha(S.steps[5].lostG, 0);
    setAutoAlpha(S.steps[5].tallyG, 0);
    // Keep overlays hidden on stepper reset
    Object.values(S.ovs).forEach((o) => setAutoAlpha(o.grp, 0));
  }

  function switchLayer(tl, fromIdx, toIdx) {
    fade(tl, S.rails[fromIdx], 0, 0, DUR.quick);
    fade(tl, S.rails[toIdx], 1, 0.08, DUR.quick);
    fade(tl, S.wbs[fromIdx], 0, 0, DUR.quick);
    fade(tl, S.wbs[toIdx], 1, 0.12, DUR.fade);
  }

  const steps = [
    { // Step 1: codon 12 GGT -> GAT
      enter(tl) {
        const s = S.steps[0];
        fade(tl, s.changeCue, 1, 0.3, DUR.fade);
        fade(tl, s.gOld, 0, 0.55, DUR.fade);
        fade(tl, s.aNew, 1, 0.55, DUR.fade);
        fade(tl, s.outcomeG, 1, 0.85, DUR.fade);
      },
    },
    { // Step 2: G -> D, folds into active KRAS
      enter(tl) {
        switchLayer(tl, 0, 1);
        const s = S.steps[1];
        fade(tl, s.beadG, 0, 0.45, DUR.fade);
        fade(tl, s.beadD, 1, 0.45, DUR.fade);
        fade(tl, s.foldG, 1, 0.85, DUR.fade);
      },
    },
    { // Step 3: proteasome cuts KRAS -> debris fades, 9-mer survives
      enter(tl) {
        switchLayer(tl, 1, 2);
        const s = S.steps[2];
        fade(tl, s.debrisG, 1, 0.45, DUR.fade);
        fade(tl, s.survG, 1, 0.85, DUR.fade);
      },
    },
    { // Step 4: Patient A HLA-C*08:02 binds GADGVGKSA & exports to surface
      enter(tl) {
        switchLayer(tl, 2, 3);
        const s = S.steps[3];
        fade(tl, s.outcomeG, 1, 0.45, DUR.fade);
        fade(tl, s.arrowG, 1, 0.8, DUR.fade);
      },
    },
    { // Step 5: T cell ignores healthy cell, docks on cancer cell, loupe opens
      enter(tl) {
        switchLayer(tl, 3, 4);
        const s = S.steps[4];
        fade(tl, s.dockG, 1, 0.5, DUR.fade);
        fade(tl, s.lp.grp, 1, 0.9, DUR.fade);
      },
    },
    { // Step 6: 2016 relapse + lost chromosome copy + Parkhurst 100-dot tally
      enter(tl) {
        switchLayer(tl, 4, 5);
        const s = S.steps[5];
        fade(tl, s.regrowNodes, 1, 0.45, DUR.fade);
        fade(tl, s.lostG, 1, 0.75, DUR.fade);
        fade(tl, s.tallyG, 1, 1.05, DUR.fade);
      },
    },
  ];

  // ------------------------------------------------------------------ overlay controller (Patient B & Part B)
  const overlayTracker = {
    pause() { if (overlayTl && overlayTl.progress() < 1) overlayTl.progress(1); },
    resume() {},
    stop() { if (overlayTl) { overlayTl.kill(); overlayTl = null; } },
  };
  ctx.track(overlayTracker);

  function showOverlay(key, { instant = false } = {}) {
    if (!S || !OV_DRAW[key]) return;
    const ov = overlay(key);
    names.hide();
    if (overlayTl) { overlayTl.kill(); overlayTl = null; }
    const prev = activeOverlay;
    activeOverlay = key;
    updatePartBScore();

    const tl = ctx.gsap.timeline({ paused: true, onComplete: () => names.sync() });
    if (prev && prev !== key && S.ovs[prev]) {
      fade(tl, S.ovs[prev].grp, 0, 0, DUR.quick);
    } else {
      fade(tl, S.partALayer, 0, 0, DUR.quick);
    }
    fade(tl, ov.grp, 1, 0.08, DUR.fade);
    overlayTl = tl;

    if (instant || ctx.reducedMotion || !ctx.visible) {
      tl.progress(1);
      names.sync();
    } else {
      tl.play();
    }
  }

  function clearOverlay({ instant = false } = {}) {
    if (!S) return;
    if (overlayTl) { overlayTl.kill(); overlayTl = null; }
    const prev = activeOverlay;
    activeOverlay = null;
    updatePartBScore();
    if (!prev || !S.ovs[prev]) { names.sync(); return; }

    names.hide();
    const tl = ctx.gsap.timeline({ paused: true, onComplete: () => names.sync() });
    fade(tl, S.ovs[prev].grp, 0, 0, DUR.quick);
    fade(tl, S.partALayer, 1, 0.08, DUR.fade);
    overlayTl = tl;

    if (instant || ctx.reducedMotion || !ctx.visible) {
      tl.progress(1);
      names.sync();
    } else {
      tl.play();
    }
  }

  // ------------------------------------------------------------------ mount Focus stage
  await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: {
      interactive: true,
      label: `${ctx.number ? `Figure ${ctx.number}: ` : ''}KRAS G12D passing five hurdles from DNA mutation to T-cell recognition`,
    },
    draw,
    onLayout() {
      names.hide();
      const savedOv = activeOverlay;
      stepper?.rebuild();
      if (savedOv) showOverlay(savedOv, { instant: true });
      else names.sync();
    },
  });

  // ------------------------------------------------------------------ controls (exact live parity)
  const ctl = ctx.h('div', { class: 'tt-ctl' });
  const patient = ctx.ui.segmented({
    label: 'Patient', value: 'A', parent: ctl,
    options: [{ value: 'A', label: 'Patient A' }, { value: 'B', label: 'Patient B' }],
    onChange(v) {
      card.hide();
      chips.set(null);
      if (v === 'B') {
        showOverlay('patientB');
        ctx.announce('Patient B: none of their peptide-binding grooves binds this peptide. Not displayed.');
      } else {
        clearOverlay();
        ctx.announce('Patient A: HLA-C*08:02 binds the peptide and carries it to the surface.');
      }
    },
  });
  const skip = ctx.ui.button({
    label: 'Skip to the other typos',
    icon: 'arrowRight',
    variant: 'ghost',
    parent: ctl,
    onClick() {
      revealB();
      partB.querySelector('button.chip')?.focus();
    },
  });

  const partB = ctx.h('div', { class: 'tt-partb', hidden: true });
  partB.append(
    ctx.h('p', { class: 'tt-partb__head' }, 'The other typos'),
    ctx.h('p', { class: 'tt-partb__hint' }, 'Send one through the five hurdles and see where it stops.'),
  );
  const chips = ctx.ui.chips({
    label: 'Choose a typo', hideLabel: true, variant: 'card', parent: partB,
    options: CARDS.map((c) => ({ value: c.value, label: c.label })),
    onChange(v) {
      patient.set('A');
      if (!v) {
        card.hide();
        clearOverlay();
        return;
      }
      const c = CARDS.find((x) => x.value === v);
      const verdict = c.fail == null
        ? { kind: 'yes', label: 'Passes all five hurdles' }
        : { kind: 'no', label: `Stops at hurdle ${c.fail + 1}` };
      card.show({
        kicker: c.label,
        title: c.fail == null ? 'Recognized' : GATE_FULL[c.fail],
        badge: verdict,
        body: `<p>${c.text}</p>`,
      });
      showOverlay(v);
      ctx.announce(`${c.label}: ${verdict.label}.`);
    },
  });
  // Shown only when Step 6's on-stage 100-dot tally isn't visible (e.g. Skip from Step 1 or a Part B overlay)
  const scoreNote = ctx.h('p', { class: 'tt-partb__score', hidden: true });
  scoreNote.innerHTML = '<strong>Overall:</strong> of 100 protein-changing mutations in a tumor, about 2 (1.6%) are recognized by the patient’s own T cells — measured in 75 patients with digestive-tract cancers, CD8 and CD4 combined; class I alone is lower (Parkhurst et al. 2019).';
  partB.append(scoreNote);

  function updatePartBScore() {
    if (!revealed) { scoreNote.hidden = true; return; }
    const stageHasTally = currentStep === 5 && !activeOverlay;
    scoreNote.hidden = stageHasTally;
  }

  const card = ctx.ui.infoCard({ placement: 'below', empty: null, closable: false });

  function revealB() {
    if (revealed) return;
    revealed = true;
    partB.hidden = false;
    skip.el.hidden = true;
    updatePartBScore();
  }

  stepper = ctx.ui.stepper({
    reset,
    steps,
    dwell: (i) => [8, 8, 9, 9, 9, 9][i],
    onChange(i) {
      currentStep = i;
      if (overlayTl) { overlayTl.kill(); overlayTl = null; }
      activeOverlay = null;
      if (S) {
        Object.values(S.ovs).forEach((o) => setAutoAlpha(o.grp, 0));
        setAutoAlpha(S.partALayer, 1);
      }
      patient.set('A');
      chips.set(null);
      card.hide();
      patient.el.hidden = i !== 3;
      updatePartBScore();
      names.hide();
      names.syncAfter(stepper);
    },
    onComplete() { revealB(); },
  });

  ctx.controls.append(ctl);
  ctx.controls.append(partB);
  patient.el.hidden = true;

  return {
    destroy() {
      overlayTracker.stop();
      names.hide();
    },
  };
}
