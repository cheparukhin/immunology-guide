// ch09-hero (Focus): an antibody can only bind, in one picture. A cancer cell, plum a step lighter
// than a subject's (the platform: lift), carries its surface antigens (HER2): lavender, four rounded domains on a stem.
// Drug antibodies hold them round one side, each with the drug's dark hinge, the gold ends of its two arms in the
// notches of two antigens, its stem pointing out; one more is on its way in, arms first. On the other side a
// bispecific T-cell engager, its tumour arm on a target of its own (a round-headed antigen), holds a
// killer T cell by its other arm: by CD3, the small pale head beside the T cell's receptor, whose own cup stays
// empty. The engager is shorter than an antibody, so the T cell, the picture's
// dark, is pulled into a tight contact and has switched on, its granules massed at it. Each drug does
// nothing but bind; what it binds decides what follows. Other cells of the tumour stand behind, on the far
// plane. The still is the whole picture; nothing moves on its own.
//
// The reader's gesture (focusHero act): the story is one progress q, from the T cell passing at a
// distance (resting, its granules at its back, its CD3 free; the engager on the cancer cell, its other arm open) to the key picture. Moving the
// pointer from where the T cell waits toward the cancer cell brings it in: it closes on the engager's
// free arm, is held, and switches on. Entering the plate, or hovering or focusing the Next card,
// replays it: a quick rewind, then the T cell comes in. Leaving returns to the key picture; reduced
// motion jumps. Decorative (aria-hidden): the chapter's subtitle says what it shows.
import * as F from '../focus/index.js';
import { focusHero, refine, lift, HERO } from '../focus/hero.js';

const D2R = Math.PI / 180;
// Per tier, in su from the cancer cell's centre (angles in screen degrees, 0 east, 90 south, round the
// cancer cell's centre):
//   cell   the cancer cell's seed (its outline) and its nucleus offset [du, dv] (× r)
//   dock   where the engager stands on it
//   gap    the engager's length, its target's face to the T cell's CD3 (su): shorter than a
//          drug Y, so the contact is tight
//   ys     the drug antibodies bound, each on two antigens
//   free   drug antibodies on their way in: [angle, su off the antigens they will hold, turn (deg)]
//   bare   antigens with nothing bound
//   far    cells of the tumour on the far plane: [angle round the frame's centre, share of the way to
//          the edge (h.rim), seed]
//   away   how far (su) the T cell waits along the docking line before it is brought in (in a thumb,
//          beyond the edge: it comes in on the gesture)
//   tcr    the T cell's receptors, each with its CD3: deg from the contact, the first the one the engager holds by its CD3
//   k      the molecules' scale (× the lens's), so that they hold in a small frame
//   focus  the point the frame centres on
const TIERS = {
  lens: {
    cell: [6, [0.14, 0.18]],
    dock: -158,
    gap: 0.155,
    tcr: [28, 128, 212],
    ys: [-92, -36, 14, 104],
    free: [[150, 0.1, 6]],
    bare: [-64, 54, 76],
    far: [[172, 1.02, 7], [-108, 1.02, 11], [80, 1.13, 4]],
    away: 0.26,
    k: 1,
    focus: [-0.23, -0.05],
  },
  band: {
    cell: [6, [0.14, 0.12]],
    dock: -174,
    gap: 0.16,
    tcr: [30, 124, 216],
    ys: [-52, -4, 41],
    free: [[-112, 0.05, 4]],
    bare: [92, 150],
    far: [[-160, 1.0, 7], [4, 1.04, 11], [150, 1.0, 4]],
    away: 0.32,
    k: 1,
    focus: [-0.22, -0.1],
  },
  thumb: {
    cell: [6, [-0.16, 0.12]],
    dock: -162,
    gap: 0.158,
    tcr: [40],
    ys: [-112, 150],
    free: [],
    bare: [],
    far: [],
    away: 0.6,
    k: 1.35,
    focus: [-0.62, -0.15],
  },
};
// q over which the T cell comes in, and over which it switches on once held
const T_IN = [0, 0.78];
const ON = [0.72, 1];
// OKLab L: the cancer cell's step above a subject's tone: enough to keep the T cell the picture's dark, and still well off the ground
const PLATFORM = 0.025;
const HINGE = 0.8;                // a drug antibody's hinge, × the kit's width: the weight of the stalks round it
const AG = 0.112, CD3 = 0.058;    // su: how tall an antigen stands, and the T cell's CD3

