// ch04-hero (Focus): antigen presentation in one picture. A body cell infected by a virus displays
// fragments of the proteins it is making on MHC class I molecules at its surface. Most fragments are
// its own (umber); a few are viral (vermilion, the red of the virus particles inside it). A killer T
// cell is docked on one viral fragment, with the recognition ring and the activating "+" at the
// contact. The still is the whole picture; nothing moves on its own.
//
// The reader's gesture (focusHero act): move the pointer round the cell, or tap beside it, and the T
// cell rolls over the display, standing off where the fragments are the cell's own and docking only on
// a viral one; leaving brings it back to its contact. Reduced motion jumps. Decorative (aria-hidden):
// the chapter's subtitle says what it shows.
import * as F from '../focus/index.js';
import { focusHero, scatter, unwrap, HERO } from '../focus/hero.js';

const D2R = Math.PI / 180;
const PINS = 12;              // MHC class I molecules round the cell
const HOT = [0, 3, 9];        // the ones holding a viral fragment (upper right, lower right, upper left)
const REST = -38;             // deg (screen: 0 east, 90 south): the contact, upper right
const CATCH = 9;              // deg: a pointer this near a viral fragment docks the T cell on it
const NEAR = 12;              // deg: how far either side of a viral fragment the T cell leans in
const pinAng = (i) => REST + (i * 360) / PINS;
const polarU = (d) => [Math.cos(REST * D2R) * d, Math.sin(REST * D2R) * d];

export default async function mount(fig, ctx) {
  const springs = { th: new F.Spring(REST * D2R, 0.9, 0.88) };
  await focusHero(ctx, {
    seed: 4,
    // centre the pair (the cell and its T cell), not the cell: the T cell stays whole in the small disc
    focus: { lens: polarU(0.1), band: [0.16 * Math.cos(REST * D2R), 0], thumb: polarU(0.34) },
    compose,
    act: {
      springs,
      rest: () => ({ th: unwrap(springs.th.x, REST * D2R) }),
      target(p, h, d) {
        if (!p) return { th: unwrap(springs.th.x, REST * D2R) };
        let a = Math.atan2(p[1] - h.oy, p[0] - h.ox) / D2R;
        // snap onto a viral fragment the pointer is near; otherwise follow the pointer
        a = HOT.map(pinAng).find((b) => Math.abs(angDiff(a, b)) < CATCH) ?? a;
        // the T cell stays whole on the plate: from a point where it would be cut, back toward its rest
        const dev = angDiff(a, REST), sgn = Math.sign(dev) || 1;
        let k = Math.abs(dev);
        while (k > 0 && d.cell && !whole(h, d, REST + sgn * k)) k -= 2;
        return { th: unwrap(springs.th.x, (REST + sgn * Math.max(0, k)) * D2R) };
      },
      render,
    },
  });
  return {};
}

const angDiff = (a, b) => ((((a - b) % 360) + 540) % 360) - 180;

