// ch04-hero (Focus): antigen presentation in one picture. A body cell infected by a virus, pale and lit on
// the cool ground, its outline an uneven oval (a cell of a tissue, not a ball) leaning across the plate.
// Inside it, beside the nucleus and the folds of the endoplasmic reticulum, lie two virions and short
// peptides cut from the proteins it is making: most its own (grey), a few viral (vermilion). MHC class I
// at its surface, a handful of pale platforms, unevenly spaced, shows a sample of them outside: most its
// own, a low pale lid on the platform, three viral, a raised vermilion knob. A killer T cell is docked
// on one viral peptide, its receptor closed over it, spread a little on the contact with its
// granules turned to it, with the recognition ring round the contact. Neighbouring body cells stand
// behind, on the far plane, cut by the plate, one with a display of its own. The still is the whole
// picture; nothing moves on its own.
//
// The reader's gesture (focusHero act): move the pointer round the cell, or tap beside it, and the T
// cell rolls over the display, standing off where the peptides are the cell's own and docking only on
// a viral one. Hovering or focusing the Next card rolls it over the cell's own peptides to the next
// viral one. Leaving brings it back to its contact; reduced motion jumps. Decorative (aria-hidden):
// the chapter's subtitle says what it shows.
import * as F from '../focus/index.js';
import { focusHero, lift, HERO } from '../focus/hero.js';

const D2R = Math.PI / 180;
const CATCH = 9;              // deg: a pointer this near a viral peptide docks the T cell on it
const NEAR = 12;              // deg: how far either side of a viral peptide the T cell leans in
const PRESS = 0.13;           // how far a docked T cell is spread flat on the contact, × its radius
// the dock, in su: drawn large, so that the fit reads without a sign (FIGURE-AUDIT §6, Signs), at the
// size the other heroes draw it: an MHC pin's stalk and its peptide; the receptor's cup is 1.25 × the peptide
const DOCK = { len: 0.075, r: 0.045 };
// the infected cell: its outline, an oval leaning along tilt (deg) with low lobes [k, amount, phase]
const CELL = { e: 0.12, tilt: -32, lobes: [[3, 0.045, 0.4], [2, 0.02, 2.2], [5, 0.014, 4.1]] };
// Per tier (su from the scene origin; angles in screen degrees, 0 east, 90 south; [u, v]: × the cell's radius):
//   k, kt  the infected cell's scale and the T cell's, × HERO.R
//   nuc    the nucleus: [u, v, its size (× the radius), its long axis (deg)], off-centre
//   er     the folds of the endoplasmic reticulum round it: [distance from its envelope, from, to (deg)], × the radius
//   pins   MHC class I round the cell (deg), few and unevenly spaced, in pairs and gaps, so the cell is not a dial
//   hot    the ones holding a viral peptide (indices into pins); the first is the one the T cell is
//          docked on in the key picture, the second the one it rolls to, over some of the cell's own,
//          when the reader engages without a point (the Next card hovered or focused); a third, out of
//          the T cell's way, is only shown
//   inside the peptides in the cell: [u, v, the way they lie (deg), viral (1) or own]
//   vir    the virions in it: [u, v, turn (deg)]
//   tcr    the T cell's receptors other than the docked one: degrees off the contact, at three quarters of its size
//   far    neighbouring body cells on the far plane: [angle, share of the way to the edge (h.rim), seed,
//          sides, size (× HERO.R.body), the angles of the MHC pins of its own display]
//   at     where the infected cell's centre stands, and focus the point the frame centres on
const TIERS = {
  lens: {
    k: 1.12,
    kt: 1.16,
    nuc: [-0.36, 0.2, 0.37, -40],
    er: [[0.1, -74, 36], [0.215, -66, 27], [0.33, -56, 17], [0.445, -42, 4]],
    pins: [-150, -102, -56, -25, 0, 60, 172],
    hot: [2, 4, 6],
    inside: [[-0.26, -0.5, -18, 0], [0.36, -0.68, 24, 1], [0.78, -0.24, 66, 0], [0.55, 0.43, -28, 1], [-0.3, 0.72, 14, 0], [-0.7, -0.16, -62, 0]],
    vir: [[0.7, 0.08, 8], [0.13, 0.62, 40]],
    tcr: [66, 142, 236],
    far: [[-140, 0.98, 21, 11, 0.95, [-18, 14]], [-20, 1.04, 33, 10, 1, []], [106, 1.05, 24, 12, 0.86, []]],
    at: [0, 0],
    focus: [0.215, -0.21],
  },
  band: {
    k: 1.06,
    kt: 1.16,
    nuc: [-0.36, 0.2, 0.37, -40],
    er: [[0.12, -70, 38], [0.27, -60, 24], [0.42, -46, 6]],
    pins: [-172, -136, -100, -66, -32, -6, 18, 150],
    hot: [4, 6, 7],
    inside: [[-0.2, -0.54, -14, 0], [0.4, -0.6, 28, 1], [0.5, 0.48, -28, 1], [-0.7, -0.2, -62, 0]],
    vir: [[0.7, 0.04, 8]],
    tcr: [66, 142, 236],
    far: [[180, 1, 21, 11, 1, [-26, 16]], [-12, 1, 33, 10, 0.95, []], [150, 1.04, 24, 12, 0.9, []]],
    at: [0, 0.07],
    focus: [0.16, 0],
  },
  thumb: {
    k: 1.02,
    kt: 1.04,
    nuc: [-0.2, 0.24, 0.42, -40],
    er: [],
    pins: [-108, -76, -46, -18, 18],
    hot: [1, 3],
    inside: [[0.3, -0.46, 30, 1]],
    vir: [],
    tcr: [60, 158],
    far: [],
    at: [0, 0],
    focus: [0.34, -0.4],
  },
};

