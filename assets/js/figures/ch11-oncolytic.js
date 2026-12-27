// ch11-oncolytic · Figure 11.4 "A virus that turns a tumor into a vaccine" (Chapter 11, Focus).
//
// One large lens and a quiet map. The lens stands in the same place through all five steps and shows what happens at the
// size of a cell: the injection, the interferon response, the burst, the priming, the kill. Its source ring moves over the
// map: the injected tumor (25 cancer cells, 12 healthy cells round them), the lymph node (six T-cell clones, each with its
// own receptor shape) and the distant tumor (12 cancer cells, 6 healthy). On a wide stage the map runs round the lens as the
// cells travel: lymph over the top from the injected tumor to the node, blood down the right and along the bottom, with a
// capillary loop into each tumor. On a tablet and a phone the map stands above the lens.
//
// The two tumors are packed nests (F.tumourNest lays them out) in a patch of connective tissue whose edge follows its
// cells. Their cells and the loose particles are painted on a canvas crowd() under the SVG; vessels, node, dendritic cells,
// T cells, the lens and all type are SVG. What a place is called, how many cancer cells it has left and what happened there
// stand together in its caption.
//
// The virus eats into the nest from the side that faces the lens: INJ_CANCER is listed in the order the infection reaches
// the cells. `rot` turns the whole injected tumor where the lens lies below it.
//
// Local parts: antiviralCoat (the antiviral state) and halted (the virion it stops), tumorProtein (a protein with the
// peptide a clone reads in it), vacuole, needle, effector (the tone of a finished killer), veiledDC (a dendritic cell
// drawn out along a lymph vessel), openings (where one vessel's wall opens into another).
//
// Stepper-safe: all 5 steps run through ctx.ui.stepper on a deterministic proxy (S.step, S.p), with a
// Broken (common) | Working interferon-response segmented control that rebuilds the run. Back, dot jumps, rapid
// clicks, mode switches, resizes and reduced motion all land on exact end states. Nothing moves on its own.
import * as F from '../focus/index.js';

const { INK, ROLE, g, el, fx, polar, polyD, tone, mix } = F;
const ID = 'ch11-oncolytic';

// Literal layouts (1 unit = 1 CSS px; build-content.mjs reads this to reserve stage shape)
const LAYOUTS = {
  desktop: { w: 1152, h: 720 },
  tablet:  { w: 600,  h: 640 },
  compact: { w: 328,  h: 716 },
};

const ALT_CAPTION = 'If the cancer cells’ interferon response still works, they shut the virus down too: little lysis, few released proteins, and only a weak T-cell response.';
const FINAL_NOTE = 'In the trial behind T-VEC’s approval, about two-thirds of injected lesions shrank by at least half, as did about a third of uninjected lesions in the skin and lymph nodes and about one in seven tumors in internal organs. Many patients do not respond at all. Source: OPTiM trial, Andtbacka et al. 2015, 2016.';

const CSS = `
[data-figure="${ID}"] .fig__step-text[hidden] { display: none; }
[data-figure="${ID}"] .ov-work-num { color: var(--ink-3); }
[data-figure="${ID}"] .ov-note {
  margin: 0.75rem 0 0; padding-top: 0.6rem; border-top: 1px solid var(--rule);
  font-family: var(--font-ui); font-size: 0.8125rem; line-height: 1.5; color: var(--ink-2);
}
[data-figure="${ID}"] .ov-note[hidden] { display: none; }
@container fig (max-width: 599.98px) {
  [data-figure="${ID}"] .fig__controls .btn { min-height: 44px; }
  [data-figure="${ID}"] .fig__controls .segmented__opt { min-height: 44px; }
}
`;

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a || 1e-6), 0, 1);
const sm = (t) => { const x = clamp(t, 0, 1); return x * x * (3 - 2 * x); };
const eo = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const tx = (e) => tone(e).text;
const placeInk = (emph, entity) => (emph === 'subject' ? tx(entity) : (emph === 'context' ? INK.type2 : INK.type3));

// ====================================================================== the figure's own parts
/**
 * The antiviral state: a firm band of the cell's own deep hue just inside its membrane, all the way round, so the
 * cell reads as reinforced, in color and in grey. (A pale band outside the membrane is the kit's memory sign, a
 * hairline ring its recognition sign.) cell: a drawn kit cell; w: the band's width.
 */
