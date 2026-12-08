// ch03-numbers — "How big is the library?" (Figure 3.2)
//
// One vertical logarithmic ladder (10⁰ … 10¹⁶), revealed rung by rung with the stepper: ≈70 heavy-chain
// segments → <20,000 genes → ≈1.8 million segment combinations → ≈10¹⁵ possible T-cell receptors →
// ≈4 × 10¹¹ T cells in a body → ≥10⁸ receptors actually present (a sequencing-based minimum; one model
// ≈10¹⁰). Step 4 climbs from the combinations to the possible receptors, step 5 measures the 2,000-fold
// span between T cells and possible receptors, step 6 lays the gap between possible and present as a band.
// Every revealed rung is a row (chart.js `rows`): a hover previews it, a click, a tap or Enter pins it.
//
// Drawn in the Focus chart style (FIGURE-AUDIT §4, Charts; docs/shared/chart.md §0a; the references are
// ch07-evidence and ch08-tail): the finding top left, swapped per step; the rung of the step is the
// subject (series 1, heaviest) and the earlier rungs context; values and names on the rungs; kit glyphs
// name each rung's kind (gene segments, the genome, antibodies, receptors, T cells). Details: the right
// column on the desktop layout (the step's rung until one is chosen), the info card under the stage on
// narrower ones. Captions are the draft's steps (ctx.steps).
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
        'A few hundred billion T cells in an adult. 10¹⁵ is over 2,000 times more: one T cell for each possible receptor would weigh about 500 kilograms.',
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
const WEIGHT = 'One T cell for each possible receptor would weigh ≈500\u00A0kg.';
const UNIT = 'Each tick is 10 times the one below.';
const WORDS = { 3: 'thousand', 6: 'million', 9: 'billion', 12: 'trillion', 15: 'quadrillion' };
const cite = (k) => ({ text: `[${SRC[k].n}]`, href: `#src-${SRC[k].n}`, label: `Source ${SRC[k].n}` });
const SOURCE = ['Sources: IMGT ', cite('imgt'), '; Amaral 2023 ', cite('amaral'), '; Qi 2014 ', cite('qi'), '; Lythe 2016 ', cite('lythe'), '. Tap a rung to see where its number comes from.'];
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
  compact: { w: 328, h: 880 },
};
// m: margin. AX: the axis; YT: 10¹⁶; D: units per power of ten. bar: the rung across the axis (from, to, from AX);
// on compact it starts at the axis, so no rung runs into a scale word set under its power ("trillion" by 4 × 10¹¹).
// lane: the climb and the model's dashed extension (from AX). IX: the glyphs (and the 2,000× span between two of them);
// VX: the values;
// the name follows the value. xR: the right end of the plot. panel: the details column.
const GEO = {
  desktop: { m: 36, headY: 50, headW: 700, headLines: 1, AX: 160, YT: 128, D: 32, words: 'side', bar: [-8, 30], lane: 18,
    IX: 214, VX: 248, xR: 716, panel: { x: 776, w: 340 } },
  tablet: { m: 20, headY: 40, headW: 560, headLines: 1, AX: 136, YT: 116, D: 38, words: 'side', bar: [-8, 30], lane: 18,
    IX: 190, VX: 222, xR: 580, panel: null },
  compact: { m: 14, headY: 32, headW: 300, headLines: 2, AX: 86, YT: 120, D: 42, words: 'under', bar: [0, 22], lane: 14,
    IX: 118, VX: 142, xR: 314, panel: null },
};
const CTX_TEXT = 0.62;   // a context rung's words (still ≥ 4.5:1 on the plate)
const CTX_ICON = 0.4;    // a context rung's glyph
const LH = 18;           // the rung names' line step

