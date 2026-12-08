// ch05-hero (Focus): help, in one picture. A mature dendritic cell, the largest shape, in its green
// a step lighter than a subject's (the platform: lift), holds two T cells in the notches between its
// processes. Each is docked on its own peptide–MHC, with its own recognition ring: a helper T cell
// (cerulean) and a killer T cell (Prussian blue). A stream of cytokine dots in the helper's colour
// arcs over the process between them and lands on the killer, which has switched on: the activated
// form, a larger blast with its granules massed at its front, still holding its contact by its
// trailing end. Recognition comes first and is the killer's own; the helper's signal adds to it.
// Other T cells of the lymph node stand behind, on the far plane, in the sand of the ground. The
// still is the whole picture; nothing moves on its own.
//
// The reader's gesture (focusHero act): the story is one progress q, from the helper's signal not yet
// sent (the killer docked on its peptide, ringed, and still resting) to the key picture. Moving the
// pointer from the helper toward the killer carries the signal across: the dots reach the killer,
// which switches on. Entering the plate, or hovering or focusing the Next card, replays it: a quick
// rewind, then the signal crosses again. Leaving returns to the key picture; reduced motion jumps.
// Decorative (aria-hidden): the chapter's subtitle says what it shows.
import * as F from '../focus/index.js';
import { focusHero, refine, lift, HERO } from '../focus/hero.js';

const D2R = Math.PI / 180;
const DC_SEED = 179;            // turns the dendritic cell's five processes so that two notches face up
const HELP = -100, KILL = -28;  // deg (screen: 0 east, 90 south): the notches the two T cells dock in
// the point each frame centres on, su from the dendritic cell's centre: the two T cells and the
// stream between them; the dendritic cell runs off the plate
const FOCUS = { lens: [0.22, -0.43], band: [0.2, -0.42], thumb: [0.29, -0.47] };
// the far plane: T cells of the node behind the scene, each [angle, share of the way to the edge]
// (h.rim): cut about in half by the edge, or whole and clear of it
const FAR = {
  lens: [[-126, 1], [-30, 1], [60, 0.98]],
  band: [[-172, 1], [-14, 1], [22, 1]],
  thumb: [],
};
// the stream at rest, front first: where each dot is along its way (1: arrived at the killer, at that
// angle off the line between the cells) and its sideways offset (su); a thumb keeps five. The helper
// releases them one after another, EMIT of q apart, front first.
const STREAM = {
  full: [[1, 0, -30], [1, 0, 0], [1, 0, 30], [0.86, 0.034], [0.76, -0.03], [0.63, 0.012], [0.52, 0.042], [0.42, -0.034], [0.29, 0.022], [0.18, -0.022], [0.08, 0.012]],
  thumb: [[1, 0, -16], [1, 0, 20], [0.74, 0.014], [0.5, -0.016], [0.26, 0.012]],
};
const EMIT = { full: 0.05, thumb: 0.1 };
const CLEAR = 0.11;             // su: how far the stream passes above the tip of the process between the cells
const ARRIVE = [0.46, 0.54, 0.6];   // q at which the bound dots reach the killer
const ON = [0.58, 0.92];        // q over which the killer switches on

export default async function mount(fig, ctx) {
  // a: fast, b: slow. q = 1 − a + b. Rest (a = b = 0) is the key picture. Engaging sends a to 1 and b
  // to the pointer's progress (1 without a point): q rewinds quickly, then follows b back up.
  const springs = { a: new F.Spring(0, 4, 1), b: new F.Spring(0, 0.55, 1) };
  await focusHero(ctx, {
    seed: 5,
    ground: 'warm',
    focus: FOCUS,
    compose,
    act: {
      springs,
      rest: () => ({ a: 0, b: 0 }),
      target: (p, h, d) => ({ a: 1, b: p && d.H ? along(p, d.H, d.K) : 1 }),
      render,
    },
  });
  return {};
}

const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const dot2 = (a, b) => a[0] * b[0] + a[1] * b[1];
/** the story's progress at a pointer: how far it is along the line from the helper to the killer */
const along = (p, a, b) => { const ab = sub(b, a); return F.clamp(dot2(sub(p, a), ab) / (dot2(ab, ab) || 1), 0, 1); };
const angDiff = (a, b) => ((((a - b) % 360) + 540) % 360) - 180;
const fx = (v) => Math.round(v * 100) / 100;

