// ch06-hero (Focus): cancer as evolution within one body, in one picture. A lining of the body's own
// cells (an epithelium seen from above, pale sand cells side by side, quieter the further off they lie)
// runs past the plate on every side. One of them is a cancer cell, drawn as its neighbours are drawn (the
// same fine contour, the same light): only its colour and its division set it apart. It is pinched in two, a
// cleavage furrow across its waist, a nucleus formed again in each half, drawn as the cancer cells of the
// other heroes are. Each copy of the genome brings a few new mutations, so the second daughter is not
// quite the first: a deeper, rosier tint, and a larger nucleus of another shape in it (FIGURE-AUDIT §4 rule 15:
// a subclone is never told by colour alone; the patterns that tell clones apart wait for the figure that
// has a key to them). The
// dividing cell has grown past one cell's room, and the lining has given way round it: living tissue has
// no empty space, so the cells next to it are flattened against it and bent round it, pressed into its
// furrow, and the strain fades with distance. The still is the whole picture; nothing moves on its own.
//
// The reader's gesture (focusHero act): hover or tap the plate, or hover or focus the Next card, and the
// division completes: the furrow closes to a thread, the two daughters round up, and the lining is
// pressed into the space between them. Leaving returns to the key picture. Reduced motion jumps.
// Decorative (aria-hidden): the chapter's subtitle says what it shows.
//
// The dividing cell is the kit's dividingCell(), at a progress the gesture drives. The lining is laid out
// here, as a hexagonal sheet, a little irregular, whose cells are the kit's shapedCell() on outlines that
// tile, moved each frame by an area-keeping push from the dividing cell.
import * as F from '../focus/index.js';
import { focusHero, lift, HERO } from '../focus/hero.js';

