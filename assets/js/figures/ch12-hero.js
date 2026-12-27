// ch12-hero (Focus): a cold tumour turning hot. On the warm ground of the tissue: on the left, a small
// blood vessel cut across, its wall a ring of flat endothelial cells round a lumen of blood; on the right,
// a nest of cancer cells packed with no space between them, unequal and many-sided, their walls meeting three
// at a point, a step lighter than a subject (the platform: lift), with no T cells inside it. Killer T cells,
// about half a cancer cell across, leave the vessel in single file: one squeezes out
// through the wall, where two of its cells have parted (its front out, its nucleus an hourglass in the
// gap), one crawls across the tissue, and one pushes in between two cancer cells at the nest's edge, whose
// walls bend round it, the lower one lapping over its flank.
// Neighbouring body cells stand behind, on the far plane, in the sand of the ground. The still is the
// whole picture; nothing moves on its own.
//
// The reader's gesture (focusHero act): move the pointer from the vessel toward the nest, or tap, and
// the file moves on, one cell after another, each to the place of the one ahead: one more T cell is
// inside the nest, whose cells are pushed apart and bend round it, the next is at its edge, and (in the band, whose lumen
// has room for one) the cell in the lumen enters the wall. The junction closes behind the last cell
// through it. Hovering or focusing the Next card plays the whole move. Leaving brings them back. Reduced
// motion jumps. Decorative (aria-hidden): the chapter's subtitle says what it is about.
import * as F from '../focus/index.js';
import { focusHero, lift, HERO } from '../focus/hero.js';

const D2R = Math.PI / 180, TAU = 2 * Math.PI;
// the nest's cells: how far one reaches where nothing presses on it (su; a little under HERO.R.cancer, so that five fit, yet
// about twice a crawling T cell across), the space between two (su), their step above a subject, how much of a T cell's room
// they give by moving off (the rest by bending), how far the lapping one lies over a T cell at the nest's edge (× its radius), and the round of their corners
const NEST = { r: 0.36, gap: 0.013, lift: 0.09, give: 0.55, lap: 0.17, round: 15 };
const RAYS = 64, LARGE = 60;            // outlines are sampled by angle; from LARGE px the cancer cells show their organelles, as the kit's do in a hero
const REST_K = 0.58;                    // how far through the wall the crossing cell rests: half out, its nucleus in the gap
const REST_S = 2 + 2 * REST_K;          // ... as a station (2 to 4 are the wall)

