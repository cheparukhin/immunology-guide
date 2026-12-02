// ch04-hero (Focus): antigen presentation in one picture. A body cell infected by a virus, buff on the
// cool ground, displays fragments of the proteins it is making on MHC class I molecules round its
// surface. Most fragments are its own (umber); three are viral (vermilion, the red of the virus
// particles inside it). A killer T cell is docked on one viral fragment, its receptor's cup on the
// fragment, with the recognition ring round the contact. Neighbouring body cells stand behind, on the
// far plane, cut by the plate. The still is the whole picture; nothing moves on its own.
//
// The reader's gesture (focusHero act): move the pointer round the cell, or tap beside it, and the T
// cell rolls over the display, standing off where the fragments are the cell's own and docking only on
// a viral one. Hovering or focusing the Next card rolls it over the cell's own fragments to the next
// viral one. Leaving brings it back to its contact; reduced motion jumps. Decorative (aria-hidden):
// the chapter's subtitle says what it shows.
import * as F from '../focus/index.js';
import { focusHero, refine, lift, HERO } from '../focus/hero.js';

const D2R = Math.PI / 180;
const CATCH = 9;              // deg: a pointer this near a viral fragment docks the T cell on it
const NEAR = 12;              // deg: how far either side of a viral fragment the T cell leans in
// the infected cell's nucleus, off-centre (a disc centred in a disc reads as an eye), and the virions
// gathered on the far side of it, toward the contact, [u, v] × the cell's radius: the virus inside,
// its fragments at the surface, the T cell reading one
const NUC = { at: [-0.17, 0.15], k: 0.9 };
const VIR = [[0.04, -0.36], [0.34, -0.48], [0.3, -0.16], [0.6, -0.26]];
// the T cell's receptors other than the docked one: degrees off the contact, at three quarters of its size
const TCR_OFFS = [100, 180, 260];
// the body cells' outline: a rounded polygon with enough sides to read as a cell, packed in tissue
const SIDES = 11;
// Per tier:
//   pins  the MHC class I molecules round the cell (deg; screen: 0 east, 90 south), unevenly spaced so
//         the ring is not a dial
//   hot   the ones holding a viral fragment (indices into pins); the first is the one the T cell is
//         docked on in the key picture, the second the one it rolls to, over one of the cell's own, when
//         the reader engages without a point (the Next card hovered or focused); a third, out of the T
//         cell's reach on the plate, is only shown
//   far   neighbouring body cells on the far plane: [angle, share of the way to the edge (h.rim), seed]
//   focus the point the frame centres on, su from the infected cell's centre: the cell and its T cell
const TIERS = {
  lens: {
    pins: [-40, -14, 20, 42, 75, 103, 138, 162, 196, 226, 262, 290],
    hot: [0, 2, 9],
    far: [[-150, 1.02, 21], [28, 1.04, 23], [118, 1.08, 25]],
    focus: [0.165, -0.045],
  },
  band: {
    pins: [-24, 3, 28, 55, 84, 110, 146, 172, 205, 238, 270, 304],
    hot: [0, 2, 8],
    far: [[-176, 1, 21], [-8, 1, 23], [30, 1, 25]],
    focus: [0.2, 0],
  },
  thumb: {
    pins: [-46, -27, -8, 30, 76, 124, 172, 218, 262],
    hot: [0, 2],
    far: [],
    focus: [0.38, -0.2],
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
        // the Next card (or the plate engaged without a point): the next viral fragment
        let a = p ? Math.atan2(p[1] - d.cy, p[0] - d.cx) / D2R : d.hot[1]?.ang;
        if (a == null) return { dev: 0 };
        // snap onto a viral fragment the pointer is near; otherwise follow the pointer
        a = d.hot.map((q) => q.ang).find((b) => Math.abs(angDiff(a, b)) < CATCH) ?? a;
        return { dev: reach(h, d, angDiff(a, d.rest)) };
      },
      render,
    },
  });
  return {};
}

const angDiff = (a, b) => ((((a - b) % 360) + 540) % 360) - 180;
/** a tone in its own hue with more colour in it, a step deeper: the body cell's nucleus, so that it is not a grey disc */
const fuller = (hex, k = 1.9, dL = -0.03) => { const [L, a, b] = F.oklab(hex); return F.fromOklab([L + dL, a * k, b * k]); };
const fx = (v) => Math.round(v * 100) / 100;

