// ch11-four-fixes · Figure 11.2 "Four weak links", on the Focus kit (assets/js/focus/).
//
// Interactive switchboard for the four-weak-links framework (not a quantitative model):
// four two-position switches (Target · Alarm · Tumor at vaccination · Brakes) and two presets
// drive two linked places on one Focus cream plate:
//   LEFT / TOP    Lymph node: priming (dendritic cell presenting self peptide or neoantigen on
//                 MHC-I to naive CD8 T cells; weak alarm -> sparse B7 & anergic 'off' cells;
//                 strong alarm -> mature DC, B7/CD28, '+' signal 2, division and armed exit)
//   below it      what priming made: a lens on one of its contacts (Affinity: Low / High, the receptor's
//                 loops on the peptide in its groove) and T cells primed (8-dot tally)
//   RIGHT / BOT   Tumor: the attack (large growing mass with bare MHC-less hiding cells, or
//                 6 scattered cells after surgery; PD-1/PD-L1 braking vs anti-PD-1 release), in
//                 tissue that runs off the plate
//   below it      Vaccine effect (cartoon) (verdict disc + verbatim tier text)
//
// Model parity: P = target + alarm, K = size + brakes, tier = min(P, K), primed = 1 / 3 / 3 / 8.
// Every entity is named on hover, tap or keyboard with F.namer(). Places, bridge arrow and
// readout labels remain anchored across transitions; controls animate calmly on F.EASE and snap
// under reduced motion or when off-screen.
import * as F from '../focus/index.js';
import { STATUS } from './shared/cycle-data.js';

const ID = 'ch11-four-fixes';
const { INK, ROLE, el, g, fx, polar, tone } = F;

const LAYOUTS = {
  desktop: { w: 1152, h: 652 },
  tablet: { w: 600, h: 776 },
  compact: { w: 328, h: 756 },
};

// ------------------------------------------------------------------ verbatim copy (synced with 11-vaccines.md)
const SWITCHES = [
  {
    id: 'target', label: 'Target',
    opts: ['Tumor-associated antigen', 'Tumor mutations (neoantigens)'],
    caps: [
      'T cells that recognize proteins the body already makes are rarer and usually bind with lower affinity; many of the highest-affinity ones were removed by negative selection in the thymus.',
      'The mutation is new to the body, so T cells that bind it with high affinity were never deleted.',
    ],
  },
  {
    id: 'alarm', label: 'Alarm',
    opts: ['Weak', 'Strong'],
    caps: [
      'Without a strong danger signal, dendritic cells give T cells signal 1 but not signal 2. Few T cells multiply.',
      'A strong adjuvant fully activates the dendritic cells, and matching T cells multiply.',
    ],
  },
  {
    id: 'size', label: 'Tumor at vaccination',
    opts: ['Large, spread', 'Microscopic, after surgery'],
    caps: [
      'Billions of cancer cells, many of them able to hide: the newly primed T cells are outnumbered.',
      'After surgery, only scattered cancer cells remain, and the T cells can outnumber them.',
    ],
  },
  {
    id: 'brakes', label: 'Brakes',
    opts: ['On', 'Released (anti-PD-1)'],
    caps: [
      'Cancer cells express PD-L1, which binds the PD-1 brake on T cells and inhibits them.',
      'Anti-PD-1 antibodies block the brake, so armed T cells that bind well can keep killing.',
    ],
  },
];

const TIERS = [
  { kind: 'no', text: 'Little or no effect' },
  { kind: 'partial', text: 'A response, no clear benefit' },
  { kind: 'yes', text: 'The combination now in trials: in a phase 3 melanoma trial it led to fewer relapses than anti-PD-1 alone. It is not yet approved.' },
];

const PRESETS = [
  {
    id: 'A', label: 'A typical 1990s vaccine', cfg: [0, 0, 0, 0],
    caption: 'Peptides from normal proteins, a mild adjuvant, and patients with advanced disease. In one large tally of such trials, fewer than 3 in 100 patients saw their tumors shrink.',
  },
  {
    id: 'B', label: 'Personal mRNA vaccine + anti-PD-1 after surgery', cfg: [1, 1, 1, 1],
    // Last sentence imported verbatim from shared/cycle-data.js STATUS (FIGURE-AUDIT §7.2).
    caption: `Neoantigens, mRNA, microscopic disease after surgery and released brakes. In a 157-patient melanoma trial, relapses were less common with the vaccine than with anti-PD-1 alone, a borderline result. ${STATUS['mrna-vaccine'].text}.`,
  },
];

const DISCLAIMER = 'A cartoon of a framework, not a simulation of any real trial. Anti-PD-1 after surgery lowers the risk of relapse on its own; trials measure what a vaccine adds. Real outcomes depend on many more factors.';

// ------------------------------------------------------------------ rule helpers
const scoreP = (c) => c[0] + c[1];
const scoreK = (c) => c[2] + c[3];
const tierOf = (c) => Math.min(scoreP(c), scoreK(c));
const primedOf = (c) => [[1, 3], [3, 8]][c[0]][c[1]];