// Each tier is composed for its own shape, in su from the frame's centre (heroFrame's P).
//   vessel  [u, v, outer radius, wall, the gap's angle (deg, screen)], cut by the plate's edge or whole
//   wallCells, wallSeed  how many endothelial cells its wall has, and their unevenness; lean: the seed of the
//           squeezing cell (which way it leans)
//   rbc     red blood cells in the lumen [u, v, r, view, turn (deg)]
//   lumen   T-cell centres in the vessel: stations 0 and 1
//   route   stations 5 (crossing the tissue), 6 (the nest's edge) and 7 (inside the nest)
//   nest    the cancer cells [u, v, size, seed, nucleus offset du, dv, its part]: 'lap', the one that laps over the T
//           cells; 'deep', one behind the nest's edge. The first two stand above and below the seam the T cells come in by
//   kt      the T cells' size, × HERO.R.lymphocyte
//   far     neighbouring body cells on the far plane: [angle, share of the way to the edge] (h.rim), seed
//   cast    which T cells are drawn (1: as in CAST; or this tier's own rest, move and window, over it)
// Stations 2 to 4 are the wall: 2 in the lumen against the gap, 3 halfway through, 4 just out.
const TIERS = {
  lens: {
    kt: 0.84,
    vessel: [-0.52, 0.26, 0.36, 0.066, -22],
    wallCells: 6, wallSeed: 4, lean: 2,
    rbc: [[-0.575, 0.4, 0.11, 'face', 0], [-0.65, 0.17, 0.11, 'tilt', -50], [-0.4, 0.45, 0.1, 'side', -40]],
    lumen: [[-0.7, 0.3], [-0.56, 0.28]],
    route: [[0.02, -0.33], [0.375, -0.03], [0.77, 0.01]],
    nest: [[0.7, -0.42, 1.04, 9, -0.1, 0.02], [0.61, 0.41, 0.97, 13, 0.06, 0.02, 'lap'], [1.08, 0.02, 1, 11, 0.2, 0.1, 'deep'],
      [0.37, -0.98, 0.98, 19, 0.04, 0.14], [0.22, 0.98, 1, 23, 0.06, -0.14]],
    far: [[-128, 1, 21], [98, 1.02, 24]],
    // D stops a little short of the nest's edge, so that it does not run into E there
    cast: { C: 1, D: { rest: 5, by: 0.86, win: [0.12, 0.56] }, E: 1 },
  },
  band: {
    kt: 0.88,
    vessel: [-0.86, 0.02, 0.46, 0.07, -6],
    wallCells: 6, wallSeed: 4, lean: 2,
    rbc: [[-0.98, 0.25, 0.11, 'face', 0], [-0.74, 0.27, 0.11, 'tilt', 30]],
    // station 1 lies against the wall's inner face, crawling along it toward the gap
    lumen: [[-1.015, 0.258], [-0.95, -0.115]],
    route: [[0.06, -0.2], [0.55, -0.02], [1.0, 0.01]],
    nest: [[0.9, -0.41, 1.02, 9, 0.02, 0.04], [0.83, 0.39, 0.96, 13, 0.04, -0.02, 'lap'], [1.37, 0.03, 1, 15, -0.12, 0.04, 'deep'],
      [1.5, -0.72, 1, 3, 0.2, 0.06, 'deep'], [1.46, 0.74, 1, 17, 0.2, -0.06, 'deep']],
    far: [[-112, 1, 21], [62, 1, 24]],
    cast: { B: { rest: 1, by: REST_S - 1, win: [0.42, 0.95] }, C: 1, D: 1, E: 1 },
  },
  thumb: {
    kt: 0.94,
    vessel: [-0.5, 0.12, 0.34, 0.07, -16],
    wallCells: 6, wallSeed: 4, lean: 2,
    rbc: [[-0.6, 0.24, 0.11, 'face', 0]],
    lumen: [[-0.68, 0.12], [-0.6, 0.12]],
    route: [[0.06, -0.2], [0.28, -0.03], [0.5, -0.01]],
    nest: [[0.52, -0.38, 0.94, 3, 0.02, 0.04], [0.48, 0.35, 0.9, 13, 0.04, 0, 'lap'], [0.86, 0.0, 0.94, 11, -0.12, 0.04, 'deep'], [0.14, -0.84, 0.9, 19, 0.04, 0.1], [0.1, 0.84, 0.9, 23, 0.04, -0.1]],
    far: [],
    cast: { C: { rest: REST_S, by: 5 - REST_S, win: [0.3, 1] }, D: { rest: 6, by: 1, win: [0, 0.6] } },
  },
};

// the file of T cells: where each rests (the key picture), how far the gesture moves it, in stations,
// and when in the gesture it moves (q, 0..1), the lead cell first, so they go one by one; k: its size (×)
const CAST = {
  B: { k: 0.98 },
  C: { rest: REST_S, by: 5 - REST_S, win: [0.24, 0.76], k: 1 },
  D: { rest: 5, by: 1, win: [0.12, 0.56], k: 0.94 },
  E: { rest: 6, by: 1, win: [0, 0.42], k: 1.05 },
};

