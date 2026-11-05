// ch04-peptide-plus-groove · Figure 4.2 "Peptide plus groove", on the Focus kit (assets/js/focus/).
//
// One view carries every state: one person's class I groove seen from above, large, as the T cell
// meets it. Its floor has two pockets (under residues 2 and 9) shaped by that person's HLA type, and
// its two walls carry the person's ridge: two residues on top of each wall, each tall or short. A
// peptide from above shows its anchors as circle, square or triangle and its face (residues 4–6) as
// tall or short residues (larger from above is taller).
// Display is a fit: both anchors sit down in pockets of their shape, or the peptide is released inside
// the cell and a self peptide takes the groove. Recognition is a fit too, seen in a side view under
// the groove: the receptor's loops (gold) are a cast of the three contacts it reads (the ridge on each
// wall, the face between them), with a notch for each tall residue it expects. All three fit: it
// seats flush. A tall residue where it expects a short one holds it off the groove; a contact that
// fits still reaches down (1 of 3 is seen as one seated contact between two that are held off).
//   Step 1  Ana; peptide P1 / P2 / P3, tried in her groove in the ER; a key of which anchor fits which
//           pocket (and one that doesn't).
//   Step 2  Ana's T cell arrives; "Swap to a different T cell" (T1 ↔ T2); the side view shows its three
//           contacts, each marked ✓ or ✕.
//   Step 3  the grid: P1–P3 × Ana, Ben, Chen for the current T cell; a cell opens its case (the only
//           person control); each column head shows that person's pockets.
//   Step 4  "Change one anchor in P1": P1 becomes P1* in place and is released from Ana's groove;
//           Ben's groove, drawn under hers, still holds P1* in its wide pocket.
//   Free    every control stays live after step 4 (guided-then-free).
// Motion: every state is one pure look (apply()); a change of case runs a trial on its own timeline
// from what is on screen (the peptide drops into the groove, sits or is lifted out and released, a
// self peptide drops in; the receptor comes down, seats or is held off), then lands on apply(). The
// stepper only sequences the captions: its steps set the case and run the same trial, and a jump or
// reduced motion lands on apply() at once. On tablet and phone the blocks under the groove follow
// the one above them, so a short block leaves no hole.
// Captions are the draft's steps (content/drafts/04-presentation.md). Hover, tap or keyboard names
// every part (F.namer; Tab starts at the peptide), and the grid cells are buttons after it.
//
// Parts the kit lacks, drawn below in its grammar (kit requests):
// grooveTop (the class I groove from above: floor, two pockets, two helix walls, the ridge),
// pocketHole (a recess with its lip, lit inner wall and shaded floor), peptideTop (a nine-residue
// peptide from above: anchor shapes seated in their pockets, face sizes), tcrTop (a receptor's footprint
// from above: Vα and Vβ halves on the diagonal, the loops' three contacts), contactSide (the docking
// in a side view: the walls cut across with their ridge, the face, and a receptor whose loops are a
// cast of what it reads), pocketTile (one pocket with the anchor it takes, for keys) and pocketIcon (a
// person's two pockets, small, for a grid head).
import * as F from '../focus/index.js';

const ID = 'ch04-peptide-plus-groove';
const { g, el, fx, INK, ROLE, mix, solid, shapeD, rrect, circleD } = F;
const MOVE = F.EASE.move;
const FADE = F.EASE.fade;

// ================================================================== the teaching model
// Anchor and pocket sizes, as fractions of u (px per residue), in shapeD's r (a square's corners at
// 1.18 r, a triangle's at 1.3 r). The sizes make the rule geometric: an anchor fits inside the pocket of
// its shape and not inside any other pocket it meets. A square's half-side < the square pocket's < the
// circle's radius < the round pocket's < the square's corner radius, each step about 9%; the triangle's
// corners overhang the round pocket and a circle is wider than the triangle pocket's inner circle. The
// wide pocket is visibly larger and takes a circle or a square.
const ANCHOR = { circle: 0.357, square: 0.36, triangle: 0.344 };
const POCKET = {
  round: { shape: 'circle', r: 0.389, fits: ['circle'], word: 'round', takes: 'a circle' },
  square: { shape: 'square', r: 0.392, fits: ['square'], word: 'square', takes: 'a square' },
  triangle: { shape: 'triangle', r: 0.378, fits: ['triangle'], word: 'triangle', takes: 'a triangle' },
  wide: { shape: 'circle', r: 0.6, fits: ['circle', 'square'], word: 'wide', takes: 'a circle or a square' },
};
const fits = (pocket, anchor) => POCKET[pocket].fits.includes(anchor);
// ridge: the two residues on top of each wall [upper, lower] where the receptor's outer loops land,
// each tall (T) or short (S). They differ between HLA types, as the face differs between peptides.
const PEOPLE = {
  ana: { name: 'Ana', pockets: ['round', 'round'], ridge: ['TS', 'ST'], self: ['circle', 'circle'] },
  ben: { name: 'Ben', pockets: ['wide', 'round'], ridge: ['TT', 'SS'], self: ['circle', 'circle'] },
  chen: { name: 'Chen', pockets: ['square', 'triangle'], ridge: ['ST', 'TS'], self: ['square', 'triangle'] },
};
const WHO = ['ana', 'ben', 'chen'];
const PEPS = {
  p1: { name: 'P1', anchors: ['circle', 'circle'], face: 'x' },
  p2: { name: 'P2', anchors: ['square', 'circle'], face: 'y' },
  p3: { name: 'P3', anchors: ['square', 'triangle'], face: 'z' },
  p1s: { name: 'P1*', anchors: ['square', 'circle'], face: 'x' },
};
const ROWS = ['p1', 'p2', 'p3'];
const VIRAL = ['p1', 'p2', 'p3', 'p1s'];
// the face: residues 4–6, each tall (T) or short (S) toward the receptor. The self peptides have their
// own flat face (M), read by neither T cell.
const FACE = { x: 'TST', y: 'STS', z: 'TTS', self: 'MMM' };
const FACES = ['x', 'y', 'z'];
const SIZE = { T: 1.25, S: 0.7, M: 0.92 };          // a residue's size from above, by height
// each T cell's loops are a cast of the contacts it reads: the ridge [upper, lower] and the face
const TCELLS = {
  t1: { name: 'T1', owner: 'ana', walls: ['TS', 'ST'], face: 'x' },
  t2: { name: 'T2', owner: 'chen', walls: ['ST', 'TS'], face: 'z' },
};
const pidOf = (S) => (S.pep === 'p1' && S.mutated ? 'p1s' : S.pep);
const misfits = (who, pid) => [0, 1].filter((k) => !fits(PEOPLE[who].pockets[k], PEPS[pid].anchors[k]));
const shown = (who, pid) => misfits(who, pid).length === 0;
/** [upper wall, face, lower wall]: does each contact fit? */
const contactsOf = (who, pid, tid) => {
  const P = PEOPLE[who], T = TCELLS[tid];
  return [T.walls[0] === P.ridge[0], PEPS[pid].face === T.face, T.walls[1] === P.ridge[1]];
};
/** 'not' | 'shown' (no T cell yet) | 'cant' | 'rec' */
function outcome(who, pid, tid) {
  if (!shown(who, pid)) return 'not';
  if (!tid) return 'shown';
  return contactsOf(who, pid, tid).every(Boolean) ? 'rec' : 'cant';
}
const OUT = { rec: 'Recognized', cant: 'Displayed, but this T cell can’t read it', not: 'Not displayed', shown: 'Displayed' };
const VERDICT = { rec: 'yes', cant: 'partial', not: 'no' };
const CELL_WORD = { rec: 'recognized', cant: 'can’t read', not: 'not displayed' };
const CONTACT = ['Upper wall', 'Peptide face', 'Lower wall'];
const GRID_NOTE = 'Each real person has up to six class I types, so real coverage is broader than this grid — but the differences between people are real.';
const NOTES = [
  'Simplified: two of a groove’s six pockets are drawn, and binding is graded, not yes or no.',
  'Simplified: three contacts stand for the receptor’s six loops (CDRs); anchors at residues 2 and 9 are common, not universal.',
];
const anchorsWord = (pid) => PEPS[pid].anchors.join(' and ');
const owner = (tid) => PEOPLE[TCELLS[tid].owner].name;

// ================================================================== layouts
// desktop: the groove and its side view on the left, the outcome and the key or grid on the right.
// tablet and compact: one column; under the groove its labels, side view or Ben's groove, then the key
// or grid, then the notes (compact; on tablet the notes sit beside the key or grid). These follow the
// block above them (flow), so the column has no hole whichever block a state shows.
const LAYOUTS = { desktop: { w: 1152, h: 640 }, tablet: { w: 600, h: 902 }, compact: { w: 328, h: 930 } };

