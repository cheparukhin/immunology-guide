// Focus kit · molecules drawn by their architecture, at molecular scale.
// Every molecule stands on its foot: (x, y) is where it leaves its cell's membrane (the membrane's
// outer face), s is px per nm, dir is the way it grows into the cleft (+1 down, from a cell above;
// -1 up, from a cell below). Sizes are nm (IG: a domain is 2.5 x 4.1 nm). With the membranes'
// outer faces SYN.gap * s apart, every pair meets: TCR loops on the peptide, PD-1 on PD-L1, CD8 on
// alpha3, CD4 on beta2. Each function returns { grp, at } with named points (px) for leaders.
//   opts common to all: { x, y, s = 10, dir, th = SYN.th (membrane, nm), tm = true (draw the chain
//   through the membrane), labels = 'auto' (domain names when a domain is >= 30 px wide), opacity }
import { el, g, fx, rrect, circleD, polyD, polar, D2R } from './svg.js';
import { ROLE, INK, roleOf, mix, ramp, emphOpacity } from './tokens.js';
import { IG, solid, igDomain, loopPath, loopHead, loop, helix, chain, contact } from './glyphs.js';
import { shapeD, KNOT } from './marks.js';

/** synapse geometry (nm): the gap between the two membranes' outer faces, membrane thickness */
export const SYN = Object.freeze({ gap: 18, th: 2.2, tcrTip: 10.25, mhcTop: 7.8, pdl1Top: 9.0, a3Mid: 2.55 });
/**
 * A synapse at s px per nm, centred on y = 0 (a molecular loupe's local units): the T cell's membrane
 * above, the other cell's below, their outer faces SYN.gap apart.
 * → { th (membrane thickness), yT, yB (the membranes' centre lines, for membrane()), yTf, yBf (their
 *   outer faces: the feet of the molecules, dir +1 from yTf, -1 from yBf), yChip (the signal-chip row
 *   inside the T cell, above its membrane) }
 */
export function synapseBands(s) {
  const th = SYN.th * s;
  const yT = -SYN.gap * s / 2 - th / 2, yB = SYN.gap * s / 2 + th / 2;
  return { th, yT, yB, yTf: yT + th / 2, yBf: yB - th / 2, yChip: yT - th / 2 - 2.8 * s };
}

function frame({ x, y, s = 10, dir = 1, th = SYN.th }) {
  return { X: (n) => x + n * s, Y: (u) => y + dir * u * s, s, dir, th, lw: Math.max(1, Math.min(1.6, 0.1 * s)), cw: IG.chain * s };
}
const showLabels = (labels, s) => (labels === 'auto' ? IG.w * s >= 30 : !!labels);
function dom(p, F, xn, u0, u1, role, label, labels, w = IG.w) {
  const { X, Y, s, lw } = F;
  return igDomain(p, { cx: X(xn), cy: (Y(u0) + Y(u1)) / 2, w: w * s, h: Math.abs(Y(u1) - Y(u0)), role, line: true, lw, label: showLabels(labels, s) ? label : null });
}
const stalk = (p, F, xn, u0, u1, color, w = F.cw) => chain(p, F.X(xn), F.Y(u0), F.X(xn), F.Y(u1), color, w);
const wrap = (parent, opacity, emph = null) => { const o = emphOpacity(emph, opacity); return g(parent, o != null && o < 1 ? { opacity: o } : {}); };

/**
 * Peptide in a groove: n beads from x0 to x1 (px) at y. kind 'self' | 'neo' (vermilion, with the
 * mutated residue raised toward the receptor at index `up`) | 'foreign' (all vermilion) | 'none'
 * (an empty groove, dashed). dir: the side the raised residue points to (-1 up).
 * shape 'circle' | 'square': with 'square' the residues of a peptide that is not the cell's own ('neo',
 * 'foreign') are squares, 0.82 r to a side's middle; a self peptide stays a string of round beads.
 */
export function peptide(parent, { x0, x1, y, r, n = 9, kind = 'self', up = null, dir = -1, shape = 'circle' }) {
  const grp = g(parent);
  const xs = Array.from({ length: n }, (_, i) => x0 + (i * (x1 - x0)) / (n - 1));
  if (kind === 'none') {
    for (const x of xs) el('circle', { cx: x, cy: y, r: r * 0.9, fill: 'none', stroke: INK.lead, 'stroke-width': 1, 'stroke-dasharray': '2 2' }, grp);
    return { grp, beads: xs.map((x) => [x, y]), top: [(x0 + x1) / 2, y + dir * r] };
  }
  const role = kind === 'self' ? 'pep' : 'hot';
  const bead = shape === 'square' && kind !== 'self' ? (x, yy, rr) => rrect(x, yy, 1.64 * rr, 1.64 * rr, 0) : circleD;
  el('line', { x1: x0, y1: y, x2: x1, y2: y, stroke: roleOf(role).sh, 'stroke-width': r * 0.7 }, grp);
  let d = xs.map((x) => bead(x, y, r)).join('');
  let top = [(x0 + x1) / 2, y + dir * r];
  if (kind === 'neo' && up != null) {
    const mx = xs[up];
    el('line', { x1: mx, y1: y, x2: mx, y2: y + dir * r * 2.1, stroke: roleOf('hot').lit, 'stroke-width': r * 0.6, 'stroke-linecap': 'round' }, grp);
    d += bead(mx, y + dir * r * 2.3, r * 0.92);
    top = [mx, y + dir * r * 3.2];
  }
  solid(grp, d, role, { size: 2 * r, e: Math.max(1, r * 0.35) });
  return { grp, beads: xs.map((x) => [x, y]), top };
}

