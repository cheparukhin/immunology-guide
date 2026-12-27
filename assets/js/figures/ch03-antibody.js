// ch03-antibody · Figure 3.4 "One molecule, four jobs", on the Focus kit (assets/js/focus/).
// FIGURE-AUDIT §1: explorer; §2 E (ADCC in ch05-kill's kill grammar), §2 I (the kit's igg); §5 (the cancer-cell
// target stays: Chapter 9 links here); §4 rules 4, 5, 6, 9, 10, 17, 22.
//
// One idea throughout: the tips hold the target, the stem is what the next player holds. Each job
// pairs the scene at cell scale with the same contact at nanometre scale in a rectangular contact
// window (the chapter's grammar for contacts, as in Chapter 4), where the fit is drawn large; a count
// or a verdict names the outcome where it happens, and a "Then" picture shows the outcome itself.
//   Anatomy     the kit IgG at k = 1 with its domains named, its loops closed on one copy of the same
//               antigen at either tip, the two hinge strands joined by disulfide bonds; beside it the same
//               four chains drawn apart; a "Real sizes" strip. Hover, tap or keyboard names the parts
//               (four hotspots).
//   Block       a tip on every viral spike, so no spike reaches its entry receptor; without
//               antibodies the spike's knob seats in the receptor's socket and the virus gets in.
//   Engulfment  Fc receptors on the macrophage grip the stems of the coat on an encapsulated
//               bacterium, whose tips hold the ends of the capsule's own sugar chains (or a protein on a
//               cancer cell); bare, the capsule leaves the receptors nothing to grip.
//   Complement  C1q at a lone Fc finds one head's hold and drifts on; at three clustered Fc it
//               holds; then C3b coats the surface and a pore opens. Without antibodies, few bind.
//   NK cells    the NK cell's Fc receptors grip the stems of antibodies on viral proteins; a granule
//               open to the cleft, perforin and granzymes crossing it (ch05-kill's grammar); the target
//               dies by apoptosis. Without antibodies, nothing to grip, and it moves on.
// On the phone the outcome stands under the window without antibodies too, where the coated target's would be.
//
// In the windows a bound antibody stands on its two tips, its arms far enough apart (geom's th) that it reads as the Y of
// the Anatomy, and its stem lies over to one side (geom's fc), as an Fc receptor and C1q need it: they come down on the
// lower hinge and CH2, on the side the stem leaves free. The grip has to show in grey too: the receptor is the darkest
// thing at it, the antibody's heavy chains a step lighter, and its light chains and the target paler than those.
//
// Drawn here in the kit's hand, because the kit has no such part: spike (a virus's attachment protein: three copies
// about an axis, one of them turned out with the kit ligand's knob, on a wound stalk; at either scale), antigenAt
// (the kit antigen's domain and head, turned to face an arm's tip), eater (a macrophage of the figure's own outline,
// at rest or with its two arms round a coated rod), sugarCoat and capsuleLayer (a bacterium's capsule at the two
// scales), sugarChain (one of its chains, bead by bead, up to an arm's tip), capsidArc (the virus's shell behind its
// envelope), crumbs (what leaks out of a pore), slackRod (a bacterium that has leaked empty), morsel (a piece bitten
// off a cancer cell).
import * as F from '../focus/index.js';

const ID = 'ch03-antibody';
const { I, INK, ROLE, MOL, PAINT, el, g, mix, fx } = F;
const D2R = Math.PI / 180;
const MOVE = F.EASE.move;
const TIP_A = Math.hypot(68.2, 48);                       // ångströms from an igg()'s hinge to an arm's tip
const K = 0.6;                                             // the antibodies' scale in the windows (igg's k)
const ARM = 1.3 + 2 * F.IG.h * K;                          // nm there from the hinge to an arm's tip, or to the stem's end
const FCR = 0.7;                                           // an Fc receptor's, about the antibodies' (fcReceptor's k)
const EPI = 8.05;                                          // nm: how high over its membrane the kit's antigen() is held
const COAT = 7.2;                                          // nm: a capsule's depth in a window: its surface just under the arms' tips
const SPIKE = 9.4;                                         // nm: a spike, from its membrane to its knob's end
const TARGET = 0.3;                                        // how far forward a bound target stands in a window (emph): paler than what holds it
const vec = (a) => [Math.sin(a * D2R), -Math.cos(a * D2R)];   // a compass angle's direction
const compass = (a, b) => Math.atan2(b[0] - a[0], a[1] - b[1]) / D2R;
const T = (e, em = 'subject') => F.tone(e, em).text;
const AB = ROLE.ab.text, HOT = ROLE.hot.text;

// ------------------------------------------------------------------ layouts (1 unit = 1 px)
const LAYOUTS = { desktop: { w: 1152, h: 640 }, tablet: { w: 600, h: 880 }, compact: { w: 328, h: 900 } };

// ------------------------------------------------------------------ text (captions are the draft's)
const MODES = [
  { value: 'anatomy', label: 'Anatomy' },
  { value: 'block', label: 'Block' },
  { value: 'flag', label: 'Mark for engulfment' },
  { value: 'complement', label: 'Complement' },
  { value: 'nk', label: 'Recruit NK cells' },
];
const TARGETS = { flag: 'Bacterium', complement: 'Bacterium', nk: 'Infected cell' };
const CH2 = '<a href="02-innate.html#complement-a-cascade-in-the-blood">Chapter 2</a>';
const CH2NK = '<a href="02-innate.html#natural-killers-and-the-missing-self">Chapter 2</a>';
const CH2EAT = '<a href="02-innate.html#phagocytosis">Chapter 2</a>';
const CH9 = '<a href="09-antibodies.html#three-jobs-for-a-naked-antibody">Chapter 9</a>';
// FIGURE-AUDIT §4 rule 9: a drug antibody's hinge is drawn dark; a natural one's in the ochre of its heavy chains
const DRUG_NOTE = `<p class="abx-note">A dark hinge marks a drug antibody; a natural antibody’s hinge has the color of its arms. Several antibody drugs against cancer rely partly on this route (${CH9}).</p>`;
const term = (id, text) => `<a class="term" data-term="${id}" href="glossary.html#${id}">${text}</a>`;

// the four named parts of the anatomy (the live figure's hotspots), with their info-card text
const HOT_PARTS = {
  tips: { label: 'Variable regions', title: 'Variable regions',
    card: ['The binding site, at both tips:', 'identical, shaped by gene', 'rearrangement (and later mutation).'],
    body: `<p>Shaped by gene rearrangement (and later mutation); the two Fab arms are identical and bind the same ${term('epitope', 'epitope')}. When one arm dissociates, the other is still bound, so the antibody binds far more strongly than either arm alone (${term('avidity', 'avidity')}, Chapter 1).</p>` },
  hinge: { label: 'Hinge', title: 'Hinge',
    card: ['Flexible: the arms can reach', 'targets at different distances.', 'Disulfide bonds join its two strands.'],
    body: '<p>Flexible, lets the arms reach targets at different distances. Each heavy chain has its own hinge strand; disulfide bonds (sulfur–sulfur links) join the two.</p>' },
  fc: { label: 'Fc region', title: 'Fc region',
    card: ['The stem: the heavy chains’ lower', 'constant regions. Fc receptors', 'and complement bind it.'],
    body: '<p>The stem of the Y, built from the heavy chains’ lower constant regions and essentially the same in every antibody of a given class or subclass. Fc receptors on immune cells, and complement proteins, bind it.</p>' },
  chains: { label: 'Heavy & light chains', title: 'Heavy and light chains',
    card: ['Two of each: a light chain lines each', 'arm; the heavy chains run on', 'down into the stem.'],
    body: '<p>Two of each; each arm has one light chain and part of one heavy chain. The heavy chains run all the way down into the Fc region.</p>' },
};

// one card per state (the live figure's CARDS, with the packet's accuracy doubts settled)
const CARDS = {
  block: {
    kicker: 'Neutralization',
    without: '<p>The virus’s spike proteins fit entry receptors on the cell like a key in a lock, and the virus slips inside.</p>',
    with: '<p>Antibodies bind the spikes, covering the part that fits the receptor. A coated virus can bump into the cell but cannot attach or get in, so it drifts away. This is the one job antibodies do on their own.</p>',
  },
  flag: {
    kicker: 'Opsonization',
    without: {
      natural: '<p>Macrophages bind many bacteria directly, but this one is encapsulated: a slick outer capsule covers what their receptors could grip. The macrophage binds it poorly, and engulfing it is slow, or fails.</p>',
      cancer: `<p>Like healthy cells, many cancer cells display “don’t eat me” signals such as ${term('cd47', 'CD47')} (${CH2EAT}), so the macrophage finds nothing it is built to grip and moves on.</p>`,
    },
    with: {
      natural: '<p>Antibodies coat the bacterium, capsule and all, Fc regions facing out. Fc receptors on the macrophage bind the Fc regions, and the macrophage engulfs the bacterium, coat and all, into a phagosome.</p>',
      cancer: '<p>Drug antibodies bind a protein on the cancer cell. The macrophage’s Fc receptors bind their Fc regions, and it engulfs the cell, or nibbles pieces from it.</p>',
    },
  },
  complement: {
    kicker: 'Complement activation',
    without: {
      natural: `<p>Complement can start on many microbes without antibodies (${CH2}), but this bacterium resists that route. Complement proteins drift past, few bind, and no pores form.</p>`,
      cancer: '<p>Complement proteins drift past the cancer cell. Our own cells carry proteins that switch complement off, so few bind.</p>',
    },
    with: {
      natural: '<p>Where several antibody Fc regions cluster, the first complement proteins bind (a lone antibody is not enough). More coat the surface, opsonizing it, and some assemble into ring-shaped pores. The bacterium leaks and collapses.</p>',
      cancer: '<p>Drug antibodies cluster on the cancer cell. Complement proteins bind the clustered Fc regions and assemble pores in its membrane; the cell leaks and dies. Our own cells carry complement regulators, so this works better for some drugs than others.</p>',
    },
  },
  nk: {
    kicker: 'Antibody-dependent cellular cytotoxicity (ADCC)',
    without: {
      natural: `<p>The NK cell touches the infected cell, but with no antibodies its Fc receptors have nothing to grip. The cell still shows its MHC class I, which holds the NK cell back (the missing-self check, ${CH2NK}), so it moves on.</p>`,
      cancer: '<p>The NK cell touches the cancer cell, finds nothing for its Fc receptors to grip, and moves on. This cancer cell still shows its MHC class I.</p>',
    },
    with: {
      natural: '<p>Antibodies bind viral proteins on the infected cell. The NK cell’s Fc receptors bind their Fc regions, and the grip’s signal can outweigh the MHC class I brake. The NK cell releases its cytotoxic granules at the contact, the target dies by apoptosis, and the NK cell leaves intact.</p>',
      cancer: '<p>Drug antibodies bind a protein on the cancer cell. The NK cell’s Fc receptors bind their Fc regions, and the grip’s signal can outweigh the MHC class I brake. The NK cell triggers the cancer cell’s apoptosis.</p>',
    },
  },
};

// name cards: a name and one to three short lines
const NAMES = {
  igg: ['Antibody (IgG)', 'A Y of four chains: the two tips bind the target, the stem recruits.'],
  epitope: ['Epitope', ['The small patch on the antigen that a', 'tip fits. Both tips fit the same shape,', 'so one antibody can hold two copies.']],
  fab: ['Fab arm', 'VH and CH1 of a heavy chain beside VL and CL of a light chain.'],
  sizes: ['Real sizes', 'Antibody about 15 nm across; virus about 100 nm; bacterium 1–2 µm; body cell 10–20 µm.'],
  abNat: ['Antibody', 'Tips on the target, Fc region facing out.'],
  abDrug: ['Drug antibody', 'Made to bind a protein on the cancer cell; its dark hinge marks it as a drug.'],
  virusFree: ['Virus', 'Its spike proteins are keys that fit the cell’s entry receptors.'],
  virusCoat: ['Coated virus', 'Antibodies cover its spikes, so no spike reaches a receptor.'],
  virusIn: ['Virus, inside', 'It got in: now it can be copied.'],
  body: ['Body cell', 'Its entry receptors are what the virus’s spikes fit.'],
  entry: ['Entry receptor', 'A protein on the cell that a viral spike fits, like a lock its key.'],
  spike: ['Spike protein', 'What the virus uses to attach to and enter cells.'],
  mac: ['Macrophage', 'A phagocyte: it grips what it eats with its receptors, then engulfs it.'],
  fcr: ['Fc receptor', 'Grips an antibody’s Fc region, at the lower hinge and CH2, never its tips.'],
  fcrEmpty: ['Fc receptor', 'With no antibody here, nothing to grip.'],
  bact: ['Bacterium', 'Encapsulated: a slick outer capsule round it.'],
  capsule: ['Capsule', 'A slick sugar coat: it hides what phagocytes’ receptors would grip.'],
  antigen: ['Surface antigen', 'A molecule on the bacterium’s surface that the tips fit.'],
  antigenCap: ['Surface antigen', 'Here the capsule’s own sugars: each tip fits a few of them.'],
  engulfed: ['Phagosome', 'The bacterium and its antibody coat, inside the macrophage, to be digested.'],
  nibbled: ['Phagosome', 'A piece of the cancer cell, inside the macrophage.'],
  c1q: ['C1q', 'The first complement protein: six heads, each a weak hold on one Fc, so it needs several close.'],
  c3b: ['C3b', 'Complement fragments that coat the surface: phagocytes grip them too.'],
  pore: ['Pore', 'The membrane attack complex: complement proteins form a ring through the membrane.'],
  nk: ['NK cell', 'A natural killer cell. Its Fc receptors grip antibodies on a target.'],
  nkGone: ['NK cell', 'Intact: it detaches and can kill again.'],
  infected: ['Infected cell', 'It makes viral proteins, and some reach its surface.'],
  dead: ['Dying target', 'Apoptosis: shrunken, blebbing, its nucleus condensed and broken up.'],
  viral: ['Viral protein', 'A viral spike on the infected cell’s surface: what the antibodies bind.'],
  mhc: ['MHC class I', 'Still on the surface: it holds the NK cell back.'],
  mhcWith: ['MHC class I', 'Still on the surface, but the Fc receptors’ signal outweighs its brake.'],
  granule: ['Granules', 'Perforin and granzymes, released only where the NK cell grips.'],
  payload: ['Perforin and granzymes', 'Perforin opens pores in the target’s membrane; granzymes enter and start apoptosis.'],
  cancer: ['Cancer cell', 'It carries the protein the drug antibody was made to bind.'],
  target: ['Target protein', 'The protein on the cancer cell the drug binds.'],
};
const ORDER = {
  anatomy: ['tips', 'hinge', 'fc', 'chains', 'epitope', 'fab', 'sizes'],
  block: ['virus', 'spike', 'ab', 'entry', 'body'],
  flag: ['mac', 'fcr', 'ab', 'target', 'antigen', 'capsule', 'phago'],
  complement: ['target', 'ab', 'c1q', 'c3b', 'pore', 'antigen'],
  nk: ['nk', 'target', 'fcr', 'ab', 'viral', 'granule', 'payload', 'mhc', 'dead'],
};


