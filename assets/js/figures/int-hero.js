// int-hero (Focus): 130 years of immunotherapy in one picture. A tumour, cancer cells in their plum a
// step lighter than a subject's (the platform: lift), lies along the foot of the picture, cut by the
// plate. Above it, from left to right in the order they came, stand the history's three turns. The
// bacteria of Coley's toxins (yellow green: a chain of streptococci and a Serratia rod; the thumb keeps
// the rod) lie in the tissue by the tumour, bound to nothing. Drug antibodies (Ys with the drug's dark
// hinge), near upright, hold the tumour's surface antigens by both arms. A CAR T cell, the picture's dark, has docked: its engineered receptor on one antigen,
// ringed (recognition), its granules massed toward the contact. From a loose idea to a molecule aimed
// at the cell to a cell built to kill it. Other cells of the tumour stand behind, on the far plane.
// The still is the whole picture; nothing moves on its own.
//
// The reader's gesture (focusHero act): the story is one progress q, from Coley's bacteria alone to
// the key picture. Moving the pointer from the bacteria toward the CAR T cell runs through history:
// the antibodies arrive and bind, one after another, then the CAR T cell comes down and docks.
// Entering the plate, or hovering or focusing the Next card, replays it: a quick rewind, then the
// turns arrive in order. Leaving returns to the key picture; reduced motion jumps. Decorative
// (aria-hidden): the chapter's subtitle says what it shows.
//
// Drawn locally in the kit's grammar (kit requests): a chain of streptococci, the kit's coccus pairs
// laid end to end along a curve, each wall thinned to the hero's single contour and each nucleoid loop
// drawn smaller (the kit's three-lobed loop reads as a triangle at this size); a bacterium's thin wall
// for heroes (ch02-hero has the same helper).
import * as F from '../focus/index.js';
import { focusHero, refine, lift, HERO } from '../focus/hero.js';

const D2R = Math.PI / 180;
// Per tier, in su from the frame's centre (angles in screen degrees, 0 east, 90 south):
//   tumour the platform's cancer cells, back to front: [u, v, seed, nucleus offset [du, dv] (× r)]
//   dock   the CAR T cell's antigen: [tumour cell, angle on it]
//   ys     the drug antibodies: [tumour cell, angle on it], each on two antigens
//   bare   antigens with nothing bound: [tumour cell, angle]
//   chains streptococci: [u, v of the chain's middle, heading (deg), pairs of cocci, bend per pair (deg)]
//   rods   Serratia, the toxins' second species: [u, v, axis (deg)]
//   car    the CAR T cell's other receptors, deg from the docked one
//   far    cells of the tumour on the far plane: [angle, share of the way to the edge (h.rim), seed]
//   k      the pins' scale (× the lens's), so that they hold in a small frame
const TIERS = {
  lens: {
    tumour: [[0.84, 0.8, 6, [-0.26, -0.24]], [-0.68, 0.92, 9, [0.26, -0.24]], [-0.1, 0.74, 4, [0.06, -0.12]], [0.48, 0.46, 12, [0.14, 0.12]]],
    dock: [3, -92],
    ys: [[2, -76], [2, -110]],
    bare: [[1, -58], [3, -46]],
    chains: [[-0.6, 0.3, -22, 2, 12]],
    rods: [[-0.5, -0.02, -38]],
    car: [100, 180, 260],
    far: [[-150, 1.0, 7], [-86, 1.04, 11]],
    k: 1,
  },
  band: {
    tumour: [[1.32, 0.64, 6, [-0.22, -0.22]], [-1.22, 0.7, 9, [0.2, -0.2]], [-0.34, 0.62, 4, [0.04, -0.34]], [0.54, 0.5, 12, [0.16, -0.12]]],
    dock: [3, -92],
    ys: [[2, -74], [2, -108]],
    bare: [[1, -60], [3, -26], [3, -156]],
    chains: [[-1.04, 0.14, -16, 2, 12]],
    rods: [[-0.74, -0.2, -30]],
    car: [100, 180, 260],
    far: [[-166, 1.02, 7], [-106, 1.02, 5], [-14, 1.02, 11]],
    k: 1,
  },
  thumb: {
    tumour: [[0.16, 0.56, 12, [-0.2, -0.12]]],
    dock: [0, -88],
    ys: [[0, -138, -6]],
    bare: [],
    chains: [],
    rods: [[-0.36, -0.36, -30]],
    car: [120, 240],
    far: [],
    k: 1.3,
  },
};
// q at which each drug antibody starts and ends its approach (one after another), the CAR T cell's,
// and its ring's
const Y_IN = [[0.1, 0.4], [0.22, 0.52], [0.34, 0.64]];
const T_IN = [0.56, 0.92];
const RING_IN = [0.9, 0.98];
// the tumour's step above a subject's plum, [OKLab L, × chroma]: the platform; plum and the killer's
// blue are equal in value, so the step is larger than the kit's, and the CAR T cell stays the darker
const PLATFORM = [0.12, 1.05];
const NUCLEOID = 0.4;               // a coccus's nucleoid loop, × the kit's
// a coccus's diameter, su: about the drug antibody's span, so that no antibody looks larger than a
// bacterium (a streptococcus is some 70 times an IgG); the Serratia rod is 0.8 as wide, 2.5 as long
const BUG = 0.11;

