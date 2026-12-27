// ch11-hpv — "Cervical cancer prevented, by age at vaccination" (Figure 11.1)
//
// Real population data on HPV vaccination and cervical cancer from three countries, one at a time
// (the segmented control under the stage): England (Falcaro, Lancet 2021: % lower cancer rate by the age
// at which the vaccine was offered, with an "out of every 100 expected cancers" grid), Sweden (Lei,
// NEJM 2020: % lower rate by age vaccinated) and Scotland (Palmer, JNCI 2024: rates per 100,000 women
// per year, with no cases recorded among those vaccinated at 12–13). The countries never share an
// axis: different vaccines, methods and metrics, and each view states its own unit at its marks.
//
// In the Focus chart style (FIGURE-AUDIT §4, Charts; docs/shared/chart.md §0a): the finding and the
// unit top left, square bars from zero, the row being read in the subject ink and the rest in the
// context ink, every 95% range as a whisker, values on the marks, the row's readout in the plate (the
// right column on the desktop layout, under the plot on narrower ones), then the dataset note, the
// "why age matters" footnote and the source line at the foot of the plate. In England's grid a cancer that
// still occurred is a cancer cell, in the cell's own plum, so that the bars' blue means only the row being
// read; the prevented ones are ticks in pale rings. On the desktop layout the footnote is drawn twice over one lining,
// at one scale: the virus coated by antibodies above the cells, and the virus inside a cell, out of their reach. Rows: hover previews; a click, a tap or Enter pins
// (rows({ hoverSelects: 'preview' })).
import * as F from '../focus/index.js';
import { C, MARK, scale, chartRoot, axis, bars, whisker, rows, headline, textBlock, sourceLine, defId } from './shared/chart.js';
import { unitGrid } from './shared/unit-grid.js';

const ID = 'ch11-hpv';

// ------------------------------------------------------------------ data (verbatim from the draft)
const DATA = {
  england: {
    label: 'England', axis: 'pct', short: 'Falcaro 2021',
    rows: [
      { id: 'e1', label: 'Offered at 12–13', v: 87, lo: 72, hi: 94, cin3: '97% fewer (96–98)', still: 13 },
      { id: 'e2', label: 'Offered at 14–16', v: 62, lo: 52, hi: 71, cin3: '75% fewer (72–77)', still: 38 },
      { id: 'e3', label: 'Offered at 16–18', v: 34, lo: 25, hi: 41, cin3: '39% fewer (36–41)', still: 66 },
    ],
    note: 'Bivalent vaccine, introduced in 2008. Women aged 20–29, data to mid-2019.',
    source: ['Source: ', { text: 'Falcaro et al., Lancet 2021', href: '#src-7', label: 'Source 7: Falcaro et al., Lancet 2021' }, '.'],
  },
  sweden: {
    label: 'Sweden', axis: 'pct', short: 'Lei 2020',
    rows: [
      { id: 's1', label: 'Vaccinated before age 17', v: 88, lo: 66, hi: 100 },
      { id: 's2', label: 'Vaccinated at 17–30', v: 53, lo: 25, hi: 73 },
    ],
    note: 'Quadrivalent vaccine. 1.7 million girls and women aged 10–30 followed 2006–2017; 19 cancers among vaccinated and 538 among unvaccinated women (rates, adjusted for age and family background, are compared).',
    source: ['Source: ', { text: 'Lei et al., NEJM 2020', href: '#src-6', label: 'Source 6: Lei et al., NEJM 2020' }, '.'],
  },
  scotland: {
    label: 'Scotland', axis: 'rate', short: 'Palmer 2024',
    rows: [
      { id: 'c1', label: 'Not vaccinated', v: 8.4, lo: 7.2, hi: 9.6 },
      { id: 'c2', label: 'Vaccinated at 14–22, three doses', v: 3.2, lo: 2.1, hi: 4.6 },
      { id: 'c3', label: 'Vaccinated at 12–13, any number of doses', v: 0, none: true },
    ],
    note: 'Bivalent vaccine. Women born 1988–1996; data extracted July 2020, when those vaccinated at 12–13 were in their mid-twenties.',
    source: ['Source: ', { text: 'Palmer et al., JNCI 2024', href: '#src-1', label: 'Source 1: Palmer et al., JNCI 2024' }, '.'],
  },
};
const AXES = {
  pct: { domain: [0, 100], ticks: [0, 25, 50, 75, 100], few: [0, 50, 100], tick: (v) => `${v}%`, value: (v) => `${v}%`, range: (a, b) => `${a}–${b}%` },
  rate: { domain: [0, 10], ticks: [0, 2, 4, 6, 8, 10], few: [0, 5, 10], tick: (v) => String(v), value: (v) => v.toFixed(1), range: (a, b) => `${a.toFixed(1)}–${b.toFixed(1)}` },
};
// The one line each country's picture states, and its unit, written where the marks are.
const FINDINGS = {
  england: 'Offered at 12–13: 87% fewer cervical cancers; at 16–18: 34%',
  sweden: 'Vaccinated before 17: an 88% lower rate; at 17–30: 53%',
  scotland: 'Vaccinated at 12–13: no cases recorded; unvaccinated: 8.4',
};
const UNITS = {
  england: '% lower cervical-cancer rate than in earlier, unvaccinated cohorts of women in their twenties',
  sweden: '% lower rate of invasive cervical cancer than in unvaccinated girls and women',
  scotland: 'A rate, not a reduction: cervical cancers per 100,000 women per year',
};
const VALUE_WORD = { england: 'fewer', sweden: 'lower rate', scotland: 'per 100,000 women per year' };
const WHISKER_KEY = 'Thin line = range of plausible values (95% confidence interval).';
const WHY_HEAD = 'Why age matters';
const WHY = 'The vaccine prevents infection but cannot clear an infection that is already there, so it protects best when given before any exposure to the virus.';
// the two halves of the drawing beside it: what is drawn, and what that means
const WHY_ART = [{ name: 'Vaccine first', gloss: 'antibodies coat the virus' }, { name: 'Virus first', gloss: 'inside a cell, out of reach' }];
const GRID_TITLE = 'Out of every 100 cervical cancers expected without vaccination…';
const ZERO_TEXT = 'cases recorded among women vaccinated at 12 or 13. With so few of them yet old enough for cervical cancer, zero is not the same as no risk.';
const NO_RANGE = 'With no cases, no interval can be given.';
// The row read when none is pinned: the earliest vaccination, the subject of each finding.
const DEFAULT = { england: 'e1', sweden: 's1', scotland: 'c3' };

