// ch06-antigen-kinds — "The target map" (Figure 6.2)
//
// Focus chart plate (FIGURE-AUDIT §4 Charts) pairing a two-axis target map (specificity × sharing,
// with marker area encoding cancer prevalence under a 1:1 size key) with biological specimens that
// stage the "why" of each state: cancer-vs-healthy specificity, twin HLA class I grooves for
// KRAS G12D (8 self residues + 1 mutated D), distinct cancers + viral vs cancer-testis MHC class I
// peptides, and surface HER2 receptors in excess on cancer vs low levels on healthy cells.
//
// Controls live in ctx.controls (five target chips, "Let me guess first", "Show all", "Reset");
// four-field detail cards live in ctx.ui.infoCard({ placement: 'below' }). Supports drag, tap-then-tap,
// and keyboard guessing, plus hover/tap/keyboard biological naming via F.namer().
import * as F from '../focus/index.js';
import { C, scale, chartRoot, headline, textBlock, sourceLine } from './shared/chart.js';
import { STATUS } from './shared/cycle-data.js';

const ID = 'ch06-antigen-kinds';
const SEL = `[data-figure="${ID}"]`;

const {
  INK, ROLE, PALETTE, el, g, fx, mix, tone, caps, text, lines,
  circleD, rrect, polar, polyD, solid, shapeD, antigenPin, mhcPin, verdictMark,
  igDomain, helix, chain, ANCHOR, FACE_SIZE, seatShade,
} = F;

// ------------------------------------------------------------------ chapter links
const CH = { 8: '08-checkpoints.html', 9: '09-antibodies.html', 10: '10-cell-therapy.html', 11: '11-vaccines.html' };
const ch = (n) => `<a href="${CH[n]}">Chapter ${n}</a>`;

// ------------------------------------------------------------------ layouts (literal for build-content.mjs)
const LAYOUTS = {
  desktop: { w: 1152, h: 672 },
  tablet: { w: 600, h: 836 },
  compact: { w: 328, h: 896 },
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
    findingCompact: 'KRAS G12D needs a matching HLA type',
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
    findingCompact: 'Cancer-testis targets occur in only some cancers',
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
    findingCompact: 'Self proteins like HER2 are on healthy cells too',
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
    findingCompact: 'Self proteins like HER2 are on healthy cells too',
  },
];

const FOOT = 'Positions are approximate and vary by tumor and patient.';
const HER2_NOTE = 'Surface receptor: antibody drugs bind it without HLA; attack risks healthy tissue.';
const GOLD_WASH = mix(PALETTE.danger, INK.plate, 0.80);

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
${SEL} .ak-tray .ak-pill-glyph { flex: none; width: 28px; height: 28px; overflow: visible; }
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
  ${SEL} .ak-tray .ak-pill-glyph { width: 24px; height: 24px; }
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

// ------------------------------------------------------------------ local Focus parts (kit requests)
// Context-state entity hues: pale high-value fills (OKLab L ~0.88–0.92) so the deep Prussian
// subject dominates in greyscale at 300 px while every earlier marker keeps its distinct hue.
const CTX_TONE = {
  neo:  { fill: mix(ROLE.hot.lit, INK.paper, 0.84),     stroke: mix(ROLE.hot.lit, INK.type2, 0.18),  groove: INK.type2 },
  kras: { fill: mix(ROLE.hot.lit, INK.paper, 0.84),     stroke: mix(ROLE.hot.lit, INK.type2, 0.18),  groove: INK.type2 },
  hpv:  { fill: mix(PALETTE.virus, INK.paper, 0.80),    stroke: ROLE.virus.line,                     groove: INK.type2 },
  ct:   { fill: mix(PALETTE.cancer, INK.paper, 0.82),   stroke: ROLE.plum.lit,                       groove: INK.type2 },
  her2: { fill: mix(ROLE.antigen.lit, INK.paper, 0.56), stroke: ROLE.antigen.line,                   groove: INK.type2 },
};

/** Presentation icon drawn inside a marker disc (or a control chip). */
function drawTargetIcon(parent, { r, kind, sub = true }) {
  const icon = g(parent);
  const inkLine = sub ? INK.paper : CTX_TONE[kind].groove;
  const selfBead = sub ? ROLE.self.lit : ROLE.pep.lit;
  const hotBead = ROLE.hot.lit;
  const hotStroke = sub ? INK.paper : 'none';
  const ctBead = sub ? mix(PALETTE.cancer, INK.white, 0.56) : ROLE.plum.lit;

  if (kind === 'her2') {
    // Surface receptor: curved membrane arc, stalk, lavender diamond (FIGURE-AUDIT §4 rule 4)
    const yb = r * 0.45;
    const sw = Math.max(1.8, r * 0.105);
    el('path', {
      d: `M${fx(-r * 0.56)},${fx(yb)}Q0,${fx(yb - r * 0.18)} ${fx(r * 0.56)},${fx(yb)}`,
      fill: 'none', stroke: inkLine, 'stroke-width': sw, 'stroke-linecap': 'round',
    }, icon);
    el('line', {
      x1: 0, y1: yb - r * 0.08, x2: 0, y2: -r * 0.02,
      stroke: inkLine, 'stroke-width': sw, 'stroke-linecap': 'round',
    }, icon);
    const dr = r * 0.40;
    const diaFill = sub ? mix(ROLE.antigen.lit, INK.white, 0.22) : ROLE.antigen.lit;
    el('path', {
      d: shapeD('diamond', 0, -r * 0.30, dr, -90),
      fill: diaFill, stroke: sub ? INK.paper : ROLE.antigen.line,
      'stroke-width': Math.max(1.25, r * 0.06), 'stroke-linejoin': 'round',
    }, icon);
    return icon;
  }

  // MHC class I peptide targets: U-shaped MHC groove cradling peptide beads
  const gw = r * 0.60;
  const gy = r * 0.28;
  const gh = r * 0.38;
  const sw = Math.max(1.8, r * 0.115);
  el('path', {
    d: `M${fx(-gw)},${fx(gy - gh)}V${fx(gy - r * 0.04)}Q${fx(-gw)},${fx(gy + r * 0.14)} ${fx(-gw * 0.58)},${fx(gy + r * 0.14)}H${fx(gw * 0.58)}Q${fx(gw)},${fx(gy + r * 0.14)} ${fx(gw)},${fx(gy - r * 0.04)}V${fx(gy - gh)}`,
    fill: 'none', stroke: inkLine, 'stroke-width': sw, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
  }, icon);
  el('line', {
    x1: 0, y1: gy + r * 0.14, x2: 0, y2: gy + r * 0.38,
    stroke: inkLine, 'stroke-width': sw * 0.9, 'stroke-linecap': 'round',
  }, icon);

  if (kind === 'neo') {
    // 5-bead peptide chain with center mutated residue raised in vermilion
    const br = Math.max(2.1, r * 0.115);
    const py = gy - r * 0.13;
    for (const f of [-0.40, -0.20, 0, 0.20, 0.40]) {
      el('circle', { cx: f * r, cy: py, r: br, fill: selfBead }, icon);
    }
    const my = py - r * 0.32;
    el('line', {
      x1: 0, y1: py - br * 0.5, x2: 0, y2: my + br,
      stroke: sub ? INK.paper : hotBead, 'stroke-width': Math.max(1.4, r * 0.08), 'stroke-linecap': 'round',
    }, icon);
    el('circle', { cx: 0, cy: my, r: br * 1.48, fill: hotBead, stroke: hotStroke, 'stroke-width': sub ? 1.4 : 0 }, icon);
  } else if (kind === 'kras') {
    // Shared hotspot peptide: 3 self beads with a raised vermilion circle mutated residue
    const br = Math.max(2.0, r * 0.145);
    const py = gy - r * 0.13;
    for (const f of [-0.31, 0, 0.31]) el('circle', { cx: f * r, cy: py, r: br, fill: selfBead }, icon);
    const my = py - r * 0.38;
    const cr = br * 1.32;
    el('line', {
      x1: 0, y1: py - br * 0.4, x2: 0, y2: my + cr * 0.6,
      stroke: sub ? INK.paper : hotBead, 'stroke-width': Math.max(1.3, r * 0.08), 'stroke-linecap': 'round',
    }, icon);
    el('circle', {
      cx: 0, cy: my, r: cr,
      fill: hotBead, stroke: hotStroke, 'stroke-width': sub ? 1.25 : 0,
    }, icon);
  } else if (kind === 'hpv') {
    // Viral MHC-I peptide: all 3 beads foreign vermilion
    const br = Math.max(2.3, r * 0.175);
    const py = gy - r * 0.17;
    for (const f of [-0.33, 0, 0.33]) {
      el('circle', { cx: f * r, cy: py, r: br, fill: hotBead, stroke: hotStroke, 'stroke-width': sub ? 1.1 : 0 }, icon);
    }
  } else if (kind === 'ct') {
    // Cancer-testis MHC-I peptide: 3 reactivated human-protein beads in plum
    const br = Math.max(2.3, r * 0.175);
    const py = gy - r * 0.17;
    for (const f of [-0.33, 0, 0.33]) {
      el('circle', { cx: f * r, cy: py, r: br, fill: ctBead, stroke: sub ? INK.paper : 'none', 'stroke-width': sub ? 1.0 : 0 }, icon);
    }
  }
  return icon;
}