const D2R = Math.PI / 180;
const TAU = 2 * Math.PI;
const RM = 0.42;                    // su: the radius of the round cell the dividing one starts as (a cancer cell's)
const LAT = 0.6;                    // su: the lining's cell spacing (centre to centre), so a lining cell has about a daughter's area
const GAP = 0.016;                  // su: the space between two cells of the lining
const KEY = 0.93, END = 0.99;       // the division's progress in the key picture, and when the gesture has completed it
// the second daughter, a new subclone: a turn of hue toward rose and a step down in lightness from the cancer cell's
// (as F.CLONE tells subclones apart), its cytoplasm FULL times as strong in colour, or it would go grey; and each
// daughter's nucleus: the seed of its shape, and its size (× the kit's daughter nucleus)
const SECOND = { hue: 11, dL: -0.06 }, FULL = 1.3, NUCLEI = [{ seed: 36, k: 0.86 }, { seed: 20, k: 1.24 }];
const BOW = 0.08;                   // how far the line between the daughters bows, as a share of its length
const SEAM = 0.65;                  // that line's weight, × the outer contour's
const LARGE = 60;                   // px: from this radius the cancer cell shows its organelles, as the kit's cells do in a hero
const NUC = 0.33;                   // a lining nucleus's radius, as a share of its cell's equivalent radius
const NEAR = 0.9, FAR = 0.55;       // the lining's emphasis beside the dividing cell, and at the plate's edge
const RAYS = 720;                   // outlines round the dividing cell's centre, sampled by angle
// Per tier:
//   axis   the division axis (deg, screen), the first daughter to the second
//   focus  the point the frame centres on, su from the dividing cell's centre
//   lat    the lining's lattice turn (deg) and the seed of its irregularity
//   sc     the scale of the whole picture (the thumb keeps the dividing cell and its ring whole)
const TIERS = {
  lens: { axis: -32, focus: [0.05, 0.05], lat: [39, 5], sc: 1 },
  band: { axis: -14, focus: [0, 0], lat: [42, 10], sc: 1 },
  thumb: { axis: -32, focus: [0, 0.02], lat: [39, 5], sc: 0.86 },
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

const { lerp, clamp, fx } = F;

// ── the lining ────────────────────────────────────────────────────────────────────────────────────

/** a seed's Voronoi cell among its neighbours (a convex polygon), its sides drawn in by `inset` */
function voronoi(s, others, a, inset = 0) {
  let poly = [[s.x - 2 * a, s.y - 2 * a], [s.x + 2 * a, s.y - 2 * a], [s.x + 2 * a, s.y + 2 * a], [s.x - 2 * a, s.y + 2 * a]];
  for (const q of others) {
    if (q === s) continue;
    const nx = q.x - s.x, ny = q.y - s.y, l = Math.hypot(nx, ny);
    if (l > 2.1 * a) continue;
    const off = inset * l, mx = (q.x + s.x) / 2, my = (q.y + s.y) / 2, side = (p) => (p[0] - mx) * nx + (p[1] - my) * ny + off;
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i], r = poly[(i + 1) % poly.length], sp = side(p), sr = side(r);
      if (sp <= 0) out.push(p);
      if ((sp < 0 && sr > 0) || (sp > 0 && sr < 0)) { const t = sp / (sp - sr); out.push([p[0] + (r[0] - p[0]) * t, p[1] + (r[1] - p[1]) * t]); }
    }
    poly = out;
  }
  // drop corners that nearly coincide
  return poly.filter((p, i) => { const q = poly[(i + 1) % poly.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > a * 0.03; });
}
/** a polygon's outline round (cx, cy) as a table of RAYS distances */
const table = (pts, cx, cy) => Float64Array.from({ length: RAYS }, (_, i) => F.I.rayHit(pts, cx, cy, (i / RAYS) * TAU).t);
/** such a table, read at any angle (rad) */
function readRay(tab, a) {
  const t = (((a / TAU) % 1) + 1) % 1 * RAYS, i = Math.floor(t) % RAYS, f = t - Math.floor(t);
  return tab[i] * (1 - f) + tab[(i + 1) % RAYS] * f;
}
/** the push of the lining: an area-keeping radial map from the cell's centre. A point at r in direction
 *  θ goes to r' with r'² = r² + ρ_O(θ)² − ρ_M(θ)²: the edge of the cell the cancer cell grew from (ρ_M)
 *  lands on the cancer cell's outline (ρ_O), and each sector keeps its area, so the strain fades with
 *  distance and nothing tears */
function pusher(d, poly) {
  const rho = table(poly, d.cx, d.cy), del = rho.map((v, i) => v * v - d.rhoM[i] * d.rhoM[i]);
  return ([x, y]) => {
    const vx = x - d.cx, vy = y - d.cy, r2 = vx * vx + vy * vy;
    if (r2 < 1e-9) return [d.cx, d.cy];
    const m = Math.sqrt(Math.max(1e-6, r2 + readRay(del, Math.atan2(vy, vx))) / r2);
    return [d.cx + vx * m, d.cy + vy * m];
  };
}
/** a lining cell under the push `map`: its outline's points, side by side, with the round of each corner */
function pushed(c, map) {
  const pts = [];
  for (const q of c.pts) pts.push(map(q));
  return pts;
}
/** those points as path data about (ox, oy): every third to fifth is a corner's control point */
function pathOf(c, pts, ox = 0, oy = 0) {
  let s = '';
  for (let i = 0; i < pts.length; i++) {
    const [x, y] = pts[i];
    s += (c.ctl[i] ? 'Q' : i && c.ctl[i - 1] ? ' ' : i ? 'L' : 'M') + `${fx(x - ox)},${fx(y - oy)}`;
  }
  return s + ` ${fx(pts[0][0] - ox)},${fx(pts[0][1] - oy)}Z`;
}
/** centroid and principal axes of a polygon: its equivalent ellipse { c, th (rad), a, b } */
function moments(pts) {
  let A = 0, sx = 0, sy = 0, xx = 0, yy = 0, xy = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length], c = x0 * y1 - x1 * y0;
    A += c; sx += (x0 + x1) * c; sy += (y0 + y1) * c;
    xx += (x0 * x0 + x0 * x1 + x1 * x1) * c; yy += (y0 * y0 + y0 * y1 + y1 * y1) * c; xy += (x0 * y1 + 2 * x0 * y0 + 2 * x1 * y1 + x1 * y0) * c;
  }
  A /= 2;
  const cx = sx / (6 * A), cy = sy / (6 * A);
  const Ix = xx / (12 * A) - cx * cx, Iy = yy / (12 * A) - cy * cy, Ixy = xy / (24 * A) - cx * cy;
  const tr = (Ix + Iy) / 2, df = Math.sqrt(((Ix - Iy) / 2) ** 2 + Ixy * Ixy);
  return { c: [cx, cy], th: 0.5 * Math.atan2(2 * Ixy, Ix - Iy), a: 2 * Math.sqrt(tr + df), b: 2 * Math.sqrt(Math.max(1e-9, tr - df)) };
}
/** where a lining cell's nucleus lies, off-centre along its cell's own axes */
function nucleusAt(m, off) {
  const c = Math.cos(m.th), s = Math.sin(m.th), ox = off[0] * m.a * 0.3, oy = off[1] * m.b * 0.3;
  return [m.c[0] + ox * c - oy * s, m.c[1] + ox * s + oy * c];
}