const ang = (ax, ay, bx, by) => (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
const angDiff = (a, b) => Math.abs((((a - b) + 540) % 360) - 180);

// ------------------------------------------------------------------ figure CSS (controls & captions)
const CSS = `
[data-figure="${ID}"] .ff-cut { opacity: 0; }
[data-figure="${ID}"] .ff-caps { flex: 1 1 100%; display: grid; max-width: var(--measure); }
[data-figure="${ID}"] .ff-cap {
  grid-area: 1 / 1; margin: 0; align-self: start;
  font-family: var(--font-body); font-size: var(--text-sm); line-height: 1.55; color: var(--ink-2);
  visibility: hidden; opacity: 0;
  transition: opacity var(--dur-3) var(--ease-out), visibility 0s linear var(--dur-3);
}
[data-figure="${ID}"] .ff-cap.is-on {
  visibility: visible; opacity: 1;
  transition: opacity var(--dur-3) var(--ease-out), visibility 0s;
}
[data-figure="${ID}"] .ff-cap .k,
[data-figure="${ID}"] .ff-preset-cap .k {
  display: block; margin-bottom: 0.2rem;
  font-family: var(--font-ui); font-size: var(--text-2xs); font-weight: 650;
  letter-spacing: var(--tracking-caps); text-transform: uppercase; color: var(--accent);
}
[data-figure="${ID}"] .ff-cap .hint { font-family: var(--font-ui); font-size: var(--text-xs); color: var(--ink-3); }
[data-figure="${ID}"] .ff-preset-cap {
  flex: 1 1 100%; margin: 0; max-width: var(--measure);
  padding: 0.7rem 0.95rem; border-radius: var(--r-md);
  background: var(--paper-2); border: 1px solid var(--rule);
  font-family: var(--font-body); font-size: var(--text-sm); line-height: 1.55; color: var(--ink-2);
}
[data-figure="${ID}"] .ff-preset-cap[hidden] { display: none; }
[data-figure="${ID}"] .ff-switches {
  flex: 1 1 100%; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--s-3);
}
[data-figure="${ID}"] .ff-sw {
  min-width: 0; padding: 0.6rem 0.65rem 0.7rem;
  border: 1px solid var(--rule); border-radius: var(--r-md); background: var(--surface);
}
[data-figure="${ID}"] .ff-sw .chips__label {
  display: flex; align-items: center; gap: 0.4rem; margin: 0 0 0.45rem;
  font-family: var(--font-ui); font-size: var(--text-2xs); font-weight: 650;
  letter-spacing: var(--tracking-caps); text-transform: uppercase; color: var(--ink-3);
}
[data-figure="${ID}"] .ff-sw .chips__label .n { color: var(--accent); }
[data-figure="${ID}"] .ff-sw .chips__tray { display: grid; grid-template-rows: auto auto; gap: 4px; }
[data-figure="${ID}"] .ff-sw .chip {
  width: 100%; justify-content: flex-start; border-radius: var(--r-sm);
  min-height: 2.75rem; padding: 0.35rem 0.6rem;
  font-family: var(--font-ui); font-size: var(--text-xs); line-height: 1.25;
}
[data-figure="${ID}"] .ff-sw .chip::before {
  content: ""; flex-shrink: 0; width: 0.8rem; height: 0.8rem; border-radius: 50%;
  box-shadow: inset 0 0 0 1.5px var(--ink-3);
}
[data-figure="${ID}"] .ff-sw .chip[aria-pressed="true"]::before {
  box-shadow: inset 0 0 0 1.5px var(--accent), inset 0 0 0 4px var(--surface);
  background: var(--accent);
}
[data-figure="${ID}"] .ff-presets {
  flex: 1 1 100%; display: flex; flex-wrap: wrap; align-items: center; gap: var(--s-2) var(--s-3);
}
[data-figure="${ID}"] .ff-presets__k {
  font-family: var(--font-ui); font-size: var(--text-xs); font-weight: 600; color: var(--ink-3);
}
[data-figure="${ID}"] .ff-presets .btn {
  height: auto; min-height: var(--btn-h); padding-block: 0.35rem;
  white-space: normal; text-align: left; font-family: var(--font-ui);
}
[data-figure="${ID}"] .ff-presets .btn .tag { font-weight: 700; color: var(--accent); margin-right: 0.35rem; }
[data-figure="${ID}"] .ff-disc {
  flex: 1 1 100%; margin: 0; max-width: var(--measure);
  font-family: var(--font-ui); font-size: var(--text-xs); line-height: 1.5; color: var(--ink-3);
}
@container fig (max-width: 899.98px) {
  [data-figure="${ID}"] .ff-switches { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@container fig (max-width: 599.98px) {
  [data-figure="${ID}"] .ff-switches { gap: var(--s-2); }
  [data-figure="${ID}"] .ff-sw { padding: 0.5rem 0.5rem 0.55rem; }
}
`;

function injectCSS() {
  if (document.getElementById(`${ID}-style`)) return;
  const s = document.createElement('style');
  s.id = `${ID}-style`;
  s.textContent = CSS;
  document.head.append(s);
}

// ------------------------------------------------------------------ geometry on the page
/** px sizes of the pins in a contact, for T cells about r px in radius: cup, tl the receptor's; mr, ml MHC's; pr, pl PD-1's; lr, ll PD-L1's
 *  and B7's; cr CD28's; off: how far a contact's two pairs stand from its middle; y: the drug antibody's size */
const pinsFor = (r) => ({
  cup: Math.max(2.8, r * 0.19), tl: Math.max(2.4, r * 0.15), mr: Math.max(2.3, r * 0.155), ml: Math.max(1.8, r * 0.12),
  pr: Math.max(2.3, r * 0.155), pl: Math.max(2.4, r * 0.15), lr: Math.max(2.1, r * 0.14), ll: Math.max(1.8, r * 0.12),
  cr: Math.max(1.8, r * 0.12), off: r * 0.36, y: Math.max(8.6, r * 0.5),
});

/** the tissue the tumor lies in, as the points of its edge: it runs off the plate at its sides and ends in an uneven line where the
 *  readouts begin. edge: that line's course; x0, x1: the plate's sides */
const alongEdge = (pts) => F.I.flat(F.I.spline(pts, false, 0.5), 6);
function tissueEdge(name, x0, x1) {
  if (name === 'desktop') return [...alongEdge([[536, 0], [530, 84], [517, 186], [526, 300], [512, 404], [524, 492], [574, 540], [700, 550], [846, 543], [990, 552], [x1, 545]]), [x1, 0]];
  const [top, bot] = name === 'tablet' ? [[[x0, 399], [90, 391], [210, 398], [330, 389], [450, 396], [x1, 388]], [[x1, 694], [470, 700], [320, 693], [150, 701], [x0, 695]]]
    : [[[x0, 383], [60, 377], [130, 382], [210, 375], [x1, 380]], [[x1, 664], [230, 669], [120, 663], [x0, 668]]];
  return [...alongEdge(top), ...alongEdge(bot)];
}

function layoutGeom(name) {
  if (name === 'desktop') {
    return {
      name, compact: false, pad: 32,
      node: {
        cx: 232, cy: 240, rx: 200, ry: 188, hilum: 0, port: 44, dc: [168, 240], dcR: [47, 51], rT: 25, rDiv: 17.5, rExit: 19.5,
        naive: [[318, 124, 12.8], [343, 137, 11.6], [325, 150, 12.2], [366, 164, 12], [362, 340, 12.6], [341, 354, 11.6], [360, 366, 12], [319, 387, 12.4], [292, 112, 11.6]],
        out: {
          1: { exit: [[386, 247, 0]] },
          '3s': { div: [[312, 206, -22, 0.8]], exit: [[386, 247, 0]] },
          '3w': { exit: [[338, 204, 14], [390, 247, 0], [334, 296, -16]] },
          8: { div: [[286, 172, -30, 0.66], [288, 336, 28, 0.9]], exit: [[349, 204, 12], [316, 250, -4], [351, 298, -14], [391, 247, 0]] },
        },
      },
      lens: { cx: 304, cy: 534, r: 92, s: 15.5, tie: 50 }, // tie: how far round the lens its left line may end, above the peptide's leader
      bridge: { dx: 8, to: [540, 0], labelAt: [492, -13], anchor: 'middle' },
      tumor: {
        fibre: 58,
        mass: { cx: 877, cy: 296, rx: 190, ry: 164, cell: 28.5, a0: -126, step: 24, seed: 54, grow: 50 }, rT: 27, bareAt: -47, idle: [54, 23, -26, -70],
        rC: 46, rM: 30,
        spots: [[706, 206], [684, 408], [896, 238], [890, 428], [1084, 172], [1076, 380]],
      },
      readout: {
        affCap: [32, 480], affText: [32, 504, 'fk-head'],
        tallyCap: [32, 596], tallyAt: [32, 608], tallyCell: 19, tallyGap: 5,
        outCap: [560, 584], outDisc: [573, 614, 13], outText: [596, 612, 620, 68, 'fk-name', 20],
      },
      quiet: [[0, 438, 440, 214], [540, 562, 612, 90]],
      caps: { node: [32, 32], tumor: [560, 32], illus: [1120, 32], headerH: 46 },
      lab: {
        dc: [126, 96], mhc: [32, 544], tcr: [410, 520], sig2: [32, 414],
        grip: { micro: [938, 150], large1: [586, 342], large3: [560, 190] },
        brake: [560, 76], drug: [560, 76], bare: [1120, 84], grow: [1120, 516], killed: [560, 470], kills: [560, 508], left: [1120, 498],
      },
    };
  }
  if (name === 'tablet') {
    return {
      name, compact: false, pad: 20,
      node: {
        cx: 398, cy: 184, rx: 184, ry: 136, hilum: 90, port: 36, dc: [326, 188], dcR: [36, 39], rT: 19.5, rDiv: 14, rExit: 15.5,
        naive: [[528, 122, 10], [548, 138, 9.4], [530, 146, 9.8], [556, 196, 10], [540, 214, 9.4], [486, 88, 9.8], [504, 100, 9.4], [508, 262, 9.8]],
        out: {
          1: { exit: [[402, 288, 90]] },
          '3s': { div: [[446, 178, 24, 0.8]], exit: [[402, 288, 90]] },
          '3w': { exit: [[440, 232, 100], [402, 290, 90], [372, 262, 70]] },
          8: { div: [[434, 122, 18, 0.66], [492, 172, 34, 0.9]], exit: [[438, 206, 100], [364, 270, 70], [402, 296, 90], [452, 262, 125]] },
        },
      },
      lens: { cx: 102, cy: 187, r: 78, s: 13.2, tie: -2 }, // here its upper line, under the cell's process
      bridge: { dx: 6, to: [0, 404], labelAt: [410, 368], anchor: 'start' },
      tumor: {
        fibre: 42,
        mass: { cx: 356, cy: 546, rx: 124, ry: 98, cell: 18.6, a0: -126, step: 24, seed: 261, grow: 34 }, rT: 18, bareAt: -30, idle: [60, 20, -12, -50],
        rC: 31, rM: 20,
        spots: [[192, 518], [170, 630], [334, 514], [350, 622], [498, 482], [506, 610]],
      },
      readout: {
        affCap: [20, 329], affText: [92, 329, 'fk-head'],
        tallyCap: [20, 354], tallyAt: [20, 362], tallyCell: 16, tallyGap: 4,
        outCap: [20, 726], outDisc: [33, 752, 12], outText: [54, 748, 757, 68, 'fk-name', 19],
      },
      quiet: [[0, 36, 190, 342], [0, 706, 600, 70]],
      caps: { node: [20, 24], tumor: [20, 418], illus: [580, 24], headerH: 36 },
      lab: {
        dc: [302, 78], mhc: [20, 64], tcr: [20, 286], sig2: [214, 330],
        grip: { micro: [372, 470], large1: [166, 588], large3: [134, 485] },
        brake: [20, 446], brake8: [20, 604], drug: [20, 446], bare: [580, 422], grow: [580, 670], killed: [20, 650], kills: [20, 562], left: [580, 672],
      },
    };
  }
  return {
    name: 'compact', compact: true, pad: 14,
    node: {
      cx: 164, cy: 152, rx: 150, ry: 92, hilum: 38, port: 28, dc: [104, 152], dcR: [26, 28], rT: 14.6, rDiv: 11, rExit: 12,
      naive: [[204, 90, 8], [220, 97, 7.4], [212, 106, 7.6], [268, 118, 8], [282, 129, 7.4], [186, 214, 7.8], [172, 219, 7.2]],
      out: {
        1: { exit: [[256, 194, 40]] },
        '3s': { div: [[208, 142, 24, 0.8]], exit: [[256, 194, 40]] },
        '3w': { exit: [[206, 146, 30], [258, 194, 40], [212, 190, 20]] },
        8: { div: [[196, 122, 18, 0.66], [250, 143, 34, 0.9]], exit: [[202, 160, 20], [235, 175, 40], [266, 197, 40], [213, 203, 0]] },
      },
    },
    lens: { cx: 212, cy: 302, r: 46, s: 8.2, tie: 24 }, // here above the two leaders
    bridge: { dx: 4, to: [298, 388], labelAt: [292, 371], anchor: 'end' },
    tumor: {
      fibre: 34,
      mass: { cx: 192, cy: 532, rx: 86, ry: 71, cell: 13.5, a0: -128, step: 23, seed: 141, grow: 26 }, rT: 13.4, bareAt: -42, idle: [54, 21, -24, -70],
      rC: 23, rM: 15.4,
      spots: [[88, 492], [90, 592], [199, 484], [204, 596], [294, 456], [290, 574]],
    },
    readout: {
      affCap: [14, 273], affText: [86, 273, 'fk-head'],
      tallyCap: [14, 345], tallyAt: [14, 354], tallyCell: 13, tallyGap: 3.6,
      outCap: [14, 690], outDisc: [26, 717, 11.5], outText: [44, 711, 722, 45, 'fk-zone is-on', 17.5],
    },
    quiet: [[0, 250, 276, 124], [0, 674, 328, 82]],
    caps: { node: [14, 20], tumor: [14, 398], illus: [314, 20], headerH: 30 },
    lab: {
      dc: [14, 40], mhc: [14, 297], tcr: [14, 319], sig2: [14, 254],
      grip: { micro: [222, 408], large1: [14, 556], large3: [14, 556] },
      brake: [14, 420], drug: [14, 420], bare: [314, 408], grow: [314, 656], killed: [14, 640], kills: [14, 654], left: [314, 640],
    },
  };
}

// ------------------------------------------------------------------ parts drawn here, in the kit's hand
/** the drug at work: PD-1 on a T cell's shoulder beside the contact, where PD-L1 would reach it, and an antibody's one arm on its face,
 *  the antibody leaning away from the target. deg: the direction from the target to the T cell; side: the side of the contact it stands
 *  on; round: how far round the T cell from the contact. Returns the antibody's pin. */
const SHOULDER = 60;
function coveredPd1(p, cell, deg, side, { y: size, pr: r, pl }, round = SHOULDER) {
  const [x, y, n] = cell.edge(deg + 180 - side * round);
  F.pd1Pin(p, { x, y, ang: n, len: pl + 1.5, r });
  return F.yPin(p, { ang: n, tip: polar(x, y, pl + 1.5 + 0.7 * r, n), arm: side > 0 ? 1 : 2, size, variant: 'drug', lobed: true });
}

/** one of a receptor's loops drawn longer: the loop alone, seen through a window from its root to beyond its end, and pulled out over
 *  itself. outer: tcr()'s group of domains and loops; [x, y]: the loop's end, the receptor pointing up; s: px per nm → its new tip */
const LOOP = { root: 0.84, tip: 0.21, by: 0.74 };   // nm: from the end down to the domain's edge, and up to the very tip; how much longer
function longLoop(outer, [x, y], s) {
  const id = F.uid(outer, 'lp'), y0 = y + LOOP.root * s, k = 1 + LOOP.by / (LOOP.root + LOOP.tip), copy = outer.cloneNode(true);
  el('path', { d: `M${fx(x - 0.2 * s)} ${fx(y0)}L${fx(x - 0.46 * s)} ${fx(y - 2 * s)}H${fx(x + 0.6 * s)}V${fx(y0)}Z` }, el('clipPath', { id }, outer));
  g(g(outer, { 'clip-path': `url(#${id})` }), { transform: `translate(0 ${fx(y0 * (1 - k))}) scale(1 ${k.toFixed(3)})` }).appendChild(copy);
  return [x, y0 - (y0 - y + LOOP.tip * s) * k];
}

/** the Affinity lens: the tips of the T cell's receptor under the peptide in MHC class I's groove, and nothing else, the way up they
 *  stand at the contact it magnifies: the dendritic cell above, the T cell below. Every loop is closed round the raised residue of a
 *  neoantigen; from a flat self peptide the receptor hangs back and leans, its one long loop touching. Returns the two molecules' groups, a ring
 *  round each for its name card, the peptide's left end, on the rim of its last bead, and the receptor's body as discs for a leader. */
function affinityLens(p, { cx, cy, r, s }, high) {
  const lp = F.loupe(p, { cx, cy, r }), M = lp.inner;
  const yB = -F.SYN.mhcTop * s, yT = yB + F.SYN.gap * s;
  const mhc = F.mhc1(M, { x: 0, y: yB, dir: 1, s, labels: false, peptide: high ? 'neo' : 'self' });
  const lean = g(M), tcr = F.tcr(lean, { x: 0, y: yT, dir: -1, s, cd3: false, labels: false });
  const beads = mhc.at.peptide.filter((_, i) => i % 2 === 0).sort((a, b) => a[0] - b[0]);
  // the loose fit: another clone's receptor, one of its loops longer than the rest. It is turned about the tip of that loop, which only just
  // reaches the residue that lies lowest; the others hang clear by more than a residue's radius
  const turn = high ? 0 : 15, end = tcr.at.loops.slice().sort((a, b) => a[0] - b[0])[2];
  const tip = high ? end : longLoop(tcr.outer, end, s), to = high ? tip : [beads[2][0], beads[2][1] + 0.23 * s];
  if (!high) lean.setAttribute('transform', `translate(${fx(to[0] - tip[0])} ${fx(to[1] - tip[1])}) rotate(${turn} ${fx(tip[0])} ${fx(tip[1])})`);
  if (high) { // the changed residue's line a step heavier than its neighbours', so that it stands out in value too
    const [hx, hy] = mhc.at.peptide[4], hr = Math.hypot(mhc.at.top[0] - hx, mhc.at.top[1] - hy);
    mhc.grp.insertBefore(el('circle', { cx: fx(hx), cy: fx(hy), r: fx(hr), fill: 'none', stroke: F.PEN, 'stroke-width': fx(Math.max(1.4, 0.13 * s)) }), mhc.front);
  }
  const at = ([x, y]) => { const [dx, dy] = [x - tip[0], y - tip[1]], t = turn * F.D2R; return [cx + to[0] + dx * Math.cos(t) - dy * Math.sin(t), cy + to[1] + dx * Math.sin(t) + dy * Math.cos(t)]; };
  const body = [tcr.at.alpha, tcr.at.beta].map((q) => [...at(q), 1.2 * s]);
  // (discs that stand for the two molecules, for a leader to keep off)
  const bulk = [...body, [cx + 0.4 * s, cy - 2 * s, 1.4 * s], [cx - 0.9 * s, cy - 1.9 * s, 1.4 * s], [cx + 0.2 * s, cy - 4.4 * s, 2.2 * s]];
  const rings = { mhc: [cx, cy - 2.8 * s, 3 * s], tcr: [...at([0, 2.8 * s]), 3 * s] }; // round what the lens shows of each
  return { mhc: mhc.grp, tcr: tcr.grp, end: lp.map(beads[0][0] - 0.38 * s, beads[0][1]), body, bulk, rings };
}

// ------------------------------------------------------------------ leaders
const segDist = (a, b, c) => {
  const vx = b[0] - a[0];
  const vy = b[1] - a[1];
  const t = Math.min(1, Math.max(0, ((c[0] - a[0]) * vx + (c[1] - a[1]) * vy) / (vx * vx + vy * vy || 1)));
  return Math.hypot(a[0] + vx * t - c[0], a[1] + vy * t - c[1]);
};
/** a start under a label's block for a leader down to t, brought up to the name where that leader passes clear of the end of the shorter
 *  line under it */
function downFrom(box, [x, y], t) {
  if (!box.foot || y < box.nameY || t[1] < box.y1 + 4) return [x, y];
  const y0 = box.nameY + 6, at = x + ((t[0] - x) * (box.y1 - y0)) / (t[1] - y0); // (where it passes the foot of the block)
  return [x, Math.min(x, at) > box.foot[0] ? y0 : y];
}
/** where a leader to t leaves its label: F.leaderFrom, except that a leader going up out of the block
 *  starts just above the name's capitals, so that the stub joins its label */
function leaderStart(box, t) {
  const s = F.leaderFrom(box, t);
  return s[1] === box.y0 - 4 ? [s[0], box.nameY - 14] : downFrom(box, s, t);
}
/** the points of a leader from a label's box to the nearest of `marks` ([x, y, r]: discs round what the label names) that it reaches
 *  straight, without crossing a blocker ([x, y, r], a cell), by the way that keeps farthest from them all; it ends on that mark's rim,
 *  on the side toward the label. If none can be reached so, it runs level from the end of the name first and then turns down to one, or
 *  else leaves the name from under its end, beyond the shorter line below it */
function leaderTo(box, marks, blockers) {
  const c = [(box.x0 + box.x1) / 2, box.nameY];
  let first = null, bent = null, best = 2, under = null, top = -Infinity;
  // how far the stretch from a to b stays from every blocker but the mark's own cell
  const room = (a, b, mx, my) => Math.min(...blockers.map(([bx, by, br]) => (Math.hypot(bx - mx, by - my) < 1 ? Infinity : segDist(a, b, [bx, by]) - br)));
  for (const [mx, my, mr] of marks.slice().sort((a, b) => Math.hypot(a[0] - c[0], a[1] - c[1]) - Math.hypot(b[0] - c[0], b[1] - c[1]))) {
    const a0 = ang(mx, my, ...leaderStart(box, [mx, my]));
    let way = null, most = -Infinity;
    for (const da of [0, 15, -15, 30, -30, 45, -45, 60, -60, 80, -80]) {
      const t = polar(mx, my, mr, a0 + da), s0 = leaderStart(box, t), below = s0[0] >= box.x0 && s0[0] <= box.x1;
      first = first || [s0, t];
      if (below && Math.abs(t[1] - s0[1]) < 7) continue; // too short to be seen
      // above or below the block the leader may start anywhere along its name
      // (to a mark that lies beyond an end of the block, from that end or from under it; where the line under the name is much the
      // shorter, from the end of that line, not from the bare ground beyond it)
      const starts = below ? [0, 14, -14, 28, -28, 42, -42, 56, -56].map((d) => [s0[0] + d, s0[1]]).filter(([x]) => x >= box.x0 + 3 && x <= box.x1 - 3).map(([x, y]) => downFrom(box, [x, y > box.nameY ? box.y1 + 4 : y], t))
        : t[1] > box.y1 + 12 ? [s0, box.foot && s0[0] > box.x1 ? box.foot : leaderStart(box, [s0[0] < box.x0 ? box.x0 + 4 : box.x1 - 4, t[1]])] : [s0];
      const rate = (free, s) => Math.min(free, 9) - Math.abs(da) * 0.04 - Math.hypot(t[0] - s[0], t[1] - s[1]) * 0.02;
      for (const s of starts) {
        const free = room(s, t, mx, my), score = rate(free, s);
        if (free > 2 && score > most) { most = score; way = [s, t]; }
      }
      if (box.foot && s0[0] > box.x1 && t[1] > box.y1 + 12) {
        for (let x = box.x1 - 4; x > box.foot[0] + 8; x -= 6) {
          const s = [x, box.nameY + 6], free = room(s, t, mx, my), score = rate(free, s);
          if (free > 2 && score > top) { top = score; under = [s, t]; }
        }
      }
      if (!below) {
        // the turn where the line keeps farthest from everything
        const sg = Math.sign(t[0] - s0[0]);
        for (let x = s0[0] + 16 * sg; (t[0] - x) * sg > 6; x += 4 * sg) {
          const q = [x, s0[1]], free = Math.abs(t[1] - q[1]) > 12 ? Math.min(room(s0, q, mx, my), room(q, t, mx, my)) : 0;
          if (free > best) { best = free; bent = [s0, q, t]; }
        }
      }
    }
    if (way) return way;
  }
  return bent || under || first;
}
/** the way from an open card's ring to its plate below, which stands past other cells: level out of the ring to one side, then straight
 *  down, where it keeps farthest from everything drawn there, as boxes; null where that leaves under 4 px. All are { x0, y0, x1, y1 } */
function wayDown(ring, plate, things) {
  const cy = (ring.y0 + ring.y1) / 2, r = (ring.y1 - ring.y0) / 2, round = ring.round ? r : 0;
  const gap = (a, b, t) => Math.hypot(Math.max(0, t.x0 - Math.max(a[0], b[0]), Math.min(a[0], b[0]) - t.x1), Math.max(0, t.y0 - Math.max(a[1], b[1]), Math.min(a[1], b[1]) - t.y1));
  let way = null, most = -Infinity;
  for (let x = plate.x0 + 10; x <= plate.x1 - 10; x += 2) for (let k = -0.7; k <= 0.71; k += 0.1) {
    const sg = x > ring.x1 ? 1 : x < ring.x0 ? -1 : 0;
    if (!sg) continue;
    const y = cy + k * r, from = [(sg > 0 ? ring.x1 : ring.x0) - sg * (round - Math.sqrt(round * round - (round * k) ** 2)), y], turn = [x, y], to = [x, plate.y0];
    // (what reaches into the ring stands beside the line's start, not in its way)
    const free = Math.min(...things.map((t) => Math.min(gap([from[0] + 3 * sg, y], turn, t), gap(turn, to, t)))), score = Math.min(free, 8) - Math.abs(x - from[0]) * 0.03 - Math.abs(k);
    if (free >= 4 && score > most) { most = score; way = [from, turn, to]; }
  }
  return way;
}
/** the two lines from a contact's ring to a lens: its outer tangents, or as near to them as keeps each line from running far behind
 *  the cells on its way: → [[start, end], [start, end]] */
function cone(ring, lens, blockers) {
  const back = ang(lens.cx, lens.cy, ring.x, ring.y), touch = Math.acos((lens.r - ring.r) / Math.hypot(ring.x - lens.cx, ring.y - lens.cy)) / F.D2R;
  const discs = blockers.filter((b) => b[2] > 0);
  return [1, -1].map((sg) => {
    let best = null;
    for (let e = sg < 0 && lens.tie ? lens.tie : touch; e >= -20; e -= 5) for (const o of [90, 60, 30, 0]) {
      if (best && e * 0.6 + o * 0.1 + 12 <= best.score) continue;
      const t = polar(lens.cx, lens.cy, lens.r, back + sg * e), a = ang(ring.x, ring.y, ...t) - sg * o, s = polar(ring.x, ring.y, ring.r, a), out = polar(...s, 3, ang(...s, ...t));
      let hidden = 0;
      for (let i = 0; i < 24; i++) { const x = out[0] + ((t[0] - out[0]) * i) / 24, y = out[1] + ((t[1] - out[1]) * i) / 24; if (discs.some(([bx, by, br]) => (x - bx) ** 2 + (y - by) ** 2 < (br * 1.12) ** 2)) hidden++; }
      const free = hidden ? 0 : Math.max(0, Math.min(3, ...blockers.map(([bx, by, br]) => segDist(out, t, [bx, by]) - br)));
      const score = free * 4 - hidden * 45 + e * 0.6 + o * 0.1;
      if (!best || score > best.score) best = { score, line: [s, t] };
    }
    return best.line;
  });
}
/** the scenes' labels, [parent, label options, marks, blockers] each: the blocks are written first and measured together (one layout),
 *  then their leaders drawn */
function nameAll(items) {
  const made = F.labels(items.map(([p, o]) => [p, o]));
  for (const { grp, box } of made) {
    const last = [...grp.querySelectorAll('.fk-gloss')].pop(), b = last && last.getBBox();
    if (b && b.width && b.x + b.width < box.x1 - 20) box.foot = [b.x + b.width + 6, b.y + b.height / 2 + 1];
  }
  made.forEach((L, i) => {
    const [, , marks, blockers = []] = items[i];
    F.leader(L.grp, leaderTo(L.box, marks, blockers), { owner: L.id });
  });
}
const disc = (cell, k = 1) => [cell.x, cell.y, cell.r * k];
/** a cell as it is drawn, for a line to keep off: its disc and points of its outline */
const bodyOf = (cell) => [disc(cell), ...cell.poly().filter((_, i) => i % 3 === 0).map(([x, y]) => [x, y, 0])];

// ------------------------------------------------------------------ a T cell on its target
/** what a T cell's receptor and its MHC class I are drawn as in a contact, `off` px along it */
const reading = (P, neo, off = 0, emph = 'subject') => ({ a: { pin: 'tcr', cup: P.cup, len: P.tl }, b: neo ? { pin: 'mut', r: P.mr, len: Math.max(1.5, P.ml - 0.5 * P.mr), emph } : { pin: 'mhc', r: P.mr, len: P.ml, emph }, off });
/** MHC class I on a cell's own outline, with the neoantigen (grey, its changed residue red) or a self peptide */
const classI = (p, neo, o) => (neo ? F.mutPin : F.mhcPin)(p, o);
/** a killer T cell pressed on a drawn cell along `deg`, its pairs closed. The target's own pins go to `over`, so that the peptide lies
 *  over the receptor's hollow */
function dockT(p, over, { on, deg, pairs, gap = null, ...cell }) {
  const D = F.dock(p, { a: { draw: F.tCell, kind: 'cd8', ...cell }, b: on, ang: deg, pairs, gap, press: 0.12 });
  for (const q of D.pairs) if (q.b) over.append(q.b.grp);
  return D;
}
/** a signal's sign in the clear cytoplasm behind the contact */
const signAt = (D, r, deg) => polar(D.contact.x, D.contact.y, D.gap / 2 + r + 2.2, deg);
/** the recognition ring: the receiving cell's line round a contact that holds, a paler, thinner one round one that barely does */
const ringOn = (p, at, r, firm) => F.recognition(p, { x: at[0], y: at[1], r, line: firm ? 'cd8' : tone('cd8', 'context').line, lw: firm ? 1.4 : 1, chip: false });
/** the place of the "+" that does not come: its dashed outline and a faint "+" in it */
function missingPlus(p, x, y, r) {
  const grp = F.chip(p, { x, y, r, sign: 1, state: 'off' }), a = r * 0.46;
  el('path', { d: `M${fx(x - a)},${fx(y)}H${fx(x + a)}M${fx(x)},${fx(y - a)}V${fx(y + a)}`, fill: 'none', stroke: INK.lead, 'stroke-width': fx(Math.max(1.1, r * 0.2)), 'stroke-linecap': 'round' }, grp);
}
/** a T cell the brake holds: its washes drained toward a grey, its ink line and its dark nucleus kept, so that it is told from a
 *  working one in value and in hue */
function halt(cell) {
  const { cyt, nuc } = F.CELL.killer, c = F.drained(cyt, 0.62), n = F.drained(nuc, 0.36);
  cell.recolor({ lit: c.base, sh: F.mix(c.base, c.deep, 0.7), nuc: n.base, nucSh: n.deep });
}
/** boxes for a name card to keep off, round the cells that what it names belongs to or works on; k: their half-width in radii (on a
 *  phone, where a card has little room, it may touch a cell's edge) */
const boxesOf = (cells, k = 1) => cells.map(({ x, y, r }) => [x - r * k, y - r * k, 2 * r * k, 2 * r * k]);

// ------------------------------------------------------------------ LYMPH NODE SCENE (all 4 priming states × 3 layouts)
// The dendritic cell has four long processes (its seed sets them at -108, -18, 72 and 162 degrees), and the T cells dock in the four
// notches between them: two on the self peptide, four on the neoantigen. b7: the side of the contact its B7 stands on.
const DC_SEED = 51;
// The second seat's contact is the one the Affinity lens magnifies, in every state: its ring is the lens's.
const SOURCE = 1;
const SEATS = [{ deg: -63, b7: 1 }, { deg: 117, b7: 1 }, { deg: -153, b7: -1 }, { deg: 27, b7: -1 }];

/** lens: affinityLens()'s, where the peptide that is named shows */
function drawNodeScene(parent, G, cfg, reg, lens) {
  const NEO = !!cfg[0];
  const STRONG = !!cfg[1];
  const PRIMED = primedOf(cfg);
  const { node: N, bridge: B, compact, lab: LB } = G;
  const P = pinsFor(N.rT);

  const ties = g(parent); // the lens's two lines, under the cells
  const art = g(parent);
  const fxLayer = g(parent);
  const labs = g(parent, { style: 'pointer-events:none' });
  const exitGroup = g(art);
  const cellsHere = []; // what the scene's leaders must clear

  // naive T cells that this peptide does not match: the zone's quiet crowd
  N.naive.slice(0, NEO ? N.naive.length - 1 : N.naive.length).forEach(([x, y, r], i) => {
    const nw = g(art);
    F.tCell(nw, { x, y, r, kind: 'cd8', state: 'naive', emph: 'context', granules: false, seed: 3 + i * 5 });
    cellsHere.push([x, y, r]);
    reg(nw, {
      kind: 'naive-t',
      name: 'Unmatched naive T cell',
      gloss: 'Its T-cell receptor does not fit this peptide, so it stays quiet in the lymph node.',
      fill: INK.type2,
    });
  });

  // the dendritic cell
  const dcWrap = g(art);
  const [dcX, dcY] = N.dc;
  const dcR = N.dcR[STRONG ? 1 : 0];
  const dc = F.dendritic(dcWrap, { x: dcX, y: dcY, r: dcR, arms: 4, seed: DC_SEED, state: STRONG ? 'mature' : 'immature', emph: 'subject' });
  // a step deeper than the kit's wash, so that it is told in value from the T cells that crowd it
  const green = tone('dc');
  dc.recolor({ lit: F.mix(green.lit, green.nuc, 0.26), sh: F.mix(green.sh, green.nuc, 0.32) });
  const says = STRONG
    ? 'Activated by a strong alarm: displays vaccine peptides on MHC class I and raises B7 (signal 2).'
    : 'Weak danger signal: presents peptide on MHC class I with little B7, so few T cells multiply.';
  reg(dcWrap, {
    // (its card stays in the node, off the T cells on it and off the way out with its arrow)
    keepOut: () => [...boxesOf(docked.map((d) => d.t), compact ? 0.55 : 1), ...(G.name === 'desktop' ? [[N.cx + N.rx - 74, N.cy - 38, 220, 76]] : [])],
    at: () => [dcX, dcY, dcR * (STRONG ? 1.3 : 1.5)], // round its body: a ring round a mature cell's processes would take in the T cells
    kind: 'dc',
    name: STRONG ? 'Mature dendritic cell' : 'Immature dendritic cell',
    gloss: F.wrap(says, 25).map((line) => line.replaceAll(' ', '\u00a0')).join(' '), // in lines narrow enough to stand beside the cell
    fill: tone('dc').text,
  });

  // in the notches no T cell holds: the same peptide on MHC class I, and on a mature cell B7 beside it
  const seats = NEO ? SEATS : SEATS.slice(0, 2);
  for (const { deg: a } of SEATS.slice(seats.length)) {
    const own = STRONG ? [[-13, 'mhc'], [13, 'b7']] : [[0, 'mhc']];
    for (const [da, kind] of own) {
      const [x, y, n] = dc.edge(a + da);
      if (kind === 'b7') F.b7Pin(dcWrap, { x, y, ang: n, len: P.ll + 2, r: P.lr });
      else classI(dcWrap, NEO, { x, y, ang: n, len: P.ml + 1.5, r: P.mr });
    }
  }

  const whoMhc = {
    kind: 'mhc',
    name: NEO ? 'MHC class I with neoantigen' : 'MHC class I with self peptide',
    gloss: NEO
      ? 'A mutated peptide unique to the tumor; T cells that bind it with high affinity were never deleted in the thymus.'
      : 'A peptide from a normal protein; surviving T cells bind it weakly because high-affinity ones were deleted in the thymus.',
    fill: NEO ? ROLE.hot.text : ROLE.self.text,
  };

  // T cells docked on it. 'full': B7 on CD28, signal 2; 'sparse': a little B7, no signal to show; 'none': signal 1 alone (anergic)
  const docked = seats.map((seat, i) => {
    const costim = STRONG ? 'full' : NEO ? ['sparse', 'none', 'sparse', 'none'][i] : ['sparse', 'none'][i];
    const none = costim === 'none', full = costim === 'full';
    const r = N.rT;
    const tWrap = g(art), mhcWrap = g(art), b7Wrap = g(art);
    const off = none ? 0 : seat.b7 * P.off;
    const pairs = [reading(P, NEO, -off)];
    const own = { r: P.lr, len: P.ll, emph: full ? 'subject' : 'context' };
    if (!none) pairs.push({ a: { pin: 'cd28', r: P.cr, emph: own.emph }, b: { pin: 'b7', ...own }, off });
    const D = dockT(tWrap, mhcWrap, {
      on: dc, deg: seat.deg, pairs, r, seed: 11 + i * 3, granules: false, gap: r * 0.78,
      state: full ? 'activated' : 'resting', emph: 'subject',
      ...(none ? { nucleus: { k: 0.72, at: polar(0, 0, 0.36, seat.deg) } } : {}), // its nucleus back from the contact, clear of the empty sign
    });
    if (!none) {
      b7Wrap.append(D.pairs[1].b.grp, D.pairs[1].a.grp);
      reg(b7Wrap, {
        kind: 'b7',
        name: full ? 'B7 and CD28 (signal 2)' : 'Sparse B7 (weak signal 2)',
        gloss: full
          ? 'Mature dendritic cells raise B7 to engage CD28 on T cells, delivering activating signal 2 (+).'
          : 'Without a strong adjuvant, immature dendritic cells display little B7, limiting T-cell expansion.',
        fill: ROLE.go.text,
      });
    }
    const whoT = none
      ? {
        kind: 'anergic-t',
        name: 'Anergic T cell',
        gloss: 'Received signal 1 (peptide–MHC) without signal 2 (B7), so it stalls instead of multiplying.',
        fill: INK.type2,
      }
      : {
        kind: 'docked-t',
        name: NEO ? 'High-affinity matching T cell' : 'Low-affinity matching T cell',
        gloss: full
          ? 'Receives both signal 1 (peptide in MHC) and signal 2 (B7), triggering clonal expansion.'
          : 'Receives signal 1 and sparse B7 under a weak alarm, so few T cells leave and they do not multiply.',
        fill: tone('cd8').text,
      };
    reg(mhcWrap, whoMhc);
    reg(tWrap, whoT);
    const at = D.pairs[0].at, ringR = r * 0.44;
    if (i !== SOURCE) ringOn(fxLayer, at, ringR, NEO && !none);
    if (full || none) {
      const cr = r * 0.33, [x, y] = signAt(D, cr, seat.deg);
      const chipWrap = g(fxLayer);
      if (full) F.chip(chipWrap, { x, y, r: cr, sign: 1, state: 'on' });
      else missingPlus(chipWrap, x, y, cr);
      reg(chipWrap, full
        ? {
          kind: 'b7',
          name: 'Signal 2 (+)',
          gloss: 'Costimulation through B7 and CD28 activates the T cell to divide into many copies.',
          fill: ROLE.go.text,
        }
        : {
          kind: 'no-sig2',
          name: 'No signal 2',
          gloss: 'No B7/CD28 costimulation reaches this T cell; signal 1 alone pushes it into anergy.',
          fill: INK.type2,
        });
    }
    return { D, t: D.a, at, ringR, none, who: whoT };
  });

  // the copies: cells dividing (strong alarm only) and T cells on their way out at the hilum, as many as the tally counts
  const out = N.out[PRIMED === 3 ? (STRONG ? '3s' : '3w') : PRIMED];
  const emph = 'subject';
  (out.div || []).forEach(([x, y, a, progress], i) => {
    const dw = g(exitGroup);
    F.dividingCell(dw, { x, y, r: N.rDiv, entity: 'cd8', progress, ang: a, emph, granules: false, seed: 5 + i });
    cellsHere.push([x, y, N.rDiv * 1.4]);
    reg(dw, {
      kind: 'dividing-t',
      name: 'Dividing T cell',
      gloss: 'Activated by both signal 1 and signal 2; multiplying into a clone of killer T cells.',
      fill: tone('cd8').text,
    });
  });
  out.exit.forEach(([x, y, pol], i) => {
    // under a weak alarm the neoantigen's two cells that saw some B7 carry granules; the others leave unarmed
    const armed = STRONG || (PRIMED === 3 && i !== 1);
    const ew = g(exitGroup);
    F.tCell(ew, { x, y, r: N.rExit, kind: 'cd8', state: 'activated', polarity: pol, emph, granules: armed ? 'rear' : false, seed: 2 + i });
    cellsHere.push([x, y, N.rExit * 1.2]);
    reg(ew, {
      kind: 'primed-t',
      name: STRONG ? 'Primed killer T cell' : 'Weakly primed T cell',
      gloss: STRONG
        ? 'Carries cytotoxic granules and leaves the lymph node to travel to the tumor.'
        : armed
          ? 'Received sparse B7 under a weak alarm: carries cytotoxic granules but leaves without clonal expansion.'
          : 'Leaves the lymph node poorly armed and without clonal expansion under a weak alarm.',
      fill: tone('cd8').text,
    });
  });

  // names, and the line that ties the lens to the contact it magnifies
  const shown = docked[SOURCE];
  const cells = [...cellsHere, ...docked.flatMap((d) => bodyOf(d.t)), [dc.x, dc.y, dcR * (STRONG ? 0.7 : 0.95)],
    ...(STRONG ? dc.at.tips.flatMap(([ax, ay]) => [0.5, 0.6, 0.7, 0.8, 0.9, 0.98].map((f) => [dc.x + (ax - dc.x) * f, dc.y + (ay - dc.y) * f, dcR * 0.12])) : [])];
  const ring = { x: shown.at[0], y: shown.at[1], r: shown.ringR + 1.5 };
  el('circle', { cx: ring.x, cy: ring.y, r: ring.r, fill: 'none', stroke: INK.plate, 'stroke-width': compact ? 2.2 : 3 }, fxLayer); // it lies over two dark cells
  F.sourceRing(fxLayer, ring);
  for (const [a, b] of cone(ring, G.lens, cells)) el('line', { x1: fx(a[0]), y1: fx(a[1]), x2: fx(b[0]), y2: fx(b[1]), stroke: F.INK2, 'stroke-width': 0.75 }, ties);
  const top = dc.edge(-108);
  const names = [[labs, {
    x: LB.dc[0], y: LB.dc[1],
    name: STRONG ? 'Mature dendritic cell' : 'Immature dendritic cell',
    gloss: G.name === 'desktop' ? [STRONG ? 'B7: signal 2 (+)' : 'weak alarm: sparse B7'] : [STRONG ? 'signal 2 (+)' : 'sparse B7'],
    fill: tone('dc').text,
  }, [[top[0], top[1], 0]]], [labs, {
    x: LB.mhc[0], y: LB.mhc[1],
    name: NEO ? 'Neoantigen in MHC' : 'Self peptide in MHC',
    gloss: compact ? [] : [NEO ? 'high TCR affinity' : 'low TCR affinity'],
    fill: NEO ? ROLE.hot.text : ROLE.self.text,
  }, [[...lens.end, 0]], lens.bulk], [labs, {
    x: LB.tcr[0], y: LB.tcr[1],
    name: 'T-cell receptor',
    gloss: compact ? [] : G.name === 'desktop' ? (NEO ? ['orange loops grip', 'the peptide'] : ['only one orange', 'loop touches']) : [NEO ? 'orange loops grip the peptide' : 'only one orange loop touches'],
    fill: tone('cd8').text,
  }, lens.body]];
  if (!STRONG) {
    names.push([labs, {
      x: LB.sig2[0], y: LB.sig2[1],
      name: 'No signal 2',
      gloss: compact ? [] : ['stalls; few multiply'],
      fill: INK.type2,
    }, [disc(shown.t, 0.98)], cells]);
  }
  // the count on the arrow between the two places
  const flowStr = PRIMED === 1 ? '1 T cell' : STRONG ? `${PRIMED} killers` : `${PRIMED} T cells`;
  F.text(labs, B.labelAt[0], G.name === 'desktop' ? N.cy + B.labelAt[1] : B.labelAt[1], flowStr, 'fk-name', {
    anchor: B.anchor,
    fill: (NEO && STRONG) ? tone('cd8').text : INK.type2,
  });

  return { exitGroup, names, who: { mhc: whoMhc, tcr: docked[0].who }, source: () => boxesOf([dc, docked[SOURCE].t]) };
}

// ------------------------------------------------------------------ TUMOR SCENE (all 16 states × 3 layouts)
// The large tumor is one packed mass, the same cells in every state. Eight cells of its left edge face the T cells: slots 1, 3, 5 and 7
// show MHC class I and PD-L1, slots 2, 4, 6 and 8 have lost MHC class I, as has everything behind them. A cell that shows MHC class I
// is never passed over by a T cell that is free: while there are T cells enough, each has one on it, and only the rest stand idle.
const SHOWS = (slot) => slot % 2 === 1;
const LAYER = [null, 0.62, null, null, 0.9, null, 0.3, null, 0.78]; // the new layer, cell by cell: null, or how far a cell is through its division
const MASS = new Map();
function massOf({ name, tumor: { mass: M } }, growing) {
  const key = `${name}/${growing}`;
  if (MASS.has(key)) return MASS.get(key);
  const reachAt = (deg) => {
    const t = deg * F.D2R;
    return (1 / Math.hypot(Math.cos(t) / M.rx, Math.sin(t) / M.ry)) * (1 + 0.03 * Math.sin(3 * t + 0.6) + 0.018 * Math.sin(5 * t + 2));
  };
  const rim = (deg, out = 0) => polar(M.cx, M.cy, reachAt(deg) + out, deg);
  const pts = Array.from({ length: 96 }, (_, i) => rim(i * 3.75)), region = pts.filter((_, i) => i % 2 === 0);
  const special = Array.from({ length: 8 }, (_, i) => {
    const deg = M.a0 - i * M.step, [x, y] = rim(deg, -M.cell * 1.06);
    return { x, y, r: M.cell * 1.04, slot: i + 1, deg };
  });
  const nest = F.tumourNest(g(null), { pts: region, cell: M.cell, special, seed: M.seed, ground: false, draw: false, dividing: growing ? 3 : 0 });
  const cells = nest.cells.map((c) => ({ ...c, deg: ang(M.cx, M.cy, c.x, c.y) })).sort((a, b) => b.x - a.x); // the first (the keyboard's stop) lies away from the T cells
  // growing: a new layer of cells outside the old edge, on the side the T cells do not reach, laid cell by cell round it; those that
  // are dividing (at the progress given) take more of its length
  const layer = [], dividing = [];
  let crescent = null;
  if (growing) {
    const G0 = 4, mid = G0 + M.grow / 2, from = -88, k = M.grow / 45;
    let deg = from;
    const step = (px) => { const [x0, y0] = rim(deg, mid), [x1, y1] = rim(deg + 1, mid); return px / Math.hypot(x1 - x0, y1 - y0); };
    LAYER.forEach((progress, i) => {
      const w = (progress == null ? [38, 42, 36][i % 3] : progress < 0.5 ? 47 : 56) * k;
      deg += step(w / 2);
      const [x, y] = rim(deg, mid + (i % 2 ? 1.5 : -1) * k);
      if (progress == null) layer.push({ x, y, r: M.grow * 0.5, deg });
      else dividing.push({ x, y, r: M.grow * (progress < 0.5 ? 0.5 : 0.42), deg, progress });
      deg += step(w / 2);
    });
    const at = Array.from({ length: 41 }, (_, i) => from + 2 + ((deg - from - 4) * i) / 40);
    crescent = [...at.map((d, i) => rim(d, G0 + M.grow * 0.58 * Math.min(1, Math.sin((Math.PI * (i + 1)) / 42) * 5))), ...at.slice().reverse().map((d) => rim(d, 0))];
    // pressed flat against one another, a dividing cell keeping its room
    const all = [...layer, ...dividing.map((d) => ({ ...d, r: d.r * (d.progress < 0.5 ? 1 : 1.3) }))];
    layer.forEach((c, i) => {
      c.seed = 700 + i * 3;
      c.flat = all.filter((o) => o.deg !== c.deg).map((o) => ({ ang: ang(c.x, c.y, o.x, o.y), d: (Math.hypot(o.x - c.x, o.y - c.y) * c.r) / (c.r + o.r) - 0.7 })).filter((f) => f.d < c.r * 1.1);
    });
  }
  const out = { pts, rim, places: nest.places, cells, layer, dividing, crescent, nucleate: nest.nucleate, R: M.cell * 1.3 };
  MASS.set(key, out);
  return out;
}

/** the two bodies a dying cell sheds, on its side away from the T cells docked at `docks` (deg) */
const shedFrom = (docks) => { const a = Math.atan2(docks.reduce((q, d) => q + Math.sin(d * F.D2R), 0), docks.reduce((q, d) => q + Math.cos(d * F.D2R), 0)) / F.D2R + 180; return [[a - 38, 1.3, 0.12, true], [a + 47, 1.27, 0.09]]; };

/** a cancer cell's own pins at the given angles, on its drawn outline: MHC class I with the peptide of the state, and PD-L1 */
function showPins(p, cell, P, neo, list) {
  const host = g(p, { class: 'fk-pins' });
  for (const [deg, kind] of list) {
    let [x, y, n] = cell.edge(deg);
    if (Math.hypot(x - cell.x, y - cell.y) < cell.r * 0.4) [x, y, n] = cell.edge(deg + 0.5); // (a ray through a corner of the outline finds no edge)
    if (kind === 'mhc') classI(host, neo, { x, y, ang: n, r: P.mr, len: P.ml + 1.5 });
    else F.pdl1Pin(host, { x, y, ang: n, r: P.lr, len: P.ll + 2 });
  }
}

/** one daughter of a dividing cell as showPins takes a cell: its middle, its size and the pair's outline seen from there */
const daughter = (pair, half) => {
  const { x, y, r } = pair.at.halves[half];
  return { x, y, r, edge: (deg) => { const h = F.I.rayHit(pair.poly(), x, y, deg * F.D2R); return [h.x, h.y, Math.atan2(h.ny, h.nx) / F.D2R]; } };
};

const WHO = {
  hiding: { kind: 'cancer-hiding', name: 'Hiding cancer cell (no MHC class I)' },
  killed: { kind: 'cancer-killed', name: 'Apoptotic cancer cell' },
  dividing: { kind: 'cancer-dividing', name: 'Dividing cancer cell' },
};

/** the T cell's name and gloss, by what it is doing */
function whoIsT(role, { neo, strong }) {
  if (role === 'kill') {
    return {
      kind: 'killer-t', name: neo ? 'Armed killer T cell' : 'Low-affinity killer T cell', fill: tone('cd8').text,
      gloss: 'Recognizes the peptide on MHC class I and moves its cytotoxic granules to the contact to trigger apoptosis.',
    };
  }
  if (role === 'brake') {
    return {
      kind: 'braked-t', name: 'Halted killer T cell', fill: INK.type2,
      gloss: 'Its TCR recognized the peptide on MHC class I, but PD-1 bound PD-L1 on the cancer cell and inhibited killing.',
    };
  }
  if (role === 'stall') {
    return {
      kind: 'probing-t', name: strong ? 'Stalled killer T cell' : 'Stalled T cell', fill: tone('cd8').text,
      gloss: strong
        ? 'Cannot recognize a cancer cell with no MHC class I, so its cytotoxic granules do not move to the contact.'
        : 'Cannot recognize a cancer cell with no MHC class I, so it stalls without engaging.',
    };
  }
  return {
    kind: 'probing-t', name: 'Probing T cell', fill: tone('cd8').text,
    gloss: strong
      ? 'Low-affinity self-peptide binding fails to trigger killing reliably at every contact, and too few cells arrive.'
      : neo
        ? 'Weak priming without full signal 2 leaves this T cell poorly armed even with PD-1 blocked.'
        : 'Low-affinity binding and weak priming without full signal 2 leave this T cell poorly armed even with PD-1 blocked.',
  };
}

/**
 * One T cell at a cancer cell.
 *   kill    pressed on it, receptor on peptide–MHC, granules massed at the contact
 *   brake   the same contact with PD-1 on PD-L1 beside it and the "−" in the cell; granules stay behind the nucleus
 *   probe   the contact without the kill: a loose fit (daylight between receptor and peptide), or on a neoantigen a firm one of a cell
 *           without granules
 *   stall   before a cell with no MHC class I: its receptor open, clear of the cell
 * side: the side of the contact its PD-1 stands on: on PD-L1 (the brake), under the drug with PD-L1 opposite and empty, or free.
 * bare: the cancer cell carries no PD-L1, so none stands opposite
 * → { t, role, target, at: the place of its receptor's contact, brake: the PD-1/PD-L1 pair's place, drug: the antibody's pin }
 */
function drawAttacker(L, { P, r, target, deg, role, neo, strong, released, side = 1, bare = false, seed = 1, reg }) {
  const wrap = g(L.attackers);
  const emph = 'subject';
  const armed = strong ? 'rear' : false;
  let t, at = null, brake = null;
  if (role === 'stall') {
    const len = P.tl + 0.24 * r, stand = len + P.cup + 0.42 * r, [ex, ey] = target.edge(deg);
    const [x, y] = polar(ex, ey, stand + r, deg);
    t = F.tCell(wrap, { x, y, r, kind: 'cd8', state: 'resting', hof: deg, granules: strong, emph, seed });
    const [px, py] = t.edge(deg + 180);
    F.tcrPin(wrap, { x: px, y: py, ang: deg + 180, len, cup: P.cup, emph });
  } else {
    const braked = role === 'brake', off = side * P.off;
    const loose = role === 'probe' && !neo, pairs = [reading(P, neo, -off * (braked ? 1 : 0.7))];
    if (loose) pairs[0].a = null; // its own receptor is drawn short of the peptide, below
    if (braked) pairs.push({ a: { pin: 'pd1', r: P.pr, len: P.pl, emph: 'subject' }, b: { pin: 'pdl1', r: P.lr, len: P.ll }, off });
    else if (released && !bare) pairs.push({ a: null, b: { pin: 'pdl1', r: P.lr, len: P.ll }, off: off * 1.6 });
    const D = dockT(wrap, L.over, { on: target, deg, pairs, gap: loose ? r * 1.02 : released ? r * 0.82 : null, r, seed, state: 'activated', emph, granules: role === 'kill' ? true : armed });
    t = D.a;
    at = D.pairs[0].at;
    if (loose) {
      const [x, y] = D.contact.at(pairs[0].off).a;
      F.tcrPin(wrap, { x, y, ang: deg + 180 + side * 9, len: P.tl, cup: P.cup, emph });
    }
    if (role === 'kill' || (role === 'probe' && neo)) ringOn(L.fx, at, r * 0.44, neo);
    if (braked) {
      const cr = r * 0.34, [x, y] = signAt(D, cr, deg), chipWrap = g(L.fx), q = D.contact.at(off);
      halt(t);
      F.chip(chipWrap, { x, y, r: cr, sign: -1, state: 'on' });
      reg(chipWrap, {
        kind: 'brake',
        name: 'PD-1 / PD-L1 brake (−)',
        gloss: 'PD-L1 on the cancer cell engages PD-1 on the T cell and sends an inhibitory signal that halts attack.',
        fill: ROLE.brake.text,
      });
      brake = [q.a[0] * 0.35 + q.b[0] * 0.65, q.a[1] * 0.35 + q.b[1] * 0.65, P.lr * 1.3];
    }
  }
  reg(wrap, whoIsT(role, { neo, strong }));

  let drug = null;
  if (released) {
    const drugWrap = g(L.attackers);
    drug = coveredPd1(drugWrap, t, deg, side, P, role === 'stall' ? 98 : L.tight ? 74 : SHOULDER); // (with no contact to stand beside, off to the tumor's side)
    reg(drugWrap, {
      keepOut: () => boxesOf([...(L.tight ? [] : [target]), ...L.crew.filter((a) => a.target === target).map((a) => a.t)], L.tight ? 0.6 : 1),
      kind: 'drug',
      name: 'Anti-PD-1 antibody',
      gloss: 'Binds PD-1 on the T cell so PD-L1 cannot engage it; the brake is blocked.',
      fill: ROLE.drug.text,
    });
  } else if (role !== 'brake') {
    const [x, y, n] = t.edge(deg + 180 - side * SHOULDER);
    F.pd1Pin(wrap, { x, y, ang: n, len: P.pl + 2, r: P.pr });
  }
  const A = { t, role, target, at, brake, drug };
  L.crew.push(A);
  return A;
}

function drawTumorScene(parent, G, cfg, reg) {
  const [NEO, STRONG, MICRO, RELEASED] = cfg.map(Boolean);
  const TIER = tierOf(cfg);
  const PRIMED = primedOf(cfg);
  const { tumor: TM, compact, lab: LB } = G;
  const wide = G.name === 'desktop';

  const art = g(parent);
  const L = { attackers: g(parent), over: g(parent), fx: g(parent), crew: [], tight: compact && !MICRO }; // crew: the T cells drawn so far; tight: no room for a card beside both a T cell and its target
  const labs = g(parent, { style: 'pointer-events:none' });
  const PLUM = tone('cancer').text, names = [];
  /** what a T cell that has its contact and does not kill is named, and why, on the space in that contact */
  const nameGrip = (a, at, blockers) => a && names.push([labs, { x: at[0], y: at[1], name: 'No kill', gloss: [NEO ? 'poorly armed' : 'weak grip'], fill: tone('cd8').text }, [[...a.at, NEO ? a.t.r * 0.44 : 1.5]], blockers]);

  if (!MICRO) {
    // ==================== LARGE TUMOR ====================
    const M = massOf(G, TIER === 0);
    const P = pinsFor(TM.rT);
    const bed = g(art);
    if (M.crescent) for (const pts of [M.pts, M.crescent]) F.tissueGround(bed, { kind: 'tumour', pts });

    // who stands where, [slot, how far round its cell the T cell stands, in `spread`, the side of its contact that carries the drug]: one
    // T cell on every cell it can recognize, or two of eight when all are braked. Released, they stay on those cells: two die, on a third
    // and a fourth the attack goes on (or a weak T cell fails), and the T cells left over (`idle`) stand round the rest of the edge, before
    // cells they cannot see. The drugs all lie on the same side round the tumor (`turn`), so that no two meet; the leader of "killed"
    // comes in from the left, or on a phone from below, past a T cell that stands a little farther round.
    const turn = compact ? 1 : -1, k5 = compact ? 0.42 : -0.25;
    // while all eight are braked their label stands over the first cell where the places are stacked, and its leader comes in between that
    // cell's two T cells, a little farther apart there, their brakes on the inner sides; on the wide stage it comes down to the second
    // pair, past the first, which stands a little farther round
    const pair1 = wide ? [-0.72, 1.2] : [-1.25, 1.25];
    const plan = !RELEASED
      ? (PRIMED === 1 ? [[3, 0]] : PRIMED === 3 ? [[1, 0], [3, 0], [5, 0]] : [1, 3, 5, 7].flatMap((s) => (s === 1 ? pair1.map((k) => [s, k]) : [[s, -1], [s, 1]])))
      : (PRIMED === 1 ? [[3, 0, 1]] : [[1, 0, turn], [3, 0, turn], [5, k5, turn], ...(PRIMED === 8 ? [[7, 0, turn]] : [])]);
    const idle = RELEASED && PRIMED === 8 ? TM.idle : [];
    const dead = RELEASED && PRIMED > 1 ? [1, 5] : [];
    const spread = 30;

    // the mass behind the edge: no MHC class I
    const drawn = [];
    for (const c of M.cells) {
      const cw = g(art), cell = F.cancerCell(cw, { x: c.x, y: c.y, r: c.r, seed: c.seed, flat: c.flat, nucleus: c.nucleus, emph: 'context' });
      M.nucleate(c, cell, 'context');
      drawn.push({ c, cell });
      reg(cw, c.kind === 'dividing' ? {
        ...WHO.dividing, fill: PLUM,
        gloss: 'With T cells stalled or outnumbered, cancer cells keep dividing and expanding the tumor.',
      } : {
        ...WHO.hiding, fill: PLUM,
        gloss: 'Core and evading cells have lost MHC class I, hiding their peptides from killer T cells.',
      });
    }

    // the eight cells of the edge the T cells reach, their pins over them all
    const edge = new Map(), edgeCells = g(art), rimPins = g(art);
    for (const q of M.places) {
      const shows = SHOWS(q.slot), dies = dead.includes(q.slot), docks = plan.filter(([s]) => s === q.slot).map(([, k]) => q.deg + k * spread);
      const cw = g(edgeCells);
      let cell;
      if (dies) {
        const [x, y] = polar(q.x, q.y, M.R * 0.06, q.deg);
        cell = F.cancerCell(cw, { x, y, r: M.R * 1.02, seed: 40 + q.slot, state: 'apoptotic', emph: 'subject', bodies: [[q.deg - plan.find(([s]) => s === q.slot)[2] * 68, 1.32, 0.13, true]] });
      } else {
        const flat = [...(q.flat || []), ...(shows ? docks.map((a) => ({ ang: a, d: M.R * 0.78 })) : [])];
        cell = F.cancerCell(cw, { x: q.x, y: q.y, r: M.R, seed: 40 + q.slot, flat, emph: shows ? 'subject' : 'context' });
        // its other pins stand where no T cell does, and no drug (the seventh cell's open face has no room beside a T cell for one)
        const drugSide = RELEASED && plan.find(([s]) => s === q.slot)?.[2];
        if (shows) showPins(rimPins, cell, P, NEO, docks.length > 1 ? [] : drugSide ? (q.slot === 7 ? [] : [[q.deg - drugSide * 54, 'mhc']]) : docks.length ? [[q.deg - 50, 'mhc'], [q.deg + 50, 'pdl1']] : [[q.deg - 34, 'mhc'], [q.deg - 2, 'pdl1'], [q.deg + 32, 'mhc']]);
      }
      edge.set(q.slot, { q, cell });
      reg(cw, dies ? {
        ...WHO.killed, fill: PLUM,
        gloss: 'Recognized on the tumor edge and killed by apoptosis (programmed cell death).',
      } : shows ? {
        kind: 'cancer', name: 'MHC-positive cancer cell', fill: PLUM,
        gloss: 'Displays tumor peptides on MHC class I and PD-L1 on its surface.',
      } : {
        ...WHO.hiding, fill: PLUM,
        gloss: 'Carries no MHC class I on its surface, so killer T cells cannot recognize or kill it.',
      });
    }

    // the ground of a tumor that is not growing ends with its cells: it fills the chinks between them and does not
    // show beyond them
    if (!M.crescent) {
      const N = 72, reach = new Array(N).fill(0), { cx, cy } = TM.mass;
      for (const { cell } of [...drawn, ...edge.values()]) for (const [px, py] of cell.poly()) { const k = Math.round(((ang(cx, cy, px, py) + 360) % 360) / (360 / N)) % N; reach[k] = Math.max(reach[k], Math.hypot(px - cx, py - cy)); }
      const round = (list, k) => [-2, -1, 0, 1, 2].map((d) => list[(k + d + N) % N]), low = reach.map((_, k) => Math.min(...round(reach, k)));
      const pts = low.map((_, k) => polar(cx, cy, round(low, k).reduce((sum, d) => sum + d, 0) / 5 + 1, (k * 360) / N));
      F.tissueGround(bed, { kind: 'tumour', pts });
    }

    // growth: the edge as it was, dashed, and the new layer outside it, some of its cells dividing
    const growth = [], late = [];
    if (M.crescent) {
      el('path', { d: F.polyD(Array.from({ length: 56 }, (_, i) => M.rim(-100 + i * 2.8, 1.8))), fill: 'none', stroke: tone('cancer').line, 'stroke-width': compact ? 1.1 : 1.3, 'stroke-dasharray': '3 4', 'stroke-linecap': 'round', class: 'fk-ground', 'data-fk-ground': '' }, art);
      for (const c of M.layer) {
        const cw = g(art);
        late.push({ c, cell: F.cancerCell(cw, { x: c.x, y: c.y, r: c.r * 1.12, seed: c.seed, flat: c.flat, emph: 'context' }) });
        reg(cw, { ...WHO.hiding, fill: PLUM, gloss: 'Core and evading cells have lost MHC class I, hiding their peptides from killer T cells.' });
      }
      M.dividing.forEach(({ x, y, r, deg, progress }, i) => {
        const cw = g(art);
        F.dividingCell(cw, { x, y, r, entity: 'cancer', progress, ang: deg + 90 + (i % 2 ? 7 : -9), seed: 4 + i, emph: 'subject' });
        growth.push([x, y, r]);
        reg(cw, { ...WHO.dividing, fill: PLUM, gloss: 'With T cells stalled or outnumbered, cancer cells keep dividing and expanding the tumor.' });
      });
    }

    const common = { P, r: TM.rT, neo: NEO, strong: STRONG, released: RELEASED, reg };
    const attackers = plan.map(([slot, k, drugSide]) => {
      const { q, cell } = edge.get(slot);
      const role = !RELEASED ? 'brake' : dead.includes(slot) || PRIMED === 8 ? 'kill' : 'probe';
      return drawAttacker(L, { ...common, target: cell, deg: q.deg + k * spread, role, side: RELEASED ? drugSide : (slot === 1 && !wide ? -1 : 1) * Math.sign(k) || 1, seed: 7 + slot * 3 + k });
    });
    idle.forEach((deg, i) => {
      const { cell } = drawn.filter((d) => d.c.rim).reduce((a, b) => (angDiff(b.c.deg, deg) < angDiff(a.c.deg, deg) ? b : a));
      attackers.push(drawAttacker(L, { ...common, target: cell, deg, role: 'stall', side: turn, seed: 41 + i * 5 }));
    });

    // names
    const tDiscs = attackers.flatMap((a) => bodyOf(a.t));
    const drugs = attackers.filter((a) => a.drug).map((a) => [...a.drug.at.hinge, P.y]);
    const all = [...tDiscs, ...drawn.map((d) => disc(d.cell, 0.8)), ...[...edge.values()].map((e) => disc(e.cell, 0.84)), ...late.map((d) => disc(d.cell, 0.9)), ...growth];
    if (!RELEASED) {
      const [bx, by] = (PRIMED === 8 && LB.brake8) || LB.brake; // (eight stand too close there for a leader from above)
      names.push([labs, {
        x: bx, y: by,
        name: 'PD-1 / PD-L1 brake',
        gloss: [PRIMED === 1 ? 'halts T cell' : `halts all ${PRIMED}`],
        fill: ROLE.brake.text,
      }, attackers.map((a) => a.brake), all]);
    } else {
      names.push([labs, {
        x: LB.drug[0], y: LB.drug[1],
        name: 'Anti-PD-1',
        gloss: [compact ? 'blocks brake' : 'blocks PD-1 brake'],
        fill: ROLE.drug.text,
      }, attackers.map((a) => [...a.drug.at.tip, 1.5]), all]);
      if (dead.length) {
        names.push([labs, {
          x: LB.killed[0], y: LB.killed[1],
          name: compact ? '2 killed (edge)' : '2 killed',
          gloss: [...(PRIMED === 8 ? ['2 under attack'] : []), ...(compact ? [] : ['edge only'])],
          fill: tone('cd8').text,
        }, dead.map((s) => disc(edge.get(s).cell, 0.8)), [...all, ...drugs]]);
      }
      nameGrip(attackers.find((a) => a.role === 'probe'), LB.grip[`large${PRIMED}`], [...all, ...drugs]);
      const bare = (late.length ? late : drawn.filter((d) => d.c.rim)).reduce((a, b) => (angDiff(b.c.deg, TM.bareAt) < angDiff(a.c.deg, TM.bareAt) ? b : a));
      const [bx, by] = bare.cell.edge(bare.c.deg);
      names.push([labs, {
        x: LB.bare[0], y: LB.bare[1], anchor: 'end',
        name: 'No MHC class I',
        gloss: compact ? [] : ['hides from T cells'],
        fill: PLUM,
      }, [[bx, by, 0]], [...tDiscs, ...drugs]]);
    }
    if (growth.length) {
      names.push([labs, {
        x: LB.grow[0], y: LB.grow[1], anchor: 'end',
        name: 'Tumor keeps growing',
        gloss: compact ? [] : [wide ? 'dividing cancer cells' : 'dividing cells'],
        fill: PLUM,
      }, growth.map(([x, y, r]) => [x, y, r * 0.9]), all.filter((b) => !growth.includes(b))]);
    }
  } else {
    // ==================== MICROSCOPIC TUMOR AFTER SURGERY (6 scattered cells) ====================
    // Column by column on all three layouts, so that cells 0 and 1 (the first to die) are at the left and cell 5, the last, lower right:
    // it has lost MHC class I, so no T cell ever stands on it, and in the best case it is the one left.
    const P = pinsFor(TM.rM);
    const kills = TIER === 2 ? 5 : TIER === 1 ? 2 : 0;
    // two of the six divide while the only T cell is braked; with anti-PD-1 (weak priming) none does
    const growing = TIER === 0 && !RELEASED;

    // cells 0 and 1 carry no PD-L1 in any state, which is why their T cells kill with the brakes on; the sole T cell of the weakest
    // priming stands on a cell that has it
    const noPdl1 = (i) => i < 2;
    // [target, the T cell's direction from it, the side of the contact its brake stands on, role]
    const third = RELEASED ? 'probe' : 'brake';
    // eight stand where they stood while braked, and kill there once released
    const held = RELEASED ? 'kill' : 'brake';
    const plan = PRIMED === 1
      ? [[2, -96, -1, third]]
      : PRIMED === 3
        ? [[0, 172, 1, 'kill'], [1, 184, -1, 'kill'], [2, -96, -1, third]]
        : [[0, 172, 1, 'kill'], [1, 184, -1, 'kill'], [2, -96, -1, held], [2, compact ? 150 : 164, -1, held], [3, -158, 1, held], [3, 142, -1, held], [4, 178, 1, held], [4, 112, -1, held]];

    // a cancer cell's free pins stand clear of the T cells docked on its neighbours: one that would point at such a T cell close by is
    // swung aside
    const tAt = plan.map(([ci, deg]) => polar(...TM.spots[ci], TM.rC * 0.9 + TM.rM * 1.25, deg));
    const swing = (i, a) => {
      const [x, y] = TM.spots[i];
      for (const [j, [tx, ty]] of tAt.entries()) {
        const to = ang(x, y, tx, ty), off = ((a - to + 540) % 360) - 180;
        if (plan[j][0] !== i && Math.hypot(tx - x, ty - y) < TM.rC + TM.rM * 3.3 && Math.abs(off) < 36) return to + (off < 0 ? -36 : 36);
      }
      return a;
    };
    const cells = TM.spots.map(([x, y], i) => {
      const dies = i < kills, splits = growing && (i === 3 || i === 5), docks = plan.filter((q) => q[0] === i).map((q) => q[1]);
      const cw = g(art), r = TM.rC * [1, 0.95, 1.03, 0.97, 0.94, 1.02][i];
      let cell;
      if (dies) cell = F.cancerCell(cw, { x, y, r: r * 1.02, seed: 460 + i, state: 'apoptotic', emph: 'subject', bodies: shedFrom(docks) });
      else if (splits) {
        cell = F.dividingCell(cw, { x, y, r: r * 0.92, entity: 'cancer', progress: i === 3 ? 0.62 : 0.95, ang: i === 3 ? 24 : -52, seed: 6 + i, emph: 'subject' });
        // the pair shows what the whole cell shows, shared between its daughters: as many PD-L1, and MHC class I unless the cell has lost it
        const shared = i === 3 ? [[[-149, 'pdl1'], [165, 'mhc'], [-98, 'mhc']], [[-23, 'pdl1'], [57, 'pdl1'], [16, 'mhc'], [98, 'mhc']]] : [[[158, 'pdl1']], [[-28, 'pdl1'], [-128, 'pdl1']]];
        shared.forEach((list, half) => showPins(cell.grp, daughter(cell, half), P, NEO, list));
      } else {
        const turn = i * 47, list = [[-64, 'mhc'], [12, 'mhc'], [96, 'mhc'], [164, 'mhc'], [-24, 'pdl1'], [56, 'pdl1'], [-150, 'pdl1']].filter(([, k]) => (i !== 5 || k !== 'mhc') && (!noPdl1(i) || k !== 'pdl1'))
          .map(([a, k]) => [swing(i, a + (turn % 40) - 20), k]).filter(([a]) => docks.every((d) => angDiff(a, d) > 47))
          .reduce((kept, [a, k]) => { // two pins swung to one place part again
            const at = [0, 27, -27, 54, -54].map((da) => a + da).find((b) => kept.every(([c]) => angDiff(b, c) > 25) && docks.every((d) => angDiff(b, d) > 47));
            return at == null ? kept : [...kept, [at, k]];
          }, []);
        cell = F.cancerCell(cw, { x, y, r, seed: 460 + i, flat: docks.length ? docks.map((a) => ({ ang: a, d: r * 0.9 })) : null, emph: 'subject' });
        showPins(cell.grp, cell, P, NEO, list);
      }
      reg(cw, dies ? {
        ...WHO.killed, fill: PLUM,
        gloss: noPdl1(i) && !RELEASED
          ? 'This residual cell lacked PD-L1, so the arriving T cell killed it by apoptosis.'
          : 'Killed by a T cell through apoptosis (programmed cell death).',
      } : splits ? {
        ...WHO.dividing, fill: PLUM,
        gloss: 'With the sole T cell halted by PD-L1, residual cancer cells divide.',
      } : {
        kind: 'cancer', fill: PLUM,
        name: i === 5 && kills === 5 ? 'Surviving cancer cell' : 'Residual cancer cell',
        gloss: i === 5
          ? 'A cancer cell left behind after surgery. It has lost MHC class I, so killer T cells cannot recognize it.'
          : `A cancer cell left behind after surgery, displaying MHC class I ${noPdl1(i) ? 'but no' : 'and'} PD-L1.`,
      });
      return cell;
    });

    const attackers = plan.map(([ci, deg, side, role], i) => drawAttacker(L, {
      P, r: TM.rM, target: cells[ci], deg, role, neo: NEO, strong: STRONG, released: RELEASED, side, bare: noPdl1(ci), seed: 5 + i * 3, reg,
    }));

    // names
    const all = [...cells.map((c) => disc(c)), ...attackers.flatMap((a) => bodyOf(a.t))];
    const braked = attackers.filter((a) => a.role === 'brake');
    if (RELEASED) {
      names.push([labs, {
        x: LB.drug[0], y: LB.drug[1],
        name: 'Anti-PD-1',
        gloss: [compact ? 'blocks brake' : 'blocks PD-1 brake'],
        fill: ROLE.drug.text,
      }, attackers.map((a) => [...a.drug.at.tip, 1.5]), all]);
      nameGrip(attackers.find((a) => a.role === 'probe'), LB.grip.micro, [...all, ...attackers.map((a) => [...a.drug.at.hinge, P.y])]);
    } else {
      const n = braked.length;
      names.push([labs, {
        x: LB.brake[0], y: LB.brake[1],
        name: 'PD-1 / PD-L1 brake',
        gloss: [
          PRIMED === 1
            ? 'halts T cell'
            : n === 1
              ? (compact ? 'halts 1 T cell' : 'halts 1 on a cell with PD-L1')
              : (compact ? `halts ${n} T cells` : `halts ${n} on cells with PD-L1`),
        ],
        fill: ROLE.brake.text,
      }, braked.map((a) => a.brake), all]);
    }
    const under = (o, cell) => names.push([labs, o, [disc(cell, 0.84)], all]);
    if (kills) {
      under({
        x: LB.kills[0], y: LB.kills[1],
        name: `${kills} of 6 killed`,
        // (on a tablet in two lines, so that the leader starts at the end of the name)
        gloss: compact ? [] : (kills === 2 ? ['4 cancer cells', 'remain'] : ['most residual', 'cells killed']).join(wide ? ' ' : '|').split('|'),
        fill: tone('cd8').text,
      }, cells[1]);
    }
    if (kills !== 2) {
      const [name, gloss] = kills ? ['1 survivor', 'no MHC class I'] : growing ? ['Tumor keeps growing', 'dividing cancer cells'] : ['6 intact', 'weak priming'];
      under({ x: LB.left[0], y: LB.left[1], anchor: 'end', name, gloss: compact && !kills ? [] : [gloss], fill: PLUM }, cells[5]);
    }
  }

  return { attackersGroup: L.attackers, names };
}

// ------------------------------------------------------------------ READOUT VALUES
/** Affinity: Low or High, beside the lens that shows it */
function drawAffinity(parent, { readout: R }, NEO) {
  F.text(parent, R.affText[0], R.affText[1], NEO ? 'High' : 'Low', R.affText[2], {
    fill: NEO ? tone('cd8').text : INK.type2,
  });
}
/** Vaccine effect (cartoon): the verdict's disc and the tier's text, wrapped */
function drawVerdict(parent, { readout: R }, tier) {
  const Tv = TIERS[tier];
  F.verdictDisc(parent, { x: R.outDisc[0], y: R.outDisc[1], r: R.outDisc[2], kind: Tv.kind });
  const tierLines = F.wrap(Tv.text, R.outText[3]);
  const yText = tierLines.length > 1 ? R.outText[1] : R.outText[2];
  // a verdict of one line is the figure's answer, a size up
  F.lines(parent, R.outText[0], yText, tierLines, tierLines.length > 1 ? R.outText[4] : 'fk-head', { lh: R.outText[5], fill: INK.type });
}

// ------------------------------------------------------------------ MOUNT
export default async function mount(fig, ctx) {
  injectCSS();
  const { gsap, h } = ctx;

  let cfg = [0, 0, 0, 0];
  let V = null; // current stage hosts & metadata for active layout
  let nodeEntries = [];
  let lensEntries = [];
  let tumorEntries = [];
  let naming = null; // the names' registration, waiting for an idle moment

  // Single ctx.track handle for the figure's lifetime (FIGURES.md §8)
  const player = (() => {
    let tl = null;
    let away = false;
    ctx.track({
      pause() { away = true; if (tl) tl.pause(); },
      resume() { away = false; if (tl && tl.progress() < 1 && !ctx.reducedMotion) tl.play(); },
      stop() { if (tl) { tl.kill(); tl = null; } },
    });
    return {
      finish() {
        if (tl) {
          const t = tl;
          tl = null;
          t.progress(1);
          t.kill();
        }
      },
      play(next) {
        this.finish();
        if (ctx.reducedMotion || !ctx.visible || away) {
          next.progress(1);
          next.kill();
          return;
        }
        tl = next;
        tl.play(0);
      },
    };
  })();

  /** the leader of a card docked below the tumor, past all that is drawn there; none where no way is clear */
  function leadRound(card, node) {
    card.querySelector(':scope > .fk-lead')?.remove();
    const plate = card.querySelector('.fk-card-plate'), ring = card.querySelector(':scope > circle, :scope > rect:not(.fk-card-plate)'), m = V.root.getScreenCTM()?.inverse();
    if (!plate || !ring || !m) return;
    const boxOf = (n) => { const b = n.getBoundingClientRect(); return { x0: b.left * m.a + m.e, x1: b.right * m.a + m.e, y0: b.top * m.d + m.f, y1: b.bottom * m.d + m.f, seen: b.width + b.height > 0 }; };
    const to = plate.getBBox(), at = ring.getBBox();
    const things = [...V.tumorHost.querySelectorAll('path, circle, rect, ellipse, use, text')].filter((n) => !node.contains(n) && !n.closest('.fk-hitpad, .fk-ground, defs, clipPath')).map(boxOf).filter((b) => b.seen);
    const way = wayDown({ x0: at.x, x1: at.x + at.width, y0: at.y, y1: at.y + at.height, round: ring.tagName === 'circle' }, { x0: to.x, x1: to.x + to.width, y0: to.y }, things);
    if (way) el('path', { d: F.polyD(way), class: 'fk-lead' }, card);
  }

  /** a label whose leader the open card cuts goes with it (the kit clears those whose words it covers) */
  function clearCutLabels(rec) {
    if (!V?.root) return;
    V.root.querySelectorAll('.ff-cut').forEach((n) => n.classList.remove('ff-cut'));
    // a card docked below the tumor lies on the verdict, which goes whole; and its line up to its ring goes round the cells between
    if (rec && V.L.name === 'compact' && V.tumorHost.contains(rec.node)) {
      V.shown.verdict.layer.classList.add('ff-cut');
      leadRound(V.root.querySelector(':scope > .fk-card'), rec.node);
    }
    const plate = rec && V.root.querySelector('.fk-card-plate')?.getBoundingClientRect();
    if (!plate) return;
    for (const lead of V.root.querySelectorAll('.fk-label .fk-lead')) {
      const m = lead.getScreenCTM(), len = lead.getTotalLength();
      const cut = Array.from({ length: 13 }, (_, i) => lead.getPointAtLength((len * i) / 12).matrixTransform(m)).some((q) => q.x > plate.left && q.x < plate.right && q.y > plate.top && q.y < plate.bottom);
      if (cut) lead.closest('.fk-label').classList.add('ff-cut');
    }
  }

  const names = F.namer(ctx, {
    onChange: clearCutLabels,
    order: () => [
      'dc', 'mhc', 'docked-t', 'anergic-t', 'b7', 'no-sig2', 'dividing-t', 'primed-t',
      'killer-t', 'braked-t', 'probing-t', 'drug', 'brake',
      'cancer-killed', 'cancer-hiding', 'cancer-dividing', 'cancer', 'naive-t',
    ],
    keepOut: (rec) => {
      if (!V) return [];
      const caps = V.captions.map((t) => t.getBBox()), cap = caps[1];
      // (where the two places are stacked, a drug's card does not jump over the tumor's caption into the lymph node)
      // (on a phone the card of anything in the tumor lies below the tumor, over the verdict, so that what it is about stays in sight)
      const inTumor = V.tumorHost.contains(rec.node);
      if (V.L.name === 'compact' && inTumor) return [...caps, [0, 0, V.L.w, V.G.lab.kills[1] + 2]];
      return [...V.keepOut, ...caps, ...(V.L.name !== 'desktop' && rec.kind === 'drug' ? [[0, 0, V.L.w, cap.y + cap.height]] : [])];
    },
  });

  function rebindNames() {
    if (!V?.root) return;
    // Remove any stale card layer or hitpads before cleanly re-registering current active entities
    V.root.querySelectorAll(':scope > .fk-card').forEach((n) => n.remove());
    V.root.querySelectorAll('.fk-hitpad').forEach((n) => n.remove());
    names.reset();
    // (longer lines keep a card low where its place is: on a phone below the tumor, which has room for three under the name, on a tablet
    // a drug's between its ring and the count of T cells over the tumor)
    const low = (spec) => ((V.L.name === 'compact' ? F.wrap(spec.gloss, 30).length > 3 : V.L.name === 'tablet' && spec.kind === 'drug') ? { ...spec, gloss: F.wrap(spec.gloss, 42) } : spec);
    for (const [node, spec] of [...nodeEntries, ...lensEntries, ...tumorEntries.map(([n, s]) => [n, low(s)])]) {
      if (node.isConnected) names.add(node, spec);
    }
    names.sync();
  }

  function updateTally(c) {
    if (!V?.tally) return;
    const n = primedOf(c);
    const role = c[0] ? 'ink' : 'tint';
    V.tally.set([n, 8 - n]);
    // Update filled dot role colour to match affinity (Prussian ink vs muted tint)
    for (let i = 0; i < 8; i++) {
      V.tally.set(i, i < n ? role : 'empty');
    }
  }

  function drawFixed(root, L) {
    const G = layoutGeom(L.name);
    const { node: N, bridge: B, tumor: TM, readout: R, caps: C } = G;

    const tissue = g(root);
    const fixed = g(root);
    const lensHost = g(root, { class: 'ff-lens-host' });
    const nodeHost = g(root, { class: 'ff-node-host' });
    const tumorHost = g(root, { class: 'ff-tumor-host' });
    const readoutHost = g(root, { class: 'ff-readout-host' });

    // Panel caps & Illustrative tag (keepOut keeps name cards clear of caps & readouts)
    const cNode = F.caps(fixed, C.node[0], C.node[1], 'Lymph node: priming', { fill: tone('lymph').text });
    const cTum = F.caps(fixed, C.tumor[0], C.tumor[1], 'Tumor: the attack', { fill: tone('cancer').text });
    const cIll = F.caps(fixed, C.illus[0], C.illus[1], 'Illustrative', { anchor: 'end', fill: INK.type2 });

    // Fixed places & centre arrow
    F.tissueGround(tissue, { kind: 'stroma', pts: tissueEdge(L.name, L.x0, L.x1), cell: TM.fibre, seed: 9 });
    const node = F.lymphNode(fixed, {
      cx: N.cx, cy: N.cy, rx: N.rx, ry: N.ry, hilum: N.hilum,
      emph: 'context', lw: 1.8, core: [0.83, 0.80], follicles: [], ports: [{ deg: N.hilum, w: N.port }],
    });
    const mouth = node.ports[0], from = polar(mouth.x, mouth.y, 16 + B.dx, mouth.deg);
    const to = [B.to[0] || from[0], B.to[1] || from[1]];
    F.arrow(fixed, G.compact ? [...alongEdge([from, [to[0] - 2, from[1] + 17], [to[0], from[1] + 48]]), to] : [from, to], { color: INK.type2, w: G.compact ? 1.6 : 1.8, head: G.compact ? 7 : 8, solidHead: true });

    // What priming made: how well the receptor fits (the lens is drawn with the state) and how many T cells
    F.caps(fixed, R.affCap[0], R.affCap[1], 'Affinity', { fill: INK.type2 });
    F.caps(fixed, R.tallyCap[0], R.tallyCap[1], 'T cells primed', { fill: INK.type2 });
    const tally = F.tally(fixed, {
      x: R.tallyAt[0], y: R.tallyAt[1],
      groups: [{ n: primedOf(cfg), role: cfg[0] ? 'ink' : 'tint' }, { n: 8 - primedOf(cfg), role: 'empty' }],
      cols: 8, cell: R.tallyCell, gap: R.tallyGap, shape: 'dot',
    });
    F.caps(fixed, R.outCap[0], R.outCap[1], 'Vaccine effect (cartoon)', { fill: INK.type2 });

    const keepOut = [
      [0, 0, L.w, C.headerH],
      ...G.quiet,
    ];

    V = {
      root, L, G, fixed, nodeHost, lensHost, tumorHost, readoutHost, tally, keepOut, captions: [cNode, cTum, cIll],
      nodeKey: null,
      lens: null, // the lens as drawn: its value, layer and molecules
      shown: {}, // the readouts as drawn: their value and layer
    };

    // Initial synchronous draw at current cfg
    renderState(cfg, { animate: false });
  }

  function renderState(nextCfg, { animate = true } = {}) {
    if (!V) return;
    player.finish();
    naming?.cancel();
    names.hide();

    const { G, nodeHost, lensHost, tumorHost, readoutHost } = V;
    const nextNodeKey = `${nextCfg[0]}-${nextCfg[1]}`;
    const needNode = !V.nodeKey || V.nodeKey !== nextNodeKey;

    const oldLayers = [];
    const entered = [];
    if (V.lens?.high !== !!nextCfg[0]) {
      if (V.lens) oldLayers.push(V.lens.layer);
      const layer = g(lensHost);
      V.lens = { high: !!nextCfg[0], layer, ...affinityLens(layer, G.lens, !!nextCfg[0]) };
      entered.push(layer);
    }
    let newNodeLayer = null;
    let newNodeInfo = null;
    if (needNode) {
      for (const ch of [...nodeHost.children]) oldLayers.push(ch);
      nodeEntries = [];
      newNodeLayer = g(nodeHost);
      newNodeInfo = drawNodeScene(newNodeLayer, G, nextCfg, (node, spec) => nodeEntries.push([node, spec]), V.lens);
      // the lens's two molecules carry the same names as at the contact it magnifies, and their cards keep off that contact
      lensEntries = ['mhc', 'tcr'].map((k) => [V.lens[k], { ...newNodeInfo.who[k], at: () => V.lens.rings[k], keepOut: newNodeInfo.source }]);
      V.nodeKey = nextNodeKey;
    }

    for (const ch of [...tumorHost.children]) oldLayers.push(ch);
    tumorEntries = [];
    const newTumorLayer = g(tumorHost);
    const newTumorInfo = drawTumorScene(newTumorLayer, G, nextCfg, (node, spec) => tumorEntries.push([node, spec]));
    nameAll([...(newNodeInfo?.names || []), ...newTumorInfo.names]);

    // each readout is redrawn only when its value changes
    const readouts = [];
    for (const [key, value, draw] of [['affinity', !!nextCfg[0], drawAffinity], ['verdict', tierOf(nextCfg), drawVerdict]]) {
      if (V.shown[key]?.value === value) continue;
      if (V.shown[key]) oldLayers.push(V.shown[key].layer);
      const layer = g(readoutHost);
      draw(layer, G, value);
      V.shown[key] = { value, layer };
      readouts.push(layer);
    }
    updateTally(nextCfg);

    if (!animate || !oldLayers.length || ctx.reducedMotion || !ctx.visible) {
      for (const o of oldLayers) o.remove();
      naming = F.later(() => { rebindNames(); return true; }); // the reader's cards can wait for the first idle moment
      return;
    }

    const tl = gsap.timeline({ paused: true });
    for (const o of oldLayers) o.style.pointerEvents = 'none';
    tl.to(oldLayers, { autoAlpha: 0, duration: F.DUR.quick, ease: F.EASE.fade }, 0);

    const entering = [...(needNode ? [newNodeLayer] : []), newTumorLayer, ...entered, ...readouts];
    tl.fromTo(entering, { autoAlpha: 0 }, { autoAlpha: 1, duration: F.DUR.fade, ease: F.EASE.fade }, 0.06);

    // Subtle directional motion on exiting primed cells & arriving tumor attackers
    if (newNodeInfo?.exitGroup) {
      const dx = G.name === 'desktop' ? -18 : 0;
      const dy = G.name === 'desktop' ? 0 : -14;
      tl.fromTo(newNodeInfo.exitGroup,
        { x: dx, y: dy },
        { x: 0, y: 0, duration: F.DUR.move * 0.72, ease: F.EASE.move, clearProps: 'transform' },
        0.08,
      );
    }
    if (newTumorInfo?.attackersGroup) {
      const dx = G.name === 'compact' ? 0 : -14;
      const dy = G.name === 'compact' ? -12 : 0;
      tl.fromTo(newTumorInfo.attackersGroup,
        { x: dx, y: dy },
        { x: 0, y: 0, duration: F.DUR.move * 0.72, ease: F.EASE.move, clearProps: 'transform' },
        0.1,
      );
    }

    tl.eventCallback('onComplete', () => {
      for (const o of oldLayers) o.remove();
      rebindNames();
    });

    player.play(tl);
  }

  // Mount Focus stage before enabling interactive controls
  await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'Figure 11.2: Lymph node priming and tumor attack scenes with four vaccine switches' },
    draw(root, L) {
      player.finish();
      drawFixed(root, L);
    },
  });

  // ------------------------------------------------------------------ controls & captions (parity with live)
  const capBox = h('div', { class: 'ff-caps' });
  const capLive = h('span', { class: 'visually-hidden', 'aria-live': 'polite' });
  ctx.controls.append(capBox, capLive);

  const capEls = new Map();
  const addCap = (key, html) => {
    const p = h('p', { class: 'ff-cap', html });
    capBox.append(p);
    capEls.set(key, p);
  };
  addCap('start', '<span class="k">Starting point: the settings of a typical 1990s vaccine</span><span class="hint">Flip any switch to see what it changes, or try a preset below.</span>');
  addCap('none', '');
  SWITCHES.forEach((S, i) => S.opts.forEach((o, v) => addCap(`sw${i}-${v}`, `<span class="k">${S.label}: ${o}</span>${S.caps[v]}`)));

  let presetCap = null;
  const showCap = (key, announce = true) => {
    for (const [k, node] of capEls) node.classList.toggle('is-on', k === key);
    if (presetCap && key !== 'none') presetCap.hidden = true;
    if (announce && capEls.get(key)?.textContent) capLive.textContent = capEls.get(key).textContent;
  };
  showCap('start', false);

  function announceOutcome(c) {
    const n = primedOf(c);
    const aff = c[0] ? 'High' : 'Low';
    const tierText = TIERS[tierOf(c)].text;
    ctx.announce(`T cells primed: ${n} of 8. Affinity: ${aff}. Vaccine effect: ${tierText}`);
  }

  function applyConfig(next, { caption = null } = {}) {
    const same = next.every((v, i) => v === cfg[i]);
    cfg = next.slice();
    if (!same) {
      renderState(cfg, { animate: true });
      announceOutcome(cfg);
    }
    if (caption?.preset) {
      showCap('none', false);
      presetCap.innerHTML = `<span class="k">Preset ${caption.preset.id} · ${caption.preset.label}</span>${caption.preset.caption}`;
      presetCap.hidden = false;
      capLive.textContent = presetCap.textContent;
    } else if (caption?.sw != null) {
      showCap(`sw${caption.sw}-${cfg[caption.sw]}`);
    }
  }

  const swBox = h('div', { class: 'ff-switches' });
  ctx.controls.append(swBox);
  const switches = SWITCHES.map((S, i) => {
    const box = h('div', { class: 'ff-sw' });
    swBox.append(box);
    const ch = ctx.ui.chips({
      label: S.label, parent: box, required: true, value: 0,
      options: S.opts.map((o, j) => ({ value: j, label: o })),
      onChange: (v) => {
        const next = cfg.slice();
        next[i] = v;
        applyConfig(next, { caption: { sw: i } });
      },
    });
    const lab = ch.el.querySelector('.chips__label');
    lab.prepend(h('span', { class: 'n', 'aria-hidden': 'true' }, String(i + 1)));
    return ch;
  });

  const pre = h('div', { class: 'ff-presets' }, h('span', { class: 'ff-presets__k' }, 'Presets'));
  ctx.controls.append(pre);
  PRESETS.forEach((P) => {
    const b = ctx.ui.button({
      label: P.label, parent: pre,
      onClick: () => {
        switches.forEach((s, i) => s.set(P.cfg[i]));
        applyConfig(P.cfg, { caption: { preset: P } });
      },
    });
    b.el.querySelector('.btn__text').prepend(h('span', { class: 'tag', 'aria-hidden': 'true' }, P.id));
  });

  presetCap = h('p', { class: 'ff-preset-cap', hidden: true });
  ctx.controls.append(presetCap);
  ctx.controls.append(h('p', { class: 'ff-disc' }, DISCLAIMER));

  return {
    destroy() {
      player.finish();
      naming?.cancel();
      names.hide();
    },
  };
}
