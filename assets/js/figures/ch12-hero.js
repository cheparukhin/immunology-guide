// ch12-hero (Focus): a cold tumour turning hot. On the warm ground of the tissue: on the left, a small
// blood vessel cut across, its wall a ring of endothelial cells round a lumen of blood; on the right, a
// nest of cancer cells packed together, a step lighter than a subject (the platform: lift), with no
// T cells inside it. Killer T cells leave the vessel in single file: one squeezes out through the wall,
// where two of its cells have parted (its front out, its nucleus still squeezing through after it),
// one crawls across the tissue, and one pushes in between the cancer cells at the nest's edge.
// Neighbouring body cells stand behind, on the far plane, in the sand of the ground. The still is the
// whole picture; nothing moves on its own.
//
// The reader's gesture (focusHero act): move the pointer from the vessel toward the nest, or tap, and
// the file moves on, one cell after another, each to the place of the one ahead: one more T cell is
// inside the nest, the next is at its edge, and (in the band, whose lumen has room for one) the cell
// in the lumen enters the wall. The junction closes behind the last cell through it. Hovering or
// focusing the Next card plays the whole move. Leaving brings them back. Reduced motion jumps.
// Decorative (aria-hidden): the chapter's subtitle says what it is about.
//
// Drawn locally in the kit's grammar (kit requests): the vessel's wall, whose junction between two
// endothelial cells opens where a T cell passes (the kit's vessel() is a closed ring), and the T cell
// squeezing through it (the kit has no transmigrating cell), and the crawling killers' granules behind
// the nucleus (the kit's activated T cell masses them at its front; a crawling killer carries them in
// its uropod, and turns them forward only at a synapse: a `granules: 'rear'` option would serve).
import * as F from '../focus/index.js';
import { focusHero, refine, lift, HERO } from '../focus/hero.js';

const D2R = Math.PI / 180;
const NEST = { r: 0.32, lift: 0.12 };   // the nest's cells: radius (su; a little under HERO.R.cancer, so that five fit, yet about 1.7 times a crawling T cell across), and their step above a subject
// the lumen: blood, a pale rose between the context and subject tones of the red cells
const LUMEN = F.mix(F.tone('rbc', 'context').lit, F.tone('rbc', 'subject').lit, 0.18);
const REST_K = 0.64;                    // how far through the wall the crossing cell rests: mostly out, its nucleus in the gap
const REST_S = 2 + 2 * REST_K;          // ... as a station (2 to 4 are the wall)