// the alpha1-alpha2 (or alpha1-beta1) platform: floor, back helix, peptide, front helix
function platform(p, F, pep) {
  const { X, Y, s, lw } = F;
  solid(p, rrect(X(0), Y(5.6), 7.4 * s, 1.4 * s, 0.6 * s), 'self', { size: 1.4 * s, line: true, lw });
  // side view of the groove: the far helix behind the peptide, the near helix in front of its lower half
  helix(p, X(-3.4), X(3.4), Y(7.15), 1.15 * s, { role: 'self', lw: lw * 0.9 });
  const span = pep.long ? 4.4 : 2.9, n = pep.long ? 13 : 9;
  const P = peptide(p, { x0: X(-span), x1: X(span), y: Y(7.35), r: 0.45 * s, n, kind: pep.kind, up: pep.up ?? Math.floor(n / 2), dir: F.dir, shape: pep.shape });
  helix(p, X(-3.4), X(3.4), Y(6.45), 1.15 * s, { role: 'self', lw: lw * 0.9 });
  return P;
}

/** MHC class I: alpha3 (anchored) with beta2-microglobulin beside it, the alpha1-alpha2 groove and its peptide.
 *  peptide: 'self' | 'neo' | 'foreign' | 'none'; up: the raised residue's index (neo); shape: peptide()'s
 *  ('square': a peptide that is not the cell's own in square residues). */
export function mhc1(parent, { peptide: kind = 'self', up = null, shape = 'circle', labels = 'auto', tm = true, opacity, emph, ...o }) {
  const F = frame(o), grp = wrap(parent, opacity, emph);
  const R = ROLE.self;
  if (tm) stalk(grp, F, -1.35, -F.th - 0.2, 0.5, R.line);
  else stalk(grp, F, -1.35, 0, 0.5, R.line);
  stalk(grp, F, -1.35, 4.6, 4.95, R.line);
  dom(grp, F, -1.35, 0.5, 4.6, 'self', 'α3', labels);
  dom(grp, F, 1.35, 0.8, 4.3, 'self', 'β2m', labels);
  const P = platform(grp, F, { kind, up, shape });
  const { X, Y, s, dir } = F;
  // contacts: where the receptor's loops meet the peptide (either side of a raised residue)
  const cy = kind === 'neo' ? P.top[1] + dir * 0.15 * s : Y(7.8);
  const contacts = [-0.55, 0.55].map((dx) => [P.top[0] + dx * s, cy]);
  return { grp, at: { foot: [X(-1.35), Y(0)], a3: [X(-1.35), Y(2.55)], a3Side: [X(-2.6), Y(2.55)], b2m: [X(1.35), Y(2.55)], floor: [X(0), Y(5.6)], groove: [X(0), Y(7.35)], peptide: P.beads, top: P.top, contacts } };
}

/** MHC class II: alpha2 and beta2 (both anchored), the open alpha1-beta1 groove with a longer peptide whose ends hang out.
 *  shape: peptide()'s. */
export function mhc2(parent, { peptide: kind = 'self', up = null, shape = 'circle', labels = 'auto', tm = true, opacity, emph, ...o }) {
  const F = frame(o), grp = wrap(parent, opacity, emph);
  const R = ROLE.self;
  for (const xn of [-1.35, 1.35]) {
    stalk(grp, F, xn, tm ? -F.th - 0.2 : 0, 0.5, R.line);
    stalk(grp, F, xn, 4.6, 4.95, R.line);
  }
  dom(grp, F, -1.35, 0.5, 4.6, 'self', 'α2', labels);
  dom(grp, F, 1.35, 0.5, 4.6, 'self', 'β2', labels);
  const P = platform(grp, F, { kind, up, long: true, shape });
  const { X, Y } = F;
  return { grp, at: { foot: [X(0), Y(0)], a2: [X(-1.35), Y(2.55)], b2: [X(1.35), Y(2.55)], b2Side: [X(2.6), Y(2.55)], floor: [X(0), Y(5.6)], groove: [X(0), Y(7.35)], peptide: P.beads, top: P.top } };
}

/**
 * T-cell receptor: alpha (tint) and beta (ink) chains, each a C and a V domain, three CDR loops per
 * chain at the tip, with CD3 (epsilon-gamma and delta-epsilon beside it, zeta-zeta inside the cell).
 * lift (nm): shortens the reach, for a looser fit; cd3: false leaves CD3 out.
 * The part outside the cell (both chains' C and V domains and the loops) is one group, `outer`, and
 * setLift(nm) moves it and stretches the two stalks, so the fit can be animated without a redraw.
 * → { grp, outer, at, setLift(nm) → at }. `at` holds the points for the current lift (setLift
 *   updates it in place); at.contacts are where the loops touch the peptide.
 */
