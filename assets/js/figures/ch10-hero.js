// ch10-hero (Focus): a living drug, in one picture. A tumour, cancer cells in their plum a step
// lighter than a subject's (the platform: lift), runs off the plate; its cells stand a little apart, as
// in a lymph node, not pressed into a carcinoma's sheet, and carry the CAR's target, lavender circles
// on stalks. A CAR T cell, the picture's dark, has settled on one of them: its underside is pressed flat
// along the cancer cell's surface, a row of its engineered receptors (a gold two-lobed scFv on a slate stalk)
// each holds an antigen there, and its granules are massed behind them (they gather there only once it has
// bound). And it has divided: the cell is pinched in two, a nucleus in each half, and the daughter that parts
// from it, out over the open ground, carries the same receptors. A drug that is a cell
// finds its target and multiplies. Cells of the tissue stand behind, on the far plane. The
// still is the whole picture; nothing moves on its own.
//
// The reader's gesture (focusHero act): the story is one progress q, from the CAR T cell alone, round and
// unbound, standing off the tumour with its granules scattered, to the key picture. Moving the pointer
// from the tumour toward the daughter plays it: the cell comes in, its receptors draw together, take hold of the
// antigens and it flattens on them, the granules move to the contact, then the cell draws out, its chromosomes line up and part, and
// it pinches in two. Entering the plate, or hovering or focusing the Next card, replays it: a quick rewind, then the binding and the division again.
// Leaving returns to the key picture; reduced motion jumps. Decorative (aria-hidden): the chapter's
// subtitle says what it shows.
import * as F from '../focus/index.js';
import { focusHero, refine, lift, HERO } from '../focus/hero.js';

const D2R = Math.PI / 180;
// Per tier, in su from the docked cancer cell's centre (angles in screen degrees, 0 east, 90 south):
//   tumour the platform's cancer cells, back to front, the docked one last: [u, v, seed, nucleus
//          offset [du, dv] (× r)]
//   dock   the angle on the docked cell of the contact's middle
//   pairs  the receptors that hold an antigen there: [place along the contact (× the pairs' pitch), its lean (deg)]
//   turn   the division's axis, deg from the contact's outward normal (the daughter's way)
//   bare   antigens with nothing bound: [tumour cell, angle]
//   carA   the docked half's other receptors, deg from the axis (180: straight away from the daughter)
//   carB   the daughter's receptors, deg from the axis (0: straight out)
//   far    cells of the tissue on the far plane: [angle, share of the way to the edge (h.rim), seed]
//   focus  the point the frame centres on
//   k      the pins' scale (× the lens's), so that they hold in a small frame
//   size   the T cell's (× R0)
const TIERS = {
  lens: {
    tumour: [[-0.86, -0.22, 9, [0.12, 0.04]], [0.36, 0.84, 4, [-0.14, -0.38]], [0, 0, 12, [-0.24, 0.14]]],
    dock: -42,
    pairs: [[-1.02, 1], [0.03, -2], [1.02, -1]],
    turn: 22,
    bare: [[2, -104], [2, 12], [2, 47], [1, -58], [0, -28]],
    carA: [-98, 88],
    carB: [-62, 0, 47],
    far: [[-128, 1.0, 7], [20, 1.02, 5]],
    focus: [0.43, -0.23],
    k: 1,
  },
  band: {
    tumour: [[-0.88, 0.34, 9, [0.26, -0.24]], [0, 0.2, 12, [-0.26, 0.1]]],
    dock: -29,
    pairs: [[-1.02, 1], [0.03, -2], [1.02, -1]],
    turn: 14,
    bare: [[1, -104], [1, -74], [0, -50], [1, 14], [1, 50]],
    carA: [-92, 96],
    carB: [-60, 0, 54],
    far: [[-172, 1.0, 7], [-97, 1.12, 11], [22, 1.02, 5]],
    focus: [0.4, 0],
    k: 1.16,
  },
  thumb: {
    tumour: [[0, 0, 12, [0.02, -0.12]]],
    dock: -46,
    pairs: [[-0.51, 2], [0.5, -2]],
    turn: 16,
    bare: [[0, -104]],
    carA: [-96],
    carB: [-58, 40],
    far: [],
    focus: [0.47, -0.49],
    k: 1.3,
    size: 0.9,
  },
};
// the dividing cell (the kit's dividingCell): the radius (su) of the round cell it starts as, a T cell swollen by activation; each
// daughter ends at about three quarters of it. END: its progress in the key picture, two cells joined at a waist
const R0 = 0.285, END = 0.86;
// OKLab L: the tumour's step above a subject's tone: enough to keep the T cells on it the picture's darks, and still
// well off the ground
const PLATFORM = 0.035;
const STANDOFF = 0.17;              // su: how far off the antigens the unbound cell stands
const PRESS = 0.32;                 // how far a cell is pressed flat on its target, as a share of a daughter's radius
const LOOSE = 1.7;                  // unbound, its receptors stand this much farther apart than in the contact
// q (the story's progress) over which the cell comes in, flattens on the antigens, its granules gather, and it divides
const DOCK = [0, 0.38], FLAT = [0.2, 0.34], GATHER = [0.36, 0.48], SPLIT = [0.46, 1];

