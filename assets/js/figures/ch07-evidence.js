// ch07-evidence — "Which cancers rise when immunity falls" (Figure 7.1)
//
// Real data (Engels et al., JAMA 2011, Table 2): standardized incidence ratios of selected cancers in
// about 176,000 US organ-transplant recipients, on a log scale. A three-step reveal (overall → uneven
// spread → grouped by cause), then free exploration: hover, tap or use the keyboard on a row for its
// 95% range, cause and notes.
//
// A reference chart of the Focus chart style (FIGURE-AUDIT §4, Charts; docs/shared/chart.md): the
// finding and the unit top left, a stem from "no change" to each mark so a rise is a length, values
// on the marks, the source line at the foot of the plate. The subject group's cause is a virus in every
// row, so the group takes the kit's virus: its tone (rule 20) and, as its mark, a capsid, the
// icosahedral shell that all these viruses have; the rest are umber. The details column draws the row's
// own virus beside its number. Captions are the draft's steps (ctx.steps).
import * as F from '../focus/index.js';
import { C, MARK, fmt, scale, chartRoot, axis, threshold, marker, whisker, rows, headline, sourceLine, textBlock, tweenTo } from './shared/chart.js';

const ID = 'ch07-evidence';
const SRC_ENGELS = 'Engels 2011 (<em>JAMA</em>), Table 2';
const SRC_JIN = 'Jin 2024 (<em>Lancet Oncol</em>)';

// group: all | infection | artifact | none. Verbatim from the draft's data block.
const DATA = [
  { id: 'all', label: 'All cancers', v: 2.10, lo: 2.06, hi: 2.14, group: 'all', cause: null,
    note: 'About twice the expected number of cancers: roughly 7 extra cancers per 1,000 recipients per year.' },
  { id: 'kaposi', label: 'Kaposi sarcoma', v: 61.46, lo: 50.95, hi: 73.49, group: 'infection', cause: 'Human herpesvirus 8',
    note: 'Still rare: about 15 cases per 100,000 recipients per year. In people living with HIV it is several hundred times more common, partly because the virus is more widespread in the groups most affected by HIV (Jin 2024).' },
  { id: 'vulva', label: 'Vulva', v: 7.60, lo: 5.77, hi: 9.83, group: 'infection', cause: 'Human papillomavirus (HPV)', note: null },
  { id: 'nhl', label: 'Non-Hodgkin lymphoma', v: 7.54, lo: 7.17, hi: 7.93, group: 'infection', cause: 'Epstein–Barr virus (many cases)',
    note: 'The most common cancer with a raised rate. Highest in lung-transplant recipients (about 19×), who typically receive the strongest immunosuppression.' },
  { id: 'anus', label: 'Anus', v: 5.84, lo: 4.70, hi: 7.18, group: 'infection', cause: 'Human papillomavirus (HPV)', note: null },
  { id: 'cervix', label: 'Cervix', v: 1.03, lo: 0.75, hi: 1.38, group: 'infection', cause: 'Human papillomavirus (HPV)',
    note: 'Not raised in this study, possibly because recipients are regularly screened and precancers treated early. A 2024 meta-analysis of 67 transplant studies did find a raised rate (Jin 2024).' },
  { id: 'liver', label: 'Liver', v: 11.56, lo: 10.83, hi: 12.33, group: 'artifact', cause: 'Hepatitis B and C viruses (many cases)',
    note: 'Mostly cancers already present in the diseased liver that was removed at transplant, recorded in the first months afterward. Not raised in kidney or heart recipients; after the first 6 months, liver recipients’ rate was about 2×.' },
  { id: 'lip', label: 'Lip', v: 16.78, lo: 14.02, hi: 19.92, group: 'none', cause: 'No established infectious cause (sun-exposed skin)',
    note: 'Behaves much like sun-induced skin cancer; some transplant drugs (azathioprine, cyclosporine) are themselves known causes of skin squamous-cell carcinoma (Jin 2024).' },
  { id: 'kidney', label: 'Kidney', v: 4.65, lo: 4.32, hi: 4.99, group: 'none', cause: 'No established infectious cause',
    note: 'Highest in kidney-transplant recipients (about 6.7×). Closer medical checks may explain part of the rise.' },
  { id: 'melanoma', label: 'Melanoma', v: 2.38, lo: 2.14, hi: 2.63, group: 'none', cause: 'No established infectious cause (mostly sunlight)',
    note: 'Not raised in people living with HIV (Jin 2024). Closer skin checks and the drugs may explain part of the rise.' },
  { id: 'lung', label: 'Lung', v: 1.97, lo: 1.86, hi: 2.08, group: 'none', cause: 'No established infectious cause',
    note: 'Highest in lung-transplant recipients (about 6×).' },
  { id: 'colorectum', label: 'Colorectum', v: 1.24, lo: 1.15, hi: 1.34, group: 'none', cause: 'No established infectious cause',
    note: 'Raised in transplant recipients but not in people living with HIV, which points to the drugs rather than weakened immunity (Jin 2024).' },
  { id: 'prostate', label: 'Prostate', v: 0.92, lo: 0.87, hi: 0.98, group: 'none', cause: 'No established infectious cause',
    note: 'Slightly below 1×, partly because people are screened for cancer before a transplant. Not raised in people living with HIV either (Jin 2024).' },
  { id: 'breast', label: 'Breast', v: 0.85, lo: 0.77, hi: 0.93, group: 'none', cause: 'No established infectious cause',
    note: 'Slightly below 1×, partly because people are screened for cancer before a transplant. Not raised in people living with HIV either (Jin 2024).' },
];
// The source line on the plate. The note on which cancers were selected is the figure's caption (draft).
const SOURCE = 'Data: Engels et al., JAMA 2011 — 175,732 US organ transplants, 1987–2008.';
const UNIT = 'Cancers in organ-transplant recipients: times as common as in the general population';
const SCALE_NOTE = 'Each gridline to the right is a bigger multiple.';
const HEADERS = { infection: 'Linked to a known infection', none: 'No established infectious cause' };
const LEGEND_DAGGER = '† mostly cancers found in the removed liver — tap for details';
const HINT = 'Hover over or tap any row to see its likely range, its cause and notes.';
// The one line each step's picture states (the captions carry the story).
const FINDINGS = [
  'Cancer overall: about twice as common',
  'The rise is uneven: from none to about 60 times',
  'The biggest rises are mostly in cancers linked to infections',
];