// lane: where a released peptide recedes, above the groove (LANE_DY, in u), and the line naming the
// peptide (LANE_LAB, in u above the groove's centre). tcY: the small T cell's centre, in u from the
// groove's centre (it shares the lane, never at the same time).
const LANE_DY = -2.3, LANE_LAB = -3.55;
function geometry(name) {
  if (name === 'desktop') {
    const u = 58, gx = 392, gy = 290;
    return {
      name, u, gx, gy, short: false, headLines: 2,
      head: [24, 34], place: [24, 56], people: [760, 56, 'end'],
      out: { x: 800, y: 84, glossChars: 50 },
      lane: { x: gx - 5.3 * u }, tcY: -2.9,
      under: gy + 1.39 * u + 34, anatRows: 1,
      sec: { x: gx, y: 568, us: 58 },
      cmp: { u: 40, x: gx, y: gy + 1.39 * u + 34 + 112, lab: gy + 1.39 * u + 34 },
      key: { x: 800, y: 256, w: 328, s: 52, rows: 1 },
      grid: { x: 800, y: 256, hw: 48, cw: 93, rh: 52, noteChars: 56 },
      notes: { x: 800, y: 592, chars: 58 },
    };
  }
  if (name === 'tablet') {
    const u = 46, gx = 300, gy = 342, under = gy + 1.39 * u + 16;
    return {
      name, u, gx, gy, short: false, headLines: 1,
      head: [24, 30], place: [24, 52], people: [576, 52, 'end'],
      out: { x: 24, y: 90, glossChars: 78 },
      lane: { x: gx - 5.3 * u }, tcY: -3.35,
      under, anatRows: 2,
      sec: { x: gx, y: under + 2.21 * 50 + 22, us: 50 },
      cmp: { u: 34, x: gx, y: under + 105, lab: under },
      key: { x: 24, y: 0, w: 330, s: 60, rows: 2 },
      grid: { x: 24, y: 0, hw: 52, cw: 92, rh: 48, noteChars: 34, noteX: 384 },
      notes: { x: 384, y: 0, chars: 34, beside: 118 },
      // flow: the heights of the blocks under the groove (from `under`) and of the key or grid
      flow: { gap: 30, E: { anat: 106, sec: 2.55 * 50 + 62, cmp: 156 }, F: { key: 2 * 60 + 122, grid: 216 } },
    };
  }
  const u = 27, gx = 164, gy = 306, under = gy + 1.39 * u + 14;
  return {
    name, u, gx, gy, short: true, headLines: 2,
    head: [16, 24], place: [16, 44], people: [16, 64, 'start'],
    out: { x: 16, y: 98, glossChars: 44 },
    lane: { x: 16 }, tcY: -3.48,
    under, anatRows: 2,
    sec: { x: gx, y: under + 2.21 * 46 + 22, us: 46 },
    cmp: { u: 22, x: gx, y: under + 14 + 78, lab: under + 14 },
    key: { x: 16, y: 0, w: 296, s: 76, rows: 2 },
    grid: { x: 16, y: 0, hw: 36, cw: 90, rh: 54, noteChars: 50, split: true },
    notes: { x: 16, y: 0, chars: 50 },
    flow: { gap: 28, E: { anat: 106, sec: 2.55 * 46 + 62, cmp: 126 }, F: { key: 2 * 76 + 122, grid: 294 } },
  };
}

// ================================================================== parts the kit lacks (kit requests)
const GT = { hw: 0.62, wd: 0.62, len: 4.55, end: 0.75 };   // floor half-width, wall diameter, wall half-length, end cap
const RIDGE = { at: [3.2, 6.8], sp: 0.42 };                // the ridge pairs' centres (residue positions) and half-spacing
const RIDGE_TONE = { lit: mix(ROLE.self.sh, ROLE.self.line, 0.42), sh: mix(ROLE.self.sh, ROLE.self.line, 0.62), line: ROLE.self.line };
const DARK = mix(ROLE.self.sh, ROLE.self.line, 0.8);       // a pocket's shaded floor
const WALL_LIT = mix(ROLE.self.sh, ROLE.self.line, 0.22);  // a pocket's lit inner wall

/** a group clipped to the path d */
function clipped(p, d) {
  const id = F.uid(p, 'pc');
  el('path', { d }, el('clipPath', { id }, p));
  return g(p, { 'clip-path': `url(#${id})` });
}

/** a pocket: a recess in the floor with a raised lip, its lower-right inner wall lit by the upper-left
 * light and its floor in the shade of the upper-left wall */
function pocketHole(p, x, y, u, type) {
  const P = POCKET[type], r = P.r * u, lip = Math.max(1.6, 0.075 * u);
  solid(p, shapeD(P.shape, x, y, r + lip), 'self', { size: 2 * r, line: true, lw: 1.2 });
  const c = clipped(p, shapeD(P.shape, x, y, r));
  el('path', { d: shapeD(P.shape, x, y, r), fill: WALL_LIT }, c);
  const dd = Math.max(1.4, 0.2 * r);
  el('path', { d: shapeD(P.shape, x - 0.55 * dd, y - 0.83 * dd, r), fill: DARK }, c);
  el('path', { d: shapeD(P.shape, x, y, r), fill: 'none', stroke: ROLE.self.line, 'stroke-width': 1.2, 'stroke-linejoin': 'round' }, p);
}

/** an anchor seated in its pocket: the rim's shade lies across its upper left (it sits below the floor) */
function seatShade(p, shape, x, y, r) {
  const grp = g(p);
  const c = clipped(grp, shapeD(shape, x, y, r));
  const e = Math.max(1.6, 0.3 * r);
  el('path', { d: shapeD(shape, x, y, r * 1.8) + shapeD(shape, x + 0.55 * e, y + 0.83 * e, r * 1.02), fill: DARK, 'fill-opacity': 0.5, 'fill-rule': 'evenodd' }, c);
  return grp;
}

/**
 * grooveTop(p, { x, y, u, pockets, ridge }) → { body, pockets[2], walls[2], ridge[2], at }
 * The α1–α2 platform of MHC class I seen from above, u px per residue: closed ends, the β-sheet floor
 * (eight strands), the two pockets under residues 2 and 9 in the shapes `pockets` names, the two
 * helix walls (the α1 and α2 helices) and the ridge: two residues on each wall's top, tall (larger) or
 * short, as `ridge` = [upper, lower] spells ('TS' …). Each part is its own group (to name or fade).
 * at: bead(i) → [x, y]; wall(pos, side) → a point on the upper (side < 0) or lower wall's crest;
 * ridge(k) → the centre of wall k's ridge pair; pocket(k) → the centre of pocket k; box.
 */
function grooveTop(p, { x = 0, y = 0, u, pockets, ridge }) {
  const { hw, wd, len, end } = GT, bx = (i) => x + (i - 5) * u;
  const W = 2 * (len + end) * u, H = 2 * (hw + wd) * u + 0.3 * u;
  const body = g(p);
  solid(body, rrect(x, y, W, H, H / 2), 'self', { size: H, line: true, lw: 1.4 });
  el('rect', { x: x - len * u, y: y - hw * u, width: 2 * len * u, height: 2 * hw * u, fill: mix(ROLE.self.lit, INK.paper, 0.35) }, body);
  for (let k = 0; k < 8; k++) {
    const sx = x - len * u + ((k + 0.5) * 2 * len * u) / 8;
    el('line', { x1: sx, y1: y - hw * u, x2: sx + 0.25 * u, y2: y + hw * u, stroke: ROLE.self.sh, 'stroke-width': Math.max(2, 0.28 * u), 'stroke-linecap': 'round' }, body);
  }
  const pk = [2, 9].map((i, k) => { const q = g(p); pocketHole(q, bx(i), y, u, pockets[k]); return q; });
  const wy = [y - (hw + wd / 2) * u, y + (hw + wd / 2) * u];
  const walls = wy.map((yy) => { const q = g(p); F.helix(q, x - len * u, x + len * u, yy, wd * u, { role: 'self', lw: 1.2 }); return q; });
  const rg = ridge.map((pair, k) => {
    const q = g(p);
    const d = [...pair].map((c, j) => circleD(bx(RIDGE.at[k] + (j ? RIDGE.sp : -RIDGE.sp)), wy[k], (c === 'T' ? 0.24 : 0.13) * u)).join('');
    solid(q, d, RIDGE_TONE, { size: 0.3 * u, line: true, lw: 1.1 });
    return q;
  });
  const at = {
    bead: (i) => [bx(i), y],
    wall: (pos, side) => [bx(pos), wy[side < 0 ? 0 : 1]],
    ridge: (k) => [bx(RIDGE.at[k]), wy[k]],
    pocket: (k) => [bx(k ? 9 : 2), y],
    box: { x0: x - W / 2, x1: x + W / 2, y0: y - H / 2, y1: y + H / 2 },
  };
  return { body, pockets: pk, walls, ridge: rg, at };
}

/**
 * peptideTop(p, { u, anchors, face, role }) → { grp, shades[2] }
 * A nine-residue peptide seen from above, drawn about residue 5 at (0, 0) (place it with a transform):
 * the backbone, residues 2 and 9 as anchor shapes, 4–6 as the face (FACE sizes). role: 'hot' (viral)
 * or 'pep' (self). shades: the rim's shade on each anchor, shown while it sits in its pocket.
 */
function peptideTop(p, { u, anchors, face, role }) {
  const grp = g(p);
  const R = ROLE[role], bx = (i) => (i - 5) * u;
  el('line', { x1: bx(1), y1: 0, x2: bx(9), y2: 0, stroke: R.sh, 'stroke-width': Math.max(2.4, 0.16 * u), 'stroke-linecap': 'round' }, grp);
  let d = '';
  for (let i = 1; i <= 9; i++) {
    if (i === 2 || i === 9) continue;
    const k = i >= 4 && i <= 6 ? SIZE[FACE[face][i - 4]] : 0.78;
    d += circleD(bx(i), 0, 0.27 * u * k);
  }
  solid(grp, d, role, { size: 0.6 * u, e: Math.max(1, 0.07 * u) });
  const shades = [2, 9].map((i, k) => {
    const r = ANCHOR[anchors[k]] * u;
    solid(grp, shapeD(anchors[k], bx(i), 0, r), role, { size: 1.6 * r, line: true, lw: 1.2 });
    return seatShade(grp, anchors[k], bx(i), 0, r);
  });
  return { grp, shades };
}

/**
 * tcrTop(p, { at, u }) → { grp, at: { top } }
 * A T-cell receptor's footprint on a grooveTop, seen from above: one outline lying diagonally from the
 * upper wall's ridge to the lower wall's, its Vα half (tint) over the upper wall and the peptide's
 * first half, its Vβ half (ink) over the lower wall and the second half; the loops' three contacts
 * (gold) on the two ridges and the face. at.top: the outline's highest point, for a leader.
 */
