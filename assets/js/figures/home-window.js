// home-window · "What's in the window?", the home page's first figure ("How to read this guide",
// layer 2), on the Focus kit (assets/js/focus/).
//
// One body cell, large, with what it is making drawn inside it as chains of amino acids: beads on a thread,
// five beads to a fragment (a peptide), the same five that lie in the groove in the loupe. A fragment is cut from
// each chain's end and drifts out to an MHC class I pin; the pin holds one outside. A loupe on one pin shows the
// molecule itself and the peptide in its groove. The cell, its ten pins, the two routes and the loupe keep their places in all three
// states; only what chain A is made of changes, and so what the pins hold:
//   healthy   both chains are the cell's own: all ten pins hold a self peptide
//   infected  three capsids and a viral chain inside; its peptides take 4 of the 10 pins
//   cancer    a cancer cell (silhouette and nucleus); chain A is the cell's own but for one amino acid, the middle
//             bead of one fragment, vermilion, twice as wide as the grey ones and with air on either side of it; that
//             fragment takes 2 of the 10 pins
// Self peptides are grey in every state and lie flat on their pins; the viral ones are vermilion all through and stand
// up from their pins as a knob; the mutated one is grey with its one changed bead vermilion, and that bead alone
// stands up, large, on the pin as in the loupe. So foreign and self differ in shape and value as well as hue. In the
// loupe the kit's class I molecule holds the same string of beads: self, viral, or the mutant one with its changed bead
// raised.
// The pins stand unevenly round the cell and each leans its own way, as molecules do; the two that a chain feeds stand
// where its route ends.
//
// A switch replays the route in order: the old chain A and its fragments fade, the new chain A is made
// fragment by fragment from the end where it starts, then cut; then the loupe's pin and peptide, then the
// other foreign pins. Capsids fade in or out, and to and from cancer the body cross-fades in place while the
// pins ride to the new outline. One linear clock driven by F.settle runs it (each part eases in its own
// window), so reduced motion and an off-screen figure land on the end state. Hover, tap or keyboard names the
// parts (F.namer). The captions are the figure's own (the home page is hand-written: there is no draft).
import * as F from '../focus/index.js';

const { g, el, fx, INK, ROLE } = F;
const D2R = Math.PI / 180;

// ------------------------------------------------------------------ the three cells
const STATES = {
  healthy: {
    label: 'Healthy',
    caption: 'A healthy cell displays peptides from its own proteins only: “self”. Killer T cells check the display and move on.',
    caps: 'Healthy cell', count: 'All 10 show a self peptide', entity: 'healthy',
    aName: 'Own protein', aGloss: 'made here, cut into peptides',
    pName: 'Self peptide', pGloss: 'a fragment of its own protein',
  },
  infected: {
    label: 'Infected',
    caption: 'A virus-infected cell also displays peptides from viral proteins. To a killer T cell with a matching receptor, they are foreign.',
    caps: 'Infected cell', count: '4 of 10 show a viral peptide', entity: 'healthy',
    aName: 'Viral protein', aGloss: 'made here, cut up too',
    pName: 'Viral peptide', pGloss: 'a fragment of a viral protein',
  },
  cancer: {
    label: 'Cancer',
    caption: 'A cancer cell displays mostly self, plus a few peptides from mutated proteins. Those few are among the clearest targets T cells can find.',
    caps: 'Cancer cell', count: '2 of 10 show a mutated peptide', entity: 'cancer',
    aName: 'Mutated protein', aGloss: 'one peptide carries the change',
    pName: 'Mutated peptide', pGloss: 'one amino acid changed',
  },
};
const KEYS = Object.keys(STATES);

// ------------------------------------------------------------------ layouts (1 unit = 1 px)
// The home column is never 1152 px wide: the stage is 600 to 910 px on desktops and tablets, 428 to
// 599 at viewports 834 to 1179 (where the frame says compact) and 328 to 398 on phones; so three
// layouts, picked by the stage's width (pick, below).
const LAYOUTS = { desktop: { w: 600, h: 400, max: 1.52 }, tablet: { w: 428, h: 396, max: 1.4 }, compact: { w: 328, h: 503, max: 1.3 } };
const pick = ({ width }) => (width >= 600 ? 'desktop' : width >= 428 ? 'tablet' : 'compact');

