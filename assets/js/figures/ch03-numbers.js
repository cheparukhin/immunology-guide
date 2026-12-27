// ch03-numbers — "How big is the library?" (Figure 3.2)
//
// One vertical logarithmic ladder (10⁰ … 10¹⁶), revealed rung by rung with the stepper: ≈70 heavy-chain
// segments → <20,000 genes → ≈1.8 million segment combinations → ≈10¹⁵ possible T-cell receptors →
// ≈4 × 10¹¹ T cells in a body → ≥10⁸ receptors actually present (a sequencing-based minimum; one model
// ≈10¹⁰). Step 4 climbs from the combinations to the possible receptors, step 5 measures the 2,000-fold
// span between T cells and possible receptors, step 6 lays the gap between possible and present as a band.
// The scale is drawn as the ladder it is called: a hairline rung at each power, a heavy bar at each value. A value's
// words hang from its line, so no line and no edge of the band runs through them.
// Every revealed rung is a row (chart.js `rows`): a hover previews it, a click, a tap or Enter pins it.
//
// Drawn in the Focus chart style (FIGURE-AUDIT §4, Charts; docs/shared/chart.md §0a; the references are
// ch07-evidence and ch08-tail): the finding top left, swapped per step; the rung of the step is the
// subject (series 1, heaviest) and the earlier rungs context; values and names on the rungs; a small drawing
// on each says what is counted there (gene segments, the genome, antibodies, receptors, T cells). Details: the
// right column on the desktop layout (the step's rung until one is chosen), tied to their rung by its line, with what
// the rung counts drawn large right under them; the info card under the stage on narrower ones. Captions are the draft's steps (ctx.steps).
//
// Data and sources: content/drafts/03-adaptive.md (figure ch03-numbers `data`); chapter source numbers:
// IMGT [7], Amaral 2023 [4], Lythe 2016 [9], Qi 2014 [11].
import * as F from '../focus/index.js';
import { C, chartRoot, rows, headline, sourceLine } from './shared/chart.js';

const ID = 'ch03-numbers';

// ------------------------------------------------------------------ data (verbatim from the draft and the live chart)
// Citations: *x* is set in italics in the info card and plain on the plate.
const SRC = {
  imgt: { n: 7, text: 'IMGT, the international ImMunoGeneTics information system: IMGT Repertoire, human IGH, IGK and IGL locus descriptions (functional gene counts; accessed October 2026).' },
  amaral: { n: 4, text: 'Amaral P, et al. The status of the human gene catalogue. *Nature* 2023;622:41–47.' },
  lythe: { n: 9, text: 'Lythe G, Callard RE, Hoare RL, Molina-París C. How many TCR clonotypes does a body maintain? *J Theor Biol* 2016;389:214–224.' },
  qi: { n: 11, text: 'Qi Q, et al. Diversity and clonal selection in the human T-cell repertoire. *Proc Natl Acad Sci USA* 2014;111:13139–13144.' },
};
const KIND = { ab: 'Antibodies', ink: 'Your genome', tc: 'T cells' };

// Rungs in reveal order (one per step). icon: the kit glyph that names the rung's kind.
const RUNGS = [
  {
    id: 'segments', v: 70, kind: 'ab', icon: 'tiles', value: '≈70', say: 'about 70',
    label: 'V, D and J segments for an antibody heavy chain (≈40\u00A0+\u00A023\u00A0+\u00A06)',
    card: {
      title: 'About 70 gene segments',
      lines: ['For an antibody heavy chain your DNA holds about 40 working V segments, 23 D and 6 J: around 70 pieces. The number of working V segments differs a little between people (about 38–46).'],
      src: ['imgt'],
    },
  },
  {
    id: 'genes', v: 2e4, kind: 'ink', icon: 'genome', value: '<20,000', say: 'fewer than 20,000',
    label: 'protein-coding genes in your whole genome',
    card: {
      title: 'Fewer than 20,000 genes',
      lines: ['The whole human genome has fewer than 20,000 protein-coding genes, for everything from hemoglobin to hair. Drawn at 2 × 10⁴ with a “<” mark: the true number is a little lower.'],
      src: ['amaral'],
    },
  },
  {
    id: 'combos', v: 1.8e6, kind: 'ab', icon: 'antibody', value: '≈1.8\u00A0million', say: 'about 1.8 million',
    label: 'heavy × light chain combinations from segment choice alone (calculated)',
    card: {
      title: 'About 1.8 million combinations',
      lines: [
        'Heavy chain: 40 × 23 × 6 = 5,520 choices.',
        'Light chain: κ ≈ 35 × 5 = 175 plus λ ≈ 30 × 5 = 150, ≈325 in all.',
        '5,520 × 325 ≈ 1.8 million, before any nucleotides change at the junctions.',
      ],
      note: 'Calculated from IMGT gene counts.',
      src: ['imgt'],
    },
  },
  {
    id: 'possible', v: 1e15, kind: 'tc', icon: 'keys', value: '≈10¹⁵', say: 'about 10 to the 15th',
    label: 'possible T-cell receptors (classic estimate)',
    card: {
      title: 'About 10¹⁵ possible T-cell receptors',
      lines: ['A million billion. T cells build their receptors from their own V, D and J segments, and the random nucleotides at the junctions multiply the segment combinations many times over. This is the classic estimate; antibodies are more varied still.'],
      src: ['lythe'],
    },
  },
  {
    id: 'cells', v: 4e11, kind: 'tc', icon: 'cells', value: '≈4\u00A0×\u00A010¹¹', say: 'about 4 times 10 to the 11th',
    label: 'T cells in an adult body',
    card: {
      title: 'About 4 × 10¹¹ T cells',
      lines: [
        'A few hundred billion T cells in an adult. 10¹⁵ is over 2,000 times more: one T cell for each possible receptor would weigh hundreds of kilograms.',
        'Chapter 1’s census gives about 4.7 × 10¹¹ (Sender et al. 2023); both fit “a few hundred billion”.',
      ],
      src: ['lythe'],
    },
  },
  {
    id: 'present', v: 1e8, kind: 'tc', icon: 'tcell', value: '≥10⁸', say: 'at least 10 to the 8th',
    label: 'different T-cell receptor chains in a young adult (sequencing-based estimate; a minimum)',
    card: {
      title: 'At least 10⁸ receptors present',
      lines: [
        'Sequencing receptor genes from blood, then estimating statistically how many versions went unseen, puts a young adult’s naive T cells at no fewer than 100 million different β chains: a lower bound, not a count.',
        'One mathematical model suggests about 10¹⁰ distinct receptors, above every sequencing-based estimate. Either way, it is a sliver of what could be cut.',
      ],
      src: ['qi', 'lythe'],
    },
  },
];
const BY = Object.fromEntries(RUNGS.map((r) => [r.id, r]));
const MODEL = { v: 1e10, value: '≈10¹⁰', label: 'distinct receptors: one model’s estimate' };
const GAP_NAME = 'The gap: possible vs. present';
// The climb says what junctions do; it stops short of the 10¹⁵ rung, which counts T-cell receptors built from
// T-cell segments, so it doesn't read as 1.8 million × junctions = 10¹⁵.
const CLIMB = 'random junctions multiply segment choice many times over';
const RATIO = 'over 2,000 times more';
const WEIGHT = 'One T cell for each possible receptor would weigh hundreds of kilograms.';
const UNIT = 'Each rung is 10 times the one below.';
const WORDS = { 3: 'thousand', 6: 'million', 9: 'billion', 12: 'trillion', 15: 'quadrillion' };
const cite = (k) => ({ text: `[${SRC[k].n}]`, href: `#src-${SRC[k].n}`, label: `Source ${SRC[k].n}` });
const SOURCE = ['Sources: IMGT ', cite('imgt'), '; Amaral 2023 ', cite('amaral'), '; Qi 2014 ', cite('qi'), '; Lythe 2016 ', cite('lythe'), '. Tap a bar to see where its number comes from.'];
// The one line each step's picture states (the captions carry the story).
const FINDINGS = [
  'The genome holds about 70 segments for an antibody’s heavy chain',
  'Fewer than 20,000 genes: far too few for one per receptor',
  'About 1.8 million combinations from segment choice alone',
  'Random junctions: a million billion possible T-cell receptors',
  'Over 2,000 possible receptors for every T cell in the body',
  'A small sample: at least 100 million receptors per person',
];