const byValue = (a, b) => b.v - a.v;
const OTHERS = DATA.filter((d) => d.id !== 'all');
const ORDER_VALUE = ['all', ...[...OTHERS].sort(byValue).map((d) => d.id)];
const INFECTION = [...OTHERS.filter((d) => d.group === 'infection').sort(byValue), DATA.find((d) => d.id === 'liver')].map((d) => d.id);
const NONE = OTHERS.filter((d) => d.group === 'none').sort(byValue).map((d) => d.id);
const SPOT = ['breast', 'prostate'];
const TEACH = [2, 5, 10, 20, 50, 100];       // the scale's multiples, shown one after another in step 1
// The row the desktop details column reads out at each step while none is chosen.
const DEFAULT_ROW = ['all', 'kaposi', 'liver'];

const LAYOUTS = {
  desktop: { w: 1152, h: 680 },
  tablet: { w: 600, h: 820 },
  compact: { w: 328, h: 910 },
};
// m: margin. nameX: right edge of the row names. px0–px1: the plot. rowH: on the narrower layouts a row is 40 px of the
// page, so that a finger can take it. panel: the details column.
const GEO = {
  desktop: { m: 36, headY: 50, headW: 720, headLines: 1, nameX: 250, px0: 270, px1: 748, top: 140, rowH: 28, headerH: 28, wrap: 0,
    ticks: null, values: 46, panel: { x: 812, w: 304 } },
  tablet: { m: 20, headY: 40, headW: 560, headLines: 1, nameX: 180, px0: 192, px1: 548, top: 124, rowH: 34, headerH: 28, wrap: 0,
    ticks: null, values: 34, panel: null },
  compact: { m: 14, headY: 32, headW: 300, headLines: 2, nameX: 108, px0: 120, px1: 290, top: 148, rowH: 37, headerH: 26, wrap: 12,
    ticks: [0.5, 1, 10, 100], values: 26, panel: null },
};
// The smallest gap between the 1× line and a value label (marks just under 1× would put theirs on the line).
const VAL_CLEAR = 9;
const RULE_GAP = 10; const GROUP_GAP = 8;

const CSS = `
[data-figure="${ID}"] .ev-sort.is-off { visibility: hidden; }
[data-figure="${ID}"] svg .ev-val.is-dagger { font-style: italic; }
[data-figure="${ID}"] svg .ev-q { font-weight: 600; }
`;
function injectCSS() {
  if (document.getElementById(`${ID}-css`)) return;
  const s = document.createElement('style');
  s.id = `${ID}-css`;
  s.textContent = CSS;
  document.head.append(s);
}

