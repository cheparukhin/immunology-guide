// ch04-mhc1-pathway · Figure 4.2 "The shop window", on the Focus kit (assets/js/focus/).
// FIGURE-AUDIT §2 E (recognition grammar, no killing), §2 F (class I in the kit's traced parts and the groove from
// above, as ch04-peptide-plus-groove draws it), §4 rules 3, 5, 10, 13, 17, 18.
//
// A fragment's way through a body cell, in three scenes. Each step's event is drawn large; the scenes are tied by a
// zoom about the molecule they share.
//   The section (steps 1–3 and 5; shuttered, step 6 too): the outside on top, the surface membrane, the cytosol and
//     the ER, a stack of curved sacs. It is larger than the plate, and the view moves along it with the fragments.
//   Inside the ER (step 4): the first sac, seen larger, its floor carrying empty class I.
//   The contact (step 6): the surface, seen larger, the killer T cell's membrane coming in from the top as a broad arc.
// The readout, the tally and the notes keep their places in a strip along the top (the tally at the foot of a narrow
// stage).
//   Step 1  two proteins enter the proteasome (the second is caught half unfolded in its mouth); ten
//           fragments (8–14 residues) leave it.
//   Step 2  peptidases cut eight into amino acids; two survive. A tally counts them beside the real
//           end-to-end yield (rule 18).
//   Step 3  the survivors pass through TAP into the ER: one is in, the other in the channel (Window
//           shuttered: a viral protein plugs TAP, and they pile up in front of its mouth; ⊣ on a wide stage).
//   Step 4  ERAP trims the one that is too long; both try one empty groove. A loupe shows the groove
//           from above (the kit's grooveTop, two round pockets): a square anchor rests askew on a round
//           pocket and that peptide is released; a nine-residue peptide drops both circle anchors
//           into the pockets and stays.
//   Step 5  the loaded molecule rides to the surface in a vesicle, the other stand-ins appear, and the readout "What's in
//           the window" fills and its key appears; it is open until then. A wide stage shows all twelve molecules in
//           one row, in the readout's order; a narrow one the first six.
//   Step 6  the killer T cell's receptor meets one molecule: held off a self peptide, seated with the recognition ring
//           on a viral peptide or a neoantigen; the readout rings that molecule's slot among the twelve. Shuttered: no
//           class I at the surface, nothing to read, and an NK cell, sent no brake signal, detects the missing self
//           (Chapter 2's callback, no killing).
// Scenario (always live): a change redraws the scene and rebuilds the stepper at the current step;
// a line under the caption says what the scenario changes. Captions are the draft's
// (content/drafts/04-presentation.md). Hover, tap or keyboard names every part (F.namer).
// Nothing moves on its own; reduced motion lands on end states.
//
// Coordinates: the section's interior and its surface are each drawn in their own frame, that of step 1, and moved by a
// view per step (G.view, G.surf); everything else is in plate coordinates.
import * as F from '../focus/index.js';

const ID = 'ch04-mhc1-pathway';
const { g, el, fx, INK, ROLE, mix, solid, rrect, polyD } = F;
const MOVE = F.EASE.move;
const LOOK = { S: 'subject', C: 'context', F: 'faint' };   // a part's looks; 'O': out of the picture
const EM = { S: 1, C: 0.55, F: 0.3, O: 0 };                // the same for loose things on bare ground
const OFF = 2.3;                       // nm: how far off a self peptide the receptor is held

// ================================================================== the model
const SCENARIOS = [
  { value: 'healthy', label: 'Healthy' },
  { value: 'virus', label: 'Virus-infected' },
  { value: 'mutated', label: 'Mutated (cancer)' },
  { value: 'shuttered', label: 'Window shuttered' },
];
// the surface slots, in the readout's reading order: the one the loaded molecule travels to, and the virus
// scenario's other viral one (both among the first six, which are all a narrow stage draws)
const SLOTS = { twelve: { load: 8, other: 5 }, six: { load: 2, other: 3 } };
/** what the twelve surface slots hold (null: no class I there) */
function display(scen, { load, other }) {
  if (scen === 'shuttered') return Array(12).fill(null);
  const d = Array(12).fill('self');
  if (scen === 'virus') { d[load] = 'viral'; d[other] = 'viral'; }
  if (scen === 'mutated') d[load] = 'neo';
  return d;
}
/** the kind of the fragment that is loaded (A) */
const kindA = (scen) => (scen === 'virus' ? 'viral' : scen === 'mutated' ? 'neo' : scen === 'shuttered' ? 'viral' : 'self');
const infected = (scen) => scen === 'virus' || scen === 'shuttered';
const hostOf = (scen) => (scen === 'mutated' ? 'cancer' : 'healthy');

// The ten fragments: lengths vary (8–14); A (index 1) and B (index 5) survive. A is 11 residues and
// ERAP trims two from its start in the ER; B's residue 2 is a square anchor that no round pocket takes.
const LEN = [9, 11, 8, 14, 10, 9, 13, 8, 12, 10];
const A = 1, B = 5, TRIM = 2;
const CUTS = { 0: [2, 1, 3, 2, 1], 2: [1, 3, 2, 2], 3: [3, 2, 1, 3, 2, 3], 4: [2, 3, 1, 2, 2], 6: [3, 1, 2, 3, 2, 2], 7: [2, 2, 1, 3], 8: [1, 2, 3, 2, 2, 2], 9: [3, 2, 2, 1, 2] };
const VIRAL_PROT = [1, 2];             // the proteins the virus makes, in an infected cell: one on its way in, one left over
const EATEN = 4;                       // residues a peptidase has taken off the fragment in its cleft
const VIRAL_FRAGS = [0, 3, 7];         // other fragments from viral proteins (infected cells)

// ================================================================== text (captions are the draft's)
const SCEN_NAME = { healthy: 'Healthy body cell', virus: 'Virus-infected body cell', mutated: 'Cancer cell: one mutation shown', shuttered: 'Infected cell, TAP blocked' };
const SCEN_SHORT = { healthy: 'Healthy body cell', virus: 'Virus-infected cell', mutated: 'Cancer cell', shuttered: 'Infected, TAP blocked' };
// the readout's count and what it means (from step 5); beside the slots in every step, what they stand
// for (rule 19)
const ILLUS = 'Illustrative: 12 slots stand in for a few thousand different peptides on ~200,000 molecules.';
const NEO_NOTE = 'In a real tumor cell, one neoantigen would be about one in several thousand different peptides — which is why it is so easy to miss.';
const RINGED = '; ringed: read here';   // added at step 6, when one slot is ringed
const COUNT = {
  pending: ['Nothing displayed yet', 'fills at step 5; a killer T cell reads it at step 6'],
  pendingShut: ['Nothing displayed yet', 'a killer T cell will look here at step 6'],
  healthy: ['12 self of 12', 'all from the cell’s own proteins'],
  virus: ['2 viral of 12', 'the rest are self'],
  mutated: ['1 mutated of 12', 'the rest are self'],
  shuttered: ['Almost none on display', ''],
};
// the tally's lines, per step (index 0..4; step 6 keeps step 5's); shuttered from step 3 on
const SHOWN = ['Shown: 10 leave the proteasome.', 'Shown: 2 of 10 survive.', 'Shown: 2 of 10 enter the ER.', 'Shown: 1 of 10 stays bound.', 'Shown: 1 of 10 on display.'];
const SHOWN_SHUT = [SHOWN[0], SHOWN[1], 'Shown: none enters the ER.', 'Shown: none binds class I.', 'Shown: none on display.'];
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
  vesicle: ['Transport vesicle', 'A sac of membrane that carries loaded class I, here the next one, by way of the Golgi to the surface, where the peptide faces out.'],
  window: ['MHC class I: the shop window', 'A loaded molecule at the surface, its peptide facing out, where a T cell can touch it.'],
  gone: ['Missing class I', 'The place where a loaded molecule would stand. With TAP blocked, almost none comes to the surface.'],
  tcell: ['Activated killer T cell', 'Patrols tissue and reads the display by contact; each of its receptors fits one peptide–MHC.'],
  nk: ['NK cell', 'Detects, and can kill, cells that have lost their class I: missing self (Chapter 2).'],
  virus: ['Virus', 'It replicates inside the cell, and its proteins are degraded like the cell’s own.'],
  groove: ['Class I groove, from above', (s) => (s === 'shuttered' ? 'Its floor has two round pockets. TAP is blocked, so no peptide arrives to fill them.' : 'Its floor has two round pockets; a peptide stays only if its anchors fit them.')],
  pepB: ['Peptide with a square anchor', 'Its residue 2 is a square; no round pocket takes it, so the peptide is released.'],
  pepA: ['Peptide with two circle anchors', 'Nine residues; its circle anchors (residues 2 and 9) sit down in the round pockets.'],
  tcr: ['T-cell receptor', 'Its loops (orange) touch the peptide and the groove’s walls. One clone fits one peptide–MHC.'],
  pmhc: ['Peptide–MHC', 'Class I holding its peptide: what the receptor reads.'],
  readout: ['What’s in the window', 'One slot for each surface molecule, marked by its peptide’s origin.'],
};

// ================================================================== layouts
const LAYOUTS = { desktop: { w: 1152, h: 628 }, tablet: { w: 600, h: 776 }, compact: { w: 328, h: 740 } };
// what makes the display's molecules differ a little from one another: place (px), lean (deg), size
const STAND = [[-3, -5, 1], [4, 3, 0.95], [-5, -2, 1.04], [2, 6, 0.98], [-3, -4, 1.02], [5, 2, 0.96], [-4, 5, 1.03], [4, -3, 0.97], [0, 0, 1], [-5, 4, 1.03], [6, -6, 0.95], [-1, 3, 1.01]];

/** a layout's geometry. Interior coordinates (proteins, fragments, ER, TAP) are those of step 1; view: the interior's
 *  offset at each step, surf: the surface's. A wide stage runs along the route to the right; a narrow one down it.
 *  mhc5: empty class I on the ER's shallow stretch, which a narrow stage sees at step 5. card: where the name card of a
 *  cell that comes in from above stands, clear of every label but the cell's own and the note (l, r: its left or right
 *  edge; t, b: its top or its foot; chars: the longest line of its gloss; tie: on a card that lies on its cell, the place
 *  along its foot from which its stem runs down to the membrane). seat: where the cards of the parts of steps 1 and 3
 *  stand (seatCard()), clear of what feeds them and of what waits before them. */
