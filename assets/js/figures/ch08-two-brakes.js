// ch08-two-brakes · Figure 8.2 "Two brakes, two places", on the Focus kit (assets/js/focus/).
//
// Where each checkpoint drug mainly acts, and what the combination costs (FIGURE-AUDIT §2A). The plate is one picture:
// a lymph node (the bean in its capsule) and a tumor (a nest of cancer cells in its tissue), joined by the bloodstream
// that runs under both. Each place is drawn once, at one size and in one spot, for all five steps; in steps 1–4 the lens
// on the contact where that step's drug acts stands where the other place will be, and that place is a small sign on the
// bloodstream. Step 5 shows both places, without a lens.
//   In each place one contact leads: in the node the regulatory T cell and the weak match side by side on the broad upper
//   face of a dendritic cell; in the tumor a T cell on the upper left cancer cells, worn out (braked) or fresh.
//   The outcome is told by the cells: the copies that leave the node ride in the bloodstream, each with its clone's receptor,
//   and the nest has exactly the six cancer cells the count speaks of.
//   Steps 1–2  the lymph node: a dendritic cell presents tumour peptides (clone keys, rule 13) to naive killer T cells; a
//              regulatory T cell's CTLA-4 holds the B7, so only the strong match gets CD28's "+". Anti-CTLA-4 caps CTLA-4
//              (on the Treg and on the activated strong match), and the freed B7 reaches the weak matches, one of them to
//              a self peptide. A cell that fits nothing passes by.
//   Steps 3–4  the tumour: a terminally exhausted cell braked through PD-1 by PD-L1; the stem-like reserve divides once and
//              its daughter wears out; a cancer cell divides (five become six); the strong match's copy arrives and is braked.
//              Anti-PD-1 caps PD-1 on T cells only: the reserve makes a fresh killer, the braked copy is released, each kills
//              its cell, and new clones (keys primed in other nodes) come out of the blood; the terminal cell barely changes.
//   Step 5     both places, for the switches (both on by default; each change replays both scenes from no drug). The tumor
//              receives only the clones the node sends out, or, with anti-PD-1, clones primed elsewhere; with anti-CTLA-4 a
//              weak match kills one cancer cell despite PD-L1, while the strong match stays braked.
// In the lenses the drug IgG is a Y: a bound drug cannot stand in the tight 18-nm contact, so it is drawn where it fits,
// bridging two CTLA-4 dimers as the Treg lets go of the dendritic cell, and two PD-1 molecules beyond the cancer cell's
// edge, its Fc pointing away from the T cell.
//
// Captions are the draft's steps (content/drafts/08-checkpoints.md), through the site stepper.
// draw() draws everything every step and switch setting can show, once per layout; reset() and the steps only set and
// tween autoAlpha and x/y on what it drew (stepper-safe). Hover, tap or keyboard names any cell or molecule (F.namer).
// In the mount it draws the lymph node and its lens, all that steps 1 and 2 show; the rest (rest(), step 5's words included)
// follows in idle time, or at once when a later step is asked for (shared/late.js).
import * as F from '../focus/index.js';
import { lateSteps } from './shared/late.js';

const ID = 'ch08-two-brakes';
const { g, el, polar, INK, ROLE } = F;

const LAYOUTS = { desktop: { w: 1152, h: 720 }, tablet: { w: 600, h: 574 }, compact: { w: 328, h: 824 } };

// clone keys (rule 13): one shape per clone, the socket in its receptor's tip and the knob of the peptide it fits;
// twin and bulb are clones primed in other nodes (keys that appear nowhere in this node). The three clones that leave ride
// side by side in the vessel, their receptors 9 to 18 px across, so theirs are the three hollows least alike: the bell's V,
// the hook's open cup, the finger's narrow U
const KEY = { strong: 'finger', weak: 'hook', self: 'bell', none: 'slab', away1: 'twin', away2: 'bulb' };
// what leaves the node: [clone, copies], per node state; the first out rides ahead
const LEAVING = { n1: [['strong', 3]], n2: [['strong', 3], ['weak', 2], ['self', 2]] };
// the switches: none / ctla4 / pd1 / both
const comboOf = (d) => (d.ctla4 && d.pd1 ? 'both' : d.ctla4 ? 'ctla4' : d.pd1 ? 'pd1' : 'none');
const KILLED = { t0: 0, t3: 0, none: 0, ctla4: 1, pd1: 2, both: 3 };
// teaching tiers, words not numbers (rule 19): "Illustrative, not measured"
const ATTACK = [{ to: 0.25, name: 'low' }, { to: 0.5, name: 'moderate' }, { to: 0.75, name: 'strong' }, { to: 1, name: 'stronger' }];
const RISK = [{ to: 0.25, name: 'low' }, { to: 0.5, name: 'modest' }, { to: 0.75, name: 'raised' }, { to: 1, name: 'highest' }];
const LEVEL = { attack: { none: 0.125, ctla4: 0.375, pd1: 0.625, both: 0.875 }, risk: { none: 0.125, ctla4: 0.625, pd1: 0.375, both: 0.875 } };
const tierOf = (kind, c) => (kind === 'attack' ? ATTACK : RISK)[Math.floor(LEVEL[kind][c] * 4)].name;
// the self-reactive clone: where the combination's cost shows
const SELF = {
  none: 'No self-reactive clone leaves.',
  pd1: 'No new self-reactive clone; PD-1 released in tissue too.',
  ctla4: 'A self-reactive clone leaves; PD-1 still brakes it in tissue.',
  both: 'A self-reactive clone leaves, with no PD-1 brake in tissue.',
};

/** where a named cell's ring goes, in the stage's units, wherever its group has been moved to: round the cell and not what stands on it, and inside the stage */
const ringAt = (grp, { x, y }, r) => () => { const m = grp.ownerSVGElement.getScreenCTM().inverse().multiply(grp.getScreenCTM()), q = new DOMPoint(x, y).matrixTransform(m); return [q.x, q.y, Math.min(r, q.x - 7)]; };
const ang = (ax, ay, bx, by) => (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
const T = (k, e = 'subject') => F.tone(k, e).text;
/** lays the open name card at a place of its own ({ x or x1, its left or right side; y, its top }, in the stage's px), and its line to the ring anew */
function seatCard(root, at) {
  const layer = root.querySelector('.fk-card'), [ring, plate, body] = [':scope > circle', '.fk-card-plate', ':scope > g'].map((q) => layer?.querySelector(q));
  if (!ring || !plate || !body) return;
  const n = (e, k) => Number(e.getAttribute(k)), w = n(plate, 'width'), h = n(plate, 'height'), x = at.x ?? at.x1 - w, { y } = at;
  body.setAttribute('transform', `translate(${F.fx(x - n(plate, 'x'))},${F.fx(y - n(plate, 'y'))}) ${body.getAttribute('transform')}`);
  plate.setAttribute('x', F.fx(x)); plate.setAttribute('y', F.fx(y));
  layer.querySelector('.fk-lead')?.remove();
  const cx = n(ring, 'cx'), cy = n(ring, 'cy'), p = [F.clamp(cx, x, x + w), F.clamp(cy, y, y + h)];
  el('path', { d: F.polyD([p, polar(cx, cy, n(ring, 'r'), ang(cx, cy, ...p))]), class: 'fk-lead' }, layer);
}
const one = (s, list) => (list.includes(s) ? 1 : 0);

// ------------------------------------------------------------------ name cards (hover, tap, keyboard)
const NAMES = {
  dc: ['Dendritic cell', 'Brought tumor proteins from the tumor; shows their peptides on MHC and carries B7.'],
  treg: ['Regulatory T cell (Treg)', 'Carries the most CTLA-4. CTLA-4 binds B7 more tightly than CD28 does, and strips it off.'],
  strong: ['Strong match', 'A naive killer T cell whose receptor fits a tumor peptide well. Needs little costimulation.'],
  weak: ['Weak match', 'Its receptor fits a tumor peptide loosely. It needs more B7 through CD28 to switch on.'],
  self: ['Self-reactive T cell', 'Fits a self peptide weakly: the thymus let it through. Activated, it can attack healthy tissue.'],
  none: ['No match', 'Its receptor fits nothing on this cell. No drug changes that.'],
  copy: ['Activated copies', 'Daughters of one activated cell, sharing its receptor: one clone. They leave for the blood.'],
  cancer: ['Cancer cell', 'Shows tumor peptides on MHC class I, and PD-L1.'],
  dead: ['Dying cancer cell', 'Killed by a T cell: shrunken, its nucleus broken up. Drugs never kill it directly.'],
  terminal: ['Terminally exhausted T cell', 'TCF1 lost, much PD-1. Still kills a little, rarely divides, and barely responds to anti-PD-1.'],
  stem: ['Stem-like T cell', 'Exhausted, but keeps TCF1: a small reserve that renews itself and makes new killer cells.'],
  daughter: ['Exhausted daughter', 'A daughter of the stem-like cell, worn down by weeks of stimulation.'],
  fresh: ['Fresh killer T cell', 'Made in larger numbers by the stem-like reserve once PD-1 is blocked. Attacks while the brake is off.'],
  arrival: ['Newly arrived T cell', 'From a lymph node. Anti-PD-1 also acts in the nodes that drain the tumor, where PD-L1 curbs priming (not drawn).'],
  braked: ['Arrived, but braked', 'A newly arrived clone held back by PD-L1 through its PD-1.'],
  tam: ['Tumor macrophage', 'Myeloid cells in tumors carry PD-L1 too, often as much as the cancer cells.'],
  vessel: ['Blood vessel', 'Where new T cells enter the tumor.'],
  tcr: ['T-cell receptor', 'Reads a peptide held in MHC. Its fit is the first signal, "+".'],
  mhc: ['MHC class I', 'Holds a short peptide for T cells to read: here a tumor peptide.'],
  cd28: ['CD28', 'The costimulation receptor: bound to B7 it sends the second "+" a naive T cell needs.'],
  b7: ['B7 (CD80, CD86)', 'On the dendritic cell. Binds CD28 (go) or CTLA-4 (brake).'],
  ctla4: ['CTLA-4', 'A brake. On Tregs and on T cells once activated; binds B7 more tightly than CD28.'],
  pd1: ['PD-1', 'A brake on T cells. Bound by PD-L1 while the receptor signals, it sends a "−".'],
  pdl1: ['PD-L1', 'PD-1\'s partner, on cancer cells and on myeloid cells in the tumor.'],
  drugC: ['Anti-CTLA-4 (drug)', 'An IgG antibody. Its arms cover CTLA-4\'s face, so B7 stays free for CD28.'],
  drugP: ['Anti-PD-1 (drug)', 'An IgG antibody covering PD-1. Anti-PD-L1 blocks the same contact from the other side.'],
  vesicle: ['B7 taken in', 'CTLA-4 pulls B7 off the dendritic cell into the Treg, where it is destroyed.'],
};
// Tab goes to the cells first, those of the leading contacts ahead, then to their molecules
const ORDER = ['treg', 'weak', 'strong', 'self', 'none', 'dc', 'copy', 'terminal', 'fresh', 'stem', 'daughter', 'braked', 'arrival', 'cancer', 'dead', 'tam', 'vessel', 'ctla4', 'b7', 'vesicle', 'tcr', 'mhc', 'cd28', 'pd1', 'pdl1', 'drugC', 'drugP'];

const CSS = `
[data-figure="${ID}"] .tb-labels { transition: opacity 0.2s ease-out; }
[data-figure="${ID}"] .tb-labels.is-off { opacity: 0; }
@media (prefers-reduced-motion: reduce) { [data-figure="${ID}"] .tb-labels { transition: none; } }
[data-figure="${ID}"] .tb-tabs { margin: 0 0 10px; }
[data-figure="${ID}"].is-compact .tb-terminal:focus-visible { outline-offset: -6px; }   /* (clear of the stem-like cell above it) */
[data-figure="${ID}"] .tb-tabs[hidden], [data-figure="${ID}"] .tb-free[hidden] { display: none; }
[data-figure="${ID}"] .tb-free { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 22px; width: 100%; }
[data-figure="${ID}"].is-compact .tb-tabs .segmented, [data-figure="${ID}"].is-compact .tb-tabs .segmented__track { width: 100%; }
[data-figure="${ID}"].is-compact .tb-tabs .segmented__opt { flex: 1 1 0; justify-content: center; }
`;
function injectCSS() {
  if (document.getElementById(`${ID}-css`)) return;
  const st = document.createElement('style');
  st.id = `${ID}-css`;
  st.textContent = CSS;
  document.head.append(st);
}

// ================================================================== state machinery
// Each scene lists what it drew as items: { el, a(state) → autoAlpha, xy(state) → [dx, dy], t(state)
// → delay into that state, d (fade s), tm (extra move delay), dm (move s) }. setState() writes a state
// at once (reset); goState() tweens to it on a stepper timeline.
function items() {
  const list = [];
  return { list, add(node, spec) { if (node) list.push({ el: node, ...spec }); return node; } };
}
function setState(gsap, its, s) {
  // GSAP reads an element's transform (and its box) the first time it sets it: read them before writing
  // any, so the scene is laid out once, not once per element. Not for one that holds another moved here,
  // whose box the other's move changes: that one is read when it is set, as before.
  const moved = its.list.filter((it) => it.xy).map((it) => it.el);
  for (const el of moved) if (!moved.some((o) => o !== el && el.contains(o))) gsap.getProperty(el, 'x');
  for (const it of its.list) {
    // gsap.set's writes; the opacity without its read of the current value (F.setAutoAlpha)
    if (it.xy) { const [x, y] = it.xy(s); gsap.set(it.el, { x, y }); }
    if (it.a) F.setAutoAlpha(it.el, it.a(s));
  }
}
function goState(tl, its, s, at, k = 1) {
  for (const it of its.list) {
    const t0 = at + (it.t ? it.t(s) : 0) * k;
    if (it.a) F.fade(tl, it.el, it.a(s), t0, (it.d || F.DUR.fade) * k);
    if (it.xy) { const [x, y] = it.xy(s); tl.to(it.el, { x, y, duration: (it.dm || 1.1) * k, ease: F.EASE.move }, t0 + (it.tm || 0) * k); }
  }
}
// ================================================================== parts at cell scale
// The molecules of a contact in the node stand as they do in its lens: in a frame laid across the gap, at the scale that
// makes the gap SYN.gap nm wide. They are drawn before the two cells, so that their feet lie under the membranes.

/** a frame at (x, y) whose +y runs along the screen angle a */
const frame = (p, x, y, a) => g(p, { transform: `translate(${F.fx(x)},${F.fx(y)}) rotate(${F.fx(a - 90)})` });
/** a point of such a frame on the page */
const inFrame = (x, y, a) => (u, v) => { const c = Math.cos((a - 90) * F.D2R), s = Math.sin((a - 90) * F.D2R); return [x + u * c - v * s, y + u * s + v * c]; };
const BARE = { labels: false, th: 7 };        // no domain names; the helix long enough to reach under a curved membrane
const ARMS = 5.5 / 7, HINGE = 6 / 7;          // a yPin's half-width across its arms' ends, and its hinge's height over them, per px of size
const CTLA4_TIP = 8.8, CTLA4_MID = 0.36;      // nm: how far CTLA-4 stands out, and its two heads' middle beside its foot
/** the drug at cell scale: the small antibody at every size, gold with a dark hinge, as the lens's is */
const drugY = (p, o) => F.yPin(p, { ...o, variant: 'drug', lobed: true });
const ySizeOf = (v) => Math.max(9, v);
/** the drug held by one arm on a receptor's outer face: tip, the way the face looks; arm: which arm holds (its stem leans the other way) */
const drugOn = (p, tip, deg, { size, arm = 1, emph = 'subject' }) => drugY(p, { x: 0, y: 0, tip, ang: deg, arm, size, emph });

/** the tumor macrophage: the kit's, in a macrophage's own orange (its mood does not change who it is) */
const MAC = F.cellSet('macrophage');
function tumourMacrophage(p, o) {
  const cell = F.tam(p, o), c = F.quiet(MAC.cyt, o.emph), n = F.quiet(MAC.nuc, o.emph);
  cell.recolor({ lit: c.base, sh: F.mix(c.base, c.deep, 0.6), nuc: n.base, nucSh: n.deep });
  for (const v of cell.grp.querySelectorAll('.fk-vacuoles')) { v.setAttribute('fill', c.paper); v.setAttribute('stroke', c.core); }
  return cell;
}

/** the nucleus of a cell that is worn out for good: shut and dark, its chromatin packed in dense bands across it */
function shut(cell) {
  const t = F.cellSet('exhausted').nuc, N = cell.nucleus, r = N.r, line = [];
  N.recolor({ lit: F.mix(t.deep, t.core, 0.25), sh: F.mix(t.deep, t.core, 0.6) });
  const grp = g(cell.grp, { transform: `translate(${F.fx(N.x)},${F.fx(N.y)}) rotate(-14)` });
  for (const [u, w, bow] of [[-0.52, 0.2, 0.12], [0.02, 0.26, 0.14], [0.52, 0.2, 0.1]]) {
    const h = Math.sqrt(1 - u * u) * 0.86 * r, y = u * r, q = (w * r) / 2, b = bow * r;
    line.push([[-h, y - b], [-h * 0.5, y - q], [h * 0.1, y - q + b * 0.3], [h * 0.6, y - q - b * 0.2], [h, y - b], [h * 0.55, y + q - b * 0.2], [0, y + q + b * 0.3], [-h * 0.55, y + q]]);
  }
  el('path', { d: line.map((q) => F.I.toD(F.I.spline(q, true, 0.5), 2)).join(''), fill: F.mix(t.core, INK.pen, 0.5) }, grp);
  return cell;
}

/** an outline round a group of cells, `margin` px off them, eased and a little uneven: the edge of a patch of tissue.
 *  keep: [x0, y0, x1, y1] it stays within */
function around(cells, margin, { wave = 0.03, seed = 1, keep = null, n = 96 } = {}) {
  const cx = cells.reduce((m, c) => m + c.x, 0) / cells.length, cy = cells.reduce((m, c) => m + c.y, 0) / cells.length;
  let R = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * 2 * Math.PI, ux = Math.cos(a), uy = Math.sin(a);
    return Math.max(...cells.map((c) => { const b = (c.x - cx) * ux + (c.y - cy) * uy, h = (c.x - cx) * uy - (c.y - cy) * ux, q = c.r + margin; return Math.abs(h) < q ? b + Math.sqrt(q * q - h * h) : 0; }));
  });
  for (let k = 0; k < 3; k++) R = R.map((_, i) => (R[(i - 2 + n) % n] + 2 * R[(i - 1 + n) % n] + 2 * R[i] + 2 * R[(i + 1) % n] + R[(i + 2) % n]) / 8);
  return R.map((q, i) => {
    const a = (i / n) * 2 * Math.PI, k = q * (1 + wave * Math.sin(3 * a + seed) + wave * 0.7 * Math.sin(7 * a + 2 * seed)), x = cx + Math.cos(a) * k, y = cy + Math.sin(a) * k;
    return keep ? [F.clamp(x, keep[0], keep[2]), F.clamp(y, keep[1], keep[3])] : [x, y];
  });
}