export default async function mount(fig, ctx) {
  // a: fast, b: slow. q = 1 − a + b. Rest (a = b = 0) is the key picture. Engaging sends a to 1 and b
  // to the pointer's progress (1 without a point): q rewinds quickly, then follows b back up.
  const springs = { a: new F.Spring(0, 4, 1), b: new F.Spring(0, 0.8, 1) };
  await focusHero(ctx, {
    seed: 130,
    ground: 'warm',
    compose,
    act: {
      springs,
      rest: () => ({ a: 0, b: 0 }),
      // the thumb, too small to point along, plays the whole story through
      target: (p, h, d) => ({ a: 1, b: p && d.B && !h.thumb ? Math.min(1, along(p, d.B, d.K) * 1.15) : 1 }),
      render,
    },
  });
  return {};
}

const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const dot2 = (a, b) => a[0] * b[0] + a[1] * b[1];
/** the story's progress at a pointer: how far it is along the line from the bacteria to the CAR T cell */
const along = (p, a, b) => { const ab = sub(b, a); return F.clamp(dot2(sub(p, a), ab) / (dot2(ab, ab) || 1), 0, 1); };
const fx = (v) => Math.round(v * 100) / 100;

/** a kit cell's cased walls drawn as one fine line each (a hero's single contour) */
function thinWalls(cell, lw) {
  for (const body of cell.grp.querySelectorAll(':scope > g')) {
    const lines = [...body.children].filter((n) => n.tagName === 'path' && n.getAttribute('fill') === 'none');
    lines[0]?.setAttribute('stroke-width', String(fx(lw)));
    for (const n of lines.slice(1)) n.remove();
  }
  return cell;
}

/** a chain of streptococci: the kit's coccus pairs end to end along a gentle curve, centred on (x, y) */
function strepChain(p, { x, y, w, heading, n, bend }) {
  const r = w / 2, step = 4 * r, half = (n - 1) / 2;
  // pair i turns by bend from the one before; the chain is laid from one end, then centred on (x, y)
  const pts = [];
  let px = 0, py = 0;
  for (let i = 0; i < n; i++) {
    const a = heading + bend * (i - half);
    if (i) { const am = a - bend / 2; px += Math.cos(am * D2R) * step; py += Math.sin(am * D2R) * step; }
    pts.push([px, py, a]);
  }
  const mx = pts.reduce((s, q) => s + q[0], 0) / n, my = pts.reduce((s, q) => s + q[1], 0) / n;
  const grp = F.g(p, { class: 'inth-strep' });
  pts.forEach(([qx, qy, a], i) => {
    const bx = qx + x - mx, by = qy + y - my;
    const pair = thinWalls(F.bacterium(grp, { x: bx, y: by, w, shape: 'coccus', ang: a, seed: 3 + i, emph: 'subject' }), HERO.line(w));
    // each coccus's nucleoid drawn smaller, as a loose loop in its middle: at a hero's size the kit's
    // three-lobed loop reads as a triangle, a sign on a button
    [...pair.grp.querySelectorAll(':scope > path')].forEach((loop, j) => {
      const [lx, ly] = F.polar(bx, by, (j ? 1 : -1) * r * 0.92, a);
      loop.setAttribute('transform', `translate(${fx(lx)} ${fx(ly)}) scale(${NUCLEOID}) translate(${fx(-lx)} ${fx(-ly)})`);
    });
  });
  return grp;
}