function geom(name, shut) {
  if (name === 'desktop') {
    const foot0 = 134, foot = shut ? 292 : 286, slots = SLOTS.twelve, x0 = 62, pitch = 94, v3 = [-400, 0], v5 = shut ? [-605, 114] : [-1462, 144], s5 = shut ? [-605, foot - foot0] : [-400, foot - foot0];
    return {
      name, row: true, slots, n: 12, W: 1152, H: 628, s: 12, foot0, foot, th: 32,
      view: [[0, 0], [0, 0], v3, v3, v5, v5],
      surf: [[0, 0], [0, 0], v3, v3, s5, s5],
      cellName: [24, 24],               // from the surface membrane's inner face
      rd: { x: 24, capsY: 30, y: 40, cell: 22, gap: 3, key: [[345, 48], [345, 65], [345, 82]], cy: 84, gy: 101, iy: 119, chars: 0 },
      tally: { x: 560, capsY: 30, y: 41, cell: 12, gap: 5, shownY: 84, realY: 101 },
      slot: (i) => x0 + i * pitch + STAND[i][0],
      bead: { r: 5.8, step: 13.4 },
      prot: { x: 330, y: 404, s: 15.4, ang: -90 },
      // folded proteins [x, y, rx, ry]: the first goes in, the second follows it, two are left over
      proteins: [[100, 404, 46, 37], [200, 262, 44, 36], [112, 262, 44, 35], [96, 548, 40, 31]],
      enter: { x: 62, y: 408, rx: 42, ry: 37, n: 7, along: [[102, 396], [122, 389], [144, 398], [168, 404], [190, 404]] },
      frags: [[582, 306, -34], [760, 312, -13], [652, 224, -24], [846, 226, -15], [606, 372, -15], [786, 402, 2], [612, 522, 36], [616, 438, 9], [776, 502, 17], [940, 552, 22]],
      pepR: 27, pepOn: [3, 8, 9],
      er: {
        th: 32,
        front: [[1084, 392], [1084, 346], [1095, 300], [1138, 268], [1220, 257], [1330, 266], [1450, 278], [1580, 266], [1720, 246], [1840, 240], [1932, 264], [1978, 324], [1982, 398], [1948, 464], [1868, 497], [1750, 503], [1620, 489], [1480, 495], [1340, 513], [1220, 517], [1138, 504], [1096, 476], [1084, 438]],
        folds: [{ from: [1978, 330], to: [1168, 512], gap: 54, wide: 58, seed: 2 }],
        studs: [[[1176, 262], [1590, 264], 10.5, 3], ...(shut ? [] : [[[1700, 248], [1890, 248], 10.5, 8]])],
      },
      mhc: [1246, 1340, 1438, 1548, 1668, ...(shut ? [] : [1782, 1886])], k0: 2,
      tap: { x: 1084, y: 392, ang: 0, k: 2.4 },
      way: { a: [[850, 392], [968, 392]] },
      wait: [1262, 372, -5],
      pile: { A: [878, 338, -5], B: [884, 446, 4] },
      ves: { x: x0 + slots.load * pitch, y: 478, r: 62, th: 28, from: [[652, 486], [708, 480]], to: [[x0 + slots.load * pitch, 372], [x0 + slots.load * pitch, 326]] },
      capsids: { a: [[1030, 586, 13], [1068, 560, 11]], b: [[560, 566, 13], [610, 590, 11], [520, 598, 12]], c: shut ? [[96, 580, 12], [146, 560, 11], [128, 606, 11]] : [[1040, 556, 14], [1092, 584, 12], [1096, 530, 13]] },
      lab: {
        proteins: { x: 164, y: 254 },
        proteasome: { x: 330, y: 536, anchor: 'middle' },
        fragments: { x: 956, y: 228 },
        peptidase: { x: 704, y: 578 },
        survivors: { x: 906, y: 352 },
        tap: { x: 548, y: 496 },
        er: { x: 752, y: 316 },
        wait: { x: 978, y: 322 },
        blocked: { x: 330, y: 540 },
        window: { x: 420, y: 152 },
        vesicle: { x: 930, y: 470 },
        er5: { x: 300, y: 440 },
        none: { x: 420, y: 160 },
        tcellShut: { x: 600, y: 36, anchor: 'middle' },
        nk: { x: 896, y: 28, anchor: 'middle' },
        brake: { x: 990, y: 152 },
      },
      n4: {
        s: 15, th: 38, dx: shut ? 92 : 0,
        sac: [[172, 370], [171, 322], [180, 264], [214, 208], [290, 178], [420, 166], [600, 172], [800, 163], [1000, 170], [1180, 162], [1400, 166], [1500, 360], [1400, 566], [1180, 570], [1000, 578], [820, 569], [640, 564], [460, 575], [330, 574], [236, 552], [188, 502], [173, 430]],
        fold: { from: [1180, 570], to: [262, 562], gap: 60, wide: 50, seed: 3 }, studs: [],
        tap: { x: 172, y: 370, ang: 0, k: 2.8 }, mhc: shut ? [[318, -4, 0.97], [432, 3, 1.02], [556, 0, 1]] : [[326, -4, 0.97], [444, 3, 1.02], [578, 0, 1], [1108, 5, 0.98]], src: 2,
        pile: { A: [92, 288, -7], B: [90, 452, 5] },
        bead: { r: 6.6, step: 15 }, erap: { x: 306, y: 318, r: 30 }, on: [[466, 328], [550, 398]],
        lp: shut ? { cx: 930, cy: 364, r: 152, u: 24.5, gy: 26 } : { cx: 892, cy: 364, r: 170, u: 28.4, gy: 38 },
        vir: shut ? [[96, 580, 12], [146, 560, 11], [128, 606, 11]] : [],
        lab: { er: { x: shut ? 356 : 250, y: shut ? 236 : 226 }, erap: { x: 262, y: 374 }, empty: { x: 356, y: 322 } },
      },
      n6: {
        s: 17, th: 47, cx: 700, yT: 150, R: 510, near: [[-4, -628], [-3, -478], [-2, -318], [-1, -168], [1, 218], [2, 372]], side: [184],
        lab: { tcell: { x: 700, y: 36, anchor: 'middle' }, fit: { x: 584, y: 268, anchor: 'end' }, pep: { x: 806, y: 560, via: [[790, 556], [790, 356]] }, viral2: { x: 205, y: 244, anchor: 'middle' } },
        name: [24, 24], neo: { x: 24, y: 572, chars: 72 }, vir: [[1010, 584, 14], [1062, 560, 12], [1108, 594, 13]],
      },
      shut6: { yb: 132, T: { cx: 600, R: 160, at: [-10] }, N: { cx: 896, R: 136, at: [-20] } },
      seat: { tap: { r: 758 }, plug: { cx: 590, b: 296, chars: 31, stem: 590 } },
      card: shut ? { tcell: { r: 440, t: 96 }, nk: { r: 1146, t: 195 } } : { tcell: { l: 334, t: 150 } },
    };
  }
  if (name === 'tablet') {
    const foot0 = 164, foot = shut ? 394 : 306, slots = SLOTS.six, x0 = 58, pitch = 97, V = 560, v3 = [0, -V], v5 = shut ? [0, 194 - V] : [820, 190 - V], Y = (y) => y + V;
    return {
      name, row: false, slots, n: 6, W: 600, H: 776, s: 10.4, foot0, foot, th: 26, strip: 160,
      view: [[0, 0], [0, 0], v3, v3, shut ? [0, 72 - V] : v5, v5],
      surf: [[0, 0], [0, 0], [0, 0], [0, 0], [0, (shut ? 290 : foot) - foot0], [0, foot - foot0]],
      cellName: null, head: [24, 28],
      rd: { x: 24, capsY: 54, y: 64, cell: 22, gap: 3, key: [[345, 74], [345, 92], [345, 110]], cy: 107, gy: 124, iy: 143, chars: 0 },
      tally: { x: 24, capsY: 706, y: 714, cell: 12, gap: 5, shownY: 743, realY: 760 },
      slot: (i) => x0 + i * pitch + STAND[i][0],
      bead: { r: 5.2, step: 12 },
      prot: { x: 122, y: 402, s: 9.4, ang: 0 },
      proteins: [[122, 262, 40, 32], [240, 246, 40, 32], [402, 246, 40, 32], [512, 268, 38, 31]],
      enter: { x: 240, y: 246, rx: 40, ry: 32, n: 10, along: [[202, 240], [164, 228], [130, 244], [122, 276], [122, 312]] },
      frags: [[256, 470, -14], [452, 392, -7], [94, 552, 20], [462, 528, 12], [262, 528, 12], [452, 474, 5], [112, 632, 13], [292, 588, 22], [484, 586, 11], [300, 648, 9]],
      pepR: 22, pepOn: [2, 3, 9],
      er: {
        th: 26,
        // (its middle is steps 3 and 4's; far to the left it is shallow, which is where step 5 sees it)
        front: [[-940, 370], [-840, 376], [-740, 368], [-640, 373], [-540, 366], [-440, 372], [-340, 369], [-240, 376], [-120, 380], [-40, 374], [40, 369], [96, 368], [150, 368], [206, 368], [262, 362], [340, 356], [420, 364], [478, 394], [502, 444], [504, 504], [484, 556], [430, 586], [340, 592], [240, 584], [140, 590], [40, 598], [-40, 592], [-120, 600], [-184, 590], [-226, 552], [-262, 508], [-330, 486], [-440, 487], [-540, 481], [-640, 487], [-740, 482], [-840, 487], [-940, 483], [-1000, 428]].map(([x, y]) => [x, Y(y)]),
        folds: [{ from: [462, Y(382)], to: [448, Y(580)], gap: 44, wide: 42, seed: 1 }],
        studs: [[[236, Y(364)], [440, Y(372)], 9, 5], ...(shut ? [] : [[[-800, Y(372)], [-664, Y(371)], 9, 3], [[-470, Y(371)], [-250, Y(375)], 9, 6]])],
      },
      mhc: [58, 150, 250, 344, 434], k0: 2, mhc5: shut ? [] : [-592, -486, -374],
      tap: { x: 150, y: Y(368), ang: 90, k: 2.1 },
      way: { a: [[150, Y(216)], [150, Y(290)]] },
      wait: [150, Y(470), -4],
      pile: { A: [118, Y(258), -3], B: [268, Y(262), 4] },
      ves: { x: x0 + 2 * pitch, y: 452, r: 54, th: 24, from: null, to: [[x0 + 2 * pitch, 367], [x0 + 2 * pitch, 339]] },
      capsids: { a: [[34, 250, 11], [58, 278, 9], [30, 300, 9]], b: [[540, 226, 11], [566, 254, 9], [508, 250, 10]], c: shut ? [[552, 470, 11], [566, 510, 9]] : [[70, 420, 12], [104, 448, 10], [62, 470, 11]], ...(shut ? { d: [[394, 344, 11], [428, 356, 9], [456, 336, 9]] } : {}) },
      lab: {
        proteins: { x: 330, y: 312 },
        proteasome: { x: 198, y: 392 },
        fragments: { x: 404, y: 426 },
        peptidase: { x: 400, y: 648 },
        survivors: { x: 404, y: 426 },
        tap: { x: 250, y: 262 },
        er: { x: 306, y: 402 },
        wait: { x: 306, y: 464 },
        blocked: { x: 250, y: 206 },
        window: { x: 24, y: 184 },
        vesicle: { x: 356, y: 450 },
        er5: { x: 24, y: 618 },
        none: { x: 24, y: 184 },
        tcellShut: { x: 138, y: 181, anchor: 'middle' },
        nk: { x: 444, y: 180, anchor: 'middle' },
        brake: { x: 464, y: 314 },
      },
      n4: {
        s: 12, th: 29, dx: 0,
        sac: shut
          ? [[-120, 306], [0, 302], [80, 300], [130, 300], [180, 300], [280, 304], [420, 298], [560, 303], [700, 299], [840, 303], [920, 480], [840, 655], [700, 657], [560, 652], [420, 658], [280, 652], [140, 657], [0, 652], [-120, 658], [-180, 480]]
          : [[-120, 176], [0, 172], [140, 176], [280, 170], [420, 175], [560, 171], [700, 175], [840, 171], [920, 420], [840, 655], [700, 657], [560, 652], [420, 658], [280, 652], [140, 657], [0, 652], [-120, 658], [-180, 420]],
        fold: null, studs: shut ? [[[210, 301], [560, 303], 9, 5]] : [],
        tap: { x: 130, y: 300, ang: 90, k: 2.3 }, mhc: shut ? [[64, -4, 0.97], [184, 3, 1.02], [312, 0, 1], [544, 5, 0.98]] : [[64, -4, 0.97], [186, 3, 1.02], [312, 0, 1], [544, 5, 0.98]], src: 2,
        pile: { A: [106, 176, -3], B: [242, 179, 4] },
        bead: { r: 5.5, step: 12.6 }, erap: { x: 58, y: 396, r: 25 }, on: [[180, 414], [276, 510]],
        lp: shut ? { cx: 452, cy: 440, r: 112, u: 18, gy: 22 } : { cx: 418, cy: 356, r: 160, u: 26.4, gy: 36 },
        vir: shut ? [[540, 206, 11], [566, 234, 9], [508, 230, 10]] : [],
        lab: { er: { x: 24, y: shut ? 356 : 224 }, erap: { x: 28, y: 448 }, empty: { x: 24, y: 450 } },
      },
      n6: {
        s: 16.5, th: 45, cx: 262, yT: 304, R: 470, near: [[-1, -170], [1, 200], [2, 346]], side: [188],
        lab: { tcell: { x: 262, y: 182, anchor: 'middle' }, fit: { x: 152, y: 416, anchor: 'end' }, pep: { x: 364, y: 684, via: [[346, 680], [346, 498]] }, viral2: { x: 364, y: 734, via: [[546, 730], [546, 496]] } },
        name: null, neo: { x: 24, y: 736, chars: 74 }, vir: [[60, 716, 12], [104, 690, 11], [48, 680, 10]],
      },
      shut6: { yb: 260, T: { cx: 138, R: 170, at: [-6] }, N: { cx: 444, R: 152, at: [-30] } },
      seat: { proteasome: { l: 198, t: 340, chars: 28 }, tap: { l: 174, b: 284 }, plug: { l: 214, b: 249, stem: [[216, 249], [164, 278]] } },
      card: shut ? { tcell: { l: 197, t: 266, chars: 28 }, nk: { l: 200, t: 266, chars: 29 } } : { tcell: { r: 594, b: 156, chars: 26, tie: 500 } },
    };
  }
  // the phone
  const foot0 = 160, foot = shut ? 350 : 290, slots = SLOTS.six, x0 = 32, pitch = 53, V = 480, v3 = [0, -V], v5 = shut ? [0, 122 - V] : [500, 166 - V], Y = (y) => y + V;
  return {
    name, row: false, slots, n: 6, W: 328, H: 740, s: 7.5, foot0, foot, th: 18, strip: 154,
    view: [[0, 0], [0, 0], v3, v3, shut ? [0, 34 - V] : v5, v5],
    surf: [[0, 0], [0, 0], [0, 0], [0, 0], [0, (shut ? 266 : foot) - foot0], [0, foot - foot0]],
    cellName: null, head: [16, 24],
    rd: { x: 16, capsY: 47, y: 56, cell: 20, gap: 3, key: [[150, 95], [195, 95], [243, 95]], cy: 95, gy: 111, iy: 129, chars: 52 },
    tally: { x: 16, capsY: 672, y: 680, cell: 12, gap: 5, shownY: 709, realY: 726 },
    slot: (i) => x0 + i * pitch + STAND[i][0] * 0.3,
    bead: { r: 4.2, step: 9.8 },
    prot: { x: 76, y: 364, s: 7.4, ang: 0 },
    proteins: [[76, 240, 29, 24], [152, 226, 30, 24], [226, 226, 29, 24], [288, 252, 28, 24]],
    enter: { x: 152, y: 226, rx: 29, ry: 24, n: 9, along: [[126, 222], [100, 212], [80, 224], [76, 252], [76, 294]] },
    frags: [[62, 476, 20], [238, 400, -6], [54, 518, 6], [238, 508, 11], [122, 548, 8], [240, 466, 5], [84, 588, 13], [226, 552, 19], [86, 630, 8], [240, 592, 8]],
    pepR: 18, pepOn: [2, 3, 9],
    er: {
      th: 18,
      front: [[-560, 372], [-480, 378], [-400, 371], [-320, 377], [-240, 371], [-160, 382], [-90, 388], [-30, 382], [30, 377], [56, 376], [90, 376], [124, 376], [160, 371], [205, 368], [244, 382], [264, 416], [268, 468], [266, 526], [252, 576], [216, 600], [160, 606], [100, 600], [40, 608], [-30, 602], [-90, 608], [-140, 598], [-176, 558], [-204, 512], [-250, 484], [-320, 480], [-400, 474], [-480, 480], [-560, 476], [-616, 424]].map(([x, y]) => [x, Y(y)]),
      folds: [{ from: [236, Y(378)], to: [234, Y(590)], gap: 30, wide: 29, seed: 1 }],
      studs: [[[142, Y(373)], [232, Y(377)], 6.5, 5], ...(shut ? [] : [[[-480, Y(378)], [-200, Y(375)], 6.5, 4]])],
    },
    mhc: [32, 88, 145, 206], k0: 2, mhc5: shut ? [] : [-366, -292],
    tap: { x: 90, y: Y(376), ang: 90, k: 1.55 },
    way: { a: [[90, Y(214)], [90, Y(314)]] },
    wait: [84, Y(456), -4],
    pile: { A: [64, Y(284), -4], B: [66, Y(263), -2] },
    ves: { x: x0 + 2 * pitch, y: 428, r: 42, th: 18, from: null, to: [[x0 + 2 * pitch, 360], [x0 + 2 * pitch, 316]] },
    capsids: { a: [[300, 316, 9], [276, 336, 8]], b: shut ? [[30, 202, 9], [56, 220, 8], [82, 204, 7]] : [[30, 206, 9], [52, 230, 8], [28, 246, 7]], c: shut ? [[300, 388, 8], [282, 410, 7]] : [[40, 400, 9], [62, 428, 8], [34, 440, 8]], ...(shut ? { d: [[186, 310, 9], [212, 326, 8], [234, 306, 7]] } : {}) },
    lab: {
      proteins: { x: 180, y: 276 },
      proteasome: { x: 136, y: 332 },
      fragments: { x: 192, y: 426 },
      peptidase: { x: 168, y: 630 },
      survivors: { x: 192, y: 426 },
      tap: { x: 164, y: 292 },
      er: { x: 154, y: 410 },
      wait: { x: 122, y: 498 },
      blocked: { x: 150, y: 266, from: [146, 297] },
      window: { x: 16, y: 180 },
      vesicle: { x: 210, y: 412 },
      er5: { x: 16, y: 582 },
      none: { x: 16, y: 176 },
      tcellShut: { x: 82, y: 176, anchor: 'middle' },
      nk: { x: 264, y: 176, anchor: 'middle' },
      brake: { x: 134, y: 280, from: [203, 273] },
    },
    n4: {
      s: 8.8, th: 21, dx: 0,
      sac: shut
        ? [[-90, 292], [0, 288], [40, 286], [72, 286], [104, 286], [170, 290], [250, 284], [330, 289], [410, 285], [490, 289], [540, 460], [490, 644], [410, 645], [330, 640], [240, 645], [150, 640], [60, 645], [-30, 640], [-90, 644], [-130, 460]]
        : [[-90, 176], [0, 172], [90, 175], [180, 171], [270, 175], [350, 171], [430, 175], [510, 171], [560, 420], [510, 644], [420, 645], [330, 640], [240, 645], [150, 640], [60, 645], [-30, 640], [-90, 644], [-130, 420]],
      fold: null, studs: shut ? [[[150, 289], [330, 288], 7, 5]] : [],
      tap: { x: 72, y: 286, ang: 90, k: 1.65 }, mhc: shut ? [[40, -4, 0.97], [120, 3, 1.02], [204, 0, 1], [290, 5, 0.98]] : [[152, 3, 0.98], [226, 0, 1], [298, 5, 0.98]], src: shut ? 2 : 1,
      pile: { A: [74, 191, -4], B: [78, 170, -2] },
      bead: { r: 4.2, step: 9.8 }, erap: { x: 36, y: 522, r: 18 }, on: [[128, 530], [188, 552]],
      lp: shut ? { cx: 226, cy: 412, r: 92, u: 15, gy: 20 } : { cx: 164, cy: 334, r: 138, u: 22.6, gy: 31, line: true },
      vir: shut ? [[262, 188, 9], [288, 208, 8], [238, 212, 7]] : [],
      lab: { er: { x: 16, y: shut ? 338 : 450 }, erap: { x: 16, y: 564 }, empty: { x: 16, y: 516 } },
    },
    n6: {
      s: 15, th: 41, cx: 122, yT: 298, low: 22, R: 330, near: [[-1, -114], [1, 142]], side: [],
      lab: { tcell: { x: 16, y: 180 }, fit: { x: 220, y: 362 }, pep: { x: 16, y: 658, left: true, via: [[66, 638], [66, 472]] }, viral2: { x: 150, y: 704, via: [[318, 700], [318, 472]] } },
      name: null, neo: { x: 16, y: 700, chars: 52 }, vir: [[190, 656, 10], [220, 672, 9], [250, 652, 8]],
    },
    shut6: { yb: 256, T: { cx: 82, R: 94, at: [0] }, N: { cx: 264, R: 86, at: [-14] } },
    seat: { proteasome: { r: 322, t: 283, chars: 32 }, tap: { l: 106, b: 290, chars: 30 }, plug: { r: 322, b: 309, chars: 31 } },
    card: shut ? { tcell: { l: 6, t: 104, chars: 31, tie: 40 }, nk: { r: 322, t: 104, chars: 29, tie: 300 } } : { tcell: { l: 6, t: 158, chars: 48, tie: 185 } },
  };
}

