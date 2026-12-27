// ch01-hero (Focus): molecular recognition in one picture. A body cell, buff on the cool ground, rises
// from below and carries receptors on its surface (ink blue), each a two-lobed head with a pocket in it.
// Molecules drift over it. The vermilion ones carry the knob that fits the pocket: one is docked, seated
// in the receptor at the top of the cell (upright, where the fit is seen square on), a second is on its
// way into the next one, a third is adrift. The umber ones are narrow above and stand on a broad flat
// foot, wider than the pocket: one hangs off a receptor's pocket, tilted, with clear water between them,
// and cannot seat. Binding is one shape fitting another, and only that one. Neighbouring cells stand
// behind, on the far plane, and two more molecules with them, one of each kind, tone on tone. The still is
// the whole picture; nothing moves on its own.
//
// The reader's gesture (focusHero act): move the pointer round the cell, or tap beside it, and the
// fitting molecule on that side docks in its receptor. Receptors bind independently: a molecule that
// has docked stays docked while others dock beside it, and every one the reader brought in lets go
// only on leaving, which brings back the key picture. Hovering or focusing the Next card docks the
// molecule that was on its way. Reduced motion jumps. Decorative (aria-hidden): the chapter's
// subtitle says what it shows.
//
// The kit's receptor() and ligand() stand upright, so each is drawn in a rotated frame with its `rot`
// (and, as a ligand turns on its way in, its light(rot)), which keeps the lit faces toward the upper
// left. They are drawn larger than life and set down smaller (FINE), so that their contour is as fine as
// a cell's, and it is a deep tone of their own (softened). The molecule that does not fit is drawn here
// with the kit's painter (F.PAINT), in the ligand's manner.
import * as F from '../focus/index.js';
import { focusHero, lift, HERO } from '../focus/hero.js';

