// ch06-hero (Focus): cancer as evolution within one body, in one picture. A lining of the body's own
// cells (an epithelium seen from above, buff on the warm ground) runs past the plate on every side.
// One of them is a cancer cell, drawn as its neighbours are drawn (the same fine contour, the same
// off-centre nucleus): only its tint and its division set it apart. It is pinched in two, a cleavage
// furrow across its waist. Its daughters are a shade apart in value and a little apart in hue, and
// the second carries a hatch (FIGURE-AUDIT §4 rule 15: a subclone is never told by colour alone): each
// copy of the genome brings a few new mutations. The dividing cell has grown past one cell's room, and
// the lining has given way round it: living tissue has no empty space, so the cells next to it are
// flattened against it and bent round it, pressed into its furrow, and the strain fades with distance.
// The still is the whole picture; nothing moves on its own.
//
// The reader's gesture (focusHero act): hover or tap the plate, or hover or focus the Next card, and the
// division completes: the two daughters round up and grow, pressed together along a new membrane where
// the furrow was, and the lining round them is pressed further aside. Leaving returns to the key
// picture. Reduced motion jumps. Decorative (aria-hidden): the chapter's subtitle says what it shows.
//
// Drawn locally in the kit's grammar (kit requests): the lining, as a hexagonal sheet whose cells are
// the kit's cellBody in the body cell's tone (made buff with lift, nuclei through refine) on outlines
// that tile, deformed each frame by an area-keeping push from the dividing cell; and the dividing cancer
// cell, as two lobes of one outline so that its waist can close on a spring, a tone per daughter. The
// kit's healthyCell draws only its own rounded hexagon, which does not tile, and its cancerCell({ state:
// 'dividing' }) is a fixed pinch in one tone.
import * as F from '../focus/index.js';
import { focusHero, refine, lift, HERO } from '../focus/hero.js';

const D2R = Math.PI / 180;
const TAU = 2 * Math.PI;
const RD = 0.33;                    // su: a daughter's radius at rest, about a lining cell's
const LAT = 0.63;                   // su: the lining's cell spacing (centre to centre), so a lining cell has a daughter's area
// the dividing cell: two lobes at ±s rd from its centre, of radius g rd, joined by a smooth union whose
// blend reaches k rd (the rounded waist). Key: pinched in two. End: two daughters pressed together.
// The waist stays open (s − g − k ln 2 < 0 at every u, so the centre is inside): at the key it is about a
// quarter of a lobe's width, a dumbbell.
const KEY = { s: 1.1, k: 0.19, g: 1 };
const END = { s: 1.1, k: 0.03, g: 1.14 };
const SUB = { hue: 20, dL: 0.06 };   // daughter B: deg of OKLab hue (rule 15: ≤ 25°) and a shade of lightness
const NUC = 0.31;                   // a nucleus's radius, as a share of its cell's equivalent radius
const RAYS = 720;                   // the dividing cell's outline, sampled round its centre
// Per tier:
//   axis   the division axis (deg, screen), daughter A to daughter B
//   focus  the point the frame centres on, su from the dividing cell's centre
//   lat    the lining's lattice turn (deg) and the seed of its irregularity
//   sc     the scale of the whole picture (the thumb keeps the dividing cell and its ring whole)
const TIERS = {
  lens: { axis: -32, focus: [0.07, 0.06], lat: [39, 5], sc: 1 },
  band: { axis: -14, focus: [0, 0], lat: [42, 10], sc: 1 },
  thumb: { axis: -32, focus: [0, 0.02], lat: [39, 5], sc: 0.88 },
};

export default async function mount(fig, ctx) {
  const springs = { u: new F.Spring(0, 0.55, 0.85) };
  await focusHero(ctx, {
    seed: 6,
    ground: 'warm',
    focus: { lens: TIERS.lens.focus, band: TIERS.band.focus, thumb: TIERS.thumb.focus },
    compose,
    act: { springs, rest: () => ({ u: 0 }), target: () => ({ u: 1 }), render },
  });
  return {};
}

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** a tone turned by deg of OKLab hue and dL lighter: daughter B */
function sibling(t, deg, dL) {
  const c = Math.cos(deg * D2R), s = Math.sin(deg * D2R);
  const rot = (hex, l = dL) => { const [L, a, b] = F.oklab(hex); return F.fromOklab([L + l, a * c - b * s, a * s + b * c]); };
  return { lit: rot(t.lit), sh: rot(t.sh), line: rot(t.line, 0), nuc: rot(t.nuc, dL * 0.8), nucSh: rot(t.nucSh, dL * 0.8) };
}
/** a tone in its own hue with more colour in it, a step deeper: a lining cell's nucleus, so that it is not grey */
const fuller = (hex, k = 1.9, dL = -0.03) => { const [L, a, b] = F.oklab(hex); return F.fromOklab([L + dL, a * k, b * k]); };

