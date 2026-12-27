// ch02-macrophage-spectrum · Figure 2.4 "Fight mode, repair mode", on the Focus kit (assets/js/focus/).
//
// One large macrophage at work in a piece of tissue that is always there: a venule along the foot of the
// plate, the body's own cells in its upper corners, a fibroblast by a gap in the collagen. Fight is to its
// left and repair to its right in every layout. The cell is the same cell at every position of the slider:
// orange, ruffled, never at rest (FORM). What changes is what it reaches for (two arms toward the bacteria
// at the fight end, one long arm toward the new capillary at the repair end), what it holds (bacteria, or
// dead neutrophils) and what it sends out. Neither side is ever empty: where bacteria came in, dead
// neutrophils wait to be cleared; where fibres are laid, torn ones lie before.
//   fight    bacteria are engulfed whole and broken into pieces; its cytokines run down to the venule, and
//            neutrophils squeeze out through the wall and crawl up to it
//   repair   the venule sprouts a capillary toward it, and the fibroblast lays collagen under the sprout
//   below    one helper T cell docked on its rim: MHC class II meets the T cell's receptor ("+"), and the
//            macrophage's own IL-10 and TGF-β reach it ("−")
// It is the largest cell, with the heaviest outline and the deepest colour on the stage. The tissue and
// the six job names keep their places; two of the names stand in the venule, under what they name.
//
// The slider "Signals in the neighborhood" sets s, 0 (fight end) to 1 (repair end), on a spring
// (F.settle): everything drawn is a function of the spring's s, so the picture is right at every value,
// not only at the named states. Each counted item fades in or out at its own slot over a short band of s
// (model()). "Place it in a tumor" springs a second value, tu: the cells in the corners become cancer
// cells, in a low-oxygen stipple named on itself; their signals run from the nearest one to the
// macrophage's rim; the sprout turns to them; PD-L1–PD-1 pairs meet at the contact with the T cell. The
// macrophage keeps its colour. The toggle glides the slider once to 0.75 if it is below.
// PD-L1 does not follow the slider (IFN-γ, a fight signal, is its strongest inducer): along the
// slider the T cell is quieted by the macrophage's IL-10 and TGF-β.
// A job's name has three strengths, set by its output (jobs()): pale grey and bare at zero; a tone
// halfway between its colour and grey, bare and without a leader, when one item is left; its colour,
// gloss and leader when more (darkest to palest in greyscale too). A signal that is off is an empty
// dashed ring, "+" and "−" alike. At the two ends (not in a tumor) the mode line names the textbook
// labels, 'M1' and 'M2'.
//
// Captions are the draft's steps (content/drafts/02-innate.md), in this order: fight (s < 0.33),
// in between (0.33–0.66), repair (s > 0.66), tumor (toggle on). Hover, tap or keyboard names every
// part (F.namer: a ring and a card inside the plate).
import * as F from '../focus/index.js';

const ID = 'ch02-macrophage-spectrum';
const { INK, PEN, I, g, el, fx, tone, mix, polar, D2R, clamp } = F;

const S0 = 0.3;        // the slider on load
const TUMOR_S = 0.75;  // where the tumor's signals push it: toward, not at, the repair end

// readout and caption breaks agree: 0.33 and 0.66
const READ = (v) => (v < 0.15 ? 'Fight end' : v < 0.33 ? 'Mostly fight' : v <= 0.66 ? 'Mixed' : v <= 0.85 ? 'Mostly repair' : 'Repair end');
const capIndex = (s, tumor) => (tumor ? 3 : s < 0.33 ? 0 : s <= 0.66 ? 1 : 2);
// at the two ends the textbook labels the caption speaks of; never in a tumor (a tumour-associated
// macrophage is not "M2")
const modeWord = (s, tumor) => (s < 0.15 ? (tumor ? 'fight mode' : 'fight mode, the ‘M1’ end') : s < 0.33 ? 'mostly fight' : s <= 0.66 ? 'in between'
  : tumor && s <= 0.85 ? 'pushed toward repair' : s <= 0.85 ? 'mostly repair' : tumor ? 'repair mode' : 'repair mode, the ‘M2’ end');

// ------------------------------------------------------------------ the model: every count from s
// Each counted item has a slot and a threshold in s; it fades over BAND around it. "off" items are the
// fight outputs (there below their threshold), "on" items the repair outputs (there above it).
const BAND = 0.05;
const offAt = (s, t) => clamp((t - s) / BAND + 0.5, 0, 1);
const onAt = (s, t) => clamp((s - t) / BAND + 0.5, 0, 1);
const up = (v, a, b) => clamp((v - a) / (b - a), 0, 1);
const sum = (a) => a.reduce((x, y) => x + y, 0);
// Thresholds sit clear of the named states (0, 0.1, 0.2, 0.3, 0.32, 0.33, 0.5, 0.66, 0.67, 0.75, 1), so no
// named state shows an item half faded. BUSY: the stretches round them; run() steps over these.
const BUSY = [[0.073, 0.127], [0.173, 0.227], [0.273, 0.357], [0.473, 0.527], [0.633, 0.697], [0.723, 0.777]];
/** n thresholds from a to b, even but for the BUSY stretches */
const run = (n, a, b) => Array.from({ length: n }, (_, i) => { const t = a + ((b - a) * i) / (n - 1), q = BUSY.find(([u, v]) => t > u && t < v); return q ? (t - q[0] < q[1] - t ? q[0] : q[1]) : t; });
const TH = {
  ifn: [0.87, 0.62, 0.42, 0.25],                          // IFN-γ dimers arriving (off)
  calm: [0.15, 0.27, 0.4, 0.56, 0.71, 0.9],               // calm-down and repair signals arriving (on)
  cup: 0.62, free: [0.46, 0.42, 0.38, 0.24, 0.16, 0.06],  // a bacterium in the cup, free ones queueing (off)
  whole: 0.58, whole2: 0.36, pieces: 0.9,                 // phagosomes: a whole bacterium, a second, one in pieces (off)
  rec: run(14, 0.92, 0.14),                               // its cytokines, from the cell out to the venule (off)
  neut: [0.84, 0.42],                                     // neutrophils: the one nearest it stays longest (off)
  mhc: [9, 0.45, 0.25],                                   // MHC II–TCR contacts; the first stays at every s (off)
  ring: 0.7,                                              // the recognition ring and its "+" (off)
  quiet: [0.36, 0.54, 0.62, 0.84],                        // its IL-10 and TGF-β reaching the T cell, nearest first (on)
  vegf: [0.15, 0.27, 0.42, 0.58, 0.72],                   // its signals for the sprout, nearest the cell first (on)
  fibDots: [0.22, 0.4, 0.57, 0.8],                        // its growth factors reaching the fibroblast, nearest it first (on)
  fibres: [0.08, 0.24, 0.37, 0.44, 0.56, 0.61, 0.8, 0.9], // collagen fibres (on)
  torn: [0.24, 0.42, 0.55],                               // torn fibres, gone as new ones are laid over them (off)
  dead: [0.56, 0.87, 0.71],                               // dead neutrophils waiting to be cleared; the second lies where one still crawls until 0.84 (on)
  eaten: 0.63, eaten2: 0.8,                               // a dead neutrophil, eaten (whole by 0.66, so it shows across the repair band); scraps of another (on)
  cupDead: 0.71,                                          // a dead neutrophil in the cup, where the bacterium was (on)
  vac: [0.4, 0.55, 0.7],                                  // the repair form's extra vacuoles (on)
};
function model(s, tu) {
  const nt = 1 - tu, off = (l) => l.map((t) => offAt(s, t)), on = (l) => l.map((t) => onAt(s, t));
  return {
    s, tu,
    ifn: off(TH.ifn), calm: on(TH.calm),
    cup: offAt(s, TH.cup), free: off(TH.free), whole: offAt(s, TH.whole), whole2: offAt(s, TH.whole2), pieces: offAt(s, TH.pieces),
    rec: off(TH.rec), neut: off(TH.neut), mhc: off(TH.mhc),
    ring: offAt(s, TH.ring),                               // a tumor macrophage dragged to the fight end can be re-educated
    quiet: on(TH.quiet), vegf: on(TH.vegf), fibDots: on(TH.fibDots), fibres: on(TH.fibres), torn: off(TH.torn),
    pd: tu,                                                // PD-L1–PD-1 pairs: the tumor only
    // the dead neutrophils, waiting, in the cup and eaten: not in the tumor
    dead: TH.dead.map((t) => onAt(s, t) * nt), cupDead: onAt(s, TH.cupDead) * nt, eaten: onAt(s, TH.eaten) * nt, eaten2: onAt(s, TH.eaten2) * nt,
    // the sprout: toward the cell, or in the tumor toward a cancer cell, which it reaches by 0.75
    grow: nt * up(s, 0.12, 0.95) + tu * up(s, 0.05, 0.7),
  };
}
// how much of each job is being done (the labels' strength), read from the drawn (spring) values:
// 0 none (named in grey, bare), 1 low (one item left: a middle strength, no gloss), 2 high (its colour
// and its gloss). The same rule along the whole slider and in the tumor.
const level = (n, hi = 1.5) => (n < 0.5 ? 0 : n < hi ? 1 : 2);
const jobs = (m) => ({
  kills: level(m.cup + sum(m.free) + m.whole + m.pieces),   // the tumor's 0.75: one digesting phagosome
  recruits: level(sum(m.neut)),                               // the tumor's 0.75: one, not drawn there (its cytokines show it)
  activates: m.ring < 0.5 ? 0 : level(sum(m.mhc)),            // ringed contacts
  quiets: m.pd > 0.5 ? 2 : level(sum(m.quiet)),
  grows: m.grow <= 0.1 ? 0 : m.grow < 0.4 ? 1 : 2,            // the sprout's length
  rebuilds: level(sum(m.fibres), 2.5),                         // one or two fibres: low
  danger: level(sum(m.ifn) + sum(m.free)),                     // the tumor's 0.75: the lone IFN-γ
  calm: m.tu > 0.5 ? 2 : level(sum(m.calm)),
});