export function tcr(parent, { cd3 = true, lift = 0, labels = 'auto', tm = true, opacity, emph, ...o }) {
  const F = frame(o), grp = wrap(parent, opacity, emph);
  const { X, Y, s, dir } = F;
  const at = { loops: [] };
  if (cd3) {
    const C = ROLE.rcpt;
    for (const xn of [-4.85, -3.35, 3.35, 4.85]) {
      stalk(grp, F, xn, tm ? -F.th - 0.2 : 0, 0.75, C.line, F.cw * 0.7);
      solid(grp, rrect(X(xn), Y(1.75), 1.45 * s, 2.0 * s, 0.55 * s), 'rcpt', { size: 1.45 * s, line: true, lw: F.lw * 0.8 });
    }
    if (tm) for (const xn of [-0.45, 0.45]) stalk(grp, F, xn, -F.th - 2.8, -F.th + 0.2, C.line, F.cw * 0.7);
    at.cd3 = [X(-4.1), Y(1.75)];
    at.cd3R = [X(4.1), Y(1.75)];
  }
  const stalks = [];
  for (const [xn, role] of [[-1.35, 'tint'], [1.35, 'ink']]) stalks.push(stalk(grp, F, xn, tm ? -F.th - 0.2 : 0, 0.7, ROLE[role].lit));
  const outer = g(grp, { class: 'fk-tcr-outer' });
  const loops0 = [];
  for (const [xn, role] of [[-1.35, 'tint'], [1.35, 'ink']]) {
    const c = ROLE[role].lit;
    stalk(outer, F, xn, 4.6, 5.1, c);
    dom(outer, F, xn, 0.6, 4.7, role, role === 'tint' ? 'Cα' : 'Cβ', labels);
    dom(outer, F, xn, 5.0, 9.1, role, role === 'tint' ? 'Vα' : 'Vβ', labels);
    for (const dx of [-0.78, 0, 0.78]) {
      const lx = X(xn + dx), ly = Y(9.05);
      loop(outer, loopPath(lx, ly, 0.36 * s, 1.2 * s, dir, 0.27 * s), 0.17 * s, role);
      loops0.push(loopHead(lx, ly, 0.36 * s, 1.2 * s, dir, 0.27 * s).tip);
    }
  }
  function setLift(n) {
    const dy = -dir * n * s;
    outer.setAttribute('transform', `translate(0,${fx(dy)})`);
    for (const ln of stalks) ln.setAttribute('y2', fx(Y(0.7 - n)));
    const u = (v) => v - n;
    at.loops = loops0.map(([lx, ly]) => [lx, ly + dy]);
    Object.assign(at, { foot: [X(0), Y(0)], alpha: [X(-1.35), Y(u(7))], beta: [X(1.35), Y(u(7))], ca: [X(-1.35), Y(u(2.65))], cb: [X(1.35), Y(u(2.65))], tip: [X(0), Y(u(10.25))], contacts: [-0.55, 0.55].map((dx) => [X(dx), Y(u(10.1))]), lift: n });
    return at;
  }
  setLift(lift);
  return { grp, outer, at, setLift };
}

/** PD-1 on the T cell: one IgV domain on a long stalk. face: the binding face that meets PD-L1. */
export function pd1(parent, { labels = 'auto', tm = true, opacity, emph, gap = SYN.gap, ...o }) {
  const F = frame(o), grp = wrap(parent, opacity, emph);
  const { X, Y } = F;
  const v1 = gap - SYN.pdl1Top, v0 = v1 - 4.1;
  stalk(grp, F, 0, tm ? -F.th - 0.6 : 0, v0 + 0.1, ROLE.ink.lit);
  dom(grp, F, 0, v0, v1, 'ink', 'IgV', labels);
  return { grp, at: { foot: [X(0), Y(0)], igv: [X(0), Y((v0 + v1) / 2)], side: [X(1.25), Y((v0 + v1) / 2)], face: [X(0), Y(v1)], tail: [X(0), Y(-F.th - 0.6)], contacts: [-0.6, 0.6].map((dx) => [X(dx), Y(v1)]) } };
}

/** PD-L1 on the cancer cell (or a macrophage): IgC by the membrane, IgV on top. */
export function pdl1(parent, { labels = 'auto', tm = true, opacity, emph, ...o }) {
  return stack2(parent, { role: 'pdl1', labels, tm, opacity, emph, ...o });
}
// IgC by the membrane, IgV on top: PD-L1 and B7 share the B7-family architecture
function stack2(parent, { role, labels, tm, opacity, emph, ...o }) {
  const F = frame(o), grp = wrap(parent, opacity, emph);
  const { X, Y } = F;
  const R = roleOf(role);
  stalk(grp, F, 0, tm ? -F.th - 0.6 : 0, 0.6, R.sh);
  stalk(grp, F, 0, 4.5, 5.0, R.sh);
  dom(grp, F, 0, 0.5, 4.6, role, 'IgC', labels);
  dom(grp, F, 0, 4.9, 9.0, role, 'IgV', labels);
  return { grp, at: { foot: [X(0), Y(0)], igc: [X(0), Y(2.55)], igv: [X(0), Y(6.95)], side: [X(1.25), Y(6.95)], face: [X(0), Y(9.0)], contacts: [-0.6, 0.6].map((dx) => [X(dx), Y(9.0)]) } };
}
/** B7 (CD80 / CD86) on an antigen-presenting cell: IgC by the membrane, IgV on top, in pale mint. Its face meets CD28 or CTLA-4 across the cleft. */
export function b7(parent, { labels = 'auto', tm = true, opacity, emph, ...o }) {
  return stack2(parent, { role: 'b7', labels, tm, opacity, emph, ...o });
}

/**
 * CD28 (role 'cd28', viridian) and CTLA-4 (role 'ink', the T cell's own receptor ink): both are
 * disulfide-linked pairs of single IgV domains on stalks, and both bind B7. CD28 sends the
 * co-stimulatory signal (+); CTLA-4 binds B7 more tightly and outcompetes it, a brake (-). Their IgV
 * faces sit where B7's face meets them across the cleft. at.tail: inside the cell, for a signal chip.
 */
export function cd28(parent, o = {}) { return igvPair(parent, { role: 'cd28', ...o }); }
export function ctla4(parent, o = {}) { return igvPair(parent, { role: 'ink', ...o }); }
function igvPair(parent, { role, labels = 'auto', tm = true, opacity, emph, gap = SYN.gap, ...o }) {
  const F = frame(o), grp = wrap(parent, opacity, emph);
  const { X, Y, s } = F;
  const R = roleOf(role);
  const v1 = gap - SYN.pdl1Top, v0 = v1 - 4.1;
  for (const xn of [-1.4, 1.4]) {
    stalk(grp, F, xn * 0.55, tm ? -F.th - 0.6 : 0, 1.2, R.sh);
    chain(grp, F.X(xn * 0.55), F.Y(1.2), F.X(xn), F.Y(v0 + 0.1), R.sh, F.cw);
    dom(grp, F, xn, v0, v1, role, 'IgV', labels);
  }
  // the disulfide bond that pairs the two chains, near the membrane
  el('line', { x1: X(-0.77), y1: Y(0.9), x2: X(0.77), y2: Y(0.9), stroke: R.line, 'stroke-width': Math.max(1, 0.16 * s), 'stroke-linecap': 'round' }, grp);
  return { grp, at: { foot: [X(0), Y(0)], igv: [X(-1.4), Y((v0 + v1) / 2)], igv2: [X(1.4), Y((v0 + v1) / 2)], face: [X(0), Y(v1)], tail: [X(0), Y(-F.th - 0.6)], contacts: [-1.4, 1.4].map((dx) => [X(dx), Y(v1)]) } };
}