// Each tier is composed for its own shape, in su from the frame's centre (heroFrame's P).
//   vessel  [u, v, outer radius, wall, the gap's angle (deg, screen)], cut by the plate's edge or whole
//   junc    the wall's other junctions, deg from the gap (its cells are unevenly long)
//   rbc     red blood cells in the lumen [u, v, r]
//   lumen   T-cell centres in the vessel: stations 0 and 1
//   route   stations 5 (crossing the tissue), 6 (the nest's edge) and 7 (inside the nest)
//   nest    the cancer cells [u, v, size, seed, nucleus offset du, dv], back to front
//   far     neighbouring body cells on the far plane: [angle, share of the way to the edge] (h.rim), seed
//   cast    which T cells are drawn (1: as in CAST; or this tier's own rest, move and window)
// Stations 2 to 4 are the wall: 2 in the lumen against the gap, 3 halfway through, 4 just out.
const TIERS = {
  lens: {
    vessel: [-0.52, 0.26, 0.36, 0.066, -22],
    junc: [64, 146, 218, 292],
    rbc: [[-0.563, 0.419, 0.115], [-0.655, 0.165, 0.115]],
    lumen: [[-0.7, 0.3], [-0.56, 0.28]],
    route: [[0.08, -0.36], [0.42, 0.02], [0.72, 0.2]],
    nest: [[0.38, -0.95, 1, 19, 0.04, 0.2], [0.34, 0.92, 1, 23, 0.1, -0.2], [0.92, 0.0, 1.04, 11, -0.2, 0.06],
      [0.64, -0.49, 1, 9, 0.16, 0.14], [0.64, 0.49, 0.96, 13, 0.16, -0.12]],
    far: [[-128, 1, 21], [98, 1.02, 24]],
    // D stops a little short of the nest's edge, so that it does not run into E there
    cast: { C: 1, D: { rest: 5, by: 0.75, win: [0.12, 0.56] }, E: 1 },
  },
  band: {
    vessel: [-0.86, 0.02, 0.46, 0.07, -6],
    junc: [70, 146, 220, 290],
    rbc: [[-1.003, 0.225, 0.115], [-0.717, 0.225, 0.115]],
    // station 1 lies against the wall's inner face, crawling along it toward the gap
    lumen: [[-1.015, 0.258], [-0.975, -0.144]],
    route: [[0.12, -0.18], [0.52, 0.0], [1.04, 0.08]],
    nest: [[1.34, -0.64, 1, 3, 0.16, 0.12], [1.34, 0.64, 1, 17, 0.16, -0.12], [1.36, 0.0, 1.04, 15, -0.14, 0.16],
      [0.84, -0.34, 1, 9, 0.16, 0.14], [0.84, 0.34, 0.98, 13, 0.14, -0.16]],
    far: [[-112, 1, 21], [62, 1, 24]],
    cast: { B: { rest: 1, by: REST_S - 1, win: [0.42, 0.95] }, C: 1, D: 1, E: 1 },
  },
  thumb: {
    vessel: [-0.5, 0.12, 0.34, 0.07, -16],
    junc: [70, 150, 230, 300],
    rbc: [[-0.56, 0.22, 0.115]],
    lumen: [[-0.68, 0.12], [-0.6, 0.12]],
    route: [[0.06, -0.2], [0.32, -0.06], [0.52, -0.04]],
    nest: [[0.8, -0.04, 1, 11, -0.14, 0.16], [0.24, -0.72, 1, 19, 0.16, 0.12], [0.28, 0.7, 1, 23, 0.14, -0.14], [0.6, -0.44, 1, 3, 0.16, 0.12], [0.64, 0.34, 1, 13, 0.14, -0.16]],
    far: [],
    cast: { C: { rest: REST_S, by: 5 - REST_S, win: [0.3, 1] }, D: { rest: 6, by: 1, win: [0, 0.6] } },
  },
};

// the file of T cells: where each rests (the key picture), how far the gesture moves it, in stations,
// and when in the gesture it moves (q, 0..1), the lead cell first, so they go one by one
const CAST = {
  C: { rest: REST_S, by: 5 - REST_S, win: [0.24, 0.76] },
  D: { rest: 5, by: 1, win: [0.12, 0.56] },
  E: { rest: 6, by: 1, win: [0, 0.42] },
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
        if (!p || h.thumb || !d.W) return { q: 1 };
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
  const r = h.S(HERO.R.lymphocyte), rc = h.S(NEST.r);

  // the far plane: neighbouring body cells of the tissue (focusHero prints them in the ground's colour)
  for (const [deg, k, seed] of L.far) {
    const [x, y] = h.rim(deg, k);
    refine(F.healthyCell(h.far, { x, y, r: h.S(HERO.R.body), sides: 7, seed }), { nucleus: { at: [0.16, -0.12], k: 0.8 } });
  }

  // the vessel, cut across: a lumen of blood with red cells in it, and a wall of endothelial cells
  const [vu, vv, vr, vwall, gap] = L.vessel;
  const [vx, vy] = h.P(vu, vv), ro = h.S(vr), wall = h.S(vwall), hw = wall / 2;
  F.el('path', { d: F.circleD(vx, vy, ro - hw), fill: LUMEN }, h.back);
  for (const [u, v, rr] of L.rbc) { const [x, y] = h.P(u, v); F.redBloodCell(h.back, { x, y, r: h.S(rr) }); }
  const wn = r * 0.46;                                       // the half-width of the opening a T cell squeezes through
  const ring = wallRing(h.back, { x: vx, y: vy, ro, wall, gap, junc: L.junc, open: wn });
  const W = F.polar(vx, vy, ro - hw, gap);                    // the gap, mid-wall

  // the cold nest: cancer cells packed together, a step lighter than a subject, so that the T cells
  // on and in it are the picture's darks
  for (const [u, v, k, seed, du, dv] of L.nest) {
    const [x, y] = h.P(u, v), rr = rc * k;
    refine(lift(F.cancerCell(h.back, { x, y, r: rr, seed }), NEST.lift), { lw: HERO.line(rr), nucleus: { at: [du, dv], k: 0.9 } });
  }

  // the route: in the lumen (stations 0 to 2), through the wall (2 to 4), into the nest (4 to 7)
  const R0 = r * 1.2;
  const reach = hw + Math.sqrt(R0 * R0 - wn * wn);          // a whole cell's centre from the gap, either side
  const inn = F.polar(W[0], W[1], -reach, gap), out = F.polar(W[0], W[1], reach, gap);
  const lumen = F.spline([P(L.lumen[0]), P(L.lumen[1]), inn]);
  const route = F.spline([out, ...L.route.map(P)]);
  const lt = [0, nearestT(lumen, P(L.lumen[1])), 1];
  const rt = [0, ...L.route.slice(0, 2).map((q) => nearestT(route, P(q))), 1];

  // the T cells (the subject), each in its own group
  const cells = Object.entries(L.cast).map(([id, o]) => ({ id, ...(o === 1 ? CAST[id] : o), grp: F.g(h.main, { class: `ch12h-t ch12h-${id}` }), key: '' }));
  return { W, nAng: gap, hw, r, R0, wn, lumen, route, lt, rt, cells, ring, vx, edgeX: P(L.route[1])[0] };
}