// ------------------------------------------------------------------ geometry per layout
// W: the contact window; s: px per nm in it; hx: the antibodies' hinge x; th: how far each arm swings out; fc: the way each
// one's stem lies over; lx: its label column; cone: the source ring, where on it its two lines start (from, deg) and the
// stretch of the window's edge they run to (coneW: without antibodies; coneC: on a cancer cell).
function geom(name) {
  if (name === 'desktop') {
    const W = { x: 456, y: 52, w: 672, h: 564 };
    return {
      name, wide: true,
      anat: {
        s: 25, H: [342, 320], th: 55, ag: 18.5, dom: [17, 14.5], heads: [[342, 40], [900, 40]], sizes: 607,
        lab: { tips: [342, 84], epitope: [32, 52], fab: [32, 372], hinge: [466, 366], fc: [466, 470], sugar: 244 }, over: 118,
        X: 900, Y: 264, cs: 17.6, apart: [2, 2.5], lightY: 88, heavyY: 488,
      },
      block: {
        cell: { x: 196, y: 664, r: 232, sides: 7, seed: 8 }, contact: -90, vr: 30, leave: [104, 166], inV: [318, 526, 24], rs: 2.2,
        recs: [-52, -41, -33, -21, -11, 0, 17, 25, 37, 46, 55], cone: { to: [[W.x, 150], [W.x, 372]] },
        W, s: 12.5, hx: [W.x + 160, W.x + 392], cellBand: 78, lx: W.x + 526, count: [W.x + 22, W.y + 54],
        lab: { moves: [204, 116], cant: [24, 318], cellCaps: [24, 424], inside: [338, 440] },
      },
      flag: {
        mac: [196, 186, 122], rod: { x: 208, y: 344, len: 168, w: 60, ang: -8 }, pad: 8, size: 11, gap: 34, arms: [0.52, 0.74], thick: 40, lift: 30,
        cancer: [208, 346, 90], macC: 84, angC: -90, degsC: [-152, -12, 22, 58, 98, 138, 178],
        cone: { at: [318, 322], r: 37, from: [-30, 20], to: [[W.x, 160], [W.x, 380]] }, coneW: { at: [238, 280], r: 27, from: [-14, 12], to: [[W.x, 236], [W.x, 300]] },
        coneC: { r: 41, from: [-10, 10], to: [[W.x, 170], [W.x, 300]] },
        W, s: 15, th: 36, hx: [W.x + 84, W.x + 250, W.x + 424], fc: [-41, 48, 43], yM: W.y + 130, lx: W.x + 526, count: [W.x + W.w - 172, W.y + 54],
        then: { at: [100, 548], r: 64, lab: [184, 538] },
        lab: { mac: [318, 74], target: [208, 430, 'middle'], targetWith: [308, 440, 'start'], cancer: [308, 424, 'start'], noGrip: [16, 292, 'start', 119], noGripC: [24, 234, 'start', 2] },
      },
      complement: {
        rod: { x: 196, y: 296, len: 316, w: 122, ang: -8 }, cancer: [196, 306, 112],
        cluster: 92, lone: [-150, 352, 470, 585], size: 11.5, cone: { r: 32, from: [-48, 6], to: [[W.x, 104], [W.x, 236]] },
        W, s: 12, th: 34, hx: [W.x + 69, W.x + 209, W.x + 330, W.x + 451], fc: [44, -46, 42, 46], then: W.x + 604, bFace: W.y + W.h - 99,
        heads: W.y + 28, headX: W.x + 88, thenPic: { at: [104, 548], lab: [186, 538] },
        lab: { cluster: [24, 92], caps: [196, 424], capsC: [292, 436, 'start'], drug: [24, 452, 5], pore: [W.x + 524, W.y + 298] },
      },
      nk: {
        tgt: [212, 372, 106], nkR: 70, ang: -97, size: 11, mhc: [40, 66, 112, 134, 160], degs: [-159, -14, 12], sv: 0.78, cone: { r: 40, from: [-10, 8], to: [[W.x, 180], [W.x, 300]] },
        W, s: 13, th: 36, hx: [W.x + 85, W.x + 267, W.x + 477], fc: [39, 47, -43], lane: W.x + 373, sac: [44, 24], yN: W.y + 186, lx: W.x + 564,
        count: [W.x + W.w - 142, W.y + 54], then: { dead: [146, 560, 48], nk: [60, 552, 32], lab: [220, 546] },
        lab: { granules: [W.x + 258, W.y + 30], mhc: [16, 462, 160], moves: [306, 96, 'start'] },
      },
    };
  }
  if (name === 'tablet') {
    const W = { x: 16, y: 380, w: 568, h: 420 };
    return {
      name, wide: false,
      anat: {
        s: 20, H: [300, 270], th: 55, ag: 14.6, dom: [15.5, 13], heads: [[16, 30], [16, 506]], headAnchor: 'start', sizes: 852,
        lab: { tips: [300, 74], epitope: [16, 64], fab: [16, 338], hinge: [404, 318], fc: [404, 396], sugar: 616 }, over: 128,
        X: 300, Y: 650, cs: 11.4, apart: [2.1, 2.6], lightY: 541, heavyY: 785,
      },
      block: {
        cell: { x: 148, y: 268, r: 104, sides: 7, seed: 8 }, contact: -48, vr: 24, leave: [426, 92], inV: [92, 226, 17], rs: 1.8,
        recs: [-68, -57, -49, -38, -22, 0], cone: { from: [62, 0], to: [[352, W.y], [560, W.y]] },
        W, s: 9.6, hx: [W.x + 132, W.x + 318], cellBand: 62, lx: W.x + 436, count: [16, 848],
        lab: { moves: [494, 72], cant: [98, 60], cellCaps: [16, 366], inside: [16, 112] },
      },
      flag: {
        mac: [140, 118, 76], rod: { x: 170, y: 232, len: 134, w: 48, ang: -20 }, pad: 7, size: 9.6, gap: 30, arms: [0.51, 0.78], thick: 30, lift: 15,
        cancer: [150, 268, 74], macC: 60, angC: -54, degsC: [-142, -170, 66, 106, 152],
        cone: { at: [256, 212], r: 28, from: [38, -8], to: [[350, W.y], [520, W.y]] }, coneW: { at: [202, 174], r: 23, from: [-4, -44], to: [[352, W.y], [520, W.y]] },
        coneC: { r: 33, from: [48, 22], to: [[330, W.y], [450, W.y]] },
        W, s: 11.5, th: 36, hx: [W.x + 64, W.x + 192, W.x + 326], fc: [-41, 48, 43], yM: W.y + 98, lx: W.x + 412, count: [16, 848],
        then: { at: [470, 132], r: 56, lab: [412, 214] },
        lab: { mac: [232, 60], target: [150, 322, 'middle'], targetWith: [196, 340, 'start'], cancer: [16, 368, 'start'], noGrip: [330, 160, 'start', 50], noGripC: [306, 236, 'start', -2] },
      },
      complement: {
        rod: { x: 164, y: 190, len: 264, w: 104, ang: -18 }, cancer: [166, 200, 90],
        cluster: 136, lone: [-96, 300, 402, 500], loneC: [-96, 505, 415], size: 9.8, cone: { r: 27, from: [52, 0], to: [[372, 350], [540, 350]] },
        W: { x: 16, y: 350, w: 568, h: 470 }, s: 10, th: 34, hx: [16 + 54, 16 + 172, 16 + 274, 16 + 376], fc: [44, -46, 42, 46], then: 16 + 506, bFace: 350 + 470 - 83,
        heads: 350 + 26, headX: 16 + 84, thenPic: { at: [86, 853], lab: [160, 842], r: 23, len: 88, w: 20, low: true },
        lab: { cluster: [16, 40], caps: [150, 324], capsC: [170, 324], drug: [16, 304, 5], pore: [16 + 438, 350 + 262] },
      },
      nk: {
        tgt: [156, 262, 78], nkR: 54, ang: -56, size: 9.6, mhc: [60, 104, 136, 164], degs: [-124, -152], sv: 0.85, cone: { r: 34, from: [50, 18], to: [[320, W.y], [470, W.y]] },
        W, s: 9.8, th: 36, hx: [W.x + 62, W.x + 205, W.x + 367], fc: [39, 47, -43], lane: W.x + 287, sac: [34, 18], yN: W.y + 142, lx: W.x + 440,
        count: [16, 848], then: { dead: [440, 132, 44], nk: [532, 116, 28], lab: [404, 212] },
        lab: { granules: [W.x + 193, W.y + 26], mhc: [16, 344, 136], moves: [330, 80, 'start'], tgt: 26 },
      },
    };
  }
  const W = { x: 8, y: 356, w: 312, h: 384 };
  return {
    name, wide: false, compact: true,
    anat: {
      s: 13.2, H: [164, 250], th: 53, ag: 9, dom: [14, 13], heads: [[16, 30], [16, 432]], headAnchor: 'start', sizes: 814,
      lab: { tips: [164, 62], fab: [16, 330], hinge: [230, 290], fc: [230, 344], sugar: 532 }, over: 130,
      X: 164, Y: 562, cs: 10.4, apart: [1.9, 1.9], lightY: 464, heavyY: 697,
    },
    block: {
      cell: { x: 104, y: 262, r: 82, sides: 7, seed: 8 }, contact: -44, vr: 18, leave: [64, 96], inV: [62, 226, 13], rs: 1.6,
      recs: [-64, -53, -45, -31, -19, 0], cone: { from: [70, 4], to: [[240, W.y], [312, W.y]] },
      W: { ...W, h: 440 }, s: 9.8, hx: [W.x + 98], cellBand: 70, lx: W.x + 194, count: [16, 848],
      lab: { moves: [16, 32], cant: [232, 96], cellCaps: null, inside: [16, 64] },
    },
    flag: {
      mac: [98, 118, 66], rod: { x: 122, y: 220, len: 108, w: 40, ang: -22 }, pad: 6, size: 8, gap: 25, arms: [0.5, 0.78], thick: 26, lift: 14,
      cancer: [96, 250, 60], macC: 50, angC: -50, degsC: [-140, 178, 74, 124],
      cone: { at: [193, 202], r: 24, from: [38, -8], to: [[254, W.y], [312, W.y]] }, coneW: { at: [152, 169], r: 19, from: [2, -40], to: [[262, W.y], [312, W.y]] },
      coneC: { r: 26, from: [52, 26], to: [[232, W.y], [306, W.y]] },
      W, s: 9, th: 35, hx: [W.x + 50, W.x + 146], fc: [-44, 44], yM: W.y + 98, lx: W.x + 211, count: [16, 790],
      then: { at: [266, 842], r: 46, lab: [16, 826], free: { mac: [276, 838, 34], rod: { x: 192, y: 856, len: 58, w: 22, ang: -20 }, cell: [210, 848, 33] } },
      lab: { mac: [178, 58], target: null, noGrip: null },
    },
    complement: {
      rod: { x: 112, y: 166, len: 196, w: 80, ang: -20 }, cancer: [112, 174, 66],
      cluster: 104, lone: [-54, 222, 284, 338], loneC: [-60, 372, 318], size: 8, cone: { r: 24, from: [48, 4], to: [[262, 284], [312, 284]] },
      W: { x: 8, y: 284, w: 312, h: 296 }, W2: { x: 8, y: 654, w: 312, h: 150 }, s: 7.4, th: 32,
      hx: [8 + 39, 8 + 125, 8 + 197, 8 + 269], fc: [42, -44, 42, 42], then: null, bFace: 284 + 296 - 58,
      heads: null, verdicts: { y: 604, x: [16, 176] }, thenPic: { at: [70, 856], lab: [130, 844], r: 30, len: 78, w: 20 },
      lab: { cluster: [16, 40], caps: [96, 268], capsC: [84, 264], drug: [16, 48, 3], clusterDrug: [312, 48, 'end'] },
    },
    nk: {
      tgt: [102, 246, 70], nkR: 49, ang: -50, size: 8.4, mhc: [62, 112, 140, 164, 196], degs: [-122, -148], sv: 0.64, cone: { r: 26, from: [52, 22], to: [[230, W.y], [306, W.y]] },
      W, s: 8, th: 35, hx: [W.x + 46, W.x + 154], fc: [42, -43], lane: W.x + 100, sac: [18, 13], yN: W.y + 129, lx: W.x + 210,
      count: [16, 790], then: { dead: [114, 848, 38], nk: [42, 840, 24], alive: [136, 847, 40], lab: [190, 830] },
      lab: { granules: [W.x + 168, W.y + 26], mhc: [16, 116, 196] },
    },
  };
}

// ================================================================== parts the kit lacks
// complement a step deeper than the kit sets it: it is what acts in its scene
const COMPL = F.T(mix(MOL.comp.base, MOL.comp.core, 0.34), mix(MOL.comp.deep, MOL.comp.core, 0.42), mix(MOL.comp.core, INK.pen, 0.12), MOL.comp.paper);
const COMP = F.textOn(mix(MOL.comp.core, INK.pen, 0.25));

// an Fc receptor in the deep hue of its cell's nucleus: the darkest thing at the grip, a clear step under the antibody
const FCR_SET = Object.fromEntries(['macrophage', 'nk'].map((h) => { const { nuc } = F.cellSet(h); return [h, F.T(mix(nuc.base, nuc.deep, h === 'nk' ? 0.12 : 0.45), mix(nuc.deep, nuc.core, h === 'nk' ? 0.1 : 0.22), mix(nuc.deep, nuc.core, 0.7), nuc.paper)]; }));
/** an Fc receptor in a window, its helix run through both leaflets to a short stub inside the cell */
const fcrIn = (p, { host, s, ...o }) => F.fcReceptor(p, { s, k: FCR, role: FCR_SET[host], tm: true, th: (F.SYN.th + 0.55) / FCR - 0.2, ...o });

// ---- a viral spike
// Three copies of one protein about an axis (Chapter 1's spike, shorter): each a domain of the crown and a third of the
// tapering core. In ångströms about the mouth of the socket it fits, its own membrane up (−y); the third domain, turned
// out toward the cell, is the kit's ligand(), whose knob is the socket's cast.
const domainD = (x, y, w, h, turn, v) => { const c = Math.cos(turn * D2R), s = Math.sin(turn * D2R); return I.mapChain(I.parse(F.igFoldD(0, 0, w, h, v))[0], ([a, b]) => [x + a * c - b * s, y + a * s + b * c]); };
const CROWN = [
  ['s2', PAINT.lump([[-2, -74], [-8, -70], [-11, -58], [-16, -46], [-18, -32], [-12, -20], [0, -18], [3, -44]])],
  ['s3', PAINT.lump([[2, -74], [7, -69], [12, -56], [17, -44], [19, -31], [13, -19], [0, -18], [-3, -46]])],
  ['n2', domainD(-17, -34, 21, 32, -14, 0)], ['n3', domainD(18, -32, 21, 31, 16, 2)],
  ['s1', PAINT.lump([[-6, -72], [-8, -58], [-6, -46], [-10, -34], [-7, -20], [7, -20], [10, -33], [7, -46], [8, -60], [5, -73]])],
].map(([id, ch]) => PAINT.hand(`abx-${id}`, 'sub', ch, { at: [0, -40], depth: 7, glint: id[0] === 'n' }));
const COPY = { 1: MOL.sub, 2: F.turned(MOL.sub, 1, 0.045), 3: F.turned(MOL.sub, -3, -0.04) };
const CORE = Object.fromEntries(Object.entries(COPY).map(([k, t]) => [k, F.T(mix(t.base, t.deep, 0.6), mix(t.deep, t.core, 0.45), t.core, t.paper)]));
const crownTone = (pt) => { const [, kind, copy] = /abx-(.)(\d)/.exec(pt.id); return (kind === 's' ? CORE : COPY)[copy]; };
/**
 * A spike from `foot`, on its own membrane's outer face, to `tip`, the end of its knob ([x, y] each); s px per nm.
 * It keeps its shape and takes up the distance in its stalk. tm: its strands run on through the membrane.
 * → { grp, at: { foot, tip, side, crown } }
 */
function spike(p, { foot, tip, s, tm = false, emph = 'subject' }) {
  const dx = tip[0] - foot[0], dy = tip[1] - foot[1], L = Math.hypot(dx, dy), u = [dx / L, dy / L], k = s / 10;
  const rot = compass(tip, foot), seat = [tip[0] - u[0] * 1.1 * s, tip[1] - u[1] * 1.1 * s], base = (L - 1.1 * s) / k;
  const grp = g(p, { class: 'abx-spike', transform: `translate(${fx(seat[0])} ${fx(seat[1])}) rotate(${fx(rot)})` });
  const o = { k, rot, id: 'abx-spike', emph, node: p, level: PAINT.levelFor(k), paint: PAINT.paintFor(k), tones: crownTone };
  // the stalk: three strands wound together, side by side where they enter the membrane
  const end = -base - (tm ? 33 : 0), turn = (i, y) => Math.sin(((y + 60) / 46) * 2 * Math.PI + (i * 2 * Math.PI) / 3);
  const rope = (i) => { const pts = []; for (let j = 0; j <= 14; j++) { const y = F.lerp(end + (tm ? 2.6 * (i % 2) : 0), -64, j / 14), w = F.smooth(F.clamp((y + base + 4) / 14, 0, 1)); pts.push([F.lerp((i - 1) * 6, turn(i, y) * 5, w), y]); } return { d: I.toD(I.spline(pts, false), 1), set: CORE[i + 1], w: 6 }; };
  F.put(grp, [0, 1, 2].map((i) => PAINT.ropes([rope(i)], o)).join('') + PAINT.paintParts(CROWN, o), { transform: `scale(${fx(k)})` });
  F.ligand(grp, { x: 0, y: 0, s, dir: -1, from: 'seat', rot, emph });
  const out = (across, v) => [seat[0] - u[1] * across * s - u[0] * v * s, seat[1] + u[0] * across * s - u[1] * v * s];
  return { grp, at: { foot, tip, crown: out(0, 3), side: out(-2.5, 3.4), left: out(2.5, 3.4) } };
}

/** a virus's capsid behind its envelope in a window: a shell of like subunits along an arc about (cx, cy), tone on tone (ground) */
function capsidArc(p, { cx, cy, r, s, x0, x1 }) {
  const vt = F.tone('virus'), pale = (k) => mix(vt.wash, vt.nuc, k), step = (4.7 * s) / r, a0 = Math.PI / 2 - Math.asin((x1 - cx) / r), a1 = Math.PI / 2 + Math.asin((cx - x0) / r);
  const shell = (rr, w, h, k, fill, line) => { let out = ''; for (let a = a0 + k * step, i = 0; a < a1; a += step, i++) out += `<path class="fk-ground" d="${I.toD(domainD(cx + Math.cos(a) * (rr - h / 2), cy + Math.sin(a) * (rr - h / 2), w, h, a / D2R - 90, i % 4), 1)}" fill="${pale(fill)}" stroke="${pale(line)}" stroke-width="1"/>`; return out; };
  const grp = F.put(p, shell(r - 3.4 * s, 5.2 * s, 5 * s, 0.5, 0.07, 0.15) + shell(r, 5 * s, 5.6 * s, 0, 0.12, 0.26), { class: 'fk-ground abx-capsid' });
  return grp;
}

/** a domain's name (VH, CL, CH1 …) centred on (x, y), size px: its H or L a true subscript, never under 11 px, its number back on the line */
function domainName(p, x, y, id, size) {
  const sub = Math.max(11, 0.74 * size), drop = fx(0.24 * size), t = el('text', { x: fx(x), y: fx(y), class: 'fk-dom', 'text-anchor': 'middle', 'dominant-baseline': 'central', style: { fill: INK.type, 'font-size': `${size}px` } }, p);
  el('tspan', { text: id[0] }, t); el('tspan', { text: id[1], dy: drop, 'font-size': fx(sub) }, t);
  if (id[2]) el('tspan', { text: id[2], dy: -drop }, t);
  return t;
}

// ---- the antigen at an arm's tip, in the Anatomy
const EPITOPE = F.T(MOL.antigen.deep, MOL.antigen.core, mix(MOL.antigen.core, INK.pen, 0.4), mix(MOL.antigen.base, INK.plate, 0.4));
/** the kit antigen's domain and its head, without their stalk: (x, y) the top of the head, which faces along `ang` (compass) */
function antigenAt(p, { x, y, ang, s }) {
  const k = s / 10, dom = PAINT.partOf(PAINT.libMol('cd19', { turned: false }), 'D2'), b = PAINT.boxOf(dom);
  const body = PAINT.movePart(dom, -(b[0] + b[2]) / 2, 24 - b[1]);
  const head = PAINT.hand('abx-epitope', 'antigen', F.antigenHeadD('circle', 0, 14, 14, -90), { at: [0, 14], depth: 4.6, tag: 'head', glint: true });
  const grp = F.put(p, PAINT.paintParts([body, head], { k, rot: ang, id: 'abx-ag', node: p, level: 'M', paint: 'M', tones: (q) => (q.tag === 'head' ? EPITOPE : MOL.antigen) }), { transform: `translate(${fx(x)} ${fx(y)}) rotate(${fx(ang)}) scale(${fx(k)})`, class: 'abx-antigen' });
  const v = vec(ang), at = (d, a = 0) => [x - v[0] * d * s - v[1] * a * s, y - v[1] * d * s + v[0] * a * s];
  return { grp, at };
}

