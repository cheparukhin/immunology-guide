// ch03-antibody · Figure 3.4 "One molecule, four jobs", on the Focus kit (assets/js/focus/).
// FIGURE-AUDIT §1: explorer; §2 E (ADCC in ch05-kill's kill grammar), §2 I (the kit's igg); §3 (Fc
// receptor, complement and its pore are local props); §5 (the cancer-cell target stays: Chapter 9
// links here); §4 rules 4, 5, 6, 9, 10, 17, 22.
//
// One idea throughout: the tips hold the target, the stem is what the next player holds. Each job
// pairs the scene at cell scale with the same contact at nanometre scale in a rectangular contact
// window (the chapter's grammar for contacts, as in Chapter 4), where the fit is drawn large; a count
// or a verdict names the outcome where it happens, and a "Then" picture shows the outcome itself.
//   Anatomy     the kit IgG at k = 1 with its domains named and gold CDR loops on both tips, one
//               copy of the same epitope against each; each heavy chain's own hinge strand, the two
//               joined by disulfide bonds; beside it its four chains pulled apart; a "Real sizes"
//               strip. Hover, tap or keyboard names the parts (the live figure's four hotspots).
//   Block       a tip on every viral spike, so no spike reaches its entry receptor; without
//               antibodies the spike's key seats in the receptor's socket and the virus gets in.
//   Engulfment  Fc receptors on the macrophage grip the stems of the coat on an encapsulated
//               bacterium (or a cancer cell); bare, the capsule leaves their cups empty.
//   Complement  C1q at a lone Fc finds one head's hold and drifts on; at three clustered Fc it
//               holds; then C3b coats the surface and a pore opens. Without antibodies, few bind.
//   NK cells    the NK cell's Fc receptors grip the stems of antibodies on viral proteins; docked
//               granules, perforin and granzymes at the contact (ch05-kill's grammar); the target
//               dies by apoptosis. Without antibodies, nothing to grip, and it moves on.
// Each job opens without antibodies and plays once; "Add antibodies" replays it with them, then a
// Without / With switch and Replay compare. A Target switch (engulfment, complement, NK) swaps in a
// cancer cell with drug antibodies. Captions are the draft's (content/drafts/03-adaptive.md), one per
// mode. Nothing moves on its own; reduced motion lands on each state's end.
//
// Parts the kit lacks, drawn below in its grammar (kit requests; ch09-humanization and ch09-adc can
// reuse them): igg (the kit's, with a hinge strand per heavy chain and disulfide rungs), cdrTips (gold loops on an igg's tips), heavyChain / lightChain (one IgG chain alone, its domains strung on its strand),
// c1q, c3b, macPore (the membrane attack pore in section), macRing (the pore from above), compRole
// (one complement tone, from the lymph anchor), fcr (an Fc receptor at nm scale; fcrGrip sets it on an Fc's flank), fcrPin (its cup at
// cell scale), spike / spikePin (a viral attachment protein: the kit ligand's plug on a stalk),
// entryPin, phagosome, capsule (a bacterium's capsule), dockedNK (an NK cell docked and flattened).
import * as F from '../focus/index.js';

const ID = 'ch03-antibody';
const { INK, ROLE, el, g, mix, solid, igDomain, IG } = F;
const D2R = Math.PI / 180;
const fx = F.fx;
const MOVE = F.EASE.move;
const circ = F.circleD;
const vec = (a) => [Math.sin(a * D2R), -Math.cos(a * D2R)];
const T = (e, em = 'subject') => F.tone(e, em).text;
const AB = ROLE.ab.text, HOT = ROLE.hot.text;
const L6 = (s) => (1 + 2 * IG.h * 0.6 + IG.gap) * s;   // an igg arm (or its Fc) at k = 0.6
const ground = (p, attrs) => el('rect', { ...attrs, class: 'fk-ground' }, p);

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
// FIGURE-AUDIT §4 rule 9: a drug antibody's hinge is drawn dark (ink outline); a natural one's is pale (umber outline)
const DRUG_NOTE = `<p class="abx-note">A dark hinge marks a drug antibody; a natural antibody’s hinge is pale. Several antibody drugs against cancer rely partly on this route (${CH9}).</p>`;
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
  epitope: ['Epitope', 'The small patch on the antigen that a tip fits. Both tips fit the same shape, so one antibody can hold two copies.'],
  fab: ['Fab arm', 'VH and CH1 of a heavy chain beside VL and CL of a light chain.'],
  sizes: ['Real sizes', 'Antibody about 10 nm across; virus about 100 nm; bacterium 1–2 µm; body cell 10–20 µm.'],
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
  antigenCap: ['Surface antigen', 'A molecule on the bacterium’s surface that the tips fit; often the capsule’s own sugars.'],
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
// W: the contact window; s: px per nm in it; hx: the antibodies' hinge x; lx: its label column.
function geom(name) {
  if (name === 'desktop') {
    const W = { x: 456, y: 52, w: 672, h: 564 };
    return {
      name, wide: true,
      // the chains sit high and wide, so the ring round them leaves no room above it: their name card opens below
      anat: { s: 24, H: [330, 310], th: 55, X: 914, chainsY: 248, cs: 18, lightY: 92, heavyY: 470, sizes: 606, heads: [[330, 40], [914, 40]] },
      block: {
        cell: { x: 220, y: 650, r: 214, sides: 7, seed: 8 }, contact: -84, vr: 22, leave: [112, 236], recSpan: 50,
        W, s: 14, hx: [W.x + 170, W.x + 400], cellBand: 62, lx: W.x + 528, count: [W.x + 22, W.y + 54],
        // "Can't attach" stands left of the lens's connector, its leader dropping onto the virus's upper side
        lab: { moves: [32, 150], cant: [226, 322], cantTo: [0.5, -0.85], cellCaps: [24, 452], inside: [330, 316], inV: [300, 548] },
      },
      flag: {
        mac: [236, 148, 90], bact: { x: 222, y: 316, len: 178, w: 64, ang: -10 }, cancer: [226, 352, 86],
        W, s: 14, hx: [W.x + 118, W.x + 268, W.x + 418], yM: W.y + 100, lx: W.x + 520, count: [W.x + W.w - 172, W.y + 62],
        then: { at: [98, 540], r: 60, lab: [176, 516] },
        lab: { mac: [32, 46], bact: [404, 396, 'end'], cancer: [326, 300, 'start'], noGrip: [326, 208, 'start'] },
      },
      complement: {
        bact: { x: 222, y: 296, len: 334, w: 122, ang: -8 }, cancer: [222, 296, 118],
        W, s: 12, lone: W.x + 92, cluster: [W.x + 236, W.x + 352, W.x + 468], then: W.x + 590, yB: W.y + W.h - 86,
        heads: W.y + 28, thenPic: { at: [104, 540], lab: [184, 520] },
        lab: { cluster: [32, 112], caps: [222, 430], drug: [24, 414, 145] },
      },
      nk: {
        tgt: [232, 330, 104], nkR: 60, W, s: 13, hx: [W.x + 110, W.x + 276, W.x + 442], yN: W.y + 86, lx: W.x + 528,
        count: [W.x + W.w - 172, W.y + 54], then: { dead: [82, 548, 52], nk: [184, 528, 30], lab: [236, 524] },
        lab: { mhc: [16, 300, 'start', 200], moves: [304, 72, 'start'] },
      },
    };
  }
  if (name === 'tablet') {
    const W = { x: 16, y: 380, w: 568, h: 420 };
    return {
      name, wide: false,
      // the chains' name card opens above them, between the antibody's stem and the ring: the headings stand at the left
      anat: { s: 15, H: [300, 284], th: 54, X: 300, chainsY: 646, cs: 10, lightY: 543, heavyY: 769, sizes: 852, heads: [[16, 30], [16, 500]], headAnchor: 'start', dy: -12 },
      block: {
        cell: { x: 300, y: 252, r: 110, sides: 7, seed: 8 }, contact: -90, vr: 20, leave: [130, 76], recSpan: 50,
        W, s: 11, hx: [W.x + 150, W.x + 340], cellBand: 50, lx: W.x + 448, count: [16, 848],
        lab: { moves: [16, 40], cant: [362, 72], cellCaps: null, inside: [16, 206], inV: [244, 284] },
      },
      flag: {
        mac: [236, 112, 80], bact: { x: 224, y: 262, len: 160, w: 58, ang: -10 }, cancer: [228, 286, 72],
        W, s: 11, hx: [W.x + 100, W.x + 236, W.x + 372], yM: W.y + 74, lx: W.x + 446, count: [16, 848],
        then: { at: [460, 150], r: 54, lab: [400, 240] },
        lab: { mac: [16, 32], bact: null, noGrip: [16, 204, 'start'] },
      },
      complement: {
        bact: { x: 250, y: 170, len: 300, w: 110, ang: -8 }, cancer: [250, 176, 100],
        W: { x: 16, y: 350, w: 568, h: 470 }, s: 10, lone: 16 + 70, cluster: [16 + 186, 16 + 284, 16 + 382], then: 16 + 486, yB: 350 + 470 - 72,
        heads: 350 + 26, thenPic: { at: [86, 851], lab: [160, 842], r: 25, len: 88, w: 20, sp: [46, 21] },
        lab: { cluster: [16, 40], caps: [250, 300], drug: [16, 148, -160] },
      },
      nk: {
        tgt: [210, 262, 78], nkR: 52, W, s: 11, hx: [W.x + 100, W.x + 250, W.x + 400], yN: W.y + 76, lx: W.x + 464,
        count: [16, 848], then: { dead: [440, 150, 46], nk: [538, 128, 26], lab: [400, 232] },
        lab: { mhc: [304, 332, 'start', 30], moves: [400, 92, 'start'] },
      },
    };
  }
  const W = { x: 8, y: 356, w: 312, h: 384 };
  return {
    name, wide: false, compact: true,
    anat: { s: 11, H: [164, 252], th: 52, X: 164, chainsY: 560, cs: 10.4, lightY: 474, heavyY: 708, sizes: 812, heads: [[16, 30], [16, 438]], headAnchor: 'start' },
    block: {
      cell: { x: 164, y: 232, r: 92, sides: 7, seed: 8 }, contact: -90, vr: 16, leave: [64, 92], recSpan: 50,
      W, s: 9, hx: [W.x + 100], cellBand: 46, lx: W.x + 190, count: [16, 790],
      lab: { moves: [16, 30], cant: [212, 86], cellCaps: null, inside: [16, 92], inV: [122, 262] },
    },
    flag: {
      mac: [170, 104, 66], bact: { x: 160, y: 236, len: 128, w: 48, ang: -12 }, cancer: [164, 254, 58],
      W, s: 9, hx: [W.x + 56, W.x + 150], yM: W.y + 60, lx: W.x + 206, count: [16, 790],
      then: { at: [266, 840], r: 44, lab: [16, 826] },
      lab: { mac: [16, 30], bact: null, noGrip: [16, 168, 'start'] },
    },
    complement: {
      bact: { x: 164, y: 156, len: 268, w: 92, ang: -10 }, cancer: [164, 170, 74],
      W: { x: 8, y: 284, w: 312, h: 296 }, W2: { x: 8, y: 654, w: 312, h: 150 }, s: 8,
      lone: 8 + 46, cluster: [8 + 136, 8 + 204, 8 + 272], then: null, yB: 284 + 296 - 40,
      heads: null, verdicts: { y: 604, x: [16, 176] }, thenPic: { at: [70, 856], lab: [130, 844] },
      // with a drug, its name takes the upper left (a lone Y left of the lens's connector) and the cluster's the upper right
      lab: { cluster: [16, 40], caps: [164, 262], drug: [16, 48, -160], clusterDrug: [312, 48, 'end'] },
    },
    nk: {
      tgt: [164, 236, 72], nkR: 46, W, s: 9, hx: [W.x + 56, W.x + 154], yN: W.y + 56, lx: W.x + 212,
      count: [16, 790], then: { dead: [64, 848, 38], nk: [142, 834, 22], lab: [180, 830] },
      // MHC class I left of the cell, clear of the lens's connectors; its leader leaves the label's lower left,
      // so it passes under the viral proteins next to the pin
      lab: { mhc: [16, 164, 'start', 200, [40, 190]], moves: [320, 64, 'end'] },
    },
  };
}

// ================================================================== parts the kit lacks
// complement: one tone for C1q, deposited C3b and the pore, from the lymph anchor (blood and lymph
// proteins; no lymph node in this figure, and not the lavender antigen, payload green or mouse slate)
const LY = F.ramp('lymph');
function compRole(emph = 'subject') {
  const base = { lit: LY.mid, sh: mix(LY.mid, LY.rim, 0.3), line: LY.rim, text: F.textOn(LY.rim) };
  if (emph === 'subject') return base;
  const k = emph === 'context' ? 0.5 : 0.75;
  return { lit: mix(base.lit, INK.plate, k), sh: mix(base.sh, INK.plate, k), line: mix(base.line, INK.plate, k * 0.8), text: INK.type3 };
}
const COMP = compRole().text;