const { D2R } = F;
const REST = -90;                   // deg (screen: 0 east, 90 south): the docked receptor, at the top
const polarU = (d, a = REST) => [Math.cos(a * D2R) * d, Math.sin(a * D2R) * d];
const CELL = { lens: 0.56, band: 0.6, thumb: 0.52 };    // su: the body cell, drawn large enough to be cut by the plate's lower edge, so that its molecules can be large
const NM = { lens: 0.044, band: 0.043, thumb: 0.045 };  // px per nm, in su (a receptor's head is 4.9 nm wide)
const SEAT = 8;                     // nm from a receptor's foot to a seated molecule's centre, as the kit seats a ligand
const LIFT = 4.5;                   // nm a molecule stands off its receptor before it seats
const LEAN = [8.7, 0.9, -30];       // where a molecule that cannot seat hangs off a receptor's pocket: the middle of its foot, [nm out, nm to the side], and its tilt (deg)
const FINE = 1.45;                  // how much larger than it is shown a molecule is drawn: its pen's line is as much finer
const NEAR = 75;                    // deg: a pointer this near a receptor's side of the cell brings its molecule in
// the molecule that does not fit, in nm (u up from the underside of its foot): a lobe behind, and a body that is narrow
// above and spreads into a flat foot
const ODD_BACK = [[0.2, 2.7], [0.8, 2.0], [1.6, 1.9], [2.2, 2.5], [2.12, 3.3], [1.5, 3.86], [0.7, 3.7]];
const ODD_BODY = [[-2.6, 0.78], [-2.46, 0.16], [-1.7, -0.03], [0, 0.05], [1.7, -0.03], [2.44, 0.12], [2.66, 0.74], [2.36, 1.36], [1.66, 1.6], [1.3, 2.05], [1.2, 2.8], [0.78, 3.44], [-0.1, 3.72], [-1.0, 3.46], [-1.4, 2.8], [-1.32, 2.0], [-1.66, 1.54], [-2.32, 1.4]];
// Per tier:
//   rec   the receptors round the cell: [place (deg), lean off the way straight out (deg), nm its foot stands
//         sunk behind the cell's edge], unevenly spaced and no two alike, so the ring is not a dial; none where
//         the plate would cut it, or the molecule that docks in it
//   fit   the molecules that fit: the receptor each docks in, and where it is when free. `aim`: on its
//         way in, [nm off the receptor's head, nm to the side, tilt (deg)]; `home`: adrift, [angle about
//         the cell's centre (deg), distance from it (su), turn on the page (deg; 0: upright, as the
//         docked one, so the two read as one shape)]; with `off` it waits beyond the plate's edge (the
//         thumb has no room for it) and comes in when called. The first is the docked one.
//   odd   the molecules that do not fit: hanging off a receptor's pocket (`on`: the receptor), or adrift
//         (`home`: [angle, distance, turn on the page (deg)])
//   far   neighbouring cells on the far plane: [angle, share of the way to the edge] (h.rim), seed, sides
//   haze  other molecules on the far plane: [angle, share of the way to the edge (h.rim), turn (deg), px per nm (su), whether it fits]
//   nuc   how far the cell's nucleus stands from its middle (shares of its radius), clear of the plate's edge
//   focus the point the frame centres on, su from the cell's centre
const TIERS = {
  lens: {
    rec: [[-90, 0, 0], [-124, -4, 0.3], [-154, 7, 0.5], [-53, 5, 0.1], [-17, -6, 0.45]],
    fit: [{ rec: 0 }, { rec: 1, aim: [4.2, -1.0, -15] }, { rec: 2, home: [-143, 1.05, -14] }],
    odd: [{ on: 3 }, { home: [-61, 1.27, 24] }],
    far: [[-131, 1.0, 24, 7], [-7, 1.1, 31, 6]],
    haze: [[-107, 0.64, 24, 0.036, true], [-80, 0.8, -24, 0.034, false]],
    nuc: [-0.16, -0.08],
    focus: [0.01, -0.62],
  },
  band: {
    rec: [[-90, 0, 0], [-127, -5, 0.3], [-158, 6, 0.5], [-53, 5, 0.1], [-16, -6, 0.45]],
    fit: [{ rec: 0 }, { rec: 1, aim: [4.2, -1.0, -15] }, { rec: 2, home: [-150, 1.3, -12] }],
    odd: [{ on: 3 }, { home: [-37, 1.3, 24] }],
    far: [[-152, 0.98, 24, 7], [13, 1.03, 31, 6]],
    haze: [[-128, 0.66, 24, 0.034, true], [-50, 0.72, -28, 0.032, false]],
    nuc: [-0.16, -0.38],
    focus: [0.02, -0.62],
  },
  thumb: {
    rec: [[-90, 0, 0], [-43, 3, 0], [-139, -6, 0.3]],
    fit: [{ rec: 0 }, { rec: 1, home: [-46, 1.6, 40], off: true }],
    odd: [],
    far: [],
    haze: [],
    nuc: [-0.12, 0],
    focus: [0, -0.46],
  },
};
const N = 3;                        // springs: one per fitting molecule of the largest tier

export default async function mount(fig, ctx) {
  const springs = Object.fromEntries(Array.from({ length: N }, (_, i) => [`d${i}`, new F.Spring(i ? 0 : 1, 0.85, 0.9)]));
  // the molecules the reader has brought in since entering: each stays docked until the reader leaves
  const held = new Set();
  const docked = () => Object.fromEntries(Array.from({ length: N }, (_, i) => [`d${i}`, i === 0 || held.has(i) ? 1 : 0]));
  await focusHero(ctx, {
    seed: 1,
    ground: 'cool',
    // centre the docked pair and the cell under it
    focus: { lens: TIERS.lens.focus, band: TIERS.band.focus, thumb: TIERS.thumb.focus },
    compose,
    act: {
      springs,
      rest: () => { held.clear(); return docked(); },
      target(p, h, d) {
        if (!d.fit) return docked();
        // the Next card (a thumb, or engaged without a point): the molecule on its way in docks
        if (!p || h.thumb) { held.add(1); return docked(); }
        // the plate: the molecule whose receptor is on the pointer's side of the cell (within NEAR of
        // it) docks, beside those already docked
        const a = Math.atan2(p[1] - d.cy, p[0] - d.cx) / D2R;
        let k = 0;
        d.fit.forEach((L, i) => { if (Math.abs(angDiff(a, L.recA)) < Math.abs(angDiff(a, d.fit[k].recA))) k = i; });
        if (Math.abs(angDiff(a, d.fit[k].recA)) < NEAR) held.add(k);
        return docked();
      },
      render,
    },
  });
  return {};
}

