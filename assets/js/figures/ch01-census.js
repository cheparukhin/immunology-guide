// ch01-census — "Where your immune cells live" (Figure 1.4)
//
// A unit chart of the body's ~1.8 trillion immune cells (Sender et al., PNAS 2023): 184 squares of
// 10 billion cells, set as bars that grow from one reference line, one bar per place (default) or per
// cell type, then 122 squares of 10 g of cells (by weight). The same square objects fly between the
// three views. A cell type is highlighted from its name (the key in the place view, the row names in
// the others) or from any of its squares, a place from its row: its squares stay deep, the rest turn pale,
// and its details (what it is, how many, how heavy, where it lives; for a place, who lives there) are set in
// the plate's right column on the desktop layout, under the plot on narrower ones (the place view's details
// go to the card under the stage there). Under a finger, and on the phone, the whole row is the target.
// A "Show numbers" table carries the full 11-type × 10-place data.
//
// The Focus chart style (FIGURE-AUDIT §4, Charts; docs/shared/chart.md): the finding top left, names
// and values on the bars, lengths from a reference line, the source line at the foot of the plate.
// The series are cell types, so they take the kit's entity tones (rule 20). By place every square is at full
// strength, as in the key, and a bracket carries the "four in five"; by type and by weight the finding's rows are
// deep and the rest pale. Each type is also drawn: in the key beside its square, by its name in the details under
// that key, and at its row in the type views, there to one scale, a cell's diameter from its mean mass
// (the row's grams over its count), so that the macrophages' share of the weight can be seen in the cell.
// Captions are the draft's steps (ctx.steps), one per view.
import * as F from '../focus/index.js';
import { C, chartRoot, headline, textBlock, sourceLine, defId } from './shared/chart.js';

const ID = 'ch01-census';

// ------------------------------------------------------------------ data (verbatim from the draft)
const PLACES = [
  { id: 'marrow', name: 'Bone marrow', share: 40, in: 'in the bone marrow' },
  { id: 'nodes', name: 'Lymph nodes', share: 22, in: 'in lymph nodes' },
  { id: 'spleen', name: 'Spleen', share: 15, in: 'in the spleen' },
  { id: 'thymus', name: 'Thymus', share: 2, in: 'in the thymus' },
  { id: 'skin', name: 'Skin', share: 4, in: 'in the skin' },
  { id: 'lungs', name: 'Lungs', share: 4, in: 'in the lungs' },
  { id: 'gut', name: 'Gut', share: 3, in: 'in the gut' },
  { id: 'liver', name: 'Liver', share: 3, in: 'in the liver' },
  { id: 'elsewhere', name: 'Elsewhere', share: 5, in: 'elsewhere in the body' },
  { id: 'blood', name: 'Blood', share: 2, in: 'in the blood' },
];
const PLACE_TOTALS = [736.2, 411.8, 273.8, 31.3, 81.0, 70.9, 52.9, 51.2, 91.8, 37.1];
// Cell counts, billions (11 types × 10 places + total): the "Show numbers" table.
const TABLE = [
  ['Neutrophils', [591.8, 1.2, 44.1, 0.7, 1.9, 2.2, 0.5, 0.0, 0.0, 22.1], 664.5],
  ['T cells', [21.5, 219.9, 113.6, 29.5, 26.5, 12.7, 17.6, 7.9, 10.8, 7.9], 467.8],
  ['B cells', [14.4, 165.7, 66.5, 0.6, 0.6, 2.2, 7.7, 1.8, 0.6, 1.3], 261.5],
  ['Macrophages', [48.6, 8.5, 17.0, 0.2, 12.0, 28.6, 4.6, 36.0, 47.5, 0.0], 203.0],
  ['Mast cells', [0.9, 0.0, 0.0, 0.0, 28.4, 21.8, 9.0, 0.0, 29.2, 0.0], 89.1],
  ['Dendritic cells', [0.0, 15.1, 22.7, 0.1, 9.6, 0.0, 0.0, 0.0, 0.0, 0.1], 47.5],
  ['Eosinophils', [29.0, 0.0, 2.3, 0.1, 0.0, 1.3, 0.6, 0.0, 0.0, 1.0], 34.3],
  ['Monocytes', [23.0, 0.9, 6.2, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 3.0], 33.1],
  ['Plasma cells', [2.2, 0.2, 1.0, 0.0, 0.0, 1.4, 12.2, 0.0, 0.6, 0.0], 17.7],
  ['NK cells', [3.3, 0.3, 0.4, 0.1, 1.9, 0.7, 0.8, 5.5, 3.1, 1.6], 17.7],
  ['Basophils', [1.5, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.2], 1.7],
];
const row = (name) => TABLE.find((r) => r[0] === name)[1];
const sumRows = (...names) => PLACES.map((_, p) => Math.round(names.reduce((s, n) => s + row(n)[p], 0) * 10) / 10);

// 9 groups in descending order of count (the "By type" order). sq = squares per place (each
// = 10 billion cells; the group totals and the place totals are each the largest-remainder rounding
// of their values to 184, and every cell is its value rounded down or up); wsq = squares of 10 g
// (total 122).
const GROUPS = [
  { id: 'neutrophil', name: 'Neutrophils', desc: 'short-lived, fast cells that engulf bacteria',
    sq: [59, 0, 4, 0, 0, 0, 0, 0, 0, 3], bn: row('Neutrophils'), total: 664.5, grams: 210, wsq: 21 },
  { id: 'tcell', name: 'T cells', desc: 'specific killers and coordinators (all kinds combined)',
    sq: [2, 22, 12, 3, 3, 1, 1, 1, 1, 1], bn: row('T cells'), total: 467.8, grams: 100, wsq: 10 },
  { id: 'bcell', name: 'B cells', desc: 'antibody makers',
    sq: [1, 16, 7, 0, 0, 1, 1, 0, 0, 0], bn: row('B cells'), total: 261.5, grams: 56, wsq: 5 },
  { id: 'macrophage', name: 'Macrophages', desc: 'large, tissue-resident cells that clear debris and microbes and raise the alarm',
    sq: [5, 1, 2, 0, 1, 3, 0, 3, 5, 0], bn: row('Macrophages'), total: 203.0, grams: 601, wsq: 60 },
  { id: 'mast', name: 'Mast cells', desc: 'sentinels in skin, airways and gut; behind many allergy symptoms',
    sq: [0, 0, 0, 0, 3, 2, 1, 0, 3, 0], bn: row('Mast cells'), total: 89.1, grams: 96, wsq: 10 },
  { id: 'other', name: 'Other cells', desc: 'eosinophils, monocytes and basophils',
    sq: [6, 0, 1, 0, 0, 0, 0, 0, 0, 0], bn: sumRows('Eosinophils', 'Monocytes', 'Basophils'), total: 69.1, grams: 25, wsq: 2 },
  { id: 'dc', name: 'Dendritic cells', desc: 'cells that sample tissue and carry what they collect to lymph nodes',
    sq: [0, 2, 2, 0, 1, 0, 0, 0, 0, 0], bn: row('Dendritic cells'), total: 47.5, grams: 106, wsq: 11 },
  { id: 'plasma', name: 'Plasma cells', desc: 'cells that secrete antibodies in bulk, most of them in the gut wall',
    sq: [0, 0, 0, 0, 0, 0, 2, 0, 0, 0], bn: row('Plasma cells'), total: 17.7, grams: 27, wsq: 3 },
  { id: 'nk', name: 'NK cells', desc: 'natural killers of stressed or infected cells',
    sq: [1, 0, 0, 0, 0, 0, 0, 1, 0, 0], bn: row('NK cells'), total: 17.7, grams: 3.8, wsq: 0 },
];
const LOWER = { neutrophil: 'neutrophils', tcell: 'T cells', bcell: 'B cells', macrophage: 'macrophages', mast: 'mast cells', other: 'other cells', dc: 'dendritic cells', plasma: 'plasma cells', nk: 'NK cells' };
const GBY = Object.fromEntries(GROUPS.map((g) => [g.id, g]));
for (const G of GROUPS) {
  G.count = G.sq.reduce((a, b) => a + b, 0);
  G.placeOf = [];
  G.sq.forEach((n, p) => { for (let k = 0; k < n; k++) G.placeOf.push(p); });
}