export default async function mount(fig, ctx) {
  // a: fast, b: slow. q = 1 − a + b. Rest (a = b = 0) is the key picture. Engaging sends a to 1 and b
  // to the pointer's progress (1 without a point): q rewinds quickly, then follows b back up.
  const springs = { a: new F.Spring(0, 4, 1), b: new F.Spring(0, 0.55, 1) };
  await focusHero(ctx, {
    seed: 9,
    ground: 'warm',
    focus: { lens: TIERS.lens.focus, band: TIERS.band.focus, thumb: TIERS.thumb.focus },
    compose,
    act: {
      springs,
      rest: () => ({ a: 0, b: 0 }),
      target: (p, h, d) => ({ a: 1, b: p && d.W ? along(p, d.W, d.E) : 1 }),
      render,
    },
  });
  return {};
}

const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const dot2 = (a, b) => a[0] * b[0] + a[1] * b[1];
/** the story's progress at a pointer: how far it is along the line from where the T cell waits to the engager's foot */
const along = (p, a, b) => { const ab = sub(b, a); return F.clamp(dot2(sub(p, a), ab) / (dot2(ab, ab) || 1), 0, 1); };
const fx = (v) => Math.round(v * 100) / 100;
const angDiff = (a, b) => ((((a - b) % 360) + 540) % 360) - 180;