// Ten MHC class I pins, one in each 36° from pin0, each set off its place by `stray` (degrees; 0 where a route
// ends). Routes: polar control points [deg, share of the cell's
// radius] from the chain's free end to just under the pin it feeds (A: the loupe's pin); n fragments still
// in the chain, then one cut from it. bead: a bead's radius. mut: chain A's changed fragment (cancer).
// virions: [deg, share, turn]. pin: [stalk, peptide size]. hot: the pins that hold a foreign peptide, by
// state, the loupe's first. countWrap: the outcome under the cell's name in two lines. aLabel.at: the
// fragment its leader ends by. A label's wrap: its gloss wrapped at that many characters; pLabel.row: the
// peptide's label level with the peptide, its leader to the peptide's near end. mCard: the molecule's card in lines
// short enough to stand beside the loupe. cellCard: the cell's card in lines that let it stand under the cell, off the
// loupe.
const HOT = { infected: [0, 2, 6, 8], cancer: [0, 6] };
const STRAY = [0, 2, -7, 8, 0, -7, 9, -3, -6, 4];
// how each pin leans (degrees) and how much longer its stalk is than the mean
const POISE = [[0, 1], [6, 1.1], [-7, 0.92], [4, 1.05], [-3, 0.95], [8, 1], [-5, 1.1], [3, 0.9], [-8, 1.06], [5, 0.96]];
const GEO = {
  desktop: {
    cell: [176, 220], r: 122, bead: 3.5, pin: [10, 6.4], pin0: -14, stray: STRAY,
    loupe: { cx: 490, cy: 226, r: 88, s: 13.2, pin: 0 },
    A: { pts: [[-141, 0.7], [-116, 0.72], [-90, 0.72], [-66, 0.73], [-45, 0.77], [-28, 0.85], [-17, 0.95]], n: 3, mut: 1 },
    B: { pts: [[30, 0.72], [54, 0.72], [78, 0.72], [98, 0.74], [113, 0.79], [123, 0.87], [128, 0.95]], n: 2 },
    virions: [[161, 0.62, 8], [188, 0.6, 31], [208, 0.72, 50]], vr: 12,
    hot: HOT,
    caps: [24, 34],
    aLabel: { x: 278, y: 40, anchor: 'start', at: 2 },
    vLabel: { x: 20, y: 104, anchor: 'start', virion: 2 },
    pLabel: { x: 490, y: 102, anchor: 'middle' },
    mLabel: { x: 490, y: 344, anchor: 'middle', gloss: ['holds one peptide, facing out'] },
    cellCard: ['Its ten pins stand for about 100,000 or more,', 'carrying a few thousand different peptides.'],
    arrow: 11,
  },
  tablet: {
    cell: [137, 228], r: 102, bead: 3.1, pin: [9, 5.8], pin0: -14, stray: STRAY,
    loupe: { cx: 346, cy: 240, r: 70, s: 10.6, pin: 0 },
    A: { pts: [[-141, 0.7], [-116, 0.72], [-90, 0.72], [-66, 0.73], [-45, 0.77], [-28, 0.85], [-17, 0.95]], n: 3, mut: 1 },
    B: { pts: [[30, 0.72], [54, 0.72], [78, 0.72], [98, 0.74], [113, 0.79], [123, 0.87], [128, 0.95]], n: 2 },
    virions: [[161, 0.62, 8], [188, 0.6, 31], [208, 0.72, 50]], vr: 10.5,
    hot: HOT,
    caps: [16, 30],
    aLabel: { x: 208, y: 72, anchor: 'start', at: 2 },
    vLabel: { x: 14, y: 112, anchor: 'start', virion: 2 },
    pLabel: { x: 412, y: 138, anchor: 'end' },
    mLabel: { x: 412, y: 342, anchor: 'end', gloss: ['holds one peptide, facing out'] },
    arrow: 9,
  },
  compact: {
    cell: [164, 188], r: 102, bead: 3.2, pin: [9, 6], pin0: -14, stray: [5, -6, 0, 6, 8, -4, 3, -5, 4, 0],
    loupe: { cx: 238, cy: 413, r: 78, s: 11.8, pin: 2 },
    A: { pts: [[196, 0.72], [172, 0.72], [148, 0.72], [124, 0.72], [103, 0.74], [84, 0.79], [69, 0.87], [61, 0.95]], n: 3, mut: 1 },
    B: { pts: [[38, 0.72], [16, 0.72], [-6, 0.72], [-24, 0.74], [-37, 0.79], [-45, 0.87], [-49, 0.95]], n: 2 },
    virions: [[222, 0.62, 8], [250, 0.68, 31], [280, 0.6, 50]], vr: 11,
    hot: { infected: [2, 4, 6, 8], cancer: [2, 6] },
    caps: [14, 26], countWrap: true,
    aLabel: { x: 14, y: 318, anchor: 'start', at: 2, wrap: 21 },
    vLabel: { x: 14, y: 106, anchor: 'start', virion: 0 },
    pLabel: { x: 14, anchor: 'start', wrap: 15, row: true },
    mLabel: { x: 14, y: 457, anchor: 'start', gloss: ['holds one peptide,', 'facing out'] },
    mCard: ['Its groove holds', 'one peptide of 8', 'to 10 amino acids,', 'drawn as five beads.'],
    cellCard: ['Its ten pins stand for', 'about 100,000 or', 'more, carrying a few', 'thousand different', 'peptides.'],
    arrow: 9,
  },
};

