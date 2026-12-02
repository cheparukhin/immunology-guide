// ch04-hero (Focus): antigen presentation in one picture. A body cell infected by a virus, buff on the
// cool ground, its outline soft and a little irregular (a cell of a tissue, not a ball), leaning across
// the plate, holds pieces of the proteins it is making: small hexagons, most its own (a quiet warm
// grey), a few viral (vermilion). A handful of MHC class I molecules at its surface, unevenly spaced,
// each a holder cupping one such piece, show a sample of them outside, in the same shape: most its
// own, three viral. A killer T cell is docked on one viral piece, its receptor's cup closing over the
// piece, with the recognition ring round the contact. Neighbouring body cells stand behind, on the far
// plane, cut by the plate, one with a display of its own. The still is the whole picture; nothing moves
// on its own.
//
// The reader's gesture (focusHero act): move the pointer round the cell, or tap beside it, and the T
// cell rolls over the display, standing off where the pieces are the cell's own and docking only on
// a viral one. Hovering or focusing the Next card rolls it over the cell's own pieces to the next
// viral one. Leaving brings it back to its contact; reduced motion jumps. Decorative (aria-hidden):
// the chapter's subtitle says what it shows.
import * as F from '../focus/index.js';
import { focusHero, refine, lift, HERO } from '../focus/hero.js';

