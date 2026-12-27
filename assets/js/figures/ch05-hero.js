// ch05-hero (Focus): help, in one picture. A mature dendritic cell, the largest shape, in its green
// a step lighter than a subject's (the platform: lift), holds two T cells in the notches between its
// processes. Each is docked on its own peptide–MHC, with its own recognition ring: a helper T cell
// (cerulean) and a killer T cell (Prussian blue). A stream of cytokine dots in the helper's colour
// leaves the helper through its membrane, arcs over the process between them, drawn closer together as it
// goes, and lands on the killer, which has switched on: a larger blast that tapers to the receptor it
// holds its contact by, its granules in a loose group behind that, a step back from the membrane (it is
// armed; it is not attacking the dendritic cell), its nucleus at the back. Recognition comes first and is
// the killer's own; the helper's signal adds to it.
// Other T cells of the lymph node stand behind, on the far plane, in the sand of the ground. The
// still is the whole picture; nothing moves on its own.
//
// The reader's gesture (focusHero act): the story is one progress q, from the helper's signal not yet
// sent (the killer docked on its peptide, ringed, and still resting: a T cell not yet primed, with no
// granules) to the key picture. Moving the pointer from the helper toward the killer carries the signal
// across: the dots reach the killer, which switches on: the one cell swells into the blast, tapers to its
// contact and makes its granules behind it. Entering the plate, or hovering or focusing the Next card,
// replays it: a quick rewind, then the signal crosses again. Leaving returns to the key picture; reduced
// motion jumps.
// Decorative (aria-hidden): the chapter's subtitle says what it shows.
import * as F from '../focus/index.js';
import { focusHero, refine, lift, HERO } from '../focus/hero.js';

const D2R = Math.PI / 180;
const DC_SEED = 277;            // a dendritic cell with a wide notch at its top and one at its right, a tall process between
const HELP = -119, KILL = -39;  // deg (screen: 0 east, 90 south): where on its surface, in those notches, the two T cells dock
// the point each frame centres on, su from the dendritic cell's centre: the two T cells and the
// stream between them; the dendritic cell runs off the plate
const FOCUS = { lens: [0.27, -0.36], band: [0.3, -0.47], thumb: [0.39, -0.42] };
// the far plane: T cells of the node behind the scene, each [angle, share of the way to the edge]
// (h.rim): cut about in half by the edge, or whole and clear of it
const FAR = {
  lens: [[-126, 1], [-30, 1], [60, 0.98]],
  band: [[-172, 1], [-14, 1], [22, 1]],
  thumb: [],
};
// the stream at rest, front first: where each dot is along its way (1: arrived at the killer, its
// place there in deg off the first line of its face, LAND) and its sideways offset (su); a thumb keeps five. One size,
// one kind of molecule: that the last is half out of the helper and that they stand twice as close at the killer as at
// the helper give the still its direction. The helper
// releases them one after another, EMIT of q apart, front first, and each takes CROSS of q from one cell to the other,
// so that they keep their distance on the way.
const STREAM = {
  full: [[1, 0, -22], [1, 0, 6], [1, 0, 34], [0.895, 0.022], [0.815, -0.022], [0.72, 0.014], [0.6, 0.022], [0.44, -0.02], [0.25, 0.012], [0.055, 0]],
  thumb: [[1, 0, -16], [1, 0, 20], [0.77, 0.014], [0.45, -0.012], [0.06, 0]],
};
const EMIT = { full: 0.05, thumb: 0.1 }, CROSS = 0.44;
const LAND = 24;                // deg: how far round to its free side, off the line to the arc's highest point, they land on the killer
const CLEAR = 0.11;             // su: how far the stream passes above the tip of the process between the cells
const ON = [0.56, 0.94];        // q over which the killer switches on, once the first of them have arrived
// the blast: its size, × the resting cell's, and its shape, in shares of its radius about its middle: how far off its foot
// is, and how much it is drawn out to it over what width (radians)
const BLAST = 1.26, FOOT = 1.16, TAPER = [0.3, 0.42];
// its nucleus, at the back: [how far behind its middle, radius]; its granules: [toward the foot, across]
const BLAST_NUC = [0.29, 0.5], GRANULES = [[0.47, -0.36], [0.7, -0.17], [0.5, 0.06], [0.75, 0.13], [0.5, 0.42]];
// the helper's step from the kit's pale tone, [OKLab L, × chroma]: a cerulean as present on the plate as the killer's blue
const HELPER = [-0.075, 1.7];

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
const angTo = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / D2R;
const fx = (v) => Math.round(v * 100) / 100;