/**
 * The lining's geometry: a hexagonal sheet, a little irregular, anchored on the cell the cancer cell
 * grew from (the mother, at the dividing cell's centre). Each cell is its seed's Voronoi cell, drawn in by half the
 * space between two cells, its sides sampled (finely where they meet the mother, so that they follow the cancer
 * cell's outline into the furrow) and its corners round. Sets d.rhoM, the mother's outline per ray.
 */
function lining(h, T, d) {
  const a = h.S(LAT * T.sc), phi = T.lat[0] * D2R, e1 = [a * Math.cos(phi), a * Math.sin(phi)], e2 = [a * Math.cos(phi + Math.PI / 3), a * Math.sin(phi + Math.PI / 3)];
  const n = Math.ceil(Math.max(h.W, h.H) / a) + 2, seeds = [];
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
    const q = F.rng(T.lat[1] * 7001 + (i + 60) * 131 + (j + 60) * 17), jit = i || j ? 0.2 * a : 0;
    const x = d.cx + i * e1[0] + j * e2[0] + (q() - 0.5) * jit, y = d.cy + i * e1[1] + j * e2[1] + (q() - 0.5) * jit;
    if (h.dist(x, y) < -1.6 * a) continue;
    seeds.push({ x, y, mother: !i && !j, off: [q() * 2 - 1, q() * 2 - 1], shown: h.dist(x, y) >= -0.75 * a, seed: 3 + Math.floor(q() * 90) });
  }
  const mo = seeds.find((s) => s.mother), g = Math.max(0.9, h.S(GAP) / 2);
  d.rhoM = table(voronoi(mo, seeds, a), d.cx, d.cy);
  const round = 0.15 * a, cells = [];
  for (const s of seeds) {
    if (s.mother || !s.shown) continue;
    const P = voronoi(s, seeds, a, g), pts = [], ctl = [];
    P.forEach((p, k) => {
      const q = P[(k + 1) % P.length], len = Math.hypot(q[0] - p[0], q[1] - p[1]), mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
      const onM = Math.abs(Math.hypot(mx - mo.x, my - mo.y) - Math.hypot(mx - s.x, my - s.y)) < g * 2.5;
      const t0 = Math.min(0.36, round / len), m = Math.max(2, Math.ceil(len / (onM ? a * 0.03 : a * 0.16)));
      for (let j = 0; j <= m; j++) { const u = lerp(t0, 1 - t0, j / m); pts.push([p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]); ctl.push(false); }
      pts.push(q); ctl.push(true);
    });
    cells.push({ ...s, pts, ctl });
  }
  return { a, cells };
}