// ------------------------------------------------------------------ layouts (1 unit = 1 px)
const LAYOUTS = { desktop: { w: 1152, h: 660 }, tablet: { w: 600, h: 660 }, compact: { w: 328, h: 588 } };

// One plan at three sizes: signals in from the upper corners, the macrophage in the middle, the T cell
// under it, fight on the left and repair on the right, the venule along the foot with the names of the two
// jobs that start there. In every table: [x, y, …] in px, angles in degrees (0 right, 90 down).
//   mac      the macrophage; T: the cell docked under it (gap: between the membranes; step: between pairs;
//            chip: how far out the signs stand)
//   bl, bw   a bacterium; free: [x, y, angle], the next to be taken first
//   ifn      the IFN-γ dimers, the one at the rim first; calm: from the rim (a) to the name (b), two abreast
//   tsig     in a tumor: from the rim to the cancer cell that sends them
//   rec      its cytokines, from the cell to the venule, widening from w0 to w1; keep: boxes they stay off
//   neut     the crawling neutrophil, then the one in the wall (t: where on the vessel, k: how far through)
//   dead     [x, y, r]: dead neutrophils waiting
//   sprout   root and course toward the macrophage (n) and toward the tumor (t); vegfT: the macrophage's signals to it there
//   fib      the fibroblast; fibDots: the growth factors on their way to it, the nearest it first; fibres: where the
//            collagen is laid; torn: [x, y, length, angle]
//   cells    [x, y, r, seed, MHC class I pins, tumor only]: the tissue's own cells, and the cancer cells that stand
//            in their places when the figure is set in a tumor; the first is the one that sends the signals.
//   oxy      for each of those groups, discs [x, y, r] that carry its low oxygen on past its cells, to the macrophage;
//            oxyRing: the ring that names it, round its label
const GD = {
  mac: { x: 560, y: 242, r: 166 },
  T: { r: 60, gap: 43, step: 25.5, ps: 1.75, chip: 101, chipR: 12 },
  sig: 1.5, k: 1, bl: 40, bw: 16.5,
  free: [[372, 150, 18], [318, 126, -14], [262, 162, 28], [214, 116, 4], [312, 174, 40], [170, 166, -24]],
  ifn: [[470, 76], [404, 54], [330, 62], [256, 42]],
  calm: { a: [688, 104], b: [776, 58], w: 26 }, tsig: { a: [748, 154], b: [834, 146], w0: 42, w1: 48, n: 9 },
  rec: { a: [396, 308], b: [150, 548], w0: 30, w1: 92, keep: [[274, 428, 472, 494]] },
  vessel: { pts: [[-70, 622], [180, 618], [560, 634], [900, 622], [1222, 604]], w: 124, z: 1.5, rbc: [[330, 638, 'side', 74], [392, 610, 'tilt', 24], [436, 640, 'tilt', -38], [546, 620, 'face', 0], [592, 642, 'side', 14], [704, 616, 'tilt', -30], [764, 642, 'face', 0], [840, 608, 'side', 52], [886, 640, 'tilt', 66]], rr: 23 },
  neut: { crawl: [258, 370, 50, -36], wall: { t: 0.246, r: 44, k: 0.66 } },
  dead: [[286, 132, 38], [252, 388, 36], [150, 470, 31]],
  sprout: { root: [1092, 612], n: { via: [1062, 376], to: [806, 338] }, t: { via: [1082, 470], to: [1064, 342] }, w: 34 },
  vegfT: [[826, 362], [878, 370], [916, 388], [968, 402], [1008, 420]],
  fib: { x: 908, y: 454, len: 118, w: 21, ang: -5 }, fibres: { x0: 842, x1: 1016, y: 510, gap: 10 }, torn: [[878, 484, 78, 14], [966, 506, 96, -14], [888, 538, 88, -5]],
  fibDots: [[844, 456], [806, 432], [770, 406], [732, 374]],
  cells: [
    [[906, 174, 66, 5, [[118, 'mhc']]], [1037, 160, 64, 3, []], [962, 290, 64, 7, [[150, 'neo']]], [1088, 270, 66, 8, [[62, 'mhc']]], [1160, 158, 62, 11, []], [1200, 300, 64, 4, []]],
    [[26, 152, 64, 2, [[8, 'mhc']]], [80, 266, 62, 9, [[-14, 'neo']]], [-34, 280, 62, 6, []], [22, 384, 64, 12, []], [118, 376, 55, 15, [[24, 'mhc']], true]],
  ],
  oxy: [[[808, 196, 82]], []], oxyRing: [802, 200, 66],
  lab: {
    title: { x: 560, y: 30, anchor: 'middle' }, danger: { x: 36, y: 50 }, calm: { x: 800, y: 50 },
    kills: { x: 318, y: 214, anchor: 'end' }, eaten: { x: 318, y: 290, anchor: 'end' }, recruits: { x: 36, y: 612 },
    tcell: { dy: 21 }, grows: { x: 1116, y: 612, anchor: 'end' }, rebuilds: { x: 826, y: 524, anchor: 'end' },
    cancer: { x: 890, y: 300, anchor: 'end' }, lowO2: [804, 234],
  },
};
const GT = {
  mac: { x: 296, y: 236, r: 110 },
  T: { r: 41, gap: 30, step: 17.6, ps: 1.22, chip: 71, chipR: 11 },
  sig: 1.2, k: 0.75, bl: 28, bw: 11.5,
  free: [[170, 166, 18], [122, 146, -14], [78, 164, 28], [40, 138, 4], [128, 178, 40], [30, 176, -24]],
  ifn: [[238, 120], [204, 92], [172, 112], [158, 78]],
  calm: { a: [384, 142], b: [446, 118], w: 19 }, tsig: { a: [426, 180], b: [476, 158], w0: 34, w1: 30, n: 7 },
  rec: { a: [186, 290], b: [130, 560], w0: 18, w1: 50, keep: [[112, 360, 238, 404]] },
  vessel: { pts: [[-40, 628], [120, 624], [300, 636], [460, 628], [640, 616]], w: 108, z: 1.35, rbc: [[284, 642, 'side', 70], [322, 612, 'tilt', 20], [352, 641, 'face', 0], [370, 608, 'side', 62]], rr: 17 },
  neut: { crawl: [74, 440, 35, -50], wall: { t: 0.405, r: 32, k: 0.66 } },
  dead: [[110, 158, 28], [96, 430, 27], [150, 512, 23]],
  sprout: { root: [554, 616], n: { via: [570, 372], to: [454, 306] }, t: { via: [566, 460], to: [552, 332] }, w: 25 },
  vegfT: [[446, 322], [470, 318], [492, 334], [510, 326], [526, 348]],
  fib: { x: 438, y: 462, len: 88, w: 16, ang: -6 }, fibres: { x0: 382, x1: 510, y: 512, gap: 7.8 }, torn: [[408, 490, 56, 16], [474, 512, 68, -12], [412, 534, 62, -4]],
  fibDots: [[388, 450], [370, 428], [424, 344], [396, 330]],
  cells: [
    [[530, 178, 45, 5, [[262, 'mhc']]], [614, 190, 47, 3, []], [574, 284, 46, 7, [[158, 'neo']]]],
    [[4, 312, 44, 9, [[20, 'neo']]]],
  ],
  oxy: [[[458, 204, 52]], []], oxyRing: [466, 204, 62],
  lab: {
    title: { x: 16, y: 30 }, danger: { x: 16, y: 84 }, calm: { x: 584, y: 84, anchor: 'end' },
    kills: { x: 16, y: 212, gloss: ['engulfs and', 'digests them'] }, eaten: { x: 16, y: 248, names: ['A dead neutrophil,', 'eaten'] }, recruits: { x: 16, y: 618 },
    activates: { names: ['Helps activate', 'T cells'], gloss: [] }, tcell: { dy: 21 }, grows: { x: 584, y: 618, anchor: 'end' },
    rebuilds: { x: 364, y: 510, anchor: 'end', names: ['Helps rebuild', 'tissue'], gloss: [] },
    cancer: { x: 522, y: 280, anchor: 'end' }, lowO2: [468, 238],
  },
};
const GC = {
  mac: { x: 165, y: 236, r: 75 },
  T: { r: 28, gap: 22, step: 12, ps: 0.86, chip: 50, chipR: 10 },
  sig: 1.0, k: 0.55, bl: 20, bw: 8.5,
  free: [[78, 160, 18], [50, 142, -14], [24, 162, 28], [20, 122, 4], [54, 172, 40], [84, 132, -24]],
  ifn: [[147, 154], [124, 131], [147, 111], [126, 85]],
  calm: { a: [212, 164], b: [240, 134], w: 15 }, tsig: { a: [240, 192], b: [264, 190], w0: 22, w1: 28, n: 5 },
  rec: { a: [88, 272], b: [70, 500], w0: 10, w1: 30, keep: [[36, 294, 124, 366]] },
  vessel: { pts: [[-30, 564], [70, 560], [166, 568], [250, 562], [360, 554]], w: 94, z: 1.2, rbc: [[60, 574, 'tilt', 20], [138, 573, 'side', 70], [250, 574, 'tilt', -30]], rr: 9 },
  neut: { crawl: [46, 420, 25, -50], wall: { t: 0.318, r: 23, k: 0.66 } },
  dead: [[70, 156, 18], [52, 412, 20], [100, 474, 16]],
  sprout: { root: [286, 558], n: { via: [330, 404], to: [290, 298] }, t: { via: [288, 514], to: [286, 480] }, w: 17 },
  vegfT: [[254, 298], [272, 308], [292, 322], [310, 344], [313, 374]],
  fib: { x: 190, y: 432, len: 62, w: 12, ang: -5 }, fibres: { x0: 146, x1: 236, y: 474, gap: 6.4 }, torn: [[166, 456, 40, 16], [212, 474, 50, -12], [170, 490, 46, -4]],
  fibDots: [[166, 424], [186, 406], [209, 393], [217, 371]],
  cells: [[[296, 196, 34, 5, [[122, 'mhc']], true]], [[286, 447, 33, 8, [[215, 'neo']], true]]],
  oxy: [[[266, 198, 40], [250, 156, 28], [274, 156, 29], [298, 156, 29], [318, 156, 28]], []], oxyRing: [272, 164, 58],
  lab: {
    title: { x: 10, y: 28 }, danger: { x: 10, y: 76 }, calm: { x: 318, y: 76, anchor: 'end', names: ['Calm-down and', 'repair signals'] },
    kills: { x: 10, y: 194, names: ['Kills', 'microbes'], gloss: [] }, eaten: { x: 10, y: 118, names: ['A dead', 'neutrophil, eaten'] }, recruits: { x: 10, y: 538, names: ['Recruits', 'more cells'], gloss: [] },
    activates: { dy: -16, names: ['Helps', 'activate', 'T cells'], gloss: [] }, quiets: { names: ['Quiets', 'T cells'], gloss: ['IL-10,', 'TGF-β'], glossT: ['PD-L1 meets', 'PD-1; IL-10,', 'TGF-β'] },
    tcell: { dy: 18 }, grows: { x: 318, y: 538, anchor: 'end', names: ['Helps grow', 'blood vessels'], gloss: [] },
    rebuilds: { x: 214, y: 538, anchor: 'end', names: ['Helps rebuild', 'tissue'], gloss: [] },
    cancer: { x: 320, y: 251, anchor: 'end', names: ['Cancer', 'cells'] }, lowO2: [272, 149],
  },
};
const GEOM = { desktop: GD, tablet: GT, compact: GC };

