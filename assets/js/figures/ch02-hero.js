// ch02-hero (Focus): the first response, in one picture. A macrophage, one strong form in deep coral
// on the cool ground it complements, has met a bacterium (a quiet olive green, the accent) in the
// tissue and is swallowing it: a lamellipodium of the cell reaches out, and two arms of its membrane
// wrap round the rod from either side, closing over the shoulder of its far end, out of which its
// flagellum trails. The cup is the event, drawn large near the middle of the plate. It takes the
// bacterium without knowing which one it is. One it took earlier lies inside, shut in a pocket of
// membrane (a phagosome: a pale ring a little larger than the rod, in the cell's own lighter tone, with
// a fine rim) with lysosomes gathered at it; more bacteria are loose in the tissue, and a neutrophil
// (rose, round, its nucleus three joined lobes at its rear) crawls past, its ruffled front leading
// toward the nearer of them. Two body cells of the tissue stand behind, apart, on the far plane, tone
// on tone in the ground's colour. The still is the
// whole picture; nothing moves on its own. Few shapes, with clear ground round each: the macrophage
// leads, and every other shape overlaps it decisively or stands clear of it and of the edge.
//
// The reader's gesture (focusHero act): the story is one progress q, from the bacterium met just off
// the cell's surface, the arms not yet begun, to the cup sealed round it, the bacterium shut inside in
// a pocket of the tissue's fluid and drawn in, its flagellum with it. The key picture has the arms
// most of the way round, with a gap left over the rod's far shoulder. Moving the pointer from the
// macrophage toward the bacterium carries the arms round it, to the seal; entering the plate, or hovering or focusing the Next card,
// replays it: a quick rewind, then the reach. Leaving returns to the key picture; reduced motion
// jumps. Decorative (aria-hidden): the chapter's subtitle says what it shows.
//
// Drawn locally in the kit's grammar (kit requests): the kit's macrophage() has no engulfing form
// and, at a hero's size, too plain an outline and nucleus, so its body is drawn here with the kit's
// solid(): an outline with lobes placed per tier and fine ruffles at their fronts, dented where the
// bacterium lies and joined by two arms that follow the rod's outline at a hair's gap (one solid
// whose subpaths fill as one shape, its contour drawn under the fill so that only the union's
// outline shows), in one flat coral; a kidney-shaped nucleus off-centre, away from the cup. The kit's
// bacterium has a cased wall, drawn here as one line (thinWall), since refine() does not take it, and
// is retoned to the picture's olive (germ). The kit's crawling neutrophil is drawn out to a long sole
// with a heel, which at a hero's size reads as a sock, so the neutrophil is drawn here (neutrophilAt):
// a round body with a broad ruffled front, a small tail and its nucleus three overlapping lobes. The
// far plane's body cells are drawn here too (tissueCell), in tones set from the ground, on h.back
// under the subject: recede() would print their darkest part, the nucleus, a full HERO.far[1] deeper
// than the ground, which at a body cell's size reads as a dark target.
import * as F from '../focus/index.js';
import { focusHero, HERO } from '../focus/hero.js';

const D2R = Math.PI / 180;
const BAC = { len: 0.25, w: 0.095 };  // su: a bacterium (drawn about three times its real size beside a macrophage: the cup round it is the event, and must read at once)
const NEUT = 0.84;                     // the neutrophil a size down from HERO.R's: a passer-by, so that the macrophage leads
const GAP = 0.012;                     // su: the hair of fluid between the cup's wall and the bacterium
const POCKET = 0.026;                  // su: the phagosome's pale ring round the bacterium taken earlier
const PEX = 2.6;                       // the cup wall's superellipse exponent: hugs a rod's rounded ends
const ARM = { t0: 0.15, t1: 0.062, thumb: 0.09 };    // su: an arm's thickness at its root, and from a third of the way out (thicker in a thumb, so that it holds)
// how deep the bacterium sits into the cell's outline, as a share of its depth along the way in, at
// q = 0 and q = 1: it is met standing just off the cell, and drawn in as the arms close
const SINK = [-0.1, 0.66];
const REACH = [0.08, 1.0];             // share of the way round the bacterium's outline each arm covers at q = 0 and q = 1
const KEY = 0.88;                      // q of the key picture: the arms most of the way round, a gap left for the flagellum
const SHOULDER = 50, FLAG = 72;        // deg round the rod's far end from its tip: where the arms meet, and the way its flagellum leaves

