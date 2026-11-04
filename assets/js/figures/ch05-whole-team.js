// ch05-whole-team · Figure 5.5 "One infection, start to finish", on the Focus kit (assets/js/focus/).
//
// Part I's recap: one airway virus infection in place and time. One route map in every state: the
// airway (lumen, lining, tissue) on the left; its lymph vessel, drawn along its length, to the lymph
// node; the node's efferent lymph joining the blood, which runs back under everything to the airway.
// Tablets and phones stack the map: the airway on top, the lymph down the right to the node, the blood
// up the left. Each player enters at its step and stays, pale, where it last was (the value rule).
//   1 hour 0      virions in the lumen; one lining cell infected
//   2 hours       type I interferon from the infected cells; a macrophage and a dendritic cell sense the
//                 virus and release cytokines; the neighbours infected; the tissue inflamed
//   3 days 1–3    an NK cell docks on an infected cell with less MHC I and stress signals, beside one it
//                 has killed; the dendritic cell, mature, rides the lymph; free virus drains to a follicle
//   4 days 2–5    one helper and one killer docked on the dendritic cell (ring + "+"); "licensed"; a
//                 second helper of the clone gives the virus-bound B cell "help"
//   5 days 4–7    the clones ("thousands of copies"); plasma cells; killers leave by the efferent lymph
//   6 a week      killers in the airway pass a healthy cell and dock on an infected one; antibodies coat
//                 free virus; a macrophage takes a coated virion by the antibodies' tails
//   7 weeks 2–3   most expanded T cells die (apoptotic fragments); a killer on the last infected cell,
//                 its PD-1 bound by PD-L1: "−"
//   8 later       memory T and B cells; a long-lived plasma cell in the bone marrow; steady antibodies
// Under the map, the "Who's working" ribbon: five equal zones of stretched time, three overlapping
// illustrative bands named on the bands, and a playhead. "Show molecular contacts" adds one loupe at
// nm scale in steps 4, 6 and 7. Hover, tap or keyboard names any cell (F.namer); after step 8 a tapped
// cell also opens the "Who did what" card under the stage, with a link to the chapter that introduced
// it. Captions are the draft's steps (content/drafts/05-t-cells.md). Nothing moves on its own; steps are
// spring-eased tweens on the stepper's timeline, and reduced motion lands on end states.
//
// The players are actors: a wrapper the steps move, holding one look per (state, emphasis) the plan
// gives it, cross-faded between steps. PLAN below is the whole story, one column per state.
//
// Parts the kit lacks are drawn below with its grammar, as separate functions for kit curation:
// vesselAlong (a lymph or blood vessel seen along its length), ifn1 (type I interferon's sign),
// cd40Pair (CD40L–CD40 at nm scale), boneMarrow (a marrow pocket), wordChip (a word on a pill with its
// signal chip) and ribbon (the "Who's working" bands).
import * as F from '../focus/index.js';

const ID = 'ch05-whole-team';
const { INK, ROLE, SYN } = F;
const MOVE = F.EASE.move;
const fx = F.fx;

// ================================================================== content (captions are the draft's)
const HUD = ['Hour 0', 'Hours', 'Days 1–3', 'Days 2–5', 'Days 4–7', 'About a week in', 'Weeks 2–3', 'Months to years'];
const FACTS = {
  0: 'Inside cells: out of antibodies’ reach',
  6: 'No virus, no signal: most expanded T cells die',
  7: 'Same virus again: a response within days',
};
const CLOSING = '<b>Swap the virus for a tumor</b> and the same sequence must run, usually without step 2’s alarm. <a href="07-escape.html">Chapter 7</a> calls it the cancer-immunity cycle.';
const CONTACTS_SAY = {
  3: 'Molecular contacts shown: the helper T cell’s receptor on MHC class II, with CD4, and CD28 on B7, which signal into the helper; CD40 ligand on CD40, which signals into the dendritic cell and licenses it.',
  5: 'Molecular contacts shown: the killer T cell’s receptor on viral peptide in MHC class I, with CD8; the macrophage’s Fc receptors grip the antibodies’ tails.',
  6: 'Molecular contacts shown: the killer T cell’s receptor on viral peptide in the infected cell’s MHC class I, and PD-1 bound by PD-L1, which sends a brake signal into the killer.',
};

// the "Who did what" cards (after step 8): what each did, and the chapter that introduced it
const CH = {
  2: '02-innate.html', 3: '03-adaptive.html', 4: '04-presentation.html', 5: '05-t-cells.html',
};
const chLink = (n, anchor) => `<a href="${CH[n]}${anchor ? `#${anchor}` : ''}">Chapter ${n}</a>`;
const WHO = {
  lining: { name: 'Airway lining cell', does: 'The virus’s home: it copied itself inside cells like this one, which released interferons. Fresh cells have replaced the ones that died.', ch: `Introduced in ${chLink(2, 'the-antiviral-alarm')}` },
  mac: { name: 'Macrophage', does: 'A resident sentinel: it sensed the virus’s molecular signatures and recruited other immune cells with inflammatory cytokines. Later it took up antibody-coated virus and cleared dead cells.', ch: `Introduced in ${chLink(2, 'barriers-and-sentinel-cells')}` },
  nk: { name: 'NK cell', does: 'An innate killer: it destroyed infected cells whose MHC class I display had thinned or that showed stress signals, days before any T cell arrived.', ch: `Introduced in ${chLink(2, 'natural-killers-and-the-missing-self')}` },
  dc: { name: 'Dendritic cell', does: 'One of these sampled the infected tissue, matured in response to the alarm, and carried viral proteins through the lymph to the node to present them to T cells. A fresh one now samples the tissue.', ch: `Introduced in ${chLink(2, 'the-bridge-to-adaptive-immunity')} and ${chLink(4, 'dendritic-cells-from-tissue-to-lymph-node')}` },
  helper: { name: 'Helper T cell (memory)', does: 'The coordinator: it licensed the dendritic cell, which then primed killers more strongly, and helped the B cell. It rarely kills. A few copies remain as memory.', ch: `Introduced in ${chLink(5, 'the-helpers')}` },
  killer: { name: 'Killer T cell (memory)', does: 'It recognized viral peptides on the infected cells’ MHC class I and destroyed them. Most copies died once the virus was gone; this one stays in the airway as memory.', ch: `Introduced in ${chLink(5, 'the-kill')}` },
  killerNode: { name: 'Killer T cell (memory)', does: 'One of the few killer copies left after the die-off. If the same virus returns, memory cells like it respond within days.', ch: `Introduced in ${chLink(3, 'memory-why-the-second-time-is-different')}` },
  bcell: { name: 'B cell (memory)', does: 'It bound whole virus particles with its receptors and, with help from a helper T cell, divided. Some copies became plasma cells; this one remains as memory.', ch: `Introduced in ${chLink(3, 'clonal-selection')}` },
  plasma: { name: 'Long-lived plasma cell', does: 'It secretes antibodies in large amounts. Most plasma cells die after the infection; long-lived ones settle mainly in the bone marrow and keep antibody levels raised for years.', ch: `Introduced in ${chLink(3, 'antibodies-one-molecule-four-jobs')}` },
  antibody: { name: 'Antibodies', does: 'They coat free virus so it can’t enter new cells, and stay in the blood at a raised level. They can’t reach virus inside cells.', ch: `Introduced in ${chLink(3, 'antibodies-one-molecule-four-jobs')}` },
};

// name cards: a name and one to three short lines; `[s]` is the state (1–8) the card opens in
const LINING_GLOSS = {
  h: 'Lines the airway. Its MHC class I shows self peptides.',
  hs: 'Healthy: its MHC class I shows only self peptides, so killer T cells pass it.',
  hf: 'Lines the airway. Its MHC class I shows self peptides.',
  i: 'Infected: the virus copies itself inside, and viral peptides show on its MHC class I.',
  ic: 'Infected: the virus copies itself inside.',
  if: 'Infected: the virus copies itself inside.',
  nk: 'Infected, with less MHC class I and stress signals: what an NK cell reads.',
  a: 'Dying by apoptosis: shrunken, its nucleus broken up. Macrophages clear the pieces.',
  af: 'Killed by an NK cell: dying by apoptosis.',
  pl: 'Infected, and interferon-gamma from the attack made it display PD-L1, which brakes T cells.',
};

// ================================================================== the "Who's working" ribbon
// Illustrative heights (0..1) over the stretched axis u = 0..5, one unit per zone. Antibodies rise
// within days 4–7 (zone 2's start), matching caption 5; T cells peak at about a week, then about 95%
// of them die, down to a memory floor.
const BANDS = {
  innate: { name: 'Innate', pts: [[0, 0.03], [0.8, 0.7], [1.3, 0.92], [1.8, 0.8], [2.6, 0.36], [3.3, 0.1], [4.2, 0.03], [5, 0.03]], dash: null, lab: 0.95 },
  t: { name: 'T cells', pts: [[0, 0.02], [1.4, 0.03], [1.9, 0.3], [2.5, 0.94], [2.9, 0.86], [3.5, 0.3], [4.1, 0.08], [5, 0.07]], dash: '7 4', lab: 2.9 },
  ab: { name: 'Antibodies', pts: [[0, 0.02], [1.75, 0.03], [2.1, 0.22], [2.7, 0.62], [3.2, 0.8], [3.7, 0.74], [4.3, 0.36], [5, 0.34]], dash: '2 3', lab: 3.9 },
};
const ZONES = ['Hours', 'Days', 'About a week', 'Weeks', 'Months–years'];
const ZONES2 = [['Hours'], ['Days'], ['About', 'a week'], ['Weeks'], ['Months–', 'years']];
// the playhead per state (0 = before step 1); band labels sit in the gaps between these
const STEP_U = [0, 0.12, 0.55, 1.35, 1.72, 2.15, 2.5, 3.3, 4.5];
const ACTIVE = [[], ['innate'], ['innate'], ['innate'], ['innate', 't'], ['innate', 't', 'ab'], ['innate', 't', 'ab'], ['t', 'ab'], ['t', 'ab']];
const bandAt = (pts, u) => {
  for (let i = 1; i < pts.length; i++) {
    if (u <= pts[i][0]) { const [a, b] = [pts[i - 1], pts[i]]; const k = (u - a[0]) / (b[0] - a[0]); const s = k * k * (3 - 2 * k); return a[1] + (b[1] - a[1]) * s; }
  }
  return pts[pts.length - 1][1];
};

// ================================================================== layouts (1 unit = 1 px)
const LAYOUTS = { desktop: { w: 1152, h: 820 }, tablet: { w: 600, h: 912 }, compact: { w: 328, h: 872 } };

/** a smooth curve through control points, sampled by arc length → { pts, at(t) → [x, y, deg], len } */
function curve(ctrl, n = 120) {
  const P = ctrl;
  const cr = (p0, p1, p2, p3, t) => {
    const t2 = t * t, t3 = t2 * t;
    return [0, 1].map((k) => 0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3));
  };
  const dense = [];
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    for (let k = 0; k < 24; k++) dense.push(cr(p0, p1, p2, p3, k / 24));
  }
  dense.push(P[P.length - 1]);
  const cum = [0];
  for (let i = 1; i < dense.length; i++) cum.push(cum[i - 1] + Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]));
  const len = cum[cum.length - 1];
  const at = (t) => {
    const d = F.clamp(t, 0, 1) * len;
    let i = 1;
    while (i < cum.length - 1 && cum[i] < d) i++;
    const k = (d - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1);
    const a = dense[i - 1], b = dense[i];
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, Math.atan2(b[1] - a[1], b[0] - a[0]) / F.D2R];
  };
  const pts = Array.from({ length: n + 1 }, (_, i) => at(i / n));
  return { pts, at, len };
}

