// ch06-antigen-kinds — "The target map" (Figure 6.2)
//
// A map of five kinds of target on two axes (where else it is found × how many patients share it, a marker's size telling
// how many cancers carry it), beside a framed panel that shows what the chosen target looks like on real cells: a cancer
// cell beside a healthy one, KRAS G12D on the grooves of two HLA types, the one cancer in five that carries a viral or a
// cancer-testis peptide, HER2 in excess and at a low level. On the wide plate a line ties the chosen marker to the panel,
// save HER2's, whose line would run through the ideal zone.
// A marker is a small round window on its target: a peptide lying in the groove of its HLA molecule, seen
// from above (one residue changed, all foreign, or all a reactivated protein's), or HER2 on a cell's edge.
//
// Controls live in ctx.controls (five target chips, "Let me guess first", "Show all", "Reset");
// four-field detail cards live in ctx.ui.infoCard({ placement: 'below' }). Supports drag, tap-then-tap,
// and keyboard guessing, plus hover/tap/keyboard biological naming via F.namer().
import * as F from '../focus/index.js';
import { MOLECULES } from '../focus/shapes.js';
import { C, scale, chartRoot, headline, textBlock, sourceLine } from './shared/chart.js';
import { STATUS } from './shared/cycle-data.js';

const ID = 'ch06-antigen-kinds';
const SEL = `[data-figure="${ID}"]`;

const {
  INK, ROLE, PALETTE, MOL, I, el, g, fx, mix, tone, caps, text, lines, D2R,
  polar, polyD, solid, shapeD, verdictMark,
} = F;

// ------------------------------------------------------------------ chapter links
const CH = { 8: '08-checkpoints.html', 9: '09-antibodies.html', 10: '10-cell-therapy.html', 11: '11-vaccines.html' };
const ch = (n) => `<a href="${CH[n]}">Chapter ${n}</a>`;

// ------------------------------------------------------------------ layouts (literal for build-content.mjs)
const LAYOUTS = {
  desktop: { w: 1152, h: 672 },
  tablet: { w: 600, h: 834 },
  compact: { w: 328, h: 958 },
};

// Where things stand: the headline (drop: how much lower it stands while it has no second line), the map's box and its two
// marker sizes, the size key, and the panel. The panel's own places are
// counted from its upper left corner; a cell is [x, y, r], a groove's or a lens's place its centre.
const PLAN = {
  desktop: { M: 36, tag: 30, head: { y: 48, w: 672, lines: 1, lh: 24 }, map: { x0: 124, x1: 676, y0: 118, y1: 548, rBig: 42, rSmall: 27 }, title: 48, key: { x: 712, y: 30 }, foot: 638 },
  tablet: { M: 20, tag: 24, head: { y: 30, w: 350, lines: 2, lh: 21, drop: 8 }, map: { x0: 96, x1: 568, y0: 132, y1: 470, rBig: 32, rSmall: 20.5 }, title: 42, key: { x: 396, y: 42, split: true }, foot: 818 },
  compact: { M: 14, tag: 20, head: { y: 43, w: 300, lines: 2, lh: 20, drop: 9 }, map: { x0: 18, x1: 306, y0: 138, y1: 446, rBig: 28, rSmall: 18 }, title: 37, key: { x: 14, y: 504, gap: 13 }, foot: 940 },
};
const SPEC = {
  desktop: {
    box: { x: 712, y: 140, w: 404, h: 500, pad: 20 }, head: 28, note: { x: 20, y: 466, w: 364, lh: 18 },
    pair: { cells: [[134, 156, 90], [295, 328, 77]], turn: -25, caps: [{ x: 384, y: 56, anchor: 'end', from: [330, 80] }, { x: 20, y: 386, anchor: 'start', from: [108, 381] }], her2: [3, [165, -62]] },
    s2: { grooves: { c1: [202, 106], c2: [202, 229], u: 25, callY: 53 }, head: 362, pair: [[101, 420, 37], [303]], capY: 484 },
    kras: { c1: [202, 156], c2: [202, 356], u: 33, callY: 86, verdict: 25 },
    five: { at: [[52, 110, 27], [126, 112, 25], [200, 108, 27.5], [275, 111, 25.5], [350, 109, 26.5]], one: [52, 58], most: [238, 58], bracket: [100, 376, 66] },
    s3: { head: [20, 182], lens: [105, 299, 286, 86] },
    one: { turn: -82, pin: 3, ring: 9, lens: [130, 322, 112], label: [130, 456, 'middle'], text: [264, 256, 124] },
  },
  tablet: {
    box: { x: 20, y: 528, w: 560, h: 270, pad: 18 }, head: 26, note: { x: 18, y: 248, w: 524, lh: 17 },
    pair: { cells: [[104, 136, 70], [458, 120, 63]], turn: -25, caps: [{ x: 214, y: 84, anchor: 'start', from: [212, 92] }, { x: 350, y: 166, anchor: 'end', from: [340, 151] }], her2: [3, [172, -62]] },
    s2: { grooves: { c1: [146, 116], c2: [414, 116], u: 24, callY: 66 } },
    kras: { c1: [146, 136], c2: [414, 136], u: 24.6, callY: 82 },
    five: { at: [[208, 116, 40], [46, 84, 22], [112, 78, 23], [50, 146, 22.5], [116, 150, 23]], one: [208, 200], most: [82, 200] },
    s3: { head: [292, 26], lens: [352, 484, 104, 58] },
    one: { turn: 0, pin: 0, ring: 8, lens: [380, 118, 80], label: [470, 122, 'start'], text: [18, 236, 524] },
  },
  compact: {
    box: { x: 14, y: 590, w: 300, h: 330, pad: 12 }, head: 22, note: { x: 12, y: 300, w: 276, lh: 16 },
    pair: { cells: [[86, 112, 62], [226, 193, 49]], turn: -25, caps: [{ x: 288, y: 46, anchor: 'end', from: [222, 67] }, { x: 12, y: 238, anchor: 'start', from: [96, 232] }], her2: [3, [165, -62]] },
    s2: { grooves: { c1: [150, 95], c2: [150, 215], u: 24.5, callY: 43, verdict: 21, note: false } },
    kras: { c1: [150, 100], c2: [150, 225], u: 25, callY: 47, verdict: 21 },
    five: { at: [[38, 80, 18], [94, 81.5, 17], [150, 79, 18.5], [207, 81, 17.3], [264, 80, 17.8]], one: [41, 46], most: [179, 46], bracket: [74, 286, 53] },
    s3: { head: [12, 126], lens: [78, 222, 196, 58] },
    one: { turn: -82, pin: 3, ring: 7, lens: [92, 216, 78], label: [92, 313, 'middle'], text: [184, 156, 108] },
  },
};

// ------------------------------------------------------------------ target definitions
// Qualitative coordinates (x: 0 healthy–1 cancer-only; y: 0 one–1 many patients).
// Accuracy rulings applied:
//   - Personal neoantigen rightmost (0.93), tight near bottom (ry 0.04–0.18).
//   - KRAS G12D small (only some cancers carry a shared HLA-displayable hotspot), cancer-only (0.91).
//   - HPV E6/E7 left of neoantigens (0.86: expressed in infected non-cancerous cells), below HER2 on y (0.80 vs 0.82).
//   - NY-ESO-1, MAGE-A4 not strictly tumor-only (0.74, 0.67).
//   - HER2 shared and HLA-independent for antibody drugs and CAR-T cells (0.26, 0.82), large class marker.
const TARGETS = [
  {
    id: 'neo', name: 'Personal neoantigen', kind: 'Neoantigen',
    x: 0.935, y: 0.12, rx: [0.87, 0.98], ry: [0.04, 0.18], big: true, step: 2,
    finding: 'Personal neoantigens are cancer-only, but unique to one patient',
    findingCompact: 'Personal neoantigens are unique to one patient',
    gloss: 'Neoantigen (MHC class I peptide). Unique to one patient’s tumor.',
    what: 'A peptide from a mutated protein, unique to this patient’s tumor, displayed on MHC class I.',
    found: 'Nowhere — the mutation exists only in the tumor.',
    catch: 'Different in almost every patient, requires a matching HLA molecule, and most typos never reach the shop window.',
    used: `<p>Personalized vaccines (${ch(11)}): ${STATUS['mrna-vaccine'].text}.</p><p>Also the target of much of the T-cell attack that checkpoint inhibitors make possible (approved, ${ch(8)}).</p>`,
  },
  {
    id: 'kras', name: 'KRAS G12D', kind: 'Shared neoantigen',
    x: 0.92, y: 0.41, rx: [0.86, 0.98], ry: [0.33, 0.49], big: false, step: 2,
    finding: 'KRAS G12D is shared, but only matching HLA types display it',
    findingCompact: 'KRAS G12D needs a matching HLA\u00A0type',
    gloss: 'Shared neoantigen (MHC class I peptide). Only some cancers; needs a matching HLA type.',
    what: 'A mutation that recurs at the same spot in some cancers: roughly 35–40% of pancreatic and 13% of colorectal cancers, displayed as a peptide on MHC class I.',
    found: 'Nowhere.',
    catch: 'Each person’s HLA molecules decide whether the mutant peptide is displayed at all. The best-documented type, HLA-C*08:02, is carried by roughly 8% of white and 11% of Black Americans, and HLA-A*11:01 can display an overlapping peptide carrying the same mutation; many people’s HLA types display it poorly or not at all.',
    used: `<p>Engineered T cells and vaccines (in trials, Chapters <a href="${CH[10]}">10</a>–<a href="${CH[11]}">11</a>).</p>`,
  },
  {
    id: 'hpv', name: 'HPV E6/E7', kind: 'Viral antigen',
    x: 0.875, y: 0.80, rx: [0.815, 0.935], ry: [0.72, 0.88], big: false, step: 3,
    finding: 'Viral antigens sit near the ideal corner, in virus-driven cancers only',
    findingCompact: 'Viral antigens sit near the ideal corner, in only some cancers',
    gloss: 'Viral antigen (MHC class I peptide). Foreign; spares uninfected cells.',
    what: 'Proteins of a virus that drives the cancer, displayed as foreign peptides on MHC class I.',
    found: 'Only in infected cells — never in healthy, uninfected tissue.',
    catch: 'Only virus-driven cancers have them, a minority of all cancers; tumors express them at low levels, and T-cell receptor therapies require a matching HLA type.',
    used: `<p>Therapeutic vaccines aimed at E6/E7 (in trials, ${ch(11)}); engineered T cells aimed at them are also in trials. Preventive HPV vaccines work differently: they are built from the virus’s shell protein and stop the infection in the first place (${ch(11)}).</p>`,
  },
  {
    id: 'ct', name: 'NY-ESO-1, MAGE-A4', kind: 'Cancer-testis antigen',
    x: 0.74, y: 0.67, rx: [0.66, 0.82], ry: [0.59, 0.75], big: false, step: 3,
    finding: 'Cancer-testis targets sit near the ideal corner, in only some cancers',
    findingCompact: 'Cancer-testis targets occur in only some\u00A0cancers',
    gloss: 'Cancer-testis antigen (MHC class I peptide). Reactivated human protein; often patchy.',
    what: 'Proteins expressed almost nowhere in a healthy adult except in developing sperm cells, reactivated in many cancers and displayed as peptides on MHC class I.',
    found: 'Sperm cells in the testis, which carry no MHC class I and so never display them; a few of these proteins also appear at low levels in the brain, placenta or thymus.',
    catch: `Present in only some tumors, often in only some of their cells, and T-cell receptor therapies require a matching HLA type. Engineered receptors aimed at MAGE-A3 have also cross-reacted with healthy heart or brain proteins, with fatal results (${ch(10)}).`,
    used: `<p>Engineered T cells — afamitresgene autoleucel, which targets MAGE-A4 on HLA-A*02, received accelerated FDA approval in 2024 and full approval in June 2026 for synovial sarcoma (${ch(10)}).</p>`,
  },
  {
    id: 'her2', name: 'HER2', kind: 'Tumor-associated antigen',
    x: 0.26, y: 0.82, rx: [0.16, 0.36], ry: [0.73, 0.91], big: true, step: 4,
    finding: 'Self proteins like HER2 are shared, but on healthy cells too',
    findingCompact: 'Self proteins like HER2 are on healthy\u00A0cells too',
    gloss: 'Tumor-associated antigen (surface receptor). Excess on some cancers; low on healthy cells.',
    what: 'A normal growth-signal receptor on the cell surface that some cancers express in huge excess (HER2 itself is amplified in roughly 15–20% of breast cancers).',
    found: `At low levels on many normal tissues — the lining of the lung and gut, and heart muscle, which is why HER2 drugs are watched for effects on the heart (${ch(9)}).`,
    catch: `Attacking it can harm healthy tissue; in 2010 a patient died after engineered T cells aimed at HER2 apparently attacked the low levels of it in her lungs. Because HER2 sits on the cell surface, antibody drugs and CAR-T cells (engineered T cells with a surface-binding receptor, ${ch(10)}) bind it without needing HLA, whereas natural T cells against self peptides still depend on HLA and are weakened by tolerance.`,
    used: `<p>Antibody drugs such as trastuzumab (approved, ${ch(9)}). Melanoma’s pigment-making proteins (gp100, MART-1) belong to the same corner of the map: shared between patients, but present on healthy cells too (because they are intracellular proteins, T cells recognize them only through HLA).</p>`,
  },
];
const BY = Object.fromEntries(TARGETS.map((t) => [t.id, t]));

