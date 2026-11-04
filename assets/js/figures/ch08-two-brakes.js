// ch08-two-brakes · Figure 8.2 "Two brakes, two places", on the Focus kit (assets/js/focus/).
//
// Where each checkpoint drug mainly acts, and what the combination costs (FIGURE-AUDIT §2A). One
// place is the subject per step: its cell scene, a loupe on the contact where that step's drug acts
// (molecules by architecture), and a count of the outcome. The other place shrinks to the route map
// along the bottom (lymph node → blood → tumor). Step 5 halves the plate: both places, each loupe
// captioned by its switch, the clones leaving, the cancer cells killed and two word-tier bars.
//   Steps 1–2  the lymph node: a dendritic cell presents tumour peptides (clone keys, rule 13) to four
//              naive killer T cells; a regulatory T cell's CTLA-4 holds most of the B7, so only the
//              strong match gets CD28's "+". Anti-CTLA-4 caps CTLA-4 (on the Treg and on activated
//              T cells), the freed B7 reaches the weak matches, one of them to a self peptide.
//   Steps 3–4  the tumour: terminally exhausted cells docked on cancer cells, braked through PD-1 by
//              PD-L1 (on cancer cells and a macrophage); the stem-like reserve divides once and its
//              daughter dims; a cancer cell divides; the strong match's copy arrives and is braked.
//              Anti-PD-1 caps PD-1 on T cells only: the reserve makes a fresh killer, the braked copy
//              is released and new clones (keys primed in other nodes) arrive and kill; the terminal
//              cells barely change, and most cancer cells survive.
//   Step 5     both, for the switches (both on by default; each change replays both scenes). The
//              tumor receives only the clones the node sends out (or, with anti-PD-1, clones primed
//              elsewhere): anti-CTLA-4 alone adds two weak-match arrivals, one of which kills
//              despite PD-L1, while the strong match stays braked.
// In the loupes the drug IgG is a Y: a bound drug cannot stand in the tight 18-nm contact, so it is
// drawn where it fits, bridging two CTLA-4 dimers as the Treg lets go of the dendritic cell, and two
// PD-1 molecules beyond the cancer cell's edge, its Fc pointing away from the T cell.
//
// Captions are the draft's steps (content/drafts/08-checkpoints.md), through the site stepper.
// draw() draws everything every step and switch setting can show, once per layout; reset() and the
// steps only set and tween autoAlpha and x/y on what it drew (stepper-safe). Hover, tap or keyboard
// names any cell or molecule (F.namer).
import * as F from '../focus/index.js';

const ID = 'ch08-two-brakes';
const { g, el, polar, INK, ROLE } = F;

const LAYOUTS = { desktop: { w: 1152, h: 720 }, tablet: { w: 600, h: 760 }, compact: { w: 328, h: 988 } };

// clone keys (rule 13): one shape per clone, on its receptor's tip and on the peptide it fits;
// star and pentagon are clones primed in other nodes (keys that appear nowhere in this node)
const KEY = { strong: 'triangle', weak: 'diamond', self: 'square', none: 'circle', away1: 'star', away2: 'pentagon' };
// what leaves the node: [clone, copies], per node state
const LEAVING = { n1: [['strong', 3]], n2: [['strong', 3], ['weak', 2], ['self', 2]] };
// the switches: none / ctla4 / pd1 / both
const comboOf = (d) => (d.ctla4 && d.pd1 ? 'both' : d.ctla4 ? 'ctla4' : d.pd1 ? 'pd1' : 'none');
const KILLED = { t0: 0, t3: 0, none: 0, ctla4: 1, pd1: 2, both: 3 };
// teaching tiers, words not numbers (rule 19): "Illustrative, not measured"
const ATTACK = [{ to: 0.25, name: 'low' }, { to: 0.5, name: 'moderate' }, { to: 0.75, name: 'strong' }, { to: 1, name: 'stronger' }];
const RISK = [{ to: 0.25, name: 'low' }, { to: 0.5, name: 'modest' }, { to: 0.75, name: 'raised' }, { to: 1, name: 'highest' }];
const LEVEL = { attack: { none: 0.125, ctla4: 0.375, pd1: 0.625, both: 0.875 }, risk: { none: 0.125, ctla4: 0.625, pd1: 0.375, both: 0.875 } };
const tierOf = (kind, c) => (kind === 'attack' ? ATTACK : RISK)[Math.floor(LEVEL[kind][c] * 4)].name;