// ── the dividing cell ─────────────────────────────────────────────────────────────────────────────

/** its two lobes at gesture progress u (the spring may overshoot) */
function shapeAt(d, u) {
  const v = clamp(u, -0.2, 1.15), w = clamp(v, 0, 1);
  const s = lerp(KEY.s, d.end.s, v), k = lerp(KEY.k, d.end.k, w), g = lerp(KEY.g, d.end.g, v);
  const r = d.rd * g, ax = Math.atan2(d.ax[1], d.ax[0]);
  return {
    k: Math.max(0.01, k) * d.rd,
    // each lobe a little irregular, as a cancer cell is
    L: [-1, 1].map((sg, i) => ({ x: d.cx + sg * s * d.rd * d.ax[0], y: d.cy + sg * s * d.rd * d.ax[1], r, p1: ax + (i ? 0.3 : -0.25), p2: i ? 0.9 : 2.6 })),
  };
}
const wob = (o, a) => 1 + 0.03 * Math.cos(2 * (a - o.p1)) + 0.018 * Math.sin(3 * a + o.p2);
/** signed distance to the cell's outline (negative inside): the two lobes in a smooth union */
function dist(sh, x, y) {
  const [A, B] = sh.L;
  const da = Math.hypot(x - A.x, y - A.y) - A.r * wob(A, Math.atan2(y - A.y, x - A.x));
  const db = Math.hypot(x - B.x, y - B.y) - B.r * wob(B, Math.atan2(y - B.y, x - B.x));
  const m = Math.min(da, db), k = sh.k;
  return m - k * Math.log(Math.exp((m - da) / k) + Math.exp((m - db) / k));
}
/** the outline's distance from the cell's centre along each of RAYS directions: the last crossing, so a
 *  ray that grazes out of the narrow waist and back into a lobe keeps the lobe (star-shaped from there) */
function rays(sh, d) {
  const out = new Float64Array(RAYS), step = d.rd * 0.08;
  const far = Math.max(...sh.L.map((o) => Math.hypot(o.x - d.cx, o.y - d.cy) + o.r * 1.06)) + step;
  for (let i = 0; i < RAYS; i++) {
    const c = Math.cos((i / RAYS) * TAU), s = Math.sin((i / RAYS) * TAU);
    let lo = 0, hi = step;
    for (let t = step; t < far; t += step) if (dist(sh, d.cx + c * t, d.cy + s * t) <= 0) { lo = t; hi = t + step; }
    for (let b = 0; b < 14; b++) { const m = (lo + hi) / 2; if (dist(sh, d.cx + c * m, d.cy + s * m) <= 0) lo = m; else hi = m; }
    out[i] = lo;
  }
  return out;
}
/** a table of RAYS distances, read at any angle (rad) */
function readRay(tab, a) {
  let t = (a / TAU) * RAYS;
  t = ((t % RAYS) + RAYS) % RAYS;
  const i = Math.floor(t), f = t - i;
  return tab[i] * (1 - f) + tab[(i + 1) % RAYS] * f;
}

// ── the lining ────────────────────────────────────────────────────────────────────────────────────