/**
 * The plate's edge and the nuclei: a nucleus stands whole with air round it (8 px in the band, its rule;
 * less in the lens and the thumb) or is cut about in half by the edge, never nicked or crowding it. Worked out for the two rest pictures
 * (the key picture and the divided cell) and blended between them while the gesture plays: a shift
 * toward or away from the edge, and whether it shows.
 */
function edgeRule(h, [x, y], r) {
  const m = h.thumb ? 2 : h.band ? 8 : 5, dc = h.dist(x, y), e = 0.5;
  const gx = (h.dist(x + e, y) - h.dist(x - e, y)) / (2 * e), gy = (h.dist(x, y + e) - h.dist(x, y - e)) / (2 * e);
  let to = dc;
  if (dc < r + m) to = dc > (r + m) * 0.55 ? r + m : dc > -0.3 * r ? 0 : dc;
  return { dx: gx * (to - dc), dy: gy * (to - dc), show: to > -0.3 * r ? 1 : 0 };
}

/**
 * The plate's edge and the lining's contours: a stretch of a cell's outline that enters the plate by less than m px (a
 * corner, a side that runs along the rim) would be a stray tick there, so it is laid just outside and the cell runs off
 * the plate. For one rest picture: what each point of the outline is moved by, or null where all of them stay.
 */
function trim(h, pts) {
  const m = h.thumb ? 5 : h.band ? 6 : 9, n = pts.length, dd = pts.map((p) => h.dist(...p)), s = dd.findIndex((v) => v <= -1), out = pts.map(() => [0, 0]);
  if (s < 0 || Math.max(...dd) <= -1) return null;
  let run = [], any = false;
  for (let i = 1; i <= n; i++) {
    const j = (s + i) % n;
    if (dd[j] > -1) { run.push(j); continue; }
    if (run.length && Math.max(...run.map((k) => dd[k])) < m) {
      any = true;
      for (const k of run) {
        const [x, y] = pts[k], e = 0.5, gx = (h.dist(x + e, y) - h.dist(x - e, y)) / (2 * e), gy = (h.dist(x, y + e) - h.dist(x, y - e)) / (2 * e);
        out[k] = [gx * (-2 - dd[k]), gy * (-2 - dd[k])];
      }
    }
    run = [];
  }
  return any ? out : null;
}
/** a pushed outline with its trims for the two rest pictures (the key one's, the divided one's) blended at w */
function trimmed(pts, [t0, t1], w) {
  if (!t0 && !t1) return pts;
  return pts.map(([x, y], i) => [x + (t0 ? t0[i][0] * (1 - w) : 0) + (t1 ? t1[i][0] * w : 0), y + (t0 ? t0[i][1] * (1 - w) : 0) + (t1 ? t1[i][1] * w : 0)]);
}

/** stipple in a cytoplasm, clear of its edge and of the nucleus (nx, ny, nr); keep: whether a place may have a dot */
function stipple(p, pts, [nx, ny], nr, gap, color, seed, keep = () => true) {
  const d = F.I.stipple(F.I.polyBox(pts), gap, (x, y, draw) => (draw >= 0.5 || !keep([x, y]) || Math.hypot(x - nx, y - ny) < nr + 3 || F.I.edgeDist(pts, x, y) < 5 ? 0 : 0.5), { seed });
  return F.el('path', { d, fill: 'none', stroke: color, 'stroke-width': 1.2, 'stroke-linecap': 'round', opacity: 0.5 }, p);
}