/** each layout's places, its players' spots in the tissue, and where its labels sit */
function geom(name) {
  if (name === 'desktop') {
    const xs = [76, 158, 240, 322, 404];
    return {
      name, wide: true,
      air: { x0: 24, x1: 456, lum: [60, 194], y: 194, r: 33, xs, tis: [194, 632] },
      lumAt: { l2: [0.22, 0.5], l3: [0.76, 0.42], f1: [0.48, 0.38], f2: [0.2, 0.55], f3: [0.8, 0.5] },
      lymph: { from: [[424, 314], [530, 312], [640, 282], [722, 268]], w: 28, toDeg: -166, valves: [0.3, 0.7] },
      node: { cx: 962, cy: 326, rx: 166, ry: 226, hilum: 78, follicles: [-150, -110, -70], fr: 0.2 },
      blood: { ctrl: [[1134, 652], [600, 652], [20, 652]], w: 40, rbc: [0.04, 0.16, 0.27, 0.38, 0.47, 0.58, 0.7, 0.8, 0.91] },
      effW: 22,
      marrow: { x: 492, y: 486, w: 236, h: 128 },
      ribbon: { x: 24, y: 690, w: 1104, h: 122, narrow: false },
      loupe: { 4: { cx: 626, cy: 468, r: 162, s: 4.6, fT: -48.5, cols: [-84, -2, 80] }, 6: { cx: 630, cy: 474, r: 150, s: 5.2 }, 7: { cx: 630, cy: 474, r: 150, s: 5.2, cols: [-50, 50] } },
      cellR: { mac: 32, dc: 19, dcN: 26, nk: 21, t: 18, tN: 17, mem: 15, b: 16, plasma: 18, clone: 9.5, res: 11, vir: 8 },
      tis: { mac: [116, 450], dcT: [334, 330], t1: [300, 292], t2: [164, 404], nkAfter: [378, 392], k1Mem: [336, 290], k2Pass: [98, 253], k3Up: [300, 560], mt2: [168, 316], dc2: [330, 476] },
      res: [[-0.52, 0.5, 'cd8'], [0.6, 0.12, 'cd4'], [-0.1, 0.78, 'cd8'], [0.62, 0.5, 'cd8'], [-0.7, -0.12, 'cd4'], [0.1, -0.5, 'cd8'], [-0.36, -0.46, 'cd4']],
      nodeAt: { dcN: [-0.24, -0.06], h1Rest: [-0.62, 0.22], k0Rest: [0.56, -0.32], clone: [0.18, 0.4], p1: [-0.34, 0.76], p2: [0.56, 0.68] },
      bloodAt: { k2: 0.3, k3: 0.5, nk: 0.76, ab: [0.2, 0.34, 0.6, 0.72, 0.86] },
    };
  }
  // phones (and, stretched, tablets): the airway on top, the lymph down the right to the node, the
  // blood up the left back to the airway, the bone marrow under the node
  const C = {
    name: 'compact', wide: false,
    air: { x0: 0, x1: 328, lum: [62, 184], y: 184, r: 24, xs: [38, 101, 164, 227, 290], tis: [184, 386] },
    lumAt: { l2: [0.22, 0.5], l3: [0.76, 0.42], f1: [0.4, 0.66], f2: [0.12, 0.64], f3: [0.9, 0.7] },
    lymph: { from: [[304, 318], [308, 364], [296, 414]], w: 18, toDeg: -40, valves: [0.45] },
    node: { cx: 186, cy: 530, rx: 122, ry: 118, hilum: 166, follicles: [-128, -90, -52], fr: 0.25 },
    blood: { ctrl: [[22, 756], [22, 560], [22, 322]], w: 24, rbc: [0.06, 0.24, 0.42, 0.6, 0.78, 0.93] },
    effW: 14,
    marrow: { x: 42, y: 664, w: 270, h: 88 },
    ribbon: { x: 12, y: 762, w: 304, h: 102, narrow: true },
    loupe: { 4: { cx: 164, cy: 250, r: 152, s: 3.8, fT: -43, cols: [-79, -3, 80] }, 6: { cx: 186, cy: 530, r: 118, s: 4.0, yT: 0.34 }, 7: { cx: 180, cy: 556, r: 140, s: 4.0, fT: -54.2, cols: [-46, 46] } },
    cellR: { mac: 24, dc: 14, dcN: 20, nk: 17, t: 14, tN: 13, mem: 12, b: 13, plasma: 14, clone: 7.5, res: 9, vir: 6.5 },
    tis: { mac: [78, 344], dcT: [250, 330], t1: [210, 312], t2: [120, 318], nkAfter: [204, 232], k1Mem: [258, 244], k2Pass: [62, 230], k3Up: [160, 352], mt2: [120, 232], dc2: [236, 352] },
    skip: ['k3'],
    res: [[0.3, 0.86, 'cd4']],
    nodeAt: { dcN: [-0.3, -0.12], h1Rest: [-0.6, 0.3], k0Rest: [0.56, -0.3], clone: [0.3, 0.26], p1: [-0.42, 0.62], p2: [0.68, 0.58] },
    bloodAt: { k2: 0.36, k3: 0.62, nk: 0.97, ab: [0.12, 0.3, 0.5, 0.7, 0.86] },
  };
  if (name === 'compact') return C;
  return stretch(C, 600 / 328, 1.04, 1.3);
}
/** the tablet layout: the phone's, wider and a little taller, its cells larger; two more lining cells
 *  (e0, e1) close the epithelium at the ends */
function stretch(C, sx, sy, sr) {
  const X = (x) => x * sx, Y = (y) => y * sy, P = ([x, y]) => [X(x), Y(y)];
  const A = C.air;
  const xs = [129, 215, 300, 386, 472];
  return {
    ...C, name: 'tablet', sx, sy,
    air: { x0: 0, x1: 600, lum: A.lum.map(Y), y: Y(A.y), r: 34, xs, tis: A.tis.map(Y), edge: [43, 558] },
    lymph: { ...C.lymph, from: C.lymph.from.map(([x, y]) => [x * sx * 0.995 - (x > 300 ? 0 : 0), Y(y)]), w: 24 },
    node: { ...C.node, cx: X(C.node.cx), cy: Y(C.node.cy), rx: C.node.rx * sx * 0.9, ry: C.node.ry * sy * 1.06 },
    blood: { ...C.blood, ctrl: C.blood.ctrl.map(([x, y]) => [x + 8, Y(y)]), w: 30 },
    effW: 18,
    marrow: { x: 62, y: Y(C.marrow.y) + 6, w: 170, h: 96 },
    ribbon: { x: 16, y: Y(C.ribbon.y) + 6, w: 568, h: 100, narrow: true },
    loupe: { 4: { cx: 308, cy: Y(256), r: 162, s: 4.6, fT: -48.5, cols: [-84, -2, 80] }, 6: { cx: X(C.node.cx), cy: Y(C.node.cy), r: 136, s: 4.6, yT: 0.34 }, 7: { cx: X(C.node.cx), cy: 574, r: 150, s: 4.6, fT: -57, cols: [-50, 50] } },
    cellR: Object.fromEntries(Object.entries(C.cellR).map(([k, v]) => [k, k === 'vir' ? 8 : Math.round(v * sr * 10) / 10])),
    tis: { mac: [130, 360], dcT: [460, 350], t1: [410, 330], t2: [200, 330], nkAfter: [530, 372], k1Mem: [472, 262], k2Pass: [150, 252], k3Up: [420, 376], mt2: [215, 252], dc2: [430, 372] },
    skip: [],
    res: [[-0.86, 0.0, 'cd8'], [0.86, 0.06, 'cd4'], [-0.3, 0.86, 'cd8']],
  };
}

/** named spots, from the places just drawn (N: the node, V: the vessels) */
function spots(G, N, V) {
  const A = G.air, R = G.cellR, xs = A.xs;
  const lum = (u, v) => [A.x0 + u * (A.x1 - A.x0), A.lum[0] + v * (A.y - A.r - A.lum[0])];
  const apex = (i) => [xs[i], A.y - A.r - R.vir * 0.4];
  const under = (i, d) => [xs[i], A.y + A.r + d];
  const nd = ([u, v]) => [N.cx + u * N.rx, N.cy + v * N.ry];
  const at = (c, t) => c.at(t).slice(0, 2);
  const f1 = N.follicles[1];
  const S = { lum, apex, under, ...G.tis };
  S.nk = under(3, R.nk + 1);
  S.k1Dock = under(2, R.t + 1);
  S.k1Brake = under(4, R.t + 6);
  for (const [k, uv] of Object.entries(G.nodeAt)) S[k] = nd(uv);
  S.b0 = [f1.x, f1.y];
  S.bCopy = [f1.x + f1.r * 0.62, f1.y + f1.r * 0.3];
  S.b0Act = [f1.x - f1.r * 0.34, f1.y - f1.r * 0.12];
  S.lp = [G.marrow.x + G.marrow.w * (G.name === 'compact' ? 0.18 : 0.5) + 6, G.marrow.y + G.marrow.h / 2 + 4];
  S.dcL = at(V.lymph, 0.5);
  S.t1L = at(V.lymph, 0.74); S.t2L = at(V.lymph, 0.28);
  S.k1Eff = at(V.eff, 0.55);
  S.k2Blood = at(V.blood, G.bloodAt.k2); S.k3Blood = at(V.blood, G.bloodAt.k3);
  S.nkFrom = at(V.blood, G.bloodAt.nk);
  return S;
}

// ================================================================== the plan: every player in every state
// One row per actor: 9 entries for states 0 (before step 1) to 8. An entry is null (not shown), a look's
// name, [look, spot, opts] (spot: a name in spots() or [x, y]; opts: { at, dur, path, fade }), or a
// number (the opacity of a one-look actor).
const _ = null;
const PLAN = {
  // airway lining: h healthy, hs subject, hf faint, i/ic/if infected, nk the NK cell's target, a/af dying,
  // pl the last infected cell, displaying PD-L1
  c0: ['h', 'h', 'h', 'h', 'hf', 'hf', 'hs', 'h', 'h'],
  c1: ['h', 'h', 'i', 'a', 'af', 'af', 'af', _, 'h'],
  c2: ['h', 'i', 'i', 'ic', 'if', 'if', 'i', 'a', 'h'],
  c3: ['h', 'h', 'i', 'nk', 'af', 'af', 'af', _, 'h'],
  c4: ['h', 'h', 'h', 'h', 'hf', 'hf', 'ic', 'pl', 'h'],
  e0: ['h', 'h', 'h', 'h', 'hf', 'hf', 'h', 'h', 'h'],   // tablets: the lining's two end cells
  e1: ['h', 'h', 'h', 'h', 'hf', 'hf', 'h', 'h', 'h'],
  inflamed: [0, 0, 1, 1, 0.5, 0.5, 0.5, 0, 0],
  // virions entering (s1–2), then free virus in the lumen, coated by antibodies in s6
  l1: [_, 'v', _, _, _, _, _, _, _],
  l2: [_, 'v', ['v', 'apex1'], _, _, _, _, _, _],
  l3: [_, 'v', ['v', 'apex3'], _, _, _, _, _, _],
  f1: [_, _, 'v', 'vc', 'vf', 'vf', 'coat', _, _],
  f2: [_, _, _, 'vc', 'vf', 'vf', 'coat', _, _],
  f3: [_, _, _, 'vc', 'vf', 'vf', 'coat', _, _],
  t1: [_, _, 'v', ['vc', 't1L', { dur: 1.6 }], _, _, _, _, _],
  t2: [_, _, 'v', ['vc', 't2L', { dur: 1.4 }], _, _, _, _, _],
  folV: [_, _, _, 'v', _, _, _, _, _],
  ifn: [_, _, 's', _, _, _, _, _, _],
  cytoM: [_, _, 's', _, _, _, _, _, _],
  cytoD: [_, _, 's', _, _, _, _, _, _],
  mac: [_, _, 's', 'c', 'f', 'f', 's', 'eat', 'f'],
  macVir: [_, _, _, _, _, _, 1, _, _],
  dc: [_, _, 'imm', ['mat', 'dcL', { path: 'dcPath', dur: 2.2, fade: 0.2 }], ['n', 'dcN', { dur: 1.4, fade: 0.9 }], ['nc', 'dcN'], _, _, _],
  dc2: [_, _, _, _, _, _, _, _, 'c'],
  nk: [['', 'nkFrom'], ['', 'nkFrom'], ['', 'nkFrom'], ['s', 'nk', { path: 'nkPath', dur: 1.8 }], ['f', 'nkAfter'], ['f', 'nkAfter'], ['f', 'nkAfter'], ['f', 'nkAfter'], ['f', 'nkAfter']],
  gran: [_, _, _, 1, _, _, _, _, _],
  // the node: residents (faint) and the rare matching cells
  nodeSub: [0, 0, 0, 0, 1, 1, 0, 0, 1],
  res: [1, 1, 1, 1, 1, 1, 1, 1, 1],
  h1: ['naive', 'naive', 'naive', 'naive', ['act', 'h1Dock', { dur: 1.1 }], _, _, _, _],
  k0: ['naive', 'naive', 'naive', 'naive', ['act', 'k0Dock', { dur: 1.1, at: 0.5 }], _, _, _, _],
  rings4: [0, 0, 0, 0, 1, 0, 0, 0, 0],
  b0: ['rest', 'rest', 'rest', 'rest', 'bound', ['act', 'b0Act'], ['actc', 'b0Act'], ['actc', 'b0Act'], ['mem', 'b0Act']],
  bCopy: [_, _, _, _, _, 'act', 'actc', 'actc', 'mem'],
  h2: [_, _, _, _, 's', _, _, _, _],
  cloneDie: [_, _, _, _, _, 's', 'c', _, _],
  frags: [_, _, _, _, _, _, _, 'c', _],
  keepK: [_, _, _, _, _, 's', 'c', 'c', 'mem'],
  keepH: [_, _, _, _, _, 's', 'c', 'c', 'mem'],
  p1: [_, _, _, _, _, 's', 'c', 'c', _],
  p2: [_, _, _, _, _, 's', 'c', 'dead', _],
  marrow: [0, 0, 0, 0, 0, 0, 0, 0, 1],
  lp: [_, _, _, _, _, _, _, _, 's'],
  abBlood: [_, _, _, _, _, 's', 'c', 'c', 's'],
  // the killers that leave the node and reach the airway
  k1: [_, _, _, _, _, ['eff', 'k1Eff'], ['dock', 'k1Dock', { path: 'k1Path', dur: 2.6, fade: 1.6 }], ['brake', 'k1Brake', { dur: 1.1, fade: 0.4 }], ['mem', 'k1Mem', { dur: 1.0, fade: 0.3 }]],
  k2: [_, _, _, _, _, ['blood', 'k2Blood'], ['pass', 'k2Pass', { path: 'k2Path', dur: 2.4, fade: 1.6 }], ['dead', 'k2Pass'], _],
  k3: [_, _, _, _, _, ['blood', 'k3Blood'], ['up', 'k3Up', { path: 'k3Path', dur: 2.0, fade: 1.4 }], ['dead', 'k3Up'], _],
  ring6: [0, 0, 0, 0, 0, 0, 1, 0, 0],
  mt2: [_, _, _, _, _, _, _, _, 'mem'],
};
// rows of numbers are one-look actors (places, rings, groups) shown at that opacity
const isAlphaRow = (row) => row.some((v) => typeof v === 'number');

// in-stage labels per state; with contacts on, CONTACT_LABELS swaps some (the loupe takes their place)
const PLACES = ['pAir', 'pLym', 'pNode', 'pBlood'];
const LABELS = [
  [],
  ['virus1', 'inf1'],
  ['ifn2', 'mac2', 'dc2', 'infl2'],
  ['nk3', 'tgt3', 'killed3', 'dc3', 'free3'],
  ['dc4', 'h4', 'k4', 'b4', 'lic4', 'help4'],
  ['copies5', 'plasma5', 'eff5', 'ab5'],
  ['kill6', 'inf6', 'pass6', 'ab6', 'mac6'],
  ['die7', 'brake7', 'clear7'],
  ['memA8', 'memN8', 'memB8', 'lp8', 'ab8', 'pMarrow'],
];
const CONTACT_LABELS = {
// (labels a loupe or its connector lines would cover or cross are dropped or moved)
  desktop: { 4: { drop: ['h4', 'lic4'], add: ['lic4c'] }, 6: { drop: ['mac6', 'kill6', 'inf6'], add: ['mac6c'] }, 7: { drop: ['brake7', 'die7'], add: ['die7c'] } },
  tablet: { 4: { drop: ['pLym', 'pNode', 'b4'] }, 6: { drop: ['mac6', 'kill6'], add: ['mac6c'] }, 7: { drop: ['die7', 'brake7', 'pNode', 'pLym'] } },
  compact: { 4: { drop: ['pLym', 'pNode', 'pBlood', 'b4'] }, 6: { drop: ['mac6', 'kill6'], add: ['mac6c'] }, 7: { drop: ['die7', 'brake7', 'pNode', 'clear7'] } },
};
// with contacts off: on phones the step-4 B-cell label takes the place of "Blood"
const PLAIN_LABELS = { compact: { 4: { drop: ['pBlood'] } } };