export default async function mount(fig, ctx) {
  const springs = { q: new F.Spring(0, 0.5, 0.92) };
  await focusHero(ctx, {
    seed: 12,
    ground: 'warm',
    compose,
    act: {
      springs,
      rest: () => ({ q: 0 }),
      target(p, h, d) {
        // focus, or the Next card's thumb: the whole move
        if (!p || h.thumb || !d.cells) return { q: 1 };
        // the pointer leads the file in, from the vessel to the nest's edge
        return { q: F.clamp((p[0] - d.vx) / (d.edgeX - d.vx), 0, 1) };
      },
      render,
    },
  });
  return {};
}

const fx = (v) => Math.round(v * 100) / 100;

function compose(h) {
  const L = TIERS[h.tier];
  const P = ([u, v]) => h.P(u, v);
  const r = h.S(HERO.R.lymphocyte * (L.kt ?? 1)), rc = h.S(NEST.r);

  // the far plane: neighbouring body cells of the tissue (focusHero prints them in the ground's colour)
  for (const [deg, k, seed] of L.far) {
    const [x, y] = h.rim(deg, k), rb = h.S(HERO.R.body);
    F.healthyCell(h.far, { x, y, r: rb, sides: 11, seed, level: 'M', lw: HERO.line(rb), nucleus: { at: [0.16, -0.12], k: 0.9 } });
  }

  // (a cell that has just come through lies partly under the vessel, whose junction closes behind it)
  const under = F.g(h.back);

  // the vessel, cut across: a lumen of blood with red cells in it, and a wall of endothelial cells lapping
  // at their junctions, one of which (the first, at the gap's angle) opens
  const [vu, vv, vr, vwall, gap] = L.vessel;
  const [vx, vy] = h.P(vu, vv), ro = h.S(vr), wall = h.S(vwall), rm = ro - wall / 2;
  F.el('path', { d: F.circleD(vx, vy, rm), fill: F.mix(F.GROUND.blood, F.tone('rbc').lit, 0.16) }, h.back);
  for (const [u, v, rr, view, ang] of L.rbc) { const [x, y] = h.P(u, v); F.redBloodCell(h.back, { x, y, r: h.S(rr), view, ang, lw: HERO.line(h.S(rr)) }); }
  const ring = F.vesselWall(h.back, { cx: vx, cy: vy, r: rm, a0: gap, a1: gap + 360, th: wall, cell: (2 * Math.PI * rm) / L.wallCells, emph: 'subject', seed: L.wallSeed });
  const W = F.polar(vx, vy, rm, gap);                         // the gap, mid-wall
  const open = r * 0.95;                                     // the width of the opening a T cell squeezes through

  // the cold nest: cancer cells packed together, a step lighter than a subject, so that the T cells are the picture's
  // darks; render() shapes them, against one another and round the T cells among them
  const E = P(L.route[1]), front = F.g(h.main);
  const nest = L.nest.map(([u, v, k, seed, du, dv, part]) => {
    // the kit's cancer cell for its nucleus and its paint: its body takes its outline, and its texture, when the nest is laid
    // out, so it is drawn small round a nucleus of the full size
    const [x, y] = P([u, v]), R = rc * k, over = part === 'lap', cell = lift(F.cancerCell(over ? front : h.back, { x, y, r: R / 2, seed, level: R >= LARGE ? 'L' : 'M', lw: HERO.line(R), nucleus: { k: 1.7 } }), NEST.lift);
    for (const n of cell.body.grp.querySelectorAll('.fk-b-tex')) n.remove();
    return { x, y, R, seed, over, deep: part === 'deep', cell, off: [du * R, dv * R] };
  });

  // the T cells (the subject), each in its own group: a crawling cell, and for one that passes the wall the
  // squeezing one
  const R0 = r * 1.12, level = h.thumb ? null : 'M';
  const cells = Object.entries(L.cast).map(([id, o], i) => {
    const c = { id, ...CAST[id], ...(o === 1 ? {} : o), grp: F.g(h.main, { class: `ch12h-t ch12h-${id}` }), seed: 3 + i * 4, key: '' };
    c.crawl = F.g(c.rest > 2 && c.rest < 4 ? under : c.grp);
    if (c.rest < 4 && c.rest + c.by > 2) c.wall = squeezing(c.grp, { x: W[0], y: W[1], ang: gap, r: R0 * c.k, gap: open, wall, k: REST_K, lw: HERO.line(r), seed: L.lean, granules: h.thumb ? false : 'auto' }, level);
    return c;
  });
  h.main.appendChild(front);                                 // (the cancer cell that laps over the T cells)

  // the route: in the lumen (stations 0 to 2), through the wall (2 to 4), into the nest (4 to 7). The lumen's
  // path ends, and the tissue's begins, about where the squeezing cell's body then lies
  const n = [Math.cos(gap * D2R), Math.sin(gap * D2R)], sq = cells.find((c) => c.wall)?.wall;
  sq.set(0); const inn = [sq.at.rear[0] + n[0] * R0 * 0.97, sq.at.rear[1] + n[1] * R0 * 0.97];
  sq.set(1); const out = [sq.at.front[0] - n[0] * R0 * 0.68, sq.at.front[1] - n[1] * R0 * 0.68];
  const lumen = F.spline([P(L.lumen[0]), P(L.lumen[1]), inn]);
  const route = F.spline([out, ...L.route.map(P)]);
  const lt = [0, nearestT(lumen, P(L.lumen[1])), 1];
  const rt = [0, ...L.route.slice(0, 2).map((q) => nearestT(route, P(q))), 1];
  return { nAng: gap, r, level, space: Math.max(1.4, h.S(NEST.gap)), open, lumen, route, lt, rt, cells, nest, ring, vx, edgeX: E[0] };
}

