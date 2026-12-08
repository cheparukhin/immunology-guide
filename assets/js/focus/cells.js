// Focus kit · cells at cell scale. Every cell is a faceted body in its entity's tone bounded by its
// membrane (glyphs.cellBody), with a nucleus that tells the type apart. Each function returns
//   { grp, x, y, r, edge(deg, out = 0) → [x, y, normalDeg], at: { ... } }
// edge() gives a point on the outline (screen angle deg: 0 east, 90 south) pushed `out` px along the
// outward normal, for pins (marks.js), leaders and contacts.
// Common opts: { x, y, r, emph: 'subject' | 'context' | 'faint', seed, opacity, lw }.
//   lw       the contour as one line of that width, never cased (a hero's fine line: HERO.line(r));
//            without it each cell keeps its own contour
//   nucleus  on the one-body cells (tCell that is not dividing, bCell, healthyCell, cancerCell,
//            dendritic, macrophage, nkCell): { at: [du, dv], k = 1, r, tone: { lit, sh }, nucleolus }.
//            at moves it by (du, dv) × the cell's radius, k scales it, r sets a round nucleus's radius
//            as a fraction of the cell's (before k), tone refills it, and a nucleolus the cell would
//            draw is left out unless nucleolus is true (a disc with a dot in the middle of a cell
//            reads as an eye). at.nucleus is the nucleus as drawn.
// Each cell also returns `body`, its cellBody handle ({ grp, set(d), line(lw) }).
import { el, g, fx, D2R, circleD, ellipseD, blobD, polar, polyD, rng } from './svg.js';
import { INK, ROLE, tone, mix } from './tokens.js';
import { solid, dot, cellBody } from './glyphs.js';
import { mhcPin, tcrPin, pd1Pin, pdl1Pin, yPin, bcrPin, carPin, stressPin, b7Pin } from './marks.js';

/** outline point and outward normal for a radial outline R(t) */
function radialEdge(cx, cy, R) {
  return (deg, out = 0) => {
    const t = deg * D2R, r = R(t), e = 1e-3, dr = (R(t + e) - R(t - e)) / (2 * e);
    const tx = dr * Math.cos(t) - r * Math.sin(t), ty = dr * Math.sin(t) + r * Math.cos(t);
    const m = Math.hypot(tx, ty) || 1, nx = ty / m, ny = -tx / m;
    return [cx + r * Math.cos(t) + nx * out, cy + r * Math.sin(t) + ny * out, Math.atan2(ny, nx) / D2R];
  };
}
const wrap = (p, opacity, cls) => g(p, { ...(opacity != null && opacity < 1 ? { opacity } : {}), class: cls });
const nucleus = (p, d, t, size) => solid(p, d, { lit: t.nuc, sh: t.nucSh }, { size });
/** a cell's contour: its own default, or with `lw` one line of that width, never cased */
const edgeOf = (lw, def) => (lw == null ? { lw: def } : { lw, cased: false });
/** the `nucleus` option read for a cell of radius r whose nucleus is drawn at c in tone t:
 *  → { c (its centre), k, frac(def) (a round nucleus's radius as a fraction of r), t, dot (draw the nucleolus) } */
function nucOpt(opt, c, r, t) {
  if (!opt) return { c, k: 1, frac: (d) => d, t, dot: true };
  const [du, dv] = opt.at || [0, 0], k = opt.k ?? 1;
  return { c: [c[0] + du * r, c[1] + dv * r], k, frac: (d) => (opt.r ?? d) * k, t: opt.tone ? { ...t, nuc: opt.tone.lit, nucSh: opt.tone.sh } : t, dot: !!opt.nucleolus };
}

/** a tone faded toward warm grey: the exhausted T cell's look (its colour drains, its outline stays) */
function drained(t, k = 0.5) {
  const G = '#cbc6bf';
  return { ...t, lit: mix(t.lit, G, k), sh: mix(t.sh, G, k), line: mix(t.line, G, k * 0.55), nuc: mix(t.nuc, G, k * 0.8), nucSh: mix(t.nucSh, G, k * 0.8) };
}
const lymW = (r) => (r >= 22 ? 3.4 : Math.max(1.6, r * 0.15));
const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
/** the outline of a crawling cell: a broad leading edge toward pol (rad) with fine ruffles, a knob (uropod) behind */
function crawlR(r, pol, { lead = 0.2, ruffle = 0.05, uropod = 0.2, n = 5, stretch = 1 } = {}) {
  return (t) => {
    const c = Math.cos(t - pol), f = Math.max(0, c);
    const back = Math.exp(-Math.pow(angDiff(t, pol + Math.PI) / 0.34, 2));
    // stretch > 1 draws the cell out along its path (a broad, flattened leading edge)
    const el = stretch === 1 ? 1 : 1 / Math.sqrt(Math.pow(c / stretch, 2) + Math.pow(Math.sin(t - pol) * stretch, 2));
    return r * el * (1 + lead * c * (c > 0 ? 1 : 0.35) + ruffle * Math.sin(n * 2 * (t - pol)) * f * f + uropod * back);
  };
}

const T_KIND = {
  cd8: { entity: 'cd8', k: 0.62, cls: 'fk-killer-t' },
  cd4: { entity: 'cd4', k: 0.62, cls: 'fk-helper-t' },
  treg: { entity: 'treg', k: 0.58, cls: 'fk-treg' },
};
/**
 * T cell at cell scale: a lymphocyte, nearly all nucleus.
 *   kind     'cd8' killer (Prussian blue) | 'cd4' helper (cerulean) | 'treg' regulatory (slate violet)
 *   state    'resting' (default) | 'naive' (the nucleus fills it; never met its target) |
 *            'activated' (a blast: larger, crawling toward `polarity`, granules massed at the front) |
 *            'memory' (resting, with the guide's memory sign: a hairline ring outside the membrane) |
 *            'exhausted' (drained of colour, PD-1 pins all round, no granules) |
 *            'dividing' (pinched in two along `ang`, a nucleus in each half: the grammar of the dividing
 *            cancer cell; r is the mother's radius, the cell is 2.2 r long and about 1.05 r wide)
 *   granules 'auto' (killer T cells of r >= 20 that are resting, activated or memory) | true (at any
 *            radius) | 'rear' | false: lytic granules (payload green) in the cytoplasm, which tell a
 *            killer from a helper. An activated cell masses them at its front; 'rear' puts them behind
 *            the nucleus, in the uropod, where a crawling cell carries them until it meets its target
 *            (elsewhere 'rear' is true)
 *   foxp3    'auto' (regulatory T cells of r >= 14) | true | false: FOXP3, the factor that makes a
 *            T cell regulatory, as dark marks on its chromatin (the sign medullaryEpi uses for AIRE)
 *   pd1      exhausted cells: the number of PD-1 pins (8), or false
 *   car      true (8 pins) | [deg]: CAR pins on the membrane, for a CAR T cell
 *   polarity deg (screen): the way an activated cell crawls
 *   ang      deg (screen): a dividing cell's axis, from the first daughter to the second
 * → { grp, x, y, r, edge, at: { nucleus, granules, pins }, pins: group | null }
 *   dividing: at also has nuclei [a, b] and halves [a, b], each { x, y, r, nuc, nr } (a daughter's
 *   centre and half-width, its nucleus centre and radius), for marks on either daughter
 */