// ================================================================== the bloodstream
/** the blood vessel under both places, from edge to edge of the plate; rbc: the red cells' x */
function bloodstream(p, L, { y, w, rbc }) {
  const { x0, x1 } = L, c = F.spline([2, -1.5, 1.5, -1, 2, -1.5, 1].map((d, i) => [x0 + ((x1 - x0) * i) / 6, y + d]), 200);
  return F.vesselAlong(p, { c, w, kind: 'blood', rbc: rbc.map((x) => (x - x0) / (x1 - x0)), red: w * 0.25, seed: 5 });
}

// ================================================================== the lymph node (cell scale)
// The dendritic cell at c with four T cells on it, all sizes at scale S. States: n0 (before), n1 (primed), n2 (anti-CTLA-4).
// Where each T cell sits: `at`, the angle of its contact on the dendritic cell; `dir`, the way it stands off it. Two share
// the broad upper face (the lens's subject: the regulatory T cell beside the weak match), the other two a flank each.
const SEATS = { treg: { at: -122, dir: -106 }, weak: { at: -56, dir: -75 }, strong: { at: 40, dir: 37 }, self: { at: 150, dir: 145 } };
const DC_SEED = 124;      // three processes, the two upper ones holding a broad face between them
const HELD = [-0.5, 0.5]; // the regulatory T cell's two CTLA-4 in the contact, each on a B7

function* nodeScene(host, G, { names, its }) {
  const { bean, c: [dx, dy], S, duct, leave, loose } = G, art = g(host);
  F.lymphNode(art, { ...bean, emph: 'context', core: [0.85, 0.83], cells: 'stipple', ports: [{ c: duct.c, w: duct.w }] });
  yield;
  const cone = g(art);
  const rT = 35 * S, gap = 42 * S, s = gap / F.SYN.gap, kr = Math.max(3.6, 5.2 * S), pitch = 26 * S, ySize = pitch / (2 * ARMS), lift = 22 * S, plus = Math.max(5.4, 6.4 * S);
  const pins = g(art);                                   // every contact's molecules, under both cells
  const dcG = g(art), sig = g(null);
  const dc = F.dendritic(dcG, { x: dx, y: dy, r: 74 * S, arms: 3, seed: DC_SEED, state: 'mature', emph: 0.8 });
  names.add(dcG, { kind: 'dc', name: NAMES.dc[0], gloss: NAMES.dc[1], fill: T('dc') });
  // the small molecules are named once the lens's are (out.molecules), so that Tab stops at the large ones while there is a lens
  const out = { cells: {}, S, cone, dc, up: polar(0, 0, lift, SEATS.treg.dir), molecules: [] };
  const mol = (node, k, fill) => out.molecules.push([node, { kind: k, name: NAMES[k][0], gloss: NAMES[k][1], fill }]);

  // a seat: the T cell stands `gap` off the highest point of the dendritic cell's surface under it, pressed flat; in the
  // frame across the gap +y runs toward the dendritic cell, 0 is the gap's middle, and floor(x) is the surface at x
  const seat = (k, r) => {
    const { at: a, dir } = SEATS[k], [px, py] = dc.edge(a), c = Math.cos(dir * F.D2R), n = Math.sin(dir * F.D2R);
    const surf = Array.from({ length: 41 }, (_, i) => { const [ex, ey] = dc.edge(a - 40 + 2 * i); return [(ey - py) * c - (ex - px) * n, (ex - px) * c + (ey - py) * n]; });
    const high = (x) => surf.reduce((m, q) => (Math.abs(q[0] - x) < Math.abs(m[0] - x) ? q : m))[1];
    const top = Math.max(...surf.filter((q) => Math.abs(q[0]) < 0.6 * r).map((q) => q[1]));
    const [cx, cy] = polar(px, py, top + gap + r * 0.86, dir), [mx, my] = polar(px, py, top + gap / 2, dir);
    return { cx, cy, dir, face: r * 0.86, mid: [mx, my], pt: inFrame(mx, my, dir + 180), frame: (p) => frame(p, mx, my, dir + 180), floor: (x) => gap / 2 + top - high(x) };
  };
  const b7At = (fr, x, q) => F.b7(fr, { x, y: gap / 2, s, dir: -1, ...BARE, th: 5 + Math.max(0, q.floor(x) - gap / 2) / s });

  for (const k of ['self', 'weak', 'strong']) {
    yield;
    const q = seat(k, rT), cellG = {};
    // the receptor and the keyed peptide it reads: the knob seats in a socket of its own shape, and in no other
    const own = g(pins), hand = k === 'self' ? 1 : -1, side = hand * 0.36 * rT, up = q.dir + 180, rec = g(own);
    const y0 = -gap / 2 - 2, y1 = q.floor(side) + 2, [tx, ty] = q.pt(side, y0), [mx, my] = q.pt(side, y1);
    const len = (y1 - y0 - (2.6 + 1.15) * kr) / 2;       // the two stalks take up what the pair leaves of the gap
    F.clonePin(rec, { x: tx, y: ty, ang: up, len, r: kr, shape: KEY[k] });
    const mhc = g(own);
    F.keyPin(mhc, { x: mx, y: my, ang: q.dir, len, r: kr, shape: KEY[k], role: k === 'self' ? 'pep' : 'hot' });
    // CD28, and the B7 it meets: always there for the strong match, freed by the drug for the weak and the self match
    const xc = -hand * 0.4 * rT, cd = q.frame(own), b7G = q.frame(own), tail = q.pt(xc, -gap / 2 - 2.1 * plus);
    F.cd28(cd, { x: xc, y: -gap / 2, s, dir: 1, ...BARE });
    b7At(b7G, xc, q);
    if (k !== 'strong') its.add(b7G, { a: (st) => one(st, ['n2']), t: () => 0.9 });
    if (k === 'weak') { out.second = { on: q.pt(xc + 0.1 * rT, 0), off: q.pt(xc, -0.12 * gap) }; mol(rec, 'tcr', T('cd8')); mol(mhc, 'mhc', ROLE.self.text); mol(cd, 'cd28', F.textOn(ROLE.cd28.line)); mol(b7G, 'b7', T('dc')); }
    const go = F.chip(sig, { x: tail[0], y: tail[1], r: plus, sign: 1, state: 'on' });
    its.add(go, { a: (st) => (k === 'strong' ? one(st, ['n1', 'n2']) : one(st, ['n2'])), t: () => (k === 'strong' ? 0.4 : 1.5) });

    for (const v of ['naive', 'act']) {
      const act = v === 'act', grp = g(art);
      const cell = F.tCell(grp, { x: q.cx, y: q.cy, r: rT * (act ? 1.03 : 1), kind: 'cd8', state: act ? 'activated' : 'naive', polarity: up, hof: up, flat: { ang: up, d: q.face }, emph: act ? 'subject' : 'context', granules: false, seed: { self: 7, weak: 2, strong: 5 }[k] });
      cellG[v] = { grp, cell };
      const gloss = act ? (k === 'self' ? 'Activated by the freed B7: a risk to healthy tissue.' : 'Signal 1 and enough CD28 "+": it divides.') : NAMES[k][1];
      names.add(grp, { kind: k, name: act ? `${NAMES[k][0]}, activated` : NAMES[k][0], gloss, fill: T('cd8') });
    }
    out.cells[k] = cellG;
    const tAct = { strong: 0.5, weak: 1.6, self: 2.0 }[k], av = cellG.act;
    its.add(cellG.naive.grp, { a: (st) => (k === 'strong' ? one(st, ['n0']) : one(st, ['n0', 'n1'])), t: (st) => (st === 'n0' ? 0 : tAct) });
    its.add(av.grp, { a: (st) => (k === 'strong' ? one(st, ['n1', 'n2']) : one(st, ['n2'])), t: (st) => (st === 'n0' ? 0 : tAct) });
    if (k !== 'strong') continue;
    // CTLA-4 comes up once a cell is activated, on its free side; in n2 the drug caps it
    const free = g(null), [x, y, n] = av.cell.edge(q.dir - 46), pin = F.ctla4Pin(free, { x, y, ang: n, len: 7.5 * S, r: Math.max(3, 5.2 * S) }), cap = g(free);
    drugOn(cap, pin.faces[1].slice(0, 2), pin.faces[1][2], { size: ySizeOf(11 * S), arm: 2 });
    av.grp.prepend(free);
    its.add(cap, { a: (st) => one(st, ['n2']), t: () => 0.2 });
  }

  // the regulatory T cell: its CTLA-4 holds two B7 (n0, n1); capped, it lets go and draws back (n2)
  yield;
  {
    const r = rT * 1.06, q = seat('treg', r), up = q.dir + 180;
    const held = q.frame(g(pins)), free = q.frame(g(pins));
    for (const i of HELD) b7At(held, i * pitch, q);
    b7At(free, 1.62 * pitch, q);
    mol(held, 'b7', T('dc')); mol(free, 'b7', T('dc'));
    its.add(held, { a: (st) => (st === 'n2' ? 0 : 1), t: () => 0.8 });
    its.add(free, { a: (st) => one(st, ['n2']), t: () => 0.8 });
    const wrap = g(art), hold = g(wrap), fr = q.frame(hold);
    for (const i of HELD) F.ctla4(fr, { x: i * pitch - CTLA4_MID * s, y: -gap / 2, s, dir: 1, ...BARE });
    // the drug: one Y across the two
    const drug = g(wrap), [hx, hy] = q.pt(0, -gap / 2 + CTLA4_TIP * s + HINGE * ySize);
    drugY(drug, { x: hx, y: hy, ang: up, size: ySize });
    its.add(drug, { a: (st) => one(st, ['n2']), t: () => 0.45 });
    const treg = F.regT(wrap, { x: q.cx, y: q.cy, r, emph: 'subject', seed: 3, hof: up, flat: { ang: up, d: q.face } });
    const side = g(null), [x, y, n] = treg.edge(q.dir - 64), pin = F.ctla4Pin(side, { x, y, ang: n, len: 7.5 * S, r: Math.max(3, 5.2 * S) }), cap = g(side);
    drugOn(cap, pin.faces[0].slice(0, 2), pin.faces[0][2], { size: ySizeOf(11 * S), arm: 1 });
    treg.grp.before(side);
    its.add(cap, { a: (st) => one(st, ['n2']), t: () => 0.25 });
    out.cells.treg = treg;
    out.drug = [hx + out.up[0], hy + out.up[1]];
    out.held = q.pt(0.72 * pitch, -gap / 2 + 4.4 * s);
    names.add(wrap, { kind: 'treg', name: NAMES.treg[0], gloss: NAMES.treg[1], fill: T('treg') });
    mol(hold, 'ctla4', T('cd8')); mol(drug, 'drugC', ROLE.drug.text);
    its.add(wrap, { xy: (st) => (st === 'n2' ? out.up : [0, 0]), t: () => 0.3 });
  }

  // a T cell whose receptor fits nothing here: it passes, touching no one
  {
    const [x, y, turn] = loose, grp = g(art), t = F.tCell(grp, { x, y, r: rT * 0.8, kind: 'cd8', state: 'naive', emph: 'faint', seed: 4 }), under = g(null);
    const [px, py, n] = t.edge(turn);
    F.clonePin(under, { x: px, y: py, ang: n, len: 4 * S, r: kr * 0.8, shape: KEY.none, emph: 'context' });
    t.grp.before(under);
    names.add(grp, { kind: 'none', name: NAMES.none[0], gloss: NAMES.none[1], fill: T('cd8') });
    out.cells.none = t;
  }

  // the copies that leave: each activated clone's daughters, in the bloodstream, a little apart from the next clone's, the first out ahead
  yield;
  const row = ['self', 'self', 'weak', 'weak', 'strong', 'strong', 'strong'], apart = { self: 0, weak: leave.gap, strong: 2 * leave.gap }, tLeave = { strong: 1.1, weak: 2.5, self: 2.9 }, nth = {};
  out.copies = row.map((k, i) => {
    const wrap = g(art), up = [0.6, -1, 0.9, -0.5, 0.3, -1.1, 0.7][i] * leave.r * 0.12, x = leave.x + i * leave.pitch + apart[k] + [0, 1.5, 0, -1.5, 0.5, -1, 1][i], y = leave.y + leave.r * 0.36 + up, j = (nth[k] = (nth[k] ?? -1) + 1);
    const c = F.tCell(wrap, { x, y, r: leave.r, kind: 'cd8', state: 'activated', polarity: [12, 28, 4, 22, 14, 30, 8][i], emph: 'subject', granules: false, seed: 10 + i });
    const under = g(null), [kx, ky] = c.edge(-84);
    F.clonePin(under, { x: kx, y: ky + 1, ang: -90 + [7, -6, 9, -4, 5, -8, 3][i], len: 1.2, r: leave.key, shape: KEY[k] });
    c.grp.before(under);
    names.add(wrap, { kind: 'copy', name: k === 'self' ? 'Self-reactive copies' : `${NAMES[k][0]}: copies`, gloss: NAMES.copy[1], fill: T('cd8') });
    const st = k === 'strong' ? ['n1', 'n2'] : ['n2'], n = k === 'strong' ? 2 - j : 1 - j;
    its.add(wrap, { a: (v) => one(v, st), xy: (v) => (st.includes(v) ? [0, 0] : [duct.x - x, -leave.r * 0.6]), t: (v) => (v === 'n0' ? 0 : tLeave[k] + n * 0.18), d: 0.35, tm: 0.1 });
    return { k, x, y, wrap };
  });
  art.append(sig);

  // the lens's source: the two contacts on the upper face, the regulatory T cell's and the weak match's
  const a = seat('treg', rT).mid, b = seat('weak', rT).mid;
  out.contact = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  out.src = { x: out.contact[0], y: out.contact[1], r: Math.hypot(b[0] - a[0], b[1] - a[1]) / 2 + 24 * S };
  return out;
}

