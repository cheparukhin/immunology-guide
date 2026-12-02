// ch02-macrophage-spectrum · Figure 2.4 "Fight mode, repair mode", on the Focus kit (assets/js/focus/).
//
// One large macrophage stands alone in clear plate where four streams of marks cross: signals in from
// the upper corners (danger on the left, calm-down and repair on the right), its work out to the lower
// corners (fight: bacteria engulfed whole and broken into pieces, its cytokines running to a venule and
// neutrophils crawling back; repair: a capillary sprouting from a vessel along its signals, a fibroblast
// laying collagen under them), and one helper T cell docked on its rim (MHC class II meets the T cell's
// receptor, "+"; the macrophage's own IL-10 and TGF-β reach it, "−"). It is the largest cell and has the
// heaviest outline on the stage. The neutrophils are drawn at full strength while it recruits them
// (smaller and lighter-edged than it), pale when one is left; the venule, the vessel and the fibroblast
// are faint while their job is at zero, so the half at work is lit. Partners sit in the corners, cropped
// by the frame; each run of marks is one stream, loosened by small seeded offsets. The tissue and the
// six job names keep their places; only what the cell does changes.
//
// The slider "Signals in the neighborhood" sets s, 0 (fight end) to 1 (repair end), on a spring
// (F.settle): everything drawn is a function of the spring's s, so the picture is right at every value,
// not only at the named states. The outline morphs from ruffled to smooth and drawn out; each counted
// item fades in or out at its own slot over a short band of s (model()). "Place it in a tumor" springs
// a second value, tu, that cross-fades the macrophage to the tumour-associated tone and brings cancer
// cells (about 1.6 × the T cell; those at the edge cropped and faint) in a low-oxygen stipple named on
// itself. Their signals run in their own file from a cancer cell to the rim (on phones the lane's marks
// take their kinds and one mark stands between the cell and the rim); the sprout turns to run long, in
// full view, to a whole cancer cell named on the stage; PD-L1–PD-1 pairs meet at the contact; a
// neutrophil left over from the fight goes, and recruited ones stand halfway in strength (the
// tumour-associated tone is near theirs). It glides the slider once to 0.75 if it is below.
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
const { INK, ROLE, g, el, fx, tone, mix, polar, D2R, clamp } = F;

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
// Thresholds sit clear of the named states (0, 0.2, 0.3, 0.32, 0.33, 0.5, 0.66, 0.67, 0.75, 1), so no
// named state shows an item half faded.
const TH = {
  ifn: [0.87, 0.62, 0.42, 0.25],                          // IFN-γ dimers arriving (off)
  calm: [0.15, 0.27, 0.4, 0.56, 0.71, 0.9],               // calm-down and repair signals arriving (on)
  cup: 0.62, free: [0.46, 0.38, 0.16],                    // a bacterium in the cup, free ones queueing (off)
  whole: 0.58, pieces: 0.9,                               // phagosomes: a whole bacterium, one in pieces (off)
  rec: [0.92, 0.82, 0.71, 0.6, 0.45, 0.39, 0.25, 0.14],  // its cytokines, from the cell out to the venule (off)
  neut: [0.84, 0.42],                                     // neutrophils, the nearer first to stay (off)
  mhc: [9, 0.45, 0.25],                                   // MHC II–TCR contacts; the first stays at every s (off)
  ring: 0.7,                                              // the recognition ring and its "+" (off)
  quiet: [0.36, 0.54, 0.62, 0.84],                        // its IL-10 and TGF-β reaching the T cell, nearest first (on)
  vegf: [0.15, 0.27, 0.42, 0.58, 0.72],                   // its signals for the sprout, nearest the cell first (on)
  fibDots: [0.22, 0.4, 0.57, 0.8],                        // its growth factors reaching the fibroblast, nearest it first (on)
  fibres: [0.08, 0.24, 0.37, 0.44, 0.56, 0.61, 0.8, 0.9], // collagen fibres (on)
  eaten: 0.63,                                            // a dead neutrophil, eaten (on): whole by 0.66, so it shows across the repair band
  vac: [0.4, 0.55, 0.7],                                  // the repair form's extra vacuoles (on)
};
function model(s, tu) {
  const nt = 1 - tu;
  return {
    s, tu,
    ifn: TH.ifn.map((t) => offAt(s, t)),
    calm: TH.calm.map((t) => onAt(s, t)),
    cup: offAt(s, TH.cup), free: TH.free.map((t) => offAt(s, t)),
    whole: offAt(s, TH.whole), pieces: offAt(s, TH.pieces),
    rec: TH.rec.map((t) => offAt(s, t)),
    neut: TH.neut.map((t) => offAt(s, t)),
    mhc: TH.mhc.map((t) => offAt(s, t)),
    ring: offAt(s, TH.ring),                               // a tumor macrophage dragged to the fight end can be re-educated
    quiet: TH.quiet.map((t) => onAt(s, t)),
    vegf: TH.vegf.map((t) => onAt(s, t)),
    fibDots: TH.fibDots.map((t) => onAt(s, t)),
    fibres: TH.fibres.map((t) => onAt(s, t)),
    pd: tu,                                                // PD-L1–PD-1 pairs: the tumor only
    eaten: onAt(s, TH.eaten) * nt,                          // a dead neutrophil, eaten (not in the tumor)
    // the sprout: toward the cell, or in the tumor toward a cancer cell, which it reaches by 0.75
    grow: (1 - tu) * up(s, 0.12, 0.95) + tu * up(s, 0.05, 0.7),
  };
}
// how much of each job is being done (the labels' strength), read from the drawn (spring) values:
// 0 none (named in grey, bare), 1 low (one item left: a middle strength, no gloss), 2 high (its colour
// and its gloss). The same rule along the whole slider and in the tumor.
const sum = (a) => a.reduce((x, y) => x + y, 0);
const level = (n, hi = 1.5) => (n < 0.5 ? 0 : n < hi ? 1 : 2);
const jobs = (m) => ({
  kills: level(m.cup + sum(m.free) + m.whole + m.pieces),   // the tumor's 0.75: one digesting phagosome
  recruits: level(sum(m.neut)),                               // the tumor's 0.75: one, not drawn there (two of its cytokines show it)
  activates: m.ring < 0.5 ? 0 : level(sum(m.mhc)),            // ringed contacts
  quiets: m.pd > 0.5 ? 2 : level(sum(m.quiet)),
  grows: m.grow <= 0.1 ? 0 : m.grow < 0.4 ? 1 : 2,            // the sprout's length
  rebuilds: level(sum(m.fibres), 2.5),                         // one or two fibres: low
  danger: level(sum(m.ifn) + sum(m.free)),                     // the tumor's 0.75: the lone IFN-γ
  calm: m.tu > 0.5 ? 2 : level(sum(m.calm)),
});

// ------------------------------------------------------------------ layouts (1 unit = 1 px)
const LAYOUTS = { desktop: { w: 1152, h: 660 }, tablet: { w: 600, h: 660 }, compact: { w: 328, h: 560 } };

/** n points in one straight, even file from a (nearest the rim) to b; `abreast` > 0 sets them in pairs
 *  that far apart, across the file */
function fileOf(a, b, n, abreast = 0) {
  const m = abreast ? n / 2 : n, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  const px = (-dy / L) * abreast / 2, py = (dx / L) * abreast / 2, pts = [];
  for (let i = 0; i < m; i++) {
    const t = m === 1 ? 0 : i / (m - 1), x = a[0] + dx * t, y = a[1] + dy * t;
    if (abreast) pts.push([x - px, y - py], [x + px, y + py]);
    else pts.push([x, y]);
  }
  return pts;
}
/** a file loosened: each point moved by a seeded offset, up to `across` units across the file (first
 *  point to last) and `along` units along it, so the marks read as molecules in one stream, not a ruler */
function loosen(pts, seed, across = 4, along = 5) {
  const q = F.rng(seed), [a, b] = [pts[0], pts[pts.length - 1]];
  return pts.map((p) => [...jog(p, a, b, [q() * 2 - 1, q() * 2 - 1], along, across), ...p.slice(2)]);
}
/** seeded unit offsets [u, v] for marks placed every frame (jog() scales them) */
const jogs = (n, seed) => { const q = F.rng(seed); return Array.from({ length: n }, () => [q() * 2 - 1, q() * 2 - 1]); };
/** a point of a file from a to b moved by its offset [u, v]: u × `along` along the file, v × `across` across it */
function jog([x, y], a, b, [u, v], along, across) {
  const d = Math.atan2(b[1] - a[1], b[0] - a[0]), ux = Math.cos(d), uy = Math.sin(d);
  return [x + ux * u * along - uy * v * across, y + uy * u * along + ux * v * across];
}

