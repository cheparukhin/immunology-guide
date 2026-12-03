// ch06-tmb — "How many mutations?"
//
// Real data: tumor mutational burden (protein-changing mutations per megabase; TCGA PanCancer Atlas and
// Gröbner et al. 2018, via cBioPortal) as quantile dot strips: one row per kind of cancer, 20 dots per
// row at the 2.5th … 97.5th percentiles (each dot = 5% of its tumors), the median as a bar with its value
// at the row's end, on a log axis. Three guided steps (the spread, the causes, broken mismatch repair),
// then free exploration: show all 29 rows, sort by median or by age group, hide the MSI-high rows, and
// hover, tap or use the keys on a row to read it out in the plate.
//
// The Focus chart style (FIGURE-AUDIT §4, Charts; docs/shared/chart.md; references ch07-evidence and
// ch08-tail): the finding top left, swapped per state; the step's rows in the first series ink, the rest
// in the context ink; names and median values on the rows at every width; each comparison a bracket
// between two medians, so a ratio is a length on the log axis; the readout of one row always filled
// (the step's own row until the reader picks one): the right column on the desktop, under the plot on
// narrower layouts; the source line at the foot. "Show all 29" swaps to a taller layout of the same width.
// Captions are the draft's steps (ctx.steps).
import * as F from '../focus/index.js';
import { C, fmt, scale, chartRoot, axis, rows, headline, textBlock, sourceLine } from './shared/chart.js';

const ID = 'ch06-tmb';