// ================================================================== the tumour (cell scale)
// States: t0 (before), t3 (braked), and the switches: none (= t3), ctla4, pd1, both. Six cancer cells in a nest, each with
// one part: `worn` holds the terminally exhausted cell, `lead` beside it meets the fresh killer, `left` the strong match's
// copy, `right` the weak match; `mid` and `far` stand by. In step 3 one cell divides into `right` and `far`.
// Centres and radii are the desktop's, in its px; a layout maps them (map: [x, y, kx, ky, kr]) and may move some (`at`).
const NEST = {
  lead: [790, 298, 57], worn: [896, 290, 55], far: [998, 300, 50], left: [737, 392, 53], mid: [843, 391, 51], right: [946, 394, 52],
  one: [970, 348, 52],
  fresh: -104, terminal: -80, a: 142, b: 50,
  aPin: 62, bPin: -43, dPins: [-116, -44],   // where free PD-1 stands: on the two arrivals, off the way they are docked; on the daughter
  stem: [846, 110, 33], daughter: [930, 90, 25], tam: [1086, 383, 46.5], out: [846, 492, 21], pass: 902,
};
const SIX = ['lead', 'worn', 'far', 'left', 'mid', 'right'];

function* tumourScene(host, G, { names, its }) {
  const [mx, my, kx, ky, kr] = G.map, N = { ...NEST, ...G.at }, S = kr;
  const P = ([x, y, r = 0]) => ({ x: mx + (x - 606) * kx, y: my + (y - 64) * ky, r: r * kr });
  const art = g(host), spot = Object.fromEntries([...SIX, 'one', 'stem', 'daughter', 'tam', 'out'].map((n) => [n, P(N[n])])), nest = SIX.map((n) => spot[n]);
  // the tissue: connective tissue round the nest, down to the vessel, and the tumour's own tint close about its cells
  const [bx0, by0, bx1] = G.keep, docked = [['lead', 'fresh'], ['worn', 'terminal'], ['left', 'a'], ['right', 'b']].map(([n, at]) => { const [x, y] = polar(spot[n].x, spot[n].y, spot[n].r + 60 * S, N[at]); return { x, y, r: 38 * S }; });
  const tissue = [...nest, ...['stem', 'daughter', 'tam', 'out'].map((n) => spot[n]), ...docked];
  F.tissueGround(art, { kind: 'stroma', texture: false, emph: 'faint', pts: around(tissue, 38 * S, { seed: 5, wave: 0.02, keep: [bx0, by0, bx1, G.bandY] }) });
  F.tissueGround(art, { kind: 'stroma', pts: around(tissue, 22 * S, { seed: 2, wave: 0.014, keep: [bx0, by0, bx1, G.bandY] }), cell: 34 * S, seed: 6 });
  F.tissueGround(art, { kind: 'tumour', pts: around(nest, 15 * S, { wave: 0.012, seed: 4 }) });
  yield;
  const cone = g(art), out = { cells: {}, cone, S, molecules: [], riders: [], seated: [] }, sig = g(null);   // riders: the copies in the bloodstream, which an arrival's card keeps off; seated: the looks of the strong match's copy, whose card has a place of its own (G.seat)
  const rT = N.rT ? N.rT : 38 * S, key = Math.max(3.4, 5.4 * S), ySize = ySizeOf(13 * S), minus = Math.max(5.6, 7.4 * S);
  const all = ['t3', 'none', 'ctla4', 'pd1', 'both'], drugged = ['pd1', 'both'];
  const mol = (node, k, fill) => out.molecules.push([node, { kind: k, name: NAMES[k][0], gloss: NAMES[k][1], fill }]);

  // where the cells of the nest lean on one another they are pressed flat
  const pressed = (n, among = SIX) => among.filter((m) => m !== n).flatMap((m) => {
    const a = spot[n], b = spot[m], d = Math.hypot(b.x - a.x, b.y - a.y), lim = (d * a.r) / (a.r + b.r) - 0.7;
    return lim < a.r * 1.05 ? [{ ang: ang(a.x, a.y, b.x, b.y), d: lim }] : [];
  });
  const pl = Math.max(3.4, 6.2 * S);   // the leading contact's PD-1 and PD-L1
  const pdl1 = (deg, r = Math.max(2.6, 4.4 * S)) => ({ deg, pin: 'pdl1', len: 7 * S, r });
  // (face: PD-L1 that stands in the contact, where the cell itself puts no pin; loose: one that a PD-1 held while the cell lived)
  const stand = (p, cell, list, emph) => { for (const q of list) { const [px, py] = cell.edge(q.deg, -2); F.pdl1Pin(p, { x: px, y: py, ang: q.deg, len: q.len, r: q.r, emph }); } };
  const cancer = (n, { seed, pins = [], face = [], docks = [], dies = [], killer = 0, loose = [], bodies, show = null, from = null, emph = 'subject' }) => {
    const { x, y, r } = spot[n], wrap = g(art), live = g(wrap), foot = g(live), flat = [...pressed(n), ...docks.map((a) => ({ ang: a, d: r * 0.9 }))];
    const c = F.cancerCell(live, { x, y, r: r * 1.04, seed, emph, flat, pins });
    stand(foot, c, face, emph);
    names.add(live, { kind: 'cancer', name: NAMES.cancer[0], gloss: NAMES.cancer[1], fill: T('cancer') });
    if (dies.length) {
      // the dying cell shrinks toward the killer that holds it
      const dead = g(wrap), under = g(dead), [ex, ey] = polar(x, y, r * 0.16, killer), corpse = F.cancerCell(dead, { x: ex, y: ey, r: r * 0.97, seed, state: 'apoptotic', bodies, emph: 'subject' });
      stand(under, corpse, [...pins, ...face, ...loose], 'subject');
      names.add(dead, { kind: 'dead', name: NAMES.dead[0], gloss: NAMES.dead[1], fill: T('cancer') });
      its.add(live, { a: (s) => (dies.includes(s) ? 0 : 1), t: () => 2.9, d: 0.7 });
      its.add(dead, { a: (s) => one(s, dies), t: () => 2.9, d: 0.7 });
    }
    if (show) its.add(wrap, { a: (s) => one(s, show), xy: from ? (s) => (show.includes(s) ? [0, 0] : from) : null, t: () => 1.3, d: 0.5, dm: 1.2 });
    c.wrap = wrap;   // alive or dying: what the card of a T cell on it keeps off
    return c;
  };
  const toward = (n) => [(spot.one.x - spot[n].x) * 0.8, (spot.one.y - spot[n].y) * 0.8];
  const oneG = g(art);
  F.cancerCell(oneG, { ...spot.one, seed: 3, emph: 0.7, pins: [pdl1(12)], flat: pressed('one', ['worn', 'mid']) });
  names.add(oneG, { kind: 'cancer', name: NAMES.cancer[0], gloss: NAMES.cancer[1], fill: T('cancer') });
  its.add(oneG, { a: (s) => one(s, ['t0']), t: () => 1.3, d: 0.4 });
  cancer('mid', { seed: 15, emph: 0.7 });
  yield;
  cancer('far', { seed: 5, emph: 0.7, pins: [pdl1(-52), pdl1(-8)], show: all, from: toward('far') });
  const right = cancer('right', { seed: 6, emph: 0.7, docks: [N.b], pins: [pdl1(96)], dies: ['ctla4', 'both'], killer: N.b, show: all, from: toward('right') });
  yield;
  const left = cancer('left', { seed: 11, emph: 0.7, docks: [N.a], pins: [pdl1(186)], loose: [pdl1(N.a + 20, pl)], bodies: [[-58, 1.26, 0.09], [82, 1.24, 0.11, true]], dies: drugged, killer: N.a });
  const worn = cancer('worn', { seed: 9, docks: [N.terminal] });
  yield;
  const lead = cancer('lead', { seed: 13, docks: [N.fresh], pins: [pdl1(-52)], face: [pdl1(N.fresh - 25, pl), pdl1(N.fresh + 25, pl)], dies: drugged, killer: N.fresh });

  // a T cell docked on cancer cell c at angle a, its receptor pairs closed. The target's pins lie over its sockets: in the T
  // cell's group, or in `held`, a group that stays with the target while the T cell is still on its way
  const LAND = 1.05;   // s from an arrival's start to its contact
  const dockOn = (p, c, a, { r, pairs, gap = null, held: over = null, ...cell }) => {
    const D = F.dock(p, { a: { draw: F.tCell, kind: 'cd8', r, ...cell }, b: c, ang: a, pairs, gap });
    for (const q of D.pairs) if (q.b) (over || D.grp).append(q.b.grp);
    return { t: D.a, D, x: D.a.x, y: D.a.y, contact: [D.contact.x, D.contact.y], gap: D.gap };
  };
  const reads = (shape) => ({ a: { pin: 'clone', shape, r: key, len: 3 * S }, b: { pin: 'key', shape, r: key, len: 3.5 * S, role: 'hot' } });
  // the pairs of the leading contact, as its lens shows them: a receptor on its peptide between two PD-L1, held or free
  const tcr = { a: { pin: 'tcr', cup: Math.max(3.2, 5.4 * S), len: 11 * S }, b: { pin: 'mut', r: Math.max(2.7, 4.8 * S), len: 4.6 * S }, off: 0 };
  const held = (sg) => ({ a: { pin: 'pd1', r: pl, len: pl * 1.35 }, b: { pin: 'pdl1', r: pl, len: 6 * S }, off: sg * 0.62 * rT });
  const idle = (sg) => ({ a: null, b: { pin: 'pdl1', r: pl, len: 6 * S }, off: sg * 0.62 * rT });
  const brakeChip = (p, d, a, off, r = minus) => { const q = d.D.contact.at(off).a, [x, y] = polar(q[0], q[1], r + 2.5 * S, a); return F.chip(p, { x, y, r, sign: -1, state: 'on' }); };
  /** a pair of PD-1 on a cell's free side at each of `degs`, and in a group of its own the drug across each pair, as in the lens:
   *  { bare, drug, at: the drugs' hinges } */
  const pairPd1 = (cell, degs, emph = 'subject') => {
    const bare = g(null), drug = g(bare), r = Math.max(2.8, 5.2 * S), len = 7.5 * S, w = ARMS * ySize;
    const at = degs.map((deg) => {
      const half = Math.asin(Math.min(0.9, w / cell.r)) / F.D2R, [ax, ay] = cell.edge(deg - half), [bx, by] = cell.edge(deg + half), [ex, ey] = cell.edge(deg);
      const x = (ax + bx) / 2, y = (ay + by) / 2, n = ang(ax, ay, bx, by) - 90, P2 = inFrame(x, y, n), over = Math.max(0, (ex - x) * Math.cos(n * F.D2R) + (ey - y) * Math.sin(n * F.D2R));   // over: how far the cell bulges over the chord between the two feet
      for (const sg of [-1, 1]) { const [px, py] = P2(sg * w, -1.6); F.pd1Pin(bare, { x: px, y: py, ang: n, len: len + over + 1.6, r, emph }); }
      const [hx, hy] = P2(0, over + len + 0.6 * r + HINGE * ySize);
      return drugY(drug, { x: hx, y: hy, ang: n, size: ySize, emph }).at.sign;
    });
    cell.grp.before(bare);
    bare.append(drug);
    return { bare, drug, at };
  };
  /** PD-1 on a cell's free side at each of `degs`, and in a group of its own the drug on each, leaning one way and the other
   *  in turn (lean: which first): { bare, drug, at: the drugs' hinges } */
  const freePd1 = (cell, degs, emph = 'subject', lean = 0) => {
    const bare = g(null), drug = g(bare), at = degs.map((deg, i) => { const [x, y, n] = cell.edge(deg), pin = F.pd1Pin(bare, { x, y, ang: n, len: 7.5 * S, r: Math.max(2.8, 5.2 * S), emph }); return drugOn(drug, pin.tip, n, { size: ySize, arm: (i + lean) % 2 ? 1 : 2, emph }).at.sign; });
    cell.grp.before(bare);
    bare.append(drug);
    return { bare, drug, at };
  };

  // the terminally exhausted cell: braked in t3 / none / ctla4; with anti-PD-1 its PD-1 is capped and it barely changes
  yield;
  {
    const wrap = g(art, { class: 'tb-terminal' }), lo = g(wrap), hi = g(wrap), a = N.terminal, look = (p, ps, gap, emph) => { const d = dockOn(p, worn, a, { r: rT * 0.97, seed: 32, gap, state: 'exhausted', grade: 1, pd1: false, emph, pairs: ps }); shut(d.t); return d; };
    const d = look(lo, [held(-1), tcr, held(1)], null, 'subject'), dh = look(hi, [idle(-1), tcr, idle(1)], d.gap, 0.8), degs = [a + 38, a + 98];
    const p0 = pairPd1(d.t, degs), p1 = pairPd1(dh.t, degs, 0.8);
    p0.drug.remove();
    const chipG = g(sig);
    for (const sg of [-1, 1]) brakeChip(chipG, d, a, sg * 0.62 * rT);
    names.add(wrap, { kind: 'terminal', name: NAMES.terminal[0], gloss: NAMES.terminal[1], fill: T('cd8'), at: ringAt(wrap, d, 1.2 * rT), keepOut: [worn.wrap] });
    out.terminal = wrap;
    for (const q of [d, dh]) for (const i of [0, 2]) { if (q.D.pairs[i].a) mol(q.D.pairs[i].a.grp, 'pd1', T('cd8')); mol(q.D.pairs[i].b.grp, 'pdl1', ROLE.pdl1.text); }
    mol(p1.bare, 'pd1', T('cd8')); mol(p1.drug, 'drugP', ROLE.drug.text);
    its.add(lo, { a: (s) => (drugged.includes(s) ? 0 : 1), t: () => 0.6, d: 0.6 });
    its.add(hi, { a: (s) => one(s, drugged), t: () => 0.6, d: 0.6 });
    its.add(chipG, { a: (s) => one(s, ['t3', 'none', 'ctla4']), t: (s) => (s === 't3' ? 0.5 : 0.4) });
    out.cells.terminal = d;
    out.held = d.D.pairs[0].a.head;
  }

  // the stem-like reserve (TCF1 on, one PD-1): divides once in t3 (its daughter wears out); makes a fresh killer with anti-PD-1
  const st = spot.stem;
  yield;
  {
    const stemG = g(art), stem = F.tCell(stemG, { x: st.x, y: st.y, r: st.r, kind: 'cd8', state: 'resting', emph: 'subject', seed: 21 });
    F.tcf1Mark(stemG, { x: stem.at.nucleus[0], y: stem.at.nucleus[1], r: st.r });
    const pd = freePd1(stem, [N.stemPin ?? 200]);
    names.add(stemG, { kind: 'stem', name: NAMES.stem[0], gloss: NAMES.stem[1], fill: T('cd8'), keepOut: [out.terminal, lead.wrap] });
    its.add(pd.drug, { a: (s) => one(s, drugged), t: () => 0.3 });
    out.cells.stem = stem;
  }
  {
    const q = spot.daughter, wrap = g(art), bright = g(wrap), dim = g(wrap);
    F.tCell(bright, { ...q, kind: 'cd8', state: 'resting', emph: 'subject', seed: 41 });
    const worn2 = F.tCell(dim, { ...q, kind: 'cd8', state: 'exhausted', emph: 'context', pd1: false, seed: 41 }), pd = freePd1(worn2, N.dPins, 'context');
    its.add(pd.drug, { a: (s) => one(s, drugged), t: () => 0.4 });
    out.cells.daughter = worn2;
    names.add(wrap, { kind: 'daughter', name: NAMES.daughter[0], gloss: NAMES.daughter[1], fill: T('cd8') });
    its.add(wrap, { a: (s) => (s === 't0' ? 0 : 1), xy: (s) => (s === 't0' ? [st.x - q.x, st.y - q.y] : [0, 0]), t: () => 0.9, d: 0.3, dm: 1.0 });
    its.add(bright, { a: (s) => (s === 't0' ? 1 : 0), t: () => 2.2, d: 0.9 });
    its.add(dim, { a: (s) => (s === 't0' ? 0 : 1), t: () => 2.2, d: 0.9 });
  }

  // the fresh killer: the reserve's new daughter, beside the terminal cell (pd1, both), across a gap as wide as the
  // terminal cell's, so that the free PD-L1 beside its receptor stop short of it
  yield;
  {
    const wrap = g(art), keys = g(art), d = dockOn(wrap, lead, N.fresh, { r: rT, held: keys, gap: out.cells.terminal.gap, seed: 23, state: 'activated', emph: 'subject', pairs: [tcr] });
    const pd = pairPd1(d.t, [N.fresh - (N.freshPin ?? 48)]);
    names.add(wrap, { kind: 'fresh', name: NAMES.fresh[0], gloss: NAMES.fresh[1], fill: T('cd8'), keepOut: [lead.wrap] });
    mol(pd.drug, 'drugP', ROLE.drug.text);
    out.drug = pd.at;
    const to = ang(st.x, st.y, d.x, d.y), arr = g(art);
    F.arrow(arr, [polar(st.x, st.y, st.r + 5 * S, to), d.t.edge(to + 180, 5 * S).slice(0, 2)], { color: INK.type, w: 1.6, head: Math.max(5.5, 8 * S), solidHead: true });
    its.add(wrap, { a: (s) => one(s, drugged), xy: (s) => (drugged.includes(s) ? [0, 0] : [st.x - d.x, st.y - d.y]), t: () => 1.0, d: 0.3, dm: 1.3 });
    its.add(keys, { a: (s) => one(s, drugged), t: () => 1.0 + LAND, d: 0.25 });
    its.add(arr, { a: (s) => one(s, drugged), t: () => 1.8 });
    out.cells.fresh = d;
  }

  // arrivals out of the bloodstream. Every one carries its clone's receptor, so the tumor shows only clones the node sent
  // out (finger; hook with anti-CTLA-4) or clones primed elsewhere (twin, bulb: anti-PD-1)
  const door = [P([N.pass, 0]).x, G.bandY + 6];
  const slot = function* (c, a, seed, plan, { braked = false } = {}) {
    // plan: { state: { act: boolean, key: shape, t, here: it is docked already } }; each look is drawn once and cross-faded.
    // braked: a PD-L1 stands in its contact, held by PD-1; once the drug covers PD-1 on the cell's free side nothing holds it
    const wrap = g(art), over = g(art), idOf = (q) => (q ? `${q.act}:${q.key}` : null), looks = new Set(), on = Object.keys(plan);
    let d = null, atRest = null;
    for (const q of Object.values(plan)) {
      const id = idOf(q);
      if (looks.has(id)) continue;
      looks.add(id);
      yield;
      const grp = g(wrap), keys = g(over), r = rT * 0.96;
      d = dockOn(grp, c, a, { r, seed, gap: d?.gap ?? null, held: keys, state: q.act ? 'activated' : 'resting', granules: q.act ? 'auto' : false, emph: q.act ? 'subject' : 0.75, pairs: braked ? [{ ...reads(q.key), off: -0.36 * r }, ...(q.act ? [] : [{ ...held(1), off: 0.46 * r }])] : [reads(q.key)] });
      if (!q.act) {
        brakeChip(grp, d, a, 0.46 * r);
        // its PD-L1 is the cancer cell's: it outlasts the hold, until the cell dies with one of its own
        const own = g(over);
        own.append(d.D.pairs[1].b.grp);
        its.add(own, { a: (s) => (plan[s] && !plan[s].act ? 1 : 0), t: (s) => (plan[s]?.act === false ? plan[s].t + LAND : 2.9), d: 0.5 });
        atRest = d.t;
      }
      if (braked) out.seated.push(grp);
      if (braked) { const pd = pairPd1(d.t, [a + N.aPin], q.act ? 'subject' : 0.75); if (q.act) mol(pd.drug, 'drugP', ROLE.drug.text); else pd.drug.remove(); }
      const N2 = q.act ? NAMES.arrival : NAMES.braked;
      names.add(grp, { kind: q.act ? 'arrival' : 'braked', name: N2[0], gloss: braked && G.chars ? F.wrap(N2[1], G.chars) : N2[1], fill: T('cd8'), at: ringAt(grp, d, 1.2 * r), keepOut: () => [c.wrap, ...out.riders] });
      its.add(grp, { a: (s) => (idOf(plan[s]) === id ? 1 : 0), t: (s) => plan[s]?.t ?? 0, d: 0.3 });
      its.add(keys, { a: (s) => (idOf(plan[s]) === id ? 1 : 0), t: (s) => (plan[s] ? plan[s].t + (plan[s].here ? 0 : LAND) : 0), d: 0.25 });
    }
    its.add(wrap, { a: (s) => one(s, on), xy: (s) => (on.includes(s) ? [0, 0] : [door[0] - d.x, door[1] - d.y]), t: (s) => plan[s]?.t ?? 0, d: 0.3, dm: 1.5 });
    return { ...d, atRest };
  };
  const brk = (key2, t) => ({ act: false, key: key2, t }), act = (key2, t, here = false) => ({ act: true, key: key2, t, here });
  // the strong match's copy, the node's one clone with no drug: braked by PD-L1 until anti-PD-1; the weak match that only
  // anti-CTLA-4 supplies gets through
  out.cells.a = yield* slot(left, N.a, 24, { t3: brk(KEY.strong, 1.2), none: brk(KEY.strong, 1.2), ctla4: brk(KEY.strong, 1.2), pd1: act(KEY.strong, 1.2, true), both: act(KEY.strong, 1.2, true) }, { braked: true });
  out.cells.b = yield* slot(right, N.b, 25, { ctla4: act(KEY.weak, 1.5), both: act(KEY.weak, 1.5) });
  // it carries less PD-1, one on its free side, where no PD-L1 reaches it
  { const pd = freePd1(out.cells.b.t, [N.b + N.bPin], 'subject', 1); mol(pd.drug, 'drugP', ROLE.drug.text); its.add(pd.drug, { a: (s) => one(s, ['both']), t: () => 0.3 }); }
  // just out of the blood: a second weak match (anti-CTLA-4 alone) or a clone primed elsewhere (anti-PD-1), and behind it
  // another coming through the wall
  yield;
  for (const [shape, on] of [[KEY.weak, ['ctla4']], [KEY.away1, drugged]]) {
    const { x, y, r } = spot.out, wrap = g(art), t = F.tCell(wrap, { x, y, r, kind: 'cd8', state: 'activated', polarity: -112, emph: 'subject', granules: 'rear', seed: 27 }), under = g(null), [px, py, n] = t.edge(-62);
    F.clonePin(under, { x: px, y: py, ang: n, len: 2.5 * S, r: key * 0.86, shape });
    t.grp.before(under);
    names.add(wrap, { kind: 'arrival', name: NAMES.arrival[0], gloss: NAMES.arrival[1], fill: T('cd8') });
    its.add(wrap, { a: (s) => one(s, on), xy: (s) => (on.includes(s) ? [0, 0] : [door[0] - x, door[1] - y]), t: () => 2.0, d: 0.3, dm: 1.2 });
    out.cells.out = t;
  }
  {
    const r = spot.out.r * 0.92, wrap = g(art), pinG = g(wrap), t = F.squeezingCell(wrap, { x: door[0], y: door[1], ang: -90, r, gap: r * 0.62, wall: Math.max(4, 6 * S), k: 0.55, entity: 'cd8', granules: false, seed: 3 }), [fx, fy] = t.at.front;
    out.wall = [door[0], door[1] + r * 1.1];   // on its half still in the blood
    F.clonePin(pinG, { x: fx, y: fy + 1, ang: -80, len: 2.5 * S, r: key * 0.86, shape: KEY.away2 });
    names.add(wrap, { kind: 'arrival', name: NAMES.arrival[0], gloss: NAMES.arrival[1], fill: T('cd8') });
    its.add(wrap, { a: (s) => one(s, drugged), t: () => 2.5, d: 0.5 });
  }
  // the tumour macrophage: PD-L1 on myeloid cells too
  yield;
  {
    const { x, y, r } = spot.tam, wrap = g(art), pinG = g(wrap), tam = tumourMacrophage(wrap, { x, y, r, seed: 4, reach: [152, -72], emph: 0.7 });
    for (const a of [-112, -38, 62]) { const [px, py, n] = tam.edge(a); F.pdl1Pin(pinG, { x: px, y: py, ang: (n + 2 * a) / 3, len: 7 * S, r: Math.max(2.6, 4.2 * S), emph: 0.7 }); }
    names.add(wrap, { kind: 'tam', name: NAMES.tam[0], gloss: NAMES.tam[1], fill: T('macrophage') });
    out.cells.tam = tam;
  }
  art.append(sig);
  out.srcOf = (d) => ({ x: d.contact[0], y: d.contact[1], r: 32 * S });
  return out;
}

