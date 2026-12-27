// home-big-idea · "The big idea in 30 seconds" (index.html): self, altered self and immunotherapy.
//
// One killer T cell feels its way over a tissue, cell by cell. The contact is the kit's own pins, drawn large: the
// T-cell receptor a two-lobed cup lined in gold, MHC class I a stone platform on a stalk that holds the peptide. A
// self peptide lies flat and pale on its platform: the cup comes down on it, its hollow stays empty, and the T cell
// moves on. The unfamiliar peptide is as grey, but its one changed residue, a vermilion bead, stands up into the cup
// and fills it: recognition, the ring and "+". Beside it PD-1 meets PD-L1: "−", the brake. A drug antibody holds PD-1
// by one arm; the contact stays closed, the receptor on its peptide, and between them two granules open into the narrow
// cleft; the cancer cell dies in its place (FIGURE-AUDIT §4 rules 3, 5, 6, 7, 9, 10).
//   step 1  the patrol: a tissue of healthy cells, every peptide self; the T cell checks three and moves on
//   step 2  the camera follows it to the next cell but one, a cancer cell that bulges out of the tissue: recognition,
//           then the brake. On the wide plates a lens shows the same contact as the molecules themselves
//   step 3  an antibody covers PD-1; two granules release their contents into the closed contact; the cancer cell
//           dies and shrinks away from its neighbours; an arrow says the T cell will go on, as in step 1
// The cleft is taller than life beside the cells, to show what meets in it: in step 3 a wash fills it from the receptor to
// PD-L1, the room the toxins stay in.
// The scene is one world, drawn once in the desktop plate's pixels (WORLD) and scaled for each layout; a camera shows
// the patrol, then the pair. The T cell crawls in step 1 and spreads on its target, a dome, from step 2: the same
// receptors, PD-1 and six granules. Nothing moves on its own; reduced motion lands on end states. Every part is named
// on hover, tap or keyboard (F.namer).
import * as F from '../focus/index.js';
import { lateSteps } from './shared/late.js';

const { INK, ROLE, GRANULE } = F;

const LAYOUTS = {
  desktop: { w: 1152, h: 680 },
  mid: { w: 880, h: 560 },
  tablet: { w: 600, h: 540 },
  compact: { w: 328, h: 556 },
};

// The tissue. walls: where two cells of the row meet, [x, y] at the surface and [x, y] at the foot; crowns: each cell's
// free surface between its walls; feet: the point under each cell where three cells meet; pins: what it displays,
// [offset from its middle]; mid: where the T cell touches it, and its nucleus [x, y, radius]. The cancer cell stands
// between walls 4 and 5, whose places are taken from its outline.
const WORLD = {
  c: { x: 1376, top: 306, r: 172 },
  walls: [[[-34, 384], [-20, 618]], [[294, 386], [266, 630]], [[576, 390], [604, 612]], [[898, 386], [874, 632]], null, null, [[1852, 404], [1832, 618]], [[2140, 404], [2150, 628]]],
  cells: [
    { crown: [[34, 360], [128, 351], [226, 362]], foot: [126, 668], at: 130, pins: [-112, 74, 118], nuc: [112, 508, 53], seed: 8 },
    { crown: [[344, 370], [436, 373], [530, 366]], foot: [438, 654], at: 436, pins: [-84, 62, 106], nuc: [450, 548, 50.5], seed: 11 },
    { crown: [[644, 356], [742, 342], [838, 358]], foot: [742, 672], at: 738, pins: [84, 122], nuc: [728, 502, 55], seed: 14 },
    { crown: [[956, 372], [1040, 376], [1130, 392]], foot: [1072, 656], at: 1040, pins: [-96, -46, 34, 96], nuc: [1034, 552, 51], seed: 20 },
    null,
    { crown: [[1630, 414], [1716, 404], [1796, 394]], foot: [1680, 660], at: 1700, pins: [72, 116], nuc: [1722, 524, 52], seed: 5 },
    { crown: [[1904, 384], [1996, 380], [2084, 392]], foot: [1990, 662], at: 1990, pins: [-60, 20], nuc: [1990, 544, 50.5], seed: 17 },
  ],
  bottom: 980,
};

// Each layout's measures. f: the world's scale; cam1: the plate's point where the world's origin lies in step 1; z, at:
// from step 2 the camera's scale over that, and the plate's point where the pair's axis meets the cancer cell's top;
// rt: the T cell's radius; r, rs: a peptide pin's size at the contact and on the cells' displays (every other pin
// follows from them; the free receptors are four fifths of the docked one); peak: how high the receptor rises
// between cells; row: the cells that are drawn, and hops: those it checks; bleed: the tissue runs off the foot of the
// plate; lens: where there is room, step 2's close-up of the contact, on the plate.
const GEO = {
  desktop: { f: 1, cam1: [0, 0], z: 1, at: [640, 306], rt: 90, r: 14, rs: 9, peak: 104, row: [0, 1, 2, 3, 5, 6], hops: [0, 1, 2], bleed: true, count: [36, 50], lens: [178, 180, 138], side: 'wide' },
  tablet: { f: 0.52, cam1: [-16, 96], z: 1.4, at: [300, 252], rt: 47, r: 7.5, rs: 4.9, peak: 50, row: [0, 1, 2, 3, 5, 6], hops: [0, 1, 2], bleed: true, count: [16, 40], side: 'narrow' },
  compact: { f: 0.6, cam1: [-279, 58], z: 1, at: [174, 256], rt: 50, r: 10.2, rs: 6.3, peak: 0, row: [1, 2, 3, 5], hops: [2], side: 'compact' },
};
GEO.mid = { ...GEO.desktop, f: 0.764, cam1: [0, 26], at: [520, 260], rt: 69, r: 11, rs: 7, peak: 80, count: [28, 44], lens: [120, 142, 94] };

/** the measures of the contact and of the pins, from the layout's */
function sizes(G) {
  const { r, rs, rt } = G, cup = 1.2 * r, gr = Math.max(4.4, rt * 0.125);
  // (mhc: a healthy cell's pin; hold: the cancer cell's, whose changed residue stands higher)
  const mhc = { r, len: 0.42 * r }, hold = { r, len: 0.15 * r }, tcr = { cup, len: 1.34 * cup }, free = { cup: 0.8 * cup, len: 1.2 * cup };
  const rl = Math.max(4.6, 0.66 * r), rp = Math.max(4.8, 0.76 * r);
  const seatHot = F.REACH.mut(hold).dock, floor = F.REACH.tcr(tcr).dock;
  return {
    r, mhc, hold, tcr, free, disp: { r: rs, len: 0.7 * rs },
    // how far from its foot each peptide holds the cup's floor: seated on the knob, or down on the flat lid
    seatHot, seatSelf: mhc.len + 2.55 * r, floor, gap: seatHot + floor,
    D0: 0.55 * rt, Dp: 0.61 * rt,        // the receptor's and PD-1's offsets left and right of the cells' axis
    pd1: { r: rp }, pdl1: { r: rl, len: 0.9 * rl }, pd1s: { r: 0.66 * rp, len: 1.05 * rp }, pdl1s: { r: 0.85 * rs, len: 1.1 * rs },
    chip: Math.max(8, 0.92 * r), ring: 2.55 * r,
    gr, dr: gr * 1.26,                   // a granule, and a docked one's dome
    y: 1.35 * r, slide: 1.2 * r, lean: 20,   // the drug's size, how far PD-L1 slides in, the way PD-1 leans once it is held
  };
}

const NAMES = {
  tcell: ['Killer T cell', ['a CD8 T cell: it kills cells', 'whose peptides its receptor fits']],
  receptor: ['T-cell receptor', ['reads a peptide and the MHC', 'molecule holding it']],
  self: ['Self peptide', ['a fragment of the cell’s own', 'protein, held by MHC class I']],
  hot: ['Unfamiliar peptide', ['made from a mutated protein,', 'held by MHC class I']],
  healthy: ['Healthy cell', ['displays only self peptides']],
  cancer: ['Cancer cell', ['mostly self peptides, a few', 'unfamiliar ones; PD-L1 too']],
  dying: ['Dying cancer cell', ['apoptosis: it shrinks', 'and breaks apart']],
  pd1: ['PD-1', ['an inhibitory receptor on', 'the T cell: a brake']],
  pdl1: ['PD-L1', ['on the cancer cell; it binds', 'PD-1 and holds the attack back']],
  granule: ['Lytic granule', ['holds perforin and granzymes,', 'released at the contact to kill']],
  drug: ['Anti-PD-1 antibody', ['a checkpoint inhibitor: it covers', 'PD-1, so PD-L1 cannot bind']],
  plus: ['Recognition (+)', ['the receptor binds the unfamiliar', 'peptide: an activating signal']],
  minus: ['Inhibitory signal (−)', ['PD-L1 bound to PD-1', 'holds the attack back']],
};
const ORDER = ['tcell', 'receptor', 'self', 'hot', 'plus', 'pd1', 'pdl1', 'minus', 'drug', 'granule', 'healthy', 'cancer', 'dying'];

