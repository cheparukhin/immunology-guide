//# allFunctionsCalledOnLoad
// Focus kit · pins, signs and signals at cell scale, in the pen-and-wash hand.
//   pins      what stands on a cell's outline, read at 7 to 30 px: 1 to 4 nodes, one firm ink line, a wash, and from
//             13 px one shade on the side away from the light. Each is the thing it stands for, small: peptide–MHC a
//             flat-topped platform on a stalk holding a short vermilion knob (a peptide that is not the cell's own) or
//             a low, wide, pale grey lid (its own), or, enlarged, that grey lid with one vermilion bead on it (the
//             cell's own with one residue changed: mutPin); the T-cell receptor a thick two-lobed cup with orange gold in its
//             hollow, and CD3 beside it one paler lobe; PD-1 one domain with a notched face, PD-L1 and B7 two stacked
//             domains; CD28 two teal heads apart on a stalk that parts, CTLA-4 two squarer blue ones shut together, their
//             outer ends gold; a stress ligand a yellow platform overhanging its stem; a CAR a gold two-lobed head on a
//             softly bent slate stalk; antibodies and B-cell receptors Ys, and no other pin one. From a certain size
//             (RICH) these are drawn as small molecules: a few lobes, 5 to 11 nodes. A docked pair closes, knob in
//             notch: REACH gives how far each pin's tip and mating face stand from its membrane.
//   keys      a clone's identity at three scales, by one of six knobs with uneven outlines (cloneKeyD: bulb, slab,
//             finger, hook, twin, bell) that differ in silhouette, and the pocket cut to each. A knob alone
//             (cloneKey); at molecular scale a knob rising from an organic head (cloneKey with base) and the
//             receptor's tip with a socket cut to match it (cloneSocket: gold on an antibody's arm, or the receptor's
//             blue lined in gold); at cell scale a peptide in MHC whose raised part is that knob (keyPin) and the
//             receptor pin that reads it (clonePin: a T cell's blue cup lined in orange gold, a B cell's gold tip on
//             an ochre arm). The socket holds all of the knob but its foot (the hook's, a J, leaves the nub's bent
//             side open), so a tip alone tells its clone.
//   signs     chips, verdicts and verdict discs, the blocked step and the stop, a key's padlock, the recognition ring,
//             arrows: plain signs in the pen's line
//   clinic    a capsule, a scalpel, a syringe, a sample tube: things, small
//   payload   lytic granules (ringed; from r 8 an uneven core and small vesicles), perforin, granzymes, a pore from above
//   messengers and matrix   cytokines, interferons, TGF-β, danger signals, lactate, adenosine, low oxygen, collagen
// ang is the outward direction in screen degrees (0 east, 90 south), as cells' edge() returns it. Pins and messengers
// take emph ('subject' | 'context' | 'faint'): their own tone taken back by the value rule, not an opacity.
import { el, g, fx, D2R, clamp, circleD, polar, polyD, rrect } from './svg.js';
import { INK, PEN, PAPER, ROLE, MOL, GRANULE, COLLAGEN, CELL, T, cellSet, heroOf, roleOf, roleSet, ramp, mix, tone, emphOpacity, emphOf, quiet, inkAt } from './tokens.js';
import { solid, antigenHeadD } from './glyphs.js';
import * as I from './ink.js';
import { MOLECULES as LIB } from './shapes.js';

// ------------------------------------------------------------------ the pin's frame, tones and line
const D = (...a) => a.map((v) => (typeof v === 'number' ? fx(v) : v)).join(' ');
// A pin's geometry is made once in its own frame (its foot at the origin, -y pointing out) and written to the page
// in place: the group a pin returns carries no transform, so a figure may move, turn or fade it freely. (The two Ys,
// bcrPin and yPin, are the exception: theirs is a turned group.)
/** path data in a pin's frame set on the page at (x, y) along ang; side -1 mirrors it about the pin's axis */
function placed(d, x, y, ang, side = 1) {
  const a = (ang + 90) * D2R, c = Math.cos(a), s = Math.sin(a);
  return I.chainsD(I.parse(d).map((ch) => I.mapChain(ch, ([u, v]) => [x + side * u * c - v * s, y + side * u * s + v * c])), 2);
}
/** a group turned into a pin's frame: for the Ys */
const frame = (p, x, y, ang, cls = 'fk-pin') => g(p, { class: cls, transform: `translate(${fx(x)},${fx(y)}) rotate(${fx(ang + 90)})` });
const pinG = (p) => g(p, { class: 'fk-pin' });
/** page point `out` px along ang from (x, y), `side` px to its right-hand side (the frame's +x) */
const along = (x, y, ang) => (out, side = 0) => { const q = polar(x, y, out, ang); return side ? polar(q[0], q[1], side, ang + 90) : q; };
/** the pen's width for a mark h px tall */
const penW = (h) => clamp(h / 12, 0.85, 1.4);
/** which side of a frame turned by ang the shade falls on: +1 the frame's +x, -1 its -x */
const shadeSide = (ang) => (I.lightIn(ang + 90)[0] <= 0 ? 1 : -1);
const sets = new WeakMap();
/** a tone set for a role name, a tone set, or any { lit, sh, line } */
function setOf(role) {
  if (typeof role === 'string') { try { return roleSet(role); } catch { role = roleOf(role); } }
  if (role.base) return role;
  let s = sets.get(role);
  if (!s) sets.set(role, s = T(role.lit, role.sh || role.lit, role.line || mix(role.sh || role.lit, PEN, 0.4)));
  return s;
}
const inked = (grp, d, fill, ink, lw, more = {}) => el('path', { d, fill, stroke: ink, 'stroke-width': fx(lw), 'stroke-linejoin': 'round', 'stroke-linecap': 'round', ...more }, grp);
/** a smooth closed outline through points */
const blobD = (pts, t = 0.5) => I.toD(I.spline(pts, true, t), 2);
/** MHC's platform on its stalk, one outline: a broad block, hw its half-width, that stands on a stalk of half-width sh
 *  and rises from `bot` to two short lips at `top`, a shallow groove between them, its floor at `dip` */
const platformD = (sh, bot, top, dip, hw, foot = 0.7) => {
  const ph = bot - top, b = Math.max(hw * 0.4, sh + hw * 0.08);
  return D('M', -sh, foot, 'L', -sh, bot + ph * 0.1, 'Q', -sh, bot, -b, bot - ph * 0.02, 'C', -hw * 0.74, bot - ph * 0.1, -hw * 1.04, bot - ph * 0.38, -hw, bot - ph * 0.72,
    'C', -hw * 0.98, bot - ph * 0.95, -hw * 0.8, top - ph * 0.03, -hw * 0.58, top + ph * 0.03, 'Q', -hw * 0.3, dip, 0, dip, 'Q', hw * 0.3, dip, hw * 0.58, top + ph * 0.03,
    'C', hw * 0.8, top - ph * 0.03, hw * 0.98, bot - ph * 0.95, hw, bot - ph * 0.72, 'C', hw * 1.04, bot - ph * 0.38, hw * 0.74, bot - ph * 0.1, b, bot - ph * 0.02, 'Q', sh, bot, sh, bot + ph * 0.1, 'L', sh, foot, 'Z');
};
/** the same on two stalks (class II), the arch between them cut out of the outline */
const platform2D = (sh, bot, top, dip, hw) => {
  const a = hw * 0.4, s2 = Math.max(0.6, sh * 0.8), ph = bot - top;
  return platformD(a + s2, bot, top, dip, hw).replace(/Z$/, '') + D('L', a - s2, 0.7, 'L', a - s2, bot + 0.2, 'Q', 0, bot - ph * 0.16, -a + s2, bot + 0.2, 'L', -a + s2, 0.7, 'Z');
};
/** the platform's shade: a crescent inside its right-hand side (mirrored when the light comes from there) */
const platformShadeD = (bot, top, hw, lw) => {
  const ph = bot - top, w = hw - lw * 0.5;
  return D('M', hw * 0.3, bot - ph * 0.06, 'C', w * 0.74, bot - ph * 0.12, w * 1.03, bot - ph * 0.38, w, bot - ph * 0.72, 'C', w * 0.98, bot - ph * 0.9, w * 0.86, top + ph * 0.02, w * 0.74, top + ph * 0.04,
    'C', w * 0.8, bot - ph * 0.62, w * 0.66, bot - ph * 0.28, hw * 0.3, bot - ph * 0.06, 'Z');
};

// From about 20 px a pin is drawn as the molecule it stands for, small: a few lobes under one contour that swells away
// from the light. `lobes` paints them from chains that already stand in place (or in a turned group, L its light).
// The step is taken by the head's size, not by the stalk's length, so that one figure's pins are all of one kind: `head`
// for a domain (its radius r). A Y takes two steps by its height, so that no two neighbouring sizes differ in kind: plain
// strokes; from `waist` one outline whose arms and stem each swell into two lobes; from `tall` its chains.
const RICH = Object.freeze({ waist: 17.6, tall: 25, head: 5 });
/** one contour, a filled shape (no stroke), under all the chains: thin toward the light, full in its shadow */
const contourD = (chs, w, L) => { const f = I.swell(w, L, 0.72, 1.5); return chs.map((c) => { const h = I.halve(c); return I.toD(I.offset(h, (nx, ny) => f(nx, ny) * 0.85), 2); }).join(''); };
/**
 * Lobes in order from back to front: parts [{ chs, set, fill?, sh?, edge? }], each its wash, its shade and the inner
 * line where it lies over the one behind (edge: false for none). → { casing (the contour, the group's first child),
 * els (each part's wash) }
 */
function lobes(grp, parts, { lw, ink, L = I.LIGHT, depth = 2 }) {
  const casing = el('path', { d: contourD(parts.flatMap((q) => q.chs), lw, L), fill: ink, class: 'fk-pen' }, grp);
  const els = parts.map(({ chs, set, fill = set.base, sh = set.deep, edge = true, shade = true }) => {
    const w = el('path', { d: I.chainsD(chs, 2), fill, ...(edge ? { stroke: mix(ink, set.core, 0.45), 'stroke-width': fx(lw * 0.55), 'stroke-linejoin': 'round' } : {}) }, grp);
    if (shade) el('path', { d: I.halfTone(chs, L, depth), fill: sh, 'fill-rule': 'evenodd' }, grp);
    return w;
  });
  return { casing, els };
}
/** a bent stalk, under the lobes: d in the pin's frame, w wide, in ink and in its own tone → [the ink, the tone] */
function stalk(grp, d, x, y, ang, w, col, ink, lw) {
  const a = { d: placed(d, x, y, ang), fill: 'none', 'stroke-linecap': 'butt' };
  return [[ink, w + 1.7 * lw], [col, w]].map(([stroke, sw]) => el('path', { ...a, stroke, 'stroke-width': fx(sw) }, grp));
}
/** chains of a pin's frame set on the page */
const setAt = (chs, x, y, ang) => { const f = framed(x, y, ang); return chs.map((c) => I.mapChain(c, f)); };

/** the receptor cup's half-width, in units of cup */
const TCRW = 1.38;
/** how far a neoantigen's changed bead rises over its stalk, in units of r */
const MUT = 2.5;
/**
 * How far a pin stands from the membrane it is rooted in, from the same options the pin takes, without drawing it:
 * REACH.<kind>(opts) → { tip, dock, head?, half }, px along the pin's axis (half: its half-width).
 *   tip    the pin's far end, where figures have always taken it (len + 2 r for a peptide pin, len + cup for a
 *          receptor); a self peptide's is its low lid's top
 *   dock   its mating face: a knob's crown, a notch's or a dimple's floor. Two membranes dock(a) + dock(b) apart
 *          hold the pair fully seated; up to the notch's depth further apart, the knob still stands in it. A self
 *          peptide has no knob: its dock lies above its lid, so that a receptor stands off it with clear ground
 *          between its lobes and the platform
 *   head   the centre of what the pin shows (a peptide, a domain, a key)
 * Every pin returns the same object as `reach`.
 */
export const REACH = Object.freeze({
  mhc: ({ len = 6, r = 3, role = 'pep' } = {}) => ({ tip: role === 'pep' ? len + 1.3 * r : len + 2 * r, dock: role === 'pep' ? len + 3 * r : len + 2 * r, head: len + r - 0.6, half: Math.max(3.1, 1.5 * r) }),
  /** a neoantigen's pin (mutPin): its bead's crown stands higher than the knob's, so that the grey under it shows */
  mut: ({ len = 6, r = 5 } = {}) => ({ tip: len + MUT * r, dock: len + MUT * r, head: len + 1.5 * r, half: Math.max(3.1, 1.5 * r) }),
  tcr: ({ len = 11, cup = 4.2 } = {}) => ({ tip: len + cup, dock: len - 0.08 * cup, head: len + 0.5 * cup, half: TCRW * cup }),
  pd1: ({ len = 6, r = 2.6 } = {}) => ({ tip: len + r, dock: len + 0.8 * r, head: len, half: 1.05 * r }),
  pdl1: ({ len = 7, r = 2.9 } = {}) => ({ tip: len * 0.36 + 2.78 * r, dock: len * 0.36 + 3.03 * r, head: len * 0.36 + 2.13 * r, half: 1.02 * r }),
  b7: (o) => REACH.pdl1(o),
  /** dock: how far in between its two heads B7's nose comes */
  cd28: ({ len = 6, r = 2.9 } = {}) => ({ tip: len + r, dock: len + 0.3 * r, head: len, half: 1.5 * r }),
  ctla4: ({ len = 6, r = 2.9 } = {}) => ({ tip: len + r, dock: len + 0.92 * r, head: len, half: 1.3 * r }),
  cd3: ({ len = 5, r = 2.6 } = {}) => ({ tip: len + r, dock: len + 0.92 * r, head: len, half: 1.08 * r }),
  stress: ({ len = 6, r = 3 } = {}) => ({ tip: len + r, dock: len + 0.86 * r, head: len + 0.45 * r, half: 1.35 * r }),
  bcr: ({ size = 6 } = {}) => ({ tip: size * 1.2, dock: size * 0.82, head: size * 0.57, half: size * 0.533 }),
  car: ({ size = 7 } = {}) => ({ tip: size * 1.05, dock: size * 0.92, head: size * 0.8, half: size * 0.4 }),
  antigen: ({ len = 6, r = 3.2 } = {}) => ({ tip: len + 2 * r, dock: len + 2 * r, head: len + 0.9 * r, half: 1.2 * r }),
  /** a Y bound by both arms, measured from the surface its arms' ends stand on: its hinge, the end of its stem */
  y: ({ size = 7 } = {}) => ({ tip: size * (13 / 7), dock: 0, head: size * (6 / 7), half: size * (5.5 / 7) }),
  /** a keyed peptide pin (keyPin): dock and head are the knob's centre, where a clonePin's seat goes */
  key: ({ len = 5, r = 3.5 } = {}) => ({ tip: len + (FIT.knob + 1.15) * r, dock: len + FIT.knob * r, head: len + FIT.knob * r, half: 1.4 * r }),
  /** a clone's receptor pin (clonePin): dock and head are its seat; tip its lips */
  clone: ({ len = 4, r = 2.6 } = {}) => ({ tip: len + (FIT.seat + 0.8) * r, dock: len + FIT.seat * r, head: len + FIT.seat * r, half: 2.05 * r }),
});

// ------------------------------------------------------------------ peptide–MHC
/**
 * MHC pin: a stone platform on a stalk that holds its peptide in the groove of its flat top. role 'pep' (the cell's
 * own): a low, wide lid in a pale grey; any other role ('hot', 'virus', a tone): a short knob in that role's colour
 * that rises to len + 2 r, the crown a receptor's notch closes on. In greyscale the one is pale and flat, the other
 * dark and raised. The stalk is len long; r is the peptide's size (the platform is about 3 r across).
 *   cls    1 | 2: class II stands on two stalks, in its own stone
 *   shape  accepted, and changes nothing: a peptide that is not the cell's own is the knob
 * → { grp, bead, tip, head, reach } (bead: the peptide's element, the group's last child; head: its centre)
 */
export function mhcPin(p, { x, y, ang, len = 6, r = 3, role = 'pep', shape = 'circle', cls = 1, emph = 'subject' }) {
  void shape;
  const e = emphOf(emph), ink = inkAt(e), H = len + 2 * r, lw = penW(H), R = REACH.mhc({ len, r, role });
  const c = quiet(cls === 2 ? MOL.mhc2a : MOL.mhc, e), self = role === 'pep', pt = quiet(setOf(role), e);
  const G = I.memo(`pin/mhc/${fx(len)}/${fx(r)}/${cls}`, () => {
    const big = clamp((r - 3.5) / 3, 0, 1), top = -(len + (0.9 + 0.14 * big) * r), bot = -Math.max(len - (0.75 - 0.1 * big) * r, 0.3 * len), hw = R.half, sh = Math.max(0.75, 0.29 * r);
    const dip = top + Math.min(0.34 * r, (bot - top) * 0.3), yb = dip + 0.02 * r, crown = -(len + 2 * r), kh = yb - crown;
    // the knob: a peptide lying across the groove, its raised part a blunt dome
    const kb = Math.max(1.6, 0.8 * r), kt = Math.max(1.15, 0.5 * r), ye = Math.min(yb - 0.1 * r, top + 0.12 * r);
    // the lid: a low loaf on a platform that stands a little lower for it
    const lb = Math.max(2.1, 1.02 * r), lt = -(len + 1.3 * r), ts = -(len + 0.76 * r), ds = ts + 0.2 * r, le = ts + 0.13 * r;
    return {
      body: (cls === 2 ? platform2D : platformD)(sh, bot, top, dip, hw), shade: platformShadeD(bot, top, hw, lw),
      bodyS: (cls === 2 ? platform2D : platformD)(sh, bot, ts, ds, hw), shadeS: platformShadeD(bot, ts, hw, lw),
      knob: D('M', -kb, ye, 'C', -kb * 0.86, ye - kh * 0.2, -kt * 1.12, ye - kh * 0.22, -kt * 1.04, crown + kh * 0.4, 'C', -kt * 0.98, crown + kh * 0.06, -kt * 0.52, crown, 0, crown,
        'C', kt * 0.52, crown, kt * 0.98, crown + kh * 0.06, kt * 1.04, crown + kh * 0.4, 'C', kt * 1.12, ye - kh * 0.22, kb * 0.86, ye - kh * 0.2, kb, ye, 'Q', kb * 0.5, yb, 0, yb, 'Q', -kb * 0.5, yb, -kb, ye, 'Z'),
      lid: D('M', -lb, le, 'C', -lb * 1.12, le - (le - lt) * 0.62, -lb * 0.8, lt + (le - lt) * 0.02, -lb * 0.3, lt, 'C', lb * 0.2, lt - (le - lt) * 0.02, lb * 1.0, lt + (le - lt) * 0.06, lb, le, 'Q', 0, le + 0.1 * r, -lb, le, 'Z'),
    };
  });
  const grp = pinG(p), at = along(x, y, ang);
  inked(grp, placed(self ? G.bodyS : G.body, x, y, ang), mix(c.base, c.deep, 0.3), ink, lw);
  if (H >= 13) el('path', { d: placed(self ? G.shadeS : G.shade, x, y, ang, shadeSide(ang)), fill: mix(c.deep, c.core, 0.2) }, grp);
  const bead = inked(grp, placed(self ? G.lid : G.knob, x, y, ang), self ? mix(pt.base, pt.paper, 0.62) : pt.base, ink, lw * (self ? 0.85 : 1));
  return { grp, bead, tip: at(R.tip), head: at(R.head), reach: R };
}

