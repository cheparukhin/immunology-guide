// ch04-mhc1-pathway · Figure 4.2 "The shop window", on the Focus kit (assets/js/focus/).
// FIGURE-AUDIT §2 E (recognition grammar, no killing), §2 F (the kit's mhc1 and the groove from
// above, as ch04-peptide-plus-groove draws it), §4 rules 3, 5, 10, 13, 17, 18.
//
// One section through a body cell, composed along its route: outside on top, a short band where an
// activated killer T cell waits; the surface membrane, where twelve class I molecules (the kit's mhc1,
// each holding its peptide and carrying the readout's origin icon) make the display; then the
// cytosol, where one pale lane carries the production line: proteins, the proteasome, fragments of
// varied length and the peptidases that destroy most of them, TAP in the ER's wall, the ER (flat),
// where empty class I waits, and up to the surface at the loading site. The stretch travelled so far
// is a step darker. Each step's station is the subject; stations passed stay context, stations ahead
// faint; the interior recedes once the loaded molecule leaves. On stage: names, counts, outcomes;
// glosses are on demand (F.namer).
//   Step 1  two proteins enter the proteasome; ten fragments (8–14 residues) leave it.
//   Step 2  peptidases cut eight into amino acids; two survive. A tally counts them beside the real
//           end-to-end yield (rule 18).
//   Step 3  the survivors pass through TAP into the ER (Window shuttered: a viral protein plugs TAP,
//           ⊣, and they pile up in front of it).
//   Step 4  ERAP trims the one that is too long; both try one empty groove. A loupe shows the groove
//           from above (the kit's grooveTop, round pockets): a square anchor rests askew on a round
//           pocket and that peptide is released; a nine-residue peptide drops both circle anchors
//           into the pockets and stays.
//   Step 5  the loaded molecule travels to the surface, the other eleven stand-ins appear, and the
//           readout "What's in the window" fills and its key appears; it is open until then.
//   Step 6  the killer T cell docks on one molecule; a loupe shows the contact at molecular scale:
//           held off a self peptide, seated with the recognition ring on a viral peptide or a
//           neoantigen (a clone key on the receptor and its peptide: one clone, one peptide–MHC).
//           Shuttered: no class I at the surface, nothing to read, and an NK cell detects the
//           missing self (Chapter 2's callback, no killing).
// Scenario (always live): a change redraws the scene and rebuilds the stepper at the current step;
// a line under the caption says what the scenario changes. Captions are the draft's
// (content/drafts/04-presentation.md). Hover, tap or keyboard names every part (F.namer).
// Nothing moves on its own; reduced motion lands on end states.
//
// Parts the kit lacks, drawn below in its grammar (kit requests): tap() (the peptide pump in the ER
// membrane, with an optional plug), blockMark() (⊣), originIcon() (the readout's self, viral and
// mutated icons) and asterisk(), peptidase() (a trimming enzyme: cytosolic peptidases and ERAP),
// beadString() and fold() (fragments and folded proteins as bead strings), erLumen() (the ER as one
// compartment in section, a floor for class I and a wall for TAP; the kit's er() is a stack of sacs).
import * as F from '../focus/index.js';

const ID = 'ch04-mhc1-pathway';
const { g, el, fx, INK, ROLE, mix, solid, dot, rrect, circleD, polyD } = F;
const MOVE = F.EASE.move;
const FADE = F.EASE.fade;
const EM = { S: 1, C: 0.5, F: 0.24, O: 0 };
const WAIT_A = 0.3;                    // the waiting killer T cell, outside, before step 6
const LIFT0 = 3;                       // nm: the receptor's lift before it comes down (loupe 6)

// ================================================================== the model
const SCENARIOS = [
  { value: 'healthy', label: 'Healthy' },
  { value: 'virus', label: 'Virus-infected' },
  { value: 'mutated', label: 'Mutated (cancer)' },
  { value: 'shuttered', label: 'Window shuttered' },
];
const SLOT = 6;                        // the surface slot the loaded molecule travels to
const VIRAL2 = 2;                      // the virus scenario's other viral slot
/** what the twelve surface slots hold (null: no class I there) */
function display(scen) {
  if (scen === 'shuttered') return Array(12).fill(null);
  const d = Array(12).fill('self');
  if (scen === 'virus') { d[SLOT] = 'viral'; d[VIRAL2] = 'viral'; }
  if (scen === 'mutated') d[SLOT] = 'neo';
  return d;
}
/** the kind of the fragment that is loaded (A) */
const kindA = (scen) => (scen === 'virus' ? 'viral' : scen === 'mutated' ? 'neo' : scen === 'shuttered' ? 'viral' : 'self');
const infected = (scen) => scen === 'virus' || scen === 'shuttered';
const hostOf = (scen) => (scen === 'mutated' ? 'cancer' : 'healthy');
const MHC_PEP = { self: 'self', viral: 'foreign', neo: 'neo' };

// The ten fragments: lengths vary (8–14); A (index 1) and B (index 5) survive. A is 11 residues and
// ERAP trims two from its start in the ER; B's residue 2 is a square anchor that no round pocket takes.
const LEN = [9, 11, 8, 14, 10, 9, 13, 8, 12, 10];
const A = 1, B = 5, TRIM = 2;
const CUTS = { 0: [2, 1, 3, 2, 1], 2: [1, 3, 2, 2], 3: [3, 2, 1, 3, 2, 3], 4: [2, 3, 1, 2, 2], 6: [3, 1, 2, 3, 2, 2], 7: [2, 2, 1, 3], 8: [1, 2, 3, 2, 2, 2], 9: [3, 2, 2, 1, 2] };
const PEPTIDASE_ON = [3, 6, 9];        // doomed fragments that show a peptidase at a cut
const VIRAL_FRAGS = [0, 3, 7];         // other fragments from viral proteins (infected cells)

// ================================================================== text (captions are the draft's)
const SCEN_NAME = { healthy: 'Healthy body cell', virus: 'Virus-infected body cell', mutated: 'Cancer cell: one mutation shown', shuttered: 'Infected cell, TAP blocked' };
const SCEN_SHORT = { healthy: 'Healthy body cell', virus: 'Virus-infected cell', mutated: 'Cancer cell', shuttered: 'Infected, TAP blocked' };
// the readout's count and what it means (from step 5); beside the slots in every step, what they stand
// for (rule 19)
const ILLUS = 'Illustrative: 12 slots stand in for a few thousand different peptides on ~200,000 molecules.';
const NEO_NOTE = 'In a real tumor cell, one neoantigen would be about one in several thousand different peptides — which is why it is so easy to miss.';
const COUNT = {
  pending: ['Nothing displayed yet', 'loaded class I reaches the surface at step 5'],
  healthy: ['12 self of 12', 'all from the cell’s own proteins'],
  virus: ['2 viral of 12', 'the rest are self'],
  mutated: ['1 mutated of 12', 'the rest are self'],
  shuttered: ['Almost none on display', ''],
};
// the tally's lines, per step (index 1..5; step 6 keeps step 5's); shuttered from step 3 on
const SHOWN = [null, 'Shown: 2 of 10 survive.', 'Shown: 2 of 10 enter the ER.', 'Shown: 1 of 10 stays bound.', 'Shown: 1 of 10 on display.'];
const SHOWN_SHUT = [null, 'Shown: 2 of 10 survive.', 'Shown: none enters the ER.', 'Shown: none binds class I.', 'Shown: none on display.'];
const REAL = 'Real: about 1 in 5,000 survives to the display.';
const REAL_SHUT = 'With TAP blocked: almost none.';
// the line under the caption (a scenario's change to the steps)
const SCEN_LINE = {
  virus: 'The virus’s own proteins are degraded and presented too, so viral fragments appear in the window (2 of the 12 slots here; in a real cell, a small minority), and a killer T cell specific for one of them recognizes it.',
  mutated: 'One typo in one protein can give one changed fragment among thousands on display: a neoantigen a killer T cell can recognize, but easy to miss.',
  shuttered: 'A viral protein blocks TAP, so almost no peptide-loaded MHC class I reaches the surface. A killer T cell finds nothing to recognize, but an NK cell detects the missing self.',
};
// names (namer): a name and one to three short gloss lines
const NAMES = {
  protein: ['Protein', (s) => (infected(s) ? 'A folded chain of amino acids: one of the cell’s own, or one the virus makes in it.' : s === 'mutated' ? 'A folded chain of amino acids. One carries a changed residue (vermilion): the mutation.' : 'A folded chain of amino acids, worn out, surplus or made wrong.')],
  proteasome: ['Proteasome', 'A barrel of protein-cutting enzymes. Proteins enter at one end and leave as short fragments.'],
  fragment: ['Peptide fragment', 'A short piece of a protein, 8 to 14 amino acids long here.'],
  peptidase: ['Peptidase', 'An enzyme in the cytosol that cuts fragments down to single amino acids, which are recycled.'],
  tap: ['TAP', 'Transporter associated with antigen processing: a pump in the ER membrane that moves fragments into the ER.'],
  plug: ['Viral protein blocking TAP', 'Herpes simplex virus makes one, ICP47, early in infection.'],
  er: ['Endoplasmic reticulum (ER)', 'The compartment where proteins bound for the surface are assembled, and class I is loaded.'],
  mhcER: ['Empty class I', (s) => (s === 'shuttered' ? 'MHC class I in the ER membrane, its groove empty: with no peptide to carry, it is held in the ER.' : 'MHC class I in the ER membrane, its groove open. It binds and releases peptides until one stays.')],
  erap: ['ERAP', 'An enzyme in the ER that trims a fragment that arrives too long.'],
  window: ['MHC class I: the shop window', 'A loaded molecule at the surface, its peptide facing out, where a T cell can touch it.'],
  tcell: ['Activated killer T cell', 'Patrols tissue and reads the display by contact; each of its receptors fits one peptide–MHC.'],
  nk: ['NK cell', 'Detects, and can kill, cells that have lost their class I: missing self (Chapter 2).'],
  virus: ['Virus', 'It replicates inside the cell, and its proteins are degraded like the cell’s own.'],
  groove: ['Class I groove, from above', (s) => (s === 'shuttered' ? 'Its floor has two round pockets. TAP is blocked, so no peptide arrives to fill them.' : 'Its floor has two round pockets; a peptide stays only if its anchors fit them.')],
  pepB: ['Peptide with a square anchor', 'Its residue 2 is a square; no round pocket takes it, so the peptide is released.'],
  pepA: ['Peptide with two circle anchors', 'Nine residues; its circle anchors (residues 2 and 9) sit down in the round pockets.'],
  tcr: ['T-cell receptor', 'Its loops (gold) touch the peptide and the groove’s walls. One clone fits one peptide–MHC.'],
  pmhc: ['Peptide–MHC', 'Class I holding its peptide: what the receptor reads.'],
  readout: ['What’s in the window', 'One slot for each surface molecule drawn here, marked by its peptide’s origin.'],
};

// ================================================================== layouts
// The route is the composition: the stations sit along one lane (proteins, proteasome, fragments, TAP,
// the ER, then up to the surface), each large enough to show its mechanism. The lane has flat ends:
// it starts below the proteins and stops at the membrane's inner face. The band outside the cell
// holds the readout (its count under the slots as their status line) and the T cell's docking room.
const LAYOUTS = { desktop: { w: 1152, h: 628 }, tablet: { w: 600, h: 900 }, compact: { w: 328, h: 950 } };

