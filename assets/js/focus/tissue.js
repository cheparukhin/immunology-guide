//# allFunctionsCalledOnLoad
// Focus kit · tissue: what cells stand in and move through, at cell scale and in a lens.
//   grounds     tissueGround (a tumour's, stroma, healthy tissue, blood: quiet tints a scene is set on), boneMarrow,
//               thymusLobule
//   the tumour  tumourNest (cancer cells packed cell to cell on their own tint, with places kept for a figure's own
//               cells), collagenBand and collagenWall (woven wavy fibres with fibroblasts in them: a wall round a nest,
//               whole or opened, and the same band drawn large in a lens)
//   vessels     vesselWall (a wall of endothelial cells in close-up, whose junctions open), squeezingCell (a cell
//               on its way through one), capillary, venule, arteriole, arterySection, sprout, lymphCapillary
//   the nucleus nuclearEnvelope (two membranes and their pores, edge on), nucleusWindow (a nucleus cut open: its
//               chromatin, and DNA with a gene on it)
//   a vaccine   lipidNanoparticle, a ball of lipid cut open on its mRNA, and its parts out of it: mrnaRope and mrnaThread
//               (a strand through given points, a loose one), lipidHeads
// A region is given in one of three ways, everywhere: `pts` (a closed outline, [[x, y], ...]); a box `{ x, y, w, h,
// rx }`; or a round `{ cx, cy, r }` (or `rx, ry`), uneven by `wobble`, or exactly `R(a)`: its radius in px at angle a
// (radians).
// All fills that carry a scene are ground (`fk-ground`): names and cells may sit on them. Flat fills and strokes only,
// so that a crowd's canvas (sprites.js) can paint any of it as its ground.
import { el, g, fx, D2R, polyD, polar, rng, uid, spline as curve } from './svg.js';
import { INK, PAPER, CELL, MOL, GRANULE, COLLAGEN, BLOOD, FIBRO, GROUND, MUSCLE, ROLE, tone, cellSet, quiet, nucleusOf, inkAt, innerInk, washOf, heroOf, mix, emphOf, emphOpacity, groundAt } from './tokens.js';
import * as I from './ink.js';
import { RULES, cellLevel, solid, cellBody } from './glyphs.js';
import { cancerCell, fibroblast, redBloodCell, redMix, cellParts as Parts } from './cells.js';
import { vesselAlong } from './places.js';
import { DNA, dnaHelix, dnaRibbon, dnaSegment, segmentTone } from './dna.js';

const TAU = Math.PI * 2, LX = I.LIGHT[0], LY = I.LIGHT[1];
const ground = (o) => ({ ...o, class: 'fk-ground', 'data-fk-ground': '' });
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const smooth = (t) => t * t * (3 - 2 * t), seg = (v, a, b) => clamp((v - a) / (b - a), 0, 1), lerp = (a, b, t) => a + (b - a) * t;
const circ = (x, y, r) => `M${fx(x - r)},${fx(y)}a${fx(r)},${fx(r)} 0 1 0 ${fx(2 * r)},0a${fx(r)},${fx(r)} 0 1 0 ${fx(-2 * r)},0Z`;
const ptsD = (pts, closed = true, t = 0.5) => I.toD(I.spline(pts, closed, t), 1);
const wrap = (p, opacity, cls) => { const o = emphOpacity(null, opacity); return g(p, { ...(o != null && o < 1 ? { opacity: o } : {}), class: cls }); };
/** the pen's ink as a copy laid under a shape and moved away from the light by t */
const away = (t) => `translate(${fx(-LX * t)},${fx(-LY * t)})`;
/** corner cutting: a polygon's corners rounded, n times */
function chaikin(pts, n = 2, closed = true) {
  let P = pts;
  for (let k = 0; k < n; k++) {
    const out = [], m = P.length;
    for (let i = 0; i < (closed ? m : m - 1); i++) { const a = P[i], b = P[(i + 1) % m]; out.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); }
    P = closed ? out : [P[0], ...out, P[m - 1]];
  }
  return P;
}
/** a polyline with no two points more than `step` apart */
function denser(P, step, closed = false) {
  const out = [], n = P.length, m = closed ? n : n - 1;
  for (let i = 0; i < m; i++) { const a = P[i], b = P[(i + 1) % n], k = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); for (let j = 0; j < k; j++) out.push([a[0] + ((b[0] - a[0]) * j) / k, a[1] + ((b[1] - a[1]) * j) / k]); }
  if (!closed) out.push([P[n - 1][0], P[n - 1][1]]);
  return out;
}

// ------------------------------------------------------------------ regions
/** the nearest point of a closed polygon to (x, y): { d, x, y } */
function nearest(P, x, y) {
  let m = Infinity, mx = x, my = y, a = P[P.length - 1];
  for (const b of P) {
    const vx = b[0] - a[0], vy = b[1] - a[1]; let t = ((x - a[0]) * vx + (y - a[1]) * vy) / (vx * vx + vy * vy || 1e-9); t = t < 0 ? 0 : t > 1 ? 1 : t;
    const qx = a[0] + vx * t, qy = a[1] + vy * t, d = (x - qx) * (x - qx) + (y - qy) * (y - qy);
    if (d < m) { m = d; mx = qx; my = qy; }
    a = b;
  }
  return { d: Math.hypot(x - mx, y - my), x: mx, y: my };
}
/** a closed outline moved d px along its outward normals (negative: inward) */
function grown(P, d) {
  const n = P.length, sign = I.polyArea(P) >= 0 ? 1 : -1;
  return P.map((q, i) => { const a = P[(i - 1 + n) % n], b = P[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [q[0] + ((b[1] - a[1]) / l) * d * sign, q[1] - ((b[0] - a[0]) / l) * d * sign]; });
}
/**
 * A region from a figure's options (see the header): → { pts, d, box, cx, cy, inside(x, y, m = 0), rim(deg) }.
 * pts: the outline as a polygon, not repeating its first point; inside: the point lies at least m px within it;
 * rim(deg) → [x, y, normalDeg]: where the ray from its centre at screen angle deg leaves it.
 */
function regionOf({ pts = null, x, y, w, h, rx = 0, cx, cy, r, ry, R = null, wobble = 0.04, seed = 1 }) {
  let P;
  if (pts) P = (pts.pts || pts).map((q) => [q[0], q[1]]);
  else if (w != null) {
    const rr = Math.max(0, Math.min(rx, w / 2, h / 2));
    P = [];
    const corner = (ox, oy, a0) => { if (!rr) { P.push([ox, oy]); return; } for (let i = 0; i <= 6; i++) { const a = (a0 + i * 15) * D2R; P.push([ox + Math.cos(a) * rr, oy + Math.sin(a) * rr]); } };
    corner(x + w - rr, y + rr, -90); corner(x + w - rr, y + h - rr, 0); corner(x + rr, y + h - rr, 90); corner(x + rr, y + rr, 180);
  } else {
    const a = w == null && rx ? rx : r, b = ry ?? r ?? a, q = rng(seed * 61 + 3), p1 = q() * TAU, p2 = q() * TAU;
    const rf = R || ((t) => (1 / Math.sqrt((Math.cos(t) / a) ** 2 + (Math.sin(t) / b) ** 2)) * (1 + wobble * Math.sin(3 * t + p1) + wobble * 0.65 * Math.sin(5 * t + p2)));
    P = Array.from({ length: 96 }, (_, i) => { const t = (i / 96) * TAU, rr = rf(t); return [cx + Math.cos(t) * rr, cy + Math.sin(t) * rr]; });
  }
  if (P.length > 1 && Math.hypot(P[0][0] - P[P.length - 1][0], P[0][1] - P[P.length - 1][1]) < 1e-6) P.pop();
  const box = I.polyBox(P), mx = cx ?? (box[0] + box[2]) / 2, my = cy ?? (box[1] + box[3]) / 2;
  return {
    pts: P, d: polyD(P, true), box, cx: mx, cy: my,
    inside: (px, py, m = 0) => (m > 0 ? I.inset(P, px, py, m) : I.inPoly(P, px, py)),
    rim: (deg) => { const hit = I.rayHit(P, mx, my, deg * D2R); return [hit.x, hit.y, Math.atan2(hit.ny, hit.nx) / D2R]; },
  };
}

// ------------------------------------------------------------------ packing
/**
 * Round cells of about radius `cell` packed into a region: a loose lattice, the gaps along the rim filled with
 * smaller ones, then eased apart until each touches its neighbours. pinned: [{ x, y, r }] places that are kept as
 * given (the others make room for them). → [{ x, y, r, pin }]
 */
function pack(reg, { cell, seed = 1, vary = 0.16, pinned = [] }) {
  const q = rng(seed * 97 + 5), [bx0, by0, bx1, by1] = reg.box, out = pinned.map((s) => ({ x: s.x, y: s.y, r: s.r ?? cell, pin: s }));
  const pitch = cell * 1.9, rot = q() * TAU, cr = Math.cos(rot), sr = Math.sin(rot), mx = (bx0 + bx1) / 2, my = (by0 + by1) / 2, span = Math.ceil(Math.hypot(bx1 - bx0, by1 - by0) / 2 / pitch) + 1;
  // a grid of buckets, so that a cell is tested against its neighbours only
  const size = 2.2 * Math.max(cell, ...out.map((o) => o.r)), G = buckets(size);
  out.forEach(G.add);
  const free = (x, y, r, k) => { let ok = true; G.near(x, y, (o) => { if (ok && Math.hypot(o.x - x, o.y - y) < (o.r + r) * k) ok = false; }); return ok; };
  const put = (o) => { out.push(o); G.add(o); };
  for (let j = -span; j <= span; j++) for (let i = -span; i <= span; i++) {
    const u = (i + (j & 1) * 0.5) * pitch + (q() - 0.5) * pitch * 0.2, v = j * pitch * 0.866 + (q() - 0.5) * pitch * 0.2, r = cell * (1 - vary / 2 + q() * vary);
    const x = mx + u * cr - v * sr, y = my + u * sr + v * cr;
    if (reg.inside(x, y, r * 0.9) && free(x, y, r, 0.86)) put({ x, y, r });
  }
  // the rim, which a lattice leaves ragged: smaller cells wherever one still fits
  for (let k = 0, tries = Math.min(3000, out.length * 30 + 200); k < tries; k++) {
    const x = bx0 + q() * (bx1 - bx0), y = by0 + q() * (by1 - by0), r = cell * (0.74 + q() * 0.2);
    if (free(x, y, r, 0.92) && reg.inside(x, y, r * 0.9)) put({ x, y, r });
  }
  // a region too small for the lattice still holds one cell
  if (!out.length) { const r = Math.min(cell, Math.max(2, nearest(reg.pts, reg.cx, reg.cy).d)); out.push({ x: reg.cx, y: reg.cy, r }); }
  for (let it = 0; it < 10; it++) {
    const B = buckets(size);
    out.forEach(B.add);
    for (const a of out) B.near(a.x, a.y, (b) => {
      if (b === a || (a.pin && b.pin)) return;
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6, want = (a.r + b.r) * 0.94;
      if (d >= want) return;
      // each pair is met from both sides, so each meeting moves the two by half of what parts them
      const push = ((want - d) / d) * 0.5, ka = a.pin ? 0 : b.pin ? 1 : 0.5, kb = b.pin ? 0 : a.pin ? 1 : 0.5;
      a.x -= dx * push * ka; a.y -= dy * push * ka; b.x += dx * push * kb; b.y += dy * push * kb;
    });
    for (const o of out) {
      if (o.pin) continue;
      for (let k = 0; k < 6 && !reg.inside(o.x, o.y, o.r * 0.9); k++) { const n = nearest(reg.pts, o.x, o.y), l = Math.hypot(reg.cx - o.x, reg.cy - o.y) || 1; if (I.inPoly(reg.pts, o.x, o.y)) { o.x += ((o.x - n.x) / (n.d || 1)) * 1.2; o.y += ((o.y - n.y) / (n.d || 1)) * 1.2; } else { o.x += ((reg.cx - o.x) / l) * 2; o.y += ((reg.cy - o.y) / l) * 2; } }
    }
  }
  return out;
}
/** points in square buckets `size` wide: add(o) files { x, y }; near(x, y, fn) calls fn on all in the nine buckets about a point */
function buckets(size) {
  const m = new Map(), k = (i, j) => i * 73856093 + j * 19349663;
  return {
    add(o) { const key = k(Math.floor(o.x / size), Math.floor(o.y / size)), b = m.get(key); if (b) b.push(o); else m.set(key, [o]); },
    near(x, y, fn) { const ci = Math.floor(x / size), cj = Math.floor(y / size); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const b = m.get(k(ci + i, cj + j)); if (b) for (const o of b) fn(o); } },
  };
}
/**
 * pressing(list, reg, grow, gap) → flatOf(i): where cell i of a packing is pressed flat, against each neighbour near
 * enough to touch (the line between the two, nearer the smaller one) and against the region's edge, as
 * [{ ang (deg), d (px from its centre) }], which is the cells' own `flat` option. A cell is drawn out to grow × its
 * radius where nothing stops it; gap: the space left between two cells.
 */
function pressing(list, reg, grow, gap) {
  const rmax = list.reduce((m, o) => Math.max(m, o.r), 0), B = buckets((grow * 1.02 * rmax + gap) * 2 + 1);
  list.forEach(B.add);
  return (i) => {
    const a = list[i], R = a.r * grow, out = [];
    B.near(a.x, a.y, (b) => {
      if (b === a) return;
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), lim = (d * a.r) / (a.r + b.r) - gap / 2;
      if (lim < R * 1.02) out.push({ ang: Math.atan2(dy, dx) / D2R, d: Math.max(a.r * 0.5, lim) });
    });
    if (reg) { const n = nearest(reg.pts, a.x, a.y); if (n.d < R * 1.02 && I.inPoly(reg.pts, a.x, a.y)) out.push({ ang: Math.atan2(n.y - a.y, n.x - a.x) / D2R, d: Math.max(a.r * 0.5, n.d) }); }
    return out;
  };
}
/** a radius function stopped at lines, as cells.js stops a cell's: flat = [{ ang (deg), d }] */
const stopped = (rf, flat) => (t) => { let r = rf(t); for (const f of flat) { const c = Math.cos(t - f.ang * D2R); if (c > 0.05) { const lim = f.d / c; if (lim < r) r = lim + (r - lim) * 0.05; } } return r; };

// ------------------------------------------------------------------ grounds
/**
 * tissueGround(p, { kind: 'tumour' | 'stroma' | 'healthy' | 'blood' | 'marrow', texture = true, cell = 30, emph = 'context', seed = 1, fill, ...region })
 * A quiet ground for a scene, tone on tone, that names and cells may sit on:
 *   tumour   the pale plum a nest stands on (tumourNest() draws its own; this is the bare field)
 *   stroma   connective tissue: a warm tint with loose bundles of wavy collagen fibres in it
 *   healthy  body tissue: a sand tint with the walls of its packed cells and their nuclei, barely darker than it
 *   blood    a vessel's lumen (the tint vesselAlong() fills its own with); marrow: the tint of boneMarrow()'s space
 * texture: false leaves the tint alone. cell: the size of healthy tissue's cells, and the spacing of stroma's fibres.
 * `faint` pales it; fill overrides the tint.
 * → { grp, fill, pts, d, box, inside(x, y, m), rim(deg) }
 */
export function tissueGround(p, { kind = 'stroma', texture = true, cell = 30, emph = 'context', seed = 1, fill = null, ...shape } = {}) {
  if (kind === 'tumor') kind = 'tumour';
  if (!GROUND[kind]) throw new Error(`focus tissueGround: no kind "${kind}"`);
  const reg = regionOf({ seed, ...shape }), e = emphOf(emph), grp = g(p, { class: `fk-ground fk-tissue fk-tissue-${kind}`, 'data-fk-ground': '' });
  const tint = fill || groundAt(GROUND[kind], e);
  el('path', ground({ d: reg.d, fill: tint }), grp);
  if (texture && (kind === 'stroma' || kind === 'healthy')) {
    const id = uid(p, 'tg');
    el('path', { d: reg.d }, el('clipPath', { id }, grp));
    const tex = g(grp, { 'clip-path': `url(#${id})`, 'data-fk-ground': '' }), q = rng(seed * 41 + 9), [bx0, by0, bx1, by1] = reg.box;
    if (kind === 'stroma') {
      // loose fibres in bundles of two or three, each a long wave, lying one way with some spread: a paler layer
      // behind and a few nearer ones over it, never so dark that a name on them is hard to read
      const lay = q() * 180, n = Math.max(4, Math.round(((bx1 - bx0) * (by1 - by0)) / (cell * cell * 3.6)));
      const layer = ['', ''];
      for (let i = 0; i < n; i++) {
        const near = i % 3 === 0 ? 1 : 0, x0 = bx0 + ((i * 0.618 + q() * 0.2) % 1) * (bx1 - bx0), y0 = by0 + ((i + 0.2 + q() * 0.6) / n) * (by1 - by0), a = (lay + (q() - 0.5) * 46) * D2R, len = cell * (2.2 + q() * 2.4), wl = cell * (0.34 + q() * 0.2), am = cell * (0.07 + q() * 0.06), ph = q() * TAU, m = 2 + (q() < 0.4 ? 1 : 0);
        for (let j = 0; j < m; j++) {
          const pts = [], o = (j - (m - 1) / 2) * cell * 0.13, l0 = -len / 2 + q() * len * 0.2, l1 = len / 2 - q() * len * 0.2;
          for (let s = l0; s <= l1; s += 5) { const v = o + am * Math.sin(s / wl + ph + j * 0.5) + am * 0.6 * Math.sin(s / wl / 2.7 + ph * 2); pts.push([x0 + Math.cos(a) * s - Math.sin(a) * v, y0 + Math.sin(a) * s + Math.cos(a) * v]); }
          layer[near] += ptsD(pts, false);
        }
      }
      layer.forEach((d, i) => { if (d) el('path', { d, fill: 'none', stroke: groundAt(mix(tint, COLLAGEN.base, i ? 0.62 : 0.34), e), 'stroke-width': fx((i ? 1.6 : 1.3) * Math.sqrt(cell / 30)), 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'data-fk-ground': '' }, tex); });
    } else {
      // packed cells: each cell's wall where it meets its neighbours, and a small nucleus
      const cells = pack(regionOf({ pts: grown(reg.pts, cell * 0.7) }), { cell: cell / 2, seed, vary: 0.2 }), c = quiet(CELL.healthy.cyt, 0.5), flatOf = pressing(cells, null, 1.3, 0);
      let walls = '', nuclei = '';
      cells.forEach((o, i) => {
        const rf = stopped(() => o.r * 1.3, flatOf(i)), n = 14;
        walls += ptsD(Array.from({ length: n }, (_, k) => { const t = (k / n) * TAU + 0.2, rr = rf(t); return [o.x + Math.cos(t) * rr, o.y + Math.sin(t) * rr]; }), true, 0.4);
        nuclei += circ(o.x + (q() - 0.5) * o.r * 0.3, o.y + (q() - 0.5) * o.r * 0.3, o.r * 0.3);
      });
      el('path', { d: walls, fill: groundAt(mix(tint, c.base, 0.3), e), stroke: groundAt(mix(tint, c.deep, 0.55), e), 'stroke-width': 0.9, 'stroke-linejoin': 'round', 'data-fk-ground': '' }, tex);
      el('path', { d: nuclei, fill: groundAt(mix(tint, c.deep, 0.5), e), 'data-fk-ground': '' }, tex);
    }
  }
  return { grp, fill: tint, pts: reg.pts, d: reg.d, box: reg.box, inside: reg.inside, rim: reg.rim };
}