const SOURCE = ['Estimates for a reference 73-kg adult man ', { text: '(Sender et al., 2023)', href: '#src-1', label: 'Source 1' },
  '. Each number has wide error bars. Blank combinations mean ‘not estimated’, not ‘absent’. For example, dendritic cells also live in the gut and lungs.'];
const CITE = 'Sender et al. 2023';
const VIEWS = [
  { value: 'place', label: 'By place' },
  { value: 'type', label: 'By type' },
  { value: 'weight', label: 'By weight' },
];
// The unit, written out once under the finding (two lines on the phone).
const UNIT = {
  place: ['1 square = 10 billion cells', '184 squares ≈ 1.8 trillion cells'],
  type: ['1 square = 10 billion cells', '184 squares ≈ 1.8 trillion cells'],
  weight: ['1 square = 10 grams of cells', '122 squares ≈ 1.2 kg'],
};
// The one line each view's picture states (the captions carry the story).
const FINDINGS = {
  place: 'Four in five are in bone marrow and other lymphoid organs; 2% in blood',
  type: 'Neutrophils and T cells are the most numerous',
  weight: 'Macrophages: a tenth of the cells, nearly half the weight',
};
// The rows the bracket of the place view gathers, and what it says: the lymphoid organs (places 0–3).
const LYMPHOID = { from: 'marrow', to: 'thymus', text: 'four in five' };
// The subject of the type views when nothing is selected: the two largest groups, the heaviest group.
const SUBJECTS = { type: ['neutrophil', 'tcell'], weight: ['macrophage'] };
const HEADS = [{ after: 'marrow', text: 'Other lymphoid organs · 39%' }, { after: 'thymus', text: 'Tissues · 19%' }];

// ------------------------------------------------------------------ formatting
/** Two significant figures, as words-friendly text: 591.8 → '590', 66.5 → '67', 8.5 → '8.5', 9.0 → '9'. */
function sig2(v) {
  if (v >= 100) return String(Math.round(v / 10) * 10);
  if (v >= 10) return String(Math.round(v + 1e-9));
  return String(Math.round(v * 10 + 1e-9) / 10);
}
const gramsText = (G) => (G.grams < 10 ? '4' : sig2(G.grams));
const one = (v) => (v === 0 ? '' : v.toFixed(1));
const countText = (G) => `≈ ${sig2(G.total)} billion`;
const weightText = (G) => `≈ ${gramsText(G)} g`;
/** who lives in a place, most numerous first: [{ G, v }] */
const whoIn = (p) => GROUPS.map((G) => ({ G, v: G.bn[p] })).filter((d) => d.v >= 0.05).sort((a, b) => b.v - a.v);
const allText = (G) => `All ${LOWER[G.id]}: ${countText(G)}`;
const placeId = (p) => `place-${PLACES[p].id}`;
/** the places a group lives in, largest first: [{ p, v }] */
const whereOf = (G) => G.bn.map((v, p) => ({ p, v })).filter((d) => d.v >= 0.05).sort((a, b) => b.v - a.v);

// ------------------------------------------------------------------ units (one per square object)
// Each group owns max(count squares, weight squares) units; unit k of a group is the k-th square of
// that group in every view, so most squares keep their identity across views.
const UNITS = [];
for (const G of GROUPS) {
  const n = Math.max(G.count, G.wsq);
  for (let k = 0; k < n; k++) UNITS.push({ grp: G.id, k });
}
const placeOfUnit = (u) => (u.k < GBY[u.grp].count ? GBY[u.grp].placeOf[u.k] : null);
const shownIn = (u, v) => u.k < (v === 'weight' ? GBY[u.grp].wsq : GBY[u.grp].count);

// ------------------------------------------------------------------ tones (rule 20: the entities' own)
// The subject square takes the cell's deep tone (the nucleus of its glyph, outlined in its membrane
// line), with one facet turned from the light, as the kit's tiles have; a context square its pale body and line. Mast cells keep their indigo granules, plasma cells
// the B-cell tone with a hatch, so neither is told apart by hue alone.
const ENT = { neutrophil: 'neutrophil', tcell: 'cd8', bcell: 'bCell', macrophage: 'macrophage', mast: 'mast', dc: 'dc', plasma: 'bCell', nk: 'nk' };
// The NK cell's body is a tint of its own brown, as a T cell's is of its blue: the kit's peach is the macrophage's too.
const brown = (emph) => { const n = F.quiet(F.CELL.nk.nuc, emph), k = emph === 'subject' ? 1 : 0.8; return { lit: F.mix(F.INK.plate, n.base, 0.5 * k), sh: F.mix(F.INK.plate, n.deep, 0.52 * k) }; };
function looks(id) {
  if (id === 'other') {
    return { s: { fill: F.INK.lead, line: F.INK.type2, facet: F.mix(F.INK.lead, F.INK.type2, 0.55) }, c: { fill: F.ROLE.none.lit, line: F.ROLE.none.line } };
  }
  const S = F.tone(ENT[id], 'subject'), X = F.tone(ENT[id], 'context');
  if (id === 'mast') return { s: { fill: S.lit, line: S.line, dot: F.ROLE.granM.lit, facet: F.mix(S.lit, S.line, 0.3) }, c: { fill: X.lit, line: X.line, dot: F.mix(F.ROLE.granM.lit, X.lit, 0.55) } };
  if (id === 'plasma') return { s: { fill: S.lit, line: S.line, hatch: S.line, facet: F.mix(S.lit, S.line, 0.3) }, c: { fill: X.lit, line: X.line, hatch: X.line } };
  return { s: { fill: S.nuc, line: S.line, facet: F.mix(S.nuc, S.line, 0.5) }, c: { fill: id === 'nk' ? brown('context').lit : X.lit, line: X.line } };
}
const LOOK = Object.fromEntries(GROUPS.map((G) => [G.id, looks(G.id)]));

// ------------------------------------------------------------------ the cells themselves
// A cell's radius, in units of a cell of 1 ng: the cube root of its mean mass (grams / billions = ng).
const SIZE = Object.fromEntries(GROUPS.map((G) => [G.id, Math.cbrt(G.grams / G.total)]));
const SCALE_NOTE = 'cells to one scale';
// 'Other cells' is a mixture, so its cell is a monocyte in the squares' stone and no type's own colour
const stone = (emph) => { const n = F.ROLE.none, k = emph === 'subject' ? 0 : 0.45; return { lit: F.mix(n.lit, F.INK.plate, k), sh: F.mix(n.sh, F.INK.plate, k), nuc: F.mix(F.INK.lead, n.lit, k), nucSh: F.mix(F.INK.type2, n.lit, 0.3 + k), line: F.mix(F.INK.type2, n.lit, k * 0.6) }; };
/** One cell of a group, about r in radius (a dendritic cell's arms reach a little past it). */
function drawCell(p, id, x, y, r, emph) {
  const o = { x, y, r, emph };
  switch (id) {
    case 'neutrophil': return F.neutrophil(p, { ...o, seed: 4 });
    case 'tcell': return F.killerT(p, { ...o, seed: 3 });
    case 'bcell': return F.bCell(p, { ...o, seed: 6, bcr: 0 });
    case 'macrophage': return F.macrophage(p, { ...o, r: r * 0.94, seed: 5 });
    case 'mast': return F.mastCell(p, { ...o, seed: 7 });
    case 'dc': return F.dendritic(p, { ...o, r: r * 0.62, seed: 9 });
    case 'plasma': return F.plasmaCell(p, { ...o, secreting: false, ang: 205 });
    case 'nk': return F.nkCell(p, { ...o, seed: 5 }).recolor(brown(emph));
    default: {
      const c = F.monocyte(p, { ...o, seed: 5 }), t = stone(emph);
      c.recolor(t).nucleus.grp.querySelectorAll('[stroke]:not([stroke="none"])').forEach((n) => n.setAttribute('stroke', t.line));   // its nucleus's contour too
      return c;
    }
  }
}