function geom(name) {
  if (name === 'desktop') {
    const s = 6, mem = 196, D = 28, Y = (y) => y + D, ly = Y(392);
    return {
      name, row: true, W: 1152, H: 628, s, mem,
      head: { x: 24, y: 30 },
      // the readout: slots, the key beside them (from step 4), the count under them as their status
      // line (the pending line before step 5); the Illustrative note on the top row, in every step
      rd: { x: 24, y: 58, cell: 24, gap: 3, keyX: 204, keyY: 82, cx: 24, cy: 142, ix: 330, iy: 30, chars: 0 },
      tally: { x: 740, capsY: 548, y: 556, cell: 12, gap: 5, shownY: 588, realY: 605, chars: 0 },
      neo: { x: 400, y: 76, chars: 46 },
      slotX: (i) => 384 + i * 64,
      bead: { r: 5.2, step: 10.8 },
      prot: { x: 240, y: ly, s: 9, ang: -90 },
      proteins: [[24, Y(352), 15], [24, Y(410), 15], [24, Y(288), 15], [28, Y(468), 20]],
      frags: [[462, 200, -4], [566, 240, 5], [452, 280, 7], [548, 320, -5], [470, 360, 3], [572, 404, -4], [460, 444, -6], [560, 484, 5], [466, 524, 2], [556, 564, -3]].map(([x, y, a]) => [x, Y(y), a]),
      er: { x: 712, y: Y(316), w: 416, h: 168 },
      erXs: [768, 840, 912, 984, 1056], k0: 0,
      tap: { x: 712, y: ly, ang: 0, k: 2.2 },
      wait: { A: [1030, Y(398), 0], B: [1030, Y(352), -4] },
      pile: { A: [566, Y(354), -2], B: [580, Y(432), 3] },
      tc: { wait: [1000, 92], r: 32, waitPol: 170 },
      nk: { r: 34, x: 1004, dy: 8, from: [110, -40] },
      tcShut: 5,
      virions: [[52, Y(560), 11], [118, Y(580), 9], [178, Y(552), 9]],
      // loupe 4 clears TAP; shuttered, a smaller one further left clears the pile and the ⊣ too
      lp4: { cx: 440, cy: Y(384), r: 176, u: 22, gy: 42 },
      lp4s: { cx: 340, cy: Y(384), r: 150, u: 18, gy: 20 },
      lp6: { cx: 470, cy: Y(392), r: 170, s: 8.6, labT: { x: 286, y: Y(290) }, labP: { x: 286, y: Y(512) } },
      // the route: along the cell to TAP and into the ER, then up to the surface at the loading site;
      // at: how far along it each step has come; tap: where it stops when TAP is blocked
      lane: { w: 46, paths: [[18, ly], [768, ly], [768, mem + 7]], at: [317, 612, 742, 750, 967, 967], tap: 606 },
      lab: {
        proteins: { x: 24, y: Y(248) },
        proteasome: { x: 240, y: Y(468), anchor: 'middle' },
        fragments: { x: 540, y: Y(192) },
        peptidase: { x: 236, y: Y(528) },
        survivors: { x: 640, y: Y(214) },
        tap: { x: 596, y: Y(486) },
        er: { x: 756, y: Y(345) },
        blocked: { x: 420, y: Y(516) },
        erap: { x: 790, y: Y(384) },
        empty: { x: 920, y: Y(345) },
        wait: { x: 790, y: Y(384) },
        window: { x: 640, y: 92 },
        none: { x: 300, y: 176 },
        tcell: { x: 830, y: 92 },
        tcellShut: { x: 650, y: 92, anchor: 'end' },
        nk: { x: 945, y: 100, anchor: 'end' },
        viral2: { x: 400, y: 100 },
      },
    };
  }
  if (name === 'tablet') {
    // the phone's route with room: down the left (proteins, proteasome, fragments, TAP), across the ER
    // and up at the loading site, so the way to the surface never meets the way in
    const s = 4.2, mem = 280;
    return {
      name, row: false, W: 600, H: 900, s, mem,
      head: { x: 24, y: 28 },
      rd: { x: 24, y: 54, cell: 24, gap: 3, keyX: 204, keyY: 78, cx: 24, cy: 138, ix: 300, iy: 84, chars: 44 },
      tally: { x: 24, capsY: 830, y: 838, cell: 12, gap: 5, shownY: 874, realY: 891, chars: 0 },
      neo: { x: 24, y: 844, chars: 70 },
      tapSide: -1,
      slotX: (i) => 40 + i * 47.3,
      bead: { r: 4.2, step: 8.8 },
      prot: { x: 110, y: 410, s: 6, ang: 0 },
      proteins: [[40, 300, 12], [100, 300, 12], [360, 300, 12], [414, 300, 15]],
      frags: [[130, 494, -3], [430, 490, 3], [124, 518, 5], [440, 514, -4], [134, 542, 3], [426, 538, -3], [130, 566, -5], [436, 562, 4], [126, 590, 2], [430, 586, -3]],
      er: { x: 24, y: 660, w: 552, h: 150 },
      erXs: [200, 262, 323.8, 386, 448], k0: 2,
      tap: { x: 110, y: 660, ang: 90, k: 1.5 },
      wait: { A: [500, 724, 0], B: [504, 696, -4] }, waitIdx: 3,
      pile: { A: [78, 556, 86], B: [146, 560, 94] },
      tc: { wait: [552, 160], r: 28, waitPol: 170 },
      nk: { r: 30, x: 516, dy: 6, from: [60, -40] },
      tcShut: 5,
      virions: [[520, 330, 9], [556, 370, 8], [512, 410, 7]],
      lp4: { cx: 330, cy: 470, r: 164, u: 20, gy: 36, line: true },
      lp6: { cx: 330, cy: 476, r: 168, s: 8, line: true },
      lane: { w: 36, paths: [[110, 330], [110, 730], [324, 730], [324, mem + 5]], at: [144, 264, 400, 614, 1059, 1059], tap: 270 },
      lab: {
        proteins: { x: 160, y: 312 },
        proteasome: { x: 156, y: 414 },
        fragments: { x: 480, y: 466 },
        peptidase: { x: 330, y: 630 },
        survivors: { x: 480, y: 466 },
        tap: { x: 160, y: 616 },
        er: { x: 40, y: 704 },
        blocked: { x: 164, y: 570 },
        erap: { x: 360, y: 748 },
        empty: { x: 360, y: 700 },
        wait: { x: 360, y: 748 },
        window: { x: 24, y: 214 },
        none: { x: 24, y: 214 },
        tcell: { x: 372, y: 186 },
        tcellShut: { x: 24, y: 210 },
        nk: { x: 460, y: 180, anchor: 'end' },
        viral2: { x: 24, y: 210 },
      },
    };
  }
  // the phone: the route runs down the left (proteins, proteasome, fragments, TAP), across the ER and
  // back up the middle to the surface, where the loaded molecule rises
  const s = 3, mem = 312, D = 32, Y = (y) => y + D;
  return {
    name, row: false, W: 328, H: 950, s, mem,
    head: { x: 16, y: 24 },
    rd: { x: 16, y: 50, cell: 20, gap: 3, keyX: 172, keyY: 70, cx: 16, cy: 122, ix: 16, iy: 156, chars: 44 },
    tally: { x: 16, capsY: Y(830), y: Y(838), cell: 12, gap: 5, shownY: Y(874), realY: Y(891), chars: 34 },
    neo: { x: 16, y: Y(844), chars: 44 },
    slotX: (i) => 24 + i * 25.5,
    bead: { r: 3.4, step: 7.2 },
    prot: { x: 70, y: Y(400), s: 5.2, ang: 0 },
    // the two that enter sit over the lane's start; the two left over sit right of the exit leg
    proteins: [[24, Y(300), 12], [80, Y(300), 12], [214, Y(300), 12], [214, Y(334), 15]],
    frags: [[86, 474, -3], [236, 470, 3], [84, 500, 5], [240, 496, -4], [88, 526, 3], [232, 522, -3], [90, 552, -5], [238, 548, 4], [86, 578, 2], [236, 574, -3]].map(([x, y, a]) => [x, Y(y), a]),
    er: { x: 16, y: Y(656), w: 296, h: 150 },
    erXs: [117, 177, 237, 297], k0: 1,
    tap: { x: 70, y: Y(656), ang: 90, k: 1.35 },
    wait: { A: [140, Y(768), 0], B: [140, Y(742), -4] }, waitIdx: 2,
    pile: { A: [40, Y(556), 84], B: [104, Y(560), 96] },
    tc: { wait: [292, 222], r: 22, waitPol: 170 },
    nk: { r: 24, x: 276, dy: 4, from: [40, -30] },
    tcShut: 5,
    virions: [[280, Y(330), 8], [300, Y(368), 7], [262, Y(398), 7]],
    lp4: { cx: 164, cy: Y(470), r: 146, u: 15, gy: 22, line: true },
    lp4s: { cx: 164, cy: Y(408), r: 108, u: 12, gy: 22, line: true },
    lp6: { cx: 164, cy: Y(474), r: 148, s: 6.2, line: true },
    lane: { w: 30, paths: [[70, Y(326)], [70, Y(720)], [177, Y(720)], [177, mem + 4]], at: [129, 256, 394, 501, 937, 937], tap: 276 },
    tapSide: -1,
    lab: {
      proteins: { x: 118, y: Y(314) },
      proteasome: { x: 112, y: Y(404) },
      fragments: { x: 206, y: Y(440) },
      peptidase: { x: 130, y: Y(620) },
      survivors: { x: 206, y: Y(440) },
      tap: { x: 112, y: Y(618) },
      er: { x: 190, y: Y(686) },
      blocked: { x: 112, y: Y(604) },
      erap: { x: 24, y: Y(712) },
      empty: { x: 190, y: Y(744) },
      wait: { x: 190, y: Y(744) },
      window: { x: 16, y: 246 },
      none: { x: 16, y: 246 },
      tcell: { x: 212, y: 220 },
      tcellShut: { x: 16, y: 240 },
      nk: { x: 312, y: 216, anchor: 'end' },
      viral2: { x: 16, y: 226 },
    },
  };
}

// ================================================================== the route's geometry
const pathLen = (pts) => pts.slice(1).reduce((a, q, i) => a + Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]), 0);
/** the polyline up to arc length d */
function cutPath(pts, d) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], l = Math.hypot(x1 - x0, y1 - y0);
    if (d <= l) { out.push([x0 + ((x1 - x0) * d) / l, y0 + ((y1 - y0) * d) / l]); return out; }
    out.push(pts[i]);
    d -= l;
  }
  return out;
}

// ================================================================== parts the kit lacks (kit requests)
const ROLE_OF = { self: 'pep', viral: 'hot', neo: 'pep' };

/** a string of beads along the x axis, centred on 0; roles[i] and shapes[i] ('circle' | 'square') per bead */
function beadString(p, idx, { xs, r, roles, shapes }) {
  const grp = g(p);
  if (idx.length > 1) {
    const allHot = idx.every((i) => roles[i] === 'hot');
    el('line', { x1: fx(xs(idx[0])), y1: 0, x2: fx(xs(idx[idx.length - 1])), y2: 0, stroke: (allHot ? ROLE.hot : ROLE.pep).sh, 'stroke-width': fx(r * 0.7), 'stroke-linecap': 'round' }, grp);
  }
  for (const i of idx) {
    if (shapes?.[i] === 'square') solid(grp, F.shapeD('square', xs(i), 0, r * 0.98), roles[i], { size: 2 * r, line: true, lw: 1 });
    else dot(grp, xs(i), 0, r, roles[i]);
  }
  return grp;
}