// ================================================================== parts the kit lacks
/**
 * vesselAlong(p, { c, w, kind: 'lymph' | 'blood', emph, valves, blind, rbc, seed })
 * A vessel seen along its length (the kit's vessel() is a cross-section), on a curve from curve():
 *   lymph  a thin-walled lymphatic: a pale lymph lumen between walls of flat endothelial cells (their
 *          nuclei along the wall), valve leaflets pointing downstream at `valves` (t), and a blind,
 *          rounded start where it begins in the tissue (`blind`)
 *   blood  a venule: a thicker endothelial wall (a band and its line) and red blood cells in profile
 *          at `rbc` (t)
 * The lumen is ground (names may sit on it). → { grp, at(t) → [x, y, deg] }
 */
function vesselAlong(p, { c, w, kind = 'lymph', emph = 'context', valves = [], blind = false, rbc = [], seed = 3 }) {
  const grp = F.g(p, { class: `wt-vessel wt-${kind}` });
  const side = (d) => c.pts.map(([x, y, deg]) => F.polar(x, y, d, deg - 90));
  const L = side(-w / 2), R = side(w / 2);
  const en = F.tone('endothelium', emph === 'subject' ? 'context' : 'faint');
  if (kind === 'lymph') {
    const wash = F.mix(F.tone('lymph', emph).wash, INK.paper, 0.15);
    F.el('path', { d: F.polyD([...L, ...[...R].reverse()], true), fill: wash, stroke: 'none', class: 'fk-ground' }, grp);
    if (blind) {
      const [x, y, deg] = c.at(0);
      const [bx, by] = F.polar(x, y, 0.5, deg + 180);
      F.el('path', { d: `M${fx(L[0][0])},${fx(L[0][1])}A${fx(w / 2)},${fx(w / 2)} 0 0 0 ${fx(R[0][0])},${fx(R[0][1])}Z`, fill: wash, stroke: 'none', class: 'fk-ground' }, grp);
      F.el('path', { d: `M${fx(L[0][0])},${fx(L[0][1])}A${fx(w / 2)},${fx(w / 2)} 0 0 0 ${fx(R[0][0])},${fx(R[0][1])}`, fill: 'none', stroke: en.line, 'stroke-width': 2 }, grp);
      void bx; void by;
    }
    for (const s of [L, R]) {
      F.el('path', { d: F.polyD(s), fill: 'none', stroke: en.line, 'stroke-width': 2 }, grp);
      for (let i = 5; i < s.length - 3; i += 10) {
        const [x, y] = s[i], deg = c.pts[i][2];
        F.el('ellipse', { cx: fx(x), cy: fx(y), rx: 5, ry: 1.7, transform: `rotate(${fx(deg)} ${fx(x)} ${fx(y)})`, fill: en.nuc || en.line, opacity: 0.75 }, grp);
      }
    }
    for (const v of valves) {
      const [x, y, deg] = c.at(v);
      for (const sg of [-1, 1]) {
        const [ax, ay] = F.polar(x, y, w / 2 - 1, deg + 90 * sg), [bx, by] = F.polar(x, y, 3, deg + 90 * sg);
        const [tx, ty] = F.polar(bx, by, Math.min(9, w * 0.34), deg);
        F.el('path', { d: `M${fx(ax)},${fx(ay)}Q${fx((ax + tx) / 2)},${fx((ay + ty) / 2)} ${fx(tx)},${fx(ty)}`, fill: 'none', stroke: en.line, 'stroke-width': 1.5 }, grp);
      }
    }
  } else {
    const b = F.tone('endothelium', emph);
    F.el('path', { d: F.polyD([...L, ...[...R].reverse()], true), fill: F.mix(F.tone('rbc', 'faint').wash, INK.paper, 0.35), stroke: 'none', class: 'fk-ground' }, grp);
    for (const s of [L, R]) {
      F.el('path', { d: F.polyD(s), fill: 'none', stroke: b.lit, 'stroke-width': 5 }, grp);
      F.el('path', { d: F.polyD(s), fill: 'none', stroke: b.line, 'stroke-width': 1.2 }, grp);
    }
    const q = F.rng(seed);
    for (const t of rbc) {
      const [x, y, deg] = c.at(t);
      const [ox, oy] = F.polar(0, 0, (q() - 0.5) * w * 0.36, deg + 90);
      F.redBloodCell(grp, { x: x + ox, y: y + oy, r: Math.min(8, w * 0.2), view: 'side', ang: deg + 90 + (q() - 0.5) * 50, emph: 'faint' });
    }
  }
  return { grp, at: c.at };
}

/** type I interferon: a small four-helix bundle seen as a rounded rhombus in the sender's (body cell's)
 *  line, its own sign (FIGURE-AUDIT §4 rule 12): not a dot (a cytokine) and not a dimer (IFN-γ) */
function ifn1(p, { x, y, r = 5, ang = 20 }) {
  const t = F.tone('healthy', 'subject');
  const a = ang * F.D2R;
  const pts = [[0, -r], [r * 0.85, 0], [0, r], [-r * 0.85, 0]].map(([u, v]) => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]);
  return F.solid(p, F.polyD(pts, true), { lit: F.mix(t.line, t.lit, 0.35), sh: t.line }, { size: 2 * r, e: Math.max(0.9, r * 0.25) }).grp;
}

/** CD40L–CD40 (the helper's licensing contact) at nm scale: CD40L, a TNF-family trimer (a bell-shaped
 *  head on a stalk, in the helper's line) hanging from the T-cell membrane face at yT, meets CD40 (a rod
 *  of four cysteine-rich modules, in the dendritic cell's green) standing on the face at yA. s px/nm. */
function cd40Pair(p, { x, yT, yA, s }) {
  const grp = F.g(p);
  const h = F.tone('cd4', 'subject'), d = F.tone('dc', 'subject');
  const mid = yT + (yA - yT) * 0.5;
  const n = 4, mh = (yA - mid) / n;
  for (let i = 0; i < n; i++) F.solid(grp, F.rrect(x, yA - mh * (i + 0.5), 2.4 * s, mh - 0.35 * s, 0.8 * s), { lit: d.lit, sh: d.sh, line: d.line }, { size: 2.4 * s, line: true, lw: 1 });
  const headH = 5.2 * s, top = mid - headH;
  F.el('line', { x1: x, y1: yT, x2: x, y2: top, stroke: h.line, 'stroke-width': Math.max(1.6, 0.5 * s) }, grp);
  const bell = `M${fx(x - 1.4 * s)},${fx(top)} C${fx(x - 3.6 * s)},${fx(top + 1.2 * s)} ${fx(x - 3.8 * s)},${fx(mid - 0.6 * s)} ${fx(x - 3.2 * s)},${fx(mid)} L${fx(x + 3.2 * s)},${fx(mid)} C${fx(x + 3.8 * s)},${fx(mid - 0.6 * s)} ${fx(x + 3.6 * s)},${fx(top + 1.2 * s)} ${fx(x + 1.4 * s)},${fx(top)} Z`;
  F.solid(grp, bell, { lit: h.lit, sh: h.sh, line: h.line }, { size: 6 * s, line: true, lw: 1 });
  for (const dx of [-1.15, 1.15]) F.el('line', { x1: x + dx * s, y1: top + 0.8 * s, x2: x + dx * 1.3 * s, y2: mid - 0.4 * s, stroke: h.line, 'stroke-width': 0.9, opacity: 0.7 }, grp);
  return { grp, face: [x, mid], head: [x, top + headH / 2] };
}

/** a pocket of bone marrow: a bone rim with its lamellae round a pale marrow space (ground) → { grp, box } */
function boneMarrow(p, { x, y, w, h }) {
  const grp = F.g(p, { class: 'wt-marrow' });
  const bone = F.tone('ecm', 'context');
  F.solid(grp, F.rrect(x + w / 2, y + h / 2, w, h, 22), { lit: bone.lit, sh: bone.sh }, { size: Math.min(w, h), line: bone.line, lw: 1.2 });
  F.el('path', { d: F.rrect(x + w / 2, y + h / 2, w - 22, h - 22, 14), fill: F.mix(F.tone('rbc', 'faint').wash, INK.paper, 0.55), stroke: bone.line, 'stroke-width': 1, class: 'fk-ground' }, grp);
  for (let i = 0; i < 2; i++) F.el('path', { d: F.rrect(x + w / 2, y + h / 2, w - 8 - i * 6, h - 8 - i * 6, 19 - i * 2), fill: 'none', stroke: F.mix(bone.line, bone.lit, 0.6), 'stroke-width': 0.7 }, grp);
  return { grp, box: { x: x + 11, y: y + 11, w: w - 22, h: h - 22 } };
}

/** a word on a paper pill with its signal chip at the left ("Licensed", "Help"): a change named where
 *  it happens. → { grp, w, h } */
function wordChip(p, { x, y, word, sign = 1 }) {
  const grp = F.g(p, { class: 'wt-chip' });
  const tmp = F.text(grp, 0, 0, word, 'fk-caps');
  let tw = word.length * 9;
  try { tw = tmp.getBBox().width || tw; } catch { /* not rendered */ }
  tmp.remove();
  const w = tw + 34, h = 24;
  F.el('rect', { x, y: y - h / 2, width: w, height: h, rx: h / 2, fill: INK.paper, stroke: sign > 0 ? ROLE.go.line : ROLE.brake.line, 'stroke-width': 1.2, 'data-fk-ground': '' }, grp);
  F.chip(grp, { x: x + 12, y, r: 7, sign, state: 'on' });
  F.caps(grp, x + 24, y + 4.2, word, { fill: sign > 0 ? ROLE.go.text : ROLE.brake.text });
  return { grp, w, h };
}

/**
 * ribbon(p, { x, y, w, h, narrow }) — "Who's working": five equal zones of stretched time, three
 * overlapping bands told apart by line style and named on the bands, and a playhead.
 * → { grp, X, bands: { key: { on, off } }, zones: [{ on, off }], head, place(u) → transform }
 */
function ribbon(p, { x, y, w, h, narrow }) {
  const grp = F.g(p, { class: 'wt-ribbon' });
  F.caps(grp, x, y + 12, 'Who’s working', { fill: INK.type2 });
  F.note(grp, narrow ? x + w : x, narrow ? y + 12 : y + 32, 'Time, stretched', narrow ? { anchor: 'end' } : {});
  const lx = narrow ? x : x + 136, lw = narrow ? w : w - 136;
  const top = y + (narrow ? 24 : 4), bot = y + h - (narrow ? 38 : 30);
  const zw = lw / 5;
  const X = (u) => lx + (u / 5) * lw, Y = (v) => bot - v * (bot - top - 4);
  for (let i = 0; i < 5; i++) F.el('rect', { x: lx + i * zw, y: top, width: zw - 2, height: bot - top, fill: i % 2 ? F.mix(INK.plate, INK.paper, 0.6) : INK.paper, class: 'fk-ground', 'data-fk-ground': '' }, grp);
  const zones = ZONES.map((z, i) => {
    const ls = narrow ? ZONES2[i] : [z];
    const mk = (cls, fill) => F.lines(grp, lx + i * zw + zw / 2 - 1, bot + 18, ls, cls, { anchor: 'middle', fill, lh: 15 });
    return { off: mk('fk-gloss', INK.type2), on: mk('fk-zone is-on', INK.type) };
  });
  const ink = { innate: 'var(--chart-2)', t: F.tone('cd8').line, ab: ROLE.ab.line };
  const bands = {};
  for (const k of ['innate', 't', 'ab']) {
    const B = BANDS[k];
    const pts = Array.from({ length: 121 }, (_, i) => { const u = (i / 120) * 5; return [X(u), Y(bandAt(B.pts, u))]; });
    const area = F.polyD([[X(0), bot], ...pts, [X(5), bot]], true), line = F.polyD(pts);
    const mk = (on) => {
      const g = F.g(grp);
      F.el('path', { d: area, style: `fill:${ink[k]}`, opacity: on ? 0.16 : 0.06, class: 'fk-ground', 'data-fk-ground': '' }, g);
      F.el('path', { d: line, fill: 'none', style: `stroke:${ink[k]}`, 'stroke-width': on ? 2.4 : 1.3, opacity: on ? 1 : 0.5, ...(B.dash ? { 'stroke-dasharray': B.dash } : {}) }, g);
      return g;
    };
    bands[k] = { off: mk(false), on: mk(true) };
  }
  // the names, on the bands: above each band's line where it is the topmost, in a gap between playheads
  for (const k of ['innate', 't', 'ab']) {
    const B = BANDS[k], u = B.lab;
    const yy = Y(bandAt(B.pts, u)) - 7;
    const cls = narrow ? 'fk-gloss' : 'fk-name';
    bands[k].onLab = F.text(grp, X(u), yy, B.name, cls, { anchor: 'middle', fill: k === 'innate' ? 'var(--chart-2)' : ink[k] });
    bands[k].offLab = F.text(grp, X(u), yy, B.name, 'fk-gloss', { anchor: 'middle', fill: INK.type3 });
    bands[k].on.append(bands[k].onLab); bands[k].off.append(bands[k].offLab);
  }
  const head = F.g(grp, { class: 'wt-playhead' });
  F.el('line', { x1: 0, y1: top - 2, x2: 0, y2: bot, stroke: INK.type, 'stroke-width': 1.6 }, head);
  F.el('path', { d: F.polyD([[-6, top - 9], [6, top - 9], [0, top - 2]], true), fill: INK.type }, head);
  const place = (u) => `translate(${fx(X(u))} 0)`;
  return { grp, X, Y, bands, zones, head, place };
}

