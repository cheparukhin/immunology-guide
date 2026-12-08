// ch03-clonal-selection · Figure 3.3 "Select, copy, remember", on the Focus kit (assets/js/focus/).
//
// One lymph node seen whole, its naive B cells a canvas crowd in the follicles (the kit's crowd()),
// beside a magnifier that stages each step's mechanism at a readable size, the pathogen card above
// it and one chart on the plate below, with the data-source disclosure under the chart (FIGURE-AUDIT
// §7.4). Clone keys (rule 13) are sockets: a receptor's tip is a gold block with a recess of its key's
// shape, and a pathogen piece is a key of one shape in the hot role; a piece enters only a recess of
// its own shape. The six shapes are the kit's (shapeD, cloneKey).
//
// Steps (the draft's captions): 1 every naive cell carries one kind of receptor (five sockets, no
// pathogen yet); 2 virus A arrives (pieces drift in under the capsule, one rides a dendritic cell):
// three cells in the field fit, each a different piece, with a helper T cell's "+" as the second
// signal; in the magnifier three sockets hold and two lift off; 3 the three divide into three clones
// (a lineage tree in which every daughter keeps the founder's key); 4 some become plasma cells in the
// medulla, whose antibodies (two arms, each the same socket, set free) coat the virus, and some leave
// for the bone marrow; 5 most of each clone dies (apoptotic bodies, which macrophages clear), 18 memory
// cells remain against the 3 that started (tallies); 6 months later the same virus meets 18 memory
// cells that all fit and antibody already standing, the clones regrow past their first size by day 5,
// and the pathogen stays under the illness band; 7 bacterium B fits no memory cell: its two naive
// matches start a slow first response.
//
// Stepper-safe: every step tweens plain numbers (S.step, S.q, S.p) through a proxy whose setter calls
// render(), which derives the crowd, the clock, the counts and the charts' playheads from them; SVG
// subjects and labels are faded on the step's timeline. Back, dot jumps, reduced motion and a layout
// change land on the same end states. Nothing moves on its own (no drift).
//
// Drawn locally in the kit's grammar (kit requests): keySocket (a receptor tip with a recess), stem
// (a receptor stem), epitope (a keyed piece on a stalk), abY (an antibody whose two tips are sockets)
// and keyChip (a clone's key on a paper disc, for a crowd family).
import * as F from '../focus/index.js';
import { rng } from './shared/agents.js';
import { scale as ckScale, chartRoot, axis as ckAxis, line as ckLine, band as ckBand, cursor as ckCursor } from './shared/chart.js';

const ID = 'ch03-clonal-selection';
const { INK, ROLE, g, el, polar, fx } = F;
const TAU = Math.PI * 2;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const sm = (t) => { const x = clamp(t, 0, 1); return x * x * (3 - 2 * x); };
const ramp = (v, a, b) => sm((v - a) / (b - a || 1));

// ====================================================================== layouts (1 unit = 1 px)
const LAYOUTS = { desktop: { w: 1152, h: 800 }, tablet: { w: 600, h: 1150 }, compact: { w: 328, h: 1048 } };

// ====================================================================== the story
const A_KEYS = ['triangle', 'square', 'circle'];   // virus A's three pieces: one founder each
const B_KEYS = ['diamond', 'star'];                // bacterium B's two
const KEY_WORD = { triangle: 'triangle', square: 'square', circle: 'round', diamond: 'diamond', star: 'star', pentagon: 'pentagon' };
const FAM = 120;          // cells drawn per first-time clone (3 → 360; 95% die: 6 remain)
const MEM = 6;            // memory cells per clone after the first exposure (18)
const FAM2 = 112;         // cells drawn per clone in the second response (by day 5, more than the first by day 8)
const MEM2 = 3;           // memory cells each clone adds (18 → 27)

// The capsule's line (lymphNode's lw) and the clear space every B cell keeps inside it; how far a cell's
// outline reaches past its radius (half its contour); a dividing clone cell's size (the crowd's div
// glyph: 2.2 r long, so it reaches 1.1 r along its pinch)
const CAPSULE_LW = 2, CAP = 2, LINE = 0.6, DIV_R = 1.32;

// Steps: the exposure (0 virus A, 1 virus A again, 2 bacterium B), the days the clock runs over, the
// step's seconds, and an opening cross-fade (pre) when an exposure begins months later.
const ST = [
  { ex: 0, d: [0, 0], dur: 1.2 },
  { ex: 0, d: [0, 3], dur: 4.2 },
  { ex: 0, d: [3, 8], dur: 4.8 },
  { ex: 0, d: [8, 14], dur: 4.4 },
  { ex: 0, d: [14, 30], dur: 4.6 },
  { ex: 1, d: [0, 5], dur: 4.4, pre: 0.9 },
  { ex: 2, d: [0, 8], dur: 5, pre: 0.9 },
];
const DAY_EASE = (p) => -(Math.cos(Math.PI * clamp(p, 0, 1)) - 1) / 2;    // sine in-out: the clock never runs back
const pOfDay = (st, d) => Math.acos(1 - 2 * clamp((d - st.d[0]) / (st.d[1] - st.d[0] || 1), 0, 1)) / Math.PI;
/** seconds into step i at which its clock reads `day` */
const tAt = (i, day) => (ST[i].pre || 0) + ST[i].dur * pOfDay(ST[i], day);

// schedules (days of their exposure)
const SEL = [1.2, 1.8, 2.4];          // the three founders meet their pieces
const SEL_B = [1.4, 2.2];
const GEN0 = 3.3, GAP = 0.68;         // first division, then a generation every 0.68 days (7 rounds to 128)
const GEN0_2 = 0.9, GAP_2 = 0.55;     // the second response: sooner and faster
const MOVE = 0.45;                    // days a daughter takes to settle beside its parent
const PINCH = 0.26;                   // days a parent shows its division before the daughter appears
const CLEAR = [2.6, 5];               // days after death an apoptotic body starts to fade, and is gone
const LEAVE = [11.4, 12];             // two plasma cells leave through the hilum for the bone marrow
/** the day plasma cell i is gone: the two that leave, or the rest as the response ends */
const PL_END = (i) => (i === 1 ? LEAVE[0] + 1.3 : i === 3 ? LEAVE[1] + 1.3 : 16 + i * 0.8);

// ====================================================================== data (charts)
// Measured (Blattman et al. 2002): every killer T cell that fits one viral fragment in LCMV-infected
// mice: ≈150 at the start → ≈10 million by day 8 → ≈500,000 memory by day 30, then stable.
const T1 = [[0, 150], [1, 165], [2, 420], [3, 2100], [4, 1.2e4], [5, 7e4], [6, 4e5], [7, 2.5e6], [8, 1e7], [9, 9e6], [10, 7e6],
  [12, 4e6], [15, 2e6], [20, 1e6], [25, 6.5e5], [30, 5e5], [45, 5e5], [60, 5e5]];
// Illustrative pathogen and antibody, days 0–30 of each exposure (arbitrary units).
const PA1 = [[0, 0], [1, 0.1], [2, 0.28], [3, 0.5], [4, 0.72], [5, 0.88], [6, 0.96], [7, 0.95], [8, 0.85], [9, 0.66], [10, 0.43], [11, 0.2], [12, 0.04], [13, 0], [30, 0]];
const AB1 = [[0, 0], [5, 0], [6, 0.015], [7, 0.05], [8, 0.11], [10, 0.3], [12, 0.52], [14, 0.69], [17, 0.8], [20, 0.79], [25, 0.66], [30, 0.53]];
const PA2 = [[0, 0], [1, 0.09], [2, 0.18], [3, 0.19], [4, 0.1], [5, 0.01], [6, 0], [30, 0]];
const AB2 = [[0, 0.26], [1, 0.27], [2, 0.32], [3, 0.52], [4, 0.82], [5, 1.04], [6, 1.17], [8, 1.27], [10, 1.25], [15, 1.1], [20, 0.96], [30, 0.82]];
const ILL = 0.55;                      // "enough pathogen to make you ill" (illustrative)

// ====================================================================== text
const DISCLOSE = 'The field shows B cells, which make antibodies; its cell counts are illustrative. The measured count is of killer T cells in mice (Blattman 2002), which expand similarly. The pathogen-and-antibody chart is stylized; antibody timing from human vaccine data (Pollard & Bijker 2021).';
const NAMES = {
  naive: ['Naive B cell', 'Has never met its target. It carries one kind of receptor, made at random before any infection.'],
  fol: ['B-cell follicle', 'Where naive B cells gather in the lymph node.'],
  founder: ['Selected B cell', 'Its receptor fits one piece of virus A. With a helper T cell’s signal it starts to divide.'],
  founderB: ['Selected B cell', 'One of the two naive cells whose receptor fits a piece of bacterium B: the response starts from scratch.'],
  helper: ['Helper T cell', 'Gives the selected B cell its second signal, the confirmation that the threat is real.'],
  dc: ['Dendritic cell', 'Brings pieces of the virus in from the tissue, mainly for T cells; B cells also take pieces straight from the lymph.'],
  piece: ['Virus A', 'Its three pieces (epitopes) differ in shape. Drawn far larger than life: a B cell is typically over 50 times as wide.'],
  bact: ['Bacterium B', 'A different pathogen. Its two pieces have shapes that no memory cell of virus A fits.'],
  plasma: ['Plasma cell', 'A B cell turned antibody factory, in the medulla. Some move to the bone marrow and keep secreting for years.'],
  memory: ['Memory B cell', 'A survivor of its clone (the hairline ring). It keeps the clone’s receptor and responds faster next time.'],
  memoryB: ['Memory B cell of virus A', 'Its receptor fits a piece of virus A, not bacterium B, so it stays at rest.'],
  rcpt: ['B-cell receptor', 'An antibody anchored to the cell. Its gold tip has the shape of the one piece it fits.'],
  epi: ['Piece of the pathogen (epitope)', 'A receptor binds it only if the shapes match.'],
  ab: ['Antibody', 'A plasma cell’s receptor, set free in the blood. Both arms carry the same tip, so they bind the same piece.'],
  tree: ['One clone, generation by generation', 'Every daughter inherits the founder’s key. Later, B cells fine-tune its fit by mutation (affinity maturation).'],
  tally: ['What is left of each clone', 'About 95% of each clone died by apoptosis, cleared by macrophages; the survivors are memory cells.'],
  measured: ['Killer T cells in mice (measured)', 'Every killer T cell in a mouse that fits one viral fragment, counted over 60 days after infection (Blattman et al. 2002); log scale.'],
  pathogen: ['Pathogen (illustrative)', 'How much of the pathogen is in the body; the shaded band is enough to make you ill.'],
  antibody: ['Antibody in the blood (illustrative)', 'Timing after human vaccine data (Pollard & Bijker 2021): slow the first time, fast and higher after.'],
  ill: ['Enough to make you ill', 'Illustrative: above this level of pathogen, you feel sick.'],
  clock: ['Clock', 'Days since the pathogen arrived; time is compressed.'],
};

// ====================================================================== local parts (kit grammar)
/** keySocket: a receptor's tip as a gold block whose face holds a recess of its key's shape (rule 13:
 *  the shape of the piece it fits). (x, y) is the recess centre, ang the direction from the antigen
 *  into the receptor. → { grp, back } (back: where the stem joins the block) */
function keySocket(p, { x, y, ang, shape, r = 8 }) {
  const grp = g(p, { transform: `translate(${fx(x)},${fx(y)}) rotate(${fx(ang - 90)})` });
  const face = -0.62 * r, back = face + 2.5 * r, w = 3.1 * r, c = Math.min(3, r * 0.35);
  const d = `M${fx(-w / 2)},${fx(face)}H${fx(w / 2)}V${fx(back - c)}Q${fx(w / 2)},${fx(back)} ${fx(w / 2 - c)},${fx(back)}H${fx(-w / 2 + c)}Q${fx(-w / 2)},${fx(back)} ${fx(-w / 2)},${fx(back - c)}Z`;
  const id = F.uid(p, 'ks');
  el('path', { d }, el('clipPath', { id }, grp));
  F.solid(grp, d, 'gold', { size: w, line: true, rot: ang - 90 });
  const hole = g(grp, { 'clip-path': `url(#${id})` });
  el('path', { d: F.shapeD(shape, 0, 0, r * 1.04, 90), fill: INK.paper, stroke: ROLE.gold.line, 'stroke-width': Math.max(0.9, r * 0.14), 'stroke-linejoin': 'round' }, hole);
  return { grp, back: polar(x, y, back, ang) };
}
/** a receptor's stem between two points: the antibody's sand cased in umber (as the kit's bcrPin) */
function stem(p, a, b, w = 4) {
  for (const [col, sw] of [[ROLE.ab.line, w], [ROLE.ab.lit, w * 0.45]]) el('line', { x1: fx(a[0]), y1: fx(a[1]), x2: fx(b[0]), y2: fx(b[1]), stroke: col, 'stroke-width': fx(sw), 'stroke-linecap': 'round' }, p);
}
/** a piece of the pathogen's surface: a stalk from `from` along ang, its key (role) at the tip → key centre */
function epitope(p, { from, ang, len, shape, r, role = 'hot', stalk = ROLE.hot.line, keyP = p }) {
  const tip = polar(from[0], from[1], len, ang);
  el('line', { x1: fx(from[0]), y1: fx(from[1]), x2: fx(tip[0]), y2: fx(tip[1]), stroke: stalk, 'stroke-width': fx(Math.max(1.4, r * 0.28)), 'stroke-linecap': 'round' }, p);
  const c = polar(from[0], from[1], len + r * 0.7, ang);
  F.cloneKey(keyP, { x: c[0], y: c[1], r: r * 0.9, shape, role, ang });
  return c;
}
/** an antibody at the magnifier's scale: an Fc stem and two arms whose tips are sockets of one shape.
 *  (x, y) the hinge; ang the direction the arms reach; tips: the two recess centres → { grp, tips } */
function abY(p, { x, y, ang, shape, r = 6, arm = 15 }) {
  const grp = g(p, { class: 'cs-ab' });
  const fc = polar(x, y, arm * 0.95, ang + 180);
  stem(grp, [x, y], fc, r * 0.62);
  const tips = [];
  for (const s of [-1, 1]) {
    const a = ang + s * 32, end = polar(x, y, arm, a);
    stem(grp, [x, y], end, r * 0.62);
    const t = polar(end[0], end[1], r * 1.85, a);
    keySocket(grp, { x: t[0], y: t[1], ang: a + 180, shape, r });
    tips.push({ at: t, ang: a });
  }
  return { grp, tips };
}
/** a clone's key on a paper disc: the mark that tells one crowd family from another */
function keyChip(p, { x, y, r, shape }) {
  const grp = g(p, { class: 'cs-keychip' });
  el('circle', { cx: fx(x), cy: fx(y), r: fx(r * 2.1), fill: INK.paper, stroke: F.tone('bCell').line, 'stroke-width': 1.3 }, grp);
  F.cloneKey(grp, { x, y: y + (shape === 'triangle' ? -r * 0.12 : 0), r, shape });
  return grp;
}
/** the source of a magnified view: a hairline circle round a region, and two lines to the window */
function sourceLines(p, { x, y, r }, M, side) {
  const grp = g(p, { class: 'cs-src' });
  el('circle', { cx: fx(x), cy: fx(y), r: fx(r), fill: 'none', stroke: INK.lead, 'stroke-width': 1.2 }, grp);
  const ends = side === 'left' ? [[M.x, M.y + 18], [M.x, M.y + M.h - 18]] : [[M.x + 18, M.y], [M.x + M.w - 18, M.y]];
  for (const e of ends) {
    // the tangent from the circle toward the end, on the side that end lies
    const dx = e[0] - x, dy = e[1] - y, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), b = Math.acos(clamp(r / d, -1, 1));
    const s = side === 'left' ? (e[1] < y ? -1 : 1) : (e[0] < x ? 1 : -1);
    const t = [x + r * Math.cos(a + s * b), y + r * Math.sin(a + s * b)];
    el('line', { x1: fx(t[0]), y1: fx(t[1]), x2: fx(e[0]), y2: fx(e[1]), stroke: INK.lead, 'stroke-width': 1 }, grp);
  }
  return grp;
}
/** interpolate a [[x, y]] series (log-linear when `log`) */
function at(series, x, log = false) {
  if (x <= series[0][0]) return series[0][1];
  for (let i = 1; i < series.length; i++) {
    const [x1, y1] = series[i];
    if (x <= x1) {
      const [x0, y0] = series[i - 1], t = (x - x0) / (x1 - x0 || 1);
      return log ? 10 ** lerp(Math.log10(y0), Math.log10(y1), t) : lerp(y0, y1, t);
    }
  }
  return series[series.length - 1][1];
}
/** Math.hypot(dx, dy) < r, decided on the squared distance except where the two could disagree (the
 *  model's placements and render() test it many thousand times) */