/** the t (0..1) of the point of spline sp nearest q */
function nearestT(sp, q) {
  let best = 0, bd = Infinity;
  sp.pts.forEach(([x, y], i) => { const e = Math.hypot(x - q[0], y - q[1]); if (e < bd) { bd = e; best = i; } });
  return best / (sp.pts.length - 1);
}

/**
 * The vessel's wall (a local part): a ring of endothelial cells meeting at junctions, each with a
 * flattened nucleus. At the gap the junction opens: the two cells either side of it draw back from
 * each other, their ends rounded, to the half-width `open` × the opening's share o (set(o); 0 closes
 * it to a junction like the others).
 */
function wallRing(p, { x, y, ro, wall, gap, junc, open }) {
  const t = F.tone('endothelium', 'subject'), ri = ro - wall, rm = ro - wall / 2;
  const lw = HERO.line(ro * 0.5);
  const seam = (0.5 / rm) / D2R;                            // a closed junction's half-width, deg
  const cs = wall * 0.12, cg = wall * 0.42;                 // the ends' corner radii, closed and opened
  const ringD = (o) => {
    const half = o > 0.01 ? Math.asin(Math.min(0.9, (open * o + 0.6) / rm)) / D2R : seam, c = F.lerp(cs, cg, Math.min(1, o * 1.5));
    return sectorD(x, y, ri, ro, gap + half, gap + 360 - half, c, c);
  };
  const body = F.solid(p, ringD(1), t, { size: wall * 2, line: true, lw });
  // the junctions between its cells, and each cell's nucleus, flattened along the wall and off the
  // cell's middle
  const J = [gap, ...junc.map((a) => gap + a), gap + 360];
  for (let i = 0; i < J.length - 1; i++) {
    const a0 = J[i], a1 = J[i + 1];
    if (i) F.el('line', { x1: x + ri * Math.cos(a0 * D2R), y1: y + ri * Math.sin(a0 * D2R), x2: x + ro * Math.cos(a0 * D2R), y2: y + ro * Math.sin(a0 * D2R), stroke: t.line, 'stroke-width': lw }, p);
    const an = a0 + (a1 - a0) * (i % 2 ? 0.36 : 0.62), len = Math.min(wall * 1.6, (a1 - a0) * D2R * rm * 0.2);
    const pts = Array.from({ length: 28 }, (_, j) => {
      const th = (j / 28) * 2 * Math.PI, a = an * D2R + (Math.cos(th) * len) / rm, rr = rm + Math.sin(th) * wall * 0.22;
      return [x + rr * Math.cos(a), y + rr * Math.sin(a)];
    });
    F.solid(p, F.polyD(pts, true), { lit: F.mix(t.nuc, t.lit, 0.3), sh: F.mix(t.nucSh, t.sh, 0.3) }, { size: wall * 0.5 });
  }
  return { set(o) { body.set(ringD(o)); } };
}

/**
 * The wall's outline: the ring between radii ri and ro from angle a0 to a1 (deg, screen), its corners
 * rounded with radius c0 at the a0 end and c1 at the a1 end.
 */
