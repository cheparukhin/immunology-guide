// ch08-side-effects — "Side effects by organ" (Figure 8.4)
//
// An explorer over a body map. For the chosen drug class each of 13 organs shows a sourced frequency
// band three ways: the organ's own tint on the body (deeper = more common), a four-step meter on its
// label (a length from the meter's left end) and the band's name. The four hormone glands are marked
// "often permanent". Pointing at, tapping or tabbing to an organ (on the body, on its label, or in the
// list view) gives its details: in the plate's right column on the desktop layout (a default organ per
// drug until the reader picks one), in an info card under the stage on narrower ones. The trial-wide
// rates (any and severe side effects in CheckMate 067, deaths pooled across trials) stand in the plate
// as a small bar table with the chosen drug as the subject. A switch overlays the brake ("−") that each
// tissue relies on; a second switch swaps the body for a list of the same organs.
//
// A chart in the Focus chart style (FIGURE-AUDIT §4, Charts; docs/shared/chart.md; ch08-tail is the
// sibling on this page): the finding top left, the subject in the first series ink, names and values on
// the marks, the footnote and the source line at the foot of the plate. The body map is drawn here in
// the kit's grammar (flat shapes, one contour, organs as simple named shapes): the kit has none yet.
import * as F from '../focus/index.js';
import { C, chartRoot, headline, textBlock, sourceLine, hatchFill } from './shared/chart.js';

const ID = 'ch08-side-effects';

// ------------------------------------------------------------------ data (from the draft's figure block)
const DRUGS = [
  { value: 'pd1', label: 'PD-1 or PD-L1 blocker alone', short: 'PD-1 or PD-L1 blocker', with: 'a PD-1 or PD-L1 blocker' },
  { value: 'ctla4', label: 'CTLA-4 blocker alone', short: 'CTLA-4 blocker', with: 'a CTLA-4 blocker' },
  { value: 'both', label: 'Both together', short: 'Both together', with: 'both drugs together' },
];
const DI = { pd1: 0, ctla4: 1, both: 2 };

// Bands. cells: the meter's filled cells; hatch: one more cell hatched (a range); p, q: the organ's tint
// and contour strength (fill and stroke opacity of the first series ink over the body's paper).
const BAND = {
  R: { tag: 'rare', cells: 1, p: 0.13, q: 0.58 },
  U: { tag: 'uncommon', cells: 2, p: 0.34, q: 0.7 },
  UC: { tag: 'uncommon–common', cells: 2, hatch: true, p: 0.5, q: 0.85 },
  C: { tag: 'common', cells: 3, p: 0.68, q: 1 },
  V: { tag: 'very common', cells: 4, p: 0.9, q: 1 },
};
const KEY = [
  { b: 'R', range: 'under 1%' }, { b: 'U', range: '1–5%' }, { b: 'C', range: '5–20%' }, { b: 'V', range: 'over 20%' },
];

// Organs, head to toe. bands: PD-1 or PD-L1 blocker · CTLA-4 blocker · both. Card text verbatim from the draft.
const ORGANS = [
  { id: 'eye', name: 'Eyes', bands: ['R', 'R', 'R'],
    card: 'Inflammation inside the eye (uveitis) is rare, under 1% of patients [32].' },
  { id: 'pituitary', name: 'Pituitary', gland: true, bands: ['R', 'U', 'C'],
    card: 'Hypophysitis, inflammation of the master hormone gland at the base of the brain, causes headaches and fatigue. It is typical of ipilimumab: about 3% of patients on ipilimumab and 6% on both, but under 1% on PD-1 blockers [33]. Lost hormones, especially cortisol, usually need lifelong replacement [32].' },
  { id: 'thyroid', name: 'Thyroid', gland: true, bands: ['C', 'U', 'C'],
    card: 'The most common hormone problem. The thyroid may first become overactive for a few weeks, then underactive, often for good. An underactive thyroid affected about 4% of patients on ipilimumab, 7% on PD-1 blockers and 13% on both [33]. Treated with a daily thyroid-hormone pill, usually for life.' },
  { id: 'lungs', name: 'Lungs', bands: ['U', 'R', 'C'],
    card: 'Pneumonitis, inflammation of the lungs, causes cough and breathlessness. It affects about 1–3% of patients on a PD-1 or PD-L1 blocker, more in lung cancer [32], and 6.6% of melanoma patients on the combination [36]. It was the leading cause of reported deaths linked to PD-1 or PD-L1 blockers, at 35% [32].' },
  { id: 'muscle', name: 'Nerves & muscles', short: ['Nerves &', 'muscles'], bands: ['R', 'R', 'R'],
    card: 'Serious inflammation of muscles (myositis) or of the nerve–muscle junction (a myasthenia-like weakness) is rare, affecting well under 1% of patients [32][37]. It can occur together with myocarditis.' },
  { id: 'heart', name: 'Heart', bands: ['R', 'R', 'R'],
    card: 'Myocarditis, inflammation of the heart muscle, is rare but the most dangerous side effect. Severe cases were reported in about 1 in 1,700 patients on nivolumab and 1 in 370 on the combination, usually within weeks of starting [35]; nearly half of reported cases have been fatal [32].' },
  { id: 'liver', name: 'Liver', bands: ['U', 'UC', 'C'],
    card: 'Hepatitis (any severity) usually shows up on routine blood tests before it causes symptoms. It affects about 1–6% of patients on PD-1 or PD-L1 blockers and 17–22% on the combination [32].' },
  { id: 'adrenals', name: 'Adrenal glands', short: ['Adrenals'], gland: true, bands: ['R', 'R', 'U'],
    card: 'Damage to the adrenal glands themselves is rare with a single drug (about 1% or less) but affected about 4% of patients on the combination in one large analysis. Cortisol must then be replaced for life [33].' },
  { id: 'pancreas', name: 'Pancreas', gland: true, bands: ['R', 'R', 'R'],
    card: 'Very rarely, about 0.2% of patients, T cells destroy the insulin-making cells, causing sudden diabetes that needs insulin for life [33].' },
  { id: 'kidneys', name: 'Kidneys', bands: ['U', 'U', 'U'],
    card: 'Kidney inflammation is uncommon (kidney injury in about 2% of patients overall) and is usually found on blood tests [32].' },
  { id: 'skin', name: 'Skin', bands: ['V', 'V', 'V'],
    card: 'The most common target. Rash and itching are frequent, and in melanoma, patches of skin can lose their color as T cells attack pigment cells, healthy and cancerous alike. Usually mild. In CheckMate 067, skin side effects of any severity affected 46% of patients on nivolumab, 56% on ipilimumab and 62% on both [15].' },
  { id: 'gut', name: 'Gut (colon)', short: ['Gut'], bands: ['U', 'C', 'C'],
    card: 'Diarrhea is common (any severity: about 20% of patients on a PD-1 blocker, 35% on ipilimumab, over 40% on both), but diagnosed inflammation of the colon (colitis) affects about 1%, 12% and 14% [32]. Colitis is the hallmark of ipilimumab and caused about 70% of reported deaths linked to CTLA-4 blockers [32]. Treated with corticosteroids and, if needed, other immunosuppressive drugs.' },
  { id: 'joints', name: 'Joints', bands: ['U', 'U', 'U'],
    card: 'Joint aches affect about 8% of patients; true arthritis about 1% [32].' },
];
const OB = Object.fromEntries(ORGANS.map((o) => [o.id, o]));