export default async function mount(fig, ctx) {
  // a: fast, b: slow. q = 1 − a + b. Rest (a = b = 0) is the key picture. Engaging sends a to 1 and b
  // to the pointer's progress (1 without a point): q rewinds quickly, then follows b back up.
  const springs = { a: new F.Spring(0, 4, 1), b: new F.Spring(0, 0.5, 1) };
  await focusHero(ctx, {
    seed: 10,
    ground: 'warm',
    focus: { lens: TIERS.lens.focus, band: TIERS.band.focus, thumb: TIERS.thumb.focus },
    compose,
    act: {
      springs,
      rest: () => ({ a: 0, b: 0 }),
      target: (p, h, d) => ({ a: 1, b: p && d.P0 ? along(p, d.P0, d.P1) : 1 }),
      render,
    },
  });
  return {};
}

const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const dot2 = (a, b) => a[0] * b[0] + a[1] * b[1];
/** the story's progress at a pointer: how far it is along the line from the tumour to the daughter */
const along = (p, a, b) => { const ab = sub(b, a); return F.clamp(dot2(sub(p, a), ab) / (dot2(ab, ab) || 1), 0, 1); };
const fx = (v) => Math.round(v * 100) / 100;
const unit = (deg) => [Math.cos(deg * D2R), Math.sin(deg * D2R)];
const angDiff = (a, b) => ((((a - b) % 360) + 540) % 360) - 180;