// the bead of a neoantigen's pin: u across the platform, v out from the stalk's end, × r
const BEAD = [[0, MUT], [0.44, 2.35], [0.62, 1.88], [0.46, 1.4], [0, 1.22], [-0.46, 1.4], [-0.62, 1.88], [-0.44, 2.35]];
/**
 * Neoantigen pin, for a contact drawn large: mhcPin with the cell's own grey peptide and, raised on it, the one residue
 * that a mutation changed, a vermilion bead (role: another tone for it). A receptor's notch closes on the bead's crown,
 * MUT r over the stalk, and its lobes end on the grey peptide, which stays in sight between the two: give the receptor a
 * cup of about 1.3 r. Grey and red can be told apart from about r = 4 in the screen's own pixels (2.3 on a phone); below
 * that, and on a cell infected by a virus, the pin is mhcPin's 'hot' knob.
 * → as mhcPin (bead: the changed residue, the group's last child; lid: the grey under it; head: between the two)
 */
export function mutPin(p, { x, y, ang, len = 6, r = 5, role = 'hot', cls = 1, emph = 'subject' }) {
  const m = mhcPin(p, { x, y, ang, len, r, cls, emph }), e = emphOf(emph), at = along(x, y, ang), R = REACH.mut({ len, r });
  const d = I.memo(`pin/mut/${fx(len)}/${fx(r)}`, () => blobD(BEAD.map(([u, v]) => [u * r, -(len + v * r)])));
  const bead = inked(m.grp, placed(d, x, y, ang), quiet(setOf(role), e).base, inkAt(e), penW(len + 2 * r));
  return { grp: m.grp, bead, lid: m.bead, tip: at(R.tip), head: at(R.head), reach: R };
}

// ------------------------------------------------------------------ the T-cell receptor
/**
 * T-cell receptor pin: a two-lobed cup on a short stalk, wider than it is tall and thick in the wall, its hollow lined
 * in orange gold (the loops that read the peptide) and open only at a narrow mouth. Never a fork: that is an antibody.
 * The lobes' ends are len + cup out and the head is about 2.8 cup across; what of len the head leaves is its stalk.
 * role: another receptor's tone (default the T-cell receptor's blue).
 * → { grp, tip, notch, reach } (tip: len + cup, the lobes' ends; notch: the floor a knob's crown seats on)
 */
export function tcrPin(p, { x, y, ang, len = 11, cup = 4.2, role = null, emph = 'subject' }) {
  const e = emphOf(emph), ink = inkAt(e), H = len + cup, lw = penW(H), R = REACH.tcr({ len, cup });
  const c = quiet(role ? setOf(role) : MOL.tcrb, e), gold = quiet(MOL.cdr, e);
  const G = I.memo(`pin/tcr/${fx(len)}/${fx(cup)}`, () => {
    // k: the head's scale. Heights are given up from the notch's floor (yf) to the lobes' ends and down to its base (yb)
    const k = 2.62 * cup, yf = -R.dock, yt = -(len + cup), nd = yf - yt, yb = -Math.max(len - 1.3 * cup, 0.24 * len), bd = yb - yf, sh = Math.max(0.75, 0.22 * cup), W = R.half;
    const m = 0.185 * k, n = 0.21 * k, bs = Math.max(sh + 0.3, 0.17 * k), xt = 0.33 * k;
    const out = (s) => (s < 0 ? ['L', -sh, yb + 0.1, 'Q', -sh, yb, -bs, yb, 'C', -0.4 * k, yb - bd * 0.12, -W * 1.03, yf + bd * 0.4, -W, yf - nd * 0.24, 'C', -W * 0.98, yf - nd * 0.72, -0.44 * k, yt - nd * 0.02, -xt, yt]
      : ['C', 0.44 * k, yt - nd * 0.02, W * 0.98, yf - nd * 0.72, W, yf - nd * 0.24, 'C', W * 1.03, yf + bd * 0.4, 0.4 * k, yb - bd * 0.12, bs, yb, 'Q', sh, yb, sh, yb + 0.1, 'L', sh, 0.7, 'Z']);
    const bay = [-xt, yt, 'C', -0.23 * k, yt, -m, yf - nd * 0.92, -m, yf - nd * 0.7, 'C', -m, yf - nd * 0.5, -n, yf - nd * 0.5, -n * 0.98, yf - nd * 0.34, 'C', -n * 0.92, yf - nd * 0.06, -n * 0.5, yf, 0, yf,
      'C', n * 0.5, yf, n * 0.92, yf - nd * 0.06, n * 0.98, yf - nd * 0.34, 'C', n, yf - nd * 0.5, m, yf - nd * 0.5, m, yf - nd * 0.7, 'C', m, yf - nd * 0.92, 0.23 * k, yt, xt, yt];
    const head = D('M', -sh, 0.7, ...out(-1), ...bay.slice(2), ...out(1));
    // the lining: from under the lobes' ends down the hollow's sides, thickest at its floor
    const g1 = 0.335 * k, gt = Math.min(0.2 * k, bd * 0.62), ya = yf - nd * 0.86;
    const lining = D('M', -m * 1.02, ya, 'C', -m, yf - nd * 0.8, -m, yf - nd * 0.76, -m, yf - nd * 0.7, 'C', -m, yf - nd * 0.5, -n, yf - nd * 0.5, -n * 0.98, yf - nd * 0.34, 'C', -n * 0.92, yf - nd * 0.06, -n * 0.5, yf, 0, yf,
      'C', n * 0.5, yf, n * 0.92, yf - nd * 0.06, n * 0.98, yf - nd * 0.34, 'C', n, yf - nd * 0.5, m, yf - nd * 0.5, m, yf - nd * 0.7, 'C', m, yf - nd * 0.76, m, yf - nd * 0.8, m * 1.02, ya,
      'C', 0.29 * k, ya + nd * 0.02, g1, yf - nd * 0.56, g1 * 0.98, yf - nd * 0.24, 'C', g1 * 0.92, yf + gt * 0.55, g1 * 0.5, yf + gt, 0, yf + gt, 'C', -g1 * 0.5, yf + gt, -g1 * 0.92, yf + gt * 0.55, -g1 * 0.98, yf - nd * 0.24, 'C', -g1, yf - nd * 0.56, -0.29 * k, ya + nd * 0.02, -m * 1.02, ya, 'Z');
    const w = W - lw * 0.5;
    const shade = D('M', bs * 0.7, yb - bd * 0.02, 'C', 0.4 * k, yb - bd * 0.14, w * 1.02, yf + bd * 0.4, w, yf - nd * 0.24, 'C', w * 0.98, yf - nd * 0.7, 0.45 * k, yt + nd * 0.03, 0.4 * k, yt + nd * 0.03,
      'C', 0.45 * k, yf - nd * 0.5, 0.44 * k, yf + bd * 0.2, bs * 0.7, yb - bd * 0.02, 'Z');
    return { head, lining, shade };
  });
  const grp = pinG(p), at = along(x, y, ang), lining = placed(G.lining, x, y, ang);
  inked(grp, placed(G.head, x, y, ang), mix(c.base, c.deep, 0.15), ink, lw);
  if (H >= 13) el('path', { d: placed(G.shade, x, y, ang, shadeSide(ang)), fill: mix(c.deep, c.core, 0.25) }, grp);
  if (cup >= 3.6) inked(grp, lining, gold.base, ink, lw * 0.55); else el('path', { d: lining, fill: gold.base }, grp);
  return { grp, tip: at(R.tip), notch: at(R.dock), reach: R };
}

// ------------------------------------------------------------------ PD-1, PD-L1, B7, CD28, CTLA-4, CD3, stress ligands
/** PD-1's one domain, in units of its radius about its centre: a block that leans, broad at its foot, one lip of its outer
 *  face long and the other short, and the shallow saddle between them off the middle */
const PD1 = [[0.34, -0.98], [0.9, -0.82], [1.08, -0.2], [1.12, 0.46], [0.86, 0.96], [0.42, 1.0], [0.04, 0.8], [-0.46, 0.74], [-0.94, 0.5], [-1.12, 0.0], [-0.9, -0.54], [-0.4, -0.84]];
/**
 * PD-1 pin: one domain in the deep ink blue on its stalk, with a dimple in its outer face where PD-L1's nose seats: a
 * leaning block with one long lip. The domain is centred len from the membrane and 2 r tall; from r 5 its stalk bends.
 * → { grp, tip, head, reach } (tip: len + r)
 */
export function pd1Pin(p, { x, y, ang, len = 6, r = 2.6, emph = 'subject' }) {
  const e = emphOf(emph), ink = inkAt(e), lw = penW(len + r), R = REACH.pd1({ len, r }), c = quiet(MOL.pd1, e), rich = r >= RICH.head;
  const G = I.memo(`pin/pd1/${fx(len)}/${fx(r)}`, () => {
    const low = Math.min(1, (len * (rich ? 0.86 : 0.7)) / r), hb = Math.max(0, len - 0.8 * r), b = Math.min(0.62 * r, 0.34 * hb), sh = Math.max(0.6, 0.2 * r);   // low: on a short stalk the domain sits down on the membrane
    return { head: I.spline(PD1.map(([u, k]) => [u * r, -(len + (k < 0 ? k * low : k) * r)]), true, 0.5),
      stalk: rich ? D('M', 0, 0.5, 'C', 0.1 * b, -hb * 0.34, b * 1.5, -hb * 0.34, b, -hb * 0.66, 'C', b * 0.8, -hb * 0.84, 0.3 * b, -hb * 0.9, 0, -hb - 0.3 * r * low)
        : D('M', -sh, -(len - low * r) - 0.5, 'L', -sh, 0.7, 'L', sh, 0.7, 'L', sh, -(len - low * r) - 0.5) };
  });
  const grp = pinG(p), at = along(x, y, ang), out = { grp, tip: at(R.tip), head: at(R.head), reach: R }, chs = setAt([G.head], x, y, ang);
  if (rich) {
    stalk(grp, G.stalk, x, y, ang, Math.max(1.5, 0.36 * r), mix(c.base, c.deep, 0.5), ink, lw);
    lobes(grp, [{ chs, set: c, sh: mix(c.deep, c.core, 0.35) }], { lw, ink, depth: 0.62 * r });
    return out;
  }
  inked(grp, placed(G.stalk, x, y, ang) + I.chainsD(chs, 2), c.base, ink, lw);
  if (len + r >= 13) el('path', { d: I.halfTone(chs, I.LIGHT, 0.62 * r), fill: mix(c.deep, c.core, 0.4), 'fill-rule': 'evenodd' }, grp);
  return out;
}

/**
 * PD-L1 pin, by its architecture: a short stalk and two stacked domains (IgC by the membrane, IgV outside) in one
 * waisted outline, the outer one ending in a nose; from r 5 the two traced domains themselves. Two domains, never
 * one, so it never reads as an MHC pin; a clearly lighter carmine than PD-1's blue is deep. → { grp, tip, head, reach } (head: the outer domain's centre)
 */
export function pdl1Pin(p, { x, y, ang, len = 7, r = 2.9, emph = 'subject' }) { return stackPin(p, { x, y, ang, len, r, emph, set: MOL.pdl1, key: 'pdl1' }); }
/** B7 (CD80 / CD86) pin: the same two stacked domains (both are B7-family proteins), in pale mint */
export function b7Pin(p, { x, y, ang, len = 7, r = 2.9, emph = 'subject' }) { return stackPin(p, { x, y, ang, len, r, emph, set: MOL.b7, key: 'b7' }); }
/** the two traced domains of a stacked pin (shapes.js), IgC first, in units of r: the outer one's top at 0, 3.03 r above the stalk */
const stackOf = (key) => I.memo(`pin/stacked/${key}`, () => {
  const P2 = ['IgC', 'IgV'].map((id) => LIB[key].parts.find((q) => q.id === id)), b = P2.map((q) => I.polyBox(I.flat(I.parse(q.S.outline)[0], 6)));
  const top = b[1][1], bot = b[0][3], k = 3.06 / (bot - top), cx = (Math.min(b[0][0], b[1][0]) + Math.max(b[0][2], b[1][2])) / 2;
  return P2.map((q) => I.mapChain(I.parse(q.S.outline)[0], ([u, v]) => [(u - cx) * k * 1.42, (v - top) * k]));
});
function stackPin(p, { x, y, ang, len, r, emph, set, key }) {
  const e = emphOf(emph), ink = inkAt(e), R = REACH.pdl1({ len, r }), lw = penW(R.tip), c = quiet(set, e), side = shadeSide(ang);
  const G = I.memo(`pin/stack/${fx(len)}/${fx(r)}`, () => {
    const st = len * 0.36, sh = Math.max(0.6, 0.2 * r), o = 0.1 * r, Y = (k) => -(st + k * r);
    // the two domains lean a little off the axis, opposite ways
    const pts = [[-o + 0.34 * r, Y(-0.03)], [-o + 0.88 * r, Y(0.4)], [-o + 0.94 * r, Y(0.95)], [0.6 * r, Y(1.4)], [o + 0.9 * r, Y(1.85)], [o + 0.88 * r, Y(2.42)], [o + 0.46 * r, Y(2.88)], [o, Y(3.03)],
      [o - 0.5 * r, Y(2.84)], [o - 0.9 * r, Y(2.4)], [o - 0.88 * r, Y(1.86)], [-0.6 * r, Y(1.38)], [-o - 0.94 * r, Y(0.95)], [-o - 0.86 * r, Y(0.4)], [-o - 0.34 * r, Y(-0.03)]];
    const stalk = D('M', -sh - o * 0.5, Y(0.02), 'L', -sh, 0.7, 'L', sh, 0.7, 'L', sh - o * 0.5, Y(0.02));
    const sd = (s) => { const q = (u, k) => [s * (u * r - lw * 0.5) + (k > 1.4 ? o : -o), Y(k)]; return blobD([q(0.94, 0.95), q(0.86, 0.45), q(0.4, 0.12), q(0.62, 0.7), q(0.5, 1.36), q(0.6, 1.9), q(0.5, 2.5), q(0.3, 2.86), q(0.86, 2.42), q(0.9, 1.86), q(0.62, 1.4)]); };
    return { d: stalk + blobD(pts), waist: D('M', -0.56 * r, Y(1.36), 'Q', 0, Y(1.52), 0.56 * r, Y(1.4)), shade: [sd(1), sd(-1)] };
  });
  const grp = pinG(p), at = along(x, y, ang), out = { grp, tip: at(R.tip), head: at(R.head), reach: R };
  if (r >= RICH.head) {
    const st = len * 0.36, [c2, v2] = stackOf(key).map((ch) => I.mapChain(ch, ([u, v]) => [u * r, -(st + 3.03 * r) + v * r]));
    const low = I.flat(c2, 4), foot = Math.min(...low.map((q) => -q[1])), at0 = low.filter((q) => -q[1] < foot + 0.5 * r), nx = at0.reduce((a, q) => a + q[0], 0) / at0.length;
    stalk(grp, D('M', 0, 0.5, 'C', 0, -foot * 0.5, nx, -foot * 0.4, nx, -foot - 0.4 * r), x, y, ang, Math.max(1.5, 0.38 * r), c.deep, ink, lw);
    lobes(grp, [{ chs: setAt([v2], x, y, ang), set: c }, { chs: setAt([c2], x, y, ang), set: c }], { lw, ink, depth: 0.5 * r });
    return out;
  }
  inked(grp, placed(G.d, x, y, ang), c.base, ink, lw);
  if (R.tip >= 13) { el('path', { d: placed(G.shade[side > 0 ? 0 : 1], x, y, ang), fill: mix(c.base, c.deep, 0.75) }, grp); el('path', { d: placed(G.waist, x, y, ang), fill: 'none', stroke: mix(ink, c.core, 0.5), 'stroke-width': fx(lw * 0.6), 'stroke-linecap': 'round' }, grp); }
  return out;
}

// CD28 and CTLA-4 stand on one stalk that parts below two heads, drawn back to front in units of r about the heads' middle,
// x across and y down toward the membrane. CD28's are its traced domains, each leaning a little away from the other.
const CD28_PAIR = () => I.memo('pin/cd28', () => ['fg1', 'fg2', 'd2', 'd1'].map((id) => {
  const sd = id.endsWith('1') ? -1 : 1, part = (q) => LIB.cd28.parts.find((v) => v.id === q), [cx, cy] = part(sd < 0 ? 'd1' : 'd2').at, a = sd * 5 * D2R, c = Math.cos(a), n = Math.sin(a);
  return I.mapChain(I.parse(part(id).S.outline)[0], ([x, y]) => { const u = (x - cx) * 0.04, v = (y - cy) * 0.039; return [sd * 0.93 + u * c + v * n, u * n - v * c]; });
}));
// CTLA-4's are squarer and shut against each other, and a gold end lies over the outer corner of each: d2, d1, then the ends
const CTLA4_PAIR = () => I.memo('pin/ctla4', () => [
  [[0.06, 0.8], [0.62, 0.94], [1.12, 0.72], [1.22, 0.1], [1.12, -0.46], [0.96, -0.86], [0.46, -0.86], [-0.02, -0.56], [-0.05, 0.16]],
  [[-0.12, 0.86], [-0.74, 0.92], [-1.2, 0.6], [-1.12, 0.0], [-1.22, -0.52], [-0.9, -0.9], [-0.4, -0.8], [0.04, -0.52], [0.06, 0.2]],
  [[0.46, -0.6], [0.76, -0.4], [1.12, -0.24], [1.32, -0.56], [1.08, -0.98], [0.62, -1.04]],
  [[-0.4, -0.64], [-0.72, -0.46], [-1.1, -0.3], [-1.32, -0.62], [-1.02, -1.02], [-0.56, -1.02]],
].map((P) => I.spline(P, true, 0.5)));
/** the stalk under such a pair: it parts at 0.55 of its length (a long one no more than 1.1 r under the heads) and each arm runs
 *  into the foot of its own head, `w` r off the axis */
function forked(grp, { x, y, ang, len, r, w, col, ink, lw }) {
  const b = Math.max(1.2, len - 0.86 * r), f = -Math.max(0.55 * b, b - 1.1 * r), t = -(len - 0.45 * r), k = r * w;
  stalk(grp, D('M', 0, 0.5, 'L', 0, f * 0.8, 'M', -k, t, 'C', -k, t * 0.72 + f * 0.28, 0, f * 1.2, 0, f * 0.6, 'C', 0, f * 1.2, k, t * 0.72 + f * 0.28, k, t), x, y, ang, Math.max(1.3, 0.34 * r), col, ink, lw);
}
/** chains in units of r about a head's middle, set on the page: the middle len out along ang from (x, y) */
const headAt = (chs, x, y, ang, len, r) => setAt(chs.map((ch) => I.mapChain(ch, ([u, v]) => [u * r, v * r - len])), x, y, ang);
/**
 * CD28 pin, the receptor of the second signal: one stalk that parts into two small heads held apart, so that B7's nose
 * closes in the hollow between them. The heads are centred len from the membrane and 2 r tall; from r 5 they
 * show their binding loops, orange gold. In CD28's blue teal.
 * → { grp, tip, head, reach } (tip: len + r; head: between the two)
 */
