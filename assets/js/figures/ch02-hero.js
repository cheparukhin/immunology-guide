// ch02-hero (Focus): the first response, in one picture. A macrophage, coral on the cool ground and
// the largest shape, has met a bacterium (yellow green) in the tissue and is swallowing it: a lobe of
// the cell reaches out to the rod, and two arms of its membrane wrap round it from either side,
// rounding its ends and closing over its far side. It takes the bacterium without knowing which one
// it is. More bacteria are loose in the tissue, and a neutrophil (pale rose, a nucleus of lobes
// joined by strands) crawls past below, its ruffled front leading. Body cells of the tissue stand
// behind, on the far plane. The still is the whole picture; nothing moves on its own.
//
// The reader's gesture (focusHero act): the story is one progress q, from the bacterium met just off
// the cell's surface, the arms not yet begun, to the cup sealed round it, the bacterium shut inside in
// a pocket of the tissue's fluid and drawn in. The key picture has the arms most of the way round,
// with a gap left over the far side. Moving the pointer from the macrophage toward the bacterium
// carries the arms round it, to the seal; entering the plate, or hovering or focusing the Next card,
// replays it: a quick rewind, then the reach. Leaving returns to the key picture; reduced motion
// jumps. Decorative (aria-hidden): the chapter's subtitle says what it shows.
//
// Drawn locally in the kit's grammar (kit requests): the kit's macrophage() has no engulfing form, so
// its body is reshaped here: the kit's own outline, dented where the bacterium lies, joined by two
// arms that follow the rod's outline at a hair's gap (one solid whose subpaths fill as one shape, its
// contour drawn under the fill so that only the union's outline shows); its three vacuoles, which the
// kit sets in a row over the nucleus (at this size a face), are moved toward the cup. The kit's
// bacterium has a cased wall, drawn here as one line (thinWall), since refine() does not take it.
import * as F from '../focus/index.js';
import { focusHero, refine, lift, HERO } from '../focus/hero.js';

const D2R = Math.PI / 180;
const BAC = { len: 0.28, w: 0.104 };   // su: a bacterium (drawn about three times its real size beside a macrophage)
const GAP = 0.014;                     // su: the hair of fluid between the cup's wall and the bacterium
const PEX = 2.6;                       // the cup wall's superellipse exponent: hugs a rod's rounded ends
const ARM = { t0: 0.2, t1: 0.064, thumb: 0.085 };   // su: an arm's thickness at its root, and from half way out (thicker in a thumb, so that it holds)
// how far the bacterium sits into the cell's outline, as a share of its width, at q = 0 and q = 1: it
// is met standing just off the cell, and drawn in as the arms close
const SINK = [-0.3, 0.55];
const REACH = [0.08, 1.02];            // share of the half turn round the bacterium each arm covers at q = 0 and q = 1
const KEY = 0.74;                      // q of the key picture
// Per tier, su from the macrophage's centre:
//   axis   the way from the macrophage's centre to the bacterium it is eating (deg, screen), moved
//          to the tip of the nearest lobe within `seek` (deg)
//   tilt   the bacterium's long axis against that way (deg; 90: lying across the cup)
//   nuc    the macrophage's nucleus moved by this share of its radius, away from the cup and the cut
//   vac    its three vacuoles: [angle off the axis (deg), share of its radius out from its centre]
//   neut   the neutrophil crawling past: centre, the way it crawls (deg); null: none (a thumb)
//   free   loose bacteria: centre and axis (deg), kept within a small turn of the eaten one's
//   far    body cells of the tissue on the far plane: [angle, share of the way to the edge (h.rim)]
//   focus  the point the frame centres on
const TIERS = {
  lens: {
    axis: -14, seek: 30, tilt: 84, nuc: [-0.16, 0.06], vac: [[-38, 0.5], [8, 0.62], [36, 0.44]],
    neut: { at: [0.68, 0.5], pol: 194 },
    free: [{ at: [0.52, -0.8], ang: 62 }, { at: [1.02, -0.34], ang: 76 }],
    far: [[-150, 1.0], [50, 1.0], [128, 1.04]],
    focus: [0.3, -0.18],
  },
  band: {
    axis: -28, seek: 30, tilt: 84, nuc: [-0.2, 0.0], vac: [[-38, 0.5], [8, 0.62], [36, 0.44]],
    neut: { at: [1.3, -0.14], pol: 190 },
    free: [{ at: [0.42, -0.72], ang: 66 }, { at: [1.67, -0.48], ang: 72 }],
    far: [[-178, 1.0], [-22, 1.0], [28, 1.0]],
    focus: [0.55, -0.4],
  },
  thumb: {
    axis: -14, seek: 30, tilt: 84, nuc: [-0.16, 0.06], vac: [[-38, 0.5], [8, 0.62], [36, 0.44]],
    neut: null,
    free: [],
    far: [],
    focus: [0.35, -0.12],
  },
};