/** a mitochondrion: a capsule with a few folds of its inner membrane */
function mitochondrion(p, x, y, len, w, ang, c) {
  const G = F.g(p, { transform: `translate(${fx(x)} ${fx(y)}) rotate(${fx(ang)})` }), a = { fill: 'none', stroke: F.INK.pen, 'stroke-linecap': 'round' };
  F.el('path', { ...a, d: F.I.toD(F.I.spline([[-len / 2, 0], [-len * 0.35, -w], [0, -w * 1.05], [len * 0.35, -w], [len / 2, 0], [len * 0.35, w], [0, w * 0.95], [-len * 0.35, w]], true, 0.5), 1), fill: F.mix(c.base, c.paper, 0.35), 'stroke-width': 0.9 }, G);
  F.el('path', { ...a, d: [-2, -1, 0, 1, 2].map((i) => { const u = i * len * 0.19, s = i % 2 ? 1 : -1; return `M${fx(u)} ${fx(-w * 0.8 * s)}L${fx(u + w * 0.25)} ${fx(w * 0.25 * s)}`; }).join(''), 'stroke-width': 0.7, opacity: 0.8 }, G);
}
/** short pen strokes that follow the contour pts inside its shadow, from angle a0 to a1 (deg) about (x, y), in two rows */
function shadowLines(pts, x, y, a0, a1, seed) {
  const q = F.rng(seed * 31 + 3); let d = '';
  for (let k = 0; k < 2; k++) for (let a = a0 + k * 9 + q() * 5; a < a1 - k * 9;) {
    const b = Math.min(a1 - k * 9, a + 9 + q() * 11), at = (t, off) => { const o = F.I.rayHit(pts, x, y, t * D2R).t - 4.4 * (k + 0.9) - off; return [x + Math.cos(t * D2R) * o, y + Math.sin(t * D2R) * o]; };
    const p0 = at(a, 0), p1 = at(b, 0), ctl = (off) => { const m = at((a + b) / 2, off); return `${fx(2 * m[0] - (p0[0] + p1[0]) / 2)} ${fx(2 * m[1] - (p0[1] + p1[1]) / 2)}`; };
    if (b - a > 3) d += `M${fx(p0[0])} ${fx(p0[1])}Q${ctl(-0.45)} ${fx(p1[0])} ${fx(p1[1])}Q${ctl(0.45)} ${fx(p0[0])} ${fx(p0[1])}Z`;
    a = b + 2 + q() * 4;
  }
  return d;
}
/** a daughter's nucleus as the set's cancer cells have it, lobed and notched, about (0, 0) in its rider `node`: radius nr. Without its nucleolus: two of them, side by side in one outline, would be a pair of eyes */
function daughterNucleus(node, nr, seed, level, tone) {
  const t = F.cancerCell(node.parentNode, { x: 0, y: 0, r: nr / 0.46, seed, level, ...tone });
  t.nucleus.plain();
  node.replaceChildren(...t.nucleus.grp.childNodes);
  t.grp.remove();
}
/** a lining nucleus's nucleoli: one large soft patch off its middle and, in some, a small one well round from it, a shade under the chromatin (a small dark dot would be a pupil) */
function nucleoli(nuc, r, seed, emph) {
  const c = F.quiet(F.cellSet('healthy', true).nuc, emph), q = F.rng(seed * 53 + 9), a = (q() < 0.5 ? 35 : 125) + q() * 40 + (q() < 0.5 ? 180 : 0), blob = (deg, off, k) => { const [x, y] = F.polar(0, 0, r * off, deg), ph = q() * TAU; return F.I.toD(F.I.polar(x, y, (t) => r * k * (1 + 0.16 * Math.sin(2 * t + ph) + 0.1 * Math.sin(3 * t + ph * 2)), 9), 1); };
  F.el('path', { d: blob(a, 0.26, 0.27) + (q() < 0.35 ? blob(a + 150 + q() * 60, 0.46, 0.11) : ''), fill: c.core, opacity: 0.3 }, nuc);
}