// The cause encoding (shape and ink together, never ink alone). The infection group is the subject.
const VIRUS = F.tone('virus');
const CAPSID = 7.6;       // its radius on the plot; in the key and the group's head KEY_CAPSID
const KEY_CAPSID = 6.6;
const causeMark = (d) => {
  if (d.group === 'all') return { shape: 'square', color: C.ink, fill: true, r: 5.5, stem: C.ink, sw: MARK.stem.subject };
  if (d.group === 'infection') return { shape: 'capsid', color: VIRUS.text, r: CAPSID, stem: VIRUS.line, sw: MARK.stem.subject };
  if (d.group === 'artifact') return { shape: 'circle', color: VIRUS.line, fill: false, dash: '2.4 1.9', width: 1.8, r: MARK.point.subject, stem: VIRUS.line, sw: MARK.stem.context, sdash: '2.4 2.4' };
  return { shape: 'diamond', color: C.s5, fill: false, width: 1.6, r: MARK.point.series, stem: C.context, sw: MARK.stem.context };
};

/** A cause's mark at (x, y): a capsid, or one of the chart's shapes; `key` in a key or a head, where it is smaller. */
function drawMark(p, mk, x, y, key = false) {
  if (mk.shape === 'capsid') {
    const r = key ? KEY_CAPSID : mk.r, g = F.g(p, { class: 'ev-capsid' });
    if (!key) F.el('circle', { cx: F.fx(x), cy: F.fx(y), r: r + 2.4, style: `fill:${C.surface}` }, g);
    F.capsid(g, { x, y, r });
    return;
  }
  marker(p, { shape: mk.shape, color: mk.color, fill: mk.fill, dash: mk.dash, width: key ? 1.6 : mk.width, x, y, r: key ? 4.6 : mk.r, ring: !key });
}
// The papillomavirus's shell: 72 capsomeres, one on each corner of an icosahedron and three on each of its faces (a T = 7
// lattice), as directions from its centre. Turned a little, so that no axis of it faces the reader.
const CAPSOMERES = (() => {
  const G = (1 + Math.sqrt(5)) / 2, V = [], out = [], unit = (v) => { const l = Math.hypot(...v); return v.map((q) => q / l); };
  for (const a of [-1, 1]) for (const b of [-G, G]) V.push([0, a, b], [a, b, 0], [b, 0, a]);
  const near = (a, b) => Math.abs(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) - 2) < 0.01;
  const det = (a, b, c) => a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
  V.forEach((a, i) => { out.push(a); V.forEach((b, j) => V.forEach((c, k) => { if (j > i && k > i && near(a, b) && near(b, c) && near(c, a) && det(a, b, c) > 0) for (const [q, r, s] of [[4, 2, 1], [1, 4, 2], [2, 1, 4]]) out.push([0, 1, 2].map((n) => q * a[n] + r * b[n] + s * c[n])); })); });
  const [cx, sx, cy, sy] = [Math.cos(0.36), Math.sin(0.36), Math.cos(0.23), Math.sin(0.23)];
  return out.map(unit).map(([x, y, z]) => [x * cy + z * sy, y * cx - (z * cy - x * sy) * sx, y * sx + (z * cy - x * sy) * cx]).filter((v) => v[2] > -0.12).sort((a, b) => a[2] - b[2]);
})();
/** a papillomavirus about (x, y), r to the crowns of its capsomeres → { edge(deg, out) } */
function papilloma(p, { x, y, r, ang = 0, emph = 'subject' }) {
  const t = F.tone('virus', emph), g = F.g(p), ca = Math.cos(ang * F.D2R), sa = Math.sin(ang * F.D2R), R = r * 0.82, a = r * 0.2;
  const lit = F.mix(t.nuc, F.PAPER, 0.34), deep = F.mix(t.nucSh, t.line, 0.45), line = F.mix(t.ink, t.line, 0.55), L = [F.I.LIGHT[0], F.I.LIGHT[1], 0.8], l = Math.hypot(...L), pw = F.clamp(r * 0.055, 0.8, 1.2);
  const knobs = CAPSOMERES.map(([u, v, z]) => { const px = u * ca - v * sa, py = u * sa + v * ca; return { d: F.circleD(x + px * R, y + py * R, a * (0.9 + 0.14 * z)), b: (px * L[0] + py * L[1] + z * L[2]) / l }; });
  const all = F.circleD(x, y, R) + knobs.map((k) => k.d).join('');
  F.el('path', { d: all, fill: t.ink, stroke: t.ink, 'stroke-width': F.fx(2 * pw), transform: `translate(${F.fx(-F.I.LIGHT[0] * pw * 0.35)},${F.fx(-F.I.LIGHT[1] * pw * 0.35)})`, class: 'fk-pen' }, g);
  F.el('path', { d: F.circleD(x, y, R), fill: deep }, g);
  for (const k of knobs) F.el('path', { d: k.d, fill: k.b > 0.86 ? lit : k.b > 0.42 ? t.nuc : deep, stroke: line, 'stroke-width': F.fx(F.clamp(r * 0.034, 0.45, 0.7)) }, g);
  return { grp: g, x, y, r, edge: (deg, out = 0) => [x + Math.cos(deg * F.D2R) * (r + out), y + Math.sin(deg * F.D2R) * (r + out), deg] };
}
/** The virus behind a row, about 33 px in radius: a herpesvirus's capsid in its spiked envelope, a papillomavirus's bare
 *  shell of knobs, and the two hepatitis viruses, B's capsid in an envelope beside C. right: where its picture ends. */