function compose(h) {
  const rb = h.S(HERO.R.body), rt = h.S(HERO.R.lymphocyte);
  const [bx, by] = h.P(0, 0);
  const pinLen = Math.max(3.5, rb * 0.17), pr = Math.max(2, rb * 0.08);
  const tLen = Math.max(3, rt * 0.26), cup = pr * 1.25;
  const reach = pinLen + pr - 0.6 + tLen + cup * 0.55;        // from the membrane to the T cell's edge, docked
  const stand = pr * 2.4;                                     // extra gap off the cell's own fragments
  // context: neighbouring body cells at the edges, pale, cut by the plate (tissue that goes on). They
  // keep clear of the cell's display and of the T cell's place at rest; the gesture may pass over them.
  const dock = (rb + reach + rt) / h.su;
  const keepOut = [[0, 0, (rb + pinLen + 2 * pr) / h.su + 0.04], [Math.cos(REST * D2R) * dock, Math.sin(REST * D2R) * dock, (rt + tLen + cup) / h.su + 0.05]];
  const n = h.thumb ? 2 : 7;
  for (const [i, c] of scatter(h, { n, r: h.thumb ? [0.22, 0.26] : [0.24, 0.3], keepOut, seed: 4, cut: 0.6 }).entries()) {
    const cell = F.healthyCell(h.back, { x: c.x, y: c.y, r: c.r, sides: 5 + (i % 3), seed: 11 + i, emph: 'faint', mhc: h.thumb ? 0 : 5 });
    cell.pins?.setAttribute('opacity', String(F.EMPH.context));
  }

  // the subject: the infected cell and its display
  const cell = F.healthyCell(h.main, { x: bx, y: by, r: rb, sides: 6, seed: 3, state: 'infected', emph: 'subject' });
  const pinG = F.g(h.main, { class: 'ch4h-mhc' });
  const pins = Array.from({ length: PINS }, (_, i) => {
    const [px, py, nd] = cell.edge(pinAng(i), 0.4);
    const m = F.mhcPin(pinG, { x: px, y: py, ang: nd, len: pinLen, r: pr, role: HOT.includes(i) ? 'hot' : 'pep' });
    return { ang: pinAng(i), hot: HOT.includes(i), head: m.head };
  });

  // the killer T cell: its body never turns (the light stays upper left); only its receptors do
  const tG = F.g(h.main, { class: 'ch4h-t' });
  F.killerT(tG, { x: 0, y: 0, r: rt, seed: 2 });
  const tcrG = F.g(tG);
  for (let k = 0; k < 5; k++) {
    const a = 180 + (k * 360) / 5;                      // pin 0 faces the infected cell (west in tcrG)
    const [px, py] = F.polar(0, 0, rt - 0.6, a);
    F.tcrPin(tcrG, { x: px, y: py, ang: a, len: tLen, cup });
  }

  // recognition at the contact: the kit's recognition ring in the killer's line colour and the
  // activating "+" (no chip in a thumbnail); render() moves the whole mark onto the docked fragment
  const ringR = cup * 1.75;
  const rec = F.recognition(h.front, { x: 0, y: 0, r: ringR, line: 'cd8', lw: Math.max(1.4, rt * 0.05), chip: !h.thumb, chipR: Math.max(6, rt * 0.2) });
  return { cell, pins, tG, tcrG, rec, reach, stand, rt, pr, pinLen };
}

/** where the T cell's centre is with its contact at `deg` on the membrane, leaning in by `lean` */
function tAt(d, deg, lean) {
  const [ex, ey, nd] = d.cell.edge(deg, 0.4);
  const out = d.reach + d.rt + (1 - lean) * d.stand;
  return [ex + Math.cos(nd * D2R) * out, ey + Math.sin(nd * D2R) * out, nd];
}
const whole = (h, d, deg) => { const [x, y] = tAt(d, deg, 0); return h.dist(x, y) >= d.rt * 1.2; };

function render({ th }, h, d) {
  if (!d.cell) return;
  const deg = th / D2R;
  // how close the T cell leans in: fully on a viral fragment, standing off between and over its own
  const near = Math.min(...HOT.map((i) => Math.abs(angDiff(deg, pinAng(i)))));
  const lean = F.smooth(Math.max(0, 1 - near / NEAR));
  const [tx0, ty0, nd] = tAt(d, deg, lean);
  d.tG.setAttribute('transform', `translate(${fx(tx0)} ${fx(ty0)})`);
  d.tcrG.setAttribute('transform', `rotate(${fx(nd)})`);
  // the ring sits on the nearest viral fragment's head, and shows only while docked on it
  const hot = d.pins.filter((p) => p.hot).reduce((a, b) => (Math.abs(angDiff(deg, a.ang)) <= Math.abs(angDiff(deg, b.ang)) ? a : b));
  const [hx, hy] = hot.head;
  const on = F.smooth(Math.max(0, (lean - 0.6) / 0.4));
  d.rec.grp.setAttribute('transform', `translate(${fx(hx)} ${fx(hy)})`);
  F.setAlpha(d.rec.grp, on);
  if (d.rec.chip) {
    // the "+" beside the ring along the membrane, on the side nearer the top of the plate, clear of
    // both cells and halfway to the next fragment
    const hnx = Math.cos(hot.ang * D2R), hny = Math.sin(hot.ang * D2R);
    let tx = -hny, ty = hnx;
    if (ty > 0) { tx = -tx; ty = -ty; }
    d.rec.place(Math.atan2(ty, tx) / D2R);
  }
}
const fx = (v) => Math.round(v * 100) / 100;