function compose(h) {
  const rd = h.S(HERO.R.dc), rt = h.S(HERO.R.lymphocyte);
  const [dx, dy] = h.P(0, 0);
  // the dock is drawn large, so the fit itself reads: a peptide bead held in a receptor's cup
  const pinLen = Math.max(4, h.S(0.07)), pr = Math.max(2.4, h.S(0.037));
  const tLen = Math.max(3, rt * 0.34), cup = pr * 1.25;
  // from the membrane to a T cell's edge, docked: the peptide's crown on the floor of the receptor's notch
  const reach = F.REACH.mhc({ len: pinLen, r: pr, role: 'hot' }).dock + F.REACH.tcr({ len: tLen, cup }).dock - 0.4;
  const lwT = HERO.line(rt), level = 'M';      // (modelled as in the lens at every size)

  // the far plane: other T cells of the node (focusHero prints the layer in the ground's colour)
  for (const [deg, k] of FAR[h.tier]) {
    const [x, y] = h.rim(deg, k);
    refine(F.tCell(h.far, { x, y, r: rt, kind: 'cd4', state: 'resting', emph: 'context' }), { lw: lwT, nucleus: { at: [0.12, 0.1], k: 0.8 } });   // not a disc centred in a disc: a target
  }

  // the dendritic cell, in colour: the scene's largest shape, a step lighter than a subject, so that
  // the T cells on it are the picture's darks
  const dc = lift(refine(F.dendritic(h.back, { x: dx, y: dy, r: rd, seed: DC_SEED, emph: 'subject' }), { lw: HERO.line(rd), nucleus: { k: 0.86 } }));
  // what it displays in the two notches: a peptide on MHC for each T cell (foreign: the red of what it
  // collected), on class II for the helper and on class I for the killer
  const pinG = F.g(h.main, { class: 'ch5h-pins' });
  const dock = (deg, cls) => {
    const [px, py, nd] = dc.edge(deg, 0.4);
    const m = F.mhcPin(pinG, { x: px, y: py, ang: nd, len: pinLen, r: pr, role: 'hot', cls });
    const n = [Math.cos(nd * D2R), Math.sin(nd * D2R)];
    return { head: m.head, nd, n, C: [px + n[0] * (reach + rt), py + n[1] * (reach + rt)] };   // C: a docked resting T cell's centre
  };
  const dH = dock(HELP, 2), dK = dock(KILL, 1);
  const H = dH.C;

  // the stream's way: over the tip of the process that stands between the two cells
  const dr = Math.max(2.4, h.S(0.03));
  const between = angTo([dx, dy], [(H[0] + dK.C[0]) / 2, (H[1] + dK.C[1]) / 2]);
  const tip = dc.at.tips.reduce((a, b) => (Math.abs(angDiff(angTo([dx, dy], a), between)) <= Math.abs(angDiff(angTo([dx, dy], b), between)) ? a : b));
  const top = F.polar(tip[0], tip[1], h.S(CLEAR) + dr, angTo([dx, dy], tip));      // the arc's highest point
  const toTop = angTo(H, top);

  // a T cell's receptors (C: where it stands on the page): the one on the peptide it is docked on, at the dock's size,
  // and three smaller ones round its outline at `offs` (deg) from it, so the contact leads; one the plate would cut is
  // left out
  const receptors = (p, cell, C, toward, offs) => {
    for (const o of [0, ...offs]) {
      const [px, py, nd] = cell.edge(toward + o, -0.6), [ex, ey] = F.polar(C[0] + px, C[1] + py, tLen + cup, nd);
      if (o && h.dist(ex, ey) < 3) continue;
      F.tcrPin(p, o ? { x: px, y: py, ang: nd, len: tLen * 0.8, cup: cup * 0.74 } : { x: px, y: py, ang: toward, len: tLen, cup });
    }
  };
  // three of them, from `near` deg off the contact round to its far side, away from the face the signal leaves by or lands on
  const clearOf = (toward, face, near = 66) => {
    const d = angDiff(face, toward), k = Math.min(1, (322 - Math.abs(d)) / 178);
    return [near, (near + 178) / 2, 178].map((v) => (d < 0 ? v * k : 360 - v * k));
  };

  // the cytokines' layer: under the helper, so that they come out through its membrane
  const dotG = F.g(h.main, { class: 'ch5h-signal' });

  // the helper, docked
  const hG = F.g(h.main, { class: 'ch5h-helper', transform: `translate(${fx(H[0])} ${fx(H[1])})` });
  const helper = lift(refine(F.helperT(hG, { x: 0, y: 0, r: rt, seed: 4, level }), { lw: lwT }), ...HELPER);
  receptors(hG, helper, H, dH.nd + 180, clearOf(dH.nd + 180, toTop));

  // the killer, docked by the point P of its membrane: resting, then a blast drawn to the contact, its granules
  // behind it. The body does not turn, so the light stays upper left.
  const tw = dK.nd + 180, P = F.polar(dK.C[0], dK.C[1], rt, tw), kOffs = clearOf(tw, angTo(dK.C, top), 86);
  const kill = waking(h.main, { P, tw, r: rt, seed: 2, lw: lwT, level, still: h.reduced, cls: 'ch5h-killer',
    pins: [0, ...kOffs].map((a) => ({ a, draw: (p, at, foot) => { if (!a) F.tcrPin(p, { ...at, ang: tw, len: tLen, cup }); else if (h.dist(...F.polar(...foot, tLen + cup, at.ang)) >= 3) F.tcrPin(p, { ...at, len: tLen * 0.8, cup: cup * 0.74 }); } })) });
  const KA = kill.C[1];

  // recognition at each contact, in the recognizing cell's line colour: the ring alone (no "+" chip in
  // a picture without text)
  const ringR = cup * 2.1, ringW = Math.max(1.3, rt * 0.045);
  F.recognition(h.front, { x: dH.head[0], y: dH.head[1], r: ringR, line: 'cd4', lw: ringW, chip: false });
  F.recognition(h.front, { x: dK.head[0], y: dK.head[1], r: ringR, line: 'cd8', lw: ringW, chip: false });

  // the cytokines: dots in the helper's colour, on an arc from just inside the helper's membrane over the tip of
  // the process between the two cells to the killer's face
  const [ax, ay] = helper.edge(toTop, -dr * 1.1), A = [H[0] + ax, H[1] + ay];
  const dots = (h.thumb ? STREAM.thumb : STREAM.full).map(([f, off, spread = 0], i) => {
    const grp = F.g(dotG);
    F.cytokine(F.g(grp, { transform: `rotate(${(i * 137) % 360})` }), { x: 0, y: 0, r: dr * 0.92, from: 'cd4' });
    const e = i * EMIT[h.thumb ? 'thumb' : 'full'];
    // where it arrives at the killer: on the side toward the stream, in either look
    const back = Math.atan2(top[1] - KA[1], top[0] - KA[0]) / D2R + LAND + spread;
    // (a hair off the membrane: merged with it, a dot in a blue near the killer's own reads as a bleb)
    const [er, ea] = kill.forms.map((c) => c.edge(back, dr * 1.55));
    return { grp, f, e, off: h.S(off), B0: [kill.C[0][0] + er[0], kill.C[0][1] + er[1]], B1: [KA[0] + ea[0], KA[1] + ea[1]] };
  });
  return { H, K: KA, A, top, kill, dots };
}

