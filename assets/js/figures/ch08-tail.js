// ch08-tail — "The tail of the curve" (Figure 8.3)
//
// Simplified overall-survival curves for advanced melanoma: CheckMate 067 (ipilimumab, nivolumab,
// nivolumab + ipilimumab) plus a chemotherapy curve from an earlier trial. Monotone curves through
// the published percentages (dots, each named with its source on hover, tap or keyboard), a time
// marker (drag on the chart, or the slider) that reads every curve where it crosses it, a "100
// people" grid for the selected curve, a readout (published / approximate / no data), and a
// "long tail" band. Guided five-step tour, then free.
//
// A reference chart of the Focus chart style (FIGURE-AUDIT §4, Charts; docs/shared/chart.md): the
// finding top left, the series in SERIES order (ink, line style and weight together), names at the
// line ends, values on the marks, the smoothing footnote and the source line at the foot of the
// plate (§7.10). Captions are the draft's steps (ctx.steps).
import * as F from '../focus/index.js';
import { C, SERIES as INKS, MARK, scale, chartRoot, axis, line, marker, threshold, band, cursor, headline, textBlock, sourceLine } from './shared/chart.js';
import { unitGrid } from './shared/unit-grid.js';

const ID = 'ch08-tail';

// ------------------------------------------------------------------ data (verbatim from the draft)
// Months from randomization → % alive. `m: true` marks a median (50% by definition).
const SRC = {
  14: 'Robert 2011, NEJM',
  15: 'Wolchok 2017, NEJM (3-year analysis)',
  19: 'Larkin 2019, NEJM (5-year analysis)',
  7: 'Wolchok 2025, NEJM (10-year analysis)',
};
// Series order: the combination is the subject (series 1); chemotherapy, from another trial, is last and dotted.
const SERIES = [
  { id: 'chemo', label: 'Chemotherapy (earlier trial)', short: 'Chemotherapy', ...INKS[4], width: MARK.line.series, n: 252,
    pts: [[0, 100], [9.1, 50, 14, true], [12, 36.3, 14], [24, 17.9, 14], [36, 12.2, 14]],
    who: 'dacarbazine chemotherapy (earlier trial)' },
  { id: 'ipi', label: 'Ipilimumab', short: 'Ipilimumab', ...INKS[2], width: MARK.line.series + 0.2, n: 315,
    pts: [[0, 100], [19.9, 50, 7, true], [24, 45, 15], [36, 34, 15], [60, 26, 19], [90, 22, 7], [120, 19, 7]],
    who: 'ipilimumab' },
  { id: 'nivo', label: 'Nivolumab', short: 'Nivolumab', ...INKS[1], width: MARK.line.series + 0.2, n: 316,
    pts: [[0, 100], [24, 59, 15], [36, 52, 15], [36.9, 50, 7, true], [60, 44, 19], [90, 42, 7], [120, 37, 7]],
    who: 'nivolumab' },
  { id: 'combo', label: 'Nivolumab + ipilimumab', short: 'Nivolumab + ipilimumab', ...INKS[0], width: MARK.line.subject + 0.2, n: 314,
    pts: [[0, 100], [24, 64, 15], [36, 58, 15], [60, 52, 19], [71.9, 50, 7, true], [90, 48, 7], [120, 43, 7]],
    who: 'nivolumab + ipilimumab' },
];
const BY = Object.fromEntries(SERIES.map((s) => [s.id, s]));
const LIST = ['combo', 'nivo', 'ipi', 'chemo'];      // readout order, top to bottom
const FOOTNOTE = 'Simplified: smooth curves drawn through published survival percentages (dots), not the trials’ actual curves. Chemotherapy comes from a different, earlier trial, so compare with caution.';
const TAIL_NOTE = 'After year 3 the curves keep sloping down, but gently. Counting only deaths from melanoma, the ten-year figures are higher: 52%, 44% and 23%.';
const cite = (n) => ({ text: `[${n}]`, href: `#src-${n}`, label: `Source ${n}` });
const SOURCE = ['Sources: CheckMate 067 ', cite(15), cite(19), cite(7), '; chemotherapy ', cite(14), '.'];
// The one line each step's picture states (the captions carry the story).
const FINDINGS = [
  'Chemotherapy: 12 of 100 alive at three years',
  'Ipilimumab: about one in five alive at ten years',
  'Nivolumab plus ipilimumab: 43 of 100 alive at ten years',
  'After year three the curves slope down only gently',
  'After year three the curves slope down only gently',
];

// Step states: visible series, cursor time (years), grid series, long tail on.
const STEPS = [
  { show: ['chemo'], t: 3, sel: 'chemo', tail: false },
  { show: ['chemo', 'ipi'], t: 10, sel: 'ipi', tail: false },
  { show: ['chemo', 'ipi', 'nivo', 'combo'], t: 10, sel: 'combo', tail: false },
  { show: ['chemo', 'ipi', 'nivo', 'combo'], t: 3, sel: 'combo', tail: true },
  { show: ['chemo', 'ipi', 'nivo', 'combo'], t: 5, sel: 'combo', tail: true },
];

