// ch12-ctdna — "Tumor DNA in the blood" (Figure 12.4)
//
// An ILLUSTRATIVE time chart of the amount of cancer in the body over 24 months, with two detection
// limits: what scans can see (upper line) and what a sensitive blood test for circulating tumor DNA
// can detect (lower line; below it a hatched "too little" zone that stays in every scenario: no test
// is perfect). Three scenarios, plus a "treat when the blood test turns positive" toggle in the
// second. Under the plot, two status lanes show when each test detects the cancer, so the lead time is
// a length; then the surgery and treatment lanes. A time marker (Play, drag on the chart, or the
// slider) drives the readout and a blood sample whose tumor fragments track the curve. Real trial
// numbers appear only in the two trial notes at the foot (verbatim from the draft).
//
// Focus chart style (FIGURE-AUDIT §4, Charts; docs/shared/chart.md §0a): the finding top left, the
// curve is an entity (cancer) in its deep tone with the subject's weight, names on the lines and
// lanes, the readout in the plate, the footnote and sources at the foot. Captions are the draft's
// steps (ctx.steps): the intro always, then the active scenario's.
import * as F from '../focus/index.js';
import { C, MARK, scale, chartRoot, line, marker, hatchFill, cursor, headline, textBlock } from './shared/chart.js';

const ID = 'ch12-ctdna';

// ------------------------------------------------------------------ scenarios (illustrative units)
// y: 0 = blood-test limit, 3 = scan limit, 5 = top. Key points follow the draft's spec; drawn monotone.
const SURGERY = 1;
const SCENARIOS = {
  clears: {
    label: 'Treatment clears it', cap: 1, surgery: true, doses: [2, 4, 6, 8],
    pts: [[0, 4.5], [0.9, 4.6], [1.15, 0.8], [2, 0.72], [3, 0.35], [4, -0.1], [6, -1.0], [8, -1.5], [12, -1.55], [24, -1.55]],
  },
  hidden: {
    label: 'Hidden leftover', cap: 2, surgery: true, doses: [], lead: [3, 11],
    pts: [[0, 4.5], [0.9, 4.6], [1.15, -0.5], [2, -0.36], [3, 0], [6, 1.5], [11, 3], [15, 3.8], [19, 3.86], [24, 3.88]],
  },
  hiddenTreated: {
    label: 'Hidden leftover', cap: 4, surgery: true, doses: [3, 5, 7, 9, 11, 13], lead: [3, 11],
    pts: [[0, 4.5], [0.9, 4.6], [1.15, -0.5], [2, -0.36], [3, 0], [4, 0.6], [5.5, 0.45], [7, 0.05], [9, -0.3], [12, -0.38], [24, -0.4]],
  },
  relapse: {
    label: 'Relapse after response', cap: 3, surgery: false, doses: [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22], flag: 12,
    pts: [[0, 4.5], [1, 4.3], [2, 4.0], [3, 3.55], [4, 2.95], [5, 2.15], [6, 1.55], [7, 1.08], [8, 0.72], [9, 0.52], [10, 0.5], [11, 0.66],
      [12, 1.0], [14, 1.75], [17, 3.0], [20, 3.38], [24, 3.6]],
  },
};
const OPTIONS = [
  { value: 'clears', label: 'Treatment clears it' },
  { value: 'hidden', label: 'Hidden leftover' },
  { value: 'relapse', label: 'Relapse after response' },
];
const Y = { min: -2, max: 5.6, blood: 0, scan: 3 };

// The one line each state's picture states (the captions carry the story).
const FINDINGS = {
  clears: 'Treatment clears it: the blood test turns negative and stays so',
  hidden: 'The blood test finds leftover cancer months before scans can',
  hiddenTreated: 'Treated at its first positive test, it falls back below the test’s limit',
  relapse: 'The blood test rises again while scans still look clear',
};

// ------------------------------------------------------------------ real trials (verbatim from the draft)
const cite = (n) => ({ text: `[${n}]`, href: `#src-${n}`, label: `Source ${n}` });
const CARDS = [
  {
    kicker: 'Real trial · bladder cancer', title: 'IMvigor011',
    body: ['After surgery, patients had repeated blood tests for up to a year. 250 who turned ctDNA-positive were randomized: median survival ', { b: '32.8 months' }, ' with atezolizumab vs ', { b: '21.1 months' }, ' with placebo. Of 357 who stayed ctDNA-negative and received no immunotherapy, ', { b: '88%' }, ' were disease-free at two years. The US FDA approved this approach in May 2026.'],
    src: ['Powles et al., ', { i: 'N Engl J Med' }, ' 2025 ', cite(31), '; FDA atezolizumab label, May 2026 ', cite(32)],
  },
  {
    kicker: 'Real trial · lung cancer', title: 'CheckMate 816',
    body: ['Exploratory analysis: among patients given nivolumab plus chemotherapy before surgery, ', { b: '75%' }, ' of those whose ctDNA cleared were alive at five years, vs ', { b: '53%' }, ' of those whose ctDNA did not clear.'],
    src: ['Forde et al., ', { i: 'N Engl J Med' }, ' 2025 ', cite(18)],
  },
];
const FOOTNOTE = 'The chart is illustrative: its curves and detection lines are not drawn from any dataset, and real detection limits vary by test and cancer type. Real trial results appear only in the two trials above.';
const NOTE_RARER = 'In reality, tumor fragments are far rarer than shown.';