const D2R = Math.PI / 180;
const CATCH = 9;              // deg: a pointer this near a viral piece docks the T cell on it
const NEAR = 12;              // deg: how far either side of a viral piece the T cell leans in
const PIECE = 0.05;           // su: a piece's radius (a hexagon), the unit of the dock
// the infected cell: its outline, an oval leaning along tilt (deg) with low lobes [k, amount, phase],
// and its nucleus [u, v, size, tilt] (× the cell's radius), off-centre (a disc centred in a disc reads
// as an eye)
const CELL = { e: 0.15, tilt: -30, lobes: [[3, 0.04, 0.4], [2, 0.025, 2.2], [5, 0.012, 4.1]] };
const NUC = [-0.3, 0.16, 0.92, -30];
// the far plane's body cells: an outline each, and the nucleus small and off-centre
const FAR_CELL = [
  { e: 0.08, tilt: 20, lobes: [[3, 0.05, 2.6], [2, 0.03, 0.7], [5, 0.02, 1.3]] },
  { e: 0.1, tilt: -60, lobes: [[3, 0.045, 5.1], [4, 0.025, 3.3], [5, 0.015, 0.2]] },
  { e: 0.07, tilt: 75, lobes: [[3, 0.04, 1.8], [2, 0.04, 4.6], [5, 0.02, 2.8]] },
];
const FAR_NUC = [0.14, -0.1, 0.74, 0];
// the T cell's receptors other than the docked one: degrees off the contact, at three quarters of its size;
// two, unevenly placed, so the cell is not a spiked ball
const TCR_OFFS = [110, 235];
// Per tier:
//   pins   the MHC class I holders round the cell (deg; screen: 0 east, 90 south), few and unevenly
//          spaced, in pairs and gaps, so the cell is not a dial
//   hot    the ones holding a viral piece (indices into pins); the first is the one the T cell is
//          docked on in the key picture, the second the one it rolls to, over one of the cell's own,
//          when the reader engages without a point (the Next card hovered or focused); a third, out of
//          the T cell's way, is only shown
//   inside the pieces in the cell: [u, v] × its radius, the way a flat face points (deg), viral (1) or own
//   far    neighbouring body cells on the far plane: [angle, share of the way to the edge (h.rim),
//          outline (FAR_CELL), the angles of the holders of its own display]
//   nuc    the thumb's nucleus, clear of the plate's edge (else NUC)
//   at     where the infected cell's centre stands, su from the scene's origin (the band's subject keeps
//          to its midline, so the cell is moved down instead), and focus the point the frame centres on
const TIERS = {
  lens: {
    pins: [-150, -92, -56, -24, 8, 52, 174],
    hot: [2, 4, 6],
    inside: [[0.02, -0.2, 22, 0], [0.24, -0.46, 4, 1], [0.6, -0.14, -14, 0], [0.5, 0.24, 40, 1], [-0.34, -0.48, 25, 0], [0.12, 0.5, 15, 0], [-0.74, -0.06, 0, 0]],
    far: [[-136, 0.93, 0, [-24, 6]], [8, 1, 1, []], [116, 0.95, 2, []]],
    at: [0, 0],
    focus: [0.17, -0.22],
  },
  band: {
    pins: [-170, -134, -100, -66, -34, -8, 18, 150],
    hot: [4, 6, 7],
    inside: [[0.3, -0.42, 10, 1], [0.5, 0.16, 40, 1], [-0.22, -0.46, 25, 0], [0.62, -0.18, -10, 0], [0.1, 0.5, 15, 0], [-0.7, -0.08, 0, 0]],
    far: [[180, 1, 0, [-28, 18]], [-10, 1, 1, []], [30, 1, 2, []]],
    at: [0, 0.06],
    focus: [0.14, 0],
  },
  thumb: {
    pins: [-108, -76, -46, -16, 18],
    hot: [1, 3],
    inside: [[0.2, -0.48, 10, 1], [0.62, -0.24, -10, 0], [-0.3, -0.38, 25, 0]],
    nuc: [0.14, 0.12, 0.85, 30],
    far: [],
    at: [0, 0],
    focus: [0.38, -0.4],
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
        // the Next card (or the plate engaged without a point): the next viral piece
        let a = p ? Math.atan2(p[1] - d.cy, p[0] - d.cx) / D2R : d.hot[1]?.ang;
        if (a == null) return { dev: 0 };
        // snap onto a viral piece the pointer is near; otherwise follow the pointer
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
/** a tone in its own hue with more colour in it, dL lighter: the body cell's nucleus, so that it is not a grey disc */
const fuller = (hex, k = 1.9, dL = -0.03) => { const [L, a, b] = F.oklab(hex); return F.fromOklab([L + dL, a * k, b * k]); };
// the pieces: the cell's own a quiet warm grey, the virus's vermilion, apart by lightness as well as hue
const greyAt = (L, k = 1.15) => { const [, a, b] = F.oklab(F.ROLE.pep.lit); return F.fromOklab([L, a * k, b * k]); };
const OWN = { lit: greyAt(0.765), sh: greyAt(0.705), line: F.ROLE.self.line };
const VIRAL = { lit: F.ROLE.virus.lit, sh: F.ROLE.virus.sh, line: F.ROLE.virus.line };

/** a body cell's outline as a radial function: an oval leaning along s.tilt, with low lobes */
const outline = (r, s) => (t) => r * (1 + s.e * Math.cos(2 * (t - s.tilt * D2R))) * s.lobes.reduce((m, [k, a, p]) => m * (1 + a * Math.sin(k * t + p)), 1);
/** edge(deg, out) on a radial outline: the point out px outside the membrane at screen angle deg, and the normal there */
function edgeOf(cx, cy, R) {
  return (deg, out = 0) => {
    const t = deg * D2R, r = R(t), e = 1e-3, dr = (R(t + e) - R(t - e)) / (2 * e);
    const tx = dr * Math.cos(t) - r * Math.sin(t), ty = dr * Math.sin(t) + r * Math.cos(t);
    const m = Math.hypot(tx, ty) || 1, nx = ty / m, ny = -tx / m;
    return [cx + r * Math.cos(t) + nx * out, cy + r * Math.sin(t) + ny * out, Math.atan2(ny, nx) / D2R];
  };
}

/**
 * a body cell in the hero's dress: its outline as one fine contour, its nucleus off-centre in its own
 * hue with more colour, no nucleolus; buff (given more of its own colour, lift) unless it is scenery
 */
function bodyCell(p, { x, y, r, shape, nuc: [nu, nv, nk, nt], lw, buff = false }) {
  const t = F.tone('healthy'), R = outline(r, shape);
  const grp = F.g(p, { class: 'fk-healthy' });
  F.cellBody(grp, F.blobD(x, y, R, { n: 144 }), t, { size: 2 * r, lw });
  if (buff) lift({ grp }, -0.015, 1.8);
  const nr = r * 0.3 * nk, NR = (q) => nr * (1 + 0.09 * Math.cos(2 * (q - nt * D2R))) * (1 + 0.025 * Math.sin(3 * q + 1));
  F.solid(grp, F.blobD(x + nu * r, y + nv * r, NR, { n: 72 }), { lit: fuller(t.nuc), sh: fuller(t.nucSh) }, { size: 2 * nr, line: F.mix(t.line, t.nuc, 0.4), lw: 1 });
  return { grp, x, y, r, edge: edgeOf(x, y, R) };
}

/**
 * the dock's measures, in px, from a piece's radius r (a hexagon, centre to corner). An MHC holder is a
 * short stem and a socket whose walls follow the piece's lower faces, so the piece sits in it half
 * out; the receptor's cup closes over its upper half. Along the membrane's normal (u, from the foot):
 *   head   the piece's centre in its holder; ri, ro the socket's inner and outer radii (ro: its
 *          half-width); stem, ws its stem's length and half-width; lw the holder's and piece's line
 *   cup    where the docked receptor's cup stands (its base line); half its half-width; arm its depth;
 *          cw its stroke
 *   ring   the recognition ring's radius round the piece
 */
function dock(r) {
  const gap = 0.07 * r, ri = r + gap, ro = ri + 0.36 * r / 0.866, stem = 0.5 * r, cw = 0.3 * r;
  const head = stem + 0.866 * ro;
  return { r, ri, ro, stem, ws: 0.2 * r, head, cw, lw: Math.max(0.8, Math.min(1.1, r * 0.11)),
    cup: head + 0.866 * r + 0.14 * r + cw / 2, half: r + 0.14 * r + cw / 2, arm: 0.72 * r, ring: 2.05 * r };
}

/** a hexagon of radius r at (x, y), a flat face toward ang */
const hexPts = (x, y, r, ang) => [30, 90, 150, 210, 270, 330].map((a) => F.polar(x, y, r, ang + a));
/** a piece of a protein: a small hexagon, the cell's own (warm grey) or viral (vermilion), a flat face toward ang */
function piece(p, x, y, ang, D, hot) {
  return F.solid(p, F.polyD(hexPts(x, y, D.r, ang), true), hot ? VIRAL : OWN, { size: 2 * D.r, e: Math.max(0.9, D.r * 0.22), line: true, lw: D.lw }).grp;
}

/** an MHC class I holder at the membrane point (x, y), facing ang, cupping a piece → { grp, head } */
function holder(p, { x, y, ang, D, hot }) {
  const grp = F.g(p), lw = D.lw, n = [Math.cos(ang * D2R), Math.sin(ang * D2R)], tg = [-n[1], n[0]];
  const at = (u, w) => [x + n[0] * u + tg[0] * w, y + n[1] * u + tg[1] * w];
  const { ri, ro, stem, ws, head: hc } = D;
  // the socket: the lower half of a hexagon round the piece, its walls a face's width thick; then the stem
  const side = (rr, k) => [[0, k * rr], [-0.866 * rr, k * 0.5 * rr], [-0.866 * rr, -k * 0.5 * rr], [0, -k * rr]].map(([u, w]) => at(hc + u, w));
  const outer = side(ro, -1), inner = side(ri, 1);
  const foot = [at(hc - 0.866 * ro + 0.5, ws), at(0, ws), at(0, -ws), at(hc - 0.866 * ro + 0.5, -ws)];
  F.el('path', { d: F.polyD(foot, false), fill: F.ROLE.self.sh, stroke: F.ROLE.self.line, 'stroke-width': lw, 'stroke-linejoin': 'round' }, grp);
  F.solid(grp, F.polyD([...outer, ...inner], true), 'self', { size: 2 * ro, line: true, lw });
  const c = at(hc, 0);
  piece(grp, c[0], c[1], ang, D, hot);
  return { grp, head: c };
}

/** a T-cell receptor at the T cell's membrane point (x, y), facing ang: an ink stalk and an ochre cup opening away from the cell, at k × the docked size */
function receptor(p, { x, y, ang, len, D, k = 1 }) {
  const grp = F.g(p), half = D.half * k, arm = D.arm * k;
  const [x2, y2] = F.polar(x, y, len, ang);
  F.el('line', { x1: fx(x), y1: fx(y), x2: fx(x2), y2: fx(y2), stroke: F.ROLE.ink.lit, 'stroke-width': fx(Math.max(1.3, D.r * 0.27 * k)), 'stroke-linecap': 'round' }, grp);
  const a1 = F.polar(x2, y2, half, ang - 90), a2 = F.polar(x2, y2, half, ang + 90);
  const c1 = F.polar(a1[0], a1[1], arm, ang), c2 = F.polar(a2[0], a2[1], arm, ang);
  F.el('path', { d: F.polyD([c1, a1, a2, c2]), fill: 'none', stroke: F.ROLE.gold.lit, 'stroke-width': fx(Math.max(1.5, D.cw * k)), 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, grp);
  return grp;
}

function compose(h) {
  const T = TIERS[h.tier], rb = h.S(HERO.R.body), rt = h.S(HERO.R.lymphocyte);
  const [cx, cy] = h.P(...T.at);
  const D = dock(Math.max(h.thumb ? 3.4 : 3, h.S(PIECE)));
  const lw = HERO.line(rb);
  const tLen = Math.max(3, rt * 0.26);
  const reachT = D.cup + tLen - 0.6;                          // from the membrane to the T cell's edge, docked
  const stand = D.r * 1.3;                                    // the gap it keeps off the cell's own pieces
  // the T cell's reach from its centre, receptors and all: the far corner of a smaller receptor's cup
  const tOut = Math.max(rt, Math.hypot(rt + tLen * 0.8 + D.arm * 0.74, D.half * 0.74) + D.cw * 0.37) + 1;

  // the far plane: neighbouring body cells, cut by the plate (tissue that goes on), each with a display
  // of its own; focusHero prints them in the ground's colour
  for (const [deg, k, s, pins] of T.far) {
    const [x, y] = h.rim(deg, k);
    const c = bodyCell(h.far, { x, y, r: rb, shape: FAR_CELL[s], nuc: FAR_NUC, lw });
    for (const a of pins) {
      const [px, py, nd] = c.edge(a, 0.4), [hx, hy] = F.polar(px, py, D.head, nd);
      if (h.dist(hx, hy) > D.ro) holder(h.far, { x: px, y: py, ang: nd, D, hot: false });
    }
  }

  // the subject: the infected cell, given more of its own colour (buff, not the kit's pale sand: a cell
  // the colour of the page round the lens reads as a hole in the ground), one fine contour, its nucleus
  // off-centre in its own hue, and inside it the pieces of what it is making
  const cell = bodyCell(h.main, { x: cx, y: cy, r: rb, shape: CELL, nuc: T.nuc ?? NUC, lw, buff: true });
  const inG = F.g(cell.grp, { class: 'ch4h-inside' });
  for (const [u, v, a, hot] of T.inside) piece(inG, cx + u * rb, cy + v * rb, a, D, hot);

  // its display: MHC class I holders at the surface, each cupping a piece, most its own, a few viral
  const pinG = F.g(h.main, { class: 'ch4h-mhc' });
  const pins = T.pins.map((ang, i) => {
    const [px, py, nd] = cell.edge(ang, 0.4), hot = T.hot.includes(i);
    // where the plate cuts the cell (the thumb), its holders are left out, not cut
    const [hx, hy] = F.polar(px, py, D.head, nd);
    if (!hot && h.dist(hx, hy) < D.ro + 2) return null;
    const m = holder(pinG, { x: px, y: py, ang: nd, D, hot });
    return { ang, hot, head: m.head };
  });
  const hot = T.hot.map((i) => pins[i]);

  // the killer T cell: its body never turns (the light stays upper left); render() draws its receptors
  // round it, the docked one facing the cell
  const tG = F.g(h.main, { class: 'ch4h-t' });
  const killer = refine(F.killerT(tG, { x: 0, y: 0, r: rt, seed: 2 }), { lw: HERO.line(rt) });
  const tcrG = F.g(tG);

  // recognition at the contact: the ring alone, fine, in the killer's line colour (no "+" chip in a
  // picture without text); render() moves it onto the docked piece
  const rec = F.recognition(h.front, { x: 0, y: 0, r: D.ring, line: 'cd8', lw: Math.max(1, rt * 0.03), chip: false });
  return { cx, cy, cell, pins, hot, rest: hot[0].ang, tG, tcrG, killer, rec, reach: reachT, stand, rt, tOut, tLen, D };
}

/** how close the T cell leans in with its contact at `deg`: fully on a viral piece, standing off between and over the cell's own */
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
 * it can go the short way. Held at the end of its reach beside a viral piece, it docks on it if it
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
  // its receptors: the one facing the cell at the dock's size, two smaller ones round its outline,
  // so that the contact leads (redrawn on the outline, not turned, so each stands square on it)
  d.tcrG.replaceChildren();
  const toward = nd + 180;
  for (const o of [0, ...TCR_OFFS]) {
    const [px, py, pn] = d.killer.edge(toward + o, -0.6);
    receptor(d.tcrG, o ? { x: px, y: py, ang: pn, len: d.tLen * 0.8, D: d.D, k: 0.74 } : { x: px, y: py, ang: toward, len: d.tLen, D: d.D });
  }
  // the ring sits on the nearest viral piece, and shows only while docked on it
  const q = d.hot.reduce((a, b) => (Math.abs(angDiff(deg, a.ang)) <= Math.abs(angDiff(deg, b.ang)) ? a : b));
  d.rec.grp.setAttribute('transform', `translate(${fx(q.head[0])} ${fx(q.head[1])})`);
  F.setAlpha(d.rec.grp, F.smooth(Math.max(0, (lean - 0.6) / 0.4)));
}