// ------------------------------------------------------------------ monotone interpolation
// Same Fritsch–Carlson tangents as chart.js pathD (affine-invariant), so readouts match the drawn curve.
function monotone(pts) {
  const n = pts.length;
  const dx = [], m = [];
  for (let i = 0; i < n - 1; i++) { dx[i] = pts[i + 1][0] - pts[i][0]; m[i] = (pts[i + 1][1] - pts[i][1]) / (dx[i] || 1e-9); }
  const t = new Array(n);
  t[0] = m[0]; t[n - 1] = m[n - 2];
  for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (m[i] === 0) { t[i] = 0; t[i + 1] = 0; continue; }
    const a = t[i] / m[i], b = t[i + 1] / m[i], s2 = a * a + b * b;
    if (s2 > 9) { const tau = 3 / Math.sqrt(s2); t[i] = tau * a * m[i]; t[i + 1] = tau * b * m[i]; }
  }
  return (x) => {
    if (x <= pts[0][0]) return pts[0][1];
    if (x > pts[n - 1][0] + 1e-9) return null;
    let i = 0;
    while (i < n - 2 && x > pts[i + 1][0]) i++;
    const h = dx[i], s = (x - pts[i][0]) / h;
    const h00 = 2 * s ** 3 - 3 * s ** 2 + 1, h10 = s ** 3 - 2 * s ** 2 + s, h01 = -2 * s ** 3 + 3 * s ** 2, h11 = s ** 3 - s ** 2;
    return h00 * pts[i][1] + h10 * h * t[i] + h01 * pts[i + 1][1] + h11 * h * t[i + 1];
  };
}
for (const s of SERIES) {
  s.yrs = s.pts.map(([mo, v, src, med]) => ({ x: mo / 12, mo, v, src, med: !!med }));
  s.f = monotone(s.yrs.map((p) => [p.x, p.v]));
  s.last = s.yrs[s.yrs.length - 1].x;
}

/** { v, status: 'start' | 'published' | 'approximate' | 'none', src } for series s at t years. */
function valueAt(s, t) {
  if (t > s.last + 1e-9) return { v: null, status: 'none' };
  if (t <= 1e-9) return { v: 100, status: 'start' };
  const hit = s.yrs.find((p) => Math.abs(p.x - t) < 1e-6 && p.src);
  if (hit) return { v: hit.v, status: 'published', src: hit.src };
  return { v: s.f(t), status: 'approximate' };
}
const yearsText = (t) => (t === 1 ? '1 year' : `${String(Math.round(t * 10) / 10)} years`);
const monthsText = (mo) => `${String(Math.round(mo * 10) / 10)} months`;

// ------------------------------------------------------------------ layouts
const LAYOUTS = {
  desktop: { w: 1152, h: 628 },
  tablet: { w: 600, h: 914 },
  compact: { w: 328, h: 954 },
};
// m: margin. X0–X1, Y0–Y1: the plot. panel: the 100-people readout. list: the per-curve readout. notes: the foot.
// tailNote: where the long-tail note stands: 'band' (in the band, beside the marker), a column box, or 'foot' (first
// in the foot; the footnote rises into its place while it is hidden). noteHome: the band side its name starts on.
const GEO = {
  desktop: { m: 36, headY: 50, headW: 760, headLines: 1, X0: 88, X1: 640, Y0: 124, Y1: 464, xLabels: true, wrapName: false,
    panel: { x: 860, y: 96, w: 256, size: 18, gap: 5 }, list: { x: 860, y: 462, w: 256, rowH: 30 },
    notes: { x: 36, y: 548, w: 740 }, tailNote: 'band', noteHome: 'right' },
  tablet: { m: 20, headY: 40, headW: 560, headLines: 1, X0: 64, X1: 430, Y0: 104, Y1: 404, xLabels: true, wrapName: true,
    panel: { x: 20, y: 492, w: 236, size: 17, gap: 5 }, list: { x: 284, y: 584, w: 296, rowH: 32 },
    notes: { x: 20, y: 852, w: 560 }, tailNote: { x: 284, y: 742, w: 296 }, noteHome: 'left' },
  compact: { m: 14, headY: 32, headW: 300, headLines: 2, X0: 56, X1: 228, Y0: 102, Y1: 342, xLabels: [0, 2, 4, 6, 8, 10], wrapName: true,
    panel: { x: 14, y: 548, w: 300, size: 13, gap: 2, cols: 20 }, list: { x: 14, y: 404, w: 300, rowH: 30 },
    notes: { x: 14, y: 772, w: 300 }, tailNote: 'foot', noteHome: 'left' },
};
// value-label slots round a marker crossing: [baseline offset from the dot, cost]; above first, then below
const VAL_SLOTS = [[-8, 0], [-11, 1], [-14, 2], [-17, 3], [-20, 4], [-23, 5], [-26, 6], [15, 2], [18, 3], [21, 4], [24, 5], [27, 6], [30, 7], [4, 6]];