// ------------------------------------------------------------------ layouts
const LAYOUTS = {
  desktop: { w: 1152, h: 646 },
  tablet: { w: 600, h: 840 },
  compact: { w: 328, h: 958 },
};
// m: margin. top: the first row. nameX: right edge of the names. bx: the reference line, where the
// bars start. sq, gap: a square and the space between squares. k: squares across a bar. rowP, rowT: row
// pitch in the place view and in the type views. cell: the drawn cells' column in the type views, k px to a
// cell of 1 ng, centred on x (left of the names) or ending at right (at the plate's edge, past the bars). panel:
// the right column (desktop); bracket: the x of the lymphoid organs' bracket; slot: the key or the details under the plot (narrower layouts).
const GEO = {
  desktop: { m: 36, headY: 50, headW: 740, headLines: 1, unitLines: 1, top: 98, nameX: 188, bx: 204, sq: 12, gap: 2, k: 2,
    rowP: 40, rowT: 52, headH: 30, bloodGap: 10, valGap: 10, valueUnder: false, rowFs: 15, bracket: 776, cell: { k: 14.6, x: 58 },
    panel: { x: 836, w: 280, sep: 800 }, slot: null, where: 4 },
  tablet: { m: 20, headY: 40, headW: 574, headLines: 1, unitLines: 1, top: 88, nameX: 144, bx: 158, sq: 10, gap: 2, k: 3,
    rowP: 44, rowT: 54, headH: 28, bloodGap: 8, valGap: 9, valueUnder: false, rowFs: 15, bracket: 524, cell: { k: 14.6, right: 580 },
    panel: null, slot: { cols: 3, rowH: 40, gap: 30, detailsH: 162 }, where: 3 },
  compact: { m: 14, headY: 32, headW: 300, headLines: 2, unitLines: 2, top: 114, nameX: 108, bx: 120, sq: 8, gap: 2, k: 4,
    rowP: 46, rowT: 52, headH: 26, bloodGap: 8, valGap: 8, valueUnder: true, rowFs: 14, bracket: 317, cell: { k: 12, right: 315 },
    panel: null, slot: { cols: 2, rowH: 37, gap: 26, detailsH: 245 }, where: 3 },
};

const STYLE = `
[data-figure="${ID}"] svg .cz-sq { cursor: pointer; }
[data-figure="${ID}"] svg .cz-leg, [data-figure="${ID}"] svg .cz-band, [data-figure="${ID}"] svg .cz-partial { cursor: pointer; outline: none; }
[data-figure="${ID}"] svg .cz-leg__band, [data-figure="${ID}"] svg .cz-band { fill: transparent; }
[data-figure="${ID}"] svg .cz-leg:hover .cz-leg__band, [data-figure="${ID}"] svg .cz-band.is-hover { fill: var(--ck-hover); }
[data-figure="${ID}"] svg .cz-leg.is-on .cz-leg__band, [data-figure="${ID}"] svg .cz-band.is-on { fill: var(--ck-band); }
[data-figure="${ID}"] svg .cz-leg:focus-visible .cz-leg__band, [data-figure="${ID}"] svg .cz-band.is-focus { stroke: var(--stage-focus); stroke-width: 2px; }
[data-figure="${ID}"] svg .cz-leg__hit { fill: transparent; }
[data-figure="${ID}"] svg .cz-l-typeVals text, [data-figure="${ID}"] svg .cz-l-weightVals text, [data-figure="${ID}"] svg .cz-l-place text { pointer-events: none; }
[data-figure="${ID}"] svg .cz-cell, [data-figure="${ID}"] svg .cz-bracket { pointer-events: none; }
[data-figure="${ID}"] svg .cz-bracket path { fill: none; stroke: ${F.INK.type2}; stroke-width: 1.4px; stroke-linecap: round; stroke-linejoin: round; }
[data-figure="${ID}"] svg .cz-ring { fill: none; stroke: ${F.INK.type}; stroke-width: 2px; pointer-events: none; }
[data-figure="${ID}"] .cz-numbers { flex-basis: 100%; min-width: 0; font-family: var(--font-ui); }
[data-figure="${ID}"] .cz-numbers > summary { display: inline-flex; align-items: center; gap: 6px; min-height: 44px; padding: 0 14px; border: 1px solid var(--rule-strong, var(--line)); border-radius: 999px;
  font-size: 14px; font-weight: 500; color: var(--fg-2); cursor: pointer; list-style: none; }
[data-figure="${ID}"] .cz-numbers > summary::-webkit-details-marker { display: none; }
[data-figure="${ID}"] .cz-numbers > summary::before { content: ""; width: 0; height: 0; border-left: 5px solid currentColor; border-top: 4px solid transparent; border-bottom: 4px solid transparent; transition: transform var(--dur-2) ease; }
[data-figure="${ID}"] .cz-numbers[open] > summary::before { transform: rotate(90deg); }
[data-figure="${ID}"] .cz-numbers > summary:hover { color: var(--fg); }
[data-figure="${ID}"] .cz-table-wrap { margin-top: 10px; max-width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch; border: 1px solid var(--line); }
[data-figure="${ID}"] .cz-table { border-collapse: collapse; font-size: 13px; line-height: 1.3; color: var(--fg); font-variant-numeric: tabular-nums; white-space: nowrap; min-width: 100%; }
[data-figure="${ID}"] .cz-table-cap { margin: 10px 0 0; font-size: 12px; line-height: 1.45; color: var(--fg-3); }
[data-figure="${ID}"] .cz-table th, [data-figure="${ID}"] .cz-table td { padding: 5px 8px; text-align: right; border-top: 1px solid var(--line); }
[data-figure="${ID}"] .cz-table thead th { font-weight: 600; color: var(--fg-2); border-top: 0; vertical-align: bottom; white-space: normal; min-width: 3.6em; }
[data-figure="${ID}"] .cz-table th[scope="row"] { text-align: left; font-weight: 600; position: sticky; left: 0; background: var(--halo); }
[data-figure="${ID}"] .cz-table .is-total { font-weight: 650; }
[data-figure="${ID}"].is-compact .fig__controls .segmented, [data-figure="${ID}"].is-compact .fig__controls .segmented__track { width: 100%; }
[data-figure="${ID}"].is-compact .fig__controls .segmented__opt { flex: 1 1 0; justify-content: center; padding: 0 0.4rem; }
`;
function injectCSS() {
  if (document.getElementById(`${ID}-css`)) return;
  const s = document.createElement('style');
  s.id = `${ID}-css`;
  s.textContent = STYLE;
  document.head.append(s);
}