function compose(h) {
  const T = TIERS[h.tier], k = T.k;
  const rc = h.S(HERO.R.cancer);

  // the far plane: cells of the tissue (focusHero prints the layer in the ground's colour)
  for (const [deg, kk, seed] of T.far) {
    const [x, y] = h.rim(deg, kk);
    refine(F.healthyCell(h.far, { x, y, r: rc * 0.96, seed }), { lw: HERO.line(rc), nucleus: { at: [0.1, -0.12], k: 0.9 } });
  }

  // the tumour: the scene's largest shapes, a step lighter than a subject, so that the CAR T cell on
  // it is the picture's dark; each nucleus off-centre; a little ground between the cells (a node's
  // cancer, not a carcinoma's sheet). The docked one gives a little under the T cell
  const cells = T.tumour.map(([u, v, seed, nu], i) => {
    const [x, y] = h.P(u, v);
    return refine(lift(F.cancerCell(h.back, { x, y, r: rc, seed, flat: i === T.tumour.length - 1 ? { ang: T.dock, d: rc * 0.95 } : null }), PLATFORM, 1.1), { lw: HERO.line(rc), nucleus: { at: nu, k: 0.9 } });
  });
  const C = cells.at(-1);

  // the CAR's target on the cancer cells: lavender circles on short stalks
  const carSize = Math.max(7.2, h.S(0.086) * k), agLen = Math.max(1.6, h.S(0.014) * k), agR = Math.max(2.3, h.S(0.0265) * k), ag = { len: agLen, r: agR };
  // (each cell's behind it, so that a stalk leaves the membrane from under its line)
  const agG = cells.map((cell) => { const grp = F.g(h.back, { class: 'ch10h-antigens' }); h.back.insertBefore(grp, cell.grp); return grp; });
  for (const [ci, deg] of T.bare) {
    const [x, y, nd] = cells[ci].edge(deg, -0.4);
    F.antigenPin(agG[ci], { x, y, ang: nd, ...ag, len: agLen * 1.5 });
  }

  // the contact: along the cancer cell's surface (its frame: s along it, up away from it), the two membranes as far
  // apart as a receptor seated on an antigen is long
  const gap = F.REACH.antigen(ag).dock + F.REACH.car({ size: carSize }).dock - 2, pitch = carSize * 1.03;   // (the stalk's foot a little inside the membrane)
  const [ex, ey] = C.edge(T.dock, 0), nd = T.dock, n = unit(nd), tau = [-n[1], n[0]];
  const O = [ex + n[0] * gap, ey + n[1] * gap], frame = (p) => [dot2(sub(p, O), tau), dot2(sub(p, O), n)], place = ([s, u]) => [O[0] + tau[0] * s + n[0] * u, O[1] + tau[1] * s + n[1] * u];
  const line = Array.from({ length: 41 }, (_, i) => C.edge(nd + (i - 20) * 2, gap)).map(frame).sort((a, b) => a[0] - b[0]);
  const floor = (s) => {   // the docked membrane's height at s: the cancer cell's own outline, a gap away
    let i = 1; while (i < line.length - 1 && line[i][0] < s) i++;
    const [a, b] = [line[i - 1], line[i]]; return F.lerp(a[1], b[1], (s - a[0]) / (b[0] - a[0] || 1));
  };

  // everything of the T cell is in one group, moved as a whole while it comes in; the cell itself is drawn about the
  // origin of its own, moved so that it keeps to the contact as it divides
  const axis = nd + T.turn, r0 = h.S(R0 * (T.size ?? 1)), rd = r0 * 0.75, deep = rd * PRESS;
  const tG = F.g(h.main, { class: 'ch10h-cart' }), heldG = F.g(tG), cellG = F.g(tG);
  // the receptors that hold an antigen: each at its place in the contact, its head seated on the antigen's crown
  const held = T.pairs.map(([at, lean], i) => {
    const deg0 = degAt(C, nd, frame, at * pitch), [ax, ay] = C.edge(deg0, -0.4), a = nd + lean, v = unit(a);
    const pin = F.antigenPin(agG.at(-1), { x: ax, y: ay, ang: a, ...ag }), seat = F.REACH.car({ size: carSize }).dock - 0.4;
    const foot = [pin.tip[0] + v[0] * seat, pin.tip[1] + v[1] * seat], grp = F.g(heldG);
    F.carPin(grp, { x: foot[0], y: foot[1], ang: a + 180, size: carSize });
    return { grp, foot, s: frame(foot)[0], ang: a + 180, loose: (i - (T.pairs.length - 1) / 2) * 3 };
  });
  // (its other receptors, each riding on its half; the kit counts their places
  // from each half's own pole and puts them on both, so the other half's are taken out)
  const own = { pin: 'car', size: carSize };
  const cell = F.dividingCell(cellG, { x: 0, y: 0, r: r0, entity: 'cd8', ang: axis, progress: END, granules: false, seed: 3, lw: HERO.line(rd), level: 'M',
    pins: [{ ...own, at: T.carA.map((o) => 180 - o) }, { ...own, at: T.carB }] });
  cell.pinList.forEach((p, i) => { if (p.half !== (i < 2 * T.carA.length ? 0 : 1)) p.wrap.remove(); });
  // the furrow: the daughters' membranes meeting across the waist, over the kit's hairline
  const seam = cell.grp.querySelector('.fk-furrow'), pen = { fill: 'none', stroke: F.INK.pen, 'stroke-width': fx(HERO.line(rd) * 0.8), 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };
  // (the ground between them, the pen's swell on the lips turned from the light, as the whole contour has it, and the lips)
  const cleft = [{ fill: h.ground }, { ...pen, transform: cell.body.grp.querySelector('.fk-b-under').getAttribute('transform') }, pen].map((o) => F.el('path', o, seam.parentNode));
  // the outline's paths, which the contact presses flat, and the nuclei that draw back from it
  const skin = [...cell.body.grp.querySelectorAll('.fk-b-under, .fk-b-paper, .fk-b-wash, .fk-b-shade, .fk-b-line')];
  const nuclei = [cell.grp.querySelector('.fk-n-mother'), cell.nuclei[0]];
  // granules: strewn round the nucleus while the cell is unbound (a, d: deg from the way to the contact, × its radius); once
  // it has bound they are massed along the contact (s, u: along it and up from it, × a daughter's radius), and the rest go with the daughter (a1, d1)
  const grR = Math.max(1.5, rd * 0.088), granG = F.g(tG);
  const GR = [
    { a: -150, d: 0.77, s: -0.6, u: 0.3 }, { a: -104, d: 0.8, s: -0.36, u: 0.17 }, { a: -66, d: 0.76, s: -0.12, u: 0.18 }, { a: 52, d: 0.79, s: 0.1, u: 0.16 }, { a: 92, d: 0.76, s: 0.34, u: 0.19 }, { a: 134, d: 0.8, s: 0.58, u: 0.3 },
    { a: 164, d: 0.78, a1: 152, d1: 0.8 }, { a: -172, d: 0.77, a1: 178, d1: 0.77 },
  ];
  const grans = (h.thumb ? GR.slice(1, 5) : GR).map((q, i) => {
    const grp = F.g(granG);
    F.granule(grp, { x: 0, y: 0, r: grR * (0.88 + 0.1 * (i % 3)), seed: i + 1 });
    return { ...q, grp };
  });

  // the line the pointer plays the story along: from the tumour to the daughter
  const d = { P0: [C.x, C.y], n, nd, r0, rd, deep, floor, frame, place, standoff: h.S(STANDOFF), tG, held, cell, cellG, skin, nuclei, grans, seam, cleft, axis };
  // (the round cell's own radius, toward the contact; and of the docked half's stipple, what the contact leaves inside the cell)
  cell.set(0); d.wide = F.I.rayHit(cell.poly(), cell.at.halves[0].x, cell.at.halves[0].y, (nd + 180) * D2R).t;
  const o = seated(d, END, 1), dots = cell.body.grp.querySelector('.fk-b-tex path');
  dots?.setAttribute('d', (dots.getAttribute('d').match(/M[^M]+/g) || []).filter((m) => { const [x, y] = m.match(/-?[\d.]+/g).map(Number); return cell.at.halves[0].r - deep + x * n[0] + y * n[1] > 3; }).join(''));
  d.P1 = [cell.at.halves[1].x + o[0], cell.at.halves[1].y + o[1]];
  return d;
}