export default async function mount(fig, ctx) {
  // dev: the T cell's place round the cell, in degrees from its contact in the key picture. A
  // deviation, not an angle, so a change of tier keeps the key picture, and the T cell always rolls
  // the way that keeps it on the plate.
  const springs = { dev: new F.Spring(0, 0.9, 0.88) };
  await focusHero(ctx, {
    seed: 4,
    ground: 'cool',
    focus: { lens: TIERS.lens.focus, band: TIERS.band.focus, thumb: TIERS.thumb.focus },
    compose,
    act: {
      springs,
      rest: () => ({ dev: 0 }),
      target(p, h, d) {
        if (!d.pins) return { dev: 0 };
        // the Next card (or the plate engaged without a point): the next viral peptide
        let a = p ? Math.atan2(p[1] - d.cy, p[0] - d.cx) / D2R : d.hot[1]?.ang;
        if (a == null) return { dev: 0 };
        // snap onto a viral peptide the pointer is near; otherwise follow the pointer
        a = d.hot.map((q) => q.ang).find((b) => Math.abs(angDiff(a, b)) < CATCH) ?? a;
        return { dev: reach(h, d, angDiff(a, d.rest)) };
      },
      render,
    },
  });
  return {};
}

const angDiff = (a, b) => ((((a - b) % 360) + 540) % 360) - 180;
const fx = (v) => Math.round(v * 100) / 100;

/** a body cell's outline as a radial function: an oval leaning along s.tilt, with low lobes */
const outline = (r, s) => (t) => r * (1 + s.e * Math.cos(2 * (t - s.tilt * D2R))) * s.lobes.reduce((m, [k, a, p]) => m * (1 + a * Math.sin(k * t + p)), 1);

/** a short peptide lying free in the cell, along ang: the cell's own grey, a viral one vermilion all through */
function peptide(p, x, y, ang, r, viral) {
  const n = viral ? 5 : 6, half = r * 0.86 * (n - 1);
  F.peptide(F.g(p, { transform: `translate(${fx(x)} ${fx(y)}) rotate(${ang})` }), { x0: -half, x1: half, y: 0, r, n, kind: viral ? 'foreign' : 'self', emph: viral ? 'subject' : 'context' });
}

/**
 * The rough endoplasmic reticulum seen in a whole cell: flat sacs of membrane folded round the nucleus, each a pale
 * lumen between two fine lines, ribosomes along its outer face. arcs: [distance from the envelope, from, to (deg)].
 */