// group: child | adult | msi. Verbatim from the draft's data block.
const RAW = `
child|ball|Childhood B-cell leukemia (B-ALL)|42|0.03|0.04|0.10|0.22|0.36|0.03 0.03 0.03 0.03 0.03 0.07 0.07 0.07 0.10 0.10 0.10 0.12 0.13 0.17 0.20 0.23 0.27 0.32 0.49 0.60|Often driven by large chromosome changes rather than many small mutations.
child|retino|Retinoblastoma (eye, children)|29|0.03|0.07|0.10|0.17|0.23|0.03 0.03 0.03 0.03 0.07 0.07 0.07 0.07 0.07 0.10 0.10 0.10 0.13 0.13 0.14 0.17 0.17 0.20 0.23 0.24|Usually caused by the loss of both copies of a single brake gene, RB1.
child|wilms|Wilms tumor (kidney, children)|44|0.07|0.13|0.20|0.27|0.47|0.03 0.07 0.08 0.10 0.12 0.13 0.13 0.17 0.17 0.18 0.20 0.20 0.23 0.23 0.27 0.28 0.32 0.43 0.49 0.53|
child|neuro|Neuroblastoma (children)|46|0.03|0.07|0.25|0.49|0.60|0.03 0.03 0.03 0.03 0.07 0.07 0.10 0.13 0.20 0.21 0.27 0.30 0.37 0.43 0.47 0.50 0.54 0.57 0.72 1.51|
child|medullo|Medulloblastoma (brain, children)|215|0.07|0.20|0.33|0.60|0.93|0.03 0.07 0.07 0.13 0.17 0.20 0.23 0.27 0.30 0.30 0.33 0.40 0.43 0.48 0.57 0.63 0.70 0.84 1.16 2.09|
child|osteo|Osteosarcoma (bone, children)|32|0.03|0.06|0.15|0.48|0.60|0.03 0.03 0.03 0.03 0.03 0.07 0.07 0.07 0.07 0.11 0.18 0.23 0.37 0.43 0.47 0.50 0.55 0.57 0.62 1.50|
adult|thyroid|Thyroid|484|0.17|0.23|0.33|0.53|0.82|0.10 0.13 0.17 0.20 0.23 0.23 0.27 0.30 0.30 0.33 0.37 0.40 0.40 0.47 0.50 0.53 0.60 0.70 0.97 2.19|
adult|testis|Testicular germ-cell|143|0.23|0.30|0.40|0.63|0.83|0.15 0.20 0.26 0.27 0.30 0.30 0.33 0.37 0.40 0.40 0.43 0.50 0.53 0.57 0.60 0.67 0.70 0.77 0.93 1.31|Mostly young men.
adult|uveal|Uveal melanoma (eye)|80|0.23|0.30|0.40|0.51|0.63|0.20 0.23 0.23 0.27 0.29 0.30 0.30 0.33 0.37 0.37 0.40 0.43 0.45 0.47 0.50 0.53 0.57 0.60 0.67 0.70|Same cell type as skin melanoma, but shielded from sunlight.
adult|aml|Acute myeloid leukemia (adult)|199|0.13|0.27|0.53|0.97|1.65|0.07 0.10 0.17 0.20 0.27 0.30 0.33 0.40 0.47 0.50 0.53 0.63 0.72 0.87 0.93 1.03 1.13 1.38 1.87 10.7|
adult|prostate|Prostate|491|0.47|0.70|0.90|1.20|1.77|0.17 0.40 0.50 0.60 0.67 0.70 0.74 0.80 0.83 0.87 0.93 0.97 1.03 1.07 1.13 1.26 1.40 1.60 2.00 3.10|
adult|pancreas|Pancreas|174|0.31|0.90|1.20|1.60|2.27|0.04 0.23 0.40 0.58 0.76 0.92 1.00 1.06 1.10 1.17 1.20 1.27 1.37 1.46 1.53 1.67 1.90 2.07 2.47 3.02|
adult|breast|Breast|1009|0.63|0.90|1.40|2.40|4.43|0.43 0.59 0.70 0.77 0.87 0.93 1.00 1.10 1.20 1.33 1.44 1.63 1.80 2.00 2.23 2.63 3.15 4.10 4.99 10.9|
adult|kidney|Kidney (clear cell)|356|0.97|1.30|1.80|2.30|2.95|0.56 0.85 1.05 1.17 1.27 1.37 1.43 1.53 1.63 1.73 1.87 1.90 2.00 2.12 2.23 2.40 2.50 2.75 3.13 3.66|Responds to checkpoint inhibitors fairly often despite this modest count; one proposed reason is its unusually high share of frameshift mutations (Turajlic et al. Lancet Oncol 2017).
adult|gbm|Glioblastoma (brain)|394|1.07|1.37|1.72|2.23|3.21|0.67 0.97 1.13 1.23 1.33 1.40 1.47 1.53 1.60 1.70 1.77 1.83 1.90 2.07 2.17 2.30 2.53 2.86 3.94 10.5|
adult|ovary|Ovary (high-grade serous)|409|0.97|1.60|2.30|3.43|4.89|0.41 0.83 1.10 1.31 1.53 1.67 1.82 1.93 2.10 2.23 2.37 2.53 2.73 2.90 3.23 3.57 3.97 4.63 5.73 7.59|
adult|liver|Liver|358|1.49|2.10|2.87|3.97|5.59|0.76 1.26 1.59 1.77 2.00 2.17 2.30 2.43 2.62 2.80 2.97 3.17 3.47 3.63 3.80 4.07 4.50 5.25 6.23 9.93|
adult|cervix|Cervix|281|1.37|1.90|2.97|5.13|10.33|0.73 1.23 1.40 1.57 1.77 1.97 2.07 2.13 2.40 2.80 3.10 3.47 3.70 4.13 4.93 5.30 6.37 8.67 12.0 37.3|Almost always driven by HPV, whose proteins are foreign antigens.
adult|hnsc|Head and neck (squamous)|502|1.28|2.20|3.62|6.12|11.13|0.77 1.17 1.60 1.87 2.13 2.36 2.76 3.03 3.20 3.50 3.80 4.17 4.50 5.04 5.73 6.65 8.23 10.4 13.1 18.7|Includes tobacco-related and HPV-driven tumors.
adult|esoph|Esophagus (adenocarcinoma)|182|1.94|2.75|3.53|5.13|7.16|1.48 1.80 2.03 2.40 2.59 2.83 3.00 3.13 3.30 3.47 3.67 3.97 4.13 4.49 5.03 5.50 6.30 6.90 7.69 13.5|
adult|stomach|Stomach|435|1.51|2.43|3.90|8.52|39.59|0.69 1.30 1.63 1.97 2.29 2.54 2.80 3.13 3.41 3.77 4.23 4.69 5.20 6.37 7.67 10.3 21.3 32.5 43.4 72.1|The long right tail is mostly MSI-high tumors (about one in five here).
adult|crc|Colorectal, MSS|442|1.90|2.57|3.30|4.37|5.67|0.57 1.70 2.04 2.30 2.47 2.67 2.80 2.90 3.07 3.23 3.37 3.50 3.73 3.97 4.20 4.53 4.87 5.33 6.03 12.2|Mismatch repair intact (microsatellite stable).
msi|crcmsi|Colorectal, MSI-high|84|4.09|25.91|36.65|54.46|75.01|2.08 3.24 4.49 7.29 21.2 27.2 30.3 32.6 35.2 36.3 37.1 39.3 40.6 47.3 52.0 58.2 64.1 66.8 79.4 115.3|Mismatch-repair deficient; about 11x the MSS median.
adult|endo|Endometrium (uterus), MSS|352|1.10|1.40|1.83|2.75|42.97|0.83 1.01 1.13 1.31 1.37 1.43 1.50 1.63 1.70 1.80 1.90 2.03 2.17 2.36 2.58 3.10 4.28 7.76 115.2 343.5|The top dots are "ultramutated" tumors with a broken proofreading enzyme (POLE), not mismatch-repair defects.
msi|endomsi|Endometrium (uterus), MSI-high|161|9.90|13.73|20.00|33.23|155.63|6.17 8.73 10.1 11.3 12.5 14.2 14.8 15.9 18.2 19.4 21.0 22.0 24.3 26.9 29.8 34.2 43.9 90.0 216.4 383.9|Mismatch-repair deficient; about 11x the MSS median.
adult|bladder|Bladder|409|1.93|3.07|5.77|10.40|16.87|0.90 1.63 2.10 2.53 2.90 3.33 3.75 4.33 4.91 5.59 6.05 6.87 7.63 8.43 9.72 11.1 12.8 14.3 20.0 28.9|
adult|luad|Lung adenocarcinoma|561|1.33|2.83|6.73|13.70|23.07|0.67 1.13 1.63 2.07 2.53 3.17 3.70 4.27 5.03 6.27 7.13 8.20 9.27 10.8 12.7 14.6 16.7 20.2 26.5 41.2|Very wide spread: includes both smokers and never-smokers; smokers’ lung cancers carry about 10x more mutations (Vogelstein et al. 2013).
adult|lusc|Lung squamous-cell|469|3.76|5.60|7.93|11.33|17.23|1.67 3.30 4.20 4.96 5.40 5.85 6.20 6.67 7.13 7.61 8.17 8.90 9.65 10.5 11.1 11.8 12.7 15.1 19.8 30.5|Strongly tied to smoking.
adult|skcm|Melanoma (skin)|440|2.52|7.04|14.88|31.39|54.30|0.77 2.00 3.49 5.00 6.31 7.65 9.26 10.7 12.3 13.7 15.7 18.2 20.8 23.3 28.2 32.7 40.8 50.3 63.6 103.1|Sunlight’s signature dominates; the highest single tumor in these data lies above 1,000 per megabase, beyond the axis.
`;
const DATA = RAW.trim().split('\n').map((ln, order) => {
  const [group, id, label, n, p10, p25, median, p75, p90, dots, note] = ln.split('|');
  return { order, group, id, label, n: Number(n), p10: +p10, p25: +p25, median: +median, p75: +p75, p90: +p90,
    dots: dots.split(' ').map(Number), note: (note || '').replace(/(\d)x\b/g, '$1×') || null };
});
const BY = Object.fromEntries(DATA.map((d) => [d.id, d]));
const DEFAULT_IDS = new Set(['ball', 'medullo', 'thyroid', 'uveal', 'pancreas', 'breast', 'crc', 'crcmsi', 'bladder', 'luad', 'lusc', 'skcm']);
const SORTED = [...DATA].sort((a, b) => b.median - a.median || a.order - b.order).map((d) => d.id);
const FLOOR = 0.03;
// Dot strength: the subject rows' dots solid, the context rows' a little open, so that where they pile up they darken.
const OP = { subj: 0.95, ctx: 0.75 };

// ------------------------------------------------------------------ words
// The source line on the plate; how the data were chosen and counted is the figure's caption (draft).
const SOURCE = 'Data: TCGA PanCancer Atlas (adults) and Gröbner et al., Nature 2018 (children and young adults), via cBioPortal.';
const SRC_ADULT = 'TCGA PanCancer Atlas (Hoadley et al., Cell 2018; MC3 mutation calls) via cBioPortal';
const SRC_CHILD = 'Gröbner et al., Nature 2018 (primary tumors) via cBioPortal';
const SRC_MSI = 'TCGA PanCancer Atlas via cBioPortal; MSI-high = MANTIS score above 0.4 (Bonneville et al. 2017)';
const UNIT = 'Protein-changing mutations per million DNA bases (a megabase). Each dot = 5% of a row’s tumors.';
const SCALE_NOTE = 'Log scale: each labeled gridline is 10 times the last.';
const HINT = 'Hover over or tap any row to see its numbers.';
const KEY = [
  { shape: 'filled', text: 'adult cancer' },
  { shape: 'hollow', text: 'cancer of children or young adults' },
  { shape: 'diamond', text: 'mismatch-repair deficient (MSI-high)' },
  { shape: 'median', text: 'median' },
];
// The one line each state's picture states (the captions carry the story).
const FINDINGS = [
  'Mutation counts differ more than 1,000-fold between tumors',
  'Where repair works, sunlight and tobacco smoke drive the highest counts',
  'Broken mismatch repair multiplies the count about tenfold',
];
const FINDING_GROUP = 'Childhood cancers carry the fewest mutations of all';
const FINDING_NO_MSI = 'Without the MSI-high rows, melanoma and lung cancers lead';