/**
 * The kit's squeezing cell at the level of detail of the crawling ones: the kit draws its chromatin and its ringed granules
 * from a radius of 36 px, so a smaller one is drawn at that size and scaled down, its lines kept at their own weight.
 */
function squeezing(p, o, level) {
  const m = level ? Math.max(1, 36.5 / o.r) : 1;
  if (m === 1) return F.squeezingCell(p, o);
  const c = F.squeezingCell(F.g(p, { transform: `scale(${1 / m})` }), { ...o, x: o.x * m, y: o.y * m, r: o.r * m, gap: o.gap * m, wall: o.wall * m, lw: o.lw * m });
  for (const n of c.grp.querySelectorAll('[stroke-width]')) { const w = +n.getAttribute('stroke-width'); if (w < 1.05) n.setAttribute('stroke-width', fx(w * m)); }
  const at = { get front() { return c.at.front.map((v) => v / m); }, get rear() { return c.at.rear.map((v) => v / m); } };
  return { grp: c.grp, at, set: (k) => c.set(k) };
}

// ── the nest ──────────────────────────────────────────────────────────────────────────────────────

/** a crawling T cell's outline as RAYS distances from its centre, the bumps of its surface smoothed over */
function reachOf(cell) {
  const pts = cell.poly(), t = Array.from({ length: RAYS }, (_, i) => F.I.rayHit(pts, 0, 0, (i / RAYS) * TAU).t);
  return t.map((v, i) => (t[(i + RAYS - 2) % RAYS] + t[(i + RAYS - 1) % RAYS] + v + t[(i + 1) % RAYS] + t[(i + 2) % RAYS]) / 5);
}
const readRay = (tab, a) => { const t = (((a / TAU) % 1) + 1) % 1 * RAYS, i = Math.floor(t) % RAYS, f = t - Math.floor(t); return tab[i] * (1 - f) + tab[(i + 1) % RAYS] * f; };

/**
 * The nest's outlines, given the crawling T cells ([{ x, y, reach, lap }]; lap: how far the
 * lapping cancer cell lies over it, × its radius). Each cancer cell has the ground nearer to it than to any neighbour, less half the space between them, as far out as it reaches (further where the nest goes on than
 * into the open tissue): walls that bow toward the smaller cell and meet
 * three at a point (an additively weighted Voronoi partition, found ray by ray from each cell's place). A T cell is hard: a
 * wall stops at it and bends round it, and the cells near it are first pushed off it. → [[x, y], ...] for each cell
 */