export default async function mount(fig, ctx) {
  injectCSS();
  const { gsap } = ctx;

  let view = 'place';
  let G = GEO.desktop;
  let E = null;            // everything drawn for the current layout (refilled by draw)
  let pin = null;          // the selection a click, tap or key made: { type }, { place }, or a square's { type, place }
  let hover = null;        // a mouse preview: the same
  let hot = -1;            // the square a selection came from (ringed)
  let tl = null;           // the running view change
  let seg = null;
  let focusId = null;      // the name that holds the keyboard stop
  let hoverSq = -1;        // the square a mouse preview came from
  let idle = null;         // the rows' cells still to be drawn

  // The place view's details on narrow layouts: the foundation's card under the stage.
  const card = ctx.ui.infoCard({ placement: 'below', empty: null, closable: true });
  card.el.classList.add('ck-info');
  card.el.querySelector('.info-card__close')?.addEventListener('click', () => setPin(null), { signal: ctx.signal });

  ctx.track({ pause: () => tl?.pause(), resume: () => tl?.resume(), stop: () => tl?.kill() });

  // ---------------------------------------------------------------- geometry
  function placeRows() {
    const y = {}; const heads = [];
    let at = G.top;
    PLACES.forEach((P) => {
      if (P.id === 'blood') at += G.bloodGap;
      y[P.id] = at; at += G.rowP;
      const h = HEADS.find((q) => q.after === P.id);
      if (h) { heads.push({ text: h.text, y: at }); at += G.headH; }
    });
    return { y, heads, bottom: at };
  }
  function typeRows() {
    const y = {};
    let at = G.top;
    for (const Gr of GROUPS) { y[Gr.id] = at; at += G.rowT; }
    return { y, bottom: at };
  }

  // ---------------------------------------------------------------- squares
  function squareLook(p, id, which, s) {
    const lk = LOOK[id][which];
    const h = s / 2;
    let fill = lk.fill;
    if (lk.dot || lk.hatch || lk.facet) {
      const pid = defId(p, 'cz-pat', `${id}-${which}-${s}`);
      if (!E.defs.querySelector(`#${CSS.escape(pid)}`)) {
        const pat = F.el('pattern', { id: pid, patternUnits: 'userSpaceOnUse', x: -h, y: -h, width: s, height: s }, E.defs);
        F.el('rect', { width: s, height: s, style: { fill: lk.fill } }, pat);
        if (lk.facet) { const e = 0.5 + s * 0.15; F.el('path', { d: `M${s},0V${s}H0V${F.fx(s - e)}H${F.fx(s - e)}V0Z`, style: { fill: lk.facet } }, pat); }
        if (lk.dot) {
          const r = Math.max(0.9, s * 0.11);
          for (const [a, b] of [[0.32, 0.32], [0.68, 0.68], [0.7, 0.3], [0.3, 0.7]]) F.el('circle', { cx: s * a, cy: s * b, r, style: { fill: lk.dot } }, pat);
        } else if (lk.hatch) {
          const w = Math.max(1, s * 0.12);
          for (const o of [-0.5, 0, 0.5, 1]) F.el('line', { x1: s * o, y1: s, x2: s * (o + 1), y2: 0, style: { stroke: lk.hatch, strokeWidth: `${w}px` } }, pat);
        }
      }
      fill = `url(#${pid})`;
    }
    return F.el('rect', { x: -h + 0.5, y: -h + 0.5, width: s - 1, height: s - 1, rx: s * 0.13, style: { fill, stroke: lk.line, strokeWidth: '1px' } }, p);
  }
  // A key swatch, at the bar's square size and in both strengths: it pales with the squares it stands for.
  function swatch(p, id, x, y, s) {
    const g = F.g(p, { transform: `translate(${F.fx(x + s / 2)} ${F.fx(y)})` });
    squareLook(g, id, 'c', s);
    return squareLook(g, id, 's', s);
  }

  // A cell in both strengths, the subject's over the context's, so that emphasis fades as the squares' does. The
  // context one is drawn when it is first wanted (under()).
  function portrait(p, id, x, y, r, slot) {
    const g = F.g(p, { class: 'cz-cell' }), s = F.g(g);
    drawCell(s, id, x, y, r, 'subject');
    let c = null;
    slot[id] = { s, under() { if (!c) { c = F.g(g); g.insertBefore(c, s); drawCell(c, id, x, y, r, 'context'); } } };
  }
  // The rows' cells, not seen in the first view, are drawn in the browser's idle time, or at once when a type view opens.
  function drawRowCell() {
    const id = E.due.shift();
    if (!id) return true;
    const r = G.cell.k * SIZE[id];
    portrait(E.layers.names, id, G.cell.x ?? G.cell.right - r, E.T.y[id] + G.rowT / 2, r, E.cells.row);
    E.cells.row[id].under();
    E.cells.row[id].s.style.opacity = 0;
    return false;
  }

  // Square centres per view: bars k squares across, filled column by column from the reference line.
  function computeTargets(P, T) {
    const pitch = G.sq + G.gap, barH = G.k * pitch - G.gap;
    const at = (rowY, rowH, j) => ({ x: G.bx + Math.floor(j / G.k) * pitch + G.sq / 2, y: rowY + rowH / 2 - barH / 2 + (j % G.k) * pitch + G.sq / 2 });
    const ends = { place: {}, type: {}, weight: {} };
    const out = { place: new Array(UNITS.length).fill(null), type: new Array(UNITS.length).fill(null), weight: new Array(UNITS.length).fill(null) };
    const order = (i) => GROUPS.findIndex((Gr) => Gr.id === UNITS[i].grp);
    PLACES.forEach((Pl, p) => {
      const members = UNITS.map((u, i) => i).filter((i) => shownIn(UNITS[i], 'place') && placeOfUnit(UNITS[i]) === p).sort((a, b) => order(a) - order(b) || UNITS[a].k - UNITS[b].k);
      members.forEach((i, j) => { out.place[i] = at(P.y[Pl.id], G.rowP, j); });
      ends.place[Pl.id] = G.bx + Math.ceil(members.length / G.k) * pitch - G.gap;
    });
    for (const v of ['type', 'weight']) {
      for (const Gr of GROUPS) {
        const members = UNITS.map((u, i) => i).filter((i) => UNITS[i].grp === Gr.id && shownIn(UNITS[i], v));
        members.forEach((i, j) => { out[v][i] = at(T.y[Gr.id], G.rowT, j); });
        ends[v][Gr.id] = members.length ? G.bx + Math.ceil(members.length / G.k) * pitch - G.gap : G.bx + G.sq;
      }
    }
    return { pos: out, ends, barH };
  }

  // ---------------------------------------------------------------- draw
  function draw(root, L) {
    G = GEO[L.name];
    const narrow = !G.panel;
    card.el.style.display = narrow ? '' : 'none';
    if (!narrow) card.hide();
    if (tl) { tl.kill(); tl = null; }
    idle?.cancel();
    const ck = chartRoot(root, { plate: true });
    ck.style.setProperty('--ck-row-fs', `${G.rowFs}px`);
    const P = placeRows(), T = typeRows();
    E = { root, ck, P, T, defs: F.el('defs', {}, ck), layers: {}, sq: [], cells: { row: {}, key: {} }, due: GROUPS.map((Gr) => Gr.id), handles: [], bands: {}, swatches: {}, emph: new Array(UNITS.length).fill(-1) };
    const tg = computeTargets(P, T);
    E.pos = tg.pos; E.ends = tg.ends;

    E.head = headline(ck, { x: G.m, y: G.headY, w: G.headW, text: FINDINGS[view], lines: G.headLines });
    E.unitY = G.headY + (G.headLines - 1) * 21 + 22;
    E.unitG = F.g(ck, { class: 'cz-unit' });
    drawUnit();

    const layer = (name) => (E.layers[name] = F.g(ck, { class: `cz-l-${name}` }));
    // back: the bands under the rows
    const backPlace = layer('backPlace');
    const backType = layer('backType');
    const bandX0 = G.m - 8, bandX1 = G.panel ? G.panel.sep - 16 : L.w - G.m + 8;
    {
      const y = P.y.blood;
      F.el('rect', { x: bandX0, y, width: bandX1 - bandX0, height: G.rowP, 'data-fk-ground': '', style: { fill: C.band } }, backPlace);
    }
    // each row whole is a target: it picks its place, or its cell type
    const rowBand = (p, id, y, height, sel) => {
      const b = (E.bands[id] = F.el('rect', { class: 'cz-band', x: bandX0, y, width: bandX1 - bandX0, height, 'data-fk-ground': '', 'data-row': id }, p));
      ctx.on(b, 'pointerenter', (e) => { if (e.pointerType === 'mouse') setHover(sel); });
      ctx.on(b, 'pointerleave', (e) => { if (e.pointerType === 'mouse') setHover(null); });
      ctx.on(b, 'click', () => togglePin(sel));
    };
    PLACES.forEach((Pl, k) => rowBand(backPlace, placeId(k), P.y[Pl.id], G.rowP, { place: k }));
    for (const Gr of GROUPS) rowBand(backType, Gr.id, T.y[Gr.id], G.rowT, { type: Gr.id });

    // the reference line each bar grows from: one per group of rows
    const rule = (p, y0, y1) => F.el('line', { class: 'ck-axis', x1: G.bx - 6, x2: G.bx - 6, y1: y0 + 4, y2: y1 - 4 }, p);
    const groupsOf = [['marrow', 'marrow'], ['nodes', 'thymus'], ['skin', 'elsewhere'], ['blood', 'blood']];
    for (const [a, b] of groupsOf) rule(backPlace, P.y[a], P.y[b] + G.rowP);
    rule(backType, T.y[GROUPS[0].id], T.bottom);

    // squares
    const sqL = layer('sq');
    UNITS.forEach((u) => {
      const g = F.g(sqL, { class: 'cz-sq', 'data-group': u.grp });
      const c = squareLook(g, u.grp, 'c', G.sq);
      const s = squareLook(g, u.grp, 's', G.sq);
      E.sq.push({ g, c, s });
    });
    E.ring = F.el('rect', { class: 'cz-ring', x: -G.sq / 2 - 2, y: -G.sq / 2 - 2, width: G.sq + 4, height: G.sq + 4, rx: 2.5, visibility: 'hidden' }, ck);

    // front: names, values, group heads
    const fPlace = layer('place');
    const fNames = layer('names');
    const fType = layer('typeVals');
    const fWeight = layer('weightVals');
    const nameAt = (p, y, rowH, str, cls = '') => {
      const cy = y + rowH / 2;
      const ls = [str];
      const y0 = G.valueUnder ? cy - 2 - (ls.length - 1) * 15 : cy + 5;
      return F.lines(p, G.nameX, y0, ls, `ck-row__label ${cls}`.trim(), { lh: 15, anchor: 'end' });
    };
    const valueAt = (p, y, rowH, end, str, strong = false) => {
      const cy = y + rowH / 2;
      if (G.valueUnder) return F.text(p, G.nameX, cy + 14, str, `ck-val${strong ? ' is-strong' : ''}`, { anchor: 'end' });
      return F.text(p, end + G.valGap, cy + 4.5, str, `ck-val${strong ? ' is-strong' : ''}`);
    };
    for (const [k, Pl] of PLACES.entries()) {
      const hd = F.g(fPlace, { class: 'cz-leg', role: 'button', tabindex: -1, 'aria-pressed': 'false', 'data-place': Pl.id,
        'aria-label': `${Pl.name}: about ${sig2(PLACE_TOTALS[k])} billion immune cells, ${Pl.share}% of them all. Highlight` });
      F.el('rect', { class: 'cz-leg__hit', x: bandX0, y: P.y[Pl.id], width: G.bx - 12 - bandX0, height: G.rowP }, hd);
      nameAt(hd, P.y[Pl.id], G.rowP, Pl.name);
      wireHandle(hd, placeId(k), 'place', { place: k });
      valueAt(fPlace, P.y[Pl.id], G.rowP, E.ends.place[Pl.id], Pl.id === 'blood' ? 'only ~2%' : `${Pl.share}%`, Pl.id === 'blood');
    }
    for (const h of P.heads) F.caps(fPlace, G.m, h.y + G.headH / 2 + 4, h.text);
    {
      // the finding, on the rows it adds up
      const b = F.g(fPlace, { class: 'cz-bracket' }), y0 = P.y[LYMPHOID.from] + 6, y1 = P.y[LYMPHOID.to] + G.rowP - 6, x = G.bracket;
      F.el('path', { d: `M${x - 6},${y0}H${x}V${y1}H${x - 6}` }, b);
      F.text(b, x - 11, P.y[G.valueUnder ? 'spleen' : 'nodes'] + G.rowP / 2 + 5, LYMPHOID.text, 'fk-name', { anchor: 'end', fill: F.INK.type });
    }

    for (const Gr of GROUPS) {
      const y = T.y[Gr.id];
      const hd = F.g(fNames, { class: 'cz-leg', role: 'button', tabindex: -1, 'aria-pressed': 'false', 'data-group': Gr.id,
        'aria-label': `${Gr.name}: ${countText(Gr)} cells, ${weightText(Gr)}. Highlight` });
      F.el('rect', { class: 'cz-leg__hit', x: bandX0, y, width: G.bx - 12 - bandX0, height: G.rowT }, hd);
      nameAt(hd, y, G.rowT, Gr.name);
      wireHandle(hd, Gr.id, 'row', { type: Gr.id });
      valueAt(fType, y, G.rowT, E.ends.type[Gr.id], countText(Gr));
      valueAt(fWeight, y, G.rowT, E.ends.weight[Gr.id], weightText(Gr));
    }
    if (G.cell.x != null) F.note(fNames, G.m, T.bottom + 13, SCALE_NOTE);
    else F.note(fNames, G.cell.right, G.top - 6, SCALE_NOTE, { anchor: 'end' });
    // NK cells weigh ~4 g: less than one 10 g square, drawn as a partial square
    {
      const y = T.y.nk + G.rowT / 2;
      const pg = F.g(fWeight, { class: 'cz-partial', transform: `translate(${F.fx(G.bx + G.sq / 2)} ${F.fx(y - (G.k * (G.sq + G.gap) - G.gap) / 2 + G.sq / 2)})` });
      const part = (which) => {
        const lk = LOOK.nk[which], h = G.sq / 2, f = 0.38;
        const pgw = F.g(pg);
        F.el('rect', { x: -h + 0.5, y: -h + 0.5 + (G.sq - 1) * (1 - f), width: G.sq - 1, height: (G.sq - 1) * f, rx: 1, style: { fill: lk.fill } }, pgw);
        F.el('rect', { x: -h + 0.5, y: -h + 0.5, width: G.sq - 1, height: G.sq - 1, rx: G.sq * 0.13, style: { fill: 'none', stroke: lk.line, strokeWidth: '1px' } }, pgw);
        return pgw;
      };
      E.partial = { c: part('c'), s: part('s'), g: pg };
      ctx.on(pg, 'click', () => togglePin({ type: 'nk' }));
      ctx.on(pg, 'pointerenter', (e) => { if (e.pointerType === 'mouse') setHover({ type: 'nk' }); });
      ctx.on(pg, 'pointerleave', (e) => { if (e.pointerType === 'mouse') setHover(null); });
      const nx = G.valueUnder ? G.bx + G.sq + 8 : E.ends.weight.nk + G.valGap + 46;
      F.text(fWeight, nx, y + 4.5, 'less than one square', 'fk-ctx', { fill: F.INK.type3 });
    }

    // the key (place view) and the details: the right column, or the slot under the plot
    const fKey = layer('key');
    E.detail = layer('detail');
    let footY;
    if (G.panel) {
      const { x, w, sep } = G.panel;
      F.el('line', { x1: sep, x2: sep, y1: G.top - 2, y2: Math.max(P.bottom, T.bottom), stroke: F.INK.frame, 'stroke-width': 1 }, ck);
      E.keyBottom = drawKey(fKey, x, G.top + 12, w, 1);
      E.detailY = { place: E.keyBottom + 34, type: G.top + 12, weight: G.top + 12 };
      E.detailW = w; E.detailX = x;
      footY = Math.max(P.bottom, T.bottom) + 38;
    } else {
      const S = G.slot;
      const ky = P.bottom + S.gap;
      E.keyBottom = drawKey(fKey, G.m, ky, L.w - 2 * G.m, S.cols);
      E.detailY = { place: null, type: T.bottom + S.gap, weight: T.bottom + S.gap };
      E.detailW = L.w - 2 * G.m; E.detailX = G.m;
      footY = Math.max(E.keyBottom, T.bottom + S.gap + S.detailsH) + 30;
    }
    const src = sourceLine(ck, { x: G.m, y: footY, w: (G.panel ? G.panel.sep - 24 : L.w - G.m) - G.m, text: SOURCE });
    E.footBottom = src.bottom;
    if (src.bottom + 24 > L.h) console.warn(`[${ID}] ${L.name}: the foot ends at ${src.bottom}, the plate at ${L.h}`);

    // pointer on the squares: a mouse hover previews its type (and place), a click pins it; on the phone the
    // squares are too small to hit, and under a finger anywhere, so there a tap takes the row
    const byRow = (e) => G.valueUnder || e.pointerType === 'touch';
    ctx.on(sqL, 'pointerover', (e) => { if (e.pointerType !== 'mouse') return; const i = unitAt(e.target); if (i >= 0) { if (byRow(e)) setHover(rowSel(i)); else setHover(squareSel(i), i); } });
    ctx.on(sqL, 'pointerout', (e) => { if (e.pointerType !== 'mouse') return; if (unitAt(e.relatedTarget) < 0) setHover(null); });
    ctx.on(sqL, 'click', (e) => { const i = unitAt(e.target); if (i >= 0) { if (byRow(e)) togglePin(rowSel(i)); else togglePin(squareSel(i), i); } });

    applyView(true);
    idle = F.later(drawRowCell);
  }

  function drawUnit() {
    const g = E.unitG;
    g.replaceChildren();
    const s = 11, y = E.unitY;
    F.el('rect', { x: G.m + 0.5, y: y - s + 1.5, width: s - 1, height: s - 1, rx: s * 0.13, style: { fill: 'none', stroke: F.INK.type2, strokeWidth: '1px' } }, g);
    const [a, b] = UNIT[view];
    if (G.unitLines > 1) F.lines(g, G.m + s + 7, y, [a, b], 'ck-unit', { lh: 16 });
    else F.text(g, G.m + s + 7, y, `${a} · ${b}`, 'ck-unit');
  }

  // The key: one name per cell type with its subject swatch and its cell (here all of one size: which cell is which,
  // not how large); each is a highlight control.
  function drawKey(p, x, y, w, cols) {
    F.caps(p, x, y, 'Cell types');
    if (G.slot) F.text(p, x + w, y, 'Tap one, or a row, for its numbers', 'fk-gloss', { anchor: 'end', fill: F.INK.type2 });
    const rh = G.slot ? G.slot.rowH : 26;
    const colW = w / cols;
    const per = Math.ceil(GROUPS.length / cols);
    const s = Math.min(12, G.sq + 2);
    let bottom = y;
    GROUPS.forEach((Gr, i) => {
      const cx = x + Math.floor(i / per) * colW, cy = y + 10 + (i % per) * rh;
      const hd = F.g(p, { class: 'cz-leg', role: 'button', tabindex: -1, 'aria-pressed': 'false', 'data-group': Gr.id, 'aria-label': `Highlight ${LOWER[Gr.id]}` });
      F.el('rect', { class: 'cz-leg__band', x: cx - 6, y: cy, width: colW - 4, height: rh, 'data-fk-ground': '' }, hd);
      E.swatches[Gr.id] = swatch(hd, Gr.id, cx, cy + rh / 2, s);
      portrait(hd, Gr.id, cx + s + 20, cy + rh / 2, 10.5, E.cells.key);
      F.text(hd, cx + s + 38, cy + rh / 2 + 4.5, Gr.name, 'fk-gloss', { fill: F.INK.type });
      wireHandle(hd, Gr.id, 'key', { type: Gr.id });
      bottom = Math.max(bottom, cy + rh);
    });
    return bottom;
  }

  /** A name as a control: kind 'place' or 'key' (the place view), 'row' (the type views); sel: what it picks. */
  function wireHandle(hd, id, kind, sel) {
    E.handles.push({ el: hd, id, kind, sel });
    ctx.on(hd, 'click', () => togglePin(sel));
    ctx.on(hd, 'pointerenter', (e) => { if (e.pointerType === 'mouse') setHover(sel); });
    ctx.on(hd, 'pointerleave', (e) => { if (e.pointerType === 'mouse') setHover(null); });
    ctx.on(hd, 'focus', () => {
      focusId = id;
      let kb = true;
      try { kb = hd.matches(':focus-visible'); } catch { /* older engines: show the ring */ }
      E.bands[id]?.classList.toggle('is-focus', kind !== 'key' && kb);
    });
    ctx.on(hd, 'blur', () => { E.bands[id]?.classList.remove('is-focus'); });
    ctx.on(hd, 'keydown', (e) => {
      const list = activeHandles();
      const i = list.findIndex((h) => h.id === id);
      let j = null;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') j = Math.min(list.length - 1, i + 1);
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') j = Math.max(0, i - 1);
      else if (e.key === 'Home') j = 0;
      else if (e.key === 'End') j = list.length - 1;
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); togglePin(sel); return; }
      else if (e.key === 'Escape') { if (pin) { e.preventDefault(); setPin(null); } return; }
      if (j == null) return;
      e.preventDefault();
      focusId = list[j].id;
      syncTabStops();
      list[j].el.focus();
    });
  }
  const activeHandles = () => E.handles.filter((h) => (view === 'place' ? h.kind !== 'row' : h.kind === 'row'));
  function syncTabStops() {
    const list = activeHandles();
    const cur = list.find((h) => h.id === focusId) || list.find((h) => pin && same(h.sel, pin)) || list[0];
    for (const h of E.handles) h.el.setAttribute('tabindex', h === cur ? 0 : -1);
  }

  const unitAt = (t) => {
    const g = t?.closest?.('.cz-sq');
    if (!g) return -1;
    const i = E.sq.findIndex((q) => q.g === g);
    return i >= 0 && shownIn(UNITS[i], view) ? i : -1;
  };
  const squareSel = (i) => ({ type: UNITS[i].grp, place: view === 'weight' ? null : placeOfUnit(UNITS[i]) });
  const rowSel = (i) => (view === 'place' ? { place: placeOfUnit(UNITS[i]) } : { type: UNITS[i].grp });

  // ---------------------------------------------------------------- selection
  const same = (a, b) => (a?.type ?? null) === (b?.type ?? null) && (a?.place ?? null) === (b?.place ?? null);
  function togglePin(sel, square = -1) {
    setPin(same(sel, pin) ? null : sel, square);
  }
  function setPin(sel, square = -1) {
    pin = sel;
    hot = sel ? square : -1;
    hover = null;
    if (sel && !sel.type) {
      const Pl = PLACES[sel.place];
      ctx.announce(`${Pl.name}: about ${sig2(PLACE_TOTALS[sel.place])} billion immune cells, ${Pl.share}% of them all.`);
    } else if (sel) {
      const Gr = GBY[sel.type];
      ctx.announce(sel.place != null && view !== 'weight'
        ? `${Gr.name} ${PLACES[sel.place].in}: about ${sig2(Gr.bn[sel.place])} billion`
        : `${Gr.name} highlighted: about ${sig2(Gr.total)} billion cells, about ${gramsText(Gr)} grams.`);
    }
    applySelection();
  }
  function setHover(sel, square = -1) {
    if (same(sel, hover) && (sel == null || square === hoverSq)) return;
    hover = sel; hoverSq = sel ? square : -1;
    applySelection();
  }
  const current = () => hover || pin;

  function subjectTest() {
    const sel = current();
    if (sel?.type) return (i) => UNITS[i].grp === sel.type;
    if (sel) return (i) => placeOfUnit(UNITS[i]) === sel.place;
    if (view === 'place') return () => true;
    return (i) => SUBJECTS[view].includes(UNITS[i].grp);
  }

  function applyEmphasis(instant) {
    const isSub = subjectTest();
    const dur = instant || ctx.reducedMotion || !ctx.visible ? 0 : F.DUR.quick;
    const on = [], off = [];
    E.sq.forEach((q, i) => {
      const t = isSub(i) ? 1 : 0;
      if (E.emph[i] === t) return;
      E.emph[i] = t;
      (t ? on : off).push(q.s);
    });
    // the drawn cells and the key's swatches follow their squares: all in full until a type is picked
    const sel = current(), type = sel?.type;
    for (const [id, c] of Object.entries(E.cells.key)) { if (type) c.under(); (!type || type === id ? on : off).push(c.s, E.swatches[id]); }
    if (view !== 'place') while (!drawRowCell());
    for (const [id, c] of Object.entries(E.cells.row)) ((type ? type === id : view !== 'place' && SUBJECTS[view].includes(id)) ? on : off).push(c.s);
    const nk = type === 'nk';
    if (dur) {
      if (on.length) gsap.to(on, { opacity: 1, duration: dur, ease: 'none', overwrite: 'auto' });
      if (off.length) gsap.to(off, { opacity: 0, duration: dur, ease: 'none', overwrite: 'auto' });
    } else {
      if (on.length) gsap.set(on, { opacity: 1 });
      if (off.length) gsap.set(off, { opacity: 0 });
    }
    F.setAlpha(E.partial.s, nk ? 1 : 0);
  }

  function applySelection(instant = false) {
    if (!E) return;
    const sel = current();
    applyEmphasis(instant);
    for (const h of E.handles) {
      h.el.classList.toggle('is-on', h.kind === 'key' && sel?.type === h.id);
      h.el.setAttribute('aria-pressed', String(!!pin && (h.sel.type ? pin.type === h.id : same(pin, h.sel))));
    }
    const lit = !sel ? null : sel.type ? (view !== 'place' ? sel.type : null) : placeId(sel.place);
    for (const [id, b] of Object.entries(E.bands)) b.classList.toggle('is-on', id === lit);
    const sq = hover ? hoverSq : hot;
    if (sel && sq >= 0 && E.pos[view][sq]) {
      const p = E.pos[view][sq];
      E.ring.setAttribute('transform', `translate(${F.fx(p.x)} ${F.fx(p.y)})`);
      E.ring.setAttribute('visibility', 'visible');
    } else E.ring.setAttribute('visibility', 'hidden');
    drawDetails();
    syncTabStops();
  }

  // ---------------------------------------------------------------- details
  function drawDetails() {
    const g = E.detail;
    g.replaceChildren();
    const sel = current();
    const x = E.detailX, w = E.detailW;
    // narrow layouts: the place view's details go to the card under the stage (pinned only)
    if (!G.panel && view === 'place') {
      if (pin) showCard(pin); else card.hide();
      return;
    }
    card.hide();
    const y = E.detailY[view];
    // the tablet sets the details in two columns under the plot
    const two = !!G.slot && G.slot.cols > 2;
    const half = (w - 32) / 2, x2 = x + half + 32;
    let end;  // the last baseline of the details; the source of the numbers goes under it
    if (sel) {
      // under the desktop key (place view) there is room for less
      const where = G.panel && view === 'place' ? 3 : G.where;
      if (!sel.type) end = placeBlock(g, x, y, w, sel.place, 4);
      else if (sel.place != null && view !== 'weight') {
        if (two) end = Math.max(squareBlock(g, x, y, half, sel, 0, false), typeBrief(g, x2, y, half, sel.type, G.where, false));
        // the phone keeps a square's details to the height of a type's: two places, not three
        else end = squareBlock(g, x, y, w, sel, G.panel ? (view === 'place' ? 0 : G.where) : G.where - 1);
      } else if (two) end = Math.max(typeBlock(g, x, y, half, sel.type, 0), whereList(g, x2, y + 4, half, sel.type, G.where + 1));
      else end = typeBlock(g, x, y, w, sel.type, where);
    } else if (view === 'place') {
      textBlock(g, { x, y: y + 4, w, text: 'Hover over or tap a row, a square or a cell type to see its numbers.', className: 'ck-unit', lh: 17 });
      return;
    } else if (view === 'type') {
      if (two) end = Math.max(...SUBJECTS.type.map((id, k) => typeBrief(g, k ? x2 : x, y, half, id, 3, true)));
      else { const sp = G.panel ? 36 : 30; let yy = y; for (const id of SUBJECTS.type) yy = typeBrief(g, x, yy, w, id, G.panel ? 3 : 2, true) + sp; end = yy - sp; }
    } else if (two) end = Math.max(typeBlock(g, x, y, half, 'macrophage', 0), whereList(g, x2, y + 4, half, 'macrophage', G.where + 1));
    else end = typeBlock(g, x, y, w, 'macrophage', G.where);
    F.text(g, x, end + 26, CITE, 'fk-gloss', { fill: F.INK.type3 });
  }
  // The cell beside its name, at the key's size, where no row of the plot shows it (the place view). → the name's x
  function headCell(g, x, y, id) {
    if (view !== 'place') return x;
    drawCell(F.g(g, { 'data-fk-ids': `${ID}-cell-${id}` }), id, x + 11, y - 1.5, 10.5, 'subject');
    return x + 30;
  }
  function aboutRow(g, x, y, big, unit, sub) {
    F.caps(g, x, y, 'About');
    const b = F.text(g, x, y + 40, big, 'fk-read');
    let bw = 0;
    try { bw = b.getComputedTextLength(); } catch { /* not rendered */ }
    bw = bw || big.length * 22;
    F.text(g, x + bw + 10, y + 22, unit, 'fk-name');
    if (sub) F.text(g, x + bw + 10, y + 40, sub, 'fk-gloss', { fill: F.INK.type2 });
    return y + 40;
  }
  // a short table, in billions of cells: a caps head, then [name, value] rows
  function shortList(g, x, y, w, head, items) {
    F.caps(g, x, y, head);
    const vx = x + Math.min(w, 220);
    items.forEach(([name, v], i) => {
      F.text(g, x, y + 20 + i * 18, name, 'fk-gloss', { fill: F.INK.type });
      F.text(g, vx, y + 20 + i * 18, sig2(v), 'ck-val', { anchor: 'end' });
    });
    return y + 2 + items.length * 18;
  }
  // where a group lives: its largest places
  const whereList = (g, x, y, w, id, n) => (n ? shortList(g, x, y, w, 'Where, in billions of cells', whereOf(GBY[id]).slice(0, n).map((d) => [PLACES[d.p].name, d.v])) : y);
  // a place: how many of the immune cells are there, and which
  function placeBlock(g, x, y, w, p, n) {
    const Pl = PLACES[p];
    F.text(g, x, y + 4, Pl.name, 'fk-head');
    const yy = aboutRow(g, x, y + 36, sig2(PLACE_TOTALS[p]), 'billion cells', `${Pl.share}% of all immune cells`);
    return shortList(g, x, yy + 30, w, 'Which cells, in billions', whoIn(p).slice(0, n).map((d) => [d.G.name, d.v]));
  }
  function typeBlock(g, x, y, w, id, where) {
    const Gr = GBY[id];
    F.text(g, headCell(g, x, y, id), y + 4, Gr.name, 'fk-head');
    let yy = textBlock(g, { x, y: y + 26, w, text: Gr.desc, className: 'fk-gloss', fill: F.INK.type2, lh: 17 }).bottom + 32;
    yy = view === 'weight'
      ? aboutRow(g, x, yy, gramsText(Gr), 'grams', `${sig2(Gr.total)} billion cells`)
      : aboutRow(g, x, yy, sig2(Gr.total), 'billion cells', `${gramsText(Gr)} grams by weight`);
    return where ? whereList(g, x, yy + 30, w, id, where) : yy;
  }
  function squareBlock(g, x, y, w, sel, where, desc = true) {
    const Gr = GBY[sel.type], Pl = PLACES[sel.place];
    const hx = headCell(g, x, y, sel.type), t = textBlock(g, { x: hx, y: y + 4, w: w - (hx - x), text: `${Gr.name} ${Pl.in}`, className: 'fk-head', lh: 21 });
    let yy = aboutRow(g, x, t.bottom + 30, sig2(Gr.bn[sel.place]), 'billion cells', null);
    const all = view === 'place' ? `All immune cells ${Pl.in}: ≈ ${sig2(PLACE_TOTALS[sel.place])} billion` : allText(Gr);
    yy = textBlock(g, { x, y: yy + 26, w, text: all, className: 'fk-gloss', fill: F.INK.type2, lh: 17 }).bottom;
    if (desc) yy = textBlock(g, { x, y: yy + 22, w, text: `${Gr.name}: ${Gr.desc}`, className: 'fk-gloss', fill: F.INK.type2, lh: 17 }).bottom;
    return where ? whereList(g, x, yy + 30, w, sel.type, where) : yy;
  }
  // A group in brief: its name and count, what it is, and where most of it lives.
  function typeBrief(g, x, y, w, id, where, count) {
    const Gr = GBY[id];
    F.text(g, x, y + 4, Gr.name, 'fk-name');
    if (count) F.text(g, x + Math.min(w, 220), y + 4, countText(Gr), 'ck-val is-strong', { anchor: 'end' });
    const d = textBlock(g, { x, y: y + 22, w, text: Gr.desc, className: 'fk-gloss', fill: F.INK.type2, lh: 17 });
    return whereList(g, x, d.bottom + 30, w, id, where);
  }
  function showCard(sel) {
    if (!sel.type) {
      const Pl = PLACES[sel.place], who = whoIn(sel.place).slice(0, 4).map((d) => `${d.G.name} ${sig2(d.v)}`).join(', ');
      card.show({
        title: Pl.name,
        body: [
          `<p class="ck-info__line">About ${sig2(PLACE_TOTALS[sel.place])} billion cells, ${Pl.share}% of all immune cells</p>`,
          `<p class="ck-info__line"><span class="k">Which cells, in billions:</span> ${who}</p>`,
          `<p class="ck-info__src">${CITE}</p>`,
        ].join(''),
      });
      return;
    }
    const Gr = GBY[sel.type];
    if (sel.place != null) {
      const Pl = PLACES[sel.place];
      card.show({
        title: `${Gr.name} ${Pl.in}`,
        body: [
          `<p class="ck-info__line">About ${sig2(Gr.bn[sel.place])} billion cells</p>`,
          `<p class="ck-info__line"><span class="k">All immune cells ${Pl.in}:</span> about ${sig2(PLACE_TOTALS[sel.place])} billion</p>`,
          `<p class="ck-info__note">${Gr.name}: ${Gr.desc}</p>`,
          `<p class="ck-info__src">${CITE}</p>`,
        ].join(''),
      });
      return;
    }
    const where = whereOf(Gr).slice(0, 4).map((d) => `${PLACES[d.p].name} ${sig2(d.v)}`).join(', ');
    card.show({
      title: Gr.name,
      body: [
        `<p class="ck-info__line">About ${sig2(Gr.total)} billion cells, about ${gramsText(Gr)} grams</p>`,
        `<p class="ck-info__note">${Gr.desc[0].toUpperCase()}${Gr.desc.slice(1)}.</p>`,
        `<p class="ck-info__line"><span class="k">Where, in billions of cells:</span> ${where}</p>`,
        `<p class="ck-info__src">${CITE}</p>`,
      ].join(''),
    });
  }

  // ---------------------------------------------------------------- views
  function layerAlpha(v) {
    return { backPlace: v === 'place', place: v === 'place', key: v === 'place', backType: v !== 'place', names: v !== 'place', typeVals: v === 'type', weightVals: v === 'weight' };
  }
  function applyView(instant) {
    if (tl) { tl.progress(1).kill(); tl = null; }
    const now = E.pos[view];
    E.sq.forEach((q, i) => {
      const p = now[i];
      if (p) gsap.set(q.g, { x: p.x, y: p.y });
      F.setAlpha(q.g, p ? 1 : 0);
    });
    for (const [k, on] of Object.entries(layerAlpha(view))) F.setAlpha(E.layers[k], on ? 1 : 0);
    applySelection(instant);
  }

  function setView(v) {
    if (v === view || !E) return;
    const from = view;
    view = v;
    seg?.set(v);
    syncCaption();
    ctx.announce(`${VIEWS.find((x) => x.value === v).label}. ${ctx.steps[VIEWS.findIndex((x) => x.value === v)]?.text || ''}`);
    hover = null; hoverSq = -1;
    if (pin) { pin = pin.type ? { type: pin.type } : null; hot = -1; }
    E.head.set(FINDINGS[v]);
    drawUnit();
    if (ctx.reducedMotion || !ctx.visible) { applyView(true); return; }
    if (tl) { tl.progress(1).kill(); tl = null; }
    const before = E.pos[from], now = E.pos[v];
    tl = gsap.timeline({ onComplete: () => { tl = null; } });
    const movers = [];
    E.sq.forEach((q, i) => {
      if (before[i] && now[i]) movers.push(i);
      else if (before[i] && !now[i]) F.fade(tl, q.g, 0, 0, F.DUR.quick);
      else if (!before[i] && now[i]) { tl.set(q.g, { x: now[i].x, y: now[i].y }, 0); F.fade(tl, q.g, 1, 0.75, F.DUR.fade); }
    });
    const step = Math.min(0.0025, 0.35 / Math.max(1, movers.length));
    movers.forEach((i, k) => tl.to(E.sq[i].g, { x: now[i].x, y: now[i].y, duration: F.DUR.move, ease: F.EASE.move }, 0.1 + k * step));
    const want = layerAlpha(v), had = layerAlpha(from);
    for (const [name, on] of Object.entries(want)) {
      if (on === had[name]) continue;
      F.fade(tl, E.layers[name], on ? 1 : 0, on ? 0.6 : 0, on ? F.DUR.fade : F.DUR.quick);
    }
    applySelection();
  }

  // ---------------------------------------------------------------- captions (one per view)
  const capWrap = ctx.h('div', { class: 'fig__steps' });
  const capEls = VIEWS.map((v, i) => {
    const c = ctx.h('div', { class: 'fig__step', 'aria-hidden': 'true' }, ctx.h('p', { class: 'fig__step-text', html: ctx.steps[i]?.html || '' }));
    capWrap.append(c);
    return c;
  });
  ctx.caption.append(capWrap);
  function syncCaption() {
    const i = VIEWS.findIndex((v) => v.value === view);
    capEls.forEach((c, k) => { c.classList.toggle('is-active', k === i); c.setAttribute('aria-hidden', String(k !== i)); });
  }
  syncCaption();

  // ---------------------------------------------------------------- stage
  await F.focusStage(ctx, {
    layouts: LAYOUTS,
    draw,
    svg: { interactive: true, label: 'Unit chart of the body’s immune cells, about 1.8 trillion in an adult man, each square 10 billion cells, as bars by place, by cell type or by weight. Tab to the names of the places and cell types, use the arrow keys to move and Enter to highlight one.' },
  });
  // a tap or click on the plate away from the marks clears the selection; Escape too
  ctx.on(E.root.closest?.('svg') || E.root, 'click', (e) => {
    if (!pin || e.target.closest?.('.cz-sq, .cz-leg, .cz-band, .cz-partial, a')) return;
    setPin(null);
  });
  ctx.on(fig, 'keydown', (e) => { if (e.key === 'Escape' && pin) setPin(null); });

  // ---------------------------------------------------------------- controls (under the stage)
  seg = ctx.ui.segmented({ label: 'Sort the squares', hideLabel: true, value: view, options: VIEWS, onChange: (v) => setView(v) });
  const numbers = ctx.h('details', { class: 'cz-numbers' });
  numbers.innerHTML = `<summary>Show numbers</summary><p class="cz-table-cap" id="${ID}-tcap">Immune cells by type and place, in billions of cells (Sender et al. 2023). Blank = not estimated.</p><div class="cz-table-wrap" tabindex="0" role="region" aria-labelledby="${ID}-tcap"><table class="cz-table" aria-labelledby="${ID}-tcap">
<thead><tr><th scope="col">Cell type</th>${PLACES.map((P) => `<th scope="col">${P.name}</th>`).join('')}<th scope="col" class="is-total">Total</th></tr></thead>
<tbody>${TABLE.map(([name, vals, tot]) => `<tr><th scope="row">${name}</th>${vals.map((v) => `<td>${one(v)}</td>`).join('')}<td class="is-total">${tot.toFixed(1)}</td></tr>`).join('')}
<tr class="is-total"><th scope="row">Total</th>${PLACE_TOTALS.map((v) => `<td>${v.toFixed(1)}</td>`).join('')}<td>1,838.0</td></tr></tbody></table></div>`;
  ctx.controls.append(numbers);

  return { destroy() { tl?.kill(); idle?.cancel(); card.hide(); } };
}