/**
 * CD8 (alpha-beta) on the T cell: two long stalks, each topped by an IgV head at the height of MHC I's
 * alpha3. beside: an mhc1() result, to stand CD8 so its heads touch alpha3 (else x is CD8's centre).
 * role: 'corec' (subject, ink contour) | 'rcpt' (context).
 */
export function cd8(parent, { beside = null, role = 'corec', labels = 'auto', tm = true, opacity, emph, gap = SYN.gap, ...o }) {
  const s = o.s ?? 10;
  if (beside) o = { ...o, x: beside.at.a3Side[0] - 2.7 * s };
  const F = frame(o), grp = wrap(parent, opacity, emph);
  const { X, Y } = F;
  const h1 = gap - SYN.a3Mid + 2.05, h0 = h1 - 4.1;
  for (const xn of [-1.35, 1.35]) {
    stalk(grp, F, xn, tm ? -F.th - 0.4 : 0, h0 + 0.1, roleOf(role).line, F.cw * 0.85);
    dom(grp, F, xn, h0, h1, role, xn < 0 ? 'α' : 'β', labels);
  }
  return { grp, at: { foot: [X(0), Y(0)], head: [X(0), Y((h0 + h1) / 2)], headSide: [X(2.6), Y((h0 + h1) / 2)], stalk: [X(-1.35), Y(h0 / 2)] } };
}

/**
 * CD4 on the T cell: four Ig domains (D4 by the membrane ... D1) in a straight rod from its foot to
 * MHC II's beta2. beside: an mhc2() result (D1 then touches beta2's outer side); or to: [x, y], D1's centre.
 */
export function cd4(parent, { beside = null, to = null, role = 'corec', labels = 'auto', tm = true, opacity, emph, ...o }) {
  const s = o.s ?? 10;
  const E = beside ? [beside.at.b2Side[0] + 1.35 * s, beside.at.b2Side[1]] : to;
  if (!E) throw new Error('focus cd4: pass beside (an mhc2) or to');
  if (o.x == null) o = { ...o, x: E[0] + 5.5 * s };
  const F = frame(o), grp = wrap(parent, opacity, emph);
  const { X, Y, lw } = F;
  const S = [X(0), Y(0.4)];
  const vx = E[0] - S[0], vy = E[1] - S[1], L = Math.hypot(vx, vy), ux = vx / L, uy = vy / L;
  const h = IG.h * s, w = IG.w * s, step = (L - h / 2) / 3;
  const rot = Math.atan2(-ux, uy) / D2R;
  const C = roleOf(role);
  stalk(grp, F, 0, tm ? -F.th - 0.4 : 0, 0.4, C.line, F.cw * 0.85);
  chain(grp, S[0], S[1], E[0], E[1], C.line, F.cw * 0.85);
  const at = { foot: [X(0), Y(0)], d: [] };
  for (let i = 0; i < 4; i++) {
    const c = [S[0] + ux * (h / 2 + i * step), S[1] + uy * (h / 2 + i * step)];
    igDomain(grp, { cx: c[0], cy: c[1], w, h, role, line: true, lw, rot, label: showLabels(labels, s) ? `D${4 - i}` : null });
    at.d.unshift(c);
  }
  at.d1 = at.d[0];
  at.mid = at.d[2];
  return { grp, at };
}

/**
 * IgG: two Fab arms (heavy VH-CH1 beside light VL-CL) and the Fc (CH2-CH3 of both heavy chains),
 * joined at the hinge. Angles are compass degrees on the page (0 up, 90 right). Place it by its
 * hinge (at: [x, y]) or by the far end of Fab 1 (tip: [x, y]), e.g. on the face of PD-1.
 * variant 'drug' (sand with an ink outline and the drug sign: the hinge strands drawn dark and thick,
 * in the deep umber of the drug's label: a medicine) | 'antibody' (umber outline, a pale, thin hinge).
 * k scales the domains: 1 is the same Ig domain as every other molecule, and then an IgG (about 15 nm
 * across) fills an 18-nm cleft; the default 0.6 fits it beside its target, a scale break the figure's
 * "Not to scale" covers.
 * → { grp, at, knot } (knot: the drug sign's group, the dark strands, under the domains and over the
 *   pale strands; null on a natural antibody. at.hinge is where a drug label's leader should end)
 */