function compose(h) {
  const T = TIERS[h.tier], [cx, cy] = h.P(0, 0), r = h.S(RM * T.sc), d = { cx, cy };
  const { a, cells } = lining(h, T, d);
  const back = F.g(h.back, { class: 'ch6h-lining' }), lw = HERO.line(a / 2) * 0.95;   // one contour for the lining and the cancer cell

  // the subject: one cancer cell pinched in two, the second daughter a new subclone
  const cell = F.dividingCell(F.g(h.main, { class: 'ch6h-cancer' }), { x: cx, y: cy, r, entity: 'cancer', progress: KEY, ang: T.axis, second: SECOND, seed: 4, lw });
  const plum = F.cellSet('cancer', true).cyt, tint = Object.fromEntries(Object.entries(F.turned(plum, SECOND.hue, SECOND.dL)).map(([k, hex]) => { const [L, a1, b1] = F.oklab(hex); return [k, F.fromOklab([L, a1 * FULL, b1 * FULL])]; }));
  // (the second daughter's half takes the settling wash the rest of the cell has)
  cell.grp.querySelector('.fk-b-second')?.setAttribute('fill', F.washOf(tint, cell.grp));
  cell.nuclei.forEach((n, i) => daughterNucleus(n, cell.at.halves[i].nr * NUCLEI[i].k, NUCLEI[i].seed, r >= LARGE ? 'L' : 'M', i ? SECOND : {}));
  if (r >= LARGE) {
    // what the set's cancer cells show at this size: mitochondria, and the pen's strokes in the shadow, clear of the furrow
    const pts = cell.poly();
    [[[152, 0.72, 62], [66, 0.7, 158]], [[-102, 0.8, -10], [46, 0.8, 134]]].forEach((list, i) => {
      const H = cell.at.halves[i];
      F.el('path', { d: shadowLines(pts, H.x, H.y, i ? 2 : T.axis + 54, i ? Math.min(92, T.axis + 124) : 104, 4 + i), fill: F.INK.pen, opacity: 0.7 }, cell.halves[i]);
      for (const [deg, k, turn] of list) mitochondrion(cell.halves[i], ...F.polar(H.x, H.y, H.r * k, deg), 13, 3, turn, i ? tint : plum);
    });
  }

  // the lining, pushed aside: at both rest pictures (for the edge rule), and drawn at the key one
  const maps = [END, KEY].map((q) => pusher(d, cell.set(q).poly())).reverse();
  const own = cell.grp.querySelectorAll('.fk-b-tex');
  if (own.length) {
    // the daughters' stipple rides on them, alike in both and clear of the furrow (the kit's own is the first one's alone)
    for (const n of own) n.remove();
    const c = Math.cos(T.axis * D2R), s = Math.sin(T.axis * D2R);
    cell.at.halves.forEach((H, i) => {
      const pts = cell.poly().map(([x, y]) => [H.x + (x - H.x) * 0.98, H.y + (y - H.y) * 0.98]), t = i ? tint : plum;
      stipple(cell.halves[i], pts, H.nuc, H.nr * NUCLEI[i].k * 1.12, 6, F.mix(t.core, t.deep, 0.45), 5 + i, ([x, y]) => ((x - cx) * c + (y - cy) * s) * (i ? 1 : -1) > 6);
    });
  }
  const big = a / 2 >= F.RULES.stipple, reachR = h.R * (h.band ? 1.7 : 1);
  for (const c of cells) {
    const out = maps.map((map) => pushed(c, map)), m = out.map(moments), at = m.map((q) => nucleusAt(q, c.off)), eq = Math.sqrt(m[0].a * m[0].b), nr = NUC * eq;
    c.edge = at.map((q) => edgeRule(h, q, nr));
    c.trim = out.map((pts) => trim(h, pts));
    const [ox, oy] = c.o = m[0].c, k = (v, w) => nr * Math.pow(v / w, 0.4);
    // quieter the further it lies from the dividing cell
    const emph = Math.round(lerp(NEAR, FAR, F.smooth(F.seg(Math.hypot(ox - h.cx, oy - h.cy), a * 0.75, Math.max(a * 1.5, reachR)))) * 20) / 20;
    c.cell = F.shapedCell(back, { x: ox, y: oy, r: a / 2, shape: pathOf(c, trimmed(out[0], c.trim, 0), ox, oy), entity: 'healthy', emph, seed: c.seed, level: a / 2 >= 26 ? 'M' : 'S', lw,
      nucleus: { nucleoli: 0, at: [(at[0][0] - ox) / (a / 2), (at[0][1] - oy) / (a / 2)], rx: k(m[0].a, eq), ry: k(m[0].b, eq), ang: m[0].th / D2R } });
    nucleoli(c.cell.nucleus.grp, nr, c.seed, emph);
    lift(c.cell, -0.005, 1.6);                               // (a little more of its own colour: on the sand it would go grey)
    c.nuc = c.cell.nucleus;
    if (big) {
      const cy0 = F.quiet(F.cellSet('healthy', true).cyt, emph);
      c.tex = F.g(c.cell.grp, { transform: `translate(${fx(ox)} ${fx(oy)})` });
      c.cell.grp.insertBefore(c.tex, c.nuc.grp);
      stipple(c.tex, out[0].map(([x, y]) => [x - ox, y - oy]), [at[0][0] - ox, at[0][1] - oy], nr, 7, F.mix(cy0.core, cy0.deep, 0.45), c.seed);
    }
    c.last = out[0];
  }
  return { ...d, cells, cell, seam: lw * SEAM };
}