const angDiff = (a, b) => ((((a - b) % 360) + 540) % 360) - 180;
/** a tone in its own hue with more colour in it, a step deeper: the body cell's nucleus, so that it is not a grey disc */
const fuller = (hex, k = 1.5, dL = -0.02) => { const [L, a, b] = F.oklab(hex); return F.fromOklab([L + dL, a * k, b * k]); };
const lerp = (a, b, t) => a + (b - a) * t;
const fx = (v, n = 2) => +v.toFixed(n);

/** a receptor standing on the cell's outline at polar angle deg, its foot `sunk` nm behind the edge, pointing `lean` deg off the way out from the cell's centre */
function receptorOn(p, cell, [deg, lean, sunk], s) {
  const [x, y] = cell.edge(deg, -1 - sunk * s), out = deg + lean, rot = out + 90;
  softened(F.receptor(F.g(p, { transform: `translate(${fx(x)} ${fx(y)}) rotate(${fx(rot)}) scale(${fx(1 / FINE)})` }), { x: 0, y: 0, s: s * FINE, dir: -1, tm: false, labels: false, rot }).head, F.MOL.pd1);
  // n: the way it points; at(u, v): the point u nm out along it and v nm to its side
  const n = [Math.cos(out * D2R), Math.sin(out * D2R)];
  return { deg, rot, at: (u, v = 0) => [x + (n[0] * u - n[1] * v) * s, y + (n[1] * u + n[0] * v) * s] };
}

/** a molecule's contour (the first thing in the group it is drawn in) in a deep tone of its own set, not the pen's black; a style, so that it stays when the light is set again */
function softened(grp, set) { grp.firstElementChild.style.fill = F.mix(set.core, F.PEN, 0.35); return grp; }
/** a ligand drawn about its own centre (the kit draws it standing on its receptor's foot), so that it can turn as it moves; far: on the far plane, whose colours focusHero sets */
function molecule(p, s, opts) {
  const { far, ...o } = opts, L = F.ligand(F.g(p, { transform: `translate(0 ${fx(SEAT * s)}) scale(${fx(1 / FINE)})` }), { x: 0, y: 0, s: s * FINE, dir: -1, ...o });
  if (!far) softened(L.grp, F.MOL.pep);
  return L;
}
/** a molecule that does not fit, the middle of its foot's underside at the origin; rot: the turn of the frame it is drawn in (deg) */
function misfit(p, s, rot, far = false) {
  const { hand, lump, paintParts } = F.PAINT, set = F.roleSet('pep'), up = ([x, u]) => [x * 10, -u * 10], k = (s * FINE) / 10;
  const parts = [hand('back', 'self', lump(ODD_BACK.map(up)), { depth: 6, glint: true }), hand('body', 'self', lump(ODD_BODY.map(up)), { depth: 8, glint: true })];
  const grp = F.put(p, paintParts(parts, { k, level: 'M', paint: k >= 1.75 ? 'L' : 'M', rot, id: 'ch1h/odd', node: p, tones: () => set }), { transform: `scale(${fx(s / 10, 3)})` });
  return far ? grp : softened(grp, set);
}