export function igg(parent, { at = null, tip = null, s = 10, k = 0.6, fab1 = -58, fab2 = 58, fc = 180, variant = 'drug', labels = 'auto', opacity, emph } = {}) {
  const grp = wrap(parent, opacity, emph);
  const w = IG.w * k * s, h = IG.h * k * s, gp = IG.gap * s, off = 1.0 * s, lat = w / 2 + 0.08 * s;
  const L = off + 2 * h + gp;
  const vec = (a) => [Math.sin(a * D2R), -Math.cos(a * D2R)];
  const v1 = vec(fab1);
  const H = at || [tip[0] - v1[0] * L, tip[1] - v1[1] * L];
  const heavy = variant === 'drug' ? 'drug' : 'ab', light = variant === 'drug' ? 'drugL' : 'abL';
  const lw = Math.max(1, Math.min(1.5, 0.1 * s));
  const lab = showLabels(labels, s * k);
  const strands = g(grp);
  const knot = variant === 'drug' ? g(grp, { class: 'fk-knot' }) : null;
  const parts = [[fab1, fab2, 'fab'], [fab2, fab1, 'fab'], [fc, null, 'fc']];
  const outAt = { hinge: H };
  for (const [a, other, kind] of parts) {
    const pg = g(grp, { transform: `translate(${fx(H[0])},${fx(H[1])}) rotate(${fx(a)})` });
    // which column faces the other arm: the light chain goes on the outside
    let heavyRight = true;
    if (kind === 'fab') { const vo = vec(other), latW = [Math.cos(a * D2R), Math.sin(a * D2R)]; heavyRight = latW[0] * vo[0] + latW[1] * vo[1] > 0; }
    const cols = kind === 'fc' ? [[-lat, heavy, ['CH2', 'CH3']], [lat, heavy, ['CH2', 'CH3']]]
      : [[heavyRight ? lat : -lat, heavy, ['CH1', 'VH']], [heavyRight ? -lat : lat, light, ['CL', 'VL']]];
    for (const [cx, role, names] of cols) {
      for (let r = 0; r < 2; r++) {
        const cy = -(off + h / 2 + r * (h + gp));
        igDomain(pg, { cx, cy, w, h, role, line: true, lw, turn: a, label: lab ? names[r] : null });
      }
      if (role === heavy) {
        // hinge strand from the column's base to the hinge, in world coordinates
        const ca = Math.cos(a * D2R), sa = Math.sin(a * D2R);
        const bx = H[0] + cx * ca - -off * sa, by = H[1] + cx * sa + -off * ca;
        chain(strands, H[0], H[1], bx, by, ROLE[heavy].sh, 0.3 * s);
        if (knot) el('line', { x1: H[0], y1: H[1], x2: bx, y2: by, stroke: ROLE.knot.lit, 'stroke-width': KNOT.strand(s), 'stroke-linecap': 'round' }, knot);
      }
    }
    const v = vec(a);
    const name = kind === 'fc' ? 'fcEnd' : a === fab1 ? 'tip1' : 'tip2';
    outAt[name] = [H[0] + v[0] * L, H[1] + v[1] * L];
    outAt[kind === 'fc' ? 'fc' : a === fab1 ? 'fab1' : 'fab2'] = [H[0] + v[0] * (off + h), H[1] + v[1] * (off + h)];
  }
  return { grp, at: outAt, knot };
}

/**
 * IgG mirror helper: the angles of an igg() reflected across the gap between two cells (axis 'gap',
 * a → 180 − a: a drug on the far membrane facing back) or left to right (axis 'side', a → −a).
 * igg(p, { tip: pdl1.at.face, ...iggMirror({ fab1, fab2, fc }) }) draws the mirror image of
 * igg(p, { tip: pd1.at.face, fab1, fab2, fc }) across the cleft.
 */
export function iggMirror({ fab1 = -58, fab2 = 58, fc = 180 } = {}, axis = 'gap') {
  const f = axis === 'side' ? (a) => -a : (a) => 180 - a;
  return { fab1: f(fab1), fab2: f(fab2), fc: f(fc) };
}

/**
 * antibody-drug conjugate: a drug IgG (as igg, with its dark hinge) carrying `dar` warheads (the
 * drug-to-antibody ratio; dark umber hexagons) on short grey linkers. Same options as igg, and:
 *   sites   where the linkers are attached. Without it, up to six on the Fc and the arms' sides.
 *           'hinge': up to eight in a collar round the hinge, half in each wedge between an arm and
 *           the Fc (the interchain cysteines: trastuzumab deruxtecan's eight). 'lysine': up to eight
 *           scattered over the domains' outer sides, the constant domains first (lysines:
 *           trastuzumab emtansine's three or four)
 *   linker  'plain' (default) | 'cleavable': a joint on each linker, an open circle where a protease
 *           cuts it
 * → { grp, at: { ...igg, payloads, joints }, knot, links, warheads } (links and warheads: the linkers'
 *   and the hexagons' groups with `sites`, to fade or name apart; joints: the cleavable joints)
 */