function within(dx, dy, r) {
  if (!(r > 0)) return Math.hypot(dx, dy) < r;
  const d2 = dx * dx + dy * dy, r2 = r * r;
  return d2 < r2 * (1 - 1e-9) || (d2 <= r2 * (1 + 1e-9) && Math.hypot(dx, dy) < r);
}
/** a tween that drives fn(p), p 0 → 1, on a stepper timeline (setters fire on seeks too) */
function drive(tl, fn, { duration = 1, ease = 'none', pos } = {}) {
  let v = 0;
  const proxy = {};
  Object.defineProperty(proxy, 'p', { get: () => v, set: (x) => { v = x; fn(x); }, enumerable: true });
  tl.fromTo(proxy, { p: 0 }, { p: 1, duration: Math.max(0.001, duration), ease, immediateRender: false }, pos);
}

// ====================================================================== geometry per layout
function geom(name) {
  if (name === 'desktop') {
    return {
      name, W: 1152, side: 'left',
      clock: [20, 32],
      node: { cx: 336, cy: 284, rx: 306, ry: 186, hilum: 0, follicles: [-160, -122, -58, 160, 122, 58], fr: 0.25 },
      famF: [1, 2, 4], famB: [5, 3], nNaive: 180, src: 1,
      rN: 4.6, rF: 4.6, sp: 6.3, rS: 13, rM: 7.5, rH: 9, rP: 14, rV: 5.5, rB: [18, 7.5], dcR: 15,
      card: { x: 700, y: 68, w: 436, two: true },
      mag: { x: 700, y: 160, w: 436, h: 316 },
      chart: { x: 20, y: 498, w: 1112, h: 226 },
      disc: { x: 20, y: 752, chars: 172 },
      caps: { x: 30, y: 82 },
    };
  }
  if (name === 'tablet') {
    return {
      name, W: 600, side: 'top',
      clock: [16, 30],
      node: { cx: 300, cy: 352, rx: 282, ry: 180, hilum: 0, follicles: [-160, -122, -58, 160, 122, 58], fr: 0.25 },
      famF: [1, 2, 4], famB: [5, 3], nNaive: 180, src: 2,
      rN: 4.4, rF: 4.3, sp: 5.9, rS: 12, rM: 7, rH: 8.5, rP: 13, rV: 5, rB: [17, 7], dcR: 14,
      card: { x: 16, y: 60, w: 568, two: true },
      mag: { x: 16, y: 558, w: 568, h: 276 },
      chart: { x: 16, y: 858, w: 568, h: 214 },
      disc: { x: 16, y: 1092, chars: 92 },
      caps: { x: 30, y: 170 },
    };
  }
  return {
    name, W: 328, side: 'top', compact: true,
    clock: [12, 26],
    node: { cx: 164, cy: 334, rx: 156, ry: 124, hilum: 0, follicles: [-160, -122, -58, 160, 122, 58], fr: 0.25 },
    famF: [1, 2, 4], famB: [5, 3], nNaive: 120, src: 2,
    rN: 3.5, rF: 3.4, sp: 4.6, rS: 10, rM: 6, rH: 7, rP: 10.5, rV: 4.5, rB: [14, 6], dcR: 11,
    card: { x: 12, y: 64, w: 304, two: false },
    mag: { x: 8, y: 474, w: 312, h: 216 },
    chart: { x: 12, y: 708, w: 304, h: 214 },
    disc: { x: 12, y: 942, chars: 48 },
    caps: { x: 12, y: 198 },
  };
}