// ================================================================== loupes (molecular scale)
// Local units for a loupe of r = 200 at 7 px/nm, scaled by u = r / 200 (s = 7u): the same picture at every size. The
// ground is contactGround(): two faces SYN.gap (18 nm) apart, bending gently alike, on which every pair meets.
const LIFT = 5;         // nm the Treg draws back once its CTLA-4 is capped and lets go of B7
const YANG = 50;        // half-angle of a bivalent drug Y's arms: tips IGW apart
const IGK = 0.6;        // the drug's scale, the kit's own
const IGL = 1.3 + 8.2 * IGK;   // nm, hinge to a Fab tip (igg)
const IGW = 2 * IGL * Math.sin(YANG * F.D2R);
const chipR = (s) => Math.max(7, 1.45 * s);
const contact = (I, { R, s, top, bottom }) => F.contactGround(I, { box: [-R, -R, R, R], round: R, s, top, bottom, wave: { amp: 0.42 * s, length: 40 * s, phase: 0.4 }, over: LIFT * s + 4 });

/** a lens on the contact `from`, its two lines laid in `cone`, behind the cells that stand between it and the ring: → the loupe, its words
 *  in a tb-labels layer, `cone` the lines' group. low: [deg on the ring, deg on the lens]: where the lower line runs, when a cell stands
 *  in the way of the two circles' tangent */
function lens(root, { cx, cy, r, from, cone, layout, low = null }) {
  const lp = F.loupe(root, { cx, cy, r, from, k: 1, layout });
  if (low) [polar(from.x, from.y, from.r, low[0]), polar(cx, cy, r, low[1])].forEach((q, i) => { lp.tangents[1].setAttribute(`x${i + 1}`, F.fx(q[0])); lp.tangents[1].setAttribute(`y${i + 1}`, F.fx(q[1])); });
  lp.cone = g(cone);
  lp.cone.append(...lp.tangents);
  lp.labels.classList.add('tb-labels'); lp.labels.style.pointerEvents = 'none';
  return lp;
}