/** the angle on cell C (near nd) at which its outline stands s along the contact's frame */
function degAt(C, nd, frame, s) {
  let best = nd, off = Infinity;
  for (let a = nd - 40; a <= nd + 40; a += 0.5) { const v = Math.abs(frame(C.edge(a, 0))[0] - s); if (v < off) { off = v; best = a; } }
  return best;
}

/**
 * the furrow at division progress t: from each end of the waist a cleft of the ground runs in between two membranes, its
 * lips rounding into the outline, and where the two clefts end one fine seam joins them
 */
function furrow({ cell, seam, cleft, axis, r0 }, t) {
  const [a, b] = cell.at.furrow, L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, v = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = unit(axis), k = F.smooth(F.seg(t, 0.5, 0.84));
  for (const el of [...cleft, seam]) el.style.display = k > 0.02 ? '' : 'none';
  if (k <= 0.02) return;
  const deep = L * 0.36 * k, w = r0 * 0.05 * k, s = r0 * 0.09 * k, poly = cell.poly(), mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], P = (q) => q.map(fx).join(' ');
  let lips = '', gap = '', dark = '';
  const shaded = (q, H) => dot2(sub(q, [H.x, H.y]), F.I.LIGHT) < 0;
  for (const [e, sg] of [[a, 1], [b, -1]]) {
    const at = (q, side) => [e[0] + v[0] * sg * q + n[0] * side, e[1] + v[1] * sg * q + n[1] * side];
    // where the outline stands s to either side of the waist
    const [p0, p1] = [-s, s].map((side) => poly.filter((q) => dot2(sub(q, mid), v) * sg < 0).reduce((u, q) => (Math.abs(dot2(sub(q, e), n) - side) < Math.abs(dot2(sub(u, e), n) - side) ? q : u)));
    const into = (q, side) => `Q${P(at(0, side * w))} ${P(at(deep * 0.45, side * w * 0.6))}T${P(at(deep, 0))}`, back = `Q${P(at(deep * 0.72, w * 0.36))} ${P(at(deep * 0.45, w * 0.6))}Q${P(at(0, w))} ${P(p1)}`;
    lips += `M${P(p0)}${into(p0, -1)}${back}`;
    if (shaded(p0, cell.at.halves[0])) dark += `M${P(p0)}${into(p0, -1)}`;
    if (shaded(p1, cell.at.halves[1])) dark += `M${P(at(deep, 0))}${back}`;
    gap += `M${P(p0)}${into(p0, -1)}${back}L${P(at(-s, s))}L${P(at(-s, -s))}Z`;
  }
  cleft.forEach((el, i) => el.setAttribute('d', [gap, dark, lips][i]));
  seam.setAttribute('d', `M${P([a[0] + v[0] * deep, a[1] + v[1] * deep])}L${P([b[0] - v[0] * deep, b[1] - v[1] * deep])}`);
}

/**
 * the cell at division progress t, pressed flat on its target by k (0: round, 1: flat along it), and where it stands, so
 * that its docked half keeps to the contact: [dx, dy]
 */
