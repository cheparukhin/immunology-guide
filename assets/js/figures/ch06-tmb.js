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
// between two medians, so a ratio is a length on the log axis; one row always read out (the step's own row until
// the reader picks one): on the desktop in the right column, a line running from the row to its name there; on
// narrower layouts in a drawer that opens under the row and pushes the later rows down. The plate keeps its height
// whichever row is open: the rows share out what a shorter readout leaves. The source line stands at the foot.
// "Show all 29" swaps to a taller layout of the same width.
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
const UNIT = 'Protein-changing mutations per million DNA bases (a\u00a0megabase). Each dot = 5% of a row’s tumors.';
const SCALE_NOTE = 'Log scale: from 0.1 up, each label is 10 times the last.';
const HINT = 'Hover over or tap any row to see its numbers.';
const HINT_NARROW = 'Tap any row to open its numbers.';
const KEY = [
  { shape: 'filled', text: 'adult cancer' },
  { shape: 'hollow', text: 'cancer of children or young adults' },
  { shape: 'diamond', text: 'mismatch-repair deficient (MSI-high)' },
  { shape: null, text: 'MSS: mismatch repair intact' },
  { shape: 'median', text: 'median' },
];
// The one line each state's picture states (the captions carry the story).
const FINDINGS = [
  'Mutation counts differ more than 1,000-fold between tumors',
  'Where repair works, sunlight and tobacco smoke drive the highest counts',
  'Broken mismatch repair multiplies the count about elevenfold',
];
const FINDING_GROUP = 'Childhood cancers carry the fewest mutations of all';
const FINDING_NO_MSI = 'Without the MSI-high rows, melanoma and lung cancers lead';

// The rows each step is about (subject: first series ink), and the row its readout shows by default.
const STEP_SUBJ = [['skcm', 'lusc', 'ball', 'medullo'], ['skcm', 'uveal', 'luad', 'lusc']];
const FEATURE = ['ball', 'uveal', 'crcmsi'];
// What a readout's stretch of DNA shows.
const DNA_KEY = 'Each line: 1 million bases. Each mark: 1 mutation.';
const TAGS = { skcm: { kind: 'sun', text: 'sunlight' }, luad: { kind: 'smoke', text: 'tobacco smoke', short: 'tobacco' }, lusc: { kind: 'smoke', text: 'tobacco smoke', short: 'tobacco' } };

// ------------------------------------------------------------------ layouts
// "…All" are the same widths with all 29 rows; pick() chooses them while "Show all 29" is on.
const LAYOUTS = {
  desktop: { w: 1152, h: 750 },
  tablet: { w: 600, h: 992 },
  compact: { w: 328, h: 1056 },
  desktopAll: { w: 1152, h: 1200 },
  tabletAll: { w: 600, h: 1501 },
  compactAll: { w: 328, h: 1518 },
};
const BASE = { desktop: LAYOUTS.desktop, tablet: LAYOUTS.tablet, compact: LAYOUTS.compact };
// headerH: a group header's room; headGap: from a header's baseline to the rows under it.
// m: margin. above: names on a line above their strip (else right-aligned left of it). px0–px1: the plot.
// valX: right edge of the median values. rowH/allH: a row's height (12 rows / all 29). stripY/allStripY: the strip's
// centre in its row; nameY: the name's baseline (names above). tick: the scale's type size. panel: the readout column
// (desktop); drawer: the readout under its row, with cols the widths of its two columns, words and DNA.
const GEO = {
  desktop: { m: 36, above: false, headY: 50, headW: 740, headLines: 1, nameX: 286, px0: 304, px1: 704, valX: 758,
    rowH: 32, allH: 28, headerH: 30, headGap: 12, r: 3.5, dodge: 3.2, tickH: 9, tick: 14, panel: { x: 812, w: 304 } },
  tablet: { m: 20, above: true, headY: 40, headW: 568, headLines: 1, px0: 32, px1: 514, valX: 580,
    rowH: 36, allH: 31, headerH: 26, headGap: 6, nameY: 14, stripY: 25, allStripY: 23.5, r: 3.3, dodge: 2.8, tickH: 8, tick: 14, drawer: { cols: [258, 274] } },
  compact: { m: 14, above: true, headY: 32, headW: 300, headLines: 2, px0: 30, px1: 268, valX: 314,
    rowH: 40, allH: 31, headerH: 24, headGap: 6, nameY: 15, stripY: 27, allStripY: 24, r: 2.9, dodge: 2.2, tickH: 7.5, tick: 12.5, drawer: { cols: null } },
};

const DRAWER_GAP = 4;   // clear ground above and below an open row and its drawer