const CSS = `
[data-figure="${ID}"] .wt-fact { flex-basis: 100%; margin: 0; font: 600 var(--text-xs, 13px)/1.45 var(--font-ui); color: var(--ink); }
[data-figure="${ID}"] .wt-fact[hidden], [data-figure="${ID}"] .wt-closing[hidden], [data-figure="${ID}"] .wt-hint[hidden] { display: none; }
[data-figure="${ID}"] .wt-closing {
  flex-basis: 100%; margin: 0; padding: 0.7rem 0.9rem; border-radius: var(--r-md, 10px);
  background: var(--paper-2); color: var(--ink-2); font: 500 var(--text-xs, 13px)/1.5 var(--font-ui);
  box-shadow: inset 3px 0 0 var(--accent);
}
[data-figure="${ID}"] .wt-closing b { color: var(--ink); font-weight: 650; }
[data-figure="${ID}"] .wt-hint { font: 500 var(--text-xs, 13px)/1.4 var(--font-ui); color: var(--ink-3); }
[data-figure="${ID}"] .wt-card-ch { margin-top: 0.35rem; color: var(--ink-3); font-size: 0.875em; }
[data-figure="${ID}"] .wt-fades { transition: opacity 0.2s ease-out; }
[data-figure="${ID}"] .wt-fades.is-off { opacity: 0; }
@media (prefers-reduced-motion: reduce) { [data-figure="${ID}"] .wt-fades { transition: none; } }
[data-figure="${ID}"].wt-narrow .fig__hud .fig-tag-caps { white-space: normal; max-width: 9.5rem; text-align: right; line-height: 1.35; }
`;