const CSS = `
[data-figure="${ID}"] .tl-tailbtn[aria-pressed="true"] { background: var(--accent-soft); border-color: var(--accent); color: var(--ink); }
[data-figure="${ID}"] svg .tl-hit { fill: none; stroke: transparent; stroke-width: 16; pointer-events: stroke; cursor: pointer; }
[data-figure="${ID}"] svg .tl-curve-label { cursor: pointer; }
[data-figure="${ID}"] svg .tl-row { cursor: pointer; outline: none; }
[data-figure="${ID}"] svg .tl-row__band { fill: transparent; }
[data-figure="${ID}"] svg .tl-row:hover .tl-row__band { fill: var(--ck-hover); }
[data-figure="${ID}"] svg .tl-row[aria-pressed="true"] .tl-row__band { fill: var(--ck-band); }
[data-figure="${ID}"] svg .tl-row:focus-visible .tl-row__band { stroke: var(--stage-focus); stroke-width: 2; }
[data-figure="${ID}"] svg .tl-status { font-size: 12px; font-weight: 450; fill: var(--ck-ink-3); }
`;
function injectCSS() {
  if (document.getElementById(`${ID}-css`)) return;
  const s = document.createElement('style');
  s.id = `${ID}-css`;
  s.textContent = CSS;
  document.head.append(s);
}

