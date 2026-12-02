// ch12-hero (Focus): a cold tumour turning hot. On the right, the edge of a nest of cancer cells with
// no T cells inside it; on the left, a small blood vessel cut across, its wall a ring of endothelial
// cells. Killer T cells leave the vessel in single file: one squeezes out through a gap between two
// cells of the wall (pinched where it passes, its nucleus squeezing after it), one crawls across the
// tissue, and one pushes in between the cancer cells at the nest's edge. The still is the whole
// picture; nothing moves on its own.
//
// The reader's gesture (focusHero act): move the pointer from the vessel toward the nest, or tap, and
// the file moves on, one cell after another, each to the place of the one ahead: one more T cell is
// inside the nest, the next is in the gap, and (where the tier has room) a new one arrives in the
// lumen. Leaving brings them back. Reduced motion jumps. Decorative (aria-hidden): the chapter's
// subtitle says what it is about.
import * as F from '../focus/index.js';
import { focusHero, HERO } from '../focus/hero.js';

const D2R = Math.PI / 180;
// vessel() draws its endothelial junctions at 0.3 rad + i * 72°: the T cells leave by the first
const GAP = 0.3 / D2R;

// Each tier is composed for its own shape, in su from the frame's centre (heroFrame's P).
//   ring    the vessel [u, v, outer radius, wall], cut by the plate's edge on the left
//   lumen   T-cell centres in the vessel: stations 0 and 1 (off the plate where the tier has no room)
//   route   stations 5 (crossing the tissue), 6 (the nest's edge) and 7 (inside the nest)
//   nest    the cancer cells [u, v, seed], faint so the T cells lead (context in the thumb, where only
//           their edges show); rbc: red blood cells in the lumen [u, v]
//   fibres  faint collagen in the tissue [u0, v0, u1, v1]
//   cast    which T cells are drawn (1: as in CAST; or this tier's own rest, move and window). A cell
//           with `fade` arrives in the lumen during the gesture: blood flows across the plane of the
//           picture, so it comes into view where it is rather than from the plate's edge
// Stations 2 to 4 are the wall: 2 in the lumen against the gap, 3 halfway through, 4 just out. A
// cell rests at 3.2, mostly out, its nucleus in the gap.
const TIERS = {
  lens: {
    ring: [-0.92, 0, 0.5, 0.065],
    lumen: [[-1.3, -0.2], [-1.1, -0.1]],
    route: [[0.12, 0.25], [0.6, 0.08], [0.6, -0.44]],
    nest: [[0.36, -0.74, 3], [0.44, 0.72, 5], [1.04, 0.12, 7], [1.0, -0.66, 9], [0.96, 0.95, 11]],
    rbc: [[-0.82, -0.27], [-0.95, 0.3]],
    fibres: [[-0.44, -1.02, 0.12, -0.44], [-0.4, 1.02, 0.08, 0.56]],
    cast: { B: { rest: 2, by: 1.2, win: [0.42, 1], fade: true }, C: 1, D: 1, E: 1 },
  },
  band: {
    ring: [-1.22, -0.05, 0.55, 0.065],
    lumen: [[-1.6, -0.3], [-1.08, -0.28]],
    route: [[-0.11, 0.2], [0.4, 0.06], [0.92, -0.1]],
    nest: [[0.56, -0.52, 3], [0.62, 0.6, 5], [1.04, 0.42, 7], [1.22, -0.46, 9], [1.54, 0.12, 11]],
    rbc: [[-1.3, 0.22], [-1.06, 0.26]],
    fibres: [[-0.72, -0.86, -0.02, -0.4], [-0.68, 0.86, 0.04, 0.5]],
    cast: { A: { rest: 1, by: 0, win: [0.55, 1], fade: true }, B: 1, C: 1, D: 1, E: 1 },
  },
  thumb: {
    ring: [-0.86, 0.02, 0.46, 0.065],
    lumen: [[-1.4, -0.3], [-1.2, -0.12]],
    route: [[0.1, 0.27], [0.47, -0.1], [0.5, -0.4]],
    nest: [[0.72, 0.48, 5], [0.6, -0.64, 3], [1.04, -0.08, 7]], nestEmph: 'context',
    rbc: [[-0.7, -0.16]],
    fibres: [],
    cast: { C: 1, D: 1 },
  },
};

// the file of T cells: where each rests (the key picture), how far the gesture moves it, in stations,
// and when in the gesture it moves (q, 0..1), the lead cell first, so they go one by one
const CAST = {
  B: { rest: 1, by: 2.2, win: [0.42, 0.95] },
  C: { rest: 3.2, by: 1.8, win: [0.24, 0.76] },
  D: { rest: 5, by: 1, win: [0.12, 0.56] },
  E: { rest: 6, by: 1, win: [0, 0.42] },
};