// Desktop: the macrophage at the crossing of four streams (signals in from the upper corners, its work
// out to the lower corners), the T cell in a bay under it; partners in the corners, cropped by the frame.
// A clear zone round the rim holds only what touches it or travels to it.
const GD = {
  k: 1, sig: 1.2, ps: 1.8,
  mac: { x: 576, y: 262, r: 160, lw: 3.5, ang: -6 },
  T: { deg: 90, r: 53, gap: 32, side: -1, chipP: [-88, 4], chipM: [88, 4], chipR: 12 },
  bl: 30, bw: 12, cupDeg: 203,
  free: [[366, 172, 24], [298, 152, 4], [248, 116, 40]],
  // the signal files, slot 0 nearest the rim: IFN-γ (4), the calm-down marks two abreast (6)
  ifnAt: loosen([[470, 96], [458, 72], [446, 48], [434, 24]], 11, 4, 3),
  calmAt: loosen([[702, 88], [678, 82], [712, 61], [688, 55], [722, 34], [698, 28]], 12, 3, 3),
  // in the tumor the lane's marks file from the rim (at deg, out) to the cancer cell, two abreast
  tfile: { deg: -18, out: 12, to: [864, 168], abreast: 24 },
  venule: [[-30, 372], [44, 478], [128, 574], [176, 704]], vw: 54, rbcV: [0.3, 0.55, 0.8],
  rec: { deg: 172, end: [62, 446] },
  neut: [[232, 448, -26], [100, 592, -50]], nr: 60,
  vessel: [[1190, 392], [1132, 492], [1070, 584], [1032, 704]], rbcR: [0.3, 0.55, 0.8],
  // the sprout stops `stop` units short of the rim (the clear zone)
  sprout: { root: [1108, 478], deg: 22, stop: 46, w: 34, via: [1092, 360], to: [978, 240], vegfTo: [1040, 372] },
  fib: { x: 930, y: 552, len: 118, w: 20, ang: -7 }, fibDeg: 26, colGap: 7,
  quiet: { deg: 56, tDeg: -14, bow: 34 },
  // [x, y, r, seed, MHC I pins, emphasis]: about 1.6 × the T cell. The sprout ends on the first, whole
  // and named (first, so the keyboard reaches it and its pins first); two run off the top and right
  // edges, faint. The pin count sets where the kit's pins point.
  cancer: [[950, 160, 78, 5, 2, 'context'], [980, -28, 84, 3, 3, 'faint'], [1160, 132, 84, 8, 3, 'faint']],
  oxy: [[[750, 132], [800, 106], [870, 96], [1152, 96], [1152, 300], [1064, 300], [1010, 296], [960, 296], [930, 246], [800, 246], [754, 236]]],
  tumorSig: [[0, 0, 'csf1'], [0, 0, 'lactate'], [0, 0, 'tgfb']],
};
// Tablet: the T cell docked on the cell's right (its jobs above and below it, its name beside it);
// signal files in from the upper corners; the venule and the vessel cut the lower corners, the
// neutrophils by the one, the sprout from the other, the fibroblast between them, their names under
// them. In a tumor the upper cancer cell, cropped by the right edge, sends its signals' file to the rim,
// and the branch runs from the vessel to the lower one, whole and named.
// (The wide plan, with the T cell in a bay under the cell, leaves no room at 600 units for two
// neutrophils and puts the "Quiets" label across the path of the cell's signals to the fibroblast.)
const GT = {
  k: 0.8, sig: 1.1, ps: 1.45,
  mac: { x: 244, y: 262, r: 112, lw: 3.1, ang: -6, phase: 3.176 },   // a bay at 22°, where the T cell docks
  T: { deg: 22, r: 38, gap: 24, side: 1, chipP: [0, -60], chipM: [0, 62], chipR: 11 },
  bl: 24, bw: 10, cupDeg: 203, killsVia: 214,
  free: [[108, 204, 20], [60, 186, 4], [20, 160, 30]],
  ifnAt: loosen(fileOf([186, 146], [154, 76], 4), 21, 3.5, 3),
  calmAt: loosen(fileOf([314, 150], [366, 104], 6, 20), 22, 3, 3),
  tfile: { deg: -24, out: 18, to: [516, 184], abreast: 20 },
  venule: [[-30, 420], [20, 500], [70, 580], [100, 690]], vw: 40, rbcV: [0.35, 0.7],
  rec: { deg: 150, end: [30, 472] },
  neut: [[154, 456, -40], [70, 574, -60]], nr: 44,
  vessel: [[640, 450], [598, 525], [560, 600], [540, 690]], vw2: 40, rbcR: [0.35, 0.7],
  sprout: { root: [584, 540], viaN: [440, 470], deg: 62, stop: 34, w: 28, via: [520, 516], to: [462, 500], vegfTo: [400, 400] },
  fib: { x: 318, y: 548, len: 96, w: 16, ang: -8 }, fibDeg: 96, colGap: 6,
  quiet: { deg: 44, tDeg: 150, bow: 12 },
  // the branch's cell first (whole and named), then the one cropped by the right edge
  cancer: [[420, 486, 48, 8, 3, 'context'], [600, 184, 60, 3, 3, 'context']],
  oxy: [[[370, 176], [430, 142], [600, 128], [600, 250], [530, 248], [440, 244], [374, 236]]],
  tumorSig: [[0, 0, 'csf1'], [0, 0, 'lactate']],
  lab: {
    title: [16, 30], danger: [16, 84], calm: [584, 84], kills: [16, 146], eaten: [16, 178],
    cancer: [478, 470], lowO2: [470, 162],
    recruits: [186, 628], rebuild: [324, 628], grows: [462, 628],
  },
};
// Phones: every name beside what it names. Each signal kind files from its name to the rim (IFN-γ
// beside "Danger signals", the calm-down marks under theirs); "Kills microbes" over the queue of
// bacteria, its leader dropping onto the one being engulfed (or the phagosome). The T cell docks at the
// cell's right middle, its jobs above and below it. Below the cell the venule and the vessel cut the
// lower corners: the neutrophils by the venule (left, one cropped), the fibroblast and its collagen
// (middle), the sprout from the vessel (right), their two-line names in one row under them; the job
// glosses are on their name cards. Tumor: one cancer cell, whole and named, lower right, a tumor mark
// between it and the rim, and the sprout turns to it.
const GC = {
  k: 0.6, sig: 1.0, ps: 1.2,
  mac: { x: 118, y: 246, r: 78, lw: 3, ang: -6, phase: 5.061 },   // a bay at −5°, where the T cell docks
  T: { deg: -5, r: 26, gap: 22, side: 1, chipP: [-22, -38], chipM: [0, 0], chipMAt: [210, 315], chipR: 10, spread: [16, 19] },
  bl: 20, bw: 8, cupDeg: 232,
  // a loose cluster coming in from the upper left, each turned its own way and nearly two body lengths
  // from the next, left of the leader that drops from "Kills microbes" onto the cup
  free: [[26, 188, 36], [7, 148, 80], [44, 132, -4]],
  // slot 0, the last to go, beside its name ("Danger signals"); the calm-down file clear of the names
  ifnAt: loosen(fileOf([140, 76], [122, 150], 4), 31, 3, 2.5),
  calmAt: loosen(fileOf([200, 160], [232, 131], 6, 18), 32, 2.5, 2.5),
  ph: { whole: { u: -0.2, v: -0.55 }, pieces: { u: -0.58, v: -0.32 }, eaten: [-0.1, -0.5] },
  venule: [[-30, 330], [20, 400], [30, 460], [-30, 530]], vw: 26, rbcV: [0.3, 0.7],
  rec: { deg: 150, end: [30, 392] },
  neut: [[78, 392, -60], [6, 462, -40]], nr: 31,
  vessel: [[372, 340], [314, 400], [306, 456], [372, 516]], rbcR: [0.3, 0.7],
  sprout: { root: [312, 470], viaN: [240, 380], deg: 52, stop: 22, w: 20, via: [276, 470], to: [244, 447], vegfTo: [180, 380] },
  fib: { x: 134, y: 444, len: 62, w: 12, ang: -4 }, fibDeg: 86, colGap: 6,
  quiet: { deg: 40, tDeg: 125, bow: 6 },
  cancer: [[214, 428, 28, 8, 3, 'context']],
  oxy: [[[190, 366], [292, 362], [292, 470], [190, 472], [186, 420]]],
  tumorSig: [[204, 360, 'csf1']],
  lab: {
    title: [10, 28], danger: [10, 76], calm: [318, 76],
    kills: [10, 117], eaten: [10, 172],
    act: [318, 182], tname: [318, 294], quiets: [318, 320],
    cancer: [178, 414], lowO2: [236, 384],
    recruits: [10, 530], grows: [318, 530], rebuild: [110, 530],
  },
};
const GEOM = { desktop: GD, tablet: GT, compact: GC };

// ------------------------------------------------------------------ local parts (kit requests)
/** a tone between two cells' tones (the macrophage turning tumour-associated) */
function mixTone(a, b, k) {
  if (k <= 0.001) return a;
  if (k >= 0.999) return b;
  const o = { ...a };
  for (const key of Object.keys(a)) if (typeof a[key] === 'string' && a[key][0] === '#' && typeof b[key] === 'string') o[key] = mix(a[key], b[key], k);
  return o;
}

/**
 * spectrumMac: one macrophage anywhere on its fight-to-repair range, s = 0 (fight) … 1 (repair).
 * Every measure is a function of s, so a spring on s morphs it: the kit's m1 ruffle at s = 0; smooth and
 * drawn out (1.22 × 0.81 along `ang`) at s = 1. Vacuoles 2 → 5. `cup` { deg, half, k }: two arms of
 * membrane at the rim that half-wrap a bacterium (k 0..1 grows them; the figure draws the bacterium, the
 * phagosomes and the eaten cell into their own named groups). tu (0..1): the tone toward the
 * tumour-associated macrophage's.
 * → { grp, x, y, r, R(a), edge(deg, out), toward(px, py), at: { nucleus } }
 */