function compose(h) {
  const T = TIERS[h.tier], rb = h.S(HERO.R.body), rt = h.S(HERO.R.lymphocyte);
  const [cx, cy] = h.P(0, 0);
  // the dock is drawn large, so the fit itself reads: a peptide bead held in a receptor's cup
  const pinLen = Math.max(4, h.S(0.068)), pr = Math.max(2.4, h.S(0.036));
  const tLen = Math.max(3, rt * 0.3), cup = pr * 1.25;
  const reachT = pinLen + pr - 0.6 + tLen + cup * 0.55;      // from the membrane to the T cell's edge, docked
  const stand = pr * 2;                                       // the gap it keeps off the cell's own fragments
  const tOut = rt + tLen * 0.8 + cup * 0.8 + 1.5;              // the T cell's reach from its centre, receptors and all

  // the far plane: neighbouring body cells, cut by the plate (tissue that goes on); focusHero prints
  // them in the ground's colour. Each nucleus small and off-centre.
  T.far.forEach(([deg, k, seed], i) => {
    const [x, y] = h.rim(deg, k);
    refine(F.healthyCell(h.far, { x, y, r: rb, sides: SIDES - 1 + (i % 3), seed }), { nucleus: { at: [0.12 - 0.22 * (i % 2), -0.1], k: 0.78 } });
  });

  // the subject: the infected cell, given more of its own colour (buff, not the kit's pale sand: a cell
  // the colour of the page round the lens reads as a hole in the ground), one fine contour, its nucleus
  // off-centre in its own hue. The virions keep their vermilion: set aside while the cell is retoned,
  // then put back round the nucleus.
  const t = F.tone('healthy');
  const cell = F.healthyCell(h.main, { x: cx, y: cy, r: rb, sides: SIDES, seed: 3, state: 'infected' });
  const vir = [...cell.grp.children].filter((n) => n.querySelector(`:scope > path[fill="${F.ROLE.virus.sh}"]`));
  for (const n of vir) n.remove();
  refine(lift(cell, -0.015, 1.8), { lw: HERO.line(rb), nucleus: { at: NUC.at, k: NUC.k, tone: { lit: fuller(t.nuc), sh: fuller(t.nucSh) } } });
  vir.slice(0, h.thumb ? 3 : 4).forEach((n, i) => {
    const [x0, y0] = cell.at.virions[i], [u, v] = VIR[i];
    n.setAttribute('transform', `translate(${fx(cx + u * rb - x0)} ${fx(cy + v * rb - y0)})`);
    cell.grp.appendChild(n);
  });

  // its display: MHC class I round the surface, most with its own fragments, a few with viral ones
  const pinG = F.g(h.main, { class: 'ch4h-mhc' });
  const pins = T.pins.map((ang, i) => {
    const [px, py, nd] = cell.edge(ang, 0.4), hot = T.hot.includes(i);
    // where the plate cuts the cell (the thumb), its molecules are left out, not cut
    const [hx, hy] = F.polar(px, py, pinLen + pr, nd);
    if (!hot && h.dist(hx, hy) < pr + 3) return null;
    const m = F.mhcPin(pinG, { x: px, y: py, ang: nd, len: pinLen, r: pr, role: hot ? 'hot' : 'pep' });
    return { ang, hot, head: m.head };
  });
  const hot = T.hot.map((i) => pins[i]);

  // the killer T cell: its body never turns (the light stays upper left); render() draws its receptors
  // round it, the docked one facing the cell
  const tG = F.g(h.main, { class: 'ch4h-t' });
  const killer = refine(F.killerT(tG, { x: 0, y: 0, r: rt, seed: 2 }), { lw: HERO.line(rt) });
  const tcrG = F.g(tG);

  // recognition at the contact: the ring alone, in the killer's line colour (no "+" chip in a picture
  // without text); render() moves it onto the docked fragment
  const rec = F.recognition(h.front, { x: 0, y: 0, r: cup * 2.1, line: 'cd8', lw: Math.max(1.3, rt * 0.045), chip: false });
  return { cx, cy, cell, pins, hot, rest: hot[0].ang, tG, tcrG, killer, rec, reach: reachT, stand, rt, tOut, tLen, cup };
}

/** how close the T cell leans in with its contact at `deg`: fully on a viral fragment, standing off between and over the cell's own */
const leanAt = (d, deg) => F.smooth(Math.max(0, 1 - Math.min(...d.hot.map((q) => Math.abs(angDiff(deg, q.ang)))) / NEAR));
/** where the T cell's centre is with its contact at `deg` on the membrane, and the normal there */
function tAt(d, deg) {
  const [ex, ey, nd] = d.cell.edge(deg, 0.4);
  const out = d.reach + d.rt + (1 - leanAt(d, deg)) * d.stand;
  return [ex + Math.cos(nd * D2R) * out, ey + Math.sin(nd * D2R) * out, nd];
}
const whole = (h, d, deg) => { const [x, y] = tAt(d, deg); return h.dist(x, y) >= d.tOut; };

/**
 * the deviation the T cell rolls to for a wanted one (deg from its rest), the way that keeps it whole
 * on the plate all along: the short way round if it can get there, else the long way, else as far as
 * it can go the short way. Held at the end of its reach beside a viral fragment, it docks on it if it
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
  const deg = d.rest + dev, lean = leanAt(d, deg);
  const [tx, ty, nd] = tAt(d, deg);
  d.tG.setAttribute('transform', `translate(${fx(tx)} ${fx(ty)})`);
  // its receptors: the one facing the cell at the dock's size, three smaller ones round its outline,
  // so that the contact leads (redrawn on the outline, not turned, so each stands square on it)
  d.tcrG.replaceChildren();
  const toward = nd + 180;
  for (const o of [0, ...(h.thumb ? TCR_OFFS.slice(0, 2) : TCR_OFFS)]) {
    const [px, py, pn] = d.killer.edge(toward + o, -0.6);
    F.tcrPin(d.tcrG, o ? { x: px, y: py, ang: pn, len: d.tLen * 0.8, cup: d.cup * 0.74 } : { x: px, y: py, ang: toward, len: d.tLen, cup: d.cup });
  }
  // the ring sits on the nearest viral fragment's head, and shows only while docked on it
  const q = d.hot.reduce((a, b) => (Math.abs(angDiff(deg, a.ang)) <= Math.abs(angDiff(deg, b.ang)) ? a : b));
  d.rec.grp.setAttribute('transform', `translate(${fx(q.head[0])} ${fx(q.head[1])})`);
  F.setAlpha(d.rec.grp, F.smooth(Math.max(0, (lean - 0.6) / 0.4)));
}