/** C1q: a stem from `top` to the branch point `knot`, six collagen arms, a globular head on each. → { grp, hr } */
function c1q(p, { top, knot, heads, s = 12, emph = 'subject' }) {
  const R = compRole(emph), grp = g(p, { class: 'fk-c1q' });
  const sw = Math.max(1.6, 0.45 * s);
  const stem = `M${fx(top[0])},${fx(top[1])}L${fx(knot[0])},${fx(knot[1])}`;
  el('path', { d: stem, stroke: R.line, 'stroke-width': sw * 1.9, 'stroke-linecap': 'round' }, grp);
  el('path', { d: stem, stroke: R.lit, 'stroke-width': sw * 0.9, 'stroke-linecap': 'round' }, grp);
  for (const [hx, hy] of heads) {
    const mx = (knot[0] + hx) / 2 + (hx - knot[0]) * 0.18, my = Math.min(knot[1], hy) + Math.abs(hy - knot[1]) * 0.3;
    el('path', { d: `M${fx(knot[0])},${fx(knot[1])}Q${fx(mx)},${fx(my)} ${fx(hx)},${fx(hy)}`, fill: 'none', stroke: R.line, 'stroke-width': sw, 'stroke-linecap': 'round' }, grp);
  }
  const hr = 1.35 * s;
  for (const [hx, hy] of heads) solid(grp, circ(hx, hy, hr), R, { size: 2 * hr, line: true, lw: 1.2 });
  solid(grp, circ(knot[0], knot[1], 0.5 * s), R, { size: s, line: true, lw: 1 });
  return { grp, hr };
}
/** C1q free in the fluid: the bouquet, its stem up and its six heads fanned out below the knot */
function c1qFree(p, { x, y, s, emph = 'context', tilt = 0 }) {
  const heads = [18, 46, 74, 106, 134, 162].map((b) => [x + Math.cos((b + tilt) * D2R) * 3.9 * s, y + Math.sin((b + tilt) * D2R) * 3.4 * s]);
  return c1q(p, { top: [x + Math.sin(tilt * D2R) * 3.6 * s + 0.8 * s, y - 3.6 * s], knot: [x, y], heads, s, emph });
}
/** a deposited C3b fragment: a small bean on the surface */
function c3b(p, { x, y, r = 8, ang = 0, emph = 'subject' }) {
  return solid(p, F.rrect(x, y, 2.2 * r, 1.4 * r, 0.7 * r), compRole(emph), { size: 1.4 * r, line: true, lw: 1, rot: ang, attrs: ang ? { transform: `rotate(${fx(ang)} ${fx(x)} ${fx(y)})` } : {} }).grp;
}
/** the membrane attack pore in section: two complement staves lining a channel through a bilayer at y */
function macPore(p, { x, y, th, w = 22, s = 12, emph = 'subject' }) {
  const R = compRole(emph), grp = g(p, { class: 'fk-macpore' });
  el('rect', { x: x - w / 2, y: y - th / 2 - 1, width: w, height: th + 2, fill: INK.paper }, grp);
  const sh = th + 1.6 * s, sw = 0.8 * s;
  for (const sx of [-1, 1]) solid(grp, F.rrect(x + sx * (w / 2 + sw / 2), y - 0.25 * s, sw, sh, sw * 0.45), R, { size: sw, line: true, lw: 1 });
  return grp;
}
/** the pore from above at cell scale: a ring of complement round an open channel */
function macRing(p, { x, y, r = 6, emph = 'subject' }) {
  return solid(p, `${circ(x, y, r)}${circ(x, y, r * 0.5)}`, compRole(emph), { size: r, line: true, lw: 1, evenodd: true }).grp;
}

/**
 * Fc receptor at nm scale (the FcγR family, CD16 on NK cells): a stalk from the cell's membrane face
 * `foot`, then two Ig domains along the line to `grip`, where its outer domain meets the Fc's CH2 at
 * the lower hinge; in its cell's tone. → { grp, at: { foot, grip, d1 } }
 */
function fcr(p, { foot, grip, s = 12, k = 0.8, host = 'nk', emph = 'subject' }) {
  const t = F.tone(host, emph), role = { lit: t.lit, sh: t.sh, line: t.line };
  const grp = g(p, { class: 'fk-fcr' });
  const vx = grip[0] - foot[0], vy = grip[1] - foot[1], Lt = Math.hypot(vx, vy), ux = vx / Lt, uy = vy / Lt;
  const h = IG.h * k * s, w = IG.w * k * s, gap = 0.3 * s;
  const stalkL = Lt - 2 * h - gap;
  F.chain(grp, foot[0], foot[1], foot[0] + ux * stalkL, foot[1] + uy * stalkL, t.line, IG.chain * s);
  const rot = Math.atan2(ux, -uy) / D2R;
  const cs = [stalkL + h / 2, stalkL + 1.5 * h + gap].map((d) => [foot[0] + ux * d, foot[1] + uy * d]);
  cs.forEach(([cx, cy]) => igDomain(grp, { cx, cy, w, h, role, line: true, lw: 1.2, rot: rot + 180 }));
  return { grp, at: { foot, grip, d1: cs[1], d2: cs[0] } };
}
/**
 * The grip point for fcr (same s, k) that sets its outer domain's near flank on the Fc's right
 * edge at x = edge, the tip at height y: the flank's lowest straight point sits `ov` px inside the
 * edge, so the two outlines merge. A fixed-point pass on the receptor's lean from `foot`.
 */
function fcrGrip(foot, edge, y, s, { k = 0.8, ov = 1 } = {}) {
  const hw = IG.w * k * s / 2, r = 0.4 * IG.w * k * s;
  let x = edge + hw;
  for (let i = 0; i < 4; i++) {
    const vx = x - foot[0], vy = y - foot[1], L = Math.hypot(vx, vy), ux = vx / L, uy = vy / L;
    x = edge - ov + r * ux + hw * uy;
  }
  return [x, y];
}
/** Fc receptor at cell scale: a stalk in the cell's line and an open cup at its end, facing out along ang */
function fcrPin(p, { x, y, ang, len = 6, cup = 4, host = 'macrophage', empty = false }) {
  const t = F.tone(host, 'subject');
  const grp = g(p, { transform: `translate(${fx(x)},${fx(y)}) rotate(${fx(ang)})` });
  el('line', { x1: 0, y1: 0, x2: len, y2: 0, stroke: t.line, 'stroke-width': 1.6, 'stroke-linecap': 'round' }, grp);
  const d = `M${fx(len + cup * 0.9)},${fx(-cup)}A${fx(cup)},${fx(cup)} 0 0 0 ${fx(len + cup * 0.9)},${fx(cup)}`;
  el('path', { d, fill: 'none', stroke: t.line, 'stroke-width': 3.2, 'stroke-linecap': 'round' }, grp);
  el('path', { d, fill: 'none', stroke: empty ? INK.paper : t.lit, 'stroke-width': 1.4, 'stroke-linecap': 'round' }, grp);
  return grp;
}
/**
 * A viral attachment protein (spike) at nm scale: the kit ligand's plug on a stalk. plug: the plug's
 * tip (y); base: where the stalk meets its membrane (y). A base above the plug hangs the spike down
 * (from a virus above); below it, the spike stands up (on an infected cell).
 */
function spike(p, { x, plug, base, s = 12, emph = 'subject' }) {
  const grp = g(p, { class: 'fk-spike', opacity: emph === 'subject' ? null : F.EMPH[emph] });
  const down = base < plug;
  const y = down ? plug + 5.5 * s : plug - 5.5 * s;
  const headFar = down ? y - 9.4 * s : y + 9.4 * s;
  F.chain(grp, x, base, x, headFar, ROLE.hot.line, IG.chain * s * 1.2);
  F.ligand(grp, { x, y, s, dir: down ? -1 : 1, fit: 1 });
  return { grp, at: { plug: [x, plug], head: [x, down ? y - 7.6 * s : y + 7.6 * s], side: [x + 2.2 * s, down ? y - 8 * s : y + 8 * s] } };
}
/** the same protein at cell scale: a vermilion stalk and a small block head */
function spikePin(p, { x, y, ang, len = 6, r = 3 }) {
  const grp = g(p, { transform: `translate(${fx(x)},${fx(y)}) rotate(${fx(ang)})` });
  el('line', { x1: 0, y1: 0, x2: len, y2: 0, stroke: ROLE.hot.line, 'stroke-width': 1.4 }, grp);
  solid(grp, F.rrect(len + r, 0, 2 * r, 2.6 * r, 0.6 * r), 'hot', { size: 2 * r, e: 1, rot: ang });
  return grp;
}
/** an entry receptor at cell scale: an ink stalk with a notched head (the socket the spike fits) */
function entryPin(p, { x, y, ang }) {
  const grp = g(p, { transform: `translate(${fx(x)},${fx(y)}) rotate(${fx(ang)})` });
  el('line', { x1: 0, y1: 0, x2: 7, y2: 0, stroke: ROLE.ink.line, 'stroke-width': 1.4 }, grp);
  el('path', { d: 'M7,-3.6H11.6V-1.3H9.8V1.3H11.6V3.6H7Z', fill: ROLE.ink.lit, stroke: ROLE.ink.line, 'stroke-width': 0.6 }, grp);
  return grp;
}

/**
 * The kit's igg with each heavy chain's own hinge (kit request: igg({ hinge: 'paired' })). The kit
 * runs all four heavy-chain strands into the hinge point, which reads as one shared chain. Here each
 * heavy chain's strand leaves its own CH1 and runs down a short leg beside the other chain's to its
 * own CH2, and disulfide bonds (rungs in the chain's line) join the two legs. Same options as F.igg.
 */