// ------------------------------------------------------------------ the macrophage
const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const gauss = (d, w) => Math.exp(-(d * d) / (w * w));
// its outline at the two ends of the slider: [degree, radius in shares of r]. At the fight end two arms (178° and
// 228°) reach to the left round a bay where the cup stands; at the repair end one long arm (24°) reaches to the
// right with a broad ruffled front over it. Under the cell (60° to 118°) both are the same: there the T cell docks.
// (CUP lies between two of the outline's NF points: a ray through a point of it can miss the edge)
const CUP = 201.7, BAY = 90;
const FIGHT = [[0, 0.95], [11, 1.05], [22, 1.03], [34, 0.94], [47, 0.96], [58, 0.92], [73, 0.79], [90, 0.75], [107, 0.8], [121, 0.92], [131, 0.95], [140, 0.93], [149, 1.04], [156, 1.02], [164, 0.89], [171, 0.98], [176, 1.22], [181, 1.29], [186, 1.2], [190, 1.0], [194, 0.88], [202, 0.81], [210, 0.86], [217, 1.08], [222, 1.25], [228, 1.27], [234, 1.25], [240, 1.06], [247, 0.95], [255, 0.88], [267, 0.86], [280, 0.92], [292, 0.93], [304, 1.0], [317, 1.0], [330, 1.03], [342, 0.98], [351, 0.92]];
const REPAIR = [[0, 0.93], [8, 1.0], [14, 1.22], [19, 1.4], [25, 1.44], [30, 1.3], [35, 1.04], [42, 0.93], [50, 0.97], [59, 0.92], [73, 0.79], [90, 0.75], [107, 0.8], [121, 0.92], [131, 0.97], [142, 0.93], [152, 0.98], [162, 0.96], [172, 1.03], [181, 1.05], [190, 0.94], [201, 0.86], [212, 0.92], [221, 1.04], [230, 1.07], [240, 0.98], [252, 0.88], [266, 0.88], [279, 0.96], [291, 0.94], [303, 1.01], [315, 1.02], [326, 1.14], [335, 1.26], [343, 1.18], [351, 1.0]];
/** a smooth closed curve through [degree, radius] → the radius at each of n even angles */
function sampled(K, n) {
  const m = K.length, at = (j) => { const w = Math.floor(j / m), q = K[j - w * m]; return [q[0] + 360 * w, q[1]]; };
  return Array.from({ length: n }, (_, i) => {
    let t = (i / n) * 360, j = K.findIndex(([d]) => d > t) - 1;
    if (j < 0) j = K[0][0] > t ? -1 : m - 1;
    const [p0, p1, p2, p3] = [at(j - 1), at(j), at(j + 1), at(j + 2)], h = p2[0] - p1[0], u = (t - p1[0]) / h, m1 = ((p2[1] - p0[1]) / (p2[0] - p0[0])) * h, m2 = ((p3[1] - p1[1]) / (p3[0] - p1[0])) * h;
    return (2 * u ** 3 - 3 * u * u + 1) * p1[1] + (u ** 3 - 2 * u * u + u) * m1 + (3 * u * u - 2 * u ** 3) * p2[1] + (u ** 3 - u * u) * m2;
  });
}
const NF = 240;
/** the two ends' radii with their ruffles: scallops of unlike width that meet in short notches, deepest on the side that
 *  leads (left at the fight end, right at the repair end), none where the T cell docks and few in the cup's bay */
const FORM = [FIGHT, REPAIR].map((K, e) => sampled(K, NF).map((R, i) => {
  const a = (i / NF) * 2 * Math.PI, still = (1 - 0.96 * gauss(wrapA(a - BAY * D2R), 0.55)) * (1 - 0.85 * gauss(wrapA(a - CUP * D2R), 0.2));
  const lead = Math.max(gauss(wrapA(a - 3.58), 1.2) * (e ? 0.6 : 1), gauss(wrapA(a + 0.17), 1.2) * (e ? 1 : 0.5));
  return R + (0.026 + 0.044 * lead) * (1 + 0.5 * Math.sin(3 * a + 1.26)) * still * (Math.pow(Math.abs(Math.sin(13 * a + 1.6 * Math.sin(2 * a + 0.6) + 1.1 * Math.sin(5 * a + 1.2))), 0.7) - 0.63);
}));
/** the outline at s → { R(a): the radius (radians → px), pts: the outline about the centre } */
function formAt(r, s) {
  const q = FORM[0].map((v, i) => r * (v + (FORM[1][i] - v) * s));
  const R = (a) => { const t = (((a / (2 * Math.PI)) % 1) + 1) % 1 * NF, i = Math.floor(t) % NF, u = t - Math.floor(t); return q[i] + (q[(i + 1) % NF] - q[i]) * u; };
  return { R, pts: q.map((v, i) => [Math.cos((i / NF) * 2 * Math.PI) * v, Math.sin((i / NF) * 2 * Math.PI) * v]) };
}
/** the line `gap` px off a cell's rim, as something another cell can be pressed on (a kit cell's `on`) */
const standoff = (c, gap) => ({ x: c.x, y: c.y, r: c.r, poly: () => Array.from({ length: 96 }, (_, i) => { const a = (i / 96) * 2 * Math.PI, q = c.R(a) + gap; return [c.x + Math.cos(a) * q, c.y + Math.sin(a) * q]; }) });
// the folds of its ruffled membrane, just inside the outline: [degree, half width (rad), end: 0 fight, 1 repair, null both]
const FOLDS = [[178, 0.09, 0], [227, 0.1, 0], [24, 0.09, 1], [337, 0.12, 1], [312, 0.13, null], [140, 0.12, null], [262, 0.13, null], [6, 0.11, 0], [226, 0.1, 1]];
function folds(R, end) {
  let d = '';
  const q = F.rng(23);
  for (const [deg, half, e] of FOLDS) {
    const a = deg * D2R + (q() - 0.5) * 0.06, j = q();
    if (e !== end) continue;
    for (const [u, h, off] of [[0.9 - 0.015 * j, half, 0], [0.82, half * 0.62, (j - 0.5) * 0.08]]) d += I.toD(I.spline([-1, -0.5, 0, 0.5, 1].map((t) => { const b = a + off + t * h, v = R(b) * (u - 0.03 * t * t); return [Math.cos(b) * v, Math.sin(b) * v]; }), false, 0.5), 1);
  }
  return d;
}
/**
 * The macrophage at s: a kit cell (F.shapedCell: its wash, shade and pen) of the outline formAt() gives, drawn afresh on
 * every frame; what lies inside it does not move (insideOf()). cup: { prey, close, k } or null, the two short arms
 * closing on what it is taking in (F.engulfCup).
 * → the cell, with R(a) and its cup
 */