// ------------------------------------------------------------------ layouts
const LAYOUTS = {
  desktop: { w: 1152, h: 604 },
  tablet: { w: 600, h: 718 },
  compact: { w: 328, h: 822 },
};
// m: margin. nameX: right edge of the row names (labels: 'left'), or names over the bars ('above').
// px0–px1: the plot. side: the readout column (desktop). foot: the note, the footnote and the source. why: the
// width of the footnote's words where its drawing stands beside them (from x0 to x1).
const GEO = {
  desktop: { m: 36, headY: 50, headW: 720, headLines: 1, unitLines: 1, labels: 'left', nameX: 226, px0: 246, px1: 694, rowH: 64,
    side: { x: 812, w: 304 }, rule: 782, footW: 712, why: { w: 316, x0: 392, x1: 748 }, read: 'col', grid: { cols: 10, size: 19, gap: 5 } },
  tablet: { m: 20, headY: 40, headW: 560, headLines: 1, unitLines: 1, labels: 'left', nameX: 172, px0: 190, px1: 516, rowH: 56,
    side: null, footW: 560, read: 'two', grid: { cols: 10, size: 16, gap: 4 } },
  compact: { m: 14, headY: 32, headW: 300, headLines: 2, unitLines: 2, labels: 'above', px0: 14, px1: 250, rowH: 54,
    side: null, footW: 300, read: 'stack', grid: { cols: 20, size: 13, gap: 2 } },
};

// Under the plot on narrower layouts, the least distances between baselines: the scale's key, the readout, the dataset
// note, the footnote, the source; ink: how much of each the capitals below and the descenders above take up.
const AIR = { nat: [40, 37, 34, 28], ink: [16, 14, 13, 12] };

// a prevented cancer: a tick in a pale ring
const RING = F.mix(F.INK.lead, F.INK.paper, 0.45);

const CSS = `
[data-figure="${ID}"] svg .hp-bar path { transition: fill 0.25s ease; }
[data-figure="${ID}"] svg .hp-units .ug-ring { stroke: ${RING} !important; stroke-width: 1px !important; }
[data-figure="${ID}"] svg .hp-units .ug-check { stroke: ${F.INK.type2} !important; stroke-width: 1.5px !important; }
[data-figure="${ID}"] .segmented__opt { min-height: 44px; }
[data-figure="${ID}"].is-compact .segmented, [data-figure="${ID}"].is-compact .segmented__track { width: 100%; }
[data-figure="${ID}"].is-compact .segmented__opt { flex: 1 1 0; justify-content: center; }
`;
function injectCSS() {
  if (document.getElementById(`${ID}-css`)) return;
  const s = document.createElement('style');
  s.id = `${ID}-css`;
  s.textContent = CSS;
  document.head.append(s);
}