// The rows each step is about (subject: first series ink), and the row its readout shows by default.
const STEP_SUBJ = [['skcm', 'lusc', 'ball', 'medullo'], ['skcm', 'uveal', 'luad', 'lusc']];
const FEATURE = ['ball', 'uveal', 'crcmsi'];
const TAGS = { skcm: { kind: 'sun', text: 'sunlight' }, luad: { kind: 'smoke', text: 'tobacco smoke', short: 'tobacco' }, lusc: { kind: 'smoke', text: 'tobacco smoke', short: 'tobacco' } };

// ------------------------------------------------------------------ layouts
// "…All" are the same widths with all 29 rows; pick() chooses them while "Show all 29" is on.
const LAYOUTS = {
  desktop: { w: 1152, h: 750 },
  tablet: { w: 600, h: 952 },
  compact: { w: 328, h: 1048 },
  desktopAll: { w: 1152, h: 1200 },
  tabletAll: { w: 600, h: 1482 },
  compactAll: { w: 328, h: 1514 },
};
const BASE = { desktop: LAYOUTS.desktop, tablet: LAYOUTS.tablet, compact: LAYOUTS.compact };
// m: margin. above: names on a line above their strip (else right-aligned left of it). px0–px1: the plot.
// valX: right edge of the median values. rowH/allH: a row's height (12 rows / all 29). stripY: the strip's
// centre in its row; nameY: the name's baseline (names above). panel: the readout column (desktop);
// read: the readout under the plot (cols: two columns).
const GEO = {
  desktop: { m: 36, above: false, headY: 50, headW: 740, headLines: 1, nameX: 286, px0: 304, px1: 704, valX: 758,
    rowH: 32, allH: 28, headerH: 30, r: 3.5, dodge: 3.2, tickH: 9, panel: { x: 812, w: 304 } },
  tablet: { m: 20, above: true, headY: 40, headW: 560, headLines: 1, px0: 32, px1: 514, valX: 580,
    rowH: 35, allH: 32, headerH: 26, nameY: 14, stripY: 24, r: 3.3, dodge: 2.8, tickH: 8, read: { cols: true } },
  compact: { m: 14, above: true, headY: 32, headW: 300, headLines: 2, px0: 18, px1: 268, valX: 314,
    rowH: 32, allH: 28, headerH: 24, nameY: 13, stripY: 23, r: 2.9, dodge: 2.2, tickH: 7.5, read: { cols: false } },
};

const CSS = `
[data-figure="${ID}"] .tmb-tools { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 18px; }
[data-figure="${ID}"] .tmb-more { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 18px; }
[data-figure="${ID}"] .tmb-more.is-off { visibility: hidden; }
[data-figure="${ID}"] svg .tmb-tick { font-size: 14px; }
[data-figure="${ID}"] svg .ck-row.is-selected .ck-row__label.fk-halo { stroke: var(--ck-band); }
[data-figure="${ID}"] svg .ck-row.is-selected .ck-row__label, [data-figure="${ID}"] svg .ck-row.is-selected .tmb-val { fill: var(--ck-ink) !important; font-weight: 650; }
[data-figure="${ID}"] svg .tmb-val { font-size: 14px; }
[data-figure="${ID}"] .tmb-hint { flex: 1 1 100%; margin: 0; font: 450 13px/1.4 var(--font-ui); color: var(--ink-3); }
`;
function injectCSS() {
  if (document.getElementById(`${ID}-css`)) return;
  const s = document.createElement('style');
  s.id = `${ID}-css`;
  s.textContent = CSS;
  document.head.append(s);
}

const s3 = (v) => fmt.sig(v);
const srcFor = (d) => (d.group === 'child' ? SRC_CHILD : d.group === 'msi' || d.id === 'crc' || d.id === 'endo' ? SRC_MSI : SRC_ADULT);