function antiviralCoat(cell, entity, emph, w) {
  const P = cell.poly(), n = P.length, t = tone(entity, emph), sg = F.I.polyArea(P) >= 0 ? 1 : -1;
  const inner = P.map((q, i) => {
    const a = P[(i - 1 + n) % n], b = P[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [q[0] - ((b[1] - a[1]) / l) * w * sg, q[1] + ((b[0] - a[0]) / l) * w * sg];
  });
  const grp = g(cell.grp, { class: 'ov-coat' });
  el('path', { d: polyD(P, true) + polyD(inner, true), fill: mix(t.line, t.lit, 0.3), 'fill-rule': 'evenodd' }, grp);
  return grp;
}

/**
 * A virion that got in and went no further: greyed, whole, with no copies; and ⊣ from the cell's own coat to it, so that
 * the sign says the cell halts the virus. (x, y): the virion; r: its radius; wall: how far off, to the left, the coat's
 * inner face lies.
 */
function halted(p, { x, y, r, wall }) {
  const gap = Math.max(1.6, r * 0.42), stem = Math.max(2.5, wall - r - gap);
  F.blockMark(p, { x: x - r - gap, y, ang: 0, stem, bar: Math.max(5.4, r * 1.7), w: Math.max(1.5, r * 0.3) });
  F.capsid(p, { x, y, r, ang: 12, emph: 'context' });
}

/** a closed soft outline: points in shares of r about (x, y), turned by deg → path data */
const closedAt = (pts, x, y, r, deg = 0) => { const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return F.I.toD(F.I.spline(pts.map(([u, v]) => [x + (u * c - v * s) * r, y + (u * s + v * c) * r]), true, 0.5), 2); };
const PROTEIN = [[-0.34, -1.5], [0.44, -1.24], [1.02, -1.36], [1.8, -1.12], [2.16, -0.44], [1.92, 0.16], [2.12, 0.78], [1.54, 1.24], [0.8, 1.04], [0.2, 1.46], [-0.64, 1.58], [-1.4, 1.16], [-1.68, 0.4], [-1.46, -0.38], [-1.54, -1.02], [-1.02, -1.46]];
/**
 * A tumor protein: one uneven folded body and, set in one lobe of it in the peptide's red, the stretch a clone reads.
 * (x, y): the middle of that stretch; r: its radius (the body is 3.8 r long, along ang); shape: the knob of the clone that reads it (cloneKeyD); key: the way the knob points
 */
function tumorProtein(p, { x, y, r, shape, ang = 0, key = -90, emph = 'subject' }) {
  const c = F.quiet(F.MOL.pep, emph), ink = F.inkAt(emph), grp = g(p, { class: 'ov-protein' }), lw = clamp(r / 5, 0.75, 1.3);
  F.solid(grp, closedAt(PROTEIN, x, y, r, ang), { lit: mix(c.base, c.paper, 0.76), sh: mix(c.base, c.paper, 0.42), ink }, { size: 3.4 * r, line: true, lw });
  // the other lobe's folds
  const at = (u, v) => polar(...polar(x, y, u * r, ang), v * r, ang + 90), fold = (...q) => { const [a, b, c1] = q.map(([u, v]) => at(u, v).map(fx).join(',')); return `M${a}Q${b} ${c1}`; };
  el('path', { d: fold([1.2, -0.92], [1.72, -0.72], [1.5, -0.2]) + fold([1.02, 0.6], [1.36, 0.2], [1.66, 0.62]), fill: 'none', stroke: mix(c.base, c.deep, 0.5), 'stroke-width': fx(lw * 0.8), 'stroke-linecap': 'round' }, grp);
  el('path', { d: F.cloneKeyD(shape, x, y, r, key), fill: c.base, stroke: mix(c.core, ink, 0.25), 'stroke-width': fx(lw * 0.8), 'stroke-linejoin': 'round' }, grp);
  return grp;
}

/** what a dendritic cell has swallowed: one soft vacuole in a thin membrane, a tumor protein in it */
function vacuole(p, { x, y, r, shape, tilt = 0 }) {
  const t = tone('dc');
  el('path', { d: closedAt([[1.06, 0.06], [0.72, 0.74], [-0.06, 0.94], [-0.8, 0.66], [-1.08, -0.04], [-0.7, -0.76], [0.1, -0.96], [0.84, -0.6]], x, y, r, tilt), fill: mix(t.lit, INK.paper, 0.62), stroke: mix(t.line, t.lit, 0.25), 'stroke-width': fx(Math.max(0.8, r * 0.07)) }, p);
  const [px, py] = polar(x, y, -r * 0.12, tilt + 160);
  tumorProtein(p, { x: px, y: py, r: r * 0.36, shape, ang: tilt + 160, key: tilt - 70 });
}

/** a hollow needle's end, seen close: a steel tube cut on the slant, the virus's fluid in its mouth. (x, y): its point; ang: the way it points; w: its width */
function needle(p, { x, y, ang, w, len }) {
  const at = (u, v) => polar(...polar(x, y, u * w, ang), v * w, ang + 90), c = F.MOL.linker, v = F.MOL.pep, grp = g(p, { class: 'ov-needle' }), lw = clamp(w / 10, 0.9, 1.5), back = -len / w;
  F.solid(grp, polyD([at(back, -0.5), at(-1.75, -0.5), at(-0.9, -0.12), at(0, 0.5), at(back, 0.5)], true), { lit: mix(c.base, c.paper, 0.72), sh: mix(c.base, c.paper, 0.2), ink: INK.pen }, { size: w * 1.6, line: true, lw });
  el('path', { d: F.I.toD(F.I.spline([at(-1.72, -0.4), at(-1.0, -0.2), at(-0.28, 0.3), at(-0.86, 0.3), at(-1.5, 0.02)], true, 0.5), 2), fill: mix(v.base, v.core, 0.35), stroke: mix(c.core, INK.pen, 0.5), 'stroke-width': fx(lw * 0.7), 'stroke-linejoin': 'round' }, grp);
  return grp;
}

/** a finished killer's tone: a clear step deeper than a T cell at rest, so that it parts from the cancer cells in grey too */
const effector = (cell) => { const t = tone('cd8'); return cell.recolor({ lit: mix(t.lit, t.nuc, 0.36), sh: mix(t.sh, t.nuc, 0.55), nuc: mix(t.nuc, t.line, 0.55), nucSh: mix(t.nucSh, t.line, 0.75), line: t.line, ink: t.ink }); };

/** a free receptor of a clone on a drawn cell's edge at deg */
function freeCup(cell, deg, { shape, r, len = 2.5, emph = 'subject', p = cell.grp }) {
  const [x, y, na] = cell.edge(deg, 0);
  return F.clonePin(p, { x, y, ang: na, len, r, shape, emph });
}

/**
 * The second signal: B7 on a dendritic cell meeting CD28 on the T cell docked to it, beside the receptor's contact.
 * t, dc: the two cells; ring: the ring round that contact, which the pair keeps clear of; face: the way from the dendritic
 * cell to the T cell; r: half a domain's width. It stands above the contact, where the two cells' own outlines come close
 * enough for it.
 */
function secondSignal(t, dc, ring, face, r) {
  const dockB = (len) => F.REACH.b7({ len, r }).dock, dockC = (len) => F.REACH.cd28({ len, r }).dock, l0 = 1.6 * r, need = dockB(l0) + dockC(l0), poly = dc.poly();
  let best = null;
  for (let k = 30; k <= 85; k += 5) {
    const [qx, qy, na] = t.edge(face + 180 + k, 0);
    for (const [px, py] of poly) {
      const vx = px - qx, vy = py - qy, len = Math.hypot(vx, vy);
      if (len < need - 1 || len > need * 2.2) continue;
      const s = clamp(((ring.x - qx) * vx + (ring.y - qy) * vy) / (len * len), 0, 1);
      if (Math.hypot(qx + vx * s - ring.x, qy + vy * s - ring.y) < ring.r + r * 1.6) continue;
      const ang = (Math.atan2(vy, vx) * 180) / Math.PI, off = Math.abs(((ang - na + 540) % 360) - 180);
      if (off > 55) continue;
      // nothing of the dendritic cell may lie across the way
      if (poly.some(([ax, ay]) => { const u = ((ax - qx) * vx + (ay - qy) * vy) / len; return u > 0 && u < len - r * 1.6 && Math.abs((ax - qx) * vy - (ay - qy) * vx) / len < r * 1.3; })) continue;
      const cost = Math.abs(len - need - 1) + off * 0.09;
      if (!best || cost < best.cost) best = { cost, q: [qx, qy], p: [px, py], ang, more: Math.max(0, len - need) };
    }
  }
  if (!best) return null;
  // both stalks take up what the way is longer than the pair (a B7 pin rises by 0.36 of its `len`)
  const { q, p, ang, more } = best;
  F.b7Pin(dc.grp, { x: p[0], y: p[1], ang: ang + 180, len: l0 + (more * 0.4) / 0.36, r });
  F.cd28Pin(t.grp, { x: q[0], y: q[1], ang, len: l0 + more * 0.6, r });
  return { x: (p[0] + q[0]) / 2, y: (p[1] + q[1]) / 2 };
}

/** a T cell of one clone, with one receptor cut to the clone's shape (none where it would be too small to read) */
function cloneT(p, { x, y, r, state = 'naive', shape, ang, kp, len = 2, emph = 'subject', granules = false, seed = 1, polarity = null }) {
  const grp = g(p, { class: 'ov-t' });
  const cell = F.tCell(grp, { x, y, r, kind: 'cd8', state, emph, granules, seed, ...(polarity != null ? { polarity } : {}) });
  if (kp) freeCup(cell, ang, { shape, r: kp, len, emph, p: grp });
  return { grp, cell };
}

/** a dendritic cell on its way in a lymph vessel: drawn out along the flow, veils trailing, its peptide held ahead */
function veiledDC(p, { x, y, ang, len, w, seed = 3, emph = 'subject' }) {
  const a = (ang * Math.PI) / 180;
  const shape = (t) => {
    const u = t - a, c = Math.cos(u), s = Math.sin(u);
    return (1 / Math.sqrt((c / len) ** 2 + (s / w) ** 2)) * (1 + 0.17 * Math.sin(5 * u + seed) + 0.1 * Math.sin(8 * u + 2 * seed));
  };
  return F.shapedCell(p, { x, y, r: w * 1.4, shape, entity: 'dc', emph, seed, nucleus: { at: [0, 0], rx: len * 0.34, ry: w * 0.5, ang, dent: { ang: ang - 90, depth: 0.25 } } });
}

/** where a branch's lumen meets a vessel's wall: the wall's openings, { t, side, w } for vesselAlong (a loop meets it twice) */
function openings(main, wMain, branch, wBranch) {
  const out = [], N = 500, near = branch.pts.filter(([bx, by]) => main.pts.some(([x, y]) => Math.abs(x - bx) < wMain * 1.5 && Math.abs(y - by) < wMain * 1.5));
  for (const side of [1, -1]) {
    let t0 = null;
    for (let i = 0; i <= N + 1; i++) {
      const t = i / N, [x, y, deg] = main.at(Math.min(1, t)), q = polar(x, y, side * (wMain / 2), deg - 90);
      const open = i <= N && near.some(([bx, by]) => Math.hypot(bx - q[0], by - q[1]) < wBranch / 2 - 0.6);
      if (open) t0 = t0 ?? t;
      else if (t0 != null) { const w = (t - t0) * main.len; if (w > 3) out.push({ t: (t0 + t - 1 / N) / 2, side, w }); t0 = null; }
    }
  }
  return out;
}
/** the place on a curve nearest a point, as t */
const nearT = (c, x, y) => {
  let best = 0, bd = Infinity;
  for (let i = 0; i <= 300; i++) { const [px, py] = c.at(i / 300), d = Math.hypot(px - x, py - y); if (d < bd) { bd = d; best = i / 300; } }
  return best;
};

// ====================================================================== the two tumors, in cell radii from their centres
const ringAt = (list) => list.map(([deg, d]) => polar(0, 0, d, deg));
// in the order the infection reaches them, from the needle's side: broken interferon loses the first 16
const INJ_CANCER = [
  [3.99, -0.11], [3.43, -1.9], [4.24, 1.75], [2.51, -3.54], [2.14, -0.51], [2.47, 1.29], [1.47, -2.23], [2.87, 3.25],
  [0.62, -3.93], [0.29, -0.99], [0.68, 0.73], [0.97, 2.52], [1.16, 4.29], [-1.21, -4.07], [-0.96, -2.31], [-1.01, 0.04],
  [-0.89, 1.92], [-0.64, 3.84], [-2.69, -3.05], [-2.46, -1.09], [-2.48, 0.84], [-2.37, 3.17], [-4.14, -1.92], [-4.2, 0.04], [-3.79, 1.98],
];
// the 12 healthy cells round it: gaps are left for the needle, the lymph vessel's end and the killer of workKill(). The
// second list serves the layouts whose lens lies below (it is given as it stands on the page, the tumor turned by `rot`):
// there the lens's two lines also come down between these cells. In both the fourth stands at that killer's lower right, as in the
// lens, and none at its left
const INJ_HEALTHY = [[-36, 7.3], [-13, 6.85], [12, 7.1], [59.8, 7.41], [102, 6.85], [121.5, 7.1], [140, 6.75], [160, 7.1], [180.5, 6.7], [201.5, 7.05], [222, 6.75], [243, 7.1]];
const INJ_HEALTHY_BELOW = [[3, 6.9], [21, 7.75], [41, 6.75], [83, 7.2], [128, 7.2], [145, 6.75], [163, 7.05], [182, 6.7], [200, 7.05], [218, 6.75], [236, 7.1], [254, 6.75]];
const H_INFECTED = new Set([0, 1, 3]);    // the virus got in and was halted
const H_WARNED = new Set([2, 4, 11]);     // interferon reached them first
const DIST_CANCER = [
  [3.09, -0.62], [1.84, -2.25], [2.38, 1.26], [1.13, -0.33], [-0.16, -2.6], [0.91, 2.53],
  [-0.17, 1.07], [-0.85, -0.64], [-1.98, -2.07], [-1, 2.63], [-2.36, 1.42], [-2.83, -0.39],
];
const DIST_HEALTHY = [[-38, 5.9], [42, 6.1], [106, 5.7], [152, 5.7], [-126, 5.9], [-94, 5.55]];

// where the lens lies below: the places it magnifies that differ from a wide stage's ([u, v, r], by step, `w` where interferon
// works: sourceOf), and what stands at the few bursts of step 3 there, clear of the healthy cells beside them
const BELOW = { 1: [6.22, -0.74, 2.95], '2w': [3.63, -0.83, 2.3], '4w': [2.05, 5.01, 2.13] };

// the kills of step 5: cell, clone, and the side the killer comes from (deg, before the layout's turn)
const INJ_KILLS = [[18, 'finger', -28], [19, 'twin', 4], [16, 'finger', -16], [17, 'twin', 6]];
const DIST_KILLS = [[11, 'finger', 186], [1, 'twin', -70], [5, 'finger', 68]];

// the injected virus: on its way from the needle in among the first cells
const S1_VIRIONS = [
  [4.3, -4.6], [3.5, -3.1], [5.0, -2.9], [2.6, -2.6], [4.4, -1.2], [2.1, -4.4], [5.4, -1.3], [2.9, -1.2], [3.2, 0.7], [1.3, -3.2],
  [1.3, -1.2], [5.2, 0.7], [0.3, -2.4], [1.6, 0.3], [3.6, 2.3],
];

// ====================================================================== per-layout geometry
/** a tumor's cells laid out and pressed against one another, in stage units */
function nestOf(zone, uvs, seed) {
  const nest = F.tumourNest(g(null), { cells: uvs.map((uv) => { const [x, y] = cellPos(zone, uv); return { x, y, r: zone.R }; }), cx: zone.cx, cy: zone.cy, r: zone.R * 5.5, cell: zone.R, grow: 1.16, gap: Math.max(1, zone.R * 0.07), seed, draw: false, ground: false, dividing: 0 });
  return { cells: nest.cells, nucleate: nest.nucleate, pts: hullOf(zone, nest.cells.map((q) => [q.x, q.y, zone.R * 1.32])) };
}
/** how far out along each ray from a tumor's middle a set of rounds [x, y, r] reaches, eased: an outline that follows them, about (0, 0) */
function hullOf(zone, rounds, ease = 0) {
  const N = 72, dirs = Array.from({ length: N }, (_, i) => [Math.cos((i / N) * 2 * Math.PI), Math.sin((i / N) * 2 * Math.PI)]);
  let far = dirs.map(([c, s]) => rounds.reduce((m, [x, y, r]) => { const dx = x - zone.cx, dy = y - zone.cy, along = dx * c + dy * s, off = Math.abs(dx * s - dy * c); return off < r ? Math.max(m, along + Math.sqrt(r * r - off * off)) : m; }, zone.R * 2));
  // no bay between two lobes, then the edge eased
  if (ease) for (let d = 1; d <= 9; d++) far = far.map((v, i) => Math.max(v, Math.min(far[(i + N - d) % N], far[(i + d) % N]) * 0.94));
  for (let k = 0; k < ease; k++) far = far.map((v, i) => (far[(i + N - 1) % N] + 2 * v + far[(i + 1) % N]) / 4);
  return dirs.map(([c, s], i) => [c * far[i], s * far[i]]);
}

/** a line close round a tumor's cells from number `from` on, `gap` off their own edges: its points */
function roundCells(nest, from, gap) {
  const list = nest.cells.slice(from), polys = list.map((c) => F.cancerCell(g(null), { x: c.x, y: c.y, r: c.r, seed: c.seed, flat: c.flat, nucleus: c.nucleus }).poly());
  const cx = list.reduce((u, c) => u + c.x, 0) / list.length, cy = list.reduce((u, c) => u + c.y, 0) / list.length, N = 90;
  let far = Array.from({ length: N }, (_, i) => Math.max(...polys.map((q) => F.I.rayHit(q, cx, cy, (i / N) * 2 * Math.PI).t)) + gap);
  const near = (i, d) => far[(i + d + N) % N];
  far = far.map((v, i) => Math.max(v, near(i, -1), near(i, 1)));
  for (let k = 0; k < 2; k++) far = far.map((v, i) => (near(i, -1) + 2 * v + near(i, 1)) / 4);
  return far.map((v, i) => polar(cx, cy, v, (i / N) * 360));
}

/** an even loop round a set of rounds [x, y, r], `gap` off them and without a bay between them, seen from (cx, cy) inside: its points */
function loopRound(rounds, cx, cy, gap) {
  const pts = rounds.flatMap(([x, y, r]) => (r ? Array.from({ length: 16 }, (_, i) => polar(x, y, r, i * 22.5)) : [[x, y]])).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const turns = ([ax, ay], [bx, by], [qx, qy]) => (bx - ax) * (qy - ay) - (by - ay) * (qx - ax) > 0;
  const side = (list) => list.reduce((h, q) => { while (h.length > 1 && !turns(h[h.length - 2], h[h.length - 1], q)) h.pop(); h.push(q); return h; }, []).slice(0, -1);
  const tight = [...side(pts), ...side(pts.reverse())], N = 72;
  let far = Array.from({ length: N }, (_, i) => F.I.rayHit(tight, cx, cy, (i / N) * 2 * Math.PI).t + gap);
  for (let k = 0; k < 6; k++) far = far.map((v, i) => (far[(i + N - 1) % N] + 2 * v + far[(i + 1) % N]) / 4);
  return far.map((v, i) => polar(cx, cy, v, (i / N) * 360));
}

function makeGeo(L) {
  /** a vessel's points, carried on level to the plate's edges, which may lie far outside the layout's own box */
  const toEdge = (pts) => {
    const out = [...pts], step = 40;
    while (out[0][0] > L.w && out[0][0] < L.x1 + 14) out.unshift([out[0][0] + step, out[0][1]]);
    while (out[out.length - 1][0] < 0 && out[out.length - 1][0] > L.x0 - 14) out.push([out[out.length - 1][0] - step, out[out.length - 1][1]]);
    return out;
  };
  let G;
  if (L.name === 'desktop') {
    G = {
      name: 'desktop',
      inj: { cx: 194, cy: 306, R: 22, rot: 0, healthy: ringAt(INJ_HEALTHY) }, dist: { cx: 918, cy: 494, R: 17, rot: 0, healthy: ringAt(DIST_HEALTHY) },
      node: { cx: 932, cy: 184, rx: 178, ry: 98, hilum: 40 }, k: 1.12,
      lens: { cx: 572, cy: 372, r: 176 },
      lymphPts: [[302, 160], [320, 118], [366, 84], [440, 64], [530, 57], [640, 64], [728, 85], [784, 115], [807, 135]], lymphW: 22, lymphValves: [0.34, 0.66], transit: 0.4,
      effPts: [[1048, 242], [1070, 266], [1088, 294], [1100, 326], [1107, 362]], effW: 16,
      bloodMain: [[1168, 280], [1136, 306], [1114, 346], [1106, 410], [1108, 490], [1100, 568], [1070, 630], [1000, 666], [900, 681], [760, 684], [620, 681], [470, 669], [330, 648], [200, 634], [90, 634], [-16, 650]], bloodW: 26,
      capI: [[372, 656], [354, 612], [318, 556], [262, 512], [196, 496], [128, 508], [78, 548], [42, 588], [-16, 606]], capD: [[1106, 388], [1084, 414], [1056, 440], [1043, 482], [1046, 530], [1056, 566], [1072, 590], [1086, 604]], capW: 12,
      syringe: { at: [3.0, -4.0], ang: 52, s: 1.05 },
      T: 13, kp: 3.5, dc: 15, coat: 1.9, vr: 6, key: 5, dg: 7.5, Tn: 12.8, kn: 3.4, dcn: 16.6,
      cap: { inj: [24, 34, 'start'], node: [932, 30, 'middle'], dist: [944, 309, 'middle'], blood: [872, 654, 'middle'], lymph: [470, 38, 'middle'], step: [20, 20, 16], killed: [[157, 71], [940, 374]] },
      lab: { tl: [398, 128, 'start'], tr: [752, 128, 'end'], bl: [388, 586, 'start'], br: [756, 586, 'end'], dc: [384, 128, 'start'], b7: [590, 128, 'start'] },
      riders: [[571, 679, 4], [185, 633, 7]], squeeze: [252, 507],
      workDir: 75, src: {}, cone: { 0: [188, 247], '2w': [126, 217], 3: [-50, -8] },
    };
  } else if (L.name === 'tablet') {
    G = {
      name: 'tablet',
      inj: { cx: 116, cy: 192, R: 13.6, rot: 35, healthy: ringAt(INJ_HEALTHY_BELOW.map(([a, d]) => [a - 35, d])) }, dist: { cx: 460, cy: 333, R: 10.6, rot: 0, healthy: ringAt(DIST_HEALTHY) },
      node: { cx: 452, cy: 134, rx: 98, ry: 54, hilum: 40 }, k: 0.62,
      lens: { cx: 300, cy: 500, r: 130 },
      lymphPts: [[158, 102], [180, 86], [230, 78], [300, 88], [350, 104], [380, 118]], lymphW: 14, lymphValves: [0.5], transit: 0.42,
      effPts: [[516, 166], [534, 184], [550, 206], [562, 230], [572, 256]], effW: 10,
      bloodMain: [[616, 170], [594, 196], [579, 236], [575, 290], [573, 344], [556, 392], [514, 417], [462, 421], [412, 403], [364, 366], [304, 347], [236, 350], [160, 364], [90, 374], [30, 372], [-16, 368]], bloodW: 15,
      capI: [[180, 360], [166, 338], [140, 318], [102, 309], [66, 312], [30, 325], [-16, 332]], capD: [[575, 268], [556, 284], [543, 306], [540, 334], [548, 360], [566, 374]], capW: 8.5,
      syringe: { at: [3.0, -4.0], ang: 52, s: 0.7 },
      T: 8.6, kp: 2.5, dc: 10, coat: 1.4, vr: 4.2, key: 3.5, dg: 5, Tn: 7.6, kn: 2.2, dcn: 9.6,
      cap: { inj: [14, 24, 'start'], node: [396, 26, 'middle'], dist: [466, 204, 'middle'], blood: [22, 398, 'start'], lymph: [262, 66, 'middle'], step: [17, 17, 15], killed: [[146, 55], [470, 260]] },
      lab: { tl: [14, 440, 'start'], tr: [588, 456, 'end'], bl: [14, 578, 'start'], br: [588, 578, 'end'], dc: [14, 440, 'start'], b7: [588, 448, 'end'], high: [14, 424, 'start'] },
      riders: [[556, 392, 4], [90, 374, 7]], squeeze: [100, 309],
      workDir: 53, src: BELOW, cone: { 0: [-150, -100], 1: [-150, -90], 2: [-134, -108], '2w': [-138, -118], 3: [-128, -98], 4: [-80, -34], '4w': [-138, -112] },
    };
  } else {
    G = {
      name: 'compact',
      inj: { cx: 90, cy: 184, R: 10.6, rot: 35, healthy: ringAt(INJ_HEALTHY_BELOW.map(([a, d]) => [a - 35, d])) }, dist: { cx: 230, cy: 289, R: 7.2, rot: 0, healthy: ringAt(DIST_HEALTHY.map(([a, d]) => [a === 106 ? 118 : a, d])) },   // (one healthy cell turned out of the way of the lens's line)
      node: { cx: 248, cy: 124, rx: 70, ry: 41, hilum: 40 }, k: 0.46,
      lens: { cx: 164, cy: 520, r: 124 },
      lymphPts: [[124, 112], [135, 97], [155, 89], [177, 93], [196, 104]], lymphW: 11, lymphValves: [0.55], transit: 0.45,
      effPts: [[294, 148], [303, 159], [308, 173], [309, 190], [307, 208]], effW: 7,
      bloodMain: [[348, 164], [322, 186], [308, 214], [304, 246], [304, 286], [298, 318], [277, 341], [240, 351], [200, 350], [150, 340], [100, 325], [50, 314], [-16, 311]], bloodW: 11,
      capI: [[136, 336], [128, 308], [108, 288], [80, 279], [50, 281], [22, 289], [-16, 292]], capD: [[305, 233], [291, 243], [281, 262], [280, 285], [287, 306], [299, 317]], capW: 6,
      syringe: { at: [3.0, -4.0], ang: 52, s: 0.56 },
      T: 6.8, kp: 0, dc: 8, coat: 1.2, vr: 3.4, key: 2.9, dg: 4.2, Tn: 6, kn: 1.8, dcn: 7.7,
      cap: { inj: [12, 22, 'start'], node: [248, 60, 'middle'], dist: [293, 193, 'end'], blood: [12, 337, 'start'], lymph: [141, 79, 'middle'], step: [17, 16, 15], killed: [[108, 61]] },
      lab: { tl: [12, 374, 'start'], tr: [318, 374, 'end'], bl: [12, 657, 'start'], br: [318, 657, 'end'], dc: [12, 374, 'start'], b7: [318, 374, 'end'] },
      riders: [[262, 350, 4], [60, 316, 7]], squeeze: [78, 279],
      workDir: 53, src: BELOW, cone: { 0: [-100, -68], 1: [-98, -62], 2: [-82, -58], '2w': [-100, -78], 3: [-116, -92], 4: [-88, -66], '4w': [-86, -70] },
    };
  }
  // the vessels, and where those that join the bloodstream open its wall
  const c = { lymph: F.spline(G.lymphPts), eff: F.spline(G.effPts), main: F.spline(toEdge(G.bloodMain), 200), capI: F.spline(toEdge(G.capI)), capD: F.spline(G.capD) };
  G.vessels = c;
  G.joins = [...openings(c.main, G.bloodW, c.eff, G.effW), ...openings(c.main, G.bloodW, c.capI, G.capW), ...openings(c.main, G.bloodW, c.capD, G.capW)];
  G.nest = { inj: nestOf(G.inj, INJ_CANCER, 3), dist: nestOf(G.dist, DIST_CANCER, 9) };
  // the connective tissue each tumor lies in: out round its healthy cells, and round what of the vessels runs in it
  const patch = (zone, nest, along, far) => hullOf(zone, [...zone.healthy.map((uv, i) => [...cellPos(zone, uv), zone.R * (1.45 + 0.6 * ((i * 0.618) % 1))]), ...nest.cells.map((q) => [q.x, q.y, zone.R * 2]), ...along.filter(([x, y]) => Math.hypot(x - zone.cx, y - zone.cy) < zone.R * far).map(([x, y]) => [x, y, zone.R * 1.1])], 5);
  G.patch = { inj: patch(G.inj, G.nest.inj, [...c.lymph.pts, ...c.capI.pts], 9.3), dist: patch(G.dist, G.nest.dist, c.capD.pts, 7.6) };
  return G;
}

const cellPos = (zone, uv) => { const a = ((zone.rot || 0) * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [zone.cx + (uv[0] * c - uv[1] * s) * zone.R, zone.cy + (uv[0] * s + uv[1] * c) * zone.R]; };
/** the one kill where interferon works: a cancer cell no virus reached, on the nest's rim */
const workKill = (G) => [12, 'finger', G.workDir];

/** the place the lens magnifies in a step: { x, y, r } */
function sourceOf(G, step, mode) {
  const on = (zone, u, v, r) => { const [x, y] = cellPos(zone, [u, v]); return { x, y, r: r * zone.R }; };
  const own = G.src[mode === 'working' ? `${step}w` : step] || G.src[step];
  if (own) return on(G.inj, ...own);
  if (step === 0) return on(G.inj, 4.3, -3.3, 2.15);
  if (step === 1) return on(G.inj, 5.45, 0.05, 2.45);
  if (step === 2) return on(G.inj, ...(mode === 'broken' ? [3.6, 0.4] : [3.65, -1.25]), 2.4);
  if (step === 3) return { x: G.node.cx - 84 * G.k, y: G.node.cy + ROW[0] * G.k, r: G.dcn * 2.1 };
  return mode === 'broken' ? on(G.dist, -4.35, 1.2, 3.05) : on(G.inj, 1.5, 5.2, 2.15);
}

// ====================================================================== per-step emphasis
function stepMeta(step, mode) {
  const broken = mode === 'broken';
  const tbl = [
    // 0: s1-inject
    { injEmph: 'subject', nodeEmph: 'faint', distEmph: 'faint', lymphEmph: 'faint', effEmph: 'faint', bloodEmph: 'faint' },
    // 1: s2-interferon-vs-multiply
    { injEmph: 'subject', nodeEmph: 'faint', distEmph: 'faint', lymphEmph: 'faint', effEmph: 'faint', bloodEmph: 'faint' },
    // 2: s3-lysis
    { injEmph: 'subject', nodeEmph: 'faint', distEmph: 'faint', lymphEmph: broken ? 'context' : 'faint', effEmph: 'faint', bloodEmph: 'faint' },
    // 3: s4-prime-expand
    { injEmph: 'faint', nodeEmph: 'subject', distEmph: 'faint', lymphEmph: 'context', effEmph: 'faint', bloodEmph: 'faint' },
    // 4: s5-patrol-kill
    { injEmph: 'subject', nodeEmph: 'faint', distEmph: 'subject', lymphEmph: 'faint', effEmph: 'context', bloodEmph: 'context' },
  ];
  return tbl[clamp(step, 0, 4)];
}

/** the cells of step 5 that the SVG draws, each with its killer, in the canvas's place */
function focalCells(step, mode) {
  const none = new Set();
  if (step !== 4) return { inj: none, dist: none };
  if (mode === 'broken') return { inj: new Set(INJ_KILLS.map((q) => q[0])), dist: new Set(DIST_KILLS.map((q) => q[0])) };
  return { inj: new Set([12]), dist: none };
}

// ====================================================================== canvas crowd: kinds and frames
const BURSTS = [1, 5, 8, 10, 12, 14, 0];   // of the 16 lysed cells, those still seen as torn bags; the rest are scraps by then

function makeCrowdKinds(G) {
  const R = G.inj.R, small = G.name === 'compact';
  const N = G.nest, plain = (nest, i, p, emph, o = {}) => {
    const c = nest.cells[i];
    const cell = F.cancerCell(p, { x: 0, y: 0, r: c.r, seed: c.seed, flat: c.flat, nucleus: c.nucleus, emph, ...o });
    return o.nucleus ? cell : nest.nucleate({ ...c, x: 0, y: 0 }, cell, emph);
  };
  const all = N.inj.cells.map((_, i) => i), first = (n) => all.slice(0, n);
  // where virions lie in an infected cell: round the nucleus, never two level beside it
  const spots = (i) => [[0.1, -0.66], [0.62, -0.18], [0.36, 0.55], [-0.32, 0.6], [-0.66, 0.1], [-0.5, -0.48]].map(([u, v]) => { const a = i * 0.9, c = Math.cos(a), s = Math.sin(a); return [u * c - v * s, u * s + v * c]; });
  const infected = (p, { seed: i, emph }) => {
    const c = N.inj.cells[i], cell = plain(N.inj, i, p, emph, { nucleus: { k: 0.8, nucleolus: false } });
    F.virions(cell.grp, { x: 0, y: 0, r: c.r * 0.94, at: spots(i), size: Math.max(1.9, R * 0.17), emph });
    return cell;
  };
  const halt = (cell, r) => F.capsid(cell.grp, { x: -r * 0.14, y: -r * 0.36, r: Math.max(2.3, r * 0.2), ang: 12, emph: 'context' });   // (the lens shows what halts it)
  const defended = (arrested) => (p, { seed: i, emph }) => {
    const c = N.inj.cells[i], cell = plain(N.inj, i, p, emph, { nucleus: { at: arrested ? [0.22, 0.26] : [0, 0], k: 0.76, nucleolus: false } });
    antiviralCoat(cell, 'cancer', emph, G.coat);
    if (arrested) halt(cell, c.r);
    return cell;
  };
  const HK = [0.94, 1.02, 0.9, 1.05, 0.97, 0.92], HS = [6, 5, 7, 6, 5, 6];
  const healthy = (state) => (p, { seed, emph }) => {
    const i = seed - 1, r = R * HK[i], cell = F.healthyCell(p, { x: 0, y: 0, r, sides: HS[i], seed: 3 + i * 5, emph, nucleus: { at: state === 'halted' ? [0.2, 0.26] : [0.05, -0.04] } });
    if (state !== 'plain') antiviralCoat(cell, 'healthy', emph, G.coat);
    if (state === 'halted') halt(cell, r);
    return cell;
  };
  const healthyD = (p, { seed, emph }) => F.healthyCell(p, { x: 0, y: 0, r: G.dist.R * HK[seed - 1], sides: HS[seed - 1], seed: 4 + seed * 5, emph, nucleus: { at: [0.05, -0.04] } });
  const whole = (nest, zone) => (p, { emph }) => {
    const grp = g(p);
    nest.cells.forEach((c, i) => plain(nest, i, g(grp, { transform: `translate(${fx(c.x - zone.cx)} ${fx(c.y - zone.cy)})` }), emph));
    return { grp, r: zone.R * 5 };
  };
  const patch = (nest, zone, pts, seed) => (p, { emph }) => {
    const grp = g(p);
    F.tissueGround(grp, { kind: 'stroma', pts, cell: zone.R * 1.7, seed, emph });
    F.tissueGround(grp, { kind: 'tumour', pts: nest.pts, emph });
    return { grp, r: zone.R * 9 };
  };
  const at0 = (fn) => (p, o) => { const grp = fn(p, o); return { grp: grp.grp || grp, r: G.vr }; };
  const three = ['faint', 'context', 'subject'], two = ['faint', 'context'], one = ['subject'];
  const kinds = {
    patchI:  { draw: patch(N.inj, G.inj, G.patch.inj, 5), opts: {}, emph: two },
    patchD:  { draw: patch(N.dist, G.dist, G.patch.dist, 11), opts: {}, emph: two },
    nestI:   { draw: whole(N.inj, G.inj), opts: {}, emph: one },
    nestD:   { draw: whole(N.dist, G.dist), opts: {}, emph: three },
    cInj:    { draw: (p, { seed: i, emph }) => plain(N.inj, i, p, emph), opts: {}, seeds: all, emph: three },
    cInf:    { draw: infected, opts: {}, seeds: first(16), emph: one },
    cDef:    { draw: defended(true), opts: {}, seeds: first(10), emph: one },
    cCoat:   { draw: defended(false), opts: {}, seeds: first(10), emph: three },
    cBurst:  { draw: (p, { seed: k, emph }) => F.burstCell(p, { x: 0, y: 0, r: R * 0.86, entity: 'cancer', tear: [-60, 38, -110, 160, 95, -20, 18][k], width: 62, debris: 2, seed: 4 + k * 3, emph }), opts: {}, seeds: [0, 1, 2, 3, 4, 5, 6], emph: three },
    cScrap:  { draw: (p, { seed: k, emph }) => F.cellDebris(p, { x: 0, y: 0, r: R * 0.27, n: 2, spread: R * 0.7, seed: 2 + k * 7, emph }), opts: {}, seeds: [0, 1, 2, 3, 4, 5], emph: three },
    h:       { draw: healthy('plain'), opts: {}, seeds: [1, 2, 3, 4, 5, 6], emph: three },
    hD:      { draw: healthyD, opts: {}, seeds: [1, 2, 3, 4, 5, 6], emph: three },
    hHalt:   { draw: healthy('halted'), opts: {}, seeds: [1, 2, 3], emph: one },
    hWarn:   { draw: healthy('warned'), opts: {}, seeds: [1, 2, 3, 4, 5, 6], emph: ['context', 'subject'] },
    cDist:   { draw: (p, { seed: i, emph }) => plain(N.dist, i, p, emph), opts: {}, seeds: N.dist.cells.map((_, i) => i), emph: three },
    vir:     { draw: F.virus, opts: { r: G.vr, spikes: small ? 9 : 11 }, emph: one },
    keyFin:  { draw: at0((p, { seed, emph }) => tumorProtein(p, { x: 0, y: 0, r: G.key, shape: 'finger', ang: [0, -28, 74, 196][seed], key: [0, -78, -100, -62][seed], emph })), opts: {}, seeds: [1, 2, 3], emph: ['faint', 'subject'] },
    keyTwin: { draw: at0((p, { seed, emph }) => tumorProtein(p, { x: 0, y: 0, r: G.key, shape: 'twin', ang: [0, 152, 34, -64][seed], key: [0, -100, -76, -90][seed], emph })), opts: {}, seeds: [1, 2, 3], emph: ['faint', 'subject'] },
    danger:  { draw: at0((p, { seed, emph }) => F.danger(p, { x: 0, y: 0, r: G.dg, rot: (G.inj.rot || 0) + [0, -98, -48, 88, 172][seed], emph })), opts: {}, seeds: [1, 2, 3, 4], emph: ['faint', 'subject'] },
    ifnH:    { draw: at0((p, { seed }) => F.ifn1(p, { x: 0, y: 0, r: G.vr * 1.05, ang: [0, 20, -35, 60][seed], from: 'healthy' })), opts: {}, seeds: [1, 2, 3], emph: one },
    ifnC:    { draw: at0((p, { seed }) => F.ifn1(p, { x: 0, y: 0, r: G.vr * 1.05, ang: [0, -15, 40, 75][seed], from: 'cancer' })), opts: {}, seeds: [1, 2, 3], emph: one },
  };
  // The crowd draws every kind's first look while the figure mounts. An empty look stands first in each, so that the
  // mount draws none and the first frame only what it shows (computeAgents counts the variants from 1)
  G.looks = {};
  for (const [key, K] of Object.entries(kinds)) {
    const { draw, seeds = [1] } = K;
    G.looks[key] = seeds.length;
    kinds[key] = { ...K, seeds: [null, ...seeds], draw: (p, o) => (o.seed == null ? { grp: g(p), r: R } : draw(p, o)) };
  }
  return kinds;
}

// loose things of each step on the map, in cell radii: [kind, u, v] on open ground or in the crater. Few: the lens shows
// them large
const S2_VIRUS = [[4.2, -4.7], [5.0, 3.5]];
const S2_IFN_H = [[6.0, -0.35]];
const S2_IFN_C = [[5.35, 0.95]];
const S3_LOOSE = {
  broken: [['vir', 4.4, -1.0], ['vir', -0.9, -3.4], ['keyFin', 4.95, 0.9], ['keyTwin', 0.2, -2.3], ['keyFin', 0.9, 3.7], ['danger', 3.7, -3.1], ['danger', 0.3, 0.7]],
  working: [['vir', 4.8, 0.25], ['keyFin', 5.45, -0.45], ['danger', 5.0, -2.6]],
  workingBelow: [['vir', 4.69, 0.07], ['keyFin', 5.34, -0.42], ['danger', 5.29, -1.51]],
};
const S3_DCS = {
  broken: [[2.2, -2.5, 'twin', 3], [3.0, 0.55, 'finger', 7], [2.5, 3.0, 'finger', 11]],
  working: [[4.0, -1.6, 'finger', 3]],
  workingBelow: [[3.94, -1.78, 'finger', 3]],
};
/** step 3's things in a list, for a layout and mode */
const spilt = (list, G, mode) => (G.inj.rot && list[`${mode}Below`]) || list[mode];
const LEFT_OVER = [['keyFin', 4.95, -0.5], ['keyFin', 2.6, -3.3], ['keyTwin', 4.15, 2.45]];
/** the variant of a loose thing: the same for the same place, whatever the step */
const variantAt = (u, v) => Math.round(Math.abs(u * 7 + v * 3));

/** a killer of step 5 docked on a cancer cell that is dying of it: its receptor on the cell's peptide, its granules at the contact */
function dockKiller(p, { r, kp, seed = 4, ...own }, b, shape, ang) {
  const d = F.dock(p, {
    a: { draw: F.tCell, kind: 'cd8', state: 'activated', granules: true, r, seed, ...own }, b, ang,
    pairs: [{ a: { pin: 'clone', shape, r: Math.max(1.6, kp), floor: false }, b: { pin: 'key', shape, r: Math.max(1.6, kp), role: 'hot' } }],
  });
  effector(d.a);
  return d;
}
/** one kill on the map */
function killAt(p, G, zone, nest, [idx, shape, deg], cancerP = p) {
  const c = nest.cells[idx];
  const b = F.cancerCell(cancerP, { x: c.x, y: c.y, r: zone.R * 1.08, seed: idx + 4, state: 'apoptotic' });
  return dockKiller(p, { r: G.T, kp: G.kp, seed: idx + 3 }, b, shape, deg + (zone.rot || 0));
}
/** is a lost cell's place in the crater clear of the killers that work there in step 5? */
function clearOfKillers(G, x, y) {
  G.killers ??= INJ_KILLS.map((q) => { const d = killAt(g(null), G, G.inj, G.nest.inj, q); return [d.a.x, d.a.y, G.T * 1.2]; });
  const r = G.inj.R * 0.92;
  return G.killers.every(([kx, ky, kr]) => Math.hypot(x - kx, y - ky) > kr + r + 2);
}

/** The crowd's agents for (G, mode, step, p in [0,1]): deterministic. */
function computeAgents(G, mode, step, p) {
  const agents = [];
  const broken = mode === 'broken';
  const ov = focalCells(step, mode);
  const LV = { faint: 0, context: 1, subject: 2 };
  const nBurst = broken ? 16 : 2;
  const injAt = (i) => { const c = G.nest.inj.cells[i]; return [c.x, c.y]; };

  // ---- the ground each tumor stands on
  agents.push({ kind: 'patchI', x: G.inj.cx, y: G.inj.cy, e: step === 3 ? 0 : 1 });
  agents.push({ kind: 'patchD', x: G.dist.cx, y: G.dist.cy, e: step === 4 ? 1 : 0 });

  // ---- 1. injected cancer cells (25)
  if (step === 0) agents.push({ kind: 'nestI', x: G.inj.cx, y: G.inj.cy, e: 2 });
  else {
    // what is lost lies under what is left
    const lost = [], left = [];
    for (let i = 0; i < 25; i++) {
      if (ov.inj.has(i) && p > 0.55) continue;
      const [x, y] = injAt(i);
      const cell = (kind, e, o = {}) => ({ kind, x, y, v: i, e, ...o });
      const burst = BURSTS.indexOf(i);
      if (step === 1) {
        const n = broken ? 12 : 2, inf = i < n, def = !broken && i >= 2 && i < 10;
        const ready = p > (broken ? (i / 14) * 0.65 : 0.25);
        left.push(cell(ready ? (inf ? 'cInf' : def ? 'cDef' : 'cInj') : 'cInj', inf || def ? 2 : 1));
      } else if (step === 2 && i < nBurst) {
        const thr = 0.08 + (i / nBurst) * 0.62;
        if (p < thr) left.push(cell('cInf', 2));
        else {
          const k = broken ? burst : i ? 1 : 0, torn = 1 - (k >= 0 ? 0 : seg(p, thr + 0.12, thr + 0.24));
          if (torn > 0) lost.push(cell('cBurst', 2, { v: k >= 0 ? k : i % 7, alpha: torn }));
          if (torn < 1) lost.push(cell('cScrap', 1, { v: i % 6, alpha: 1 - torn }));
        }
      } else if (step > 2 && i < nBurst) {
        const gone = step === 4 && broken && !clearOfKillers(G, x, y) ? seg(p, 0.4, 0.55) : 0;
        if (gone >= 1) continue;
        lost.push(burst >= 0 || !broken ? cell('cBurst', step === 4 ? 1 : 0, { v: burst >= 0 ? burst : i, alpha: 1 - gone }) : cell('cScrap', step === 4 ? 1 : 0, { v: i % 6, alpha: 1 - gone }));
      } else {
        const coat = !broken && i >= 2 && i < 10;
        left.push(cell(coat ? 'cCoat' : 'cInj', step === 2 ? (coat ? 2 : 1) : step === 3 ? 0 : broken ? 2 : 1));
      }
    }
    agents.push(...lost, ...left);
  }

  // ---- 2. injected tumor's healthy cells (12)
  G.inj.healthy.forEach((uv, i) => {
    const [x, y] = cellPos(G.inj, uv), v = i % 6;
    if (step === 1 && p > 0.2 && H_INFECTED.has(i)) agents.push({ kind: 'hHalt', x, y, v: i % 3, e: 2 });
    else if ((step === 1 && p > 0.2 && H_WARNED.has(i)) || (step === 2 && (H_WARNED.has(i) || H_INFECTED.has(i)))) agents.push({ kind: 'hWarn', x, y, v, e: step === 1 ? 2 : 1 });
    else agents.push({ kind: 'h', x, y, v, e: step === 3 ? 0 : 1 });
  });

  // ---- 3. distant tumor: 12 cancer cells, 6 healthy. No virus ever comes here
  const eD = LV[stepMeta(step, mode).distEmph];
  if (step < 4 || !broken) agents.push({ kind: 'nestD', x: G.dist.cx, y: G.dist.cy, e: eD });
  else G.nest.dist.cells.forEach((c, i) => { if (!(ov.dist.has(i) && p > 0.55)) agents.push({ kind: 'cDist', x: c.x, y: c.y, v: i, e: eD }); });
  G.dist.healthy.forEach((uv, i) => { const [x, y] = cellPos(G.dist, uv); agents.push({ kind: 'hD', x, y, v: (i + 2) % 6, e: Math.min(1, eD) }); });

  // ---- 4. particles: virus, interferon, tumor proteins, danger signals
  const loose = (kind, u, v, e = 2, alpha = 1, variant = 0) => { const [x, y] = cellPos(G.inj, [u, v]); agents.push({ kind, x, y, v: variant, e, alpha }); };
  if (step === 0) {
    const [tx0, ty0] = cellPos(G.inj, G.syringe.at);
    S1_VIRIONS.forEach((uv, k) => {
      const tp = eo(seg(p, 0.12 + k * 0.025, 0.58 + k * 0.02));
      if (tp <= 0.01) return;
      const [x, y] = cellPos(G.inj, uv);
      agents.push({ kind: 'vir', x: lerp(tx0, x, tp), y: lerp(ty0, y, tp), v: 0, e: 2, alpha: Math.min(1, tp * 2.5) });
    });
  } else if (step === 1) {
    for (const [u, v] of S2_VIRUS) loose('vir', u, v);
    const a = sm(seg(p, 0.2, 0.65));
    if (a > 0.02) {
      S2_IFN_H.forEach(([u, v], k) => loose('ifnH', u, v, 2, a, k));
      if (!broken) S2_IFN_C.forEach(([u, v], k) => loose('ifnC', u, v, 2, a, k));
    }
  } else if (step === 2) {
    const a = sm(seg(p, 0.25, 0.78));
    const list = spilt(S3_LOOSE, G, mode);
    if (a > 0.02) list.forEach(([kind, u, v], k) => loose(kind, u, v, 2, a, kind === 'danger' ? k - list.findIndex((q) => q[0] === kind) : variantAt(u, v)));
  } else if (step === 4 && broken) {
    for (const [kind, u, v] of LEFT_OVER.slice(0, 1)) loose(kind, u, v, 0, 1, variantAt(u, v));
  }
  for (const a of agents) a.v = 1 + ((a.v || 0) % G.looks[a.kind]);   // (0 is the kind's empty look)
  return agents;
}

/** Live counters interpolated cleanly during lysis (s3) and killing (s5). */
function computeCounts(step, mode, p) {
  const broken = mode === 'broken';
  if (step <= 1) return { inj: 25, dist: 12 };
  if (step === 2) {
    const nBurst = broken ? 16 : 2;
    let gone = 0;
    for (let i = 0; i < nBurst; i++) if (p >= 0.08 + (i / nBurst) * 0.62) gone++;
    return { inj: 25 - gone, dist: 12 };
  }
  if (step === 3) return { inj: broken ? 9 : 23, dist: 12 };
  // step === 4 (s5)
  const kProg = seg(p, 0.55, 0.95);
  if (broken) {
    const injKill = Math.round(4 * kProg);
    const distKill = Math.round(3 * kProg);
    return { inj: 9 - injKill, dist: 12 - distKill };
  }
  const injKill = kProg >= 0.5 ? 1 : 0;
  return { inj: 23 - injKill, dist: 12 };
}

// ====================================================================== SVG builders (per layout + mode)
/** what a card about a thing in the lens keeps off: the middle of the lens */
const lensBox = (G) => { const { cx, cy, r } = G.lens, q = r * 0.86; return [{ x0: cx - q, y0: cy - q, x1: cx + q, y1: cy + q }]; };
const nodeBox = (G) => { const { cx, cy, rx, ry } = G.node; return [{ x0: cx - rx, y0: cy - ry, x1: cx + rx, y1: cy + ry }]; };

function drawPlacesLayer(p, G, mode, step, names) {
  const grp = g(p, { class: 'ov-places' });
  const meta = stepMeta(step, mode);
  const { lymph: lc, eff: ec, main: bm, capI, capD } = G.vessels;

  // the efferent lymph and the two capillary loops open into the bloodstream: they are drawn first, and its wall is left
  // open where they meet it
  const bloodG = g(grp, { class: 'ov-blood' }), effG = g(grp, { class: 'ov-efferent' });
  const crossing = step === 4 && mode === 'broken' ? squeezeAt(G) : null;
  for (const [c, n, seed] of [[capI, G.name === 'compact' ? 3 : 5, 3], [capD, G.name === 'compact' ? 2 : 4, 7]]) {
    const rbc = Array.from({ length: n }, (_, i) => (i + 0.75 + 0.25 * ((i * 0.618) % 1)) / (n + 0.6)).filter((t) => !(crossing && c === capI && Math.abs(t - crossing.t) < 0.1));
    F.capillary(bloodG, { c, w: G.capW, emph: meta.bloodEmph, rbc, seed, gaps: crossing && c === capI ? [{ t: crossing.t, side: crossing.side, w: crossing.gap }] : [] });
  }
  F.vesselAlong(effG, { c: ec, w: G.effW, kind: 'lymph', emph: meta.effEmph, valves: G.name === 'desktop' ? [0.4] : [] });
  const mainG = g(grp, { class: 'ov-blood-main' });
  const cells = (c, pitch, from) => { const out = []; for (let s = from; s < c.len - 10; s += pitch * (0.7 + 0.6 * ((s * 0.37) % 1))) out.push(s / c.len); return out; };
  const riding = step === 4 && mode === 'working' ? G.riders.map(([x, y]) => nearT(bm, x, y)) : [];   // (no red cell against a killer)
  const rbcMain = cells(bm, G.bloodW * 3.4, G.bloodW * 2).filter((t) => riding.every((q) => Math.abs(t - q) * bm.len > G.bloodW * 0.9));
  F.vesselAlong(mainG, { c: bm, w: G.bloodW, kind: 'blood', emph: meta.bloodEmph, rbc: rbcMain, red: G.bloodW * 0.27, flaps: G.joins, seed: 5 });   // (a door in a blood vessel's wall: its ends cut flush, without the lips of a `gap`)
  names.add(mainG, {
    kind: 'blood', keepOut: lensBox(G), at: () => [...bm.at(0.4).slice(0, 2), G.bloodW * 0.9], name: 'Blood vessel', fill: tx('rbc'),
    gloss: mode === 'working'
      ? ['Can carry killer T cells from the lymph', 'node to both tumors, but here so few are', 'made that none reaches the distant one.']
      : ['Circulates newly expanded killer T cells', 'from the lymph node’s efferent drainage', 'to both injected and distant tumors.'],
  });

  const lymphG = g(grp, { class: 'ov-lymph' });
  F.lymphCapillary(lymphG, { c: lc, w: G.lymphW, emph: meta.lymphEmph, valves: G.lymphValves, anchors: false });
  names.add(lymphG, {
    kind: 'lymph', name: 'Lymph vessel (afferent)', fill: tx('lymph'),
    gloss: ['Carries mature dendritic cells from the', 'injected tumor to the lymph node; one-way', 'valves keep lymph moving downstream.'],
  });

  const N = F.lymphNode(grp, {
    cx: G.node.cx, cy: G.node.cy, rx: G.node.rx, ry: G.node.ry, hilum: G.node.hilum, emph: meta.nodeEmph,
    lw: meta.nodeEmph === 'subject' ? 2 : 1.5, core: [0.86, 0.84],
    ports: [{ c: lc, w: G.lymphW, emph: meta.lymphEmph }, { c: ec, w: G.effW, emph: meta.effEmph }],
  });
  // the efferent vessel's card lies over the node, whose work is done by then, and leaves the two tumors, their killers and the
  // distant one's caption in sight
  const { inj, dist } = G, sight = [{ x0: dist.cx - dist.R * 8, y0: dist.cy - dist.R * 5.7, x1: dist.cx + dist.R * 7, y1: dist.cy + dist.R * 7.5 }];
  if (G.name === 'compact') sight.push({ x0: 0, y0: 0, x1: inj.cx + inj.R * 2.8, y1: inj.cy + inj.R * 8 });
  names.add(effG, {
    kind: 'efferent', keepOut: () => [...sight, ...grp.ownerSVGElement.querySelectorAll(`.ov-cap-dist-${step}`)],
    at: () => { const [x, y] = ec.at({ desktop: 0.66, tablet: 0.32, compact: 0.52 }[G.name]); return [x, y, G.effW * (G.name === 'desktop' ? 1.3 : 0.8)]; }, name: 'Efferent lymph → blood', fill: tx('lymph'),
    gloss: G.name === 'compact' ? ['T cells leave by lymph for', 'the blood, then the tumors.'] : ['Activated T cells leave the node in lymph,', 'enter the blood and circulate to tumors.'],
  });
  return { grp, lc, ec, bm, N };
}

/** where a killer leaves the blood in step 5: the place in the injected tumor's capillary, and the way out toward the tumor */
function squeezeAt(G) {
  const c = G.vessels.capI, t = nearT(c, ...G.squeeze), [x, y, deg] = c.at(t);
  const side = [1, -1].reduce((a, b) => { const d = (s) => { const [u, v] = polar(x, y, s * 10, deg - 90); return Math.hypot(u - G.inj.cx, v - G.inj.cy); }; return d(a) <= d(b) ? a : b; });
  const ang = deg - 90 * side, [wx, wy] = polar(x, y, G.capW / 2, ang);
  return { t, side, ang, x: wx, y: wy, gap: G.T * 1.0 };
}

// ---------------------------------------------------------------------- the lens: five scenes, drawn for a lens of radius 176
/** cancer cells of the scene laid out and pressed against one another: [x, y, r] → cancerCell()'s options */
const pressedCells = (k, list, seed) => F.tumourNest(g(null), { cells: list.map(([x, y, r]) => ({ x: x * k, y: y * k, r: r * k })), cx: 0, cy: 0, r: 400 * k, cell: 54 * k, grow: 1.16, gap: 2.6 * k, seed, draw: false, ground: false, dividing: 0 }).cells;
const drawPressed = (p, c, o = {}) => F.cancerCell(p, { x: c.x, y: c.y, r: c.r, seed: c.seed, flat: c.flat, nucleus: c.nucleus, ...o });
/** the ground of a scene in the tumor: connective tissue, and the tumor's own tint under its cells */
function lensGround(inn, k, cells) {
  F.tissueGround(inn, { kind: 'stroma', cx: 0, cy: 0, r: 182 * k, wobble: 0, cell: 62 * k, seed: 4, emph: 'context' });
  const zone = { cx: cells.reduce((u, c) => u + c.x, 0) / cells.length, cy: cells.reduce((u, c) => u + c.y, 0) / cells.length, R: 30 * k };
  F.tissueGround(g(inn, { transform: `translate(${fx(zone.cx)} ${fx(zone.cy)})` }), { kind: 'tumour', pts: hullOf(zone, cells.map((c) => [c.x, c.y, c.r * 1.42]), 2), emph: 'context' });
}

/** step 1: the needle's end among the first cancer cells, and the virus on its way to them */
function sceneInject(inn, k, { names, box }) {
  const cells = pressedCells(k, [[-128, -10, 54], [-46, 62, 56], [-138, 100, 54], [-50, 164, 50], [58, 138, 54], [150, 158, 48]], 5);
  lensGround(inn, k, cells);
  F.healthyCell(inn, { x: 106 * k, y: -112 * k, r: 42 * k, sides: 5, seed: 9, emph: 'context' });
  const h = F.healthyCell(inn, { x: 136 * k, y: 28 * k, r: 45 * k, sides: 6, seed: 14, emph: 'context', nucleus: { at: [0.06, -0.05] } });
  const cg = g(inn), drawn = cells.map((c) => drawPressed(cg, c));
  const vg = g(inn, { class: 'ov-lp-virus' });
  needle(vg, { x: -4 * k, y: -34 * k, ang: 52, w: 15 * k, len: 220 * k });
  const V = [[24, -16, 0], [52, -52, 20], [48, 10, 8], [82, -14, 33], [14, 22, 14], [34, 66, 27], [-24, -2, 5], [76, 58, 11], [16, -66, 40]];
  for (const [x, y, a] of V) F.virus(vg, { x: x * k, y: y * k, r: 9.6 * k, spikes: 11, ang: a });
  names.add(vg, {
    kind: 'virus-s1', keepOut: box, name: 'Oncolytic virus injection', fill: ROLE.virus.text,
    gloss: ['Engineered virus injected into one tumor', '(drawn enlarged: real viruses are ~100×', 'smaller than human cells).'],
  });
  return { virus: polar(52 * k, -52 * k, 12 * k, -130), cancer: drawn[1].edge(150, -10 * k).slice(0, 2), healthy: h.edge(56, 0).slice(0, 2) };
}

/** step 2: a cancer cell and a healthy cell the virus got into, and a second healthy cell that interferon has warned */
function sceneInterferon(inn, k, { mode, names, box }) {
  const broken = mode === 'broken', coat = 3.6 * k;
  const cells = pressedCells(k, [[-64, -12, broken ? 64 : 59], [-160, 66, 52], [-158, -84, 52], [-74, 122, 56], [36, 164, 50]], 4);
  lensGround(inn, k, cells);
  const halt = (grp, c, u, v, wall) => halted(grp, { x: c.x + u * k, y: c.y + v * k, r: 10 * k, wall: wall * k });
  cells.slice(1).forEach((c, i) => { const q = drawPressed(inn, c, { emph: 'context' }); if (!broken && i % 2 === 1) antiviralCoat(q, 'cancer', 'context', coat); });

  // the healthy cell that interferon has warned: ready, with no virus in it
  const warnG = g(inn, { class: 'ov-lp-warn' });
  const W = { x: 122 * k, y: 88 * k, r: 47 * k };
  antiviralCoat(F.healthyCell(warnG, { ...W, sides: 6, seed: 14, emph: 'subject', nucleus: { at: [0.05, 0.04] } }), 'healthy', 'subject', coat);

  // the healthy cell the virus got into: it halts there, and the cell sends interferon
  const hcG = g(inn, { class: 'ov-lp-healthy' }), H = { x: 82 * k, y: -58 * k, r: 52 * k };
  const hc = F.healthyCell(hcG, { ...H, sides: 6, seed: 8, emph: 'subject', nucleus: { at: [0.2, 0.26], k: 0.94 } });
  antiviralCoat(hc, 'healthy', 'subject', coat);
  halt(hcG, H, -6, -16, 34);

  const ifnG = g(inn, { class: 'ov-lp-ifn' }), IFN = [[54, 16, 15], [78, 24, -28], [50, 46, 60]];
  for (const [x, y, a] of IFN) F.ifn1(ifnG, { x: x * k, y: y * k, r: 9.4 * k, ang: a, from: 'healthy' });
  F.arrow(ifnG, [[102 * k, 10 * k], [109 * k, 31 * k]], { color: tone('healthy').line, w: 1.5, head: 7 * k });

  // the cancer cell: its interferon response broken (the virus multiplies), or working (it halts the virus too)
  const kcG = g(inn, { class: 'ov-lp-cancer' }), K = cells[0];
  let kc;
  if (broken) {
    kc = drawPressed(kcG, K, { nucleus: { k: 0.8 } });
    F.virions(kc.grp, { x: K.x, y: K.y, r: K.r, size: 8.6 * k, at: [[-0.2, -0.72], [0.2, -0.76], [0.55, -0.5], [0.72, -0.1], [0.66, 0.3], [0.34, 0.62], [-0.08, 0.7], [-0.46, 0.54], [-0.7, 0.16], [-0.62, -0.3]] });
  } else {
    kc = drawPressed(kcG, K, { nucleus: { at: [0.2, 0.26], k: 0.82 } });
    antiviralCoat(kc, 'cancer', 'subject', coat);
    halt(kcG, K, -6, -20, 38);
    for (const [x, y, a] of [[10, 74, -12], [32, 92, 30]]) F.ifn1(kcG, { x: x * k, y: y * k, r: 9 * k, ang: a, from: 'cancer' });
  }
  // the virus outside, on its way in
  const vg = g(inn);
  for (const [x, y, a] of [[6, -104, 10], [-34, -132, 30], [22, -146, 0]]) F.virus(vg, { x: x * k, y: y * k, r: 9.6 * k, spikes: 11, ang: a });

  names.add(hcG, {
    kind: 'healthy-loupe', keepOut: box, name: 'Healthy cell (antiviral state)', fill: tx('healthy'),
    gloss: ['Allows viral entry, detects the virus and', 'halts replication inside (⊣), then releases', 'type I interferon to warn its neighbors.'],
  });
  names.add(ifnG, {
    kind: 'ifn1', keepOut: box, name: 'Type I interferon', fill: tx('healthy'),
    gloss: ['Signaling protein released by an infected', 'cell; puts neighboring cells into an antiviral', 'state that halts replication after entry.'],
  });
  names.add(kcG, {
    kind: 'cancer-loupe', keepOut: box, name: broken ? 'Cancer cell (interferon broken)' : 'Cancer cell (interferon working)', fill: tx('cancer'),
    gloss: broken
      ? ['Defective interferon response lets the', 'engineered virus replicate inside until the', 'cell swells and lyses (bursts).']
      : ['Intact interferon response halts the', 'virus inside (⊣) and warns neighboring cells,', 'so very few cells lyse.'],
  });
  return { virus: polar(-34 * k, -132 * k, 12 * k, -170), healthy: hc.edge(-48, 0).slice(0, 2), ifn: [46 * k, 54 * k], cancer: kc.edge(142, -2 * k).slice(0, 2) };
}

/** step 3: a burst cancer cell, what it spills, and a dendritic cell that takes it up */
function sceneLysis(inn, k, { mode, names, box }) {
  const broken = mode === 'broken';
  const near = pressedCells(k, broken ? [[-164, -66, 52], [-164, 44, 54], [-116, 138, 52]] : [[-150, -74, 54], [-160, 38, 54], [-64, 110, 54], [-150, 146, 48], [-52, -140, 50], [44, 166, 48]], 6);
  lensGround(inn, k, [...near, { x: -56 * k, y: -8 * k, r: 60 * k }, ...(broken ? [{ x: -64 * k, y: -136 * k, r: 46 * k }, { x: -20 * k, y: 110 * k, r: 34 * k }] : [])]);
  near.forEach((c, i) => { const q = drawPressed(inn, c, broken ? { emph: 'context' } : {}); if (!broken && i !== 1 && i !== 3) antiviralCoat(q, 'cancer', 'subject', 3.6 * k); });
  const bg = g(inn, { class: 'ov-lp-burst' });
  if (broken) F.burstCell(bg, { x: -66 * k, y: -140 * k, r: 44 * k, tear: 24, width: 60, debris: 2, seed: 10, emph: 'context' });
  const B = { x: (broken ? -58 : -50) * k, y: -10 * k, r: (broken ? 58 : 48) * k };
  const burst = F.burstCell(bg, { ...B, tear: broken ? -6 : 0, width: 62, debris: broken ? 4 : 2, seed: 4 });
  F.virions(bg, { x: B.x, y: B.y, r: B.r, size: 7.4 * k, at: broken ? [[0.62, -0.42], [0.5, 0.42], [0.86, 0.02], [0.1, -0.7], [-0.1, 0.74]] : [[0.6, 0.3], [0.4, -0.5]] });

  const dcG = g(inn, { class: 'ov-lp-dc' }), D = { x: 96 * k, y: 34 * k, r: 49 * k };
  const dc = F.dendritic(dcG, { ...D, arms: 5, seed: 10, state: 'immature', emph: 'subject', nucleus: { at: [0.3, 0.26], k: 0.86 } });
  vacuole(dcG, { x: D.x - 15 * k, y: D.y - 13 * k, r: 20 * k, shape: 'finger', tilt: 160 });

  const loose = g(inn, { class: 'ov-lp-spill' });
  const P = broken ? [[34, -58, 'finger', 30, -80], [-2, 88, 'twin', 150, -100]] : [[26, -58, 'finger', 30, -80]];
  for (const [x, y, shape, ang, key] of P) tumorProtein(loose, { x: x * k, y: y * k, r: 8.6 * k, shape, ang, key });
  const VV = broken ? [[64, -112, 10], [16, -112, 30], [92, -80, 0]] : [[70, -84, 10]];
  for (const [x, y, a] of VV) F.virus(loose, { x: x * k, y: y * k, r: 9.6 * k, spikes: 11, ang: a });
  const DG = broken ? [[30, 6, -4], [56, 118, 70]] : [[36, 4, -4]];
  for (const [x, y, a] of DG) F.danger(loose, { x: x * k, y: y * k, r: 15 * k, rot: a });

  names.add(dcG, {
    kind: 'dc-immature', keepOut: box, name: 'Immature dendritic cell', fill: tx('dc'),
    gloss: ['Takes up spilled tumor proteins and senses', 'danger signals from lysed cells to mature.', 'Dendritic cells do not kill cancer cells.'],
  });
  names.add(bg, lysedCard(broken, box));
  return {
    dc: dc.edge(-60, 0).slice(0, 2), virus: polar((broken ? 16 : 70) * k, (broken ? -112 : -84) * k, 12 * k, -140), protein: broken ? polar(-2 * k, 88 * k, 15 * k, 120) : [26 * k, -70 * k],
    danger: broken ? [56 * k, 124 * k] : [36 * k, 14 * k], burst: burst.edge(100, 0).slice(0, 2), intact: polar(near[2].x, near[2].y, near[2].r * 0.7, 110),
  };
}
const lysedCard = (broken, keepOut) => ({
  kind: 'lysis-crater', keepOut, name: broken ? 'Lysed cancer cells (16 of 25)' : 'Few lysed cancer cells (2 of 25)', fill: tx('cancer'),
  gloss: broken
    ? ['Virus replication lyses (bursts) these', 'cells, spilling virus, tumor proteins and', 'danger signals — unlike neat apoptosis.']
    : ['With working interferon defenses, most', 'cancer cells shut the virus down before', 'it can replicate and lyse them.'],
});

/** step 4: in the lymph node a mature dendritic cell shows a tumor peptide, a T cell whose receptor fits it docks, and one that does not fit passes by */
function scenePriming(inn, k, { mode, names, box, map }) {
  const broken = mode === 'broken', kp = 8.4 * k;
  el('circle', { cx: 0, cy: 0, r: fx(178 * k), fill: F.groundAt(F.GROUND.zone, 0.5), class: 'fk-ground' }, inn);
  // the node goes on round them: more T cells at rest
  for (const [x, y, r, s] of [[-138, -108, 30, 3], [-70, -152, 31, 7], [158, -92, 31, 9], [178, 82, 32, 12], [-118, 150, 30, 15]]) F.tCell(inn, { x: x * k, y: y * k, r: r * k, kind: 'cd8', state: 'naive', emph: 'faint', seed: s, granules: false });

  const backG = g(inn), dcG = g(inn, { class: 'ov-lp-dc' }), D = { x: -76 * k, y: -2 * k, r: 58 * k };
  const dc = F.dendritic(dcG, { ...D, arms: 5, seed: 28, state: 'mature', emph: 'subject' });
  const near = (deg) => dc.at.notches.reduce((a, b) => (Math.abs(((b - deg + 540) % 360) - 180) < Math.abs(((a - deg + 540) % 360) - 180) ? b : a)), face = near(-24);
  const rowG = g(inn, { class: 'ov-lp-prime' });
  const d = F.dock(rowG, {
    a: { draw: F.tCell, kind: 'cd8', state: 'activated', granules: false, r: 48 * k, seed: 5 }, b: dc, ang: face,
    pairs: [{ a: { pin: 'clone', shape: 'finger', r: kp, floor: false }, b: { pin: 'key', shape: 'finger', r: kp, role: 'hot' } }],
  });
  const at = d.pairs[0].at;
  F.recognition(rowG, { x: at[0], y: at[1], r: kp * 2.3, line: 'cd8', lw: 1.5, chip: false });
  const b7 = secondSignal(d.a, dc, { x: at[0], y: at[1], r: kp * 2.3 }, face, 5 * k);
  freeCup(d.a, 30, { shape: 'finger', r: kp, len: 3.4 * k });
  // what else the dendritic cell shows: more of the tumor's peptides, and B7
  // (held: the rounds an open card's line goes about, besides the cell's own edge: its pins, the ringed contact and the B7 pair)
  const other = dc.at.notches.filter((q) => q !== face), held = [[at[0], at[1], kp * 2.3], ...(b7 ? [[b7.x, b7.y, 6 * k]] : [])];
  other.forEach((deg, i) => {
    const [x, y, na] = dc.edge(deg, 0);
    held.push([...polar(x, y, 6 * k + kp, na), kp]);
    if (i % 2) F.b7Pin(dcG, { x, y, ang: na, len: 9 * k, r: 4.6 * k });
    else if (broken) F.keyPin(dcG, { x, y, ang: na, len: 6 * k, r: kp, shape: i ? 'finger' : 'twin', role: 'hot' });
  });

  // a T cell of another clone: its receptor's hollow has another shape, and it stays at rest
  const uG = g(inn, { class: 'ov-lp-unmatched' }), u = F.tCell(uG, { x: 66 * k, y: 122 * k, r: 37 * k, kind: 'cd8', state: 'naive', emph: 'subject', seed: 8, granules: false });
  freeCup(u, 200, { shape: 'bulb', r: kp, len: 3.4 * k });
  freeCup(u, 8, { shape: 'bulb', r: kp, len: 3.4 * k });

  const about = () => loopRound([...dc.poly().map(([x, y]) => [x, y, 0]), ...held], D.x, D.y, 11 * k);
  names.add(dcG, {
    kind: 'dc-mature', keepOut: map(0, 0)[0] > 500 ? [...box, { x0: 0, y0: 0, x1: 1152, y1: map(0, 0)[1] - 170 * k }, { x0: 0, y0: map(0, 0)[1] + 170 * k, x1: 1152, y1: 720 }] : box, at: () => [...map(D.x, D.y), 74 * k], outline: () => about().map((q) => map(...q)), back: { host: backG, pts: about }, name: 'Mature dendritic cell', fill: tx('dc'),
    gloss: ['Displays tumor peptides on MHC class I', '(cross-presentation) alongside B7 signals', 'to activate matching killer T-cell clones.'],
  });
  names.add(rowG, {
    kind: 'matched-clone', keepOut: box, name: 'Matching killer T cell', fill: tx('cd8'),
    gloss: ['Its receptor fits the tumor peptide. Once', 'primed, the clone builds cytotoxic granules', 'and divides into effector killers.'],
  });
  names.add(uG, UNMATCHED(box));
  // over: the way to the B7 pair from the right, over the top of the T cell; under: the way to the contact from the left,
  // round the foot of the dendritic cell
  return { b7: b7 && [b7.x + 8 * k, b7.y - 4 * k], over: [28 * k, -74 * k], under: [-32 * k, 117 * k], dc: polar(D.x, D.y, D.r * 0.62, 238), contact: polar(at[0], at[1], kp * 2.3, 105), other: u.edge(60, 0).slice(0, 2) };
}
const UNMATCHED = (keepOut) => ({
  kind: 'unmatched-t', keepOut, name: 'Unmatched naive T cell', fill: INK.type2,
  gloss: ['Its receptor shape does not fit these', 'tumor peptides, so it stays at rest. Real', 'matches are ~1 in 100,000 naive T cells.'],
});
const APOPTOTIC = (keepOut) => ({
  kind: 'apop-cancer', keepOut, name: 'Apoptotic cancer cell', fill: tx('cancer'),
  gloss: ['Killed by a killer T cell via apoptosis:', 'the cell shrinks and breaks up neatly', 'inside its membrane — unlike viral lysis.'],
});
const KILLER = (distant, keepOut) => ({
  kind: distant ? 'killer-distant' : 'killer-local', keepOut, name: 'Killer T cell', fill: tx('cd8'),
  gloss: distant
    ? ['Matches tumor peptides on MHC class I at', 'the distant tumor — no virus needed here.', 'Releases granules to trigger apoptosis.']
    : ['Matches tumor peptides on MHC class I,', 'triggering apoptosis in some of the', 'surviving cancer cells the virus missed.'],
});

/** step 5: a killer on a cancer cell that dies of it. Broken: at the distant tumor, a healthy cell beside it let be. Working: the one kill, in the injected tumor */
function sceneKill(inn, k, { mode, names, box }) {
  const broken = mode === 'broken', kp = 8.4 * k, shape = 'finger';
  const cells = broken
    ? pressedCells(k, [[32, 0, 54], [126, -78, 54], [146, 32, 54], [32, -118, 52], [72, 114, 52], [164, 136, 50]], 9)
    : pressedCells(k, [[-14, -34, 52], [-122, -58, 54], [-114, 42, 54], [-98, -162, 52], [6, -148, 52], [104, -112, 54], [98, -6, 52], [184, -48, 48]], 9);   // (the first cell's label comes down between the fourth and the fifth)
  lensGround(inn, k, cells);
  const [c0, ...rest] = cells;
  const hG = g(inn, { class: 'ov-lp-spared' });
  if (broken) F.healthyCell(inn, { x: -58 * k, y: -146 * k, r: 42 * k, sides: 5, seed: 23, emph: 'context', nucleus: { at: [0.05, 0.05] } });
  else F.healthyCell(inn, { x: 146 * k, y: 106 * k, r: 42 * k, sides: 6, seed: 23, emph: 'context' });
  const drawn = rest.map((c, i) => { const q = drawPressed(inn, c); if (!broken && i > 2) antiviralCoat(q, 'cancer', 'subject', 3.6 * k); return q; });
  const cG = g(inn, { class: 'ov-lp-dying' }), kG = g(inn, { class: 'ov-lp-killer' });
  const dying = F.cancerCell(cG, { x: c0.x, y: c0.y, r: c0.r * 1.02, seed: broken ? 10 : 15, state: 'apoptotic' });
  const ang = broken ? 184 : 80, d = dockKiller(kG, { r: 46 * k, kp, seed: 14 }, dying, shape, ang), at = d.pairs[0].at;
  F.recognition(kG, { x: at[0], y: at[1], r: kp * 2.3, line: 'cd8', lw: 1.5, chip: false });
  let hc = null;
  if (broken) {
    hc = F.healthyCell(hG, { x: -62 * k, y: 124 * k, r: 47 * k, sides: 6, seed: 18, emph: 'subject', nucleus: { at: [-0.04, 0.06] }, pins: [{ deg: -100, pin: 'mhc' }, { deg: -28, pin: 'mhc' }, { deg: 205, pin: 'mhc' }], pinSize: { len: 7 * k, r: 5 * k } });
    // the killer's other receptors: one of them faces the healthy cell's own peptide and does not fit it
    freeCup(d.a, 96, { shape, r: kp, len: 3.4 * k });
    freeCup(d.a, 247, { shape, r: kp, len: 3.4 * k });
  } else freeCup(d.a, 152, { shape, r: kp, len: 3.4 * k });   // into open tissue, away from the healthy cell
  names.add(cG, APOPTOTIC(box));
  names.add(kG, KILLER(broken, box));
  if (broken) names.add(hG, {
    kind: 'healthy-spared', keepOut: box, name: 'Healthy cell (spared)', fill: tx('healthy'),
    gloss: ['Displays normal self peptides (pale) on', 'MHC class I that do not fit the killer T', 'cells’ receptors, so it is left untouched.'],
  });
  return { contact: polar(at[0], at[1], kp * 2.3, broken ? -70 : 120), killer: d.a.edge(150, 0).slice(0, 2), dying: dying.edge(-120, 0).slice(0, 2), spared: hc?.edge(28, 0).slice(0, 2), // (one with the thick edge of a cell on guard; its label's leader comes up between the killer and the healthy cell, or from the right)
    guard: drawn[5]?.edge(102, -2 * k).slice(0, 2), guardR: drawn[5]?.edge(36, -2 * k).slice(0, 2) };
}

const SCENES = [sceneInject, sceneInterferon, sceneLysis, scenePriming, sceneKill];
/** a step's lens on its place in the map → { lp, at: each named point of the scene, on the stage } */
function drawLens(p, G, mode, step, names) {
  const { cx, cy, r } = G.lens, k = r / 176, src = sourceOf(G, step, mode);
  // the two lines run to the lens's flanks, or, where cells or words would lie under them, to the two places on its rim given
  const cone = ((mode === 'working' && G.cone[`${step}w`]) || G.cone[step])?.map((deg) => polar(cx, cy, r + 1, deg));
  if (cone) F.sourceRing(p, { ...src, to: cone });
  const lp = F.loupe(p, { cx, cy, r, from: cone ? null : src, k: 1, layout: G.name });
  const pts = SCENES[step](lp.inner, k, { mode, names, box: lensBox(G), map: lp.map }), at = {};
  for (const [key, q] of Object.entries(pts)) if (Array.isArray(q)) at[key] = lp.map(q[0], q[1]);
  return { lp, at };
}

// ---------------------------------------------------------------------- the lymph node's cells on the map, in the desktop's px from its middle (times G.k)
const ROW = [15, -32];                             // the two matching clones' rows
const REST = { finger: [-66, 8, 200], twin: [-52, -36, 300], hook: [-36, 55, 300], slab: [4, 58, 120], bell: [43, 54, 222], bulb: [80, 44, 200] };
const DC5 = [[-98, -8], [-40, -34], [18, -8]];
const RESTING = {
  kind: 'resting-t', name: 'Resting naive T cell', fill: tx('cd8'),
  gloss: ['Each carries one receptor shape made at', 'random; roughly 1 in 100,000 naive T cells', 'matches a given tumor peptide.'],
};

function drawNodeActorsLayer(p, G, mode, step, lc, names) {
  const nodeG = g(p, { class: 'ov-node-actors' });
  const { cx, cy } = G.node, broken = mode === 'broken', pts = {}, k = G.k, card = nodeBox(G);
  const shapes = Object.keys(REST), at = (dx, dy) => ({ x: cx + dx * k, y: cy + dy * k });
  const rest = (shape, emph) => { const [dx, dy, ang] = REST[shape]; return cloneT(nodeG, { ...at(dx, dy), ang, shape, seed: shapes.indexOf(shape) + 2, r: G.Tn * [1, 0.95, 1.03, 0.97, 1.05, 1][shapes.indexOf(shape)], kp: G.kn, emph }); };

  // Steps 1 to 3: the six naive clones at rest, waiting where they will stay
  if (step <= 2) {
    for (const shape of shapes) { const t = rest(shape, 'faint'); names.add(t.grp, { ...RESTING, keepOut: card }); }
    return { grp: nodeG, pts };
  }
  const primed = broken ? ['finger', 'twin'] : ['finger'];

  // Step 4: dendritic cells prime the clones that fit. Broken: 3 dendritic cells (2 priming, 1 still in the lymph) and 2
  // clones, each divided into 4 killers. Working: 1 dendritic cell, 1 clone, 3 killers. A pair still joined counts as two
  if (step === 3) {
    if (broken) {
      const [vx, vy, va] = lc.at(G.transit), tG = g(nodeG, { class: 'ov-transit-dc' });
      const dc = veiledDC(tG, { x: vx, y: vy, ang: va, len: G.lymphW * 0.72, w: G.lymphW * 0.29, seed: 2 });
      if (G.kp) { const [ex, ey] = dc.edge(va, 0); F.keyPin(tG, { x: ex, y: ey, ang: va, len: 1.6, r: G.kn * 0.95, shape: 'finger', role: 'hot' }); }
      names.add(tG, {
        kind: 'dc-transit', name: 'Mature dendritic cell', fill: tx('dc'),
        gloss: ['Carries tumor peptides on MHC class I', '(cross-presentation) and B7 costimulatory', 'signals through lymph to prime T cells.'],
      });
      pts.transitDC = [vx, vy];
    }
    primed.forEach((shape, idx) => {
      const rowG = g(nodeG), dcG = g(rowG), r = Math.max(1.5, G.kn), y = ROW[idx];
      const dc = F.dendritic(dcG, { ...at(-102, y), r: G.dcn, arms: 5, seed: [7, 12][idx], state: 'mature', emph: 'subject' });
      const d = F.dock(rowG, {
        a: { draw: F.tCell, kind: 'cd8', state: 'naive', granules: false, r: G.Tn, seed: idx + 2 }, b: dc, ang: 0,
        pairs: [{ a: { pin: 'clone', shape, r, floor: false }, b: { pin: 'key', shape, r, role: 'hot' } }],
      });
      names.add(dcG, {
        kind: 'dc-mature-map', keepOut: card, name: 'Mature dendritic cell', fill: tx('dc'),
        gloss: ['Displays tumor peptides on MHC class I', '(cross-presentation) alongside B7 signals', 'to activate matching killer T-cell clones.'],
      });
      // the clone it starts: a pair still dividing, and finished killers
      const cG = g(rowG), q = at(broken ? -4 : 2, y + (idx ? -2 : 1)), rd = G.Tn * 1.02;
      const div = F.dividingCell(cG, { x: q.x, y: q.y, r: rd, entity: 'cd8', progress: 0.9, ang: idx ? -10 : 12, seed: 3 + idx, granules: G.Tn >= 9 ? 2 : false });
      (broken ? [[[42, y - 6], [71, y + 1]], [[43, y + 1], [70, y - 8]]][idx] : [[44, y + 2]]).forEach(([dx, dy], i) => {
        const t = cloneT(cG, { ...at(dx, dy), r: G.Tn, state: 'resting', shape, ang: broken ? [[-128, -14], [-70, -24]][idx][i] : -32, kp: G.kn, granules: G.Tn >= 7, seed: 5 + idx * 3 + i });
        effector(t.cell);
      });
      if (G.kn) for (const turn of [218, -40]) freeCup(div, div.ang + turn, { shape, r: G.kn, len: 2, p: cG });
      names.add(cG, {
        kind: 'matched-clone-map', keepOut: card, name: broken ? 'Dividing clone: 4 killers' : 'Dividing clone: 3 killers', fill: tx('cd8'),
        gloss: ['Effector daughters carrying cytotoxic', 'granules and the matching receptor, ready', 'to exit via lymph to blood.'],
      });
      // primed → divides
      const x0 = d.a.x + G.Tn + 4 * k, x1 = q.x - rd * 1.5 - 4 * k;
      if (k > 0.5 && x1 - x0 > 4) F.arrow(rowG, [[x0, d.a.y], [x1, d.a.y]], { w: 1.1, head: 5 * Math.max(0.7, k) });
    });
    for (const shape of shapes.filter((q) => !primed.includes(q))) { const u = rest(shape, 'context'); names.add(u.grp, { ...UNMATCHED(card), kind: 'unmatched-t-map' }); }
    return { grp: nodeG, pts };
  }

  // Step 5: the dendritic cells that came, and the clones that found no match, still at rest
  (broken ? DC5 : DC5.slice(0, 1)).forEach(([dx, dy], i) => {
    const shape = ['finger', 'twin', 'finger'][i], dcG = g(nodeG);
    const dc = F.dendritic(dcG, { ...at(dx, dy), r: G.dcn, arms: 5, seed: [7, 12, 28][i], state: 'mature', emph: 'context' });
    if (G.kn) { const [ex, ey, na] = dc.edge([0, 20, -20][i], 0); F.keyPin(dcG, { x: ex, y: ey, ang: na, len: 2, r: G.kn, shape, role: 'hot', emph: 'context' }); }
    names.add(dcG, {
      kind: 'dc-mature', keepOut: card, name: 'Mature dendritic cell', fill: tx('dc'),
      gloss: [broken ? 'Three dendritic cells reached the node' : 'Only one dendritic cell reached the node', 'after uptake in the injected tumor, priming', broken ? 'two matching killer T-cell clones.' : 'one clone into three killers.'],
    });
  });
  for (const shape of shapes.filter((q) => !primed.includes(q))) {
    const u = rest(shape, 'context');
    names.add(u.grp, {
      kind: 'unmatched-t', keepOut: card, name: 'Unmatched naive T cell', fill: INK.type2,
      gloss: ['Its receptor shape did not fit the tumor’s', 'peptides, so it stayed resting in the node.'],
    });
  }
  return { grp: nodeG, pts };
}

/** step 3 on the map: immature dendritic cells in the crater, each with a tumor protein it has swallowed */
function drawS3DCsLayer(p, G, mode) {
  const grp = g(p, { class: 'ov-s3-dcs' });
  for (const [u, v, shape, seed] of spilt(S3_DCS, G, mode)) {
    const [x, y] = cellPos(G.inj, [u, v]), r = G.dc * 1.05, dcG = g(grp);
    F.dendritic(dcG, { x, y, r, arms: 5, seed, state: 'immature', emph: 'subject', nucleus: { at: [-0.26, 0.12], k: 0.86 } });
    if (r > 12) vacuole(dcG, { x: x + r * 0.36, y: y - r * 0.2, r: r * 0.45, shape, tilt: seed * 23 });
  }
}

/** step 5 on the map: every killer at its work */
function drawS5AttackLayer(p, G, mode, names) {
  const grp = g(p, { class: 'ov-s5-attack' }), broken = mode === 'broken', pts = {};
  const kill = (zone, q, distant = false) => {
    const cG = g(grp, { class: 'ov-apop-cancer' }), d = killAt(grp, G, zone, distant ? G.nest.dist : G.nest.inj, q, cG);
    names.add(cG, { ...APOPTOTIC(), kind: 'apop-cancer-map' });
    names.add(d.lifted, { ...KILLER(distant), kind: `${KILLER(distant).kind}-map` });
  };
  if (broken) {
    // the injected tumor: 4 of its 9 survivors killed, 5 left. The distant tumor: 3 of 12
    for (const q of INJ_KILLS) kill(G.inj, q);
    for (const q of DIST_KILLS) kill(G.dist, q, true);
    // the fifth killer of the injected tumor's group, on its way out of the blood: 5 to the injected tumor, 3 to the distant one
    const s = squeezeAt(G), bk = F.squeezingCell(grp, { x: s.x, y: s.y, ang: s.ang, r: G.T * 0.95, gap: s.gap * 0.7, wall: 4, k: 0.7, entity: 'cd8', granules: G.T > 8, seed: 3 });
    names.add(bk.grp, {
      kind: 'blood-killer', name: 'Patrolling killer T cell', fill: tx('cd8'),
      gloss: ['Expanded in the lymph node, circulating', 'in the bloodstream toward both tumors', '(5 to injected, 3 to distant).'],
    });
    pts.bloodKiller = bk.at.front;
  } else {
    // working interferon: one local kill on the outer rim, two weak killers in the blood, none for the distant tumor
    kill(G.inj, workKill(G));
    for (const [rx, ry, sd] of G.riders) {
      const [x, y, deg] = G.vessels.main.at(nearT(G.vessels.main, rx, ry)), t1 = cloneT(grp, { x, y, r: Math.min(G.T, G.bloodW * 0.33), state: 'resting', shape: 'finger', ang: deg, kp: 0, granules: true, seed: sd });
      effector(t1.cell);
      names.add(t1.grp, { kind: 'blood-killer', name: 'Patrolling killer T cell', fill: tx('cd8'), gloss: ['One of only three killers from the node:', 'one attacks the injected tumor, two are', 'still in the blood.'] });
    }
  }
  return pts;
}

// ====================================================================== captions and labels
/** a place's caption: its name, a tumor's count (drawn once for all steps), and what happened there in this step, as one label. → draws its leader */
function placeCaption(labs, G, key, step, { title, tail = null, emph, entity, event = null, gloss = [], fill = null }) {
  const [x, y, anchor] = G.cap[key], [s0, s1, s2] = G.cap.step, name = y + (key === 'node' ? 0 : s0) + s1;
  const words = title.split('\n'), id = `ov-cap-${key}-${step}`, p = g(labs, { class: `fk-label ${id}`, 'data-fk-label': id });
  if (words.length > 1) F.text(p, x, y - 14, words.shift(), 'fk-caps', { anchor, fill: placeInk(emph, entity) });
  const t = F.text(p, x, y, [[words[0], null, placeInk(emph, entity)], ...(tail ? [[`  ${tail}`, 'fk-gloss', emph === 'faint' ? INK.type3 : INK.type2]] : [])], 'fk-caps', { anchor });
  if (tail) Object.assign(t.lastElementChild.style, { textTransform: 'none', letterSpacing: '0' });
  if (event) F.text(p, x, name, event, 'fk-name', { anchor, fill: fill || tx(entity) });
  if (gloss.length) F.lines(p, x, event ? name + s2 : name, gloss, 'fk-gloss', { anchor, fill: INK.type2 });
  return (pts) => F.leader(p, pts, { owner: id });
}

function drawStepLabels(p, G, mode, step, info) {
  const labs = g(p, { class: 'ov-step-labels' });
  const broken = mode === 'broken', meta = stepMeta(step, mode);
  const C = G.name === 'compact', D = G.name === 'desktop';
  const at = info.lens.at, node = info.node;
  const put = (where, o) => { const [x, y, anchor] = G.lab[where]; return F.label(labs, { x, y, anchor, ...o }); };
  const V = ROLE.virus.text, HOT = ROLE.hot.text;

  // ---- the three places, inked by the step's emphasis
  const injE = [{}, {}, broken ? { event: '16 of 25 cancer cells lyse', gloss: C ? ['9 unreached'] : ['9 unreached: spread stalls', 'healthy cells survive'] } : { event: C ? 'Only 2 of 25 lyse' : 'Only 2 of 25 cancer cells lyse' }, {}, broken ? { event: '4 more killed here' } : { event: 'Virus shut down', gloss: ['only 2 of 25 lyse'] }][step];
  const nodeE = C ? { gloss: [step < 3 ? 'resting T cells' : !broken ? '1 clone → 3 killers' : step === 3 ? '2 clones → 8 killers' : '8 killers have left'] }
    : step < 3 ? { gloss: ['resting T cells,', 'distinct receptors'] }
      : step === 3 ? { fill: tx('cd8'), ...(broken ? { event: 'Matching clones', gloss: ['divide into 8 killers'] } : { event: '1 clone primed', gloss: ['divides into 3 killers'] }) }
        : broken ? { gloss: ['8 killers have left', 'by the lymph'] } : { event: '1 dendritic cell', gloss: ['1 clone primed → 3 killers'], fill: tx('dc') };
  const distE = step < 4 ? {} : broken ? { event: '3 killed · modest effect', gloss: [D ? 'no virus here' : 'not injected, no virus here'] } : { event: 'No killers arrive', gloss: ['12 of 12 untouched'], fill: INK.type2 };
  const injLead = placeCaption(labs, G, 'inj', step, { title: 'INJECTED TUMOR', emph: meta.injEmph, entity: 'cancer', ...injE });
  placeCaption(labs, G, 'node', step, { title: 'LYMPH NODE', emph: meta.nodeEmph, entity: 'lymph', ...nodeE });
  const distLead = placeCaption(labs, G, 'dist', step, { title: C ? 'DISTANT\nTUMOR' : 'DISTANT TUMOR', tail: D ? 'not injected' : null, emph: meta.distEmph, entity: 'cancer', ...(C ? { gloss: ['not injected'] } : D || distE.event ? distE : { gloss: ['not injected'] }) });
  F.caps(labs, G.cap.lymph[0], G.cap.lymph[1], 'Lymph', { anchor: G.cap.lymph[2], fill: placeInk(meta.lymphEmph, 'lymph') });
  F.caps(labs, G.cap.blood[0], G.cap.blood[1], 'Blood', { anchor: G.cap.blood[2], fill: placeInk(meta.bloodEmph, 'rbc') });

  // ---- the lens's labels, at its four corners
  if (step === 0) {
    put('tl', { name: 'Virus (enlarged)', gloss: ['injected into one tumor'].slice(0, C ? 0 : 1), fill: V, to: at.virus });
    put('bl', { name: 'Cancer cells', gloss: ['25 in injected tumor'], fill: tx('cancer'), to: at.cancer });
    put('br', { name: 'Healthy cells', gloss: ['surround the tumor'], fill: tx('healthy'), to: at.healthy });
  } else if (step === 1) {
    put('tl', { name: 'Virus (enlarged)', gloss: ['enters both cells'].slice(0, C ? 0 : 1), fill: V, to: at.virus });
    put('tr', { name: 'Healthy cell', gloss: ['halts virus inside'].slice(0, C ? 0 : 1), fill: tx('healthy'), to: at.healthy });
    put('bl', { name: 'Cancer cell', gloss: broken ? ['interferon broken', 'virus multiplies'] : ['interferon working', 'halts virus too'], fill: tx('cancer'), to: at.cancer });
    put('br', { name: 'Interferon', gloss: ['warns neighbors', 'thick edge = on guard'], fill: tx('healthy'), to: at.ifn });
  } else if (step === 2) {
    put('tr', { name: broken ? 'Dendritic cells' : '1 dendritic cell', gloss: C ? [] : !broken ? ['scant proteins & danger'] : D ? ['take up proteins, sense danger'] : ['take up proteins,', 'sense danger'], fill: tx('dc'), to: at.dc });
    put('tl', { name: 'New virus', gloss: ['enlarged'].slice(0, C ? 0 : 1), fill: V, to: at.virus });
    if (broken) {
      put('bl', { name: 'Tumor proteins', gloss: ['released on lysis'], fill: HOT, to: at.protein });
      put('br', { name: 'Danger signals', fill: ROLE.alarm.text, to: at.danger });
    } else put('bl', { name: 'Antiviral state holds', gloss: ['23 of 25 stay intact'], fill: tx('cancer'), to: at.intact });
  } else if (step === 3) {
    if (broken && D) put('dc', { name: 'Mature dendritic cells', gloss: ['carry tumor peptides in lymph'], fill: tx('dc'), to: [node.transitDC[0], node.transitDC[1] + 5] });
    else put('dc', { name: broken ? 'Dendritic cells' : '1 dendritic cell', gloss: (broken ? ['mature, from the tumor'] : ['few peptides carried']).slice(0, C ? 0 : 1), fill: tx('dc'), to: at.dc });
    // its leader and Cross-presentation's keep apart: this one comes from above, that one from below
    put('b7', { name: 'B7 signal', gloss: [C ? 'to CD28' : 'second signal, to CD28'], fill: tx('dc'), to: at.b7, ...(D ? { from: [G.lab.b7[0] + 8, G.lab.b7[1] + 24] } : C ? { from: [G.lab.b7[0] - 52, G.lab.b7[1] + 23] } : { via: [at.over] }) });
    put('bl', { name: 'Cross-presentation', gloss: ['peptide on MHC class I', 'fits matching receptor'], fill: HOT, to: at.contact, ...(D ? { from: [G.lab.bl[0] + 112, G.lab.bl[1] - 17] } : C ? {} : { via: [at.under] }) });
    put('br', { name: broken ? 'No fit' : '5 clones: no fit', gloss: ['other clones stay resting'].map((s) => (C ? 'they stay resting' : s)), fill: INK.type2, to: at.other });
  } else if (broken) {
    put('tl', { name: 'Match tumor peptides', gloss: C ? ['no virus needed'] : D ? ['on class I · no virus needed'] : ['on class I,', 'no virus needed'], fill: HOT, to: at.contact, ...(C ? { from: [at.contact[0], G.lab.tl[1] + 10] } : {}) });
    if (C) put('tr', { name: '3 killed', gloss: ['modest effect'], fill: tx('cancer') });
    put('br', { name: 'Healthy cell spared', gloss: ['self peptide', 'does not fit'], fill: tx('healthy'), to: at.spared });
    if (D) F.label(labs, { x: 380, y: 592, name: 'Killer T cells', gloss: ['patrol via blood to both tumors'], fill: tx('cd8'), from: [374, 587], via: [[322, 520]], to: [info.s5.bloodKiller[0] + 9, info.s5.bloodKiller[1] + 5] });
    else put('bl', { name: 'Killer T cells', gloss: C ? ['came by blood'] : ['patrol via blood', 'to both tumors'], fill: tx('cd8'), to: at.killer });
  } else {
    put(G.lab.high ? 'high' : 'tl', { name: 'Weak local attack', gloss: ['1 killed · 22 of 25 left'].slice(0, C ? 0 : 1), fill: tx('cd8'), to: at.dying });
    put('br', { name: 'Cancer cells halt virus', gloss: ['only 2 of 25 lyse'], fill: tx('cancer'), ...(C || D ? { to: at.guard } : { to: at.guardR, from: [G.lab.br[0] - 133, G.lab.br[1] - 16] }) });
    if (C) put('tr', { name: distE.event, gloss: distE.gloss, fill: INK.type2 });
  }

  // ---- each tumor's count of killed cells is tied to one of them (on the phone the vessel lies between, at the distant one)
  if (step === 4 && broken) {
    const topOf = (zone, nest, idx, deg) => { const c = nest.cells[idx]; return polar(c.x, c.y, zone.R * 0.95, deg); };
    injLead([G.cap.killed[0], topOf(G.inj, G.nest.inj, 18, -78)]);
    if (!C) distLead([G.cap.killed[1], topOf(G.dist, G.nest.dist, 1, -112)]);
  }

  // ---- the honesty notes
  const noteAt = { desktop: [24, 700, 'start'], tablet: [14, 630, 'start'], compact: [12, 707, 'start'] }[G.name];
  F.note(labs, noteAt[0], noteAt[1], `${step === 3 && G.name === 'tablet' ? '' : 'Illustrative. '}${step === 3 ? 'Real matches: ~1 in 100,000 naive T cells.' : 'Real events take days to weeks.'}`, { anchor: noteAt[2] });
  return { grp: labs };
}

// ====================================================================== mount
export default async function mount(fig, ctx) {
  if (!document.getElementById(`${ID}-style`)) {
    document.head.append(ctx.h('style', { id: `${ID}-style`, html: CSS }));
  }

  // Stage tags (top right, Focus style via figures.css)
  ctx.tag('Not to scale', 'top-right');
  const timeTag = ctx.tag('Time compressed', 'top-right');   // (on the phone the note at the foot says it)

  // Module state
  let mode = 'broken';
  let stepper = null;
  let capStepEls = [];    // the captions' own words and those for a working response (syncCaptions)
  let everEnded = false;
  let cr = null;
  let crLayout = '';
  let looks = null;       // how many looks each of the crowd's kinds has (makeCrowdKinds)
  let E = null;           // current layout's drawn SVG references
  let G = null;           // current layout's geometry
  let agents = [];        // live crowd agents array
  let priming = false;    // suppress redundant canvas draws during GSAP timeline prime
  let idle = null;        // the idle-time drawing of the step layers not drawn yet (F.later)
  const S = { step: 0, p: 1 };

  const names = F.namer(ctx, {
    minHit: 40,
    // a card keeps off the lens, and on the phone off the words over the map
    keepOut: () => (G ? [...lensBox(G), ...(G.name === 'compact' ? [{ x0: 0, y0: 0, x1: 328, y1: 70 }] : [])] : []),
    order: () => {
      const i = stepper ? stepper.index : 0;
      if (i === 0) return ['virus-s1', 'inj-tumor', 'resting-t', 'dist-tumor'];
      if (i === 1) return ['healthy-loupe', 'ifn1', 'cancer-loupe', 'inj-tumor'];
      if (i === 2) return ['lysis-crater', 'dc-immature', 'surviving-rim', 'dist-tumor'];
      if (i === 3) return ['dc-mature', 'matched-clone', 'unmatched-t', 'lymph'];
      return ['killer-distant', 'apop-cancer', 'healthy-spared', 'killer-local', 'blood-killer', 'efferent', 'blood', 'dc-mature'];
    },
    onChange: (rec) => ringBehind(rec),
  });
  /**
   * Two cards have a ring of their own in place of the kit's (rec.outline): a line about the edge of what they name, on which
   * the card's leader ends. The one about the cancer cells that are left holds all of them and nothing else. The one about the
   * lens's dendritic cell is a loop that holds its arms, its pins and the contact, and passes behind the T cell pressed on it (rec.back).
   */
  let ownRing = null;
  function ringBehind(rec) {
    ownRing?.remove(); ownRing = null;
    const card = rec?.outline ? E?.root.querySelector('.fk-card') : null, ring = card?.querySelector('circle:first-child');
    if (!ring) return;
    const line = { fill: 'none', stroke: ring.getAttribute('stroke'), 'stroke-width': ring.getAttribute('stroke-width') };
    ring.setAttribute('visibility', 'hidden');
    const pts = rec.outline(), plate = card.querySelector('.fk-card-plate'), [x, y, w, h] = ['x', 'y', 'width', 'height'].map((k) => Number(plate.getAttribute(k)));
    ownRing = el('path', { d: F.I.toD(F.I.spline(rec.back ? rec.back.pts() : pts, true, 0.5), 2), ...line });
    if (rec.back) rec.back.host.append(ownRing); else card.insertBefore(ownRing, card.firstChild);
    const ways = pts.map((q) => { const from = [clamp(q[0], x, x + w), clamp(q[1], y, y + h)]; return { q, from, d: Math.hypot(q[0] - from[0], q[1] - from[1]) }; });
    const way = ways.reduce((m, k) => (k.d < m.d ? k : m));
    card.querySelector('.fk-lead')?.remove();
    if (way.d > 4) el('path', { d: polyD([way.from, way.q]), class: 'fk-lead' }, card);
  }
  const namesProxy = {
    add(node, spec) {
      if (node && spec?.kind) node.setAttribute('data-hit', spec.kind);
      return names.add(node, spec);
    },
  };

  // ---- Pure render function driven by (mode, S.step, S.p)
  function render() {
    if (!E || !G || priming) return;
    const step = clamp(Math.round(S.step), 0, 4);
    const p = clamp(S.p, 0, 1);
    const counts = computeCounts(step, mode, p);
    const injStr = `${counts.inj} / 25`;
    const distStr = `${counts.dist} / 12`;
    if (E.cntInj.textContent !== injStr) E.cntInj.textContent = injStr;
    if (E.cntDist.textContent !== distStr) E.cntDist.textContent = distStr;
    // a count is inked with its place
    const meta = stepMeta(step, mode);
    E.cntInj.style.fill = placeInk(meta.injEmph, 'cancer');
    E.cntDist.style.fill = placeInk(meta.distEmph, 'cancer');

    agents.length = 0;
    for (const a of computeAgents(G, mode, step, p)) agents.push(a);
    cr?.draw();
  }

  function prime(fn) {
    priming = true;
    try { fn(); } finally { priming = false; }
  }

  // ---- Draw entire SVG scene for (root, L, mode); 5 step layers toggled cleanly by stepper timeline
  function draw(root, L) {
    G = makeGeo(L);
    timeTag.el.hidden = L.name === 'compact';

    // 1. Canvas crowd under the SVG (reuse bitmaps across mode switches on the same layout)
    if (!cr || crLayout !== L.name) {
      cr?.destroy();
      cr = F.crowd(ctx, { kinds: makeCrowdKinds(G) });
      crLayout = L.name;
      looks = G.looks;
    }
    G.looks = looks;
    cr.layout(root, L, agents);

    // 2. the two live counts, each on the second line of its tumor's caption
    const hud = g(root, { class: 'ov-hud' });
    const count = (key, total, tail) => {
      const [x, y, anchor] = G.cap[key], t = F.text(hud, x, y + G.cap.step[0], [[`${total} / ${total}`, 'fk-name fk-num', tx('cancer')], [`  ${tail}`, 'fk-gloss', INK.type2]], 'fk-gloss', { anchor, fill: INK.type2 });
      return t.querySelector('tspan');
    };
    const cntInj = count('inj', 25, 'cancer cells left'), cntDist = count('dist', 12, G.name === 'compact' ? 'left' : 'cancer cells left');

    // 3. Five step layers, toggled by the stepper's timeline. Their groups are made here, in drawing
    // order, so the timeline can address every one. Their content is drawn in small pieces, in the same
    // order as a whole draw, in idle time after the mount (layerPieces); a step that is shown before
    // then has its layer and every earlier one drawn first (ensureLayer). So a mount draws only the
    // step on screen, and the finished scene is the same whatever the reader did meanwhile.
    const stepLayers = [];
    for (let s = 0; s < 5; s++) {
      const layer = g(root, { class: `ov-step ov-step-${s}` });
      const placesW = g(layer), hitsW = g(layer);
      const syr = s === 0 ? g(layer) : null;
      const nodeW = g(layer);
      const focalW = s === 2 || s === 4 ? g(layer) : null;
      const lensW = g(layer), labs = g(layer);
      stepLayers.push({ layer, syr, focal: [s === 3 ? nodeW : focalW, lensW].filter(Boolean), labs, parts: { placesW, hitsW, nodeW, focalW, lensW } });
    }

    idle?.cancel();
    const queue = [0, 1, 2, 3, 4].flatMap((s) => layerPieces(stepLayers[s], s));
    E = { root, L, hud, cntInj, cntDist, stepLayers, queue };
    ensureLayer(stepper ? stepper.index : 0);
    // once all are drawn, the entities of the layers not on screen are read as hidden
    idle = queue.length ? F.later(() => { queue.shift()?.run(); if (queue.length) return false; if (stepper) names.syncAfter(stepper); return true; }) : null;
  }

  /** Draw every piece of step layers 0..s that is not drawn yet, in drawing order. */
  function ensureLayer(s) {
    const q = E?.queue;
    while (q?.length && q[0].s <= s) q.shift().run();
  }

  // ---- Step s's places, focal SVG art and labels, as pieces drawn into the groups draw() made for it
  function layerPieces(sl, s) {
    const { placesW, hitsW, nodeW, focalW, lensW } = sl.parts;
    const info = {};
    let vessels = null;
    const piece = (run) => ({ s, run });
    return [
      piece(() => {
        vessels = drawPlacesLayer(placesW, G, mode, s, namesProxy);

        // Invisible hit targets over canvas tissue regions for namer() (ruling 5: 16/25 halt, lysis vs apoptosis, distant tumor)
        const hits = g(hitsW, { class: 'ov-tissue-hits' });
        // a card about the nest stands clear of it: beside it, or on the phone, where the words lie above, under it
        const k = G.inj.R * 5.5, keepOut = [G.name === 'compact' ? { x0: 0, y0: 0, x1: 328, y1: G.inj.cy + k } : { x0: G.inj.cx - k, y0: G.inj.cy - k, x1: G.inj.cx + k, y1: G.inj.cy + k }];
        const injHit = el('circle', { cx: fx(G.inj.cx), cy: fx(G.inj.cy), r: fx(G.inj.R * 5.2), fill: 'transparent' }, hits);
        if (s === 0) {
          namesProxy.add(injHit, {
            kind: 'inj-tumor', keepOut, name: 'Injected tumor', fill: tx('cancer'),
            gloss: ['25 cancer cells surrounded by 12 healthy', 'cells; receives the engineered virus', 'injection directly.'],
          });
        } else if (s === 2) {
          const broken = mode === 'broken';
          const [rimX, rimY] = cellPos(G.inj, [-3.1, 0.6]);
          const rimHit = el('circle', { cx: fx(rimX), cy: fx(rimY), r: fx(G.inj.R * 3.1), fill: 'transparent' }, hits);
          namesProxy.add(injHit, lysedCard(broken, keepOut));
          namesProxy.add(rimHit, {
            kind: 'surviving-rim', keepOut, outline: () => roundCells(G.nest.inj, broken ? 16 : 2, Math.max(2, G.inj.R * 0.13)), name: broken ? 'Surviving cancer cells (9 of 25)' : 'Intact cancer cells (23 of 25)', fill: tx('cancer'),
            gloss: broken
              ? ['Viral spread stalls before clearing the mass:', 'antiviral immunity, neutralizing antibodies', 'and dense stroma stop the wave partway.']
              : ['Protected by their working interferon', 'response and antiviral state; left intact', 'for the weak T-cell response that follows.'],
          });
        }

        const distHit = el('circle', { cx: fx(G.dist.cx), cy: fx(G.dist.cy), r: fx(G.dist.R * 4.4), fill: 'transparent' }, hits);
        namesProxy.add(distHit, {
          kind: 'dist-tumor', name: 'Distant tumor (not injected)', fill: tx('cancer'),
          gloss: ['No virus ever reaches this tumor. Any', 'shrinkage comes solely from circulating', 'killer T cells — a real but modest effect.'],
        });

        // Per-step focal SVG actors
        if (s === 0) {
          const [nx, ny] = cellPos(G.inj, G.syringe.at), ang = G.syringe.ang + (G.inj.rot || 0), back = polar(nx, ny, 36 * G.syringe.s, ang + 180);
          const syr = F.syringe(sl.syr, { x: back[0], y: back[1], ang, s: G.syringe.s });
          namesProxy.add(syr.grp, {
            kind: 'virus-s1-map', name: 'Oncolytic virus injection', fill: ROLE.virus.text,
            gloss: ['Engineered virus injected into one tumor', '(drawn enlarged: real viruses are ~100×', 'smaller than human cells).'],
          });
        }
      }),
      piece(() => { info.node = drawNodeActorsLayer(nodeW, G, mode, s, vessels.lc, namesProxy).pts; }),
      piece(() => {
        if (s === 2) drawS3DCsLayer(focalW, G, mode);
        if (s === 4) info.s5 = drawS5AttackLayer(focalW, G, mode, namesProxy);
      }),
      piece(() => { info.lens = drawLens(lensW, G, mode, s, namesProxy); }),
      piece(() => { drawStepLabels(sl.labs, G, mode, s, info); }),
    ];
  }

  // ---- Stepper reset & 5 step timelines (tl.set / tl.fromTo / tl.to ONLY!)
  function reset() {
    if (!E) return;
    S.step = 0;
    S.p = 0;
    E.stepLayers.forEach((sl, i) => {
      F.setAutoAlpha(sl.layer, i === 0 ? 1 : 0);
      if (sl.syr) F.setAutoAlpha(sl.syr, 0);
      for (const f of sl.focal) F.setAutoAlpha(f, 0);
      if (sl.labs) F.setAutoAlpha(sl.labs, 0);
    });
  }

  function makeSteps() {
    const durs = [1.5, 1.6, 2.0, 1.7, 2.0];
    const focalAt = [0, 0.4, 0.9, 0.25, 1.05];
    const labsAt = [0.25, 0.6, 1.1, 0.45, 1.2];
    return durs.map((dur, i) => ({
      enter(tl) {
        const e = E;
        if (!e) return;
        const sl = e.stepLayers[i];
        // Reveal current step layer and fade out previous layers cleanly
        e.stepLayers.forEach((other, k) => {
          if (k === i) {
            F.fade(tl, other.layer, 1, 0, i === 0 ? 0.01 : 0.35);
          } else {
            F.fade(tl, other.layer, 0, 0, 0.25);
          }
        });
        // Tween proxy S.p 0 → 1 to drive canvas crowd() and counters smoothly
        const proxy = { p: 0 };
        tl.fromTo(proxy, { p: 0 }, {
          p: 1, duration: dur, ease: 'none', immediateRender: false,
          onUpdate() {
            S.step = i;
            S.p = proxy.p;
            render();
          },
        }, 0);
        // Causal reveal of step's focal SVG mechanism + labels
        if (i === 0 && sl.syr) {
          F.fade(tl, sl.syr, 1, 0, 0.4);
        }
        for (const f of sl.focal) F.fade(tl, f, 1, focalAt[i], 0.5);
        if (sl.labs) {
          F.fade(tl, sl.labs, 1, labsAt[i], 0.45);
        }
      },
    }));
  }

  // ---- Mount Focus stage
  const st = await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: {
      interactive: true,
      label: 'Figure 11.4: Injected tumor, lymph node and distant uninjected tumor showing oncolytic viral lysis, dendritic-cell cross-presentation, T-cell priming and systemic tumor killing',
    },
    draw,
    onLayout: () => {
      names.hide();
      prime(() => stepper?.rebuild());
      syncStateAfterStep();
      names.sync();
    },
  });

  // ---- Stepper (ALWAYS present: Back, 5 dots, Next, Play all/Pause/Replay, 1×/2×, keyboard nav)
  const noteEl = ctx.h('p', { class: 'ov-note', hidden: true, text: FINAL_NOTE });

  function syncStateAfterStep() {
    const i = stepper ? stepper.index : 0;
    ensureLayer(i);
    S.step = i;
    S.p = 1;
    render();
    syncCaptions(i);
    if (i === 4) {
      everEnded = true;
      noteEl.hidden = false;
    }
  }

  function syncCaptions(i) {
    const workingOn = mode === 'working' && i >= 1;
    capStepEls.forEach((rec, k) => {
      if (!rec) return;
      const showWork = workingOn && k === i;
      rec.origText.hidden = showWork;
      rec.workText.hidden = !showWork;
      rec.num.innerHTML = showWork
        ? `Step ${k + 1} <span class="of">of 5</span> <span class="ov-work-num">· Interferon response working</span>`
        : rec.origNumHtml;
    });
  }

  prime(() => {
    stepper = ctx.ui.stepper({
      steps: makeSteps(),
      reset,
      onChange(i, info) {
        // a move to step i shows step i - 1's end state, then plays step i (stepper.js)
        ensureLayer(i - 1);
        ensureLayer(i);
        names.hide();
        syncCaptions(i);
        if (i === 4) { everEnded = true; noteEl.hidden = false; }
        if (mode === 'working' && i >= 1 && !info?.initial) {
          ctx.announce(`Step ${i + 1} of 5, Interferon response working. ${ALT_CAPTION}`);
        }
        // Always ensure crowd + counters land cleanly on end state under reduced motion or instant seeks
        if (info?.instant || ctx.reducedMotion) {
          S.step = i;
          S.p = 1;
          render();
          names.sync();
        } else {
          names.syncAfter(stepper);
        }
      },
    });
  });

  // Wire Working alternative caption inside steps 2–5 (indices 1..4) so caption slot never jumps
  const stepDom = [...ctx.el.querySelectorAll('.fig__steps > .fig__step')];
  capStepEls = stepDom.map((stepEl, k) => {
    if (k === 0) return null;
    const num = stepEl.querySelector('.fig__step-num');
    const origText = stepEl.querySelector('.fig__step-text');
    if (!num || !origText) return null;
    const workText = ctx.h('p', { class: 'fig__step-text', hidden: true, text: ALT_CAPTION });
    stepEl.append(workText);
    return { num, origNumHtml: num.innerHTML, origText, workText };
  });
  ctx.caption.append(noteEl);

  // ---- Mode segmented control: Broken (common) | Working
  ctx.ui.segmented({
    label: 'Cancer cells’ interferon response',
    options: [
      { value: 'broken', label: 'Broken (common)' },
      { value: 'working', label: 'Working' },
    ],
    value: mode,
    onChange: (v) => {
      if (v === mode) return;
      mode = v;
      stepper.pause();
      names.hide();
      st.redraw();
      prime(() => stepper.rebuild());
      syncStateAfterStep();
      names.sync();
      ctx.announce(v === 'broken'
        ? 'Interferon response broken, as in many cancers.'
        : 'Interferon response working. Cancer cells shut the virus down too.');
    },
  });

  // Initial render & namer sync
  syncStateAfterStep();
  names.sync();

  return {
    destroy() {
      idle?.cancel();
      names.hide();
      cr?.destroy();
    },
  };
}