export default async function mount(fig, ctx) {
  const springs = { q: new F.Spring(0, 0.5, 0.92) };
  await focusHero(ctx, {
    seed: 12,
    compose,
    act: {
      springs,
      rest: () => ({ q: 0 }),
      target(p, h, d) {
        // focus, or the Next card's thumb: the whole move
        if (!p || h.thumb || !d.W) return { q: 1 };
        // the pointer leads the file in, from the vessel to the nest's edge
        const x0 = d.vx, x1 = d.edgeX;
        return { q: F.clamp((p[0] - x0) / (x1 - x0), 0, 1) };
      },
      render,
    },
  });
  return {};
}

function compose(h) {
  const L = TIERS[h.tier];
  const P = ([u, v]) => h.P(u, v);
  const r = h.S(HERO.R.lymphocyte), rc = h.S(HERO.R.cancer);

  // faint tissue between the vessel and the nest: bundles of collagen, clear of the route
  for (const [u0, v0, u1, v1] of L.fibres) {
    const [x0, y0] = h.P(u0, v0), [x1, y1] = h.P(u1, v1);
    F.collagen(h.back, { x0, y0, x1, y1, n: 3, gap: h.S(0.04), amp: h.S(0.018), wave: h.S(0.06) }).setAttribute('opacity', String(F.EMPH.context));
  }

  // the vessel (context), cut across and running off the plate, a few red blood cells in its lumen
  const [vu, vv, vr, vwall] = L.ring;
  const [vx, vy] = h.P(vu, vv), ro = h.S(vr), wall = h.S(vwall);
  F.vessel(h.back, { x: vx, y: vy, rx: ro, ry: ro, wall, rbc: 0, emph: 'context' });
  for (const [u, v] of L.rbc) { const [x, y] = h.P(u, v); F.redBloodCell(h.back, { x, y, r: h.S(0.12), emph: 'context' }); }
  const nAng = GAP, hw = wall / 2;
  const W = F.polar(vx, vy, ro - hw, nAng);                 // the gap, mid-wall

  // the cold nest: cancer cells packed together, running off the plate
  for (const [u, v, seed] of L.nest) {
    const [x, y] = h.P(u, v);
    F.cancerCell(h.main, { x, y, r: rc * (0.94 + 0.12 * ((seed * 0.37) % 1)), seed, emph: L.nestEmph || 'faint' });
  }

  // the route: in the lumen (stations 0 to 2), through the wall (2 to 4), into the nest (4 to 7)
  const R0 = r * 1.2, wn = r * 0.42;
  const reach = hw + Math.sqrt(R0 * R0 - wn * wn);          // a whole cell's centre from the gap, either side
  const inn = F.polar(W[0], W[1], -reach, nAng), out = F.polar(W[0], W[1], reach, nAng);
  const lumen = F.spline([P(L.lumen[0]), P(L.lumen[1]), inn]);
  const route = F.spline([out, ...L.route.map(P)]);
  const lt = [0, nearestT(lumen, P(L.lumen[1])), 1];
  const rt = [0, ...L.route.slice(0, 2).map((q) => nearestT(route, P(q))), 1];

  // the T cells (the subject), each in its own group
  const cells = Object.entries(L.cast).map(([id, o]) => ({ id, ...(o === 1 ? CAST[id] : o), grp: F.g(h.main, { class: `ch12h-t ch12h-${id}` }), key: '' }));
  return { W, nAng, hw, r, R0, wn, lumen, route, lt, rt, cells, vx, edgeX: P(L.route[1])[0] };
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
  for (const c of d.cells) {
    // a cell that arrives comes into view in the first part of its window, then moves
    const [w0, w1] = c.win, wm = c.fade ? w0 + (w1 - w0) * 0.4 : w0;
    if (c.fade) F.setAlpha(c.grp, F.smooth(F.seg(q, w0, wm)));
    const s = c.rest + c.by * F.smooth(F.seg(q, wm, w1));
    const at = place(d, s);
    if (at.mode === 'crawl') {
      const pol = Math.round(at.pol / 3) * 3, key = `c${pol}`;
      if (key !== c.key) { c.grp.replaceChildren(); F.tCell(c.grp, { x: 0, y: 0, r: d.r, kind: 'cd8', state: 'activated', polarity: pol }); c.key = key; }
      c.grp.setAttribute('transform', `translate(${fx(at.x)} ${fx(at.y)})`);
    } else {
      const k = Math.round(at.k * 100) / 100, key = `w${k}`;
      if (key !== c.key) { c.grp.replaceChildren(); migrant(c.grp, d, k); c.key = key; }
      c.grp.removeAttribute('transform');
    }
  }
}