// ------------------------------------------------------------------ the tumour nest
/** the outline of a plainly irregular nucleus of radius r, as a radius function: a deep cleft, a bud and an uneven rim, by kind (0..2) */
function oddNucleus(r, kind, turn) {
  const bump = (t, a, w) => Math.exp(-Math.pow(Math.atan2(Math.sin(t - a), Math.cos(t - a)) / w, 2)), a = turn;
  return [
    (t) => r * (1.04 + 0.2 * Math.cos(2 * (t - a)) - 0.42 * bump(t, a + 1.35, 0.3) - 0.12 * bump(t, a - 1.9, 0.35) + 0.05 * Math.sin(5 * t)),   // drawn out and cleft
    (t) => r * (0.94 + 0.44 * bump(t, a, 0.5) - 0.24 * bump(t, a + 0.95, 0.26) - 0.2 * bump(t, a - 1, 0.24) + 0.08 * Math.sin(3 * t + a)),       // with a bud
    (t) => r * (1.02 + 0.15 * Math.cos(3 * (t - a)) - 0.26 * bump(t, a + 0.55, 0.24) - 0.22 * bump(t, a - 2.4, 0.28) + 0.09 * Math.cos(2 * (t - a))),   // three-cornered, notched
  ][kind % 3];
}
/** the chromosomes of a cell in division, gathered on the plate across its middle, and their spindle: → { rods, fibres } (path data); ang: the spindle's axis (radians) */
function plateOf(x, y, r, ang, q) {
  const ca = Math.cos(ang), sa = Math.sin(ang), P = (u, v) => [x + u * ca - v * sa, y + u * sa + v * ca], n = r < 14 ? 4 : r < 26 ? 6 : 8, half = r * 0.36, pole = r * 0.6;
  let rods = '', fibres = '';
  for (let i = 0; i < n; i++) {
    const v = ((i + 0.5) / n - 0.5) * 2 * half + (q() - 0.5) * half * 0.08, u = (q() - 0.5) * r * 0.06, len = r * (0.1 + q() * 0.045), wd = (half / n) * 1.12, tilt = (q() - 0.5) * 0.5;
    rods += ptsD(Array.from({ length: 8 }, (_, k) => { const a = (k / 8) * TAU, a1 = Math.cos(a) * len, b1 = Math.sin(a) * wd; return P(u + a1 * Math.cos(tilt) - b1 * Math.sin(tilt), v + a1 * Math.sin(tilt) + b1 * Math.cos(tilt)); }));
    if (r >= 18) for (const sg of [-1, 1]) fibres += I.toD(I.spline([P(sg * pole, 0), P(sg * pole * 0.55, v * 0.72), P(sg * len, v)], false, 0.5), 1);
  }
  return { rods, fibres };
}
/** a cancer cell's nucleus redrawn as its kind asks: irregular, or gone, with the chromosomes on the plate. The nucleus's handle goes on working on what is drawn. */
function nucleate(c, handle, emph) {
  const N = handle && handle.nucleus, host = N && N.grp;
  if (!host || c.kind === 'plain') return handle;
  const e = emphOf(emph), S = cellSet('cancer', heroOf(host)), cy = quiet(S.cyt, emph), cn = nucleusOf(S, emph, c.r), ink = inkAt(emph), q = rng(c.seed * 7 + 3), a = q() * TAU;
  if (c.kind === 'odd') {
    const lv = cellLevel(c.r), r = N.r, G = Parts.nucGeo(oddNucleus(r, c.seed, a), r, { lv, style: 'coarse', seed: c.seed + 2, n: 26, nucleoli: c.r >= 12 ? Parts.nucleoliOf(c.seed, c.r >= 24 ? 2 : 1) : [] });
    host.innerHTML = Parts.nucSvg(G, cn, ink, e, host, { cyt: cy });
  } else {
    const P = plateOf(0, 0, c.r * 0.92, a, q);
    host.setAttribute('transform', `translate(${fx(c.x)} ${fx(c.y)})`);
    host.innerHTML = `${P.fibres ? `<path d="${P.fibres}" fill="none" stroke="${mix(cy.core, cy.deep, 0.3)}" stroke-width="${fx(clamp(c.r * 0.024, 0.6, 1))}" stroke-linecap="round"/>` : ''}<path class="fk-chromosomes" d="${P.rods}" fill="${mix(cn.deep, cn.core, 0.6)}" stroke="${innerInk(cn, emph)}" stroke-width="0.6"/>`;
    handle.at.nucleus = [c.x, c.y];
  }
  return handle;
}
/**
 * tumourNest(p, { cell = 18, seed = 1, emph = 'context', draw = 'auto', ground = true, special = [], cells = null, grow = 1.3, gap = 1.2, cellOpts = {}, dividing, ...region })
 * A nest of cancer cells packed cell to cell, each pressed flat against its neighbours, on the tumour's own tint (which
 * it lays at every emphasis). As in a real tumour the cells are unlike: their nuclei differ in size by about a third,
 * one in seven or so is plainly irregular, and in a nest of a dozen or more one cell in twenty is dividing, its
 * chromosomes on the plate.
 *   cell     the cells' radius in px, about (they differ a little, and those that fill the rim are smaller)
 *   draw     'cells': every cell a kit cancerCell() (the default from cell 9 up); 'mass': the whole nest as three
 *            paths, bodies and nuclei (the default below that; a nest far off, or a crowd's ground); false: nothing
 *            but the tint, for a figure that draws the cells itself, or sets a canvas crowd on the places returned
 *   special  [{ x, y, r }] places kept for the figure's own cells (a dying cell, a macrophage, a T cell that got
 *            in): the nest packs round each and draws nothing there
 *   cells    [{ x, y, r }] the figure's own places for every cell, instead of a packing: each is then only pressed
 *            against its neighbours
 *   ground   false leaves the tint out; grow: how far past its packing radius a cell reaches where nothing presses
 *            on it, so that the cells close the spaces between them; gap: the space left between two cells;
 *            cellOpts: more options for each cancerCell()
 *   dividing how many cells are in division (by default one in twenty, from a dozen up; 0 for none)
 * → { grp, ground, cells, places, pts, d, box, inside(x, y, m), rim(deg) }
 *   cells    every cell as { x, y, r, seed, flat, nucleus, rim, kind, handle }: the first six are cancerCell()'s own options
 *            (F.cancerCell(p, { ...c, emph, state }) draws that cell again, or dying, in its place), `rim` is true
 *            for a cell on the nest's edge, `kind` 'plain' | 'odd' (an irregular nucleus) | 'dividing', `handle` what
 *            cancerCell() returned when the nest drew it
 *   nucleate(c, handle, emph): gives a cell a figure drew itself from cells[i] the nucleus of its kind, as the nest
 *            does its own (a 'plain' one is left as it is)
 *   places   the `special` places, each with its `flat`, to press the figure's own cell with (tCell, cancerCell,
 *            healthyCell and nkCell take it)
 */
export function tumourNest(p, { cell = 18, seed = 1, emph = 'context', draw = 'auto', ground: tinted = true, special = [], cells: given = null, grow = 1.3, gap = 1.2, cellOpts = {}, dividing = null, ...shape } = {}) {
  const reg = regionOf({ seed, ...shape }), e = emphOf(emph), grp = g(p, { class: 'fk-nest' });
  const gnd = tinted ? el('path', ground({ d: polyD(grown(reg.pts, 1.5), true), fill: groundAt(GROUND.tumour, e) }), grp) : null;
  const list = given ? given.map((c) => ({ x: c.x, y: c.y, r: c.r ?? cell })).concat(special.map((s) => ({ x: s.x, y: s.y, r: s.r ?? cell, pin: s }))) : pack(reg, { cell, seed, pinned: special });
  const mode = draw === 'auto' ? (cell >= 9 ? 'cells' : 'mass') : draw;
  const cells = [], places = [], host = mode === 'cells' ? g(grp) : null;
  const cy = quiet(CELL.cancer.cyt, emph), cn = nucleusOf(CELL.cancer, emph, cell), ink = inkAt(emph), q = rng(seed * 11 + 1), flatOf = pressing(list, given ? null : reg, grow, gap);
  let bodies = '', nuclei = '', plates = '';
  // each cell's kind: the dividing ones apart from one another and away from the rim, the irregular ones wherever they fall
  const free = list.map((o, i) => i).filter((i) => !list[i].pin), within = free.filter((i) => nearest(reg.pts, list[i].x, list[i].y).d > cell * 1.6), deep = within.length ? within : free, nDiv = dividing ?? (free.length >= 12 ? Math.max(1, Math.round(free.length / 20)) : 0);
  const kinds = new Map(Array.from({ length: Math.min(nDiv, deep.length) }, (_, j) => [deep[Math.floor(((j + 0.35 + 0.3 * ((seed * 0.618) % 1)) / nDiv) * deep.length)], 'dividing']));
  for (let j = 3 + (seed % 3); j < free.length; j += 6 + (j % 3)) if (!kinds.has(free[j])) kinds.set(free[j], 'odd');
  if (free.length > 3 && ![...kinds.values()].includes('odd')) kinds.set(free[free.length >> 1], 'odd');
  // sizes: a spread of about a third either way, dealt so that neighbours differ
  const kOf = (i) => 0.74 + 0.62 * ((i * 0.618 + seed * 0.37) % 1);
  list.forEach((o, i) => {
    const R = o.r * grow, pressed = flatOf(i), flat = pressed.length ? pressed : null;
    if (o.pin) { places.push({ ...o.pin, x: o.x, y: o.y, r: o.r, flat }); return; }
    // no nucleus so large that it would touch the cell's pressed faces
    const room = Math.min(R, ...pressed.map((q1) => q1.d)), kind = kinds.get(i) || 'plain', k = Math.min((1.16 / grow) * (kind === 'odd' ? 0.95 + 0.2 * (i % 2) : kOf(i)), (room * 0.72) / (R * 0.46));
    const c = { x: o.x, y: o.y, r: R, seed: seed * 100 + i, flat, nucleus: { k, nucleolus: true }, rim: nearest(reg.pts, o.x, o.y).d < R * 1.6, kind, handle: null };
    cells.push(c);
    if (mode === 'cells') { c.handle = cancerCell(host, { x: c.x, y: c.y, r: c.r, seed: c.seed, flat, nucleus: c.nucleus, emph, ...cellOpts }); nucleate(c, c.handle, emph); }
    else if (mode === 'mass') {
      const p1 = q() * TAU, p2 = q() * TAU, rf = stopped((t) => R * (1 + 0.05 * Math.sin(2 * t + p1) + 0.04 * Math.sin(3 * t + p2)), pressed), n = R < 6 ? 10 : 16;
      bodies += ptsD(Array.from({ length: n }, (_, k) => { const t = (k / n) * TAU + p1, rr = rf(t); return [o.x + Math.cos(t) * rr, o.y + Math.sin(t) * rr]; }), true, 0.42);
      const nr = R * 0.46 * k, nx = o.x + (q() - 0.5) * R * 0.2, ny = o.y + (q() - 0.5) * R * 0.2;
      if (kind === 'dividing') plates += plateOf(o.x, o.y, R, p1, q).rods;
      else if (R < 5) nuclei += circ(nx, ny, nr);
      else { const odd = kind === 'odd' ? oddNucleus(nr, i, p2) : null, m = odd ? 14 : 8; nuclei += ptsD(Array.from({ length: m }, (_, j) => { const t = (j / m) * TAU, rr = odd ? odd(t) : nr * (1 + 0.14 * Math.sin(2 * t + p2) + 0.1 * Math.sin(3 * t + p1)); return [nx + Math.cos(t) * rr, ny + Math.sin(t) * rr]; })); }
    }
  });
  if (bodies) {
    // small cells are drawn with a line in the cells' own deep tone: the pen's ink round each would blacken the mass
    const lw = clamp(cell * 0.11, 0.7, 1.2), line = cell < 9 ? mix(ink, cy.core, 0.5) : ink;
    el('path', { d: bodies, fill: line, stroke: line, 'stroke-width': fx(lw * (cell < 9 ? 1.1 : 1.5)), 'stroke-linejoin': 'round', transform: away(lw * 0.3), class: 'fk-pen' }, grp);
    el('path', { d: bodies, fill: mix(cy.base, cy.deep, 0.1) }, grp);
    el('path', { d: nuclei, fill: cn.base, stroke: innerInk(cn, emph), 'stroke-width': fx(clamp(cell * 0.06, 0.4, 0.8)) }, grp);
    if (plates) el('path', { d: plates, fill: mix(cn.deep, cn.core, 0.6) }, grp);
  }
  return { grp, ground: gnd, cells, places, nucleate: (c, handle, em = emph) => nucleate(c, handle, em), pts: reg.pts, d: reg.d, box: reg.box, inside: reg.inside, rim: reg.rim };
}