function spectrumMac(p, { x, y, r, s, tu = 0, ang = -6, phase = 1.5 * Math.PI, lw = 2.4, cup = null, emph = 'subject' }) {
  const ph = phase, rot = ang * D2R;
  const ax = 1 + 0.22 * s, ay = 1 - 0.19 * s;
  const ell = (a) => 1 / Math.sqrt(Math.pow(Math.cos(a - rot) / ax, 2) + Math.pow(Math.sin(a - rot) / ay, 2));
  const ruffle = (a) => 0.15 * Math.sin(4 * a + ph) + 0.07 * Math.sin(7 * a + ph * 2) + 0.028 * Math.sin(13 * a + ph);   // the kit's m1, plus a fine ruffle
  const calm = (a) => 0.045 * Math.sin(3 * a + ph) + 0.025 * Math.sin(5 * a + ph * 2);
  const k = Math.pow(1 - s, 1.25);   // the ruffle is nearly gone by 0.75
  const cupA = cup ? cup.deg * D2R : 0;
  const bump = (d, w) => Math.exp(-Math.pow(d / w, 2));
  const dA = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  const R = (a) => {
    let v = ell(a) * (1 + k * ruffle(a) + (1 - k) * calm(a));
    if (cup && cup.k > 0) { const d = dA(a, cupA); v += cup.k * (0.17 * (bump(d - cup.half, 0.07) + bump(d + cup.half, 0.07)) - 0.05 * bump(d, 0.1)); }
    return r * v;
  };
  const t = mixTone(tone('macrophage', emph), tone('tam', emph), tu);
  const grp = g(p, { class: tu > 0.5 ? 'fk-tam' : 'fk-macrophage' });
  // the heaviest outline on the stage, one solid line (the kit cases a line of 3 or more with a lit
  // core, which at this size reads as two hairlines)
  const d = F.blobD(x, y, R, { n: 160 });
  const body = F.cellBody(grp, d, t, { size: 2 * r, lw: Math.min(lw, 2.9) });
  if (lw > 2.9) el('path', { d, fill: 'none', stroke: t.line, 'stroke-width': lw, 'stroke-linejoin': 'round' }, body.grp);
  const at = {};
  const nx = x - r * 0.08, ny = y + r * 0.16;
  F.solid(grp, F.blobD(nx, ny, (a) => r * 0.34 * (1 + 0.26 * Math.cos(2 * (a - rot)))), { lit: t.nuc, sh: t.nucSh }, { size: r * 0.6 });
  at.nucleus = [nx, ny];
  // vacuoles: two at the fight end, five by the repair end (each fades in at its own s)
  for (const [u, v, from] of [[0.5, -0.36, 0], [0.64, -0.02, 0], [0.56, 0.32, TH.vac[0]], [-0.6, 0.3, TH.vac[1]], [0.2, 0.58, TH.vac[2]]]) {
    const o = from ? onAt(s, from) : 1;
    if (o > 0.01) F.solid(g(grp, { opacity: fx(o) }), F.circleD(x + r * u, y + r * v, r * 0.085), { lit: mix(t.nuc, INK.white, 0.2), sh: t.nuc }, { size: r * 0.17, e: 1.2 });
  }
  const edge = (deg, out = 0) => {
    const a = deg * D2R, e = 0.01;
    const p0 = polar(x, y, R(a - e), deg - e / D2R), p1 = polar(x, y, R(a + e), deg + e / D2R);
    const n = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) / D2R - 90;
    const [ex, ey] = polar(x, y, R(a), deg);
    return [ex + Math.cos(n * D2R) * out, ey + Math.sin(n * D2R) * out, n];
  };
  /** the rim point on the ray from the cell's centre through (px, py) */
  const toward = (px, py) => { const a = Math.atan2(py - y, px - x); return polar(x, y, R(a), a / D2R); };
  return { grp, x, y, r, R, edge, toward, at };
}

/** a dead neutrophil as the macrophage finds it: a shrunken apoptotic body, three condensed fragments of
 *  its nucleus (the kit's apoptoticBody draws up to two) */
function deadNeutrophil(p, { x, y, r }) {
  F.apoptoticBody(p, { x, y, r, entity: 'neutrophil', chromatin: 0, seed: 9, lw: 1.3, emph: 'context' });
  for (const a of [-100, 20, 140]) {
    const [cx, cy] = polar(x, y, r * 0.38, a);
    F.solid(p, F.circleD(cx, cy, r * 0.22), 'cond', { size: r * 0.44, e: 1.1 });
  }
}

/** what is left of a bacterium in a phagolysosome: short pieces of its wall, in its tone */
function bacterialPieces(p, { x, y, r = 6 }) {
  const t = tone('bacteria', 'subject'), grp = g(p);
  for (const [u, v, a] of [[-0.55, -0.3, 20], [0.4, -0.45, -40], [0.1, 0.4, 70], [-0.45, 0.45, -10], [0.6, 0.25, 35]]) {
    const [cx, cy] = [x + u * r, y + v * r], L = r * 0.4;
    const [x0, y0] = polar(cx, cy, -L, a), [x1, y1] = polar(cx, cy, L, a);
    el('path', { d: `M${fx(x0)},${fx(y0)}L${fx(x1)},${fx(y1)}`, stroke: t.line, 'stroke-width': Math.max(1.6, r * 0.26), 'stroke-linecap': 'round', fill: 'none' }, grp);
  }
  return grp;
}

/** MHC class II at cell scale (the kit's mhcPin bead means class I in this chapter): two chains on short
 *  stalks under an open groove, its longer peptide hanging out at both ends (a microbe's fragment: hot) */
function mhc2Pin(p, { x, y, ang, len = 7, r = 4 }) {
  const grp = g(p, { class: 'fk-mhc2-pin' });
  const sw = Math.max(1.2, r * 0.34);
  for (const sg of [-1, 1]) {
    const [ax, ay] = polar(x, y, r * 0.42 * sg, ang + 90);
    const [bx, by] = polar(ax, ay, len, ang);
    el('line', { x1: fx(ax), y1: fx(ay), x2: fx(bx), y2: fx(by), stroke: ROLE.self.line, 'stroke-width': sw, 'stroke-linecap': 'round' }, grp);
  }
  const [gx, gy] = polar(x, y, len + r * 0.32, ang);
  el('path', { d: F.rrect(gx, gy, r * 0.7, r * 2.4, r * 0.3), fill: ROLE.self.lit, stroke: ROLE.self.line, 'stroke-width': 0.9, transform: `rotate(${fx(ang)} ${fx(gx)} ${fx(gy)})` }, grp);
  const [px, py] = polar(x, y, len + r * 0.98, ang);
  el('path', { d: F.rrect(px, py, r * 0.66, r * 3.5, r * 0.33), fill: ROLE.hot.lit, stroke: ROLE.hot.line, 'stroke-width': 0.9, transform: `rotate(${fx(ang)} ${fx(px)} ${fx(py)})` }, grp);
  return { grp, tip: polar(x, y, len + r * 1.32, ang), head: [px, py] };
}

/** CSF-1, the macrophage growth factor a tumour releases: a capsule (a joined dimer) in the cancer cell's
 *  plum, so it reads neither as lactate's free dots nor as IFN-γ's two separate discs */
function csf1(p, { x, y, a = 5, ang = 20 }) {
  const t = tone('cancer', 'subject');
  const [x0, y0] = polar(x, y, -a * 0.9, ang), [x1, y1] = polar(x, y, a * 0.9, ang);
  const grp = g(p, { class: 'fk-csf1' });
  el('path', { d: `M${fx(x0)},${fx(y0)}L${fx(x1)},${fx(y1)}`, stroke: t.line, 'stroke-width': a * 2.2, 'stroke-linecap': 'round' }, grp);
  el('path', { d: `M${fx(x0)},${fx(y0)}L${fx(x1)},${fx(y1)}`, stroke: t.lit, 'stroke-width': a * 1.3, 'stroke-linecap': 'round' }, grp);
  return grp;
}

/** the neighbourhood's messengers, one mark per kind (k scales them). Cytokines take their sender's colour:
 *  IL-4/IL-13 the helper T cell's, IL-10 the regulatory T cell's, the macrophage's own its own. */
const SIGNAL = {
  ifng: (p, x, y, k) => F.ifng(p, { x, y, r: 6.2 * k }),
  il4: (p, x, y, k) => F.cytokine(p, { x, y, r: 5 * k, from: 'cd4' }),
  il10: (p, x, y, k) => F.cytokine(p, { x, y, r: 5 * k, from: 'treg' }),
  tgfb: (p, x, y, k) => F.tgfb(p, { x, y, a: 4.2 * k }),
  csf1: (p, x, y, k, i = 0) => csf1(p, { x, y, a: 4.6 * k, ang: (i * 53 + 20) % 180 }),
  lactate: (p, x, y, k) => F.lactate(p, { x, y, r: 3.4 * k, n: 3 }),
  own: (p, x, y, k, from) => F.cytokine(p, { x, y, r: 4.4 * k, from }),
};

/**
 * sprout: a new capillary budding from a blood vessel (the kit's vesselAlong has no blind end). pts:
 * [x, y, deg] samples from the root on the parent vessel to where the tip would end; grow (0..1): how
 * far along them the sprout has come. Drawn as its parent is (vesselAlong, blood): the same lumen wash
 * between the same thin walls, a pale band with a hairline, in the parent's emphasis, so it reads as a
 * branch of that vessel. Its end is closed by one tip cell, a plain rounded cap in the wall's tone with
 * a flat nucleus. Short, it is a bud on the vessel: an open neck and the cap.
 * → { grp, tip: [x, y, deg] | null }
 */