export default async function mount(fig, ctx) {
  // a: fast, b: slow; q = KEY·(1 − a) + b. Rest (a = b = 0) is the key picture. Engaging sends a to 1
  // and b to the pointer's progress (1 without a point): q rewinds quickly, then follows b up.
  const springs = { a: new F.Spring(0, 4, 1), b: new F.Spring(0, 0.6, 1) };
  await focusHero(ctx, {
    seed: 2,
    ground: 'cool',
    focus: { lens: TIERS.lens.focus, band: TIERS.band.focus, thumb: TIERS.thumb.focus },
    compose,
    act: {
      springs,
      rest: () => ({ a: 0, b: 0 }),
      target: (p, h, d) => ({ a: 1, b: p && d.A && !h.thumb ? along(p, d.A, d.B) : 1 }),
      render,
    },
  });
  return {};
}

const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const dot2 = (a, b) => a[0] * b[0] + a[1] * b[1];
/** the story's progress at a pointer: how far it is along the way from the macrophage to its bacterium */
const along = (p, a, b) => { const ab = sub(b, a); return F.clamp(dot2(sub(p, a), ab) / (dot2(ab, ab) || 1), 0, 1); };
const fx = (v) => Math.round(v * 100) / 100;
const P2 = (p) => `${fx(p[0])},${fx(p[1])}`;
/** a closed smooth path through points (quadratic midpoints, as blobD draws) */
function smoothD(pts) {
  const n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let d = `M${P2(mid(pts[n - 1], pts[0]))}`;
  for (let i = 0; i < n; i++) d += `Q${P2(pts[i])} ${P2(mid(pts[i], pts[(i + 1) % n]))}`;
  return d + 'Z';
}
/** a colour of hex's hue at OKLab lightness L and chroma C */
function hueTone(hex, L, C) { const [, a, b] = F.oklab(hex), m = Math.hypot(a, b) || 1; return F.fromOklab([L, (a / m) * C, (b / m) * C]); }
const area = (pts) => pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);

/** a kit bacterium's cased wall drawn as one fine line (a hero's single contour) */
function thinWall(cell, lw) {
  const body = cell.grp.querySelector(':scope > g');
  const lines = [...body.children].filter((n) => n.tagName === 'path' && n.getAttribute('fill') === 'none');
  lines[0]?.setAttribute('stroke-width', String(fx(lw)));
  for (const n of lines.slice(1)) n.remove();
  return cell;
}

/**
 * The cup: the bacterium's outline at a hair's gap (a superellipse round the rod), in a frame whose
 * angle phi is 0 straight out from the macrophage and 180 straight back at it.
 */
function cupFrame(B, axis, tilt, a, b) {
  const rho = (t) => Math.pow(Math.pow(Math.abs(Math.cos(t) / a), PEX) + Math.pow(Math.abs(Math.sin(t) / b), PEX), -1 / PEX);
  const wall = (phi) => { const d = rho((phi - tilt) * D2R), t = (axis + phi) * D2R; return [B[0] + d * Math.cos(t), B[1] + d * Math.sin(t)]; };
  // outward from B, square to the wall
  const normal = (phi) => {
    const p0 = wall(phi - 0.5), p1 = wall(phi + 0.5), tx = p1[0] - p0[0], ty = p1[1] - p0[1], m = Math.hypot(tx, ty) || 1;
    return [ty / m, -tx / m];
  };
  const ax = [Math.cos((axis + tilt) * D2R), Math.sin((axis + tilt) * D2R)];
  const inside = (p) => {
    const d = sub(p, B), u = dot2(d, ax), v = -d[0] * ax[1] + d[1] * ax[0];
    return Math.pow(Math.abs(u / a), PEX) + Math.pow(Math.abs(v / b), PEX) < 1;
  };
  return { wall, normal, inside };
}