function igg(p, o) {
  const ab = F.igg(p, o);
  const strands = ab.grp.firstElementChild;
  if (!strands || strands.tagName !== 'g' || ![...strands.children].every((c) => c.tagName === 'line')) return ab;
  strands.replaceChildren();
  const { s = 10, k = 0.6, fab1 = -58, fab2 = 58, fc = 180, variant = 'drug' } = o;
  const role = ROLE[variant === 'drug' ? 'drug' : 'ab'];
  const H = ab.at.hinge, off = 1.0 * s, lat = (IG.w * k * s) / 2 + 0.08 * s;
  const at = (a, cx, cy) => { const ca = Math.cos(a * D2R), sa = Math.sin(a * D2R); return [H[0] + cx * ca - cy * sa, H[1] + cx * sa + cy * ca]; };
  // each arm's heavy column (the kit's rule: the light chain on the outside), at its base
  const armBase = (a, other) => {
    const vo = vec(other), side = Math.cos(a * D2R) * vo[0] + Math.sin(a * D2R) * vo[1] > 0 ? 1 : -1;
    return at(a, side * lat, -off);
  };
  const u = vec(fc), nx = [Math.cos(fc * D2R), Math.sin(fc * D2R)];
  const tops = [at(fc, -lat, -off), at(fc, lat, -off)];
  const dl = 0.36 * s, e1 = 0.35 * s, sw = 0.3 * s;
  const bases = [armBase(fab1, fab2), armBase(fab2, fab1)];
  // the legs start under the CH1 domains (hidden), so each strand leaves its own CH1
  const e0 = Math.min(...bases.map((b) => (b[0] - H[0]) * u[0] + (b[1] - H[1]) * u[1])) - 0.25 * s;
  // one strand each side of the Fc's axis, to the CH2 on that side, so they never cross
  const legs = [];
  for (const side of [-1, 1]) {
    const top = tops[side > 0 ? 1 : 0];
    const leg = (t) => [H[0] + side * dl * nx[0] + t * u[0], H[1] + side * dl * nx[1] + t * u[1]];
    const pts = [leg(e0), leg(e1), top];
    el('path', { d: 'M' + pts.map(([x, y]) => `${fx(x)},${fx(y)}`).join('L'), fill: 'none', stroke: role.sh, 'stroke-width': fx(sw), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, strands);
    legs.push(leg);
  }
  // the disulfide bonds between the legs, under the strands so only the rung between them shows
  const bw = Math.max(1, 0.14 * s);
  if (2 * dl - sw >= 3) {
    for (const t of [-0.24 * s, 0.14 * s]) {
      const [P, Q] = legs.map((l) => l(t));
      strands.prepend(el('line', { x1: fx(P[0]), y1: fx(P[1]), x2: fx(Q[0]), y2: fx(Q[1]), stroke: role.line, 'stroke-width': fx(bw), 'stroke-linecap': 'round' }));
    }
  }
  return ab;
}

/** gold CDR loops on an igg's two tips (the binding site at the VH/VL end), with the igg's angles */
function cdrTips(p, { at, s, k = 1, fab1, fab2, variant = 'antibody' }) {
  const L = (1 + 2 * IG.h * k + IG.gap) * s, w = IG.w * k * s, lat = w / 2 + 0.08 * s;
  const grp = g(p, { class: 'fk-cdr' });
  for (const [a, other] of [[fab1, fab2], [fab2, fab1]]) {
    const pg = g(grp, { transform: `translate(${fx(at[0])},${fx(at[1])}) rotate(${fx(a)})` });
    const vo = vec(other), latW = [Math.cos(a * D2R), Math.sin(a * D2R)];
    const heavyRight = latW[0] * vo[0] + latW[1] * vo[1] > 0;
    for (const [cx, chain] of [[heavyRight ? lat : -lat, variant === 'drug' ? 'drug' : 'ab'], [heavyRight ? -lat : lat, variant === 'drug' ? 'drugL' : 'abL']]) {
      for (const j of [-0.26, 0, 0.26]) {
        const d = F.loopPath(cx + j * w, -L + 0.12 * s, F.CDR.w * s * k * 0.8, F.CDR.h * s * k * (j === 0 ? 0.8 : 0.6), -1);
        F.loop(pg, d, F.CDR.sw * s * k * 0.8, chain);
      }
    }
  }
  return grp;
}
/**
 * one heavy chain alone: VH, CH1 along compass angle a from the hinge point H, a hinge strand, then
 * CH2, CH3 straight down from (fcX, H.y). Pulled out of the Y, neighbouring domains sit a wider gap
 * (LINK) apart with the chain's strand running through it, so each chain reads as one chain.
 */
const LINK = 0.7;
function heavyChain(p, { H, a, fcX, s, side = 1 }) {
  const grp = g(p);
  const w = IG.w * s, h = IG.h * s, gp = LINK * s, off = 1.0 * s;
  const pg = g(grp, { transform: `translate(${fx(H[0])},${fx(H[1])}) rotate(${fx(a)})` });
  const cx = side * (w / 2 + 0.08 * s);
  F.chain(pg, cx, -(off + h / 2), cx, -(off + 1.5 * h + gp), ROLE.ab.sh, 0.3 * s);
  ['CH1', 'VH'].forEach((nm, r) => igDomain(pg, { cx, cy: -(off + h / 2 + r * (h + gp)), w, h, role: 'ab', line: true, lw: 1.4, turn: a, label: nm }));
  const ca = Math.cos(a * D2R), sa = Math.sin(a * D2R);
  const armBase = [H[0] + cx * ca + off * sa, H[1] + cx * sa - off * ca];
  const fcTop = [fcX, H[1] + off];
  F.chain(grp, armBase[0], armBase[1], H[0], H[1], ROLE.ab.sh, 0.3 * s);
  F.chain(grp, H[0], H[1], fcTop[0], fcTop[1], ROLE.ab.sh, 0.3 * s);
  F.chain(grp, fcX, H[1] + off + h / 2, fcX, H[1] + off + 1.5 * h + gp, ROLE.ab.sh, 0.3 * s);
  ['CH2', 'CH3'].forEach((nm, r) => igDomain(grp, { cx: fcX, cy: H[1] + off + h / 2 + r * (h + gp), w, h, role: 'ab', line: true, lw: 1.4, label: nm }));
  return { grp, at: { ch3: [fcX, H[1] + off + 2 * h + gp], vh: [H[0] + cx * ca + (off + 1.5 * h + gp) * sa, H[1] + cx * sa - (off + 1.5 * h + gp) * ca] } };
}
/** one light chain alone: CL, VL along compass angle a, outside the heavy chain's arm, joined by its strand as in heavyChain */
function lightChain(p, { H, a, s, side = -1, sep = 0 }) {
  const grp = g(p);
  const w = IG.w * s, h = IG.h * s, gp = LINK * s, off = 1.0 * s;
  const pg = g(grp, { transform: `translate(${fx(H[0])},${fx(H[1])}) rotate(${fx(a)})` });
  const cx = side * (w / 2 + 0.08 * s + sep);
  F.chain(pg, cx, -(off + h / 2), cx, -(off + 1.5 * h + gp), ROLE.abL.sh, 0.3 * s);
  ['CL', 'VL'].forEach((nm, r) => igDomain(pg, { cx, cy: -(off + h / 2 + r * (h + gp)), w, h, role: 'abL', line: true, lw: 1.4, turn: a, label: nm }));
  const ca = Math.cos(a * D2R), sa = Math.sin(a * D2R);
  const tipD = off + 2 * h + gp;
  return { grp, at: { tip: [H[0] + cx * ca + tipD * sa, H[1] + cx * sa - tipD * ca] } };
}
/** a phagosome: a pale vacuole ringed in the host's line; draw what was swallowed into .inner */
function phagosome(p, { x, y, rx, ry, host = 'macrophage' }) {
  const t = F.tone(host, 'subject');
  const grp = g(p, { class: 'fk-phagosome' });
  el('ellipse', { cx: x, cy: y, rx, ry, fill: mix(t.lit, INK.white, 0.4), stroke: t.line, 'stroke-width': 1.4 }, grp);
  return { grp, inner: g(grp) };
}
/** a bacterium's capsule at cell scale: a slick pale layer round the rod (draw it under the bacterium) */
function capsule(p, { x, y, len, w, ang, pad = 8 }) {
  const t = F.tone('bacteria', 'subject');
  const d = F.rrect(x, y, len + 2 * pad, w + 2 * pad, (w + 2 * pad) / 2);
  return el('path', { d, fill: mix(t.lit, INK.paper, 0.72), stroke: mix(t.line, INK.plate, 0.45), 'stroke-width': 1.2, transform: `rotate(${fx(ang)} ${fx(x)} ${fx(y)})` }, p);
}
// an NK cell pressed flat against the cell `on` (ch05-kill's dockedKiller, in the NK's tone): its
// outline follows the target's surface `gap` px away; its kidney nucleus sits behind, its granules in
// front. Kit request: nkCell({ state: 'docked', on }). → { grp, edge, face }
const softMin = (a, b, k = 4) => (b === Infinity ? a : -k * Math.log(Math.exp(-a / k) + Math.exp(-b / k)));
const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
function rayToCell(x, y, a, on, max) {
  const inside = (d) => {
    const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
    const deg = Math.atan2(py - on.y, px - on.x) / D2R;
    const [ex, ey] = on.edge(deg);
    return Math.hypot(px - on.x, py - on.y) < Math.hypot(ex - on.x, ey - on.y);
  };
  let lo = null;
  for (let d = 0; d <= max; d += max / 40) if (inside(d)) { lo = d; break; }
  if (lo === null) return Infinity;
  let a0 = Math.max(0, lo - max / 40), a1 = lo;
  for (let i = 0; i < 18; i++) { const m = (a0 + a1) / 2; if (inside(m)) a1 = m; else a0 = m; }
  return a1;
}
function dockedNK(p, { x, y, r, on, pol, gap = 14, emph = 'subject' }) {
  const t = F.tone('nk', emph), grp = g(p, { class: 'fk-nk fk-nk-docked' });
  const P = pol * D2R;
  const base = (a) => { const d = angDiff(a, P); return r * (1.08 + 0.36 * Math.sin(d) ** 2) * (1 + 0.04 * Math.cos(d)); };
  const n = 120, sample = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * Math.PI, b = base(a), sR = rayToCell(x, y, a, on, b * 1.5);
    sample.push({ a, b, s: sR === Infinity ? Infinity : sR - gap });
  }
  const R = (a) => { const i = Math.round(((((a / (2 * Math.PI)) % 1) + 1) % 1) * n) % n; return softMin(sample[i].b, sample[i].s); };
  F.cellBody(grp, F.blobD(x, y, R, { n }), t, { size: 2.4 * r, lw: 3.4 });
  // the kidney nucleus behind, indented on the side away from the target
  const nc = [x - Math.cos(P) * r * 0.36, y - Math.sin(P) * r * 0.36], ind = P + Math.PI;
  const NR = (a) => r * 0.48 * (1 - 0.32 * Math.exp(-Math.pow(angDiff(a, ind) / 0.55, 2)));
  solid(grp, F.blobD(nc[0], nc[1], NR, { n: 56 }), { lit: t.nuc, sh: t.nucSh }, { size: r });
  const edge = (deg) => { const a = deg * D2R, rr = R(a); return [x + Math.cos(a) * rr, y + Math.sin(a) * rr, deg]; };
  return { grp, x, y, r, edge, faceDist: R(P) };
}

