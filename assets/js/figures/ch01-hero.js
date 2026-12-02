// ch01-hero (Focus): molecular recognition in one picture. A body cell, buff on the cool ground,
// carries receptors on its surface (ink), each with a notch cut in its head. Molecules drift round it.
// The vermilion ones carry the plug that fits the notch: one is docked, seated in the receptor at the
// top of the cell (upright, where the fit is seen square on), a second is on its way into the next
// one, a third is adrift. The umber ones carry another plug: one bumps a receptor's head, askew, and
// cannot seat. Binding is one shape fitting another, and only
// that one. Neighbouring cells stand behind, on the far plane, cut by the plate. The still is the
// whole picture; nothing moves on its own.
//
// The reader's gesture (focusHero act): move the pointer round the cell, or tap beside it, and the
// fitting molecule on that side docks in its receptor. Receptors bind independently: a molecule that
// has docked stays docked while others dock beside it, and every one the reader brought in lets go
// only on leaving, which brings back the key picture. Hovering or focusing the Next card docks the
// molecule that was on its way. Reduced motion jumps. Decorative (aria-hidden): the chapter's
// subtitle says what it shows.
//
// Drawn locally in the kit's grammar (kit request): the kit's receptor() and ligand() stand upright
// only, so each is drawn in a rotated frame and relight() turns its lit faces back to the upper left
// (what solid()'s rot does), on a stalk thickened to carry at hero size; the molecules that do not fit
// are kit solids on local paths (the ligand's block with another plug), since ligand() draws only the
// vermilion that fits.
import * as F from '../focus/index.js';
import { focusHero, refine, lift, HERO } from '../focus/hero.js';