export function tCell(p, { x, y, r = 16, kind = 'cd8', state = 'resting', emph = 'subject', granules = 'auto', foxp3 = 'auto', pd1 = 8, car = false, polarity = -30, ang = -30, seed = 1, lw: line = null, nucleus: nucO = null, opacity } = {}) {
  const K = T_KIND[kind] || T_KIND.cd8;
  if (state === 'dividing') return dividingT(p, { x, y, r, ang, emph, opacity, K, line });
  let t = tone(K.entity, emph);
  if (state === 'exhausted') t = drained(t, emph === 'subject' ? 0.5 : 0.35);
  const grp = wrap(p, opacity, K.cls + (state !== 'resting' ? ` fk-t-${state}` : ''));
  const E = edgeOf(line, lymW(r)), at = { granules: [], pins: [] };
  const pol = polarity * D2R;
  let R, nc, nk, edge, body;
  if (state === 'activated') {
    R = crawlR(r * 1.2, pol, { lead: 0.17, ruffle: 0.035, uropod: 0.24 });
    body = cellBody(grp, blobD(x, y, R, { n: 96 }), t, { size: 2.4 * r, ...E });
    nc = [x - Math.cos(pol) * r * 0.32, y - Math.sin(pol) * r * 0.32]; nk = 0.56;
  } else {
    R = () => r;
    body = cellBody(grp, circleD(x, y, r), t, { size: 2 * r, ...E });
    const off = state === 'naive' ? 0.05 : state === 'memory' ? 0.09 : 0.15;
    nc = [x + r * off * 0.8, y + r * off * 0.6];
    nk = state === 'naive' ? 0.76 : state === 'memory' ? 0.68 : state === 'exhausted' ? 0.6 : K.k;
  }
  edge = radialEdge(x, y, R);
  const N = nucOpt(nucO, nc, r, t);
  nc = N.c; nk = N.frac(nk);
  nucleus(grp, circleD(nc[0], nc[1], r * nk), N.t, r * N.k);
  at.nucleus = nc;
  // granules: in the crescent of cytoplasm away from the nucleus, or massed at an activated cell's front
  const wantG = granules === 'auto' ? kind === 'cd8' && r >= 20 && /^(resting|activated|memory)$/.test(state) : !!granules && state !== 'exhausted';
  if (wantG) {
    const gr = Math.max(1.5, r * 0.1);
    // an activated cell: massed at the front, or ('rear') behind the nucleus in the uropod, clear of both
    const spots = state === 'activated'
      ? (granules === 'rear' ? [[1.2, Math.PI], [1.02, Math.PI + 0.14], [1.02, Math.PI - 0.14], [0.98, Math.PI + 0.42], [0.98, Math.PI - 0.42]].slice(0, r < 16 ? 3 : 5) : [[0.62, -0.42], [0.86, -0.1], [0.84, 0.24], [0.6, 0.5], [0.42, 0.06]]).map(([d, a]) => polar(x, y, r * d, (pol + a) / D2R))
      : (state === 'memory' ? [-150, -122] : [-171, -143, -115]).map((a) => polar(x, y, r * 0.72, a));
    for (const [gx, gy] of spots) { solid(grp, circleD(gx, gy, gr), 'pay', { size: 2 * gr, e: Math.max(1, gr * 0.34) }); at.granules.push([gx, gy]); }
  }
  const wantF = foxp3 === 'auto' ? kind === 'treg' && r >= 14 : !!foxp3;
  if (wantF) for (const [u, v] of [[-0.34, -0.26], [0.3, -0.12], [-0.06, 0.34]]) solid(grp, circleD(nc[0] + u * r * nk, nc[1] + v * r * nk, Math.max(1.3, r * 0.075)), 'cond', { size: 4, e: 0.9 });
  if (state === 'memory') el('path', { d: circleD(x, y, r + Math.max(2.6, r * 0.16)), fill: 'none', stroke: t.line, 'stroke-width': Math.max(1.1, r * 0.055) }, grp);
  let pins = null;
  if (state === 'exhausted' && pd1) {
    pins = g(grp);
    const n = pd1 === true ? 8 : pd1;
    for (let i = 0; i < n; i++) { const [px, py, a] = edge((i * 360) / n + 12); at.pins.push(pd1Pin(pins, { x: px, y: py, ang: a, len: Math.max(3, r * 0.26), r: Math.max(1.8, r * 0.11) }).tip); }
  }
  if (car) {
    pins = pins || g(grp);
    const list = car === true ? Array.from({ length: 8 }, (_, i) => (i * 360) / 8 - 68) : car;
    for (const a0 of list) { const [px, py, a] = edge(a0); at.pins.push(carPin(pins, { x: px, y: py, ang: a, size: Math.max(6, r * 0.44) }).tip); }
  }
  return { grp, x, y, r, edge, at, pins, body };
}
// a lymphocyte dividing (T cell, or B cell via K): pinched in two, a nucleus in each half (dividingCancer's grammar)
function dividingT(p, { x, y, r, ang, emph, opacity, K, line = null }) {
  const t = tone(K.entity, emph), grp = wrap(p, opacity, `${K.cls} ${K.div || 'fk-t-dividing'}`);
  const ax = ang * D2R;
  const R = (a) => r * (0.74 + 0.36 * Math.cos(2 * (a - ax)));
  const body = cellBody(grp, blobD(x, y, R, { n: 96 }), t, { size: 1.4 * r, ...edgeOf(line, emph === 'faint' ? 1.3 : 1.8) });
  const halves = [-1, 1].map((sg) => {
    const nx = x + sg * Math.cos(ax) * r * 0.52, ny = y + sg * Math.sin(ax) * r * 0.52;
    solid(grp, circleD(nx, ny, r * 0.36), { lit: t.nuc, sh: t.nucSh }, { size: r * 0.72, line: emph === 'faint' ? null : mix(t.line, t.nuc, 0.45), lw: 1 });
    return { x: nx, y: ny, r: r * 0.55, nuc: [nx, ny], nr: r * 0.36 };
  });
  const nuclei = halves.map((h) => h.nuc);
  return { grp, x, y, r, edge: radialEdge(x, y, R), at: { nucleus: nuclei[0], nuclei, halves, granules: [], pins: [] }, pins: null, body };
}
/** killer (CD8) T cell: tCell({ kind: 'cd8' }); Prussian blue at full strength, with granules from r = 20 */
export function killerT(p, { r = 16, emph = 'subject', ...o } = {}) {
  return tCell(p, { ...o, r, emph, kind: 'cd8' });
}
/** helper (CD4) T cell: tCell({ kind: 'cd4' }); cerulean, no granules */
export function helperT(p, { r = 16, emph = 'subject', ...o } = {}) {
  return tCell(p, { ...o, r, emph, kind: 'cd4' });
}
/** regulatory T cell: tCell({ kind: 'treg' }); slate violet, FOXP3 on its chromatin from r = 14 */
export function regT(p, { r = 16, emph = 'context', ...o } = {}) {
  return tCell(p, { ...o, r, emph, kind: 'treg' });
}
/** CAR T cell: a killer T cell carrying CAR pins (scFv heads on hinges) */
export function carT(p, { car = true, ...o } = {}) {
  return tCell(p, { ...o, kind: 'cd8', car });
}

/**
 * B cell: a lymphocyte in ochre whose receptors are antibodies anchored in its membrane (BCR pins: a Y,
 * arms out). state 'resting' | 'memory' (the hairline ring) | 'activated' (a blast crawling to `polarity`) |
 * 'dividing' (pinched in two along `ang`, a nucleus in each half, no pins: tCell's dividing grammar and
 * return, in the B cell's tone). bcr: 'auto' (8 pins from r = 13) | count | false.
 */