const ang = (ax, ay, bx, by) => (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
const mid = (a, b, t = 0.5) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const T = (k, e = 'subject') => F.tone(k, e).text;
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

const CSS = `
[data-figure="${ID}"] .tb-labels { transition: opacity 0.2s ease-out; }
[data-figure="${ID}"] .tb-labels.is-off { opacity: 0; }
@media (prefers-reduced-motion: reduce) { [data-figure="${ID}"] .tb-labels { transition: none; } }
[data-figure="${ID}"] .tb-tabs { margin: 0 0 10px; }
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

// ================================================================== local parts (kit requests)
// Drawn in the kit's grammar (solid, ROLE, tone(), the value rule): the clone key on a receptor
// and on its peptide, CD28 / CTLA-4 at cell scale, the lymph-node interior and map icon, and a
// membrane bent round a cell's edge at molecular scale.

/** a key's outline: the kit's four shapes, plus a star and a pentagon (clones primed elsewhere) */
function keyD(shape, x, y, r, a) {
  if (shape === 'star') return F.polyD(Array.from({ length: 10 }, (_, i) => polar(x, y, r * (i % 2 ? 0.66 : 1.45), a + i * 36)), true);
  if (shape === 'pentagon') return F.polyD([0, 72, 144, 216, 288].map((d) => polar(x, y, r * 1.2, a + d)), true);
  return F.shapeD(shape, x, y, r, a);
}
/** a clone key: an ochre shape (the receptor's) or a peptide's, in role */
function keyMark(p, x, y, shape, r, a = -90, role = 'gold') {
  return F.solid(p, keyD(shape, x, y, r, a), role, { size: 2 * r, e: Math.max(0.8, r * 0.22), line: true, lw: 0.9 });
}
/** T-cell receptor at cell scale whose tip is its clone key */
function tcrKeyPin(p, { x, y, a, len, kr, shape, lw = 1.6 }) {
  const grp = g(p);
  const [hx, hy] = polar(x, y, len, a);
  el('line', { x1: x, y1: y, x2: hx, y2: hy, stroke: ROLE.ink.lit, 'stroke-width': lw }, grp);
  const [kx, ky] = polar(x, y, len + kr * 0.9, a);
  keyMark(grp, kx, ky, shape, kr, a);
  return { grp, tip: polar(x, y, len + 2 * kr, a) };
}
/** MHC I at cell scale whose peptide is a key (role 'hot': a tumour peptide; 'pep': a self peptide) */
function pepKeyPin(p, { x, y, a, len, kr, shape, role }) {
  const grp = g(p);
  const [hx, hy] = polar(x, y, len, a);
  el('line', { x1: x, y1: y, x2: hx, y2: hy, stroke: ROLE.self.line, 'stroke-width': Math.max(1.2, kr * 0.38) }, grp);
  const [kx, ky] = polar(x, y, len + kr * 0.9, a);
  keyMark(grp, kx, ky, shape, kr, a + 180, role);
  return { grp, tip: polar(x, y, len + 2 * kr, a) };
}
/** CD28 (role 'cd28') or CTLA-4 (role 'ink') at cell scale: a stalk splitting into the dimer's two heads */
function pairPin(p, { x, y, a = null, len = null, to = null, role, hr }) {
  const grp = g(p);
  const aa = a ?? ang(x, y, to[0], to[1]);
  const L = len ?? Math.hypot(to[0] - x, to[1] - y);
  const R = ROLE[role];
  const [sx, sy] = polar(x, y, L * 0.5, aa);
  el('line', { x1: x, y1: y, x2: sx, y2: sy, stroke: R.line, 'stroke-width': 1.6 }, grp);
  for (const sg of [-1, 1]) {
    const [hx, hy] = polar(sx, sy, L * 0.5 - hr * 0.2, aa + sg * 26);
    el('line', { x1: sx, y1: sy, x2: hx, y2: hy, stroke: R.line, 'stroke-width': 1.4 }, grp);
    F.dot(grp, hx, hy, hr, role);
  }
  return { grp, tip: polar(x, y, L + hr, aa) };
}
/** a drug Y capping a pin whose tip is at (x, y), facing out along a */
function capY(p, x, y, a, size) { return F.yPin(p, { x: polar(x, y, size * 0.95, a)[0], y: polar(x, y, size * 0.95, a)[1], ang: a, size, variant: 'drug' }); }

/** the lymph-node interior (rule 14): a lymph wash with a fine reticular network (ground) */
function nodeField(p, { x, y, w, h, rx, seed = 3 }) {
  const grp = g(p, { class: 'fk-ground', 'data-fk-ground': '' });
  const R = F.ramp('lymph');
  el('rect', { x, y, width: w, height: h, rx, fill: R.wash, 'data-fk-ground': '' }, grp);
  const q = F.rng(seed);
  const n = Math.round((w * h) / 5600);
  const pts = Array.from({ length: n }, () => [x + 12 + q() * (w - 24), y + 12 + q() * (h - 24)]);
  const net = g(grp, { opacity: 0.5, 'data-fk-ground': '' });
  let d = '';
  pts.forEach((a, i) => {
    const near = pts.map((b, j) => [Math.hypot(b[0] - a[0], b[1] - a[1]), j]).sort((u, v) => u[0] - v[0]).slice(1, 3);
    for (const [, j] of near) if (j > i) d += `M${F.fx(a[0])},${F.fx(a[1])}L${F.fx(pts[j][0])},${F.fx(pts[j][1])}`;
  });
  el('path', { d, fill: 'none', stroke: F.mix(R.mid, INK.plate, 0.4), 'stroke-width': 0.9, 'data-fk-ground': '' }, net);
  return grp;
}
/** the tumour's ground: a pale cancer wash */
function tumourField(p, { x, y, w, h, rx }) {
  const grp = g(p, { class: 'fk-ground', 'data-fk-ground': '' });
  el('rect', { x, y, width: w, height: h, rx, fill: F.tone('cancer').wash, 'data-fk-ground': '' }, grp);
  return grp;
}
/** the lymph-node map icon (rule 14): a lymph oval holding a small dendritic cell */
function nodeIcon(p, { x, y, rx, ry, on }) {
  const grp = g(p);
  const R = F.ramp('lymph');
  el('ellipse', { cx: x, cy: y, rx, ry, fill: on ? R.wash : F.mix(R.wash, INK.plate, 0.55), stroke: F.mix(R.mid, INK.plate, on ? 0 : 0.5), 'stroke-width': 1.2 }, grp);
  F.dendritic(grp, { x, y, r: ry * 0.36, arms: 3, seed: 4, emph: on ? 'context' : 'faint' });
  return grp;
}
/** a bilayer bent round an arc (centre cx, cy; centre-line radius rad; a0..a1 deg), as membrane() draws it */
function arcMembrane(p, cx, cy, rad, a0, a1, th, tone) {
  const grp = g(p);
  const r = th * 0.14, step = 2 * r * 1.22;
  const ri = rad - th / 2 + r, ro = rad + th / 2 - r;
  const n = Math.ceil((Math.abs(a1 - a0) * F.D2R * rad) / step) + 1;
  const arcD = (rr) => { const [ax, ay] = polar(cx, cy, rr, a0), [bx, by] = polar(cx, cy, rr, a1); return `M${F.fx(ax)},${F.fx(ay)}A${F.fx(rr)},${F.fx(rr)} 0 0 ${a1 > a0 ? 1 : 0} ${F.fx(bx)},${F.fx(by)}`; };
  el('path', { d: arcD(rad), fill: 'none', stroke: tone.core, 'stroke-width': ro - ri }, grp);
  let tl = '', hd = '';
  const tlen = (ro - ri) / 2 - r * 0.55;
  for (let i = 0; i < n; i++) {
    const a = a0 + ((a1 - a0) * i) / Math.max(1, n - 1);
    for (const off of [-0.32, 0.32]) {
      const da = (off * r) / rad / F.D2R;
      const [x1, y1] = polar(cx, cy, ri + r * 0.6, a + da), [x2, y2] = polar(cx, cy, ri + r * 0.6 + tlen, a + da);
      const [x3, y3] = polar(cx, cy, ro - r * 0.6, a + da), [x4, y4] = polar(cx, cy, ro - r * 0.6 - tlen, a + da);
      tl += `M${F.fx(x1)},${F.fx(y1)}L${F.fx(x2)},${F.fx(y2)}M${F.fx(x3)},${F.fx(y3)}L${F.fx(x4)},${F.fx(y4)}`;
    }
    const [hx, hy] = polar(cx, cy, ri, a), [ox, oy] = polar(cx, cy, ro, a);
    hd += F.circleD(hx, hy, r) + F.circleD(ox, oy, r);
  }
  el('path', { d: tl, fill: 'none', stroke: tone.tail, 'stroke-width': Math.max(0.7, r * 0.22) }, grp);
  el('path', { d: hd, fill: tone.head }, grp);
  return grp;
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
  for (const it of its.list) {
    const v = {};
    if (it.a) v.autoAlpha = it.a(s);
    if (it.xy) { const [x, y] = it.xy(s); v.x = x; v.y = y; }
    gsap.set(it.el, v);
  }
}
function goState(tl, its, s, at, k = 1) {
  for (const it of its.list) {
    const t0 = at + (it.t ? it.t(s) : 0) * k;
    if (it.a) F.fade(tl, it.el, it.a(s), t0, (it.d || F.DUR.fade) * k);
    if (it.xy) { const [x, y] = it.xy(s); tl.to(it.el, { x, y, duration: (it.dm || 1.1) * k, ease: F.EASE.move }, t0 + (it.tm || 0) * k); }
  }
}

// ================================================================== the lymph node (cell scale)
// Design box 520 × 560 at scale S, origin (ox, oy). States: n0 (before), n1 (primed), n2 (anti-CTLA-4).
function nodeScene(root, { ox, oy, S, labels, names, its, wideSrc = false }) {
  const P = (x, y) => [ox + x * S, oy + y * S];
  const art = g(root), labs = g(root, { class: 'tb-labels', style: 'pointer-events:none' });
  const W = 520, H = 560;
  nodeField(art, { x: ox, y: oy, w: W * S, h: H * S, rx: 26 * S });
  const [dx, dy] = P(240, 300);
  const dcG = g(art);
  const dc = F.dendritic(dcG, { x: dx, y: dy, r: 60 * S, arms: 3, seed: DC_SEED, state: 'mature', emph: 'context' });
  names.add(dcG, { kind: 'dc', name: NAMES.dc[0], gloss: NAMES.dc[1], fill: T('dc') });
  const rT = 26 * S, D = 102 * S, kr = Math.max(5.2, 6.6 * S), hr = Math.max(2.4, 3.3 * S);
  const pinLen = 9 * S;
  const at = (a) => polar(dx, dy, D, a);
  const A = { treg: -117, weak: -63, strong: 30, self: 123, none: 177 };
  const out = { dc, cells: {}, copies: [] };
  const dcPins = g(art);

  // a T cell's contact with the dendritic cell: MHC with its key peptide, and the TCR key facing it
  const contact = (k) => {
    const a = A[k];
    const [mx, my, mn] = dc.edge(a - 9);
    const pep = k === 'none' ? 'triangle' : KEY[k];
    pepKeyPin(dcPins, { x: mx, y: my, a: mn, len: pinLen, kr, shape: pep, role: k === 'self' ? 'pep' : 'hot' });
    return polar(mx, my, pinLen + 2 * kr, mn);
  };
  // B7 pins: the strong match's (always), the weak and self matches' (freed in n2), the Treg's three
  const b7At = (a) => { const [x, y, n] = dc.edge(a); return F.b7Pin(dcPins, { x, y, ang: n, len: pinLen, r: 3.9 * S }); };

  for (const k of ['strong', 'weak', 'self', 'none']) {
    const a = A[k];
    const pep = contact(k);
    const [cx, cy] = at(a);
    const variants = {};
    for (const v of k === 'none' ? ['naive'] : ['naive', 'act']) {
      const grp = g(art);
      const act = v === 'act';
      const cell = F.tCell(grp, { x: cx, y: cy, r: act ? rT * 0.92 : rT, kind: 'cd8', state: act ? 'activated' : 'naive', polarity: a + 180, emph: act ? 'subject' : 'context', granules: act });
      const [tx, ty] = cell.edge(ang(cx, cy, pep[0], pep[1]));
      const tlen = Math.max(2, Math.hypot(pep[0] - tx, pep[1] - ty) - 2 * kr + 1);
      tcrKeyPin(grp, { x: tx, y: ty, a: ang(tx, ty, pep[0], pep[1]), len: tlen, kr, shape: KEY[k], lw: Math.max(1.3, 2 * S) });
      // CD28: bound to B7 when B7 is there for it (strong always; weak and self once freed)
      variants[v] = { grp, cell };
      const gloss = act ? (k === 'self' ? 'Activated by the freed B7: a risk to healthy tissue.' : 'Signal 1 and enough CD28 "+": it divides.') : NAMES[k][1];
      names.add(grp, { kind: k, name: act ? `${NAMES[k][0]}, activated` : NAMES[k][0], gloss, fill: T('cd8') });
    }
    out.cells[k] = variants;
    // the B7 at this cell's CD28, on the DC opposite its CD28
    const [bx, by] = dc.edge(a + 9);
    if (k === 'strong') {
      const pin = b7At(a + 9);
      for (const v of ['naive', 'act']) {
        const c = variants[v].cell;
        const [qx, qy] = c.edge(ang(c.x, c.y, pin.tip[0], pin.tip[1]));
        pairPin(variants[v].grp, { x: qx, y: qy, to: pin.tip, role: 'cd28', hr });
      }
    } else if (k === 'weak' || k === 'self') {
      // naive: CD28 with nothing to bind; activated: bound to the freed B7 (drawn with it)
      const nv = variants.naive;
      const [qx, qy, qn] = nv.cell.edge(ang(nv.cell.x, nv.cell.y, bx, by));
      pairPin(nv.grp, { x: qx, y: qy, a: qn, len: 10 * S, role: 'cd28', hr });
      const fb = g(art);
      const pin = (() => { const [x, y, n] = dc.edge(a + 9); return F.b7Pin(fb, { x, y, ang: n, len: pinLen, r: 3.9 * S }); })();
      const av = variants.act;
      const [cx2, cy2] = av.cell.edge(ang(av.cell.x, av.cell.y, pin.tip[0], pin.tip[1]));
      pairPin(av.grp, { x: cx2, y: cy2, to: pin.tip, role: 'cd28', hr });
      its.add(fb, { a: (s) => one(s, ['n2']), t: () => 0.9 });
    } else {
      const nv = variants.naive;
      const [qx, qy, qn] = nv.cell.edge(a + 180 - 40);
      pairPin(nv.grp, { x: qx, y: qy, a: qn, len: 10 * S, role: 'cd28', hr });
    }
    // CTLA-4 comes up once a cell is activated: two pins, capped by the drug in n2
    if (k !== 'none') {
      const av = variants.act;
      const up = g(av.grp), cap = g(av.grp);
      for (const da of [64, -64]) {
        const [x, y, n] = av.cell.edge(a + da);
        const pin = pairPin(up, { x, y, a: n, len: 10 * S, role: 'ink', hr });
        pairPin(cap, { x, y, a: n, len: 10 * S, role: 'ink', hr });
        capY(cap, ...pin.tip, n, 7.5 * Math.max(0.8, S));
      }
      av.ctla = { up, cap };
      const tAct = k === 'strong' ? 0.5 : k === 'weak' ? 1.6 : 2.0;
      its.add(variants.naive.grp, { a: (s) => (k === 'strong' ? one(s, ['n0']) : one(s, ['n0', 'n1'])), t: (s) => (s === 'n0' ? 0 : tAct) });
      its.add(av.grp, { a: (s) => (k === 'strong' ? one(s, ['n1', 'n2']) : one(s, ['n2'])), t: (s) => (s === 'n0' ? 0 : tAct) });
      its.add(up, { a: (s) => (s === 'n2' ? 0 : 1), t: () => 0.2 });
      its.add(cap, { a: (s) => one(s, ['n2']), t: () => (k === 'strong' ? 0.2 : tAct) });
    }
  }

  // the regulatory T cell: its CTLA-4 holds three B7 (n0, n1); capped, it lets go (n2)
  {
    const a = A.treg;
    const [rx, ry] = at(a);
    const wrap = g(art);
    const treg = F.regT(wrap, { x: rx, y: ry, r: rT * 1.08, emph: 'subject' });
    out.cells.treg = treg;
    names.add(wrap, { kind: 'treg', name: NAMES.treg[0], gloss: NAMES.treg[1], fill: T('treg') });
    const held = g(wrap), capped = g(wrap);
    for (const k of [-1, 0, 1]) {
      const pin = b7At(a + k * 11);
      const [qx, qy] = treg.edge(ang(rx, ry, pin.tip[0], pin.tip[1]));
      pairPin(held, { x: qx, y: qy, to: pin.tip, role: 'ink', hr });
    }
    for (const da of [-40, 0, 40, 120, -120]) {
      const [x, y, n] = treg.edge(a + da);
      const pin = pairPin(capped, { x, y, a: n, len: 10 * S, role: 'ink', hr });
      capY(capped, ...pin.tip, n, 7.5 * Math.max(0.8, S));
    }
    for (const da of [100, -100, 160]) { const [x, y, n] = treg.edge(a + da); pairPin(held, { x, y, a: n, len: 10 * S, role: 'ink', hr }); }
    its.add(held, { a: (s) => (s === 'n2' ? 0 : 1), t: () => 0.15 });
    its.add(capped, { a: (s) => one(s, ['n2']), t: () => 0.25 });
    const back = polar(0, 0, 12 * S, a);
    its.add(wrap, { xy: (s) => (s === 'n2' ? back : [0, 0]), t: () => 0.3 });
    out.tregWrap = wrap;
  }
  // one more B7 elsewhere on the DC (6 in all: most held by the Treg)
  b7At(-150 + 180);

  // copies leaving: each activated clone's daughters, from their parent to the exit column
  const slots = { strong: [[400, 432], [446, 432], [492, 432]], weak: [[400, 482], [446, 482]], self: [[400, 532], [446, 532]] };
  const tLeave = { strong: 1.1, weak: 2.5, self: 2.9 };
  for (const k of ['strong', 'weak', 'self']) {
    slots[k].forEach(([x, y], i) => {
      const wrap = g(art);
      const [cx, cy] = P(x, y);
      const c = F.tCell(wrap, { x: cx, y: cy, r: 15 * S, kind: 'cd8', state: 'activated', polarity: 30, emph: 'subject', granules: false });
      const [kx, ky, kn] = c.edge(-150);
      tcrKeyPin(wrap, { x: kx, y: ky, a: kn, len: 3 * S, kr: Math.max(6, 6 * S), shape: KEY[k] });
      names.add(wrap, { kind: 'copy', name: k === 'self' ? 'Self-reactive copies' : `${NAMES[k][0]}: copies`, gloss: NAMES.copy[1], fill: T('cd8') });
      const [px, py] = at(A[k]);
      const from = [px - cx, py - cy];
      const st = k === 'strong' ? ['n1', 'n2'] : ['n2'];
      its.add(wrap, { a: (s) => one(s, st), xy: (s) => (st.includes(s) ? [0, 0] : from), t: (s) => (s === 'n0' ? 0 : tLeave[k] + i * 0.15), d: 0.35, tm: 0.25 });
      out.copies.push({ k, wrap });
    });
  }
  const ex0 = P(474, 500), ex1 = P(512, 548);
  F.arrow(art, [ex0, ex1], { color: INK.lead, w: 1.4, head: 7 });

  // labels
  // the region's name: top left, or (wideSrc: the loupe's cone comes down over the top) along the bottom
  if (wideSrc) F.caps(labs, ...P(178, 548), 'Lymph node', { fill: T('lymph') });
  else F.caps(labs, ox + 16 * S + 2, oy + 24, 'Lymph node', { fill: T('lymph') });
  // the loupe's source: the contacts of the Treg and the weak match (wideSrc: round both cells, for a loupe above)
  out.src = wideSrc ? { x: dx, y: dy - 84 * S, r: 76 * S } : { x: dx, y: dy - 56 * S, r: 38 * S };
  if (labels) labels(labs, { P, out, its, A, at, dc });
  return out;
}

// a dendritic cell with three processes whose top gap faces straight up
const DC_SEED = (() => {
  let best = 1, err = 9;
  for (let s = 1; s < 400; s++) {
    const ph = F.rng(s * 977 + 1)() * 2;
    const e = Math.abs(ph - Math.PI / 6);
    if (e < err) { err = e; best = s; }
  }
  return best;
})();

// ================================================================== the tumour (cell scale)
// Design box 520 × 560. States: t0 (before), t3 (braked), and the switches: none (= t3), ctla4, pd1, both.
function tumourScene(root, { ox, oy, S, labels, names, its }) {
  const P = (x, y) => [ox + x * S, oy + y * S];
  const art = g(root), sig = g(root), labs = g(root, { class: 'tb-labels', style: 'pointer-events:none' });
  tumourField(art, { x: ox, y: oy, w: 520 * S, h: 560 * S, rx: 26 * S });
  const out = { cells: {} };
  const kr = Math.max(6.2, 6.2 * S);
  const rT = 22 * S;
  // vessel (upper left): where new clones enter
  const vg = g(art);
  const vs = F.vessel(vg, { ...xy(P(84, 92)), rx: 54 * S, ry: 40 * S, wall: 11 * S, rbc: 3, emph: 'context' });
  names.add(vg, { kind: 'vessel', name: NAMES.vessel[0], gloss: NAMES.vessel[1], fill: T('endothelium') });
  out.vessel = vs;

  const cancer = (x, y, r, seed, { dies = [], from = null, show = null }) => {
    const wrap = g(art);
    const live = g(wrap), dead = g(wrap);
    const c = F.cancerCell(live, { ...xy(P(x, y)), r: r * S, seed, mhc: 6, emph: 'subject' });
    const pdl = g(live);
    for (const a of [20, 140, 260]) { const [px, py, n] = c.edge(a + seed * 7); F.pdl1Pin(pdl, { x: px, y: py, ang: n, len: 6.5 * S, r: Math.max(2.6, 3.4 * S) }); }
    names.add(live, { kind: 'cancer', name: NAMES.cancer[0], gloss: NAMES.cancer[1], fill: T('cancer') });
    if (dies.length) {
      F.cancerCell(dead, { ...xy(P(x, y)), r: r * S * 0.94, seed, state: 'apoptotic', emph: 'subject' });
      names.add(dead, { kind: 'dead', name: NAMES.dead[0], gloss: NAMES.dead[1], fill: T('cancer') });
      its.add(live, { a: (s) => (dies.includes(s) ? 0 : 1), t: () => 2.9, d: 0.7 });
      its.add(dead, { a: (s) => one(s, dies), t: () => 2.9, d: 0.7 });
    } else F.setAlpha(dead, 0);
    if (show) its.add(wrap, { a: (s) => one(s, show), xy: from ? (s) => (show.includes(s) ? [0, 0] : from) : null, t: () => 1.3, d: 0.5, dm: 1.2 });
    return c;
  };
  const all = ['t3', 'none', 'ctla4', 'pd1', 'both'];
  // c0 divides in step 3 into c0a and c0b
  const c0 = [252, 110];
  const c0w = g(art);
  F.cancerCell(c0w, { ...xy(P(...c0)), r: 42 * S, seed: 3, mhc: 6, emph: 'subject' });
  names.add(c0w, { kind: 'cancer', name: NAMES.cancer[0], gloss: NAMES.cancer[1], fill: T('cancer') });
  its.add(c0w, { a: (s) => one(s, ['t0']), t: () => 1.3, d: 0.4 });
  const c0a = cancer(222, 98, 36, 5, { dies: ['both'], show: all, from: [30 * S, 12 * S] });
  const c0b = cancer(292, 130, 36, 6, { dies: ['ctla4', 'pd1', 'both'], show: all, from: [-40 * S, -20 * S] });
  const c4 = cancer(420, 132, 42, 9, {});
  const c1 = cancer(284, 302, 46, 11, { dies: ['pd1', 'both'] });
  const c3 = cancer(176, 474, 44, 13, {});
  const c2 = cancer(372, 478, 44, 15, {});
  out.cancers = { c0a, c0b, c4, c1, c3, c2 };

  // dock a T cell on cancer cell c at angle a; → { x, y, contact: [x, y] }
  const dockAt = (c, a, r, gap = 3) => {
    const [x, y] = polar(c.x, c.y, c.r + r * 1.12 + gap * S, a);
    return { x, y, contact: polar(c.x, c.y, c.r + 2 * S, a) };
  };
  const brakeChip = (p, t, a) => { const [x, y] = polar(t.x, t.y, t.r * 0.5, a); F.chip(p, { x, y, r: Math.max(6, 7.5 * S), sign: -1, state: 'on' }); };
  const ring = (p, at, emph = 'subject') => el('circle', { cx: at[0], cy: at[1], r: Math.max(7, 10 * S), fill: 'none', stroke: F.tone('cd8', emph).line, 'stroke-width': 1.4 }, p);

  // the terminally exhausted cells, docked: braked in t3 / none / ctla4, capped with anti-PD-1
  const terminal = (c, a, seed) => {
    const { x, y, contact: k } = dockAt(c, a, rT);
    const wrap = g(art);
    const lo = g(wrap), hi = g(wrap);
    const t = F.tCell(lo, { x, y, r: rT, kind: 'cd8', state: 'exhausted', emph: 'context', pd1: 8, seed });
    F.tCell(hi, { x, y, r: rT, kind: 'cd8', state: 'exhausted', emph: 'subject', pd1: 8, seed });
    ring(wrap, k, 'context');
    const pd = g(wrap);
    const [px, py, pn] = c.edge(a + 22);
    F.pdl1Pin(pd, { x: px, y: py, ang: pn, len: 6.5 * S, r: Math.max(2.6, 3.4 * S) });
    const chipG = g(sig);
    brakeChip(chipG, t, a + 180 + 70);
    const caps = g(wrap);
    for (const da of [60, 150, 250]) { const [ex, ey, en] = t.edge(a + 180 + da); capY(caps, ...polar(ex, ey, Math.max(3, rT * 0.26) + Math.max(1.8, rT * 0.11) * 2, en), en, 6.5 * Math.max(0.8, S)); }
    names.add(wrap, { kind: 'terminal', name: NAMES.terminal[0], gloss: NAMES.terminal[1], fill: T('cd8') });
    its.add(lo, { a: (s) => (['pd1', 'both'].includes(s) ? 0 : 1), t: () => 1.4, d: 0.8 });
    its.add(hi, { a: (s) => one(s, ['pd1', 'both']), t: () => 1.4, d: 0.8 });
    its.add(chipG, { a: (s) => one(s, ['t3', 'none', 'ctla4']), t: (s) => (s === 't3' ? 0.5 : 0.4) });
    its.add(caps, { a: (s) => one(s, ['pd1', 'both']), t: () => 0.2 });
    return { t, x, y, contact: k };
  };
  const T1 = terminal(c3, 192, 31);
  const T2 = terminal(c4, -12, 32);
  out.cells.T1 = T1; out.cells.T2 = T2;

  // the stem-like reserve (TCF1 on, one PD-1): divides once in t3 (its daughter dims); makes a fresh killer with anti-PD-1
  const [sx, sy] = P(472, 298);
  const stemG = g(art);
  const stem = F.tCell(stemG, { x: sx, y: sy, r: rT, kind: 'cd8', state: 'resting', emph: 'subject' });
  const [p1x, p1y, p1n] = stem.edge(-20);
  const p1 = F.pd1Pin(stemG, { x: p1x, y: p1y, ang: p1n, len: 5.5 * S, r: Math.max(2.2, 2.8 * S) });
  const stemCap = g(stemG);
  capY(stemCap, ...p1.tip, p1n, 6.5 * Math.max(0.8, S));
  names.add(stemG, { kind: 'stem', name: NAMES.stem[0], gloss: NAMES.stem[1], fill: T('cd8') });
  its.add(stemCap, { a: (s) => one(s, ['pd1', 'both']), t: () => 0.3 });
  out.cells.stem = stem;
  {
    const [dx, dy] = P(418, 390);
    const wrap = g(art);
    const bright = g(wrap), dim = g(wrap);
    F.tCell(bright, { x: dx, y: dy, r: rT, kind: 'cd8', state: 'resting', emph: 'subject' });
    F.tCell(dim, { x: dx, y: dy, r: rT, kind: 'cd8', state: 'exhausted', emph: 'context', pd1: 6, seed: 41 });
    names.add(wrap, { kind: 'daughter', name: NAMES.daughter[0], gloss: NAMES.daughter[1], fill: T('cd8') });
    its.add(wrap, { a: (s) => (s === 't0' ? 0 : 1), xy: (s) => (s === 't0' ? [sx - dx, sy - dy] : [0, 0]), t: () => 0.9, d: 0.3, dm: 1.0 });
    its.add(bright, { a: (s) => (s === 't0' ? 1 : 0), t: () => 2.2, d: 0.9 });
    its.add(dim, { a: (s) => (s === 't0' ? 0 : 1), t: () => 2.2, d: 0.9 });
    out.cells.daughter = { x: dx, y: dy };
  }

  // the fresh killer: the reserve's new daughter, attacking c4 (pd1, both)
  {
    const fa = 82;
    const d = dockAt(c4, fa, rT);
    const wrap = g(art);
    const t = F.tCell(wrap, { x: d.x, y: d.y, r: rT, kind: 'cd8', state: 'activated', polarity: fa + 180, emph: 'subject' });
    ring(wrap, d.contact);
    const [fx0, fy0, fn] = t.edge(fa + 180 - 110);
    const fp = F.pd1Pin(wrap, { x: fx0, y: fy0, ang: fn, len: 5.5 * S, r: Math.max(2.2, 2.8 * S) });
    capY(wrap, ...fp.tip, fn, 6.5 * Math.max(0.8, S));
    names.add(wrap, { kind: 'fresh', name: NAMES.fresh[0], gloss: NAMES.fresh[1], fill: T('cd8') });
    const arr = g(art);
    F.arrow(arr, [polar(sx, sy, rT + 6 * S, ang(sx, sy, d.x, d.y)), polar(d.x, d.y, rT * 1.3 + 4 * S, ang(d.x, d.y, sx, sy))], { color: INK.type2, w: 1.5, head: 7, solidHead: true });
    const st = ['pd1', 'both'];
    its.add(wrap, { a: (s) => one(s, st), xy: (s) => (st.includes(s) ? [0, 0] : [sx - d.x, sy - d.y]), t: () => 1.0, d: 0.3, dm: 1.3 });
    its.add(arr, { a: (s) => one(s, st), t: () => 1.8 });
    out.cells.fresh = { x: d.x, y: d.y, contact: d.contact, r: rT };
  }

  // arrivals from the vessel: three docking slots; who sits there, and how it fares, depends on the
  // state. Every arrival carries its clone key, so the tumor shows only clones the node sent out
  // (triangle; diamond with anti-CTLA-4) or clones primed elsewhere (star, pentagon: anti-PD-1).
  // Each look (activated or braked, with its key) is drawn once and cross-faded.
  const [vx, vy] = vs.edge(20, 4 * S);
  const slot = (c, a, plan) => {
    // plan: { state: { kind: 'act' | 'braked', key: shape, t } }
    const d = dockAt(c, a, rT);
    const wrap = g(art);
    const [kx, ky] = polar(d.x, d.y, rT * 1.25 + kr * 0.4, a + 180);
    const lookOf = (q) => (q ? `${q.kind}:${q.key}` : null);
    const looks = new Set();
    for (const q of Object.values(plan)) {
      const id = lookOf(q);
      if (looks.has(id)) continue;
      looks.add(id);
      const grp = g(wrap);
      if (q.kind === 'act') {
        F.tCell(grp, { x: d.x, y: d.y, r: rT, kind: 'cd8', state: 'activated', polarity: a + 180, emph: 'subject' });
        ring(grp, d.contact);
      } else {
        const tb = F.tCell(grp, { x: d.x, y: d.y, r: rT * 0.96, kind: 'cd8', state: 'resting', emph: 'context' });
        ring(grp, d.contact, 'context');
        brakeChip(grp, tb, a + 180 + 70);
      }
      keyMark(grp, kx, ky, q.key, kr, a + 180);
      const N = q.kind === 'act' ? NAMES.arrival : NAMES.braked;
      names.add(grp, { kind: q.kind === 'act' ? 'arrival' : 'braked', name: N[0], gloss: N[1], fill: T('cd8') });
      its.add(grp, { a: (s) => (lookOf(plan[s]) === id ? 1 : 0), t: (s) => plan[s]?.t ?? 0, d: 0.3 });
    }
    const on = Object.keys(plan);
    its.add(wrap, { a: (s) => one(s, on), xy: (s) => (on.includes(s) ? [0, 0] : [vx - d.x, vy - d.y]), t: (s) => plan[s]?.t ?? 0, d: 0.3, dm: 1.5 });
    return d;
  };
  const brk = (key, t) => ({ kind: 'braked', key, t }), act = (key, t) => ({ kind: 'act', key, t });
  out.slots = {
    // the strong match's copies, the node's one clone with no drug: braked by PD-L1 until anti-PD-1
    A: slot(c1, 212, { t3: brk(KEY.strong, 1.2), none: brk(KEY.strong, 1.2), ctla4: brk(KEY.strong, 1.2), pd1: act(KEY.strong, 1.2), both: act(KEY.strong, 1.2) }),
    // a weak match that only anti-CTLA-4 supplies gets through; with anti-PD-1, a clone primed elsewhere
    B: slot(c0b, 96, { ctla4: act(KEY.weak, 1.5), pd1: act(KEY.away1, 1.5), both: act(KEY.weak, 1.5) }),
    C: slot(c0a, 152, { ctla4: brk(KEY.weak, 1.8), both: act(KEY.away1, 1.8) }),
  };
  // a second clone primed elsewhere, just in from the vessel (pd1, both)
  {
    const [x, y] = P(150, 214);
    const wrap = g(art);
    F.tCell(wrap, { x, y, r: rT * 0.96, kind: 'cd8', state: 'activated', polarity: 40, emph: 'subject', granules: false });
    keyMark(wrap, ...polar(x, y, rT * 1.25 + kr * 0.4, 40), KEY.away2, kr, 40);
    names.add(wrap, { kind: 'arrival', name: NAMES.arrival[0], gloss: NAMES.arrival[1], fill: T('cd8') });
    its.add(wrap, { a: (s) => one(s, ['pd1', 'both']), xy: (s) => (['pd1', 'both'].includes(s) ? [0, 0] : [vx - x, vy - y]), t: () => 2.0, d: 0.3, dm: 1.2 });
  }
  // the tumour macrophage: PD-L1 on myeloid cells too
  {
    const [mx, my] = P(76, 320);
    const wrap = g(art);
    const tam = F.tam(wrap, { x: mx, y: my, r: 30 * S, emph: 'context' });
    for (const a of [-30, 10, 50]) { const [x, y, n] = tam.edge(a); F.pdl1Pin(wrap, { x, y, ang: n, len: 6.5 * S, r: Math.max(2.6, 3.4 * S) }); }
    names.add(wrap, { kind: 'tam', name: NAMES.tam[0], gloss: NAMES.tam[1], fill: T('tam') });
    out.tam = tam;
  }
  F.caps(labs, ox + 16 * S + 2, oy + 24, 'Tumor', { fill: T('cancer') });
  out.P = P;
  if (labels) labels(labs, { P, out, its });
  return out;
}
const xy = ([x, y]) => ({ x, y });

// ================================================================== loupes (molecular scale)
// Local units for a loupe of r = 200 at 8 px/nm, scaled by u = r / 200 (s = 8u): the same picture at
// every size. The cleft is SYN.gap (18 nm); faces at ±9 nm.
function bands(I, u, s) {
  const th = F.SYN.th * s, R = 200 * u;
  const yT = -F.SYN.gap * s / 2 - th / 2, yB = F.SYN.gap * s / 2 + th / 2;
  return { th, R, yT, yB, yTf: yT + th / 2, yBf: yB - th / 2, yChip: yT - th / 2 - 2.8 * s };
}
const LIFT = 5;         // nm the Treg draws back once its CTLA-4 is capped and lets go of B7
const YANG = 38;        // half-angle of a bivalent drug Y's arms: tips IGW apart
const IGL = 6.22;       // nm, hinge to a Fab tip at k = 0.6 (igg: off + 2 h + gap)
const IGW = 2 * IGL * Math.sin(YANG * F.D2R);
const chipR = (s) => Math.max(7, 1.45 * s);

/** the node loupe: the Treg (left) and the weak match (right) on one dendritic cell. States n0/n1 | n2 */
function nodeLoupe(root, { cx, cy, r, from, layout, its, names, small = false }) {
  const u = r / 200, s = 8 * u;
  const lp = F.loupe(root, { cx, cy, r, from, k: 1, layout });
  lp.labels.classList.add('tb-labels'); lp.labels.style.pointerEvents = 'none';
  const I = lp.inner, R = lp.R;
  const B = bands(I, u, s);
  const split = -10 * u, gap = 6 * u;
  // the dendritic cell, bottom
  el('rect', { x: -R, y: B.yB, width: 2 * R, height: R, fill: F.tone('dc').wash, class: 'fk-ground' }, I);
  F.membrane(I, -R, R, B.yB, B.th, F.membraneTone('dc', 'subject'));
  // the weak match, top right
  el('rect', { x: split + gap, y: -R, width: R - split, height: R + B.yT, fill: F.tone('cd8').wash, class: 'fk-ground' }, I);
  F.membrane(I, split + gap, R, B.yT, B.th, F.membraneTone('cd8', 'subject'));
  // the Treg, top left, in a group that lifts in n2
  const tg = g(I);
  el('rect', { x: -R, y: -R - LIFT * s, width: R + split - gap, height: R + B.yT + LIFT * s, fill: F.tone('treg').wash, class: 'fk-ground' }, tg);
  F.membrane(tg, -R, split - gap, B.yT, B.th, F.membraneTone('treg', 'subject'));
  its.add(tg, { xy: (st) => (st === 'n2' ? [0, -LIFT * s] : [0, 0]), t: () => 0.5, dm: 1.2 });
  const mol = g(I), sig = g(I);
  const pt = {};
  // CTLA-4 pair on the Treg; bound to two B7 (n1); capped by one bivalent drug Y (n2)
  const xa = -150 * u, xb = xa + IGW * s;
  const ctlaG = g(tg, { 'data-hit': 'ctla4' });
  const ca = F.ctla4(ctlaG, { x: xa, y: B.yTf, s, dir: 1, labels: false });
  const cb = F.ctla4(ctlaG, { x: xb, y: B.yTf, s, dir: 1, labels: false });
  names.add(ctlaG, { kind: 'ctla4', name: NAMES.ctla4[0], gloss: NAMES.ctla4[1], fill: T('cd8') });
  const drugG = g(tg, { 'data-hit': 'drugC' });
  const ab = F.igg(drugG, { tip: cb.at.face, s, k: 0.6, fab1: YANG, fab2: -YANG, fc: 180, variant: 'drug', labels: false });
  names.add(drugG, { kind: 'drugC', name: NAMES.drugC[0], gloss: NAMES.drugC[1], fill: ROLE.drug.text });
  its.add(drugG, { a: (st) => one(st, ['n2']), xy: (st) => (st === 'n2' ? [0, 0] : [-30 * u, 40 * u]), t: () => 0.1, d: 0.5, dm: 0.9 });
  pt.ctla4 = ca.at.igv; pt.drug = ab.at.fc; pt.hinge = ab.at.hinge;
  // B7: a under CTLA-4 a, then free in the middle; b under CTLA-4 b, then at CD28
  const xt = 62 * u, xc = 150 * u;
  const b7a = g(mol, { 'data-hit': 'b7' }), b7b = g(mol, { 'data-hit': 'b7' });
  F.b7(b7a, { x: xa, y: B.yBf, s, dir: -1, labels: false });
  F.b7(b7b, { x: xb, y: B.yBf, s, dir: -1, labels: false });
  for (const b of [b7a, b7b]) names.add(b, { kind: 'b7', name: NAMES.b7[0], gloss: NAMES.b7[1], fill: T('dc') });
  its.add(b7a, { xy: (st) => (st === 'n2' ? [split - xa - 4 * u, 0] : [0, 0]), t: () => 0.9, dm: 1.3 });
  its.add(b7b, { xy: (st) => (st === 'n2' ? [xc - xb, 0] : [0, 0]), t: () => 1.0, dm: 1.6 });
  pt.b7 = [xa, B.yBf - 3 * s]; pt.b7free = [split - 4 * u, B.yBf - 3 * s];
  // B7 stripped off: one taken into the Treg in a vesicle
  const vr = (small ? 2.8 : 3.4) * s, vx = (small ? -70 : -52) * u, vy = B.yT - B.th / 2 - vr - (small ? 1.2 : 2.6) * s;
  const vesG = g(tg, { 'data-hit': 'vesicle' });
  el('circle', { cx: vx, cy: vy, r: vr, fill: F.mix(F.tone('treg').wash, INK.paper, 0.5), stroke: F.tone('treg').line, 'stroke-width': 1.3 }, vesG);
  F.b7(vesG, { x: vx, y: vy + 3.1 * s, s: s * 0.7, dir: -1, tm: false, labels: false });
  names.add(vesG, { kind: 'vesicle', name: NAMES.vesicle[0], gloss: NAMES.vesicle[1], fill: T('treg') });
  its.add(vesG, { a: (st) => (st === 'n2' ? 0 : 1), t: () => 0.1 });
  pt.vesicle = [vx + vr * 0.7, vy - vr * 0.7];
  // the weak match: TCR (a loose fit) on MHC I with its tumour peptide, CD28 beside it
  const tcrG = g(mol, { 'data-hit': 'tcr' });
  const tcr = F.tcr(tcrG, { x: xt, y: B.yTf, s, dir: 1, labels: false, lift: 0.35 });
  names.add(tcrG, { kind: 'tcr', name: NAMES.tcr[0], gloss: 'A weak match: its loops fit the peptide loosely.', fill: T('cd8') });
  const mhcG = g(mol, { 'data-hit': 'mhc' });
  F.mhc1(mhcG, { x: xt, y: B.yBf, s, dir: -1, peptide: 'neo', labels: false });
  names.add(mhcG, { kind: 'mhc', name: NAMES.mhc[0], gloss: NAMES.mhc[1], fill: ROLE.self.text });
  F.recognition(sig, { x: xt, y: (B.yTf + B.yBf) / 2 + 0.6 * s, r: 4.4 * s, line: 'cd8', chip: false });
  F.chip(sig, { x: xt, y: B.yChip, r: chipR(s), sign: 1, state: 'on' });
  const cdG = g(mol, { 'data-hit': 'cd28' });
  const c28 = F.cd28(cdG, { x: xc, y: B.yTf, s, dir: 1, labels: false });
  names.add(cdG, { kind: 'cd28', name: NAMES.cd28[0], gloss: NAMES.cd28[1], fill: F.textOn(ROLE.cd28.line) });
  const offC = F.chip(sig, { x: xc, y: B.yChip, r: chipR(s), sign: 1, state: 'off' });
  const onC = F.chip(sig, { x: xc, y: B.yChip, r: chipR(s), sign: 1, state: 'on' });
  its.add(offC, { a: (st) => (st === 'n2' ? 0 : 1), t: () => 2.4 });
  its.add(onC, { a: (st) => one(st, ['n2']), t: () => 2.4 });
  pt.tcr = tcr.at.beta; pt.cd28 = c28.at.igv2; pt.mhc = [xt, B.yBf + 3 * s]; pt.chip = [xc, B.yChip]; pt.chipT = [xt, B.yChip];
  lp.pt = pt; lp.B = B; lp.u = u; lp.s = s; lp.split = split;
  return lp;
}

/** the tumour loupe: a T cell on a cancer cell at the cancer cell's edge. kind 'brake' (terminal cell,
 *  PD-1 on PD-L1) | 'free' (the fresh killer, PD-1 capped beyond the edge) */
function tumourLoupe(root, { cx, cy, r, from, layout, kind, its, names, chipsOn }) {
  const u = r / 200, s = 8 * u;
  const lp = F.loupe(root, { cx, cy, r, from, k: 1, layout });
  lp.labels.classList.add('tb-labels'); lp.labels.style.pointerEvents = 'none';
  const I = lp.inner, R = lp.R;
  const B = bands(I, u, s);
  // the T cell, top
  el('rect', { x: -R, y: -R, width: 2 * R, height: R + B.yT, fill: F.tone('cd8').wash, class: 'fk-ground' }, I);
  F.membrane(I, -R, R, B.yT, B.th, F.membraneTone('cd8', kind === 'brake' ? 'context' : 'subject'));
  // the cancer cell, bottom left: flat, then curving away round its edge
  const xk = -6 * u, ra = 120 * u, acx = xk, acy = B.yB + ra;
  const wash = `M${F.fx(-R)},${F.fx(B.yB)}L${F.fx(xk)},${F.fx(B.yB)}A${F.fx(ra)},${F.fx(ra)} 0 0 1 ${F.fx(xk + ra)},${F.fx(acy)}L${F.fx(xk + ra)},${F.fx(R + 4)}L${F.fx(-R)},${F.fx(R + 4)}Z`;
  el('path', { d: wash, fill: F.tone('cancer').wash, class: 'fk-ground' }, I);
  const mt = F.membraneTone('cancer', 'subject');
  F.membrane(I, -R, xk, B.yB, B.th, mt);
  arcMembrane(I, acx, acy, ra, -90, 0, B.th, mt);
  const mol = g(I), sig = g(I);
  const pt = {};
  const xt = -86 * u, xs = [-150 * u, -26 * u], xp = [64 * u, 64 * u + IGW * s];
  const tcrG = g(mol, { 'data-hit': 'tcr' });
  const tcr = F.tcr(tcrG, { x: xt, y: B.yTf, s, dir: 1, labels: false });
  names.add(tcrG, { kind: 'tcr', name: NAMES.tcr[0], gloss: NAMES.tcr[1], fill: T('cd8') });
  const mhcG = g(mol, { 'data-hit': 'mhc' });
  F.mhc1(mhcG, { x: xt, y: B.yBf, s, dir: -1, peptide: 'neo', labels: false });
  names.add(mhcG, { kind: 'mhc', name: NAMES.mhc[0], gloss: NAMES.mhc[1], fill: ROLE.self.text });
  F.recognition(sig, { x: xt, y: (B.yTf + B.yBf) / 2 + 0.6 * s, r: 4.4 * s, line: 'cd8', chip: false });
  F.chip(sig, { x: xt, y: B.yChip, r: chipR(s), sign: 1, state: 'on' });
  pt.tcr = tcr.at.beta; pt.mhc = [xt, B.yBf + 3 * s];
  const pdlG = g(mol, { 'data-hit': 'pdl1' });
  xs.forEach((x) => F.pdl1(pdlG, { x, y: B.yBf, s, dir: -1, labels: false }));
  names.add(pdlG, { kind: 'pdl1', name: NAMES.pdl1[0], gloss: NAMES.pdl1[1], fill: ROLE.pdl1.text });
  pt.pdl1 = [xs[1], B.yBf - 2.6 * s];
  const pd1G = g(mol, { 'data-hit': 'pd1' });
  names.add(pd1G, { kind: 'pd1', name: NAMES.pd1[0], gloss: NAMES.pd1[1], fill: T('cd8') });
  if (kind === 'brake') {
    // PD-1 on PD-L1 in the contact, a "−" above each; more PD-1, unbound, beyond the edge
    xs.forEach((x) => F.pd1(pd1G, { x, y: B.yTf, s, dir: 1, labels: false }));
    xp.forEach((x) => F.pd1(pd1G, { x, y: B.yTf, s, dir: 1, labels: false }));
    const chips = g(sig);
    xs.forEach((x) => F.chip(chips, { x, y: B.yChip, r: chipR(s), sign: -1, state: 'on' }));
    if (chipsOn) its.add(chips, { a: (st) => (st === 't0' ? 0 : 1), t: () => 0.6 });
    pt.pd1 = [xs[1] + 1.25 * s, B.yTf + 7 * s];
  } else {
    // PD-1 capped beyond the edge: one drug Y bridges two PD-1, its Fc away from the T cell; no "−"
    const p0 = F.pd1(pd1G, { x: xp[0], y: B.yTf, s, dir: 1, labels: false });
    const p1 = F.pd1(pd1G, { x: xp[1], y: B.yTf, s, dir: 1, labels: false });
    const drugG = g(mol, { 'data-hit': 'drugP' });
    const ab = F.igg(drugG, { tip: p1.at.face, s, k: 0.6, fab1: YANG, fab2: -YANG, fc: 180, variant: 'drug', labels: false });
    names.add(drugG, { kind: 'drugP', name: NAMES.drugP[0], gloss: NAMES.drugP[1], fill: ROLE.drug.text });
    xp.forEach((x) => F.chip(sig, { x, y: B.yChip, r: chipR(s), sign: -1, state: 'off' }));
    pt.pd1 = [xp[0] - 1.25 * s, p0.at.igv[1]]; pt.drug = ab.at.fc; pt.hinge = ab.at.hinge; pt.chip = [xp[1], B.yChip];
  }
  lp.pt = pt; lp.B = B; lp.u = u; lp.s = s;
  return lp;
}

// ================================================================== readouts
function nodeCount(p, { x, y, its, wide = true }) {
  const grp = g(p);
  F.caps(grp, x, y, 'Leaving the node', { fill: INK.type2 });
  for (const st of ['n1', 'n2']) {
    const v = g(grp);
    const L = LEAVING[st];
    const cells = L.reduce((a, [, n]) => a + n, 0);
    const ny = y + 44;
    F.text(v, x, ny, String(L.length), 'fk-read', { fill: T('cd8') });
    const tx = x + 32;
    F.text(v, tx, ny - 18, L.length === 1 ? 'clone,' : 'clones,', 'fk-name', { fill: INK.type });
    F.text(v, tx, ny - 1, `${cells} T cells`, 'fk-gloss', { fill: INK.type2 });
    let kx = wide ? tx + 96 : x + 9;
    const ky = wide ? ny - 13 : ny + 26;
    for (const [k, n] of L) {
      for (let i = 0; i < n; i++) { keyMark(v, kx, ky, KEY[k], 7.5); kx += 21; }
      if (k === 'self') F.text(v, kx + 2, ky + 5, 'self-reactive', 'fk-gloss', { fill: INK.type2 });
      kx += 9;
    }
    its.add(v, { a: (s) => one(s, [st]), t: (s) => (s === 'n1' ? 1.6 : 3.2) });
  }
  its.add(grp, { a: (s) => (s === 'n0' ? 0 : 1), t: () => 1.2 });
  return grp;
}
function tumourCount(p, { x, y, its, wide = true }) {
  const grp = g(p);
  F.caps(grp, x, y, 'Cancer cells', { fill: INK.type2 });
  const ny = y + 44;
  for (const n of [0, 1, 2, 3]) {
    const v = g(grp);
    F.text(v, x, ny, `${n} of 6`, 'fk-read', { fill: T('cancer') });
    F.text(v, x + 116, ny - 1, 'killed', 'fk-name', { fill: INK.type });
    its.add(v, { a: (s) => (KILLED[s] === n && s !== 't0' ? 1 : 0), t: () => 3.1 });
  }
  const mx = wide ? x + 186 : x + 12, my = wide ? ny - 13 : ny + 28;
  for (let i = 0; i < 6; i++) {
    const cx = mx + i * 28;
    const live = g(grp), dead = g(grp);
    F.cancerCell(live, { x: cx, y: my, r: 11, seed: 3 + i, emph: 'subject' });
    F.cancerCell(dead, { x: cx, y: my, r: 11, seed: 3 + i, state: 'apoptotic', emph: 'subject' });
    its.add(live, { a: (s) => (KILLED[s] > i ? 0 : 1), t: () => 3.1 });
    its.add(dead, { a: (s) => (KILLED[s] > i && s !== 't0' ? 1 : 0), t: () => 3.1 });
  }
  its.add(grp, { a: (s) => (s === 't0' ? 0 : 1), t: () => 1.6 });
  return grp;
}

// ================================================================== the route map
function routeMap(p, { x, y, w, focus, compact = false }) {
  const grp = g(p);
  const lx = x + 34, tx = x + w - 34, vx = (lx + tx) / 2;
  const on = (k) => focus === k;
  nodeIcon(grp, { x: lx, y, rx: 30, ry: 21, on: on('node') });
  F.vessel(grp, { x: vx, y, rx: 19, ry: 14, wall: 5, rbc: 2, emph: 'context' });
  const tw = F.tone('cancer', on('tumor') ? 'context' : 'faint');
  el('ellipse', { cx: tx, cy: y, rx: 30, ry: 21, fill: tw.wash, stroke: tw.line, 'stroke-width': 1.2 }, grp);
  for (const [dx, dy] of [[-10, -5], [9, -7], [0, 9]]) F.cancerCell(grp, { x: tx + dx, y: y + dy, r: 7, seed: 4 + dx, emph: on('tumor') ? 'context' : 'faint' });
  F.arrow(grp, [[lx + 36, y], [vx - 25, y]], { color: INK.lead, w: 1.2, head: 6 });
  F.arrow(grp, [[vx + 25, y], [tx - 36, y]], { color: INK.lead, w: 1.2, head: 6 });
  const cy = y + 40;
  F.caps(grp, compact ? x + 4 : lx, cy, 'Lymph node', { fill: on('node') ? T('lymph') : INK.type3, anchor: compact ? 'start' : 'middle' });
  F.caps(grp, vx, cy, 'Blood', { fill: INK.type3, anchor: 'middle' });
  F.caps(grp, compact ? x + w - 4 : tx, cy, 'Tumor', { fill: on('tumor') ? T('cancer') : INK.type3, anchor: compact ? 'end' : 'middle' });
  return grp;
}

// ================================================================== mount
export default async function mount(fig, ctx) {
  injectCSS();
  const { gsap } = ctx;
  const drugs = { ctla4: true, pd1: true };
  let tab = 'tumor';
  let E = null;
  let stepper = null;
  let stepIdx = 0;

  ctx.tag('Not to scale');
  ctx.tag('Illustrative');
  const names = F.namer(ctx, { onChange: (rec) => E?.root.querySelectorAll('.tb-labels').forEach((n) => n.classList.toggle('is-off', !!rec)) });

  await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'Figure 8.2: where each checkpoint drug acts' },
    draw: (root, L) => { E = draw(root, L); },
    onLayout: () => { names.hide(); stepper?.rebuild(); names.sync(); },
  });

  // ---------------------------------------------------------------- draw (once per layout)
  function draw(root, L) {
    const G = geom(L.name);
    const e = { root, L, G, groups: {} };
    // the three compositions, cross-faded by the steps
    const fNode = g(root), fTum = g(root), halves = g(root);
    e.groups = { fNode, fTum, halves };
    // ---- steps 1–2: the lymph node
    e.nodeF = items();
    {
      const nd = nodeScene(fNode, { ...G.focus.scene, labels: G.focus.nodeLabels, names, its: e.nodeF, wideSrc: G.focus.wideSrc });
      const lp = nodeLoupe(fNode, { ...G.focus.loupe, from: nd.src, layout: L.name, its: e.nodeF, names, small: L.name !== 'desktop' });
      G.focus.nodeLoupeLabels?.(lp, e.nodeF);
      nodeCount(fNode, { ...G.focus.count, its: e.nodeF, wide: G.focus.countWide });
      routeMap(fNode, { ...G.focus.route, focus: 'node', compact: L.name === 'compact' });
    }
    // ---- steps 3–4: the tumour
    e.tumF = items();
    {
      const tu = tumourScene(fTum, { ...G.focus.scene, labels: G.focus.tumourLabels, names, its: e.tumF });
      const t1 = tu.cells.T2;
      const lpB = tumourLoupe(fTum, { ...G.focus.loupe, from: { x: t1.contact[0], y: t1.contact[1], r: 24 * G.focus.scene.S + 6 }, layout: L.name, kind: 'brake', its: e.tumF, names, chipsOn: true });
      const fr = tu.cells.fresh;
      const lpF = tumourLoupe(fTum, { ...G.focus.loupe, from: { x: fr.contact[0], y: fr.contact[1], r: 24 * G.focus.scene.S + 6 }, layout: L.name, kind: 'free', its: e.tumF, names });
      e.tumF.add(lpB.grp, { a: (s) => (['pd1', 'both'].includes(s) ? 0 : 1), t: () => 0.2, d: 0.6 });
      e.tumF.add(lpF.grp, { a: (s) => one(s, ['pd1', 'both']), t: () => 0.5, d: 0.7 });
      G.focus.tumourLoupeLabels?.(lpB, lpF, e.tumF);
      tumourCount(fTum, { ...G.focus.count, its: e.tumF, wide: G.focus.countWide });
      routeMap(fTum, { ...G.focus.route, focus: 'tumor', compact: L.name === 'compact' });
    }
    // ---- step 5: both, for the switches
    e.nodeH = items(); e.tumH = items(); e.halfCols = {};
    {
      const H = G.halves;
      const colN = g(halves), colT = g(halves);
      e.halfCols = { node: colN, tumor: colT };
      const nd = nodeScene(colN, { ...H.node.scene, labels: null, names, its: e.nodeH, wideSrc: H.wideSrc });
      nodeLoupe(colN, { ...H.node.loupe, from: nd.src, layout: L.name, its: e.nodeH, names, small: true });
      const tu = tumourScene(colT, { ...H.tumor.scene, labels: null, names, its: e.tumH });
      const t2 = tu.cells.T2, fr = tu.cells.fresh;
      const lpB = tumourLoupe(colT, { ...H.tumor.loupe, from: { x: t2.contact[0], y: t2.contact[1], r: 24 * H.tumor.scene.S + 5 }, layout: L.name, kind: 'brake', its: e.tumH, names, chipsOn: true });
      const lpF = tumourLoupe(colT, { ...H.tumor.loupe, from: { x: fr.contact[0], y: fr.contact[1], r: 24 * H.tumor.scene.S + 5 }, layout: L.name, kind: 'free', its: e.tumH, names });
      e.tumH.add(lpB.grp, { a: (s) => (['pd1', 'both'].includes(s) ? 0 : 1), t: () => 0.2, d: 0.6 });
      e.tumH.add(lpF.grp, { a: (s) => one(s, ['pd1', 'both']), t: () => 0.5, d: 0.7 });
      // loupe captions: the switch, and what it does there
      // (they name the switch, so they follow it, not the scene)
      const capN = H.node.cap, capT = H.tumor.cap;
      e.caps = { ctla4: {}, pd1: {} };
      for (const on of [false, true]) {
        const c = g(colN);
        F.caps(c, capN.x, capN.y, `Anti-CTLA-4 ${on ? 'on' : 'off'}`, { fill: on ? ROLE.drug.text : INK.type3, anchor: 'middle' });
        F.text(c, capN.x, capN.y2, on ? 'CD28 can bind B7: second signal' : 'CTLA-4 holds the B7', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
        e.caps.ctla4[on] = c;
        const t = g(colT);
        F.caps(t, capT.x, capT.y, `Anti-PD-1 / PD-L1 ${on ? 'on' : 'off'}`, { fill: on ? ROLE.drug.text : INK.type3, anchor: 'middle' });
        F.text(t, capT.x, capT.y2, on ? 'PD-1 can’t bind PD-L1: no brake signal' : 'PD-L1 binds PD-1: brake signal', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
        e.caps.pd1[on] = t;
      }
      nodeCount(colN, { ...H.node.count, its: e.nodeH, wide: H.countWide });
      tumourCount(colT, { ...H.tumor.count, its: e.tumH, wide: H.countWide });
      // the self-reactive clone: where the combination's cost shows
      e.selfLines = {};
      const SELF = {
        none: 'No self-reactive clone leaves.',
        pd1: 'No new self-reactive clone; PD-1 released in tissue too.',
        ctla4: 'A self-reactive clone leaves; PD-1 still brakes it in tissue.',
        both: 'A self-reactive clone leaves, with no PD-1 brake in tissue.',
      };
      for (const [k, str] of Object.entries(SELF)) {
        const t = F.lines(colN, H.node.self.x, H.node.self.y, F.wrap(str, H.node.self.chars), 'fk-gloss', { fill: INK.type2 });
        e.selfLines[k] = t;
      }
      // the tier bars: words, not numbers
      // one bar per setting, cross-faded (a bar's set() is not a tween)
      // compact: both bars sit under either tab (gain and cost together), so they belong to neither column
      e.bars = { risk: {}, attack: {} };
      const barN = H.barsShared ? halves : colN, barT = H.barsShared ? halves : colT;
      for (const c of ['none', 'ctla4', 'pd1', 'both']) {
        e.bars.risk[c] = F.bar(barN, { ...H.node.bar, h: 14, zones: RISK, level: LEVEL.risk[c], role: 'brake', title: 'Risk to healthy tissue' }).grp;
        e.bars.attack[c] = F.bar(barT, { ...H.tumor.bar, h: 14, zones: ATTACK, level: LEVEL.attack[c], role: 'go', title: 'Attack on the tumor' }).grp;
      }
      for (const nt of [H.note].flat()) F.note(nt.in === 'node' ? colN : nt.in === 'tumor' ? colT : halves, nt.x, nt.y, 'Illustrative, not measured', { anchor: 'end' });
      if (H.divider) el('line', { ...H.divider, stroke: INK.frame, 'stroke-width': 1 }, halves);
    }
    relabel(root);
    return e;
  }

  // ---------------------------------------------------------------- states
  const show = (els, v) => { for (const n of [els].flat()) if (n) gsap.set(n, { autoAlpha: v }); };
  function reset() {
    if (!E) return;
    show(E.groups.fNode, 1);
    show([E.groups.fTum, E.groups.halves], 0);
    setState(gsap, E.nodeF, 'n0');
    setState(gsap, E.tumF, 't0');
    setState(gsap, E.nodeH, 'n0');
    setState(gsap, E.tumH, 't0');
    for (const [k, t] of Object.entries(E.selfLines)) show(t, k === 'none' ? 1 : 0);
    for (const d of ['ctla4', 'pd1']) for (const c of Object.values(E.caps[d])) show(c, 0);
    for (const k of ['risk', 'attack']) for (const [c, b] of Object.entries(E.bars[k])) show(b, c === 'none' ? 1 : 0);
    applyTab();
  }
  function enterStep(tl, i) {
    if (i === 0) { goState(tl, E.nodeF, 'n1', 0.3); return; }
    if (i === 1) { goState(tl, E.nodeF, 'n2', 0.2); return; }
    if (i === 2) {
      F.fade(tl, E.groups.fNode, 0, 0, 0.5);
      F.fade(tl, E.groups.fTum, 1, 0.3, 0.6);
      goState(tl, E.tumF, 't3', 0.9);
      return;
    }
    if (i === 3) { goState(tl, E.tumF, 'pd1', 0.2); return; }
    // step 5: both places, replayed for the switches
    const c = comboOf(drugs);
    F.fade(tl, E.groups.fTum, 0, 0, 0.5);
    F.fade(tl, E.groups.halves, 1, 0.3, 0.6);
    const k = 0.7;
    for (const d of ['ctla4', 'pd1']) for (const on of [false, true]) F.fade(tl, E.caps[d][on], on === drugs[d] ? 1 : 0, 0.6);
    goState(tl, E.nodeH, 'n1', 0.8, k);
    if (drugs.ctla4) goState(tl, E.nodeH, 'n2', 0.8 + 2.4 * k, k);
    goState(tl, E.tumH, 't3', 0.8, k);
    const t1 = 0.8 + 2.4 * k;
    goState(tl, E.tumH, c === 'none' ? 'none' : c, t1, k);
    const tEnd = t1 + 3.2 * k;
    for (const [kk, t] of Object.entries(E.selfLines)) F.fade(tl, t, kk === c ? 1 : 0, tEnd - 0.3);
    for (const kind of ['risk', 'attack']) for (const [cc, b] of Object.entries(E.bars[kind])) F.fade(tl, b, cc === c ? 1 : 0, tEnd, 0.6);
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
    const c = E.L.name === 'compact';
    show(E.halfCols.node, c && tab !== 'node' ? 0 : 1);
    show(E.halfCols.tumor, c && tab !== 'tumor' ? 0 : 1);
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
    const m = stepper.timeline;
    const a = m.labels['s4:start'], b = m.labels.s4;
    if (a == null || b == null) { names.sync(); return; }
    m.seek(a, true);
    replayTw = gsap.to(m, { time: b, duration: b - a, ease: 'none', onComplete: () => { replayTw = null; names.sync(); } });
  }
  ctx.ui.toggle({ label: 'Anti-CTLA-4', checked: true, parent: free, onChange: (on) => { drugs.ctla4 = on; replay(); } });
  ctx.ui.toggle({ label: 'Anti-PD-1 / PD-L1', checked: true, parent: free, onChange: (on) => { drugs.pd1 = on; replay(); } });

  stepper = ctx.ui.stepper({
    steps: Array.from({ length: 5 }, (_, i) => ({ enter: (tl) => enterStep(tl, i) })),
    reset,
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
  ctx.onResize(() => { tabs.hidden = !(stepIdx === 4 && E?.L.name === 'compact'); });

  return { destroy() { replayTw?.kill(); names.hide(); } };
}

// The kit numbers labels with one page-wide counter, so their ids depend on which figure mounts
// first; renumber them under this root, in document order (each label keeps its leaders' owner id).
function relabel(root) {
  const map = new Map();
  for (const n of root.querySelectorAll('[data-fk-label]')) {
    const old = n.getAttribute('data-fk-label');
    if (!map.has(old)) map.set(old, `${ID}-l${map.size + 1}`);
    n.setAttribute('data-fk-label', map.get(old));
  }
}

// ================================================================== geometry per layout
function geom(name) {
  if (name === 'desktop') {
    return {
      focus: {
        scene: { ox: 24, oy: 24, S: 0.94 }, countWide: true,
        loupe: { cx: 800, cy: 264, r: 196 },
        count: { x: 24, y: 584 },
        route: { x: 24, y: 676, w: 1104 },
        nodeLabels: nodeLabelsFull, tumourLabels: tumourLabelsFull,
        nodeLoupeLabels: nodeLoupeLabelsDesk, tumourLoupeLabels: tumourLoupeLabelsDesk,
      },
      halves: {
        countWide: true,
        node: { scene: { ox: 24, oy: 24, S: 0.66 }, loupe: { cx: 460, cy: 178, r: 100 }, cap: { x: 470, y: 304, y2: 322 }, count: { x: 24, y: 432 }, self: { x: 24, y: 514, chars: 70 }, bar: { x: 24, y: 598, w: 520 } },
        tumor: { scene: { ox: 600, oy: 24, S: 0.66 }, loupe: { cx: 1028, cy: 178, r: 100 }, cap: { x: 1028, y: 304, y2: 322 }, count: { x: 600, y: 432 }, bar: { x: 600, y: 598, w: 528 } },
        note: { x: 1128, y: 700 },
        divider: { x1: 576, y1: 420, x2: 576, y2: 690 },
      },
    };
  }
  if (name === 'tablet') {
    // the scene left, its loupe beside it; step 5: two columns, each loupe above its scene
    return {
      focus: {
        scene: { ox: 12, oy: 12, S: 0.72 }, countWide: false,
        loupe: { cx: 490, cy: 196, r: 102 },
        count: { x: 24, y: 456 },
        route: { x: 12, y: 640, w: 576 },
        nodeLabels: nodeLabelsShort, tumourLabels: tumourLabelsShort,
        nodeLoupeLabels: (lp, its) => nodeLoupeLabelsBelow(lp, its), tumourLoupeLabels: (a, b, its) => tumourLoupeLabelsBelow(a, b, its),
      },
      halves: {
        countWide: false, wideSrc: true,
        node: { scene: { ox: 12, oy: 206, S: 0.5 }, loupe: { cx: 142, cy: 108, r: 90 }, cap: { x: 142, y: 512, y2: 530 }, count: { x: 12, y: 562 }, self: { x: 12, y: 658, chars: 36 }, bar: { x: 12, y: 716, w: 270 } },
        tumor: { scene: { ox: 318, oy: 206, S: 0.5 }, loupe: { cx: 440, cy: 118, r: 88 }, cap: { x: 448, y: 512, y2: 530 }, count: { x: 318, y: 562 }, bar: { x: 318, y: 716, w: 270 } },
        note: { x: 588, y: 672, in: 'tumor' },
        divider: { x1: 300, y1: 548, x2: 300, y2: 752 },
      },
    };
  }
  // compact: the loupe above its scene (the cone stays short), labels inside the loupe's lower band
  return {
    focus: {
      scene: { ox: 4, oy: 334, S: 0.6 }, countWide: false, wideSrc: true,
      loupe: { cx: 164, cy: 180, r: 144 },
      count: { x: 8, y: 750 },
      route: { x: 4, y: 922, w: 320 },
      nodeLabels: nodeLabelsCompact, tumourLabels: tumourLabelsCompact,
      nodeLoupeLabels: nodeLoupeLabelsInside, tumourLoupeLabels: tumourLoupeLabelsInside,
    },
    halves: {
      countWide: false, wideSrc: true,
      node: { scene: { ox: 18, oy: 304, S: 0.56 }, loupe: { cx: 164, cy: 168, r: 128 }, cap: { x: 164, y: 640, y2: 658 }, count: { x: 8, y: 688 }, self: { x: 8, y: 794, chars: 42 }, bar: { x: 8, y: 848, w: 312 } },
      tumor: { scene: { ox: 18, oy: 304, S: 0.56 }, loupe: { cx: 164, cy: 168, r: 128 }, cap: { x: 164, y: 640, y2: 658 }, count: { x: 8, y: 688 }, bar: { x: 8, y: 940, w: 312 } },
      barsShared: true,
      note: [{ x: 324, y: 924 }],
    },
  };
}

// ---------------------------------------------------------------- scene labels
// Each is (labs, { P, out, its }) and draws its labels in scene units; state variants fade.
function variants(labs, its, list) {
  for (const [states, o, t = 0.8] of list) {
    const lb = F.label(labs, o);
    its.add(lb.grp, { a: (s) => one(s, states), t: () => t, d: 0.4 });
  }
}
function nodeLabelsFull(labs, { P, out, its }) {
  const c = out.cells;
  const rim = (cell, a, d = 3) => cell.edge(a, d).slice(0, 2);
  const tr = c.treg, wk = c.weak.naive.cell, wa = c.weak.act.cell, sn = c.strong.naive.cell, sa = c.strong.act.cell, sf = c.self.naive.cell, sfa = c.self.act.cell;
  variants(labs, its, [
    [['n0', 'n1'], { ...xy(P(18, 92)), name: 'regulatory T cell', gloss: ['its CTLA-4 holds B7'], fill: T('treg'), to: rim(tr, -150) }, 0.2],
    [['n2'], { ...xy(P(18, 92)), name: 'regulatory T cell', gloss: ['CTLA-4 capped by the drug'], fill: T('treg'), to: rim(tr, -150) }, 0.2],
    [['n0', 'n1'], { ...xy(P(318, 64)), name: 'weak match', gloss: ['no B7 free: stays off'], fill: T('cd8'), to: rim(wk, -84) }, 1.6],
    [['n2'], { ...xy(P(318, 64)), name: 'weak match', gloss: ['B7 freed: activated'], fill: T('cd8'), to: rim(wa, -84) }, 1.6],
    [['n0'], { ...xy(P(370, 384)), name: 'strong match', gloss: ['fits a tumor peptide'], fill: T('cd8'), to: rim(sn, 40) }, 0.5],
    [['n1', 'n2'], { ...xy(P(370, 384)), name: 'strong match', gloss: ['activated: it divides'], fill: T('cd8'), to: rim(sa, 40) }, 0.5],
    [['n0', 'n1'], { ...xy(P(18, 492)), name: 'self-reactive', gloss: ['a weak match to', 'a self peptide: off'], fill: T('cd8'), to: rim(sf, 160) }, 2.0],
    [['n2'], { ...xy(P(18, 492)), name: 'self-reactive', gloss: ['activated too:', 'a risk to healthy tissue'], fill: T('cd8'), to: rim(sfa, 160) }, 2.0],
    [['n0', 'n1', 'n2'], { ...xy(P(18, 268)), name: 'no match', gloss: ['stays off'], fill: T('cd8'), to: null }],
  ]);
}
function nodeLabelsShort(labs, { P, out, its }) {
  const c = out.cells;
  const rim = (cell, a, d = 3) => cell.edge(a, d).slice(0, 2);
  variants(labs, its, [
    [['n0', 'n1', 'n2'], { ...xy(P(14, 104)), name: 'Treg', fill: T('treg'), to: rim(c.treg, -160) }],
    [['n0', 'n1'], { ...xy(P(330, 74)), name: 'weak match', gloss: ['off'], fill: T('cd8'), to: rim(c.weak.naive.cell, -60) }, 1.6],
    [['n2'], { ...xy(P(330, 74)), name: 'weak match', gloss: ['activated'], fill: T('cd8'), to: rim(c.weak.act.cell, -60) }, 1.6],
    [['n0', 'n1', 'n2'], { ...xy(P(376, 392)), name: 'strong match', fill: T('cd8'), to: rim(c.strong.naive.cell, 40) }],
    [['n0', 'n1'], { ...xy(P(14, 520)), name: 'self-reactive', gloss: ['off'], fill: T('cd8'), to: rim(c.self.naive.cell, 150) }, 2.0],
    [['n2'], { ...xy(P(14, 520)), name: 'self-reactive', gloss: ['activated: a risk'], fill: T('cd8'), to: rim(c.self.act.cell, 150) }, 2.0],
  ]);
}
// compact: the cone comes down from the loupe above onto the Treg and the weak match, which the loupe
// names; the scene names the rest
function nodeLabelsCompact(labs, { P, out, its }) {
  const c = out.cells;
  const rim = (cell, a, d = 3) => cell.edge(a, d).slice(0, 2);
  variants(labs, its, [
    [['n0', 'n1', 'n2'], { ...xy(P(376, 404)), name: 'strong', fill: T('cd8'), to: rim(c.strong.naive.cell, 40) }],
    [['n0', 'n1'], { ...xy(P(8, 532)), name: 'self-reactive', gloss: ['off'], fill: T('cd8'), to: rim(c.self.naive.cell, 150) }, 2.0],
    [['n2'], { ...xy(P(8, 532)), name: 'self-reactive', gloss: ['on: a risk'], fill: T('cd8'), to: rim(c.self.act.cell, 150) }, 2.0],
  ]);
}
function tumourLabelsShort(labs, { P, out, its }) {
  const c = out.cells;
  variants(labs, its, [
    [['t0', 't3', 'none', 'ctla4', 'pd1', 'both'], { ...xy(P(14, 180)), name: 'vessel', fill: T('endothelium'), to: null }],
    [['t0', 't3', 'none', 'ctla4', 'pd1', 'both'], { ...xy(P(456, 352)), name: 'stem-like', fill: T('cd8'), to: c.stem.edge(120, 3).slice(0, 2) }],
    [['t0', 't3', 'none', 'ctla4', 'pd1', 'both'], { ...xy(P(14, 552)), name: 'terminal', fill: T('cd8'), to: c.T1.t.edge(230, 3).slice(0, 2) }],
  ]);
}
function tumourLabelsCompact(labs, { P, out, its }) {
  const c = out.cells;
  variants(labs, its, [
    [['t0', 't3', 'none', 'ctla4', 'pd1', 'both'], { ...xy(P(14, 180)), name: 'vessel', fill: T('endothelium'), to: null }],
    [['t0', 't3', 'none', 'ctla4', 'pd1', 'both'], { ...xy(P(504, 360)), anchor: 'end', name: 'stem-like', fill: T('cd8'), to: c.stem.edge(100, 3).slice(0, 2) }],
    [['t0', 't3', 'none', 'ctla4', 'pd1', 'both'], { ...xy(P(14, 552)), name: 'terminal', fill: T('cd8'), to: c.T1.t.edge(230, 3).slice(0, 2) }],
  ]);
}

function tumourLabelsFull(labs, { P, out, its }) {
  const c = out.cells;
  variants(labs, its, [
    [['t0', 't3', 'none'], { ...xy(P(14, 172)), name: 'blood vessel', gloss: ['where T cells enter'], fill: T('endothelium'), to: null }, 0.3],
    [['pd1', 'ctla4', 'both'], { ...xy(P(14, 172)), name: 'blood vessel', gloss: ['new clones arrive'], fill: T('endothelium'), to: null }, 1.0],
    [['t0', 't3', 'none', 'ctla4'], { ...xy(P(452, 350)), name: 'stem-like', gloss: ['TCF1 on: a reserve'], fill: T('cd8'), to: c.stem.edge(120, 3).slice(0, 2) }, 0.3],
    [['pd1', 'both'], { ...xy(P(452, 350)), name: 'stem-like', gloss: ['makes a fresh killer'], fill: T('cd8'), to: c.stem.edge(120, 3).slice(0, 2) }, 1.0],
    [['t0', 't3', 'none', 'ctla4'], { ...xy(P(14, 540)), name: 'terminal (TCF1 lost)', gloss: ['braked by PD-L1'], fill: T('cd8'), to: c.T1.t.edge(230, 3).slice(0, 2) }, 0.6],
    [['pd1', 'both'], { ...xy(P(14, 540)), name: 'terminal (TCF1 lost)', gloss: ['barely changes'], fill: T('cd8'), to: c.T1.t.edge(230, 3).slice(0, 2) }, 1.4],
    [['t0', 't3', 'none', 'ctla4', 'pd1', 'both'], { ...xy(P(14, 384)), name: 'macrophage', gloss: ['PD-L1 too'], fill: T('tam'), to: null }],
  ]);
}

// ---------------------------------------------------------------- loupe labels
// Desktop loupe labels sit above, right of and below the loupe, never on the cone's side: a leader
// enters the window right of the tangent points, so it crosses no cone line.
function nodeLoupeLabelsDesk(lp, its) {
  const P = lp.pt, la = lp.labels, u = lp.u, s = lp.s;
  const m = (q) => lp.map(q[0], q[1]);
  const [cx, cy] = lp.map(0, 0), r = lp.R;
  F.caps(la, ...m([-112 * u, -140 * u]), 'Treg', { fill: T('treg'), anchor: 'middle' });
  F.caps(la, ...m([80 * u, -146 * u]), 'Weak match', { fill: T('cd8'), anchor: 'middle' });
  F.caps(la, ...m([92 * u, 150 * u]), 'Dendritic cell', { fill: T('dc'), anchor: 'middle' });
  const add = (states, o, t = 0.6) => { const lb = F.label(la, o); its.add(lb.grp, { a: (st) => one(st, states), t: () => t, d: 0.4 }); };
  const below = cy + r + 26, right = cx + r + 10;
  add(['n0', 'n1'], { x: cx + 6, y: below, name: 'CTLA-4', gloss: ['holds both B7, more tightly', 'than CD28 would'], fill: T('cd8'), to: m(P.ctla4) }, 0.1);
  add(['n2'], { x: cx + 6, y: below, name: 'anti-CTLA-4', gloss: ['the drug covers CTLA-4:', 'the Treg lets go of B7'], fill: ROLE.drug.text, to: m([P.drug[0], P.drug[1] - LIFT * s]) }, 0.6);
  add(['n0', 'n1'], { x: cx - 20, y: cy - r - 30, name: 'B7 stripped off', gloss: ['taken into the Treg'], fill: T('treg'), to: m(P.vesicle) }, 0.1);
  add(['n0', 'n1'], { x: right, y: cy - 22, name: 'CD28', gloss: ['no B7 for it:', 'no +'], fill: F.textOn(ROLE.cd28.line), to: m([P.cd28[0] + 1.2 * s, P.cd28[1]]) }, 0.1);
  add(['n2'], { x: right, y: cy - 22, name: 'CD28', gloss: ['meets the', 'freed B7: +'], fill: F.textOn(ROLE.cd28.line), to: m([P.cd28[0] + 1.2 * s, P.cd28[1]]) }, 2.4);
}
function tumourLoupeLabelsDesk(lpB, lpF, its) {
  for (const [lp, kind] of [[lpB, 'brake'], [lpF, 'free']]) {
    const u = lp.u, s = lp.s, P = lp.pt, la = lp.labels;
    const m = (q) => lp.map(q[0], q[1]);
    const [cx, cy] = lp.map(0, 0), r = lp.R;
    F.caps(la, ...m([62 * u, -150 * u]), kind === 'brake' ? 'Terminal T cell' : 'Fresh killer T cell', { fill: T('cd8'), anchor: 'middle' });
    F.caps(la, ...m([-104 * u, 150 * u]), 'Cancer cell', { fill: T('cancer'), anchor: 'middle' });
    const below = cy + r + 26, right = cx + r + 10;
    const tcrAt = m([P.tcr[0] + 0.6 * s, P.tcr[1] - 2 * s]);
    if (kind === 'brake') {
      F.label(la, { x: cx - 26, y: cy - r - 30, name: 'T-cell receptor', gloss: ['still recognizes: +'], fill: T('cd8'), to: tcrAt, from: [cx - 4, cy - r - 4] });
      F.label(la, { x: cx + 6, y: below, name: 'PD-1 on PD-L1', gloss: ['a brake signal: −'], fill: T('cd8'), to: m(P.pd1) });
    } else {
      F.label(la, { x: cx - 26, y: cy - r - 30, name: 'T-cell receptor', gloss: ['its + gets through'], fill: T('cd8'), to: tcrAt, from: [cx - 4, cy - r - 4] });
      F.label(la, { x: cx + 6, y: below, name: 'PD-L1', gloss: ['nothing to bind'], fill: ROLE.pdl1.text, to: m(P.pdl1) });
      F.label(la, { x: right, y: cy + 40, name: 'anti-PD-1', gloss: ['covers PD-1,', 'outside the', 'contact'], fill: ROLE.drug.text, to: m([P.drug[0] + 1.4 * s, P.drug[1]]) });
    }
  }
}
// the Treg and weak-match names either side of the split, near the window's top
function smallCaps(lp) {
  const r = lp.R, cy = -0.74 * r;
  const [sx] = lp.map(lp.split, 0), [, y] = lp.map(0, cy);
  F.caps(lp.labels, sx - 8, y, 'Treg', { fill: T('treg'), anchor: 'end' });
  F.caps(lp.labels, sx + 8, y, r >= 130 ? 'Weak match' : 'Weak', { fill: T('cd8') });
}
// tablet: labels under the loupe; a leader to the cone's side goes in by a point right of the
// tangents, so it crosses no cone line
function nodeLoupeLabelsBelow(lp, its) {
  const P = lp.pt, la = lp.labels, s = lp.s;
  const m = (q) => lp.map(q[0], q[1]);
  const [cx, cy] = lp.map(0, 0), r = lp.R;
  smallCaps(lp);
  const add = (states, o, t = 0.6) => { const lb = F.label(la, o); its.add(lb.grp, { a: (st) => one(st, states), t: () => t, d: 0.4 }); };
  const below = cy + r + 26, via = [[cx + 0.08 * r, cy + 0.86 * r]];
  add(['n0', 'n1'], { x: cx - 94, y: below, name: 'CTLA-4', gloss: ['holds B7'], fill: T('cd8'), to: m(P.ctla4), via }, 0.1);
  add(['n2'], { x: cx - 94, y: below, name: 'anti-CTLA-4', gloss: ['covers CTLA-4'], fill: ROLE.drug.text, to: m([P.drug[0], P.drug[1] - LIFT * s]), via }, 0.6);
  add(['n0', 'n1'], { x: cx + 14, y: below, name: 'CD28', gloss: ['no B7: no +'], fill: F.textOn(ROLE.cd28.line), to: m(P.cd28) }, 0.1);
  add(['n2'], { x: cx + 14, y: below, name: 'CD28', gloss: ['B7 freed: +'], fill: F.textOn(ROLE.cd28.line), to: m(P.cd28) }, 2.4);
}
function tumourLoupeLabelsBelow(lpB, lpF, its) {
  for (const [lp, kind] of [[lpB, 'brake'], [lpF, 'free']]) {
    const P = lp.pt, la = lp.labels, s = lp.s;
    const m = (q) => lp.map(q[0], q[1]);
    const [cx, cy] = lp.map(0, 0), r = lp.R;
    F.caps(la, ...m([0.3 * r, -0.66 * r]), kind === 'brake' ? 'Terminal' : 'Fresh killer', { fill: T('cd8'), anchor: 'middle' });
    const below = cy + r + 26;
    if (kind === 'brake') F.label(la, { x: cx - 30, y: below, name: 'PD-1 on PD-L1', gloss: ['a brake: −'], fill: T('cd8'), to: m(P.pd1) });
    else {
      F.label(la, { x: cx - 94, y: below, name: 'PD-L1', gloss: ['nothing to bind'], fill: ROLE.pdl1.text, to: m(P.pdl1), via: [[cx - 0.06 * r, cy + 0.84 * r]] });
      F.label(la, { x: cx + 22, y: below, name: 'anti-PD-1', gloss: ['covers PD-1'], fill: ROLE.drug.text, to: m([P.drug[0], P.drug[1] + 2 * s]) });
    }
  }
}
// compact: the labels go inside the loupe, in its lower band (the dendritic or cancer cell's wash,
// and the open cleft beyond the cancer cell's edge), with leaders up to their molecules
function nodeLoupeLabelsInside(lp, its) {
  const P = lp.pt, la = lp.labels, s = lp.s;
  const m = (q) => lp.map(q[0], q[1]);
  const r = lp.R;
  smallCaps(lp);
  const add = (states, o, t = 0.6) => { const lb = F.label(la, o); its.add(lb.grp, { a: (st) => one(st, states), t: () => t, d: 0.4 }); };
  const [lx, ly] = m([-0.66 * r, 0.6 * r]), [rx] = m([0.1 * r, 0]);
  add(['n0', 'n1'], { x: lx, y: ly, name: 'CTLA-4', gloss: ['holds B7'], fill: T('cd8'), to: m([P.ctla4[0], P.ctla4[1] + 2 * s]) }, 0.1);
  add(['n2'], { x: lx, y: ly, name: 'anti-CTLA-4', gloss: ['covers it'], fill: ROLE.drug.text, to: m([P.drug[0], P.drug[1] - LIFT * s + 2 * s]) }, 0.6);
  add(['n0', 'n1'], { x: rx, y: ly, name: 'CD28', gloss: ['no B7: no +'], fill: F.textOn(ROLE.cd28.line), to: m([P.cd28[0], P.cd28[1] + 3 * s]) }, 0.1);
  add(['n2'], { x: rx, y: ly, name: 'CD28', gloss: ['B7 freed: +'], fill: F.textOn(ROLE.cd28.line), to: m([P.cd28[0], P.cd28[1] + 3 * s]) }, 2.4);
}
function tumourLoupeLabelsInside(lpB, lpF, its) {
  for (const [lp, kind] of [[lpB, 'brake'], [lpF, 'free']]) {
    const P = lp.pt, la = lp.labels, s = lp.s;
    const m = (q) => lp.map(q[0], q[1]);
    const r = lp.R;
    F.caps(la, ...m([0.3 * r, -0.66 * r]), kind === 'brake' ? 'Terminal T cell' : 'Fresh killer', { fill: T('cd8'), anchor: 'middle' });
    const [lx, ly] = m([-0.7 * r, 0.6 * r]);
    if (kind === 'brake') F.label(la, { x: lx, y: ly, name: 'PD-1 on PD-L1', gloss: ['a brake: −'], fill: T('cd8'), to: m([P.pd1[0], P.pd1[1] + 9 * s]) });
    else {
      const y1 = lp.B.yB + lp.B.th / 2 + 14;
      F.label(la, { x: m([-0.62 * r, 0])[0], y: m([0, y1])[1], name: 'PD-L1', gloss: ['nothing to bind'], fill: ROLE.pdl1.text, to: m(P.pdl1) });
      F.label(la, { x: m([-0.42 * r, 0])[0], y: m([0, y1 + 38])[1], name: 'anti-PD-1', gloss: ['covers PD-1'], fill: ROLE.drug.text, to: m([P.drug[0] - 1.2 * s, P.drug[1] + 2 * s]) });
    }
  }
}