function territories(nest, ts, r, space) {
  const reach = nest[0].R;
  const at = nest.map((c) => {
    let { x, y } = c;
    for (const q of ts) {
      const vx = x - q.x, vy = y - q.y, l = Math.hypot(vx, vy) || 1, near = F.smooth(1 - F.seg(l, r * 2.4, r * 5));
      const to = Math.sqrt(l * l + NEST.give * near * r * r * 1.44);
      x = q.x + (vx / l) * to; y = q.y + (vy / l) * to;
    }
    return [x, y];
  });
  return nest.map((c, i) => {
    const [x, y] = at[i], near = ts.filter((q) => Math.hypot(q.x - x, q.y - y) < (c.R + r) * 1.6), ph = c.seed * 1.7, pts = [];
    for (let n = 0; n < RAYS; n++) {
      const a = (n / RAYS) * TAU, ux = Math.cos(a), uy = Math.sin(a), hits = [c.R * (1 + 0.035 * Math.sin(3 * a + ph) + 0.022 * Math.sin(5 * a + ph * 2)) * (c.deep ? 1.5 : 1 + 0.5 * F.smooth(F.seg(ux, -0.5, 0.35)))];
      nest.forEach((o, j) => {
        if (j === i) return;
        const dx = at[j][0] - x, dy = at[j][1] - y, k = o.R - c.R + space, q = ux * dx + uy * dy + k;
        if (q > 0) hits.push((dx * dx + dy * dy - k * k) / (2 * q));
      });
      let t = Math.min(...hits);
      for (const q of near) {
        const dx = q.x - x, dy = q.y - y, mid = dx * ux + dy * uy, gap = c.over ? -q.lap * r : space;
        const inT = (m) => { const ex = ux * m - dx, ey = uy * m - dy; return Math.hypot(ex, ey) < readRay(q.reach, Math.atan2(ey, ex)) + gap; };
        let lo = Math.max(0, mid - r * 1.8), hi = Math.min(mid, t);   // (the ray is nearest to the T cell's centre at mid)
        if (hi <= lo || !inT(hi)) continue;
        for (let k = 0; k < 9; k++) { const m = (lo + hi) / 2; if (inT(m)) hi = m; else lo = m; }
        t = Math.min(t, hi); hits.push(hi);
      }
      // a corner is round: the distances are joined by a soft minimum
      const soft = t / Math.pow(hits.reduce((s, v) => s + Math.pow(t / v, NEST.round), 0), 1 / NEST.round);
      // no wall is ruled: they sway a little, both sides of one alike, except at a T cell
      const px = x + ux * soft, py = y + uy * soft, sway = 0.06 * c.R * near.reduce((m, q) => Math.min(m, F.smooth(F.seg(Math.hypot(px - q.x, py - q.y), r * 1.35, r * 2.4))), 1);
      pts.push([px + sway * Math.sin((py * 2.1) / reach + 1), py + sway * Math.sin((px * 2.1) / reach + 2.4)]);
    }
    return pts;
  });
}
const centreOf = (pts) => pts.reduce((s, q) => [s[0] + q[0] / pts.length, s[1] + q[1] / pts.length], [0, 0]);

