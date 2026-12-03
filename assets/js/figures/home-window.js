// home-window · "What's in the window?", the home page's first figure ("How to read this guide",
// layer 2), on the Focus kit (assets/js/focus/).
//
// One body cell, large, with what it is making drawn inside it as chains of beads: a protein, each
// bead one fragment of it (a peptide). Each chain's cut end breaks into single peptides on their way to
// an MHC class I pin, which holds one outside. A loupe on one pin shows the molecule and the peptide
// in its groove. The cell, its ten pins, the two routes and the loupe keep their places in all
// three states; only what chain A is made of changes, and so what the pins hold:
//   healthy   both chains are the cell's own: all ten pins hold a self piece
//   infected  three capsids and a viral chain inside; its pieces take 4 of the 10 pins
//   cancer    a cancer cell (silhouette and nucleus); one piece of chain A carries the change, and
//             it takes 2 of the 10 pins
// Self pieces look the same in every state (the self-peptide role at context emphasis) and foreign
// ones take the hot role at full strength, so a foreign piece differs in value as well as hue
// (FIGURE-AUDIT §4 rule 3), and is square where a self piece is round, as on the cover: in the chains,
// on its way out and on the pins. A unit of a chain follows the chain: turned to it, on its line,
// evenly spaced with a clear gap and no backbone drawn to it, so a viral chain reads as units; a
// fragment on its own (on its way out, on a pin) is upright on the page (§6, Signs). A pin holding a
// foreign piece shows the square alone: its self bead leaves as the square comes. In the loupe the
// peptide in the groove is nine separate units in every state, drawn as the chains in the cell: round
// for the cell's own (opaque, in the colour a self piece shows in the cell), red squares for a viral
// peptide, and for the mutated one round units with the changed one a red square in line; each unit
// outlined so it reads against the helix behind it.
//
// A switch replays the route in order: the old chain A and its pieces fade, the new chain A is made
// bead by bead from the end where it starts, then cut into its pieces; then the loupe's pin and
// peptide, then the other foreign pins. Capsids fade in or out, and to and from cancer the body
// cross-fades in place while the pins ride to the new outline. One linear
// clock driven by F.settle runs it (each part eases in its own window), so reduced motion and an
// off-screen figure land on the end state. Hover, tap or keyboard names the parts (F.namer).
// The captions are the figure's own (the home page is hand-written: there is no draft).
import * as F from '../focus/index.js';

const { g, el, fx, INK, ROLE } = F;
const SELF_O = F.EMPH.context;   // self pieces, in every state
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

