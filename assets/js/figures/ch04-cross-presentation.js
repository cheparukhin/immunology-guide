// ch04-cross-presentation · Figure 4.3 "Cross-presentation", on the Focus kit (assets/js/focus/).
// FIGURE-AUDIT §1: stepper; route B starts in the phagosome. §4 rules 2, 3, 5, 8, 11, 14, 17, 22.
//
// The stage follows one specialist dendritic cell. In the tumor it eats debris and danger signals
// from a dying tumor cell; a lymphatic vessel carries it to the lymph node that drains the tumor,
// where the same cell, now mature, meets a helper and a killer T cell. A rectangular window opens on
// that contact (the chapter's three-signals window: T cells above, the dendritic cell below, at nm
// scale), and inside the cell every route out of the phagosome ends in the groove it loads: route A
// to class II, always; route B, the cross-presentation route, through the class I pathway (the
// proteasome) to two of the three class I.
//   Step 1  the tumor cell bursts, spilling debris and danger signals; the cell engulfs a fragment
//           (one at its edge, one in a phagosome), leaves along the vessel and appears mature in the
//           node; the window, as context, shows class II with tumor peptide and class I with self only.
//   Step 2  both T cells dock. The helper's receptor seats on class II (ring and "+"). The killer's
//           finds only self on class I, so no close contact forms: its membrane stays held off,
//           the receptor hanging a visible gap above the groove and CD28 above B7 (dashed "no
//           signal" rings); CD8 stays on class I's α3, whatever the peptide. The killer moves on.
//   Step 3  with the switch on, route B runs: tumor peptide reaches 2 of the 3 class I, the killer
//           comes back, its membrane comes down, the same receptor seats (ring and "+") and CD28
//           binds B7 ("+"). Off: the step-2 outcome; the killer tries again, is held off, moves on.
// Captions are the draft's (content/drafts/04-presentation.md). Hover, tap or keyboard names every
// part (F.namer). Nothing moves on its own; reduced motion lands on end states.
//
// Every part is the kit's but two: burstCell() and shard() (the kit's cancer cell dies only by
// apoptosis). Local helpers: drive() (a seek-safe tween of a render function, for the beads on the
// routes and the cell in the vessel) and small path helpers.
import * as F from '../focus/index.js';

const ID = 'ch04-cross-presentation';
const { INK, ROLE } = F;
const MOVE = F.EASE.move;
const ARRIVE = 4.5;     // nm: how far above the synapse the T cells' membranes start, arriving
const HELD = 4;         // nm: the killer's membrane held off when its receptor finds only self (the gap)

// ------------------------------------------------------------------ layouts (1 unit = 1 px)
const LAYOUTS = { desktop: { w: 1152, h: 652 }, tablet: { w: 600, h: 924 }, compact: { w: 328, h: 996 } };

// ------------------------------------------------------------------ text (captions are the draft's)
const NAMES = {
  tumor: ['Dying tumor cell', 'It spills its contents as it dies, danger signals among them.'],
  debris: ['Tumor-cell debris', 'Pieces of the burst cell, holding its proteins.'],
  danger: ['Danger signals', 'Contents released by dying cells. Sensing them, the dendritic cell matures.'],
  dcT: ['Specialist dendritic cell, immature', 'Eating debris in the tumor; it makes none of the tumor’s proteins itself.'],
  phagoT: ['Phagosome', 'A bubble of membrane round the debris it engulfed.'],
  info: ['cDC1', 'Immunologists call this kind cDC1 (type 1 conventional dendritic cell).'],
  vessel: ['Lymphatic vessel', 'Carries lymph, and the cells in it, from the tumor to the lymph node that drains it; valves keep the flow one way.'],
  transit: ['The same dendritic cell, travelling', 'Maturing on the way: it stops eating and raises its MHC and B7.'],
  dcN: ['The same dendritic cell, now mature', 'Matured by the danger signals: it has stopped eating and raised its MHC molecules and B7.'],
  helper: ['Helper T cell (CD4)', 'Naive; its receptor fits the tumor peptide on class II. Recognizing it, the helper also licenses this cell (CD40L on CD40) to prime killer T cells.'],
  killerWait: ['Killer T cell (CD8)', 'Naive; its receptor fits a tumor peptide, but only on class I.'],
  killerNo: ['Killer T cell (CD8)', 'Its receptor fits a tumor peptide, but this cell’s class I shows only self: it is not primed, and moves on.'],
  killerYes: ['Killer T cell (CD8)', 'Its receptor seats on the tumor peptide on class I, and its CD28 on B7: it is primed.'],
  mhc2: ['MHC class II', 'Shows peptides from what the cell took in: here a tumor peptide from the debris. Read by helper T cells.'],
  mhc1Self: ['MHC class I', 'Shows peptides of proteins the cell makes itself: here only self. Read by killer T cells.'],
  mhc1Tumor: ['MHC class I', 'Now holds a tumor peptide, routed from the phagosome by cross-presentation.'],
  tcrH: ['T-cell receptor', 'The helper’s: it reads the peptide held in class II.'],
  tcrKNo: ['T-cell receptor', 'The killer’s: it finds only a self peptide on class I, so it does not seat.'],
  tcrKYes: ['T-cell receptor', 'The killer’s: it seats on the tumor peptide in class I.'],
  cd4: ['CD4', 'The helper’s co-receptor: binds class II beside the receptor.'],
  cd8: ['CD8', 'The killer’s co-receptor: binds class I at its α3 domain, beside the receptor, whatever the peptide.'],
  b7: ['B7', 'The confirmation signal a mature dendritic cell raises, read by CD28 on the T cell (“Two-factor authentication”, below).'],
  cd28Off: ['CD28', 'The killer’s confirmation receptor. Held off with its receptor, it cannot reach B7.'],
  cd28On: ['CD28', 'The killer’s confirmation receptor: bound to B7, it sends the confirming “+”.'],
  c28Off: ['No confirmation', 'CD28 does not reach B7: no signal (the dashed ring).'],
  c28On: ['Confirmation', 'CD28 bound to B7: the “+” is the confirmation signal.'],
  phago: ['Phagosome', 'The engulfed debris, broken down, with some of the cell’s own protein (green); peptides load onto class II here.'],
  prot: ['Proteasome', 'The class I pathway. On the main known route, engulfed protein leaves the phagosome, is cut here, and TAP carries the peptides into the ER or back into the phagosome, where class I is loaded.'],
  routeA: ['Route A', 'Phagosome to class II: the ordinary rule for engulfed material.'],
  routeB: ['Cross-presentation route', 'Phagosome to the class I pathway: specialist dendritic cells send some engulfed material this way.'],
  ringH: ['Recognition', 'The receptor’s loops sit on the peptide: the “+” is the recognition signal.'],
  offK: ['No recognition', 'The receptor does not fit self, so it is held off: no signal (the dashed ring).'],
};