export function adc(parent, { dar = 4, sites = null, linker = 'plain', ...o } = {}) {
  const grp = wrap(parent, o.opacity, o.emph);
  if (sites) return adcSited(grp, { dar, sites, linker, ...o });
  const ab = igg(grp, { ...o, opacity: null, emph: null, variant: 'drug' });
  const s = o.s ?? 10, k = o.k ?? 0.6, H = ab.at.hinge;
  const w = IG.w * k * s, hr = 0.95 * s * k + 1.2;
  const spots = [['fc', -1], ['fc', 1], ['fab1', 1], ['fab2', -1], ['fcEnd', -1], ['fcEnd', 1]].slice(0, dar);
  const payloads = [], joints = [];
  for (const [key, side] of spots) {
    const P = ab.at[key], v = [P[0] - H[0], P[1] - H[1]], L = Math.hypot(...v) || 1;
    const n = [-v[1] / L * side, v[0] / L * side];
    const back = key === 'fcEnd' ? -0.32 : 0;
    const A = [P[0] + v[0] * back + n[0] * w * 1.05, P[1] + v[1] * back + n[1] * w * 1.05];
    const B = [A[0] + n[0] * (hr * 1.6), A[1] + n[1] * (hr * 1.6)];
    chain(grp, A[0], A[1], B[0], B[1], ROLE.linker.line, Math.max(1, 0.18 * s * k));
    const C = [B[0] + n[0] * hr, B[1] + n[1] * hr];
    solid(grp, polyD(Array.from({ length: 6 }, (_, i) => polar(C[0], C[1], hr, i * 60)), true), 'warhead', { size: 2 * hr, e: Math.max(0.8, hr * 0.22) });
    if (linker === 'cleavable') joints.push(joint(grp, [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], Math.max(1, 0.18 * s * k)));
    payloads.push(C);
  }
  return { grp, at: { ...ab.at, payloads, joints }, knot: ab.knot };
}
// the joint of a cleavable linker: an open circle on it, where a protease cuts
function joint(p, at, lw) {
  el('circle', { cx: at[0], cy: at[1], r: Math.max(1.6, lw * 1.05), fill: INK.paper, stroke: ROLE.linker.line, 'stroke-width': Math.max(0.9, lw * 0.6) }, p);
  return at;
}
// adc() with `sites`: the linkers under the antibody, the warheads over it
function adcSited(grp, { dar, sites, linker, ...o }) {
  const links = g(grp, { class: 'fk-adc-links' });
  const ab = igg(grp, { ...o, opacity: null, emph: null, variant: 'drug' });
  const heads = g(grp, { class: 'fk-adc-warheads' });
  const s = o.s ?? 10, k = o.k ?? 0.6, H = ab.at.hinge, { fab1 = -58, fab2 = 58, fc = 180 } = o;
  const hr = 0.8 * s * k + 1.2, lw = Math.max(1.1, 0.2 * s * k), halfW = IG.w * k * s + 0.08 * s;
  const vec = (a) => [Math.sin(a * D2R), -Math.cos(a * D2R)];
  const n = Math.max(0, Math.min(8, Math.round(dar))), cut = linker === 'cleavable';
  const payloads = [], joints = [];
  const put = (A, C, v) => {
    const B = [C[0] - v[0] * hr * 0.9, C[1] - v[1] * hr * 0.9];
    chain(links, A[0], A[1], B[0], B[1], ROLE.linker.line, lw);
    if (cut) joints.push(joint(links, [A[0] + (B[0] - A[0]) * 0.58, A[1] + (B[1] - A[1]) * 0.58], lw));
    solid(heads, polyD(Array.from({ length: 6 }, (_, i) => polar(C[0], C[1], hr, i * 60)), true), 'warhead', { size: 2 * hr, e: Math.max(0.8, hr * 0.22) });
    payloads.push(C);
  };
  if (sites === 'hinge') {
    const norm = (a) => ((a % 360) + 360) % 360, sweep = (a, b) => norm(b - a);
    const wedge = (a, b, m) => {
      if (!m) return;
      if (sweep(a, b) > 180) [a, b] = [b, a];
      // the collar's radius: 4.15 nm, or as far out as the warheads need to stand clear of each other and of the arms
      let rho = 4.15 * s, block, span;
      for (let i = 0; i < 40; i++, rho += 0.15 * s) {
        block = Math.asin(Math.min(1, (halfW + hr + 0.12 * s) / rho)) / D2R; span = sweep(a, b) - 2 * block;
        if (m === 1 ? span >= 0 : 2 * rho * Math.sin(((span / (m - 1)) * D2R) / 2) >= 2.1 * hr) break;
      }
      for (let j = 0; j < m; j++) {
        const v = vec(m === 1 ? a + block + span / 2 : a + block + (span * j) / (m - 1));
        put([H[0] + v[0] * 0.95 * s, H[1] + v[1] * 0.95 * s], [H[0] + v[0] * rho, H[1] + v[1] * rho], v);
      }
    };
    wedge(fab1, fc, Math.ceil(n / 2));
    wedge(fab2, fc, Math.floor(n / 2));
  } else if (sites === 'lysine') {
    // [part, distance along it in domain heights, side]: an arm's outer side is its light chain's
    const h = IG.h * k * s, gp = IG.gap * s;
    const spots = [[fab1, 0.5, 0], [fab2, 0.55, 0], [fc, 0.6, -1], [fc, 1.55, 1], [fc, 0.6, 1], [fc, 1.55, -1], [fab1, 1.5, 0], [fab2, 1.5, 0]].slice(0, n);
    for (const [a, u, side] of spots) {
      const v = vec(a), other = vec(a === fab1 ? fab2 : fab1);
      let nrm = [-v[1], v[0]];
      if (side ? side < 0 : nrm[0] * other[0] + nrm[1] * other[1] > 0) nrm = [-nrm[0], -nrm[1]];
      const dist = s + h * u + (u > 1 ? gp : 0);
      const A = [H[0] + v[0] * dist + nrm[0] * (halfW - 0.1 * s), H[1] + v[1] * dist + nrm[1] * (halfW - 0.1 * s)];
      put(A, [A[0] + nrm[0] * hr * 2.1, A[1] + nrm[1] * hr * 2.1], nrm);
    }
  } else throw new Error(`focus adc: no sites "${sites}"`);
  return { grp, at: { ...ab.at, payloads, joints }, knot: ab.knot, links, warheads: heads };
}

/**
 * B-cell receptor: an antibody anchored in the B cell's membrane by its heavy chains' tails (sand,
 * umber outline: the natural antibody), its arms out, with the Igα / Igβ signalling pair (CD79a/b)
 * beside it. Same frame as the other molecules; k scales the antibody's domains (1: the same Ig
 * domain as everything else at this scale).
 */
export function bcr(parent, { k = 0.8, arms = 34, labels = 'auto', tm = true, opacity, emph, ...o } = {}) {
  const F = frame(o), grp = wrap(parent, opacity, emph);
  const { X, Y, s, dir } = F;
  const h = IG.h * k, L = 1.0 + 2 * h + IG.gap, lat = (IG.w * k) / 2 + 0.08;
  const up = dir < 0 ? 0 : 180;                  // compass angle pointing away from the membrane
  const sig = roleOf('cd79');
  for (const xn of [-(lat + 3.0), lat + 3.0]) {
    stalk(grp, F, xn, tm ? -F.th - 2.4 : 0, 0.6, sig.line, F.cw * 0.8);
    dom(grp, F, xn, 0.6, 4.7, 'cd79', null, false);
  }
  for (const xn of [-lat, lat]) stalk(grp, F, xn, tm ? -F.th - 0.4 : 0, 0.2, ROLE.ab.sh, F.cw);
  const ab = igg(grp, { at: [X(0), Y(L)], s, k, fab1: up - arms, fab2: up + arms, fc: up + 180, variant: 'antibody', labels });
  return { grp, at: { ...ab.at, foot: [X(0), Y(0)], iga: [X(-(lat + 3.0)), Y(2.65)], igb: [X(lat + 3.0), Y(2.65)] } };
}