// The trial-wide rates (the draft's header lines, verbatim in their numbers).
const TRIAL = [   // CheckMate 067 [15]: any treatment-related side effect · severe (grade 3–4)
  { d: 'pd1', name: 'Nivolumab', any: 86, severe: 21 },
  { d: 'ctla4', name: 'Ipilimumab', any: 86, severe: 28 },
  { d: 'both', name: 'Both', any: 96, severe: 59 },
];
const DEATHS = [  // pooled across trials [32]
  { d: 'pd1', name: 'PD-1 or PD-L1 blocker', value: 'about 1 in 270' },
  { d: 'ctla4', name: 'CTLA-4 blocker', value: '1 in 90' },
  { d: 'both', name: 'Both', value: '1 in 80' },
];

const cite = (n) => ({ text: `[${n}]`, href: `#src-${n}`, label: `Source ${n}` });
const citeHTML = (s) => s.replace(/\s?\[(\d+)\]/g, (_, n) => `<sup class="cite"><a href="#src-${n}" aria-label="Source ${n}">${n}</a></sup>`);

const FOOTNOTE = 'Bands count patients diagnosed with inflammation of that organ, of any severity — not symptoms such as tiredness or diarrhea alone. Skin figures come from one melanoma trial; most others are pooled across trials and cancer types, and real rates vary with dose and cancer.';
const WHY = 'Healthy tissues use the same brakes. Many express PD-L1, especially when inflamed — in two patients who died of heart inflammation, the injured heart muscle expressed it [35] — and CTLA-4 keeps T cells that could attack them from being activated. A checkpoint inhibitor releases these brakes everywhere it reaches.';
const SOURCE = ['Sources: CheckMate 067 ', cite(15), '; pooled reviews and analyses ', cite(32), cite(33), cite(36), '; case and safety reports ', cite(35), cite(37), '.'];
const UNIT = 'Share of patients affected, any severity';
// The one line each drug's picture states.
const FINDINGS = {
  pd1: 'PD-1 or PD-L1 blocker alone: only skin and thyroid commonly inflamed',
  ctla4: 'CTLA-4 blocker alone: the gut joins the skin as a common target',
  both: 'Both together: six of the 13 organs commonly inflamed',
};
// The organ the desktop panel explains until the reader picks one (the one its finding turns on).
const DEFAULT = { pd1: 'thyroid', ctla4: 'gut', both: 'liver' };
const HINT = 'Point at, tap or tab to any organ for its details.';

// ------------------------------------------------------------------ the body map (body units: height 1,
// head top y = 0, midline x = 0, x to the viewer's right; the viewer's left is the person's right)
const TORSO_R = [
  [0.03, 0.158], [0.06, 0.165], [0.092, 0.177], [0.106, 0.198], [0.101, 0.236], [0.089, 0.3], [0.081, 0.375],
  [0.083, 0.445], [0.093, 0.502], [0.09, 0.58], [0.081, 0.672], [0.075, 0.728], [0.069, 0.8], [0.063, 0.9],
  [0.06, 0.96], [0.034, 0.96], [0.032, 0.88], [0.036, 0.8], [0.031, 0.728], [0.023, 0.63], [0.013, 0.565], [0.0, 0.552],
];
const TORSO = [...TORSO_R, ...TORSO_R.slice(0, -1).reverse().map(([x, y]) => [-x, y])];
const mirror = (pts) => pts.map(([x, y]) => [-x, y]);
// arms hang closer to the body on narrow layouts (k = 1: the full spread)
const ARM = (k) => ({ sh: [0.098, 0.195], el: [0.098 + 0.029 * k, 0.355], wr: [0.098 + 0.049 * k, 0.49], hand: [0.098 + 0.054 * k, 0.528] });
const armOuter = (k) => ARM(k).hand[0] + 0.021;
const KIDNEY = [[0.044, 0.39], [0.058, 0.387], [0.068, 0.397], [0.069, 0.414], [0.06, 0.425], [0.047, 0.421], [0.049, 0.406], [0.044, 0.4]];
const ADRENAL = [[0.042, 0.383], [0.05, 0.371], [0.059, 0.369], [0.066, 0.381]];
const LUNG_L = [[-0.018, 0.205], [-0.04, 0.196], [-0.064, 0.218], [-0.075, 0.262], [-0.072, 0.304], [-0.046, 0.302], [-0.024, 0.294], [-0.016, 0.25]];
const LUNG_R = [[0.018, 0.205], [0.04, 0.196], [0.064, 0.218], [0.075, 0.262], [0.071, 0.288], [0.058, 0.284], [0.048, 0.27], [0.034, 0.254], [0.018, 0.24]];

/**
 * Each organ: parts (closed outlines, a tube, ellipses), detail strokes, the side its label stands on,
 * the leader's end (target), the brake chip's place and hit discs, all in body units. Paired organs draw
 * both; the label's leader goes to the one on its side.
 */