function compose(h) {
  const T = TIERS[h.tier], s = h.S(NM[h.tier]), rb = h.S(CELL[h.tier]);
  const [cx, cy] = h.P(0, 0);
  const half = 3 * s;                                       // a molecule's half-size, for keeping it on the plate
  // a point adrift, pulled toward the cell where the plate would cut the molecule
  const adrift = ([a, dist]) => {
    let k = 1, pt = h.P(...polarU(dist, a));
    while (k > 0.6 && h.dist(...pt) < half + 4) { k -= 0.02; pt = h.P(...polarU(dist * k, a)); }
    return pt;
  };

  // the far plane: neighbouring body cells, cut by the plate (tissue that goes on), and other molecules
  T.far.forEach(([deg, k, seed, sides], i) => {
    const [x, y] = h.rim(deg, k);
    F.healthyCell(h.far, { x, y, r: h.S(0.31), sides, seed, lw: 1, nucleus: { at: [i ? -0.3 : 0.26, i ? -0.06 : 0.24], k: 0.8 } });
  });
  for (const [deg, k, turn, nm, fits] of T.haze) {
    const [x, y] = h.rim(deg, k), p = F.g(h.far, { transform: `translate(${fx(x)} ${fx(y)}) rotate(${turn})` });
    if (fits) molecule(p, h.S(nm), { profile: 'notch', rot: turn, far: true }); else misfit(p, h.S(nm), turn, true);
  }

  // the subject: the body cell and its receptors
  // (buff, not the kit's pale sand: a cell the colour of the page round the lens reads as a hole in the ground)
  const t = F.tone('healthy');
  const cell = lift(F.healthyCell(h.main, { x: cx, y: cy, r: rb, sides: 12, seed: 12, lw: HERO.line(rb) }), -0.015, 1.8);
  cell.nucleus.recolor({ lit: fuller(t.nuc), sh: fuller(t.nucSh) });
  cell.nucleus.move(cell.nucleus.x + rb * T.nuc[0], cell.nucleus.y + rb * T.nuc[1]);
  const recG = F.g(null, { class: 'ch1h-rec' });
  h.main.insertBefore(recG, cell.grp);                      // each stands behind the cell's edge, as a pin does
  const recs = T.rec.map((q) => receptorOn(recG, cell, q, s));

  // the molecules that do not fit, in the umber of the body's own molecules. One hangs off a receptor's pocket, tilted
  // and clear of it, its foot wider than the pocket's mouth: it cannot seat
  const oddG = F.g(h.front, { class: 'ch1h-odd' });
  for (const o of T.odd) {
    const r = o.on != null ? recs[o.on] : null;
    const [x, y] = r ? r.at(LEAN[0], LEAN[1]) : adrift(o.home), rot = r ? r.rot + LEAN[2] : o.home[2];
    misfit(F.g(oddG, { transform: `translate(${fx(x)} ${fx(y)}) rotate(${fx(rot)})` }), s, rot);
  }

  // the molecules that fit; posed by render()
  const fitG = F.g(h.front, { class: 'ch1h-fit' });
  const fit = T.fit.map((L) => {
    const r = recs[L.rec], seatRot = r.rot;
    // the stand-off point stays on the plate, so the whole way in is seen
    let off = LIFT;
    while (off > 1 && h.dist(...r.at(SEAT + off)) < half + 3) off -= 0.5;
    const grp = F.g(fitG), lig = molecule(grp, s, { profile: 'notch' });
    // free: on its way in (a tilt off its docked pose) or adrift (a turn on the page, taken the short way round to its docked pose)
    const free = L.aim ? { H: r.at(SEAT + L.aim[0], L.aim[1]), rot: seatRot + L.aim[2] }
      : L.home ? { H: L.off ? h.P(...polarU(L.home[1], L.home[0])) : adrift(L.home), rot: seatRot + angDiff(L.home[2], seatRot) } : { H: r.at(SEAT + off), rot: seatRot };
    return { grp, light: lig.light, recA: r.deg, S: r.at(SEAT), A: r.at(SEAT + off), H: free.H, seatRot, homeRot: free.rot };
  });
  return { fit, cx, cy };
}

function render(v, h, d) {
  if (!d.fit) return;
  d.fit.forEach((L, i) => {
    const t = Math.max(0, Math.min(1, v[`d${i}`] ?? 0));
    let x, y, rot = L.seatRot;
    // free → just off the receptor, turning to face it; then straight down into the pocket
    if (t < 0.7) {
      const u = F.smooth(t / 0.7);
      x = lerp(L.H[0], L.A[0], u); y = lerp(L.H[1], L.A[1], u); rot = lerp(L.homeRot, L.seatRot, u);
    } else {
      const u = (t - 0.7) / 0.3;
      x = lerp(L.A[0], L.S[0], u); y = lerp(L.A[1], L.S[1], u);
    }
    L.grp.setAttribute('transform', `translate(${fx(x)} ${fx(y)}) rotate(${fx(rot)})`);
    L.light(rot);
  });
}