// Ten MHC class I pins, every 36° from pin0. Routes: polar control points [deg, share of the cell's
// radius] from the chain's free end to just under the pin it feeds (A: the loupe's pin); n beads, then
// two cut pieces. mut: chain A's changed bead (cancer). hot: the pins that hold a foreign piece, by
// state, the loupe's first. countWrap: the outcome under the cell's name in two lines. A label's
// wrap: its gloss wrapped at that many characters; pLabel.row: the peptide's label level with the
// peptide, its leader to the row's first unit.
const GEO = {
  desktop: {
    cell: [178, 212], r: 118, bead: 5, pin: 13, pin0: -14,
    loupe: { cx: 492, cy: 222, r: 84, s: 11.4, pin: 0 },
    A: { pts: [[-130, 0.68], [-106, 0.68], [-82, 0.68], [-60, 0.7], [-42, 0.75], [-27, 0.84], [-17, 0.94]], n: 9, mut: 7 },
    B: { pts: [[36, 0.68], [60, 0.68], [84, 0.69], [102, 0.72], [115, 0.78], [124, 0.86], [129, 0.94]], n: 9 },
    virions: [[160, 0.6], [189, 0.58], [218, 0.6]], vr: 11,
    hot: { infected: [0, 2, 6, 8], cancer: [0, 6] },
    caps: [24, 34],
    aLabel: { x: 262, y: 40, anchor: 'start', bead: 8 },
    vLabel: { x: 22, y: 108, anchor: 'start', virion: 2 },
    pLabel: { x: 492, y: 104, anchor: 'middle' },
    mLabel: { x: 492, y: 336, anchor: 'middle', gloss: ['holds one peptide, facing out'] },
    arrow: 7.5,
  },
  tablet: {
    cell: [138, 222], r: 100, bead: 4.6, pin: 12, pin0: -14,
    loupe: { cx: 346, cy: 236, r: 68, s: 9.4, pin: 0 },
    A: { pts: [[-130, 0.68], [-106, 0.68], [-82, 0.68], [-60, 0.7], [-42, 0.75], [-27, 0.84], [-17, 0.94]], n: 9, mut: 7 },
    B: { pts: [[36, 0.68], [60, 0.68], [84, 0.69], [102, 0.72], [115, 0.78], [124, 0.86], [129, 0.94]], n: 9 },
    virions: [[160, 0.6], [189, 0.58], [218, 0.6]], vr: 10,
    hot: { infected: [0, 2, 6, 8], cancer: [0, 6] },
    caps: [16, 30],
    aLabel: { x: 194, y: 72, anchor: 'start', bead: 8 },
    vLabel: { x: 14, y: 112, anchor: 'start', virion: 2 },
    pLabel: { x: 412, y: 138, anchor: 'end' },
    mLabel: { x: 412, y: 336, anchor: 'end', gloss: ['holds one peptide, facing out'] },
    arrow: 7,
  },
  compact: {
    cell: [164, 186], r: 100, bead: 4.6, pin: 12, pin0: -14,
    loupe: { cx: 238, cy: 413, r: 76, s: 10.6, pin: 2 },
    A: { pts: [[182, 0.66], [160, 0.64], [138, 0.64], [116, 0.65], [97, 0.68], [81, 0.74], [68, 0.84], [61, 0.94]], n: 9, mut: 7 },
    B: { pts: [[38, 0.66], [16, 0.64], [-6, 0.64], [-26, 0.67], [-38, 0.74], [-45, 0.84], [-49, 0.94]], n: 7 },
    virions: [[216, 0.6], [246, 0.6], [276, 0.58]], vr: 10,
    hot: { infected: [2, 4, 6, 8], cancer: [2, 6] },
    caps: [14, 26], countWrap: true,
    aLabel: { x: 14, y: 316, anchor: 'start', bead: 6, wrap: 21 },
    vLabel: { x: 14, y: 106, anchor: 'start', virion: 0 },
    pLabel: { x: 14, anchor: 'start', wrap: 15, row: true },
    mLabel: { x: 14, y: 440, anchor: 'start', gloss: ['holds one peptide,', 'facing out'] },
    arrow: 7,
  },
};

// The loupe's peptide: nine units in a row along the groove, SPAN groove units either side of its
// middle, GAP apart (in the same units); MUT is the mutated peptide's changed unit.
const SPAN = 2.9, GAP = 0.18, MUT = 4;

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
  pieces: () => ['Peptides', ['Fragments of the protein. A few are', 'loaded onto MHC class I inside, then', 'carried out; most are recycled.'], INK.type],
  pin: () => ['MHC class I', ['Holds one peptide at the surface,', 'facing out.'], ROLE.self.text],
  peptide: () => [STATES[cur].pName, cur === 'cancer' ? ['A fragment of a mutated protein:', 'one amino acid differs from self.']
    : cur === 'infected' ? ['A fragment of a viral protein,', 'made and cut up in the cell.'] : ['A fragment of one of the cell’s', 'own proteins.'], hotText()],
  mhc: () => ['MHC class I', ['Its groove holds one peptide of', '8 to 10 amino acids.'], ROLE.self.text],
};
let cur = 'healthy', prev = 'healthy';