// ------------------------------------------------------------------ layouts
const LAYOUTS = {
  desktop: { w: 1152, h: 708 },
  tablet: { w: 600, h: 804 },
  compact: { w: 328, h: 898 },
};
// m: margin. AX: the axis, the ladder's left rail; rail: its right one (from AX); YT: 10¹⁶; D: units per power of ten.
// bar: the heavy rung (from, to, from AX); on compact it starts at the axis, so that none runs into a scale word set
// under its power ("trillion" by 4 × 10¹¹). lane: the climb and the model's dashed extension (from AX), up the middle of
// the ladder. IX: the glyphs (and the 2,000× span between two of them); VX: the values; the name follows the value, its
// first baseline hang below the rung's line. icon: the rungs' drawings, to scale 1 (44 px wide). xR: the right end of the plot.
// panel: the details column, right of a rule at sep.
const GEO = {
  desktop: { m: 36, headY: 50, headW: 700, headLines: 1, AX: 160, rail: 26, YT: 128, D: 32, words: 'side', bar: [-7, 33], lane: 13,
    IX: 217, VX: 248, hang: 18, icon: 1, xR: 716, panel: { x: 776, w: 340, sep: 748 } },
  tablet: { m: 20, headY: 40, headW: 560, headLines: 1, AX: 136, rail: 26, YT: 116, D: 38, words: 'side', bar: [-7, 33], lane: 13,
    IX: 192, VX: 222, hang: 18, icon: 1, xR: 580, panel: null },
  compact: { m: 14, headY: 32, headW: 300, headLines: 2, AX: 86, rail: 18, YT: 112, D: 44, words: 'under', bar: [0, 22], lane: 9,
    IX: 125.5, VX: 143, hang: 17, icon: 0.66, xR: 314, panel: null },
};
const CTX_TEXT = 0.62;   // a context rung's words (still ≥ 4.5:1 on the plate)
const LH = 18;           // the rung names' line step

const CSS = `
[data-figure="${ID}"] svg .cn-val { font-size: 16px; font-weight: 650; font-variant-numeric: tabular-nums; font-feature-settings: 'tnum'; }
[data-figure="${ID}"] svg .cn-val.is-light { font-weight: 500; }
[data-figure="${ID}"] svg .cn-lab { font-size: 14px; font-weight: 450; }
[data-figure="${ID}"] svg .cn-lab.is-s { font-size: 13px; }
[data-figure="${ID}"] svg .cn-tick { font-size: 15px; font-weight: 500; font-variant-numeric: tabular-nums; }
[data-figure="${ID}"] svg .cn-tick.is-minor { font-size: 14px; font-weight: 450; }
[data-figure="${ID}"] svg .cn-rung { stroke: var(--ck-axis); stroke-width: 1; opacity: 0.55; }
[data-figure="${ID}"] svg .cn-rail { stroke: var(--ck-axis); stroke-width: 1.4; }
[data-figure="${ID}"] svg .cn-line { stroke: var(--ck-axis); stroke-width: 1; opacity: 0.45; }
[data-figure="${ID}"] svg .cn-word { font-size: 13px; font-weight: 450; font-style: italic; }
[data-figure="${ID}"] svg .cn-word.is-s { font-size: 12px; }
[data-figure="${ID}"] svg .cn-sup { font-size: 12px; baseline-shift: 5px; }
[data-figure="${ID}"] svg .cn-sup.is-v { baseline-shift: 6.5px; }
[data-figure="${ID}"] svg .cn-sup.is-t { baseline-shift: 6px; }
[data-figure="${ID}"] svg .cn-sup.is-h { font-size: 13px; baseline-shift: 7px; }
[data-figure="${ID}"] svg .ck-row.is-selected .cn-txt, [data-figure="${ID}"] svg .ck-row.is-selected .cn-icon__on { opacity: 1 !important; }
[data-figure="${ID}"] svg .ck-row.is-selected .ck-row__band { stroke: var(--ck-axis); stroke-width: 1; }
[data-figure="${ID}"] .info-card sup { font-size: 0.72em; line-height: 0; }
`;
function injectCSS() {
  if (document.getElementById(`${ID}-css`)) return;
  const s = document.createElement('style');
  s.id = `${ID}-css`;
  s.textContent = CSS;
  document.head.append(s);
}