function tcrTop(p, { at, u }) {
  const grp = g(p);
  const up = at.ridge(0), lo = at.ridge(1);
  const cx = (up[0] + lo[0]) / 2, cy = (up[1] + lo[1]) / 2, a = Math.atan2(lo[1] - up[1], lo[0] - up[0]);
  const half = Math.hypot(lo[0] - up[0], lo[1] - up[1]) / 2 + 0.72 * u, rad = 0.98 * u, s = half - rad;
  const rot = g(grp, { transform: `rotate(${fx(a / F.D2R)} ${fx(cx)} ${fx(cy)})` });
  const arc = (dir) => `M${fx(cx)},${fx(cy - rad)}H${fx(cx + dir * s)}A${fx(rad)},${fx(rad)} 0 0 ${dir > 0 ? 1 : 0} ${fx(cx + dir * s)},${fx(cy + rad)}H${fx(cx)}Z`;
  el('path', { d: arc(-1), fill: ROLE.tint.lit, 'fill-opacity': 0.26 }, rot);
  el('path', { d: arc(1), fill: ROLE.ink.lit, 'fill-opacity': 0.2 }, rot);
  el('line', { x1: cx, y1: cy - rad, x2: cx, y2: cy + rad, stroke: ROLE.ink.line, 'stroke-width': 1.2 }, rot);
  el('path', { d: rrect(cx, cy, 2 * half, 2 * rad, rad), fill: 'none', stroke: ROLE.ink.line, 'stroke-width': 2 }, rot);
  const zone = ([zx, zy], hl, r) => el('path', { d: rrect(zx, zy, 2 * hl + 2 * r, 2 * r, r), fill: ROLE.gold.lit, 'fill-opacity': 0.3, stroke: ROLE.gold.sh, 'stroke-width': Math.max(1.6, 0.045 * u) }, grp);
  zone(up, RIDGE.sp * u, 0.34 * u);
  zone(at.bead(5), u, 0.44 * u);
  zone(lo, RIDGE.sp * u, 0.34 * u);
  const top = [cx - s * Math.cos(a), cy - s * Math.sin(a) - rad];
  return { grp, at: { top } };
}

/** the side view's measures, all from us (its px per residue across) */
function sideGeom(us) {
  const rH = 0.36 * us, fT = 0.34 * us, hy = -rH + 0.06 * us, yC = hy - rH;   // walls end-on; yC: their crowns
  const hS = 0.09 * us, hT = 0.37 * us, D = hT - hS, tabH = 0.1 * us;        // short, tall; D: what a clash holds off
  const yU = yC - hS, yB = yU - D - tabH, bh = 0.8 * us;                     // the loops' underside and the domains', seated
  const xw = 1.7 * us, sp = 0.2 * us, xf = 0.55 * us;
  return {
    us, rH, fT, hy, yC, hS, hT, D, tabH, yU, yB, bh, xw, sp, xf,
    by: hy - 0.1 * us,
    H: (c) => (c === 'T' ? hT : hS),
    cols: [{ cx: -xw, pos: [-sp, sp], w: 0.18 * us }, { cx: 0, pos: [-xf, 0, xf], w: 0.2 * us }, { cx: xw, pos: [-sp, sp], w: 0.18 * us }],
    half: xw + 0.7 * us, top: yB - bh - D,
  };
}
/** where the side view's receptor rests: held off by D unless every contact fits; a contact that fits
 * reaches down D to seat while the receptor is held off */
function sidePose(fitk, D) {
  const lift = fitk.every(Boolean) ? 0 : D;
  return { lift, ext: fitk.map((f) => (f && lift ? D : 0)) };
}

/**
 * contactSide(p, { us }) → { base, walls, ridge(who) → grp, face(id) → grp, tcr(tid) → { grp, tabs[3] }, S }
 * The docking in a side view along the receptor, floor top at y = 0: the β-sheet floor (its strands cut
 * across), the two walls cut across (hatched like the helices above) with each one's ridge pair rising
 * from its crown, the peptide's face between them (residues 4–6, tall or short), and above, a
 * receptor's Vα (tint) and Vβ (ink) whose loops (gold) hang in three tabs, one over each contact: each
 * tab a cast of the residues that T cell reads, with a notch where it expects a tall one.
 */
function contactSide(p, { us }) {
  const S = sideGeom(us);
  const { rH, fT, hy, yC, yU, yB, bh, D, cols, half } = S;
  // the groove cut across: the β-sheet floor (its strands in section) and the two walls rising from it,
  // each crowned by its helix (hatched like the helices above); the peptide lies in the trough between
  const base = g(p), ridgeL = g(p), walls = g(p), faceL = g(p), tcrL = g(p);
  const wallD = (sx) => `M${fx(sx - rH)},${fx(fT / 2)}V${fx(hy)}A${fx(rH)},${fx(rH)} 0 0 1 ${fx(sx + rH)},${fx(hy)}V${fx(fT / 2)}Z`;
  solid(walls, rrect(0, fT / 2, 2 * half, fT, 0.12 * us) + wallD(-S.xw) + wallD(S.xw), 'self', { size: fT });
  let sd = '';
  for (let x = -half + 0.3 * us; x < half - 0.2 * us; x += 0.3 * us) sd += rrect(x, fT / 2, 0.16 * us, 0.12 * us, 0.06 * us);
  el('path', { d: sd, fill: ROLE.self.sh }, walls);
  for (const sx of [-S.xw, S.xw]) {
    const c = clipped(walls, circleD(sx, hy, rH));
    let d = '';
    for (let t = -2 * rH; t < 2 * rH; t += 0.42 * rH) d += `M${fx(sx + t - rH)},${fx(hy + rH)}L${fx(sx + t + 0.6 * rH)},${fx(hy - rH)}`;
    el('path', { d, stroke: INK.coil, 'stroke-width': Math.max(1, 0.09 * rH), fill: 'none' }, c);
    el('path', { d: `M${fx(sx - rH)},${fx(hy)}A${fx(rH)},${fx(rH)} 0 0 0 ${fx(sx + rH)},${fx(hy)}`, fill: 'none', stroke: ROLE.self.sh, 'stroke-width': 1.2 }, walls);
  }
  // one outline round the floor and both walls
  const outline = `M${fx(-half + 0.12 * us)},0H${fx(-S.xw - rH)}V${fx(hy)}A${fx(rH)},${fx(rH)} 0 0 1 ${fx(-S.xw + rH)},${fx(hy)}V0H${fx(S.xw - rH)}V${fx(hy)}A${fx(rH)},${fx(rH)} 0 0 1 ${fx(S.xw + rH)},${fx(hy)}V0H${fx(half - 0.12 * us)}A${fx(0.12 * us)},${fx(0.12 * us)} 0 0 1 ${fx(half)},${fx(0.12 * us)}V${fx(fT - 0.12 * us)}A${fx(0.12 * us)},${fx(0.12 * us)} 0 0 1 ${fx(half - 0.12 * us)},${fx(fT)}H${fx(-half + 0.12 * us)}A${fx(0.12 * us)},${fx(0.12 * us)} 0 0 1 ${fx(-half)},${fx(fT - 0.12 * us)}V${fx(0.12 * us)}A${fx(0.12 * us)},${fx(0.12 * us)} 0 0 1 ${fx(-half + 0.12 * us)},0Z`;
  el('path', { d: outline, fill: 'none', stroke: ROLE.self.line, 'stroke-width': 1.2, 'stroke-linejoin': 'round' }, walls);
  const pegD = (x, w, base0, top) => `M${fx(x - w / 2)},${fx(base0)}V${fx(top + w / 2)}A${fx(w / 2)},${fx(w / 2)} 0 0 1 ${fx(x + w / 2)},${fx(top + w / 2)}V${fx(base0)}Z`;
  // the ridge rises from inside each wall's crown (drawn under the walls, so the wall hides its root)
  const ridge = (who) => {
    const q = g(ridgeL), pr = PEOPLE[who].ridge;
    let d = '';
    [0, 2].forEach((ci, k) => [...pr[k]].forEach((c, j) => { d += pegD(cols[ci].cx + cols[ci].pos[j], cols[ci].w, hy, yC - S.H(c)); }));
    solid(q, d, RIDGE_TONE, { size: cols[0].w, line: true, lw: 1.1 });
    return q;
  };
  const face = (id) => {
    const q = g(faceL), w = cols[1].w;
    let d = '';
    [...FACE[id]].forEach((c, j) => { d += pegD(cols[1].pos[j], w, S.by, yC - S.H(c)); });
    solid(q, d, 'hot', { size: w, line: true, lw: 1.1 });
    el('line', { x1: -S.xf - 0.32 * us, y1: S.by, x2: S.xf + 0.32 * us, y2: S.by, stroke: ROLE.hot.sh, 'stroke-width': Math.max(2.4, 0.1 * us), 'stroke-linecap': 'round' }, q);
    solid(q, cols[1].pos.map((x) => circleD(x, S.by, 0.12 * us)).join(''), 'hot', { size: 0.24 * us, line: true, lw: 1 });
    return q;
  };
  const tcr = (tid) => {
    const T = TCELLS[tid], grp = g(tcrL);
    const exp = [T.walls[0], FACE[T.face], T.walls[1]];
    const tabG = g(grp), body = g(grp);
    const rc = 0.12 * us, top = yB - D - 0.12 * us;
    const tabs = cols.map((c, ci) => {
      const nw = c.w / 2 + 0.03 * us;
      const x0 = c.cx + c.pos[0] - c.w / 2 - 0.12 * us, x1 = c.cx + c.pos[c.pos.length - 1] + c.w / 2 + 0.12 * us;
      let d = `M${fx(x0)},${fx(top)}V${fx(yU - rc)}A${fx(rc)},${fx(rc)} 0 0 0 ${fx(x0 + rc)},${fx(yU)}`;
      c.pos.forEach((px, i) => {
        if (exp[ci][i] !== 'T') return;
        const nx = c.cx + px;
        d += `H${fx(nx - nw)}V${fx(yU - D + nw)}A${fx(nw)},${fx(nw)} 0 0 1 ${fx(nx + nw)},${fx(yU - D + nw)}V${fx(yU)}`;
      });
      d += `H${fx(x1 - rc)}A${fx(rc)},${fx(rc)} 0 0 0 ${fx(x1)},${fx(yU - rc)}V${fx(top)}Z`;
      const q = g(tabG);
      solid(q, d, 'gold', { size: 0.3 * us, line: true, lw: 1.1 });
      return q;
    });
    const bw = S.xw + 0.5 * us;
    for (const [sg, role, lab] of [[-1, 'tint', 'Vα'], [1, 'ink', 'Vβ']]) {
      const cx = sg * (bw / 2 + 0.03 * us), cy = yB - bh / 2;
      solid(body, rrect(cx, cy, bw, bh, 0.3 * us), role, { size: bh, line: true, lw: 1.2 });
      F.domainLabel(body, cx, cy, lab, INK.white);
    }
    return { grp, tabs };
  };
  return { base, walls, ridge, face, tcr, S };
}

/** one pocket with the anchor it takes laid in it (a key tile); s: the tile's side. anchor 'misfit':
 * a square resting askew on a round pocket, not going in */