/** Dual-layer marker disc (subject Prussian + pale hue-tinted context) centered at (0, 0). */
function buildTargetDiscs(parent, { r, kind }) {
  const ctxG = g(parent, { class: 'ak-disc-ctx' });
  const ct = CTX_TONE[kind];
  el('circle', { cx: 0, cy: 0, r, fill: ct.fill, stroke: ct.stroke, 'stroke-width': 1.8 }, ctxG);
  drawTargetIcon(ctxG, { r, kind, sub: false });

  const subG = g(parent, { class: 'ak-disc-sub' });
  solid(subG, circleD(0, 0, r), 'ink', { size: 2 * r });
  drawTargetIcon(subG, { r, kind, sub: true });

  const selRing = el('circle', {
    cx: 0, cy: 0, r: r + 5, fill: 'none', stroke: ROLE.ink.lit, 'stroke-width': 1.8, class: 'ak-sel-ring',
  }, parent);

  const focusRing = el('circle', {
    cx: 0, cy: 0, r: r + 8.5, fill: 'none', stroke: INK.type, 'stroke-width': 2, opacity: 0, class: 'ak-focus-ring',
  }, parent);

  return { ctxG, subG, selRing, focusRing };
}

/** Five-point gold star for the Ideal targets corner. */
function idealStar(parent, { x, y, r = 6.5 }) {
  return solid(parent, shapeD('star', x, y, r, -90), 'gold', { size: 2 * r, line: true, lw: 0.9 }).grp;
}

/** Adds surface HER2 diamond pins around a drawn kit cell. */
function addHer2Pins(parent, cell, degs, { len = 9, r = 4.6 } = {}) {
  const grp = g(parent, { class: 'ak-her2-pins' });
  for (const deg of degs) {
    const [px, py, a] = cell.edge(deg, 0.4);
    antigenPin(grp, { x: px, y: py, ang: a, len, r, shape: 'diamond' });
  }
  return grp;
}

/** Adds 6 equalized MHC class I pins to a cancer cell (2 in `targetRole`, 4 self `pep`). */
function addTargetMhcPins(parent, cell, { targetRole = 'hot', count = 6 } = {}) {
  const grp = g(parent, { class: 'ak-mhc-pins' });
  const len = Math.max(3.5, cell.r * 0.18);
  const pr = Math.max(2, cell.r * 0.1);
  for (let i = 0; i < count; i++) {
    const [px, py, a] = cell.edge((i * 360) / count - 80, 0.4);
    mhcPin(grp, { x: px, y: py, ang: a, len, r: pr, role: targetRole && i % 3 === 0 ? targetRole : 'pep' });
  }
  return grp;
}

/**
 * Nine-residue KRAS G12D peptide (GADGVGKSA) seen from above: 8 normal self residues in ROLE.pep
 * (including square P2 and round P9 anchors) and ONLY the single mutated aspartic acid (D) at P3
 * in vermilion ROLE.hot (EARLY-ACCURACY MUST-FIX 1; kit request: peptideTop({ mutant: 3 })).
 */
function krasPeptideTop(parent, { u, anchors = ['square', 'circle'], face = 'TST', groove = 'self', mutant = 3 }) {
  const grp = g(parent, { class: 'ak-kras-pep' });
  const bx = (i) => (i - 5) * u;
  el('line', {
    x1: bx(1), y1: 0, x2: bx(9), y2: 0,
    stroke: ROLE.pep.sh, 'stroke-width': Math.max(2.4, 0.16 * u), 'stroke-linecap': 'round',
  }, grp);
  let dSelf = '';
  for (let i = 1; i <= 9; i++) {
    if (i === 2 || i === 9 || i === mutant) continue;
    const k = i >= 4 && i <= 6 ? FACE_SIZE[face[i - 4]] : 0.78;
    dSelf += circleD(bx(i), 0, 0.27 * u * k);
  }
  solid(grp, dSelf, 'pep', { size: 0.6 * u, e: Math.max(1, 0.07 * u) });
  // Single mutated residue (P3 = D) in vermilion
  const mr = 0.34 * u;
  solid(grp, circleD(bx(mutant), 0, mr), 'hot', { size: 2 * mr, e: Math.max(1.2, 0.08 * u), line: true, lw: 1.25 });
  // Anchors at P2 and P9 in self-tone, with pocket seat shades
  const shades = [2, 9].map((i, k) => {
    const r = ANCHOR[anchors[k]] * u;
    solid(grp, shapeD(anchors[k], bx(i), 0, r), 'pep', { size: 1.6 * r, line: true, lw: 1.2 });
    return seatShade(grp, { shape: anchors[k], x: bx(i), y: 0, r, role: groove });
  });
  return { grp, shades, mutantAt: [bx(mutant), 0] };
}

/**
 * MHC class I molecule carrying a reactivated cancer-testis (human) peptide in plum (ROLE.plum),
 * matching F.mhc1's exact architecture (EARLY-ACCURACY SHOULD-FIX 3; kit request: mhc1({ peptideRole })).
 */
function mhc1Plum(parent, { x, y, s = 9, dir = -1, th = F.SYN.th, tm = true } = {}) {
  const grp = g(parent, { class: 'ak-mhc1-ct' });
  const X = (n) => x + n * s;
  const Y = (u) => y + dir * u * s;
  const lw = Math.max(1, Math.min(1.6, 0.1 * s));
  const cw = 0.28 * s;
  const R = ROLE.self;
  chain(grp, X(-1.35), Y(tm ? -th - 0.2 : 0), X(-1.35), Y(0.5), R.line, cw);
  chain(grp, X(-1.35), Y(4.6), X(-1.35), Y(4.95), R.line, cw);
  igDomain(grp, { cx: X(-1.35), cy: (Y(0.5) + Y(4.6)) / 2, w: 2.5 * s, h: Math.abs(Y(4.6) - Y(0.5)), role: 'self', line: true, lw });
  igDomain(grp, { cx: X(1.35), cy: (Y(0.8) + Y(4.3)) / 2, w: 2.5 * s, h: Math.abs(Y(4.3) - Y(0.8)), role: 'self', line: true, lw });
  solid(grp, rrect(X(0), Y(5.6), 7.4 * s, 1.4 * s, 0.6 * s), 'self', { size: 1.4 * s, line: true, lw });
  helix(grp, X(-3.4), X(3.4), Y(7.15), 1.15 * s, { role: 'self', lw: lw * 0.9 });
  // 9 plum reactivated-human peptide beads
  const x0 = X(-2.9), x1 = X(2.9), py = Y(7.35), r = 0.45 * s;
  el('line', { x1: x0, y1: py, x2: x1, y2: py, stroke: ROLE.plum.sh, 'stroke-width': r * 0.7 }, grp);
  let d = '';
  for (let i = 0; i < 9; i++) d += circleD(x0 + (i * (x1 - x0)) / 8, py, r);
  solid(grp, d, 'plum', { size: 2 * r, e: Math.max(1, r * 0.35) });
  helix(grp, X(-3.4), X(3.4), Y(6.45), 1.15 * s, { role: 'self', lw: lw * 0.9 });
  return { grp, at: { foot: [X(-1.35), Y(0)], groove: [X(0), py], top: [X(0), py + dir * r] } };
}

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