// ------------------------------------------------------------------ superscripts
// Jost has ¹²³ but none of the other superscript digits, so powers of ten are set as raised runs.
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
function runs(str) {
  const out = [];
  for (const ch of str) {
    const k = SUP.indexOf(ch);
    const sup = k >= 0;
    const t = sup ? String(k) : ch;
    const last = out[out.length - 1];
    if (last && last.sup === sup) last.t += t; else out.push({ t, sup });
  }
  return out;
}
const SUPK = { 'cn-val': 'is-v', 'cn-tick': 'is-t', 'fk-head': 'is-h' };
function putRuns(parent, str, cls = null, base = null) {
  const sk = SUPK[cls] || SUPK[base] || '';
  for (const r of runs(str)) F.el('tspan', { class: [cls, r.sup && `cn-sup ${sk}`].filter(Boolean).join(' ') || null, text: r.t }, parent);
}
const htmlSup = (s) => s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => `<sup>${[...m].map((c) => SUP.indexOf(c)).join('')}</sup>`);
const plain = (s) => s.replace(/\*([^*]+)\*/g, '$1');
const html = (s) => s.replace(/\*([^*]+)\*/g, '<em>$1</em>');

/**
 * A paragraph of runs, wrapped by measuring in the page: segs [{ text, cls }] (a word keeps its segment's
 * class), first baseline y, at most w wide. → { el, lines, bottom }
 */
function wrapRich(p, { x, y, w, segs, cls, lh = 17, fill = null }) {
  const t = F.el('text', { class: cls, style: fill ? { fill } : null }, p);
  const probe = F.el('tspan', { x, y }, t);
  const len = () => { try { return probe.getComputedTextLength(); } catch { return 0; } };
  const words = [];
  for (const s of segs) for (const wd of s.text.split(' ')) if (wd) words.push({ wd, cls: s.cls || null });
  const width = words.map((q) => { probe.replaceChildren(); putRuns(probe, q.wd, q.cls, cls); return len() || q.wd.length * 7; });
  probe.replaceChildren(); probe.textContent = 'a a'; const two = len();
  probe.textContent = 'aa'; const space = Math.max(2, two - len() || 3.6);
  probe.remove();
  const lines = [[]];
  let cur = 0;
  words.forEach((q, i) => {
    const line = lines[lines.length - 1];
    const add = (line.length ? space : 0) + width[i];
    if (line.length && cur + add > w) { lines.push([q]); cur = width[i]; } else { line.push(q); cur += add; }
  });
  lines.forEach((ln, k) => {
    const row = F.el('tspan', { x, y: y + k * lh }, t);
    ln.forEach((q, j) => putRuns(row, j ? ` ${q.wd}` : q.wd, q.cls, cls));
  });
  return { el: t, lines: lines.length, bottom: y + (lines.length - 1) * lh };
}

// ------------------------------------------------------------------ what each rung counts, drawn
const SEG_ANCHOR = { V: 'geneV', D: 'mdsc', J: 'mastGranule' };    // ch03-vdj's segment tones and tile shapes
const LILAC = [F.DNA.helix.back, F.DNA.helix.front].map((t) => F.T(t.deep, F.mix(t.deep, t.core, 0.6), t.core, t.paper));   // the helix a step deeper, for the small one
// Binding sites for receptors that no two share: a hollow each, uneven like the kit's clone keys (its six first, then more in
// their manner), from the left lip round to the right as [across, down] in shares of the cup's half-width and of its depth.
// The hook's right lip stands lower than its left one, as in the kit.
const flip = (pts) => pts.map(([x, y]) => [-x, y]).reverse();
const HOOK = [[-0.4, 0], [-0.45, 0.4], [-0.45, 0.74], [-0.32, 1.04], [-0.06, 1.2], [0.24, 1.18], [0.5, 1.04], [0.64, 0.82], [0.62, 0.56]];
const SHELF = [[-0.64, 0], [-0.6, 0.6], [-0.42, 1], [-0.16, 0.96], [-0.04, 0.6], [0.16, 0.42], [0.5, 0.38], [0.64, 0.2], [0.64, 0]];
const SLANT = [[-0.62, 0], [-0.36, 0.5], [0, 0.92], [0.34, 1.04], [0.5, 0.8], [0.3, 0.5], [-0.02, 0.2], [-0.08, 0]];
const BULB = [[-0.34, 0], [-0.32, 0.16], [-0.6, 0.42], [-0.62, 0.74], [-0.3, 1], [0.16, 1.02], [0.54, 0.8], [0.58, 0.46], [0.32, 0.18], [0.32, 0]];
const SLAB = [[-0.5, 0], [-0.67, 0.16], [-0.7, 0.46], [-0.52, 0.72], [-0.22, 0.72], [0.08, 0.58], [0.36, 0.56], [0.6, 0.48], [0.7, 0.26], [0.63, 0]];
const FINGER = [[-0.24, 0], [-0.24, 0.5], [-0.16, 0.95], [0.04, 1.12], [0.22, 0.92], [0.24, 0.5], [0.26, 0]];
const TWIN = [[-0.62, 0], [-0.66, 0.38], [-0.64, 0.76], [-0.5, 1.04], [-0.26, 1.15], [-0.04, 1.04], [0.09, 0.84], [0.2, 0.76], [0.32, 0.88], [0.46, 0.92], [0.59, 0.78], [0.65, 0.48], [0.63, 0]];
const BELL = [[-0.62, 0], [-0.54, 0.16], [-0.32, 0.3], [-0.24, 0.6], [-0.2, 0.9], [0.02, 1.1], [0.22, 0.88], [0.26, 0.5], [0.42, 0.24], [0.62, 0.14], [0.64, 0]];
const BOWL = [[-0.68, 0], [-0.62, 0.5], [-0.3, 0.88], [0.1, 0.92], [0.48, 0.68], [0.68, 0]];
const CAVE = [[-0.3, 0], [-0.32, 0.2], [-0.62, 0.34], [-0.72, 0.6], [-0.46, 0.84], [0.1, 0.76], [0.56, 0.8], [0.74, 0.54], [0.6, 0.28], [0.34, 0.18], [0.32, 0]];
const PAIR = [[-0.68, 0], [-0.62, 0.34], [-0.38, 0.42], [-0.14, 0.26], [0, 0.12], [0.1, 0.3], [0.16, 0.8], [0.34, 1.08], [0.52, 0.8], [0.52, 0]];
const POCKETS = [SLAB, SHELF, FINGER, flip(SLANT), CAVE, HOOK, BULB, TWIN, BELL, PAIR, flip(SHELF), BOWL, SLANT, flip(HOOK)];
/** One possible receptor, standing alone, about 60 px tall from its foot at (x, y): the traced domains of its two chains, α and
 *  β, on a stalk, under the cup every T-cell receptor ends in (clonePin()): blue, its own hollow lined in orange gold. */