/** a seed's Voronoi cell among its neighbours (convex polygon) */
function voronoi(s, others, a) {
  let poly = [[s.x - 2 * a, s.y - 2 * a], [s.x + 2 * a, s.y - 2 * a], [s.x + 2 * a, s.y + 2 * a], [s.x - 2 * a, s.y + 2 * a]];
  for (const q of others) {
    if (q === s) continue;
    const nx = q.x - s.x, ny = q.y - s.y;
    if (nx * nx + ny * ny > 4.4 * a * a) continue;
    const mx = (q.x + s.x) / 2, my = (q.y + s.y) / 2, side = (p) => (p[0] - mx) * nx + (p[1] - my) * ny;
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i], r = poly[(i + 1) % poly.length], sp = side(p), sr = side(r);
      if (sp <= 0) out.push(p);
      if ((sp < 0 && sr > 0) || (sp > 0 && sr < 0)) { const t = sp / (sp - sr); out.push([p[0] + (r[0] - p[0]) * t, p[1] + (r[1] - p[1]) * t]); }
    }
    poly = out;
  }
  // drop corners that nearly coincide
  return poly.filter((p, i) => { const q = poly[(i + 1) % poly.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > a * 0.02; });
}
/** the push of the lining: an area-keeping radial map from the cell's centre. A point at r in direction
 *  θ goes to r' with r'² = r² + ρ_O(θ)² − ρ_M(θ)²: the edge of the cell the cancer cell grew from (ρ_M)
 *  lands on the cancer cell's outline (ρ_O), and each sector keeps its area, so the strain fades with
 *  distance and nothing tears */
function pusher(d, rhoO) {
  const del = new Float64Array(RAYS);
  for (let i = 0; i < RAYS; i++) del[i] = rhoO[i] * rhoO[i] - d.rhoM[i] * d.rhoM[i];
  return (p) => {
    const vx = p[0] - d.cx, vy = p[1] - d.cy, r2 = vx * vx + vy * vy;
    if (r2 < 1e-9) return [d.cx, d.cy];
    const m = Math.sqrt(Math.max(1e-6, r2 + readRay(del, Math.atan2(vy, vx))) / r2);
    return [d.cx + vx * m, d.cy + vy * m];
  };
}
/** a lining cell's outline: its edges (sample points) joined round its corners */
function cellD(c, map) {
  let s = '';
  c.edges.forEach((e, i) => {
    const pts = e.map(map), k = c.corners[(i + 1) % c.corners.length], nx = c.edges[(i + 1) % c.edges.length][0];
    s += (i ? 'L' : 'M') + pts.map((p) => `${F.fx(p[0])},${F.fx(p[1])}`).join('L');
    const q = map(k), n = map(nx);
    s += `Q${F.fx(q[0])},${F.fx(q[1])} ${F.fx(n[0])},${F.fx(n[1])}`;
  });
  return s + 'Z';
}
/** area, centroid and principal axes of a polygon: its equivalent ellipse */
function moments(pts) {
  let A = 0, sx = 0, sy = 0, xx = 0, yy = 0, xy = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length], c = x0 * y1 - x1 * y0;
    A += c; sx += (x0 + x1) * c; sy += (y0 + y1) * c;
    xx += (x0 * x0 + x0 * x1 + x1 * x1) * c; yy += (y0 * y0 + y0 * y1 + y1 * y1) * c; xy += (x0 * y1 + 2 * x0 * y0 + 2 * x1 * y1 + x1 * y0) * c;
  }
  A /= 2;
  const cx = sx / (6 * A), cy = sy / (6 * A);
  // second moments about the centroid, per unit area
  const Ix = xx / (12 * A) - cx * cx, Iy = yy / (12 * A) - cy * cy, Ixy = xy / (24 * A) - cx * cy;
  const tr = (Ix + Iy) / 2, df = Math.sqrt(((Ix - Iy) / 2) ** 2 + Ixy * Ixy);
  return { A: Math.abs(A), c: [cx, cy], th: 0.5 * Math.atan2(2 * Ixy, Ix - Iy), a: 2 * Math.sqrt(tr + df), b: 2 * Math.sqrt(Math.max(1e-9, tr - df)) };
}
/** a lining cell's nucleus: off-centre, flattened with its cell, though less than its cell */
function nucleusAt(m, off) {
  const eq = Math.sqrt(m.a * m.b), a = NUC * eq * Math.pow(m.a / eq, 0.4), b = NUC * eq * Math.pow(m.b / eq, 0.4);
  const c = Math.cos(m.th), s = Math.sin(m.th);
  const ox = off[0] * m.a * 0.32, oy = off[1] * m.b * 0.32;
  const x = m.c[0] + ox * c - oy * s, y = m.c[1] + ox * s + oy * c;
  const pts = [];
  for (let i = 0; i < 40; i++) { const t = (i / 40) * TAU, u = a * Math.cos(t), v = b * Math.sin(t); pts.push([x + u * c - v * s, y + u * s + v * c]); }
  return { d: F.polyD(pts, true), x, y, r: Math.sqrt(a * b) };
}