const CSS = `
[data-figure="${ID}"] .tmb-tools { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 18px; }
[data-figure="${ID}"] .tmb-more { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 18px; }
[data-figure="${ID}"] .tmb-more.is-off { visibility: hidden; }
[data-figure="${ID}"] svg .tmb-tick { font-size: var(--tmb-tick, 14px); }
[data-figure="${ID}"] svg .ck-row.is-selected .ck-row__label.fk-halo { stroke: var(--ck-band); }
[data-figure="${ID}"] svg :is(.ck-row.is-open, .ck-row.is-selected) { --tmb-ground: var(--ck-band); }
[data-figure="${ID}"] svg .ck-row.is-open .ck-row__label.fk-halo { stroke: var(--ck-band); }
[data-figure="${ID}"] svg .ck-row.is-open .ck-row__band { fill: transparent; }
[data-figure="${ID}"] svg .tmb-drawer { pointer-events: none; }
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
  const movers = () => [el.ann, el.dropsG, el.headG, el.tie, el.read, el.dna];
  /** End a sort, filter or drawer move at once. → true if one was under way (the stepper is then still on the old arrangement) */
  function settleMove() {
    if (!pending) return false;
    pending.kill(); pending = null;
    for (const t of moving) t.kill();
    moving = [];
    F.setAlpha(movers(), 1);
    return true;
  }
  const hint = ctx.h('p', { class: 'tmb-hint', text: HINT });   // narrow layouts: under the stage (desktop: in the plate)

  // ---------------------------------------------------------------- layout maths
  const inView = (id, v = view) => (v.all || DEFAULT_IDS.has(id)) && (v.msi || BY[id].group !== 'msi');
  const shown = () => SORTED.filter((id) => view.all || DEFAULT_IDS.has(id));
  /** A view with no comparison to draw: its rows take the brackets' room too. */
  const bare = (v) => v.sort === 'group' || !v.msi;
  /**
   * Row tops for a view, with the drawer of one row open under it (narrow layouts; open: its id). The rows share the
   * plot's height, so it is filled whatever is hidden or open. Hidden rows collapse onto a visible neighbour (so they
   * can fade in among them).
   */
  function layout(v, open = null) {
    const order = v.sort === 'group'
      ? [...SORTED.filter((id) => BY[id].group !== 'child'), ...SORTED.filter((id) => BY[id].group === 'child')]
      : SORTED;
    const vis = order.filter((id) => inView(id, v));
    const pos = {};
    const heads = {};
    const drawer = G.drawer && vis.includes(open) ? { id: open, h: el.drawers.get(open).h } : null;
    let y = bare(v) ? el.topBare : el.top;
    const group = v.sort === 'group';
    const sp = (el.bottom - y - (drawer ? drawer.h + 2 * DRAWER_GAP : 0) - (group ? G.headerH : 0)) / Math.max(1, vis.length);
    if (group) heads.adult = el.topBare - G.headGap;
    vis.forEach((id, k) => {
      if (group && BY[id].group === 'child' && BY[vis[k - 1]]?.group !== 'child') { heads.child = y + G.headerH / 2 + 6; y += G.headerH; }
      const open = drawer?.id === id, last = k === vis.length - 1;
      pos[id] = y + (open ? DRAWER_GAP : 0) + (open && last ? sp - rowH + DRAWER_GAP : (sp - rowH) / 2);   // the last row's drawer stands on the axis
      y += sp;
      if (open) { drawer.y = pos[id] + rowH; y += drawer.h + 2 * DRAWER_GAP; }
    });
    order.forEach((id, k) => {
      if (pos[id] != null) return;
      const below = order.slice(k + 1).find((o) => pos[o] != null && inView(o, v));
      const above = [...order.slice(0, k)].reverse().find((o) => pos[o] != null && inView(o, v));
      pos[id] = pos[below ?? above] ?? el.top;
    });
    return { pos, vis: new Set(vis), heads, drawer };
  }
  const stripIn = () => (G.above ? (view.all ? G.allStripY : G.stripY) : rowH / 2);
  const stripAt = (pos, id) => pos[id] + stripIn();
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
  /** the row read out at step i: the reader's, else the step's own */
  const openFor = (i) => (selected && inView(selected) ? selected : featureFor(i));
  /** where the rows stand at step i */
  const layoutFor = (i) => layout(i < 2 ? { ...view, sort: 'median', msi: true } : view, openFor(i));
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
  // what causes a row's mutations, drawn 17 to 19 px wide: the sun, or a lit cigarette
  function tagGlyph(p, kind, x, y) {
    const s = F.g(p, { transform: `translate(${F.fx(x)} ${F.fx(y)})` });
    const pen = { fill: 'none', stroke: F.PEN, 'stroke-width': 1.1, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
    if (kind === 'sun') {
      const rays = Array.from({ length: 10 }, (_, k) => { const a = k * 36 + 8, out = k % 2 ? 8.2 : 9.6, [bx, by] = F.polar(0, 0, 6.4, a), [tx, ty] = F.polar(0, 0, out, a); return `M${F.fx(bx)},${F.fx(by)}L${F.fx(tx)},${F.fx(ty)}`; });
      F.el('path', { d: rays.join(''), ...pen, 'stroke-width': 1.4 }, s);
      F.solid(s, F.circleD(0, 0, 4.7), F.ROLE.alarm, { size: 10, line: true, lw: 1 });
    } else {
      const t = F.g(s, { transform: 'translate(-0.6 2.6) rotate(-9)' });
      const tube = (x0, x1, role) => F.solid(t, F.rrect((x0 + x1) / 2, 0, x1 - x0, 5, 1.2), role, { size: 5, line: true, lw: 0.9, rot: -9 });
      tube(-8.6, -3.8, F.roleOf('drug'));
      tube(-3.8, 5.2, { lit: F.INK.paper, sh: F.RULE, line: F.PEN, ink: F.PEN });
      tube(5.2, 7.8, { lit: F.MOL.cdr.base, sh: F.MOL.cdr.core, line: F.PEN, ink: F.PEN });
      F.el('path', { d: 'M6.2,-3.2c1.7,-1.8 -1.5,-2.9 0.2,-5c0.9,-1.1 0.5,-2.1 -0.3,-2.7M8.4,-2.8c1.4,-1.6 -0.5,-2.5 0.5,-4', ...pen, stroke: F.INK3 }, s);
    }
    return s;
  }
  // What a median means: ten lines of DNA, a million bases each, and on them a red mark for each mutation the row's median
  // tumor would have there (0.1 a megabase is one mark in all, 36.7 is 367), so that a line carries as many marks as the
  // median says. The marks are spread evenly with a little play: where they stand is arbitrary.
  const DNA_ROWS = 10, DNA_PITCH = 14, DNA_TH = 4.6, DNA_H = 18 + (DNA_ROWS - 1) * DNA_PITCH + 24;
  function drawStretch(p, d, x, top, w) {
    const n = Math.round(d.median * 10), y = (j) => top + 18 + j * DNA_PITCH;
    F.text(p, x, top, [['In 10 million bases: ', null, F.INK.type2], [`about ${fmt.num(n)}`, 'ck-val is-strong', F.INK.type], [n === 1 ? ' such mutation' : ' such mutations', null, F.INK.type2]], 'fk-gloss');
    const lines = [], marks = [], R = F.rng(d.order * 7 + 3), pad = 3, run = w - 2 * pad;
    for (let j = 0; j < DNA_ROWS; j++) lines.push(`M${F.fx(x)},${F.fx(y(j))}h${F.fx(w)}`);
    for (let k = 0; k < n; k++) {
      const at = ((k + 0.5 + (R() - 0.5) * (n > 100 ? 0.5 : 0.8)) / n) * DNA_ROWS, j = Math.min(DNA_ROWS - 1, Math.floor(at));
      marks.push(`M${F.fx(x + pad + (at - j) * run)},${F.fx(y(j) - 4.2)}v8.4`);
    }
    const line = (ds, stroke, sw) => F.el('path', { d: ds.join(''), fill: 'none', stroke, 'stroke-width': sw }, p);
    line(lines, F.DNA.helix.front.deep, DNA_TH + 1.2);
    line(lines, F.DNA.helix.front.base, DNA_TH);
    line(marks, F.ROLE.hot.lit, n > 100 ? 1.6 : 2);
    F.text(p, x, y(DNA_ROWS - 1) + 24, DNA_KEY, 'fk-note', { fill: F.INK.type3 });
  }
  const textW = (t, fallback = 7) => { let w = 0; try { w = t.getComputedTextLength(); } catch { /* not rendered */ } return w || t.textContent.length * fallback; };

  // ---------------------------------------------------------------- draw
  function draw(root, L) {
    const base = L.name.replace('All', '');
    G = GEO[base];
    rowH = view.all ? G.allH : G.rowH;
    const wide = !!G.panel;
    hint.style.display = wide ? 'none' : '';
    root.style.setProperty('--tmb-tick', `${G.tick}px`);
    const W = L.w;
    // the stage takes this layout's shape before anything is measured, so that text wraps as it will be shown
    { const r = Math.max(W, ctx.width / L.scale) / L.h; ctx.setAspect(r, r); }
    const ck = chartRoot(root, { plate: true });
    const cs = getComputedStyle(ck);
    const ink = (name, fb) => cs.getPropertyValue(name).trim() || fb;
    const INKS = { subj: ink('--ck-1', ink('--chart-1', '')), ctx: ink('--ck-context', ink('--chart-context', '')), name: F.INK.type, name2: F.INK.type2 };
    if (G.above) root.style.setProperty('--ck-row-fs', base === 'compact' ? '14px' : '15px'); else root.style.removeProperty('--ck-row-fs');

    // The finding, the unit, the key of mark shapes.
    const head = headline(ck, { x: G.m, y: G.headY, w: G.headW, text: findingFor(step), unit: UNIT, lines: G.headLines });
    const keyW = W - 2 * G.m;
    let kx = G.m; let ky = head.bottom + 27;
    const keyG = F.g(ck, { class: 'tmb-key' });
    for (const it of G.above ? [KEY[0], KEY[4], KEY[1], KEY[2], KEY[3]] : KEY) {   // narrow layouts: the short ones share a line
      const t = F.text(keyG, 0, ky, it.text, 'fk-gloss', { fill: F.INK.type2 });
      // the MSS entry has no mark of its own: it follows its opposite, or stands under its words where the line is full
      const lead = it.shape ? 16 : 0, w = textW(t, 6.4);
      let at = kx + lead;
      if (kx > G.m && at + 2 + w > G.m + keyW) { kx = G.m; ky += 20; at = kx + 16; }
      if (it.shape) keyGlyph(keyG, it.shape, kx + 5, ky - 4.5);
      t.setAttribute('x', F.fx(at));
      t.setAttribute('y', F.fx(ky));
      kx = at + w + 22;
    }

    // The scale: tick labels on top, gridlines down the plot.
    const tickY = ky + (G.above ? 32 : 36);
    const gridTop = tickY + 9;
    const band1 = gridTop + 20;            // the comparison band: two lines of a label over its bracket
    const band2 = band1 + 30;
    el.top = band2 + 22;
    el.topBare = band1 + 2 + G.headGap;
    const x = scale({ type: 'log', domain: [FLOOR, 1000], range: [G.px0, G.px1] });
    const X = (v) => x(Math.max(FLOOR, v));
    const ticks = x.ticks([1, 3]);
    const bandX0 = G.m - 8;
    const bandX1 = (wide ? G.valX : W - G.m) + 8;
    // Narrow layouts: every row's drawer, in two layers (its tint goes under the rows, its words over them), all closed.
    // The tallest sets the plot's height, so the foot never moves when another row is opened.
    let openG = null, drawersG = null;
    el.drawers = new Map();
    if (!wide) {
      el.readBox = { x: G.m, w: W - 2 * G.m, cols: G.drawer.cols };
      [openG, drawersG] = ['open', 'drawers'].map((k) => F.g(ck, { class: `tmb-${k}` }));
      for (const id of shown()) {
        const tint = F.g(openG), words = F.g(drawersG, { class: 'tmb-drawer' }), h = drawDrawer(words, BY[id], X);
        F.el('rect', { x: bandX0, y: -rowH, width: bandX1 - bandX0, height: F.fx(rowH + h), 'data-fk-ground': '', style: 'fill:var(--ck-band)' }, tint);
        F.el('path', { class: 'ck-grid', d: ticks.map((v) => `M${F.fx(X(v))},${-rowH}V0`).join('') }, tint);
        F.el('path', { d: `M${bandX0},${-rowH}H${bandX1}M${bandX0},${F.fx(h)}H${bandX1}`, fill: 'none', stroke: F.INK.frame, 'stroke-width': 1 }, tint);
        F.setAlpha([tint, words], 0);
        el.drawers.set(id, { h, parts: [tint, words] });
      }
    }
    el.bottom = el.top + shown().length * rowH + (wide ? 2 * G.headerH : Math.max(...[...el.drawers.values()].map((q) => q.h)) + 2 * DRAWER_GAP);
    const axisY = el.bottom + (wide ? 6 : 0);
    const pow10 = [0.1, 1, 10, 100, 1000];
    const labelled = (v) => v === FLOOR || pow10.some((p) => Math.abs(p - v) < 1e-9);
    const tickFmt = (v) => (v === FLOOR ? '≤0.03' : fmt.num(v, { digits: v < 1 ? 1 : 0 }));
    const axes = [axis(ck, { scale: x, orient: 'top', at: gridTop, ticks, labels: labelled, format: tickFmt, grid: [gridTop, axisY], line: false, tickSize: 0,
      labelOffset: 9, labelClass: 'fk-gloss fk-num tmb-tick' })];
    if (!wide) ck.append(openG);
    F.el('line', { class: 'ck-axis', x1: G.px0, x2: G.px1, y1: axisY, y2: axisY }, ck);
    let noteY = axisY + 22;
    if (view.all) {
      axes.push(axis(ck, { scale: x, orient: 'bottom', at: axisY, ticks, labels: labelled, format: tickFmt, line: false, tickSize: 0, labelOffset: 20, labelClass: 'fk-gloss fk-num tmb-tick' }));
      noteY = axisY + 44;
    }
    const scaleNote = textBlock(ck, { x: G.above ? G.m : G.px1, y: noteY, w: G.above ? W - 2 * G.m : 460, text: SCALE_NOTE, className: 'fk-note', fill: F.INK.type3, anchor: G.above ? 'start' : 'end', lh: 16 });
    if (!wide) for (const t of axes[0].ticks) t.grid.setAttribute('data-fk-ground', '');   // an open drawer covers them
    // on the phone the lowest tick's label leans out a little, to keep clear of 0.1
    if (base === 'compact') for (const a of axes) { const t = a.ticks.find((q) => q.value === FLOOR)?.label; if (t) t.setAttribute('x', F.fx(X(FLOOR) - 4)); }
    // the values' column head; on the phone it sits level with the brackets, clear of their labels' line; where there is
    // no comparison it goes up with the rows
    const medHead = F.text(ck, G.valX, 0, 'Median', 'fk-caps', { anchor: 'end', fill: F.INK.type2 });
    const medY = (v) => (bare(v) ? el.topBare - G.headGap : band2 + (base === 'compact' ? 16 : 0));

    // Drops from the brackets to their medians: under the rows, so the marks stay on top.
    const dropsG = F.g(ck, { class: 'tmb-drops' });
    // Group headers ("Children / adults" sort).
    const headG = F.g(ck, { class: 'tmb-heads' });
    const heads = {
      adult: F.text(headG, G.m, 0, 'Adults', 'fk-caps fk-halo', { fill: F.INK.type2 }),
      child: F.text(headG, G.m, 0, 'Children and young adults', 'fk-caps fk-halo', { fill: F.INK.type2 }),
    };

    // Rows.
    const ids = shown();
    const R = rows(ck, {
      items: ids.map((id) => BY[id]),
      x0: bandX0, x1: bandX1, top: el.top, rowH, labelW: G.above ? 40 : G.nameX - bandX0 + 12,
      label: (d) => d.label,
      labelClass: () => 'fk-halo',
      ariaLabel: (d) => `${d.label}: median ${s3(d.median)} mutations per megabase, ${fmt.num(d.n)} tumors`,
      name: 'Cancer types',
      selectable: (d) => inView(d.id),
      hoverSelects: wide ? 'preview' : false,   // a drawer moves the rows, so only a tap or a click opens one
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
      const sy = stripIn() - rowH / 2;
      const host = F.g(r.content, { transform: `translate(0 ${sy})` });
      rec.host = host;
      rec.range = F.g(host, { class: 'tmb-range' });
      rec.marks = F.g(host, { class: 'tmb-marks', style: `color:${INKS.ctx};--tmb-op:${OP.ctx}` });
      // 20 quantile dots; exact duplicates are dodged vertically so every 5% stays visible.
      const seen = new Map();
      const rr = G.r;
      for (const v of d.dots) {
        const k = Math.max(FLOOR, v).toFixed(3);
        const n = seen.get(k) || 0;
        seen.set(k, n + 1);
        const dy = n === 0 ? 0 : (n % 2 ? -1 : 1) * Math.ceil(n / 2) * G.dodge;
        const cx = X(v);
        if (d.group === 'msi') F.el('path', { d: `M${F.fx(cx)},${F.fx(dy - rr * 1.3)}L${F.fx(cx + rr * 1.3)},${F.fx(dy)}L${F.fx(cx)},${F.fx(dy + rr * 1.3)}L${F.fx(cx - rr * 1.3)},${F.fx(dy)}Z`, style: 'fill:currentColor;fill-opacity:var(--tmb-op)' }, rec.marks);
        else if (d.group === 'child') F.el('circle', { cx, cy: dy, r: rr - 0.3, style: 'fill:none;stroke:currentColor;stroke-width:1.3' }, rec.marks);
        else F.el('circle', { cx, cy: dy, r: rr, style: 'fill:currentColor;fill-opacity:var(--tmb-op)' }, rec.marks);
      }
      const mx = X(d.median);
      F.el('line', { x1: mx, x2: mx, y1: -G.tickH, y2: G.tickH, style: `stroke:var(--tmb-ground, ${F.INK.plate});stroke-width:5;stroke-linecap:butt` }, rec.marks);
      F.el('line', { x1: mx, x2: mx, y1: -G.tickH, y2: G.tickH, style: 'stroke:currentColor;stroke-width:2.6;stroke-linecap:butt' }, rec.marks);
      rec.val = F.text(host, G.valX, 5, s3(d.median), 'ck-val tmb-val', { anchor: 'end', fill: INKS.name2 });
      // the step-2 tags: right of the strip where the plot has room, else at the end of the name line above it
      const tg = TAGS[d.id];
      if (tg) {
        rec.tag = F.g(host, { class: 'tmb-tag' });
        const tx = X(d.dots[19]) + 21;
        const t = F.text(rec.tag, tx + 13, 4.5, tg.text, 'fk-gloss fk-halo', { fill: F.INK.type2 });
        if (tx + 13 + textW(t) <= G.px1 + 6 || !G.above) tagGlyph(rec.tag, tg.kind, tx - (tg.kind === 'sun' ? 1.5 : 0), -0.5);
        else {
          const ty = G.nameY - stripIn();
          t.setAttribute('x', F.fx(G.valX)); t.setAttribute('y', F.fx(ty)); t.setAttribute('text-anchor', 'end');
          tagGlyph(rec.tag, tg.kind, G.valX - textW(t) - 15, ty - 4.5);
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
      A[k].drops = F.el('path', { fill: 'none', style: `stroke:${C.ink2};stroke-width:1;stroke-dasharray:1.5 3` }, dropsG);   // dotted: names above, a solid one would pass for a median in each row it crosses
    }

    // The readout: the right column on the desktop, a drawer under its row on narrower layouts.
    let read = null, dna = null, tie = null;
    if (wide) {
      const px = G.panel.x;
      el.readBox = { x: px, w: G.panel.w, top: tickY + 40, bottom: axisY + 22 };
      F.el('line', { x1: px - 26, x2: px - 26, y1: gridTop, y2: axisY, stroke: F.INK.frame, 'stroke-width': 1 }, ck);
      F.text(ck, px, tickY, HINT, 'fk-note', { fill: F.INK.type3 });
      [tie, read, dna] = ['tie', 'read', 'dna'].map((k) => F.g(ck, { class: `tmb-${k}` }));
    } else {
      ck.append(drawersG);
      hint.textContent = HINT_NARROW;
    }
    sourceLine(ck, { x: G.m, y: scaleNote.bottom + (wide ? 34 : 26), w: (wide ? G.valX : W - G.m) - G.m, text: SOURCE });   // the layouts' h end ~26 below it

    el = { ...el, root, ck, x, X, R, recs, A, heads, head, read, dna, tie, INKS, ann, dropsG, headG, axisY, medHead, medY };
    if (selected && inView(selected)) R.select(selected, { silent: true });
    else selected = null;
    showReadout();
  }

  // ---------------------------------------------------------------- the readout of one row
  /** The middle half and the 80% range of a row, drawn under its strip: y from the strip's centre. */
  function rangeY(d) {
    const most = Math.max(...d.dots.map((v, k) => d.dots.slice(0, k).filter((q) => Math.max(FLOOR, q).toFixed(3) === Math.max(FLOOR, v).toFixed(3)).length));
    return Math.max(Math.floor(most / 2) * G.dodge + G.r + 4.5, G.tickH + 3);
  }
  function drawRange(p, d, y, X) {
    F.el('line', { x1: X(d.p10), x2: X(d.p90), y1: y, y2: y, style: `stroke:${C.ink2};stroke-width:1.4` }, p);
    F.el('path', { d: `M${F.fx(X(d.p10))},${F.fx(y - 3.5)}v7M${F.fx(X(d.p90))},${F.fx(y - 3.5)}v7`, style: `stroke:${C.ink2};stroke-width:1.4;fill:none` }, p);
    F.el('line', { x1: X(d.p25), x2: X(d.p75), y1: y, y2: y, style: `stroke:${C.ink2};stroke-width:4` }, p);
  }
  const srcText = (d) => `Source: ${srcFor(d)}. Counts of protein-changing mutations, not neoantigens.`;
  /** the two ranges in words, each after the line that stands for it. → the last baseline */
  function rangeWords(p, d, x, y, dy) {
    rangeGlyph(p, 'half', x, y - 4.5);
    F.text(p, x + 32, y, [['Middle half of tumors: ', null, F.INK.type2], [`${s3(d.p25)}–${s3(d.p75)}`, 'fk-num']], 'fk-gloss');
    rangeGlyph(p, 'p80', x, y + dy - 4.5);
    F.text(p, x + 32, y + dy, [['80% of tumors between ', null, F.INK.type2], [`${s3(d.p10)} and ${s3(d.p90)}`, 'fk-num']], 'fk-gloss');
    return y + dy;
  }
  /** The desktop's readout, its name on y = 0. → its last baseline */
  function drawReadout(p, d) {
    const { x, w } = el.readBox;
    let y = textBlock(p, { x, y: 0, w, text: d.label, className: 'fk-head', lh: 21 }).bottom + 46;
    const big = F.text(p, x, y, s3(d.median), 'fk-read');
    const bw = textW(big, 22);
    F.text(p, x + bw + 12, y - 17, 'median, per megabase', 'fk-name');
    F.text(p, x + bw + 12, y, `${fmt.num(d.n)} tumors analyzed`, 'fk-gloss', { fill: F.INK.type2 });
    y = rangeWords(p, d, x, y + 32, 21) + 32;
    if (d.note) y = textBlock(p, { x, y, w, text: d.note, className: 'fk-gloss', lh: 17 }).bottom + 28;
    return sourceLine(p, { x, y, w, text: srcText(d) }).bottom;
  }
  /**
   * The drawer of a row, its top edge (the row's lower one) on y = 0: the range under the strip, then the row's numbers in
   * words (its name and its median stand in the row itself), and with two columns its stretch of DNA beside them. → its height
   */
  function drawDrawer(p, d, X) {
    const { x, w, cols } = el.readBox;
    const ry = stripIn() - rowH + rangeY(d);
    drawRange(p, d, ry, X);
    const top = Math.max(20, ry + 20), cw = cols ? cols[0] : w;
    F.text(p, x, top, `Median ${s3(d.median)} per megabase`, 'fk-gloss');
    const n = `${fmt.num(d.n)} tumors analyzed`;
    if (cols) F.text(p, x, top + 19, n, 'fk-gloss', { fill: F.INK.type2 }); else F.text(p, x + w, top, n, 'fk-gloss', { anchor: 'end', fill: F.INK.type2 });
    let y = rangeWords(p, d, x, top + (cols ? 41 : 22), 20);
    if (d.note) y = textBlock(p, { x, y: y + 24, w: cw, text: d.note, className: 'fk-gloss', lh: 17 }).bottom;
    y = sourceLine(p, { x, y: y + 23, w: cw, text: srcText(d) }).bottom;
    if (cols) {
      drawStretch(p, d, x + w - cols[1], top, cols[1]);
      y = Math.max(y, top + DNA_H);
    }
    return y + 14;
  }
  const drawerOf = (id) => el.drawers.get(id).parts;
  function showReadout() {
    const id = openFor(step);
    for (const rec of Object.values(el.recs)) { rec.row.g.classList.toggle('is-open', !!G.drawer && rec.d.id === id); rec.range.replaceChildren(); }
    if (G.drawer) return;   // the drawers move with the rows, on the stepper's timeline
    const d = BY[id], b = el.readBox;
    drawRange(el.recs[id].range, d, rangeY(d), el.X);
    // The readout stands beside its row, its name level with the row's as far as the column has room, the stretch of DNA
    // under it; a line runs from the row to the name.
    for (const g of [el.read, el.dna, el.tie]) g.replaceChildren();
    const h = drawReadout(el.read, d);
    const row = el.R.yOf(id) + rowH / 2;
    const at = Math.max(b.top, Math.min(b.bottom - h - 30 - DNA_H, row + 5));
    el.read.setAttribute('transform', `translate(0 ${F.fx(at)})`);
    drawStretch(el.dna, d, b.x, at + h + 30, b.w);
    F.el('path', { d: `M${G.valX + 10},${F.fx(row)}H${b.x - 26}V${F.fx(at - 5)}H${b.x - 9}`, fill: 'none', stroke: F.INK2, 'stroke-width': 1.3, 'stroke-linejoin': 'round' }, el.tie);
  }
  function select(id, { fromRows = false } = {}) {
    if (id === selected && fromRows) return;
    const was = openFor(step);
    selected = id;
    if (!fromRows) el.R.select(id, { silent: true });
    if (G.drawer && openFor(step) !== was) { settleMove(); arrange(false); if (id) keepInView(id); } else showReadout();
    if (id && el.R.selected === id) {
      const d = BY[id];
      ctx.announce(`${d.label}: median ${s3(d.median)} per megabase; middle half of tumors ${s3(d.p25)} to ${s3(d.p75)}; ${fmt.num(d.n)} tumors.${d.note ? ` ${d.note}` : ''}`);
    }
  }

  /** After a drawer opens: scroll the page just as far as it takes to show the row and its drawer. */
  function keepInView(id) {
    const { pos, drawer } = layoutFor(step), box = el.root.getBoundingClientRect(), k = st.view.s;
    const top = box.top + pos[id] * k - 72, low = box.top + (drawer.y + drawer.h) * k + 16;
    const by = top < 0 ? top : low > window.innerHeight ? Math.min(top, low - window.innerHeight) : 0;
    if (Math.abs(by) > 1) window.scrollBy({ top: by, behavior: ctx.reducedMotion ? 'auto' : 'smooth' });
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
      ctx.announce(view.all ? 'Showing all 29 rows' : 'Showing 12 rows');
      if (ctx.reducedMotion || !ctx.visible) return;
      const fresh = Object.values(el.recs).filter((rec) => !before.has(rec.d.id) && inView(rec.d.id)).flatMap((rec) => [rec.row.content, rec.row.label]);
      if (fresh.length) gsap.fromTo(fresh, { opacity: 0 }, { opacity: 1, duration: F.DUR.move, ease: F.EASE.fade, stagger: 0.02, clearProps: 'opacity' });
      return;
    }
    Object.assign(view, patch);
    if (selected && !inView(selected)) { selected = null; el.R.select(null, { silent: true }); }
    el.head.set(findingFor(step));
    arrange(true);
  }
  /**
   * Move the rows (and the drawer) to where they now stand by hand, then rebuild the stepper on the new arrangement once
   * the move ends (its end state is the same). What hangs on the rows' places (the drops, the group headers, the desktop's
   * readout; with `all` the comparison band too) fades out and back as whole groups, which the stepper never animates.
   */
  function arrange(all) {
    if (ctx.reducedMotion || !ctx.visible) { stepper.rebuild(); showReadout(); return; }
    const groups = all ? movers() : [el.dropsG, el.headG];
    moving = [gsap.to(groups.filter(Boolean), { opacity: 0, duration: F.DUR.quick, ease: F.EASE.fade, overwrite: 'auto' })];
    const i = Math.max(0, step), lay = layoutFor(i), subj = subjectsFor(i);
    for (const rec of Object.values(el.recs)) {
      const id = rec.d.id;
      moving.push(
        gsap.to(rec.row.g, { y: lay.pos[id], opacity: lay.vis.has(id) ? 1 : 0, duration: F.DUR.move, ease: F.EASE.move, overwrite: 'auto' }),
        gsap.to(rec.marks, { color: subj.includes(id) ? el.INKS.subj : el.INKS.ctx, '--tmb-op': subj.includes(id) ? OP.subj : OP.ctx, duration: F.DUR.fade, ease: F.EASE.fade, overwrite: 'auto' }),
        gsap.to([rec.row.label, rec.val], { fill: subj.includes(id) ? el.INKS.name : el.INKS.name2, duration: F.DUR.fade, ease: F.EASE.fade, overwrite: 'auto' }));
    }
    moving.push(gsap.to(el.medHead, { attr: { y: el.medY(view) }, duration: F.DUR.move, ease: F.EASE.move, overwrite: 'auto' }));
    if (lay.drawer) {
      const parts = drawerOf(lay.drawer.id);
      for (const [id, other] of el.drawers) if (id !== lay.drawer.id && other.parts[0].style.visibility !== 'hidden') moving.push(gsap.to(other.parts, { autoAlpha: 0, duration: F.DUR.quick, ease: F.EASE.fade, overwrite: 'auto' }));
      const open = Number(parts[0].style.opacity) > 0.5;
      if (!open) gsap.set(parts, { y: lay.drawer.y });
      moving.push(gsap.to(parts, { y: lay.drawer.y, duration: F.DUR.move, ease: F.EASE.move, overwrite: 'auto' }),
        gsap.to(parts, { autoAlpha: 1, duration: F.DUR.fade, delay: open ? 0 : F.DUR.move * 0.6, ease: F.EASE.fade }));
      for (const rec of Object.values(el.recs)) rec.row.g.classList.toggle('is-open', rec.d.id === lay.drawer.id);
    }
    pending = gsap.delayedCall(F.DUR.move + (lay.drawer ? F.DUR.fade : 0.05), () => {
      pending = null; moving = [];
      stepper.rebuild();
      showReadout();
      gsap.to(groups.filter(Boolean), { opacity: 1, duration: F.DUR.fade, ease: F.EASE.fade, overwrite: 'auto' });
    });
  }

  // ---------------------------------------------------------------- step states
  function layoutDrops() {
    const [p1, p2, p3] = [0, 1, 2].map(layoutFor);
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
        if (by0 > y + 4) d += `M${F.fx(x)},${F.fx(y)}V${F.fx(by0)}`;
        y = Math.max(y, by1);
      }
      if (y1 > y + 4) d += `M${F.fx(x)},${F.fx(y)}V${F.fx(y1)}`;
      return d;
    };
    // names above their strips (narrow layouts): a drop shows only across the strips, never on a line of names
    const nameBoxes = (pos, vis) => (G.above ? el.R.rows.filter((r) => vis.has(r.item.id))
      .map((r) => [-Infinity, Infinity, pos[r.item.id] + G.nameY - 15, pos[r.item.id] + G.nameY + 5]) : []);
    const drop = (a, lay, ids, under = null) => {
      if (!a) return;
      const { pos } = lay;
      const top = a.yB + 6;
      const boxes = [...boxesOf(under), ...nameBoxes(pos, lay.vis)];
      if (lay.drawer) boxes.push([-Infinity, Infinity, lay.drawer.y - 2, lay.drawer.y + lay.drawer.h + 2]);   // and passes behind an open drawer
      const [ia, ib] = ids;
      a.drops.setAttribute('d', run(a.xa, top, stripAt(pos, ia) - G.tickH - 2, boxes) + run(a.xb, top, stripAt(pos, ib) - G.tickH - 2, boxes));
    };
    drop(el.A.typ, p1, ['ball', 'skcm']);
    drop(el.A.sun, p2, ['uveal', 'skcm']);
    drop(el.A.crc, p3, ['crc', 'crcmsi']);
    drop(el.A.endo, p3, ['endo', 'endomsi'], el.A.crc);
    for (const k of ['adult', 'child']) el.heads[k].setAttribute('y', F.fx(p3.heads[k] ?? el.top));
  }
  const annOf = (k) => (el.A[k] ? [el.A[k].grp, el.A[k].drops] : []);
  function reset() {
    const { recs, A, heads, INKS } = el;
    layoutDrops();
    const l1 = layoutFor(0);
    gsap.set(el.medHead, { attr: { y: el.medY(view) } });
    if (G.drawer) {
      for (const { parts } of el.drawers.values()) F.setAlpha(parts, 0);
      for (const i of [2, 1, 0]) gsap.set(drawerOf(openFor(i)), { y: layoutFor(i).drawer.y });
      F.setAlpha(drawerOf(l1.drawer.id), 1);
    }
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
  /** the rows, and the open drawer, from where step i − 1 left them to where step i has them */
  function moveRows(tl, i, at) {
    const from = layoutFor(i - 1), to = layoutFor(i), o = { duration: F.DUR.move, ease: F.EASE.move };
    el.R.place((r) => to.pos[r.id], { tl, at, ...o });
    if (!to.drawer) return;
    const parts = drawerOf(to.drawer.id);
    if (from.drawer.id === to.drawer.id) { tl.to(parts, { y: to.drawer.y, ...o }, at); return; }
    F.fade(tl, drawerOf(from.drawer.id), 0, at, F.DUR.quick);
    tl.set(parts, { y: to.drawer.y }, at);
    F.fade(tl, parts, 1, at + F.DUR.move * 0.6);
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
        if (G.drawer) moveRows(tl, 1, 0.1);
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
        const l1 = layoutFor(1), l3 = layoutFor(2);
        moveRows(tl, 2, 0.2);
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
    onLayout: () => { stepper?.rebuild(); showReadout(); },
    svg: { interactive: true, label: 'Quantile dot strips: protein-changing mutations per megabase for each kind of cancer, on a log scale. Tab to the rows, use the arrow keys to move and Enter to read a row out.' },
  });

  stepper = ctx.ui.stepper({
    steps: STEPS,
    reset,
    onChange(i) {
      const stale = settleMove();
      step = i;
      more.classList.toggle('is-off', i < 2);
      if (i < 2 && (view.sort !== 'median' || !view.msi)) {
        sortCtl.set('median'); msiCtl.set(true);
        view.sort = 'median'; view.msi = true;
        stepper.rebuild();
      } else if (stale) stepper.rebuild();
      el.head.set(findingFor(i));
      showReadout();
    },
  });

  return { destroy() { settleMove(); } };
}
