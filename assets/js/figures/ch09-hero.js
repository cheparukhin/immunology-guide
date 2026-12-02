// ch09-hero (Focus): an antibody can only bind, in one picture. A cancer cell, plum a step lighter
// than a subject's (the platform: lift), carries its surface antigens: lavender diamonds on stalks.
// Drug antibodies hold them round one side, Ys with the drug's dark stem, each holding two antigens
// by its arm tips, Fc pointing out; one more is on its way in, arms first. On the other side a
// bispecific T-cell engager, its tumour arm on a target of its own (a circle-headed antigen), holds a
// killer T cell by its other arm, told apart by tone: the engager is shorter than a Y, so the T cell,
// the picture's dark, is pulled into a tight contact and has switched on, its granules massed at it. Each drug does nothing but bind; what it binds decides what follows. Other
// cells of the tumour stand behind, on the far plane. The still is the whole picture; nothing moves on
// its own.
//
// The reader's gesture (focusHero act): the story is one progress q, from the T cell passing at a
// distance (resting; the engager on the cancer cell, its free arm open) to the key picture. Moving the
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
//   gap    the engager's length, its target's face to the T cell's membrane (su): no longer than a
//          drug Y, so the contact is tight
//   ys     the drug antibodies bound, each on two antigens
//   free   drug antibodies on their way in: [angle, su off the antigens they will hold, turn (deg)]
//   bare   antigens with nothing bound
//   far    cells of the tumour on the far plane: [angle round the frame's centre, share of the way to
//          the edge (h.rim), seed]
//   away   how far (su) the T cell waits along the docking line before it is brought in (in a thumb,
//          beyond the edge: it comes in on the gesture)
//   k      the molecules' scale (× the lens's), so that they hold in a small frame
//   focus  the point the frame centres on
const TIERS = {
  lens: {
    cell: [6, [0.14, 0.18]],
    dock: -148,
    gap: 0.13,
    ys: [-96, -40, 10, 60, 112],
    free: [[150, 0.12, 6]],
    bare: [-68],
    far: [[-174, 1.0, 7], [-110, 1.02, 11], [80, 1.13, 4]],
    away: 0.26,
    k: 1,
    focus: [-0.15, -0.04],
  },
  band: {
    cell: [6, [0.14, 0.12]],
    dock: -174,
    gap: 0.13,
    ys: [-52, -4, 44],
    free: [[-112, 0.06, 4]],
    bare: [96, 150],
    far: [[-160, 1.0, 7], [4, 1.04, 11], [150, 1.0, 4]],
    away: 0.32,
    k: 1,
    focus: [-0.22, -0.1],
  },
  thumb: {
    cell: [6, [0.18, 0.2]],
    dock: -156,
    gap: 0.12,
    ys: [-98],
    free: [],
    bare: [],
    far: [],
    away: 0.6,
    k: 1.35,
    focus: [-0.34, -0.2],
  },
};
// q over which the T cell comes in, and over which it switches on once held
const T_IN = [0, 0.78];
const ON = [0.72, 1];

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
/** a pin's place from a cell's edge(): its foot and the way it points */
const pin = ([x, y, ang]) => ({ x, y, ang });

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
  const C = refine(lift(F.cancerCell(h.back, { x: cx, y: cy, r: rc, seed })), { lw: HERO.line(rc), nucleus: { at: nu, k: 0.9 } });

  // its surface antigens: the targets of the drug antibodies (HER2, diamonds)
  const agLen = Math.max(3, h.S(0.05) * k), agR = Math.max(2.6, h.S(0.032) * k);
  const agG = F.g(h.main, { class: 'ch9h-antigens' });
  const antigen = (deg) => F.antigenPin(agG, { ...pin(C.edge(deg, -0.4)), len: agLen, r: agR, shape: 'diamond' });
  for (const deg of T.bare) antigen(deg);

  // the drug antibodies: each holds two antigens by its arm tips, its stem (the drug's dark hinge)
  // pointing out; one on its way in keeps the same pose, arms toward the cell, its antigens still bare
  const ySize = Math.max(7, h.S(0.075) * k), ys = ySize / 7;
  const yG = F.g(h.front, { class: 'ch9h-drugs' });
  const dA = Math.atan2(5.5 * ys, rc + agLen + 2 * agR) / D2R;   // half the angle between the two antigens a Y holds
  for (const deg of T.ys) {
    const a1 = antigen(deg - dA), a2 = antigen(deg + dA);
    const nd = C.edge(deg)[2], n = [Math.cos(nd * D2R), Math.sin(nd * D2R)];
    const d = 6 * ys - agR * 0.5;                                // the hinge, its arms' length out from their tips
    F.yPin(yG, { x: (a1.tip[0] + a2.tip[0]) / 2 + n[0] * d, y: (a1.tip[1] + a2.tip[1]) / 2 + n[1] * d, ang: nd, size: ySize, variant: 'drug' });
  }
  for (const [deg, off, turn] of T.free) {
    antigen(deg - dA); antigen(deg + dA);
    // drawn nearer the cell where the plate's edge would come within 10 px of it
    let o = h.S(off), x, y;
    do { [x, y] = C.edge(deg, agLen + 2 * agR + 6 * ys + o); o -= 1; } while (o > 0 && h.dist(x, y) < 9.5 * ys + 10);
    F.yPin(yG, { x, y, ang: C.edge(deg)[2] + turn, size: ySize, variant: 'drug' });
  }

  // the engager: its lower arm on the face of its own target (a generic engager target, a circle on a
  // short stalk), its upper arm, for CD3, held by the T cell's membrane. The two arms bind different
  // things, so they differ in tone: the tumour arm the drug's deep sand, the CD3 arm its pale one.
  const [ex, ey, nd] = C.edge(T.dock, -0.4);
  const n = [Math.cos(nd * D2R), Math.sin(nd * D2R)];
  const dockAg = F.antigenPin(agG, { x: ex, y: ey, ang: nd, len: agLen * 0.35, r: agR, shape: 'circle' });
  const [fx0, fy0] = dockAg.tip;
  // (in the lens and the band, no shorter than 20 px, nor its blocks thinner than 6.5 px, so that the
  // two arms read on a phone; a thumb keeps its own, or the T cell would be pushed past the edge)
  const L = Math.max(h.thumb ? 0 : 20, h.S(T.gap) * k);
  const top = [fx0 + n[0] * L, fy0 + n[1] * L];
  const bh = Math.max(6.5, h.S(0.048) * k);
  const eg = F.engagerBridge(h.main, { x1: top[0], y1: top[1], x2: fx0, y2: fy0, h: bh });
  const [cd3Arm, tumourArm] = eg.querySelectorAll('path');
  cd3Arm.setAttribute('fill', F.ROLE.drugL.lit);
  tumourArm.setAttribute('fill', F.ROLE.drug.sh);

  // the killer T cell, two looks held by the engager's upper arm: resting (as it passes), and switched
  // on (a blast whose front, granules massed in it, faces the cancer cell). Neither body turns, so the
  // light stays upper left.
  // its granules, the killer's sign, in the lens and the band at every width (the kit draws them
  // from r = 20 only, which a 360 px phone's band falls just short of); none in a thumb
  const pol = nd + 180, lwT = HERO.line(rt), granules = !h.thumb;
  const tG = F.g(h.main, { class: 'ch9h-tcell' });
  const restC = [top[0] + n[0] * (rt - 0.6), top[1] + n[1] * (rt - 0.6)];
  const restG = F.g(tG, { transform: `translate(${fx(restC[0])} ${fx(restC[1])})` });
  refine(F.killerT(restG, { x: 0, y: 0, r: rt, granules, seed: 3 }), { lw: lwT });
  const probe = F.killerT(F.g(null), { x: 0, y: 0, r: rt, state: 'activated', polarity: pol, granules });
  const front = Math.hypot(...probe.edge(pol, 0).slice(0, 2));
  const actC = [top[0] + n[0] * (front - 0.6), top[1] + n[1] * (front - 0.6)];
  const actG = F.g(tG, { transform: `translate(${fx(actC[0])} ${fx(actC[1])})` });
  refine(F.killerT(actG, { x: 0, y: 0, r: rt, state: 'activated', polarity: pol, granules, seed: 3 }), { lw: lwT });

  // the T cell waits whole inside the frame (in a thumb, beyond its edge)
  let away = h.S(T.away);
  if (!h.thumb) while (away > 0 && h.dist(restC[0] + n[0] * away, restC[1] + n[1] * away) < rt + 6) away -= 1;
  // W: where the T cell waits, its centre; E: the engager's foot
  const W = [restC[0] + n[0] * away, restC[1] + n[1] * away];
  return { tG, restG, actG, n, away, W, E: [ex, ey] };
}

function render({ a, b }, h, d) {
  if (!d.tG) return;
  const q = F.clamp(1 - a + b, 0, 1);
  const t = F.smooth(F.seg(q, T_IN[0], T_IN[1]));
  const off = (1 - t) * d.away;
  d.tG.setAttribute('transform', `translate(${fx(d.n[0] * off)} ${fx(d.n[1] * off)})`);
  // held, it switches on in place: the blast comes up over the resting cell, which then goes
  const on = F.smooth(F.seg(q, ON[0], ON[1]));
  F.setAlpha(d.actG, F.seg(on, 0, 0.6));
  F.setAlpha(d.restG, 1 - F.seg(on, 0.6, 1));
}