// ------------------------------------------------------------------ geometry per layout
function geom(name) {
  if (name === 'desktop') {
    return {
      name, narrow: false,
      tumor: {
        box: [24, 24, 268, 604], caps: [40, 52],
        cell: [148, 138, 46], stars: [[-150, 1.32], [-40, 1.3], [170, 1.34], [40, 1.36], [110, 1.3]], starR: 6.5,
        debris: [[230, 214, 11, 1], [216, 276, 8, 2]], tear: 58,
        dc: [150, 396, 40], edgeDeg: -100, phago: [0.3, -0.3, 0.27],
        lab: {
          tumor: { x: 40, y: 232, gloss: ['burst, spilling debris', 'and danger signals'] },
          phago: { x: 276, y: 314, anchor: 'end', name: 'Engulfed debris', gloss: ['in a phagosome'] },
          dc: { x: 40, y: 492, name: 'Specialist dendritic cell', gloss: ['immature, eating debris'] },
        },
      },
      vessel: { pts: [[212, 414], [254, 430], [304, 430], [348, 414], [382, 392]], w: 26, valves: [0.3, 0.72], transit: 0.5, tr: 9,
        lab: { x: 40, y: 562, gloss: ['to the lymph node', 'that drains the tumor'], at: 0.66 } },
      node: { box: [316, 24, 812, 604], caps: [332, 52], dc: [446, 374, 36], seed: 4, rT: 18, dock: [-128, -52], wait: [[-70, -180], [-24, -150]], leave: [20, -10],
        lab: { x: 332, y: 482, name: 'Same cell, now mature', gloss: ['matured by danger signals'] } },
      win: { x: 548, y: 84, w: 564, h: 474, s: 7.2, split: 0.45, tBand: 96, xII: 0.42, kB7: 3.6, kI: [13.9, 25.5, 36.5],
        ph: [0.44, 0.62, 40], pr: [0.68, 0.58, 2.4], conn: 'left', labels: 'row',
        m1Gloss: { self: ['self peptide', 'on all 3'], tum: ['tumor peptide', 'on 2 of 3'] } },
      out: { y: 594, x: [548, 802], killNo: ['class I shows only self: nothing fits; it moves on'] },
    };
  }
  if (name === 'tablet') {
    return {
      name, narrow: true,
      tumor: {
        box: [null, 0, null, 240], caps: [16, 30],
        cell: [100, 128, 38], stars: [[-150, 1.32], [-30, 1.3], [170, 1.34], [40, 1.36], [120, 1.3]], starR: 6,
        debris: [[196, 104, 10, 1], [204, 168, 8, 2]], tear: 4,
        dc: [300, 138, 34], edgeDeg: 186, phago: [0.3, 0.2, 0.28],
        lab: {
          tumor: { x: 16, y: 196, gloss: ['burst, spilling debris', 'and danger signals'] },
          phago: { x: 352, y: 100, name: 'Engulfed debris', gloss: ['in a phagosome'] },
          dc: { x: 196, y: 52, name: 'Specialist dendritic cell', gloss: ['immature, eating debris'] },
        },
      },
      vessel: { pts: [[326, 186], [360, 222], [396, 268], [398, 318], [362, 366]], w: 22, valves: [0.3, 0.72], transit: 0.42, tr: 8,
        lab: { x: 428, y: 196, gloss: ['to the lymph node', 'that drains the tumor'], at: 0.36 } },
      node: { box: [null, 258, null, 196], caps: [16, 284], dc: [300, 386, 30], seed: 4, rT: 15, dock: [-128, -52], wait: [[198, -56], [212, -36]], leave: [17, -10],
        lab: { x: 16, y: 352, name: 'Same cell, now mature', gloss: ['matured by danger signals'] } },
      win: { x: 16, y: 476, w: 568, h: 372, s: 5.4, split: 0.45, tBand: 82, xII: 0.42, kB7: 3.6, kI: [13.9, 31, 47],
        ph: [0.42, 0.62, 32], pr: [0.68, 0.58, 1.9], conn: 'top', labels: 'row',
        m1Gloss: { self: ['self peptide', 'on all 3'], tum: ['tumor peptide', 'on 2 of 3'] } },
      out: { y: 878, x: [16, 300], killNo: ['class I shows only self: nothing fits;', 'it moves on'] },
    };
  }
  return {
    name, narrow: true, compact: true,
    tumor: {
      box: [null, 0, null, 236], caps: [16, 28],
      cell: [228, 116, 30], stars: [[-150, 1.34], [-40, 1.32], [190, 1.36], [50, 1.36], [120, 1.32]], starR: 5,
      debris: [[150, 108, 8, 1], [160, 162, 6, 2]], tear: 168,
      dc: [72, 150, 26], edgeDeg: -6, phago: [0.3, 0.28, 0.3],
      lab: {
        tumor: { x: 312, y: 186, anchor: 'end', gloss: ['burst, spilling debris', 'and danger signals'] },
        phago: null,
        dc: { x: 16, y: 66, name: 'Specialist dendritic cell', gloss: ['immature, eating debris'] },
      },
    },
    vessel: { pts: [[62, 192], [56, 256], [54, 330], [64, 404]], w: 18, valves: [0.3, 0.7], transit: 0.36, tr: 7,
      lab: { x: 88, y: 258, gloss: ['to the node that drains the tumor'], at: 0.3 } },
    node: { box: [null, 292, null, 184], caps: [312, 316, 'end'], dc: [118, 414, 26], seed: 4, rT: 12, dock: [-128, -52], wait: [[16, -68], [8, -60]], leave: [12, -34],
      lab: { x: 166, y: 364, name: 'Same cell, now mature', gloss: ['matured by danger'] } },
    win: { x: 8, y: 500, w: 312, h: 386, s: 4.3, split: 0.4, tBand: 74, xII: 0.28, kB7: 3.6, kI: [13.6, 25, 35.5],
      ph: [0.22, 0.58, 24], pr: [0.9, 0.44, 1.5], conn: 'top', labels: 'cleft',
      m1Gloss: { self: ['self on all 3'], tum: ['tumor on 2 of 3'] } },
    out: { y: 916, x: [16, 16], stacked: 46, killNo: ['class I shows only self: it moves on'] },
  };
}

const STYLE = `
[data-figure="${ID}"] .xp-labels { transition: opacity 0.2s ease-out; }
[data-figure="${ID}"] .xp-labels.is-off { opacity: 0; }
@media (prefers-reduced-motion: reduce) { [data-figure="${ID}"] .xp-labels { transition: none; } }
[data-figure="${ID}"] .xp-toggle[hidden] { display: none; }
@container fig (max-width: 599.98px) {
  [data-figure="${ID}"] .xp-toggle { flex: 1 1 100%; width: 100%; flex-direction: row-reverse; justify-content: space-between; min-height: 2.75rem; }
}
`;

// ------------------------------------------------------------------ helpers
/** a seek-safe tween of a render function: GSAP sets p (0..1) through a setter, which renders */
function drive(tl, render, { duration = 1, ease = 'none', at } = {}) {
  let v = 0;
  const proxy = {};
  Object.defineProperty(proxy, 'p', { get: () => v, set: (x) => { v = x; render(x); }, enumerable: true });
  tl.fromTo(proxy, { p: 0 }, { p: 1, duration, ease, immediateRender: false }, at);
}
/** a point at fraction p along points sampled evenly by arc length (spline().pts) */
function along(pts, p) {
  const k = Math.max(0, Math.min(1, p)) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(k)), f = k - i;
  return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f];
}
/** pts resampled to n points evenly spaced by length (for a bead's even speed) */
function resample(pts, n = 40) {
  const seg = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1])), tot = seg.reduce((a, b) => a + b, 0);
  const out = [];
  for (let k = 0, i = 0, acc = 0; k < n; k++) {
    const d = (k / (n - 1)) * tot;
    while (i < seg.length - 1 && acc + seg[i] < d) acc += seg[i++];
    const f = seg[i] ? (d - acc) / seg[i] : 0;
    out.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]);
  }
  return out;
}
const lenOf = (pts) => pts.reduce((s, q, i) => (i ? s + Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]) : 0), 0);
const curve = (ctrl, n = 48) => F.spline(ctrl, n).pts.map(([x, y]) => [x, y]);

// ------------------------------------------------------------------ local parts (kit requests)
/**
 * A tumor cell that burst as it died: swollen, its membrane torn open at `tear` (deg), its nucleus
 * pale and dissolving, its contents spilling through the gap. The kit's cancerCell dies only by
 * apoptosis (which spills nothing); drawn with its grammar: the cancer tone, solid(), the outline.
 * → { grp, mouth: [x, y] (the tear's centre, on the outline) }
 */