export default async function mount(fig, ctx) {
  injectCSS();
  const { gsap } = ctx;
  const view = { all: false, sort: 'median', msi: true };
  let G = GEO.desktop;
  let rowH = G.rowH;
  let el = {};            // everything the steps animate (refilled by draw)
  let stepper = null;
  let st = null;
  let step = -1;
  let selected = null;    // the row the reader picked (pinned or previewed)
  let pending = null;     // the stepper rebuild that follows a sort or filter move
  let moving = [];        // that move's tweens
  function settleMove() {
    if (!pending) return;
    pending.kill(); pending = null;
    for (const t of moving) t.kill();
    moving = [];
    F.setAlpha([el.ann, el.dropsG, el.headG], 1);
  }
  const hint = ctx.h('p', { class: 'tmb-hint', text: HINT });   // narrow layouts: under the stage (desktop: in the plate)

  // ---------------------------------------------------------------- layout maths
  const inView = (id, v = view) => (v.all || DEFAULT_IDS.has(id)) && (v.msi || BY[id].group !== 'msi');
  const shown = () => SORTED.filter((id) => view.all || DEFAULT_IDS.has(id));
  /** Row tops for a view. Hidden rows collapse onto a visible neighbour (so they can fade in among them). */
  function layout(v) {
    const order = v.sort === 'group'
      ? [...SORTED.filter((id) => BY[id].group !== 'child'), ...SORTED.filter((id) => BY[id].group === 'child')]
      : SORTED;
    const vis = order.filter((id) => inView(id, v));
    const pos = {};
    const heads = {};
    const total = shown().length * rowH + 2 * G.headerH;
    if (v.sort === 'group') {
      let y = el.top;
      heads.adult = y; y += G.headerH;
      for (const id of vis.filter((q) => BY[q].group !== 'child')) { pos[id] = y; y += rowH; }
      heads.child = y; y += G.headerH;
      for (const id of vis.filter((q) => BY[q].group === 'child')) { pos[id] = y; y += rowH; }
    } else {
      const sp = total / Math.max(1, vis.length);
      vis.forEach((id, k) => { pos[id] = el.top + k * sp + (sp - rowH) / 2; });
    }
    order.forEach((id, k) => {
      if (pos[id] != null) return;
      const below = order.slice(k + 1).find((o) => pos[o] != null && inView(o, v));
      const above = [...order.slice(0, k)].reverse().find((o) => pos[o] != null && inView(o, v));
      pos[id] = pos[below ?? above] ?? el.top;
    });
    return { pos, vis: new Set(vis), heads, bottom: el.top + total };
  }
  const stripAt = (pos, id) => pos[id] + (G.above ? G.stripY : rowH / 2);
  const pairs = (v = view) => (v.msi ? (v.all ? [['crc', 'crcmsi'], ['endo', 'endomsi']] : [['crc', 'crcmsi']]) : []);
  // After step 3 the reader's sort and filter change what the state is about, and so its subject.
  const CHILD = SORTED.filter((id) => BY[id].group === 'child');
  const LEAD = ['skcm', 'lusc', 'luad'];
  const brackets3 = (v = view) => v.msi && v.sort !== 'group';
  function subjectsFor(i, v = view) {
    if (i < 2) return STEP_SUBJ[i];
    if (v.sort === 'group') return CHILD;
    return v.msi ? pairs(v).flat() : LEAD;
  }
  function featureFor(i) {
    if (i < 2) return FEATURE[Math.max(0, i)];
    if (view.sort === 'group') return 'ball';
    return view.msi ? 'crcmsi' : 'skcm';
  }
  function findingFor(i) {
    if (i < 2) return FINDINGS[Math.max(0, i)];
    if (view.sort === 'group') return FINDING_GROUP;
    return view.msi ? FINDINGS[2] : FINDING_NO_MSI;
  }

  // ---------------------------------------------------------------- small glyphs
  function keyGlyph(p, shape, x, y) {
    const k = F.g(p, { transform: `translate(${F.fx(x)} ${F.fx(y)})` });
    if (shape === 'filled') F.el('circle', { r: 4, style: `fill:${C.ink2}` }, k);
    else if (shape === 'hollow') F.el('circle', { r: 3.6, style: `fill:none;stroke:${C.ink2};stroke-width:1.4` }, k);
    else if (shape === 'diamond') F.el('path', { d: 'M0,-5L5,0L0,5L-5,0Z', style: `fill:${C.ink2}` }, k);
    else F.el('line', { x1: 0, x2: 0, y1: -7, y2: 7, style: `stroke:${C.ink};stroke-width:2.4` }, k);
    return k;
  }
  function rangeGlyph(p, kind, x, y, w = 22) {
    const k = F.g(p);
    if (kind === 'half') F.el('line', { x1: x, x2: x + w, y1: y, y2: y, style: `stroke:${C.ink2};stroke-width:4` }, k);
    else {
      F.el('line', { x1: x, x2: x + w, y1: y, y2: y, style: `stroke:${C.ink2};stroke-width:1.4` }, k);
      F.el('path', { d: `M${x},${y - 3.5}V${y + 3.5}M${x + w},${y - 3.5}V${y + 3.5}`, style: `stroke:${C.ink2};stroke-width:1.4;fill:none` }, k);
    }
    return k;
  }
  function tagGlyph(p, kind, x, y) {
    const s = F.g(p, { transform: `translate(${F.fx(x)} ${F.fx(y)})`, style: `stroke:${C.ink2};fill:none;stroke-width:1.3;stroke-linecap:round;stroke-linejoin:round` });
    if (kind === 'sun') {
      F.el('circle', { r: 3.2 }, s);
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4;
        F.el('line', { x1: Math.cos(a) * 5.4, y1: Math.sin(a) * 5.4, x2: Math.cos(a) * 7.4, y2: Math.sin(a) * 7.4 }, s);
      }
    } else {
      F.el('rect', { x: -8, y: 0.5, width: 13, height: 4, rx: 1 }, s);
      F.el('rect', { x: -8, y: 0.5, width: 4, height: 4, rx: 1, style: `fill:${C.ink2}` }, s);
      F.el('path', { d: 'M4,-1.5c2,-1.6 -1.2,-2.8 0.6,-4.6c1.2,-1.2 0.4,-2.2 -0.4,-3' }, s);
    }
    return s;
  }
  const textW = (t, fallback = 7) => { let w = 0; try { w = t.getComputedTextLength(); } catch { /* not rendered */ } return w || t.textContent.length * fallback; };

  // ---------------------------------------------------------------- draw
  function draw(root, L) {
    const base = L.name.replace('All', '');
    G = GEO[base];
    rowH = view.all ? G.allH : G.rowH;
    const wide = !!G.panel;
    hint.style.display = wide ? 'none' : '';
    const W = L.w;
    const ck = chartRoot(root, { plate: true });
    const cs = getComputedStyle(ck);
    const ink = (name, fb) => cs.getPropertyValue(name).trim() || fb;
    const INKS = { subj: ink('--ck-1', ink('--chart-1', '')), ctx: ink('--ck-context', ink('--chart-context', '')), name: F.INK.type, name2: F.INK.type2 };
    if (G.above) root.style.setProperty('--ck-row-fs', base === 'compact' ? '14px' : '15px'); else root.style.removeProperty('--ck-row-fs');

    // The finding, the unit, the key of mark shapes.
    const head = headline(ck, { x: G.m, y: G.headY, w: G.headW, text: findingFor(step), unit: UNIT, lines: G.headLines });
    const keyW = (wide ? G.valX : W - G.m) - G.m;
    let kx = G.m; let ky = head.bottom + 27;
    const keyG = F.g(ck, { class: 'tmb-key' });
    for (const it of KEY) {
      const t = F.text(keyG, 0, ky, it.text, 'fk-gloss', { fill: F.INK.type2 });
      const w = 18 + textW(t, 6.4);
      if (kx > G.m && kx + w > G.m + keyW) { kx = G.m; ky += 20; }
      keyGlyph(keyG, it.shape, kx + 5, ky - 4.5);
      t.setAttribute('x', F.fx(kx + 16));
      t.setAttribute('y', F.fx(ky));
      kx += w + 20;
    }

    // The scale: tick labels on top, gridlines down the plot.
    const tickY = ky + (G.above ? 32 : 36);
    const gridTop = tickY + 9;
    const band1 = gridTop + 20;            // the comparison band: two lines of a label over its bracket
    const band2 = band1 + 30;
    el.top = band2 + 22;
    const lay = layout({ ...view, sort: 'median', msi: true });
    const axisY = lay.bottom + 6;
    const x = scale({ type: 'log', domain: [FLOOR, 1000], range: [G.px0, G.px1] });
    const X = (v) => x(Math.max(FLOOR, v));
    const ticks = x.ticks([1, 3]);
    const pow10 = [0.1, 1, 10, 100, 1000];
    const labelled = (v) => pow10.some((p) => Math.abs(p - v) < 1e-9) || (v === FLOOR && !G.above) || (v === FLOOR && base === 'tablet');
    const tickFmt = (v) => (v === FLOOR ? '≤0.03' : fmt.num(v, { digits: v < 1 ? 1 : 0 }));
    axis(ck, { scale: x, orient: 'top', at: gridTop, ticks, labels: labelled, format: tickFmt, grid: [gridTop, axisY], line: false, tickSize: 0,
      labelOffset: 9, labelClass: 'fk-gloss fk-num tmb-tick' });
    F.el('line', { class: 'ck-axis', x1: G.px0, x2: G.px1, y1: axisY, y2: axisY }, ck);
    let noteY = axisY + 22;
    if (view.all) {
      axis(ck, { scale: x, orient: 'bottom', at: axisY, ticks, labels: labelled, format: tickFmt, line: false, tickSize: 0, labelOffset: 20, labelClass: 'fk-gloss fk-num tmb-tick' });
      noteY = axisY + 44;
    }
    const scaleNote = textBlock(ck, { x: G.above ? G.m : G.px1, y: noteY, w: G.above ? W - 2 * G.m : 460, text: SCALE_NOTE, className: 'fk-note', fill: F.INK.type3, anchor: G.above ? 'start' : 'end', lh: 16 });
    // the values' column head; on the phone it sits level with the brackets, clear of their labels' line
    F.text(ck, G.valX, band2 + (base === 'compact' ? 16 : 0), 'Median', 'fk-caps', { anchor: 'end', fill: F.INK.type2 });

    // Drops from the brackets to their medians: under the rows, so the marks stay on top.
    const dropsG = F.g(ck, { class: 'tmb-drops' });
    // Group headers ("Children / adults" sort).
    const headG = F.g(ck, { class: 'tmb-heads' });
    const heads = {
      adult: F.text(headG, G.m, 0, 'Adults', 'fk-caps fk-halo', { fill: F.INK.type2 }),
      child: F.text(headG, G.m, 0, 'Children and young adults', 'fk-caps fk-halo', { fill: F.INK.type2 }),
    };

    // Rows.
    const bandX0 = G.m - 8;
    const bandX1 = (wide ? G.valX : W - G.m) + 8;
    const ids = shown();
    const R = rows(ck, {
      items: ids.map((id) => BY[id]),
      x0: bandX0, x1: bandX1, top: el.top, rowH, labelW: G.above ? 40 : G.nameX - bandX0 + 12,
      label: (d) => d.label,
      labelClass: () => 'fk-halo',
      ariaLabel: (d) => `${d.label}: median ${s3(d.median)} mutations per megabase, ${fmt.num(d.n)} tumors`,
      name: 'Cancer types',
      selectable: (d) => inView(d.id),
      hoverSelects: 'preview',
      onSelect: (d) => select(d?.id ?? null, { fromRows: true }),
    });

    const recs = {};
    for (const r of R.rows) {
      const d = r.item;
      const rec = { d, row: r };
      if (G.above) {
        r.label.classList.remove('t-end');
        r.label.setAttribute('x', G.m);
        r.label.setAttribute('y', G.nameY);
        r.label.removeAttribute('dy');
      }
      const sy = G.above ? G.stripY - rowH / 2 : 0;
      const host = F.g(r.content, { transform: `translate(0 ${sy})` });
      rec.host = host;
      rec.range = F.g(host, { class: 'tmb-range' });
      rec.marks = F.g(host, { class: 'tmb-marks', style: `color:${INKS.ctx};--tmb-op:${OP.ctx}` });
      // 20 quantile dots; exact duplicates are dodged vertically so every 5% stays visible.
      const seen = new Map();
      const rr = G.r;
      let low = 0;
      for (const v of d.dots) {
        const k = Math.max(FLOOR, v).toFixed(3);
        const n = seen.get(k) || 0;
        seen.set(k, n + 1);
        const dy = n === 0 ? 0 : (n % 2 ? -1 : 1) * Math.ceil(n / 2) * G.dodge;
        low = Math.max(low, dy);
        const cx = X(v);
        if (d.group === 'msi') F.el('path', { d: `M${F.fx(cx)},${F.fx(dy - rr * 1.3)}L${F.fx(cx + rr * 1.3)},${F.fx(dy)}L${F.fx(cx)},${F.fx(dy + rr * 1.3)}L${F.fx(cx - rr * 1.3)},${F.fx(dy)}Z`, style: 'fill:currentColor;fill-opacity:var(--tmb-op)' }, rec.marks);
        else if (d.group === 'child') F.el('circle', { cx, cy: dy, r: rr - 0.3, style: 'fill:none;stroke:currentColor;stroke-width:1.3' }, rec.marks);
        else F.el('circle', { cx, cy: dy, r: rr, style: 'fill:currentColor;fill-opacity:var(--tmb-op)' }, rec.marks);
      }
      // the readout's range line runs under the strip, clear of the lowest dodged dot; where the next row's
      // name leaves no room for it there (names above their strips), it runs behind the dots
      const below = Math.max(low + rr + 4.5, G.r * (d.group === 'msi' ? 1.3 : 1) + 5.5);
      const room = G.above ? rowH - G.stripY + G.nameY - 13 : rowH - rr - G.dodge * 2 - 4;
      rec.rangeY = below <= room ? below : 0;
      const mx = X(d.median);
      F.el('line', { x1: mx, x2: mx, y1: -G.tickH, y2: G.tickH, style: `stroke:${F.INK.plate};stroke-width:5;stroke-linecap:butt` }, rec.marks);
      F.el('line', { x1: mx, x2: mx, y1: -G.tickH, y2: G.tickH, style: 'stroke:currentColor;stroke-width:2.6;stroke-linecap:butt' }, rec.marks);
      rec.val = F.text(host, G.valX, 5, s3(d.median), 'ck-val tmb-val', { anchor: 'end', fill: INKS.name2 });
      // the step-2 tags: right of the strip where the plot has room, else at the end of the name line above it
      const tg = TAGS[d.id];
      if (tg) {
        rec.tag = F.g(host, { class: 'tmb-tag' });
        const tx = X(d.dots[19]) + 22;
        const t = F.text(rec.tag, tx + 12, 4.5, tg.text, 'fk-gloss fk-halo', { fill: F.INK.type2 });
        if (tx + 12 + textW(t) <= G.px1 + 6) tagGlyph(rec.tag, tg.kind, tx, -0.5);
        else {
          const ty = G.nameY - G.stripY;
          t.setAttribute('x', F.fx(G.valX)); t.setAttribute('y', F.fx(ty)); t.setAttribute('text-anchor', 'end');
          tagGlyph(rec.tag, tg.kind, G.valX - textW(t) - 12, ty - 4.5);
        }
      }
      recs[d.id] = rec;
    }

    // The comparison band: brackets between medians, labels over them, drops to the rows.
    const ann = F.g(ck, { class: 'tmb-ann' });
    const lo = Math.min(...ids.map((id) => BY[id].dots[0]));
    const hi = Math.max(...ids.map((id) => BY[id].dots[19]));
    const bracket = (xa, xb, yL, text, { cls = 'ck-val is-strong', weight = 1.6 } = {}) => {
      const grp = F.g(ann);
      const yB = yL + 8;
      const path = F.el('path', { d: `M${F.fx(xa)},${F.fx(yB + 6)}V${F.fx(yB)}H${F.fx(xb)}V${F.fx(yB + 6)}`, style: `fill:none;stroke:${C.ink};stroke-width:${weight};stroke-linejoin:round` }, grp);
      const t = F.text(grp, 0, yL, text, `${cls} fk-halo`, { anchor: 'middle' });
      const tw = textW(t);
      const minX = G.px0 + tw / 2 - (G.above ? G.px0 - G.m : 0);
      const maxX = G.px1 - tw / 2;
      t.setAttribute('x', F.fx(Math.max(minX, Math.min(maxX, (xa + xb) / 2))));
      return { grp, path, text: t, xa, xb, yB };
    };
    const A = {
      wide: bracket(X(lo), X(hi), band1, 'more than 1,000-fold between individual tumors', { cls: 'fk-gloss', weight: 1.1 }),
      typ: bracket(X(BY.ball.median), X(BY.skcm.median), band2, base === 'compact' ? 'about 150-fold, B-ALL to skin melanoma' : 'about 150-fold, childhood leukemia to skin melanoma'),
      sun: bracket(X(BY.uveal.median), X(BY.skcm.median), band2, 'about 37-fold'),
      crc: bracket(X(BY.crc.median), X(BY.crcmsi.median), band2, view.all ? 'colorectal: about 11-fold' : 'about 11-fold'),
      endo: view.all ? bracket(X(BY.endo.median), X(BY.endomsi.median), band1, 'endometrium: about 11-fold') : null,
    };
    // what a bracket compares, on the line above it
    const bandNote = (text, b) => {
      const t = F.text(ann, 0, band1, text, 'fk-gloss fk-halo', { anchor: 'middle', fill: F.INK.type2 });
      const tw = textW(t);
      t.setAttribute('x', F.fx(Math.max(G.m + tw / 2, Math.min(G.px1 - tw / 2, (b.xa + b.xb) / 2))));
      return t;
    };
    A.sunNote = bandNote('same cell type — sunlight makes the difference', A.sun);
    A.crcNote = view.all ? null : bandNote('colorectal tumors: repair broken against intact', A.crc);
    for (const k of ['typ', 'sun', 'crc', 'endo']) {
      if (!A[k]) continue;
      A[k].drops = F.el('path', { fill: 'none', style: `stroke:${C.ink2};stroke-width:1;stroke-dasharray:1.5 3` }, dropsG);
    }

    // The readout: the right column on the desktop, under the plot on narrower layouts.
    let readBox; let srcY;
    if (wide) {
      const px = G.panel.x;
      F.el('line', { x1: px - 26, x2: px - 26, y1: gridTop, y2: axisY, stroke: F.INK.frame, 'stroke-width': 1 }, ck);
      readBox = { x: px, y: 0, w: G.panel.w, cols: false, top: tickY + 40, bottom: axisY };
      F.text(ck, px, tickY, HINT, 'fk-note', { fill: F.INK.type3 });
      srcY = scaleNote.bottom + 34;
    } else {
      readBox = { x: G.m, y: scaleNote.bottom + 36, w: W - 2 * G.m, cols: G.read.cols };
    }
    const read = F.g(ck, { class: 'tmb-read' });
    el = { ...el, read, readBox };
    if (!wide) {
      // reserve the tallest readout of the rows shown, so the foot never moves when another row is read out
      let low = readBox.y;
      for (const id of ids) low = Math.max(low, drawReadout(BY[id]));
      read.replaceChildren();
      srcY = low + 32;
    }
    sourceLine(ck, { x: G.m, y: srcY, w: (wide ? G.valX : W - G.m) - G.m, text: SOURCE });   // the layouts' h end ~26 below it

    el = { ...el, root, ck, x, X, R, recs, A, heads, head, read, readBox, INKS, ann, dropsG, headG, axisY };
    if (selected && inView(selected)) R.select(selected, { silent: true });
    else selected = null;
    showReadout();
  }

  // ---------------------------------------------------------------- the readout of one row
  function drawRange(id) {
    for (const rec of Object.values(el.recs)) rec.range.replaceChildren();
    if (!id || !el.recs[id]) return;
    const { d, range, rangeY: y } = el.recs[id];
    F.el('line', { x1: el.X(d.p10), x2: el.X(d.p90), y1: y, y2: y, style: `stroke:${C.ink2};stroke-width:1.4` }, range);
    F.el('path', { d: `M${F.fx(el.X(d.p10))},${y - 3.5}V${y + 3.5}M${F.fx(el.X(d.p90))},${y - 3.5}V${y + 3.5}`, style: `stroke:${C.ink2};stroke-width:1.4;fill:none` }, range);
    F.el('line', { x1: el.X(d.p25), x2: el.X(d.p75), y1: y, y2: y, style: `stroke:${C.ink2};stroke-width:4` }, range);
  }
  function drawReadout(d) {
    const p = el.read;
    p.replaceChildren();
    const { x, y, w, cols } = el.readBox;
    const colW = cols ? (w - 24) / 2 : w;
    const tight = !G.panel;
    let yy = y;
    yy = textBlock(p, { x, y: yy, w: colW, text: d.label, className: 'fk-head', lh: 21 }).bottom + (tight ? 42 : 46);
    const big = F.text(p, x, yy, s3(d.median), 'fk-read');
    const bw = textW(big, 22);
    F.text(p, x + bw + 12, yy - 17, 'median, per megabase', 'fk-name');
    F.text(p, x + bw + 12, yy, `${fmt.num(d.n)} tumors analyzed`, 'fk-gloss', { fill: F.INK.type2 });
    yy += tight ? 28 : 32;
    rangeGlyph(p, 'half', x, yy - 4.5);
    F.text(p, x + 32, yy, [['Middle half of tumors: ', null, F.INK.type2], [`${s3(d.p25)}–${s3(d.p75)}`, 'fk-num']], 'fk-gloss');
    yy += 21;
    rangeGlyph(p, 'p80', x, yy - 4.5);
    F.text(p, x + 32, yy, [['80% of tumors between ', null, F.INK.type2], [`${s3(d.p10)} and ${s3(d.p90)}`, 'fk-num']], 'fk-gloss');
    let x2 = x; let y2 = yy + (tight ? 28 : 32);
    if (cols) { x2 = x + colW + 24; y2 = y; }
    if (d.note) y2 = textBlock(p, { x: x2, y: y2, w: colW, text: d.note, className: 'fk-gloss', lh: 17 }).bottom + (tight ? 24 : 28);
    const srcB = sourceLine(p, { x: x2, y: y2, w: colW, text: `Source: ${srcFor(d)}. Counts of protein-changing mutations, not neoantigens.` });
    return Math.max(yy, srcB.bottom);
  }
  function showReadout() {
    const id = selected && inView(selected) ? selected : featureFor(step);
    const low = drawReadout(BY[id]);
    drawRange(id);
    // On the desktop the readout stands beside its row: its name level with the row's, inside the column.
    const b = el.readBox;
    if (b.top != null) {
      const base = el.R.yOf(id) + rowH / 2 + 5;
      const lowest = b.bottom - (low - b.y);
      el.read.setAttribute('transform', `translate(0 ${F.fx(Math.max(b.top, Math.min(lowest, base)))})`);
    }
  }
  function select(id, { fromRows = false } = {}) {
    if (id === selected && fromRows) return;
    selected = id;
    if (!fromRows) el.R.select(id, { silent: true });
    showReadout();
    if (id && el.R.selected === id) {
      const d = BY[id];
      ctx.announce(`${d.label}: median ${s3(d.median)} per megabase; middle half of tumors ${s3(d.p25)} to ${s3(d.p75)}; ${fmt.num(d.n)} tumors.${d.note ? ` ${d.note}` : ''}`);
    }
  }

  // ---------------------------------------------------------------- controls (under the stage)
  const tools = ctx.h('div', { class: 'tmb-tools' });
  const more = ctx.h('div', { class: 'tmb-more is-off' });
  ctx.controls.append(tools);
  const allBtn = ctx.ui.button({ label: 'Show all 29', icon: 'chevronDown', small: true, parent: tools, onClick: () => setView({ all: !view.all }) });
  allBtn.el.setAttribute('aria-pressed', 'false');
  tools.append(more);
  const sortCtl = ctx.ui.segmented({
    label: 'Sort', parent: more, value: 'median',
    options: [{ value: 'median', label: 'By median' }, { value: 'group', label: 'Children / adults' }],
    onChange: (v) => setView({ sort: v }),
  });
  // Stable ids (ctx.ui ids come from a page-wide counter that depends on load order).
  { const lab = sortCtl.el.querySelector('.segmented__label'); lab.id = `${ID}-sort-label`; sortCtl.el.querySelector('[role="radiogroup"]').setAttribute('aria-labelledby', lab.id); }
  const msiCtl = ctx.ui.toggle({ label: 'Show MSI-high rows', checked: true, parent: more, onChange: (on) => setView({ msi: on }) });
  tools.append(hint);

  // ---------------------------------------------------------------- view changes (outside the stepper)
  function setView(patch) {
    settleMove();
    if ('all' in patch) {
      Object.assign(view, patch);
      allBtn.label = view.all ? 'Show fewer' : 'Show all 29';
      allBtn.el.setAttribute('aria-pressed', String(view.all));
      allBtn.el.querySelector('svg')?.style.setProperty('transform', view.all ? 'rotate(180deg)' : '');
      const before = new Set(Object.keys(el.recs));
      st.redraw();                                  // the taller (or shorter) layout; onLayout rebuilds the stepper
      ctx.announce(view.all ? 'Showing all 29 kinds of cancer' : 'Showing 12 kinds of cancer');
      if (ctx.reducedMotion || !ctx.visible) return;
      const fresh = Object.values(el.recs).filter((rec) => !before.has(rec.d.id) && inView(rec.d.id)).flatMap((rec) => [rec.row.content, rec.row.label]);
      if (fresh.length) gsap.fromTo(fresh, { opacity: 0 }, { opacity: 1, duration: F.DUR.move, ease: F.EASE.fade, stagger: 0.02, clearProps: 'opacity' });
      return;
    }
    Object.assign(view, patch);
    if (selected && !inView(selected)) { selected = null; el.R.select(null, { silent: true }); }
    el.head.set(findingFor(step));
    if (ctx.reducedMotion || !ctx.visible) { stepper.rebuild(); showReadout(); return; }
    // Move to the new arrangement by hand, then rebuild the stepper on it once the move ends (its end state is
    // the same). The comparison band, its drops and the group headers fade out and back as whole groups, which
    // the stepper never animates.
    const groups = [el.ann, el.dropsG, el.headG];
    moving = [gsap.to(groups, { opacity: 0, duration: F.DUR.quick, ease: F.EASE.fade, overwrite: 'auto' })];
    const l3 = layout(view);
    const subj = subjectsFor(2);
    for (const rec of Object.values(el.recs)) {
      const id = rec.d.id;
      moving.push(
        gsap.to(rec.row.g, { y: l3.pos[id], opacity: l3.vis.has(id) ? 1 : 0, duration: F.DUR.move, ease: F.EASE.move, overwrite: 'auto' }),
        gsap.to(rec.marks, { color: subj.includes(id) ? el.INKS.subj : el.INKS.ctx, '--tmb-op': subj.includes(id) ? OP.subj : OP.ctx, duration: F.DUR.fade, ease: F.EASE.fade, overwrite: 'auto' }),
        gsap.to([rec.row.label, rec.val], { fill: subj.includes(id) ? el.INKS.name : el.INKS.name2, duration: F.DUR.fade, ease: F.EASE.fade, overwrite: 'auto' }));
    }
    pending = gsap.delayedCall(F.DUR.move + 0.05, () => {
      pending = null; moving = [];
      stepper.rebuild();
      showReadout();
      gsap.to(groups, { opacity: 1, duration: F.DUR.fade, ease: F.EASE.fade, overwrite: 'auto' });
    });
  }

  // ---------------------------------------------------------------- step states
  function layoutDrops() {
    const p1 = layout({ ...view, sort: 'median', msi: true });
    const p3 = layout(view);
    // A drop passes behind the label and the bracket of a lower bracket shown with it: it stops short of them.
    const boxesOf = (b) => {
      if (!b) return [];
      let t = null;
      try { t = b.text.getBBox(); } catch { /* not rendered */ }
      const out = [[b.xa - 3, b.xb + 3, b.yB - 4, b.yB + 4]];
      if (t) out.push([t.x - 4, t.x + t.width + 4, t.y - 3, t.y + t.height + 2]);
      return out;
    };
    const run = (x, y0, y1, boxes) => {
      let d = ''; let y = y0;
      for (const [bx0, bx1, by0, by1] of boxes.filter((q) => x > q[0] && x < q[1] && q[3] > y0 && q[2] < y1).sort((a, b) => a[2] - b[2])) {
        if (by0 > y) d += `M${F.fx(x)},${F.fx(y)}V${F.fx(by0)}`;
        y = Math.max(y, by1);
      }
      if (y1 > y) d += `M${F.fx(x)},${F.fx(y)}V${F.fx(y1)}`;
      return d;
    };
    // names above their strips (narrow layouts): a drop breaks round each name it would cross
    const nameBoxes = (pos, vis) => (G.above ? el.R.rows.filter((r) => vis.has(r.item.id))
      .map((r) => [G.m - 3, G.m + textW(r.label) + 4, pos[r.item.id] + G.nameY - 15, pos[r.item.id] + G.nameY + 5]) : []);
    const drop = (a, lay, ids, under = null) => {
      if (!a) return;
      const { pos } = lay;
      const top = a.yB + 6;
      const boxes = [...boxesOf(under), ...nameBoxes(pos, lay.vis)];
      const [ia, ib] = ids;
      a.drops.setAttribute('d', run(a.xa, top, stripAt(pos, ia) - G.tickH - 2, boxes) + run(a.xb, top, stripAt(pos, ib) - G.tickH - 2, boxes));
    };
    drop(el.A.typ, p1, ['ball', 'skcm']);
    drop(el.A.sun, p1, ['uveal', 'skcm']);
    drop(el.A.crc, p3, ['crc', 'crcmsi']);
    drop(el.A.endo, p3, ['endo', 'endomsi'], el.A.crc);
    const l3 = layout(view);
    for (const k of ['adult', 'child']) el.heads[k].setAttribute('y', F.fx((l3.heads[k] ?? el.top) + G.headerH / 2 + 5));
  }
  const annOf = (k) => (el.A[k] ? [el.A[k].grp, el.A[k].drops] : []);
  function reset() {
    const { recs, A, heads, INKS } = el;
    layoutDrops();
    const l1 = layout({ ...view, sort: 'median', msi: true });
    el.R.place((r) => l1.pos[r.id]);
    for (const rec of Object.values(recs)) {
      gsap.set(rec.row.g, { opacity: l1.vis.has(rec.d.id) ? 1 : 0 });
      gsap.set(rec.marks, { color: INKS.ctx, '--tmb-op': OP.ctx });
      gsap.set([rec.row.label, rec.val], { fill: INKS.name2 });
      if (rec.tag) F.setAlpha(rec.tag, 0);
    }
    for (const k of ['wide', 'typ', 'sun', 'crc', 'endo']) if (A[k]) { F.setAlpha(annOf(k), 0); gsap.set(A[k].path, { drawSVG: '100%' }); }
    F.setAlpha([A.sunNote, A.crcNote], 0);
    F.setAlpha([heads.adult, heads.child], 0);
  }
  function paint(tl, ids, at) {
    const { recs, INKS } = el;
    for (const rec of Object.values(recs)) {
      const on = ids.includes(rec.d.id);
      tl.to(rec.marks, { color: on ? INKS.subj : INKS.ctx, '--tmb-op': on ? OP.subj : OP.ctx, duration: F.DUR.fade, ease: F.EASE.fade }, at);
      tl.to([rec.row.label, rec.val], { fill: on ? INKS.name : INKS.name2, duration: F.DUR.fade, ease: F.EASE.fade }, at);
    }
  }
  const drawBracket = (tl, a, at) => {
    if (!a) return;
    F.fade(tl, [a.grp, a.drops], 1, at, F.DUR.quick);
    tl.fromTo(a.path, { drawSVG: '50% 50%' }, { drawSVG: '0% 100%', duration: 0.7, ease: F.EASE.move }, at);
  };

  const STEPS = [
    { // 1 — the spread: about 150-fold between typical tumors (B-ALL to skin melanoma), more than 1,000-fold between individual ones
      enter(tl) {
        paint(tl, STEP_SUBJ[0], 0);
        drawBracket(tl, el.A.wide, 0.35);
        drawBracket(tl, el.A.typ, 0.75);
      },
    },
    { // 2 — the causes: sunlight (skin against eye melanoma) and tobacco smoke
      enter(tl) {
        F.fade(tl, [...annOf('wide'), ...annOf('typ')], 0, 0, F.DUR.quick);
        paint(tl, STEP_SUBJ[1], 0.1);
        drawBracket(tl, el.A.sun, 0.5);
        F.fade(tl, el.A.sunNote, 1, 0.8);
        ['skcm', 'luad', 'lusc'].forEach((id, k) => { if (el.recs[id]?.tag) F.fade(tl, el.recs[id].tag, 1, 0.6 + k * 0.12); });
      },
    },
    { // 3 — broken mismatch repair: about 11-fold on the colorectal pair (and the endometrial pair in the full view)
      enter(tl) {
        const { recs, heads } = el;
        F.fade(tl, [...annOf('sun'), el.A.sunNote, ...['skcm', 'luad', 'lusc'].map((id) => recs[id]?.tag)], 0, 0, F.DUR.quick);
        paint(tl, subjectsFor(2), 0.1);
        const l1 = layout({ ...view, sort: 'median', msi: true });
        const l3 = layout(view);
        el.R.place((r) => l3.pos[r.id], { tl, at: 0.2, duration: F.DUR.move, ease: F.EASE.move });
        for (const rec of Object.values(recs)) {
          const was = l1.vis.has(rec.d.id);
          const now = l3.vis.has(rec.d.id);
          if (was !== now) tl.to(rec.row.g, { opacity: now ? 1 : 0, duration: F.DUR.fade, ease: F.EASE.fade }, 0.2);
        }
        if (view.sort === 'group') F.fade(tl, [heads.adult, heads.child], 1, 0.7);
        if (brackets3()) {
          drawBracket(tl, el.A.crc, 0.8);
          F.fade(tl, el.A.crcNote, 1, 1.0);
          if (view.all) drawBracket(tl, el.A.endo, 1.1);
        }
      },
    },
  ];

  // ---------------------------------------------------------------- lifecycle
  st = await F.focusStage(ctx, {
    layouts: LAYOUTS,
    pick: (o) => { const b = F.pickLayout(BASE, o); return view.all ? `${b}All` : b; },
    draw,
    onLayout: () => stepper?.rebuild(),
    svg: { interactive: true, label: 'Quantile dot strips: protein-changing mutations per megabase for each kind of cancer, on a log scale. Tab to the rows, use the arrow keys to move and Enter to read a row out.' },
  });

  stepper = ctx.ui.stepper({
    steps: STEPS,
    reset,
    onChange(i) {
      settleMove();
      step = i;
      more.classList.toggle('is-off', i < 2);
      if (i < 2 && (view.sort !== 'median' || !view.msi)) {
        sortCtl.set('median'); msiCtl.set(true);
        view.sort = 'median'; view.msi = true;
        stepper.rebuild();
      }
      el.head.set(findingFor(i));
      if (selected && el.R.selected == null) selected = null;
      showReadout();
    },
  });

  return { destroy() { settleMove(); } };
}