export default async function mount(fig, ctx) {
  injectCSS();
  const { gsap } = ctx;

  // ---------------------------------------------------------------- state
  let G = GEO.desktop;
  let step = -1;
  let selected = 'combo';
  let shown = new Set(['chemo']);
  let tailUser = true;           // the free "Show the long tail" toggle (step 5)
  const tp = { t: 0 };           // cursor time (years), tweened by the stepper
  let curT = 0;
  let E = null;                  // drawn elements for the current layout (refilled by draw)
  let stepper = null;

  // ---------------------------------------------------------------- controls (under the stage)
  const slider = ctx.ui.slider({
    label: 'Time since starting treatment', min: 0, max: 10, step: 0.5, value: 0,
    format: (v) => yearsText(Number(v)), describe: (v) => yearsText(Number(v)),
    onInput: (v) => setTime(Number(v), 'slider'),
  });
  const tailBtn = ctx.ui.button({ label: 'Show the long tail', small: true, pressed: false, onClick: () => toggleTail() });
  const tailBtnEl = tailBtn.el;
  tailBtnEl.classList.add('tl-tailbtn');

  const names = F.namer(ctx);

  // ---------------------------------------------------------------- chart
  const keyLine = (p, s, x, y, w = 22) => F.el('line', { x1: x, x2: x + w, y1: y, y2: y, 'stroke-width': Math.min(3.4, s.width), 'stroke-linecap': s.id === 'chemo' ? 'round' : 'butt',
    'stroke-dasharray': s.dash ? (s.id === 'chemo' ? '0.5 4.5' : '7 4') : null, style: `stroke:${s.color}` }, p);

  function draw(root, L) {
    G = GEO[L.name];
    const compact = L.name === 'compact';
    const ck = chartRoot(root, { plate: true });
    const x = scale({ domain: [0, 10], range: [G.X0, G.X1] });
    const y = scale({ domain: [0, 100], range: [G.Y1, G.Y0] });
    E = { root, ck, x, y, series: {}, labels: {}, marks: {}, rows: {}, grids: {} };

    E.head = headline(ck, { x: G.m, y: G.headY, w: G.headW, text: FINDINGS[Math.max(0, step)], lines: G.headLines });

    // long-tail band (behind everything); outer group = stepper, inner group = reader toggle
    E.tailOuter = F.g(ck, { class: 'tl-tail' });
    E.tailInner = F.g(E.tailOuter);
    band(E.tailInner, { x0: x(3), x1: x(10), y0: G.Y0, y1: G.Y1 });

    axis(ck, { scale: y, orient: 'left', at: G.X0, ticks: [0, 20, 40, 60, 80, 100], format: (v) => `${v}%`, grid: [G.X0, G.X1], tickSize: 0, line: false, labelOffset: 10 });
    axis(ck, { scale: x, orient: 'bottom', at: G.Y1, ticks: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], labels: G.xLabels, tickSize: 4 });
    F.caps(ck, G.m, G.Y0 - 30, '% of patients alive');
    F.caps(ck, G.X0, G.Y1 + 44, 'Years since starting treatment');

    // median threshold
    threshold(ck, { y: y(50), x0: G.X0, x1: G.X1 + 8, color: C.ink3 });
    // its name stands at the line's end in the gutter, like a series name, clear of the marker's values
    if (G.wrapName) F.lines(ck, G.X1 + 12, y(50) - 30, ['half alive', '(median)'], 'fk-ctx', { lh: 14, fill: F.INK.type3 });
    else F.text(ck, G.X1 + 12, y(50) + 4, 'half alive (median)', 'fk-ctx', { fill: F.INK.type3 });

    // cursor (pointer/touch on the chart; the HTML slider is the keyboard control)
    E.cursor = cursor(ctx, ck, { scale: x, step: 0.5, value: 0, y0: G.Y0, y1: G.Y1, label: 'Time marker', format: yearsText,
      onMove: (v, { source }) => { if (source !== 'api') setTime(v, 'chart'); } });
    E.cursor.el.setAttribute('tabindex', '-1');
    E.cursor.el.setAttribute('aria-hidden', 'true');
    E.grip = F.g(ck, { class: 'tl-grip', 'pointer-events': 'none' });
    F.el('path', { d: 'M-6,-11H6V-5L0,1L-6,-5Z', fill: F.INK.type }, E.grip);
    E.when = F.text(ck, 0, G.Y0 - 17, '', 'ck-val is-strong fk-halo', { anchor: 'middle', attrs: { 'pointer-events': 'none' } });

    // the long tail's name (and, on the desktop, its note) sits in the band above the curves, on whichever side of
    // the band the time marker is not
    E.noteG = F.g(E.tailInner, { class: 'tl-note' });
    F.text(E.noteG, 0, G.Y0 + 22, 'The long tail', 'fk-caps fk-halo', { fill: F.INK.type });
    {
      const bx0 = x(3) + 12, bx1 = x(10) - 12;
      if (G.tailNote === 'band') textBlock(E.noteG, { x: 0, y: G.Y0 + 42, w: Math.floor((bx1 - bx0 - 12) / 2), text: TAIL_NOTE, className: 'fk-gloss fk-halo', lh: 17 });
      let bb = null;
      try { bb = E.noteG.getBBox(); } catch { /* not rendered */ }
      const nw = bb && bb.width ? bb.width : 100;
      E.note = { left: bx0, right: bx1 - nw, w: nw, y0: bb ? bb.y : G.Y0 + 10, y1: bb ? bb.y + bb.height : G.Y0 + 26, side: null };
    }

    // series
    for (const s of SERIES) {
      const sg = F.g(ck, { class: `tl-series tl-${s.id}` });
      const pts = s.yrs.map((p) => [x(p.x), y(p.v)]);
      const ln = line(sg, pts, { curve: 'monotone', color: s.color, width: s.width, dash: s.dash || undefined, drawIn: true });
      const hit = F.el('path', { class: 'tl-hit', d: ln.d }, sg);
      ctx.on(hit, 'click', () => select(s.id));
      const dots = F.g(sg, { class: 'tl-dots' });
      for (const p of s.yrs) {
        if (!p.src) continue;
        const dot = marker(dots, { x: x(p.x), y: y(p.v), r: s.id === 'combo' ? MARK.point.published + 0.8 : MARK.point.published, color: s.color });
        const gloss = [
          p.med ? `Median survival: ${monthsText(p.mo)}, when half of the patients were alive` : `${yearsText(p.x)} (${monthsText(p.mo)}): ${p.v}% alive`,
          `Published value · ${SRC[p.src]} [${p.src}]`,
        ];
        if (s.id === 'ipi' && p.src === 15) gloss.push('By this analysis, 43% of the ipilimumab group had received a PD-1 blocker.');
        if (p.mo === 90) gloss.push('7.5-year survival, as reported in its introduction');
        names.add(dot, { kind: `dot-${s.id}`, name: s.label, gloss: gloss.flatMap((l) => F.wrap(l, compact ? 40 : 64)), pad: 8 });
      }
      E.series[s.id] = { g: sg, ln, dots, hit };
    }

    // direct labels at the line ends; chemotherapy's sits at its last point
    const ends = ['combo', 'nivo', 'ipi'].map((id) => ({ id, y: y(BY[id].f(10)) + 5, h: G.wrapName && id === 'combo' ? 32 : 18 }));
    ends.sort((a, b) => a.y - b.y);
    for (let i = 1; i < ends.length; i++) {
      const need = (ends[i - 1].h + ends[i].h) / 2 + 2;
      if (ends[i].y - ends[i - 1].y < need) ends[i].y = ends[i - 1].y + need;
    }
    if (G.wrapName) { const c = ends.find((e) => e.id === 'combo'); c.y -= 8; }
    for (const e of ends) {
      const s = BY[e.id];
      const lg = F.g(ck, { class: 'tl-curve-label', role: 'presentation' });
      const text = G.wrapName && e.id === 'combo' ? ['Nivolumab +', 'ipilimumab'] : [s.short];
      const cls = e.id === 'combo' ? 'fk-name' : 'fk-gloss';
      F.lines(lg, G.X1 + 12, e.y - (text.length - 1) * 8, text, cls, { lh: 16, fill: e.id === 'combo' ? C.s1 : F.INK.type });
      ctx.on(lg, 'click', () => select(e.id));
      E.labels[e.id] = lg;
    }
    {
      const s = BY.chemo, last = s.yrs[s.yrs.length - 1];
      const lg = F.g(ck, { class: 'tl-curve-label' });
      const lx = x(last.x) + 10, ly = y(last.v) + 5;
      F.text(lg, lx, ly, compact ? s.short : s.label, 'fk-gloss fk-halo');
      F.text(lg, lx, ly + 16, compact ? 'earlier trial; no data after year 3' : 'no data after year 3', 'fk-ctx fk-halo', { fill: F.INK.type3 });
      ctx.on(lg, 'click', () => select('chemo'));
      E.labels.chemo = lg;
    }

    // where the time marker crosses each curve: a dot and the value
    E.crossG = F.g(ck, { class: 'tl-cross', 'pointer-events': 'none' });
    for (const s of SERIES) {
      const mg = F.g(E.crossG);
      const dot = F.el('circle', { r: 5.2, style: `fill:${C.surface};stroke:${s.color};stroke-width:2.2` }, mg);
      const val = F.text(mg, 0, 0, '', 'ck-val fk-halo is-strong');
      E.marks[s.id] = { g: mg, dot, val };
    }

    // ---- the 100-people readout
    const P = G.panel;
    const cols = P.cols || 10;                       // the phone sets the 100 people as five rows of twenty, at full width
    const span = Math.ceil(100 / cols) * (P.size + P.gap) - P.gap;
    E.whenCaps = F.caps(ck, P.x, P.y, '');
    E.big = F.text(ck, P.x, P.y + 44, '', 'fk-read');
    E.bigTail = F.text(ck, P.x, P.y + 44, '', 'fk-name');
    E.bigNote = F.text(ck, P.x, P.y + 44, '', 'fk-gloss', { fill: F.INK.type2 });
    E.whoG = F.g(ck);
    E.who = textBlock(E.whoG, { x: P.x + 30, y: P.y + 66.5, w: P.w - 30, text: '', className: 'ck-unit', lh: 16, max: 2 });
    E.whoKey = F.g(E.whoG);
    E.gridBox = F.g(ck, { transform: `translate(${P.x} ${P.y + 96})`, role: 'img' });
    for (const s of SERIES) {
      const gg = F.g(E.gridBox, { display: 'none' });
      E.grids[s.id] = unitGrid(gg, { count: 100, cols, size: P.size, gap: P.gap, shape: 'person', color: s.color, state: 'filled' });
      E.grids[s.id].host = gg;
    }
    F.text(ck, P.x, P.y + 96 + span + 20, 'Filled figure = alive · outline = had died', 'fk-ctx', { fill: F.INK.type3 });

    // ---- the per-curve readout: one row per curve shown; a row selects its curve for the grid
    const Ls = G.list;
    E.listG = F.g(ck, { class: 'tl-list', role: 'group', 'aria-label': 'Survival at the time marker' });
    LIST.forEach((id, k) => {
      const s = BY[id];
      // the row is a button; its status, which can hold a source link, stands beside it in the wrap, not inside it
      const wrap = F.g(E.listG, { class: 'tl-rowwrap' });
      const rg = F.g(wrap, { class: 'tl-row', role: 'button', tabindex: 0, 'aria-pressed': 'false', 'data-id': id });
      F.el('rect', { class: 'tl-row__band', x: Ls.x - 8, y: 0, width: Ls.w + 16, height: Ls.rowH, 'data-fk-ground': '' }, rg);
      // one line per curve: key, name, then the value and its source (or "no data") at the right
      const by = Ls.rowH / 2 + 4.5;
      keyLine(rg, s, Ls.x, Ls.rowH / 2);
      const nm = F.text(rg, Ls.x + 32, by, s.label, 'fk-gloss', { fill: F.INK.type });
      try { if (nm.getComputedTextLength() > Ls.w - 32 - 72) nm.textContent = s.short; } catch { /* not rendered */ }
      const val = F.text(rg, Ls.x + Ls.w, by, '', 'ck-val is-strong', { anchor: 'end' });
      const status = F.el('text', { class: 'tl-status', x: Ls.x + Ls.w, y: by, 'text-anchor': 'end' }, wrap);
      ctx.on(rg, 'click', () => select(id));
      ctx.on(status, 'click', (ev) => { if (!ev.target.closest('a')) select(id); });
      ctx.on(rg, 'keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); select(id); } });
      E.rows[id] = { g: rg, wrap, val, status, k };
    });

    // ---- the long-tail note where the band has no room for it, then the smoothing footnote and the sources
    // On the tablet the note stands in the right column under the readout; on the phone it leads the foot, and the
    // footnote and sources rise into its place while it is hidden (outer group = stepper, inner = reader toggle).
    const N = G.notes;
    E.tailFoot = null; E.tailFootOuter = null; E.footOuter = null; E.footInner = null; E.footShift = 0;
    let footG = ck, fy = N.y;
    if (G.tailNote !== 'band') {
      const T = G.tailNote === 'foot' ? N : G.tailNote;
      E.tailFootOuter = F.g(ck);
      E.tailFoot = F.g(E.tailFootOuter);
      F.caps(E.tailFoot, T.x, T.y, 'The long tail', { fill: F.INK.type });
      const tb = textBlock(E.tailFoot, { x: T.x, y: T.y + 21, w: T.w, text: TAIL_NOTE, className: 'fk-gloss', lh: 17 });
      if (G.tailNote === 'foot') {
        fy = tb.bottom + 34;
        E.footShift = fy - N.y;
        E.footOuter = F.g(ck);
        E.footInner = F.g(E.footOuter);
        footG = E.footInner;
      }
    }
    const foot = textBlock(footG, { x: N.x, y: fy, w: N.w, text: FOOTNOTE, className: 'ck-src', fill: F.INK.type2, lh: 16 });
    sourceLine(footG, { x: N.x, y: foot.bottom + 22, w: N.w, text: SOURCE });

    paintTail();
    setTime(curT, 'draw');
  }

  // ---------------------------------------------------------------- readouts
  function setTime(t, source = 'step') {
    curT = Math.max(0, Math.min(10, t));
    const snapped = Math.round(curT * 2) / 2;
    if (source !== 'slider') slider.set(snapped, { silent: true });
    if (!E) return;
    const { x, y } = E;
    E.cursor.set(curT, { silent: true });
    const cx = x(curT);
    E.grip.setAttribute('transform', `translate(${F.fx(cx)} ${G.Y0})`);
    E.when.setAttribute('x', F.fx(Math.max(G.X0 + 22, Math.min(G.X1 - 6, cx))));
    E.when.textContent = snapped === 0 ? 'start' : yearsText(snapped);

    placeNote(cx, source);

    // crossings: a dot on each shown curve, its value beside it where no curve, label or note is in the way
    const labs = [];
    for (const q of SERIES) {
      const m = E.marks[q.id];
      const rq = valueAt(q, curT);
      const on = shown.has(q.id) && rq.v != null;
      m.g.setAttribute('display', on ? 'inline' : 'none');
      if (!on) {                       // a hidden mark keeps nothing of where it last stood
        m.dot.removeAttribute('cx'); m.dot.removeAttribute('cy');
        m.val.textContent = '';
        m.val.setAttribute('x', 0); m.val.setAttribute('y', 0);
        m.val.removeAttribute('display'); m.val.removeAttribute('text-anchor');
        continue;
      }
      const py = y(rq.v);
      m.dot.setAttribute('cx', F.fx(cx)); m.dot.setAttribute('cy', F.fx(py));
      const rv = valueAt(q, snapped);
      m.val.textContent = `${Math.round(rv.v ?? rq.v)}%`;
      labs.push({ id: q.id, m, py, v: Math.round(rv.v ?? rq.v) });
    }
    placeValues(labs, cx);

    // the 100 people of the selected curve
    const s = BY[selected];
    const r = valueAt(s, snapped);
    const n = r.v == null ? null : Math.round(r.v);
    for (const q of SERIES) {
      const Gq = E.grids[q.id];
      const rq = valueAt(q, snapped);
      const nq = rq.v == null ? null : Math.round(rq.v);
      Gq.setStates((u) => (nq == null ? 'dim' : u.i < nq ? 'filled' : 'outline'), { duration: 0 });
      Gq.host.setAttribute('display', q.id === selected ? 'inline' : 'none');
    }
    E.gridBox.setAttribute('aria-label', n == null ? `No data for ${s.who} at this time` : `${n} of 100 people treated with ${s.who} alive`);
    const when = snapped === 0 ? 'At the start' : `At ${yearsText(snapped)}`;
    const P = G.panel;
    E.whenCaps.textContent = n == null ? when : snapped === 0 ? `${when}, all` : `${when}, about`;
    // no data: the two lines of words alone, no big number
    E.big.textContent = n == null ? '' : String(n);
    let bw = 0;
    if (n != null) {
      try { bw = E.big.getComputedTextLength(); } catch { /* not rendered */ }
      bw = (bw || E.big.textContent.length * 22) + 10;
    }
    E.bigTail.setAttribute('x', F.fx(P.x + bw));
    E.bigTail.setAttribute('y', n == null ? P.y + 44 - 17 : P.y + 44);
    E.bigTail.textContent = n == null ? `No data for ${s.short.toLowerCase()}` : 'of 100 alive';
    E.bigNote.setAttribute('x', F.fx(P.x + bw));
    E.bigNote.textContent = n == null ? 'its trial reported up to year 3' : '';
    if (E.whoFor !== s.id) {
      E.whoFor = s.id;
      E.whoKey.replaceChildren();
      keyLine(E.whoKey, s, P.x, P.y + 62);
      E.who.set(`100 people on ${s.who}`);
    }

    // the per-curve readout
    let k = 0;
    for (const id of LIST) {
      const q = BY[id];
      const row = E.rows[id];
      const on = shown.has(id);
      row.wrap.setAttribute('display', on ? 'inline' : 'none');
      row.wrap.setAttribute('transform', `translate(0 ${G.list.y + (on ? k++ : 0) * G.list.rowH})`);
      row.g.setAttribute('aria-pressed', String(on && id === selected));
      const rv = valueAt(q, snapped);
      // published: the value and its source; approximate: "≈" before the value; past the curve's end: "no data"
      row.val.textContent = rv.v == null ? '' : `${rv.status === 'approximate' ? '≈' : ''}${Math.round(rv.v)}%`;
      row.status.replaceChildren();
      if (rv.status === 'published') {
        const a = F.el('a', { href: `#src-${rv.src}`, class: 'ck-link', 'aria-label': `Source ${rv.src}` }, row.status);
        F.el('tspan', { text: `[${rv.src}]` }, a);
      } else if (rv.status === 'none') row.status.textContent = 'no data';
      let sw = 0;
      try { sw = row.status.textContent ? row.status.getComputedTextLength() : 0; } catch { /* not rendered */ }
      row.val.setAttribute('x', F.fx(G.list.x + G.list.w - (sw ? sw + 5 : 0)));
      row.g.setAttribute('aria-label', `${q.label}: ${rv.v == null ? 'no data' : `${Math.round(rv.v)}% alive, ${rv.status === 'published' ? 'published value' : rv.status}`}. Show in the 100-people grid.`);
    }
  }

  // The band's name (and the desktop note) keeps off the time marker. A guided step puts it by where its marker
  // comes to rest; a reader's drag moves it to the other side only when the marker reaches it.
  function placeNote(cx, source) {
    const N = E.note;
    const at = (side) => (side === 'left' ? N.left : N.right);
    const inside = (side, px) => px >= at(side) - 10 && px <= at(side) + N.w + 10;
    const other = (side) => (side === 'left' ? 'right' : 'left');
    let side = N.side;
    if (source === 'step' || !side) {
      const px = step >= 0 && source === 'step' ? E.x(STEPS[step].t) : cx;
      side = inside(G.noteHome, px) ? other(G.noteHome) : G.noteHome;
    } else if (inside(side, cx) && !inside(other(side), cx)) side = other(side);
    if (side !== N.side) { N.side = side; E.noteG.setAttribute('transform', `translate(${F.fx(at(side))} 0)`); }
  }
  const noteOn = () => step >= 0 && STEPS[step].tail && tailUser;

  // Each value label takes the free slot nearest its dot: above it, then below, on the marker's open side, then the
  // other; a slot is free when no curve, other value, curve name or band note crosses it. The subject goes first.
  function placeValues(labs, cx) {
    const { y } = E;
    const prefLeft = cx > G.X1 - 46;
    const curves = SERIES.filter((q) => shown.has(q.id));
    const toT = (px) => ((px - G.X0) / (G.X1 - G.X0)) * 10;
    const box = (el) => { try { const b = el.getBBox(); return b.width ? { x0: b.x, x1: b.x + b.width, y0: b.y, y1: b.y + b.height } : null; } catch { return null; } };
    const blocks = [];
    if (shown.has('chemo')) { E.chemoBox ??= box(E.labels.chemo); if (E.chemoBox) blocks.push(E.chemoBox); }
    if (noteOn() && E.note.side) { const nx = E.note[E.note.side]; blocks.push({ x0: nx, x1: nx + E.note.w, y0: E.note.y0, y1: E.note.y1 }); }
    // 30 for each curve that comes within its stroke and halo of the box, plus 8 for each step it runs through the
    // figures themselves: a curve grazing a value's edge costs little, one through its digits a lot
    const crosses = (b) => {
      let c = 0;
      for (const q of curves) {
        let hit = 0;
        for (let px = b.x0; px <= b.x1 + 0.1; px += 3) {
          const t = toT(px);
          const v = t < 0 ? null : q.f(t);
          if (v == null) continue;
          const py = y(v);
          if (py >= b.y0 + 1 && py <= b.y1 - 1) hit += 8;
          else if (py >= b.y0 - 4.5 && py <= b.y1 + 4.5) hit += 1;
        }
        if (hit) c += 30 + hit;
      }
      return c;
    };
    const meets = (a, b, pad) => a.x0 < b.x1 + pad && b.x0 < a.x1 + pad && a.y0 < b.y1 + pad && b.y0 < a.y1 + pad;
    const placed = [];
    labs.sort((a, b) => LIST.indexOf(a.id) - LIST.indexOf(b.id));
    for (const l of labs) {
      // curves that read the same value at the same point share one label (all 100% at the start)
      const dup = labs.some((o) => o !== l && LIST.indexOf(o.id) < LIST.indexOf(l.id) && o.v === l.v && Math.abs(o.py - l.py) < 3);
      l.m.val.setAttribute('display', dup ? 'none' : 'inline');
      if (dup) continue;
      let w = 0;
      try { w = l.m.val.getComputedTextLength(); } catch { /* not rendered */ }
      w = w || l.m.val.textContent.length * 8;
      let best = null;
      for (const left of [prefLeft, !prefLeft]) {
        for (const [dy, cost0] of VAL_SLOTS) {
          const by = l.py + dy;
          const x0 = left ? cx - 10 - w : cx + 10;
          const b = { x0, x1: x0 + w, y0: by - 10, y1: by + 1 };
          let cost = cost0 + (left === prefLeft ? 0 : 4) + crosses(b);
          if (b.x0 < G.X0 + 4 || b.x1 > G.X1 + 2 || b.y0 < G.Y0 - 6 || b.y1 > G.Y1 - 2) cost += 1000;
          for (const p of placed) if (meets(b, p, 3)) cost += 400;   // values never overlap; a curve may pass under a halo
          for (const o of blocks) if (meets(b, o, 4)) cost += 200;
          // a value level with another curve's crossing would read as that curve's
          for (const o of labs) if (o !== l && o.py > b.y0 - 6 && o.py < b.y1 + 6) cost += 60;
          if (!best || cost < best.cost) best = { cost, b, by, left };
        }
      }
      placed.push(best.b);
      l.m.val.setAttribute('x', F.fx(best.left ? cx - 10 : cx + 10));
      l.m.val.setAttribute('y', F.fx(best.by));
      l.m.val.setAttribute('text-anchor', best.left ? 'end' : 'start');
    }
  }

  function select(id) {
    if (!shown.has(id)) return;
    selected = id;
    setTime(curT, 'select');
    ctx.announce(`${BY[id].label} shown in the 100-people grid.`);
  }

  // ---------------------------------------------------------------- long tail (free toggle)
  function paintTail() {
    const stepOn = step >= 0 && STEPS[step].tail;
    const on = stepOn && tailUser;
    tailBtnEl.setAttribute('aria-pressed', String(on));
    tailBtnEl.disabled = step < STEPS.length - 1;
    const lab = tailBtnEl.querySelector('.btn__text') || tailBtnEl;
    lab.textContent = on ? 'Hide the long tail' : 'Show the long tail';
  }
  function toggleTail() {
    if (step !== STEPS.length - 1) return;
    tailUser = !tailUser;
    const els = [E.tailInner, E.tailFoot].filter(Boolean);
    const fy = tailUser ? 0 : -E.footShift;
    if (ctx.reducedMotion || !ctx.visible) {
      F.setAlpha(els, tailUser ? 1 : 0);
      if (E.footInner) gsap.set(E.footInner, { y: fy });
    } else {
      gsap.to(els, { autoAlpha: tailUser ? 1 : 0, duration: F.DUR.fade, ease: F.EASE.fade, overwrite: 'auto' });
      if (E.footInner) gsap.to(E.footInner, { y: fy, duration: F.DUR.fade, ease: F.EASE.fade, overwrite: 'auto' });
    }
    paintTail();
    setTime(curT, 'select');
  }

  // ---------------------------------------------------------------- stepper
  function reset() {
    for (const s of SERIES) {
      const e = E.series[s.id];
      F.setAlpha(e.g, 0);
      F.setAlpha(e.dots, 0);
      F.setAlpha(E.labels[s.id], 0);
    }
    F.setAlpha([E.tailOuter, E.tailFootOuter].filter(Boolean), 0);
    F.setAlpha([E.tailInner, E.tailFoot].filter(Boolean), 1);
    if (E.footOuter) { gsap.set(E.footOuter, { y: -E.footShift }); gsap.set(E.footInner, { y: 0 }); }
    tp.t = 0;
  }
  const reveal = (tl, id, at, dur = 1.5) => {
    const e = E.series[id];
    F.fade(tl, e.g, 1, at, F.DUR.quick);
    e.ln.drawIn({ tl, at, duration: dur });
    F.fade(tl, e.dots, 1, at + dur * 0.55);
    F.fade(tl, E.labels[id], 1, at + dur * 0.8);
  };
  const moveCursor = (tl, from, to, at, dur) => {
    tl.fromTo(tp, { t: from }, { t: to, duration: dur, ease: 'so.inOut', onUpdate: () => setTime(tp.t, 'step') }, at);
  };
  const stepDefs = [
    { enter(tl) { reveal(tl, 'chemo', 0, 1.4); moveCursor(tl, 0, 3, 0.1, 1.4); } },
    { enter(tl) {
      tl.to(E.series.chemo.g, { opacity: 0.6, duration: F.DUR.fade, ease: F.EASE.fade }, 0);
      reveal(tl, 'ipi', 0.2, 1.8); moveCursor(tl, 3, 10, 0.25, 1.8);
    } },
    { enter(tl) { reveal(tl, 'nivo', 0, 1.6); reveal(tl, 'combo', 0.25, 1.6); moveCursor(tl, 10, 10, 0, 0.1); } },
    { enter(tl) {
      F.fade(tl, [E.tailOuter, E.tailFootOuter].filter(Boolean), 1, 0, 0.7);
      if (E.footOuter) tl.fromTo(E.footOuter, { y: -E.footShift }, { y: 0, duration: 0.7, ease: F.EASE.fade }, 0);
      moveCursor(tl, 10, 3, 0.1, 1.2);
    } },
    { enter(tl) { moveCursor(tl, 3, 5, 0, 0.8); } },
  ];

  function onStep(i) {
    step = i;
    const st = STEPS[i];
    shown = new Set(st.show);
    selected = st.sel;
    E.head.set(FINDINGS[i]);
    if (i < STEPS.length - 1 && !tailUser) {
      tailUser = true;
      F.setAlpha([E.tailInner, E.tailFoot].filter(Boolean), 1);
      if (E.footInner) gsap.set(E.footInner, { y: 0 });
    }
    paintTail();
    setTime(tp.t, 'step');
    names.syncAfter(stepper);
  }

  // ---------------------------------------------------------------- lifecycle
  await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    draw,
    onLayout: () => stepper?.rebuild(),
    svg: { interactive: true, label: 'Survival curves: percent of patients alive over ten years for chemotherapy, ipilimumab, nivolumab, and nivolumab plus ipilimumab. Use the time slider under the chart to read values.' },
  });

  stepper = ctx.ui.stepper({ steps: stepDefs, reset, onChange: (i) => onStep(i) });
  paintTail();

  return { destroy() {} };
}