function possible(p, { x, y, pocket, tilt, emph }) {
  const g = F.g(p, { transform: `translate(${F.fx(x)} ${F.fx(y)}) rotate(${tilt}) scale(1.14)` }), ink = F.inkAt(emph), gold = F.quiet(F.MOL.cdr, emph), blue = F.quiet(F.MOL.tcrb, emph);
  const part = (q, d, size, tone = blue.base) => F.solid(q, d, { lit: tone, sh: F.mix(blue.base, blue.deep, 0.75), ink }, { size, line: true, lw: 1.1, rot: tilt });
  part(g, F.rrect(0.6, -7, 4.6, 14, 1.4), 5);
  F.traced(g, 'tcr', { y: 1.5, s: 5.3, turned: true, links: false, only: ['Va', 'Vb', 'Ca', 'Cb'], emph });
  // the cup: its wall follows the hollow, round the back in one curve from the right lip to the left; its foot rests on the domains
  const at = pocket.map(([u, v]) => [u * 14.6, v * 12.4]), n = at.length - 1, side = (k) => Math.max(...at.map((q) => k * q[0])) + 4.8, H = Math.max(...at.map((q) => q[1])) + 7, top = -34.5 - H;
  const half = (k, lip) => { const w = side(k); return [[k * w * 0.86, lip + 0.5], [k * w, lip + (H - lip) * 0.24], [k * w * 0.93, lip + (H - lip) * 0.55], [k * w * 0.62, lip + (H - lip) * 0.87]]; };
  const back = [[at[n][0] + 1.2, at[n][1] - 0.4], ...half(1, at[n][1]), [0, H], ...half(-1, at[0][1]).reverse(), [at[0][0] - 1.2, at[0][1] - 0.4]], down = (pts) => pts.map(([u, v]) => [u, top + v]);
  const hollow = F.I.spline(down(at), false, 0.5), inner = F.I.toD(hollow, 2);
  F.el('path', { d: F.polyD(F.hollowFloor(F.I.flat(hollow, 4), 7).pool, true), fill: F.mix(gold.base, gold.paper, 0.72) }, g);
  const cup = part(g, `${F.I.toD(F.I.spline(down(back), false, 0.5), 2)}${inner.replace(/^M/, 'L')}Z`, 14, F.mix(blue.base, blue.deep, 0.15));
  F.el('path', { d: inner, fill: 'none', stroke: gold.base, 'stroke-width': 6.4, 'stroke-linejoin': 'round' }, F.g(cup.grp, { 'clip-path': `url(#${cup.clip})` }));
  F.el('path', { d: inner, fill: 'none', stroke: F.mix(ink, gold.core, 0.3), 'stroke-width': 0.8, 'stroke-linejoin': 'round' }, g);
}
/** a T cell with its receptors round it, all of one shape, standing unevenly: `free` turns the first pin */
function clone(p, { x, y, r, shape, pins = 6, len, k, free = -90, seed, emph }) {
  const back = F.g(p), c = F.killerT(p, { x, y, r, seed, granules: false, emph }), R = F.rng(seed), off = (a) => (R() * 2 - 1) * a;
  for (let i = 0; i < pins; i++) {
    const [px, py, ang] = c.edge(free + ((i + off(0.16)) * 360) / pins, -0.4);
    F.clonePin(back, { x: px, y: py, ang: ang + off(7), len: len + off(0.16) * k, r: k, shape, emph });
  }
  return c;
}
/** a rung's drawing, about 44 × 36 at u = 1, centred on (0, 0); under u = 0.8 the wider ones draw in, to keep off
 *  the rung's bar and its words */