const STEP_META = [
  {
    shown: [], subjects: [], selected: null, specimen: 'intro',
    finding: 'Every tumor target is a three-way trade-off',
    findingCompact: 'Every tumor target is a three-way trade-off',
  },
  {
    shown: ['neo', 'kras'], subjects: ['neo', 'kras'], selected: 'neo', specimen: 's2',
    finding: 'Neoantigens are cancer-only — mostly unique to one patient, and all depend on HLA',
    findingCompact: 'Neoantigens are cancer-only — mostly unique, and all depend on HLA',
  },
  {
    shown: ['neo', 'kras', 'ct', 'hpv'], subjects: ['hpv', 'ct'], selected: 'hpv', specimen: 's3',
    finding: 'Viral and cancer-testis targets sit near the ideal corner, in only some cancers',
    findingCompact: 'Viral and cancer-testis targets are near ideal, in only some cancers',
  },
  {
    shown: ['neo', 'kras', 'ct', 'hpv', 'her2'], subjects: ['her2'], selected: 'her2', specimen: 'her2',
    finding: 'Self proteins like HER2 are shared, but on healthy cells too',
    findingCompact: 'Self proteins like HER2 are on healthy\u00A0cells too',
  },
];

const FOOT = 'Positions are approximate and vary by tumor and patient.';
const HER2_NOTE = 'Surface receptor: antibody drugs bind it without HLA; attack risks healthy tissue.';

// ------------------------------------------------------------------ scoped CSS (Focus plate chrome)
const CSS = `
${SEL} .ak-wide .ck-finding { font-size: 19px; }
${SEL} .ak-wide .ck-unit { font-size: 14px; }
${SEL} .ak-wide .fk-caps { font-size: 13px; }
${SEL} .ak-wide .fk-name { font-size: 15.5px; }
${SEL} .ak-wide .fk-gloss { font-size: 14px; }
${SEL} .ak-wide .ck-src { font-size: 13.5px; }
${SEL} .ak-marker { cursor: pointer; outline: none; }
${SEL} .ak-marker:focus-visible .ak-focus-ring { opacity: 1; }
${SEL} .ak-reticle { cursor: crosshair; outline: none; }
${SEL} .ak-controls { display: flex; flex-direction: column; gap: 10px; width: 100%; }
${SEL} .ak-tray .chips__tray { display: flex; flex-wrap: wrap; gap: 8px; }
${SEL} .ak-tray .chip--card { flex: 0 0 auto; min-width: 0; padding: 6px 12px 6px 8px; align-items: center; gap: 8px; min-height: 46px; border-radius: 6px; text-align: left; font-family: var(--font-ui); touch-action: manipulation; }
${SEL} .ak-tray .chip--card .chip__label { font-size: 14px; font-weight: 600; line-height: 1.2; white-space: nowrap; }
${SEL} .ak-tray .chip--card .chip__desc { font-size: 10.5px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--fg-3); line-height: 1.2; white-space: nowrap; }
${SEL} .ak-tray .chip[aria-pressed="true"] { background: color-mix(in srgb, var(--fg) 4%, transparent); border-color: var(--rule); box-shadow: none; }
${SEL} .ak-tray .chip[aria-pressed="true"] .chip__label { color: var(--fg-2); }
${SEL} .ak-tray .chip[aria-pressed="true"] .ak-pill-glyph { opacity: 0.55; }
${SEL} .ak-tray .chip.is-selected { border-color: var(--accent); box-shadow: inset 0 0 0 1.2px var(--accent); }
${SEL} .ak-tray .chip.is-armed { border-color: var(--accent); box-shadow: 0 0 0 2px color-mix(in srgb, var(--accent) 28%, transparent); }
${SEL} .ak-tray .ak-pill-glyph { flex: none; width: 34px; height: 34px; margin: -1px 0; overflow: visible; }
${SEL} .ak-tray .ak-pill-check { flex: none; width: 15px; height: 15px; margin-left: 2px; color: var(--yes); opacity: 0; }
${SEL} .ak-tray .chip[aria-pressed="true"] .ak-pill-check { opacity: 1; }
${SEL} .ak-controls.is-drag .ak-tray .chip:not([aria-pressed="true"]) { cursor: grab; touch-action: none; }
${SEL} .ak-controls.is-dragging, ${SEL} .ak-controls.is-dragging * { cursor: grabbing !important; }
${SEL} .ak-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
${SEL} .ak-note { min-height: 1.35em; margin: 0; font: 500 13px/1.35 var(--font-ui); color: var(--ink-2); }
${SEL} .ak-note:empty { display: none; }
${SEL} .ak-card dl { margin: 0; }
${SEL} .ak-card dt { margin: 0.7em 0 0.12em; font: 650 0.72rem/1.3 var(--font-ui); letter-spacing: 0.08em; text-transform: uppercase; color: var(--ink-3); }
${SEL} .ak-card dt:first-child { margin-top: 0.25em; }
${SEL} .ak-card dd { margin: 0; }
${SEL} .ak-card dd p { margin: 0; }
${SEL} .ak-card dd p + p { margin-top: 0.42em; }
${SEL} .ak-card .ak-size { display: flex; align-items: center; gap: 0.5em; margin: 0 0 0.25em; font: 500 0.82rem/1.35 var(--font-ui); color: var(--ink-2); }
${SEL} .ak-card .ak-size svg { flex: none; }
@container fig (max-width: 599px) {
  ${SEL} .ak-tray .chips__tray { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
  ${SEL} .ak-tray .chip--card { padding: 6px 8px 6px 6px; gap: 6px; min-height: 48px; }
  ${SEL} .ak-tray .chip--card .chip__label { font-size: 13px; white-space: normal; }
  ${SEL} .ak-tray .chip--card .chip__desc { font-size: 10px; letter-spacing: 0.04em; white-space: normal; }
  ${SEL} .ak-tray .ak-pill-glyph { width: 31px; height: 31px; }
  ${SEL} .ak-tray .ak-pill-check { display: none; }
}
`;
function injectCSS() {
  if (document.getElementById(`${ID}-css`)) return;
  const s = document.createElement('style');
  s.id = `${ID}-css`;
  s.textContent = CSS;
  document.head.append(s);
}

// ------------------------------------------------------------------ the markers' windows
// A marker's window, in units of its radius about its centre (y down). Everything in it ends on the window's own circle
// (caps and segments closed by its arc), so nothing needs a clip path.
/** the points of a round body's edge (centre cx, cy, radius R, a little uneven) that lie inside the unit circle, left to right over its top */
function capPts(cx, cy, R, wob, n = 8) {
  const on = (a) => { const q = R * (1 + wob * Math.sin(a * 5 + 1)); return [cx + Math.cos(a) * q, cy + Math.sin(a) * q]; };
  const rimAt = (out) => {
    let a = -Math.PI / 2, b = out;
    for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (Math.hypot(...on(m)) <= 1) a = m; else b = m; }
    return a;
  };
  const a0 = rimAt(-Math.PI), a1 = rimAt(0);
  return Array.from({ length: n + 1 }, (_, i) => on(a0 + ((a1 - a0) * i) / n));
}
// HER2's window: the cell's edge (its outer and inner face) and its nucleus
const EDGE = capPts(0.04, 2.5, 2.02, 0.004), INNER = capPts(0.04, 2.5, 1.88, 0.004), NUCLEUS = capPts(0.34, 1.72, 0.98, 0.025);

// each marker's peptide in its groove, as the kit's window draws it: a neoantigen is a self peptide with one changed residue; a viral
// peptide is foreign and a cancer-testis peptide a reactivated protein's, from end to end. KRAS G12D's changed residue is the
// panel's red triangle, third of the five, laid over the window's own middle one
const WINDOW = { neo: { role: 'pep', mutant: 3 }, kras: { role: 'pep' }, hpv: { role: 'hot' }, ct: { role: 'plum' } };

/**
 * antigenWindow(p, { r, kind, rim }): a round window of radius r about (0, 0) on the target as it is met: a peptide
 * lying in the groove of its HLA molecule, seen from above, or HER2 standing on the edge of a cancer cell.
 * rim: the width of the window's edge.
 */
function antigenWindow(p, { r, kind, rim = null }) {
  const w = rim ?? Math.max(1.9, r * 0.07), k = r - w / 2, ink = F.inkAt('subject');
  if (kind !== 'her2') {
    const seen = F.grooveWindow(p, { r, rim, ...WINDOW[kind] });
    if (kind === 'kras') F.anchorTop(seen, { y: 0.03 * k, u: 0.92 * k, shape: 'triangle', rot: -14 });
    return seen;
  }
  const grp = g(p), lw = Math.max(0.85, Math.min(1.4, r / 24));
  const ch = (pts, closed = true) => I.spline(pts.map(([x, y]) => [x * k, y * k]), closed, 0.5), open = (pts) => I.toD(ch(pts, false), 2);
  // a line from rim to rim closed by the window's arc below it (sweep 1) or above it (0)
  const cut = (pts, sweep = 1) => `${open(pts)}A${fx(k)} ${fx(k)} 0 0 ${sweep} ${fx(pts[0][0] * k)} ${fx(pts[0][1] * k)}Z`;
  const stroke = (d, color, width, more) => el('path', { d, fill: 'none', stroke: color, 'stroke-width': fx(width), 'stroke-linejoin': 'round', ...more }, grp);

  const body = F.cellSet('cancer'), cyt = body.cyt, nuc = F.nucleusOf(body, 'subject', 40);
  el('circle', { cx: 0, cy: 0, r: fx(k), fill: INK.paper }, grp);
  el('path', { d: cut(EDGE), fill: mix(cyt.base, cyt.deep, 0.6) }, grp);
  el('path', { d: cut(INNER), fill: cyt.base }, grp);
  el('path', { d: cut(NUCLEUS), fill: nuc.base }, grp);
  stroke(open(NUCLEUS), F.innerInk(nuc, 'subject'), lw * 0.9);
  stroke(open(INNER), mix(cyt.core, cyt.deep, 0.4), lw * 0.8);
  stroke(open(EDGE), ink, lw * 1.2);
  her2Up(g(grp, { transform: `translate(${fx(-0.12 * k)} ${fx(0.53 * k)})` }), { s: 0.153 * k, th: 0.1 * k });
  el('circle', { cx: 0, cy: 0, r: fx(k), fill: 'none', stroke: INK.pen, 'stroke-width': fx(w) }, grp);
  return grp;
}