/** a drawn cell's outline as a radial function of the angle (rad) about its centre, its microvilli laid down a little */
function radial(poly, n = 240) {
  const cut = (i) => { const a = (i / n) * 2 * Math.PI + 1e-4; return F.I.rayHit(poly, 0, 0, a).t; };
  const raw = Array.from({ length: n }, (_, i) => cut(i)), W = [1, 2, 3, 4, 5, 4, 3, 2, 1], tab = raw.map((_, i) => W.reduce((s, w, k) => s + w * raw[(i + k - 4 + n) % n], 0) / 25);
  return (a) => { const u = ((((a * n) / (2 * Math.PI)) % n) + n) % n, i = Math.floor(u), f = u - i; return tab[i] * (1 - f) + tab[(i + 1) % n] * f; };
}
/** the blast's outline as a radius function, r in radius about its middle: near round, and drawn out toward tw (deg) to a small foot */
const blastShape = (r, tw) => (t) => {
  const d = Math.atan2(Math.sin(t - tw * D2R), Math.cos(t - tw * D2R)), back = 1 - Math.exp(-((d / 0.9) ** 2));
  return r * Math.min(FOOT / Math.max(0.2, Math.cos(d)), 1 + TAPER[0] * Math.exp(-((d / TAPER[1]) ** 2)) + back * (0.018 * Math.sin(2 * t + 1) + 0.014 * Math.sin(5 * t) + 0.008 * Math.sin(9 * t + 2)));
};
/**
 * A killer T cell that wakes: one cell all the way from rest to the blast, its outline, nucleus, pins and granules going
 * together, about the point P of its membrane that it holds its contact by. Never two bodies at once: the kit's own
 * drawing of it at rest until it stirs, then the blast's body reshaped, which ends as it was drawn.
 *   tw        deg, from its centre to P, the way its contact lies
 *   pins      [{ a, draw(p, { x, y, ang }, at) }]: what stands on its membrane, a deg on from P (at: its foot on the page, on the blast)
 *   granules  whether it makes them as it wakes, behind the contact; still: without a fade (reduced motion)
 * → { grp, set(on), C: [its centre at rest, the blast's], forms: [the resting cell, the blast], each about the origin }
 */