/** a folded protein: a meander of n bead positions from (x, y) */
function fold(x, y, n, step, w = 5) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / w), k = i % w, c = row % 2 ? w - 1 - k : k;
    pts.push([x + c * step + (row % 2 ? -1.5 : 1.5), y + row * step * 0.95 + Math.sin(i * 1.7) * 1.2]);
  }
  return pts;
}

/** TAP, the peptide pump, across a membrane at (x, y): two halves round a channel, their nucleotide-
 *  binding domains on the cytosol side. ang 0: the membrane vertical, the cytosol to the left; 90: the
 *  membrane horizontal, the cytosol above. plug: a viral protein in the channel's mouth.
 *  → { grp, plug, at: { mouth, exit, block, side } } (stage points) */
function tap(p, { x, y, ang = 0, k = 1, plug = false }) {
  const role = 'corec'; // the steel of CD3 with an ink contour, so TAP can lead as a subject
  const grp = g(p);
  const inner = g(grp, ang ? { transform: `rotate(${ang} ${fx(x)} ${fx(y)})` } : {});
  const lw = Math.max(1.2, 0.9 * k);
  for (const sg of [-1, 1]) {
    solid(inner, rrect(x - 3 * k, y + sg * 12 * k, 34 * k, 18 * k, 6 * k), role, { size: 18 * k, line: true, lw, rot: ang });
    solid(inner, circleD(x - 25 * k, y + sg * 13 * k, 10 * k), role, { size: 20 * k, line: true, lw, rot: ang });
  }
  let plugG = null;
  if (plug) {
    plugG = g(inner);
    solid(plugG, rrect(x - 31 * k, y, 24 * k, 12 * k, 5 * k), 'hot', { size: 12 * k, line: true, lw: 1.2, rot: ang });
  }
  const R = (u, v) => {
    const a = (ang * Math.PI) / 180;
    return [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)];
  };
  return { grp, plug: plugG, at: { mouth: R(-40 * k, 0), exit: R(20 * k, 0), block: R(-46 * k, 0), side: R(-25 * k, 24 * k), R } };
}

/** ⊣ in the brake carmine (rule 10: a blocked step): a stem ending on a bar at (x, y), along ang */
function blockMark(p, { x, y, ang = 0, len = 20, bar = 16 }) {
  const grp = g(p, ang ? { transform: `rotate(${ang} ${fx(x)} ${fx(y)})` } : {});
  const c = ROLE.brake.lit;
  el('line', { x1: x - len, y1: y, x2: x, y2: y, stroke: c, 'stroke-width': 2.4, 'stroke-linecap': 'round' }, grp);
  el('line', { x1: x, y1: y - bar / 2, x2: x, y2: y + bar / 2, stroke: c, 'stroke-width': 3, 'stroke-linecap': 'round' }, grp);
  return grp;
}

/** the mutation's origin icon: three strokes crossing (hot) */
function asterisk(p, { x, y, r = 6, color = ROLE.hot.sh, w = 2 }) {
  const grp = g(p);
  for (let i = 0; i < 3; i++) {
    const a = ((i * 60 + 90) * Math.PI) / 180;
    el('line', { x1: fx(x - Math.cos(a) * r), y1: fx(y - Math.sin(a) * r), x2: fx(x + Math.cos(a) * r), y2: fx(y + Math.sin(a) * r), stroke: color, 'stroke-width': w, 'stroke-linecap': 'round' }, grp);
  }
  return grp;
}

/** the readout's origin icons: a self dot, a viral spiked hexagon, a mutated asterisk */
function originIcon(p, { kind, x, y, r = 6 }) {
  if (kind === 'self') return dot(p, x, y, r * 0.62, 'pep');
  if (kind === 'viral') {
    const grp = g(p);
    const sp = [];
    for (let i = 0; i < 6; i++) {
      const a = ((i * 60 + 30) * Math.PI) / 180;
      el('line', { x1: fx(x + Math.cos(a) * r * 0.78), y1: fx(y + Math.sin(a) * r * 0.78), x2: fx(x + Math.cos(a) * r * 1.22), y2: fx(y + Math.sin(a) * r * 1.22), stroke: ROLE.hot.sh, 'stroke-width': Math.max(1.2, r * 0.22), 'stroke-linecap': 'round' }, grp);
      sp.push(F.polar(x, y, r * 0.8, i * 60));
    }
    solid(grp, polyD(sp, true), 'hot', { size: 2 * r, e: Math.max(1, r * 0.16) });
    return grp;
  }
  return asterisk(p, { x, y, r: r * 1.05, w: Math.max(1.8, r * 0.34) });
}

/** a trimming enzyme: a grey disc with a wedge-shaped cleft opening toward ang (deg) */
function peptidase(p, { x, y, r = 8, ang = 90 }) {
  const a0 = ((ang - 28) * Math.PI) / 180, a1 = ((ang + 28) * Math.PI) / 180;
  const d = `M${fx(x)},${fx(y)}L${fx(x + Math.cos(a1) * r)},${fx(y + Math.sin(a1) * r)}A${fx(r)},${fx(r)} 0 1 1 ${fx(x + Math.cos(a0) * r)},${fx(y + Math.sin(a0) * r)}Z`;
  const grp = g(p);
  solid(grp, d, 'linker', { size: 2 * r, line: true, lw: 1 });
  return grp;
}

/** the ER in section: a rounded compartment, its membrane cased in the host's line, ribosomes on its
 *  cytosolic face (skipping the stretch round TAP) */
function erLumen(p, { x, y, w, h, host, row, tapAt, fillP = null }) {
  const t = F.tone(host, 'subject'), grp = g(p);
  const d = rrect(x + w / 2, y + h / 2, w, h, Math.min(24, h / 4));
  el('path', { d, fill: mix(t.wash, INK.paper, 0.5), class: 'fk-ground' }, fillP || grp);
  el('path', { d, fill: 'none', stroke: mix(t.line, t.wash, 0.18), 'stroke-width': 6 }, grp);
  el('path', { d, fill: 'none', stroke: mix(t.wash, INK.paper, 0.2), 'stroke-width': 1.6 }, grp);
  const rib = { lit: mix(t.line, t.nuc, 0.4), sh: t.line };
  for (let xx = x + 40; xx < x + w - 30; xx += 22) {
    if (!row && Math.abs(xx - tapAt[0]) < 40) continue;
    dot(grp, xx, y - 7, 2.2, rib);
  }
  return { grp, floor: y + h - 3 };
}

// ================================================================== CSS (scoped)
const CSS = `
[data-figure="${ID}"] .mp-scen-ctl { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem 1rem; }
[data-figure="${ID}"].is-compact .mp-scen-ctl .segmented { display: flex; width: 100%; }
[data-figure="${ID}"].is-compact .mp-scen-ctl .segmented__track { display: grid; grid-template-columns: 1fr 1fr; width: 100%; border-radius: var(--r-lg); }
[data-figure="${ID}"].is-compact .mp-scen-ctl .segmented__opt { justify-content: center; height: 2.75rem; border-radius: var(--r-md); }
[data-figure="${ID}"] .mp-scen-line { margin: var(--s-3) 0 0; max-width: var(--measure); font-family: var(--font-body); font-size: var(--text-sm); line-height: 1.55; color: var(--ink-2); }
[data-figure="${ID}"] .mp-scen-line b { font-family: var(--font-ui); font-size: var(--text-xs); font-weight: 650; letter-spacing: var(--tracking-caps); text-transform: uppercase; color: var(--accent); margin-right: 0.4em; }
[data-figure="${ID}"] .mp-scen-line[hidden] { display: none; }
[data-figure="${ID}"] .mp-named .mp-labels, [data-figure="${ID}"] .mp-named .fk-loupe-labels { opacity: 0; }
`;