// ------------------------------------------------------------------ small helpers
/** the source ring at a contact and two connectors to the window's corners that face it */
function connect(p, src, W) {
  const grp = g(p, { class: 'abx-conn' });
  const cx = W.x + W.w / 2, cy = W.y + W.h / 2;
  const dx = (src.x - cx) / (W.w / 2), dy = (src.y - cy) / (W.h / 2);
  let corners;
  if (Math.abs(dx) > Math.abs(dy)) { const x = dx < 0 ? W.x : W.x + W.w; corners = [[x, W.y], [x, W.y + W.h]]; } else { const y = dy < 0 ? W.y : W.y + W.h; corners = [[W.x, y], [W.x + W.w, y]]; }
  for (const [x, y] of corners) {
    const a = Math.atan2(y - src.y, x - src.x);
    el('line', { x1: fx(src.x + Math.cos(a) * src.r), y1: fx(src.y + Math.sin(a) * src.r), x2: x, y2: y, stroke: INK.lead, 'stroke-width': 1, opacity: 0.75 }, grp);
  }
  el('circle', { cx: fx(src.x), cy: fx(src.y), r: src.r, fill: 'none', stroke: INK.lead, 'stroke-width': 1.3 }, grp);
  return grp;
}
/** a cell's band in the window: its cytoplasm as ground, its membrane across; → the membrane's outer face */
function band(I, W, { y, host, side, th, emph = 'subject' }) {
  const t = F.tone(host, emph);
  if (side === 'top') ground(I, { x: W.x, y: W.y, width: W.w, height: y - W.y, fill: t.wash });
  else ground(I, { x: W.x, y, width: W.w, height: W.y + W.h - y, fill: t.wash });
  F.membrane(I, W.x - 6, W.x + W.w + 6, y, th, F.membraneTone(host, emph));
  return side === 'top' ? y + th / 2 : y - th / 2;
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
/** the on-stage name of a drug antibody (FIGURE-AUDIT §4 rule 9), its leader ending on the dark hinge or stem */
const drugLabel = (p, x, y, to, narrow = false, anchor = 'start', via = null, dot = true) => F.label(p, { x, y, anchor, name: 'Drug antibody', gloss: narrow ? ['marked by its', 'dark hinge'] : ['marked by its dark hinge'], fill: ROLE.drug.text, to, via, dot });
/** a target's surface antigen in a lens: context, its head kept a pale lavender so it still reads as the
 *  epitope of the Anatomy (the kit's antigen draws its stalk first, its head last) */
function targetAntigen(p, o) {
  const a = F.antigen(p, { ...o, labels: false });
  const parts = [...a.grp.children];
  parts.forEach((c, i) => c.setAttribute('opacity', i === parts.length - 1 ? 0.62 : F.EMPH.context));
  return a;
}

// ------------------------------------------------------------------ CSS
const CSS = `
[data-figure="${ID}"] .abx-modes { margin: 0 0 var(--s-3); }
[data-figure="${ID}"] .abx-modes .chip { font-size: var(--text-xs); }
@container fig (max-width: 599.98px) {
  [data-figure="${ID}"] .abx-modes .chips__tray { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none;
    margin-inline: -2px; padding: 2px; scroll-snap-type: x proximity; }
  [data-figure="${ID}"] .abx-modes .chips__tray::-webkit-scrollbar { display: none; }
  [data-figure="${ID}"] .abx-modes .chip { flex: 0 0 auto; scroll-snap-align: start; }
}
[data-figure="${ID}"] .fk-svg .abx-labs { transition: opacity 0.2s; }
[data-figure="${ID}"] .fk-svg .abx-labs.is-off { opacity: 0; }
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
    order: () => ORDER[S.mode] || [],
    onChange(rec) {
      E?.labs?.classList.toggle('is-off', !!rec);
      if (S.mode === 'anatomy') syncCard(rec?.hot || null);
    },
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
    const A = G.anat, s = A.s, th = A.th, Hh = A.H;
    // the part labels step back while a name card is open; the headings and the sizes strip stay
    const art = g(root), stay = g(root), labs = g(root, { class: 'abx-labs' });
    F.caps(stay, ...A.heads[0], 'One antibody (IgG)', { anchor: A.headAnchor || 'middle', fill: AB });
    F.caps(stay, ...A.heads[1], 'Its four chains', { anchor: A.headAnchor || 'middle', fill: AB });
    const abG = g(art);
    const ab = igg(abG, { at: Hh, s, k: 1, fab1: -th, fab2: th, fc: 180, variant: 'antibody' });
    cdrTips(abG, { at: Hh, s, k: 1, fab1: -th, fab2: th });
    // the epitope: the same lavender patch on two copies of one antigen, one copy per tip
    const Lk = 9.5 * s, er = 1.35 * s, ep = [];
    for (const a of [-th, th]) {
      const v = vec(a), c = [Hh[0] + v[0] * (Lk + 0.8 * s + er - 2), Hh[1] + v[1] * (Lk + 0.8 * s + er - 2)];
      const eg = g(art);
      solid(eg, F.shapeD('circle', c[0], c[1], er), 'antigen', { size: 2 * er, line: true });
      ep.push({ c, eg });
    }
    // hit regions for the four named parts (transparent shapes; the kit's igg is one group)
    const hit = g(art, { class: 'abx-hits' });
    const hitC = (x, y, r) => el('circle', { cx: fx(x), cy: fx(y), r: fx(r), fill: 'transparent' }, g(hit));
    const t1 = ab.at.tip1, t2 = ab.at.tip2;
    const tipIn = (t, a) => { const v = vec(a); return [t[0] - v[0] * 2.2 * s, t[1] - v[1] * 2.2 * s]; };
    const tipsA = tipIn(t1, -th), tipsB = tipIn(t2, th);
    const hotRec = (node, id) => nm(node, id, [HOT_PARTS[id].title, HOT_PARTS[id].card], { label: `${HOT_PARTS[id].label}: show details`, fill: AB, hot: id });
    const rTipA = hotRec(hitC(...tipsA, 2.5 * s).parentNode, 'tips');
    const rTipB = hotRec(hitC(...tipsB, 2.5 * s).parentNode, 'tips');
    rTipA.hot = 'tips'; rTipB.hot = 'tips';
    const fabMid = (a) => { const v = vec(a); return [Hh[0] + v[0] * 3.3 * s, Hh[1] + v[1] * 3.3 * s]; };
    nm(hitC(...fabMid(-th), 1.9 * s).parentNode, 'fab', 'fab', { fill: AB });
    nm(hitC(...fabMid(th), 1.9 * s).parentNode, 'fab', 'fab', { fill: AB });
    const rH = hotRec(hitC(Hh[0], Hh[1] + 0.4 * s, 1.2 * s).parentNode, 'hinge'); rH.hot = 'hinge';
    const fcG = g(hit);
    el('rect', { x: fx(Hh[0] - 2.8 * s), y: fx(Hh[1] + 1.4 * s), width: fx(5.6 * s), height: fx(8 * s), rx: 8, fill: 'transparent' }, fcG);
    const rF = hotRec(fcG, 'fc'); rF.hot = 'fc';
    for (const e of ep) nm(e.eg, 'epitope', 'epitope', { fill: ROLE.antigen.text });

    // labels round the IgG
    const lab = (o) => F.label(labs, o);
    // the two glosses the caption already gives in full (gene rearrangement; the heavy chains' lower
    // constant regions) say on the stage only what the part is and does
    if (G.name === 'desktop') {
      lab({ x: Hh[0], y: 84, anchor: 'middle', name: 'Variable regions', gloss: ['the binding site, at both tips; identical'], fill: AB, to: [[t1[0] + 0.5 * s, t1[1] + 0.4 * s], [t2[0] - 0.5 * s, t2[1] + 0.4 * s]] });
      lab({ x: 32, y: 56, name: 'Epitope', gloss: ['the shape each tip fits;', 'one copy per tip'], fill: ROLE.antigen.text, to: [ep[0].c[0] - er * 0.6, ep[0].c[1] - er * 0.5] });
      lab({ x: 32, y: 340, name: 'Fab arm', gloss: ['VH + CH1 beside', 'VL + CL'], fill: AB, to: [ab.at.fab1[0] - 2 * s, ab.at.fab1[1] + 0.9 * s] });
      lab({ x: 418, y: 352, name: 'Hinge', gloss: ['flexible; two strands,', 'joined by disulfide bonds'], fill: AB, to: [Hh[0] + 0.4 * s, Hh[1] + 0.1 * s] });
      lab({ x: 418, y: 456, name: 'Fc region', gloss: ['the stem: Fc receptors', 'and complement bind here'], fill: AB, to: [Hh[0] + 2.5 * s, Hh[1] + 7.5 * s] });
    } else if (G.name === 'tablet') {
      lab({ x: 300, y: 74, anchor: 'middle', name: 'Variable regions', gloss: ['the binding site, at both tips; identical'], fill: AB, to: [[t1[0] + 0.5 * s, t1[1] + 0.4 * s], [t2[0] - 0.5 * s, t2[1] + 0.4 * s]] });
      lab({ x: 16, y: 112, name: 'Epitope', gloss: ['the shape each tip fits;', 'one copy per tip'], fill: ROLE.antigen.text, to: [ep[0].c[0] - er * 0.6, ep[0].c[1] - er * 0.5] });
      const dy = A.dy || 0;
      lab({ x: 16, y: 308 + dy, name: 'Fab arm', gloss: ['VH + CH1 beside', 'VL + CL'], fill: AB, to: [ab.at.fab1[0] - 2 * s, ab.at.fab1[1] + 0.9 * s] });
      lab({ x: 386, y: 334 + dy, name: 'Hinge', gloss: ['flexible; two strands,', 'joined by disulfide bonds'], fill: AB, to: [Hh[0] + 0.4 * s, Hh[1] + 0.1 * s] });
      lab({ x: 386, y: 408 + dy, name: 'Fc region', gloss: ['the stem: Fc receptors', 'and complement bind here'], fill: AB, to: [Hh[0] + 2.5 * s, Hh[1] + 7.5 * s] });
    } else {
      lab({ x: 164, y: 62, anchor: 'middle', name: 'Variable regions', gloss: ['the binding site, at', 'both tips; identical'], fill: AB, to: [[t1[0] + 6, t1[1] + 5], [t2[0] - 6, t2[1] + 5]] });
      lab({ x: 16, y: 328, name: 'Fab arm', gloss: ['VH + CH1', 'beside VL + CL'], fill: AB, to: [ab.at.fab1[0] - 18, ab.at.fab1[1] + 10] });
      lab({ x: 206, y: 278, name: 'Hinge', gloss: ['flexible; two', 'bonded strands'], fill: AB, to: [Hh[0] + 0.4 * s, Hh[1] + 0.1 * s] });
      lab({ x: 206, y: 338, name: 'Fc region', gloss: ['the stem: Fc', 'receptors and', 'complement', 'bind here'], fill: AB, to: [Hh[0] + 26, Hh[1] + 76] });
    }

    // the four chains, pulled apart: two heavy chains (tip to stem base), a light chain beside each arm
    const cs = A.cs || s;
    const X = A.X, Y = A.chainsY, sep = 0.9 * cs, dx = 1.7 * cs;
    const chainsG = g(art);
    const hA = heavyChain(chainsG, { H: [X - dx, Y], a: -th, fcX: X - dx, s: cs, side: 1 });
    const hB = heavyChain(chainsG, { H: [X + dx, Y], a: th, fcX: X + dx, s: cs, side: -1 });
    const lA = lightChain(chainsG, { H: [X - dx, Y], a: -th, s: cs, side: -1, sep });
    const lB = lightChain(chainsG, { H: [X + dx, Y], a: th, s: cs, side: 1, sep });
    const rC = hotRec(chainsG, 'chains'); rC.hot = 'chains';
    const heavyAt = [[hA.at.ch3[0], hA.at.ch3[1] - 6], [hB.at.ch3[0], hB.at.ch3[1] - 6]];
    const lightAt = [[lA.at.tip[0] + 0.3 * cs, lA.at.tip[1] + 1.0 * cs], [lB.at.tip[0] - 0.3 * cs, lB.at.tip[1] + 1.0 * cs]];
    // the light chains' leaders run round the outside of each heavy chain's VH, at every width
    const vy = Math.max(lA.at.tip[1] - 5.5 * cs, A.lightY - 5);   // never above the leader's start
    const via = [[[lA.at.tip[0] + 0.8 * cs, vy]], [[lB.at.tip[0] - 0.8 * cs, vy]]];
    lab({ x: X, y: A.lightY, anchor: 'middle', name: 'Light chains ×2', gloss: ['one lines each arm'], fill: AB, to: lightAt, via });
    const heavyGloss = G.name === 'desktop' ? ['each runs from a tip to the stem’s base;', 'the Fc is heavy chain only']
      : G.name === 'tablet' ? ['each runs from a tip to the stem’s base; the Fc is heavy chain only'] : ['tip to the stem’s base;', 'the Fc is heavy chain only'];
    lab({ x: X, y: A.heavyY, anchor: 'middle', name: 'Heavy chains ×2', gloss: heavyGloss, fill: AB, to: heavyAt });

    // real sizes: what "Not to scale" stands for
    const sz = g(art);
    const items = [
      (q, x, y) => F.yPin(q, { x, y: y - 4, ang: -90, size: 9, variant: 'antibody' }),
      (q, x, y) => F.virus(q, { x: x + 4, y: y - 1, r: 10, spikes: 10 }),
      (q, x, y) => F.bacterium(q, { x: x + 16, y: y - 1, len: 40, w: 15, flagella: 0 }),
      (q, x, y) => F.healthyCell(q, { x: x + 12, y: y - 2, r: 20 }),
    ];
    const words = [['Antibody ', '~10 nm', AB], ['Virus ', '~100 nm', T('virus')], ['Bacterium ', '1–2 µm', T('bacteria')], ['Body cell ', '10–20 µm', T('healthy')]];
    const pos = G.name === 'desktop' ? { caps: [32, A.sizes + 4], at: [[160, A.sizes, 176], [348, A.sizes, 374], [532, A.sizes, 578], [758, A.sizes, 800]] }
      : G.name === 'tablet' ? { caps: [16, A.sizes - 32], at: [[24, A.sizes, 40], [162, A.sizes, 186], [296, A.sizes, 344], [450, A.sizes, 488]] }
        : { caps: [16, A.sizes - 26], at: [[24, A.sizes + 12, 40], [172, A.sizes + 12, 196], [24, A.sizes + 62, 72], [172, A.sizes + 62, 210]] };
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
    // cell scale: a body cell (context) with entry receptors on its upper edge
    const cell = F.healthyCell(back, { x: B.cell.x, y: B.cell.y, r: B.cell.r, sides: B.cell.sides, seed: B.cell.seed, emph: 'context' });
    // with antibodies the entry receptors are idle: context, as in the window
    const recs = g(back, withAb ? { opacity: F.EMPH.context } : {});
    for (let a = B.contact - B.recSpan; a <= B.contact + B.recSpan + 0.01; a += B.recSpan / 5) { const [x, y, n] = cell.edge(a, 0); entryPin(recs, { x, y, ang: n }); }
    nm(cell.grp, 'body', 'body', { fill: T('healthy') });
    nmEach(recs, 'entry', 'entry', { fill: ROLE.ink.text, pad: 6 });
    const [cx0, cy0, n0] = cell.edge(B.contact, 0);
    const nx = Math.cos(n0 * D2R), ny = Math.sin(n0 * D2R);
    const vr = B.vr, coat = vr * 0.4 + 9;
    const at = [cx0 + nx * (vr + (withAb ? coat - vr * 0.4 + 6 : 9)), cy0 + ny * (vr + (withAb ? coat - vr * 0.4 + 6 : 9))];
    const start = [at[0] - 150, at[1] - 170];
    const coatOn = (q, x, y) => {
      const v = F.virus(q, { x, y, r: vr, spikes: 10 });
      if (withAb) for (let i = 0; i < 10; i++) { const a = i * 36; const [hx, hy] = v.edge(a, coat); F.yPin(q, { x: hx, y: hy, ang: a, size: vr * 0.3, variant: 'antibody' }); }
      return v;
    };
    const src = { x: cx0 + nx * 10, y: cy0 + ny * 10, r: G.compact ? 26 : 34 };
    const conn = connect(mid, src, W);
    if (withAb) {
      // the coated virus touched the cell (faint) and drifts off along the arrow
      const ghost = g(mid, { opacity: 0.3 });
      coatOn(ghost, ...at);
      const away = g(front);
      coatOn(away, ...B.leave);
      nm(away, 'virus', 'virusCoat', { fill: T('virus') });
      const arr = g(mid);
      const v0 = [B.leave[0] - at[0], B.leave[1] - at[1]], L0 = Math.hypot(...v0), u = [v0[0] / L0, v0[1] / L0];
      F.arrow(arr, [[at[0] + u[0] * (vr + coat + 6), at[1] + u[1] * (vr + coat + 6)], [B.leave[0] - u[0] * (vr + coat + 8), B.leave[1] - u[1] * (vr + coat + 8)]], { w: 1.4 });
      const off = (p) => [p[0] - B.leave[0], p[1] - B.leave[1]];
      sc.path(away, off(start), [[...off(at), 0.1, 1.2], [0, 0, 2.4, 1.1]]);
      sc.appear(ghost, 2.4, 0.4, 0.3).appear(arr, 2.9, 0.4);
      const lm = F.label(labs, { x: B.lab.moves[0], y: B.lab.moves[1], name: 'Moves on', gloss: ['coated virus'], fill: T('virus'), to: [B.leave[0] - vr * 0.6, B.leave[1] - vr - coat * 0.2] });
      const [ku, kv] = B.lab.cantTo || [0.9, 0.5];
      const lc = F.label(labs, { x: B.lab.cant[0], y: B.lab.cant[1], name: 'Can’t attach', gloss: ['or get in'], fill: HOT, to: [at[0] + vr * ku, at[1] + vr * kv] });
      sc.appear(lc.grp, 1.6).appear(lm.grp, 3.2);
    } else {
      // the virus docks: its spikes in the receptors' sockets; another is already inside
      const v = g(front);
      coatOn(v, ...at);
      nm(v, 'virus', 'virusFree', { fill: T('virus') });
      sc.from(v, [start[0] - at[0], start[1] - at[1]], 0.1, 1.3);
      const inside = g(front);
      const vi = F.virus(inside, { x: B.lab.inV[0], y: B.lab.inV[1], r: vr * 0.8, spikes: 10 });
      nm(inside, 'virus', 'virusIn', { fill: T('virus') });
      sc.path(inside, [at[0] - B.lab.inV[0], at[1] - B.lab.inV[1]], [[0, 0, 2.6, 1.0]]).appear(inside, 2.6, 0.3);
      const li = F.label(labs, { x: B.lab.inside[0], y: B.lab.inside[1], name: 'Viruses get in', gloss: ['the key fits'], fill: HOT, to: [vi.x + vr * 0.5, vi.y - vr * 0.6] });
      sc.appear(li.grp, 3.2);
    }
    if (B.lab.cellCaps) F.caps(labs, ...B.lab.cellCaps, 'Body cell', { fill: T('healthy', 'context') });

    // the window: the virus above, the body cell below, at nm scale
    const mg = F.magnifier(mid, W), I = mg.inner;
    const th = F.SYN.th * s, cyM = W.y + W.h - B.cellBand, face = band(I, W, { y: cyM, host: 'healthy', side: 'bottom', th, emph: 'context' });
    const thA = 40, Lr = L6(s), half = Lr * Math.sin(thA * D2R);
    const sock = face - 6.6 * s;
    const hingeY = sock - 1.6 * s - Lr;
    const plugWith = hingeY - Lr * Math.cos(thA * D2R), plugSeat = face - 5.5 * s;
    const plug = withAb ? plugWith : plugSeat;
    const spX = B.hx.flatMap((h) => [h - half, h + half]);
    const recG = g(I);
    const rcs = spX.map((x) => F.receptor(recG, { x, y: face, s, dir: -1, profile: 'notch', labels: false, emph: withAb ? 'context' : 'subject' }));
    nmEach(recG, 'entry', 'entry', { fill: ROLE.ink.text });
    // the virus side: envelope (a large arc), spikes, and the antibodies bound to them; it moves as one
    const vSide = g(I);
    const mx = (spX[0] + spX[spX.length - 1]) / 2, Rv = 900, th2 = th / 2;
    const envFaceAtEdge = plug - 7.5 * s, xr = Math.max(...spX.map((x) => Math.abs(x - mx)));
    const cyc = envFaceAtEdge - Math.sqrt((Rv + th2) ** 2 - xr * xr);
    el('circle', { cx: mx, cy: cyc, r: Rv, fill: F.tone('virus').wash, class: 'fk-ground' }, vSide);
    F.arcMembrane(vSide, mx, cyc, Rv, 50, 130, th, F.membraneTone('virus', 'context'));
    const envFace = (x) => cyc + Math.sqrt((Rv + th2) ** 2 - (x - mx) ** 2);
    const spG = g(vSide);
    const sps = spX.map((x) => ({ ...spike(spG, { x, plug, base: envFace(x), s }), x }));
    nmEach(spG, 'spike', 'spike', { fill: HOT });
    let abs = null;
    if (withAb) {
      abs = g(vSide);
      for (const h of B.hx) igg(abs, { at: [h, hingeY], s, k: 0.6, fab1: -thA, fab2: thA, fc: 180, variant: 'antibody', labels: false });
      nmEach(abs, 'ab', 'abNat', { fill: AB });
    }
    const lift = withAb ? -70 : -(plugSeat - plugWith) - 70;
    sc.from(vSide, [0, lift], 1.0, withAb ? 1.0 : 1.5);
    sc.appear([conn, mg.grp], 0.9, 0.4);
    const capV = F.caps(labs, mx, W.y + 30, 'Virus', { anchor: 'middle', fill: T('virus') });
    const capC = F.caps(labs, mx, W.y + W.h - 18, 'Body cell', { anchor: 'middle', fill: T('healthy') });
    const last = sps[sps.length - 1], lastR = rcs[rcs.length - 1];
    const spY = withAb ? (G.compact ? plug - 3.4 * s : plug - 4.6 * s) : plug - (G.compact ? 4.2 : 6.6) * s;
    const ls = F.label(labs, { x: B.lx, y: spY, name: 'Spike protein', gloss: G.compact ? ['the virus’s key'] : ['the virus’s key', 'to the receptor'], fill: HOT, to: withAb ? [last.at.side[0] - 2, last.at.side[1]] : [last.x + 2.2 * s - 2, plug - 3.0 * s] });
    const rY = withAb ? (G.compact ? face - 8.2 * s : face - 8.6 * s) : face - (G.compact ? 5.4 : G.wide ? 3.0 : 4.4) * s;
    const lr = F.label(labs, { x: B.lx, y: rY, name: 'Entry receptor', gloss: withAb ? ['its socket', 'stays empty'] : ['the key fits', 'its socket'], fill: ROLE.ink.text, to: withAb ? [lastR.at.head[0] + 2.2 * s - 2, lastR.at.head[1] + 0.4 * s] : [lastR.at.head[0] + 2.2 * s - 2, face - 4.0 * s] });
    let la = null;
    if (withAb) {
      const hR = B.hx[B.hx.length - 1], v2 = vec(thA);
      la = F.label(labs, { x: B.lx, y: hingeY + (G.compact ? -2.6 * s : 0.6 * s), name: 'Antibodies', gloss: ['tips cover', 'every spike'], fill: AB, to: [hR + v2[0] * Lr * 0.55 + 0.9 * s, hingeY + v2[1] * Lr * 0.55 + 0.5 * s] });
    }
    // the count, where it happens
    const nSp = spX.length;
    const ct = count(labs, B.count[0], B.count[1], withAb ? 0 : nSp, withAb ? [`of ${nSp} spikes can`, 'reach a receptor'] : [`of ${nSp} spikes in a`, 'receptor’s socket'], HOT);
    sc.appear([capV, capC], 1.0).appear([ls.grp, lr.grp, la?.grp], 2.0).appear(ct, 2.3);
    return { labs, pre: sc.pre, run: sc.run };
  }

  // ================================================================ engulfment (opsonization)
  function drawFlag(root, G, { withAb, cancer }) {
    const P = G.flag, W = P.W, s = P.s;
    const back = g(root), mid = g(root), front = g(root), labs = g(root, { class: 'abx-labs' });
    const sc = script();
    const variant = cancer ? 'drug' : 'antibody', abFill = cancer ? ROLE.drug.text : AB;
    // cell scale: the target (an encapsulated bacterium, or a cancer cell) and the macrophage above it
    const tgtG = g(back);
    let tgt, top;
    if (cancer) {
      const [x, y, r] = P.cancer;
      tgt = F.cancerCell(tgtG, { x, y, r, seed: 4, emph: 'context' });
      const pinG = g(tgtG, { opacity: F.EMPH.context });
      for (let a = 0; a < 360; a += 30) { const [px, py, n] = tgt.edge(a, 0.4); F.antigenPin(pinG, { x: px, y: py, ang: n, len: 5, r: 3 }); }
      nm(tgtG, 'target', 'cancer', { fill: T('cancer') });
      top = tgt.edge(-90, 0);
    } else {
      const b = P.bact;
      capsule(tgtG, { ...b, pad: G.compact ? 6 : 8 });
      // without antibodies nothing coats it: the bacterium keeps its full colour and holds its half of the stage
      tgt = F.bacterium(tgtG, { x: b.x, y: b.y, len: b.len, w: b.w, ang: b.ang, flagella: 0, emph: withAb ? 'context' : 'subject' });
      nm(tgtG, 'target', 'bact', { fill: T('bacteria') });
      top = tgt.edge(-90, G.compact ? 6 : 8);
    }
    // the coat: antibodies, tips on the target, stems out
    let coat = null;
    if (withAb) {
      coat = g(back);
      const out = cancer ? 6 : (G.compact ? 13 : 16), size = G.compact ? 5.5 : 6.5;
      const degs = cancer ? [-160, -135, -110, -90, -70, -45, -20, 20, 160] : [-170, -150, -130, -110, -90, -70, -50, -30, -10, 10, 30, 150, 170];
      for (const d of degs) { const [x, y, n] = tgt.edge(d, out); F.yPin(coat, { x, y, ang: n, size, variant }); }
      nmEach(coat, 'ab', cancer ? 'abDrug' : 'abNat', { fill: abFill, pad: 4 });
      sc.appear(coat, 0.1, 0.6);
    }
    // the macrophage: docked on the coat with its membrane wrapping the target (with), or touching it
    const [mx0, my0, mr] = P.mac;
    const macW = g(back);
    let sleeve = null;
    if (withAb && !cancer) {
      sleeve = g(macW);
      wrapSleeve(sleeve, { ...P.bact, out: G.compact ? 22 : 30, inn: G.compact ? 12 : 16 });
    }
    const mac = F.macrophage(macW, { x: mx0, y: my0, r: mr, emph: 'subject', seed: 2 });
    const cups = g(macW);
    if (!withAb) for (let a = 60; a <= 120; a += 15) { const [x, y, n] = mac.edge(a, 0); fcrPin(cups, { x, y, ang: n, len: 4, cup: 3.4, empty: true }); }
    nm(macW, 'mac', 'mac', { fill: T('macrophage') });
    sc.from(macW, [0, -60], 0.6, 1.0);
    if (sleeve) sc.appear(sleeve, 2.3, 0.5);
    F.caps(labs, ...P.lab.mac, 'Macrophage', { fill: T('macrophage') });
    if (P.lab.bact) { const [x, y, an] = cancer ? P.lab.cancer : P.lab.bact; F.caps(labs, x, y, cancer ? 'Cancer cell' : 'Bacterium', { anchor: an, fill: cancer ? T('cancer') : T('bacteria') }); }
    const src = { x: top[0], y: top[1] - 4, r: G.compact ? 15 : 22 };
    const conn = connect(mid, src, W);

    // the window: the macrophage above, the target below
    const mg = F.magnifier(mid, W), I = mg.inner;
    const th = F.SYN.th * s;
    const host = cancer ? 'cancer' : 'bacteria';
    const macSide = g(I);
    const mFace = band(macSide, W, { y: P.yM, host: 'macrophage', side: 'top', th });
    const thA = 28, Lr = L6(s), half = Lr * Math.sin(thA * D2R);
    const fcGap = 5 * s;
    const hingeY = mFace + fcGap + Lr;
    const agFace = hingeY + Lr * Math.cos(thA * D2R);
    const bFace = agFace + 8.025 * s;
    const yB = bFace + th / 2;
    const tSide = g(I);
    band(tSide, W, { y: yB, host, side: 'bottom', th, emph: 'context' });
    if (!cancer) {
      // the capsule: a slick layer over the membrane; the antigens' heads stand just above it
      const capH = 4.6 * s, t = F.tone('bacteria'), capG = g(tSide);
      el('rect', { x: W.x, y: bFace - capH, width: W.w, height: capH, fill: mix(t.lit, INK.paper, 0.72) }, capG);
      el('line', { x1: W.x, y1: bFace - capH, x2: W.x + W.w, y2: bFace - capH, stroke: mix(t.line, INK.plate, 0.45), 'stroke-width': 1.2 }, capG);
      nm(capG, 'capsule', 'capsule', { fill: T('bacteria') });
    }
    const agG = g(tSide);
    for (const h of P.hx) for (const x of [h - half, h + half]) targetAntigen(agG, { x, y: bFace, s, dir: -1 });
    nmEach(agG, 'antigen', cancer ? 'target' : 'antigenCap', { fill: ROLE.antigen.text });
    const fcrG = g(I);   // above the antibodies, sliding with the macrophage's side
    const wFc = IG.w * 0.6 * s, lat = wFc / 2 + 0.08 * s;
    const grips = P.hx.map((h) => [h + lat + wFc / 2 + 1.1 * s, hingeY - 1.6 * s]);
    const feet = P.hx.map((h) => [h + 4.6 * s, mFace]);
    const rs = P.hx.map((h, i) => fcr(fcrG, { foot: feet[i], grip: withAb ? fcrGrip(feet[i], h + lat + wFc / 2, grips[i][1], s) : [grips[i][0] + 0.8 * s, grips[i][1] - 1.6 * s], s, host: 'macrophage' }));
    nmEach(fcrG, 'fcr', withAb ? 'fcr' : 'fcrEmpty', { fill: T('macrophage') });
    let abs = null, lastAb = null;
    if (withAb) {
      abs = g(tSide);
      for (const h of P.hx) lastAb = igg(abs, { at: [h, hingeY], s, k: 0.6, fab1: 180 - thA, fab2: 180 + thA, fc: 0, variant, labels: false });
      nmEach(abs, 'ab', cancer ? 'abDrug' : 'abNat', { fill: abFill });
      sc.appear(abs, 0.9, 0.5);
    }
    sc.appear([conn, mg.grp], 0.9, 0.4);
    sc.from(macSide, [0, -3 * s], 1.3, 1.0).from(fcrG, [0, -3 * s], 1.3, 1.0);
    const capM = F.caps(labs, W.x + 18, W.y + 28, 'Macrophage', { fill: T('macrophage') });
    const capT = F.caps(labs, W.x + 18, W.y + W.h - 18, cancer ? 'Cancer cell' : 'Bacterium', { fill: cancer ? T('cancer') : T('bacteria') });
    const R = rs[rs.length - 1], hR = P.hx[P.hx.length - 1];
    const lx = P.lx, lbl = [];
    lbl.push(F.label(labs, { x: lx, y: mFace + 2.2 * s, name: 'Fc receptor', gloss: withAb ? ['grips the', 'Fc region'] : ['nothing', 'to grip'], fill: T('macrophage'), to: [R.at.d2[0] + 0.9 * s, R.at.d2[1]] }));
    if (withAb) {
      lbl.push(F.label(labs, { x: lx, y: hingeY - Lr * 0.42, name: 'Fc region', gloss: ['faces out'], fill: abFill, to: [hR + lat, hingeY - Lr * 0.78] }));
      if (cancer) lbl.push(drugLabel(labs, lx, hingeY + (G.compact ? 1.6 : G.wide ? 1.2 : 0.7) * s, lastAb.at.hinge, !G.wide));
      const fabY = agFace + (!cancer ? -0.6 : G.compact ? 2.6 : G.wide ? -0.6 : 0.9) * s;
      lbl.push(F.label(labs, { x: lx, y: fabY, name: 'Fab arms', gloss: [cancer ? 'on the target' : 'on the capsule'], fill: abFill, to: [hR + half + 0.4 * s, agFace - 0.8 * s] }));
    } else if (!cancer) {
      lbl.push(F.label(labs, { x: lx, y: bFace - 9.6 * s, name: 'Capsule', gloss: ['slick, nothing', 'to grip'], fill: T('bacteria'), to: [lx + 1.2 * s, bFace - 2.4 * s] }));
    } else {
      lbl.push(F.label(labs, { x: lx, y: agFace - 0.2 * s, name: 'Target protein', gloss: ['nothing on it'], fill: ROLE.antigen.text, to: [hR + half + 1.7 * s, agFace + 1.2 * s] }));
    }
    const nGrip = withAb ? P.hx.length : 0;
    const ct = count(labs, P.count[0], P.count[1], nGrip, withAb ? ['Fc regions', 'gripped'] : ['Fc regions', 'to grip'], T('macrophage'));
    sc.appear([capM, capT], 1.0).appear(lbl.map((l) => l.grp), 2.0).appear(ct, 2.3);

    // then: engulfed, with its coat, in a phagosome (or a piece of the cancer cell); without, it slips
    if (withAb) {
      const thenG = g(front), [tx, ty] = P.then.at, r = P.then.r;
      F.macrophage(thenG, { x: tx, y: ty, r, emph: 'subject', seed: 4 });
      const ph = phagosome(thenG, { x: tx - r * 0.12, y: ty + r * 0.2, rx: r * 0.56, ry: r * 0.36 });
      if (cancer) {
        const bit = F.apoptoticBody(ph.inner, { x: tx - r * 0.12, y: ty + r * 0.2, r: r * 0.22, entity: 'cancer', chromatin: 0, emph: 'subject', seed: 4 });
        for (const d of [-60, 30, 150]) { const [x, y, n] = bit.edge(d, 3.4); F.yPin(ph.inner, { x, y, ang: n, size: 3.4, variant: 'drug' }); }
        nm(ph.grp, 'phago', 'nibbled', { fill: T('macrophage') });
      } else {
        const b2 = F.bacterium(ph.inner, { x: tx - r * 0.12, y: ty + r * 0.2, len: r * 0.66, w: r * 0.28, ang: -10, flagella: 0 });
        for (let d = 0; d < 360; d += 45) { const [x, y, n] = b2.edge(d, 3.6); F.yPin(ph.inner, { x, y, ang: n, size: 3.6, variant: 'antibody' }); }
        nm(ph.grp, 'phago', 'engulfed', { fill: T('macrophage') });
      }
      const tl0 = thenLabel(labs, P.then.lab, cancer ? 'Engulfed or nibbled' : 'Engulfed', cancer ? ['whole, or piece', 'by piece'] : ['bacterium and coat,', 'in a phagosome'], T('macrophage'));
      sc.appear([thenG, tl0], 2.8, 0.5);
    } else {
      const ln = F.label(labs, { x: P.lab.noGrip[0], y: P.lab.noGrip[1], anchor: P.lab.noGrip[2], name: 'Binds poorly', gloss: ['nothing to grip'], fill: INK.type, to: [src.x + src.r * 0.7, src.y + (P.lab.noGrip[1] > src.y ? src.r * 0.7 : -src.r * 0.7)] });
      sc.appear(ln.grp, 2.4);
    }
    return { labs, pre: sc.pre, run: sc.run };
  }
  /** the macrophage's membrane wrapped round the upper side of a rod (a sleeve) */
  function wrapSleeve(p, { x, y, len, w, ang, out, inn }) {
    const ca = Math.cos(ang * D2R), sa = Math.sin(ang * D2R);
    const P = (u, v) => [x + u * ca - v * sa, y + u * sa + v * ca];
    const ring = (d, a0, a1, n = 36) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + ((a1 - a0) * i) / n) * D2R; return P(Math.cos(a) * (len / 2 + d), Math.sin(a) * (w / 2 + d)); });
    const pts = [...ring(out, 150, 390), ...ring(inn, 390, 150)];
    const d = 'M' + pts.map(([a, b]) => `${fx(a)},${fx(b)}`).join('L') + 'Z';
    solid(p, d, F.tone('macrophage', 'subject'), { size: out - inn, line: true, lw: 2.2 });
  }

  // ================================================================ complement
  function drawComp(root, G, { withAb, cancer }) {
    const C = G.complement, s = C.s, W = C.W;
    const back = g(root), mid = g(root), front = g(root), labs = g(root, { class: 'abx-labs' });
    const sc = script();
    const variant = cancer ? 'drug' : 'antibody', abFill = cancer ? ROLE.drug.text : AB;
    // cell scale: the target, with a cluster of antibodies and a few lone ones
    const tgtG = g(back);
    let tgt;
    if (cancer) { const [x, y, r] = C.cancer; tgt = F.cancerCell(tgtG, { x, y, r, seed: 6, emph: 'context' }); nm(tgtG, 'target', 'cancer', { fill: T('cancer') }); }
    else { const b = C.bact; tgt = F.bacterium(tgtG, { x: b.x, y: b.y, len: b.len, w: b.w, ang: b.ang, flagella: 0, emph: 'context' }); nm(tgtG, 'target', ['Bacterium', 'Its membrane is where complement’s pores open.'], { fill: T('bacteria') }); }
    const clusterDeg = cancer ? [-82, -70, -58] : [-82, -74, -66], loneDeg = cancer ? [-160, 145, 35, -10, -130] : [-130, 112, 70, 150, -20];
    const size = G.compact ? 6.5 : 8, out = cancer ? 5 : 9;
    const coat = g(back);
    if (withAb) {
      const pins = {};
      for (const d of [...clusterDeg, ...loneDeg]) { const [x, y, n] = tgt.edge(d, out); pins[d] = F.yPin(coat, { x, y, ang: n, size, variant }); }
      nmEach(coat, 'ab', cancer ? 'abDrug' : 'abNat', { fill: abFill, pad: 4 });
      sc.appear(coat, 0.1, 0.6);
      // a drug's name at a lone Y, its leader (no dot) ending just off the dark stem's free end, so the stem shows
      if (cancer) {
        const [x, y, d, an = 'start', via = null] = C.lab.drug;
        const { hinge: h0, tip } = pins[d].at, L = Math.hypot(tip[0] - h0[0], tip[1] - h0[1]) || 1;
        const end = [tip[0] + ((tip[0] - h0[0]) / L) * 3, tip[1] + ((tip[1] - h0[1]) / L) * 3];
        sc.appear(drugLabel(labs, x, y, end, true, an, via, false).grp, 1.0);
      }
    }
    const srcP = tgt.edge(-74, out + size * 1.6);
    const src = { x: srcP[0], y: srcP[1], r: G.compact ? 18 : 26 };
    const conn = connect(mid, src, W);
    // complement at cell scale: C3b deposited near the cluster, pores (rings) in the membrane, contents out
    const comp = g(front), pores = g(front), leak = g(front);
    if (withAb) {
      for (const [d, o] of [[-96, 4], [-52, 3], [-42, 4], [-104, 3]]) { const [x, y, n] = tgt.edge(d, o); c3b(comp, { x, y, r: G.compact ? 3.4 : 4.2, ang: n + 90 }); }
      for (const d of [-34, -114]) { const [x, y] = tgt.edge(d, -7); macRing(pores, { x, y, r: G.compact ? 4 : 5 }); }
      const nt = cancer ? F.tone('cancer') : F.tone('bacteria');
      for (const [d, o] of [[-34, 10], [-30, 22], [-38, 30], [-114, 12], [-118, 24]]) { const [x, y] = tgt.edge(d, o); F.dot(leak, x, y, G.compact ? 2.4 : 3, { lit: nt.nuc, sh: nt.nucSh }); }
      nmEach(comp, 'c3b', 'c3b', { fill: COMP, pad: 6 });
      nmEach(pores, 'pore', 'pore', { fill: COMP, pad: 6 });
      sc.appear(comp, 2.7, 0.5).appear(pores, 3.3, 0.4).appear(leak, 3.7, 0.5);
    } else {
      // a few complement proteins drift past; with nothing to hold, few bind
      for (const [d, o] of [[-60, 30], [-124, 34], [12, 34]]) { const [x, y] = tgt.edge(d, o); c1qFree(comp, { x, y: y - 4, s: G.compact ? 2.2 : 2.8, emph: 'subject' }); }
      nmEach(comp, 'c1q', 'c1q', { fill: COMP, pad: 6 });
      sc.from(comp, [-60, 0], 0.6, 1.6);
    }
    F.caps(labs, C.lab.caps[0], C.lab.caps[1] + (cancer && G.compact ? 10 : 0), cancer ? 'Cancer cell' : 'Bacterium', { anchor: 'middle', fill: cancer ? T('cancer') : T('bacteria') });
    if (withAb) {
      const [cx, cy, can = 'start'] = (cancer && C.lab.clusterDrug) || C.lab.cluster;
      const lc = F.label(labs, { x: cx, y: cy, anchor: can, name: 'Antibodies cluster', gloss: ['several Fc regions', 'close together'], fill: abFill, to: [src.x - src.r * 0.7, src.y - src.r * 0.7] });
      sc.appear(lc.grp, 1.0);
    }

    // the window(s): one antibody | three close together | then
    const rows = [];
    rows.push(compRow(mid, W, { s, yB: C.yB, lone: C.lone, cluster: C.cluster, then: C.then, withAb, cancer, variant, sc, labs, heads: C.heads, verdicts: C.verdicts, compact: G.compact }));
    let mg2 = null;
    if (C.W2) {
      // the phone: the "then" gets its own window under the first
      mg2 = compThen(mid, C.W2, { s: 9, withAb, cancer, sc, labs });
    }
    sc.appear([conn, rows[0].mg.grp, mg2?.grp], 0.9, 0.4);

    // then: the target leaks and collapses (or, without, stays whole)
    if (withAb) {
      const thenG = g(front), [tx, ty] = C.thenPic.at;
      // the tablet's row under the window is shallow: a smaller picture, so it clears the window and the plate's edge
      const { r = G.compact ? 30 : 38, len = G.compact ? 76 : 100, w = G.compact ? 18 : 22, sp = G.compact ? [40, 24] : [54, 30] } = C.thenPic;
      if (cancer) F.cancerCell(thenG, { x: tx, y: ty, r, seed: 6, emph: 'context' });
      else F.bacterium(thenG, { x: tx, y: ty, len, w, ang: -8, flagella: 0, emph: 'context' });
      const nt = cancer ? F.tone('cancer') : F.tone('bacteria');
      for (const [dx, dy] of [[-0.5, -0.9], [0.1, -1.1], [0.6, -0.8], [0.9, 0.2], [-0.8, 0.7], [0.3, 0.9]]) F.dot(thenG, tx + dx * sp[0], ty + dy * sp[1], G.compact ? 2.4 : 3, { lit: nt.nuc, sh: nt.nucSh });
      nm(thenG, 'target', [cancer ? 'Cancer cell, dying' : 'Bacterium, dying', 'Its contents leak out through the pores.'], { fill: cancer ? T('cancer') : T('bacteria') });
      const tl0 = thenLabel(labs, C.thenPic.lab, cancer ? 'Leaks and dies' : 'Leaks and collapses', ['its contents out', 'through the pores'], cancer ? T('cancer') : T('bacteria'));
      sc.appear([thenG, tl0], 4.1, 0.5);
    }
    return { labs, pre: sc.pre, run: sc.run };
  }
  /** one row of the complement window: a lone antibody, three close together, and (with room) the outcome */
  function compRow(p, W, { s, yB, lone, cluster, then, withAb, cancer, variant, sc, labs, heads, verdicts, compact }) {
    const mg = F.magnifier(p, W), I = mg.inner;
    const th = F.SYN.th * s, host = cancer ? 'cancer' : 'bacteria';
    const bFace = band(I, W, { y: yB, host, side: 'bottom', th, emph: 'context' });
    const thA = compact ? 20 : 28, Lr = L6(s), half = Lr * Math.sin(thA * D2R);
    const agFace = bFace - 8.025 * s, hingeY = agFace - Lr * Math.cos(thA * D2R);
    const wFc = IG.w * 0.6 * s, lat = wFc / 2 + 0.08 * s, hr = 1.35 * s;
    const ch2Y = hingeY - (1.0 * s + IG.h * 0.6 * s / 2);   // the CH2 domains' centre, next to the hinge
    const flank = (h, side) => [h + side * (lat + wFc / 2 + hr - 0.15 * s), ch2Y];
    const agG = g(I), abG = g(I);
    const xs = [lone, ...cluster];
    const agX = withAb ? xs.flatMap((h) => [h - half, h + half]) : Array.from({ length: 8 }, (_, i) => lone - half + (i * (cluster[2] + half - lone + half)) / 7);
    for (const x of agX) targetAntigen(agG, { x, y: bFace, s, dir: -1 });
    nmEach(agG, 'antigen', cancer ? 'target' : 'antigen', { fill: ROLE.antigen.text });
    const vf = cancer ? ROLE.drug.text : AB;
    if (withAb) {
      for (const h of xs) igg(abG, { at: [h, hingeY], s, k: 0.6, fab1: 180 - thA, fab2: 180 + thA, fc: 0, variant, labels: false });
      nmEach(abG, 'ab', cancer ? 'abDrug' : 'abNat', { fill: vf });
      sc.appear(abG, 0.9, 0.5);
    }
    const qG = g(I);
    const lab = [];
    const headY = heads;
    if (withAb) {
      // the lone antibody: one head finds one Fc; the rest swing free, and the protein drifts on
      const A0 = flank(lone, 1);
      const K = [A0[0] - 0.2 * s, A0[1] - 6.6 * s];
      const fan = [-34, -2, 30, 62].map((b) => [K[0] + Math.cos(b * D2R) * 5.2 * s, K[1] + Math.sin(b * D2R) * 4.2 * s]);
      const loneQ = g(qG);
      c1q(loneQ, { top: [K[0] + 0.4 * s, K[1] - 4.2 * s], knot: K, heads: [A0, ...fan, [K[0] - 4.2 * s, K[1] + 1.4 * s]], s, emph: 'context' });
      const arr = g(qG);
      F.arrow(arr, [[K[0] + 2.4 * s, K[1] - 4.4 * s], [K[0] + 4.8 * s, K[1] - 6.4 * s]], { w: 1.4 });
      // the cluster: three heads bound, one on CH2 of each Fc region; the other three hang free. It holds
      const [h1, h2, h3] = cluster;
      const knot = [h2, ch2Y - 9.6 * s];
      const bound = [flank(h1, -1), flank(h2, 1), flank(h3, 1)];
      const free = [[h1 + 0.2 * s, knot[1] + 3.2 * s], [h2 - 4.4 * s, knot[1] - 1.5 * s], [h3 - 0.2 * s, knot[1] + 3.2 * s]];
      const clQ = g(qG);
      c1q(clQ, { top: [h2, knot[1] - 4.2 * s], knot, heads: [...bound, ...free], s });
      nm(clQ, 'c1q', 'c1q', { fill: COMP });
      nm(loneQ, 'c1q', ['C1q, at a lone antibody', 'One head finds one Fc: too weak a hold, so it drifts on.'], { fill: COMP });
      sc.path(loneQ, [-2 * s, -6 * s], [[0, 0, 1.4, 0.8], [3 * s, -3 * s, 2.3, 0.7], [0, 0, 2.9, 0.01]]);
      sc.from(clQ, [0, -6 * s], 1.6, 1.0);
      sc.appear(arr, 2.4, 0.3);
      if (!compact) lab.push(F.label(labs, { x: h2 + 1.2 * s, y: Math.max(knot[1] - 3.2 * s, headY + 62), name: 'Complement protein', gloss: ['binds clustered Fc regions'], fill: COMP, to: [h2 + 0.9 * s, knot[1] - 1.6 * s] }));
    } else {
      // no antibodies: complement proteins drift past, finding nothing to hold
      const cs = [[lone + 5 * s, agFace - 9.5 * s, -8], [cluster[1] + 1 * s, agFace - 13 * s, 10]];
      for (const [x, y, tilt] of cs) c1qFree(qG, { x, y, s, tilt, emph: 'subject' });
      nmEach(qG, 'c1q', 'c1q', { fill: COMP });
      sc.from(qG, [-8 * s, 0], 1.2, 1.8);
      if (!compact) lab.push(F.label(labs, { x: cluster[0] - 1.6 * s, y: W.y + 88, name: 'Complement protein', gloss: ['few bind'], fill: COMP, to: [cs[1][0] - 0.6 * s, cs[1][1] - 0.9 * s] }));
    }
    // column heads
    const colH = (x, name, gl, kind = null) => {
      const q = g(labs);
      const c = F.caps(q, x, headY, name, { anchor: 'middle', fill: INK.type2 });
      F.lines(q, x, headY + 18, gl, 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
      if (kind) { let w = name.length * 8.4; try { w = c.getComputedTextLength(); } catch { /* not laid out */ } F.verdictMark(q, { x: x - w / 2 - 12, y: headY - 4.5, kind, s: 12 }); }
      return q;
    };
    const hd = [];
    if (headY != null) {
      if (withAb) {
        hd.push(colH(lone, 'One antibody', ['few bind: one Fc', 'is nothing to hold'], 'no'));
        hd.push(colH(cluster[1], 'Three, close together', ['complement binds'], 'yes'));
      } else hd.push(colH((lone + cluster[2]) / 2, 'No antibodies', ['complement drifts past'], 'no'));
    } else {
      // the phone: the outcomes as lines under the window, with drawn ✕ and ✓
      const line = (x, kind, name, gl) => { const q = g(labs); F.verdictMark(q, { x: x + 6, y: verdicts.y - 5, kind, s: 12 }); F.label(q, { x: x + 18, y: verdicts.y, name, gloss: gl, fill: INK.type }); return q; };
      if (withAb) {
        hd.push(line(verdicts.x[0], 'no', 'One antibody', ['one Fc: nothing', 'to hold']));
        hd.push(line(verdicts.x[1], 'yes', 'Three together', ['complement', 'protein binds']));
      } else hd.push(line(verdicts.x[0], 'no', 'No antibodies', ['complement proteins drift', 'past; few bind']));
    }
    let thenParts = null;
    if (then != null) thenParts = compThenParts(I, labs, { x: then, bFace, yB, s, th, withAb, cancer, sc, colH, lp: [then - 2.4 * s, bFace - 16 * s] });
    if (thenParts) hd.push(thenParts.head);
    const capB = F.caps(labs, W.x + 18, W.y + W.h - 16, cancer ? 'Cancer cell' : 'Bacterium', { fill: cancer ? T('cancer') : T('bacteria') });
    sc.appear([...hd, capB], 1.0).appear(lab.map((l) => l.grp), 2.6);
    return { mg };
  }
  /** the outcome column: C3b coats the surface, a pore opens, the contents leak */
  function compThenParts(I, labs, { x, bFace, yB, s, th, withAb, cancer, sc, colH, lp }) {
    const grp = g(I);
    let head;
    if (withAb) {
      const cG = g(grp);
      for (const [dx, a] of [[-4.2, -10], [-1.6, 8], [3.6, -4]]) c3b(cG, { x: x + dx * s, y: bFace - 0.6 * s, r: 0.75 * s, ang: a });
      nm(cG, 'c3b', 'c3b', { fill: COMP });
      const pG = g(grp);
      macPore(pG, { x: x + 1.2 * s, y: yB, th, s });
      const nt = cancer ? F.tone('cancer') : F.tone('bacteria');
      for (const [dx, dy] of [[1.2, -4], [0.6, -6], [1.6, -8], [0.9, -10]]) F.dot(pG, x + dx * s, bFace + dy * s, 0.35 * s, { lit: nt.nuc, sh: nt.nucSh });
      nm(pG, 'pore', 'pore', { fill: COMP });
      sc.appear(cG, 2.9, 0.5).appear(pG, 3.4, 0.5);
      head = colH(x, 'Then', ['coat and pores']);
      const lbP = F.label(labs, { x: lp[0], y: lp[1], name: 'Pore', gloss: ['contents', 'leak out'], fill: COMP, to: [x + 2.1 * s, bFace - 1.4 * s] });
      sc.appear(lbP.grp, 3.5);
    } else {
      head = colH(x, 'No pores', ['membrane whole']);
    }
    return { head };
  }
  /** the phone's second complement window: the outcome on its own */
  function compThen(p, W, { s, withAb, cancer, sc, labs }) {
    const mg = F.magnifier(p, W), I = mg.inner;
    const th = F.SYN.th * s, host = cancer ? 'cancer' : 'bacteria';
    const yB = W.y + W.h - 44, bFace = band(I, W, { y: yB, host, side: 'bottom', th, emph: 'context' });
    const colH = (x, name, gl) => { const q = g(labs); F.caps(q, W.x + 14, W.y + 24, name, { fill: INK.type2 }); F.lines(q, W.x + 14, W.y + 42, gl, 'fk-gloss', { fill: INK.type2 }); return q; };
    const parts = compThenParts(I, labs, { x: W.x + 196, bFace, yB, s, th, withAb, cancer, sc, colH, lp: [W.x + 248, W.y + 30] });
    sc.appear(parts.head, 1.0);
    return mg;
  }

  // ================================================================ ADCC (NK cells)
  function drawNK(root, G, { withAb, cancer }) {
    const N = G.nk, W = N.W, s = N.s;
    const back = g(root), mid = g(root), front = g(root), labs = g(root, { class: 'abx-labs' });
    const sc = script();
    const variant = cancer ? 'drug' : 'antibody', abFill = cancer ? ROLE.drug.text : AB;
    // cell scale: the target below, the NK cell docked on it from above
    const [tx, ty, tr] = N.tgt;
    const tgtG = g(back);
    const tgt = cancer ? F.cancerCell(tgtG, { x: tx, y: ty, r: tr, seed: 3, emph: 'context' })
      : F.healthyCell(tgtG, { x: tx, y: ty, r: tr, sides: 6, seed: 12, state: 'infected', mhc: 0, emph: 'context' });
    nm(tgtG, 'target', cancer ? 'cancer' : 'infected', { fill: cancer ? T('cancer') : T('healthy') });
    // the infected cell's MHC class I (a few pins; its viral proteins on the upper side)
    // the target and its viral proteins are context; MHC class I is acting (the brake) only without antibodies
    const mhcG = g(back, { opacity: withAb ? F.EMPH.context : null }), vpG = g(back, { opacity: F.EMPH.context });
    for (const a of [30, 70, 120, 165, 200]) { const [x, y, n] = tgt.edge(a, 0.4); F.mhcPin(mhcG, { x, y, ang: n, len: 5, r: 3, role: !cancer && a === 120 ? 'hot' : 'pep' }); }
    nmEach(mhcG, 'mhc', withAb ? 'mhcWith' : 'mhc', { fill: INK.type2, pad: 6 });
    const sp = [];
    for (let a = -150; a <= -30; a += 15) {
      const [x, y, n] = tgt.edge(a, 0);
      if (cancer) F.antigenPin(vpG, { x, y, ang: n, len: 5, r: 3 }); else spikePin(vpG, { x, y, ang: n, len: 5 });
      sp.push(a);
    }
    nmEach(vpG, 'viral', cancer ? 'target' : 'viral', { fill: cancer ? ROLE.antigen.text : HOT, pad: 4 });
    let coat = null;
    if (withAb) {
      coat = g(back);
      for (const a of sp) { const [hx, hy, n] = tgt.edge(a, cancer ? 17 : 19); F.yPin(coat, { x: hx, y: hy, ang: n, size: 6, variant }); }
      nmEach(coat, 'ab', cancer ? 'abDrug' : 'abNat', { fill: abFill, pad: 4 });
      sc.appear(coat, 0.1, 0.6);
    }
    // the NK cell: docked and flattened on the coat (with), or touching it (without)
    const nkW = g(back);
    const pol = 90, gap = withAb ? 30 : 34;
    const nkX = tx, nkY = ty - tr - N.nkR * 0.7 - gap;
    let nkc;
    if (withAb) nkc = dockedNK(nkW, { x: nkX, y: nkY, r: N.nkR, on: tgt, pol, gap });
    else nkc = F.nkCell(nkW, { x: nkX, y: nkY - N.nkR * 0.3, r: N.nkR });
    const cups = g(nkW);
    for (let a = 55; a <= 125; a += 14) { const [x, y, n] = nkc.edge(a, 0); fcrPin(cups, { x, y, ang: n, len: 3, cup: 3, host: 'nk', empty: !withAb }); }
    if (withAb) {
      // its granules massed at the contact, two docked on the membrane
      const gr = g(nkW);
      for (const [u, v] of [[-0.34, 0.3], [0, 0.42], [0.32, 0.3], [-0.16, 0.12], [0.18, 0.16]]) F.granule(gr, { x: nkX + u * N.nkR, y: nkY + v * N.nkR, r: N.nkR * 0.1 });
    }
    nm(nkW, 'nk', 'nk', { fill: T('nk') });
    sc.from(nkW, [70, -50], 0.6, 1.1);
    F.caps(labs, nkX, (withAb ? nkY : nkY - N.nkR * 0.3) - N.nkR * (withAb ? 1.12 : 1.04) - 12, 'NK cell', { anchor: 'middle', fill: T('nk') });
    F.caps(labs, tx, ty + tr + (cancer ? 34 : 28), cancer ? 'Cancer cell' : 'Infected cell', { anchor: 'middle', fill: cancer ? T('cancer') : T('healthy') });
    const cP = [tx, ty - tr - (withAb ? 6 : 4)];
    const src = { x: cP[0], y: cP[1] - 4, r: G.compact ? 17 : 26 };
    const conn = connect(mid, src, W);

    // the window: the NK cell above, the target below
    const mg = F.magnifier(mid, W), I = mg.inner;
    const th = F.SYN.th * s;
    const nkSide = g(I);
    const nFace = band(nkSide, W, { y: N.yN, host: 'nk', side: 'top', th });
    const thA = 28, Lr = L6(s), half = Lr * Math.sin(thA * D2R);
    const hingeY = nFace + 5 * s + Lr;
    const plug = hingeY + Lr * Math.cos(thA * D2R);
    const tFace = plug + 7.5 * s;
    const yT = tFace + th / 2;
    const tSide = g(I);
    band(tSide, W, { y: yT, host: cancer ? 'cancer' : 'healthy', side: 'bottom', th, emph: 'context' });
    const vpI = g(tSide);
    for (const h of N.hx) for (const x of [h - half, h + half]) {
      if (cancer) targetAntigen(vpI, { x, y: tFace, s, dir: -1 });
      else spike(vpI, { x, plug, base: tFace, s, emph: 'context' });
    }
    nmEach(vpI, 'viral', cancer ? 'target' : 'viral', { fill: cancer ? ROLE.antigen.text : HOT });
    const wFc = IG.w * 0.6 * s, lat = wFc / 2 + 0.08 * s;
    const agTop = cancer ? tFace - 8.025 * s : plug;
    const hY = cancer ? agTop - Lr * Math.cos(thA * D2R) : hingeY;
    let abs = null, lastAb = null;
    if (withAb) {
      abs = g(tSide);
      for (const h of N.hx) lastAb = igg(abs, { at: [h, hY], s, k: 0.6, fab1: 180 - thA, fab2: 180 + thA, fc: 0, variant, labels: false });
      nmEach(abs, 'ab', cancer ? 'abDrug' : 'abNat', { fill: abFill });
      sc.appear(abs, 0.9, 0.5);
    }
    const fG = g(I);   // above the antibodies, sliding with the NK cell's side
    const rs = N.hx.map((h) => fcr(fG, { foot: [h + 4.8 * s, nFace], grip: withAb ? fcrGrip([h + 4.8 * s, nFace], h + lat + wFc / 2, hY - 1.6 * s, s) :[h + lat + wFc / 2 + 1.9 * s, hY - 3.4 * s], s, host: 'nk' }));
    nmEach(fG, 'fcr', withAb ? 'fcr' : 'fcrEmpty', { fill: T('nk') });
    // kill grammar at lens scale: docked granules, the payload in the cleft, perforin in the target's membrane
    // the granules waiting further back keep the overview's dark green
    const kill = g(I), grI = g(nkSide);
    const gx = N.hx.slice(0, -1).map((h, i) => (h + N.hx[i + 1]) / 2 + 0.6 * s);
    if (withAb) {
      const dock = g(kill), pay = g(kill), perf = g(kill);
      for (const x of gx) {
        F.granule(dock, { x, y: N.yN - th / 2 + 1, r: 2 * s, docked: true, dir: 1 });
        F.payload(pay, { x, y: nFace + 1.6 * s, s: 0.075 * s, dir: 1 });
        for (const dx of [-0.5, 0.5]) F.perforin(perf, { x: x + dx * s, y: yT, s: 0.125 * s });
      }
      nmEach(dock, 'granule', 'granule', { fill: ROLE.pay.text });
      nmEach(pay, 'payload', 'payload', { fill: ROLE.pay.text });
      sc.appear(dock, 2.4, 0.4).appear(pay, 2.8, 0.5).appear(perf, 3.3, 0.4);
    }
    for (const [u, v, r] of (G.compact ? [[0.5, -0.5, 1.3], [0.78, -0.55, 1.2]] : [[0.2, -0.56, 1.4], [0.43, -0.5, 1.2], [0.67, -0.6, 1.3]])) F.granule(grI, { x: W.x + u * W.w, y: N.yN + v * (N.yN - W.y), r: r * s });
    if (!withAb) for (const x of gx) F.granule(grI, { x, y: N.yN - th / 2 - 2.4 * s, r: 1.6 * s });
    nmEach(grI, 'granule', ['Granules', withAb ? 'Perforin and granzymes, waiting further back.' : 'Perforin and granzymes, kept inside: nothing gripped.'], { fill: ROLE.pay.text });
    sc.appear([conn, mg.grp], 0.9, 0.4);
    sc.from(nkSide, [0, -3 * s], 1.3, 1.0).from(fG, [0, -3 * s], 1.3, 1.0);
    const capN = F.caps(labs, W.x + 18, W.y + 28, 'NK cell', { fill: T('nk') });
    const capT = F.caps(labs, W.x + 18, W.y + W.h - 16, cancer ? 'Cancer cell' : 'Infected cell', { fill: cancer ? T('cancer') : T('healthy') });
    const R = rs[rs.length - 1], hR = N.hx[N.hx.length - 1], lx = N.lx, lbl = [];
    // with antibodies the column reads Granules, Fc receptors, (Drug antibody,) Fab arms: the granules'
    // leader runs above the receptor's, so the two never cross, and a drug's name sits at its hinge
    const fcrY = withAb ? nFace + (G.compact ? 8 : G.wide ? 6.8 : 7) * s : nFace + 1.4 * s;
    lbl.push(F.label(labs, { x: lx, y: fcrY, name: 'Fc receptors', gloss: withAb ? ['grip the', 'Fc regions'] : ['nothing', 'to grip'], fill: T('nk'), to: [R.at.d2[0] + 0.9 * s, R.at.d2[1]] }));
    if (withAb) {
      lbl.push(F.label(labs, { x: lx, y: nFace + 1.6 * s, name: 'Granules', gloss: ['release perforin', 'and granzymes'], fill: ROLE.pay.text, to: [gx[gx.length - 1] + 1.2 * s, nFace + 4.4 * s] }));
      if (cancer) lbl.push(drugLabel(labs, lx, hY + (G.compact ? 3.6 : G.wide ? 1.4 : 2) * s, lastAb.at.hinge, !G.wide));
      lbl.push(F.label(labs, { x: lx, y: tFace - (cancer && G.compact ? 3.4 : 3.6) * s, name: 'Fab arms bind', gloss: [cancer ? 'the target protein' : 'a viral protein'], fill: abFill, to: [hR + half + 0.4 * s, agTop - 0.4 * s] }));
    } else {
      lbl.push(F.label(labs, { x: lx, y: tFace - 5.8 * s, name: cancer ? 'Target protein' : 'Viral protein', gloss: ['no antibody', 'on it'], fill: cancer ? ROLE.antigen.text : HOT, to: [hR + half + 2.2 * s, (cancer ? tFace - 6 * s : plug + 2 * s)] }));
    }
    const nG = withAb ? N.hx.length : 0;
    const ct = count(labs, N.count[0], N.count[1], nG, withAb ? ['Fc regions', 'gripped'] : ['Fc regions', 'to grip'], T('nk'));
    sc.appear([capN, capT], 1.0).appear(lbl.map((l) => l.grp), withAb ? 3.0 : 2.0).appear(ct, withAb ? 3.2 : 2.3);

    // then: the target dies by apoptosis, the NK cell leaves intact (or, without, it moves on)
    if (withAb) {
      const thenG = g(front);
      const [dx, dy, dr] = N.then.dead, [kx, ky, kr] = N.then.nk;
      const deadG = g(thenG);
      if (cancer) F.cancerCell(deadG, { x: dx, y: dy, r: dr, seed: 3, state: 'apoptotic', emph: 'subject' });
      else F.healthyCell(deadG, { x: dx, y: dy, r: dr, sides: 6, seed: 12, state: 'apoptotic', emph: 'subject' });
      nm(deadG, 'dead', 'dead', { fill: cancer ? T('cancer') : T('healthy') });
      const goneG = g(thenG);
      F.nkCell(goneG, { x: kx, y: ky, r: kr });
      nm(goneG, 'nk', 'nkGone', { fill: T('nk') });
      const tl0 = thenLabel(labs, N.then.lab, 'Target dies', ['by apoptosis; the NK', 'cell leaves intact'], INK.type);
      sc.appear([thenG, tl0], 3.8, 0.5);
    } else {
      const lm = F.label(labs, { x: N.lab.moves[0], y: N.lab.moves[1], anchor: N.lab.moves[2], name: 'Moves on', gloss: ['nothing to grip'], fill: T('nk'), to: [nkX + N.nkR * 0.8, nkY - N.nkR * 0.6] });
      sc.appear(lm.grp, 2.6);
      {
        const [px, py] = tgt.edge(N.lab.mhc[3], 6);
        const lmhc = F.label(labs, { x: N.lab.mhc[0], y: N.lab.mhc[1], anchor: N.lab.mhc[2], name: 'MHC class I', gloss: ['still shown'], fill: INK.type2, to: [px, py], from: N.lab.mhc[4] || null });
        sc.appear(lmhc.grp, 2.8);
      }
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