// ====================================================================== the figure
export default async function mount(fig, ctx) {
  const { gsap } = ctx;
  ctx.tag('Illustrative');
  ctx.tag('Time compressed');
  if (!document.getElementById(`${ID}-style`)) {
    document.head.append(ctx.h('style', { id: `${ID}-style`, text: `
[data-figure="${ID}"] .cs-labs, [data-figure="${ID}"] .cs-chartlabs { transition: opacity 0.2s ease-out; }
[data-figure="${ID}"] .cs-labs.is-off, [data-figure="${ID}"] .cs-chartlabs.is-off { opacity: 0; }
@media (prefers-reduced-motion: reduce) { [data-figure="${ID}"] .cs-labs, [data-figure="${ID}"] .cs-chartlabs { transition: none; } }
` }));
  }

  const S = { step: 0, q: 1, p: 1 };   // what render() draws: the step, its opening cross-fade, its progress
  let E = null;                        // the drawing of the current layout
  let G = null;
  let cr = null, crLay = null;
  let stepper = null;
  const scene = [];                    // what a jump veils: the crowd's canvas and the root svg
  const ORDER = [
    ['crowd:naive', 'cs-rcpt', 'cs-fol', 'cs-measured', 'cs-clock'],
    ['cs-founder', 'cs-helper', 'cs-piece', 'cs-dc', 'cs-rcpt', 'cs-epi', 'crowd:naive', 'cs-measured'],
    ['cs-clone', 'cs-tree', 'cs-founder', 'cs-measured', 'crowd:naive'],
    ['cs-plasma', 'cs-ab', 'cs-clone', 'cs-measured'],
    ['cs-memory', 'cs-tally', 'cs-clone', 'cs-measured'],
    ['cs-memory', 'cs-ab', 'cs-rcpt', 'cs-plasma', 'cs-clone', 'cs-pathogen', 'cs-antibody', 'cs-ill'],
    ['cs-founderB', 'cs-bact', 'cs-rcpt', 'cs-memoryB', 'cs-clone', 'cs-pathogen', 'cs-ill'],
  ];
  const names = F.namer(ctx, {
    chars: 40,
    order: () => ORDER[stepper ? stepper.index : 0] || ORDER[0],
    onChange: (rec) => { E?.labs.classList.toggle('is-off', !!rec); for (const q of E?.chartLabs || []) q.classList.toggle('is-off', !!rec); },
  });
  const nm = (key, fill, extra = {}) => ({ kind: `cs-${key}`, fill, name: NAMES[key][0], gloss: NAMES[key][1], ...extra });
  const bText = F.tone('bCell').text;

  // ================================================================ time, from the state
  function time(s = S) {
    const st = ST[s.step], day = lerp(st.d[0], st.d[1], DAY_EASE(s.p));
    const D = [st.ex === 0 ? day : 30, st.ex === 1 ? day : st.ex > 1 ? 5 : -1, st.ex === 2 ? day : -1];
    // how much of each exposure's crowd is on: an earlier one fades out as the next begins
    const W = [st.ex === 0 ? 1 : st.ex === 1 ? 1 - s.q : 0, st.ex === 1 ? 1 : st.ex === 2 ? 1 - s.q : 0, st.ex === 2 ? 1 : 0];
    return { ex: st.ex, day, D, W, step: s.step };
  }

  // ================================================================ the model (one per layout)
  /** a clone that grows by division from (fx, fy): every cell persists and each division adds one
   *  daughter beside its parent (k ≥ 1 is born in generation floor(log2 k) + 1, of parent k − 2^(g−1)) */
  function growClone({ x, y, n, gen0, gap, ok, seed, roots = null, used, tight = 1 }) {
    const R = rng(seed);
    const sp = G.sp * tight;
    const nRoot = roots ? roots.length : 1;
    // slots: a golden-angle spiral round the founder, skipping what must stay clear; a clone hemmed in by
    // the capsule and the cells already placed packs a little closer to them, so it still holds n cells
    let slots = [];
    for (let pack = 1; slots.length < n && pack > 0.8; pack -= 0.05) {
      slots = [];
      for (let i = 0; slots.length < n + 8 && i < n * 12; i++) {
        const rad = sp * Math.sqrt(i + 0.6) * 1.06, a = i * GOLDEN + seed;
        const sx = x + Math.cos(a) * rad, sy = y + Math.sin(a) * rad;
        if (!ok(sx, sy) || used.some((u) => within(u[0] - sx, u[1] - sy, u[2] * pack))) continue;
        slots.push([sx, sy]);
      }
    }
    const cells = [];
    const free = new Set(slots.map((_, i) => i));
    const take = (near) => {
      let best = -1, bd = Infinity;
      for (const i of free) { const d = Math.hypot(slots[i][0] - near[0], slots[i][1] - near[1]); if (d < bd) { bd = d; best = i; } }
      if (best < 0) return null;
      free.delete(best);
      return slots[best];
    };
    for (let k = 0; k < n; k++) {
      let parent = null, gen = 0;
      if (roots) {
        // a second response: the roots (memory cells) divide first, then everyone
        const lv = Math.floor(Math.log2(Math.floor(k / nRoot) + 1)) + 1, s0 = nRoot * (2 ** (lv - 1) - 1), j = k - s0;
        parent = j < nRoot ? { pos: roots[j], born: -1e9 } : cells[j - nRoot];
        gen = lv;
      } else if (k > 0) {
        gen = Math.floor(Math.log2(k)) + 1;
        parent = cells[k - 2 ** (gen - 1)];
      }
      // the last round drawn straggles past the step's end, so cells are still dividing when it stops
      const last = !roots && gen === Math.floor(Math.log2(Math.max(1, n - 1))) + 1;
      const born = k === 0 && !roots ? gen0 - 0.1 : gen0 + (gen - 1) * gap + R() * gap * (last ? 1 : 0.45);
      const pos = k === 0 && !roots ? [x, y] : take(parent ? parent.pos : [x, y]);
      if (!pos) break;
      const c = { k, gen, born, pos, parent, kids: [], h: R(), dir: 0 };
      if (parent && parent.kids) parent.kids.push(c);
      if (parent) c.dir = Math.atan2(pos[1] - parent.pos[1], pos[0] - parent.pos[0]) * 180 / Math.PI;
      cells.push(c);
    }
    for (const c of cells) used.push([c.pos[0], c.pos[1], 2 * G.rF + 1.2]);
    return cells;
  }

  function buildModel(e) {
    const { info } = e;
    const R = rng(11);
    const fol = info.follicles;
    const keep = e.keep;
    const inKeep = (x, y, m) => keep.some((b) => x > b.x0 - m && x < b.x1 + m && y > b.y0 - m && y < b.y1 + m);
    // a clone cell keeps more than CAP clear at rest; pinched while it divides, it reaches 1.1 × DIV_R × rF
    // and comes within about one unit of the capsule's line for that moment
    const okIn = (m) => (x, y) => e.inNode(x, y, G.rF + 1) && !inKeep(x, y, m + 3) && !(e.medulla && Math.hypot(x - e.medulla[0], y - e.medulla[1]) < e.medulla[2]);
    // a memory cell (SVG, larger than a clone cell) needs room for its ring and, at its upper right, its key
    const kr = Math.max(2.6, G.rM * 0.42);
    const memFits = ([x, y]) => e.inNode(x, y, G.rM + Math.max(2.6, G.rM * 0.16) + LINE) && e.inNode(x + G.rM * 0.95, y - G.rM * 0.95, kr * 1.3 + LINE);
    const used = [];         // [x, y, clear radius] taken by cells placed so far
    for (const c of e.clear) used.push(c);
    // naive B cells in the follicles; the five founders are among them
    const naive = [];
    const per = (i) => Math.floor(G.nNaive / fol.length) + (i < G.nNaive % fol.length ? 1 : 0);
    const founderAt = new Map();
    fol.forEach((f, i) => {
      const list = [];
      const fi = G.famF.indexOf(i), bi = G.famB.indexOf(i);
      if (fi >= 0 || bi >= 0) {
        const s = e.founders[fi >= 0 ? `A${fi}` : `B${bi}`];
        list.push({ x: s[0], y: s[1], founder: fi >= 0 ? `A${fi}` : `B${bi}` });
        founderAt.set(list[0].founder, list[0]);
      }
      let gapN = 1.6;
      for (let t = 0; list.length < per(i) && t < 12000; t++) {
        if (t && t % 2500 === 0) gapN *= 0.7;      // a crowded follicle packs a little tighter
        const a = R() * TAU, d = Math.sqrt(R()) * (f.r - G.rN - 1.5), x = f.x + Math.cos(a) * d, y = f.y + Math.sin(a) * d;
        if (inKeep(x, y, G.rN + 2) || !e.inNode(x, y, G.rN + LINE)) continue;
        if (list.some((q) => within(q.x - x, q.y - y, 2 * G.rN + gapN))) continue;
        if (e.medulla && Math.hypot(x - e.medulla[0], y - e.medulla[1]) < e.medulla[2] + G.rN) continue;
        list.push({ x, y });
      }
      naive.push(...list);
    });
    for (const a of naive) {
      if (a.founder) used.push([a.x, a.y, G.rN + G.rF + 1.2]);    // the clones push other naive cells aside (render)
      if (a.founder) continue;
      for (const [id, parts] of Object.entries(e.footprint)) if (parts.some(([x, y, r]) => within(a.x - x, a.y - y, r + G.rN + 1))) a.under = id;
    }
    // first time: three clones from the A founders
    const famA = A_KEYS.map((_, j) => {
      const [x, y] = e.founders[`A${j}`];
      const cells = growClone({ x, y, n: FAM, gen0: GEN0, gap: GAP, ok: okIn(G.rF), seed: 3 + j * 7, used });
      return cells;
    });
    // fates: memory (the founder and five spread-out early cells), plasma cells (two nearest the
    // medulla), and apoptosis for the rest (contraction from day 10, most of it days 14–25)
    const memA = famA.map((cells, j) => {
      const pool = cells.filter((c) => c.k > 0 && c.k < 48);
      const pick = [pool[0]];
      const dist = (a, b) => Math.hypot(a.pos[0] - b.pos[0], a.pos[1] - b.pos[1]);
      while (pick.length < MEM && pool.length) {
        let best = null, bd = -1;
        for (const c of pool) { if (pick.includes(c)) continue; const d = Math.min(...pick.map((q) => dist(q, c))); if (d > bd) { bd = d; best = c; } }
        if (!best || bd < G.rM * 2.6) break;
        pick.push(best);
      }
      // a pick whose ring or key would touch the capsule gives way to the nearest early cell that fits
      pick.forEach((c, i) => {
        if (memFits(c.pos)) return;
        const alt = pool.filter((q) => !pick.includes(q) && memFits(q.pos) && pick.every((o, k) => k === i || dist(o, q) >= G.rM * 2.6))
          .sort((a, b) => dist(a, c) - dist(b, c))[0];
        if (alt) pick[i] = alt;
      });
      pick.forEach((c, i) => { c.memAt = 16 + j * 1.6 + i * 1.1; });
      return pick;
    });
    const plA = famA.map((cells) => {
      const m = e.medulla;
      return cells.filter((c) => c.memAt == null && c.k > 2).sort((a, b) => Math.hypot(a.pos[0] - m[0], a.pos[1] - m[1]) - Math.hypot(b.pos[0] - m[0], b.pos[1] - m[1])).slice(0, 2);
    });
    plA.flat().forEach((c, i) => { c.plasmaAt = 9.2 + i * 0.35; c.endAt = PL_END(i); });
    for (const cells of famA) for (const c of cells) if (c.memAt == null) c.dieAt = 10 + 15 * Math.sqrt(c.h * 0.96 + 0.04);
    // second time: each clone regrows from its six memory cells
    const used2 = [...e.clear];
    for (const a of naive) if (a.founder) used2.push([a.x, a.y, G.rN + G.rF + 1.2]);
    for (const m of memA.flat()) used2.push([m.pos[0], m.pos[1], G.rM + G.rF + 2]);
    for (const q of e.f.plasma) used2.push([q.x, q.y, G.rP * 1.9 + G.rF + 1]);   // all six return in step 6
    const famA2 = memA.map((mem, j) => {
      const [x, y] = e.founders[`A${j}`];
      return growClone({ x, y, n: FAM2, gen0: GEN0_2, gap: GAP_2, ok: okIn(G.rF), seed: 41 + j * 5, roots: mem.map((m) => m.pos), used: used2, tight: 0.93 });
    });
    // the memory each clone adds after the second response (three spread-out cells)
    const memA2 = famA2.map((cells) => {
      const pick = [];
      for (const c of cells) {
        if (pick.length >= MEM2) break;
        if (c.gen > 2 || !memFits(c.pos)) continue;
        if (pick.some((q) => Math.hypot(q.pos[0] - c.pos[0], q.pos[1] - c.pos[1]) < G.rM * 3)) continue;
        pick.push(c);
      }
      return pick;
    });
    // pathogen B: two clones, avoiding A's 27 memory cells
    const used3 = [...e.clear];
    for (const a of naive) if (a.founder) used3.push([a.x, a.y, G.rN + G.rF + 1.2]);
    for (const m of [...memA.flat(), ...memA2.flat()]) used3.push([m.pos[0], m.pos[1], G.rM + G.rF + 2.5]);
    const famB = B_KEYS.map((_, j) => {
      const [x, y] = e.founders[`B${j}`];
      return growClone({ x, y, n: FAM, gen0: GEN0, gap: GAP, ok: okIn(G.rF), seed: 71 + j * 3, used: used3 });
    });
    // the agents the crowd draws (in drawing order: naive, then the clones)
    const ag = [];
    for (const a of naive) ag.push(a.agent = { kind: 'naive', x: a.x, y: a.y, e: 1, v: ag.length % 3, alpha: 1, src: a, founder: a.founder });
    const add = (cells, ex, j) => { for (const c of cells) ag.push(c.agent = { kind: 'fam', x: c.pos[0], y: c.pos[1], e: 2, v: c.k % 2, alpha: 0, hidden: true, cell: c, ex, j, dir: 0 }); };
    famA.forEach((c, j) => add(c, 0, j));
    famA2.forEach((c, j) => add(c, 1, j));
    famB.forEach((c, j) => add(c, 2, j));
    return { naive, famA, memA, plA, famA2, memA2, famB, agents: ag, founderAt };
  }

  /** a clone cell's place and look on its exposure's day d → false while it is not there */
  function cellState(c, d, out) {
    if (d < c.born) return false;
    let x = c.pos[0], y = c.pos[1];
    const par = c.parent;
    if (par) {
      const k = sm((d - c.born) / MOVE), from = par.pos;
      x = lerp(from[0] + (c.pos[0] - from[0]) * 0.25, c.pos[0], k);
      y = lerp(from[1] + (c.pos[1] - from[1]) * 0.25, c.pos[1], k);
    }
    out.x = x; out.y = y; out.kind = 'fam'; out.dir = 0; out.alpha = 1; out.e = 2;
    // dividing: the parent pinches toward the daughter about to appear
    for (const kid of c.kids) if (d >= kid.born - PINCH && d < kid.born) { out.kind = 'div'; out.dir = kid.dir; break; }
    if (c.dieAt != null && d >= c.dieAt) {
      // apoptosis: the cell shrinks to a faint body, which macrophages then clear (all gone by day 30)
      if (d >= c.dieAt + CLEAR[1]) return false;
      out.kind = 'dead';
      const k = (d - c.dieAt) / 2.5;
      out.alpha = lerp(1, 0.55, clamp(k, 0, 1)) * (1 - ramp(d, c.dieAt + CLEAR[0], c.dieAt + CLEAR[1]));
      out.e = lerp(1, 0, clamp(k * 2, 0, 1));
    }
    return true;
  }

  // ================================================================ render: a pure function of S
  function render() {
    if (!E) return;
    const T = time();
    const M = E.model;
    const out = { x: 0, y: 0, kind: 'fam', dir: 0, alpha: 1, e: 2 };
    // naive cells: context; they step back while a clone is the subject
    const eN = T.step < 2 ? 1 : T.step === 2 ? lerp(1, 0.55, ramp(T.day, 3.4, 5)) : 0.55;
    for (const a of M.naive) {
      const ag = a.agent;
      ag.e = eN;
      ag.hidden = false;
      if (a.founder) {
        const j = +a.founder[1];
        if (a.founder[0] === 'A') ag.hidden = T.ex > 0 || T.D[0] >= SEL[j];
        else ag.hidden = T.ex === 2 && T.D[2] >= SEL_B[j];
      } else if (a.under) {
        // a neighbour under a founder's helper or piece steps aside while the founder is drawn
        const j = +a.under[1];
        ag.hidden = a.under[0] === 'A' ? T.ex === 0 && T.D[0] >= SEL[j] && T.D[0] < GEN0 + 0.7 : T.ex === 2 && T.D[2] >= SEL_B[j] && T.D[2] < GEN0 + 0.7;
      }
    }
    let nFit = 0;
    for (const ag of M.agents) {
      if (ag.kind === 'naive') continue;
      const c = ag.cell, d = T.D[ag.ex], w = T.W[ag.ex];
      const isMem = ag.ex === 0 && c.memAt != null, isPl = ag.ex === 0 && c.plasmaAt != null;
      let on = w > 0.004 && d >= 0 && cellState(c, d, out);
      // the founder is drawn in SVG while it is selected; memory and plasma cells leave the crowd for SVG
      if (on && ag.ex === 0 && c.k === 0 && d < GEN0) on = false;
      if (on && ag.ex === 2 && c.k === 0 && d < GEN0) on = false;
      if (on && isMem && d >= c.memAt) on = false;
      if (on && isPl && d >= c.plasmaAt) on = false;
      if (on && ag.ex === 1 && E.model.memA2[ag.j].includes(c) && T.ex === 2) on = false;
      if (!on) { ag.hidden = true; ag.alpha = 0; continue; }
      const m = G.rF + 1;
      if (E.keep.some((b) => out.x > b.x0 - m && out.x < b.x1 + m && out.y > b.y0 - m && out.y < b.y1 + m)) { ag.hidden = true; ag.alpha = 0; continue; }
      ag.hidden = false;
      ag.kind = out.kind; ag.x = out.x; ag.y = out.y; ag.dir = out.dir;
      ag.alpha = out.alpha * w;
      // the first clones step back a little while their plasma cells are the subject (step 4 on)
      ag.e = ag.ex === 0 && out.kind !== 'dead' ? (T.step === 3 ? lerp(2, 1.45, ramp(S.p, 0.05, 0.35)) : T.step >= 4 ? 1.45 : 2) : out.e;
      if (out.kind !== 'dead' && ag.ex === T.ex) nFit++;
    }
    // a growing clone covers the naive cells it grows over (they step aside under it)
    const grid = new Map(), cs = 2 * G.rF + 2;
    const keyOf = (x, y) => `${Math.floor(x / cs)},${Math.floor(y / cs)}`;
    for (const ag of M.agents) if (ag.kind !== 'naive' && !ag.hidden && ag.alpha > 0.3 && ag.kind !== 'dead') {
      const k = keyOf(ag.x, ag.y);
      (grid.get(k) || grid.set(k, []).get(k)).push(ag);
    }
    for (const m of E.mem) m.on = T.ex > 0 || T.D[0] >= m.c.memAt;
    for (const m of E.mem2) m.on = T.ex === 2;
    const memOn = [...E.mem, ...E.mem2].filter((m) => m.on && !(T.ex === 2 && m.pale && false));
    for (const a of M.naive) {
      if (a.founder || a.agent.hidden) continue;
      const i0 = Math.floor(a.x / cs), j0 = Math.floor(a.y / cs);
      let hit = false;
      for (let i = i0 - 1; i <= i0 + 1 && !hit; i++) for (let j = j0 - 1; j <= j0 + 1 && !hit; j++) {
        for (const ag of grid.get(`${i},${j}`) || []) if (within(ag.x - a.x, ag.y - a.y, G.rF + G.rN + 0.6)) { hit = true; break; }
      }
      if (!hit) for (const m of memOn) if (within(m.c.pos[0] - a.x, m.c.pos[1] - a.y, G.rM + G.rN + 2)) { hit = true; break; }
      a.agent.hidden = hit;
    }
    // what the card counts: the drawn cells whose receptor fits the pathogen of this exposure
    if (T.ex === 0) {
      const d = T.D[0];
      nFit += M.memA.flat().filter((c) => d >= c.memAt).length + M.plA.flat().filter((c) => d >= c.plasmaAt && d < c.endAt).length;
      if (d < GEN0) nFit = 3;
    } else if (T.ex === 1) nFit += 18 + (T.D[1] >= 2.6 ? 6 : 0);
    else if (T.D[2] < GEN0) nFit = 2;
    if (E.count[T.ex] && E.countShown[T.ex] !== nFit) { E.countShown[T.ex] = nFit; E.count[T.ex].textContent = String(nFit); }
    // clock: never backward within an exposure
    const dd = Math.floor(T.day + 1e-6);
    const clk = T.step === 0 ? 'Before infection' : T.ex === 0 ? `Day ${dd}` : T.ex === 1 ? `Months later · Day ${dd}` : `Pathogen B · Day ${dd}`;
    E.clock.set(clk);
    // charts: the measured count's playhead (first exposure), the illustrative windows' (later)
    if (E.meas) {
      const d0 = T.ex === 0 ? T.D[0] : 30;
      E.meas.cursor.set(d0);
      E.meas.clip.setAttribute('width', fx(Math.max(0, E.meas.X(d0) - E.meas.x0 + 2)));
      if (E.meas.hitDay !== d0) {
        E.meas.hitDay = d0;
        const n = Math.floor(d0 / 0.5), P = E.meas.pts.slice(0, n + 1), q = d0 / 0.5 - n;
        if (q > 1e-6 && n + 1 < E.meas.pts.length) P.push(E.meas.pts[n].map((v, k) => lerp(v, E.meas.pts[n + 1][k], q)));
        E.meas.hit.setAttribute('d', F.polyD(P.length > 1 ? P : [P[0], [P[0][0] + 1, P[0][1]]]));
      }
    }
    if (E.ill) {
      E.ill.wins.forEach((w, i) => {
        const d = i === 0 ? 30 : T.D[i] < 0 ? 0 : T.D[i];
        w.cursor.set(d);
        w.clip.setAttribute('width', fx(Math.max(0, w.X(d) - w.x0 + 2)));
      });
    }
    cr?.draw();
  }
  // while the stepper primes its timeline (every step rendered to its end and back to its start) the
  // drawing would be redone at every step and none of it seen: S is kept and drawn once after (prime())
  let priming = false, primed = false;
  const put = (o) => { Object.assign(S, o); if (priming) primed = true; else render(); };
  const prime = (build) => { priming = true; try { build(); } finally { priming = false; } if (primed) { primed = false; render(); } };

  // ================================================================ drawing
  function draw(root, L) {
    names.hide();
    G = geom(L.name);
    const e = { L, root, keep: [], clear: [], count: [], countShown: [] };
    E = e;
    // the node's geometry (drawn on the crowd's canvas, under the cells)
    e.info = F.lymphNode(g(null), G.node);
    const fol = e.info.follicles, N = G.node;
    // a cell whose outline reaches r from (x, y) lies inside the capsule (the bean, its dent at the hilum
    // included) and keeps CAP clear of its line; a follicle is cut off along the capsule, so this, not
    // the follicle's disc, bounds the cells placed in it
    e.inNode = (x, y, r) => e.info.inside(x, y, r + CAPSULE_LW / 2 + CAP);
    e.hil = e.info.hilum;
    e.medulla = [e.hil[0] - N.rx * 0.2, e.hil[1] + 6, N.rx * 0.12];
    // the founders: a spot in each of their follicles, toward the node's centre
    e.founders = {};
    G.famF.forEach((fi, j) => { const f = fol[fi]; const a = Math.atan2(N.cy - f.y, N.cx - f.x); e.founders[`A${j}`] = [f.x + Math.cos(a) * f.r * 0.34, f.y + Math.sin(a) * f.r * 0.34]; });
    G.famB.forEach((fi, j) => { const f = fol[fi]; const a = Math.atan2(N.cy - f.y, N.cx - f.x); e.founders[`B${j}`] = [f.x + Math.cos(a) * f.r * 0.3, f.y + Math.sin(a) * f.r * 0.3]; });
    // layers
    e.hits = g(root, { class: 'cs-hits' });
    e.art = g(root, { class: 'cs-art' });
    e.src = g(root, { class: 'cs-srcs' });
    e.magG = g(root, { class: 'cs-mag' });
    e.cardG = g(root, { class: 'cs-card' });
    e.chartG = g(root, { class: 'cs-chart' });
    e.labs = g(root, { class: 'cs-labs' });
    e.magLabs = g(e.labs, { class: 'cs-maglabs' });
    e.hud = g(root, { class: 'cs-hud' });
    // the clock (a readout: it stays while a name card is open)
    e.clock = F.clock(e.hud, { x: G.clock[0], y: G.clock[1], value: 'Before infection' });
    // its name target: a fixed box, so the hit area does not follow the text as it changes
    const ch = el('rect', { x: G.clock[0] - 4, y: G.clock[1] - 20, width: G.compact ? 150 : 190, height: 28, fill: 'transparent' }, e.hud);
    names.add(ch, nm('clock', INK.type, { pad: 0 }));
    keepBox(e, { x0: G.clock[0] - 4, x1: G.clock[0] + 250, y0: G.clock[1] - 22, y1: G.clock[1] + 8 });
    drawPlace(e);
    drawField(e);
    drawCard(e);
    drawMagnifier(e);
    drawCharts(e);
    drawFieldLabels(e);
    // the crowd: placed clear of every label box and SVG subject
    e.clones = [e.founders.A0, e.founders.A1, e.founders.A2, e.founders.B0, e.founders.B1];
    e.model = buildModel(e);
    drawMemory(e);
    drawClones(e);
    if (!cr || crLay !== L.name) {
      cr?.destroy();
      const k = { r: G.rN };
      cr = F.crowd(ctx, {
        names,
        ground: (p) => F.lymphNode(p, G.node),
        kinds: {
          naive: { draw: F.bCell, opts: { ...k, bcr: false }, variants: 3, name: NAMES.naive[0], gloss: NAMES.naive[1], fill: bText },
          fam: { draw: F.bCell, opts: { r: G.rF, bcr: false }, variants: 2, emph: ['faint', 'context', 'subject'] },
          div: { draw: F.bCell, opts: { r: G.rF * DIV_R, state: 'dividing' }, dirs: 8, dirKey: 'ang' },
          dead: { draw: F.apoptoticBody, opts: { r: G.rF * 0.8, entity: 'bCell', lw: 1 }, variants: 2, emph: ['faint', 'context'] },
        },
      });
      crLay = L.name;
    }
    cr.layout(root, L, e.model.agents);
    scene.length = 0;
    scene.push(cr.canvas, root);
    render();
  }
  function keepBox(e, b, m = 0) { e.keep.push({ x0: b.x0 - m, x1: b.x1 + m, y0: b.y0 - m, y1: b.y1 + m }); }
  function keepText(e, node, m = 4) {
    try { const b = node.getBBox(); if (b.width) keepBox(e, { x0: b.x, x1: b.x + b.width, y0: b.y, y1: b.y + b.height }, m); } catch { /* not rendered */ }
  }
  const hidden = (n) => { F.setAlpha(n, 0); return n; };

  // ---- the place: follicles' name targets, the node's name
  function drawPlace(e) {
    for (const f of e.info.follicles) {
      const c = el('circle', { cx: fx(f.x), cy: fx(f.y), r: fx(f.r), fill: 'transparent' }, e.hits);
      names.add(c, nm('fol', bText, { pad: 0 }));
    }
    const cp = F.caps(e.labs, G.caps.x, G.caps.y, 'Lymph node', { fill: F.tone('lymph').text });
    keepText(e, cp, 4);
  }

  // ---- the field's SVG subjects: pieces, the dendritic cell, founders and their helpers, plasma cells
  function drawField(e) {
    const N = G.node, info = e.info, C = !!G.compact;
    e.f = {};
    // virus A's pieces drifting in under the capsule (first time) and again (second time, met by antibody)
    const pieceSpots = (n, seed) => {
      const R = rng(seed), out = [];
      const angs = [180, -141, -90, -30, 141, 90, 30];
      for (let i = 0; i < n; i++) {
        const deg = angs[i % angs.length] + (R() - 0.5) * 8;
        const rim = info.rim(deg);
        const k = 0.86;
        out.push({ rest: [N.cx + (rim[0] - N.cx) * k, N.cy + (rim[1] - N.cy) * k], from: [N.cx + (rim[0] - N.cx) * 1.12, N.cy + (rim[1] - N.cy) * 1.12], rot: R() * 60 });
      }
      return out;
    };
    e.cloneL = g(e.art, { class: 'cs-clones' });   // under the pieces, founders, plasma and memory cells
    const nP = C ? 5 : 7;
    e.f.piecesA = pieceSpots(nP, 3).map((s, i) => {
      const w = g(e.art, { class: 'cs-piece' });
      const inner = g(w, { transform: `translate(${fx(s.rest[0])},${fx(s.rest[1])})` });
      F.virus(inner, { x: 0, y: 0, r: G.rV, spikes: 9, ang: s.rot });
      names.add(w, nm('piece', ROLE.hot.text, { pad: 4 }));
      e.clear.push([s.rest[0], s.rest[1], G.rV * 1.5 + G.rN + 1]);
      return { w, s, abs: null };
    });
    e.f.piecesA2 = pieceSpots(nP, 9).map((s) => {
      const w = g(e.art, { class: 'cs-piece' });
      const inner = g(w, { transform: `translate(${fx(s.rest[0])},${fx(s.rest[1])})` });
      F.virus(inner, { x: 0, y: 0, r: G.rV, spikes: 9, ang: s.rot });
      const abs = g(inner);
      for (const a of [-60, 70]) { const [ax, ay] = polar(0, 0, G.rV * 1.55, a + s.rot); F.yPin(abs, { x: ax, y: ay, ang: a + s.rot, size: G.rV * 1.05, variant: 'antibody' }); }
      names.add(w, nm('piece', ROLE.hot.text, { pad: 4 }));
      e.clear.push([s.rest[0], s.rest[1], G.rV * 1.5 + G.rN + 1]);
      return { w, s, abs };
    });
    e.f.bact = pieceSpots(C ? 4 : 5, 17).map((s) => {
      const w = g(e.art, { class: 'cs-bact' });
      const inner = g(w, { transform: `translate(${fx(s.rest[0])},${fx(s.rest[1])})` });
      F.bacterium(inner, { x: 0, y: 0, len: G.rB[0], w: G.rB[1], ang: s.rot * 3, flagella: 0 });
      names.add(w, nm('bact', F.tone('bacteria').text, { pad: 4 }));
      e.clear.push([s.rest[0], s.rest[1], G.rB[0] * 0.6 + G.rN + 1]);
      return { w, s };
    });
    // the dendritic cell: in from the capsule's far side, carrying a piece, into the T-cell zone (context)
    {
      const rest = [N.cx - N.rx * (C ? 0.08 : 0.12), N.cy + N.ry * (C ? 0.14 : 0.04)];
      const rim = info.rim(165);
      const w = g(e.art, { class: 'cs-dc' });
      const inner = g(w, { transform: `translate(${fx(rest[0])},${fx(rest[1])})` });
      const dc = F.dendritic(inner, { x: 0, y: 0, r: G.dcR, state: 'mature', arms: 5, seed: 4, emph: 'context' });
      const tip = dc.edge(-40, 1);
      F.virus(inner, { x: tip[0] + 2, y: tip[1] - 2, r: G.rV * 0.85, spikes: 8 });
      names.add(w, nm('dc', F.tone('dc').text));
      e.f.dc = { w, rest, from: [rim[0] + 6, rim[1]] };
      e.clear.push([rest[0], rest[1], G.dcR * 2 + G.rN]);
    }
    // founders: the selected cell, the piece it holds, its key, and a helper T cell's "+" beside it
    e.footprint = {};
    const founder = (key, pos, kind, holdKind, idx) => {
      const w = g(e.art, { class: `cs-${kind}` });
      const [x, y] = pos, r = G.rS;
      const cell = g(w);
      F.bCell(cell, { x, y, r, bcr: C ? 6 : 8, emph: 'subject' });
      const kc = polar(x, y, r + (C ? 6 : 8), -90);
      F.cloneKey(cell, { x: kc[0], y: kc[1], r: C ? 3.8 : 4.8, shape: key });
      const [px, py] = polar(x, y, r + G.rV + 2, -30);
      if (holdKind === 'virus') F.virus(cell, { x: px, y: py, r: G.rV, spikes: 9 });
      else F.bacterium(cell, { x: px + 2, y: py, len: G.rB[0] * 0.9, w: G.rB[1], ang: -30, flagella: 0 });
      names.add(cell, nm(kind, bText));
      const help = g(w);
      const [hx, hy] = polar(x, y, r + G.rH + 1.5, 150);
      F.helperT(help, { x: hx, y: hy, r: G.rH, state: 'resting' });
      const [chx, chy] = polar(x, y, r + 1, 128);
      F.chip(help, { x: chx, y: chy, r: C ? 4.6 : 5.6, sign: 1, state: 'on' });
      names.add(help, nm('helper', F.tone('cd4').text));
      e.footprint[`${kind === 'founder' ? 'A' : 'B'}${idx}`] = [[x, y, r + 1], [hx, hy, G.rH + 1], [px, py, G.rV * 1.4], [kc[0], kc[1], 6]];
      e.clear.push([x, y, (G.compact ? 3.6 : 4.6) * 2.1 + G.rF + 1]);
      return { w, cell, help, x, y, r };
    };
    e.f.foundA = A_KEYS.map((k, j) => founder(k, e.founders[`A${j}`], 'founder', 'virus', j));
    e.f.foundB = B_KEYS.map((k, j) => founder(k, e.founders[`B${j}`], 'founderB', 'bact', j));
    // plasma cells in the medulla, by the hilum; two leave through it for the bone marrow
    const m = e.medulla;
    const spots = C ? [[-4, -20, 200], [10, 8, 160], [-14, 30, 190], [14, -36, 205], [-24, -2, 170], [2, 44, 185]]
      : [[-10, -36, 200], [14, -6, 160], [-20, 26, 190], [20, 40, 205], [-40, -4, 170], [0, 64, 185]];
    e.f.plasma = spots.map(([dx, dy, a]) => {
      const w = g(e.art, { class: 'cs-plasma' });
      const x = m[0] + dx, y = m[1] + dy;
      const inner = g(w, { transform: `translate(${fx(x)},${fx(y)})` });
      F.plasmaCell(inner, { x: 0, y: 0, r: G.rP, ang: a, secreting: true, emph: 'subject' });
      names.add(w, nm('plasma', bText));
      return { w, inner, x, y };
    });
    e.clear.push([m[0], m[1] + 14, m[2] + G.rP * 2.6]);
    // the way out: through the hilum, toward the bone marrow
    const ex = e.hil;
    e.f.arrow = g(e.art, { class: 'cs-arrow' });
    F.arrow(e.f.arrow, [[ex[0] - N.rx * 0.08, ex[1] + 6], [ex[0] + (C ? 14 : 26), ex[1] + 2]], { color: INK.lead, w: 1.4 });
    e.f.exit = [ex[0] + (C ? 10 : 22), ex[1] + 2];
  }

  // ---- memory cells (SVG, with their keys) and the clones' marks (key chips, name targets)
  function drawMemory(e) {
    const M = e.model, r = G.rM, kr = Math.max(2.6, r * 0.42);
    const mk = (c, j, kind) => {
      const w = g(e.art, { class: 'cs-memory' });
      const live = g(w), pale = g(w);
      for (const [p, emph] of [[live, 'subject'], [pale, 'context']]) {
        F.bCell(p, { x: c.pos[0], y: c.pos[1], r, state: 'memory', bcr: false, emph });
        const kg = g(p, { opacity: emph === 'subject' ? 1 : 0.6 });
        F.cloneKey(kg, { x: c.pos[0] + r * 0.95, y: c.pos[1] - r * 0.95, r: kr, shape: A_KEYS[j] });
      }
      F.setAlpha(pale, 0);
      names.add(w, nm(kind, bText));
      return { w, live, pale, c, j };
    };
    e.mem = M.memA.flatMap((cells, j) => cells.map((c) => mk(c, j, 'memory')));
    e.mem2 = M.memA2.flatMap((cells, j) => cells.map((c) => mk(c, j, 'memory')));
  }
  function drawClones(e) {
    const M = e.model, kr = G.compact ? 3.6 : 4.6;
    const fam = (cells, shape, ex) => {
      const c0 = cells[0].pos;
      const ext = Math.max(...cells.map((c) => Math.hypot(c.pos[0] - c0[0], c.pos[1] - c0[1]))) + G.rF;
      const w = g(e.cloneL, { class: 'cs-clone' });
      keyChip(w, { x: c0[0], y: c0[1], r: kr, shape });
      const hit = el('circle', { cx: fx(c0[0]), cy: fx(c0[1]), r: fx(ext), fill: 'transparent' }, w);
      const word = KEY_WORD[shape];
      names.add(w, {
        kind: 'cs-clone', fill: bText,
        name: () => (stepper?.index === 4 ? `What is left of the ${word}-key clone` : `The ${word}-key clone`),
        gloss: () => (stepper?.index === 4 ? 'Most of its cells died by apoptosis and were cleared by macrophages; six remain as memory cells.' : ex === 1 ? 'Its memory cells divide again, sooner and faster than the first time.' : 'Copies of one selected B cell. Every daughter keeps its receptor, so every one fits the same piece.'),
        pad: 0,
      });
      return { w, hit, c0, ext };
    };
    e.clonesA = M.famA.map((cells, j) => fam(cells, A_KEYS[j], 0));
    e.clonesA2 = M.famA2.map((cells, j) => fam([{ pos: e.founders[`A${j}`] }, ...cells], A_KEYS[j], 1));
    e.clonesB = M.famB.map((cells, j) => fam(cells, B_KEYS[j], 2));
  }

  // ---- the pathogen card: what arrived, and how many drawn cells fit it (the demo beside the real)
  function drawCard(e) {
    const C = G.card, cmp = !!G.compact;
    e.cards = [0, 1, 2].map((ex) => {
      const w = g(e.cardG, { class: 'cs-cardx' });
      const ix = C.x + 24, iy = C.y + 26;
      const icon = g(w);
      if (ex < 2) {
        const r = 15;
        F.virus(icon, { x: ix, y: iy, r, spikes: 3, ang: -90 });
        [-90, 30, 150].forEach((a, i) => epitope(icon, { from: polar(ix, iy, r * 0.98, a), ang: a, len: 3, shape: A_KEYS[i], r: 4.8 }));
      } else {
        F.bacterium(icon, { x: ix, y: iy, len: 40, w: 16, ang: 0, flagella: 0 });
        epitope(icon, { from: [ix - 8, iy - 8], ang: -90, len: 3, shape: 'diamond', r: 4.8, stalk: F.tone('bacteria').line });
        epitope(icon, { from: [ix + 9, iy + 8], ang: 90, len: 3, shape: 'star', r: 4.6, stalk: F.tone('bacteria').line });
      }
      names.add(icon, nm(ex < 2 ? 'piece' : 'bact', ex < 2 ? ROLE.hot.text : F.tone('bacteria').text, { pad: 4 }));
      const tx = C.x + 60;
      F.text(w, tx, C.y + 20, ex === 0 ? 'Virus A' : ex === 1 ? 'Virus A, again' : 'Bacterium B', 'fk-name');
      F.text(w, tx, C.y + 38, ex < 2 ? '3 different pieces' : '2 different pieces', 'fk-gloss', { fill: INK.type2 });
      const cx = C.two ? C.x + (G.name === 'tablet' ? 300 : 182) : tx;
      const cy = C.two ? C.y : C.y + 52;
      const t = F.text(w, cx, cy + 20, [[`${ex === 1 ? 18 : ex === 0 ? 3 : 2}`], [' cells drawn fit it']], 'fk-name', { fill: bText });
      e.count[ex] = t.querySelector('tspan') || t;
      e.countShown[ex] = null;
      // the ratios are per piece (one drawn cell fits each), as the real one is per fragment
      const demo = ex === 1 ? 'at the start: 18 memory cells' : ex === 2 ? `at the start: 2 ${cmp ? '' : 'naive '}cells, 1 of ${G.nNaive} per piece` : `at the start: 1 of ${G.nNaive} naive cells per piece`;
      const real = ex === 1 ? 'the first time: 3' : cmp ? 'in a body: about 1 in 100,000 per piece' : 'in a body: roughly 1 in 100,000 per piece';
      F.lines(w, cx, cy + 38, [demo, real], 'fk-gloss', { fill: INK.type2 });
      if (ex) hidden(w);
      return w;
    });
    e.cards.forEach((w) => keepText(e, w, 6));
    hidden(e.cards[0]);
  }

  // ================================================================ the magnifier: one scene per step
  function drawMagnifier(e) {
    const M = G.mag;
    const mg = F.magnifier(e.magG, { x: M.x, y: M.y, w: M.w, h: M.h });
    e.mg = mg;
    const I = mg.inner;
    const k = Math.min(M.w / 436, M.h / 316);
    const ml = e.magLabs;
    const title = (p, s) => F.caps(p, M.x + 12, M.y + (G.compact ? 20 : 24), s, { fill: INK.type2 });
    e.mag = {};
    e.magL = {};
    // ---- the fit (steps 1, 2): five receptors round where the virus will be
    {
      const scene = g(I), labs = g(ml);
      const cx = M.x + M.w / 2, vr = 46 * k, vy = M.y + M.h - 84 * k;
      const sr = 12 * k, rc = 23 * k, len = 12 * k;
      const angs = Array.from({ length: 10 }, (_, i) => -162 + i * 36);
      const shapes = ['triangle', 'square', 'circle', 'triangle', 'square', 'circle', 'triangle', 'square', 'circle', 'square'];
      const vir = g(scene, { class: 'cs-mvirus' });
      F.virus(vir, { x: cx, y: vy, r: vr, spikes: 10, ang: angs[0] });
      const recL = g(scene), virK = g(scene);
      const keys = angs.map((a, i) => epitope(vir, { from: polar(cx, vy, vr * 0.98, a), ang: a, len, shape: shapes[i], r: sr, keyP: virK }));
      names.add(vir, nm('piece', ROLE.hot.text));
      names.add(virK, nm('epi', ROLE.hot.text, { pad: 2 }));
      const cells = ['pentagon', 'square', 'circle', 'triangle', 'star'];
      const recs = cells.map((shape, i) => {
        const a = angs[i], fit = shape === shapes[i];
        const w = g(recL, { class: 'cs-rec' });
        const body = g(w);
        const K = keys[i];
        const ks = keySocket(body, { x: K[0], y: K[1], ang: a, shape, r: sr });
        const cc = polar(ks.back[0], ks.back[1], 8 * k + rc, a);
        const cellG = g(body);
        F.bCell(cellG, { x: cc[0], y: cc[1], r: rc, bcr: false });
        stem(body, ks.back, polar(cc[0], cc[1], rc - 1, a + 180), 4 * k + 0.4);
        body.insertBefore(cellG, body.firstChild);
        names.add(body, nm('rcpt', ROLE.gold.text, { pad: 2 }));
        const vm = g(body);
        const side = polar(cc[0], cc[1], rc + 6 + 6 * k, a);
        F.verdictMark(vm, { x: side[0], y: side[1], kind: fit ? 'yes' : 'no', s: Math.max(8, 10 * k), color: fit ? INK.type : INK.type3 });
        const out1 = 34 * k, out2 = 22 * k;
        return { w, body, vm, a, fit, K, cc, out1, out2 };
      });
      e.mag.fit = { scene, vir: [vir, virK], recs, labs, vy, vr, cx };
      const tl1 = title(labs, 'Naive B cells, magnified');
      const tl2 = title(labs, 'Virus A meets their receptors');
      const ly = M.y + (G.compact ? 42 : 52);
      const fitR = recs[1], miss = recs[4];
      const sock = (r, dx) => [r.K[0] + dx, r.K[1] - 6 * k];
      const r1 = recs[1], [u1x, u1y] = [Math.cos(r1.a * F.D2R), Math.sin(r1.a * F.D2R)];
      const one = F.label(labs, { x: M.x + 12, y: ly, name: G.compact ? 'One kind each' : 'One kind of receptor', gloss: G.compact ? [] : ['per cell, made at random'], fill: bText, to: [r1.K[0] + u1x * r1.out1 - 15 * k, r1.K[1] + u1y * r1.out1 - 6 * k] });
      const none = F.text(labs, cx, vy + 4, 'no pathogen yet', 'fk-gloss', { anchor: 'middle', fill: INK.type3 });
      const yes = F.label(labs, { x: M.x + 12, y: ly, name: 'Shape fits', gloss: G.compact ? [] : ['the cell holds on'], fill: bText, to: sock(fitR, -14 * k) });
      const no = F.label(labs, { x: M.x + M.w - 12, y: ly, anchor: 'end', name: 'No fit', gloss: G.compact ? [] : ['it lets go'], fill: INK.type2, to: [miss.K[0] + Math.cos(miss.a * F.D2R) * miss.out2 + 12 * k, miss.K[1] + Math.sin(miss.a * F.D2R) * miss.out2 - 8 * k] });
      const foot = F.text(labs, M.x + M.w - 12, M.y + M.h - 10, G.compact ? '5 drawn; a body has over 100 million' : '5 kinds drawn; a body has over 100 million', 'fk-gloss', { anchor: 'end', fill: INK.type2 });
      // the demo beside the real, in the corner the virus leaves free: one fitting cell per piece is drawn
      const fl = G.compact ? ['drawn: 1 per piece', 'in a body: many'] : G.name === 'tablet' ? ['1 cell drawn per piece; in a body,', 'many different cells fit each one'] : ['1 cell drawn per piece;', 'in a body, many different', 'cells fit each one'];
      const foot2 = F.lines(labs, M.x + 12, M.y + M.h - 10 - (fl.length - 1) * 16, fl, 'fk-gloss', { fill: INK.type2 });
      Object.assign(e.magL, { tl1, tl2, one: one.grp, none, yes: yes.grp, no: no.grp, foot, foot2 });
    }
    // ---- the clone (step 3): one selected cell, again and again
    {
      const scene = g(I), labs = g(ml);
      const shape = A_KEYS[G.src];
      const gens = G.compact ? [1, 2, 4, 8, 16] : [1, 2, 4, 8, 16, 32];
      const x0 = M.x + 30 * k + 10, x1 = M.x + M.w - 22 * k - 6, step = (x1 - x0) / (gens.length - 1);
      const top = M.y + (G.compact ? 50 : 66), bot = M.y + M.h - (G.compact ? 40 : 52);
      const T = F.tone('bCell');
      let prev = [];
      const cols = [];
      gens.forEach((n, gi) => {
        const gx = x0 + gi * step;
        const rr = [17, 13, 10, 7.5, 5, 3.4][gi] * Math.max(0.7, k);
        const col = g(scene), pts = [];
        for (let q = 0; q < n; q++) pts.push([gx, n === 1 ? (top + bot) / 2 : top + ((q + 0.5) * (bot - top)) / n]);
        if (prev.length) pts.forEach((c, q) => { const pp = prev[Math.floor(q / 2)]; el('path', { d: `M${fx(pp[0] + 4)},${fx(pp[1])}C${fx((pp[0] + c[0]) / 2)},${fx(pp[1])} ${fx((pp[0] + c[0]) / 2)},${fx(c[1])} ${fx(c[0] - rr - 1)},${fx(c[1])}`, fill: 'none', stroke: INK.lead, 'stroke-width': 1 }, col); });
        pts.forEach(([px, py]) => {
          if (gi === 1) F.bCell(col, { x: px, y: py, r: rr * 1.3, state: 'dividing', ang: -80 });
          else if (rr >= 4.5) F.bCell(col, { x: px, y: py, r: rr, bcr: rr >= 13 ? 6 : false });
          else F.dot(col, px, py, rr, T);
          if (rr >= 6.5) F.cloneKey(col, { x: px + rr * 0.95 + 1, y: py - rr * 0.95 - 1, r: Math.max(2.8, rr * 0.34), shape });
        });
        const num = F.text(labs, gx, M.y + (G.compact ? 40 : 52), String(n), 'fk-name', { anchor: 'middle', fill: T.text });
        cols.push({ col, num });
        prev = pts;
      });
      names.add(scene, nm('tree', bText, { pad: 0 }));
      const t = title(labs, G.compact ? 'One cell, again and again' : 'One selected cell, again and again');
      const f1 = F.text(labs, M.x + 12, M.y + M.h - (G.compact ? 24 : 30), 'Every daughter keeps the founder’s key.', 'fk-gloss', { fill: INK.type });
      const f2 = F.text(labs, M.x + 12, M.y + M.h - (G.compact ? 8 : 12), G.compact ? '4 rounds drawn; mice: over 14' : '5 rounds drawn · in the mouse study, more than 14 in a week', 'fk-gloss', { fill: INK.type2 });
      e.mag.tree = { scene, cols, labs, t, f1, f2 };
    }
    // ---- plasma cells (step 4): the receptor, set free
    {
      const scene = g(I), labs = g(ml);
      const shape = A_KEYS[G.src];
      const py = M.y + M.h * 0.56;
      const pr = 40 * k, px = M.x + 22 * k + pr;
      const pc = g(scene);
      F.plasmaCell(pc, { x: px, y: py, r: pr, ang: 180, secreting: false });
      F.cloneKey(pc, { x: px - pr * 0.6, y: py - pr * 0.9, r: 5 * k + 1, shape });
      names.add(pc, nm('plasma', bText));
      const vr = 34 * k, vx = M.x + M.w - 30 * k - vr * 1.6, vy = py + 4 * k;
      const vir = g(scene);
      const angs = [180, 240, 300, 0, 60, 120];
      const others = A_KEYS.filter((q) => q !== shape);
      const shp = [shape, others[0], shape, others[1], shape, others[0]];
      F.virus(vir, { x: vx, y: vy, r: vr, spikes: 6, ang: 180 });
      const abL = g(scene), virK = g(scene);
      const keys = angs.map((a, i) => epitope(vir, { from: polar(vx, vy, vr * 0.98, a), ang: a, len: 9 * k, shape: shp[i], r: 9 * k, keyP: virK }));
      names.add(vir, nm('piece', ROLE.hot.text));
      names.add(virK, nm('epi', ROLE.hot.text, { pad: 2 }));
      // the docked antibodies: one per square piece; in flight: two more on their way
      const sr = 7.5 * k, arm = 14 * k;
      const docked = [], flying = [];
      keys.forEach((K, i) => {
        if (shp[i] !== shape) return;
        const a = angs[i];
        const hinge = polar(K[0], K[1], 1.85 * sr + arm, a);   // one tip's recess on the key
        const w = g(abL, { class: 'cs-abdock' });
        abY(w, { x: hinge[0], y: hinge[1], ang: a + 148, shape, r: sr, arm });
        names.add(w, nm('ab', ROLE.ab.text, { pad: 2 }));
        docked.push(w);
      });
      for (let q = 0; q < 2; q++) {
        const w = g(abL, { class: 'cs-abfly' });
        const at0 = [px + pr * 1.25 + q * 26 * k, py - 30 * k + q * 46 * k];
        abY(w, { x: at0[0], y: at0[1], ang: q ? 10 : -14, shape, r: sr, arm });
        names.add(w, nm('ab', ROLE.ab.text, { pad: 2 }));
        flying.push({ w, from: [px - at0[0] + pr * 0.4, py - at0[1]] });
      }
      const t = title(labs, G.compact ? 'Plasma cell, magnified' : 'A plasma cell, magnified');
      const ly = M.y + (G.compact ? 42 : 52);
      const l1 = F.label(labs, { x: M.x + 12, y: ly, name: 'Plasma cell', gloss: G.compact ? [] : ['secretes its receptor'], fill: bText, to: [px - pr * 0.2, py - pr * 0.72] });
      const l2 = F.label(labs, { x: M.x + M.w - 12, y: ly, anchor: 'end', name: 'Antibody', gloss: G.compact ? [] : ['two arms, each the same socket, set free'], fill: ROLE.ab.text, to: [keys[2][0] - 2, keys[2][1] - 24 * k] });
      const f1 = F.text(labs, M.x + M.w - 12, M.y + M.h - 10, G.compact ? 'Coated virus is cleared' : 'Coated virus can no longer infect; it is cleared', 'fk-gloss', { anchor: 'end', fill: INK.type2 });
      e.mag.plasma = { scene, labs, docked, flying, t, l1: l1.grp, l2: l2.grp, f1 };
    }
    // ---- contraction (step 5): each clone counted, then memory against the start
    {
      const scene = g(I), labs = g(ml);
      const cmp = !!G.compact;
      const cols = cmp ? 12 : 15, cell = cmp ? 6 : 7, gp = cmp ? 1.6 : 1.8, tw = cols * (cell + gp);
      const gx = (M.w - 3 * tw) / 4;
      const mem = F.tone('bCell');
      const tal = A_KEYS.map((key, j) => {
        const tx = M.x + gx + j * (tw + gx), ty = M.y + (cmp ? 52 : 64);
        F.cloneKey(scene, { x: tx + 5, y: ty - 12, r: cmp ? 4 : 4.6, shape: key });
        const lab = F.text(labs, tx + 14, ty - 7, [[`${FAM}`], [' → '], [`${FAM}`]], 'fk-gloss', { fill: INK.type });
        const tly = F.tally(scene, { x: tx, y: ty, groups: [{ n: FAM, role: mem }, { n: 0, role: 'empty' }], cols, cell, gap: gp, shape: 'dot' });
        names.add(tly.grp, nm('tally', bText, { pad: 0 }));
        return { tly, lab: lab.querySelectorAll('tspan')[2] || lab };
      });
      const rows = Math.ceil(FAM / cols);
      const oy = M.y + (cmp ? 52 : 64) + rows * (cell + gp) + (cmp ? 24 : 34);
      const mr = cmp ? 5 : 6.5, ms = mr * 2 + 3;
      const memL = F.text(labs, M.x + 14, oy, '18 memory cells', 'fk-name', { fill: mem.text });
      const memG = g(scene);
      for (let q = 0; q < 18; q++) F.bCell(memG, { x: M.x + 14 + mr + 2 + (q % 9) * ms, y: oy + 14 + mr + Math.floor(q / 9) * ms, r: mr, state: 'memory', bcr: false });
      names.add(memG, nm('memory', bText, { pad: 0 }));
      const sx = M.x + 14 + 9 * ms + (cmp ? 16 : 34);
      const stL = F.text(labs, sx, oy, '3 at the start', 'fk-name', { fill: INK.type2 });
      const stG = g(scene);
      for (let q = 0; q < 3; q++) F.bCell(stG, { x: sx + mr + 2 + q * ms, y: oy + 14 + mr, r: mr, bcr: false, emph: 'context' });
      const t = title(labs, 'Each clone: most die, a few remain');
      e.mag.tally = { scene, labs, tal, memL, memG, stL, stG, t };
    }
    // ---- the second time (step 6): every receptor that reaches it fits, and antibody stands ready
    {
      const scene = g(I), labs = g(ml);
      const cx = M.x + M.w / 2, vr = 46 * k, vy = M.y + M.h - 84 * k;
      const sr = 12 * k, rc = 23 * k, len = 12 * k;
      const angs = Array.from({ length: 10 }, (_, i) => -162 + i * 36);
      const shapes = ['triangle', 'square', 'circle', 'triangle', 'square', 'circle', 'triangle', 'square', 'circle', 'square'];
      const vir = g(scene);
      F.virus(vir, { x: cx, y: vy, r: vr, spikes: 10, ang: angs[0] });
      const recL = g(scene), virK = g(scene);
      const keys = angs.map((a, i) => epitope(vir, { from: polar(cx, vy, vr * 0.98, a), ang: a, len, shape: shapes[i], r: sr, keyP: virK }));
      names.add(vir, nm('piece', ROLE.hot.text));
      names.add(virK, nm('epi', ROLE.hot.text, { pad: 2 }));
      const recs = [1, 2, 3].map((i) => {
        const a = angs[i], K = keys[i];
        const w = g(recL, { class: 'cs-rec' });
        const body = g(w);
        const cellG = g(body);
        const ks = keySocket(body, { x: K[0], y: K[1], ang: a, shape: shapes[i], r: sr });
        const cc = polar(ks.back[0], ks.back[1], 8 * k + rc, a);
        F.bCell(cellG, { x: cc[0], y: cc[1], r: rc, bcr: false, state: 'memory' });
        stem(body, ks.back, polar(cc[0], cc[1], rc - 1, a + 180), 4 * k + 0.4);
        names.add(body, nm('memory', bText, { pad: 2 }));
        const side = polar(cc[0], cc[1], rc + 6 + 6 * k, a);
        F.verdictMark(w, { x: side[0], y: side[1], kind: 'yes', s: Math.max(8, 10 * k), color: INK.type });
        return { w, a, cc, out: 40 * k };
      });
      // standing antibody on the outer pieces (0 and 4), already in the blood
      const abs = [0, 4].map((i) => {
        const a = angs[i], K = keys[i];
        const w = g(recL, { class: 'cs-abst' });
        const hinge = polar(K[0], K[1], 1.85 * sr * 0.75 + 14 * k, a);
        abY(w, { x: hinge[0], y: hinge[1], ang: a + 148, shape: shapes[i], r: sr * 0.75, arm: 14 * k });
        names.add(w, nm('ab', ROLE.ab.text, { pad: 2 }));
        return { w, a, out: 30 * k };
      });
      const t = title(labs, 'Virus A, the second time');
      const ly = M.y + (G.compact ? 42 : 52);
      const l1 = F.label(labs, { x: M.x + 12, y: ly, name: 'Memory cells', gloss: G.compact ? [] : ['every one fits'], fill: bText, to: [recs[0].cc[0] - 6 * k, recs[0].cc[1] - 23 * k - 3] });
      const ab4 = abs[1];
      const l2 = F.label(labs, { x: M.x + M.w - 12, y: ly, anchor: 'end', name: G.compact ? 'Antibody' : 'Standing antibody', gloss: G.compact ? [] : ['binds pieces at once'], fill: ROLE.ab.text, to: polar(...polar(keys[4][0], keys[4][1], 30 * k, ab4.a), 8 * k, ab4.a - 90) });
      e.mag.again = { scene, labs, vir: [vir, virK], vy, recs, abs, t, l1: l1.grp, l2: l2.grp };
    }
    // ---- bacterium B (step 7): A's memory fits none of its pieces; only B's two naive cells do
    {
      const scene = g(I), labs = g(ml);
      const cx = M.x + M.w / 2, bw = 50 * k, blen = M.w - 70 * k, by = M.y + M.h - 40 * k;
      const bac = g(scene);
      F.bacterium(bac, { x: cx, y: by + bw * 0.22, len: blen, w: bw, ang: 0, flagella: 0 });
      const recL = g(scene), bacK = g(scene);
      const n = 5, sr = 11 * k, rc = 21 * k, keysB = ['diamond', 'star', 'diamond', 'star', 'diamond'];
      const x0 = cx - blen * 0.36, dxs = (blen * 0.72) / (n - 1);
      const keys = keysB.map((shape, i) => epitope(bac, { from: [x0 + i * dxs, by + bw * 0.22 - bw / 2 + 1], ang: -90, len: 9 * k, shape, r: sr, stalk: F.tone('bacteria').line, keyP: bacK }));
      names.add(bac, nm('bact', F.tone('bacteria').text));
      names.add(bacK, nm('epi', ROLE.hot.text, { pad: 2 }));
      const cells = [{ key: 'triangle', fit: false }, { key: 'star', fit: true }, { key: 'square', fit: false }, { key: 'circle', fit: false }, { key: 'diamond', fit: true }];
      const recs = cells.map((c, i) => {
        const K = keys[i], a = -90;
        const w = g(recL, { class: 'cs-rec' });
        const body = g(w);
        const cellG = g(body);
        const off = c.fit ? 0 : 20 * k;
        const S0 = [K[0], K[1] - off];
        const ks = keySocket(body, { x: S0[0], y: S0[1], ang: a, shape: c.key, r: sr });
        const cc = polar(ks.back[0], ks.back[1], 8 * k + rc, a);
        F.bCell(cellG, { x: cc[0], y: cc[1], r: rc, bcr: false, state: c.fit ? 'resting' : 'memory', emph: c.fit ? 'subject' : 'context' });
        stem(body, ks.back, polar(cc[0], cc[1], rc - 1, a + 180), 4 * k + 0.4);
        if (!c.fit) F.setAlpha(body, 0.62);
        names.add(body, nm(c.fit ? 'founderB' : 'memoryB', bText, { pad: 2 }));
        F.verdictMark(w, { x: K[0] + sr * 1.9 + 4, y: K[1] - (c.fit ? 0 : off * 0.6), kind: c.fit ? 'yes' : 'no', s: Math.max(8, 10 * k), color: c.fit ? INK.type : INK.type3 });
        return { w, cc, fit: c.fit, out: 34 * k };
      });
      const t = title(labs, G.compact ? 'Bacterium B, magnified' : 'Bacterium B meets the cells');
      const ly = M.y + (G.compact ? 42 : 56);
      const l1 = F.label(labs, { x: M.x + 12, y: ly, name: G.compact ? 'A’s memory' : 'A’s memory cells', gloss: G.compact ? [] : ['no fit: they stay at rest'], fill: INK.type2, to: [recs[0].cc[0] - 2, recs[0].cc[1] - rc - 4] });
      const l2 = F.label(labs, { x: M.x + M.w - 12, y: ly, anchor: 'end', name: 'Naive matches', gloss: G.compact ? [] : ['B fits only these'], fill: bText, to: [recs[4].cc[0] + 2, recs[4].cc[1] - rc - 4] });
      e.mag.bact = { scene, labs, bac: [bac, bacK], recs, t, l1: l1.grp, l2: l2.grp };
    }
    // the sources: where in the field each scene is magnified from (drawn after the field's subjects)
    e.srcs = [];
  }
  function drawSources(e) {
    const M = G.mag, side = G.side;
    const fA = e.founders[`A${G.src}`], fB = e.founders.B0;
    const cl = e.clonesA[G.src], cl2 = e.clonesA2[G.src];
    const f1 = e.info.follicles[G.famF[G.src]];
    const med = e.medulla;
    const s = [
      { x: f1.x, y: f1.y, r: f1.r * 0.62 },
      { x: fA[0] + G.rS * 0.1, y: fA[1] - G.rS * 0.2, r: G.rS * 2.25 },
      { x: cl.c0[0], y: cl.c0[1], r: Math.min(cl.ext, G.sp * 6.5) },
      { x: med[0], y: med[1] + 14, r: G.rP * 2.2 },
      { x: cl.c0[0], y: cl.c0[1], r: Math.min(cl.ext, G.sp * 6.5) },
      { x: cl2.c0[0], y: cl2.c0[1], r: Math.min(cl2.ext, G.sp * 5.5) },
      { x: fB[0] + G.rS * 0.1, y: fB[1] - G.rS * 0.2, r: G.rS * 2.25 },
    ];
    e.srcs = s.map((q) => hidden(sourceLines(e.src, q, M, side)));
  }

  // ================================================================ charts (shared/chart.js, on the plate)
  function drawCharts(e) {
    const C = G.chart, cmp = !!G.compact;
    // ---- the measured count (steps 1–5)
    {
      const p = g(e.chartG, { class: 'cs-meas' });
      const ck = chartRoot(p);
      F.text(ck, C.x, C.y + 14, 'Killer T cells in mice (measured)', 'fk-name');
      F.text(ck, C.x, C.y + 32, cmp ? 'all that fit one viral fragment · log' : 'every cell that fits one viral fragment · log scale', 'fk-gloss', { fill: INK.type2 });
      if (!cmp) F.text(ck, C.x + C.w, C.y + 14, 'Source: Blattman et al. 2002', 'fk-note', { anchor: 'end', fill: INK.type3 });
      const x0 = C.x + (cmp ? 66 : 84), x1 = C.x + C.w - (cmp ? 14 : 10), y0 = C.y + 54, y1 = C.y + C.h - (cmp ? 46 : 26);
      const X = ckScale({ domain: [0, 60], range: [x0, x1] }), Y = ckScale({ type: 'log', domain: [10, 1e8], range: [y1, y0] });
      const tick = { 10: '10', 1e3: '1,000', 1e5: '100,000', 1e7: '10 million' };
      const wide = G.name === 'desktop';
      ckAxis(ck, { scale: Y, orient: 'left', at: x0, ticks: wide ? [10, 1e3, 1e5, 1e7] : [1e3, 1e5, 1e7], format: (v) => tick[v], tickSize: 0, grid: [x0, x1], labelClass: 'fk-gloss fk-num' });
      ckAxis(ck, { scale: X, orient: 'bottom', at: y1, ticks: cmp ? [0, 20, 40, 60] : [0, 10, 20, 30, 40, 50, 60], format: (d) => (d === 60 ? 'day 60' : String(d)), tickSize: 4, labelClass: 'fk-gloss fk-num' });
      const pts = [];
      for (let d = 0; d <= 60; d += 0.5) pts.push([X(d), Y(at(T1, d, true))]);
      const T = F.tone('cd8');
      const lg = g(ck);
      const id = F.uid(e.root, 'cl');
      const clip = el('rect', { x: x0 - 2, y: y0 - 12, width: 0, height: y1 - y0 + 24 }, el('clipPath', { id }, ck));
      const deep = g(lg, { 'clip-path': `url(#${id})` });
      ckLine(deep, pts, { color: T.line, width: 2.8, wipe: false });
      // the curve's hit path runs only as far as the line is drawn (render sets it); named as a group,
      // so its ring and pad refit to the drawn part at each sync
      const hitG = g(lg);
      const hit = el('path', { d: F.polyD(pts), fill: 'none', stroke: 'transparent', 'stroke-width': 14, 'stroke-linecap': 'round', 'pointer-events': 'stroke' }, hitG);
      names.add(hitG, nm('measured', T.text, { pad: 0 }));
      // the playhead runs from the peak's level down, so the values named above it are never crossed
      const cursor = ckCursor(ctx, ck, { scale: X, domain: [0, 60], step: 0.01, value: 0, y0: Y(1e7) + 3, y1, interactive: false });
      const labG = g(ck, { class: 'cs-chartlabs' });   // the values named on the curve fade while a name card is open
      e.chartLabs = [labG];
      const val = (d, v, s, dx, dy, anchor = 'start') => {
        const q = g(labG);
        el('circle', { cx: fx(X(d)), cy: fx(Y(v)), r: 3.4, fill: T.line }, q);
        F.text(q, X(d) + dx, Y(v) + dy, s, 'fk-gloss', { fill: T.text, anchor });
        return q;
      };
      const v150 = wide ? val(0, 150, '≈150', 8, 18) : val(0, 150, '≈150', -8, 8, 'end');
      const vPeak = hidden(val(8, 1e7, wide ? '≈10 million by day 8' : '≈10 million', 8, -9));
      const vMem = hidden(val(30, 5e5, cmp ? '≈500,000' : '≈500,000 memory', 7, cmp ? 20 : -12));
      if (cmp) F.text(ck, C.x, C.y + C.h - 6, 'Source: Blattman et al. 2002', 'fk-note', { fill: INK.type3 });
      e.meas = { p, X, x0, clip, cursor, v150, vPeak, vMem, pts, hit, hitDay: null };
    }
    // ---- pathogen and antibody (steps 6–7): three exposures, side by side
    {
      const p = hidden(g(e.chartG, { class: 'cs-ill' }));
      const ck = chartRoot(p);
      F.text(ck, C.x, C.y + 14, 'Pathogen and antibody', 'fk-name');
      if (!cmp) F.text(ck, C.x + 186, C.y + 14, 'Illustrative, not measured', 'fk-gloss', { fill: INK.type3 });
      else F.text(ck, C.x, C.y + 32, 'Illustrative, not measured', 'fk-gloss', { fill: INK.type3 });
      if (!cmp) F.text(ck, C.x + C.w, C.y + 14, 'Antibody timing after Pollard & Bijker 2021', 'fk-note', { anchor: 'end', fill: INK.type3 });
      const vir = F.tone('virus').line, bac = F.tone('bacteria').line, ab = ROLE.ab.line;
      const lx = C.x + (cmp ? 0 : G.name === 'tablet' ? 82 : 96), x1 = C.x + C.w - 4;
      const top = C.y + (cmp ? 74 : 62);
      const pTop = top + (cmp ? 12 : 16), pBot = pTop + (cmp ? 48 : 64), aTop = pBot + (cmp ? 16 : 16), aBot = C.y + C.h - (cmp ? 40 : 22);
      // the lanes' names, each with its line's style
      const key = (x, y, color, dash, s1, s2) => {
        ckLine(ck, [[x, y - 4.5], [x + 22, y - 4.5]], { color, width: 2.6, dash, wipe: false });
        F.text(ck, x + (cmp ? 28 : 0), y + (cmp ? 0 : 18), s1, 'fk-gloss');
        if (s2) F.text(ck, x + (cmp ? 28 : 0), y + (cmp ? 16 : 34), s2, 'fk-gloss', { fill: INK.type2 });
      };
      if (cmp) { key(C.x, C.y + 54, vir, '7 5', 'Pathogen'); key(C.x + 120, C.y + 54, ab, null, 'Antibody in the blood'); }
      else { key(C.x, pTop + 18, vir, '7 5', 'Pathogen'); key(C.x, aTop + 18, ab, null, 'Antibody', 'in the blood'); }
      // the band: enough pathogen to make you ill (the pathogen lane only)
      const YP = ckScale({ domain: [0, 1.05], range: [pBot, pTop] }), YA = ckScale({ domain: [0, 1.35], range: [aBot, aTop] });
      const b = ckBand(ck, { x0: lx, x1, y0: YP(1.05), y1: YP(ILL), color: F.tone('virus', 'faint').wash, opacity: 1 });
      b.el.classList.add('fk-ground'); b.el.setAttribute('data-fk-ground', '');
      const bandHit = el('rect', { x: lx, y: YP(1.05), width: x1 - lx, height: YP(ILL) - YP(1.05), fill: 'transparent' }, ck);
      names.add(bandHit, nm('ill', F.tone('virus').text, { pad: 0 }));
      const WIN = cmp ? ['A, first', 'A again', 'New: B'] : G.name === 'tablet' ? ['First time: A', 'A again', 'New: B'] : ['First time: A', 'A again, months later', 'New: B'];
      const gapW = cmp ? 10 : 22, ww = (x1 - lx - gapW * 2) / 3;
      // named where no curve reaches it: in the second window, whose pathogen stays under the band
      F.text(ck, lx + 2 * ww + gapW - 6, YP(1.05) + 15, cmp ? 'makes you ill' : 'enough to make you ill', 'fk-gloss', { anchor: 'end', fill: F.tone('virus').text });
      const wins = WIN.map((nameW, i) => {
        const wx0 = lx + i * (ww + gapW), wx1 = wx0 + ww;
        const X = ckScale({ domain: [0, 30], range: [wx0, wx1] });
        const wg = g(ck, { class: `cs-win cs-win${i}` });
        F.caps(wg, wx0, top, nameW, { fill: INK.type2 });
        for (const yy of [pBot, aBot]) el('line', { x1: wx0, y1: yy, x2: wx1, y2: yy, stroke: INK.lead, 'stroke-width': 1 }, wg);
        const P = i === 1 ? PA2 : PA1, A = i === 1 ? AB2 : AB1, pc = i === 2 ? bac : vir;
        const pp = P.map(([d, v]) => [X(d), YP(v)]), ap = A.map(([d, v]) => [X(d), YA(v)]);
        const pale = g(wg, { opacity: 0.38 });
        ckLine(pale, pp, { curve: 'monotone', color: pc, width: 2, dash: '7 5', wipe: false });
        ckLine(pale, ap, { curve: 'monotone', color: ab, width: 2, wipe: false });
        const id = F.uid(e.root, 'cw');
        const clip = el('rect', { x: wx0 - 2, y: pTop - 14, width: 0, height: aBot - pTop + 28 }, el('clipPath', { id }, wg));
        const deep = g(wg, { 'clip-path': `url(#${id})` });
        const ph = ckLine(deep, pp, { curve: 'monotone', color: pc, width: 2.6, dash: '7 5', wipe: false });
        const ah = ckLine(deep, ap, { curve: 'monotone', color: ab, width: 2.6, wipe: false });
        const hp = el('path', { d: F.polyD(pp), fill: 'none', stroke: 'transparent', 'stroke-width': 12, 'pointer-events': 'stroke' }, wg);
        const ha = el('path', { d: F.polyD(ap), fill: 'none', stroke: 'transparent', 'stroke-width': 12, 'pointer-events': 'stroke' }, wg);
        names.add(hp, nm('pathogen', F.tone(i === 2 ? 'bacteria' : 'virus').text, { pad: 0 }));
        names.add(ha, nm('antibody', ROLE.ab.text, { pad: 0 }));
        void ph; void ah;
        F.text(wg, wx0, aBot + 16, cmp ? '0' : 'day 0', 'fk-gloss', { fill: INK.type3 });
        F.text(wg, wx1, aBot + 16, cmp ? '30 d' : 'day 30', 'fk-gloss', { anchor: 'end', fill: INK.type3 });
        const cursor = ckCursor(ctx, wg, { scale: X, domain: [0, 30], step: 0.01, value: 0, y0: pTop - 6, y1: aBot, interactive: false });
        return { wg, X, x0: wx0, clip, cursor, deep };
      });
      // the "why", named where it shows
      const w1 = wins[1], w2 = wins[2];
      const labG = g(ck, { class: 'cs-chartlabs' });
      e.chartLabs.push(labG);
      const lA = F.label(labG, { x: w1.X(cmp ? 6 : 7), y: YA(cmp ? 0.25 : 0.32), name: null, gloss: cmp ? ['there on day 0'] : ['antibody already there on day 0'], glossFill: ROLE.ab.text, to: [w1.X(0.3), YA(0.27)] });
      const lP = F.label(labG, { x: w1.X(cmp ? 6 : 6.5), y: YP(0.34), name: null, gloss: cmp ? ['stays low'] : ['the virus stays under the band'], glossFill: F.tone('virus').text, to: [w1.X(3), YP(0.2)] });
      const lB = F.label(labG, { x: w2.X(cmp ? 13 : 12), y: YP(cmp ? 0.3 : 0.42), name: null, gloss: G.name === 'desktop' ? ['a slow first response again'] : ['slow again'], glossFill: F.tone('bacteria').text, to: [w2.X(8.4), YP(0.82)] });
      if (cmp) F.text(ck, C.x, C.y + C.h - 6, 'Antibody timing after Pollard & Bijker 2021', 'fk-note', { fill: INK.type3 });
      e.ill = { p, wins, lA: hidden(lA.grp), lP: hidden(lP.grp), lB: hidden(lB.grp) };
    }
    // ---- the disclosure, on the stage under the chart (FIGURE-AUDIT §7.4)
    F.lines(e.chartG, G.disc.x, G.disc.y, F.wrap(DISCLOSE, G.disc.chars), 'fk-gloss', { fill: INK.type2 });
  }

  // ================================================================ field labels (one set per step)
  function drawFieldLabels(e) {
    const P = e.labs, N = G.node, fol = e.info.follicles;
    const lab = (o) => { const L = F.label(P, o); keepBox(e, L.box, 4); return hidden(L.grp); };
    const fA = e.founders;
    const top = N.cy - N.ry;
    e.lab = {};
    if (G.name === 'desktop') {
      e.lab.naive = lab({ x: 392, y: 60, name: 'Naive B cells', gloss: ['each with one kind of receptor'], fill: bText, to: [fol[2].x - 12, fol[2].y - fol[2].r * 0.55] });
      e.lab.match = lab({ x: 196, y: 60, name: 'Match', gloss: ['3 cells, 3 different keys'], fill: bText, to: [fA.A0[0] + 6, fA.A0[1] - G.rS - 12] });
      e.lab.helper = lab({ x: fA.A1[0] - 36, y: fA.A1[1] + 52, anchor: 'end', name: 'Helper T cell', gloss: ['the second signal'], fill: F.tone('cd4').text, to: polar(fA.A1[0], fA.A1[1], G.rS + G.rH * 2 + 2, 150) });
      e.lab.dc = lab({ x: e.f.dc.rest[0] + 8, y: e.f.dc.rest[1] + 50, anchor: 'middle', name: 'Dendritic cell', gloss: ['carries pieces in'], fill: F.tone('dc', 'context').text, to: [e.f.dc.rest[0], e.f.dc.rest[1] + G.dcR + 2] });
      e.lab.clones = lab({ x: N.cx - 34, y: N.cy - 10, name: 'A clones', gloss: ['3 families', 'each keeps its founder’s key'], fill: bText, to: null });
      e.lab.plasma = lab({ x: e.medulla[0] - 70, y: e.medulla[1] + 6, anchor: 'end', name: 'Plasma cells', gloss: ['some leave for', 'the bone marrow'], fill: bText, to: [e.medulla[0] - 54, e.medulla[1] - 2] });
      e.lab.mem1 = lab({ x: N.cx - 34, y: N.cy - 10, name: 'Memory cells', gloss: ['18: more than the', '3 that started'], fill: bText, to: null });
      e.lab.mem2 = lab({ x: N.cx - 34, y: N.cy - 10, name: 'Memory cells', gloss: ['18 at the start;', '27 after this response'], fill: bText, to: null });
      e.lab.memB = lab({ x: N.cx - 34, y: N.cy - 62, name: 'A’s memory cells', gloss: ['no match: they stay at rest'], fill: INK.type2, to: null });
      e.lab.matchB = lab({ x: N.cx, y: N.cy + 52, anchor: 'middle', name: 'Match: 2 naive cells', gloss: ['each starts a clone from scratch'], fill: bText, to: [polar(fA.B1[0], fA.B1[1], G.rS + 4, -40), polar(fA.B0[0], fA.B0[1], G.rS + 4, -140)] });
    } else if (G.name === 'tablet') {
      e.lab.naive = lab({ x: 360, y: top - 12, name: 'Naive B cells', gloss: [], fill: bText, to: [fol[1].x + 8, fol[1].y - fol[1].r * 0.5] });
      e.lab.match = lab({ x: 170, y: top - 12, name: 'Match: 3 cells, 3 keys', gloss: [], fill: bText, to: [fA.A0[0] + 6, fA.A0[1] - G.rS - 12] });
      e.lab.helper = lab({ x: N.cx + 46, y: N.cy - 44, name: 'Helper T cell', gloss: ['the second signal'], fill: F.tone('cd4').text, to: polar(fA.A1[0], fA.A1[1], G.rS + G.rH * 2 + 2, 160) });
      e.lab.dc = lab({ x: e.f.dc.rest[0] + 8, y: e.f.dc.rest[1] + 48, anchor: 'middle', name: 'Dendritic cell', gloss: ['carries pieces in'], fill: F.tone('dc', 'context').text, to: [e.f.dc.rest[0], e.f.dc.rest[1] + G.dcR + 2] });
      e.lab.clones = lab({ x: N.cx - 34, y: N.cy - 8, name: 'A clones', gloss: ['3 families', 'each keeps its key'], fill: bText, to: null });
      e.lab.plasma = lab({ x: e.medulla[0] - 64, y: e.medulla[1] + 6, anchor: 'end', name: 'Plasma cells', gloss: ['some leave'], fill: bText, to: [e.medulla[0] - 50, e.medulla[1] - 2] });
      e.lab.mem1 = lab({ x: N.cx - 34, y: N.cy - 8, name: 'Memory cells', gloss: ['18 vs 3 at the start'], fill: bText, to: null });
      e.lab.mem2 = lab({ x: N.cx - 34, y: N.cy - 8, name: 'Memory cells', gloss: ['18 at the start; 27 after'], fill: bText, to: null });
      e.lab.memB = lab({ x: N.cx - 34, y: N.cy - 8, name: 'A’s memory cells', gloss: ['no match: at rest'], fill: INK.type2, to: null });
      e.lab.matchB = lab({ x: N.cx, y: N.cy + 62, anchor: 'middle', name: 'Match: 2 naive cells', gloss: ['each starts a clone'], fill: bText, to: [polar(fA.B1[0], fA.B1[1], G.rS + 4, -40), polar(fA.B0[0], fA.B0[1], G.rS + 4, -140)] });
    } else {
      e.lab.naive = lab({ x: 150, y: top - 6, name: 'Naive B cells', gloss: [], fill: bText, to: [fol[1].x + 4, fol[1].y - fol[1].r * 0.5] });
      e.lab.match = lab({ x: 150, y: top - 6, name: 'Match: 3 cells', gloss: [], fill: bText, to: [fA.A0[0] + 6, fA.A0[1] - G.rS - 10] });
      e.lab.helper = null;
      e.lab.dc = null;
      e.lab.clones = lab({ x: N.cx - 26, y: N.cy - 4, name: 'A clones', gloss: [], fill: bText, to: null });
      e.lab.plasma = null;
      e.lab.mem1 = lab({ x: N.cx - 26, y: N.cy - 4, name: 'Memory cells', gloss: ['18 vs 3'], fill: bText, to: null });
      e.lab.mem2 = lab({ x: N.cx - 26, y: N.cy - 4, name: 'Memory cells', gloss: ['18; 27 after'], fill: bText, to: null });
      e.lab.memB = lab({ x: N.cx - 26, y: N.cy - 4, name: 'A’s memory', gloss: ['no match'], fill: INK.type2, to: null });
      e.lab.matchB = lab({ x: N.cx - 34, y: N.cy + 50, anchor: 'middle', name: 'Match: 2 cells', gloss: ['each starts a clone'], fill: bText, to: [polar(fA.B1[0], fA.B1[1], G.rS + 3, -40), polar(fA.B0[0], fA.B0[1], G.rS + 3, -140)] });
    }
  }

  // ================================================================ states
  function reset() {
    if (!E) return;
    const e = E;
    // Every element moved below has its transform read first, from one layout (F.readTransforms), and
    // every opacity is written as GSAP writes it (F.setAutoAlpha: visibility inherit, where setAlpha
    // leaves it empty), so the steps' fades read their start from the element and not from a restyle
    const fit = e.mag.fit, pl = e.mag.plasma, ag = e.mag.again, bc = e.mag.bact;
    F.readTransforms(gsap, [...e.f.piecesA, ...e.f.piecesA2, ...e.f.bact, e.f.dc, ...e.f.plasma, ...pl.flying].map((q) => q.w)
      .concat(fit.vir, fit.recs.map((r) => r.body), ag.vir, ag.recs.map((r) => r.w), ag.abs.map((a) => a.w), bc.bac, bc.recs.map((r) => r.w)));
    // field subjects: none yet
    for (const q of [...e.f.piecesA, ...e.f.piecesA2, ...e.f.bact]) { gsap.set(q.w, { x: q.s.from[0] - q.s.rest[0], y: q.s.from[1] - q.s.rest[1] }); F.setAutoAlpha(q.w, 0); }
    gsap.set(e.f.dc.w, { x: e.f.dc.from[0] - e.f.dc.rest[0], y: e.f.dc.from[1] - e.f.dc.rest[1] }); F.setAutoAlpha(e.f.dc.w, 0);
    for (const f of [...e.f.foundA, ...e.f.foundB]) { F.setAutoAlpha(f.cell, 0); F.setAutoAlpha(f.help, 0); F.setAutoAlpha(f.w, 1); }
    for (const q of e.f.plasma) { gsap.set(q.w, { x: 0, y: 0 }); F.setAutoAlpha(q.w, 0); }
    F.setAutoAlpha(e.f.arrow, 0);
    for (const m of [...e.mem, ...e.mem2]) { F.setAutoAlpha(m.w, 0); F.setAutoAlpha(m.live, 1); F.setAutoAlpha(m.pale, 0); }
    for (const c of [...e.clonesA, ...e.clonesA2, ...e.clonesB]) F.setAutoAlpha(c.w, 0);
    for (const s of e.srcs) F.setAutoAlpha(s, 0);
    F.setAutoAlpha(e.srcs[0], 1);
    // card and labels
    for (const c of e.cards) F.setAutoAlpha(c, 0);
    for (const n of Object.values(e.lab)) if (n) F.setAutoAlpha(n, 0);
    F.setAutoAlpha(e.lab.naive, 1);
    // the magnifier: the fit scene, receptors waiting, no virus yet
    F.setAutoAlpha(fit.scene, 1); F.setAutoAlpha(fit.labs, 1);
    gsap.set(fit.vir, { y: G.mag.h * 0.62 }); F.setAutoAlpha(fit.vir, 0);
    for (const r of fit.recs) { const [ux, uy] = [Math.cos(r.a * F.D2R), Math.sin(r.a * F.D2R)]; gsap.set(r.body, { x: ux * r.out1, y: uy * r.out1 }); F.setAutoAlpha(r.body, 1); F.setAutoAlpha(r.vm, 0); }
    for (const k of ['tl2', 'yes', 'no', 'foot2']) F.setAutoAlpha(e.magL[k], 0);
    for (const k of ['tl1', 'one', 'none', 'foot']) F.setAutoAlpha(e.magL[k], 1);
    const tr = e.mag.tree;
    F.setAutoAlpha(tr.scene, 0); F.setAutoAlpha(tr.labs, 0);
    for (const c of tr.cols) { F.setAutoAlpha(c.col, 0); F.setAutoAlpha(c.num, 0); }
    F.setAutoAlpha(pl.scene, 0); F.setAutoAlpha(pl.labs, 0);
    for (const d of pl.docked) F.setAutoAlpha(d, 0);
    for (const f of pl.flying) { gsap.set(f.w, { x: f.from[0], y: f.from[1] }); F.setAutoAlpha(f.w, 0); }
    const ta = e.mag.tally;
    F.setAutoAlpha(ta.scene, 0); F.setAutoAlpha(ta.labs, 0);
    tallyAt(1);
    for (const n of [ta.memL, ta.memG, ta.stL, ta.stG]) F.setAutoAlpha(n, 0);
    F.setAutoAlpha(ag.scene, 0); F.setAutoAlpha(ag.labs, 0);
    gsap.set(ag.vir, { y: G.mag.h * 0.62 });
    for (const r of ag.recs) { const [ux, uy] = [Math.cos(r.a * F.D2R), Math.sin(r.a * F.D2R)]; gsap.set(r.w, { x: ux * r.out, y: uy * r.out }); }
    for (const a of ag.abs) { const [ux, uy] = [Math.cos(a.a * F.D2R), Math.sin(a.a * F.D2R)]; gsap.set(a.w, { x: ux * a.out, y: uy * a.out }); }
    F.setAutoAlpha([ag.l1, ag.l2], 0);
    F.setAutoAlpha(bc.scene, 0); F.setAutoAlpha(bc.labs, 0);
    gsap.set(bc.bac, { y: G.mag.h * 0.5 });
    for (const r of bc.recs) gsap.set(r.w, { y: -r.out });
    F.setAutoAlpha([bc.l1, bc.l2], 0);
    // the scenes' own titles and notes, shown with their scene: written at the 1 they are at, so the
    // steps' fades of them read it from the element (opacity 1 is what they have, unwritten)
    for (const n of [tr.t, tr.f1, tr.f2, pl.t, pl.l1, pl.l2, pl.f1, ta.t, ag.t, bc.t]) if (n && !n.style.opacity && !n.hasAttribute('opacity')) F.setAutoAlpha(n, 1);
    // charts
    F.setAutoAlpha(e.meas.p, 1); F.setAutoAlpha(e.ill.p, 0);
    F.setAutoAlpha([e.meas.vPeak, e.meas.vMem], 0);
    F.setAutoAlpha([e.ill.lA, e.ill.lP, e.ill.lB], 0);
    e.ill.wins.forEach((w, i) => F.setAutoAlpha(w.wg, i === 0 ? 0.4 : i === 1 ? 1 : 0));
    Object.assign(S, { step: 0, q: 1, p: 1 });
    render();
  }
  /** the tallies, from all alive (t = 1) to six left of each clone (t = 0) */
  function tallyAt(t) {
    const n = Math.round(MEM + (FAM - MEM) * t);
    for (const q of E.mag.tally.tal) { q.tly.set(n); q.lab.textContent = String(n); }
  }
  const driveTally = (tl, from, to, at, duration) => drive(tl, (p) => tallyAt(lerp(from, to, sm(p))), { duration, pos: at });
  const ux = (a) => [Math.cos(a * F.D2R), Math.sin(a * F.D2R)];
  const MV = F.EASE.move;

  /** each step: the clock's days through a proxy (render), and its subjects faded in time with them */
  function dayDrive(tl, i) {
    const st = ST[i];
    if (st.pre) drive(tl, (q) => put({ step: i, q, p: 0 }), { duration: st.pre, ease: 'power1.inOut' });
    drive(tl, (p) => put({ step: i, q: 1, p }), { duration: st.dur, pos: st.pre || 0 });
  }
  const steps = [
    { // 1 · before infection: every cell carries one kind of receptor
      enter(tl) {
        dayDrive(tl, 0);
        F.fade(tl, E.lab.naive, 1, 0.1);
        F.fade(tl, E.srcs[0], 1, 0.1);
        for (const k of ['tl1', 'one', 'none', 'foot']) F.fade(tl, E.magL[k], 1, 0.2);
      },
    },
    { // 2 · virus A arrives; three cells fit, each a different piece
      enter(tl) {
        const e = E;
        dayDrive(tl, 1);
        F.fade(tl, e.lab.naive, 0, 0);
        F.fade(tl, e.cards[0], 1, 0.2);
        e.f.piecesA.forEach((q, i) => { tl.to(q.w, { x: 0, y: 0, duration: 1.1, ease: MV }, 0.2 + i * 0.12); F.fade(tl, q.w, 1, 0.2 + i * 0.12); });
        tl.to(e.f.dc.w, { x: 0, y: 0, duration: 1.4, ease: MV }, 0.4);
        F.fade(tl, e.f.dc.w, 1, 0.4);
        e.f.foundA.forEach((f, j) => { const t = tAt(1, SEL[j]); F.fade(tl, f.cell, 1, t, 0.35); F.fade(tl, f.help, 1, t + 0.3, 0.4); });
        F.fade(tl, e.lab.match, 1, tAt(1, SEL[0]) + 0.2);
        if (e.lab.helper) F.fade(tl, e.lab.helper, 1, tAt(1, SEL[1]) + 0.4);
        if (e.lab.dc) F.fade(tl, e.lab.dc, 1, 1.6);
        F.fade(tl, e.srcs[0], 0, 0.6);
        F.fade(tl, e.srcs[1], 1, tAt(1, SEL[1]));
        // the magnifier: the virus rises in; three sockets close on their keys, two stop short
        const fit = e.mag.fit;
        F.fade(tl, [e.magL.tl1, e.magL.one, e.magL.none, e.magL.foot], 0, 0.1, 0.3);
        F.fade(tl, e.magL.tl2, 1, 0.4);
        F.fade(tl, fit.vir, 1, 0.3, 0.3);
        tl.to(fit.vir, { y: 0, duration: 1.3, ease: MV }, 0.3);
        fit.recs.forEach((r, i) => {
          const [x, y] = ux(r.a), d = r.fit ? 0 : r.out2, t = 1.4 + i * 0.12;
          tl.to(r.body, { x: x * d, y: y * d, duration: 0.9, ease: MV }, t);
          F.fade(tl, r.vm, 1, t + 0.8, 0.35);
          if (!r.fit) F.fade(tl, r.body, 0.55, t + 0.6, 0.5);
        });
        F.fade(tl, e.magL.yes, 1, 2.4);
        F.fade(tl, e.magL.no, 1, 2.6);
        F.fade(tl, e.magL.foot2, 1, 3);
      },
    },
    { // 3 · clonal expansion
      enter(tl) {
        const e = E;
        dayDrive(tl, 2);
        F.fade(tl, [e.lab.match, e.lab.helper, e.lab.dc], 0, 0);
        e.f.foundA.forEach((f) => { F.fade(tl, f.cell, 0, tAt(2, GEN0 - 0.1), 0.3); F.fade(tl, f.help, 0, tAt(2, GEN0 + 0.6), 0.5); });
        F.fade(tl, e.f.dc.w, 0, 0.3);
        e.clonesA.forEach((c) => F.fade(tl, c.w, 1, tAt(2, GEN0 + 0.2)));
        F.fade(tl, e.lab.clones, 1, tAt(2, 6));
        F.fade(tl, e.srcs[1], 0, 0.2);
        F.fade(tl, e.srcs[2], 1, tAt(2, GEN0 + 0.5));
        // the magnifier: one founder, then each generation as it is born
        F.fade(tl, [e.mag.fit.scene, e.mag.fit.labs], 0, 0, 0.35);
        F.fade(tl, [e.mag.tree.scene, e.mag.tree.labs], 1, 0.3, 0.35);
        const tr = e.mag.tree;
        F.fade(tl, [tr.t, tr.f1, tr.f2], 1, 0.3);
        tr.cols.forEach((c, gi) => { const t = gi === 0 ? 0.3 : tAt(2, Math.min(7.9, GEN0 + (gi - 1) * GAP * (gi > 3 ? 1.15 : 1))); F.fade(tl, [c.col, c.num], 1, t, 0.4); });
        F.fade(tl, e.meas.vPeak, 1, tAt(2, 7.6));
      },
    },
    { // 4 · plasma cells and antibody; the virus is cleared
      enter(tl) {
        const e = E;
        dayDrive(tl, 3);
        F.fade(tl, e.lab.clones, 0, 0);
        const M = e.model, cells = M.plA.flat();
        e.f.plasma.forEach((q, i) => {
          const c = cells[i % cells.length], t = tAt(3, c.plasmaAt);
          tl.fromTo(q.w, { x: c.pos[0] - q.x, y: c.pos[1] - q.y }, { x: 0, y: 0, duration: 1.1, ease: MV, immediateRender: false }, t);
          F.fade(tl, q.w, 1, t, 0.35);
        });
        // two leave through the hilum for the bone marrow
        [e.f.plasma[1], e.f.plasma[3]].forEach((q, i) => {
          const t = tAt(3, LEAVE[i]);
          tl.to(q.w, { x: e.f.exit[0] - q.x, y: e.f.exit[1] - q.y, duration: 1.2, ease: 'power1.in' }, t);
          F.fade(tl, q.w, 0, t + 0.85, 0.35);
        });
        F.fade(tl, e.f.arrow, 1, tAt(3, 11));
        if (e.lab.plasma) F.fade(tl, e.lab.plasma, 1, tAt(3, 10.2));
        // antibody coats the pieces, which are cleared
        e.f.piecesA.forEach((q, i) => F.fade(tl, q.w, 0, tAt(3, 11 + i * 0.25), 0.6));
        F.fade(tl, e.srcs[2], 0, 0.2);
        F.fade(tl, e.srcs[3], 1, tAt(3, 9.6));
        // the magnifier: a plasma cell's antibodies reach the virus and sit only on its own shape
        F.fade(tl, [e.mag.tree.scene, e.mag.tree.labs], 0, 0, 0.35);
        const pl = e.mag.plasma;
        F.fade(tl, [pl.scene, pl.labs], 1, 0.3, 0.35);
        F.fade(tl, [pl.t, pl.l1], 1, 0.4);
        pl.flying.forEach((f, i) => { F.fade(tl, f.w, 1, 0.6 + i * 0.4, 0.3); tl.to(f.w, { x: 0, y: 0, duration: 1.2, ease: MV }, 0.6 + i * 0.4); });
        pl.docked.forEach((d, i) => F.fade(tl, d, 1, 1.4 + i * 0.35, 0.4));
        F.fade(tl, pl.l2, 1, 1.8);
        F.fade(tl, pl.f1, 1, 2.8);
      },
    },
    { // 5 · contraction: most die, memory remains
      enter(tl) {
        const e = E;
        dayDrive(tl, 4);
        F.fade(tl, [e.lab.plasma, e.f.arrow], 0, 0);
        e.f.plasma.forEach((q, i) => { if (i !== 1 && i !== 3) F.fade(tl, q.w, 0, tAt(4, PL_END(i)), 0.6); });
        e.clonesA.forEach((c) => F.fade(tl, c.w, 0.0, tAt(4, 26)));
        e.mem.forEach((m) => F.fade(tl, m.w, 1, tAt(4, m.c.memAt), 0.4));
        F.fade(tl, e.lab.mem1, 1, tAt(4, 25));
        F.fade(tl, e.srcs[3], 0, 0.2);
        F.fade(tl, e.srcs[4], 1, 0.6);
        // the magnifier: the tallies count down as the clones die
        F.fade(tl, [e.mag.plasma.scene, e.mag.plasma.labs], 0, 0, 0.35);
        const ta = e.mag.tally;
        F.fade(tl, [ta.scene, ta.labs, ta.t], 1, 0.3, 0.35);
        driveTally(tl, 1, 0, tAt(4, 15), tAt(4, 25) - tAt(4, 15));
        F.fade(tl, [ta.memL, ta.memG], 1, tAt(4, 24));
        F.fade(tl, [ta.stL, ta.stG], 1, tAt(4, 24.6));
        F.fade(tl, e.meas.vMem, 1, tAt(4, 28));
      },
    },
    { // 6 · months later, virus A again: memory and standing antibody
      enter(tl) {
        const e = E;
        const pre = ST[5].pre;
        dayDrive(tl, 5);
        F.fade(tl, e.lab.mem1, 0, 0);
        F.fade(tl, e.cards[0], 0, 0, 0.4);
        F.fade(tl, e.cards[1], 1, pre * 0.6);
        // the charts: the measured count gives way to pathogen and antibody
        F.fade(tl, e.meas.p, 0, 0, 0.5);
        F.fade(tl, e.ill.p, 1, pre * 0.5, 0.6);
        e.f.piecesA2.forEach((q, i) => { tl.to(q.w, { x: 0, y: 0, duration: 1, ease: MV }, pre + i * 0.1); F.fade(tl, q.w, 1, pre + i * 0.1); F.fade(tl, q.w, 0, tAt(5, 3.4 + i * 0.18), 0.6); });
        e.f.plasma.forEach((q, i) => { tl.set(q.w, { x: 0, y: 0 }, 0.05); F.fade(tl, q.w, 1, tAt(5, 2.4 + i * 0.12), 0.45); });
        e.clonesA2.forEach((c) => F.fade(tl, c.w, 1, tAt(5, 1.4)));
        F.fade(tl, e.lab.mem2, 1, pre + 0.4);
        F.fade(tl, e.srcs[4], 0, 0.1);
        F.fade(tl, e.srcs[5], 1, pre);
        // the magnifier: antibody binds at once, then every memory socket closes on its key
        const ta = e.mag.tally, ag = e.mag.again;
        F.fade(tl, [ta.scene, ta.labs], 0, 0, 0.35);
        F.fade(tl, [ag.scene, ag.labs, ag.t], 1, 0.3, 0.35);
        tl.to(ag.vir, { y: 0, duration: 1.2, ease: MV }, pre);
        ag.abs.forEach((a) => tl.to(a.w, { x: 0, y: 0, duration: 0.9, ease: MV }, pre + 0.2));
        ag.recs.forEach((r, i) => tl.to(r.w, { x: 0, y: 0, duration: 0.9, ease: MV }, pre + 1 + i * 0.12));
        F.fade(tl, ag.l2, 1, pre + 0.8);
        F.fade(tl, ag.l1, 1, pre + 1.6);
        // the chart: the second window's curves; the virus never reaches the band
        F.fade(tl, e.ill.lA, 1, tAt(5, 1.2));
        F.fade(tl, e.ill.lP, 1, tAt(5, 3.6));
      },
    },
    { // 7 · bacterium B: no memory fits; a first response from scratch
      enter(tl) {
        const e = E;
        const pre = ST[6].pre;
        dayDrive(tl, 6);
        F.fade(tl, [e.lab.mem2, e.ill.lA, e.ill.lP], 0, 0);
        F.fade(tl, e.cards[1], 0, 0, 0.4);
        F.fade(tl, e.cards[2], 1, pre * 0.6);
        e.f.plasma.forEach((q) => F.fade(tl, q.w, 0, 0, pre));
        e.clonesA2.forEach((c) => F.fade(tl, c.w, 0, 0, pre));
        // A's memory, now 27, steps back: pale
        e.mem2.forEach((m) => F.fade(tl, m.w, 1, pre * 0.4, pre * 0.6));
        for (const m of [...e.mem, ...e.mem2]) { F.fade(tl, m.live, 0, pre * 0.3, 0.6); F.fade(tl, m.pale, 1, pre * 0.3, 0.6); }
        F.fade(tl, e.lab.memB, 1, pre + 0.3);
        e.f.bact.forEach((q, i) => { tl.to(q.w, { x: 0, y: 0, duration: 1.1, ease: MV }, pre + 0.1 + i * 0.12); F.fade(tl, q.w, 1, pre + 0.1 + i * 0.12); });
        e.f.foundB.forEach((f, j) => { const t = tAt(6, SEL_B[j]); F.fade(tl, f.cell, 1, t, 0.35); F.fade(tl, f.help, 1, t + 0.3, 0.4); F.fade(tl, f.cell, 0, tAt(6, GEN0 - 0.1), 0.3); F.fade(tl, f.help, 0, tAt(6, GEN0 + 0.6), 0.5); });
        e.clonesB.forEach((c) => F.fade(tl, c.w, 1, tAt(6, GEN0 + 0.2)));
        F.fade(tl, e.lab.matchB, 1, tAt(6, SEL_B[0]) + 0.3);
        F.fade(tl, e.srcs[5], 0, 0.1);
        F.fade(tl, e.srcs[6], 1, tAt(6, SEL_B[0]));
        // the chart: the second window steps back, the third runs
        F.fade(tl, e.ill.wins[1].wg, 0.4, 0.2);
        F.fade(tl, e.ill.wins[2].wg, 1, pre * 0.5);
        F.fade(tl, e.ill.lB, 1, tAt(6, 7));
        // the magnifier: B rises in; only its two naive matches close on their keys
        const ag = e.mag.again, bc = e.mag.bact;
        F.fade(tl, [ag.scene, ag.labs], 0, 0, 0.35);
        F.fade(tl, [bc.scene, bc.labs, bc.t], 1, 0.3, 0.35);
        tl.to(bc.bac, { y: 0, duration: 1.2, ease: MV }, pre);
        bc.recs.forEach((r, i) => tl.to(r.w, { y: 0, duration: 0.9, ease: MV }, pre + 1 + i * 0.1));
        F.fade(tl, bc.l1, 1, pre + 1.6);
        F.fade(tl, bc.l2, 1, pre + 1.9);
      },
    },
  ];

  // ================================================================ stage and stepper
  await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'Figure 3.3: a lymph node whose B cells are selected by a pathogen, multiply, mostly die and leave memory cells, beside a magnified view and a chart' },
    draw: (root, L) => { draw(root, L); drawSources(E); },
    onLayout: () => { names.hide(); prime(() => stepper?.rebuild()); render(); names.sync(); },
  });
  prime(() => { stepper = ctx.ui.stepper({
    steps,
    reset,
    scene,
    phases: [
      { label: 'First exposure', short: 'First', steps: [0, 1, 2, 3, 4] },
      { label: 'Pathogen A again', short: 'Again', steps: [5] },
      { label: 'A new pathogen', short: 'New pathogen', steps: [6] },
    ],
    onChange() { names.hide(); render(); names.syncAfter(stepper); },
  }); });
  names.sync();
  if (/[?&]cs-debug/.test(location.search)) fig.__cs = { get E() { return E; }, get cr() { return cr; }, S, render };
  return { destroy() { names.hide(); cr?.destroy(); } };
}