/** a colour of hex's hue at OKLab lightness L and chroma C */
function hueTone(hex, L, C, dh = 0) { const [, a, b] = F.oklab(hex), h = Math.atan2(b, a) + dh * D2R; return F.fromOklab([L, C * Math.cos(h), C * Math.sin(h)]); }
// the macrophage in a hero: one strong form in a deep coral, its own hue at full colour, the picture's
// one large mass on the cool ground it complements. The values are three clear steps, so that the
// picture holds in greyscale: the ground the lightest, the bacteria (a quiet olive, the complementary
// accent) a step deeper, the macrophage a step deeper again, so that a bacterium reads as a light rod
// inside the cell and as a darker one out in the tissue; the nucleus the deepest. The phagosome's ring
// is the cell's own tone made pale, lighter than the bacterium it holds, its rim a fine deeper line.
const MAC = (() => {
  const at = (L, C) => hueTone(F.PALETTE.m1, L, C, -13);
  return {
    lit: at(0.67, 0.145), sh: at(0.62, 0.145), line: at(0.37, 0.11),
    nuc: { lit: at(0.5, 0.13), sh: at(0.455, 0.125) },
    lyso: { lit: at(0.57, 0.14), sh: at(0.53, 0.135) },
    pocket: at(0.85, 0.05), rim: at(0.5, 0.12),
  };
})();
/** a colour at OKLab lightness L and chroma C, of hue h (deg) */
const ok = (L, C, h) => F.fromOklab([L, C * Math.cos(h * D2R), C * Math.sin(h * D2R)]);
// the bacteria at the kit's own lightness, a little yellower and with less colour than its fresh green
// (every bacterium the same, the eaten ones too)
const GERM = { lit: ok(0.775, 0.1, 117), sh: ok(0.685, 0.098, 117), line: ok(0.43, 0.07, 118), nuc: ok(0.58, 0.08, 117) };
// the neutrophil a step deeper than the kit's pale rose, so that it stands off the ground by its fill
const shift = (hex, [dL, c]) => { const [L, a, b] = F.oklab(hex); return F.fromOklab([Math.min(0.97, L + dL), a * c, b * c]); };
const NEU = (() => {
  const t = F.tone('neutrophil', 'subject'), s = (k) => shift(t[k], [-0.06, 1.35]);
  return { lit: s('lit'), sh: s('sh'), line: s('line'), nuc: { lit: s('nuc'), sh: s('nucSh') } };
})();

