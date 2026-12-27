// ch05-whole-team · Figure 5.5 "One infection, start to finish", on the Focus kit (assets/js/focus/).
//
// Part I's recap: one airway virus infection in place and time. One route map in every state: the
// airway, cut across (its lumen, its ciliated lining on a basement membrane, the connective tissue under
// it), on the left; its lymph vessel, drawn along its length from a blind start in the tissue, to the
// lymph node, whose T-cell zone is packed with resting T cells; the node's efferent lymph joining the
// blood, which runs back under everything to the airway.
// Tablets and phones stack the map: the airway on top, the lymph down the right to the node, the blood
// up the left. Each player enters at its step and stays, pale, where it last was (the value rule).
//   1 hour 0      virions in the lumen; one lining cell infected
//   2 hours       type I interferon from the infected cells; a macrophage and a dendritic cell sense the
//                 virus and release cytokines; the neighbours infected; the tissue inflamed
//   3 days 1–3    an NK cell docks on an infected cell with less MHC I and stress signals, beside one it
//                 has killed; the dendritic cell, mature, rides the lymph; free virus drains to a follicle
//   4 days 2–5    one helper and one killer docked on the dendritic cell (ring + "+"); "licensed"; a
//                 second helper of the clone gives the virus-bound B cell "help"
//   5 days 4–7    the clones, some cells dividing ("thousands of copies"); plasma cells; killers leave by
//                 the efferent lymph
//   6 a week      killers in the airway pass a healthy cell and dock on an infected one; antibodies coat
//                 free virus; a macrophage takes a coated virion by the antibodies' tails
//   7 weeks 2–3   most expanded T cells die by apoptosis; the airway nearly cleared (no free virus, fresh
//                 lining cells); a killer on one of the last infected cells, its PD-1 bound by PD-L1: "−"
//   8 later       memory T and B cells; a long-lived plasma cell in the bone marrow; steady antibodies
// The immune cells meet the lining from below, where its MHC class I stands: at the feet of its cells,
// through openings in the basement membrane that are drawn only while one is at work there.
// Under the map the "Who's working" ribbon: a stretched time axis (five equal zones), three overlapping,
// illustrative bands named on the bands, and a playhead. "Show molecular contacts" adds one loupe at
// nm scale in steps 4, 6 and 7. Hover, tap or keyboard names any cell (F.namer); after step 8 a tapped
// cell also opens the "Who did what" card under the stage, with a link to the chapter that introduced
// it. Tab starts at the step's subject. Captions are the draft's steps (content/drafts/05-t-cells.md).
// Nothing moves on its own; steps are spring-eased tweens on the stepper's timeline, and reduced motion
// lands on end states.
//
// The players are actors: a wrapper the steps move, holding one look per (state, emphasis) the plan
// gives it, cross-faded between steps. PLAN below is the whole story, one column per state. Cells in
// contact are drawn by the kit's dock(), at the place where they meet; a look drawn away from its
// actor's home is shifted back to it (shifted()), so that the plan's spots stay the only positions.
//
// Drawn here with the kit's parts: airwayCell (a ciliated liningCell with what a step asks of it),
// coatedVirus (a virion in antibodies), zoneCrowd (the T-cell zone's resting cells, as ground), redCells (in the
// blood), signWord (a word beside its signal chip), ribbon (the "Who's working" bands) and realSizes (what is drawn out
// of proportion, with its true size).
import * as F from '../focus/index.js';

const ID = 'ch05-whole-team';
const { INK, ROLE, SYN } = F;
const MOVE = F.EASE.move;
const fx = F.fx;