// ------------------------------------------------------------------ helpers
function monotone(pts) {
  const n = pts.length;
  const dx = []; const m = [];
  for (let i = 0; i < n - 1; i++) { dx[i] = pts[i + 1][0] - pts[i][0]; m[i] = (pts[i + 1][1] - pts[i][1]) / (dx[i] || 1e-9); }
  const t = new Array(n);
  t[0] = m[0]; t[n - 1] = m[n - 2];
  for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (m[i] === 0) { t[i] = 0; t[i + 1] = 0; continue; }
    const a = t[i] / m[i]; const b = t[i + 1] / m[i]; const s2 = a * a + b * b;
    if (s2 > 9) { const tau = 3 / Math.sqrt(s2); t[i] = tau * a * m[i]; t[i + 1] = tau * b * m[i]; }
  }
  return (x) => {
    if (x <= pts[0][0]) return pts[0][1];
    if (x >= pts[n - 1][0]) return pts[n - 1][1];
    let i = 0;
    while (i < n - 2 && x > pts[i + 1][0]) i++;
    const h = dx[i]; const s = (x - pts[i][0]) / h;
    const h00 = 2 * s ** 3 - 3 * s ** 2 + 1; const h10 = s ** 3 - 2 * s ** 2 + s; const h01 = -2 * s ** 3 + 3 * s ** 2; const h11 = s ** 3 - s ** 2;
    return h00 * pts[i][1] + h10 * h * t[i] + h01 * pts[i + 1][1] + h11 * h * t[i + 1];
  };
}
for (const s of Object.values(SCENARIOS)) s.f = monotone(s.pts);
/** The stretches of 0–24 months where f is at or above `level`: [[from, to], …]. */
function above(f, level) {
  const out = []; const dt = 0.05;
  let on = f(0) >= level; let start = on ? 0 : null;
  for (let m = dt; m <= 24 + 1e-9; m += dt) {
    const now = f(m) >= level;
    if (now === on) continue;
    let lo = m - dt; let hi = m;
    for (let k = 0; k < 28; k++) { const mid = (lo + hi) / 2; if ((f(mid) >= level) === on) lo = mid; else hi = mid; }
    const at = (lo + hi) / 2;
    if (now) start = at; else out.push([start, at]);
    on = now;
  }
  if (on) out.push([start, 24]);
  return out;
}
// Tumor fragments out of FRAG_REF (the desktop tube's ~120); a smaller tube lights the same share.
const FRAG_REF = 120;
const fragmentsFor = (y) => (y < Y.blood ? 0 : Math.max(1, Math.min(20, Math.round(1 + 19 * (Math.min(y, 5) / 5) ** 1.25))));
const amountWord = (n) => (n === 0 ? 'none' : n <= 3 ? 'few' : 'some');
const monthText = (t) => `Month ${Number.isInteger(t) ? t : t.toFixed(1)}`;
const half = (t) => Math.round(t * 2) / 2;

// Seeded PRNG (mulberry32).
function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// A short double-helix dash (two crossing strands) of length L, centred on 0,0, horizontal.
function helixD(L, a) {
  let d1 = ''; let d2 = '';
  const N = 10;
  for (let k = 0; k <= N; k++) {
    const x = -L / 2 + (L * k) / N;
    const y = a * Math.sin((k / N) * Math.PI * 2.2);
    d1 += `${k ? 'L' : 'M'}${x.toFixed(2)},${y.toFixed(2)}`;
    d2 += `${k ? 'L' : 'M'}${x.toFixed(2)},${(-y).toFixed(2)}`;
  }
  return [d1, d2];
}

/**
 * A wrapped paragraph with bold and italic runs and source links ({ b }, { i }, { text, href, label }),
 * measured in the page like chart.js textBlock (which has no bold runs). → { el, lines, bottom }
 */
function rich(p, { x, y, w, parts, className = 'fk-gloss', fill = null, lh = 18 }) {
  const toks = [];
  const push = (str, o = {}) => { for (const wd of String(str).split(/(\s+)/)) if (wd) toks.push({ ...o, text: wd, space: /^\s+$/.test(wd) }); };
  for (const q of [].concat(parts)) {
    if (typeof q === 'string') push(q);
    else if (q.href) toks.push({ ...q, text: String(q.text), space: false });
    else if (q.b != null) push(q.b, { b: true });
    else if (q.i != null) push(q.i, { i: true });
  }
  const styleOf = (tk) => (tk.b ? 'font-weight:650' : tk.i ? 'font-style:italic' : '');
  const put = (parent, ln) => {
    let run = ''; let st = null;
    const flush = () => { if (run) F.el('tspan', { text: run, style: st || null }, parent); run = ''; };
    for (const tk of ln) {
      if (tk.href) { flush(); const a = F.el('a', { href: tk.href, class: 'ck-link', 'aria-label': tk.label || null }, parent); F.el('tspan', { text: tk.text }, a); st = null; continue; }
      const s = tk.space ? st : styleOf(tk);
      if (s !== st) { flush(); st = s; }
      run += tk.space ? ' ' : tk.text;
    }
    flush();
  };
  const probe = F.el('text', { class: className, x: 0, y: 0, visibility: 'hidden' }, p);
  const width = (ln) => { probe.replaceChildren(); put(probe, ln); let v = 0; try { v = probe.getComputedTextLength(); } catch { /* not rendered */ } return v || ln.reduce((s, t) => s + t.text.length * 6.8, 0); };
  const lines = [[]];
  for (const tk of toks) {
    const ln = lines[lines.length - 1];
    if (tk.space) { if (ln.length) ln.push(tk); continue; }
    if (ln.length && width([...ln, tk]) > w) { while (ln.length && ln[ln.length - 1].space) ln.pop(); lines.push([tk]); } else ln.push(tk);
  }
  probe.remove();
  const el = F.el('text', { class: className, style: fill ? `fill:${fill}` : null }, p);
  lines.forEach((ln, i) => { const row = F.el('tspan', { x, y: y + i * lh }, el); put(row, ln); });
  return { el, lines: lines.length, bottom: y + (lines.length - 1) * lh };
}