function folds(p, [nx, ny], nr, r, arcs) {
  const t = F.tone('healthy'), line = F.mix(t.line, t.lit, 0.25), lumen = F.mix(t.lit, F.INK.paper, 0.55), th = r * 0.048;
  let sacs = '', ribo = '';
  arcs.forEach(([gap, a0, a1], i) => {
    const R = (a) => nr + r * gap + r * 0.01 * Math.sin(a / 11 + i * 2), n = Math.ceil((a1 - a0) / 9);
    sacs += F.I.toD(F.I.spline(Array.from({ length: n + 1 }, (_, j) => { const a = F.lerp(a0, a1, j / n); return F.polar(nx, ny, R(a), a); }), false), 1);
    const step = (r * 0.062) / (nr + r * gap) / D2R;
    for (let a = a0 + step * 0.5; a < a1; a += step) ribo += F.circleD(...F.polar(nx, ny, R(a) + th * 0.5 + r * 0.02, a), Math.max(0.7, r * 0.011));
  });
  const a = { d: sacs, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
  F.el('path', { ...a, stroke: line, 'stroke-width': fx(th + 1.6) }, p);
  F.el('path', { ...a, stroke: lumen, 'stroke-width': fx(th) }, p);
  F.el('path', { d: ribo, fill: F.mix(t.line, t.nuc, 0.35) }, p);
}

function compose(h) {
  const T = TIERS[h.tier], rb = h.S(HERO.R.body * T.k), rt = h.S(HERO.R.lymphocyte * T.kt);
  const [cx, cy] = h.P(...T.at);
  const pin = { len: Math.max(4, h.S(DOCK.len)), r: Math.max(2.6, h.S(DOCK.r)) };
  const tcr = { len: Math.max(3, rt * 0.32), cup: pin.r * 1.25 };
  // from the membrane to the T cell's, docked: the receptor's hollow on the peptide's crown
  const gap = F.REACH.mhc({ ...pin, role: 'hot' }).dock + F.REACH.tcr(tcr).dock - 0.3;
  const stand = pin.r * 1.3;                                  // the gap it keeps off the cell's own peptides
  // the T cell's reach from its centre, receptors and all
  const tOut = rt + F.REACH.tcr({ len: tcr.len * 0.8, cup: tcr.cup * 0.74 }).tip + 2;

  // the far plane: neighbouring body cells, cut by the plate (tissue that goes on), one with a display
  // of its own; focusHero prints them in the ground's colour
  for (const [deg, k, seed, sides, size, pins] of T.far) {
    const [x, y] = h.rim(deg, k), r = h.S(HERO.R.body * size);
    const c = F.healthyCell(h.far, { x, y, r, sides, seed, level: 'M', lw: HERO.line(r), nucleus: { at: F.polar(0, 0, -0.2, deg), k: 0.9 } });   // (its nucleus on the side that the plate shows)
    for (const a of pins) {
      const [px, py, nd] = c.edge(a, 0.4), [tx, ty] = F.polar(px, py, pin.len + 2 * pin.r, nd);
      if (h.dist(tx, ty) > 2) F.mhcPin(h.far, { x: px, y: py, ang: nd, len: pin.len * 0.9, r: pin.r * 0.9 });
    }
  }

  // its display: MHC class I at the surface, each holding a peptide, most its own, a few viral (under the cell,
  // so that their stalks grow out of its membrane)
  const pinG = F.g(h.main, { class: 'ch4h-mhc' });

  // the subject: the infected cell, given a little more of its own colour (lift: a pale cell on the ground is then
  // not the colour of the page round the picture), and inside it the peptides of what it is making and the virus that is making some of them
  const [nu, nv, nk, na] = T.nuc, nr = rb * nk;
  const cell = F.shapedCell(h.main, { x: cx, y: cy, r: rb, shape: outline(rb, CELL), entity: 'healthy', seed: 5, lw: HERO.line(rb), nucleus: { at: [nu, nv], rx: nr * 1.08, ry: nr * 0.92, ang: na } });
  lift(cell, -0.01, 1.8);
  const inG = F.g(cell.grp, { class: 'ch4h-inside' });
  if (T.er.length) folds(inG, cell.at.nucleus, nr, rb, T.er);
  for (const [u, v, a] of T.vir) F.capsid(inG, { x: cx + u * rb, y: cy + v * rb, r: Math.max(5, rb * 0.1), ang: a });
  for (const [u, v, a, hot] of T.inside) peptide(inG, cx + u * rb, cy + v * rb, a, Math.max(1.6, rb * 0.034), hot);

  const pins = T.pins.map((ang, i) => {
    const [px, py, nd] = cell.edge(ang, 0.4), hot = T.hot.includes(i);
    // where the plate cuts the cell (the thumb), its MHC is left out, not cut
    const [hx, hy] = F.polar(px, py, pin.len + pin.r, nd);
    if (!hot && h.dist(hx, hy) < pin.r * 1.6 + 2) return null;
    return { ang, hot, head: F.mhcPin(pinG, { x: px, y: py, ang: nd, ...pin, role: hot ? 'hot' : 'pep' }).head };
  });
  const hot = T.hot.map((i) => pins[i]);

  // the killer T cell (the light stays upper left as it goes round); render() draws it, its granules and
  // the docked receptor toward the cell
  const tG = F.g(h.main, { class: 'ch4h-t' });
  // recognition at the contact: the ring alone, in the killer's line colour (no "+" chip in a picture
  // without text); render() moves it onto the docked peptide
  const rec = F.recognition(h.front, { x: 0, y: 0, r: tcr.cup * 2.1, line: 'cd8', lw: Math.max(1.2, rt * 0.045), chip: false });
  return { cx, cy, cell, pins, hot, rest: hot[0].ang, tG, rec, gap, stand, rt, tOut, tcr, others: T.tcr, key: '' };
}

/** how close the T cell leans in with its contact at `deg`: fully on a viral peptide, standing off between and over the cell's own */
const leanAt = (d, deg) => F.smooth(Math.max(0, 1 - Math.min(...d.hot.map((q) => Math.abs(angDiff(deg, q.ang)))) / NEAR));
/** where the T cell's centre is with its contact at `deg` on the membrane, and the normal there */
function tAt(d, deg) {
  const [ex, ey, nd] = d.cell.edge(deg, 0.4), lean = leanAt(d, deg);
  const out = d.gap + d.rt * (1 - PRESS * lean) + (1 - lean) * d.stand;
  return [ex + Math.cos(nd * D2R) * out, ey + Math.sin(nd * D2R) * out, nd];
}
const whole = (h, d, deg) => { const [x, y] = tAt(d, deg); return h.dist(x, y) >= d.tOut; };

/**
 * the deviation the T cell rolls to for a wanted one (deg from its rest), the way that keeps it whole
 * on the plate all along: the short way round if it can get there, else the long way, else as far as
 * it can go the short way. Held at the end of its reach beside a viral peptide, it docks on it if it
 * can get there and otherwise stands clear of it, so it is never left half docked.
 */
function reach(h, d, want) {
  const free = (sgn) => { let k = 0; while (k < 360 && whole(h, d, d.rest + sgn * (k + 1))) k++; return k; };
  const can = (dv) => free(Math.sign(dv) || 1) >= Math.abs(dv);
  const sgn = Math.sign(want) || 1, k = Math.abs(want);
  let dev = can(want) ? want : can(-sgn * (360 - k)) ? -sgn * (360 - k) : sgn * free(sgn);
  const q = d.hot.find((p) => Math.abs(angDiff(d.rest + dev, p.ang)) < NEAR);
  if (q) {
    const off = angDiff(q.ang, d.rest + dev);
    dev = can(dev + off) ? dev + off : dev + off - Math.sign(off) * NEAR;
  }
  return dev;
}

function render({ dev }, h, d) {
  if (!d.pins) return;
  const deg = d.rest + dev, lean = leanAt(d, deg), [tx, ty, nd] = tAt(d, deg);
  d.tG.setAttribute('transform', `translate(${fx(tx)} ${fx(ty)})`);
  // the cell is drawn again only when it has turned by a few degrees or spread on the contact by a step (the kit keeps
  // each drawing's geometry); its docked receptor at the dock's size, the others smaller, so that the contact leads
  const toward = Math.round((nd + 180) / 4) * 4, flat = Math.round(lean * 4) / 4, key = `${toward}|${flat}`;
  if (key !== d.key) {
    d.key = key;
    d.tG.replaceChildren();
    const under = F.g(d.tG), T = F.killerT(d.tG, { x: 0, y: 0, r: d.rt, seed: 2, granules: true, level: h.thumb ? null : 'M', lw: HERO.line(d.rt), hof: toward, flat: flat ? { ang: toward, d: d.rt * (1 - PRESS * flat) } : null });
    for (const o of [0, ...d.others]) {
      const [px, py, pn] = T.edge(toward + o, -0.6);
      F.tcrPin(under, o ? { x: px, y: py, ang: pn, len: d.tcr.len * 0.8, cup: d.tcr.cup * 0.74 } : { x: px, y: py, ang: nd + 180, ...d.tcr });
    }
  }
  // the ring sits on the nearest viral peptide, and shows only while docked on it
  const q = d.hot.reduce((a, b) => (Math.abs(angDiff(deg, a.ang)) <= Math.abs(angDiff(deg, b.ang)) ? a : b));
  d.rec.grp.setAttribute('transform', `translate(${fx(q.head[0])} ${fx(q.head[1])})`);
  F.setAlpha(d.rec.grp, F.smooth(Math.max(0, (lean - 0.6) / 0.4)));
}