function pocketTile(p, { x, y, s, pocket, anchor }) {
  const grp = g(p), u = s / 1.25;
  solid(grp, rrect(x, y, s, s, 0.22 * s), 'self', { size: s, line: true, lw: 1.2 });
  pocketHole(grp, x, y, u, pocket);
  if (anchor === 'misfit') {
    const r = ANCHOR.square * u;   // tilted on the rim, the round pocket showing under it
    solid(grp, shapeD('square', x + 0.17 * u, y - 0.15 * u, r, -76), 'hot', { size: 1.6 * r, line: true, lw: 1.2 });
  } else if (anchor) {
    const r = ANCHOR[anchor] * u;
    solid(grp, shapeD(anchor, x, y, r), 'hot', { size: 1.6 * r, line: true, lw: 1.2 });
    seatShade(grp, anchor, x, y, r);
  }
  return grp;
}

/** a person's two pockets as small recesses on a strip, for a grid's column head */
function pocketIcon(p, { x, y, u, pockets }) {
  const grp = g(p);
  solid(grp, rrect(x, y, 3.3 * u, 1.5 * u, 0.75 * u), 'self', { size: 1.5 * u, line: true, lw: 1 });
  pockets.forEach((pk, k) => pocketHole(grp, x + (k ? 0.82 : -0.82) * u, y, u, pk));
  return grp;
}

// ================================================================== CSS (scoped)
const CSS = `
[data-figure="${ID}"] .ppg-cell { cursor: pointer; outline: none; }
[data-figure="${ID}"] .ppg-cell .ppg-focus { opacity: 0; }
[data-figure="${ID}"] .ppg-cell:focus-visible .ppg-focus { opacity: 1; }
[data-figure="${ID}"] .ppg-labels.is-off { opacity: 0; }
[data-figure="${ID}"] .ppg-ctl { display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem 1.25rem; }
`;