/**
 * A killer T cell squeezing through the gap between two endothelial cells of the vessel wall (a local
 * part: the kit has no transmigrating cell). Its body is two lobes, one each side of the wall, joined
 * by a neck through the gap; its nucleus squeezes through after the cytoplasm, and its granules ride
 * in the lobe that leads. k: 0 (in the lumen, against the gap) to 1 (out, its tail leaving the gap).
 * Drawn about the gap d.W along the wall's outward normal d.nAng.
 */
function migrant(p, d, k) {
  const { W, nAng, hw, r, R0, wn } = d;
  const t = F.tone('cd8', 'subject');
  const toPage = (pts) => pts.map(([x, y]) => F.polar(W[0], W[1], Math.hypot(x, y), nAng + Math.atan2(y, x) / D2R));
  const body = passing(k, R0, wn, hw);
  F.cellBody(p, F.polyD(toPage(body.pts), true), t, { size: 2.4 * r, lw: r >= 22 ? 3.4 : Math.max(1.6, r * 0.15) });

  // the nucleus: it reaches the gap a third of the way through and is out by 0.85
  const rn = r * 0.56, wnn = wn * 0.6, back = Math.sqrt(R0 * R0 - wn * wn) + hw;
  const dock = hw + Math.sqrt(rn * rn - wnn * wnn);
  const nuc = { lit: t.nuc, sh: t.nucSh };
  if (k > 0.3 && k < 0.85) {
    F.solid(p, F.polyD(toPage(passing(F.seg(k, 0.3, 0.85), rn, wnn, hw).pts), true), nuc, { size: 2 * rn });
  } else {
    const xn = k <= 0.3 ? F.lerp(-(back + 0.32 * r), -dock, F.smooth(k / 0.3)) : F.lerp(dock, back - 0.32 * r, F.smooth((k - 0.85) / 0.15));
    const [nx, ny] = F.polar(W[0], W[1], xn, nAng);
    F.solid(p, F.circleD(nx, ny, rn), nuc, { size: 2 * rn });
  }
  // lytic granules massed at the front of the lobe that leads
  if (r >= 20) {
    const front = body.m >= 0.42, rad = front ? body.rf : body.rb, cx = front ? body.cf : body.cb;
    const gr = Math.max(1.5, r * 0.1);
    const spots = front ? [[0.62, -0.42], [0.82, -0.1], [0.8, 0.24], [0.6, 0.5], [0.4, 0.06]] : [[0.5, -0.66], [0.72, -0.3], [0.72, 0.3], [0.5, 0.66]];
    for (const [u, a] of spots) {
      const [gx, gy] = toPage([[cx + rad * u * Math.cos(a), rad * u * Math.sin(a)]])[0];
      F.solid(p, F.circleD(gx, gy, gr), 'pay', { size: 2 * gr, e: Math.max(1, gr * 0.34) });
    }
  }
}

/**
 * The outline of a body of total radius R passing through a gap of half-width w in a wall of
 * half-thickness hw, in local units (x along the way through, the wall's middle at x = 0): a rear lobe
 * whose rim meets the wall's inner face at the gap's lips, a neck through the gap, and a front lobe
 * beyond its outer face. k 0..0.15: the front pushes into the gap; to 0.85: the body moves from the
 * rear lobe to the front one (m); to 1: the tail leaves the gap.
 */
function passing(k, R, w, hw) {
  const A = 0.15, tip = w * 1.04;
  const x0 = -hw + 2 * hw * F.smooth(F.seg(k, 1 - A, 1)), x1 = -hw + 2 * hw * F.smooth(F.seg(k, 0, A));
  const m = F.seg(k, A, 1 - A);
  const rb = Math.max(tip, R * Math.sqrt(1 - m)), rf = Math.max(tip, R * Math.sqrt(m));
  const cb = x0 - Math.sqrt(rb * rb - w * w), cf = x1 + Math.sqrt(rf * rf - w * w);
  const pb = Math.atan2(w, x0 - cb), pf = Math.atan2(w, cf - x1);
  const arc = (cx, rr, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [cx + rr * Math.cos(a), rr * Math.sin(a)]; });
  // round the four lips a little (Chaikin), so the membrane bends rather than kinks
  const pts = chaikin([...arc(cb, rb, pb, 2 * Math.PI - pb, 56), ...arc(cf, rf, Math.PI + pf, 3 * Math.PI - pf, 56)], 2);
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
const fx = (v) => Math.round(v * 100) / 100;