function organShapes(id, k, alt = {}) {
  const S = organShape(id, k);
  // a layout may stand a label on the other side: the leader then goes to the organ's other end
  if (alt[id]) Object.assign(S, { side: alt[id][0], target: alt[id][1] });
  return S;
}
function organShape(id, k) {
  const A = ARM(k);
  const fore = (t) => [-(A.el[0] + (A.wr[0] - A.el[0]) * t), A.el[1] + (A.wr[1] - A.el[1]) * t];
  switch (id) {
    case 'eye': return { parts: [{ pts: [[0.012, 0.069], [0.026, 0.06], [0.04, 0.069], [0.026, 0.078]] }], iris: [0.026, 0.069, 0.0055],
      side: 'R', target: [0.041, 0.069], chip: [0.043, 0.052], hit: [[0.026, 0.069, 0.02]] };
    case 'pituitary': return { parts: [{ ell: [-0.007, 0.092, 0.012, 0.0085] }], stalk: [[-0.007, 0.074], [-0.007, 0.084]],
      side: 'L', target: [-0.02, 0.092], chip: [-0.026, 0.106], hit: [[-0.007, 0.092, 0.017]] };
    case 'thyroid': return { parts: [{ pts: [[-0.004, 0.142], [-0.012, 0.134], [-0.021, 0.141], [-0.021, 0.158], [-0.011, 0.165], [0, 0.157], [0.011, 0.165], [0.021, 0.158], [0.021, 0.141], [0.012, 0.134], [0.004, 0.142], [0, 0.146]] }],
      side: 'L', target: [-0.022, 0.15], chip: [0.028, 0.136], hit: [[0, 0.15, 0.024]] };
    case 'lungs': return { parts: [{ pts: LUNG_L }, { pts: LUNG_R }], lines: [[[0, 0.166], [0, 0.2]], [[-0.016, 0.212], [0, 0.2], [0.016, 0.212]]], lineInk: 'lead',
      side: 'L', target: [-0.075, 0.258], chip: [-0.058, 0.214], hit: [[-0.046, 0.255, 0.034], [0.05, 0.24, 0.03]] };
    case 'heart': return { parts: [{ pts: [[-0.004, 0.262], [0.012, 0.251], [0.03, 0.255], [0.046, 0.271], [0.044, 0.289], [0.03, 0.304], [0.017, 0.3], [0.002, 0.284]] }],
      side: 'R', target: [0.039, 0.297], chip: [0.044, 0.256], hit: [[0.021, 0.277, 0.026]] };
    case 'liver': return { parts: [{ pts: [[-0.078, 0.322], [-0.05, 0.312], [-0.01, 0.314], [0.022, 0.32], [0.012, 0.332], [-0.024, 0.346], [-0.06, 0.351], [-0.079, 0.341]] }],
      side: 'L', target: [-0.08, 0.332], chip: [-0.062, 0.318], hit: [[-0.03, 0.332, 0.03]] };
    case 'adrenals': return { parts: [{ pts: ADRENAL }, { pts: mirror(ADRENAL) }],
      side: 'R', target: [0.067, 0.379], chip: [0.072, 0.364], hit: [[0.054, 0.377, 0.015]] };
    case 'pancreas': return { parts: [{ pts: [[-0.033, 0.362], [-0.021, 0.354], [0.004, 0.356], [0.026, 0.352], [0.035, 0.357], [0.026, 0.364], [0.002, 0.367], [-0.022, 0.371]] }],
      side: 'L', target: [-0.034, 0.363], chip: [0.016, 0.346], hit: [[0, 0.361, 0.018]] };
    case 'kidneys': return { parts: [{ pts: KIDNEY }, { pts: mirror(KIDNEY) }],
      side: 'R', target: [0.07, 0.407], chip: [0.074, 0.424], hit: [[0.057, 0.406, 0.018]] };
    case 'skin': {
      const c = fore(0.74), ang = Math.atan2(A.wr[1] - A.el[1], -(A.wr[0] - A.el[0])) * 180 / Math.PI - 90;
      return { patch: { c, w: 0.026, h: 0.044, ang }, side: 'L', target: [c[0] - 0.016, c[1]], chip: [c[0] + 0.004, c[1] - 0.036], hit: [[c[0], c[1], 0.026]] };
    }
    case 'gut': return {
      tube: { pts: [[-0.05, 0.514], [-0.056, 0.472], [-0.05, 0.447], [-0.02, 0.44], [0.02, 0.44], [0.05, 0.447], [0.056, 0.472], [0.05, 0.508], [0.03, 0.522], [0.008, 0.524]], w: 0.013 },
      parts: [0.462, 0.488].map((y) => ({ pts: [[-0.032, y], [-0.017, y - 0.008], [0, y], [0.017, y - 0.008], [0.032, y], [0.019, y + 0.009], [0, y + 0.004], [-0.019, y + 0.009]] })),
      side: 'R', target: [0.064, 0.478], chip: [0.054, 0.436], hit: [[0, 0.478, 0.05]] };
    case 'muscle': return { parts: [{ pts: [[0.042, 0.565], [0.058, 0.556], [0.07, 0.582], [0.069, 0.638], [0.057, 0.662], [0.045, 0.64], [0.038, 0.6]] }],
      lines: [[[0.044, 0.59], [0.066, 0.584]], [[0.042, 0.61], [0.069, 0.604]], [[0.043, 0.63], [0.068, 0.624]]],
      side: 'R', target: [0.071, 0.61], chip: [0.068, 0.56], hit: [[0.055, 0.61, 0.03]] };
    case 'joints': return { parts: [{ ell: [0.053, 0.728, 0.0165, 0.0175] }, { ell: [-0.053, 0.728, 0.0165, 0.0175] }], knee: [[0.053, 0.726, 0.007], [-0.053, 0.726, 0.007]],
      side: 'R', target: [0.07, 0.728], chip: [0.07, 0.71], hit: [[0.053, 0.728, 0.022], [-0.053, 0.728, 0.022]] };
    default: return null;
  }
}