function compose(h) {
  const T = TIERS[h.tier], k = T.k;
  const rc = h.S(HERO.R.cancer), rt = h.S(HERO.R.lymphocyte);

  // the far plane: other cells of the tumour (focusHero prints the layer in the ground's colour)
  for (const [deg, kk, seed] of T.far) {
    const [x, y] = h.rim(deg, kk);
    refine(F.cancerCell(h.far, { x, y, r: rc, seed }), { lw: HERO.line(rc), nucleus: { at: [0.1, -0.12], k: 0.8 } });
  }

  // the cancer cell: the scene's largest shape, a step lighter than a subject, so that the T cell held
  // to it is the picture's dark; its nucleus off-centre
  const [seed, nu] = T.cell, [cx, cy] = h.P(0, 0);
  const C = refine(lift(F.cancerCell(h.back, { x: cx, y: cy, r: rc, seed }), PLATFORM, 1.1), { lw: HERO.line(rc), nucleus: { at: nu, k: 0.9 } });

  // its surface antigens: the targets of the drug antibodies, no two neighbours the same way round
  const high = Math.max(8, h.S(AG) * k), agR = Math.max(2.6, h.S(0.03) * k), agG = F.g(h.main, { class: 'ch9h-antigens' });
  let side = 1;
  const antigenAt = (deg, len = high) => { const [x, y, ang] = C.edge(deg, -0.4); her2(agG, { x, y, ang, len, side: (side = -side) }); };
  // an antigen whose notch stands at (x, y), its foot on the membrane straight below
  const antigenTo = ([x, y]) => {
    const [bx, by] = C.edge(Math.atan2(y - cy, x - cx) / D2R, -0.4);
    her2(agG, { x: bx, y: by, ang: Math.atan2(y - by, x - bx) / D2R, len: Math.hypot(x - bx, y - by) / NOTCH, side: (side = -side) });
  };
  for (const deg of T.bare) antigenAt(deg);

  // the drug antibodies: each holds two antigens by its arms' ends, its stem pointing out; one on its way in keeps the
  // same pose, arms toward the cell, its antigens still bare
  const ySize = Math.max(7, h.S(0.092) * k), ys = ySize / 7;
  const yG = F.g(h.front, { class: 'ch9h-drugs' });
  const drug = (x, y, ang) => { const Y = F.yPin(yG, { x, y, ang, size: ySize, variant: 'drug', lobed: true }); Y.knot.setAttribute('stroke-width', fx(Y.knot.getAttribute('stroke-width') * HINGE)); return Y.at; };
  const dA = Math.atan2(5.5 * ys, rc + high) / D2R;              // half the angle between the two antigens a Y holds
  for (const deg of T.ys) for (const tip of drug(...C.edge(deg, high * NOTCH + 6 * ys)).arms) antigenTo(tip);
  for (const [deg, off, turn] of T.free) {
    antigenAt(deg - dA); antigenAt(deg + dA);
    // drawn nearer the cell where the plate's edge would come within 10 px of it
    let o = h.S(off), x, y;
    do { [x, y] = C.edge(deg, high + 6 * ys + o); o -= 1; } while (o > 0 && h.dist(x, y) < 9.5 * ys + 10);
    drug(x, y, C.edge(deg)[2] + turn);
  }

  // the engager: its lower arm on the crown of its own target (a generic engager target, a circle on a
  // short stalk), its upper arm on the T cell's CD3
  const [ex, ey, nd] = C.edge(T.dock, -0.4);
  const n = [Math.cos(nd * D2R), Math.sin(nd * D2R)];
  const dockAg = F.antigenPin(agG, { x: ex, y: ey, ang: nd, len: agR * 0.95, r: agR, shape: 'circle' });
  const [fx0, fy0] = dockAg.tip, out = (d) => [fx0 + n[0] * d, fy0 + n[1] * d];
  // (no shorter than 24 px, so that its two arms read on a phone; in the smallest thumb, than leaves the T cell whole)
  const L = Math.max(h.thumb ? 13 : 24, h.S(T.gap) * k), top = out(L), foot = out(0.6);
  F.engagerBridge(h.main, { x1: top[0], y1: top[1], x2: foot[0], y2: foot[1], h: L * 0.4 });

  // the killer T cell, held by the engager's upper arm: resting as it passes, its granules at its back, then switched
  // on (a blast whose front, granules massed in it, faces the cancer cell). The body does not turn, so the
  // light stays upper left. Its receptors stand on it with CD3 beside each; the engager has one by its CD3
  const lwT = HERO.line(rt), tall = Math.max(6, h.S(CD3) * k), cr = tall * 0.44, tLen = rt * 0.26, cup = Math.max(3.4, h.S(0.027) * k), tw = nd + 180, by = (T.tcr[0] < 0 ? -1 : 1);
  const tG = F.g(h.main, { class: 'ch9h-tcell' });
  const wake = waking(tG, { P: out(L + tall - 0.8), tw, pol: tw, r: rt, seed: 3, lw: lwT, level: 'M', granules: !h.thumb, rested: true, pins: [
    ...T.tcr.map((a) => ({ a, draw: (p, at) => F.tcrPin(p, { ...at, len: tLen, cup }) })),
    { a: 0, draw: (p, at) => F.cd3Pin(p, { ...at, ang: tw, len: tall - cr, r: cr }) },
    ...(h.thumb ? [] : T.tcr.slice(1).map((a) => ({ a: a - by * 20, draw: (p, at) => F.cd3Pin(p, { ...at, len: (tall - cr) * 0.86, r: cr * 0.86 }) }))),
  ] });
  const restC = wake.C[0];

  // the T cell waits whole inside the frame (in a thumb, beyond its edge)
  let away = h.S(T.away);
  if (!h.thumb) while (away > 0 && h.dist(restC[0] + n[0] * away, restC[1] + n[1] * away) < rt + tLen + cup + 4) away -= 1;
  // W: where the T cell waits, its centre; E: the engager's foot
  const W = [restC[0] + n[0] * away, restC[1] + n[1] * away];
  return { tG, wake, n, away, W, E: [ex, ey] };
}