// ------------------------------------------------------------------ name cards
// [name, gloss lines, the name's colour], read when a card opens
const hotText = () => (cur === 'healthy' ? ROLE.pep.text : ROLE.hot.text);
const NAMES = {
  cell: () => [cur === 'cancer' ? 'Cancer cell' : cur === 'infected' ? 'Infected body cell' : 'Healthy body cell',
    ['Its ten pins stand for about 100,000', 'or more, carrying a few thousand', 'different peptides.'], F.tone(STATES[cur].entity).text],
  virus: () => ['Virus', ['Inside the cell, it has the cell', 'make viral proteins.'], ROLE.hot.text],
  chainA: () => [STATES[cur].aName, cur === 'cancer' ? ['A protein the cell is making, cut into', 'peptides; one carries the change.']
    : cur === 'infected' ? ['Made by the cell from the virus’s', 'genes, then cut into peptides.'] : ['A protein the cell is making,', 'cut into peptides.'], hotText()],
  chainB: () => ['Own protein', ['One of the cell’s own proteins,', 'cut into peptides too.'], ROLE.pep.text],
  pieces: () => ['Peptide', ['A fragment of the protein. A few are', 'loaded onto MHC class I inside, then', 'carried out; most are recycled.'], INK.type],
  pin: () => ['MHC class I', ['Holds one peptide at the surface,', 'facing out.'], ROLE.self.text],
  peptide: () => [STATES[cur].pName, cur === 'cancer' ? ['A fragment of a mutated protein:', 'one amino acid differs from self.']
    : cur === 'infected' ? ['A fragment of a viral protein,', 'made and cut up in the cell.'] : ['A fragment of one of the cell’s', 'own proteins.'], hotText()],
  mhc: () => ['MHC class I', ['Its groove holds one peptide of 8 to 10', 'amino acids, drawn as five beads.'], ROLE.self.text],
};
let cur = 'healthy', prev = 'healthy';

// ------------------------------------------------------------------ local parts
/**
 * The body cell's outline as its neighbours have left it, for healthyCell's `flat`: a polygon of unequal sides, its
 * corners [deg, share of r] rounded off, given by its tangents every 10 degrees. (The same in home-big-idea.js.)
 */
const SOFT = 0.5;   // the corners' radius, a share of r
const softSides = (r, corners) => Array.from({ length: 36 }, (_, i) => ({ ang: 10 * i, d: r * (SOFT + (1 - SOFT) * Math.max(...corners.map(([deg, k]) => k * Math.cos((10 * i - deg) * D2R)))) }));
const CORNERS = [[-134, 1.06], [-66, 1.02], [-12, 1.1], [48, 1.04], [112, 1.1], [172, 1.04]];
/** a leader's end on the rim of a disc (x, y, rad), seen from the label: a function of its box */
const rimOf = (x, y, rad) => (box) => { const f = F.leaderFrom(box, [x, y]), d = Math.hypot(x - f[0], y - f[1]) || 1, k = rad / d; return [x + (f[0] - x) * k, y + (f[1] - y) * k]; };
/** an MHC class I pin that holds a mutated peptide: the self pin's grey lid, its changed bead standing on the middle of it */
function neoPin(p, o) {
  const pin = F.mhcPin(p, { ...o, role: 'pep' }), set = F.roleSet('hot'), rad = 0.82 * o.r, [x, y] = F.polar(o.x, o.y, o.len + 1.92 * o.r, o.ang);
  F.solid(p, F.circleD(x, y, rad), { lit: set.base, sh: F.mix(set.base, set.deep, 0.6), ink: F.PEN }, { size: 2 * rad, line: true, lw: 1.1 });
  return pin;
}
/** a chain's thread, between two fragments of one kind */
const threadOf = (role, emph) => { const c = F.quiet(F.roleSet(role), emph); return F.mix(c.deep, c.core, 0.4); };
const FRAG = 5, MID = (FRAG - 1) / 2;   // beads in a fragment, and its middle one
const BIG = 1.95, AIR = 1.5;            // the changed bead's radius, and how much further from it its neighbours stand than from one another (in a bead's radius)
/** a fragment about c (its middle bead), along deg, bent a little: [[x, y], …]; air: how much further the others stand from the middle one */
const bent = ([x, y], deg, pitch, lean, air = 0) => Array.from({ length: FRAG }, (_, i) => { const u = i - MID, q = F.polar(x, y, u * pitch * 0.97 + Math.sign(u) * air, deg); return F.polar(q[0], q[1], lean * ((u / MID) ** 2 - 0.45) + (i % 2 ? 0.25 : -0.25) * lean, deg + 90); });

// ------------------------------------------------------------------ a linear clock for F.settle
// The route replays at an even pace, so the clock is linear (each part eases inside its own window);
// it has a Spring's interface, so F.settle drives it on ctx.loop and snaps it under reduced motion.
class Ramp {
  constructor(sec) { this.x = 1; this.t = 1; this.v = 0; this.rate = 1 / sec; }
  to(t) { this.t = t; return this; }
  snap(x = this.t) { this.x = this.t = x; return this; }
  step(dt) { const d = this.t - this.x; this.x += Math.sign(d) * Math.min(Math.abs(d), this.rate * dt); }
  settled() { return this.x === this.t; }
}
const REPLAY = 2.1;   // seconds, the whole route