function macBody(p, M, s, cup) {
  const { x, y, r } = M, { R, pts } = formAt(r, s);
  const c = F.shapedCell(p, { x, y, r, shape: pts, entity: 'macrophage', nucleus: false, level: 'M', cls: 'fk-macrophage' });
  if (cup) c.cup = F.engulfCup(c, { deg: CUP, prey: cup.prey, close: cup.close * cup.k, gap: 1.6, thick: r * 0.085 });
  const over = g(p, { transform: `translate(${fx(x)} ${fx(y)})` });
  for (const [end, o] of [[0, 1 - s], [1, s], [null, 1]]) if (o > 0.04) el('path', { d: folds(R, end), fill: 'none', stroke: PEN, 'stroke-width': r >= 100 ? 0.9 : 0.75, 'stroke-linecap': 'round', opacity: fx(0.62 * o) }, over);
  c.R = R;
  return c;
}
// what lies in it, in shares of r: the nucleus off the middle (what is being engulfed lies above it, what is nearly
// digested below it, so that no two round sacs pair up over it), its hollow toward what is being digested, and the
// vacuoles, [u, v, radius, the s from which each shows] (two at the fight end, five by the repair end)
const NUC = { at: [0.17, 0.12], rx: 0.4, ry: 0.255, ang: -24, dent: { ang: 246, depth: 0.3 } };
const VAC = [[0.62, -0.36, 0.075, 0], [0.42, -0.6, 0.05, 0], [0.76, 0.1, 0.06, TH.vac[0]], [-0.66, 0.24, 0.07, TH.vac[1]], [0.16, -0.62, 0.055, TH.vac[2]]];
const MITO = [[-0.1, -0.2, 40], [0.3, -0.31, -28], [-0.3, 0.44, 8], [0.62, 0.36, 60]];
/** a mitochondrion: a capsule with a few folds */
function mito(p, x, y, len, ang, set) {
  const w = len * 0.24, h = len / 2, grp = g(p, { transform: `translate(${fx(x)} ${fx(y)}) rotate(${fx(ang)})` });
  el('path', { d: I.toD(I.spline([[-h, 0], [-h * 0.7, -w], [0, -w * 1.05], [h * 0.7, -w], [h, 0], [h * 0.7, w], [0, w * 0.95], [-h * 0.7, w]], true, 0.5), 1), fill: mix(set.base, set.paper, 0.35), stroke: PEN, 'stroke-width': 0.9 }, grp);
  let d = '';
  for (let i = -2; i <= 2; i++) { const u = (i / 2.6) * h, sg = i % 2 ? 1 : -1; d += `M${fx(u)},${fx(-w * 0.8 * sg)}L${fx(u + w * 0.25)},${fx(w * 0.25 * sg)}`; }
  el('path', { d, fill: 'none', stroke: PEN, 'stroke-width': 0.7, 'stroke-linecap': 'round', opacity: 0.8 }, grp);
}
/** the inside of the macrophage, drawn once: stipple about the nucleus, clear toward the rim at every s; mitochondria; the
 *  kidney nucleus; the vacuoles, each its own group → { grp, vac[] } */
function insideOf(p, M) {
  const { x, y, r } = M, grp = g(p), set = F.cellSet('macrophage').cyt, ends = [0, 1].map((s) => formAt(r, s).R), core = (a) => Math.min(...ends.map((R) => R(a))) * 0.94;
  const c = F.shapedCell(grp, { x, y, r, shape: core, entity: 'macrophage', level: r >= 60 ? 'L' : 'M', seed: 3, cls: 'fk-inside-cell', nucleus: { ...NUC, rx: NUC.rx * r, ry: NUC.ry * r } });
  // its stipple and nucleus alone: the body is macBody()'s
  for (const e of [...c.grp.querySelectorAll('.fk-body > *')]) if (!e.classList.contains('fk-b-tex')) e.remove();
  if (r >= 100) for (const [u, v, a] of MITO) mito(grp, x + u * r, y + v * r, r * 0.13, a, set);
  const vac = VAC.map(([u, v, q], i) => { const w = g(grp); el('path', { d: I.toD(I.polar(x + u * r, y + v * r, (t) => q * r * (1 + 0.05 * Math.sin(2 * t + i)), 10), 1), fill: set.paper, stroke: PEN, 'stroke-width': r >= 100 ? 1 : 0.8 }, w); return w; });
  return { grp, vac };
}
// what it has swallowed: [u, v, radius] in shares of r, and the sac's cargo. The first bacterium's place is later the
// dead neutrophil's (they never show together)
const SACS = {
  whole: { at: [-0.42, -0.2, 0.19], ang: 34, holds: 'bacterium' }, whole2: { at: [-0.02, -0.56, 0.17], ang: -22, holds: 'bacterium' }, pieces: { at: [0.36, 0.54, 0.135], holds: 'pieces' },
  eaten: { at: [-0.44, -0.23, 0.25], holds: 'cell', entity: 'neutrophil' }, eaten2: { at: [-0.3, 0.44, 0.13], holds: 'bits', entity: 'neutrophil', ang: 150 },
};

/** CSF-1, the macrophage growth factor a tumour releases: two halves joined end to end, in the cancer cell's plum, so
 *  that it reads neither as lactate's free dots nor as IFN-γ's side-by-side pair */
function csf1(p, { x, y, a = 5, ang = 20 }) {
  const t = tone('cancer', 'subject'), q = F.cellSet('cancer').cyt, grp = g(p, { class: 'fk-csf1', transform: `translate(${fx(x)} ${fx(y)}) rotate(${fx(ang)})` });
  const half = (sg) => I.toD(I.spline([[0, -0.5], [0.75, -0.92], [1.6, -0.86], [2.05, 0], [1.6, 0.86], [0.75, 0.92], [0, 0.5]].map(([u, v]) => [sg * u * a, v * a]), true, 0.5), 1);
  for (const sg of [-1, 1]) F.solid(grp, half(sg), { lit: q.base, sh: q.deep, ink: t.ink }, { size: 2 * a, line: true, lw: 0.9, rot: ang });
  el('path', { d: `M0,${fx(-0.55 * a)}V${fx(0.55 * a)}`, stroke: q.core, 'stroke-width': fx(0.36 * a) }, grp);
  return grp;
}
/** the neighbourhood's messengers, one mark per kind (k scales them, turn turns those with a direction). Cytokines take their
 *  sender's colour: IL-4/IL-13 the helper T cell's, IL-10 the regulatory T cell's, the macrophage's own its own. */
const SIGNAL = {
  ifng: (p, x, y, k, turn) => F.ifng(g(p, { transform: `rotate(${fx(turn)} ${fx(x)} ${fx(y)})` }), { x, y, r: 6.2 * k }),
  il4: (p, x, y, k) => F.cytokine(p, { x, y, r: 5 * k, from: 'cd4' }),
  il10: (p, x, y, k) => F.cytokine(p, { x, y, r: 5 * k, from: 'treg' }),
  tgfb: (p, x, y, k, turn) => F.tgfb(p, { x, y, a: 4.2 * k, ang: turn }),
  csf1: (p, x, y, k, turn) => csf1(p, { x, y, a: 4.3 * k, ang: turn }),
  lactate: (p, x, y, k) => F.lactate(p, { x, y, r: 3.4 * k, n: 3 }),
  own: (p, x, y, k) => F.cytokine(p, { x, y, r: 4.4 * k, from: 'm1' }),
};
/** n places scattered along a stream from a to b that widens from w0 to w1 (half widths), nearest a first: each the best of
 *  forty tries, the farthest from those already placed. All stay off the discs [x, y, r] and boxes [x0, y0, x1, y1] of `keep`;
 *  a place that cannot, or that would come within `min` of another, is left out */
function stream(a, b, n, { w0 = 8, w1 = w0, seed = 1, min = 0, keep = [] }) {
  const q = F.rng(seed), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, out = [];
  for (let i = 0; i < n; i++) {
    let best = null, far = 0;
    for (let j = 0; j < 40; j++) {
      const t = clamp((i + 0.5 + (q() - 0.5) * 1.3) / n, 0, 1), v = (q() * 2 - 1) * (w0 + (w1 - w0) * t), x = a[0] + dx * t - (dy / L) * v, y = a[1] + dy * t + (dx / L) * v;
      if (keep.some((o) => (o.length === 3 ? Math.hypot(x - o[0], y - o[1]) < o[2] : x > o[0] && x < o[2] && y > o[1] && y < o[3]))) continue;
      const d = out.reduce((m, [px, py]) => Math.min(m, Math.hypot(px - x, py - y)), 1e3);
      if (d > far) { far = d; best = [x, y]; }
    }
    if (best && far > min) out.push(best);
  }
  return out;
}
/** n places two abreast from a to b, w apart, each nudged off its place */
function abreast(a, b, n, w, seed) {
  const q = F.rng(seed), m = Math.ceil(n / 2), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  return Array.from({ length: n }, (_, i) => { const t = m === 1 ? 0 : ((i >> 1) + (i % 2 ? 0.28 : 0)) / (m - 0.72), v = (i % 2 ? 0.5 : -0.5) * w + (q() - 0.5) * w * 0.24, u = (q() - 0.5) * w * 0.2; return [a[0] + dx * t + (dx / L) * u - (dy / L) * v, a[1] + dy * t + (dy / L) * u + (dx / L) * v]; });
}

// curves: a quadratic through three points, sampled; and two sampled curves blended point by point
function quad(a, c, b, n = 48) {
  return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]; });
}
const lerp2 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const blend = (A, B, k) => (k <= 0.001 ? A : k >= 0.999 ? B : A.map((p, i) => lerp2(p, B[i], k)));
const atT = (pts, t) => pts[Math.round(clamp(t, 0, 1) * (pts.length - 1))];
/** how far along d (a unit vector) from o a polygon's edge is first met, beyond t0 */
function along(poly, o, d, t0) {
  let best = Infinity;
  for (let i = 0, n = poly.length, j = n - 1; i < n; j = i++) {
    const [ax, ay] = poly[j], ex = poly[i][0] - ax, ey = poly[i][1] - ay, den = d[0] * ey - d[1] * ex;
    if (Math.abs(den) < 1e-9) continue;
    const t = ((ax - o[0]) * ey - (ay - o[1]) * ex) / den, u = ((ax - o[0]) * d[1] - (ay - o[1]) * d[0]) / den;
    if (t > t0 && u >= 0 && u <= 1 && t < best) best = t;
  }
  return best === Infinity ? t0 : best;
}
/** the inner group of a named wrapper, emptied for a new frame: the wrapper itself keeps the namer's
 *  hit pad, which a frame must not remove */