/** the node loupe: the Treg (left) and the weak match (right) on one dendritic cell. States n0/n1 | n2 */
function nodeLoupe(root, { its, names, small = false, ...o }) {
  const u = o.r / 200, s = 7 * u, lp = lens(root, o);
  const I = lp.inner, R = lp.R, split = -10 * u;
  // two cells above, each edge turning up and away from the other's
  const rr = 15 * u, th = F.SYN.th * s;
  const B = contact(I, { R, s, bottom: 'dc', top: [{ entity: 'treg', turn: { x: split - th / 2 - rr - 2 * u, r: rr } }, { entity: 'cd8', turn: { x: split + th / 2 + rr + 2 * u, r: rr, side: -1 } }] });
  const foot = (side, x) => ({ ...B.foot(side, x), s, labels: false });
  const up = (el2) => its.add(el2, { xy: (st) => (st === 'n2' ? [0, -LIFT * s] : [0, 0]), t: () => 0.5, dm: 1.2 });
  up(B.top[0].grp);
  const tg = g(I), mol = g(I), sig = g(I);
  up(tg);
  const pt = {};
  // CTLA-4 pair on the Treg; bound to two B7 (n1); capped by one bivalent drug Y (n2)
  const xa = -150 * u, xb = xa + IGW * s;
  const ctlaG = g(tg, { 'data-hit': 'ctla4' });
  const ca = F.ctla4(ctlaG, foot('top', xa)), cb = F.ctla4(ctlaG, foot('top', xb));
  names.add(ctlaG, { kind: 'ctla4', name: NAMES.ctla4[0], gloss: NAMES.ctla4[1], fill: T('cd8') });
  const drugG = g(tg, { 'data-hit': 'drugC' });
  const ab = F.igg(drugG, { tip: cb.at.face, s, k: IGK, fab1: YANG, fab2: -YANG, fc: 180, variant: 'drug', labels: false });
  names.add(drugG, { kind: 'drugC', name: NAMES.drugC[0], gloss: NAMES.drugC[1], fill: ROLE.drug.text, keepOut: [ctlaG] });
  its.add(drugG, { a: (st) => one(st, ['n2']), xy: (st) => (st === 'n2' ? [0, 0] : [-30 * u, 40 * u]), t: () => 0.1, d: 0.5, dm: 0.9 });
  pt.ctla4 = cb.at.igv2; pt.ctla4a = ca.at.igv2; pt.drug = ab.at.hinge;
  // B7: a under CTLA-4 a, then free in the middle; b under CTLA-4 b, then at CD28
  const xt = 66 * u, xc = 148 * u, xf = split - 2 * u, yB = (x) => B.at(x).yBf;
  const b7a = g(mol, { 'data-hit': 'b7' }), b7b = g(mol, { 'data-hit': 'b7' });
  F.b7(b7a, foot('bottom', xa));
  F.b7(b7b, foot('bottom', xb));
  for (const b of [b7a, b7b]) names.add(b, { kind: 'b7', name: NAMES.b7[0], gloss: NAMES.b7[1], fill: T('dc') });
  its.add(b7a, { xy: (st) => (st === 'n2' ? [xf - xa, yB(xf) - yB(xa)] : [0, 0]), t: () => 0.9, dm: 1.3 });
  its.add(b7b, { xy: (st) => (st === 'n2' ? [xc - xb, yB(xc) - yB(xb)] : [0, 0]), t: () => 1.0, dm: 1.6 });
  // B7 stripped off: one taken into the Treg in a vesicle of its membrane, whose inner face it hangs from
  const vr = (small ? 3.4 : 5.2) * s, vx = (small ? -108 : -74) * u, vy = B.yT - B.th / 2 - vr - (small ? 0.3 : 1.4) * s, vth = (small ? 1.1 : 1.5) * s;
  const vesG = g(tg, { 'data-hit': 'vesicle' });
  el('circle', { cx: vx, cy: vy, r: vr - vth / 2, fill: INK.paper }, vesG);
  F.membranePath(vesG, Array.from({ length: 48 }, (_, i) => polar(vx, vy, vr - vth / 2, i * 7.5)), vth, F.membraneTone('treg', 'subject'), { closed: true, level: 'bands' });
  F.b7(vesG, { x: vx, y: vy + vr - vth, s: s * (small ? 0.41 : 0.7), dir: -1, tm: false, labels: false });
  names.add(vesG, { kind: 'vesicle', name: NAMES.vesicle[0], gloss: NAMES.vesicle[1], fill: T('treg') });
  its.add(vesG, { a: (st) => (st === 'n2' ? 0 : 1), t: () => 0.1 });
  pt.vesicle = polar(vx, vy, vr - vth / 2, -60);
  // the weak match: TCR (a loose fit) on MHC I with its tumour peptide, CD28 beside it
  const tcrG = g(mol, { 'data-hit': 'tcr' });
  const tcr = F.tcr(tcrG, { ...foot('top', xt), lift: 0.35 });
  names.add(tcrG, { kind: 'tcr', name: NAMES.tcr[0], gloss: 'A weak match: its loops fit the peptide loosely.', fill: T('cd8') });
  const mhcG = g(mol, { 'data-hit': 'mhc' });
  F.mhc1(mhcG, { ...foot('bottom', xt), peptide: 'neo' });
  names.add(mhcG, { kind: 'mhc', name: NAMES.mhc[0], gloss: NAMES.mhc[1], fill: ROLE.self.text });
  F.recognition(sig, { x: xt, y: B.at(xt).yMid + 0.6 * s, r: 4.4 * s, line: 'cd8', chip: false });
  const chipAt = (x) => ({ x, y: B.at(x).yChip, r: chipR(s), sign: 1 });
  F.chip(sig, { ...chipAt(xt), state: 'on' });
  const cdG = g(mol, { 'data-hit': 'cd28' });
  const c28 = F.cd28(cdG, foot('top', xc));
  names.add(cdG, { kind: 'cd28', name: NAMES.cd28[0], gloss: NAMES.cd28[1], fill: F.textOn(ROLE.cd28.line) });
  const offC = F.chip(sig, { ...chipAt(xc), state: 'off' }), onC = F.chip(sig, { ...chipAt(xc), state: 'on' });
  its.add(offC, { a: (st) => (st === 'n2' ? 0 : 1), t: () => 2.4 });
  its.add(onC, { a: (st) => one(st, ['n2']), t: () => 2.4 });
  pt.tcr = tcr.at.beta; pt.cd28 = c28.at.igv2;
  Object.assign(lp, { pt, B, u, s, split });
  return lp;
}

/** the tumour loupe: a T cell on a cancer cell at the cancer cell's edge. kind 'brake' (terminal cell,
 *  PD-1 on PD-L1) | 'free' (the fresh killer, PD-1 capped beyond the edge) */
function tumourLoupe(root, { kind, its, names, chipsOn, ...o }) {
  const u = o.r / 200, s = 7 * u, lp = lens(root, o);
  const I = lp.inner, R = lp.R;
  // the cancer cell lies flat under the contact, then curves away round its edge
  const B = contact(I, { R, s, top: { entity: 'cd8', emph: kind === 'brake' ? 'context' : 'subject' }, bottom: { entity: 'cancer', turn: { x: -6 * u, r: 120 * u } } });
  const foot = (side, x) => ({ ...B.foot(side, x), s, labels: false }), chipAt = (x) => ({ x, y: B.at(x).yChip, r: chipR(s) });
  const mol = g(I), sig = g(I);
  const pt = {};
  const xt = -86 * u, xs = [-150 * u, -26 * u], xp = [64 * u, 64 * u + (IGW - 0.8) * s];
  const tcrG = g(mol, { 'data-hit': 'tcr' });
  const tcr = F.tcr(tcrG, foot('top', xt));
  names.add(tcrG, { kind: 'tcr', name: NAMES.tcr[0], gloss: NAMES.tcr[1], fill: T('cd8') });
  const mhcG = g(mol, { 'data-hit': 'mhc' });
  F.mhc1(mhcG, { ...foot('bottom', xt), peptide: 'neo' });
  names.add(mhcG, { kind: 'mhc', name: NAMES.mhc[0], gloss: NAMES.mhc[1], fill: ROLE.self.text });
  F.recognition(sig, { x: xt, y: B.at(xt).yMid + 0.6 * s, r: 4.4 * s, line: 'cd8', chip: false });
  F.chip(sig, { ...chipAt(xt), sign: 1, state: 'on' });
  pt.tcr = tcr.at.beta;
  const pdlG = g(mol, { 'data-hit': 'pdl1' });
  const pl = xs.map((x) => F.pdl1(pdlG, foot('bottom', x)));
  names.add(pdlG, { kind: 'pdl1', name: NAMES.pdl1[0], gloss: NAMES.pdl1[1], fill: ROLE.pdl1.text });
  pt.pdl1 = pl[1].at.igc;
  const pd1G = g(mol, { 'data-hit': 'pd1' });
  names.add(pd1G, { kind: 'pd1', name: NAMES.pd1[0], gloss: NAMES.pd1[1], fill: T('cd8') });
  if (kind === 'brake') {
    // PD-1 on PD-L1 in the contact, a "−" above each; more PD-1, unbound, beyond the edge
    const bound = xs.map((x) => F.pd1(pd1G, foot('top', x)));
    xp.forEach((x) => F.pd1(pd1G, foot('top', x)));
    const chips = g(sig);
    xs.forEach((x) => F.chip(chips, { ...chipAt(x), sign: -1, state: 'on' }));
    if (chipsOn) its.add(chips, { a: (st) => (st === 't0' ? 0 : 1), t: () => 0.6 });
    pt.pd1 = bound[1].at.igv;
  } else {
    // PD-1 capped beyond the edge: one drug Y bridges two PD-1, its Fc away from the T cell; no "−"
    xp.map((x, i) => F.pd1(pd1G, { ...foot('top', x), flip: !i })).forEach((p, i) => { if (i) pt.cap = p.at.face; else pt.pd1 = p.at.igv; });
    const drugG = g(mol, { 'data-hit': 'drugP' });
    const ab = F.igg(drugG, { tip: pt.cap, s, k: IGK, fab1: YANG, fab2: -YANG, fc: 180, variant: 'drug', labels: false });
    names.add(drugG, { kind: 'drugP', name: NAMES.drugP[0], gloss: NAMES.drugP[1], fill: ROLE.drug.text, keepOut: [pd1G] });
    xp.forEach((x) => F.chip(sig, { ...chipAt(x), sign: -1, state: 'off' }));
    pt.drug = ab.at.hinge;
  }
  Object.assign(lp, { pt, B, u, s });
  return lp;
}

// ================================================================== readouts, the places' signs
/** a count and its words as one text, each part at its own place ([str, class, fill, x, y]), so that an open card hides all of it or none */
function readout(p, parts) {
  const t = F.text(p, null, null, parts.map(([str, cls, fill]) => [str, cls, fill]), null);
  parts.forEach(([, , , x, y], i) => { t.children[i].setAttribute('x', F.fx(x)); t.children[i].setAttribute('y', F.fx(y)); });
}
function nodeCount(p, { x, y, its }) {
  const grp = g(p);
  F.caps(grp, x, y, 'Leaving the node', { fill: INK.type2 });
  for (const st of ['n1', 'n2']) {
    const v = g(grp), L = LEAVING[st], cells = L.reduce((a, [, n]) => a + n, 0), ny = y + 42;
    readout(v, [[String(L.length), 'fk-read', T('cd8'), x, ny], [L.length === 1 ? 'clone,' : 'clones,', 'fk-name', INK.type, x + 30, ny - 18], [`${cells} T cells`, 'fk-gloss', INK.type2, x + 30, ny - 1]]);
    its.add(v, { a: (s) => one(s, [st]), t: (s) => (s === 'n1' ? 1.6 : 3.2) });
  }
  its.add(grp, { a: (s) => (s === 'n0' ? 0 : 1), t: () => 1.2 });
  return grp;
}
function tumourCount(p, { x, y, its, word = 113 }) {
  const grp = g(p), ny = y + 42;
  F.caps(grp, x, y, 'Cancer cells', { fill: INK.type2 });
  for (const n of [0, 1, 2, 3]) {
    const v = g(grp);
    readout(v, [[`${n} of 6`, 'fk-read', T('cancer'), x, ny], ['killed', 'fk-name', INK.type, x + word, ny - 1]]);
    its.add(v, { a: (s) => (KILLED[s] === n && s !== 't0' ? 1 : 0), t: () => 3.1 });
  }
  its.add(grp, { a: (s) => (s === 't0' ? 0 : 1), t: () => 1.6 });
  return grp;
}
/** the place a step does not show, as a small sign on the bloodstream */
const nodeSign = (p, { x, y, rx, ry, name, duct = null, hilum = 97 }) => { const grp = g(p), port = duct && { c: F.spline(duct.pts), w: duct.w }; if (port) F.vesselAlong(grp, { ...port, kind: 'lymph' }); F.lymphNodeIcon(grp, { x, y, rx, ry, hilum, ports: port ? [port] : [] }); F.caps(grp, name.x, name.y, 'Lymph node', { fill: T('lymph'), anchor: name.anchor || 'start' }); return grp; };
const tumourSign = (p, { x, y, rx, ry, cell, name }) => { const grp = g(p); F.tumourNest(grp, { cx: x, cy: y, rx, ry, cell, seed: 5, dividing: 0 }); F.caps(grp, name.x, name.y, 'Tumor', { fill: T('cancer'), anchor: name.anchor || 'start' }); return grp; };