function compose(h) {
  const rd = h.S(HERO.R.dc), rt = h.S(HERO.R.lymphocyte);
  const [dx, dy] = h.P(0, 0);
  // the dock is drawn large, so the fit itself reads: a peptide bead held in a receptor's cup
  const pinLen = Math.max(4, h.S(0.07)), pr = Math.max(2.4, h.S(0.037));
  const tLen = Math.max(3, rt * 0.3), cup = pr * 1.25;
  const reach = pinLen + pr - 0.6 + tLen + cup * 0.55;        // from the membrane to a T cell's edge, docked
  const lwT = HERO.line(rt);

  // the far plane: other T cells of the node (focusHero prints the layer in the ground's colour)
  for (const [deg, k] of FAR[h.tier]) {
    const [x, y] = h.rim(deg, k);
    refine(F.tCell(h.far, { x, y, r: rt, kind: 'cd4', state: 'resting', emph: 'context' }), { lw: lwT, nucleus: { at: [0.12, 0.1], k: 0.8 } });   // not a disc centred in a disc: a target
  }

  // the dendritic cell, in colour: the scene's largest shape, a step lighter than a subject, so that
  // the T cells on it are the picture's darks. Its notches are midway between its processes.
  const dc = lift(refine(F.dendritic(h.back, { x: dx, y: dy, r: rd, seed: DC_SEED, emph: 'subject' }), { lw: HERO.line(rd), nucleus: { k: 0.86 } }));
  const tips = dc.at.tips.map(([x, y]) => Math.atan2(y - dy, x - dx) / D2R);
  const notches = tips.map((a) => a + 36);
  const near = (list, deg) => list.reduce((a, b) => (Math.abs(angDiff(a, deg)) <= Math.abs(angDiff(b, deg)) ? a : b));
  const aH = near(notches, HELP), aK = near(notches, KILL);

  // what it displays in the two notches: a peptide on MHC for each T cell (foreign: the red of what it
  // collected)
  const pinG = F.g(h.main, { class: 'ch5h-pins' });
  const dock = (deg) => {
    const [px, py, nd] = dc.edge(deg, 0.4);
    const m = F.mhcPin(pinG, { x: px, y: py, ang: nd, len: pinLen, r: pr, role: 'hot' });
    const n = [Math.cos(nd * D2R), Math.sin(nd * D2R)];
    return { head: m.head, nd, n, C: [px + n[0] * (reach + rt), py + n[1] * (reach + rt)] };   // C: a docked resting T cell's centre
  };
  const dH = dock(aH), dK = dock(aK);
  const H = dH.C;

  // a T cell's receptors: the one on the peptide it is docked on, at the dock's size, and three smaller
  // ones round its outline at `offs` (deg) from it, so the contact leads
  const receptors = (p, cell, toward, offs = [96, 180, 264]) => {
    for (const o of [0, ...offs]) {
      const [px, py, nd] = cell.edge(toward + o, -0.6);
      F.tcrPin(p, o ? { x: px, y: py, ang: nd, len: tLen * 0.8, cup: cup * 0.74 } : { x: px, y: py, ang: toward, len: tLen, cup });
    }
  };
  // the killer's leave free its face toward the stream, where the cytokines land, and keep off the process below it
  const K_OFFS = [150, 205, 262];

  // the helper, docked
  const hG = F.g(h.main, { class: 'ch5h-helper', transform: `translate(${fx(H[0])} ${fx(H[1])})` });
  receptors(hG, refine(F.helperT(hG, { x: 0, y: 0, r: rt, seed: 4 }), { lw: lwT }), dH.nd + 180);

  // the killer, two looks docked on the same peptide: resting, and switched on (a blast drawn out
  // away from the dendritic cell, its granules at its front, holding the contact by its trailing end).
  // Neither body turns, so the light stays upper left.
  const kG = F.g(h.main, { class: 'ch5h-killer' });
  const restG = F.g(kG, { transform: `translate(${fx(dK.C[0])} ${fx(dK.C[1])})` });
  const kRest = refine(F.killerT(restG, { x: 0, y: 0, r: rt, seed: 2 }), { lw: lwT });
  receptors(restG, kRest, dK.nd + 180, K_OFFS);
  const probe = F.killerT(F.g(null), { x: 0, y: 0, r: rt, state: 'activated', polarity: dK.nd });
  const tail = Math.hypot(...probe.edge(dK.nd + 180, 0).slice(0, 2));     // the trailing end's reach
  const KA = [dK.C[0] + dK.n[0] * (tail - rt), dK.C[1] + dK.n[1] * (tail - rt)];
  const actG = F.g(kG, { transform: `translate(${fx(KA[0])} ${fx(KA[1])})` });
  const kAct = refine(F.killerT(actG, { x: 0, y: 0, r: rt, state: 'activated', polarity: dK.nd, seed: 2 }), { lw: lwT });
  receptors(actG, kAct, dK.nd + 180, K_OFFS);

  // recognition at each contact, in the recognizing cell's line colour: the ring alone (no "+" chip in
  // a picture without text)
  const ringR = cup * 2.1, ringW = Math.max(1.3, rt * 0.045);
  F.recognition(h.front, { x: dH.head[0], y: dH.head[1], r: ringR, line: 'cd4', lw: ringW, chip: false });
  F.recognition(h.front, { x: dK.head[0], y: dK.head[1], r: ringR, line: 'cd8', lw: ringW, chip: false });

  // the cytokines: dots in the helper's colour, on an arc from the helper's face over the tip of the
  // process between the two cells to the killer's face
  const dr = Math.max(2.2, h.S(0.027));
  const tipA = near(tips, (aH + aK) / 2), [tx, ty] = F.polar(dx, dy, rd * 2, tipA);
  const top = F.polar(tx, ty, h.S(CLEAR) + dr, tipA);                    // the arc's highest point
  const toTop = Math.atan2(top[1] - H[1], top[0] - H[0]) / D2R;
  const A = F.polar(H[0], H[1], rt + dr * 0.4, toTop);                  // the stream leaves the helper's membrane
  const dots = (h.thumb ? STREAM.thumb : STREAM.full).map(([f, off, spread = 0], i) => {
    const grp = F.g(h.front);
    // the stream swells from its source to its target, which gives it a direction in a still
    F.cytokine(grp, { x: 0, y: 0, r: dr * (0.5 + 0.65 * f), from: 'cd4' });
    const e = i * EMIT[h.thumb ? 'thumb' : 'full'];
    // where it arrives at the killer: on the side toward the stream, in either look
    const back = Math.atan2(top[1] - KA[1], top[0] - KA[0]) / D2R + spread;
    // (a dot's width off the membrane: touching it, a dot in the killer's own blue reads as a bleb)
    const er = kRest.edge(back, dr * 2.3), ea = kAct.edge(back, dr * 2.3);
    return { grp, f, e, end: f >= 1 ? ARRIVE[i] ?? ARRIVE.at(-1) : 1, off: h.S(off), B0: [dK.C[0] + er[0], dK.C[1] + er[1]], B1: [KA[0] + ea[0], KA[1] + ea[1]] };
  });
  return { H, K: KA, A, top, restG, actG, dots };
}