function fresh(w) {
  let c = w.__frame;
  if (!c || c.parentNode !== w) { c = w.__frame = g(w); w.insertBefore(c, w.firstChild); }
  c.replaceChildren();
  return c;
}
/** the outline round a cluster of discs [x, y, r], as seen from its middle: a patch whose edge follows the borders of its cells */
function roundAll(discs) {
  const cx = sum(discs.map((d) => d[0])) / discs.length, cy = sum(discs.map((d) => d[1])) / discs.length, n = 120;
  const far = Array.from({ length: n }, (_, i) => {
    const c = Math.cos((i / n) * 2 * Math.PI), s = Math.sin((i / n) * 2 * Math.PI);
    return discs.reduce((m, [x, y, r]) => { const b = (x - cx) * c + (y - cy) * s, h = r * r - ((x - cx) ** 2 + (y - cy) ** 2 - b * b); return h > 0 ? Math.max(m, b + Math.sqrt(h)) : m; }, 0);
  });
  // eased, so that where two discs meet the edge turns in softly
  return far.map((_, i) => { let v = 0; for (let j = -3; j <= 3; j++) v += far[(i + j + n) % n]; v /= 7; return [cx + Math.cos((i / n) * 2 * Math.PI) * v, cy + Math.sin((i / n) * 2 * Math.PI) * v]; });
}
/** a label whose name may take several lines, with a leader like label()'s: → { grp, box, retarget(to, via) } */
function words(p, { x, y, names, gloss = [], anchor = 'start', fill = INK.type }) {
  const lb = F.label(p, { x, y, name: names[0], anchor, fill, gloss: names.length > 1 ? [] : gloss });
  const grp = lb.grp;
  if (names.length > 1) {
    F.lines(grp, x, y + F.TYPE.nameToGloss, names.slice(1), 'fk-name', { lh: F.TYPE.nameToGloss, anchor, fill });
    if (gloss.length) F.lines(grp, x, y + names.length * F.TYPE.nameToGloss, gloss, 'fk-gloss', { anchor, fill: INK.type2 });
  }
  // a leader leaves sideways from the longest line of the name
  const wide = names.reduce((m, q, i) => (q.length > names[m].length ? i : m), 0), b = grp.getBBox(), box = { x0: b.x, x1: b.x + b.width, y0: b.y, y1: b.y + b.height, nameY: y + wide * F.TYPE.nameToGloss };
  let ld = null;
  return { grp, box, retarget(t, via = []) { const pts = [F.leaderFrom(box, via[0] || t), ...via, t]; if (ld) ld.set(pts); else ld = F.leader(grp, pts, { owner: lb.id }); } };
}

// ------------------------------------------------------------------ name cards (hover, tap, keyboard)
const NAMES = {
  mac: (S) => [S.tumor ? 'Tumor-associated macrophage' : 'Macrophage',
    S.tumor ? 'A macrophage inside a tumor, pushed toward repair by the signals there. Its program can still shift.'
      : 'A large tissue cell that eats. The signals around it set its program, from fight to repair, and it can shift both ways.'],
  tcell: () => ['Helper T cell', 'A CD4 T cell. It reads fragments shown on MHC class II and helps coordinate the attack.'],
  bacteria: () => ['Bacterium', 'A microbe, and a danger signal: the macrophage engulfs it.'],
  cup: () => ['Bacterium being engulfed', 'Two arms of the macrophage’s membrane close round it.'],
  cupDead: () => ['Dead neutrophil, being engulfed', 'The macrophage takes in dead cells as it took in bacteria.'],
  whole: () => ['Phagosome', 'A sealed sac of membrane around an engulfed bacterium; acid and enzymes will break it down.'],
  pieces: () => ['Phagosome, digesting', 'Only pieces of the bacterium’s wall are left.'],
  eaten: () => ['Dead neutrophil, eaten', 'Clearing the cells that died in the fight is part of repair.'],
  dead: () => ['Dead neutrophil', 'It died after its work in the fight; the macrophage will clear it away.'],
  ifng: () => ['IFN-γ (interferon-gamma)', 'From activated T cells and NK cells: a danger signal that pushes the macrophage toward fight.'],
  il4: () => ['IL-4, IL-13', 'Repair signals, from helper T cells and other cells.'],
  il10: () => ['IL-10', 'A calm-down signal, from regulatory T cells and other cells.'],
  tgfb: () => ['TGF-β', 'A calm-down and repair signal.'],
  csf1: () => ['CSF-1', 'A growth factor for macrophages, released in the tumor: it draws them in and pushes them toward repair.'],
  lactate: () => ['Lactate', 'Released by cancer cells that burn sugar fast; it pushes macrophages toward repair.'],
  lowO2: () => ['Low oxygen', 'Far from a working blood supply: a condition of the place, not a molecule. It too pushes macrophages toward repair.'],
  rec: () => ['Its cytokines', 'Inflammatory cytokines and chemokines from the macrophage: they make the venule’s lining sticky and call neutrophils.'],
  neutrophil: () => ['Neutrophil', 'Called out of the blood by the macrophage’s cytokines, it crawls to the site.'],
  venule: () => ['Venule', 'A small vein. White blood cells leave the blood here, and its lining cells can sprout a new branch.'],
  sprout: (S) => ['New capillary', S.tumor ? 'Lining cells growing toward the tumor: it will feed the cancer cells.' : 'Lining cells growing toward the macrophage’s signals; a tip cell leads.'],
  vegf: () => ['VEGF', 'The macrophage’s signal that makes blood vessels sprout.'],
  fibroblast: () => ['Fibroblast', 'Lays down collagen when the macrophage’s growth factors reach it.'],
  fibDots: () => ['Its growth factors', 'PDGF and others from the macrophage: they make the fibroblast divide and lay collagen.'],
  collagen: () => ['Collagen fibers', 'The tissue’s strong protein mesh, laid down by the fibroblast.'],
  torn: () => ['Torn collagen', 'Fibers broken in the fight; repair replaces them.'],
  body: () => ['Body cells', 'The tissue’s own cells.'],
  ownIl10: () => ['Its IL-10', 'The macrophage’s own calm-down signal: it damps the T cell.'],
  ownTgfb: () => ['Its TGF-β', 'The macrophage’s own TGF-β: it damps the T cell.'],
  mhc2: (S) => ['MHC class II and T-cell receptor', S.ring ? 'The macrophage shows a fragment of a microbe it ate; the helper T cell’s receptor reads it.'
    : `The receptor still reads the fragment, but ${S.tumor ? 'the calm-down signals and PD-L1 outweigh' : 'the calm-down signals outweigh'} it.`],
  tcr: () => ['T-cell receptor, unengaged', 'No MHC class II meets it here, so it reads nothing.'],
  pdl1: () => ['PD-L1 and PD-1', 'PD-L1 on the macrophage meets PD-1, a brake receptor on the T cell.'],
  mhc1: () => ['MHC class I', 'The cancer cells still show fragments of their proteins on it; red: a mutant one.'],
  plus: (S) => ['“+” signal', S.ring ? 'The T cell is being activated.'
    : `Dashed: the receptor reads the fragment, but ${S.tumor ? 'the calm-down signals and PD-L1 outweigh' : 'the calm-down signals outweigh'} it.`],
  minus: (S) => ['“−” signal', S.quiet ? 'The T cell is held back.'
    : 'Dashed: the calm-down signals are not reaching it. (IFN-γ also raises the brake PD-L1, not drawn here.)'],
  cancer: () => ['Cancer cells', 'They keep their MHC class I; their signals push the macrophage toward repair.'],
};

const CSS = `
[data-figure="${ID}"] .ms-dial { flex: 1 1 100%; display: grid; gap: 0.15rem; font-family: var(--font-ui); }
[data-figure="${ID}"] .ms-push { justify-self: end; font-size: var(--text-xs); font-weight: 600; color: var(--c-cancer-deep); visibility: hidden; }
[data-figure="${ID}"] .ms-push.is-on { visibility: visible; }
[data-figure="${ID}"] .ms-dial .slider { flex: none; }
[data-figure="${ID}"] .ms-ends { display: flex; justify-content: space-between; gap: 1.5rem; margin-top: 0.15rem; font-size: var(--text-xs); line-height: 1.35; color: var(--ink-2); }
[data-figure="${ID}"] .ms-end { display: grid; gap: 0.1rem; max-width: 48%; }
[data-figure="${ID}"] .ms-end--r { text-align: right; justify-items: end; }
[data-figure="${ID}"] .ms-end b { font-weight: 620; color: var(--ink); }
[data-figure="${ID}"] .ms-m { font-size: var(--text-2xs); color: var(--ink-3); }
[data-figure="${ID}"] .ms-foot { margin: 0.2rem 0 0; text-align: center; font-size: var(--text-2xs); color: var(--ink-3); }
[data-figure="${ID}"] .ms-row { flex: 1 1 100%; display: flex; flex-wrap: wrap; align-items: center; gap: 0.6rem 1.6rem; }
`;
function injectCSS() {
  if (document.getElementById(`${ID}-css`)) return;
  const st = document.createElement('style');
  st.id = `${ID}-css`;
  st.textContent = CSS;
  document.head.append(st);
}