function glyph(kind, p, u, emph) {
  const g = F.g(p), tight = u < 0.8, hw = (tight ? 19 : 22) * u;
  if (kind === 'tiles') {
    F.dnaRibbon(g, { x0: -hw, x1: hw, y: 0, th: 7 * u });
    const t = (k) => F.segmentTone(SEG_ANCHOR[k], emph);
    F.tile(g, -13 * u, 0, 8.6 * u, 25 * u, 2.4 * u, t('V'));
    F.tile(g, 0, 0, 8 * u, 15.5 * u, 2 * u, t('D'));
    F.tile(g, 13 * u, 0, 9.4 * u, 20 * u, 4.6 * u, t('J'));
  } else if (kind === 'genome') {
    F.dnaHelix(g, { x0: -hw, x1: hw, y: 0, amp: 8.4 * u, period: (tight ? 38 : 27) * u, bw: 3.7 * Math.max(u, 0.8), back: LILAC[0], front: LILAC[1], emph });
  } else if (kind === 'antibody') {
    F.yPin(g, { x: 0, y: 1 * u, ang: 90, size: 17.5 * u, variant: 'antibody', lobed: true, emph });
  } else if (kind === 'keys') {
    // receptors apart from one another, on no common membrane
    const [set, r, len] = tight ? [[[-8, 1, 'bulb', -97], [8.5, -2, 'slab', -82]], 4.1 * u, 6.6 * u] : [[[-13.5, 0.5, 'bulb', -95], [0.5, -2.5, 'finger', -87], [13.5, 1.5, 'slab', -84]], 3.8 * u, 7 * u];
    set.forEach(([x, dy, shape, ang]) => F.clonePin(g, { x: x * u, y: 10.5 * u + dy * u, ang, len, r, shape, emph }));
  } else if (kind === 'cells') {
    const k = tight ? 0.88 : 1;
    [[-11.5, 5.5, F.killerT, 3], [2, -8, F.helperT, 8], [12, 6.5, F.killerT, 5]].forEach(([x, y, draw, seed]) => draw(g, { x: x * k * u, y: y * u, r: 9.6 * k * u, seed, emph }));
  } else if (kind === 'tcell') {
    // (large receptors, few of them: many small ones make a gear of it)
    if (tight) clone(g, { x: -2 * u, y: 6 * u, r: 11 * u, shape: 'bulb', pins: 1, free: -68, len: 1.5 * u, k: 4.4 * u, seed: 5, emph });
    else clone(g, { x: 0, y: 1.5, r: 10.4 * u, shape: 'bulb', pins: 3, free: -92, len: 1.4 * u, k: 3.1 * u, seed: 5, emph });
  }
  return g;
}
// what the drawing in the details column shows, under it (the segments and the antibody carry names of their own)
const PLATE_NAME = {
  genes: 'a stretch of DNA',
  possible: 'possible receptors, each with a binding site of its own',
  cells: 'killer and helper T cells',
  present: 'three T cells, three different receptors',
};
/** the same, large, in the details column: w wide about (cx, cy), at most 215 tall */
function plate(id, p, cx, cy, w) {
  const x0 = cx - w / 2, x1 = cx + w / 2;
  if (id === 'segments') {
    // every segment of the locus, to be counted: 40 V, 23 D, 6 J
    const t = (k) => F.segmentTone(SEG_ANCHOR[k], 'subject');
    const run = (k, n, xa, pitch, y, tw, h, r) => {
      F.dnaRibbon(p, { x0: xa, x1: xa + n * pitch, y, th: 7 });
      for (let i = 0; i < n; i++) F.tile(p, xa + (i + 0.5) * pitch, y, tw, h, r, t(k));
    };
    const name = (x, y, n, k) => F.text(p, x, y, [[n, 'fk-num', F.INK.type], [` ${k}`, null, F.INK.type2]], 'fk-gloss');
    const y1 = cy - 34, y2 = cy + 48;
    name(x0, y1 - 24, '≈40', 'V segments'); run('V', 40, x0, w / 40, y1, 4.8, 28, 1.8);
    name(x0, y2 - 24, '23', 'D'); run('D', 23, x0, w / 40, y2, 4.8, 17, 1.6);
    name(x0 + (w / 40) * 28, y2 - 24, '6', 'J'); run('J', 6, x0 + (w / 40) * 28, 10.5, y2, 6.4, 22, 3);
  } else if (id === 'genes') {
    F.dnaHelix(p, { x0, x1, y: cy, amp: 27, period: 94 });
  } else if (id === 'combos') {
    // the two chains whose choices multiply
    const ab = F.igg(p, { at: [cx, cy + 6], s: 10.4, k: 0.86, fab1: -54, fab2: 54, fc: 180, variant: 'antibody', labels: false });
    const heavy = ab.at.dom.fc.CH2.reduce((a, q) => (q[0] > a[0] ? q : a)), light = ab.at.dom.fab1.CL;
    F.label(p, { x: x1, y: cy + 58, name: 'heavy chain', gloss: '5,520 choices', anchor: 'end', to: [heavy[0] + 13, heavy[1] - 1] });
    F.label(p, { x: x0, y: cy + 58, name: 'light chain', gloss: '≈325 choices', to: [light[0] - 9, light[1] + 9] });
  } else if (id === 'possible') {
    // each on its own, no two alike, paler toward the edges: and so on
    const dx = w / 5, dy = 74;
    let k = 0;
    for (const [j, n] of [[-1, 5], [0, 4], [1, 5]]) for (let i = 0; i < n; i++, k++) {
      const x = cx + (i - (n - 1) / 2) * dx, y = cy + j * dy + [2, -2, 3, -1, 1][k % 5], far = Math.hypot((x - cx) / (w / 2), (0.7 * j * dy) / 95);
      possible(p, { x, y: y + 30, pocket: POCKETS[k], tilt: [-6, 4, -2, 7, 2, -7, 3][k % 7], emph: Math.round(20 * F.clamp(1.5 - far, 0.35, 1)) / 20 });
    }
  } else if (id === 'cells') {
    // a crowd, helpers and killers, set down from the middle outward wherever there is room
    const R = F.rng(12), set = [];
    const far = (q) => ((q.x - cx) / (w / 2)) ** 2 + ((q.y - cy) / 96) ** 2;
    const tries = Array.from({ length: 1600 }, () => { const r = 14 + R() * 4.5; return { r, x: x0 + r + R() * (w - 2 * r), y: cy + (R() * 2 - 1) * (94 - r), cd4: R() < 0.6 }; });
    for (const q of tries.sort((a, b) => far(a) - far(b))) {
      if (far(q) > 0.92 || set.some((o) => Math.hypot(o.x - q.x, o.y - q.y) < o.r + q.r + 2)) continue;
      set.push(q);
      (q.cd4 ? F.helperT : F.killerT)(p, { x: q.x, y: q.y, r: q.r, seed: 3 + set.length, emph: 'subject' });
    }
  } else if (id === 'present') {
    // three cells alike but for their receptor: each carries one kind, all its own
    [[-118, 3, 'finger', 5], [0, -3, 'bulb', 9], [118, 3, 'slab', 14]].forEach(([dx, dy, shape, seed], i) => clone(p, { x: cx + dx, y: cy + dy, r: 28, shape, len: 4.5, k: 5.6, free: -76 + i * 21, seed, emph: 'subject' }));
  }
}