/** Small inline Focus SVG icon for chip pills in ctx.controls. */
function buildChipIconSVG(kind) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('class', 'ak-pill-glyph');
  s.setAttribute('viewBox', '-15 -15 30 30');
  s.setAttribute('aria-hidden', 'true');
  s.setAttribute('focusable', 'false');
  const ct = CTX_TONE[kind];
  el('circle', { cx: 0, cy: 0, r: 13.5, fill: ct.fill, stroke: ct.stroke, 'stroke-width': 1.5 }, s);
  drawTargetIcon(s, { r: 13.5, kind, sub: false });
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
  const finding = `Not quite: ${k.name} sits ${dirs.join(' and ') || 'elsewhere'}`;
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

  // Name cards stay inside the content margins. The specimens leave no free place beside them, so a
  // card may sit on the panel's secondary words: the size key and its rule, panel headings, context
  // captions and the groove's part callouts (`fadeSet`). Those fade while the card is open instead
  // of showing half-covered; every other label stays a keep-out. Keep-outs go to the namer as boxes:
  // it measures an element by its children, so a plain one-line <text> would count as empty.
  let cardFadeEls = [];
  let marginBoxes = [];
  const fadeSet = new Set();
  const fadeable = (...els) => { for (const e of els) if (e) fadeSet.add(e); };
  const names = F.namer(ctx, {
    keepOut: () => [
      ...keepOutEls.filter((e) => !fadeSet.has(e)).map(keepBox).filter(Boolean),
      ...marginBoxes,
    ],
    onChange: () => fadeUnderCard(),
  });
  function shownNow(node) {
    for (let n = node; n && n !== ui.root; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.05) return false;
    }
    return !!node?.isConnected;
  }
  function rootBoxOf(node) {
    const R = ui.root.getBoundingClientRect();
    const vb = ui.root.viewBox.baseVal;
    const k = vb.width / R.width;
    const r = node.getBoundingClientRect();
    if (!r.width && !r.height) return null;
    return { x0: vb.x + (r.left - R.left) * k, x1: vb.x + (r.right - R.left) * k, y0: vb.y + (r.top - R.top) * k, y1: vb.y + (r.bottom - R.top) * k };
  }
  function keepBox(node) {
    if (!ui.root || !shownNow(node)) return null;
    const b = rootBoxOf(node);
    return b ? [b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0] : null;
  }
  function fadeUnderCard() {
    for (const e of cardFadeEls) e.style.opacity = '';
    if (!ui.root) return;
    const plate = ui.root.querySelector('.fk-card .fk-card-plate');
    if (!plate) return;
    const c = rootBoxOf(plate);
    if (!c) return;
    for (const e of cardFadeEls) {
      const b = rootBoxOf(e);
      if (b && b.x0 < c.x1 && b.x1 > c.x0 && b.y0 < c.y1 && b.y1 > c.y0) e.style.opacity = '0';
    }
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
    return selectedId ? new Set([selectedId]) : new Set();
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
        finding: 'All five targets: none fills the ideal corner',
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
  function drawSizeKey(ck, { x, y, rBig, rSmall, stacked = false, compact = false }) {
    const grp = g(ck, { class: 'ak-size-key' });
    caps(grp, x, y, 'Marker size', { fill: INK.type2 });
    if (stacked) {
      // Tablet left column: stacked vertically
      const cy1 = y + 18 + rBig;
      el('circle', { cx: x + rBig, cy: cy1, r: rBig, fill: 'none', stroke: INK.type2, 'stroke-width': 1.7 }, grp);
      lines(grp, x + rBig * 2 + 12, cy1 - 4, ['Most cancers', 'carry this kind'], 'fk-gloss', { fill: INK.type, lh: 16 });
      const cy2 = cy1 + rBig + 22 + rSmall;
      el('circle', { cx: x + rBig, cy: cy2, r: rSmall, fill: 'none', stroke: INK.type2, 'stroke-width': 1.7 }, grp);
      lines(grp, x + rBig * 2 + 12, cy2 - 4, ['Only some', 'cancers'], 'fk-gloss', { fill: INK.type, lh: 16 });
      return cy2 + rSmall;
    }
    const cy = y + 15 + rBig;
    el('circle', { cx: x + rBig, cy, r: rBig, fill: 'none', stroke: INK.type2, 'stroke-width': 1.7 }, grp);
    lines(grp, x + rBig * 2 + 11, cy - 3, ['Most cancers', 'carry this kind'], 'fk-gloss', { fill: INK.type, lh: compact ? 15.5 : 17 });
    const x2 = x + (compact ? 182 : 208);
    el('circle', { cx: x2 + rSmall, cy, r: rSmall, fill: 'none', stroke: INK.type2, 'stroke-width': 1.7 }, grp);
    lines(grp, x2 + rSmall * 2 + 11, cy - 3, ['Only some', 'cancers'], 'fk-gloss', { fill: INK.type, lh: compact ? 15.5 : 17 });
    return cy + rBig;
  }

  /** Draws one twin-groove KRAS G12D block (matching vs mismatched HLA) with part callouts. */
  function drawKrasGrooves(parent, { x, y, w, u, compact = false, spacious = false }) {
    const grp = g(parent, { class: 'ak-grooves' });
    // compact + spacious: the grooves alone fill the phone panel (free KRAS G12D)
    const gx = x + (compact ? (spacious ? 78 : 70) : spacious ? 106 : 102);
    const rx = x + (compact ? (spacious ? 166 : 148) : spacious ? 218 : 206);
    const gy1 = y + (compact ? (spacious ? 58 : 42) : spacious ? 76 : 58);
    const gy2 = gy1 + (compact ? (spacious ? 126 : 74) : spacious ? 130 : 104);
    const lift = compact ? (spacious ? 34 : 25) : spacious ? 38 : 32;

    // Tiny direct part labels above groove 1 so the groove anatomy reads instantly (Judge B5)
    const callY = gy1 - (compact ? (spacious ? 31 : 25) : 35);
    const mutX = gx - 2 * u;
    const wallX = gx + 2.6 * u;
    const wallY = gy1 - 0.93 * u;
    const callG = g(grp, { class: 'ak-callouts' });
    text(callG, mutX - (compact ? 2 : 4), callY, compact ? 'Mutation' : 'Mutation (D)', 'fk-gloss', {
      anchor: 'end', fill: ROLE.hot.text,
    });
    el('line', {
      x1: mutX - 1, y1: callY + 4, x2: mutX, y2: gy1 - 0.38 * u,
      stroke: ROLE.hot.lit, 'stroke-width': 1,
    }, callG);
    text(callG, mutX + (compact ? 12 : 16), callY, 'HLA groove', 'fk-gloss', {
      anchor: 'start', fill: INK.type2,
    });
    el('line', {
      x1: mutX + (compact ? 36 : 44), y1: callY + 4, x2: wallX, y2: wallY - 1,
      stroke: INK.lead, 'stroke-width': 1,
    }, callG);
    // the matching groove's own card restates these callouts, so it may sit on them (they fade)
    fadeable(callG);

    // Row 1: Matching HLA (square + round pockets) -> KRAS G12D seated
    const g1Wrap = g(grp, { class: 'ak-groove-fit' });
    F.grooveTop(g1Wrap, { x: gx, y: gy1, u, pockets: ['square', 'round'], ridge: ['TS', 'ST'] });
    const fitPepWrap = g(g1Wrap, { transform: `translate(${fx(gx)} ${fx(gy1)})` });
    krasPeptideTop(fitPepWrap, { u, anchors: ['square', 'circle'], face: 'TST' });
    names.add(g1Wrap, {
      kind: 'groove-match', name: 'Matching HLA class I groove',
      gloss: 'Square and round pockets fit KRAS G12D anchors. Vermilion bead marks the G12D mutation.',
      fill: ROLE.ink.text,
      keepOut: () => [grp.querySelector('.ak-groove-miss')],
    });
    verdictMark(grp, { x: rx, y: gy1 - 4, kind: 'yes', s: compact ? 10 : 11, color: ROLE.ink.text, w: 2 });
    const v1a = text(grp, rx + 14, gy1, 'Matching HLA', 'fk-name', { fill: ROLE.ink.text });
    const v1b = text(grp, rx + 14, gy1 + (compact ? 15 : 17), 'displays KRAS G12D', 'fk-gloss', { fill: INK.type2 });
    keepOutEls.push(v1a, v1b);

    // Row 2: Mismatched HLA (triangle + round pockets) -> same peptide lifted cleanly above
    const g2Wrap = g(grp, { class: 'ak-groove-miss' });
    F.grooveTop(g2Wrap, { x: gx, y: gy2, u, pockets: ['triangle', 'round'], ridge: ['ST', 'TS'] });
    const missPepWrap = g(g2Wrap, { transform: `translate(${fx(gx)} ${fx(gy2 - lift)})` });
    const pt = krasPeptideTop(missPepWrap, { u, anchors: ['square', 'circle'], face: 'TST' });
    for (const sh of pt.shades) sh.setAttribute('display', 'none');
    names.add(g2Wrap, {
      kind: 'groove-miss', name: 'Mismatched HLA class I groove',
      gloss: 'Triangle pocket cannot fit the square anchor, so the mutation stays invisible to T cells.',
      fill: INK.type2,
      keepOut: [g1Wrap],
    });
    verdictMark(grp, { x: rx, y: gy2 - 4, kind: 'no', s: compact ? 10 : 11, color: INK.type3, w: 2 });
    const v2a = text(grp, rx + 14, gy2, 'Mismatched HLA', 'fk-name', { fill: INK.type2 });
    const v2b = text(grp, rx + 14, gy2 + (compact ? 15 : 17), 'cannot display it', 'fk-gloss', { fill: INK.type3 });
    keepOutEls.push(v2a, v2b);

    if (!compact) {
      const noteY = gy2 + (spacious ? 46 : 38);
      const misNote = text(grp, gx, noteY, 'Anchor cannot fit triangle pocket', 'fk-gloss', {
        anchor: 'middle', fill: INK.type2,
      });
      keepOutEls.push(misNote);
    }
    void w;
    return grp;
  }

  /** Draws a 5-distinct-cancers row (1 positive, 4 negative, all with equalized mhc: 6). */
  function drawDistinctCancersRow(parent, { x, y, w, r, targetRole = 'hot', posLabel = '1 cancer' }) {
    const grp = g(parent, { class: 'ak-five-cancers' });
    const n = 5;
    const padX = r + 10;
    const pitch = (w - 2 * padX) / (n - 1);
    const cy = y + r + 12;
    for (let i = 0; i < n; i++) {
      const cx = x + padX + i * pitch;
      const has = i === 0;
      const cell = F.cancerCell(grp, {
        x: cx, y: cy, r, seed: 2 + i * 3, mhc: 0, emph: has ? 'subject' : 'context',
      });
      addTargetMhcPins(cell.grp, cell, { targetRole: has ? targetRole : null, count: 6 });
      if (has) {
        names.add(cell.grp, {
          kind: 'cancer-has', name: 'Cancer carrying the target',
          gloss: 'Displays the target peptide on MHC class I. Only some cancer types carry this target.',
          fill: tone('cancer').text,
        });
      } else if (i === 2) {
        names.add(cell.grp, {
          kind: 'cancer-lacks', name: 'Other cancers lacking the target',
          gloss: 'Still display normal self peptides on MHC class I, but lack this viral or cancer-testis protein.',
          fill: INK.type2,
        });
      }
    }
    const labY = cy + r + (r <= 20 ? 27 : 31);
    const l1 = text(grp, x + padX, labY, posLabel, 'fk-name', { anchor: 'middle', fill: ROLE.ink.text });
    const bx0 = x + padX + pitch - r * 0.72;
    const bx1 = x + padX + (n - 1) * pitch + r * 0.72;
    const by = cy + r + (r <= 20 ? 14 : 17);
    el('path', { d: `M${fx(bx0)},${fx(by - 4)}V${fx(by)}H${fx(bx1)}V${fx(by - 4)}`, fill: 'none', stroke: INK.lead, 'stroke-width': 1 }, grp);
    const l2 = text(grp, (bx0 + bx1) / 2, labY, 'Most cancers lack it', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
    keepOutEls.push(l1, l2);
    return labY + 8;
  }

  /** Draws ALL 8 specimen panels inside `parent`, keyed by specimen id (cross-faded via autoAlpha). */
  function buildSpecimens(parent, { x, y, w, h, layout }) {
    const compact = layout === 'compact';
    const tablet = layout === 'tablet';
    const specs = {};
    const make = (key) => { const grp = g(parent, { class: `ak-spec ak-spec--${key}` }); specs[key] = grp; return grp; };

    const cx1 = x + Math.round(w * 0.25);
    const cx2 = x + Math.round(w * 0.75);

    // 1) intro (Step 1 & Show all)
    {
      const p = make('intro');
      // compact: larger cells and looser spacing fill the phone panel down to the footnote
      const r = compact ? 44 : tablet ? 38 : 52;
      const cy = y + (compact ? 74 : tablet ? 68 : 106);
      const hd = caps(p, x, y, 'The specificity test', { fill: INK.type2 });
      const c1 = F.cancerCell(p, { x: cx1, y: cy, r, seed: 3, mhc: 6, neo: true, emph: 'subject' });
      const c2 = F.healthyCell(p, { x: cx2, y: cy, r, seed: 8, mhc: 6, emph: 'context' });
      names.add(c1.grp, { kind: 'intro-cancer', name: 'Cancer cell', gloss: 'Displays mutated or foreign peptides on MHC class I. An ideal target sits here only.', fill: tone('cancer').text });
      names.add(c2.grp, { kind: 'intro-healthy', name: 'Healthy cell', gloss: 'Displays only normal self peptides on MHC class I. Spared when a target is cancer-only.', fill: INK.type2 });
      const ly = cy + r + (compact ? 34 : tablet ? 32 : 38);
      const t1 = text(p, cx1, ly, 'Cancer cell', 'fk-name', { anchor: 'middle', fill: tone('cancer').text });
      const t2 = text(p, cx1, ly + 17, 'carries target', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
      const t3 = text(p, cx2, ly, 'Healthy cell', 'fk-name', { anchor: 'middle', fill: INK.type2 });
      const t4 = text(p, cx2, ly + 17, 'spared', 'fk-gloss', { anchor: 'middle', fill: INK.type3 });
      const ruleY = ly + (compact ? 36 : tablet ? 34 : 40);
      el('line', { x1: x, x2: x + w, y1: ruleY, y2: ruleY, stroke: INK.frame, 'stroke-width': 1 }, p);
      const tb = textBlock(p, {
        x, y: ruleY + (compact ? 24 : 26), w, lh: compact ? 16 : 19, className: 'fk-gloss', fill: INK.type2,
        text: 'Ideal: cancer-only, shared by many patients, in most cancers.',
      });
      keepOutEls.push(hd, t1, t2, t3, t4, tb.el);
    }

    // 2) s2 (Step 2: Personal neoantigen + KRAS G12D twin HLA grooves)
    {
      const p = make('s2');
      if (compact) {
        const hd = caps(p, x, y, 'KRAS G12D · display depends on HLA', { fill: INK.type2 });
        keepOutEls.push(hd);
        drawKrasGrooves(p, { x, y: y + 18, w, u: 11.2, compact: true });
        const ruleY = y + 164;
        el('line', { x1: x, x2: x + w, y1: ruleY, y2: ruleY, stroke: INK.frame, 'stroke-width': 1 }, p);
        const tb = textBlock(p, {
          x, y: ruleY + 20, w, lh: 16, className: 'fk-gloss', fill: INK.type2,
          text: 'Personal neoantigens are unique to one patient; all depend on a matching HLA type.',
        });
        keepOutEls.push(tb.el);
      } else if (tablet) {
        const hd = caps(p, x, y, 'KRAS G12D · same mutation, different HLA', { fill: INK.type2 });
        keepOutEls.push(hd);
        drawKrasGrooves(p, { x, y: y + 20, w, u: 12.8, compact: false, spacious: false });
      } else {
        const hd1 = caps(p, x, y, 'Personal neoantigen · cancer only', { fill: INK.type2 });
        const cy = y + 58, r = 34;
        const c1 = F.cancerCell(p, { x: cx1, y: cy, r, seed: 3, mhc: 6, neo: true, emph: 'subject' });
        const c2 = F.healthyCell(p, { x: cx2, y: cy, r, seed: 8, mhc: 6, emph: 'context' });
        names.add(c1.grp, { kind: 's2-cancer', name: 'One patient’s tumor cell', gloss: 'Carries unique mutated peptides on MHC class I, not shared by other patients.', fill: tone('cancer').text });
        names.add(c2.grp, { kind: 's2-healthy', name: 'Healthy cell', gloss: 'Lacks the tumor mutation and is spared.', fill: INK.type2 });
        const l1 = text(p, cx1, cy + r + 28, 'One patient’s tumor', 'fk-gloss', { anchor: 'middle', fill: tone('cancer').text });
        const l2 = text(p, cx2, cy + r + 28, 'Healthy cell · spared', 'fk-gloss', { anchor: 'middle', fill: INK.type3 });
        const dy = y + 136;
        const dRule = el('line', { x1: x, x2: x + w, y1: dy, y2: dy, stroke: INK.frame, 'stroke-width': 1 }, p);
        const hd2 = caps(p, x, dy + 22, 'KRAS G12D · same mutation, different HLA', { fill: INK.type2 });
        keepOutEls.push(hd1, l1, l2, hd2);
        // context captions of the upper pair: the groove's card may sit on them (they fade)
        fadeable(l1, l2, dRule);
        drawKrasGrooves(p, { x, y: dy + 38, w, u: 14.5, compact: false, spacious: false });
      }
    }

    // 3) neo (Free explore: Personal neoantigen alone)
    {
      const p = make('neo');
      // compact: larger cells and looser spacing fill the phone panel down to the footnote
      const r = compact ? 44 : tablet ? 38 : 52;
      const cy = y + (compact ? 74 : tablet ? 68 : 106);
      const hd = caps(p, x, y, 'Personal neoantigen · cancer only', { fill: INK.type2 });
      const c1 = F.cancerCell(p, { x: cx1, y: cy, r, seed: 3, mhc: 6, neo: true, emph: 'subject' });
      const c2 = F.healthyCell(p, { x: cx2, y: cy, r, seed: 8, mhc: 6, emph: 'context' });
      names.add(c1.grp, { kind: 'neo-cancer', name: 'One patient’s tumor cell', gloss: 'Mutated peptides exist only in this tumor and require a matching HLA molecule.', fill: tone('cancer').text });
      names.add(c2.grp, { kind: 'neo-healthy', name: 'Healthy cell', gloss: 'Lacks the mutation and displays only normal self peptides.', fill: INK.type2 });
      const ly = cy + r + (compact ? 34 : tablet ? 32 : 38);
      const t1 = text(p, cx1, ly, 'One patient’s tumor', 'fk-name', { anchor: 'middle', fill: tone('cancer').text });
      const t2 = text(p, cx1, ly + 17, 'unique mutated peptide', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
      const t3 = text(p, cx2, ly, 'Healthy cell', 'fk-name', { anchor: 'middle', fill: INK.type2 });
      const t4 = text(p, cx2, ly + 17, 'spared', 'fk-gloss', { anchor: 'middle', fill: INK.type3 });
      const ruleY = ly + (compact ? 36 : tablet ? 34 : 40);
      el('line', { x1: x, x2: x + w, y1: ruleY, y2: ruleY, stroke: INK.frame, 'stroke-width': 1 }, p);
      const tb = textBlock(p, {
        x, y: ruleY + (compact ? 24 : 26), w, lh: compact ? 16 : 19, className: 'fk-gloss', fill: INK.type2,
        text: 'Unique to one patient, and visible only when their HLA type can display it.',
      });
      keepOutEls.push(hd, t1, t2, t3, t4, tb.el);
    }

    // 4) kras (Free explore: KRAS G12D alone -> spacious twin grooves)
    {
      const p = make('kras');
      const hd = caps(p, x, y, compact ? 'KRAS G12D · display depends on HLA' : 'KRAS G12D · same mutation, different HLA', { fill: INK.type2 });
      keepOutEls.push(hd);
      drawKrasGrooves(p, {
        x, y: y + (compact ? 22 : tablet ? 20 : 34), w,
        u: compact ? 13.5 : tablet ? 12.8 : 15.5,
        compact, spacious: !tablet,
      });
    }

    // 5) s3 (Step 3: 1-of-5 distinct cancers + side-by-side Viral vs Cancer-testis MHC class I)
    {
      const p = make('s3');
      const hd1 = caps(p, x, y, 'Only some cancers carry them', { fill: INK.type2 });
      keepOutEls.push(hd1);
      const rowBot = drawDistinctCancersRow(p, {
        x, y: y + (compact ? 12 : 14), w,
        r: compact ? 18 : tablet ? 19 : 26, targetRole: 'hot', posLabel: '1 cancer',
      });
      const dy = rowBot + (compact ? 6 : tablet ? 8 : 12);
      el('line', { x1: x, x2: x + w, y1: dy, y2: dy, stroke: INK.frame, 'stroke-width': 1 }, p);
      const hd2 = caps(p, x, dy + (compact ? 17 : 20), 'Both displayed on MHC class I', { fill: INK.type2 });
      keepOutEls.push(hd2);

      // Drawn visual contrast: Viral (all-vermilion foreign peptide) vs Cancer-testis (plum reactivated human peptide)
      const s = compact ? 5.8 : tablet ? 6.0 : 8.4;
      const th = F.SYN.th * s;
      const my = dy + (compact ? 80 : tablet ? 84 : 124);
      const mx0 = x + 6, mx1 = x + w - 6;
      const m1x = x + Math.round(w * 0.26);
      const m2x = x + Math.round(w * 0.74);

      el('rect', {
        x: mx0, y: my, width: mx1 - mx0, height: compact ? 12 : 18,
        fill: tone('cancer', 'context').wash, class: 'fk-ground', 'data-fk-ground': '',
      }, p);
      F.membrane(p, mx0, mx1, my, th, F.membraneTone('cancer', 'context'));

      const mViral = F.mhc1(p, { x: m1x, y: my - th / 2, s, dir: -1, peptide: 'foreign', labels: false });
      const mCt = mhc1Plum(p, { x: m2x, y: my - th / 2, s, dir: -1 });
      names.add(mViral.grp, {
        kind: 's3-mhc-viral', name: 'Viral peptide on MHC class I',
        gloss: 'Entirely foreign HPV E6/E7 peptide. Spares healthy, uninfected cells.',
        fill: ROLE.hot.text,
      });
      names.add(mCt.grp, {
        kind: 's3-mhc-ct', name: 'Cancer-testis peptide on MHC class I',
        gloss: 'Reactivated human protein (such as MAGE-A4). Often patchy; T-cell receptor therapies need a matching HLA type.',
        fill: tone('cancer').text,
      });

      const subY = my + (compact ? 29 : tablet ? 28 : 35);
      const vLab = text(p, m1x, subY, 'Viral (HPV)', 'fk-name', { anchor: 'middle', fill: ROLE.hot.text });
      const vSub = lines(p, m1x, subY + (compact ? 14 : 17), compact ? ['foreign · spares', 'uninfected cells'] : ['foreign peptide', 'spares uninfected cells'], 'fk-gloss', { anchor: 'middle', fill: INK.type2, lh: compact ? 14 : 16 });
      const cLab = text(p, m2x, subY, 'Cancer-testis', 'fk-name', { anchor: 'middle', fill: tone('cancer').text });
      const cSub = lines(p, m2x, subY + (compact ? 14 : 17), ['reactivated protein', 'often patchy'], 'fk-gloss', { anchor: 'middle', fill: INK.type2, lh: compact ? 14 : 16 });
      keepOutEls.push(vLab, vSub, cLab, cSub);
      if (!compact && !tablet) {
        // The panel's note sits under its own rule, as in the other panels, clear of the two label stacks
        const ruleY = subY + 57;
        el('line', { x1: x, x2: x + w, y1: ruleY, y2: ruleY, stroke: INK.frame, 'stroke-width': 1 }, p);
        const footS3 = text(p, x, ruleY + 24, 'T-cell receptor therapies need a matching HLA type.', 'fk-gloss', { fill: INK.type2 });
        keepOutEls.push(footS3);
      }
    }

    // 6) hpv (Free explore: HPV E6/E7 alone)
    {
      const p = make('hpv');
      const hd1 = caps(p, x, y, 'HPV E6/E7 · virus-driven cancers only', { fill: INK.type2 });
      keepOutEls.push(hd1);
      // compact: a larger row and looser spacing fill the phone panel down to the footnote
      const rowBot = drawDistinctCancersRow(p, {
        x, y: y + (compact ? 14 : 14), w,
        r: compact ? 20 : tablet ? 19 : 26, targetRole: 'hot', posLabel: '1 cancer',
      });
      const dy = rowBot + (compact ? 10 : tablet ? 8 : 12);
      el('line', { x1: x, x2: x + w, y1: dy, y2: dy, stroke: INK.frame, 'stroke-width': 1 }, p);
      const s = compact ? 7.0 : tablet ? 6.6 : 9.5;
      const th = F.SYN.th * s;
      const my = dy + (compact ? 86 : tablet ? 82 : 126);
      const mcx = x + Math.round(w * 0.24);
      el('rect', { x: x + 4, y: my, width: Math.round(w * 0.44), height: 16, fill: tone('cancer', 'context').wash, class: 'fk-ground', 'data-fk-ground': '' }, p);
      F.membrane(p, x + 4, x + Math.round(w * 0.48), my, th, F.membraneTone('cancer', 'context'));
      const mv = F.mhc1(p, { x: mcx, y: my - th / 2, s, dir: -1, peptide: 'foreign', labels: false });
      names.add(mv.grp, { kind: 'hpv-mhc', name: 'Viral peptide on MHC class I', gloss: 'Foreign HPV E6/E7 peptide, absent from uninfected cells.', fill: ROLE.hot.text });
      const tx = x + Math.round(w * 0.52), tw = w - Math.round(w * 0.52);
      const tb = textBlock(p, {
        x: tx, y: dy + (compact ? 32 : 40), w: tw, lh: compact ? 16 : 18, className: 'fk-gloss', fill: INK.type,
        text: [{ text: 'Foreign viral peptide. ', bold: true }, 'Spares uninfected cells; T-cell receptor therapies need a matching HLA type.'],
      });
      const ml = text(p, mcx, my + (compact ? 28 : 30), 'MHC class I', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
      keepOutEls.push(tb.el, ml);
    }

    // 7) ct (Free explore: NY-ESO-1, MAGE-A4 alone)
    {
      const p = make('ct');
      const hd1 = caps(p, x, y, 'Cancer-testis · only some cancers', { fill: INK.type2 });
      keepOutEls.push(hd1);
      // compact: a larger row and looser spacing fill the phone panel down to the footnote
      const rowBot = drawDistinctCancersRow(p, {
        x, y: y + (compact ? 14 : 14), w,
        r: compact ? 20 : tablet ? 19 : 26, targetRole: 'plum', posLabel: '1 cancer',
      });
      const dy = rowBot + (compact ? 10 : tablet ? 8 : 12);
      el('line', { x1: x, x2: x + w, y1: dy, y2: dy, stroke: INK.frame, 'stroke-width': 1 }, p);
      const s = compact ? 7.0 : tablet ? 6.6 : 9.5;
      const th = F.SYN.th * s;
      const my = dy + (compact ? 86 : tablet ? 82 : 126);
      const mcx = x + Math.round(w * 0.24);
      el('rect', { x: x + 4, y: my, width: Math.round(w * 0.44), height: 16, fill: tone('cancer', 'context').wash, class: 'fk-ground', 'data-fk-ground': '' }, p);
      F.membrane(p, x + 4, x + Math.round(w * 0.48), my, th, F.membraneTone('cancer', 'context'));
      const mc = mhc1Plum(p, { x: mcx, y: my - th / 2, s, dir: -1 });
      names.add(mc.grp, { kind: 'ct-mhc', name: 'Cancer-testis peptide on MHC class I', gloss: 'Reactivated human protein, silent in most adult tissues and often patchy.', fill: tone('cancer').text });
      const tx = x + Math.round(w * 0.52), tw = w - Math.round(w * 0.52);
      const tb = textBlock(p, {
        x: tx, y: dy + (compact ? 32 : 40), w: tw, lh: compact ? 16 : 18, className: 'fk-gloss', fill: INK.type,
        text: [{ text: 'Reactivated human protein. ', bold: true }, 'Often patchy in tumors; T-cell receptor therapies need a matching HLA type.'],
      });
      const ml = text(p, mcx, my + (compact ? 28 : 30), 'MHC class I', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
      keepOutEls.push(tb.el, ml);
    }

    // 8) her2 (Step 4, Guess HER2, Free HER2): 16 cancer HER2 pins vs 2 healthy HER2 pins
    {
      const p = make('her2');
      // compact: larger cells and looser spacing fill the phone panel down to the footnote
      const r = compact ? 45 : tablet ? 38 : 52;
      const cy = y + (compact ? 76 : tablet ? 66 : 106);
      const pinLen = compact ? 8 : tablet ? 7.5 : 9;
      const pinR = compact ? 4.2 : tablet ? 4.0 : 4.6;
      const hd = caps(p, x, y, compact ? 'HER2 · on cancer and healthy cells' : 'HER2 · surface receptor', { fill: INK.type2 });

      const cWrap = g(p, { class: 'ak-her2-cancer' });
      const cancer = F.cancerCell(cWrap, { x: cx1, y: cy, r, seed: 5, mhc: 0, emph: 'subject' });
      addHer2Pins(cWrap, cancer, Array.from({ length: 16 }, (_, i) => i * 22.5 - 80), { len: pinLen, r: pinR });
      names.add(cWrap, {
        keepOut: () => [p.querySelector('.ak-her2-healthy')],
        kind: 'her2-cancer', name: 'Cancer cell with excess HER2',
        gloss: 'Surface receptor amplified over 20-fold in some breast cancers. Bound by antibodies without HLA.',
        fill: tone('cancer').text,
      });

      const hWrap = g(p, { class: 'ak-her2-healthy' });
      const healthy = F.healthyCell(hWrap, { x: cx2, y: cy, r, seed: 8, mhc: 0, emph: 'subject' });
      addHer2Pins(hWrap, healthy, [-125, 22], { len: pinLen, r: pinR });
      names.add(hWrap, {
        keepOut: [cWrap],
        kind: 'her2-healthy', name: 'Healthy cell with low HER2',
        gloss: 'Identical HER2 receptor at low levels on lung, gut and heart cells. Attack risks healthy tissue.',
        fill: tone('healthy').text,
      });

      const ly = cy + r + (compact ? 32 : tablet ? 30 : 38);
      const t1 = text(p, cx1, ly, 'Cancer cell', 'fk-name', { anchor: 'middle', fill: tone('cancer').text });
      const t2 = text(p, cx1, ly + 16, 'excess HER2', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
      const t3 = text(p, cx2, ly, 'Healthy cell', 'fk-name', { anchor: 'middle', fill: tone('healthy').text });
      const t4 = text(p, cx2, ly + 16, 'low HER2 (lung, heart)', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });

      const ruleY = ly + (compact ? 34 : tablet ? 30 : 40);
      el('line', { x1: x, x2: x + w, y1: ruleY, y2: ruleY, stroke: INK.frame, 'stroke-width': 1 }, p);
      const tb = textBlock(p, {
        x, y: ruleY + (compact ? 22 : tablet ? 20 : 26), w, lh: compact ? 16 : tablet ? 16 : 19,
        className: 'fk-gloss', fill: INK.type2, text: HER2_NOTE,
      });
      keepOutEls.push(hd, t1, t2, t3, t4, tb.el);
    }

    void h;
    return specs;
  }

  // ---------------------------------------------------------------- main stage draw()
  function draw(root, L) {
    curLayout = L.name;
    keepOutEls = [];
    fadeSet.clear();
    const compact = L.name === 'compact';
    const tablet = L.name === 'tablet';
    const wide = L.name === 'desktop';

    const ck = chartRoot(root, { plate: true, className: wide ? 'ak-wide' : '' });
    const M = wide ? 36 : tablet ? 20 : 14;

    // Top-right Illustrative tag
    const tagEl = caps(ck, L.w - M, wide ? 30 : tablet ? 24 : 22, 'Illustrative', { anchor: 'end', fill: INK.type3 });
    keepOutEls.push(tagEl);

    // Finding headline + reserved optional unit line (for guess feedback)
    const head = headline(ck, {
      x: M,
      y: wide ? 48 : tablet ? 42 : 40,
      w: wide ? 940 : tablet ? 460 : 300,
      text: STEP_META[0].finding,
      unit: ' ',
      lines: wide ? 1 : 2,
      lh: wide ? 24 : 21,
    });
    head.unit.set('');
    keepOutEls.push(head.el);

    // Map geometry per layout
    // Compact: the map starts low enough to clear a two-line guess feedback line under the headline.
    const map = wide
      ? { x0: 122, x1: 662, y0: 140, y1: 540, rBig: 29, rSmall: 18 }
      : tablet
        ? { x0: 96, x1: 568, y0: 128, y1: 448, rBig: 25, rSmall: 15.5 }
        : { x0: 18, x1: 310, y0: 140, y1: 440, rBig: 21, rSmall: 13.5 };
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

    // Soft flat gold Ideal Targets quadrant [0.50..1.00, 0.50..1.00]
    const ix0 = sx(0.5), iy1 = sy(0.5);
    el('rect', {
      x: ix0, y: map.y0, width: map.x1 - ix0, height: iy1 - map.y0,
      fill: GOLD_WASH, class: 'fk-ground', 'data-fk-ground': '',
    }, axesG);

    // Hairline dashed midlines forming quadrant boundaries
    el('line', { x1: ix0, x2: ix0, y1: map.y0 + 1, y2: map.y1 - 1, stroke: C.grid, 'stroke-width': 1, 'stroke-dasharray': '3 5' }, axesG);
    el('line', { x1: map.x0 + 1, x2: map.x1 - 1, y1: iy1, y2: iy1, stroke: C.grid, 'stroke-width': 1, 'stroke-dasharray': '3 5' }, axesG);

    // Plausible-range bands (flat C.band ground behind selected target)
    const bandG = g(ck, { class: 'ak-bands' });
    const bands = {};
    for (const t of TARGETS) {
      const r = t.big ? map.rBig : map.rSmall;
      const rxPx = Math.max(r + (compact ? 6 : 11), (sx(t.rx[1]) - sx(t.rx[0])) / 2);
      const ryPx = Math.min(compact ? 25 : 34, Math.max(r + (compact ? 6 : 10), (sy(t.ry[0]) - sy(t.ry[1])) / 2));
      const cx = (sx(t.rx[0]) + sx(t.rx[1])) / 2;
      const cy = Math.min(map.y1 - ryPx - 3, Math.max(map.y0 + ryPx + 3, (sy(t.ry[0]) + sy(t.ry[1])) / 2));
      bands[t.id] = el('ellipse', {
        cx: fx(cx), cy: fx(cy), rx: fx(rxPx), ry: fx(ryPx),
        fill: C.band, class: 'fk-ground', 'data-fk-ground': '',
      }, bandG);
    }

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
    const xm1 = text(axesG, map.x0, map.y1 + (wide ? 21 : 19), 'Also on healthy cells', 'fk-gloss', { fill: INK.type2 });
    const xm2 = text(axesG, map.x1, map.y1 + (wide ? 21 : 19), 'Only on cancer cells', 'fk-gloss', { anchor: 'end', fill: INK.type2 });
    const xTitle = caps(axesG, (map.x0 + map.x1) / 2, map.y1 + (wide ? 46 : compact ? 38 : 42), 'Where else is it found?', { anchor: 'middle', fill: INK.type2 });
    keepOutEls.push(yTitle, xm1, xm2, xTitle);

    // Empty-map "?" prompt in the Ideal quadrant (Step 1 / Reset)
    const emptyG = g(ck, { class: 'ak-empty' });
    const qx = sx(0.76), qy = sy(0.74);
    el('circle', {
      cx: fx(qx), cy: fx(qy), r: map.rBig,
      fill: 'none', stroke: ROLE.gold.text, 'stroke-width': 1.8, 'stroke-dasharray': '5 4',
    }, emptyG);
    text(emptyG, qx, qy + 6, '?', 'fk-head', { anchor: 'middle', fill: ROLE.gold.text });
    const qLab = text(emptyG, qx, qy + map.rBig + (compact ? 17 : 20), 'Any large marker here?', 'fk-gloss', {
      anchor: 'middle', fill: ROLE.gold.text,
    });
    keepOutEls.push(qLab);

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
      const slide = g(outer, { class: 'ak-marker-slide' });
      const discHit = g(slide, { class: 'ak-marker-disc' });
      const discs = buildTargetDiscs(discHit, { r, kind: t.id });

      // Direct label (name + kind in every layout, 100% inside quadrant and clear of halo)
      const labG = g(slide, { class: 'ak-marker-lab' });
      const haloRx = Math.max(r + (compact ? 5 : 11), (sx(t.rx[1]) - sx(t.rx[0])) / 2);
      const haloRy = Math.min(compact ? 24 : 34, Math.max(r + (compact ? 5 : 10), (sy(t.ry[0]) - sy(t.ry[1])) / 2));
      const lhKind = wide ? 18 : compact ? 14 : 16;
      // Compact: a label clears the selected marker's halo (its range band, as drawn above, and the
      // selection ring at r + 5) by 6 units
      const clearX = Math.max(Math.max(r + 6, (sx(t.rx[1]) - sx(t.rx[0])) / 2), r + 5.9) + 6;
      const clearY = Math.max(Math.min(25, Math.max(r + 6, (sy(t.ry[0]) - sy(t.ry[1])) / 2)), r + 5.9) + 6;
      let nameEl, kindEl;

      if (t.id === 'her2') {
        const ly = compact ? Math.ceil(clearY + 11) : Math.max(r + 22, haloRy + 18);
        const dx = compact ? -3 : 0;
        nameEl = text(labG, dx, ly, t.name, 'fk-name', { anchor: 'middle', fill: INK.type });
        // Compact: the kind wraps so it stays clear of the gold quadrant's left edge
        kindEl = compact
          ? lines(labG, dx, ly + lhKind, ['Tumor-associated', 'antigen'], 'fk-gloss', { anchor: 'middle', fill: INK.type2, lh: lhKind })
          : text(labG, dx, ly + lhKind, t.kind, 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
      } else if (t.id === 'ct') {
        // Centered below disc, 100% inside the gold [0.50..1.00, 0.50..1.00] quadrant on all 3 widths;
        // compact sets the all-caps name a step smaller, centered on the quadrant, so it clears both edges
        const ly = compact ? r + 18 : tablet ? r + 17 : Math.max(r + 20, haloRy + 14);
        const dx = compact ? (sx(0.5) + map.x1) / 2 - mx : 0;
        nameEl = text(labG, dx, ly, t.name, 'fk-name', { anchor: 'middle', fill: INK.type });
        if (compact) nameEl.style.fontSize = '14px';
        kindEl = text(labG, dx, ly + (compact ? 13 : tablet ? 15 : 17), t.kind, 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
      } else if (t.id === 'neo' && compact) {
        const lx = -clearX;
        nameEl = lines(labG, lx, -10, ['Personal', 'neoantigen'], 'fk-name', { anchor: 'end', fill: INK.type, lh: 14 });
        kindEl = text(labG, lx, 18, t.kind, 'fk-gloss', { anchor: 'end', fill: INK.type2 });
      } else {
        const lx = compact ? -clearX : -(haloRx + 10);
        nameEl = text(labG, lx, -3, t.name, 'fk-name', { anchor: 'end', fill: INK.type });
        // Compact: HPV's all-caps name is set a step smaller (as the cancer-testis name) to fit between
        // the quadrant's edge and its halo; KRAS's kind wraps so it stays right of the quadrant line
        if (compact && t.id === 'hpv') nameEl.style.fontSize = '14px';
        kindEl = compact && t.id === 'kras'
          ? lines(labG, lx, -3 + lhKind, ['Shared', 'neoantigen'], 'fk-gloss', { anchor: 'end', fill: INK.type2, lh: lhKind })
          : text(labG, lx, -3 + lhKind, t.kind, 'fk-gloss', { anchor: 'end', fill: INK.type2 });
      }
      keepOutEls.push(labG);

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

    // Key + Specimen Panel + Footnote per layout
    let specLayer;
    let specs;
    if (wide) {
      sourceLine(ck, { x: M, y: 638, w: 630, text: FOOT });
      el('line', { x1: 696, x2: 696, y1: 120, y2: 618, stroke: INK.frame, 'stroke-width': 1 }, ck);
      const keyBot = drawSizeKey(ck, { x: 728, y: 122, rBig: map.rBig, rSmall: map.rSmall, compact: false });
      fadeable(el('line', { x1: 728, x2: 1116, y1: keyBot + 18, y2: keyBot + 18, stroke: INK.frame, 'stroke-width': 1 }, ck));
      specLayer = g(ck, { class: 'ak-spec-layer' });
      specs = buildSpecimens(specLayer, { x: 728, y: keyBot + 42, w: 388, h: 382, layout: 'desktop' });
    } else if (tablet) {
      const rule1 = map.y1 + 56;
      el('line', { x1: M, x2: L.w - M, y1: rule1, y2: rule1, stroke: INK.frame, 'stroke-width': 1 }, ck);
      drawSizeKey(ck, { x: M, y: rule1 + 22, rBig: map.rBig, rSmall: map.rSmall, stacked: true });
      el('line', { x1: 206, x2: 206, y1: rule1 + 14, y2: 792, stroke: INK.frame, 'stroke-width': 1 }, ck);
      specLayer = g(ck, { class: 'ak-spec-layer' });
      specs = buildSpecimens(specLayer, { x: 222, y: rule1 + 22, w: 358, h: 266, layout: 'tablet' });
      sourceLine(ck, { x: M, y: 814, w: L.w - 2 * M, text: FOOT });
    } else {
      const rule1 = map.y1 + 52;
      el('line', { x1: M, x2: L.w - M, y1: rule1, y2: rule1, stroke: INK.frame, 'stroke-width': 1 }, ck);
      const keyBot = drawSizeKey(ck, { x: M, y: rule1 + 20, rBig: map.rBig, rSmall: map.rSmall, compact: true });
      const rule2 = keyBot + 14;
      fadeable(el('line', { x1: M, x2: L.w - M, y1: rule2, y2: rule2, stroke: INK.frame, 'stroke-width': 1 }, ck));
      specLayer = g(ck, { class: 'ak-spec-layer' });
      specs = buildSpecimens(specLayer, { x: M, y: rule2 + 20, w: L.w - 2 * M, h: 256, layout: 'compact' });
      sourceLine(ck, { x: M, y: 878, w: L.w - 2 * M, text: FOOT });
    }
    fadeable(ck.querySelector('.ak-size-key'), ...specLayer.querySelectorAll('.fk-caps'));
    cardFadeEls = [...fadeSet];
    // with the namer's 3-unit margin round a keep-out, these end exactly at the content margins (M)
    marginBoxes = [[-40, -40, M - 3 + 40, L.h + 80], [L.w - M + 3, -40, M + 40, L.h + 80]];

    ui = { root, ck, head, map, sx, sy, bands, emptyG, guessLayer, markers, specs, reticleG, ghostG, markersLayer };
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
    m.outer.setAttribute('aria-pressed', isSel ? 'true' : 'false');
  }

  function syncHeadlineAndGuessTrace() {
    if (!ui.head) return;
    const { finding, unit } = activeHeadline();
    ui.head.set(finding);
    ui.head.unit.set(unit);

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
        F.setAutoAlpha(m.subG, sub ? 1 : 0);
        F.setAutoAlpha(m.ctxG, sub ? 0 : 1);
        F.setAutoAlpha(m.selRing, sel ? 1 : 0);
        F.setAutoAlpha(ui.bands[t.id], sel ? 1 : 0);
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
      F.fade(tl, m.subG, sub ? 1 : 0, delay, F.DUR.fade);
      F.fade(tl, m.ctxG, sub ? 0 : 1, delay, F.DUR.fade);
      F.fade(tl, m.selRing, sel ? 1 : 0, delay, F.DUR.quick);
      F.fade(tl, ui.bands[t.id], sel ? 1 : 0, delay, F.DUR.fade);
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
    el('circle', { cx: 0, cy: 0, r, fill: ROLE.ink.lit, 'fill-opacity': 0.85, stroke: INK.paper, 'stroke-width': 2 }, ui.ghostG);
    drawTargetIcon(ui.ghostG, { r, kind: t.id, sub: true });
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
      F.setAutoAlpha(m.subG, 0);
      F.setAutoAlpha(m.ctxG, 1);
      F.setAutoAlpha(m.selRing, 0);
      F.setAutoAlpha(ui.bands[t.id], 0);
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
      const subjects = new Set(meta.subjects);
      const prev = idx > 0 ? STEP_META[idx - 1] : null;
      const prevShown = new Set(prev ? prev.shown : []);

      // Empty "?" ring
      F.fade(tl, ui.emptyG, shown.size === 0 ? 1 : 0, 0, F.DUR.quick);

      // Specimens cross-fade
      for (const [key, grp] of Object.entries(ui.specs)) {
        F.fade(tl, grp, key === meta.specimen ? 1 : 0, key === meta.specimen ? 0.12 : 0, F.DUR.fade);
      }

      // Target markers & bands
      let stagger = 0;
      for (const t of TARGETS) {
        const m = ui.markers[t.id];
        const on = shown.has(t.id);
        const sub = subjects.has(t.id);
        const sel = meta.selected === t.id;
        const isNew = on && !prevShown.has(t.id);
        const at = isNew ? 0.1 + stagger++ * 0.16 : 0;

        if (isNew) {
          tl.to(m.slide, { scale: 1, duration: 0.55, ease: F.EASE.move }, at);
        }
        F.fade(tl, m.outer, on ? 1 : 0, at, F.DUR.fade);
        F.fade(tl, m.subG, sub ? 1 : 0, at, F.DUR.fade);
        F.fade(tl, m.ctxG, sub ? 0 : 1, at, F.DUR.fade);
        F.fade(tl, m.selRing, sel ? 1 : 0, at + 0.08, F.DUR.quick);
        F.fade(tl, ui.bands[t.id], sel ? 1 : 0, at, F.DUR.fade);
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