// ================================================================== the figure
export default async function mount(fig, ctx) {
  const { gsap } = ctx;
  if (!document.getElementById(`${ID}-css`)) document.head.append(ctx.h('style', { id: `${ID}-css`, text: CSS }));

  ctx.tag('Illustrative · timings vary by pathogen', 'top-right');
  const clock = ctx.ui.clock({ value: HUD[0], corner: 'top-left' });

  let E = null;          // what draw() made: actors, labels, loupes, the ribbon
  let stepper = null;
  let contacts = false;
  let unlocked = false;
  let st = null;
  const stepNow = () => (stepper ? stepper.index : 0);
  const stateNow = () => stepNow() + 1;

  // ---------------------------------------------------------------- names and the "Who did what" card
  const card = ctx.ui.infoCard({ placement: 'below', empty: null, closable: true });
  const names = F.namer(ctx, {
    onChange(rec) {
      // an open card takes the place of the stage's own labels
      for (const n of E?.fades || []) n.classList.toggle('is-off', !!rec);
      if (!(rec && names.pinned && unlocked && stepNow() === 7 && rec.who)) return;
      const W0 = WHO[rec.who];
      card.show({ kicker: 'Who did what', title: W0.name, body: `<p>${W0.does}</p><p class="wt-card-ch">${W0.ch}</p>` });
    },
  });

  // ---------------------------------------------------------------- draw (one layout)
  function draw(root, L) {
    const G = geom(L.name);
    const e = { G, actors: {}, labels: {}, lp: {} };
    fig.classList.toggle('wt-narrow', !G.wide);
    const R = G.cellR, A = G.air;
    const back = F.g(root, { class: 'wt-back' });
    const places = F.g(root, { class: 'wt-places' });
    const mid = F.g(root, { class: 'wt-mid' });
    const front = F.g(root, { class: 'wt-front' });
    const ribG = F.g(root, { class: 'wt-rib' });
    const labs = F.g(root, { class: 'wt-labs wt-fades' });
    const loupes = F.g(root, { class: 'wt-loupes wt-fades' });
    e.root = root;

    // ---- places: the airway (lumen, tissue), the vessels, the node, the bone marrow
    const ax0 = G.wide ? A.x0 : L.x0, ax1 = G.wide ? A.x1 : L.x1;
    F.el('rect', { x: ax0, y: A.lum[0], width: ax1 - ax0, height: A.y - A.lum[0], fill: INK.paper, class: 'fk-ground', 'data-fk-ground': '' }, back);
    const tisFill = F.mix(F.tone('healthy', 'faint').wash, INK.plate, 0.35);
    F.el('rect', { x: ax0, y: A.y, width: ax1 - ax0, height: A.tis[1] - A.y, fill: tisFill, class: 'fk-ground', 'data-fk-ground': '' }, back);
    const infl = F.el('rect', { x: ax0, y: A.y, width: ax1 - ax0, height: A.tis[1] - A.y, fill: F.mix(F.tone('macrophage', 'faint').wash, tisFill, 0.35), class: 'fk-ground', 'data-fk-ground': '' }, back);
    // the node first (its spots feed the vessels), the vessels drawn under it
    const vesG = F.g(places), nodeG = F.g(places);
    const N = { ...G.node, ...F.lymphNode(nodeG, { ...G.node, emph: 'context' }) };
    const nodeSub = F.g(nodeG);
    F.lymphNode(nodeSub, { ...G.node, emph: 'subject' });
    const lymphC = curve([...G.lymph.from, N.rim(G.lymph.toDeg)]);
    const bloodC = curve(G.blood.ctrl);
    // efferent lymph: from the hilum to the blood vessel's near wall
    const [hx, hy] = N.hilum;
    const bt = nearestT(bloodC, [hx, hy]);
    const [bx, by, bdeg] = bloodC.at(bt);
    const [wx, wy] = F.polar(bx, by, G.blood.w / 2 - 2, Math.atan2(hy - by, hx - bx) / F.D2R);
    void bdeg;
    const effC = curve(G.wide ? [[hx - 4, hy - 8], [hx + 8, hy + 30], [wx, wy - 26], [wx, wy]] : [[hx + 8, hy], [hx - 14, hy + 10], [wx + 8, wy - 6], [wx, wy]]);
    const V = { lymph: lymphC, blood: bloodC, eff: effC };
    vesselAlong(vesG, { c: bloodC, w: G.blood.w, kind: 'blood', rbc: G.blood.rbc });
    vesselAlong(vesG, { c: lymphC, w: G.lymph.w, kind: 'lymph', valves: G.lymph.valves, blind: true });
    vesselAlong(vesG, { c: effC, w: G.effW, kind: 'lymph', valves: [0.5] });
    const marrowG = F.g(places);
    const M = boneMarrow(marrowG, G.marrow);
    void M;
    const S = spots(G, N, V);
    e.S = S; e.V = V; e.N = N;
    // spots that depend on the dendritic cell's place in the node
    S.h1Dock = F.polar(S.dcN[0], S.dcN[1], R.dcN + R.tN + 3, -150);
    S.k0Dock = F.polar(S.dcN[0], S.dcN[1], R.dcN + R.tN + 3, -24);
    S.h2 = F.polar(S.b0[0], S.b0[1], R.b + R.tN + 3, G.wide ? 42 : 125);
    S.apex1 = S.apex(1); S.apex3 = S.apex(3);
    // paths
    const along = (c, t0, t1, n = 6) => Array.from({ length: n + 1 }, (_, i) => c.at(t0 + ((t1 - t0) * i) / n).slice(0, 2));
    const PATHS = {
      dcPath: [S.dcT, ...along(lymphC, 0.02, 0.5, 5)],
      nkPath: [S.nkFrom, ...(G.wide ? [[S.nk[0] - 10, 520], [S.nk[0], S.nk[1] + 60]] : [[S.nkFrom[0] + 40, S.nkFrom[1] - 30], [S.nk[0], S.nk[1] + 40]]), S.nk],
      k1Path: [S.k1Eff, ...along(effC, 0.75, 1, 2), ...along(bloodC, bt + 0.02, G.wide ? 0.8 : 0.97, 5), ...(G.wide ? [[S.k1Dock[0] + 10, 560], [S.k1Dock[0], S.k1Dock[1] + 80]] : [[S.k1Dock[0] - 80, S.k1Dock[1] + 70]]), S.k1Dock],
      k2Path: [S.k2Blood, ...along(bloodC, G.wide ? 0.32 : 0.38, G.wide ? 0.9 : 0.98, 5), ...(G.wide ? [[S.k2Pass[0] + 30, 520]] : [[S.k2Pass[0] + 10, S.k2Pass[1] + 50]]), S.k2Pass],
      k3Path: [S.k3Blood, ...along(bloodC, G.wide ? 0.52 : 0.64, G.wide ? 0.74 : 0.86, 4), S.k3Up],
    };
    e.PATHS = PATHS;

    // ---- actors
    const actor = (key, home, looks, layer = mid, nm = null) => {
      if (G.skip?.includes(key)) return null;
      const o = F.g(layer, { class: 'wt-o' });   // hidden while a loupe covers it (contacts on)
      const w = F.g(o, { class: `wt-a wt-${key}` });
      const a = { key, o, w, home, looks: {}, obj: {} };
      a.alpha = isAlphaRow(PLAN[key]);
      const used = new Set(PLAN[key].map((s) => (s == null || typeof s === 'number' ? null : Array.isArray(s) ? s[0] : s)).filter(Boolean));
      for (const [lk, fn] of Object.entries(looks)) {
        if (!a.alpha && !used.has(lk)) continue;
        const lg = F.g(w);
        a.obj[lk] = fn(lg, home[0], home[1]);
        a.looks[lk] = lg;
      }
      if (nm) names.add(w, nm);
      e.actors[key] = a;
      return a;
    };
    const whoGloss = (key, map) => () => map[lookAt(key, stateNow())] ?? Object.values(map)[0];

    // airway lining
    A.xs.forEach((x, i) => {
      const key = `c${i}`;
      const looks = {
        h: (p) => F.healthyCell(p, { x, y: A.y, r: A.r, sides: 6, seed: 3 + i, mhc: 6, emph: 'context' }),
        hs: (p) => F.healthyCell(p, { x, y: A.y, r: A.r, sides: 6, seed: 3 + i, mhc: 6, emph: 'subject' }),
        hf: (p) => F.healthyCell(p, { x, y: A.y, r: A.r, sides: 6, seed: 3 + i, mhc: 6, emph: 'faint' }),
        i: (p) => F.healthyCell(p, { x, y: A.y, r: A.r, sides: 6, seed: 3 + i, mhc: 6, state: 'infected', emph: 'subject' }),
        ic: (p) => F.healthyCell(p, { x, y: A.y, r: A.r, sides: 6, seed: 3 + i, mhc: 6, state: 'infected', emph: 'context' }),
        if: (p) => F.healthyCell(p, { x, y: A.y, r: A.r, sides: 6, seed: 3 + i, mhc: 6, state: 'infected', emph: 'faint' }),
        nk: (p) => {
          const c = F.healthyCell(p, { x, y: A.y, r: A.r, sides: 6, seed: 3 + i, mhc: 2, state: 'infected', emph: 'subject' });
          for (const deg of [30, 150, 210]) { const [px, py, ang] = c.edge(deg, 0.4); F.stressPin(p, { x: px, y: py, ang, len: Math.max(3.5, A.r * 0.18), r: Math.max(2, A.r * 0.1) }); }
          return c;
        },
        a: (p) => F.healthyCell(p, { x, y: A.y, r: A.r, sides: 6, seed: 3 + i, state: 'apoptotic', emph: 'subject' }),
        af: (p) => F.healthyCell(p, { x, y: A.y, r: A.r, sides: 6, seed: 3 + i, state: 'apoptotic', emph: 'context' }),
        pl: (p) => {
          const c = F.healthyCell(p, { x, y: A.y, r: A.r, sides: 6, seed: 3 + i, mhc: 4, state: 'infected', emph: 'subject' });
          for (const deg of [90, 35, 145, -25]) { const [px, py, ang] = c.edge(deg, 0.4); F.pdl1Pin(p, { x: px, y: py, ang, len: Math.max(4, A.r * 0.2), r: Math.max(2.2, A.r * 0.1) }); }
          return c;
        },
      };
      actor(key, [x, A.y], looks, mid, { kind: 'lining', who: 'lining', name: () => (/^(i|ic|if|nk|pl)$/.test(lookAt(key, stateNow())) ? 'Infected lining cell' : /^a/.test(lookAt(key, stateNow())) ? 'Dying lining cell' : 'Airway lining cell'), gloss: whoGloss(key, LINING_GLOSS), fill: F.tone('healthy').text });
    });
    (A.edge || []).forEach((x, i) => actor(`e${i}`, [x, A.y], {
      h: (p) => F.healthyCell(p, { x, y: A.y, r: A.r, sides: 6, seed: 9 + i, mhc: 6, emph: 'context' }),
      hf: (p) => F.healthyCell(p, { x, y: A.y, r: A.r, sides: 6, seed: 9 + i, mhc: 6, emph: 'faint' }),
    }, mid, { kind: 'lining', who: 'lining', name: 'Airway lining cell', gloss: LINING_GLOSS.h, fill: F.tone('healthy').text }));
    e.actors.inflamed = { key: 'inflamed', w: infl, home: [0, 0], looks: {}, obj: {}, alpha: true };

    // virions
    const vir = (p, x, y, emph, coat = false) => {
      const v = F.virus(p, { x, y, r: R.vir, emph });
      if (coat) for (const ang of [-70, 20, 110, 200]) { const [px, py] = F.polar(x, y, R.vir + 6, ang); F.yPin(p, { x: px, y: py, ang, size: Math.max(5.5, R.vir * 0.8), variant: 'antibody' }); }
      return v;
    };
    const virLooks = { v: (p, x, y) => vir(p, x, y, 'subject'), vc: (p, x, y) => vir(p, x, y, 'context'), vf: (p, x, y) => vir(p, x, y, 'faint'), coat: (p, x, y) => vir(p, x, y, 'subject', true) };
    const virName = { kind: 'virus', name: 'Virus', gloss: () => (stateNow() === 6 ? 'Coated by antibodies, it can no longer enter cells.' : 'Free virus: it enters cells and copies itself inside them.'), fill: ROLE.virus.text, pad: 8 };
    actor('l1', S.apex(2), virLooks, front, virName);
    for (const k of ['l2', 'l3', 'f1', 'f2', 'f3']) actor(k, S.lum(...G.lumAt[k]), virLooks, front, virName);
    actor('t1', S.t1, virLooks, front, virName);
    actor('t2', S.t2, virLooks, front, virName);
    const fol = N.follicles[0];
    actor('folV', [fol.x, fol.y], {
      v: (p) => { for (const [u, v] of [[-0.3, -0.25], [0.32, 0.12], [-0.05, 0.42]]) F.virus(p, { x: fol.x + u * fol.r, y: fol.y + v * fol.r, r: R.vir * 0.85, emph: 'subject' }); },
      vc: (p) => { for (const [u, v] of [[-0.3, -0.25], [0.32, 0.12]]) F.virus(p, { x: fol.x + u * fol.r, y: fol.y + v * fol.r, r: R.vir * 0.85, emph: 'context' }); },
    }, front, { kind: 'virus', name: 'Virus in a B-cell follicle', gloss: 'Free virus drained with the lymph to the node.', fill: ROLE.virus.text });

    // the alarm: interferons from the infected cells, cytokines from the sentinels
    const [u1, u2, u3] = [A.xs[1], A.xs[2], A.xs[3]], ry = A.y, rr = A.r;
    const ifnPts = [[(u1 + u2) / 2, ry + rr * 1.3], [(u2 + u3) / 2, ry + rr * 1.4], [u2, ry + rr * 1.95], [(u1 + u2) / 2 - 4, ry - rr * 1.5], [(u2 + u3) / 2 + 4, ry - rr * 1.75], [u1 - rr * 0.7, ry + rr * 2.0], [u3 + rr * 0.7, ry + rr * 2.1]];
    e.ifnPts = ifnPts;
    actor('ifn', [0, 0], {
      s: (p) => ifnPts.forEach(([x, y], k) => {
        const g = F.g(p);
        ifn1(g, { x, y, r: G.wide ? 6 : 5, ang: 20 + k * 25 });
        names.add(g, { kind: 'ifn', name: 'Type I interferon', gloss: 'The antiviral alarm: neighboring cells resist the virus.', fill: F.tone('healthy').text, pad: 6 });
      }),
    }, front, null);
    const cyto = (p, c, from, n, rad, emph = 'subject', a0 = -20, span = 300) => {
      const g = F.g(p, emph === 'subject' ? {} : { opacity: F.EMPH.faint });
      for (let k = 0; k < n; k++) { const [x, y] = F.polar(c[0], c[1], rad + (k % 2) * 9, a0 + k * (span / n)); F.cytokine(g, { x, y, r: G.wide ? 2.8 : 2.4, from }); }
    };
    // cytokines are named by their senders' cards (a ring of dots would cover its cell's hit area)
    actor('cytoM', [0, 0], { s: (p) => cyto(p, S.mac, 'macrophage', 9, R.mac + 12) }, front, null);
    actor('cytoD', [0, 0], { s: (p) => cyto(p, S.dcT, 'dc', 5, R.dc * 2 + 6, 'subject', G.wide ? -20 : -80, G.wide ? 300 : 150) }, front, null);

    // the innate cells
    const macLooks = {
      s: (p, x, y) => F.macrophage(p, { x, y, r: R.mac, emph: 'subject' }),
      c: (p, x, y) => F.macrophage(p, { x, y, r: R.mac, emph: 'context' }),
      f: (p, x, y) => F.macrophage(p, { x, y, r: R.mac, emph: 'faint' }),
      eat: (p, x, y) => F.macrophage(p, { x, y, r: R.mac, emph: 'subject', engulfed: true }),
    };
    actor('mac', S.mac, macLooks, mid, { kind: 'mac', who: 'mac', name: 'Macrophage', gloss: () => ({ 2: 'Senses the virus and releases cytokines (the dots), which call in more immune cells.', 6: 'Its Fc receptors grip antibody-coated virus.', 7: 'Clears the dead cells.' }[stateNow()] || 'A resident sentinel in the tissue.'), fill: F.tone('macrophage').text });
    const mv = F.polar(S.mac[0], S.mac[1], R.mac + R.vir + 3, -38);
    e.macVirAt = mv;
    actor('macVir', mv, { _: (p, x, y) => vir(p, x, y, 'subject', true) }, front, null);
    actor('dc', S.dcT, {
      imm: (p, x, y) => F.dendritic(p, { x, y, r: R.dc, arms: 5, state: 'immature', emph: 'subject', seed: 2 }),
      mat: (p, x, y) => F.dendritic(p, { x, y, r: G.wide ? 12 : 9, arms: 5, state: 'mature', emph: 'subject', seed: 2 }),
      n: (p, x, y) => F.dendritic(p, { x, y, r: R.dcN, arms: 6, state: 'mature', pins: true, emph: 'subject', seed: 4 }),
      nc: (p, x, y) => F.dendritic(p, { x, y, r: R.dcN, arms: 6, state: 'mature', emph: 'context', seed: 4 }),
    }, mid, { kind: 'dc', name: 'Dendritic cell', gloss: () => ({ 2: 'Senses the virus in the tissue and releases cytokines (the dots).', 3: 'Matured by the alarm, it carries viral proteins to the node.', 4: 'Shows viral peptides on MHC class I and II, with B7.', 5: 'Its job done, it dies in the node within days.' }[stateNow()] || 'A scout: it samples the tissue.'), fill: F.tone('dc').text });
    actor('dc2', S.dc2, { c: (p, x, y) => F.dendritic(p, { x, y, r: R.dc, arms: 5, state: 'immature', emph: 'context', seed: 6 }) }, mid, { kind: 'dc', who: 'dc', name: 'Dendritic cell', gloss: 'A fresh one samples the tissue.', fill: F.tone('dc').text });
    actor('nk', S.nk, {
      s: (p, x, y) => F.nkCell(p, { x, y, r: R.nk, emph: 'subject' }),
      f: (p, x, y) => F.nkCell(p, { x, y, r: R.nk, emph: 'faint' }),
    }, mid, { kind: 'nk', who: 'nk', name: 'NK cell', gloss: () => (stateNow() === 3 ? 'Innate, with no T-cell receptor: it kills cells with less MHC I or stress signals.' : 'An innate killer, no T-cell receptor.'), fill: F.tone('nk').text });
    const gp = [S.nk[0], S.nk[1] - R.nk + 1];
    actor('gran', gp, { _: (p, x, y) => F.granule(p, { x, y, r: G.wide ? 6 : 5, docked: true, dir: -1 }) }, front, null);

    // the node: places, residents and the rare matching cells
    e.actors.nodeSub = { key: 'nodeSub', w: nodeSub, home: [0, 0], looks: {}, obj: {}, alpha: true };
    e.actors.marrow = { key: 'marrow', w: marrowG, home: [0, 0], looks: {}, obj: {}, alpha: true };
    // resting T cells: under every player, each named on its own (a group's hit pad would cover the node)
    const resO = F.g(places, { class: 'wt-o' });
    const resG = F.g(resO, { class: 'wt-a wt-res' });
    for (const [u, v, k] of G.res) {
      const c = F.tCell(resG, { x: N.cx + u * N.rx, y: N.cy + v * N.ry, r: R.res, kind: k, state: 'naive', emph: 'faint' });
      names.add(c.grp, { kind: 'resident', name: k === 'cd4' ? 'Naive helper T cell' : 'Naive killer T cell', gloss: 'Resting, with its own receptor; most never meet their target.', fill: F.tone(k).text });
    }
    e.actors.res = { key: 'res', o: resO, w: resG, home: [0, 0], looks: {}, obj: {}, alpha: true };
    const tN = R.tN;
    actor('h1', S.h1Rest, {
      naive: (p, x, y) => F.tCell(p, { x, y, r: R.res, kind: 'cd4', state: 'naive', emph: 'faint' }),
      act: (p, x, y) => F.tCell(p, { x, y, r: tN, kind: 'cd4', state: 'activated', polarity: 30 }),
    }, mid, { kind: 'helper', name: 'Helper T cell', gloss: () => (stateNow() === 4 ? 'Its receptor fits a viral peptide on MHC class II. It licenses the dendritic cell.' : 'A naive helper T cell: its receptor will fit a viral peptide.'), fill: F.tone('cd4').text });
    actor('k0', S.k0Rest, {
      naive: (p, x, y) => F.tCell(p, { x, y, r: R.res, kind: 'cd8', state: 'naive', emph: 'faint' }),
      act: (p, x, y) => F.tCell(p, { x, y, r: tN, kind: 'cd8', state: 'activated', polarity: 156 }),
    }, mid, { kind: 'killer', name: 'Killer T cell', gloss: () => (stateNow() === 4 ? 'Its receptor fits a viral peptide on MHC class I: both signals, so it activates.' : 'A naive killer T cell: its receptor will fit a viral peptide.'), fill: F.tone('cd8').text });
    // the recognition rings of step 4 (on the dendritic cell, and on the B cell)
    const ring4 = F.g(front, { class: 'wt-a wt-rings4' });
    const ch1 = F.polar(S.dcN[0], S.dcN[1], R.dcN + 1, -150), ck0 = F.polar(S.dcN[0], S.dcN[1], R.dcN + 1, -24), cb = F.polar(S.b0[0], S.b0[1], R.b + 1, G.wide ? 42 : 125);
    F.recognition(ring4, { x: ch1[0], y: ch1[1], r: 7, line: 'cd4', ang: -150 + 90 });
    F.recognition(ring4, { x: ck0[0], y: ck0[1], r: 7, line: 'cd8', ang: -60 });
    F.recognition(ring4, { x: cb[0], y: cb[1], r: 6.5, line: 'cd4', ang: G.wide ? -40 : 200 });
    e.actors.rings4 = { key: 'rings4', w: ring4, home: [0, 0], looks: {}, obj: {}, alpha: true };
    e.contact4 = ch1;
    const bLooks = {
      rest: (p, x, y) => F.bCell(p, { x, y, r: R.b, emph: 'faint' }),
      bound: (p, x, y) => { const b = F.bCell(p, { x, y, r: R.b, emph: 'subject' }); const tip = b.at.pins[6] || [x - R.b, y - R.b]; const [vx, vy] = F.polar(tip[0], tip[1], R.vir * 0.8, Math.atan2(tip[1] - y, tip[0] - x) / F.D2R); F.virus(p, { x: vx, y: vy, r: R.vir * 0.8, emph: 'subject' }); return b; },
      act: (p, x, y) => F.bCell(p, { x, y, r: R.b * 0.9, state: 'activated', polarity: 200, emph: 'subject' }),
      actc: (p, x, y) => F.bCell(p, { x, y, r: R.b * 0.9, state: 'activated', polarity: 200, emph: 'context' }),
      mem: (p, x, y) => F.bCell(p, { x, y, r: R.mem, state: 'memory', emph: 'subject' }),
    };
    const bName = { kind: 'bcell', who: 'bcell', name: () => (stateNow() === 8 ? 'Memory B cell' : 'B cell'), gloss: () => ({ 4: 'Its receptors bound the whole virus; it shows viral peptides on MHC class II.', 5: 'Helped, it divides; some copies become plasma cells.', 8: 'More than the clone began with: a faster response next time.' }[stateNow()] || 'A B cell in a follicle, its receptors antibodies.'), fill: F.tone('bCell').text };
    // b0's looks move with it, so they are drawn at its home and the actor moves by spots
    actor('b0', S.b0, bLooks, mid, bName);
    actor('bCopy', S.bCopy, bLooks, mid, bName);
    actor('h2', S.h2, { s: (p, x, y) => F.tCell(p, { x, y, r: tN, kind: 'cd4', state: 'activated', polarity: (G.wide ? 42 : 125) + 180 }) }, mid, { kind: 'helper', name: 'Helper T cell', gloss: 'Same clone: it reads viral peptide on the B cell’s MHC class II and helps it.', fill: F.tone('cd4').text });
    // the clone (step 5): 19 copies round the T zone; 4 survive the die-off as memory
    const cl = [];
    cl.push([0, 0]);
    for (let k = 0; k < 6; k++) cl.push(F.polar(0, 0, R.clone * 2.25, k * 60 + 10));
    for (let k = 0; k < 12; k++) cl.push(F.polar(0, 0, R.clone * 4.4, k * 30 + 25));
    const keep = new Set([0, 3, 9, 15]), keepHelper = 9;
    const cq = F.rng(11);
    const cKind = (k) => (k === keepHelper || k % 3 === 2 ? 'cd4' : 'cd8');
    const clonePos = cl.map(([u, v]) => [S.clone[0] + u + (cq() - 0.5) * 3, S.clone[1] + v + (cq() - 0.5) * 3, cq() * 360]);
    actor('cloneDie', S.clone, {
      s: (p) => clonePos.forEach(([x, y, pol], k) => { if (!keep.has(k)) F.tCell(p, { x, y, r: R.clone, kind: cKind(k), state: 'activated', polarity: pol, emph: 'subject' }); }),
      c: (p) => clonePos.forEach(([x, y, pol], k) => { if (!keep.has(k)) F.tCell(p, { x, y, r: R.clone, kind: cKind(k), state: 'activated', polarity: pol, emph: 'context' }); }),
    }, mid, { kind: 'clone', name: 'Copies of the matching T cells', gloss: () => (stateNow() === 5 ? 'Thousands of copies of each, all with the same receptor.' : 'Killer and helper copies; most die once the virus is gone.'), fill: F.tone('cd8').text });
    actor('frags', S.clone, {
      c: (p) => clonePos.forEach(([x, y], k) => { if (!keep.has(k)) F.apoptoticBody(p, { x, y, r: R.clone * 0.62, entity: cKind(k), seed: k, emph: 'context' }); }),
    }, mid, { kind: 'clone', name: 'Dying T cells', gloss: 'No virus, no signal: most expanded T cells die by apoptosis.', fill: F.tone('cd8').text });
    const keepLooks = (kind) => ({
      s: (p) => clonePos.forEach(([x, y, pol], k) => { if (keep.has(k) && (k === keepHelper) === (kind === 'cd4')) F.tCell(p, { x, y, r: R.clone, kind, state: 'activated', polarity: pol, emph: 'subject' }); }),
      c: (p) => clonePos.forEach(([x, y, pol], k) => { if (keep.has(k) && (k === keepHelper) === (kind === 'cd4')) F.tCell(p, { x, y, r: R.clone, kind, state: 'activated', polarity: pol, emph: 'context' }); }),
      mem: (p) => clonePos.forEach(([x, y], k) => { if (keep.has(k) && (k === keepHelper) === (kind === 'cd4')) F.tCell(p, { x, y, r: R.mem, kind, state: 'memory', emph: 'subject' }); }),
    });
    actor('keepK', S.clone, keepLooks('cd8'), mid, { kind: 'killerNode', who: 'killerNode', name: () => (stateNow() === 8 ? 'Memory killer T cells' : 'Killer T cells'), gloss: () => (stateNow() === 8 ? 'More than the clone began with: a response within days next time.' : 'Copies of the matching killer T cell.'), fill: F.tone('cd8').text });
    actor('keepH', S.clone, keepLooks('cd4'), mid, { kind: 'helper', who: 'helper', name: () => (stateNow() === 8 ? 'Memory helper T cell' : 'Helper T cell'), gloss: () => (stateNow() === 8 ? 'A copy of the helper, kept as memory.' : 'A copy of the matching helper T cell.'), fill: F.tone('cd4').text });
    const pLooks = (ang) => ({
      s: (p, x, y) => F.plasmaCell(p, { x, y, r: R.plasma, ang, secreting: true, emph: 'subject' }),
      c: (p, x, y) => F.plasmaCell(p, { x, y, r: R.plasma, ang, secreting: false, emph: 'context' }),
      dead: (p, x, y) => F.apoptoticBody(p, { x, y, r: R.plasma * 0.6, entity: 'bCell', seed: 5, emph: 'context' }),
    });
    const pName = { kind: 'plasma', name: 'Plasma cell', gloss: () => (stateNow() === 7 ? 'Most plasma cells die after the infection.' : 'A B cell turned antibody factory: the first antibodies.'), fill: F.tone('bCell').text };
    actor('p1', S.p1, pLooks(200), mid, pName);
    actor('p2', S.p2, pLooks(-20), mid, pName);
    actor('lp', S.lp, { s: (p, x, y) => F.plasmaCell(p, { x, y, r: R.plasma * 1.3, ang: 200, secreting: true, emph: 'subject' }) }, front, { kind: 'plasma', who: 'plasma', name: 'Long-lived plasma cell', gloss: 'In the bone marrow, it keeps antibodies in the blood for years.', fill: F.tone('bCell').text });
    // antibodies in the blood
    actor('abBlood', [0, 0], {
      s: (p) => { for (const t of G.bloodAt.ab) { const [x, y, deg] = bloodC.at(t); F.yPin(p, { x, y, ang: deg + 90 * (t > 0.5 ? 1 : -1), size: G.wide ? 7 : 6, variant: 'antibody' }); } },
      c: (p) => { const g = F.g(p, { opacity: F.EMPH.context }); for (const t of G.bloodAt.ab) { const [x, y, deg] = bloodC.at(t); F.yPin(g, { x, y, ang: deg + 90 * (t > 0.5 ? 1 : -1), size: G.wide ? 7 : 6, variant: 'antibody' }); } },
    }, front, { kind: 'antibody', who: 'antibody', name: 'Antibodies', gloss: () => (stateNow() === 8 ? 'A raised, steady level in the blood for years.' : 'Made by plasma cells, carried by the blood.'), fill: ROLE.ab.text, pad: 8 });

    // the killers that leave for the airway
    const kLooks = (extra = {}) => ({
      eff: (p, x, y) => F.tCell(p, { x, y, r: R.t * 0.55, kind: 'cd8', state: 'activated', polarity: 90, emph: 'subject' }),
      blood: (p, x, y) => F.tCell(p, { x, y, r: R.t * 0.62, kind: 'cd8', state: 'activated', polarity: G.wide ? 180 : -90, emph: 'subject' }),
      ...extra,
    });
    const kName = (key) => ({ kind: 'killer', who: 'killer', name: () => (stateNow() === 8 ? 'Memory killer T cell' : 'Killer T cell'), gloss: () => ({ 5: 'Leaves the node in the lymph, then travels in the blood.', 6: key === 'k1' ? 'Its receptor found viral peptide on the infected cell’s MHC class I: it kills it.' : key === 'k2' ? 'The lining cell’s MHC class I shows only self: it passes on.' : 'Arriving from the blood.', 7: key === 'k1' ? 'Its receptor finds viral peptide on the last infected cell, but PD-1 bound by PD-L1 brakes it: the attack stays in proportion.' : 'No virus, no signal: it dies by apoptosis.', 8: 'Stays in the airway as memory.' }[stateNow()] || 'A killer T cell.'), fill: F.tone('cd8').text });
    actor('k1', S.k1Dock, kLooks({
      dock: (p, x, y) => F.tCell(p, { x, y, r: R.t, kind: 'cd8', state: 'activated', polarity: -90, granules: true }),
      brake: (p, x, y) => {
        const c = F.tCell(p, { x, y, r: R.t, kind: 'cd8', state: 'activated', polarity: -90, granules: true });
        const [px, py, ang] = c.edge(-90, 0);
        F.pd1Pin(p, { x: px, y: py, ang, len: Math.max(3.5, R.t * 0.24), r: Math.max(2, R.t * 0.12) });
        F.chip(p, { x: px + R.t * 0.9 + 6, y: py + 4, r: G.wide ? 8 : 7, sign: -1, state: 'on' });
        return c;
      },
      mem: (p, x, y) => F.tCell(p, { x, y, r: R.mem, kind: 'cd8', state: 'memory' }),
    }), front, kName('k1'));
    actor('k2', S.k2Pass, kLooks({
      pass: (p, x, y) => F.tCell(p, { x, y, r: R.t, kind: 'cd8', state: 'activated', polarity: 0, granules: true }),
      dead: (p, x, y) => F.apoptoticBody(p, { x, y, r: R.t * 0.6, entity: 'cd8', seed: 3, emph: 'context' }),
    }), front, kName('k2'));
    actor('k3', S.k3Up, kLooks({
      up: (p, x, y) => F.tCell(p, { x, y, r: R.t, kind: 'cd8', state: 'activated', polarity: -100, granules: true }),
      dead: (p, x, y) => F.apoptoticBody(p, { x, y, r: R.t * 0.6, entity: 'cd8', seed: 7, emph: 'context' }),
    }), front, kName('k3'));
    // the docked killer's recognition ring (step 6)
    const ring6 = F.g(front, { class: 'wt-a wt-ring6' });
    const c6 = [S.k1Dock[0], A.y + A.r];
    F.recognition(ring6, { x: c6[0], y: c6[1], r: 6.5, line: 'cd8', ang: 0 });
    e.actors.ring6 = { key: 'ring6', w: ring6, home: [0, 0], looks: {}, obj: {}, alpha: true };
    e.contact6 = c6;
    e.contact7 = [S.k1Brake[0], A.y + A.r];
    actor('mt2', S.mt2, { mem: (p, x, y) => F.tCell(p, { x, y, r: R.mem, kind: 'cd8', state: 'memory' }) }, front, { kind: 'killer', who: 'killer', name: 'Memory killer T cell', gloss: 'Stays in the airway as memory.', fill: F.tone('cd8').text });

    // ---- the labels
    drawLabels(e, labs);
    // ---- the loupes (contacts on)
    drawLoupes(e, loupes);
    // ---- the ribbon
    e.rib = ribbon(ribG, G.ribbon);
    e.fades = [labs, loupes];
    return e;
  }

  // the look an actor shows in state s (0..8), and the look it keeps (unseen) while it is not shown:
  // the last one it showed, else its first. A hidden actor's look depends only on the state, so its
  // name's hit pad does too.
  function lookAt(key, s) { const v = PLAN[key]?.[s]; return v == null ? null : Array.isArray(v) ? v[0] || null : v; }
  function canon(key, s) {
    for (let k = s; k >= 0; k--) { const v = lookAt(key, k); if (v) return v; }
    for (let k = s + 1; k < 9; k++) { const v = lookAt(key, k); if (v) return v; }
    return null;
  }

  // ---------------------------------------------------------------- labels
  /** where each label sits, per layout: [x, y, anchor] (stage units) */
  function labelPos(G, S, N, V) {
    const A = G.air, M = G.marrow;
    const lymMid = V.lymph.at(0.55), ke = V.eff.at(0.5);
    const L = N.cx - N.rx - 12, f0 = N.follicles[0];
    if (G.name === 'desktop') {
      const b3 = V.blood.at(0.3), ab5 = V.blood.at(0.6), ab8 = V.blood.at(0.2);
      return {
        pAir: [40, 84], pLym: [lymMid[0] - 26, lymMid[1] - 34], pNode: [N.cx + 20, 88], pBlood: [1084, b3[1] - G.blood.w / 2 - 10], pMarrow: [M.x + 4, M.y - 10],
        virus1: [170, 92], inf1: [480, 218],
        ifn2: [480, 206], mac2: [40, 536], dc2: [214, 386], infl2: [200, 606],
        nk3: [480, 240], tgt3: [480, 146], killed3: [40, 300], dc3: [560, 346], free3: [780, 132, 'end'],
        dc4: [N.cx - 30, N.cy + 120], h4: [L, N.cy - 30, 'end'], k4: [N.cx + 40, N.cy - 70], b4: [L, N.cy - N.ry + 50, 'end'], lic4: [S.dcN[0] - 120, S.dcN[1] + 44], lic4c: [S.dcN[0] + 46, S.dcN[1] + 70], help4: [S.b0[0] + 40, S.b0[1] - 4],
        copies5: [L, N.cy + 60, 'end'], plasma5: [L, N.cy + 180, 'end'], eff5: [ke[0] - 22, ke[1] + 30, 'end'], ab5: [ab5[0] - 20, ab5[1] - 34],
        kill6: [480, 252], inf6: [480, 140], pass6: [40, 330], ab6: [480, 92], mac6: [40, 536], mac6c: [40, 536],
        die7: [L, N.cy + 60, 'end'], die7c: [N.cx + 150, N.cy - 46, 'end'], brake7: [480, 250], clear7: [40, 536],
        memA8: [200, 404], memN8: [L, N.cy + 60, 'end'], memB8: [L, N.cy - N.ry + 50, 'end'], lp8: [M.x + M.w + 14, M.y + 30], ab8: [ab8[0] - 20, ab8[1] - 36, 'end'],
      };
    }
    if (G.name === 'tablet') {
      const LL = 56;
      return {
        pAir: [16, 88], pLym: [530, 420, 'end'], pNode: [N.cx, 414, 'middle'], pBlood: [LL - 8, 418], pMarrow: [M.x + 4, M.y - 8],
        virus1: [152, 106], inf1: [330, 290],
        ifn2: [330, 92], mac2: [LL, 290], dc2: [400, 290], infl2: [250, 396],
        nk3: [420, 290], tgt3: [300, 92], killed3: [LL, 290], dc3: [532, 360, 'end'], free3: [LL, 470],
        dc4: [300, 660], h4: [LL, 520], k4: [380, 530], b4: [LL, 440], lic4: [170, 604], help4: [S.b0[0] + 28, S.b0[1] - 4],
        copies5: [300, 712], plasma5: [LL, 712], eff5: [LL, 652],
        kill6: [330, 290], inf6: [330, 92], pass6: [LL, 290], ab6: [120, 92], mac6: [180, 342], mac6c: [180, 342],
        die7: [300, 712], brake7: [400, 292], clear7: [180, 342],
        memA8: [300, 300], memN8: [462, 650], memB8: [LL, 440], lp8: [M.x + M.w + 12, 730], ab8: [LL, 486],
      };
    }
    return {
      pAir: [12, 82], pLym: [292, 310, 'end'], pNode: [166, 407, 'middle'], pBlood: [38, 407], pMarrow: [M.x + 4, M.y - 8],
      virus1: [92, 104], inf1: [120, 262],
      ifn2: [186, 84], mac2: [40, 262], dc2: [186, 374], infl2: [12, 244],
      nk3: [196, 262], tgt3: [96, 82], killed3: [40, 262], dc3: [280, 340, 'end'], free3: [140, 520],
      h4: [40, 676], k4: [228, 524], b4: [40, 390], lic4: [126, 590], help4: [206, 440],
      copies5: [176, 668], plasma5: [40, 668], eff5: [40, 722],
      kill6: [176, 262], inf6: [168, 82], pass6: [40, 262], ab6: [70, 84], mac6: [128, 340], mac6c: [128, 340],
      die7: [150, 690], brake7: [176, 262], clear7: [112, 334],
      memA8: [100, 270], memN8: [84, 512], memB8: [40, 444], lp8: [136, 700], ab8: [44, 470],
    };
  }

  function drawLabels(e, labs) {
    const { G, S, N, V } = e;
    const A = G.air, R = G.cellR, W = G.wide;
    const lt = (k) => F.tone(k).text;
    const pos = labelPos(G, S, N, V);
    const ex = (c, deg, out = 0) => F.polar(c[0], c[1], out, deg);
    const cellTop = (i) => [A.xs[i], A.y - A.r - 2];
    const cellBot = (i) => [A.xs[i], A.y + A.r - 2];
    const f0 = N.follicles[0];
    // text, colour and target of every label (its place comes from labelPos)
    const DEF = {
      pAir: { caps: 'Airway' }, pLym: { caps: 'Lymph' }, pNode: { caps: 'Lymph node' }, pBlood: { caps: 'Blood' }, pMarrow: { caps: 'Bone marrow' },
      virus1: { name: 'Virus', fill: ROLE.virus.text, to: ex(S.lum(...G.lumAt.l2), W ? -40 : 0, R.vir + 2) },
      inf1: { name: 'Infected lining cell', gloss: ['the virus copies itself inside'], fill: lt('healthy'), to: W ? ex([A.xs[2], A.y], 30, A.r) : cellBot(2) },
      ifn2: { name: 'Interferons', gloss: ['the antiviral alarm'], fill: lt('healthy'), to: W ? e.ifnPts[6] : e.ifnPts[4] },
      mac2: { name: 'Macrophage', gloss: ['senses the virus,', 'releases cytokines'], fill: lt('macrophage'), to: ex(S.mac, W ? 110 : -90, R.mac + 2) },
      dc2: { name: 'Dendritic cell', gloss: ['senses the virus'], fill: lt('dc'), to: ex(S.dcT, W ? 150 : 90, R.dc * 1.3) },
      infl2: { caps: 'Inflamed', fill: lt('macrophage') },
      nk3: { name: 'NK cell', gloss: ['no T-cell receptor'], fill: lt('nk'), to: ex(S.nk, W ? 20 : 60, R.nk + 2) },
      tgt3: { name: 'Less MHC I, stress signals', fill: lt('healthy'), to: cellTop(3) },
      killed3: { name: 'Killed', gloss: ['by an NK cell'], fill: INK.type2, to: cellBot(1) },
      dc3: { name: 'Dendritic cell', gloss: ['matured, carries', 'viral proteins'], fill: lt('dc'), to: ex(S.dcL, W ? 90 : 180, W ? 14 : 11) },
      free3: { name: 'Free virus', gloss: ['drained to a', 'B-cell follicle'], fill: ROLE.virus.text, to: [f0.x - f0.r * 0.3, f0.y + f0.r * 0.1] },
      dc4: { name: 'Dendritic cell', gloss: ['shows viral peptides'], fill: lt('dc'), to: ex(S.dcN, 100, R.dcN * 1.3) },
      h4: { name: 'Helper T cell', gloss: ['reads MHC II'], fill: lt('cd4'), to: ex(S.h1Dock, W ? 180 : G.name === 'compact' ? 160 : 200, R.tN + 2) },
      k4: { name: 'Killer T cell', gloss: ['reads MHC I'], fill: lt('cd8'), to: ex(S.k0Dock, W || G.name === 'compact' ? 0 : 80, R.tN + 2) },
      b4: { name: 'B cell', gloss: G.name === 'compact' ? ['bound', 'the virus'] : ['bound the virus'], fill: lt('bCell'), to: ex(S.b0, 200, R.b + 2), from: G.name === 'compact' ? [94, 413] : null },
      lic4: { chip: 'Licensed', gloss: ['primes killers', 'more strongly'], fill: lt('dc') },
      lic4c: { chip: 'Licensed', gloss: ['primes killers', 'more strongly'], fill: lt('dc') },
      help4: { chip: 'Help' },
      copies5: { name: 'Thousands of copies', gloss: ['of each matching cell'], fill: lt('cd8'), to: ex(S.clone, W ? 180 : 100, R.clone * 5.2) },
      plasma5: { name: 'Plasma cells', gloss: ['the first antibodies'], fill: lt('bCell'), to: ex(S.p1, W ? 180 : 120, R.plasma + 2) },
      eff5: { name: 'Efferent lymph → blood', gloss: ['killer T cells leave'], fill: lt('lymph'), to: G.name === 'compact' ? ex(S.k2Blood, 0, R.t * 0.62 + 2) : ex(S.k1Eff, W ? 180 : 90, R.t * 0.6 + 2) },
      ab5: { name: 'Antibodies', fill: ROLE.ab.text, to: W ? ex(V.blood.at(0.6), -90, 8) : ex(V.blood.at(0.3), 0, 8) },
      kill6: { name: 'Killer T cells', gloss: ['arrived by the blood'], fill: lt('cd8'), to: ex(S.k1Dock, 20, R.t + 2) },
      inf6: { name: 'Infected: being killed', gloss: G.name === 'compact' ? ['its MHC I shows', 'viral peptide'] : ['its MHC I shows viral peptide'], fill: lt('healthy'), to: cellTop(2) },
      pass6: { name: 'Healthy: passed', gloss: G.name === 'compact' ? ['its MHC I shows', 'only self'] : ['its MHC I shows only self'], fill: lt('healthy'), to: ex([A.xs[0], A.y], G.name === 'compact' ? 132 : 125, A.r) },
      ab6: { name: 'Antibodies', gloss: ['coat free virus'], fill: ROLE.ab.text, to: W ? ex(S.lum(...G.lumAt.f3), 0, R.vir + 10) : ex(S.lum(...G.lumAt.f1), -90, R.vir + 10) },
      mac6: { name: 'Macrophage', gloss: ['takes coated virus', 'by antibody tails'], fill: lt('macrophage'), to: ex(S.mac, W ? 110 : 90, R.mac + 2) },
      mac6c: { name: 'Fc · Fc receptor', gloss: ['the macrophage grips the', 'antibodies’ tails; some', 'antibody drugs use it'], fill: lt('macrophage'), to: e.macVirAt },
      die7: { name: 'Most expanded T cells die', gloss: ['no virus, no signal'], fill: lt('cd8'), to: ex(S.clone, W ? 180 : 100, R.clone * 5) },
      die7c: { name: 'Most expanded T cells die', gloss: ['no virus, no signal'], fill: lt('cd8'), to: ex(S.clone, -90, R.clone * 5) },
      brake7: { name: 'PD-1 brake', gloss: ['keeps the attack', 'in proportion'], fill: ROLE.brake.text, to: ex(S.k1Brake, W ? 20 : 120, R.t + 2) },
      clear7: { name: 'Macrophage', gloss: ['clears the dead cells'], fill: lt('macrophage'), to: ex(S.mac, W ? 110 : 90, R.mac + 2) },
      memA8: { name: 'Memory T cells', gloss: ['stay in the airway'], fill: lt('cd8'), to: [ex(S.mt2, 90, R.mem + 4), ex(S.k1Mem, W ? 160 : 120, R.mem + 4)] },
      memN8: { name: 'Memory T cells', gloss: ['more than the clone', 'began with'], fill: lt('cd8'), to: ex(S.clone, W ? 180 : 100, R.clone * 5) },
      memB8: { name: 'Memory B cells', fill: lt('bCell'), to: ex(S.b0Act, 200, R.mem + 4) },
      lp8: { name: 'Long-lived plasma cell', gloss: [G.name === 'compact' ? 'antibodies for years' : 'in the bone marrow'], fill: lt('bCell'), to: ex(S.lp, 0, R.plasma * 1.3 + 2) },
      ab8: { name: 'Antibodies', gloss: ['a steady level'], fill: ROLE.ab.text, to: W ? ex(V.blood.at(0.2), -90, 8) : ex(V.blood.at(0.7), 0, 8) },
    };
    for (const [key, o] of Object.entries(DEF)) {
      const pp = pos[key];
      if (!pp) continue;
      const [x, y, anchor] = pp;
      const g = F.g(labs, { class: `wt-l wt-l-${key}` });
      if (o.caps) F.caps(g, x, y, o.caps, { fill: o.fill || INK.type2, anchor: anchor || null });
      else if (o.chip) {
        const c = wordChip(g, { x, y, word: o.chip });
        if (o.gloss) F.lines(g, x + 4, y + c.h / 2 + 16, o.gloss, 'fk-gloss', { fill: o.fill || INK.type2 });
      } else F.label(g, { x, y, name: o.name, gloss: o.gloss || [], anchor: anchor || 'start', fill: o.fill || INK.type, to: o.to || null, from: o.from || null });
      e.labels[key] = g;
    }
  }

  // ---------------------------------------------------------------- the loupes (contacts on)
  function drawLoupes(e, layer) {
    const { G } = e;
    const W = G.wide;
    const lt = (k) => F.tone(k).text;
    const mk = (i, from, top, bottom, build) => {
      const Q = G.loupe[i], s = Q.s, Rr = Q.r;
      const g = F.g(layer, { class: `wt-lp wt-lp${i}` });
      const lp = F.loupe(g, { cx: Q.cx, cy: Q.cy, r: Rr, from: { x: from[0], y: from[1], r: 13 }, k: 1, layout: G.name });
      const I = lp.inner, th = SYN.th * s;
      // the T cell's membrane: its outer face at fT (local units), or its middle at -r · yT
      const yT = Q.fT != null ? Q.fT + th / 2 : -Rr * (Q.yT ?? 0.3), yTf = yT + th / 2, yCf = yTf + SYN.gap * s, yC = yCf + th / 2;
      F.el('rect', { x: -Rr, y: -Rr, width: 2 * Rr, height: Rr + yT, fill: F.tone(top[0]).wash, class: 'fk-ground' }, I);
      F.el('rect', { x: -Rr, y: yC, width: 2 * Rr, height: Rr - yC, fill: F.tone(bottom[0]).wash, class: 'fk-ground' }, I);
      F.membrane(I, -Rr, Rr, yT, th, F.membraneTone(top[0], 'subject'));
      F.membrane(I, -Rr, Rr, yC, th, F.membraneTone(bottom[0], 'subject'));
      F.caps(g, Q.cx, Q.cy - Rr + 28, top[1], { anchor: 'middle', fill: lt(top[0]) });
      F.caps(g, Q.cx, Q.cy + Rr - 18, bottom[1], { anchor: 'middle', fill: lt(bottom[0]) });
      build({ g, I, lp, Q, s, yT, yTf, yCf, yC, th, Rr, yG: Q.cy + yC + 22 });
      e.lp[i] = g;
      F.setAlpha(g, 0);
      g._v = 0;
    };
    // a drug's one line: beside the loupe on wide stages (a label with a leader), inside it on narrow ones
    const drugLine = (g, Q, lines, to, side) => {
      if (W) F.label(g, { x: side < 0 ? Q.cx - Q.r - 14 : Q.cx + Q.r + 14, y: Q.cy + Q.r - 52, anchor: side < 0 ? 'end' : 'start', name: lines[0], gloss: lines.slice(1), fill: INK.type2, to });
      else F.lines(g, Q.cx, Q.drugY, [lines[0] + ' ' + lines[1], lines[2]], 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
    };
    // step 4: the helper on the dendritic cell. Signals 1 and 2 go into the helper (their "+" above its
    // membrane); CD40L–CD40 signals into the dendritic cell and licenses it (its "+" below the
    // dendritic cell's membrane). Each pair's name sits under the dendritic cell, below that chip's row.
    mk(4, e.contact4, ['cd4', 'Helper T cell'], ['dc', 'Dendritic cell'], ({ g, I, Q, s, yT, yTf, yCf, yC, th }) => {
      const xs = Q.cols, cr = W ? 9 : 8, cg = W ? 5 : 4;
      const t = F.tcr(I, { x: xs[0], y: yTf, s, dir: 1, labels: false });
      const m2 = F.mhc2(I, { x: xs[0], y: yCf, s, dir: -1, peptide: 'foreign', labels: false });
      F.cd4(I, { beside: m2, y: yTf, s, dir: 1, labels: false });
      F.cd28(I, { x: xs[1], y: yTf, s, dir: 1, labels: false });
      F.b7(I, { x: xs[1], y: yCf, s, dir: -1, labels: false });
      cd40Pair(I, { x: xs[2], yT: yTf, yA: yCf, s });
      const pk = m2.at.groove || t.at.tip;
      F.recognition(I, { x: pk[0], y: pk[1], r: 3.2 * s, line: 'cd4', chip: false });
      const yUp = yT - th / 2 - cg - cr, yDn = yC + th / 2 + cg + cr;
      F.chip(I, { x: xs[0], y: yUp, r: cr, sign: 1, state: 'on' });
      F.chip(I, { x: xs[1], y: yUp, r: cr, sign: 1, state: 'on' });
      F.chip(I, { x: xs[2], y: yDn, r: cr, sign: 1, state: 'on' });
      const yN = Q.cy + yUp - cr - 7;
      F.caps(g, Q.cx + xs[0], yN, 'Signal 1', { anchor: 'middle', fill: lt('cd4') });
      F.caps(g, Q.cx + xs[1], yN, 'Signal 2', { anchor: 'middle', fill: ROLE.cd28.text });
      F.caps(g, Q.cx + xs[2], yN, 'Licensing', { anchor: 'middle', fill: lt('dc') });
      const yG = Q.cy + yDn + cr + 15;
      F.text(g, Q.cx + xs[0], yG, 'TCR · MHC II', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
      F.text(g, Q.cx + xs[1], yG, 'CD28 · B7', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
      F.text(g, Q.cx + xs[2], yG, 'CD40L · CD40', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
      if (!W) Q.drugY = yG + 20;
      if (G.name === 'tablet') F.label(g, { x: 16, y: Q.cy + 30, name: 'Anti-CTLA-4', gloss: ['blocks CTLA-4, CD28’s', 'rival for B7 · Chapter 8'], fill: INK.type2, to: [Q.cx + xs[1] - 2.6 * s, Q.cy + yC + 8] });
      else drugLine(g, Q, ['Anti-CTLA-4', 'blocks CTLA-4, CD28’s', 'rival for B7 · Chapter 8'], [Q.cx + xs[1] - 2.6 * s, yG + 14], -1);
    });
    // step 6: the killer's receptor on viral peptide–MHC I, with CD8
    mk(6, e.contact6, ['cd8', 'Killer T cell'], ['healthy', 'Infected cell'], ({ g, I, Q, s, yTf, yCf, yG }) => {
      const m1 = F.mhc1(I, { x: 0, y: yCf, s, dir: -1, peptide: 'foreign', labels: false });
      F.tcr(I, { x: 0, y: yTf, s, dir: 1, labels: false });
      F.cd8(I, { beside: m1, y: yTf, s, dir: 1, labels: false });
      const pk = m1.at.groove;
      F.recognition(I, { x: pk[0], y: pk[1], r: 3.2 * s, line: 'cd8', ang: -30, chipR: W ? 9 : 8 });
      const sx = Q.r * 0.64;
      F.mhc1(I, { x: sx, y: yCf, s, dir: -1, peptide: 'self', labels: false, emph: 'context' });
      F.mhc1(I, { x: -sx - 0.5 * s, y: yCf, s, dir: -1, peptide: 'self', labels: false, emph: 'context' });
      F.text(g, Q.cx, yG, 'TCR · MHC I', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
      F.text(g, Q.cx, yG + 16, 'viral peptide', 'fk-gloss', { anchor: 'middle', fill: ROLE.virus.text });
      F.text(g, Q.cx - sx, yG, 'self', 'fk-gloss', { anchor: 'middle', fill: INK.type3 });
      F.text(g, Q.cx + sx, yG, 'self', 'fk-gloss', { anchor: 'middle', fill: INK.type3 });
    });
    // step 7: the killer on the last infected cell. Its receptor still reads viral peptide on MHC I ("+"),
    // and PD-1 bound by PD-L1 sends the brake's "−" into the T cell
    mk(7, e.contact7, ['cd8', 'Killer T cell'], ['healthy', 'Infected cell'], ({ g, I, Q, s, yT, yTf, yCf, yC, th, yG }) => {
      const [xt, xp] = Q.cols, cr = W ? 10 : 9;
      const m1 = F.mhc1(I, { x: xt, y: yCf, s, dir: -1, peptide: 'foreign', labels: false, emph: 'context' });
      F.tcr(I, { x: xt, y: yTf, s, dir: 1, labels: false, emph: 'context' });
      F.recognition(I, { x: m1.at.groove[0], y: m1.at.groove[1], r: 3.2 * s, line: 'cd8', chip: false });
      F.pdl1(I, { x: xp, y: yCf, s, dir: -1, labels: false });
      F.pd1(I, { x: xp, y: yTf, s, dir: 1, labels: false });
      const yUp = yT - th / 2 - 4 - cr;
      F.chip(I, { x: xt, y: yUp, r: cr - 1, sign: 1, state: 'on' });
      F.chip(I, { x: xp, y: yUp, r: cr, sign: -1, state: 'on' });
      F.text(g, Q.cx + xt, yG, 'TCR · MHC I', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
      F.text(g, Q.cx + xt, yG + 16, 'viral peptide', 'fk-gloss', { anchor: 'middle', fill: ROLE.virus.text });
      F.text(g, Q.cx + xp, yG, 'PD-1 · PD-L1', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
      if (!W) Q.drugY = yG + 36;
      drugLine(g, Q, ['Anti-PD-1 / PD-L1', 'block this pair', '· Chapter 8'], [Q.cx + xp + 1.8 * s, Q.cy + yCf - 2.5 * s], 1);
    });
  }

  // ---------------------------------------------------------------- states
  const resolve = (spot) => (spot == null ? null : Array.isArray(spot) ? spot : E.S[spot]);
  function offsetOf(a, entry) {
    const spot = Array.isArray(entry) ? resolve(entry[1]) : null;
    return spot ? [spot[0] - a.home[0], spot[1] - a.home[1]] : [0, 0];
  }
  function setState(s) {
    for (const [key, row] of Object.entries(PLAN)) {
      const a = E.actors[key];
      if (!a) continue;
      const v = row[s];
      if (a.alpha) { F.setAlpha(a.w, typeof v === 'number' ? v : 0); continue; }
      const lk = lookAt(key, s), ck = canon(key, s);
      for (const [k, lg] of Object.entries(a.looks)) F.setAlpha(lg, k === ck ? 1 : 0);
      F.setAlpha(a.w, lk ? 1 : 0);   // an actor with no look is hidden whole, so its name's hit pad is too
      const [dx, dy] = offsetOf(a, v);
      gsap.set(a.w, { x: dx, y: dy });
    }
    const on = labelSet(s);
    for (const [k, n] of Object.entries(E.labels)) F.setAlpha(n, on.has(k) ? 1 : 0);
    ribbonSet(s);
  }
  function labelSet(s) {
    const set = new Set([...PLACES, ...LABELS[s]]);
    const C = contacts ? CONTACT_LABELS[E.G.name][s] : PLAIN_LABELS[E.G.name]?.[s];
    if (C) { for (const k of C.drop || []) set.delete(k); for (const k of C.add || []) set.add(k); }
    return set;
  }
  function ribbonSet(s) {
    const rb = E.rib;
    rb.head.setAttribute('transform', rb.place(STEP_U[s]));
    F.setAlpha(rb.head, s ? 1 : 0);
    for (const k of Object.keys(BANDS)) { const on = ACTIVE[s].includes(k); F.setAlpha(rb.bands[k].on, on ? 1 : 0); F.setAlpha(rb.bands[k].off, on ? 0 : 1); }
    const z = zoneOf(s);
    rb.zones.forEach((Z, i) => { F.setAlpha(Z.on, i === z ? 1 : 0); F.setAlpha(Z.off, i === z ? 0 : 1); });
  }
  const zoneOf = (s) => (s ? Math.min(4, Math.floor(STEP_U[s])) : -1);

  function reset() { if (E) setState(0); }

  function enterStep(tl, i) {
    if (!E) return;
    const s = i + 1, p = s - 1;
    const fade = (n, v, at, d = F.DUR.fade) => F.fade(tl, n, v, at, d);
    // labels out first, in after the players
    const before = labelSet(p), after = labelSet(s);
    for (const [k, n] of Object.entries(E.labels)) {
      if (before.has(k) && !after.has(k)) fade(n, 0, 0, 0.3);
      if (!before.has(k) && after.has(k)) fade(n, 1, LABEL_AT[s] ?? 1.6, 0.45);
    }
    // the players
    for (const [key, row] of Object.entries(PLAN)) {
      const a = E.actors[key];
      if (!a) continue;
      const v0 = row[p], v1 = row[s];
      const o = (Array.isArray(v1) && v1[2]) || {};
      const at = o.at ?? 0.3;
      if (a.alpha) {
        const a0 = typeof v0 === 'number' ? v0 : 0, a1 = typeof v1 === 'number' ? v1 : 0;
        if (a0 !== a1) fade(a.w, a1, a1 ? ALPHA_AT[key]?.[s] ?? at + 0.2 : at, 0.5);
        continue;
      }
      const l0 = lookAt(key, p), l1 = lookAt(key, s);
      const [x0, y0] = offsetOf(a, v0), [x1, y1] = offsetOf(a, v1);
      const dur = o.dur ?? 1.0;
      const path = o.path ? E.PATHS[o.path] : null;
      const moves = (x0 !== x1 || y0 !== y1) && l1 && (l0 || path);
      if (moves) {
        if (path) tl.to(a.w, { motionPath: { path: path.map(([x, y]) => ({ x: x - a.home[0], y: y - a.home[1] })), curviness: 0.8 }, duration: dur, ease: 'power1.inOut' }, at);
        else tl.to(a.w, { x: x1, y: y1, duration: dur, ease: MOVE }, at);
      } else if (x0 !== x1 || y0 !== y1) tl.set(a.w, { x: x1, y: y1 }, l1 ? at : at + 0.6);
      const c0 = canon(key, p), c1 = canon(key, s);
      const tf = moves && l0 ? at + (o.fade ?? dur * 0.6) : at;
      if (l0 && l1) {
        if (c0 !== c1) { fade(a.looks[c0], 0, tf, 0.45); fade(a.looks[c1], 1, tf + 0.1, 0.5); }
      } else if (l1) {
        // appearing: the right look under the hidden wrapper, then the wrapper fades in
        if (c0 !== c1) { tl.set(a.looks[c0], { autoAlpha: 0 }, tf); tl.set(a.looks[c1], { autoAlpha: 1 }, tf); }
        fade(a.w, 1, tf + 0.05, 0.5);
      } else if (l0) fade(a.w, 0, tf, 0.45);
      else if (c0 !== c1) { tl.set(a.looks[c0], { autoAlpha: 0 }, at); tl.set(a.looks[c1], { autoAlpha: 1 }, at); }
    }
    // the ribbon: the playhead walks to this step's time; the bands in play deepen
    const rb = E.rib;
    if (p === 0) fade(rb.head, 1, 0, 0.3);
    tl.fromTo(rb.head, { attr: { transform: rb.place(STEP_U[p]) } }, { attr: { transform: rb.place(STEP_U[s]) }, duration: 1.2, ease: MOVE }, 0);
    for (const k of Object.keys(BANDS)) {
      const on0 = ACTIVE[p].includes(k), on1 = ACTIVE[s].includes(k);
      if (on0 !== on1) { fade(rb.bands[k].on, on1 ? 1 : 0, 0.5, 0.6); fade(rb.bands[k].off, on1 ? 0 : 1, 0.5, 0.6); }
    }
    const z0 = zoneOf(p), z1 = zoneOf(s);
    if (z0 !== z1) rb.zones.forEach((Z, k) => { if (k === z0) { fade(Z.on, 0, 0.6, 0.3); fade(Z.off, 1, 0.6, 0.3); } if (k === z1) { fade(Z.on, 1, 0.7, 0.3); fade(Z.off, 0, 0.7, 0.3); } });
  }
  // when each state's labels arrive (after its players)
  const LABEL_AT = { 1: 1.0, 2: 1.3, 3: 2.3, 4: 1.8, 5: 1.4, 6: 3.0, 7: 1.6, 8: 1.4 };
  // when a one-look actor arrives, if not with the step's start: after the cells it marks
  const ALPHA_AT = { gran: { 3: 2.0 }, rings4: { 4: 1.6 }, ring6: { 6: 2.8 }, macVir: { 6: 1.0 }, marrow: { 8: 0.4 } };

  // ---------------------------------------------------------------- loupes (outside the timeline)
  let lpTween = null;
  /** the players a shown loupe covers: hidden while it is up (it hides them anyway, and the audit
   *  would read the loupe's type as lying on them) */
  function coverSet(s) {
    const Q = E.G.loupe[s], out = new Set();
    if (!contacts || !Q || !E.lp[s]) return out;
    for (const a of Object.values(E.actors)) {
      if (!a.o) continue;
      const v = PLAN[a.key]?.[s];
      const node = a.alpha ? (v ? a.w : null) : a.looks[lookAt(a.key, s)];
      if (!node) continue;
      let b;
      try { b = node.getBBox(); } catch { continue; }
      const [dx, dy] = a.alpha ? [0, 0] : offsetOf(a, v);
      const corners = [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height], [b.x + b.width / 2, b.y + b.height / 2]];
      if (corners.some(([x, y]) => Math.hypot(x + dx - Q.cx, y + dy - Q.cy) < Q.r + 4)) out.add(a.key);
    }
    return out;
  }
  function syncLoupes(i, animate) {
    lpTween?.kill(); lpTween = null;
    const s = i + 1, cover = coverSet(s);
    for (const a of Object.values(E.actors)) {
      if (!a.o) continue;
      const hide = cover.has(a.key);
      if (!!a.covered !== hide) { a.covered = hide; F.setAlpha(a.o, hide ? 0 : 1); }
    }
    const tw = [];
    for (const [k, g] of Object.entries(E.lp)) {
      const v = contacts && Number(k) === s ? 1 : 0;
      if (g._v === v) continue;
      g._v = v;
      if (!animate || ctx.reducedMotion) F.setAlpha(g, v);
      else tw.push(gsap.to(g, { autoAlpha: v, duration: 0.4, delay: v ? 0.3 : 0, ease: F.EASE.fade, onComplete: () => F.setAlpha(g, v) }));
    }
    if (tw.length) lpTween = gsap.timeline({ onComplete: () => names.sync() }).add(tw, 0);
  }

  // ---------------------------------------------------------------- controls
  const fact = ctx.h('p', { class: 'wt-fact', hidden: true });
  const closing = ctx.h('p', { class: 'wt-closing', hidden: true, html: CLOSING });
  const hint = ctx.h('span', { class: 'wt-hint', text: 'Tap or click any cell to see what it did.', hidden: true });
  function syncControls(i) {
    clock.set(HUD[i] ?? HUD[0]);
    const f = FACTS[i];
    fact.textContent = f || '';
    fact.hidden = !f;
    closing.hidden = i !== 7;
    const exploring = unlocked && i === 7;
    hint.hidden = !exploring;
    if (!exploring && card.isOpen) card.hide();
  }

  // ---------------------------------------------------------------- stage and stepper
  st = await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'Figure 5.5: one virus infection, from the airway to the lymph node and back, over time' },
    draw: (root, L) => { E = draw(root, L); },
    onLayout: () => { names.hide(); stepper?.rebuild(); if (stepper) { syncControls(stepper.index); syncLoupes(stepper.index, false); } names.sync(); },
  });

  stepper = ctx.ui.stepper({
    steps: Array.from({ length: 8 }, (_, i) => ({ enter: (tl) => enterStep(tl, i) })),
    reset,
    defaults: { duration: 0.9, ease: MOVE },
    onChange(i) {
      names.hide();
      syncControls(i);
      syncLoupes(i, true);
      names.syncAfter(stepper);
    },
    onComplete() { unlocked = true; syncControls(stepper ? stepper.index : 7); },
  });

  ctx.ui.button({
    label: 'Replay', icon: 'replay', variant: 'ghost', small: true,
    onClick: () => {
      const i = stepper.index;
      names.hide();
      if (i > 0) { stepper.go(i - 1, { instant: true }); stepper.next(); return; }
      const tl = stepper.timeline;
      const t0 = tl.labels['s0:start'] ?? 0, t1 = tl.labels.s0;
      tl.seek(t0, true);
      if (ctx.reducedMotion) { tl.seek(t1, true); names.sync(); } else gsap.to(tl, { time: t1, duration: t1 - t0, ease: 'none', overwrite: true, onComplete: () => names.sync() });
    },
  });
  ctx.ui.toggle({
    label: 'Show molecular contacts', checked: false,
    onChange: (on) => {
      contacts = on;
      names.hide();
      const i = stepper.index;
      stepper.rebuild();
      syncLoupes(i, true);
      names.sync();
      ctx.announce(on ? (CONTACTS_SAY[i] || 'Molecular contacts on. This step has no labeled contacts.') : 'Molecular contacts hidden.');
    },
  });
  ctx.controls.append(hint);
  ctx.controls.prepend(fact, closing);
  syncControls(0);

  return {
    destroy() { names.hide(); lpTween?.kill(); fact.remove(); closing.remove(); hint.remove(); },
  };
}

/** the curve parameter nearest a point */
function nearestT(c, [x, y]) {
  let best = 0, bd = Infinity;
  for (let i = 0; i <= 200; i++) { const [px, py] = c.at(i / 200); const d = Math.hypot(px - x, py - y); if (d < bd) { bd = d; best = i / 200; } }
  return best;
}