// ------------------------------------------------------------------ geometry helpers
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
/** the point of a cell's outline at x: on its upper side, or its lower */
function atX(cell, x, up = true) {
  let a = up ? 182 : 178, b = up ? 358 : 2;
  for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (cell.edge(m, 0)[0] < x) a = m; else b = m; }
  return cell.edge((a + b) / 2, 0);
}
/** the outline of a cell as n boxes, one under another, mapped to the plate: what a name card keeps off */
function slabs(cell, n, map = (q) => q) {
  const pts = Array.from({ length: 120 }, (_, i) => map(cell.edge(3 * i, 0))), ys = pts.map((q) => q[1]), y0 = Math.min(...ys), h = (Math.max(...ys) - y0) / n;
  return Array.from({ length: n }, (_, i) => {
    const a = y0 + i * h, xs = pts.filter((q) => q[1] >= a - 2 && q[1] <= a + h + 2).map((q) => q[0]);
    return { x0: Math.min(...xs), y0: a, x1: Math.max(...xs), y1: a + h };
  });
}
/** a polygon drawn in by d on every side (clockwise on the page) */
function inset(pts, d) {
  const n = pts.length, L = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  return pts.map((q, i) => { const a = L(pts[(i + n - 1) % n], q), b = L(q, pts[(i + 1) % n]), m = [-(a[1] + b[1]), a[0] + b[0]], k = Math.max(0.5, 1 + a[0] * b[0] + a[1] * b[1]); return [q[0] + (d * m[0]) / k, q[1] + (d * m[1]) / k]; });
}
// how the cancer cell dies: its blebs [deg, height], the pieces of its nucleus [u, v, size] and the bodies come
// away from it [deg, distance, size, whether one holds chromatin], in shares of its radius; no bleb in the contact, and
// the bodies in the room it leaves between its neighbours
const DYING = {
  shrink: 0.79,
  blebs: [[-27, 0.16], [0, 0.27], [31, 0.14], [58, 0.25], [88, 0.13], [116, 0.21], [146, 0.29], [180, 0.14], [208, 0.24]],
  fragments: [[-0.18, -0.03, 0.235], [0.24, 0.13, 0.155], [0, 0.38, 0.13], [0.19, -0.21, 0.09], [-0.42, 0.28, 0.08]],
  bodies: [[17, 1.16, 0.1, true], [97, 1.13, 0.085, false], [168, 1.12, 0.09, true], [72, 1.27, 0.055, false]],
};