/** the dividing cell's place, axis and size, and the end of its division, kept whole inside the frame */
function dividing(h, T) {
  const ang = T.axis * D2R, [cx, cy] = h.P(0, 0);
  const d = { cx, cy, ax: [Math.cos(ang), Math.sin(ang)], rd: h.S(RD * T.sc), end: { ...END } };
  // the divided daughters (with the spring's overshoot) stay whole inside the frame
  const margin = h.thumb ? 3 : 6;
  const whole = () => shapeAt(d, 1.08).L.every((o) => h.dist(o.x, o.y) >= o.r * 1.06 + margin);
  for (let t = 1; t > 0 && !whole(); t -= 0.02) d.end = { s: lerp(KEY.s, END.s, t), k: END.k, g: lerp(KEY.g, END.g, t) };
  return d;
}

/**
 * The lining's geometry: a hexagonal sheet, a little irregular, anchored on the cell the cancer cell
 * grew from (the mother, at the dividing cell's centre). Each cell is its seed's Voronoi cell, its edges
 * sampled (finely where it meets the mother, so it follows the cancer cell's outline into the furrow)
 * and trimmed at the corners, which are rounded when drawn. Sets d.rhoM, the mother's outline per ray.
 */
function lining(h, T, d) {
  const a = h.S(LAT * T.sc), phi = T.lat[0] * D2R, e1 = [a * Math.cos(phi), a * Math.sin(phi)], e2 = [a * Math.cos(phi + Math.PI / 3), a * Math.sin(phi + Math.PI / 3)];
  const n = Math.ceil(Math.max(h.W, h.H) / a) + 3, seeds = [];
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
    const q = F.rng(T.lat[1] * 7001 + (i + 60) * 131 + (j + 60) * 17), jit = i || j ? 0.13 * a : 0;
    const x = d.cx + i * e1[0] + j * e2[0] + (q() - 0.5) * jit, y = d.cy + i * e1[1] + j * e2[1] + (q() - 0.5) * jit;
    if (h.dist(x, y) < -1.6 * a) continue;
    seeds.push({ x, y, mother: !i && !j, off: [q() * 2 - 1, q() * 2 - 1], shown: h.dist(x, y) >= -1.0 * a });
  }
  const polys = seeds.map((s) => voronoi(s, seeds, a));
  const mi = seeds.findIndex((s) => s.mother), M = polys[mi], mo = seeds[mi];
  d.rhoM = new Float64Array(RAYS);
  for (let i = 0; i < RAYS; i++) {
    const c = Math.cos((i / RAYS) * TAU), s = Math.sin((i / RAYS) * TAU);
    let best = Infinity;
    for (let k = 0; k < M.length; k++) {
      const [x0, y0] = M[k], [x1, y1] = M[(k + 1) % M.length], ex = x1 - x0, ey = y1 - y0;
      const den = c * ey - s * ex;
      if (Math.abs(den) < 1e-12) continue;
      const t = ((x0 - d.cx) * ey - (y0 - d.cy) * ex) / den, w = ((x0 - d.cx) * s - (y0 - d.cy) * c) / den;
      if (t > 0 && w >= -1e-9 && w <= 1 + 1e-9) best = Math.min(best, t);
    }
    d.rhoM[i] = best;
  }
  const round = 0.07 * a, cells = [];
  seeds.forEach((s, si) => {
    if (si === mi || !s.shown) return;
    const P = polys[si];
    const edges = P.map((p, k) => {
      const q = P[(k + 1) % P.length], len = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
      const onM = Math.abs(Math.hypot(mx - mo.x, my - mo.y) - Math.hypot(mx - s.x, my - s.y)) < a * 0.01;
      const t0 = Math.min(0.3, round / len), m = Math.max(3, Math.ceil(len / (onM ? a * 0.012 : a * 0.06)));
      return Array.from({ length: m + 1 }, (_, j) => { const u = lerp(t0, 1 - t0, j / m); return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]; });
    });
    cells.push({ seed: s, edges, corners: P, off: s.off });
  });
  return { a, cells };
}