// the windows of the replay (0..1 of the clock)
const W = {
  body: [0, 0.3],                    // pins riding to the new outline
  // the bodies cross-fade in place: the incoming one fades in on top while the outgoing one, under
  // it, holds, then leaves (so the plate never shows through where the two overlap)
  bodyIn: [0, 0.22], bodyOut: [0.12, 0.3],
  virus: [0.02, 0.24],
  part: (i) => [0.12 + i * 0.1, 0.23 + i * 0.1],   // the new chain A, made from the end where it starts
  piece: (j) => [0.47 + j * 0.06, 0.6 + j * 0.06],   // then cut
  loupe: [0.6, 0.72],
  pin: (k) => [0.72 + k * 0.06, 0.82 + k * 0.06],
  out: [0, 0.12],                    // the old chain A, its pieces and the labels leaving
  labelIn: [0.12, 0.3],
  aLabelIn: [0.38, 0.54],            // chain A's label, once the chain is made
  pLabelIn: [0.62, 0.76],
  countIn: [0.82, 0.98],
};

export default async function mount(fig, ctx) {
  cur = prev = 'healthy';
  let V = null;   // what draw() made for the current layout
  let pendingSync = false;   // names.sync() once the replay comes to rest

  const capP = ctx.h('p', { class: 'demo-window__caption' });
  ctx.caption.append(capP);
  const setCaption = () => { capP.textContent = STATES[cur].caption; };

  // the clock and the state each part eases from
  const springs = { p: new Ramp(REPLAY) };
  const S = F.settle(ctx, springs, (v) => { if (V) render(v.p); });

  // while the loupe's peptide is named, its card stands where its label was
  const names = F.namer(ctx, {
    order: ['cell', 'chainA', 'pieces', 'pin', 'peptide', 'mhc', 'virus', 'chainB'],
    // the molecule's card stands where its own label was, clear of the cell and of the peptide's label: below the
    // loupe, or on a phone beside it. The peptide's stands above the loupe, clear of the cell and of the molecule
    keepOut: (rec) => V?.keep[rec.kind] || [],
    onChange: (rec) => { if (V) { cover(rec); render(springs.p.x); } },
  });

  await F.focusStage(ctx, { layouts: LAYOUTS, pick, names, svg: { interactive: true, label: 'A body cell and what it displays on MHC class I' }, draw });

  // ---------------------------------------------------------------- drawing
  function draw(root, L) {
    const G = GEO[L.name], [cx, cy] = G.cell, r = G.r, br = G.bead, [pinLen, pinR] = G.pin;
    const P = (deg, k) => [cx + Math.cos(deg * D2R) * k * r, cy + Math.sin(deg * D2R) * k * r];
    const fades = [];   // { node, on(state) → 0..1, w: [a, b] | (dir) → [a, b], a, cover }
    const fade = (node, on, w) => { fades.push({ node, on, w, cover: false, a: on(cur), from: on(cur), to: on(cur) }); return node; };
    // a named entity: its card reads NAMES[kind] when it opens; the name's colour follows the state
    const named = [];
    const nameIt = (node, kind, o = {}) => { node.setAttribute('data-hit', kind); const rec = names.add(node, { kind, name: () => NAMES[kind]()[0], gloss: () => NAMES[kind]()[1], fill: NAMES[kind]()[2], ...o }); named.push(rec); return rec; };

    // ---- the two bodies: the healthy body cell and the cancer cell, each without its mitochondria (nothing
    // is in here but what the figure is about)
    const cellG = g(root, { class: 'hw-cell' });
    const hcG = g(cellG), ccG = g(cellG);
    const hc = F.healthyCell(hcG, { x: cx, y: cy, r: r * 1.05, sides: 16, seed: 4, flat: softSides(r, CORNERS) });
    F.lift(hc, -0.025, 1.7);
    const cc = F.cancerCell(ccG, { x: cx, y: cy, r: r * 0.97, seed: 20 });
    for (const m of cellG.querySelectorAll('.fk-mito')) m.remove();
    const bodyW = (dir) => (dir > 0 ? W.bodyIn : W.bodyOut);
    fade(hcG, (s) => (s === 'cancer' ? 0 : 1), bodyW);
    fade(ccG, (s) => (s === 'cancer' ? 1 : 0), bodyW);
    const pairs = [[hcG, ccG]];
    for (const bg of [hcG, ccG]) nameIt(bg, 'cell', { at: () => [cx, cy, r * 1.05], ...(G.cellCard ? { gloss: G.cellCard } : {}) });

    // ---- inside: capsids (infected), then the chains and their pieces
    const inside = g(cellG, { class: 'hw-inside' });
    const virG = g(inside);
    const virPts = G.virions.map(([d, k]) => P(d, k));
    virPts.forEach(([x, y], i) => F.capsid(virG, { x, y, r: G.vr, ang: G.virions[i][2] }));
    fade(virG, (s) => (s === 'infected' ? 1 : 0), W.virus);
    nameIt(virG, 'virus');

    // A chain of n fragments along its route from the free end, then the one cut from it, turned a little as
    // it drifts out. Chain A is one chain per state: the cell's own, the virus's or the mutated one. A
    // switch fades the old chain and its cut fragment out; the new one is then made fragment by fragment
    // from the end where it starts, and cut: nothing converts in place. Chain B is the cell's own in every
    // state, and context.
    const pitch = br * 2.3, frag = pitch * FRAG;
    const isHot = (route, s, i, piece = false) => route === 'A' && (s === 'infected' || (s === 'cancer' && (piece || i === G.A.mut)));
    function chain(R, route) {
      const c = F.spline(R.pts.map(([d, k]) => P(d, k))), at = (d) => { const q = c.at(Math.min(1, Math.max(0, d) / c.len)); return d < 0 ? [...F.polar(q[0], q[1], d, q[2]), q[2]] : q; };   // (before its start, straight on)
      const wave = (i, more = 0) => { const [x, y, deg] = at(pitch * (i + 0.5) + more); return F.polar(x, y, br * 0.95 * Math.sin(i * 1.15 + 0.6), deg + 90); };
      const beads = Array.from({ length: R.n * FRAG }, (_, i) => wave(i));
      // (the mutated chain: the same, opened both ways round its changed bead)
      const hotAt = (R.mut ?? 0) * FRAG + MID, opened = beads.map((_, i) => wave(i, Math.sign(i - hotAt) * AIR * br));
      const grp = g(inside, { class: `hw-chain hw-chain-${route}` }), piecesG = g(inside, { class: 'hw-pieces' });
      const end = R.n * frag, rest = c.len - end, out = R.pts[0][0] < R.pts[1][0] ? -90 : 90;   // the side of the route the membrane is on
      const cut = [0.5].map((k) => { const [x, y, deg] = at(end + rest * k); return [...F.polar(x, y, br * 1.3, deg - out), deg]; });
      const B0 = route === 'B', links = g(grp);   // the thread from fragment to fragment, under the beads
      for (const v of B0 ? [null] : KEYS) {
        const emph = B0 ? 'context' : 'subject', on = v ? (s) => (s === v ? 1 : 0) : null;
        // a viral chain is foreign all through; in the mutated one a single amino acid is, the middle bead of its fragment
        const role = () => (v === 'infected' ? 'hot' : 'pep');
        const marks = (i, piece) => (v === 'cancer' && isHot(route, v, i, piece) ? [{ i: MID, role: 'hot', r: BIG }] : []), all = v === 'cancer' ? opened : beads;
        for (let i = 0; i < R.n; i++) {
          const q = g(grp), r0 = role(), pts = all.slice(i * FRAG, (i + 1) * FRAG);
          if (i) { const [ax, ay] = all[i * FRAG - 1], [bx, by] = pts[0], ln = el('line', { x1: fx(ax), y1: fx(ay), x2: fx(bx), y2: fx(by), stroke: threadOf(r0, emph), 'stroke-width': fx(Math.max(1.2, br * 0.5)) }, links); if (on) fade(ln, on, (dir) => (dir > 0 ? W.part(i) : W.out)); }
          F.beadChain(q, { pts, r: br, role: r0, marks: marks(i), emph });
          if (on) fade(q, on, (dir) => (dir > 0 ? W.part(i) : W.out));
        }
        cut.forEach(([x, y, deg], j) => {
          const q = g(piecesG);
          F.beadChain(q, { pts: bent([x, y], deg - Math.sign(out) * 5, pitch, br * 0.8, v === 'cancer' ? AIR * br : 0), r: br, role: role(), marks: marks(j, true), emph });
          if (on) fade(q, on, (dir) => (dir > 0 ? W.piece(j) : W.out));
        });
      }
      // the way out, beside the cut fragment, to the membrane
      const d0 = end + rest * 0.12, d1 = c.len - br - 6;   // short of the outline of either cell
      const ap = Array.from({ length: 14 }, (_, k) => { const [x, y, deg] = at(d0 + ((d1 - d0) * k) / 13); return F.polar(x, y, G.arrow * (1 - 0.65 * (k / 13) ** 2), deg + out); });
      F.arrow(g(inside, { class: 'hw-route' }), ap, { head: 6, w: 1.5, color: INK.type2 });
      return { grp, beads, hot: opened[hotAt], piecesG };
    }
    const cA = chain(G.A, 'A'), cB = chain(G.B, 'B');
    nameIt(cA.grp, 'chainA', { pad: 6 });
    nameIt(cB.grp, 'chainB', { pad: 6 });
    nameIt(cA.piecesG, 'pieces', { pad: 6 });
    nameIt(cB.piecesG, 'pieces', { pad: 6 });

    // ---- the display: ten MHC class I pins, each holding one peptide; they ride between the outlines
    const pinsG = g(cellG, { class: 'hw-pins' });
    const hotOrder = (s) => G.hot[s] || [], everHot = new Set(Object.values(G.hot).flat());
    const pins = Array.from({ length: 10 }, (_, i) => {
      const deg = G.pin0 + i * 36 + G.stray[i], [turn, tall] = i === G.loupe.pin ? POISE[0] : POISE[i];
      const [hx, hy, ha] = hc.edge(deg, 0), [kx, ky, ka] = cc.edge(deg, 0);
      const pg = g(pinsG), at = { x: hx, y: hy, ang: ha + turn, len: pinLen * tall, r: pinR };
      // the loupe's pin turns with the loupe; the others after it, in the order the state lists them
      const k = (s) => hotOrder(s).indexOf(i);
      const w = (dir) => (i === G.loupe.pin ? W.loupe : W.pin(Math.max(0, k(dir > 0 ? cur : prev) - 1)));
      const selfG = g(pg), self = F.mhcPin(selfG, { ...at, role: 'pep' });
      if (everHot.has(i)) {
        for (const v of Object.keys(G.hot)) if (k(v) >= 0) {
          const q = g(pg);
          if (v === 'cancer') neoPin(q, at); else F.mhcPin(q, { ...at, role: 'hot' });
          fade(q, (s) => (s === v ? 1 : 0), w);
        }
        fade(selfG, (s) => (k(s) >= 0 ? 0 : 1), (dir) => w(-dir));
      }
      let da = ka - ha; da -= Math.round(da / 360) * 360;
      nameIt(pg, 'pin', { pad: 3 });
      return { pg, foot: [hx, hy], to: [kx - hx, ky - hy], da, head: self.head, i };
    });
    const pinAt = (pin, m) => {
      const a = pin.da * m * D2R, [fxh, fyh] = pin.foot, [hx, hy] = pin.head;
      const rx = fxh + (hx - fxh) * Math.cos(a) - (hy - fyh) * Math.sin(a), ry = fyh + (hx - fxh) * Math.sin(a) + (hy - fyh) * Math.cos(a);
      return [rx + pin.to[0] * m, ry + pin.to[1] * m];
    };

    // ---- the loupe: one MHC class I molecule and the piece in its groove
    const LP = G.loupe, lpPin = pins[LP.pin], srcR = pinR * 2.55;
    const lp = F.loupe(root, { cx: LP.cx, cy: LP.cy, r: LP.r, from: { x: lpPin.head[0], y: lpPin.head[1], r: srcR }, k: 1, layout: L.name });
    const s = LP.s, I = lp.inner, R = lp.R, th = F.SYN.th * s, yF = R * 0.62, yM = yF + th / 2;
    const mgs = [];
    for (const ent of ['healthy', 'cancer']) {
      const mg = g(I);
      mgs.push(mg);
      el('rect', { x: -R, y: yM, width: 2 * R, height: R, fill: F.tone(ent).wash }, mg);
      F.membrane(mg, -R, R, yM, th, F.membraneTone(ent, 'context'), { level: 'bands' });
      fade(mg, (st) => ((st === 'cancer') === (ent === 'cancer') ? 1 : 0), bodyW);
    }
    pairs.push(mgs);
    const mw = g(I, { class: 'hw-mhc' });
    const m = F.mhc1(mw, { x: 0, y: yF, s, dir: -1, peptide: 'self', labels: false });
    // one peptide per state in the same groove, under what shows of the near helix: the cell's own, a viral one, the
    // mutant one with its changed side chain raised. tops: where each stands highest
    const pepOf = (peptide) => { const q = F.mhc1(mw, { x: 0, y: yF, s, dir: -1, peptide, labels: false }); m.front.before(q.pep); q.grp.remove(); return [q.pep, q.at.top, q.at.peptide[4]]; };
    const [viralG, viralTop] = pepOf('foreign'), [mutG, mutTop, mutAt] = pepOf('neo'), selfPepG = m.pep;
    // (its changed bead, larger than the kit has it: standing where that one stands, as the pins' does)
    const r0 = mutAt[1] - mutTop[1], rHot = 1.38 * r0, hotC = [mutAt[0], mutAt[1] + r0 - rHot], tops = { healthy: m.at.top, infected: viralTop, cancer: [hotC[0], hotC[1] - rHot - 0.35 * s] };
    const hotG = g(null);
    m.front.before(hotG);
    F.beadChain(hotG, { pts: [hotC], r: rHot, role: 'hot', thread: false });
    fade(selfPepG, (st) => (st === 'healthy' ? 1 : 0), W.loupe);
    fade(viralG, (st) => (st === 'infected' ? 1 : 0), W.loupe);
    for (const q of [mutG, hotG]) fade(q, (st) => (st === 'cancer' ? 1 : 0), W.loupe);
    // the peptide label's leader ends on it: at its crown, or (a label level with it, on a phone) at its near end; the
    // mutated one's on the changed bead's rim
    const P9 = m.at.peptide, pepEnd = (k) => (k === 'cancer' ? lp.map(hotC[0] - 0.88 * rHot, hotC[1]) : lp.map(P9[0][0] - 0.2 * s, P9[0][1]));
    // the molecule as an entity to name: an unseen box over what the lens shows of it, its ring round the lens, which
    // shows nothing else; and the peptide, over that
    nameIt(el('rect', { x: fx(LP.cx - 0.5 * R), y: fx(LP.cy - 0.64 * R), width: fx(R), height: fx(1.32 * R), fill: 'none', 'pointer-events': 'all' }, lp.labels), 'mhc', { pad: 0, at: () => [LP.cx, LP.cy, LP.r - 1], ...(G.mCard ? { gloss: G.mCard } : {}) });
    const pepBox = (() => {
      const [a, b] = [lp.map(...P9[0]), lp.map(...P9[8])], u = 0.7 * s;
      const box = el('rect', { x: fx(a[0] - u - 2), width: fx(b[0] - a[0] + 2 * u + 4), fill: 'none', 'pointer-events': 'all' }, lp.labels);
      const rec = nameIt(box, 'peptide');
      // as high as what stands in the groove, for the changed bead stands above the rest (the namer keeps the box of a
      // lone shape as it first was, so it is told the new one)
      const fit = () => {
        const hot = cur === 'cancer', y1 = a[1] + u + (hot ? 1 : 3), y0 = hot ? lp.map(hotC[0], hotC[1] - rHot)[1] : a[1] - u - 3;
        box.setAttribute('y', fx(y0)); box.setAttribute('height', fx(y1 - y0));
        rec.box = { x: a[0] - u - 2, y: y0, width: b[0] - a[0] + 2 * u + 4, height: y1 - y0 };
      };
      fit();
      return { fit };
    })();

    // ---- words: the cell's name and the outcome, per state
    const words = g(root, { class: 'hw-words' }), heading = [];
    for (const k of KEYS) {
      const t = F.tone(STATES[k].entity, 'subject');
      const name = F.caps(words, G.caps[0], G.caps[1], STATES[k].caps, { fill: t.text });
      fade(name, (st) => (st === k ? 1 : 0), (dir) => (dir > 0 ? W.labelIn : W.out));
      // on a phone the outcome takes two lines, clear of the stage's tags
      const n = STATES[k].count, cnt = G.countWrap ? F.lines(words, G.caps[0], G.caps[1] + 20, n.replace(' show ', ' show\n').split('\n'), 'fk-name', { lh: 18, fill: INK.type })
        : F.text(words, G.caps[0], G.caps[1] + 20, n, 'fk-name', { fill: INK.type });
      heading.push(name, cnt);
      fade(cnt, (st) => (st === k ? 1 : 0), (dir) => (dir > 0 ? W.countIn : W.out));
    }
    // chain A, per state: its leader ends by a fragment (in the cancer cell, the changed one)
    for (const k of KEYS) {
      const { at: ai, wrap: aw, ...aL } = G.aLabel, [ax, ay] = k === 'cancer' ? cA.hot : cA.beads[ai * FRAG + MID];
      const lb = F.label(words, { ...aL, name: STATES[k].aName, gloss: aw ? F.wrap(STATES[k].aGloss, aw) : STATES[k].aGloss, fill: k === 'healthy' ? ROLE.pep.text : ROLE.hot.text, to: rimOf(ax, ay, br * (k === 'cancer' ? BIG : 1) + 3) });
      fade(lb.grp, (st) => (st === k ? 1 : 0), (dir) => (dir > 0 ? W.aLabelIn : W.out));
    }
    // the capsids (chain B, the cell's own in every state, is not labelled: chain A introduces own
    // protein in the healthy cell, and its card names it)
    if (G.vLabel) {
      const { virion: vi, ...vL } = G.vLabel;
      const [vx, vy] = virPts[vi];
      const lb = F.label(words, { ...vL, name: 'Virus', fill: ROLE.hot.text, to: rimOf(vx, vy, G.vr + 2) });
      fade(lb.grp, (st) => (st === 'infected' ? 1 : 0), (dir) => (dir > 0 ? W.labelIn : W.out));
    }
    // the loupe's labels: the peptide's, per state, and the molecule's. keep: what a card stays clear of, by what it names
    // (the chain's and its fragment's: the cell's name and count; the cell's: those, its own middle and the loupe)
    const body = [cx - r, cy - r, 2 * r, 2 * r], mid = [cx - 0.8 * r, cy - 0.8 * r, 1.6 * r, 1.6 * r], lens = [LP.cx - LP.r - 2, LP.cy - LP.r, 2 * LP.r + 4, 2 * LP.r];
    const keep = { cell: [...heading, mid, lens], chainA: heading, pieces: heading, mhc: [body], peptide: G.pLabel.row ? [] : [body, [LP.cx - LP.r, LP.cy, 2 * LP.r, LP.r]] };
    for (const k of KEYS) {
      const PL = G.pLabel, gl = PL.wrap ? F.wrap(STATES[k].pGloss, PL.wrap) : [STATES[k].pGloss];
      const lb = F.label(lp.labels, { x: PL.x, y: PL.row ? pepEnd(k)[1] + 5 : PL.y, anchor: PL.anchor, name: STATES[k].pName, gloss: gl, fill: k === 'healthy' ? ROLE.pep.text : ROLE.hot.text, to: PL.row ? pepEnd(k) : lp.map(tops[k][0], tops[k][1] + 0.15 * s) });
      fade(lb.grp, (st) => (st === k ? 1 : 0), (dir) => (dir > 0 ? W.pLabelIn : W.out));
      fades[fades.length - 1].peptide = true;
      if (!PL.row) keep.mhc.push(lb.box);
    }
    fade(F.label(lp.labels, { x: G.mLabel.x, y: G.mLabel.y, anchor: G.mLabel.anchor, name: 'MHC class I', gloss: G.mLabel.gloss, fill: ROLE.self.text, to: lp.map(m.at.a3Side[0] + 0.2 * s, m.at.a3Side[1]) }).grp, () => 1, W.out);

    V = { keep, pepBox, fades, named, pairs, pins, pinAt, lpPin, source: lp.source, root, morph: { from: cur === 'cancer' ? 1 : 0, to: cur === 'cancer' ? 1 : 0, m: cur === 'cancer' ? 1 : 0 } };
    render(springs.p.x);
  }

  // the loupe's peptide label steps back while the peptide is named: its card stands where the label was
  function cover(rec) { for (const f of V.fades) f.cover = !!f.peptide && rec?.kind === 'peptide'; }

  // ---------------------------------------------------------------- rendering the clock
  const winOf = (f, dir) => (typeof f.w === 'function' ? f.w(dir) : f.w);
  function render(p) {
    if (!V) return;
    for (const f of V.fades) {
      if (f.from === f.to) f.a = f.to;
      else { const [a, b] = winOf(f, f.to > f.from ? 1 : -1); f.a = f.from + (f.to - f.from) * F.smooth(F.seg(p, a, b)); }
      F.setAlpha(f.node, f.cover ? 0 : f.a);
    }
    // the body's outline: pins ride to it, and the loupe's source ring with its pin
    const M = V.morph;
    M.m = M.from + (M.to - M.from) * F.EASE.move(F.seg(p, W.body[0], W.body[1]));
    for (const pin of V.pins) {
      const a = pin.da * M.m, [x, y] = pin.foot;
      pin.pg.setAttribute('transform', M.m ? `translate(${fx(pin.to[0] * M.m)},${fx(pin.to[1] * M.m)}) rotate(${fx(a)},${fx(x)},${fx(y)})` : '');
    }
    const [x, y] = V.pinAt(V.lpPin, M.m);
    V.source.set({ x, y });
    // the keyboard stops follow what is shown once the replay comes to rest
    if (p >= 1 && pendingSync) { pendingSync = false; names.sync(); }
  }

  // ---------------------------------------------------------------- state changes
  function go(next) {
    if (next === cur) return;
    prev = cur;
    cur = next;
    setCaption();
    names.hide();
    if (V) {
      for (const rec of V.named) rec.fill = NAMES[rec.kind]()[2];
      V.pepBox.fit();
      for (const f of V.fades) { f.from = f.a; f.to = f.on(cur); }
      // the incoming body (and the loupe's membrane) goes on top of the outgoing one
      for (const [h, c] of V.pairs) { const inc = cur === 'cancer' ? c : h, out = inc === c ? h : c; if (inc.previousElementSibling !== out) out.after(inc); }
      V.morph.from = V.morph.m; V.morph.to = cur === 'cancer' ? 1 : 0;
    }
    pendingSync = true;
    springs.p.snap(0);
    if (ctx.reducedMotion || !ctx.visible || document.hidden) { springs.p.snap(1); S.snap(); }
    else S.to('p', 1);
    const n = { healthy: 'all ten MHC class I molecules show a self peptide', infected: 'four of ten MHC class I molecules show a viral peptide', cancer: 'two of ten MHC class I molecules show a mutated peptide' }[cur];
    ctx.announce(`${STATES[cur].label}: ${n}. ${STATES[cur].caption}`);
  }

  // ---------------------------------------------------------------- controls
  ctx.tag('Illustrative');
  ctx.tag('Not to scale');
  ctx.ui.segmented({
    label: 'Cell', value: cur,
    options: KEYS.map((k) => ({ value: k, label: STATES[k].label })),
    onChange: (v) => go(v),
  });
  setCaption();

  return {
    destroy() {
      S.loop?.pause?.();
      names.hide();
    },
  };
}