// ------------------------------------------------------------------ collagen
const TAN = '#d9ab7c';   // the warmth of a fibroblast among collagen fibres
/** a centre line as a dense course: → { C: [[x, y, nx, ny, s], ...], len } (n: the unit normal to the left of its direction) */
function courseOf(pts, closed) {
  const P = denser((pts.pts || pts).map((q) => [q[0], q[1]]), 3, closed), n = P.length, C = [];
  let s = 0;
  for (let i = 0; i < n; i++) {
    const a = P[closed ? (i - 1 + n) % n : Math.max(0, i - 1)], b = P[closed ? (i + 1) % n : Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    if (i) s += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
    C.push([P[i][0], P[i][1], (b[1] - a[1]) / l, -(b[0] - a[0]) / l, s]);
  }
  return { C, len: closed ? s + Math.hypot(P[0][0] - P[n - 1][0], P[0][1] - P[n - 1][1]) : s };
}
/**
 * collagenBand(p, { pts | x0, y0, x1, y1, closed = false, width = 40, n, scale = 1, wave = 13, dense = false, gaps = [], fibroblasts = [], fib = {}, seed = 1, emph = 'subject', ground = true })
 * A band of collagen along a centre line: wavy fibres laid side by side and woven, each a ribbon in one of three warm
 * tones with a deeper edge, waving out of step with its neighbours so that they cross (marks.js collagen() draws
 * the same fibre along one segment). A wall you can feel: broad and pale, never a tangle of black lines.
 *   pts          the centre line: a polyline as dense as its curve needs, or a spline() (svg.js); or the segment
 *                x0, y0 → x1, y1; closed: it returns to its start (a wall round a nest)
 *   width        of the band; n: the number of fibres (by default one per 8 px or so; a band under 40 px wide holds two
 *                and one under 20 px a single one, thicker for its width). Closed, such a band, and any that turns
 *                tightly, is a coil: n courses of broad fibre, one inside the next (by default one per 7 px or so), each
 *                course laid from lengths that run round 60 to 120 degrees of it
 *   scale        the same band drawn larger: in a lens of a wall, pass the lens's magnification, and the fibres and
 *                their waves grow with it
 *   dense        the barrier of an excluded tumour: deeper, thicker fibres
 *   gaps         [[t0, t1]] stretches (fractions of the length) where the wall has been opened: each fibre ends
 *                there at a place of its own, turned a little outward
 *   fibroblasts  [t] fractions of the length where a fibroblast lies in the band, along its fibres; fib: options for
 *                each fibroblast() ({ len, w, emph, lw })
 *   ground       the band's own tint under the fibres, what makes it a wall and not a net (ground: names may sit on it)
 * → { grp, ground, fibres: [g], fibroblasts: [handles], len, at(t, off = 0) → [x, y, deg] }
 *   at: the point at fraction t of the centre line, moved off px to the left of its direction (± width / 2: on a face)
 */
export function collagenBand(p, { pts = null, x0, y0, x1, y1, closed = false, width = 40, n = null, scale = 1, wave = 13, dense = false, gaps = [], fibroblasts: fibAt = [], fib = {}, seed = 1, emph = 'subject', ground: based = true, mask = null } = {}) {
  const grp = g(p, { class: 'fk-collagen fk-collagen-band' });
  const { C, len } = courseOf(pts || [[x0, y0], [x1, y1]], closed), m = C.length, outward = I.polyArea(C) >= 0 ? 1 : -1, c = quiet(COLLAGEN, emph), q = rng(seed * 31 + 7), e = emphOf(emph);
  // a band too narrow for a weave: few fibres, thick and close, each with its own shallow wave, none looped on another
  const slim = width < 40 * Math.sqrt(scale), lapped = closed && (slim || len < 13.5 * width);
  const N = n ?? (lapped ? Math.max(width < 11 * scale ? 1 : 2, Math.round(width / ((dense ? 7 : 7.6) * Math.sqrt(scale)))) : slim ? (width < 20 * Math.sqrt(scale) ? 1 : 2) : Math.round(width / ((dense ? 7 : 8.5) * Math.sqrt(scale)))), pitch = lapped ? width / N : N > 1 ? (width * (slim ? 0.42 : 0.84)) / (N - 1) : 0;
  const tones = dense ? [[c.deep, mix(c.core, INK.pen, 0.25)], [mix(c.base, c.deep, 0.5), c.core], [mix(c.deep, c.core, 0.3), mix(c.core, INK.pen, 0.3)]]
    : [[c.base, mix(c.deep, c.core, 0.55)], [mix(c.base, c.paper, 0.4), c.deep], [mix(c.base, c.deep, 0.45), c.core]];
  const bw = lapped ? pitch * (dense ? 0.66 : 0.5) : slim ? clamp(width * (dense ? 0.17 : 0.14), 1.6, 5.2) : (dense ? 2.4 : 1.5) * Math.pow(scale, 0.8), ew = (dense ? 0.9 : 0.6) * Math.sqrt(scale);
  // where the wall is open, as a flag on every point of the course
  const open = mask || new Uint8Array(m);
  if (!mask) for (const [t0, t1] of gaps) for (let i = 0; i < m; i++) { const t = C[i][4] / len; if (t0 <= t1 ? t >= t0 && t <= t1 : t >= t0 || t <= t1) open[i] = 1; }
  const any = open.some(Boolean), idx = (i) => (closed ? ((i % m) + m) % m : clamp(i, 0, m - 1));
  // the runs of the course that are drawn, for a fibre whose ends lie `shift` points off the opening's own
  const runsOf = (shift) => {
    if (!any) return [[0, m - 1]];
    const on = (i) => !open[idx(i + shift)], out = [];
    if (closed) {
      let s0 = 0;
      while (s0 < m && on(s0)) s0++;
      if (s0 === m) return [[0, m - 1]];
      for (let k = 1; k < m;) { const i = s0 + k; if (!on(i)) { k++; continue; } let j = i; while (j + 1 - s0 < m && on(j + 1)) j++; out.push([i, j]); k = j - s0 + 1; }
    } else for (let i = 0; i < m;) { if (!on(i)) { i++; continue; } let j = i; while (j + 1 < m && on(j + 1)) j++; out.push([i, j]); i = j + 1; }
    return out.filter(([a, b]) => b - a >= 3);
  };
  let body = null;
  if (based) {
    const d = runsOf(0).map(([a, b]) => polyD(Array.from({ length: b - a + 1 }, (_, k) => C[idx(a + k)]), closed && !any)).join('');
    body = el('path', ground({ d, fill: 'none', stroke: groundAt(mix(c.base, c.paper, dense ? 0.3 : 0.5), e), 'stroke-width': fx(width + bw), 'stroke-linejoin': 'round' }), grp);
  }
  const fibres = [], A = slim ? width * 0.13 : Math.max(3.2 * scale, pitch * 0.46), wl0 = slim ? (width * 1.7 + 16) * (wave / 13) : wave * scale * TAU;
  const ribbon = (d, i) => {
    const [bodyC, edge] = tones[i % 3], f = g(grp);
    el('path', { d, fill: 'none', stroke: edge, 'stroke-width': fx(bw + 2 * ew), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, f);
    el('path', { d, fill: 'none', stroke: bodyC, 'stroke-width': fx(bw), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, f);
    fibres.push(f);
  };
  // a length of fibre with ends of its own: one outline along the run, drawn out thin at an end that is not cut (taper: [start, end])
  const blade = (run, taper) => {
    const P = run.filter((_, j) => j % 2 === 0 || j === run.length - 1), n1 = P.length - 1, L = [], Rr = [];
    P.forEach(([x, y], j) => {
      const a = P[Math.max(0, j - 1)], b = P[Math.min(n1, j + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = j / n1, k = 0.5 * bw * Math.min(taper[0] ? 0.2 + 0.8 * smooth(clamp(u / 0.17, 0, 1)) : 1, taper[1] ? 0.2 + 0.8 * smooth(clamp((1 - u) / 0.17, 0, 1)) : 1);
      const nx = ((b[1] - a[1]) / l) * k, ny = (-(b[0] - a[0]) / l) * k;
      L.push([x + nx, y + ny]); Rr.push([x - nx, y - ny]);
    });
    return ptsD([...L, ...Rr.reverse()], true, 0.45);
  };
  if (lapped) {
    // a thin wall, or a tight one round a small nest: courses of fibre, one inside the next, each laid from lengths that
    // follow it round. A length drifts by less than a course on its way, so that it crosses its neighbour at a shallow
    // angle, over it at one end and under it at the other, and its end is lost under the next length's start
    const half = Math.max(0, (width - bw) / 2 - ew), lengths = [];
    for (let i = 0; i < N; i++) {
      const o0 = N > 1 ? -half + (2 * half * i) / (N - 1) : 0, M = N > 1 ? 3 + ((i + seed) % 2) + (len > 900 * scale ? 1 : 0) : 3, at0 = q();
      for (let k = 0; k < M; k++) lengths.push({ i, k, o0, s0: at0 + (k + (q() - 0.5) * 0.24) / M, span: (1.2 + q() * 0.24) / M, drift: ((i + k) % 2 ? 1 : -1) * pitch * (N > 1 ? 0.55 + q() * 0.35 : 0.16), ph: q() * TAU, z: q() });
    }
    lengths.sort((a, b) => a.z - b.z);
    for (const { i, k, o0, s0, span, drift, ph } of lengths) {
      const n2 = Math.max(8, Math.round((span * len) / 4)), waves = Math.max(1, Math.round((span * len) / (52 * Math.sqrt(scale))));
      let run = [], d = '', from = true;
      const flush = (to) => { if (run.length > 4) d += blade(run, [from, to]); run = []; from = false; };
      for (let j = 0; j <= n2; j++) {
        const u = j / n2, ix = idx(Math.round(((((s0 + u * span) % 1) + 1) % 1) * m)), c0 = C[ix];
        if (open[ix]) { flush(false); continue; }
        const o = clamp(o0 + drift * (2 * smooth(u) - 1) + pitch * 0.18 * Math.sin(u * TAU * waves + ph), -half, half);
        run.push([c0[0] + c0[2] * o, c0[1] + c0[3] * o]);
      }
      flush(true);
      if (d) { const [bodyC, edge] = tones[(i + k) % 3], f = g(grp); el('path', { d, fill: bodyC, stroke: edge, 'stroke-width': fx(ew), 'stroke-linejoin': 'round' }, f); fibres.push(f); }
    }
  } else for (let i = 0; i < N; i++) {
    const off = (i - (N - 1) / 2) * pitch, a1 = A * (0.75 + q() * 0.5), ph = (i % 2 ? Math.PI : 0) + (q() - 0.5) * 1.6, ph2 = q() * TAU;
    // whole waves round a closed band, so that a fibre meets its own start
    const k1 = closed ? Math.max(2, Math.round(len / (wl0 * (0.85 + q() * 0.5)))) : len / (wl0 * (0.85 + q() * 0.5)), k2 = closed ? Math.max(1, Math.round(k1 / 2.7)) : k1 / 2.7;
    const shift = any ? Math.round((q() - 0.5) * 6 * Math.sqrt(scale)) : 0, turn = (off >= 0 ? 1 : -1) * (2.5 + q() * 4) * scale, reach = Math.max(4, Math.round(5 * scale));
    let d = '';
    for (const [a, b] of runsOf(shift)) {
      const whole = closed && !any, run = [];
      for (let j = a; j <= b; j++) {
        const [x, y, nx, ny, s] = C[idx(j)], u = (s / len) * TAU;
        // toward an opened end the fibre turns outward, as a cut bundle springs apart
        const endK = whole ? 0 : Math.max(any && (closed || a > 0) ? 1 - (j - a) / reach : 0, any && (closed || b < m - 1) ? 1 - (b - j) / reach : 0);
        const o = off + a1 * Math.sin(u * k1 + ph) * (slim ? 0.72 + 0.28 * Math.sin(u * k2 + ph) : 1) + a1 * 0.3 * Math.sin(u * k2 + ph2) + (endK > 0 ? turn * endK * endK : 0);
        run.push([x + nx * o, y + ny * o]);
      }
      d += polyD(run, whole);
    }
    ribbon(d, i);
  }
  const at = (t, off = 0) => {
    const s = (closed ? ((t % 1) + 1) % 1 : clamp(t, 0, 1)) * len;
    let i = 0;
    while (i < m - 1 && C[i + 1][4] < s) i++;
    const a = C[i], b = C[closed ? (i + 1) % m : Math.min(m - 1, i + 1)], l = (b === a ? 0 : (i === m - 1 ? len : b[4]) - a[4]) || 1, k = clamp((s - a[4]) / l, 0, 1);
    return [a[0] + (b[0] - a[0]) * k + a[2] * off, a[1] + (b[1] - a[1]) * k + a[3] * off, Math.atan2(a[2], -a[3]) / D2R];
  };
  // the cells that lay it: spindles filled in a warm tan of their own, so that they are bodies among ribbons. The nucleus
  // is long and only a step deeper than the body: a dark dot in a pale almond would be an eye
  const cellsIn = fibAt.map((t, i) => {
    const [x, y, deg] = at(t, (i % 2 ? -1 : 1) * width * 0.08), L = fib.len ?? clamp(width * (lapped ? 1.25 : 1.5), 22, 56 * scale), em = fib.emph ?? (e < 0.4 ? 'faint' : dense && e >= 0.999 ? 'subject' : 'context');
    const cell = fibroblast(grp, { x, y, len: L, w: fib.w ?? L * 0.2, ang: deg, seed: seed + i * 3, emph: em, lw: fib.lw ?? (L < 70 ? 1 : null) });
    const cy = quiet(FIBRO.cyt, em), cn = quiet(FIBRO.nuc, em);
    return cell.recolor({ lit: mix(mix(cy.base, cy.deep, 0.15), TAN, 0.4 * emphOf(em)), sh: mix(cy.deep, TAN, 0.3), nuc: mix(cn.deep, cy.core, 0.5), nucSh: cn.core });
  });
  return { grp, ground: body, fibres, fibroblasts: cellsIn, len, at };
}
/**
 * collagenWall(p, { width = 36, gap = 2, open = [], fibroblasts, ...region, ...collagenBand's options })
 * The collagen wall round a nest: collagenBand() closed on the region's outline, its inner face `gap` px outside it.
 * For a nest's own outline pass `pts: nest.pts` (what tumourNest() returned), or the same R(a); a round region given
 * by r alone is made uneven by its seed, and so matches only a nest of the same seed.
 *   open         [[deg0, deg1]] stretches, as screen degrees about the region's centre (clockwise from deg0 to deg1),
 *                where the wall has been opened
 *   fibroblasts  a number (spread evenly, clear of the openings) or [deg, ...]: fibroblasts lying in the wall (by default
 *                one in a wall under 40 px wide, whose fibres alone would not say what laid it; none in a wider one)
 * → collagenBand()'s return, and inner(deg), outer(deg), mid(deg) → [x, y, tangentDeg]: the points of its two faces
 *   and its middle on the ray at deg (to stand T cells against it, or to end a leader on it)
 */
export function collagenWall(p, { width = 36, gap = 2, open: opened = [], fibroblasts: fibs = width < 40 ? 1 : 0, n, scale, wave, dense = true, fib, seed = 1, emph = 'subject', ground: based = true, ...shape } = {}) {
  const reg = regionOf({ seed, ...shape }), line = denser(grown(reg.pts, gap + width / 2), 3, true), m = line.length;
  const degOf = (q) => ((Math.atan2(q[1] - reg.cy, q[0] - reg.cx) / D2R) % 360 + 360) % 360, within = (a, a0, a1) => { const x = ((a - a0) % 360 + 360) % 360, w = ((a1 - a0) % 360 + 360) % 360; return x <= w; };
  // the course collagenBand() will make of this line has the same points, so the openings can be flagged here
  const mask = new Uint8Array(m);
  line.forEach((q, i) => { const a = degOf(q); if (opened.some(([a0, a1]) => within(a, a0, a1))) mask[i] = 1; });
  const tOf = (dg) => { const deg = ((dg % 360) + 360) % 360; let best = 0, bd = 1e9; for (let i = 0; i < m; i++) { const d = Math.abs(((degOf(line[i]) - deg + 540) % 360) - 180); if (d < bd) { bd = d; best = i; } } return best / m; };
  let at = [];
  if (Array.isArray(fibs)) at = fibs.map(tOf);
  else for (let i = 0, k = 0; k < fibs && i < 720; i++) { const deg = 35 + (i * 360) / Math.max(1, fibs) + (i >= fibs ? 17 * i : 0); if (!opened.some(([a0, a1]) => within(deg, a0 - 14, a1 + 14))) { at.push(tOf(deg)); k++; } }
  const band = collagenBand(p, { pts: line, closed: true, width, n, scale, wave, dense, fibroblasts: at, fib, seed, emph, ground: based, mask });
  const face = (off) => (deg) => band.at(tOf(deg), off), sign = I.polyArea(line) >= 0 ? 1 : -1;
  return { ...band, inner: face(-sign * width / 2), outer: face(sign * width / 2), mid: face(0), pts: line };
}

// ------------------------------------------------------------------ a vessel's wall in close-up
/**
 * vesselWall(p, { x0, x1, y, th = 10, side = 1, cell = 46, j0, gap, gaps = [], emph = 'context', seed = 1 })
 * vesselWall(p, { cx, cy, r, a0 = 0, a1 = 360, ... })
 * One wall of a small vessel seen along its length, at the scale where its cells are told apart: a row of flat
 * endothelial cells, each its own group, lapping over the next at a slanted junction, its nucleus bulging into the
 * lumen. Straight from x0 to x1 along y (the wall's middle), or round an arc of radius r from a0 to a1 (screen
 * degrees; a whole turn is a vessel cut across).
 *   th     the wall's thickness; side: 1 puts the lumen below a straight wall (inside an arc), -1 above (outside)
 *   cell   a cell's length, about; j0: a place (x, or degrees on an arc) where a junction must lie
 *   gap    [xa, xb]: a stretch with no wall at all (the two cells that end there are drawn with such lips)
 *   gaps   [{ at, w }]: the junction nearest `at` (x, or degrees) drawn opened w px: open(j, w) does the same later
 * → { grp, cells, tiles, js, open(j, w), junction(at) → j, face(at, out = 0) → [x, y], len, th }
 *   cells    [{ grp, a, b, set(a, b) }]: each cell's group and the two ends it lies between (x, or px along the arc
 *            from a0);
 *            set() redraws it between new ends by setting four attributes (`tiles` is the same list)
 *   js       where the junctions are (x, or degrees); open(j, w) parts junction j by w px, the two cells beside it
 *            drawing back, their ends thinned to lips swung out toward the tissue (w 0 closes it): cheap enough to run
 *            on a spring
 *   face     the point of the lumen's face at `at`, moved `out` px into the lumen
 */
export function vesselWall(p, { x0 = 0, x1 = 0, y = 0, cx = null, cy = 0, r = 0, a0 = 0, a1 = 360, th = 10, side = 1, cell = 46, j0 = null, gap = null, gaps = [], emph = 'context', seed = 1 } = {}) {
  const grp = g(p, { class: 'fk-vessel-wall' }), arc = cx != null, dir = a1 >= a0 ? 1 : -1, len = arc ? Math.abs(a1 - a0) * D2R * r : x1 - x0, ring = arc && Math.abs(a1 - a0) >= 359.9;
  // the wall's own frame: u along it from its start, v across it, positive toward the lumen
  // (a straight wall's u is the page's x itself; an arc's is the length along it from a0)
  const at = arc ? (u, v) => polar(cx, cy, r - side * v, a0 + (dir * u) / (r * D2R)) : (u, v) => [u, y + side * v];
  const uOf = (q) => (arc ? ((((q - a0) * dir) % 360 + 360) % 360) * D2R * r : q), qOf = (u) => (arc ? a0 + (dir * u) / (r * D2R) : u);
  const t = tone('endothelium', emph), q = rng(seed * 59 + 3), h = th / 2, lean = Math.min(th * 0.5, 6), lw = clamp(th * 0.1, 0.9, 1.4);
  // the stretches of wall, and in each the places of its junctions
  const U0 = arc ? 0 : x0, U1 = arc ? len : x1, spans = gap ? [[U0, uOf(gap[0])], [uOf(gap[1]), U1]].filter(([a, b]) => b - a > 4) : [[U0, U1]];
  const cells = [], joints = [];
  for (const [s0, s1] of spans) {
    const n = Math.max(1, Math.round((s1 - s0) / cell)), step = (s1 - s0) / n, edges = [s0];
    for (let i = 1; i < n; i++) edges.push(s0 + step * (i + (q() - 0.5) * 0.16));
    edges.push(s1);
    if (j0 != null) { const u = uOf(j0); let k = 1, best = Infinity; for (let i = 1; i < edges.length - 1; i++) if (Math.abs(edges[i] - u) < best) { best = Math.abs(edges[i] - u); k = i; } if (edges.length > 2 && u > s0 + 6 && u < s1 - 6) edges[k] = u; }
    const first = cells.length;
    for (let i = 0; i < n; i++) {
      const whole = ring && !gap, a = edges[i] + (i || whole ? 0.5 : 0), b = edges[i + 1] - (i < n - 1 || whole ? 0.5 : 0);
      // ka, kb: 1 where the end laps a neighbour (a slanted junction), 0 where it ends free; fa, fb: a free end is a
      // lip beside an opening (true), or the end of what is drawn (false)
      cells.push({ a, b, a0: a, b0: b, fa: i > 0 || whole || (!!gap && s0 !== U0), fb: i < n - 1 || whole || (!!gap && s1 !== U1), ka: i || whole ? 1 : 0, kb: i < n - 1 || whole ? 1 : 0, um: (a + b) / 2 + (b - a) * (q() - 0.5) * 0.24, bw: Math.min(18, (b - a) * 0.27), L0: b - a });
      if (i) joints.push({ u: edges[i], left: first + i - 1, right: first + i });
    }
    if (ring && !gap) joints.unshift({ u: 0, left: first + n - 1, right: first });
  }
  const bulge = Math.min(6.5, th * 0.62);
  // where a cell's nucleus stands, clear of its two ends
  const umOf = (c, a, b, ka, kb) => { const L = b - a, bw = Math.min(c.bw, L * 0.3), z = Math.min(th * 1.05, L * 0.24) * 0.8; return clamp(c.um, a + bw + 2 + (c.fa ? 1 - ka : 0) * z, b - bw - 2 - (c.fb ? 1 - kb : 0) * z); };
  const outline = (c, a, b, ka, kb) => {
    const L = b - a, la = lean * ka, lb = lean * kb, bw = Math.min(c.bw, L * 0.3), z = Math.min(th * 1.05, L * 0.24), um = umOf(c, a, b, ka, kb), bu = bulge * Math.min(1, L / (c.L0 * 0.6));
    // each end, from the outer face to the lumen's: lapping its neighbour it is cut on the slant; free, beside an
    // opening, it thins to a lip swung out toward the tissue, as a door leaf stands beside its doorway; where the wall
    // runs on out of the picture it is blunt
    const end = (e, sg, q, free, flank) => {
      const into = (d) => e + sg * d, room = Math.max(1, sg * (flank - e));
      const lap = [[e - lean, -h], [e - lean * 0.55, -h * 0.5], [e, 0], [e + lean * 0.55, h * 0.5], [e + lean, h], [into(Math.max(sg * lean + 0.5, Math.min(room * 0.7, th))), h]];
      const lip = free ? [[into(z * 1.3), -h], [into(z * 0.6), -h - th * 0.1], [into(z * 0.18), -h - th * 0.34], [into(-z * 0.04), -h - th * 0.16], [into(z * 0.14), -h * 0.2], [into(Math.min(z * 0.8, room * 0.6)), h * 0.75]] : [[e, -h], [e, -h * 0.5], [e, 0], [e, h * 0.5], [e, h], [into(Math.min(room * 0.7, th)), h]];
      return lap.map((p, i) => [lerp(lip[i][0], p[0], q), lerp(lip[i][1], p[1], q)]);
    };
    const A = end(a, 1, ka, c.fa, um - bw), B = end(b, -1, kb, c.fb, um + bw);
    const P = [...B, [um + bw, h], [um + bw * 0.5, h + bu * 0.82], [um, h + bu], [um - bw * 0.5, h + bu * 0.82], [um - bw, h], ...A.reverse()];
    return polyD(denser(chaikin(P, 3), 4, true).map(([u, v]) => at(u, v)), true);
  };
  for (const c of cells) {
    const cg = g(grp, { class: 'fk-wall-cell' }), d = outline(c, c.a, c.b, c.ka, c.kb);
    const under = el('path', { d, fill: t.ink, stroke: t.ink, 'stroke-width': fx(lw * 1.2), 'stroke-linejoin': 'round', transform: away(lw * 0.4), class: 'fk-pen' }, cg);
    const wash = el('path', { d, fill: mix(t.lit, t.sh, 0.25) }, cg);
    let nuc = null;
    if (th >= 6) {
      const ru = Math.min(c.bw, (c.b - c.a) * 0.3) * 0.62, rv = Math.max(1.4, (h + bulge * 0.5) * 0.4), vc = h * 0.2 + bulge * 0.42;
      nuc = el('path', { d: ptsD(Array.from({ length: 12 }, (_, k) => at(c.um + Math.cos((k / 12) * TAU) * ru, vc + Math.sin((k / 12) * TAU) * rv))), fill: t.nuc, stroke: mix(t.ink, t.line, 0.6), 'stroke-width': fx(Math.max(0.5, lw * 0.55)) }, cg);
    }
    const line = el('path', { d, fill: 'none', stroke: t.ink, 'stroke-width': fx(lw * 0.62), 'stroke-linejoin': 'round', class: 'fk-pen' }, cg);
    c.grp = cg;
    c.set = (a, b, ka = c.ka, kb = c.kb) => { c.a = a; c.b = b; c.ka = ka; c.kb = kb; const dd = outline(c, a, b, ka, kb); under.setAttribute('d', dd); wash.setAttribute('d', dd); line.setAttribute('d', dd); ride(); };
    // the nucleus rides with its bulge
    const ride = () => { const du = umOf(c, c.a, c.b, c.ka, c.kb) - c.um; if (nuc && (du || nuc.hasAttribute('transform'))) nuc.setAttribute('transform', arc ? `rotate(${fx((dir * du) / (r * D2R))} ${fx(cx)} ${fx(cy)})` : `translate(${fx(du)},0)`); };
    ride();
  }
  const open = (j, w = 0) => {
    const J = joints[j];
    if (!J) return;
    const k = Math.max(0, 1 - w / 5), half = Math.max(0.5, w / 2), L = cells[J.left], R = cells[J.right];
    L.set(L.a, (J.u || (ring ? len : 0)) - half, L.ka, k);
    R.set(J.u + half, R.b, k, R.kb);
  };
  const junction = (v) => { const u = uOf(v); let k = -1, best = Infinity; joints.forEach((J, i) => { const d = Math.min(Math.abs(J.u - u), ring ? len - Math.abs(J.u - u) : Infinity); if (d < best) { best = d; k = i; } }); return k; };
  for (const o of gaps) open(junction(o.at ?? o.x ?? o.deg), o.w ?? 12);
  return { grp, cells, tiles: cells, js: joints.map((J) => qOf(J.u)), open, junction, face: (v, out = 0) => at(uOf(v), h + out), len, th };
}

/**
 * The outline of a soft body of radius R on its way through a gap of half-width w in a wall of half-thickness hw, in its
 * own frame (u along the way through, 0 in the wall's middle; v across): a rear lobe spread on the wall's near face
 * about the gap, a neck, a front lobe spread on its far face. k 0 → 1: the front pushes into the gap, the body moves
 * from the rear lobe to the front one (the two lobes' areas add up to the body's), the tail leaves.
 *   press  how far each lobe is flattened on the wall (0: a round one that only touches it at the gap's lips)
 *   lean   how far the lobes lie off the axis, the rear one toward +v and the front one, further, toward -v, in shares
 *          of their radius
 *   lead   how far the front lobe is a crawling cell's broad, ruffled leading edge; ph: the phase of its unevenness
 *   nubs   short microvilli on the rear lobe
 * → { pts, m (the share that is through), rear, front: { r, u, v (its centre), a, b (half-width, half-depth) }, within(u) → [v0, v1] }
 */
function passing(k, R, w, hw, { press = 1, lean = 0, lead = 0, ph = 0, wob = 0.03, nubs = 0 } = {}) {
  const A = 0.15, tip = w * 1.04, m = seg(k, A, 1 - A);
  const lobe = (sg, face, share) => {
    const r = Math.max(tip, R * Math.sqrt(share)), f = press * smooth(seg(r / w, 1.1, 2)), a = r * (1 + (sg > 0 ? 0.24 : 0.13) * f), b = r * (1 - (sg > 0 ? 0.13 : 0.03) * f), d = Math.min(lerp(Math.sqrt(r * r - w * w), 0.72 * b, f), Math.sqrt(r * r - w * w));
    const o = -sg * lean * (sg > 0 ? 1.7 : 1) * r * smooth(seg(r / w, 1.2, 2.2)), size = r / R;
    // about the lobe's centre, from one lip of the gap round to the other: psi 0 points away from the wall
    const p0 = (Math.atan2(w - o, -d) + TAU) % TAU, p1 = -((Math.atan2(w + o, -d) + TAU) % TAU), n = Math.max(16, Math.round(14 + 20 * size)), at = [];
    for (let i = 0; i <= n; i++) at.push([p0 + ((p1 - p0) * i) / n, 0]);
    if (sg < 0 && nubs) for (const q of [1.5, 0.5, -0.45, -1.35].slice(0, nubs)) { const h = 0.075 * seg(size, 0.5, 0.8) * (0.8 + 0.3 * Math.sin(q * 9 + ph)), z = 0.06 / Math.max(0.6, size); if (h > 0.01) { for (let i = at.length - 1; i >= 0; i--) if (Math.abs(at[i][0] - q) < z * 2) at.splice(i, 1); at.push([q + z, 0], [q + z * 0.4, h], [q - z * 0.4, h], [q - z, 0]); } }
    at.sort((x, y) => y[0] - x[0]);
    const pts = at.map(([psi, h]) => {
      const c = Math.cos(psi), sn = Math.sin(psi), fwd = Math.max(0, c);
      let q = (1 / Math.sqrt((c / b) ** 2 + (sn / a) ** 2)) * (1 + wob * Math.sin(2 * psi + ph) + wob * 0.7 * Math.sin(3 * psi + ph * 2 + sg) + h);
      if (sg > 0 && lead) q *= 1 + lead * fwd * (0.07 + 0.045 * Math.sin(8 * psi + ph) * fwd);
      if (c < -0.05 && f > 0) { const lim = d / -c, kk = r * 0.3 * f, hh = Math.max(kk - Math.abs(q - lim), 0) / kk; q = Math.min(q, lim) - (hh * hh * kk) / 4; }
      return [face + sg * (d + c * q), o + sn * q];
    });
    return { r, u: face + sg * d, v: o, a, b, pts };
  };
  const xa = -hw + 2 * hw * smooth(seg(k, 1 - A, 1)), xb = -hw + 2 * hw * smooth(seg(k, 0, A)), rear = lobe(-1, xa, 1 - m), front = lobe(1, xb, m);
  const neck = xb - xa > 2 ? [[lerp(xa, xb, 0.5), w * 0.94]] : [];
  // half-width of the body at u, for what rides inside it
  const within = (u) => { const L = u < xa ? rear : u > xb ? front : null; if (!L) return [-w, w]; const q = Math.min(1, Math.abs(u - L.u) / L.b), hv = L.a * Math.sqrt(1 - q * q); return [L.v - hv, L.v + hv]; };
  front.pts.reverse();
  return { pts: [...rear.pts, ...neck.map(([u, v]) => [u, -v]), ...front.pts, ...neck], m, rear, front, within };
}
/** a closed outline with its hollows filled where near(u) says so (0..1): how a nucleus narrows into a gap, in one long curve */
function eased(P, near, turns = 9) {
  let Q = denser(P, 1.6, true);
  const n = Q.length, z = Q.map((q) => near(q[0]) * 0.5);
  for (let i = 0; i < turns; i++) Q = Q.map((q, j) => { const a = Q[(j - 1 + n) % n], b = Q[(j + 1) % n], c = z[j]; return [q[0] + ((a[0] + b[0]) / 2 - q[0]) * c, q[1] + ((a[1] + b[1]) / 2 - q[1]) * c]; });
  return Q.filter((_, j) => j % 3 === 0);
}
/**
 * squeezingCell(p, { x, y, ang = 90, r = 16, gap = 8, wall = 10, k = 0.5, entity = 'cd8', nucleus = 'auto', granules = 'auto', lead = 1, seed = 1, lw, emph = 'subject', opacity })
 * A cell crossing a vessel's wall through an opened junction (diapedesis): part of it still spread on the lumen's side,
 * part already spread on the tissue's. The nucleus is the part that is hard to get through: it is drawn pinched in
 * the gap, an hourglass, most of it behind at first and most of it through later.
 *   x, y     the middle of the gap, in the wall's mid-plane; ang: the way it goes (deg): the wall's normal, lumen to tissue
 *   r        the cell's radius when round; gap: the opening's width; wall: the wall's thickness
 *   k        how far through: 0 in the lumen, pressed to the gap; 1 out, its tail leaving it. The nucleus is in the
 *            gap from about 0.25 to 0.85, half through at 0.55
 *   entity   whose tone and nucleus ('cd8', 'cd4', 'treg', 'neutrophil', 'm1', ...); nucleus: 'round' (one piece) |
 *            'lobed' (a neutrophil's, lobe after lobe) | 'auto'
 *   granules a killer T cell's lytic granules ('auto': for cd8 from r 14): one small cluster of unlike sizes in the
 *            trailing part, beside the nucleus and off the axis; it goes through last
 *   lead     how broad and ruffled its leading edge is; seed: which way it leans and where its granules lie
 *   lw       its contour as one fine line of that width (a hero's), as the cells' own lw
 * → { grp, x, y, r, set(k), k, body, at: { front, rear, nucleus } }: set(k) moves it by setting attributes (a spring
 *   may drive it); at follows; body is its cellBody handle.
 */
export function squeezingCell(p, { x, y, ang = 90, r = 16, gap = 8, wall = 10, k = 0.5, entity = 'cd8', nucleus: nucKind = 'auto', granules = 'auto', lead = 1, seed = 1, lw = null, emph = 'subject', opacity } = {}) {
  const hero = heroOf(p), t = tone(entity, emph, hero || undefined), set = cellSet(entity, hero), grp = wrap(p, opacity, `fk-squeezing fk-squeezing-${entity}`), q0 = rng(seed * 47 + 5), hand = q0() < 0.5 ? -1 : 1, ph = q0() * TAU;
  const ca = Math.cos(ang * D2R), sa = Math.sin(ang * D2R), page = ([u, v]) => [x + u * ca - v * hand * sa, y + u * sa + v * hand * ca];
  const w = gap / 2, hw = wall / 2, lobed = nucKind === 'lobed' || (nucKind === 'auto' && entity === 'neutrophil'), big = r >= RULES.cell.M;
  const rn = r * 0.57, skin = Math.max(1.1, r * 0.07), wn = Math.max(w * 0.6, w - skin), withG = granules === true || (granules === 'auto' && entity === 'cd8' && r >= 14);
  // a neutrophil's lobes, unlike in size, strung on a thread from the first through to the last
  const LOBES = [[0.27, 0.5], [0.22, -0.55], [0.25, 0.35], [0.18, -0.4]];
  const gr = Math.max(1.35, r * 0.09), GRAINS = [[0, 0, 1.12], [-0.23, -0.02, 0.78], [0.2, 0.05, 0.92], [-0.07, -0.19, 0.66]].slice(0, r >= 18 ? 4 : 3);
  const shape = (kk) => {
    const B = passing(Math.pow(kk, 1.3), r, w, hw, { lean: 0.16, lead: lead * seg(kk, 0.12, 0.5), ph, nubs: r >= 13 ? (r >= 20 ? 4 : 3) : 0 }), out = { B, d: ptsD(B.pts.map(page)) };
    if (lobed) {
      out.lobes = LOBES.map(([q, off], i) => {
        const kl = smooth(seg(kk, 0.16 + i * 0.15, 0.44 + i * 0.15)), ru = r * q, ub = B.rear.u + (1.5 - i) * r * 0.27, uf = B.front.u + (1.1 - i) * r * 0.27;
        const u = kl < 0.5 ? lerp(Math.min(ub, -hw - ru * 0.6), 0, kl * 2) : lerp(0, Math.max(uf, hw + ru * 0.6), kl * 2 - 1), inGap = Math.exp(-Math.pow(u / (hw + ru * 0.7), 2));
        const [v0, v1] = B.within(u), mid = (v0 + v1) / 2, room = Math.max(wn, (v1 - v0) / 2 - skin), rv = Math.min(ru, lerp(room, wn, inGap)), v = mid + clamp(off * ru * 1.5, -(room - rv), room - rv) * (1 - inGap);
        return [u, v, Math.min(ru * 1.7, (ru * ru) / rv), rv];
      });
      out.nd = out.lobes.map(([u, v, ru, rv], i) => ptsD(Array.from({ length: 10 }, (_, j) => { const a = (j / 10) * TAU, e = 1 + 0.07 * Math.sin(2 * a + i * 2) + 0.05 * Math.sin(3 * a + i); return page([u + Math.cos(a) * ru * e, v + Math.sin(a) * rv * e]); }))).join('');
      out.thread = polyD(out.lobes.map(([u, v]) => page([u, v])));
      out.nc = [out.lobes[1][0], out.lobes[1][1]];
      out.specks = [B.rear, B.front].flatMap((L) => (L.r < r * 0.5 ? [] : [[-0.62, -0.3], [-0.5, 0.42], [0.1, 0.72], [0.45, -0.6], [0.6, 0.3], [-0.1, -0.72], [0.02, 0.3]].map(([a, b]) => circ(...page([L.u + a * L.b, L.v + b * L.a]), Math.max(0.6, r * 0.028))))).join('');
    } else {
      // the nucleus follows after the first of the cytoplasm: its own passage, a little behind the body's, in a wall
      // thicker by the cytoplasm that stays round it. It lies off the axis, away from the granules
      const s = seg(kk, 0.2, 0.92), hn = hw + skin * 0.7, N = passing(s, rn, wn, hn, { press: 0, lean: -0.1, ph: ph + 1, wob: 0.045 });
      const lag = smooth(seg(0.2 - kk, 0, 0.2)), ahead = smooth(seg(kk, 0.92, 1)), du = lag * Math.min(0, B.rear.u - N.rear.u) + ahead * Math.max(0, B.front.u - N.front.u) * 0.5;
      // off the axis: away from the granules behind the wall, with the cell's lean beyond it
      const put = ([u, v]) => [u + du, v + (u < 0 ? -0.1 * r * (withG ? 1 : 0) : B.front.v * 0.6) * smooth(seg(Math.abs(u), hw, hw + rn * 0.8))];
      out.nd = ptsD(eased(N.pts, (u) => 1 - seg(Math.abs(u), hn + rn * 0.35, hn + rn * 0.8)).map((q) => page(put(q))));
      const L = N.m < 0.5 ? N.rear : N.front;
      out.nc = put([L.u, L.v]);
      if (big) {
        // chromatin: low cushions against the envelope of each lobe, none in the neck
        let d = '';
        for (const [O, list] of [[N.rear, [[0.16, 0.3, 0.2], [0.38, 0.5, 0.3], [0.6, 0.7, 0.2], [0.75, 0.86, 0.26]]], [N.front, [[0.16, 0.27, 0.26], [0.36, 0.52, 0.2], [0.62, 0.74, 0.3], [0.8, 0.88, 0.2]]]]) {
          if (O.r < rn * 0.55) continue;
          const at1 = (h, z) => { const j = h * (O.pts.length - 1), i = Math.min(O.pts.length - 2, Math.floor(j)), a = O.pts[i], b = O.pts[i + 1], q = [lerp(a[0], b[0], j - i), lerp(a[1], b[1], j - i)]; return page(put([lerp(q[0], O.u, z), lerp(q[1], O.v, z)])); };
          for (const [h0, h1, dep] of list) d += ptsD([...Array.from({ length: 6 }, (_, j) => at1(lerp(h0, h1, j / 5), 0.035)), ...Array.from({ length: 5 }, (_, j) => { const z = (5 - j) / 6; return at1(lerp(h0, h1, z), 0.035 + dep * Math.pow(Math.sin(Math.PI * Math.pow(z, 0.8)), 0.6)); })]);
        }
        out.chrom = d;
        out.spot = page(put([L.u - L.r * 0.2, L.v - L.r * 0.3]));
      }
    }
    if (withG) {
      // beside the nucleus in the trailing lobe; as that empties, one after another through the gap and into the front's rear
      const R0 = B.rear, F0 = B.front;
      out.gran = GRAINS.map(([du, dv, q], i) => {
        const g1 = gr * q, go = seg(kk, 0.8 + i * 0.02, 0.94 + i * 0.02), sr = Math.max(0.45, R0.r / r), cu = R0.u - R0.b * 0.12 + du * r * sr, cv = R0.v + R0.a * 0.66 + dv * r * sr;
        const fu = hw + r * 0.3 - du * r * 0.7, fv = F0.v + F0.a * 0.62 + dv * r * 0.7;
        let u = go < 0.5 ? lerp(cu, 0, go * 2) : lerp(0, fu, go * 2 - 1), v = go < 0.5 ? lerp(cv, 0, smooth(go * 2)) : lerp(0, fv, smooth(go * 2 - 1));
        const [v0, v1] = B.within(u); v = clamp(v, v0 + g1 * 1.7, Math.max(v0 + g1 * 1.7, v1 - g1 * 1.7));
        return [...page([u, v]), g1];
      });
    }
    return out;
  };
  let S = shape(k);
  const body = cellBody(grp, S.d, t, lw == null ? { size: 2 * r } : { size: 2 * r, lw, cased: false });
  const cy = quiet(set.cyt, emph), cn = nucleusOf(set, emph, r), line0 = innerInk(cn, emph);
  if (big) body.solid.lit.setAttribute('fill', washOf(cy, grp));
  const thread = lobed ? el('path', { d: S.thread, fill: 'none', stroke: t.nucSh, 'stroke-width': fx(Math.max(1.1, r * 0.1)), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, grp) : null;
  const nuc = solid(grp, S.nd, { lit: t.nuc, sh: mix(cn.base, cn.deep, 0.75), line: line0, ink: line0 }, { size: 2 * rn, e: Math.max(1.4, r * 0.12), line: true, lw: r >= 14 ? 0.9 : 0.6 });
  if (big) nuc.lit.setAttribute('fill', washOf(cn, grp));
  const chrom = S.chrom != null ? el('path', { d: S.chrom, fill: cn.core, opacity: 0.38 }, grp) : null, spot = S.spot ? el('circle', { cx: fx(S.spot[0]), cy: fx(S.spot[1]), r: fx(rn * 0.13), fill: mix(cn.core, t.ink, 0.5), class: 'fk-nucleolus' }, grp) : null;
  const gc = withG ? quiet(GRANULE, emph) : null;
  // each granule ringed: a dark dot when small, its core apart from its rim when large
  const gran = withG ? S.gran.map(() => (big ? [el('circle', { fill: gc.base, stroke: t.ink, 'stroke-width': 0.85, class: 'fk-granules' }, grp), el('circle', { fill: gc.core }, grp)] : [el('circle', { fill: mix(gc.deep, gc.core, 0.35), stroke: mix(gc.core, t.ink, 0.5), 'stroke-width': 0.7, class: 'fk-granules' }, grp)])) : [];
  const setG = () => gran.forEach((pair, i) => { const [gx, gy, g1] = S.gran[i]; pair.forEach((c, j) => { c.setAttribute('cx', fx(gx + j * g1 * 0.12)); c.setAttribute('cy', fx(gy + j * g1 * 0.14)); c.setAttribute('r', fx(j ? g1 * 0.5 : g1)); }); });
  setG();
  // a neutrophil's own fine grains, in whichever part of it has the room
  const specks = lobed && r >= 14 ? el('path', { d: S.specks, fill: mix(cy.core, cn.base, 0.5), opacity: 0.8 }, grp) : null;
  const at = {};
  const place = () => { at.front = page([S.B.front.u + S.B.front.b, S.B.front.v]); at.rear = page([S.B.rear.u - S.B.rear.b, S.B.rear.v]); at.nucleus = page(S.nc); };
  place();
  const me = {
    grp, x, y, r, k, body, at,
    set(kk) {
      me.k = kk = clamp(kk, 0, 1); S = shape(kk);
      body.set(S.d); nuc.set(S.nd); specks?.setAttribute('d', S.specks); thread?.setAttribute('d', S.thread); chrom?.setAttribute('d', S.chrom);
      if (spot) { spot.setAttribute('cx', fx(S.spot[0])); spot.setAttribute('cy', fx(S.spot[1])); }
      setG();
      place();
    },
  };
  return me;
}

// ------------------------------------------------------------------ small vessels
/** a vessel's course: the spline given, or one through its control points */
const courseC = ({ c = null, pts = null }) => c || curve(pts, Math.max(40, (pts.length - 1) * 30));
/**
 * capillary(p, { pts | c, r = 6, rbc = [], emph = 'context', seed = 1 })
 * A capillary on a curve: a tube one red cell wide, its wall one flat cell thick. pts: the curve's control points
 * (or c: a spline() from svg.js); r: half its width; rbc: [t] red cells in it, in single file, most of them squeezed
 * by the tube (cells.js 'chute', 'slipper'), their noses toward t = 1. vesselAlong()'s `blood` vessel at this width.
 * → vesselAlong()'s return ({ grp, at(t), paint, wall, c, w })
 */
export function capillary(p, { pts = null, c = null, r = 6, w = null, rbc = [], emph = 'context', seed = 1, gaps = [] } = {}) {
  const C = courseC({ c, pts }), width = w ?? 2 * r, V = vesselAlong(p, { c: C, w: width, kind: 'blood', emph, seed, gaps }), seen = redMix(seed, { tight: true });
  rbc.forEach((t, i) => { const [x, y, deg] = C.at(t), v = seen(i, deg); redBloodCell(V.grp, { x, y, r: Math.max(2.4, (V.bore + 0.4) / v.reach), ...v, emph: emph === 'subject' ? 'context' : 'faint' }); });
  return V;
}
/**
 * venule(p, { pts | c, w = 26, rbc = [], clear = [], gaps = [], emph = 'context', seed = 1 })
 * A small vein on a curve, the vessel white cells leave the blood by: vesselAlong()'s `blood` vessel, named.
 * gaps: [{ t, side, w }] junctions opened in its wall; clear: what the red cells keep off. → vesselAlong()'s return
 */
export function venule(p, { pts = null, c = null, w = 26, rbc = [], clear = [], gaps = [], emph = 'context', seed = 1 } = {}) {
  return vesselAlong(p, { c: courseC({ c, pts }), w, kind: 'blood', emph, seed, rbc, clear, gaps });
}
/** the points of a long oval lying along a curve: centre at arc length s, off px to its left, half-length a, half-thickness b */
const ovalOn = (C, s, off, a, b, n = 12) => Array.from({ length: n }, (_, k) => { const th = (k / n) * TAU, [x, y, deg] = C.at(clamp((s + Math.cos(th) * a) / C.len, 0, 1)); return polar(x, y, off + Math.sin(th) * b, deg - 90); });
/**
 * arteriole(p, { x0, x1, y | pts | c, r, th, n, rbc = [], emph = 'context', seed = 1 })
 * A small artery along its length: the lumen, a thin lining of endothelium, and round it the smooth muscle that
 * sets its width, each muscle cell wrapped round the vessel and so cut across here: a row of ovals on either side.
 * Straight from x0 to x1 at y, or on a curve. r: the lumen's half-width; th: the muscle coat's thickness (a relaxed
 * artery: a wider lumen in a thinner coat); n: muscle cells a side (by default as many as lie snug).
 * `subject` deepens the muscle, the lining stays quiet. → { grp, c, at(t), lumen, muscle: [g, g] }
 */
export function arteriole(p, { x0, x1, y, pts = null, c = null, r = 10, th = 8, n = null, rbc = [], emph = 'context', seed = 1 } = {}) {
  const C = c || (pts ? curve(pts, Math.max(40, (pts.length - 1) * 30)) : curve([[x0, y], [x1, y]], 24)), grp = g(p, { class: 'fk-arteriole' });
  const e = emphOf(emph), en = tone('endothelium', e >= 0.999 ? 'context' : 'faint'), mu = quiet(MUSCLE, emph), ink = inkAt(emph), q = rng(seed * 43 + 1);
  const side = (d) => C.pts.map(([px, py, deg]) => polar(px, py, d, deg - 90));
  const lumen = el('path', ground({ d: polyD([...side(r), ...side(-r).reverse()], true), fill: groundAt(GROUND.blood, e) }), grp);
  const N = n ?? Math.max(2, Math.round(C.len / Math.max(th * 1.7, 13))), step = C.len / N, lw = clamp(th * 0.1, 0.8, 1.2), muscle = [];
  for (const sg of [1, -1]) {
    let bodies = '', nuclei = '';
    for (let i = 0; i < N; i++) {
      const s = (i + 0.5) * step, a = step * 0.5 - 0.8, b = th * 0.5 * (0.92 + q() * 0.14);
      bodies += ptsD(ovalOn(C, s, sg * (r + 1.2 + th / 2), a, b));
      if (th >= 7 && (i + (sg > 0 ? 0 : 1)) % 2 === 0) nuclei += ptsD(ovalOn(C, s + (q() - 0.5) * a * 0.3, sg * (r + 1.2 + th / 2), Math.min(a * 0.36, th * 0.3), th * 0.17, 8));
    }
    const mg = g(grp, { class: 'fk-muscle' });
    el('path', { d: bodies, fill: ink, stroke: ink, 'stroke-width': fx(lw * 1.3), 'stroke-linejoin': 'round', transform: away(lw * 0.35), class: 'fk-pen' }, mg);
    el('path', { d: bodies, fill: mix(mu.base, mu.deep, e >= 0.999 ? 0.45 : 0.15) }, mg);
    if (nuclei) el('path', { d: nuclei, fill: mix(mu.deep, mu.core, 0.6) }, mg);
    muscle.push(mg);
  }
  // the lining, over the muscle's inner edge: one flat cell thick
  el('path', { d: polyD(side(r)) + polyD(side(-r)), fill: 'none', stroke: mix(en.lit, en.line, 0.35), 'stroke-width': 2.2 }, grp);
  el('path', { d: polyD(side(r - 1.1)) + polyD(side(-r + 1.1)), fill: 'none', stroke: mix(en.ink, en.line, 0.6), 'stroke-width': 0.7 }, grp);
  const seen = redMix(seed), rr = Math.min(8, r * 0.42);
  rbc.forEach((t, i) => { const [px, py, deg] = C.at(t), v = seen(i, deg), room = Math.max(0, r - 2.6 - rr * v.reach), [ox, oy] = polar(px, py, clamp((q() - 0.5) * r * 0.9, -room, room), deg + 90); redBloodCell(grp, { x: ox, y: oy, r: rr, ...v, emph: e >= 0.999 ? 'context' : 'faint' }); });
  return { grp, c: C, at: C.at, lumen, muscle };
}
/**
 * arterySection(p, { x, y, r, th, n = 7, rbc = [], emph = 'subject', seed = 1 })
 * The same artery cut across: the lumen (radius r), its lining with a nucleus or two bulging in, and the ring of
 * smooth-muscle cells th thick, each lapping the next. rbc: [[u, v]] red cells, as fractions of the lumen's radius.
 * → { grp, x, y, r (outer), edge(deg, out) → [x, y, deg], at: { lumen } }
 */
export function arterySection(p, { x, y, r = 22, th = 14, n = 7, rbc = [], emph = 'subject', seed = 1 } = {}) {
  const grp = g(p, { class: 'fk-artery-section' }), e = emphOf(emph), en = tone('endothelium', e >= 0.999 ? 'context' : 'faint'), mu = quiet(MUSCLE, emph), ink = inkAt(emph), q = rng(seed * 23 + 5), ro = r + th, lw = clamp(th * 0.09, 0.9, 1.4);
  const a00 = q() * 360;
  let bodies = '', nuclei = '';
  for (let i = 0; i < n; i++) {
    // a cell lying on the lining: its inner face on the lining's own circle, its back fullest in the middle and
    // tapering to both ends, each end lapping the next cell's
    const b0 = a00 + (i * 360) / n, span = 360 / n + 7, P = (rad, a) => polar(x, y, rad, a), pts = [], full = (f) => 0.1 + 0.9 * Math.pow(Math.sin(Math.PI * f), 0.5);
    for (let k = 0; k <= 12; k++) pts.push(P(r + 1.2 + th * full(k / 12) * (0.94 + 0.06 * Math.sin(i * 2.1)), b0 + (k / 12) * span));
    for (let k = 12; k >= 0; k--) pts.push(P(r + 1.2, b0 + (k / 12) * span));
    bodies += polyD(chaikin(pts, 2), true);
    if (th >= 8) { const am = b0 + span * 0.5, [nx, ny] = P(r + 1.2 + th * 0.5, am), nr = Math.min(th * 0.3, ((span * D2R) * (r + th / 2)) * 0.16); nuclei += ptsD(Array.from({ length: 8 }, (_, k) => { const v = (k / 8) * TAU; return polar(nx + Math.cos((am + 90) * D2R) * Math.cos(v) * nr * 1.5, ny + Math.sin((am + 90) * D2R) * Math.cos(v) * nr * 1.5, Math.sin(v) * nr * 0.55, am); })); }
  }
  el('path', { d: bodies, fill: ink, stroke: ink, 'stroke-width': fx(lw * 1.3), 'stroke-linejoin': 'round', transform: away(lw * 0.4), class: 'fk-pen' }, grp);
  el('path', { d: bodies, fill: mix(mu.base, mu.deep, e >= 0.999 ? 0.45 : 0.15), stroke: mix(ink, mu.core, 0.5), 'stroke-width': 0.7, 'stroke-linejoin': 'round' }, grp);
  if (nuclei) el('path', { d: nuclei, fill: mix(mu.deep, mu.core, 0.6) }, grp);
  // the lining and the lumen
  const bumps = [q() * TAU, q() * TAU + 2.2, q() * TAU + 4.1], inner = (a) => r - 1.6 - bumps.reduce((u, b) => Math.max(u, Math.min(3.2, r * 0.14) * Math.exp(-Math.pow(Math.atan2(Math.sin(a - b), Math.cos(a - b)) / 0.32, 2))), 0);
  el('path', { d: circ(x, y, r + 0.6), fill: mix(en.lit, en.sh, 0.3), stroke: mix(en.ink, en.line, 0.5), 'stroke-width': 0.8 }, grp);
  el('path', ground({ d: ptsD(Array.from({ length: 40 }, (_, k) => { const a = (k / 40) * TAU, rr = inner(a); return [x + Math.cos(a) * rr, y + Math.sin(a) * rr]; })), fill: groundAt(GROUND.blood, e), stroke: mix(en.ink, en.line, 0.6), 'stroke-width': 0.7 }), grp);
  const seen = redMix(seed);
  rbc.forEach(([u, v], i) => redBloodCell(grp, { x: x + u * r, y: y + v * r, r: Math.min(9, r * 0.32), ...seen(i, 0), emph: e >= 0.999 ? 'subject' : 'context' }));
  return { grp, x, y, r: ro + 1.4, edge: (deg, out = 0) => [...polar(x, y, ro + 1.4 + out, deg), deg], at: { lumen: [x, y] } };
}
/**
 * sprout(p, { pts, w = 18, grow = 1, emph = 'context', parent = null, seed = 1 })
 * A new capillary growing from a vessel (angiogenesis): a blind tube along pts, from the vessel it leaves to its
 * growing end, closed there by the tip cell, which feels its way with fine filopodia.
 *   pts     the whole course, its first point at or inside the parent vessel; grow: 0..1, how much of it has grown
 *           (a short one is a bud on the parent's wall)
 *   parent  the vessel it leaves: the handle vesselAlong(), venule() or capillary() returned (or just { c, w }): the
 *           sprout starts on the parent's wall and its lumen opens into the parent's
 * → { grp, tip: [x, y, deg] | null (the growing end and its heading), at(t), paint, wall }
 */
export function sprout(p, { pts, w = 18, grow = 1, emph = 'context', parent = null, seed = 1 } = {}) {
  const grp = g(p, { class: 'fk-sprout' });
  if (grow < 0.04) return { grp, tip: null };
  const full = curve(pts, 80);
  // where it leaves the parent: the first point of the course that lies beyond the middle of the parent's wall
  let t0 = 0;
  if (parent) { const pw = parent.w / 2, far = (q) => parent.c.pts.reduce((m, v) => Math.min(m, Math.hypot(v[0] - q[0], v[1] - q[1])), Infinity); while (t0 < 0.9 && far(full.at(t0)) < pw) t0 += 0.01; }
  const t1 = Math.min(1, t0 + Math.max((1 - t0) * grow, (w * 0.9) / full.len)), steps = Math.max(8, Math.round(((t1 - t0) * full.len) / 6));
  // drawn from its tip back to its root, so that the blind end is the curve's start
  const C = curve(Array.from({ length: steps + 1 }, (_, i) => { const [x, y] = full.at(t1 - ((t1 - t0) * i) / steps); return [x, y]; }), Math.max(24, steps * 2));
  const V = vesselAlong(grp, { c: C, w, kind: 'blood', emph, blind: true, seed });
  // the blind end is a half round about the point half a width in from the curve's start (vesselAlong's `blind`)
  const [tx, ty, td] = C.at(Math.min(0.9, w / 2 / C.len)), out = td + 180, en = tone('endothelium', emph);
  // the mouth: the sprout's lumen carried through the parent's wall
  if (parent) { const [rx, ry, rd] = C.at(1), tw = (parent.wall || V.wall) + 2.5, a = polar(rx, ry, w / 2 - V.wall / 2, rd - 90), b = polar(rx, ry, -w / 2 + V.wall / 2, rd - 90); el('path', ground({ d: polyD([polar(...a, -1.5, rd), polar(...a, tw, rd), polar(...b, tw, rd), polar(...b, -1.5, rd)], true), fill: V.paint.lumen }), grp); }
  // the tip cell: its nucleus in the cap, its filopodia fanned ahead
  const q = rng(seed * 17 + 3);
  let fil = '';
  for (const da of [-52, -20, 8, 38]) { const a0 = out + da + (q() - 0.5) * 12, b0 = polar(tx, ty, w / 2 + V.wall * 0.4, a0), L = w * (0.5 + q() * 0.45), b1 = polar(...b0, L * 0.55, a0 + (q() - 0.5) * 30), b2 = polar(...b1, L * 0.45, a0 + (q() - 0.5) * 50); fil += I.stroke(I.spline([b0, b1, b2], false, 0.5), Math.max(1.2, V.wall * 0.42), 0.4, null, 1); }
  el('path', { d: fil, fill: mix(V.paint.ink, en.line, 0.35), class: 'fk-pen' }, grp);
  if (w >= 12) { const [nx, ny] = polar(tx, ty, w * 0.2, out), nr = Math.min(w * 0.2, 6); el('path', { d: ptsD(Array.from({ length: 10 }, (_, k) => { const v = (k / 10) * TAU; return polar(...polar(nx, ny, Math.cos(v) * nr * 0.7, out), Math.sin(v) * nr * 1.25, out + 90); })), fill: en.nuc, stroke: mix(en.ink, en.line, 0.6), 'stroke-width': 0.6 }, grp); }
  return { grp, tip: [...polar(tx, ty, w / 2 + V.wall / 2, out), out], at: (t) => C.at(1 - t), paint: V.paint, wall: V.wall };
}
/**
 * lymphCapillary(p, { pts | c, w = 20, flaps = [], valves = [], anchors = true, emph = 'context', seed = 1 })
 * A lymph capillary where it begins in the tissue: vesselAlong()'s lymphatic, closed at its start by a rounded blind
 * end, with flap junctions where its wall's cells overlap loosely (flaps: [t] or [{ t, side }]; by default the side
 * alternates) and the fine anchoring filaments that tie its wall to the tissue and pull the flaps open when the
 * tissue swells (anchors: false leaves them out).
 * → vesselAlong()'s return, and flaps: [{ x, y, n, t, side }]: each flap's opening on the wall and the screen
 *   angle of the wall's outward normal there (fluid and cells enter against it)
 */
export function lymphCapillary(p, { pts = null, c = null, w = 20, flaps = [], valves = [], anchors = true, emph = 'context', seed = 1 } = {}) {
  const C = courseC({ c, pts }), list = flaps.map((f, i) => (typeof f === 'number' ? { t: f, side: i % 2 ? -1 : 1 } : { side: 1, ...f })), grp = g(p, { class: 'fk-lymph-capillary' });
  const e = emphOf(emph), q = rng(seed * 13 + 9);
  if (anchors) {
    // under the vessel, so that each filament leaves the wall's outer face
    let d = '';
    for (const sg of [1, -1]) for (let s = w * (sg > 0 ? 0.9 : 1.5); s < C.len - 6; s += w * (1.3 + q() * 0.9)) { const [x, y, deg] = C.at(s / C.len), a = deg - 90 * sg + (q() - 0.5) * 40, b0 = polar(x, y, w / 2, deg - 90 * sg), L = w * (0.5 + q() * 0.45); d += polyD([b0, polar(...b0, L * 0.5, a + 12), polar(...b0, L, a - 6)]); }
    el('path', { d, fill: 'none', stroke: groundAt(mix(COLLAGEN.deep, PAPER, e >= 0.999 ? 0.1 : 0.4), e), 'stroke-width': 0.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, grp);
  }
  const V = vesselAlong(grp, { c: C, w, kind: 'lymph', emph, blind: true, flaps: list, valves, seed });
  return { ...V, grp, flaps: list.map((f) => { const [x, y, deg] = C.at(f.t), n = deg - 90 * f.side; return { ...f, x: x + Math.cos(n * D2R) * w / 2, y: y + Math.sin(n * D2R) * w / 2, n }; }) };
}

// ------------------------------------------------------------------ bone marrow and thymus
const roundedBox = (x, y, w, h, rx) => regionOf({ x, y, w, h, rx });
/** the pen's line round a closed polygon: thin toward the light, swelling away from it (fill it evenodd) */
const penRing = (pts, w, lo = 0.65, hi = 1.4) => { const step = Math.max(1, Math.round(pts.length / 44)); return I.ring([I.spline(pts.filter((_, i) => i % step === 0), true, 0.5)], w, I.LIGHT, 1, lo, hi); };
/**
 * The outlines at which a field f(x, y) falls below 0, in a box, found on a grid of step px: → [[[x, y], ...], ...],
 * closed polygons (marching squares; the box's own border is taken as outside).
 */
function outlinesOf(f, [x0, y0, x1, y1], step) {
  const nx = Math.max(2, Math.ceil((x1 - x0) / step)) + 1, ny = Math.max(2, Math.ceil((y1 - y0) / step)) + 1, sx = (x1 - x0) / (nx - 1), sy = (y1 - y0) / (ny - 1), V = new Float64Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) V[j * nx + i] = i && j && i < nx - 1 && j < ny - 1 ? f(x0 + i * sx, y0 + j * sy) : Math.max(1e-3, f(x0 + i * sx, y0 + j * sy));
  // an edge of the grid is named by its first corner and its direction; each cell joins the edges its outline crosses
  const next = new Map(), cross = (i, j, k) => { const a = V[j * nx + i], b = k ? V[(j + 1) * nx + i] : V[j * nx + i + 1], u = a / (a - b); return k ? [x0 + i * sx, y0 + (j + u) * sy] : [x0 + (i + u) * sx, y0 + j * sy]; };
  const at = new Map(), link = (a, b) => { const A = a.join(), B = b.join(); at.set(A, a); at.set(B, b); next.set(A, B); };
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const c = (V[j * nx + i] < 0 ? 1 : 0) | (V[j * nx + i + 1] < 0 ? 2 : 0) | (V[(j + 1) * nx + i + 1] < 0 ? 4 : 0) | (V[(j + 1) * nx + i] < 0 ? 8 : 0);
    if (!c || c === 15) continue;
    const T = [i, j, 0], R = [i + 1, j, 1], B = [i, j + 1, 0], L = [i, j, 1];
    // walked with the inside on the right hand, so that every outline closes on itself
    const W = { 1: [[T, L]], 2: [[R, T]], 3: [[R, L]], 4: [[B, R]], 5: [[T, L], [B, R]], 6: [[B, T]], 7: [[B, L]], 8: [[L, B]], 9: [[T, B]], 10: [[R, T], [L, B]], 11: [[R, B]], 12: [[L, R]], 13: [[T, R]], 14: [[L, T]] }[c];
    for (const [a, b] of W) link(a, b);
  }
  const out = [];
  while (next.size) { const k0 = next.keys().next().value, pts = []; let k = k0; while (next.has(k)) { const b = next.get(k); next.delete(k); pts.push(cross(...at.get(k))); k = b; } if (pts.length > 5) out.push(pts); }
  return out;
}
/**
 * boneMarrow(p, { x, y, w, h, rim = 11, rx = 22, fat = 'auto', trabeculae = 1, sinusoid = 'right', emph = 'context', seed = 1 })
 * A piece of spongy bone with its marrow, as the ground of a scene. Bone comes in from the corners and edges as
 * trabeculae, struts of uneven thickness that branch and join (their layers as fine lines, an osteocyte here and there
 * between them); the marrow between them is a pale rose field with fat cells of unlike size, each an empty round with
 * its nucleus pressed to the rim; along one side runs a sinusoid, the wide thin-walled vessel new blood cells leave by,
 * its lining broken here and there. The piece has no frame: where it ends it is only uneven tint. The middle is
 * left clear and is ground: the figure's cells and names sit on it.
 *   rim         the struts' thickness, about; rx: how far the piece's corners are rounded
 *   trabeculae  how many spurs reach from the struts into the space; fat: fat cells (a number, or 'auto' by the size)
 *   sinusoid    the side it runs along: 'right' | 'left' | false
 * → { grp, box: { x, y, w, h } (the clear space in the middle, a spur or a fat cell at its edge apart),
 *     inside(x, y, m = 0) (in the marrow, clear of bone and sinusoid by m), sinusoid: { x, w } | null (its middle, its width) }
 */
export function boneMarrow(p, { x, y, w, h, rim = 11, rx = 22, fat = 'auto', trabeculae = 1, sinusoid = 'right', emph = 'context', seed = 1 } = {}) {
  const grp = g(p, { class: 'fk-marrow' }), e = emphOf(emph), ink = inkAt(emph), c = quiet(COLLAGEN, Math.max(e, 0.4)), q = rng(seed * 71 + 3), m = Math.min(w, h);
  const bone = groundAt(mix(c.base, PAPER, 0.34), e), marrow = groundAt(GROUND.marrow, e), en = tone('endothelium', e >= 0.999 ? 'context' : 'faint'), flip = sinusoid === 'left' ? -1 : 1;
  // the piece: the box with soft, uneven edges
  const ph = q() * TAU, soft = Math.min(rim * 0.34, m * 0.045), base = denser(roundedBox(x + soft, y + soft, w - 2 * soft, h - 2 * soft, Math.min(rx, m * 0.4)).pts, 6, true);
  const piece = regionOf({ pts: grown(base, 0).map((o, i) => { const a = (i / base.length) * TAU, d = soft * (0.6 * Math.sin(5 * a + ph) + 0.4 * Math.sin(9 * a + ph * 2)), l = Math.hypot(o[0] - x - w / 2, o[1] - y - h / 2) || 1; return [o[0] + ((o[0] - x - w / 2) / l) * d, o[1] + ((o[1] - y - h / 2) / l) * d]; }) });
  const id = uid(p, 'bm');
  el('path', { d: ptsD(piece.pts.filter((_, i) => i % 2 === 0)) }, el('clipPath', { id }, grp));
  el('path', ground({ d: ptsD(piece.pts.filter((_, i) => i % 2 === 0)), fill: marrow }), grp);
  const inner = g(grp, { 'clip-path': `url(#${id})`, 'data-fk-ground': '' });
  // the bone's skeleton: struts as [[x, y, half-thickness], ...] in shares of the box, mirrored for a sinusoid on the left
  const U = (u) => (flip > 0 ? x + u * w : x + (1 - u) * w), r0 = rim * 0.5, jit = (k) => (q() - 0.5) * k, py = (v) => y + v * h, sw = sinusoid ? clamp(rim * 1.7, 9, w * 0.17) : 0;
  const run = 0.58 + q() * 0.1, struts = [
    // from the upper corner along the top, thinning and swelling, and down the near side
    [[U(-0.02), y - r0 * 0.2, r0 * 2.6], [U(0.15), y + r0 * (0.5 + q() * 0.5), r0 * 1.5], [U(0.33), y + r0 * 0.5, r0 * 1.0], [U(run), y + r0 * 0.1, r0 * 1.45], [U(run + 0.2), y - r0 * 1.3, r0 * 0.8]],
    [[U(-0.02), y - r0 * 0.2, r0 * 2.6], [U(0) + flip * r0 * 0.8, py(0.34), r0 * 1.35], [U(0) + flip * r0 * 0.35, py(0.58), r0 * 0.9], [U(0) - flip * r0 * 0.7, py(0.8), r0 * 0.9]],
    // from the foot, a low arch that leaves the edge and returns to it
    [[U(0.07 + q() * 0.05), py(1) + r0 * 0.6, r0 * 1.7], [U(0.2), py(1) - r0 * 0.7, r0 * 1.0], [U(0.4), py(1) - r0 * 0.2, r0 * 1.25], [U(0.55 + q() * 0.08), py(1) + r0 * 1.2, r0 * 1.1]],
  ];
  // a strut across the upper corner, that closes a small space of marrow off
  const cu = clamp((rim * 4) / w, 0.12, 0.3), cv = clamp((rim * 3.7) / h, 0.2, 0.46);
  struts.push([[U(cu), y + r0 * 0.7, r0 * 0.95], [U(cu * 0.84), py(cv * 0.66), r0 * 0.58], [U(0) + flip * r0 * 0.8, py(cv), r0 * 0.95]]);
  for (let i = 0; i < trabeculae; i++) {
    // spurs: the first from the top, the next from the foot, each leaning, with a short branch, the ends a little swollen
    const top = i % 2 === 0, u = top ? run - 0.06 + q() * 0.08 - (i >> 1) * 0.2 : 0.3 + q() * 0.14 + (i >> 1) * 0.16, L = m * (0.17 + q() * 0.06) + r0 * 0.6, a = top ? y + r0 * 0.5 : py(1) - r0 * 0.4, dir = top ? 1 : -1, lean = jit(0.4) * L - flip * L * 0.45, B = [U(u) + lean * 0.42, a + dir * L * 0.5, r0 * 0.72];
    struts.push([[U(u), a, r0 * 1.35], B, [U(u) + lean, a + dir * L, r0 * 0.85]]);
    if (m > 80 && !(i % 3)) struts.push([B, [B[0] + flip * L * 0.34, B[1] + dir * L * 0.3, r0 * 0.62]]);
  }
  const segs = struts.flatMap((s) => s.slice(1).map((b, i) => [s[i], b])), kk = r0 * 0.9;
  const field = (px, qy) => {
    let d = 1e3;
    for (const [a, b] of segs) {
      const vx = b[0] - a[0], vy = b[1] - a[1], t = clamp(((px - a[0]) * vx + (qy - a[1]) * vy) / (vx * vx + vy * vy || 1), 0, 1), s = Math.hypot(px - a[0] - vx * t, qy - a[1] - vy * t) - (a[2] + (b[2] - a[2]) * t);
      const hh = Math.max(kk - Math.abs(d - s), 0) / kk; d = Math.min(d, s) - (hh * hh * kk) / 4;
    }
    return d + r0 * 0.16 * Math.sin(px * 0.16 + ph) * Math.sin(qy * 0.19 + ph * 1.7);
  };
  // the sinusoid's two sides, wandering a little apart
  const sx = sinusoid ? U(1) - flip * sw * 0.72 : 0, bend = 2.6 + (h / m) * 1.6, side = (v, k) => [sx + flip * k * sw * (0.5 + 0.12 * Math.sin(v * bend * 1.7 + ph * 2 + k * 0.8)) + flip * sw * 0.34 * Math.sin(v * bend + ph), py(v)];
  const clearS = (px, qy) => (sinusoid ? (side((qy - y) / h, -1)[0] - px) * flip : 1e3), inmost = sinusoid ? Math.min(...Array.from({ length: 21 }, (_, i) => flip * side(i / 20, -1)[0])) : 0;
  // marrow's own crowd, tone on tone, thinner toward the middle where the figure's things stand
  {
    let d = '';
    const cr = clamp(m * 0.03, 2.2, 3.6), step = cr * 3.1;
    for (let j = 0; j * step < h; j++) for (let i = 0; i * step < w; i++) { const px = x + (i + 0.5 + (j % 2) * 0.5) * step + jit(cr * 1.6), qy = y + (j + 0.5) * step + jit(cr * 1.6), k = 0.75 + q() * 0.55, mid = Math.min(1, Math.hypot((px - x - w / 2) / (w * 0.42), (qy - y - h / 2) / (h * 0.42))); if (q() < 0.3 + 0.55 * mid && clearS(px, qy) > cr && field(px, qy) > cr) d += circ(px, qy, cr * k); }
    el('path', { d, fill: mix(marrow, CELL.rbc.cyt.base, 0.1), 'data-fk-ground': '' }, inner);
  }
  // fat cells: empty rounds of unlike size, near the bone and the edges, one in the space closed off at the corner
  const nf = fat === 'auto' ? Math.round(clamp((w * h) / 5200, 2, 10)) : fat || 0, placed = [], tries = [[U(cu * 0.42), py(cv * 0.5), rim * 0.62]];
  for (let k = 0; k < 500 && placed.length < nf; k++) {
    const [px, qy, fr] = tries.pop() || [x + q() * w, y + q() * h, m * ([0.105, 0.05, 0.075][placed.length % 3] + q() * 0.025)], edge = Math.min(px - x, x + w - px, qy - y, y + h - qy), off = field(px, qy);
    if (off < fr + 1.4 || clearS(px, qy) < fr + 1 || edge < fr * 0.7 || (k && edge > m * 0.13 + fr * 0.55) || placed.some(([ax, ay, ar]) => Math.hypot(ax - px, ay - qy) < ar + fr + 0.8)) continue;
    placed.push([px, qy, fr]);
  }
  if (placed.length) {
    let fd = '', nd = '';
    placed.forEach(([px, qy, fr], k) => { fd += ptsD(Array.from({ length: 11 }, (_, j) => { const a = (j / 11) * TAU, rr = fr * (1 + 0.05 * Math.sin(2 * a + k) + 0.04 * Math.sin(3 * a + k * 2)); return [px + Math.cos(a) * rr, qy + Math.sin(a) * rr]; })); if (fr > 4) { const a = 40 + k * 137; nd += ptsD(Array.from({ length: 8 }, (_, j) => { const b = (j / 8) * TAU; return polar(...polar(px, qy, fr * 0.93, a), Math.hypot(Math.cos(b) * fr * 0.07, Math.sin(b) * fr * 0.27), a + Math.atan2(Math.sin(b) * 0.27, Math.cos(b) * 0.07) / D2R); })); } });
    el('path', { d: fd, fill: mix(marrow, INK.paper, 0.78), stroke: groundAt(mix(marrow, CELL.rbc.cyt.core, 0.42), e), 'stroke-width': 0.9, 'data-fk-ground': '' }, inner);
    el('path', { d: nd, fill: groundAt(mix(marrow, CELL.rbc.cyt.core, 0.42), e), 'data-fk-ground': '' }, inner);
  }
  if (sinusoid) {
    const V = Array.from({ length: 15 }, (_, i) => -0.06 + (i / 14) * 1.12), A = V.map((v) => side(v, -1)), B = V.map((v) => side(v, 1));
    el('path', { d: polyD([...I.flat(I.spline(A, false, 0.5), 4), ...I.flat(I.spline(B, false, 0.5), 4).reverse()], true), fill: groundAt(mix(GROUND.blood, BLOOD.base, 0.2), e), 'data-fk-ground': '' }, inner);
    // its lining: thin cells end to end, with gaps between them where cells slip through, a nucleus bulging here and there
    let wall = '', nuc = '';
    for (const S of [A, B]) { let v0 = q() * 0.05; while (v0 < 1) { const v1 = Math.min(1.02, v0 + (rim * 2.6 + q() * rim * 2) / h), at1 = (v) => { const f = clamp(((v + 0.06) / 1.12) * 14, 0, 13.99), i = Math.floor(f); return [lerp(S[i][0], S[i + 1][0], f - i), lerp(S[i][1], S[i + 1][1], f - i)]; }; wall += I.stroke(I.spline([0, 0.25, 0.5, 0.75, 1].map((z) => at1(lerp(v0, v1, z))), false, 0.5), 1.6, 1.6, null, 1); const [nx, ny] = at1(lerp(v0, v1, 0.4 + q() * 0.2)); nuc += ptsD(Array.from({ length: 8 }, (_, j) => { const b = (j / 8) * TAU; return [nx + Math.cos(b) * 1.5, ny + Math.sin(b) * Math.min(4, rim * 0.4)]; })); v0 = v1 + clamp(3.5 / h, 0.02, 0.06); } }
    el('path', { d: wall, fill: mix(en.line, en.ink, 0.35) }, inner);
    el('path', { d: nuc, fill: en.nuc, stroke: mix(en.ink, en.line, 0.6), 'stroke-width': 0.6 }, inner);
    const nr = Math.max(2, Math.round(h / (sw * 1.5))), seen = redMix(seed);
    for (let i = 0; i < nr; i++) { const v = (i + 0.35 + q() * 0.4) / nr, a = side(v, -1), b = side(v, 1), k0 = 0.34 + q() * 0.3, rr = clamp(sw * (0.24 + q() * 0.06), 2.4, 7), m = Math.min(0.5, (rr + 2.6) / Math.abs(b[0] - a[0])); q(); redBloodCell(inner, { x: lerp(a[0], b[0], clamp(k0, m, 1 - m)), y: a[1], r: rr, ...seen(i, 90), emph: e >= 0.999 ? 'context' : 'faint' }); }
  }
  // the bone, over the marrow: cut by the piece's edge, its line only where it faces the marrow
  const loops = outlinesOf(field, [x - rim, y - rim, x + w + rim, y + h + rim], clamp(rim * 0.24, 1.6, 3)).map((P) => { const T2 = P.filter((_, i) => i % 2 === 0); return T2.map((o, i) => { const a = T2[(i - 1 + T2.length) % T2.length], b = T2[(i + 1) % T2.length]; return [(a[0] + 2 * o[0] + b[0]) / 4, (a[1] + 2 * o[1] + b[1]) / 4]; }); }), dB = loops.map((P) => ptsD(P)).join('');
  el('path', { d: dB, fill: ink, 'fill-rule': 'evenodd', stroke: ink, 'stroke-width': 1.7, transform: away(0.45), class: 'fk-pen' }, inner);
  el('path', { d: dB, fill: bone, 'fill-rule': 'evenodd', 'data-fk-ground': '' }, inner);
  if (rim >= 6) {
    // its layers, and the osteocytes that lie between them
    const layers = [0.3, 0.68].map((k) => outlinesOf((px, qy) => field(px, qy) + r0 * k, [x - rim, y - rim, x + w + rim, y + h + rim], clamp(rim * 0.26, 1.8, 3)).map((P) => ptsD(P.filter((_, i) => i % 2 === 0))).join('')).join('');
    el('path', { d: layers, fill: 'none', stroke: mix(bone, c.deep, 0.5), 'stroke-width': 0.7 }, inner);
    let cells = '';
    for (const [a, b] of segs) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(L / (rim * 1.5)); for (let i = 0; i < n; i++) { const t = (i + 0.3 + q() * 0.4) / n, dg = Math.atan2(b[1] - a[1], b[0] - a[0]) / D2R, o = jit(0.9) * lerp(a[2], b[2], t), [ox, oy] = polar(lerp(a[0], b[0], t), lerp(a[1], b[1], t), o, dg + 90); if (field(ox, oy) > -1.8) continue; cells += ptsD(Array.from({ length: 6 }, (_, k) => { const v = (k / 6) * TAU; return polar(...polar(ox, oy, Math.cos(v) * clamp(rim * 0.2, 1.5, 2.6), dg), Math.sin(v) * clamp(rim * 0.085, 0.7, 1.1), dg + 90); })); } }
    el('path', { d: cells, fill: mix(bone, c.core, 0.62) }, inner);
  }
  const near = rim * 1.3, x0 = flip < 0 ? -inmost + 3 : x + near, x1 = flip < 0 ? x + w - near : sinusoid ? inmost - 3 : x + w - rim * 0.5;
  return { grp, box: { x: x0, y: y + near, w: x1 - x0, h: h - 2 * near }, inside: (px, qy, mm = 0) => piece.inside(px, qy, mm) && field(px, qy) >= mm && clearS(px, qy) >= mm, sinusoid: sinusoid ? { x: sx, w: sw } : null };
}
/**
 * thymusLobule(p, { cx, cy, rx, ry, medulla = {}, cells = true, clear = [], emph = 'context', seed = 1, lw = 1.6 })
 * One lobule of the thymus as a map: inside its capsule the cortex, packed with thymocytes (so it is the darker zone),
 * and within that the medulla, paler, where they are few. No wall between the two: the crowd thins.
 *   medulla  { dx, dy, rx, ry }: its centre's offset from the lobule's, and its radii (by default 0.46 of the lobule's)
 *   cells: false leaves the thymocytes out (the two tints alone); clear: boxes [x, y, w, h] in the
 *   medulla that none of its cells reaches into, for its name (a name in the packed cortex is haloed in that zone's
 *   own tint: cortex.getAttribute('fill'))
 * → { grp, cortex, medulla, d: { cortex, medulla }, zoneAt(x, y) → 'cortex' | 'medulla' | null, at: { medulla, cortex },
 *     rim(deg), medullaRim(deg), zoneLine(zone, inset = 0) }
 *   cortex, medulla: the two fills' elements; d: their outlines as path data; rim, medullaRim: where the ray from the
 *   zone's own centre at screen angle deg leaves it, [x, y, normalDeg]; zoneLine: a zone's outline as path data, inset
 *   px inside it (a locator's line at half its width or more inside leaves the capsule in sight)
 */
export function thymusLobule(p, { cx, cy, rx, ry, medulla: med = {}, cells = true, clear = [], emph = 'context', seed = 1, lw = 1.6 } = {}) {
  const grp = g(p, { class: 'fk-thymus' }), e = emphOf(emph), ink = inkAt(emph), cap = quiet(COLLAGEN, Math.max(e, 0.4)), q = rng(seed * 37 + 11);
  const lob = regionOf({ cx, cy, rx, ry, R: (t) => (1 / Math.sqrt((Math.cos(t) / rx) ** 2 + (Math.sin(t) / ry) ** 2)) * (1 + 0.03 * Math.cos(5 * t + 0.4)) });
  const mx = cx + (med.dx ?? 0), my = cy + (med.dy ?? 0), mrx = med.rx ?? rx * 0.46, mry = med.ry ?? ry * 0.46;
  const mdl = regionOf({ cx: mx, cy: my, rx: mrx, ry: mry, R: (t) => (1 / Math.sqrt((Math.cos(t) / mrx) ** 2 + (Math.sin(t) / mry) ** 2)) * (1 + 0.07 * Math.cos(3 * t + 1)) });
  const capW = clamp(Math.min(rx, ry) * 0.03, 1.6, 4), outer = grown(lob.pts, capW);
  const epi = CELL.epithelium.cyt, cortexT = groundAt(mix(PAPER, CELL.thymocyte.cyt.core, 0.42), e), medT = groundAt(mix(INK.paper, epi.base, 0.08), e);
  el('path', { d: polyD(outer, true), fill: groundAt(mix(cap.base, cap.deep, 0.3), e) }, grp);
  const cortex = el('path', ground({ d: lob.d, fill: cortexT, stroke: innerInk(cap, emph), 'stroke-width': 0.8 }), grp);
  const medulla = el('path', ground({ d: mdl.d, fill: medT }), grp);
  if (cells) {
    // thymocytes, as large as the lobule bears and each with its nucleus, which nearly fills it: packed in the cortex,
    // eased apart until they touch; across the border into the medulla the same crowd thins, each cell farther from the next
    const rc = clamp(Math.min(rx, ry) * 0.055, 2.6, 4.2), ty = quiet(CELL.thymocyte.cyt, 0.3 + 0.7 * e), tn = quiet(CELL.thymocyte.nuc, 0.4 + 0.6 * e);
    let bodies = '', nuclei = '';
    const crowd = pack(lob, { cell: rc * 1.02, seed, vary: 0.2 }), [bx0, by0, bx1, by1] = lob.box;
    // (the holes that a packing leaves, filled with smaller ones, the wider holes first: a raster of the places still free)
    const st = rc * 0.4, nx = Math.ceil((bx1 - bx0) / st), ny = Math.ceil((by1 - by0) / st);
    for (const rs of [rc * 0.86, rc * 0.68]) {
      const taken = new Uint8Array(nx * ny);
      const mark = (o) => {
        const R = (o.r + rs) * 0.88, u = (o.x - bx0) / st, v = (o.y - by0) / st, w = R / st;
        for (let j = Math.max(0, Math.ceil(v - w)); j <= Math.min(ny - 1, v + w); j++) for (let i = Math.max(0, Math.ceil(u - w)); i <= Math.min(nx - 1, u + w); i++) if ((i - u) ** 2 + (j - v) ** 2 < w * w) taken[j * nx + i] = 1;
      };
      crowd.forEach(mark);
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const x = bx0 + i * st, y = by0 + j * st;
        if (!taken[j * nx + i] && lob.inside(x, y, rs)) { const o = { x, y, r: rs }; crowd.push(o); mark(o); }
      }
    }
    const few = buckets(rc * 5);
    for (const { x, y, r } of crowd.map((o) => [q(), o]).sort((a, b) => a[0] - b[0]).map((o) => o[1])) {
      const a = q() * TAU, k = r * 0.96;
      if (mdl.inside(x, y)) {
        if (clear.some(([u, v, w, h]) => x > u - r && x < u + w + r && y > v - r && y < v + h + r)) continue;
        const gap = rc * lerp(2, 4.8, seg(nearest(mdl.pts, x, y).d, 0, mry * 0.7));
        let free = true;
        few.near(x, y, (o) => { if (Math.hypot(o.x - x, o.y - y) < gap) free = false; });
        if (!free) continue;
        few.add({ x, y });
      }
      bodies += circ(x, y, k); nuclei += circ(x + Math.cos(a) * k * 0.08, y + Math.sin(a) * k * 0.08, k * 0.68);
    }
    el('path', ground({ d: bodies, fill: mix(ty.base, ty.deep, 0.3), stroke: mix(ty.core, ink, 0.2), 'stroke-width': fx(clamp(rc * 0.14, 0.4, 0.7)) }), grp);
    el('path', ground({ d: nuclei, fill: mix(tn.base, ty.core, 0.5) }), grp);
  }
  el('path', { d: penRing(outer, lw), fill: ink, 'fill-rule': 'evenodd', class: 'fk-pen' }, grp);
  const zoneAt = (px, py) => (mdl.inside(px, py) ? 'medulla' : lob.inside(px, py) ? 'cortex' : null);
  const zoneLine = (zone, inset = 0) => { const reg = zone === 'medulla' ? mdl : lob; return inset ? polyD(grown(reg.pts, -inset), true) : reg.d; };
  const [ex, ey] = lob.rim(Math.atan2(cy - my, cx - mx) / D2R || -90), [fx0, fy0] = mdl.rim(Math.atan2(cy - my, cx - mx) / D2R || -90);
  return { grp, cortex, medulla, d: { cortex: lob.d, medulla: mdl.d }, zoneAt, at: { medulla: [mx, my], cortex: [(ex + fx0) / 2, (ey + fy0) / 2] }, rim: lob.rim, medullaRim: mdl.rim, zoneLine };
}

// ------------------------------------------------------------------ the nucleus
/** a membrane as one line on the outline d: the pen's ink under a band of the membrane's tint → [casing, line] */
function membraneLine(p, d, ink, leaf, lw) {
  const e = clamp(lw * 0.28, 0.55, 1), casing = el('path', { d, fill: 'none', stroke: ink, 'stroke-width': fx(lw + 2 * e), 'stroke-linejoin': 'round', transform: away(e * 0.4), class: 'fk-pen' }, p);
  return [casing, el('path', { d, fill: 'none', stroke: leaf, 'stroke-width': fx(lw), 'stroke-linejoin': 'round' }, p)];
}
/**
 * nuclearEnvelope(p, { x0, x1, y, th = 16, side = 1, pores = [], pw, entity = 'healthy', emph = 'subject', ribosomes = 'auto' })
 * nuclearEnvelope(p, { cx, cy, r, a0 = 0, a1 = 360, ... })
 * The nuclear envelope seen edge on, in close-up: two membranes with the narrow space between them, which run into
 * one another round every pore, so that each stretch between two pores is a flattened sac. In each opening sits a
 * pore complex: the ring that holds it open (cut through: a block on either side), fine filaments toward the
 * cytoplasm, and the basket that hangs into the nucleus. Ribosomes stud the outer membrane.
 * Straight from x0 to x1 along y (its middle), or round an arc of radius r from a0 to a1 (degrees). Under th 12 it is
 * two fine lines that stop short at each pore, with a bead of the pore's ring at either lip.
 *   th       its whole thickness; side: 1 puts the nucleus below a straight envelope (inside an arc), -1 above
 *   pores    where they are: x for a straight envelope, degrees on an arc; pw: a pore's width (the opening between
 *            the two sacs; by default 1.2 th, at least 10; under th 12, th and at least 6)
 *   entity   the cell whose membranes these are (their tint); ribosomes: on the outer membrane ('auto': from th 12)
 * The nucleoplasm is the figure's own ground: this draws the envelope alone. Where it runs on out of the picture its
 * two membranes simply end, uncapped.
 * → { grp, sacs: [g], pores: [{ grp, x, y, in: [x, y], out: [x, y] }], th }
 *   pores[i]: its group (to fade or light), the middle of its channel, and the points just inside the nucleus (below
 *   the basket) and just outside in the cytoplasm, for what passes through
 */
export function nuclearEnvelope(p, { x0 = 0, x1 = 0, y = 0, cx = null, cy = 0, r = 0, a0 = 0, a1 = 360, th = 16, side = 1, pores = [], pw = null, entity = 'healthy', emph = 'subject', ribosomes = 'auto' } = {}) {
  const grp = g(p, { class: 'fk-envelope' }), arc = cx != null, dir = a1 >= a0 ? 1 : -1, len = arc ? Math.abs(a1 - a0) * D2R * r : x1 - x0, ring = arc && Math.abs(a1 - a0) >= 359.9;
  // u along the envelope, v across it: negative toward the cytoplasm, positive toward the nucleus
  const at = arc ? (u, v) => polar(cx, cy, r - side * v, a0 + (dir * u) / (r * D2R)) : (u, v) => [x0 + u, y + side * v];
  const uOf = (q) => (arc ? ((((q - a0) * dir) % 360 + 360) % 360) * D2R * r : q - x0);
  const t = tone(entity, emph), e = emphOf(emph), ink = t.ink, h = th / 2, fine = th < 12, W = pw ?? (fine ? Math.max(6, th) : Math.max(10, th * 1.2)), lw = fine ? clamp(th * 0.13, 0.9, 1.4) : clamp(th * 0.2, 1.4, 4.2);
  const leaf = mix(t.lit, t.sh, 0.5), lumen = mix(t.wash, INK.paper, 0.55);
  const us = pores.map(uOf).sort((a, b) => a - b);
  // the sacs: from one pore's edge to the next one's
  const spans = [];
  if (!us.length) spans.push([0, len, false, false]);
  else if (ring) us.forEach((u, i) => spans.push([u + W / 2, (i < us.length - 1 ? us[i + 1] : us[0] + len) - W / 2, true, true]));
  else { spans.push([0, us[0] - W / 2, false, true]); us.forEach((u, i) => spans.push([u + W / 2, i < us.length - 1 ? us[i + 1] - W / 2 : len, true, i < us.length - 1])); }
  const hi = h - lw / 2, sacs = [];
  let dots = '';
  for (const [a, b, ra, rb] of spans) {
    if (b - a < 2) continue;
    // a round end where it turns at a pore, a square one, left uncapped, where the envelope runs on out of the picture
    const end = (u, sg, round) => (round ? Array.from({ length: 7 }, (_, k) => { const v = -Math.PI / 2 + (k / 6) * Math.PI; return [u - sg * hi + sg * Math.cos(v) * hi, sg * Math.sin(v) * hi]; }) : [[u, -sg * hi], [u, sg * hi]]);
    const P = [...end(b, 1, rb), ...end(a, -1, ra)], whole = ring && !us.length;
    const dd = whole ? [hi, -hi].map((v) => polyD(denser([[0, v], [len, v]], 4).map(([u, vv]) => at(u, vv)), true)).join('') : polyD(denser(P, 4, true).map(([u, v]) => at(u, v)), true);
    const sg = g(grp, { class: 'fk-envelope-sac' });
    el('path', ground({ d: whole ? polyD(denser([[0, 0], [len, 0]], 4).map(([u, v]) => at(u, v)), true) : dd, fill: whole ? 'none' : lumen, ...(whole ? { stroke: lumen, 'stroke-width': fx(th - lw) } : {}) }), sg);
    const bent = (Q) => polyD(denser(Q, 4).map(([u, v]) => at(u, v)));
    if (fine) el('path', { d: whole ? dd : bent([[a, -hi], [b, -hi]]) + bent([[a, hi], [b, hi]]), fill: 'none', stroke: mix(ink, t.line, 0.4), 'stroke-width': fx(lw), 'stroke-linecap': 'round', class: 'fk-pen' }, sg);
    else membraneLine(sg, whole || (ra && rb) ? dd : ra || rb ? bent(rb ? [[a, -hi], ...end(b, 1, true), [a, hi]] : [[b, hi], ...end(a, -1, true), [b, -hi]]) : bent([[a, -hi], [b, -hi]]) + bent([[a, hi], [b, hi]]), ink, leaf, lw);
    sacs.push(sg);
    // ribosomes on the outer membrane, the face toward the cytoplasm
    if (ribosomes === true || (ribosomes === 'auto' && th >= 12)) { const rr = clamp(th * 0.085, 1, 1.9); for (let u = a + (ra ? hi : 2) + rr * 2; u < b - (rb ? hi : 2) - rr; u += rr * 4.2) { const [px, py] = at(u, -h - rr * 0.9); dots += circ(px, py, rr); } }
  }
  if (dots) el('path', { d: dots, fill: mix(t.nuc, t.line, 0.3), stroke: mix(ink, t.line, 0.6), 'stroke-width': 0.5 }, grp);
  // the pore complexes
  const pc = quiet(MOL.linker, 0.25 + 0.75 * e), role = { lit: pc.paper, sh: mix(pc.paper, pc.base, 0.45), line: mix(pc.deep, ink, 0.4), ink: mix(pc.deep, ink, 0.5) };
  const list = us.map((u) => {
    const pg = g(grp, { class: 'fk-pore' }), bw = W * 0.27, line = (pts, sw) => el('path', { d: polyD(pts.map(([a, b]) => at(a, b))), fill: 'none', stroke: role.line, 'stroke-width': sw, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, pg);
    if (fine) { let d = ''; for (const sg of [-1, 1]) d += circ(...at(u + sg * (W / 2 + 0.2), 0), Math.max(1, th * 0.2)); el('path', { d, fill: role.sh, stroke: role.line, 'stroke-width': 0.7 }, pg); }
    else {
      // the basket: struts from the ring to a small distal ring inside the nucleus; filaments toward the cytoplasm
      const depth = h + W * 0.62, dr = W * 0.16;
      for (const sg of [-1, 1]) { line([[u + sg * (W / 2 - bw * 0.5), h * 0.9], [u + sg * W * 0.3, h + (depth - h) * 0.55], [u + sg * dr, depth]], 0.9); line([[u + sg * (W / 2 - bw * 0.4), -h * 0.9], [u + sg * W * 0.52, -h - W * 0.2], [u + sg * W * 0.4, -h - W * 0.42]], 0.9); }
      line([[u, h * 0.9], [u, depth - 1]], 0.7);
      el('path', { d: ptsD(Array.from({ length: 8 }, (_, k) => at(u + Math.cos((k / 8) * TAU) * dr, depth + Math.sin((k / 8) * TAU) * dr * 0.45))), fill: role.lit, stroke: role.line, 'stroke-width': 0.8 }, pg);
    }
    if (!fine) for (const sg of [-1, 1]) { const c0 = u + sg * (W / 2 - bw * 0.42), P = chaikin([[c0 - bw / 2, -h - 1.2], [c0 + bw / 2, -h - 1.2], [c0 + bw / 2, h + 1.2], [c0 - bw / 2, h + 1.2]], 2); solid(pg, polyD(denser(P, 3, true).map(([a, b]) => at(a, b)), true), role, { size: bw, line: true, lw: clamp(th * 0.06, 0.7, 1.1) }); }
    const [px, py] = at(u, 0);
    return { grp: pg, x: px, y: py, in: at(u, h + W * 0.95), out: at(u, -h - W * 0.6) };
  });
  return { grp, sacs, pores: list, th };
}
/**
 * nucleusWindow(p, { x, y, w, h, shape = 'pill', entity = 'cancer', emph = 'subject', dna = 'ribbon', gene = null, pores = 3, seed = 1 })
 * A nucleus cut open: its envelope round the cut as two membranes, parted at the pores; the nucleoplasm in the cell's
 * own nucleus hue, pale; dense chromatin lying against the envelope and loose loops of it behind; and out of the dense
 * chromatin at either side the DNA, wound on its histones like beads on a string, then open across the middle, where a
 * gene can be read.
 *   shape  'pill' | 'ellipse' | a corner radius in px (a rounded box): what the outline is near to; it is drawn
 *          uneven, as a nucleus is, within the box x, y, w, h
 *   dna    'ribbon' (dnaRibbon: DNA not resolved, to set gene tiles on) | 'helix' (dnaHelix, in place of the open
 *          stretch) | false (none: the figure draws its own into inner)
 *   gene   { at = 0.5, w, h, tone, r }: a gene as a coloured stretch of the ribbon (at: where along the DNA, 0..1;
 *          tone: a segmentTone() or any { lit, sh, line }; by default orange gold)
 *   pores  how many pores its envelope shows
 * → { grp, inner, envelope, dna, gene, at: { centre, dna: [x0, x1, y], gene: [x, y] }, th }
 *   inner: a group clipped to the nucleus, over the chromatin and under the envelope: draw into it in stage units;
 *   dna: dnaRibbon()'s group or dnaHelix()'s handle; at.dna: the DNA's straight run, from one side's chromatin to the
 *   other's; gene: the tile's group (null without one)
 */
export function nucleusWindow(p, { x, y, w, h, shape = 'pill', entity = 'cancer', emph = 'subject', dna = 'ribbon', gene = null, pores = 3, seed = 1 } = {}) {
  const grp = g(p, { class: 'fk-nucleus-window' }), t = tone(entity, emph), e = emphOf(emph), q = rng(seed * 19 + 7), full = e >= 0.999, m = Math.min(w, h), cx = x + w / 2, cy = y + h / 2;
  // the outline: the box's own superellipse (rounder the larger the corner asked for), drawn in here and there
  const rc = shape === 'ellipse' ? 1 : clamp((shape === 'pill' ? m / 2 : shape) / (m / 2), 0.1, 1), pw = shape === 'ellipse' ? 2 : 2.3 + 2.4 * (1 - rc) + (w > 1.6 * h || h > 1.6 * w ? 0.9 : 0), ph = [q() * TAU, q() * TAU, q() * TAU];
  const reg = regionOf({ pts: Array.from({ length: 120 }, (_, i) => {
    const a = (i / 120) * TAU, c = Math.cos(a), s = Math.sin(a), u = Math.sign(c) * Math.pow(Math.abs(c), 2 / pw), v = Math.sign(s) * Math.pow(Math.abs(s), 2 / pw), dip = 0.5 + 0.22 * Math.sin(2 * a + ph[0]) + 0.18 * Math.sin(3 * a + ph[1]) + 0.1 * Math.sin(5 * a + ph[2]);
    return [cx + u * (w / 2 - m * 0.07 * dip), cy + v * (h / 2 - m * 0.07 * dip)];
  }) });
  const P = denser(reg.pts, 3, true), n = P.length, plasm = mix(t.nuc, INK.paper, full ? 0.82 : 0.88), dense = mix(t.nuc, INK.paper, full ? 0.56 : 0.72), loose = mix(plasm, dense, 0.5);
  el('path', ground({ d: ptsD(P.filter((_, i) => i % 3 === 0)), fill: plasm }), grp);
  const id = uid(p, 'nw');
  el('path', { d: polyD(P, true) }, el('clipPath', { id }, grp));
  const inner = g(grp, { 'clip-path': `url(#${id})` });
  const lw = clamp(m * 0.05, 2.2, 4), pc = Math.max(0, pores), poreAt = Array.from({ length: pc }, (_, i) => Math.round(((i + 0.3 + q() * 0.4) / pc) * n) % n);
  // the DNA's straight run, between the two banks of chromatin it comes out of
  const bank = clamp(w * 0.13, m * 0.12, m * 0.42), dx0 = x + bank, dx1 = x + w - bank, dy = cy, at = { centre: [cx, cy], dna: [dx0, dx1, dy], gene: null };
  // loose chromatin behind: one long thread folded to and fro through the nucleus, tone on tone
  {
    const rows = Math.max(3, Math.round(h / 17)), pts = [];
    for (let j = 0; j < rows; j++) { const v = ((j + 0.5) / rows - 0.5) * h * 0.86, half = w * 0.46 * Math.sqrt(Math.max(0.1, 1 - Math.pow((2 * v) / h, 2) * 0.8)), k = Math.max(3, Math.round((2 * half) / 26)); for (let i = 0; i <= k; i++) { const u = (i / k - 0.5) * 2 * half * (j % 2 ? -1 : 1); pts.push([cx + u + (q() - 0.5) * 8, cy + v + (q() - 0.5) * (h / rows) * 1.1]); } }
    el('path', { d: ptsD(pts, false, 0.55), fill: 'none', stroke: loose, 'stroke-width': fx(clamp(m * 0.045, 2, 5)), 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'data-fk-ground': '' }, inner);
  }
  // dense chromatin against the envelope: uneven cushions, none where a pore opens, and a bank at each end of the DNA
  let blot = '';
  const cushion = (i0, len, dep) => { const out = [], k = Math.max(4, Math.round(len / 3)), skew = 0.35 + q() * 0.3; for (let j = 0; j <= k; j++) out.push(P[(i0 + Math.round((j / k) * len)) % n]); for (let j = k - 1; j >= 1; j--) { const u = j / k, s = u < skew ? u / skew / 2 : 0.5 + (u - skew) / (1 - skew) / 2, a = P[(i0 + Math.round(u * len)) % n], l = Math.hypot(cx - a[0], cy - a[1]) || 1, z = dep * Math.pow(Math.sin(Math.PI * s), 0.6) * (1 + 0.18 * Math.sin(u * 9 + i0)); out.push([a[0] + ((cx - a[0]) / l) * z, a[1] + ((cy - a[1]) / l) * z]); } blot += ptsD(out); };
  for (let i = Math.floor(q() * 6); i < n;) { const len = Math.round((m * (0.24 + q() * 0.42)) / 3); if (i + len < n + 3 && !poreAt.some((k) => ((k - i + n) % n) <= len + 2 || ((i - k + n) % n) < 3)) cushion(i, len, m * (0.07 + q() * 0.08)); i += len + 2 + Math.floor(q() * 6); }
  if (dna) for (const sg of [-1, 1]) { const px = sg < 0 ? dx0 : dx1, p1 = q() * TAU, r1 = m * 0.2, bx = px + sg * r1 * 0.7; blot += ptsD(Array.from({ length: 11 }, (_, k) => { const a = (k / 11) * TAU, rr = r1 * (1 + 0.2 * Math.sin(2 * a + p1) + 0.13 * Math.sin(3 * a + p1 * 2)); return [bx + Math.cos(a) * rr * 0.95, dy + Math.sin(a) * rr * 1.25]; })); }
  if (blot) el('path', { d: blot, fill: dense, 'data-fk-ground': '' }, inner);
  let strand = null, tileG = null;
  if (dna) {
    const dth = clamp(h * 0.1, 3.6, 6.5), beadR = dth * 1.15, run = dx1 - dx0, gAt = gene ? dx0 + run * (gene.at ?? 0.5) : cx, gw = gene ? gene.w ?? run * 0.34 : run * 0.4;
    if (dna === 'helix') { const amp = clamp(h * 0.17, 4, 14); strand = dnaHelix(inner, { x0: dx0, x1: dx1, y: dy, amp, period: amp * 3.4, emph }); }
    else {
      strand = dnaRibbon(inner, { x0: dx0 - 2, x1: dx1 + 2, y: dy, th: dth });
      // histones: the ribbon wound once round each, over its front
      const hs = { base: mix(t.nuc, INK.paper, full ? 0.3 : 0.5) }, pitch = beadR * 2.7, line = innerInk(quiet(cellSet(entity).nuc, emph), emph), wind = dnaRibbonTone(emph);
      const beads = [];
      for (let u = dx0 + beadR * 0.9; u < gAt - gw / 2 - beadR * 1.5; u += pitch) beads.push([u, 1]);
      for (let u = dx1 - beadR * 0.9; u > gAt + gw / 2 + beadR * 1.5; u -= pitch) beads.push([u, -1]);
      let discs = '', turns = '';
      beads.forEach(([u], i) => { const v = dy + (i % 2 ? 1 : -1) * dth * 0.28; discs += circ(u, v, beadR); for (const o of [-0.4, 0.4]) turns += I.toD(I.spline([[u + (o - 0.32) * beadR, v - beadR * 0.98], [u + (o + 0.12) * beadR, v], [u + (o + 0.24) * beadR, v + beadR * 0.98]], false, 0.5), 1); });
      if (discs) {
        el('path', { d: discs, fill: line, transform: away(0.5), stroke: line, 'stroke-width': 1.3 }, inner);
        el('path', { d: discs, fill: hs.base }, inner);
        el('path', { d: turns, fill: 'none', stroke: line, 'stroke-width': fx(dth * 0.42 + 1.3) }, inner);
        el('path', { d: turns, fill: 'none', stroke: wind, 'stroke-width': fx(dth * 0.42) }, inner);
      }
      if (gene) { const gh = gene.h ?? clamp(dth * 2.5, 9, 18); tileG = dnaSegment(inner, { cx: gAt, cy: dy, w: gw, th: dth, tile: { w: gw, h: gh, r: gene.r ?? Math.min(4, gh * 0.3) }, tone: gene.tone || segmentTone(ROLE.gold, emph) }); at.gene = [gAt, dy]; }
    }
  }
  // the envelope: from pore to pore one closed fold of membrane, drawn as a band cased in the pen's ink about a pale middle
  const env = g(grp, { class: 'fk-envelope' });
  let folds = '';
  const half = Math.max(1, Math.round((lw * 1.25) / 3)), stops = [...poreAt].sort((a, b) => a - b);
  if (!pc) folds = polyD(P, true);
  else stops.forEach((s0, i) => { const s1 = i < stops.length - 1 ? stops[i + 1] : stops[0] + n, run = []; for (let j = s0 + half; j <= s1 - half; j++) run.push(P[j % n]); if (run.length > 2) folds += polyD(run); });
  const common = { d: folds, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
  el('path', { ...common, stroke: t.ink, 'stroke-width': fx(lw + 1.5), transform: away(0.25), class: 'fk-pen' }, env);
  el('path', { ...common, stroke: mix(t.nuc, INK.paper, full ? 0.42 : 0.62), 'stroke-width': fx(lw) }, env);
  el('path', { ...common, stroke: mix(plasm, INK.paper, 0.6), 'stroke-width': fx(lw * 0.36) }, env);
  return { grp, inner, envelope: env, dna: strand, gene: tileG, at, th: lw + 1.5 };
}
/** the ribbon's own fill where it is wound round a histone */
const dnaRibbonTone = (emph) => (emphOf(emph) < 0.4 ? mix(DNA.ribbon.fill, PAPER, 0.4) : mix(DNA.ribbon.fill, INK.paper, 0.35));

// ------------------------------------------------------------------ a vaccine's particle
const HOT = MOL.pep;
// the folds a strand lies in, each a curve through its particle (t from 0 to 1, about ±1 across): a trefoil and two rosettes
const FOLDS = [
  (t) => { const a = 0.3 + t * 5.7; return [(Math.sin(a) + 1.75 * Math.sin(2 * a)) / 2.6, (Math.cos(a) - 1.75 * Math.cos(2 * a)) / 2.6]; },
  (t) => { const a = t * 5.9; return [(Math.cos(a) + 1.05 * Math.cos(-3 * a + 1)) / 1.95, (Math.sin(a) + 1.05 * Math.sin(-3 * a + 1)) / 1.95]; },
  (t) => { const a = 0.6 + t * 5.6; return [(0.9 * Math.cos(a) + Math.cos(-2 * a + 1.3)) / 1.75, (0.9 * Math.sin(a) + Math.sin(-2 * a + 1.3)) / 1.75]; },
];
/** points evenly spaced along a closed polygon, about `gap` apart */
function spaced(P, gap) {
  const at = [0]; P.forEach((a, i) => { const b = P[(i + 1) % P.length]; at.push(at[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); });
  const L = at[P.length], n = Math.max(3, Math.round(L / gap)), out = [];
  for (let k = 0, i = 0; k < n; k++) { const v = (k * L) / n; while (at[i + 1] < v) i++; const a = P[i], b = P[(i + 1) % P.length], t = (v - at[i]) / (at[i + 1] - at[i] || 1); out.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t)]); }
  return out;
}
/** how thick a strand of mRNA is drawn in (and out of) a particle of radius r */
export const mrnaWidth = (r) => Math.max(1.5, r * 0.11);
/**
 * mrnaRope(p, pts, { w = 2.4, cap = false, emph = 'subject' })
 * A strand of messenger RNA through points, w thick, in the vermilion of what it encodes: laid piece by piece from its
 * first point (its tail), so that where it crosses itself the later piece lies over the earlier. cap: a dark bead on
 * its last point, its 5′ end. In context it pales less than what holds it, so that its turns can still be told apart.
 * → its group
 */
export function mrnaRope(p, pts, { w = 2.4, cap = false, emph = 'subject' } = {}) {
  const grp = g(p, { class: 'fk-mrna' }), e = emphOf(emph), hot = quiet(HOT, 0.25 + 0.75 * e), ch = I.spline(pts, false), n = ch.segs.length, casing = mix(hot.core, inkAt(emph), 0.5 * e), cw = w + Math.max(0.9, w * 0.42);
  const run = (i0, i1) => I.toD({ p: i0 ? ch.segs[i0 - 1].slice(4) : ch.p, segs: ch.segs.slice(i0, i1), closed: false }, 2);
  for (let i = 0; i < n; i += 4) {
    const o = { fill: 'none', 'stroke-linejoin': 'round' };
    el('path', { ...o, d: run(i, i + 4), stroke: casing, 'stroke-width': fx(cw), 'stroke-linecap': i === 0 || i + 4 >= n ? 'round' : 'butt' }, grp);
    el('path', { ...o, d: run(Math.max(0, i - 1), i + 4), stroke: hot.base, 'stroke-width': fx(w), 'stroke-linecap': 'round' }, grp);
  }
  if (cap) { const [x, y] = pts[pts.length - 1]; el('circle', { cx: fx(x), cy: fx(y), r: fx(w * 1.05), fill: hot.core, stroke: inkAt(emph), 'stroke-width': 0.6 }, grp); }
  return grp;
}
/**
 * lipidHeads(p, pts, hb, { emph = 'subject' }): the round head groups, radius hb, of single lipids at pts: a row along
 * a cut shell, or loose ones left behind by an opened particle. → the path
 */
export function lipidHeads(p, pts, hb, { emph = 'subject' } = {}) {
  const s = quiet(MOL.linker, emph);
  return el('path', { d: pts.map(([x, y]) => circ(x, y, hb)).join(''), fill: mix(s.paper, INK.paper, 0.45 * emphOf(emph)), stroke: mix(s.deep, s.core, 0.4 * emphOf(emph)), 'stroke-width': fx(clamp(hb * 0.4, 0.45, 0.8)) }, p);
}
/** the radius of a lipid's head in the shell of a particle of radius r */
export const lipidHeadR = (r) => clamp(r * 0.07, 1, 4);
/**
 * mrnaThread(p, { x = 0, y = 0, len = 40, ang = 0, w, waves = 2.5, cap = true, tail = true, emph = 'subject', opacity, seed = 1 })
 * A strand of messenger RNA out of its particle, the same rope: a loose wave from its 5′ cap (a dark bead) to its
 * tail. len: its span; ang (deg): the way it runs; w: its thickness; tail: false keeps its wave as deep to the end.
 * → { grp, ends: [[x, y], [x, y]] (cap end first) }
 */
export function mrnaThread(p, { x = 0, y = 0, len = 40, ang = 0, w = null, waves = 2.5, cap = true, tail = true, emph = 'subject', opacity, seed = 1 } = {}) {
  const grp = wrap(p, opacity, 'fk-mrna'), q = rng(seed * 7 + 1), sw = w ?? clamp(len * 0.06, 1.3, 3.4), ph = q() * TAU, am = len * 0.13;
  const P2 = (u, v) => [x + u * Math.cos(ang * D2R) - v * Math.sin(ang * D2R), y + u * Math.sin(ang * D2R) + v * Math.cos(ang * D2R)], pts = [];
  for (let i = 0; i <= 28; i++) { const s = i / 28; pts.push(P2((s - 0.5) * len, am * Math.sin(s * TAU * waves + ph) * (0.6 + 0.4 * Math.sin(s * 5 + ph)) * (tail ? 1 - 0.7 * seg(s, 0.8, 1) : 1))); }
  mrnaRope(grp, [...pts].reverse(), { w: sw, cap: cap && sw >= 1.6, emph });
  return { grp, ends: [pts[0], pts[pts.length - 1]] };
}
/**
 * lipidNanoparticle(p, { x = 0, y = 0, r = 24, mrna = true, emph = 'subject', opacity, seed = 1, simple = r < 13 })
 * A vaccine's lipid nanoparticle: a made thing, so in no cell's colour: a small pale slate ball of lipid, its shell cut
 * open on one side (the seed says which), the lipids' heads in a row along the cut, and in the buff hollow the mRNA it
 * carries, a vermilion strand folded over and under itself (the seed says how; mrna: false leaves it empty). simple:
 * the form for a thumbnail, the cut's edge a line and the strand's fold the plainest.
 * → { grp, x, y, r, edge(deg, out) → [x, y, deg], shell, strand, at: { centre, cut } }
 *   shell: { grp, body, line }, the opened ball and its contour; strand: the strand's group (to fade, or to move out as
 *   it is released; null when empty); at.cut: the middle of the hollow
 */
export function lipidNanoparticle(p, { x = 0, y = 0, r = 24, mrna = true, emph = 'subject', opacity, seed = 1, simple = r < 13 } = {}) {
  const grp = wrap(p, opacity, 'fk-lnp'), q = rng(seed * 97 + 5), s = quiet(MOL.linker, emph), lt = quiet(MOL.light, emph), cy = quiet(MOL.cyt, emph), L = I.LIGHT;
  const sg = g(grp), put = (d, fill, more = {}) => el('path', { d, fill, ...more }, sg), even = { 'fill-rule': 'evenodd' };
  const ball = I.polar(x, y, (a) => r * (1 + 0.012 * Math.sin(3 * a + seed)), 14), swell = I.swell(clamp(r * 0.07, 0.9, 1.4), L, 0.72, 1.5);
  const line = put(I.toD(I.offset(I.halve(ball), (u, v) => swell(u, v) * 0.85), 2), inkAt(emph), { class: 'fk-pen' });
  const body = put(I.toD(ball, 2), mix(s.paper, INK.paper, 0.6));
  put(I.reserve([ball], r * 0.14, L, 2), mix(s.base, s.paper, 0.8));
  put(I.halfTone([ball], L, r * 0.52), mix(s.base, s.paper, 0.6), even);
  put(I.halfTone([ball], L, r * 0.24), mix(s.base, s.paper, 0.26), even);
  // the cut: an oval on the side the particle turns to us, its hollow shaded under the lip on the light's side
  const turn = q() * 360, [ox, oy] = polar(x, y, r * 0.16, turn), p1 = q() * TAU;
  const cut = I.polar(ox, oy, (a) => r * (0.665 - 0.05 * Math.cos(2 * (a - turn * D2R)) + 0.02 * Math.sin(3 * a + p1)), 14);
  put(I.toD(cut, 2), mix(lt.base, cy.base, 0.5));
  put(I.halfTone([cut], [-L[0], -L[1]], r * 0.26), mix(cy.deep, lt.core, 0.4), even);
  if (simple) put(I.toD(cut, 2), 'none', { stroke: mix(s.deep, s.core, 0.4 * emphOf(emph)), 'stroke-width': 0.8 });
  else lipidHeads(sg, spaced(I.flat(cut, 6), lipidHeadR(r) * 2.1), lipidHeadR(r), { emph });
  // its strand: one of the folds, turned and pressed a little flat
  let strand = null;
  if (mrna) {
    const fold = FOLDS[simple ? 0 : [0, 0, 1, 2][seed % 4]], a0 = q() * TAU, c = Math.cos(a0), n = Math.sin(a0), flip = q() < 0.5 ? -1 : 1, press = 0.84 + 0.1 * q(), k = r * (simple ? 0.46 : 0.5), N = simple ? 16 : 28;
    strand = mrnaRope(grp, Array.from({ length: N + 1 }, (_, i) => { const [u, v] = fold(i / N); return [ox + k * (flip * u * c - v * press * n), oy + k * (flip * u * n + v * press * c)]; }), { w: mrnaWidth(r) * (simple ? 0.9 : 1), emph });
  }
  return { grp, x, y, r, edge: (deg, out = 0) => [...polar(x, y, r + out, deg), deg], shell: { grp: sg, body, line }, strand, at: { centre: [x, y], cut: [ox, oy] } };
}
