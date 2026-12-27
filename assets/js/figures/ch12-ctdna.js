// ch12-ctdna — "Tumor DNA in the blood" (Figure 12.4)
//
// An ILLUSTRATIVE time chart of the amount of cancer in the body over 24 months, with two detection
// limits: what scans can see (upper line) and what a sensitive blood test for circulating tumor DNA
// can detect (lower line; below it a hatched "too little" zone that stays in every scenario: no test
// is perfect). Three scenarios, plus a "treat when the blood test turns positive" toggle in the
// second. Under the plot, two status lanes show when each test detects the cancer, so the lead time is
// a length; then the surgery and treatment lanes. A time marker (Play, drag on the chart, or the
// slider) drives the two tests, each drawn as what it looks at, with its result beside it: a scan (a slice
// through the chest, where a tumor over the scan line is a pale plum spot and a smaller one leaves no trace) and
// a blood sample whose tumor fragments track the curve (a tube whose red cells have settled, the DNA fragments
// adrift in the plasma over them). The mass under the curve is deepest in the months when only the blood test finds the
// cancer; a strip in that tone joins the two limits at the plot's end, with its name. Real trial numbers appear only in the two trial notes at the foot
// (verbatim from the draft).
//
// Focus chart style (FIGURE-AUDIT §4, Charts; docs/shared/chart.md §0a): the finding top left, the
// curve is an entity (cancer) in its deep tone with the subject's weight, over the mass of cancer it
// measures; names on the lines and lanes, the footnote and sources at the foot. Captions are the draft's steps (ctx.steps): the intro always, then
// the active scenario's.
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
    pts: [[0, 4.5], [0.9, 4.6], [1.15, -0.5], [2, -0.36], [3, 0], [6, 1.5], [11, 3], [15, 3.95], [19, 4.65], [24, 5.2]],
  },
  hiddenTreated: {
    label: 'Hidden leftover', cap: 4, surgery: true, doses: [3, 5, 7, 9, 11, 13], lead: [3, 11],
    pts: [[0, 4.5], [0.9, 4.6], [1.15, -0.5], [2, -0.36], [3, 0], [4, 0.6], [5.5, 0.45], [7, 0.05], [9, -0.3], [12, -0.38], [24, -0.4]],
  },
  relapse: {
    label: 'Relapse after response', cap: 3, surgery: false, doses: [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22], flag: 12,
    pts: [[0, 4.5], [1, 4.3], [2, 4.0], [3, 3.55], [4, 2.95], [5, 2.15], [6, 1.55], [7, 1.08], [8, 0.72], [9, 0.52], [10, 0.5], [11, 0.66],
      [12, 1.0], [14, 1.75], [17, 3.0], [20, 4.05], [24, 5.2]],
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
    body: ['After surgery, patients had repeated blood tests for up to a year. 250 eligible patients who turned ctDNA-positive were randomized: median survival ', { b: '32.8 months' }, ' with atezolizumab vs ', { b: '21.1 months' }, ' with placebo. Of 357 who stayed ctDNA-negative and received no immunotherapy, ', { b: '88%' }, ' were disease-free at two years. The US FDA approved this approach in May 2026.'],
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
// Tumor fragments, 0 to 20; a tube shows them in proportion, `most` of its own at 20, and one where the word is "few".
const fragmentsFor = (y) => (y < Y.blood ? 0 : Math.max(1, Math.min(20, Math.round(1 + 19 * (Math.min(y, 5) / 5) ** 1.25))));
const amountWord = (n) => (n === 0 ? 'none' : n <= 3 ? 'few' : 'some');
const monthText = (t) => `Month ${Number.isInteger(t) ? t : t.toFixed(1)}`;
const half = (t) => Math.round(t * 2) / 2;

/** a vertical line at x from y0 to y1, broken at `cuts` ([from, to], …), as path data; a scrap left between two cuts goes too */
function brokenV(x, y0, y1, cuts) {
  let d = '';
  for (const [a, b] of [...cuts, [y1, y1]].sort((p, q) => p[0] - q[0])) {
    const end = Math.min(a, y1);
    if (end - y0 > 8) d += `M${x} ${y0}V${end}`;
    y0 = Math.max(y0, b);
  }
  return d;
}

// Seeded PRNG (mulberry32).
function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// The blood sample's own tones: a tumor's DNA in the cancer's plum, everyone else's in a quiet grey; plasma, red cells.
const { cyt: CYT, nuc: NUC } = F.CELL.cancer;
const DNA_TUMOR = { back: F.T(F.mix(NUC.base, CYT.deep, 0.25), NUC.base, NUC.core, NUC.paper), front: F.T(F.mix(NUC.base, CYT.deep, 0.62), NUC.base, NUC.core, NUC.paper) };
const DNA_HEALTHY = { back: F.quiet(F.MOL.self, 0.86), front: F.quiet(F.MOL.self, 0.7) };
const DNA_FOUND = { back: DNA_TUMOR.back, front: { ...DNA_TUMOR.front, base: F.mix(DNA_TUMOR.front.base, DNA_TUMOR.back.deep, 0.55) } };      // the tumor's at a fragment's size: deep enough to be found
const PLASMA = F.mix(F.LYMPH.base, F.INK.paper, 0.45), RED = F.quiet(F.BLOOD, 0.75);
// the amount of cancer as a mass under its curve: deep where only the blood test can find it, pale where a scan sees it
// too, or neither does
const MASS = { blood: F.mix(CYT.base, F.INK.plate, 0.12), other: F.mix(CYT.base, F.INK.plate, 0.62) };
// a scan's greys, from air to bone, printed in the pen's own black
const FILM = Object.fromEntries(Object.entries({ air: 0.2, lung: 0.27, vein: 0.47, fat: 0.42, flesh: 0.59, heart: 0.66, bone: 0.92 }).map(([k, v]) => [k, F.mix(F.PEN, F.INK.paper, v)]));
const FILM_H = 0.59;         // a film's height for its width
const TILT = -18;            // how the fragment under the loupe lies, in the tube and in the loupe alike

/**
 * A short piece of double helix L long about (0, 0), as an SVG string: too small for the kit's inked one (dnaHelix,
 * which the loupe shows), so two ribbons without a contour, the far one under the rungs and the near one over them;
 * mut marks the pair that stands tallest near the middle in vermilion.
 */
function fragment({ L, amp, period, phase = 0, w, tones, mut = false }) {
  const lag = 0.74 * Math.PI, n = Math.round(L / 1.1), k = (2 * Math.PI) / period, r1 = (v) => Math.round(v * 10) / 10;
  const Yy = (x, o) => amp * Math.sin(x * k + phase + o), d = ['', ''];
  for (const o of [0, lag]) {
    let was = null, p0 = '';
    for (let i = 0; i <= n; i++) {
      const x = -L / 2 + (L * i) / n, near = Math.cos(x * k + phase + o) >= 0 ? 1 : 0, q = `${r1(x)} ${r1(Yy(x, o))}`;
      d[near] += was === near ? `L${q}` : was === null ? `M${q}` : `M${p0}L${q}`;
      was = near; p0 = q;
    }
  }
  const pair = (x) => { const a = Yy(x, 0), b = Yy(x, lag); return [Math.min(a, b), Math.max(a, b)]; };
  const line = (dd, stroke, sw, more = '') => `<path d="${dd}" stroke="${stroke}" stroke-width="${F.fx(sw)}"${more}/>`;
  const round = ' stroke-linecap="round" stroke-linejoin="round"';
  let rungs = '', out = line(d[0], tones.back.deep, w, round);
  for (let x = -L / 2 + 1; x < L / 2; x += 1.9) { const [y0, y1] = pair(x); if (y1 - y0 > amp * 0.7) rungs += `M${r1(x)} ${r1(y0)}V${r1(y1)}`; }
  out += line(rungs, tones.back.deep, 0.6);
  if (mut) {
    let bx = 0, tall = 0;
    for (let x = -L / 4; x <= L / 4; x += 0.4) { const [y0, y1] = pair(x); if (y1 - y0 > tall) { tall = y1 - y0; bx = x; } }
    const [y0, y1] = pair(bx), bar = (e) => `M${r1(bx)} ${r1(y0 - e)}V${r1(y1 + e)}`;
    out += line(bar(0.8), F.PEN, 3.5) + line(bar(0.4), F.ROLE.hot.lit, 2.5);
  }
  return out + line(d[1], tones.front.base, w * 1.15, round);
}
/** whether two sticks (each its points along its length, its middle at [2]) keep gap apart */
function apart(P, Q, L, gap) {
  if (Math.hypot(P[2][0] - Q[2][0], P[2][1] - Q[2][1]) > L + gap) return true;
  for (const [a, b] of P) for (const [c, d] of Q) if ((a - c) ** 2 + (b - d) ** 2 < gap * gap) return false;
  return true;
}
const along = ({ x, y, a }, L) => { const c = Math.cos(a * F.D2R) * L, s = Math.sin(a * F.D2R) * L; return [-0.5, -0.25, 0, 0.25, 0.5].map((k) => [x + c * k, y + s * k]); };

/** a closed outline through a few points */
const closedD = (pts, n = pts.length) => pts.reduce((d, p, i) => {
  const a = pts[(i + n - 1) % n], c = pts[(i + 1) % n], e = pts[(i + 2) % n], f1 = (v) => F.fx(v);
  return `${d}${i ? '' : `M${f1(p[0])},${f1(p[1])}`}C${f1(p[0] + (c[0] - a[0]) / 6)},${f1(p[1] + (c[1] - a[1]) / 6)} ${f1(c[0] - (e[0] - p[0]) / 6)},${f1(c[1] - (e[1] - p[1]) / 6)} ${f1(c[0])},${f1(c[1])}`;
}, '') + 'Z';
/**
 * A scan: one slice through the chest, w wide and FILM_H w tall from (x, y), the front of the body up, as scans are read.
 * → { grp, set(v) }: v, the amount of cancer; from the scan line up a tumor shows in one lung, larger as it grows.
 */
function chestScan(p, { x, y, w }) {
  const grp = F.g(p, { transform: `translate(${F.fx(x)} ${F.fx(y)})` }), k = w / 120;
  const h = FILM_H * w;
  F.solid(grp, F.rrect(w / 2, h / 2, w, h, 2.5), { lit: FILM.air, sh: F.mix(FILM.air, F.PEN, 0.4), ink: F.PEN }, { size: h, line: true, lw: 1.3 });
  const b = F.g(grp, { transform: `translate(${F.fx(w / 2)} ${F.fx(h / 2)}) scale(${F.fx(0.96 * k)}) translate(-60 -41.7)` });
  const fill = (d, c, more = {}) => F.el('path', { d, fill: c, ...more }, b);
  const stroke = (d, c, sw) => F.el('path', { d, fill: 'none', stroke: c, 'stroke-width': sw, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, b);
  // skin and fat, then the chest's wall
  fill(closedD([[60, 9], [79, 8], [98, 15], [111, 31], [112, 48], [102, 64], [84, 74], [68, 75.5], [60, 73.5], [52, 75.5], [36, 74], [18, 64], [8, 48], [9, 31], [22, 15], [41, 8]]), FILM.fat);
  fill(closedD([[60, 12.5], [79, 12], [95, 18.5], [106.5, 33], [107, 47], [98, 60.5], [82, 70], [67, 71.5], [60, 70], [53, 71.5], [38, 70], [22, 60.5], [13, 47], [13.5, 33], [25, 18.5], [41, 12]]), FILM.flesh);
  // the lungs, and the vessels that branch into them from the middle
  fill(closedD([[49, 18.5], [35, 18.5], [23, 27], [18, 41], [23, 54], [35, 63.5], [46, 65], [51, 57], [49, 47], [45, 38], [50, 28]]), FILM.lung);
  fill(closedD([[69, 18.5], [84, 18.5], [97, 27.5], [102, 41], [97, 54], [85, 63.5], [74, 65], [69, 58], [75, 51], [83, 43], [80, 33], [70, 26]]), FILM.lung);
  stroke('M47 42C42 43 38 40 32 41M42 42.5C39 47 36 49 31 51M46 46C43 52 41 55 40 59M46 38C42 34 40 31 34 29M41 32.5C40 29 40 27 41 24M36 40.5C33 37 30 36 27 36', FILM.vein, 1.1);
  stroke('M79 46C83 48 87 47 93 48M85 47.5C87 52 90 53 92 54M77 50C79 55 81 57 82 60M82 37C86 34 89 34 94 35M85 35C86 30 85 27 83 24M89 47.5C92 45 94 43 97 43', FILM.vein, 1.1);
  // the heart, the great vessels, the airway
  fill(closedD([[56, 24], [66, 24.5], [76, 32], [80.5, 42], [75, 49], [64, 50.5], [54, 48], [49, 41], [51, 31]]), FILM.heart);
  stroke('M60 26C62 33 67 38 74 41', FILM.flesh, 1.3);
  fill(F.circleD(68.5, 56.5, 3.9), FILM.heart);
  fill(F.ellipseD(57.5, 53, 2.5, 1.9), FILM.air);
  // bone: the breastbone, the ribs, a vertebra
  fill(closedD([[53, 13.8], [60, 13], [67, 13.8], [66, 16.6], [60, 17], [54, 16.6]]), FILM.bone);
  stroke('M31 17.2L24 21.5M17.5 29L15.6 35M15.8 46L19 53M27 62.5L34 66.5M89 17.2L96 21.5M102.5 29L104.4 35M104.2 46L101 53M93 62.5L86 66.5', FILM.bone, 2.5);
  fill(closedD([[60, 55.5], [66, 57.5], [66.5, 62.5], [73, 65], [72, 67], [64, 66.8], [61.5, 71.5], [58.5, 71.5], [56, 66.8], [48, 67], [47, 65], [53.5, 62.5], [54, 57.5]]), FILM.bone);
  fill(F.ellipseD(60, 65, 2.2, 1.7), FILM.flesh);
  // the tumor: solid, its edge drawn out into the lung
  const spot = F.g(b, { transform: 'translate(33.5 39.5)' });
  const [edge, core] = [CYT.deep, F.mix(CYT.paper, CYT.base, 0.35)].map((c) => F.el('path', { fill: c }, spot));
  const lump = (r) => F.blobD(0, 0, (t) => r * (1 + 0.1 * Math.sin(3 * t + 0.6) + 0.07 * Math.sin(7 * t + 2)), { n: 40 });
  return {
    grp,
    set(v) {
      F.setAlpha(spot, v >= Y.scan ? 1 : 0);
      const r = 4 + 4.6 * F.clamp((v - Y.scan) / 2.2, 0, 1);
      edge.setAttribute('d', lump(r + 0.9)); core.setAttribute('d', lump(r - 0.3));
    },
  };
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
  tablet: { w: 600, h: 1164 },
  compact: { w: 328, h: 1352 },
};
// m: margin. X0–X1, Y0–Y1: the plot. gut: the line and lane names right of the plot. lanes: y of each
// lane under the plot. only: the name of the stretch between the two limits (its first line, under the scan line), or, in a
// narrow gutter, where its key stands. read: the time marker's month and what it means; scan and test: where each result
// stands (a label, a swatch and a word); film: the scan (its corner and width). blood: the blood sample (glass: the glass's
// top left corner from (x, y); len, th: its length and width; red: how deep the red cells stand; frag: a fragment's
// length; most: the most tumor fragments it shows; card: where its name card stands, over the captions it repeats, and
// the lines of its gloss). doses: where the doses' name card stands (its corner), in one row or
// with the lines of its gloss. flag: the relapse's name (its height in the plot, its
// lines) and the month from which it stands left of the time marker, not right of it. cards: the trials.
const GEO = {
  desktop: {
    m: 36, headY: 50, headW: 740, headLines: 1, X0: 84, X1: 640, Y0: 136, Y1: 420, flag: { v: 2.5, turn: 11.75, lines: ['blood test rises'] },
    gut: { x: 656, cls: 'fk-gloss', nameCls: 'fk-name', lh: 16, scanDy: 5, bloodDy: -3, noneDy: 38, scan: ['Visible on scans'], blood: ['Detectable by', 'this blood test'], none: ['Too little for this', 'test to detect'], lane: { blood: ['Blood test positive'] } },
    only: { dy: 49, lines: ['Only the blood', 'test finds it'] },
    titleLines: ['Amount of cancer in the body (illustrative)'],
    lanes: { tick: 20, lead: 43, scan: 58, blood: 84, surgery: 114, treat: 142 }, icon: 24, yPin: 8,
    doses: { x: 84, y: 579, row: true },
    sep: 792,
    read: { head: [824, 104], say: [824, 124, 292] }, film: [824, 146, 124], scan: { label: [966, 180], word: [966, 202] }, test: { label: [966, 302], word: [966, 324] },
    blood: { x: 824, y: 262, glass: [9, 53], len: 262, th: 72, red: 101, frag: 13, most: 8, aim: 0.33, loupe: { cx: 1020, cy: 400, r: 54 }, lab: { x: 1020, y: 474, anchor: 'middle', lines: ['the tumor’s own mutation', 'identifies it'] }, amount: { x: 930, y: 526 }, note: { x: 930, y: 547, w: 186 },
      card: { x: 930, y: 463, gloss: ['DNA fragments from dying cells,', 'most from healthy cells. Tumor', 'fragments carry the tumor’s', 'mutations.'] } },
    cards: { cols: 2, gap: 56, top: 38 },
  },
  tablet: {
    m: 20, headY: 54, headW: 560, headLines: 1, X0: 64, X1: 440, Y0: 132, Y1: 382, flag: { v: 3.9, turn: 12, lines: ['blood test rises'] },
    gut: { x: 454, cls: 'fk-gloss', nameCls: 'fk-name', lh: 16, scanDy: 5, bloodDy: -3, noneDy: 36, scan: ['Visible on scans'], blood: ['Detectable by', 'this blood test'], none: ['Too little for this', 'test to detect'], lane: { blood: ['Blood test positive'] } },
    only: { dy: 42, lines: ['Only the blood', 'test finds it'] },
    titleLines: ['Amount of cancer in the body (illustrative)'],
    lanes: { tick: 20, lead: 43, scan: 58, blood: 84, surgery: 114, treat: 142 }, icon: 22, yPin: 7,
    doses: { x: 104, y: 475.5, row: true },
    sep: null,
    read: { head: [20, 580], say: [136, 580, 440] }, film: [20, 624, 216], scan: { label: [20, 610], word: [58, 610] }, test: { label: [390, 610], word: [464, 610] },
    blood: { x: 262, y: 610, glass: [6.5, 43], len: 124, th: 50, red: 44, frag: 10.5, most: 4, aim: 0.36, loupe: { cx: 390, cy: 672, r: 40 }, lab: { x: 446, y: 660, lines: ['the tumor’s own', 'mutation', 'identifies it'] }, amount: { x: 340, y: 742 }, note: { x: 340, y: 761, w: 206 },
      card: { x: 340, y: 719, gloss: ['DNA fragments from dying cells, most', 'from healthy cells. Tumor fragments', 'carry the tumor’s mutations.'] } },
    cards: { cols: 2, gap: 32, top: 40 },
  },
  compact: {
    m: 14, headY: 54, headW: 300, headLines: 2, X0: 50, X1: 234, Y0: 148, Y1: 348, flag: { v: 4.55, turn: 12, lines: ['blood test', 'rises'] },
    gut: { x: 244, cls: 'fk-ctx', nameCls: 'fk-ctx', lh: 15, scanDy: 4, bloodDy: -27, noneDy: 25, scan: ['Visible on', 'scans'], blood: ['Detectable', 'by this', 'blood test'], none: ['Too little', 'for this test', 'to detect'], lane: { blood: ['Blood test', 'positive'] } },
    only: { key: [128, 114], lines: ['Only the blood test finds it'] },
    titleLines: ['Amount of cancer in the body', '(illustrative)'],
    lanes: { tick: 18, lead: 40, scan: 54, blood: 80, surgery: 108, treat: 134 }, icon: 19, yPin: 6,
    doses: { x: 14, y: 496, gloss: ['Each mark is a dose', 'of a drug antibody.'] },
    sep: null,
    read: { head: [14, 520], say: [14, 541, 132] }, film: [204, 516, 110], scan: { label: [14, 583], word: [54, 583] }, test: { label: [138, 607], word: [203, 607] },
    blood: { x: 14, y: 607, glass: [6.2, 40], len: 118, th: 48, red: 41, frag: 10.5, most: 3, aim: 0.36, loupe: { cx: 172, cy: 656, r: 33 }, lab: { x: 92, y: 710, lines: ['the tumor’s own mutation identifies it'] }, amount: { x: 92, y: 732 }, note: { x: 92, y: 751, w: 206 },
      card: { x: 88, y: 700, gloss: ['DNA fragments from dying cells, most', 'from healthy cells. Tumor fragments', 'carry the tumor’s mutations.'] } },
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
[data-figure="${ID}"] svg .ct-frag > g { transition: opacity 0.3s ease; }
[data-figure="${ID}"] svg .ct-frag .is-t, [data-figure="${ID}"] svg .ct-frag.is-tumor .is-h { opacity: 0; }
[data-figure="${ID}"] svg .ct-frag.is-tumor .is-t { opacity: 1; }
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
  const names = F.namer(ctx, { onChange: (rec) => { const at = { tube: G.blood.card, doses: G.doses }[rec?.kind]; if (at) seatCard(at); }, keepOut: () => E?.trials });
  /** a name card set where the layout has its place: the blood sample's over the captions it repeats, clear of the loupe;
   *  the doses' by their row, where every lane keeps its bar and its name (row: name and gloss on one line, for a low card) */
  function seatCard({ x, y, row = false }) {
    const card = E?.root.querySelector('.fk-card'), plate = card?.querySelector('.fk-card-plate'), body = card?.querySelector(':scope > g'), ring = card?.firstElementChild;
    if (!plate || !body || ring === plate) return;
    if (row) { const [name, gloss] = body.children, ln = gloss.firstElementChild; ln.setAttribute('x', F.fx(name.getBBox().width + 10)); ln.setAttribute('y', 0); }
    const t = body.getBBox(), py = row ? 5 : 9;
    for (const [k, v] of Object.entries({ x, y, width: t.width + 20, height: t.height + 2 * py })) plate.setAttribute(k, F.fx(v));
    body.setAttribute('transform', `translate(${F.fx(x + 10 - t.x)},${F.fx(y + py - t.y)})`);
    card.querySelector(':scope > .fk-lead')?.remove();
    const b = ring.getBBox(), my = y + 20;
    if (x - b.x - b.width > 4) F.el('path', { d: `M${F.fx(x)},${my}H${F.fx(b.x + b.width)}`, class: 'fk-lead' }, card);
  }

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

    // the mass of cancer, and over it the hatched "too little" zone
    E.massG = F.g(ck, { class: 'ct-mass', 'data-fk-ground': '', 'pointer-events': 'none' });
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
    F.text(ck, G.X0 - (compact ? 7 : 10), G.Y0 + 8, 'more', 'fk-gloss', { anchor: 'end', fill: F.INK.type2 });
    F.text(ck, G.X0 - (compact ? 7 : 10), G.Y1 - 2, 'less', 'fk-gloss', { anchor: 'end', fill: F.INK.type2 });

    // the time marker's pointer area (under the marks, so a name on a mark still answers a tap)
    E.cursor = cursor(ctx, ck, { scale: x, step: 0.1, value: 0, y0: G.Y0, y1: laneY.blood + 8, label: 'Time marker', format: (v) => monthText(half(v)),
      onMove: (v, { source }) => { if (source === 'pointer') { stopPlay(); setT(v, { user: true }); } } });
    E.cursor.el.setAttribute('tabindex', '-1');
    E.cursor.el.setAttribute('aria-hidden', 'true');

    // the two detection limits: heavier rules with their names at the line ends
    // (between them, at the plot's end, a strip in the tone of the mass there: what only the blood test finds)
    F.el('rect', { x: G.X1 + 1, y: y(Y.scan), width: 5, height: y(Y.blood) - y(Y.scan), 'data-fk-ground': '', fill: MASS.blood }, ck);
    const limit = (v, w, color) => F.el('line', { x1: G.X0, x2: G.X1 + 6, y1: y(v), y2: y(v), style: `stroke:${color};stroke-width:${w}` }, ck);
    limit(Y.scan, 1.4, C.ink2);
    limit(Y.blood, 1.8, C.ink);
    const gx = G.gut.x; const gc = G.gut.cls; const gu = G.gut; const lh = gu.lh;
    F.lines(ck, gx, y(Y.scan) + gu.scanDy, gu.scan, gu.nameCls, { lh, fill: F.INK.type });
    F.lines(ck, gx, y(Y.blood) + gu.bloodDy, gu.blood, gu.nameCls, { lh, fill: F.INK.type });
    F.lines(ck, gx, y(Y.blood) + gu.noneDy, gu.none, gc, { lh, fill: F.INK.type2 });
    if (G.only.key) {
      const [kx, ky] = G.only.key;
      F.el('rect', { x: kx, y: ky - 9.5, width: 18, height: 8, fill: MASS.blood }, ck);
      F.lines(ck, kx + 24, ky, G.only.lines, gc, { lh, fill: F.INK.type });
    } else F.lines(ck, gx, y(Y.scan) + G.only.dy, G.only.lines, gc, { lh, fill: F.INK.type });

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
    drawFilm(ck, L);
    drawBlood(ck);
    let bottom = Math.max(laneY.treat + 16, E.bloodBottom || 0);
    bottom = drawCards(ck, bottom + G.cards.top);
    const foot = textBlock(ck, { x: G.m, y: bottom + 36, w: L.w - 2 * G.m, text: FOOTNOTE, className: 'ck-src', fill: F.INK.type2, lh: 16 });
    E.bottom = foot.bottom;

    drawScenario({ animate: false });
    names.add(E.surgW, { kind: 'surgery', name: 'Surgery', gloss: ['The tumor that scans can see is removed.'], pad: 6 });
    names.add(E.dosesW, { kind: 'doses', name: 'Treatment', gloss: G.doses.gloss || ['Each mark is a dose of a drug antibody.'], pad: 4 });
    renderHead();
  }

  // ---------------------------------------------------------------- the time marker's month and the two results
  function drawReadout(ck) {
    const [hx, hy] = G.read.head, [sx, sy, sw] = G.read.say;
    E.readHead = F.caps(ck, hx, hy, '');
    const row = ({ label, word }, name, kind) => {
      F.text(ck, ...label, name, 'fk-gloss', { fill: F.INK.type2 });
      const sw = F.el('rect', { x: word[0], y: word[1] - 9.5, width: 18, height: 8 }, ck);
      const val = F.text(ck, word[0] + 25, word[1], '', 'fk-name');
      return { sw, val, kind, on: null };
    };
    E.rScan = row(G.scan, 'Scan', 'scan');
    E.rBlood = row(G.test, 'Blood test', 'blood');
    E.explain = textBlock(ck, { x: sx, y: sy, w: sw, text: '', className: 'fk-gloss', lh: 17, max: 2 });
    E.explainText = null;
  }
  // ---------------------------------------------------------------- the scan
  function drawFilm(ck, L) {
    const [x, y, w] = G.film;
    const { x: bx, y: by } = G.blood, top = Math.min(by, G.test.label[1]) - 14;      // (its card keeps off the other test)
    const grp = F.g(ck, { class: 'ct-film' });
    E.film = chestScan(grp, { x, y, w });
    names.add(grp, { kind: 'film', name: 'Scan', gloss: ['A slice through the chest. A tumor shows', 'only once it is large enough.'], pad: 2,
      keepOut: [[bx, top, L.x1 - bx, by + G.blood.glass[1] + G.blood.len - top]] });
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
    // the tube stands, its red cells settled at its foot; in its own frame x runs across from 0 to w, y down from its mouth
    // at 0 to h
    const w = B.th; const h = B.len; const r = w / 2; const red = B.red; const L = B.frag;
    const T0 = { x: B.x + B.glass[0], y: B.y + B.glass[1] };
    const tube = F.vial(grp, { x: T0.x, y: T0.y, w, h });
    drawContents(tube.inner, { w, h, red });
    // the stopper's ribs
    const cw = w + Math.max(6, 0.26 * w); const ch = Math.max(10, 0.58 * w); let ribs = '';
    for (let i = 1; i < 8; i++) { const X = r - cw / 2 + (cw * i) / 8; ribs += `M${F.fx(X)},${F.fx(-ch * 0.72)}V${F.fx(-ch * 0.1)}`; }
    F.el('path', { d: ribs, fill: 'none', stroke: F.INK3, 'stroke-width': 0.9, 'stroke-linecap': 'round' }, tube.grp);
    // the fragments: adrift in the plasma, none across another; the first lies where the loupe looks
    const box = { x0: 8, x1: w - 8, y0: 17, y1: h - red - 9 };
    const aim = { x: w - L * 1.46, y: h * B.aim, a: TILT };
    const R = rng(1216); const frags = [{ ...aim, pts: along(aim, L) }];
    // no fragment lies across the two lines from the aim's ring to the loupe (in the tube's frame)
    const lp = B.loupe; const at = { x: T0.x + aim.x, y: T0.y + aim.y };
    const ring = { x: at.x, y: at.y, r: L * 0.64 }; const inTube = ([X, Yk]) => [X - T0.x, Yk - T0.y];
    const cone = F.tangents(ring.x, ring.y, ring.r, lp.cx, lp.cy, lp.r).map(([p, q]) => { const a = inTube(p); const b = inTube(q); const n = Math.hypot(b[0] - a[0], b[1] - a[1]); return { a, n, u: [(b[0] - a[0]) / n, (b[1] - a[1]) / n] }; });
    const offLines = (pts) => cone.every(({ a, n, u }) => pts.every(([X, Yk]) => { const t = F.clamp((X - a[0]) * u[0] + (Yk - a[1]) * u[1], 0, n); return Math.hypot(X - a[0] - u[0] * t, Yk - a[1] - u[1] * t) > L * 0.36; }));
    const inGlass = (pts) => pts.every(([X, Yk]) => X > box.x0 - 1.5 && X < box.x1 + 1.5 && Yk > box.y0 && Yk < box.y1 && (Yk < h - r || Math.hypot(X - r, Yk - (h - r)) < r - 6));
    const adrift = () => { const p = { x: box.x0 + R() * (box.x1 - box.x0), y: box.y0 + R() * (box.y1 - box.y0), a: R() * 180 }; p.pts = along(p, L); return p; };
    // the tumor's come first, in the order they light up, well apart
    for (let k = 0; k < 2000 && frags.length < B.most; k++) {
      const p = adrift();
      if (inGlass(p.pts) && offLines(p.pts) && p.x > box.x0 + 3 && p.x < box.x1 - 3 && frags.every((q) => Math.hypot(p.x - q.x, p.y - q.y) > L * 1.6)) frags.push(p);
    }
    const mine = frags.length;
    // then everyone else's, close to one another but leaving clear plasma round those
    for (let k = 0; k < 5000; k++) {
      const p = adrift();
      if (inGlass(p.pts) && frags.every((q, i) => apart(p.pts, q.pts, L, L * (i ? i < mine ? 0.68 : L < 12 ? 0.68 : 0.42 : 0.72))) && offLines(p.pts)) frags.push(p);
    }
    const strand = (p, mut) => fragment({ L, amp: L * (mut ? 0.2 : 0.18), period: L * 0.63, phase: p.phase, w: L * (mut ? 0.095 : 0.07), tones: mut ? DNA_FOUND : DNA_HEALTHY, mut });
    const drawn = frags.map((p, i) => ({ ...p, i, phase: i ? R() * 6.28 : 0.6 })).reverse();      // (the tumor's on top)
    const fragG = F.put(tube.inner, drawn.map((p) => `<g class="ct-frag" transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.a.toFixed(0)})"><g class="is-h">${strand(p, false)}</g>${p.i < mine ? `<g class="is-t">${strand(p, true)}</g>` : ''}</g>`).join(''), { fill: 'none' });
    names.add(grp, { kind: 'tube', name: 'Blood sample', gloss: B.card.gloss, pad: 4 });

    // the loupe on the first tumor fragment
    E.loupeG = F.g(ck, { class: 'ct-loupe' });
    const L2 = F.loupe(E.loupeG, { cx: lp.cx, cy: lp.cy, r: lp.r, from: ring, k: 1 });
    const x1 = lp.r * 1.2; const period = lp.r * (lp.r > 45 ? 1.28 : 1.12);   // (the pairs stand far enough apart to show their bases)
    F.dnaHelix(F.g(L2.inner, { transform: `rotate(${TILT})` }), { x0: -x1, x1, amp: lp.r * 0.33, bw: Math.max(3.3, lp.r * 0.1), period, mut: Math.round((x1 / period) * 10.5), ...DNA_TUMOR });
    F.lines(E.loupeG, B.lab.x, B.lab.y, B.lab.lines, 'fk-gloss', { lh: 16, anchor: B.lab.anchor || null, fill: F.INK.type });
    E.amount = F.el('text', { class: 'fk-gloss', x: B.amount.x, y: B.amount.y, style: `fill:${F.INK.type}` }, ck);
    F.el('tspan', { text: 'Tumor DNA fragments: ' }, E.amount);
    E.amountWord = F.el('tspan', { text: '', style: 'font-weight:650' }, E.amount);
    const nb = textBlock(ck, { x: B.note.x, y: B.note.y, w: B.note.w, text: NOTE_RARER, className: 'fk-note', fill: F.INK.type3, lh: 16 });
    E.bloodBottom = Math.max(nb.bottom, T0.y + h);
    E.frags = [...fragG.children].reverse().slice(0, mine); E.nFrag = -1;
  }
  // plasma over the settled red cells, inside the glass
  function drawContents(p, { w, h, red }) {
    const i = 2.4; const r = w / 2; const top = 9;
    const d = `M${i},${top}V${h - r}A${r - i},${r - i} 0 0 0 ${w - i},${h - r}V${top}Q${r},${top + 4} ${i},${top}Z`;
    const id = F.uid(p, 'blood');
    F.el('path', { d }, F.el('clipPath', { id }, p));
    F.el('path', { d, fill: PLASMA, 'data-fk-ground': '' }, p);
    const cells = F.g(p, { 'clip-path': `url(#${id})` });
    const by = h - red;
    // the white cells' thin pale layer between plasma and red cells, then the red cells
    F.el('rect', { x: 0, y: by - 3.4, width: w, height: red + 3.4, fill: F.INK.paper }, cells);
    F.el('rect', { x: 0, y: by, width: w, height: red, fill: RED.base }, cells);
    // the cells: discs on a loose grid, each seen a little from the side, paler in the middle where it is thin
    const R = rng(77); const step = 10.4; const disc = ['', ''];
    const oval = (cx, cy, rx, ry, deg) => { const c = Math.cos(deg * F.D2R) * rx; const q = Math.sin(deg * F.D2R) * rx; return `M${F.fx(cx - c)} ${F.fx(cy - q)}a${rx} ${ry} ${F.fx(deg)} 1 0 ${F.fx(2 * c)} ${F.fx(2 * q)}a${rx} ${ry} ${F.fx(deg)} 1 0 ${F.fx(-2 * c)} ${F.fx(-2 * q)}Z`; };
    for (let row = 0, v = by + 4; v < h; v += step * 0.76, row++) {
      for (let q = row % 2 ? 1 : 5.5; q < w; q += step) {
        const cx = q + (R() - 0.5) * 3; const cy = v + (R() - 0.5) * 2.6; const deg = R() * 60 - 30;
        disc[0] += oval(cx, cy, 4.6, 3.2, deg); disc[1] += oval(cx - 0.3, cy - 0.3, 2, 1.2, deg);
      }
    }
    F.el('path', { d: disc[0], fill: F.mix(RED.base, RED.deep, 0.55) }, cells);
    F.el('path', { d: disc[1], fill: F.mix(RED.base, F.INK.paper, 0.2) }, cells);
    F.el('path', { d: `M${i},${top}Q${r},${top + 4} ${w - i},${top}`, fill: 'none', stroke: F.LYMPH.deep, 'stroke-width': 0.9 }, p);
  }
  function paintBlood(v) {
    const n20 = fragmentsFor(v);
    if (n20 === E.nFrag) return;
    E.nFrag = n20;
    // (never one alone where the word is "some")
    const word = amountWord(n20);
    const n = word === 'none' ? 0 : word === 'few' ? 1 : Math.max(2, Math.round((n20 * G.blood.most) / 20));
    E.frags.forEach((g, k) => g.classList.toggle('is-tumor', k < n));
    F.setAlpha(E.loupeG, n === 0 ? 0 : 1);
    E.amountWord.textContent = word;
  }

  // ---------------------------------------------------------------- the two real trials
  function drawCards(ck, top) {
    const { cols, gap } = G.cards;
    const W = E.L.w - 2 * G.m;
    const cw = cols === 2 ? (W - gap) / 2 : W;
    let bottom = top;
    let y0 = top;
    E.trials = [];      // their boxes, which every name card keeps off
    CARDS.forEach((c, i) => {
      const cx = G.m + (cols === 2 ? i * (cw + gap) : 0);
      const cy = cols === 2 ? top : y0;
      F.el('line', { x1: cx, x2: cx + cw, y1: cy, y2: cy, stroke: F.INK.frame, 'stroke-width': 1 }, ck);
      F.caps(ck, cx, cy + 24, c.kicker);
      F.text(ck, cx, cy + 48, c.title, 'fk-head', { fill: F.INK.type });
      const b = rich(ck, { x: cx, y: cy + 74, w: cw, parts: c.body, className: 'fk-gloss ct-body', fill: F.INK.type, lh: 20 });
      const s = rich(ck, { x: cx, y: b.bottom + 24, w: cw, parts: c.src, className: 'ck-src', lh: 16 });
      bottom = Math.max(bottom, s.bottom);
      E.trials.push([cx, cy, cw, s.bottom + 4 - cy]);
      y0 = s.bottom + 36;
    });
    return bottom;
  }

  // ---------------------------------------------------------------- the scenario layer
  function drawScenario({ animate = false } = {}) {
    if (!E) return;
    const { x, y, laneY, compact } = E;
    for (const gp of [E.massG, E.inkG, E.curveG, E.surgC, E.dosesC, E.front]) gp.replaceChildren();
    const sc = current();
    const ink = E.inkG;
    const pts = (f) => { const out = []; for (let m = 0; m <= 24 + 1e-9; m += 0.05) out.push([x(m), y(f(m))]); return out; };
    // the mass under the curve, cut where a test begins or stops finding it
    {
      // (surgery takes the curve through both limits within days: no stretch of its own)
      const base = G.Y1, cuts = [...new Set([0, 24, ...[Y.blood, Y.scan].flatMap((v) => above(sc.f, v).flat())])].sort((p, q) => p - q).filter((m, i, all) => !i || m - all[i - 1] > 0.3);
      cuts.slice(1).forEach((b, i) => {
        const a = cuts[i], v = sc.f((a + b) / 2), n = Math.max(1, Math.ceil((b - a) / 0.1));
        const top = Array.from({ length: n + 1 }, (_, j) => { const m = a + ((b - a) * j) / n; return [x(m), y(sc.f(m))]; });
        F.el('path', { d: `${F.polyD(top)}V${F.fx(base)}H${F.fx(x(a))}Z`, fill: v >= Y.blood && v < Y.scan ? MASS.blood : MASS.other }, E.massG);
      });
    }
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
      const lt = F.text(E.front, (a + b) / 2, laneY.lead, 'Lead time: several months', 'fk-gloss fk-halo', { anchor: 'middle', fill: F.INK.type });
      lt.style.fontWeight = 600;
      notes.push(lt);
      let lb = null;
      try { lb = lt.getBBox(); } catch { /* not rendered */ }
      // a dashed drop from each crossing to the lane where it shows, broken at the month labels and the name
      const drop = (px, py, to, color) => {
        const cuts = [[G.Y1 + 6, G.Y1 + G.lanes.tick + 5]];
        if (lb && px >= lb.x - 4 && px <= lb.x + lb.width + 4) cuts.push([lb.y - 3, lb.y + lb.height + 3]);
        F.el('path', { d: brokenV(px, py + 5, to, cuts), style: `fill:none;stroke:${C.ink3};stroke-width:1`, 'stroke-dasharray': '2 3' }, ink);
        marker(ink, { x: px, y: py, r: MARK.point.series, color });
      };
      drop(a, y(sc.f(sc.lead[0])), laneY.blood - 5, C.stroke('cancer'));
      drop(b, y((ghost || sc).f(sc.lead[1])), ly - 6, ghost ? C.context : C.stroke('cancer'));
      F.el('path', { d: `M${a},${ly - 5}V${ly + 5}M${a},${ly}H${b}M${b},${ly - 5}V${ly + 5}`, style: `fill:none;stroke:${C.ink};stroke-width:1.4`, 'stroke-linecap': 'round' }, ink);
    }

    // the untreated course, as context, when the toggle is on
    if (ghost) {
      line(ink, pts(ghost.f), { curve: 'linear', color: C.context, width: MARK.line.context, dash: '5 4', wipe: false });
      // its name ends at the curve, over the part already passed
      const gxm = compact ? 15.5 : 16;
      const gy = y(ghost.f(gxm));
      const gl = compact
        ? F.lines(E.front, x(gxm), gy - 23, ['without early', 'treatment'], 'fk-gloss fk-halo', { lh: 15, anchor: 'end', fill: F.INK.type2 })
        : F.text(E.front, x(gxm), gy - 9, 'without early treatment', 'fk-gloss fk-halo', { anchor: 'end', fill: F.INK.type2 });
      notes.push(gl);
    }

    // the curve: the amount of cancer, in the cancer's deep tone
    const curve = line(E.curveG, pts(sc.f), { curve: 'linear', color: C.stroke('cancer'), width: MARK.line.subject, drawIn: true });

    // relapse: the blood test rises while scans are still clear
    let flagG = null;
    E.flag = null;
    if (sc.flag != null) {
      flagG = F.g(E.front, { class: 'ct-flag' });
      const fx0 = x(sc.flag); const fy0 = y(sc.f(sc.flag));
      // the name stands above the point, where the curve leaves it room on both sides of the time marker: in the band on
      // wide plots, over the scan line on narrow ones
      const ty = y(G.flag.v);
      const lead = F.leader(flagG, [[fx0, ty + 5], [fx0, fy0 - 6]], { dot: false });
      marker(flagG, { x: fx0, y: fy0, r: MARK.point.series, color: C.stroke('cancer') });
      const word = F.lines(flagG, fx0, ty - (G.flag.lines.length - 1) * 15, G.flag.lines, 'fk-gloss fk-halo', { lh: 15, anchor: 'middle', fill: F.INK.type });
      let w = 0;
      try { w = word.getBBox().width; } catch { /* not rendered */ }
      E.flag = { word, lead, x: fx0, y: fy0, ty, w: w || 90 };
    }

    // events: surgery and the doses of treatment (drug antibodies)
    if (sc.surgery) F.scalpel(E.surgC, { x: x(SURGERY), y: laneY.surgery, s: G.icon / 27 });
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
    E.scenExtras = [E.massG, ink, E.surgC, E.dosesC, flagG].filter(Boolean);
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
    return E.notes.map((n) => { try { const b = n.getBBox(); return { x0: b.x - 4, x1: b.x + b.width + 4, y0: b.y - 3, y1: b.y + b.height + 3 }; } catch { return null; } }).filter(Boolean);
  }
  /** the name of the relapse's rise steps aside from the time marker at X, and its leader follows */
  function seatFlag(X) {
    if (!E.flag) return;
    const { word, lead, x, y, ty, w } = E.flag, reach = w / 2 + 7;
    const cx = Math.abs(X - x) >= reach ? x : X < E.x(G.flag.turn) ? X + reach : X - reach;
    for (const row of word.children) row.setAttribute('x', F.fx(cx));
    lead.set([[F.clamp(x, cx - w / 2 + 4, cx + w / 2 - 4), ty + 5], [x, y - 6]]);
  }
  function renderHead() {
    if (!E) return;
    const { x, y } = E;
    const v = valueAt(t);        // the dot rides the curve at the exact time
    const vr = valueAt(half(t)); // the readout states the month it names
    const X = Math.round(x(t) * 100) / 100;
    // the hairline from the plot's top to the blood-test lane, broken at the month labels and at every word
    seatFlag(X);
    const cuts = [[G.Y1 + 6, G.Y1 + G.lanes.tick + 5], ...noteBoxes().filter((b) => X >= b.x0 && X <= b.x1).map((b) => [b.y0, b.y1])];
    E.rule.setAttribute('d', brokenV(X, G.Y0, E.laneY.blood + 8, cuts));
    E.dot.setAttribute('cx', X); E.dot.setAttribute('cy', y(Math.max(Y.min, Math.min(Y.max, v))));
    E.grip.setAttribute('transform', `translate(${F.fx(X)} ${G.Y0})`);
    E.when.setAttribute('x', F.fx(Math.max(G.X0 + 30, Math.min(G.X1 - 10, X))));
    const mt = monthText(half(t));
    if (E.when.textContent !== mt) { E.when.textContent = mt; E.readHead.textContent = `At ${mt.toLowerCase()}`; }
    paintRow(E.rScan, vr >= Y.scan, vr >= Y.scan ? 'sees cancer' : 'clear');
    paintRow(E.rBlood, vr >= Y.blood, vr >= Y.blood ? 'positive' : 'negative');
    const ex = explain(vr);
    if (ex !== E.explainText) { E.explainText = ex; E.explain.set(ex); }
    E.film.set(vr);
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
  if (!ctx.reducedMotion) { gsap.set(E.curve.path, { drawSVG: '0%' }); gsap.set(E.massG, { opacity: 0 }); }

  ctx.onceVisible(() => {
    started = true;
    if (ctx.reducedMotion) { setT(24); return; }
    E.curve.drawIn({ duration: 0.7 });
    gsap.to(E.massG, { opacity: 1, duration: F.DUR.fade, delay: 0.35, ease: F.EASE.fade });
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