/** a map from a pin's own frame, [u to its side, v out along ang], to the page */
const pinFrame = (x, y, ang) => { const c = Math.cos(ang * D2R), s = Math.sin(ang * D2R); return ([u, v]) => [x + v * c - u * s, y + v * s + u * c]; };
/** a pin's stalk: a short course through points, w wide, in the pen's line */
function stalk(p, pts, w, lw, fill) {
  const a = { d: F.I.toD(F.I.spline(pts, false), 2), fill: 'none' };
  F.el('path', { ...a, stroke: F.INK.pen, 'stroke-width': fx(w + 1.7 * lw) }, p);
  F.el('path', { ...a, stroke: fill, 'stroke-width': fx(w) }, p);
}
/** a pin's lobes, back to front, as the kit draws a small molecule's: one contour that swells away from the light, each lobe its wash and its shade, a finer line where one lies over the next. parts: [{ ch, set, k: how far toward the set's second wash }] */
function lobes(p, parts, lw, depth) {
  const swell = F.I.swell(lw, F.I.LIGHT, 0.72, 1.5);
  F.el('path', { d: parts.map(({ ch }) => F.I.toD(F.I.offset(F.I.halve(ch), (x, y) => swell(x, y) * 0.85), 2)).join(''), fill: F.INK.pen, class: 'fk-pen' }, p);
  for (const { ch, set, k } of parts) {
    F.el('path', { d: F.I.toD(ch, 2), fill: F.mix(set.base, set.deep, k), stroke: F.mix(F.INK.pen, set.core, 0.45), 'stroke-width': fx(lw * 0.6), 'stroke-linejoin': 'round' }, p);
    F.el('path', { d: F.I.halfTone([ch], F.I.LIGHT, depth), fill: F.mix(set.deep, set.core, 0.25 + 0.3 * k), 'fill-rule': 'evenodd' }, p);
  }
}
/** an uneven lobe about [u, v], its radii ru and rv, turned by tilt (deg), in a pin's frame M */
const lobe = (M, u, v, ru, rv, tilt = 0, i = 0) => F.I.spline(Array.from({ length: 9 }, (_, j) => {
  const b = (j / 9) * 2 * Math.PI, k = 1 + 0.09 * Math.sin(2 * b + i * 2.1) + 0.05 * Math.sin(3 * b + i), U = Math.cos(b) * ru * k, V = Math.sin(b) * rv * k, c = Math.cos(tilt * D2R), s = Math.sin(tilt * D2R);
  return M([u + U * c - V * s, v + U * s + V * c]);
}), true, 0.5);
// the four domains of HER2's outer part, [u, v, ru, rv, tilt] × its height: two up the stem, two side by side at the top
// with a notch between them, where an antibody's arm sits
const HER2 = [[0.03, 0.27, 0.13, 0.15, 14], [-0.07, 0.52, 0.175, 0.16, -28], [0.18, 0.76, 0.16, 0.2, -10], [-0.17, 0.83, 0.175, 0.17, 24]], NOTCH = 0.93;
/** the antibodies' target on the cancer cell (HER2), len tall from (x, y) along ang; side: ±1, which way round it stands */
function her2(p, { x, y, ang, len, side = 1 }) {
  const g = F.g(p, { class: 'fk-pin' }), M = pinFrame(x, y, ang), set = F.MOL.antigen, lw = F.clamp(len / 17, 0.85, 1.3);
  stalk(g, [[0, -0.6], [0.02 * len * side, 0.08 * len], [0.03 * len * side, 0.2 * len]].map(M), Math.max(1.4, len * 0.09), lw, set.deep);
  lobes(g, HER2.map(([u, v, ru, rv, t], i) => ({ ch: lobe(M, side * u * len, v * len, ru * len, rv * len, side * t, i), set, k: [0.35, 0.5, 0.7, 0.6][i] })), lw, len * 0.07);
  return g;
}

/** a drawn cell's outline as a radial function of the angle (rad) about its centre, its microvilli laid down a little */
function radial(poly, n = 240) {
  const cut = (i) => { const a = (i / n) * 2 * Math.PI + 1e-4; return F.I.rayHit(poly, 0, 0, a).t; };
  const raw = Array.from({ length: n }, (_, i) => cut(i)), W = [1, 2, 3, 4, 5, 4, 3, 2, 1], tab = raw.map((_, i) => W.reduce((s, w, k) => s + w * raw[(i + k - 4 + n) % n], 0) / 25);
  return (a) => { const u = ((((a * n) / (2 * Math.PI)) % n) + n) % n, i = Math.floor(u), f = u - i; return tab[i] * (1 - f) + tab[(i + 1) % n] * f; };
}
/** where a killer's granules lie, [deg off the way it faces, × its radius]: massed at a blast's front, or at a resting cell's back */
const GRAN = { front: [[-24, 0.62], [-6, 0.86], [14, 0.84], [29, 0.6], [3, 0.67]], back: [[146, 0.68], [164, 0.8], [180, 0.68], [197, 0.8], [215, 0.7]] };
/**
 * A killer T cell that wakes: one cell all the way from rest to the blast, its outline, nucleus, pins and granules going
 * together, about the point P of its membrane that it holds its contact by. Never two bodies at once: the kit's own
 * drawing of it at rest until it stirs, then one body reshaped, which ends as the kit's own drawing of the blast.
 *   tw        deg, from its centre to P; pol: the way the blast faces
 *   pins      [{ a, draw(p, { x, y, ang }, at) }]: what stands on its membrane, a deg on from P (at: its foot on the page, on the blast)
 *   granules  true | false; rested: whether the resting cell has them already, at its back
 * → { grp, set(on), C: [its centre at rest, the blast's], forms: [the resting cell, the blast], each about the origin }
 */
