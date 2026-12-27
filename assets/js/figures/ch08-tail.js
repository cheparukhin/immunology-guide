// ch08-tail — "The tail of the curve" (Figure 8.3)
//
// Simplified overall-survival curves for advanced melanoma: CheckMate 067 (ipilimumab, nivolumab,
// nivolumab + ipilimumab) plus a chemotherapy curve from an earlier trial. Monotone curves through
// the published percentages (dots, each named with its source on hover, tap or keyboard), a time
// marker (drag on the chart, or the slider) that reads every curve where it crosses it, a "100
// people" grid for the selected curve, a readout (published / read off / no data), and a
// "long tail" band. Guided five-step tour, then free.
//
// Published or read off: a dot is a published value. The marker rings each curve where it crosses it: a ring
// round a dot stands on a published value (bold), an empty ring reads the drawn curve between two of them
// (lighter, with "≈"). A median is a tick on the 50% line, at the time when half were alive.
//
// Where the two nivolumab arms run together (the first year), their dots and rings are the two halves of
// one: the combination's on the left, nivolumab's on the right, each at its own height.
//
// A reference chart of the Focus chart style (FIGURE-AUDIT §4, Charts; docs/shared/chart.md): the
// finding top left, the series in SERIES order (ink, line style and weight together), names at the
// line ends, values on the marks, the smoothing footnote and the source line at the foot of the
// plate (§7.10). Captions are the draft's steps (ctx.steps).
import * as F from '../focus/index.js';
import { C, SERIES as INKS, MARK, scale, chartRoot, axis, line, marker, threshold, band, cursor, headline, textBlock, sourceLine } from './shared/chart.js';

const ID = 'ch08-tail';

// ------------------------------------------------------------------ data (verbatim from the draft)
// Months from randomization → % alive, with the source. 'median': 50% by definition, on the curve; 'tick': a median
// that is marked on the 50% line only, since the curve is held by the rounded percentage published beside it.
const SRC = {
  14: 'Robert 2011, NEJM',
  15: 'Wolchok 2017, NEJM (3-year analysis)',
  19: 'Larkin 2019, NEJM (5-year analysis)',
  7: 'Wolchok 2025, NEJM (10-year analysis)',
  59: 'EMA, Opdivo product information (7.5-year analysis)',
  60: 'Maio 2015, J Clin Oncol (5-year analysis)',
};
// Series order: the combination is the subject (series 1); chemotherapy, from another trial, is last and dotted.
const SERIES = [
  { id: 'chemo', label: 'Chemotherapy (earlier trial)', short: 'Chemotherapy', ...INKS[4], width: MARK.line.series, n: 252,
    pts: [[0, 100], [9.1, 50, 14, 'median'], [12, 36.3, 14], [24, 17.9, 14], [36, 12.2, 14], [48, 9.7, 60], [60, 8.8, 60]],
    who: 'dacarbazine chemotherapy (earlier trial)' },
  { id: 'ipi', label: 'Ipilimumab', short: 'Ipilimumab', ...INKS[2], width: MARK.line.series + 0.2, n: 315,
    pts: [[0, 100], [12, 67, 59], [19.9, 50, 7, 'median'], [24, 45, 15], [36, 34, 15], [60, 26, 19], [90, 22, 7], [120, 19, 7]],
    who: 'ipilimumab' },
  { id: 'nivo', label: 'Nivolumab', short: 'Nivolumab', ...INKS[1], width: MARK.line.series, n: 316,
    pts: [[0, 100], [12, 74, 59], [24, 59, 15], [36, 52, 15], [36.9, 50, 7, 'tick'], [60, 44, 19], [90, 42, 7], [120, 37, 7]],
    who: 'nivolumab' },
  { id: 'combo', label: 'Nivolumab + ipilimumab', short: 'Nivolumab + ipilimumab', ...INKS[0], width: MARK.line.subject + 0.5, n: 314,
    pts: [[0, 100], [12, 73, 59], [24, 64, 15], [36, 58, 15], [60, 52, 19], [71.9, 50, 7, 'median'], [90, 48, 7], [120, 43, 7]],
    who: 'nivolumab + ipilimumab' },
];
const BY = Object.fromEntries(SERIES.map((s) => [s.id, s]));
const LIST = ['combo', 'nivo', 'ipi', 'chemo'];      // readout order, top to bottom
const DRAW = ['chemo', 'ipi', 'combo', 'nivo'];      // drawing order: the thin nivolumab line over the thick one it runs with
const FOOTNOTE = 'Simplified: smooth curves drawn through published survival percentages (dots), not the trials’ actual curves. Chemotherapy comes from a different, earlier trial, so compare with caution.';
const TAIL_NOTE = 'After year 3 the curves keep sloping down, but gently. Counting only deaths from melanoma, the ten-year figures are higher: 52%, 44% and 23%.';
const cite = (n) => ({ text: `[${n}]`, href: `#src-${n}`, label: `Source ${n}` });
const SOURCE = ['Sources: CheckMate 067 ', cite(15), cite(19), cite(7), cite(59), '; chemotherapy ', cite(14), cite(60), '.'];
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
  s.yrs = s.pts.map(([mo, v, src, med]) => ({ x: mo / 12, mo, v, src, med: !!med, off: med === 'tick' }));
  s.path = s.yrs.filter((p) => !p.off);              // what the curve is drawn through
  s.f = monotone(s.path.map((p) => [p.x, p.v]));
  s.last = s.yrs[s.yrs.length - 1].x;
}

// Two dots at one time and a point or so apart: the halves of one dot (side −1 the left half, 1 the right).
for (const p of BY.combo.yrs) {
  const q = !p.med && p.src && BY.nivo.yrs.find((o) => !o.med && o.src && o.mo === p.mo);
  if (q && Math.abs(q.v - p.v) <= 1.5) { p.side = -1; q.side = 1; p.twin = q; q.twin = p; }
}

/** { v, status: 'start' | 'published' | 'approximate' | 'none', src } for series s at t years. */
function valueAt(s, t) {
  if (t > s.last + 1e-9) return { v: null, status: 'none' };
  if (t <= 1e-9) return { v: 100, status: 'start' };
  const hit = s.yrs.find((p) => Math.abs(p.x - t) < 1e-6 && p.src && !p.med);
  if (hit) return { v: hit.v, status: 'published', src: hit.src };
  return { v: s.f(t), status: 'approximate' };
}
const yearsText = (t) => (t === 1 ? '1 year' : `${String(Math.round(t * 10) / 10)} years`);
const monthsText = (mo) => `${String(Math.round(mo * 10) / 10)} months`;