// ---- a rod's outline (the kit's edge() takes a rod for an ellipse, and coats stand on the wall itself)
/** the wall of a rod { x, y, len, w, ang }, `out` px outside it, d px round from the middle of its upper side (clockwise) → [x, y, normal deg] */
function rodRun({ x, y, len, w, ang }, d, out = 0) {
  const W = w / 2, S = len / 2 - W, cap = Math.PI * W, per = 4 * S + 2 * cap; let q = ((d % per) + per) % per, u, v, n;
  if (q <= S) { u = q; v = -W; n = -90; } else if (q <= S + cap) { n = -90 + ((q - S) / cap) * 180; u = S + Math.cos(n * D2R) * W; v = Math.sin(n * D2R) * W; }
  else if (q <= 3 * S + cap) { u = S - (q - S - cap); v = W; n = 90; } else if (q <= 3 * S + 2 * cap) { n = 90 + ((q - 3 * S - cap) / cap) * 180; u = -S + Math.cos(n * D2R) * W; v = Math.sin(n * D2R) * W; }
  else { u = q - per; v = -W; n = -90; }
  u += Math.cos(n * D2R) * out; v += Math.sin(n * D2R) * out;
  const c = Math.cos(ang * D2R), s = Math.sin(ang * D2R);
  return [x + u * c - v * s, y + u * s + v * c, n + ang];
}
const rodPer = ({ len, w }) => 2 * (len - w) + Math.PI * w;
/** a bacterium's capsule at cell scale: a smooth coat of sugar chains round the rod (draw it under the bacterium) */
function sugarCoat(p, rod, pad, emph = 'subject') {
  const c = F.quiet(F.cellSet('bacteria').cyt, F.emphOf(emph)), ink = F.inkAt(F.emphOf(emph)), per = rodPer(rod), n = Math.round(per / 9), grp = g(p, { class: 'abx-capsule' });
  const pts = Array.from({ length: n }, (_, i) => rodRun(rod, (i * per) / n, pad * (1 + 0.1 * Math.sin(i * 1.9) + 0.07 * Math.sin(i * 0.8 + 1))));
  const d = I.toD(I.spline(pts.map(([a, b]) => [a, b]), true, 0.5), 1);
  let hairs = '';
  for (let i = 0, m = Math.round(per / 4.6); i < m; i++) { const a = rodRun(rod, (i * per) / m, 1), b = rodRun(rod, (i * per) / m + (i % 3 - 1) * 1.6, pad * (0.62 + 0.2 * ((i * 7) % 5) / 5)); hairs += `M${fx(a[0])} ${fx(a[1])}L${fx(b[0])} ${fx(b[1])}`; }
  el('path', { d, fill: mix(c.base, c.paper, 0.62), stroke: mix(c.core, ink, 0.25), 'stroke-width': 1 }, grp);
  el('path', { d: hairs, fill: 'none', stroke: mix(c.base, c.deep, 0.5), 'stroke-width': 0.8, 'stroke-linecap': 'round', opacity: 0.8 }, grp);
  return grp;
}
/** the capsule in a window: a mat of tangled sugar chains `h` px deep on the wall's outer face (B, a band), its surface smooth */
function capsuleLayer(p, B, { x0, x1, h, s }) {
  const c = F.cellSet('bacteria').cyt, grp = g(p, { class: 'abx-capsule' }), q = F.rng(11), xs = Array.from({ length: 41 }, (_, i) => x0 + ((x1 - x0) * i) / 40);
  const yTop = (x) => B.face(x)[1] - h + 0.16 * s * Math.sin(x / (5.2 * s) + 0.6), line = I.toD(I.spline(xs.map((x) => [x, yTop(x)]), false, 0.5), 1);
  el('path', { d: `${line}${xs.slice().reverse().map((x) => `L${fx(x)} ${fx(B.face(x)[1])}`).join('')}Z`, fill: mix(c.base, c.paper, 0.62), class: 'fk-ground' }, grp);
  // each chain wanders up from the wall, bent at every sugar; the ones behind paler
  for (const [n, k, w] of [[1.3, 0.12, 0.13], [1.75, 0.5, 0.1]]) {
    let d = '';
    for (let x = x0 - s; x < x1 + s; x += n * s * (0.7 + 0.6 * q())) {
      const H = h * (0.55 + 0.38 * q()), m = 4 + Math.floor(q() * 3), pts = []; let u = x;
      for (let i = 0; i <= m; i++) { pts.push([u, B.face(x)[1] - 0.1 * s - (H * i) / m]); u += (q() - 0.5) * 1.5 * s; }
      d += I.toD(I.spline(pts, false, 0.5), 1);
      if (q() > 0.45) { const [bx, by] = pts[Math.floor(m / 2)], sd = q() > 0.5 ? 1 : -1; d += `M${fx(bx)} ${fx(by)}q${fx(sd * 0.5 * s)} ${fx(-0.1 * s)} ${fx(sd * 0.8 * s)} ${fx(-0.62 * s)}`; }
    }
    el('path', { d, fill: 'none', stroke: mix(mix(c.base, c.paper, 0.4), c.deep, k), 'stroke-width': fx(Math.max(0.9, w * s)), 'stroke-linecap': 'round', class: 'fk-ground' }, grp);
  }
  el('path', { d: line, fill: 'none', stroke: mix(c.core, c.deep, 0.35), 'stroke-width': 1.3, class: 'fk-ground' }, grp);
  return { grp, yTop };
}
/**
 * One of the capsule's sugar chains, standing out of the mat (capsuleLayer()): from the wall at (x, y) to `top` px over it,
 * where the branched end that a tip fits, a sugar each bead, is in the antigen's lavender. th: how far the arm that holds it
 * swings out (left < 0): the end faces it.
 */