function compose(h) {
  const T = TIERS[h.tier], rm = h.S(HERO.R.macrophage), rn = h.S(HERO.R.neutrophil);
  const M = h.P(0, 0);
  // (a thumb draws its one bacterium a size up, so that it holds at 100 px)
  const L = h.S(BAC.len * (h.thumb ? 1.2 : 1)) / 2, W = h.S(BAC.w * (h.thumb ? 1.2 : 1)) / 2, g = Math.max(1.2, h.S(GAP));

  // the far plane: body cells of the tissue round the wound (focusHero prints them in the ground's
  // colour), each nucleus off-centre: a disc centred in a disc reads as an eye
  T.far.forEach(([deg, k], i) => {
    const [x, y] = h.rim(deg, k);
    refine(F.healthyCell(h.far, { x, y, r: h.S(HERO.R.body), sides: 11, seed: 21 + i }), { nucleus: { at: [0.14, -0.1], k: 0.8 } });
  });

  // the macrophage, the subject: the kit's cell, deeper in its coral so that it carries colour on the
  // ground and stands a step darker than it in greyscale, its nucleus moved away from the cup
  const mac = F.macrophage(h.main, { x: M[0], y: M[1], r: rm, seed: 8, emph: 'subject' });
  lift(mac, -0.1, 1.25);
  // the cup grows from the tip of the lobe nearest the tier's axis: the cell reaches with that lobe
  const rad = (deg) => Math.hypot(...sub(mac.edge(deg, 0), M));
  let axis = T.axis;
  for (let d = T.axis - T.seek; d <= T.axis + T.seek; d += 1) if (rad(d) > rad(axis)) axis = d;
  refine(mac, { nucleus: { at: T.nuc, k: 0.86, tone: { lit: hueTone(F.tone('macrophage').nuc, 0.56, 0.09), sh: hueTone(F.tone('macrophage').nuc, 0.505, 0.09) } } });
  // its vacuoles gathered toward the cup, where the new compartment will join them (the kit sets them
  // in a row over the nucleus, which at this size reads as a face): each moved, not turned, so its
  // light stays upper left
  const VAC = [[0.38, -0.46], [0.1, -0.38], [-0.18, -0.3]];   // where macrophage() puts them (× r from its centre)
  [...mac.grp.children].slice(2, 5).forEach((v, i) => {
    const [px, py] = F.polar(M[0], M[1], rm * T.vac[i][1], axis + T.vac[i][0]);
    v.setAttribute('transform', `translate(${fx(px - M[0] - rm * VAC[i][0])} ${fx(py - M[1] - rm * VAC[i][1])})`);
  });

  // the cup: the bacterium's outline at a hair's gap, on the axis
  const u = [Math.cos(axis * D2R), Math.sin(axis * D2R)];
  const R0 = rad(axis);
  const a = L + g, b = W + g;
  const cupR = Math.pow(Math.pow(Math.abs(Math.cos((180 - T.tilt) * D2R) / a), PEX) + Math.pow(Math.abs(Math.sin((180 - T.tilt) * D2R) / b), PEX), -1 / PEX);
  const edges = Array.from({ length: 120 }, (_, i) => mac.edge((i / 120) * 360, 0));
  const t0 = h.S(ARM.t0), t1 = h.S(h.thumb ? ARM.thumb : ARM.t1);

  // the shape at progress q: the kit's outline, dented under the bacterium, and two arms round it.
  // One solid whose subpaths wind the same way, so they fill as one shape.
  const shapeAt = (q) => {
    const s = F.lerp(REACH[0], REACH[1], q), sink = F.lerp(SINK[0], SINK[1], q) * 2 * W;
    const B = [M[0] + u[0] * (R0 + cupR - sink), M[1] + u[1] * (R0 + cupR - sink)];
    const cup = cupFrame(B, axis, T.tilt, a, b);
    const blob = edges.map(([ex, ey]) => {
      if (!cup.inside([ex, ey])) return [ex, ey];
      let lo = 0, hi = 1;
      for (let k = 0; k < 16; k++) { const m = (lo + hi) / 2; if (cup.inside([M[0] + (ex - M[0]) * m, M[1] + (ey - M[1]) * m])) hi = m; else lo = m; }
      return [M[0] + (ex - M[0]) * lo, M[1] + (ey - M[1]) * lo];
    });
    const sign = Math.sign(area(blob));
    // one arm, from under the bacterium round toward its far side (k = ±1, one way or the other)
    const arm = (k) => {
      const n = 36, f0 = -0.06, inner = [], outer = [];
      let tipT = t1;
      for (let i = 0; i <= n; i++) {
        const f = f0 + ((s - f0) * i) / n, phi = 180 - k * f * 180;
        const w = cup.wall(phi), nr = cup.normal(phi);
        // thick at its root, where it merges with the body; thinner from half way out
        tipT = t1 + (t0 - t1) * Math.pow(Math.max(0, 1 - f / 0.5), 2);
        inner.push(w); outer.push([w[0] + nr[0] * tipT, w[1] + nr[1] * tipT]);
      }
      // a rounded tip, bulging the way the arm grows
      const ie = inner[n], oe = outer[n], C = [(ie[0] + oe[0]) / 2, (ie[1] + oe[1]) / 2], rc = tipT / 2;
      const p0 = cup.wall(180 - k * (s - 0.01) * 180), p1 = cup.wall(180 - k * (s + 0.01) * 180);
      const go = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), a0 = Math.atan2(ie[1] - C[1], ie[0] - C[0]);
      const turn = Math.sin(go - a0) >= 0 ? 1 : -1;
      const cap = Array.from({ length: 7 }, (_, j) => { const t = a0 + turn * ((j + 1) / 8) * Math.PI; return [C[0] + rc * Math.cos(t), C[1] + rc * Math.sin(t)]; });
      const pts = [...inner, ...cap, ...outer.reverse()];
      return Math.sign(area(pts)) === sign ? pts : pts.reverse();
    };
    return { d: smoothD(blob) + smoothD(arm(1)) + smoothD(arm(-1)), B };
  };

  // the body's paths: the solid's clip, shade and lit face, and its contour, drawn twice its width
  // under the fill so that only the outer half shows: one line round the whole shape
  const body = mac.grp.firstElementChild, sol = body.firstElementChild;
  const line = body.querySelector(':scope > path[fill="none"]');
  line.setAttribute('stroke-width', fx(2 * HERO.line(rm)));
  body.insertBefore(line, sol);
  const paths = [sol.querySelector('clipPath > path'), sol.querySelector(':scope > path'), sol.querySelector(':scope > g > path'), line];

  // the bacterium in the cup, drawn about its centre so that it can be drawn in
  const bacG = F.g(h.front);
  thinWall(F.bacterium(bacG, { x: 0, y: 0, len: 2 * L, w: 2 * W, ang: axis + T.tilt, flagella: 0, seed: 3, emph: 'subject' }), 1.3);
  const setQ = (q) => {
    const { d, B } = shapeAt(q);
    for (const p of paths) p?.setAttribute('d', d);
    bacG.setAttribute('transform', `translate(${fx(B[0])} ${fx(B[1])})`);
  };

  // loose bacteria, each with its whip-like flagellum
  T.free.forEach(({ at, ang }, i) => {
    const [x, y] = h.P(...at);
    thinWall(F.bacterium(h.main, { x, y, len: 2 * L, w: 2 * W, ang, flagella: 1, seed: 5 + i, emph: 'subject' }), 1.3);
  });

  // the neutrophil crawling past, its ruffled front leading
  if (T.neut) {
    const [x, y] = h.P(...T.neut.at);
    refine(F.neutrophil(h.main, { x, y, r: rn, lobes: 3, state: 'crawling', polarity: T.neut.pol, seed: 6, emph: 'subject' }), { lw: HERO.line(rn) });
  }

  const B1 = shapeAt(1).B;
  return { setQ, A: M, B: B1 };
}

function render({ a, b }, h, d) {
  if (!d.setQ) return;
  d.setQ(F.clamp(KEY * (1 - a) + b, 0, 1));
}