function waking(p, { P, tw, r, seed, lw, level, pins, granules = true, still = false, cls = '' }) {
  const grp = F.g(p, { class: cls }), u = [Math.cos(tw * D2R), Math.sin(tw * D2R)];
  // (its nucleus is notched on the side of its contact, where the granules will lie)
  const rest = refine(F.killerT(grp, { x: 0, y: 0, r, seed, granules: false, level, hof: tw }), { lw });
  const rb = r * BLAST;
  const cell = refine(F.shapedCell(grp, { x: 0, y: 0, r: rb, shape: blastShape(rb, tw), entity: 'cd8', seed, level, cls: 'fk-killer-t', nucleus: { at: [-u[0] * BLAST_NUC[0], -u[1] * BLAST_NUC[0]], r: BLAST_NUC[1], style: 'lymph', dent: { ang: tw, depth: 0.2 } } }), { lw });
  const forms = [rest, cell], R = forms.map((c) => radial(c.poly())), far = forms.map((c) => Math.hypot(...c.edge(tw, 0).slice(0, 2)));
  const home = cell.outline(), N = cell.nucleus, n0 = [rest.nucleus.x, rest.nucleus.y], n1 = [N.x, N.y], k0 = rest.nucleus.r / N.r;
  const spots = granules ? GRANULES.map(([f, q], i) => {
    const x = (u[0] * f - u[1] * q) * rb, y = (u[1] * f + u[0] * q) * rb;
    const g = F.g(grp);
    if (!still) g.style.transition = 'opacity .3s';
    F.granule(g, { x, y, r: Math.max(1.3, r * 0.1) * (0.92 + 0.08 * (i % 3)), seed: i + 1 });
    return g;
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
      spots.forEach((g, i) => {
        // made as it wakes, one after another, each at its full size
        g.style.opacity = on >= 0.45 + i * 0.1 ? 1 : 0;
      });
    },
  };
}

function render({ a, b }, h, d) {
  if (!d.H) return;
  const q = F.clamp(1 - a + b, 0, 1);
  const on = F.smooth(F.seg(q, ON[0], ON[1]));
  d.kill.set(on);
  // the dots: along the arc from the helper's face to their place on the killer's face, which swells
  // as it switches on
  const [ax, ay] = d.A;
  for (const s of d.dots) {
    const p = F.clamp((q - s.e) / CROSS, 0, s.f);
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