/** a smooth curve through points (Catmull-Rom as cubic Béziers), closed or open */
function smoothD(pts, closed = true) {
  const n = pts.length;
  const at = (i) => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  let d = `M${F.fx(pts[0][0])},${F.fx(pts[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    d += `C${F.fx(p1[0] + (p2[0] - p0[0]) / 6)},${F.fx(p1[1] + (p2[1] - p0[1]) / 6)} ${F.fx(p2[0] - (p3[0] - p1[0]) / 6)},${F.fx(p2[1] - (p3[1] - p1[1]) / 6)} ${F.fx(p2[0])},${F.fx(p2[1])}`;
  }
  return closed ? `${d}Z` : d;
}

// ------------------------------------------------------------------ layouts
const LAYOUTS = {
  desktop: { w: 1152, h: 792 },
  tablet: { w: 600, h: 888 },
  compact: { w: 328, h: 930 },
};
// m: margin. body: the map (cx, top, H: px per body unit, crop: where the legs are cut, k: arm spread).
// gap: from the hand to a label column's inner edge. meter: cell size. panel: the desktop's right
// column. trial: the trial-wide table (x, y, w; two: blocks side by side). slot: the free corner beside
// the legs. list: the list view's rows. foot: the footnote and the source line.
const GEO = {
  desktop: { m: 36, headY: 50, headW: 720, headLines: 1, keyY: 100, keyCols: 4, keyW: 178, keyMeter: true,
    body: { cx: 400, top: 134, H: 676, crop: 0.8, k: 1 }, gap: 30, meter: { w: 11, h: 9, gap: 2 }, lh: 18, labelMeter: true,
    panel: { x: 806, w: 310, sep: 774 }, trial: { x: 806, y: 140, w: 310, two: false },
    slot: { x: 36, y: 612, w: 230 }, list: { y: 160, pitch: 38, cols: 1, nameX: 60, meterX: 262, permX: 470 },
    foot: { x: 36, y: 714, w: 700 } },
  tablet: { m: 20, headY: 40, headLines: 1, headW: 560, keyY: 84, keyCols: 2, keyW: 280, keyMeter: true,
    body: { cx: 300, top: 140, H: 540, crop: 0.8, k: 0.8 }, gap: 22, meter: { w: 10, h: 8, gap: 2 }, lh: 17, labelMeter: true,
    panel: null, trial: { x: 20, y: 640, w: 560, two: true },
    slot: { x: 20, y: 488, w: 160 }, list: { y: 156, pitch: 34, cols: 1, nameX: 40, meterX: 228, permX: 400 },
    foot: { x: 20, y: 780, w: 560 } },
  compact: { m: 14, headY: 32, headLines: 2, headW: 300, keyY: 98, keyCols: 2, keyW: 150, keyMeter: false,
    body: { cx: 164, top: 168, H: 372, crop: 0.8, k: 0.45 }, gap: 9, meter: null, lh: 16, labelMeter: false,
    // the phone's torso is too narrow for every label on its own side: the liver's label stands on the right
    // (its leader passes under the heart) and the kidneys' on the left (to the left kidney)
    sides: { liver: ['R', [0.024, 0.323]], kidneys: ['L', [-0.07, 0.407]], joints: ['L', [-0.07, 0.728]] },
    panel: null, trial: { x: 14, y: 520, w: 300, two: false },
    slot: { x: 14, y: 452, w: 92 }, list: { y: 186, pitch: 44, cols: 2, nameX: 14, meterX: null, permX: null },
    foot: { x: 14, y: 780, w: 300 } },
};

const CSS = `
[data-figure="${ID}"] svg .se-hot, [data-figure="${ID}"] svg .se-li { cursor: pointer; outline: none; }
[data-figure="${ID}"] svg .se-band { fill: transparent; }
[data-figure="${ID}"] svg .is-active > .se-band { fill: var(--ck-band); }
[data-figure="${ID}"] svg .se-hot:focus-visible > .se-band, [data-figure="${ID}"] svg .se-li:focus-visible > .se-band { stroke: var(--stage-focus); stroke-width: 2; }
[data-figure="${ID}"] svg .se-hit { fill: transparent; }
[data-figure="${ID}"] .se-cmp { margin: 0; padding: 0; list-style: none; display: grid; gap: 2px; font-family: var(--font-ui); font-size: 13px; }
[data-figure="${ID}"] .se-cmp li { display: flex; justify-content: space-between; gap: 12px; padding: 2px 6px; color: var(--ink-2); }
[data-figure="${ID}"] .se-cmp li.is-on { background: color-mix(in srgb, var(--ink) 6%, transparent); color: var(--ink); font-weight: 600; }
[data-figure="${ID}"] .se-cmp b { font-weight: 650; }
[data-figure="${ID}"] .se-perm-note { display: flex; align-items: center; gap: 6px; font-family: var(--font-ui); font-size: 13px; font-weight: 600; color: var(--ink); }
[data-figure="${ID}"] .se-perm-note svg { width: 16px; height: 16px; }
[data-figure="${ID}"] .se-why-cap[hidden] { display: none; }
`;
function injectCSS() {
  if (document.getElementById(`${ID}-css`)) return;
  const s = document.createElement('style');
  s.id = `${ID}-css`;
  s.textContent = CSS;
  document.head.append(s);
}
const pillSVG = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10.6 20.4a4.9 4.9 0 0 1-7-7l9.8-9.8a4.9 4.9 0 0 1 7 7z"/><path d="M8.5 8.5l7 7"/></svg>';

// ------------------------------------------------------------------ small marks
/** The band meter: four cells from (x, y) (top left), the band's share filled from the left. → { el, set(band), w } */
function meter(p, x, y, M, band) {
  const el = F.g(p, { class: 'se-meter' });
  const cells = [0, 1, 2, 3].map((i) => F.el('rect', { x: x + i * (M.w + M.gap), y, width: M.w, height: M.h }, el));
  const set = (b) => {
    cells.forEach((c, i) => {
      const full = i < b.cells, hatch = b.hatch && i === b.cells;
      c.setAttribute('style', full ? `fill:${C.s1};stroke:${C.s1};stroke-width:1`
        : hatch ? `fill:${hatchFill(c, C.s1, { spacing: 3, width: 1.1 })};stroke:${C.s1};stroke-width:1`
          : `fill:none;stroke:${C.context};stroke-width:1`);
    });
  };
  set(band);
  return { el, set, w: 4 * M.w + 3 * M.gap };
}
/** the pill sign of "often permanent": a capsule, half dark, turned 45° (x, y: its centre) */
function pill(p, x, y, s = 1) {
  const gp = F.g(p, { class: 'se-pill', transform: `translate(${F.fx(x)} ${F.fx(y)}) rotate(-45) scale(${s})` });
  F.el('path', { d: F.rrect(0, 0, 14, 6.4, 3.2), style: `fill:${F.INK.paper};stroke:${F.INK.type2};stroke-width:1.2` }, gp);
  F.el('path', { d: 'M0,-3.2H-3.8A3.2,3.2 0 0 0 -3.8,3.2H0Z', style: `fill:${F.INK.type2}` }, gp);
  return gp;
}
/** a tint swatch of a band (the phone key): the organ's look at that band */
function swatch(p, x, y, b, size = 12) {
  F.el('rect', { x, y, width: size, height: size, rx: 3, style: `fill:${F.INK.paper}` }, p);
  const t = F.el('rect', { x, y, width: size, height: size, rx: 3, style: `fill:${C.s1};stroke:${C.s1};stroke-width:1.2` }, p);
  const set = (bb) => { t.setAttribute('fill-opacity', bb.p); t.setAttribute('stroke-opacity', bb.q); };
  set(b);
  return { set };
}

/**
 * Stack label blocks in one column: keep their order, never overlap, stay near their wish (least
 * squares). An item's `lo` is the highest its top may go (a label that must not rise above its organ).
 */
function stack(items, { min, max, gap }) {
  let cl = items.map((it) => ({ items: [it], top: Math.max(it.want, it.lo ?? -Infinity), h: it.h }));
  const settle = (c) => {
    let off = 0, sum = 0, lo = min;
    for (const it of c.items) { sum += it.want - off; lo = Math.max(lo, (it.lo ?? -Infinity) - off); off += it.h + gap; }
    c.h = off - gap;
    c.top = Math.max(lo, Math.min(max - c.h, sum / c.items.length));
  };
  let merged = true;
  while (merged) {
    merged = false;
    for (let i = 0; i < cl.length - 1; i++) {
      const a = cl[i], b = cl[i + 1];
      if (a.top + a.h + gap > b.top) {
        const c = { items: [...a.items, ...b.items] };
        settle(c);
        cl = [...cl.slice(0, i), c, ...cl.slice(i + 2)];
        merged = true;
        break;
      }
    }
  }
  for (const c of cl) { let y = c.top; for (const it of c.items) { it.top = y; y += it.h + gap; } }
  return items;
}

export default async function mount(fig, ctx) {
  injectCSS();
  const { gsap } = ctx;

  // ---------------------------------------------------------------- state
  let G = GEO.desktop;
  let drug = 'pd1';
  let pinned = null;          // the organ the reader chose (a click, a tap, Enter)
  let preview = null;         // the organ under the mouse or keyboard focus
  let why = false;
  let listView = false;
  let E = null;               // drawn elements for the current layout (refilled by draw)
  let cardFor = null;

  // ---------------------------------------------------------------- controls (under the stage)
  const seg = ctx.ui.segmented({
    label: 'Drug', value: drug,
    options: DRUGS.map((d) => ({ value: d.value, label: d.label })),
    onChange: (v) => setDrug(v),
  });
  const whyT = ctx.ui.toggle({ label: 'Show the brakes in healthy tissue', checked: false, onChange: (on) => setWhy(on) });
  const listT = ctx.ui.toggle({ label: 'List view', checked: false, onChange: (on) => setList(on) });
  const ctlEls = [seg.el, whyT.el, listT.el];
  const lock = (on) => ctlEls.forEach((el) => el.querySelectorAll('button, input').forEach((b) => { b.disabled = on; }));
  lock(true);

  const card = ctx.ui.infoCard({ placement: 'below', empty: 'Hover over, tap or tab to an organ to see what can happen there.', closable: true });
  card.el.querySelector('.info-card__close')?.addEventListener('click', () => { pinned = null; preview = null; paint(); }, { signal: ctx.signal });
  const whyCap = ctx.h('p', { class: 'se-why-cap', hidden: true, 'aria-live': 'polite', html: citeHTML(WHY) });
  ctx.caption.append(whyCap);

  // ---------------------------------------------------------------- draw
  function draw(root, L) {
    G = GEO[L.name];
    const wide = !!G.panel;
    card.el.style.display = wide ? 'none' : '';
    cardFor = null;
    const ck = chartRoot(root, { plate: true });
    const B = G.body;
    const P = (x, y) => [B.cx + x * B.H, B.top + y * B.H];
    E = { root, ck, hots: {}, items: {}, rows: {}, trial: {}, deaths: {} };

    E.head = headline(ck, { x: G.m, y: G.headY, w: G.headW, text: FINDINGS[drug], unit: UNIT, lines: G.headLines });
    drawKey(ck);

    // ---- the map: body, organs, rings, leaders, labels, brake chips
    E.map = F.g(ck, { class: 'se-map' });
    drawBody(E.map, B, P);
    const organG = F.g(E.map, { class: 'se-organs', 'aria-hidden': 'true' });
    const ringG = F.g(E.map, { class: 'se-rings', 'aria-hidden': 'true' });
    E.whyG = F.g(E.map, { class: 'se-why', 'aria-hidden': 'true' });
    const hotG = F.g(E.map, { class: 'se-hots', role: 'group', 'aria-label': 'Organs, head to toe' });
    for (const o of ORGANS) {
      const S = organShapes(o.id, B.k, G.sides);
      E.items[o.id] = { o, S, ...drawOrgan(organG, ringG, S, P, B) };
      const [cx, cy] = P(...S.chip);
      F.chip(E.whyG, { x: cx, y: cy, r: L.name === 'compact' ? 5.5 : 7, sign: -1, state: 'on' });
    }
    drawLabels(hotG, P);
    F.setAlpha(E.whyG, why ? 1 : 0);
    // the slot beside the legs: the brake's key when it shows; the hint on the desktop
    // (the phone has no room beside the legs: its brake key is the key's last cell)
    E.whyKey = F.g(G.labelMeter ? E.map : ck);
    const sl = G.labelMeter ? G.slot : { x: G.m + G.keyW, y: G.keyY + 40, w: G.keyW };
    F.chip(E.whyKey, { x: sl.x + 7, y: sl.y - 4.5, r: 7, sign: -1, state: 'on' });
    textBlock(E.whyKey, { x: sl.x + 22, y: sl.y, w: sl.w - 22, text: G.labelMeter ? 'A brake that holds back T cells in this tissue' : 'the tissue’s own brake', className: 'fk-gloss', fill: F.INK.type2, lh: 16 });
    F.setAlpha(E.whyKey, why && !listView ? 1 : 0);
    if (wide) textBlock(E.map, { x: sl.x, y: sl.y + 52, w: sl.w, text: HINT, className: 'fk-ctx', fill: F.INK.type3, lh: 16 });

    // ---- the list view (the same organs as rows)
    E.list = F.g(ck, { class: 'se-list', role: 'group', 'aria-label': 'Organs, head to toe (list)' });
    drawList(E.list);

    // ---- the trial-wide rates and, on the desktop, the details column
    if (wide) F.el('line', { x1: G.panel.sep, x2: G.panel.sep, y1: B.top - 6, y2: G.foot.y + 34, stroke: F.INK.frame, 'stroke-width': 1 }, ck);
    // under the map on narrower layouts: clear of the body and of the lowest label
    const labelsBottom = Math.max(...Object.values(E.hots).map((h) => h.top + h.h));
    const ty = wide ? G.trial.y : Math.max(G.trial.y, labelsBottom + 40, B.top + B.crop * B.H + 34);
    const tb = drawTrial(ck, ty);
    if (wide) {
      E.panelY = tb + 40;
      F.el('line', { x1: G.panel.x, x2: G.panel.x + G.panel.w, y1: tb + 16, y2: tb + 16, stroke: F.INK.frame, 'stroke-width': 1 }, ck);
      E.panel = F.g(ck, { class: 'se-panel' });
    }

    // ---- the foot
    const fy = wide ? G.foot.y : Math.max(G.foot.y, tb + 38);
    const foot = textBlock(ck, { x: G.foot.x, y: fy, w: G.foot.w, text: FOOTNOTE, className: 'ck-src', fill: F.INK.type2, lh: 16 });
    sourceLine(ck, { x: G.foot.x, y: foot.bottom + 22, w: G.foot.w, text: SOURCE });

    F.setAlpha(E.map, listView ? 0 : 1);
    F.setAlpha(E.list, listView ? 1 : 0);
    paintBands(true);
    paint();
  }

  // the band key under the finding: meters (desktop, tablet) or tint swatches (phone), with each band's range
  function drawKey(p) {
    const kg = F.g(p, { class: 'se-key' });
    KEY.forEach((it, i) => {
      const b = BAND[it.b];
      const x = G.m + (i % G.keyCols) * G.keyW, y = G.keyY + Math.floor(i / G.keyCols) * 20;
      let tx;
      if (G.keyMeter) { const mt = meter(kg, x, y - 9, G.meter, b); tx = x + mt.w + 8; } else { swatch(kg, x, y - 10.5, b); tx = x + 19; }
      F.text(kg, tx, y, [[b.tag, 'ck-val is-strong'], [`  ${it.range}`, 'fk-gloss', F.INK.type2]], 'fk-gloss', { fill: F.INK.type });
    });
    if (!G.labelMeter) {
      // the phone's labels carry the pill sign alone: its key is the key's last row
      const y = G.keyY + 40;
      pill(kg, G.m + 6, y - 4.5);
      F.text(kg, G.m + 19, y, 'often permanent', 'fk-gloss', { fill: F.INK.type2 });
    }
  }

  function drawBody(p, B, P) {
    const lw = 1.4, H = B.H, A = ARM(B.k);
    const cid = F.uid(p, 'clip');
    const cp = F.el('clipPath', { id: cid }, F.el('defs', {}, p));
    F.el('rect', { x: B.cx - H, y: B.top - 20, width: 2 * H, height: B.crop * H + 20 }, cp);
    const body = F.g(p, { class: 'se-body', 'clip-path': `url(#${cid})`, 'aria-hidden': 'true' });
    const [hx, hy] = P(0, 0.066);
    const shapes = [smoothD(TORSO.map(([x, y]) => P(x, y))), F.ellipseD(hx, hy, 0.047 * H, 0.062 * H), F.rrect(B.cx, B.top + 0.14 * H, 0.046 * H, 0.06 * H, 0.01 * H)];
    const limbs = [];
    for (const s of [-1, 1]) {
      const q = (pt) => P(s * pt[0], pt[1]);
      limbs.push({ a: q(A.sh), b: q(A.el), r: 0.024 * H }, { a: q(A.el), b: q(A.wr), r: 0.0185 * H });
      const [x, y] = q(A.hand);
      shapes.push(F.ellipseD(x, y, 0.021 * H, 0.036 * H));
    }
    const limbD = (l) => `M${F.fx(l.a[0])},${F.fx(l.a[1])}L${F.fx(l.b[0])},${F.fx(l.b[1])}`;
    // one contour round the union: every part's outline under every part's fill
    for (const d of shapes) F.el('path', { d, style: `fill:none;stroke:${F.INK.lead};stroke-width:${2 * lw};stroke-linejoin:round` }, body);
    for (const l of limbs) F.el('path', { d: limbD(l), style: `fill:none;stroke:${F.INK.lead};stroke-width:${F.fx(2 * l.r + 2 * lw)};stroke-linecap:round` }, body);
    for (const d of shapes) F.el('path', { d, style: `fill:${F.INK.paper}` }, body);
    for (const l of limbs) F.el('path', { d: limbD(l), style: `fill:none;stroke:${F.INK.paper};stroke-width:${F.fx(2 * l.r)};stroke-linecap:round` }, body);
  }

  // An organ: a paper base, the band's tint over it and a contour, both in the first series ink (their
  // strengths tween with the drug); detail strokes in paper; a ring in ink for the selected organ.
  function drawOrgan(p, ringP, S, P, B) {
    const og = F.g(p, { class: 'se-organ' });
    const tints = [], lines = [], ringParts = [];
    const ds = [];
    for (const part of S.parts || []) {
      ds.push(part.pts ? smoothD(part.pts.map(([x, y]) => P(x, y))) : F.ellipseD(...P(part.ell[0], part.ell[1]), part.ell[2] * B.H, part.ell[3] * B.H));
    }
    if (S.patch) {
      const [x, y] = P(...S.patch.c);
      const pg = F.g(og, { transform: `translate(${F.fx(x)} ${F.fx(y)}) rotate(${F.fx(S.patch.ang)})` });
      const d = F.rrect(0, 0, S.patch.w * B.H, S.patch.h * B.H, 0.007 * B.H);
      F.el('path', { d, style: `fill:${F.INK.paper}` }, pg);
      tints.push(F.el('path', { d, style: `fill:${C.s1};stroke:${C.s1};stroke-width:1.2` }, pg));
      const hw = S.patch.w * B.H * 0.32;
      for (let i = -1; i <= 1; i++) F.el('path', { d: `M${F.fx(-hw)},${F.fx(i * 0.011 * B.H + 1.5)}l${F.fx(2 * hw)},-3`, style: `fill:none;stroke:${F.INK.paper};stroke-width:1.3;stroke-linecap:round` }, pg);
      ringParts.push(F.el('path', { d, transform: `translate(${F.fx(x)} ${F.fx(y)}) rotate(${F.fx(S.patch.ang)})`, style: `fill:none;stroke:${F.INK.type};stroke-width:2.2` }, ringP));
    }
    if (S.tube) {
      const d = smoothD(S.tube.pts.map(([x, y]) => P(x, y)), false);
      const w = S.tube.w * B.H;
      const ring = F.el('path', { d, style: `fill:none;stroke:${F.INK.type};stroke-width:${F.fx(w + 6.4)};stroke-linecap:round;stroke-linejoin:round` });
      og.before(ring);           // the gut's ring stands under the organs, so only its edges show
      ringParts.push(ring);
      tints.push(F.el('path', { d, class: 'se-tube-line', style: `fill:none;stroke:${C.s1};stroke-width:${F.fx(w + 2.4)};stroke-linecap:round;stroke-linejoin:round` }, og));
      F.el('path', { d, style: `fill:none;stroke:${F.INK.paper};stroke-width:${F.fx(w)};stroke-linecap:round;stroke-linejoin:round` }, og);
      tints.push(F.el('path', { d, class: 'se-tube-fill', style: `fill:none;stroke:${C.s1};stroke-width:${F.fx(w)};stroke-linecap:round;stroke-linejoin:round` }, og));
    }
    for (const d of ds) {
      F.el('path', { d, style: `fill:${F.INK.paper}` }, og);
      tints.push(F.el('path', { d, style: `fill:${C.s1};stroke:${C.s1};stroke-width:1.2;stroke-linejoin:round` }, og));
      ringParts.push(F.el('path', { d, style: `fill:none;stroke:${F.INK.type};stroke-width:2.2;stroke-linejoin:round` }, ringP));
    }
    if (S.iris) lines.push(F.el('circle', { cx: P(S.iris[0], 0)[0], cy: P(0, S.iris[1])[1], r: S.iris[2] * B.H, style: `fill:${F.INK.paper}` }, og));
    for (const kn of S.knee || []) lines.push(F.el('circle', { cx: P(kn[0], 0)[0], cy: P(0, kn[1])[1], r: kn[2] * B.H, style: `fill:none;stroke:${F.INK.paper};stroke-width:1.3` }, og));
    // detail strokes: on the organ in paper (muscle fibres), or on the body in the contour's ink (the airways)
    const lineInk = S.lineInk === 'lead' ? F.INK.lead : F.INK.paper;
    for (const ln of S.lines || []) lines.push(F.el('path', { d: smoothD(ln.map(([x, y]) => P(x, y)), false), style: `fill:none;stroke:${lineInk};stroke-width:1.3;stroke-linecap:round` }, og));
    if (S.stalk) F.el('path', { d: F.polyD(S.stalk.map(([x, y]) => P(x, y))), style: `fill:none;stroke:${F.INK.lead};stroke-width:1.3` }, og);
    F.setAlpha(ringParts, 0);
    return { og, tints, ringParts };
  }

  // Labels: two columns, each label at its organ's height where it can be; a leader from its inner edge.
  function drawLabels(p, P) {
    const B = G.body;
    const reach = armOuter(B.k) * B.H + G.gap;
    const xL = B.cx - reach, xR = B.cx + reach;
    const blocks = { L: [], R: [] };
    for (const o of ORGANS) {
      const it = E.items[o.id];
      const S = it.S;
      const left = S.side === 'L';
      const names = !G.labelMeter && o.short ? o.short : [o.name];
      // on the phone "uncommon–common" breaks after its dash: the label keeps a line for it
      const wrapUC = !G.labelMeter && o.bands.includes('UC');
      const nLines = names.length + 1 + (wrapUC ? 1 : 0) + (o.gland && G.labelMeter ? 1 : 0);
      const [tx, ty] = P(...S.target);
      const want = ty + 5 - 13;
      // the heart's leader reaches it under the lung: its label never stands above it
      blocks[S.side].push({ o, it, left, names, wrapUC, h: (nLines - 1) * G.lh + 13, want, lo: o.id === 'heart' ? want - 2 : null, tx, ty });
    }
    const top = G.keyY + (G.labelMeter ? 22 : 56), bottom = G.body.top + G.body.crop * G.body.H + 24;
    for (const side of ['L', 'R']) {
      const col = blocks[side].sort((a, b) => a.ty - b.ty);
      stack(col, { min: top, max: bottom, gap: G.labelMeter ? 10 : 6 });
    }
    const order = (q) => ORGANS.indexOf(q.o);      // head to toe in the document, for keys and screen readers
    for (const q of [...blocks.L, ...blocks.R].sort((a, b) => order(a) - order(b))) {
      const { o, it, left } = q;
      const x = left ? xL : xR, anchor = left ? 'end' : null;
      const id = `se-${o.id}`;
      const hot = F.g(p, { class: 'se-hot', 'data-id': o.id, role: 'button', tabindex: -1, 'aria-pressed': 'false', 'data-fk-label': id });
      const band = F.el('rect', { class: 'se-band', 'data-fk-ground': '' }, hot);
      const blk = F.g(hot);
      const ny = q.top + 13;
      const nameT = F.lines(blk, x, ny, q.names, 'fk-name', { lh: G.lh, anchor, fill: F.INK.type });
      const wy = ny + q.names.length * G.lh;
      let m = null, word;
      if (G.labelMeter) {
        const M = G.meter, mw = 4 * M.w + 3 * M.gap;
        m = meter(blk, left ? x - mw : x, wy - 9, M, BAND.R);
        word = F.text(blk, left ? x - mw - 7 : x + mw + 7, wy, '', 'ck-val is-strong', { anchor, fill: F.INK.type });
        if (o.gland) {
          const py = wy + G.lh;
          const pt = F.text(blk, left ? x : x + 17, py, 'often permanent', 'fk-gloss', { anchor, fill: F.INK.type2 });
          let pw = 0;
          try { pw = pt.getComputedTextLength(); } catch { /* not rendered */ }
          pill(blk, left ? x - (pw || 98) - 9 : x + 6, py - 4.5);
        }
      } else {
        word = F.lines(blk, x, wy, [''], 'ck-val is-strong', { lh: G.lh, anchor, fill: F.INK.type });
        word.wrapUC = q.wrapUC;
        if (o.gland) {
          let nw = 0;
          try { nw = nameT.lastChild.getComputedTextLength(); } catch { /* not rendered */ }
          nw = nw || q.names[q.names.length - 1].length * 8;
          const lastY = ny + (q.names.length - 1) * G.lh;
          pill(blk, left ? x - nw - 10 : x + nw + 10, lastY - 5);
        }
      }
      // the organ itself takes the pointer too
      for (const [hx, hy, hr] of it.S.hit) {
        const [cx, cy] = P(hx, hy);
        F.el('circle', { class: 'se-hit', cx, cy, r: Math.max(hr * G.body.H, 12), 'data-fk-ground': '' }, hot);
      }
      const lead = F.leader(hot, [[left ? x + 6 : x - 6, ny - 5], [q.tx, q.ty]], { owner: id });
      E.hots[o.id] = { o, g: hot, blk, band, word, meter: m, lead, top: q.top, h: q.h, x, left };
      bind(hot, o.id);
    }
  }
  // a band's name on a label; on the phone "uncommon–common" takes two lines
  function setWord(t, tag) {
    const ts = t.querySelector('tspan');
    if (!ts) { t.textContent = tag; return; }
    const x = ts.getAttribute('x'), y = Number(ts.getAttribute('y'));
    const parts = t.wrapUC && tag.includes('–') ? [`${tag.split('–')[0]}–`, tag.split('–')[1]] : [tag];
    t.replaceChildren(...parts.map((s, i) => F.el('tspan', { x, y: y + i * G.lh, text: s })));
  }
  // the band behind a label (selection, focus) fits its block as it reads now
  function fitBand(h, padX = 7, padY = G.labelMeter ? 5 : 3) {
    let bb = null;
    try { bb = h.blk.getBBox(); } catch { /* not rendered */ }
    if (!bb || !bb.width) return;
    h.band.setAttribute('x', F.fx(bb.x - padX));
    h.band.setAttribute('y', F.fx(bb.y - padY));
    h.band.setAttribute('width', F.fx(bb.width + 2 * padX));
    h.band.setAttribute('height', F.fx(bb.height + 2 * padY));
  }

  // The list view: one row per organ, head to toe (on the phone, two columns of name over band)
  function drawList(p) {
    const Lg = G.list;
    const perCol = Math.ceil(ORGANS.length / Lg.cols), colW = (G.foot.w + 10) / Lg.cols;
    ORGANS.forEach((o, i) => {
      const c = Math.floor(i / perCol), y = Lg.y + (i % perCol) * Lg.pitch;
      const nx = Lg.nameX + c * colW;
      const row = F.g(p, { class: 'se-li', 'data-id': o.id, role: 'button', tabindex: -1, 'aria-pressed': 'false', 'data-fk-label': `se-li-${o.id}` });
      const x1 = Lg.permX ? Lg.permX + 140 : nx + colW - 16;
      const band = F.el('rect', { class: 'se-band', x: nx - 8, y: y - 19, width: x1 - nx + 16, height: Lg.pitch - 6, 'data-fk-ground': '' }, row);
      const nm = F.text(row, nx, y, o.name, 'fk-name', { fill: F.INK.type });
      let m = null, word;
      if (Lg.meterX) {
        m = meter(row, Lg.meterX, y - 9, G.meter, BAND.R);
        word = F.text(row, Lg.meterX + m.w + 8, y, '', 'ck-val is-strong', { fill: F.INK.type });
        if (o.gland) { pill(row, Lg.permX + 6, y - 4.5); F.text(row, Lg.permX + 17, y, 'often permanent', 'fk-gloss', { fill: F.INK.type2 }); }
      } else {
        m = swatch(row, nx, y + 6.5, BAND.R, 11);
        word = F.text(row, nx + 17, y + 17, '', 'ck-val is-strong', { fill: F.INK.type });
        if (o.gland) {
          let nw = 0;
          try { nw = nm.getComputedTextLength(); } catch { /* not rendered */ }
          pill(row, nx + (nw || o.name.length * 8) + 12, y - 5);
        }
      }
      E.rows[o.id] = { g: row, band, word, meter: m };
      bind(row, o.id);
    });
  }

  // The trial-wide rates: CheckMate 067's any and severe side effects as bars (0–100%), then the deaths
  // pooled across trials. The chosen drug's row is the subject. Returns the bottom.
  function drawTrial(p, top) {
    const T = { ...G.trial, y: top };
    const tg = F.g(p, { class: 'se-trial' });
    const wA = T.two ? (T.w - 26) * 0.52 : T.w;
    let y = T.y;
    F.caps(tg, T.x, y, 'Treatment-related side effects');
    textBlock(tg, { x: T.x, y: y + 18, w: wA, text: ['One melanoma trial, CheckMate 067 ', cite(15)], className: 'fk-gloss', fill: F.INK.type2, lh: 16 });
    const nameW = 78, colW = (wA - nameW - 8) / 2, barMax = colW - 40;
    const c1 = T.x + nameW, c2 = c1 + colW + 8;
    y += 44;
    F.text(tg, c1, y, 'Any', 'fk-ctx', { fill: F.INK.type3 });
    F.text(tg, c2, y, 'Severe (grade 3–4)', 'fk-ctx', { fill: F.INK.type3 });
    y += 10;
    const y0 = y;
    for (const r of TRIAL) {
      const g = F.g(tg);
      const nm = F.text(g, T.x, y + 13, r.name, 'fk-gloss', { fill: F.INK.type });
      const bars = [[c1, r.any], [c2, r.severe]].map(([bx, v]) => {
        const w = (barMax * v) / 100;
        const bar = F.el('rect', { x: bx, y: y + 1, width: w, height: 16 }, g);
        const val = F.text(g, bx + w + 6, y + 13.5, `${v}%`, 'ck-val', { fill: F.INK.type });
        return { bar, val };
      });
      E.trial[r.d] = { nm, bars };
      y += 26;
    }
    // each column's baseline (0%)
    for (const cx of [c1, c2]) F.el('line', { x1: cx - 0.5, x2: cx - 0.5, y1: y0 - 3, y2: y - 5, stroke: F.INK.lead, 'stroke-width': 1 }, tg);
    const bottomA = y;
    // deaths
    const bx = T.two ? T.x + wA + 26 : T.x, bw = T.two ? T.w - wA - 26 : T.w;
    let yb = T.two ? T.y : y + 22;
    F.caps(tg, bx, yb, 'Deaths from side effects');
    textBlock(tg, { x: bx, y: yb + 18, w: bw, text: ['Pooled across trials ', cite(32)], className: 'fk-gloss', fill: F.INK.type2, lh: 16 });
    yb += 44;
    for (const r of DEATHS) {
      const nm = F.text(tg, bx, yb, r.name, 'fk-gloss', { fill: F.INK.type });
      const val = F.text(tg, bx + bw, yb, r.value, 'ck-val', { anchor: 'end', fill: F.INK.type });
      E.deaths[r.d] = { nm, val };
      yb += 21;
    }
    return Math.max(bottomA, yb - 21 + 4);
  }

  // ---------------------------------------------------------------- the details
  function drawPanel(id) {
    const pg = E.panel;
    pg.replaceChildren();
    if (!id) return;
    const o = OB[id];
    const d = DI[drug];
    const { x, w } = G.panel;
    let y = E.panelY;
    F.caps(pg, x, y, `${DRUGS[d].short}: ${BAND[o.bands[d]].tag}`, { fill: C.s1 });
    y += 26;
    F.text(pg, x, y, o.name, 'fk-head', { fill: F.INK.type });
    y += 14;
    DRUGS.forEach((dd, i) => {
      const on = i === d;
      if (on) F.el('rect', { x: x - 6, y: y + 3, width: w + 22, height: 22, 'data-fk-ground': '', style: `fill:${C.band}` }, pg);
      F.text(pg, x, y + 18, dd.short, 'fk-gloss', { fill: on ? F.INK.type : F.INK.type2 });
      const mt = meter(pg, x + 146, y + 9, G.meter, BAND[o.bands[i]]);
      F.text(pg, x + 146 + mt.w + 7, y + 18, BAND[o.bands[i]].tag, on ? 'ck-val is-strong' : 'ck-val', { fill: on ? F.INK.type : F.INK.type2 });
      y += 22;
    });
    y += 30;
    if (o.gland) {
      pill(pg, x + 6, y - 4.5);
      F.text(pg, x + 17, y, 'Often permanent', 'fk-name', { fill: F.INK.type });
      y += 26;
    }
    // the source numbers stay with their words here (plain text); the source line under the map links them
    textBlock(pg, { x, y, w, text: o.card, className: 'fk-gloss', fill: F.INK.type, lh: 17 });
  }
  function organBody(o) {
    const rowsHTML = DRUGS.map((dd, i) => `<li class="${dd.value === drug ? 'is-on' : ''}"><span>${dd.label}</span><b>${BAND[o.bands[i]].tag}</b></li>`).join('');
    const perm = o.gland ? `<p class="se-perm-note">${pillSVG}<span>Often permanent</span></p>` : '';
    return `<ul class="se-cmp" aria-label="How often, by drug">${rowsHTML}</ul>${perm}<p>${citeHTML(o.card)}</p>`;
  }

  // ---------------------------------------------------------------- painting
  function paintBands(instant = false) {
    if (!E) return;
    const d = DI[drug];
    for (const o of ORGANS) {
      const b = BAND[o.bands[d]];
      const it = E.items[o.id];
      for (const t of it.tints) {
        const attr = t.classList.contains('se-tube-line') ? { 'stroke-opacity': b.q }
          : t.classList.contains('se-tube-fill') ? { 'stroke-opacity': b.p } : { 'fill-opacity': b.p, 'stroke-opacity': b.q };
        if (instant || ctx.reducedMotion || !ctx.visible) gsap.set(t, { attr });
        else gsap.to(t, { attr, duration: F.DUR.fade, ease: F.EASE.fade, overwrite: 'auto' });
      }
      const h = E.hots[o.id];
      setWord(h.word, b.tag);
      h.meter?.set(b);
      fitBand(h);
      h.g.setAttribute('aria-label', `${o.name}: ${b.tag} with ${DRUGS[d].with}${o.gland ? '. Hormone damage often permanent' : ''}. Show details.`);
      const r = E.rows[o.id];
      r.word.textContent = b.tag;
      r.meter?.set(b);
      r.g.setAttribute('aria-label', h.g.getAttribute('aria-label'));
    }
    for (const r of TRIAL) {
      const on = r.d === drug, t = E.trial[r.d];
      t.nm.style.fill = on ? F.INK.type : F.INK.type2;
      t.nm.style.fontWeight = on ? '600' : '';
      for (const b of t.bars) {
        b.bar.setAttribute('style', `fill:${on ? C.s1 : C.context}`);
        b.val.setAttribute('class', on ? 'ck-val is-strong' : 'ck-val');
        b.val.style.fill = on ? F.INK.type : F.INK.type2;
      }
    }
    for (const r of DEATHS) {
      const on = r.d === drug, t = E.deaths[r.d];
      t.nm.style.fill = on ? F.INK.type : F.INK.type2;
      t.nm.style.fontWeight = on ? '600' : '';
      t.val.setAttribute('class', on ? 'ck-val is-strong' : 'ck-val');
      t.val.style.fill = on ? F.INK.type : F.INK.type2;
    }
    E.head.set(FINDINGS[drug]);
  }

  const shownId = () => preview || pinned || (G.panel ? DEFAULT[drug] : null);
  function paint() {
    if (!E) return;
    const id = shownId();
    for (const o of ORGANS) {
      const on = o.id === id;
      const h = E.hots[o.id], r = E.rows[o.id];
      h.g.classList.toggle('is-active', on);
      r.g.classList.toggle('is-active', on);
      h.g.setAttribute('aria-pressed', String(o.id === pinned));
      r.g.setAttribute('aria-pressed', String(o.id === pinned));
      F.setAlpha(E.items[o.id].ringParts, on ? 1 : 0);
      h.lead.path.style.stroke = on ? F.INK.type : '';
      if (h.lead.dot) h.lead.dot.style.fill = on ? F.INK.type : '';
    }
    roving();
    if (G.panel) { drawPanel(id); return; }
    const cid = preview || pinned;
    const key = cid ? `${cid}:${drug}` : null;
    if (key === cardFor) return;
    cardFor = key;
    if (!cid) { card.hide(); return; }
    const o = OB[cid], d = DI[drug];
    card.show({ kicker: `${DRUGS[d].short}: ${BAND[o.bands[d]].tag}`, title: o.name, body: organBody(o), scroll: scrollNext });
    scrollNext = false;
  }
  let scrollNext = false;

  // ---------------------------------------------------------------- input: pointer, touch and keys
  let focusId = 'eye';
  function roving() {
    for (const o of ORGANS) {
      E.hots[o.id].g.setAttribute('tabindex', !listView && o.id === focusId ? 0 : -1);
      E.rows[o.id].g.setAttribute('tabindex', listView && o.id === focusId ? 0 : -1);
    }
  }
  function bind(el, id) {
    ctx.on(el, 'pointerenter', (e) => { if (e.pointerType === 'mouse' && G.panel && preview !== id) { preview = id; paint(); } });
    ctx.on(el, 'pointerleave', (e) => { if (e.pointerType === 'mouse' && preview === id && document.activeElement !== el) { preview = null; paint(); } });
    ctx.on(el, 'click', (e) => pick(id, e.pointerType === 'touch' || !G.panel));
    ctx.on(el, 'focus', () => { focusId = id; preview = id; paint(); });
    ctx.on(el, 'blur', () => { if (preview === id) { preview = null; paint(); } });
    ctx.on(el, 'keydown', (e) => keys(e, id));
  }
  function pick(id, scroll = false) {
    pinned = id;
    focusId = id;
    scrollNext = scroll && !G.panel;
    paint();
    const o = OB[id], b = BAND[o.bands[DI[drug]]];
    if (G.panel) ctx.announce(`${o.name}: ${b.tag} with ${DRUGS[DI[drug]].with}.`);
  }
  function keys(e, id) {
    const i = ORGANS.findIndex((o) => o.id === id);
    let j = null;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') j = Math.min(ORGANS.length - 1, i + 1);
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') j = Math.max(0, i - 1);
    else if (e.key === 'Home') j = 0;
    else if (e.key === 'End') j = ORGANS.length - 1;
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(id); return; }
    else if (e.key === 'Escape') { if (pinned || preview) { e.preventDefault(); pinned = null; preview = null; paint(); } return; }
    if (j == null) return;
    e.preventDefault();
    focusId = ORGANS[j].id;
    roving();
    (listView ? E.rows : E.hots)[focusId].g.focus();
  }

  // ---------------------------------------------------------------- controls
  function setDrug(v) {
    drug = v;
    if (!E) return;
    paintBands();
    cardFor = null;
    paint();
    ctx.announce(`${DRUGS[DI[v]].label}. ${FINDINGS[v]}.`);
  }
  function setWhy(on) {
    why = on;
    whyCap.hidden = !on;
    if (!E) return;
    fadeTo([E.whyG, E.whyKey], on ? 1 : 0);
    if (!listView) return;
    fadeTo(E.whyKey, whyKeyOn());
  }
  // the brake's key shows with the chips: on the map only (on the phone it stands outside the map group)
  const whyKeyOn = () => (why && !listView ? 1 : 0);
  function fadeTo(els, v) {
    if (ctx.reducedMotion || !ctx.visible) F.setAlpha(els, v);
    else gsap.to(els, { autoAlpha: v, duration: F.DUR.fade, ease: F.EASE.fade, overwrite: 'auto' });
  }
  function setList(on) {
    listView = on;
    if (!E) return;
    fadeTo(E.map, on ? 0 : 1);
    fadeTo(E.list, on ? 1 : 0);
    if (!G.labelMeter) fadeTo(E.whyKey, whyKeyOn());
    roving();
  }

  // ---------------------------------------------------------------- lifecycle
  await F.focusStage(ctx, {
    layouts: LAYOUTS,
    draw,
    svg: { interactive: true, label: 'Body map of the organs that checkpoint inhibitors can inflame, with how often each is inflamed for the chosen drug. Tab to the organs and use the arrow keys to move between them.' },
  });
  lock(false);

  return { destroy() { card.hide(); } };
}