const D2R = Math.PI / 180;
const REST = -90;                   // deg (screen: 0 east, 90 south): the docked receptor, at the top
const polarU = (d, a = REST) => [Math.cos(a * D2R) * d, Math.sin(a * D2R) * d];
const NM = { lens: 0.03, band: 0.029, thumb: 0.026 };   // px per nm, in su (a receptor's head is 4.4 nm wide)
const SIDES = 12;                   // the body cell's outline: enough sides that it reads as a rounded cell, not a polygon
// nm from a receptor's foot to a seated molecule's centre: the kit seats a ligand at 8; the rest is a
// hairline of ground left between the two shapes, so that the interlock survives greyscale
const SEAT = 8.32;
const LIFT = 4.5;                   // nm a molecule stands off its receptor before it seats
const LEAN = [9.9, 0.7, 24];        // a molecule that bumps a receptor's head: [nm out, nm to the side, tilt (deg)]
const NEAR = 75;                    // deg: a pointer this near a receptor's side of the cell brings its molecule in
// Per tier:
//   rec   the receptors' places round the cell (deg), unevenly spaced so the ring is not a dial; the
//         band has none pointing down, where it has no room
//   fit   the molecules that fit: the receptor each docks in, and where it is when free. `aim`: on its
//         way in, [nm off the receptor's head, nm to the side, tilt (deg)]; `home`: adrift, [angle about
//         the cell's centre (deg), distance from it (su), turn on the page (deg; 0: upright, as the
//         docked one, so the two read as one shape)]; with `off` it waits beyond the plate's edge (the
//         thumb has no room for it) and comes in when called. The first is the docked one.
//   odd   the molecules that do not fit: bumping a receptor's head (`on`: the receptor), or adrift
//         (`home`: [angle, distance, turn on the page (deg)])
//   far   neighbouring cells on the far plane: [angle, share of the way to the edge] (h.rim), seed
//   focus the point the frame centres on, su from the cell's centre
const TIERS = {
  lens: {
    rec: [-90, -38, 30, 84, 146, 204],
    fit: [{ rec: 0 }, { rec: 1, aim: [4.4, 1.0, 14] }, { rec: 5, home: [-158, 0.9, -12] }],
    odd: [{ on: 3 }, { home: [-2, 0.86, 28] }],
    far: [[30, 1.1, 24], [136, 1.06, 22]],
    focus: [0.04, -0.07],
  },
  band: {
    rec: [-90, -32, 26, 154, 208],
    fit: [{ rec: 0 }, { rec: 1, aim: [4.4, 1.0, 14] }, { rec: 4, home: [-162, 1.06, -10] }],
    odd: [{ on: 3 }, { home: [-4, 0.98, 24] }],
    far: [[168, 1.0, 21], [-22, 1.04, 24], [26, 1.0, 22]],
    focus: [0.04, -0.11],
  },
  thumb: {
    rec: [-90, -22, 46, 118, 196],
    fit: [{ rec: 0 }, { rec: 4, home: [196, 1.0, -70], off: true }],
    odd: [],
    far: [],
    focus: [0, -0.07],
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
    // centre the cell and its docked pair, not the cell alone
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
const fuller = (hex, k = 1.9, dL = -0.03) => { const [L, a, b] = F.oklab(hex); return F.fromOklab([L + dL, a * k, b * k]); };
const lerp = (a, b, t) => a + (b - a) * t;
const fx = (v) => Math.round(v * 100) / 100;

/** the lit faces of the kit's solids inside grp, with the light offsets they were drawn with (upright) */
function litFaces(grp) {
  return [...grp.querySelectorAll('g[clip-path] > path[transform]')].map((p) => {
    const m = /translate\(\s*([-\d.e]+)[ ,]+([-\d.e]+)\s*\)/.exec(p.getAttribute('transform') || '');
    return { p, x: m ? +m[1] : 0, y: m ? +m[2] : 0 };
  });
}
/** turn those offsets by -rot, so the faces stay lit from the upper left in a frame rotated by rot (deg) */
function relight(faces, rot) {
  const a = -rot * D2R, c = Math.cos(a), s = Math.sin(a);
  for (const f of faces) f.p.setAttribute('transform', `translate(${fx(f.x * c - f.y * s)},${fx(f.x * s + f.y * c)})`);
}

/** a receptor standing on the cell's outline at polar angle deg, pointing straight out from the cell's centre */
function receptorOn(p, cell, deg, s) {
  const [x, y] = cell.edge(deg, -0.4), nd = deg;
  const grp = F.g(p, { transform: `translate(${fx(x)} ${fx(y)}) rotate(${fx(nd + 90)})` });
  F.chain(grp, 0, 0, 0, -3.3 * s, F.ROLE.ink.lit, 0.62 * s);   // the stalk, at a weight that carries
  F.receptor(grp, { x: 0, y: 0, s, dir: -1, tm: false, labels: false });
  relight(litFaces(grp), nd + 90);
  // n: the way it points; at(u, v): the point u nm out along it and v nm to its side
  const n = [Math.cos(nd * D2R), Math.sin(nd * D2R)];
  return { x, y, nd, deg, at: (u, v = 0) => [x + (n[0] * u - n[1] * v) * s, y + (n[1] * u + n[0] * v) * s] };
}

/** a molecule that does not fit: the ligand's block (4.4 × 2.8 nm, centred) with a pointed plug, too wide for the notch, on its lower face */
function oddD(s) {
  const hw = 2.2 * s, t = 1.4 * s;
  return F.polyD([[-hw, -t], [hw, -t], [hw, t], [1.5 * s, t], [0, t + 1.4 * s], [-1.5 * s, t], [-hw, t]], true);
}

function compose(h) {
  const T = TIERS[h.tier], s = h.S(NM[h.tier]), rb = h.S(HERO.R.body);
  const [cx, cy] = h.P(0, 0);
  const half = 3 * s;                                       // a molecule's half-size, for keeping it on the plate
  // a point adrift, pulled toward the cell where the plate would cut the molecule
  const adrift = ([a, dist]) => {
    let k = 1, pt = h.P(...polarU(dist, a));
    while (k > 0.6 && h.dist(...pt) < half + 4) { k -= 0.02; pt = h.P(...polarU(dist * k, a)); }
    return pt;
  };

  // the far plane: neighbouring body cells, cut by the plate (tissue that goes on)
  T.far.forEach(([deg, k, seed], i) => {
    const [x, y] = h.rim(deg, k);
    refine(F.healthyCell(h.far, { x, y, r: h.S(0.34), sides: SIDES, seed: seed + i }), { nucleus: { at: [0.1, -0.08] } });
  });

  // the subject: the body cell (its nucleus off-centre, no nucleolus: a disc with a dot in the middle of
  // a cell reads as an eye) and its receptors
  // (buff, not the kit's pale sand: a cell the colour of the page round the lens reads as a hole in the ground)
  const t = F.tone('healthy');
  const cell = refine(lift(F.healthyCell(h.main, { x: cx, y: cy, r: rb, sides: SIDES, seed: 12 }), -0.015, 1.8), { lw: HERO.line(rb), nucleus: { at: [-0.18, 0.13], k: 0.92, tone: { lit: fuller(t.nuc), sh: fuller(t.nucSh) } } });
  const recG = F.g(h.main, { class: 'ch1h-rec' });
  const recs = T.rec.map((deg) => receptorOn(recG, cell, deg, s));

  // the molecules that do not fit: the same block with a pointed plug, in the umber of the body's own
  // molecules. One bumps a receptor's head, its plug at the rim of the notch, askew: it cannot seat.
  const oddG = F.g(h.front, { class: 'ch1h-odd' });
  const lw = Math.max(1, Math.min(1.6, 0.1 * s));
  for (const o of T.odd) {
    const r = o.on != null ? recs[o.on] : null;
    const [x, y] = r ? r.at(LEAN[0], LEAN[1]) : adrift(o.home), rot = r ? r.nd + 90 + LEAN[2] : o.home[2];
    F.solid(F.g(oddG, { transform: `translate(${fx(x)} ${fx(y)}) rotate(${fx(rot)})` }), oddD(s), 'pep', { size: 2.8 * s, line: true, lw, rot });
  }

  // the molecules that fit: each drawn about its own centre, so it can turn as it moves; posed by render()
  const fitG = F.g(h.front, { class: 'ch1h-fit' });
  const fit = T.fit.map((L) => {
    const r = recs[L.rec], seatRot = r.nd + 90;
    // the stand-off point stays on the plate, so the whole way in is seen
    let off = LIFT;
    while (off > 1 && h.dist(...r.at(SEAT + off)) < half + 3) off -= 0.5;
    const grp = F.g(fitG);
    F.ligand(F.g(grp, { transform: `translate(0 ${fx(8 * s)})` }), { x: 0, y: 0, s, dir: -1, profile: 'notch', fit: 1 });   // the kit draws a ligand's centre 8 nm from its foot
    // free: on its way in (a tilt off its docked pose) or adrift (a turn on the page, taken the short way round to its docked pose)
    const free = L.aim ? { H: r.at(SEAT + L.aim[0], L.aim[1]), rot: seatRot + L.aim[2] }
      : L.home ? { H: L.off ? h.P(...polarU(L.home[1], L.home[0])) : adrift(L.home), rot: seatRot + angDiff(L.home[2], seatRot) } : { H: r.at(SEAT + off), rot: seatRot };
    return { grp, faces: litFaces(grp), recA: r.deg, S: r.at(SEAT), A: r.at(SEAT + off), H: free.H, seatRot, homeRot: free.rot };
  });
  return { fit, cx, cy };
}

function render(v, h, d) {
  if (!d.fit) return;
  d.fit.forEach((L, i) => {
    const t = Math.max(0, Math.min(1, v[`d${i}`] ?? 0));
    let x, y, rot = L.seatRot;
    // free → just off the receptor, turning to face it; then straight down into the notch
    if (t < 0.7) {
      const u = F.smooth(t / 0.7);
      x = lerp(L.H[0], L.A[0], u); y = lerp(L.H[1], L.A[1], u); rot = lerp(L.homeRot, L.seatRot, u);
    } else {
      const u = (t - 0.7) / 0.3;
      x = lerp(L.A[0], L.S[0], u); y = lerp(L.A[1], L.S[1], u);
    }
    L.grp.setAttribute('transform', `translate(${fx(x)} ${fx(y)}) rotate(${fx(rot)})`);
    relight(L.faces, rot);
  });
}