// ------------------------------------------------------------------ local parts (kit requests)
/** a kit colour moved dL in OKLab lightness, its chroma times c (as F.lift does to a whole cell) */
const shade = (hex, dL, c = 1) => { const [L, a, b] = F.oklab(hex); return F.fromOklab([Math.min(0.97, L + dL), a * c, b * c]); };
/** a leader's end on the rim of a disc (x, y, rad), seen from the label: a function of its box */
const rimOf = (x, y, rad) => (box) => { const f = F.leaderFrom(box, [x, y]), d = Math.hypot(x - f[0], y - f[1]) || 1, k = rad / d; return [x + (f[0] - x) * k, y + (f[1] - y) * k]; };
/** points at a fixed pitch along a spline c (F.spline) from arc length d0 → [[x, y, deg], …] */
const along = (c, d0, pitch, n) => Array.from({ length: n }, (_, i) => c.at(Math.min(1, (d0 + i * pitch) / c.len)));

// a virion inside a cell: a small vermilion capsid. Copied unchanged from the kit's cells.js, where it
// is private (kit request: export it as virion()).
function virion(p, x, y, r, emph) {
  const d = F.polyD(Array.from({ length: 6 }, (_, i) => F.polar(x, y, r, i * 60 + 30)), true);
  F.solid(p, d, emph === 'faint' ? { lit: F.mix(ROLE.virus.lit, INK.plate, 0.55), sh: F.mix(ROLE.virus.sh, INK.plate, 0.55) } : 'virus', { size: 2 * r, e: Math.max(0.9, r * 0.3) });
}

// the loupe's self peptide: the colour a self piece shows in the cell (the self-peptide role at context
// over the plate), made opaque, with the role's outline
const LOUPE_SELF = { lit: F.mix(ROLE.pep.lit, INK.plate, 1 - SELF_O), sh: F.mix(ROLE.pep.sh, INK.plate, 1 - SELF_O), line: ROLE.pep.line };

/** one unit of the loupe's peptide at (x, y), u its radius: a disc in tone, or ('hot') an upright
 *  square of the same weight, outlined so it reads against the helix behind it (kit request: an
 *  outlined, spaced option for peptide(), whose beads overlap on a backbone) → its group */
function unit(p, x, y, u, tone, lw) {
  const sq = tone === 'hot', side = SQ * u;
  return F.solid(p, sq ? F.rrect(x, y, side, side, 0) : F.circleD(x, y, u), tone, { size: sq ? side : 2 * u, e: Math.max(1, u * 0.35), line: true, lw }).grp;
}

/** a square of side `side` centred on (x, y), its faces along ang (0: upright on the page), shaded
 *  as the kit's square on an MHC pin (marks.js mhcPin, which always turns it to the stalk; kit
 *  request: an upright option) → its group */
function square(p, x, y, side, ang = 0) {
  const grp = g(p);
  const d = ang ? F.polyD([45, 135, 225, 315].map((a) => F.polar(x, y, (side / 2) * Math.SQRT2, ang + a)), true) : F.rrect(x, y, side, side, 0);
  F.solid(grp, d, 'hot', { size: side, e: Math.min(0.22 * side, Math.max(1.4, side * 0.085)) });
  return grp;
}
/** a foreign piece's side, in bead radii: the kit's square on a pin, of a round bead's weight */
const SQ = 1.64;
/** a peptide in the cell: a self one a round bead (F.dot), a foreign one a square, turned to ang
 *  (kit request: a shape option for dot()) → its group */