// ================================================================== mount
export default async function mount(fig, ctx) {
  const { gsap } = ctx;
  if (!document.getElementById(`${ID}-style`)) document.head.append(ctx.h('style', { id: `${ID}-style`, html: CSS }));
  ctx.tag('Not to scale');
  ctx.tag('Illustrative');

  let scen = 'healthy';
  let E = null;
  let stepper = null;
  let st = null;
  const stepIdx = () => (stepper ? stepper.index : 0);

  const ORDER = [
    ['protein', 'proteasome', 'fragment', 'tcell', 'readout'],
    ['peptidase', 'fragment', 'proteasome', 'tcell', 'readout'],
    ['tap', 'plug', 'er', 'mhcER', 'fragment'],
    ['groove', 'pepA', 'pepB', 'mhcER', 'erap', 'er', 'tap', 'plug'],
    ['window', 'readout', 'mhcER', 'er'],
    ['tcell', 'tcr', 'pmhc', 'nk', 'window', 'readout', 'plug'],
  ];
  const names = F.namer(ctx, {
    chars: 40,
    order: () => ORDER[stepIdx()] || ORDER[0],
    // a pinned card takes the stage's labels away, so no leader runs under it
    onChange: (rec) => st?.root.classList.toggle('mp-named', !!rec && names.pinned),
  });
  const nameOf = (key, fill, extra = {}) => {
    const [n, gl] = NAMES[key];
    return { kind: key, name: n, gloss: typeof gl === 'function' ? () => gl(scen) : gl, fill, ...extra };
  };

  // ================================================================ drawing
  function draw(root, L) {
    const G = geom(L.name);
    const host = hostOf(scen), disp = display(scen), kA = kindA(scen), shut = scen === 'shuttered';
    const e = { G, L, host, disp, kA, shut, st: {}, lab: {} };
    const s = G.s, th = F.SYN.th * s, foot = G.mem - th / 2;
    e.foot = foot;
    const T = F.tone(host, 'subject');

    // ---- layers (bottom to top)
    const ground = g(root);
    const cyto = g(root);
    const surfL = g(root);
    const moveL = g(root);
    const cellsL = g(root);
    const readL = g(root);
    const loupeL = g(root);
    const headL = g(root);
    e.labs = g(root, { class: 'mp-labels' });

    // ---- the cell: cytoplasm below the surface membrane
    el('rect', { x: L.x0, y: G.mem, width: L.x1 - L.x0, height: G.H - G.mem + 40, fill: mix(T.wash, INK.plate, 0.3), class: 'fk-ground' }, ground);
    F.caps(headL, G.head.x, G.head.y, (G.name === 'compact' ? SCEN_SHORT : SCEN_NAME)[scen], { fill: INK.type });
    // the route: one pale lane the stations sit on, through TAP into the ER and up to the surface,
    // and over it the stretch travelled so far, a step darker (ground: names may sit on it). Its ends
    // are flat: it starts below the proteins and stops at the membrane's inner face. With TAP blocked
    // it stops at TAP's mouth.
    const erFill = g(ground);
    const laneG = g(ground, { class: 'fk-ground' });
    const cy0 = mix(T.wash, INK.plate, 0.3), pts = shut ? cutPath(G.lane.paths, G.lane.tap) : G.lane.paths;
    const attrs = { d: polyD(pts), fill: 'none', 'stroke-width': G.lane.w, 'stroke-linecap': 'butt', 'stroke-linejoin': 'round' };
    el('path', { ...attrs, stroke: mix(cy0, T.line, 0.06) }, laneG);
    const total = Math.ceil(pathLen(pts)) + 1;
    e.prog = { el: el('path', { ...attrs, stroke: mix(cy0, T.line, 0.11), 'stroke-dasharray': `${total} ${total + G.lane.w}`, 'stroke-dashoffset': total }, laneG), total, at: G.lane.at, cap: shut ? G.lane.tap : Infinity };

    // ---- the ER, with TAP in its wall
    const tapAt = [G.tap.x, G.tap.y];
    e.st.er = g(cyto);
    const erG = erLumen(e.st.er, { ...G.er, host, row: G.row, tapAt, fillP: erFill });
    e.erFloor = erG.floor;
    e.erMols = G.erXs.map((x, i) => {
      const w = g(e.st.er);
      F.mhc1(w, { x, y: erG.floor, s, dir: -1, peptide: 'none', labels: false });
      names.add(w, nameOf('mhcER', ROLE.self.text, { pad: 4 }));
      return w;
    });
    names.add(erG.grp, nameOf('er', T.text));
    // ERAP (in the ER, beside A's waiting place) and the trimmed residues' fate
    const wA = G.wait.A, halfA = ((LEN[A] - 1) * G.bead.step) / 2;
    e.erap = g(e.st.er, { opacity: 0, style: 'visibility:hidden' });
    const erapAt = [wA[0] - halfA - G.bead.step * 0.2, wA[1] - G.bead.r * 2.6];
    e.erapAt = erapAt;
    peptidase(e.erap, { x: erapAt[0], y: erapAt[1], r: G.bead.r * 2, ang: 70 });
    names.add(e.erap, nameOf('erap', INK.type, { pad: 6 }));

    // ---- virions (infected cells)
    e.st.vir = g(cyto);
    if (infected(scen)) for (const [x, y, r] of G.virions) { const v = F.virus(e.st.vir, { x, y, r, emph: 'context' }); names.add(v.grp, nameOf('virus', F.tone('virus').text)); }

    // ---- proteins and the proteasome
    e.st.prot = g(cyto);
    // its axis: ang -90 lies along x (mouth on the left), 0 along y (mouth on top)
    const PR = G.prot, L2 = 10.6 * PR.s, ax = PR.ang === 0 ? [0, 1] : [1, 0];
    e.mouth = [PR.x - ax[0] * L2, PR.y - ax[1] * L2];
    e.exit = [PR.x + ax[0] * L2, PR.y + ax[1] * L2];
    e.mouthIn = [e.mouth[0] + ax[0] * 6, e.mouth[1] + ax[1] * 6];
    const pw = g(e.st.prot, { 'data-mp': 'proteasome' });
    F.proteasome(pw, { x: PR.x, y: PR.y, s: PR.s, ang: PR.ang });
    names.add(pw, nameOf('proteasome', INK.type));
    e.proteins = G.proteins.map(([x, y, n], i) => {
      const pts = fold(0, 0, n, G.bead.step);
      const cx = pts.reduce((a, q) => a + q[0], 0) / n, cy = pts.reduce((a, q) => a + q[1], 0) / n;
      const loc = pts.map(([u, v]) => [u - cx, v - cy]);
      const viral = infected(scen) && i % 2 === 0 && i !== G.proteins.length - 1; // one self protein is left over at every layout
      const roles = loc.map((_, j) => (viral ? 'hot' : scen === 'mutated' && i === 0 && j === 7 ? 'hot' : 'pep'));
      const home = [x + cx, y + cy];
      const wrap = g(e.st.prot, { transform: `translate(${fx(home[0])} ${fx(home[1])}) scale(1)` });
      const inner = g(wrap);
      el('path', { d: polyD(loc), fill: 'none', stroke: (viral ? ROLE.hot : ROLE.pep).sh, 'stroke-width': G.bead.r * 0.7, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, inner);
      loc.forEach(([u, v], j) => dot(inner, u, v, G.bead.r, roles[j]));
      names.add(wrap, nameOf('protein', viral ? ROLE.hot.text : ROLE.pep.text, { pad: 4 }));
      return { wrap, home };
    });

    // ---- the fragments
    e.st.frag = g(cyto);
    e.st.surv = g(cyto);
    const xsOf = (n) => (i) => (i - (n - 1) / 2) * G.bead.step;
    e.frags = LEN.map((n, i) => {
      const [hx, hy, ha] = G.frags[i];
      const surv = i === A || i === B;
      const parent = surv ? e.st.surv : e.st.frag;
      let kind = 'self';
      if (i === A) kind = kA;
      else if (infected(scen) && VIRAL_FRAGS.includes(i)) kind = 'viral';
      const roles = Array.from({ length: n }, (_, j) => (kind === 'viral' ? 'hot' : kind === 'neo' && j === TRIM + 4 ? 'hot' : 'pep'));
      const shapes = i === B ? Object.assign(Array(n).fill(null), { 1: 'square' }) : null;
      const wrap = g(parent, { transform: `translate(${fx(e.exit[0])} ${fx(e.exit[1])}) rotate(${ha}) scale(0.3)`, opacity: 0, style: 'visibility:hidden' });
      const xs = xsOf(n);
      const sizes = surv ? (i === A ? [TRIM, n - TRIM] : [n]) : CUTS[i];
      const pieces = [];
      let i0 = 0;
      sizes.forEach((sz, k) => {
        const pg = g(wrap, { transform: 'translate(0 0)' });
        beadString(pg, Array.from({ length: sz }, (_, j) => i0 + j), { xs, r: G.bead.r, roles, shapes });
        pieces.push({ grp: pg, k, mid: xs(i0 + (sz - 1) / 2) });
        i0 += sz;
      });
      names.add(wrap, nameOf('fragment', kind === 'viral' ? ROLE.hot.text : ROLE.pep.text, { pad: 4, gloss: `A short piece of a protein, ${n} amino acids long (8 to 14 here).${kind === 'viral' ? ' It comes from a viral protein.' : kind === 'neo' ? ' It carries the changed residue.' : ''}` }));
      const fr = { wrap, pieces, home: [hx, hy, ha], n, kind };
      if (!surv && PEPTIDASE_ON.includes(i)) {
        const cutAt = pieces[1].mid - (pieces[1].mid - pieces[0].mid) / 2;
        const rad = (ha * Math.PI) / 180;
        const px = hx + Math.cos(rad) * cutAt + Math.sin(rad) * G.bead.r * 2.6, py = hy + Math.sin(rad) * cutAt - Math.cos(rad) * G.bead.r * 2.6;
        fr.pep = g(e.st.frag, { opacity: 0, style: 'visibility:hidden' });
        peptidase(fr.pep, { x: px, y: py, r: G.bead.r * 2.3, ang: 90 + ha });
        names.add(fr.pep, nameOf('peptidase', INK.type, { pad: 6 }));
        fr.pepAt = [px, py];
      }
      return fr;
    });

    // ---- TAP (and, shuttered, its plug and ⊣)
    e.st.tap = g(cyto);
    const tp = tap(e.st.tap, { ...G.tap, plug: shut });
    e.tapAt = tp.at;
    const tw = tp.grp;
    tw.setAttribute('data-mp', 'tap');
    names.add(tw, nameOf('tap', ROLE.rcpt.text, { pad: 6 }));
    if (shut) {
      tp.plug.setAttribute('data-mp', 'plug');
      names.add(tp.plug, nameOf('plug', ROLE.hot.text, { pad: 6 }));
      const [bx, by] = tp.at.block;
      e.block = blockMark(e.st.tap, { x: bx, y: by, ang: G.tap.ang, len: 18, bar: 16 });
      gsap.set(e.block, { autoAlpha: 0 });
    }

    // ---- the surface: membrane and the twelve molecules (the loaded one travels from the ER)
    e.st.surf = g(surfL);
    F.membrane(surfL, L.x0, L.x1, G.mem, th, F.membraneTone(host, 'context'));
    surfL.append(e.st.surf);
    const mol = (p, x, y, kind) => {
      const m = F.mhc1(p, { x, y, s, dir: -1, peptide: MHC_PEP[kind], labels: false });
      originIcon(p, { kind, x: x - 4.6 * s, y: y - 7.6 * s, r: Math.max(4, 1.15 * s) });
      return m;
    };
    e.mols = disp.map((k, i) => {
      if (!k || i === SLOT) return null;
      const w = g(e.st.surf, { opacity: 0, style: 'visibility:hidden' });
      if (i === 0) w.setAttribute('data-mp', 'window');
      if (k !== 'self') w.setAttribute('data-mp', 'window-hot');
      const m = mol(w, G.slotX(i), foot, k);
      names.add(w, nameOf('window', ROLE.self.text, { pad: 4, gloss: `A loaded molecule at the surface, holding a ${k === 'viral' ? 'viral' : k === 'neo' ? 'mutated' : 'self'} peptide${k === 'self' ? ', from one of the cell’s own proteins' : ''}, facing out.` }));
      return { w, m };
    });
    // the travelling one: drawn at its slot, moved from the ER's k0 place
    const sx = G.slotX(SLOT), ex = G.erXs[G.k0];
    e.travelFrom = `translate(${fx(ex - sx)} ${fx(erG.floor - foot)})`;
    e.travel = g(moveL, { transform: e.travelFrom, opacity: 0, style: 'visibility:hidden' });
    if (!shut) {
      e.travelM = mol(e.travel, sx, foot, kA);
      names.add(e.travel, nameOf('window', ROLE.self.text, { pad: 4, gloss: () => (stepIdx() >= 4 ? 'The loaded molecule, now at the surface, its peptide facing out.' : 'Class I with its peptide bound, ready to leave the ER.') }));
    }
    e.target = e.travelM ? e.travelM.at.top : [sx, foot - 7.8 * s];
    // the route from the ER to the surface
    e.route = g(moveL, { opacity: 0, style: 'visibility:hidden' });
    if (!shut) F.arrow(e.route, [[sx + 14, G.er.y - 6], [sx + 14, foot + 10]], { color: INK.lead, w: 1.2, head: 6 });

    // ---- the killer T cell: waiting (context) and docked (subject), one mover
    const C = G.tc;
    const dockX = shut ? G.slotX(G.tcShut) : sx;
    const pinLen = Math.max(7, C.r * 0.3), cup = Math.max(3.4, C.r * 0.13);
    const meas = g(root);
    const probe = F.tCell(meas, { x: 0, y: 0, r: C.r, kind: 'cd8', state: 'activated', polarity: 90 });
    const front = probe.edge(90)[1];
    meas.remove();
    const contactY = shut ? foot - 3 : e.target[1] - 1;
    const dockY = contactY - pinLen - cup - front;
    e.tcMove = g(cellsL, { transform: `translate(${fx(C.wait[0] - dockX)} ${fx(C.wait[1] - dockY)})`, 'data-mp': 'tcell' });
    e.tcCtx = g(e.tcMove);
    const tcw = F.tCell(e.tcCtx, { x: dockX, y: dockY, r: C.r, kind: 'cd8', state: 'activated', polarity: C.waitPol, emph: 'context' });
    for (const a of [C.waitPol - 26, C.waitPol, C.waitPol + 26]) { const [px, py, na] = tcw.edge(a); F.tcrPin(e.tcCtx, { x: px, y: py, ang: na, len: pinLen, cup }); }
    gsap.set(e.tcCtx, { autoAlpha: WAIT_A });
    e.tcSub = g(e.tcMove, { opacity: 0, style: 'visibility:hidden' });
    const tcs = F.tCell(e.tcSub, { x: dockX, y: dockY, r: C.r, kind: 'cd8', state: 'activated', polarity: 90 });
    // the receptor at the contact, and (where there is room beside the label) two more on its flanks
    for (const a of C.r >= 28 ? [26, 90, 154] : [90]) { const [px, py, na] = tcs.edge(a); F.tcrPin(e.tcSub, { x: px, y: py, ang: a === 90 ? 90 : na, len: pinLen, cup }); }
    names.add(e.tcMove, nameOf('tcell', F.tone('cd8').text));
    e.tcDock = [dockX, dockY, tcs];
    if (!shut && scen !== 'healthy') {
      e.ring = F.recognition(cellsL, { x: e.target[0], y: e.target[1] - 1, r: Math.max(8, 2.2 * s), line: 'cd8', ang: 0, gap: 3, chipR: Math.max(6, 1.25 * s) }).grp;
      gsap.set(e.ring, { autoAlpha: 0 });
    }
    // the NK cell (shuttered)
    if (shut) {
      const N = G.nk, ny = foot - N.r * 1.06 - N.dy;
      e.nkMove = g(cellsL, { transform: `translate(${N.from[0]} ${N.from[1]})`, opacity: 0, style: 'visibility:hidden', 'data-mp': 'nk' });
      const nk = F.nkCell(e.nkMove, { x: N.x, y: ny, r: N.r });
      const [cx, cy] = nk.edge(-140, Math.max(8, N.r * 0.32));
      F.chip(e.nkMove, { x: cx, y: cy, r: Math.max(7, N.r * 0.3), sign: 1, state: 'on' });
      names.add(e.nkMove, nameOf('nk', F.tone('nk').text));
      e.nk = nk;
    }

    // ---- the readout: what's in the window
    drawReadout(e, readL);
    drawTally(e, readL);

    // ---- the loupes
    drawLoupe4(e, loupeL);
    drawLoupe6(e, loupeL);

    // ---- labels, per step
    drawLabels(e);
    return e;
  }

  // ---------------------------------------------------------------- the readout
  function drawReadout(e, p) {
    const { G, disp } = e, R = G.rd;
    const grp = g(p);
    e.rd = { slots: [], pend: null, fin: null };
    F.caps(grp, R.x, R.y, 'What’s in the window', { fill: INK.type2 });
    // the name card's target: the slots and the key only
    const hit = g(grp);
    const top = R.y + 10;
    for (let i = 0; i < 12; i++) {
      const cx = R.x + (i % 6) * (R.cell + R.gap) + R.cell / 2, cy = top + Math.floor(i / 6) * (R.cell + R.gap) + R.cell / 2;
      el('path', { d: rrect(cx, cy, R.cell, R.cell, 5), fill: INK.plate, stroke: INK.frame, 'stroke-width': 1.1 }, hit);
      const k = disp[i];
      if (!k) { e.rd.slots.push(null); continue; }
      const sg = g(hit, { opacity: 0, style: 'visibility:hidden' });
      el('path', { d: rrect(cx, cy, R.cell, R.cell, 5), fill: INK.paper, stroke: ROLE.self.line, 'stroke-width': 1.1 }, sg);
      originIcon(sg, { kind: k, x: cx, y: cy, r: R.cell * 0.24 });
      e.rd.slots.push(sg);
    }
    // the key, beside the slots: it appears with the first origin icon, on the loaded molecule (step 4)
    e.rd.key = g(hit, { opacity: 0, style: 'visibility:hidden' });
    [['self', 'self'], ['viral', 'viral'], ['neo', 'mutated']].forEach(([k, w], j) => {
      const y = R.keyY + j * 18;
      originIcon(e.rd.key, { kind: k, x: R.keyX + 6, y: y - 4, r: 5.5 });
      F.text(e.rd.key, R.keyX + 17, y, w, 'fk-gloss', { fill: INK.type2 });
    });
    // under the slots, their status line: when they fill (before step 5), then the count and what
    // it means; what the twelve stand for, in every step
    const pend = g(grp);
    F.lines(pend, R.cx, R.cy, COUNT.pending, 'fk-gloss', { fill: INK.type2 });
    e.rd.pend = pend;
    e.rd.fin = g(grp);
    F.text(e.rd.fin, R.cx, R.cy, COUNT[scen][0], 'fk-name', { fill: scen === 'virus' || scen === 'mutated' ? ROLE.hot.text : INK.type });
    if (COUNT[scen][1]) F.text(e.rd.fin, R.cx, R.cy + 17, COUNT[scen][1], 'fk-gloss', { fill: INK.type2 });
    gsap.set(e.rd.fin, { autoAlpha: 0 });
    // in the labels' layer, so a pinned name card never sits on it
    F.lines(e.labs, R.ix, R.iy, R.chars ? F.wrap(ILLUS, R.chars) : [ILLUS], 'fk-note', { fill: INK.type3 });
    names.add(hit, nameOf('readout', INK.type));
    // the mutated scenario's note on what the window would really hold, once it is read (step 6)
    e.neo = g(p, { opacity: 0, style: 'visibility:hidden' });
    if (scen === 'mutated') F.lines(e.neo, G.neo.x, G.neo.y, F.wrap(NEO_NOTE, G.neo.chars), 'fk-note', { fill: INK.type3 });
  }

  // ---------------------------------------------------------------- the tally (rule 18)
  function drawTally(e, p) {
    const { G } = e, Tg = G.tally;
    e.tally = { grp: g(p, { opacity: 0, style: 'visibility:hidden' }), shown: [], real: [] };
    const grp = e.tally.grp;
    F.caps(grp, Tg.x, Tg.capsY, 'Fragments in this picture', { fill: INK.type2 });
    // one kit tally per count the steps reach, cross-faded (a seek never runs callbacks)
    e.tally.T = {};
    for (const n of [10, 2, 1, 0]) {
      const tg = g(grp);
      F.tally(tg, { x: Tg.x, y: Tg.y, groups: [{ n, role: 'pep' }, { n: 10 - n, role: 'empty' }], cols: 10, cell: Tg.cell, gap: Tg.gap, shape: 'dot' });
      e.tally.T[n] = tg;
    }
    const shownSet = e.shut ? SHOWN_SHUT : SHOWN;
    for (let k = 1; k <= 4; k++) {
      const t = F.text(grp, Tg.x, Tg.shownY, shownSet[k], 'fk-name', { fill: INK.type });
      gsap.set(t, { autoAlpha: 0 });
      e.tally.shown[k] = t;
    }
    const realLines = (str) => {
      const b = g(grp, { opacity: 0, style: 'visibility:hidden' });
      F.lines(b, Tg.x, Tg.realY, Tg.chars ? F.wrap(str, Tg.chars) : [str], 'fk-gloss', { fill: INK.type2 });
      return b;
    };
    e.tally.real[0] = realLines(REAL);
    e.tally.real[1] = e.shut ? realLines(REAL_SHUT) : e.tally.real[0];
  }

  /** a loupe; in a column layout its source is straight above or below it, so one line joins the
   *  source ring to the rim instead of the two tangents, which would cross the ER's labels */
  function loupeAt(p, P, src, sr, layout) {
    const lp = F.loupe(p, { cx: P.cx, cy: P.cy, r: P.r, from: { x: src[0], y: src[1], r: sr }, connector: !P.line, layout });
    if (P.line) {
      const dx = P.cx - src[0], dy = P.cy - src[1], d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d;
      el('line', { x1: fx(src[0] + ux * sr), y1: fx(src[1] + uy * sr), x2: fx(P.cx - ux * P.r), y2: fx(P.cy - uy * P.r), stroke: INK.lead, 'stroke-width': 1, opacity: 0.7 }, lp.grp);
    }
    return lp;
  }

  // ---------------------------------------------------------------- loupe 4: the groove from above
  function drawLoupe4(e, p) {
    const { G } = e, P = (e.shut && G.lp4s) || G.lp4, u = P.u, gy = P.gy;
    const src = [G.erXs[G.k0], e.erFloor - 7.35 * G.s];
    const lp = loupeAt(p, P, src, Math.max(12, 3.6 * G.s), G.name);
    e.lp4 = { lp, grp: lp.grp };
    gsap.set(lp.grp, { autoAlpha: 0 });
    const I = lp.inner;
    const gt = F.grooveTop(g(I), { x: 0, y: gy, u, pockets: ['round', 'round'], ridge: ['TS', 'ST'] });
    gt.body.parentNode.setAttribute('data-mp', 'groove');
    names.add(gt.body.parentNode, nameOf('groove', ROLE.self.text));
    e.lp4.gt = gt;
    if (e.shut) {
      F.label(lp.labels, { x: P.cx, y: P.cy - 0.62 * P.r, anchor: 'middle', name: 'No peptide arrives', gloss: ['TAP is blocked, so the', 'groove stays empty'], fill: ROLE.self.text, to: null });
      return;
    }
    const roleA = ROLE_OF[e.kA], faceA = e.kA === 'viral' ? 'TST' : e.kA === 'neo' ? 'MTM' : 'MMM';
    // the poses, about the groove's residue 5
    const lane = -2.7 * u;
    e.lp4.pose = {
      in: `translate(0 ${fx(gy + lane)}) rotate(0) scale(1)`,
      seat: `translate(0 ${fx(gy)}) rotate(0) scale(1)`,
      askew: `translate(${fx(0.2 * u)} ${fx(gy - 0.24 * u)}) rotate(-3) scale(1.05)`,
      out: `translate(${fx(1.4 * u)} ${fx(gy + lane - 0.2 * u)}) rotate(-5) scale(0.92)`,
    };
    // B: square anchor at residue 2
    e.lp4.B = g(I, { transform: e.lp4.pose.in, opacity: 0, style: 'visibility:hidden' });
    const pB = g(e.lp4.B);
    const tB = F.peptideTop(pB, { u, anchors: ['square', 'circle'], face: 'MMM', role: 'pep' });
    tB.shades.forEach((sh) => sh.setAttribute('opacity', 0));
    names.add(pB, nameOf('pepB', ROLE.pep.text));
    e.lp4.noB = F.verdictMark(e.lp4.B, { x: -3 * u, y: -0.95 * u, kind: 'no', s: Math.max(12, 0.55 * u), color: INK.type, w: 2 });
    gsap.set(e.lp4.noB, { autoAlpha: 0 });
    // A: circle anchors, nine residues
    e.lp4.A = g(I, { transform: e.lp4.pose.in, opacity: 0, style: 'visibility:hidden' });
    const pA = g(e.lp4.A);
    const tA = F.peptideTop(pA, { u, anchors: ['circle', 'circle'], face: faceA, role: roleA });
    if (e.kA === 'neo') solid(pA, circleD(0, 0, 0.27 * u * F.FACE_SIZE.T), 'hot', { size: 0.6 * u, e: Math.max(1, 0.07 * u) });
    e.lp4.shadesA = tA.shades;
    tA.shades.forEach((sh) => gsap.set(sh, { autoAlpha: 0 }));
    names.add(pA, nameOf('pepA', ROLE_OF[e.kA] === 'hot' ? ROLE.hot.text : ROLE.pep.text, { gloss: `Nine residues; its circle anchors (residues 2 and 9) sit down in the round pockets.${e.kA === 'viral' ? ' A viral peptide.' : e.kA === 'neo' ? ' The changed residue is vermilion.' : ''}` }));
    // the outcome marks and the ruler
    e.lp4.yes = g(I, { opacity: 0, style: 'visibility:hidden' });
    F.verdictMark(e.lp4.yes, { x: 5.95 * u, y: gy, kind: 'yes', s: Math.max(13, 0.6 * u), color: INK.type, w: 2 });
    e.lp4.ruler = g(lp.labels, { opacity: 0, style: 'visibility:hidden' });
    const ry = gy + 1.75 * u;
    const [rx0, ryy] = lp.map(-4 * u, ry), [rx1] = lp.map(4 * u, ry);
    el('path', { d: `M${fx(rx0)},${fx(ryy - 6)}V${fx(ryy)}H${fx(rx1)}V${fx(ryy - 6)}`, fill: 'none', stroke: INK.lead, 'stroke-width': 1.2 }, e.lp4.ruler);
    F.caps(e.lp4.ruler, (rx0 + rx1) / 2, ryy + 16, '9 amino acids', { anchor: 'middle', fill: INK.type2 });
    // labels centred in the loupe, above and below the groove, clear of its rim
    const fillA = ROLE_OF[e.kA] === 'hot' ? ROLE.hot.text : ROLE.pep.text;
    const bAt = lp.map(-1.6 * u, gy + lane - 0.4 * u);
    const cmp4 = G.name === 'compact';
    e.lp4.labB = F.label(lp.labels, { x: P.cx, y: P.cy - (cmp4 ? 0.7 : 0.64) * P.r, anchor: 'middle', name: cmp4 ? 'Square anchor' : 'Square anchor, round pocket', gloss: [cmp4 ? 'doesn’t fit: released' : 'released; the next one tries'], fill: INK.type, to: bAt }).grp;
    e.lp4.labA = F.label(lp.labels, { x: P.cx, y: P.cy + (cmp4 ? 0.62 : 0.66) * P.r, anchor: 'middle', name: 'Both anchors fit', gloss: ['it stays bound'], fill: fillA, to: null }).grp;
    gsap.set([e.lp4.labA, e.lp4.labB], { autoAlpha: 0 });
  }

  // ---------------------------------------------------------------- loupe 6: the contact at nm scale
  function drawLoupe6(e, p) {
    const { G } = e;
    if (e.shut) return;
    const P = G.lp6, s = P.s, sb = F.synapseBands(s);
    const lp = loupeAt(p, P, [e.target[0], e.target[1] - 1], Math.max(12, 3.4 * G.s), G.name);
    e.lp6 = { lp, grp: lp.grp };
    gsap.set(lp.grp, { autoAlpha: 0 });
    const I = lp.inner, R = P.r;
    F.membrane(I, -R, R, sb.yT, sb.th, F.membraneTone('cd8'));
    F.membrane(I, -R, R, sb.yB, sb.th, F.membraneTone(e.host));
    const tw = g(I, { 'data-mp': 'tcr' });
    const tc = F.tcr(tw, { x: 0, y: sb.yTf, s, dir: 1, labels: false, lift: LIFT0 });
    names.add(tw, nameOf('tcr', ROLE.ink.text));
    // the receptor comes down by attribute tweens of its outer part and its two stalks (seeks run no callbacks)
    const kids = [...tc.grp.children], oi = kids.indexOf(tc.outer);
    e.lp6.tcr = { outer: tc.outer, stalks: kids.slice(oi - 2, oi), y: sb.yTf, s };
    e.lp6.liftTo = scen === 'healthy' ? 1.6 : 0;
    const mw = g(I);
    const m = F.mhc1(mw, { x: 0, y: sb.yBf, s, dir: -1, peptide: MHC_PEP[e.kA], labels: false });
    names.add(mw, nameOf('pmhc', ROLE.self.text, { gloss: `Class I holding its peptide: ${e.kA === 'viral' ? 'a viral one' : e.kA === 'neo' ? 'the neoantigen, its changed residue raised' : 'a self peptide'}. What the receptor reads.` }));
    // clone keys (rule 13): the receptor's shape, and the same shape by the peptide it fits
    const key = e.kA === 'viral' ? 'triangle' : e.kA === 'neo' ? 'diamond' : 'star';
    const kx = 4.4 * s;
    F.solid(I, F.shapeD(key, kx, sb.yTf + 5.2 * s, 0.75 * s), 'gold', { size: 1.5 * s, line: true, lw: 1.1 });
    if (scen !== 'healthy') F.solid(I, F.shapeD(key, kx + 0.4 * s, m.at.top[1] + 1.4 * s, 0.75 * s), 'gold', { size: 1.5 * s, line: true, lw: 1.1 });
    if (scen !== 'healthy') {
      e.lp6.ring = F.recognition(I, { x: m.at.top[0], y: m.at.top[1] - 0.6 * s, r: 2.6 * s, ang: -32, chipR: 1.3 * s }).grp;
      gsap.set(e.lp6.ring, { autoAlpha: 0 });
    }
    const cmp = G.name === 'compact';
    const pepName = { self: 'Self peptide', viral: 'Viral peptide', neo: 'Neoantigen' }[e.kA];
    const pepGloss = { self: ['on class I'], viral: ['on class I'], neo: ['one changed residue'] }[e.kA];
    const fit = scen === 'healthy' ? ['Receptor doesn’t fit', ['held off: no signal']] : ['Receptor fits', ['and holds']];
    const tAt = lp.map(-2.6 * s, sb.yTf + 7.4 * s), pAt = lp.map(-3.1 * s, sb.yBf - 7.35 * s);
    if (G.row) {
      // beside the loupe, on its left, clear of the stations: the cleft inside is too narrow for a name
      e.lp6.labT = F.label(lp.labels, { ...P.labT, anchor: 'end', name: fit[0], gloss: fit[1], fill: F.tone('cd8').text, to: tAt }).grp;
      e.lp6.labP = F.label(lp.labels, { ...P.labP, anchor: 'end', name: pepName, gloss: pepGloss, fill: e.kA === 'self' ? ROLE.pep.text : ROLE.hot.text, to: pAt }).grp;
    } else {
      // in the cleft, left of the receptor (names only on a phone)
      const lx = P.cx - R + (cmp ? 10 : 22);
      const nT = scen === 'healthy' ? 'Doesn’t fit' : fit[0];
      e.lp6.labT = F.label(lp.labels, { x: lx, y: P.cy - 0.3 * sb.yB - (cmp ? 0 : 12), name: nT, gloss: cmp ? [] : fit[1], fill: F.tone('cd8').text, to: tAt }).grp;
      e.lp6.labP = F.label(lp.labels, { x: lx, y: P.cy + 0.42 * sb.yB, name: pepName, gloss: cmp ? [] : pepGloss, fill: e.kA === 'self' ? ROLE.pep.text : ROLE.hot.text, to: pAt }).grp;
    }
    gsap.set([e.lp6.labT, e.lp6.labP], { autoAlpha: 0 });
  }

  // ---------------------------------------------------------------- labels at cell scale
  function drawLabels(e) {
    const { G } = e, Lb = G.lab, p = e.labs, s = G.s;
    const lab = (key, o) => { const l = F.label(p, { ...Lb[key], ...o }); gsap.set(l.grp, { autoAlpha: 0 }); e.lab[key] = l.grp; return l; };
    const cmp = G.name === 'compact';
    // each part's name where the eye is, with a few words on what it does; more on demand
    const col = !G.row; // stacked layouts take the shorter glosses
    lab('proteins', { name: 'Proteins', gloss: cmp ? [] : [infected(scen) ? 'the cell’s and the virus’s' : 'worn out, surplus or faulty'], fill: ROLE.pep.text });
    lab('proteasome', { name: 'Proteasome', gloss: [cmp ? 'cuts proteins' : 'cuts proteins into fragments'], fill: INK.type });
    const f3 = e.frags[col ? A : 0], fEnd = f3.home[0] + ((f3.n - 1) / 2) * G.bead.step;
    lab('fragments', { name: 'Fragments', gloss: [col ? 'varied, 8–14 here' : 'of varied length, 8 to 14 here'], fill: ROLE.pep.text, to: col ? [f3.home[0] + 20, f3.home[1] - G.bead.r - 1] : [fEnd + G.bead.r + 1, f3.home[1] + Math.sin((f3.home[2] * Math.PI) / 180) * (fEnd - f3.home[0])] });
    const pp = e.frags[PEPTIDASE_ON[G.row ? 1 : 2]].pepAt || [0, 0];
    lab('peptidase', { name: 'Peptidases', gloss: col ? ['cut most into amino acids'] : ['cut most into amino acids,', 'which are recycled'], fill: INK.type, to: [pp[0], pp[1] + G.bead.r * 2] });
    const fa = e.frags[A].home;
    const fb = e.frags[B].home, endOf = (h, n) => [h[0] + ((n - 1) / 2) * G.bead.step * Math.cos((h[2] * Math.PI) / 180) + G.bead.r + 1, h[1] + ((n - 1) / 2) * G.bead.step * Math.sin((h[2] * Math.PI) / 180)];
    lab('survivors', { name: 'Survivors', gloss: ['on to TAP'], fill: ROLE.pep.text, to: [endOf(fa, LEN[A]), endOf(fb, LEN[B])] });
    // TAP's flank on the label's side (stacked layouts: the ER's wall runs across; tapSide -1 its right)
    const ts = G.row ? e.tapAt.side : e.tapAt.R(-25 * G.tap.k, (G.tapSide ?? -1) * 24 * G.tap.k);
    lab('tap', { name: 'TAP', gloss: col ? ['pumps fragments in'] : ['pumps fragments', 'into the ER'], fill: ROLE.rcpt.text, to: [ts[0], ts[1]] });
    lab('er', { name: 'ER', gloss: cmp ? ['class I is', 'loaded here'] : ['where class I is loaded'], fill: F.tone(e.host).text, to: null });
    if (e.shut) {
      // desktop: the plug, from below; stacked: TAP's mouth, from the left, under the pile
      const k = G.tap.k;
      const pl = G.row ? e.tapAt.R(-31 * k, 8 * k) : e.tapAt.R(-31 * k, 6 * k);
      lab('blocked', G.row ? { name: 'TAP blocked: fragments can’t enter', gloss: ['a viral protein plugs it'], fill: ROLE.brake.text, to: pl } : { name: 'TAP blocked', gloss: ['fragments can’t enter;', 'a viral protein plugs it'], fill: ROLE.brake.text, to: pl });
      const m1 = G.erXs[3]; // right of the loupe's connector
      lab('empty', cmp ? { name: 'Empty class I', gloss: ['stays in the ER'], fill: ROLE.self.text, to: [G.erXs[3] - 2.6 * s, e.erFloor - 7.4 * s] } : { name: 'Empty class I stays inside', gloss: ['with no peptide to carry,', 'it is held in the ER'], fill: ROLE.self.text, to: [m1 + 2.6 * s, e.erFloor - 6.6 * s] });
    } else {
      const mw = G.erXs[G.waitIdx ?? 1];
      lab('wait', { name: 'Empty class I', gloss: [cmp ? 'groove open' : 'waits with its groove open'], fill: ROLE.self.text, to: [mw - 1.2 * s, e.erFloor - 8 * s] });
      lab('erap', { name: 'ERAP', gloss: ['trims one too long'], fill: INK.type, to: [e.erapAt[0] + G.bead.r * 1.6, e.erapAt[1]] });
    }
    if (!e.shut) {
      const w = G.slotX(G.name === 'desktop' ? 5 : 2);
      lab('window', { name: 'Shop window', gloss: [cmp ? 'class I, peptide out' : 'class I, peptide facing out'], fill: ROLE.self.text, to: [w, e.foot - 8.6 * s] });
    } else {
      lab('none', G.row ? { name: 'Almost no MHC class I reaches the surface', gloss: [], fill: INK.type, to: null } : { name: 'Almost no MHC class I', gloss: ['reaches the surface'], fill: INK.type, to: null });
    }
    // step 6
    const [dx, dy, tcs] = e.tcDock;
    const tcSide = (k) => { const q = tcs.edge(Lb[k].x > dx ? -25 : 205, 2); return [q[0], q[1]]; };
    if (e.shut) {
      lab('tcellShut', { name: 'Killer T cell', gloss: cmp ? ['nothing to', 'recognize'] : ['nothing to recognize'], fill: F.tone('cd8').text, to: tcSide('tcellShut') });
      const ne = e.nk.edge(-90, 2);
      lab('nk', { name: 'NK cell', gloss: ['missing self', '(Chapter 2)'], fill: F.tone('nk').text, to: null });
      e.nkTo = ne;
    } else {
      const gl = scen === 'healthy' ? (cmp ? ['activated;', 'nothing to report'] : ['Nothing to report.']) : cmp ? ['activated;', 'specific for this', 'one peptide'] : ['specific for this one peptide'];
      lab('tcell', { name: cmp ? 'Killer T cell' : 'Activated killer T cell', gloss: gl, fill: F.tone('cd8').text, to: tcSide('tcell') });
    }
    if (scen === 'virus') {
      const x2 = G.slotX(VIRAL2);
      lab('viral2', cmp ? { name: 'Another viral', gloss: ['peptide, read by a', 'different clone'], fill: ROLE.hot.text, to: [x2, e.foot - 8.2 * s] } : { name: 'Another viral peptide', gloss: ['read by a different clone'], fill: ROLE.hot.text, to: [x2, e.foot - 8.2 * s] });
    }
  }

  // ================================================================ the steps
  const stationsFor = (i, shut, row) => {
    // the step's station is the subject; along the route, stations passed stay context (pale,
    // legible) and stations ahead are faint. Once the loaded molecule has left for the surface
    // (steps 5 and 6), the cell's interior recedes to faint behind the display it produced.
    let S = [
      { prot: 'S', frag: 'S', tap: 'F', er: 'F', surf: 'F', vir: 'C' },
      { prot: 'C', frag: 'S', tap: 'F', er: 'F', surf: 'F', vir: 'C' },
      { prot: 'C', frag: 'C', tap: 'S', er: 'C', surf: 'F', vir: 'F' },
      { prot: 'C', frag: 'C', tap: 'C', er: 'S', surf: 'F', vir: 'F' },
      { prot: 'F', frag: 'F', tap: 'F', er: 'C', surf: 'S', vir: 'F' },
      { prot: 'F', frag: 'F', tap: 'F', er: 'F', surf: 'C', vir: 'F' },
    ][i];
    // shuttered: from step 3 on, the blocked TAP with its plug and ⊣ stays the subject (the pile in
    // front of it stays at full strength too)
    if (shut && i >= 2) S = { ...S, tap: 'S' };
    // in a column layout a loupe covers the cytosol's line at steps 4 and 6: what lies under it goes
    if (!row && (i === 3 || (i === 5 && !shut))) S = { ...S, prot: 'O', frag: 'O', vir: 'O' };
    return S;
  };
  const fragPose = (x, y, a, k = 1) => `translate(${fx(x)} ${fx(y)}) rotate(${fx(a)}) scale(${k})`;

  function reset() {
    if (!E) return;
    names.hide();
    const e = E;
    for (const [k, v] of Object.entries({ prot: 'C', frag: 'C', tap: 'C', er: 'C', surf: 'C', vir: 'C' })) gsap.set(e.st[k], { autoAlpha: EM[v] });
    gsap.set(e.st.surv, { autoAlpha: 1 });
    gsap.set(e.prog.el, { attr: { 'stroke-dashoffset': e.prog.total } });
    e.proteins.forEach((q) => gsap.set(q.wrap, { attr: { transform: `translate(${fx(q.home[0])} ${fx(q.home[1])}) scale(1)` }, autoAlpha: 1 }));
    e.frags.forEach((f) => {
      gsap.set(f.wrap, { attr: { transform: fragPose(e.exit[0], e.exit[1], f.home[2], 0.3) }, autoAlpha: 0 });
      f.pieces.forEach((pc) => gsap.set(pc.grp, { attr: { transform: 'translate(0 0)' }, autoAlpha: 1 }));
      if (f.pep) gsap.set(f.pep, { autoAlpha: 0 });
    });
    gsap.set(e.erap, { autoAlpha: 0 });
    if (e.block) gsap.set(e.block, { autoAlpha: 0 });
    e.erMols.forEach((m) => gsap.set(m, { autoAlpha: 1 }));
    gsap.set(e.travel, { attr: { transform: e.travelFrom }, autoAlpha: 0 });
    gsap.set(e.route, { autoAlpha: 0 });
    e.mols.forEach((m) => m && gsap.set(m.w, { autoAlpha: 0 }));
    e.rd.slots.forEach((sg) => sg && gsap.set(sg, { autoAlpha: 0 }));
    gsap.set(e.rd.pend, { autoAlpha: 1 });
    gsap.set(e.rd.fin, { autoAlpha: 0 });
    gsap.set(e.rd.key, { autoAlpha: 0 });
    gsap.set(e.neo, { autoAlpha: 0 });
    gsap.set(e.tally.grp, { autoAlpha: 0 });
    for (const [n, tg] of Object.entries(e.tally.T)) gsap.set(tg, { autoAlpha: +n === 10 ? 1 : 0 });
    e.tally.shown.forEach((t) => t && gsap.set(t, { autoAlpha: 0 }));
    gsap.set(e.tally.real, { autoAlpha: 0 });
    gsap.set(e.lp4.grp, { autoAlpha: 0 });
    if (e.lp4.A) {
      gsap.set([e.lp4.A, e.lp4.B], { attr: { transform: e.lp4.pose.in }, autoAlpha: 0 });
      gsap.set([e.lp4.noB, e.lp4.yes, e.lp4.ruler, e.lp4.labA, e.lp4.labB, ...e.lp4.shadesA], { autoAlpha: 0 });
    }
    if (e.lp6) {
      gsap.set(e.lp6.grp, { autoAlpha: 0 });
      liftSet(e.lp6.tcr, LIFT0);
      if (e.lp6.ring) gsap.set(e.lp6.ring, { autoAlpha: 0 });
      gsap.set([e.lp6.labT, e.lp6.labP], { autoAlpha: 0 });
    }
    const C = e.G.tc;
    gsap.set(e.tcMove, { attr: { transform: `translate(${fx(C.wait[0] - e.tcDock[0])} ${fx(C.wait[1] - e.tcDock[1])})` } });
    gsap.set(e.tcCtx, { autoAlpha: WAIT_A });
    gsap.set(e.tcSub, { autoAlpha: 0 });
    if (e.ring) gsap.set(e.ring, { autoAlpha: 0 });
    if (e.nkMove) gsap.set(e.nkMove, { attr: { transform: `translate(${e.G.nk.from[0]} ${e.G.nk.from[1]})` }, autoAlpha: 0 });
    Object.values(e.lab).forEach((l) => gsap.set(l, { autoAlpha: 0 }));
  }

  const fade = (tl, el2, v, at, dur = 0.45) => F.fade(tl, el2, v, at, dur);
  const liftAttrs = (T, n) => ({ outer: `translate(0,${fx(-n * T.s)})`, y2: fx(T.y + (0.7 - n) * T.s) });
  function liftSet(T, n) {
    const a = liftAttrs(T, n);
    gsap.set(T.outer, { attr: { transform: a.outer } });
    gsap.set(T.stalks, { attr: { y2: a.y2 } });
  }
  function liftTween(tl, T, n, at) {
    const a = liftAttrs(T, n);
    tl.to(T.outer, { attr: { transform: a.outer }, duration: 0.9, ease: MOVE }, at);
    tl.to(T.stalks, { attr: { y2: a.y2 }, duration: 0.9, ease: MOVE }, at);
  }
  const move = (tl, el2, tr, at, dur = 0.9, ease = MOVE) => tl.to(el2, { attr: { transform: tr }, duration: dur, ease }, at);
  const tallyTo = (tl, n, at) => { for (const [k, tg] of Object.entries(E.tally.T)) fade(tl, tg, +k === n ? 1 : 0, at, 0.4); };
  const stations = (tl, i, at = 0) => {
    const S = stationsFor(i, E.shut, E.G.row);
    for (const [k, v] of Object.entries(S)) fade(tl, E.st[k], EM[v], at, 0.5);
    // the route darkens up to this step's station (shuttered: it stops at the blocked TAP)
    const P = E.prog;
    tl.to(P.el, { attr: { 'stroke-dashoffset': P.total - Math.min(P.at[i], P.cap) }, duration: 0.9, ease: MOVE }, at);
  };
  const labelsOff = (tl, keys, at = 0) => keys.forEach((k) => E.lab[k] && fade(tl, E.lab[k], 0, at, 0.3));
  const labelsOn = (tl, keys, at) => keys.forEach((k) => E.lab[k] && fade(tl, E.lab[k], 1, at, 0.4));

  function enterStep(tl, i) {
    const e = E, G = e.G;
    stations(tl, i);
    if (i === 0) {
      // two proteins go into the proteasome; ten fragments come out
      [0, 1].forEach((k) => {
        const q = e.proteins[k];
        tl.fromTo(q.wrap, { attr: { transform: `translate(${fx(q.home[0])} ${fx(q.home[1])}) scale(1)` } }, { attr: { transform: `translate(${fx(e.mouthIn[0])} ${fx(e.mouthIn[1])}) scale(0.35)` }, duration: 1.1, ease: MOVE }, 0.1 + k * 0.5);
        fade(tl, q.wrap, 0, 0.9 + k * 0.5, 0.3);
      });
      e.frags.forEach((f, k) => {
        tl.fromTo(f.wrap, { attr: { transform: fragPose(e.exit[0], e.exit[1], f.home[2], 0.3) } }, { attr: { transform: fragPose(f.home[0], f.home[1], f.home[2], 1) }, duration: 1, ease: MOVE }, 1.3 + k * 0.08);
        fade(tl, f.wrap, 1, 1.3 + k * 0.08, 0.35);
      });
      labelsOn(tl, ['proteins', 'proteasome'], 0.2);
      labelsOn(tl, ['fragments'], 2.2);
      return;
    }
    if (i === 1) {
      labelsOff(tl, ['proteins', 'proteasome', 'fragments']);
      // eight are cut into pieces of one to three residues and fade; two survive
      e.frags.forEach((f, k) => {
        if (k === A || k === B) return;
        f.pieces.forEach((pc, j) => tl.to(pc.grp, { attr: { transform: `translate(${fx((j - (f.pieces.length - 1) / 2) * 3.2)} ${fx(j % 2 ? 3 : -3)})` }, duration: 0.8, ease: MOVE }, 0.4 + (k % 4) * 0.1));
        fade(tl, f.wrap, 0.4, 0.9 + (k % 4) * 0.1, 0.5);
        if (f.pep) fade(tl, f.pep, 1, 0.2 + (k % 3) * 0.1, 0.4);
      });
      fade(tl, e.tally.grp, 1, 0.6, 0.4);
      tallyTo(tl, 2, 1.0);
      fade(tl, e.tally.shown[1], 1, 1.4, 0.4);
      fade(tl, e.tally.real[0], 1, 1.6, 0.4);
      labelsOn(tl, ['peptidase'], 0.6);
      labelsOn(tl, ['survivors'], 1.4);
      return;
    }
    if (i === 2) {
      labelsOff(tl, ['peptidase', 'survivors']);
      // the cut pieces are recycled; the survivors go to TAP
      e.frags.forEach((f, k) => { if (k !== A && k !== B) { fade(tl, f.wrap, 0, 0.1, 0.5); if (f.pep) fade(tl, f.pep, 0, 0.1, 0.4); } });
      const ang = G.tap.ang, [mx, my] = e.tapAt.mouth, [xx, xy] = e.tapAt.exit;
      const along = (pt, d) => [pt[0] - Math.cos((ang * Math.PI) / 180) * d, pt[1] - Math.sin((ang * Math.PI) / 180) * d];
      [A, B].forEach((idx, k) => {
        const f = e.frags[idx], half = ((f.n - 1) / 2) * G.bead.step;
        const t0 = 0.4 + k * 1.0;
        if (e.shut) {
          const [px, py, pa] = G.pile[idx === A ? 'A' : 'B'];
          tl.to(f.wrap, { attr: { transform: fragPose(px, py, pa, 1) }, duration: 1.1, ease: MOVE }, t0);
          return;
        }
        const m0 = along([mx, my], half + 4);
        tl.to(f.wrap, { attr: { transform: fragPose(m0[0], m0[1], ang, 0.9) }, duration: 1.0, ease: MOVE }, t0);
        const x0 = along([xx, xy], -half - 6);
        tl.to(f.wrap, { attr: { transform: fragPose(x0[0], x0[1], ang, 0.9) }, duration: 0.7, ease: MOVE }, t0 + 1.0);
        const [wx, wy, wa] = G.wait[idx === A ? 'A' : 'B'];
        tl.to(f.wrap, { attr: { transform: fragPose(wx, wy, wa, 1) }, duration: 0.9, ease: MOVE }, t0 + 1.7);
      });
      fade(tl, e.tally.shown[1], 0, 0.2, 0.3);
      fade(tl, e.tally.shown[2], 1, e.shut ? 1.6 : 3.0, 0.4);
      if (e.shut) {
        tallyTo(tl, 0, 1.6);
        fade(tl, e.tally.real[0], 0, 1.4, 0.3);
        fade(tl, e.tally.real[1], 1, 1.7, 0.4);
        fade(tl, e.block, 1, 1.5, 0.4);
        labelsOn(tl, ['blocked'], 1.6);
      } else {
        labelsOn(tl, ['tap'], 0.4);
        labelsOn(tl, ['er', 'wait'], 4.0);
      }
      return;
    }
    if (i === 3) {
      labelsOff(tl, ['tap', 'blocked', 'wait']);
      fade(tl, e.lp4.grp, 1, 0.1, 0.5);
      fade(tl, e.tally.shown[2], 0, 0.2, 0.3);
      if (e.shut) {
        labelsOn(tl, ['er', 'empty'], 0.4);
        fade(tl, e.tally.shown[3], 1, 0.6, 0.4);
        return;
      }
      const P = e.lp4.pose;
      const fA = e.frags[A], fB = e.frags[B];
      const m0x = G.erXs[G.k0], gyy = e.erFloor - 7.35 * G.s;
      const k = (9 * 0.73 * G.s) / (9 * G.bead.step);   // a fragment shrinks to the groove's size at cell scale
      // ERAP trims A's first two residues
      fade(tl, e.erap, 1, 0.2, 0.4);
      labelsOn(tl, ['erap'], 0.3);
      tl.to(fA.pieces[0].grp, { attr: { transform: `translate(${fx(-G.bead.step * 1.4)} ${fx(G.bead.r * 3)})` }, duration: 0.7, ease: MOVE }, 0.6);
      fade(tl, fA.pieces[0].grp, 0, 1.0, 0.4);
      // B tries the groove: it does not seat and is released
      tl.to(fB.wrap, { attr: { transform: fragPose(m0x, gyy - 2, 0, k * 1.15) }, duration: 0.9, ease: MOVE }, 0.8);
      fade(tl, e.lp4.B, 1, 0.8, 0.3);
      tl.to(e.lp4.B, { attr: { transform: P.askew }, duration: 0.7, ease: MOVE }, 1.0);
      fade(tl, e.lp4.noB, 1, 1.7, 0.3);
      tl.to(fB.wrap, { attr: { transform: fragPose(m0x + 26, gyy - 40, -10, k * 1.4) }, duration: 0.8, ease: MOVE }, 2.2);
      fade(tl, fB.wrap, 0, 2.6, 0.5);
      tl.to(e.lp4.B, { attr: { transform: P.out }, duration: 0.8, ease: MOVE }, 2.2);
      fade(tl, e.lp4.B, 0.42, 2.4, 0.6);
      fade(tl, e.lp4.labB, 1, 2.7, 0.4);
      // A tries it: both anchors seat; it stays
      tl.to(fA.wrap, { attr: { transform: fragPose(m0x + G.bead.step * TRIM * k * 0.5, gyy, 0, k) }, duration: 0.9, ease: MOVE }, 2.8);
      fade(tl, fA.wrap, 0, 3.6, 0.3);
      fade(tl, e.travel, 1, 3.5, 0.4);
      fade(tl, e.rd.key, 1, 3.6, 0.4);
      fade(tl, e.erMols[G.k0], 0, 3.6, 0.3);
      fade(tl, e.lp4.A, 1, 2.9, 0.3);
      tl.to(e.lp4.A, { attr: { transform: P.seat }, duration: 0.7, ease: MOVE }, 3.0);
      fade(tl, e.lp4.shadesA, 1, 3.6, 0.3);
      fade(tl, e.lp4.yes, 1, 3.7, 0.3);
      fade(tl, e.lp4.ruler, 1, 3.8, 0.4);
      fade(tl, e.lp4.labA, 1, 3.8, 0.4);
      tallyTo(tl, 1, 3.6);
      fade(tl, e.tally.shown[3], 1, 3.9, 0.4);
      return;
    }
    if (i === 4) {
      labelsOff(tl, ['er', 'erap', 'empty']);
      fade(tl, e.lp4.grp, 0, 0, 0.4);
      fade(tl, e.erap, 0, 0, 0.3);
      fade(tl, e.tally.shown[3], 0, 0.2, 0.3);
      if (e.shut) {
        labelsOn(tl, ['none'], 0.4);
        fade(tl, e.rd.pend, 0, 0.6, 0.3);
        fade(tl, e.rd.fin, 1, 0.8, 0.4);
        fade(tl, e.tally.shown[4], 1, 0.8, 0.4);
        return;
      }
      // the loaded molecule travels to its slot; the stand-ins appear; the window fills
      fade(tl, e.route, 1, 0.1, 0.4);
      move(tl, e.travel, 'translate(0 0)', 0.3, 1.6);
      fade(tl, e.route, 0, 1.9, 0.4);
      e.mols.forEach((m, k) => m && fade(tl, m.w, 1, 1.5 + k * 0.05, 0.4));
      e.rd.slots.forEach((sg, k) => sg && fade(tl, sg, 1, 1.8 + k * 0.04, 0.3));
      fade(tl, e.rd.pend, 0, 1.8, 0.3);
      fade(tl, e.rd.fin, 1, 2.1, 0.4);
      fade(tl, e.tally.shown[4], 1, 2.1, 0.4);
      labelsOn(tl, ['window'], 2.3);
      return;
    }
    // i === 5: the killer T cell reads the display
    labelsOff(tl, G.row ? ['window'] : ['window', 'none']);
    fade(tl, e.tally.grp, 0, 0, 0.4);
    if (scen === 'mutated') fade(tl, e.neo, 1, 0.5, 0.4);
    move(tl, e.tcMove, 'translate(0 0)', 0.1, 1.4);
    fade(tl, e.tcCtx, 0, 0.5, 0.6);
    fade(tl, e.tcSub, 1, 0.4, 0.6);
    if (e.shut) {
      labelsOn(tl, ['tcellShut'], 1.4);
      fade(tl, e.nkMove, 1, 1.4, 0.5);
      move(tl, e.nkMove, 'translate(0 0)', 1.4, 1.2);
      labelsOn(tl, ['nk'], 2.6);
      return;
    }
    fade(tl, e.lp6.grp, 1, 1.4, 0.5);
    liftTween(tl, e.lp6.tcr, e.lp6.liftTo, 1.7);
    if (e.ring) fade(tl, e.ring, 1, 2.6, 0.4);
    if (e.lp6.ring) fade(tl, e.lp6.ring, 1, 2.6, 0.4);
    fade(tl, [e.lp6.labT, e.lp6.labP], 1, 2.7, 0.4);
    labelsOn(tl, ['tcell'], 1.5);
    labelsOn(tl, ['viral2'], 2.8);
  }

  // ================================================================ stage, stepper, controls
  st = await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: `${ctx.number ? `Figure ${ctx.number}: ` : ''}a section through a cell, from its proteins to the class I display on its surface` },
    draw: (root, L) => { E = draw(root, L); },
    onLayout: () => { names.hide(); stepper?.rebuild(); names.sync(); },
  });

  stepper = ctx.ui.stepper({
    steps: Array.from({ length: 6 }, (_, i) => ({ enter: (tl) => enterStep(tl, i) })),
    reset,
    defaults: { duration: 0.9, ease: MOVE },
    onChange() { names.hide(); names.syncAfter(stepper); },
  });

  // the scenario: always live; a change redraws the scene at the current step
  const ctl = ctx.h('div', { class: 'mp-scen-ctl' });
  ctx.controls.append(ctl);
  ctx.ui.segmented({
    label: 'Scenario', hideLabel: true, value: scen, parent: ctl, options: SCENARIOS,
    onChange: (v) => {
      scen = v;
      names.hide();
      st.redraw();
      stepper.rebuild();
      names.syncAfter(stepper);
      renderScenLine();
      ctx.announce(`Scenario: ${SCENARIOS.find((o) => o.value === v).label}. ${SCEN_LINE[v] || ''}`);
    },
  });

  // the line under the caption: what the scenario changes
  const scenLine = ctx.h('p', { class: 'mp-scen-line', hidden: true });
  function renderScenLine() {
    const t = SCEN_LINE[scen];
    const bar = ctx.el.querySelector(':scope > .fig__stepbar');
    const home = bar || ctx.caption;
    if (scenLine.parentNode !== home) home.append(scenLine);
    scenLine.hidden = !t;
    if (t) scenLine.innerHTML = `<b>${SCENARIOS.find((o) => o.value === scen).label}</b>${t}`;
  }

  return {
    destroy() { names.hide(); scenLine.remove(); },
  };
}