// ================================================================== mount
export default async function mount(fig, ctx) {
  injectCSS();
  const { gsap } = ctx;
  const drugs = { ctla4: true, pd1: true };
  let tab = 'tumor', E = null, stepper = null, stepIdx = 0;

  ctx.tag('Not to scale');
  ctx.tag('Illustrative');
  const names = F.namer(ctx, { order: ORDER, keepOut: () => E?.counts || [], onChange: (rec) => {
    if (!E) return;
    E.root.querySelectorAll('.tb-labels').forEach((n) => n.classList.toggle('is-off', !!rec));
    const at = E.seated.includes(rec?.node) && E.G.seat?.[rec.kind];
    if (at && at.steps.includes(stepIdx)) seatCard(E.root, { ...at, y: at.y + Number(gsap.getProperty(E.slide, 'y')) });
  } });

  const late = lateSteps(ctx, { steps: [0, 1, 2, 3, 4].map((i) => (tl) => enterStep(tl, i)), reset: [reset, null, resetRest], done: () => names.sync() });
  await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'Figure 8.2: where each checkpoint drug acts' },
    *draw(root, L) { E = yield* draw(root, L); },
    onLayout: () => { names.hide(); stepper?.rebuild(); names.sync(); },
  });
  await F.breathe();

  // ---------------------------------------------------------------- draw (once per layout)
  function* draw(root, L) {
    late.begin(root);
    const G = GEO[L.name], small = L.name !== 'desktop';
    // the picture; where the lens stood over it, or the readouts need the room, it moves up in step 5 (rest → rise). In it a column for each place, which the phone's tabs show
    const slide = g(root), band = g(slide), colN = g(slide), colT = g(slide), node = g(colN), tumor = g(colT);
    const lensN = g(slide), lensT = g(slide), five = g(root), fiveN = g(five), fiveT = g(five);
    const e = { root, L, G, slide, cols: { node: [colN, fiveN], tumor: [colT, fiveT] }, nd: items(), tu: items(), names5: items(), seated: [] };
    const words = (p) => g(p, { class: 'tb-labels', style: 'pointer-events:none' });

    bloodstream(band, L, G.band);
    names.add(band, { kind: 'vessel', name: NAMES.vessel[0], gloss: NAMES.vessel[1], fill: T('endothelium'), at: () => [G.band.ring, G.band.y + Number(gsap.getProperty(slide, 'y')), G.band.w * 0.72] });
    // ---- the lymph node, its duct and its lens
    const duct = { ...G.node.duct, c: F.spline(G.node.duct.pts) };
    const ductG = g(node);
    F.vesselAlong(ductG, { c: duct.c, w: duct.w, kind: 'lymph', valves: G.node.duct.valves });
    const nd = yield* nodeScene(node, { ...G.node, duct, leave: { ...G.node.leave, y: G.band.y } }, { names, its: e.nd });
    yield;
    const lpN = nodeLoupe(lensN, { ...G.lensN, from: nd.src, cone: nd.cone, layout: L.name, its: e.nd, names, small });
    G.lensNWords(lpN, e.nd);
    for (const q of nd.molecules) names.add(...q);
    yield;
    // ---- the counts, and the other place's sign
    const scene = g(tumor);   // (the tumor's place, under its words)
    e.counts = [nodeCount(node, { ...G.countN, its: e.nd }), tumourCount(tumor, { ...G.countT, its: e.tu })];   // (an open card keeps off them)
    const signT = tumourSign(colN, G.signT), signN = g(colT), signN5 = g(colT);
    // ---- the words of the scenes: whole in the guided steps, names alone in step 5
    F.caps(node, G.titleN.x, G.titleN.y, 'Lymph node', { fill: T('lymph'), anchor: G.titleN.anchor });
    F.caps(tumor, G.titleT.x, G.titleT.y, 'Tumor', { fill: T('cancer'), anchor: G.titleT.anchor });
    // (each in two groups: the steps fade the outer one, an open card the inner)
    const guided = [g(node), g(tumor)], free = [g(node), g(tumor)];
    G.nodeWords[0](words(guided[0]), nd, e.nd);
    // each clone in the bloodstream is named under its cells
    for (const [k, name, states] of [['self', 'self-reactive', ['n2']], ['weak', small ? 'weak' : 'weak match', ['n2']], ['strong', small ? 'strong' : 'strong match', ['n1', 'n2']]]) {
      const row = nd.copies.filter((q) => q.k === k), end = small && k === 'self', x = end ? row[1].x + G.node.leave.r : (row[0].x + row[row.length - 1].x) / 2, t = F.text(words(node), x, G.band.y + G.band.w / 2 + (small ? 17 : 20), name, 'fk-gloss', { anchor: end ? 'end' : 'middle', fill: INK.type2 });
      e.nd.add(t, { a: (s) => one(s, states), t: (s) => (s === 'n1' ? 1.6 : 3.1) });
    }
    // what each step shows. A sign stands for the place that is not drawn: in step 5 that is only so on a phone, tab by tab
    const phone = L.name === 'compact';
    e.shown = [
      [[node], [0, 1, 4]], [[tumor], [2, 3, 4]], [[lensN, lpN.cone], [0, 1]], [[lensT], [2, 3]], [[five], [4]],
      [[signT], phone ? [0, 1, 4] : [0, 1]], [[signN], [2, 3]], [[signN5], phone ? [4] : []], [[guided[0], guided[1]], [0, 1, 2, 3]], [free, [4]],
    ];
    // (step 3's, a piece at a time: rest() yields between them)
    const parts = rest(e, { nd, scene, lensT, five, fiveN, fiveT, signN, signN5, guided, free, words }), next = () => { if (!parts.next().done) late.at(2, next); };
    late.at(2, next);
    return e;
  }

  /** what no reader sees before step 3: the tumor, its lenses and step 5's words, in parts. All of it lies in groups that are hidden till then */
  function* rest(e, { nd, scene, lensT, five, fiveN, fiveT, signN, signN5, guided, free, words }) {
    const { G, L } = e;
    // ---- the tumor and its two lenses
    const tu = yield* tumourScene(scene, { ...G.tumor, bandY: G.band.y - G.band.w / 2 - 6 }, { names, its: e.tu });
    yield;
    const lpB = tumourLoupe(lensT, { ...G.lensT, from: tu.srcOf(tu.cells.terminal), cone: tu.cone, layout: L.name, low: G.lowT, kind: 'brake', its: e.tu, names, chipsOn: true });
    yield;
    const lpF = tumourLoupe(lensT, { ...G.lensT, from: tu.srcOf(tu.cells.fresh), cone: tu.cone, layout: L.name, kind: 'free', its: e.tu, names });
    yield;
    tu.riders = nd.copies.map((q) => q.wrap);
    e.seated = tu.seated;
    for (const q of [lpB.grp, lpB.cone]) e.tu.add(q, { a: (s) => (['pd1', 'both'].includes(s) ? 0 : 1), t: () => 0.2, d: 0.6 });
    for (const q of [lpF.grp, lpF.cone]) e.tu.add(q, { a: (s) => one(s, ['pd1', 'both']), t: () => 0.5, d: 0.7 });
    // (the tumor's cones lie in its scene, under its cells: two of its items fade them with the drug; this one hides both in step 5)
    e.shown.push([[tu.cone], [2, 3]]);
    G.lensTWords(lpB, lpF);
    for (const q of tu.molecules) names.add(...q);
    yield;
    nodeSign(signN, G.signN);
    // step 5 on a phone shows one place at a time: there the node's sign says what the node sends
    if (G.signN.sends) {
      const { sends, name, ...sign } = G.signN;
      nodeSign(signN5, { ...sign, name: { ...name, y: sends.name } });
      for (const [k, str] of [['n1', 'sends 1 clone'], ['n2', 'anti-CTLA-4: sends 3 clones']]) e.names5.add(F.text(signN5, name.x, sends.y, str, 'fk-gloss', { fill: INK.type2 }), { a: (s) => (s === k || (k === 'n1' && s === 'n0') ? 1 : 0), t: () => 0.6, d: 0.4 });
    }
    G.tumourWords(words(guided[1]), words(free[1]), tu, e.tu);
    G.nodeWords[1](words(free[0]), nd, e.names5);
    yield;
    // ---- step 5: what each switch does (the captions follow the switch, not the scene), the clone that costs, the tiers; on a
    // phone the last two stand under either tab (gain and cost together)
    e.caps = { ctla4: {}, pd1: {} };
    for (const on of [false, true]) {
      for (const [d, p, at, title, text] of [
        ['ctla4', fiveN, G.capN, 'Anti-CTLA-4', on ? 'caps CTLA-4, so B7 is free for CD28' : 'CTLA-4 holds the B7'],
        ['pd1', fiveT, G.capT, 'Anti-PD-1 / PD-L1', on ? 'PD-1 can’t bind PD-L1: no brake signal' : 'PD-L1 binds PD-1: brake signal'],
      ]) {
        const c = e.caps[d][on] = g(p), anchor = at.anchor || 'start';
        F.caps(c, at.x, at.y, `${title} ${on ? 'on' : 'off'}`, { fill: on ? ROLE.drug.text : INK.type3, anchor });
        const ls = at.chars ? F.wrap(text, at.chars) : [text];
        F.lines(c, at.x, at.y + 17, ls, 'fk-gloss', { anchor, fill: INK.type2 });
        if (at.to) F.leader(words(c), [[at.from, at.y + 7 + 17 * ls.length], at.to(d === 'ctla4' ? nd : tu, on)]);
      }
    }
    e.self = Object.fromEntries(Object.entries(SELF).map(([k, str]) => [k, F.lines(G.barsShared ? five : fiveN, G.self.x, G.self.y, F.wrap(str, G.self.chars), 'fk-gloss', { fill: INK.type2 })]));
    yield;
    // one bar per setting, cross-faded (a bar's set() is not a tween)
    e.bars = { risk: {}, attack: {} };
    for (const c of ['none', 'ctla4', 'pd1', 'both']) {
      e.bars.risk[c] = F.bar(G.barsShared ? five : fiveN, { ...G.barN, h: 9, zones: RISK, level: LEVEL.risk[c], role: 'brake', title: 'Risk to healthy tissue' }).grp;
      e.bars.attack[c] = F.bar(G.barsShared ? five : fiveT, { ...G.barT, h: 9, zones: ATTACK, level: LEVEL.attack[c], role: 'go', title: 'Attack on the tumor' }).grp;
    }
    F.note(five, G.note.x, G.note.y, 'Illustrative, not measured', { anchor: G.note.anchor || 'end' });
  }

  // ---------------------------------------------------------------- states
  const show = (els, v) => { for (const n of [els].flat()) if (n) F.setAutoAlpha(n, v); };
  function reset() {
    if (!E) return;
    gsap.set(E.slide, { y: E.G.rest || 0 });
    gsap.set(E.counts[1], { y: E.G.countT.low || 0 });
    for (const [els, on] of E.shown) show(els, on.includes(0) ? 1 : 0);
    setState(gsap, E.nd, 'n0');
    applyTab();
  }
  /** the same for what rest() drew */
  function resetRest() {
    if (!E) return;
    show(E.shown[E.shown.length - 1][0], 0);
    setState(gsap, E.tu, 't0');
    setState(gsap, E.names5, 'n0');
    for (const [k, t] of Object.entries(E.self)) show(t, k === 'none' ? 1 : 0);
    for (const d of ['ctla4', 'pd1']) for (const c of Object.values(E.caps[d])) show(c, 0);
    for (const k of ['risk', 'attack']) for (const [c, b] of Object.entries(E.bars[k])) show(b, c === 'none' ? 1 : 0);
  }
  /** fade out what step i no longer shows, then bring in what it does */
  function change(tl, i, { out = 0, dur = 0.4, into = 0.35, back = [] } = {}) {
    for (const [els, on] of E.shown) for (const n of els) {
      const v = on.includes(i) ? 1 : 0;
      if (!v) F.fade(tl, n, 0, out, dur); else { if (back.includes(n)) F.fade(tl, n, 0, out, dur); F.fade(tl, n, 1, into + dur * 0.4, 0.55); }
    }
  }
  const AT = 0.95;   // step 5: when both places stand, with no drug yet; a switch replays from here
  function enterStep(tl, i) {
    if (i === 0) { goState(tl, E.nd, 'n1', 0.3); return; }
    if (i === 1) { goState(tl, E.nd, 'n2', 0.2); return; }
    if (i === 2) { change(tl, 2); goState(tl, E.tu, 't3', 0.9); return; }
    if (i === 3) { goState(tl, E.tu, 'pd1', 0.2); return; }
    // step 5: both places go back to no drug behind the change of scene, then each drug that is on acts
    const c = comboOf(drugs), k = 0.75, still = 0.001, tumor = E.shown[1][0][0];
    change(tl, 4, { back: [tumor], dur: 0.35, into: 0.3 });
    for (const its of [E.nd, E.names5]) goState(tl, its, 'n1', 0.36, still);
    goState(tl, E.tu, 't3', 0.36, still);
    if (E.G.rise) tl.to(E.slide, { y: (E.G.rest || 0) - E.G.rise, duration: still, ease: 'none' }, 0.36);
    if (E.G.countT.low) tl.to(E.counts[1], { y: 0, duration: still, ease: 'none' }, 0.36);
    for (const d of ['ctla4', 'pd1']) for (const on of [false, true]) F.fade(tl, E.caps[d][on], on === drugs[d] ? 1 : 0, 0.4);
    if (drugs.ctla4) for (const its of [E.nd, E.names5]) goState(tl, its, 'n2', AT + 0.2, k);
    if (c !== 'none') goState(tl, E.tu, c, AT + 0.2, k);
    const end = AT + 0.2 + 3.2 * k;
    for (const [kk, t] of Object.entries(E.self)) F.fade(tl, t, kk === c ? 1 : 0, end - 0.3);
    for (const kind of ['risk', 'attack']) for (const [cc, b] of Object.entries(E.bars[kind])) F.fade(tl, b, cc === c ? 1 : 0, end, 0.6);
    E.replay = tl.duration() - AT;
  }

  // ---------------------------------------------------------------- step-5 controls
  const tabs = ctx.h('div', { class: 'tb-tabs' });
  tabs.hidden = true;
  ctx.stage.before(tabs);
  const seg = ctx.ui.segmented({
    label: 'Show', hideLabel: true, value: 'tumor', parent: tabs,
    options: [{ value: 'node', label: 'Lymph node' }, { value: 'tumor', label: 'Tumor' }],
    onChange: (v) => { tab = v; applyTab(); names.hide(); names.sync(); ctx.announce(v === 'node' ? 'Showing the lymph node.' : 'Showing the tumor.'); },
  });
  function applyTab() {
    if (!E) return;
    const one2 = E.L.name === 'compact' && stepIdx === 4;
    for (const k of ['node', 'tumor']) show(E.cols[k], one2 && tab !== k ? 0 : 1);
  }
  const free = ctx.h('div', { class: 'tb-free' });
  free.hidden = true;
  ctx.controls.append(free);
  const describe = () => {
    const c = comboOf(drugs);
    return `${drugs.ctla4 ? 'Anti-CTLA-4 on' : 'Anti-CTLA-4 off'}, ${drugs.pd1 ? 'anti-PD-1 / PD-L1 on' : 'anti-PD-1 / PD-L1 off'}. ${LEAVING[drugs.ctla4 ? 'n2' : 'n1'].length === 1 ? 'One clone leaves the lymph node' : 'Three clones leave the lymph node'}; ${KILLED[c]} of 6 cancer cells killed. Attack on the tumor: ${tierOf('attack', c)}. Risk to healthy tissue: ${tierOf('risk', c)}.`;
  };
  let replayTw = null;
  function replay() {
    ctx.announce(describe());
    names.hide();
    replayTw?.kill();
    stepper.rebuild();
    if (ctx.reducedMotion) { names.sync(); return; }
    const m = stepper.timeline, b = m.labels.s4;
    if (b == null) { names.sync(); return; }
    const a = b - E.replay;
    m.seek(a, true);
    replayTw = gsap.to(m, { time: b, duration: b - a, ease: 'none', onComplete: () => { replayTw = null; names.sync(); } });
  }
  ctx.ui.toggle({ label: 'Anti-CTLA-4', checked: true, parent: free, onChange: (on) => { drugs.ctla4 = on; replay(); } });
  ctx.ui.toggle({ label: 'Anti-PD-1 / PD-L1', checked: true, parent: free, onChange: (on) => { drugs.pd1 = on; replay(); } });

  stepper = ctx.ui.stepper({
    steps: late.steps,
    reset: late.reset,
    onChange(i) {
      stepIdx = i;
      replayTw?.kill(); replayTw = null;
      names.hide();
      const last = i === 4;
      free.hidden = !last;
      tabs.hidden = !(last && E?.L.name === 'compact');
      if (!last && tab !== 'tumor') { tab = 'tumor'; seg.set('tumor'); }
      applyTab();
      names.syncAfter(stepper);
    },
  });
  ctx.onResize(() => { tabs.hidden = !(stepIdx === 4 && E?.L.name === 'compact'); applyTab(); });

  late.start(stepper);

  return { destroy() { replayTw?.kill(); names.hide(); } };
}