/**
 * CAR (chimeric antigen receptor): an scFv (an antibody's two variable domains joined by a linker;
 * sand, ink outline) on a grey hinge, through the membrane, then inside the cell a co-stimulatory
 * domain (costim 'cd28' a rounded block | '41bb' a hexagon, viridian) and CD3ζ with its three ITAMs
 * (Prussian rod with ochre ticks). costim: null for a first-generation CAR. A receptor, not a drug
 * antibody: it carries no drug sign.
 */
export function car(parent, { costim = '41bb', labels = 'auto', tm = true, opacity, emph, ...o } = {}) {
  const F = frame(o), grp = wrap(parent, opacity, emph);
  const { X, Y, s } = F;
  stalk(grp, F, 0, tm ? -F.th - 0.4 : 0, 4.7, ROLE.linker.line, F.cw);
  // scFv: VH and VL side by side, the linker arching over their tops
  const top = 4.6 + IG.h;
  el('path', { d: `M${fx(X(-1.3))},${fx(Y(top - 0.2))}Q${fx(X(0))},${fx(Y(top + 1.3))} ${fx(X(1.3))},${fx(Y(top - 0.2))}`, fill: 'none', stroke: ROLE.linker.line, 'stroke-width': Math.max(1, 0.2 * s) }, grp);
  dom(grp, F, -1.3, 4.6, top, 'drug', 'VH', labels);
  dom(grp, F, 1.3, 4.6, top, 'drugL', 'VL', labels);
  const at = { foot: [X(0), Y(0)], scfv: [X(0), Y((4.6 + top) / 2)], tip: [X(0), Y(top + 0.9)], side: [X(2.6), Y((4.6 + top) / 2)] };
  if (tm) {
    const i0 = -F.th - 0.4;
    let u = i0;
    if (costim) {
      const c = u - 1.5, cs = 1.3 * s;
      const d = costim === '41bb' ? polyD(Array.from({ length: 6 }, (_, i) => polar(X(0), Y(c), cs, i * 60)), true) : rrect(X(0), Y(c), 2.5 * s, 2.4 * s, 0.7 * s);
      solid(grp, d, 'cd28', { size: 2.4 * s, line: true, lw: F.lw });
      at.costim = [X(0), Y(c)];
      u = c - 1.5;
    }
    const z0 = u - 0.3, z1 = z0 - 6.4;
    stalk(grp, F, 0, i0, z0, ROLE.ink.sh, F.cw);
    solid(grp, rrect(X(0), (Y(z0) + Y(z1)) / 2, 1.3 * s, Math.abs(Y(z1) - Y(z0)), 0.6 * s), 'ink', { size: 1.3 * s, line: true, lw: F.lw });
    for (const f of [0.2, 0.5, 0.8]) { const yy = Y(z0 + (z1 - z0) * f); el('line', { x1: X(-0.42), y1: yy, x2: X(0.42), y2: yy, stroke: ROLE.gold.lit, 'stroke-width': Math.max(1.2, 0.3 * s), 'stroke-linecap': 'round' }, grp); }
    at.cd3z = [X(0), Y((z0 + z1) / 2)];
  }
  return { grp, at };
}

/**
 * T-cell engager (a bispecific antibody: CD3 on any T cell, a surface protein on the target), drawn as two
 * scFvs in tandem (each VH beside VL, drug sand, ink outline) on a short linker. It has no hinge, so
 * its linker carries the drug sign: it is drawn dark and thick, like a drug IgG's hinge. It floats in
 * the cleft: the upper scFv's face meets CD3ε at `top` (e.g. a tcr()'s at.cd3R, nudged onto the
 * domain), the lower one's meets the target at `bot` (an antigen()'s at.face). s px per nm.
 * → { grp, at: { upper, lower, mid }, knot } (the two scFvs' centres and the linker's middle; the linker)
 */
export function engager(parent, { top, bot, s = 10, opacity, emph } = {}) {
  const grp = wrap(parent, opacity, emph);
  const w = IG.w * 0.8 * s, h = IG.h * 0.8 * s;
  const lw = Math.max(1, Math.min(1.5, 0.1 * s));
  const upper = [top[0], top[1] + h / 2], lower = [bot[0], bot[1] - h / 2];
  const knot = el('line', { x1: upper[0], y1: upper[1] + h / 2, x2: lower[0], y2: lower[1] - h / 2, stroke: ROLE.knot.lit, 'stroke-width': KNOT.strand(s), class: 'fk-knot' }, grp);
  for (const [c, roles] of [[upper, ['drug', 'drugL']], [lower, ['drugL', 'drug']]]) {
    igDomain(grp, { cx: c[0] - w / 2 - 0.05 * s, cy: c[1], w, h, role: roles[0], line: true, lw });
    igDomain(grp, { cx: c[0] + w / 2 + 0.05 * s, cy: c[1], w, h, role: roles[1], line: true, lw });
  }
  const mid = [(upper[0] + lower[0]) / 2, (upper[1] + lower[1]) / 2];
  return { grp, at: { upper, lower, mid }, knot };
}

/**
 * surface antigen (a CAR, antibody or engager target: CD19, HER2, BCMA): a stalk with a lavender head
 * whose shape is its identity (FIGURE-AUDIT §4: HER2 diamond, a generic target circle, logic-gate
 * A square, B triangle). Antigens never sit in cups.
 */
export function antigen(parent, { shape = 'circle', labels = 'auto', tm = true, opacity, emph, ...o } = {}) {
  const F = frame(o), grp = wrap(parent, opacity, emph);
  const { X, Y, s, dir } = F;
  stalk(grp, F, 0, tm ? -F.th - 0.6 : 0, 4.2, ROLE.antigen.line, F.cw);
  const c = [X(0), Y(5.9)], r = 1.7 * s;
  solid(grp, shapeD(shape, c[0], c[1], r, dir < 0 ? -90 : 90), 'antigen', { size: 2 * r, line: true, lw: F.lw });
  return { grp, at: { foot: [X(0), Y(0)], head: c, face: [X(0), Y(5.9 + 1.7 * 1.25)] } };
}