// ================================================================== the figure's own shapes
const ROLE_OF = { self: 'pep', viral: 'hot', neo: 'pep' };
const KIT_PEPTIDE = { self: 'self', viral: 'foreign', neo: 'neo', none: 'none' };

/** a line's gentle rise and fall */
const swell = (amp, len, ph) => (x) => amp * (0.62 * Math.sin((2 * Math.PI * x) / len + ph) + 0.38 * Math.sin((2 * Math.PI * x) / (0.47 * len) + 1.7 * ph + 1));
const at = (x, y, k = 1) => `translate(${fx(x)} ${fx(y)}) scale(${Math.round(k * 1e4) / 1e4})`;
/** the pose that draws a scene about point q at k times its size, with q at point p of the plate */
const about = (q, p, k) => at(p[0] - q[0] * k, p[1] - q[1] * k, k);

/** a peptide's course: n residues a step apart, bent a little (rad) and swinging from side to side, about (0, 0) */
function strand(n, step, { bend = 0, swing = 0.32, seed = 1 } = {}) {
  const pts = [[0, 0]];
  for (let j = 1; j < n; j++) {
    const a = bend * ((j - 0.5) / (n - 1) - 0.5) + swing * Math.sin(j * 2.1 + seed * 1.7), [x, y] = pts[j - 1];
    pts.push([x + Math.cos(a) * step, y + Math.sin(a) * step]);
  }
  const tilt = Math.atan2(pts[n - 1][1], pts[n - 1][0]), c = Math.cos(-tilt), s = Math.sin(-tilt);
  const lie = pts.map(([x, y]) => [x * c - y * s, x * s + y * c]), mx = lie[n - 1][0] / 2, my = lie.reduce((a, q) => a + q[1], 0) / n;
  return lie.map(([x, y]) => [x - mx, y - my]);
}
/** MHC class I (the kit's) on a membrane's face at (x, y), leaning `tilt` degrees about its foot → { grp, top,
 *  pep: [left end, right end], bead(deg): just inside the rim of the peptide's middle bead, a neoantigen's changed residue } */
function classOne(p, { x, y, s, th, kind = 'none', emph, tilt = 0 }) {
  const m = F.mhc1(tilt ? g(p, { transform: `rotate(${fx(tilt)} ${fx(x)} ${fx(y)})` }) : p, { x, y, s, th: th / s, dir: -1, peptide: KIT_PEPTIDE[kind], emph, labels: false });
  const c = Math.cos(tilt * F.D2R), n = Math.sin(tilt * F.D2R), T = ([u, v]) => [x + (u - x) * c - (v - y) * n, y + (u - x) * n + (v - y) * c];
  const [bx, by] = m.at.peptide[4], br = 0.85 * Math.abs(by - m.at.top[1]);
  return { grp: tilt ? m.grp.parentNode : m.grp, top: T(m.at.top), pep: [T(m.at.peptide[0]), T(m.at.pepEnd)], bead: (deg) => T(F.polar(bx, by, br, deg)) };
}