function render({ a, b }, h, d) {
  if (!d.H) return;
  const q = F.clamp(1 - a + b, 0, 1);
  const on = F.smooth(F.seg(q, ON[0], ON[1]));
  // the killer switches on in place: the blast comes up over the resting cell, which then goes
  F.setAlpha(d.actG, F.seg(on, 0, 0.6));
  F.setAlpha(d.restG, 1 - F.seg(on, 0.6, 1));
  // the dots: along the arc from the helper's face to their place on the killer's face, which swells
  // as it switches on
  const [ax, ay] = d.A;
  for (const s of d.dots) {
    const p = s.f * F.clamp((q - s.e) / (s.end - s.e), 0, 1);
    const bx = F.lerp(s.B0[0], s.B1[0], on), by = F.lerp(s.B0[1], s.B1[1], on);
    const u = F.smooth(p) * 0.35 + p * 0.65;
    // a curve through the arc's highest point at its middle
    const cx = 2 * d.top[0] - (ax + bx) / 2, cy = 2 * d.top[1] - (ay + by) / 2;
    let x = (1 - u) * (1 - u) * ax + 2 * (1 - u) * u * cx + u * u * bx;
    let y = (1 - u) * (1 - u) * ay + 2 * (1 - u) * u * cy + u * u * by;
    // a dot drifts sideways once it is clear of the helper, and less as it nears the killer
    const tx = 2 * (1 - u) * (cx - ax) + 2 * u * (bx - cx), ty = 2 * (1 - u) * (cy - ay) + 2 * u * (by - cy), tl = Math.hypot(tx, ty) || 1;
    const w = Math.min(1, u * 4) * (1 - u * u * u) * s.off;
    x += (-ty / tl) * w; y += (tx / tl) * w;
    s.grp.setAttribute('transform', `translate(${fx(x)} ${fx(y)})`);
    F.setAlpha(s.grp, F.seg(q, s.e, s.e + 0.02));
  }
}