// ------------------------------------------------------------------ HER2
// As chapter 9 draws it: two of its traced outer domains side by side on a short stalk, the upper one with the small
// lobe, a step deeper, that trastuzumab binds (ångströms, y down, the foot at 0)
const HER2_SITE = [[-19, -74], [-19.5, -80.5], [-14.5, -86], [-6, -87], [1, -83], [2.5, -76.5], [-3, -71.5], [-12, -70.5]];
const SITE_TONE = F.T(mix(MOL.antigen.deep, MOL.antigen.core, 0.16), mix(MOL.antigen.deep, MOL.antigen.core, 0.6), MOL.antigen.core, MOL.antigen.base);
let her2Parts = null;
/** HER2 growing up from (0, 0), s px per nm, on a membrane th px thick */
function her2Up(p, { s, th }) {
  const P = F.PAINT, k = s / 10, A = MOL.antigen, o = { k, level: P.levelFor(k), paint: P.paintFor(k), id: 'ak-her2', node: p, tones: (q) => (q.tag === 'site' ? SITE_TONE : A) };
  her2Parts = her2Parts || [...['III', 'I'].map((id) => P.mapPart(P.partOf(MOLECULES.her2, id), ([x, y]) => [x * 0.95 + 7, y * 0.95 + 50], true)), P.hand('her2-site', 'antigen', P.lump(HER2_SITE), { at: [-8, -82], depth: 4, tag: 'site', glint: true })];
  return F.put(p, P.rods([[0, -1.6]], -1.2, th / k + 2, 5.8, A, o) + P.ropes([{ d: P.wavy([0, 1], [4, -24], 2, 14), set: A }], o) + P.paintParts(her2Parts, o), { transform: `scale(${fx(k)})` });
}
// the same receptor on a cell's outline, in units of its head's half width: [out from the end of the stalk, to one side]
const PIN_HEAD = [[0, -0.2], [0.26, -0.78], [0.84, -1.12], [1.46, -1.02], [1.8, -0.5], [1.68, 0.06], [1.42, 0.44], [1.16, 1], [0.6, 1.2], [0.06, 0.84], [-0.08, 0.3]];
// where the cancer cell's sixteen stand (deg)
const HER2_AT = [-82, -58, -36, -14, 10, 31, 55, 79, 99, 123, 145, 168, 190, 213, 234, 257];
/** HER2 at each [x, y, outward deg], r px its head's half width, on a stalk of len, each leaning a little its own way → the tips of their heads */
function her2Pins(p, spots, len, r) {
  const places = spots.map(([x, y, a], i) => [x, y, a + [3, -8, 5, -2, 8, -5, 1, -7, 6][i % 9]]);
  const A = MOL.antigen, ink = F.inkAt('subject'), lw = Math.max(0.9, Math.min(1.3, r * 0.19));
  const at = ([x, y, a], u, v) => { const c = Math.cos(a * D2R), n = Math.sin(a * D2R); return [x + c * u - n * v, y + n * u + c * v]; };
  const heads = places.map((q) => I.spline(PIN_HEAD.map(([u, v]) => at(q, len + u * r, v * r)), true, 0.5)), head = I.chainsD(heads, 2);
  const line = { fill: 'none', 'stroke-linejoin': 'round' }, stalks = places.map((q) => polyD([at(q, -0.7, 0), at(q, len + r * 0.4, 0)])).join('');
  el('path', { ...line, d: stalks, stroke: ink, 'stroke-width': fx(Math.max(2.2, r * 0.36) + 1.6) }, p);
  el('path', { ...line, d: head, stroke: ink, 'stroke-width': fx(lw * 2) }, p);
  el('path', { ...line, d: stalks, stroke: A.base, 'stroke-width': fx(Math.max(1.3, r * 0.3)) }, p);
  el('path', { d: head, fill: A.base }, p);
  el('path', { d: I.halfTone(heads, I.LIGHT, r * 0.5), fill: mix(A.base, A.deep, 0.8), 'fill-rule': 'evenodd' }, p);
  return places.map((q) => at(q, len + 1.85 * r, -0.6 * r));
}

// ------------------------------------------------------------------ the map's own signs
/** A marker centred on (0, 0): its window (art) and the window's edge once more (rim), which step back while another is the subject, the edge less, and its two rings (sel px and 3.5 px more outside it). */
function buildMarker(parent, { r, kind, sel }) {
  const art = g(parent), w = Math.max(1.9, r * 0.07);
  antigenWindow(art, { r, kind });
  const rim = el('circle', { cx: 0, cy: 0, r: fx(r - w / 2), fill: 'none', stroke: INK.pen, 'stroke-width': fx(w) }, parent);
  const ring = (cls, q, stroke) => el('circle', { cx: 0, cy: 0, r: q, fill: 'none', stroke, 'stroke-width': 2, class: cls }, parent);
  const selRing = ring('ak-sel-ring', r + sel, ROLE.ink.lit), focusRing = ring('ak-focus-ring', r + sel + 3.5, INK.type);
  focusRing.setAttribute('opacity', 0);
  return { art, rim, selRing, focusRing };
}

/** Five-point gold star for the Ideal targets corner. */
function idealStar(parent, { x, y, r = 6.5 }) {
  return solid(parent, shapeD('star', x, y, r, -90), 'gold', { size: 2 * r, line: true, lw: 0.9 }).grp;
}

// ------------------------------------------------------------------ the specimens' parts
/** Six MHC class I pins unevenly round a cell for its `pins`, from `turn` degrees; every third holds a target peptide (`role`), if it has one. */
const mhcPins = (role, turn = -62) => [0, 67, 113, 180, 246, 296].map((d, i) => (role === 'mut' && i % 3 === 0 ? { deg: d + turn, pin: 'mut' } : { deg: d + turn, pin: 'mhc', role: role && i % 3 === 0 ? role : 'pep' }));

/** cells whose nucleoli are soft, uneven patches: three in a tumor cell's nucleus (one where it is small), one in a healthy cell's */
const SPOTS = { cancer: [[-0.38, 0.3, 0.23, 0.6], [0.16, -0.02, 0.15, 2.3], [0.3, -0.42, 0.12, 4]], healthy: [[0.2, -0.14, 0.27, 1.4]] };
function withNucleoli(cell, entity, emph) {
  const n = cell.nucleus, c = F.nucleusOf(F.cellSet(entity), emph), blot = ([u, v, q, k]) => I.spline(Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2, w = n.r * q * (1 + 0.24 * Math.sin(2 * a + k) + 0.13 * Math.sin(3 * a + 2 * k));
    return [n.r * u + Math.cos(a) * w, n.r * v + Math.sin(a) * w];
  }), true, 0.5);
  const spots = el('path', { d: I.chainsD(SPOTS[entity].slice(0, n.r < 14 ? 1 : 3).map(blot), 1), fill: mix(c.deep, c.core, entity === 'cancer' ? 0.75 : 0.25), opacity: entity === 'cancer' ? 0.6 : 0.5 });
  n.grp.insertBefore(spots, n.grp.querySelector('.fk-n-line'));
  return cell;
}
const cancerCell = (p, o) => withNucleoli(F.cancerCell(p, { nucleus: { nucleolus: false }, ...o }), 'cancer', o.emph);
const healthyCell = (p, o) => withNucleoli(F.healthyCell(p, { nucleus: { nucleolus: false }, ...o }), 'healthy', o.emph);
/** A lens of radius R on a cancer cell's surface: MHC class I holding out a viral ('hpv') or a cancer-testis ('ct') peptide. from: the pin it magnifies. */
function mhcLens(p, { cx, cy, R, kind, from = null }) {
  const lp = F.loupe(p, { cx, cy, r: R, from }), s = R / 6.9;
  const cell = F.cellBand(lp.inner, { entity: 'cancer', y: 8.2 * s - 0.89 * R, s, x0: -R, x1: R, far: R, emph: 'context', level: 'bands' });
  F.mhc1(lp.inner, { ...cell.foot(0), s, peptide: 'foreign', labels: false, ...(kind === 'ct' ? { peptideRole: 'plum', form: 'nyeso' } : {}) });
  return lp;
}

/** the smallest circle round points [x, y, …] → [x, y, r] */
function circleRound(pts) {
  const far = (x, y) => pts.reduce((a, p) => { const d = Math.hypot(p[0] - x, p[1] - y); return d > a[0] ? [d, p] : a; }, [0, pts[0]]);
  let [x, y] = pts[0];
  for (let i = 2; i < 300; i++) { const [, q] = far(x, y); x += (q[0] - x) / i; y += (q[1] - y) / i; }
  return [x, y, far(x, y)[0]];
}

/** a role's tones taken back toward the plate by f, for the groove that is not the subject */
const paled = (role, f) => { const R = ROLE[role]; return { lit: mix(R.lit, INK.plate, f), sh: mix(R.sh, INK.plate, f), line: mix(R.line, INK.plate, f * 0.8), ink: mix(R.ink || R.line, INK.plate, f * 0.8) }; };

// KRAS G12D's nine residues (GADGVGKSA) from above, as ch06-typo-to-target draws them on HLA-C*08:02: a self peptide whose
// third residue is the mutated D, a triangle, and itself an anchor; the ninth, a square, is the other. The second groove is
// another HLA type's: its first pocket is round.
const KRAS = { anchors: ['triangle', 'square'], anchorAt: [3, 9], face: 'TST', role: 'pep', mutant: 3 };
const KRAS_FIT = { pockets: ['triangle', 'square'], pocketAt: [3, 9], ridge: [] }, KRAS_MISS = { ...KRAS_FIT, pockets: ['round', 'square'] };

/**
 * Draws the reader's missed drop as a hollow dashed ring with a center × and a sweeping
 * curved Prussian arrow to the target's real coordinates, keeping label and curve inside bounds.
 */
function drawGuessTrace(parent, { from, to, r, gx, bounds, labelSide = 'left' }) {
  const grp = g(parent, { class: 'ak-guess' });
  el('circle', {
    cx: from[0], cy: from[1], r,
    fill: 'none', stroke: INK.type2, 'stroke-width': 1.7, 'stroke-dasharray': '5 4',
  }, grp);
  verdictMark(grp, { x: from[0], y: from[1], kind: 'no', s: Math.max(8, r * 0.42), color: INK.type3, w: 1.6 });

  // Curved sweeping arrow bowing around the target's label
  const dx = to[0] - from[0], dy = to[1] - from[1];
  const dist = Math.hypot(dx, dy) || 1;
  const n1 = [-dy / dist, dx / dist], n2 = [dy / dist, -dx / dist];
  const midX = (from[0] + to[0]) / 2, midY = (from[1] + to[1]) / 2;
  let nx, ny;
  if (labelSide === 'below') {
    // Bow upward (away from label below the target)
    [nx, ny] = n1[1] <= n2[1] ? n1 : n2;
  } else {
    // Label sits to the left of the target: bow below when coming from below, above when from above
    const wantDown = from[1] >= to[1];
    [nx, ny] = (wantDown ? n1[1] >= n2[1] : n1[1] <= n2[1]) ? n1 : n2;
  }
  const bow = Math.min(labelSide === 'below' ? 48 : 88, dist * (labelSide === 'below' ? 0.18 : 0.28));
  const mx = Math.max(bounds.x0 + 22, Math.min(bounds.x1 - 22, midX + nx * bow));
  const my = Math.max(bounds.y0 + 22, Math.min(bounds.y1 - 22, midY + ny * bow));

  const ang0 = Math.atan2(my - from[1], mx - from[0]);
  const ang1 = Math.atan2(to[1] - my, to[0] - mx);
  const sx = from[0] + Math.cos(ang0) * (r + 7);
  const sy = from[1] + Math.sin(ang0) * (r + 7);
  const ex = to[0] - Math.cos(ang1) * (r + 12);
  const ey = to[1] - Math.sin(ang1) * (r + 12);
  el('path', {
    d: `M${fx(sx)},${fx(sy)}Q${fx(mx)},${fx(my)} ${fx(ex)},${fx(ey)}`,
    fill: 'none', stroke: ROLE.ink.lit, 'stroke-width': 2.2, 'stroke-linecap': 'round',
  }, grp);
  const deg = (ang1 * 180) / Math.PI;
  const head = 8.5;
  el('path', {
    d: polyD([polar(ex, ey, head, deg + 152), [ex, ey], polar(ex, ey, head, deg - 152)], true),
    fill: ROLE.ink.lit,
  }, grp);

  // Place "Your guess" away from the outgoing arrow and safely inside plot bounds
  if (Math.cos(ang0) > 0.25) {
    // Arrow exits rightward: place centered above (or below if arrow exits steep upward)
    const above = Math.sin(ang0) >= -0.45 && from[1] - r - 20 > bounds.y0;
    const lx = Math.max(bounds.x0 + 42, Math.min(bounds.x1 - 42, from[0]));
    const ly = above ? from[1] - r - 9 : Math.min(bounds.y1 - 8, from[1] + r + 18);
    text(grp, lx, ly, 'Your guess', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
  } else {
    const placeLeft = gx >= 0.45;
    const ly = Math.max(bounds.y0 + 18, Math.min(bounds.y1 - 12, from[1] + 5));
    text(grp, placeLeft ? from[0] - r - 10 : from[0] + r + 10, ly, 'Your guess', 'fk-gloss', {
      anchor: placeLeft ? 'end' : 'start', fill: INK.type2,
    });
  }
  return grp;
}

/** The marker's window at the size of a control's sign. */
function buildChipIconSVG(kind) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('class', 'ak-pill-glyph');
  s.setAttribute('viewBox', '-17 -17 34 34');
  s.setAttribute('aria-hidden', 'true');
  s.setAttribute('focusable', 'false');
  antigenWindow(s, { r: 16.5, kind, rim: 1.4 });
  return s;
}

// ------------------------------------------------------------------ far-drop feedback helper
function farFeedback(k, gx, gy) {
  const dirs = [];
  const whys = [];
  if (k.x - gx > 0.15) { dirs.push('further right'); whys.push('more specific to cancer (right)'); }
  else if (gx - k.x > 0.15) { dirs.push('further left'); whys.push('healthy cells carry it too (left)'); }
  if (k.y - gy > 0.15) { dirs.push('higher'); whys.push('more patients share it (higher)'); }
  else if (gy - k.y > 0.15) { dirs.push('lower'); whys.push('fewer patients share it (lower)'); }
  const finding = `Not quite: ${k.name} sits ${dirs.join(' and\u00A0') || 'elsewhere'}`;
  const raw = whys.join(', and ');
  const unit = raw ? `${raw[0].toUpperCase()}${raw.slice(1)}.` : '';
  return { finding, unit };
}