function drawVirus(p, id, right, y) {
  const x = right - ({ kaposi: 35, nhl: 35, liver: 40 }[id] || 28);
  if (id === 'kaposi' || id === 'nhl') F.virus(p, { x, y, r: 23, spikes: 13, ang: id === 'nhl' ? 14 : 0 });
  else if (id === 'liver') { F.envelopedVirus(p, { x: x + 18, y: y + 14, r: 15, spikes: 10, seed: 3 }); F.virus(p, { x: x - 17, y: y - 11, r: 16, spikes: 10 }); }
  else papilloma(p, { x, y, r: 27, ang: { vulva: 0, anus: 17, cervix: -12 }[id] });
}

export default async function mount(fig, ctx) {
  injectCSS();
  const { gsap } = ctx;
  let G = GEO.desktop;
  let sortMode = 'cause';
  let el = {};          // everything the steps animate (refilled by draw)
  let stepper = null;
  let step = -1;
  let selected = null;

  // The details: in the plate's right column on the desktop layout, the foundation's card under the
  // stage on narrower ones.
  const card = ctx.ui.infoCard({ placement: 'below', empty: null, closable: true });
  card.el.classList.add('ck-info');
  card.el.querySelector('.info-card__close')?.addEventListener('click', () => select(null), { signal: ctx.signal });

  // ---------------------------------------------------------------- layout maths
  function causeLayout() {
    const pos = { all: G.top };
    let y = G.top + G.rowH + RULE_GAP;
    const heads = {};
    heads.infection = y; y += G.headerH;
    for (const id of INFECTION) { pos[id] = y; y += G.rowH; }
    y += GROUP_GAP;
    heads.none = y; y += G.headerH;
    for (const id of NONE) { pos[id] = y; y += G.rowH; }
    return { pos, heads, bottom: y };
  }
  function valueLayout() {
    const { bottom } = causeLayout();
    const start = G.top + G.rowH + RULE_GAP;
    const sp = (bottom - start) / OTHERS.length;
    const pos = { all: G.top };
    ORDER_VALUE.slice(1).forEach((id, k) => { pos[id] = start + k * sp + (sp - G.rowH) / 2; });
    return { pos, bottom };
  }

  // ---------------------------------------------------------------- draw
  function keyRows(parent, x, y, w, gap = 20) {
    const g = F.g(parent, { class: 'ev-key' });
    const items = [
      { mk: causeMark({ group: 'infection' }), text: HEADERS.infection },
      { mk: causeMark({ group: 'none' }), text: HEADERS.none },
      { mk: causeMark({ group: 'artifact' }), text: LEGEND_DAGGER },
    ];
    let ky = y;
    for (const it of items) {
      const { mk } = it;
      drawMark(g, mk, x + 6, ky - 4.5, true);
      const b = textBlock(g, { x: x + 20, y: ky, w: w - 20, text: it.text, className: 'ck-unit', lh: 16 });
      ky = b.bottom + gap;
    }
    return { g, bottom: ky - gap };
  }

  function draw(root, L) {
    G = GEO[L.name];
    const wide = !!G.panel;
    card.el.style.display = wide ? 'none' : '';
    const ck = chartRoot(root, { plate: true });
    const cl = causeLayout();
    const axisY = cl.bottom + 8;
    const gridTop = G.top - 6;
    const x = scale({ type: 'log', domain: [0.5, 100], range: [G.px0, G.px1] });
    const tickText = (v) => (v === 0.5 ? '½×' : `${v}×`);

    const head = headline(ck, { x: G.m, y: G.headY, w: G.headW, text: FINDINGS[Math.max(0, step)], unit: UNIT, lines: G.headLines });

    // The scale: gridlines with their multiples on top, a heavier rule at "no change".
    const ax = axis(ck, { scale: x, orient: 'top', at: gridTop, ticks: x.ticks([1, 2, 5]), format: tickText, labels: G.ticks || true,
      grid: [gridTop, axisY], line: false, tickSize: 0, labelOffset: 8 });
    F.el('line', { class: 'ck-axis', x1: G.px0, x2: G.px1, y1: axisY, y2: axisY }, ck);
    threshold(ck, { x: x(1), y0: gridTop, y1: axisY, strong: true, color: C.axis });
    const noChange = F.text(ck, x(1), gridTop - (wide ? 28 : 26), 'no change', 'fk-gloss', { anchor: 'middle', fill: F.INK.type2 });
    const scaleNote = F.text(ck, G.px1, axisY + (wide ? 22 : 20), SCALE_NOTE, 'fk-note', { anchor: 'end', fill: F.INK.type3 });
    if (wide) {
      // the wide plate is read from further back: the scale's words a size up
      for (const t of ax.ticks) if (t.label) t.label.style.fontSize = '15px';
      noChange.style.fontSize = '14px';
      scaleNote.style.fontSize = '14px';
    }
    const teach = TEACH.map((v) => ax.ticks.find((t) => t.value === v)).flatMap((t) => [t.grid, t.label].filter(Boolean));

    // Rule under "All cancers".
    const ruleY = G.top + G.rowH + RULE_GAP / 2;
    F.el('line', { x1: G.m, x2: G.px1, y1: ruleY, y2: ruleY, stroke: F.INK.frame, 'stroke-width': 1 }, ck);

    // Group headers (step 3), each with its mark.
    const headG = F.g(ck, { class: 'ev-heads' });
    const heads = Object.entries(HEADERS).map(([key, text]) => {
      const hg = F.g(headG, { transform: `translate(0 ${cl.heads[key] + G.headerH / 2 + 5})` });
      const mk = causeMark({ group: key });
      // the plot's lines stop short of the group's name
      const ground = F.el('rect', { x: G.m, y: 5 - G.headerH / 2 - 4, height: G.headerH - 6, style: `fill:${C.surface}`, 'data-fk-ground': '' }, hg);
      drawMark(hg, mk, G.m + 6, -4.5, true);
      const t = F.text(hg, G.m + 20, 0, text, 'fk-caps fk-halo', { fill: key === 'infection' ? mk.color : F.INK.type2 });
      let tw = 0;
      try { tw = t.getComputedTextLength(); } catch { /* not rendered */ }
      ground.setAttribute('width', F.fx(20 + (tw || text.length * 9.4) + 8));
      return hg;
    });

    // Rows.
    const bandX0 = G.m - 8;
    const R = rows(ck, {
      items: ORDER_VALUE.map((id) => DATA.find((d) => d.id === id)),
      x0: bandX0, x1: G.px1 + G.values, top: G.top, rowH: G.rowH, labelW: G.nameX - bandX0 + 12, wrap: G.wrap,
      label: (d) => d.label,
      labelClass: (d) => (d.id === 'all' ? 'is-strong' : ''),
      ariaLabel: (d) => `${d.label}: about ${fmt.times(d.v).replace('×', ' times')} as common`,
      name: 'Cancers',
      selectable: (d) => step >= 1 || d.id === 'all',
      hoverSelects: 'preview',
      onSelect: (d) => select(d?.id ?? null, { fromRows: true }),
    });
    if (G.wrap) root.style.setProperty('--ck-row-fs', '14px'); else root.style.removeProperty('--ck-row-fs');

    const recs = {};
    for (const r of R.rows) {
      const d = r.item;
      const rec = { d, row: r };
      const c = r.content;
      const x1 = x(1); const xv = x(d.v);
      if (SPOT.includes(d.id)) {
        // a flat band behind the whole row (under its name), and the words that say what it marks
        const bandEl = F.el('rect', { x: bandX0, y: 0, width: G.px1 + G.values - bandX0, height: G.rowH, 'data-fk-ground': '', style: `fill:${C.band}` });
        r.g.insertBefore(bandEl, r.label);
        const words = F.text(c, Math.max(xv + 11, x1 + VAL_CLEAR) + 39, 4.5, 'did not rise', 'ck-val is-strong fk-halo');
        words.style.stroke = C.band;        // the halo takes the band's tone, so the gridlines stop short of the words
        rec.spot = [bandEl, words];
      }
      rec.whisker = F.g(c, { class: 'ev-whisker' });
      if (d.id !== 'all') {
        rec.q = F.text(c, x1 + 9, 4.5, '?', 'fk-gloss ev-q', { fill: F.INK.type3 });
        // the neutral mark of step 2: a stem that grows from "no change" and a dot on its end
        rec.neutral = F.g(c);
        rec.nStem = F.el('line', { x1, x2: x1, y1: 0, y2: 0, 'stroke-linecap': 'butt', style: `stroke:${C.context};stroke-width:${MARK.stem.context}` }, rec.neutral);
        rec.nDot = marker(rec.neutral, { x: x1, r: MARK.point.series, color: C.ink2 });
      }
      const mk = causeMark(d);
      rec.cause = F.g(c);
      F.el('line', { x1, x2: xv, y1: 0, y2: 0, 'stroke-dasharray': mk.sdash || null, style: `stroke:${mk.stem};stroke-width:${mk.sw}` }, rec.cause);
      drawMark(rec.cause, mk, xv, 0);
      rec.whiskerOver = F.g(c, { class: 'ev-whisker' });     // (for a range set under its mark: over the mark's paper ring)
      rec.vx = Math.max(xv + (mk.shape === 'capsid' ? 13 : 11), x1 + VAL_CLEAR);
      rec.val = F.text(c, rec.vx, 4.5, fmt.times(d.v), `ck-val ev-val fk-halo${d.id === 'all' ? ' is-strong' : ''}`);
      if (d.id === 'liver') rec.val2 = F.text(c, rec.vx, 4.5, `${fmt.times(d.v)}†`, 'ck-val ev-val is-dagger fk-halo');
      recs[d.id] = rec;
    }

    // Key and details: the right column on the desktop layout; the key under the chart otherwise.
    // One slot holds the hint while the marks are still alike and the key once they take their cause: at
    // the head of the right column on the desktop layout, beside the rows; under the plot otherwise.
    let key; let panel = null; let panelY = 0; let slotHint; let srcY;
    if (wide) {
      const px = G.panel.x;
      F.el('line', { x1: px - 30, x2: px - 30, y1: gridTop, y2: axisY, stroke: F.INK.frame, 'stroke-width': 1 }, ck);
      slotHint = textBlock(ck, { x: px, y: G.top + 4, w: G.panel.w, text: HINT, className: 'ck-unit', lh: 17 }).el;
      key = keyRows(ck, px, G.top + 4, G.panel.w, 22);
      const ruleY = key.bottom + 24;
      F.el('line', { x1: px, x2: px + G.panel.w, y1: ruleY, y2: ruleY, stroke: F.INK.frame, 'stroke-width': 1 }, ck);
      panel = F.g(ck, { class: 'ev-panel' });
      panelY = ruleY + 34;
      srcY = axisY + 44;
    } else {
      key = keyRows(ck, G.m, axisY + 46, L.w - 2 * G.m, 20);
      // the hint stands in the middle of the slot
      const hint = textBlock(ck, { x: G.m, y: axisY + 46, w: L.w - 2 * G.m, text: HINT, className: 'ck-unit', lh: 17 });
      slotHint = hint.el;
      slotHint.setAttribute('transform', `translate(0 ${F.fx((key.bottom - hint.bottom) / 2)})`);
      srcY = key.bottom + 26;
    }
    sourceLine(ck, { x: G.m, y: srcY, w: (wide ? G.px1 : L.w - G.m) - G.m, text: SOURCE });

    el = { root, ck, x, R, recs, heads, teach, head, key: key.g, panel, panelY, slotHint, axisY };
    if (selected) R.select(selected, { silent: true });
    showDetails(selected);
  }

  // ---------------------------------------------------------------- selection
  function drawWhisker(id) {
    for (const rec of Object.values(el.recs)) {
      rec.whisker.replaceChildren();
      rec.whiskerOver.replaceChildren();
      rec.val.setAttribute('x', rec.vx);
      if (rec.val2) rec.val2.setAttribute('x', rec.vx);
    }
    if (!id) return;
    const rec = el.recs[id];
    const { d } = rec;
    // a range that its own mark would cover (under three marks wide) runs right under the mark, whole
    const mk = causeMark(d), half = d.id !== 'all' && step < 2 ? MARK.point.series : mk.shape === 'diamond' ? mk.r * 1.3 : mk.r;
    const x0 = el.x(d.lo), x1 = el.x(d.hi), under = x1 - x0 < 6 * half;
    whisker(under ? rec.whiskerOver : rec.whisker, { x0, x1, y: under ? half + (mk.shape === 'capsid' ? 2.7 : 3.4) : 0, cap: under ? 4.4 : 11, color: C.ink, width: 1.5 });
    const vx = Math.max(rec.vx, el.x(d.hi) + 9);
    rec.val.setAttribute('x', vx);
    if (rec.val2) rec.val2.setAttribute('x', vx);
  }
  function drawPanel(d) {
    const { panel } = el;
    panel.replaceChildren();
    if (!d) return;
    const { x, w } = G.panel;
    let y = el.panelY;
    F.text(panel, x, y, d.label, 'fk-head');
    y += 26;
    F.text(panel, x, y, 'About', 'fk-caps', { fill: F.INK.type2 });
    y += 42;
    const big = F.text(panel, x, y, fmt.times(d.v), 'fk-read');
    let bw = 0;
    try { bw = big.getComputedTextLength(); } catch { /* not rendered */ }
    bw = bw || fmt.times(d.v).length * 22;
    F.text(panel, x + bw + 12, y - 18, 'as common', 'fk-name');
    F.text(panel, x + bw + 12, y, `likely range ${fmt.range(d.lo, d.hi)}`, 'fk-gloss fk-num', { fill: F.INK.type2 });
    if (d.group === 'infection' || d.group === 'artifact') drawVirus(F.g(panel, { 'data-fk-ids': `${ID}-virus-${d.id}` }), d.id, x + w, y - 18);
    y += 32;
    if (d.cause) {
      F.text(panel, x, y, 'Cause', 'fk-caps', { fill: F.INK.type2 });
      y = textBlock(panel, { x, y: y + 19, w, text: d.cause, className: 'fk-gloss', lh: 17 }).bottom + 28;
    }
    if (d.note) {
      F.text(panel, x, y, 'Note', 'fk-caps', { fill: F.INK.type2 });
      y = textBlock(panel, { x, y: y + 19, w, text: d.note, className: 'fk-gloss', lh: 17 }).bottom + 26;
    }
    const jin = /Jin 2024/.test(d.note || '');
    sourceLine(panel, { x, y, w, text: `Source: Engels 2011 (JAMA), Table 2${jin ? '; Jin 2024 (Lancet Oncol)' : ''}. Likely range: the 95% confidence interval.` });
  }
  function showDetails(id, { settle = 0 } = {}) {
    // With nothing chosen, the desktop column reads out the step's own row, its range drawn on the chart.
    const shown = id || (G.panel ? DEFAULT_ROW[Math.max(0, step)] : null);
    const d = shown ? DATA.find((q) => q.id === shown) : null;
    drawWhisker(shown);
    if (shown && !id && settle && ctx.visible && !ctx.reducedMotion) {
      gsap.fromTo([el.recs[shown].whisker, el.recs[shown].whiskerOver], { opacity: 0 }, { opacity: 1, duration: F.DUR.fade, delay: settle, ease: F.EASE.fade, clearProps: 'opacity' });
    }
    if (G.panel) { drawPanel(d); return; }
    if (!d) { card.hide(); return; }
    const jin = /Jin 2024/.test(d.note || '');
    card.show({
      title: d.label,
      body: [
        `<p class="ck-info__line">About ${fmt.times(d.v)} as common <span class="k">(likely range ${fmt.range(d.lo, d.hi)})</span></p>`,
        d.cause ? `<p class="ck-info__line"><span class="k">Cause:</span> ${d.cause}</p>` : '',
        d.note ? `<p class="ck-info__note"><span class="k">Note:</span> ${d.note}</p>` : '',
        `<p class="ck-info__src">Source: ${SRC_ENGELS}${jin ? `; ${SRC_JIN}` : ''}. Likely range: the 95% confidence interval.</p>`,
      ].join(''),
    });
  }
  function select(id, { fromRows = false } = {}) {
    if (id === selected && fromRows) return;
    selected = id;
    if (!fromRows) el.R.select(id, { silent: true });
    showDetails(id);
    if (id && G.panel) {
      const d = DATA.find((q) => q.id === id);
      ctx.announce(`${d.label}: about ${fmt.times(d.v)} as common, likely range ${fmt.range(d.lo, d.hi)}.${d.cause ? ` Cause: ${d.cause}.` : ''}${d.note ? ` ${d.note}` : ''}`);
    }
  }

  // ---------------------------------------------------------------- sort (unlocked at step 3)
  const sortWrap = ctx.h('div', { class: 'ev-sort is-off' });
  ctx.controls.append(sortWrap);
  const sortCtl = ctx.ui.segmented({
    label: 'Sort', parent: sortWrap, value: 'cause',
    options: [{ value: 'size', label: 'By size' }, { value: 'cause', label: 'By cause' }],
    onChange: (v) => {
      sortMode = v;
      applyStep3({ duration: ctx.visible ? F.DUR.move : 0, ease: F.EASE.move });
      gsap.delayedCall(ctx.reducedMotion || !ctx.visible ? 0 : F.DUR.move + 0.05, () => stepper.rebuild());
    },
  });
  // Stable ids (ctx.ui ids come from a page-wide counter that depends on load order).
  { const lab = sortCtl.el.querySelector('.segmented__label'); lab.id = `${ID}-sort-label`; sortCtl.el.querySelector('[role="radiogroup"]').setAttribute('aria-labelledby', lab.id); }

  // ---------------------------------------------------------------- step states
  function reset() {
    const { recs, heads, teach, x } = el;
    const vp = valueLayout().pos;
    el.R.place((r) => vp[r.id]);
    F.setAlpha(heads, 0);
    F.setAlpha(teach, 0);
    F.setAlpha(el.key, 0);
    if (el.slotHint) F.setAlpha(el.slotHint, 1);
    for (const rec of Object.values(recs)) {
      const all = rec.d.id === 'all';
      gsap.set(rec.row.label, { opacity: all ? 1 : 0.42 });
      if (rec.q) F.setAlpha(rec.q, 1);
      if (rec.neutral) {
        F.setAlpha(rec.neutral, 0);
        gsap.set(rec.nDot, { x: x(1) });
        gsap.set(rec.nStem, { attr: { x2: x(1) } });
      }
      F.setAlpha(rec.cause, 0);
      F.setAlpha(rec.val, 0);
      if (rec.val2) F.setAlpha(rec.val2, 0);
      if (rec.spot) F.setAlpha(rec.spot, 0);
    }
  }

  function applyStep3(anim) {
    const byCause = sortMode === 'cause';
    const target = byCause ? causeLayout().pos : valueLayout().pos;
    el.R.place((r) => target[r.id], { ease: F.EASE.move, ...anim });
    tweenTo(el.heads, { autoAlpha: byCause ? 1 : 0 }, { ease: F.EASE.fade, ...anim, duration: anim.tl ? F.DUR.fade : Math.min(anim.duration, F.DUR.fade), at: (anim.at || 0) + (byCause && anim.tl ? 0.35 : 0) });
  }

  const STEPS = [
    { // 1 — the overall number; the multiples of the scale come in one after another, left to right
      enter(tl) {
        const { recs, teach } = el;
        F.fade(tl, recs.all.cause, 1, 0);
        F.fade(tl, recs.all.val, 1, 0.3);
        teach.forEach((node, k) => F.fade(tl, node, 1, 0.7 + Math.floor(k / 2) * 0.22, F.DUR.quick));
      },
    },
    { // 2 — every mark slides out from "no change"; breast and prostate stay put
      enter(tl) {
        const { recs, x } = el;
        ORDER_VALUE.slice(1).forEach((id, k) => {
          const rec = recs[id];
          const at = 0.1 + k * 0.03;
          tl.to(rec.row.label, { opacity: 1, duration: F.DUR.fade, ease: F.EASE.fade }, 0);
          F.fade(tl, rec.q, 0, 0.05 + k * 0.03, F.DUR.quick);
          F.fade(tl, rec.neutral, 1, at, F.DUR.quick);
          tl.fromTo(rec.nDot, { x: x(1) }, { x: x(rec.d.v), duration: 0.7, ease: F.EASE.move }, at);
          tl.fromTo(rec.nStem, { attr: { x2: x(1) } }, { attr: { x2: x(rec.d.v) }, duration: 0.7, ease: F.EASE.move }, at);
          F.fade(tl, rec.val, 1, at + 0.5, F.DUR.quick);
        });
        for (const id of SPOT) F.fade(tl, recs[id].spot, 1, 1.0);
      },
    },
    { // 3 — the marks take their cause encoding, then the rows regroup
      enter(tl) {
        const { recs } = el;
        for (const id of ORDER_VALUE.slice(1)) {
          const rec = recs[id];
          F.fade(tl, rec.neutral, 0, 0.1);
          F.fade(tl, rec.cause, 1, 0.1);
          if (rec.spot) F.fade(tl, rec.spot, 0, 0);
        }
        F.fade(tl, recs.liver.val, 0, 0.2, F.DUR.quick);
        F.fade(tl, recs.liver.val2, 1, 0.3, F.DUR.quick);
        F.fade(tl, el.slotHint, 0, 0.1, F.DUR.quick);
        F.fade(tl, el.key, 1, 0.3);
        applyStep3({ tl, at: 0.65, duration: F.DUR.move });
      },
    },
  ];

  // ---------------------------------------------------------------- lifecycle
  await F.focusStage(ctx, {
    layouts: LAYOUTS,
    draw,
    onLayout: () => stepper?.rebuild(),
    svg: { interactive: true, label: 'Dot chart: how many times more common each cancer was in transplant recipients than in the general population. Tab to the rows, use the arrow keys to move and Enter for details.' },
  });

  stepper = ctx.ui.stepper({
    steps: STEPS,
    reset,
    onChange(i) {
      step = i;
      el.head.set(FINDINGS[i]);
      sortWrap.classList.toggle('is-off', i < 2);
      if (i < 2 && sortMode !== 'cause') { sortMode = 'cause'; sortCtl.set('cause'); stepper.rebuild(); }
      el.R.setInteractive((d) => i >= 1 || d.id === 'all');
      if (selected && el.R.selected == null) select(null);
      else showDetails(selected, { settle: i === 1 ? 1.0 : 0.9 });
    },
  });

  return { destroy() { card.hide(); } };
}