/** a lining cell under the push `map`: its outline and its nucleus (before the edge rule) */
function cellAt(c, map) {
  const pts = [];
  for (const e of c.edges) for (const p of e) pts.push(map(p));
  return { d: cellD(c, map), nu: nucleusAt(moments(pts), c.off) };
}
/**
 * The plate's edge and the nuclei: a nucleus stands whole with air round it (8 px in the band, its rule;
 * less in the lens and the thumb) or is cut about in half by the edge, never nicked or crowding it. Worked out for the two rest pictures
 * (the key picture and the divided cell) and blended between them while the gesture plays: a shift
 * toward or away from the edge, and whether it shows.
 */
function edgeRule(h, nu) {
  const m = h.thumb ? 2 : h.band ? 8 : 5, dc = h.dist(nu.x, nu.y), e = 0.5;
  const gx = (h.dist(nu.x + e, nu.y) - h.dist(nu.x - e, nu.y)) / (2 * e), gy = (h.dist(nu.x, nu.y + e) - h.dist(nu.x, nu.y - e)) / (2 * e);
  let to = dc;
  if (dc < nu.r + m) to = dc > (nu.r + m) * 0.55 ? nu.r + m : dc > -0.3 * nu.r ? 0 : dc;
  return { dx: gx * (to - dc), dy: gy * (to - dc), show: to > -0.3 * nu.r ? 1 : 0 };
}

function compose(h) {
  const T = TIERS[h.tier], d = dividing(h, T), { a, cells } = lining(h, T, d);
  // the edge rule at both rest pictures
  const rest = [0, 1].map((u) => pusher(d, rays(shapeAt(d, u), d)));
  for (const c of cells) c.edge = rest.map((map) => edgeRule(h, cellAt(c, map).nu));

  // the lining's cells: subject, buff (a pale cell given more of its own colour), one fine contour, an
  // off-centre nucleus in its own hue without a nucleolus
  const t = F.tone('healthy'), ntone = { lit: fuller(t.nuc), sh: fuller(t.nucSh) }, lw = HERO.line(a * 0.5);
  for (const c of cells) {
    const { x, y } = c.seed;
    c.grp = F.g(h.back, { class: 'ch6h-lining' });
    c.body = F.cellBody(c.grp, F.polyD(c.corners, true), t, { size: a, lw });
    c.nuc = F.solid(c.grp, F.circleD(x, y, a * 0.15), { lit: t.nuc, sh: t.nucSh }, { size: a * 0.3, line: F.mix(t.line, t.nuc, 0.4), lw: 1 });
    lift({ grp: c.grp }, -0.015, 1.8);
    refine({ grp: c.grp, r: a / 2, at: { nucleus: [x, y] } }, { nucleus: { tone: ntone } });
  }

  // the subject: one cancer cell pinched in two, a tone per daughter (B a step lighter and a little
  // turned in hue, and hatched), its two nuclei, its membrane and the cleavage furrow across its waist
  const tA = F.tone('cancer'), tB = sibling(tA, SUB.hue, SUB.dL);
  const G = F.g(h.main, { class: 'ch6h-cancer' }), size = 2 * d.rd;
  const fillA = F.solid(G, '', tA, { size }), fillB = F.solid(G, '', tB, { size });
  const clipOf = () => { const id = F.uid(G, 'hb'); return { id, path: F.el('path', {}, F.el('clipPath', { id }, G)) }; };
  const cA = clipOf(), cB = clipOf();
  const hatchG = F.g(F.g(G, { 'clip-path': `url(#${cB.id})`, class: 'ch6h-hatch' }));
  const sp = Math.max(h.thumb ? 5 : 7, d.rd * 0.26), ext = d.rd * 1.8, hw = Math.max(1.3, d.rd * 0.034);
  let hd = '';
  for (let o = -2 * ext; o <= 2 * ext; o += sp) hd += `M${F.fx(o - ext)},${F.fx(-ext)}L${F.fx(o + ext)},${F.fx(ext)}`;
  F.el('path', { d: hd, fill: 'none', stroke: tB.line, 'stroke-width': hw, opacity: 0.32 }, hatchG);
  // the furrow is a fold: each daughter's surface turns away into it, in its own shade (narrow and
  // half-strength, so the waist reads as one membrane folding, not a dark seam between two cells)
  const fw = 0.8 * F.facet(size);
  const crease = [[cA, tA], [cB, tB]].map(([c, tt]) => F.el('path', { fill: 'none', stroke: tt.sh, 'stroke-width': fw, opacity: 0.55, 'stroke-linecap': 'butt', 'clip-path': `url(#${c.id})` }, G));
  const clw = HERO.line(d.rd);
  const nuc = [tA, tB].map((tt) => {
    const grp = F.g(G), nr = d.rd * NUC;
    F.solid(grp, F.circleD(0, 0, nr), { lit: tt.nuc, sh: tt.nucSh }, { size: 2 * nr, line: F.mix(tt.line, tt.nuc, 0.4), lw: 1 });
    return grp;
  });
  const stroke = { fill: 'none', 'stroke-width': clw, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };
  const mem = F.el('path', { ...stroke, stroke: tA.line }, G);
  const furrow = F.el('path', { ...stroke, stroke: F.mix(tA.line, tB.line, 0.5) }, G);
  return { ...d, cells, fillA, fillB, clips: [cA.path, cB.path], crease, hatchG, nuc, mem, furrow };
}