/**
 * proteasome, the cell's protein shredder, side view: a barrel of four stacked rings (two outer
 * alpha rings, two inner beta rings that hold the cutting sites) capped at both ends by the
 * regulatory particles that feed proteins in. (x, y) is its centre; s px per nm; ang (deg) its axis.
 */
export function proteasome(parent, { x, y, s = 4, ang = 0, caps = true, opacity, emph } = {}) {
  const grp = wrap(parent, opacity, emph);
  const inner = g(grp, ang ? { transform: `rotate(${fx(ang)} ${fx(x)} ${fx(y)})` } : {});
  const W = 11 * s, h = 3.7 * s, beta = { lit: mix(ROLE.self.lit, ROLE.pep.lit, 0.32), sh: mix(ROLE.self.sh, ROLE.pep.sh, 0.32), line: ROLE.self.line };
  [-1.5, -0.5, 0.5, 1.5].forEach((k, i) => {
    const cy = y + k * h, role = i === 0 || i === 3 ? 'self' : beta;
    solid(inner, rrect(x, cy, W, h - 0.5, h * 0.36), role, { size: h, line: ROLE.self.line, lw: 1, rot: ang });
    for (let j = 1; j < 5; j++) { const xx = x - W / 2 + (j * W) / 5; el('line', { x1: xx, y1: cy - h * 0.34, x2: xx, y2: cy + h * 0.34, stroke: ROLE.self.line, 'stroke-width': 0.8, opacity: 0.6 }, inner); }
  });
  if (caps) for (const sg of [-1, 1]) {
    const base = y + sg * 2 * h, d = 3.2 * s;
    const P = (u, v) => `${fx(x + u)},${fx(base + sg * v)}`;
    solid(inner, `M${P(-W * 0.42, 0)}L${P(-W * 0.48, d * 0.55)}Q${P(-W * 0.44, d * 1.15)} ${P(-W * 0.12, d * 1.05)}L${P(W * 0.12, d * 1.05)}Q${P(W * 0.44, d * 1.15)} ${P(W * 0.48, d * 0.55)}L${P(W * 0.42, 0)}Z`, 'rcpt', { size: d, line: ROLE.rcpt.line, lw: 1, rot: ang });
  }
  return { grp, at: { centre: [x, y], mouth: [x, y - 2 * h - (caps ? 3.2 * s : 0)], exit: [x, y + 2 * h + (caps ? 3.2 * s : 0)] } };
}

/**
 * The shape-fit teaching pair: a receptor (ink, on a stalk, a socket cut in its head) and its ligand
 * (vermilion, what is recognized), whose plug matches the socket. profile 'notch' | 'round' |
 * 'triangle' | 'step'; fit 1 seats the ligand, 0 holds it lifted (it cannot seat: the wrong shape).
 * Both stand upright. Drawn in a turned frame (a group with a rotate transform), pass rot, the frame's
 * rotation in degrees, so that the lit face stays toward the upper left (solid()'s rot); light(rot)
 * sets it again for a frame that turns as it moves.
 * Same frame as the other molecules (dir -1 grows up). → { grp, at: { foot, socket, ligand }, light(rot) }
 */
export function receptor(parent, { profile = 'notch', rot = 0, labels = 'auto', tm = true, opacity, emph, ...o } = {}) {
  const F = frame(o), grp = wrap(parent, opacity, emph);
  const { X, Y } = F;
  stalk(grp, F, 0, tm ? -F.th - 0.6 : 0, 3.2, ROLE.ink.lit, F.cw);
  const head = solid(grp, socketD(F, profile, 3.1, 6.6, -1), 'ink', { size: 3.5 * F.s, line: true, lw: F.lw, rot });
  return { grp, at: { foot: [X(0), Y(0)], socket: [X(0), Y(6.6)], head: [X(0), Y(4.85)] }, light: head.light };
}
export function ligand(parent, { profile = 'notch', fit = 1, rot = 0, opacity, emph, ...o } = {}) {
  const F = frame(o), grp = wrap(parent, opacity, emph);
  const lift = (1 - fit) * 1.6;
  const body = solid(grp, socketD(F, profile, 6.6 + lift, 9.4 + lift, 1), 'hot', { size: 2.8 * F.s, line: true, lw: F.lw, rot });
  return { grp, at: { ligand: [F.X(0), F.Y(8 + lift)] }, light: body.light };
}
// a block from u0 to u1 (nm) whose face at the receptor's socket height (u = 6.6) carries the profile:
// cut in (side -1, the receptor's top) or standing out (side +1, the ligand's bottom)
function socketD(F, profile, u0, u1, side) {
  const { X, Y } = F, hw = 2.2, dpt = 1.1;
  const face = side < 0 ? u1 : u0, other = side < 0 ? u0 : u1;
  const prof = {
    notch: [[-0.9, 0], [-0.9, -dpt], [0.9, -dpt], [0.9, 0]],
    round: Array.from({ length: 9 }, (_, i) => { const a = Math.PI - (i * Math.PI) / 8; return [Math.cos(a) * 1.0, -Math.sin(a) * dpt]; }),
    triangle: [[-1.1, 0], [0, -dpt * 1.1], [1.1, 0]],
    step: [[-1.2, 0], [-1.2, -dpt], [0.2, -dpt], [0.2, -dpt * 0.45], [1.2, -dpt * 0.45], [1.2, 0]],
  }[profile];
  if (!prof) throw new Error(`focus: no profile "${profile}"`);
  // the receptor's face is cut down into the head (toward the membrane); the ligand's plug reaches the same depth
  const pts = [[-hw, other], [-hw, face], ...prof.map(([dx, dy]) => [dx, face + dy]), [hw, face], [hw, other]];
  return polyD(pts.map(([xn, u]) => [X(xn), Y(u)]), true);
}