// ------------------------------------------------------------------ layouts
const LAYOUTS = {
  desktop: { w: 1152, h: 856 },
  tablet: { w: 600, h: 1130 },
  compact: { w: 328, h: 1310 },
};
// m: margin. X0–X1, Y0–Y1: the plot. gut: the line and lane names right of the plot. lanes: y of each
// lane under the plot. read: the readout at the time marker. blood: the blood sample. cards: the trials.
const GEO = {
  desktop: {
    m: 36, headY: 50, headW: 740, headLines: 1, X0: 84, X1: 640, Y0: 136, Y1: 420, moreInside: false, flagV: 2.5,
    gut: { x: 656, cls: 'fk-gloss', nameCls: 'fk-name', lh: 16, scanDy: 5, bloodDy: -3, noneDy: 38, scan: ['Visible on scans'], blood: ['Detectable by', 'this blood test'], none: ['Too little for this', 'test to detect'], lane: { blood: ['Blood test positive'] } },
    titleLines: ['Amount of cancer in the body (illustrative)'],
    lanes: { tick: 20, lead: 43, scan: 58, blood: 84, surgery: 114, treat: 142 }, icon: 24, yPin: 8,
    sep: 792,
    read: { x: 824, y: 104, w: 292, valX: 104, pitch: 26 },
    blood: { x: 824, y: 240, horiz: false, len: 216, th: 62, loupe: { cx: 976, cy: 330, r: 40 }, lab: { x: 976, y: 398, anchor: 'middle', lines: ['the tumor’s own mutation', 'identifies it'] }, amount: { x: 906, y: 456 }, note: { x: 906, y: 478, w: 210 } },
    cards: { cols: 2, gap: 56, top: 52 },
  },
  tablet: {
    m: 20, headY: 54, headW: 560, headLines: 2, X0: 64, X1: 440, Y0: 150, Y1: 400, moreInside: false, flagV: 2.5,
    gut: { x: 454, cls: 'fk-gloss', nameCls: 'fk-name', lh: 16, scanDy: 5, bloodDy: -3, noneDy: 36, scan: ['Visible on scans'], blood: ['Detectable by', 'this blood test'], none: ['Too little for this', 'test to detect'], lane: { blood: ['Blood test positive'] } },
    titleLines: ['Amount of cancer in the body (illustrative)'],
    lanes: { tick: 20, lead: 43, scan: 58, blood: 84, surgery: 114, treat: 142 }, icon: 22, yPin: 7,
    sep: null,
    read: { x: 20, y: 600, w: 250, valX: 96, pitch: 26 },
    blood: { x: 300, y: 600, horiz: true, len: 168, th: 46, loupe: { cx: 546, cy: 639, r: 32 }, lab: { x: 580, y: 696, anchor: 'end', lines: ['the tumor’s own', 'mutation', 'identifies it'] }, amount: { x: 300, y: 696 }, note: { x: 300, y: 718, w: 170 } },
    cards: { cols: 2, gap: 32, top: 40 },
  },
  compact: {
    m: 14, headY: 54, headW: 300, headLines: 2, X0: 40, X1: 232, Y0: 148, Y1: 348, moreInside: true, flagV: 4.55,
    gut: { x: 242, cls: 'fk-ctx', nameCls: 'fk-ctx', lh: 15, scanDy: 4, bloodDy: -26, noneDy: 22, scan: ['Visible on', 'scans'], blood: ['Detectable', 'by this', 'blood test'], none: ['Too little', 'for this test', 'to detect'], lane: { blood: ['Blood test', 'positive'] } },
    titleLines: ['Amount of cancer in the body', '(illustrative)'],
    lanes: { tick: 18, lead: 40, scan: 54, blood: 80, surgery: 108, treat: 134 }, icon: 19, yPin: 6,
    sep: null,
    read: { x: 14, y: 520, w: 300, valX: 84, pitch: 24 },
    blood: { x: 14, y: 620, horiz: true, len: 184, th: 40, loupe: { cx: 284, cy: 652, r: 28 }, lab: { x: 314, y: 702, anchor: 'end', lines: ['the tumor’s own', 'mutation', 'identifies it'] }, amount: { x: 14, y: 702 }, note: { x: 14, y: 722, w: 190 } },
    cards: { cols: 1, gap: 0, top: 36 },
  },
};