// ================================================================== words on the scenes
// Each is (guided, free, scene, its): the words of steps 1–4 with their states, and the names alone of step 5; the node's as
// two functions, since the mount draws the first alone.
function variants(p, its, list) {
  for (const [states, o, t = 0.8] of list) { const lb = F.label(p, o); if (states) its.add(lb.grp, { a: (s) => one(s, states), t: () => t, d: 0.4 }); }
}
/** step 5's names: one quiet line each, [states or null, x, y, name, where to, anchor] */
const quiet = (p, its, list) => variants(p, its, list.map(([states, x, y, name, to, anchor = 'start']) => [states, { x, y, gloss: [name], to, anchor }, 0.6]));
const OFF = ['n0', 'n1'], ON = ['n2'];
/** a name with a leader for each look of its cell: naive (n0, n1) and activated (n2) */
const both = (cells, deg, x, y, name) => [[OFF, x, y, name, rim(cells.naive.cell, deg)], [ON, x, y, name, rim(cells.act.cell, deg)]];
const rim = (cell, a, d = -3) => cell.edge(a, d).slice(0, 2);
const HELDBACK = ['t0', 't3', 'none', 'ctla4'], FREE = ['pd1', 'both'], BORN = ['t3', 'none', 'ctla4', 'pd1', 'both'];
const PRIMED = 'clones primed in other nodes';   // the twin and the bulb, which no cell of this node carries

const partsOf = (nd) => { const c = nd.cells; return { tr: c.treg, wk: c.weak, st: c.strong, sf: c.self, lifted: (q) => [q[0] + nd.up[0], q[1] + nd.up[1]] }; };
const nodeWordsDesk = [(guided, nd, its) => {
  const { tr, wk, st, sf, lifted } = partsOf(nd);
  variants(guided, its, [
    [['n0', 'n1'], { x: 24, y: 40, name: 'regulatory T cell', gloss: ['its CTLA-4 holds B7'], fill: T('treg'), to: rim(tr, 205) }, 0.2],
    [['n2'], { x: 24, y: 40, name: 'regulatory T cell', gloss: ['CTLA-4 capped', 'by the drug'], fill: T('treg'), to: lifted(rim(tr, 205)) }, 0.2],
    [['n0', 'n1'], { x: 462, y: 40, name: 'weak match', gloss: ['no B7 free: stays off'], fill: T('cd8'), to: rim(wk.naive.cell, -72) }, 1.6],
    [['n2'], { x: 462, y: 40, name: 'weak match', gloss: ['B7 freed: activated'], fill: T('cd8'), to: rim(wk.act.cell, -72) }, 1.6],
    [['n0'], { x: 548, y: 402, name: 'strong match', gloss: ['fits a tumor peptide'], fill: T('cd8'), to: rim(st.naive.cell, 10) }, 0.5],
    [['n1', 'n2'], { x: 548, y: 402, name: 'strong match', gloss: ['activated: it divides'], fill: T('cd8'), to: rim(st.act.cell, 10) }, 0.5],
    [['n0', 'n1'], { x: 24, y: 466, name: 'self-reactive', gloss: ['a weak match to', 'a self peptide: off'], fill: T('cd8'), to: rim(sf.naive.cell, 120) }, 2.0],
    [['n2'], { x: 24, y: 466, name: 'self-reactive', gloss: ['activated too:', 'a risk to healthy tissue'], fill: T('cd8'), to: rim(sf.act.cell, 120) }, 2.0],
    [null, { x: 84, y: 234, name: 'no match', gloss: ['stays off'], fill: T('cd8'), to: null }],
    [null, { x: 428, y: 290, name: 'dendritic cell', fill: T('dc'), to: rim(nd.dc, -5, -6) }],
  ]);
}, (free, nd, its) => {
  const { tr, wk, st, sf, lifted } = partsOf(nd);
  quiet(free, its, [
    [OFF, 24, 40, 'regulatory T cell', rim(tr, 205)], [ON, 24, 40, 'regulatory T cell', lifted(rim(tr, 205))], ...both(wk, -40, 462, 40, 'weak match'), ...both(sf, 120, 24, 470, 'self-reactive'),
    [null, 460, 468, 'strong match', rim(st.act.cell, 52)], [null, 428, 290, 'dendritic cell', rim(nd.dc, -5, -6)],
  ]);
  // what the switch changes for the weak match, at the pair itself
  variants(free, its, [[OFF, ['no B7 for CD28:', 'no second signal'], 0.6], [ON, ['CD28 on B7:', 'second signal'], 1.6]].map(([states, gloss, t]) => { const to = states === ON ? nd.second.on : nd.second.off; return [states, { x: 474, y: 78, gloss, to, via: [[to[0] + 60, to[1] - 24]] }, t]; }));
}];
function tumourWordsDesk(guided, free, tu, its) {
  const c = tu.cells;
  variants(guided, its, [
    [HELDBACK, { x: 762, y: 72, anchor: 'end', name: 'stem-like', gloss: ['TCF1 on: a reserve'], fill: T('cd8'), to: rim(c.stem, 224) }, 0.3],
    [FREE, { x: 762, y: 72, anchor: 'end', name: 'stem-like', gloss: ['makes a fresh killer'], fill: T('cd8'), to: rim(c.stem, 224) }, 1.0],
    [['t3', 'none', 'ctla4'], { x: 588, y: 492, anchor: 'end', name: 'strong match', gloss: ['arrived, but braked'], fill: T('cd8'), to: rim(c.a.atRest, 152) }, 1.6],
    [FREE, { x: 588, y: 492, anchor: 'end', name: 'strong match', gloss: ['brake released'], fill: T('cd8'), to: rim(c.a.t, 152) }, 1.6],
    [HELDBACK, { x: 1006, y: 172, name: 'terminal (TCF1 lost)', gloss: ['braked by PD-L1'], fill: T('cd8'), to: rim(c.terminal.t, 0) }, 0.6],
    [FREE, { x: 1006, y: 172, name: 'terminal (TCF1 lost)', gloss: ['barely changes'], fill: T('cd8'), to: rim(c.terminal.t, 0) }, 1.4],
    [BORN, { x: 978, y: 100, name: 'daughter: worn out', fill: T('cd8'), to: rim(c.daughter, 8) }, 2.2],
    [null, { x: 1136, y: 452, anchor: 'end', name: 'macrophage', gloss: ['PD-L1 too'], fill: T('macrophage'), to: null }],
    [['t0', 't3', 'none'], { x: 790, y: 596, name: 'blood vessel', gloss: ['where T cells enter'], fill: T('endothelium'), to: null }, 0.3],
    [['pd1', 'ctla4', 'both'], { x: 790, y: 596, name: 'blood vessel', gloss: ['new clones arrive'], fill: T('endothelium'), to: null }, 1.0],
  ]);
  quiet(free, its, [
    [null, 846, 64, 'stem-like', null, 'middle'], [BORN, 978, 100, 'daughter: worn out', rim(c.daughter, 8)], [null, 1010, 176, 'terminal (TCF1 lost)', rim(c.terminal.t, 0)], [FREE, 676, 244, 'fresh killer', rim(c.fresh.t, 152), 'end'],
    [null, 1136, 452, 'macrophage', null, 'end'], [FREE, 902, 597, PRIMED, tu.wall, 'middle'],
  ]);
}

const nodeWordsTablet = [(guided, nd, its) => {
  const { tr, wk, st, sf, lifted } = partsOf(nd);
  variants(guided, its, [
    [['n0', 'n1'], { x: 12, y: 32, name: 'Treg', fill: T('treg'), to: rim(tr, 205) }, 0.2],
    [['n2'], { x: 12, y: 32, name: 'Treg', fill: T('treg'), to: lifted(rim(tr, 205)) }, 0.2],
    [['n0', 'n1'], { x: 236, y: 32, name: 'weak match', gloss: ['off'], fill: T('cd8'), to: rim(wk.naive.cell, -40) }, 1.6],
    [['n2'], { x: 236, y: 32, name: 'weak match', gloss: ['activated'], fill: T('cd8'), to: rim(wk.act.cell, -40) }, 1.6],
    [null, { x: 238, y: 304, name: 'strong match', gloss: ['activated'], fill: T('cd8'), to: rim(st.act.cell, 40) }],
    [['n0', 'n1'], { x: 12, y: 304, name: 'self-reactive', gloss: ['off'], fill: T('cd8'), to: rim(sf.naive.cell, 120) }, 2.0],
    [['n2'], { x: 12, y: 304, name: 'self-reactive', gloss: ['activated: a risk'], fill: T('cd8'), to: rim(sf.act.cell, 120) }, 2.0],
  ]);
}, (free, nd, its) => {
  const { tr, wk, st, sf, lifted } = partsOf(nd);
  quiet(free, its, [[OFF, 14, 64, 'Treg', rim(tr, 205)], [ON, 14, 64, 'Treg', lifted(rim(tr, 205))], ...both(wk, -40, 226, 52, 'weak match'), ...both(sf, 120, 12, 304, 'self-reactive'), [null, 224, 304, 'strong match', rim(st.act.cell, 40)]]);
}];
function tumourWordsTablet(guided, free, tu, its) {
  const c = tu.cells;
  variants(guided, its, [
    [null, { x: 398, y: 62, anchor: 'end', name: 'stem-like', fill: T('cd8'), to: rim(c.stem, 230) }],
    [null, { x: 514, y: 116, name: 'terminal', fill: T('cd8'), to: rim(c.terminal.t, 0) }],
    [null, { x: 588, y: 311, anchor: 'end', name: 'macrophage', fill: T('macrophage'), to: null }],
    [null, { x: 420, y: 410, name: 'vessel', fill: T('endothelium'), to: null }],
  ]);
  quiet(free, its, [[null, 420, 68, 'stem-like', null, 'middle'], [null, 514, 116, 'terminal', rim(c.terminal.t, 0)], [FREE, 344, 172, 'fresh', rim(c.fresh.t, 152), 'end'], [BORN, 506, 84, 'daughter', rim(c.daughter, 8)], [null, 588, 168, 'macrophage', rim(c.tam, -74), 'end'], [FREE, 463, 407, PRIMED, tu.wall, 'middle']]);
}
const nodeWordsPhone = [(guided, nd, its) => {
  const { sf } = partsOf(nd);
  variants(guided, its, [
    [null, { x: 254, y: 536, anchor: 'middle', name: 'strong', fill: T('cd8'), to: null }],
    [['n0', 'n1'], { x: 8, y: 640, name: 'self-reactive', gloss: ['off'], fill: T('cd8'), to: rim(sf.naive.cell, 120) }, 2.0],
    [['n2'], { x: 8, y: 640, name: 'self-reactive', gloss: ['on: a risk'], fill: T('cd8'), to: rim(sf.act.cell, 120) }, 2.0],
  ]);
}, (free, nd, its) => {
  const { tr, wk, sf, lifted } = partsOf(nd);
  quiet(free, its, [[OFF, 8, 366, 'Treg', rim(tr, 205)], [ON, 8, 366, 'Treg', lifted(rim(tr, 205))], ...both(wk, -40, 258, 366, 'weak match'), ...both(sf, 120, 8, 640, 'self-reactive'), [null, 254, 536, 'strong', null, 'middle']]);
}];
function tumourWordsPhone(guided, free, tu, its) {
  const c = tu.cells;
  variants(guided, its, [
    [null, { x: 123, y: 342, anchor: 'middle', name: 'stem-like', fill: T('cd8'), to: rim(c.stem, 250) }],
    [null, { x: 250, y: 409, name: 'terminal', fill: T('cd8'), to: rim(c.terminal.t, 0) }],
    [null, { x: 318, y: 612, anchor: 'end', name: 'macrophage', fill: T('macrophage'), to: null }],
    [null, { x: 196, y: 731, name: 'vessel', fill: T('endothelium'), to: null }],
  ]);
  quiet(free, its, [[null, 130, 343, 'stem-like', rim(c.stem, 250), 'middle'], [null, 250, 409, 'terminal', rim(c.terminal.t, 0)], [FREE, 8, 474, 'fresh killer', rim(c.fresh.t, 140)], [BORN, 208, 372, 'daughter', rim(c.daughter, 8)], [null, 318, 455, 'macrophage', rim(c.tam, -78), 'end']]);
  variants(free, its, [[FREE, { x: 234, y: 731, gloss: ['clones primed', 'in other nodes'], to: tu.wall }, 0.6]]);
}

// ================================================================== words on the lenses
// A drug label's leader ends on the drug's dark hinge (the drug sign), coming in beside the Fc, between it and an arm, so
// it crosses no domain.
/** the Treg's and the weak match's names, each inside its own cell, near the window's top */
function smallCaps(lp) {
  const r = lp.R, u = lp.u, [xl, y] = lp.map(lp.split - 32 * u - 3, -0.755 * r), [xr] = lp.map(lp.split + 32 * u + 3, 0);
  F.caps(lp.labels, xl, y, 'Treg', { fill: T('treg'), anchor: 'end' });
  F.caps(lp.labels, xr, y, 'Weak', { fill: T('cd8') });
  if (r >= 130) F.caps(lp.labels, xr, y + 14, 'match', { fill: T('cd8') });
}
const adder = (la, its) => (states, o, t = 0.6) => { const lb = F.label(la, o); its.add(lb.grp, { a: (st) => one(st, states), t: () => t, d: 0.4 }); };
function nodeLensDesk(lp, its) {
  const P = lp.pt, la = lp.labels, u = lp.u, s = lp.s, m = (q) => lp.map(q[0], q[1]), [cx, cy] = lp.map(0, 0), r = lp.R, add = adder(la, its);
  const tn = g(la);
  F.caps(tn, ...m([-136 * u, -108 * u]), 'Treg', { fill: T('treg'), anchor: 'middle' });
  its.add(tn, { xy: (st) => (st === 'n2' ? [48 * u, -36 * u] : [0, 0]), t: () => 0.5, dm: 1.2 });
  F.caps(la, ...m([76 * u, -146 * u]), 'Weak match', { fill: T('cd8'), anchor: 'middle' });
  F.caps(la, ...m([60 * u, 148 * u]), 'Dendritic cell', { fill: T('dc'), anchor: 'middle' });
  const below = cy + r + 28, right = cx + r + 10;
  add(['n0', 'n1'], { x: cx + 6, y: below, name: 'CTLA-4', gloss: ['holds both B7, more tightly', 'than CD28 would'], fill: T('cd8'), to: m(P.ctla4) }, 0.1);
  add(['n2'], { x: cx + 6, y: below, name: 'anti-CTLA-4', gloss: ['the drug covers CTLA-4:', 'the Treg lets go of B7'], fill: ROLE.drug.text, to: m([P.drug[0], P.drug[1] - LIFT * s]), via: [m([P.drug[0] + 3.2 * s, P.drug[1] - LIFT * s + 0.5 * s])] }, 0.6);
  add(['n0', 'n1'], { x: cx - 20, y: cy - r - 24, name: 'B7 stripped off', gloss: ['taken into the Treg'], fill: T('treg'), to: m(P.vesicle) }, 0.1);
  add(['n0', 'n1'], { x: right, y: cy - 22, name: 'CD28', gloss: ['no B7 for it:', 'no +'], fill: F.textOn(ROLE.cd28.line), to: m([P.cd28[0] + 1.2 * s, P.cd28[1]]) }, 0.1);
  add(['n2'], { x: right, y: cy - 22, name: 'CD28', gloss: ['meets the', 'freed B7: +'], fill: F.textOn(ROLE.cd28.line), to: m([P.cd28[0] + 1.2 * s, P.cd28[1]]) }, 2.4);
}
function tumourLensDesk(lpB, lpF) {
  for (const [lp, kind] of [[lpB, 'brake'], [lpF, 'free']]) {
    const u = lp.u, s = lp.s, P = lp.pt, la = lp.labels, m = (q) => lp.map(q[0], q[1]), [cx, cy] = lp.map(0, 0), r = lp.R;
    F.caps(la, ...m([56 * u, -140 * u]), kind === 'brake' ? 'Terminal T cell' : 'Fresh killer T cell', { fill: T('cd8'), anchor: 'middle' });
    F.caps(la, ...m([-24 * u, 166 * u]), 'Cancer cell', { fill: T('cancer'), anchor: 'middle' });
    const below = cy + r + 28;
    F.label(la, { x: 24, y: 40, name: 'T-cell receptor', gloss: [kind === 'brake' ? 'still recognizes: +' : 'its + gets through'], fill: T('cd8'), to: m([P.tcr[0] + 0.6 * s, P.tcr[1] - 2 * s]) });
    if (kind === 'brake') F.label(la, { x: cx + 66, y: below, name: 'PD-1 on PD-L1', gloss: ['a brake signal: −'], fill: T('cd8'), to: m(P.pd1) });
    else {
      F.label(la, { x: 72, y: below, name: 'PD-L1', gloss: ['nothing to bind'], fill: ROLE.pdl1.text, to: m(P.pdl1) });
      F.label(la, { x: cx + 112, y: below, name: 'anti-PD-1', gloss: ['covers PD-1,', 'outside the contact'], fill: ROLE.drug.text, to: m(P.drug), via: [m([P.drug[0] + 3.4 * s, P.drug[1] + 0.8 * s])] });
    }
  }
}