function waking(p, { P, tw, pol, r, seed, lw, level, pins, granules = true, rested = false, cls = '' }) {
  const grp = F.g(p, { class: cls }), u = [Math.cos(tw * D2R), Math.sin(tw * D2R)];
  // (its nucleus is notched on the side the blast will face; where the granules lie at its back it stands forward of them)
  const rest = refine(F.killerT(grp, { x: 0, y: 0, r, seed, granules: false, level, hof: pol }), { lw });
  if (rested) rest.nucleus.move(...F.polar(0, 0, r * 0.17, pol));
  const cell = refine(F.killerT(grp, { x: 0, y: 0, r, state: 'activated', polarity: pol, granules: false, seed, level }), { lw });
  const forms = [rest, cell], R = forms.map((c) => radial(c.poly())), far = forms.map((c) => Math.hypot(...c.edge(tw, 0).slice(0, 2)));
  const home = cell.outline(), N = cell.nucleus, n0 = [rest.nucleus.x, rest.nucleus.y], n1 = [N.x, N.y], k0 = rest.nucleus.r / N.r;
  const spots = granules ? GRAN.front.map(([a, d], i) => {
    const g = F.g(grp);
    F.granule(g, { x: 0, y: 0, r: Math.max(1.3, r * 0.085) * (0.92 + 0.08 * (i % 3)), seed: i + 1 });
    const [a0, d0] = GRAN.back[i];
    // (brought forward, each goes round its own side of the nucleus)
    return { g, at: (on) => F.polar(0, 0, r * (rested ? F.lerp(d0, d, on) + 0.12 * Math.sin(Math.PI * on) : d), pol + (rested ? F.lerp(a0, a0 < 180 ? a : a + 360, on) : a)) };
  }) : [];
  const riders = pins.map(({ a, draw }) => {
    const [f0, f1] = forms.map((c) => c.edge(tw + a, -0.6)), g = F.g(grp);
    draw(g, { x: f1[0], y: f1[1], ang: f1[2] }, [P[0] - u[0] * far[1] + f1[0], P[1] - u[1] * far[1] + f1[1]]);
    return { g, f0, f1, turn: a ? angDiff(f0[2], f1[2]) : 0 };
  });
  const mid = (a, b, t) => [F.lerp(a[0], b[0], t), F.lerp(a[1], b[1], t)];
  return {
    grp, forms, C: far.map((d) => [P[0] - u[0] * d, P[1] - u[1] * d]),
    set(on) {
      const d = F.lerp(far[0], far[1], on), [nx, ny] = mid(n0, n1, on);
      grp.setAttribute('transform', `translate(${fx(P[0] - u[0] * d)} ${fx(P[1] - u[1] * d)})`);
      rest.grp.style.display = on > 0 ? 'none' : ''; cell.grp.style.display = on > 0 ? '' : 'none';
      if (on > 0) { cell.body.set(on >= 1 ? home : F.blobD(0, 0, (a) => F.lerp(R[0](a), R[1](a), on), { n: 120 })); N.move(nx, ny).scale(F.lerp(k0, 1, on)); }
      for (const q of riders) { const [x, y] = mid(q.f0, q.f1, on); q.g.setAttribute('transform', `translate(${fx(x)} ${fx(y)}) rotate(${fx(q.turn * (1 - on))}) translate(${fx(-q.f1[0])} ${fx(-q.f1[1])})`); }
      spots.forEach((q, i) => {
        // made as it wakes, one after another, or brought from its back to its front
        const [x, y] = q.at(on), k = rested ? 1 : F.smooth(F.seg(on, 0.35 + i * 0.09, 0.62 + i * 0.09));
        q.g.setAttribute('transform', `translate(${fx(x)} ${fx(y)}) scale(${fx(k)})`); q.g.style.display = k > 0.02 ? '' : 'none';
      });
    },
  };
}

function render({ a, b }, h, d) {
  if (!d.tG) return;
  const q = F.clamp(1 - a + b, 0, 1);
  const t = F.smooth(F.seg(q, T_IN[0], T_IN[1]));
  const off = (1 - t) * d.away;
  d.tG.setAttribute('transform', `translate(${fx(d.n[0] * off)} ${fx(d.n[1] * off)})`);
  d.wake.set(F.smooth(F.seg(q, ON[0], ON[1])));      // held, it switches on
}