// ------------------------------------------------------------------ the drawings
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
const VIRION = 14, AB = 7.6;   // px: a virion's radius, an antibody's size (its arms span 12; a real one spans a quarter of the virion)
/** An antibody with its hinge at (x, y), its stem pointing along ang: the kit's Y of 18 px, set smaller. */
const antibody = (p, x, y, ang) => F.yPin(F.g(p, { transform: `translate(${F.fx(x)} ${F.fx(y)}) scale(${AB / 9.5})` }), { x: 0, y: 0, ang, size: 9.5, variant: 'antibody' });
/** … bound to a virion by the ends of both arms, its stem pointing straight out at `deg` */
const bound = (p, v, deg) => { const half = AB * (5.5 / 7), [x, y] = v.edge(deg, AB * (6 / 7) - (v.r - Math.sqrt(v.r ** 2 - half ** 2)) - 0.6); antibody(p, x, y, deg); };
/** Why age matters: one lining twice, each half the run from x0 to x1, its cells standing on y, at one scale: the antibodies
 *  there before the virus, and after it. The virion stands at the same place in both, over the lining and in it. */
const LINING = { h: 40, th: 4.5, sky: 57 }, SEEDS = [30, 126];   // (linings whose middle cell is a wide one)
function drawWhy(p, x0, x1, y) {
  const gap = 28, w = (x1 - x0 - gap) / 2, xb = x0 + w + gap, face = y - LINING.h - 3;
  const lining = (x, seed, middle = {}) => {
    F.basementMembrane(p, { x0: x - 2, x1: x + w + 2, y, th: LINING.th, fibrils: false, emph: 'context' });
    return F.epithelium(p, { x0: x, x1: x + w, y, h: LINING.h, w: w / 3, th: false, seed, cells: (i) => ({ level: 'M', ...(i === 1 ? middle : {}) }) }).cells[1].at.walls;
  };
  // the vaccine first: the virion coated on every side, off the cells
  const [a0, a1] = lining(x0, SEEDS[0]);
  const v = papilloma(p, { x: (a0 + a1) / 2, y: face - 31, r: VIRION, ang: 8 });
  for (const deg of [-178, -121, -63, 1, 57, 116]) bound(p, v, deg);
  for (const [dx, dy, ang] of [[17, 34, -128], [146, 43, -24]]) antibody(p, x0 + dx, face - dy, ang);
  // the virus first: it is in a cell, beside the nucleus, and the antibodies stay outside
  const [b0, b1] = lining(xb, SEEDS[1], { nucleus: { at: [0.22, 0.6], rx: 5.6, ry: 9 } });
  papilloma(p, { x: b0 + (b1 - b0) * 0.64, y: y - LINING.h / 2 - 0.5, r: VIRION, ang: 64 });
  for (const [dx, dy, ang] of [[20, 27, -112], [57, 45, -40], [94, 24, 196], [139, 40, -68]]) antibody(p, xb + dx, face - dy, ang);
  return [x0, xb];
}

// a cancer that still occurred: a cancer cell with its body near its nucleus's depth and its contour in its own plum, so
// that at this size each is one solid mark and the block of them stands out
const PLUM = (() => { const { cyt, nuc } = F.CELL.cancer; return { lit: F.mix(cyt.deep, nuc.base, 0.62), sh: F.mix(cyt.deep, nuc.base, 0.85), nuc: nuc.deep, nucSh: nuc.core }; })();
const PLUM_LINE = F.mix(F.CELL.cancer.nuc.deep, F.CELL.cancer.nuc.core, 0.4);

const describe = (d, it) => {
  if (it.none) return `${it.label}: no cases recorded. ${d.short}`;
  if (d.axis === 'pct') {
    const base = `${it.label}: ${it.v}% ${d.label === 'Sweden' ? 'lower rate of cervical cancer' : 'fewer cervical cancers'}`;
    return it.still != null ? `${base}; ${it.still} of 100 expected cancers still occurred. ${d.short}` : `${base}, plausible range ${it.lo} to ${it.hi}%. ${d.short}`;
  }
  return `${it.label}: ${AXES.rate.value(it.v)} cervical cancers per 100,000 women per year, plausible range ${AXES.rate.value(it.lo)} to ${AXES.rate.value(it.hi)}. ${d.short}`;
};