function burstCell(p, { x, y, r, seed = 4, tear = 0, emph = 'context' }) {
  const t = F.tone('cancer', emph), line = F.mix(F.tone('cancer').line, t.line, 0.4);
  const q = F.rng(seed * 7919 + 13), rot = q() * Math.PI;
  const R = (deg) => { const a = deg * F.D2R; return r * 1.08 * (1 + 0.06 * Math.sin(2 * (a - rot)) + 0.04 * Math.sin(3 * a + rot)); };
  const grp = F.g(p, { class: 'fk-cancer' });
  const half = 30;
  // the outline from one torn edge round to the other, then the ragged breach across the tear
  const arc = [];
  for (let i = 0; i <= 54; i++) { const a = tear + half + (i / 54) * (360 - 2 * half); arc.push(F.polar(x, y, R(a), a)); }
  const rag = [0.8, 0.56, 0.7, 0.46, 0.66, 0.52, 0.78].map((k, i, A) => { const a = tear + half - ((i + 1) / (A.length + 1)) * 2 * half; return F.polar(x, y, R(a) * k, a); });
  F.solid(grp, F.polyD([...arc, ...rag], true), t, { size: 2 * r });
  F.el('path', { d: F.polyD([arc[arc.length - 1], ...rag, arc[0]]), fill: 'none', stroke: F.mix(t.sh, line, 0.45), 'stroke-width': 1.1, 'stroke-linejoin': 'round' }, grp);
  // the nucleus, swollen and fading
  const [nx, ny] = F.polar(x, y, r * 0.2, tear + 180);
  F.solid(grp, F.circleD(nx, ny, r * 0.38), { lit: F.mix(t.nuc, t.lit, 0.55), sh: F.mix(t.nucSh, t.lit, 0.5) }, { size: r * 0.76 });
  // the membrane: open at the tear, its two torn ends curling outward
  const flap = (a, sgn) => [F.polar(x, y, R(a) * 1.14, a - sgn * 1), F.polar(x, y, R(a) * 1.3, a - sgn * 6)];
  const [f0a, f0b] = flap(tear + half, 1), [f1a, f1b] = flap(tear - half, -1);
  F.el('path', { d: F.polyD([f0b, f0a, ...arc, f1a, f1b]), fill: 'none', stroke: line, 'stroke-width': 1.8, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, grp);
  // contents on their way out through the breach
  for (const [k, da, sz] of [[0.66, -10, 0.12], [0.92, 11, 0.11], [1.16, -5, 0.1], [1.4, 8, 0.08]]) { const [sx, sy] = F.polar(x, y, R(tear) * k, tear + da); shard(grp, { x: sx, y: sy, s: r * sz, seed: seed + k * 10 }); }
  return { grp, mouth: F.polar(x, y, R(tear), tear) };
}
/** a piece of the burst cell: an irregular shard in the cancer tone (the shape the phagosome's cargo takes) */
function shard(p, { x, y, s, seed = 1, emph = 'subject' }) {
  const t = F.tone('cancer', emph), q = F.rng(Math.round(seed * 131) + 7);
  const pts = Array.from({ length: 5 }, (_, k) => F.polar(x, y, s * (0.72 + q() * 0.5), k * 72 + q() * 30));
  return F.solid(p, F.polyD(pts, true), t, { size: 2 * s, e: Math.max(0.8, s * 0.25), line: t.line, lw: 1.1 }).grp;
}

// ------------------------------------------------------------------ mount
export default async function mount(fig, ctx) {
  const { gsap } = ctx;
  if (!document.getElementById(`${ID}-style`)) document.head.append(ctx.h('style', { id: `${ID}-style`, html: STYLE }));
  ctx.tag('Not to scale');
  ctx.tag('Time compressed');

  let E = null;            // the drawing's elements (refilled by draw())
  let stepper = null;
  let crossOn = true;
  let replayTw = null;

  const stepIdx = () => (stepper ? stepper.index : 0);
  const routeBOn = () => stepIdx() === 2 && crossOn;
  const ORDER = [
    ['tumor', 'debris', 'danger', 'dcT', 'info', 'phagoT', 'vessel', 'transit', 'dcN', 'mhc2', 'mhc1', 'phago', 'routeA'],
    ['helper', 'killer', 'tcrH', 'mhc2', 'cd4', 'ringH', 'tcrK', 'mhc1', 'cd8', 'offK', 'cd28', 'c28Off', 'b7', 'routeA', 'phago', 'dcN'],
    ['routeB', 'prot', 'mhc1', 'tcrK', 'killer', 'ringK', 'cd28', 'c28On', 'b7', 'offK', 'c28Off', 'cd8', 'phago', 'helper', 'mhc2', 'dcN'],
  ];
  const names = F.namer(ctx, {
    chars: 40,
    order: () => ORDER[stepIdx()] || ORDER[0],
    onChange: (rec) => E?.labs.classList.toggle('is-off', !!rec),
  });
  const nm = (key, fill, extra = {}) => ({ kind: key, fill, name: NAMES[key][0], gloss: NAMES[key][1], ...extra });
  const dcText = F.tone('dc').text;

  // ================================================================ drawing
  function draw(root, L) {
    const G = geom(L.name);
    const e = { G, L, lab: {} };
    e.back = F.g(root);
    e.back2 = F.g(root);
    e.conn = F.g(root);
    e.cells = F.g(root);
    e.winArt = F.g(root);
    e.labs = F.g(root, { class: 'xp-labels' });
    e.outs = F.g(root);
    e.chips = F.g(root);   // the "i" chip: outside the labels, which fade while a card is open
    drawTumor(e);
    drawVessel(e);
    drawNode(e);
    drawWindow(e);
    drawOutcomes(e);
    E = e;
  }

  const boxOf = (e, b) => [b[0] ?? e.L.x0, b[1], b[2] ?? e.L.x1 - e.L.x0, b[3]];
  const hidden = (n) => { F.setAlpha(n, 0); return n; };
  /** a cell drawn in two looks, cross-faded by the steps */
  function twoLooks(p, fn, a, b) {
    const w = F.g(p), A = F.g(w), B = F.g(w);
    const ra = fn(A, a), rb = fn(B, b);
    return { w, A, B, ra, rb };
  }
  function lab(e, key, o, to) {
    const lb = F.label(e.labs, { anchor: 'start', ...o, to });
    e.lab[key] = lb.grp;
    return lb;
  }

  // ---------------------------------------------------------------- the tumor
  function drawTumor(e) {
    const T = e.G.tumor;
    const [bx, by, bw, bh] = boxOf(e, T.box);
    F.el('rect', { x: bx, y: by, width: bw, height: bh, fill: F.mix(F.tone('cancer', 'faint').wash, INK.plate, 0.55), class: 'fk-ground' }, e.back);
    F.caps(e.labs, T.caps[0], T.caps[1], 'In the tumor', { fill: F.tone('cancer').text });
    const [tx, ty, tr] = T.cell;
    // the tumor cell, alive (before step 1) and dying
    const tc = F.g(e.cells);
    e.tumorAlive = F.g(tc);
    F.cancerCell(e.tumorAlive, { x: tx, y: ty, r: tr, seed: 4, state: 'alive', emph: 'context' });
    e.tumorDead = F.g(tc);
    const mouth = burstCell(e.tumorDead, { x: tx, y: ty, r: tr, seed: 4, tear: T.tear }).mouth;
    names.add(tc, nm('tumor', F.tone('cancer').text));
    const fromMouth = (x, y, k = 0) => [mouth[0] + (x - mouth[0]) * k - x, mouth[1] + (y - mouth[1]) * k - y];
    // danger signals released by the dying cell: what will mature the dendritic cell
    e.danger = F.g(e.cells);
    e.stars = T.stars.map(([a, k]) => { const w = F.g(e.danger); const [x, y] = F.polar(tx, ty, tr * k, a); F.danger(w, { x, y, r: T.starR, rot: a }); return w; });
    // each star named on its own, so their spread does not cover the cell's own hit area
    for (const w of e.stars) names.add(w, { ...nm('danger', F.tone('cancer').text), pad: 6 });
    // debris spilling out of the tear and drifting toward the dendritic cell
    e.debris = F.g(e.cells);
    e.bits = T.debris.map(([x, y, r, seed]) => {
      const w = F.g(e.debris);
      shard(w, { x, y, s: r, seed });
      names.add(w, { ...nm('debris', F.tone('cancer').text), pad: 4 });
      return { w, from: fromMouth(x, y, 0.1) };
    });
    // the immature dendritic cell, eating: a fragment at its edge, another in a phagosome
    const [dx, dy, dr] = T.dc;
    const dc = twoLooks(e.cells, (p, emph) => F.dendritic(p, { x: dx, y: dy, r: dr, arms: 5, seed: 6, state: 'immature', emph }), 'subject', 'context');
    e.dcT = dc;
    const [ex, ey] = F.polar(dx, dy, dr * 1.02, T.edgeDeg);
    e.edgeBit = F.g(e.cells);
    shard(e.edgeBit, { x: ex, y: ey, s: dr * 0.26, seed: 3 });
    e.edgeFrom = fromMouth(ex, ey, 0.05);
    const [px, py, pr] = [dx + T.phago[0] * dr, dy + T.phago[1] * dr, T.phago[2] * dr];
    e.phagoT = F.g(e.cells);
    F.endosome(e.phagoT, { x: px, y: py, r: pr, cargo: 3, tagged: 2, host: 'dc', seed: 4 });
    e.inBit = F.g(e.cells);
    shard(e.inBit, { x: px, y: py, s: pr * 0.66, seed: 5 });
    e.inFrom = fromMouth(px, py, 0.05);
    names.add(dc.w, nm('dcT', dcText));
    names.add(e.edgeBit, { ...nm('debris', F.tone('cancer').text), kind: 'debris' });
    names.add(e.phagoT, { ...nm('phagoT', dcText), pad: 6 });
    // labels
    const L = T.lab;
    lab(e, 'tumor', { ...L.tumor, name: 'Dying tumor cell', fill: F.tone('cancer').text }, F.nearestClear([[tx, ty, tr * 0.8]]));
    if (L.phago) { const lb = lab(e, 'phagoT', { ...L.phago, fill: dcText }, [px + pr * 0.7, py - pr * 0.7]); hidden(lb.grp); }
    const dl = lab(e, 'dcT', { ...L.dc, fill: dcText }, F.nearestClear([[dx, dy, dr * 0.9]]));
    // the "i" chip after the name: a name card ("Immunologists call this kind cDC1")
    const iw = F.g(e.chips, { class: 'xp-i' });
    F.badge(iw, dl.box.x1 + 14, dl.box.nameY - 5, 'i', { fill: INK.type2, r: 9 });
    names.add(iw, { ...nm('info', INK.type), label: 'About the specialist dendritic cell', pad: 14 });
  }

  // ---------------------------------------------------------------- the lymphatic vessel
  function drawVessel(e) {
    const V = e.G.vessel;
    const c = F.spline(V.pts, 80);
    e.vc = c;
    const vg = F.g(e.back2);
    F.vesselAlong(vg, { c, w: V.w, kind: 'lymph', emph: 'context', valves: V.valves, blind: true });
    names.add(vg, nm('vessel', F.tone('lymph').text));
    // the same cell, in transit (mature look, small), and where it rests: part-way along
    e.transitPts = c.pts.slice(0, Math.round(V.transit * (c.pts.length - 1)) + 1).map(([x, y]) => [x, y]);
    const [rx, ry] = e.transitPts[e.transitPts.length - 1];
    e.transit = F.g(e.cells);
    e.transitIn = F.g(e.transit);
    F.dendritic(e.transitIn, { x: rx, y: ry, r: V.tr, arms: 5, seed: 3, state: 'mature', emph: 'context' });
    e.transitRest = [rx, ry];
    names.add(e.transit, { ...nm('transit', dcText), pad: 6 });
    if (V.lab) {
      const [lx0, ly0, ld] = c.at(V.lab.at);
      const [lx, ly] = F.polar(lx0, ly0, V.w / 2, ld + 90);
      lab(e, 'vessel', { x: V.lab.x, y: V.lab.y, name: 'Lymphatic vessel', gloss: V.lab.gloss, fill: F.tone('lymph').text }, [lx, ly]);
    }
  }
  function transitAt(p) {
    if (!E) return;
    const [x, y] = along(E.transitPts, p), [rx, ry] = E.transitRest;
    E.transitIn.setAttribute('transform', `translate(${F.fx(x - rx)} ${F.fx(y - ry)})`);
  }

  // ---------------------------------------------------------------- the lymph node, at cell scale
  function drawNode(e) {
    const { G } = e, N = G.node;
    const [bx, by, bw, bh] = boxOf(e, N.box);
    F.lymphNodeInterior(e.back, { x: bx, y: by, w: bw, h: bh, rx: G.narrow ? 0 : 6, seed: G.narrow ? 7 : 5 });
    F.caps(e.labs, N.caps[0], N.caps[1], 'Lymph node', { fill: F.tone('lymph').text, anchor: N.caps[2] || null });
    const [dx, dy, dr] = N.dc;
    // the same dendritic cell, mature: long thin processes, MHC II and B7 pins
    e.dcN = F.g(e.cells);
    const dc = F.dendritic(e.dcN, { x: dx, y: dy, r: dr, arms: 5, seed: N.seed, state: 'mature', pins: true, emph: 'subject' });
    F.endosome(e.dcN, { x: dx + dr * 0.05, y: dy + dr * 0.6, r: dr * 0.24, cargo: 2, tagged: 2, host: 'dc', seed: 2 });
    names.add(e.dcN, nm('dcN', dcText));
    const vEnd = e.vc.at(1);
    e.dcNFrom = [(vEnd[0] - dx) * 0.55, (vEnd[1] - dy) * 0.55];
    // the dock: the gap between two processes nearest each wanted direction
    const tipA = dc.at.tips.map(([x, y]) => Math.atan2(y - dy, x - dx) / F.D2R);
    const mids = tipA.map((a) => a + 180 / 5);
    const near = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
    const dockAt = (want) => { const a = mids.slice().sort((u, v) => near(u, want) - near(v, want))[0]; const [cx, cy, n] = dc.edge(a, 0); return [...F.polar(cx, cy, N.rT + 1, n), n]; };
    const docks = N.dock.map(dockAt);
    const tAt = docks.map(([x, y]) => [x, y]);
    e.tCells = ['cd4', 'cd8'].map((kind, i) => {
      const [x, y, n] = docks[i];
      const T = twoLooks(e.cells, (p, emph) => F.tCell(p, { x, y, r: N.rT, kind, state: 'naive', emph, seed: 3 + i }), 'faint', 'subject');
      T.at = [x, y];
      T.from = N.wait[i];
      // the killer, finding only self, moves on: just off the cell, along its dock's normal (turned)
      T.off = F.polar(0, 0, N.leave[0], n + N.leave[1]);
      return T;
    });
    names.add(e.tCells[0].w, nm('helper', F.tone('cd4').text));
    names.add(e.tCells[1].w, {
      kind: 'killer', fill: F.tone('cd8').text, name: NAMES.killerWait[0],
      gloss: () => (stepIdx() === 0 ? NAMES.killerWait : routeBOn() ? NAMES.killerYes : NAMES.killerNo)[1],
    });
    // the source ring over the contact, and the window's connectors (drawn with the window)
    const rc = [(tAt[0][0] + tAt[1][0]) / 2, (tAt[0][1] + tAt[1][1]) / 2 + N.rT * 0.5];
    e.src = { x: rc[0], y: rc[1], r: Math.hypot(tAt[0][0] - rc[0], tAt[0][1] - rc[1]) + N.rT * 0.85 };
    const L = N.lab;
    // its label points at the body or a process, past the T cells
    const aims = [[dx, dy, dr * 0.7], ...dc.at.tips.map(([x, y]) => [x, y, 2])];
    const kOff = [tAt[1][0] + e.tCells[1].off[0], tAt[1][1] + e.tCells[1].off[1]];
    lab(e, 'dcN', { x: L.x, y: L.y, name: L.name, gloss: L.gloss, fill: dcText }, F.nearestClear(aims, { blockers: [...tAt, kOff].map(([x, y]) => [x, y, N.rT + 2]), others: 30 }));
  }

  // ---------------------------------------------------------------- the contact, magnified
  function drawWindow(e) {
    const { G } = e, W = G.win, s = W.s;
    const X1 = W.x + W.w, Y1 = W.y + W.h, cx = W.x + W.w * W.split;
    const th = F.SYN.th * s, yT = W.y + W.tBand, yTf = yT + th / 2, yCf = yTf + F.SYN.gap * s, yC = yCf + th / 2, yCi = yC + th / 2;
    Object.assign(e, { yT, yTf, yCf, yC, yCi, cxW: cx });
    // connectors from the source ring to the window
    const ring = F.el('circle', { cx: e.src.x, cy: e.src.y, r: e.src.r, fill: 'none', stroke: INK.lead, 'stroke-width': 1.3 }, e.conn);
    const corners = W.conn === 'left' ? [[W.x, W.y], [W.x, Y1]] : [[W.x, W.y], [X1, W.y]];
    const lines = corners.map(([x, y]) => {
      const a = Math.atan2(y - e.src.y, x - e.src.x);
      return F.el('line', { x1: e.src.x + Math.cos(a) * e.src.r, y1: e.src.y + Math.sin(a) * e.src.r, x2: x, y2: y, stroke: INK.lead, 'stroke-width': 1, opacity: 0.75 }, e.conn);
    });
    e.connEls = [ring, ...lines];
    const mg = F.magnifier(e.winArt, { x: W.x, y: W.y, w: W.w, h: W.h });
    e.mg = mg;
    const I = mg.inner;
    // the dendritic cell: its cytoplasm and membrane
    F.el('rect', { x: W.x, y: yC, width: W.w, height: Y1 - yC, fill: F.tone('dc').wash, class: 'fk-ground' }, I);
    F.membrane(I, W.x, X1, yC, th, F.membraneTone('dc', 'subject'));
    // outside the cell before the T cells arrive: the node's lymph
    e.outside = F.el('rect', { x: W.x, y: W.y, width: W.w, height: yCf - W.y, fill: F.mix(F.ramp('lymph').wash, INK.paper, 0.35), class: 'fk-ground' }, I);
    // ---- the dendritic cell's display
    const xII = W.x + (cx - W.x) * W.xII;
    e.m2 = F.g(I);
    const m2 = F.mhc2(e.m2, { x: xII, y: yCf, s, dir: -1, peptide: 'foreign', labels: false });
    names.add(e.m2, { ...nm('mhc2', ROLE.self.text), pad: 6 });
    // the killer's half (positions in nm from the split): B7, then CD8 beside the first class I
    const xB7 = cx + W.kB7 * s;
    e.b7 = F.g(I);
    const b7 = F.b7(e.b7, { x: xB7, y: yCf, s, dir: -1, labels: false });
    names.add(e.b7, { ...nm('b7', ROLE.b7.text), pad: 6 });
    const xsI = W.kI.map((n) => cx + n * s);
    e.m1 = xsI.map((x, i) => {
      const w = F.g(I);
      const self = F.g(w), tum = F.g(w);
      const mS = F.mhc1(self, { x, y: yCf, s, dir: -1, peptide: 'self', labels: false });
      if (i < 2) F.mhc1(tum, { x, y: yCf, s, dir: -1, peptide: 'foreign', labels: false }); else tum.remove();
      names.add(w, { kind: 'mhc1', fill: ROLE.self.text, name: NAMES.mhc1Self[0], gloss: () => (i < 2 && routeBOn() ? NAMES.mhc1Tumor : NAMES.mhc1Self)[1], pad: 6 });
      return { w, self, tum: i < 2 ? tum : null, m: mS, x };
    });
    // ---- the T cells: their cytoplasm, membranes and receptors (they arrive in step 2)
    // each T cell's side moves as a whole: both arrive from above; the killer's stays held off (its
    // receptor finds only self, so no close contact forms) until its receptor can seat. CD8 binds
    // class I's α3 whatever the peptide, so it stays seated: drawn under the killer's cytoplasm, its
    // stalks reach the held-off membrane, and the extra length lies hidden once the membrane is down.
    e.cd8 = F.g(I);
    F.cd8(e.cd8, { y: yTf - HELD * s, gap: F.SYN.gap + HELD, s, dir: 1, beside: e.m1[0].m, labels: false });
    names.add(e.cd8, { ...nm('cd8', ROLE.ink.text), pad: 6 });
    e.tSide = F.g(I);
    e.tH = F.g(e.tSide); e.tK = F.g(e.tSide);
    F.el('rect', { x: W.x, y: W.y - 60, width: cx - W.x, height: yT - W.y + 60, fill: F.tone('cd4').wash, class: 'fk-ground' }, e.tH);
    F.el('rect', { x: cx, y: W.y - 60, width: X1 - cx, height: yT - W.y + 60, fill: F.tone('cd8').wash, class: 'fk-ground' }, e.tK);
    F.membrane(e.tH, W.x, cx - 3, yT, th, F.membraneTone('cd4', 'subject'));
    F.membrane(e.tK, cx + 3, X1, yT, th, F.membraneTone('cd8', 'subject'));
    F.el('line', { x1: cx, x2: cx, y1: W.y - 60, y2: yCf - 6, stroke: INK.lead, 'stroke-width': 1 }, e.tSide);
    const chipR = Math.max(7, 1.05 * s);
    const coW = F.g(e.tH);
    F.cd4(coW, { y: yTf, s, dir: 1, beside: m2, labels: false });
    names.add(coW, { ...nm('cd4', ROLE.ink.text), pad: 6 });
    const twH = F.g(e.tH);
    F.tcr(twH, { x: xII, y: yTf, s, dir: 1, labels: false });
    e.tcrH = { tw: twH, coW };
    names.add(twH, { ...nm('tcrH', ROLE.ink.text), pad: 6 });
    const twK = F.g(e.tK);
    F.tcr(twK, { x: xsI[0], y: yTf, s, dir: 1, labels: false });
    e.tcrK = { tw: twK };
    names.add(twK, { kind: 'tcrK', fill: ROLE.ink.text, name: NAMES.tcrKNo[0], gloss: () => (routeBOn() ? NAMES.tcrKYes : NAMES.tcrKNo)[1], pad: 6 });
    // CD28 on the killer, over B7: free while the killer is held off, bound once its membrane comes
    // down; its "+" (signalling) or dashed ring (no signal) inside the cell, as in "Two-factor authentication"
    e.cd28 = F.g(e.tK);
    F.cd28(e.cd28, { x: xB7, y: yTf, s, dir: 1, labels: false });
    names.add(e.cd28, { kind: 'cd28', fill: ROLE.cd28.text, name: 'CD28', gloss: () => (routeBOn() ? NAMES.cd28On : NAMES.cd28Off)[1], pad: 4 });
    const yChip = yT - th / 2 - chipR - Math.max(4, 0.6 * s);
    e.c28On = F.g(e.tK);
    F.arrow(e.c28On, [[xB7, yT - th / 2 - 1], [xB7, yChip + chipR + 2]], { color: ROLE.go.lit, w: Math.max(1.4, 0.16 * s), head: Math.max(4, 0.42 * s), solidHead: true });
    F.chip(e.c28On, { x: xB7, y: yChip, r: chipR, sign: 1, state: 'on' });
    names.add(e.c28On, { ...nm('c28On', F.tone('cd8').text), pad: 4 });
    e.c28Off = F.g(e.tK);
    F.chip(e.c28Off, { x: xB7, y: yChip, r: chipR, sign: 1, state: 'off' });
    names.add(e.c28Off, { ...nm('c28Off', INK.type), pad: 6 });
    e.s = s;
    // recognition: the ring and "+" (helper on class II; killer on class I once it holds tumor peptide);
    // the killer held off: the dashed "no signal" ring where its "+" would be
    const pkH = m2.at.peptide[6], pkK = e.m1[0].m.at.peptide[4];
    e.ringH = F.g(I);
    F.recognition(e.ringH, { x: pkH[0], y: pkH[1] - 0.6 * s, r: 3.4 * s, line: 'cd4', ang: -140, chipR });
    names.add(e.ringH, { ...nm('ringH', F.tone('cd4').text), pad: 4 });
    e.ringK = F.g(I);
    const angK = -40;
    F.recognition(e.ringK, { x: pkK[0], y: pkK[1] - 0.6 * s, r: 3.4 * s, line: 'cd8', ang: angK, chipR });
    names.add(e.ringK, { ...nm('ringH', F.tone('cd8').text), kind: 'ringK' });
    e.offK = F.g(I);
    const [ox, oy] = F.polar(pkK[0], pkK[1] - 0.6 * s, 3.4 * s + chipR + 4, angK);
    F.chip(e.offK, { x: ox, y: oy, r: chipR, sign: 1, state: 'off' });
    names.add(e.offK, { ...nm('offK', INK.type), pad: 8 });
    // ---- inside the dendritic cell: the phagosome and the routes out of it
    const Hc = Y1 - yCi;
    const C = !!G.compact;
    const ph = { x: W.x + W.w * W.ph[0], y: yCi + Hc * W.ph[1], r: W.ph[2] };
    const pr = { x: W.x + W.w * W.pr[0], y: yCi + Hc * W.pr[1], s: W.pr[2] };
    const prH = 3.7 * pr.s, prL = 2 * prH + 3.2 * pr.s;
    const top = yCi + (C ? 9 : 13);
    const lw = C ? 1.8 : 2.4, head = C ? 6 : 8;
    const colOn = dcText;
    // route A: phagosome → class II (always): up to its β2 foot (its α2 foot on a phone, where the
    // label sits to the right of the arrow)
    const footA = C ? xII - 1.35 * s : xII + 1.35 * s;
    const ptsA = C
      ? curve([F.polar(ph.x, ph.y, ph.r + 5, 262), [footA + 2, (ph.y + top) / 2], [footA, top]])
      : curve([F.polar(ph.x, ph.y, ph.r + 5, 232), [footA + 0.5 * (ph.x - footA), ph.y - ph.r * 1.6], [footA + 4, top + 34], [footA, top]]);
    e.routeA = F.g(I);
    F.arrow(e.routeA, ptsA, { color: colOn, w: lw, head });
    for (const t of [0.34, 0.66]) { const [x, y] = along(ptsA, t); F.dot(e.routeA, x, y, s * 0.5, 'hot'); }
    names.add(e.routeA, { ...nm('routeA', dcText), pad: 8 });
    e.ptsA = ptsA;
    // route B: phagosome → class I pathway (the proteasome) → class I #1 and #2
    const mouth = [pr.x, pr.y + prL + 3], exit = [pr.x, pr.y - prL - 3];
    const b1 = C
      ? curve([F.polar(ph.x, ph.y, ph.r + 5, 10), [(ph.x + pr.x) / 2, mouth[1] + 30], [pr.x - 2, mouth[1] + 12], mouth])
      : curve([F.polar(ph.x, ph.y, ph.r + 5, 18), [(ph.x + pr.x) / 2 + 10, mouth[1] + (G.narrow ? 12 : 24)], mouth]);
    const fork = [pr.x, exit[1] - (exit[1] - top) * (C ? 0.3 : 0.42)];
    const legs = [xsI[0] - s * 0.9, xsI[1] - s * 0.9].map((xi) => [exit, fork, ...curve([fork, [xi, fork[1] - (fork[1] - top) * 0.55], [xi, top]], 24)]);
    e.routeB = F.g(I);
    e.legs = [b1, ...legs].map((pts) => {
      const grp = F.arrow(e.routeB, pts, { color: colOn, w: lw, head });
      const [path, hd] = grp.children;
      const len = lenOf(pts);
      path.setAttribute('stroke-dasharray', `${F.fx(len)} ${F.fx(len)}`);
      return { grp, path, head: hd, len, pts };
    });
    e.routeBDots = F.g(e.routeB);
    for (const [k, t] of [[0, 0.45], [1, 0.72], [2, 0.72]]) { const [x, y] = along(e.legs[k].pts, t); F.dot(e.routeBDots, x, y, s * 0.5, 'hot'); }
    names.add(e.routeB, { ...nm('routeB', dcText), pad: 8 });
    e.prot = twoLooks(I, (p, emph) => F.proteasome(p, { x: pr.x, y: pr.y, s: pr.s, ang: 180, emph }), 'faint', 'subject');
    names.add(e.prot.w, { ...nm('prot', dcText), pad: 6 });
    e.phago = F.g(I);
    F.endosome(e.phago, { x: ph.x, y: ph.y, r: ph.r, cargo: 6, tagged: 4, host: 'dc', seed: 5 });
    names.add(e.phago, nm('phago', dcText));
    // beads that travel the routes during a step (hidden at rest)
    const bead = () => { const w = F.g(I); F.dot(w, 0, 0, s * 0.55, 'hot'); return hidden(w); };
    e.beadsA = [bead(), bead()];
    e.beadsB = [bead(), bead()];
    Object.assign(e, { ph, pr, xII, xB7, xsI, top });
    windowLabels(e, { W, X1, Y1, cx, s, m2, b7, mouth });
  }

  function windowLabels(e, { W, X1, Y1, cx, s, m2, b7, mouth }) {
    const { G } = e, C = !!G.compact;
    const tl = G.narrow ? 8 : 12;
    // which side is which
    e.lab.winCaps = F.caps(e.labs, W.x + tl, W.y + (C ? 20 : 24), C ? 'Dendritic cell, magnified' : 'The dendritic cell, magnified', { fill: INK.type2 });
    const ty = W.y + (C ? 22 : 26);
    e.lab.helperT = F.label(e.labs, { x: W.x + tl, y: ty, name: 'Helper T cell', gloss: ['reads class II'], fill: F.tone('cd4').text }).grp;
    e.lab.killerT = F.label(e.labs, { x: X1 - tl, y: ty, anchor: 'end', name: 'Killer T cell', gloss: ['reads class I'], fill: F.tone('cd8').text }).grp;
    // the dendritic cell's display: named under its membrane (on a phone, class I in the cleft above
    // the two it holds free, and B7 by name only, a row lower)
    const ly = e.yCi + (C ? 20 : 26);
    const m2Pt = C ? [m2.at.b2[0] + 1.25 * s, m2.at.b2[1] + 0.4 * s] : [m2.at.a2[0] - 1.25 * s, m2.at.a2[1] + 0.6 * s];
    e.lab.mhc2 = F.label(e.labs, { x: C ? e.xII + 6 : W.x + tl, y: ly, name: 'MHC class II', gloss: ['tumor peptide'], fill: ROLE.self.text, to: m2Pt }).grp;
    const b7Pt = [e.xB7, b7.at.igc[1] + 1.6 * s];
    e.lab.b7 = (C
      ? F.label(e.labs, { x: e.xB7 + 4, y: ly + 40, name: 'B7', gloss: [], fill: ROLE.b7.text, to: b7Pt })
      : F.label(e.labs, { x: e.xB7, y: ly, anchor: 'middle', name: 'B7', gloss: ['confirmation'], fill: ROLE.b7.text, to: b7Pt })).grp;
    const m3 = e.m1[2].m;
    const m1Spec = C
      ? { x: X1 - tl, y: e.yTf + 17, to: [m3.at.top[0] + 2.2 * s, m3.at.top[1] + 0.2 * s] }
      : { x: X1 - tl, y: ly, to: [m3.at.b2m[0] + 1.25 * s, m3.at.b2m[1] + 0.6 * s] };
    const mk = (gl) => F.label(e.labs, { ...m1Spec, anchor: 'end', name: 'MHC class I', gloss: gl, fill: ROLE.self.text }).grp;
    e.lab.m1Self = mk(G.win.m1Gloss.self);
    e.lab.m1Tum = hidden(mk(G.win.m1Gloss.tum));
    // inside: the phagosome, the class I pathway, the cross-presentation route
    const { ph, pr } = e;
    const phL = C ? { x: ph.x, y: ph.y + ph.r + 20, anchor: 'middle' } : { x: ph.x - ph.r - 14, y: ph.y + ph.r * 0.15, anchor: 'end' };
    e.lab.phago = F.label(e.labs, { ...phL, name: 'Phagosome', gloss: ['engulfed debris'], fill: dcText }).grp;
    const prL = C ? { x: pr.x - 14, y: pr.y + 5, anchor: 'end' } : { x: pr.x + 20, y: pr.y + 5, anchor: 'start' };
    e.lab.pathOff = F.label(e.labs, { ...prL, name: 'Class I pathway', gloss: [], fill: INK.type3 }).grp;
    e.lab.pathOn = hidden(F.label(e.labs, { ...prL, name: 'Class I pathway', gloss: [], fill: dcText }).grp);
    const rbL = C ? { x: X1 - tl, y: Y1 - 14, anchor: 'end' } : { x: (ph.x + pr.x) / 2 + 6, y: Math.min(mouth[1] + 56, Y1 - 16), anchor: 'middle' };
    e.lab.routeB = hidden(F.label(e.labs, { ...rbL, name: 'Cross-presentation route', gloss: [], fill: dcText }).grp);
  }

  // ---------------------------------------------------------------- outcomes, under the window
  function drawOutcomes(e) {
    const { G } = e, O = G.out, C = !!G.compact;
    const row = (x, y, kind, name, gloss, fill) => {
      const grp = F.g(e.outs);
      F.verdictMark(grp, { x: x + 8, y: y - 5, kind, s: 12, color: kind === 'no' ? INK.type2 : fill });
      F.label(grp, { x: x + 24, y, name, gloss, fill });
      return hidden(grp);
    };
    const y2 = O.y + (O.stacked || 0), x2 = O.x[1];
    e.out = {
      wait: hidden(F.label(e.outs, { x: O.x[0], y: O.y, name: C ? 'No T cell has met it yet' : 'No T cell has met it yet', gloss: C ? ['class II: tumor peptide', 'class I: self only'] : ['class II shows tumor peptide; class I, only self'], fill: INK.type2 }).grp),
      helper: row(O.x[0], O.y, 'yes', 'Helper T cell recognizes it', ['tumor peptide on class II'], F.tone('cd4').text),
      killNo: row(x2, y2, 'no', 'The killer T cell is not primed.', O.killNo, F.tone('cd8').text),
      killYes: row(x2, y2, 'yes', 'Killer T cell recognizes it', [C ? 'tumor peptide on 2 of 3 class I' : 'tumor peptide, now on class I too'], F.tone('cd8').text),
    };
  }

  // ================================================================ states
  const look = (T, toB, tl, at, d = 0.5) => { F.fade(tl, T.A, toB ? 0 : 1, at, d); F.fade(tl, T.B, toB ? 1 : 0, at, d); };
  const lookSet = (T, toB) => { F.setAlpha(T.A, toB ? 0 : 1); F.setAlpha(T.B, toB ? 1 : 0); };

  /** before step 1 (and the base of every rebuild) */
  function reset() {
    replayTw?.kill(); replayTw = null;
    if (!E) return;
    const e = E;
    // tumor: alive, no debris, no danger; the dendritic cell has not eaten yet
    F.setAlpha(e.tumorAlive, 1); F.setAlpha(e.tumorDead, 0);
    for (const w of e.stars) F.setAlpha(w, 0);
    for (const b of e.bits) gsap.set(b.w, { x: b.from[0], y: b.from[1], autoAlpha: 0 });
    gsap.set(e.edgeBit, { x: e.edgeFrom[0], y: e.edgeFrom[1], autoAlpha: 0 });
    gsap.set(e.inBit, { x: e.inFrom[0], y: e.inFrom[1], autoAlpha: 0 });
    F.setAlpha(e.phagoT, 0);
    lookSet(e.dcT, false);
    if (e.lab.phagoT) F.setAlpha(e.lab.phagoT, 0);
    F.setAlpha(e.lab.tumor, 0);
    // the trip: nobody in the vessel or the node yet
    transitAt(0); F.setAlpha(e.transit, 0);
    gsap.set(e.dcN, { x: e.dcNFrom[0], y: e.dcNFrom[1], autoAlpha: 0 });
    F.setAlpha(e.lab.dcN, 0);
    for (const T of e.tCells) { gsap.set(T.w, { x: T.from[0], y: T.from[1] }); lookSet(T, false); }
    // the window: closed
    for (const n of [...e.connEls, e.mg.grp]) F.setAlpha(n, 0);
    gsap.set(e.tSide, { y: -ARRIVE * e.s, autoAlpha: 0 });
    gsap.set(e.tK, { y: -HELD * e.s });
    F.setAlpha(e.outside, 1);
    for (const n of [e.ringH, e.ringK, e.offK, e.cd8, e.c28On, e.c28Off]) F.setAlpha(n, 0);
    F.setAlpha(e.m2, 1); F.setAlpha(e.routeA, 0.55); F.setAlpha(e.b7, 0.55);
    for (const m of e.m1) { F.setAlpha(m.self, 1); if (m.tum) F.setAlpha(m.tum, 0); }
    F.setAlpha(e.routeB, 0);
    for (const L of e.legs) { L.path.setAttribute('stroke-dashoffset', F.fx(L.len)); F.setAlpha(L.head, 0); }
    F.setAlpha(e.routeBDots, 0);
    lookSet(e.prot, false);
    for (const b of [...e.beadsA, ...e.beadsB]) F.setAlpha(b, 0);
    for (const k of ['winCaps', 'helperT', 'killerT', 'mhc2', 'b7', 'm1Self', 'm1Tum', 'pathOn', 'routeB', 'phago']) if (e.lab[k]) F.setAlpha(e.lab[k], 0);
    F.setAlpha(e.lab.pathOff, 0);
    for (const n of Object.values(e.out)) F.setAlpha(n, 0);
  }

  /** a bead along a route: fade in, travel, fade out at the groove */
  function beadAlong(tl, b, pts, at, duration) {
    drive(tl, (p) => {
      const [x, y] = along(pts, p);
      b.setAttribute('transform', `translate(${F.fx(x)} ${F.fx(y)})`);
      F.setAlpha(b, Math.min(1, p * 6, (1 - p) * 6));
    }, { duration, ease: 'power1.inOut', at });
  }

  // step 1 · engulf and travel
  function enter1(tl) {
    const e = E;
    look({ A: e.tumorAlive, B: e.tumorDead }, true, tl, 0.1, 0.8);
    F.fade(tl, e.lab.tumor, 1, 0.3);
    e.stars.forEach((w, i) => F.fade(tl, w, 1, 0.4 + i * 0.1, 0.4));
    e.bits.forEach((b, i) => { tl.to(b.w, { x: 0, y: 0, duration: 0.9, ease: MOVE }, 0.6 + i * 0.15); F.fade(tl, b.w, 1, 0.6 + i * 0.15, 0.4); });
    // eating: one fragment reaches the cell's edge, another goes inside and becomes the phagosome
    tl.to(e.edgeBit, { x: 0, y: 0, duration: 1.0, ease: MOVE }, 1.1);
    F.fade(tl, e.edgeBit, 1, 1.1, 0.4);
    tl.to(e.inBit, { x: 0, y: 0, duration: 1.0, ease: MOVE }, 0.9);
    F.fade(tl, e.inBit, 1, 0.9, 0.4);
    F.fade(tl, e.phagoT, 1, 1.8, 0.5);
    F.fade(tl, e.inBit, 0, 2.0, 0.4);
    if (e.lab.phagoT) F.fade(tl, e.lab.phagoT, 1, 2.0);
    // the trip: along the vessel, then into the node, mature
    F.fade(tl, e.transit, 1, 2.4, 0.3);
    drive(tl, transitAt, { duration: 1.1, ease: 'power1.inOut', at: 2.4 });
    tl.to(e.dcN, { x: 0, y: 0, duration: 0.9, ease: MOVE }, 3.2);
    F.fade(tl, e.dcN, 1, 3.2, 0.5);
    F.fade(tl, e.lab.dcN, 1, 3.7);
    // the window, as context: what the cell now displays, before any T cell reads it
    for (const n of e.connEls) F.fade(tl, n, 1, 3.9, 0.4);
    F.fade(tl, e.mg.grp, 0.62, 3.9, 0.5);
    for (const k of ['winCaps', 'mhc2', 'm1Self', 'pathOff', 'phago']) F.fade(tl, e.lab[k], 1, 4.1);
    F.fade(tl, e.out.wait, 1, 4.2);
  }

  // step 2 · without cross-presentation
  function enter2(tl) {
    const e = E;
    look(e.dcT, true, tl, 0, 0.5);
    for (const n of [e.tumorDead, e.debris, e.edgeBit, e.phagoT, e.danger]) F.fade(tl, n, 0.55, 0, 0.5);
    if (e.lab.phagoT) F.fade(tl, e.lab.phagoT, 0, 0);
    F.fade(tl, e.mg.grp, 1, 0.1, 0.5);
    F.fade(tl, e.out.wait, 0, 0);
    F.fade(tl, e.lab.winCaps, 0, 0);
    // both T cells dock on the mature cell; the killer, finding only self, then moves on
    e.tCells.forEach((T, i) => { tl.to(T.w, { x: 0, y: 0, duration: 1.1, ease: MOVE }, 0.2 + i * 0.15); look(T, true, tl, 0.2 + i * 0.15, 0.6); });
    const K = e.tCells[1];
    tl.to(K.w, { x: K.off[0], y: K.off[1], duration: 0.7, ease: MOVE }, 2.4);
    // in the window: their membranes arrive, receptors high
    F.fade(tl, e.tSide, 1, 0.7, 0.4);
    tl.to(e.tSide, { y: 0, duration: 1.0, ease: MOVE }, 0.7);
    F.fade(tl, e.outside, 0, 0.9, 0.4);
    F.fade(tl, e.cd8, 1, 1.55, 0.35);
    F.fade(tl, e.lab.helperT, 1, 1.0);
    F.fade(tl, e.lab.killerT, 1, 1.0);
    if (e.lab.b7) F.fade(tl, e.lab.b7, 1, 1.0);
    // route A: engulfed material onto class II
    F.fade(tl, e.routeA, 1, 0.7, 0.4);
    F.fade(tl, e.b7, 1, 0.7, 0.4);
    e.beadsA.forEach((b, i) => beadAlong(tl, b, e.ptsA, 0.9 + i * 0.25, 1.0));
    // the helper's receptor seats on class II: recognition. The killer's finds only self and is
    // held off, a gap above the groove
    F.fade(tl, e.ringH, 1, 1.8);
    F.fade(tl, e.out.helper, 1, 1.9);
    F.fade(tl, e.offK, 1, 2.0);
    F.fade(tl, e.c28Off, 1, 2.0);
    F.fade(tl, e.out.killNo, 1, 2.2);
  }

  // step 3 · with cross-presentation (or, switched off, the step-2 outcome)
  function enter3(tl) {
    const e = E;
    const K = e.tCells[1];
    if (!crossOn) {
      // the killer tries again: it docks, is held off again, and moves on
      tl.to(K.w, { x: 0, y: 0, duration: 0.5, ease: MOVE }, 0.1);
      tl.to(e.tK, { y: -HELD * 0.55 * e.s, duration: 0.45, ease: MOVE }, 0.35);
      tl.to(e.tK, { y: -HELD * e.s, duration: 0.55, ease: MOVE }, 0.85);
      tl.to(K.w, { x: K.off[0], y: K.off[1], duration: 0.6, ease: MOVE }, 1.2);
      return;
    }
    // the killer comes back to the cell
    tl.to(K.w, { x: 0, y: 0, duration: 0.7, ease: MOVE }, 0.1);
    // the helper's side recedes: this step is about class I
    for (const n of [e.m2, e.ringH, e.routeA]) F.fade(tl, n, 0.5, 0, 0.4);
    F.fade(tl, [e.tcrH.tw, e.tcrH.coW], 0.5, 0, 0.4);
    F.fade(tl, e.out.killNo, 0, 0);
    F.fade(tl, e.offK, 0, 0.2, 0.3);
    F.fade(tl, e.c28Off, 0, 0.2, 0.3);
    // route B draws itself: phagosome → class I pathway → class I
    F.fade(tl, e.routeB, 1, 0.1, 0.1);
    tl.to(e.legs[0].path, { attr: { 'stroke-dashoffset': 0 }, duration: 0.7, ease: 'power1.inOut' }, 0.2);
    F.fade(tl, e.legs[0].head, 1, 0.8, 0.2);
    look(e.prot, true, tl, 0.6, 0.4);
    F.fade(tl, e.lab.pathOff, 0, 0.6); F.fade(tl, e.lab.pathOn, 1, 0.6);
    F.fade(tl, e.lab.routeB, 1, 0.5);
    for (const k of [1, 2]) { tl.to(e.legs[k].path, { attr: { 'stroke-dashoffset': 0 }, duration: 0.7, ease: 'power1.inOut' }, 1.0); F.fade(tl, e.legs[k].head, 1, 1.6, 0.2); }
    F.fade(tl, e.routeBDots, 1, 1.6, 0.3);
    // tumor peptide travels the route and loads two class I
    e.beadsB.forEach((b, i) => { beadAlong(tl, b, e.legs[0].pts, 0.9 + i * 0.15, 0.7); beadAlong(tl, b, resample(e.legs[i + 1].pts), 1.6 + i * 0.15, 0.7); });
    e.m1.forEach((m, i) => { if (!m.tum) return; F.fade(tl, m.tum, 1, 2.2 + i * 0.12, 0.4); F.fade(tl, m.self, 0, 2.2 + i * 0.12, 0.4); });
    F.fade(tl, e.lab.m1Self, 0, 2.3); F.fade(tl, e.lab.m1Tum, 1, 2.3);
    // the same receptor now seats: recognition
    tl.to(e.tK, { y: 0, duration: 0.8, ease: MOVE }, 2.5);
    F.fade(tl, e.ringK, 1, 3.2);
    F.fade(tl, e.c28On, 1, 3.25);
    F.fade(tl, e.out.killYes, 1, 3.3);
  }

  // ================================================================ stage and stepper
  await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'Figure 4.3: a dendritic cell carries tumor debris from a tumor to a lymph node and shows it to T cells' },
    draw: (root, L) => draw(root, L),
    onLayout: () => { names.hide(); stepper?.rebuild(); names.sync(); },
  });

  const toggle = ctx.ui.toggle({
    label: 'Cross-presentation', checked: true,
    onChange: (on) => {
      crossOn = on;
      ctx.announce(on ? 'Cross-presentation on: tumor peptides reach class I, and the killer T cell recognizes them.' : 'Cross-presentation off: class I shows only self, and the killer T cell is not primed.');
      replay();
    },
  });
  toggle.el.classList.add('xp-toggle');
  toggle.el.hidden = true;

  /** rebuild for the switch, then play step 3 from its start (lands at once under reduced motion) */
  function replay() {
    names.hide();
    replayTw?.kill(); replayTw = null;
    stepper.rebuild();
    if (ctx.reducedMotion || stepper.index !== 2) { names.sync(); return; }
    const m = stepper.timeline;
    const a = m.labels['s2:start'], b = m.labels.s2;
    if (a == null || b == null || b - a < 0.05) { names.sync(); return; }
    m.seek(a, true);
    replayTw = gsap.to(m, { time: b, duration: b - a, ease: 'none', onComplete: () => { replayTw = null; names.sync(); } });
  }

  stepper = ctx.ui.stepper({
    steps: [{ enter: enter1 }, { enter: enter2 }, { enter: enter3 }],
    reset,
    onChange(i) {
      replayTw?.kill(); replayTw = null;
      toggle.el.hidden = i !== 2;
      names.hide();
      names.syncAfter(stepper);
    },
  });
  ctx.controls.append(toggle.el);

  return { destroy() { replayTw?.kill(); names.hide(); } };
}