const CSS = `
[data-figure="${ID}"] svg :is(.cn-val, .cn-lab).fk-halo { stroke-width: 7px; }
[data-figure="${ID}"] svg .cn-val { font-size: 16px; font-weight: 650; font-variant-numeric: tabular-nums; font-feature-settings: 'tnum'; }
[data-figure="${ID}"] svg .cn-val.is-light { font-weight: 500; }
[data-figure="${ID}"] svg .cn-lab { font-size: 14px; font-weight: 450; }
[data-figure="${ID}"] svg .cn-lab.is-s { font-size: 13px; }
[data-figure="${ID}"] svg .cn-tick { font-size: 15px; font-weight: 450; font-variant-numeric: tabular-nums; }
[data-figure="${ID}"] svg .cn-word { font-size: 13px; font-weight: 450; font-style: italic; }
[data-figure="${ID}"] svg .cn-word.is-s { font-size: 12px; }
[data-figure="${ID}"] svg .cn-sup { font-size: 12px; baseline-shift: 5px; }
[data-figure="${ID}"] svg .fk-halo .cn-sup { stroke-width: 2px; }
[data-figure="${ID}"] svg .cn-sup.is-v { baseline-shift: 6.5px; }
[data-figure="${ID}"] svg .cn-sup.is-t { baseline-shift: 6px; }
[data-figure="${ID}"] svg .cn-sup.is-h { font-size: 13px; baseline-shift: 7px; }
[data-figure="${ID}"] svg .ck-row.is-selected .cn-txt, [data-figure="${ID}"] svg .ck-row.is-selected .cn-icon { opacity: 1 !important; }
[data-figure="${ID}"] svg .ck-row.is-selected .ck-row__band { stroke: var(--ck-axis); stroke-width: 1; }
[data-figure="${ID}"] svg .ck-row.is-selected .fk-halo, [data-figure="${ID}"] svg .cn-onband .fk-halo,
[data-figure="${ID}"] svg .cn-gap-on .cn-band-row .fk-halo { stroke: var(--ck-band); }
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

// ------------------------------------------------------------------ the rungs' glyphs (kit parts, about 28 × 18)
const SEG_ANCHOR = { V: 'm2', D: 'mdsc', J: 'mastGranule' };    // ch03-vdj's segment tones and tile shapes
function glyph(kind, p) {
  const g = F.g(p, { class: 'cn-icon' });
  if (kind === 'tiles') {
    F.dnaRibbon(g, { x0: -14, x1: 14, y: 0, th: 5 });
    const t = (k) => F.segmentTone(SEG_ANCHOR[k], 'subject');
    F.tile(g, -8.5, 0, 5.6, 16, 1.6, t('V'));
    F.tile(g, 0, 0, 5.2, 10, 1.2, t('D'));
    F.tile(g, 8.5, 0, 6, 12.8, 3, t('J'));
  } else if (kind === 'genome') {
    // genes as blocks along a stretch of DNA
    const tone = F.segmentTone('healthy', 'subject');
    F.geneRow(g, { x: -13, y: 0, w: 26, h: 12, th: 5, over: 2, parts: [{ w: 1 }, { w: 5, tone }, { w: 2.5 }, { w: 4, tone, h: 9 }, { w: 2.5 }, { w: 6, tone }, { w: 1 }] });
  } else if (kind === 'antibody') {
    F.yPin(g, { x: 0, y: -1, ang: 90, size: 9, variant: 'antibody' });
  } else if (kind === 'keys') {
    // receptor keys of many shapes (the clone key, FIGURE-AUDIT §4 rule 13)
    F.cloneKey(g, { x: -11, y: 0, r: 4.6, shape: 'circle' });
    F.cloneKey(g, { x: 0, y: 0.8, r: 5.2, shape: 'triangle' });
    F.cloneKey(g, { x: 11.5, y: 0, r: 4.6, shape: 'square' });
  } else if (kind === 'cells') {
    [[-8, 3.5], [2, -4.5], [9, 4.5]].forEach(([x, y], i) => F.killerT(g, { x, y, r: 6.2, seed: 3 + i }));
  } else if (kind === 'tcell') {
    F.killerT(g, { x: 0, y: 0, r: 8.5, seed: 5 });
  }
  return g;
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
    const labCls = `cn-lab${small ? ' is-s' : ''} fk-halo`;
    const lh = small ? 16 : LH;

    const head = headline(ck, { x: G.m, y: G.headY, w: G.headW, text: FINDINGS[Math.max(0, step)], unit: UNIT, lines: G.headLines });

    // the gap (step 6): a flat band from the present rung to the possible rung, behind everything
    const gap = F.g(ck, { class: 'cn-gap' });
    F.el('rect', { x: G.AX, y: y(1e15), width: G.xR + 8 - G.AX, height: y(1e8) - y(1e15), 'data-fk-ground': '', style: { fill: C.band } }, gap);

    // the scale: a hairline at every power of ten, its power on the left, the named ones in words
    const scaleG = F.g(ck, { class: 'cn-scale' });
    for (let p = 0; p <= 16; p++) {
      const py = y(10 ** p);
      F.el('line', { class: 'ck-grid', x1: G.AX, x2: G.xR, y1: py, y2: py }, scaleG);
      F.el('line', { class: 'ck-axis', x1: G.AX - 5, x2: G.AX, y1: py, y2: py }, scaleG);
      const t = F.el('text', { class: 'cn-tick', x: G.AX - 12, y: py + 5, 'text-anchor': 'end', style: { fill: F.INK.type2 } }, scaleG);
      putRuns(t, `10${[...String(p)].map((d) => SUP[+d]).join('')}`, null, 'cn-tick');
      if (WORDS[p]) {
        if (G.words === 'side') F.text(scaleG, G.AX - 52, py + 4.5, WORDS[p], 'cn-word', { anchor: 'end', fill: F.INK.type2 });
        else F.text(scaleG, G.AX - 12, py + 19, WORDS[p], 'cn-word is-s', { anchor: 'end', fill: F.INK.type2 });
      }
    }
    F.el('line', { class: 'ck-axis', x1: G.AX, x2: G.AX, y1: G.YT - 10, y2: YB }, scaleG);

    // the rungs: one row each, placed at its value; the row's content has y = 0 on the rung
    const RH = 30;
    const R = rows(ck, {
      items: RUNGS, x0: G.AX + G.bar[0] - 1, x1: G.xR + 8, top: 0, rowH: RH, labelW: 0, labelPad: 0, label: () => '',
      ariaLabel: (r) => `${r.say}: ${r.label}`,
      name: 'Rungs of the ladder',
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
      const icon = glyph(r.icon, c);
      icon.setAttribute('transform', `translate(${G.IX} 0)`);
      const txt = F.g(c, { class: 'cn-txt' });
      // the value, then the name, as one phrase ("≈1.8 million heavy × light chain combinations …")
      const bottom = wrapRich(txt, { x: G.VX, y: 5, w: G.xR - G.VX, segs: [{ text: r.value, cls: 'cn-val' }, { text: r.label }], cls: labCls, lh, fill: F.INK.type }).bottom;
      // the row's band covers its words
      row.band.setAttribute('y', F.fx(RH / 2 - 15));
      row.band.setAttribute('height', F.fx(bottom + 21));
      recs[r.id] = { r, row, g: row.g, lo, hi, icon, txt, bottom };
    }
    // halos take the band's tone where the gap band lies under the words (step 6)
    recs.cells.g.classList.add('cn-band-row');
    recs.possible.g.classList.add('cn-band-row');

    // step 4: the climb from the combinations to the possible receptors
    const climb = F.g(ck, { class: 'cn-climb' });
    const c0 = y(1.8e6) - 5, c1 = y(1e15) + 0.5 * G.D;
    const climbLine = F.el('line', { x1: lane, x2: lane, y1: c0, y2: c1, 'stroke-linecap': 'round', style: { stroke: C.s1, strokeWidth: 2.2 } }, climb);
    const climbHead = F.el('path', { d: `M${F.fx(lane - 5)},${F.fx(c1 + 7)}L${F.fx(lane)},${F.fx(c1)}L${F.fx(lane + 5)},${F.fx(c1 + 7)}`, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', style: { stroke: C.s1, strokeWidth: 2.2 } }, climb);
    const climbText = wrapRich(climb, { x: bx1 + 8, y: y(10 ** 9.4) + 5, w: G.xR - bx1 - 8, segs: [{ text: CLIMB }], cls: labCls, lh, fill: F.INK.type }).el;

    // a block of text (first baseline 0, last h) set midway between the possible rung's words and the T-cell rung
    const between = (yy, h) => {
      const a = yy(1e15) + recs.possible.bottom + 28, b = yy(4e11) - 20 - h;
      return Math.max(a, Math.min(b, (yy(1e15) + yy(4e11)) / 2 - h / 2 + 6));
    };

    // step 5: the span from the T cells in a body to the possible receptors
    const ratio = F.g(ck, { class: 'cn-ratio' });
    {
      // from glyph to glyph: the T cells in a body up to the possible receptors
      const r0 = y(4e11) - 15, r1 = y(1e15) + 13, X = G.IX;
      const tip = (yy, d) => `M${F.fx(X - 4.5)},${F.fx(yy + d * 6)}L${F.fx(X)},${F.fx(yy)}L${F.fx(X + 4.5)},${F.fx(yy + d * 6)}`;
      F.el('path', { d: `M${F.fx(X)},${F.fx(r0)}V${F.fx(r1)}${tip(r1, 1)}${tip(r0, -1)}`, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', style: { stroke: C.s1, strokeWidth: 2.2 } }, ratio);
      const w = G.xR - G.VX;
      const probe = F.g(ratio);
      const nameB = wrapRich(probe, { x: G.VX, y: 0, w, segs: [{ text: RATIO }], cls: 'fk-name fk-halo', lh: 18, fill: F.INK.type });
      const noteB = wrapRich(probe, { x: G.VX, y: nameB.bottom + 20, w, segs: [{ text: WEIGHT }], cls: `fk-gloss fk-halo`, lh: 17, fill: F.INK.type });
      probe.setAttribute('transform', `translate(0 ${F.fx(between(y, noteB.bottom))})`);
    }

    // step 6: the model's estimate (a dashed rung at 10¹⁰ above the present rung) and the gap's name
    const ext = F.g(ck, { class: 'cn-ext cn-onband' });
    {
      const ye = y(MODEL.v);
      F.el('line', { x1: lane, x2: lane, y1: y(1e8) - 4, y2: ye, 'stroke-dasharray': '4 4', 'stroke-linecap': 'butt', style: { stroke: C.s1, strokeWidth: 2.2 } }, ext);
      F.el('line', { x1: bx0, x2: bx1, y1: ye, y2: ye, 'stroke-dasharray': '4 3', style: { stroke: C.s1, strokeWidth: 3 } }, ext);
      wrapRich(ext, { x: G.VX, y: ye + 5, w: G.xR - G.VX, segs: [{ text: MODEL.value, cls: 'cn-val is-light' }, { text: MODEL.label }], cls: labCls, lh, fill: F.INK.type });
    }
    const gapName = F.g(ck, { class: 'cn-gapname cn-onband' });
    {
      const w = G.xR - G.VX;
      const b = wrapRich(gapName, { x: G.VX, y: 0, w, segs: [{ text: GAP_NAME }], cls: 'fk-caps fk-halo', lh: 16, fill: C.s1 });
      gapName.setAttribute('transform', `translate(0 ${F.fx(between(y, b.bottom))})`);
    }

    // the foot: the sources
    sourceLine(ck, { x: G.m, y: YB + (small ? 40 : 44), w: L.w - 2 * G.m, text: SOURCE });

    // the details column (desktop)
    let panel = null;
    if (wide) {
      F.el('line', { x1: G.panel.x - 28, x2: G.panel.x - 28, y1: G.YT - 10, y2: YB, stroke: F.INK.frame, 'stroke-width': 1 }, ck);
      panel = F.g(ck, { class: 'cn-panel' });
    }

    el = { root, ck, R, recs, head, gap, climb, climbLine, climbHead, climbText, c0, c1, ratio, ext, gapName, panel, bx0, bx1 };
    if (selected) R.select(selected, { silent: true });
    showDetails();
  }

  // ---------------------------------------------------------------- details
  const srcParts = (keys) => keys.flatMap((k, i) => [i ? ' ' : '', cite(k), ` ${plain(SRC[k].text)}`]);
  function drawPanel(r) {
    const { panel } = el;
    panel.replaceChildren();
    if (!r) return;
    const { x, w } = G.panel;
    let y = G.YT + 4;
    F.text(panel, x, y, KIND[r.kind], 'fk-caps', { fill: F.INK.type2 });
    y += 30;
    y = wrapRich(panel, { x, y, w, segs: [{ text: r.card.title }], cls: 'fk-head', lh: 22, fill: F.INK.type }).bottom + 28;
    for (const ln of r.card.lines) y = wrapRich(panel, { x, y, w, segs: [{ text: ln }], cls: 'fk-gloss', lh: 18, fill: F.INK.type }).bottom + 26;
    if (r.card.note) y = wrapRich(panel, { x, y: y - 4, w, segs: [{ text: r.card.note }], cls: 'fk-note', lh: 16, fill: F.INK.type2 }).bottom + 26;
    sourceLine(panel, { x, y, w, text: srcParts(r.card.src) });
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
      ctx.gsap.set([rec.txt, rec.icon], { opacity: 1 });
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
    tl.to(rec.icon, { opacity: CTX_ICON, duration: F.DUR.fade, ease: F.EASE.fade }, at);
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
        tl.to(el.climb, { opacity: 0.3, duration: F.DUR.fade, ease: F.EASE.fade }, 0);
        rise(tl, 'cells', 0.1);
        F.fade(tl, el.ratio, 1, 0.6);
      },
    },
    {
      enter(tl) {
        F.fade(tl, [el.climb, el.ratio], 0, 0);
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
    svg: { interactive: true, label: 'A vertical log-scale ladder of counts, from 1 at the bottom to 10 to the 16th at the top. Tab to the rungs, use the arrow keys to move and Enter for each number’s details and source.' },
  });

  stepper = ctx.ui.stepper({
    steps: STEPS,
    reset,
    onChange(i) {
      step = i;
      el.head.set(FINDINGS[i]);
      el.ck.classList.toggle('cn-gap-on', i === STEPS.length - 1);
      el.R.setInteractive((r, k) => k <= i);
      if (selected && RUNGS.findIndex((r) => r.id === selected) > i) { selected = null; el.R.select(null, { silent: true }); }
      showDetails();
    },
  });

  return { destroy() { card.hide(); } };
}