// ------------------------------------------------------------------ layouts
const LAYOUTS = {
  desktop: { w: 1152, h: 628 },
  tablet: { w: 600, h: 914 },
  compact: { w: 328, h: 944 },
};
// m: margin. X0–X1, Y0–Y1: the plot; tick: how far the labels of the y axis stand off it (a value may stand there).
// panel: the 100-people readout. list: the per-curve readout, rows or (cols) cells. key: the signs under the plot. notes:
// the foot. tailNote: where the long-tail note stands: 'band' (in the band, beside the marker), a column box, or 'foot'
// (first in the foot; the footnote rises into its place by half while it is hidden, so that no wide band stays empty).
// noteHome: the band side its name starts on.
const GEO = {
  desktop: { m: 36, headY: 50, headW: 760, headLines: 1, X0: 92, X1: 738, Y0: 120, Y1: 464, tick: 22, unit: '%', xLabels: true,
    panel: { x: 866, y: 96, w: 250, size: 18, gap: 5 }, list: { x: 866, y: 462, w: 250, rowH: 30 }, key: { x1: 738, y: 508 },
    notes: { x: 36, y: 550, w: 702 }, tailNote: 'band', noteHome: 'right', ring: 6.6 },
  tablet: { m: 20, headY: 40, headW: 560, headLines: 1, X0: 72, X1: 484, Y0: 104, Y1: 404, tick: 18, unit: '%', xLabels: true,
    panel: { x: 20, y: 498, w: 236, size: 17, gap: 5 }, list: { x: 284, y: 486, w: 296, rowH: 40 }, key: { x: 72, y: 468 },
    notes: { x: 20, y: 856, w: 560 }, tailNote: { x: 284, y: 690, w: 296 }, noteHome: 'left', ring: 6.2 },
  compact: { m: 14, headY: 32, headW: 300, headLines: 2, X0: 46, X1: 228, Y0: 106, Y1: 366, tick: 9, unit: '', xLabels: [0, 2, 4, 6, 8, 10],
    panel: { x: 14, y: 556, w: 300, size: 13, gap: 2, cols: 20 }, list: { x: 14, y: 442, w: 300, rowH: 44, cols: [[14, 172], [202, 112]] }, key: { x: 14, y: 428 },
    notes: { x: 14, y: 776, w: 300 }, tailNote: 'foot', noteHome: 'right', ring: 5.8 },
};
const CSS = `
[data-figure="${ID}"] .tl-tailbtn[aria-pressed="true"] { background: var(--accent-soft); border-color: var(--accent); color: var(--ink); }
[data-figure="${ID}"] svg .tl-hit { fill: none; stroke: transparent; stroke-width: 16; pointer-events: stroke; cursor: pointer; }
[data-figure="${ID}"] svg .tl-curve-label { cursor: pointer; }
[data-figure="${ID}"] svg .tl-row { cursor: pointer; outline: none; }
[data-figure="${ID}"] svg .tl-row__band { fill: transparent; }
[data-figure="${ID}"] svg .tl-row:hover .tl-row__band { fill: var(--ck-hover); }
[data-figure="${ID}"] svg .tl-row[aria-pressed="true"] .tl-row__band { fill: var(--ck-band); }
[data-figure="${ID}"] svg .tl-row:focus-visible .tl-row__band { stroke: var(--stage-focus); stroke-width: 2; }
[data-figure="${ID}"] svg .tl-people > [data-out] { fill: none; }
[data-figure="${ID}"] svg .tl-people > :not([data-out]) { stroke: none; }
[data-figure="${ID}"] svg .tl-people[data-none] > * { opacity: 0.2; }
[data-figure="${ID}"] svg .tl-status { font-size: 12px; font-weight: 450; fill: var(--ck-ink-3); }
[data-figure="${ID}"] svg .tl-dots .fk-hitpad { touch-action: pan-y; }
`;
function injectCSS() {
  if (document.getElementById(`${ID}-css`)) return;
  const s = document.createElement('style');
  s.id = `${ID}-css`;
  s.textContent = CSS;
  document.head.append(s);
}

// ------------------------------------------------------------------ the hundred people
// Head and shoulders, in shares of the mark's box about its middle, in one line; each person keeps their own of these five
// through every step and in every curve's grid. A half outline, mirrored.
const both = (pts) => [...pts, ...pts.filter(([x]) => x < 0).map(([x, y]) => [-x, y]).reverse()];
const PEOPLE = [
  both([[-0.34, 0.49], [-0.42, 0.44], [-0.4, 0.27], [-0.29, 0.15], [-0.12, 0.09], [-0.09, 0.03], [-0.16, -0.08], [-0.19, -0.24], [-0.13, -0.41], [0, -0.47]]),   // short hair
  both([[-0.29, 0.49], [-0.36, 0.44], [-0.34, 0.29], [-0.25, 0.18], [-0.13, 0.13], [-0.22, 0.07], [-0.25, -0.12], [-0.2, -0.36], [-0.09, -0.47], [0, -0.485]]),   // a bob
  both([[-0.32, 0.49], [-0.39, 0.44], [-0.37, 0.3], [-0.28, 0.21], [-0.235, 0.16], [-0.25, 0.02], [-0.22, -0.18], [-0.17, -0.36], [-0.08, -0.45], [0, -0.465]]),   // long hair
  both([[-0.33, 0.49], [-0.4, 0.44], [-0.38, 0.28], [-0.27, 0.17], [-0.12, 0.11], [-0.1, 0.05], [-0.2, 0.0], [-0.27, -0.12], [-0.26, -0.29], [-0.18, -0.43], [0, -0.49]]),   // full curls
  both([[-0.38, 0.49], [-0.46, 0.44], [-0.44, 0.26], [-0.31, 0.14], [-0.13, 0.08], [-0.1, 0.03], [-0.15, -0.07], [-0.16, -0.21], [-0.11, -0.35], [0, -0.39]]),   // bald, broad
];
const personD = (k, s) => F.I.toD(F.I.spline(PEOPLE[k].map(([x, y]) => [x * s, y * s]), true, 0.5), 2);
const WHO = (() => { const R = F.rng(41), out = []; for (let i = 0; i < 100; i++) { let k; do k = Math.floor(R() * PEOPLE.length); while (k === out[i - 1] || k === out[i - 10]); out.push(k); } return out; })();
// the outline of one who had died, by curve: its width and opacity (the paler inks a little stronger)
const DIED = { combo: [1, 0.62], chemo: [1, 0.62], nivo: [1.1, 0.8], ipi: [1.2, 1] };