// tablet: names under the lens; a leader to the cone's side goes in by a point beside the tangents, so it crosses no cone line
function nodeLensBelow(lp, its) {
  const P = lp.pt, la = lp.labels, s = lp.s;
  const m = (q) => lp.map(q[0], q[1]);
  const [cx, cy] = lp.map(0, 0), r = lp.R;
  smallCaps(lp);
  const add = (states, o, t = 0.6) => { const lb = F.label(la, o); its.add(lb.grp, { a: (st) => one(st, states), t: () => t, d: 0.4 }); };
  const below = cy + r + 26, via = [[cx + 0.08 * r, cy + 0.86 * r]];
  add(['n0', 'n1'], { x: cx - 94, y: below, name: 'CTLA-4', gloss: ['holds B7'], fill: T('cd8'), to: m(P.ctla4), via }, 0.1);
  add(['n2'], { x: cx - 94, y: below, name: 'anti-CTLA-4', gloss: ['covers CTLA-4'], fill: ROLE.drug.text, to: m([P.drug[0], P.drug[1] - LIFT * s]), via: [...via, m([P.drug[0] + 3.2 * s, P.drug[1] - LIFT * s + 0.5 * s])] }, 0.6);
  add(['n0', 'n1'], { x: cx + 14, y: below, name: 'CD28', gloss: ['no B7: no +'], fill: F.textOn(ROLE.cd28.line), to: m(P.cd28) }, 0.1);
  add(['n2'], { x: cx + 14, y: below, name: 'CD28', gloss: ['B7 freed: +'], fill: F.textOn(ROLE.cd28.line), to: m(P.cd28) }, 2.4);
}
function tumourLensBelow(lpB, lpF) {
  for (const [lp, kind] of [[lpB, 'brake'], [lpF, 'free']]) {
    const P = lp.pt, la = lp.labels, s = lp.s;
    const m = (q) => lp.map(q[0], q[1]);
    const [cx, cy] = lp.map(0, 0), r = lp.R;
    F.caps(la, ...m([0.12 * r, -0.66 * r]), kind === 'brake' ? 'Terminal' : 'Fresh killer', { fill: T('cd8'), anchor: 'middle' });
    const below = cy + r + 26;
    if (kind === 'brake') F.label(la, { x: cx - 30, y: below, name: 'PD-1 on PD-L1', gloss: ['a brake: −'], fill: T('cd8'), to: m(P.pd1) });
    else {
      F.label(la, { x: cx - 94, y: below, name: 'PD-L1', gloss: ['nothing to bind'], fill: ROLE.pdl1.text, to: m(P.pdl1), via: [[cx - 0.06 * r, cy + 0.84 * r]] });
      F.label(la, { x: cx + 22, y: below, name: 'anti-PD-1', gloss: ['covers PD-1'], fill: ROLE.drug.text, to: m(P.drug), via: [m([P.drug[0] + 3.2 * s, P.drug[1] + 0.5 * s])] });
    }
  }
}
// compact: the names go inside the lens, in its lower band (the dendritic or cancer cell's wash, and the open cleft beyond the
// cancer cell's edge), with leaders up to their molecules
function nodeLensInside(lp, its) {
  const P = lp.pt, la = lp.labels, s = lp.s;
  const m = (q) => lp.map(q[0], q[1]);
  const r = lp.R;
  smallCaps(lp);
  const add = (states, o, t = 0.6) => { const lb = F.label(la, o); its.add(lb.grp, { a: (st) => one(st, states), t: () => t, d: 0.4 }); };
  const [lx, ly] = m([-0.66 * r, 0.62 * r]), [rx] = m([0.1 * r, 0]);
  add(['n0', 'n1'], { x: lx, y: ly, name: 'CTLA-4', gloss: ['holds B7'], fill: T('cd8'), to: m(P.ctla4a), from: [lx + 9, ly - 15] }, 0.1);
  add(['n2'], { x: lx, y: ly, name: 'anti-CTLA-4', gloss: ['covers it'], fill: ROLE.drug.text, to: m([P.drug[0], P.drug[1] - LIFT * s]), via: [m([P.drug[0] - 3.2 * s, P.drug[1] - LIFT * s + 0.5 * s])] }, 0.6);
  add(['n0', 'n1'], { x: rx, y: ly, name: 'CD28', gloss: ['no B7: no +'], fill: F.textOn(ROLE.cd28.line), to: m(P.cd28) }, 0.1);
  add(['n2'], { x: rx, y: ly, name: 'CD28', gloss: ['B7 freed: +'], fill: F.textOn(ROLE.cd28.line), to: m(P.cd28) }, 2.4);
}
function tumourLensInside(lpB, lpF) {
  for (const [lp, kind] of [[lpB, 'brake'], [lpF, 'free']]) {
    const P = lp.pt, la = lp.labels, s = lp.s, m = (q) => lp.map(q[0], q[1]), r = lp.R, [cx, cy] = lp.map(0, 0), at = { x: m([-0.68 * r, 0])[0], y: m([0, 0.58 * r])[1] };
    F.caps(la, ...m([0.24 * r, -0.7 * r]), kind === 'brake' ? 'Terminal T cell' : 'Fresh killer', { fill: T('cd8'), anchor: 'middle' });
    if (kind === 'brake') { F.label(la, { ...at, name: 'PD-1 on PD-L1', gloss: ['a brake: −'], fill: T('cd8'), to: m(P.pd1) }); continue; }
    F.label(la, { ...at, name: 'PD-L1', gloss: ['nothing to bind'], fill: ROLE.pdl1.text, to: m(P.pdl1) });
    // under the lens, on the open cleft's side: its leader comes up through the cleft, beside the drug's stem
    F.label(la, { x: cx + 80, y: cy + r + 8, name: 'anti-PD-1', gloss: ['covers PD-1'], fill: ROLE.drug.text, to: m(P.drug), via: [m([P.drug[0] + 3.4 * s, P.drug[1] + 1.4 * s])] });
  }
}

// ================================================================== geometry per layout, in the stage's px
const GEO = {
  desktop: {
    band: { y: 552, w: 46, ring: 762, rbc: [40, 86, 128, 178, 566, 622, 700, 762, 826, 972, 1030, 1092] },
    node: {
      bean: { cx: 288, cy: 267, rx: 258, ry: 217, hilum: 97, follicles: [212, -22], fr: 0.19 }, c: [284, 298], S: 1.14, loose: [102, 290, -30],
      duct: { x: 258, w: 30, pts: [[270, 418], [262, 446], [257, 478], [255, 508], [256, 531]], valves: [0.55] }, leave: { x: 292, pitch: 28, gap: 20, r: 13, key: 4.4 },
    },
    tumor: { map: [606, 64, 1, 1, 1], keep: [612, 26, 1140], at: { bPin: -46 } },
    lensN: { cx: 852, cy: 250, r: 190 }, lensT: { cx: 262, cy: 250, r: 190 }, lowT: [197, -7], lensNWords: nodeLensDesk, lensTWords: tumourLensDesk,
    nodeWords: nodeWordsDesk, tumourWords: tumourWordsDesk,
    titleN: { x: 392, y: 508, anchor: 'middle' }, titleT: { x: 1136, y: 512, anchor: 'end' },
    signT: { x: 1070, y: 512, rx: 50, ry: 30, cell: 10, name: { x: 1070, y: 472, anchor: 'middle' } },
    signN: { x: 266, y: 490, rx: 42, ry: 27, duct: { w: 18, pts: [[264, 500], [261, 517], [259, 528], [258, 537]] }, name: { x: 216, y: 512, anchor: 'end' } },
    countN: { x: 24, y: 630 }, countT: { x: 606, y: 630 },
    capN: { x: 288, y: 23, anchor: 'middle', from: 347, to: (nd, on) => (on ? nd.drug : nd.held) }, capT: { x: 612, y: 40, chars: 22, from: 672, to: (tu, on) => (on ? tu.drug[0] : tu.held) }, self: { x: 186, y: 702, chars: 70 },
    barN: { x: 186, y: 646, w: 352 }, barT: { x: 792, y: 646, w: 348 }, note: { x: 1140, y: 702 },
  },
  // the desktop's arrangement, closer; in step 5 it moves up to make room for the tiers, and the tumor's count, which stood `low` px lower to leave room for a card, with it
  tablet: {
    rest: 50, rise: 50,
    band: { y: 372, w: 34, ring: 404, rbc: [20, 46, 78, 104, 404, 436, 500, 548, 580] },
    node: {
      bean: { cx: 146, cy: 168, rx: 134, ry: 126, hilum: 97, follicles: [212, -22], fr: 0.18, lw: 1.6 }, c: [144, 189], S: 0.6, loose: [48, 188, -30],
      duct: { x: 131, w: 18, pts: [[138, 258], [133, 274], [131, 300], [130, 330], [131, 357]], valves: [0.5] }, leave: { x: 160, pitch: 19, gap: 14, r: 9, key: 3.4 },
    },
    tumor: { map: [306, 62, 0.53, 0.604, 0.535], keep: [304, 34, 594], at: { aPin: -52 } },
    lensN: { cx: 446, cy: 142, r: 138 }, lensT: { cx: 150, cy: 142, r: 138 }, lowT: [199, 0], lensNWords: nodeLensBelow, lensTWords: tumourLensBelow,
    nodeWords: nodeWordsTablet, tumourWords: tumourWordsTablet,
    seat: { braked: { x1: 254, y: 408, steps: [2, 3] }, arrival: { x1: 254, y: 408, steps: [2, 3] } },
    titleN: { x: 210, y: 344, anchor: 'middle' }, titleT: { x: 596, y: 348, anchor: 'end' },
    signT: { x: 562, y: 343, rx: 27, ry: 17, cell: 6, name: { x: 564, y: 319, anchor: 'middle' } },
    signN: { x: 268, y: 336, rx: 26, ry: 17, duct: { w: 11, pts: [[268, 342], [267, 350], [267, 356], [267, 361]] }, name: { x: 238, y: 346, anchor: 'end' } },
    countN: { x: 12, y: 430 }, countT: { x: 318, y: 430, low: 10 },
    capN: { x: 12, y: 18 }, capT: { x: 306, y: 18, chars: 22 }, self: { x: 124, y: 446, chars: 24 },
    barN: { x: 12, y: 512, w: 270 }, barT: { x: 318, y: 512, w: 270 }, note: { x: 588, y: 564 },
  },
  // the lens over its scene; in step 5 the scene moves up into its place
  compact: {
    rise: 268,
    band: { y: 692, w: 36, ring: 92, rbc: [24, 58, 92, 120, 232, 264, 296] },
    node: {
      bean: { cx: 164, cy: 492, rx: 152, ry: 146, hilum: 97, follicles: [212, -22], fr: 0.18, lw: 1.7 }, c: [162, 517], S: 0.7, loose: [52, 516, -30],
      duct: { x: 146, w: 20, pts: [[154, 596], [148, 614], [146, 638], [145, 660], [146, 676]], valves: [0.45] }, leave: { x: 164, pitch: 17.5, gap: 12, r: 9.2, key: 3.4 },
    },
    tumor: { map: [10, 346, 0.585, 0.675, 0.6], keep: [2, 328, 326], chars: 24, at: { aPin: -52, dPins: [-97, -54], stemPin: 205, stem: [835, 109, 30.5], daughter: [899, 96, 22.5] } },
    lensN: { cx: 164, cy: 180, r: 144 }, lensT: { cx: 164, cy: 180, r: 144 }, lensNWords: nodeLensInside, lensTWords: tumourLensInside,
    nodeWords: nodeWordsPhone, tumourWords: tumourWordsPhone,
    seat: { braked: { x1: 322, y: 720, steps: [2, 3, 4] }, arrival: { x1: 324, y: 697, steps: [2, 3, 4] } },
    titleN: { x: 164, y: 658, anchor: 'start' }, titleT: { x: 321, y: 662, anchor: 'end' },
    signT: { x: 298, y: 651, rx: 24, ry: 15, cell: 5.4, name: { x: 298, y: 630, anchor: 'middle' } },
    signN: { x: 30, y: 733, rx: 20, ry: 12.5, hilum: -92, duct: { w: 9, pts: [[31, 727], [30, 721], [30, 715], [30, 708]] }, name: { x: 58, y: 738 }, sends: { name: 730, y: 746 } },
    countN: { x: 8, y: 766 }, countT: { x: 8, y: 766, word: 108 },
    capN: { x: 8, y: 30, chars: 22 }, capT: { x: 8, y: 30, chars: 22 }, self: { x: 8, y: 634, chars: 44 },
    barN: { x: 8, y: 580, w: 312 }, barT: { x: 8, y: 706, w: 312 }, barsShared: true, note: { x: 320, y: 770 },
  },
};