/** the line between the daughters, a little bowed into the first (the kit cuts it straight), weight px: the second's tint ends on it, and the furrow's two creases run in along it */
function seam({ grp, at, ang }, weight) {
  const [a, b] = at.furrow, c = Math.cos(ang * D2R), s = Math.sin(ang * D2R), bow = BOW * Math.hypot(a[0] - b[0], a[1] - b[1]);
  const q = (k) => `Q${fx((a[0] + b[0]) / 2 - c * (bow * 2 + k))} ${fx((a[1] + b[1]) / 2 - s * (bow * 2 + k))}`, half = grp.querySelector('.fk-b-second'), line = grp.querySelector('.fk-furrow');
  half?.setAttribute('d', half.getAttribute('d').replace(/Z$/, `${q(0)} ${fx(a[0])} ${fx(a[1])}Z`));
  line?.setAttribute('d', `M${fx(a[0])} ${fx(a[1])}${q(0.35)} ${fx(b[0])} ${fx(b[1])}${q(-0.35)} ${fx(a[0])} ${fx(a[1])}Z`);
  line?.setAttribute('stroke-width', fx(weight));
}

function render({ u }, h, d) {
  if (!d.cells) return;
  const map = pusher(d, d.cell.set(Math.min(1, lerp(KEY, END, Math.max(-0.3, u)))).poly()), w = clamp(u, 0, 1);
  seam(d.cell, d.seam);
  for (const c of d.cells) {
    const pts = pushed(c, map), moved = pts.some(([x, y], i) => Math.abs(x - c.last[i][0]) + Math.abs(y - c.last[i][1]) > 0.12);
    // a cell the push has hardly moved since it was last drawn is left as it is
    if (moved) { c.cell.body.set(pathOf(c, trimmed(pts, c.trim, w))); c.last = pts; }
    const m = moments(c.last), [nx, ny] = nucleusAt(m, c.off), [e0, e1] = c.edge;
    c.nuc.move(nx + lerp(e0.dx, e1.dx, w), ny + lerp(e0.dy, e1.dy, w));
    F.setAlpha(c.nuc.grp, lerp(e0.show, e1.show, w));
    c.tex?.setAttribute('transform', `translate(${fx(m.c[0])} ${fx(m.c[1])})`);
  }
}