function seated(d, t, k) {
  if (t === d.t && k === d.k) return d.o;
  d.t = t; d.k = k;
  const { cell, n, floor, frame, place, deep, rd } = d;
  cell.set(t);
  furrow(d, t);
  const A = cell.at.halves[0], [mx, my] = place([0, A.r - deep]), o = [mx - A.x, my - A.y], soft = (rd * 0.12) ** 2;
  // (the kit's round cell stands a little wider than its radius: the free receptors keep to its outline)
  for (const p of cell.pinList) if (p.wrap.parentNode) { const H = cell.at.halves[p.half], q = F.I.rayHit(cell.poly(), H.x, H.y, d.axis * D2R + p.a); p.wrap.setAttribute('transform', `translate(${fx(q.x - p.at0[0])} ${fx(q.y - p.at0[1])})`); }
  if (k > 0) {
    // what would reach past the contact is pushed back onto it, the face's two ends rounded
    const press = ([x, y]) => { const [s, u] = frame([x + o[0], y + o[1]]), v = u - floor(s), up = k * ((v + Math.sqrt(v * v + soft)) / 2 - v); return [x + n[0] * up, y + n[1] * up]; };
    for (const el of d.skin) el.setAttribute('d', F.I.chainsD(F.I.parse(el.getAttribute('d')).map((ch) => F.I.mapChain(ch, press)), 2));
    // (a daughter's nucleus draws back only once the waist has left it room)
    d.nuclei.forEach((el, i) => { const by = rd * k * (i ? F.lerp(0.05, 0.19, F.seg(t, 0.6, END)) : 0.19); el.setAttribute('transform', `translate(${fx(n[0] * by)} ${fx(n[1] * by)}) ${el.getAttribute('transform') || ''}`); });
  }
  return (d.o = o);
}

function render({ a, b }, h, d) {
  if (!d.tG) return;
  const q = F.clamp(1 - a + b, 0, 1), { n, nd, rd, r0, deep } = d, H = d.cell.at.halves;
  // docking: the whole cell comes in along the contact's normal, and flattens as its receptors take hold
  const off = (1 - F.smooth(F.seg(q, DOCK[0], DOCK[1]))) * d.standoff, k = F.smooth(F.seg(q, FLAT[0], FLAT[1]));
  d.tG.setAttribute('transform', `translate(${fx(n[0] * off)} ${fx(n[1] * off)})`);
  // division
  const o = seated(d, F.seg(q, SPLIT[0], SPLIT[1]) * END, k);
  d.cellG.setAttribute('transform', `translate(${fx(o[0])} ${fx(o[1])})`);
  // the receptors of the contact: on the round cell they stand apart, each straight out from it; they draw together as it flattens
  for (const p of d.held) {
    if (k >= 1) { p.grp.removeAttribute('transform'); continue; }
    const s = F.lerp(p.s * LOOSE + p.loose, p.s, k), round = r0 - deep - Math.sqrt(Math.max(0, d.wide ** 2 - s * s)), [x, y] = d.place([s, F.lerp(round, d.floor(s), k)]);
    const turn = F.lerp(nd + 180 - Math.asin(F.clamp(s / d.wide, -1, 1)) / D2R, p.ang, k) - p.ang;
    p.grp.setAttribute('transform', `translate(${fx(x - p.foot[0])} ${fx(y - p.foot[1])}) rotate(${fx(angDiff(turn, 0))} ${fx(p.foot[0])} ${fx(p.foot[1])})`);
  }
  // granules: strewn while unbound; they move to the contact once it has bound (a result of the binding, never
  // before it), in the docked half
  const gq = F.smooth(F.seg(q, GATHER[0], GATHER[1])), inward = nd + 180;
  for (const g of d.grans) {
    const A = H[g.a1 == null ? 0 : 1];
    let a1 = g.a1, d1 = A.r * g.d1;
    if (a1 == null) { const [x, y] = d.place([g.s * rd, d.floor(g.s * rd) + g.u * rd]), v = [x - A.x - o[0], y - A.y - o[1]]; a1 = angDiff(Math.atan2(v[1], v[0]) / D2R, inward); d1 = Math.hypot(...v); }
    const [x, y] = F.polar(A.x + o[0], A.y + o[1], F.lerp(A.r * g.d, d1, gq), inward + F.lerp(g.a, a1, gq));   // (round the nucleus, not across it)
    g.grp.setAttribute('transform', `translate(${fx(x)} ${fx(y)})`);
  }
}