function sugarChain(p, { x, y, top, s, th, seed = 0 }) {
  const grp = g(p, { class: 'abx-antigen' }), c = F.cellSet('bacteria').cyt, r = 0.47 * s, ca = Math.cos(th * D2R), sa = Math.sin(th * D2R);
  const at = ([u, v]) => [x + (u * ca + v * sa) * s, y - top + (v * ca - u * sa) * s];   // along the arm's mouth and away from it, nm
  // the stem: one of the mat's own chains, a little deeper, bent at every sugar
  const neck = at([0.1, 1.9]), foot = x + (neck[0] - x) * 1.7 + Math.sin(seed * 2.4) * 0.8 * s, run = Array.from({ length: 7 }, (_, i) => { const t = i / 6; return [F.lerp(foot, neck[0], t) + 0.34 * s * Math.sin(i * 2.2 + seed * 1.9) * (1 - 0.6 * t), F.lerp(y - 0.1 * s, neck[1], t)]; });
  let d = I.toD(I.spline(run, false, 0.5), 1);
  for (const i of [1, 2, 3, 4]) { const sd = (i + seed) % 2 ? 1 : -1, [u, v] = run[i]; d += `M${fx(u)} ${fx(v)}q${fx(sd * 0.5 * s)} ${fx(-0.1 * s)} ${fx(sd * 0.7 * s)} ${fx(-0.65 * s)}`; }
  el('path', { d, fill: 'none', stroke: mix(c.deep, c.core, 0.3), 'stroke-width': fx(Math.max(1.3, 0.16 * s)), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, grp);
  // its end: a sugar each, uneven, the nearer ones over the farther
  const t = F.quiet(MOL.antigen, 0.85), ink = F.inkAt(0.85), hi = mix(t.base, INK.plate, 0.62); let glint = '';
  [[0.12, 1.86, 0.9], [-0.5, 1.2, 1], [0.62, 1.16, 0.94], [-0.98, 0.56, 0.98], [0.98, 0.62, 1.02], [0.02, 0.44, 1.06]].forEach(([u, v, k], i) => {
    const [p0, p1] = at([u + 0.08 * Math.sin(seed * 3 + i), v]), q = r * k;
    F.solid(grp, F.blobD(p0, p1, (z) => q * (1 + 0.07 * Math.sin(2 * z + i * 1.3 + seed) + 0.05 * Math.sin(3 * z + i)), { n: 16 }), { lit: t.base, sh: mix(t.deep, t.core, 0.25), ink }, { e: 0.3 * q, line: true, lw: Math.min(1.1, 0.65 + q / 14) });
    if (q > 3.4) glint += F.circleD(p0 - 0.32 * q, p1 - 0.36 * q, 0.2 * q);
  });
  if (glint) el('path', { d: glint, fill: hi }, grp);
  return grp;
}
/** what runs out of a leaking cell: uneven crumbs of cytoplasm and a short thread or two, at `pts` ([x, y, r]) */
function crumbs(p, pts, host, seed = 3) {
  const t = F.tone(host), q = F.rng(seed), grp = g(p, { class: 'abx-crumbs' }); let d = '', th = '';
  pts.forEach(([x, y, r], i) => {
    if (i % 4 === 3) { th += `M${fx(x - 1.8 * r)} ${fx(y + 0.6 * r)}q${fx(0.9 * r)} ${fx(-2.2 * r)} ${fx(1.8 * r)} ${fx(-0.5 * r)}t${fx(1.7 * r)} ${fx(-0.4 * r)}`; return; }
    const a0 = q() * 6; d += I.toD(I.spline(Array.from({ length: 6 }, (_, j) => { const a = a0 + (j * Math.PI) / 3, rr = r * (0.78 + 0.42 * q()); return [x + Math.cos(a) * rr, y + Math.sin(a) * rr]; }), true, 0.5), 1);
  });
  el('path', { d, fill: t.nuc, stroke: mix(t.nucSh, INK.pen, 0.45), 'stroke-width': 0.8, 'stroke-linejoin': 'round' }, grp);
  if (th) el('path', { d: th, fill: 'none', stroke: t.nucSh, 'stroke-width': 1.3, 'stroke-linecap': 'round' }, grp);
  return grp;
}
/** a bacterium that has leaked empty: its wall buckled in, drained, a scrap of its DNA left. rod: { x, y, len, w, ang } */
function slackRod(p, { x, y, len, w, ang }) {
  const c = F.cellSet('bacteria'), L = len / 2, W = w / 2, dull = (h, k = 0.42) => mix(h, MOL.self.base, k), ca = Math.cos(ang * D2R), sa = Math.sin(ang * D2R);
  const at = ([u, v]) => [x + u * L * ca - v * W * sa, y + u * L * sa + v * W * ca];
  const out = [[-0.98, 0.1], [-0.9, -0.62], [-0.68, -0.86], [-0.46, -0.34], [-0.24, -0.3], [-0.02, -0.82], [0.22, -0.92], [0.42, -0.4], [0.6, -0.36], [0.82, -0.72], [0.97, -0.1], [0.92, 0.56], [0.66, 0.9], [0.3, 0.72], [0.06, 0.9], [-0.3, 0.98], [-0.56, 0.72], [-0.84, 0.82]];
  const shape = (k) => I.toD(I.spline(out.map(([u, v]) => at([u * (1 - k * W / L), v * (1 - k)])), true, 0.5), 1), grp = g(p, { class: 'abx-slack' });
  F.solid(grp, shape(0), { lit: dull(c.cyt.base), sh: dull(c.cyt.deep), line: INK.pen, ink: INK.pen }, { size: w, line: true, lw: 1.3 });
  el('path', { d: shape(0.24), fill: mix(dull(c.cyt.base), c.cyt.paper, 0.4), stroke: mix(dull(c.cyt.core), INK.pen, 0.2), 'stroke-width': 0.9 }, grp);
  const th = [[-0.44, 0.16], [-0.26, 0.34], [-0.1, 0.02], [0.08, 0.3], [0.22, 0.02], [0.36, 0.22]].map(at);
  el('path', { d: I.toD(I.spline(th, false, 0.5), 1), fill: 'none', stroke: dull(c.nuc.base, 0.3), 'stroke-width': 1.4, 'stroke-linecap': 'round' }, grp);
  return grp;
}

/** a piece bitten off a cancer cell: a lump of its cytoplasm, round where its membrane still is and torn on the other side (r px, turned by ang) */
function morsel(p, { x, y, r, ang = 0 }) {
  const c = Math.cos(ang * D2R), s = Math.sin(ang * D2R);
  const pts = [[-1.24, 0.24], [-1.16, -0.4], [-0.62, -0.86], [0.1, -0.94], [0.78, -0.66], [1.16, -0.12], [1.02, 0.36], [0.62, 0.42], [0.42, 0.78], [0.02, 0.6], [-0.34, 0.86], [-0.62, 0.56], [-0.98, 0.64]].map(([u, v]) => [(u * c - v * s) * r, (u * s + v * c) * r]);
  return F.shapedCell(p, { x, y, r, shape: pts, entity: 'cancer', nucleus: false, level: 'S', lw: 1.1 });
}

// ---- a macrophage that eats
/** points set evenly, about `step` px apart, along a closed run of points */
function evenly(pts, step) {
  const q = [...pts, pts[0]], at = [0]; for (let i = 1; i < q.length; i++) at.push(at[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
  const L = at[at.length - 1], n = Math.round(L / step), out = [];
  for (let i = 0, j = 1; i < n; i++) { const d = (i * L) / n; while (at[j] < d) j++; const t = (d - at[j - 1]) / (at[j] - at[j - 1] || 1); out.push([q[j - 1][0] + (q[j][0] - q[j - 1][0]) * t, q[j - 1][1] + (q[j][1] - q[j - 1][1]) * t]); }
  return out;
}
const lobes = (r) => (t) => r * (1 + 0.055 * Math.sin(3 * t + 0.4) + 0.045 * Math.sin(5 * t + 2.4) + 0.03 * Math.sin(2 * t + 1.2) + 0.02 * Math.sin(12 * t + 0.6) * (0.55 + 0.45 * Math.cos(t + 0.9)) + 0.009 * Math.sin(19 * t));
/**
 * A macrophage in the figure's own outline, so that the arms round its prey are one body with it. rod: the coated prey
 * { x, y, len, w, ang }; gap: px from the rod's wall to the membrane that holds it; arms: [how far each arm has come, as a
 * share of half the rod's outline: the one round its right end, the one round its left], thick: their breadth at the
 * root. Without a rod it is at rest. fed: it has something in a sac at its right, and its nucleus stands beside that, with
 * no vacuoles or folds (a nucleus or two vacuoles over a sac would be a face). → the cell (shapedCell()'s)
 */
function eater(p, { x, y, r, rod = null, gap = 0, arms = [0.6, 0.6], thick = 0.24 * r, fed = false, emph = 'subject', seed = 2 }) {
  const R = lobes(r); let shape = R;
  if (rod) {
    const per = rodPer(rod), fromC = ([a, b]) => Math.hypot(a - x, b - y) - R(Math.atan2(b - y, a - x));
    let d0 = 0, near = Infinity;
    for (let d = 0; d < per; d += 2) { const q = rodRun(rod, d), l = Math.hypot(q[0] - x, q[1] - y); if (l < near) { near = l; d0 = d; } }
    const side = (k, far) => {
      const end = (far * per) / 2, th = (d) => thick * (0.54 + 0.46 * Math.pow(Math.max(0, Math.cos(((d / end) * Math.PI) / 2)), 0.9));
      let root = 0; while (root < end && fromC(rodRun(rod, d0 + k * root, gap + th(root))) < 0) root += 2;
      const at = (d, o) => rodRun(rod, d0 + k * d, o).slice(0, 2), n = Math.max(3, Math.round((end - root) / 4));
      const outer = Array.from({ length: n }, (_, i) => { const d = root + 7 + ((end - root - 7) * i) / (n - 1); return at(d, gap + th(d)); });
      return { outer, inner: Array.from({ length: 31 }, (_, i) => at((end * i) / 30, gap)), cap: [0.97, 0.88, 0.72, 0.5, 0.28, 0.12, 0.03].map((q) => { const [u, v, n] = rodRun(rod, d0 + k * end, gap + th(end) * q), t = (n + k * 90) * D2R, b = th(end) * Math.sqrt(q * (1 - q)); return [u + Math.cos(t) * b, v + Math.sin(t) * b]; }), root: at(root, gap + th(root)) };
    };
    const A = side(1, arms[0]), B = side(-1, arms[1]), ang = (q) => Math.atan2(q[1] - y, q[0] - x);
    // the body's own outline, the long way round from one arm's root to the other's
    const a0 = ang(A.root) - 0.16; let a1 = ang(B.root) + 0.16; while (a1 > a0) a1 -= 2 * Math.PI; while (a0 - a1 > 2 * Math.PI) a1 += 2 * Math.PI;
    const m = Math.round((a0 - a1) / 0.04), body = Array.from({ length: m + 1 }, (_, i) => { const t = a0 + ((a1 - a0) * i) / m; return [x + Math.cos(t) * R(t), y + Math.sin(t) * R(t)]; });
    shape = evenly([...A.outer.slice().reverse(), ...body, ...B.outer, ...B.cap, ...B.inner.slice().reverse(), ...A.inner.slice(1), ...A.cap.slice().reverse()].map(([u, v]) => [u - x, v - y]), 0.075 * r);
  }
  const cell = F.shapedCell(p, { x, y, r, shape, entity: 'macrophage', emph, seed, nucleus: fed ? { at: [-0.54, -0.1], rx: r * 0.37, ry: r * 0.2, ang: 98, dent: { ang: 8, depth: 0.3 } } : { at: [-0.16, -0.3], rx: r * 0.4, ry: r * 0.27, ang: 24, dent: { ang: 74, depth: 0.3 } } });
  // its vacuoles, and the folds of its ruffled edge
  const c = F.quiet(F.cellSet('macrophage').cyt, F.emphOf(emph)), ink = F.inkAt(F.emphOf(emph)); let vac = '', folds = '';
  if (!fed) for (const [u, v, q] of [[0.34, -0.34, 0.085], [0.56, -0.06, 0.055], [0.2, -0.68, 0.045], [-0.6, 0.1, 0.06]]) vac += F.circleD(x + u * r, y + v * r, q * r);
  if (vac) el('path', { d: vac, fill: c.paper, stroke: ink, 'stroke-width': 0.9 }, cell.grp);
  if (r > 40) {
    for (const [t, w, k] of [[-0.62, 0.3, 0.88], [-0.56, 0.2, 0.8], [-2.5, 0.28, 0.88], [-2.62, 0.18, 0.79], [-1.62, 0.2, 0.9]]) { const run = [-1, -0.3, 0.4, 1].map((u) => { const a = t + u * w; return [x + Math.cos(a) * R(a) * (k - 0.05 * u * u), y + Math.sin(a) * R(a) * (k - 0.05 * u * u)]; }); folds += I.toD(I.spline(run, false, 0.5), 1); }
    if (!fed) el('path', { d: folds, fill: 'none', stroke: mix(ink, c.core, 0.3), 'stroke-width': 0.9, 'stroke-linecap': 'round', opacity: 0.8 }, cell.grp);
    // and a few fine spikes of membrane
    let hairs = '';
    for (const [t, l] of [[-0.86, 0.11], [-0.28, 0.08], [-1.24, 0.09], [-2.86, 0.07]]) { const a = R(t) * 0.985, b = a + l * r, w = 0.05; hairs += `M${fx(x + Math.cos(t) * a)} ${fx(y + Math.sin(t) * a)}Q${fx(x + Math.cos(t + w * 0.2) * (a + b) / 2)} ${fx(y + Math.sin(t + w * 0.2) * (a + b) / 2)} ${fx(x + Math.cos(t + w) * b)} ${fx(y + Math.sin(t + w) * b)}`; }
    el('path', { d: hairs, fill: 'none', stroke: ink, 'stroke-width': 1.5, 'stroke-linecap': 'round' }, cell.grp);
  }
  return cell;
}

// ---- small molecules on a cell's surface
/** an Fc receptor at cell scale, on its membrane at (x, y), reaching out along ang (screen degrees) */
const fcrMini = (p, { x, y, ang, s, host, lean = -1, emph = 'subject' }) => F.fcReceptor(p, { foot: [x, y], grip: [x + Math.cos(ang * D2R) * 5 * s, y + Math.sin(ang * D2R) * 5 * s], s, role: FCR_SET[host], lean, emph }).grp;
/** an entry receptor at cell scale: the window's, small */
function entryMini(p, { x, y, ang, s, emph = 'subject' }) {
  const q = g(p, { transform: `translate(${fx(x)} ${fx(y)}) rotate(${fx(ang + 90)})` });
  F.receptor(q, { x: 0, y: 0, s, dir: -1, tm: false, rot: ang + 90, labels: false, emph });
  return q;
}
/**
 * An antibody on the two copies of its target that stand at a and b ([x, y]) on a surface whose outward normal is n (deg).
 * kind: 'spike' (a viral protein), 'antigen' or null (what it holds is not drawn: a sugar of the capsule). ab: false for
 * the targets alone. h: the target's height. → { hinge, stem: [x, y] (its free end) }
 */
function held(targets, coat, { a, b, n, size, variant, kind = null, h = 0, emph = 'context', ab = true, tilt = 0 }) {
  const u = [Math.cos(n * D2R), Math.sin(n * D2R)], top = (q) => [q[0] + u[0] * h, q[1] + u[1] * h];
  if (kind) for (const q of [a, b]) {
    const t = g(targets);
    if (kind === 'spike') spike(t, { foot: q, tip: top(q), s: h / SPIKE, emph }); else F.antigenPin(t, { x: q[0], y: q[1], ang: n, len: h - 6.4, r: 3.2, emph });
  }
  if (!ab) return null;
  const m = [(a[0] + b[0]) / 2 + u[0] * (h + (size * 6) / 7), (a[1] + b[1]) / 2 + u[1] * (h + (size * 6) / 7)];
  F.yPin(coat, { x: m[0], y: m[1], ang: n + tilt, size, variant });
  return { hinge: m, stem: [m[0] + u[0] * size, m[1] + u[1] * size] };
}
/** two places on a cell's outline a stretch `w` px apart, about deg */
const pairOn = (cell, deg, w) => { const m = cell.edge(deg, 0), d = (w / 2 / Math.hypot(m[0] - cell.x, m[1] - cell.y)) / D2R; return { a: cell.edge(deg - d, 0), b: cell.edge(deg + d, 0), n: m[2] }; };
const SPREAD = 11 / 7;                                     // a yPin's arms' ends stand this many sizes apart

// ------------------------------------------------------------------ the windows
/** a cell's side of a window: its cytoplasm and its gently curved membrane, a little wider than the window, so that it may slide */
const side = (p, W, { entity, y, dir, s, emph = 'subject', phase = 0.9, amp = 0.32 }) => F.cellBand(p, { entity, y, dir, s, x0: W.x, x1: W.x + W.w, over: 14, far: dir > 0 ? W.y - 80 : W.y + W.h, emph, wave: { amp: amp * s, length: 46 * s, phase } });
/**
 * An antibody standing on two targets at t1 and t2 (left, right), its stem lying over by `fc` degrees (compass): what an Fc
 * receptor or C1q needs. → igg()'s result
 */
function standing(p, { t1, t2, s, fc, variant }) {
  const m = [(t1[0] + t2[0]) / 2, (t1[1] + t2[1]) / 2], half = Math.hypot(t2[0] - t1[0], t2[1] - t1[1]) / 2, up = Math.sqrt((ARM * s) ** 2 - half * half), H = [m[0], m[1] - up];
  return F.igg(p, { at: H, s, k: K, fab1: compass(H, t2), fab2: compass(H, t1), fc, variant, labels: false });
}
/** where C1q's head takes hold of a standing antibody: on the CH2 domains, on the side its stem leaves free */
function headSeat(ab, fc, s) {
  const v = vec(fc), sd = fc > 0 ? -1 : 1, n = [-v[1] * sd, v[0] * sd], H = ab.at.hinge;
  return [H[0] + v[0] * 2.5 * s + n[0] * 2.62 * s, H[1] + v[1] * 2.5 * s + n[1] * 2.62 * s];
}
/** a big count with its gloss: "0  of 4 spikes can / reach a receptor" */
function count(p, x, y, n, gloss, fill) {
  const grp = g(p, { class: 'abx-count' });
  F.text(grp, x, y, String(n), 'fk-read', { fill });
  F.lines(grp, x + 30, y - 18, gloss, 'fk-gloss', { fill: INK.type2 });
  return grp;
}
/** a "Then" label: name over glosses, no leader */
const thenLabel = (p, [x, y], name, gloss, fill) => F.label(p, { x, y, name, gloss, fill }).grp;
/** the on-stage name of a drug antibody (FIGURE-AUDIT §4 rule 9), its leader ending on the dark hinge */
const drugLabel = (p, x, y, to, { narrow = false, anchor = 'start', via = null } = {}) => F.label(p, { x, y, anchor, name: 'Drug antibody', gloss: narrow ? ['marked by its', 'dark hinge'] : ['marked by its dark hinge'], fill: ROLE.drug.text, to, via, dot: true });
/** a target's surface antigen in a window: context, its head a step deeper than its stalk, as in the Anatomy */
const targetAntigen = (p, o) => F.antigen(p, { ...o, emph: TARGET, labels: false });
/** where a label's leader meets a round thing (its middle c, radius r): on its rim, on the label's side (a `to` for label()) */
const rimOf = (c, r) => (b) => { const a = Math.atan2((b.y0 + b.y1) / 2 - c[1], (c[0] < b.x0 ? b.x0 : c[0] > b.x1 ? b.x1 : c[0]) - c[0]); return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]; };
/**
 * The ring round the spot a window magnifies, whole over whatever it lies on (a pale casing under its dashes), and its two
 * lines to a stretch of the window's edge (to). from: where on the ring each line starts (deg), so that both leave by open
 * ground; without it they are the ring's tangents.
 */
function cone(p, { x, y, r, to, from = null }) {
  const q = g(p);
  el('circle', { cx: fx(x), cy: fx(y), r, fill: 'none', stroke: INK.plate, 'stroke-width': 3, opacity: 0.7 }, q);
  const R = F.sourceRing(q, { x, y, r, to: from ? null : to });
  if (from) from.forEach((a, i) => el('line', { x1: fx(x + Math.cos(a * D2R) * r), y1: fx(y + Math.sin(a * D2R) * r), x2: to[i][0], y2: to[i][1], stroke: F.INK2, 'stroke-width': 0.75 }, R.grp));
  return q;
}

// ------------------------------------------------------------------ CSS
const CSS = `
[data-figure="${ID}"] .abx-modes { margin: 0 0 var(--s-3); }
[data-figure="${ID}"] .abx-modes .chip { font-size: var(--text-xs); }
[data-figure="${ID}"] .abx-note { font-size: var(--text-xs); font-family: var(--font-ui); color: var(--ink-3); }
[data-figure="${ID}"] .fig__controls .abx-add .btn__text { font-weight: 650; }
`;
function injectCSS() {
  if (document.getElementById(`${ID}-css`)) return;
  const s = document.createElement('style');
  s.id = `${ID}-css`;
  s.textContent = CSS;
  document.head.append(s);
}

// ================================================================== the figure
export default async function mount(fig, ctx) {
  injectCSS();
  const { gsap } = ctx;
  ctx.tag('Not to scale');

  const S = {
    mode: 'anatomy', target: 'natural',
    withAb: { block: false, flag: false, complement: false, nk: false },
    added: { block: false, flag: false, complement: false, nk: false },
  };
  let E = null;          // what draw() made for the current state: { labs, pre(), run(tl) }
  let tl = null;         // the playing scene
  // one tracker for the figure's lifetime: the runtime pauses and resumes whichever scene is current
  ctx.track({ pause() { tl?.pause(); }, resume() { tl?.resume(); }, stop() { tl?.kill(); tl = null; } });
  let st = null;
  const isCancer = () => !!TARGETS[S.mode] && S.target === 'cancer';

  // ---------------------------------------------------------------- names and the info card
  const card = ctx.ui.infoCard({ placement: 'below', empty: 'Tap or hover over a part of the antibody to read about it.', closable: false });
  const names = F.namer(ctx, {
    order: () => ORDER[S.mode] || [], minHit: ctx.stage.clientWidth < 900 ? 40 : 24,   // (a fingertip, on phone and tablet)
    onChange(rec) { if (S.mode === 'anatomy') syncCard(rec?.hot || null); },
  });
  const nm = (node, kind, key, o = {}) => {
    if (!node) return null;
    const [name, gloss] = Array.isArray(key) ? key : NAMES[key];
    return names.add(node, { kind, name, gloss, ...o });
  };
  // molecules spread over a scene are named one by one, so each hit pad fits its own molecule
  const nmEach = (node, kind, key, o = {}) => { for (const c of [...(node?.children || [])]) nm(c, kind, key, o); };

  // ---------------------------------------------------------------- chrome
  const modes = ctx.ui.chips({
    label: 'Show', hideLabel: true, options: MODES, value: 'anatomy', required: true, parent: null,
    onChange: (v) => { if (v && v !== S.mode) setMode(v); },
  });
  modes.el.classList.add('abx-modes');
  (ctx.stage.closest('.fig__main') || ctx.stage).before(modes.el);

  const addBtn = ctx.ui.button({
    label: 'Add antibodies', icon: 'plus', variant: 'primary',
    onClick: () => {
      const had = document.activeElement === addBtn.el;
      S.added[S.mode] = true; S.withAb[S.mode] = true;
      syncControls();
      show({ play: true });
      if (had) abSeg.el.querySelector('[aria-checked="true"]')?.focus();
      ctx.announce('Antibodies added. Replaying the scene with antibodies.');
    },
  });
  addBtn.el.classList.add('abx-add');
  const abSeg = ctx.ui.segmented({
    label: 'Antibodies', hideLabel: true, value: 'without',
    options: [{ value: 'without', label: 'Without antibodies' }, { value: 'with', label: 'With antibodies' }],
    onChange: (v) => { S.withAb[S.mode] = v === 'with'; show({ play: true }); },
  });
  const replayBtn = ctx.ui.button({ label: 'Replay', icon: 'replay', variant: 'ghost', onClick: () => show({ play: true }) });
  ctx.ui.spacer();
  const targetSeg = ctx.ui.segmented({
    label: 'Target', value: 'natural',
    options: [{ value: 'natural', label: 'Bacterium' }, { value: 'cancer', label: 'Cancer cell' }],
    onChange: (v) => { S.target = v; show({ play: true }); },
  });

  // the draft's five captions, one per mode, sharing one grid cell
  const capWrap = ctx.h('div', { class: 'fig__steps' });
  const capEls = MODES.map((m, i) => {
    const c = ctx.h('div', { class: 'fig__step', 'aria-hidden': 'true' }, ctx.h('p', { class: 'fig__step-text', html: ctx.steps[i]?.html || '' }));
    capWrap.append(c);
    return c;
  });
  ctx.caption.prepend(capWrap);
  function syncCaption() {
    const i = MODES.findIndex((m) => m.value === S.mode);
    capEls.forEach((c, k) => { c.classList.toggle('is-active', k === i); c.setAttribute('aria-hidden', String(k !== i)); });
  }
  function syncControls() {
    const job = S.mode !== 'anatomy';
    addBtn.el.hidden = !job || S.added[S.mode];
    abSeg.el.hidden = !job || !S.added[S.mode];
    replayBtn.el.hidden = !job;
    targetSeg.el.hidden = !TARGETS[S.mode];
    if (TARGETS[S.mode]) {
      const first = targetSeg.el.querySelector('.segmented__opt');
      if (first) first.lastChild.textContent = TARGETS[S.mode];
      targetSeg.set(S.target);
    }
    if (job) abSeg.set(S.withAb[S.mode] ? 'with' : 'without');
  }
  function syncCard(hot = null) {
    if (S.mode === 'anatomy') {
      const h = hot && HOT_PARTS[hot];
      if (h) card.show({ kicker: 'Antibody anatomy', title: h.title, body: h.body });
      else card.hide();
      return;
    }
    const C = CARDS[S.mode];
    const w = S.withAb[S.mode] ? 'with' : 'without';
    let body = C[w];
    if (typeof body === 'object') body = body[isCancer() ? 'cancer' : 'natural'];
    if (isCancer() && w === 'with') body += DRUG_NOTE;
    card.show({ kicker: C.kicker, title: w === 'with' ? 'With antibodies' : 'Without antibodies', body });
  }

  // ---------------------------------------------------------------- a scene's script
  // Every scene is drawn at its end; a script records what to set before it plays (pre) and the
  // tweens that bring it back to the end (run), so a timeline at progress 1 is the drawn state.
  function script() {
    const steps = [];
    const api = {
      /** fades in to `to` at `at` */
      appear(els, at, dur = 0.45, to = 1) {
        for (const e of [].concat(els || [])) if (e) steps.push({ pre: () => F.setAlpha(e, 0), run: (t) => F.fade(t, e, to, at, dur) });
        return api;
      },
      /** drawn shown, fades out at `at` (ends hidden) */
      vanish(els, at, dur = 0.45) {
        for (const e of [].concat(els || [])) if (e) steps.push({ pre: () => F.setAlpha(e, 1), run: (t) => F.fade(t, e, 0, at, dur) });
        return api;
      },
      /** moves from an offset to where it is drawn: legs [[dx, dy, at, dur], ...] end at [0, 0] */
      path(e, start, legs) {
        if (!e) return api;
        steps.push({
          pre: () => gsap.set(e, { x: start[0], y: start[1] }),
          run: (t) => { for (const [dx, dy, at, dur] of legs) t.to(e, { x: dx, y: dy, duration: dur, ease: MOVE }, at); },
        });
        return api;
      },
      from(e, off, at, dur = 0.9) { return api.path(e, off, [[0, 0, at, dur]]); },
      pre() { for (const s of steps) s.pre(); },
      run(t) { for (const s of steps) s.run(t); },
    };
    return api;
  }

  // ================================================================ anatomy
  function drawAnatomy(root, G) {
    const A = G.anat, s = A.s, th = A.th, H = A.H, L = A.lab;
    const art = g(root), stay = g(root), labs = g(root, { class: 'abx-labs' });
    F.caps(stay, ...A.heads[0], 'One antibody (IgG)', { anchor: A.headAnchor || 'middle', fill: AB });
    F.caps(stay, ...A.heads[1], 'Its four chains', { anchor: A.headAnchor || 'middle', fill: AB });
    // one copy of the same antigen on each tip, its head (the epitope) held by the loops, which lie over it
    const agG = g(art), abG = g(art), ab = F.igg(abG, { at: H, s, k: 1, fab1: -th, fab2: th, fc: 180, variant: 'antibody', labels: false }), kA = Math.hypot(ab.at.tip1[0] - H[0], ab.at.tip1[1] - H[1]) / TIP_A;
    const ep = [[ab.at.tip1, -th], [ab.at.tip2, th]].map(([t, a]) => { const v = vec(a), d = A.ag * 0.62; return antigenAt(agG, { x: t[0] - v[0] * d, y: t[1] - v[1] * d, ang: a + 180, s: A.ag }); });
    // hit regions for the four named parts (transparent shapes; the kit's igg is one group)
    const hit = g(art, { class: 'abx-hits' }), dom = ab.at.dom;
    const hitC = ([x, y], r) => el('circle', { cx: fx(x), cy: fx(y), r: fx(r), fill: 'transparent' }, g(hit)).parentNode;
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const hotRec = (node, id, o = {}) => { const r = nm(node, id, [HOT_PARTS[id].title, HOT_PARTS[id].card], { label: `${HOT_PARTS[id].label}: show details`, fill: AB, hot: id, ...o }); r.hot = id; return r; };
    for (const f of [dom.fab1, dom.fab2]) hotRec(hitC(mid(f.VH, f.VL), 2.5 * s), 'tips');
    for (const f of [dom.fab1, dom.fab2]) nm(hitC(mid(f.CH1, f.CL), 1.9 * s), 'fab', 'fab', { fill: AB });
    // (the cards of the hinge and the stem keep off the arms: they open to the right, over the part's own label, or, stacked,
    // in the free ground over the arms and under the stem)
    hotRec(hitC([H[0], H[1] + 0.2 * s], 1.2 * s), 'hinge', { keepOut: G.compact ? [[0, H[1] - 9.4 * s, 2 * H[0], 20 * s]] : [[0, 0, 2 * H[0], H[1] - 2.2 * s], [H[0] - 3.8 * s, H[1] + 2.8 * s, 7.6 * s, 8 * s]] });
    const fcG = g(hit);
    el('rect', { x: fx(H[0] - 3.8 * s), y: fx(H[1] + 1.4 * s), width: fx(7.6 * s), height: fx(8 * s), rx: 8, fill: 'transparent' }, fcG);
    hotRec(fcG, 'fc', { keepOut: [[0, 0, 2 * H[0], H[1] + 0.8 * s]] });
    // (the epitope's card opens over the antibody: it keeps off everything below `over`)
    for (const [i, e] of ep.entries()) nm(e.grp, 'epitope', 'epitope', { fill: ROLE.antigen.text, at: () => [...e.at(0.7), 1.4 * A.ag], keepOut: [[0, A.over, 2 * A.sizes, A.sizes]] });

    // each domain's name in the middle of what shows of it (nudged by ångströms, where another domain or a leader's dot lies over it)
    const cmp = !!G.compact, nameDomains = (d, k, nudge) => {
      const put = (id, [x, y], [u, v] = nudge[id] || [0, 0]) => domainName(abG, x + u * k, y + v * k, id.replace(/_.$/, ''), A.dom[0]);
      for (const [f, n] of [['fab1', 1], ['fab2', 2]]) for (const [id, pt] of Object.entries(d[f])) put(`${id}_${n}`, pt);
      for (const id of ['CH2', 'CH3']) for (const pt of d.fc[id]) put(`${id}_${pt[0] < d.mid ? 1 : 2}`, pt);
    };
    nameDomains({ ...dom, mid: H[0] }, kA, { VL_1: [-4.6, 4.6], VH_1: [0, -1], CH1_1: [2, -6], CL_2: [4, 6], VH_2: cmp ? [-1.6, -5.5] : [0, -2], VL_2: [0.6, 1], CH2_1: [-1.6, 0], CH2_2: [1.6, 0], CH3_1: [-4, 0], CH3_2: [cmp ? 5.6 : 8.6, -2] });

    // the two bonds that tie the heavy chains, as rungs across the hinge
    const [b0, b1] = ab.at.bonds; el('path', { d: `M${fx(b0[0])} ${fx(b0[1])}L${fx(b1[0])} ${fx(b1[1])}`, stroke: mix(MOL.heavy.base, MOL.heavy.deep, 0.35), 'stroke-width': fx(0.2 * s) }, abG);   // (the strands lie together between them)
    for (let i = 0; i < 4; i += 2) { const [p, q] = ab.at.cys.hinge.slice(i, i + 2), w = Math.max(1.8, 0.13 * s), d = `M${fx(p[0])} ${fx(p[1])}L${fx(q[0])} ${fx(q[1])}`; for (const [c, k] of [[INK.pen, w + 2], [MOL.light.paper, w]]) el('path', { d, stroke: c, 'stroke-width': fx(k), 'stroke-linecap': 'round' }, abG); }

    // labels round the IgG. The two glosses the caption already gives in full (gene rearrangement; the heavy chains'
    // lower constant regions) say on the stage only what the part is and does
    const lab = (o) => F.label(labs, o), V1 = dom.fab1, V2 = dom.fab2, C2 = dom.fc.CH2.slice().sort((a, b) => b[0] - a[0])[0];
    lab({ x: L.tips[0], y: L.tips[1], anchor: 'middle', name: 'Variable regions', gloss: cmp ? ['the binding site, at', 'both tips; identical'] : ['the binding site, at both tips; identical'], fill: AB, to: [[V1.VH[0] + 0.5 * s, V1.VH[1] - 1.5 * s], [V2.VH[0] - 0.5 * s, V2.VH[1] - 1.5 * s]] });
    if (L.epitope) lab({ x: L.epitope[0], y: L.epitope[1], name: 'Epitope', gloss: ['the shape each tip fits;', 'one copy per tip'], fill: ROLE.antigen.text, to: ep[0].at(1.2, -1.05) });
    lab({ x: L.fab[0], y: L.fab[1], name: 'Fab arm', gloss: cmp ? ['VH + CH1', 'beside VL + CL'] : ['VH + CH1 beside', 'VL + CL'], fill: AB, to: [V1.CL[0] - 0.9 * s, V1.CL[1] + 1.1 * s] });
    lab({ x: L.hinge[0], y: L.hinge[1], name: 'Hinge', gloss: cmp ? ['flexible; two', 'bonded strands'] : ['flexible; two strands,', 'joined by disulfide bonds'], fill: AB, to: [ab.at.bonds[0][0] + 0.66 * s, ab.at.bonds[0][1] + 0.1 * s] });
    lab({ x: L.fc[0], y: L.fc[1], name: 'Fc region', gloss: cmp ? ['the stem: Fc', 'receptors and', 'complement', 'bind here'] : ['the stem: Fc receptors', 'and complement bind here'], fill: AB, to: [C2[0] + 0.9 * s, C2[1] + 1.2 * s] });

    // the same four chains, drawn apart: the two heavy ones (tip to stem base) to either side, a light one off each arm
    const cs = A.cs, [hw, lw] = A.apart.map((q) => q * cs), chainsG = g(art), [X, Y] = [A.X, A.Y];
    const one = (chain, x, y) => {
      const c = F.igg(chainsG, { at: [x, y], s: cs, k: 1, fab1: -th, fab2: th, fc: 180, variant: 'antibody', chain, labels: false });
      for (const [id, [u, v]] of [...Object.entries(c.at.dom.fab1), ...Object.entries(c.at.dom.fab2), ...['CH2', 'CH3'].map((q) => [q, c.at.dom.fc[q][0]])].filter(([, pt]) => pt)) { const [p, q] = (cmp && { VL: [3, 1.5], CH2: [-2, 0] }[id]) || [0, 0]; domainName(c.grp, u + (chain.endsWith('1') ? p : -p), v + q, id, A.dom[1]); }
      return c.at.dom;
    };
    const off = vec(-th - 58), l1 = one('light1', X - hw + off[0] * lw, Y + off[1] * lw), l2 = one('light2', X + hw - off[0] * lw, Y + off[1] * lw), h1 = one('heavy1', X - hw, Y), h2 = one('heavy2', X + hw, Y);
    // (their ring stands between their two labels; their card keeps off the sizes and, but on the phone, the headings)
    const ringY = [A.lightY + 22, A.heavyY - 13], [hx, hy] = A.heads[1];
    hotRec(chainsG, 'chains', { at: () => [X, (ringY[0] + ringY[1]) / 2, (ringY[1] - ringY[0]) / 2 - 9], keepOut: [cmp ? null : G.wide ? [hx - 80, hy - 12, 160, 14] : [hx, hy - 12, 116, 14], [16, A.sizes - (G.wide ? 22 : 44), 560, 60]] });
    // the light chains' leaders run round the outside of each heavy chain, at every width
    const vl = [[l1.fab1.VL[0] - 0.9 * cs, l1.fab1.VL[1] - 0.6 * cs], [l2.fab2.VL[0] + 0.9 * cs, l2.fab2.VL[1] - 0.6 * cs]];
    lab({ x: X, y: A.lightY, anchor: 'middle', name: 'Light chains ×2', gloss: ['one lines each arm'], fill: AB, to: vl, via: vl.map(([x]) => [[x, A.lightY - 5]]) });
    const heavyGloss = G.name === 'desktop' ? ['each runs from a tip to the stem’s base;', 'the Fc is heavy chain only']
      : G.name === 'tablet' ? ['each runs from a tip to the stem’s base; the Fc is heavy chain only'] : ['tip to the stem’s base;', 'the Fc is heavy chain only'];
    lab({ x: X, y: A.heavyY, anchor: 'middle', name: 'Heavy chains ×2', gloss: heavyGloss, fill: AB, to: [h1, h2].map((d) => { const c = d.fc.CH3[0]; return [c[0], c[1] + 1.5 * cs]; }) });

    // the sugars that sit between the two CH2, named where the chains stand apart
    const sug = [h1, h2].map((d, i) => { const [u, v] = d.fc.CH2[0], k = (kA * cs) / s; return [u + (i ? -1 : 1) * 14.5 * k, v + 1.6 * k]; });
    const sl = lab({ x: X, y: L.sugar, anchor: 'middle', gloss: ['sugars'], glossFill: F.textOn(MOL.gly.core) });
    sug.forEach((q, i) => F.leader(sl.grp, [[X + (i ? 5 : -5), L.sugar + 6], q], { owner: sl.id }));

    // real sizes: what "Not to scale" stands for
    const sz = g(art);
    const items = [
      (q, x, y) => F.yPin(q, { x, y: y - 3, ang: -90, size: 11, variant: 'antibody' }),
      (q, x, y) => F.virus(q, { x: x + 4, y: y - 1, r: 10, spikes: 10 }),
      (q, x, y) => F.bacterium(q, { x: x + 16, y: y - 1, len: 42, w: 16, flagella: 0 }),
      (q, x, y) => F.healthyCell(q, { x: x + 12, y: y - 2, r: 20 }),
    ];
    const words = [['Antibody ', '~15 nm', AB], ['Virus ', '~100 nm', T('virus')], ['Bacterium ', '1–2 µm', T('bacteria')], ['Body cell ', '10–20 µm', T('healthy')]];
    const pos = G.name === 'desktop' ? { caps: [32, A.sizes + 4], at: [[160, A.sizes, 178], [348, A.sizes, 374], [532, A.sizes, 578], [758, A.sizes, 800]] }
      : G.name === 'tablet' ? { caps: [16, A.sizes - 32], at: [[24, A.sizes, 42], [162, A.sizes, 186], [296, A.sizes, 344], [450, A.sizes, 488]] }
        : { caps: [16, A.sizes - 26], at: [[26, A.sizes + 12, 44], [172, A.sizes + 12, 196], [24, A.sizes + 62, 72], [172, A.sizes + 62, 210]] };
    F.caps(stay, ...pos.caps, 'Real sizes', { fill: INK.type2 });
    items.forEach((f, i) => {
      const [x, y, tx] = pos.at[i];
      f(sz, x, y);
      if (G.name === 'desktop') F.text(stay, tx, y + 4, [[words[i][0], 'fk-name', words[i][2]], [words[i][1], 'fk-gloss', INK.type2]], 'fk-gloss');
      else F.label(stay, { x: tx, y: y - 4, name: words[i][0].trim(), gloss: [words[i][1]], fill: words[i][2] });
    });
    nm(sz, 'sizes', 'sizes');
    return { labs };
  }

  // ================================================================ block (neutralization)
  function drawBlock(root, G, { withAb }) {
    const B = G.block, W = B.W, s = B.s;
    const back = g(root), mid = g(root), front = g(root), labs = g(root, { class: 'abx-labs' });
    const sc = script();
    // cell scale: a body cell (context) with entry receptors on its surface, idle once the virus is coated
    const cell = F.healthyCell(back, { ...B.cell, emph: 'context' });
    const recs = g(back);
    for (const d of B.recs) { const [x, y, n] = cell.edge(B.contact + d, -1); entryMini(recs, { x, y, ang: n, s: B.rs, emph: withAb ? 'context' : 'subject' }); }
    nm(cell.grp, 'body', 'body', { fill: T('healthy') });
    nmEach(recs, 'entry', 'entry', { fill: ROLE.ink.text, pad: 6 });
    const [cx0, cy0, n0] = cell.edge(B.contact, 0), nx = Math.cos(n0 * D2R), ny = Math.sin(n0 * D2R);
    // the virus: twelve spikes, and with antibodies one antibody on every neighbouring two of them
    const vr = B.vr, tipR = 1.5 * vr, ySize = (2 * tipR * Math.sin(15 * D2R)) / SPREAD;
    const virusOn = (q, x, y, { r = vr, coat = withAb, emph = 'subject' } = {}) => {
      const v = F.virus(q, { x, y, r, spikes: 12, ang: n0 + 180 + (coat ? 45 : 0), emph });
      if (coat) for (let i = 0; i < 12; i += 2) { const p = v.at.spikes[i], z = v.at.spikes[i + 1], n = p.deg + 15, m = [(p.tip[0] + z.tip[0]) / 2, (p.tip[1] + z.tip[1]) / 2], d = (ySize * 6) / 7 - 1; F.yPin(q, { x: m[0] + Math.cos(n * D2R) * d, y: m[1] + Math.sin(n * D2R) * d, ang: n, size: ySize, variant: 'antibody', emph }); }
      return v;
    };
    const away0 = withAb ? 6.7 * B.rs + 5 + tipR * Math.cos(15 * D2R) + (ySize * 13) / 7 : 5.7 * B.rs + tipR;
    const at = [cx0 + nx * away0, cy0 + ny * away0], start = [at[0] - 150, at[1] - 170];
    // the ring holds the virus and the receptor it meets, and stands on the cell's surface
    const cr = away0 / 2 + (withAb ? 1.2 : 0.78) * vr, conn = cone(mid, { x: cx0 + nx * cr, y: cy0 + ny * cr, r: cr, ...B.cone });
    if (withAb) {
      // the coated virus touched the cell (faint) and drifts off along the arrow
      const ghost = g(mid), away = g(front), arr = g(mid), R = 2.4 * vr;
      virusOn(ghost, ...at, { emph: 'faint' });
      virusOn(away, ...B.leave);
      nm(away, 'virus', 'virusCoat', { fill: T('virus') });
      const v0 = [B.leave[0] - at[0], B.leave[1] - at[1]], L0 = Math.hypot(...v0), u = [v0[0] / L0, v0[1] / L0];
      if (L0 > 2 * R + 30) F.arrow(arr, [[at[0] + u[0] * (R + 7), at[1] + u[1] * (R + 7)], [B.leave[0] - u[0] * (R + 9), B.leave[1] - u[1] * (R + 9)]], { w: 1.4 });
      const off = (p) => [p[0] - B.leave[0], p[1] - B.leave[1]];
      sc.path(away, off(start), [[...off(at), 0.1, 1.2], [0, 0, 2.4, 1.1]]);
      sc.appear(ghost, 2.4, 0.4).appear(arr, 2.9, 0.4);
      const lm = F.label(labs, { x: B.lab.moves[0], y: B.lab.moves[1], anchor: B.lab.moves[2] || 'start', name: 'Moves on', gloss: ['coated virus'], fill: T('virus'), to: rimOf(B.leave, vr) });
      const lc = F.label(labs, { x: B.lab.cant[0], y: B.lab.cant[1], name: 'Can’t attach', gloss: ['or get in'], fill: HOT, to: rimOf(at, vr) });
      sc.appear(lc.grp, 1.6).appear(lm.grp, 3.2);
    } else {
      // the virus docks: a spike in a receptor's socket; another is already inside
      const v = g(front);
      virusOn(v, ...at);
      nm(v, 'virus', 'virusFree', { fill: T('virus') });
      sc.from(v, [start[0] - at[0], start[1] - at[1]], 0.1, 1.3);
      const inside = g(front), [ix, iy, ir] = B.inV;
      virusOn(inside, ix, iy, { r: ir });
      nm(inside, 'virus', 'virusIn', { fill: T('virus') });
      sc.path(inside, [at[0] - ix, at[1] - iy], [[0, 0, 2.6, 1.0]]).appear(inside, 2.6, 0.3);
      const li = F.label(labs, { x: B.lab.inside[0], y: B.lab.inside[1], name: 'Viruses get in', gloss: ['the key fits'], fill: HOT, to: rimOf([ix, iy], ir) });
      sc.appear(li.grp, 3.2);
    }
    if (B.lab.cellCaps) F.caps(labs, ...B.lab.cellCaps, 'Body cell', { fill: T('healthy', 'context') });

    // the window: the virus above, the body cell below, at nm scale
    const mg = F.magnifier(mid, W), I0 = mg.inner, th = F.SYN.th * s;
    const cellS = side(I0, W, { entity: 'healthy', y: W.y + W.h - B.cellBand, dir: -1, s, emph: 'context', amp: 0.2 }), face = cellS.yf;
    const thA = 40, half = ARM * s * Math.sin(thA * D2R), hingeY = face - 8.2 * s - ARM * s;
    const plugWith = hingeY - ARM * s * Math.cos(thA * D2R), plugSeat = face - 5.5 * s, plug = withAb ? plugWith : plugSeat;
    const spX = B.hx.flatMap((h) => [h - half, h + half]);
    const recG = g(I0);
    const rcs = spX.map((x) => F.receptor(recG, { ...cellS.foot(x), s, labels: false, emph: withAb ? 'context' : 'subject' }));
    nmEach(recG, 'entry', 'entry', { fill: ROLE.ink.text });
    // the virus side: its envelope (a large arc) with the capsid behind it, its spikes, and the antibodies bound to
    // them; it moves as one
    const vSide = g(I0), mx = (spX[0] + spX[spX.length - 1]) / 2, Rv = 1600, xr = Math.max(...spX.map((x) => Math.abs(x - mx)));
    const cyc = plug - 9.2 * s - Math.sqrt((Rv + th / 2) ** 2 - xr * xr), envFace = (x) => cyc + Math.sqrt((Rv + th / 2) ** 2 - (x - mx) ** 2);
    el('circle', { cx: mx, cy: cyc, r: Rv, fill: F.tone('virus').wash, class: 'fk-ground' }, vSide);
    // (coated, the virus is held off so high that only the shell's lower edge would show)
    if (!withAb) capsidArc(vSide, { cx: mx, cy: cyc, r: Rv - th / 2 - 4.4 * s, s, x0: W.x - 20, x1: W.x + W.w + 20 });
    F.arcMembrane(vSide, mx, cyc, Rv, 65, 115, th, F.membraneTone('virus', 'context'));
    const spG = g(vSide), abG = withAb ? g(vSide) : null;   // (the arms' tips lie over the knobs they cover)
    const sps = spX.map((x, i) => spike(spG, { foot: [x, envFace(x)], tip: [x, withAb ? plug + 0.5 * s : rcs[i].at.socket[1] + 1.1 * s], s, tm: true }));
    nmEach(spG, 'spike', 'spike', { fill: HOT, keepOut: G.wide ? [] : [[W.x, envFace(mx) - th, W.w, W.h]] });   // (stacked, the card opens over the window's head)
    if (withAb) {
      B.hx.forEach((h, i) => F.igg(abG, { at: [h, hingeY], s, k: K, fab1: -thA, fab2: thA, fc: i ? 186 : 175, variant: 'antibody', labels: false }));
      nmEach(abG, 'ab', 'abNat', { fill: AB });
    }
    sc.from(vSide, [0, withAb ? -70 : -(plugSeat - plugWith) - 70], 1.0, withAb ? 1.0 : 1.5);
    sc.appear([conn, mg.grp], 0.9, 0.4);
    const capV = F.caps(labs, mx, W.y + 30, 'Virus', { anchor: 'middle', fill: T('virus') });
    const capC = F.caps(labs, G.compact ? B.lx : mx, W.y + W.h - 10, 'Body cell', { anchor: G.compact ? 'start' : 'middle', fill: T('healthy') });
    const last = sps[sps.length - 1], lastR = rcs[rcs.length - 1], cmp = G.compact;
    const ls = F.label(labs, { x: B.lx, y: last.at.side[1] - (cmp ? 0.6 : G.wide || withAb ? 0.2 : 1.3) * s, name: 'Spike protein', gloss: cmp ? ['the virus’s key'] : ['the virus’s key', 'to the receptor'], fill: HOT, to: last.at.side });
    const head = lastR.at.head, rY = withAb ? head[1] - (cmp ? 3.2 : 2.4) * s : head[1] + (cmp ? -0.4 : G.wide ? 1.2 : 0.9) * s;
    const lr = F.label(labs, { x: B.lx, y: rY, name: 'Entry receptor', gloss: withAb ? ['its socket', 'stays empty'] : ['the key fits', 'its socket'], fill: ROLE.ink.text, to: [head[0] + 2.3 * s, head[1] - 0.1 * s] });
    let la = null;
    if (withAb) {
      const v2 = vec(thA), hR = B.hx[B.hx.length - 1];
      la = F.label(labs, { x: B.lx, y: hingeY + (cmp ? -1.2 : 0.8) * s, name: 'Antibodies', gloss: ['tips cover', 'every spike'], fill: AB, to: [hR + v2[0] * ARM * s * 0.55 + 1.0 * s, hingeY + v2[1] * ARM * s * 0.55 + 0.6 * s] });
    }
    // the count, where it happens
    const nSp = spX.length;
    const ct = count(labs, B.count[0], B.count[1], withAb ? 0 : nSp, withAb ? [`of ${nSp} spikes can`, 'reach a receptor'] : [`of ${nSp} spikes in a`, 'receptor’s socket'], HOT);
    sc.appear([capV, capC], 1.0).appear([ls.grp, lr.grp, la?.grp], 2.0).appear(ct, 2.3);
    return { labs, pre: sc.pre, run: sc.run };
  }

  // ---------------------------------------------------------------- a cell coated and gripped, at cell scale
  /**
   * What stands on a target cell: pairs of its surface proteins, an antibody on each pair (`ab`), and where another cell is
   * docked on it (D, a dock() result) one of that cell's Fc receptors on each stem. offs: the pairs in the contact, px along
   * it; degs: the others, by their place round the cell. Returns the three groups.
   */
  function coatCell(p, { cell, D = null, offs = [], degs, size, kind, h, variant, ab, host, contactDeg = -90 }) {
    const targets = g(p), coat = g(p), grips = D ? g(D.lifted) : null, w = size * SPREAD, o = { size, variant, kind, h, ab };
    const inContact = offs.map((off) => {
      if (!D) { const [x, y] = [cell.x, cell.y], r = Math.hypot(cell.edge(contactDeg)[0] - x, cell.edge(contactDeg)[1] - y); return held(targets, coat, { ...pairOn(cell, contactDeg + off / r / D2R, w), ...o }); }
      const a = D.contact.at(off - w / 2).b, b = D.contact.at(off + w / 2).b, q = held(targets, coat, { a, b, n: D.ang, ...o });
      if (q) { const f = D.contact.at(off - 4.4).a; fcrMini(grips, { x: f[0], y: f[1], ang: Math.atan2(q.stem[1] - f[1], q.stem[0] - f[0]) / D2R, s: size / 5.2, host }); }
      return q;
    });
    degs.forEach((d, i) => held(targets, coat, { ...pairOn(cell, d, w), ...o, tilt: 5 * Math.sin(i * 2.3) }));
    return { targets, coat, grips, inContact };
  }

  // ================================================================ engulfment (opsonization)
  function drawFlag(root, G, { withAb, cancer }) {
    const P = G.flag, W = P.W, s = P.s, cmp = G.compact;
    const back = g(root), mid = g(root), front = g(root), labs = g(root, { class: 'abx-labs' });
    const sc = script(), variant = cancer ? 'drug' : 'antibody', abFill = cancer ? ROLE.drug.text : AB, [mx, my, mr] = P.mac;
    let src, slip = null;   // (slip: a receptor with nothing to hold, where "Binds poorly" points)
    const ng = (cancer && P.lab.noGripC) || P.lab.noGrip;
    if (cancer) {
      // a cancer cell, and the macrophage docked on its coat (with) or over it with nothing to hold
      const [x, y, r] = P.cancer, h = 11, gap = h + (P.size * 13) / 7 + 5, look = { x, y, r, seed: 4, emph: 'context' }, A = P.angC, u = [Math.cos(A * D2R), Math.sin(A * D2R)], d = r + gap + 5 + P.macC * 0.92;
      let cell, macG, D = null, m;
      if (withAb) {
        D = F.dock(back, { a: { draw: F.macrophage, r: P.macC, seed: 5, emph: 'subject' }, b: { draw: F.cancerCell, ...look }, ang: A, pairs: [], gap, press: 0.15 });
        cell = D.b; macG = D.lifted; m = D.a;
      } else { cell = F.cancerCell(g(back), look); macG = g(back); m = F.macrophage(macG, { x: x + u[0] * d, y: y + u[1] * d, r: P.macC, seed: 5, emph: 'subject' }); for (const i of [-2, -1, 0, 1, 2]) { const [ex, ey, en] = m.edge(A + 180 + i * 11, -1); fcrMini(macG, { x: ex, y: ey, ang: en, s: P.size / 5.2, host: 'macrophage', lean: i % 2 ? 1 : -1 }); if (i === ng?.[3]) slip = [ex, ey, en]; } }
      nm(cell.grp, 'target', 'cancer', { fill: T('cancer') });
      const n = cmp ? 2 : 3, w = P.size * SPREAD + (cmp ? 5 : 9), offs = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * w);
      const C = coatCell(back, { cell, D, offs, degs: P.degsC, size: P.size, kind: 'antigen', h, variant, ab: withAb, host: 'macrophage', contactDeg: A });
      nmEach(C.targets, 'antigen', 'target', { fill: ROLE.antigen.text, pad: 4 });
      nmEach(C.coat, 'ab', 'abDrug', { fill: abFill, pad: 4 });
      nm(macG, 'mac', 'mac', { fill: T('macrophage') });
      if (withAb) sc.appear(C.coat, 0.1, 0.6);
      sc.from(macG, [u[0] * 44, u[1] * 44], 0.6, 1.0);
      // the ring about the middle of the contact, or of the gap where one fails to form
      const c0 = withAb ? [D.contact.x, D.contact.y] : cell.edge(A, h + (gap - h) * 0.42);
      src = { x: c0[0], y: c0[1], ...P.coneC };
      F.caps(labs, m.x, m.y - P.macC * 1.1 - 14, 'Macrophage', { anchor: 'middle', fill: T('macrophage') });
    } else {
      // an encapsulated bacterium: bare, in its full colour under a macrophage that finds no hold; or coated, in the
      // arms of the macrophage, whose Fc receptors have the stems
      const rod = P.rod, tg = g(back);
      sugarCoat(tg, rod, P.pad, withAb ? 'context' : 'subject');
      F.bacterium(tg, { ...rod, flagella: 0, emph: withAb ? 'context' : 'subject' });
      nm(tg, 'target', 'bact', { fill: T('bacteria') });
      const per = rodPer(rod), n = Math.floor(per / (P.size * SPREAD + 6)), ds = Array.from({ length: n }, (_, i) => (i * per) / n + 2.4 * Math.sin(i * 2.1));
      if (withAb) {
        const coat = g(back), w = P.size * SPREAD;
        ds.forEach((d, i) => { const a = rodRun(rod, d - w / 2, P.pad), b = rodRun(rod, d + w / 2, P.pad); held(null, coat, { a, b, n: rodRun(rod, d)[2], size: P.size, variant, tilt: 5 * Math.sin(i * 1.7) }); });
        nmEach(coat, 'ab', 'abNat', { fill: abFill, pad: 4 });
        sc.appear(coat, 0.1, 0.6);
        // it comes down on the coat, and its membrane closes round
        const rest = g(back), wrap = g(back), grips = g(wrap);
        eater(rest, { x: mx, y: my, r: mr });
        eater(wrap, { x: mx, y: my, r: mr, rod, gap: P.gap, arms: P.arms, thick: P.thick });
        wrap.append(grips);
        ds.forEach((d) => { const q = ((d + per / 2) % per) - per / 2; if (q > P.arms[0] * per * 0.5 - 2 || q < -P.arms[1] * per * 0.5 + 4) return; const f = rodRun(rod, d + 4, P.gap); fcrMini(grips, { x: f[0], y: f[1], ang: f[2] + 180, s: P.size / 5.2, host: 'macrophage' }); });
        nm(rest, 'mac', 'mac', { fill: T('macrophage') });
        nm(wrap, 'mac', 'mac', { fill: T('macrophage') });
        sc.from(rest, [0, -60], 0.6, 1.0).vanish(rest, 2.3, 0.4).appear(wrap, 2.2, 0.4);
      } else {
        const macG = g(back), cell = eater(macG, { x: mx, y: my - P.lift, r: mr });
        for (const [i, a] of [50, 66, 84, 101, 119, 134].entries()) { const [x, y, nn] = cell.edge(a, -1); fcrMini(macG, { x, y, ang: nn, s: P.size / 5.2, host: 'macrophage', lean: i % 2 ? 1 : -1 }); if (a === ng?.[3]) slip = [x, y, nn]; }
        nm(macG, 'mac', 'mac', { fill: T('macrophage') });
        sc.from(macG, [0, -60], 0.6, 1.0);
      }
      const c = withAb ? P.cone : P.coneW;
      src = { x: c.at[0], y: c.at[1], ...c };
      F.caps(labs, ...P.lab.mac, 'Macrophage', { fill: T('macrophage') });
    }
    const tl1 = cancer ? P.lab.cancer : (withAb && P.lab.targetWith) || P.lab.target;
    if (tl1) F.caps(labs, tl1[0], tl1[1], cancer ? 'Cancer cell' : 'Bacterium', { anchor: tl1[2], fill: cancer ? T('cancer') : T('bacteria') });
    const conn = cone(mid, src);

    // the window: the macrophage above, the target below
    const mg = F.magnifier(mid, W), I0 = mg.inner, host = cancer ? 'cancer' : 'bacteria';
    const macSide = g(I0), macB = side(macSide, W, { entity: 'macrophage', y: P.yM, dir: 1, s }), mFace = macB.yf;
    const thA = P.th, half = ARM * s * Math.sin(thA * D2R), agFace = mFace + (8.2 + ARM * Math.cos(thA * D2R)) * s;
    const tSide = g(I0), tB = side(tSide, W, { entity: host, y: agFace + EPI * s, dir: -1, s, emph: 'context', phase: 2.6 }), bFace = tB.yf;
    if (!cancer) {
      // (named by a stretch just inside the window, so that its frame stays in it; its card opens below, over the wall)
      const cap = COAT * s; capsuleLayer(tSide, tB, { x0: W.x, x1: W.x + W.w, h: cap, s });
      const hit = g(tSide); el('rect', { x: W.x + 9, y: fx(bFace - cap - 2), width: W.w - 18, height: fx(cap + 4), fill: 'transparent' }, hit);
      nm(hit, 'capsule', 'capsule', { fill: T('bacteria'), pad: 0, keepOut: [[W.x, W.y, W.w, bFace - cap - W.y]] });
    }
    const agG = g(tSide), feet = P.hx.map((h) => [h - half, h + half].map((x) => tB.foot(x)));
    feet.flat().forEach((f, i) => (cancer ? targetAntigen(agG, { ...f, s, flip: i % 2 === 0 }) : sugarChain(agG, { x: f.x, y: f.y, top: EPI * s, s, th: i % 2 ? thA : -thA, seed: i })));
    // (an antigen's card keeps off the tips that hold it, and opens to the side of the window it stands nearer)
    [...agG.children].forEach((c, i, all) => { const f = feet.flat()[i], left = i < all.length / 2; nm(c, 'antigen', cancer ? 'target' : 'antigenCap', { fill: ROLE.antigen.text, keepOut: [[W.x, W.y, W.w, agFace + 1.6 * s - W.y], [left ? f.x + 2 * s : f.x - 3 * s, agFace, s, 8 * s]] }); });
    const abG = withAb ? g(tSide) : null, fcrG = g(I0);   // the receptors above the antibodies, sliding with the macrophage's side
    const abs = withAb ? feet.map(([a, b], i) => standing(abG, { t1: [a.x, a.y - EPI * s], t2: [b.x, b.y - EPI * s], s, fc: P.fc[i], variant })) : [];
    const rs = P.hx.map((h, i) => {
      const sd = P.fc[i] > 0 ? -1 : 1, foot = macB.face(h + sd * (withAb ? 3.2 : 0.6 + 0.7 * i) * s).slice(0, 2);
      return fcrIn(fcrG, { foot, s, lean: sd, host: 'macrophage', ...(withAb ? { on: abs[i] } : { grip: [foot[0] - sd * (0.4 + 0.3 * i) * s, foot[1] + (4.5 - 0.25 * i) * s] }) });
    });
    nmEach(fcrG, 'fcr', withAb ? 'fcr' : 'fcrEmpty', { fill: T('macrophage'), keepOut: G.wide ? [] : [[W.x, P.yM, W.w, W.h]] });
    if (withAb) { nmEach(abG, 'ab', cancer ? 'abDrug' : 'abNat', { fill: abFill }); sc.appear(abG, 0.9, 0.5); }
    sc.appear([conn, mg.grp], 0.9, 0.4);
    sc.from(macSide, [0, -3 * s], 1.3, 1.0).from(fcrG, [0, -3 * s], 1.3, 1.0);
    const capM = F.caps(labs, W.x + 18, W.y + (cmp ? 24 : 28), 'Macrophage', { fill: T('macrophage') });
    const capT = F.caps(labs, W.x + 18, W.y + W.h - 14, cancer ? 'Cancer cell' : 'Bacterium', { fill: cancer ? T('cancer') : T('bacteria') });
    const li = P.hx.length - 1, R = rs[li], lx = P.lx, lbl = [], lastF = feet[li][1];
    if (withAb) {
      const A = abs[li], C3 = A.at.dom.fc.CH3, far = C3[0][0] > C3[1][0] ? C3[0] : C3[1], hy = A.at.hinge[1];
      // the receptor's leader passes over the stem's end and comes down on the head that has hold of it
      const yR = mFace + 0.8 * s + 5, d2 = R.at.d2;
      lbl.push(F.label(labs, { x: lx, y: yR, name: 'Fc receptor', gloss: [cmp ? 'grips the Fc' : 'grips the Fc region'], fill: T('macrophage'), to: [d2[0] + 0.1 * s, d2[1] - 0.9 * s], via: [[P.hx[li] + 0.5 * s, yR - 5]] }));
      const yF = Math.max(far[1] - 0.2 * s, yR + 42);
      lbl.push(F.label(labs, { x: lx, y: yF, name: 'Fc region', gloss: ['faces out'], fill: abFill, to: [far[0] + 0.7 * s, far[1] + 0.1 * s] }));
      if (cancer) lbl.push(drugLabel(labs, lx, Math.max(hy + (cmp ? 1.8 : 0.9) * s, yF + 41), A.at.hinge, { narrow: true }));
      lbl.push(F.label(labs, { x: lx, y: cancer ? agFace + (cmp ? 3.4 : 2.2) * s : agFace - 22, name: 'Fab arms', gloss: [cancer ? 'on the target' : 'on the capsule'], fill: abFill, to: [A.at.dom.fab1.VL[0] > A.at.dom.fab1.VH[0] ? A.at.dom.fab1.VL[0] + 0.7 * s : A.at.dom.fab1.VH[0] + 0.7 * s, A.at.dom.fab1.VL[1] + 0.2 * s] }));
    } else {
      lbl.push(F.label(labs, { x: lx, y: mFace + (cmp ? 1.6 : 2.6) * s, name: 'Fc receptor', gloss: ['nothing', 'to grip'], fill: T('macrophage'), to: [Math.max(R.at.d1[0], R.at.d2[0]) + 0.8 * s, (R.at.d1[0] > R.at.d2[0] ? R.at.d1 : R.at.d2)[1]] }));
      if (!cancer) lbl.push(F.label(labs, { x: lx, y: bFace - COAT * s - 48, name: 'Capsule', gloss: ['slick, nothing', 'to grip'], fill: T('bacteria'), to: [lx + 2.2 * s, bFace - 0.72 * COAT * s] }));
      else lbl.push(F.label(labs, { x: lx, y: agFace - 0.2 * s, name: 'Target protein', gloss: ['nothing on it'], fill: ROLE.antigen.text, to: [lastF.x + 0.9 * s, lastF.y - 5.2 * s] }));
    }
    const nGrip = withAb ? P.hx.length : 0;
    const ct = count(labs, P.count[0], P.count[1], nGrip, withAb ? ['Fc regions', 'gripped'] : ['Fc regions', 'to grip'], T('macrophage'));
    sc.appear([capM, capT], 1.0).appear(lbl.map((l) => l.grp), 2.0).appear(ct, 2.3);

    // then: engulfed, with its coat, in a phagosome (or a piece of the cancer cell); without, it slips
    if (withAb) {
      const thenG = g(front), [tx, ty] = P.then.at, r = P.then.r;
      // the scene's macrophage again, its sacs well inside it (what they hold is drawn below, its coat on)
      const m2 = eater(thenG, { x: tx, y: ty, r, seed: 4, fed: true });
      const sac = (u, v, q, holds, ang) => { const a = F.phagosome(m2.grp, { x: tx + u * r, y: ty + v * r, r: q * r, holds, ang, seed: 4 }); a.cargo?.grp.remove(); return a; };
      const ph = cancer ? sac(0.12, 0.26, 0.4, null) : sac(0.23, 0.1, 0.55, 'bacterium', -24);
      if (cancer) {
        // bitten-off pieces of it, each with the antibodies that were on it
        const sac2 = sac(0.34, -0.44, 0.19, null), size = P.size * 0.46, big = morsel(ph.inner, { x: ph.x - r * 0.02, y: ph.y + r * 0.03, r: r * 0.23, ang: -14 });
        for (const d of [-172, -112, -28]) { const [x, y, n] = big.edge(d, (size * 6) / 7); F.yPin(ph.inner, { x, y, ang: n, size, variant: 'drug' }); }
        morsel(sac2.inner, { x: sac2.x, y: sac2.y + r * 0.02, r: r * 0.105, ang: 62 });
        nm(ph.grp, 'phago', 'nibbled', { fill: T('macrophage') });
      } else {
        const rod = { x: ph.x, y: ph.y, len: r * 0.66, w: r * 0.24, ang: -24 }, per = rodPer(rod), size = P.size * 0.42, n = Math.floor(per / (size * SPREAD + 2.4));
        F.bacterium(ph.inner, { ...rod, flagella: 0, wall: 'thin' });
        for (let i = 0; i < n; i++) { const [x, y, a] = rodRun(rod, (i * per) / n, (size * 6) / 7 + 0.6); F.yPin(ph.inner, { x, y, ang: a, size, variant: 'antibody' }); }
        nm(ph.grp, 'phago', 'engulfed', { fill: T('macrophage') });
      }
      const tl0 = thenLabel(labs, P.then.lab, cancer ? 'Engulfed or nibbled' : 'Engulfed', cancer ? ['whole, or piece', 'by piece'] : ['bacterium and coat,', 'in a phagosome'], T('macrophage'));
      sc.appear([thenG, tl0], 2.8, 0.5);
    } else if (cmp) {
      // what it cannot hold stays outside it, whole
      const thenG = g(front), { mac: [ax, ay, ar], rod, cell: [cx, cy, cr] } = P.then.free;
      if (cancer) { F.macrophage(thenG, { x: ax, y: ay, r: ar * 0.82, seed: 5, level: 'M', emph: 'subject' }); F.cancerCell(thenG, { x: cx, y: cy, r: cr, seed: 4, level: 'M' }); }
      else { eater(thenG, { x: ax, y: ay, r: ar }); sugarCoat(thenG, rod, P.pad * 0.6); F.bacterium(thenG, { ...rod, flagella: 0 }); }
      sc.appear([thenG, thenLabel(labs, P.then.lab, 'Binds poorly', ['nothing to grip'], INK.type)], 2.4, 0.5);
    } else {
      const a = slip[2] * D2R, k = 0.95 * P.size, ln = F.label(labs, { x: ng[0], y: ng[1], anchor: ng[2], name: 'Binds poorly', gloss: ['nothing to grip'], fill: INK.type, to: [slip[0] + Math.cos(a) * k, slip[1] + Math.sin(a) * k] });
      sc.appear(ln.grp, 2.4);
    }
    return { labs, pre: sc.pre, run: sc.run };
  }

  // ================================================================ complement
  function drawComp(root, G, { withAb, cancer }) {
    const C = G.complement, W = C.W, cmp = G.compact;
    const back = g(root), mid = g(root), front = g(root), labs = g(root, { class: 'abx-labs' });
    const sc = script(), variant = cancer ? 'drug' : 'antibody', abFill = cancer ? ROLE.drug.text : AB, hostT = cancer ? T('cancer') : T('bacteria');
    // cell scale: the target, with a cluster of antibodies and a few lone ones. wall(d, out): its outline, d px round from the top
    const tgtG = g(back), rod = C.rod, perR = rodPer(rod); let wall;
    if (cancer) {
      const [x, y, r] = C.cancer, cell = F.cancerCell(tgtG, { x, y, r, seed: 6, emph: 'context' }), f = (2 * Math.PI * r) / perR;
      wall = (d, out = 0) => cell.edge(-90 + (d * f) / r / D2R + (d > 0 && d < perR / 4 ? -12 : 0), out);
      nm(tgtG, 'target', 'cancer', { fill: hostT });
    } else {
      F.bacterium(tgtG, { ...rod, flagella: 0, emph: 'context' }); wall = (d, out = 0) => rodRun(rod, d, out);
      nm(tgtG, 'target', ['Bacterium', 'Its membrane is where complement’s pores open.'], { fill: hostT });
    }
    const size = C.size, sp = size * SPREAD, step = sp + (cmp ? 3 : 5), comp = g(front), pores = g(front), leak = g(front);
    const stemEnd = (d) => wall(d, (size * 13) / 7);
    if (withAb) {
      const coat = g(back), h = cancer ? 9 : 0, tg = g(back), places = [...[-1, 0, 1].map((i) => C.cluster + i * step), ...((cancer && C.loneC) || C.lone)];
      const at = places.map((d, i) => { const a = wall(d - sp / 2), b = wall(d + sp / 2); return held(tg, coat, { a, b, n: wall(d)[2], size, variant, kind: cancer ? 'antigen' : null, h, tilt: i > 2 ? 5 * Math.sin(i * 2) : 0 }); });
      nmEach(tg, 'antigen', 'target', { fill: ROLE.antigen.text, pad: 4 });
      nmEach(coat, 'ab', cancer ? 'abDrug' : 'abNat', { fill: abFill, pad: 4 });
      sc.appear(coat, 0.1, 0.6);
      // a drug's name at a lone Y, its leader ending on the dark hinge
      if (cancer) { const k = C.lab.drug[2]; sc.appear(drugLabel(labs, C.lab.drug[0], C.lab.drug[1], at[k].hinge, { narrow: true }).grp, 1.0); }
      // C3b bonded to the surface near the cluster, pores open in the wall beyond it, and the contents running out
      for (const [d, a] of G.wide ? [[-1, 8], [-1.62, -14], [1, 12], [1.7, -8]] : [[-1, 8], [-1.7, -14], [-2.4, 10]]) { const q = wall(C.cluster + (d < 0 ? d * 1.0 - 1 : d + 1) * step * 1.02, 2.6); F.c3b(comp, { x: q[0], y: q[1], r: cmp ? 3.6 : 4.8, ang: q[2] + 90 + a, role: COMPL }); }
      const poreAt = [C.cluster - 4.2 * step, C.cluster - (cancer ? 7 : 6.9) * step], pw = cmp ? 11 : 15;
      const out = [];
      for (const d of poreAt) {
        const q = wall(d, cancer ? -2 : -3), v = [Math.cos(q[2] * D2R), Math.sin(q[2] * D2R)], u = [-v[1], v[0]];
        F.macPore(g(pores, { transform: `translate(${fx(q[0])} ${fx(q[1])}) rotate(${fx(q[2] + 90)})` }), { x: 0, y: 0, th: cmp ? 6 : 8, w: pw, h: cmp ? 7 : 9, role: COMPL });
        for (const [a, o, r] of [[-1, 17, 1.9], [3.5, 23, 2.5], [-5, 28, 1.6], [6, 34, 1.9], [-1, 38, 2.4]]) out.push([q[0] + v[0] * o * (cmp ? 0.72 : 1) + u[0] * a, q[1] + v[1] * o * (cmp ? 0.72 : 1) + u[1] * a, r]);
      }
      crumbs(leak, out, cancer ? 'cancer' : 'bacteria', 5);
      nmEach(comp, 'c3b', 'c3b', { fill: COMP, pad: 6 });
      nmEach(pores, 'pore', 'pore', { fill: COMP, pad: 6 });
      sc.appear(comp, 2.7, 0.5).appear(pores, 3.3, 0.4).appear(leak, 3.7, 0.5);
    } else {
      // a few complement proteins drift past; with nothing to hold, few bind
      [[C.cluster + 0.1 * step, 1, 10], [C.lone[0] * 0.55, 1.2, -14], [C.cluster + 5.4 * step, 1.1, 24]].forEach(([d, o, tilt]) => { const q = wall(d, (cmp ? 27 : 40) * o); F.c1q(comp, { x: q[0], y: q[1], s: cmp ? 3 : 4.2, tilt, role: COMPL }); });
      nmEach(comp, 'c1q', 'c1q', { fill: COMP, pad: 6 });
      sc.from(comp, [-60, 0], 0.6, 1.6);
    }
    const cap = cancer ? C.lab.capsC : C.lab.caps;
    F.caps(labs, cap[0], cap[1], cancer ? 'Cancer cell' : 'Bacterium', { anchor: cap[2] || 'middle', fill: hostT });
    const sq = stemEnd(C.cluster), src = { x: sq[0], y: sq[1], ...C.cone };
    const conn = cone(mid, src);
    if (withAb) {
      const [cx, cy, can = 'start'] = (cancer && C.lab.clusterDrug) || C.lab.cluster;
      const lc = F.label(labs, { x: cx, y: cy, anchor: can, name: 'Antibodies cluster', gloss: ['several Fc regions', 'close together'], fill: abFill, to: rimOf([src.x, src.y], src.r) });
      sc.appear(lc.grp, 1.0);
    }

    // the window(s): one antibody | three close together | then
    const mg = compRow(mid, W, C, { withAb, cancer, variant, sc, labs, compact: cmp });
    const mg2 = C.W2 ? compThen(mid, C.W2, { s: 9, withAb, cancer, sc, labs }) : null;   // on the phone the "then" has a window of its own
    sc.appear([conn, mg.grp, mg2?.grp], 0.9, 0.4);

    // then: the target leaks and collapses (or, without, stays whole)
    if (withAb) {
      const thenG = g(front), [tx, ty] = C.thenPic.at, { r = 40, len = 104, w = 27 } = C.thenPic;   // (the tablet's row under the window is shallow: a smaller picture)
      if (cancer) F.burstCell(thenG, { x: tx, y: ty, r, entity: 'cancer', tear: -28, seed: 4, debris: 3, emph: 'context' });
      else {
        const slack = { x: tx, y: ty, len, w, ang: -8 }; slackRod(thenG, slack);
        const u = [Math.cos(-8 * D2R), Math.sin(-8 * D2R)], out = [];
        for (const f of [-0.12, 0.3]) for (const [a, o, q] of (C.thenPic.low ? [[-3, 0.7, 1.7], [5, 0.86, 2.2], [-9, 0.8, 1.4]] : [[-2, 0.72, 1.7], [4, 0.95, 2.3], [-6, 1.12, 1.5], [1, 1.36, 2]])) out.push([tx + u[0] * f * len + u[1] * o * w + a, ty + u[1] * f * len - u[0] * o * w, q]);
        crumbs(thenG, out, 'bacteria', 8);
      }
      nm(thenG, 'target', [cancer ? 'Cancer cell, dying' : 'Bacterium, dying', 'Its contents leak out through the pores.'], { fill: hostT });
      const tl0 = thenLabel(labs, C.thenPic.lab, cancer ? 'Leaks and dies' : 'Leaks and collapses', ['its contents out', 'through the pores'], hostT);
      sc.appear([thenG, tl0], 4.1, 0.5);
    } else if (!G.wide) {
      // it stays whole
      const thenG = g(front), [tx, ty] = C.thenPic.at, { r, len, w } = C.thenPic;
      if (cancer) F.cancerCell(thenG, { x: tx, y: ty, r: 0.9 * r, seed: 6, level: 'M' }); else F.bacterium(thenG, { x: tx, y: ty, len, w: w * 1.3, ang: -8, flagella: 0 });
      nm(thenG, 'target', cancer ? 'cancer' : ['Bacterium', 'Whole: no pores opened in its membrane.'], { fill: hostT });
      sc.appear([thenG, thenLabel(labs, C.thenPic.lab, 'Stays whole', ['no pores form'], hostT)], 2.8, 0.5);
    }
    return { labs, pre: sc.pre, run: sc.run };
  }
  /** the complement window: a lone antibody, three close together, and (with room) the outcome */
  function compRow(p, W, C, { withAb, cancer, variant, sc, labs, compact }) {
    const { s, hx, fc, then, heads: headY, verdicts } = C, mg = F.magnifier(p, W), I0 = mg.inner, host = cancer ? 'cancer' : 'bacteria';
    const B = side(I0, W, { entity: host, y: C.bFace, dir: -1, s, emph: 'context', phase: 2.2, amp: 0.26 }), thA = C.th, half = ARM * s * Math.sin(thA * D2R);
    const hingeY = C.bFace - (EPI + ARM * Math.cos(thA * D2R)) * s, [h1, h2, h3] = hx.slice(1);
    const agG = g(I0), abG = g(I0), agX = withAb ? hx.flatMap((h) => [h - half, h + half]) : Array.from({ length: compact ? 8 : 10 }, (_, i, n = compact ? 7 : 9) => W.x + 30 + ((W.w - 60) * (i + 0.2 * Math.sin(i * 2.4))) / n);
    const feet = agX.map((x) => B.foot(x));
    feet.forEach((f, i) => targetAntigen(agG, { ...f, s, flip: (withAb ? i : [0, 1, 1, 0, 1, 0, 0, 1, 0, 1][i]) % 2 === 0 }));
    nmEach(agG, 'antigen', cancer ? 'target' : 'antigen', { fill: ROLE.antigen.text });
    const qG = g(I0), lab = [];
    if (withAb) {
      const abs = hx.map((h, i) => standing(abG, { t1: [feet[2 * i].x, feet[2 * i].y - EPI * s], t2: [feet[2 * i + 1].x, feet[2 * i + 1].y - EPI * s], s, fc: fc[i], variant }));
      const seat = abs.map((ab, i) => headSeat(ab, fc[i], s));
      nmEach(abG, 'ab', cancer ? 'abDrug' : 'abNat', { fill: cancer ? ROLE.drug.text : AB });
      sc.appear(abG, 0.9, 0.5);
      // the lone antibody: one head finds one Fc; the rest swing free, and the protein drifts on
      const Q = [seat[0][0] + 0.9 * s, seat[0][1] - 5.4 * s], swing = ([u, v]) => [Q[0] + u * s, Q[1] + v * s], loneQ = g(qG), arr = g(qG);
      F.c1q(loneQ, { top: swing([1.3, -3.9]), knot: Q, heads: [swing([-2.5, 2.6]), swing([2.1, 1.7]), seat[0], ...[[-4.1, 0.3], [4.3, 0.9], [3.9, -1.7]].map(swing)], s, role: COMPL, emph: 'context' });
      F.arrow(arr, [[Q[0] + 2.9 * s, Q[1] - 4.0 * s], [Q[0] + 5.3 * s, Q[1] - 5.7 * s]], { w: 1.4 });
      // the cluster: three heads bound, one on each Fc; the other three hang between and behind. It holds
      const knot = [h2 + 0.2 * s, hingeY - 11 * s], Y = (seat[1][1] + seat[2][1] + seat[3][1]) / 3;
      const free = [[knot[0] + 1.5 * s, knot[1] + 3.1 * s], [(seat[1][0] + seat[2][0]) / 2 - 0.5 * s, Y - 2.5 * s], [(seat[2][0] + seat[3][0]) / 2 + 0.7 * s, Y - 2.8 * s]];
      const clQ = g(qG);
      F.c1q(clQ, { top: [knot[0] + 0.7 * s, knot[1] - 4.1 * s], knot, heads: [...free, ...seat.slice(1)], s, role: COMPL });
      nm(clQ, 'c1q', 'c1q', { fill: COMP });
      nm(loneQ, 'c1q', ['C1q, at a lone antibody', 'One head finds one Fc: too weak a hold, so it drifts on.'], { fill: COMP });
      sc.path(loneQ, [-2 * s, -6 * s], [[0, 0, 1.4, 0.8], [3 * s, -3 * s, 2.3, 0.7], [0, 0, 2.9, 0.01]]);
      sc.from(clQ, [0, -6 * s], 1.6, 1.0);
      sc.appear(arr, 2.4, 0.3);
      if (!compact) lab.push(F.label(labs, { x: h3 + 2.9 * s, y: Math.max(knot[1] - 3.0 * s, headY + 56), name: 'Complement protein', gloss: ['binds clustered Fc regions'], fill: COMP, to: [knot[0] + 0.8 * s, knot[1] - 2.2 * s] }));
    } else {
      // no antibodies: complement proteins drift past, finding nothing to hold
      const top = C.bFace - (EPI + 0.6) * s, cs = compact ? [[hx[0] + 6 * s, top - 7.6 * s, -10], [h2 + 5 * s, top - 11.5 * s, 14]] : [[hx[0] + 4.6 * s, top - 8.4 * s, -10], [h2 - 0.6 * s, top - 13 * s, 9], [h3 + 7.4 * s, top - 7.4 * s, 20]];
      for (const [x, y, tilt] of cs) F.c1q(qG, { x, y, s, tilt, role: COMPL });
      nmEach(qG, 'c1q', 'c1q', { fill: COMP });
      sc.from(qG, [-8 * s, 0], 1.2, 1.8);
      if (!compact) lab.push(F.label(labs, { x: cs[1][0] - 13.5 * s, y: cs[1][1] - 3.6 * s, name: 'Complement protein', gloss: ['few bind'], fill: COMP, to: [cs[1][0] + 0.1 * s, cs[1][1] - 2.4 * s] }));
    }
    // column heads
    const colH = (x, name, gl, kind = null) => {
      // (one label: an open card that lies on it clears it whole, its mark too)
      const q = g(labs, { class: 'fk-label' }), c = F.caps(q, x, headY, name, { anchor: 'middle', fill: INK.type2 });
      F.lines(q, x, headY + 18, gl, 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
      if (kind) { let w = name.length * 8.4; try { w = c.getComputedTextLength(); } catch { /* not laid out */ } F.verdictMark(q, { x: x - w / 2 - 12, y: headY - 4.5, kind, s: 12 }); }
      return q;
    };
    const hd = [];
    if (headY != null) {
      if (withAb) hd.push(colH(C.headX, 'One antibody', ['few bind: one Fc', 'is nothing to hold'], 'no'), colH(h2, 'Three, close together', ['complement binds'], 'yes'));
      else hd.push(colH((hx[0] + h3) / 2, 'No antibodies', ['complement drifts past'], 'no'));
    } else {
      // the phone: the outcomes as lines under the window, with drawn ✕ and ✓
      const line = (x, kind, name, gl) => { const q = g(labs); F.verdictMark(q, { x: x + 6, y: verdicts.y - 5, kind, s: 12 }); F.label(q, { x: x + 18, y: verdicts.y, name, gloss: gl, fill: INK.type }); return q; };
      if (withAb) hd.push(line(verdicts.x[0], 'no', 'One antibody', ['one Fc: nothing', 'to hold']), line(verdicts.x[1], 'yes', 'Three together', ['complement', 'protein binds']));
      else hd.push(line(verdicts.x[0], 'no', 'No antibodies', ['complement proteins drift', 'past; few bind']));
    }
    if (then != null) hd.push(compThenParts(I0, labs, { x: then, B, s, withAb, cancer, sc, colH, lp: C.lab.pore, w: 3.8 * s, h: 4.4 * s }));
    const capB = F.caps(labs, W.x + 18, W.y + W.h - 14, cancer ? 'Cancer cell' : 'Bacterium', { fill: cancer ? T('cancer') : T('bacteria') });
    sc.appear([...hd, capB], 1.0).appear(lab.map((l) => l.grp), 2.6);
    return mg;
  }
  /** the outcome: C3b coats the surface, a pore stands open through the membrane, the contents leak → its heading */
  function compThenParts(p, labs, { x, B, s, withAb, cancer, sc, colH, lp, w, h }) {
    if (!withAb) return colH(x, 'No pores', ['membrane whole']);
    const cG = g(p), pG = g(p), at = (dx) => B.face(x + dx * s);
    for (const [dx, a, r] of [[-w / s / 2 - 2.0, -10, 0.72], [-w / s / 2 - 3.8, 12, 0.62], [w / s / 2 + 2.05, 8, 0.7]]) { const q = at(dx); F.c3b(cG, { x: q[0], y: q[1] - 0.52 * s, r: r * s, ang: q[2] + a, role: COMPL }); }
    const y0 = at(0)[1], mouth = F.macPore(pG, { x, y: y0 + B.th / 2, th: B.th, w, h, role: COMPL }).at.mouth;
    crumbs(pG, [[0.1, -0.2, 0.3], [-0.7, 1.4, 0.22], [0.8, 2.2, 0.34], [-0.2, 3.2, 0.26], [0.9, 4.4, 0.2], [-1.1, 4.8, 0.32], [0.3, 6.0, 0.24], [-0.4, 7.4, 0.2]].map(([dx, dy, r]) => [mouth[0] + dx * s, mouth[1] - dy * s, r * s]), cancer ? 'cancer' : 'bacteria', 4);
    nm(cG, 'c3b', 'c3b', { fill: COMP });
    nm(pG, 'pore', 'pore', { fill: COMP });
    sc.appear(cG, 2.9, 0.5).appear(pG, 3.4, 0.5);
    const lbP = F.label(labs, { x: lp[0], y: lp[1], name: 'Pore', gloss: ['contents', 'leak out'], fill: COMP, from: lp[0] < x ? [lp[0] + 26, lp[1] + 40] : null, to: [x + (lp[0] < x ? -1 : 1) * (w / 2 + 0.36 * s), y0 - h + 0.9 * s] });
    sc.appear(lbP.grp, 3.5);
    return colH(x, 'Then', ['coat and pores']);
  }
  /** the phone's second complement window: the outcome on its own */
  function compThen(p, W, { s, withAb, cancer, sc, labs }) {
    const mg = F.magnifier(p, W), B = side(mg.inner, W, { entity: cancer ? 'cancer' : 'bacteria', y: W.y + W.h - 50, dir: -1, s, emph: 'context', phase: 2.2, amp: 0.2 });
    const colH = (x, name, gl) => { const q = g(labs); F.caps(q, W.x + 14, W.y + 24, name, { fill: INK.type2 }); F.lines(q, W.x + 14, W.y + 42, gl, 'fk-gloss', { fill: INK.type2 }); return q; };
    sc.appear(compThenParts(mg.inner, labs, { x: W.x + 178, B, s, withAb, cancer, sc, colH, lp: [W.x + 240, W.y + 30], w: 4 * s, h: 4.2 * s }), 1.0);
    return mg;
  }

  // ================================================================ ADCC (NK cells)
  function drawNK(root, G, { withAb, cancer }) {
    const N = G.nk, W = N.W, s = N.s, cmp = G.compact;
    const back = g(root), mid = g(root), front = g(root), labs = g(root, { class: 'abx-labs' });
    const sc = script(), variant = cancer ? 'drug' : 'antibody', abFill = cancer ? ROLE.drug.text : AB, hostT = cancer ? T('cancer') : T('healthy');
    // cell scale: the target, and the NK cell pressed flat on it (with), or touching it and finding nothing to grip
    const [tx, ty, tr] = N.tgt, h = cancer ? 11 : cmp ? 12 : 14, gap = h + (N.size * 13) / 7 + 5, draw = cancer ? F.cancerCell : F.healthyCell;
    const look = cancer ? { x: tx, y: ty, r: tr, seed: 3, emph: 'context' } : { x: tx, y: ty, r: tr, sides: 7, seed: 12, state: 'infected', mhc: 0, emph: 'context' };
    const u = [Math.cos(N.ang * D2R), Math.sin(N.ang * D2R)]; let D = null, tgt, nk, nkG;
    if (withAb) {
      D = F.dock(back, { a: { draw: F.nkCell, r: N.nkR, seed: 5, granules: 'contact' }, b: { draw, ...look }, ang: N.ang, pairs: [], gap, press: 0.2 });
      tgt = D.b; nk = D.a; nkG = D.lifted;
    } else {
      tgt = draw(g(back), look); nkG = g(back);
      const e = tgt.edge(N.ang, 0), d = Math.hypot(e[0] - tx, e[1] - ty) + h + N.size + 11 + N.nkR;   // (its receptors clear of what they do not bind)
      nk = F.nkCell(nkG, { x: tx + u[0] * d, y: ty + u[1] * d, r: N.nkR, seed: 5 });
      for (const i of [-2, -1, 0, 1, 2]) { const [x, y, n] = nk.edge(N.ang + 180 + i * 15, -1); fcrMini(nkG, { x, y, ang: n, s: N.size / 5.2, host: 'nk', lean: i % 2 ? 1 : -1 }); }
    }
    nm(tgt.grp, 'target', cancer ? 'cancer' : 'infected', { fill: hostT });
    // MHC class I is acting (the brake) only without antibodies; the rest of what the target shows is context
    const mhcG = g(back);
    for (const a of N.mhc) { const [x, y, n] = tgt.edge(a, 0); F.mhcPin(mhcG, { x, y, ang: n, len: cmp ? 4.5 : 6, r: cmp ? 3 : 3.8, role: !cancer && a === N.mhc[1] ? 'hot' : 'pep', emph: withAb ? 'context' : 'subject' }); }
    nmEach(mhcG, 'mhc', withAb ? 'mhcWith' : 'mhc', { fill: INK.type2, pad: 6, keepOut: [[tx - tr, ty - tr, 2 * tr, 1.72 * tr]] });   // (their card keeps off the cell and its contact)
    const n = cmp ? 2 : 3, w = N.size * SPREAD + 5, offs = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * w * 1.04);
    const C = coatCell(back, { cell: tgt, D, offs, degs: N.degs, size: N.size, kind: cancer ? 'antigen' : 'spike', h, variant, ab: withAb, host: 'nk', contactDeg: N.ang });
    nmEach(C.targets, 'viral', cancer ? 'target' : 'viral', { fill: cancer ? ROLE.antigen.text : HOT, pad: 4 });
    nmEach(C.coat, 'ab', cancer ? 'abDrug' : 'abNat', { fill: abFill, pad: 4 });
    if (withAb) sc.appear(C.coat, 0.1, 0.6);
    nm(nkG, 'nk', 'nk', { fill: T('nk') });
    sc.from(nkG, [u[0] * 60 + 30, u[1] * 60], 0.6, 1.1);
    F.caps(labs, nk.x, nk.y - N.nkR * 1.05 - 12, 'NK cell', { anchor: 'middle', fill: T('nk') });
    F.caps(labs, tx + (N.lab.tgt || 0), ty + tr + (G.wide ? 26 : 19), cancer ? 'Cancer cell' : 'Infected cell', { anchor: 'middle', fill: hostT });
    // the ring about the middle of the contact, or midway between the receptors and what they find nothing on
    const m = D ? [D.contact.x, D.contact.y] : tgt.edge(N.ang, h + (N.size + 3) / 2), src = { x: m[0], y: m[1], ...N.cone };
    const conn = cone(mid, src);

    // the window: the NK cell above, the target below
    const mg = F.magnifier(mid, W), I0 = mg.inner, reach = cancer ? EPI : SPIKE - 0.2;
    const nkSide = g(I0), nB = side(nkSide, W, { entity: 'nk', y: N.yN, dir: 1, s, amp: 0.26 }), nFace = nB.yf;
    const thA = N.th, half = ARM * s * Math.sin(thA * D2R), agTop = nFace + (7.4 + ARM * Math.cos(thA * D2R)) * s, tFace = agTop + reach * s;
    const tSide = g(I0), tB = side(tSide, W, { entity: cancer ? 'cancer' : 'healthy', y: tFace, dir: -1, s, emph: 'context', phase: 2.6, amp: 0.26 });
    const feet = N.hx.map((x) => [x - half, x + half].map((q) => tB.foot(q))), vpI = g(tSide);
    for (const f of feet.flat()) { if (cancer) targetAntigen(vpI, { ...f, s, flip: vpI.childElementCount % 2 === 0 }); else spike(vpI, { foot: [f.x + 0.55 * s * Math.sin(vpI.childElementCount * 2.1 + 0.6), f.y], tip: [f.x, f.y - reach * s - 0.2 * s], s: N.sv * s, tm: true, emph: 0.6 * TARGET }); }
    nmEach(vpI, 'viral', cancer ? 'target' : 'viral', { fill: cancer ? ROLE.antigen.text : HOT });
    const abG = withAb ? g(tSide) : null, kill = g(I0), fG = g(I0);
    const abs = withAb ? feet.map(([a, b], i) => standing(abG, { t1: [a.x, a.y - reach * s], t2: [b.x, b.y - reach * s], s, fc: N.fc[i], variant })) : [];
    if (withAb) { nmEach(abG, 'ab', cancer ? 'abDrug' : 'abNat', { fill: abFill }); sc.appear(abG, 0.9, 0.5); }
    const rs = N.hx.map((x, i) => {
      const sd = N.fc[i] > 0 ? -1 : 1, foot = nB.face(x + sd * (withAb ? 3.2 : 0.5 + 0.6 * i) * s).slice(0, 2);
      return fcrIn(fG, { foot, s, lean: sd, host: 'nk', ...(withAb ? { on: abs[i] } : { grip: [foot[0] - sd * (0.5 + 0.3 * i) * s, foot[1] + (4.5 - 0.25 * i) * s] }) });
    });
    nmEach(fG, 'fcr', withAb ? 'fcr' : 'fcrEmpty', { fill: T('nk'), keepOut: G.wide ? [] : [[W.x, N.yN, W.w, W.h]] });
    // kill grammar at lens scale: a granule open to the cleft, its perforin and granzymes crossing between two of the
    // antibodies, a perforin pore through the target's membrane under it
    const grI = g(nkSide), inY = N.yN - nB.th, x = N.lane; let sac = null;   // (the granules further back lie clear of the membrane, the receptors' stubs and the words)
    if (withAb) {
      const dock = g(null), pay = g(kill), perf = g(kill);
      nB.grp.after(dock);
      // the way free for them: wide under the opening, narrower between the stems, narrowest between the arms
      const lane = cmp ? (y) => (y > agTop - 0.8 * s ? [x - 1.1 * s, x + s] : y > agTop - 3.8 * s ? [x - 0.7 * s, x + 2.4 * s] : [x - 1.6 * s, x + 2.2 * s])
        : (y) => (y > agTop - s ? [x - 1.45 * s, x + 1.45 * s] : [x - 2.4 * s, x + 2.4 * s]);
      sac = F.fusedGranule(dock, { band: nB, x, rx: N.sac[0], ry: N.sac[1], neck: 0, held: cmp ? 5 : 8, keep: true, run: tFace - nFace - 5.2 * s, spread: 3 * s, lane });
      pay.append(sac.loose.grp);
      F.perforinPore(perf, { x: x - 0.1 * s, y: tB.face(x)[1] + tB.th / 2, th: tB.th, w: 1.8 * s, h: 3 * s });
      const [bx0, by0, bx1, by1] = sac.box, hit = g(dock);
      el('rect', { x: fx(bx0), y: fx(by0), width: fx(bx1 - bx0), height: fx(by1 - by0), rx: fx((bx1 - bx0) / 3), fill: 'transparent' }, hit);
      nm(hit, 'granule', 'granule', { fill: ROLE.pay.text, pad: 0, keepOut: [[W.x, N.yN + s, W.w, W.h]] });
      nm(pay, 'payload', 'payload', { fill: ROLE.pay.text });
      nmEach(perf, 'payload', 'payload', { fill: ROLE.pay.text });
      sc.appear(dock, 2.4, 0.4).vanish(nB.membrane, 2.8, 0.05).appear(pay, 2.8, 0.5).appear(perf, 3.3, 0.4);
    }
    const far = withAb ? [cmp ? [0.108, 0.6, 1.4] : [0.13, 0.63, 1.9]] : (cmp ? [[0.215, 0.68, 1.5], [0.4, 0.5, 1.8], [0.66, 0.66, 1.4], [0.86, 0.5, 1.6]] : [[0.18, 0.7, 1.6], [0.3, 0.5, 1.9], [0.455, 0.7, 1.4], [0.54, 0.4, 1.7], [0.615, 0.72, 1.5]]);
    far.forEach(([fu, fv, r], i) => F.granule(grI, { x: W.x + fu * W.w, y: W.y + fv * (inY - W.y), r: r * s, seed: i * 3 + 2 }));
    nmEach(grI, 'granule', ['Granules', withAb ? 'Perforin and granzymes, waiting further back.' : 'Perforin and granzymes, kept inside: nothing gripped.'], { fill: ROLE.pay.text });
    sc.appear([conn, mg.grp], 0.9, 0.4);
    sc.from(nkSide, [0, -3 * s], 1.3, 1.0).from(fG, [0, -3 * s], 1.3, 1.0);
    const capN = F.caps(labs, W.x + 18, W.y + (cmp ? 24 : 28), 'NK cell', { fill: T('nk') });
    const capT = F.caps(labs, W.x + 18, W.y + W.h - 14, cancer ? 'Cancer cell' : 'Infected cell', { fill: hostT });
    const li = N.hx.length - 1, R = rs[li], lx = N.lx, lbl = [], lastF = feet[li][1];
    if (withAb) {
      const A = abs[li], hy = A.at.hinge[1], f1 = A.at.dom.fab1;
      lbl.push(F.label(labs, { x: N.lab.granules[0], y: N.lab.granules[1], anchor: cmp ? 'start' : 'end', name: 'Granules', gloss: ['release perforin', 'and granzymes'], fill: ROLE.pay.text, to: sac.near(x + (cmp ? 200 : -200), N.lab.granules[1]) }));
      lbl.push(F.label(labs, { x: lx, y: R.at.d1[1] - (G.wide ? 0.6 : 1.7) * s, name: 'Fc receptors', gloss: ['grip the', 'Fc regions'], fill: T('nk'), to: [R.at.d1[0] + 0.7 * s, R.at.d1[1]] }));
      const yD = hy + (cmp ? 3 : 2) * s;
      if (cancer) lbl.push(drugLabel(labs, lx, yD, A.at.hinge, { narrow: true }));
      lbl.push(F.label(labs, { x: lx, y: cancer ? Math.max(agTop + (cmp ? 3.8 : 3) * s, yD + 56) : agTop + 1.2 * s, name: 'Fab arms bind', gloss: [cancer ? 'the target protein' : 'a viral protein'], fill: abFill, to: [Math.max(f1.VL[0], f1.VH[0]) + 0.7 * s, f1.VL[1] + 0.3 * s] }));
    } else {
      lbl.push(F.label(labs, { x: lx, y: nFace + 2.4 * s, name: 'Fc receptors', gloss: ['nothing', 'to grip'], fill: T('nk'), to: [R.at.d1[0] + 0.7 * s, R.at.d1[1]] }));
      lbl.push(F.label(labs, { x: lx, y: tFace - (cmp ? 7.2 : 6.2) * s, name: cancer ? 'Target protein' : 'Viral protein', gloss: ['no antibody', 'on it'], fill: cancer ? ROLE.antigen.text : HOT, to: cancer ? [lastF.x + 0.9 * s, lastF.y - 5 * s] : [lastF.x + 2.1 * N.sv * s, lastF.y - (cmp ? 7.4 : 5.4) * s] }));
    }
    const nG = withAb ? N.hx.length : 0;
    const ct = count(labs, N.count[0], N.count[1], nG, withAb ? ['Fc regions', 'gripped'] : ['Fc regions', 'to grip'], T('nk'));
    sc.appear([capN, capT], 1.0).appear(lbl.map((l) => l.grp), withAb ? 3.0 : 2.0).appear(ct, withAb ? 3.2 : 2.3);

    // then: the target dies by apoptosis, the NK cell leaves intact (or, without, it moves on)
    if (withAb) {
      const thenG = g(front), [dx, dy, dr] = N.then.dead, [kx, ky, kr] = N.then.nk, deadG = g(thenG), goneG = g(thenG);
      draw(deadG, { ...look, x: dx, y: dy, r: dr, state: 'apoptotic', emph: 'subject' });
      nm(deadG, 'dead', 'dead', { fill: hostT, keepOut: [[tx - tr, ty - tr, 2 * tr, 2 * tr]] });   // (its card keeps off the live cell)
      F.nkCell(goneG, { x: kx, y: ky, r: kr, seed: 8 });
      nm(goneG, 'nk', 'nkGone', { fill: T('nk') });
      const tl0 = thenLabel(labs, N.then.lab, 'Target dies', ['by apoptosis; the NK', 'cell leaves intact'], INK.type);
      sc.appear([thenG, tl0], 3.8, 0.5);
    } else {
      let lm;
      if (cmp) {
        // the target whole, the NK cell on its way
        const [ax, ay, ar] = N.then.alive, [kx, ky, kr] = N.then.nk, thenG = g(front), away = g(thenG);
        draw(g(thenG), { ...look, x: ax, y: ay, r: ar, level: 'M', emph: 'subject', ...(cancer ? {} : { state: 'healthy' }) });
        if (!cancer) F.virions(thenG, { x: ax, y: ay, r: ar, n: 4, size: 5.4 });
        F.nkCell(away, { x: kx, y: ky, r: kr, seed: 8 });
        F.arrow(thenG, [[ax - ar - 5, ay - 5], [kx + kr + 6, ky + 1]], { w: 1.4 });
        nm(away, 'nk', 'nk', { fill: T('nk') });
        lm = { grp: thenLabel(labs, N.then.lab, 'Moves on', ['nothing to grip'], T('nk')) };
        sc.appear(thenG, 2.6, 0.5);
      } else lm = F.label(labs, { x: N.lab.moves[0], y: N.lab.moves[1], anchor: N.lab.moves[2], name: 'Moves on', gloss: ['nothing to grip'], fill: T('nk'), to: rimOf([nk.x, nk.y], N.nkR) });
      const lmhc = F.label(labs, { x: N.lab.mhc[0], y: N.lab.mhc[1], name: 'MHC class I', gloss: ['still shown'], fill: INK.type2, to: tgt.edge(N.lab.mhc[2], cmp ? 8 : 10).slice(0, 2) });
      sc.appear(lm.grp, 2.6).appear(lmhc.grp, 2.8);
    }
    return { labs, pre: sc.pre, run: sc.run };
  }

  // ================================================================ draw, play, controls
  function draw(root, L) {
    const G = geom(L.name);
    if (S.mode === 'anatomy') return drawAnatomy(root, G);
    const opt = { withAb: !!S.withAb[S.mode], cancer: isCancer() };
    return { block: drawBlock, flag: drawFlag, complement: drawComp, nk: drawNK }[S.mode](root, G, opt);
  }
  /** redraw the current state and play it (or land on its end) */
  function show({ play = false } = {}) {
    tl?.kill(); tl = null;
    names.hide();
    st.redraw();
    syncCard();
    if (!E?.run) { names.sync(); return; }
    const t = gsap.timeline({ paused: true, onComplete: () => names.sync() });
    E.pre(); E.run(t);
    tl = t;
    if (!play || ctx.reducedMotion || !ctx.visible || document.hidden) { t.progress(1); names.sync(); return; }
    names.sync();
    t.play();
  }
  /** after a layout change (focusStage redrew): the state at its end */
  function land() {
    tl?.kill(); tl = null;
    if (E?.run) { const t = gsap.timeline({ paused: true }); E.pre(); E.run(t); t.progress(1); }
    names.sync();
  }
  function setMode(m) {
    S.mode = m;
    modes.set(m);
    syncControls();
    syncCaption();
    show({ play: true });
    ctx.announce(`${MODES.find((x) => x.value === m).label}. ${ctx.steps[MODES.findIndex((x) => x.value === m)]?.text || ''}`);
  }

  st = await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'Figure 3.4: an antibody and its four jobs; each job shows a cell-scale scene and the same contact at molecular scale' },
    draw: (root, L) => { E = draw(root, L); },
    onLayout: () => { names.hide(); land(); },
  });
  syncControls();
  syncCaption();
  syncCard();
  land();

  return { destroy() { tl?.kill(); names.hide(); } };
}