// Per tier, su from the macrophage's centre (angles in deg, screen: 0 east, 90 south):
//   axis   the way from the macrophage's centre to the bacterium it is eating
//   tilt   the bacterium's long axis against that way (180: end on; less: lying aslant in the cup),
//          its flagellum trailing from the outer end
//   base   the body's radius between lamellipodia (share of r)
//   lobes  the lamellipodia: [angle off the axis, reach (share of r), half width (deg)]
//   nuc    the nucleus: [angle off the axis, share of r out from the centre], its long axis (deg off the axis)
//   pha    the phagosome with the bacterium taken earlier: [angle off the axis, share of r], the rod's axis (deg off the axis); null: none
//   lyso   lysosomes: [angle off the axis, radius (share of r), and either the gap to the phagosome's
//          wall (share of r: 0 touches it, fusing) or, without a phagosome, the share of r out from the centre]
//   neut   the neutrophil crawling past: centre, and which loose bacterium it crawls toward; null: none (a thumb)
//   free   loose bacteria: centre and heading (deg)
//   far    body cells of the tissue on the far plane: [angle, share of the way to the edge (h.rim)]
//   focus  the point the frame centres on
const TIERS = {
  lens: {
    axis: -30, tilt: 92, base: 0.74,
    lobes: [[0, 0.3, 34], [100, 0.26, 22], [176, 0.46, 24], [258, 0.38, 22]],
    nuc: [[182, 0.3], 70], pha: [[-66, 0.34], -116],
    lyso: [[-20, 0.06, 0], [160, 0.05, 0], [70, 0.04, 0.1], [-60, 0.035, 0.14]],
    neut: { at: [0.62, 0.46], to: 1 },
    free: [{ at: [0.4, -0.66], ang: 122 }, { at: [0.8, -0.2], ang: 174 }],
    far: [[-132, 1.0], [112, 1.0]],
    focus: [0.1, -0.02],
  },
  band: {
    axis: -14, tilt: 92, base: 0.74,
    lobes: [[0, 0.3, 34], [90, 0.3, 22], [170, 0.46, 24], [255, 0.32, 22]],
    nuc: [[178, 0.3], 70], pha: [[-64, 0.34], -116],
    lyso: [[-20, 0.06, 0], [160, 0.05, 0], [70, 0.04, 0.1], [-60, 0.035, 0.14]],
    neut: { at: [1.2, 0.28], to: 1 },
    free: [{ at: [0.96, -0.42], ang: 158 }, { at: [1.32, -0.26], ang: 188 }],
    far: [[200, 1.0], [64, 1.0]],
    focus: [0.27, 0],
  },
  thumb: {
    axis: -10, tilt: 92, base: 0.74,
    lobes: [[0, 0.26, 34], [90, 0.22, 22], [170, 0.3, 24], [255, 0.28, 22]],
    nuc: [[178, 0.3], 70], pha: null,
    lyso: [[-40, 0.075, 0.5], [34, 0.065, 0.48]],
    neut: null,
    free: [],
    far: [],
    focus: [0.08, 0],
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
const angDiff = (a, b) => ((((a - b) % 360) + 540) % 360) - 180;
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
const area = (pts) => pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);

/** a kit bacterium's cased wall drawn as one fine line (a hero's single contour) */
function thinWall(cell, lw) {
  const body = cell.grp.querySelector(':scope > g');
  const lines = [...body.children].filter((n) => n.tagName === 'path' && n.getAttribute('fill') === 'none');
  lines[0]?.setAttribute('stroke-width', String(fx(lw)));
  for (const n of lines.slice(1)) n.remove();
  return cell;
}

const KIT_GERM = F.tone('bacteria', 'subject');
/** a kit bacterium, its wall one fine line, retoned to the picture's olive (GERM) */
function germ(parent, opts, lw) {
  const cell = thinWall(F.bacterium(parent, { ...opts, emph: 'subject' }), lw);
  const map = new Map([[KIT_GERM.lit, GERM.lit], [KIT_GERM.sh, GERM.sh], [KIT_GERM.line, GERM.line], [KIT_GERM.nuc, GERM.nuc], [KIT_GERM.nucSh, GERM.nuc]].map(([k, v]) => [k.toLowerCase(), v]));
  for (const n of cell.grp.querySelectorAll('[fill], [stroke]')) {
    for (const k of ['fill', 'stroke']) { const v = n.getAttribute(k); if (v && map.has(v.toLowerCase())) n.setAttribute(k, map.get(v.toLowerCase())); }
  }
  return cell;
}

/**
 * A body cell of the tissue on the far plane, tone on tone in the ground's colour (ground: hex): a
 * rounded polygon a step deeper than the ground, its edge a soft step deeper again, and a small
 * nucleus off-centre toward the frame's inside (inward, deg; a disc centred in a disc reads as an
 * eye), the deepest of the three.
 */
function tissueCell(parent, ground, x, y, r, seed, inward) {
  const [Lg, ga, gb] = F.oklab(ground), at = (d) => F.fromOklab([Lg - d, ga * (1 + d * 3), gb * (1 + d * 3)]);
  const q = F.rng(seed * 113 + 5), rot = q() * 2 * Math.PI, n = 6;
  const poly = (t) => { const s = ((((t - rot) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) % ((2 * Math.PI) / n) - Math.PI / n; return Math.cos(Math.PI / n) / Math.cos(s); };
  const R = (t) => r * (0.45 * poly(t) + 0.55 + 0.03 * Math.sin(2 * t + rot));
  const grp = F.g(parent, { class: 'ch2h-tissue' });
  F.el('path', { d: F.blobD(x, y, R, { n: 96 }), fill: at(0.032), stroke: at(0.062), 'stroke-width': 1, 'stroke-linejoin': 'round' }, grp);
  const nd = (inward + 24) * D2R, [nx, ny] = [x + r * 0.32 * Math.cos(nd), y + r * 0.32 * Math.sin(nd)];
  F.el('path', { d: F.blobD(nx, ny, (t) => r * 0.25 * (1 + 0.06 * Math.sin(2 * t + rot) + 0.03 * Math.sin(3 * t)), { n: 48 }), fill: at(0.068) }, grp);
  return grp;
}

/**
 * The neutrophil crawling (r px, its front toward pol deg): a round body, broader at its front, where
 * a frill of fine ruffles spreads, and a small tail behind; its nucleus three lobes behind its middle,
 * in a deeper tone of its own hue. No granules: at this size they are spots on a fruit, and the lobed
 * nucleus is the sign.
 */
function neutrophilAt(parent, x, y, r, pol, lw) {
  const p = pol * D2R;
  const R = (t) => {
    const c = Math.cos(t - p), f = Math.max(0, c), bk = Math.max(0, -c);
    const tail = Math.exp(-Math.pow(angDiff(t / D2R, pol + 180) / 15, 2));
    // a frill of ruffles along the front half, where it spreads
    const frill = Math.pow(Math.abs(Math.sin(5.5 * (t - p) + 0.3)), 0.7) * Math.pow(f, 1.5);
    return r * (0.94 + 0.2 * Math.pow(f, 0.8) - 0.12 * bk * bk + 0.06 * frill + 0.12 * tail);
  };
  const grp = F.g(parent, { class: 'ch2h-neutrophil' });
  const d = F.blobD(x, y, R, { n: 200 });
  F.el('path', { d, fill: 'none', stroke: NEU.line, 'stroke-width': fx(2 * lw), 'stroke-linejoin': 'round' }, grp);
  F.solid(grp, d, NEU, { size: 2 * r });
  // the nucleus: three lobes in a bent chain behind the cell's middle, each overlapping the next so
  // that they join at narrow waists (one shape, its lobes plain): an arc of separate lobes reads as a
  // mouth at this size
  const fwd = [Math.cos(p), Math.sin(p)], lat = [-fwd[1], fwd[0]];
  const P = ([u, v]) => [x + fwd[0] * u * r + lat[0] * v * r, y + fwd[1] * u * r + lat[1] * v * r];
  const lobe = ([u, v], rx, ry, tilt) => {
    const [cx, cy] = P([u, v]), ta = p + tilt * D2R;
    return F.blobD(cx, cy, (t) => 1 / Math.sqrt(Math.pow(Math.cos(t - ta) / rx, 2) + Math.pow(Math.sin(t - ta) / ry, 2)), { n: 48 });
  };
  F.solid(grp, [lobe([-0.3, -0.34], r * 0.24, r * 0.19, 50), lobe([-0.06, -0.04], r * 0.25, r * 0.2, 95), lobe([-0.32, 0.3], r * 0.23, r * 0.18, -45)].join(''), NEU.nuc, { size: r * 0.4 });
  return grp;
}

/**
 * The macrophage's outline as a radial function (t in rad): a spread body with broad lamellipodia
 * placed by hand (flat-topped, so that their fronts flare), the margin between them hollowed, and
 * fine ruffles of membrane along each front, where it is spreading.
 */
function macR(rm, axis, base, lobes) {
  return (t) => {
    const deg = t / D2R;
    let k = base, front = 0;
    for (const [d, hgt, w] of lobes) { const e = Math.exp(-Math.pow(Math.abs(angDiff(deg, axis + d)) / w, 3)); k += hgt * e; front = Math.max(front, e); }
    return rm * (k + front * (0.025 * Math.sin(23 * t + 0.7) + 0.0125 * Math.sin(37 * t + 2.1)));
  };
}

/** the superellipse round a rod (half axes a, b) at centre B, its long axis at `ang` (deg) */
function rodWall(B, ang, a, b) {
  const ax = [Math.cos(ang * D2R), Math.sin(ang * D2R)];
  const at = (t) => {   // t: rad round the rod from its long axis
    const c = Math.cos(t), s = Math.sin(t);
    const u = a * Math.sign(c) * Math.pow(Math.abs(c), 2 / PEX), v = b * Math.sign(s) * Math.pow(Math.abs(s), 2 / PEX);
    return [B[0] + u * ax[0] - v * ax[1], B[1] + u * ax[1] + v * ax[0]];
  };
  const inside = (p) => {
    const d = sub(p, B), u = dot2(d, ax), v = -d[0] * ax[1] + d[1] * ax[0];
    return Math.pow(Math.abs(u / a), PEX) + Math.pow(Math.abs(v / b), PEX) < 1;
  };
  return { at, inside };
}

/**
 * The cup: the bacterium's outline at a hair's gap, walked by arc length from where the arms start
 * (f = 0) to where they meet (f = 1), one way round or the other (k = ±1), so that an arm covering a
 * share f of its way covers that share of the rod's outline. They meet over the outer shoulder of the
 * rod's flagellated end (rod angle tm), where the flagellum leaves, and start half the outline away.
 */
function cupFrame(B, axis, tilt, a, b, tm) {
  const wall = rodWall(B, axis + tilt, a, b);
  const n = 720, pts = Array.from({ length: n }, (_, i) => wall.at((i / n) * 2 * Math.PI));
  const ang = (p) => Math.atan2(p[1] - B[1], p[0] - B[0]) / D2R;
  const iBack = pts.reduce((m, p, i) => (Math.abs(angDiff(ang(p), axis + 180)) < Math.abs(angDiff(ang(pts[m]), axis + 180)) ? i : m), 0);
  const iOut = ((Math.round((tm / (2 * Math.PI)) * n) % n) + n) % n;
  // the arms start from the point half the outline away, so that the two are the same length
  const run = [0];
  for (let j = 1; j <= n; j++) run.push(run[j - 1] + Math.hypot(...sub(pts[(iOut + j) % n], pts[(iOut + j - 1) % n])));
  const iStart = (iOut + run.findIndex((v) => v >= run[n] / 2)) % n;
  const walk = (k) => {   // the wall points from the start to where the arms meet, going k = ±1 round
    const out = [pts[iStart]];
    for (let i = iStart; i !== iOut;) { i = (i + k + n) % n; out.push(pts[i]); }
    const s = [0];
    for (let i = 1; i < out.length; i++) s.push(s[i - 1] + Math.hypot(...sub(out[i], out[i - 1])));
    return { out, s, len: s.at(-1) };
  };
  const W = { 1: walk(1), [-1]: walk(-1) };
  const point = (k, f) => {
    const w = W[k], target = F.clamp(f, -0.2, 1) * w.len;
    if (target < 0) return point(-k, -f);   // a little way past the start, the other way round
    let i = 1;
    while (i < w.s.length - 1 && w.s[i] < target) i++;
    const t = (target - w.s[i - 1]) / ((w.s[i] - w.s[i - 1]) || 1);
    return [F.lerp(w.out[i - 1][0], w.out[i][0], t), F.lerp(w.out[i - 1][1], w.out[i][1], t)];
  };
  // outward from B, square to the wall
  const normal = (k, f) => {
    const p0 = point(k, f - 0.004), p1 = point(k, f + 0.004), tx = p1[0] - p0[0], ty = p1[1] - p0[1], m = Math.hypot(tx, ty) || 1;
    const nx = ty / m, ny = -tx / m, p = point(k, f);
    return dot2([nx, ny], sub(p, B)) >= 0 ? [nx, ny] : [-nx, -ny];
  };
  const back = Math.hypot(...sub(pts[iBack], B));
  return { point, normal, inside: wall.inside, back };
}

/** a kidney-shaped nucleus: an oval with its notch on one side (deg), as a radial function */
const kidneyR = (rx, ry, ang, notch) => (t) => {
  const u = t - ang * D2R, base = 1 / Math.sqrt(Math.pow(Math.cos(u) / rx, 2) + Math.pow(Math.sin(u) / ry, 2));
  return base * (1 - 0.28 * Math.exp(-Math.pow(angDiff(t / D2R, notch) / 34, 2)));
};

function compose(h) {
  const T = TIERS[h.tier], rm = h.S(HERO.R.macrophage), rn = h.S(HERO.R.neutrophil * NEUT);
  const M = h.P(0, 0), axis = T.axis;
  const lw = HERO.line(rm);
  // (a thumb draws its one bacterium a size up, so that it holds at 100 px)
  const L = h.S(BAC.len * (h.thumb ? 1.25 : 1)) / 2, W = h.S(BAC.w * (h.thumb ? 1.25 : 1)) / 2, g = Math.max(1.2, h.S(GAP));
  const bacLw = Math.max(1, Math.min(1.2, W * 0.14));

  // the far plane: body cells of the tissue round the wound, apart, tone on tone in the ground's
  // colour (tissueCell), on h.back under everything of the subject's
  T.far.forEach(([deg, k], i) => {
    const [x, y] = h.rim(deg, k);
    // inward: square to the nearest edge of a band, toward the middle of a disc
    const inward = h.band ? (Math.min(y, h.H - y) < Math.min(x, h.W - x) ? (y < h.cy ? 90 : -90) : (x < h.cx ? 0 : 180)) : Math.atan2(h.cy - y, h.cx - x) / D2R;
    tissueCell(h.back, h.ground, x, y, h.S(HERO.R.body), 21 + i, inward);
  });

  // loose bacteria, each with its whip-like flagellum trailing behind it
  const free = T.free.map(({ at, ang }, i) => {
    const [x, y] = h.P(...at);
    germ(h.main, { x, y, len: 2 * L, w: 2 * W, ang, flagella: 1, seed: 5 + i }, bacLw);
    return [x, y];
  });

  // the neutrophil crawling past, its ruffled front leading toward the nearer loose bacterium
  if (T.neut) {
    const [x, y] = h.P(...T.neut.at), [tx, ty] = free[T.neut.to];
    neutrophilAt(h.main, x, y, rn, Math.atan2(ty - y, tx - x) / D2R, HERO.line(rn));
  }

  // the macrophage, the subject
  const R = macR(rm, axis, T.base, T.lobes);
  const N = 240, edges = Array.from({ length: N }, (_, i) => { const t = (i / N) * 2 * Math.PI, r = R(t); return [M[0] + r * Math.cos(t), M[1] + r * Math.sin(t)]; });
  const R0 = R(axis * D2R);
  const u = [Math.cos(axis * D2R), Math.sin(axis * D2R)];
  const a = L + g, b = W + g;
  const t0 = h.S(ARM.t0), t1 = h.S(h.thumb ? ARM.thumb : ARM.t1);
  // the rod's flagellated end is its far end along `axis + tilt`'s reverse (t = π); its shoulder on the
  // side away from the macrophage, where the arms meet and the flagellum leaves
  const rodA = (axis + T.tilt) * D2R, side = Math.sign(Math.cos(rodA + Math.PI / 2 - axis * D2R)) || 1;
  const tm = Math.PI - side * SHOULDER * D2R;
  const cup0 = cupFrame([0, 0], axis, T.tilt, a, b, tm), depth = cup0.back * 2;

  // the shape at progress q: the outline, dented under the bacterium, and two arms round it. One
  // solid whose subpaths wind the same way, so they fill as one shape.
  const shapeAt = (q) => {
    const s = F.lerp(REACH[0], REACH[1], q), sink = F.lerp(SINK[0], SINK[1], q) * depth;
    const B = [M[0] + u[0] * (R0 + cup0.back - sink), M[1] + u[1] * (R0 + cup0.back - sink)];
    const cup = cupFrame(B, axis, T.tilt, a, b, tm);
    // the outline dented where the rod lies: a point whose way out from the centre runs into the cup
    // is held where it first meets the cup's wall
    const blob = edges.map(([ex, ey]) => {
      const on = (m) => cup.inside([M[0] + (ex - M[0]) * m, M[1] + (ey - M[1]) * m]);
      let hi = -1;
      for (let j = 1; j <= 48; j++) if (on(j / 48)) { hi = j / 48; break; }
      if (hi < 0) return [ex, ey];
      let lo = hi - 1 / 48;
      for (let k = 0; k < 12; k++) { const m = (lo + hi) / 2; if (on(m)) hi = m; else lo = m; }
      return [M[0] + (ex - M[0]) * lo, M[1] + (ey - M[1]) * lo];
    });
    const sign = Math.sign(area(blob));
    // one arm, from under the bacterium round toward its far end (k = ±1, one way or the other)
    const arm = (k) => {
      const n = 40, f0 = -0.1, inner = [], outer = [];
      let tipT = t1;
      for (let i = 0; i <= n; i++) {
        const f = f0 + ((s - f0) * i) / n;
        const w = cup.point(k, f), nr = cup.normal(k, f);
        // thick at its root, where it merges with the body; thinner from a third of the way out
        tipT = t1 + (t0 - t1) * Math.pow(Math.max(0, 1 - f / 0.4), 2);
        inner.push(w); outer.push([w[0] + nr[0] * tipT, w[1] + nr[1] * tipT]);
      }
      // a rounded tip, bulging the way the arm grows
      const ie = inner[n], oe = outer[n], C = [(ie[0] + oe[0]) / 2, (ie[1] + oe[1]) / 2], rc = tipT / 2;
      const p0 = cup.point(k, s - 0.01), p1 = cup.point(k, s + 0.01);
      const go = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), a0 = Math.atan2(ie[1] - C[1], ie[0] - C[0]);
      const turn = Math.sin(go - a0) >= 0 ? 1 : -1;
      const cap = Array.from({ length: 7 }, (_, j) => { const tt = a0 + turn * ((j + 1) / 8) * Math.PI; return [C[0] + rc * Math.cos(tt), C[1] + rc * Math.sin(tt)]; });
      const pts = [...inner, ...cap, ...outer.reverse()];
      return Math.sign(area(pts)) === sign ? pts : pts.reverse();
    };
    return { d: smoothD(blob) + smoothD(arm(1)) + smoothD(arm(-1)), B };
  };

  // the bacterium being eaten, behind the macrophage: the cup is a hole in its shape, so the rod shows
  // through it whole, and its flagellum passes under the arm it trails past
  const bacG = F.g(h.back);
  germ(bacG, { x: 0, y: 0, len: 2 * L, w: 2 * W, ang: axis + T.tilt, flagella: 0, seed: 3 }, bacLw);
  // its flagellum, as the kit draws one, from the shoulder of its far end out through the gap; drawn
  // in with it as the cup seals (a share k of its length left out)
  const ca = Math.cos(rodA), sa = Math.sin(rodA), rot = ([x, y]) => [x * ca - y * sa, x * sa + y * ca];
  const c0 = Math.PI - side * SHOULDER * D2R, start = [-(L - W) + W * Math.cos(c0), W * Math.sin(c0)];
  const go = Math.PI - side * FLAG * D2R, dir = [Math.cos(go), Math.sin(go)], nrm = [-dir[1], dir[0]];
  const flag = F.el('path', { fill: 'none', stroke: GERM.line,'stroke-width': fx(Math.max(1, 2 * W * 0.07)), 'stroke-linecap': 'round' }, bacG);
  const flagTo = (k) => {
    const pts = [], len = 2 * L * 0.6 * k;
    for (let s = 0; s <= len + 0.01; s += Math.min(2, Math.max(0.5, len))) {
      const w = Math.sin(s / 5) * W * 0.5 * Math.min(1, s / 8);
      pts.push(rot([start[0] + dir[0] * s + nrm[0] * w, start[1] + dir[1] * s + nrm[1] * w]));
    }
    flag.setAttribute('d', pts.length > 1 ? F.polyD(pts) : '');
  };

  // the body: its contour drawn twice its width under the fill, so that only the outer half shows:
  // one fine line round the whole shape, arms and all
  const macG = F.g(h.main, { class: 'ch2h-macrophage' });
  const line = F.el('path', { fill: 'none', stroke: MAC.line, 'stroke-width': fx(2 * lw), 'stroke-linejoin': 'round' }, macG);
  const body = F.solid(macG, smoothD(edges), { lit: MAC.lit, sh: MAC.sh }, { size: 2 * rm });

  // the nucleus: a kidney, off-centre away from the cup, its notch toward the cell's centre (no
  // nucleolus: a disc with a dot in it reads as an eye)
  const [nd, nk] = T.nuc[0], nA = axis + T.nuc[1];
  const NC = F.polar(M[0], M[1], rm * nk, axis + nd);
  const notch = Math.atan2(M[1] - NC[1], M[0] - NC[0]) / D2R;
  const nR = kidneyR(rm * 0.36, rm * 0.24, nA, notch);
  const nucG = F.g(macG);
  F.solid(nucG, F.blobD(NC[0], NC[1], nR, { n: 72 }), MAC.nuc, { size: rm * 0.48 });

  // the bacterium taken earlier, shut in its pocket of membrane (a phagosome: a pale ring a little
  // larger than the rod, in the cell's own lighter tone, with a fine rim), lysosomes gathered at it
  let pocket = null;
  if (T.pha) {
    const [[pd, pk], pang] = T.pha, PC = F.polar(M[0], M[1], rm * pk, axis + pd), pg = h.S(POCKET);
    const pw = rodWall(PC, axis + pang, L + pg, W + pg);
    const pts = Array.from({ length: 64 }, (_, i) => pw.at((i / 64) * 2 * Math.PI));
    F.el('path', { d: smoothD(pts), fill: MAC.pocket, stroke: MAC.rim, 'stroke-width': fx(Math.max(1, lw * 0.6)) }, macG);
    germ(macG, { x: PC[0], y: PC[1], len: 2 * L, w: 2 * W, ang: axis + pang, flagella: 0, seed: 4 }, bacLw);
    // how far the pocket's wall is from its centre along a screen angle
    pocket = (deg) => { let d = 0; while (d < 4 * a && pw.inside(F.polar(PC[0], PC[1], d, deg))) d += 0.5; return [PC, d]; };
  }
  for (const [deg, s, k] of T.lyso) {
    const ang = axis + deg, rr = rm * s;
    const [x, y] = pocket ? (([C, d]) => F.polar(C[0], C[1], d + lw / 2 + rr * 0.92 + rm * k, ang))(pocket(ang)) : F.polar(M[0], M[1], rm * k, ang);
    F.solid(macG, F.circleD(x, y, rr), MAC.lyso, { size: 2 * rr });
  }

  const setQ = (q) => {
    const { d, B } = shapeAt(q);
    body.set(d);
    line.setAttribute('d', d);
    bacG.setAttribute('transform', `translate(${fx(B[0])} ${fx(B[1])})`);
    flagTo(1 - 0.9 * F.smooth(F.seg(q, KEY, 1)));
  };
  const B1 = shapeAt(1).B;
  return { setQ, A: M, B: B1 };
}

function render({ a, b }, h, d) {
  if (!d.setQ) return;
  d.setQ(F.clamp(KEY * (1 - a) + b, 0, 1));
}
