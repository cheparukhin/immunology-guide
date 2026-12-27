// ch02-hero (Focus): the first response, in one picture. A macrophage, coral on the cool ground, has met
// a bacterium in the tissue and is swallowing it: two arms of its membrane have run up either side of
// the rod and are closing over its far end, out of which its flagellum still trails. The cup is the
// event, drawn large near the middle of the plate. It takes the bacterium without knowing which one it
// is. What becomes of the ones it took earlier lies inside it: one whole, shut in a pocket of membrane (a
// phagosome) with lysosomes gathered at it, and one already in pieces. More bacteria are loose in the
// tissue, and a neutrophil crawls past, its thin ruffled front leading toward the nearer of them. The body
// cells of the tissue stand behind, on the far plane. The still is the whole picture; nothing moves on
// its own.
//
// The reader's gesture (focusHero act): the story is one progress q, from the bacterium met just off
// the cell's surface, the arms not yet begun, to the cup sealed round it, the bacterium shut inside and
// drawn in, its flagellum with it. The key picture has the arms most of the way round, with a gap left
// over the rod's far end. Moving the pointer from the macrophage toward the bacterium carries the arms
// round it, to the seal; entering the plate, or hovering or focusing the Next card, replays it: a quick
// rewind, then the reach. Leaving returns to the key picture; reduced motion jumps. Decorative
// (aria-hidden): the chapter's subtitle says what it shows.
//
// Everything is the kit's but what is grown on two of its cells, in the body's own wash and line so that
// cell and outgrowth are one body (washOver): the cup (cupOn), whose arms start broad inside the
// macrophage and run out along the rod's wall (the kit's own, engulfCup, stands its prey against the
// cell's edge, and this one swallows it), the pocket between them holding the tissue's fluid, in the
// ground's colour; and (graft) the macrophage's short filopodia and the neutrophil's ruffled front.
import * as F from '../focus/index.js';
import { focusHero, lift, HERO } from '../focus/hero.js';

const { I, D2R } = F;
const BAC = { len: 0.25, w: 0.098 };    // su: a bacterium (drawn about three times its real size beside a macrophage: the cup round it is the event, and must read at once)
const GAP = 0.02;                       // su: the fluid between the cup's wall and the bacterium
const PEX = 2.6;                        // the cup wall's superellipse exponent: hugs a rod's rounded ends
const ARM = { root: 0.17, tip: 0.076 };  // su: an arm's breadth where it leaves the cell, and at its end
// how far the bacterium's near end lies inside the cell's outline, as a share of its depth along the way
// in, at q = 0 and q = 1: it is met standing just off the cell, and drawn in as the arms close
const SINK = [-0.2, 0.7];
const REACH = [0, 1.02];                // share of the way round the bacterium each arm covers at q = 0 and q = 1
const KEY = 0.84;                       // q of the key picture: a gap left for the flagellum
// the macrophage a step deeper than a diagram's and with more colour, so that the picture's one large mass
// stands off the ground in value as well as in hue
const BODY = [-0.045, 1.35];
// the macrophage's filopodia, on its ruffled side clear of the cup: [angle (deg), length and breadth at the foot (shares of r), lean (deg)]
const FILO = [[-87, 0.16, 0.08, -16], [-69, 0.1, 0.07, 12], [9, 0.13, 0.075, 14], [25, 0.1, 0.07, 14], [46, 0.17, 0.08, 10]];
const SIZE = { lens: 1.14, band: 1.14, thumb: 1.06 };   // the macrophage over HERO.R's: it leads