export function cd28Pin(p, { x, y, ang, len = 6, r = 2.9, emph = 'subject' }) {
  const e = emphOf(emph), ink = inkAt(e), R = REACH.cd28({ len, r }), lw = penW(R.tip), c = quiet(MOL.cd28, e), grp = pinG(p), at = along(x, y, ang);
  forked(grp, { x, y, ang, len, r, w: 0.72, col: mix(c.base, c.deep, 0.6), ink, lw });
  if (r >= RICH.head) {
    const [l1, l2, d2, d1] = headAt(CD28_PAIR(), x, y, ang, len, r);
    lobes(grp, [{ chs: [l1, l2], set: quiet(MOL.cdr, e), shade: false }, { chs: [d1, d2], set: c }], { lw, ink, depth: 0.5 * r });
  } else {
    const chs = headAt(CD28_PAIR().slice(2), x, y, ang, len, r);
    inked(grp, I.chainsD(chs, 2), c.base, ink, 0.9 * lw);
    if (r >= 3) el('path', { d: I.halfTone(chs, I.LIGHT, 0.45 * r), fill: mix(c.deep, c.core, 0.2), 'fill-rule': 'evenodd' }, grp);
  }
  return { grp, tip: at(R.tip), head: at(R.head), reach: R };
}
/**
 * CTLA-4 pin, the brake that takes B7 from CD28: the same parted stalk, its two heads squarer and shut against each other,
 * each with its outer end in orange gold. In a slate blue near PD-1's. Placed and sized as cd28Pin.
 * → { grp, tip, head, faces, reach } (faces: the two gold ends as [x, y, deg], the way each looks: where B7 is gripped, and
 *   where a drug antibody's arm lies, as yPin's `tip` and `ang`)
 */
export function ctla4Pin(p, { x, y, ang, len = 6, r = 2.9, emph = 'subject' }) {
  const e = emphOf(emph), ink = inkAt(e), R = REACH.ctla4({ len, r }), lw = penW(R.tip), c = quiet(MOL.ctla4, e), gold = quiet(MOL.cdr, e), grp = pinG(p), at = along(x, y, ang);
  const [d2, d1, l1, l2] = headAt(CTLA4_PAIR(), x, y, ang, len, r);
  forked(grp, { x, y, ang, len, r, w: 0.42, col: mix(c.base, c.deep, 0.5), ink, lw });
  if (r >= RICH.head) lobes(grp, [{ chs: [d2], set: c }, { chs: [d1], set: c }, { chs: [l1, l2], set: gold }], { lw, ink, depth: 0.45 * r });
  else {
    inked(grp, I.chainsD([d2, d1], 2), c.base, ink, lw);
    if (r >= 3) el('path', { d: I.halfTone([d2, d1], I.LIGHT, 0.5 * r), fill: mix(c.deep, c.core, 0.35), 'fill-rule': 'evenodd' }, grp);
    inked(grp, I.chainsD([l1, l2], 2), gold.base, ink, lw * 0.75);
  }
  return { grp, tip: at(R.tip), head: at(R.head), faces: [-1, 1].map((sd) => [...at(len + 0.98 * r, sd * 0.86 * r), ang + sd * 18]), reach: R };
}
/** CD3's two outer domains (traced: epsilon before gamma), in units of r about their middle */
const CD3_PAIR = () => I.memo('pin/cd3', () => ['cd3g', 'cd3e1'].map((id) => I.mapChain(I.parse(LIB.tcr_cd3.parts.find((q) => q.id === id).S.outline)[0], ([x, y]) => [(x - 45.6) * 0.043, (38.4 - y) * 0.041])));
/** ... and as one lobe, for a pin too small for two */
const CD3_LOBE = [[0.46, 0.94], [0.98, 0.46], [1.0, -0.16], [0.58, -0.56], [0.24, -0.92], [-0.34, -0.98], [-0.86, -0.64], [-0.98, -0.02], [-0.66, 0.5], [-0.1, 0.92]];
/**
 * CD3 pin, the signalling part of a T cell's receptor and what an engager's arm holds: one uneven lobe on a short stalk, a
 * grey blue paler than the receptor's cup, beside which it stands; from r 3.6 its two domains. Its middle is len from the membrane.
 * → { grp, tip, head, reach } (tip: len + r)
 */
export function cd3Pin(p, { x, y, ang, len = 5, r = 2.6, emph = 'subject' }) {
  const e = emphOf(emph), ink = inkAt(e), R = REACH.cd3({ len, r }), lw = penW(R.tip), a = quiet(MOL.cd3, e), b = quiet(MOL.tcra, e), grp = pinG(p), at = along(x, y, ang);
  const c = { base: mix(a.base, b.base, 0.3), deep: mix(a.deep, b.deep, 0.4), core: mix(a.core, b.core, 0.5) }, chs = headAt(r >= 3.6 ? CD3_PAIR() : [I.memo('pin/cd3/one', () => I.spline(CD3_LOBE, true, 0.5))], x, y, ang, len, r);
  stalk(grp, D('M', 0, 0.5, 'L', 0, -(len - 0.6 * r)), x, y, ang, Math.max(1.4, 0.4 * r), c.deep, ink, lw);
  lobes(grp, chs.map((ch, i) => ({ chs: [ch], set: c, ...(i < chs.length - 1 ? { fill: mix(c.base, c.deep, 0.35) } : {}) })), { lw, ink, depth: 0.55 * r });
  return { grp, tip: at(R.tip), head: at(R.head), reach: R };
}

/** MICA's traced domains for a pin, back to front: across from the axis in units of r; down as a share of the platform's
 *  depth (its last three) or of the stem's own (the first) */
const MICA_PARTS = () => I.memo('pin/mica', () => ['a3', 'floor', 'h1', 'h2'].map((id) => I.mapChain(I.parse(LIB.pmhc.parts.find((q) => q.id === id).S.outline)[0], ([x, y]) => (id === 'a3' ? [(x + 4.6) * 0.047, (y + 57.6) / 44.6] : [(x - 1.9) * 0.0505, (y + 86.2) / 33.2]))));
/**
 * stress-ligand pin (MICA / MICB, what a stressed cell raises for NK cells): the molecule's own outline, an upright stem
 * under a broad, tilted cap that overhangs it on one side, so that it is not MHC's even platform, and with no peptide in it. In full yellow, as mica() is; from r 5
 * its traced parts. → { grp, tip, head, reach } (tip: the cap's top, len + r)
 */
export function stressPin(p, { x, y, ang, len = 6, r = 3, emph = 'subject' }) {
  const e = emphOf(emph), ink = inkAt(e), H = len + r, lw = penW(H), R = REACH.stress({ len, r }), c = quiet(MOL.alarm, e), grp = pinG(p), at = along(x, y, ang), out = { grp, tip: at(R.tip), head: at(R.head), reach: R };
  const pl = Math.min(1.35 * r, 0.52 * H), b = H - pl;     // the platform's depth, and its underside
  if (r >= RICH.head) {
    // (on a short pin the stem's domain is slimmer, so that it stays taller than it is wide; the front helix only where there is room for it)
    const foot = Math.max(1.6, 0.22 * b), top = b + 0.1 * r, slim = clamp((top - foot) / (1.5 * r), 0.6, 1);
    const chs = setAt(MICA_PARTS().slice(0, r < 7 ? 3 : 4).map((ch, i) => I.mapChain(ch, ([u, v]) => (i ? [(u + 0.2) * r, -(H - v * pl)] : [(u + 0.26) * slim * r - 0.26 * r, -(top - v * (top - foot))]))), x, y, ang);
    stalk(grp, D('M', 0, 0.5, 'C', 0, -foot * 0.6, -0.24 * r, -foot * 0.6, -0.26 * r, -foot - 0.3 * r), x, y, ang, Math.max(1.5, 0.36 * r), mix(c.base, c.deep, 0.35), ink, lw);
    lobes(grp, chs.map((ch, i) => ({ chs: [ch], set: c, ...(i === 1 ? { fill: mix(c.base, c.deep, 0.22) } : {}) })), { lw, ink, depth: 0.42 * r });
    return out;
  }
  const G = I.memo(`pin/stress/${fx(len)}/${fx(r)}`, () => {
    const sh = Math.max(0.75, 0.25 * r), q = (u, d) => [u * r, -(H - (d + 0.17 * u + 0.06) * pl)], f = (u, k) => [u, -(b * k)];
    return { body: I.spline([[-sh, 0.7], f(-0.12 * r - sh, 0.16), f(-0.52 * r, 0.42), f(-0.52 * r, 0.82), q(-0.9, 0.98), q(-1.14, 0.64), q(-1.0, 0.2), q(-0.42, 0.0), q(0.22, 0.08), q(0.92, 0.0), q(1.5, 0.26), q(1.56, 0.7), q(1.12, 0.96), f(0.42 * r, 0.93), f(0.24 * r, 0.7), f(0.3 * r, 0.42), f(sh + 0.04 * r, 0.14), [sh, 0.7]], true, 0.5),
      cap: D('M', ...q(-0.9, 0.62), 'C', ...q(-0.48, 0.26), ...q(0.02, 0.6), ...q(0.52, 0.46), 'S', ...q(1.14, 0.4), ...q(1.3, 0.6)) };
  });
  const chs = setAt([G.body], x, y, ang);
  inked(grp, I.chainsD(chs, 2), c.base, ink, lw);
  if (H >= 11) el('path', { d: I.halfTone(chs, I.LIGHT, 0.5 * r), fill: c.deep, 'fill-rule': 'evenodd' }, grp);
  if (r >= 2.6) el('path', { d: placed(G.cap, x, y, ang), fill: 'none', stroke: mix(ink, c.core, 0.6), 'stroke-width': fx(lw * 0.6), 'stroke-linecap': 'round' }, grp);
  return out;
}

// ------------------------------------------------------------------ antibodies as receptors: BCR, CAR
/** B-cell receptor pin: an antibody anchored by its stem, arms opening outward, ochre in the pen's line, its binding
 *  ends orange gold from size 7; drawn in lobes from size 14.7 and by its chains from size 20.8, at the heights
 *  yPin is. → { grp, tip, tips, reach } (tips: the two arms' ends, where a clone key sits) */