// ================================================================== content (captions are the draft's)
const HUD = ['Hour 0', 'Hours', 'Days 1–3', 'Days 2–5', 'Days 4–7', 'About a week in', 'Weeks 2–3', 'Months to years'];
const FACTS = {
  0: 'Inside cells: out of antibodies’ reach',
  6: 'As the virus disappears, most expanded T cells die',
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
  hn: 'A fresh lining cell: it replaced one that died.',
  hs: 'Healthy: its MHC class I shows only self peptides, so killer T cells pass it.',
  hf: 'Lines the airway. Its MHC class I shows self peptides.',
  i: 'Infected: the virus copies itself inside, and viral peptides show on its MHC class I.',
  ic: 'Infected: the virus copies itself inside.',
  if: 'Infected: the virus copies itself inside.',
  ik: 'Infected: the virus copies itself inside, and viral peptides show on its MHC class I.',
  nk: 'Infected, with less MHC class I and stress signals: what an NK cell reads.',
  a: 'Dying by apoptosis: shrunken, its nucleus broken up. Macrophages clear the pieces.',
  af: 'Killed by an NK cell: dying by apoptosis.',
  ac: 'Killed by an NK cell: dying by apoptosis.',
  at: 'Killed by a killer T cell: dying by apoptosis.',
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
// on a phone the T cells' name has little room between the playheads of steps 6 and 7: it stands this far off its place, away
// from the one on show (px)
const T_NAME_DX = { 6: 6, 7: -6 };
const bandAt = (pts, u) => {
  for (let i = 1; i < pts.length; i++) {
    if (u <= pts[i][0]) { const [a, b] = [pts[i - 1], pts[i]]; const k = (u - a[0]) / (b[0] - a[0]); const s = k * k * (3 - 2 * k); return a[1] + (b[1] - a[1]) * s; }
  }
  return pts[pts.length - 1][1];
};

// ================================================================== layouts (1 unit = 1 px)
const LAYOUTS = { desktop: { w: 1152, h: 786 }, tablet: { w: 600, h: 884 }, compact: { w: 328, h: 838 } };

/**
 * Each layout's places, its players' spots, and the sizes of what it draws.
 *   air      the airway: the lining's walls (six x for the five named cells c0..c4), its end cells e0, e1 (cut by the
 *            section's edge or the plate's), its free faces (top) and feet (foot), and the section's cut edge: on the
 *            wide map its right side, on the stacked ones its foot
 *   virAt    the virions' places in the lumen (f1in: where f1 comes in, clear of the virions entering cells)
 *   ifn      the interferons; cyto: the arcs [from, to, how many] in which a macrophage's (m) and a dendritic
 *            cell's (d) cytokines drift off
 *   lymph    the lymph vessel's course, wide enough for the dendritic cell that rides in it at t = dc; v: the two
 *            virions carried with it, each its t and px off the middle
 *   blood    the vessel's course, from the node back to the airway (where it stands, cut across level with the node's lower
 *            rim, clear of the strip of sizes). What rides in it (rbc, bloodAt) is placed by x, or
 *            by y where the vessel stands (along: 0 | 1); red: a red cell's radius;
 *            bloodAt.ab: the antibodies that names point at, abSpan: the stretch the rest are strewn over
 *   loupe    s px per nm; fT the upper cell's outer face; cols the pairs' places; rival CTLA-4's; cone its lines
 *            (drawLoupes)
 *   R        the players' radii; copies: how many the clones' crowd shows
 *   pin      the peptide pins (len, r) and the receptors that meet them (tcr, cup); yBlood: the size of an antibody in the blood
 *   tis      spots in the tissue; cupDeg: the side on which the macrophage takes its coated virion
 *   nodeAt   spots in the node, in shares of its radii (dcOld: where the dendritic cell has withdrawn to in step 5);
 *            res: the resting T cells named one by one; bays: the boxes in the T-cell zone where names stand, by when
 *            they do (names: steps 3, 4 and 8; help: step 4; lens4, lens7: with that step's loupe open)
 *   dcLie    the dendritic cell whose processes lie along the lymph vessel: its seed, how many it has
 *   dcSeed   the dendritic cell whose notches face h1Deg and k0Deg, where the helper and the killer dock; h2Deg: the
 *            side of the B cell its helper docks on; preyDeg: the side that holds its virion
 *   skip     players this layout has no room for
 *   sizes    the strip of true sizes: at the foot of the wide map, under the node of the stacked ones, where it gives way to
 *            the names of steps 4, 5, 7 and 8
 *   kPath    the immune cells' ways through the tissue, clear of what stands there: where the killers k1, k2 and k3
 *            leave the blood, the points each passes, and how far k1 dips on its way to its second cell
 */
function geom(name) {
  if (name === 'desktop') {
    return {
      name, wide: true,
      air: { walls: [56, 138, 220, 302, 384, 466], ends: [[-26, 56]], top: 152, foot: 246, cut: [[474, -20], [481, 60], [468, 150], [471, 246], [488, 322], [475, 404], [490, 486], [480, 606]] },
      virAt: { l2: [70, 104], l3: [398, 98], f1: [160, 88], f1in: [160, 88], f2: [66, 106], f3: [430, 98] },
      ifn: [[132, 288], [214, 300], [300, 286], [386, 302], [452, 282]],
      cyto: { m: [[-196, -62, 6], [-14, 34, 3]], d: [[150, 192, 2], [-112, 34, 5]] },
      // the lymph begins as a blind-ended capillary in the tissue, beside the dendritic cell
      lymph: { from: [[410, 428], [482, 404], [566, 358], [660, 308], [744, 276]], w: 52, toDeg: -164, valves: [0.32, 0.75], flaps: [0.125, 0.24], dc: 0.52, v: [[0.7, 0], [0.23, 0]] },
      node: { cx: 962, cy: 314, rx: 172, ry: 214, hilum: 78, follicles: [-152, -110, -68], fr: 0.215 },
      blood: { pts: [[1160, 590], [900, 586], [600, 591], [300, 586], [-8, 589]], w: 44, along: 0, rbc: [44, 164, 206, 338, 384, 508, 612, 716, 752, 878, 1024, 1086], red: 13 },
      effW: 30,
      marrow: { x: 512, y: 430, w: 286, h: 128, sinusoid: 'right', rim: 11 }, lp: [564, 494],
      ribbon: { x: 24, y: 626, w: 1104, h: 122, narrow: false }, clock: [18, 34],
      sizes: { caps: [24, 772], y: 768, at: [172, 372, 578, 790] },
      loupe: { 4: { cx: 630, cy: 405, r: 160, s: 4.6, fT: -48.5, cols: [-86, -7, 79], rival: 39, capT: 42, cone: [[-128, -42], [118, 22]] }, 6: { cx: 640, cy: 404, r: 146, s: 5.2, fT: -38.7, cone: [[-8, -148], [22, -165]] }, 7: { cx: 640, cy: 410, r: 146, s: 5.2, fT: -38.7, cols: [-46, 54], cone: [[36, -130], [60, -152]] } },
      R: { mac: 42, dc: 31, dcL: 21.6, dcN: 46, nk: 29, t: 25, tN: 25, mem: 18, b: 23, plasma: 23, lp: 29, clone: 10.8, res: 10, crowd: 6, vir: 10.5, tBlood: 15, eff: 13 }, copies: 25,
      pin: { len: 6.5, r: 3.7, tcr: 7.5, cup: 4.5 }, yBlood: 4.6,
      tis: { mac: [104, 432], dcT: [332, 390], t1: [294, 360], t2: [148, 395], nkAfter: [230, 514], k1Mem: [312, 322], k3Up: [368, 502], mt2: [186, 308], dc2: [372, 502] }, cupDeg: -10,
      res: [[-0.62, 0.42, 'cd8'], [0.8, -0.26, 'cd4'], [0.34, -0.3, 'cd8'], [0.74, 0.2, 'cd8'], [-0.7, -0.08, 'cd4'], [0.16, -0.56, 'cd8'], [0.64, -0.37, 'cd4']],
      nodeAt: { dcN: [-0.13, 0.08], h1Rest: [-0.58, 0.2], k0Rest: [0.46, 0.02], clone: [0.25, 0.42], p1: [-0.5, 0.57], p2: [-0.3, 0.78] }, dcOld: [-0.37, -0.09], bays: { names: [[846, 412, 948, 466], [958, 434, 1050, 472]], help: [[1000, 210, 1048, 224]], lens4: [[1020, 284, 1112, 328]], lens7: [[884, 280, 1062, 306]] },
      dcSeed: 16, dcLie: [58, 5], h1Deg: -163, k0Deg: 53, h2Deg: 58, preyDeg: -166, bOff: [6, 7],
      bloodAt: { k2: 804, k3: 556, nk: 300, ab: [656, 952], abSpan: [10, 1140] },
      kPath: { leave: [296, 176, 380], nk: [[272, 500], [292, 380]], k1: [[299, 500], [278, 380]], k2: [[172, 500], [222, 430], [214, 350], [152, 312]], dip: 14 },
    };
  }
  if (name === 'tablet') {
    return {
      name, wide: false,
      air: { walls: [85, 171, 257, 343, 429, 515], ends: [[-1, 85], [515, 601]], top: 160, foot: 252, cut: [[624, 420], [520, 428], [400, 418], [270, 430], [140, 420], [-24, 428]] },
      virAt: { l2: [150, 112], l3: [450, 108], f1: [208, 112], f1in: [96, 114], f2: [70, 116], f3: [560, 110] },
      ifn: [[176, 292], [262, 304], [346, 290], [430, 304], [512, 292]],
      cyto: { m: [[-158, -66, 5]], d: [[-128, 30, 5]] },
      lymph: { from: [[556, 356], [566, 398], [544, 446]], w: 46, toDeg: -40, valves: [0.43], flaps: [0.17], dc: 0.31, v: [[0.7, 4], [0.86, -4]] },
      node: { cx: 340, cy: 572, rx: 206, ry: 130, hilum: 166, follicles: [-134, -92, -36], fr: 0.26 },
      blood: { pts: [[44, 704], [44, 664], [48, 560], [43, 430], [46, 336]], w: 34, along: 1, rbc: [354, 404, 448, 510, 558, 590, 676], red: 11 },
      effW: 24,
      marrow: { x: 74, y: 700, w: 170, h: 72, sinusoid: false, rim: 9 }, lp: [159, 739],
      ribbon: { x: 16, y: 776, w: 568, h: 100, narrow: true }, clock: [16, 30],
      sizes: { caps: [16, 742], y: 738, at: [140, 260, 376, 496], under: true },
      loupe: { 4: { cx: 318, cy: 254, r: 160, s: 4.6, fT: -48.5, cols: [-86, -7, 79], rival: 39, cone: [[-160, 118], [-40, 70]] }, 6: { cx: 372, cy: 580, r: 136, s: 4.6, fT: -41.2, cone: [[72, -100], [20, -76]] }, 7: { cx: 340, cy: 592, r: 150, s: 4.6, fT: -57, cols: [-46, 54], cone: [[165, -125], [105, -55]] } },
      R: { mac: 38, dc: 27, dcL: 17.6, dcN: 37, nk: 27, t: 24, tN: 23, mem: 16, b: 21, plasma: 21, lp: 24, clone: 10, res: 9.6, crowd: 5.6, vir: 10, tBlood: 13.5, eff: 11.5 }, copies: 23,
      pin: { len: 6.2, r: 3.5, tcr: 7, cup: 4.3 }, yBlood: 4.4,
      tis: { mac: [120, 380], dcT: [468, 366], t1: [432, 346], t2: [160, 356], nkAfter: [408, 384], k1Mem: [470, 318], k3Up: [470, 372], mt2: [196, 316], dc2: [490, 380] }, cupDeg: -28,
      res: [[0.78, 0.2, 'cd4'], [-0.36, -0.44, 'cd8'], [0.66, -0.14, 'cd8'], [0.24, 0.72, 'cd4']],
      nodeAt: { dcN: [0.12, 0.19], h1Rest: [-0.6, 0.24], k0Rest: [0.42, -0.2], clone: [0.44, 0.14], p1: [-0.46, 0.52], p2: [-0.16, 0.76] }, dcOld: [-0.52, -0.1], bays: { names: [[174, 548, 292, 604], [208, 614, 308, 664]] },
      dcSeed: 16, dcLie: [49, 4], h1Deg: -163, k0Deg: 53, h2Deg: 60, preyDeg: -166, bOff: [2, 2],
      skip: ['f2'],
      bloodAt: { k2: 640, k3: 480, nk: 350, ab: [532], abSpan: [344, 696] },
      kPath: { leave: [344, 344, 344], nk: [[64, 318], [200, 322], [330, 318]], k1: [[62, 318], [170, 330], [262, 326]], k2: [[60, 316], [96, 300]], k3: [[62, 318], [210, 326], [424, 318]], dip: 14 },
    };
  }
  // phones: the airway on top, the lymph down the right to the node, the blood up the left back to the
  // airway, the bone marrow under the node
  return {
    name: 'compact', wide: false,
    air: { walls: [14, 74, 134, 194, 254, 314], ends: [[-46, 14], [314, 374]], top: 138, foot: 204, cut: [[350, 368], [286, 375], [214, 365], [140, 376], [60, 366], [-22, 374]] },
    virAt: { l2: [74, 104], l3: [268, 100], f1: [122, 108], f1in: [52, 100], f2: [40, 104], f3: [294, 108] },
    ifn: [[104, 230], [150, 238], [198, 229], [246, 238]],
    cyto: { m: [[16, 40, 1], [146, 214, 4]], d: [[-8, 46, 4], [150, 178, 1]] },
    lymph: { from: [[290, 327], [298, 362], [291, 398]], w: 36, toDeg: -38, valves: [0.45], flaps: [0.167], dc: 0.295, v: [[0.72, 5], [0.87, -5]] },
    node: { cx: 188, cy: 517, rx: 124, ry: 113, hilum: 166, follicles: [-134, -92], fr: 0.27 },
    blood: { pts: [[21, 628], [21, 602], [24, 540], [20, 430], [22, 334]], w: 24, along: 1, rbc: [386, 436, 464, 526, 562], red: 8.2 },
    effW: 17,
    marrow: { x: 107, y: 645, w: 216, h: 82, sinusoid: false, rim: 8 }, lp: [137, 688],
    ribbon: { x: 12, y: 733, w: 304, h: 100, narrow: true }, clock: [12, 26],
    sizes: { caps: [12, 652], y: 674, at: [44, 124, 204, 284], stacked: true },
    loupe: { 4: { cx: 164, cy: 240, r: 152, s: 3.8, fT: -43, cols: [-84, -6, 80], rival: 38, cone: [[-150, 112], [-50, 84]] }, 6: { cx: 188, cy: 588, r: 122, s: 4.0, fT: -35.7, cone: [[15, -78], [-12, -22]] }, 7: { cx: 182, cy: 580, r: 136, s: 4.0, fT: -54.2, cols: [-42, 50], cone: [[165, -100], [190, -145]] } },
    R: { mac: 27, dc: 20, dcL: 13.2, dcN: 28, nk: 20, t: 18, tN: 17.5, mem: 13.5, b: 17, plasma: 17, lp: 20, clone: 7.8, res: 8, crowd: 4.4, vir: 8, tBlood: 9.6, eff: 8.4 }, copies: 22,
    pin: { len: 5, r: 2.9, tcr: 5.6, cup: 3.5 }, yBlood: 3.9,
    tis: { mac: [100, 338], dcT: [205, 336], t1: [178, 311], t2: [138, 322], nkAfter: [240, 240], nkLate: [210, 246], k1Mem: [284, 246], k3Up: [160, 352], mt2: [118, 246], dc2: [232, 342] }, cupDeg: -38,
    skip: ['k3', 'f2'],
    res: [[0.76, -0.14, 'cd4']],
    nodeAt: { dcN: [-0.18, 0.12], h1Rest: [-0.54, 0.34], k0Rest: [0.4, -0.2], clone: [0.46, 0.28], p1: [-0.5, 0.56], p2: [-0.18, 0.74] }, dcOld: [-0.46, -0.16], bays: { names: [[80, 484, 206, 540]], help: [[222, 461, 276, 476]] },
    dcSeed: 16, dcLie: [49, 4], h1Deg: -163, k0Deg: 53, h2Deg: 128, preyDeg: 4, bOff: [2, 2],
    bloodAt: { k2: 587, k3: 480, nk: 345, ab: [410, 612], abSpan: [342, 620] },
    kPath: { leave: [340, 340, 340], nk: [[50, 298], [130, 282]], k1: [[50, 300], [110, 286], [150, 266]], k2: [[36, 284]], dip: 46 },
  };
}

/** named spots, from the places just drawn (N: the node, V: the vessels) */
function spots(G, N, V) {
  const A = G.air, R = G.R, xs = A.xs;
  const nd = ([u, v]) => [N.cx + u * N.rx, N.cy + v * N.ry];
  const at = (c, t) => c.at(t).slice(0, 2);
  const S = { apex: (i) => [xs[i], A.top - R.vir * 1.9], ...G.virAt, ...G.tis };
  for (const [k, uv] of Object.entries(G.nodeAt)) S[k] = nd(uv);
  S.dcOld = nd(G.dcOld);
  const f1 = N.follicles[1];
  S.b0 = [f1.x + G.bOff[0], f1.y + G.bOff[1]];
  S.lp = G.lp;
  S.dcL = at(V.lymph, G.lymph.dc);
  [S.t1L, S.t2L] = G.lymph.v.map(([t, d]) => { const [x, y, deg] = V.lymph.at(t); return F.polar(x, y, d, deg + 90); });
  S.nkLate = S.nkLate || S.nkAfter;
  S.k1Eff = at(V.eff, 0.5);
  S.k2Blood = V.ride(G.bloodAt.k2); S.k3Blood = V.ride(G.bloodAt.k3); S.nkFrom = V.ride(G.bloodAt.nk);
  return S;
}

// ================================================================== the plan: every player in every state
// One row per actor: 9 entries for states 0 (before step 1) to 8. An entry is null (not shown), a look's
// name, [look, spot, opts] (spot: a name in spots() or [x, y]; opts: { at, dur, path, fade }), or a
// number (the opacity of a one-look actor).
const _ = null;
const PLAN = {
  // airway lining: h healthy, hn a fresh one (it replaced a dead cell), hs subject, hf faint, i/ic/if
  // infected, nk the NK cell's target, ik the killer T cell's, pl one of the last infected cells, displaying
  // PD-L1; a, ac, af dying by the NK cell, at by the killer T cell
  // (weeks 2–3: fresh cells have replaced the ones the NK cell killed, which go first and leave a beat
  // before the new ones come in; the one the killer destroyed is dying; one infected cell is left)
  c0: ['h', 'h', 'h', 'h', 'hf', 'hf', 'hs', 'h', 'h'],
  c1: ['h', 'h', 'i', 'a', 'af', 'af', 'ac', ['hn', _, { swap: 0.7 }], 'h'],
  c2: ['h', 'i', 'i', 'ic', 'if', 'if', 'ik', 'at', 'h'],
  c3: ['h', 'h', 'i', 'nk', 'af', 'af', 'ac', ['hn', _, { swap: 0.7 }], 'h'],
  c4: ['h', 'h', 'h', 'h', 'hf', 'hf', 'ic', 'pl', 'h'],
  e0: ['h', 'h', 'h', 'h', 'hf', 'hf', 'h', 'h', 'h'],   // tablets: the lining's two end cells
  e1: ['h', 'h', 'h', 'h', 'hf', 'hf', 'h', 'h', 'h'],
  // the basement membrane: whole, or open where a cell has slipped through to the lining's feet
  bm: ['w', 'w', 'w', 'o3', 'w', 'w', 'o6', 'o7', 'w'],
  inflamed: [0, 0, 1, 1, 0.5, 0.5, 0.5, 0, 0],
  // virions entering (s1–2), then free virus in the lumen, coated by antibodies in s6
  l1: [_, 'v', _, _, _, _, _, _, _],
  l2: [_, 'v', ['v', 'apex1'], _, _, _, _, _, _],
  l3: [_, 'v', ['v', 'apex3'], _, _, _, _, _, _],
  f1: [_, _, ['v', 'f1in'], 'vc', 'vf', 'vf', 'coat', _, _],
  f2: [_, _, _, 'vc', 'vf', 'vf', 'coat', _, _],
  f3: [_, _, _, 'vc', 'vf', 'vf', 'coat', _, _],
  t1: [_, _, 'v', ['vl', 't1L', { dur: 1.6 }], _, _, _, _, _],
  t2: [_, _, 'v', ['vl', 't2L', { dur: 1.4 }], _, _, _, _, _],
  folV: [_, _, _, 'v', _, _, _, _, _],
  ifn: [_, _, 's', _, _, _, _, _, _],
  cytoM: [_, _, 's', _, _, _, _, _, _],
  cytoD: [_, _, 's', _, _, _, _, _, _],
  mac: [_, _, 's', 'c', 'f', 'f', 'take', 'eat', 'f'],
  macVir: [_, _, _, _, _, _, 1, _, _],
  dc: [_, _, 'imm', ['mat', 'dcL', { path: 'dcPath', dur: 2.2, fade: 0.2 }], ['n', 'dcN', { dur: 1.4, fade: 0.9 }], ['nf', 'dcOld'], _, _, _],
  dc2: [_, _, _, _, _, _, _, _, 'f'],
  nk: [['', 'nkFrom'], ['', 'nkFrom'], ['', 'nkFrom'], ['s', 'nk', { path: 'nkPath', dur: 1.8 }], ['f', 'nkAfter'], ['f', 'nkAfter'], ['f', 'nkAfter'], ['f', 'nkLate'], ['f', 'nkLate']],
  // the node: residents (faint) and the rare matching cells
  nodeSub: [0, 0, 0, 0, 1, 1, 0, 1, 1],
  // (the crowd of the T-cell zone where names stand in steps 3, 4 and 8, and where "Help" does in step 4)
  bayC: [1, 1, 1, 0, 0, 1, 1, 1, 0], bayS: [1, 1, 1, 0, 0, 1, 1, 1, 0], helpS: [1, 1, 1, 1, 0, 1, 1, 1, 1],
  res: [1, 1, 1, 1, 1, 1, 1, 1, 1],
  h1: ['naive', 'naive', 'naive', 'naive', ['act', 'h1Dock', { dur: 1.1 }], _, _, _, _],
  k0: ['naive', 'naive', 'naive', 'naive', ['act', 'k0Dock', { dur: 1.1, at: 0.5 }], _, _, _, _],
  rings4: [0, 0, 0, 0, 1, 0, 0, 0, 0],
  ringB: [0, 0, 0, 0, 1, 0, 0, 0, 0],
  b0: ['rest', 'rest', 'rest', 'rest', 'bound', ['act', 'b0Act'], ['actc', 'b0Act'], ['actc', 'b0Act'], ['mem', 'b0Act']],
  bCopy: [_, _, _, _, _, 'act', 'actc', 'actc', 'mem'],
  h2: [_, _, _, _, 's', _, _, _, _],
  cloneDie: [_, _, _, _, _, 's', 'c', _, _],
  frags: [_, _, _, _, _, _, _, 's', _],
  keepK: [_, _, _, _, _, 's', 'c', 's', 'mem'],
  keepH: [_, _, _, _, _, 's', 'c', 's', 'mem'],
  p1: [_, _, _, _, _, 's', 'c', 'c', _],
  p2: [_, _, _, _, _, 's', 'c', 'dead', _],
  marrow: [0, 0, 0, 0, 0, 0, 0, 0, 1],
  lp: [_, _, _, _, _, _, _, _, 's'],
  abBlood: [_, _, _, _, _, 's', 'c', 'c', 's'],
  // the killers that leave the node and reach the airway
  k1: [_, _, _, _, _, ['eff', 'k1Eff'], ['dock', 'k1Dock', { path: 'k1Path', dur: 2.6, fade: 1.6 }], ['brake', 'k1Brake', { path: 'k1Path2', dur: 1.1, fade: 0.4 }], ['mem', 'k1Mem', { dur: 1.0, fade: 0.3 }]],
  k2: [_, _, _, _, _, ['blood', 'k2Blood'], ['pass', 'k2Pass', { path: 'k2Path', dur: 2.4, fade: 1.6 }], ['dead', 'k2Pass'], _],
  k3: [_, _, _, _, _, ['blood', 'k3Blood'], ['up', 'k3Up', { path: 'k3Path', dur: 2.0, fade: 1.4 }], ['dead', 'k3Up'], _],
  ring6: [0, 0, 0, 0, 0, 0, 1, 0, 0],
  mt2: [_, _, _, _, _, _, _, _, 'mem'],
};
// rows of numbers are one-look actors (places, rings, groups) shown at that opacity
const isAlphaRow = (row) => row.some((v) => typeof v === 'number');
// the keyboard's order per state (F.namer order): the step's subjects first, then the drawing's order
const TAB = [[], ['virus', 'lining'], ['ifn', 'mac', 'dc'], ['nk', 'dc', 'lining'], ['helper', 'killer', 'dc', 'bcell'],
  ['clone', 'plasma', 'killer', 'antibody'], ['killer', 'antibody', 'mac'], ['killer', 'lining', 'clone'], ['killer', 'killerNode', 'bcell', 'plasma', 'antibody']];

// in-stage labels per state; with contacts on, CONTACT_LABELS swaps some (the loupe takes their place)
const PLACES = ['pAir', 'pLym', 'pNode', 'pBlood'];
const LABELS = [
  [],
  ['virus1', 'inf1', 'sizes'],
  ['ifn2', 'mac2', 'dc2', 'infl2', 'sizes'],
  ['nk3', 'tgt3', 'killed3', 'dc3', 'free3', 'sizes'],
  ['dc4', 'h4', 'k4', 'b4', 'lic4', 'help4'],
  ['copies5', 'plasma5', 'eff5', 'ab5'],
  ['kill6', 'inf6', 'pass6', 'ab6', 'mac6', 'sizes'],
  ['die7', 'brake7', 'last7', 'clear7'],
  ['memA8', 'memN8', 'memB8', 'lp8', 'ab8', 'pMarrow'],
];
const CONTACT_LABELS = {
// (labels a loupe or its connector lines would cover or cross are dropped or moved)
  desktop: { 4: { drop: ['pLym', 'h4', 'dc4'], add: ['pLymC', 'dc4c'] }, 6: { drop: ['pLym', 'mac6', 'kill6'], add: ['pLymC', 'mac6c'] }, 7: { drop: ['pLym', 'brake7', 'die7'], add: ['pLymC', 'die7c'] } },
  tablet: { 4: { drop: ['pLym', 'pNode', 'b4'] }, 6: { drop: ['mac6', 'kill6', 'pNode', 'pLym', 'sizes'], add: ['mac6c'] }, 7: { drop: ['die7', 'brake7', 'pNode', 'pLym'] } },
  compact: { 4: { drop: ['pLym', 'pNode', 'pBlood', 'b4'] }, 6: { drop: ['mac6', 'kill6', 'pNode', 'pLym', 'pBlood', 'sizes'], add: ['mac6c', 'pBloodC'] }, 7: { drop: ['die7', 'brake7', 'pNode', 'pLym', 'clear7'] } },
};
// the players that stand in the node: on stacked maps they leave with it while a loupe takes its place (syncLoupes)
const IN_NODE = ['res', 'b0', 'bCopy', 'cloneDie', 'frags', 'keepK', 'keepH', 'p1', 'p2'];
// every label there is: each has its group from the start, and is written when its step nears
const LABEL_KEYS = [...new Set([...PLACES, ...LABELS.flat(), ...Object.values(CONTACT_LABELS).flatMap((steps) => Object.values(steps).flatMap((c) => c.add || []))])];
// with contacts off: on phones the step-4 B-cell label takes the place of "Blood"
const PLAIN_LABELS = { compact: { 4: { drop: ['pBlood'] } } };

// ================================================================== parts of this figure
/** a look drawn at `from` for an actor whose home is `home`: a group that carries it there */
const shifted = (p, from, home) => F.g(p, { transform: `translate(${fx(home[0] - from[0])} ${fx(home[1] - from[1])})` });

/**
 * airwayCell: one cell of the airway's lining, a ciliated column between the walls x0 and x1 (the kit's liningCell),
 * with what a step asks of it at its feet, where immune cells meet it: `pins`, [[u, kind]], u in shares of its width
 * from its middle, kind 'pep' (MHC class I with a self peptide) | 'hot' (with a viral one). virions: it is infected.
 * mouth: no cilia over its middle, where a virion enters.
 */
function airwayCell(p, { x0, x1, top, foot, seed, emph, pins = [], pin, virions = false, mouth = false }) {
  const w = x1 - x0, xm = (x0 + x1) / 2, H = foot - top, q = F.rng(seed * 7 + 1), t = F.tone('healthy', emph);
  const c = F.liningCell(p, { x0, x1, top, bot: foot, seed, emph, nucleus: { at: [0.5 + (q() - 0.5) * 0.08, 0.6 + q() * 0.05] } });
  // an infected cell that is the step's subject is a step deeper than the sheet it stands in
  if (virions && emph === 'subject') c.body.recolor({ lit: F.mix(t.lit, t.sh, 0.62), sh: F.mix(t.sh, t.line, 0.3) });
  // the cilia, all leaning a little the way they beat; the pins under the cell's own line
  const n = Math.max(7, Math.round(w / 5.4)), len = Math.max(6, w * 0.125);
  let d = '';
  for (let i = 0; i < n; i++) {
    const u = 0.06 + (0.88 * i) / (n - 1);
    if (mouth && Math.abs(u - 0.5) < 0.21) continue;
    const [x, y, a] = c.face(u, -1), L = len * (0.84 + q() * 0.32), b = a + (q() - 0.5) * 9, [mx, my] = F.polar(x, y, L * 0.6, b), [ex, ey] = F.polar(x, y, L, b + 13);
    d += `M${fx(x)},${fx(y)}Q${fx(mx)},${fx(my)} ${fx(ex)},${fx(ey)}`;
  }
  const under = F.g(null);
  F.el('path', { d, fill: 'none', stroke: F.mix(t.ink, t.lit, 0.3), 'stroke-width': fx(Math.max(0.9, w * 0.015)), 'stroke-linecap': 'round' }, under);
  c.pins = F.g(under, { class: 'fk-pins' });
  c.grp.insertBefore(under, c.grp.firstChild);
  for (const [u, role] of pins) F.mhcPin(c.pins, { x: xm + u * w, y: foot, ang: 90, len: pin.len, r: pin.r, role, emph });
  if (virions) F.virions(c.grp, { x: xm, y: top + H * 0.5, r: 1, size: Math.max(3.3, w * 0.066), emph, at: [[-0.3, -0.31], [0.07, -0.36], [0.33, -0.2], [-0.34, -0.02], [0.34, 0.2], [-0.27, 0.33]].map(([u, v]) => [u * w, v * H]) });
  return c;
}

/** an antibody that coats a virion of radius r: its size, its two arms on the heads of neighbouring spikes, and how far
 *  from the virion's middle its hinge stands (F.virus: twelve spikes, their heads at 1.38 r) */
const coatOf = (r) => { const size = (2 * 1.42 * r * Math.sin(15 * F.D2R) * 7) / 11, at = 1.42 * r * Math.cos(15 * F.D2R) + (size * 6) / 7; return { size, at, out: at + size }; };
/**
 * coatedVirus: a virion in its coat of antibodies, six of them, each with both arms on two neighbouring spikes and its
 * stem (Fc) out, the first at `ang` (screen degrees); `lean`: the one that holds by a single arm, tilted.
 */
function coatedVirus(p, { x, y, r, ang = -90, lean = null, emph = 'subject' }) {
  const { size, at } = coatOf(r);
  F.virus(p, { x, y, r, ang: ang + 15, emph });
  for (let i = 0; i < 6; i++) {
    const a = ang + 60 * i;
    if (i === lean) { const tip = F.polar(x, y, 1.44 * r, a + 15); F.yPin(p, { x: tip[0], y: tip[1], tip, ang: a + 22, size, variant: 'antibody', emph }); continue; }
    const [hx, hy] = F.polar(x, y, at, a);
    F.yPin(p, { x: hx, y: hy, ang: a, size, variant: 'antibody', emph });
  }
}

/**
 * zoneCrowd: the resting T cells that pack a node's T-cell zone, as ground: tone on tone, of the size of the follicles'
 * B cells, thinner toward the middle and none over a follicle. Those in and about the boxes of `bays` ({ when:
 * [[x0, y0, x1, y1]] }), where names stand in some states, are parts of their own, so that they can fade while a name is
 * up. → { [the bays' names a part lies in, joined by a space; '' for the rest]: [bodies, nuclei] as path data, for
 * paintCrowd(p, part, strong) }
 */
function zoneCrowd(N, { r, bays = {} }) {
  const q = F.rng(29), pitch = r * 2.5, parts = {}, near = (boxes, x, y) => Math.min(...boxes.map(([ax, ay, bx, by]) => Math.hypot(Math.max(ax - x, 0, x - bx), Math.max(ay - y, 0, y - by))));
  for (let j = 0, y = N.cy - N.ry; y < N.cy + N.ry; j++, y += pitch * 0.87) for (let x = N.cx - N.rx + (j % 2) * pitch * 0.5; x < N.cx + N.rx; x += pitch) {
    const px = x + (q() - 0.5) * r * 1.1, py = y + (q() - 0.5) * r * 1.1, rr = r * (0.88 + q() * 0.24), d = Math.hypot((px - N.cx) / (N.rx * 0.82), (py - N.cy) / (N.ry * 0.8));
    if (q() > 0.42 + 0.54 * d * d || d > 0.985 || !N.inside(px, py, r * 2) || Math.hypot(px - N.medulla.x, py - N.medulla.y) < N.medulla.r * 1.6) continue;
    if (N.follicles.some((f) => Math.hypot(px - f.x, py - f.y) < f.r + rr)) continue;
    const m = rr * (1.4 + 3 * q()), P = (parts[Object.keys(bays).filter((k) => near(bays[k], px, py) < m).join(' ')] ||= ['', '']);
    P[0] += F.circleD(px, py, rr); P[1] += F.circleD(px + rr * 0.1, py + rr * 0.08, rr * 0.7);
  }
  return parts;
}
function paintCrowd(p, [body, nuc], strong) {
  const zone = F.GROUND.zone, c = F.tone('cd4', 'context'), k = strong ? 1 : 0.62, ground = { class: 'fk-ground', 'data-fk-ground': '' };
  F.el('path', { d: body, fill: F.mix(zone, INK.paper, 0.35 * k), stroke: F.mix(zone, c.line, 0.42 * k), 'stroke-width': 0.8, ...ground }, p);
  F.el('path', { d: nuc, fill: F.mix(zone, c.nuc, 0.42 * k), ...ground }, p);
}

/** the red cells of a vessel, at `at` (t along it) in its lumen: face on, tilted and edge on, two to two to one, each turned its own way */
function redCells(V, { at, r }) {
  const q = F.rng(8), room = Math.max(0, V.w / 2 - V.wall - r);
  at.forEach((t, i) => {
    const [x, y, deg] = V.at(t), view = ['tilt', 'face', 'side', 'tilt', 'face'][i % 5], [dx, dy] = F.polar(0, 0, (q() - 0.5) * 2 * room, deg + 90);
    F.redBloodCell(V.grp, { x: x + dx, y: y + dy, r: r * (0.94 + q() * 0.1), view, lie: 0.52 + q() * 0.26, ang: deg + (view === 'side' ? (i % 2 ? 1 : -1) * (48 + q() * 34) : 15 + q() * 60), emph: 0.36 });
  });
}

/** a word in capitals beside its signal chip ("Licensed", "Help"): a change named where it happens; `to`: a leader
 *  from under the chip or over it to the cell that changed */
function signWord(p, { x, y, word, sign = 1, to = null }) {
  if (to) F.leader(p, [[x + 7, y - 4.3 + (to[1] < y ? -9.5 : 9.5)], to]);
  F.chip(p, { x: x + 7, y: y - 4.3, r: 7, sign, state: 'on' });
  F.caps(p, x + 20, y, word, { fill: sign > 0 ? ROLE.go.text : ROLE.brake.text });
}

/**
 * realSizes: what the stamp's "Illustrative" stands for: the antibody, the virus, a red cell and a body cell as the map
 * draws them, each with its true size. y: the row's middle; at: each one's x, its words beside it, or centred under it
 * (`stacked`).
 */
function realSizes(p, { caps, y, at, stacked = false, under = false }) {
  F.caps(p, ...caps, 'Real sizes', { fill: INK.type2 });
  const S = [
    ['Antibody', '~15 nm', ROLE.ab.text, 5, (x) => F.yPin(p, { x, y: y + 1, ang: -90, size: 5, variant: 'antibody' })],
    ['Virus', '~100 nm', ROLE.virus.text, 8, (x) => F.virus(p, { x, y, r: 5.2 })],
    ['Red cell', '7–8 µm', F.tone('rbc').text, 10, (x) => F.redBloodCell(p, { x, y, r: 9, view: 'tilt', ang: 24, emph: 'context' })],
    ['Body cell', '10–20 µm', F.tone('healthy').text, 15, (x) => F.healthyCell(p, { x, y, r: 14, seed: 4, emph: 'context' })],
  ];
  S.forEach(([name, size, fill, r, draw], i) => {
    draw(at[i]);
    if (stacked) { F.text(p, at[i], y + 28, name, 'fk-name', { anchor: 'middle', fill }); F.text(p, at[i], y + 43, size, 'fk-gloss', { anchor: 'middle', fill: INK.type2 }); return; }
    if (under) { F.text(p, at[i] + r + 7, y - 2, name, 'fk-name', { fill }); F.text(p, at[i] + r + 7, y + 13, size, 'fk-gloss', { fill: INK.type2 }); return; }
    F.text(p, at[i] + r + 8, y + 4, [[`${name} `, 'fk-name', fill], [size, 'fk-gloss', INK.type2]], 'fk-gloss');
  });
}

/**
 * ribbon(p, { x, y, w, h, narrow }) — "Who's working": five equal zones of stretched time, three
 * overlapping bands told apart by line style and named on the bands, and a playhead.
 * → { grp, X, bands: { key: { on, off } }, zones: [{ on, off }], head, place(u) → transform, nameAt(s) → the T cells' name's
 * transform in state s }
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
    // (the antibodies' line falls under their name: it stands clear of the highest point beneath it)
    const span = k === 'ab' && lw > 400 ? (36 / lw) * 5 : 0, yy = Y(Math.max(...[-1, -0.5, 0].map((d) => bandAt(B.pts, u + d * span)))) - 7;
    const cls = narrow ? 'fk-gloss' : 'fk-name';
    bands[k].onLab = F.text(grp, X(u), yy, B.name, cls, { anchor: 'middle', fill: k === 'innate' ? 'var(--chart-2)' : ink[k] });
    bands[k].offLab = F.text(grp, X(u), yy, B.name, 'fk-gloss', { anchor: 'middle', fill: INK.type3 });
    bands[k].on.append(bands[k].onLab); bands[k].off.append(bands[k].offLab);
  }
  const head = F.g(grp, { class: 'wt-playhead' });
  F.el('line', { x1: 0, y1: top - 2, x2: 0, y2: bot, stroke: INK.type, 'stroke-width': 1.6 }, head);
  F.el('path', { d: F.polyD([[-6, top - 9], [6, top - 9], [0, top - 2]], true), fill: INK.type }, head);
  const place = (u) => `translate(${fx(X(u))} 0)`;
  const nameAt = (s) => `translate(${lw < 400 ? T_NAME_DX[s] || 0 : 0} 0)`;
  return { grp, X, Y, bands, zones, head, place, nameAt };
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
[data-figure="${ID}"] .is-back { opacity: 0 !important; }
[data-figure="${ID}"] .wt-card-ch { margin-top: 0.35rem; color: var(--ink-3); font-size: 0.875em; }
`;

/**
 * A label that the open name card's ring would cut, or whose leader runs under the card, steps back with it, whole (the
 * kit does so for one whose words the card covers).
 */
function stepBack(root, open) {
  const layer = open ? root.querySelector('.fk-card') : null, p = layer?.querySelector('.fk-card-plate')?.getBoundingClientRect(), ring = layer?.firstElementChild, R = ring?.getBoundingClientRect();
  const under = (q) => { const M = q.getScreenCTM(), n = q.getTotalLength(); return M && Array.from({ length: 21 }, (_, i) => q.getPointAtLength((n * i) / 20).matrixTransform(M)).some((c) => c.x > p.left - 2 && c.x < p.right + 2 && c.y > p.top - 2 && c.y < p.bottom + 2); };
  const cut = ({ left: x0, right: x1, top: y0, bottom: y1 }) => {
    if (x0 >= R.right || x1 <= R.left || y0 >= R.bottom || y1 <= R.top) return false;
    if (ring.tagName !== 'circle') return x0 < R.left || x1 > R.right || y0 < R.top || y1 > R.bottom;
    const cx = (R.left + R.right) / 2, cy = (R.top + R.bottom) / 2, r = R.width / 2, far = Math.hypot(Math.max(cx - x0, x1 - cx), Math.max(cy - y0, y1 - cy)), near = Math.hypot(Math.max(x0 - cx, cx - x1, 0), Math.max(y0 - cy, cy - y1, 0));
    return near < r && far > r;
  };
  for (const l of root.querySelectorAll('.wt-l, .wt-lp .fk-label')) l.classList.toggle('is-back', !!(p && l.childNodes.length && ([...l.querySelectorAll('path.fk-lead')].some(under) || [...l.querySelectorAll('text')].some((q) => cut(q.getBoundingClientRect())))));
}

// ================================================================== the figure
export default async function mount(fig, ctx) {
  const { gsap } = ctx;
  if (!document.getElementById(`${ID}-css`)) document.head.append(ctx.h('style', { id: `${ID}-css`, text: CSS }));

  ctx.tag('Illustrative');
  ctx.tag('Timings vary by pathogen');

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
    order: () => TAB[stateNow()] || [],
    onChange(rec) {
      if (E) stepBack(E.root, rec);
      if (!(rec && names.pinned && unlocked && stepNow() === 7 && rec.who)) return;
      const W0 = WHO[rec.who];
      card.show({ kicker: 'Who did what', title: W0.name, body: `<p>${W0.does}</p><p class="wt-card-ch">${W0.ch}</p>` });
    },
  });

  // ---------------------------------------------------------------- draw (one layout)
  function draw(root, L) {
    const G = geom(L.name);
    const e = { G, actors: {}, labels: {}, lp: {} };
    // the mount draws what steps 0 and 1 show, and what the plan's positions are read from; the looks of later
    // steps are drawn into their groups in idle moments, or all at once when the reader moves on first
    const todo = [], wait = (work) => { todo.push(work); };
    const R = G.R, A = G.air, W = G.wide;
    A.xs = Array.from({ length: 5 }, (_, i) => (A.walls[i] + A.walls[i + 1]) / 2);
    const back = F.g(root, { class: 'wt-back' });
    const places = F.g(root, { class: 'wt-places' });
    const mid = F.g(root, { class: 'wt-mid' });
    const front = F.g(root, { class: 'wt-front' });
    const ribG = F.g(root, { class: 'wt-rib' });
    const labs = F.g(root, { class: 'wt-labs' });
    const loupes = F.g(root, { class: 'wt-loupes' });
    // a loupe's two lines lie on the ground, under the players
    const cones = F.g(root, { class: 'wt-cones' });
    root.insertBefore(cones, mid);
    e.root = root;

    // ---- the airway's grounds: the lumen, and the connective tissue under its lining, both running off the
    //      plate and ending inside it at the section's uneven cut
    const X0 = L.x0 - 12, X1 = L.x1 + 12;
    const cut = F.spline(A.cut).pts.map(([x, y]) => [x, y]);
    const lumen = W ? [[X0, -20], ...cut.filter(([, y]) => y < A.foot), [cut.find(([, y]) => y >= A.foot)[0], A.foot], [X0, A.foot]] : [[X0, -20], [X1, -20], [X1, A.foot], [X0, A.foot]];
    const tissue = W ? [[X0, A.foot], ...cut.filter(([, y]) => y >= A.foot), [X0, cut[cut.length - 1][1]]] : [[X0, A.foot], [X1, A.foot], [X1, cut[0][1]], ...cut, [X0, cut[cut.length - 1][1]]];
    F.el('path', { d: F.polyD(lumen, true), fill: INK.paper, class: 'fk-ground', 'data-fk-ground': '' }, back);
    const cellK = W ? 40 : 30;
    F.tissueGround(back, { kind: 'stroma', pts: tissue, cell: cellK, seed: 30 });
    const infl = F.g(back);
    F.tissueGround(infl, { kind: 'stroma', pts: tissue, cell: cellK, seed: 30, fill: F.mix(F.GROUND.stroma, F.tone('macrophage', 'faint').lit, 0.62) });

    // ---- the vessels, the node, the bone marrow (the node first: its spots feed the vessels, drawn under it)
    const vesG = F.g(places), nodeG = F.g(places);
    const bp = G.blood.pts.map((q) => [...q]);
    if (W) { bp[0][0] = Math.max(bp[0][0], L.x1 + 8); bp[bp.length - 1][0] = Math.min(bp[bp.length - 1][0], L.x0 - 8); }
    const bloodC = F.spline(bp, 240);
    // the two lymph vessels run on a little under the node, which opens where each crosses its rim: the one from the
    // tissue, and the efferent, from the hilum to the blood vessel's near wall
    const bw = G.blood.w / 2 - 1, lymphOf = ({ rim }) => { const lr = rim(G.lymph.toDeg), lz = G.lymph.from[G.lymph.from.length - 1], la = Math.atan2(lr[1] - lz[1], lr[0] - lz[0]) / F.D2R; return F.spline([...G.lymph.from, lr, F.polar(lr[0], lr[1], G.lymph.w * 0.45, la)]); };
    const effOf = ({ rim }) => { const [hx, hy] = rim(G.node.hilum), [bx, by] = bloodC.at(nearestT(bloodC, W ? [hx + 14, hy] : [hx, hy + 8])); return F.spline(W ? [[hx - 3, hy - 10], [hx + 5, hy + 14], [bx - 2, by - bw - 14], [bx - 1, by - bw]] : [[hx + 8, hy - 2], [hx - (hx - bx) * 0.3, hy + 3], [bx + bw + (hx - bx) * 0.22, by - 3], [bx + bw, by]]); };
    const node = { ...G.node, cells: R.crowd, ports: [{ c: lymphOf, w: G.lymph.w, emph: 'context' }, { c: effOf, w: G.effW, emph: 'context' }] };
    const N = { ...G.node, ...F.lymphNode(nodeG, { ...node, emph: 'faint' }) };
    const crowd = zoneCrowd(N, { r: R.crowd, bays: G.bays });
    const bayC = F.g(null), nodeSub = F.g(null), subArt = F.g(nodeSub), bayS = F.g(nodeSub), helpS = F.g(nodeSub);
    for (const [k, part] of Object.entries(crowd)) paintCrowd(k.includes('names') ? bayC : nodeG, part, false);
    nodeG.append(bayC, nodeSub);
    e.lensBay = { 4: [], 6: [], 7: [] };
    wait(() => {
      F.lymphNode(subArt, { ...node, emph: 'subject' });
      for (const [k, part] of Object.entries(crowd)) {
        const g = F.g(k.includes('names') ? bayS : k.includes('help') ? helpS : subArt);
        paintCrowd(g, part, true);
        for (const n of [4, 7]) if (k.includes(`lens${n}`)) e.lensBay[n].push(g);
      }
    });
    // a place in the blood by its x (its y, where the vessel stands)
    const tAt = (v) => { const P = bloodC.pts, k = G.blood.along; let b = 0; P.forEach((q, i) => { if (Math.abs(q[k] - v) < Math.abs(P[b][k] - v)) b = i; }); return b / (P.length - 1); };
    const ride = (v) => bloodC.at(tAt(v)).slice(0, 2);
    const [lymphC, effC] = N.ports.map((q) => q.c), bt = nearestT(bloodC, W ? [N.hilum[0] + 14, N.hilum[1]] : [N.hilum[0], N.hilum[1] + 8]);
    const V = { lymph: lymphC, blood: bloodC, eff: effC, ride, tAt };
    redCells(F.vesselAlong(vesG, { c: bloodC, w: G.blood.w, kind: 'blood' }), { at: G.blood.rbc.map(tAt), r: G.blood.red });
    e.lymph = F.lymphCapillary(vesG, { c: lymphC, w: G.lymph.w, valves: G.lymph.valves, flaps: G.lymph.flaps, anchors: false, seed: 2 });
    const eff = F.vesselAlong(vesG, { c: effC, w: G.effW, kind: 'lymph', valves: [0.62] });
    e.lymphSide = [nodeG, e.lymph.grp, eff.grp];
    const marrowG = F.g(places);
    wait(() => F.boneMarrow(marrowG, { ...G.marrow, seed: 4 }));
    const S = spots(G, N, V);
    e.S = S; e.V = V; e.N = N;
    S.apex1 = S.apex(1); S.apex3 = S.apex(3); S.apex2 = S.apex(2);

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
        // a look that is another's drawing under a second name shares its group
        if (typeof fn === 'string') { a.looks[lk] = a.looks[fn]; a.obj[lk] = a.obj[fn]; continue; }
        const lg = F.g(w), draw = () => { a.obj[lk] = fn(lg, home[0], home[1]); };
        a.looks[lk] = lg;
        if (fn.now || (a.alpha ? PLAN[key][0] || PLAN[key][1] : lookAt(key, 0) === lk || lookAt(key, 1) === lk)) draw(); else wait(draw);
      }
      if (nm) names.add(w, nm);
      e.actors[key] = a;
      return a;
    };
    // a docked cell's card keeps off the cells it is docked with
    const off = (...keys) => keys.map((k) => e.actors[k]?.w).filter(Boolean);
    const whoGloss = (key, map) => () => map[lookAt(key, stateNow())] ?? Object.values(map)[0];

    // ---- the airway's lining, on its basement membrane
    const bmX0 = X0, bmX1 = W ? A.walls[5] + 4 : X1, slot = R.t * 1.25;
    const bm = (at) => (p) => F.basementMembrane(p, { x0: bmX0, x1: bmX1, y: A.foot + 0.6, th: W ? 3.6 : 3, gaps: at.map((i) => [A.xs[i] - slot, A.xs[i] + slot]), seed: 3 });
    actor('bm', [0, 0], { w: bm([]), o3: bm([3]), o6: bm([0, 2]), o7: bm([4]) }, places);
    // (the four cells that immune cells dock on are drawn at once: the docks' places come from them)
    const now = (fn) => Object.assign(fn, { now: true });
    const col = (i) => ({ x0: A.walls[i], x1: A.walls[i + 1], top: A.top, foot: A.foot, seed: 3 + i, pin: G.pin });
    const SELF = [[-0.29, 'pep'], [0.27, 'pep']], VIRAL = [[-0.28, 'hot'], [0.02, 'pep'], [0.3, 'hot']];
    // a cell that dies rounds up and shrinks on the membrane, its neighbours' walls left standing
    const dead = (i, emph) => (p) => F.dyingCell(p, { x: A.xs[i], y: A.foot - R.t * 1.28, r: R.t * 1.5, entity: 'healthy', seed: 4 + i * 3, emph });
    A.xs.forEach((x, i) => {
      const key = `c${i}`, cell = (o) => (p) => airwayCell(p, { ...col(i), ...o });
      const docks = { 3: { c3: 'nk' }, 6: { c0: 'k2', c2: 'k1' }, 7: { c4: 'k1' } };
      actor(key, [x, A.foot], {
        h: cell({ emph: 'context', pins: SELF }), hn: 'h',
        hs: now(cell({ emph: 'subject', pins: [[-0.36, 'pep'], [0.35, 'pep']] })), hf: cell({ emph: 'faint', pins: SELF }),
        i: cell({ emph: 'subject', virions: true, pins: VIRAL, mouth: true }), ic: cell({ emph: 'context', virions: true, pins: VIRAL }), if: cell({ emph: 'faint', virions: true, pins: VIRAL }),
        // (the pins of a contact are set by dock(), below)
        nk: now(cell({ emph: 'subject', virions: true, pins: [[-0.37, 'hot']] })),
        ik: now(cell({ emph: 'subject', virions: true, pins: [[-0.36, 'hot'], [0.36, 'pep']] })),
        pl: now((p) => { const c = airwayCell(p, { ...col(i), emph: 'subject', virions: true, pins: [[-0.4, 'pep']] }); F.pdl1Pin(c.pins, { x: x - (A.walls[i + 1] - A.walls[i]) * 0.267, y: A.foot, ang: 90, len: G.pin.len * 1.1, r: G.pin.r * 0.86 }); return c; }),
        a: dead(i, 'subject'), ac: dead(i, 'context'), af: dead(i, 'faint'), at: dead(i, 'context'),
      }, mid, { kind: 'lining', who: 'lining', keepOut: () => off(docks[stateNow()]?.[key]), name: () => (lookAt(key, stateNow()) === 'pl' ? 'One of the last infected cells' : /^(i|ic|if|ik|nk)$/.test(lookAt(key, stateNow())) ? 'Infected lining cell' : /^a/.test(lookAt(key, stateNow())) ? 'Dying lining cell' : 'Airway lining cell'), gloss: whoGloss(key, LINING_GLOSS), fill: F.tone('healthy').text });
    });
    const endCell = (i, xa, xb, emph) => (p) => airwayCell(p, { x0: xa, x1: xb, top: A.top, foot: A.foot, seed: 9 + i, emph, pins: SELF, pin: G.pin });
    A.ends.forEach(([xa, xb], i) => actor(`e${i}`, [(xa + xb) / 2, A.foot], { h: endCell(i, xa, xb, 'context'), hf: endCell(i, xa, xb, 'faint') }, mid, { kind: 'lining', who: 'lining', name: 'Airway lining cell', gloss: LINING_GLOSS.h, fill: F.tone('healthy').text }));
    // on a plate wider than the layout the lining runs on to its edge
    { const w = A.walls[1] - A.walls[0]; let k = 20; for (let x = A.ends[0][0]; x > X0 + 12; x -= w) endCell(k++, x - w, x, 'faint')(places); if (!W) for (let x = A.ends[1][1]; x < X1 - 12; x += w) endCell(k++, x, x + w, 'faint')(places); }
    e.actors.inflamed = { key: 'inflamed', w: infl, home: [0, 0], looks: {}, obj: {}, alpha: true };

    // ---- the contacts: cells pressed on one another, their receptors closed (F.dock), each drawn where it meets
    const P = G.pin, TCR = { pin: 'tcr', len: P.tcr, cup: P.cup }, NEO = { pin: 'neo', len: P.len, r: P.r }, dk = F.g(mid);
    const at = (D) => [D.a.x, D.a.y];
    const killer = { draw: F.tCell, kind: 'cd8', state: 'activated', granules: true, r: R.t };
    const STRESS = { pin: 'stress', len: P.len, r: P.r * 1.12 };
    const dNK = F.dock(dk, { a: { draw: F.nkCell, r: R.nk, seed: 5, granules: 'contact' }, b: e.actors.c3.obj.nk, ang: 90, pairs: [-0.6, -0.04, 0.5].map((u) => ({ a: null, b: STRESS, off: u * R.nk })) });
    const dK = F.dock(dk, { a: { ...killer, seed: 2 }, b: e.actors.c2.obj.ik, ang: 90, pairs: [{ a: TCR, b: NEO }] });
    // (over a self peptide the receptor stands off: it reads, and finds nothing to hold)
    const dP = F.dock(dk, { a: { ...killer, seed: 6, polarity: -8, granules: 'rear' }, b: e.actors.c0.obj.hs, ang: 90, lift: W ? 3.4 : 2.6, pairs: [{ a: TCR, b: { pin: 'mhc', len: P.len, r: P.r } }] });
    const dB = F.dock(dk, { a: { ...killer, seed: 4 }, b: e.actors.c4.obj.pl, ang: 90, pairs: [{ a: TCR, b: NEO, off: R.t * 0.42 }, { a: { pin: 'pd1', len: P.len * 1.2, r: P.r * 1.05 }, b: { pin: 'pdl1', len: P.len * 1.1, r: P.r * 0.92 }, off: -R.t * 0.4 }] });
    e.selfAt = dP.pairs[0].b.head;
    S.nk = at(dNK); S.k1Dock = at(dK); S.k2Pass = at(dP); S.k1Brake = at(dB);
    e.contact6 = dK.pairs[0].at; e.contact7 = [dB.contact.x, dB.contact.y];
    // in the node: the dendritic cell with a helper and a killer in two of its notches, and the B cell with its helper
    const dcAt = F.g(dk), DC = F.dendritic(dcAt, { x: S.dcN[0], y: S.dcN[1], r: R.dcN, arms: 5, state: 'mature', pins: 'b7', emph: 'subject', seed: G.dcSeed });
    const cell4 = { draw: F.tCell, state: 'activated', r: R.tN };
    const dH1 = F.dock(dk, { a: { ...cell4, kind: 'cd4', seed: 3 }, b: DC, ang: G.h1Deg, pairs: [{ a: TCR, b: { ...NEO, pin: 'mhc2' } }] });
    const dK0 = F.dock(dk, { a: { ...cell4, kind: 'cd8', seed: 5, granules: true }, b: DC, ang: G.k0Deg, pairs: [{ a: TCR, b: NEO }] });
    const dH2 = F.dock(dk, { a: { ...cell4, kind: 'cd4', seed: 8 }, b: { draw: F.bCell, x: S.b0[0], y: S.b0[1], r: R.b, seed: 3, emph: 'subject' }, ang: G.h2Deg, pairs: [{ a: TCR, b: { ...NEO, pin: 'mhc2' } }] });
    S.h1Dock = at(dH1); S.k0Dock = at(dK0); S.h2 = at(dH2);
    { // the virion the B cell bound, on one of its receptors
      const [px, py, a] = dH2.b.edge(G.preyDeg, 0), sz = R.b * 0.36; F.bcrPin(dH2.b.pins || dH2.b.grp, { x: px, y: py, ang: a, size: sz });
      const [vx, vy] = F.polar(px, py, sz * 1.1 + R.vir * 1.2, a); F.virus(dH2.b.grp, { x: vx, y: vy, r: R.vir * 0.86, emph: 'subject' });
    }
    /** a contact's cell as an actor's look: its drawing, carried from where it was drawn to the actor's home */
    const docked = (node, from, cell) => now((p, x, y) => { shifted(p, from, [x, y]).append(node); return cell; });

    // ---- paths
    const along = (c, t0, t1, n = 6) => Array.from({ length: n + 1 }, (_, i) => c.at(t0 + ((t1 - t0) * i) / n).slice(0, 2));
    const by6 = (v0, v1) => along(bloodC, tAt(v0), tAt(v1), 5), K = G.kPath;
    e.PATHS = {
      dcPath: [S.dcT, ...along(lymphC, 0.03, G.lymph.dc, 5)],
      nkPath: [S.nkFrom, ...K.nk, S.nk],
      k1Path: [S.k1Eff, ...along(effC, 0.75, 1, 2), ...along(bloodC, bt + 0.02, tAt(K.leave[0]), 5), ...K.k1, S.k1Dock],
      k1Path2: [S.k1Dock, [(S.k1Dock[0] + S.k1Brake[0]) / 2, S.k1Dock[1] + K.dip], S.k1Brake],
      k2Path: [S.k2Blood, ...by6(G.bloodAt.k2 - 10, K.leave[1]), ...K.k2, S.k2Pass],
      k3Path: [S.k3Blood, ...by6(G.bloodAt.k3 - 10, K.leave[2]), ...(K.k3 || []), S.k3Up],
    };

    // ---- virions
    const vir = (emph) => (p, x, y) => F.virus(p, { x, y, r: R.vir, emph });
    const coatAt = { f1: { ang: -88, lean: 2 }, f2: { ang: -66, lean: 4 }, f3: { ang: -110, lean: 5 } };
    // (vl: carried in the lymph, beside the dendritic cell: a third of its size, as in the follicle)
    const small = R.vir * 0.74, virLooks = (key) => ({ v: vir('subject'), vc: vir('context'), vl: (p, x, y) => F.virus(p, { x, y, r: small, emph: 'context' }), vf: vir('faint'), coat: (p, x, y) => coatedVirus(p, { x, y, r: R.vir, ...coatAt[key] }) });
    const virName = { kind: 'virus', name: 'Virus', gloss: () => (stateNow() === 6 ? 'Coated by antibodies, it can no longer enter cells.' : 'Free virus: it enters cells and copies itself inside them.'), fill: ROLE.virus.text, pad: 8 };
    actor('l1', S.apex2, virLooks('f1'), front, virName);
    for (const k of ['l2', 'l3', 'f1', 'f2', 'f3']) actor(k, S[k], virLooks(k), front, virName);
    actor('t1', S.t1, virLooks('f1'), front, virName);
    actor('t2', S.t2, virLooks('f1'), front, virName);
    const fol = N.follicles[0];
    actor('folV', [fol.x, fol.y], {
      v: (p) => { for (const [u, v] of [[-0.3, -0.18], [0.38, 0.08], [-0.02, 0.5]]) F.virus(p, { x: fol.x + u * fol.r, y: fol.y + v * fol.r, r: small, emph: 'subject' }); },
    }, front, { kind: 'virus', name: 'Virus in a B-cell follicle', gloss: 'Free virus drained with the lymph to the node.', fill: ROLE.virus.text });

    // ---- the alarm: interferons from the infected cells, cytokines from the sentinels
    actor('ifn', [0, 0], {
      s: (p) => G.ifn.forEach(([x, y], k) => {
        const g = F.g(p);
        F.ifn1(g, { x, y, r: W ? 8.4 : 6.6, ang: 20 + k * 47 });
        names.add(g, { kind: 'ifn', name: 'Type I interferon', gloss: 'The antiviral alarm: neighboring cells resist the virus.', fill: F.tone('healthy').text, pad: 6 });
      }),
    }, front, null);
    // (cytokines drift out from their sender, thinning; they are named by the sender's card, since a ring of
    // dots would cover its cell's hit area)
    const cyto = (p, c, from, r0, arcs, seed) => {
      const q = F.rng(seed); let i = 0;
      for (const [a0, a1, n] of arcs) for (let k = 0; k < n; k++, i++) { const [x, y] = F.polar(c[0], c[1], r0 + [4, 18, 9, 27, 1, 14][i % 6] * (W ? 1 : 0.6), a0 + ((k + 0.2 + q() * 0.6) * (a1 - a0)) / n); F.cytokine(p, { x, y, r: (W ? 3.6 : 2.9) * (0.9 + q() * 0.25), from }); }
    };
    actor('cytoM', [0, 0], { s: (p) => cyto(p, S.mac, 'macrophage', R.mac * 1.24 + 6, G.cyto.m, 5) }, front, null);
    actor('cytoD', [0, 0], { s: (p) => cyto(p, S.dcT, 'dc', R.dc * 1.4 + 6, G.cyto.d, 9) }, front, null);

    // ---- the innate cells
    const mac = (emph, o = {}) => (p, x, y) => F.macrophage(p, { x, y, r: R.mac, emph, ...o });
    actor('mac', S.mac, {
      s: mac('subject'), c: mac('context'), f: mac('faint'), eat: mac('subject', { engulfed: true }),
      // its arms closing round a coated virion, the antibodies' tails against its membrane
      take: (p, x, y) => {
        const Y = coatOf(R.vir), c = F.macrophage(p, { x, y, r: R.mac, emph: 'subject', cup: { deg: G.cupDeg, prey: { r: Y.out }, close: 0.5 } });
        const [px, py] = c.cup.at.prey, a = Math.atan2(py - y, px - x) / F.D2R + 180;
        e.macVirAt = F.polar(px, py, Y.at + Y.size * 0.5, a - 30);
        coatedVirus(e.actors.macVir.looks._, { x: px, y: py, r: R.vir, ang: a - 30 });
        return c;
      },
    }, mid, { kind: 'mac', who: 'mac', name: 'Macrophage', gloss: () => ({ 2: 'Senses the virus and releases cytokines (the small beads), which call in more immune cells.', 6: 'Its Fc receptors grip antibody-coated virus.', 7: 'Clears the dead cells.' }[stateNow()] || 'A resident sentinel in the tissue.'), fill: F.tone('macrophage').text });
    actor('macVir', [0, 0], { _: () => null }, front, null);   // drawn with the cup that takes it (above)
    actor('dc', S.dcT, {
      imm: (p, x, y) => F.dendritic(p, { x, y, r: R.dc, arms: 5, state: 'immature', emph: 'subject', seed: 2 }),
      mat: (p, x, y) => F.dendritic(p, { x, y, r: R.dcL, arms: G.dcLie[1], state: 'mature', emph: 'subject', seed: G.dcLie[0] }),
      n: docked(dcAt, S.dcN, DC),
      nf: (p, x, y) => F.dendritic(p, { x, y, r: R.dcN * 0.74, arms: 5, state: 'mature', emph: 'faint', seed: G.dcSeed }),
    }, mid, { kind: 'dc', name: 'Dendritic cell', keepOut: () => (stateNow() === 4 ? off('h1', 'k0') : []), gloss: () => ({ 2: 'Senses the virus in the tissue and releases cytokines (the small beads).', 3: 'Matured by the alarm, it carries viral proteins to the node.', 4: 'Shows viral peptides on MHC class I and II, with B7.', 5: 'Its job done, it dies in the node within days.' }[stateNow()] || 'A scout: it samples the tissue.'), fill: F.tone('dc').text });
    actor('dc2', S.dc2, { f: (p, x, y) => F.dendritic(p, { x, y, r: R.dc * 0.94, arms: 5, state: 'immature', emph: 'faint', seed: 6 }) }, mid, { kind: 'dc', who: 'dc', name: 'Dendritic cell', gloss: 'A fresh one samples the tissue.', fill: F.tone('dc').text });
    actor('nk', S.nk, {
      s: docked(dNK.lifted, S.nk, dNK.a),
      f: (p, x, y) => F.nkCell(p, { x, y, r: R.nk * 0.94, seed: 9, emph: 'faint' }),
    }, mid, { kind: 'nk', who: 'nk', name: 'NK cell', keepOut: () => (stateNow() === 3 ? off('c3', 'dc') : []), gloss: () => (stateNow() === 3 ? 'Innate, with no T-cell receptor: it kills cells with less MHC I or stress signals.' : 'An innate killer, no T-cell receptor.'), fill: F.tone('nk').text });

    // ---- the node: places, residents and the rare matching cells
    e.actors.nodeSub = { key: 'nodeSub', w: nodeSub, home: [0, 0], looks: {}, obj: {}, alpha: true };
    for (const [k, w] of [['bayC', bayC], ['bayS', bayS], ['helpS', helpS]]) e.actors[k] = { key: k, w, home: [0, 0], looks: {}, obj: {}, alpha: true };
    e.actors.marrow = { key: 'marrow', w: marrowG, home: [0, 0], looks: {}, obj: {}, alpha: true };
    // resting T cells: under every player, each named on its own (a group's hit pad would cover the node)
    const resO = F.g(places, { class: 'wt-o' });
    const resG = F.g(resO, { class: 'wt-a wt-res' });
    G.res.forEach(([u, v, k], i) => {
      const c = F.tCell(resG, { x: N.cx + u * N.rx, y: N.cy + v * N.ry, r: R.res, kind: k, state: 'naive', emph: 'faint', seed: 2 + i });
      names.add(c.grp, { kind: 'resident', name: k === 'cd4' ? 'Naive helper T cell' : 'Naive killer T cell', gloss: 'Resting, with its own receptor; most never meet their target.', fill: F.tone(k).text });
    });
    e.actors.res = { key: 'res', o: resO, w: resG, home: [0, 0], looks: {}, obj: {}, alpha: true };
    const naive = (kind, seed) => (p, x, y) => F.tCell(p, { x, y, r: R.res, kind, state: 'naive', emph: 'faint', seed });
    actor('h1', S.h1Rest, { naive: naive('cd4', 12), act: docked(dH1.lifted, S.h1Dock, dH1.a) }, mid, { kind: 'helper', name: 'Helper T cell', keepOut: () => (stateNow() === 4 ? off('dc') : []), gloss: () => (stateNow() === 4 ? 'Its receptor fits a viral peptide on MHC class II. It licenses the dendritic cell.' : 'A naive helper T cell: its receptor will fit a viral peptide.'), fill: F.tone('cd4').text });
    actor('k0', S.k0Rest, { naive: naive('cd8', 14), act: docked(dK0.lifted, S.k0Dock, dK0.a) }, mid, { kind: 'killer', name: 'Killer T cell', keepOut: () => (stateNow() === 4 ? off('dc') : []), gloss: () => (stateNow() === 4 ? 'Its receptor fits a viral peptide on MHC class I: both signals, so it activates.' : 'A naive killer T cell: its receptor will fit a viral peptide.'), fill: F.tone('cd8').text });
    // the recognition rings of step 4 (on the dendritic cell, and on the B cell), their "+" on the T cell's side
    const ring4 = F.g(front, { class: 'wt-a wt-rings4' }), rr = P.r * 2.7, cr = W ? 7 : 6;
    e.contact4 = dH1.pairs[0].at;
    const ringOn = (p, D, line, da) => { const [x, y] = D.pairs[0].at; F.recognition(p, { x, y, r: rr, line, chipR: cr, ang: D.ang + da }); };
    ringOn(ring4, dH1, 'cd4', 100); ringOn(ring4, dK0, 'cd8', -100);
    actor('ringB', [0, 0], { _: (p) => ringOn(p, dH2, 'cd4', G.h2Deg > 90 ? -102 : 102) }, front, null);
    e.actors.rings4 = { key: 'rings4', w: ring4, home: [0, 0], looks: {}, obj: {}, alpha: true };
    const b1 = (r, o) => (p, x, y) => F.bCell(p, { x, y, r, ...o });
    const bLooks = (seed) => ({
      rest: b1(R.b * 0.62, { emph: 'faint', seed }),
      bound: docked(dH2.b.grp, S.b0, dH2.b),
      act: b1(R.b * 0.86, { state: 'activated', polarity: seed * 70, emph: 'subject', seed }),
      actc: b1(R.b * 0.86, { state: 'activated', polarity: seed * 70, emph: 'context', seed }),
      mem: b1(R.mem, { state: 'memory', emph: 'subject', seed }),
    });
    S.bCopy = [S.b0[0] + R.b * 1.05, S.b0[1] + R.b * 0.62]; S.b0Act = [S.b0[0] - R.b * 0.74, S.b0[1] - R.b * 0.1];
    const bName = { kind: 'bcell', who: 'bcell', keepOut: () => (stateNow() === 4 ? off('h2') : []), name: () => (stateNow() === 8 ? 'Memory B cell' : 'B cell'), gloss: () => ({ 4: 'Its receptors bound the whole virus; it shows viral peptides on MHC class II.', 5: 'Helped, it divides; some copies become plasma cells.', 8: 'More than the clone began with: a faster response next time.' }[stateNow()] || 'A B cell in a follicle, its receptors antibodies.'), fill: F.tone('bCell').text };
    actor('b0', S.b0, bLooks(3), mid, bName);
    actor('bCopy', S.bCopy, bLooks(5), mid, bName);
    actor('h2', S.h2, { s: docked(dH2.lifted, S.h2, dH2.a) }, mid, { kind: 'helper', name: 'Helper T cell', keepOut: () => off('b0'), gloss: 'Same clone: it reads viral peptide on the B cell’s MHC class II and helps it.', fill: F.tone('cd4').text });

    // ---- the clones (step 5): a packed crowd of copies, the helper's to the left, some of them dividing; four
    //      that stand well apart survive the die-off as memory
    const cq = F.rng(11), nC = G.copies;
    const clone = Array.from({ length: nC }, (_, k) => {
      const d = R.clone * 1.13 * Math.sqrt(k + 0.4), a = k * 137.5 + 20, [u, v] = F.polar(0, 0, d, a);
      return { x: S.clone[0] + u + (cq() - 0.5) * R.clone * 0.3, y: S.clone[1] + v + (cq() - 0.5) * R.clone * 0.3, pol: cq() * 360, seed: 1 + k, r: R.clone * (0.92 + cq() * 0.2), kind: u < -R.clone * 1.5 ? 'cd4' : 'cd8', div: k % 6 === 4 };
    });
    const keep = [clone.reduce((b, c, k) => (c.kind === 'cd4' && c.y < S.clone[1] && Math.hypot(c.x - S.clone[0], c.y - S.clone[1]) > (b < 0 ? 0 : Math.hypot(clone[b].x - S.clone[0], clone[b].y - S.clone[1])) ? k : b), -1)];
    while (keep.length < 4) { let b = -1, bd = -1; clone.forEach((c, k) => { if (c.kind !== 'cd8') return; const d = Math.min(...keep.map((j) => Math.hypot(c.x - clone[j].x, c.y - clone[j].y))); if (d > bd) { bd = d; b = k; } }); keep.push(b); }
    clone.forEach((c, k) => { c.keep = keep.includes(k); if (c.keep) c.div = false; });
    e.clone = clone; e.cloneR = R.clone * 1.13 * Math.sqrt(nC) + R.clone;
    const copies = (test, emph) => (p) => { for (const c of clone) if (test(c)) F.tCell(p, c.div ? { x: c.x, y: c.y, r: c.r * 1.16, kind: c.kind, state: 'dividing', ang: c.pol, emph, seed: c.seed } : { x: c.x, y: c.y, r: c.r, kind: c.kind, state: 'activated', polarity: c.pol, emph, seed: c.seed }); };
    actor('cloneDie', S.clone, { s: copies((c) => !c.keep, 'subject'), c: copies((c) => !c.keep, 'faint') }, mid, { kind: 'clone', name: 'Copies of the matching T cells', gloss: () => (stateNow() === 5 ? 'Thousands of copies of each, all with the same receptor.' : 'Killer and helper copies; most die once the virus is gone.'), fill: F.tone('cd8').text });
    // dying: shrunken and blebbed, some already in pieces
    actor('frags', S.clone, {
      s: (p) => clone.forEach((c, k) => {
        if (c.keep) return;
        if (k % 3) F.dyingCell(p, { x: c.x, y: c.y, r: c.r * 0.9, entity: c.kind, seed: c.seed, bodies: k % 2 });
        else { F.apoptoticBody(p, { x: c.x - c.r * 0.36, y: c.y - c.r * 0.2, r: c.r * 0.46, entity: c.kind, seed: k }); F.apoptoticBody(p, { x: c.x + c.r * 0.46, y: c.y + c.r * 0.34, r: c.r * 0.3, entity: c.kind, seed: k + 3 }); }
      }),
    }, mid, { kind: 'clone', name: 'Dying T cells', gloss: 'Most expanded T cells die by apoptosis, on a schedule largely set early in the response.', fill: F.tone('cd8').text });
    const keepLooks = (kind) => ({
      s: copies((c) => c.keep && c.kind === kind, 'subject'), c: copies((c) => c.keep && c.kind === kind, 'faint'),
      mem: (p) => { for (const c of clone) if (c.keep && c.kind === kind) F.tCell(p, { x: c.x, y: c.y, r: R.mem, kind, state: 'memory', emph: 'subject', seed: c.seed }); },
    });
    actor('keepK', S.clone, keepLooks('cd8'), mid, { kind: 'killerNode', who: 'killerNode', name: () => (stateNow() === 8 ? 'Memory killer T cells' : 'Killer T cells'), gloss: () => (stateNow() === 8 ? 'More than the clone began with: a response within days next time.' : 'Copies of the matching killer T cell.'), fill: F.tone('cd8').text });
    actor('keepH', S.clone, keepLooks('cd4'), mid, { kind: 'helper', who: 'helper', name: () => (stateNow() === 8 ? 'Memory helper T cell' : 'Helper T cell'), gloss: () => (stateNow() === 8 ? 'A copy of the helper, kept as memory.' : 'A copy of the matching helper T cell.'), fill: F.tone('cd4').text });
    const pLooks = (ang, seed) => ({
      s: (p, x, y) => F.plasmaCell(p, { x, y, r: R.plasma, ang, seed, secreting: true, emph: 'subject' }),
      c: (p, x, y) => F.plasmaCell(p, { x, y, r: R.plasma, ang, seed, secreting: false, emph: 'context' }),
      dead: (p, x, y) => F.dyingCell(p, { x, y, r: R.plasma * 0.8, entity: 'plasma', seed: 5, emph: 'context' }),
    });
    const pName = { kind: 'plasma', name: 'Plasma cell', gloss: () => (stateNow() === 7 ? 'Most plasma cells die after the infection.' : 'A B cell turned antibody factory: the first antibodies.'), fill: F.tone('bCell').text };
    actor('p1', S.p1, pLooks(208, 4), mid, pName);
    actor('p2', S.p2, pLooks(166, 7), mid, pName);
    actor('lp', S.lp, { s: (p, x, y) => F.plasmaCell(p, { x, y, r: R.lp, ang: 204, secreting: true, emph: 'subject' }) }, front, { kind: 'plasma', who: 'plasma', name: 'Long-lived plasma cell', gloss: 'In the bone marrow, it keeps antibodies in the blood for years.', fill: F.tone('bCell').text });
    // antibodies in the blood: far smaller than its cells and many, tumbling at every angle, in the plasma between them
    const inBlood = (() => {
      const q = F.rng(31), k = G.blood.along, room = G.blood.w / 2 - 6 - G.yBlood, [v0, v1] = G.bloodAt.abSpan, cells = [...G.blood.rbc.map((v) => [v, G.blood.red]), [G.bloodAt.k2, R.tBlood], ...(G.skip?.includes('k3') ? [] : [[G.bloodAt.k3, R.tBlood]])], out = [];
      for (const [i, v] of G.bloodAt.ab.entries()) { const [x, y] = ride(v); out.push([x, y, i * 137 - 70]); }
      for (let v = v0; v < v1; v += G.yBlood * (4.4 + 4 * q())) {
        const o = (q() - 0.5) * 2 * room, [x, y] = ride(v), p = k ? [x + o, y] : [x, y + o];
        if (cells.some(([c, r]) => Math.abs(c - v) < r + G.yBlood * 1.9) || out.some((b) => Math.hypot(b[0] - p[0], b[1] - p[1]) < G.yBlood * 3.4)) continue;
        out.push([...p, q() * 360]);
      }
      return out;
    })();
    const abs = (emph) => (p) => inBlood.forEach(([x, y, ang]) => F.yPin(p, { x, y, ang, size: G.yBlood, variant: 'antibody', emph }));
    actor('abBlood', [0, 0], { s: abs('subject'), c: abs('faint') }, front, { kind: 'antibody', who: 'antibody', name: 'Antibodies', keepOut: () => off('lp'), gloss: () => (stateNow() === 8 ? 'A raised, steady level in the blood for years.' : 'Made by plasma cells, carried by the blood.'), fill: ROLE.ab.text, pad: 8 });

    // ---- the killers that leave for the airway
    const kLooks = (extra, seed) => ({
      eff: (p, x, y) => F.tCell(p, { x, y, r: R.eff, kind: 'cd8', state: 'activated', polarity: W ? 90 : 180, emph: 'subject', seed }),
      blood: (p, x, y) => F.tCell(p, { x, y, r: R.tBlood, kind: 'cd8', state: 'activated', polarity: W ? 180 : -90, emph: 'subject', seed }),
      dead: (p, x, y) => F.dyingCell(p, { x, y, r: R.t * 0.8, entity: 'cd8', seed: seed + 2, emph: 'context' }),
      ...extra,
    });
    const kName = (key) => ({ kind: 'killer', who: 'killer', keepOut: () => (key === 'k1' ? off(...({ 6: ['c2', 'mac'], 7: ['c4'] }[stateNow()] || [])) : key === 'k2' && stateNow() === 6 ? off('c0') : []), name: () => (stateNow() === 8 ? 'Memory killer T cell' : 'Killer T cell'), gloss: () => ({ 5: 'Leaves the node in the lymph, then travels in the blood.', 6: key === 'k1' ? 'Its receptor found viral peptide on the infected cell’s MHC class I: it kills it.' : key === 'k2' ? 'The lining cell’s MHC class I shows only self: it passes on.' : 'Arriving from the blood.', 7: key === 'k1' ? 'Its receptor finds viral peptide on the last infected cell, but PD-1 bound by PD-L1 brakes it: the attack stays in proportion.' : 'Like most of its clone, it dies by apoptosis as the virus disappears.', 8: 'Stays in the airway as memory.' }[stateNow()] || 'A killer T cell.'), fill: F.tone('cd8').text });
    const chipB = [S.k1Brake[0] + R.t * 0.42 + P.r * 2.6 + (W ? 9 : 8), e.contact7[1] + 1];
    e.brakeChip = chipB;
    actor('k1', S.k1Dock, kLooks({
      dock: docked(dK.lifted, S.k1Dock, dK.a),
      brake: now((p, x, y) => { const g = shifted(p, S.k1Brake, [x, y]); g.append(dB.lifted); F.chip(g, { x: chipB[0], y: chipB[1], r: W ? 8.5 : 7, sign: -1, state: 'on' }); return dB.a; }),
      mem: (p, x, y) => F.tCell(p, { x, y, r: R.mem, kind: 'cd8', state: 'memory', seed: 4 }),
    }, 2), front, kName('k1'));
    actor('k2', S.k2Pass, kLooks({ pass: docked(dP.lifted, S.k2Pass, dP.a) }, 6), front, kName('k2'));
    actor('k3', S.k3Up, kLooks({ up: (p, x, y) => F.tCell(p, { x, y, r: R.t, kind: 'cd8', state: 'activated', polarity: -105, granules: 'rear', seed: 7 }) }, 7), front, kName('k3'));
    // the docked killer's recognition ring (step 6)
    const ring6 = F.g(front, { class: 'wt-a wt-ring6' });
    F.recognition(ring6, { x: e.contact6[0], y: e.contact6[1], r: rr, line: 'cd8', chipR: cr, ang: 0 });
    e.actors.ring6 = { key: 'ring6', w: ring6, home: [0, 0], looks: {}, obj: {}, alpha: true };
    actor('mt2', S.mt2, { mem: (p, x, y) => F.tCell(p, { x, y, r: R.mem, kind: 'cd8', state: 'memory', seed: 7 }) }, front, { kind: 'killer', who: 'killer', name: 'Memory killer T cell', gloss: 'Stays in the airway as memory.', fill: F.tone('cd8').text });
    dk.remove();

    // ---- the labels
    e.labels = Object.fromEntries(LABEL_KEYS.map((key) => [key, F.g(labs, { class: `wt-l wt-l-${key}` })]));
    const first = new Set([...PLACES, ...LABELS[1]]);
    drawLabels(e, (key) => first.has(key));
    wait(() => drawLabels(e, (key) => !first.has(key)));
    // ---- the loupes, drawn when the contacts are first asked for
    e.openLoupes = () => { e.openLoupes = null; drawLoupes(e, loupes, cones); };
    // ---- the clock, the ribbon and the sizes
    e.clock = F.clock(ribG, { x: G.clock[0], y: G.clock[1], value: HUD[stepNow()] });
    e.rib = ribbon(ribG, G.ribbon);
    if (W) realSizes(ribG, G.sizes); else realSizes(e.labels.sizes, G.sizes);
    e.rest = F.later(() => { todo.shift()?.(); if (todo.length) return false; names.sync(); return true; });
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
  /** where each label sits and what it points at, per layout: [x, y, anchor, to, from, via] (stage units) */
  function labelPos(e) {
    const { G, S, N, V } = e, A = G.air, M = G.marrow, R = G.R, xs = A.xs, B = V.ride, coat = coatOf(R.vir).out;
    const ex = (c, deg, out = 0) => F.polar(c[0], c[1], out, deg);
    // a point on the drawn outline of a player's look, where that look stands at `spot`
    const rim = (key, lk, deg, spot = null) => { const h = e.actors[key]?.obj[lk]; if (!h) return null; const [x, y] = h.edge(deg, -1); return spot ? [x + spot[0] - h.x, y + spot[1] - h.y] : [x, y]; };
    const crown = (i, u = 0) => [xs[i] + u, A.top - 5], f0 = N.follicles[0], ring = R.mem * 1.28;
    // the nearest of the clone's memory cells
    const kept = e.clone.filter((c) => c.keep), mem = (x, y) => { const c = kept.reduce((b, q) => (Math.hypot(q.x - x, q.y - y) < Math.hypot(b.x - x, b.y - y) ? q : b)); return ex([c.x, c.y], Math.atan2(y - c.y, x - c.x) / F.D2R, ring); };
    // the outermost copy of the clone in a direction, on its rim
    const cl = (deg, all = true) => { const [u, v] = F.polar(0, 0, 1, deg), c = e.clone.filter((q) => all || !q.keep).reduce((b, q) => (q.x * u + q.y * v > b.x * u + b.y * v ? q : b)); return ex([c.x, c.y], deg, c.r * 0.96); };
    if (G.name === 'desktop') {
      const LX = N.cx - N.rx - 14;   // the column left of the node
      return {
        pAir: [18, 66], pLym: [628, 262], pLymC: [676, 237, 'end'], pNode: [N.cx, 86, 'middle'], pBlood: [1140, 556, 'end'], pMarrow: [M.x + 46, M.y - 9],
        virus1: [100, 86, 'start', ex(S.l2, -32, R.vir * 1.5)], inf1: [196, 308, 'start', [xs[2] - 8, A.foot - 8]],
        ifn2: [506, 250, 'start', ex(G.ifn[4], -10, 8)], mac2: [38, 510, 'start', rim('mac', 's', 112)], dc2: [282, 456, 'start', rim('dc', 'imm', 98)], infl2: [330, 552],
        nk3: [506, 268, 'start', rim('nk', 's', -4)], tgt3: [214, 84, 'start', crown(3, 4)], killed3: [132, 298, 'start', rim('c1', 'a', 84)], dc3: [566, 420, 'start', rim('dc', 'mat', 84, S.dcL)], free3: [766, 142, 'end', ex([f0.x, f0.y], 200, f0.r * 0.62)],
        dc4: [LX, 412, 'end', rim('dc', 'n', 161)], h4: [LX, 350, 'end', rim('h1', 'act', 172)], k4: [964, 450, 'start', rim('k0', 'act', 84)], b4: [LX, 208, 'end', rim('b0', 'bound', 150)],
        lic4: [850, 428], help4: [S.h2[0] + R.tN + 16, S.h2[1] + 10], dc4c: [1022, 296, 'start', rim('dc', 'n', -30)],
        copies5: [LX, 378, 'end', cl(186)], plasma5: [LX, 456, 'end', rim('p1', 's', 182)], eff5: [974, 541, 'end', rim('k1', 'eff', 176, S.k1Eff)], ab5: [548, 548, 'start', [B(656)[0] - 5, B(656)[1] - 7]],
        kill6: [222, 354, 'start', rim('k1', 'dock', 96)], inf6: [208, 72, 'start', crown(2)], pass6: [22, 356, 'start', [e.selfAt[0] - R.t * 0.2, e.selfAt[1] + 1], [36, 340], [[54, e.selfAt[1] + 13]]], ab6: [506, 88, 'start', ex(S.f3, 10, coat)], mac6: [38, 510, 'start', rim('mac', 'take', 112)], mac6c: [38, 510, 'start', e.macVirAt, [122, 497]],
        die7: [LX, 396, 'end', cl(186, false)], die7c: [884, 290, 'start', cl(-96, false)], brake7: [506, 262, 'start', [e.brakeChip[0] + 9, e.brakeChip[1]]], clear7: [38, 510, 'start', rim('mac', 'eat', 112)], last7: [506, 170, 'start', [A.walls[5] - 3, 196]],
        memA8: [214, 390, 'start', [ex(S.mt2, 78, ring), ex(S.k1Mem, 122, ring)]], memN8: [LX, 378, 'end', mem(LX, 378)], memB8: [LX, 186, 'end', ex(S.b0Act, 172, ring)], lp8: [S.lp[0] + R.lp + 26, S.lp[1] - 4, 'start', rim('lp', 's', -16)], ab8: [898, 536, 'end', [B(952)[0] - 4, B(952)[1] - 8]],
      };
    }
    if (G.name === 'tablet') {
      const LL = 74;
      return {
        pAir: [16, 66], pLym: [500, 436, 'end'], pNode: [N.cx, 434, 'middle'], pBlood: [LL, 444], pMarrow: [M.x + M.w + 14, M.y + 22],
        virus1: [178, 94, 'start', ex(S.l2, -32, R.vir * 1.5)], inf1: [244, 308, 'start', [xs[2] - 6, A.foot - 8]],
        ifn2: [298, 326, 'start', ex(G.ifn[2], 90, 8)], mac2: [176, 378, 'start', rim('mac', 's', 14)], dc2: [326, 384, 'start', rim('dc', 'imm', 178)], infl2: [16, 292],
        nk3: [430, 302, 'start', rim('nk', 's', 14)], tgt3: [288, 92, 'start', crown(3)], killed3: [178, 302, 'start', rim('c1', 'a', 84)], dc3: [522, 366, 'end', rim('dc', 'mat', 156, S.dcL), [528, 388]], free3: [LL, 464, 'start', ex([f0.x, f0.y], 190, f0.r * 0.6)],
        dc4: [228, 726, 'start', rim('dc', 'n', 89)], h4: [164, 566, 'start', rim('h1', 'act', 180)], k4: [436, 720, 'start', rim('k0', 'act', 62)], b4: [LL, 468, 'start', rim('b0', 'bound', 160)], lic4: [212, 628], help4: [S.b0[0] + R.b + 14, S.b0[1] - 2],
        copies5: [404, 726, 'start', cl(92)], plasma5: [252, 728, 'start', rim('p1', 's', 84)], eff5: [LL, 702, 'start', rim('k1', 'eff', 96, S.k1Eff)], ab5: null,
        kill6: [340, 302, 'start', rim('k1', 'dock', 4)], inf6: [248, 78, 'start', crown(2)], pass6: [14, 100, 'start', crown(0)], ab6: [440, 92, 'start', ex(S.f3, 190, coat)], mac6: [212, 384, 'start', rim('mac', 'take', 20)], mac6c: [208, 347, 'start', e.macVirAt, [202, 388]],
        die7: [392, 726, 'start', cl(92, false)], brake7: [318, 306, 'start', rim('k1', 'brake', 176, S.k1Brake)], clear7: [186, 384, 'start', rim('mac', 'eat', 10)], last7: [580, 92, 'end', crown(4)],
        memA8: [270, 324, 'start', [ex(S.mt2, 0, ring), ex(S.k1Mem, 180, ring)]], memN8: [178, 566, 'start', mem(270, 566)], memB8: [LL, 468, 'start', ex(S.b0Act, 188, ring)], lp8: [M.x + M.w + 14, M.y + 44, 'start', rim('lp', 's', 4)], ab8: [LL, 490, 'start', [B(532)[0] + 6, B(532)[1]]],
      };
    }
    return {
      pAir: [12, 60], pLym: [262, 397, 'end'], pNode: [152, 389, 'middle'], pBlood: [40, 384], pBloodC: [42, 492], pMarrow: [40, 692],
      virus1: [92, 90, 'start', ex(S.l2, -40, R.vir * 1.5)], inf1: [100, 246, 'start', [xs[2] - 5, A.foot - 6]],
      ifn2: [124, 268, 'start', ex(G.ifn[1], 90, 7)], mac2: [12, 268, 'start', rim('mac', 's', -100)], dc2: [234, 297, 'start', rim('dc', 'imm', -46)], infl2: [12, 234],
      nk3: [168, 282, 'start', rim('nk', 's', 100)], tgt3: [122, 74, 'start', crown(3)], killed3: [48, 246, 'start', rim('c1', 'a', 84)], dc3: [262, 336, 'end', rim('dc', 'mat', 156, S.dcL), [268, 364]], free3: [92, 502, 'start', ex([f0.x, f0.y], 100, f0.r * 0.6)],
      dc4: [130, 682, 'start', rim('dc', 'n', 89)], h4: [40, 650, 'start', rim('h1', 'act', 104)], k4: [236, 650, 'start', rim('k0', 'act', 70)], b4: [40, 405, 'start', rim('b0', 'bound', 196)], lic4: [130, 700], help4: [S.b0[0] + R.b + 16, S.b0[1] + 46],
      copies5: [172, 650, 'start', cl(92)], plasma5: [142, 704, 'start', rim('p2', 's', 128)], eff5: [40, 650, 'start', rim('k1', 'eff', 90, S.k1Eff)], ab5: [46, 411, 'start', [B(410)[0] + 5, B(410)[1] - 2]],
      kill6: [150, 282, 'start', rim('k1', 'dock', 90)], inf6: [152, 71, 'start', crown(2)], pass6: [12, 282, 'start', [e.selfAt[0] - R.t * 0.2, e.selfAt[1] + 1], [15, 268], [[17, e.selfAt[1] + 9]]], ab6: [12, 94, 'start', ex(S.f1, 212, coat)], mac6: [160, 332, 'start', rim('mac', 'take', 20)], mac6c: [48, 403, 'start', e.macVirAt],
      die7: [130, 650, 'start', cl(92, false)], brake7: [227, 281, 'start', [e.brakeChip[0] + 4, e.brakeChip[1] + 6], [315, 270]], clear7: [142, 342, 'start', rim('mac', 'eat', 10)], last7: [316, 86, 'end', crown(4)],
      memA8: [96, 285, 'start', [ex(S.mt2, 90, ring), ex(S.k1Mem, 130, ring)]], memN8: [92, 502, 'start', mem(190, 502)], memB8: [40, 408, 'start', ex(S.b0Act, 188, ring)], lp8: [S.lp[0] + R.lp + 12, S.lp[1] - 3, 'start', rim('lp', 's', -16)], ab8: [40, 623, 'start', [B(612)[0] + 5, B(612)[1]]],
    };
  }

  /** the labels `which(key)` picks, drawn into their groups */
  function drawLabels(e, which) {
    const { G } = e, small = G.name === 'compact', lt = (k) => F.tone(k).text;
    const pos = labelPos(e);
    // text and colour of every label (its place and target come from labelPos)
    const DEF = {
      pAir: { caps: 'Airway' }, pLym: { caps: 'Lymph' }, pLymC: { caps: 'Lymph' }, pNode: { caps: 'Lymph node' }, pBlood: { caps: 'Blood' }, pBloodC: { caps: 'Blood' }, pMarrow: { caps: small ? ['Bone', 'marrow'] : 'Bone marrow' },
      virus1: { name: 'Virus', fill: ROLE.virus.text },
      inf1: { name: 'Infected lining cell', gloss: ['the virus copies itself inside'], fill: lt('healthy') },
      ifn2: { name: 'Interferons', gloss: ['the antiviral alarm'], fill: lt('healthy') },
      mac2: { name: 'Macrophage', gloss: ['senses the virus,', 'releases cytokines'], fill: lt('macrophage') },
      dc2: { name: 'Dendritic cell', gloss: ['senses the virus'], fill: lt('dc') },
      infl2: { caps: 'Inflamed', fill: lt('macrophage') },
      nk3: { name: 'NK cell', gloss: ['no T-cell receptor'], fill: lt('nk') },
      tgt3: { name: 'Less MHC I, stress signals', fill: lt('healthy') },
      killed3: { name: 'Killed', gloss: ['by an NK cell'], fill: INK.type2 },
      dc3: { name: 'Dendritic cell', gloss: ['matured, carries', 'viral proteins'], fill: lt('dc') },
      free3: { name: 'Free virus', gloss: ['drained to a', 'B-cell follicle'], fill: ROLE.virus.text },
      dc4: { name: 'Dendritic cell', gloss: small ? [] : ['shows viral peptides'], fill: lt('dc') },
      dc4c: { name: 'Dendritic cell', gloss: ['shows viral', 'peptides'], fill: lt('dc') },
      h4: { name: 'Helper T cell', gloss: ['reads MHC II'], fill: lt('cd4') },
      k4: { name: 'Killer T cell', gloss: ['reads MHC I'], fill: lt('cd8') },
      b4: { name: 'B cell', gloss: small ? ['bound', 'the virus'] : ['bound the virus'], fill: lt('bCell') },
      lic4: { sign: 'Licensed', gloss: small ? ['primes killers more strongly'] : ['primes killers', 'more strongly'], fill: lt('dc') },
      help4: { sign: 'Help' },
      copies5: { name: 'Thousands of copies', gloss: ['of each matching cell'], fill: lt('cd8') },
      plasma5: { name: 'Plasma cells', gloss: ['the first antibodies'], fill: lt('bCell') },
      eff5: { name: small ? ['Efferent lymph', '→ blood'] : 'Efferent lymph → blood', gloss: ['killer T cells leave'], fill: lt('lymph') },
      ab5: { name: 'Antibodies', fill: ROLE.ab.text },
      kill6: { name: 'Killer T cells', gloss: ['arrived by the blood'], fill: lt('cd8') },
      inf6: { name: 'Infected: being killed', gloss: small ? ['its MHC I shows', 'viral peptide'] : ['its MHC I shows viral peptide'], fill: lt('healthy') },
      pass6: { name: 'Healthy: passed', gloss: small ? ['its MHC I shows', 'only self'] : ['its MHC I shows only self'], fill: lt('healthy') },
      ab6: { name: 'Antibodies', gloss: ['coat free virus'], fill: ROLE.ab.text },
      mac6: { name: 'Macrophage', gloss: ['takes coated virus', 'by antibody tails'], fill: lt('macrophage') },
      mac6c: { name: 'Fc · Fc receptor', gloss: small ? ['the macrophage grips', 'the antibodies’ tails;', 'some antibody drugs', 'use it'] : !G.wide ? ['the macrophage', 'grips the', 'antibodies’ tails;', 'some antibody', 'drugs use it'] : ['the macrophage grips the', 'antibodies’ tails; some', 'antibody drugs use it'], fill: lt('macrophage') },
      die7: { name: 'Most expanded T cells die', gloss: ['as the virus disappears'], fill: lt('cd8') },
      die7c: { name: 'Most expanded T cells die', gloss: ['as the virus disappears'], fill: lt('cd8') },
      brake7: { name: 'PD-1 brake', gloss: ['keeps the attack', 'in proportion'], fill: ROLE.brake.text },
      last7: { name: 'One of the last infected cells', gloss: ['the virus is nearly gone'], fill: lt('healthy') },
      clear7: { name: 'Macrophage', gloss: ['clears the dead cells'], fill: lt('macrophage') },
      memA8: { name: 'Memory T cells', gloss: ['stay in the airway'], fill: lt('cd8') },
      memN8: { name: 'Memory T cells', gloss: ['more than the clone', 'began with'], fill: lt('cd8') },
      memB8: { name: small ? ['Memory', 'B cells'] : 'Memory B cells', fill: lt('bCell') },
      lp8: { name: 'Long-lived plasma cell', gloss: ['antibodies for years'], fill: lt('bCell') },
      ab8: { name: 'Antibodies', gloss: ['a steady level'], fill: ROLE.ab.text },
    };
    const B = F.labelBatch();   // the labels measured in one pass
    for (const [key, o] of Object.entries(DEF)) {
      const pp = pos[key];
      if (!pp || !which(key)) continue;
      const [x, y, anchor, to, from, via] = pp, g = e.labels[key];
      if (o.caps) [].concat(o.caps).forEach((w, i) => F.caps(g, x, y + i * 14, w, { fill: o.fill || INK.type2, anchor: anchor || null }));
      else if (o.sign) {
        // (a label to the name card too: covered, it goes whole, its chip with its words)
        const w = F.g(g, { class: 'fk-label' });
        signWord(w, { x, y, word: o.sign, to: to || null });
        if (o.gloss) F.lines(w, x, y + 18, o.gloss, 'fk-gloss', { fill: o.fill || INK.type2 });
      } else {
        // (a name that runs on over a second line: the rest is written into the label's block before it is measured)
        const [name, more] = [].concat(o.name), gloss = o.gloss || [], fill = o.fill || INK.type;
        const L = B.add(g, { x, y, name, gloss: more ? [] : gloss, anchor: anchor || 'start', fill, to: to || null, from: from || null, via: via || null });
        if (more) { F.lines(L.grp, x, y + 17, [more], 'fk-name', { fill }); if (gloss.length) F.lines(L.grp, x, y + 34, gloss, 'fk-gloss', { fill: INK.type2 }); }
      }
    }
    B.end();
  }

  // ---------------------------------------------------------------- the loupes (contacts on)
  function drawLoupes(e, layer, coneLayer) {
    const { G } = e;
    const W = G.wide;
    const lt = (k) => F.tone(k).text;
    const mk = (i, from, top, bottom, build) => {
      const Q = G.loupe[i], s = Q.s, Rr = Q.r;
      const g = F.g(layer, { class: `wt-lp wt-lp${i}` });
      const src = { x: from[0], y: from[1], r: W ? 15 : 13 };
      const lp = F.loupe(g, { cx: Q.cx, cy: Q.cy, r: Rr, from: src, connector: false, k: 1, layout: G.name });
      // the lines from the source's ring to the loupe, by the angles they leave the one and reach the other at: laid
      // so that they pass clear of the cells in contact
      const cone = F.g(coneLayer, { class: `wt-cone wt-cone${i}` });
      for (const [a, b] of Q.cone) { const p = F.polar(src.x, src.y, src.r, a), q = F.polar(Q.cx, Q.cy, Rr, b); F.el('line', { x1: fx(p[0]), y1: fx(p[1]), x2: fx(q[0]), y2: fx(q[1]), stroke: INK.lead, 'stroke-width': 1 }, cone); }
      const I = lp.inner, th = SYN.th * s;
      // the two cells, their outer faces a cleft apart (contactGround); fT: the upper one's outer face (local units)
      const C = F.contactGround(I, { box: [-Rr, -Rr, Rr, Rr], s, top: top[0], bottom: bottom[0], face: Q.fT, round: Rr });
      const { yTf, yBf: yCf, yT, yB: yC } = C;
      F.caps(g, Q.cx, Q.cy - Rr + (Q.capT ?? 28), top[1], { anchor: 'middle', fill: lt(top[0]) });
      F.caps(g, Q.cx, Q.cy + Rr - 18, bottom[1], { anchor: 'middle', fill: lt(bottom[0]) });
      build({ g, I, lp, Q, s, yT, yTf, yCf, yC, th, Rr, yG: Q.cy + yC + 22 });
      e.lp[i] = Object.assign([g, cone], { shown: 0 });
      F.setAlpha(e.lp[i], 0);
    };
    // a drug's one line: beside the loupe on wide stages (a label with a leader), inside it on narrow ones
    const drugLine = (g, Q, lines, to, side, via = null) => {
      if (W) F.label(g, { x: side < 0 ? Q.cx - Q.r - 14 : Q.cx + Q.r - 30, y: Q.cy + Q.r - (side < 0 ? 52 : 32), anchor: side < 0 ? 'end' : 'start', name: lines[0], gloss: lines.slice(1), fill: INK.type2, to, via });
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
      F.cd40Pair(I, { x: xs[2], yT: yTf, yA: yCf, s });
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
      // CD28's rival, waiting beside the pair, and the drug's leader to its open face
      const rival = F.ctla4(I, { x: Q.rival, y: yTf, s, dir: 1, labels: false, emph: 'context' }), xm = Q.cx + rival.at.face[0], rivalAt = [xm, Q.cy + rival.at.face[1] + 3];
      F.text(g, Q.cx + Q.rival, Q.cy + yT - th / 2 - 7, 'CTLA-4', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
      if (G.name === 'tablet') F.label(g, { x: 14, y: Q.cy + yC - 1, name: 'Anti-CTLA-4', gloss: ['blocks CTLA-4, CD28’s', 'rival for B7 (Chapter 8)'], fill: INK.type2, to: rivalAt, via: [[Q.cx - Q.r * 0.8, Q.cy + yC + th / 2 + 8], [xm, Q.cy + yC + th / 2 + 8]] });
      else drugLine(g, Q, ['Anti-CTLA-4', 'blocks CTLA-4, CD28’s', 'rival for B7 (Chapter 8)'], rivalAt, -1, [[xm, yG + 12]]);
    });
    // step 6: the killer's receptor on viral peptide–MHC I, with CD8, and its "+" in the killer
    mk(6, e.contact6, ['cd8', 'Killer T cell'], ['healthy', 'Infected cell'], ({ g, I, Q, s, yT, yTf, yCf, th, yG }) => {
      const m1 = F.mhc1(I, { x: 0, y: yCf, s, dir: -1, peptide: 'foreign', labels: false });
      F.tcr(I, { x: 0, y: yTf, s, dir: 1, labels: false });
      F.cd8(I, { beside: m1, y: yTf, s, dir: 1, labels: false });
      const pk = m1.at.groove;
      const cr = W ? 9 : 8;
      F.recognition(I, { x: pk[0], y: pk[1], r: 3.2 * s, line: 'cd8', chip: false });
      F.chip(I, { x: 0, y: yT - th / 2 - 5 - cr, r: cr, sign: 1, state: 'on' });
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
      F.cd8(I, { beside: m1, y: yTf, s, dir: 1, labels: false, emph: 'context' });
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
      drugLine(g, Q, ['Anti-PD-1 / PD-L1', 'block this pair', '(Chapter 8)'], [Q.cx + xp + 1.8 * s, Q.cy + yCf - 2.5 * s], 1);
    });
  }

  // ---------------------------------------------------------------- states
  const resolve = (spot) => (spot == null ? null : Array.isArray(spot) ? spot : E.S[spot]);
  function offsetOf(a, entry) {
    const spot = Array.isArray(entry) ? resolve(entry[1]) : null;
    return spot ? [spot[0] - a.home[0], spot[1] - a.home[1]] : [0, 0];
  }
  function setState(s) {
    // the moved actors' transforms read first, from one layout (F.readTransforms), and every opacity
    // written as GSAP writes it (F.setAutoAlpha), so the steps' fades read their start from the element
    F.readTransforms(gsap, Object.keys(PLAN).map((key) => E.actors[key]).filter((a) => a && !a.alpha).map((a) => a.w));
    for (const [key, row] of Object.entries(PLAN)) {
      const a = E.actors[key];
      if (!a) continue;
      const v = row[s];
      if (a.alpha) { F.setAutoAlpha(a.w, typeof v === 'number' ? v : 0); continue; }
      const lk = lookAt(key, s), ck = canon(key, s);
      for (const lg of new Set(Object.values(a.looks))) F.setAutoAlpha(lg, lg === a.looks[ck] ? 1 : 0);
      F.setAutoAlpha(a.w, lk ? 1 : 0);   // an actor with no look is hidden whole, so its name's hit pad is too
      const [dx, dy] = offsetOf(a, v);
      gsap.set(a.w, { x: dx, y: dy });
    }
    const on = labelSet(s);
    for (const [k, n] of Object.entries(E.labels)) F.setAutoAlpha(n, on.has(k) ? 1 : 0);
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
    F.setAutoAlpha(rb.head, s ? 1 : 0);
    rb.bands.t.onLab.setAttribute('transform', rb.nameAt(s));
    for (const k of Object.keys(BANDS)) { const on = ACTIVE[s].includes(k); F.setAutoAlpha(rb.bands[k].on, on ? 1 : 0); F.setAutoAlpha(rb.bands[k].off, on ? 0 : 1); }
    const z = zoneOf(s);
    rb.zones.forEach((Z, i) => { F.setAutoAlpha(Z.on, i === z ? 1 : 0); F.setAutoAlpha(Z.off, i === z ? 0 : 1); });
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
      const c0 = canon(key, p), c1 = canon(key, s), same = a.looks[c0] === a.looks[c1];
      const tf = moves && l0 ? at + (o.fade ?? dur * 0.6) : at;
      if (l0 && l1) {
        // (`swap`: a replacement, not a change: the old look leaves before the new one arrives)
        if (!same) { fade(a.looks[c0], 0, tf, 0.45); fade(a.looks[c1], 1, tf + 0.1 + (o.swap ?? 0), 0.5); }
      } else if (l1) {
        // appearing: the right look under the hidden wrapper, then the wrapper fades in
        if (!same) { tl.set(a.looks[c0], { autoAlpha: 0 }, tf); tl.set(a.looks[c1], { autoAlpha: 1 }, tf); }
        fade(a.w, 1, tf + 0.05, 0.5);
      } else if (l0) fade(a.w, 0, tf, 0.45);
      else if (!same) { tl.set(a.looks[c0], { autoAlpha: 0 }, at); tl.set(a.looks[c1], { autoAlpha: 1 }, at); }
    }
    // the ribbon: the playhead walks to this step's time; the bands in play deepen
    const rb = E.rib;
    if (p === 0) fade(rb.head, 1, 0, 0.3);
    tl.fromTo(rb.head, { attr: { transform: rb.place(STEP_U[p]) } }, { attr: { transform: rb.place(STEP_U[s]) }, duration: 1.2, ease: MOVE }, 0);
    if (rb.nameAt(p) !== rb.nameAt(s)) tl.to(rb.bands.t.onLab, { attr: { transform: rb.nameAt(s) }, duration: 0.6, ease: MOVE }, 0.3);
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
  const ALPHA_AT = { rings4: { 4: 1.6 }, ring6: { 6: 2.8 }, macVir: { 6: 1.0 }, marrow: { 8: 0.4 } };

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
    if (contacts && E.openLoupes) { E.rest.flush(); E.openLoupes(); }
    const s = i + 1, cover = coverSet(s);
    // (a cell goes with the one it is docked on)
    if (cover.has('b0') || cover.has('h2')) for (const k of ['b0', 'h2', 'ringB']) cover.add(k);
    // on stacked maps the loupes of steps 6 and 7 take the node's place, which leaves with its vessels and its cells
    const aside = !E.G.wide && contacts && (s === 6 || s === 7);
    if (aside) for (const k of IN_NODE) cover.add(k);
    // the lymph vessel that runs under a loupe is its ground while it is up (for the label audit)
    E.lymph.grp.toggleAttribute('data-fk-ground', !!(contacts && E.G.loupe[s] && E.G.wide));
    for (const a of Object.values(E.actors)) {
      if (!a.o) continue;
      const hide = cover.has(a.key);
      if (!!a.covered !== hide) { a.covered = hide; F.setAlpha(a.o, hide ? 0 : 1); }
    }
    const tw = [], show = (g, v) => {
      if ((g.shown ?? 1) === v) return;
      g.shown = v;
      if (!animate || ctx.reducedMotion) F.setAlpha(g, v);
      else tw.push(gsap.to(g, { autoAlpha: v, duration: 0.4, delay: v ? 0.3 : 0, ease: F.EASE.fade, onComplete: () => F.setAlpha(g, v) }));
    };
    for (const [k, g] of Object.entries(E.lp)) show(g, contacts && Number(k) === s ? 1 : 0);
    show(E.lymphSide, aside ? 0 : 1);
    // the crowd clears where a name stands in the node while the loupe is open
    for (const [k, g] of Object.entries(E.lensBay)) if (g.length) show(g, contacts && Number(k) === s ? 0 : 1);
    if (tw.length) lpTween = gsap.timeline({ onComplete: () => names.sync() }).add(tw, 0);
  }

  // ---------------------------------------------------------------- controls
  const fact = ctx.h('p', { class: 'wt-fact', hidden: true });
  const closing = ctx.h('p', { class: 'wt-closing', hidden: true, html: CLOSING });
  const hint = ctx.h('span', { class: 'wt-hint', text: 'Tap or click any cell to see what it did.', hidden: true });
  function syncControls(i) {
    E.clock.set(HUD[i] ?? HUD[0]);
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
    draw: (root, L) => { E?.rest.cancel(); E = draw(root, L); if (stepNow() > 0) E.rest.flush(); },
    onLayout: () => { names.hide(); stepper?.rebuild(); if (stepper) { syncControls(stepper.index); syncLoupes(stepper.index, false); } names.sync(); },
  });

  stepper = ctx.ui.stepper({
    steps: Array.from({ length: 8 }, (_, i) => ({ enter: (tl) => enterStep(tl, i) })),
    reset,
    defaults: { duration: 0.9, ease: MOVE },
    onChange(i) {
      if (i > 0) E.rest.flush();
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
    destroy() { names.hide(); E?.rest.cancel(); lpTween?.kill(); fact.remove(); closing.remove(); hint.remove(); },
  };
}

/** the curve parameter nearest a point */
function nearestT(c, [x, y]) {
  let best = 0, bd = Infinity;
  for (let i = 0; i <= 200; i++) { const [px, py] = c.at(i / 200); const d = Math.hypot(px - x, py - y); if (d < bd) { bd = d; best = i / 200; } }
  return best;
}