// ================================================================== the figure
export default async function mount(fig, ctx) {
  injectCSS();
  const S = { s: S0, tumor: false, ring: true, quiet: false };   // the reader's settings (targets), and what the cards read
  let V = null;          // what draw() made for the current layout
  let gliding = false;   // the toggle's one glide of the slider to 0.75
  let syncDue = false;

  // caption: the draft's step for this state
  const capP = ctx.h('p', { class: 'ms-cap' });
  ctx.caption.append(capP);
  if ((ctx.steps?.length || 0) < 4) console.warn(`[figure ${ID}] expects 4 captions in the draft's steps, got ${ctx.steps?.length || 0}`);
  let capKey = null;
  const setCaption = (say) => {
    const k = capIndex(S.s, S.tumor);
    if (k === capKey) return;
    capKey = k;
    capP.innerHTML = ctx.steps?.[k]?.html || '';
    if (say) ctx.announce(ctx.steps?.[k]?.text || '');
  };

  // springs: s (the slider), tu (the tumor, 0..1)
  // the slider's spring follows the reader closely; the toggle's one glide runs slower, so the push is seen
  const FOLLOW = [1.25, 0.86], GLIDE = [0.42, 1];
  const springs = { s: new F.Spring(S0, ...FOLLOW), tu: new F.Spring(0, 1.1, 1) };
  const motion = F.settle(ctx, springs, (v) => { if (V) paint(v.s, v.tu); });

  const names = F.namer(ctx, {
    order: ['mac', 'tcell', 'mhc2', 'tcr', 'plus', 'minus', 'bacteria', 'cup', 'whole', 'pieces', 'cupDead', 'eaten', 'dead', 'ifng', 'il4', 'il10', 'tgfb', 'rec', 'neutrophil', 'venule',
      'sprout', 'vegf', 'fibroblast', 'fibDots', 'collagen', 'torn', 'ownIl10', 'ownTgfb', 'pdl1', 'cancer', 'mhc1', 'csf1', 'lactate', 'lowO2', 'body'],
  });
  const nm = (node, kind, o = {}) => names.add(node, { kind, name: () => NAMES[kind](S)[0], gloss: () => NAMES[kind](S)[1], ...o });
  const W = (p, kind) => { const w = g(p); if (kind) nm(w, kind); return w; };

  // ================================================================ draw (once per layout)
  function draw(root, L) {
    const G = GEOM[L.name] || GD, compact = L.name === 'compact';
    const back = g(root), art = g(root), mid = g(root), front = g(root), labs = g(root, { class: 'ms-labels', style: 'pointer-events:none' });
    V = { G, L, labs, lab: null, labKey: null };

    // ---- the ground: the venule along the foot of the plate, its red cells seen from several sides
    const venW = W(back, 'venule'), vz = G.vessel.z, vc = F.spline(G.vessel.pts);
    const wall = F.vesselAlong(g(venW, { transform: `scale(${vz})` }), { c: F.spline(G.vessel.pts.map((q) => q.map((v) => v / vz))), w: G.vessel.w / vz, kind: 'blood', emph: 'context', seed: 3 });
    for (const [x, y, view, ang] of G.vessel.rbc) F.redBloodCell(venW, { x, y, r: G.vessel.rr, view, ang, emph: 'context' });
    const parent = { grp: venW, c: vc, w: G.vessel.w, wall: wall.wall * vz, paint: wall.paint };

    // the cells in the upper corners, pressed against one another: the body's own, and the cancer cells that take their
    // places in a tumor, on a low-oxygen stipple that reaches the macrophage
    V.body = W(back, 'body');
    V.tumorBack = g(back);
    const packs = G.cells.map((list) => {
      const tmp = g(root), made = F.tumourNest(tmp, { cells: list.map(([x, y, r]) => ({ x, y, r: r / 1.15 })), grow: 1.15, gap: 1, draw: false, ground: false, x: 0, y: 0, w: L.w, h: L.h, seed: 2 }).cells;
      tmp.remove();
      return list.map(([x, y, r, seed, pins, only], i) => ({ x, y, r, seed, pins, only, flat: made[i].flat }));
    });
    const tint = mix(F.GROUND.tumour, INK.plate, 0.25);
    packs.forEach((list, i) => {
      for (const c of list) if (!c.only) F.healthyCell(V.body, { x: c.x, y: c.y, r: c.r, seed: c.seed, flat: c.flat, emph: 'context' });
      const pts = roundAll([...list.map((c) => [c.x, c.y, c.r + 12 * G.k + 2]), ...G.oxy[i]]), w = g(V.tumorBack);
      nm(w, 'lowO2', i ? {} : { at: () => G.oxyRing });
      el('path', { class: 'fk-ground', 'data-fk-ground': '', fill: tint, d: F.polyD(pts, true) }, w);
      F.lowOxygen(w, { pts, compact, color: mix(INK.type3, tint, 0.45) });
    });
    // a pad of the ground under the stipple's own name (buildLabels() sizes it), so no dot shows through
    V.oxyPad = el('rect', { class: 'fk-ground', 'data-fk-ground': '', fill: tint, width: 0, height: 0 }, V.tumorBack);
    V.tumorCells = g(mid);
    // the cancer cells, then their MHC class I pins over every cell, each pin named on its own (a hit pad is a box: one
    // round a cell's pins would cover the cell)
    const cells = packs.flat().map((c) => { const w = W(V.tumorCells, 'cancer'); return { c: F.cancerCell(w, { x: c.x, y: c.y, r: c.r, seed: c.seed, flat: c.flat, emph: 'context' }), pins: c.pins }; });
    const pinsAll = g(V.tumorCells);
    for (const { c, pins } of cells) for (const [deg, kind] of pins) {
      const w = W(pinsAll, 'mhc1'), [px, py, ang] = c.edge(deg, 0.4), k0 = clamp(c.r * 0.09, 3, 6);
      const pin = { x: px, y: py, ang, len: 1.5 * k0, r: k0, emph: 'context' };
      if (kind === 'neo') F.mutPin(w, pin); else F.mhcPin(w, { ...pin, role: 'pep' });
    }

    // ---- the gap in the tissue: torn fibres, the fibroblast, and up to eight new fibres under it (fibre 0 nearest it)
    V.torn = G.torn.map(([x, y, len, a]) => { const w = W(art, 'torn'), c = Math.cos(a * D2R) * len / 2, s = Math.sin(a * D2R) * len / 2; F.collagen(w, { x0: x - c, y0: y - s, x1: x + c, y1: y + s, n: 2, gap: 5 * G.k + 1, amp: 3.2 * G.k, wave: 9 * (0.5 + 0.5 * G.k), emph: 'subject' }); return w; });
    V.colW = W(art, 'collagen');
    // (each a bundle of two strands that wind about each other, no two alike in length, lie or wave)
    const Q = G.fibres, q8 = F.rng(31);
    V.fibres = Array.from({ length: 8 }, (_, i) => {
      const w = g(V.colW), len = (Q.x1 - Q.x0) * (0.86 + q8() * 0.2), x0 = Q.x0 + (Q.x1 - Q.x0 - len) * q8(), yy = Q.y + (i - 3.5) * Q.gap, t = (q8() - 0.5) * 0.5 * Q.gap, c = (((i % 2) * 0.5 + q8() * 0.4) * Q.gap);
      for (const [n, o] of [[2, 0], [1, c * 0.3]]) F.collagen(w, { x0: x0 + n * 7 * G.k, y0: yy - t + o, x1: x0 + len - n * 5 * G.k, y1: yy + t + o, n, gap: Q.gap * 0.36, amp: Q.gap * 0.34, wave: (10 + q8() * 7) * (0.5 + 0.5 * G.k), emph: 'subject' });
      return w;
    });
    V.fib = F.fibroblast(W(mid, 'fibroblast'), { ...G.fib, emph: 'context' });

    // ---- what comes in from the left: bacteria, or the fight's dead neutrophils
    V.free = G.free.map(([x, y, a], i) => { const w = W(mid, 'bacteria'); F.bacterium(w, { x, y, len: G.bl, w: G.bw, ang: a, flagella: 1, seed: i + 2, emph: 'subject' }); return { w, x, y }; });
    V.dead = G.dead.map(([x, y, r], i) => { const w = W(mid, 'dead'); F.neutrophil(w, { x, y, r, state: 'dying', seed: 4 + 3 * i, emph: 'subject' }); return w; });
    // the neutrophils its cytokines call: one crawling to it, one squeezing out through the venule's wall
    const [nx, ny, nr, npol] = G.neut.crawl, NW = G.neut.wall, wAt = vc.at(NW.t), wP = polar(wAt[0], wAt[1], G.vessel.w / 2, wAt[2] - 90);
    const w0 = W(mid, 'neutrophil'), w1 = W(mid, 'neutrophil');
    const crawl = F.neutrophil(w0, { x: nx, y: ny, r: nr, state: 'crawling', polarity: npol, seed: 3, emph: 'subject' });
    const cross = F.squeezingCell(w1, { x: wP[0], y: wP[1], ang: wAt[2] - 90, r: NW.r, gap: NW.r * 0.62, wall: parent.wall + 3, k: NW.k, entity: 'neutrophil', seed: 2 });
    V.neut = [{ w: w0, cell: crawl }, { w: w1, cell: cross }];

    // ---- the sprout, over the cancer cells and under the macrophage
    V.parent = parent;
    V.sproutW = W(mid, 'sprout');

    // ---- the macrophage: its outline is drawn on every frame, what lies in it once
    V.macW = g(mid);
    nm(V.macW, 'mac', { at: () => [G.mac.x, G.mac.y + 6, 1.15 * G.mac.r] });
    fresh(V.macW);
    V.inside = insideOf(V.macW, G.mac);
    V.cupW = W(mid, 'cup'); V.cupDeadW = W(mid, 'cupDead');
    V.sac = {}; V.sacAt = {};
    for (const [key, { at: [u, v, q], ...o }] of Object.entries(SACS)) {
      const w = V.sac[key] = W(mid, key === 'whole2' ? 'whole' : key === 'eaten2' ? 'eaten' : key), at = { x: G.mac.x + u * G.mac.r, y: G.mac.y + v * G.mac.r, r: q * G.mac.r };
      F.phagosome(w, { ...at, ...o, host: 'macrophage', seed: key === 'whole2' ? 4 : 9, emph: 'subject', cargo: 'subject' });
      V.sacAt[key] = [at.x, at.y, at.r];
    }
    dockT(front, mid);

    // ---- the signals, each run one stream: placed once, only their number changes
    const sg = G.sig, turn = F.rng(46), T = V.T, mark = (kind, name, [x, y], p = front, a = 36) => { const w = W(p, name || kind); SIGNAL[kind](w, x, y, sg, (turn() - 0.5) * a); return w; };
    V.ifn = G.ifn.map((q) => mark('ifng', null, q));
    const kindsN = ['il10', 'tgfb', 'il4', 'il10', 'tgfb', 'il4'], kindsT = ['csf1', 'il10', 'tgfb', 'lactate', 'csf1', 'tgfb', 'csf1', 'lactate', 'tgfb'];
    V.calm = abreast(G.calm.a, G.calm.b, 6, G.calm.w, 12).map((q, i) => mark(kindsN[i], null, q, front, 90));
    V.tsig = stream(G.tsig.a, G.tsig.b, G.tsig.n, { w0: G.tsig.w0, w1: G.tsig.w1, seed: 5, min: 12 * sg }).map((q, i) => mark(kindsT[i], null, q, front, 180));
    V.rec = stream(G.rec.a, G.rec.b, TH.rec.length, { w0: G.rec.w0, w1: G.rec.w1, seed: 8, min: 11 * sg, keep: [[nx, ny, nr * 1.66], [...polar(nx, ny, nr * 0.7, npol), nr * 1.25], [wP[0], wP[1] - NW.r * 0.5, NW.r * 1.3], ...G.rec.keep] }).map((q) => mark('own', 'rec', q));
    // toward the sprout: ahead of its tip on the way it will grow; in a tumor from the macrophage toward the branch
    V.pathN = quad(G.sprout.root, G.sprout.n.via, G.sprout.n.to); V.pathT = quad(G.sprout.root, G.sprout.t.via, G.sprout.t.to);
    V.ahead = [0.95, 0.82, 0.69, 0.56, 0.44];
    const nud = F.rng(42), near = (q, k) => [q[0] + (nud() - 0.5) * k, q[1] + (nud() - 0.5) * k];
    V.vegfN = V.ahead.map((t) => mark('own', 'vegf', near(atT(V.pathN, t), 13 * G.k)));
    V.vegfT = G.vegfT.map((q) => mark('own', 'vegf', q));
    V.fibDots = G.fibDots.map((q) => mark('own', 'fibDots', q));
    // its IL-10 and TGF-β reaching the T cell from its rim (slot 0 nearest the T cell; places in shares of its radius)
    V.quiet = [[1.5, -0.72], [2.14, -0.8], [1.8, -1.12], [2.56, -1.24]].map(([u, v], i) => mark(i % 2 ? 'tgfb' : 'own', i % 2 ? 'ownTgfb' : 'ownIl10', [T.x + u * T.r, T.y + v * T.r], front, 80));

    paint(springs.s.x, springs.tu.x);
  }

  /** the helper T cell docked under the macrophage: pressed flat on it, and along the contact the pairs, closed across the
   *  gap. The outline is the same there at every s, so this is drawn once; paint() shows as many pairs as there are. */
  function dockT(front, mid) {
    const { G } = V, Tg = G.T, { x, y, r } = G.mac, ps = Tg.ps, up = -90, nd = [0, -1];
    const tmp = g(front), Mx = macBody(tmp, G.mac, S.s, null);
    V.M = Mx;
    const T = V.T = { x, y: y + Mx.R(BAY * D2R) + Tg.gap + 0.84 * Tg.r, r: Tg.r };
    // (a lymphocyte: mostly nucleus, a thin rim of cytoplasm, the nucleus spread as the cell is, along the contact)
    const tc = F.tCell(W(mid, 'tcell'), { x: T.x, y: T.y, r: T.r, kind: 'cd4', state: 'resting', emph: 'subject', on: standoff(Mx, Tg.gap), gap: 0.5, seed: 2, nucleus: { r: 0.79, at: [0, -0.1] } });
    { const { x: ux, y: uy, grp } = tc.nucleus, c = `${fx(ux)} ${fx(uy)}`; g(grp.parentNode, { transform: `translate(${c}) scale(1.17 0.99) translate(${fx(-ux)} ${fx(-uy)})` }).append(grp); }
    const polyT = tc.poly(), polyM = Mx.poly();
    tmp.remove();
    // the pair at place i on one side of the contact's middle: its feet on the two membranes
    const pair = (i, side, step) => {
      const o = [T.x + side * step * (i + 0.54), T.y], tQ = along(polyT, o, nd, 0), tP = along(polyM, o, nd, tQ + 1);
      return { Q: [o[0], o[1] - tQ], P: [o[0], o[1] - tP], D: tP - tQ };
    };
    V.mhc = []; V.tcrFree = []; V.pd = [];
    for (let i = 0; i < 3; i++) {
      const A = pair(i, -1, Tg.step), mh = { len: 5.4 * ps, r: 4.2 * ps, role: 'hot' }, cup = 4.4 * ps, w = W(front, 'mhc2');
      // MHC class II, a microbe's fragment in its groove; the receptor's stalk as long as closing on it takes
      const mp = F.mhcPin(w, { x: A.P[0], y: A.P[1], ang: 90, cls: 2, ...mh });
      F.tcrPin(w, { x: A.Q[0], y: A.Q[1], ang: up, len: Math.max(3, A.D - F.REACH.mhc(mh).dock + 0.08 * cup), cup });
      V.mhc.push(w);
      if (i === 0) V.ring = F.recognition(g(front), { x: mp.head[0], y: mp.head[1], r: 8.4 * ps, line: 'cd4', chip: false }).grp;
      // a receptor no MHC class II meets: paler (it reads nothing)
      const f = W(front, 'tcr');
      F.tcrPin(f, { x: A.Q[0], y: A.Q[1], ang: up, len: 9 * ps, cup, emph: 'context' });
      V.tcrFree.push(f);
      // the brake side: PD-L1 on the macrophage meets PD-1 on the T cell (the tumor only)
      const B = pair(i, 1, 0.8 * Tg.step), b = W(front, 'pdl1'), pl = { len: 7 * ps, r: 4 * ps }, hr = 3.9 * ps;
      F.pdl1Pin(b, { x: B.P[0], y: B.P[1], ang: 90, ...pl });
      F.pd1Pin(b, { x: B.Q[0], y: B.Q[1], ang: up, len: Math.max(3, B.D - F.REACH.pdl1(pl).dock - 0.8 * hr + 0.4), r: hr });
      V.pd.push(b);
    }
    // the two signs, left and right of the T cell; off is one mark for both, the empty dashed ring
    const chip = (w, dx, sign) => ['on', 'off'].map((state) => F.chip(w, { x: T.x + dx, y: T.y, r: Tg.chipR, sign, state }));
    V.plus = chip(W(front, 'plus'), -Tg.chip, 1); V.minus = chip(W(front, 'minus'), Tg.chip, -1);
  }

  // ================================================================ paint: the picture at (s, tu)
  function paint(s, tu) {
    // the springs may overshoot their ends; the picture stays within them
    s = clamp(s, 0, 1); tu = clamp(tu, 0, 1);
    const { G } = V, m = model(s, tu), J = jobs(m), nt = 1 - tu, show = (list, a, k = 1) => list.forEach((w, i) => F.setAlpha(w, a[i] * k));
    S.ring = m.ring > 0.5; S.quiet = J.quiets;

    // ---- the place: the body's own cells, or the tumor
    F.setAlpha(V.body, nt);
    F.setAlpha([V.tumorBack, V.tumorCells], tu);

    // ---- the macrophage and what it is taking in: a bacterium, or a dead neutrophil in the same cup
    const { x, y, r } = G.mac, pr = 0.2 * r, eats = m.cup > 0.02, clears = m.cupDead > 0.02;
    const M = V.M = macBody(fresh(V.macW), G.mac, s, eats ? { prey: { len: G.bl, w: G.bw, ang: CUP + 12 }, close: 0.94, k: m.cup } : clears ? { prey: { r: pr }, close: 0.6, k: m.cupDead } : null);
    V.inside.vac.forEach((v, j) => F.setAlpha(v, VAC[j][3] ? onAt(s, VAC[j][3]) : 1));
    const cC = fresh(V.cupW), cD = fresh(V.cupDeadW), at = M.cup?.at;
    V.prey = at ? at.prey : null;
    if (eats) F.bacterium(cC, { x: at.prey[0], y: at.prey[1], len: G.bl, w: G.bw, ang: at.ang, flagella: 0, seed: 7, emph: 'subject' });
    else if (clears) F.neutrophil(cD, { x: at.prey[0], y: at.prey[1], r: pr * 1.12, state: 'dying', seed: 11, bodies: 0, emph: 'subject' });
    F.setAlpha(V.cupW, m.cup); F.setAlpha(V.cupDeadW, m.cupDead);
    for (const key of Object.keys(SACS)) F.setAlpha(V.sac[key], m[key]);

    // ---- what comes in, and what it sends out
    show(V.ifn, m.ifn); show(V.calm, m.calm, nt); V.tsig.forEach((w, i) => F.setAlpha(w, tu * (m.calm[i] ?? 1)));
    show(V.free.map((b) => b.w), m.free); show(V.dead, m.dead); show(V.rec, m.rec);
    // (in a tumor the neutrophil left over from the fight goes; recruited ones stay)
    const two = clamp(sum(m.neut) - 1, 0, 1);
    V.neut.forEach((n, i) => F.setAlpha(n.w, m.neut[i] * (1 - tu * (1 - two))));

    // ---- the sprout, toward the cell or toward the tumor, and the signals ahead of it
    V.spPts = blend(V.pathN, V.pathT, tu);
    V.sp = F.sprout(fresh(V.sproutW), { pts: V.spPts.filter((_, i, a) => i % 4 === 0 || i === a.length - 1), w: G.sprout.w, grow: m.grow * (0.86 * nt + tu), emph: 'context', parent: V.parent, seed: 4 });
    V.vegfN.forEach((w, i) => F.setAlpha(w, m.vegf[i] * nt * clamp((V.ahead[i] - 0.86 * m.grow - 0.05) / 0.04, 0, 1)));
    show(V.vegfT, m.vegf, tu);
    show(V.fibDots, m.fibDots); show(V.fibres, m.fibres); show(V.torn, m.torn);

    // ---- the contact with the T cell, and the two signs beside it
    show(V.mhc, m.mhc); show(V.tcrFree, m.mhc.map((o) => 1 - o)); show(V.pd, [tu, tu, tu]); show(V.quiet, m.quiet);
    F.setAlpha(V.ring, m.ring);
    const qOn = Math.max(m.quiet[0], m.pd);
    show(V.plus, [m.ring, 1 - m.ring]); show(V.minus, [qOn, 1 - qOn]);

    name(m, J, tu);

    // once the springs come to rest, the keyboard stops and hit pads follow what is shown
    if (syncDue && springs.s.settled() && springs.tu.settled()) { syncDue = false; names.sync(); }
    if (gliding) {
      ctrl.slider.set(s);
      if (springs.s.settled()) { gliding = false; springs.s.set(...FOLLOW); ctrl.slider.set(S.s); }
    }
  }

  // ================================================================ words on the stage
  // Six job names keep their places at every s. A job name has three strengths, set by how much of the job
  // the cell is doing (jobs()): grey and bare at zero; a middle strength, bare, when one item is left; its
  // colour and its gloss when more are. The signal names follow the same rule. Labels are rebuilt only
  // when what they say changes; leaders follow their targets each frame.
  function name(m, J, tu) {
    const tumor = tu > 0.5, key = JSON.stringify([J, tumor, modeWord(m.s, tumor), m.eaten > 0.5]);
    if (key !== V.labKey) { V.labKey = key; V.labs.replaceChildren(); V.lab = buildLabels(m, J, tumor); }
    const o = V.lab, sac = (k, d) => polar(V.sacAt[k][0], V.sacAt[k][1], V.sacAt[k][2] * 0.92, d);
    // a leader only at full strength (a job with one item left is named bare)
    if (J.kills >= 2) o.kills.retarget(m.cup > 0.5 && V.prey ? [V.prey[0] - 1, V.prey[1] + 1] : m.free[0] > 0.5 ? [V.free[0].x, V.free[0].y] : sac('pieces', 180));
    if (o.eaten) o.eaten.retarget(sac('eaten', 165));
    if (J.recruits >= 2) o.recruits.retarget(V.neut[1].cell.at.rear);
    if (J.grows >= 2 && V.sp.tip) o.grows.retarget(V.sp.at(0.2).slice(0, 2));
  }

  function buildLabels(m, J, tumor) {
    const { G } = V, p = V.labs, B = G.lab, T = V.T, o = {};
    const macFill = tone('macrophage', 'subject').text, tumorFill = tone('cancer', 'subject').text;
    // three strengths, darkest to palest in colour and in greyscale: its colour (gloss and leader) when
    // at work; halfway between its colour and the off grey, bare, with one item left; a pale grey, bare,
    // at zero (4.66:1 on the plate)
    const OFF = mix(INK.type3, INK.plate, 0.08), tint = (lv, full) => (lv >= 2 ? full : lv === 1 ? mix(full, OFF, 0.5) : OFF);
    const put = (lv, full, b, names, gloss) => words(p, { ...b, names: b.names || names, gloss: lv >= 2 ? b.gloss || gloss : [], fill: tint(lv, full) });
    words(p, { ...B.title, names: [tumor ? 'Tumor-associated macrophage' : 'Macrophage'], gloss: [modeWord(m.s, tumor)], fill: macFill });
    put(J.danger, INK.type, B.danger, ['Danger signals'], ['microbes, IFN-γ']);
    if (tumor) put(2, tumorFill, { ...B.calm, names: null }, ['Signals in the tumor'], ['CSF-1, IL-10, TGF-β, lactate']);
    else put(J.calm, INK.type, B.calm, ['Calm-down and repair signals'], ['IL-4, IL-13, IL-10, TGF-β']);
    o.kills = put(J.kills, macFill, B.kills, ['Kills microbes'], ['engulfs and digests them']);
    if (m.eaten > 0.5) o.eaten = put(2, macFill, B.eaten, ['A dead neutrophil, eaten'], []);
    o.recruits = put(J.recruits, macFill, B.recruits, ['Recruits more cells'], ['its cytokines call neutrophils']);
    const cy = T.y - 1 + (B.activates?.dy || 0), cx = G.T.chip + G.T.chipR + 7;
    put(J.activates, macFill, { x: T.x - cx, y: cy, anchor: 'end', ...B.activates }, ['Helps activate T cells'], ['shows it a microbe’s fragment']);
    put(J.quiets, macFill, { x: T.x + cx, y: T.y - 1, ...B.quiets, ...(tumor && B.quiets?.glossT ? { gloss: B.quiets.glossT } : {}) }, ['Quiets T cells'], tumor ? ['PD-L1 meets PD-1, a brake;', 'IL-10, TGF-β'] : ['IL-10, TGF-β']);
    words(p, { x: T.x, y: T.y + T.r + B.tcell.dy, anchor: 'middle', names: ['Helper T cell'], fill: tone('cd4', 'subject').text });
    o.grows = put(J.grows, macFill, B.grows, ['Helps grow blood vessels'], [tumor ? 'a branch reaches the tumor' : 'a capillary sprouts toward it']);
    put(J.rebuilds, macFill, B.rebuilds, ['Helps rebuild tissue'], ['a fibroblast lays collagen']);
    if (tumor) {
      words(p, { ...B.cancer, names: B.cancer.names || ['Cancer cells'], fill: tumorFill });
      // the low oxygen named on its own stipple, which is knocked out under the name
      const b = F.text(p, B.lowO2[0], B.lowO2[1], 'Low oxygen', 'fk-caps', { anchor: 'middle', fill: INK.type2 }).getBBox(), pad = 5;
      for (const [a, v] of Object.entries({ x: b.x - pad, y: b.y - pad + 1, width: b.width + 2 * pad, height: b.height + 2 * pad - 2, rx: 4 })) V.oxyPad.setAttribute(a, fx(v));
    }
    return o;
  }

  // ================================================================ controls
  const dial = ctx.h('div', { class: 'ms-dial' });
  const push = ctx.h('div', { class: 'ms-push', 'aria-hidden': 'true' }, 'tumor signals push this way →');
  dial.append(push);
  const ctrl = {};
  ctrl.slider = ctx.ui.slider({
    label: 'Signals in the neighborhood', min: 0, max: 1, step: 0.01, value: S0, parent: dial,
    format: READ,
    describe: (v) => `${READ(v)}: ${v < 0.5 ? 'toward danger signals' : v > 0.5 ? 'toward calm-down and repair signals' : 'halfway'}`,
    onInput: (v) => setS(v),
    onChange: (v) => setS(v),
  });
  dial.append(
    ctx.h('div', { class: 'ms-ends' },
      ctx.h('div', { class: 'ms-end' }, ctx.h('b', null, 'Danger: microbes, ', ctx.h('span', { style: 'white-space:nowrap' }, 'IFN-γ')), ctx.h('span', { class: 'ms-m' }, '‘M1’')),
      ctx.h('div', { class: 'ms-end ms-end--r' }, ctx.h('b', null, 'Calm-down and repair signals: IL-4, IL-13, IL-10, TGF-β'), ctx.h('span', { class: 'ms-m' }, '‘M2’'))),
    ctx.h('p', { class: 'ms-foot' }, 'Textbook labels for the two ends of a spectrum.'),
  );
  ctx.controls.append(dial);
  const row = ctx.h('div', { class: 'ms-row' });
  ctx.controls.append(row);
  ctrl.toggle = ctx.ui.toggle({ label: 'Place it in a tumor', parent: row, onChange: (on) => setTumor(on) });
  // the controls change the drawn stage: off until focusStage has drawn it
  ctrl.slider.input.disabled = true;
  ctrl.toggle.el.disabled = true;

  const instant = () => ctx.reducedMotion || !ctx.visible || document.hidden;
  function setS(v) {
    if (gliding) { gliding = false; springs.s.set(...FOLLOW); }
    syncDue = true;
    S.s = v;
    motion.to('s', v);
    if (instant()) motion.snap();
    setCaption(true);
  }
  function setTumor(on) {
    S.tumor = on;
    syncDue = true;
    push.classList.toggle('is-on', on);
    motion.to('tu', on ? 1 : 0);
    if (on && S.s < TUMOR_S) {
      // the slider glides ONCE to 0.75, then stays the reader's
      S.s = TUMOR_S;
      gliding = !instant();
      if (gliding) springs.s.set(...GLIDE);
      motion.to('s', TUMOR_S);
      if (!gliding) ctrl.slider.set(TUMOR_S);
    }
    if (!on && gliding) {
      // turned off mid-glide: the slider stops where the glide has brought it
      gliding = false; springs.s.set(...FOLLOW);
      ctrl.slider.set(springs.s.x);
      S.s = ctrl.slider.value;   // on the slider's own step, so the caption reads what it shows
      motion.to('s', S.s);
    }
    if (instant()) { motion.snap(); ctrl.slider.set(S.s); gliding = false; springs.s.set(...FOLLOW); }
    setCaption(true);
  }

  // ================================================================ stage
  ctx.tag('Illustrative');
  await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: `Figure ${ctx.number}: a macrophage on a spectrum from fight mode to repair mode, with the jobs it does` },
    draw: (root, L) => draw(root, L),
    onLayout: () => { names.hide(); motion.snap(); names.sync(); },
  });
  setCaption(false);
  names.sync();
  ctrl.slider.input.disabled = false;
  ctrl.toggle.el.disabled = false;

  return { destroy() { names.hide(); } };
}