export function bCell(p, { x, y, r = 17, state = 'resting', bcr = 'auto', emph = 'subject', polarity = -30, ang = -30, lw = null, nucleus: nucO = null, opacity } = {}) {
  if (state === 'dividing') return dividingT(p, { x, y, r, ang, emph, opacity, K: { entity: 'bCell', cls: 'fk-b-cell', div: 'fk-b-dividing' }, line: lw });
  const t = tone('bCell', emph), grp = wrap(p, opacity, 'fk-b-cell');
  const pol = polarity * D2R, act = state === 'activated';
  const R = act ? crawlR(r * 1.18, pol, { lead: 0.14, ruffle: 0.03, uropod: 0.16 }) : () => r;
  const body = cellBody(grp, act ? blobD(x, y, R, { n: 96 }) : circleD(x, y, r), t, { size: 2 * r, ...edgeOf(lw, lymW(r)) });
  const N = nucOpt(nucO, act ? [x - Math.cos(pol) * r * 0.28, y - Math.sin(pol) * r * 0.28] : [x + r * 0.1, y + r * 0.07], r, t), nc = N.c;
  nucleus(grp, circleD(nc[0], nc[1], r * N.frac(act ? 0.56 : 0.64)), N.t, r * N.k);
  if (state === 'memory') el('path', { d: circleD(x, y, r + Math.max(2.6, r * 0.16)), fill: 'none', stroke: t.line, 'stroke-width': Math.max(1.1, r * 0.055) }, grp);
  const edge = radialEdge(x, y, R), at = { nucleus: nc, pins: [] };
  const n = bcr === 'auto' ? (r >= 13 ? 8 : 0) : bcr || 0;
  const pins = n ? g(grp) : null;
  for (let i = 0; i < n; i++) { const [px, py, a] = edge((i * 360) / n - 90 + (state === 'memory' ? 0 : 22)); at.pins.push(bcrPin(pins, { x: px, y: py, ang: a, size: Math.max(4.4, r * 0.33) }).tip); }
  return { grp, x, y, r, edge, at, pins, body };
}

/**
 * plasma cell: a B cell turned antibody factory. An oval with its nucleus pushed to one end, the
 * chromatin in blocks round the rim (the "clock face"), a pale Golgi zone beside it and stacked
 * rough ER filling the rest. ang (deg): its long axis, nucleus end first. secreting: antibodies leaving.
 */
export function plasmaCell(p, { x, y, r = 24, ang = 200, secreting = true, emph = 'subject', lw = null, opacity } = {}) {
  const t = tone('bCell', emph), grp = wrap(p, opacity, 'fk-plasma');
  const rx = r, ry = r * 0.74, A = ang * D2R, ca = Math.cos(A), sa = Math.sin(A);
  const P2 = (u, v) => [x + u * ca - v * sa, y + u * sa + v * ca];
  const body = (() => { const pts = []; for (let i = 0; i < 64; i++) { const q = (i / 64) * 2 * Math.PI; pts.push(P2(rx * Math.cos(q), ry * Math.sin(q))); } return pts; })();
  const cb = cellBody(grp, polyD(body, true), t, { size: 2 * ry, ...edgeOf(lw, lymW(r * 0.9)) });
  // rough ER: arcs concentric on the nucleus, across the far half
  const nC = P2(rx * 0.42, 0), nR = ry * 0.56;
  for (let k = 0; k < 3; k++) {
    const rr = nR + ry * (0.36 + k * 0.2), a0 = 180 - 44 + k * 4, a1 = 180 + 44 - k * 4;
    const pts = []; for (let i = 0; i <= 12; i++) { const q = (a0 + ((a1 - a0) * i) / 12) * D2R; pts.push(P2(rx * 0.42 + rr * Math.cos(q), rr * Math.sin(q) * 0.92)); }
    el('path', { d: polyD(pts), fill: 'none', stroke: mix(t.nuc, t.line, 0.35), 'stroke-width': Math.max(1, r * 0.05), 'stroke-linecap': 'round' }, grp);
  }
  // the Golgi zone (the pale "hof") beside the nucleus, toward the cell's centre
  const gz = P2(rx * 0.02, ry * 0.05);
  el('path', { d: ellipseD(gz[0], gz[1], ry * 0.26, ry * 0.32), fill: mix(t.lit, INK.white, 0.45) }, grp);
  solid(grp, circleD(nC[0], nC[1], nR), { lit: t.nuc, sh: t.nucSh }, { size: 2 * nR, line: t.line, lw: 1 });
  // clock-face chromatin: blocks round the rim and one in the middle
  const blk = Math.max(1.4, nR * 0.2);
  for (let i = 0; i < 7; i++) { const [bx, by] = polar(nC[0], nC[1], nR * 0.66, i * (360 / 7) + 10); el('circle', { cx: bx, cy: by, r: blk, fill: t.line }, grp); }
  el('circle', { cx: nC[0], cy: nC[1], r: blk, fill: t.line }, grp);
  const at = { nucleus: nC, golgi: gz, antibodies: [] };
  if (secreting) {
    for (const [u, v, a] of [[-1.22, -0.46, -24], [-1.36, 0.24, 12], [-1.06, 0.8, 38]]) {
      const [sx, sy] = P2(rx * u, ry * v);
      yPin(grp, { x: sx, y: sy, ang: ang + 180 + a, size: Math.max(4, r * 0.17), variant: 'antibody' });
      at.antibodies.push([sx, sy]);
    }
  }
  const edge = (deg, out = 0) => {
    const a = deg * D2R - A, px = rx * Math.cos(a), py = ry * Math.sin(a);
    const n = Math.atan2(Math.sin(a) / ry, Math.cos(a) / rx) + A;
    const [wx, wy] = P2(px, py);
    return [wx + Math.cos(n) * out, wy + Math.sin(n) * out, n / D2R];
  };
  return { grp, x, y, r, edge, at, body: cb };
}

/**
 * NK (natural killer) cell: a large granular lymphocyte in orange ochre. A kidney-shaped nucleus and
 * big lytic granules (payload green, the killer T cell's payload) in a wider cytoplasm.
 */
export function nkCell(p, { x, y, r = 19, seed = 5, emph = 'subject', lw = null, nucleus: nucO = null, opacity } = {}) {
  const t = tone('nk', emph), grp = wrap(p, opacity, 'fk-nk');
  const ph = rng(seed * 61 + 3)() * 6;
  const R = (a) => r * (1 + 0.03 * Math.sin(5 * a + ph));
  const body = cellBody(grp, blobD(x, y, R, { n: 64 }), t, { size: 2 * r, ...edgeOf(lw, lymW(r)) });
  const N = nucOpt(nucO, [x + r * 0.16, y + r * 0.14], r, t), nc = N.c, ind = -135 * D2R;
  const NR = (a) => r * 0.5 * N.k * (1 - 0.34 * Math.exp(-Math.pow(angDiff(a, ind) / 0.55, 2)));
  nucleus(grp, blobD(nc[0], nc[1], NR, { n: 56 }), N.t, r * N.k);
  const gr = Math.max(1.8, r * 0.13), at = { nucleus: nc, granules: [] };
  for (const [d, a] of [[0.56, -150], [0.64, -112], [0.7, -188], [0.36, -132], [0.68, -76]]) {
    const [gx, gy] = polar(x, y, r * d, a);
    solid(grp, circleD(gx, gy, gr), 'pay', { size: 2 * gr, e: Math.max(1, gr * 0.34) });
    at.granules.push([gx, gy]);
  }
  return { grp, x, y, r, edge: radialEdge(x, y, R), at, body };
}

/**
 * neutrophil: a round cell in pale rose whose nucleus is three to five lobes joined by thin strands,
 * with fine granules. state 'resting' | 'crawling' (a broad, ruffled leading edge toward `polarity`,
 * the body behind, a small knob at the rear).
 */