// ================================================================== mount
export default async function mount(fig, ctx) {
  const { gsap } = ctx;
  let E = null;          // what draw() drew for the current layout
  let stepper = null;
  const names = F.namer(ctx, { chars: 36, order: ORDER, keepOut: () => (E ? E.keep(stepper?.index ?? 0) : []), onChange: seat });
  const set = (el, v) => { if (el) gsap.set(el, v); };
  const show = (els, v) => { for (const el of [els].flat(3)) if (el) F.setAutoAlpha(el, v); };
  const nm = (node, key, extra = {}) => { names.add(node, { kind: key, name: NAMES[key][0], gloss: NAMES[key][1], fill: extra.fill || INK.type, ...extra }); node.setAttribute('data-hb', key); return node; };
  /** where a card stands. On the phone: in the band under the cell, in place of the outcome's name, its ring alone on the
   *  drawing. On the other plates: where the state's own label for the same thing stands, which steps aside for it, its
   *  line running to the ring as the label's leader does; a thing without a label keeps the namer's place. The dying
   *  cell's ring is a line round its outline, under what meets it at the contact. */
  function seat(rec) {
    show(E?.halo, 0);
    const layer = rec && E?.root.querySelector(':scope > .fk-card'), plate = layer?.querySelector('.fk-card-plate'), words = layer?.querySelector(':scope > g'), ring = layer?.firstElementChild;
    if (!plate || !words) return;
    const n = (el, k) => Number(el.getAttribute(k)), k = stepper?.index ?? 0, { w, h } = E.L, W = n(plate, 'width'), H = n(plate, 'height'), P = 10;
    const x0 = n(plate, 'x'), y0 = n(plate, 'y'), [tx, ty] = words.getAttribute('transform').match(/-?[\d.]+/g).map(Number), lead = layer.querySelector('.fk-lead');
    const move = (x, y) => { plate.setAttribute('x', F.fx(x)); plate.setAttribute('y', F.fx(y)); words.setAttribute('transform', `translate(${F.fx(tx + x - x0)},${F.fx(ty + y - y0)})`); };
    const dying = rec.kind === 'dying';
    if (dying) { ring.setAttribute('visibility', 'hidden'); show(E.halo, 1); }
    if (E.C) { lead?.remove(); move(F.clamp(E.band[0] - W / 2, 6, w - 6 - W), Math.min(E.band[1], h - 6 - H)); return; }
    const labs = E.labsS[`s${k + 1}`].map((g) => E.labsS.info.get(g)).filter(Boolean), one = rec.node.hasAttribute('data-hb-at') || ['tcell', 'cancer', 'dying'].includes(rec.kind);
    const twin = one && (labs.find((q) => q.of === rec.kind) || (E.G.side === 'narrow' && !k && rec.kind === 'receptor' && E.flank));
    if (!twin) return;
    // the two names on one line; inside the plate, and clear of the labels above and below
    const end = twin.anchor === 'end', x = F.clamp(end ? twin.x + 4 - W : twin.x - P, 6, w - 6 - W);
    let y = twin.y - (ty - y0);
    for (const q of labs) if (q !== twin && q.box.x0 < x + W && q.box.x1 > x) y = q.y > twin.y ? Math.min(y, q.y - 24 - H) : Math.max(y, q.box.y1 + 1);
    move(x, y);
    // its line: from the side that faces the drawing, level where the ring lets it
    const px = end ? x + W : x, level = (v) => F.clamp(v, y + 8, y + H - 8);
    let q;
    if (dying) q = E.haloAt;
    else if (ring.tagName === 'circle') {
      // (in step 2 it passes over the "+" that stands beside the ring)
      const cx = n(ring, 'cx'), cy = n(ring, 'cy'), R = n(ring, 'r'), at = level(rec.kind === 'hot' && k === 1 ? E.overPlus : cy), dy = at - cy, d = Math.hypot(px - cx, dy);
      q = Math.abs(dy) < 0.95 * R ? [cx + (end ? -1 : 1) * Math.sqrt(R * R - dy * dy), at] : [cx + ((px - cx) / d) * R, cy + (dy / d) * R];
    } else q = [n(ring, 'x') + (end ? 0 : n(ring, 'width')), rec.kind === 'pdl1' ? E.underMinus : F.clamp(level(n(ring, 'y') + n(ring, 'height') / 2), n(ring, 'y') + 6, n(ring, 'y') + n(ring, 'height') - 6)];
    (lead || F.el('path', { class: 'fk-lead' }, layer)).setAttribute('d', F.polyD([[px, level(q[1])], q]));
  }
  // the stage's tags: "Time compressed" joins from step 3 (FIGURE-AUDIT §4 rules 16, 17)
  ctx.tag('Not to scale');
  const timeTag = ctx.tag('Time compressed').el;

  // ---------------------------------------------------------------- draw (one layout)
  // The figure mounts with what step 1 shows. What only step 2 or 3 shows is drawn after that, while the page is at rest, or at
  // once when the step is asked for (late.at): in places made here in their order, named here, so that the keyboard finds the
  // same one of each kind first. At a yield the page has a turn.
  function* draw(root, L) {
    late.begin(root);
    const G = { ...(GEO[L.name] || GEO.desktop) }, S = sizes(G), C = G.side === 'compact', { f } = G, rt = G.rt;
    // the world, under the camera; the labels stand on the plate
    const cam = F.g(F.g(root, { transform: `translate(${G.cam1[0]} ${G.cam1[1]})` }), { class: 'hb-cam' });
    const ly = { row: F.g(cam), path: F.g(cam), cancer: F.g(cam), marks: F.g(cam), t: F.g(cam), spill: F.g(cam), front: F.g(cam), lens: F.g(root), labs: F.g(root, { class: 'hb-labels', style: 'pointer-events:none' }) };
    const W = (q) => [q[0] * f, q[1] * f], cx = WORLD.c.x * f, ctop = WORLD.c.top * f, rc = WORLD.c.r * f, cy = ctop + 0.94 * rc;
    const cam2 = { x: G.at[0] - G.cam1[0] - G.z * cx, y: G.at[1] - G.cam1[1] - G.z * ctop, scale: G.z };
    const M1 = (q) => add(q, G.cam1), M2 = (q) => M1([cam2.x + G.z * q[0], cam2.y + G.z * q[1]]);

    // ---- the killer T cell, drawn about (0, 0) and moved as a whole: crawling (A), and spread on its target (B). Its
    // foot is as far from its centre in both, and the pins of the contact are one set
    const D = 0.86 * rt, tG = F.g(ly.t), pinT = F.g(tG), tone8 = F.tone('cd8').text;
    const wA = F.g(tG), wB = F.g(tG), freeA = F.g(wA), freeB = F.g(wB);
    F.setAutoAlpha(wB, 0);
    const bodyA = nm(F.g(wA), 'tcell', { fill: tone8 }), bodyB = nm(F.g(wB), 'tcell', { fill: tone8 });
    const cell = { x: 0, y: 0, r: rt, kind: 'cd8', state: 'activated', granules: false, flat: { ang: 90, d: D } };
    const TA = F.tCell(bodyA, { ...cell, seed: 3, polarity: -8 });
    yield;
    const TB = F.tCell(bodyB, { ...cell, seed: 5, polarity: 90, nucleus: { at: [-0.13, -0.36] } });
    // the contact receptor, left of the axis, and the contact PD-1, right of it
    const pT = (x) => atX(TB, x, false), fT = pT(-S.D0), fP = pT(S.Dp);
    const cupW = nm(F.g(pinT, { 'data-hb-at': 'contact' }), 'receptor', { fill: ROLE.ink.text });
    F.tcrPin(cupW, { x: fT[0], y: D, ang: 90, ...S.tcr });
    const floor = D + S.floor;                               // how far below the T cell's centre its cup's floor is
    // (the drug's card in short lines on the narrow plate, where it stands between its ring and the edge)
    const wide = G.side === 'wide', drug = { fill: ROLE.drug.text, ...(G.side === 'narrow' && { gloss: ['a checkpoint inhibitor:', 'it covers PD-1, so', 'PD-L1 cannot bind'] }) };
    // the other receptors and PD-1, round its sides and back: the same molecules, smaller, free
    const freePins = (step, p, cellT, tcr, pd) => {
      const drugs = [];
      for (const a of tcr) {
        const w = nm(F.g(p), 'receptor', { fill: ROLE.ink.text });
        late.at(step, () => { const [x, y, na] = cellT.edge(a, 0); F.tcrPin(w, { x, y, ang: na, ...S.free }); });
      }
      for (const [a, arm] of pd) {
        const w = nm(F.g(p), 'pd1', { fill: ROLE.ink.text }), yw = arm ? nm(F.g(p), 'drug', drug) : null;
        if (yw) { F.setAutoAlpha(yw, 0); drugs.push(yw); }
        late.at(step, () => {
          const [x, y, na] = cellT.edge(a, 0), pin = F.pd1Pin(w, { x, y, ang: na, ...S.pd1s });
          if (yw) F.yPin(yw, { tip: pin.tip, ang: na, arm, size: 0.8 * S.y, lobed: true });
        });
      }
      return drugs;
    };
    freePins(0, freeA, TA, wide ? [214, 318, 12] : [222, 322], [[250], [288]]);
    const upper = freePins(1, freeB, TB, wide ? [199, 336, 226] : [226, 318], [[254, 2], [293, 1]]);
    yield;

    // ---- the cancer cell: alive, and dead (apoptotic), both under the contact
    const cWrap = F.g(ly.cancer), e = E = { G, S, C, L, root };
    F.setAutoAlpha(cWrap, 0);
    const wash = F.g(cWrap, { class: 'fk-ground', 'pointer-events': 'none' }), pinsC = [];
    const liveW = nm(F.g(cWrap), 'cancer', { fill: F.tone('cancer').text });
    const live = F.cancerCell(liveW, { x: cx, y: cy, r: rc, seed: 3, flat: { ang: 270, d: 0.94 * rc } });
    const deadW = F.g(cWrap), halo = F.g(cWrap, { class: 'fk-ground', 'pointer-events': 'none' }), pinG = F.g(cWrap);
    for (const n of [wash, deadW, halo]) F.setAutoAlpha(n, 0);
    nm(deadW, 'dying', { fill: F.tone('cancer').text, at: () => [...M2([dead.x, dead.y + dead.dy]), dead.r * 1.2 * G.z] });
    // the contact holder (the unfamiliar peptide), upright, left of the axis
    const hC = [cx + fT[0], atX(live, cx + fT[0])[1]];
    let dead = null;
    const onDead = (x) => { const q = atX(dead, x); return [q[0], q[1] + dead.dy, q[2]]; };
    late.at(2, () => {
      dead = F.dyingCell(F.g(deadW), { x: cx, y: cy - 0.2 * rc, r: rc, entity: 'cancer', seed: 3, rot: 60, ...DYING });
      // The cell shrinks up to its contact: what is left of it hangs from the receptor, which stays seated
      dead.dy = hC[1] - atX(dead, hC[0])[1];
      deadW.firstChild.setAttribute('transform', `translate(0 ${F.fx(dead.dy)})`);
      // its ring while its card is open: a line round its own outline
      const round = Array.from({ length: 121 }, (_, i) => add(dead.edge(3 * i, 6.5 / G.z).slice(0, 2), [0, dead.dy]));
      F.el('path', { d: F.polyD(round, true), fill: 'none', stroke: INK.type, 'stroke-width': 1.5 / G.z, 'stroke-linejoin': 'round' }, halo);
      e.haloAt = M2(add(dead.edge(326, 6.5 / G.z), [0, dead.dy]));
    });
    // drawn in front of the T cell, so the receptor's hit pad does not cover the peptide inside its cup
    const holdF = F.g(ly.front);
    F.setAutoAlpha(holdF, 0);
    const holdW = nm(F.g(holdF, { 'data-hb-at': 'contact' }), 'hot', { fill: ROLE.hot.text });
    late.at(1, () => { e.holdC = F.mutPin(holdW, { x: hC[0], y: hC[1], ang: 270, ...S.hold }); });
    // where the T cell docks: its cup's floor on the knob
    const tDock = [cx, hC[1] - S.seatHot - floor], tAppr = [tDock[0], tDock[1] - 0.45 * rt], fPw = add(tDock, fP);

    // PD-L1 at the contact, right of the axis, and the contact PD-1 above it: one length in every state,
    // the pair spanning the gap the receptor and holder span (FIGURE-AUDIT §4 rule 7)
    const lC = atX(live, cx + S.Dp);
    const pdl1W = nm(F.g(pinG, { 'data-hb-at': 'contact' }), 'pdl1', { fill: ROLE.brake.text });
    const pdl1 = F.pdl1Pin(pdl1W, { x: lC[0], y: lC[1], ang: 270, ...S.pdl1 });
    pinsC.push({ w: pdl1W, to: () => { const lD = onDead(cx + S.Dp); return [lD[0] - lC[0], lD[1] - lC[1]]; } });
    const rp = S.pd1.r, lenP = Math.max(0.9 * rp, lC[1] - fPw[1] - pdl1.reach.dock - 0.8 * rp);
    const pdArm = F.g(nm(F.g(pinT, { 'data-hb-at': 'contact' }), 'pd1', { fill: ROLE.ink.text }));
    F.pd1Pin(pdArm, { x: fP[0], y: fP[1], ang: 90, len: lenP, r: rp });
    // the antibody that will hold it by one arm, drawn where it binds once PD-1 has leaned away
    const yC = nm(F.g(tG, { 'data-hb-at': 'contact' }), 'drug', drug);
    F.setAutoAlpha(yC, 0);
    late.at(2, () => { e.yPinC = F.yPin(yC, { tip: F.polar(fP[0], fP[1], lenP + 0.85 * rp, S.lean), ang: S.lean, arm: 1, size: S.y, lobed: true }); });
    // before the brake PD-L1 stands further out on the membrane, upright to it, and slides in along it
    // (lateral diffusion) until it stands under PD-1: { x, y, rotation } keyframes about its foot
    const slide = { x: [], y: [], rotation: [] };
    late.at(1, () => {
      for (let i = 0; i <= 8; i++) {
        const t = i / 8, [x, y, na] = atX(live, cx + S.Dp + S.slide * (1 - t));
        slide.x.push(x - lC[0]); slide.y.push(y - lC[1]);
        slide.rotation.push((((na - 270) % 360 + 540) % 360 - 180) * (1 - t));
      }
    });
    // the rest of its display, on what the tissue leaves free of it: mostly self, one more unfamiliar peptide, PD-L1
    for (const [a, kind, a1 = a] of [...(wide ? [[200, 'self'], [214, 'self'], [229, 'pdl1']] : [[198, 'self']]), [307, 'self', 312], [320, 'hot', 341], [334, 'self', 357]]) {
      const [x, y, na] = live.edge(a, 0);
      const w = nm(F.g(pinG), kind, { fill: kind === 'hot' ? ROLE.hot.text : kind === 'pdl1' ? ROLE.brake.text : ROLE.self.text });
      late.at(1, () => { if (kind === 'pdl1') F.pdl1Pin(w, { x, y, ang: na, ...S.pdl1s }); else (kind === 'hot' ? F.mutPin : F.mhcPin)(w, { x, y, ang: na, ...S.disp }); });
      pinsC.push({ w, to: () => { const q = dead.edge(a1, 0); return [q[0] - x, q[1] + dead.dy - y]; } });
    }
    late.at(2, () => { for (const q of pinsC) q.d = q.to(); });   // how far each goes as the cell shrinks
    yield;

    // ---- the tissue: a row of healthy cells pressed wall to wall and against the cancer cell, and, where the plate
    // runs on below them, the tops of the next row
    const rowW = F.g(ly.row), under = F.g(rowW), walls = WORLD.walls, foot = (i) => W(WORLD.cells[i].foot);
    const rim = (a, o = 0) => live.edge(a, o * f).slice(0, 2), B4 = rim(131, 9), B5 = rim(50, 9);
    const outlineOf = (i) => {
      const q = WORLD.cells[i], a = walls[i], b = walls[i + 1];
      return [
        ...(a ? [W(a[0])] : [rim(347)]), ...q.crown.map(W),
        ...(b ? [W(b[0]), W(b[1])] : [...[192, 178, 164, 151, 140].map((d) => rim(d)), B4]), W(q.foot),
        ...(a ? [W(a[1])] : [B5, ...[41, 29, 15, 1].map((d) => rim(d))]),
      ];
    };
    const draw1 = (p, pts, { at, ...o }) => {
      const mean = (k) => (Math.min(...pts.map((q) => q[k])) + Math.max(...pts.map((q) => q[k]))) / 2, [x, y] = at || [mean(0), mean(1)];
      return F.shapedCell(p, { x, y, r: 148 * f, shape: F.roundedD(inset(pts, 2.6 * f).map((q) => [q[0] - x, q[1] - y]), 30 * f), entity: 'healthy', ...o });
    };
    if (G.bleed) {
      const low = L.h + 24, lean = [-0.13, 0.17, -0.05, 0.12, 0, -0.14, 0.1];
      // (its walls lean each its own way: by the foot above them)
      const wall = (i) => { const [x, y] = foot(i); return [x + lean[i] * (low - y), low]; };
      const next = (a, pts, b) => draw1(under, [...(a == null ? [W([-190, 670])] : [foot(a)]), ...pts, ...(b == null ? [] : [foot(b), wall(b)]), a == null ? [-190 * f, low] : wall(a)], { emph: 'context', nucleus: false, level: 'M' });
      F.el('path', { d: `M-60 ${F.fx(436 * f)}H${F.fx(2300 * f)}V${low}H-60Z`, fill: F.GROUND.healthy, class: 'fk-ground' }, under);
      next(null, [W(walls[0][1])], 0);
      for (const k of [1, 2, 3]) next(k - 1, [W(walls[k][1])], k);
      yield;
      next(3, [B4, ...[118, 104, 90, 76, 62].map((d) => rim(d, 4)), B5], 5);
      next(5, [W(walls[6][1])], 6);
      yield;
    }
    const HC = F.tone('healthy');
    const cells = [];
    for (const i of G.row) {
      const q = WORLD.cells[i], w = F.g(rowW), body = nm(F.g(w), 'healthy', { fill: HC.text }), pg = F.g(w), [nx, ny, nr] = q.nuc;
      const c = draw1(body, outlineOf(i), { at: W([nx, ny]), seed: q.seed, nucleus: { at: [0, 0], r: nr / 148 } });
      if (148 * f > 80) F.put(c.grp, [[-78, 62, -48], [84, -44, 28], [-34, -88, 74]].slice(0, 2 + (i % 2)).map(([u, v, t]) => F.cellParts.mito(...W([nx + u, ny + v]), 28 * f, 6.2 * f, t + 11 * i, F.cellSet('healthy').cyt, HC.ink)).join(''));
      for (const o of q.pins) {
        if (C && i === 3 && o < 0) continue;   // (there the phone's name for PD-1 stands)
        const [x, y, na] = atX(c, (q.at + o) * f); F.mhcPin(nm(F.g(pg), 'self', { fill: ROLE.self.text }), { x, y, ang: na, ...S.disp });
      }
      yield;
      if (!G.hops.includes(i)) { cells.push({ c }); continue; }
      // the pin the T cell touches: drawn at the contact's scale, upright, at the cell's top
      const [x, y] = atX(c, q.at * f);
      F.mhcPin(nm(F.g(pg), 'self', { fill: ROLE.self.text }), { x, y, ang: 270, ...S.mhc });
      cells.push({ c, foot: [x, y], seat: [x, y - S.seatSelf] });
    }
    const stops = cells.filter((q) => q.seat), last = stops[stops.length - 1];

    // ---- the marks at the contact (world): the recognition ring with its "+", and the brake's "−"
    const ringG = F.g(ly.marks), minusG = F.g(ly.marks), headE = [fPw[0], fPw[1] + lenP], minusAt = [fPw[0] + rp + S.chip + 6, headE[1] + 0.5 * rp];
    for (const n of [ringG, minusG]) F.setAutoAlpha(n, 0);
    late.at(1, () => {
      const at = e.ringAt = [e.holdC.head[0], e.holdC.head[1] - 0.12 * S.r];
      const rec = F.recognition(ringG, { x: at[0], y: at[1], r: S.ring, chipR: S.chip, ang: 180, gap: 4 });
      e.plus = nm(rec.chip, 'plus', { fill: ROLE.go.text });
      e.plusAt = [at[0] - S.ring - 4 - S.chip, at[1]];
      e.overPlus = M2([0, e.plusAt[1] - S.chip])[1] - 5;
      nm(minusG, 'minus', { fill: ROLE.brake.text });
      F.chip(minusG, { x: minusAt[0], y: minusAt[1], r: S.chip, sign: -1, state: 'on' });
    });

    // ---- six granules: behind the nucleus while it crawls, held on the far side of the nucleus in step 2. In step 3 two
    // move to the contact, between the receptor and PD-1 (the release site beside the receptors), and open there as
    // domes; the other four mass behind them
    const loc = ([a, b]) => [a * rt, b * rt], size = [1.05, 0.92, 1, 1.1, 0.96, 0.9];
    const gran = (p, at) => at.map(([x, y], i) => { const w = nm(F.g(p), 'granule', { fill: ROLE.pay.text }); F.granule(w, { x, y, r: S.gr * size[i], seed: i + 2 }); return w; });
    gran(wA, [[-1.24, 0.04], [-1.05, -0.17], [-1.04, 0.26], [-0.86, 0.5], [-0.9, -0.44], [-0.6, 0.62]].map(loc));
    const rest = [[0.62, -0.74], [0.85, -0.55], [0.63, -0.42], [0.92, -0.24], [0.69, -0.12], [0.88, 0.09]].map(loc);
    late.at(1, () => { e.grs = gran(wB, rest); });
    let site = null;
    late.at(2, () => {
      const mid = (-S.D0 + 1.66 * S.r + S.Dp - 0.5 * S.pd1.r) / 2, dx0 = 1.06 * S.dr;   // halfway from the cup's side to PD-1's stalk
      site = [mid - dx0, mid + dx0].map((x) => [x, pT(x)[1] - 0.4]);
      const fwd = [loc([0.46, 0.36]), [site[1][0], site[1][1] - S.dr * 0.6], loc([0.2, 0.44]), loc([0.68, 0.5]), loc([-0.12, 0.5]), [site[0][0], site[0][1] - S.dr * 0.6]];
      e.domes = site.map(([x, y]) => { const w = nm(F.g(wB), 'granule', { fill: ROLE.pay.text }); F.granule(w, { x, y, r: S.dr, docked: true }); return w; });
      e.grTo = e.grs.map((_, i) => [fwd[i][0] - rest[i][0], fwd[i][1] - rest[i][1]]);
      F.setAutoAlpha(e.domes, 0);
    });
    late.at(2, () => {
      // their contents in the closed cleft, from the domes' mouths to the cancer cell's surface: [kind, across, down, turn]
      const ps = Math.max(0.92, S.r * 0.103), x0 = tDock[0] - S.D0 + 1.62 * S.r + 5 * ps, x1 = lC[0] - 1.1 * S.pdl1.r - 4.6 * ps;
      e.spill = [['granzyme', 0.2, 0.06], ['perforin', 0.86, 0.06, 74], ['perforin', 0.02, 0.45, 102], ['granzyme', 0.6, 0.4], ['granzyme', 1.02, 0.56], ['perforin', 0.34, 0.78, 66], ['granzyme', 0.04, 0.97], ['perforin', 0.72, 0.94, 98]].map(([kind, u, v, ang]) => {
        const x = F.lerp(x0, x1, u), yT = tDock[1] + pT(x - tDock[0])[1] + 6.4 * ps, yB = onDead(x)[1] - 6 * ps, y = F.lerp(yT, yB, v), from = tDock[0] + site[u < 0.5 ? 0 : 1][0];
        const c = nm(F.g(ly.spill), 'granule', { fill: ROLE.pay.text });
        if (kind === 'perforin') F.perforin(c, { x, y, ang, s: ps }); else F.granzyme(c, { x, y, s: ps });
        return { c, at: [x, y], v, from: [from - x, yT - 6 * ps - y] };
      });
      F.setAutoAlpha(e.spill.map((q) => q.c), 0);
    });
    late.at(2, () => {
      // the contact is closed: what the granules let out stays in the room between the two membranes, from the receptor's
      // side to PD-L1's, where the T cell's foot ends (the lens's wash, of what a granule holds; it lies under both cells)
      const wx = [tDock[0] - S.D0 - 1.75 * S.r, lC[0] + 1.25 * S.pdl1.r], over = Array.from({ length: 17 }, (_, i) => F.lerp(wx[0], wx[1], i / 16));
      const roof = over.map((x) => [x, tDock[1] + pT(x - tDock[0])[1] - 1]), sill = over.map((x) => [x, onDead(x)[1] + 4]).reverse(), bow = 0.42 * S.r;
      const side = (a, b, k) => `Q${F.fx((a[0] + b[0]) / 2 + 2 * k * bow)},${F.fx((a[1] + b[1]) / 2)} ${F.fx(b[0])},${F.fx(b[1])}`;
      F.el('path', { d: `${F.polyD(roof)}${side(roof[16], sill[0], -1)}${F.polyD(sill).replace('M', 'L')}${side(sill[16], roof[0], 1)}Z`, fill: F.mix(GRANULE.paper, GRANULE.base, 0.14), 'fill-opacity': 0.85 }, wash);
    });
    yield;

    // ---- step 1: the patrol. The T cell at each cell it checks: its cup down on that cell's flat peptide
    const dockOn = (q) => [q.seat[0] - fT[0], q.seat[1] - floor], tS1 = dockOn(last);
    // its route: the receptor's cup from the left, down to each cell's holder and up again
    const tip = stops.map((q) => q.seat), lidTop = stops.map((q) => [q.foot[0], q.foot[1] - S.mhc.len - 1.3 * S.r - 4]);
    const top = Math.min(...tip.map((q) => q[1])) - G.peak, hops = [];
    if (C) {
      const q = tip[0], x = -24 - G.cam1[0];
      hops.push([[x, q[1] - 118], [x + 62, q[1] - 126], [q[0] - 48, q[1] - 92], [q[0] - 9, q[1] - 32], q]);
    } else {
      const e = 0.5 * G.peak;
      hops.push([[-34, top + 0.3 * e], [tip[0][0] - 1.6 * e, top + 0.25 * e], [tip[0][0] - 0.42 * e, tip[0][1] - 0.8 * e], tip[0]]);
      for (let i = 1; i < tip.length; i++) {
        const a = tip[i - 1], b = tip[i], mx = (a[0] + b[0]) / 2;
        hops.push([a, [a[0] + 0.42 * e, a[1] - 0.8 * e], [mx, top], [b[0] - 0.42 * e, b[1] - 0.8 * e], b]);
      }
    }
    const pathG = F.g(ly.path);
    const hopPaths = hops.map((pts, i) => {
      const sp = F.spline(pts, 60);
      // the dotted route touches down on the lid of each cell's pin, where the next hop leaves it, and stops short
      // of the T cell
      const way = pts.map((q, k) => (k === pts.length - 1 ? lidTop[i] : !k && i ? lidTop[i - 1] : q));
      const all = F.spline(way, 60).pts, at = all.findIndex((q) => Math.hypot(q[0] - tS1[0], q[1] - tS1[1]) < 1.5 * rt + 8);
      F.el('path', { d: F.polyD(at < 0 ? all : all.slice(0, at)), fill: 'none', stroke: INK.type3, 'stroke-width': 2.2, 'stroke-dasharray': '0.1 7.5', 'stroke-linecap': 'round' }, pathG);
      return { sp, el: pathG.lastElementChild };
    });
    // where it goes next: an arrow from its body
    const goOn = (cellT, at, deg, len, off = 14) => { const [x, y] = add(at, cellT.edge(deg, off).slice(0, 2)); return F.arrow(ly.path, [[x, y], [x + len, y - 0.62 * len]], { color: INK.type3, w: 1.6, head: 8 }); };
    const arrow = goOn(TA, tS1, 340, C ? 34 : 0.69 * rt);
    late.at(2, () => { e.arrow3 = goOn(TB, tDock, wide ? 314 : 330, C ? 26 : 0.6 * rt, wide ? 15 : 0.6 * rt); F.setAutoAlpha(e.arrow3, 0); });

    // ---- step 2's close-up, where the plate has room: the same contact as the molecules themselves, the
    // receptor's loops closed round the peptide's raised side chain. The recognition ring is its source
    // step 3's, in the same place: the contact while a granule opens into it. Its source takes in the receptor and the first dome
    const src = [cx + fT[0] + 0.2 * rt, (tDock[1] + D + hC[1]) / 2];
    const lazy = (make) => ({ grp: F.g(ly.lens, { style: { opacity: 0, visibility: 'hidden' } }), labs: [], cx: G.lens[0], cy: G.lens[1], R: G.lens[2], draw() { const at = make(this.grp); for (const [w, o] of this.labs) F.label(w, o(at)); } });
    const lens = G.lens ? lazy((p) => closeUp(p, G.lens, { ring: M2(e.ringAt), r: S.ring * G.z })) : null;
    const lens3 = G.lens ? lazy((p) => release(p, G.lens, { ring: M2(src), r: 0.52 * rt * G.z, half: 0.34 })) : null;

    // ---- labels
    Object.assign(e, { pinsC, pdl1W });   // (step 3's labels stand by them; a redraw writes those here and now)
    const labsS = e.labsS = buildLabels(ly.labs, { e, G, S, C, M1, M2, TA, TB, tS1, tDock, stops, last, hC, minusAt, fP, headE, lenP, pdl1, live, dead: () => dead, rest, lens, lens3 });
    late.at(1, () => { labsS.s2 = labsS.two(); F.setAutoAlpha(labsS.s2, 0); });
    late.at(1, () => lens?.draw());
    late.at(2, () => { labsS.s3 = labsS.three(); F.setAutoAlpha(labsS.s3, 0); });
    late.at(2, () => lens3?.draw());

    // what a name card keeps off, by step: the cells (measured once a card opens), what meets between them, and the lens
    const met = () => [cupW, holdW, pdArm, pdl1W, yC, e.plus, minusG], [lx, ly0, lr] = G.lens || [], cut = {};
    const bodies = (k) => (cut[k] ||= k ? slabs(k === 1 ? live : dead, 6, M2) : slabs(last.c, 3, M1));
    const keepOff = (k) => [k ? bodyB : bodyA, ...met(), ...bodies(k), ...(k && G.lens ? [[lx - 0.8 * lr, ly0 - lr, 1.6 * lr, 2 * lr]] : [])];

    Object.assign(e, {
      cam, cam2, tG, wA, wB, tS1, tDock, tAppr, rowW, cWrap: [cWrap, holdF], liveW, deadW, pinsC, ringG, minusG, pathG, hopPaths, arrow, lens, lens3, D0: -fT[0], keep: keepOff, halo,
      flank: { anchor: 'end', x: M1([tS1[0] + Math.min(...TA.poly().map((q) => q[0])), 0])[0] - 12, y: M1(last.foot)[1] - 68 }, band: [M2([cx, 0])[0], labsS.foot + 11],
      underMinus: M2([0, minusAt[1] + S.chip])[1] + 9, wash, pdArm, fP, pdl1W, lC, slide, upper, yC, floor,
    });
    late.reset();
  }

  /** the contact at molecular scale, as in the lens of the page's cover, in a lens [x, y, radius] → { pep, mhc }, where its labels' leaders end */
  function closeUp(p, [cx, cy, R], source) {
    cone(p, [cx, cy, R], source);
    const lp = F.loupe(p, { cx, cy, r: R }), s = R / 10.6;
    const I = lp.inner, B = F.contactGround(I, { box: [-R, -R, R, R], round: R, s, top: 'cd8', bottom: 'cancer', over: 2, level: 'bands' });
    const m = F.mhc1(nm(F.g(I), 'hot', { fill: ROLE.hot.text }), { ...B.foot('bottom', 0), s, peptide: 'neo', labels: false });
    F.tcr(nm(F.g(I), 'receptor', { fill: ROLE.ink.text }), { ...B.foot('top', 0), s, labels: false });
    return { pep: lp.map(...m.at.peptide[4]), mhc: lp.map(...m.at.floor) };
  }
  /** the closed contact in a lens while a granule opens into it: the receptor on its peptide, the granule's wall one with the T cell's membrane, its contents in the cleft → { wall } */
  function release(p, [cx, cy, R], source) {
    cone(p, [cx, cy, R], source);
    F.sourceRing(p, { x: source.ring[0], y: source.ring[1], r: source.r });
    const lp = F.loupe(p, { cx, cy, r: R }), s = R / 26.5, gx = 0.3 * R, tx = -0.4 * R;
    const I = lp.inner, B = F.contactGround(I, { box: [-R, -R, R, R], round: R, s, y: 0.23 * R, top: 'cd8', bottom: 'cancer', over: 2, level: 'bands' });
    // (the granule first: the T cell's membrane is drawn anew with it, and the receptor's helices cross that membrane)
    const gr = nm(F.g(I), 'granule', { fill: ROLE.pay.text }), open = F.fusedGranule(gr, { band: B.top, x: gx, rx: 0.2 * R, ry: 0.19 * R, held: 7, run: 0.6 * R, spread: 0.24 * R, seed: 3 });
    F.mhc1(nm(F.g(I), 'hot', { fill: ROLE.hot.text }), { ...B.foot('bottom', tx), s, peptide: 'neo', labels: false });
    F.tcr(nm(F.g(I), 'receptor', { fill: ROLE.ink.text }), { ...B.foot('top', tx), s, labels: false });
    return { wall: lp.map(...open.near(0.8 * R, 0.1 * R)) };
  }
  /** a lens's two lines: they leave the source's ring on the side that faces the lens and touch the lens above and below, over ground, between the T cell's flank and the cancer cell's shoulder */
  function cone(p, [cx, cy, R], { ring: [rx, ry], r, half = 0.62 }) {
    const to = Math.atan2(cy - ry, cx - rx);
    for (const sg of [-1, 1]) {
      const a = to + sg * half, q = [rx + r * Math.cos(a), ry + r * Math.sin(a)], d = Math.hypot(cx - q[0], cy - q[1]), b = Math.atan2(cy - q[1], cx - q[0]) + sg * Math.asin(R / d), l = Math.sqrt(d * d - R * R);
      F.el('path', { d: F.polyD([q, [q[0] + l * Math.cos(b), q[1] + l * Math.sin(b)]]), fill: 'none', stroke: INK.lead, 'stroke-width': 1 }, p);
    }
  }

  // ---------------------------------------------------------------- labels, per layout
  function buildLabels(p, q) {
    const { G, S, C, M1, M2, last } = q, r = S.r, z = G.z, n = G.side === 'narrow', big = G.f > 0.9;
    const info = new Map(), lab = (o) => { const q = F.label(F.g(p), o); info.set(q.grp, { ...o, box: q.box }); return q.grp; }, later = (lens, o) => { const w = F.g(p); lens.labs.push([w, o]); return w; }, tx = (e) => F.tone(e).text, on = (cell, deg, o) => cell.edge(deg, o).slice(0, 2);
    const T1 = M1(q.tS1), T2 = M2(q.tDock), rT = G.rt, R2 = G.rt * z;
    const minus = M2(q.minusAt), chip = S.chip * z;
    // where the leaders end: the platform's left side, the peptide's crown, PD-L1, PD-1 in the pair and in the patrol, a
    // granule at rest, the lid of the cell it is touching
    const hb = M2(add(q.hC, [-1.12 * r, -(S.hold.len + 0.25 * r)])), knob = M2(add(q.hC, [-0.3 * r, -(S.hold.len + 1.7 * r)]));
    const pdl1L = M2(add(q.pdl1.head, [S.pdl1.r * 0.6, S.pdl1.r * 0.5])); if (n) pdl1L[1] = Math.max(pdl1L[1], minus[1] + chip + 4);
    const pd1R = M2([q.headE[0] + S.pd1.r * 0.5, q.headE[1] - S.pd1.r * 0.45]);
    const gran = M2(add(q.tDock, q.rest[C ? 1 : 3])), lid = (sg) => M1(add(last.foot, [sg * 0.96 * r, -(S.mhc.len + 0.98 * r)]));
    const pd1S1 = [T1[0] + q.fP[0] + 0.8 * S.pd1.r, T1[1] + q.fP[1] + q.lenP], stem = () => M2(add(q.tDock, q.e.yPinC.at.sign)), out = { info };   // (two() and three() draw the labels of steps 2 and 3)
    // the pair apart in step 3: on PD-1 leaning away under its antibody, on PD-L1 where the shrinking cell takes it. PD-1's name stands in its own blue in the antibody's label
    const pd1Off = () => M2(add(q.tDock, F.polar(...F.polar(q.fP[0], q.fP[1], q.lenP, S.lean), 0.62 * S.pd1.r, -48))), pdl1Off = () => M2(add(add(q.pdl1.head, q.e.pinsC.find((o) => o.w === q.e.pdl1W).d), [S.pdl1.r * 0.6, S.pdl1.r * 0.5]));
    const PD1 = ['PD-1', null, ROLE.ink.text];
    const foot = Math.max(...Array.from({ length: 13 }, (_, i) => M2(on(q.live, 30 + 10 * i, 0))[1]));
    out.foot = foot;
    if (C) {
      // ---- phone: names on top, the signs in the T cell's flanks, the outcome under the cell.
      // Step 1 shows the one cell it is touching, so no count: the plate has room for no other
      out.s1 = [
        lab({ x: T1[0], y: T1[1] - rT * 1.4 - 26, name: 'Killer T cell', anchor: 'middle', fill: tx('cd8') }),
        lab({ x: 10, y: lid(-1)[1] - 76, name: 'Loose fit', gloss: ['a self peptide', 'gives this receptor', 'too little to grip:', 'it moves on'], fill: INK.type, from: [84, lid(-1)[1] - 15], to: lid(-1) }),
        lab({ x: 318, y: pd1S1[1] - 2, name: 'PD-1', gloss: ['a brake on', 'the T cell'], anchor: 'end', fill: ROLE.ink.text, to: pd1S1 }),
        lab({ x: 164, y: foot + 34, name: 'Healthy cell', gloss: ['displays only self peptides,', 'held by MHC class I'], anchor: 'middle', fill: tx('healthy') }),
      ];
      out.count = [];
      const top = () => M2(q.e.plusAt)[1] - 92;
      out.two = () => { const plus = M2(q.e.plusAt), yF = top(); return [
        lab({ x: T2[0], y: T2[1] - rT * 1.36 - 54, name: 'Killer T cell', gloss: ['its granules stay back'], anchor: 'middle', fill: tx('cd8'), to: gran }),
        lab({ x: 10, y: yF, name: 'Fits: +', gloss: ['an unfamiliar', 'peptide fills', 'the receptor'], fill: ROLE.go.text, from: [48, yF + 54], to: [plus[0] - chip * 0.5, plus[1] - chip * 0.86] }),
        lab({ x: 8, y: hb[1] + 20, name: 'MHC class I', gloss: ['holds it'], fill: ROLE.self.text, to: hb }),
        lab({ x: 318, y: yF, name: 'Brake: −', gloss: ['PD-L1 on the', 'cancer cell', 'binds PD-1'], anchor: 'end', fill: ROLE.brake.text, from: [280, yF + 54], to: [minus[0] + chip * 0.5, minus[1] - chip * 0.86] }),
        lab({ x: T2[0], y: foot + 34, name: 'Cancer cell', gloss: ['recognized, yet it survives'], anchor: 'middle', fill: tx('cancer') }),
      ]; };
      out.three = () => { const yF = top(), sign = stem(); return [
        lab({ x: 10, y: T2[1] - rT * 1.36 - 32, name: 'Killer T cell', gloss: ['releases its', 'granules, then', 'moves on'], fill: tx('cd8'), from: [58, T2[1] - rT * 1.36 + 24], to: M2(add(q.tDock, on(q.TB, 192, -5))) }),
        lab({ x: 10, y: knob[1] - 30, name: 'Its target', gloss: ['the unfamiliar', 'peptide it', 'recognized'], fill: ROLE.hot.text, to: knob }),
        lab({ x: 318, y: yF + 16, name: 'Brake off', gloss: ['an antibody', [['covers '], PD1]], anchor: 'end', fill: ROLE.drug.text, from: [286, yF + 54], to: sign }),
        lab({ x: 318, y: pdl1Off()[1] + 12, name: 'PD-L1', gloss: ['unbound'], anchor: 'end', fill: ROLE.brake.text, to: pdl1Off() }),
        lab({ x: T2[0], y: foot + 34, name: 'The cancer cell dies', gloss: ['killed by the T cell,', 'not by the antibody'], anchor: 'middle', fill: tx('cancer') }),
      ]; };
      return out;
    }
    // ---- desktop, mid and tablet. Step 1: the healthy cells named at the first arch of the route (over it, where the arch is low), PD-1 to the T cell's right
    const arch = (i) => { const a = M1(q.stops[i].foot), b = M1(q.stops[i + 1].foot); return [(a[0] + b[0]) / 2, Math.min(a[1], b[1])]; };
    const xR = T1[0] + rT * (n ? 1.56 : 1.34) + (n ? 0 : 22), pdUp = add(T1, on(q.TA, 288, 0.9 * S.pd1s.len));
    out.s1 = [
      lab({ of: 'tcell', x: T1[0] - rT * (n ? 0.5 : 1.5), y: T1[1] - rT * (n ? 1.75 : 1.02), name: 'Killer T cell', anchor: 'end', fill: tx('cd8'), to: add(T1, on(q.TA, 236, -5)) }),
      lab(n
        ? { x: xR, y: lid(1)[1] - 62, name: 'Loose fit', gloss: ['a self peptide', 'gives this receptor', 'too little to grip:', 'it moves on'], fill: INK.type, from: [xR - 5, lid(1)[1] - 1], to: lid(1) }
        : { x: lid(-1)[0] - (big ? 42 : 30), y: lid(-1)[1] - (big ? 16 : 18), name: 'Loose fit', gloss: ['a self peptide gives this receptor', 'too little to grip: it moves on'], anchor: 'end', fill: INK.type, to: lid(-1) }),
      lab({ of: n ? null : 'pd1', x: n ? pdUp[0] + 28 : xR, y: n ? pdUp[1] - 28 : pd1S1[1] - 14, name: 'PD-1', gloss: [n ? 'the T cell’s brake' : 'a brake on the T cell'], fill: ROLE.ink.text, to: n ? pdUp : pd1S1 }),
      lab({ x: arch(0)[0], y: arch(0)[1] - (n ? 122 : big ? 80 : 74), name: 'Healthy cells', gloss: ['display only self peptides,', 'held by MHC class I'], anchor: 'middle', fill: tx('healthy') }),
    ];
    out.count = [0, 1, 2, 3].map((k) => lab({ x: G.count[0], y: G.count[1], name: `Checked: ${k}`, gloss: ['recognized: 0'], fill: INK.type }));
    // ---- steps 2 and 3, through the camera: two label columns either side of the pair
    const left = () => M2(q.e.plusAt)[0] - chip - (n ? 10 : 24), xr = M2(on(q.live, 331, 0))[0] + (n ? 3.4 : 5.2) * G.rs * z + (n ? 6 : 8), lx = q.lens && q.lens.cx + q.lens.R + (big ? 20 : 12);
    const yB = M2(on(q.live, 322, 0))[1];
    out.two = () => { const plus = M2(q.e.plusAt), xl = left(); return [
      lab({ of: 'tcell', x: xr, y: T2[1] - 0.62 * R2, name: 'Killer T cell', gloss: ['its granules stay back'], fill: tx('cd8'), to: gran }),
      ...(q.lens ? [
        later(q.lens, ({ pep }) => ({ x: lx, y: q.lens.cy + (big ? 46 : 30), name: 'Unfamiliar peptide', gloss: ['fills the receptor: +'], fill: ROLE.hot.text, to: pep })),
        later(q.lens, ({ mhc }) => ({ x: lx, y: q.lens.cy + (big ? 92 : 76), name: 'MHC class I', gloss: ['holds it'], fill: ROLE.self.text, to: mhc })),
      ] : [
        lab({ of: 'hot', x: xl, y: plus[1] - 38, name: 'Unfamiliar peptide', gloss: ['fills the receptor: +'], anchor: 'end', fill: ROLE.hot.text, to: knob }),
        lab({ x: xl - 10, y: plus[1] + 26, name: 'MHC class I', gloss: ['holds it'], anchor: 'end', fill: ROLE.self.text, to: hb }),
      ]),
      lab({ of: 'pd1', x: xr, y: pd1R[1] - (big ? 76 : 58), name: 'PD-1', gloss: [n ? 'the T cell’s brake' : 'a brake on the T cell'], fill: ROLE.ink.text, to: pd1R }),
      lab({ of: 'pdl1', x: xr, y: pdl1L[1] - (n ? 7 : big ? 6 : 8), name: 'PD-L1 binds PD-1', gloss: ['the brake: −'], fill: ROLE.brake.text, to: pdl1L }),
      lab({ of: 'cancer', x: xr, y: yB + (n ? 2 : -2), name: 'Cancer cell', gloss: n ? ['recognized,', 'yet it survives'] : ['recognized, yet it survives'], fill: tx('cancer'), to: M2(on(q.live, 327, -5)) }),
    ]; };
    out.three = () => { const xl = left(), sign = stem(), dead = q.dead(), pl = pdl1Off(), yL = pl[1] + (n ? 2 : 4); return [
      lab({ of: 'tcell', x: xr, y: T2[1] - 0.42 * R2, name: 'Killer T cell', gloss: ['releases its granules,', 'then moves on'], fill: tx('cd8'), to: M2(add(q.tDock, on(q.TB, 356, -6))) }),
      lab({ of: 'drug', x: xr, y: yL - (n ? 43 : 48), name: [[n ? 'Antibody on ' : 'Antibody covers '], PD1], gloss: ['the brake is off'], fill: ROLE.drug.text, to: [pd1Off(), sign] }),
      lab({ of: 'pdl1', x: xr, y: yL, name: big ? 'PD-L1' : 'PD-L1 cannot bind', gloss: big ? ['cannot bind PD-1'] : [], fill: ROLE.brake.text, to: pl }),
      ...(q.lens3 ? [later(q.lens3, ({ wall }) => ({ x: lx, y: q.lens3.cy + (big ? 20 : 32), name: 'Granule opens', gloss: ['its toxins cross', 'the closed contact'], fill: ROLE.pay.text, to: wall }))] : []),
      lab({ of: 'hot', x: xl, y: knob[1] + (n ? -10 : big ? -29 : 14), name: 'Unfamiliar peptide', gloss: ['what it recognized'], anchor: 'end', fill: ROLE.hot.text, to: knob }),
      lab({ of: 'dying', x: xr, y: big ? yL + 48 : yB - (n ? 6 : 10), name: 'The cancer cell dies', gloss: ['killed by the T cell,', 'not by the antibody'], fill: tx('cancer'), to: M2(add(on(dead, 322, -7), [0, dead.dy])) }),
    ]; };
    return out;
  }

  // ---------------------------------------------------------------- the state before step 1
  const RESET = [() => {
    set(E.cam, { x: 0, y: 0, scale: 1, svgOrigin: '0 0' });
    const first = E.hopPaths[0].sp.pts[0];
    set(E.tG, { x: first[0] + E.D0, y: first[1] - E.floor });
    show(E.rowW, 0.88);               // (the tissue a step quieter than the T cell)
    show(E.cWrap, 0);                 // off the plate until the camera reaches it: nothing there to name
    show([E.liveW, E.wA], 1);
    show([E.deadW, E.wB], 0);
    show(E.hopPaths.map((hp) => hp.el), 0);
    show([E.arrow, E.ringG, E.minusG, E.lens && E.lens.grp, E.lens3 && E.lens3.grp, E.yC, ...E.upper, E.wash, E.halo], 0);
    set(E.pdArm, { rotation: 0, svgOrigin: `${E.fP[0]} ${E.fP[1]}` });   // the contact PD-1 upright
    show([...E.labsS.s1, ...E.labsS.count], 0);
    show(E.labsS.count[0], 1);
    show(timeTag, 0);
  }, () => {
    for (const q of E.pinsC) set(q.w, { x: 0, y: 0 });
    // the contact PD-L1 further out on the membrane, where it waits until step 2's brake
    set(E.pdl1W, { x: E.slide.x[0], y: E.slide.y[0], rotation: E.slide.rotation[0], svgOrigin: `${E.lC[0]} ${E.lC[1]}` });
    E.grs.forEach((g) => { set(g, { x: 0, y: 0 }); show(g, 1); });
    show(E.labsS.s2, 0);
  }, () => {
    show([E.arrow3, ...E.domes, ...E.labsS.s3], 0);
    for (const s of E.spill) { show(s.c, 0); set(s.c, { x: 0, y: 0, scale: 1 }); }
  }];

  // ---------------------------------------------------------------- the steps
  const MV = F.EASE.move;
  const along = (tl, sp, at, dur) => {
    const pts = sp.pts;
    tl.to(E.tG, { keyframes: { x: pts.map((q) => q[0] + E.D0), y: pts.map((q) => q[1] - E.floor), easeEach: 'none' }, duration: dur, ease: 'sine.inOut' }, at);
  };
  const tTo = (tl, pt, at, dur = 0.9, ease = MV) => tl.to(E.tG, { x: pt[0], y: pt[1], duration: dur, ease }, at);

  function enterStep(tl, i) {
    if (!E) return;
    const L = E.labsS, G = E.G;
    switch (i) {
      case 0: { // the patrol: check each cell, find only self, move on
        let t = 0.2;
        E.hopPaths.forEach((hp, k) => {
          const dur = k === 0 ? 1.3 : 1.5;
          along(tl, hp.sp, t, dur);
          F.fade(tl, hp.el, 1, t + dur * 0.3, dur * 0.6);
          t += dur;
          // it touches: the count goes up (the phone has no count)
          if (L.count.length) {
            // one count leaves before the next arrives, so the two never show at once
            F.fade(tl, L.count[k], 0, t, 0.12);
            F.fade(tl, L.count[k + 1], 1, t + 0.12, 0.13);
          }
          t += 0.45;
        });
        F.fade(tl, E.arrow, 1, t - 0.2, 0.4);
        F.fade(tl, L.s1, 1, t - 0.1, 0.5);
        break;
      }
      case 1: { // the camera follows it over the next cell to a cancer cell: recognition, then the brake
        F.fade(tl, [...L.s1, ...L.count.slice(3), E.arrow], 0, 0, 0.3);
        F.fade(tl, E.hopPaths.map((hp) => hp.el), 0, 0.1, 0.4);
        tTo(tl, [E.tS1[0] + 0.3 * G.rt, E.tS1[1] - 0.4 * G.rt], 0.15, 0.5, 'sine.inOut');
        // the camera moves in and along; the tissue pales round the cancer cell
        F.fade(tl, E.cWrap, 1, 0.3, 0.2);
        tl.to(E.cam, { ...E.cam2, svgOrigin: '0 0', duration: 1.7, ease: MV }, 0.45);
        F.fade(tl, E.rowW, 0.5, 0.9, 0.9);
        tTo(tl, E.tAppr, 0.55, 1.55);
        // it docks and spreads: the peptide fills the cup; the ring and "+"
        F.fade(tl, E.wB, 1, 1.9, 0.35);
        F.fade(tl, E.wA, 0, 2.05, 0.35);
        tTo(tl, E.tDock, 2.2, 0.6, 'sine.out');
        F.fade(tl, E.ringG, 1, 2.75, 0.4);
        F.fade(tl, [E.lens && E.lens.grp, L.s2[1], L.s2[2]], 1, 2.9, 0.45);
        // PD-L1 slides along the membrane until it meets PD-1 face to face: the brake, "−"
        tl.to(E.pdl1W, { keyframes: { ...E.slide, easeEach: 'none' }, duration: 0.8, ease: MV }, 3.2);
        F.fade(tl, E.minusG, 1, 3.95, 0.35);
        F.fade(tl, [L.s2[3], L.s2[4]], 1, 4.1, 0.45);
        F.fade(tl, [L.s2[0], L.s2[5]], 1, 4.4, 0.45);
        break;
      }
      case 2: { // an antibody covers PD-1; the granules open into the closed contact; the cancer cell dies in it
        F.fade(tl, [E.lens && E.lens.grp, ...L.s2], 0, 0, 0.3);
        F.fade(tl, timeTag, 1, 0.1, 0.35);
        // antibodies arrive from the upper right onto the free PD-1
        const off = { x: G.rt * 0.7, y: -G.rt * 0.7 };
        E.upper.forEach((yw, k) => {
          tl.fromTo(yw, { x: off.x, y: off.y }, { x: 0, y: 0, duration: 0.8, ease: MV }, 0.3 + k * 0.15);
          F.fade(tl, yw, 1, 0.3 + k * 0.15, 0.4);
        });
        // the contact PD-1 lets go of PD-L1 and leans away; the antibody covers it; "−" is gone
        tl.to(E.pdArm, { rotation: E.S.lean - 90, svgOrigin: `${E.fP[0]} ${E.fP[1]}`, duration: 0.7, ease: MV }, 1.2);
        F.fade(tl, E.minusG, 0, 1.2, 0.4);
        tl.fromTo(E.yC, { x: off.x, y: 0.1 * G.rt }, { x: 0, y: 0, duration: 0.8, ease: MV }, 1.5);
        F.fade(tl, E.yC, 1, 1.5, 0.4);
        // the granules move to the contact: two fuse there, four behind them
        E.grs.forEach((g, k) => tl.to(g, { x: E.grTo[k][0], y: E.grTo[k][1], duration: 0.8, ease: MV }, 2.3 + k * 0.05));
        F.fade(tl, [E.grs[1], E.grs[5]], 0, 3.05, 0.25);
        F.fade(tl, E.domes, 1, 3.0, 0.25);
        // they release their contents into the cleft, the farthest first
        F.fade(tl, E.wash, 1, 3.2, 0.5);
        E.spill.forEach((s) => {
          const t = 3.3 + 0.35 * (1 - s.v);
          F.fade(tl, s.c, 1, t, 0.2);
          tl.fromTo(s.c, { x: s.from[0], y: s.from[1], scale: 0.4, svgOrigin: `${s.at[0]} ${s.at[1]}` }, { x: 0, y: 0, scale: 1, duration: 0.45 + 0.3 * s.v, ease: 'sine.out' }, t);
        });
        // (the ring and its "+" have done their work: the contact's other ring, the lens's source, takes their place)
        F.fade(tl, E.ringG, 0, 3.2, 0.3);
        F.fade(tl, E.lens3 && E.lens3.grp, 1, 3.5, 0.45);
        // the cancer cell dies by apoptosis, the receptor still on its peptide
        F.fade(tl, E.deadW, 1, 4.1, 0.7);
        F.fade(tl, E.liveW, 0, 4.4, 0.6);
        E.pinsC.forEach((q) => tl.to(q.w, { x: q.d[0], y: q.d[1], duration: 0.8, ease: MV }, 4.1));
        F.fade(tl, L.s3, 1, 5.0, 0.5);
        F.fade(tl, E.arrow3, 1, 5.3, 0.4);
        break;
      }
      default: break;
    }
  }

  // ---------------------------------------------------------------- stage and stepper
  const defaults = { duration: 0.9, ease: MV };
  const late = lateSteps(ctx, { steps: Array.from({ length: 3 }, (_, i) => (tl) => enterStep(tl, i)), reset: RESET, defaults, done: () => names.sync() });
  await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'Self, altered self and immunotherapy' },
    draw,
    onLayout: () => { names.hide(); stepper?.rebuild(); names.sync(); },
  });

  await F.breathe();
  stepper = ctx.ui.stepper({
    steps: late.steps,
    reset: late.reset,
    defaults,
    onChange() {
      names.hide();
      names.syncAfter(stepper);
    },
  });
  late.start(stepper);

  return {
    destroy() { names.hide(); },
  };
}