/** a mitochondrion: a capsule with a few folds of its inner membrane */
function mitochondrion(p, x, y, len, w, ang, c) {
  const G = F.g(p, { transform: `translate(${fx(x)} ${fx(y)}) rotate(${fx(ang)})` }), a = { fill: 'none', stroke: F.INK.pen, 'stroke-linecap': 'round' };
  F.el('path', { ...a, d: F.I.toD(F.I.spline([[-len / 2, 0], [-len * 0.35, -w], [0, -w * 1.05], [len * 0.35, -w], [len / 2, 0], [len * 0.35, w], [0, w * 0.95], [-len * 0.35, w]], true, 0.5), 1), fill: F.mix(c.base, c.paper, 0.35), 'stroke-width': 0.9 }, G);
  F.el('path', { ...a, d: [-2, -1, 0, 1, 2].map((i) => { const u = i * len * 0.19, s = i % 2 ? 1 : -1; return `M${fx(u)} ${fx(-w * 0.8 * s)}L${fx(u + w * 0.25)} ${fx(w * 0.25 * s)}`; }).join(''), 'stroke-width': 0.7, opacity: 0.8 }, G);
}
/** short pen strokes that follow the contour pts inside its shadow, about its centre, in two rows */
function shadowLines(pts, [x, y], seed) {
  const q = F.rng(seed * 31 + 3); let d = '';
  for (let k = 0; k < 2; k++) for (let a = -10 + k * 9 + q() * 5; a < 106 - k * 9;) {
    const b = Math.min(106 - k * 9, a + 8 + q() * 10), at = (t, off) => { const o = F.I.rayHit(pts, x, y, t * D2R).t - 4.4 * (k + 0.9) - off; return [x + Math.cos(t * D2R) * o, y + Math.sin(t * D2R) * o]; };
    const p0 = at(a, 0), p1 = at(b, 0), ctl = (off) => { const m = at((a + b) / 2, off); return `${fx(2 * m[0] - (p0[0] + p1[0]) / 2)} ${fx(2 * m[1] - (p0[1] + p1[1]) / 2)}`; };
    if (b - a > 3) d += `M${fx(p0[0])} ${fx(p0[1])}Q${ctl(-0.45)} ${fx(p1[0])} ${fx(p1[1])}Q${ctl(0.45)} ${fx(p0[0])} ${fx(p0[1])}Z`;
    a = b + 3 + q() * 5;
  }
  return d;
}
/** what lies in a cancer cell's cytoplasm, drawn once for its outline at rest and cut by its outline after that: stipple, and in a large cell mitochondria and the pen's strokes in the shadow */
function texture(c, pts, mid, h) {
  const cyt = F.cellSet('cancer', true).cyt, id = F.uid(c.cell.grp, 'clip'), grp = c.cell.grp, nuc = c.cell.nucleus;
  c.clip = F.el('path', {}, F.el('clipPath', { id }, grp));
  const wrap = F.g(null, { 'clip-path': `url(#${id})` });
  grp.insertBefore(wrap, nuc.grp);
  c.tex = F.g(wrap); c.home = mid;
  const nx = mid[0] + c.off[0], ny = mid[1] + c.off[1], clear = nuc.r * 1.16 + 3;
  F.el('path', { d: F.I.stipple(F.I.polyBox(pts), 6, (x, y, draw) => (draw >= 0.62 || Math.hypot(x - nx, y - ny) < clear || F.I.edgeDist(pts, x, y) < 5 ? 0 : 0.62), { seed: c.seed }), fill: 'none', stroke: F.mix(cyt.core, cyt.deep, 0.45), 'stroke-width': 1.25, 'stroke-linecap': 'round', opacity: 0.5 }, c.tex);
  if (c.R >= LARGE) {
    F.el('path', { d: shadowLines(pts, mid, c.seed), fill: F.INK.pen, opacity: 0.7 }, c.tex);
    // two mitochondria well apart, each midway between the nucleus and the membrane, and whole on the plate
    const spots = [];
    for (let k = 0; k < 16 && spots.length < 2; k++) {
      const a = c.seed * 1.9 + k * 2.3, out = F.I.rayHit(pts, nx, ny, a).t, o = (out + nuc.r) / 2, q = [nx + Math.cos(a) * o, ny + Math.sin(a) * o];
      if (out - nuc.r < 20 || h.dist(...q) < 14 || spots.some((v) => Math.hypot(v[0] - q[0], v[1] - q[1]) < c.R * 0.8)) continue;
      mitochondrion(c.tex, ...q, 12.5, 2.9, a / D2R + (spots.length ? 60 : 100), cyt); spots.push(q);
    }
  }
}