// ------------------------------------------------------------------ marks
const n2 = (v) => Math.round(v * 100) / 100;
/** a disc about (0, 0), or its left (side −1) or right (1) half, a little off the line that parts the two */
const SPLIT = 0.7;
function discD(r, side = 0) {
  if (!side) return `M${n2(-r)},0a${n2(r)},${n2(r)} 0 1 0 ${n2(2 * r)},0a${n2(r)},${n2(r)} 0 1 0 ${n2(-2 * r)},0Z`;
  return `M${n2(side * SPLIT)},${n2(-r)}A${n2(r)},${n2(r)} 0 0 ${side > 0 ? 1 : 0} ${n2(side * SPLIT)},${n2(r)}`;
}
/** the part of a disc of radius R about sites[i] that is nearer to it than to any other site, about (0, 0) */
function cellD(sites, i, R) {
  const [cx, cy] = sites[i];
  let poly = Array.from({ length: 16 }, (_, k) => [R * Math.cos((k * Math.PI) / 8), R * Math.sin((k * Math.PI) / 8)]);
  sites.forEach(([ox, oy], j) => {
    const dx = ox - cx, dy = oy - cy, half = (dx * dx + dy * dy) / 2;
    if (j === i || half < 1e-6 || half > 2 * R * R) return;
    const over = ([x, y]) => x * dx + y * dy - half, out = [];
    poly.forEach((a, k) => {
      const b = poly[(k + 1) % poly.length], da = over(a), db = over(b);
      if (da <= 0) out.push(a);
      if (da * db < 0) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    });
    poly = out;
  });
  return `M${poly.map((q) => q.map(n2).join(',')).join('L')}Z`;
}
/** how far a box is from a point (0 inside it) */
const apart = (b, x, y) => Math.hypot(Math.max(b.x0 - x, 0, x - b.x1), Math.max(b.y0 - y, 0, y - b.y1));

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
  let settle = 0;                // the timer that lets the names catch up once the marker rests
  let building = false;          // while the stepper lays its steps out, nothing is shown of the times they pass

  // ---------------------------------------------------------------- controls (under the stage)
  const slider = ctx.ui.slider({
    label: 'Time since starting treatment', min: 0, max: 10, step: 0.5, value: 0,
    format: (v) => yearsText(Number(v)), describe: (v) => yearsText(Number(v)),
    onInput: (v) => setTime(Number(v), 'slider'),
  });
  const tailBtn = ctx.ui.button({ label: 'Show the long tail', small: true, pressed: false, onClick: () => toggleTail() });
  const tailBtnEl = tailBtn.el;
  tailBtnEl.classList.add('tl-tailbtn');

  const names = F.namer(ctx, { minHit: 8, keepOut: () => [E?.head.finding.el, E?.noteG] });      // the dots bring their own targets (cellD), the values a pad

  // ---------------------------------------------------------------- chart
  const keyLine = (p, s, x, y, w = 22) => F.el('line', { x1: x, x2: x + w, y1: y, y2: y, 'stroke-width': Math.min(3.4, s.width), 'stroke-linecap': s.id === 'chemo' ? 'round' : 'butt',
    'stroke-dasharray': s.dash ? (s.id === 'chemo' ? '0.5 4.5' : '7 4') : null, style: `stroke:${s.color}` }, p);

  /** the signs of the chart, in one line under it: a published value, a reading between two, a median */
  function drawKey(ck, compact) {
    const K = G.key, items = compact ? [['dot', 'published'], ['ring', 'read off'], ['tick', 'median: half alive']]
      : [['dot', 'published value'], ['ring', 'read off the curve'], ['tick', 'median: half alive']];
    const kg = F.g(ck, { class: 'tl-key' });
    let at = 0;
    for (const [sign, words] of items) {
      const ig = F.g(kg, { transform: `translate(${at} 0)` });
      if (sign === 'dot') F.el('path', { d: discD(3.8), transform: 'translate(4 -4)', style: `fill:${F.INK.type2}` }, ig);
      else if (sign === 'ring') F.el('path', { d: discD(3.8), transform: 'translate(4.6 -4)', style: `fill:${C.surface};stroke:${F.INK.type2};stroke-width:1.7` }, ig);
      else {
        F.el('path', { d: 'M0,-4H12', style: `fill:none;stroke:${C.ink3};stroke-width:1;stroke-dasharray:3 2` }, ig);
        F.el('path', { d: 'M6,-10V2', style: `fill:none;stroke:${F.INK.type2};stroke-width:2` }, ig);
      }
      const t = F.text(ig, sign === 'tick' ? 17 : 13, 0, words, 'fk-ctx', { fill: F.INK.type3 });
      let w = 0;
      try { w = t.getComputedTextLength(); } catch { /* not rendered */ }
      at = Math.round(at + (sign === 'tick' ? 17 : 13) + (w || words.length * 6) + (compact ? 14 : 20));
    }
    kg.setAttribute('transform', `translate(${K.x ?? K.x1 - at + 20} ${K.y})`);
  }

  // The targets of the dots cover much of the tail: a finger that starts on one and moves sideways drags the time marker.
  function dragFrom(node) {
    let from = null, moving = false;
    const local = (e) => new DOMPoint(e.clientX, e.clientY).matrixTransform(E.ck.getScreenCTM().inverse()).x;
    ctx.on(node, 'pointerdown', (e) => { from = e.pointerType === 'mouse' ? null : e.clientX; moving = false; });
    ctx.on(node, 'pointermove', (e) => {
      if (from == null || (!moving && Math.abs(e.clientX - from) < 7)) return;
      if (!moving) { moving = true; names.hide(); try { node.setPointerCapture(e.pointerId); } catch { /* ignore */ } }
      const t = Math.max(0, Math.min(10, Math.round(E.x.invert(local(e)) * 2) / 2));
      if (t !== curT) setTime(t, 'chart');
    });
    const end = () => { from = null; };
    ctx.on(node, 'pointerup', end);
    ctx.on(node, 'pointercancel', end);
    ctx.on(node, 'click', (e) => { if (moving) { moving = false; e.stopPropagation(); } });
  }

  function* draw(root, L) {
    G = GEO[L.name];
    const compact = L.name === 'compact';
    const ck = chartRoot(root, { plate: true });
    const x = scale({ domain: [0, 10], range: [G.X0, G.X1] });
    const y = scale({ domain: [0, 100], range: [G.Y1, G.Y0] });
    E = { root, ck, x, y, series: {}, level: {}, labels: {}, marks: {}, rows: {}, inks: {}, widths: new Map() };
    // each series' ink as a colour: `text`, dark enough to be read as words
    const cs = getComputedStyle(ck);
    for (const s of SERIES) { const hex = cs.getPropertyValue(s.color.replace(/^var\(|\)$/g, '')).trim() || F.INK.type; E.inks[s.id] = { hex, text: F.textOn(hex, F.INK.plate, 4.6) }; }

    E.head = headline(ck, { x: G.m, y: G.headY, w: G.headW, text: FINDINGS[Math.max(0, step)], lines: G.headLines });

    // long-tail band (behind everything); outer group = stepper, inner group = reader toggle
    E.tailOuter = F.g(ck, { class: 'tl-tail' });
    E.tailInner = F.g(E.tailOuter);
    band(E.tailInner, { x0: x(3), x1: x(10), y0: G.Y0, y1: G.Y1 });

    axis(ck, { scale: y, orient: 'left', at: G.X0, ticks: [0, 20, 40, 60, 80, 100], format: (v) => `${v}${G.unit}`, grid: [G.X0, G.X1], tickSize: 0, line: false, labelOffset: G.tick });
    axis(ck, { scale: y, orient: 'left', at: G.X0, ticks: [50], format: () => 'half', tickSize: 0, line: false, labelOffset: G.tick });
    axis(ck, { scale: x, orient: 'bottom', at: G.Y1, ticks: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], labels: G.xLabels, tickSize: 4 });
    F.caps(ck, G.m, G.Y0 - 30, '% of patients alive');
    F.caps(ck, G.X0, G.Y1 + (compact ? 41 : 44), 'Years since starting treatment');
    drawKey(ck, compact);
    yield;

    // the line at which half are alive: named on the axis, its ticks in the key
    threshold(ck, { y: y(50), x0: G.X0, x1: G.X1, color: C.ink3 });

    // cursor (pointer/touch on the chart; the HTML slider is the keyboard control)
    E.cursor = cursor(ctx, ck, { scale: x, step: 0.01, value: 0, y0: G.Y0, y1: G.Y1, label: 'Time marker', format: yearsText,
      skip: () => [E.labels.chemo, E.noteG].flatMap((n) => (n ? [...n.querySelectorAll('text')] : [])),
      onMove: (v, { source }) => {        // the marker rests on half-years only
        if (source === 'api') return;
        const t = Math.round(v * 2) / 2;
        if (t === curT) E.cursor.set(t, { silent: true }); else setTime(t, 'chart');
      } });
    E.cursor.el.setAttribute('tabindex', '-1');
    E.cursor.el.setAttribute('aria-hidden', 'true');
    E.grip = F.g(ck, { class: 'tl-grip', 'pointer-events': 'none' });
    F.el('path', { d: 'M-4.4,-12H4.4Q6.4,-12 6.4,-10V-6.4Q6.4,-5.4 5.7,-4.6L1.1,0.4Q0,1.5 -1.1,0.4L-5.7,-4.6Q-6.4,-5.4 -6.4,-6.4V-10Q-6.4,-12 -4.4,-12Z', fill: F.INK.type }, E.grip);
    E.when = F.text(ck, 0, G.Y0 - 2.5, '', 'ck-val is-strong fk-halo', { attrs: { 'pointer-events': 'none' } });

    // the long tail's name (and, on the desktop, its note) sits in the band above the curves, on whichever side of
    // the band the time marker is not
    E.noteG = F.g(E.tailInner, { class: 'tl-note' });
    F.lines(E.noteG, 0, G.Y0 + 22, compact ? ['The long', 'tail'] : ['The long tail'], 'fk-caps fk-halo', { lh: 15, fill: F.INK.type });
    {
      const bx0 = x(3) + (compact ? 6 : 12), bx1 = x(10) - (compact ? 6 : 12);
      if (G.tailNote === 'band') textBlock(E.noteG, { x: 0, y: G.Y0 + 42, w: 192, text: TAIL_NOTE, className: 'fk-gloss fk-halo', lh: 17 });
      let bb = null;
      try { bb = E.noteG.getBBox(); } catch { /* not rendered */ }
      const nw = bb && bb.width ? bb.width : 100;
      E.note = { left: bx0, right: bx1 - nw, w: nw, y0: bb ? bb.y : G.Y0 + 10, y1: bb ? bb.y + bb.height : G.Y0 + 26, side: null };
    }

    // series: the lines, then every published dot over them
    for (const id of DRAW) {
      const s = BY[id], sg = F.g(ck, { class: `tl-series tl-${id}` });
      const ln = line(sg, s.path.map((p) => [x(p.x), y(p.v)]), { curve: 'monotone', color: s.color, width: s.width, dash: s.dash || undefined, drawIn: true });
      const hit = F.el('path', { class: 'tl-hit', d: ln.d }, sg);
      ctx.on(hit, 'click', () => select(id));
      E.series[id] = { g: sg, ln, hit };
      // its height at each px across the plot, for the values that keep off it
      E.level[id] = Array.from({ length: Math.round(G.X1 - G.X0) + 1 }, (_, k) => { const v = s.f((k / (G.X1 - G.X0)) * 10); return v == null ? null : y(v); });
    }
    yield;
    const points = DRAW.flatMap((id) => BY[id].yrs.filter((p) => p.src).map((p) => ({ ...p, id, px: x(p.x), py: y(p.v) })));
    E.points = points;
    const sites = points.map((p) => [p.px + (p.side || 0) * 3, p.py]), reach = L.name === 'desktop' ? 13 : 20;
    for (const id of DRAW) {
      const s = BY[id], sd = F.g(ck, { class: `tl-series tl-${id}` }), dots = F.g(sd, { class: 'tl-dots' });
      E.series[id].d = sd; E.series[id].dots = dots;
      // (the median's tick first: it lies under a dot that stands close by)
      const order = points.map((p, i) => [p, i]).filter(([p]) => p.id === id).sort(([a], [b]) => b.med - a.med);
      order.forEach(([p, i]) => {
        const dot = F.g(dots, { transform: `translate(${F.fx(p.px)} ${F.fx(p.py)})` });
        if (p.med) {
          F.el('path', { d: 'M0,-7V7', style: `fill:none;stroke:${C.surface};stroke-width:4.6` }, dot);
          F.el('path', { d: 'M0,-6V6', style: `fill:none;stroke:${s.color};stroke-width:2.2` }, dot);
        } else {
          const r = p.side ? G.ring * 0.7 : G.ring * (id === 'combo' ? 0.64 : 0.52);
          F.el('path', { d: discD(r + 2, p.side), style: `fill:${C.surface}` }, dot);
          F.el('path', { d: discD(r, p.side), style: `fill:${s.color}` }, dot);
        }
        F.el('path', { class: 'fk-hitpad', d: cellD(sites, i, reach), 'pointer-events': 'visible', style: { fill: 'none', stroke: 'none' } }, dot);
        const gloss = [
          p.med ? `Median survival: ${monthsText(p.mo)}, when half of the patients were alive`
            : p.twin ? `${yearsText(p.x)}: ${p.v}% alive; ${id === 'nivo' ? 'the combination' : 'nivolumab alone'}: ${p.twin.v}%`
              : `${yearsText(p.x)} (${monthsText(p.mo)}): ${p.v}% alive`,
        ];
        gloss.push(`Published value · ${SRC[p.src]} [${p.src}]`);
        if (id === 'ipi' && p.src === 15) gloss.push('By this analysis, 43% of the ipilimumab group had received a PD-1 blocker.');
        if (p.mo === 90) gloss.push('7.5-year survival, as reported in its introduction');
        names.add(dot, { ...(p.med && { at: () => [p.px, p.py, 6] }), ...(p.twin && { at: () => [p.px, (p.py + y(p.twin.v)) / 2, G.ring * 0.7 + 1] }), kind: `dot-${id}`, name: s.label, gloss: gloss.flatMap((l) => F.wrap(l, 40)), pad: 0 });
      });
      dragFrom(dots);
    }
    yield;

    // direct labels at the line ends; the combination's, in two lines, stands a little high to leave nivolumab its own
    {
      const y1 = y(BY.combo.f(10)), y2 = Math.max(y(BY.nivo.f(10)) + 5, y1 + 23);
      const ends = [['combo', y1 - 12, ['Nivolumab +', 'ipilimumab']], ['nivo', y2, ['Nivolumab']], ['ipi', y(BY.ipi.f(10)) + 5, ['Ipilimumab']]];
      for (const [id, ly, text] of ends) {
        const lg = F.g(ck, { class: 'tl-curve-label', role: 'presentation' });
        F.lines(lg, G.X1 + (compact ? 10 : 12), ly, text, id !== 'combo' ? 'fk-gloss' : compact ? 'ck-val is-strong' : 'fk-name', { lh: 16, fill: id === 'combo' ? C.s1 : F.INK.type });
        ctx.on(lg, 'click', () => select(id));
        E.labels[id] = lg;
      }
    }
    {
      // chemotherapy's stands past its last point, down to the axis
      const last = BY.chemo.yrs[BY.chemo.yrs.length - 1];
      const lg = F.g(ck, { class: 'tl-curve-label' }), lx = x(last.x) + (compact ? 11 : 13);
      F.text(lg, lx, G.Y1 - (compact ? 30 : 24), compact ? BY.chemo.short : BY.chemo.label, 'fk-gloss fk-halo');
      F.lines(lg, lx, G.Y1 - (compact ? 17 : 8), compact ? ['earlier trial;', 'data to year 5'] : ['no data after year 5'], 'fk-ctx fk-halo', { lh: 13, fill: F.INK.type3 });
      ctx.on(lg, 'click', () => select('chemo'));
      E.labels.chemo = lg;
    }

    // where the time marker crosses each curve: a ring (round the dot of a published value, else empty) and the value,
    // which names its ring as a dot names itself
    E.crossG = F.g(ck, { class: 'tl-cross' });
    for (const id of DRAW) {
      const s = BY[id], mg = F.g(E.crossG);
      const ringG = F.g(mg, { 'pointer-events': 'none' });
      const ring = F.el('path', { style: `fill:${C.surface};stroke:${s.color};stroke-width:1.9` }, ringG);
      const dot = F.el('path', { style: `fill:${s.color}` }, ringG);
      const valG = F.g(mg, { class: 'tl-val' });
      const val = F.text(valG, 0, 0, '', 'ck-val fk-halo', { fill: E.inks[id].text });   // in its curve's ink, so that no value is taken for another curve's
      const target = F.el('path', { class: 'fk-hitpad', 'pointer-events': 'visible', style: { fill: 'none', stroke: 'none' } }, valG);
      E.marks[id] = { g: mg, ringG, ring, dot, valG, val, target };
      names.add(valG, { kind: 'value', name: s.label, pad: 0, at: () => E.marks[id].at || [0, 0, 1], keepOut: [valG], gloss: () => {
        const t = Math.round(curT * 2) / 2, rv = valueAt(s, t);
        if (rv.v == null) return [];
        if (rv.status === 'start') return ['The start: all 100% alive'];
        return (rv.status === 'published' ? [`${yearsText(t)}: ${rv.v}% alive`, `Published value · ${SRC[rv.src]} [${rv.src}]`]
          : [`${yearsText(t)}: about ${Math.round(rv.v)}% alive`, 'Read off the smooth curve, between two published values']).flatMap((l) => F.wrap(l, 40));
      } });
    }

    yield;

    // ---- the 100-people readout: one path a person; those who had died stand in outline, and the group carries the inks
    // of the curve it shows
    const P = G.panel;
    const cols = P.cols || 10;                       // the phone sets the 100 people as five rows of twenty, at full width
    const span = Math.ceil(100 / cols) * (P.size + P.gap) - P.gap;
    E.whenCaps = F.caps(ck, P.x, P.y, '');
    E.big = F.text(ck, P.x, P.y + 44, '', 'fk-read');
    E.bigTail = F.text(ck, P.x, P.y + 44, '', 'fk-name');
    E.bigNote = F.text(ck, P.x, P.y + 44, '', 'fk-gloss', { fill: F.INK.type2 });
    E.whoG = F.g(ck);
    E.who = textBlock(E.whoG, { x: P.x + 27, y: P.y + 66.5, w: P.w - 27, text: '', className: 'ck-unit', lh: 16, max: 2 });
    E.whoKey = F.g(E.whoG);
    E.gridBox = F.g(ck, { class: 'tl-people', transform: `translate(${P.x} ${P.y + 96})`, role: 'img' });
    const ds = PEOPLE.map((_, k) => personD(k, P.size)), at = (k) => k * (P.size + P.gap) + P.size / 2;
    E.people = WHO.map((k, i) => F.el('path', { d: ds[k], transform: `translate(${at(i % cols)} ${at(Math.floor(i / cols))})` }, E.gridBox));
    F.text(ck, P.x, P.y + 96 + span + 20, 'Filled figure = alive · outline = had died', 'fk-ctx', { fill: F.INK.type3 });

    yield;

    // ---- the per-curve readout: one row (on the phone one cell of two lines) per curve shown; it selects its curve for the grid
    const Ls = G.list, cells = Ls.cols;
    E.listG = F.g(ck, { class: 'tl-list', role: 'group', 'aria-label': 'Survival at the time marker' });
    LIST.forEach((id) => {
      const s = BY[id];
      // the row is a button; its status, which can hold a source link, stands beside it in the wrap, not inside it
      const wrap = F.g(E.listG, { class: 'tl-rowwrap' });
      const rg = F.g(wrap, { class: 'tl-row', role: 'button', tabindex: 0, 'aria-pressed': 'false', 'data-id': id });
      const bandEl = F.el('rect', { class: 'tl-row__band', x: -8, y: 0, width: Ls.w + 16, height: Ls.rowH, 'data-fk-ground': '' }, rg);
      // key and name, then the value with its sign (a dot: published; a ring: read off) and its source, or "no data"
      const by = cells ? 18 : Ls.rowH / 2 + 4.5, vy = cells ? 36 : by, key = 20;
      keyLine(rg, s, 0, by - 4.5, key);
      const nm = F.text(rg, key + 7, by, cells ? s.short : s.label, 'fk-gloss', { fill: F.INK.type });
      if (!cells) try { if (nm.getComputedTextLength() > Ls.w - 27 - 74) nm.textContent = s.short; } catch { /* not rendered */ }
      const sign = F.el('path', { style: `stroke:${s.color};stroke-width:1.6` }, rg);
      const val = F.text(rg, 0, vy, '', 'ck-val', cells ? {} : { anchor: 'end' });
      const status = F.el('text', { class: 'tl-status', x: Ls.w, y: vy, 'text-anchor': cells ? 'start' : 'end' }, wrap);
      ctx.on(rg, 'click', () => select(id));
      ctx.on(status, 'click', (ev) => { if (!ev.target.closest('a')) select(id); });
      ctx.on(rg, 'keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); select(id); } });
      E.rows[id] = { g: rg, wrap, band: bandEl, sign, val, status, vy, ind: key + 7 };
    });

    // ---- the long-tail note where the band has no room for it, then the smoothing footnote and the sources
    // On the tablet the note stands in the right column under the readout; on the phone it leads the foot, and the
    // footnote and sources rise by half of its place while it is hidden (outer group = stepper, inner = reader toggle).
    const N = G.notes;
    E.tailFoot = null; E.tailFootOuter = null; E.footOuter = null; E.footInner = null; E.footShift = 0;
    let footG = ck, fy = N.y;
    if (G.tailNote !== 'band') {
      const T = G.tailNote === 'foot' ? N : G.tailNote;
      E.tailFootOuter = F.g(ck);
      E.tailFoot = F.g(E.tailFootOuter);
      const foot = G.tailNote === 'foot';      // on the phone the band alone carries the name
      if (!foot) F.caps(E.tailFoot, T.x, T.y, 'The long tail', { fill: F.INK.type });
      const tb = textBlock(E.tailFoot, { x: T.x, y: foot ? T.y : T.y + 21, w: T.w, text: TAIL_NOTE, className: 'fk-gloss', lh: 17 });
      if (G.tailNote === 'foot') {
        fy = tb.bottom + 26;
        E.footShift = (fy - N.y) / 2;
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
    const cx = x(curT);
    E.grip.setAttribute('transform', `translate(${F.fx(cx)} ${G.Y0})`);
    E.when.setAttribute('x', F.fx(cx + 11));
    E.when.textContent = snapped === 0 ? 'start: 100% alive' : yearsText(snapped);

    placeNote(cx, source);

    E.cursor.set(curT, { silent: true });     // (after the note has moved: the rule breaks where it would cross its words)

    // crossings: a ring on each shown curve, its value beside it. At the start the curves are one point: one ring.
    const labs = [], still = Math.abs(curT - snapped) < 1e-6;
    for (const id of DRAW) {
      const q = BY[id], m = E.marks[id], rq = valueAt(q, curT);
      const on = shown.has(id) && rq.v != null && (rq.status !== 'start' || id === selected);
      m.g.setAttribute('visibility', on ? 'inherit' : 'hidden');
      if (!on) {                       // a hidden mark keeps nothing of where it last stood (its value keeps a width, for its name's pad)
        m.val.textContent = '0%';
        m.val.classList.remove('is-strong');
        m.ring.style.stroke = q.color;
        for (const n of [m.ringG, m.valG]) n.removeAttribute('transform');
        for (const n of [m.ring, m.dot, m.target]) n.removeAttribute('d');
        continue;
      }
      const rv = valueAt(q, snapped), pub = still && rv.status === 'published', start = rq.status === 'start';
      const v = Math.round(rv.v ?? rq.v);
      m.val.textContent = start ? '' : `${pub ? '' : '≈'}${v}%`;      // (the start is written on the marker)
      m.val.classList.toggle('is-strong', pub);
      m.ring.style.stroke = start ? F.INK.type : q.color;
      labs.push({ id, m, py: y(rq.v), pub, w: widthOf(m.val) });
    }
    for (const l of labs) {
      const near = labs.filter((o) => o !== l).map((o) => [Math.abs(o.py - l.py), o]).sort((a, b) => a[0] - b[0])[0] || [99];
      const twin = near[0] < 5.6 && near[1] && [l.id, near[1].id].every((id) => id === 'combo' || id === 'nivo');
      const side = twin ? (l.id === 'combo' ? -1 : 1) : 0, base = l.pub ? G.ring : 4.7;
      const gap = twin ? Math.min(99, ...labs.filter((o) => o !== l && o !== near[1]).map((o) => Math.abs(o.py - l.py))) : near[0];
      l.r = Math.max(3.1, Math.min(twin && l.pub ? base + 1.4 : base, l.pub ? 99 : (gap - 2) / 2));
      l.m.at = [cx, l.py, l.r];
      l.m.ringG.setAttribute('transform', `translate(${F.fx(cx)} ${F.fx(l.py)})`);
      l.m.ring.setAttribute('d', discD(l.r, side));
      const p = l.pub && E.points.find((o) => o.id === l.id && Math.abs(o.px - cx) < 0.01 && !o.med);
      l.m.dot.setAttribute('d', p ? discD(p.side ? G.ring * 0.7 : G.ring * (l.id === 'combo' ? 0.6 : 0.52), p.side) : '');
    }
    placeValues(labs.filter((l) => l.w), cx);

    // the 100 people of the selected curve
    const s = BY[selected];
    const r = valueAt(s, snapped);
    const n = r.v == null ? null : Math.round(r.v);
    if (E.peopleOf !== s.id) {
      E.peopleOf = s.id;
      const [w, o] = DIED[s.id];
      E.gridBox.setAttribute('style', `fill:${s.color};stroke:${s.id === 'ipi' ? F.mix(E.inks.ipi.hex, F.PEN, 0.22) : s.color};stroke-width:${w};stroke-opacity:${o}`);
    }
    E.gridBox.toggleAttribute('data-none', n == null);
    E.people.forEach((u, i) => u.toggleAttribute('data-out', n != null && i >= n));
    E.gridBox.setAttribute('aria-label', n == null ? `No data for ${s.who} at this time` : `${n} of 100 people treated with ${s.who} alive`);
    const when = snapped === 0 ? 'At the start' : `At ${yearsText(snapped)}`;
    const P = G.panel;
    E.whenCaps.textContent = n == null ? when : snapped === 0 ? `${when}, all` : r.status === 'approximate' ? when : `${when}, about`;      // ("≈" says it of a value read off)
    // no data: the two lines of words alone, no big number
    E.big.textContent = n == null ? '' : `${r.status === 'approximate' ? '≈' : ''}${n}`;
    let bw = 0;
    if (n != null) {
      try { bw = E.big.getComputedTextLength(); } catch { /* not rendered */ }
      bw = (bw || E.big.textContent.length * 22) + 10;
    }
    E.bigTail.setAttribute('x', F.fx(P.x + bw));
    E.bigTail.setAttribute('y', n == null ? P.y + 44 - 17 : P.y + 44);
    E.bigTail.textContent = n == null ? `No data for ${s.short.toLowerCase()}` : 'of 100 alive';
    E.bigNote.setAttribute('x', F.fx(P.x + bw));
    E.bigNote.textContent = n == null ? 'its trial reported up to year 5' : '';
    if (E.whoFor !== s.id) {
      E.whoFor = s.id;
      E.whoKey.replaceChildren();
      keyLine(E.whoKey, s, P.x, P.y + 62, 20);
      E.who.set(`100 people on ${s.who}`);
    }

    // the per-curve readout
    let k = 0;
    for (const id of LIST) {
      const q = BY[id];
      const row = E.rows[id];
      const on = shown.has(id);
      row.wrap.setAttribute('display', on ? 'inline' : 'none');
      const Ls = G.list, col = Ls.cols && Ls.cols[k % 2];
      row.wrap.setAttribute('transform', col ? `translate(${col[0]} ${Ls.y + Math.floor(k / 2) * Ls.rowH})` : `translate(${Ls.x} ${Ls.y + k * Ls.rowH})`);
      if (col) row.band.setAttribute('width', col[1] + 16);
      if (on) k++;
      row.g.setAttribute('aria-pressed', String(on && id === selected));
      const rv = valueAt(q, snapped);
      // published: a dot, the value and its source; between two published values: a ring and "≈"; past the curve's end: "no data"
      row.val.textContent = rv.v == null ? '' : `${rv.status === 'approximate' ? '≈' : ''}${Math.round(rv.v)}%`;
      row.val.classList.toggle('is-strong', rv.status !== 'approximate');
      row.status.replaceChildren();
      if (rv.status === 'published') {
        const a = F.el('a', { href: `#src-${rv.src}`, class: 'ck-link', 'aria-label': `Source ${rv.src}` }, row.status);
        F.el('tspan', { text: `[${rv.src}]` }, a);
      } else if (rv.status === 'none') row.status.textContent = 'no data';
      const vw = widthOf(row.val), sw = widthOf(row.status);
      const signed = rv.status === 'published' || rv.status === 'approximate';
      row.sign.setAttribute('display', signed ? 'inline' : 'none');
      row.sign.setAttribute('d', discD(3.4));
      row.sign.style.fill = rv.status === 'published' ? q.color : C.surface;
      const x0 = col ? row.ind + (signed ? 13 : 0) : Ls.w - (sw ? sw + 5 : 0) - vw;      // where the value begins
      row.val.setAttribute('x', F.fx(col ? x0 : x0 + vw));
      if (col) row.status.setAttribute('x', F.fx(x0 + (vw ? vw + 5 : 0)));
      row.sign.setAttribute('transform', `translate(${F.fx(x0 - 9)} ${row.vy - 4.4})`);
      row.g.setAttribute('aria-label', `${q.label}: ${rv.v == null ? 'no data' : `${Math.round(rv.v)}% alive, ${{ published: 'published value', approximate: 'read off the curve' }[rv.status] || rv.status}`}. Show in the 100-people grid.`);
    }
    if (source !== 'step' && source !== 'draw' && names.current?.kind === 'value') names.refresh();
    if (source === 'slider' || source === 'chart') { clearTimeout(settle); settle = setTimeout(() => names.sync(), 150); }
  }

  /** the width of a short text, kept by what it says and how */
  function widthOf(t) {
    const s = t.textContent;
    if (!s) return 0;
    const k = `${t.getAttribute('class')}|${s}`;
    let w = E.widths.get(k);
    if (!w) {
      try { w = t.getComputedTextLength(); } catch { /* not rendered */ }
      if (w) E.widths.set(k, w);
    }
    return w || s.length * 8;
  }

  // The band's name (and the desktop note) keeps off the time marker. A guided step puts it by where its marker
  // comes to rest; a reader's drag moves it to the other side only when the marker reaches it.
  function placeNote(cx, source) {
    const N = E.note;
    const at = (side) => (side === 'left' ? N.left : N.right);
    const inside = (side, px) => px >= at(side) - 3 && px <= at(side) + N.w + 3;
    const other = (side) => (side === 'left' ? 'right' : 'left');
    let side = N.side;
    if (source === 'step' || !side) {
      const px = step >= 0 && source === 'step' ? E.x(STEPS[step].t) : cx;
      side = inside(G.noteHome, px) ? other(G.noteHome) : G.noteHome;
    } else if (inside(side, cx) && !inside(other(side), cx)) side = other(side);
    if (side !== N.side) { N.side = side; E.noteG.setAttribute('transform', `translate(${F.fx(at(side))} 0)`); }
  }
  const noteOn = () => step >= 0 && STEPS[step].tail && tailUser;

  // Each value stands beside its own ring, on whichever side of the marker keeps it nearer to that ring than to any other
  // curve's dot or ring, clear of the curves, the dots, the names and the axis. All of them are placed together, by the
  // smallest sum of faults, and stand in the order of their rings.
  function placeValues(labs, cx) {
    const { y } = E, H = 5, y50 = y(50);                  // half the height of the figures
    const prefLeft = cx > G.X1 - 46;
    const lines = DRAW.filter((id) => shown.has(id));
    const box = (el) => { try { const b = el.getBBox(); return b.width ? { x0: b.x, x1: b.x + b.width, y0: b.y + 2, y1: b.y + b.height - 2 } : null; } catch { return null; } };
    E.ticks ??= [...E.ck.querySelectorAll('.ck-axis--left .ck-tick-label')].map((t) => { const b = box(t), m = b && (b.y0 + b.y1) / 2; return b && { ...b, y0: m - H, y1: m + H }; }).filter(Boolean);
    const blocks = [...E.ticks];
    if (shown.has('chemo')) { E.chemoBox ??= box(E.labels.chemo); if (E.chemoBox) blocks.push(E.chemoBox); }
    if (noteOn() && E.note.side) { const nx = E.note[E.note.side]; blocks.push({ x0: nx, x1: nx + E.note.w, y0: E.note.y0, y1: E.note.y1 }); }
    const meets = (a, b, px, py) => a.x0 < b.x1 + px && b.x0 < a.x1 + px && a.y0 < b.y1 + py && b.y0 < a.y1 + py;
    // how a box stands to a curve: the clear ground between them, and how much of the curve's run it hides (px across);
    // null where there is no curve. A steep line is crossed in a few px, a flat one over the whole width.
    const against = (id, b) => {
      const lv = E.level[id], half = BY[id].width / 2;
      let hi = Infinity, lo = -Infinity, hid = 0, was = null;
      for (let k = Math.max(0, Math.round(b.x0 - G.X0) - 1), k1 = Math.min(lv.length - 1, Math.round(b.x1 - G.X0) + 1); k <= k1; k++) {
        const v = lv[k];
        if (v == null) break;
        if (v < hi) hi = v; if (v > lo) lo = v;
        if ((v > b.y0 - half && v < b.y1 + half) || (was != null && was <= b.y0 && v >= b.y1)) hid++;
        was = v;
      }
      return hi === Infinity ? null : { clear: Math.max(b.y0 - lo, hi - b.y1) - half, hid };
    };
    const dots = E.points.filter((p) => shown.has(p.id));
    const set = labs.map((l) => {
      const spots = [];
      for (const left of [prefLeft, !prefLeft]) for (const gap of [l.r + 5, l.r + 8, l.r + 12]) for (let dy = -26; dy <= 30; dy++) {
        const cy = l.py + dy, x0 = left ? cx - gap - l.w : cx + gap, b = { x0, x1: x0 + l.w, y0: cy - H, y1: cy + H };
        if (b.x0 < G.m - 4 || b.x1 > G.X1 + 2 || b.y0 < G.Y0 - 4 || b.y1 > G.Y1 - 2) continue;
        let cost = Math.abs(dy) * 0.75 + dy * dy * 0.045 + (gap - l.r - 5) * 1.2 + (left === prefLeft ? 0 : 6) + (dy > 0 ? 11 : 0);      // over its curve rather than under it
        if (b.x0 < G.X0) cost += Math.min(45, (G.X0 - b.x0) * 3) + (b.x0 < G.X0 - 6 ? 15 : 0);      // out among the labels of the axis
        const own = apart(b, cx, l.py) - l.r;
        for (const id of lines) {
          const c = against(id, b);
          if (!c || c.clear > 3) continue;
          const k = id === l.id ? 1 : { chemo: 0.4, combo: 1.6 }[id] || 1;    // the faded curve may pass behind a value, the subject's should not
          cost += k * (c.hid ? 32 + 5 * c.hid : (3 - Math.max(0, c.clear)) * 6);
        }
        for (const p of dots) {
          const d = apart(b, p.px, p.py) - (p.med ? 2 : G.ring * 0.64);
          if (p.id === l.id) cost += d < 0 ? 60 : d < 2 ? 12 : 0; else if (d < 2) cost += 160; else if (!p.med && d < own + 3) cost += labs.some((o) => o.id === p.id && Math.abs(o.py - l.py) < 12) ? 45 : 90;    // (less where the two curves all but touch)
        }
        for (const o of labs) if (o !== l) {
          if (apart(b, cx, o.py) - o.r < 2) cost += 160;
          const over = Math.abs(dy) - Math.abs(cy - o.py);
          if (over > 0) cost += 14 + over * 2.5;
        }
        if (b.y0 - 1 < y50 && y50 < b.y1 + 1) cost += 26;                   // off the dashed line
        for (const o of blocks) if (meets(b, o, 4, 2)) cost += 200;
        spots.push({ b, cy, left, x: left ? b.x1 : x0, cost, py: l.py });
      }
      return { l, spots: spots.sort((a, b) => a.cost - b.cost).slice(0, 100) };
    }).filter((q) => q.spots.length);
    let best = null;
    const pick = (i, taken, sum) => {
      if (best && sum >= best.sum) return;
      if (i === set.length) { best = { sum, taken: [...taken] }; return; }
      for (const s of set[i].spots) {
        if (best && sum + s.cost >= best.sum) break;
        pick(i + 1, [...taken, s], sum + s.cost + taken.reduce((c, t) => c + (meets(s.b, t.b, 5, 3) ? 400 : 0) + ((s.cy - t.cy) * (s.py - t.py) < 0 && s.left === t.left ? 150 : 0), 0));
      }
    };
    pick(0, [], 0);
    set.forEach(({ l }, i) => {
      const s = best.taken[i];
      // its target: as tall as the values above and below it leave room for
      let up = 20, down = 20;
      best.taken.forEach((o, j) => {
        if (j === i || o.b.x0 > s.b.x1 + 14 || o.b.x1 < s.b.x0 - 14) return;
        const d = o.cy - s.cy;
        if (d < 0) up = Math.min(up, -d / 2); else down = Math.min(down, d / 2);
      });
      l.m.target.setAttribute('d', `M-6,${F.fx(-H - up)}H${F.fx(l.w + 7)}V${F.fx(-H + down)}H-6Z`);
      l.m.valG.setAttribute('transform', `translate(${F.fx(s.b.x0)} ${F.fx(s.cy + H - 0.4)})`);
    });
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
      F.setAlpha([e.g, e.d], 0);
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
    F.fade(tl, [e.g, e.d], 1, at, F.DUR.quick);
    e.ln.drawIn({ tl, at, duration: dur });
    F.fade(tl, e.dots, 1, at + dur * 0.55);
    F.fade(tl, E.labels[id], 1, at + dur * 0.8);
  };
  const moveCursor = (tl, from, to, at, dur) => {
    tl.fromTo(tp, { t: from }, { t: to, duration: dur, ease: 'so.inOut', onUpdate: () => { if (!building) setTime(tp.t, 'step'); } }, at);
  };
  const stepDefs = [
    { enter(tl) { reveal(tl, 'chemo', 0, 1.4); moveCursor(tl, 0, 3, 0.1, 1.4); } },
    { enter(tl) {
      tl.to([E.series.chemo.g, E.series.chemo.d], { opacity: 0.6, duration: F.DUR.fade, ease: F.EASE.fade }, 0);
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
    onLayout: () => {
      if (!stepper) return;
      const follows = curT === tp.t;      // the chart shows the step's time, not one the reader chose
      building = true; stepper.rebuild(); building = false;
      if (follows) setTime(tp.t, 'step');      // (a step that was still playing is now at its end)
      names.sync();
    },
    svg: { interactive: true, label: 'Survival curves: percent of patients alive over ten years for chemotherapy, ipilimumab, nivolumab, and nivolumab plus ipilimumab. Use the time slider under the chart to read values.' },
  });

  await F.breathe();
  building = true;
  stepper = ctx.ui.stepper({ steps: stepDefs, reset, onChange: (i) => onStep(i) });
  building = false;
  if (step < 0) setTime(STEPS[3].t, 'step');      // (till the figure comes into view and its first step plays)
  paintTail();

  return { destroy() { clearTimeout(settle); } };
}