export function bcrPin(p, { x, y, ang, size = 6, emph = 'subject' }) {
  const e = emphOf(emph), ink = inkAt(e), s = size / 6, lw = clamp(size / 9, 0.8, 1.3), c = quiet(MOL.heavy, e), gold = quiet(MOL.cdr, e), R = REACH.bcr({ size });
  const grp = frame(p, x, y, ang), at = along(x, y, ang), w = Math.max(1.5, 1.6 * s);
  // drawn as an antibody, its hinge is 3.4 s out, the arms open to (±3.2, -7) s and the stem goes down into the membrane
  const put = (chs) => chs.map((ch) => I.mapChain(ch, ([u, v]) => [u * s, -(3.4 + v) * s])), Y = () => antibodyOf(41.6, 0.585, 0.42, 0.46);
  if (R.tip >= RICH.tall) {
    const hinge = D('M', -1.1 * s, -4.5 * s, 'L', 0, -3.1 * s, 'L', 1.1 * s, -4.5 * s, 'M', 0, -3.4 * s, 'V', -2 * s), foot = D('M', 0, 0.4, 'V', -1.2 * s), ln = (d, stroke, sw) => el('path', { d, fill: 'none', stroke, 'stroke-width': fx(sw) }, grp);
    ln(hinge + foot, ink, 0.6 * s + 1.7 * lw); ln(foot, c.deep, 0.6 * s);
    antibody(grp, Y(), put, { s: s * 0.6, lw, ink, ang, e });
    ln(hinge, c.deep, 0.6 * s);
    return { grp, tip: at(R.tip), tips: [at(7 * s, -3.2 * s), at(7 * s, 3.2 * s)], reach: R };
  }
  if (R.tip >= RICH.waist) { antibodyPlain(grp, Y(), put, { lw, ink, e }); return { grp, tip: at(R.tip), tips: [at(7 * s, -3.2 * s), at(7 * s, 3.2 * s)], reach: R }; }
  const d = D('M', 0, 0.6, 'L', 0, -3.4 * s, 'L', -3.2 * s, -7 * s, 'M', 0, -3.4 * s, 'L', 3.2 * s, -7 * s);
  const a = { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
  el('path', { ...a, d, stroke: ink, 'stroke-width': fx(w + 2 * lw) }, grp);
  el('path', { ...a, d, stroke: mix(c.base, c.deep, 0.3), 'stroke-width': fx(w) }, grp);
  if (size >= 7) el('path', { ...a, d: D('M', -2.56 * s, -6.28 * s, 'L', -3.2 * s, -7 * s, 'M', 2.56 * s, -6.28 * s, 'L', 3.2 * s, -7 * s), stroke: gold.base, 'stroke-width': fx(w) }, grp);
  return { grp, tip: at(R.tip), tips: [at(7 * s, -3.2 * s), at(7 * s, 3.2 * s)], reach: R };
}

/**
 * CAR pin: an antibody's binding end on a T cell's stalk. A gold head of two lobes (the scFv's two variable domains)
 * with the binding dimple between them, on a slate stalk that bends softly to one side and back, as no other pin's does. A CAR is
 * a receptor, not a drug antibody, so it carries no drug sign. → { grp, tip, head, reach }
 */
export function carPin(p, { x, y, ang, size = 7, emph = 'subject' }) {
  const e = emphOf(emph), ink = inkAt(e), lw = clamp(size / 9, 0.8, 1.3), R = REACH.car({ size }), hv = quiet(MOL.heavy, e), gold = quiet(MOL.cdr, e), hinge = quiet(MOL.linker, e);
  const G = I.memo(`pin/car/${fx(size)}`, () => {
    const z = size, q = (u, v) => [u * z, -v * z];
    const lobe = (sd) => blobD([q(sd * 0.03, 0.5), q(sd * 0.24, 0.47), q(sd * 0.42, 0.6), q(sd * 0.45, 0.82), q(sd * 0.33, 1.03), q(sd * 0.15, 1.04), q(sd * 0.04, 0.9), q(sd * -0.02, 0.7)], 0.52);
    return { hinge: I.toD(I.spline([[0, 0.6], q(-0.06, 0.1), q(-0.09, 0.22), q(0.02, 0.35), q(0.08, 0.47), q(0, 0.62)], false, 0.5), 2), lobes: [lobe(-1), lobe(1)],
      bind: [-1, 1].map((sd) => blobD([q(sd * 0.36, 0.95), q(sd * 0.24, 1.02), q(sd * 0.12, 1.0), q(sd * 0.04, 0.87), q(0, 0.68), q(sd * 0.12, 0.74), q(sd * 0.22, 0.85)])).join('') };
  });
  const grp = pinG(p), at = along(x, y, ang), w = Math.max(1.7, size * 0.15);
  const [under, tone1] = stalk(grp, G.hinge, x, y, ang, w, mix(hinge.base, hinge.deep, 0.7), ink, lw);
  // a figure that takes the stalk over by its first path (int-hero, ch10-hero, ch10-build-a-car) takes both: goes when they draw this one
  for (const k of ['setAttribute', 'remove']) { const own = under[k]; under[k] = function (...a) { tone1.remove(); return own.apply(this, a); }; }
  const fills = G.lobes.map((d) => placed(d, x, y, ang)), tones = [hv.base, mix(hv.base, hv.paper, 0.28)];
  if (size < 8) fills.forEach((d, i) => inked(grp, d, tones[i], ink, lw));
  else {   // the binding loops, orange gold, line the dimple inside the head's own outline
    fills.forEach((d, i) => el('path', { d, fill: tones[i] }, grp));
    el('path', { d: placed(G.bind, x, y, ang), fill: gold.base }, grp);
    inked(grp, fills.join(''), 'none', ink, lw);
  }
  return { grp, tip: at(R.tip), head: at(R.head), reach: R };
}

// ------------------------------------------------------------------ clone keys and surface antigens
/**
 * surface antigen pin (a CAR, antibody or engager target such as CD19 or HER2): a stalk and a lavender shoulder under a
 * lobed head whose outer end is its identity, as antigen()'s: shape 'circle' (round) | 'diamond' (drawn to a blunt point) |
 * 'square' (flat-topped) | 'triangle' (two-lobed). The head is centred len + 0.9 r out and fills the circle of radius r.
 * → { grp, knob, tip, head, reach } (knob: the head's element, one path; head: its centre)
 */
export function antigenPin(p, { x, y, ang, len = 6, r = 3.2, shape = 'circle', emph = 'subject' }) {
  const e = emphOf(emph), ink = inkAt(e), H = len + 2 * r, lw = penW(H), R = REACH.antigen({ len, r }), c = quiet(MOL.antigen, e);
  const grp = pinG(p), at = along(x, y, ang), head = at(R.head);
  const body = I.memo(`pin/ag/${fx(len)}/${fx(r)}`, () => {
    const bot = -Math.max(len - 0.75 * r, 0.3 * len), top = -(len + 0.5 * r), sh = Math.max(0.6, 0.2 * r), hw = R.half, ph = bot - top;
    return D('M', -sh, 0.7, 'L', -sh, bot, 'C', -hw * 0.6, bot - ph * 0.02, -hw * 1.05, bot - ph * 0.3, -hw, bot - ph * 0.6, 'C', -hw * 0.95, top + ph * 0.05, -hw * 0.5, top, 0, top,
      'C', hw * 0.5, top, hw * 0.95, top + ph * 0.05, hw, bot - ph * 0.6, 'C', hw * 1.05, bot - ph * 0.3, hw * 0.6, bot - ph * 0.02, sh, bot, 'L', sh, 0.7, 'Z');
  });
  inked(grp, placed(body, x, y, ang), mix(c.base, c.paper, 0.35), ink, lw);
  const knob = inked(grp, antigenHeadD(shape, head[0], head[1], r, ang), mix(c.base, c.deep, 0.45), ink, lw);
  return { grp, knob, tip: at(R.tip), head, reach: R };
}

// How a key sits in its socket, in units of the key's radius r. The socket is the knob's own outline, a little
// enlarged (slack), cut into a tip whose mouth lies `face` on the knob's side of the seat (the knob's centre): all of
// the knob but its foot is inside (but for the hook, whose tip leaves one side open), so the socket alone shows
// which key it takes. The tip is a head, not a bracket: its
// wall follows the knob, `wall` thick beside the socket and `crown` thick behind it. What carries a knob (a head, a
// peptide in its groove) begins at the knob's foot, `rise` on its own side of the seat; seated, a hair's breadth
// parts it from the socket's lips (face = rise - 0.1). A receptor pin's seat stands `seat` beyond its stalk, and a
// keyed pin's knob `knob` beyond its own. `lining`: how thick the orange gold of a T-cell receptor's cup lies on the
// floor of its hollow (three fifths of that at its lips).
const FIT = Object.freeze({ slack: 1.06, wall: 0.62, crown: 1.05, seat: 2.6, knob: 1.15, lining: 0.4 });
// The clone keys' outlines: six knobs with uneven outlines, as a binding face might be simplified, that differ in
// silhouette and not in detail, so that a tip 8 px across still tells its clone, in grey too. Each is a run of
// points from the left end of its foot over its crown to the right end, [across, toward the crown] in shares of r
// about the knob's centre. rise: how far behind the centre its foot lies; swell: how far the tip that takes it is
// rounded out; step: the tip's two lips end on different planes (socketOf). The names the keys had as geometric shapes
// stay, as other names for the same six.
const KNOB = (() => {
  const K = {
    // one round head on a narrow neck
    bulb: { rise: 0.9, swell: 0.3, o: [[-0.46, -0.9], [-0.6, -0.52], [-1.0, -0.1], [-0.96, 0.5], [-0.5, 0.96], [0.14, 1.04], [0.74, 0.78], [1.02, 0.2], [0.86, -0.34], [0.52, -0.6], [0.44, -0.9]] },
    // broad and low, leaning: one shoulder raised and standing out over its foot, a flat top falling to a lower end, no dent
    slab: { rise: 0.48, swell: 0.3, o: [[-0.9, -0.48], [-1.23, -0.2], [-1.27, 0.26], [-0.95, 0.66], [-0.4, 0.66], [0.14, 0.6], [0.66, 0.48], [1.08, 0.3], [1.26, -0.04], [1.14, -0.48]] },
    // tall and narrow, leaning a little
    finger: { rise: 0.72, swell: 0.04, o: [[-0.55, -0.72], [-0.53, 0.0], [-0.44, 0.66], [-0.24, 1.17], [0.13, 1.42], [0.46, 1.17], [0.49, 0.64], [0.43, 0.0], [0.51, -0.72]] },
    // a thick nub bent over to one side: a straight back, a blunt end with a slanting chin under it. Its tip is a J:
    // the lip on the bent side stops at the nub's end, 0.8 r short of the lip along its back
    hook: { rise: 0.72, swell: 0.1, step: { from: -0.5, to: 0.3, by: 0.8 }, o: [[-0.72, -0.72], [-0.8, -0.12], [-0.8, 0.4], [-0.58, 0.88], [-0.14, 1.14], [0.4, 1.14], [0.88, 0.94], [1.16, 0.6], [1.12, 0.22], [0.82, 0.02], [0.56, -0.12], [0.46, -0.72]] },
    // two unequal humps set close: one broad and high, one narrow and lower, a shallow open notch between them
    twin: { rise: 0.66, swell: 0.26, o: [[-1.12, -0.66], [-1.2, -0.05], [-1.16, 0.54], [-0.9, 0.98], [-0.48, 1.14], [-0.08, 1.0], [0.16, 0.7], [0.34, 0.6], [0.56, 0.76], [0.82, 0.8], [1.06, 0.58], [1.18, 0.1], [1.14, -0.66]] },
    // a narrow peak on a broad foot, its flanks hollow
    bell: { rise: 0.7, swell: 0.5, o: [[-0.96, -0.7], [-0.95, -0.36], [-0.68, -0.14], [-0.46, 0.24], [-0.42, 0.86], [-0.04, 1.26], [0.36, 0.92], [0.44, 0.3], [0.68, -0.1], [0.95, -0.3], [0.98, -0.7]] },
  };
  return Object.freeze({ ...K, circle: K.bulb, square: K.slab, triangle: K.finger, diamond: K.hook, star: K.twin, pentagon: K.bell });
})();
const knobOf = (shape) => { const K = KNOB[shape]; if (!K) throw new Error(`focus: no key shape "${shape}"`); return K; };
const riseOf = (shape) => knobOf(shape).rise;
/** a knob's points about its centre, its crown toward +v: closed across its foot or, with root, drawn out under the
 *  foot to both sides, into what carries it */
function knobPts(K, root = false) {
  const o = K.o, a = o[0], b = o[o.length - 1], f = -K.rise;
  if (!root) return [...o, [b[0] * 0.45, f - 0.05], [a[0] * 0.45, f - 0.05]];
  const out = (u) => Math.sign(u) * Math.min(Math.abs(u) + 0.24, 1.3);
  return [[out(a[0]), f - 0.13], ...o, [out(b[0]), f - 0.13], [b[0] * 0.5, f - 0.25], [a[0] * 0.5, f - 0.25]];
}
/**
 * The outline of a clone's knob about (x, y), its crown toward ang, filling about the circle of radius r (path data):
 * 'bulb' (one round head on a narrow neck) | 'slab' (broad and low, one shoulder raised) | 'finger' (tall and narrow) |
 * 'hook' (a thick nub bent over to one side) | 'twin' (two unequal humps set close) | 'bell' (a narrow peak on a broad foot); or, in
 * that order, by the names they had as geometric shapes: 'circle' | 'square' | 'triangle' | 'diamond' | 'star' |
 * 'pentagon'. What cloneKey() and keyPin() draw and cloneSocket() is cut to. root: true draws its foot out to both
 * sides, as where it stands on a peptide or a protein.
 */
export function cloneKeyD(shape, x, y, r, ang = -90, { root = false } = {}) {
  const c = Math.cos(ang * D2R), s = Math.sin(ang * D2R);
  return blobD(knobPts(knobOf(shape), root).map(([u, v]) => [x + (v * c - u * s) * r, y + (v * s + u * c) * r]));
}
/** the knob as a polygon in a socket's frame: about the origin, its crown toward +y */
const knobPoly = (shape, r) => I.flat(I.spline(knobPts(knobOf(shape)).map(([u, v]) => [-u * r, v * r]), true, 0.5), 4);
const turnOf = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
/** the convex hull of points, in order */
function hullOf(pts) {
  const P = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), lo = [], up = [];
  for (const q of P) { while (lo.length > 1 && turnOf(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (let i = P.length - 1; i >= 0; i--) { const q = P[i]; while (up.length > 1 && turnOf(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
/** a convex polygon grown, round at its corners, by w(t) for the outward direction t (radians) */
function grown(H, w) {
  const n = H.length, out = [], sg = I.polyArea(H) > 0 ? 1 : -1;
  const nrm = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return Math.atan2((-sg * dx) / l, (sg * dy) / l); };
  for (let i = 0; i < n; i++) {
    const b = H[i], a1 = nrm(H[(i + n - 1) % n], b);
    let da = nrm(b, H[(i + 1) % n]) - a1;
    while (da > Math.PI) da -= 2 * Math.PI;
    while (da < -Math.PI) da += 2 * Math.PI;
    const k = Math.max(1, Math.ceil(Math.abs(da) / 0.3));
    for (let j = 0; j <= k; j++) { const t = a1 + (da * j) / k, d = w(t); out.push([b[0] + d * Math.cos(t), b[1] + d * Math.sin(t)]); }
  }
  return out;
}
/** a closed polygon with its flat sides swelled, by k of the way to a circle about the origin: a head, not a box */
function swelled(P, k) {
  const out = [], top = Math.max(...P.map((q) => Math.hypot(q[0], q[1])));
  P.forEach((a, i) => { const b = P[(i + 1) % P.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (top * 0.12))); for (let j = 0; j < n; j++) { const u = a[0] + ((b[0] - a[0]) * j) / n, v = a[1] + ((b[1] - a[1]) * j) / n, h = Math.hypot(u, v), f = (h + (top - h) * k) / h; out.push([u * f, v * f]); } });
  return out;
}
/** a polyline without the points that lie within eps of the line through their neighbours */
function thinned(P, eps) {
  const out = [P[0]];
  for (let i = 1; i < P.length - 1; i++) {
    const a = out[out.length - 1], b = P[i], c = P[i + 1], l = Math.hypot(c[0] - a[0], c[1] - a[1]);
    if (l < 1e-6 || Math.abs(turnOf(a, b, c)) / l > eps) out.push(b);
  }
  out.push(P[P.length - 1]);
  return out;
}
/** the stretch of a closed polygon on the far side of the line y = yf (y > yf), from where it crosses to where it crosses back */
function beyond(P, yf) {
  const n = P.length, cut = (a, b) => { const t = (yf - a[1]) / (b[1] - a[1]); return [a[0] + (b[0] - a[0]) * t, yf]; };
  let i0 = 0;
  while (i0 < n && !(P[(i0 + n - 1) % n][1] <= yf && P[i0][1] > yf)) i0++;
  if (i0 === n) return null;
  const run = [cut(P[(i0 + n - 1) % n], P[i0])];
  for (let k = 0; k < n; k++) { const q = P[(i0 + k) % n]; if (q[1] <= yf) { run.push(cut(P[(i0 + k - 1) % n], q)); break; } run.push(q); }
  return run;
}
/** the point c along a polyline from its start, and the index of the first vertex beyond it */
function walked(P, c) {
  let left = c;
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l > left) return { pt: [a[0] + ((b[0] - a[0]) * left) / l, a[1] + ((b[1] - a[1]) * left) / l], i };
    left -= l;
  }
  return { pt: P[P.length - 1], i: P.length };
}
/** the pale floor that lies in a hollow: along its wall (run: a line from just inside one lip round the inside to just
 *  inside the other) and back from one end to the other in a line that sags into the hollow → { pool, rim } (points:
 *  the floor's polygon, and its free edge alone) */
function floorIn(run, r) {
  const a = run[run.length - 1], b = run[0], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L];
  const far = run.reduce((m, q) => { const d = (q[0] - a[0]) * n[0] + (q[1] - a[1]) * n[1]; return Math.abs(d) > Math.abs(m) ? d : m; }, 0);
  const sag = Math.sign(far) * Math.min(0.34 * r, 0.45 * Math.abs(far), 0.4 * L);
  const rim = [a, ...[1, 2, 3, 4, 5, 6, 7].map((i) => { const k = sag * Math.sin((Math.PI * i) / 8); return [a[0] + ((b[0] - a[0]) * i) / 8 + n[0] * k, a[1] + ((b[1] - a[1]) * i) / 8 + n[1] * k]; }), b];
  return { pool: [...run, ...rim.slice(1, -1)], rim };
}
/**
 * The pale floor of an empty hollow that a figure draws itself, as cloneSocket() and clonePin() draw a lined cup's: it lies in
 * the hollow and stops short of the mouth in a line that sags inward, so no pale patch stands across the mouth or past the
 * lips. bay: the hollow's polygon from one lip round the inside to the other (a cloneSocket's first child holds one);
 * r: the key's radius. → { pool, rim } (points: the floor's polygon; its free edge alone, for a drawn line where the
 * hollow is large)
 */
export function hollowFloor(bay, r) {
  const c = Math.max(0.4, 0.26 * r), a = walked(bay, c), b = walked([...bay].reverse(), c);
  return floorIn([a.pt, ...bay.slice(a.i, bay.length - b.i), b.pt], r);
}
/**
 * A socket's tip in its own frame: the seat at the origin, the mouth toward -y, the tip's body behind it (+y).
 * The mouth is a plane, or for a knob with `step` two planes: the lip on the knob's bent side ends `by` r farther in
 * than the other, so that side of the knob stays open and the tip is a J.
 * → { d(map), floor(map), flat, pool(map), whole(map), shade(map, L), lining(map), edge(map), back, half, face }: d writes the tip's outline
 *   through a point map, floor the socket's own area (a polygon from the left lip round the inside to the right one), flat (only
 *   with a stepped mouth) that area as far as the one plane of the longer lip, pool the pale floor that lies in a lined cup,
 *   short of its mouth, whole the knob it is cut for as far as the mouth, shade the strip of that knob in the shadow of the
 *   wall toward the light, lining a band on the wall's side of the hollow, from just inside one lip to just inside the
 *   other, and edge the hollow's own line between them; back: how far behind the seat the body ends (where a stalk or an
 *   arm joins it); half: its half-width; face: how far the longer lip stands before the seat
 */
function socketOf(shape, r) {
  return I.memo(`socket/${shape}/${fx(r)}`, () => {
    const K = knobOf(shape), yf = -(K.rise - 0.1) * r, ws = Math.max(1.3, FIT.wall * r), wb = Math.max(1.8, FIT.crown * r), eps = Math.max(0.02, 0.005 * r);
    // the wall: thinnest beside the socket, thickening round to the crown behind it (+y)
    const w = (t) => ws + (wb - ws) * Math.max(0, Math.sin(t)) ** 1.5;
    const key = knobPoly(shape, r * FIT.slack);
    // how far in the mouth lies at x, over the plane of the lip that reaches farthest: nothing, or with `step` a rise
    // of `by` r that falls inside the mouth, between the lips (from and to: where it begins and ends across the knob)
    const st = K.step, lift = st ? (x) => { const t = clamp((-x / r - st.from) / (st.to - st.from), 0, 1); return st.by * r * t * t * (3 - 2 * t); } : () => 0;
    /** the stretch of a closed polygon inside the mouth */
    const cut = (P) => { const q = beyond(st ? P.map(([x, y]) => [x, y - lift(x)]) : P, yf); return st ? q.map(([x, y]) => [x, y + lift(x)]) : q; };
    let bay = thinned(cut(key), eps), body = thinned(cut(swelled(grown(hullOf(key), w), K.swell)), eps);
    // the sign shown in an empty socket: the knob itself, a hair inside the socket
    const sign = thinned(knobPoly(shape, r * 0.94), eps), leftFirst = (q) => (q[0][0] > q[q.length - 1][0] ? q.reverse() : q), wall = leftFirst(cut(sign));
    const flat = st ? leftFirst(thinned(beyond(key, yf), eps)) : null;   // the hollow as far as the longer lip's plane
    bay = leftFirst(bay);         // from the left lip, round the inside, to the right
    if (body[0][0] < body[body.length - 1][0]) body = body.reverse();      // from the right lip, round the back, to the left
    const lip = Math.min(bay[0][0] - body[body.length - 1][0], body[0][0] - bay[bay.length - 1][0]);
    const c = Math.max(0.4, Math.min(0.26 * r, lip * 0.46)), yb = Math.max(...body.map((q) => q[1])), half = Math.max(...body.map((q) => Math.abs(q[0])));
    const yl = bay[0][1], yr = bay[bay.length - 1][1];   // the two lips' planes
    const b0 = walked(bay, c), b1 = walked([...bay].reverse(), c), o0 = walked(body, c), o1 = walked([...body].reverse(), c);
    const nb = bay.length, no = body.length;
    // left lip → mouth corner → round the bay → mouth corner → right lip → round the back → left lip; the four
    // corners on the mouth's plane are rounded through themselves
    const seq = [['M', [body[no - 1][0] + c, yl]], ['L', [bay[0][0] - c, yl]], ['Q', bay[0], b0.pt],
      ...bay.slice(b0.i, nb - b1.i).map((q) => ['L', q]), ['L', b1.pt], ['Q', bay[nb - 1], [bay[nb - 1][0] + c, yr]],
      ['L', [body[0][0] - c, yr]], ['Q', body[0], o0.pt], ...body.slice(o0.i, no - o1.i).map((q) => ['L', q]), ['L', o1.pt], ['Q', body[no - 1], [body[no - 1][0] + c, yl]]];
    const P = (map, v) => { const m = map(v); return `${fx(m[0])},${fx(m[1])}`; };
    // the hollow's wall between the lips' rounded corners, and how thick the lining lies on it: thickest at the floor
    const run = thinned([b0.pt, ...bay.slice(b0.i, nb - b1.i), b1.pt], Math.max(0.05, 0.02 * r)), deep = Math.max(...bay.map((q) => q[1])), thick = Math.max(0.8, FIT.lining * r);
    const lined = run.map((q) => thick * (0.6 + 0.4 * clamp((q[1] - yf) / (deep - yf), 0, 1)));
    // a lined cup's pale floor lies in the cup, between the lining's ends, and not across its mouth
    const { pool } = floorIn(run, r);
    const normal = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
    return {
      d: (map) => seq.map(([k, ...q]) => k + q.map((v) => P(map, v)).join(' ')).join('') + 'Z',
      floor: (map) => `M${bay.map((v) => P(map, v)).join('L')}Z`,
      flat: flat && ((map) => `M${flat.map((v) => P(map, v)).join('L')}Z`),
      pool: (map) => `M${pool.map((v) => P(map, v)).join('L')}Z`,
      whole: (map) => `M${wall.map((v) => P(map, v)).join('L')}Z`,
      // a band along the sign's edge inside the tip, at each point as deep as the edge there faces the light (L, in the tip's frame)
      shade: (map, L) => {
        const n = wall.length, inner = wall.map((q, i) => { const [nx, ny] = normal(wall[Math.max(0, i - 1)], wall[Math.min(n - 1, i + 1)]), k = Math.max(0, 0.36 * r * (nx * L[0] + ny * L[1])); return [q[0] - nx * k, Math.max(yf + lift(q[0]), q[1] - ny * k)]; });
        return `M${[...wall, ...inner.reverse()].map((v) => P(map, v)).join('L')}Z`;
      },
      // one piece for each stretch of the wall, and one more where the wall turns away from the hollow: all wound one way, so that they fill as one
      lining: (map) => run.slice(1).map((b, i) => {
        const a = run[i], n = normal(a, b), m = i + 2 < run.length ? normal(b, run[i + 2]) : n, da = lined[i], db = lined[i + 1], at = (q, u, k) => [q[0] + u[0] * k, q[1] + u[1] * k];
        return `M${[a, b, at(b, n, db), at(a, n, da)].map((v) => P(map, v)).join('L')}Z${n[0] * m[1] - n[1] * m[0] < -0.02 ? `M${[b, at(b, m, db), at(b, n, db)].map((v) => P(map, v)).join('L')}Z` : ''}`;
      }).join(''),
      edge: (map) => `M${run.map((v) => P(map, v)).join('L')}`,
      back: yb, half, face: -yf,
    };
  });
}
/** a point map from a pin's frame (foot or seat at the origin, -y pointing out along ang) to the page */
const framed = (x, y, ang) => { const a = (ang + 90) * D2R, c = Math.cos(a), s = Math.sin(a); return ([u, v]) => [x + u * c - v * s, y + u * s + v * c]; };

/**
 * clone key (rule 13): the knob a receptor reads, one of the six uneven outlines of cloneKeyD(), in the pen's line with
 * wash and shade. A receptor's own key is gold; the piece it fits is in its own role ('hot', 'virus'). The same
 * outline on both means they fit: cloneSocket() draws the receptor's tip cut to match. Its crown points up by default
 * (asked for by the name 'triangle', down).
 *   base   true: the knob rises along ang from an organic head (the protein that carries it), which begins at
 *          the knob's foot, so the whole knob stands clear of it
 * → the knob's group (with base: the group holding both; its last child is the knob's)
 */
export function cloneKey(p, { x, y, r, shape, role = 'gold', ang = shape === 'triangle' ? 90 : -90, base = false, emph = 'subject' }) {
  const set = quiet(setOf(role), emph), R = { lit: set.base, sh: mix(set.base, set.deep, 0.7), ink: inkAt(emph) }, lw = clamp(r / 4.5, 0.8, 1.3);
  if (!base) return solid(p, cloneKeyD(shape, x, y, r, ang), R, { size: 2 * r, line: true, lw }).grp;
  const grp = g(p, { class: 'fk-key' }), map = framed(x, y, ang);
  solid(grp, headD(r, riseOf(shape), map), { lit: mix(set.base, set.paper, 0.5), sh: mix(set.base, set.deep, 0.3), ink: R.ink }, { size: 2 * r, line: true, lw });
  solid(grp, cloneKeyD(shape, x, y, r, ang, { root: true }), R, { size: 2 * r, line: true, lw });
  return grp;
}
/** the organic head a key rises from, in the key's frame (the key's centre at the origin, rising toward -y): it begins
 *  `rise` r behind the centre */
const HEAD = [[0, 0], [0.62, 0.05], [1.22, 0.31], [1.46, 0.81], [1.2, 1.37], [0.5, 1.65], [-0.4, 1.67], [-1.14, 1.43], [-1.46, 0.87], [-1.26, 0.33], [-0.64, 0.05]];
const headD = (r, rise, map) => blobD(HEAD.map(([u, v]) => map([u * r, (v + rise) * r])));

/**
 * The receptor's side of a clone key: a tip whose socket is cut to the knob's outline, opening toward ang. The socket
 * holds all of the knob but its foot and the tip's wall follows it, so the tip alone shows which key it takes. A
 * cloneKey() of the same shape and r drawn over it at the seat, pointing the other way (ang + 180), sits in it; a
 * key of another shape visibly does not. (x, y) is the seat (the seated key's centre); or give `back`, the point
 * where the receptor's arm ends, and the tip is set on it. The tip is 2.6 r ('finger') to 4.1 r across and reaches up
 * to 0.8 r beyond the seat. The hook's tip is a J: one lip runs the length of the nub's back, the other curls round
 * the nub's end and stops there.
 *   role    the tip's tone: default gold, the tone of every binding site (an antibody's arm, a B-cell receptor)
 *   lined   true: a T-cell receptor's cup: the tip in `role` (give the receptor's blue), its hollow lined in orange
 *           gold, thickest at the floor, and open at the mouth
 *   floor   true: an empty socket shows what it is cut for. Unlined, the knob as far as the mouth in a pale tint of
 *           the tip's own tone, with a narrow shade under the wall toward the light and a fine line across the mouth
 *           (from r 5 the tip's own orange, not ink): a place kept for that key, not a key already held. Lined, a
 *           pale floor inside the lining that stops short of the mouth in a line sagging into the cup. Nothing pale
 *           lies past the lips. 'dark' makes the hollow a pit in the tip's own hue; false leaves it open to what lies
 *           under it (for a key drawn before its socket)
 * → { grp, seat, back, lips, half } (back: where the arm joins the tip; lips: the middle of its mouth, on the plane of
 *   its longer lip; half: its half-width). With floor on an unlined socket, grp's first child is the hollow's own
 *   polygon, from the left lip round the inside to the right, both ends on one plane (for the hook, whose lips are
 *   unequal, the hollow as far as the longer lip's plane, unpainted, and the painted floor follows it). A figure
 *   that draws its own tip round that polygon takes its pale floor from hollowFloor().
 */
export function cloneSocket(p, { x, y, r, shape, role = 'gold', ang = -90, back = null, floor = true, lined = false, emph = 'subject' }) {
  const set = quiet(setOf(role), emph), gold = lined ? quiet(MOL.cdr, emph) : set, lw = clamp(r / 4.5, 0.8, 1.3), G = socketOf(shape, r), ink = inkAt(emph);
  if (back) [x, y] = polar(back[0], back[1], G.back, ang);
  const grp = g(p, { class: 'fk-key fk-socket' }), map = framed(x, y, ang);
  if (floor) socketFloor(grp, G, map, gold, floor, lined);
  solid(grp, G.d(map), { lit: set.base, sh: mix(set.base, set.deep, 0.7), ink }, { size: 2.4 * r, line: true, lw });
  if (lined) socketLining(grp, G, map, gold, { r, ink });
  else if (floor && floor !== 'dark') socketSign(grp, G, map, set, { r, ang, ink });
  return { grp, seat: [x, y], back: polar(x, y, -G.back, ang), lips: polar(x, y, G.face, ang), half: G.half };
}
/** the floor of a socket, under its tip: pale (a lined cup's a little deeper in tone, to stand off the paper, and short of the mouth), or a dark pit.
 *  Where the mouth is stepped, an unlined socket's first child is the unpainted polygon of the hollow up to one plane (see cloneSocket). */
const socketFloor = (grp, G, map, set, floor, lined = false) => {
  if (G.flat && !lined) el('path', { d: G.flat(map), fill: 'none' }, grp);
  return el('path', { d: lined ? G.pool(map) : G.floor(map), fill: floor === 'dark' ? mix(set.core, PEN, 0.3) : lined ? mix(set.base, set.paper, 0.72) : set.paper }, grp);
};
/** the sign in an empty socket, over its tip so that the lips' ink does not eat into it: the knob it is cut for as far as the
 *  mouth, pale, in a fine line that closes it across the mouth (ink; the tip's own hue where the socket is large), shaded
 *  under the wall toward the light */
function socketSign(grp, G, map, set, { r, ang, ink }) {
  el('path', { d: G.whole(map), fill: set.paper, stroke: r >= 5 ? mix(set.base, set.deep, 0.75) : mix(ink, set.core, 0.3), 'stroke-width': fx(clamp(0.2 * r, 0.6, 1)), 'stroke-linejoin': 'round' }, grp);
  if (r >= 2.4) el('path', { d: G.shade(map, I.lightIn(ang + 90)), fill: mix(set.paper, set.base, 0.4) }, grp);
}
/** a cup's lining, over its tip: the orange gold of the loops that read the peptide, on the wall's side of the hollow;
 *  from r 5 the hollow's own edge in a fine line */
function socketLining(grp, G, map, gold, { r, ink }) {
  el('path', { d: G.lining(map), fill: gold.base }, grp);
  if (r >= 5) el('path', { d: G.edge(map), fill: 'none', stroke: mix(ink, gold.core, 0.3), 'stroke-width': fx(clamp(r / 11, 0.6, 0.9)), 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, grp);
}

/**
 * A clone's receptor at cell scale, its tip cut to its clone's key (cloneSocket). A T cell's is the cup every T-cell
 * receptor is at this scale: the receptor's blue, its hollow lined in orange gold. A B cell's (role 'ab') is an arm
 * in the antibody's ochre ending in an orange-gold tip. The stalk is len long; the seat, where a keyPin's knob of the
 * same shape and r sits, is len + 2.6 r from the membrane whatever the shape, and the lips reach up to 0.8 r beyond
 * it. Draw the peptide's pin after it: a seated knob lies over the socket's floor.
 *   role   the receptor's own tone: default the T-cell receptor's blue; 'ab' for a B-cell receptor
 *   lined  the cup lined in gold (default: every role but 'ab'), or the tip all gold on a stalk in the role's tone
 *   floor  true (the hollow pale), 'dark' or false, as cloneSocket's
 * → { grp, tipEl, seat, tip, head, reach } (tipEl: the tip's group, cup and lining; seat and head: the seat; tip: the lips)
 */
export function clonePin(p, { x, y, ang, len = 4, r = 2.6, shape = 'circle', role = null, lined = role !== 'ab', floor = true, emph = 'subject' }) {
  const e = emphOf(emph), ink = inkAt(e), R = REACH.clone({ len, r }), lw = penW(R.tip), c = quiet(role ? setOf(role) : MOL.tcrb, e), gold = quiet(MOL.cdr, e);
  const G = socketOf(shape, r), grp = pinG(p), at = along(x, y, ang), seat = at(R.dock), sh = Math.max(0.9, 0.34 * r), map = framed(seat[0], seat[1], ang);
  const own = mix(c.base, c.deep, 0.15), body = lined ? { lit: own, sh: mix(c.base, c.deep, 0.75) } : { lit: gold.base, sh: mix(gold.base, gold.deep, 0.7) };
  inked(grp, placed(D('M', -sh, 0.7, 'L', -sh, -(R.dock - G.back + 0.6), 'L', sh, -(R.dock - G.back + 0.6), 'L', sh, 0.7, 'Z'), x, y, ang), own, ink, lw);
  if (floor) socketFloor(grp, G, map, gold, floor, lined);
  const d = G.d(map), tipEl = g(grp);
  if (r >= 5) solid(tipEl, d, { ...body, ink }, { size: 2.4 * r, line: true, lw }); else inked(tipEl, d, body.lit, ink, lw);
  if (lined) socketLining(tipEl, G, map, gold, { r, ink });
  else if (floor && floor !== 'dark') socketSign(grp, G, map, gold, { r, ang, ink });
  return { grp, tipEl, seat, tip: at(R.tip), head: seat, reach: R };
}

/**
 * A keyed peptide at cell scale: MHC's platform on its stalk and, in its groove, a peptide whose raised part is the
 * knob of the clone that reads it (cloneKeyD's six), in the peptide's role ('hot': a tumour or viral peptide; 'pep':
 * one of the cell's own). The stalk is len long and the knob, of radius r, is centred len + 1.15 r from the membrane.
 *   mhc    true (default), 2 (class II: two stalks), or false: no MHC, the knob rising from a head in its own pale
 *          tone on a stalk (a piece of a pathogen's surface, an antigen a B-cell receptor reads)
 * → { grp, key, head, tip, reach } (key: the knob's element, the group's last child; head: its centre, where a
 *   clonePin's seat goes; tip: len + 2.3 r)
 */
export function keyPin(p, { x, y, ang, len = 5, r = 3.5, shape = 'circle', role = 'hot', mhc = true, emph = 'subject' }) {
  const e = emphOf(emph), ink = inkAt(e), R = REACH.key({ len, r }), lw = penW(R.tip), pt = quiet(setOf(role), e);
  const c = mhc ? quiet(mhc === 2 ? MOL.mhc2a : MOL.mhc, e) : null;
  const grp = pinG(p), at = along(x, y, ang), head = at(R.head);
  const body = I.memo(`pin/key/${fx(len)}/${fx(r)}/${mhc}/${shape}`, () => {
    const top = -(len + (FIT.knob - riseOf(shape)) * r), bot = -Math.max(len - 0.85 * r, 0.3 * len), hw = R.half, sh = Math.max(0.7, 0.26 * r), dip = top + Math.min(0.22 * r, (bot - top) * 0.3);
    if (!mhc) {   // a rounded head, no hollow
      const ph = bot - top;
      return D('M', -sh, 0.7, 'L', -sh, bot, 'C', -hw * 0.6, bot - ph * 0.02, -hw * 1.05, bot - ph * 0.3, -hw, bot - ph * 0.62, 'C', -hw * 0.95, top + ph * 0.04, -hw * 0.5, top, 0, top,
        'C', hw * 0.5, top, hw * 0.95, top + ph * 0.04, hw, bot - ph * 0.62, 'C', hw * 1.05, bot - ph * 0.3, hw * 0.6, bot - ph * 0.02, sh, bot, 'L', sh, 0.7, 'Z');
    }
    return (mhc === 2 ? platform2D : platformD)(sh, bot, top, dip, hw);
  });
  inked(grp, placed(body, x, y, ang), c ? mix(c.base, c.deep, 0.3) : mix(pt.base, pt.paper, 0.5), ink, lw);
  const key = inked(grp, cloneKeyD(shape, head[0], head[1], r, ang, { root: true }), role === 'pep' ? mix(pt.base, pt.deep, 0.35) : pt.base, ink, lw);
  return { grp, key, head, tip: at(R.tip), reach: R };
}

// ------------------------------------------------------------------ the drug sign, antibodies at cell scale
/**
 * The drug sign (docs/aggregate/FIGURE-AUDIT.md §4 rule 9): a drug antibody's hinge is drawn dark, in
 * the deep umber of its label (ROLE.knot), flat. The hinge is the fork of strands that joins the arms
 * to the stem, so the sign is part of the molecule and the fork stays open; the domains keep their
 * tones, free for what a figure shows there (mouse-derived parts, the two arms of a bispecific).
 *   at molecular scale   the hinge strands, KNOT.strand(s) wide (igg, adc); on a format with no hinge,
 *                        the linker (engager)
 *   at cell scale        a Y's hinge (yPin): its crossed strands, or under size 10 the joint itself, dark a little way into
 *                        each limb; the stem keeps the arms' ochre at every size. An engagerBridge's linker, KNOT.link(h) wide
 * A natural antibody's hinge is pale and thin. For a drug antibody drawn any other way, drugHinge()
 * draws the strands.
 */
export const KNOT = Object.freeze({
  /** width of the dark hinge strands at s px per nm (the pale strands of a natural antibody are 0.3 s) */
  strand: (s) => Math.min(7, Math.max(2, 0.5 * s)),
  /** width of an engagerBridge's dark linker, its blocks h thick */
  link: (h) => Math.max(2.4, 0.4 * h),
  /** radius of drugKnot()'s node, where a bespoke form has no strand to darken: never wider than the
   *  sign's own line (at molecular scale, on a Y of that size, on a bridge h thick) */
  mol: (s) => Math.min(5, Math.max(2, 0.45 * s)),
  pin: (size) => Math.min(3, Math.max(1.4, 0.21 * size)),
  bridge: (h) => Math.max(1.6, 0.3 * h),
});
/**
 * The dark hinge of a drug antibody drawn outside igg(): strands from the hinge point `from` to each
 * point of `tos` (where a heavy chain's first domain begins), w px wide (KNOT.strand(s)), round-ended.
 * Draw it under the domains. → the group (class fk-knot)
 */
export function drugHinge(p, from, tos, { w = 4 } = {}) {
  const grp = g(p, { class: 'fk-knot' });
  for (const t of tos) el('line', { x1: from[0], y1: from[1], x2: t[0], y2: t[1], stroke: ROLE.knot.lit, 'stroke-width': w, 'stroke-linecap': 'round' }, grp);
  return grp;
}
/** A round node in the sign's tone, for a bespoke drug form with no strand to darken (a point where
 *  linkers meet). Keep it small: r from KNOT.mol(s), KNOT.pin(size) or KNOT.bridge(h). Where the form
 *  has a hinge, draw drugHinge() instead. → the circle (class fk-knot) */
export function drugKnot(p, { x, y, r }) {
  return el('circle', { cx: x, cy: y, r, fill: ROLE.knot.lit, class: 'fk-knot' }, p);
}

// the outer end of an antibody's arm, [along the arm, across it: + the outer side]: its two variable domains, the heavy
// chain's and the light one's, and the binding loops. An engager's arm is the same pair
const HV = [[4.5, -0.75], [5.1, -1.5], [6.1, -1.72], [7.1, -1.4], [7.55, -0.6], [7.2, 0.22], [6.3, 0.55], [5.2, 0.42], [4.55, -0.05]];
const LV = [[4.6, 0.65], [5.2, -0.1], [6.3, -0.2], [7.25, 0.25], [7.5, 0.95], [6.9, 1.62], [5.8, 1.76], [4.9, 1.38]];
const TIP = [[6.3, -1.2], [7.2, -1.55], [8.05, -1.4], [8.4, -0.75], [8.16, -0.1], [8.5, 0.55], [8.15, 1.35], [7.2, 1.64], [6.3, 1.3]];
/**
 * A small antibody's outlines, for a Y. Each arm is two lobes end to end (its constant and its variable domains) with a
 * waist between and the binding loops at its end; the stem, as long as an arm and no wider, is two lobes; the three
 * meet at a bare hinge. Hinge at the origin, the arms toward +y, `half` degrees off the axis and 8.14 ka long; the stem
 * toward -y, 7 ky long, kx its breadth. Chains, in two degrees of detail:
 *   arms, foot, cap            each arm, neck and all, and the stem as one waisted outline, and the arms' ends
 *   heavy, light, stem, tip    each lobe a heavy half with the light one's paler edge showing past it on the outer
 *                              side, the stem in two heavy halves, the loops
 */
const antibodyOf = (half, ka, kx, ky) => I.memo(`pin/antibody/${half}/${ka}/${kx}/${ky}`, () => {
  // an arm's lobes as [along the arm, across it: + the outer side]
  const HC = [[1.95, -0.55], [2.5, -1.2], [3.4, -1.42], [4.4, -1.2], [4.85, -0.5], [4.6, 0.3], [3.7, 0.62], [2.6, 0.5], [2.0, 0.05]];
  const LC = [[2.4, 0.45], [2.95, -0.2], [4.0, -0.2], [4.75, 0.35], [4.7, 1.05], [4.0, 1.5], [3.0, 1.4], [2.45, 0.95]];
  const C2 = [[0.3, 1.7], [0.95, 1.45], [1.55, 1.95], [1.68, 2.95], [1.4, 3.85], [0.75, 4.15], [0.2, 3.6], [0.1, 2.6]];
  const C3 = [[0.05, 4.1], [0.75, 3.6], [1.5, 4.0], [1.78, 5.1], [1.45, 6.4], [0.65, 7.05], [-0.1, 6.55], [-0.12, 5.3]];
  const ARM = [[-0.4, -0.6], [0.8, -0.86], [2.0, -1.06], [3.1, -1.2], [4.5, -0.84], [5.8, -1.26], [6.9, -1.34], [7.8, -1.0], [8.14, 0], [7.8, 1.0], [6.9, 1.34], [5.8, 1.26], [4.5, 0.84], [3.1, 1.2], [2.0, 1.06], [0.8, 0.86], [-0.4, 0.6]];
  const FOOT = [[0.7, -0.5], [0.86, 0.8], [1.08, 1.7], [1.18, 2.6], [0.88, 3.8], [1.24, 4.9], [1.26, 5.9], [0.85, 6.85], [-0.85, 6.85], [-1.26, 5.9], [-1.24, 4.9], [-0.88, 3.8], [-1.18, 2.6], [-1.08, 1.7], [-0.86, 0.8], [-0.7, -0.5]];
  const CAP = [[6.3, -0.9], [6.9, -1.34], [7.8, -1.0], [8.14, 0], [7.8, 1.0], [6.9, 1.34], [6.3, 0.9], [6.6, 0]];
  const a = half * D2R, c = Math.cos(a), n = Math.sin(a);
  // the mirrored half runs the other way round its outline, so that where two halves lap neither cuts a hole in the other
  const run = (pts, sd) => I.spline(sd < 0 ? pts.reverse() : pts, true, 0.5);
  const arm = (pts, sd) => run(pts.map(([t, w]) => [sd * (t * n + w * c) * ka, (t * c - w * n) * ka]), sd), fc = (pts, sd = 1) => run(pts.map(([u, v]) => [sd * u * kx, -v * ky]), sd);
  const both = (f, pts) => [f(pts, -1), f(pts, 1)];
  return { arms: both(arm, ARM), foot: [fc(FOOT)], cap: both(arm, CAP), stem: [...both(fc, C3), ...both(fc, C2)], tip: both(arm, TIP), light: [...both(arm, LC), ...both(arm, LV)], heavy: [...both(arm, HC), ...both(arm, HV)] };
});
/** such an antibody painted: one contour, the binding ends in orange gold, the arms' light and heavy halves, the stem.
 *  put sets its chains in the group's frame; s: px per unit there */
function antibody(grp, Y, put, { s, lw, ink, ang, e }) {
  const c = quiet(MOL.heavy, e);
  return lobes(grp, [{ chs: put(Y.tip), set: quiet(MOL.cdr, e), shade: false }, { chs: put(Y.light), set: quiet(MOL.light, e), shade: false }, { chs: put(Y.stem), set: c }, { chs: put(Y.heavy), set: c }], { lw, ink, L: I.lightIn(ang + 90), depth: 0.75 * s });
}
/** the same in one piece, for a natural Y too small for its chains: one contour, the arms and the stem in one wash, the
 *  binding ends in orange gold. → its casing */
function antibodyPlain(grp, Y, put, { lw, ink, e }) {
  const c = quiet(MOL.heavy, e), wash = mix(c.base, c.deep, 0.15), d = (chs) => I.chainsD(put(chs), 2);
  const all = d([...Y.arms, ...Y.foot]), casing = el('path', { d: all, fill: ink, stroke: ink, 'stroke-width': fx(2 * lw), 'stroke-linejoin': 'round', class: 'fk-pen' }, grp);
  el('path', { d: all, fill: wash }, grp);
  el('path', { d: d(Y.cap), fill: quiet(MOL.cdr, e).base }, grp);
  return casing;
}

/**
 * Y: an antibody at cell scale. (x, y) is its hinge: the two arms (what binds) reach back toward the
 * cell by 6/7 of size and 5.5/7 of it to either side, the stem (Fc) points out along ang by size. Place the
 * hinge at edge(deg, len + size).
 * variant 'drug' (the medicine): the drug sign, its hinge dark umber, the stem ochre like the arms. From size 10 it is a small
 * antibody: two lobes to an arm, each a heavy and a light half, a stem of two lobes as long as an arm, and the dark hinge between
 * them; smaller, plain strokes, dark where the three meet.
 * variant 'antibody' (a natural one, its hinge a thread): plain strokes while it is small; from size 9.5 the arms and the stem
 * each swell into their two lobes and the binding ends are gold; from size 13.5 (25 px tall) the small antibody.
 * lobed: true | false draws it as the small antibody, or as plain strokes, at any size (default by size): for a figure
 * whose Ys stand on both sides of the step and should be of one kind.
 * tip: [x, y] places it bound by one arm instead: that arm's end stands on the point and the arm
 * points out along ang (the target's outward normal there), so the Y leans, its other arm free and its
 * stem 42.5° off the normal; arm 1 (default) is the arm on the left as the stem points up, 2 the other.
 * → { grp, casing, knot, at } (casing: the ink under it, the group's first child, a stroked path in plain strokes and a filled
 *   contour in lobes; knot: a drug's dark hinge, one stroked path, null on a natural antibody; at: { hinge, stem, sign,
 *   tip, arms }: the hinge, the middle of the stem, the drug sign (the hinge: where a drug's leader ends), the stem's end and the
 *   two arms' ends; bound by one arm, also at.arm, its end)
 */
export function yPin(p, { x, y, ang, size = 7, variant = 'drug', tip = null, arm = 1, lobed = null, emph = 'subject' }) {
  const drug = variant === 'drug', e = emphOf(emph), ink = inkAt(e), c = quiet(MOL.heavy, e);
  const s = size / 7, bound = tip, reach = REACH.y({ size });
  if (tip) {
    [x, y] = polar(tip[0], tip[1], Math.hypot(5.5, 6) * s, ang);
    ang += (arm === 2 ? 1 : -1) * (Math.atan2(5.5, 6) / D2R);
  }
  const grp = g(p, { class: 'fk-pin', transform: `translate(${fx(x)},${fx(y)}) rotate(${fx(ang + 90)})` });
  const lw = clamp(size / 9, 0.8, 1.3), w = Math.max(1.4, 2.3 * s), sand = mix(c.base, c.deep, 0.18), rich = reach.tip >= RICH.waist;
  const a = { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
  const arms = D('M', 0, 0, 'L', -5.5 * s, 6 * s, 'M', 0, 0, 'L', 5.5 * s, 6 * s), stem = D('M', 0, 0, 'L', 0, -7 * s);
  const knotCol = e >= 0.999 ? ROLE.knot.lit : mix(ROLE.knot.lit, PAPER, (1 - e) * 0.6);
  const at = along(x, y, ang), handles = { hinge: [x, y], stem: at(3.5 * s), tip: at(7 * s), arms: [at(-6 * s, -5.5 * s), at(-6 * s, 5.5 * s)], ...(bound ? { arm: bound } : {}) };
  const small = !(lobed ?? (drug ? size >= 10 : reach.tip >= RICH.tall));
  handles.sign = handles.hinge;
  const put = (chs) => chs.map((ch) => I.mapChain(ch, ([u, v]) => [u * s, v * s]));
  if (!small) {
    const { casing } = antibody(grp, antibodyOf(42.5, 0.98, 1, 1), put, { s, lw: clamp(size / 11, 0.85, 1.3), ink, ang, e });
    const hinge = D('M', -1.7 * s, 1.8 * s, 'Q', -0.2 * s, 0.3 * s, -0.75 * s, -1.9 * s, 'M', 1.7 * s, 1.8 * s, 'Q', 0.2 * s, 0.3 * s, 0.75 * s, -1.9 * s);
    if (!drug) el('path', { ...a, d: hinge, stroke: ink, 'stroke-width': fx(0.6 * s + 1.4 * lw) }, grp);
    const strands = el('path', { ...a, d: hinge, stroke: drug ? knotCol : c.deep, 'stroke-width': fx((drug ? 1.35 : 0.6) * s), ...(drug ? { class: 'fk-knot' } : {}) }, grp);
    return { grp, casing, knot: drug ? strands : null, at: handles, reach };
  }
  if (rich && !drug && lobed !== false) return { grp, casing: antibodyPlain(grp, antibodyOf(42.5, 0.98, 1, 1), put, { lw, ink, e }), knot: null, at: handles, reach };
  const casing = el('path', { ...a, d: stem + arms, stroke: ink, 'stroke-width': fx(w + 2 * lw) }, grp);
  el('path', { ...a, d: stem + arms, stroke: sand, 'stroke-width': fx(w) }, grp);
  if (rich) {
    // each arm's two domains and the stem's parted by a hairline; the binding ends orange gold
    const tick = (ux, uy, t) => D('M', ux * t - uy * w * 0.5, uy * t + ux * w * 0.5, 'L', ux * t + uy * w * 0.5, uy * t - ux * w * 0.5), k = 1 / Math.hypot(5.5, 6);
    el('path', { d: tick(-5.5 * k, 6 * k, 4.3 * s) + tick(5.5 * k, 6 * k, 4.3 * s) + tick(0, -1, 3.6 * s), fill: 'none', stroke: mix(ink, c.core, 0.35), 'stroke-width': fx(lw * 0.6) }, grp);
    el('path', { ...a, d: D('M', -5.06 * s, 5.52 * s, 'L', -5.5 * s, 6 * s, 'M', 5.06 * s, 5.52 * s, 'L', 5.5 * s, 6 * s), stroke: quiet(MOL.cdr, e).base, 'stroke-width': fx(w) }, grp);
  }
  const kn = 1.5 * s, knot = drug ? el('path', { ...a, d: D('M', -0.68 * kn, 0.74 * kn, 'L', 0, 0, 'L', 0.68 * kn, 0.74 * kn, 'M', 0, 0, 'L', 0, -kn), stroke: knotCol, 'stroke-width': fx(w * 0.92), class: 'fk-knot' }, grp) : null;
  return { grp, casing, knot, at: handles, reach };
}

// an engager's arm too small to show its two domains apart: their outline alone, two lobes side by side with a cleft between their ends
const ARM_SMALL = [[4.75, 0.02], [4.6, -0.8], [5.3, -1.55], [6.7, -1.8], [8.0, -1.5], [8.42, -0.86], [7.98, -0.34], [7.96, 0.24], [8.46, 0.78], [8.1, 1.5], [6.9, 1.74], [5.5, 1.5], [4.7, 0.85]];
/**
 * T-cell engager at cell scale (the bispecific antibody that bridges a T cell to a target's surface protein): two scFv arms
 * from (x1, y1) on the T cell's side to (x2, y2) on the target's, on a short linker drawn dark: an engager has no hinge, so
 * its linker carries the drug sign. The arms grip two different things and differ in tone: the T cell's ochre, the target's
 * cream (`tones`, two tone sets or role names, gives others: a T-cell receptor's blue for the far arm of tebentafusp). h: the
 * arms' thickness. While h is under 11 or an arm under 12 px long it is one flat shape with a cleft at its bound end; larger, the outer end of an antibody's
 * arm, a heavy chain's variable domain with the light one's paler beside it and their loops orange gold at the end it binds by.
 * molecules.js engager() is the same molecule at molecular scale.
 * → the group, with `arms` ([the T cell's, the target's]: a group each; a fill set on one tones the whole arm) and `linker` on it
 */
export function engagerBridge(p, { x1, y1, x2, y2, h = 7, tones = [MOL.heavy, MOL.light], emph = 'subject' }) {
  const e = emphOf(emph), ink = inkAt(e), L = Math.hypot(x2 - x1, y2 - y1), rich = h >= 11 && L * 0.42 >= 12, al = rich ? Math.min(L * 0.42, h * 1.5) : Math.min(L * 0.37, h * 1.2), lw = clamp(h / 7, 0.85, 1.2);
  const grp = g(p, { class: 'fk-engager' }), turn = Math.atan2(y2 - y1, x2 - x1) / D2R, sets = tones.map((t) => quiet(setOf(t), e));
  // (the linker runs from inside one arm to inside the other)
  const kl = (0.55 * al) / (L || 1), lk = (t) => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t], [la, lb] = [lk(kl), lk(1 - kl)];
  grp.linker = el('line', { x1: la[0], y1: la[1], x2: lb[0], y2: lb[1], stroke: e >= 0.999 ? ROLE.knot.lit : mix(ROLE.knot.lit, PAPER, (1 - e) * 0.6), 'stroke-width': KNOT.link(h), class: 'fk-knot' }, grp);
  // an arm from its bound end (0) back along the bridge: the second lies the other way round, so the two are not mirror images
  const kx = al / (rich ? 4 : 3.7), ky = h / (rich ? 3.5 : 3.4), arm = (x, y, deg, parts) => { const f = framed(x, y, deg - 90); return parts.map((P) => I.spline(P.map(([t, w]) => f([(8.4 - t) * kx, w * ky])), true, 0.5)); };
  const A = [[x1, y1, turn], [x2, y2, turn + 180]].map((q) => arm(...q, rich ? [TIP, LV, HV] : [ARM_SMALL]));
  if (rich) el('path', { d: contourD(A.flat(), lw, I.LIGHT), fill: ink, class: 'fk-pen' }, grp);
  const gold = quiet(MOL.cdr, e);
  grp.arms = A.map((chs, i) => {
    const c = sets[i], a = g(grp, { fill: c.base }), d = chs.map((ch) => I.toD(ch, 2));
    if (!rich) { el('path', { d: d[0], stroke: ink, 'stroke-width': fx(lw), 'stroke-linejoin': 'round' }, a); return a; }
    // the light domain is the arm's tone under a film of paper, so that both take a fill set on the arm
    const fine = { stroke: mix(ink, c.core, 0.45), 'stroke-width': fx(lw * 0.55), 'stroke-linejoin': 'round' };
    el('path', { d: d[0], fill: gold.base, ...fine }, a);
    el('path', { d: d[1] }, a);
    el('path', { d: d[1], fill: PAPER, 'fill-opacity': 0.42, ...fine }, a);
    el('path', { d: d[2], ...fine }, a);
    el('path', { d: I.halfTone([chs[2]], I.LIGHT, 0.26 * h), fill: ink, opacity: 0.2, 'fill-rule': 'evenodd' }, a);
    return a;
  });
  return grp;
}

// ------------------------------------------------------------------ exhaustion (chapter 5's vocabulary)
// The marks of an exhausted killer T cell's family, drawn on the cell they describe: signs, in the pen's line.
// (x, y) for TOX and TCF1 is the nucleus centre (a cell's at.nucleus, or a dividing cell's at.halves[i].nuc) and r
// the cell's radius (a daughter's half-width), so they scale with the cell. The two differ in kind as well as in
// place: TOX a short row of paper bars across the nucleus's rim, upper left; TCF1 one solid body, lower right.
/** TOX, the factor that commits a T cell to the exhausted family: four paper bars side by side, a tally, their outer ends
 *  on the nuclear rim. → the group, with `at` on it: the row's middle, for a leader */
export function toxMark(p, { x, y, r }) {
  const grp = g(p, { class: 'fk-sign' }), w = Math.max(1.8, 0.088 * r), h = Math.max(4.4, 0.27 * r), step = w + Math.max(1.3, 0.06 * r), R1 = 0.49 * r, mid = 232, at = along(x, y, mid);
  let d = '';
  for (let i = 0; i < 4; i++) { const off = (i - 1.5) * step, k = [0.8, 1, 0.94, 0.72][i], [cx, cy] = at(Math.sqrt(R1 * R1 - off * off) - (h * k) / 2, off); d += placed(rrect(0, 0, w, h * k, w * 0.45), cx, cy, mid); }
  el('path', { d, fill: INK.paper, stroke: PEN, 'stroke-width': fx(clamp(r * 0.03, 0.55, 0.9)), 'stroke-linejoin': 'round' }, grp);
  grp.at = at(R1 - h / 2);
  return grp;
}
/** TCF1, kept by the stem-like reserve: one solid body in pale viridian on the chromatin, outlined.
 *  → the group, with `at` on it: its centre */
export function tcf1Mark(p, { x, y, r }) {
  const grp = g(p, { class: 'fk-sign' }), k = Math.max(3.8, r * 0.21), cx = x + 0.3 * r, cy = y + 0.26 * r;
  el('path', { d: blobD(turned(TCF, cx, cy, 0, k)), fill: mix(MOL.go.paper, MOL.go.base, 0.12), stroke: PEN, 'stroke-width': fx(clamp(r * 0.036, 0.8, 1.1)), 'stroke-linejoin': 'round' }, grp);
  grp.at = [cx, cy];
  return grp;
}
const TCF = [[-1.0, 0.12], [-0.72, -0.62], [-0.02, -0.92], [0.72, -0.66], [1.02, 0.06], [0.66, 0.78], [-0.1, 0.98], [-0.78, 0.74]];
// the padlock's body, in shares of half its width about its middle: full-bellied, no two sides alike
const LOCK = [[-0.72, -0.52], [0, -0.6], [0.74, -0.5], [0.98, 0.02], [0.92, 0.62], [0.6, 0.94], [0, 1.02], [-0.62, 0.94], [-0.94, 0.6], [-0.98, 0]];
/** a padlock, "terminal (TCF1 lost)", for a key or a table and never on or beside a drawn cell, which shows it in its nucleus:
 *  a bent shackle and a full-bellied body in the exhausted cell's slate, leaning a little; (x, y) is the body's middle, k its size */
export function lockMark(p, { x, y, k = 5.5 }) {
  const grp = g(p, { class: 'fk-sign' }), q = 0.86 * k, tilt = -7, f = framed(x, y, tilt - 90), t = cellSet('exhausted').nuc, lw = clamp(q / 6, 0.95, 1.3);
  const at = (d) => I.chainsD(I.parse(d).map((ch) => I.mapChain(ch, ([u, v]) => f([u * q, v * q]))), 2), body = I.spline(LOCK.map(([u, v]) => f([u * q, v * q])), true, 0.5), d = I.toD(body, 2);
  const bow = { d: at('M-.56-.3C-.66-1.95 .62-1.95 .54-.3'), fill: 'none', 'stroke-linecap': 'round' };
  el('path', { ...bow, stroke: PEN, 'stroke-width': fx(0.34 * q + 1.7 * lw) }, grp);
  el('path', { ...bow, stroke: mix(t.base, INK.paper, 0.55), 'stroke-width': fx(0.34 * q) }, grp);
  el('path', { d: contourD([body], lw, I.LIGHT), fill: PEN, class: 'fk-pen' }, grp);
  el('path', { d, fill: mix(t.base, INK.paper, 0.34) }, grp);
  el('path', { d: I.halfTone([body], I.LIGHT, 0.5 * q), fill: mix(t.deep, INK.paper, 0.2), 'fill-rule': 'evenodd' }, grp);
  el('path', { d: circleD(...f([0, 0.06 * q]), 0.2 * q) + at('M-.1 .1L-.17 .58H.17L.1 .1Z'), fill: PEN }, grp);
  return grp;
}

// ------------------------------------------------------------------ verdicts
/**
 * A verdict as a path (FIGURE-AUDIT §4 rule 10: never a glyph from a font): kind 'yes' (✓), 'partial'
 * (≈), 'varies' (~) or 'no' (✕), centred on (x, y), s px across. color: default ink ('no' in type-3, so a column
 * of them reads at a glance); w: the stroke. A function table's cells, or the sign inside a verdict disc.
 */
export function verdictMark(p, { x, y, kind = 'yes', s = 10, color = null, w = 1.8 }) {
  const col = color || (kind === 'no' ? INK.type3 : PEN);
  const a = { fill: 'none', stroke: col, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
  if (kind === 'yes') return el('path', { ...a, d: `M${fx(x - s * 0.45)},${fx(y + s * 0.02)}L${fx(x - s * 0.12)},${fx(y + s * 0.36)}L${fx(x + s * 0.5)},${fx(y - s * 0.42)}` }, p);
  if (kind === 'no') return el('path', { ...a, d: `M${fx(x - s * 0.36)},${fx(y - s * 0.36)}L${fx(x + s * 0.36)},${fx(y + s * 0.36)}M${fx(x + s * 0.36)},${fx(y - s * 0.36)}L${fx(x - s * 0.36)},${fx(y + s * 0.36)}` }, p);
  const wave = (dy) => `M${fx(x - s * 0.48)},${fx(y + dy)}C${fx(x - s * 0.22)},${fx(y + dy - s * 0.3)} ${fx(x + s * 0.0)},${fx(y + dy + s * 0.12)} ${fx(x + s * 0.02)},${fx(y + dy)}S${fx(x + s * 0.3)},${fx(y + dy - s * 0.26)} ${fx(x + s * 0.48)},${fx(y + dy - s * 0.04)}`;
  if (kind === 'varies') return el('path', { ...a, d: wave(s * 0.06) }, p);
  return el('path', { ...a, 'stroke-width': w * (1.6 / 1.8), d: wave(-s * 0.18) + wave(s * 0.2) }, p);
}
/**
 * A verdict disc: the verdict's sign in white on a disc that says it again in colour (rule 10: shape and colour):
 * 'yes' on the go signal's viridian, 'no' on the brake's carmine, 'partial' and 'varies' on slate. fill: one colour
 * for the disc instead (a row of verdicts that should not shout: INK.type, INK.type2). (x, y) its centre, r its
 * radius. A sign, so flat. → the group (class fk-verdict), with `disc` and `mark` on it
 */
export function verdictDisc(p, { x, y, r = 11, kind = 'yes', fill = null, w = null }) {
  const grp = g(p, { class: 'fk-sign fk-verdict' });
  grp.disc = el('circle', { cx: x, cy: y, r, fill: fill || (kind === 'yes' ? ROLE.go.lit : kind === 'no' ? ROLE.brake.lit : INK.type2) }, grp);
  grp.mark = verdictMark(grp, { x, y, kind, s: r, color: INK.white, w: w ?? Math.max(1.8, r * 0.18) });
  return grp;
}

// ------------------------------------------------------------------ blocked, stopped
/**
 * ⊣, a blocked step (rule 10), in the brake's carmine: a stem that runs along ang and ends on a bar. (x, y) is the
 * bar's centre, where the step is stopped; the stem (px) lies behind it, back along the way the step was going;
 * bar: the bar's length; w: the stem's width (the bar is a little heavier). On a route, give the route's heading
 * there as ang. A sign, so flat. → the group (class fk-block), with `stem` and `bar` (its two lines) on it
 */
export function blockMark(p, { x, y, ang = 0, stem = 20, bar = 16, w = 2.6, color = ROLE.brake.lit }) {
  const grp = g(p, { class: 'fk-sign fk-block' }), [sx, sy] = polar(x, y, -stem, ang), [ax, ay] = polar(x, y, bar / 2, ang + 90), [bx, by] = polar(x, y, bar / 2, ang - 90);
  const a = { stroke: color, 'stroke-linecap': 'round', fill: 'none' };
  grp.stem = el('line', { ...a, x1: sx, y1: sy, x2: x, y2: y, 'stroke-width': fx(w) }, grp);
  grp.bar = el('line', { ...a, x1: ax, y1: ay, x2: bx, y2: by, 'stroke-width': fx(w * 1.22) }, grp);
  return grp;
}
/** the same sign set on a thing that has been stopped (a virus that no longer multiplies): centred on (x, y) and
 *  s px across, pointing along ang. → blockMark's group */
export function stopMark(p, { x, y, s = 8, ang = 0, color = ROLE.brake.lit }) {
  const [bx, by] = polar(x, y, s * 0.25, ang);
  return blockMark(p, { x: bx, y: by, ang, stem: s * 0.97, bar: s * 1.1, w: Math.max(1.6, s * 0.22), color });
}

// ------------------------------------------------------------------ things of the clinic: a capsule, a scalpel, a syringe, a sample tube
// Drawn as things, small, in the pen's line; none of them is an antibody, so none takes the drug's ochre.
/**
 * A medicine taken by mouth: a capsule of two halves, one in `role` (default slate) and one pale, len long and w
 * across, centred on (x, y) and turned by ang (the coloured half toward ang + 180). From w 10 each half is a wash
 * with its shade; smaller, it is flat. → the group (class fk-capsule)
 */
export function capsule(p, { x, y, len = 14, w = 6.4, ang = -45, role = 'linker', emph = 'subject' }) {
  const e = emphOf(emph), ink = inkAt(e), c = quiet(setOf(role), e), grp = g(p, { class: 'fk-capsule' }), map = framed(x, y, ang - 90);
  // in its own frame the capsule lies along x: the pale half toward +x (ang), the coloured half toward -x
  const h = len / 2, r = w / 2, k = 0.5523 * r, P = (u, v) => { const q = map([u, v]); return `${fx(q[0])},${fx(q[1])}`; };
  const half = (sg) => `M${P(0, -r)}L${P(sg * (h - r), -r)}C${P(sg * (h - r + k), -r)} ${P(sg * h, -k)} ${P(sg * h, 0)}C${P(sg * h, k)} ${P(sg * (h - r + k), r)} ${P(sg * (h - r), r)}L${P(0, r)}Z`;
  const pale = { lit: mix(INK.paper, PAPER, 0.2), sh: mix(INK.paper, c.deep, 0.25), ink }, dark = { lit: mix(c.base, c.deep, 0.35), sh: mix(c.deep, c.core, 0.4), ink };
  const lw = clamp(w / 9, 0.9, 1.4);
  if (w >= 10) {
    solid(grp, half(1), pale, { size: w, line: true, lw });
    solid(grp, half(-1), dark, { size: w, line: true, lw });
  } else {
    inked(grp, half(1), pale.lit, ink, lw);
    inked(grp, half(-1), mix(c.deep, c.core, 0.35), ink, lw);
  }
  return grp;
}
/**
 * Surgery: a scalpel, its blade pale steel in the pen's line (a straight back, a curved belly), its slim handle
 * dark. (x, y) is its middle and it is 30 s long; ang turns it (default -38: the blade down to the left, as a hand
 * holds it). → the group (class fk-scalpel)
 */
export function scalpel(p, { x, y, s = 1, ang = -38, color = PEN }) {
  const grp = g(p, { class: 'fk-scalpel' }), map = framed(x, y, ang - 90), T = (d) => I.chainsD(I.parse(d).map((ch) => I.mapChain(ch, ([u, v]) => map([u * s, v * s]))), 2);
  const lw = clamp(s * 1.05, 0.9, 1.5);
  // drawn along x: the point at -14.6, the blade's back above and its belly below, the handle from -1 to 15.4
  inked(grp, T('M-1,-1.1L2,-1.5L13.4,-1.9C14.6,-1.9 15.4,-1 15.4,0C15.4,1 14.6,1.9 13.4,1.9L2,1.5L-1,1.1Z'), color, color, lw);
  inked(grp, T('M-14.6,1.5C-13.2,-0.5 -11.6,-1.8 -9.6,-2L-0.8,-1.5L-0.8,1.5C-3,3.1 -6,4.1 -9,3.8C-11.4,3.5 -13.4,2.7 -14.6,1.5Z'), mix(INK.paper, '#c3c8cd', 0.5), color, lw);
  return grp;
}
/**
 * An injection: a syringe pointing along ang, its needle's point 36 s beyond (x, y) and its plunger's thumb rest 44 s
 * behind; the barrel holds a fluid in `role` (default the virus's vermilion; any role or tone set). A thing, in the
 * pen's line. → { grp, tip } (tip: the needle's point)
 */
export function syringe(p, { x, y, ang = 26, s = 1, role = 'virus', emph = 'subject' }) {
  const e = emphOf(emph), ink = inkAt(e), c = quiet(setOf(role), e), steel = quiet(MOL.linker, e), grp = g(p, { class: 'fk-syringe' });
  const map = framed(x, y, ang - 90), T = (d) => I.chainsD(I.parse(d).map((ch) => I.mapChain(ch, ([u, v]) => map([u * s, v * s]))), 2), lw = clamp(s * 1.25, 0.9, 1.5);
  const a = { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
  // the needle, then the plunger's rod and thumb rest, under the barrel
  el('path', { ...a, d: T('M16,0L36,0'), stroke: ink, 'stroke-width': fx(Math.max(1, 1.3 * s)) }, grp);
  inked(grp, T('M-44,-7.2L-42,-7.2L-42,-1.3L-20,-1.3L-20,1.3L-42,1.3L-42,7.2L-44,7.2Q-45.6,7.2 -45.6,5.6L-45.6,-5.6Q-45.6,-7.2 -44,-7.2Z'), mix(steel.base, steel.paper, 0.5), ink, lw);
  // the barrel with its finger flange and the needle's hub; the fluid in it, up to the plunger's stopper
  inked(grp, T('M-24,-10L-22.4,-10L-22.4,-6.5L10,-6.5Q12,-6.5 12,-4.6L12,-3.2L17,-1.5L17,1.5L12,3.2L12,4.6Q12,6.5 10,6.5L-22.4,6.5L-22.4,10L-24,10Q-25.4,10 -25.4,8.6L-25.4,-8.6Q-25.4,-10 -24,-10Z'), mix(INK.paper, PAPER, 0.3), ink, lw);
  el('path', { d: T('M-15,-4.9L9.2,-4.9Q10.4,-4.9 10.4,-3.7L10.4,3.7Q10.4,4.9 9.2,4.9L-15,4.9Z'), fill: mix(c.base, c.paper, 0.25) }, grp);
  el('path', { d: T('M-18.6,-5.1L-15,-5.1L-15,5.1L-18.6,5.1Z'), fill: mix(steel.deep, steel.core, 0.5) }, grp);
  el('path', { ...a, d: T('M-9,-6.5L-9,-3.4M-2,-6.5L-2,-3.4M5,-6.5L5,-3.4'), stroke: ink, 'stroke-width': fx(Math.max(0.7, 0.8 * s)) }, grp);
  return { grp, tip: map([36 * s, 0]) };
}

/**
 * A sample tube: glass in the pen's line, round at the bottom, under a stopper. (x, y) is the top left corner of the
 * glass and the tube hangs w across and h long below it; ang turns it about that corner (-90: lying on its side).
 *   cap      the stopper's role (default a neutral stone), or false for an open tube
 *   liquid   a role or tone set for what it holds, filled to `level` (0 to 1) of its height; null: empty glass,
 *            for a figure that draws the contents itself
 * → { grp, inner, w, h } (inner: a group in the tube's own frame, x across 0 to w and y along 0 to h, drawn over the
 *   glass: put the contents there)
 */
export function vial(p, { x, y, w = 36, h = 112, ang = 0, cap = 'none', liquid = null, level = 0.7, emph = 'subject' }) {
  const e = emphOf(emph), ink = inkAt(e), r = w / 2, lw = clamp(w / 26, 1, 1.5);
  const grp = g(p, { class: 'fk-vial', transform: `translate(${fx(x)},${fx(y)})${ang ? ` rotate(${fx(ang)})` : ''}` });
  const glass = D('M', 0, 0, 'L', 0, h - r, 'A', r, r, 0, 0, 0, w, h - r, 'L', w, 0, 'Z');
  solid(grp, glass, { lit: mix(INK.paper, PAPER, 0.25), sh: mix(INK.paper, '#b9b3a6', 0.4), ink }, { size: w, line: true, lw, rot: ang });
  if (liquid) {
    const c = quiet(setOf(liquid), e), y0 = h * (1 - clamp(level, 0, 1)), i = lw + 0.6, ri = r - i;
    el('path', { d: D('M', i, y0, 'L', i, h - r, 'A', ri, ri, 0, 0, 0, w - i, h - r, 'L', w - i, y0, 'Q', r, y0 + Math.min(2.4, w * 0.07), i, y0, 'Z'), fill: mix(c.base, c.paper, 0.2), stroke: mix(c.deep, c.core, 0.3), 'stroke-width': 0.8, 'stroke-linejoin': 'round' }, grp);
  }
  const inner = g(grp);
  if (cap) {
    const c = quiet(setOf(cap), e), cw = w + Math.max(6, 0.26 * w), ch = Math.max(10, 0.58 * w);
    solid(grp, rrect(r, 1.5 - ch / 2, cw, ch, Math.min(4, ch * 0.22)), { lit: c.base, sh: mix(c.base, c.deep, 0.7), ink }, { size: ch, line: true, lw, rot: ang });
  }
  return { grp, inner, w, h };
}

// ------------------------------------------------------------------ signals
/**
 * a signal chip. sign +1: recognition or co-stimulation (viridian '+'); -1: a brake (carmine '-');
 * 0: unsigned, a molecule that is engaged but sends neither (CTLA-4 holding B7), in `color` (default the T cell's ink).
 *   state 'on'      a filled disc: the signal is sent
 *         'silent'  hollow, a paper disc in a rim with its sign in the signal's colour: engaged but sending nothing
 *                   (PD-1 bound to PD-L1 when there is no recognition signal to hold back). For sign 0, the chip's one
 *                   engaged state: a plain solid disc, with neither '+' nor '-' on it
 *         'off'     an empty dashed ring: no signal (blocked, or nothing bound)
 *   on: true | false: 'on' | 'off'.
 *   emph 'subject' (default) | 'context' | 'faint', or opacity: the value rule as opacity (EMPH), as on
 *   a molecule, for a chip that belongs to the context of a state
 * A sign, so it is flat: no wash, no shade, its strokes round-ended like the pen's.
 */
export function chip(p, { x, y, r = 11, sign = 1, on = true, state = null, color = null, emph = null, opacity = null }) {
  const st = state || (on ? 'on' : 'off');
  const o = emphOpacity(emph, opacity);
  const grp = g(p, { class: 'fk-chip', ...(o != null && o < 1 ? { opacity: o } : {}) });
  const col = color || (sign > 0 ? ROLE.go.lit : sign < 0 ? ROLE.brake.lit : ROLE.ink.lit);
  const a = r * 0.48, w = Math.max(1.6, r * 0.22);
  if (st === 'off') {
    el('circle', { cx: x, cy: y, r, fill: 'none', stroke: INK.lead, 'stroke-width': 1.2, 'stroke-dasharray': '3 3' }, grp);
    return grp;
  }
  const cap = r >= 7 ? 'round' : 'butt', line = (d, stroke, sw) => el('path', { d, fill: 'none', stroke, 'stroke-width': fx(sw), 'stroke-linecap': cap }, grp);
  const plus = `M${fx(x - a)},${fx(y)}H${fx(x + a)}${sign > 0 ? `M${fx(x)},${fx(y - a)}V${fx(y + a)}` : ''}`;
  if (!sign) {
    el('circle', { cx: x, cy: y, r, fill: col }, grp);
  } else if (st === 'on') {
    el('circle', { cx: x, cy: y, r, fill: col }, grp);
    line(plus, INK.white, w);
  } else {
    const rim = Math.max(1.3, r * 0.15);
    el('circle', { cx: x, cy: y, r: r - rim / 2, fill: INK.paper, stroke: col, 'stroke-width': fx(rim) }, grp);
    line(plus, col, w * 0.9);
  }
  return grp;
}

/**
 * The recognition ring (docs/aggregate/FIGURE-AUDIT.md §4 rule 5): a hairline ring in the recognizing
 * cell's line colour round a recognition contact, with the activating "+" chip beside it. Only
 * recognition pairs (TCR–MHC, CAR–antigen) get it.
 *   (x, y)  the contact (the peptide's head, say); r the ring's radius
 *   line    the recognizing cell's entity ('cd8', 'cd4', 'nk', ...: its tone's line) or a colour
 *   chip    true, or false to leave the chip out (a hero thumbnail); chipR its radius (default
 *           max(6, 0.8 r)); ang where it sits round the ring (screen degrees; default -45, upper right)
 * → { grp, ring, chip, place(ang) }: chip is the chip's group (null without one); place(ang) moves it
 *   round the ring without a redraw (a contact that moves, a chip that keeps clear of the cells).
 */
export function recognition(p, { x, y, r = 8, line = 'cd8', lw = 1.5, chip: withChip = true, chipR = null, ang = -45, gap = 4 }) {
  const grp = g(p, { class: 'fk-recognition' });
  const col = line[0] === '#' ? line : tone(line).line;
  const ring = el('circle', { cx: x, cy: y, r, fill: 'none', stroke: col, 'stroke-width': lw }, grp);
  if (!withChip) return { grp, ring, chip: null, place() {} };
  const cr = chipR ?? Math.max(6, r * 0.8);
  const chipG = g(grp);
  chip(chipG, { x: 0, y: 0, r: cr, sign: 1, state: 'on' });
  const place = (a) => {
    const [cx, cy] = polar(x, y, r + cr + gap, a);
    chipG.setAttribute('transform', `translate(${fx(cx)} ${fx(cy)})`);
  };
  place(ang);
  return { grp, ring, chip: chipG, place };
}

/** an arrow along pts (px) with an open or solid head; color defaults to the leader ink.
 *  → the group, with `shaft` (the line's path) and `head` (the head's path) on it */
export function arrow(p, pts, { color = INK.lead, w = 1, head = 6, solidHead = false } = {}) {
  const grp = g(p, { class: 'fk-arrow' });
  grp.shaft = el('path', { d: polyD(pts), fill: 'none', stroke: color, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, grp);
  const [a, b] = [pts[pts.length - 2], pts[pts.length - 1]];
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) / D2R;
  const l = polar(b[0], b[1], head, ang + 150), r = polar(b[0], b[1], head, ang - 150);
  grp.head = el('path', { d: polyD([l, b, r], solidHead), fill: solidHead ? color : 'none', stroke: color, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, grp);
  return grp;
}

// ------------------------------------------------------------------ the killer T cell's payload
const quietPay = (emph) => quiet(GRANULE, emph);
const CORE = [[1.0, 0.1], [0.62, 0.72], [-0.05, 0.86], [-0.62, 0.95], [-1.08, 0.4], [-0.86, -0.3], [-0.45, -0.6], [0.05, -1.0], [0.7, -0.78]];
/**
 * lytic granule: a ringed green body with a dense dark core, the same in kind at every size. Under r 8 it is a dark dot in
 * a thin green ring, thinner on one side: the core fills most of it and lies off the middle. From r 8 it shows what it
 * holds: the core an uneven mass to one side, and in the paler cortex past it two small vesicles, a larger and a smaller;
 * from r 16 a third, apart from them; its outline a little out of round. seed (default from its place and size) turns and
 * varies them, so that neighbours differ; set neighbours at unlike sizes too. docked: fused with the membrane at (x, y),
 * an open-necked dome inside the cell whose mouth faces the cleft (dir: the side the cleft is on, +1 below), its core
 * loosened into the contents that leave.
 */
export function granule(p, { x, y, r = 12, docked = false, dir = 1, seed = null, emph = 'subject' }) {
  const c = quietPay(emph), ink = inkAt(emph), lw = clamp(r / 9, 0.7, 1.2), grp = g(p, { class: 'fk-granule' });
  if (!docked) {
    const R = I.rng(seed ?? Math.round(Math.abs(x) * 13 + Math.abs(y) * 29 + r * 41) + 1), a0 = R() * 360, p1 = R() * 6.28;
    if (r >= 8) {
      const body = I.toD(I.polar(x, y, (t) => r * (0.985 + 0.028 * Math.sin(2 * t + p1) + 0.016 * Math.sin(3 * t + p1 * 2)), 12), 2);
      solid(grp, body, { lit: c.base, sh: mix(c.base, c.deep, 0.75), ink }, { size: 2 * r, line: true, lw });
      const [kx, ky] = polar(x, y, 0.26 * r, a0), k = r * (0.5 + 0.05 * R()), sd = R() < 0.5 ? -1 : 1;
      el('path', { d: blobD(turned(CORE, kx, ky, a0 + 40 * R(), k)), fill: c.core }, grp);
      // [angle from the core's side, distance, radius]: two on one flank, unlike; the third on the other
      let v = '';
      for (const [a, dd, q] of [[196, 0.6, 0.19], [138, 0.7, 0.095], [276, 0.76, 0.1]].slice(0, r >= 16 ? 3 : 2)) { const [vx, vy] = polar(x, y, r * dd, a0 + sd * a + 12 * (R() - 0.5)); v += circleD(vx, vy, r * q); }
      el('path', { d: v, fill: mix(c.base, c.paper, 0.72), stroke: mix(c.deep, c.core, 0.55), 'stroke-width': fx(lw * 0.6) }, grp);
    } else {
      const [kx, ky] = polar(x, y, 0.17 * r, a0);
      el('circle', { cx: x, cy: y, r, fill: mix(c.base, c.paper, 0.12), stroke: ink, 'stroke-width': fx(lw * (r < 4 ? 0.85 : 1)) }, grp);
      if (r >= 4.5) el('path', { d: I.toD(I.polar(kx, ky, (t) => 0.66 * r * (1 + 0.05 * Math.sin(2 * t + p1) + 0.05 * Math.sin(3 * t - p1)), 9), 2), fill: c.core }, grp);
      else if (r >= 1.6) el('circle', { cx: kx, cy: ky, r: r * 0.66, fill: c.core }, grp);
    }
    return grp;
  }
  const s = dir > 0 ? -1 : 1, Y = (k) => y + s * k * r, n = 0.56 * r;
  const d = D('M', x - n, Y(0), 'C', x - n * 1.1, Y(0.22), x - r * 1.04, Y(0.16), x - r, Y(0.52), 'C', x - r * 0.96, Y(0.92), x - r * 0.5, Y(1.06), x, Y(1.06),
    'C', x + r * 0.5, Y(1.06), x + r * 0.96, Y(0.92), x + r, Y(0.52), 'C', x + r * 1.04, Y(0.16), x + n * 1.1, Y(0.22), x + n, Y(0));
  inked(grp, d, mix(c.base, c.paper, 0.4), ink, lw);
  let dots = '';
  for (const [u, v, k] of [[-0.34, 0.62, 0.2], [0.3, 0.66, 0.17], [-0.02, 0.36, 0.16], [0.42, 0.3, 0.12]].slice(0, r >= 8 ? 4 : 3)) dots += circleD(x + u * r, Y(v), Math.max(0.8, k * r));
  el('path', { d: dots, fill: c.core }, grp);
  return grp;
}
/** perforin: one molecule, a broad head tapering to the foot that finds the membrane, 11 s long and about 4 s
 *  across (a pore is a ring of these). ang turns it. */
export function perforin(p, { x, y, ang = 0, s = 1, emph = 'subject' }) {
  const c = quiet(MOL.pfn, emph), ink = inkAt(emph);
  const d = I.memo(`perforin/${fx(s)}`, () => blobD([[0, -5.5], [1.55, -5.05], [2.3, -3.6], [2.05, -2.0], [1.05, -0.7], [0.95, 0.9], [1.4, 2.6], [1.3, 4.3], [0.55, 5.4], [-0.5, 5.4], [-1.2, 4.3], [-1.3, 2.6], [-0.95, 0.9], [-1.15, -0.7], [-2.1, -2.0], [-2.3, -3.6], [-1.55, -5.05]].map(([u, v]) => [u * s, v * s])));
  return inked(g(p, { class: 'fk-payload' }), placed(d, x, y, ang - 90), mix(c.base, c.deep, 0.45), ink, clamp(s * 0.8, 0.7, 1.1)).parentNode;
}
/** granzyme: a compact enzyme, two lobes about a light cleft, 9 s across, in a green well below perforin's in value, so that the
 *  two part in grey as well as by shape. (On the cover's night ground, where a dark body would sink, it is light with a dark cleft.) */
export function granzyme(p, { x, y, s = 1, emph = 'subject' }) {
  const c = quiet(MOL.gzb, emph), ink = inkAt(emph), grp = g(p, { class: 'fk-payload' }), night = heroOf(p) === 'deep';
  const d = I.memo(`granzyme/${fx(s)}`, () => blobD([[-0.9, -3.5], [0.6, -4.5], [3.0, -3.9], [4.6, -1.5], [4.3, 1.5], [2.6, 3.9], [0.3, 4.4], [-0.7, 3.4], [-2.4, 4.3], [-4.3, 2.6], [-4.6, -0.2], [-3.6, -2.9], [-2.0, -4.2]].map(([u, v]) => [u * s, v * s]), 0.45));
  inked(grp, placed(d, x, y, -90), night ? mix(c.base, c.deep, 0.3) : mix(c.deep, c.core, 0.45), ink, clamp(s * 0.8, 0.7, 1.1));
  if (s >= 1.3) el('path', { d: D('M', x - 0.9 * s, y - 3.4 * s, 'Q', x + 0.9 * s, y - 0.4 * s, x - 0.7 * s, y + 3.3 * s), fill: 'none', stroke: night ? mix(ink, c.core, 0.5) : mix(c.base, c.paper, 0.35), 'stroke-width': fx(clamp(s * 0.5, 0.6, 0.9)), 'stroke-linecap': 'round' }, grp);
  return grp;
}
/** perforin and granzymes crossing the cleft from (x, y), going dir (+1 down), over 88 s */
export function payload(p, { x, y, s = 1, dir = 1, emph = 'subject' }) {
  const grp = g(p);
  const pts = [[-10, 0, 'rod', 20], [6, 14, 'dia'], [-4, 32, 'dia'], [10, 46, 'rod', -15], [-8, 62, 'dia'], [4, 80, 'rod', 10]];
  for (const [dx, dy, k, a] of pts) {
    const cx = x + dx * s, cy = y + dir * dy * s;
    if (k === 'rod') perforin(grp, { x: cx, y: cy, ang: a, s, emph }); else granzyme(grp, { x: cx, y: cy, s, emph });
  }
  return grp;
}
/** perforin pore seen from above: a ring of n perforin subunits standing side by side, narrow staves, round an open channel
 *  through the membrane. n: by default 20 from r 16 (a real pore has about twenty or a few more), fewer in a smaller one */
export function pore(p, { x, y, r = 10, n = Math.round(clamp(1.25 * r, 9, 20)), emph = 'subject' }) {
  const c = quiet(MOL.pfn, emph), ink = inkAt(emph), grp = g(p, { class: 'fk-payload' }), lw = clamp(r / 12, 0.7, 1.2);
  const ri = r * 0.54, w = r - ri, half = Math.PI / n, line = clamp((half * (r + ri)) * 0.13, 0.35, lw * 0.8);   // line: between two staves
  let d = '', sh = '';
  for (let i = 0; i < n; i++) {
    const a0 = ((i + 0.5) * 2 * Math.PI) / n, q = (rr, da) => [x + rr * Math.cos(a0 + da), y + rr * Math.sin(a0 + da)];
    // each stave a wedge with a rounded back and a rounded edge toward the channel
    d += blobD([q(ri + w * 0.08, -half * 0.86), q(ri + w * 0.5, -half * 0.97), q(r * 0.95, -half * 0.86), q(r * 1.01, 0), q(r * 0.95, half * 0.86), q(ri + w * 0.5, half * 0.97), q(ri + w * 0.08, half * 0.86), q(ri - w * 0.02, 0)], 0.42);
    // the shade on the ring's far side from the light, and on its inner lip on the near side
    const lit = Math.cos(a0) * I.LIGHT[0] + Math.sin(a0) * I.LIGHT[1];
    if (lit < -0.15) sh += blobD([q(ri + w * 0.6, -half * 0.8), q(r * 0.93, -half * 0.7), q(r * 0.97, 0), q(r * 0.93, half * 0.7), q(ri + w * 0.6, half * 0.8)], 0.42);
    else if (lit > 0.35) sh += blobD([q(ri + w * 0.1, -half * 0.7), q(ri + w * 0.34, -half * 0.8), q(ri + w * 0.34, half * 0.8), q(ri + w * 0.1, half * 0.7), q(ri, 0)], 0.42);
  }
  el('circle', { cx: x, cy: y, r: ri * 1.04, fill: INK.paper }, grp);
  el('path', { d, fill: ink, stroke: ink, 'stroke-width': fx(2 * lw), 'stroke-linejoin': 'round', class: 'fk-pen' }, grp);
  el('path', { d, fill: mix(c.base, c.deep, 0.35), stroke: mix(ink, c.core, 0.45), 'stroke-width': fx(line), 'stroke-linejoin': 'round' }, grp);
  if (r >= 9 && sh) el('path', { d: sh, fill: mix(c.deep, c.core, 0.12), opacity: 0.6 }, grp);
  return grp;
}

// ------------------------------------------------------------------ cytokines and matrix
const turned = (pts, cx, cy, deg, k = 1) => { const a = deg * D2R, co = Math.cos(a) * k, si = Math.sin(a) * k; return pts.map(([u, v]) => [cx + u * co - v * si, cy + u * si + v * co]); };
const BEAN = [[1, 0.05], [0.72, 0.74], [0.02, 0.98], [-0.7, 0.72], [-1, 0], [-0.74, -0.7], [-0.08, -0.84], [0.3, -0.62], [0.78, -0.72]];
/** interferon-gamma: a dimer, two lobes wound into each other (the T cell's tint), 3.6 r across */
export function ifng(p, { x, y, r = 5, emph = 'subject' }) {
  const c = quiet(MOL.tcra, emph), ink = inkAt(emph), grp = g(p, { class: 'fk-messenger' });
  const lobe = (sd) => blobD(turned(BEAN, x + sd * r * 0.8, y, sd > 0 ? 200 : 20, r));
  inked(grp, lobe(-1), c.base, ink, clamp(r / 6, 0.7, 1));
  inked(grp, lobe(1), mix(c.base, c.deep, 0.55), ink, clamp(r / 6, 0.7, 1));
  return grp;
}
/** type I interferon (IFN-α/β, the antiviral alarm): a small bundle of helices seen from the side, in its sender's
 *  line (FIGURE-AUDIT §4 rule 12), its own sign: not a bean (a cytokine) and not a dimer (IFN-γ). 1.8 r long and
 *  1.4 r across, turned by ang. from: the sending cell's entity ('healthy', the infected body cell; 'dc', ...) */
export function ifn1(p, { x, y, r = 5, ang = 20, from = 'healthy', emph = 'subject' }) {
  const t = tone(from, 'subject'), ink = inkAt(emph), k = emphOf(emph);
  const fill = k >= 0.999 ? mix(t.line, t.lit, 0.4) : mix(mix(t.line, t.lit, 0.4), PAPER, (1 - k) * 0.6);
  const grp = g(p, { class: 'fk-messenger' });
  // three rods side by side, their ends out of step: one path, so the pen draws the lines between them
  const w = r * 0.48, h = r * 0.9, rod = (cx, y0, y1) => D('M', cx - w / 2, y0 + w / 2, 'A', w / 2, w / 2, 0, 0, 1, cx + w / 2, y0 + w / 2, 'L', cx + w / 2, y1 - w / 2, 'A', w / 2, w / 2, 0, 0, 1, cx - w / 2, y1 - w / 2, 'Z');
  inked(grp, placed(rod(-w * 0.98, -h * 0.82, h) + rod(w * 0.98, -h, h * 0.8) + rod(0, -h, h * 0.94), x, y, ang - 90), fill, ink, clamp(r / 7, 0.65, 1));
  return grp;
}
/** one of TGF-beta's two subunits, in shares of a about the dimer's middle; the other is the same turned half round */
const SUBUNIT = [[-0.62, 0.1], [-0.46, -0.5], [0.2, -0.78], [1.05, -1.16], [1.9, -1.1], [2.34, -0.42], [2.2, 0.38], [1.62, 0.8], [0.95, 0.66], [0.3, 0.72], [-0.32, 0.62]];
/**
 * TGF-beta: two like subunits, each a plump bean, that lie against each other by their inner halves, one the other turned
 * half round; 4.6 a wide, turned by ang about (x, y), in the olive of the suppressive cells that send it. Under a 7 it is lighter,
 * within a fine line of its own hue, as the cytokines beside it are; under a 2.6 two flat tones. (`color` is accepted and changes nothing.)
 * → the group, with rim(u, v) on it: the page point u a along the dimer and v a across it from its middle, for a leader or a
 *   drug's arm
 */
export function tgfb(p, { x, y, a = 3.2, ang = 0, color = null, emph = 'subject' }) {
  void color;
  const e = emphOf(emph), ink = inkAt(e), c = quiet(CELL.mdsc.nuc, e), grp = g(p, { class: 'fk-messenger' }), soft = a < 7, lw = clamp(a * 0.16, 0.7, soft ? 0.9 : 1.1), line = soft ? c.core : ink;
  for (const sd of [-1, 1]) {
    const ch = I.spline(turned(SUBUNIT, x, y, ang + (sd < 0 ? 180 : 0), a), true, 0.5), d = I.toD(ch, 2), lit = sd < 0 ? mix(c.base, soft ? c.paper : c.deep, soft ? 0.24 : 0.35) : mix(c.base, c.paper, soft ? 0.46 : 0.16);
    if (a < 2.6) { inked(grp, d, lit, line, lw); continue; }
    solid(grp, d, { lit, sh: soft ? mix(c.base, c.deep, 0.55) : mix(c.deep, c.core, 0.4), ink: line }, { size: 2 * a, e: 0.45 * a, line: true, lw });
    // the light along the edge that faces it
    if (a >= 3) el('path', { d: I.halfTone([I.offset(ch, -0.16 * a)], [-I.LIGHT[0], -I.LIGHT[1]], 0.16 * a), fill: mix(c.paper, lit, 0.2), 'fill-rule': 'evenodd' }, grp);
  }
  grp.rim = (u, v) => turned([[u, v]], x, y, ang, a)[0];
  return grp;
}
/**
 * collagen: n wavy fibres woven along the segment (x0, y0) → (x1, y1), about `gap` px apart across it: each a
 * ribbon in one of three warm tones with a deeper edge, waving out of step with its neighbours so that they cross.
 * dense: the barrier of an excluded tumour (deeper, thicker fibres). color: the fibres' own colour instead (their
 * edge; the ribbon a paler step of it). amp, wave: the waves' height and length.
 * → the group; its children, and `fibres` on it, are the fibres, one group each
 */
export function collagen(p, { x0, y0, x1, y1, n = 6, gap = 10, amp = 3.2, wave = 13, dense = false, color = null, emph = 'subject' }) {
  const grp = g(p, { class: 'fk-collagen' });
  const L = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / L, uy = (y1 - y0) / L, nx = -uy, ny = ux, c = quiet(COLLAGEN, emph), R = I.rng(n * 31 + 7);
  const k = emphOf(emph), own = color && (k >= 0.999 ? color : mix(color, PAPER, (1 - k) * 0.6));
  const tones = own ? [[mix(own, PAPER, 0.5), own], [mix(own, PAPER, 0.62), mix(own, PAPER, 0.12)], [mix(own, PAPER, 0.4), own]]
    : dense ? [[c.deep, mix(c.core, PEN, 0.25)], [mix(c.base, c.deep, 0.5), c.core], [mix(c.deep, c.core, 0.3), mix(c.core, PEN, 0.3)]]
      : [[c.base, mix(c.deep, c.core, 0.55)], [mix(c.base, c.paper, 0.4), c.deep], [mix(c.base, c.deep, 0.45), c.core]];
  const bw = dense ? 2.4 : 1.5, ew = dense ? 0.9 : 0.6, A = Math.max(amp, gap * 0.42);
  grp.fibres = [];
  for (let i = 0; i < n; i++) {
    const off = (i - (n - 1) / 2) * gap, ph = (i % 2 ? Math.PI : 0) + (R() - 0.5) * 1.6, wl = wave * (0.85 + R() * 0.5), a1 = A * (0.75 + R() * 0.5), ph2 = R() * 6.28, pts = [];
    for (let t = 0; t <= L + 0.01; t += Math.min(4, L / 6)) { const w = a1 * Math.sin(t / wl + ph) + a1 * 0.3 * Math.sin(t / (wl * 2.7) + ph2); pts.push([x0 + ux * t + nx * (off + w), y0 + uy * t + ny * (off + w)]); }
    const d = polyD(pts), [body, edge] = tones[i % 3], f = g(grp);
    el('path', { d, fill: 'none', stroke: edge, 'stroke-width': fx(bw + 2 * ew), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, f);
    el('path', { d, fill: 'none', stroke: body, 'stroke-width': fx(bw), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, f);
    grp.fibres.push(f);
  }
  return grp;
}

// ------------------------------------------------------------------ the tumour's suppressive molecules
/** lactic acid, which cancer cells release: a small bent chain of three beads in plum, about 3 r long (n of them,
 *  clustered round (x, y)) */
export function lactate(p, { x, y, r = 3.4, n = 1, emph = 'subject' }) {
  const grp = g(p, { class: 'fk-messenger' }), c = quiet(setOf('plum'), emph);
  const at = n === 1 ? [[0, 0]] : [[-7, 3], [4, -5], [6, 6], [-3, -8], [9, -1]].slice(0, n).map(([u, v]) => [u * r / 3.4, v * r / 3.4]);
  let d = '';
  at.forEach(([u, v], i) => { const b = r * 0.62; for (const [du, dv] of turned([[-1.25, 0.35], [0, -0.3], [1.25, 0.35]], x + u, y + v, i * 67 - 20, r * 0.62)) d += circleD(du, dv, b); });
  el('path', { d, fill: mix(c.base, c.paper, 0.2), stroke: c.deep, 'stroke-width': fx(clamp(r * 0.2, 0.5, 0.8)) }, grp);
  return grp;
}
/** adenosine, which slows T cells down: a purine's two fused rings, open, a six- and a five-membered ring that share a side, so
 *  that it is told from lactate's beads by shape; about 2.4 a across, turned by rot */
export function adenosine(p, { x, y, a = 4.4, rot = 0 }) {
  const h = 0.73 * a, q = 0.866 * h, six = [[q, -h / 2], [q, h / 2], [0, h], [-q, h / 2], [-q, -h / 2], [0, -h]], five = [[q, -h / 2], [q + 0.951 * h, -0.809 * h], [q + 1.539 * h, 0], [q + 0.951 * h, 0.809 * h], [q, h / 2]];
  return el('path', { d: [six, five].map((P) => polyD(turned(P.map(([u, v]) => [u - 0.36 * h, v]), x, y, rot), true)).join(''), fill: PAPER, stroke: INK.cond, 'stroke-width': fx(Math.max(1, h * 0.26)), 'stroke-linejoin': 'round' }, p);
}
/**
 * low oxygen (hypoxia): a regular stipple of fine dots over the region far from the blood supply, a
 * flat screen tone that marks a condition of the place. Regular, so it never reads as molecules (the
 * scattered lactate and adenosine drawn in the same region), and without an outline,
 * so it never reads as the off chip's dashed ring.
 * Pass pts (a closed polygon) or x, y, r for a disc (a key icon). compact: the phone layout's finer
 * pitch. pitch, dot: the grid spacing and dot radius (px), to override.
 * → the stipple's group (class fk-ground, data-fk-ground: ground, for the label audit)
 */
export function lowOxygen(p, { pts = null, x = 0, y = 0, r = 13, compact = false, pitch = null, dot: dr = null, color = INK.type3 } = {}) {
  const icon = !pts;
  const P = pitch ?? (icon ? Math.max(3.6, r / 3.2) : compact ? 6 : 9);
  const R = dr ?? (icon ? Math.max(0.75, P * 0.22) : compact ? 0.8 : 1.15);
  const poly = pts || null;
  const inside = poly ? (px, py) => I.inPoly(poly, px, py) : (px, py) => Math.hypot(px - x, py - y) <= r - R;
  const xs = poly ? poly.map((q) => q[0]) : [x - r, x + r], ys = poly ? poly.map((q) => q[1]) : [y - r, y + r];
  const [xa, xb, ya, yb] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  // a hex grid (rows offset by half a pitch), anchored on the region's centre so it sits symmetrically
  const cx = (xa + xb) / 2, cy = (ya + yb) / 2, rowH = P * 0.866;
  let d = '';
  for (let k = Math.floor((ya - cy) / rowH); cy + k * rowH <= yb; k++) {
    const py = cy + k * rowH, off = (k & 1) ? P / 2 : 0;
    for (let m = Math.floor((xa - cx - off) / P); cx + off + m * P <= xb; m++) {
      const px = cx + off + m * P;
      if (inside(px, py)) d += circleD(px, py, R);
    }
  }
  const grp = g(p, { class: 'fk-ground fk-lowo2', 'data-fk-ground': '' });
  if (d) el('path', { d, fill: color }, grp);
  return grp;
}

// ------------------------------------------------------------------ messengers and alarms
/**
 * cytokine: a small signalling protein, a bean in its sender's colour within a fine line of its own hue.
 * from: the sending cell's entity ('cd4', 'm1', 'dc', ...) or a hex. → its path
 */
export function cytokine(p, { x, y, r = 3, from = 'cd4', emph = 'subject' }) {
  const k = emphOf(emph), mid = from[0] === '#' ? from : ramp(from).mid, base = k >= 0.999 ? mid : mix(mid, PAPER, (1 - k) * 0.6);
  return el('path', { d: blobD(turned(BEAN, x, y, (x * 37 + y * 53) % 360, r * 0.93)), fill: base, stroke: mix(base, PEN, 0.5), 'stroke-width': fx(clamp(r * 0.2, 0.5, 0.9)), class: 'fk-messenger' }, p);
}
const CRUMBS = [[[1.08, 0.12], [0.16, 0.9], [-0.92, 0.52], [-0.84, -0.56], [0.42, -0.86]], [[1.14, -0.16], [-0.06, 0.82], [-1.0, 0.3], [-0.44, -0.8]], [[1.04, 0.42], [-0.6, 0.8], [-0.94, -0.42], [0.34, -0.78]]];
/** danger()'s crumbs: [along rot, across it, size] in shares of r, and how each is turned */
const SPILL = [[-0.61, -0.2, 0.37, 12], [0.02, 0.03, 0.27, 60], [-0.3, 0.52, 0.22, -20], [0.27, -0.48, 0.2, 35], [0.5, 0.4, 0.17, 80], [0.66, -0.08, 0.13, 10], [0.9, 0.3, 0.09, 50]];
/**
 * danger signal (DAMPs, what a cell spills when it dies messily): seven crumbs, no two alike, in the alarm's full yellow, the
 * largest behind and the rest smaller and smaller along rot. They fill the circle of radius r about (x, y), and one lies at its middle, for a
 * leader to end on.
 * → the group: one path
 */
export function danger(p, { x, y, r = 6, rot = 0, emph = 'subject' }) {
  const c = quiet(MOL.alarm, emph), ink = inkAt(emph), grp = g(p, { class: 'fk-messenger' });
  const d = SPILL.map(([u, v, k, a], i) => blobD(turned(CRUMBS[i % 3], ...turned([[u, v]], x, y, rot, r)[0], a + rot, k * r), 0.26)).join('');
  inked(grp, d, c.base, mix(ink, c.core, 0.35), clamp(r / 9, 0.6, 1));
  return grp;
}