/** a sac of the ER from points of its membrane's centre line, clockwise from its left end → { line, floor(x), ceil(x): [y, slope in degrees] } */
function sacOf(pts) {
  const line = F.I.flat(F.I.spline(pts, true, 0.5), 8), n = line.length;
  const cut = (x, low) => {
    let best = null;
    for (let i = 0; i < n; i++) {
      const a = line[i], b = line[(i + 1) % n];
      if ((a[0] > x) === (b[0] > x)) continue;
      const y = a[1] + ((x - a[0]) * (b[1] - a[1])) / (b[0] - a[0]);
      if (!best || (low ? y > best[0] : y < best[0])) best = [y, Math.atan((b[1] - a[1]) / (b[0] - a[0])) / F.D2R];
    }
    return best;
  };
  return { line, floor: (x) => cut(x, true), ceil: (x) => cut(x, false) };
}
const nearest = (line, [x, y]) => line.reduce((b, q, i) => { const d = Math.hypot(q[0] - x, q[1] - y); return d < b[0] ? [d, i] : b; }, [Infinity, 0])[1];
/** the stretch of a closed line from the point nearest `from` on to the one nearest `to` */
function stretch(line, from, to) {
  const out = [], n = line.length, b = nearest(line, to);
  for (let i = nearest(line, from); ; i = (i + 1) % n) { out.push(line[i]); if (i === b) return out; }
}
/** the way out of a clockwise line at its point i, and the way along it */
const wayOut = (run, i) => { const a = run[Math.max(0, i - 2)], b = run[Math.min(run.length - 1, i + 2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; };
/** a flatter sac folded round a sac's outside, `gap` from its centre line and `wide` between its own two, its ends round */
function foldOf(line, { from, to, gap, wide, seed = 1 }) {
  const run = stretch(line, from, to), n = run.length, inner = [], outer = [];
  run.forEach((q, i) => {
    const t = i / (n - 1), [u, v] = wayOut(run, i), a = gap * (1 + 0.1 * Math.sin(t * 9 + seed * 1.9)), b = a + wide * (1 + 0.16 * Math.sin(t * 7 + seed * 2.7));
    inner.push([q[0] + u * a, q[1] + v * a]);
    outer.push([q[0] + u * b, q[1] + v * b]);
  });
  const cap = (a, b, [fu, fv]) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, r = Math.hypot(a[0] - b[0], a[1] - b[1]) / 2; return Array.from({ length: 9 }, (_, i) => { const t = (Math.PI * (i + 1)) / 10, c = Math.cos(t), s = Math.sin(t) * r; return [mx + (a[0] - mx) * c + fu * s, my + (a[1] - my) * c + fv * s]; }); };
  const e = wayOut(run, n - 1), s = wayOut(run, 0);
  return [...inner, ...cap(inner[n - 1], outer[n - 1], [-e[1], e[0]]), ...outer.slice().reverse(), ...cap(outer[0], inner[0], [s[1], -s[0]])];
}
/** ribosomes on a sac's outer face along a stretch of it, unevenly spaced → [x, y, r, turn] */
function studsOn(line, th, [from, to, r, seed]) {
  const run = stretch(line, from, to), R = F.rng(seed * 17), out = [];
  let need = r;
  for (let i = 1; i < run.length; i++) {
    need -= Math.hypot(run[i][0] - run[i - 1][0], run[i][1] - run[i - 1][1]);
    if (need > 0) continue;
    const [u, v] = wayOut(run, i), q = r * (0.9 + R() * 0.2), d = th / 2 + q * 1.08;
    out.push([run[i][0] + u * d, run[i][1] + v * d, q, Math.atan2(v, u) / F.D2R + 90 - 10 + R() * 20]);
    need = r * (3 + R() * 4.6);
  }
  return out;
}

/**
 * A cell coming in from above, seen at molecular scale: the lower arc of it, its outer face lowest at (cx, yb), R its
 * radius, drawn up to the height `top`. Its membrane's two faces are inked while its name card (`own`: the card's kind)
 * is open: it is larger than any ring. → { grp, face(x) → [y, the slope there in degrees], faces: the two lines }
 */
function cellArc(p, { entity, own, cx, yb, R, th, top = -30, emph = 'subject', seed = 1 }) {
  const grp = g(p), cy = yb - R, w = (a) => 0.012 * Math.sin(2.6 * a + seed) + 0.006 * Math.sin(6.1 * a + seed * 2), rad = (a, d = 0) => R * (1 + w(a) - w(0)) - d;
  const P = (a, d) => [cx + Math.sin(a) * rad(a, d), cy + Math.cos(a) * rad(a, d)], lim = Math.min(2.4, Math.acos(Math.max(-0.74, (top - cy) / R)) + 1 / R), n = Math.ceil((R * 2 * lim) / 6);
  const mid = Array.from({ length: n + 1 }, (_, i) => P(-lim + (2 * lim * i) / n, th / 2));
  el('path', { d: polyD(mid, true), fill: F.tone(entity).wash, class: 'fk-ground' }, grp);
  F.membranePath(grp, mid, th, F.membraneTone(entity, emph));
  const m = Math.ceil((R * 2 * lim) / 3), faces = [0, th].map((d) => Array.from({ length: m + 1 }, (_, i) => P(-lim + (2 * lim * i) / m, d)));
  faces.forEach((q, i) => el('path', { d: polyD(q), fill: 'none', stroke: INK.type, 'stroke-width': i ? 1.2 : 2, class: `mp-ink mp-ink-${own}` }, grp));
  return { grp, faces, face: (x) => { const a = Math.asin(F.clamp((x - cx) / R, -1, 1)), q = P(a, 0), b = P(a + 0.01, 0), c = P(a - 0.01, 0); return [q[1], Math.atan2(b[1] - c[1], b[0] - c[0]) / F.D2R]; } };
}

/** the readout's origin icons: a grey self disc, a red viral hexagon with spikes, and, for a mutated peptide, the self
 *  disc with one red dot in it: one residue changed, as in the picture */
function originIcon(p, { kind, x, y, r = 6 }) {
  const lw = Math.max(0.9, r * 0.15);
  if (kind === 'self') return solid(p, F.circleD(x, y, r * 0.66), 'pep', { size: r * 1.3, line: true, lw }).grp;
  if (kind === 'viral') {
    // the capsid's hexagon with a short club on each side
    const grp = g(p), hot = ROLE.hot;
    let spikes = '', clubs = '';
    for (let i = 0; i < 6; i++) {
      const a = i * 60 + 30, [ax, ay] = F.polar(x, y, r * 0.6, a), [bx, by] = F.polar(x, y, r * 1.12, a);
      spikes += `M${fx(ax)},${fx(ay)}L${fx(bx)},${fx(by)}`;
      clubs += F.circleD(bx, by, r * 0.2);
    }
    el('path', { d: spikes, stroke: hot.sh, 'stroke-width': fx(Math.max(1.1, r * 0.2)), fill: 'none' }, grp);
    el('path', { d: clubs, fill: hot.sh }, grp);
    solid(grp, F.roundedD(Array.from({ length: 6 }, (_, i) => F.polar(x, y, r * 0.84, i * 60)), r * 0.16), 'hot', { size: r * 1.6, line: true, lw });
    return grp;
  }
  const grp = g(p);
  solid(grp, F.circleD(x, y, r * 0.84), 'pep', { size: r * 1.7, line: true, lw });
  solid(grp, F.circleD(x + r * 0.17, y - r * 0.19, r * 0.47), 'hot', { size: r * 0.94, line: true, lw: lw * 0.7 });
  return grp;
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
[data-figure="${ID}"] :is([data-mp-open="tcell"] .mp-own-tcell, [data-mp-open="nk"] .mp-own-nk, [data-mp-open="groove"] .mp-own-groove) { visibility: hidden !important; }
[data-figure="${ID}"] .mp-ink { visibility: hidden; }
[data-figure="${ID}"] :is([data-mp-open="tcell"] .mp-ink-tcell, [data-mp-open="nk"] .mp-ink-nk) { visibility: inherit; }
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
    ['protein', 'proteasome', 'fragment', 'readout'],
    ['peptidase', 'fragment', 'proteasome', 'readout'],
    ['tap', 'plug', 'er', 'mhcER', 'fragment'],
    ['groove', 'pepA', 'pepB', 'mhcER', 'erap', 'er', 'tap', 'plug'],
    ['window', 'gone', 'readout', 'vesicle', 'er', 'mhcER', 'plug'],
    ['tcell', 'tcr', 'pmhc', 'nk', 'window', 'readout', 'plug'],
  ];
  const names = F.namer(ctx, {
    chars: 40,
    order: () => ORDER[stepIdx()] || ORDER[0],
    // a cell's card takes the place of its label; the groove's lies on the peptide it has released
    onChange: (rec) => { if (st) st.root.dataset.mpOpen = rec?.kind || ''; follow(null); placeCard(rec); },
  });
  /**
   * A card its part seats: the kit has drawn it, and before it is painted its frame and plate go where they hide nothing
   * they speak of. rec.seat(rec), read each time the card opens → null (as the kit places it) or
   *   follow  a node whose outline is drawn in place of a frame, which would run into a neighbour; trim: { from, open } as follow() takes them
   *   l | r | cx, t | b: the plate's left or right edge or its middle; its top or its foot (left out: as placed)
   *   stem    the x at which a plumb stem joins the plate to the frame; or its two ends; false: none; without it, the shortest
   */
  function placeCard(rec) {
    const s = rec?.seat?.(rec), layer = s && st?.root.querySelector('.fk-card'), plate = layer?.querySelector('.fk-card-plate');
    if (!plate) return;
    const num = (n, ...ks) => ks.map((k) => Number(n.getAttribute(k))), frame = layer.firstElementChild;
    let box, circle = null;
    if (s.follow) { frame.remove(); follow(s.follow, s.trim); box = [rec.rb.x0, rec.rb.y0, rec.rb.x1, rec.rb.y1]; }
    else if (frame.tagName === 'circle') { circle = num(frame, 'cx', 'cy', 'r'); const [x, y, r] = circle; box = [x - r, y - r, x + r, y + r]; }
    else { const [x, y, w, h] = num(frame, 'x', 'y', 'width', 'height'); box = [x, y, x + w, y + h]; }
    const [x0, y0, w, h] = num(plate, 'x', 'y', 'width', 'height'), X = s.l ?? (s.r != null ? s.r - w : s.cx != null ? s.cx - w / 2 : x0), Y = s.t ?? (s.b != null ? s.b - h : y0);
    plate.setAttribute('x', fx(X)); plate.setAttribute('y', fx(Y));
    const words = layer.querySelector(':scope > g');
    words.setAttribute('transform', `translate(${fx(X - x0)} ${fx(Y - y0)}) ${words.getAttribute('transform') || ''}`);
    layer.querySelector(':scope > .fk-lead')?.remove();
    if (s.stem === false) return;
    const mx = (box[0] + box[2]) / 2, my = (box[1] + box[3]) / 2, above = Y < my, p = [F.clamp(mx, X, X + w), F.clamp(my, Y, Y + h)];
    const to = circle ? F.polar(mx, my, circle[2], Math.atan2(p[1] - my, p[0] - mx) / F.D2R) : [F.clamp(p[0], box[0], box[2]), F.clamp(p[1], box[1], box[3])];
    const drop = (x) => { const v = circle ? Math.sqrt(Math.max(0, circle[2] ** 2 - (x - mx) ** 2)) : my - box[1]; return [[x, above ? Y + h : Y], [x, above ? my - v : my + v]]; };
    el('path', { d: polyD(Array.isArray(s.stem) ? s.stem : s.stem ? drop(s.stem) : [p, to]), class: 'fk-lead' }, layer);
  }
  /** The outline of a part that touches its partner, or fills its window: a line that follows it 3 px out, where a ring would
   *  cross both. It lies under all that is drawn after the part, so it ends where the partner begins. In the
   *  part's units: from, the height above which it is not drawn; open, the discs [x, y, r] it leaves clear. null: takes the
   *  last one away. */
  let trace = null;
  function follow(node, { from = null, open = [] } = {}) {
    trace?.remove(); trace = null;
    if (!node) return;
    const AIR = 3, W = 1.5, back = node.getScreenCTM().inverse(), k0 = Math.hypot(back.a, back.b), b = node.getBBox(), m = 12, area = { x: b.x - m, y: b.y - m, width: b.width + 2 * m, height: b.height + 2 * m };
    // (what is clipped lies inside the rest of it)
    const bare = (q) => { for (let p = q; p !== node; p = p.parentNode) if (p.hasAttribute('clip-path')) return false; return !q.closest('clipPath, defs, mask, .fk-hitpad'); };
    const parts = [...node.querySelectorAll('path, circle, ellipse, rect')].filter(bare).map((q) => {
      const cs = getComputedStyle(q), t = back.multiply(q.getScreenCTM()), k = Math.hypot(t.a, t.b) || 1;
      return cs.visibility === 'hidden' ? null : { q, t: `matrix(${[t.a, t.b, t.c, t.d, t.e, t.f].map((v) => v.toFixed(4)).join(' ')})`, k, filled: cs.fill !== 'none', line: cs.stroke !== 'none' ? parseFloat(cs.strokeWidth) || 0 : 0 };
    }).filter(Boolean);
    /** every part of it, d wider all round, in one ink */
    const wider = (p, ink, d) => { for (const { q, t, k, filled, line } of parts) { const c = q.cloneNode(false); for (const a of ['class', 'style', 'id', 'opacity']) c.removeAttribute(a); c.setAttribute('transform', t); Object.assign(c.style, { fill: filled ? ink : 'none', stroke: ink, strokeWidth: `${line + (2 * d) / k}px`, strokeLinejoin: 'round' }); p.append(c); } };
    trace = g(null, { 'pointer-events': 'none', 'aria-hidden': 'true', transform: node.getAttribute('transform') });
    const id = F.uid(E.root, 'trace'), mask = el('mask', { id, maskUnits: 'userSpaceOnUse', ...area }, trace);
    el('rect', { ...area, fill: 'white' }, mask);
    wider(mask, 'black', AIR);
    for (const [cx, cy, r] of open) el('circle', { cx, cy, r, fill: 'black' }, mask);
    let p = trace;
    if (from != null) { el('rect', { ...area, y: from, height: area.y + area.height - from }, el('clipPath', { id: `${id}-c` }, trace)); p = g(trace, { 'clip-path': `url(#${id}-c)` }); }
    wider(g(p, { mask: `url(#${id})` }), INK.type, AIR + W);
    node.before(trace);
  }
  /** The card of a cell that comes in from above: no ring, for its membrane is inked instead; the card stands at the
   *  layout's place for it, and its stem runs to the membrane's nearer face. (Asked for the ring's place each time a card
   *  is drawn; the card is moved once it stands.) */
  const seatCard = (kind, near) => {
    const layer = st?.root.querySelector('.fk-card'), plate = layer?.querySelector('.fk-card-plate'), body = layer?.querySelector(':scope > g'), seat = E?.G.card[kind];
    if (!plate || !seat || names.current?.kind !== kind) return;
    layer.querySelectorAll(':scope > circle, :scope > .fk-lead').forEach((n) => n.remove());
    const [x, y, w, h] = ['x', 'y', 'width', 'height'].map((k) => Number(plate.getAttribute(k))), X = seat.l ?? seat.r - w, Y = seat.t ?? seat.b - h;
    plate.setAttribute('x', fx(X)); plate.setAttribute('y', fx(Y));
    body.setAttribute('transform', `translate(${fx(X - x)} ${fx(Y - y)}) ${body.getAttribute('transform') || ''}`);
    let best = null;
    for (const [u, v] of near()) {
      if (seat.tie && (Math.abs(u - seat.tie) > 3 || v < Y + h)) continue;
      if (u < E.L.x0 + 4 || u > E.L.x1 - 4 || v < (E.G.strip || 4) || (seat.b && (u < X + 14 || u > X + w - 14))) continue;   // (from a card over the cell it runs straight down)
      const a = [seat.tie ? u : F.clamp(u, X + 14, X + w - 14), F.clamp(v, Y, Y + h)], d = Math.hypot(a[0] - u, a[1] - v);
      if (!best || d < best.d) best = { d, a, b: [u, v] };
    }
    if (best) el('path', { d: polyD([best.a, best.b]), class: 'fk-lead' }, layer);
  };
  const seated = (kind, near) => () => { queueMicrotask(() => seatCard(kind, near)); return [near()[0][0], near()[0][1], 8]; };
  const nameOf = (key, fill, extra = {}) => {
    const [n, gl] = NAMES[key];
    return { kind: key, name: n, gloss: typeof gl === 'function' ? () => gl(scen) : gl, fill, ...extra };
  };
  /** the same, its card seated where the layout says while step `on` stands (elsewhere the kit places it) */
  const seatedName = (key, fill, on, extra = {}) => {
    const at0 = () => (stepIdx() === on && E?.G.seat[key]) || null;
    return nameOf(key, fill, { gloss: () => F.wrap(NAMES[key][1], at0()?.chars || 40), seat: at0, ...extra });
  };
  /** the name of a molecule on the surface: on a narrow stage, where they stand close, its outline is drawn, not a frame */
  const windowName = (gloss) => nameOf('window', ROLE.self.text, { pad: 4, gloss, seat: ({ node }) => (E.G.row ? null : { follow: node }) });
  /** the name of a cell that comes in from above, its card broken into lines for the layout's place */
  const cellNamed = (kind, fill, near) => nameOf(kind, fill, { gloss: () => F.wrap(NAMES[kind][1], E.G.card[kind].chars || 40), at: seated(kind, near) });

  // ================================================================ drawing
  /** a part drawn once in each look a step may ask for, one shown at a time: it recedes by colour, so what
   *  lies behind it never shows through. faint: how far the faint look is taken back */
  function looks(p, keys, drawOne, first = '', faint = LOOK.F) {
    const grp = g(p), L = {};
    for (const k of keys) { L[k] = g(grp); const one = () => drawOne(L[k], k === 'F' ? faint : LOOK[k], k); if (first.includes(k)) one(); else soon(one); }
    return { grp, L };
  }
  // The mount draws what step 1 shows; the rest (looks, parts and scenes that are hidden there) is put
  // in idle moments after it, or all at once when a step, a scenario or a layout first asks for it
  let todo = null, idle = null;
  const soon = (work) => { if (todo) todo.push(work); else work(); };
  function drawRest() {
    if (!todo) return;
    idle?.cancel();
    while (todo.length) todo.shift()();
    todo = idle = null;
    names.sync();
  }
  const lookAlpha = (part, k, v) => (v === 'F' && !part.L.F ? (k === 'C' ? 0.55 : 0) : k === v ? 1 : 0);
  const setLook = (part, v) => { for (const k of Object.keys(part.L)) F.setAutoAlpha(part.L[k], lookAlpha(part, k, v)); };
  const hidden = { opacity: 0, style: 'visibility:hidden' };

  function draw(root, L) {
    if (E) { idle?.cancel(); todo = idle = null; }   // (a redraw draws everything)
    const host = hostOf(scen), kA = kindA(scen), shut = scen === 'shuttered', G = geom(L.name, shut), SLOT = G.slots.load, disp = display(scen, G.slots);
    const T = F.tone(host, 'subject'), cyto = mix(T.wash, T.lit, host === 'cancer' ? 0.1 : 0.6), lumen = mix(T.wash, INK.paper, 0.75);
    const e = { root, G, L, host, disp, kA, shut, cyto, lumen, T, st: {}, parts: {}, lab: {} };
    const s = G.s, th = G.th, X0 = L.x0 - 20, X1 = L.x1 + 20;
    /** an interior point's place on the plate at step i */
    e.onStage = (i, p) => [p[0] + G.view[i][0], p[1] + G.view[i][1]];

    // ---- layers (bottom to top)
    e.wide = g(root, { transform: at(0, 0) });
    const ground = g(e.wide);
    e.inner = g(e.wide);
    const erL = g(e.inner), wayL = g(e.inner), protL = g(e.inner), fragL = g(e.inner), tapL = g(e.inner), survL = g(e.inner), virL = g(e.wide);
    e.surface = g(e.wide);
    const moveL = g(e.wide);
    e.n4 = g(root, hidden);
    e.n6 = g(root, hidden);
    const cellsL = g(root), readL = g(root);
    e.labs = g(root);

    // ---- the cell: its cytoplasm fills the plate; the outside is laid over it with the surface membrane
    el('rect', { x: X0, y: -20, width: X1 - X0, height: G.H + 40, fill: cyto, class: 'fk-ground' }, ground);
    if (G.head) F.caps(readL, G.head[0], G.head[1], (G.name === 'compact' ? SCEN_SHORT : SCEN_NAME)[scen], { fill: T.text });

    // ---- the ER: a sac, flatter ones folded round it, ribosomes on their outer faces, and empty class I on its floor
    const er = e.er = sacOf(G.er.front), folds = G.er.folds.map((q) => foldOf(er.line, q)), eth = G.er.th;
    const wall = looks(erL, ['C', 'F'], (p, emph, k) => drawSacs(e, p, { front: er.line, folds, studs: k === 'F' ? [] : G.er.studs, th: eth, emph }), G.row ? 'F' : '');   // (its ribosomes lie outside the views that show it faint)
    names.add(wall.grp, nameOf('er', T.text));
    /** a foot on the sac's floor */
    const footIn = (S, x, t) => { const [y, sl] = S.floor(x); return [x, y - t / 2 / Math.cos(sl * F.D2R), sl]; };
    e.erMols = G.mhc.map((x, i) => {
      const [, y, steep] = footIn(er, x, eth), sl = F.clamp(steep, -9, 9), [, lean, size] = STAND[(i * 5 + 1) % 12], k0 = i === G.k0;
      const m = looks(erL, ['C'], (p, emph) => classOne(p, { x, y, s: s * (k0 ? 1 : size), th: eth, emph, tilt: sl + (k0 ? 0 : lean) }));
      soon(() => names.add(m.grp, nameOf('mhcER', ROLE.self.text, { pad: 4 })));
      return { ...m, foot: [x, y], crest: [x + Math.sin((sl + (k0 ? 0 : lean)) * F.D2R) * 7.5 * s, y - 7.5 * s * (k0 ? 1 : size)] };
    });
    e.parts.er = [wall];
    e.parts.mhcER = e.erMols;
    // (a narrow stage sees another stretch of the ER at step 5, with empty class I of its own)
    e.parts.mhc5 = (G.mhc5 || []).map((x, i) => {
      const [, y, steep] = footIn(er, x, eth), [, lean, size] = STAND[(i * 4 + 2) % 12];
      const m = looks(erL, ['C'], (p, emph) => classOne(p, { x, y, s: s * Math.min(1, size), th: eth, emph, tilt: steep + lean }));
      soon(() => names.add(m.grp, nameOf('mhcER', ROLE.self.text, { pad: 4 })));
      return m;
    });

    // ---- new capsids (infected cells): some at each station
    e.vir = {};
    for (const [k, list] of Object.entries(G.capsids)) {
      e.vir[k] = g(virL);
      if (infected(scen)) capsids(e.vir[k], list);
    }

    // ---- the way the fragments go
    e.way = F.arrow(wayL, G.way.a, { color: mix(T.wash, INK.type2, 0.7), w: 1.6, head: 9 });

    // ---- proteins and the proteasome
    e.st.prot = g(protL);
    // its axis: ang -90 lies along x (mouth on the left), 0 along y (mouth on top)
    const PR = G.prot, L2 = 10.6 * PR.s, ax = PR.ang === 0 ? [0, 1] : [1, 0];
    e.mouthIn = [PR.x - ax[0] * (L2 - 10), PR.y - ax[1] * (L2 - 10)];
    e.exit = [PR.x + ax[0] * L2, PR.y + ax[1] * L2];
    const protRole = (i) => (infected(scen) && VIRAL_PROT.includes(i) ? 'hot' : 'pep');
    e.proteins = G.proteins.map(([x, y, rx, ry], i) => {
      const role = protRole(i), wrap = g(e.st.prot, { transform: at(x, y) });
      const one = () => { F.foldedProtein(wrap, { x: 0, y: 0, rx, ry, n: 21 + (i % 3), seed: 4 + i * 7, role, marks: scen === 'mutated' && i === 0 ? [{ i: 9, role: 'hot', r: 1.3 }] : [] }); names.add(wrap, nameOf('protein', ROLE[role].text, { pad: 4 })); };
      if (i > 1) one(); else soon(one);   // (the first two are gone when step 1 rests)
      return { wrap, home: [x, y] };
    });
    // the second protein in the mouth: part of it still folded, the rest a chain already inside
    const N = G.enter;
    e.enter = g(e.st.prot, hidden);
    F.beadChain(e.enter, { along: N.along, n: N.n, r: G.bead.r, role: protRole(1) });
    F.foldedProtein(e.enter, { x: N.x, y: N.y, rx: N.rx, ry: N.ry, n: 17, seed: 11, role: protRole(1), marks: scen === 'mutated' ? [{ i: 7, role: 'hot', r: 1.35 }] : [] });
    names.add(e.enter, nameOf('protein', ROLE[protRole(1)].text, { pad: 4, gloss: `A protein on its way into the proteasome: its chain is unfolded as it goes in.${scen === 'mutated' ? ' It carries the mutation (vermilion).' : ''}` }));
    const barrel = looks(protL, ['S', 'C', 'F'], (p, emph) => F.proteasome(p, { x: PR.x, y: PR.y, s: PR.s, ang: PR.ang, emph }), 'S');
    barrel.grp.setAttribute('data-mp', 'proteasome');
    names.add(barrel.grp, seatedName('proteasome', INK.type, 0));
    e.parts.prot = [barrel];

    // ---- the fragments
    e.st.frag = g(fragL);
    const step = G.bead.step, r = G.bead.r;
    e.frags = LEN.map((n, i) => {
      const [hx, hy, ha] = G.frags[i], surv = i === A || i === B;
      let kind = 'self';
      if (i === A) kind = kA;
      else if (infected(scen) && VIRAL_FRAGS.includes(i)) kind = 'viral';
      const pts = strand(n, step, { bend: surv ? 0.16 : [-0.9, 0, 0.7, -0.8, 0.5, 0, 0.8, -0.9, 0.6, -0.5][i], swing: surv ? 0.2 : 0.34, seed: i });
      const wrap = g(surv ? survL : e.st.frag, { transform: `translate(${fx(e.exit[0])} ${fx(e.exit[1])}) rotate(${ha}) scale(0.3)`, ...hidden });
      const eaten = !surv && G.pepOn.includes(i);
      const sizes = i === A || i === B ? [n] : eaten ? [...Array(EATEN).fill(1), n - EATEN] : CUTS[i];
      const at0 = pts[EATEN], enzyme = [at0[0] - G.pepR * 0.62, at0[1]];
      // whole until it is cut
      const whole = g(wrap), pieces = [];
      const beads = (p, a, b) => residues(p, { pts: pts.slice(a, b), r, kind, neoAt: TRIM + 4 - a, square: i === B });
      beads(whole, 0, n);
      let i0 = 0;
      if (!surv) sizes.forEach((sz, k) => {
        const own = pts.slice(i0, i0 + sz), mid = [own.reduce((a, q) => a + q[0], 0) / sz, own.reduce((a, q) => a + q[1], 0) / sz];
        const pg = g(wrap, hidden), a = i0;
        soon(() => beads(pg, a, a + sz));
        // where a cut piece drifts to, and its turn
        let to = [0, 0], turn = 0;
        if (eaten && k < EATEN) { const q = F.polar(enzyme[0], enzyme[1], G.pepR * [1.56, 1.98, 1.5, 1.62][k], [184, 208, 232, 272][k]); to = [q[0] - mid[0], q[1] - mid[1]]; }
        else if (!eaten) { to = [(k - (sizes.length - 1) / 2) * r * 0.9, (k % 2 ? 1 : -1) * r * (0.9 + 0.5 * ((i + k) % 3))]; turn = (k % 2 ? 1 : -1) * (12 + 7 * ((i + 2 * k) % 4)); }
        const pose = (v, q) => `translate(${fx(v[0])} ${fx(v[1])}) rotate(${fx(q)} ${fx(mid[0])} ${fx(mid[1])})`;
        const rest = pose([0, 0], 0);
        pg.setAttribute('transform', rest);
        pieces.push({ grp: pg, rest, cut: pose(to, turn) });
        i0 += sz;
      });
      names.add(wrap, nameOf('fragment', kind === 'viral' ? ROLE.hot.text : ROLE.pep.text, { pad: 4, gloss: `A short piece of a protein, ${n} amino acids long (8 to 14 here).${kind === 'viral' ? ' It comes from a viral protein.' : kind === 'neo' ? ' It carries the changed residue.' : ''}` }));
      const rad = (ha * Math.PI) / 180, place = ([u, v]) => [hx + Math.cos(rad) * u - Math.sin(rad) * v, hy + Math.sin(rad) * u + Math.cos(rad) * v];
      const fr = { wrap, whole, pieces, home: [hx, hy, ha], n, kind, pts: pts.map(place) };
      if (eaten) {
        fr.pepAt = place(enzyme);
        fr.pep = g(e.st.frag, hidden);
        soon(() => { F.peptidase(fr.pep, { x: fr.pepAt[0], y: fr.pepAt[1], r: G.pepR, ang: ha }); names.add(fr.pep, nameOf('peptidase', INK.type, { pad: 6 })); });
      }
      return fr;
    });

    // ---- TAP (and, shuttered, its plug and ⊣)
    // a point of it on the page, u along its channel into the ER, v across
    const tc = Math.cos(G.tap.ang * F.D2R), ts = Math.sin(G.tap.ang * F.D2R);
    e.tapAt = (u, v = 0) => [G.tap.x + (u * tc - v * ts) * G.tap.k, G.tap.y + (u * ts + v * tc) * G.tap.k];
    const pump = looks(tapL, ['S', 'C', 'F'], (p, emph, k) => blockedTap(p, { ...G.tap, shut, emph, mark: k === 'S', stopped: [A, B].map((i) => e.frags[i].wrap) }), G.row ? 'F' : '', 0.1);
    pump.grp.setAttribute('data-mp', 'tap');
    names.add(pump.grp, shut ? nameOf('tap', ROLE.rcpt.text, { pad: 6 }) : seatedName('tap', ROLE.rcpt.text, 2, { pad: 6 }));
    e.parts.tap = [pump];

    // ---- the surface: the outside, the membrane, and the molecules on it (the loaded one comes from the ER)
    const sv = G.surf[5], wave = swell(G.row ? 3 : 1.6, G.row ? 420 : 300, 0.9), xa = X0 - Math.max(0, sv[0]) - 40, xb = X1 - Math.min(0, sv[0]) + 40;
    const mid = [];
    for (let x = xa; x <= xb; x += 10) mid.push([x, G.foot0 + th / 2 + wave(x)]);
    el('path', { d: `${polyD(mid)}L${fx(xb)},${-G.H * 2}L${fx(xa)},${-G.H * 2}Z`, fill: INK.plate, class: 'fk-ground' }, e.surface);
    e.parts.skin = [looks(e.surface, ['S', 'C'], (p, emph) => F.membranePath(p, mid, th, F.membraneTone(host, emph)), 'C')];
    // (the cell's name stands under its membrane and moves down with it)
    if (G.cellName) { e.cellName = g(root, { transform: at(0, 0) }); F.caps(e.cellName, G.cellName[0], G.foot0 + th + G.cellName[1], SCEN_NAME[scen], { fill: T.text }); }
    /** where slot i stands on the plate at step 5 */
    const slotAt = (i) => { const x = G.slot(i); return [x, G.foot + wave(x - sv[0])]; };
    e.slotAt = slotAt;
    const rank = g(e.surface);
    e.mols = disp.slice(0, G.n).map((k, i) => {
      if (!k || i === SLOT) return null;
      const [px, py] = slotAt(i), w = g(rank, hidden), [, lean, size] = STAND[i];
      if (k !== 'self') w.setAttribute('data-mp', 'window-hot');
      const top = [px + Math.sin(lean * F.D2R) * 7.7 * s, py - 7.7 * s * size];
      soon(() => {
        classOne(w, { x: px - sv[0], y: py - sv[1], s: s * size, th, kind: k, tilt: lean });
        names.add(w, windowName(`A loaded molecule at the surface, holding a ${k === 'viral' ? 'viral' : 'self'} peptide${k === 'self' ? ', from one of the cell’s own proteins' : ''}, facing out.`));
      });
      return { w, kind: k, top };
    });
    // (shuttered) the places of the molecules that do not come, dashed
    if (shut) {
      e.gone = g(e.surface, hidden);
      soon(() => {
        for (let i = 0; i < G.n; i++) {
          const [px, py] = slotAt(i), w = g(e.gone);
          F.mhc1(w, { x: px - sv[0], y: py - sv[1], s: s * STAND[i][2], dir: -1, absent: true });
          names.add(w, nameOf('gone', INK.type));
        }
      });
    }
    // the travelling one: drawn about its foot, moved from its place in the ER by way of the vesicle to its slot
    if (!shut) {
      e.ves = g(moveL, hidden);
      e.carrier = g(moveL, hidden);
      e.travel = g(moveL, hidden);
      soon(() => {
        classOne(e.travel, { x: 0, y: 0, s, th, kind: kA });
        names.add(e.travel, windowName('The loaded molecule, now at the surface, its peptide facing out.'));
      });
      // a vesicle on its way up, with the next loaded molecule in it; the carrier of the first is one like it
      const V = G.ves, sac = (p, cx, cy, emph) => {
        const ring = F.I.flat(F.I.polar(cx, cy, (a) => (V.r + V.th / 2) * (1 + 0.022 * Math.sin(2 * a + 0.8) + 0.014 * Math.sin(3 * a + 2)), 18, 0.5), 4);
        el('path', { d: polyD(ring, true), fill: lumen, class: 'fk-ground' }, p);
        F.membranePath(p, ring, V.th, F.membraneTone(host, emph), { closed: true });
      };
      // the foot of a molecule that stands in it, from its centre
      e.vesFoot = V.r * 0.985;
      soon(() => {
        sac(e.ves, V.x, V.y, 'context');
        classOne(e.ves, { x: V.x, y: V.y + e.vesFoot, s: s * 0.98, th: V.th, kind: 'self', emph: 'context', tilt: -2 });
        names.add(e.ves, nameOf('vesicle', T.text, { pad: 4 }));
        sac(e.carrier, 0, -e.vesFoot, 'context');
      });
      e.up = g(moveL, hidden);
      for (const run of [V.from, V.to]) if (run) F.arrow(e.up, run, { color: mix(T.wash, INK.type2, 0.7), w: 1.6, head: 9 });
    }

    // ---- shuttered: a killer T cell and an NK cell reach the bare surface
    if (shut) drawReaders(e, cellsL);

    // ---- the readout: what's in the window; the tally
    drawReadout(e, readL);
    drawTally(e, readL);

    // ---- the two larger scenes
    const k0 = e.erMols[G.k0].foot;
    e.src = e.onStage(3, k0);
    drawInside(e, e.n4);
    if (!shut) drawContact(e, e.n6);

    // ---- labels, per step
    drawLabels(e);
    return e;
  }

  /** the ER's sacs: their insides, their membranes and the ribosomes on them */
  function drawSacs(e, p, { front, folds, studs, th, emph }) {
    const tone = F.membraneTone(e.host, emph);
    for (const line of [front, ...folds]) {
      el('path', { d: polyD(line, true), fill: e.lumen, class: 'fk-ground' }, p);
      F.membranePath(p, line, th, tone, { closed: true });
    }
    for (const run of studs) for (const [x, y, r, ang] of studsOn(front, th, run)) F.ribosome(p, { x, y, r, ang, emph });
  }
  function capsids(p, list) {
    list.forEach(([x, y, r], i) => { const v = F.capsid(p, { x, y, r: r * 0.86, ang: i * 23 + 7, emph: 'context' }); names.add(v.grp, nameOf('virus', F.tone('virus').text)); });
  }
  /** residues on a thread: a fragment, or a run of one; its changed residue and its square anchor told apart */
  function residues(p, { pts, r, kind, neoAt = -1, square = false, emph }) {
    F.beadChain(p, { pts, r, role: kind === 'viral' ? 'hot' : 'pep', emph, marks: kind === 'neo' && neoAt >= 0 && neoAt < pts.length ? [{ i: neoAt, role: 'hot', r: 1.25 }] : [] });
    if (square) solid(p, F.shapeD('square', pts[1][0], pts[1][1], r * 1.32), 'pep', { size: 2.6 * r, line: true, lw: 1.1 });
  }
  /** TAP over the dark of its channel and, where a viral protein plugs it, the plug and, on a wide stage, the ⊣ before it
   *  (on a narrow one the fragments it stops lie there; `stopped`: what the plug's card keeps off) */
  function blockedTap(p, { x, y, ang, k, shut, emph, mark = false, stopped = [] }) {
    const own = F.quiet(F.MOL.cd4, emph), dark = el('path', { fill: mix(own.deep, own.core, 0.55) }, p);
    const q = F.tap(p, { x, y, ang, k, plug: shut, emph });
    dark.setAttribute('d', polyD([[-30, -2.6], [-13, -6.4], [15, -3.6], [15, 3.6], [-13, 6.4], [-30, 2.6]].map(([u, v]) => q.at.R(u, v)), true));
    if (shut && mark) {
      const plug = g(p, { 'data-mp': 'plug' }), [bx, by] = q.at.R(-50, 0);
      plug.append(q.plug);
      names.add(plug, seatedName('plug', ROLE.hot.text, 2, { pad: 6, keepOut: [q.grp, ...stopped] }));
      if (!ang) F.blockMark(p, { x: bx, y: by, ang, stem: 20 * k + 4, bar: 24, w: 3 });
    }
    return q;
  }

  /** a label in a group of its own, to fade; its text and leader (opts, read when it is written) may come later */
  function labelIn(p, opts, now = false) {
    const grp = g(p), write = () => F.label(grp, opts());
    if (now) write(); else soon(write);
    return grp;
  }

  // ---------------------------------------------------------------- the readout
  function drawReadout(e, p) {
    const { G, disp } = e, R = G.rd;
    const grp = g(p);
    e.rd = { slots: [], pend: null, fin: null };
    F.caps(grp, R.x, R.capsY, 'What’s in the window', { fill: INK.type2 });
    // the name card's target: the slots and the key only
    const hit = g(grp);
    for (let i = 0; i < 12; i++) {
      const cx = R.x + i * (R.cell + R.gap) + R.cell / 2, cy = R.y + R.cell / 2;
      el('path', { d: rrect(cx, cy, R.cell, R.cell, 5), fill: INK.plate, stroke: INK.frame, 'stroke-width': 1.1 }, hit);
      const k = disp[i];
      if (!k) { e.rd.slots.push(null); continue; }
      const sg = g(hit, hidden);
      el('path', { d: rrect(cx, cy, R.cell, R.cell, 5), fill: INK.paper, stroke: ROLE.self.line, 'stroke-width': 1.1 }, sg);
      originIcon(sg, { kind: k, x: cx, y: cy, r: R.cell * 0.27 });
      e.rd.slots.push(sg);
    }
    // the key: it appears when the slots fill (step 5)
    e.rd.key = g(hit, hidden);
    [['self', 'self'], ['viral', 'viral'], ['neo', 'mutated']].forEach(([k, w], j) => {
      const [x, y] = R.key[j];
      originIcon(e.rd.key, { kind: k, x: x + 6, y: y - 4, r: G.name === 'compact' ? 5.4 : 6 });
      F.text(e.rd.key, x + (G.name === 'compact' ? 15 : 18), y, w, 'fk-gloss', { fill: INK.type2 });
    });
    // under the slots, their status: when they fill (before step 5), then the count and what
    // it means; what the twelve stand for, in every step
    const two = ([a, b], cls, fill) => { const q = g(grp); F.text(q, R.x, R.cy, a, cls, { fill }); if (b) F.text(q, R.x, R.gy, b, 'fk-gloss', { fill: INK.type2 }); return q; };
    e.rd.pend = two(COUNT[e.shut ? 'pendingShut' : 'pending'], 'fk-gloss', INK.type2);
    e.rd.fin = two(COUNT[scen], 'fk-name', scen === 'virus' || scen === 'mutated' ? ROLE.hot.text : INK.type);
    // at step 6 the slot of the molecule that is read has the T cell's ring, and the count's second line says so
    if (!e.shut) {
      e.rd.read = g(grp, hidden);
      el('path', { d: rrect(R.x + G.slots.load * (R.cell + R.gap) + R.cell / 2, R.y + R.cell / 2, R.cell + 4, R.cell + 4, 7), fill: 'none', stroke: F.tone('cd8').line, 'stroke-width': 2 }, e.rd.read);
      e.rd.sub = [e.rd.fin.lastChild, F.text(e.rd.fin, R.x, R.gy, COUNT[scen][1] + RINGED, 'fk-gloss', { fill: INK.type2 })];
    }
    F.setAutoAlpha(e.rd.fin, 0);
    // in the labels' layer, so a pinned name card never sits on it
    F.lines(e.labs, R.x, R.iy, R.chars ? F.wrap(ILLUS, R.chars) : [ILLUS], 'fk-note', { fill: INK.type3 });
    names.add(hit, nameOf('readout', INK.type));
  }

  // ---------------------------------------------------------------- the tally (rule 18)
  function drawTally(e, p) {
    const { G } = e, Tg = G.tally;
    e.tally = { grp: g(p, hidden), shown: [], real: [] };
    const grp = e.tally.grp;
    F.caps(grp, Tg.x, Tg.capsY, 'Fragments in this picture', { fill: INK.type2 });
    // one kit tally per count the steps reach, cross-faded (a seek never runs callbacks)
    e.tally.T = {};
    for (const n of [10, 2, 1, 0]) {
      const tg = g(grp);
      F.tally(tg, { x: Tg.x, y: Tg.y, groups: [{ n, role: 'pep' }, { n: 10 - n, role: 'empty' }], cols: 10, cell: Tg.cell, gap: Tg.gap, shape: 'dot' });
      e.tally.T[n] = tg;
    }
    e.tally.shown = (e.shut ? SHOWN_SHUT : SHOWN).map((str) => { const t = F.text(grp, Tg.x, Tg.shownY, str, 'fk-name', { fill: INK.type }); F.setAutoAlpha(t, 0); return t; });
    const realLine = (str) => { const b = g(grp, hidden); F.text(b, Tg.x, Tg.realY, str, 'fk-gloss', { fill: INK.type2 }); return b; };
    e.tally.real[0] = realLine(REAL);
    e.tally.real[1] = e.shut ? realLine(REAL_SHUT) : e.tally.real[0];
  }

  // The two larger scenes and the shuttered step 6 are set up at once, their groups and the poses they move between
  // (the stepper builds every step when it mounts), and drawn when there is time.
  // ---------------------------------------------------------------- step 4: inside the ER
  function drawInside(e, p) {
    const { G, shut } = e, N = G.n4, s = N.s, small = G.name === 'compact';
    const D = ([x, y]) => [x + (N.dx || 0), y], S = sacOf(N.sac.map(D)), shift = (q) => ({ ...q, from: D(q.from), to: D(q.to) });
    const base = g(p), wall = g(p), pump = g(p);
    // the molecules on the floor; the one that is loaded has its peptide in a second drawing
    const mols = N.mhc.map(([mx, lean, size], i) => {
      const x = D([mx, 0])[0], [fy, sl] = S.floor(x), y = fy - N.th / 2 / Math.cos(sl * F.D2R), tilt = i === N.src ? 0 : sl + lean, w = g(p);
      return { w, tilt, size, foot: [x, y], crest: [x + Math.sin(tilt * F.D2R) * 7.8 * s, y - 7.5 * s * size] };
    });
    const src = mols[N.src], [sx, sy] = src.foot, gy = sy - 7.1 * s, Q = e.in = { src, foot: src.foot, k: G.s / s };
    p.setAttribute('transform', about(src.foot, e.src, Q.k));
    soon(() => {
      el('rect', { x: e.L.x0 - 20, y: -20, width: e.L.x1 - e.L.x0 + 40, height: G.H + 40, fill: e.cyto, class: 'fk-ground' }, base);
      if (infected(scen)) capsids(base, N.vir);
      drawSacs(e, wall, { front: S.line, folds: N.fold ? [foldOf(S.line, shift(N.fold))] : [], studs: N.studs, th: N.th, emph: 'context' });
      names.add(wall, nameOf('er', e.T.text));
      if (!G.row && !shut) return;
      blockedTap(pump, { ...N.tap, x: D([N.tap.x, 0])[0], shut, emph: shut ? 'subject' : 'context', mark: true });
      names.add(pump, nameOf('tap', ROLE.rcpt.text, { pad: 6 }));
    });
    soon(() => mols.forEach(({ w, foot, size, tilt }) => { classOne(w, { x: foot[0], y: foot[1], s: s * size, th: N.th, tilt }); names.add(w, nameOf('mhcER', ROLE.self.text, { pad: 4 })); }));
    // the loupe on that molecule's groove; what stands before it is drawn in groups of its own
    const front = g(p), lp = F.loupe(p, { cx: N.lp.cx, cy: N.lp.cy, r: N.lp.r, from: { x: sx + 0.2 * s, y: sy - 6.9 * s, r: 3.7 * s }, connector: !N.lp.line, layout: G.name });
    if (N.lp.line) { const a = [sx + 0.2 * s, sy - 6.9 * s], b = [N.lp.cx, N.lp.cy], d = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; el('path', { d: polyD([[a[0] + u[0] * 3.7 * s, a[1] + u[1] * 3.7 * s], [b[0] - u[0] * N.lp.r, b[1] - u[1] * N.lp.r]]), stroke: F.PEN, 'stroke-width': 0.9, opacity: 0.7, fill: 'none' }, front); }
    drawGroove(e, lp, N.lp);
    const labs = g(p);
    soon(() => F.label(labs, { ...N.lab.er, name: 'ER', gloss: small ? ['class I is', 'loaded here'] : ['where class I is loaded'], fill: e.T.text, to: null }));
    if (shut) {
      soon(() => {
        for (const [q, f] of [['A', e.frags[A]], ['B', e.frags[B]]]) {
          const [x, y, ang] = N.pile[q], w = g(front, { transform: `translate(${fx(x)} ${fx(y)}) rotate(${ang})` });
          residues(w, { pts: strand(f.n, N.bead.step, { bend: 0.16, swing: 0.2, seed: q === 'A' ? A : B }), r: N.bead.r, kind: f.kind, square: q === 'B' });
          names.add(w, nameOf('fragment', f.kind === 'viral' ? ROLE.hot.text : ROLE.pep.text, { pad: 4 }));
        }
        F.label(labs, small ? { ...N.lab.empty, name: 'Empty class I', gloss: ['stays in the ER'], fill: ROLE.self.text, to: mols[0].crest } : { ...N.lab.empty, name: 'Empty class I stays inside', gloss: ['with no peptide to carry,', 'it is held in the ER'], fill: ROLE.self.text, to: mols[1].crest });
      });
      return;
    }
    // ERAP, with the long fragment's start in its cleft and the two residues it has taken off; what is left goes on to
    // the groove (the fragment stays drawn in the cleft, paler, and an arrow leads on)
    const P = N.erap, { r, step } = N.bead, nA = LEN[A], x0 = P.x + P.r * 0.5, hue = ROLE_OF[e.kA];
    const run = strand(nA - TRIM, step, { bend: 0.1, swing: 0.22, seed: 3 }), line = run.map(([u, v]) => [x0 + u - run[0][0], P.y + v - run[0][1]]), last = line[line.length - 1];
    const pep = { r, kind: e.kA, neoAt: 4 };
    for (const k of ['whole', 'kept', 'cut', 'A', 'B', 'erap', 'full']) Q[k] = g(front, hidden);
    front.insertBefore(Q.full, front.firstChild);   // the loaded molecule takes the empty one's place, under what moves
    Q.labErap = g(labs, hidden);
    soon(() => {
      F.peptidase(Q.erap, { x: P.x, y: P.y, r: P.r, ang: 0 });
      names.add(Q.erap, nameOf('erap', INK.type, { pad: 6 }));
      for (const [d, a] of [[1.5, 196], [1.62, 238]]) F.beadChain(Q.cut, { pts: [F.polar(P.x, P.y, P.r * d, a)], r, role: hue });
      residues(Q.kept, { ...pep, pts: line, emph: 'context' });
      F.arrow(Q.kept, N.on, { color: mix(e.T.wash, INK.type2, 0.7), w: 1.6, head: 8 });
      names.add(Q.kept, nameOf('fragment', ROLE[hue].text, { pad: 4, gloss: 'It came in 11 amino acids long. ERAP has cut two from its start, which leaves nine: the length class I takes.' }));
      F.label(Q.labErap, { ...N.lab.erap, name: 'ERAP', gloss: ['trims one too long'], fill: INK.type, to: null });
    });
    soon(() => {
      // the two that move: A, whole and then trimmed; B
      const moving = (n) => strand(n, step, { bend: 0.1, swing: 0.2, seed: 1 });
      residues(Q.whole, { ...pep, neoAt: 4 + TRIM, pts: [[x0 - 2 * step, P.y - 1], [x0 - step, P.y + 1], ...line] });
      residues(Q.A, { ...pep, pts: moving(nA - TRIM) });
      residues(Q.B, { r, kind: 'self', square: true, pts: moving(LEN[B]) });
      classOne(Q.full, { x: sx, y: sy, s, th: N.th, kind: e.kA });
      names.add(Q.full, nameOf('window', ROLE.self.text, { pad: 4, gloss: 'Class I with its peptide bound, ready to leave the ER.' }));
    });
    const mid = [(line[0][0] + last[0]) / 2, (line[0][1] + last[1]) / 2], k = (9 * 0.3 * s) / (9 * step), pose = (x, y, a, z = 1) => `translate(${fx(x)} ${fx(y)}) rotate(${fx(a)}) scale(${fx(z)})`;
    Q.pose = {
      A0: pose(mid[0], mid[1], Math.atan2(last[1] - line[0][1], last[0] - line[0][0]) / F.D2R), A1: pose(sx + 0.1 * s, gy, 0, k),
      B0: pose(mid[0] + 4 * step, mid[1] - 9 * r, 6), B1: pose(sx + 0.1 * s, gy - 3, 0, k * 1.15), B2: pose(sx - 2.4 * s, gy - 4.6 * s, -12, k * 1.4),
    };
  }

  /** the groove from above, and what tries it */
  function drawGroove(e, lp, P) {
    const { u, gy } = P, I = g(lp.inner), small = e.G.name === 'compact', Q = e.in;
    soon(() => {
      const gt = F.grooveTop(I, { x: 0, y: gy, u, pockets: ['round', 'round'] });
      gt.grp.setAttribute('data-mp', 'groove');
      names.add(gt.grp, nameOf('groove', ROLE.self.text, { seat: () => ({ follow: gt.grp }) }));
    });
    if (e.shut) {
      soon(() => F.label(lp.labels, { x: P.cx, y: P.cy - (small ? 0.56 : 0.58) * P.r, anchor: 'middle', name: 'No peptide arrives', gloss: ['TAP is blocked, so the', 'groove stays empty'], fill: ROLE.self.text, to: null }));
      return;
    }
    const roleA = ROLE_OF[e.kA], faceA = e.kA === 'viral' ? 'TST' : e.kA === 'neo' ? 'MTM' : 'MMM', fillA = roleA === 'hot' ? ROLE.hot.text : ROLE.pep.text;
    // the poses, about the groove's residue 5
    const lane = -2.75 * u;
    Q.top = {
      in: `translate(0 ${fx(gy + lane)}) rotate(0) scale(1)`,
      seat: `translate(0 ${fx(gy)}) rotate(0) scale(1)`,
      askew: `translate(${fx(0.2 * u)} ${fx(gy - 0.24 * u)}) rotate(-3) scale(1.05)`,
      out: `translate(${fx(0.5 * u)} ${fx(gy + lane + 0.1 * u)}) rotate(-5) scale(0.96)`,
    };
    Q.topB = g(lp.inner, { transform: Q.top.in, ...hidden });
    Q.topA = g(lp.inner, { transform: Q.top.in, ...hidden });
    const pB = g(Q.topB, { class: 'mp-own-groove' });
    Q.underA = g(Q.topA, hidden);   // what its face throws on the floor, once it is down
    const pA = g(Q.topA);
    Q.noB = F.verdictMark(g(Q.topB, { class: 'mp-own-groove' }), { x: -3.75 * u, y: -0.72 * u, kind: 'no', s: Math.max(12, 0.46 * u), color: INK.type, w: 2 });
    Q.shadeA = g(Q.topA, hidden);   // the rim's shade on its anchors, once they are down
    Q.fits = g(lp.labels, hidden);
    Q.labB = g(lp.labels, hidden);
    soon(() => {
      // B: square anchor at residue 2; A: circle anchors, nine residues
      F.peptideTop(pB, { u, anchors: ['square', 'circle'], face: 'MMM', role: 'pep' }).shades.forEach((sh) => sh.remove());
      names.add(pB, nameOf('pepB', ROLE.pep.text));
      const pt = F.peptideTop(pA, { u, anchors: ['circle', 'circle'], face: faceA, role: roleA, mutant: e.kA === 'neo' ? 5 : null, seated: true });
      Q.shadeA.append(...pt.shades);
      Q.underA.append(pt.under);
      names.add(pA, nameOf('pepA', fillA, { gloss: `Nine residues; its circle anchors (residues 2 and 9) sit down in the round pockets.${e.kA === 'viral' ? ' A viral peptide.' : e.kA === 'neo' ? ' The changed residue is vermilion.' : ''}` }));
      // the ruler under the groove, and the outcomes, centred in the loupe
      const ry = gy + (F.GROOVE.hh + 0.1) * u + (small ? 8 : 9), up = small ? 4 : 5;
      const [rx0, ryy] = lp.map(-4.35 * u, ry), [rx1] = lp.map(4.35 * u, ry), low = ryy + 15 + (small ? 18 : 23);
      el('path', { d: `M${fx(rx0)},${fx(ryy - up)}Q${fx(rx0)},${fx(ryy)} ${fx(rx0 + 5)},${fx(ryy)}H${fx(rx1 - 5)}Q${fx(rx1)},${fx(ryy)} ${fx(rx1)},${fx(ryy - up)}`, fill: 'none', stroke: INK.lead, 'stroke-width': 1.1 }, Q.fits);
      F.caps(Q.fits, (rx0 + rx1) / 2, ryy + (small ? 14 : 15), '9 amino acids', { anchor: 'middle', fill: INK.type2 });
      F.label(Q.fits, { x: P.cx, y: low, anchor: 'middle', name: 'Both anchors fit', gloss: ['it stays bound'], fill: fillA, to: null });
      F.verdictMark(Q.fits, { x: P.cx - 70, y: low - 5, kind: 'yes', s: 13, color: fillA, w: 2.2 });
      F.label(Q.labB, { x: P.cx, y: P.cy - (small ? 0.72 : 0.7) * P.r, anchor: 'middle', name: small ? 'Square anchor' : 'Square anchor, round pocket', gloss: [small ? 'doesn’t fit: released' : 'released; the next one tries'], fill: INK.type, to: lp.map(0.5 * u - 2.9 * u, gy + lane + 0.02 * u) });
    });
  }

  // ---------------------------------------------------------------- step 6: the contact
  function drawContact(e, p) {
    const { G, disp } = e, N = G.n6, { s, th, cx } = N, self = scen === 'healthy', X0 = e.L.x0 - 20, X1 = e.L.x1 + 20;
    // (the T cell comes to rest at the same height whether its receptor closes or is held off: then the surface lies
    // lower. low: on the phone the whole scene does, over a self peptide, and fills the plate)
    const up = self ? -OFF * s : 0, low = (self && N.low) || 0, yT = N.yT + low - up, yB = yT + F.SYN.gap * s;
    const Q = e.on = { foot: [cx, yB], k: G.s / s, away: at(0, G.row ? -N.yT - 160 : -G.strip), rest: at(0, up) };
    p.setAttribute('transform', about(Q.foot, e.slotAt(G.slots.load), Q.k));
    const base = g(p), row = g(p);
    // the killer T cell, with its receptors; the one at the contact is the subject
    Q.cell = g(p, { 'data-mp': 'tcell' });
    Q.rcpt = g(p, { 'data-mp': 'tcr' });
    const mine = g(p, { 'data-mp': 'pmhc' });
    if (!self) Q.ring = g(p, hidden);
    const top = g(p), labs = g(p);
    Q.labs = g(labs, hidden);
    soon(() => {
      // the cell that is read: its surface and what stands on it
      const w0 = swell(3.4, 460, 2.2), y = (x) => yB + w0(x) - w0(cx), mid = [];
      for (let x = X0 - 20; x <= X1 + 20; x += 8) mid.push([x, y(x) + th / 2]);
      el('rect', { x: X0, y: -20, width: X1 - X0, height: G.H + 40, fill: INK.plate, class: 'fk-ground' }, base);
      el('path', { d: `${polyD(mid)}V${G.H + 40}H${fx(X0 - 20)}Z`, fill: e.cyto, class: 'fk-ground' }, base);
      F.membranePath(base, mid, th, F.membraneTone(e.host, 'context'));
      if (infected(scen)) capsids(base, N.vir);
      let other = null;
      for (const [di, dx] of N.near) {
        const i = G.slots.load + di, k = disp[i], [, lean, size] = STAND[i], w = g(row), hot = k === 'viral';
        const m = classOne(w, { x: cx + dx, y: y(cx + dx), s: s * size, th, kind: k, tilt: lean, emph: hot ? 'subject' : 'context' });
        names.add(w, nameOf('window', ROLE.self.text, { pad: 4, gloss: `A loaded molecule at the surface, holding a ${hot ? 'viral' : 'self'} peptide, facing out.` }));
        if (hot) other = m;
      }
      const arc = cellArc(Q.cell, { entity: 'cd8', own: 'tcell', cx, yb: yT, R: N.R, th, top: G.strip ? G.strip - 3 - up : -30 });
      for (const dx of N.side) { const x = cx + dx, [fy, sl] = arc.face(x); F.tcr(g(Q.cell, { transform: `rotate(${fx(sl)} ${fx(x)} ${fx(fy)})` }), { x, y: fy, s, th: th / s, dir: 1, emph: 'context', labels: false }); }
      names.add(Q.cell, cellNamed('tcell', F.tone('cd8').text, () => arc.faces.flat().map(([u, v]) => [u, v + up])));
      const tc = F.tcr(Q.rcpt, { x: cx, y: yT, s, th: th / s, dir: 1, labels: false });
      names.add(Q.rcpt, nameOf('tcr', ROLE.ink.text, { at: () => [cx, yT + up + 4.9 * s, 5.7 * s], keepOut: [mine], // (its outline is open at the contact, and stays out of the gaps between its stalks)
        seat: () => ({ follow: Q.rcpt, trim: { from: yT + 1, open: [self ? [cx, m.top[1] - 0.62 * s, 0.6 * s] : [cx, m.top[1] - 0.2 * s, 2.5 * s], [cx - 0.6 * s, yT + 1.9 * s, 2.45 * s], [cx + 0.4 * s, yT + 2.3 * s, 2.3 * s]] }, stem: false }) }));
      const m = classOne(mine, { x: cx, y: yB, s, th, kind: e.kA });
      names.add(mine, nameOf('pmhc', ROLE.self.text, { gloss: `Class I holding its peptide: ${e.kA === 'viral' ? 'a viral one' : e.kA === 'neo' ? 'the neoantigen, its changed residue raised' : 'a self peptide'}. What the receptor reads.` }));
      if (!self) F.recognition(Q.ring, { x: cx, y: m.top[1] - 0.2 * s, r: 2.55 * s, ang: -4, chipR: 0.68 * s, gap: 0.34 * s });
      if (G.strip) header(e, top);
      // the labels
      const B = N.lab, cmp = G.name === 'compact', col = !G.row, blue = F.tone('cd8').text, hot = ROLE.hot.text;
      if (scen === 'mutated') F.lines(labs, N.neo.x, N.neo.y, F.wrap(NEO_NOTE, N.neo.chars), 'fk-note', { fill: INK.type3 });
      if (N.name) F.caps(labs, N.name[0], yB + th + N.name[1], SCEN_NAME[scen], { fill: e.T.text });
      F.label(Q.labs, { ...B.tcell, name: 'Activated killer T cell', gloss: [self ? 'Nothing to report.' : 'specific for this one peptide'], fill: blue, to: null }).grp.classList.add('mp-own-tcell');
      F.label(Q.labs, { ...B.fit, name: self ? (cmp ? 'Doesn’t fit' : 'Receptor doesn’t fit') : 'Receptor fits', gloss: self ? (cmp ? ['held off:', 'no signal'] : ['held off: no signal']) : ['and holds'], fill: blue, to: B.fit.anchor === 'end' ? [tc.at.alpha[0] - 1.2 * s, tc.at.alpha[1] + 0.3 * s + up] : [tc.at.beta[0] + 1.35 * s, tc.at.beta[1] + 0.4 * s + up] });
      const py = Math.max(B.pep.y, yB + th + 26);   // (clear of the membrane where the surface lies lower)
      // (a neoantigen's leader ends on the bead that changed, coming in between the receptor's loops and the grey beads)
      F.label(Q.labs, { ...B.pep, y: py, via: B.pep.via.map(([x, y0], i) => [x, y0 + (i ? low - up : py - B.pep.y)]), name: { self: 'Self peptide', viral: 'Viral peptide', neo: 'Neoantigen' }[e.kA], gloss: [{ self: 'on class I', viral: 'on class I', neo: 'one changed residue' }[e.kA]], fill: e.kA === 'self' ? ROLE.pep.text : hot, ...(e.kA === 'neo' ? { to: m.bead(B.pep.left ? -160 : -20) } : { dot: false, to: m.pep[B.pep.left ? 0 : 1] }) });
      // the + beside the ring, named
      if (!self) { const [px, pyc] = F.polar(cx, m.top[1] - 0.2 * s, 3.57 * s, -4); F.lines(Q.labs, px + 0.68 * s + 6, pyc - (cmp ? 9 : 3), ['recognition', 'signal'], 'fk-gloss', { fill: ROLE.go.text }); }
      if (other) F.label(Q.labs, { ...B.viral2, name: 'Another viral peptide', gloss: ['read by a different clone'], fill: hot, dot: false, to: col ? other.pep[1] : [other.top[0], other.top[1] - 3] });
    });
  }
  /** on a narrow stage the cells come in from under the strip of readouts, which a hairline closes */
  function header(e, p) {
    const { G } = e, x0 = e.L.x0 - 20, x1 = e.L.x1 + 20;
    el('rect', { x: x0, y: -20, width: x1 - x0, height: G.strip + 20, fill: INK.plate, class: 'fk-ground' }, p);
    el('path', { d: `M${fx(x0)},${G.strip}H${fx(x1)}`, stroke: INK.lead, 'stroke-width': 1, fill: 'none' }, p);
  }

  // ---------------------------------------------------------------- step 6, shuttered: nothing to read
  function drawReaders(e, p) {
    const { G } = e, S = G.shut6, s = G.s, th = G.th, Tq = g(p, { ...hidden, 'data-mp': 'tcell' }), Nq = g(p, { ...hidden, 'data-mp': 'nk' });
    e.readers = { T: Tq, N: Nq, away: at(0, -S.yb - 11 * s), head: G.strip ? g(p, hidden) : null };
    soon(() => {
      const one = (mover, own, entity, C, seed, draw) => {
        const arc = cellArc(mover, { entity, own, cx: C.cx, yb: S.yb, R: C.R, th, seed, top: G.strip ? G.strip - 3 : -30 });
        for (const dx of C.at) { const x = C.cx + dx, [fy, sl] = arc.face(x); draw(g(mover, { transform: `rotate(${fx(sl)} ${fx(x)} ${fx(fy)})` }), { x, y: fy, s, th: th / s, dir: 1, labels: false }, [x, fy, sl]); }
        return arc;
      };
      const T = one(Tq, 'tcell', 'cd8', S.T, 1, F.tcr);
      // the NK cell's inhibitory receptor looks for class I, finds none and sends no brake signal: its chip is empty
      const N = one(Nq, 'nk', 'nk', S.N, 3, (q, o, [x, fy, sl]) => {
        const u = -0.4 * s, v = -th - 1.7 * s, r = Math.max(7, 0.72 * s), c = Math.cos(sl * F.D2R), n = Math.sin(sl * F.D2R);
        F.kir(q, o);
        F.chip(q, { x: x + u, y: fy + v, r, sign: -1, state: 'off' });
        e.readers.chip = { c: [x + u * c - v * n, fy + u * n + v * c], r };
      });
      names.add(Tq, cellNamed('tcell', F.tone('cd8').text, () => T.faces.flat()));
      names.add(Nq, cellNamed('nk', F.tone('nk').text, () => N.faces.flat()));
      if (G.strip) header(e, e.readers.head);
    });
  }

  // ---------------------------------------------------------------- labels at the section's scale
  function drawLabels(e) {
    const { G } = e, Lb = G.lab, p = e.labs, r = G.bead.r;
    const lab = (key, o) => { e.lab[key] = labelIn(p, () => ({ ...Lb[key], ...(typeof o === 'function' ? o() : o) }), /^(prot|frag)/.test(key)); F.setAutoAlpha(e.lab[key], 0); };
    const cmp = G.name === 'compact', col = !G.row; // stacked layouts take the shorter glosses
    // each part's name where the eye is, with a few words on what it does; more on demand
    lab('proteins', { name: 'Proteins', gloss: scen === 'mutated' ? [cmp ? 'one mutated' : 'one carries a mutation'] : cmp ? [] : [infected(scen) ? 'the cell’s and the virus’s' : 'worn out, surplus or faulty'], fill: ROLE.pep.text });
    lab('proteasome', { name: 'Proteasome', gloss: [cmp ? 'cuts proteins' : 'cuts proteins into fragments'], fill: INK.type });
    const fA = e.frags[A], fB = e.frags[B], past = (f, d = r + 2) => { const a = f.pts[f.n - 1], b = f.home, l = Math.hypot(a[0] - b[0], a[1] - b[1]); return [a[0] + ((a[0] - b[0]) / l) * d, a[1] + ((a[1] - b[1]) / l) * d]; };
    /** a leader's end on the near side of a round thing's outline */
    const rim = (c, d) => (box) => { const [x, y] = F.leaderFrom(box, c), l = Math.hypot(x - c[0], y - c[1]); return [c[0] + ((x - c[0]) / l) * d, c[1] + ((y - c[1]) / l) * d]; };
    lab('fragments', { name: 'Fragments', gloss: [col ? 'varied, 8–14 here' : 'of varied length, 8 to 14 here'], fill: ROLE.pep.text, dot: false, to: col ? null : past(e.frags[3]) });   // (on a narrow stage it stands among them)
    const pp = e.frags[9].pepAt, p8 = e.frags[8].pepAt;
    lab('peptidase', { name: 'Peptidases', gloss: ['cut most into amino acids,', 'which are recycled'].slice(0, col ? 1 : 2).map((t) => (col ? t.replace(',', '') : t)), fill: INK.type, dot: false, to: rim(G.row ? p8 : pp, G.pepR) });
    lab('survivors', { name: 'Survivors', gloss: ['on to TAP'], fill: ROLE.pep.text, dot: false, to: col ? null : [past(fA), past(fB)] });   // (between the two)
    // TAP's flank on the label's side
    const S3 = (q) => e.onStage(2, q), R = (u, v) => S3(e.tapAt(u, v));
    lab('tap', () => ({ name: 'TAP', gloss: col ? ['pumps fragments in'] : ['pumps fragments', 'into the ER'], fill: ROLE.rcpt.text, dot: false, to: G.row ? R(-25, 24.5) : R(-25, -24) }));
    lab('er', { name: 'ER', gloss: cmp ? ['class I is', 'loaded here'] : ['where class I is loaded'], fill: e.T.text, to: null });
    if (e.shut) lab('blocked', () => (G.row ? { name: 'TAP blocked: fragments can’t enter', gloss: ['a viral protein plugs it'], fill: ROLE.brake.text, dot: false, to: R(-36, 8.5) } : { name: 'TAP blocked', gloss: ['fragments can’t enter;', 'a viral protein plugs it'], fill: ROLE.brake.text, dot: false, to: R(-38, -8) }));
    lab('wait', { name: 'Empty class I', gloss: [e.shut ? (cmp ? 'stays in the ER' : 'stays inside') : cmp ? 'groove open' : 'waits with its groove open'], fill: ROLE.self.text, to: S3(e.erMols[2].crest) });
    if (!e.shut) {
      const to = e.mols[G.row ? 3 : 0].top;
      lab('window', { name: 'Shop window', gloss: [G.row ? 'class I, peptide facing out, for killer T cells to read' : 'class I, peptide out: 6 of the 12'], fill: ROLE.self.text, dot: false, to: [to[0], to[1] + 2] });
      lab('er5', { name: 'ER', gloss: [], fill: e.T.text, to: null });
      lab('vesicle', { name: 'Vesicle', gloss: cmp ? ['the next class I,', 'up via the Golgi'] : ['carries the next class I up,', 'by way of the Golgi'], fill: e.T.text, to: null });
    }
    if (e.shut) {
      lab('tcellShut', { name: 'Killer T cell', gloss: ['nothing to recognize'], fill: F.tone('cd8').text, to: null });
      lab('none', { name: 'Almost no MHC class I', gloss: ['reaches the surface'], fill: INK.type, to: null });
      lab('nk', { name: 'NK cell', gloss: cmp ? ['missing self', '(Chapter 2)'] : ['missing self (Chapter 2)'], fill: F.tone('nk').text, to: null });
      // the empty chip, named, and what follows from it
      lab('brake', () => ({ name: cmp ? 'No brake' : 'No brake signal', gloss: G.row ? ['no class I to hold it back:', 'it is set off'] : cmp ? ['no class I to', 'hold it back:', 'it is set off'] : ['no class I to hold', 'it back: it is set off'], fill: F.tone('nk').text, dot: false, to: rim(e.readers.chip.c, e.readers.chip.r + 1.5) }));
      e.lab.tcellShut.classList.add('mp-own-tcell');
      e.lab.nk.classList.add('mp-own-nk');
    }
  }

  // ================================================================ the steps
  // the step's station is the subject; the others are context or faint, or out of the picture ('O') once the
  // view has left them, so that nothing out of sight answers the keyboard
  const REST = { prot: 'C', tap: 'F', er: 'F', mhcER: 'O', mhc5: 'O', skin: 'C', free: 'C', frag: 'C', a: 0, vir: 'a' };   // what reset() sets
  const stationsFor = (i, shut, row) => {
    let S = [
      { prot: 'S', free: 'S', frag: 'S', tap: 'F', er: 'F', mhcER: 'O', skin: 'C', a: 0, vir: 'a' },
      { prot: 'C', free: 'C', frag: 'S', tap: 'F', er: 'F', mhcER: 'O', skin: 'C', a: 0, vir: 'a' },
      { prot: 'C', free: 'O', frag: 'F', tap: 'S', er: 'C', mhcER: 'C', skin: 'C', a: 1, vir: 'b' },
      { prot: 'C', free: 'O', frag: 'F', tap: 'S', er: 'C', mhcER: 'C', skin: 'C', a: 1, vir: 'b' },
      { prot: 'O', free: 'O', frag: 'O', tap: 'O', er: 'C', mhcER: 'C', skin: 'S', a: 0, vir: 'c' },
      { prot: 'O', free: 'O', frag: 'O', tap: 'O', er: 'C', mhcER: 'C', skin: 'S', a: 0, vir: 'c' },
    ][i];
    // shuttered: from step 3 on, the blocked TAP with its plug and ⊣ stays the subject
    if (shut) { S = { ...S, a: 0 }; if (i >= 3) S = { ...S, tap: 'S', frag: 'O' }; if (!row && i === 4) S = { ...S, vir: 'd' }; }
    // a column layout leaves the proteasome above the plate from step 3 on
    if (!row && i > 1) S = { ...S, prot: 'O', frag: 'O' };
    if (!row && !shut && i > 3) S = { ...S, mhcER: 'O', mhc5: 'C' };   // (the view is on the ER's shallow stretch)
    return { mhc5: 'O', ...S };
  };
  const fragPose = (x, y, a, k = 1) => `translate(${fx(x)} ${fx(y)}) rotate(${fx(a)}) scale(${k})`;
  const viewAt = ([x, y]) => `translate(${fx(x)} ${fx(y)})`;
  /** the cell's name moves with the surface it stands under, but keeps to the plate's left */
  const nameAt = (i) => at(0, E.G.surf[i][1]);

  /** (shuttered) the ER's labels, written for step 3, go with the view to a later step's place */
  const withView = (i) => { const [a, b] = [E.G.view[i], E.G.view[2]]; return at(a[0] - b[0], a[1] - b[1]); };

  function reset() {
    if (!E) return;
    names.hide();
    const e = E, G = e.G, put = (node, transform) => gsap.set(node, { attr: { transform } });
    put(e.wide, at(0, 0));
    put(e.inner, viewAt(G.view[0]));
    put(e.surface, viewAt(G.surf[0]));
    if (e.cellName) { put(e.cellName, nameAt(0)); F.setAutoAlpha(e.cellName, 1); }
    F.setAutoAlpha([e.wide, e.inner, e.surface], 1);
    for (const [k, list] of Object.entries(e.parts)) list.forEach((q) => setLook(q, REST[k]));
    F.setAutoAlpha([e.st.prot, e.st.frag], EM.C);
    F.setAutoAlpha(e.way, 0);
    for (const [k, v] of Object.entries(e.vir)) F.setAutoAlpha(v, k === 'a' ? 1 : 0);
    e.proteins.forEach((q) => { put(q.wrap, at(q.home[0], q.home[1])); F.setAutoAlpha(q.wrap, 1); });
    F.setAutoAlpha(e.enter, 0);
    e.frags.forEach((f) => {
      put(f.wrap, fragPose(e.exit[0], e.exit[1], f.home[2], 0.3));
      F.setAutoAlpha(f.wrap, 0);
      F.setAutoAlpha(f.whole, 1);
      f.pieces.forEach((pc) => { put(pc.grp, pc.rest); F.setAutoAlpha(pc.grp, 0); });
      if (f.pep) F.setAutoAlpha(f.pep, 0);
    });
    if (!e.shut) {
      F.setAutoAlpha([e.travel, e.ves, e.carrier, e.up], 0);
      put([e.travel, e.carrier], at(e.src[0], e.src[1]));
    }
    e.mols.forEach((m) => { if (m) F.setAutoAlpha(m.w, 0); });
    F.setAutoAlpha(e.gone, 0);
    F.setAutoAlpha([...e.rd.slots.filter(Boolean), e.rd.fin, e.rd.key, e.rd.read], 0);
    if (e.rd.sub) { F.setAutoAlpha(e.rd.sub[0], 1); F.setAutoAlpha(e.rd.sub[1], 0); }
    F.setAutoAlpha(e.rd.pend, 1);
    F.setAutoAlpha([e.tally.grp, ...e.tally.shown, ...e.tally.real], 0);
    for (const [n, tg] of Object.entries(e.tally.T)) F.setAutoAlpha(tg, +n === 10 ? 1 : 0);
    // the larger scenes, once they are drawn
    F.setAutoAlpha([e.n4, e.n6], 0);
    const Q = e.in, C = e.on;
    if (Q) {
      put(e.n4, about(Q.foot, e.src, Q.k));
      if (!e.shut) {
        put(Q.whole, at(0, 0)); put(Q.A, Q.pose.A0); put(Q.B, Q.pose.B0);
        put([Q.topA, Q.topB], Q.top.in);
        F.setAutoAlpha([Q.erap, Q.cut, Q.kept, Q.whole, Q.A, Q.B, Q.full, Q.labErap, Q.topA, Q.topB, Q.noB, Q.shadeA, Q.underA, Q.fits, Q.labB], 0);
        F.setAutoAlpha(Q.src.w, 1);
      }
    }
    if (C) {
      put(e.n6, about(C.foot, e.slotAt(G.slots.load), C.k));
      put([C.cell, C.rcpt], C.away);
      F.setAutoAlpha([C.labs, C.ring], 0);
    }
    if (e.readers) { put([e.readers.T, e.readers.N], e.readers.away); F.setAutoAlpha([e.readers.T, e.readers.N, e.readers.head], 0); }
    F.setAutoAlpha(Object.values(e.lab), 0);
    put([e.lab.er, e.lab.wait], at(0, 0));
  }

  const fade = (tl, el2, v, t, dur = 0.45) => F.fade(tl, el2, v, t, dur);
  /** a fragment's cut pieces take the place of the whole */
  const inPieces = (tl, f, t) => { fade(tl, f.pieces.map((q) => q.grp), 1, t, 0.05); fade(tl, f.whole, 0, t + 0.05, 0.05); };
  const move = (tl, el2, tr, t, dur = 0.9, ease = MOVE) => tl.to(el2, { attr: { transform: tr }, duration: dur, ease }, t);
  const tallyTo = (tl, n, t) => { for (const [k, tg] of Object.entries(E.tally.T)) fade(tl, tg, +k === n ? 1 : 0, t, 0.4); };
  const shownTo = (tl, i, t) => { fade(tl, E.tally.shown[i - 1], 0, Math.max(0, t - 0.4), 0.3); fade(tl, E.tally.shown[i], 1, t, 0.4); };
  const lookTo = (tl, part, v, t, dur = 0.5) => { for (const k of Object.keys(part.L)) fade(tl, part.L[k], lookAlpha(part, k, v), t, dur); };
  const stations = (tl, i, t = 0) => {
    const e = E, G = e.G, S = stationsFor(i, e.shut, G.row), was = i ? stationsFor(i - 1, e.shut, G.row) : REST, fresh = (k) => S[k] !== was[k];
    // (only what changes from the step before)
    for (const k of Object.keys(e.parts)) if (fresh(k)) e.parts[k].forEach((q) => lookTo(tl, q, S[k], t));
    if (fresh('free')) fade(tl, e.st.prot, EM[S.free], t, 0.5);
    if (fresh('frag')) fade(tl, e.st.frag, EM[S.frag], t, 0.5);
    if (fresh('a')) fade(tl, e.way, S.a, t + (S.a ? 0.5 : 0), 0.4);
    if (fresh('vir')) for (const [k, v] of Object.entries(e.vir)) fade(tl, v, k === S.vir ? 1 : 0, t, 0.5);
    // the view follows the fragments
    if (i && G.view[i] !== G.view[i - 1]) move(tl, e.inner, viewAt(G.view[i]), t, 1.1);
    if (i && G.surf[i] !== G.surf[i - 1]) { move(tl, e.surface, viewAt(G.surf[i]), t, 1.1); if (e.cellName) move(tl, e.cellName, nameAt(i), t, 1.1); }
  };
  const labelsOff = (tl, keys, t = 0) => keys.forEach((k) => E.lab[k] && fade(tl, E.lab[k], 0, t, 0.3));
  const labelsOn = (tl, keys, t) => keys.forEach((k) => E.lab[k] && fade(tl, E.lab[k], 1, t, 0.4));
  /** the plate goes over from the section to a larger scene, growing about the molecule both show: the scene is laid
   *  over the section as it comes in, and the section is put out once it is covered */
  const goIn = (tl, scene, Q, src) => {
    const e = E;
    move(tl, scene, at(0, 0), 0, 1.0, F.EASE.fade);
    move(tl, e.wide, about(src, Q.foot, 1 / Q.k), 0, 1.0, F.EASE.fade);
    fade(tl, scene, 1, 0.1, 0.5);
    fade(tl, e.wide, 0, 0.65, 0.05);
    if (e.cellName) fade(tl, e.cellName, 0, 0, 0.2);
  };

  function enterStep(tl, i) {
    const e = E, G = e.G;
    stations(tl, i);
    if (i === 0) {
      // the first protein goes into the proteasome, the second follows and is caught half way in; ten
      // fragments come out
      const [p0, p1] = e.proteins;
      tl.fromTo(p0.wrap, { attr: { transform: at(p0.home[0], p0.home[1]) } }, { attr: { transform: at(e.mouthIn[0], e.mouthIn[1], 0.35) }, duration: 1.1, ease: MOVE }, 0.1);
      fade(tl, p0.wrap, 0, 0.9, 0.3);
      tl.fromTo(p1.wrap, { attr: { transform: at(p1.home[0], p1.home[1]) } }, { attr: { transform: at(G.enter.x, G.enter.y, 0.94) }, duration: 1.0, ease: MOVE }, 0.7);
      fade(tl, e.enter, 1, 1.5, 0.3);
      fade(tl, p1.wrap, 0, 1.7, 0.3);
      e.frags.forEach((f, k) => {
        tl.fromTo(f.wrap, { attr: { transform: fragPose(e.exit[0], e.exit[1], f.home[2], 0.3) } }, { attr: { transform: fragPose(f.home[0], f.home[1], f.home[2], 1) }, duration: 1, ease: MOVE }, 1.3 + k * 0.08);
        fade(tl, f.wrap, 1, 1.3 + k * 0.08, 0.35);
      });
      labelsOn(tl, ['proteasome'], 0.2);
      labelsOn(tl, ['proteins'], 1.4);
      labelsOn(tl, ['fragments'], 2.2);
      fade(tl, [e.tally.grp, e.tally.shown[0]], 1, 2.2, 0.4);
      return;
    }
    if (i === 1) {
      labelsOff(tl, ['proteins', 'proteasome', 'fragments']);
      // eight are cut up, three of them seen in a peptidase's cleft; two survive
      e.frags.forEach((f, k) => {
        if (k === A || k === B) return;
        inPieces(tl, f, 0.4);
        f.pieces.forEach((pc) => tl.to(pc.grp, { attr: { transform: pc.cut }, duration: 0.8, ease: MOVE }, 0.5 + (k % 4) * 0.1));
        fade(tl, f.wrap, f.pep ? 0.8 : 0.5, 0.9 + (k % 4) * 0.1, 0.5);
        if (f.pep) fade(tl, f.pep, 1, 0.2 + (k % 3) * 0.1, 0.4);
      });
      tallyTo(tl, 2, 1.0);
      shownTo(tl, 1, 1.4);
      fade(tl, e.tally.real[0], 1, 1.6, 0.4);
      labelsOn(tl, ['peptidase'], 0.6);
      labelsOn(tl, ['survivors'], 1.4);
      return;
    }
    if (i === 2) {
      labelsOff(tl, ['peptidase', 'survivors']);
      // the cut pieces are left behind for recycling; the survivors go to TAP
      e.frags.forEach((f, k) => { if (f.pep) fade(tl, f.pep, 0, 0.1, 0.4); if (k === 8 || k === 9) fade(tl, f.wrap, 0, 0.1, 0.4); });
      const { ang, k } = G.tap, R = e.tapAt;
      const f = { A: e.frags[A], B: e.frags[B] }, half = (q) => ((q.n - 1) / 2) * G.bead.step;
      const along = (u) => { const [x, y] = R(u, 0); return fragPose(x, y, ang, 1); };
      if (e.shut) {
        ['A', 'B'].forEach((q, j) => move(tl, f[q].wrap, fragPose(...G.pile[q]), 0.6 + j * 0.8, 1.1));
      } else {
        // A passes through into the ER; B follows and is caught in the channel
        move(tl, f.A.wrap, along(-46 - half(f.A) / k), 0.5, 1.0);
        move(tl, f.A.wrap, along(22 + half(f.A) / k), 1.5, 0.8);
        move(tl, f.A.wrap, fragPose(...G.wait), 2.3);
        move(tl, f.B.wrap, along(-46 - half(f.B) / k), 1.6, 1.0);
        move(tl, f.B.wrap, along(-4), 2.6, 0.8);
      }
      shownTo(tl, 2, e.shut ? 1.6 : 3.0);
      if (e.shut) {
        tallyTo(tl, 0, 1.6);
        fade(tl, e.tally.real[0], 0, 1.4, 0.3);
        fade(tl, e.tally.real[1], 1, 1.7, 0.4);
        labelsOn(tl, ['blocked', 'er', 'wait'], 1.6);
      } else {
        labelsOn(tl, ['tap'], 0.9);
        labelsOn(tl, ['er', 'wait'], 3.2);
      }
      return;
    }
    if (i === 3) {
      labelsOff(tl, ['tap', 'blocked', 'er', 'wait']);
      const Q = e.in;
      goIn(tl, e.n4, Q, e.src);
      shownTo(tl, 3, e.shut ? 0.6 : 4.4);
      if (e.shut) return;
      const P = Q.pose;
      // ERAP takes the first two residues off the one that is too long
      fade(tl, [Q.erap, Q.whole, Q.B], 1, 0.3, 0.4);
      fade(tl, Q.labErap, 1, 0.6, 0.4);
      fade(tl, [Q.A, Q.cut], 1, 1.2, 0.2);
      fade(tl, Q.whole, 0, 1.3, 0.2);
      // B tries the groove: it does not seat and is released
      move(tl, Q.B, P.B1, 1.2);
      fade(tl, Q.topB, 1, 1.3, 0.3);
      move(tl, Q.topB, Q.top.askew, 1.5, 0.7);
      fade(tl, Q.noB, 1, 2.2, 0.3);
      move(tl, Q.B, P.B2, 2.6, 0.8);
      fade(tl, Q.B, 0, 3.0, 0.5);
      move(tl, Q.topB, Q.top.out, 2.6, 0.8);
      fade(tl, Q.topB, 0.6, 2.8, 0.6);
      fade(tl, Q.labB, 1, 3.1, 0.4);
      // A tries it: both anchors seat; it stays
      fade(tl, Q.kept, 1, 3.1, 0.4);
      move(tl, Q.A, P.A1, 3.2);
      fade(tl, Q.A, 0, 4.0, 0.3);
      fade(tl, Q.full, 1, 3.9, 0.4);
      fade(tl, Q.src.w, 0, 4.0, 0.3);
      fade(tl, Q.topA, 1, 3.3, 0.3);
      move(tl, Q.topA, Q.top.seat, 3.4, 0.7);
      fade(tl, [Q.shadeA, Q.underA], 1, 4.0, 0.3);
      fade(tl, Q.fits, 1, 4.1, 0.4);
      tallyTo(tl, 1, 4.0);
      return;
    }
    if (i === 4) {
      // back to the section, which the view leaves for the surface
      fade(tl, e.wide, 1, 0, 0.05);
      move(tl, e.wide, at(0, 0), 0, 1.0, F.EASE.fade);
      move(tl, e.n4, about(e.in.foot, e.src, e.in.k), 0, 1.0, F.EASE.fade);
      fade(tl, e.n4, 0, 0.05, 0.4);
      if (e.cellName) fade(tl, e.cellName, 1, 0.7, 0.3);
      e.frags.forEach((f, k) => { if (!e.shut || (k !== A && k !== B)) fade(tl, f.wrap, 0, 0, 0.05); });
      if (e.shut) {
        shownTo(tl, 4, 0.8);
        fade(tl, e.rd.pend, 0, 0.6, 0.3);
        fade(tl, e.rd.fin, 1, 0.8, 0.4);
        fade(tl, e.gone, 1, 0.9, 0.5);
        move(tl, [e.lab.er, e.lab.wait], withView(4), 0.4, 0.05);
        labelsOn(tl, ['er', 'wait', 'none'], 0.9);
        return;
      }
      // the loaded molecule leaves in a vesicle and comes to stand in its slot; the stand-ins appear; the window fills
      const V = G.ves, slot = e.slotAt(G.slots.load), ride = at(V.x, V.y + e.vesFoot);
      fade(tl, e.travel, 1, 0, 0.05);
      fade(tl, e.erMols[G.k0].grp, 0, 0, 0.05);
      fade(tl, e.carrier, 1, 0.5, 0.4);
      move(tl, [e.travel, e.carrier], ride, 0.1, 1.2);
      // (the vesicle goes as far as the membrane, where it opens; the molecule goes on)
      move(tl, [e.travel, e.carrier], at(slot[0], G.foot + G.th / 2 + e.vesFoot + V.r + V.th), 1.3, 0.5);
      fade(tl, e.carrier, 0, 1.75, 0.3);
      move(tl, e.travel, at(slot[0], slot[1]), 1.8, 0.6);
      e.mols.forEach((m, k) => m && fade(tl, m.w, 1, 1.7 + k * 0.05, 0.4));
      fade(tl, e.ves, 1, 2.2, 0.5);
      fade(tl, e.up, 1, 2.4, 0.4);
      e.rd.slots.forEach((sg, k) => sg && fade(tl, sg, 1, 2.0 + k * 0.04, 0.3));
      fade(tl, e.rd.key, 1, 2.0, 0.4);
      fade(tl, e.rd.pend, 0, 2.0, 0.3);
      fade(tl, e.rd.fin, 1, 2.3, 0.4);
      shownTo(tl, 4, 2.3);
      labelsOn(tl, ['window', 'vesicle', 'er5'], 2.5);
      return;
    }
    // i === 5: the killer T cell reads the display
    labelsOff(tl, e.shut ? ['none'] : ['window', 'vesicle', 'er5']);
    fade(tl, e.tally.grp, 0, 0, 0.3);
    if (e.shut) {
      const Q = e.readers;
      if (G.view[5] !== G.view[4]) move(tl, [e.lab.er, e.lab.wait], withView(5), 0, 1.1);
      fade(tl, e.gone, G.row ? 0.5 : 0, 0, 0.3);   // (where the stage is narrow, the cells' receptors take their room)
      if (Q.head) fade(tl, Q.head, 1, 0.1, 0.4);
      fade(tl, Q.T, 1, 0.3, 0.3);
      move(tl, Q.T, at(0, 0), 0.3, 1.4);
      fade(tl, Q.N, 1, 1.4, 0.3);
      move(tl, Q.N, at(0, 0), 1.4, 1.4);
      labelsOn(tl, ['tcellShut'], 1.6);
      labelsOn(tl, ['nk'], 2.7);
      labelsOn(tl, ['brake'], 3.0);
      return;
    }
    const Q = e.on;
    goIn(tl, e.n6, Q, e.slotAt(G.slots.load));
    move(tl, [Q.cell, Q.rcpt], Q.rest, 0.9, 1.5);
    if (Q.ring) fade(tl, Q.ring, 1, 2.4, 0.4);
    fade(tl, [e.rd.read, e.rd.sub[1]], 1, 2.4, 0.4);
    fade(tl, e.rd.sub[0], 0, 2.4, 0.4);
    fade(tl, Q.labs, 1, 2.4, 0.4);
  }

  // ================================================================ stage, stepper, controls
  todo = [];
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
    onChange(i) { if (i) drawRest(); names.hide(); names.syncAfter(stepper); },
  });
  if (todo) idle = F.later(() => { const work = todo?.shift(); if (work) { work(); return false; } drawRest(); return true; });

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
    destroy() { idle?.cancel(); names.hide(); scenLine.remove(); },
  };
}