function sectorD(cx, cy, ri, ro, a0, a1, c0, c1) {
  const pts = [], A0 = a0 * D2R, A1 = a1 * D2R, H = Math.PI / 2;
  const at = (r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  const arc = (r, b0, b1) => { const n = Math.max(4, Math.ceil(Math.abs(b1 - b0) * r / 3)); for (let i = 0; i <= n; i++) pts.push(at(r, b0 + ((b1 - b0) * i) / n)); };
  const corner = ([ox, oy], c, d0, d1) => { for (let i = 0; i <= 8; i++) { const a = d0 + ((d1 - d0) * i) / 8; pts.push([ox + c * Math.cos(a), oy + c * Math.sin(a)]); } };
  const dO0 = c0 / (ro - c0), dI0 = c0 / (ri + c0), dO1 = c1 / (ro - c1), dI1 = c1 / (ri + c1);
  arc(ro, A0 + dO0, A1 - dO1);
  corner(at(ro - c1, A1 - dO1), c1, A1 - dO1, A1 + H);
  corner(at(ri + c1, A1 - dI1), c1, A1 + H, A1 + 2 * H - dI1);
  arc(ri, A1 - dI1, A0 + dI0);
  corner(at(ri + c0, A0 + dI0), c0, A0 + dI0 + 2 * H, A0 + 3 * H);
  corner(at(ro - c0, A0 + dO0), c0, A0 + 3 * H, A0 + dO0 + 4 * H);
  return F.polyD(pts, true);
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
  for (const c of d.cells) {
    const s = c.rest + c.by * F.smooth(F.seg(q, c.win[0], c.win[1]));
    // the junction is open while a cell is in it
    open = Math.max(open, Math.min(F.smooth(F.seg(s, 1.8, 2)), 1 - F.smooth(F.seg(s, 4, 4.3))));
    const at = place(d, s);
    if (at.mode === 'crawl') {
      const pol = Math.round(at.pol / 3) * 3, key = `c${pol}`;
      if (key !== c.key) {
        c.grp.replaceChildren();
        refine(F.tCell(c.grp, { x: 0, y: 0, r: d.r, kind: 'cd8', state: 'activated', polarity: pol, granules: false }), { lw: HERO.line(d.r) });
        // the granules ride behind the nucleus (the kit's activated cell has them at its front)
        if (d.r >= 20) rearGranules(c.grp, d.r, F.polar(0, 0, -0.32 * d.r, pol), 0.56 * d.r, pol + 180);
        c.key = key;
      }
      c.grp.setAttribute('transform', `translate(${fx(at.x)} ${fx(at.y)})`);
    } else {
      const k = Math.round(at.k * 100) / 100, key = `w${k}`;
      if (key !== c.key) { c.grp.replaceChildren(); migrant(c.grp, d, k); c.key = key; }
      c.grp.removeAttribute('transform');
    }
  }
  d.ring.set(open);
}

/**
 * A killer T cell squeezing through the opened junction of the vessel wall (a local part: the kit has
 * no transmigrating cell). Its body is two lobes, one each side of the wall, joined by a neck through
 * the gap; its nucleus squeezes through after most of the cytoplasm, and its granules ride behind the
 * nucleus. k: 0 (in the lumen, against the gap) to 1 (out, its tail leaving the gap). Drawn about the
 * gap d.W along the wall's outward normal d.nAng.
 */
function migrant(p, d, k) {
  const { W, nAng, hw, r, R0, wn } = d;
  const t = F.tone('cd8', 'subject');
  const toPage = (pts) => pts.map(([x, y]) => F.polar(W[0], W[1], Math.hypot(x, y), nAng + Math.atan2(y, x) / D2R));
  // the cytoplasm moves through ahead of the nucleus, but not all of it: at rest the cell has as much
  // body in the lumen as out of it, the nucleus pinched in the gap between them
  const kb = Math.pow(k, 1.6);
  const body = passing(kb, R0, wn, hw, F.seg(kb, 0.15, 0.5));
  F.cellBody(p, F.polyD(toPage(body.pts), true), t, { size: 2.4 * r, lw: HERO.line(r) });

  // the nucleus: it reaches the gap when the cell is more than half out, and is through by 0.88
  const rn = r * 0.56, wnn = wn * 0.7, back = Math.sqrt(R0 * R0 - wn * wn) + hw;
  const dock = hw + Math.sqrt(rn * rn - wnn * wnn);
  const nuc = { lit: t.nuc, sh: t.nucSh };
  const [n0, n1] = [0.61, 0.88];
  let nb;                                                    // the nucleus's rear part: [x, r] along the way through
  if (k > n0 && k < n1) {
    const np = passing(F.seg(k, n0, n1), rn, wnn, hw);
    F.solid(p, F.polyD(toPage(np.pts), true), nuc, { size: 2 * rn });
    nb = [np.cb, np.rb];
  } else {
    const xn = k <= n0 ? F.lerp(-(back + 0.3 * r), -dock, F.smooth(k / n0)) : F.lerp(dock, back - 0.32 * r, F.smooth((k - n1) / (1 - n1)));
    const [nx, ny] = F.polar(W[0], W[1], xn, nAng);
    F.solid(p, F.circleD(nx, ny, rn), nuc, { size: 2 * rn });
    nb = [xn, rn];
  }
  // lytic granules behind the nucleus, in the part of the cell that passes last (a crawling killer
  // carries them there; they go to its front only at a synapse with a target)
  if (r >= 20) {
    const fits = (x, y, m) => inPoly(body.pts, x, y) && body.pts.every(([u, v]) => Math.hypot(u - x, v - y) >= m);
    rearGranules(p, r, [nb[0], 0], nb[1], 180, fits, toPage);
  }
}

/**
 * A killer T cell's lytic granules (payload green), clustered round the back of its nucleus (centre
 * nc, radius rn; back: the screen angle, deg, pointing away from the cell's front). fits(x, y, m):
 * whether a granule fits there with margin m (else it is placed further round the nucleus's flank);
 * map: from the frame those are in to the page's.
 */
function rearGranules(p, r, nc, rn, back, fits = () => true, map = (pts) => pts) {
  const gr = Math.max(1.5, r * 0.1);
  const spots = [[0, 0.2], [27, 0.15], [-25, 0.16], [52, 0.17], [-50, 0.14], [76, 0.15], [-74, 0.15], [98, 0.15], [-96, 0.15]];
  let n = 0;
  for (const [a, e] of spots) {
    if (n === 5) break;
    const [x, y] = F.polar(nc[0], nc[1], rn + e * r, back + a);
    if (!fits(x, y, gr * 1.3)) continue;
    const [gx, gy] = map([[x, y]])[0];
    F.solid(p, F.circleD(gx, gy, gr), 'pay', { size: 2 * gr, e: Math.max(1, gr * 0.34) });
    n++;
  }
}

/** whether (x, y) is inside the polygon pts */
function inPoly(pts, x, y) {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

/**
 * The outline of a body of total radius R passing through a gap of half-width w in a wall of
 * half-thickness hw, in local units (x along the way through, the wall's middle at x = 0): a rear lobe
 * whose rim meets the wall's inner face at the gap's lips, a neck through the gap, and a front lobe
 * beyond its outer face. k 0..0.15: the front pushes into the gap; to 0.85: the body moves from the
 * rear lobe to the front one (m); to 1: the tail leaves the gap.
 */
function passing(k, R, w, hw, lead = 0) {
  const A = 0.15, tip = w * 1.04;
  const x0 = -hw + 2 * hw * F.smooth(F.seg(k, 1 - A, 1)), x1 = -hw + 2 * hw * F.smooth(F.seg(k, 0, A));
  const m = F.seg(k, A, 1 - A);
  const rb = Math.max(tip, R * Math.sqrt(1 - m)), rf = Math.max(tip, R * Math.sqrt(m));
  const cb = x0 - Math.sqrt(rb * rb - w * w), cf = x1 + Math.sqrt(rf * rf - w * w);
  const pb = Math.atan2(w, x0 - cb), pf = Math.atan2(w, cf - x1);
  // lead: the front lobe crawls, a broad leading edge with fine ruffles (the kit's activated T cell)
  const ruffle = (a) => { const f = Math.max(0, Math.cos(a)); return 1 + lead * (0.1 * f + 0.035 * Math.sin(10 * a) * f * f); };
  const arc = (cx, rr, a0, a1, n, mod = () => 1) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [cx + rr * mod(a) * Math.cos(a), rr * mod(a) * Math.sin(a)]; });
  // round the four lips a little (Chaikin), so the membrane bends rather than kinks
  const pts = chaikin([...arc(cb, rb, pb, 2 * Math.PI - pb, 56), ...arc(cf, rf, Math.PI + pf, 3 * Math.PI - pf, 72, ruffle)], 2);
  return { pts, m, rb, rf, cb, cf };
}
function chaikin(pts, n) {
  let p = pts;
  for (let it = 0; it < n; it++) {
    const q = [];
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length];
      q.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
    }
    p = q;
  }
  return p;
}