function render({ u }, h, d) {
  if (!d.cells) return;
  const sh = shapeAt(d, u), rho = rays(sh, d);
  const ax = Math.atan2(d.ax[1], d.ax[0]);
  // the outline, round the centre, from the end of A's side of the waist (ax + 90°) through B's side
  const at = (a) => { const r = readRay(rho, a); return [d.cx + Math.cos(a) * r, d.cy + Math.sin(a) * r]; };
  const half = (from) => Array.from({ length: RAYS / 2 + 1 }, (_, i) => at(from + (i / (RAYS / 2)) * Math.PI));
  const arcB = half(ax - Math.PI / 2), arcA = half(ax + Math.PI / 2);   // B: ax−90° → ax+90°; A: ax+90° → ax+270°
  // the furrow, from one end of the waist to the other, bowed a little toward B
  const n1 = arcB.at(-1), n2 = arcB[0], bow = Math.hypot(n1[0] - n2[0], n1[1] - n2[1]) * 0.07;
  const fq = [(n1[0] + n2[0]) / 2 + d.ax[0] * bow * 2, (n1[1] + n2[1]) / 2 + d.ax[1] * bow * 2];
  const fD = (p, q) => `Q${F.fx(fq[0])},${F.fx(fq[1])} ${F.fx(q[0])},${F.fx(q[1])}`;
  const dA = F.polyD(arcA) + fD(n2, n1) + 'Z', dB = F.polyD(arcB) + fD(n1, n2) + 'Z';
  d.fillA.set(dA);
  d.fillB.set(dB);
  d.clips[0].setAttribute('d', dA);
  d.clips[1].setAttribute('d', dB);
  d.mem.setAttribute('d', F.polyD([...arcB, ...arcA.slice(1, -1)], true));
  const fur = `M${F.fx(n1[0])},${F.fx(n1[1])}` + fD(n1, n2);
  d.furrow.setAttribute('d', fur);
  for (const c of d.crease) c.setAttribute('d', fur);
  d.hatchG.setAttribute('transform', `translate(${F.fx(sh.L[1].x)} ${F.fx(sh.L[1].y)}) rotate(${F.fx(ax / D2R)})`);
  // the nuclei re-formed toward each daughter's far pole, mirror images across the furrow (telophase)
  sh.L.forEach((o, i) => {
    const sg = i ? 1 : -1, off = o.r * 0.33, side = o.r * 0.05;
    const x = o.x + sg * d.ax[0] * off - d.ax[1] * side, y = o.y + sg * d.ax[1] * off + d.ax[0] * side;
    d.nuc[i].setAttribute('transform', `translate(${F.fx(x)} ${F.fx(y)}) scale(${F.fx(o.r / d.rd)})`);
  });
  // the lining, pushed aside
  const map = pusher(d, rho), w = clamp(u, 0, 1);
  for (const c of d.cells) {
    const { d: cd, nu } = cellAt(c, map), [e0, e1] = c.edge;
    c.body.set(cd);
    c.nuc.set(nu.d);
    c.nuc.grp.setAttribute('transform', `translate(${F.fx(lerp(e0.dx, e1.dx, w))} ${F.fx(lerp(e0.dy, e1.dy, w))})`);
    F.setAlpha(c.nuc.grp, lerp(e0.show, e1.show, w));
  }
}