export function neutrophil(p, { x, y, r = 21, lobes = 3, state = 'resting', polarity = 0, seed = 6, emph = 'subject', lw = null, opacity } = {}) {
  const t = tone('neutrophil', emph), grp = wrap(p, opacity, 'fk-neutrophil');
  const ph = rng(seed * 89 + 11)() * 6, pol = polarity * D2R, crawl = state === 'crawling';
  const R = crawl ? crawlR(r, pol, { lead: 0.22, ruffle: 0.06, uropod: 0.3, n: 8, stretch: 1.3 }) : (a) => r * (1 + 0.025 * Math.sin(9 * a + ph));
  const body = cellBody(grp, blobD(x, y, R, { n: 96 }), t, { size: 2 * r, ...edgeOf(lw, Math.max(1.6, r * 0.09)) });
  const c = crawl ? [x - Math.cos(pol) * r * 0.3, y - Math.sin(pol) * r * 0.3] : [x, y];
  // lobes along a C round the centre, joined by strands of chromatin (deeper than the pale body)
  const n = Math.max(3, Math.min(5, lobes)), span = n === 3 ? 210 : 250, base = (crawl ? polarity + 180 : 150) - span / 2;
  const lobeAt = Array.from({ length: n }, (_, i) => polar(c[0], c[1], r * 0.32, base + (i * span) / (n - 1)));
  const nt = { lit: mix(t.nuc, t.line, 0.28), sh: mix(t.nucSh, t.line, 0.4) };
  el('path', { d: polyD(lobeAt), fill: 'none', stroke: nt.sh, 'stroke-width': Math.max(1.4, r * 0.09), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, grp);
  for (const [lx, ly] of lobeAt) solid(grp, circleD(lx, ly, r * 0.22), nt, { size: r * 0.44 });
  const q = rng(seed * 7 + 2);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * 360 + q() * 20, d = r * (0.62 + q() * 0.2), [gx, gy] = polar(c[0], c[1], d, a);
    el('circle', { cx: gx, cy: gy, r: Math.max(0.9, r * 0.045), fill: t.line, opacity: 0.55 }, grp);
  }
  return { grp, x, y, r, edge: radialEdge(x, y, R), at: { nucleus: c, lobes: lobeAt }, body };
}

/** mast cell: a round cell in rose lilac packed with dark indigo granules round a round nucleus. release (0..1): granules leaving it */
export function mastCell(p, { x, y, r = 22, seed = 7, release = 0, emph = 'subject', lw = null, opacity } = {}) {
  const t = tone('mast', emph), grp = wrap(p, opacity, 'fk-mast');
  const ph = rng(seed * 43 + 9)() * 6;
  const R = (a) => r * (1 + 0.04 * Math.sin(3 * a + ph) + 0.025 * Math.sin(7 * a + ph * 2));
  const body = cellBody(grp, blobD(x, y, R, { n: 72 }), t, { size: 2 * r, ...edgeOf(lw, Math.max(1.6, r * 0.09)) });
  nucleus(grp, circleD(x + r * 0.04, y + r * 0.04, r * 0.32), t, r * 0.7);
  const gr = Math.max(1.3, r * 0.075), q = rng(seed * 5 + 1), at = { nucleus: [x, y], granules: [] };
  const ring = (d, n, off) => Array.from({ length: n }, (_, i) => polar(x, y, r * d, off + (i * 360) / n));
  const spots = [...ring(0.5, 9, 10), ...ring(0.76, 14, 0)];
  const nOut = Math.round(release * 6);
  spots.forEach(([gx, gy], i) => {
    let px = gx, py = gy;
    if (i >= spots.length - nOut) { const a = Math.atan2(gy - y, gx - x); px = x + Math.cos(a) * r * (1.25 + q() * 0.4); py = y + Math.sin(a) * r * (1.25 + q() * 0.4); }
    dot(grp, px, py, gr, 'granM');
    at.granules.push([px, py]);
  });
  return { grp, x, y, r, edge: radialEdge(x, y, R), at, body };
}

/**
 * healthy body cell: a calm rounded polygon (an epithelial cell) in sand with a round central nucleus
 * and nucleolus. mhc: MHC class I pins round it (count; self peptides).
 *   state 'healthy' | 'infected' (virions inside; some MHC pins show viral peptides, vermilion) |
 *         'stressed' (stress-ligand pins among the MHC: what NK cells read) |
 *         'apoptotic' (dying cleanly: shrunken, blebs, nucleus condensed and broken up)
 *   foreign 'circle' | 'square': the head of an infected cell's viral-peptide pins (mhcPin's shape)
 */