// Per tier, su from the macrophage's centre (angles in deg, screen: 0 east, 90 south):
//   seed   the kit's macrophage: this one spreads its ruffled side toward its prey
//   axis   the way from the macrophage's centre to the bacterium it is eating
//   tilt   the bacterium's long axis against that way (180: end on), its flagellum trailing from the outer end
//   nuc    how far the nucleus is moved from the kit's place (shares of r)
//   sacs   what it took earlier (the kit's phagosome): angle, distance and size (shares of r), what it holds, its axis
//   lyso   lysosomes: [angle about the first sac (deg), gap to its wall and radius (shares of r)]
//   neut   the neutrophil crawling past: centre, and which loose bacterium it crawls toward; null: none (a thumb)
//   free   loose bacteria: centre and heading (deg)
//   far    body cells of the tissue on the far plane: [angle, share of the way to the edge (h.rim), sides]
//   focus  the point the frame centres on
const SACS = [{ deg: -99, d: 0.52, r: 0.35, holds: 'bacterium', ang: 168 }, { deg: 54, d: 0.585, r: 0.16, holds: 'pieces', seed: 5 }];
const SNUG = 0.88;   // the first sac's wall, against the kit's: drawn close about its rod
const TIERS = {
  lens: {
    seed: 24, axis: -30, tilt: 164, nuc: [-0.045, 0.015], sacs: SACS,
    lyso: [[176, 0.04, 0.055], [40, 0.03, 0.05], [96, 0.07, 0.04]],
    neut: { at: [0.6, 0.5], to: 1 },
    free: [{ at: [0.36, -0.7], ang: 118 }, { at: [0.83, 0.02], ang: 196 }],
    far: [[-138, 1.0, 7], [108, 0.98, 6]],
    focus: [0.13, -0.03],
  },
  band: {
    seed: 24, axis: -30, tilt: 164, nuc: [-0.045, 0.015], sacs: SACS,
    lyso: [[176, 0.04, 0.055], [40, 0.03, 0.05], [96, 0.07, 0.04]],
    neut: { at: [1.2, 0.27], to: 1 },
    free: [{ at: [0.98, -0.4], ang: 158 }, { at: [1.36, -0.16], ang: 192 }],
    far: [[197, 0.98, 7], [68, 1.12, 6]],
    focus: [0.27, 0],
  },
  thumb: {
    seed: 24, axis: -38, tilt: 164, nuc: [0, 0], sacs: [],
    lyso: [],
    neut: null,
    free: [],
    far: [],
    focus: [0.1, -0.05],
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
const curve = (pts, closed = true) => I.toD(I.spline(pts, closed, 0.5), 1);

/**
 * The wall of the cup: a superellipse round a rod (half axes a, b) at the origin, its long axis at `rod` (deg),
 * walked by arc length from the rod's near end (f = 0) to its far end (f = 1), one way round or the other
 * (k = ±1), so that an arm covering a share f of its way covers that share of the rod.
 * → at(k, f): [x, y, nx, ny], the point and the way out from the rod there
 */
function wallOf(rod, a, b) {
  const N = 180, c = Math.cos(rod * D2R), s = Math.sin(rod * D2R);
  const side = Array.from({ length: N + 1 }, (_, i) => {   // half the outline, from u = +a (the near end) to −a
    const t = (i / N) * Math.PI, ct = Math.cos(t), st = Math.sin(t);
    return [a * Math.sign(ct) * Math.pow(Math.abs(ct), 2 / PEX), b * Math.pow(Math.abs(st), 2 / PEX)];
  });
  const run = [0];
  for (let i = 1; i <= N; i++) run.push(run[i - 1] + Math.hypot(...sub(side[i], side[i - 1])));
  const at = (k, f) => {
    if (f < 0) return at(-k, -f);
    if (f > 1) return at(-k, 2 - f);
    const w = f * run[N];
    let i = 1;
    while (i < N && run[i] < w) i++;
    const p = side[i - 1], q = side[i], t = (w - run[i - 1]) / (run[i] - run[i - 1] || 1), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    const u = F.lerp(p[0], q[0], t), v = F.lerp(p[1], q[1], t) * k, nu = (q[1] - p[1]) / l, nv = (-(q[0] - p[0]) / l) * k;
    return [u * c - v * s, u * s + v * c, nu * c - nv * s, nu * s + nv * c];
  };
  return { at, d: curve(Array.from({ length: 28 }, (_, i) => { const j = (i / 28) * 2; return at(1, j > 1 ? j - 2 : j); })) };
}

/**
 * A kit cell's own wash, for something drawn over its body: { fill, lay(B) }. The body's gradient is mapped to the box the
 * body takes, so that the two washes run on into each other; lay(B) says where a group that draws with it is moved to.
 */
function washOver(cell, tag) {
  const fill = cell.grp.querySelector(':scope > .fk-body > .fk-b-wash').getAttribute('fill');
  const id = /^url\(["']?#([^"')]+)/.exec(fill)?.[1], src = id && document.getElementById(id);
  if (!src) return { fill, lay: () => {} };
  const [x0, y0, x1, y1] = I.polyBox(cell.poly()), mine = src.cloneNode(true), nid = F.uid(cell.grp, tag);
  mine.setAttribute('id', nid); mine.setAttribute('gradientUnits', 'userSpaceOnUse');
  src.parentNode.appendChild(mine);
  const lay = (B) => mine.setAttribute('gradientTransform', `matrix(${fx(x1 - x0)} 0 0 ${fx(y1 - y0)} ${fx(x0 - B[0])} ${fx(y0 - B[1])})`);
  lay([0, 0]);
  return { fill: `url(#${nid})`, lay };
}
/** what a cell puts out: path data d on the page, rooted inside the body, given its line under the body and its wash over it; folds: fine lines on it */
function graft(cell, d, { lw, tag, folds = '' }) {
  const body = cell.grp.querySelector(':scope > .fk-body'), ink = body.querySelector(':scope > .fk-b-line').getAttribute('stroke'), [LX, LY] = I.LIGHT;
  const under = F.g(null), over = F.g(null), line = { fill: ink, stroke: ink, 'stroke-width': fx(1.1 * lw), 'stroke-linejoin': 'round' };
  F.el('path', { d, ...line }, under);
  F.el('path', { d, fill: ink, transform: `translate(${fx(-LX * lw * 0.9)} ${fx(-LY * lw * 0.9)})` }, under);
  F.el('path', { d, fill: washOver(cell, tag).fill }, over);
  if (folds) F.el('path', { d: folds, fill: 'none', stroke: ink, 'stroke-width': fx(0.62 * lw), 'stroke-linecap': 'round', opacity: 0.6 }, over);
  cell.grp.insertBefore(under, body); cell.grp.insertBefore(over, body.nextSibling);
}
/** short filopodia on a cell's edge: tapering fingers with a round end */
function filopodia(cell, r, list, lw) {
  graft(cell, list.map(([deg, len, foot, lean]) => {
    const [x, y, out] = cell.edge(deg), a = (F.lerp(deg, out, 0.5) + lean * 0.5) * D2R, bend = lean * D2R, L = len * r, w = (foot * r) / 2;
    // its middle line, from inside the body to its tip, bending by `lean`; and its breadth, flaring at the foot
    const mid = (t) => [x + Math.cos(a + bend * t) * L * t, y + Math.sin(a + bend * t) * L * t], left = [], right = [];
    for (const [t, k] of [[-0.5, 1.9], [-0.12, 1.35], [0.2, 0.8], [0.6, 0.6], [0.9, 0.5]]) { const [px, py] = mid(t), n = a + bend * t * 1.6 + Math.PI / 2; left.push([px + Math.cos(n) * w * k, py + Math.sin(n) * w * k]); right.unshift([px - Math.cos(n) * w * k, py - Math.sin(n) * w * k]); }
    return curve([...left, mid(1.06), ...right]);
  }).join(''), { lw, tag: 'filo' });
}
/** a crawling cell's leading edge toward pol (deg): a thin sheet thrown into ruffles of unlike breadth and height, free of granules, with the folds between them */
function ruffle(cell, r, pol, lw) {
  const HALF = 64, EDGE = [0, 0.14, 0.27, 0.53, 0.68, 0.86, 1], TALL = [0.5, 0.62, 1, 0.66, 0.9, 0.4], FOLD = [0, 0.13, 0.27, 0.2, 0.3, 0.1], outer = [], inner = [];
  let folds = '';
  const at = (t, off) => { const [x, y] = cell.edge(pol - HALF + 2 * HALF * t), a = Math.atan2(y - cell.y, x - cell.x), d = Math.hypot(x - cell.x, y - cell.y) + off; return [cell.x + Math.cos(a) * d, cell.y + Math.sin(a) * d]; };
  for (let i = 0; i <= 72; i++) {
    const t = i / 72, env = Math.sin(Math.PI * t) ** 0.6, k = Math.min(5, EDGE.findIndex((e) => e > t) - 1 + (t === 1 ? 7 : 0)), u = (t - EDGE[k]) / (EDGE[k + 1] - EDGE[k]);
    outer.push(at(t, r * env * (0.02 + 0.2 * TALL[k] * Math.sin(Math.PI * u) ** 0.6)));
    if (i % 6 === 0) inner.unshift(at(t, -r * 0.14 * env));
  }
  for (let i = 1; i < 6; i++) { const t = EDGE[i], p = at(t, -r * 0.01), m = at(t + 0.025, -r * FOLD[i] * 0.55), q = at(t + 0.01, -r * FOLD[i]); folds += `M${fx(p[0])} ${fx(p[1])}Q${fx(m[0])} ${fx(m[1])} ${fx(q[0])} ${fx(q[1])}`; }
  graft(cell, curve([...outer, ...inner]), { lw, tag: 'front', folds });
}

/**
 * The cup on a kit macrophage: two arms of its membrane round a rod, one either side, and the pocket
 * between them. Drawn in three layers of the cell's own group: the arms' contour under the body, the
 * arms and the pocket over it (under the nucleus and the sacs), and on them the prey.
 * → { prey (the group the rod is drawn in, its centre at the origin), set(B, s, c) (the rod's centre, the
 *     share of its outline the arms cover, and the share of it that lies inside the cell) }
 */
function cupOn(cell, wall, { root, tip, ground, lw }) {
  const q = (c) => cell.grp.querySelector(`:scope > .fk-body > .${c}`), body = cell.grp.querySelector(':scope > .fk-body');
  const ink = q('fk-b-line').getAttribute('stroke'), shadeC = q('fk-b-shade'), paper = q('fk-b-paper')?.getAttribute('fill');
  const { fill: wash, lay } = washOver(cell, 'cup');
  const under = F.g(null, { class: 'ch2h-cup' }), over = F.g(null, { class: 'ch2h-cup' });
  const path = (p, a) => F.el('path', { 'stroke-linejoin': 'round', 'stroke-linecap': 'round', ...a }, p);
  const rim = path(under, { fill: ink, stroke: ink, 'stroke-width': fx(1.1 * lw) });
  const swell = path(under, { fill: ink });
  const flesh = path(over, { fill: wash });
  const shade = path(over, { fill: shadeC?.getAttribute('fill') ?? 'none', opacity: shadeC?.getAttribute('opacity') ?? 1 });
  const lit = path(over, { fill: paper ?? 'none', opacity: 0.8 });
  const folds = path(over, { fill: 'none', stroke: ink, 'stroke-width': fx(0.62 * lw), opacity: 0.6 });
  const pocket = path(over, { fill: ground, d: wall.d });
  const lip = path(over, { fill: 'none', stroke: ink, 'stroke-width': fx(0.8 * lw) });
  const prey = F.g(over);
  cell.grp.insertBefore(under, body); cell.grp.insertBefore(over, body.nextSibling);
  // an arm's breadth a share f of the way round: broadest where it leaves the cell (c), thin inside it, its front a little ruffled
  const breadth = (f, k, c) => (f < c ? F.lerp(tip * 0.4, root, F.smooth(F.seg(f, c - 0.4, c))) : tip + (root - tip) * Math.pow(Math.max(0, 1 - (f - c) / 0.4), 2)) * (1 + 0.06 * Math.sin(f * 17 + k * 1.3) * F.smooth(F.seg(f, c, c + 0.2)));
  const LX = I.LIGHT[0], LY = I.LIGHT[1];
  const set = (B, s, c) => {
    lay(B);
    const grown = F.smooth(F.seg(s, 0, 0.18));   // the membrane rises to the rod before it runs up it
    const move = `translate(${fx(B[0])} ${fx(B[1])})`, f0 = -0.12, n = 22;
    const out = Math.max(c, 0.17);   // where an arm is seen to leave the cell: round the rod's near end it is still the cell
    let d = '', sh = '', li = '', fo = '';
    for (const k of [1, -1]) {
      const inner = [], outer = [], band = [], glow = [];
      for (let i = 0; i <= n; i++) {
        const f = f0 + ((s - f0) * i) / n, [x, y, nx, ny] = wall.at(k, f), w = breadth(Math.max(0, f), k, c) * grown;
        const p = [x + nx * w, y + ny * w];
        inner.push([x, y]); outer.push(p);
        // the arm's own light: a shade along its outer edge where that faces away from the light, and a
        // sliver of paper where it faces it, both gone where the arm runs into the body
        const dotL = nx * LX + ny * LY, on = F.smooth(F.seg(f, out - 0.05, out + 0.2)), dn = Math.max(0, -dotL), up = Math.max(0, dotL);
        band.push([p, [p[0] - nx * w * 0.42 * dn * on, p[1] - ny * w * 0.42 * dn * on]]);
        glow.push([p, [p[0] - nx * Math.min(2.4, w * 0.2) * up * on, p[1] - ny * Math.min(2.4, w * 0.2) * up * on]]);
      }
      // a rounded end, bulging the way the arm grows
      const ie = inner[n], oe = outer[n], C = [(ie[0] + oe[0]) / 2, (ie[1] + oe[1]) / 2], rc = Math.hypot(...sub(oe, ie)) / 2 || 1;
      const [tx, ty] = (() => { const a = wall.at(k, s - 0.02), b = wall.at(k, s + 0.02), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; })();
      const e = [(ie[0] - C[0]) / rc, (ie[1] - C[1]) / rc];
      const cap = [0.25, 0.5, 0.75].map((u) => { const c = Math.cos(u * Math.PI), sn = Math.sin(u * Math.PI) * 1.1; return [C[0] + rc * (e[0] * c + tx * sn), C[1] + rc * (e[1] * c + ty * sn)]; });
      const pts = [...inner, ...cap, ...outer.slice().reverse()];
      d += curve(I.polyArea(pts) > 0 ? pts : pts.reverse());
      const strip = (list) => curve([...list.map((v) => v[0]), ...list.slice().reverse().map((v) => v[1])]);
      sh += strip(band); li += strip(glow);
      // the folds of a sheet drawn out: fine lines along the arm, from inside the cell
      for (const [w0, fa, fb] of [[0.6, out - 0.26, out + 0.12], [0.32, out - 0.14, out + 0.26]].map(([w1, a, b]) => [w1, Math.max(a, 0.1), b])) {
        const run = [];
        for (let i = 0; i <= 4; i++) { const f = Math.min(s - 0.12, F.lerp(fa, fb, i / 4)); if (f < fa) break; const [x, y, nx, ny] = wall.at(k, f), w = breadth(f, k, c) * w0; run.push([x + nx * w, y + ny * w]); }
        if (run.length > 3 && s > fb) fo += curve(run, false);
      }
    }
    if (s < 0.01) d = sh = li = '';
    for (const p of [rim, flesh]) p.setAttribute('d', d);
    swell.setAttribute('d', d); shade.setAttribute('d', sh); lit.setAttribute('d', li); folds.setAttribute('d', fo);
    // the pocket's rim: the arms' inner line, as far as they have come
    const line = [];
    for (let i = 0; i <= 40; i++) { const f = F.lerp(-s - 0.015, s + 0.015, i / 40), [x, y] = wall.at(1, F.clamp(f, -1, 1)); line.push([x, y]); }
    lip.setAttribute('d', s < 0.01 ? '' : curve(line, false));
    for (const p of [flesh, shade, lit, folds, pocket, lip, prey, rim]) p.setAttribute('transform', move);
    swell.setAttribute('transform', `translate(${fx(B[0] - LX * lw * 0.9)} ${fx(B[1] - LY * lw * 0.9)})`);
  };
  return { prey, set };
}

function compose(h) {
  const T = TIERS[h.tier], rm = h.S(HERO.R.macrophage * SIZE[h.tier]), rn = h.S(HERO.R.neutrophil);
  const M = h.P(0, 0), axis = T.axis;
  // (a thumb draws its one bacterium a size up, so that it holds at 100 px)
  const size = h.thumb ? 1.2 : 1, len = h.S(BAC.len * size), w = h.S(BAC.w * size), g = Math.max(1.3, h.S(GAP));

  // the far plane: body cells of the tissue, cut by the plate
  T.far.forEach(([deg, k, sides], i) => {
    const [x, y] = h.rim(deg, k);
    F.healthyCell(h.far, { x, y, r: h.S(HERO.R.body), sides, seed: 24 + i * 3, lw: 1, nucleus: { at: [i ? 0.12 : 0.3, i ? -0.3 : 0.16], k: 0.8 } });
  });

  // loose bacteria, each with its whip-like flagellum trailing behind it
  const free = T.free.map(({ at, ang }, i) => {
    const [x, y] = h.P(...at);
    F.bacterium(h.main, { x, y, len: len * (i ? 0.92 : 1), w, ang, seed: 5 + i });
    return [x, y];
  });

  // the neutrophil crawling past, its ruffled front leading toward the nearer loose bacterium
  if (T.neut) {
    const [x, y] = h.P(...T.neut.at), [tx, ty] = free[T.neut.to], pol = Math.atan2(ty - y, tx - x) / D2R;
    // (drawn no smaller than the kit stipples a cell, and set down to size, so that its fine granules show on a phone)
    const k = Math.max(1, F.RULES.stipple / rn), R = rn * k, lw = HERO.line(rn) * k, at = F.g(h.main, { transform: `translate(${fx(x)} ${fx(y)}) scale(${Math.round(1e4 / k) / 1e4})` });
    ruffle(F.neutrophil(at, { x: 0, y: 0, r: R, state: 'crawling', polarity: pol, seed: 6, lw }), R, pol, lw);
  }

  // the macrophage, the subject, what it took earlier inside it
  const mac = F.macrophage(h.main, { x: M[0], y: M[1], r: rm, seed: T.seed, emph: 'subject', lw: HERO.line(rm) });
  lift(mac, ...BODY);
  // its nucleus in flat tones of a deep terracotta, its chromatin and hatching the pen's
  const N = F.CELL.macro.nuc;
  mac.nucleus.recolor({ lit: F.mix(N.base, N.deep, 0.7), sh: F.mix(N.deep, N.core, 0.4) });
  const nuc = mac.nucleus.grp, rim = nuc.querySelector('.fk-n-paper'), clumps = nuc.querySelector('.fk-n-core');
  if (rim && clumps) {
    const poly = I.flat(I.parse(rim.getAttribute('d'))[0], 4);
    clumps.setAttribute('d', F.cellParts.chromatin((t) => I.rayHit(poly, 0, 0, t).t, { style: 'coarse', seed: 4, lv: 'L' }));
  }
  filopodia(mac, rm, FILO, HERO.line(rm));
  mac.nucleus.move(mac.nucleus.x + T.nuc[0] * rm, mac.nucleus.y + T.nuc[1] * rm).scale(0.92);   // clear of the sacs and the organelles round it
  const sacs = T.sacs.map(({ deg, d, r, ...o }) => { const [x, y] = F.polar(...M, rm * d, deg); return F.phagosome(mac.grp, { x, y, r: rm * r, ...o, cargo: 'subject' }); });
  // a close pocket, holding the tissue's own fluid as the cup does, a step paler: a wide white one round a rod would be an eye
  sacs.forEach((S, i) => { const el = S.grp.querySelector('.fk-sac'); el.setAttribute('fill', F.mix(h.ground, F.INK.paper, 0.25)); if (!i) el.setAttribute('transform', `${el.getAttribute('transform')} scale(${SNUG})`); });
  // no mitochondrion half under a sac
  for (const el of mac.grp.querySelectorAll('.fk-mito')) { const [u, v] = el.dataset.at.split(' ').map(Number); if (sacs.some((S) => Math.hypot(mac.x + u - S.x, mac.y + v - S.y) < S.r * 1.15)) el.remove(); }
  for (const [deg, gap, r] of T.lyso) {
    // off the first sac's wall (an oval, its short half-axis two thirds of its long one)
    const S = sacs[0], t = (deg - T.sacs[0].ang) * D2R, wall = (S.r * SNUG) / Math.hypot(Math.cos(t), Math.sin(t) / 0.66);
    const [x, y] = F.polar(S.x, S.y, wall + rm * (gap + r), deg);
    F.lysosome(mac.grp, { x, y, r: rm * r, host: 'macrophage', seed: Math.round(deg) });
  }

  // the bacterium being eaten and the cup round it. Its near end points into the cell
  const rod = axis + T.tilt, wall = wallOf(rod, len / 2 + g, w / 2 + g);
  const cup = cupOn(mac, wall, { root: h.S(ARM.root), tip: h.S(ARM.tip * (h.thumb ? 1.35 : 1)), ground: h.ground, lw: HERO.line(rm) });
  const tail = F.el('path', { fill: F.tone('bacteria').line }, cup.prey);
  F.bacterium(cup.prey, { x: 0, y: 0, len, w, ang: rod, flagella: 0, seed: 3 });
  // its flagellum, a corkscrew seen from the side, from its far end out through the gap (a share k of it left out)
  const tailTo = (k) => {
    const c = Math.cos(rod * D2R), s = Math.sin(rod * D2R), reach = len * 0.62 * k, wave = Math.max(12, w * 1.15), pts = [];
    if (reach < 3) { tail.setAttribute('d', ''); return; }
    for (let u = 0; u <= reach; u += wave / 9) { const v = Math.sin((u / wave) * 2 * Math.PI) * w * 0.17 * Math.min(1, u / (wave * 0.5)), x = -len / 2 + 1 - u; pts.push([x * c - v * s, x * s + v * c]); }
    tail.setAttribute('d', I.stroke(I.spline(pts, false, 0.5), Math.max(1.2, w * 0.085), 0.5, null, 1));
  };

  const [ex, ey] = mac.edge(axis), R0 = Math.hypot(ex - M[0], ey - M[1]), u = [Math.cos(axis * D2R), Math.sin(axis * D2R)];
  // half the rod's depth along the way in
  const near = wall.at(1, 0), half = Math.abs(dot2(near, u));
  const sunk = (q) => F.lerp(SINK[0], SINK[1], q);
  const placeAt = (q) => { const r = R0 + half - sunk(q) * 2 * half; return [M[0] + u[0] * r, M[1] + u[1] * r]; };
  const setQ = (q) => {
    cup.set(placeAt(q), F.lerp(REACH[0], REACH[1], q), F.clamp(sunk(q), 0, 0.7));
    tailTo(1 - F.smooth(F.seg(q, KEY, 1)));
  };
  return { setQ, A: M, B: placeAt(1) };
}

function render({ a, b }, h, d) {
  if (!d.setQ) return;
  d.setQ(F.clamp(KEY * (1 - a) + b, 0, 1));
}