export default async function mount(fig, ctx) {
  injectCSS();
  let G = GEO.desktop;
  let step = -1;
  let selected = null;
  let el = {};
  let stepper = null;

  const card = ctx.ui.infoCard({ placement: 'below', empty: null, closable: true });
  card.el.classList.add('ck-info');
  card.el.querySelector('.info-card__close')?.addEventListener('click', () => select(null), { signal: ctx.signal });

  // ---------------------------------------------------------------- draw
  function draw(root, L) {
    G = GEO[L.name];
    const wide = !!G.panel;
    card.el.style.display = wide ? 'none' : '';
    const ck = chartRoot(root, { plate: true });
    const YB = G.YT + 16 * G.D;
    const y = (v) => YB - Math.log10(v) * G.D;
    const bx0 = G.AX + G.bar[0], bx1 = G.AX + G.bar[1];
    const lane = G.AX + G.lane;
    const small = L.name === 'compact';
    const labCls = `cn-lab${small ? ' is-s' : ''}`;
    const lh = small ? 16 : LH;

    const head = headline(ck, { x: G.m, y: G.headY, w: G.headW, text: FINDINGS[Math.max(0, step)], unit: UNIT, lines: G.headLines });

    // the gap (step 6): a flat band from the present rung to the possible rung, its stretch of the ladder tinted, behind everything
    const gap = F.g(ck, { class: 'cn-gap' });
    F.el('rect', { x: G.AX, y: y(1e15), width: G.xR + 8 - G.AX, height: y(1e8) - y(1e15), 'data-fk-ground': '', style: { fill: C.band } }, gap);
    F.el('rect', { x: G.AX, y: y(1e15), width: G.rail, height: y(1e8) - y(1e15), 'data-fk-ground': '', style: { fill: C.s1, opacity: 0.2 } }, gap);

    // the scale: a ladder with a rung at every power of ten, its power on the left; every third is named in words
    const scaleG = F.g(ck, { class: 'cn-scale' });
    for (let p = 0; p <= 16; p++) {
      const py = y(10 ** p);
      F.el('line', { class: 'cn-rung', x1: G.AX - (WORDS[p] ? 5 : 3), x2: G.AX + G.rail, y1: py, y2: py }, scaleG);
      const t = F.el('text', { class: `cn-tick${WORDS[p] ? '' : ' is-minor'}`, x: G.AX - 12, y: py + (WORDS[p] ? 5 : 4.5), 'text-anchor': 'end', style: { fill: WORDS[p] ? F.INK.type : F.INK.type3 } }, scaleG);
      putRuns(t, `10${[...String(p)].map((d) => SUP[+d]).join('')}`, null, 'cn-tick');
      if (WORDS[p]) {
        if (G.words === 'side') F.text(scaleG, G.AX - 52, py + 4.5, WORDS[p], 'cn-word', { anchor: 'end', fill: F.INK.type2 });
        else F.text(scaleG, G.AX - 12, py + 19, WORDS[p], 'cn-word is-s', { anchor: 'end', fill: F.INK.type2 });
      }
    }
    for (const x of [G.AX, G.AX + G.rail]) F.el('line', { class: 'cn-rail', x1: x, x2: x, y1: G.YT - 10, y2: YB + 6 }, scaleG);

    // the rungs: one row each, placed at its value; the row's content has y = 0 on the rung, its words hang from there
    const RH = 30;
    const R = rows(ck, {
      items: RUNGS, x0: G.AX + G.bar[0] - 1, x1: G.xR + 8, top: 0, rowH: RH, labelW: 0, labelPad: 0, label: () => '',
      ariaLabel: (r) => `${r.say}: ${r.label}`,
      name: 'Bars on the ladder',
      selectable: (r, i) => i <= step,
      hoverSelects: 'preview',
      onSelect: (r) => select(r?.id ?? null, { fromRows: true }),
    });
    R.place((row) => y(row.item.v) - RH / 2);
    const recs = {};
    for (const row of R.rows) {
      const r = row.item;
      row.label.remove();
      const c = row.content;
      const lo = F.el('line', { x1: bx0, x2: bx1, y1: 0, y2: 0, style: { stroke: C.context, strokeWidth: 3 } }, c);
      const hi = F.el('line', { x1: bx0, x2: bx1, y1: 0, y2: 0, style: { stroke: C.s1, strokeWidth: 6 } }, c);
      F.el('line', { class: 'cn-line', x1: G.VX, x2: G.xR, y1: 0, y2: 0 }, c);
      const icon = F.g(c, { class: 'cn-icon', transform: `translate(${G.IX} 0)` });
      glyph(r.icon, icon, G.icon, 'context');
      const iconOn = glyph(r.icon, F.g(icon, { class: 'cn-icon__on' }), G.icon, 'subject').parentNode;
      const txt = F.g(c, { class: 'cn-txt' });
      // the value, then the name, as one phrase ("≈1.8 million heavy × light chain combinations …")
      const bottom = wrapRich(txt, { x: G.VX, y: G.hang, w: G.xR - G.VX, segs: [{ text: r.value, cls: 'cn-val' }, { text: r.label }], cls: labCls, lh, fill: F.INK.type }).bottom;
      // the row's band hangs from the line with the words, clear of the words above; the target takes in the ladder and the drawing
      const low = bottom + 7;
      for (const [k, v] of Object.entries({ x: G.VX - 5, width: G.xR + 13 - G.VX, y: RH / 2, height: low })) row.band.setAttribute(k, F.fx(v));
      F.el('rect', { x: G.AX, y: -16, width: G.xR + 8 - G.AX, height: Math.max(40, low + 16), fill: 'transparent' }, c);
      recs[r.id] = { r, row, g: row.g, lo, hi, iconOn, txt, bottom };
    }

    // step 4: the climb from the combinations to the possible receptors
    const climb = F.g(ck, { class: 'cn-climb' });
    const c0 = y(1.8e6) - 5, c1 = y(1e15) + 0.5 * G.D;
    const climbLine = F.el('line', { x1: lane, x2: lane, y1: c0, y2: c1, 'stroke-linecap': 'round', style: { stroke: C.s1, strokeWidth: 2.2 } }, climb);
    const climbHead = F.el('path', { d: `M${F.fx(lane - 5)},${F.fx(c1 + 7)}L${F.fx(lane)},${F.fx(c1)}L${F.fx(lane + 5)},${F.fx(c1 + 7)}`, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', style: { stroke: C.s1, strokeWidth: 2.2 } }, climb);
    const climbX = small ? G.IX - 12 : G.VX;   // (two lines on the phone, from under the glyphs)
    const climbText = wrapRich(climb, { x: climbX, y: y(10 ** 9.4) + 5, w: G.xR - climbX, segs: [{ text: CLIMB }], cls: labCls, lh, fill: F.INK.type }).el;

    // a block of text (first baseline 0, last h) set midway between the possible rung's words and the T-cell rung
    const between = (yy, h) => {
      const a = yy(1e15) + recs.possible.bottom + 28, b = yy(4e11) - 20 - h;
      return Math.max(a, Math.min(b, (yy(1e15) + yy(4e11)) / 2 - h / 2 + 6));
    };

    // step 5: the span from the T cells in a body to the possible receptors
    const ratio = F.g(ck, { class: 'cn-ratio' });
    {
      // from glyph to glyph: the T cells in a body up to the possible receptors
      const r0 = y(4e11) - 21 * G.icon, r1 = y(1e15) + 21 * G.icon, X = G.IX;
      const tip = (yy, d) => `M${F.fx(X - 4.5)},${F.fx(yy + d * 6)}L${F.fx(X)},${F.fx(yy)}L${F.fx(X + 4.5)},${F.fx(yy + d * 6)}`;
      F.el('path', { d: `M${F.fx(X)},${F.fx(r0)}V${F.fx(r1)}${tip(r1, 1)}${tip(r0, -1)}`, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', style: { stroke: C.s1, strokeWidth: 2.2 } }, ratio);
      const w = G.xR - G.VX;
      const probe = F.g(ratio);
      const nameB = wrapRich(probe, { x: G.VX, y: 0, w, segs: [{ text: RATIO }], cls: 'fk-name', lh: 18, fill: F.INK.type });
      const noteB = wrapRich(probe, { x: G.VX, y: nameB.bottom + 20, w, segs: [{ text: WEIGHT }], cls: 'fk-gloss', lh: 17, fill: F.INK.type });
      probe.setAttribute('transform', `translate(0 ${F.fx(between(y, noteB.bottom))})`);
    }

    // step 6: the model's estimate (a dashed rung at 10¹⁰ above the present rung) and the gap's name
    const ext = F.g(ck, { class: 'cn-ext' });
    {
      const ye = y(MODEL.v);
      F.el('line', { x1: lane, x2: lane, y1: y(1e8) - 4, y2: ye, 'stroke-dasharray': '4 4', 'stroke-linecap': 'butt', style: { stroke: C.s1, strokeWidth: 2.2 } }, ext);
      F.el('line', { x1: bx0, x2: bx1, y1: ye, y2: ye, 'stroke-dasharray': '4 3', style: { stroke: C.s1, strokeWidth: 3 } }, ext);
      F.el('line', { class: 'cn-line', x1: G.VX, x2: G.xR, y1: ye, y2: ye }, ext);
      wrapRich(ext, { x: G.VX, y: ye + G.hang, w: G.xR - G.VX, segs: [{ text: MODEL.value, cls: 'cn-val is-light' }, { text: MODEL.label }], cls: labCls, lh, fill: F.INK.type });
    }
    const gapName = F.g(ck, { class: 'cn-gapname' });
    {
      // (on the phone it takes two lines, broken at the colon)
      const cut = GAP_NAME.indexOf(':') + 1, ls = small ? [GAP_NAME.slice(0, cut), GAP_NAME.slice(cut + 1)] : [GAP_NAME];
      ls.forEach((t, i) => F.text(gapName, G.VX, i * 17, t, 'fk-caps', { fill: C.s1 }));
      gapName.setAttribute('transform', `translate(0 ${F.fx(between(y, (ls.length - 1) * 17))})`);
    }

    // the foot: the sources
    sourceLine(ck, { x: G.m, y: YB + (small ? 36 : 44), w: L.w - 2 * G.m, text: SOURCE });

    // the details column (desktop)
    let panel = null;
    if (wide) {
      F.el('line', { x1: G.panel.sep, x2: G.panel.sep, y1: G.YT - 10, y2: YB + 6, stroke: F.INK.frame, 'stroke-width': 1 }, ck);
      panel = F.g(ck, { class: 'cn-panel' });
    }

    el = { root, ck, R, recs, head, gap, climb, climbLine, climbHead, climbText, c0, c1, ratio, ext, gapName, panel, bx0, bx1, y };
    if (selected) R.select(selected, { silent: true });
    showDetails();
  }

  // ---------------------------------------------------------------- details
  const srcParts = (keys) => keys.flatMap((k, i) => [i ? ' ' : '', cite(k), ` ${plain(SRC[k].text)}`]);
  function drawPanel(r) {
    const { panel } = el;
    panel.replaceChildren();
    if (!r) return;
    const { x, w, sep } = G.panel;
    // the rung's line runs on to the column that tells about it
    const tie = F.g(panel, { class: 'cn-tie' }), ty = el.y(r.v);
    F.el('line', { x1: G.VX, x2: sep, y1: ty, y2: ty, style: { stroke: C.s1, strokeWidth: 1.4 } }, tie);
    F.el('circle', { cx: sep, cy: ty, r: 3, style: { fill: C.s1 } }, tie);
    let y = G.YT + 4;
    F.text(panel, x, y, KIND[r.kind], 'fk-caps', { fill: F.INK.type2 });
    y += 30;
    y = wrapRich(panel, { x, y, w, segs: [{ text: r.card.title }], cls: 'fk-head', lh: 22, fill: F.INK.type }).bottom + 28;
    for (const ln of r.card.lines) y = wrapRich(panel, { x, y, w, segs: [{ text: ln }], cls: 'fk-gloss', lh: 18, fill: F.INK.type }).bottom + 26;
    if (r.card.note) y = wrapRich(panel, { x, y: y - 4, w, segs: [{ text: r.card.note }], cls: 'fk-note', lh: 16, fill: F.INK.type2 }).bottom + 26;
    y = sourceLine(panel, { x, y, w, text: srcParts(r.card.src) }).bottom;
    const art = F.g(panel, { class: 'cn-art', 'data-fk-ids': `${ID}-art-${r.id}` });   // (its own ids: the same drawing has the same, whenever it is drawn)
    plate(r.id, art, x + w / 2, 0, w);
    // right under the words, whatever their length
    let b = null;
    try { b = art.getBBox(); } catch { /* not rendered */ }
    const low = b && b.height ? b.y + b.height : 95, ay = y + 28 - (b && b.height ? b.y : -95);
    if (PLATE_NAME[r.id]) F.text(art, x + w / 2, low + 24, PLATE_NAME[r.id], 'fk-gloss', { anchor: 'middle', fill: F.INK.type2 });
    const foot = ay + low + (PLATE_NAME[r.id] ? 28 : 0);
    art.setAttribute('transform', `translate(0 ${F.fx(ay)})`);
    if (foot > G.YT + 16 * G.D + 4) console.warn(`[${ID}] the drawing of "${r.id}" ends at ${Math.round(foot)}, under the plot's foot`);
  }
  function showDetails() {
    const id = selected || (step >= 0 ? RUNGS[step].id : null);
    if (G.panel) { drawPanel(id ? BY[id] : null); return; }
    if (!selected) { card.hide(); return; }
    const r = BY[selected];
    card.show({
      kicker: KIND[r.kind],
      title: htmlSup(r.card.title),
      body: [
        ...r.card.lines.map((ln) => `<p class="ck-info__line">${htmlSup(ln)}</p>`),
        r.card.note ? `<p class="ck-info__note">${r.card.note}</p>` : '',
        `<p class="ck-info__src">${r.card.src.map((k) => `<a href="#src-${SRC[k].n}">[${SRC[k].n}]</a> ${html(SRC[k].text)}`).join('<br>')}</p>`,
      ].join(''),
    });
  }
  function select(id, { fromRows = false } = {}) {
    if (id === selected && fromRows) return;
    selected = id;
    if (!fromRows) el.R.select(id, { silent: true });
    showDetails();
    if (id && G.panel) {
      const r = BY[id];
      ctx.announce(`${r.say} ${r.label}. ${r.card.lines.join(' ')}`);
    }
  }

  // ---------------------------------------------------------------- steps
  function reset() {
    const { recs } = el;
    for (const rec of Object.values(recs)) {
      F.setAlpha(rec.g, 0);
      F.setAlpha(rec.hi, 0);
      ctx.gsap.set(rec.hi, { attr: { x2: el.bx1 } });
      ctx.gsap.set([rec.txt, rec.iconOn], { opacity: 1 });
    }
    F.setAlpha([el.climb, el.ratio, el.ext, el.gapName, el.gap], 0);
    ctx.gsap.set(el.climbLine, { attr: { y2: el.c1 } });
  }
  const rise = (tl, id, at = 0) => {
    const rec = el.recs[id];
    F.fade(tl, rec.g, 1, at, F.DUR.quick);
    F.fade(tl, rec.hi, 1, at, F.DUR.quick);
    tl.fromTo(rec.hi, { attr: { x2: el.bx0 } }, { attr: { x2: el.bx1 }, duration: F.DUR.move, ease: F.EASE.move }, at);
  };
  const recede = (tl, id, at = 0) => {
    const rec = el.recs[id];
    F.fade(tl, rec.hi, 0, at);
    tl.to(rec.txt, { opacity: CTX_TEXT, duration: F.DUR.fade, ease: F.EASE.fade }, at);
    tl.to(rec.iconOn, { opacity: 0, duration: F.DUR.fade, ease: F.EASE.fade }, at);
  };
  const STEPS = [
    { enter(tl) { rise(tl, 'segments', 0); } },
    { enter(tl) { recede(tl, 'segments', 0); rise(tl, 'genes', 0.2); } },
    { enter(tl) { recede(tl, 'genes', 0); rise(tl, 'combos', 0.2); } },
    {
      enter(tl) {
        recede(tl, 'combos', 0);
        F.fade(tl, el.climb, 1, 0.1, F.DUR.quick);
        tl.fromTo(el.climbLine, { attr: { y2: el.c0 } }, { attr: { y2: el.c1 }, duration: 1.1, ease: F.EASE.move }, 0.1);
        tl.fromTo(el.climbHead, { opacity: 0 }, { opacity: 1, duration: F.DUR.quick }, 1.0);
        tl.fromTo(el.climbText, { opacity: 0 }, { opacity: 1, duration: F.DUR.fade }, 0.5);
        rise(tl, 'possible', 0.9);
      },
    },
    {
      enter(tl) {
        F.fade(tl, el.climb, 0, 0);
        rise(tl, 'cells', 0.1);
        F.fade(tl, el.ratio, 1, 0.6);
      },
    },
    {
      enter(tl) {
        F.fade(tl, el.ratio, 0, 0);
        recede(tl, 'cells', 0);
        F.fade(tl, el.gap, 1, 0.1);
        rise(tl, 'present', 0.25);
        F.fade(tl, el.ext, 1, 0.7);
        F.fade(tl, el.gapName, 1, 0.8);
      },
    },
  ];

  // ---------------------------------------------------------------- lifecycle
  await F.focusStage(ctx, {
    layouts: LAYOUTS,
    draw,
    onLayout: () => stepper?.rebuild(),
    svg: { interactive: true, label: 'A vertical log-scale ladder of counts, from 1 at the bottom to 10 to the 16th at the top. Tab to the bars, use the arrow keys to move and Enter for each number’s details and source.' },
  });

  stepper = ctx.ui.stepper({
    steps: STEPS,
    reset,
    onChange(i) {
      step = i;
      el.head.set(FINDINGS[i]);
      el.R.setInteractive((r, k) => k <= i);
      if (selected && RUNGS.findIndex((r) => r.id === selected) > i) { selected = null; el.R.select(null, { silent: true }); }
      showDetails();
    },
  });

  return { destroy() { card.hide(); } };
}