function clamp01(v) { return Math.max(0, Math.min(1, v)); }

// ================================================================== FIGURE MOUNT
export default async function mount(fig, ctx) {
  injectCSS();
  const { gsap } = ctx;

  // ---------------------------------------------------------------- state
  let mode = 'step';               // 'step' | 'free'
  let stepIdx = 0;                 // 0..3
  const manualOn = new Set();      // target ids placed manually by reader
  let selectedId = null;           // active target id or null
  let guessInfo = null;            // { id, gx, gy, far, finding, unit } | null
  let dragMode = false;
  let drag = null;                 // { idx, x, y } during active pointer drag
  let armedGuess = -1;             // target index armed for tap/keyboard drop (-1 = none)
  let reticlePos = { x: 0.5, y: 0.5 };
  let suppressClick = false;

  let curLayout = 'desktop';
  let ui = {};                     // DOM/SVG refs populated by draw()
  let keepOutEls = [];             // labels namer cards stay clear of
  let stepper = null;
  let freeTl = null;
  let rebuilding = false;

  // Single lifetime handle for ctx.track (FIGURES.md §8)
  ctx.track({
    pause() { freeTl?.pause(); },
    resume() { if (ctx.visible && !ctx.reducedMotion) freeTl?.resume(); },
    stop() { freeTl?.kill(); freeTl = null; },
  });

  // Name cards stay off the headline and the map's markers and their names (keepOutEls), and
  // in the panel off the other things drawn there (nameIn). They may lie on the other words, which the kit takes away
  // whole while a card covers them.
  const drawnIn = new WeakMap();
  const names = F.namer(ctx, { keepOut: () => keepOutEls, onChange: (rec) => { if (rec?.seat) seatCard(rec.seat); } });
  /** The open card taken to its seat: 'left', beside the panel, over the map, or 'foot', along the panel's lower edge, inside its frame. */
  function seatCard(seat) {
    const layer = ui.root.querySelector('.fk-card'), [ring, plate, body] = ['circle, rect', '.fk-card-plate', ':scope > g'].map((q) => layer.querySelector(q));
    const num = (e, k) => parseFloat(e.getAttribute(k)), box = SPEC[curLayout].box, round = ring.tagName === 'circle';
    const [x, y, w, h] = ['x', 'y', 'width', 'height'].map((k) => num(plate, k)), gap = 6;
    const [rx, ry, rw, rh] = round ? [num(ring, 'cx') - num(ring, 'r'), num(ring, 'cy') - num(ring, 'r'), 2 * num(ring, 'r'), 2 * num(ring, 'r')] : ['x', 'y', 'width', 'height'].map((k) => num(ring, k));
    const mx = rx + rw / 2, my = ry + rh / 2, left = seat === 'left';
    const [nx, ny] = left ? [box.x - gap - w, my - h / 2] : [F.clamp(mx - w / 2, box.x + gap, box.x + box.w - gap - w), box.y + box.h - gap - h];
    plate.setAttribute('x', fx(nx));
    plate.setAttribute('y', fx(ny));
    body.setAttribute('transform', `translate(${fx(nx - x)} ${fx(ny - y)}) ${body.getAttribute('transform')}`);
    layer.querySelector('.fk-lead')?.remove();
    el('path', { d: polyD(left ? [[nx + w, my], [rx, my]] : [[mx, ny], [mx, ry + rh]]), class: 'fk-lead' }, layer);
  }
  /** a thing drawn in panel p, with its name card if it has one (spec; chars: the characters a card's line takes; seat: where its card goes) */
  function nameIn(p, node, { chars = curLayout === 'compact' ? 46 : 52, ...spec } = {}) {
    const all = drawnIn.get(p) || [];
    drawnIn.set(p, [...all, node]);
    if (spec.name) names.add(node, { ...spec, gloss: F.wrap(spec.gloss, chars), keepOut: () => drawnIn.get(p).filter((o) => o !== node) });
  }

  // ---------------------------------------------------------------- helpers for current logical state
  function stepShownSet(i = stepIdx) {
    return new Set(STEP_META[i].shown);
  }
  function activeShownSet() {
    if (mode === 'step') return stepShownSet();
    const s = stepShownSet();
    for (const id of manualOn) s.add(id);
    return s;
  }
  function activeSubjectsSet() {
    if (mode === 'step') return new Set(STEP_META[stepIdx].subjects);
    return selectedId ? new Set([selectedId]) : activeShownSet();   // with none selected, all that are placed stand alike
  }
  function activeSpecimenKey() {
    if (mode === 'step') return STEP_META[stepIdx].specimen;
    if (selectedId) return selectedId;
    return 'intro';
  }
  function activeHeadline() {
    const compact = curLayout === 'compact';
    if (guessInfo && guessInfo.id === selectedId) {
      return { finding: guessInfo.finding, unit: guessInfo.unit };
    }
    if (mode === 'step') {
      const m = STEP_META[stepIdx];
      return { finding: compact ? m.findingCompact : m.finding, unit: '' };
    }
    if (selectedId) {
      const t = BY[selectedId];
      return { finding: compact ? t.findingCompact : t.finding, unit: '' };
    }
    const shown = activeShownSet();
    if (shown.size === TARGETS.length) {
      return {
        finding: 'All five targets: none fills the ideal\u00A0corner',
        unit: '',
      };
    }
    const m = STEP_META[0];
    return { finding: compact ? m.findingCompact : m.finding, unit: '' };
  }

  // ---------------------------------------------------------------- controls in ctx.controls
  const ctlWrap = ctx.h('div', { class: 'ak-controls' });
  ctx.controls.append(ctlWrap);
  const trayWrap = ctx.h('div', { class: 'ak-tray' });
  ctlWrap.append(trayWrap);

  const chips = ctx.ui.chips({
    label: 'Targets to place on the map',
    hideLabel: true,
    variant: 'card',
    multi: true,
    parent: trayWrap,
    options: TARGETS.map((t) => ({ value: t.id, label: t.name, desc: t.kind })),
    onChange: (_vals, { option }) => {
      paintPills();
      if (!option || suppressClick) return;
      const idx = TARGETS.findIndex((t) => t.id === option.value);
      if (idx < 0) return;
      const id = TARGETS[idx].id;
      const on = activeShownSet().has(id);
      if (dragMode && !on) {
        armGuess(idx, { focusReticle: true });
        return;
      }
      if (on) selectTarget(id, { user: true });
      else placeTarget(id, { user: true });
    },
  });

  TARGETS.forEach((t, i) => {
    const b = chips.buttons.get(t.id);
    b.setAttribute('aria-label', `${t.name}, ${t.kind}`);
    for (const sel of ['.chip__label', '.chip__desc']) {
      const sp = b.querySelector(sel);
      if (sp) sp.innerHTML = sp.textContent.split(' ').map((w) => `<span style="white-space:nowrap">${w}</span>`).join(' ');
    }
    b.prepend(buildChipIconSVG(t.id));
    const chk = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    chk.setAttribute('class', 'ak-pill-check');
    chk.setAttribute('viewBox', '0 0 16 16');
    chk.setAttribute('aria-hidden', 'true');
    chk.setAttribute('focusable', 'false');
    el('path', {
      d: 'M3.5 8.5l3 3 6-7', fill: 'none', stroke: 'currentColor',
      'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
    }, chk);
    b.append(chk);
    bindChipDrag(b, i);
  });

  const actionRow = ctx.ui.group({ className: 'ak-actions', parent: ctlWrap });
  const guessBtn = ctx.ui.button({
    label: 'Let me guess first', variant: 'ghost', small: true, parent: actionRow, pressed: false,
    onClick: () => {
      dragMode = !dragMode;
      if (!dragMode) disarmGuess();
      ctlWrap.classList.toggle('is-drag', dragMode);
      guessBtn.pressed = dragMode;
      guessBtn.label = dragMode ? 'Place them for me' : 'Let me guess first';
      noteEl.textContent = dragMode
        ? 'Drag an unplaced target onto the map — or select one, then tap the map (or move with arrow keys and press Enter).'
        : '';
      ctx.announce(dragMode ? 'Guess mode on. Drag a target onto the map, or select a target and tap the map.' : 'Guess mode off.');
    },
  });
  ctx.ui.button({ label: 'Show all', variant: 'ghost', small: true, parent: actionRow, onClick: showAll });
  ctx.ui.button({ label: 'Reset', icon: 'reset', variant: 'ghost', small: true, parent: actionRow, onClick: resetAll });

  const noteEl = ctx.h('p', { class: 'ak-note', 'aria-live': 'polite' });
  ctlWrap.append(noteEl);

  // ---------------------------------------------------------------- four-field info card (below)
  const card = ctx.ui.infoCard({
    placement: 'below',
    empty: 'Tap a target to place it on the map and read its card.',
    closable: true,
  });
  card.el.classList.add('ak-card');
  card.el.querySelector('.info-card__close')?.addEventListener('click', () => {
    if (selectedId) {
      mode = 'free';
      selectedId = null;
      guessInfo = null;
      applyVisuals({ instant: false });
    }
  }, { signal: ctx.signal });

  const sizeIcon = (big) => `<svg width="22" height="22" viewBox="-11 -11 22 22" aria-hidden="true"><circle r="${big ? 9.5 : 6}" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>`;
  function cardBody(t) {
    const sizeText = t.big
      ? 'Large marker: most cancers carry targets of this kind.'
      : 'Small marker: only some cancers carry it.';
    return `<p class="ak-size">${sizeIcon(t.big)}<span>${sizeText}</span></p>`
      + `<dl><dt>What it is</dt><dd><p>${t.what}</p></dd>`
      + `<dt>Found in healthy tissue</dt><dd><p>${t.found}</p></dd>`
      + `<dt>The catch</dt><dd><p>${t.catch}</p></dd>`
      + `<dt>Used by</dt><dd>${t.used}</dd></dl>`;
  }
  function syncCard({ user = false } = {}) {
    if (!selectedId) { card.hide(); return; }
    const t = BY[selectedId];
    card.show({ kicker: t.kind, title: t.name, body: cardBody(t), scroll: user && ctx.compact });
  }
  function paintPills() {
    const shown = activeShownSet();
    const on = TARGETS.filter((t) => shown.has(t.id)).map((t) => t.id);
    const cur = chips.value || [];
    if (on.length !== cur.length || on.some((v) => !cur.includes(v))) chips.set(on);
    TARGETS.forEach((t, i) => {
      const b = chips.buttons.get(t.id);
      b.classList.toggle('is-selected', selectedId === t.id);
      b.classList.toggle('is-armed', armedGuess === i);
    });
  }

  // ---------------------------------------------------------------- specimen drawings
  /** The size key: the two markers' circles, one in the other, as large as on the map, each with a line to its meaning. On the phone a name card may take its place. */
  function drawSizeKey(ck, { x, y, rBig, rSmall, gap = 15, split = false }) {
    const grp = g(ck, { class: 'ak-size-key fk-label' });
    const top = y + gap, cx = x + rBig, tx = x + rBig * 2 + 16;
    const sTop = top + 2 * (rBig - rSmall), ly = split ? sTop + 16 : Math.max(sTop, top + 20);
    caps(grp, x, y, 'Marker size', { fill: INK.type2 });
    const rings = [rBig, rSmall].map((r) => el('circle', { cx, cy: top + 2 * rBig - r, r: r - 0.7, fill: 'none', stroke: INK.type2, 'stroke-width': 1.4 }, grp));
    if (curLayout !== 'compact') keepOutEls.push(rings[0]);
    for (const pts of [[[cx, top + 0.7], [tx - 5, top + 0.7]], [[cx, sTop + 0.7], [tx - 16, sTop + 0.7], [tx - 5, ly + 0.7]]]) el('path', { d: polyD(pts), fill: 'none', stroke: INK.lead, 'stroke-width': 1 }, grp);
    const say = (yy, a, b) => (split ? lines(grp, tx, yy + 5, [a, b], 'fk-gloss', { fill: INK.type2, lh: 15 }) : text(grp, tx, yy + 5, `${a} ${b}`, 'fk-gloss', { fill: INK.type2 }));
    say(top, 'Most cancers', 'carry this kind');
    say(ly, 'Only some', 'cancers');
  }

  /**
   * KRAS G12D on two people's grooves, u px a residue: seated in the one whose pockets fit its anchors (c1), lying askew
   * on the one whose first pocket is of another shape (c2). callY: the callouts' baseline over the first; verdict: how
   * far under a groove's edge its verdict stands; note: the reason's own line under the second.
   */
  function drawKrasGrooves(parent, { c1, c2, u, callY, verdict = 22, note = true, compact = false }) {
    const grp = g(parent, { class: 'ak-grooves' }), hh = F.GROOVE.hh * u;
    /** a verdict's sign, its name and its gloss as one centred line */
    const say = ([cx, cy], kind, name, glossText, fill) => {
      const line = g(grp, { class: 'fk-label' }), y = cy + hh + verdict, a = text(line, 0, y, name, 'fk-name', { fill }), b = text(line, 0, y, glossText, 'fk-gloss', { fill: INK.type2 });
      let wa = 100, wb = 110;
      try { wa = a.getComputedTextLength() || wa; wb = b.getComputedTextLength() || wb; } catch { /* fallback */ }
      const x0 = cx - (18 + wa + 8 + wb) / 2;
      verdictMark(line, { x: x0 + 5, y: y - 5, kind, s: compact ? 10 : 11, color: fill, w: 2 });
      a.setAttribute('x', fx(x0 + 18));
      b.setAttribute('x', fx(x0 + 18 + wa + 8));
    };

    const fit = g(grp, { class: 'ak-groove-fit' });
    F.grooveTop(fit, { x: c1[0], y: c1[1], u, ...KRAS_FIT });
    F.peptideTop(g(fit, { transform: `translate(${fx(c1[0])} ${fx(c1[1])})` }), { ...KRAS, u, seated: true });
    nameIn(parent, fit, { kind: 'groove-match', name: 'Matching HLA class I groove', gloss: 'Triangle and square pockets fit KRAS G12D’s anchors. The vermilion anchor is the mutation\u00A0itself.', fill: ROLE.ink.text, seat: curLayout === 'desktop' && 'left' });
    say(c1, 'yes', 'Matching HLA', 'displays KRAS G12D', ROLE.ink.text);

    const miss = g(grp, { class: 'ak-groove-miss' });
    F.grooveTop(miss, { x: c2[0], y: c2[1], u, ...KRAS_MISS, role: paled('self', 0.3) });
    F.peptideTop(g(miss, { transform: `translate(${fx(c2[0] - 0.2 * u)} ${fx(c2[1] - 0.44 * u)}) rotate(-8)` }), { ...KRAS, u }).shades.forEach((q) => q.remove());
    nameIn(parent, miss, { kind: 'groove-miss', name: 'Mismatched HLA class I groove', gloss: 'The round pocket cannot take the triangle anchor, so the mutation stays invisible to T\u00A0cells.', fill: INK.type2 });
    say(c2, 'no', 'Mismatched HLA', 'cannot display it', INK.type2);
    if (note) text(grp, c2[0], c2[1] + hh + verdict + (compact ? 17 : 19), 'Triangle anchor overhangs the round pocket', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });

    // the parts' names over the first groove: the changed residue, and the floor between the two helices
    const [gx, gy] = c1, mutX = gx - 2 * u, openX = gx + 0.52 * u, cg = g(grp, { class: 'ak-callouts fk-label' });
    text(cg, mutX + 0.3 * u, callY, compact ? 'Mutation' : 'Mutation (D)', 'fk-gloss', { anchor: 'middle', fill: ROLE.hot.text });
    text(cg, openX - 0.2 * u, callY, 'HLA groove', 'fk-gloss', { fill: INK.type2 });
    el('line', { x1: mutX, y1: callY + 5, x2: mutX, y2: gy - 0.52 * u, stroke: ROLE.hot.text, 'stroke-width': 1.2 }, cg);
    F.leader(cg, [[openX, callY + 5], [openX, gy - 0.44 * u]]);
  }

  /** Five cancers: one carries the target on two of its six MHC molecules, four carry self peptides only. at: [x, y, r] of each, the carrier first. */
  function drawFiveCancers(parent, { at, role = 'hot', turn = -82, one, most, bracket = null }) {
    const grp = g(parent, { class: 'ak-five-cancers' });
    const made = at.map(([x, y, r], i) => {
      const has = i === 0, cell = cancerCell(grp, {
        x, y, r, seed: 2 + i * 3, emph: has ? 'subject' : 'context',
        pins: mhcPins(has ? role : null, has ? turn : turn + [0, 9, -5, 12, 4][i]), pinSize: { len: Math.max(4, r * 0.19), r: Math.max(2.5, r * 0.125) },
      });
      if (has) nameIn(parent, cell.grp, { kind: 'cancer-has', name: 'Cancer carrying the target', gloss: 'Displays the target peptide on MHC class I. Only some cancer types carry this target.', fill: tone('cancer').text });
      else nameIn(parent, cell.grp, i !== 2 ? {} : { kind: 'cancer-lacks', name: 'Other cancers lacking the target', gloss: 'Still display normal self peptides on MHC class I, but lack this viral or cancer-testis protein.', fill: INK.type2 });
      return cell;
    });
    text(grp, one[0], one[1], '1 cancer', 'fk-name', { anchor: 'middle', fill: ROLE.ink.text });
    text(grp, most[0], most[1], 'Most cancers lack it', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
    if (bracket) el('path', { d: `M${fx(bracket[0])},${fx(bracket[2] + 5)}V${fx(bracket[2])}H${fx(bracket[1])}V${fx(bracket[2] + 5)}`, fill: 'none', stroke: INK.lead, 'stroke-width': 1 }, grp);
    return made[0];
  }

  /** Draws all 8 specimen panels in the panel's frame, keyed by specimen id (cross-faded via autoAlpha). */
  function buildSpecimens(parent, layout) {
    const compact = layout === 'compact', S = SPEC[layout], { pad } = S.box;
    const specs = {};
    const make = (key) => (specs[key] = g(parent, { class: `ak-spec ak-spec--${key}`, transform: `translate(${S.box.x} ${S.box.y})` }));
    /** a panel's heading, in the selected marker's ink where the panel is about that target */
    const head = (p, str, sel = false, x = pad, y = S.head) => {
      const t = caps(p, x, y, str, { fill: sel ? ROLE.ink.text : INK.type2 });
      if (compact) t.style.letterSpacing = '0.045em';   // (the longest just fits the phone's panel)
    };
    const note = (p, str) => textBlock(p, { x: S.note.x, y: S.note.y, w: S.note.w, lh: S.note.lh, className: 'fk-gloss', fill: INK.type2, text: str });

    /**
     * A cancer cell (a) beside a healthy one (b), the pair that every question of specificity comes down to. Of each: `pins`,
     * or on(wrap, cell), which puts its molecules on it; the one its caption points at (`aim`, an index in pins, or what on()
     * returns); its caption (`say`) and its name card. ring: the points that the card's ring goes round, from the cell.
     */
    function drawPair(p, { a, b, seeds = [3, 8], emph = 'subject' }) {
      const [A, B] = S.pair.cells;
      const one = ([x, y, r], q, make1, seed, e) => {
        const wrap = g(p, { class: q.cls || null });
        const cell = make1(wrap, { x, y, r, seed, emph: e, ...(q.pins ? { pins: q.pins } : {}) }), tip = q.on ? q.on(wrap, cell) : q.aim == null ? null : cell.pinList[q.aim].tip;
        const round = q.ring && circleRound(q.ring(cell));
        nameIn(p, wrap, { ...q.card, ...(round ? { at: () => [S.box.x + round[0], S.box.y + round[1], round[2]] } : {}) });
        return tip;
      };
      const tips = [one(A, a, cancerCell, seeds[0], 'subject'), one(B, b, healthyCell, seeds[1], emph)];
      [a, b].forEach((q, i) => {
        const { from, ...place } = S.pair.caps[i];
        F.label(p, { ...place, name: q.say[0], gloss: q.say[1], fill: q.fill, ...(tips[i] ? { from, to: tips[i] } : {}) });
      });
    }
    const slim = (chars) => (layout === 'desktop' ? { chars } : {});   // (in the wide panel a narrow card finds room beside or under its thing)
    const spare = { say: ['Healthy cell', 'spared'], fill: tone('healthy').text, pins: mhcPins(null, -72), aim: 4 };

    // 1) intro (Step 1 & Show all)
    {
      const p = make('intro');
      head(p, 'The specificity test');
      drawPair(p, {
        a: { say: ['Cancer cell', 'carries target'], fill: tone('cancer').text, pins: mhcPins('hot', S.pair.turn), aim: 0, card: { kind: 'intro-cancer', name: 'Cancer cell', gloss: 'Displays mutated or foreign peptides on MHC class I. An ideal target sits here only.', fill: tone('cancer').text } },
        b: { ...spare, card: { ...slim(26), kind: 'intro-healthy', name: 'Healthy cell', gloss: 'Displays only normal self peptides on MHC class I. Spared when a target is cancer-only.', fill: INK.type2 } }, emph: 'context',
      });
      note(p, 'Ideal: cancer-only, shared by many patients, in most cancers.');
    }

    // 2) s2 (Step 2: KRAS G12D on two HLA grooves + Personal neoantigen)
    {
      const p = make('s2'), Q = S.s2;
      head(p, compact ? 'KRAS G12D · display depends on HLA' : 'KRAS G12D · same mutation, different HLA');
      drawKrasGrooves(p, { ...Q.grooves, compact });
      if (Q.pair) {   // (as on the map, the personal neoantigen under KRAS G12D: the marker's line meets its heading)
        head(p, 'Personal neoantigen · cancer only', true, pad, Q.head);
        const [[ax, y, r], [bx]] = Q.pair;
        const c1 = cancerCell(p, { x: ax, y, r, seed: 3, pins: mhcPins('hot', S.pair.turn), emph: 'subject' }), c2 = healthyCell(p, { x: bx, y, r: r * 0.94, seed: 8, pins: mhcPins(null, -72), emph: 'context' });
        nameIn(p, c1.grp, { kind: 's2-cancer', name: 'One patient’s tumor cell', gloss: 'Carries unique mutated peptides on MHC class I, not shared by other patients.', fill: tone('cancer').text });
        nameIn(p, c2.grp, { kind: 's2-healthy', name: 'Healthy cell', gloss: 'Lacks the tumor mutation and is spared.', fill: INK.type2 });
        text(p, ax, Q.capY, 'One patient’s tumor', 'fk-gloss', { anchor: 'middle', fill: tone('cancer').text });
        text(p, bx, Q.capY, 'Healthy cell · spared', 'fk-gloss', { anchor: 'middle', fill: tone('healthy').text });
      } else note(p, 'Personal neoantigens are unique to one patient; all depend on a matching HLA type.');
    }

    // 3) neo (Free explore: Personal neoantigen alone)
    {
      const p = make('neo');
      head(p, 'Personal neoantigen · cancer only', true);
      drawPair(p, {
        a: { say: ['One patient’s tumor', 'unique mutated peptide'], fill: tone('cancer').text, pins: mhcPins('mut', S.pair.turn), aim: 0, card: { kind: 'neo-cancer', name: 'One patient’s tumor cell', gloss: 'Mutated peptides exist only in this tumor and require a matching HLA molecule.', fill: tone('cancer').text } },
        b: { ...spare, card: { ...slim(26), kind: 'neo-healthy', name: 'Healthy cell', gloss: 'Lacks the mutation and displays only normal self peptides.', fill: INK.type2 } }, emph: 'context',
      });
      note(p, 'Unique to one patient, and visible only when their HLA type can display it.');
    }

    // 4) kras (Free explore: KRAS G12D alone, the grooves as large as the panel allows)
    {
      const p = make('kras');
      head(p, compact ? 'KRAS G12D · display depends on HLA' : 'KRAS G12D · same mutation, different HLA', true);
      drawKrasGrooves(p, { ...S.kras, compact });
    }

    // 5) s3 (Step 3: 1 of 5 cancers + a viral beside a cancer-testis peptide, each in a lens on its own cancer's surface)
    {
      const p = make('s3'), Q = S.s3;
      head(p, 'Only some cancers carry them');
      drawFiveCancers(p, S.five);
      head(p, 'Both displayed on MHC class I', false, Q.head[0], Q.head[1]);
      const [vx, cx, ly, R] = Q.lens, viral = mhcLens(p, { cx: vx, cy: ly, R, kind: 'hpv' }), ct = mhcLens(p, { cx, cy: ly, R, kind: 'ct' });
      nameIn(p, viral.grp, { ...slim(34), kind: 's3-mhc-viral', name: 'Viral peptide on MHC class I', gloss: 'Entirely foreign HPV E6/E7 peptide. Spares healthy, uninfected cells.', fill: ROLE.hot.text });
      nameIn(p, ct.grp, { ...slim(34), kind: 's3-mhc-ct', name: 'Cancer-testis peptide on MHC class I', gloss: 'Reactivated human protein (such as MAGE-A4). Often patchy; T-cell receptor therapies need a matching HLA type.', fill: tone('cancer').text });
      const y = ly + R + (compact ? 20 : 22), dy = compact ? 15 : 17, lh = compact ? 14.5 : 16;
      text(p, vx, y, 'Viral (HPV)', 'fk-name', { anchor: 'middle', fill: ROLE.hot.text });
      lines(p, vx, y + dy, layout === 'desktop' ? ['foreign peptide', 'spares uninfected cells'] : ['foreign · spares', 'uninfected cells'], 'fk-gloss', { anchor: 'middle', fill: INK.type2, lh });
      const name = text(p, cx, y, [['Cancer'], ['-'], ['testis']], 'fk-name', { anchor: 'middle', fill: tone('cancer').text });
      for (const part of [...name.children].slice(1)) part.setAttribute('dx', 0.9);   // at this weight the hyphen runs into the t's bar
      lines(p, cx, y + dy, ['reactivated protein', 'often patchy'], 'fk-gloss', { anchor: 'middle', fill: INK.type2, lh });
      if (!compact) note(p, 'T-cell receptor therapies need a matching HLA type.');
    }

    // 6, 7) hpv and ct (Free explore: HPV E6/E7, or NY-ESO-1, MAGE-A4 alone): the one cancer that carries it, and what one of its pins holds
    for (const [key, role, title, card, first, rest] of [
      ['hpv', 'hot', 'HPV E6/E7 · virus-driven cancers only', { name: 'Viral peptide on MHC class I', gloss: 'Foreign HPV E6/E7 peptide, absent from uninfected cells.', fill: ROLE.hot.text }, 'Foreign viral peptide. ', 'Spares uninfected cells; T-cell receptor therapies need a matching HLA type.'],
      ['ct', 'plum', 'Cancer-testis · only some cancers', { name: 'Cancer-testis peptide on MHC class I', gloss: 'Reactivated human protein, silent in most adult tissues and often patchy.', fill: tone('cancer').text }, 'Reactivated human protein. ', 'Often patchy in tumors; T-cell receptor therapies need a matching HLA type.'],
    ]) {
      const p = make(key), Q = S.one, [lx, ly, R] = Q.lens;
      head(p, title, true);
      const lensG = g(p), carrier = drawFiveCancers(p, { ...S.five, role, turn: Q.turn }), pin = carrier.pinList[Q.pin];
      const m = mhcLens(lensG, { cx: lx, cy: ly, R, kind: key, from: { x: pin.head[0], y: pin.head[1], r: Q.ring } });
      nameIn(p, m.grp, { kind: `${key}-mhc`, ...card });
      text(p, Q.label[0], Q.label[1], 'MHC class I', 'fk-gloss', { anchor: Q.label[2], fill: INK.type2 });
      textBlock(p, { x: Q.text[0], y: Q.text[1], w: Q.text[2], lh: compact ? 16 : 18, className: 'fk-gloss', fill: INK.type, text: [{ text: first, bold: true }, rest] });
    }

    // 8) her2 (Step 4, Guess HER2, Free HER2): 16 HER2 on the cancer cell, 2 on the healthy one
    {
      const p = make('her2');
      head(p, compact ? 'HER2 · on cancer and healthy cells' : 'HER2 · surface receptor', true);
      const on = (angs, aim) => (wrap, cell) => her2Pins(g(wrap, { class: 'ak-her2-pins' }), angs.map((a) => cell.edge(a, 0.4)), cell.r * 0.14, cell.r * 0.092)[aim];
      const reach = (cell) => [...Array.from({ length: 24 }, (_, i) => cell.edge(i * 15, 0)), ...S.pair.her2[1].flatMap((a) => [-7, 0, 7].map((d) => cell.edge(a + d, cell.r * 0.3)))];
      drawPair(p, {
        seeds: [5, 8],
        a: { cls: 'ak-her2-cancer', say: ['Cancer cell', 'excess HER2'], fill: tone('cancer').text, on: on(HER2_AT, S.pair.her2[0]), card: { kind: 'her2-cancer', name: 'Cancer cell with excess HER2', gloss: 'Surface receptor amplified over 20-fold in some breast cancers. Bound by antibodies without HLA.', fill: tone('cancer').text } },
        b: { cls: 'ak-her2-healthy', say: ['Healthy cell', 'low HER2 (lung, heart)'], fill: tone('healthy').text, on: on(S.pair.her2[1], 0), ring: reach, card: { chars: compact ? 49 : 52, seat: 'foot', kind: 'her2-healthy', name: 'Healthy cell with low HER2', gloss: 'Identical HER2 receptor at low levels on lung, gut and heart cells. Attack risks healthy\u00A0tissue.', fill: tone('healthy').text } },
      });
      note(p, HER2_NOTE);
    }
    return specs;
  }

  // ---------------------------------------------------------------- main stage draw()
  function draw(root, L) {
    curLayout = L.name;
    keepOutEls = [];
    const compact = L.name === 'compact';
    const tablet = L.name === 'tablet';
    const wide = L.name === 'desktop';
    const { M, map, ...plan } = PLAN[L.name];

    const ck = chartRoot(root, { plate: true, className: wide ? 'ak-wide' : '' });
    keepOutEls.push(caps(ck, L.w - M, plan.tag, 'Illustrative', { anchor: 'end', fill: INK.type3 }));

    // Finding headline + reserved optional unit line (for guess feedback)
    const head = headline(ck, { x: M, ...plan.head, text: STEP_META[0].finding, unit: ' ' });
    head.unit.set('');
    keepOutEls.push(head.el);

    const sx = scale({ domain: [0, 1], range: [map.x0, map.x1] });
    const sy = scale({ domain: [0, 1], range: [map.y1, map.y0] });

    // Axes group: FIRST <rect> covers exact plot bounds (states file selector: .ak-axes rect)
    const axesG = g(ck, { class: 'ak-axes' });
    const plotHit = el('rect', {
      x: map.x0, y: map.y0, width: map.x1 - map.x0, height: map.y1 - map.y0,
      fill: 'transparent', class: 'fk-ground', 'data-fk-ground': '',
    }, axesG);

    // Tap-to-drop in guess mode when a target is armed
    plotHit.addEventListener('click', (e) => {
      if (!dragMode || armedGuess < 0) return;
      const pt = clientToSvg(e.clientX, e.clientY);
      const gx = clamp01((pt.x - map.x0) / (map.x1 - map.x0));
      const gy = clamp01((map.y1 - pt.y) / (map.y1 - map.y0));
      commitGuess(armedGuess, gx, gy);
    });

    // The ideal quadrant [0.50..1.00, 0.50..1.00]: a wash of gold that deepens toward its far corner, where a target
    // would be cancer-only and shared by everyone
    const ix0 = sx(0.5), iy1 = sy(0.5), washId = F.uid(ck, 'ak');
    const wash = el('radialGradient', { id: washId, gradientUnits: 'userSpaceOnUse', cx: 0, cy: 0, r: 1, gradientTransform: `translate(${map.x1} ${map.y0}) scale(${fx((map.x1 - ix0) * 1.25)} ${fx((iy1 - map.y0) * 1.25)})` }, axesG);
    for (const [at, f] of [[0, 0.68], [0.5, 0.83], [1, 0.94]]) el('stop', { offset: at, 'stop-color': mix(PALETTE.danger, INK.plate, f) }, wash);
    el('rect', {
      x: ix0, y: map.y0, width: map.x1 - ix0, height: iy1 - map.y0,
      fill: `url(#${washId})`, class: 'fk-ground', 'data-fk-ground': '',
    }, axesG);

    // Hairline dashed midlines forming quadrant boundaries
    el('line', { x1: ix0, x2: ix0, y1: map.y0 + 1, y2: map.y1 - 1, stroke: C.grid, 'stroke-width': 1, 'stroke-dasharray': '3 5' }, axesG);
    el('line', { x1: map.x0 + 1, x2: map.x1 - 1, y1: iy1, y2: iy1, stroke: C.grid, 'stroke-width': 1, 'stroke-dasharray': '3 5' }, axesG);

    // Crisp axes with arrowheads
    const axStyle = `stroke:${C.axis};stroke-width:1.4;fill:none;stroke-linecap:round;stroke-linejoin:round`;
    el('path', { d: `M${map.x0} ${map.y1}H${map.x1 + 8}M${map.x1 + 3} ${map.y1 - 4.5}L${map.x1 + 8} ${map.y1}L${map.x1 + 3} ${map.y1 + 4.5}`, style: axStyle }, axesG);
    el('path', { d: `M${map.x0} ${map.y1}V${map.y0 - 8}M${map.x0 - 4.5} ${map.y0 - 3}L${map.x0} ${map.y0 - 8}L${map.x0 + 4.5} ${map.y0 - 3}`, style: axStyle }, axesG);

    // Ideal Targets badge inside top-right corner
    const idealLabel = text(axesG, map.x1 - (compact ? 8 : 10), map.y0 + (compact ? 18 : 20), 'IDEAL TARGETS', 'fk-caps', {
      anchor: 'end', fill: ROLE.gold.text,
    });
    let iw = 96;
    try { iw = idealLabel.getComputedTextLength() || iw; } catch { /* fallback */ }
    // The star's drawn extent (body and contour) is wider than its r: place it by its measured box,
    // a clear gap left of the heading's first letter
    const starG = g(axesG, { class: 'ak-ideal-star' });
    idealStar(starG, { x: 0, y: map.y0 + (compact ? 13.5 : 15.5), r: compact ? 5.6 : 6.2 });
    let sb = { x: -9, width: 18 };
    try { sb = starG.getBBox(); } catch { /* fallback */ }
    const starRight = map.x1 - (compact ? 8 : 10) - iw - 7;
    starG.setAttribute('transform', `translate(${fx(starRight - (sb.x + sb.width))} 0)`);
    keepOutEls.push(idealLabel);

    // Axis titles & ends (never rotated)
    const yTitle = caps(axesG, map.x0, map.y0 - (compact ? 16 : 18), 'How many patients share it?', { fill: INK.type2 });
    if (compact) {
      const ym1 = text(axesG, map.x0 + 8, map.y0 + 16, 'Many patients', 'fk-gloss', { fill: INK.type2 });
      const ym2 = text(axesG, map.x0 + 8, map.y1 - 8, 'One patient', 'fk-gloss', { fill: INK.type2 });
      keepOutEls.push(ym1, ym2);
    } else {
      const ym1 = lines(axesG, map.x0 - 12, map.y0 + 14, ['Many', 'patients'], 'fk-gloss', { anchor: 'end', fill: INK.type2, lh: wide ? 16 : 15 });
      const ym2 = lines(axesG, map.x0 - 12, map.y1 - 16, ['One', 'patient'], 'fk-gloss', { anchor: 'end', fill: INK.type2, lh: wide ? 16 : 15 });
      keepOutEls.push(ym1, ym2);
    }
    // each end of the lower axis shows the cells it speaks of: both, or the cancer cell alone
    const endY = map.y1 + (wide ? 22 : 19), titleY = map.y1 + plan.title, cr = compact ? 6 : 10, cy = endY - 4, step = cr * 2 + (compact ? 1.5 : 3);
    const eL = compact ? M - 1 : map.x0, eR = compact ? L.w - M + 1 : map.x1, off = compact ? 3 : 5;
    const ends = [0, 1].map(() => g(axesG, { class: 'fk-label' }));   // (a card that covers the words takes the cells with them)
    cancerCell(ends[0], { x: eL + cr + 1, y: cy, r: cr, seed: 3, emph: 'context' });
    healthyCell(ends[0], { x: eL + cr + 1 + step, y: cy, r: cr * 0.94, seed: 8, emph: 'subject' });
    cancerCell(ends[1], { x: eR - cr - 1, y: cy, r: cr, seed: 5, emph: 'context' });
    text(ends[0], eL + 2 * step + off, endY, 'Also on healthy cells', 'fk-gloss', { fill: INK.type2 });
    text(ends[1], eR - step - off, endY, 'Only on cancer cells', 'fk-gloss', { anchor: 'end', fill: INK.type2 });
    caps(axesG, (map.x0 + map.x1) / 2, titleY, 'Where else is it found?', { anchor: 'middle', fill: INK.type2 });
    keepOutEls.push(yTitle);

    // Empty-map "?" prompt in the Ideal quadrant (Step 1 / Reset)
    const emptyG = g(ck, { class: 'ak-empty' });
    const qx = sx(0.76), qy = sy(0.74);
    el('circle', {
      cx: fx(qx), cy: fx(qy), r: map.rBig, class: 'fk-ground',
      fill: INK.paper, stroke: ROLE.gold.text, 'stroke-width': 2.4, 'stroke-dasharray': '6 4.5',
    }, emptyG);
    const ask = text(emptyG, qx, qy + (compact ? 9 : 12), '?', 'fk-head', { anchor: 'middle', fill: ROLE.gold.text });
    ask.style.fontSize = compact ? '26px' : '34px';
    const qLab = text(emptyG, qx, qy + map.rBig + (compact ? 17 : 20), 'Any large marker here?', 'fk-gloss', {
      anchor: 'middle', fill: ROLE.gold.text,
    });
    keepOutEls.push(qLab);

    // On the wide plate, the line from each marker's ring to the panel that shows it (shown while it is chosen)
    const linkG = g(ck, { class: 'ak-links' }), links = {};
    if (wide) for (const t of TARGETS) {
      if (t.id === 'her2') continue;   // (it would cross the ideal zone, where HER2 does not belong)
      const r = (t.big ? map.rBig : map.rSmall) + 6, y = fx(sy(t.y)), link = links[t.id] = g(linkG), end = SPEC.desktop.box.x;
      el('path', { d: `M${fx(sx(t.x) + r)} ${y}H${end}`, fill: 'none', stroke: ROLE.ink.lit, 'stroke-width': 1.6 }, link);
      el('circle', { cx: end, cy: y, r: 2.6, fill: ROLE.ink.lit }, link);
    }

    // Guess trace layer (drawn dynamically for far guesses)
    const guessLayer = g(ck, { class: 'ak-guess-layer' });

    // Markers layer: 5 target markers, each with its direct name + kind label cleanly inside its quadrant
    const markersLayer = g(ck, { class: 'ak-markers' });
    const markers = {};
    for (const t of TARGETS) {
      const r = t.big ? map.rBig : map.rSmall;
      const mx = sx(t.x), my = sy(t.y);
      const outer = g(markersLayer, {
        class: `ak-marker ak-marker--${t.id}`,
        'data-chip': t.id,
        role: 'button',
        tabindex: '-1',
        'aria-label': `${t.name}, ${t.kind}`,
        transform: `translate(${fx(mx)} ${fx(my)})`,
      });
      const tap = el('circle', { cx: 0, cy: 0, r: Math.max(r, 20.5), fill: 'transparent' }, outer);   // a finger's width to tap
      const slide = g(outer, { class: 'ak-marker-slide' });
      const discHit = g(slide, { class: 'ak-marker-disc' });
      const discs = buildMarker(discHit, { r, kind: t.id, sel: wide ? 5 : 3 });

      // Direct label (name + kind in every layout, 100% inside quadrant and clear of halo)
      const labG = g(slide, { class: 'ak-marker-lab' });
      const haloRx = Math.max(r + (compact ? 5 : 8), (sx(t.rx[1]) - sx(t.rx[0])) / 2);
      const lhKind = wide ? 18 : compact ? 14 : 16;
      // Compact: a label stands clear of the selected marker's ring by 6 units or more
      const clearX = Math.max(r + 6, (sx(t.rx[1]) - sx(t.rx[0])) / 2) + 6;
      let nameEl, kindEl;

      if (t.id === 'her2') {
        const ly = r + 23;
        const dx = compact ? -3 : 0;
        nameEl = text(labG, dx, ly, t.name, 'fk-name', { anchor: 'middle', fill: INK.type });
        // Compact: the kind wraps so it stays clear of the gold quadrant's left edge
        kindEl = compact
          ? lines(labG, dx, ly + lhKind, ['Tumor-associated', 'antigen'], 'fk-gloss', { anchor: 'middle', fill: INK.type2, lh: lhKind })
          : text(labG, dx, ly + lhKind, t.kind, 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
      } else if (t.id === 'ct') {
        // Centered below disc, 100% inside the gold [0.50..1.00, 0.50..1.00] quadrant on all 3 widths;
        // compact sets the all-caps name a step smaller, centered on the quadrant, so it clears both edges
        const ly = r + (compact ? 17 : tablet ? 18 : 21);
        const dx = compact ? (sx(0.5) + map.x1) / 2 - mx : 0;
        nameEl = text(labG, dx, ly, t.name, 'fk-name', { anchor: 'middle', fill: INK.type });
        if (compact) nameEl.style.fontSize = '14px';
        kindEl = text(labG, dx, ly + (compact ? 13 : tablet ? 14 : 16), t.kind, 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
      } else if (t.id === 'neo' && compact) {
        const lx = -clearX;
        nameEl = lines(labG, lx, -10, ['Personal', 'neoantigen'], 'fk-name', { anchor: 'end', fill: INK.type, lh: 14 });
        kindEl = text(labG, lx, 18, t.kind, 'fk-gloss', { anchor: 'end', fill: INK.type2 });
      } else {
        const lx = compact ? -clearX : -(haloRx + 10), ly = t.id === 'hpv' ? -7 : -3;   // (HPV's stands higher, off the ring of the marker below it)
        nameEl = text(labG, lx, ly, t.name, 'fk-name', { anchor: 'end', fill: INK.type });
        // Compact: HPV's all-caps name is set a step smaller (as the cancer-testis name) to fit between
        // the quadrant's edge and its halo; KRAS's kind wraps so it stays right of the quadrant line
        if (compact && t.id === 'hpv') nameEl.style.fontSize = '14px';
        kindEl = compact && t.id === 'kras'
          ? lines(labG, lx, ly + lhKind, ['Shared', 'neoantigen'], 'fk-gloss', { anchor: 'end', fill: INK.type2, lh: lhKind })
          : text(labG, lx, ly + lhKind, t.kind, 'fk-gloss', { anchor: 'end', fill: INK.type2 });
      }
      keepOutEls.push(labG, tap);

      // Hover/Tab concise naming on the disc; clicking/Enter selects and opens full infoCard
      names.add(discHit, {
        kind: `mk-${t.id}`,
        name: t.name,
        gloss: t.gloss,
        fill: ROLE.ink.text,
      });

      const activate = (e) => {
        e.stopPropagation();
        names.hide();
        selectTarget(t.id, { user: true });
      };
      outer.addEventListener('click', activate);
      outer.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activate(e);
        }
      });

      markers[t.id] = { outer, slide, discHit, labG, nameEl, kindEl, ...discs, mx, my, r };
    }

    // Drag ghost & keyboard guess reticle layer
    const dragLayer = g(ck, { class: 'ak-drag-layer' });
    const reticleG = g(dragLayer, {
      class: 'ak-reticle',
      role: 'application',
      tabindex: '-1',
      'aria-label': 'Place target on the map. Use arrow keys to move, Enter to drop, Escape to cancel.',
    });
    el('circle', { cx: 0, cy: 0, r: map.rSmall + 6, fill: 'none', stroke: ROLE.ink.lit, 'stroke-width': 2, 'stroke-dasharray': '4 3' }, reticleG);
    el('line', { x1: -10, x2: 10, y1: 0, y2: 0, stroke: ROLE.ink.lit, 'stroke-width': 1.5 }, reticleG);
    el('line', { x1: 0, x2: 0, y1: -10, y2: 10, stroke: ROLE.ink.lit, 'stroke-width': 1.5 }, reticleG);
    F.setAutoAlpha(reticleG, 0);
    reticleG.addEventListener('keydown', (e) => {
      if (armedGuess < 0) return;
      const step = e.shiftKey ? 0.05 : 0.1;
      if (e.key === 'ArrowLeft') { reticlePos.x = clamp01(reticlePos.x - step); }
      else if (e.key === 'ArrowRight') { reticlePos.x = clamp01(reticlePos.x + step); }
      else if (e.key === 'ArrowUp') { reticlePos.y = clamp01(reticlePos.y + step); }
      else if (e.key === 'ArrowDown') { reticlePos.y = clamp01(reticlePos.y - step); }
      else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        commitGuess(armedGuess, reticlePos.x, reticlePos.y);
        return;
      } else if (e.key === 'Escape') {
        e.preventDefault();
        disarmGuess();
        return;
      } else {
        return;
      }
      e.preventDefault();
      updateReticle();
      const specW = reticlePos.x < 0.35 ? 'healthy-cell side' : reticlePos.x > 0.65 ? 'cancer-only side' : 'middle specificity';
      const shareW = reticlePos.y < 0.35 ? 'one patient' : reticlePos.y > 0.65 ? 'many patients' : 'middle sharing';
      ctx.announce(`${TARGETS[armedGuess].name} aimed at ${specW}, ${shareW}. Press Enter to drop.`);
    });

    const ghostG = g(dragLayer, { class: 'ak-drag-ghost', 'pointer-events': 'none' });
    F.setAutoAlpha(ghostG, 0);

    // the size key, the panel in its frame, and the footnote
    drawSizeKey(ck, { ...plan.key, rBig: map.rBig, rSmall: map.rSmall });
    const box = SPEC[L.name].box, rim = { x: box.x, y: box.y, width: box.w, height: box.h };
    el('rect', { ...rim, fill: INK.paper, class: 'fk-ground', 'data-fk-ground': '' }, ck);
    const specs = buildSpecimens(g(ck, { class: 'ak-spec-layer' }), L.name);
    el('rect', { ...rim, fill: 'none', stroke: INK.pen, 'stroke-width': 1.1, 'pointer-events': 'none' }, ck);
    ck.append(linkG);
    sourceLine(ck, { x: M, y: plan.foot, w: L.w - 2 * M, text: FOOT });
    ui = { root, ck, head, map, sx, sy, links, emptyG, guessLayer, markers, specs, reticleG, ghostG, markersLayer };
  }

  // ---------------------------------------------------------------- deterministic non-tween styling
  function styleMarkerText(id, isSub, isSel) {
    const m = ui.markers?.[id];
    if (!m) return;
    const nameFill = isSel ? ROLE.ink.text : isSub ? INK.type : INK.type2;
    const kindFill = isSub ? INK.type2 : INK.type3;
    const weight = isSub ? '600' : '500';
    m.nameEl.style.fill = nameFill;
    m.nameEl.style.fontWeight = weight;
    m.kindEl.style.fill = kindFill;
    m.art.style.opacity = isSub ? '' : '0.7';
    m.rim.style.opacity = isSub ? '' : '0.45';
    m.outer.setAttribute('aria-pressed', isSel ? 'true' : 'false');
  }

  function syncHeadlineAndGuessTrace() {
    if (!ui.head) return;
    const { finding, unit } = activeHeadline();
    ui.head.set(finding);
    ui.head.unit.set(unit);
    ui.head.el.setAttribute('transform', `translate(0 ${unit ? 0 : PLAN[curLayout].head.drop || 0})`);

    ui.guessLayer.replaceChildren();
    if (guessInfo && guessInfo.far && guessInfo.id === selectedId) {
      const t = BY[guessInfo.id];
      const r = t.big ? ui.map.rBig : ui.map.rSmall;
      drawGuessTrace(ui.guessLayer, {
        from: [ui.sx(guessInfo.gx), ui.sy(guessInfo.gy)],
        to: [ui.sx(t.x), ui.sy(t.y)],
        r,
        gx: guessInfo.gx,
        bounds: ui.map,
        labelSide: t.id === 'her2' || t.id === 'ct' ? 'below' : 'left',
      });
    }
  }

  function syncMarkerTabOrder(shownSet) {
    for (const t of TARGETS) {
      const m = ui.markers?.[t.id];
      if (!m) continue;
      m.outer.setAttribute('tabindex', shownSet.has(t.id) ? '0' : '-1');
    }
  }

  function bringSubjectsToFront(subjectsSet) {
    if (!ui.markersLayer) return;
    for (const t of TARGETS) if (!subjectsSet.has(t.id)) ui.markersLayer.append(ui.markers[t.id].outer);
    for (const t of TARGETS) if (subjectsSet.has(t.id)) ui.markersLayer.append(ui.markers[t.id].outer);
  }

  // ---------------------------------------------------------------- free-mode visual application
  function applyVisuals({ instant = false, glide = null, staggerIds = null } = {}) {
    if (!ui.markers) return;
    freeTl?.kill();
    freeTl = null;

    const shown = activeShownSet();
    const subjects = activeSubjectsSet();
    const specKey = activeSpecimenKey();
    const snap = instant || ctx.reducedMotion || !ctx.visible;

    syncHeadlineAndGuessTrace();
    syncCard();
    paintPills();
    syncMarkerTabOrder(shown);
    bringSubjectsToFront(subjects);

    if (snap) {
      F.setAutoAlpha(ui.emptyG, shown.size === 0 ? 1 : 0);
      for (const t of TARGETS) {
        const on = shown.has(t.id);
        const sub = subjects.has(t.id);
        const sel = selectedId === t.id;
        const m = ui.markers[t.id];
        F.setAutoAlpha(m.outer, on ? 1 : 0);
        gsap.set(m.slide, { x: 0, y: 0, scale: 1 });
        F.setAutoAlpha(m.selRing, sel ? 1 : 0);
        if (ui.links[t.id]) F.setAutoAlpha(ui.links[t.id], sel && !guessInfo?.far ? 1 : 0);
        styleMarkerText(t.id, sub, sel);
      }
      for (const [key, grp] of Object.entries(ui.specs)) {
        F.setAutoAlpha(grp, key === specKey ? 1 : 0);
      }
      names.sync();
      return;
    }

    const tl = gsap.timeline({ onComplete: () => names.sync() });
    freeTl = tl;
    F.fade(tl, ui.emptyG, shown.size === 0 ? 1 : 0, 0, F.DUR.quick);
    for (const t of TARGETS) {
      const on = shown.has(t.id);
      const sub = subjects.has(t.id);
      const sel = selectedId === t.id;
      const m = ui.markers[t.id];
      const delay = staggerIds ? Math.max(0, staggerIds.indexOf(t.id)) * 0.08 : 0;

      if (glide && glide.id === t.id) {
        const dx = glide.fromX - m.mx;
        const dy = glide.fromY - m.my;
        tl.set(m.outer, { autoAlpha: 1 }, 0);
        tl.fromTo(m.slide, { x: dx, y: dy, scale: 1 }, { x: 0, y: 0, scale: 1, duration: 0.65, ease: F.EASE.move }, glide.delay || 0);
      } else {
        F.fade(tl, m.outer, on ? 1 : 0, delay, F.DUR.fade);
        tl.to(m.slide, { x: 0, y: 0, scale: 1, duration: F.DUR.fade, ease: F.EASE.move }, delay);
      }
      F.fade(tl, m.selRing, sel ? 1 : 0, delay, F.DUR.quick);
      if (ui.links[t.id]) F.fade(tl, ui.links[t.id], sel && !guessInfo?.far ? 1 : 0, delay, F.DUR.fade);
      styleMarkerText(t.id, sub, sel);
    }
    for (const [key, grp] of Object.entries(ui.specs)) {
      F.fade(tl, grp, key === specKey ? 1 : 0, key === specKey ? 0.12 : 0, F.DUR.fade);
    }
  }

  // ---------------------------------------------------------------- reader actions
  function placeTarget(id, { user = false } = {}) {
    if (stepper?.playing) stepper.pause();
    mode = 'free';
    manualOn.add(id);
    selectedId = id;
    guessInfo = null;
    disarmGuess();
    applyVisuals({ instant: false });
    syncCard({ user });
    ctx.announce(`${BY[id].name} placed on the map.`);
  }

  function selectTarget(id, { user = false } = {}) {
    if (stepper?.playing) stepper.pause();
    mode = 'free';
    selectedId = id;
    if (guessInfo && guessInfo.id !== id) guessInfo = null;
    disarmGuess();
    applyVisuals({ instant: false });
    syncCard({ user });
    ctx.announce(`${BY[id].name}, ${BY[id].kind}, selected.`);
  }

  function showAll() {
    if (stepper?.playing) stepper.pause();
    mode = 'free';
    const newly = TARGETS.map((t) => t.id).filter((id) => !activeShownSet().has(id));
    for (const t of TARGETS) manualOn.add(t.id);
    selectedId = null;
    guessInfo = null;
    disarmGuess();
    applyVisuals({ instant: false, staggerIds: newly });
    ctx.announce('All five example targets placed on the map.');
  }

  function resetAll() {
    if (stepper?.playing) stepper.pause();
    freeTl?.kill();
    freeTl = null;
    manualOn.clear();
    selectedId = null;
    guessInfo = null;
    disarmGuess();
    noteEl.textContent = dragMode
      ? 'Drag an unplaced target onto the map — or select one, then tap the map (or move with arrow keys and press Enter).'
      : '';
    mode = 'step';
    if (stepIdx !== 0) {
      stepper.go(0, { instant: true });
    } else {
      reset();
      applyStepState(0);
    }
    ctx.announce('Map reset.');
  }

  // ---------------------------------------------------------------- guess mode: drag, tap & keyboard
  function clientToSvg(cx, cy) {
    const r = ui.root.getBoundingClientRect();
    const vb = ui.root.viewBox.baseVal;
    return { x: vb.x + ((cx - r.left) / r.width) * vb.width, y: vb.y + ((cy - r.top) / r.height) * vb.height };
  }

  function updateReticle() {
    if (!ui.reticleG || armedGuess < 0) return;
    const rx = ui.sx(reticlePos.x), ry = ui.sy(reticlePos.y);
    ui.reticleG.setAttribute('transform', `translate(${fx(rx)} ${fx(ry)})`);
    F.setAutoAlpha(ui.reticleG, 1);
  }

  function armGuess(idx, { focusReticle = false } = {}) {
    armedGuess = idx;
    reticlePos = { x: 0.5, y: 0.5 };
    paintPills();
    updateReticle();
    noteEl.textContent = `Tap the map where you think ${TARGETS[idx].name} belongs (or move the reticle with arrow keys and press Enter).`;
    if (focusReticle && ui.reticleG) {
      ui.reticleG.setAttribute('tabindex', '0');
      ui.reticleG.focus({ preventScroll: true });
    }
    ctx.announce(`Placing ${TARGETS[idx].name}. Tap the map or use arrow keys and Enter to drop.`);
  }

  function disarmGuess() {
    armedGuess = -1;
    if (ui.reticleG) {
      F.setAutoAlpha(ui.reticleG, 0);
      ui.reticleG.setAttribute('tabindex', '-1');
    }
    paintPills();
  }

  function commitGuess(idx, gx, gy) {
    if (stepper?.playing) stepper.pause();
    const t = TARGETS[idx];
    const off = Math.hypot(gx - t.x, gy - t.y);
    const far = off > 0.25;
    const fb = far ? farFeedback(t, gx, gy) : { finding: `Good guess: ${t.name} belongs close to where you put it`, unit: '' };
    mode = 'free';
    manualOn.add(t.id);
    selectedId = t.id;
    guessInfo = { id: t.id, gx, gy, far, finding: fb.finding, unit: fb.unit };
    disarmGuess();
    noteEl.textContent = far ? `${fb.finding}. ${fb.unit}` : `${fb.finding}.`;
    applyVisuals({
      instant: false,
      glide: { id: t.id, fromX: ui.sx(gx), fromY: ui.sy(gy), delay: far ? 0.25 : 0.05 },
    });
    syncCard({ user: true });
    ctx.announce(noteEl.textContent);
  }

  function drawDragGhost(idx, x, y) {
    if (!ui.ghostG) return;
    const t = TARGETS[idx];
    const r = t.big ? ui.map.rBig : ui.map.rSmall;
    ui.ghostG.replaceChildren();
    antigenWindow(ui.ghostG, { r, kind: t.id });
    ui.ghostG.setAttribute('transform', `translate(${fx(x)} ${fx(y)})`);
    F.setAutoAlpha(ui.ghostG, 1);
  }

  function bindChipDrag(btn, idx) {
    let start = null;
    btn.addEventListener('pointerdown', (e) => {
      if (!dragMode || activeShownSet().has(TARGETS[idx].id) || e.button > 0) return;
      start = { x: e.clientX, y: e.clientY, id: e.pointerId, touch: e.pointerType === 'touch' };
    }, { signal: ctx.signal });

    btn.addEventListener('pointermove', (e) => {
      if (!start || e.pointerId !== start.id) return;
      if (!drag && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 6) return;
      if (!drag) {
        try { btn.setPointerCapture(e.pointerId); } catch { /* ignore */ }
        ctlWrap.classList.add('is-dragging');
        disarmGuess();
      }
      const pt = clientToSvg(e.clientX, e.clientY - (start.touch ? 36 : 0));
      drag = { idx, x: pt.x, y: pt.y };
      e.preventDefault();
      drawDragGhost(idx, pt.x, pt.y);
    }, { signal: ctx.signal });

    const finish = (e) => {
      if (!start || (e && e.pointerId !== start.id)) return;
      start = null;
      ctlWrap.classList.remove('is-dragging');
      if (!drag) return;
      const d = drag;
      drag = null;
      if (ui.ghostG) { F.setAutoAlpha(ui.ghostG, 0); ui.ghostG.replaceChildren(); }
      suppressClick = true;
      setTimeout(() => { suppressClick = false; }, 0);

      const m = ui.map;
      const inside = e && e.type === 'pointerup' && d.x > m.x0 - 20 && d.x < m.x1 + 20 && d.y > m.y0 - 20 && d.y < m.y1 + 20;
      if (!inside) {
        noteEl.textContent = 'Drop it inside the map.';
        ctx.announce('Drop it inside the map.');
        return;
      }
      const gx = clamp01((d.x - m.x0) / (m.x1 - m.x0));
      const gy = clamp01((m.y1 - d.y) / (m.y1 - m.y0));
      commitGuess(d.idx, gx, gy);
    };
    btn.addEventListener('pointerup', finish, { signal: ctx.signal });
    btn.addEventListener('pointercancel', finish, { signal: ctx.signal });
  }

  // ---------------------------------------------------------------- stepper (guided 4 steps)
  // reset() places the SVG in its clean before-step-1 state so every step builds deterministically.
  function reset() {
    if (!ui.markers) return;
    F.setAutoAlpha(ui.emptyG, 1);
    for (const t of TARGETS) {
      const m = ui.markers[t.id];
      F.setAutoAlpha(m.outer, 0);
      gsap.set(m.slide, { x: 0, y: 0, scale: 0.78, transformOrigin: '0px 0px' });
      F.setAutoAlpha(m.selRing, 0);
      if (ui.links[t.id]) F.setAutoAlpha(ui.links[t.id], 0);
    }
    for (const [key, grp] of Object.entries(ui.specs)) {
      F.setAutoAlpha(grp, key === 'intro' ? 1 : 0);
    }
    ui.guessLayer.replaceChildren();
  }

  function applyStepState(i) {
    const meta = STEP_META[i];
    const shown = new Set(meta.shown);
    const subjects = new Set(meta.subjects);
    selectedId = meta.selected;
    syncHeadlineAndGuessTrace();
    syncCard({ user: false });
    paintPills();
    syncMarkerTabOrder(shown);
    bringSubjectsToFront(subjects);
    for (const t of TARGETS) {
      styleMarkerText(t.id, subjects.has(t.id), selectedId === t.id);
    }
    names.syncAfter(stepper);
  }

  // Build each step's timeline cleanly using F.fade and tl.fromTo (stepper-check safe)
  const STEPS = STEP_META.map((meta, idx) => ({
    enter(tl) {
      const shown = new Set(meta.shown);
      const prev = idx > 0 ? STEP_META[idx - 1] : null;
      const prevShown = new Set(prev ? prev.shown : []);

      // Empty "?" ring
      F.fade(tl, ui.emptyG, shown.size === 0 ? 1 : 0, 0, F.DUR.quick);

      // Specimens cross-fade
      for (const [key, grp] of Object.entries(ui.specs)) {
        F.fade(tl, grp, key === meta.specimen ? 1 : 0, key === meta.specimen ? 0.12 : 0, F.DUR.fade);
      }

      // Target markers and their lines to the panel
      let stagger = 0;
      for (const t of TARGETS) {
        const m = ui.markers[t.id];
        const on = shown.has(t.id);
        const sel = meta.selected === t.id;
        const isNew = on && !prevShown.has(t.id);
        const at = isNew ? 0.1 + stagger++ * 0.16 : 0;

        if (isNew) {
          tl.to(m.slide, { scale: 1, duration: 0.55, ease: F.EASE.move }, at);
        }
        F.fade(tl, m.outer, on ? 1 : 0, at, F.DUR.fade);
        F.fade(tl, m.selRing, sel ? 1 : 0, at + 0.08, F.DUR.quick);
        if (ui.links[t.id]) F.fade(tl, ui.links[t.id], sel ? 1 : 0, at + 0.08, F.DUR.fade);
      }
    },
  }));

  // ---------------------------------------------------------------- mount stage & stepper
  await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    draw,
    svg: {
      interactive: true,
      label: 'Interactive target map of five example tumor antigens by tumor specificity, patient sharing and cancer prevalence, paired with biological specimens.',
    },
    onLayout() {
      if (!stepper) return;
      const wasFree = mode === 'free';
      const savedManual = new Set(manualOn);
      const savedSel = selectedId;
      const savedGuess = guessInfo;
      rebuilding = true;
      stepper.rebuild();
      rebuilding = false;
      if (wasFree) {
        mode = 'free';
        manualOn.clear();
        for (const id of savedManual) manualOn.add(id);
        selectedId = savedSel;
        guessInfo = savedGuess;
        applyVisuals({ instant: true });
      } else {
        applyStepState(stepIdx);
      }
    },
  });

  stepper = ctx.ui.stepper({
    steps: STEPS,
    reset,
    onChange(i) {
      stepIdx = i;
      if (rebuilding) return;
      freeTl?.kill();
      freeTl = null;
      manualOn.clear();
      guessInfo = null;
      disarmGuess();
      if (!dragMode) noteEl.textContent = '';
      mode = 'step';
      applyStepState(i);
    },
  });

  return {
    stepper,
    destroy() {
      freeTl?.kill();
      freeTl = null;
      card.hide();
    },
  };
}