const CSS = `
[data-figure="${ID}"] .ct-play { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 18px; }
[data-figure="${ID}"] .ct-play .slider { flex: 1 1 14rem; min-width: 12rem; }
[data-figure="${ID}"] .switch[hidden] { display: none; }
[data-figure="${ID}"].is-compact .fig__controls .segmented, [data-figure="${ID}"].is-compact .fig__controls .segmented__track { width: 100%; }
[data-figure="${ID}"].is-compact .fig__controls .segmented__track { flex-direction: column; border-radius: 14px; padding: 4px; gap: 3px; }
[data-figure="${ID}"].is-compact .fig__controls .segmented__opt { width: 100%; justify-content: center; height: 44px; border-radius: 10px; }
[data-figure="${ID}"] svg .ck-cursor__rule { display: none; }
[data-figure="${ID}"] svg .ct-frag .s { fill: none; stroke: var(--ck-muted); stroke-width: 1.1; stroke-linecap: round; transition: stroke 0.3s ease; }
[data-figure="${ID}"] svg .ct-frag .tk { stroke-width: 1.8; stroke-linecap: round; opacity: 0; transition: opacity 0.3s ease; }
[data-figure="${ID}"] svg .ct-frag.is-tumor .s { stroke: var(--ck-stroke-cancer); stroke-width: 1.5; }
[data-figure="${ID}"] svg .ct-frag.is-tumor .tk { opacity: 1; }
[data-figure="${ID}"] svg .ct-hit { fill: none; stroke: transparent; stroke-width: 16; pointer-events: stroke; }
[data-figure="${ID}"] svg .ct-body { font-size: 14px; }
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
  ctx.tag('Illustrative', 'top-right');

  let scen = 'clears';
  let treat = false;
  let t = 0;                 // the time marker (months)
  let playTween = null;
  let pending = null;        // a playback about to start (after a scenario change or the first view)
  let started = false;
  let lastState = '';
  let G = GEO.desktop;
  let E = null;              // drawn elements for the current layout (refilled by draw)

  const key = () => (scen === 'hidden' && treat ? 'hiddenTreated' : scen);
  const current = () => SCENARIOS[key()];
  const valueAt = (x) => current().f(x);
  const statusText = (x) => { const y = valueAt(x); return `scan ${y >= Y.scan ? 'sees cancer' : 'clear'}, blood test ${y >= Y.blood ? 'positive' : 'negative'}`; };
  const names = F.namer(ctx);

  // ---------------------------------------------------------------- the readout's explanation
  const explain = (y) => (y >= Y.scan ? 'Large enough for both tests to find.'
    : y >= Y.blood ? 'Only the blood test can find it.'
      : 'Too little for either test to find.');

  // ---------------------------------------------------------------- draw (per layout)
  function draw(root, L) {
    G = GEO[L.name];
    const compact = L.name === 'compact';
    const ck = chartRoot(root, { plate: true });
    const x = scale({ domain: [0, 24], range: [G.X0, G.X1] });
    const y = scale({ domain: [Y.min, Y.max], range: [G.Y1, G.Y0] });
    const ln = G.lanes;
    const laneY = Object.fromEntries(Object.entries(ln).map(([k, v]) => [k, G.Y1 + v]));
    E = { root, ck, x, y, laneY, compact, L };

    E.head = headline(ck, { x: G.m, y: G.headY, w: G.headW, text: FINDINGS[key()], lines: G.headLines });
    F.lines(ck, G.m, G.Y0 - 34 - (G.titleLines.length - 1) * 16, G.titleLines, 'fk-caps', { lh: 16, fill: F.INK.type2 });

    // zones: the stretch only the blood test sees (one flat band), and the hatched "too little" zone
    F.el('rect', { x: G.X0, y: y(Y.scan), width: G.X1 - G.X0, height: y(Y.blood) - y(Y.scan), 'data-fk-ground': '', style: `fill:${C.band}` }, ck);
    F.el('rect', { x: G.X0, y: y(Y.blood), width: G.X1 - G.X0, height: G.Y1 - y(Y.blood), 'data-fk-ground': '', style: `fill:${hatchFill(ck, F.INK.lead, { spacing: 7, width: 0.8 })}` }, ck);
    // month gridlines, the time axis and its labels
    for (const mo of [6, 12, 18, 24]) F.el('line', { class: 'ck-grid', x1: x(mo), x2: x(mo), y1: G.Y0, y2: G.Y1 }, ck);
    F.el('line', { class: 'ck-axis', x1: G.X0, x2: G.X1, y1: G.Y1, y2: G.Y1 }, ck);
    for (const mo of [0, 6, 12, 18, 24]) {
      F.el('line', { class: 'ck-axis', x1: x(mo), x2: x(mo), y1: G.Y1, y2: G.Y1 + 4 }, ck);
      F.text(ck, x(mo), laneY.tick, String(mo), 'fk-gloss fk-num', { anchor: 'middle', fill: F.INK.type2 });
    }
    F.caps(ck, G.gut.x + (compact ? 10 : 0), laneY.tick, 'Months');
    // the amount axis: no numbers, only "more" and "less"
    F.el('line', { class: 'ck-axis', x1: G.X0, x2: G.X0, y1: G.Y0 - 4, y2: G.Y1 }, ck);
    F.el('path', { d: `M${G.X0 - 4},${G.Y0 + 2}L${G.X0},${G.Y0 - 6}L${G.X0 + 4},${G.Y0 + 2}`, style: `fill:none;stroke:${C.axis};stroke-width:1.3;stroke-linejoin:round` }, ck);
    E.fixedNotes = [];
    if (G.moreInside) {
      E.fixedNotes.push(F.text(ck, G.X0 + 8, G.Y0 + 12, 'more', 'fk-gloss fk-halo', { fill: F.INK.type2 }));
      E.fixedNotes.push(F.text(ck, G.X0 + 8, G.Y1 - 7, 'less', 'fk-gloss fk-halo', { fill: F.INK.type2 }));
    } else {
      F.text(ck, G.X0 - 10, G.Y0 + 8, 'more', 'fk-gloss', { anchor: 'end', fill: F.INK.type2 });
      F.text(ck, G.X0 - 10, G.Y1 - 2, 'less', 'fk-gloss', { anchor: 'end', fill: F.INK.type2 });
    }

    // the time marker's pointer area (under the marks, so a name on a mark still answers a tap)
    E.cursor = cursor(ctx, ck, { scale: x, step: 0.1, value: 0, y0: G.Y0, y1: laneY.blood + 8, label: 'Time marker', format: (v) => monthText(half(v)),
      onMove: (v, { source }) => { if (source === 'pointer') { stopPlay(); setT(v, { user: true }); } } });
    E.cursor.el.setAttribute('tabindex', '-1');
    E.cursor.el.setAttribute('aria-hidden', 'true');

    // the two detection limits: heavier rules with their names at the line ends
    const limit = (v, w, color) => F.el('line', { x1: G.X0, x2: G.X1 + 6, y1: y(v), y2: y(v), style: `stroke:${color};stroke-width:${w}` }, ck);
    limit(Y.scan, 1.4, C.ink2);
    limit(Y.blood, 1.8, C.ink);
    const gx = G.gut.x; const gc = G.gut.cls; const gu = G.gut; const lh = gu.lh;
    F.lines(ck, gx, y(Y.scan) + gu.scanDy, gu.scan, gu.nameCls, { lh, fill: F.INK.type });
    F.lines(ck, gx, y(Y.blood) + gu.bloodDy, gu.blood, gu.nameCls, { lh, fill: F.INK.type });
    F.lines(ck, gx, y(Y.blood) + gu.noneDy, gu.none, gc, { lh, fill: F.INK.type2 });

    // lane names in the gutter
    F.text(ck, gx, laneY.scan + 4.5, 'Scan sees it', gc, { fill: F.INK.type2 });
    F.lines(ck, gx, laneY.blood + 4.5 - (G.gut.lane.blood.length - 1) * 7, G.gut.lane.blood, gc, { lh: 14, fill: F.INK.type });
    F.text(ck, gx, laneY.surgery + 4.5, 'Surgery', gc, { fill: F.INK.type2 });
    F.text(ck, gx, laneY.treat + 4.5, 'Treatment', gc, { fill: F.INK.type2 });
    for (const k of ['scan', 'blood', 'surgery', 'treat']) F.el('line', { x1: G.X0, x2: G.X1, y1: laneY[k], y2: laneY[k], style: `stroke:${C.grid}` }, ck);

    // the scenario: back layer (bars, curves, icons), the marker, then the front layer (its names).
    // The named entities are wrappers that stay; drawScenario refills their content groups.
    E.back = F.g(ck, { class: 'ct-back' });
    E.inkG = F.g(E.back);
    E.curveG = F.g(E.back, { class: 'ct-curve' });
    E.surgW = F.g(ck, { class: 'ct-surgery' }); E.surgC = F.g(E.surgW);
    E.dosesW = F.g(ck, { class: 'ct-doses' }); E.dosesC = F.g(E.dosesW);
    E.markG = F.g(ck, { class: 'ct-mark', 'pointer-events': 'none' });
    E.rule = F.el('path', { d: '', style: `fill:none;stroke:${C.ink2};stroke-width:1` }, E.markG);
    E.dot = F.el('circle', { r: 5.6, style: `fill:${C.surface};stroke:${C.stroke('cancer')};stroke-width:2.6` }, E.markG);
    E.front = F.g(ck, { class: 'ct-front' });
    E.grip = F.g(ck, { class: 'ct-grip', 'pointer-events': 'none' });
    F.el('path', { d: 'M-6,-11H6V-5L0,1L-6,-5Z', fill: F.INK.type }, E.grip);
    E.when = F.text(ck, 0, G.Y0 - 15, '', 'ck-val is-strong fk-halo', { anchor: 'middle', attrs: { 'pointer-events': 'none' } });

    if (G.sep) F.el('line', { x1: G.sep, x2: G.sep, y1: G.Y0 - 40, y2: laneY.treat + 10, stroke: F.INK.frame, 'stroke-width': 1 }, ck);
    drawReadout(ck);
    drawBlood(ck);
    let bottom = Math.max(laneY.treat + 16, E.bloodBottom || 0);
    bottom = drawCards(ck, bottom + G.cards.top);
    const foot = textBlock(ck, { x: G.m, y: bottom + 36, w: L.w - 2 * G.m, text: FOOTNOTE, className: 'ck-src', fill: F.INK.type2, lh: 16 });
    E.bottom = foot.bottom;

    drawScenario({ animate: false });
    names.add(E.surgW, { kind: 'surgery', name: 'Surgery', gloss: ['The tumor that scans can see is removed.'], pad: 6 });
    names.add(E.dosesW, { kind: 'doses', name: 'Treatment', gloss: ['Each mark is a dose of a drug antibody.'], pad: 4 });
    renderHead();
  }

  // ---------------------------------------------------------------- readout at the time marker
  function drawReadout(ck) {
    const R = G.read;
    E.readHead = F.caps(ck, R.x, R.y, '');
    const row = (yy, label, kind) => {
      F.text(ck, R.x, yy, label, 'fk-gloss', { fill: F.INK.type2 });
      const sw = F.el('rect', { x: R.x + R.valX, y: yy - 9.5, width: 18, height: 8 }, ck);
      const val = F.text(ck, R.x + R.valX + 26, yy, '', 'fk-name');
      return { sw, val, kind, on: null };
    };
    E.rScan = row(R.y + 28, 'Scan', 'scan');
    E.rBlood = row(R.y + 28 + R.pitch, 'Blood test', 'blood');
    E.explain = textBlock(ck, { x: R.x, y: R.y + 30 + 2 * R.pitch, w: R.w, text: '', className: 'fk-gloss', lh: 17, max: 1 });
    E.explainText = null;
  }
  const barColor = (kind) => (kind === 'blood' ? C.stroke('cancer') : C.context);
  function paintRow(r, on, word) {
    if (r.on === on) return;
    r.on = on;
    r.sw.setAttribute('style', on ? `fill:${barColor(r.kind)}` : `fill:none;stroke:${C.muted};stroke-width:1.2`);
    r.val.textContent = word;
    r.val.style.fill = on ? F.INK.type : F.INK.type2;
  }

  // ---------------------------------------------------------------- the blood sample
  function drawBlood(ck) {
    const B = G.blood;
    const grp = F.g(ck, { class: 'ct-tube' });
    F.caps(ck, B.x, B.y, 'Blood sample');
    const tw = B.th; const th = B.len; const r = tw / 2;
    // the tube in its own frame (x across 0..tw, y along 0..th, cap at y < 0); turned on its side where it lies
    const T0 = B.horiz ? { x: B.x + 22, y: B.y + 16 + tw } : { x: B.x, y: B.y + 34 };
    const frame = F.g(grp, { transform: B.horiz ? `translate(${T0.x} ${T0.y}) rotate(-90)` : `translate(${T0.x} ${T0.y})` });
    F.el('path', { d: `M0,0V${th - r}A${r},${r} 0 0 0 ${tw},${th - r}V0Z`, fill: F.INK.paper, stroke: F.INK.lead, 'stroke-width': 1.5 }, frame);
    F.tile(frame, tw / 2, -10, tw + 10, 22, 4, 'none', { lw: 1.2 });
    const N = Math.round((tw * th) / (B.horiz ? 128 : 112));
    const Lf = B.horiz ? 10 : 11;
    const R = rng(1207);
    const pts = [];
    const minD = B.horiz ? 9.4 : 10.4;
    let guard = 0;
    while (pts.length < N && guard++ < 20000) {
      const px = 7 + R() * (tw - 14); const py = 10 + R() * (th - 16);
      if (py > th - r && Math.hypot(px - r, py - (th - r)) > r - 8) continue;
      if (pts.some((p) => Math.hypot(p.x - px, p.y - py) < minD)) continue;
      pts.push({ x: px, y: py, a: R() * 180 });
    }
    const [d1, d2] = helixD(Lf, Lf * 0.2);
    const frags = pts.map((p) => {
      const fg = F.g(frame, { class: 'ct-frag', transform: `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.a.toFixed(0)})` });
      F.el('path', { class: 's', d: d1 }, fg);
      F.el('path', { class: 's', d: d2 }, fg);
      F.el('path', { class: 'tk', d: `M${(Lf * 0.12).toFixed(1)},-3.2V3.2`, stroke: F.ROLE.hot.lit }, fg);
      return { ...p, g: fg };
    });
    // tumor fragments light up in a fixed order; the first sits where the loupe looks
    const toStage = (p) => (B.horiz ? { x: T0.x + p.y, y: T0.y - p.x } : { x: T0.x + p.x, y: T0.y + p.y });
    const lp = B.loupe;
    const aim = B.horiz ? { x: tw / 2, y: th * 0.78 } : { x: tw / 2, y: th * 0.3 };
    const order = frags.map((f, i) => i).sort((a, b) => Math.hypot(frags[a].x - aim.x, frags[a].y - aim.y) - Math.hypot(frags[b].x - aim.x, frags[b].y - aim.y));
    const first = order.shift();
    const perm = [first, ...order.map((i) => ({ i, k: R() })).sort((a, b) => a.k - b.k).map((o) => o.i)];
    names.add(grp, { kind: 'tube', name: 'Blood sample', gloss: ['DNA fragments from dying cells, most', 'from healthy cells. Tumor fragments', 'carry the tumor’s mutations.'], pad: 4 });

    // the loupe on the first tumor fragment
    const at = toStage(frags[first]);
    E.loupeG = F.g(ck, { class: 'ct-loupe' });
    const L2 = F.loupe(E.loupeG, { cx: lp.cx, cy: lp.cy, r: lp.r, from: { x: at.x, y: at.y, r: 8 }, k: 1 });
    const big = F.g(L2.inner, { class: 'ct-frag is-tumor', transform: `rotate(-18) scale(${(lp.r / 10).toFixed(2)})` });
    const [b1, b2] = helixD(Lf, Lf * 0.2);
    F.el('path', { class: 's', d: b1, style: 'stroke-width:0.5' }, big);
    F.el('path', { class: 's', d: b2, style: 'stroke-width:0.5' }, big);
    F.el('path', { class: 'tk', d: `M${(Lf * 0.12).toFixed(1)},-3V3`, stroke: F.ROLE.hot.lit, style: 'stroke-width:0.75' }, big);
    F.lines(E.loupeG, B.lab.x, B.lab.y, B.lab.lines, 'fk-gloss', { lh: 16, anchor: B.lab.anchor === 'middle' ? 'middle' : B.lab.anchor === 'end' ? 'end' : null, fill: F.INK.type });
    E.amount = F.el('text', { class: 'fk-gloss', x: B.amount.x, y: B.amount.y, style: `fill:${F.INK.type}` }, ck);
    F.el('tspan', { text: 'Tumor DNA fragments: ' }, E.amount);
    E.amountWord = F.el('tspan', { text: '', style: 'font-weight:650' }, E.amount);
    const nb = textBlock(ck, { x: B.note.x, y: B.note.y, w: B.note.w, text: NOTE_RARER, className: 'fk-note', fill: F.INK.type3, lh: 16 });
    E.bloodBottom = nb.bottom;
    E.frags = frags; E.perm = perm; E.nFrag = -1;
  }
  function paintBlood(v) {
    const n20 = fragmentsFor(v);
    if (n20 === E.nFrag) return;
    E.nFrag = n20;
    const n = n20 === 0 ? 0 : Math.max(1, Math.round((n20 * E.frags.length) / FRAG_REF));
    E.perm.forEach((i, k) => E.frags[i].g.classList.toggle('is-tumor', k < n));
    F.setAlpha(E.loupeG, n === 0 ? 0 : 1);
    E.amountWord.textContent = amountWord(n20);
  }

  // ---------------------------------------------------------------- the two real trials
  function drawCards(ck, top) {
    const { cols, gap } = G.cards;
    const W = E.L.w - 2 * G.m;
    const cw = cols === 2 ? (W - gap) / 2 : W;
    let bottom = top;
    let y0 = top;
    CARDS.forEach((c, i) => {
      const cx = G.m + (cols === 2 ? i * (cw + gap) : 0);
      const cy = cols === 2 ? top : y0;
      F.el('line', { x1: cx, x2: cx + cw, y1: cy, y2: cy, stroke: F.INK.frame, 'stroke-width': 1 }, ck);
      F.caps(ck, cx, cy + 24, c.kicker);
      F.text(ck, cx, cy + 48, c.title, 'fk-head', { fill: F.INK.type });
      const b = rich(ck, { x: cx, y: cy + 74, w: cw, parts: c.body, className: 'fk-gloss ct-body', fill: F.INK.type, lh: 20 });
      const s = rich(ck, { x: cx, y: b.bottom + 24, w: cw, parts: c.src, className: 'ck-src', lh: 16 });
      bottom = Math.max(bottom, s.bottom);
      y0 = s.bottom + 36;
    });
    return bottom;
  }

  // ---------------------------------------------------------------- the scenario layer
  function drawScenario({ animate = false } = {}) {
    if (!E) return;
    const { x, y, laneY, compact } = E;
    for (const gp of [E.inkG, E.curveG, E.surgC, E.dosesC, E.front]) gp.replaceChildren();
    const sc = current();
    const ink = E.inkG;
    const pts = (f) => { const out = []; for (let m = 0; m <= 24 + 1e-9; m += 0.05) out.push([x(m), y(f(m))]); return out; };
    const notes = [];   // boxes the time marker skips, so it never runs through a word

    // status lanes: when each test detects the cancer (dashed outlines: the untreated course)
    const ghost = scen === 'hidden' && treat ? SCENARIOS.hidden : null;
    const bars = (f, level, laneKey, color, outline = false) => {
      for (const [a, b] of above(f, level)) {
        const w = Math.max(1, x(b) - x(a));
        F.el('rect', outline
          ? { x: x(a) + 0.6, y: laneY[laneKey] - 3.4, width: Math.max(0, w - 1.2), height: 6.8, style: `fill:none;stroke:${C.context};stroke-width:1.2`, 'stroke-dasharray': '3 2.5' }
          : { x: x(a), y: laneY[laneKey] - 4, width: w, height: 8, style: `fill:${color}` }, ink);
      }
    };
    if (ghost) { bars(ghost.f, Y.scan, 'scan', null, true); bars(ghost.f, Y.blood, 'blood', null, true); }
    bars(sc.f, Y.scan, 'scan', C.context);
    bars(sc.f, Y.blood, 'blood', C.stroke('cancer'));

    // lead time: from the blood test turning positive to a scan seeing it (untreated, where the toggle is on)
    if (sc.lead) {
      const [a, b] = sc.lead.map(x);
      const ly = laneY.scan;
      const lt = F.text(E.front, (a + b) / 2, laneY.lead, 'Lead time: months', 'fk-gloss fk-halo', { anchor: 'middle', fill: F.INK.type });
      lt.style.fontWeight = 600;
      notes.push(lt);
      let lb = null;
      try { lb = lt.getBBox(); } catch { /* not rendered */ }
      // a dashed drop from each crossing to the lane where it shows, broken at the month labels and the name
      const drop = (px, py, to, color) => {
        const cuts = [[G.Y1 + 6, G.Y1 + G.lanes.tick + 5]];
        if (lb && px >= lb.x - 4 && px <= lb.x + lb.width + 4) cuts.push([lb.y - 3, lb.y + lb.height + 3]);
        let d = ''; let y0 = py + 5;
        for (const [c0, c1] of cuts.sort((p, q) => p[0] - q[0])) { if (c0 > y0) d += `M${px},${y0}V${c0}`; y0 = Math.max(y0, c1); }
        if (to > y0) d += `M${px},${y0}V${to}`;
        F.el('path', { d, style: `fill:none;stroke:${C.ink3};stroke-width:1`, 'stroke-dasharray': '2 3' }, ink);
        marker(ink, { x: px, y: py, r: MARK.point.series, color });
      };
      drop(a, y(sc.f(sc.lead[0])), laneY.blood - 5, C.stroke('cancer'));
      drop(b, y((ghost || sc).f(sc.lead[1])), ly - 6, ghost ? C.context : C.stroke('cancer'));
      F.el('path', { d: `M${a},${ly - 5}V${ly + 5}M${a},${ly}H${b}M${b},${ly - 5}V${ly + 5}`, style: `fill:none;stroke:${C.ink};stroke-width:1.4`, 'stroke-linecap': 'round' }, ink);
    }

    // the untreated course, as context, when the toggle is on
    if (ghost) {
      line(ink, pts(ghost.f), { curve: 'linear', color: C.context, width: MARK.line.context, dash: '5 4', wipe: false });
      const gxm = compact ? 17.5 : 19;
      const gy = y(ghost.f(gxm));
      const gl = compact
        ? F.lines(E.front, x(gxm), gy - 26, ['without early', 'treatment'], 'fk-gloss fk-halo', { lh: 15, anchor: 'middle', fill: F.INK.type2 })
        : F.text(E.front, x(gxm), gy - 12, 'without early treatment', 'fk-gloss fk-halo', { anchor: 'middle', fill: F.INK.type2 });
      notes.push(gl);
    }

    // the curve: the amount of cancer, in the cancer's deep tone
    const curve = line(E.curveG, pts(sc.f), { curve: 'linear', color: C.stroke('cancer'), width: MARK.line.subject, drawIn: true });

    // relapse: the blood test rises while scans are still clear
    let flagG = null;
    if (sc.flag != null) {
      flagG = F.g(E.front, { class: 'ct-flag' });
      const fx0 = x(sc.flag); const fy0 = y(sc.f(sc.flag));
      // the name stands above the point, where the curve leaves room: in the band on wide plots, over the
      // scan line on the phone's narrow one
      const ty = y(G.flagV);
      F.leader(flagG, [[fx0, ty + 5], [fx0, fy0 - 6]], { dot: false });
      marker(flagG, { x: fx0, y: fy0, r: MARK.point.series, color: C.stroke('cancer') });
      notes.push(F.text(flagG, fx0, ty, 'blood test rises', 'fk-gloss fk-halo', { anchor: 'middle', fill: F.INK.type }));
    }

    // events: surgery and the doses of treatment (drug antibodies)
    if (sc.surgery) ctx.iconSVG('scalpel', { x: x(SURGERY), y: laneY.surgery, size: G.icon, color: F.INK.type, strokeWidth: 1.8 }, E.surgC);
    E.surgW.setAttribute('display', sc.surgery ? 'inline' : 'none');
    const dg = E.dosesC;
    if (sc.doses.length > 1) F.el('line', { x1: x(sc.doses[0]), x2: x(sc.doses[sc.doses.length - 1]), y1: laneY.treat, y2: laneY.treat, style: `stroke:${C.muted};stroke-width:2` }, dg);
    // every dose is drawn; on a narrow plot the pins shrink to keep a gap (a pin is 15.6/7 of its size wide)
    const pitch = Math.min(Infinity, ...sc.doses.slice(1).map((mo, k) => x(mo) - x(sc.doses[k])));
    const pin = Math.min(G.yPin, ((pitch - 3.5) * 7) / 15.6);
    for (const mo of sc.doses) F.yPin(dg, { x: x(mo), y: laneY.treat - pin * 0.15, ang: 90, size: pin, variant: 'drug' });
    E.dosesW.setAttribute('display', sc.doses.length ? 'inline' : 'none');

    E.curve = curve;
    E.notes = notes;
    E.scenExtras = [ink, E.surgC, E.dosesC, flagG].filter(Boolean);
    if (animate && !ctx.reducedMotion && ctx.visible) {
      curve.drawIn({ duration: 0.7 });
      gsap.fromTo(E.scenExtras, { opacity: 0 }, { opacity: 1, duration: F.DUR.fade, delay: 0.35, ease: F.EASE.fade });
      gsap.fromTo(E.front, { opacity: 0 }, { opacity: 1, duration: F.DUR.fade, delay: 0.5, ease: F.EASE.fade });
    } else {
      curve.drawIn({ duration: 0 });
      gsap.set([...E.scenExtras, E.front], { opacity: 1 });
    }
    E.head.set(FINDINGS[key()]);
    names.sync();
  }

  // ---------------------------------------------------------------- the time marker
  function noteBoxes() {
    return [...E.notes, ...E.fixedNotes].map((n) => { try { const b = n.getBBox(); return { x0: b.x - 4, x1: b.x + b.width + 4, y0: b.y - 3, y1: b.y + b.height + 3 }; } catch { return null; } }).filter(Boolean);
  }
  function renderHead() {
    if (!E) return;
    const { x, y } = E;
    const v = valueAt(t);        // the dot rides the curve at the exact time
    const vr = valueAt(half(t)); // the readout states the month it names
    const X = Math.round(x(t) * 100) / 100;
    // the hairline from the plot's top to the blood-test lane, broken at the month labels and at every word
    const cuts = [[G.Y1 + 6, G.Y1 + G.lanes.tick + 5], ...noteBoxes().filter((b) => X >= b.x0 && X <= b.x1).map((b) => [b.y0, b.y1])].sort((a, b) => a[0] - b[0]);
    let d = ''; let y0 = G.Y0; const yEnd = E.laneY.blood + 8;
    for (const [a, b] of cuts) { if (a > y0) d += `M${X} ${y0}V${Math.min(a, yEnd)}`; y0 = Math.max(y0, b); }
    if (y0 < yEnd) d += `M${X} ${y0}V${yEnd}`;
    E.rule.setAttribute('d', d);
    E.dot.setAttribute('cx', X); E.dot.setAttribute('cy', y(Math.max(Y.min, Math.min(Y.max, v))));
    E.grip.setAttribute('transform', `translate(${F.fx(X)} ${G.Y0})`);
    E.when.setAttribute('x', F.fx(Math.max(G.X0 + 30, Math.min(G.X1 - 10, X))));
    const mt = monthText(half(t));
    if (E.when.textContent !== mt) { E.when.textContent = mt; E.readHead.textContent = `At ${mt.toLowerCase()}`; }
    paintRow(E.rScan, vr >= Y.scan, vr >= Y.scan ? 'sees cancer' : 'clear');
    paintRow(E.rBlood, vr >= Y.blood, vr >= Y.blood ? 'positive' : 'negative');
    const ex = explain(vr);
    if (ex !== E.explainText) { E.explainText = ex; E.explain.set(ex); }
    paintBlood(vr);
    E.cursor.set(t, { silent: true });
  }
  function setT(v, { user = false } = {}) {
    t = Math.max(0, Math.min(24, v));
    slider?.set(half(t), { silent: true });
    renderHead();
    const st = statusText(half(t));
    if (user && st !== lastState) ctx.announce(`${monthText(half(t))}: ${st}`);
    lastState = st;
  }
  function startPlay({ fromStart = true } = {}) {
    stopPlay();
    if (fromStart) setT(0);
    play?.set(true);
    const proxy = { v: t };
    playTween = gsap.to(proxy, {
      v: 24, duration: 6 * ((24 - t) / 24), ease: 'none',
      onUpdate: () => setT(proxy.v),
      onComplete: () => { playTween = null; play?.set(false); ctx.announce(`${monthText(24)}: ${statusText(24)}`); },
    });
  }
  function stopPlay() {
    if (pending) { pending.kill(); pending = null; }
    if (playTween) { playTween.kill(); playTween = null; }
    play?.set(false);
  }

  // ---------------------------------------------------------------- scenarios
  function setScenario(v) {
    if (v === scen) return;
    scen = v;
    seg.set(v);
    scenarioChanged();
  }
  function scenarioChanged() {
    toggle.el.hidden = scen !== 'hidden';
    syncCaption();
    stopPlay();
    drawScenario({ animate: started });
    ctx.announce(`${current().label}${scen === 'hidden' && treat ? ', treated when the blood test turns positive' : ''}. ${ctx.steps[current().cap]?.text || ''}`);
    if (!started) { setT(ctx.reducedMotion ? 24 : 0); return; }
    if (ctx.reducedMotion || !ctx.visible) setT(24);
    else { setT(0); pending = gsap.delayedCall(0.35, () => { pending = null; startPlay({ fromStart: true }); }); }
  }

  // ---------------------------------------------------------------- captions: the intro, then the active scenario's
  const intro = ctx.h('p', { html: ctx.steps[0]?.html || '' });
  const capWrap = ctx.h('div', { class: 'fig__steps' });
  const capEls = [1, 2, 3, 4].map((i) => {
    const c = ctx.h('div', { class: 'fig__step', 'aria-hidden': 'true' }, ctx.h('p', { class: 'fig__step-text', html: ctx.steps[i]?.html || '' }));
    capWrap.append(c);
    return c;
  });
  ctx.caption.append(intro, capWrap);
  function syncCaption() {
    const k = current().cap - 1;
    capEls.forEach((c, i) => { c.classList.toggle('is-active', i === k); c.setAttribute('aria-hidden', String(i !== k)); });
  }

  // ---------------------------------------------------------------- stage, then the controls under it
  let seg = null; let toggle = null; let play = null; let slider = null;
  await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    draw,
    svg: { interactive: true, label: 'Illustrative chart: the amount of cancer in the body over 24 months, with the levels that scans and a blood test can detect, and lanes showing when each test detects it. Use the time slider under the chart to move through time.' },
  });

  seg = ctx.ui.segmented({ label: 'Scenario', hideLabel: true, value: scen, options: OPTIONS, onChange: (v) => setScenario(v) });
  toggle = ctx.ui.toggle({ label: 'Treat when the blood test turns positive', checked: false, onChange: (on) => { treat = on; scenarioChanged(); } });
  toggle.el.hidden = true;
  const playRow = ctx.h('div', { class: 'ct-play' });
  ctx.controls.append(playRow);
  play = ctx.ui.playPause({ playing: false, parent: playRow, onChange: (on) => (on ? startPlay({ fromStart: t >= 24 - 1e-6 }) : stopPlay()) });
  slider = ctx.ui.slider({
    label: 'Time', min: 0, max: 24, step: 0.5, value: 0, parent: playRow,
    format: (v) => monthText(Number(v)), describe: (v) => `${monthText(Number(v))}: ${statusText(Number(v))}`,
    onInput: (v) => { stopPlay(); setT(Number(v), { user: true }); },
  });

  syncCaption();
  setT(ctx.reducedMotion ? 24 : 0);
  if (!ctx.reducedMotion) gsap.set(E.curve.path, { drawSVG: '0%' });

  ctx.onceVisible(() => {
    started = true;
    if (ctx.reducedMotion) { setT(24); return; }
    E.curve.drawIn({ duration: 0.7 });
    if (!playTween && t === 0) pending = gsap.delayedCall(0.4, () => { pending = null; startPlay({ fromStart: true }); });
  }, 0.4);

  let wasPlaying = false;
  ctx.track({
    pause() { if (playTween && !playTween.paused()) { wasPlaying = true; playTween.pause(); } },
    resume() { if (wasPlaying && playTween) playTween.resume(); wasPlaying = false; },
    stop() { stopPlay(); },
  });

  return { destroy() { stopPlay(); } };
}