export function healthyCell(p, { x, y, r = 28, sides = 6, seed = 8, state = 'healthy', mhc = 0, foreign = 'circle', emph = 'subject', lw = null, nucleus: nucO = null, opacity } = {}) {
  const q = rng(seed * 113 + 5), rot = q() * Math.PI, dead = state === 'apoptotic';
  const n = sides, k = dead ? 0.78 : 1;
  const poly = (a) => { const s = ((((a - rot) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) % ((2 * Math.PI) / n) - Math.PI / n; return Math.cos(Math.PI / n) / Math.cos(s); };
  const R = (a) => r * k * (0.62 * poly(a) + 0.38 + 0.03 * Math.sin(2 * a + rot)) * (dead ? 1 + 0.06 * Math.sin(7 * a + rot) : 1);
  const t = tone('healthy', dead ? (emph === 'subject' ? 'context' : 'faint') : emph), grp = wrap(p, opacity, `fk-healthy fk-healthy-${state}`);
  const body = cellBody(grp, blobD(x, y, R, { n: 96 }), t, { size: 2 * r, ...edgeOf(lw, emph === 'faint' ? 1.3 : 1.8) });
  const at = { nucleus: [x, y], pins: [], virions: [] };
  if (dead) apoptoticInside(grp, x, y, r, R, t, rot);
  else {
    const N = nucOpt(nucO, [x, y], r, t), [nx, ny] = N.c, nf = N.frac(0.34);
    solid(grp, circleD(nx, ny, r * nf), { lit: N.t.nuc, sh: N.t.nucSh }, { size: r * 2 * nf, line: emph === 'faint' ? null : mix(t.line, t.nuc, 0.4), lw: 1 });
    if (N.dot) el('circle', { cx: nx + r * 0.07, cy: ny + r * 0.05, r: Math.max(1.4, r * 0.08), fill: mix(t.line, t.nuc, 0.25) }, grp);
    at.nucleus = N.c;
  }
  if (state === 'infected') {
    for (const [u, v] of [[-0.5, -0.18], [0.44, -0.36], [0.18, 0.54], [-0.36, 0.44]]) { virion(grp, x + u * r, y + v * r, Math.max(2.4, r * 0.12), emph); at.virions.push([x + u * r, y + v * r]); }
  }
  const edge = radialEdge(x, y, R);
  let pins = null;
  if (mhc && !dead) {
    pins = g(grp);
    const m = mhc === true ? 6 : mhc, len = Math.max(3.5, r * 0.18), pr = Math.max(2, r * 0.1);
    for (let i = 0; i < m; i++) {
      const [px, py, a] = edge((i * 360) / m - 75, 0.4);
      if (state === 'stressed' && i % 2) at.pins.push(stressPin(pins, { x: px, y: py, ang: a, len, r: pr }).tip);
      else at.pins.push(mhcPin(pins, { x: px, y: py, ang: a, len, r: pr, role: state === 'infected' && i % 3 !== 1 ? 'hot' : 'pep', shape: foreign }).tip);
    }
  }
  return { grp, x, y, r: r * k, edge, at, pins, body };
}
// the inside of a cell dying by apoptosis: the nucleus condensed and broken into pieces, blebs on the surface
function apoptoticInside(grp, x, y, r, R, t, rot) {
  for (const [dx, dy, rr] of [[-0.18, -0.1, 0.2], [0.16, 0.04, 0.17], [-0.02, 0.22, 0.14]]) solid(grp, circleD(x + dx * r, y + dy * r, rr * r), 'cond', { size: rr * r * 2, e: 1.6 });
  for (let i = 0; i < 5; i++) { const a = rot * 0.3 + i * 1.3, r0 = R(a) * 1.02; cellBody(grp, circleD(x + Math.cos(a) * r0, y + Math.sin(a) * r0, Math.max(2.5, r * 0.12)), t, { size: 8, lw: 1.1 }); }
}
// a virion inside a cell: a small vermilion capsid
function virion(p, x, y, r, emph) {
  const d = polyD(Array.from({ length: 6 }, (_, i) => polar(x, y, r, i * 60 + 30)), true);
  solid(p, d, emph === 'faint' ? { lit: mix(ROLE.virus.lit, INK.plate, 0.55), sh: mix(ROLE.virus.sh, INK.plate, 0.55) } : 'virus', { size: 2 * r, e: Math.max(0.9, r * 0.3) });
}

/** red blood cell: a disc without a nucleus, in oxide red. view 'face' (the rim and the paler, thinner centre) | 'side' (the biconcave profile) */
export function redBloodCell(p, { x, y, r = 11, view = 'face', ang = 0, emph = 'subject', opacity } = {}) {
  const b = tone('rbc', emph), grp = wrap(p, opacity, 'fk-rbc');
  const c = g(grp, ang ? { transform: `rotate(${fx(ang)} ${fx(x)} ${fx(y)})` } : {});
  if (view === 'side') {
    const h = r * 0.42, w = r;
    const d = `M${fx(x - w + h)},${fx(y - h)}C${fx(x - w * 0.35)},${fx(y - h)} ${fx(x - w * 0.25)},${fx(y - h * 0.45)} ${fx(x)},${fx(y - h * 0.45)}C${fx(x + w * 0.25)},${fx(y - h * 0.45)} ${fx(x + w * 0.35)},${fx(y - h)} ${fx(x + w - h)},${fx(y - h)}A${fx(h)},${fx(h)} 0 0 1 ${fx(x + w - h)},${fx(y + h)}C${fx(x + w * 0.35)},${fx(y + h)} ${fx(x + w * 0.25)},${fx(y + h * 0.45)} ${fx(x)},${fx(y + h * 0.45)}C${fx(x - w * 0.25)},${fx(y + h * 0.45)} ${fx(x - w * 0.35)},${fx(y + h)} ${fx(x - w + h)},${fx(y + h)}A${fx(h)},${fx(h)} 0 0 1 ${fx(x - w + h)},${fx(y - h)}Z`;
    solid(c, d, { lit: b.lit, sh: b.sh }, { size: 2 * h, line: b.line, lw: 1, rot: ang });
  } else {
    solid(c, circleD(x, y, r), { lit: b.lit, sh: b.sh }, { size: r, line: b.line, lw: 1 });
    el('path', { d: circleD(x + r * 0.05, y + r * 0.05, r * 0.46), fill: mix(b.lit, INK.white, 0.28) }, c);
  }
  return { grp, x, y, r, edge: radialEdge(x, y, () => r), at: {} };
}

/** platelet: a small irregular fragment of cell in pale grey with a few granules. state 'resting' | 'activated' (spiky) */
export function platelet(p, { x, y, r = 7, state = 'resting', seed = 9, emph = 'subject', opacity } = {}) {
  const t = tone('platelet', emph), grp = wrap(p, opacity, 'fk-platelet');
  const ph = rng(seed * 17 + 3)() * 6;
  const R = state === 'activated'
    ? (a) => r * (0.78 + 0.62 * Math.pow((Math.cos(5 * (a + ph)) + 1) / 2, 5))
    : (a) => r * (1 + 0.1 * Math.sin(2 * a + ph) + 0.06 * Math.sin(3 * a + ph * 2)) * (1 - 0.25 * Math.abs(Math.sin(a + ph)));
  const body = cellBody(grp, blobD(x, y, R, { n: 60 }), t, { size: 2 * r, lw: 1.2 });
  for (const [u, v] of [[-0.25, -0.1], [0.22, 0.12], [0.02, -0.32]]) el('circle', { cx: x + u * r, cy: y + v * r, r: Math.max(0.9, r * 0.13), fill: t.nucSh }, grp);
  return { grp, x, y, r, edge: radialEdge(x, y, R), at: {}, body };
}

/**
 * thymocyte: a developing T cell. lineage 'dp' (double positive: carries CD4 and CD8; the immune
 * wash with an ink membrane) | 'cd4' | 'cd8'. state 'alive' | 'dying' (a condensed nucleus).
 * pins: angles (deg) | true (12) for receptor pins (stalk with an ochre cup) on its membrane, drawn in
 * their own group (returned as `pins`; their tips in at.pins).
 */
export function thymocyte(p, { x, y, r = 34, lineage = 'dp', state = 'alive', emph = 'subject', pins = null, lw = null, opacity } = {}) {
  const t = tone(lineage === 'dp' ? 'thymocyte' : lineage, emph), grp = wrap(p, opacity, 'fk-thymocyte');
  const body = cellBody(grp, circleD(x, y, r), t, { size: 2 * r, ...edgeOf(lw, r > 20 ? 4 : 2.6) });
  if (state === 'dying') solid(grp, circleD(x + r * 0.05, y + r * 0.05, r * 0.42), 'cond', { size: r });
  else nucleus(grp, circleD(x + r * 0.08, y + r * 0.06, r * 0.66), t, r * 1.3);
  const edge = radialEdge(x, y, () => r);
  // the receptor pins in their own group, so a figure can fade them (pins: true gives 12 round it)
  let pinGrp = null;
  const tips = [];
  if (pins) {
    pinGrp = g(grp, { class: 'fk-pins' });
    const list = pins === true ? Array.from({ length: 12 }, (_, i) => i * 30) : pins;
    for (const a of list) { const [px, py, n] = edge(a); tips.push(tcrPin(pinGrp, { x: px, y: py, ang: n, len: r * 0.32, cup: r > 25 ? 4.2 : 3.4 }).tip); }
  }
  return { grp, x, y, r, edge, pins: pinGrp, at: { nucleus: [x, y], pins: tips }, body };
}

/**
 * cancer cell: an irregular round cell with a large nucleus, in plum. state 'alive' | 'apoptotic'
 * (shrunken, its nucleus condensed and broken up, blebs on its surface) | 'dividing' (pinched in two,
 * a nucleus in each half). mhc: MHC class I pins (count); neo: every third shows a neoantigen;
 * foreign 'circle' | 'square': the head of those neoantigen pins (mhcPin's shape).
 */
export function cancerCell(p, { x, y, r = 34, seed = 1, state = 'alive', mhc = 0, neo = true, foreign = 'circle', emph = 'subject', lw = null, nucleus: nucO = null, opacity } = {}) {
  const q = rng(seed * 7919 + 13), rot = q() * Math.PI, nu = [q() - 0.5, q() - 0.5];
  const dead = state === 'apoptotic', k = dead ? 0.8 : 1;
  if (state === 'dividing') return dividingCancer(p, { x, y, r, rot, emph, opacity, lw });
  const R = (a) => r * k * (1 + 0.06 * Math.sin(2 * (a - rot)) + 0.04 * Math.sin(3 * a + rot)) * (dead ? 1 + 0.07 * Math.sin(7 * a + rot) : 1);
  const t = tone('cancer', dead ? (emph === 'subject' ? 'context' : 'faint') : emph), grp = wrap(p, opacity, 'fk-cancer');
  const body = cellBody(grp, blobD(x, y, R, { n: 48 }), t, { size: 2 * r, ...edgeOf(lw, emph === 'faint' ? 1.3 : 1.8) });
  const N = nucOpt(dead ? null : nucO, [x + nu[0] * r * 0.35, y + nu[1] * r * 0.35], r, t), [nx, ny] = N.c;
  const at = { nucleus: [nx, ny] };
  if (dead) {
    for (const [dx, dy, rr] of [[-0.18, -0.1, 0.2], [0.16, 0.04, 0.17], [-0.02, 0.22, 0.14]]) solid(grp, circleD(x + dx * r, y + dy * r, rr * r), 'cond', { size: rr * r * 2, e: 1.6 });
    for (let i = 0; i < 5; i++) { const a = rot * 0.3 + i * 1.3, r0 = R(a) * 1.02; cellBody(grp, circleD(x + Math.cos(a) * r0, y + Math.sin(a) * r0, Math.max(2.5, r * 0.12)), t, { size: 8, lw: 1.1 }); }
    at.nucleus = [x, y];
  } else {
    const nt = { lit: N.t.nuc, sh: N.t.nucSh }, nf = N.frac(0.42);
    solid(grp, circleD(nx, ny, r * nf), nt, { size: r * 2 * nf, line: emph === 'faint' ? null : mix(t.line, t.nuc, 0.45), lw: 1 });
  }
  const edge = radialEdge(x, y, R);
  // MHC class I pins (mhc: count): every third shows a neoantigen (vermilion) when neo is on. A cell
  // hiding from T cells has no pins at all (FIGURE-AUDIT §4), never empty ones.
  let pins = null;
  at.pins = [];
  if (mhc && !dead) {
    pins = g(grp, { class: 'fk-pins' });
    const m = mhc === true ? 6 : mhc, len = Math.max(3.5, r * 0.18), pr = Math.max(2, r * 0.1);
    for (let i = 0; i < m; i++) { const [px, py, a] = edge((i * 360) / m - 80, 0.4); at.pins.push(mhcPin(pins, { x: px, y: py, ang: a, len, r: pr, role: neo && i % 3 === 0 ? 'hot' : 'pep', shape: foreign }).tip); }
  }
  return { grp, x, y, r: r * k, edge, at, pins, body };
}
// a cancer cell dividing: pinched in the middle, a nucleus in each half
function dividingCancer(p, { x, y, r, rot, emph, opacity, lw = null }) {
  const t = tone('cancer', emph), grp = wrap(p, opacity, 'fk-cancer fk-cancer-dividing');
  const ax = rot;
  const R = (a) => r * (0.8 + 0.3 * Math.cos(2 * (a - ax))) * (1 + 0.04 * Math.sin(3 * a + rot));
  const body = cellBody(grp, blobD(x, y, R, { n: 72 }), t, { size: 1.2 * r, ...edgeOf(lw, emph === 'faint' ? 1.3 : 1.8) });
  const nuclei = [-1, 1].map((sg) => [x + sg * Math.cos(ax) * r * 0.55, y + sg * Math.sin(ax) * r * 0.55]);
  for (const [nx, ny] of nuclei) solid(grp, circleD(nx, ny, r * 0.27), { lit: t.nuc, sh: t.nucSh }, { size: r * 0.54, line: emph === 'faint' ? null : mix(t.line, t.nuc, 0.45), lw: 1 });
  return { grp, x, y, r, edge: radialEdge(x, y, R), at: { nucleus: nuclei[0], nuclei, pins: [] }, pins: null, body };
}

/**
 * apoptotic body: a membrane-wrapped fragment of a cell that died by apoptosis, holding condensed
 * chromatin (`chromatin` pieces, 0 to 2) and, with `virion`, a finished virion (apoptosis stops new
 * virus; it does not dismantle finished ones). entity: the dead cell's (its tone); lw: its membrane.
 */
export function apoptoticBody(p, { x, y, r = 12, entity = 'healthy', emph = 'subject', seed = 1, chromatin = 1, virion: vir = false, lw = 1.6, opacity } = {}) {
  const q = rng(seed * 31 + 3), ph = q() * 6;
  const t = tone(entity, emph), grp = wrap(p, opacity, 'fk-fragment');
  const R = (a) => r * (1 + 0.06 * Math.sin(3 * a + ph));
  const body = cellBody(grp, blobD(x, y, R), t, { size: 2 * r, lw });
  for (let i = 0; i < chromatin; i++) {
    const [cx, cy] = polar(x, y, chromatin > 1 ? r * 0.3 : r * 0.08, ph * 60 + i * 140);
    solid(grp, circleD(cx, cy, r * (chromatin > 1 ? 0.24 : 0.32)), 'cond', { size: r * 0.6, e: 1.4 });
  }
  if (vir) {
    const [vx, vy] = polar(x, y, r * 0.48, ph * 60 + 200), vr = Math.max(2.6, r * 0.2);
    solid(grp, polyD(Array.from({ length: 6 }, (_, i) => polar(vx, vy, vr, i * 60 + 30)), true), 'virus', { size: 2 * vr, e: 1 });
  }
  return { grp, x, y, r, edge: radialEdge(x, y, R), at: {}, body };
}

/**
 * macrophage: a large cell with a ruffled outline, a kidney-shaped nucleus and vacuoles.
 * kind 'm1' (the coral macrophage) | 'tam' (tumour-associated, old rose).
 * engulfed: a dead cell inside, as an apoptotic body in a phagosome (a pale vacuole ringed in the
 *   macrophage's line). true: a large one (two pieces of chromatin) beside a nucleus pushed aside; { deg, size = 0.14, entity,
 *   seed }: a small one (radius size × r) at half the radius along deg, beside the usual nucleus and
 *   vacuoles; entity: the dead cell's (default 'healthy'). Returned as `engulfed` (its group), so a
 *   figure can fade it in.
 */
export function macrophage(p, { x, y, r = 30, kind = 'm1', seed = 2, engulfed = false, emph = 'context', lw = null, nucleus: nucO = null, opacity } = {}) {
  const q = rng(seed * 131 + 7), ph = q() * 6, isTam = kind === 'tam';
  // the fighting macrophage is ruffled all round; the tumour-associated one is smoother and drawn out,
  // with more vacuoles (the repair end of the macrophage's range)
  const ell = (a) => 1 / Math.sqrt(Math.pow(Math.cos(a - ph) / 1.16, 2) + Math.pow(Math.sin(a - ph) / 0.86, 2));
  const R = isTam ? (a) => r * ell(a) * (1 + 0.06 * Math.sin(3 * a + ph) + 0.035 * Math.sin(5 * a + ph * 2))
    : (a) => r * (1 + 0.15 * Math.sin(4 * a + ph) + 0.07 * Math.sin(7 * a + ph * 2));
  const t = tone(isTam ? 'tam' : 'macrophage', emph), grp = wrap(p, opacity, isTam ? 'fk-tam' : 'fk-macrophage');
  const body = cellBody(grp, blobD(x, y, R, { n: 60 }), t, { size: 2 * r, ...edgeOf(lw, 1.8) });
  const at = {};
  const eat = engulfed ? (engulfed === true ? {} : engulfed) : null;
  const large = eat && eat.deg == null;
  const N = nucOpt(nucO, large ? [x - r * 0.38, y - r * 0.2] : [x - r * 0.12, y + r * 0.1], r, t), [nx, ny] = N.c;
  at.nucleus = N.c;
  if (large) nucleus(grp, blobD(nx, ny, (a) => r * 0.26 * N.k * (1 + 0.28 * Math.cos(2 * a + 0.6))), N.t, r * 0.4 * N.k);
  else {
    nucleus(grp, blobD(nx, ny, (a) => r * 0.38 * N.k * (1 + 0.26 * Math.cos(2 * a))), N.t, r * 0.6 * N.k);
    const vac = isTam ? [[0.4, -0.44], [0.12, -0.42], [-0.16, -0.4], [0.52, 0.18], [0.36, 0.44]] : [0, 1, 2].map((i) => [0.38 - i * 0.28, -(0.46 - i * 0.08)]);
    for (const [u, v] of vac) solid(grp, circleD(x + r * u, y + r * v, r * 0.11), { lit: mix(t.nuc, INK.white, 0.2), sh: t.nuc }, { size: r * 0.22, e: 1.2 });
  }
  let eaten = null;
  if (eat) {
    const [ex, ey] = large ? [x + r * 0.16, y + r * 0.1] : polar(x, y, r * 0.5, eat.deg);
    const fr = large ? r * 0.3 : r * (eat.size ?? 0.14);
    eaten = g(grp, { class: 'fk-phagosome' });
    el('circle', { cx: ex, cy: ey, r: fr * 1.22, fill: mix(t.lit, INK.white, 0.35), stroke: t.line, 'stroke-width': 1.1 }, eaten);
    apoptoticBody(eaten, { x: ex, y: ey, r: fr, entity: eat.entity || 'healthy', seed: eat.seed ?? 9, chromatin: large ? 2 : 1, lw: Math.min(1.6, Math.max(0.8, fr * 0.2)), emph: emph === 'subject' ? 'context' : 'faint' });
    at.engulfed = [ex, ey];
  }
  return { grp, x, y, r, edge: radialEdge(x, y, R), at, engulfed: eaten, body };
}
/** tumour-associated macrophage: macrophage({ kind: 'tam' }) */
export const tam = (p, o = {}) => macrophage(p, { ...o, kind: 'tam' });

/** MDSC (myeloid-derived suppressor cell): a small round myeloid cell with a horseshoe nucleus, olive */
export function mdsc(p, { x, y, r = 16, emph = 'context', lw = null, opacity } = {}) {
  const t = tone('mdsc', emph), grp = wrap(p, opacity, 'fk-mdsc');
  const body = cellBody(grp, circleD(x, y, r), t, { size: 2 * r, ...edgeOf(lw, Math.max(1.6, r * 0.12)) });
  const a = r * 0.42;
  el('path', { d: `M${fx(x - a)},${fx(y + a * 0.45)}C${fx(x - a)},${fx(y - a * 1.15)} ${fx(x + a)},${fx(y - a * 1.15)} ${fx(x + a)},${fx(y + a * 0.45)}`, fill: 'none', stroke: t.nuc, 'stroke-width': r * 0.3, 'stroke-linecap': 'round' }, grp);
  return { grp, x, y, r, edge: radialEdge(x, y, () => r), at: { nucleus: [x, y - a * 0.4] }, body };
}

/** dendritic cell: a star of processes round a small body and nucleus, English green. state 'mature' (long thin
 *  processes) | 'immature' (short thick ones, vacuoles); pins, on a mature cell: true (MHC class II with a
 *  foreign peptide and B7, in turn round the cell) | 'b7' (the B7 pins alone, where true puts them) |
 *  'mhc2' (the MHC class II pins alone); foreign 'circle' | 'square': the peptide's head (mhcPin's shape) */
export function dendritic(p, { x, y, r = 15, arms = 5, seed = 3, state = 'mature', pins = false, foreign = 'circle', emph = 'context', lw = null, nucleus: nucO = null, opacity } = {}) {
  const ph = rng(seed * 977 + 1)() * 2, imm = state === 'immature';
  // mature: long thin processes; immature: short thick ones round a fuller body that is still eating
  const R = imm ? (a) => r * (1 + 0.42 * Math.pow((Math.cos(arms * (a + ph)) + 1) / 2, 2.2))
    : (a) => r * (0.7 + 1.3 * Math.pow((Math.cos(arms * (a + ph)) + 1) / 2, 6));
  const t = tone('dc', emph), grp = wrap(p, opacity, imm ? 'fk-dc fk-dc-immature' : 'fk-dc');
  const body = cellBody(grp, blobD(x, y, R, { n: 120 }), t, { size: 1.4 * r, ...edgeOf(lw, 1.6) });
  const N = nucOpt(nucO, [x, y], r, t);
  nucleus(grp, circleD(N.c[0], N.c[1], r * N.frac(0.42)), N.t, r * 0.8 * N.k);
  if (imm) for (const [u, v] of [[0.52, -0.42], [-0.6, 0.18], [0.2, 0.62]]) solid(grp, circleD(x + u * r, y + v * r, r * 0.13), { lit: mix(t.nuc, INK.white, 0.3), sh: mix(t.nuc, INK.white, 0.1) }, { size: r * 0.26, e: 1.1 });
  const edge = radialEdge(x, y, R);
  const tipA = Array.from({ length: arms }, (_, i) => -ph + (i * 2 * Math.PI) / arms);
  // a mature cell displays what it collected (MHC II pins with foreign peptide) and B7, its co-stimulation
  let pinGrp = null;
  const at = { nucleus: N.c, tips: tipA.map((a) => polar(x, y, R(a), a / D2R)), pins: [] };
  if (pins && !imm) {
    pinGrp = g(grp, { class: 'fk-pins' });
    const len = Math.max(3, r * 0.2), pr = Math.max(1.8, r * 0.12);
    tipA.forEach((a, i) => {
      if (pins === (i % 2 ? 'mhc2' : 'b7')) return;   // one kind alone: the other's places stay empty
      const mid = (a + Math.PI / arms) / D2R;
      const [px, py, n] = edge(mid, 0.4);
      at.pins.push((i % 2 ? b7Pin(pinGrp, { x: px, y: py, ang: n, len, r: pr }) : mhcPin(pinGrp, { x: px, y: py, ang: n, len, r: pr, role: 'hot', shape: foreign })).tip);
    });
  }
  return { grp, x, y, r, edge, at, pins: pinGrp, body };
}

/** fibroblast: a spindle with an elongated nucleus. ang (deg) is its long axis; emph 'subject' for a
 *  cancer-associated fibroblast building a barrier, 'context' elsewhere. */
export function fibroblast(p, { x, y, len = 56, w = 11, ang = 0, emph = 'context', lw = null, opacity } = {}) {
  const t = tone('fibroblast', emph), grp = wrap(p, opacity, 'fk-fibroblast');
  const ca = Math.cos(ang * D2R), sa = Math.sin(ang * D2R), L = len / 2, W = w / 2;
  const P2 = (u, v) => `${fx(x + u * ca - v * sa)},${fx(y + u * sa + v * ca)}`;
  const d = `M${P2(-L, 0)}Q${P2(-L * 0.3, -W * 1.5)} ${P2(0, -W)}Q${P2(L * 0.3, -W * 0.5)} ${P2(L, 0)}Q${P2(L * 0.3, W * 1.4)} ${P2(0, W)}Q${P2(-L * 0.35, W * 0.6)} ${P2(-L, 0)}Z`;
  const body = cellBody(grp, d, t, { size: w, ...edgeOf(lw, emph === 'subject' ? 1.6 : 1.2) });
  el('ellipse', { cx: x, cy: y, rx: L * 0.33, ry: W * 0.42, transform: `rotate(${fx(ang)} ${fx(x)} ${fx(y)})`, fill: t.nuc }, grp);
  // edge: the spindle taken as an ellipse of semi-axes L and W along its axis
  const edge = (deg, out = 0) => {
    const a = (deg - ang) * D2R, u = L * Math.cos(a), v = W * Math.sin(a);
    const n = Math.atan2(Math.sin(a) / W, Math.cos(a) / L) + ang * D2R;
    return [x + u * ca - v * sa + Math.cos(n) * out, y + u * sa + v * ca + Math.sin(n) * out, n / D2R];
  };
  return { grp, x, y, r: L, edge, at: { nucleus: [x, y], ends: [[x - L * ca, y - L * sa], [x + L * ca, y + L * sa]] }, body };
}

/**
 * cortical thymic epithelial cell: a branched cell whose long processes hold thymocytes, with MHC
 * pins (self peptides) along its membrane. arms: number of processes; ang: the first one (deg).
 * pins: true (every other outline sample) | false | [{ deg, role, len, r, shape }] (shape: mhcPin's).
 */
export function corticalEpi(p, { x, y, r = 40, reach = 58, arms = 4, ang = -20, pins = true, emph = 'subject', lw = null, opacity } = {}) {
  const A0 = ang * D2R;
  const R = (t) => r + reach * Math.pow((Math.cos(arms * (t - A0)) + 1) / 2, 3.4);
  const t = tone('healthy', emph), grp = wrap(p, opacity, 'fk-ctec');
  const body = cellBody(grp, blobD(x, y, R, { n: 160, smooth: false }), t, { size: 2.4 * r, ...edgeOf(lw, 3.4) });
  solid(grp, ellipseD(x - 4, y + 4, r * 0.55, r * 0.45), { lit: t.nuc, sh: t.nucSh }, { size: r * 0.9, line: t.line, lw: 1.2 });
  const edge = radialEdge(x, y, R);
  if (pins) {
    const list = pins === true ? Array.from({ length: 22 }, (_, i) => ({ deg: (i * 360) / 22 + 4 })) : pins;
    for (const pn of list) { const [px, py, n] = edge(pn.deg, 1.5); mhcPin(grp, { x: px, y: py, ang: n, len: pn.len ?? 5, role: pn.role ?? 'pep', r: pn.r ?? 2.6, shape: pn.shape }); }
  }
  return { grp, x, y, r, edge, at: { nucleus: [x - 4, y + 4], tips: Array.from({ length: arms }, (_, i) => edge(ang + (i * 360) / arms)) }, body };
}

/**
 * medullary thymic epithelial cell: an oval cell whose nucleus carries AIRE on its chromatin (dark
 * marks), which switches on genes of other organs; their peptides stand on MHC pins round its membrane.
 * pins: [{ deg, role: 'pep' | 'hot', len, r, shape }] (shape: mhcPin's); aire: false draws the nucleus without AIRE.
 * → also `aire` (the AIRE marks' group), `pins` (the pins' group) and `pinList` (one group per pin, in order).
 */
export function medullaryEpi(p, { x, y, rx = 118, ry = 82, aire = true, aireR = 5.2, pins = [], emph = 'subject', lw = null, opacity } = {}) {
  const t = tone('healthy', emph), grp = wrap(p, opacity, 'fk-mtec');
  const body = cellBody(grp, ellipseD(x, y, rx, ry), t, { size: 2 * ry, ...edgeOf(lw, 3.6) });
  const nx = x - rx * 0.15, ny = y + ry * 0.17, nr = [rx * 0.34, ry * 0.37];
  solid(grp, ellipseD(nx, ny, nr[0], nr[1]), { lit: t.nuc, sh: t.nucSh }, { size: nr[1] * 2, line: t.line, lw: 1.2 });
  const sq = Math.min(1, (nr[1] * 0.9) / 14);   // the chromatin line stays inside a small nucleus
  el('path', { d: `M${fx(nx - nr[0] * 0.75)},${fx(ny + 4 * sq)}c${fx(nr[0] * 0.25)},${fx(-14 * sq)} ${fx(nr[0] * 0.45)},${fx(10 * sq)} ${fx(nr[0] * 0.75)},${fx(-2 * sq)}s${fx(nr[0] * 0.5)},${fx(-12 * sq)} ${fx(nr[0] * 0.75)},${fx(2 * sq)}`, fill: 'none', stroke: t.line, 'stroke-width': 1.6 }, grp);
  const aireAt = [[-0.4, -0.04], [0.15, -0.17], [0.6, -0.13]].map(([u, v]) => [nx + u * nr[0], ny + v * nr[1]]);
  // AIRE and the pins in their own groups (returned as `aire` and `pins`), so a figure can switch AIRE
  // off by fading them instead of drawing a twin cell
  const aireGrp = aire ? g(grp, { class: 'fk-aire' }) : null;
  if (aire) for (const [ax, ay] of aireAt) solid(aireGrp, circleD(ax, ay, aireR), 'cond', { size: 2 * aireR });
  const edge = (deg, out = 0) => {
    const a = deg * D2R, px = x + rx * Math.cos(a), py = y + ry * Math.sin(a);
    const n = Math.atan2(Math.sin(a) / ry, Math.cos(a) / rx), m = [Math.cos(n), Math.sin(n)];
    return [px + m[0] * out, py + m[1] * out, n / D2R];
  };
  const pinTips = [], pinGrp = g(grp, { class: 'fk-pins' });
  const pinList = pins.map((pn) => { const [px, py, n] = edge(pn.deg, 1.5); const len = pn.len ?? 12, r0 = pn.r ?? 5.6; const m = mhcPin(pinGrp, { x: px, y: py, ang: n, len, role: pn.role ?? 'pep', r: r0, shape: pn.shape }); pinTips.push(polar(px, py, len + 2 * r0, n)); return m.grp; });
  return { grp, x, y, r: ry, edge, aire: aireGrp, pins: pinGrp, pinList, at: { nucleus: [nx, ny], aire: aireAt, pins: pinTips }, body };
}

/**
 * blood vessel in cross-section: a wall of flattened endothelial cells round a lumen with red blood
 * cells (discs drawn as two flat zones: the rim and the paler, thinner centre).
 */
export function vessel(p, { x, y, rx = 46, ry = 36, wall = 11, rbc = 3, seed = 4, emph = 'context', opacity } = {}) {
  const e = tone('endothelium', emph), b = tone('rbc', emph === 'faint' ? 'context' : 'subject'), grp = wrap(p, opacity, 'fk-vessel');
  const lx = rx - wall, ly = ry - wall;
  const ring = ellipseD(x, y, rx, ry) + ellipseD(x, y, lx, ly);
  solid(grp, ring, e, { size: wall * 2, evenodd: true });
  el('path', { d: ellipseD(x, y, rx, ry), fill: 'none', stroke: e.line, 'stroke-width': 1.6 }, grp);
  el('path', { d: ellipseD(x, y, lx, ly), fill: mix(e.wash, INK.paper, 0.4), stroke: e.line, 'stroke-width': 1.1 }, grp);
  // junctions between endothelial cells, and their flattened nuclei
  for (let i = 0; i < 5; i++) {
    const a = i * 1.2566 + 0.3, a2 = a + 0.63;
    el('line', { x1: x + Math.cos(a) * lx, y1: y + Math.sin(a) * ly, x2: x + Math.cos(a) * rx, y2: y + Math.sin(a) * ry, stroke: e.line, 'stroke-width': 1.1 }, grp);
    const mx = x + Math.cos(a2) * (lx + wall / 2), my = y + Math.sin(a2) * (ly + wall / 2);
    el('ellipse', { cx: mx, cy: my, rx: wall * 0.62, ry: wall * 0.22, transform: `rotate(${fx(Math.atan2(Math.sin(a2) * rx, Math.cos(a2) * ry) / D2R + 90)} ${fx(mx)} ${fx(my)})`, fill: e.nuc }, grp);
  }
  const q = rng(seed * 37 + 5), cells = [];
  const rr = Math.min(lx, ly) * 0.34;
  const spots = [[-0.42, -0.22], [0.36, 0.18], [-0.05, 0.4], [0.3, -0.38], [-0.5, 0.3]];
  for (let i = 0; i < Math.min(rbc, spots.length); i++) {
    const cx = x + spots[i][0] * lx, cy = y + spots[i][1] * ly, tilt = (q() - 0.5) * 60;
    const c = g(grp, { transform: `rotate(${fx(tilt)} ${fx(cx)} ${fx(cy)})` });
    solid(c, ellipseD(cx, cy, rr, rr * 0.66), { lit: b.lit, sh: b.sh }, { size: rr, line: b.line, lw: 1, rot: tilt });
    el('path', { d: ellipseD(cx + rr * 0.06, cy + rr * 0.05, rr * 0.46, rr * 0.26), fill: mix(b.lit, INK.white, 0.28) }, c);
    cells.push([cx, cy]);
  }
  const edge = (deg, out = 0) => { const a = deg * D2R; const n = Math.atan2(Math.sin(a) / ry, Math.cos(a) / rx); return [x + rx * Math.cos(a) + Math.cos(n) * out, y + ry * Math.sin(a) + Math.sin(n) * out, n / D2R]; };
  return { grp, x, y, r: ry, edge, at: { lumen: [x, y], rbc: cells, wall: [x, y - ry + wall / 2] } };
}