function compose(h) {
  const T = TIERS[h.tier], k = T.k;
  const rc = h.S(HERO.R.cancer), rt = h.S(HERO.R.lymphocyte);

  // the far plane: other cells of the tumour (focusHero prints the layer in the ground's colour)
  for (const [deg, kk, seed] of T.far) {
    const [x, y] = h.rim(deg, kk);
    refine(F.cancerCell(h.far, { x, y, r: rc, seed }), { lw: HERO.line(rc), nucleus: { at: [0.1, -0.12], k: 0.8 } });
  }

  // the tumour: the scene's largest shapes, a step lighter than a subject, so that the CAR T cell on
  // it is the picture's dark; each nucleus off-centre, clear of the plate's edge
  const cells = T.tumour.map(([u, v, seed, nu]) => {
    const [x, y] = h.P(u, v);
    return refine(lift(F.cancerCell(h.back, { x, y, r: rc, seed }), PLATFORM[0], PLATFORM[1]), { lw: HERO.line(rc), nucleus: { at: nu, k: 0.9 } });
  });

  // its surface antigens: the targets of both the antibodies and the CAR
  const agLen = Math.max(3, h.S(0.034) * k), agR = Math.max(2.6, h.S(0.03) * k);
  const agG = F.g(h.main, { class: 'inth-antigens' });
  const antigen = ([ci, deg]) => {
    const [x, y, nd] = cells[ci].edge(deg, -0.4);
    const a = F.antigenPin(agG, { x, y, ang: nd, len: agLen, r: agR });
    return { ...a, nd };
  };
  // an antigen whose head sits at (hx, hy): its foot on the cell's outline straight below the head
  const antigenAt = (c, [hx, hy]) => {
    const [x, y] = c.edge(Math.atan2(hy - c.y, hx - c.x) / D2R, -0.4);
    const ang = Math.atan2(hy - y, hx - x) / D2R;
    F.antigenPin(agG, { x, y, ang, len: Math.max(2, Math.hypot(hx - x, hy - y) - agR * 0.9), r: agR });
  };
  for (const b of T.bare) antigen(b);

  // the drug antibodies: each holds two antigens by its arm tips, its stem (the drug's dark hinge)
  // pointing out, near upright, so that it reads as a Y
  const ySize = Math.max(7, h.S(0.06) * k), ys = ySize / 7;
  const yG = F.g(h.front, { class: 'inth-drugs' });
  const drugs = T.ys.map(([ci, deg, lean = 0]) => {
    const c = cells[ci];
    const [mx, my, nd] = c.edge(deg);
    const ya = -90 + (F.lerp(nd, -90, 0.6) + 90) + lean;
    const n = [Math.cos(ya * D2R), Math.sin(ya * D2R)], side = [-n[1], n[0]];
    const sink = agR * 0.9 + 1.1 * ys;            // the antigen's head, just inside the arm's rounded end
    const lift0 = agLen + agR * 0.9 + sink + 6 * ys;
    const hinge = [mx + n[0] * lift0, my + n[1] * lift0];
    for (const sg of [-1, 1]) {
      const tip = [hinge[0] - n[0] * 6 * ys + side[0] * sg * 5.5 * ys, hinge[1] - n[1] * 6 * ys + side[1] * sg * 5.5 * ys];
      antigenAt(c, [tip[0] - n[0] * sink, tip[1] - n[1] * sink]);
    }
    const grp = F.g(yG);
    F.yPin(grp, { x: 0, y: 0, ang: ya, size: ySize, variant: 'drug' });
    return { grp, at: hinge, n, away: h.S(0.16) };
  });

  // the CAR T cell, docked: an activated killer crawling toward the tumour, its granules at its
  // front, its CAR's scFv on one antigen
  const dock = antigen(T.dock);
  const u = [Math.cos(dock.nd * D2R), Math.sin(dock.nd * D2R)];
  const pol = dock.nd + 180;
  const carSize = Math.max(8, h.S(0.1) * k);
  const carTip = carSize * 0.55 + carSize * 0.5;
  const probe = F.tCell(F.g(null), { x: 0, y: 0, r: rt, kind: 'cd8', state: 'activated', polarity: pol });
  const front = Math.hypot(...probe.edge(pol, 0).slice(0, 2));
  const gap = 0.6;
  const K = [dock.tip[0] + u[0] * (carTip + front - 0.4 + gap), dock.tip[1] + u[1] * (carTip + front - 0.4 + gap)];
  const tG = F.g(h.main, { class: 'inth-cart' });
  const cell = refine(F.tCell(tG, { x: 0, y: 0, r: rt, kind: 'cd8', state: 'activated', polarity: pol, seed: 2, granules: !h.thumb }), { lw: HERO.line(rt) });
  const carG = F.g(tG);
  for (const o of [0, ...T.car]) {
    const [px, py, nd] = cell.edge(pol + o, -0.4);
    F.carPin(carG, o ? { x: px, y: py, ang: nd, size: carSize * 0.74 } : { x: px, y: py, ang: pol, size: carSize });
  }

  // recognition at the contact, in the killer's line colour: the ring alone (no chip in a hero)
  const cc = [dock.tip[0] - u[0] * agR * 0.6, dock.tip[1] - u[1] * agR * 0.6];
  const ringR = Math.max(7, (agR * 2 + carSize * 0.5) * 0.98);
  const ring = F.recognition(h.front, { x: cc[0], y: cc[1], r: ringR, line: 'cd8', lw: Math.max(1.3, rt * 0.045), chip: false });

  // Coley's bacteria: chains of streptococci in the tissue by the tumour, touching nothing
  const w = Math.max(6, h.S(BUG) * (h.thumb ? 1.25 : 1));
  const bugs = T.chains.map(([cu, cv, heading, n, bend]) => {
    const [x, y] = h.P(cu, cv);
    strepChain(h.main, { x, y, w, heading, n, bend });
    return [x, y];
  });
  const rw = w * 0.8;
  for (const [ru, rv, ang] of T.rods) {
    const [x, y] = h.P(ru, rv);
    thinWalls(F.bacterium(h.main, { x, y, len: w * 2.5, w: rw, ang, flagella: 1, seed: 5, emph: 'subject' }), HERO.line(rw));
    bugs.push([x, y]);
  }
  const B = [bugs.reduce((s, q) => s + q[0], 0) / bugs.length, bugs.reduce((s, q) => s + q[1], 0) / bugs.length];

  return { B, K, tG, Kaway: h.S(0.5), u, drugs, ring: ring.grp };
}

function render({ a, b }, h, d) {
  if (!d.K) return;
  const q = F.clamp(1 - a + b, 0, 1);
  // the antibodies arrive one after another, each straight in along its stem
  d.drugs.forEach((y, i) => {
    const [s0, s1] = Y_IN[i] || Y_IN.at(-1);
    const t = F.smooth(F.seg(q, s0, s1));
    const off = (1 - t) * y.away;
    y.grp.setAttribute('transform', `translate(${fx(y.at[0] + y.n[0] * off)} ${fx(y.at[1] + y.n[1] * off)})`);
    F.setAlpha(y.grp, F.seg(t, 0, 0.35));
  });
  // then the CAR T cell comes in along the docking line and docks
  const t = F.smooth(F.seg(q, T_IN[0], T_IN[1]));
  const off = (1 - t) * d.Kaway;
  d.tG.setAttribute('transform', `translate(${fx(d.K[0] + d.u[0] * off)} ${fx(d.K[1] + d.u[1] * off)})`);
  F.setAlpha(d.tG, F.seg(t, 0, 0.15));
  F.setAlpha(d.ring, F.seg(q, RING_IN[0], RING_IN[1]));
}