const piece = (p, x, y, r, role, ang = 0) => (role === 'hot' ? square(p, x, y, SQ * r, ang) : F.dot(p, x, y, r, role));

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
  bead: (i) => [0.12 + i * 0.03, 0.2 + i * 0.03],   // the new chain A, made from the end where it starts
  piece: (j) => [0.46 + j * 0.06, 0.56 + j * 0.06],  // then cut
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
    onChange: (rec) => { if (V) { cover(rec); render(springs.p.x); } },
  });

  await F.focusStage(ctx, { layouts: LAYOUTS, pick, names, svg: { interactive: true, label: 'A body cell and what it displays on MHC class I' }, draw });

  // ---------------------------------------------------------------- drawing
  function draw(root, L) {
    const G = GEO[L.name], [cx, cy] = G.cell, r = G.r, br = G.bead;
    const P = (deg, k) => [cx + Math.cos(deg * D2R) * k * r, cy + Math.sin(deg * D2R) * k * r];
    const fades = [];   // { node, on(state) → 0..1, w: [a, b] | (dir) → [a, b], a, label, cover }
    const fade = (node, on, w, label = false) => { fades.push({ node, on, w, label, cover: false, a: on(cur), from: on(cur), to: on(cur) }); return node; };
    // a named entity: its card reads NAMES[kind] when it opens; the name's colour follows the state
    const named = [];
    const nameIt = (node, kind, o = {}) => { node.setAttribute('data-hit', kind); const rec = names.add(node, { kind, name: () => NAMES[kind]()[0], gloss: () => NAMES[kind]()[1], fill: NAMES[kind]()[2], ...o }); named.push(rec); return rec; };

    // ---- the two bodies: the healthy body cell (lifted off the plate's colour) and the cancer cell
    const cellG = g(root, { class: 'hw-cell' });
    const hcG = g(cellG), ccG = g(cellG);
    const hc = F.healthyCell(hcG, { x: cx, y: cy, r, sides: 6, seed: 4, state: 'healthy', mhc: 0 });
    F.lift(hc, -0.045, 1.7);
    // the cancer cell is context here (route A is the subject): its pale plum, with more colour, and a
    // nucleus kept lighter than any foreign piece, so in greyscale the pieces still lead
    const cc = F.cancerCell(ccG, { x: cx, y: cy, r: r * 0.97, seed: 20, mhc: 0, emph: 'context' });
    F.lift(cc, -0.05, 1.7);
    const ct = F.tone('cancer', 'context');
    F.refine(cc, { nucleus: { tone: { lit: shade(ct.nuc, 0.07, 1.45), sh: shade(ct.nucSh, 0.07, 1.45) } } });
    const bodyW = (dir) => (dir > 0 ? W.bodyIn : W.bodyOut);
    fade(hcG, (s) => (s === 'cancer' ? 0 : 1), bodyW);
    fade(ccG, (s) => (s === 'cancer' ? 1 : 0), bodyW);
    const pairs = [[hcG, ccG]];
    for (const bg of [hcG, ccG]) nameIt(bg, 'cell', { at: () => [cx, cy, r * 1.05] });

    // ---- inside: capsids (infected), then the chains and their pieces
    const inside = g(cellG, { class: 'hw-inside' });
    const virG = g(inside);
    const virPts = G.virions.map(([d, k]) => P(d, k));
    for (const [x, y] of virPts) virion(virG, x, y, G.vr);
    fade(virG, (s) => (s === 'infected' ? 1 : 0), W.virus);
    nameIt(virG, 'virus');

    const pitch = br * 1.86, hs = (SQ * br) / 2, gap = 0.45 * br;
    const routeOf = (R) => F.spline(R.pts.map(([d, k]) => P(d, k)));
    const isHot = (route, s, i, piece = false) => {
      if (route === 'B' || s === 'healthy') return false;
      if (s === 'infected') return true;
      return piece ? i === 1 : i === G.A.mut;   // cancer: the changed bead, and the piece nearest the pin
    };
    // a chain's units along c from its free end, sq[i] true for a square (turned to the chain): two self
    // beads at the pitch, overlapping; a square `gap` clear of its neighbours along the chain
    // → [[x, y, deg], …]
    const lay = (c, sq) => {
      let d = 0;
      return sq.map((s, i) => {
        if (i) d += !s && !sq[i - 1] ? pitch : (sq[i - 1] ? hs : br) + (s ? hs : br) + gap;
        return c.at(Math.min(1, d / c.len));
      });
    };
    function chain(R, route) {
      const c = routeOf(R), base = along(c, 0, pitch, R.n), end = (R.n - 1) * pitch;
      const grp = g(inside, { class: `hw-chain hw-chain-${route}` });
      const rest = c.len - end, step = rest / 2.6;
      const piecesG = g(inside, { class: 'hw-pieces' });
      const pp = [end + step * 1.05, end + step * 2.05].map((d) => c.at(d / c.len));
      const at = {};
      // Chain A is one chain per state: the cell's own, the virus's or the mutated one. A switch fades
      // the old chain and its pieces out; the new one is then made bead by bead from the end where it
      // starts, and cut: nothing converts in place. Chain B is the cell's own in every state. Self beads
      // are set back as one group, so no bead shows the backbone through. A square is a unit of its
      // chain: turned to the chain, on its line, with no backbone drawn to it.
      for (const v of route === 'A' ? KEYS : [null]) {
        const hot = (i, piece = false) => !!v && isHot('A', v, i, piece);
        const on = v ? (s) => (s === v ? 1 : 0) : null;
        // the viral chain: as many squares as keep `gap` between them in a self chain's length, evenly
        const nv = Math.floor(end / (2 * hs + gap)) + 1;
        const pts = v === 'infected' ? along(c, 0, end / (nv - 1), nv) : v ? lay(c, base.map((_, i) => hot(i))) : base;
        at[v] = pts;
        const seg = (p, i) => el('line', { x1: fx(pts[i - 1][0]), y1: fx(pts[i - 1][1]), x2: fx(pts[i][0]), y2: fx(pts[i][1]), stroke: ROLE.pep.sh, 'stroke-width': fx(br * 0.75), 'stroke-linecap': 'round' }, p);
        const selfG = g(grp, { opacity: SELF_O }), hotG = g(grp);
        const lines = g(selfG), dots = [g(selfG), g(hotG)];
        pts.forEach(([x, y, deg], i) => {
          const parts = [];
          if (i && !hot(i - 1) && !hot(i)) parts.push(seg(lines, i));
          parts.push(piece(dots[+hot(i)], x, y, br, hot(i) ? 'hot' : 'pep', deg));
          if (on) for (const n of parts) fade(n, on, (dir) => (dir > 0 ? W.bead(i) : W.out));
        });
        // the cut pieces on their way to the pin
        const pSelf = g(piecesG, { opacity: SELF_O });
        pp.forEach(([x, y], j) => {
          const d = piece(hot(j, true) ? piecesG : pSelf, x, y, br, hot(j, true) ? 'hot' : 'pep');
          if (on) fade(d, on, (dir) => (dir > 0 ? W.piece(j) : W.out));
        });
      }
      // a faint arrow beside the route, from the cut end out to the membrane
      const off = G.arrow, d0 = end + br * 1.6, d1 = c.len - br * 0.4;
      const ap = Array.from({ length: 14 }, (_, k) => {
        const [x, y, deg] = c.at((d0 + ((d1 - d0) * k) / 13) / c.len);
        return F.polar(x, y, off, deg - 90);
      });
      F.arrow(g(inside, { class: 'hw-route' }), ap, { head: 4.5, w: 1.1 });
      return { grp, pts: base, at, pieces: pp, piecesG, c };
    }
    const cA = chain(G.A, 'A'), cB = chain(G.B, 'B');
    nameIt(cA.grp, 'chainA', { pad: 6 });
    nameIt(cB.grp, 'chainB', { pad: 6 });
    nameIt(cA.piecesG, 'pieces', { pad: 6 });
    nameIt(cB.piecesG, 'pieces', { pad: 6 });

    // ---- the display: ten MHC class I pins, each holding one piece; they ride between the outlines
    const pinsG = g(cellG, { class: 'hw-pins' });
    const hotOrder = (s) => G.hot[s] || [];
    const pins = Array.from({ length: 10 }, (_, i) => {
      const deg = G.pin0 + i * 36;
      const [hx, hy, ha] = hc.edge(deg, 0.4), [kx, ky, ka] = cc.edge(deg, 0.4);
      const pg = g(pinsG);
      const pr = br + 0.9, self = F.mhcPin(pg, { x: hx, y: hy, ang: ha, len: G.pin, r: pr, role: 'pep' });
      // the self bead in a group of its own, so it can leave where the pin holds a foreign piece
      const bead = self.grp.lastChild, selfHead = g(self.grp);
      bead.setAttribute('opacity', SELF_O);
      selfHead.append(bead);
      // the foreign piece: the kit's square on a pin, upright, sitting on the stalk's tip
      const side = SQ * pr, sc = F.polar(hx, hy, G.pin + side / 2 - 0.6, ha);
      const hotG = g(pg), sq = square(hotG, sc[0], sc[1], side);
      // the loupe's pin turns with the loupe; the others after it, in the order the state lists them
      const k = (s) => hotOrder(s).indexOf(i);
      const w = (dir) => (i === G.loupe.pin ? W.loupe : W.pin(Math.max(0, k(dir > 0 ? cur : prev) - 1)));
      fade(hotG, (s) => (k(s) >= 0 ? 1 : 0), w);
      fade(selfHead, (s) => (k(s) >= 0 ? 0 : 1), (dir) => w(-dir));
      let da = ka - ha; da -= Math.round(da / 360) * 360;
      nameIt(pg, 'pin', { pad: 3 });
      return { pg, foot: [hx, hy], to: [kx - hx, ky - hy], da, head: self.head, sq, sc, i };
    });
    const pinAt = (pin, m) => {
      const a = pin.da * m * D2R, [fxh, fyh] = pin.foot, [hx, hy] = pin.head;
      const rx = fxh + (hx - fxh) * Math.cos(a) - (hy - fyh) * Math.sin(a), ry = fyh + (hx - fxh) * Math.sin(a) + (hy - fyh) * Math.cos(a);
      return [rx + pin.to[0] * m, ry + pin.to[1] * m];
    };

    // ---- the loupe: one MHC class I molecule and the piece in its groove
    const LP = G.loupe, lpPin = pins[LP.pin];
    const lp = F.loupe(root, { cx: LP.cx, cy: LP.cy, r: LP.r, from: { x: lpPin.head[0], y: lpPin.head[1], r: br + 5.5 }, k: 1, layout: L.name });
    const s = LP.s, I = lp.inner, R = lp.R, th = F.SYN.th * s, yM = R * 0.66, yF = yM - th / 2;
    const lpRing = lp.grp.querySelector(':scope > circle'), lpLines = [...lp.grp.querySelectorAll(':scope > line')];
    const mgs = [];
    for (const ent of ['healthy', 'cancer']) {
      const mg = g(I);
      mgs.push(mg);
      el('rect', { x: -R, y: yM, width: 2 * R, height: R, fill: F.tone(ent).wash }, mg);
      F.membrane(mg, -R, R, yM, th, F.membraneTone(ent, 'context'));
      fade(mg, (st) => ((st === 'cancer') === (ent === 'cancer') ? 1 : 0), bodyW);
    }
    pairs.push(mgs);
    const mw = g(I, { class: 'hw-mhc' });
    const m = F.mhc1(mw, { x: 0, y: yF, s, dir: -1, peptide: 'self', labels: false });
    // The groove's peptide replaces the kit's, under the near helix: nine units apart, as the chains in
    // the cell are drawn. In this side view it lies over the far helix, so the round units are opaque,
    // one value step off the helix, and every unit is outlined. In each state the same nine places:
    // the self row (its changed unit leaving in the cancer cell), the viral row, the changed unit.
    const nearHelix = m.grp.lastChild;
    nearHelix.previousElementSibling.remove();
    const [mx, my] = m.at.peptide[4], up = (2 * SPAN * s) / 8, u = (up - GAP * s) / 2, plw = Math.max(0.8, u * 0.28);
    const units = Array.from({ length: 9 }, (_, i) => [mx + (i - 4) * up, my]);
    const selfPepG = g(null), viralG = g(null), mutG = g(null);
    for (const q of [selfPepG, viralG, mutG]) m.grp.insertBefore(q, nearHelix);
    const selfUnits = units.map(([x, y]) => unit(selfPepG, x, y, u, LOUPE_SELF, plw));
    for (const [x, y] of units) unit(viralG, x, y, u, 'hot', plw);
    unit(mutG, units[MUT][0], units[MUT][1], u, 'hot', plw);
    fade(selfPepG, (st) => (st === 'infected' ? 0 : 1), W.loupe);
    fade(selfUnits[MUT], (st) => (st === 'cancer' ? 0 : 1), W.loupe);
    fade(viralG, (st) => (st === 'infected' ? 1 : 0), W.loupe);
    fade(mutG, (st) => (st === 'cancer' ? 1 : 0), W.loupe);
    // the peptide label's leader ends over the middle unit, or (a label level with the row, on a phone)
    // just before the first
    const pepTop = lp.map(mx, my - u - 3.5), pepEnd = lp.map(units[0][0] - u - 3, my);
    // the peptide as an entity to name: an unseen box over its units (all three kinds)
    const pepBox = (() => {
      const [a, b] = [lp.map(...units[0]), lp.map(...units[8])];
      return el('rect', { x: fx(a[0] - u - 2), y: fx(a[1] - u - 3), width: fx(b[0] - a[0] + 2 * u + 4), height: fx(2 * u + 6), fill: 'none', 'pointer-events': 'all' }, lp.labels);
    })();
    nameIt(pepBox, 'peptide');
    nameIt(m.grp, 'mhc', { pad: 2 });

    // ---- words: the cell's name and the outcome, per state
    const words = g(root, { class: 'hw-words' });
    for (const k of KEYS) {
      const t = F.tone(STATES[k].entity, 'subject');
      fade(F.caps(words, G.caps[0], G.caps[1], STATES[k].caps, { fill: t.text }), (st) => (st === k ? 1 : 0), (dir) => (dir > 0 ? W.labelIn : W.out), true);
      // on a phone the outcome takes two lines, clear of the stage's tags
      const n = STATES[k].count, cnt = G.countWrap ? F.lines(words, G.caps[0], G.caps[1] + 20, n.replace(' show ', ' show\n').split('\n'), 'fk-name', { lh: 18, fill: INK.type })
        : F.text(words, G.caps[0], G.caps[1] + 20, n, 'fk-name', { fill: INK.type });
      fade(cnt, (st) => (st === k ? 1 : 0), (dir) => (dir > 0 ? W.countIn : W.out), true);
    }
    // chain A, per state: its leader ends by a bead (in the cancer cell, the changed one; in the
    // infected cell, the square nearest that bead), clear of a square's corner
    for (const k of KEYS) {
      const { bead: ab, wrap: aw, ...aL } = G.aLabel, ps = cA.at[k], b0 = cA.pts[ab];
      const at = k === 'cancer' ? ps[G.A.mut] : ps.reduce((m, q) => (Math.hypot(q[0] - b0[0], q[1] - b0[1]) < Math.hypot(m[0] - b0[0], m[1] - b0[1]) ? q : m));
      const lb = F.label(words, { ...aL, name: STATES[k].aName, gloss: aw ? F.wrap(STATES[k].aGloss, aw) : STATES[k].aGloss, fill: k === 'healthy' ? ROLE.pep.text : ROLE.hot.text, to: rimOf(at[0], at[1], k === 'healthy' ? br + 2.5 : hs * Math.SQRT2 + 3.5) });
      fade(lb.grp, (st) => (st === k ? 1 : 0), (dir) => (dir > 0 ? W.aLabelIn : W.out), true);
    }
    // the capsids (chain B, the cell's own in every state, is not labelled: chain A introduces own
    // protein in the healthy cell, and its card names it)
    if (G.vLabel) {
      const { virion: vi, ...vL } = G.vLabel;
      const [vx, vy] = virPts[vi];
      const lb = F.label(words, { ...vL, name: 'Virus', fill: ROLE.hot.text, to: rimOf(vx, vy, G.vr + 2) });
      fade(lb.grp, (st) => (st === 'infected' ? 1 : 0), (dir) => (dir > 0 ? W.labelIn : W.out), true);
    }
    // the loupe's labels: the peptide's, per state, and the molecule's
    for (const k of KEYS) {
      const PL = G.pLabel, gl = PL.wrap ? F.wrap(STATES[k].pGloss, PL.wrap) : [STATES[k].pGloss];
      const lb = F.label(lp.labels, { x: PL.x, y: PL.row ? pepEnd[1] + 5 : PL.y, anchor: PL.anchor, name: STATES[k].pName, gloss: gl, fill: k === 'healthy' ? ROLE.pep.text : ROLE.hot.text, to: PL.row ? pepEnd : pepTop });
      fade(lb.grp, (st) => (st === k ? 1 : 0), (dir) => (dir > 0 ? W.pLabelIn : W.out), true);
      fades[fades.length - 1].peptide = true;
    }
    fade(F.label(lp.labels, { x: G.mLabel.x, y: G.mLabel.y, anchor: G.mLabel.anchor, name: 'MHC class I', gloss: G.mLabel.gloss, fill: ROLE.self.text, to: lp.map(m.at.a3Side[0] + 0.2 * s, m.at.a3Side[1]) }).grp, () => 1, W.out, true);

    V = { fades, named, pairs, pins, pinAt, lpPin, lpRing, lpLines, LP, br, root, morph: { from: cur === 'cancer' ? 1 : 0, to: cur === 'cancer' ? 1 : 0, m: cur === 'cancer' ? 1 : 0 } };
    render(springs.p.x);
  }

  // ---------------------------------------------------------------- name cards over labels
  // A label the open card covers steps back while it is open; the loupe's peptide label always does
  // while the peptide is named (its card stands where the label was).
  function cover(rec) {
    const plate = rec && V.root.querySelector('.fk-card-plate');
    let b = null;
    try { b = plate?.getBBox(); } catch { b = null; }
    for (const f of V.fades) {
      if (!f.label) continue;
      if (!rec || !b) { f.cover = false; continue; }
      const texts = f.node.tagName === 'text' ? [f.node] : [...f.node.querySelectorAll('text')];
      const hit = texts.some((t) => {
        let lb = null;
        try { lb = t.getBBox(); } catch { lb = null; }
        return lb && lb.width && lb.x < b.x + b.width && lb.x + lb.width > b.x && lb.y < b.y + b.height && lb.y + lb.height > b.y;
      });
      f.cover = !!hit || (f.peptide && rec.kind === 'peptide');
    }
  }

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
      // the square turns back about its centre, so it stays upright as the pin turns
      pin.sq.setAttribute('transform', a ? `rotate(${fx(-a)},${fx(pin.sc[0])},${fx(pin.sc[1])})` : '');
    }
    const [hx, hy] = V.pinAt(V.lpPin, M.m), rr = V.br + 5.5, { cx, cy, r } = V.LP;
    V.lpRing.setAttribute('cx', fx(hx)); V.lpRing.setAttribute('cy', fx(hy));
    F.tangents(hx, hy, rr, cx, cy, r).forEach(([a, b], i) => {
      const ln = V.lpLines[i];
      if (!ln) return;
      ln.setAttribute('x1', fx(a[0])); ln.setAttribute('y1', fx(a[1])); ln.setAttribute('x2', fx(b[0])); ln.setAttribute('y2', fx(b[1]));
    });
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