// ================================================================== mount
export default async function mount(fig, ctx) {
  const { gsap } = ctx;
  if (!document.getElementById(`${ID}-css`)) document.head.append(ctx.h('style', { id: `${ID}-css`, text: CSS }));
  ctx.tag('Illustrative');

  // the case (survives redraws): the step, the person, the peptide row, the T cell, the mutation
  const S = { step: 0, person: 'ana', pep: 'p1', tcell: 't1', mutated: false };
  let E = null;            // what draw() drew for the current layout
  let shownLook = null;    // the look on screen (or the one the running trial lands on)
  let trial = null;        // the running case transition
  let stepper = null;
  const ORDER = ['viral', 'groove', 'pocket', 'ridge', 'tcr', 'tcell', 'side', 'face', 'self', 'wall', 'key'];
  const names = F.namer(ctx, { chars: 44, order: ORDER, onChange: (rec) => E?.labs.forEach((n) => n.classList.toggle('is-off', !!rec)) });

  // ---------------------------------------------------------------- what a state shows
  function look(s) {
    const pid = pidOf(s), out = outcome(s.person, pid, s.step >= 1 ? s.tcell : null);
    const disp = out !== 'not';
    const cmp = s.step >= 3 && pid === 'p1s' && !disp;
    const contacts = s.step >= 1 && disp;
    return {
      step: s.step, person: s.person, pid, tid: s.tcell, out, disp, cmp,
      vpose: disp ? 'seat' : 'out',
      self: disp ? null : s.person,
      fp: contacts ? (out === 'rec' ? 'dock' : 'lift') : null,
      key: s.step <= 1, grid: s.step >= 2,
      anat: s.step === 0 || (!disp && !cmp), contacts,
      fit: contacts ? contactsOf(s.person, pid, s.tcell) : [true, true, true],
      sel: s.step >= 2 ? `${s.pep}-${s.person}` : null, mutated: s.mutated,
    };
  }
  const sameCase = (a, b) => a && b && a.person === b.person && a.pid === b.pid;
  const inER = (Lk) => Lk.step === 0 || Lk.out === 'not';
  /** on tablet and phone: the y offsets of the key or grid and of the notes, from where they are drawn */
  function flowOf(Lk) {
    const W = E.G.flow;
    if (!W) return { f: 0, n: 0 };
    const kE = Lk.contacts ? 'sec' : Lk.cmp ? 'cmp' : 'anat', kF = Lk.grid ? 'grid' : 'key';
    const f = W.E[kE] - W.E.sec;
    return { f, n: E.G.notes.beside ? f : f + W.F[kF] - Math.max(W.F.key, W.F.grid) };
  }
  const shift = (dy) => `translate(0 ${fx(dy)})`;

  // ---------------------------------------------------------------- drawing
  function draw(root, L) {
    const G = geometry(L.name), u = G.u;
    const e = { G, L, root, V: {}, SELF: {}, FP: {}, grooves: {}, tcell: {}, anatPep: {}, out: {}, cells: {}, labs: [] };
    const frame = (x, y) => `translate(${fx(x)} ${fx(y)})`;
    // the key or grid, and the notes, are drawn where the tallest block under the groove puts them
    if (G.flow) {
      G.key.y = G.grid.y = G.under + G.flow.E.sec + G.flow.gap;
      G.notes.y = G.notes.beside ? G.key.y + G.notes.beside : G.key.y + Math.max(G.flow.F.key, G.flow.F.grid) + 22;
    }

    // ---- the header: the case, the place, who joins later
    e.head = F.caps(root, G.head[0], G.head[1], '', { fill: INK.type2 });
    e.place = [
      F.text(root, G.place[0], G.place[1], 'In the ER, where class I is loaded', 'fk-gloss', { fill: INK.type2 }),
      F.text(root, G.place[0], G.place[1], 'At the cell surface, seen from above', 'fk-gloss', { fill: INK.type2 }),
    ];
    e.people = F.text(root, G.people[0], G.people[1], 'Ben and Chen join at step 3', 'fk-gloss', { fill: INK.type3, anchor: G.people[2] });

    // ---- the main groove and what sits in it, drawn about the groove's centre
    const M = g(root, { transform: frame(G.gx, G.gy) });
    e.M = M;
    const tcL = g(M), grooveL = g(M), pepL = g(M), fpL = g(M), recL = g(M);
    for (const who of WHO) {
      const P = PEOPLE[who], grp = g(grooveL);
      const gt = grooveTop(grp, { u, pockets: P.pockets, ridge: P.ridge });
      nameGroove(gt, who);
      e.grooves[who] = { grp, gt };
    }
    const at = e.grooves.ana.gt.at;     // every groove shares the geometry
    for (const who of WHO) {
      const wrap = g(pepL);
      peptideTop(wrap, { u, anchors: PEOPLE[who].self, face: 'self', role: 'pep' });
      names.add(wrap, { kind: 'self', name: 'Self peptide', gloss: 'A fragment of one of the cell’s own proteins. Its anchors fit, so it fills the groove instead.', fill: ROLE.pep.text });
      e.SELF[who] = wrap;
    }
    for (const pid of VIRAL) {
      // the pose group moves and fades; the named peptide inside it leaves out the ✕ marks
      const pose = g(pepL), wrap = g(pose, { 'data-ppg': `viral-${pid}` });
      const pt = peptideTop(wrap, { u, anchors: PEPS[pid].anchors, face: PEPS[pid].face, role: 'hot' });
      const marks = [2, 9].map((i) => F.verdictMark(pose, { x: (i - 5) * u, y: -0.82 * u, kind: 'no', s: Math.max(12, 0.36 * u), color: ROLE.hot.text, w: 2 }));
      names.add(wrap, {
        kind: 'viral', name: `Viral peptide ${PEPS[pid].name}`, fill: ROLE.hot.text,
        gloss: () => `Nine residues. Its anchors, residues 2 and 9 (${anchorsWord(pid)}), point down into the pockets; its face, residues 4 to 6, points up.${pid === 'p1s' ? ' P1 with the anchor at residue 2 changed.' : ''}`,
      });
      e.V[pid] = { wrap: pose, marks, shades: pt.shades };
    }
    for (const tid of ['t1', 't2']) {
      const T = TCELLS[tid];
      const wrap = g(fpL, { 'data-ppg': `fp-${tid}` });
      const fp = tcrTop(wrap, { at, u });
      names.add(wrap, {
        kind: 'tcr', name: `${T.name}’s T-cell receptor`, fill: F.tone('cd8').text,
        gloss: `${owner(tid)}’s T cell, from above. Its Vα and Vβ halves lie diagonally; their loops (gold) touch both walls’ ridges and the peptide’s face.`,
      });
      e.FP[tid] = { wrap, at: fp.at };
    }
    e.REC = F.recognition(recL, { x: 0, y: 0, r: 1.5 * u, line: 'cd8', ang: -48, chipR: G.short ? 8 : 11 }).grp;

    // ---- labels on the main groove (in the same frame)
    const ML = g(root, { class: 'ppg-labels', transform: frame(G.gx, G.gy), style: 'pointer-events:none' });
    e.labs.push(ML);
    const lx = (x) => x - G.gx, ly = (y) => y - G.gy;    // stage → main frame
    const box = at.box;
    // the released peptide: its name and where, above the lane (texts set per case)
    e.lane = g(ML);
    e.laneName = F.text(e.lane, lx(G.lane.x), LANE_LAB * u, [['', 'fk-name', ROLE.hot.text], [G.short ? '  released in the ER' : '  released inside the cell', 'fk-gloss', INK.type2]], 'fk-name');
    // the T cell whose receptor lies on the groove: a small killer T cell in the lane, named, with a
    // leader to its receptor (shown only while the receptor is; the lane is empty then). One label per
    // groove it is tried in: in another person's groove it says so (a thought experiment).
    for (const tid of ['t1', 't2']) {
      const T = TCELLS[tid], r = Math.max(13, 0.42 * u), cx = box.x0 + r + 4, cy = G.tcY * u;
      const icon = g(tcL, { 'data-ppg': `tcell-${tid}` });
      F.tCell(icon, { x: cx, y: cy, r, kind: 'cd8', state: 'activated', polarity: 25 });
      names.add(icon, {
        kind: 'tcell', name: `${T.name}, ${owner(tid)}’s killer T cell`, fill: F.tone('cd8').text,
        gloss: () => `Not to scale: a real T cell is about a thousand times larger than this groove.${S.person !== T.owner ? ` Tried here in ${PEOPLE[S.person].name}’s groove.` : ' Its receptor lies across the groove.'}`,
      });
      const lab = {};
      for (const who of WHO) {
        const gl = who === T.owner ? [] : [`tried in ${PEOPLE[who].name}’s groove`];
        if (!G.short) gl.push('its receptor lies across the groove');
        gl.push('cell not to scale');
        lab[who] = F.label(ML, { x: cx + 1.45 * r + 8, y: cy - 3, name: `${T.name}, ${owner(tid)}’s T cell`, gloss: gl, fill: F.tone('cd8').text, to: e.FP[tid].at.top }).grp;
      }
      e.tcell[tid] = { icon, lab };
    }
    // step 1's names: the pocket and the wall under the groove, the self peptide under it, a displayed
    // viral peptide above it (in the lane, where a released one is named)
    const uy = ly(G.under);
    e.anat = g(ML);
    const pk0 = at.pocket(0);
    const anatLab = (o) => F.label(e.anat, o).grp;
    anatLab({ x: box.x0 + (G.short ? 0 : 4), y: uy + 10, name: 'Pocket', gloss: ['two in the floor,', 'shaped by HLA type'], fill: ROLE.self.text, to: [pk0[0], pk0[1] + 0.5 * u] });
    const wx = at.bead(4.3)[0];
    if (G.anatRows === 2) anatLab({ x: wx + 0.4 * u, y: uy + 68, anchor: 'middle', name: 'Groove wall', gloss: ['an α helix,', 'one on each side'], fill: ROLE.self.text, to: [wx, at.wall(4.3, 1)[1] + 0.15 * u] });
    else anatLab({ x: wx, y: uy + 10, anchor: 'middle', name: 'Groove wall', gloss: ['an α helix,', 'one on each side'], fill: ROLE.self.text, to: [wx, at.wall(4.3, 1)[1] + 0.15 * u] });
    const b8 = at.bead(8);
    for (const key of [...VIRAL, 'self']) {
      const viral = key !== 'self';
      const lab = viral
        ? F.label(e.anat, {
          x: box.x1 - (G.short ? 0 : 4), y: LANE_LAB * u, anchor: 'end', name: `Viral peptide ${PEPS[key].name}`,
          gloss: G.short ? ['anchors fit: displayed'] : ['both anchors fit, so it is displayed'], fill: ROLE.hot.text, to: [b8[0], b8[1] - 0.24 * u],
        })
        : F.label(e.anat, {
          x: box.x1 - (G.short ? 0 : 4), y: uy + 10, anchor: 'end', name: 'Self peptide',
          gloss: ['its anchors fit,', 'so it stays'], fill: ROLE.pep.text, to: [b8[0], b8[1] + 0.2 * u],
        });
      e.anatPep[key] = lab.grp;
    }

    // ---- the side view of the docking, under the groove
    drawSide(e, root, G);

    // ---- Ben's groove for comparison (P1* not displayed in this groove)
    e.cmp = g(root);
    {
      const C = G.cmp;
      const cg = g(e.cmp, { transform: frame(C.x, C.y) });
      const gt = grooveTop(cg, { u: C.u, pockets: PEOPLE.ben.pockets, ridge: PEOPLE.ben.ridge });
      nameGroove(gt, 'ben', 'cmp');
      const wrap = g(cg);
      peptideTop(wrap, { u: C.u, anchors: PEPS.p1s.anchors, face: PEPS.p1s.face, role: 'hot' });
      names.add(wrap, { kind: 'viral', name: 'Viral peptide P1* in Ben’s groove', fill: ROLE.hot.text, gloss: 'Its square anchor at residue 2 sits in Ben’s wide pocket, so Ben still displays it for his own T cells.' });
      const labs = g(e.cmp, { class: 'ppg-labels', style: 'pointer-events:none' });
      e.labs.push(labs);
      const lx0 = G.short ? 16 : C.x - 5.3 * C.u;
      const pw = gt.at.pocket(0);
      F.label(labs, {
        x: lx0, y: C.lab + 10, name: 'Ben’s groove',
        gloss: G.short ? ['his wide pocket takes the square: displayed,', 'for Ben’s own T cells to find'] : ['his wide pocket takes the square anchor, so P1* is still displayed,', 'for Ben’s own T cells to find'],
        fill: ROLE.self.text, to: [C.x + pw[0] - 0.62 * C.u * 0.75, C.y + pw[1] - 0.62 * C.u * 0.75],
      });
    }

    // ---- the outcome
    {
      const O = G.out;
      F.caps(root, O.x, O.y, 'Outcome', { fill: INK.type2 });
      const hy = O.y + 26;
      for (const k of ['rec', 'cant', 'not', 'shown']) {
        const grp = g(root);
        const ls = k === 'cant' && G.headLines === 2 ? (G.short ? ['Displayed, but this', 'T cell can’t read it'] : ['Displayed, but this T cell', 'can’t read it']) : [OUT[k]];
        if (k === 'shown') solid(grp, [-6, 0, 6].map((dx) => circleD(O.x + 9 + dx, hy - 6, 3.4)).join(''), 'hot', { size: 7 });
        else F.verdictMark(grp, { x: O.x + 8, y: hy - 6, kind: VERDICT[k], s: 15, color: k === 'not' ? INK.type2 : INK.type, w: 2.2 });
        F.lines(grp, O.x + 26, hy, ls, 'fk-head', { fill: INK.type, lh: 21 });
        e.out[k] = { grp, lines: ls.length };
      }
      e.outGloss = F.lines(root, O.x, hy + 24, ['', '', '', ''], 'fk-gloss', { fill: INK.type2 });
    }

    // ---- the key: which anchor fits which pocket, and one that doesn't
    {
      const K = G.key, s = K.s;
      e.key = g(root);
      F.caps(e.key, K.x, K.y, 'Which anchor fits which pocket', { fill: INK.type2 });
      const tiles = [['round', 'circle'], ['square', 'square'], ['triangle', 'triangle'], ['wide', 'square'], ['round', 'misfit']];
      const perRow = K.rows === 2 ? 3 : 5, step = (K.w - s) / (perRow - 1), rowStep = s + 54;
      tiles.forEach(([pk, an], i) => {
        const row = Math.floor(i / perRow), col = i % perRow;
        const cx = K.x + s / 2 + col * step, cy = K.y + 14 + s / 2 + row * rowStep;
        const tile = pocketTile(e.key, { x: cx, y: cy, s, pocket: pk, anchor: an });
        if (an === 'misfit') {
          F.verdictMark(e.key, { x: cx + s / 2 - 1, y: cy - s / 2 + 1, kind: 'no', s: 14, color: ROLE.hot.text, w: 2.2 });
          names.add(tile, { kind: 'key', name: 'A misfit', gloss: 'A square anchor doesn’t fit a round pocket: it cannot sit down, so that peptide is not displayed.', fill: ROLE.self.text });
        } else names.add(tile, { kind: 'key', name: `${POCKET[pk].word[0].toUpperCase()}${POCKET[pk].word.slice(1)} pocket`, gloss: `It holds an anchor shaped as ${POCKET[pk].takes}.${pk === 'wide' ? ' Here it holds a square.' : ''}`, fill: ROLE.self.text });
        const words = an === 'misfit' ? ['doesn’t', 'fit'] : pk === 'wide' ? ['wide:', 'circle or', 'square'] : [pk];
        F.lines(e.key, cx, cy + s / 2 + 18, words, 'fk-gloss', { anchor: 'middle', fill: an === 'misfit' ? ROLE.hot.text : INK.type2 });
      });
    }

    // ---- the notes
    e.notes = NOTES.map((n) => F.lines(root, G.notes.x, G.notes.y, F.wrap(n, G.notes.chars), 'fk-note', { fill: INK.type3 }));

    // ---- the grid (drawn last: its cells are buttons after the named parts in the Tab order)
    drawGrid(e, root, G);
    return e;
  }

  function drawSide(e, root, G) {
    const C = G.sec, grp = g(root, { transform: `translate(${fx(C.x)} ${fx(C.y)})` });
    const side = contactSide(grp, { us: C.us }), SG = side.S;
    names.add(side.walls, { kind: 'wall', name: 'The groove, cut across', gloss: 'Its floor and two walls seen end-on, with the peptide between the walls and the ridge on top of each.', fill: ROLE.self.text });
    const ridge = {}, face = {}, tcr = {};
    for (const who of WHO) {
      ridge[who] = side.ridge(who);
      names.add(ridge[who], { kind: 'ridge', name: `${PEOPLE[who].name}’s ridge, from the side`, gloss: 'Two residues on top of each wall, tall or short; they differ between HLA types.', fill: ROLE.self.text });
    }
    for (const f of FACES) {
      face[f] = side.face(f);
      names.add(face[f], { kind: 'face', name: 'The peptide’s face, from the side', gloss: 'Residues 4 to 6, tall or short, pointing up at the receptor.', fill: ROLE.hot.text });
    }
    for (const tid of ['t1', 't2']) {
      tcr[tid] = side.tcr(tid);
      tcr[tid].grp.setAttribute('data-ppg', `side-${tid}`);
      names.add(tcr[tid].grp, { kind: 'side', name: `${TCELLS[tid].name}’s receptor, from the side`, gloss: 'Its loops (gold) are shaped to what it reads: a notch for each tall residue. Where all three fit, it seats.', fill: F.tone('cd8').text });
    }
    // the title, and under each contact its name and whether it fits
    const labs = g(grp, { class: 'ppg-labels', style: 'pointer-events:none' });
    e.labs.push(labs);
    const title = F.caps(labs, G.short ? 16 - C.x : 0, SG.top - 10, '', { fill: INK.type2, anchor: G.short ? null : 'middle' });
    const marks = SG.cols.map((c, ci) => {
      const m = { yes: g(labs), no: g(labs) };
      for (const kind of ['yes', 'no']) F.verdictMark(m[kind], { x: c.cx, y: SG.fT + 13, kind, s: 13, color: kind === 'yes' ? INK.type : ROLE.hot.text, w: 2.1 });
      F.text(labs, c.cx, SG.fT + 36, CONTACT[ci], G.name === 'desktop' ? 'fk-name' : 'fk-gloss', { anchor: 'middle', fill: INK.type });
      return m;
    });
    e.SEC = { grp, base: side.base, ridge, face, tcr, title, marks, S: SG };
  }

  function nameGroove(gt, who, tag = who) {
    const P = PEOPLE[who];
    gt.body.setAttribute('data-ppg', `groove-${tag}`);
    gt.pockets.forEach((q, k) => q.setAttribute('data-ppg', `pocket-${tag}-${k}`));
    gt.ridge.forEach((q, k) => q.setAttribute('data-ppg', `ridge-${tag}-${k}`));
    names.add(gt.body, { kind: 'groove', name: `${P.name}’s class I groove`, gloss: 'MHC class I seen from above: a β-sheet floor between two α-helix walls. It is loaded with a peptide in the ER, then carried to the cell surface.', fill: ROLE.self.text });
    gt.pockets.forEach((q, k) => names.add(q, { kind: 'pocket', name: `Pocket under residue ${k ? 9 : 2}: ${POCKET[P.pockets[k]].word}`, gloss: `A recess in the floor that holds an anchor shaped as ${POCKET[P.pockets[k]].takes}. ${P.name}’s HLA type sets its shape.`, fill: ROLE.self.text }));
    gt.walls.forEach((q) => names.add(q, { kind: 'wall', name: 'Groove wall', gloss: 'An α helix. The two walls hold the peptide between them; the top of each carries the ridge.', fill: ROLE.self.text }));
    gt.ridge.forEach((q) => names.add(q, { kind: 'ridge', name: `${P.name}’s ridge`, gloss: 'Two residues on top of the wall, tall (larger) or short, that differ between HLA types. The T-cell receptor touches them as well as the peptide.', fill: ROLE.self.text }));
  }

  function drawGrid(e, root, G) {
    const R = G.grid;
    const grp = g(root, { class: 'ppg-grid', role: 'group', 'aria-label': 'Outcome for each person and peptide' });
    e.grid = grp;
    e.gridTitle = {};
    for (const tid of ['t1', 't2']) {
      const t = g(grp);
      F.text(t, R.x, R.y, `What T cell ${TCELLS[tid].name} sees`, 'fk-head', { fill: INK.type });
      F.text(t, R.x, R.y + 20, `${TCELLS[tid].name} is ${owner(tid)}’s T cell, tried in each groove`, 'fk-gloss', { fill: INK.type2 });
      e.gridTitle[tid] = t;
    }
    const y0 = R.y + 72, x0 = R.x + R.hw;
    WHO.forEach((who, j) => {
      const cx = x0 + j * R.cw + R.cw / 2;
      F.text(grp, cx, y0 - 26, PEOPLE[who].name, 'fk-name', { anchor: 'middle', fill: INK.type });
      pocketIcon(grp, { x: cx, y: y0 - 12, u: G.short ? 9 : 10, pockets: PEOPLE[who].pockets });
    });
    e.rowHead = {};
    ROWS.forEach((rid, i) => {
      const my = y0 + i * R.rh + R.rh / 2;
      for (const pid of rid === 'p1' ? ['p1', 'p1s'] : [rid]) {
        const h = g(grp);
        F.text(h, R.x, my + 5, PEPS[pid].name, 'fk-name', { fill: ROLE.hot.text });
        e.rowHead[pid] = h;
      }
      WHO.forEach((who, j) => {
        const x = x0 + j * R.cw, y = y0 + i * R.rh, key = `${rid}-${who}`;
        const cell = g(grp, { class: 'ppg-cell', role: 'button', tabindex: '0', 'data-cell': key, 'aria-pressed': 'false' });
        el('rect', { x: x + 2, y: y + 2, width: R.cw - 4, height: R.rh - 4, rx: 4, fill: INK.paper, stroke: INK.frame, 'stroke-width': 1, class: 'fk-ground' }, cell);
        const sel = el('rect', { x: x + 2, y: y + 2, width: R.cw - 4, height: R.rh - 4, rx: 4, fill: 'none', stroke: INK.type, 'stroke-width': 2.2 }, cell);
        const layers = {};
        for (const tid of ['t1', 't2']) for (const pid of rid === 'p1' ? ['p1', 'p1s'] : [rid]) {
          const o = outcome(who, pid, tid), lay = g(cell);
          // on a phone the longest word takes two lines, clear of the cell's frame
          const words = R.split && o === 'not' ? ['not', 'displayed'] : [CELL_WORD[o]];
          const my = y + R.rh / 2 - (words.length - 1) * 7;
          F.verdictMark(lay, { x: x + R.cw / 2, y: my - 9, kind: VERDICT[o], s: 14, color: o === 'not' ? INK.type3 : INK.type, w: 2 });
          F.lines(lay, x + R.cw / 2, my + 14, words, 'fk-gloss', { anchor: 'middle', fill: o === 'not' ? INK.type3 : INK.type, lh: 14 });
          layers[`${tid}-${pid}`] = lay;
        }
        el('rect', { class: 'ppg-focus', x: x - 1, y: y - 1, width: R.cw + 2, height: R.rh + 2, rx: 6, fill: 'none', stroke: INK.type, 'stroke-width': 2 }, cell);
        ctx.on(cell, 'click', () => pickCell(who, rid));
        ctx.on(cell, 'keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pickCell(who, rid); } });
        e.cells[key] = { cell, sel, layers, who, rid };
      });
    });
    const ny = y0 + 3 * R.rh + 24;
    e.gridNote = F.lines(R.noteX ? root : grp, R.noteX ?? R.x, R.noteX ? R.y + 4 : ny, F.wrap(GRID_NOTE, R.noteChars), 'fk-note', { fill: INK.type3 });
  }

  // ---------------------------------------------------------------- texts that follow the case
  function caseLine(Lk) {
    const P = PEOPLE[Lk.person], pn = PEPS[Lk.pid].name, short = E.G.short;
    const parts = [P.name, short ? pn : `viral peptide ${pn}`];
    if (Lk.step >= 1) parts.push(short ? TCELLS[Lk.tid].name : `${TCELLS[Lk.tid].name}, ${owner(Lk.tid)}’s T cell`);
    return parts.join(' · ');
  }
  function outGloss(Lk) {
    const pn = PEPS[Lk.pid].name;
    if (Lk.out === 'not') return whyNot(Lk);
    if (Lk.out === 'shown') return `Both anchors sit down in their pockets, so the groove carries ${pn} to the cell surface.`;
    if (Lk.out === 'rec') return 'All three contacts fit: the peptide’s face, and the ridge on both walls, which differs between HLA types.';
    return Lk.fit[1] ? 'Only the peptide’s face fits; the walls’ ridges hold the receptor off.' : 'None of the three contacts fits, so the receptor is held off.';
  }
  function whyNot(Lk) {
    const mis = misfits(Lk.person, Lk.pid), P = PEOPLE[Lk.person], A = PEPS[Lk.pid].anchors, pn = PEPS[Lk.pid].name;
    const pocket = (k) => `${P.name}’s ${POCKET[P.pockets[k]].word} pocket`;
    let why;
    if (Lk.pid === 'p1s' && mis.length === 1 && mis[0] === 0) why = `P1*’s anchor at residue 2 is now a square: it doesn’t fit ${pocket(0)}`;
    else if (mis.length === 2) why = `Neither of ${pn}’s anchors fits ${P.name}’s pockets`;
    else why = `${pn}’s ${A[mis[0]]} anchor at residue ${mis[0] ? 9 : 2} doesn’t fit ${pocket(mis[0])}`;
    return `${why}, so a self peptide binds ${Lk.pid === 'p1s' ? '' : 'the groove '}instead.`;
  }
  function writeTexts(Lk) {
    E.head.textContent = caseLine(Lk);
    const og = F.wrap(outGloss(Lk), E.G.out.glossChars);
    const hl = E.out[Lk.out].lines;
    [...E.outGloss.children].forEach((ts, i) => { ts.textContent = og[i] || ''; ts.setAttribute('y', fx(E.G.out.y + 26 + 21 * (hl - 1) + 24 + i * F.TYPE.glossStep)); });
    if (!Lk.disp) {
      E.laneName.firstChild.textContent = `Viral peptide ${PEPS[Lk.pid].name}`;
      E.laneName.lastChild.textContent = E.G.short ? '  released in the ER' : `  released inside ${PEOPLE[Lk.person].name}’s cell`;
    }
    if (Lk.contacts) {
      const n = Lk.fit.filter(Boolean).length, T = TCELLS[Lk.tid].name;
      E.SEC.title.textContent = `${E.G.short ? 'Side view' : `${T}’s receptor from the side`} · ${n} of 3 contacts ${n === 1 ? 'fits' : 'fit'}`;
    }
  }

  // ---------------------------------------------------------------- poses
  const vPose = (pose) => {
    const u = E.G.u, dy = LANE_DY * u;
    if (pose === 'seat') return 'translate(0 0) rotate(0) scale(1)';
    if (pose === 'raised') return 'translate(0 0) rotate(0) scale(1.06)';
    if (pose === 'entry') return `translate(0 ${fx(dy)}) rotate(0) scale(1)`;
    return `translate(${fx(0.9 * u)} ${fx(dy)}) rotate(-4) scale(0.8)`;   // out: lifted out, receding into the ER
  };
  const fpPose = (pose) => {
    const u = E.G.u;
    if (pose === 'dock') return 'translate(0 0) scale(1)';
    if (pose === 'lift') return `translate(${fx(-0.16 * u)} ${fx(-0.24 * u)}) scale(1.05)`;
    return `translate(${fx(-0.34 * u)} ${fx(-0.44 * u)}) scale(1.12)`;    // hover: on its way in or out
  };
  const FP_ALPHA = { dock: 1, lift: 0.5 };
  /** the side view's receptor: its rest (or, hover: high above it) and each tab's reach */
  const sidePoseOf = (Lk) => sidePose(Lk.fit, E.SEC.S.D);
  const sideAt = (Lk, hover = false) => shift(-(sidePoseOf(Lk).lift + (hover ? 0.55 * E.SEC.S.us : 0)));

  /** [element, opacity] for every part a look sets by opacity alone */
  function plain(Lk) {
    const out = [];
    WHO.forEach((w) => out.push([E.grooves[w].grp, w === Lk.person ? 1 : 0]));
    // loading, and a release, happen in the ER; only a displayed peptide meets its T cell at the surface.
    // "Ben and Chen join" goes once Chen's T cell is in the case.
    out.push([E.place[0], inER(Lk) ? 1 : 0], [E.place[1], inER(Lk) ? 0 : 1], [E.people, Lk.step === 0 || (Lk.step === 1 && Lk.tid === 't1') ? 1 : 0]);
    for (const k of Object.keys(E.out)) out.push([E.out[k].grp, k === Lk.out ? 1 : 0]);
    out.push([E.key, Lk.key ? 1 : 0], [E.grid, Lk.grid ? 1 : 0], [E.gridNote, Lk.grid ? 1 : 0]);
    out.push([E.notes[0], Lk.step === 0 ? 1 : 0], [E.notes[1], Lk.step === 0 ? 0 : 1]);
    out.push([E.lane, Lk.disp ? 0 : 1]);
    for (const tid of ['t1', 't2']) {
      out.push([E.gridTitle[tid], tid === Lk.tid ? 1 : 0], [E.tcell[tid].icon, Lk.fp && tid === Lk.tid ? 1 : 0]);
      WHO.forEach((w) => out.push([E.tcell[tid].lab[w], Lk.fp && tid === Lk.tid && w === Lk.person ? 1 : 0]));
    }
    out.push([E.anat, Lk.anat ? 1 : 0]);
    for (const [k, node] of Object.entries(E.anatPep)) out.push([node, (Lk.disp ? k === Lk.pid : k === 'self') ? 1 : 0]);
    // the side view: the case's ridge and face, each contact's mark
    out.push([E.SEC.grp, Lk.contacts ? 1 : 0]);
    WHO.forEach((w) => out.push([E.SEC.ridge[w], w === Lk.person ? 1 : 0]));
    FACES.forEach((f) => out.push([E.SEC.face[f], f === PEPS[Lk.pid].face ? 1 : 0]));
    E.SEC.marks.forEach((m, k) => out.push([m.yes, Lk.fit[k] ? 1 : 0], [m.no, Lk.fit[k] ? 0 : 1]));
    out.push([E.cmp, Lk.cmp ? 1 : 0]);
    for (const pid of ['p1', 'p1s']) out.push([E.rowHead[pid], (pid === 'p1s') === Lk.mutated ? 1 : 0]);
    for (const c of Object.values(E.cells)) {
      const pid = c.rid === 'p1' && Lk.mutated ? 'p1s' : c.rid;
      for (const [k, lay] of Object.entries(c.layers)) out.push([lay, k === `${Lk.tid}-${pid}` ? 1 : 0]);
      out.push([c.sel, Lk.sel === `${c.rid}-${c.who}` ? 1 : 0]);
    }
    return out;
  }
  // parts whose words change with the case: they fade in once the trial has resolved
  const worded = () => [E.head, E.outGloss, E.lane, E.SEC.title];
  // the blocks that follow the one above them (tablet and phone)
  const flowed = () => [[E.key, 'f'], [E.grid, 'f'], [E.gridNote, E.G.grid.noteX ? 'f' : null], [E.notes[0], 'n'], [E.notes[1], 'n']].filter((x) => x[1]);

  /** land on a look at once */
  function apply(Lk) {
    writeTexts(Lk);
    F.setAlpha(E.head, 1);
    F.setAlpha(E.outGloss, 1);
    F.setAlpha(E.SEC.title, 1);
    for (const [node, a] of plain(Lk)) F.setAlpha(node, a);
    for (const pid of VIRAL) {
      const V = E.V[pid], on = pid === Lk.pid;
      V.wrap.setAttribute('transform', vPose(on ? Lk.vpose : 'entry'));
      F.setAlpha(V.wrap, on ? 1 : 0);
      const mis = on && !Lk.disp ? misfits(Lk.person, pid) : [];
      V.marks.forEach((m, k) => F.setAlpha(m, mis.includes(k) ? 1 : 0));
      V.shades.forEach((sh) => F.setAlpha(sh, on && Lk.vpose === 'seat' ? 1 : 0));
    }
    WHO.forEach((w) => F.setAlpha(E.SELF[w], Lk.self === w ? 1 : 0));
    WHO.forEach((w) => E.SELF[w].setAttribute('transform', 'translate(0 0) scale(1)'));
    const SP = sidePoseOf(Lk);
    for (const tid of ['t1', 't2']) {
      const on = Lk.fp && tid === Lk.tid;
      E.FP[tid].wrap.setAttribute('transform', fpPose(on ? Lk.fp : 'hover'));
      F.setAlpha(E.FP[tid].wrap, on ? FP_ALPHA[Lk.fp] : 0);
      const T = E.SEC.tcr[tid];
      T.grp.setAttribute('transform', sideAt(Lk, !on));
      F.setAlpha(T.grp, on ? 1 : 0);
      T.tabs.forEach((q, k) => q.setAttribute('transform', shift(on ? SP.ext[k] : 0)));
    }
    F.setAlpha(E.REC, Lk.out === 'rec' ? 1 : 0);
    const fl = flowOf(Lk);
    for (const [node, k] of flowed()) node.setAttribute('transform', shift(fl[k]));
    paintCells(Lk);
    shownLook = Lk;
  }
  function paintCells(Lk) {
    for (const c of Object.values(E.cells)) {
      const pid = c.rid === 'p1' && Lk.mutated ? 'p1s' : c.rid;
      const o = outcome(c.who, pid, Lk.tid);
      c.cell.setAttribute('aria-label', `${PEOPLE[c.who].name}, peptide ${PEPS[pid].name}: ${OUT[o]}`);
      c.cell.setAttribute('aria-pressed', String(Lk.sel === `${c.rid}-${c.who}`));
      c.cell.setAttribute('tabindex', Lk.grid ? '0' : '-1');
    }
  }

  const alphaOf = (node) => (node.style.visibility === 'hidden' ? 0 : node.style.opacity === '' ? 1 : parseFloat(node.style.opacity));
  function finishTrial() { if (trial) { trial.kill(); trial = null; if (shownLook) apply(shownLook); } }
  // off-screen, in a hidden tab or under reduced motion a running trial lands on its end state
  ctx.track({ pause() { if (trial) { finishTrial(); names.sync(); } }, resume() {}, stop() { trial?.kill(); trial = null; } });

  /** go to the current case: a trial from what is on screen, or at once */
  function go({ instant = false } = {}) {
    finishTrial();
    names.hide();
    const B = look(S), A = shownLook;
    if (instant || ctx.reducedMotion || !ctx.visible || document.hidden || !A || !E) { apply(B); names.sync(); return; }
    const tl = gsap.timeline({ paused: true, onComplete: () => { trial = null; apply(B); names.sync(); } });
    // what stays put fades to its new opacity; what changes its words fades in at the end
    const before = new Map(plain(A).map(([n]) => [n, alphaOf(n)]));
    writeTexts(B);
    const retry = !sameCase(A, B);
    const morph = A.pid === 'p1' && B.pid === 'p1s' && A.person === B.person && A.vpose === 'seat';
    const fpChange = retry || A.fp !== B.fp || A.tid !== B.tid;
    let t = 0;
    // 1 · leave: the receptor lifts away, the old peptides leave the groove
    if (A.fp && fpChange) {
      const W = E.FP[A.tid].wrap, SW = E.SEC.tcr[A.tid];
      tl.to(W, { attr: { transform: fpPose('hover') }, duration: 0.45, ease: MOVE }, 0);
      F.fade(tl, W, 0, 0, { dur: 0.4, ease: FADE });
      tl.to(SW.grp, { attr: { transform: sideAt(A, true) }, duration: 0.45, ease: MOVE }, 0);
      SW.tabs.forEach((q) => tl.to(q, { attr: { transform: shift(0) }, duration: 0.3, ease: MOVE }, 0));
      F.fade(tl, SW.grp, 0, 0.05, { dur: 0.4, ease: FADE });
      t = 0.4;
    }
    if (A.out === 'rec' && (B.out !== 'rec' || fpChange)) F.fade(tl, E.REC, 0, 0, { dur: 0.25, ease: FADE });
    if (retry && !morph) {
      const V = E.V[A.pid];
      F.fade(tl, V.wrap, 0, t * 0.5, { dur: 0.4, ease: FADE });
      V.marks.forEach((m) => F.fade(tl, m, 0, 0, { dur: 0.2, ease: FADE }));
      if (A.self) F.fade(tl, E.SELF[A.self], 0, t * 0.5, { dur: 0.35, ease: FADE });
      // the side view's face leaves with the peptide, and comes back when the new one sits down
      FACES.forEach((f) => F.fade(tl, E.SEC.face[f], 0, t * 0.5, { dur: 0.3, ease: FADE }));
      t = Math.max(t, t * 0.5 + 0.5);
    }
    if (A.person !== B.person) t = Math.max(t, 0.55);   // the grooves cross-fade (below) before the new trial
    // 2 · the trial: the peptide drops into the groove; it sits down, or it is lifted out and released
    let tEnd = t;
    if (retry || morph) {
      const V = E.V[B.pid];
      if (morph) {
        tl.set(V.wrap, { attr: { transform: vPose('seat') } }, t);
        V.shades.forEach((sh) => tl.set(sh, { autoAlpha: 1 }, t));
        F.fade(tl, E.V.p1.wrap, 0, t, { dur: 0.5, ease: FADE });
        F.fade(tl, V.wrap, 1, t, { dur: 0.5, ease: FADE });
        t += 0.55;
      } else {
        tl.set(V.wrap, { attr: { transform: vPose('entry') } }, t);
        V.shades.forEach((sh) => tl.set(sh, { autoAlpha: 0 }, t));
        F.fade(tl, V.wrap, 1, t, { dur: 0.3, ease: FADE });
        // it sits down, or (an anchor that misfits) rests on the rim, not going in
        tl.to(V.wrap, { attr: { transform: vPose(B.vpose === 'out' ? 'raised' : 'seat') }, duration: 0.6, ease: MOVE }, t + 0.2);
        // sitting down, the rim's shade falls across its anchors
        if (B.vpose === 'seat') V.shades.forEach((sh) => F.fade(tl, sh, 1, t + 0.6, { dur: 0.25, ease: FADE }));
        F.fade(tl, E.SEC.face[PEPS[B.pid].face], 1, t + 0.6, { dur: 0.3, ease: FADE });
        t += 0.8;
      }
      if (B.vpose === 'out') {
        V.shades.forEach((sh) => F.fade(tl, sh, 0, t, { dur: 0.15, ease: FADE }));
        if (morph) tl.to(V.wrap, { attr: { transform: vPose('raised') }, duration: 0.25, ease: MOVE }, t);
        tl.to(V.wrap, { attr: { transform: vPose('out') }, duration: 0.65, ease: MOVE }, t + 0.45);
        const mis = misfits(B.person, B.pid);
        V.marks.forEach((m, k) => { if (mis.includes(k)) F.fade(tl, m, 1, t + 0.95, { dur: 0.3, ease: FADE }); });
        const SW = E.SELF[B.self];
        tl.set(SW, { attr: { transform: 'translate(0 0) scale(1.08)' } }, t + 0.7);
        F.fade(tl, SW, 1, t + 0.75, { dur: 0.4, ease: FADE });
        tl.to(SW, { attr: { transform: 'translate(0 0) scale(1)' }, duration: 0.45, ease: MOVE }, t + 0.75);
        t += 1.25;
      }
      tEnd = t;
    } else if (A.self !== B.self) {
      if (A.self) F.fade(tl, E.SELF[A.self], 0, 0, { dur: 0.35, ease: FADE });
      if (B.self) F.fade(tl, E.SELF[B.self], 1, 0.2, { dur: 0.4, ease: FADE });
    }
    // the place: a new trial loads in the ER; a displayed peptide then meets its T cell at the surface,
    // so the header moves there only when the receptor comes down
    const handled = new Set(E.place);
    if (retry && !morph) FACES.forEach((f) => handled.add(E.SEC.face[f]));
    const [erA, erB] = [inER(A), inER(B)];
    const placeTo = (er, at) => { F.fade(tl, E.place[er ? 1 : 0], 0, at, { dur: 0.3, ease: FADE }); F.fade(tl, E.place[er ? 0 : 1], 1, at + 0.05, { dur: 0.45, ease: FADE }); };
    if ((retry || morph) && !erB) { if (!erA) placeTo(true, 0.1); placeTo(false, tEnd); }
    else if (erA !== erB) placeTo(erB, 0.1);
    // 3 · the receptor comes down: it seats, or it is held off (a contact that fits still reaches down)
    for (const tid of ['t1', 't2']) {
      const on = B.fp && tid === B.tid, was = A.fp && tid === A.tid, T = E.tcell[tid];
      handled.add(T.icon); WHO.forEach((w) => handled.add(T.lab[w]));
      // a new trial clears the lane for the peptide; the T cell comes back with its receptor (and the
      // label for the groove it is tried in: a new person is always a new trial)
      const leave = was && (!on || retry), come = on && (!was || retry);
      if (leave) { F.fade(tl, T.icon, 0, 0, { dur: 0.3, ease: FADE }); F.fade(tl, T.lab[A.person], 0, 0, { dur: 0.25, ease: FADE }); }
      if (come) { F.fade(tl, T.icon, 1, tEnd, { dur: 0.4, ease: FADE }); F.fade(tl, T.lab[B.person], 1, tEnd + 0.3, { dur: 0.4, ease: FADE }); }
    }
    // the side view comes in with its receptor, and goes with it
    handled.add(E.SEC.grp);
    if (B.contacts && !A.contacts) F.fade(tl, E.SEC.grp, 1, Math.max(0, tEnd - 0.25), { dur: 0.4, ease: FADE });
    else if (!B.contacts && A.contacts) F.fade(tl, E.SEC.grp, 0, 0.3, { dur: 0.35, ease: FADE });
    if (B.fp && fpChange) {
      const W = E.FP[B.tid].wrap, SW = E.SEC.tcr[B.tid], SP = sidePoseOf(B);
      tl.set(W, { attr: { transform: fpPose('hover') } }, tEnd);
      F.fade(tl, W, 1, tEnd, { dur: 0.35, ease: FADE });
      tl.to(W, { attr: { transform: fpPose('dock') }, duration: 0.6, ease: MOVE }, tEnd);
      tl.set(SW.grp, { attr: { transform: sideAt(B, true) } }, tEnd);
      SW.tabs.forEach((q) => tl.set(q, { attr: { transform: shift(0) } }, tEnd));
      F.fade(tl, SW.grp, 1, tEnd, { dur: 0.35, ease: FADE });
      tl.to(SW.grp, { attr: { transform: sideAt(B) }, duration: 0.6, ease: MOVE }, tEnd);
      tEnd += 0.65;
      if (B.fp === 'lift') {
        tl.to(W, { attr: { transform: fpPose('lift') }, duration: 0.5, ease: MOVE }, tEnd + 0.25);
        F.fade(tl, W, FP_ALPHA.lift, tEnd + 0.25, { dur: 0.5, ease: FADE });
        SW.tabs.forEach((q, k) => { if (SP.ext[k]) tl.to(q, { attr: { transform: shift(SP.ext[k]) }, duration: 0.45, ease: MOVE }, tEnd + 0.15); });
        tEnd += 0.75;
      }
    }
    if (B.out === 'rec' && (A.out !== 'rec' || fpChange)) F.fade(tl, E.REC, 1, tEnd - 0.05, { dur: 0.4, ease: FADE });
    // the blocks under the groove make room, or close up
    const fa = flowOf(A), fb = flowOf(B);
    for (const [node, k] of flowed()) if (Math.abs(fa[k] - fb[k]) > 0.5) tl.to(node, { attr: { transform: shift(fb[k]) }, duration: 0.6, ease: MOVE }, 0.1);
    // 4 · everything set by opacity, and the words
    const tIn = Math.max(0, tEnd - 0.15);
    const target = new Map(plain(B));
    for (const node of worded()) {
      const a1 = target.get(node) ?? 1, a0 = before.get(node) ?? alphaOf(node);
      target.delete(node);
      if (a1 > 0) { F.setAlpha(node, 0); F.fade(tl, node, a1, node === E.head ? 0.05 : tIn, { dur: 0.4, ease: FADE }); }
      else if (a0 > 0) F.fade(tl, node, 0, 0, { dur: 0.25, ease: FADE });
    }
    // the readouts of the outcome change over when the trial resolves; the layout's parts at once
    const late = new Set([...Object.values(E.out).map((o) => o.grp), ...Object.values(E.rowHead), ...E.SEC.marks.flatMap((m) => [m.yes, m.no])]);
    for (const c of Object.values(E.cells)) for (const lay of Object.values(c.layers)) late.add(lay);
    const early = new Set([...WHO.map((w) => E.grooves[w].grp), ...WHO.map((w) => E.SEC.ridge[w]), ...FACES.map((f) => E.SEC.face[f]), ...Object.values(E.cells).map((c) => c.sel), ...E.place, E.people, E.key, E.grid, E.gridNote, ...Object.values(E.gridTitle), ...E.notes]);
    for (const [node, a1] of target) {
      const a0 = before.get(node) ?? 0;
      if (handled.has(node) || Math.abs(a1 - a0) < 1e-3) continue;
      if (late.has(node)) { F.fade(tl, node, a1, tIn, { dur: 0.35, ease: FADE }); continue; }
      const at = early.has(node) ? (a1 > a0 ? 0.15 : 0.1) : a1 > a0 ? tIn : 0;
      F.fade(tl, node, a1, at, { dur: a1 < a0 ? 0.3 : 0.45, ease: FADE });
    }
    paintCells(B);
    shownLook = B;
    if (!tl.duration()) { tl.kill(); apply(B); names.sync(); return; }
    trial = tl;
    tl.play();
  }

  // ---------------------------------------------------------------- controls
  const ctl = ctx.h('div', { class: 'ppg-ctl' });
  const pepCtl = ctx.ui.segmented({
    label: 'Peptide', value: 'p1',
    options: ROWS.map((p) => ({ value: p, label: PEPS[p].name })),
    onChange: (v) => { S.pep = v; go(); say(); paintControls(); },
    parent: ctl,
  });
  const swapBtn = ctx.ui.button({
    label: 'Swap to a different T cell', icon: 'replay', variant: 'ghost', parent: ctl,
    onClick: () => { S.tcell = S.tcell === 't1' ? 't2' : 't1'; go(); say(); },
  });
  const mutCtl = ctx.ui.toggle({
    label: 'Change one anchor in P1', checked: false, parent: ctl,
    onChange: (on) => { S.mutated = on; if (on) S.pep = 'p1'; go(); say(); paintControls(); },
  });
  function pickCell(who, rid) {
    if (S.step < 2) return;
    S.person = who; S.pep = rid;
    go(); say(); paintControls();
  }
  function say() {
    const Lk = look(S);
    ctx.announce(`${PEOPLE[Lk.person].name}, peptide ${PEPS[Lk.pid].name}${Lk.step >= 1 ? `, T cell ${TCELLS[Lk.tid].name}` : ''}: ${OUT[Lk.out]}.`);
  }
  function paintControls() {
    swapBtn.el.hidden = S.step < 1;
    mutCtl.el.hidden = S.step < 3;
    mutCtl.set(S.mutated);
    pepCtl.set(S.pep);
    const b1 = pepCtl.el.querySelector('[data-value="p1"]');
    if (b1) b1.lastChild.textContent = S.mutated ? 'P1*' : 'P1';
  }

  // ---------------------------------------------------------------- stage and stepper
  await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'Figure 4.2: a class I peptide-binding groove seen from above, the peptide in it and a T-cell receptor across it, with a side view of the receptor’s contacts' },
    draw: (root, L) => { trial?.kill(); trial = null; E = draw(root, L); shownLook = null; apply(look(S)); },
    onLayout: () => { names.hide(); apply(look(S)); names.sync(); },
  });
  stepper = ctx.ui.stepper({
    steps: ctx.steps.map(() => ({ enter() {} })),
    reset() {},
    onChange(i, { instant }) {
      const was = S.step;
      S.step = i;
      if (i <= 1) S.person = 'ana';
      if (i <= 2) S.mutated = false;
      if (i === 3 && was !== 3) {
        // step 4 opens on Ana's groove holding P1 for T1, then changes its anchor
        Object.assign(S, { person: 'ana', pep: 'p1', tcell: 't1', mutated: false });
        if (!instant && !ctx.reducedMotion) { finishTrial(); apply(look(S)); }
        S.mutated = true;
      }
      paintControls();
      go({ instant });
    },
  });
  ctx.controls.append(ctl);
  paintControls();

  return {
    destroy() { finishTrial(); names.hide(); ctl.remove(); },
  };
}