function sprout(p, { pts, w = 18, grow = 1, emph = 'context', parent }) {
  const grp = g(p, { class: 'fk-sprout' });
  if (grow < 0.05) return { grp, tip: null };
  // cut at an arc length, the end interpolated, so it grows and retracts smoothly
  const total = arcLen(pts).at(-1), Lg = total * Math.max(grow, 3 / (pts.length - 1));
  const P = cutAt(pts, Lg, 'to'), n = P.length - 1;
  const b = tone('endothelium', emph), h = w / 2;
  const side = (Q, sg) => Q.map(([x, y, deg]) => polar(x, y, h, deg + sg * 90));
  const [tx, ty, deg] = P[n];
  const cap = Array.from({ length: 13 }, (_, i) => polar(tx, ty, h, deg - 90 + i * 15));
  // where it leaves the parent vessel: its lumen runs back into the parent's, through the parent's wall
  // (an opening), and its walls start on the parent's wall line
  const pw = parent.w / 2, dPar = (q) => distTo(parent.c.pts, q);
  const [rx, ry, rd] = P[0], back = [];
  for (let s = 2, q = P[0]; s <= 2 * pw && side([q], -1).concat(side([q], 1)).some((v) => dPar(v) > pw - 4); s += 2) {
    q = [...polar(rx, ry, -s, rd), rd];
    back.unshift(q);
  }
  const B = [...back, ...P];
  el('path', { d: F.polyD([...side(B, -1), ...cap, ...side(B, 1).reverse()], true), fill: mix(tone('rbc', 'faint').wash, INK.paper, 0.35), stroke: 'none' }, grp);
  // a wall from where it crosses the parent's wall line
  const outside = (s) => {
    const i = s.findIndex((v) => dPar(v) >= pw);
    if (i <= 0) return i ? [] : s;
    const d0 = dPar(s[i - 1]), d1 = dPar(s[i]);
    return [lerp2(s[i - 1], s[i], (pw - d0) / (d1 - d0 || 1)), ...s.slice(i)];
  };
  const outer = [...outside(side(B, -1)), ...cap, ...outside(side(B, 1)).reverse()];
  // the tip cell: the tube's last stretch, its rear face a shallow arc toward the root
  const tipLen = Math.min(w * 0.9, Lg * 0.5);
  const Q = cutAt(P, Lg - tipLen, 'from'), [qx, qy, qd] = Q[0];
  const [ax, ay] = polar(qx, qy, h, qd - 90), [bx, by] = polar(qx, qy, h, qd + 90);
  const [cx, cy] = polar(qx, qy, -h * 0.45, qd);
  const rear = `M${fx(bx)},${fx(by)}Q${fx(cx)},${fx(cy)} ${fx(ax)},${fx(ay)}`;
  el('path', { d: F.polyD([...side(Q, -1), ...cap, ...side(Q, 1).reverse()]) + rear.replace('M', 'L') + 'Z', fill: b.lit, stroke: 'none' }, grp);
  // the walls as the parent's: a pale band, a hairline on it
  for (const [stroke, sw] of [[b.lit, 5], [b.line, 1.2]]) el('path', { d: F.polyD(outer), fill: 'none', stroke, 'stroke-width': sw, 'stroke-linejoin': 'round' }, grp);
  el('path', { d: rear, fill: 'none', stroke: b.line, 'stroke-width': 1.2 }, grp);
  // the tip cell's nucleus, flat along its outer wall
  const [nx, ny] = polar(...polar(tx, ty, -Math.min(tipLen * 0.3, h * 0.35), deg), h * 0.4, deg - 90);
  const nrx = Math.min(tipLen * 0.32, h * 0.55);
  if (nrx >= 4) el('ellipse', { cx: fx(nx), cy: fx(ny), rx: fx(nrx), ry: fx(Math.min(h * 0.18, nrx * 0.4)), transform: `rotate(${fx(deg)} ${fx(nx)} ${fx(ny)})`, fill: b.nuc }, grp);
  return { grp, tip: [tx, ty, deg] };
}

/** a faint cancer cell at the tumor's edge, made to read as deliberate context: its outline and its
 *  nucleus's in the context line (the faint line nearly vanishes on its fill); the fill stays faint */
function ghost(c) {
  const body = c.grp.firstElementChild, line = tone('cancer', 'context').line;
  body.querySelector(':scope > path[fill="none"]')?.setAttribute('stroke', line);
  const nuc = body.nextElementSibling;
  const d = nuc?.querySelector(':scope > path')?.getAttribute('d');
  if (d) el('path', { d, fill: 'none', stroke: mix(line, tone('cancer', 'faint').nuc, 0.5), 'stroke-width': 1 }, nuc);
}

// curves: a quadratic through three points, sampled; and two sampled curves blended point by point
function quad(a, c, b, n = 48) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    pts.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]);
  }
  return withDeg(pts);
}
function withDeg(pts) {
  return pts.map(([x, y], i) => {
    const [x0, y0] = pts[Math.max(0, i - 1)], [x1, y1] = pts[Math.min(pts.length - 1, i + 1)];
    return [x, y, Math.atan2(y1 - y0, x1 - x0) / D2R];
  });
}
const blend = (A, B, k) => (k <= 0.001 ? A : k >= 0.999 ? B : withDeg(A.map(([x, y], i) => [x + (B[i][0] - x) * k, y + (B[i][1] - y) * k])));
const atT = (pts, t) => pts[Math.round(clamp(t, 0, 1) * (pts.length - 1))];
const lerp2 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
/** cumulative arc lengths of [x, y, …] samples */
function arcLen(pts) {
  const len = [0];
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return len;
}
/** [x, y, deg] samples cut at arc length L: the part 'to' it or 'from' it, the cut point interpolated */
function cutAt(pts, L, part) {
  const len = arcLen(pts);
  const i = clamp(len.findIndex((v) => v >= L), 1, pts.length - 1);
  const k = clamp((L - len[i - 1]) / (len[i] - len[i - 1] || 1), 0, 1);
  const a = pts[i - 1], b = pts[i], c = [...lerp2(a, b, k), a[2] + ((((b[2] - a[2]) % 360) + 540) % 360 - 180) * k];
  return part === 'to' ? [...pts.slice(0, i), c] : [c, ...pts.slice(i)];
}
/** the distance from q to a polyline */
function distTo(line, [x, y]) {
  let d = Infinity;
  for (let i = 1; i < line.length; i++) {
    const [ax, ay] = line[i - 1], ex = line[i][0] - ax, ey = line[i][1] - ay;
    const t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1), 0, 1);
    d = Math.min(d, Math.hypot(x - ax - t * ex, y - ay - t * ey));
  }
  return d;
}
/** the inner group of a named wrapper, emptied for a new frame: the wrapper itself keeps the namer's
 *  hit pad, which a frame must not remove */
function fresh(w) {
  let c = w.__frame;
  if (!c || c.parentNode !== w) { c = w.__frame = g(w); w.insertBefore(c, w.firstChild); }
  c.replaceChildren();
  return c;
}
/** a label block with a name on two lines (a narrow column), with a leader like label()'s:
 *  → { grp, box, retarget(to) } */
function stacked(p, { x, y, names, gloss = [], anchor = 'start', fill = INK.type }) {
  const lb = F.label(p, { x, y, name: names[0], anchor, fill });
  const grp = lb.grp;
  if (names.length > 1) F.lines(grp, x, y + F.TYPE.nameToGloss, names.slice(1), 'fk-name', { lh: F.TYPE.nameToGloss, anchor, fill });
  if (gloss.length) F.lines(grp, x, y + names.length * F.TYPE.nameToGloss, gloss, 'fk-gloss', { anchor, fill: INK.type2 });
  const b = grp.getBBox();
  const box = { x0: b.x, x1: b.x + b.width, y0: b.y, y1: b.y + b.height, nameY: y };
  let ld = null;
  const retarget = (t) => { const pts = [F.leaderFrom(box, t), t]; if (ld) ld.set(pts); else ld = F.leader(grp, pts, { owner: lb.id }); };
  return { grp, box, retarget };
}