/** the t (0..1) of the point of spline sp nearest q */
function nearestT(sp, q) {
  let best = 0, bd = Infinity;
  sp.pts.forEach(([x, y], i) => { const e = Math.hypot(x - q[0], y - q[1]); if (e < bd) { bd = e; best = i; } });
  return best / (sp.pts.length - 1);
}

// where a T cell is at station s, and how it looks there: crawling (the kit's activated T cell, at a
// point, toward pol) or squeezing through the wall (k: how far through)
function place(d, s) {
  if (s <= 2) {
    const i = s < 1 ? 0 : 1, f = s - i;
    const [x, y, deg] = d.lumen.at(F.lerp(d.lt[i], d.lt[i + 1], f));
    return { mode: 'crawl', x, y, pol: turnTo(deg, d.nAng, F.smooth(F.seg(s, 1.3, 2))) };
  }
  if (s < 4) return { mode: 'wall', k: (s - 2) / 2 };
  const i = Math.min(2, Math.floor(s - 4)), f = s - 4 - i;
  const [x, y, deg] = d.route.at(F.lerp(d.rt[i], d.rt[i + 1], f));
  return { mode: 'crawl', x, y, pol: turnTo(d.nAng, deg, F.smooth(F.seg(s, 4, 4.7))) };
}
const turnTo = (a, b, t) => a + ((((b - a) % 360) + 540) % 360 - 180) * t;

function render({ q }, h, d) {
  if (!d.cells) return;
  let open = 0;
  const inside = [];                                         // the crawling cells, for the nest to give way to
  for (const c of d.cells) {
    const s = c.rest + c.by * F.smooth(F.seg(q, c.win[0], c.win[1]));
    // the junction is open while a cell is in it
    open = Math.max(open, Math.min(F.smooth(F.seg(s, 1.8, 2)), 1 - F.smooth(F.seg(s, 3.94, 4.1))));
    const at = place(d, s), wall = at.mode === 'wall';
    if (c.wall) c.wall.grp.style.display = wall ? '' : 'none';
    c.crawl.style.display = wall ? 'none' : '';
    if (wall) { c.wall.set(at.k); continue; }
    const pol = Math.round(at.pol / 3) * 3;
    if (pol !== c.key) {
      c.crawl.replaceChildren();
      // (its granules ride behind the nucleus: a crawling killer carries them there, and turns them forward only at a target; in a thumb they would run together)
      c.reach = reachOf(F.tCell(c.crawl, { x: 0, y: 0, r: d.r * c.k, state: 'activated', polarity: pol, granules: h.thumb ? false : 'rear', level: d.level, seed: c.seed, lw: HERO.line(d.r) }));
      c.key = pol;
    }
    c.crawl.setAttribute('transform', `translate(${fx(at.x)} ${fx(at.y)})`);
    // (once it is in, the cancer cell that laps over it draws back, clear of its granules)
    inside.push({ x: at.x, y: at.y, reach: c.reach, lap: F.lerp(NEST.lap, 0.02, F.smooth(F.seg(s, 6.2, 7))) });
  }
  d.ring.open(0, open * d.open);
  // the nest gives way
  territories(d.nest, inside, d.r, d.space).forEach((pts, i) => {
    const c = d.nest[i], mid = centreOf(pts), path = F.I.toD(F.I.spline(pts, true, 0.5), 1);
    if (!c.tex) texture(c, pts, mid, h);
    c.cell.body.set(path); c.clip.setAttribute('d', path);
    c.cell.nucleus.move(mid[0] + c.off[0], mid[1] + c.off[1]);
    c.tex.setAttribute('transform', `translate(${fx(mid[0] - c.home[0])} ${fx(mid[1] - c.home[1])})`);
  });
}