export default async function mount(fig, ctx) {
  injectCSS();
  const { gsap } = ctx;
  let G = GEO.desktop;
  let country = 'england';
  const pinned = { england: 'e1', sweden: 's1', scotland: 'c3' };
  let E = null;            // what draw() made for the current layout and country
  let st = null;
  let ready = false;
  let revealed = false;    // the bars have grown in once (the first view)

  // ---------------------------------------------------------------- the country switch (under the stage)
  const seg = ctx.ui.segmented({
    label: 'Country', hideLabel: true, value: country,
    options: Object.entries(DATA).map(([value, d]) => ({ value, label: d.label })),
    onChange: (v) => setCountry(v),
  });
  { const lab = seg.el.querySelector('.segmented__label'); lab.id = `${ID}-country-label`; seg.el.querySelector('[role="radiogroup"]').setAttribute('aria-labelledby', lab.id); }
  const segButtons = [...seg.el.querySelectorAll('button')];
  segButtons.forEach((b) => { b.disabled = true; });

  // ---------------------------------------------------------------- helpers
  const widthOf = (node, fallback) => {
    let w = 0;
    try { w = node.getComputedTextLength(); } catch { /* not rendered */ }
    return w || fallback;
  };
  const measure = (p, str, cls) => {
    const t = F.text(p, 0, -999, str, cls);
    const w = widthOf(t, str.length * 7.2);
    t.remove();
    return w;
  };
  // A row name in one line, or two split at its comma (else at the most even space) when it is too wide.
  const nameLines = (p, str, room) => {
    if (measure(p, str, 'ck-row__label') <= room) return [str];
    const c = str.indexOf(', ');
    if (c > 0) return [str.slice(0, c + 1), str.slice(c + 2)];
    const words = str.split(' ');
    let best = null;
    for (let k = 1; k < words.length; k++) {
      const a = words.slice(0, k).join(' '); const b = words.slice(k).join(' ');
      const s = Math.max(a.length, b.length);
      if (!best || s < best.s) best = { s, lines: [a, b] };
    }
    return best ? best.lines : [str];
  };
  // A big number, its unit beside it and a gloss under the unit (ch07-evidence's readout).
  function bigValue(p, x, y, value, unit, gloss) {
    const big = F.text(p, x, y, value, 'fk-read');
    const bw = widthOf(big, value.length * 22);
    F.text(p, x + bw + 12, y - 18, unit, 'fk-name');
    if (gloss) F.text(p, x + bw + 12, y, gloss, 'fk-gloss fk-num', { fill: F.INK.type2 });
    return y;
  }
  const whiskerGlyph = (p, x, y, w = 30) => {
    whisker(p, { x0: x, x1: x + w, y, cap: 11, color: C.ink2, width: 1.6 });
  };

  // ---------------------------------------------------------------- draw
  function draw(root, L) {
    // the row the reader pinned (not a hover preview) outlives the redraw, a layout change's or the country switch's
    if (E) pinned[E.country] = E.R.pinned;
    G = GEO[L.name];
    const d = DATA[country];
    const ax = AXES[d.axis];
    const ck = chartRoot(root, { plate: true });
    root.setAttribute('aria-label', `${d.label}, bar chart. ${FINDINGS[country]}. Unit: ${UNITS[country].replace(/^%/, 'percent')}. Tab to the bars, use the arrow keys to move and Enter to read one.`);
    headline(ck, { x: G.m, y: G.headY, w: G.headW, text: FINDINGS[country], unit: UNITS[country], lines: G.headLines });

    // ---- the plot: rows, a top scale with hairlines, the zero line the bars grow from
    const unitBottom = G.headY + (G.headLines - 1) * 21 + 21 + (G.unitLines - 1) * 16;
    const tickY = unitBottom + 36;
    const gridTop = tickY + 8;
    const top = gridTop + 6;
    const above = G.labels === 'above';
    const x = scale({ domain: ax.domain, range: [G.px0, G.px1] });
    const labelRoom = above ? L.w - 2 * G.m - 6 : G.nameX - G.m;
    // Every country gets the same plot box (the tallest country's rows), so the scale, the key and the
    // readout stay put when the country changes; a country with fewer rows spreads them over the box.
    const unitOf = (rs) => G.rowH + (above ? (Math.max(...rs.map((it) => nameLines(ck, it.label, labelRoom).length)) - 1) * 17 : 0);
    const boxH = Math.max(...Object.values(DATA).map((q) => q.rows.length * unitOf(q.rows)));
    const lines = Object.fromEntries(d.rows.map((it) => [it.id, nameLines(ck, it.label, labelRoom)]));
    const unitH = unitOf(d.rows);
    const rowH = boxH / d.rows.length;
    const axisY = top + boxH + 4;
    const bandX0 = G.m - 8;
    const bandX1 = G.side ? G.rule - 14 : L.w - G.m + 8;
    // in the 'above' layout a row is its name (one or two lines), then the bar, centred in the row
    const barY = above ? unitH / 2 - 15 : 0;
    const nameY = above ? -unitH / 2 + 17 : 0;

    axis(ck, { scale: x, orient: 'top', at: gridTop, ticks: above ? ax.few : ax.ticks, format: ax.tick,
      grid: [gridTop, axisY], line: false, tickSize: 0, labelOffset: 8 });
    F.el('line', { class: 'ck-axis', x1: G.px0, x2: G.px1, y1: axisY, y2: axisY }, ck);
    F.el('line', { class: 'ck-axis', x1: x(0), x2: x(0), y1: gridTop, y2: axisY }, ck);

    const R = rows(ck, {
      items: d.rows,
      x0: bandX0, x1: bandX1, top, rowH, labelW: above ? 0 : G.nameX - bandX0 + 12, labelPad: 12,
      label: (it) => (above ? '' : lines[it.id]),
      ariaLabel: (it) => describe(d, it),
      name: `${d.label} bars`,
      hoverSelects: 'preview',
      onSelect: () => paint(true),
    });
    const recs = {};
    for (const r of R.rows) {
      const it = r.item;
      const c = r.content;
      const rec = { it, row: r, label: r.label };
      if (above) rec.label = F.lines(c, G.px0 + 6, nameY, lines[it.id], 'ck-row__label fk-halo', { lh: 17 });
      if (it.none) {
        rec.tick = F.el('line', { x1: x(0) + 1.7, x2: x(0) + 1.7, y1: barY - MARK.bar.thick / 2 - 2, y2: barY + MARK.bar.thick / 2 + 2, 'stroke-width': MARK.line.subject, 'stroke-linecap': 'butt' }, c);
        rec.val = F.text(c, x(0) + 12, barY + 4.5, 'No cases recorded', 'ck-val is-strong fk-halo');
      } else {
        rec.bars = bars(c, [{ id: it.id, at: barY, from: x(0), to: x(it.v) }], { thickness: MARK.bar.thick, color: C.context });
        rec.bars.el.classList.add('hp-bar');
        rec.bar = rec.bars.items[0].bar;
        // the 95% range: a thin line with end caps, cut out of the bar in the plate's tone where it runs
        // inside the bar, in ink beyond the bar's end
        rec.wh = F.g(c, { class: 'hp-whisker', 'stroke-linecap': 'butt', fill: 'none' });
        const xl = x(it.lo); const xv = x(it.v); const xh = x(it.hi); const cap = 5.5;
        F.el('path', { d: `M${xl},${barY - cap}V${barY + cap}M${xl},${barY}H${xv}`, style: `stroke:${C.surface};stroke-width:1.6` }, rec.wh);
        rec.whInk = F.el('path', { d: `M${xv},${barY}H${xh}M${xh},${barY - cap}V${barY + cap}`, style: `stroke:${C.ink2};stroke-width:1.6` }, rec.wh);
        rec.val = F.text(c, Math.max(xv, xh) + 10, barY + 4.5, ax.value(it.v), 'ck-val fk-halo');
      }
      recs[it.id] = rec;
    }

    // ---- the whisker key, under the scale it explains
    const keyY = axisY + (G.why ? 24 : 28);
    whiskerGlyph(ck, G.m, keyY - 4.5);
    const keyW = (G.side ? G.footW : L.w - 2 * G.m) - 44;
    const key = textBlock(ck, { x: G.m + 44, y: keyY, w: keyW, text: WHISKER_KEY, className: 'fk-gloss', fill: F.INK.type2, lh: 17 });

    // ---- why age matters (under the key on the desktop layout), then the foot: the dataset note and the
    // source line, set from the bottom of the plate (with the footnote above them on narrower layouts)
    const fw = G.footW;
    const whyBlock = (p, y) => {
      F.caps(p, G.m, y, WHY_HEAD, { fill: F.INK.type });
      return textBlock(p, { x: G.m, y: y + 20, w: G.why?.w ?? fw, text: WHY, className: 'fk-gloss', fill: F.INK.type, lh: 17 });
    };
    let leftBottom = key.bottom;   // the bottom of the left column's text, above the foot
    const whyG = F.g(ck);
    if (G.why) {
      // the words, and beside them the drawing, under its two names
      const wy = key.bottom + 35;
      leftBottom = wy + 24 + LINING.sky + LINING.h + 3 + LINING.th;
      whyBlock(whyG, wy);
      const at = drawWhy(whyG, G.why.x0, G.why.x1, leftBottom - LINING.th);
      WHY_ART.forEach((q, i) => {
        F.text(whyG, at[i], wy, q.name, 'fk-name');
        F.text(whyG, at[i], wy + 17, q.gloss, 'fk-gloss', { fill: F.INK.type2 });
      });
    }
    const footG = F.g(ck);           // the dataset note (and the source on the desktop layout)
    const tailG = F.g(ck);           // narrower layouts: why age matters
    const srcG = F.g(ck);            // … and the source
    const footBottom = L.h - (L.name === 'desktop' ? 30 : 22);
    let footTop, tailTop;
    const note = textBlock(footG, { x: G.m, y: 0, w: fw, text: d.note, className: 'fk-gloss', fill: F.INK.type2, lh: 17 });
    if (G.side) {
      const src = sourceLine(footG, { x: G.m, y: note.bottom + 28, w: fw, text: d.source });
      footTop = footBottom - src.bottom;
    } else {
      const src = sourceLine(srcG, { x: G.m, y: whyBlock(tailG, 0).bottom + 28, w: fw, text: d.source });
      tailTop = footBottom - src.bottom;
      srcG.setAttribute('transform', `translate(0 ${tailTop})`);
      tailG.setAttribute('transform', `translate(0 ${tailTop})`);
      footTop = tailTop - AIR.nat[2] - note.bottom;
    }
    footG.setAttribute('transform', `translate(0 ${footTop})`);
    // desktop: the footnote and its drawing keep their place in every country, above the longest note
    if (G.why && footTop - 24 < leftBottom) console.warn(`[${ID}] "why age matters" reaches ${leftBottom - footTop + 24} into the foot (${country})`);

    // ---- the readout of the row being read
    const read = G.side
      ? { x: G.side.x, y: top + 16, w: G.side.w }
      : { x: G.m, y: key.bottom + AIR.nat[0], w: L.w - 2 * G.m };
    // (the rule stands beside the plot, and beside England's grid under it)
    if (G.side) F.el('line', { x1: G.rule, x2: G.rule, y1: gridTop, y2: country === 'england' ? footBottom - 4 : axisY, stroke: F.INK.frame, 'stroke-width': 1 }, ck);
    const readG = F.g(ck, { class: 'hp-read' });
    const gs = G.grid;
    const span = gs.cols * (gs.size + gs.gap) - gs.gap;
    const gh = Math.ceil(100 / gs.cols) * (gs.size + gs.gap) - gs.gap;
    const gridPlace = () => (country !== 'england' ? null : G.read === 'two'
      ? { x: L.w - G.m - span, y: read.y - 12, w: span, h: gh }
      : { x: read.x, y: read.y + (G.read === 'stack' ? 136 : 166), w: span, h: gh });

    // the readout's rows sit at fixed places for the country, whichever row is read: the name takes
    // the lines of the country's longest name
    const nameW = G.read === 'two' ? Math.min(read.w, 270) : read.w;
    const probe = F.g(ck);
    const nameN = Math.max(...d.rows.map((it) => textBlock(probe, { x: 0, y: -999, w: nameW, text: it.label, className: 'fk-head', lh: 21 }).lines));
    probe.remove();

    E = { country, d, ax, x, R, recs, read, readG, ck, grid: null, gridAt: gridPlace(), nameN };
    // Under the plot, the room the country's tallest readout leaves above the source is shared out so that the four gaps
    // (before the readout, after it, after the note and after the footnote) look alike: a short country has no hole.
    if (!G.side) {
      let hMax = 0;
      for (const it of d.rows) { readout(it, false); hMax = Math.max(hMax, E.readBottom - read.y); }
      readG.replaceChildren();
      const room = Math.max(0, footTop - AIR.nat[1] - (read.y + hMax));
      const even = (AIR.nat.reduce((q, v) => q + v, room) - AIR.ink.reduce((q, v) => q + v, 0)) / 4;
      const want = AIR.nat.map((v, i) => Math.max(0, even + AIR.ink[i] - v)), sum = want.reduce((q, v) => q + v, 0) || 1;
      const share = want.map((v) => Math.round((room * v) / sum));
      read.y += share[0];
      tailTop -= share[3];
      tailG.setAttribute('transform', `translate(0 ${tailTop})`);
      // the note stands midway between the row's own readout and the footnote
      E.placeNote = () => footG.setAttribute('transform', `translate(0 ${Math.round((E.readBottom + AIR.ink[1] + tailTop - AIR.ink[2] - note.bottom) / 2)})`);
      E.gridAt = gridPlace();
    }
    if (E.gridAt) {
      const gg = F.g(ck, { class: 'hp-units' });
      E.grid = unitGrid(gg, { count: 100, cols: gs.cols, size: gs.size, gap: gs.gap, shape: 'circle', x: E.gridAt.x, y: E.gridAt.y, color: C.s1, state: 'hidden', label: ' ' });
      // a cancer that still occurred: one of six drawn cells in place of the unit's disc
      const cells = cancerUses(ck, gs.size * 0.46);
      E.grid.units.forEach((u) => u.parts.body.replaceChildren(F.el('use', { href: cells[(u.i * 5 + (u.i / gs.cols | 0) * 2) % cells.length] })));
    }
    const sel = pinned[country];
    if (sel) R.select(sel, { silent: true });
    paint(false);
    // (the LAYOUTS heights fit England, the tallest country: its readout ends 24 units above the foot on
    // the desktop layout and 44 above it on the narrower ones)
    if (!revealed && !ctx.reducedMotion) hideMarks();
  }

  /** six small cancer cells of radius r in the plate's defs → their hrefs, for the grid and its key */
  function cancerUses(ck, r) {
    const defs = ck.querySelector(':scope > defs') || F.el('defs', {}, ck);
    return [2, 5, 7, 11, 14, 17].map((seed) => {
      const id = defId(ck, 'hp-cell', `${seed}-${Math.round(r * 10)}`);
      if (!ck.querySelector(`#${window.CSS.escape(id)}`)) {
        const c = F.g(defs, { id });
        F.cancerCell(c, { x: 0, y: 0, r, seed }).recolor(PLUM);
        c.querySelectorAll('.fk-pen').forEach((q) => { for (const k of ['fill', 'stroke']) { const v = q.getAttribute(k); if (v && v !== 'none') q.setAttribute(k, PLUM_LINE); } });
      }
      return `#${id}`;
    });
  }

  // ---------------------------------------------------------------- the row being read: marks and readout
  const shownId = () => E.R.selected ?? DEFAULT[country];
  function paint(animate) {
    if (!E) return;
    const { d, recs } = E;
    const id = shownId();
    for (const rec of Object.values(recs)) {
      const on = rec.it.id === id;
      if (rec.bar) rec.bar.style.fill = on ? C.s1 : C.context;
      if (rec.whInk) rec.whInk.style.stroke = on ? C.ink : C.ink2;
      if (rec.tick) rec.tick.style.stroke = on ? C.s1 : C.context;
      rec.val.classList.toggle('is-strong', on || !!rec.it.none);
      rec.label?.classList.toggle('is-strong', on);
    }
    readout(d.rows.find((r) => r.id === id), animate);
    E.placeNote?.();
  }

  function readout(it, animate) {
    const { readG, read, d, ax } = E;
    readG.replaceChildren();
    const { x, w } = read;
    let y = read.y;
    const two = G.read === 'two';
    const colW = two ? Math.min(w, 270) : w;
    // the name stands on the value's slot, which sits under the country's longest name
    const nm = textBlock(readG, { x, y, w: colW, text: it.label, className: 'fk-head', lh: 21 });
    if (nm.lines < E.nameN) nm.el.setAttribute('transform', `translate(0 ${(E.nameN - nm.lines) * 21})`);
    y += (E.nameN - 1) * 21;
    // Scotland's zero row has no value of its own to read: its slot holds the zero and its caution. On the
    // phone England's grid is the big readout, so its value and range take one line.
    if (country === 'england' && G.read === 'stack') {
      y = F.text(readG, x, y + 22, [[`${ax.value(it.v)} fewer`, 'ck-val is-strong'], [`, plausible range ${ax.range(it.lo, it.hi)}`, 'fk-gloss']], 'fk-gloss', { fill: F.INK.type2 }).getAttribute('y') * 1;
    } else if (!it.none) y = bigValue(readG, x, y + 50, ax.value(it.v), VALUE_WORD[country], `plausible range ${ax.range(it.lo, it.hi)}`);
    // the row's own source, under its range (the zero row's goes under its caution)
    const src = (sx, sy) => F.text(readG, sx, sy, d.short, 'fk-gloss', { fill: F.INK.type3 });
    if (!it.none) { y += country === 'england' && G.read === 'stack' ? 20 : 24; src(x, y); }
    if (it.cin3) y = textBlock(readG, { x, y: y + 20, w: colW, text: `Precancer (CIN3): ${it.cin3}`, className: 'fk-gloss', fill: F.INK.type2, lh: 17 }).bottom;

    if (country === 'england') {
      const { grid, gridAt } = E;
      const title = textBlock(readG, two
        ? { x, y: y + 34, w: colW, text: GRID_TITLE, className: 'ck-unit', lh: 16 }
        : { x, y: gridAt.y - 34, w, text: GRID_TITLE, className: 'ck-unit', lh: 16 });
      const cy = two ? title.bottom + 34 : gridAt.y + gridAt.h + 28;
      counts(readG, x, cy, it, two);
      y = two ? Math.max(cy + 28, gridAt.y + gridAt.h) : cy;
      if (!grid) { E.readBottom = y; return; }
      const before = grid.count('filled');
      const changed = Math.abs(it.still - before) || 1;
      const run = animate && revealed && !ctx.reducedMotion;
      if (revealed || ctx.reducedMotion) {
        grid.setStates((u, i) => (i < it.still ? 'filled' : 'check'),
          run ? { duration: 0.3, stagger: Math.min(0.03, 0.4 / changed), from: it.still > before ? 'start' : 'end' } : { duration: 0 });
      }
      grid.el.setAttribute('aria-label', `${it.label}: ${it.still} of every 100 expected cervical cancers still occurred; ${100 - it.still} were prevented.`);
    }
    if (country === 'scotland') {
      // the zero and the caution that goes with it, always in view: in the value's slot when its own
      // row is read, under the value of the row read otherwise (beside it on the tablet)
      const zx = two ? x + 300 : x;
      const zy = two ? read.y + 18 : it.none ? y + 50 : y + 60;
      F.text(readG, zx, zy, '0', 'fk-read');
      const zt = textBlock(readG, { x: zx + 40, y: zy - 25, w: (two ? w - 300 : w) - 40, text: ZERO_TEXT, className: 'fk-gloss', fill: F.INK.type, lh: 17 });
      let zb = zt.bottom;
      if (it.none) {
        zb = textBlock(readG, { x: zx + 40, y: zb + 24, w: (two ? w - 300 : w) - 40, text: NO_RANGE, className: 'fk-gloss', fill: F.INK.type2, lh: 17 }).bottom;
        zb += 20;
        src(zx + 40, zb);
      }
      y = Math.max(y, zb);
    }
    E.readBottom = y;
  }

  function counts(p, x, y, it, stacked) {
    const a = F.g(p);
    F.el('use', { href: cancerUses(E.ck, 7)[1], x: x + 6, y: y - 4.5 }, a);
    const t1 = F.text(a, x + 18, y, [[String(it.still), 'fk-name'], [' still occurred', 'fk-gloss']], 'fk-gloss');
    const bx = stacked ? x : x + 18 + widthOf(t1, 120) + 22;
    const by = stacked ? y + 24 : y;
    const b = F.g(p);
    F.el('circle', { cx: bx + 6, cy: by - 4.5, r: 5.4, style: `fill:none;stroke:${RING};stroke-width:1` }, b);
    F.el('path', { d: `M${bx + 3.2},${by - 4.3}L${bx + 5.2},${by - 2.3}L${bx + 9},${by - 6.4}`, style: `fill:none;stroke:${F.INK.type2};stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round` }, b);
    F.text(b, bx + 18, by, [[String(100 - it.still), 'fk-name'], [' prevented', 'fk-gloss']], 'fk-gloss');
  }

  // ---------------------------------------------------------------- the first view and the switch
  function marks() {
    return Object.values(E.recs);
  }
  function hideMarks() {
    for (const rec of marks()) {
      if (rec.bar) gsap.set(rec.bar, { attr: { d: barD(rec, 0) } });
      F.setAlpha([rec.wh, rec.val, rec.tick].filter(Boolean), 0);
    }
  }
  const barD = (rec, k) => {
    const it = rec.it;
    const x0 = E.x(0); const x1 = x0 + (E.x(it.v) - x0) * k;
    const y = rec.bars.items[0].item.at; const t = MARK.bar.thick / 2;
    return `M${x0},${y - t}H${x1}V${y + t}H${x0}Z`;
  };
  function grow() {
    marks().forEach((rec, i) => {
      const delay = 0.1 + i * 0.12;
      if (rec.bar) gsap.fromTo(rec.bar, { attr: { d: barD(rec, 0) } }, { attr: { d: barD(rec, 1) }, duration: 0.8, delay, ease: F.EASE.move });
      gsap.fromTo([rec.wh, rec.val, rec.tick].filter(Boolean), { autoAlpha: 0 }, { autoAlpha: 1, duration: F.DUR.fade, delay: delay + 0.55, ease: F.EASE.fade });
    });
    if (E.grid) {
      const it = E.d.rows.find((r) => r.id === shownId());
      E.grid.setStates('hidden', { duration: 0 });
      E.grid.setStates((u, i) => (i < it.still ? 'filled' : 'check'), { duration: 0.35, stagger: 0.006 });
    }
  }

  function setCountry(v) {
    if (!ready || v === country || !DATA[v]) return;
    country = v;
    seg.set(v);
    const d = DATA[v];
    ctx.announce(`${d.label}. ${FINDINGS[v]}. ${d.note}`);
    const run = revealed && !ctx.reducedMotion && ctx.visible;
    if (!run) { st.redraw(); return; }
    gsap.to(st.root, { autoAlpha: 0, duration: F.DUR.quick, ease: F.EASE.fade, overwrite: 'auto', onComplete: () => {
      st.redraw();
      grow();
      gsap.to(st.root, { autoAlpha: 1, duration: F.DUR.fade, ease: F.EASE.fade });
    } });
  }

  // ---------------------------------------------------------------- lifecycle
  st = await F.focusStage(ctx, {
    layouts: LAYOUTS,
    draw,
    svg: { interactive: true, label: 'Bar chart of cervical cancer after HPV vaccination, by age at vaccination.' },
  });
  ready = true;
  segButtons.forEach((b) => { b.disabled = false; });

  // Pinning a row (click, tap, Enter or Space) is announced; a hover preview is not.
  ctx.on(st.root, 'click', (e) => {
    if (!e.target.closest?.('.ck-row') || !E) return;
    ctx.announce(describe(E.d, E.d.rows.find((r) => r.id === shownId())));
  });
  ctx.on(st.root, 'keydown', (e) => {
    if (!(e.key === 'Enter' || e.key === ' ') || !e.target.closest?.('.ck-row') || !E) return;
    ctx.announce(describe(E.d, E.d.rows.find((r) => r.id === shownId())));
  });

  if (ctx.reducedMotion) revealed = true;
  ctx.onceVisible(() => {
    if (revealed) return;
    revealed = true;
    grow();
  }, 0.3);

  return { destroy() {} };
}