// ------------------------------------------------------------------ name cards (hover, tap, keyboard)
const NAMES = {
  mac: (S) => [S.tumor ? 'Tumor-associated macrophage' : 'Macrophage',
    S.tumor ? 'A macrophage inside a tumor, pushed toward repair by the signals there. Its program can still shift.'
      : 'A large tissue cell that eats. The signals around it set its program, from fight to repair, and it can shift both ways.'],
  tcell: () => ['Helper T cell', 'A CD4 T cell. It reads fragments shown on MHC class II and helps coordinate the attack.'],
  bacteria: () => ['Bacterium', 'A microbe, and a danger signal: the macrophage engulfs it.'],
  cup: () => ['Bacterium being engulfed', 'Two arms of the macrophage’s membrane close round it.'],
  whole: () => ['Phagosome', 'A sealed sac of membrane around an engulfed bacterium; acid and enzymes will break it down.'],
  pieces: () => ['Phagosome, digesting', 'Only pieces of the bacterium’s wall are left.'],
  eaten: () => ['Dead neutrophil, eaten', 'Clearing the cells that died in the fight is part of repair.'],
  ifng: () => ['IFN-γ (interferon-gamma)', 'From activated T cells and NK cells: a danger signal that pushes the macrophage toward fight.'],
  il4: () => ['IL-4, IL-13', 'Repair signals, from helper T cells and other cells.'],
  il10: () => ['IL-10', 'A calm-down signal, from regulatory T cells and other cells.'],
  tgfb: () => ['TGF-β', 'A calm-down and repair signal.'],
  csf1: () => ['CSF-1', 'A growth factor for macrophages, released in the tumor: it draws them in and pushes them toward repair.'],
  lactate: () => ['Lactate', 'Released by cancer cells that burn sugar fast; it pushes macrophages toward repair.'],
  lowO2: () => ['Low oxygen', 'Far from a working blood supply: a condition of the place, not a molecule. It too pushes macrophages toward repair.'],
  rec: () => ['Its cytokines', 'Inflammatory cytokines and chemokines from the macrophage: they make the venule’s lining sticky and call neutrophils.'],
  neutrophil: () => ['Neutrophil', 'Called out of the blood by the macrophage’s cytokines, it crawls to the site.'],
  venule: () => ['Venule', 'A small vein, where white blood cells leave the blood.'],
  vessel: () => ['Blood vessel', 'Its lining cells can sprout a new branch.'],
  sprout: (S) => ['New capillary', S.tumor ? 'Lining cells growing toward the tumor: it will feed the cancer cells.' : 'Lining cells growing toward the macrophage’s signals; a tip cell leads.'],
  vegf: () => ['VEGF', 'The macrophage’s signal that makes blood vessels sprout.'],
  fibroblast: () => ['Fibroblast', 'Lays down collagen when the macrophage’s growth factors reach it.'],
  fibDots: () => ['Its growth factors', 'PDGF and others from the macrophage: they make the fibroblast divide and lay collagen.'],
  collagen: () => ['Collagen fibres', 'The tissue’s strong protein mesh, laid down by the fibroblast.'],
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
[data-figure="${ID}"] .ms-labels { transition: opacity 0.2s ease-out; }
[data-figure="${ID}"] .ms-labels.is-off { opacity: 0; }
@media (prefers-reduced-motion: reduce) { [data-figure="${ID}"] .ms-labels { transition: none; } }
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

  // while a name card is open, the figure's own labels step back
  const names = F.namer(ctx, {
    order: ['mac', 'tcell', 'mhc2', 'tcr', 'plus', 'minus', 'bacteria', 'cup', 'whole', 'pieces', 'eaten', 'ifng', 'il4', 'il10', 'tgfb', 'rec', 'neutrophil', 'venule',
      'sprout', 'vegf', 'vessel', 'fibroblast', 'fibDots', 'collagen', 'ownIl10', 'ownTgfb', 'pdl1', 'cancer', 'mhc1', 'csf1', 'lactate', 'lowO2'],
    onChange: (rec) => V?.labs.classList.toggle('is-off', !!rec),
  });
  const nm = (node, kind, o = {}) => names.add(node, { kind, name: () => NAMES[kind](S)[0], gloss: () => NAMES[kind](S)[1], ...o });

  // ================================================================ draw (once per layout)
  function draw(root, L) {
    const G = GEOM[L.name] || GD, k = G.k;
    const back = g(root), art = g(root), mid = g(root), front = g(root), labs = g(root, { class: 'ms-labels', style: 'pointer-events:none' });
    V = { G, L, labs, lab: null, labKey: null };

    // the tissue that is always there: a venule (left), a vessel (right), a fibroblast and its collagen.
    // Each is drawn twice, faint and context: paint() shows the context look only while its job is done.
    const venW = g(back);
    V.venLo = g(venW); V.venHi = g(venW);
    F.vesselAlong(V.venLo, { c: F.spline(G.venule), w: G.vw, kind: 'blood', emph: 'faint', rbc: G.rbcV });
    F.vesselAlong(V.venHi, { c: F.spline(G.venule), w: G.vw, kind: 'blood', emph: 'context', rbc: G.rbcV });
    nm(venW, 'venule');
    const vesW = g(back);
    V.vesLo = g(vesW); V.vesHi = g(vesW);
    V.vesParent = { c: F.spline(G.vessel), w: G.vw2 || G.vw };
    F.vesselAlong(V.vesLo, { c: V.vesParent.c, w: V.vesParent.w, kind: 'blood', emph: 'faint', rbc: G.rbcR, seed: 5 });
    F.vesselAlong(V.vesHi, { c: F.spline(G.vessel), w: G.vw2 || G.vw, kind: 'blood', emph: 'context', rbc: G.rbcR, seed: 5 });
    nm(vesW, 'vessel');

    // the tumor (faded by tu): a low-oxygen patch reaching the macrophage, cancer cells keeping their MHC I
    V.tumorBack = g(back);
    for (const pts of G.oxy) F.lowOxygen(V.tumorBack, { pts, compact: L.name === 'compact' });
    // a pad of plate under the stipple's own name (buildLabels() sizes it), so no dot shows through
    V.oxyPad = el('rect', { class: 'fk-ground', 'data-fk-ground': '', fill: INK.plate, width: 0, height: 0 }, V.tumorBack);
    nm(V.tumorBack, 'lowO2');
    V.tumorCells = g(mid);
    // the cells, then their MHC class I pins over every cell, each pin named on its own (a hit pad is a
    // box: one round a cell's pins would cover the cell). A faint cell's pins are as pale as it is.
    const cells = G.cancer.map(([x, y, r, seed, mhc, emph = 'context']) => { const w = g(V.tumorCells); const c = F.cancerCell(w, { x, y, r, seed, mhc, emph }); if (emph === 'faint') ghost(c); nm(w, 'cancer'); c.emph = emph; return c; });
    const pinsAll = g(V.tumorCells);
    for (const c of cells) for (const pin of c.pins ? [...c.pins.children] : []) {
      const w = g(pinsAll, c.emph === 'faint' ? { opacity: F.EMPH.faint } : {});
      w.append(pin); nm(w, 'mhc1');
    }

    // the fibroblast and up to eight collagen fibres under it (fibre 0 nearest it)
    const Fb = G.fib;
    const fibW = g(mid);
    V.fibLo = g(fibW); V.fibHi = g(fibW);
    F.fibroblast(V.fibLo, { ...Fb, emph: 'faint' });
    V.fib = F.fibroblast(V.fibHi, { ...Fb, emph: 'context' });
    nm(fibW, 'fibroblast');
    const ca = Math.cos(Fb.ang * D2R), sa = Math.sin(Fb.ang * D2R), half = Fb.len * 0.72, dy = 12 * k + Fb.w * 0.5 + 3.5 * G.colGap;
    const cx0 = Fb.x - sa * dy, cy0 = Fb.y + ca * dy;
    V.colW = g(art);
    F.collagen(V.colW, { x0: cx0 - half * ca, y0: cy0 - half * sa, x1: cx0 + half * ca, y1: cy0 + half * sa, n: 8, gap: G.colGap, color: tone('fibroblast', 'subject').line });
    V.fibres = [...V.colW.firstChild.children];
    nm(V.colW, 'collagen');

    // the neutrophils its cytokines call (crawling toward it), drawn twice: at full strength while it
    // recruits them, pale when one is left over (paint()). In a tumor they stay pale: the
    // tumour-associated tone is near theirs.
    V.neut = G.neut.map(([x, y, pol], i) => {
      const w = g(mid), lo = g(w), hi = g(w);
      F.neutrophil(lo, { x, y, r: G.nr, state: 'crawling', polarity: pol, seed: 3 + i, emph: 'context' });
      const n = F.neutrophil(hi, { x, y, r: G.nr, state: 'crawling', polarity: pol, seed: 3 + i, emph: 'subject' });
      nm(w, 'neutrophil');
      return { w, n, hi };
    });

    // free bacteria queueing in from the upper left
    V.free = G.free.map(([x, y, a], i) => {
      const w = g(mid);
      F.bacterium(w, { x, y, len: G.bl, w: G.bw, ang: a, flagella: 1, seed: i + 2, emph: 'subject' });
      nm(w, 'bacteria');
      return { w, x, y };
    });

    // the dynamic layers, refilled on every frame (their wrappers carry the names)
    const W = (p, kind) => { const w = g(p); if (kind) nm(w, kind); return w; };
    // over the cancer cells, so the branch's tip cell shows on the one it reaches; under every other cell
    V.sproutW = W(mid, 'sprout');
    mid.insertBefore(V.sproutW, V.tumorCells.nextSibling);
    V.macW = W(mid, 'mac');
    V.cupW = W(mid, 'cup');
    V.wholeW = W(mid, 'whole');
    V.piecesW = W(mid, 'pieces');
    V.eatenW = W(mid, 'eaten');
    V.tW = W(mid, 'tcell');
    V.pinsW = g(front);
    V.mhcW = [0, 1, 2].map(() => W(V.pinsW, 'mhc2'));
    V.pdW = [0, 1, 2].map(() => W(V.pinsW, 'pdl1'));
    V.tcrFree = [0, 1, 2].map(() => W(V.pinsW, 'tcr'));   // the T cell's receptors that no MHC class II meets, one each
    V.ringW = g(front);
    V.chips = W(front);
    V.plusW = W(V.chips, 'plus');
    V.minusW = W(V.chips, 'minus');
    V.ifnW = G.ifnAt.map(() => W(front, 'ifng'));
    const kindsN = ['il10', 'tgfb', 'il4', 'il10', 'tgfb', 'il4'], kindsT = ['csf1', 'il10', 'tgfb', 'lactate', 'csf1', 'tgfb'];
    V.calmN = G.calmAt.map((_, i) => W(front, kindsN[i]));
    V.calmT = G.calmAt.map((_, i) => W(front, kindsT[i]));
    V.calmKinds = [kindsN, kindsT];
    V.tumorSigW = G.tumorSig.map(([, , kind]) => W(front, kind));
    V.recW = TH.rec.map(() => W(front, 'rec'));
    V.vegfW = TH.vegf.map(() => W(front, 'vegf'));
    V.fibDotW = TH.fibDots.map(() => W(front, 'fibDots'));
    V.quietW = TH.quiet.map((_, i) => W(front, i % 2 ? 'ownTgfb' : 'ownIl10'));
    // seeded offsets that loosen the files placed every frame (its cytokines, its signals for the sprout
    // and the fibroblast, the tumor's file, its IL-10 and TGF-β), and a small turn for each mark that has
    // a direction
    V.jit = { rec: jogs(8, 41), vegf: jogs(5, 42), fib: jogs(4, 43), tum: jogs(10, 44), quiet: jogs(4, 45) };
    V.turn = jogs(12, 46).map(([u]) => u * 18);

    paint(springs.s.x, springs.tu.x);
  }

  // ================================================================ paint: the picture at (s, tu)
  function paint(s, tu) {
    // the springs may overshoot their ends; the picture stays within them (the outline's ruffle is a
    // power of 1 − s, which has no value past the repair end)
    s = clamp(s, 0, 1); tu = clamp(tu, 0, 1);
    const { G, L } = V, k = G.k, sg = G.sig;
    const m = model(s, tu);
    const J = jobs(m);
    S.ring = m.ring > 0.5; S.quiet = J.quiets;
    // the macrophage's own messengers take its colour (FIGURE-AUDIT §4 rule 12)
    const ownHex = mix(F.ramp('m1').mid, F.ramp('m2').mid, tu);

    // ---- tumor parts
    F.setAlpha([V.tumorBack, V.tumorCells], tu);
    // ---- idle tissue is faint: each part takes its context look as its job starts
    F.setAlpha(V.venHi, clamp(sum(m.neut), 0, 1));
    F.setAlpha(V.vesHi, clamp(m.grow * 4, 0, 1));
    F.setAlpha(V.fibHi, clamp(sum(m.fibres), 0, 1));

    // ---- the macrophage: the subject at every s
    const macC = fresh(V.macW);
    const cupK = m.cup;
    const cup = { deg: G.cupDeg, len: G.bl, w: G.bw, half: (G.bl / 2 + 8 * k) / G.mac.r, k: cupK };
    const PH = G.ph || {};
    const phago = [
      { u: -0.46, v: -0.36, ...PH.whole, r: 0.17, rot: 30, kind: 'whole', o: m.whole },
      { u: 0.0, v: -0.52, ...PH.pieces, r: 0.145, kind: 'pieces', o: m.pieces },
    ];
    // the outline carries the cup's arms; the cup's bacterium, the phagosomes and the eaten cell go into
    // their own named wrappers over the body
    const Mx = spectrumMac(macC, { ...G.mac, s, tu, cup, emph: 'subject' });
    V.M = Mx;
    contents(Mx, phago, m, tu);

    // ---- signals arriving over the rim: danger (upper left), calm-down and repair (upper right), each
    //      kind in one straight file from its name to the rim (G.ifnAt, G.calmAt; slot 0 nearest the rim).
    //      In a tumor the lane's marks take the tumor's kinds and, where the layout has one, their own
    //      file from the rim to a cancer cell (G.tfile), two abreast: the lane's six marks nearest the rim,
    //      the tumor's own (G.tumorSig) nearest the cell.
    const tA = G.tfile ? Mx.edge(G.tfile.deg, G.tfile.out) : null;
    const tFile = G.tfile ? fileOf(tA, G.tfile.to, 6 + 2 * Math.ceil(G.tumorSig.length / 2), G.tfile.abreast).map((q, i) => jog(q, tA, G.tfile.to, V.jit.tum[i], 4 * k, 3 * k)) : null;
    // a mark with a direction turns a little, each its own way (V.turn)
    const turned = (c, x, y, i) => g(c, { transform: `rotate(${fx(V.turn[i % V.turn.length])} ${fx(x)} ${fx(y)})` });
    G.ifnAt.forEach(([x, y], i) => {
      const w = V.ifnW[i];
      SIGNAL.ifng(turned(fresh(w), x, y, i), x, y, sg);
      F.setAlpha(w, m.ifn[i]);
    });
    G.calmAt.forEach(([x, y], i) => {
      const cT = tFile ? tFile[i] : [x, y];
      for (const [j, w] of [[0, V.calmN[i]], [1, V.calmT[i]]]) {
        const [X, Y] = j ? cT : [x, y];
        SIGNAL[V.calmKinds[j][i]](turned(fresh(w), X, Y, 4 + i), X, Y, sg, i);
        F.setAlpha(w, m.calm[i] * (j ? tu : 1 - tu));
      }
    });
    G.tumorSig.forEach(([x0, y0, kind], i) => {
      const w = V.tumorSigW[i], [x, y] = tFile ? tFile[6 + i] : [x0, y0];
      SIGNAL[kind](turned(fresh(w), x, y, 2 + i), x, y, sg, i + 2);
      F.setAlpha(w, tu);
    });

    // ---- free bacteria (fight work 1: microbes go in whole and end in pieces)
    V.free.forEach((b, i) => F.setAlpha(b.w, m.free[i]));

    // ---- fight work 2: its cytokines run to the venule in one loose stream; neutrophils crawl back
    const nudge = ([x, y], [u, v], amt) => [x + u * amt, y + v * amt];
    const recA = Mx.edge(G.rec.deg, 14 * k);
    V.recW.forEach((w, i) => {
      const [x, y] = jog(lerp2(recA, G.rec.end, (i + 0.5) / V.recW.length), recA, G.rec.end, V.jit.rec[i], 7 * k, 6 * k);
      SIGNAL.own(fresh(w), x, y, sg, ownHex);
      F.setAlpha(w, m.rec[i]);
    });
    // the neutrophils: at full strength while it recruits them (both on their way), pale when one is
    // left; in a tumor, recruited, they stand halfway (paler than the tumour-associated macrophage, whose
    // tone is near theirs), and the one left over from the fight goes
    const recK = clamp(sum(m.neut) - 1, 0, 1);
    V.neut.forEach((n, i) => { F.setAlpha(n.w, m.neut[i] * (1 - tu * (1 - recK))); F.setAlpha(n.hi, recK * (1 - 0.45 * tu)); });

    // ---- repair work 1: a capillary sprouts from the vessel along its signals (in a tumor, toward a
    //      cancer cell); it stops short of the rim, outside the clear zone
    const Sp = G.sprout, root = Sp.root;
    const toN = Mx.edge(Sp.deg, Sp.stop);
    const viaN = Sp.viaN || [(root[0] + toN[0]) / 2, (root[1] + toN[1]) / 2 - 10 * k];
    const ptsN = quad(root, viaN, toN), ptsT = quad(root, Sp.via, Sp.to);
    const pts = blend(ptsN, ptsT, tu);
    const tipEnd = 0.9 * (1 - tu) + 1 * tu;
    V.spPts = pts.slice(0, Math.round((pts.length - 1) * tipEnd) + 1);
    V.sp = sprout(fresh(V.sproutW), { pts: V.spPts, w: Sp.w, grow: m.grow, emph: 'context', parent: V.vesParent });
    // its signals for the sprout: on the path ahead of the tip (toward the cell); in a tumor, from its rim
    // toward the new branch
    const vegfN = [0.97, 0.85, 0.72, 0.59, 0.46], tipT = tipEnd * m.grow;
    const vegfA = Mx.edge(Sp.deg - 8, 10 * k), vegfB = Sp.vegfTo;
    V.vegfW.forEach((w, i) => {
      const pN = atT(ptsN, vegfN[i]);
      const pT = lerp2(vegfA, vegfB, (i + 0.5) / V.vegfW.length);
      const [x, y] = nudge(lerp2(pN, pT, tu), V.jit.vegf[i], 5 * k);
      SIGNAL.own(fresh(w), x, y, sg, ownHex);
      const ahead = clamp((vegfN[i] - tipT - 0.03) / 0.04, 0, 1);
      F.setAlpha(w, m.vegf[i] * ((1 - tu) * ahead + tu));
    });

    // ---- repair work 2: its growth factors reach the fibroblast; collagen fibres pile up under it
    const fEnd = V.fib.at.ends[0];
    const fA = Mx.edge(G.fibDeg, 12 * k);
    V.fibDotW.forEach((w, i) => {
      const t = 1 - (i + 0.6) / (V.fibDotW.length + 0.4);   // slot 0 nearest the fibroblast
      const [x, y] = nudge(lerp2(fA, fEnd, t), V.jit.fib[i], 5 * k);
      SIGNAL.own(fresh(w), x, y, sg, ownHex);
      F.setAlpha(w, m.fibDots[i]);
    });
    V.fibres.forEach((f, i) => F.setAlpha(f, m.fibres[i]));

    // ---- the T cell at the rim: MHC II meets its receptor ("+"), its IL-10 and TGF-β reach it ("−");
    //      in a tumor, PD-L1 meets PD-1
    const Tg = G.T, a0 = Tg.deg * D2R;
    const Tc = polar(Mx.x, Mx.y, Mx.R(a0) + Tg.gap + Tg.r, Tg.deg);
    const T = { x: Tc[0], y: Tc[1], r: Tg.r };
    V.T = T;
    F.tCell(fresh(V.tW), { x: T.x, y: T.y, r: T.r, kind: 'cd4', state: 'resting', emph: 'context' });
    const backDeg = Tg.deg + 180, ps = G.ps;
    const [sp0, sp1] = Tg.spread || [16, 19];
    const pair = (i, side) => {
      const a = backDeg + side * (sp0 + sp1 * i);
      const Q = polar(T.x, T.y, T.r, a), far = polar(T.x, T.y, T.r + Tg.gap, a), P = Mx.toward(far[0], far[1]);
      const D = Math.hypot(P[0] - Q[0], P[1] - Q[1]);
      return { Q, P, D, qa: Math.atan2(P[1] - Q[1], P[0] - Q[0]) / D2R, pa: Math.atan2(Q[1] - P[1], Q[0] - P[0]) / D2R };
    };
    let ringAt = null;
    for (let i = 0; i < 3; i++) {
      const A = pair(i, Tg.side), o = m.mhc[i];
      const w = V.mhcW[i], wc = fresh(w);
      const mLen = 7 * ps, mR = 4.2 * ps, cupR = 4.6 * ps;
      if (o > 0.01) {
        const mp = mhc2Pin(wc, { x: A.P[0], y: A.P[1], ang: A.pa, len: mLen, r: mR });
        F.tcrPin(wc, { x: A.Q[0], y: A.Q[1], ang: A.qa, len: Math.max(4, A.D - (mLen + 1.32 * mR) - cupR * 0.35), cup: cupR });
        if (i === 0) ringAt = mp.head;
      }
      F.setAlpha(w, o);
      // a receptor no MHC class II meets: paler (it reads nothing)
      const fw = V.tcrFree[i], fc = fresh(fw);
      if (o < 0.99) F.tcrPin(fc, { x: A.Q[0], y: A.Q[1], ang: A.qa, len: 9 * ps, cup: cupR });
      F.setAlpha(fw, (1 - o) * F.EMPH.context);
      // the brake side: PD-L1 on the macrophage meets PD-1 on the T cell (the tumor only)
      const B = pair(i, -Tg.side);
      const pw = V.pdW[i], pc = fresh(pw);
      if (m.pd > 0.01) {
        const pl = 8 * ps, pr = 4.2 * ps, stack = pl * 0.36 + 2 * pr * 1.3 + pr * 0.18, hr = 3.8 * ps;
        F.pdl1Pin(pc, { x: B.P[0], y: B.P[1], ang: B.pa, len: pl, r: pr });
        F.pd1Pin(pc, { x: B.Q[0], y: B.Q[1], ang: B.qa, len: Math.max(4, B.D - stack - hr), r: hr });
      }
      F.setAlpha(pw, m.pd);
    }
    V.ringW.replaceChildren();
    if (ringAt && m.ring > 0.01) {
      const rg = F.recognition(V.ringW, { x: ringAt[0], y: ringAt[1], r: 8.5 * ps, line: 'cd4', chip: false });
      F.setAlpha(rg.grp, m.ring);
    }
    // its IL-10 and TGF-β reaching the T cell: a short arc from its rim to the T cell's side (slot 0 nearest the T cell)
    const qA = Mx.edge(G.quiet.deg, 8 * k), qB = polar(T.x, T.y, T.r + 9 * k, G.quiet.tDeg);
    // bowed outward, away from the macrophage's centre
    const qMid = lerp2(qA, qB, 0.5), qd = Math.atan2(qB[1] - qA[1], qB[0] - qA[0]);
    const qC = [-1, 1].map((sd) => [qMid[0] + Math.cos(qd + sd * Math.PI / 2) * G.quiet.bow, qMid[1] + Math.sin(qd + sd * Math.PI / 2) * G.quiet.bow])
      .reduce((a, b) => (Math.hypot(a[0] - Mx.x, a[1] - Mx.y) > Math.hypot(b[0] - Mx.x, b[1] - Mx.y) ? a : b));
    const qPts = quad(qA, qC, qB, 24);
    V.quietW.forEach((w, i) => {
      const [x, y] = nudge(atT(qPts, 0.88 - i * 0.25), V.jit.quiet[i], 3 * k), c = fresh(w);
      if (i % 2) SIGNAL.tgfb(turned(c, x, y, 9 + i), x, y, sg); else SIGNAL.own(c, x, y, sg, ownHex);
      F.setAlpha(w, m.quiet[i]);
    });
    // the two signal chips beside the T cell
    // (on the phone the "−" chip stands fixed, beside its name: Tg.chipMAt)
    const chipP = [T.x + Tg.chipP[0], T.y + Tg.chipP[1]], chipM = Tg.chipMAt || [T.x + Tg.chipM[0], T.y + Tg.chipM[1]];
    V.chipP = chipP; V.chipM = chipM;
    const pC = fresh(V.plusW), mC = fresh(V.minusW);
    F.setAlpha(F.chip(pC, { x: chipP[0], y: chipP[1], r: Tg.chipR, sign: 1, state: 'on' }), m.ring);
    // off is one mark for both signs: the empty dashed ring (FIGURE-AUDIT §4 rule 10)
    F.setAlpha(F.chip(pC, { x: chipP[0], y: chipP[1], r: Tg.chipR, sign: 1, state: 'off' }), 1 - m.ring);
    const qOn = Math.max(m.quiet[0], m.pd);
    F.setAlpha(F.chip(mC, { x: chipM[0], y: chipM[1], r: Tg.chipR, sign: -1, state: 'on' }), qOn);
    F.setAlpha(F.chip(mC, { x: chipM[0], y: chipM[1], r: Tg.chipR, sign: -1, state: 'off' }), 1 - qOn);

    // ---- words on the stage
    words(m, J, tu);

    // once the springs come to rest, the keyboard stops and hit pads follow what is shown
    if (syncDue && springs.s.settled() && springs.tu.settled()) { syncDue = false; names.sync(); }
    if (gliding) {
      ctrl.slider.set(s);
      if (springs.s.settled()) { gliding = false; springs.s.set(...FOLLOW); ctrl.slider.set(S.s); }
    }
  }

  // the cup, the phagosomes and the eaten cell, each into its own named wrapper
  function contents(Mx, phago, m, tu) {
    const t = mixTone(tone('macrophage', 'subject'), tone('tam', 'subject'), tu);
    const sac = (c, px, py, pr) => el('circle', { cx: fx(px), cy: fx(py), r: fx(pr), fill: mix(t.lit, INK.white, 0.5), stroke: t.line, 'stroke-width': 1.3 }, c);
    const { x, y, r } = Mx;
    V.ph = {};
    for (const q of phago) {
      const w = q.kind === 'whole' ? V.wholeW : V.piecesW, c = fresh(w);
      const px = x + r * q.u, py = y + r * q.v, pr = r * q.r;
      V.ph[q.kind] = [px, py, pr];
      sac(c, px, py, pr);
      if (q.kind === 'whole') F.bacterium(c, { x: px, y: py, len: pr * 1.05, w: pr * 0.46, ang: q.rot, flagella: 0, seed: 4, emph: 'subject' });
      else bacterialPieces(c, { x: px, y: py, r: pr * 0.62 });
      F.setAlpha(w, q.o);
    }
    const [eu, ev] = V.G.ph?.eaten || [-0.46, -0.34];
    const ex = x + r * eu, ey = y + r * ev, er = r * 0.2;
    V.ph.eaten = [ex, ey, er];
    const eC = fresh(V.eatenW);
    if (m.eaten > 0.005) {
      // the same place as the whole bacterium's phagosome: they never show together
      sac(eC, ex, ey, er);
      deadNeutrophil(eC, { x: ex, y: ey, r: er * 0.78 });
    }
    F.setAlpha(V.eatenW, m.eaten);
    const cC = fresh(V.cupW);
    if (m.cup > 0.01) {
      const G = V.G, cupA = G.cupDeg * D2R;
      const [bx, by] = polar(x, y, Mx.R(cupA) + G.bw * 0.2, G.cupDeg);
      F.bacterium(cC, { x: bx, y: by, len: G.bl, w: G.bw, ang: G.cupDeg + 90, flagella: 0, seed: 7, emph: 'subject' });
      V.ph.cup = [bx, by];
    }
    F.setAlpha(V.cupW, m.cup);
  }

  // ================================================================ words on the stage
  // Six job names keep their places at every s. A job name has three strengths, set by how much of the job
  // the cell is doing (jobs()): grey and bare at zero; a middle strength, bare, when one item is left; its
  // colour and its gloss when more are. The signal names follow the same rule. Labels are rebuilt only
  // when what they say changes; leaders follow their targets each frame.
  function words(m, J, tu) {
    const { G, L } = V, name = L.name, tumor = tu > 0.5;
    // only a phagosome left to show the killing: on narrow stages the label then needs a leader to it
    const onlyPh = m.cup < 0.5 && m.free[0] < 0.5;
    const key = JSON.stringify([J, tumor, modeWord(m.s, tumor), m.eaten > 0.5, onlyPh]);
    const macText = tone(tumor ? 'tam' : 'macrophage', 'subject').text;
    if (key !== V.labKey) {
      V.labKey = key;
      V.labs.replaceChildren();
      V.lab = buildLabels(name, G, m, J, tumor, macText);
    }
    // leaders that follow what they name (the signal files start at their names: no leaders)
    const compact = name === 'compact';
    // a leader only at full strength (a job with one item left is named bare)
    if (V.lab.kills && J.kills >= 2 && (name === 'desktop' || compact || onlyPh)) {
      const free = V.free.find((b, i) => m.free[i] > 0.5);
      const pc = V.ph.pieces;
      // on the phone the leader drops onto what it names; elsewhere it meets it from the side
      const at = m.cup > 0.5 && V.ph.cup ? (compact ? [V.ph.cup[0], V.ph.cup[1] - G.bw * 0.7] : [V.ph.cup[0] - 12 * G.k, V.ph.cup[1] + 4])
        : free ? (compact ? [free.x, free.y - G.bw * 0.7] : [free.x - G.bl * 0.55, free.y])
          : compact ? [pc[0], pc[1] - pc[2]] : [pc[0] - pc[2], pc[1]];
      // on the tablet the eaten cell's label sits under this one: go round its right end and round the
      // IFN-γ dimer beside it
      const e = name === 'tablet' && V.lab.eaten ? V.lab.eaten.box : null;
      V.lab.kills.retarget(at, { via: e ? [[Math.max(e.x1 + 30, G.killsVia || 0), V.lab.kills.box.y1 + 10]] : [] });
    }
    if (V.lab.eaten && V.ph.eaten) V.lab.eaten.retarget(compact ? [V.ph.eaten[0], V.ph.eaten[1] - V.ph.eaten[2] - 1] : [V.ph.eaten[0] - V.ph.eaten[2] - 1, V.ph.eaten[1] + 2]);
    if (V.lab.recruits && J.recruits >= 2) {
      // the threshold jobs() counts by (level(): 0.5 and up), so a neutrophil at exactly 0.5 counts here too
      const vis = V.neut.filter((n, i) => m.neut[i] >= 0.5), box = V.lab.recruits.box;
      const lx = (box.x0 + box.x1) / 2, ly = compact ? (box.y0 + box.y1) / 2 : box.y0;
      const n = vis.reduce((b, q) => (Math.hypot(q.n.x - lx, q.n.y - ly) < Math.hypot(b.n.x - lx, b.n.y - ly) ? q : b), vis[0]);
      if (n) V.lab.recruits.retarget(n.n.edge(Math.atan2(ly - n.n.y, lx - n.n.x) / D2R, 2));
    }
    if (compact && V.lab.rebuilds && J.rebuilds >= 2) {
      // up to the lowest fibre laid so far
      const last = V.fibres.filter((f, i) => m.fibres[i] > 0.5).pop();
      if (last) { const b = last.getBBox(), lb = V.lab.rebuilds.box; V.lab.rebuilds.retarget([clamp((lb.x0 + lb.x1) / 2, b.x + 6, b.x + b.width - 6), b.y + b.height + 3]); }
    }
    if (V.lab.grows && J.grows >= 2 && V.sp.tip) {
      // the nearest drawn point of the sprout, so the leader stays short
      const b = V.lab.grows.box, lx = (b.x0 + b.x1) / 2, ly = (b.y0 + b.y1) / 2;
      const n = Math.max(2, Math.round((V.spPts.length - 1) * m.grow) - 2);
      const near = V.spPts.slice(0, n).reduce((q, p) => (Math.hypot(p[0] - lx, p[1] - ly) < Math.hypot(q[0] - lx, q[1] - ly) ? p : q), V.spPts[0]);
      V.lab.grows.retarget([near[0], near[1]]);
    }
  }

  function buildLabels(name, G, m, J, tumor, macText) {
    const p = V.labs, o = {};
    // three strengths, darkest to palest in colour and in greyscale: its colour (gloss and leader) when
    // at work; halfway between its colour and the off grey, bare, with one item left; a pale grey, bare,
    // at zero (4.66:1 on the plate)
    const OFF = mix(INK.type3, INK.plate, 0.08);
    const tint = (lv, full) => (lv >= 2 ? full : lv === 1 ? mix(full, OFF, 0.5) : OFF);
    const job = (lv, opts) => F.label(p, { ...opts, fill: tint(lv, macText), gloss: lv >= 2 ? opts.gloss || [] : [] });
    const lane = (lv, opts) => F.label(p, { ...opts, fill: tint(lv, INK.type), gloss: lv >= 2 ? opts.gloss || [] : [] });
    const jobStacked = (lv, opts) => stacked(p, { ...opts, fill: tint(lv, macText), gloss: lv >= 2 ? opts.gloss || [] : [] });
    const laneStacked = (lv, opts) => stacked(p, { ...opts, fill: tint(lv, INK.type), gloss: lv >= 2 ? opts.gloss || [] : [] });
    const macName = tumor ? 'Tumor-associated macrophage' : 'Macrophage';
    const mode = modeWord(m.s, tumor);
    const tumorFill = tone('cancer', 'subject').text;
    const cd4Fill = tone('cd4', 'subject').text;
    const T = V.T, cP = V.chipP, cM = V.chipM, B = G.lab;
    // in the tumor: the cell the branch reaches, named; the stipple named on itself
    const tumorNames = (cancer, lowO2, anchor = 'start', twoLines = false) => {
      if (twoLines) stacked(p, { x: cancer[0], y: cancer[1], anchor, names: ['Cancer', 'cells'], fill: tumorFill });
      else F.label(p, { x: cancer[0], y: cancer[1], anchor, name: 'Cancer cells', fill: tumorFill });
      const t = twoLines ? F.lines(p, lowO2[0], lowO2[1], ['Low', 'oxygen'], 'fk-caps', { lh: 15, fill: INK.type2 })
        : F.text(p, lowO2[0], lowO2[1], 'Low oxygen', 'fk-caps', { anchor: 'middle', fill: INK.type2 });
      // the stipple knocked out under its name
      const b = t.getBBox(), pad = 5;
      for (const [a, v] of Object.entries({ x: b.x - pad, y: b.y - pad + 1, width: b.width + 2 * pad, height: b.height + 2 * pad - 2, rx: 4 })) V.oxyPad.setAttribute(a, fx(v));
    };
    if (name === 'desktop') {
      F.label(p, { x: G.mac.x, y: 32, anchor: 'middle', name: macName, gloss: [mode], fill: macText });
      lane(J.danger, { x: 384, y: 50, anchor: 'end', name: 'Danger signals', gloss: ['microbes, IFN-γ'] });
      if (!tumor) lane(J.calm, { x: 740, y: 50, name: 'Calm-down and repair signals', gloss: ['IL-4, IL-13, IL-10, TGF-β'] });
      else F.label(p, { x: 740, y: 50, name: 'Signals in the tumor', gloss: ['CSF-1, IL-10, TGF-β, lactate'], fill: tumorFill });
      if (tumor) tumorNames([912, 274], [1096, 284], 'end');
      o.kills = job(J.kills, { x: 300, y: 232, anchor: 'end', name: 'Kills microbes', gloss: ['engulfs and digests them'] });
      // under "Kills microbes" (over it, the grey job name would read as its gloss)
      if (m.eaten > 0.5) o.eaten = F.label(p, { x: 300, y: 290, anchor: 'end', name: 'A dead neutrophil, eaten', fill: macText });
      o.recruits = job(J.recruits, { x: 214, y: 592, name: 'Recruits more cells', gloss: ['its cytokines call neutrophils'] });
      job(J.activates, { x: cP[0] - 20, y: cP[1] - 3, anchor: 'end', name: 'Helps activate T cells', gloss: ['shows it a microbe’s fragment'] });
      job(J.quiets, { x: cM[0] + 20, y: cM[1] - 3, name: 'Quiets T cells', gloss: tumor ? ['PD-L1 meets PD-1, a brake;', 'IL-10, TGF-β'] : ['IL-10, TGF-β'] });
      F.label(p, { x: T.x, y: T.y + T.r + 22, anchor: 'middle', name: 'Helper T cell', fill: cd4Fill });
      o.grows = job(J.grows, { x: 866, y: 478, name: 'Helps grow blood vessels', gloss: [tumor ? 'a branch reaches the tumor' : 'a capillary sprouts toward it'] });
      job(J.rebuilds, { x: 826, y: 598, anchor: 'end', name: 'Helps rebuild tissue', gloss: ['a fibroblast lays collagen'] });
    } else if (name === 'tablet') {
      // the T cell's jobs above and below it, its name beside it; glosses only on the signal names
      F.label(p, { x: B.title[0], y: B.title[1], name: macName, gloss: [mode], fill: macText });
      lane(J.danger, { x: B.danger[0], y: B.danger[1], name: 'Danger signals', gloss: ['microbes, IFN-γ'] });
      if (tumor) F.label(p, { x: B.calm[0], y: B.calm[1], anchor: 'end', name: 'Signals in the tumor', gloss: ['CSF-1, IL-10, TGF-β, lactate'], fill: tumorFill });
      else lane(J.calm, { x: B.calm[0], y: B.calm[1], anchor: 'end', name: 'Calm-down and repair signals', gloss: ['IL-4, IL-13, IL-10, TGF-β'] });
      if (tumor) tumorNames(B.cancer, B.lowO2);
      o.kills = job(J.kills, { x: B.kills[0], y: B.kills[1], name: 'Kills microbes' });
      if (m.eaten > 0.5) {
        // on two lines, clear of the last IFN-γ dimer over the rim (it stays to about 0.87)
        o.eaten = F.label(p, { x: B.eaten[0], y: B.eaten[1], name: 'A dead neutrophil,', fill: macText });
        F.lines(o.eaten.grp, B.eaten[0], B.eaten[1] + F.TYPE.nameToGloss, ['eaten'], 'fk-name', { fill: macText });
      }
      jobStacked(J.activates, { x: cP[0] + 20, y: cP[1] - 3, names: ['Helps activate', 'T cells'] });
      F.label(p, { x: T.x + T.r + 12, y: T.y + 5, name: 'Helper T cell', fill: cd4Fill });
      job(J.quiets, { x: cM[0] + 20, y: cM[1] + 5, name: 'Quiets T cells' });
      o.recruits = jobStacked(J.recruits, { x: B.recruits[0], y: B.recruits[1], anchor: 'middle', names: ['Recruits', 'more cells'] });
      o.rebuilds = jobStacked(J.rebuilds, { x: B.rebuild[0], y: B.rebuild[1], anchor: 'middle', names: ['Helps rebuild', 'tissue'] });
      o.grows = jobStacked(J.grows, { x: B.grows[0], y: B.grows[1], anchor: 'middle', names: ['Helps grow', 'blood vessels'] });
    } else {
      // phones: every name beside what it names (G.lab); the job glosses are on their name cards
      F.label(p, { x: B.title[0], y: B.title[1], name: macName, gloss: [mode], fill: macText });
      lane(J.danger, { x: B.danger[0], y: B.danger[1], name: 'Danger signals', gloss: ['microbes, IFN-γ'] });
      if (tumor) stacked(p, { x: B.calm[0], y: B.calm[1], anchor: 'end', names: ['Signals in the tumor'], gloss: ['CSF-1, IL-10, TGF-β,', 'lactate'], fill: tumorFill });
      else laneStacked(J.calm, { x: B.calm[0], y: B.calm[1], anchor: 'end', names: ['Calm-down and', 'repair signals'], gloss: ['IL-4, IL-13, IL-10, TGF-β'] });
      if (tumor) tumorNames(B.cancer, B.lowO2, 'end', true);
      o.kills = job(J.kills, { x: B.kills[0], y: B.kills[1], name: 'Kills microbes' });
      if (m.eaten > 0.5) o.eaten = stacked(p, { x: B.eaten[0], y: B.eaten[1], names: ['A dead neutrophil,', 'eaten'], fill: macText });
      jobStacked(J.activates, { x: B.act[0], y: B.act[1], anchor: 'end', names: ['Helps activate', 'T cells'] });
      F.label(p, { x: B.tname[0], y: B.tname[1], anchor: 'end', name: 'Helper T cell', fill: cd4Fill });
      job(J.quiets, { x: B.quiets[0], y: B.quiets[1], anchor: 'end', name: 'Quiets T cells', gloss: tumor ? ['PD-L1 meets PD-1;', 'IL-10, TGF-β'] : ['IL-10, TGF-β'] });
      o.recruits = jobStacked(J.recruits, { x: B.recruits[0], y: B.recruits[1], names: ['Recruits', 'more cells'] });
      o.rebuilds = jobStacked(J.rebuilds, { x: B.rebuild[0], y: B.rebuild[1], names: ['Helps rebuild', 'tissue'] });
      // in the tumor the gloss stays, so the block stands two lines higher
      const gy = tumor && J.grows >= 2 ? B.grows[1] - 2 * F.TYPE.glossStep : B.grows[1];
      o.grows = jobStacked(J.grows, { x: B.grows[0], y: gy, anchor: 'end', names: ['Helps grow', 'blood vessels'], gloss: tumor ? ['a branch reaches', 'the tumor'] : [] });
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
