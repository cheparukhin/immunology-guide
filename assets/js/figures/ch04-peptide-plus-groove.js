// ch04-peptide-plus-groove · Figure 4.2 "Peptide plus groove", on the Focus kit (assets/js/focus/).
//
// One view carries every state: one person's class I groove seen from above, large, as the T cell
// meets it. Its floor has two pockets (under residues 2 and 9) shaped by that person's HLA type, and
// its two walls carry the person's ridge: two residues on top of each wall, each tall or short. A
// peptide from above shows its anchors as circle, square or triangle and its face (residues 4–6) as
// tall or short residues (larger from above is taller). Under it stands the same thing from the side:
// cut along the peptide while one is tried (its anchors down in the pockets, its face up), cut along
// the receptor once one has come.
// Display is a fit: both anchors sit down in pockets of their shape, or the peptide is released inside
// the cell and a self peptide takes the groove. Recognition is a fit too: each of the receptor's six
// loops (gold) is cut to the height of what it reads, two on the ridge of each wall and two on the face
// between them (one of these closes on two residues): from above a wide ring for a tall residue and a close one for a short, from the side a
// deep notch and a shallow one. Where all three contacts fit it seats flush. A tall residue where it
// expects a short one holds it off the groove; a contact that fits still reaches down (1 of 3 is seen
// as one seated contact between two that are held off).
//   Step 1  Ana; peptide P1 / P2 / P3, tried in her groove in the ER; a key of which anchor fits which
//           pocket (and one that doesn't).
//   Step 2  Ana's T cell arrives; "Swap to a different T cell" (T1 ↔ T2); the side view shows its three
//           contacts, each marked ✓ or ✕; the key is of which loop fits which residue (and one that doesn't).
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
// The groove, the peptide and the receptor from above are the kit's (focus/groove.js: grooveTop, peptideTop, tcrTop), as
// are the rule of every fit (ANCHOR, POCKET, fits()) and the grid's grooveMini and peptideMini. Drawn here with the kit's
// painter: both views from the side, and the loops of the key. As in the structures the receptor runs from the lower wall
// on the left, under Vα, to the upper wall on the right, under Vβ.
import * as F from '../focus/index.js';

const ID = 'ch04-peptide-plus-groove';
const { g, el, fx, I, INK, MOL, T, mix, ROLE, ANCHOR, POCKET, fits } = F;
const MOVE = F.EASE.move;
const FADE = F.EASE.fade;

// ================================================================== the teaching model
// Anchors and pockets: the kit's ANCHOR and POCKET sizes, which make every fit and misfit geometric,
// and fits(pocket, anchor) (focus/groove.js).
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
// each T cell's loops are a cast of the contacts it reads: the ridge [upper, lower] and the face
const TCELLS = {
  t1: { name: 'T1', owner: 'ana', walls: ['TS', 'ST'], face: 'x' },
  t2: { name: 'T2', owner: 'chen', walls: ['ST', 'TS'], face: 'z' },
};
const pidOf = (S) => (S.pep === 'p1' && S.mutated ? 'p1s' : S.pep);
const misfits = (who, pid) => [0, 1].filter((k) => !fits(PEOPLE[who].pockets[k], PEPS[pid].anchors[k]));
const shown = (who, pid) => misfits(who, pid).length === 0;
/** [lower wall, face, upper wall], as the side view shows them from left to right: does each contact fit? */
const contactsOf = (who, pid, tid) => {
  const P = PEOPLE[who], tc = TCELLS[tid];
  return [tc.walls[1] === P.ridge[1], PEPS[pid].face === tc.face, tc.walls[0] === P.ridge[0]];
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
const CONTACT = ['Lower wall', 'Peptide face', 'Upper wall'];
const GRID_NOTE = 'Each real person has up to six class I types, so real coverage is broader than this grid — but the differences between people are real.';
const NOTES = [
  'Simplified: two of a groove’s six pockets are drawn, and binding is graded, not yes or no.',
  'Simplified: three contacts stand for the receptor’s six loops (CDRs); anchors at residues 2 and 9 are common, not universal.',
];
const anchorsWord = (pid) => PEPS[pid].anchors.join(' and ');
const owner = (tid) => PEOPLE[TCELLS[tid].owner].name;

// ================================================================== layouts
// desktop: the pictures on the left (the groove from above and, under it, a view from the side or Ben's groove), the
// words and the key or grid on the right. tablet and compact: one column, the pictures, then the key or grid, then the
// notes (compact; on tablet the notes sit beside the key or grid). These follow the block above them, and share out the
// room a short state leaves (flow), so the column has no hole whichever blocks a state shows.
const LAYOUTS = { desktop: { w: 1152, h: 640 }, tablet: { w: 600, h: 916 }, compact: { w: 328, h: 960 } };

// lane: where a released peptide floats, above the groove (LANE_DY, in u), and the line naming the
// peptide (LANE_LAB, in u above the groove's centre). tcY: the small T cell's centre, in u from the
// groove's centre (it shares the lane, never at the same time).
const LANE_DY = -2.6, LANE_LAB = -3.42;
function geometry(name) {
  if (name === 'desktop') {
    const u = 58, gx = 392, gy = 284, under = gy + 1.62 * u + 28;
    return {
      name, u, gx, gy, short: false, headLines: 2,
      head: [24, 34], place: [24, 56], people: [760, 56, 'end'],
      out: { x: 800, y: 84, glossChars: 50 },
      lane: { x: gx - 5.3 * u }, tcY: -2.9, rcv: 326, loops: 570,
      under, anatRows: 1,
      sec: { x: gx, y: 586, us: 52, title: [24, 470], side: 566 },
      along: { y: under + 166, row: under + 78, title: 24, down: 150, up: gx + 8 },
      cmp: { u: 47, x: gx, y: under + 136, lab: under },
      key: { x: 800, y: 246, w: 328, s: 92 },
      grid: { x: 800, y: 246, hw: 52, cw: 92, rh: 52, head: 94, noteChars: 56 },
      notes: { x: 800, y: 592, chars: 58 },
    };
  }
  if (name === 'tablet') {
    const u = 46, gx = 300, gy = 346, under = gy + 1.62 * u + 14;
    return {
      name, u, gx, gy, short: false, headLines: 1,
      head: [24, 30], place: [24, 52], people: [576, 52, 'end'],
      out: { x: 24, y: 90, glossChars: 78 },
      lane: { x: gx - 5.3 * u }, tcY: -3.1, rcv: 262, loops: 442,
      under, anatRows: 1,
      sec: { x: gx + 18, y: under + 20 + 3.2 * 48, us: 48, title: [24, under + 96], side: gx + 18 + 2.8 * 48 + 22 },
      along: { y: under + 148, row: under + 76, title: 24, down: 148, up: gx + 12 },
      cmp: { u: 44, x: gx, y: under + 132, lab: under },
      key: { x: 24, y: 0, w: 326, s: 64 },
      grid: { x: 24, y: 0, hw: 52, cw: 92, rh: 44, head: 84, noteChars: 34, noteX: 384 },
      notes: { x: 384, y: 0, chars: 34, beside: 118 },
      // flow: the heights of the blocks under the groove (from `under`) and of the keys or grid
      flow: { gap: 22, E: { along: 190, sec: 20 + 3.62 * 48 + 40, cmp: 206 }, F: { key: 224, loops: 178, grid: 216 } },
    };
  }
  const u = 27, gx = 164, gy = 318, under = gy + 1.62 * u + 14;
  return {
    name, u, gx, gy, short: true, headLines: 2,
    head: [16, 24], place: [16, 44], people: [16, 64, 'start'],
    out: { x: 16, y: 98, glossChars: 44 },
    lane: { x: 16 }, tcY: -3.62, loops: 312,
    under, anatRows: 2,
    sec: { x: gx, y: under + 26 + 3.2 * 44, us: 44, title: [16, under + 14] },
    along: { y: under + 184, row: under + 140, title: 16 },
    cmp: { u, x: gx, y: under + 116, lab: under + 14 },
    key: { x: 16, y: 0, w: 296, s: 80 },
    grid: { x: 16, y: 0, hw: 36, cw: 87, rh: 42, head: 80, noteChars: 50 },
    notes: { x: 16, y: 0, chars: 50 },
    flow: { gap: 24, E: { along: 208, sec: 26 + 3.62 * 44 + 42, cmp: 162 }, F: { key: 256, loops: 206, grid: 264 } },
  };
}

// ================================================================== the parts drawn here
// Lengths are in residues (u px each) in the view from above and in us px in the side view; both are painted by the
// kit's own painter (F.PAINT), Q units to a residue. Each part makes its groups at once and draws into them through
// `when`: at once, or when the figure first shows it.
const PT = F.PAINT, Q = 10, atOnce = (draw) => draw();
const SAND = MOL.mhc, RED = MOL.pep, GOLD = MOL.cdr;
const RIDGE_SET = T(mix(SAND.deep, SAND.core, 0.55), mix(SAND.core, INK.pen, 0.22), mix(SAND.core, INK.pen, 0.55), mix(SAND.base, SAND.paper, 0.3));
const paintAt = (node, k, id, tones = null) => ({ k, level: 'M', paint: k >= 4 ? 'L' : 'M', id: `ppg/${id}`, node, tones });
const scaled = (pts, k = Q) => pts.map(([x, y]) => [x * k, y * k]);
const smoothD = (pts, closed = true) => I.toD(I.spline(pts, closed, 0.5), 2);
/** a closed outline through a few points, its joints set evenly along it (so that the shade the pen gives it runs smooth) */
const even = (pts, n = 28) => {
  const poly = I.flat(I.spline(pts, true, 0.5), 12), len = [0], m = poly.length;
  for (let i = 1; i <= m; i++) len.push(len[i - 1] + Math.hypot(poly[i % m][0] - poly[i - 1][0], poly[i % m][1] - poly[i - 1][1]));
  let j = 0;
  return PT.lump(Array.from({ length: n }, (_, i) => { const d = (len[m] * i) / n; while (len[j + 1] < d) j++; const t = (d - len[j]) / (len[j + 1] - len[j]), a = poly[j], b = poly[(j + 1) % m]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }));
};
// ---- from above: the kit's groove, its peptide and its receptor
/**
 * platform(p, { u }) → { sheet, walls: [upper, lower], at, pockets(who, when) → [g, g], ridge(who, when) → [g, g] }
 * The α1–α2 platform (the kit's grooveTop) as the T cell meets it. It is the same in everyone here; a person's pockets lie
 * in its floor and their ridge stands on its walls, each in the layers it keeps for them.
 */
function platform(p, { u }) {
  const gt = F.grooveTop(p, { u });
  return {
    sheet: gt.body, walls: gt.walls, at: gt.at,
    pockets: (who, when = atOnce) => PEOPLE[who].pockets.map((pocket, i) => { const q = g(gt.layers.pockets); when(() => F.pocketHole(q, { x: gt.at.pocket(i)[0], y: 0, u, pocket })); return q; }),
    ridge: (who, when = atOnce) => PEOPLE[who].ridge.map((spell, wall) => { const q = g(gt.layers.ridge); when(() => F.ridgePair(q, { u, wall, spell })); return q; }),
  };
}
/**
 * peptideAbove(p, { u, anchors, face, role }) → { shades: [g] }: the kit's peptide about residue 5. shades: what shows only
 * while it is seated: the face's shadow on the floor and the pocket rims' shade on the anchors.
 */
function peptideAbove(p, { u, anchors, face, role, when = atOnce }) {
  const under = g(p), art = g(p), rim = g(p);
  when(() => { const pt = F.peptideTop(art, { u, anchors, face, role, seated: true }); under.append(pt.under); rim.append(...pt.shades); });
  return { shades: [under, rim] };
}
/** the face's loops where they lie in the receptor, as reachPose has them at rest */
const AT_REST = 'translate(0 0) scale(1)';
/**
 * receptorAbove(p, { at, u, tid }) → { at: { rim }, shadow, reach: [elements], outline }
 * The kit's receptor lying across the groove. shadow: what it throws on the groove while it is held off. reach: the loops on
 * the face, which stay on a face that fits while the rest is held off, and the opening they leave in the tint (reachPose).
 * outline: its contour, once drawn.
 */
function receptorAbove(p, { at, u, tid, when = atOnce }) {
  const shadow = g(p), art = g(p), tc = TCELLS[tid], out = { at: { rim: F.GROOVE.rim.map((v) => v * u) }, shadow, reach: [], outline: null };
  when(() => {
    const rc = F.tcrTop(art, { at, u, walls: tc.walls, face: FACE[tc.face] });
    F.setAutoAlpha(rc.shadow, 1); shadow.append(rc.shadow);
    for (const q of rc.reach) { q.setAttribute('transform', AT_REST); out.reach.push(q); }
    out.outline = rc.outline;
  });
  return out;
}
/** the recognition ring, standing clear of the receptor's outline, with its "+" on it, over Vβ */
function ringAbove(p, { at, u, outline, gap, chipR }) {
  const [a, b] = [at.ridge(0), at.ridge(1)], t = Math.atan2(a[1] - b[1], a[0] - b[0]), [x, y] = [1.5 * u, -1.1 * u - gap];   // (the receptor's own frame lies along the ridges' diagonal)
  el('path', { d: I.toD(I.offset(I.halve(I.parse(outline)[0]), gap), 2), fill: 'none', stroke: mix(F.tone('cd8').line, INK.plate, 0.35), 'stroke-width': fx(Math.max(1.2, 0.026 * u)) }, g(p, { class: 'fk-recognition' }));
  F.chip(p, { x: x * Math.cos(t) - y * Math.sin(t), y: x * Math.sin(t) + y * Math.cos(t), r: chipR, sign: 1, state: 'on' });
}

/**
 * An anchor that has no pocket here: from the released peptide's anchor a dropped line to the pocket it was tried in,
 * whose own shape is traced round its rim, and a cross on the line.
 */
const OUT_TURN = -3;
function missMark(p, { u, shape, pocket, x, when = atOnce }) {
  const grp = g(p);
  when(() => drawMiss(grp, u, shape, pocket, x));
  return grp;
}
function drawMiss(grp, u, shape, pocket, x) {
  const a = OUT_TURN * F.D2R, from = [x * Math.cos(a), LANE_DY * u + x * Math.sin(a)], K = POCKET[pocket], rim = K.r * u + 0.17 * u;
  const y0 = from[1] + ANCHOR[shape] * u + 0.12 * u, y1 = -rim * (K.shape === 'triangle' ? 1.3 : K.shape === 'square' ? 0.84 : 1), t = (-F.GROOVE.hh * u - 0.3 * u - y0) / (y1 - y0);
  const hot = { fill: 'none', stroke: ROLE.hot.text, 'stroke-width': fx(Math.max(1.4, 0.034 * u)) };
  el('path', { d: `M${fx(from[0])},${fx(y0)}L${fx(x)},${fx(y1)}`, ...hot, 'stroke-dasharray': '4 3' }, grp);
  el('path', { d: F.anchorD(K.shape, x, 0, rim), ...hot }, grp);
  F.verdictMark(grp, { x: from[0] + (x - from[0]) * t + 0.32 * u, y: y0 + (y1 - y0) * t, kind: 'no', s: Math.max(12, 0.27 * u), color: ROLE.hot.text, w: 2.3 });
}

// ---- from the side: what both side views share
// Residues are bulbs on a stalk. A tall one stands high and is thick, a short one is low and thin: from above, larger and
// smaller. `up`: how far its top rises over the wall's crown; hw: half its width.
const CROWN = -0.82, RES = { T: { up: 0.45, hw: 0.2 }, S: { up: 0.12, hw: 0.14 } };
const topOf = (c) => CROWN - RES[c].up;
/** a residue's outline, up one side and down the other: its foot at y = foot, its top at y = top */
const bulb = (x, top, foot, hw, h = Math.min(0.27, (foot - top) * 0.42)) => { const nk = Math.min(0.13, hw * 0.56); return [[x - nk, foot], [x - nk * 1.02, top + h + 0.17], [x - hw, top + h], [x - hw * 0.72, top + 0.27 * h], [x + 0.005, top], [x + hw * 0.74, top + 0.29 * h], [x + hw * 1.02, top + h * 1.05], [x + nk * 1.06, top + h + 0.19], [x + nk, foot]]; };
// The receptor's six loops from the side: two on each wall and two on the face, one of them closing on residues 5 and 6
// together, as from above. Each is a cap cut to the residue it expects: a deep notch for a tall one, a shallow for a short.
const NOTCH = 0.03, FLANK = 0.125;
/** one loop over the residues it reads, [[x, 'T' | 'S'], …], as a part: its neck runs up behind the receptor to y = up */
function cap(id, reads, up) {
  const end = (c) => (c === 'T' ? CROWN - 0.09 : CROWN + 0.03), roof = (c) => topOf(c) - 0.02, half = (c) => RES[c].hw + NOTCH;
  // its outer side at one end, from the neck down to the tip (sg: -1 the left, 1 the right)
  const side = ([x, c], sg) => {
    const o = x + sg * (half(c) + FLANK), y = end(c), q = (d, h) => [o - sg * d, h];
    return c === 'T' ? [q(0.16, up), q(0.15, roof(c) - 0.16), q(0.05, roof(c) - 0.03), q(0, roof(c) + 0.15), q(-0.005, y - 0.13), q(0.02, y - 0.03), q(0.07, y)]
      : [q(0.07, up), q(0.06, roof(c) - 0.22), q(0.015, y - 0.2), q(0.005, y - 0.09), q(0.04, y - 0.015), q(0.09, y)];
  };
  const edge = [...side(reads[0], -1)];
  reads.forEach(([x, c], i) => {
    const n = half(c), r = roof(c), y = end(c), next = reads[i + 1];
    if (c === 'T') edge.push([x - n - 0.01, y - 0.06], [x - n, r + 0.22], [x - n * 0.68, r + 0.05], [x, r], [x + n * 0.68, r + 0.05], [x + n, r + 0.22], [x + n + 0.01, y - 0.06]);
    else edge.push([x - n * 0.86, y - 0.05], [x - n * 0.5, r + 0.02], [x, r], [x + n * 0.5, r + 0.02], [x + n * 0.86, y - 0.05]);
    if (next) edge.push([(x + n + next[0] - half(next[1])) / 2, Math.min(y, end(next[1])) + 0.01]);
  });
  edge.push(...side(reads[reads.length - 1], 1).reverse());
  const part = PT.hand(id, 'cdr', PT.lump(scaled(edge)), { depth: 0.95, glint: false }), m = (reads[0][0] + reads[reads.length - 1][0]) / 2, low = Math.min(...reads.map(([, c]) => roof(c))) - 0.1;
  // (the chain goes down one side and comes back up the other: the crease between its two strands)
  part.M = part.S = { ...part.M, lines: [smoothD(scaled([[m + 0.01, up], [m - 0.012, (up + low) / 2], [m + 0.012, low]]), false)] };
  return part;
}
/** the chain a residue stands on: a rope along a path (Q units), as the peptide's backbone is drawn from above */
const ropeSvg = (d, S, k, w = 1.8) => `<path d="${d}" fill="none" stroke="${INK.pen}" stroke-width="${fx(w + 2.6 / k, 2)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${mix(S.base, S.deep, 0.35)}" stroke-width="${w}" stroke-linecap="round"/>`
  + `<path d="${d}" transform="translate(-0.1 -0.42)" fill="none" stroke="${mix(S.base, S.paper, 0.45)}" stroke-width="0.32" stroke-linecap="round"/>`;
/** a cut face, hatched, and the ends of what is cut across in it (path data) */
const cutSvg = (node, k, id, d, ends) => `${PT.paintParts([{ ...PT.hand(id, 'section', d), tag: 'section' }], paintAt(node, k, 'cut', () => T(SAND.base, SAND.deep, SAND.core, mix(SAND.paper, SAND.base, 0.42))))}`
  + `<path d="${ends}" fill="${mix(SAND.base, SAND.deep, 0.5)}" stroke="${mix(SAND.core, INK.pen, 0.3)}" stroke-width="${fx(0.9 / k, 2)}"/>`;

// ---- the docking from the side: the groove cut across, along the receptor
// Measures in us (px): the walls' middles, the half-spacing of a wall's two residues, the spacing of the face's three.
const SIDE_G = { xw: 1.92, sp: 0.33, xf: 0.76, low: 0.42, clear: 0.07 };
const HOLD = RES.T.up - RES.S.up + SIDE_G.clear;       // a tall residue where a short one is expected keeps the receptor this far off
const UNDER = topOf('T') - 0.13;                       // the domains' underside, seated
const DOME = -2.8;                                     // their top, seated
/** where the side view's receptor rests: held off unless every contact fits; a contact that fits reaches down to seat meanwhile */
function sidePose(fitk, us) {
  const lift = fitk.every(Boolean) ? 0 : HOLD * us;
  return { lift, ext: fitk.map((f) => (f && lift ? lift : 0)) };
}
const COLS = [{ cx: -SIDE_G.xw, pos: [-SIDE_G.sp, SIDE_G.sp] }, { cx: 0, pos: [-SIDE_G.xf, 0, SIDE_G.xf] }, { cx: SIDE_G.xw, pos: [-SIDE_G.sp, SIDE_G.sp] }];
const CUT = [[-2.68, 0.08], [-2.62, -0.24], [-2.53, -0.55], [-2.32, -0.77], [-1.95, -0.83], [-1.6, -0.78], [-1.38, -0.5], [-1.28, -0.14], [-1.0, 0.03], [-0.4, 0.07], [0.35, 0.05], [1.0, 0.04], [1.29, -0.15], [1.4, -0.5], [1.63, -0.79], [1.97, -0.83], [2.33, -0.76], [2.55, -0.53], [2.64, -0.22], [2.7, 0.1], [2.57, 0.36], [1.7, 0.36], [0.8, 0.42], [-0.1, 0.38], [-1.0, 0.42], [-1.8, 0.36], [-2.57, 0.37]];
const VA = [[-2.74, -1.92], [-2.7, -2.3], [-2.42, -2.63], [-1.98, DOME], [-1.44, -2.77], [-0.98, -2.63], [-0.64, -2.44], [-0.28, -2.34], [0.04, -2.06], [0.08, -1.72], [-0.2, -1.47], [-0.62, UNDER], [-1.02, -1.48], [-1.52, UNDER], [-2.1, -1.4], [-2.56, -1.54]];
const VB = [[-0.08, -1.74], [-0.08, -2.12], [0.16, -2.48], [0.62, -2.7], [1.14, -2.74], [1.56, -2.62], [1.98, -2.56], [2.44, -2.4], [2.76, -2.06], [2.76, -1.72], [2.5, -1.47], [2.05, UNDER], [1.52, -1.48], [1.04, UNDER], [0.5, -1.43], [0.1, -1.52]];

/**
 * dockingSide(p, { us }) → { walls, ridge(who), face(id), tcr(tid, when) → { grp, tabs[3] } }
 * The docking cut through along the receptor, the floor's top near y = 0: the platform's cut face with the ends of its
 * two helices, each wall's ridge pair rising from its crown (the lower wall on the left, under Vα, as from above), the
 * peptide between them with its face up, and over it the receptor's two halves with their six loops, in three sets.
 */
function dockingSide(p, { us, when = atOnce }) {
  const k = us / Q, tf = { transform: `scale(${fx(k, 3)})` }, ridgeL = g(p), walls = g(p), faceL = g(p), tcrL = g(p);
  const o = (node, id, tones) => paintAt(node, k, id, tones);
  // the cut face, and in it the floor's strands and each wall's helix, all cut across: a helix, cut on the slant, is the longer oval
  when(() => {
    const helix = [-SIDE_G.xw - 0.03, SIDE_G.xw - 0.01].map((cx) => I.toD(I.ellipse(cx * Q, -3.9, 3.3, 1.2, -13), 2)).join('');
    const strands = Array.from({ length: 7 }, (_, i) => I.toD(I.ellipse((-1.98 + i * 0.66) * Q, (0.215 + 0.012 * Math.sin(i * 2)) * Q, 2.5, 0.72, i % 2 ? 5 : -5), 2)).join('');
    F.put(walls, `${cutSvg(walls, k, 'across', smoothD(scaled(CUT)), strands)}<path d="${helix}" fill="${mix(SAND.base, SAND.deep, 0.75)}" stroke="${mix(SAND.core, INK.pen, 0.6)}" stroke-width="${fx(1.4 / k, 2)}"/>`, tf);
  });
  const ridge = (who) => {
    const q = g(ridgeL), parts = [];
    [[0, 1], [2, 0]].forEach(([ci, w]) => [...PEOPLE[who].ridge[w]].forEach((c, j) => parts.push(PT.hand(`sr${ci}${j}${c}`, 'mhc', PT.lump(scaled(bulb(COLS[ci].cx + COLS[ci].pos[j], topOf(c), CROWN + 0.2, RES[c].hw))), { depth: 1, glint: c === 'T' }))));
    when(() => F.put(q, PT.paintParts(parts, o(q, 'sr', () => RIDGE_SET)), tf));
    return q;
  };
  const face = (id) => {
    const q = g(faceL), top = [...FACE[id]].flatMap((c, j) => bulb(COLS[1].pos[j], topOf(c), -0.42, RES[c].hw));
    const body = PT.lump(scaled([[-1.12, -0.24], [-1.04, -0.38], ...top, [1.04, -0.38], [1.12, -0.24], [0.98, -0.1], [0.3, -0.07], [-0.4, -0.06], [-0.98, -0.1]]));
    when(() => F.put(q, PT.paintParts([PT.hand(`sf${id}`, 'pep', body, { depth: 1.2, glint: false })], o(q, 'sf', () => RED))
      + `<path d="${[...FACE[id]].map((c, j) => I.toD(I.ellipse((COLS[1].pos[j] - 0.055) * Q, (topOf(c) + (c === 'T' ? 0.17 : 0.12)) * Q, c === 'T' ? 0.52 : 0.38, c === 'T' ? 0.85 : 0.5, 24), 2)).join('')}" fill="${mix(RED.base, RED.paper, 0.5)}"/>`, tf));
    return q;
  };
  const tcr = (tid, when = atOnce) => {
    const tc = TCELLS[tid], grp = g(tcrL), wallLoops = (ci, spell) => [...spell].map((c, i) => [[COLS[ci].cx + COLS[ci].pos[i], c]]), f = [...FACE[tc.face]].map((c, i) => [COLS[1].pos[i], c]);
    const sets = [wallLoops(0, tc.walls[1]), [[f[0]], [f[1], f[2]]], wallLoops(2, tc.walls[0])];
    const tabs = sets.map((loops, ci) => { const q = g(grp); when(() => F.put(q, PT.paintParts(loops.map((reads, i) => cap(`lp${tid}${ci}${i}`, reads, UNDER - HOLD - 0.2)), o(q, 'lp', () => GOLD)), tf)); return q; });
    const body = g(grp);
    when(() => {
      const fold = (pts) => pts.map((q) => smoothD(scaled(q), false));
      const part = (id, chain, pts, lines) => { const q = PT.hand(id, chain, even(scaled(pts), 28), { depth: 3, glint: true }); q.M = { ...q.M, lines: fold(lines) }; q.S = q.M; return q; };
      F.put(body, PT.paintParts([
        part('va', 'tcra', VA, [[[-0.98, -2.62], [-1.04, -2.36], [-1.26, -2.14], [-1.3, -1.86]], [[-2.4, -2.1], [-2.2, -1.9], [-2.16, -1.66]]]),
        part('vb', 'tcrb', VB, [[[1.56, -2.6], [1.42, -2.32], [1.5, -2.04], [1.32, -1.78]], [[0.3, -2.14], [0.5, -1.96], [0.5, -1.7]]]),
      ], o(body, 'v')), tf);
    });
    return { grp, tabs };
  };
  return { walls, ridge, face, tcr };
}

// ---- the groove from the side, cut along the peptide
// Measures in u, a residue: what stands here stands under the same residue in the view from above. The floor's top is y = 0.
const ALONG = { low: 0.9, wall: -0.5, back: [0, -0.34, -0.12, -0.35, -0.41, -0.5, -0.42, -0.4, -0.24, -0.05] };   // low: the floor's underside; wall: the far wall's axis; back: the backbone's height at each residue
/** a pocket's section, left lip to right: a round one has a round bottom, a square one a flat, a triangle's comes to a point */
const WELL = {
  round: [[-0.57, 0], [-0.455, 0.057], [-0.43, 0.276], [-0.34, 0.517], [-0.18, 0.655], [0, 0.69], [0.18, 0.655], [0.34, 0.517], [0.43, 0.276], [0.455, 0.057], [0.57, 0]],
  square: [[-0.5, 0], [-0.385, 0.057], [-0.36, 0.23], [-0.355, 0.506], [-0.335, 0.609], [-0.25, 0.638], [0, 0.644], [0.25, 0.638], [0.335, 0.609], [0.355, 0.506], [0.36, 0.23], [0.385, 0.057], [0.5, 0]],
  triangle: [[-0.6, 0], [-0.475, 0.046], [-0.36, 0.23], [-0.2, 0.506], [-0.08, 0.678], [0, 0.719], [0.08, 0.678], [0.2, 0.506], [0.36, 0.23], [0.475, 0.046], [0.6, 0]],
  wide: [[-0.8, 0], [-0.675, 0.057], [-0.65, 0.276], [-0.54, 0.517], [-0.3, 0.661], [0, 0.69], [0.3, 0.661], [0.54, 0.517], [0.65, 0.276], [0.675, 0.057], [0.8, 0]],
};
/** an anchor from the side: it hangs from the backbone as a drop, a block or a wedge, as wide as it is from above */
const SUNK = {
  circle: [[-0.15, -0.1], [-0.29, 0.03], [-0.357, 0.23], [-0.335, 0.42], [-0.2, 0.59], [0, 0.65], [0.2, 0.59], [0.335, 0.42], [0.357, 0.23], [0.29, 0.03], [0.15, -0.1], [0, -0.125]],
  square: [[-0.2, -0.095], [-0.285, -0.07], [-0.305, 0.02], [-0.3, 0.24], [-0.305, 0.49], [-0.285, 0.57], [-0.2, 0.595], [0.2, 0.595], [0.285, 0.57], [0.305, 0.49], [0.3, 0.24], [0.305, 0.02], [0.285, -0.07], [0.2, -0.095]],
  triangle: [[-0.3, -0.095], [-0.4, -0.06], [-0.41, 0.05], [-0.27, 0.31], [-0.09, 0.59], [0, 0.65], [0.09, 0.59], [0.27, 0.31], [0.41, 0.05], [0.4, -0.06], [0.3, -0.095]],
};
const SHADED = (S) => T(mix(S.base, S.deep, 0.42), mix(S.deep, S.core, 0.3), S.core, mix(S.paper, S.base, 0.45));   // (an anchor points away from the light)
/** cutAlong(p, { u, who }): the floor cut along the peptide, with that person's two pockets sunk in it */
function cutAlong(p, { u, who }) {
  const k = u / Q, wells = PEOPLE[who].pockets, at = [-3, 4], y = (x) => 0.022 * Math.sin(x * 2.1) + 0.015 * Math.sin(x * 4.3);
  const flat = (a, b) => { const n = Math.max(1, Math.round((b - a) / 0.55)); return Array.from({ length: n }, (_, i) => a + ((b - a) * (i + 0.5)) / n).map((x) => [x, y(x)]); };
  const w = wells.map((q, i) => WELL[q].map(([a, b]) => [a + at[i], b])), end = (q) => q[q.length - 1][0];
  const top = [...flat(-4.85, w[0][0][0]), ...w[0], ...flat(end(w[0]), w[1][0][0]), ...w[1], ...flat(end(w[1]), 5.0)];
  const line = [[-5.18, 0.42], [-5.08, 0.1], ...top, [5.12, 0.1], [5.22, 0.42], [5.0, 0.8], ...Array.from({ length: 13 }, (_, i) => { const x = 4.4 - i * 0.74; return [x, ALONG.low + 0.03 * Math.sin(x * 1.7)]; }), [-5.0, 0.77]];
  const strands = Array.from({ length: 9 }, (_, i) => -4.4 + 1.1 * i).filter((x) => at.every((a, i) => Math.abs(x - a) > POCKET[wells[i]].r + 0.36)).map((x, i) => I.toD(I.ellipse(x * Q, (0.36 + 0.02 * Math.sin(i * 2)) * Q, 2.7, 0.95, i % 2 ? 6 : -5), 2)).join('');
  // (behind the cut, each pocket's far side, in the shade it has from above)
  F.put(p, `<path d="${w.map((q) => smoothD(scaled(q), false)).join('')}" fill="${mix(SAND.core, INK.pen, 0.42)}"/>${cutSvg(p, k, `along-${who}`, smoothD(scaled(line)), strands)}`, { transform: `scale(${fx(k, 3)})` });
}
/** peptideAlong(p, { u, anchors, face, role }): the nine residues from the side: the anchors down in the floor, the face up */
function peptideAlong(p, { u, anchors, face, role }) {
  const k = u / Q, S = F.roleSet(role), B = ALONG.back, X = (i) => (i - 5) * Q, rope = smoothD(B.slice(1).flatMap((y, j) => (j === 8 ? [[X(9), y * Q]] : [[X(j + 1), y * Q], [X(j + 1.5), (0.5 * (y + B[j + 2]) + (j % 2 ? 0.05 : -0.05)) * Q]])), false);
  const height = { T: [0.31, topOf('T'), 0.33], S: [0.19, topOf('S'), 0.2], M: [0.24, CROWN - 0.2, 0.25] };
  const low = [1, 3, 7, 8].map((i, n) => PT.hand(`al${i}`, 'pep', I.ellipse(X(i), (B[i] + [0, 0.05, -0.05, 0.04][n]) * Q, 1.95, 1.85, i * 37, 8), { depth: 0.9, glint: true }));
  const up = [...face].map((c, j) => { const [hw, top, h] = height[c]; return PT.hand(`af${j}${c}`, 'pep', PT.lump(scaled(bulb(j - 1, top, B[4 + j] + 0.06, hw, h))), { depth: 1.5, glint: true }); });
  const down = anchors.map((shape, j) => PT.hand(`an${j}${shape}`, 'pep', PT.lump(scaled(SUNK[shape].map(([a, b]) => [a + (j ? 4 : -3), b]))), { depth: 1.5, glint: true }));
  F.put(p, PT.paintParts(up, paintAt(p, k, 'up', () => S)) + ropeSvg(rope, S, k) + PT.paintParts(down, paintAt(p, k, 'down', () => SHADED(S))) + PT.paintParts(low, paintAt(p, k, 'low', () => S)), { transform: `scale(${fx(k, 3)})` });
}

// ---- the key of the loops: one loop on one residue, from above and from the side
/** loopFrom(p, { x, y, u, wants, meets, side }): a loop cut for `wants` ('T' | 'S') on a residue that is `meets`; it goes down only on its own kind */
function loopFrom(p, { x, y, u, wants, meets, side }) {
  const k = u / Q, grp = g(p, { transform: `translate(${fx(x)} ${fx(y)}) scale(${fx(k, 3)})` }), off = wants !== meets, o = (id, tones) => paintAt(grp, k, `key/${id}`, tones);
  if (side) {
    const dy = off ? -HOLD : 0;
    F.put(grp, ropeSvg('M-6.2 -3.1C-3 -2.4 3 -3.9 6.2 -3.2', RED, k) + PT.paintParts([PT.hand(`kr${meets}`, 'pep', PT.lump(scaled(bulb(0, topOf(meets), -0.3, RES[meets].hw))), { depth: 1, glint: true })], o('r', () => RED))
      + `<g transform="translate(0 ${fx(dy * Q)})">${PT.paintParts([cap(`kc${wants}`, [[0, wants]], topOf(wants) - 0.4)], o('c', () => GOLD))}</g>`);
  } else {
    const r = 0.27 * F.FACE_SIZE[meets] * Q, R = (0.27 * F.FACE_SIZE[wants] + 0.067) * Q, G = MOL.cdr, w = 1.4, [cx, cy] = off ? [-0.5, -0.7] : [0, 0];
    const line = (color, sw, q = 0) => `<circle cx="${fx(cx + I.LIGHT[0] * q)}" cy="${fx(cy + I.LIGHT[1] * q)}" r="${fx(R)}" fill="none" stroke="${color}" stroke-width="${fx(sw)}"/>`;
    F.put(grp, ropeSvg('M-7 0.9C-4 -0.9 -2 -0.8 0 0S4 1 7 -0.7', RED, k) + PT.paintParts([PT.hand(`kt${meets}`, 'pep', I.ellipse(0, 0, r, r * 0.98, 20, 8), { depth: 1.5, glint: true })], o('t', () => RED))
      + (off ? `<circle cx="0.4" cy="0.5" r="${fx(R)}" fill="none" stroke="${INK.pen}" stroke-opacity="0.28" stroke-width="${w}"/>` : '')
      + line(INK.pen, w + 2.3 / k) + line(G.deep, w) + line(G.base, w * 0.74, w * 0.13) + line(G.paper, w * 0.2, w * 0.24));
  }
  return grp;
}

/** a piece of the floor with one pocket and the anchor it takes laid in it (a key tile), s px across. anchor 'misfit':
 * a square resting askew on a round pocket, not going in */
function pocketTile(p, { x, y, s, pocket, anchor, seed = 1 }) {
  const { grp, u } = F.floorTile(p, { x, y, s, seed }), at = { x, y, u };
  F.pocketHole(grp, { ...at, pocket });
  if (anchor !== 'misfit') F.anchorTop(grp, { ...at, shape: anchor, seated: true });
  else {
    const q = g(grp, { transform: `translate(${fx(x + 0.13 * u)} ${fx(y - 0.12 * u)}) rotate(16)` });
    el('path', { d: F.anchorD('square', 0.14 * u, 0.12 * u, ANCHOR.square * u), fill: INK.pen, opacity: 0.34 }, q);
    F.anchorTop(grp, { x: x + 0.13 * u, y: y - 0.12 * u, u, shape: 'square', rot: 16 });
  }
  return grp;
}

// ================================================================== CSS (scoped)
const CSS = `
[data-figure="${ID}"] .ppg-cell { cursor: pointer; outline: none; }
[data-figure="${ID}"] .ppg-cell .ppg-focus { opacity: 0; }
[data-figure="${ID}"] .ppg-cell:focus-visible .ppg-focus { opacity: 1; }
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
  let rest = null;         // the parts still to draw, in idle time
  let stepper = null;
  const ORDER = ['viral', 'groove', 'pocket', 'ridge', 'tcr', 'tcell', 'side', 'face', 'self', 'wall', 'along', 'key'];
  const names = F.namer(ctx, { chars: 44, order: ORDER });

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
      key: s.step <= 1 && !contacts, loops: s.step === 1 && contacts, grid: s.step >= 2,
      anat: s.step === 0 || (!disp && !cmp), contacts,
      fit: contacts ? contactsOf(s.person, pid, s.tcell) : [true, true, true],
      sel: s.step >= 2 ? `${s.pep}-${s.person}` : null, mutated: s.mutated,
    };
  }
  const sameCase = (a, b) => a && b && a.person === b.person && a.pid === b.pid;
  const inER = (Lk) => Lk.step === 0 || Lk.out === 'not';
  /** on tablet and phone: the y offsets of the key or grid and of the notes, from where they are drawn */
  function flowOf(Lk) {
    const W = E.G.flow, N = E.G.notes;
    if (!W) return { f: 0, n: 0 };
    const kE = Lk.contacts ? 'sec' : Lk.cmp ? 'cmp' : 'along', kF = Lk.grid ? 'grid' : Lk.loops ? 'loops' : 'key';
    const notes = N.beside ? 0 : 22 + E.notes[Lk.step === 0 ? 0 : 1].childElementCount * F.TYPE.glossStep;
    // the room this state's blocks leave, shared between the gaps
    const spare = Math.max(0, E.L.h - 14 - E.G.under - W.E[kE] - W.gap - W.F[kF] - notes) / (N.beside ? 2 : 3);
    const f = W.E[kE] - W.E.sec + spare;
    return { f, n: N.beside ? f : f + W.F[kF] - Math.max(...Object.values(W.F)) + spare };
  }
  const shift = (dy) => `translate(0 ${fx(dy)})`;

  // ---------------------------------------------------------------- drawing
  function draw(root, L) {
    const G = geometry(L.name), u = G.u;
    const e = { G, L, root, V: {}, SELF: {}, FP: {}, grooves: {}, tcell: {}, anatPep: {}, along: { cut: {}, V: {}, SELF: {} }, out: {}, cells: {} };
    const frame = (x, y) => `translate(${fx(x)} ${fx(y)})`;
    // what the first look does not show is drawn when a look first needs it, or in the browser's idle time
    const jobs = new Map(), wait = (key) => (draw) => { jobs.set(key, [...(jobs.get(key) || []), draw]); };
    e.need = (keys) => keys.forEach((key) => { const q = jobs.get(key); if (q) { jobs.delete(key); q.forEach((draw) => draw()); } });
    e.rest = () => { const [key] = jobs.keys(); if (key) e.need([key]); return !jobs.size; };
    // the key or grid, and the notes, are drawn where the tallest block under the groove puts them
    if (G.flow) {
      G.key.y = G.grid.y = G.under + G.flow.E.sec + G.flow.gap;
      G.notes.y = G.notes.beside ? G.key.y + G.notes.beside : G.key.y + Math.max(...Object.values(G.flow.F)) + 22;
    }

    // ---- the header: the case, the place, who joins later
    e.head = F.caps(root, G.head[0], G.head[1], '', { fill: INK.type2 });
    if (G.short) e.head.style.letterSpacing = '0.05em';   // (the longest case, Chen's P1* with T2, stays clear of the stage tag on a 360-px phone)
    e.place = [
      F.text(root, G.place[0], G.place[1], 'In the ER, where class I is loaded', 'fk-gloss', { fill: INK.type2 }),
      F.text(root, G.place[0], G.place[1], 'At the cell surface, seen from above', 'fk-gloss', { fill: INK.type2 }),
    ];
    e.people = F.text(root, G.people[0], G.people[1], 'Ben and Chen join at step 3', 'fk-gloss', { fill: INK.type3, anchor: G.people[2] });

    // ---- the main groove and what sits in it, drawn about the groove's centre
    const M = g(root, { transform: frame(G.gx, G.gy) });
    e.M = M;
    const tcL = g(M), grooveL = g(M), pepL = g(M), missL = g(M, { style: 'pointer-events:none' }), fpL = g(M), recL = g(M);
    // one platform for all three; a person's own are the pockets in its floor and the ridge on its walls
    const pf = platform(grooveL, { u });
    namePlatform(pf, () => PEOPLE[S.person].name);
    for (const who of WHO) e.grooves[who] = namePerson(pf, who, who, wait(`who-${who}`));
    const bead = (i) => (i - 5) * u, box = pf.at.box;
    for (const who of WHO) {
      const wrap = g(pepL);
      peptideAbove(wrap, { u, anchors: PEOPLE[who].self, face: FACE.self, role: 'pep', when: wait(`self-${who}`) });
      names.add(wrap, { kind: 'self', name: 'Self peptide', gloss: 'A fragment of one of the cell’s own proteins. Its anchors fit, so it fills the groove instead.', fill: ROLE.pep.text });
      e.SELF[who] = wrap;
    }
    for (const pid of VIRAL) {
      const wrap = g(pepL, { 'data-ppg': `viral-${pid}` });
      const pt = peptideAbove(wrap, { u, anchors: PEPS[pid].anchors, face: FACE[PEPS[pid].face], role: 'hot', when: wait(pid) });
      names.add(wrap, {
        kind: 'viral', name: `Viral peptide ${PEPS[pid].name}`, fill: ROLE.hot.text,
        gloss: () => `Nine residues. Its anchors, residues 2 and 9 (${anchorsWord(pid)}), point down into the pockets; its face, residues 4 to 6, points up.${pid === 'p1s' ? ' P1 with the anchor at residue 2 changed.' : ''}`,
      });
      e.V[pid] = { wrap, shades: pt.shades,
        // where each anchor would have gone, one mark for each person's pocket that refuses it
        marks: [0, 1].map((k) => Object.fromEntries(WHO.filter((w) => !fits(PEOPLE[w].pockets[k], PEPS[pid].anchors[k])).map((w) => [w, missMark(missL, { u, shape: PEPS[pid].anchors[k], pocket: PEOPLE[w].pockets[k], x: bead(k ? 9 : 2), when: wait(pid) })]))) };
    }
    for (const tid of ['t1', 't2']) {
      const tc = TCELLS[tid];
      const wrap = g(fpL, { 'data-ppg': `fp-${tid}` });
      const fp = receptorAbove(wrap, { at: pf.at, u, tid, when: wait(tid) });
      names.add(wrap, {
        kind: 'tcr', name: `${tc.name}’s T-cell receptor`, fill: F.tone('cd8').text, at: () => [G.gx, G.gy, (G.short ? 2.1 : 2.2) * u],
        gloss: `Seen through from above, as it lies across the groove. Its two halves, Vα and Vβ, carry six loops (orange): two touch each wall’s ridge, two the peptide’s face.`,
      });
      e.FP[tid] = Object.assign(fp, { wrap });
    }
    e.REC = g(recL);
    for (const tid of ['t1', 't2']) wait(tid)(() => { if (!e.REC.firstChild) ringAbove(e.REC, { at: pf.at, u, outline: e.FP[tid].outline, gap: G.short ? 8 : 12, chipR: G.short ? 8 : 11 }); });

    // ---- labels on the main groove (in the same frame)
    const ML = g(root, { transform: frame(G.gx, G.gy), style: 'pointer-events:none' });
    const lx = (x) => x - G.gx, ly = (y) => y - G.gy;    // stage → main frame
    // the released peptide: its name and where, above the lane (texts set per case)
    e.lane = g(ML);
    e.laneName = F.text(e.lane, lx(G.lane.x), LANE_LAB * u, [['', 'fk-name', ROLE.hot.text], [G.short ? '  released in the ER' : '  released inside the cell', 'fk-gloss', INK.type2]], 'fk-name');
    // the T cell whose receptor lies on the groove: a small killer T cell in the lane, named; then its receptor and the
    // receptor's loops, each with a leader to what it names (shown only while the receptor is; the lane is empty then).
    // One label per groove it is tried in: in another person's groove it says so (a thought experiment). On the phone
    // the cell's words are its receptor's.
    const lb = F.labelBatch();
    for (const tid of ['t1', 't2']) {
      const tc = TCELLS[tid], r = Math.max(15, 0.52 * u), cx = box.x0 + r + 4, cy = G.tcY * u, blue = F.tone('cd8').text;
      const icon = g(tcL, { 'data-ppg': `tcell-${tid}` });
      wait(tid)(() => F.tCell(icon, { x: cx, y: cy, r, kind: 'cd8', state: 'activated', polarity: 25, seed: tid === 't1' ? 1 : 4 }));
      names.add(icon, {
        kind: 'tcell', name: `${tc.name}, ${owner(tid)}’s killer T cell`, fill: blue,
        gloss: () => `Not to scale: a real T cell is about a thousand times larger than this groove.${S.person !== tc.owner ? ` Tried here in ${PEOPLE[S.person].name}’s groove.` : ' Its receptor lies across the groove.'}`,
      });
      const lab = {}, also = g(ML), x = cx + 1.45 * r + 8, y = cy - 3, rim = e.FP[tid].at.rim;
      for (const who of WHO) {
        const own = who === tc.owner, there = `${PEOPLE[who].name}’s groove`;
        lab[who] = lb.add(ML, G.short
          ? { x, y: y - (own ? 0 : 8), name: `${tc.name}’s receptor`, gloss: own ? [`on ${owner(tid)}’s T cell`, 'cell not to scale'] : [`on ${owner(tid)}’s T cell, tried`, `in ${there}`, 'cell not to scale'], fill: blue, to: rim, from: [rim[0] - 2, y + (own ? 34 : 50)] }
          : { x, y, name: `${tc.name}, ${owner(tid)}’s T cell`, gloss: own ? ['cell not to scale'] : [`tried in ${there}`, 'cell not to scale'], fill: blue }).grp;
      }
      if (!G.short) lb.add(also, { x: lx(G.rcv), y, name: 'Its receptor', gloss: ['seen through, as it lies', 'across the groove'], fill: blue, to: [rim[0] - 0.02 * u, rim[1]] });
      // the loop on the upper wall's right-hand residue, met on the ring's upper edge
      const [rx, ry] = pf.at.ridge(0), R = (F.GROOVE.ridge.r[tc.walls[0][1]] + 0.16) * u, a = (G.short ? -70 : -52) * F.D2R;
      lb.add(also, { x: lx(G.loops), y: G.short ? y - 8 : y, anchor: G.short ? 'end' : 'start', name: 'Its six loops', gloss: G.short ? ['two on each', 'wall, two on', 'the peptide'] : ['two on each wall,', 'two on the peptide'], fill: ROLE.gold.text, to: [rx + F.GROOVE.ridge.sp * u + R * Math.cos(a), ry + R * Math.sin(a)], from: G.short ? [lx(G.loops) - 74, y + 46] : null });
      e.tcell[tid] = { icon, lab, also };
    }
    // step 1's names: the pocket and the wall under the groove, the self peptide under it, a displayed
    // viral peptide above it (in the lane, where a released one is named)
    const uy = ly(G.under);
    e.anat = g(ML);
    const anatLab = (o) => lb.add(e.anat, o).grp;
    anatLab({ x: box.x0 + (G.short ? 0 : 4), y: uy + 10, name: 'Pocket', gloss: ['two in the floor,', 'shaped by HLA type'], fill: ROLE.self.text, to: [bead(2) - 0.24 * u, 0.42 * u] });
    const wx = bead(4.3), wy = pf.at.wall(4.3, 1)[1] + 0.1 * u, wall = ['an α helix, one on each side;', 'its raised ridge differs by HLA type'];
    if (G.anatRows === 2) anatLab({ x: wx + 0.4 * u, y: uy + 68, anchor: 'middle', name: 'Groove wall', gloss: wall, fill: ROLE.self.text, to: [wx, wy] });
    else anatLab({ x: wx + (G.name === 'tablet' ? 0.5 * u : 0), y: uy + 10, anchor: 'middle', name: 'Groove wall', gloss: wall, fill: ROLE.self.text, to: [wx, wy] });
    const b8 = [bead(8), -0.12 * u];
    for (const key of [...VIRAL, 'self']) {
      const viral = key !== 'self';
      const lab = viral
        ? lb.add(e.anat, {
          x: box.x1 - (G.short ? 0 : 4), y: LANE_LAB * u, anchor: 'end', name: `Viral peptide ${PEPS[key].name}`,
          gloss: G.short ? ['anchors fit: displayed'] : ['both anchors fit, so it is displayed'], fill: ROLE.hot.text, to: [b8[0], b8[1] - 0.18 * u],
        })
        : lb.add(e.anat, {
          x: box.x1 - (G.short ? 0 : 4), y: uy + 10, anchor: 'end', name: 'Self peptide',
          gloss: ['its anchors fit,', 'so it stays'], fill: ROLE.pep.text, to: [b8[0] + 0.03 * u, b8[1] + 0.19 * u],
        });
      e.anatPep[key] = lab.grp;
    }
    lb.end();

    // ---- under the groove: it and its peptide from the side, or the docking from the side
    drawAlong(e, root, G, wait, pf.walls[0]);
    drawSide(e, root, G, wait);

    // ---- Ben's groove for comparison (P1* not displayed in this groove)
    e.cmp = g(root);
    wait('cmp')(() => {
      const C = G.cmp;
      const cg = g(e.cmp, { transform: frame(C.x, C.y) });
      const pf2 = platform(cg, { u: C.u });
      namePlatform(pf2, () => 'Ben');
      namePerson(pf2, 'ben', 'cmp', atOnce);
      const wrap = g(cg);
      peptideAbove(wrap, { u: C.u, anchors: PEPS.p1s.anchors, face: FACE[PEPS.p1s.face], role: 'hot' });
      names.add(wrap, { kind: 'viral', name: 'Viral peptide P1* in Ben’s groove', fill: ROLE.hot.text, gloss: 'Its square anchor at residue 2 sits in Ben’s wide pocket, so Ben still displays it for his own T cells.' });
      const labs = g(e.cmp, { style: 'pointer-events:none' });
      const lx0 = G.short ? 16 : C.x - 5.3 * C.u, rw = (POCKET.wide.r + 0.06) * C.u;
      F.label(labs, {
        x: lx0, y: C.lab + 10, name: 'Ben’s groove',
        gloss: G.short ? ['his wide pocket takes the square: displayed,', 'for Ben’s own T cells to find'] : ['his wide pocket takes the square anchor, so P1* is still displayed,', 'for Ben’s own T cells to find'],
        fill: ROLE.self.text, to: [C.x - 3 * C.u - 0.7 * rw, C.y - 0.7 * rw],
      });
    });

    // ---- the outcome
    {
      const O = G.out;
      F.caps(root, O.x, O.y, 'Outcome', { fill: INK.type2 });
      const hy = O.y + 26;
      for (const k of ['rec', 'cant', 'not', 'shown']) {
        const grp = g(root);
        const ls = k === 'cant' && G.headLines === 2 ? (G.short ? ['Displayed, but this', 'T cell can’t read it'] : ['Displayed, but this T cell', 'can’t read it']) : [OUT[k]];
        if (k === 'shown') F.mhcPin(grp, { x: O.x + 9, y: hy + 3, ang: -90, len: 9, r: 4.4, role: 'hot' });
        else F.verdictMark(grp, { x: O.x + 8, y: hy - 6, kind: VERDICT[k], s: 15, color: k === 'not' ? INK.type2 : INK.type, w: 2.2 });
        F.lines(grp, O.x + 26, hy, ls, 'fk-head', { fill: INK.type, lh: 21 });
        e.out[k] = { grp, lines: ls.length };
      }
      e.outGloss = F.lines(root, O.x, hy + 24, ['', '', '', ''], 'fk-gloss', { fill: INK.type2 });
    }

    // ---- the keys: which anchor fits which pocket and one that doesn't; which loop fits which residue, likewise
    {
      const K = G.key, s = K.s;
      e.key = g(root);
      F.caps(e.key, K.x, K.y, 'Which anchor fits which pocket', { fill: INK.type2 });
      const tiles = [['round', 'circle'], ['square', 'square'], ['triangle', 'triangle'], ['wide', 'square'], ['round', 'misfit']];
      const perRow = 3, step = (K.w - s) / (perRow - 1), rowStep = s + 44;
      tiles.forEach(([pk, an], i) => {
        const row = Math.floor(i / perRow), col = i % perRow;
        const cx = K.x + s / 2 + col * step, cy = K.y + 14 + s / 2 + row * rowStep;
        const tile = pocketTile(e.key, { x: cx, y: cy, s, pocket: pk, anchor: an, seed: i + 1 });
        if (an === 'misfit') {
          F.verdictMark(e.key, { x: cx + s / 2 + 12, y: cy, kind: 'no', s: 15, color: ROLE.hot.text, w: 2.4 });
          names.add(tile, { kind: 'key', name: 'A misfit', gloss: 'A square anchor doesn’t fit a round pocket: it cannot sit down, so that peptide is not displayed.', fill: ROLE.self.text });
        } else names.add(tile, { kind: 'key', name: `${POCKET[pk].word[0].toUpperCase()}${POCKET[pk].word.slice(1)} pocket`, gloss: `It holds an anchor shaped as ${POCKET[pk].takes}.${pk === 'wide' ? ' Here it holds a square.' : ''}`, fill: ROLE.self.text });
        const words = an === 'misfit' ? ['doesn’t fit'] : pk === 'wide' ? ['wide: circle', 'or square'] : [pk];
        F.lines(e.key, cx, cy + s / 2 + 18, words, 'fk-gloss', { anchor: 'middle', fill: an === 'misfit' ? ROLE.hot.text : INK.type2 });
      });
    }

    {
      const K = G.key, s = K.s, step = (K.w - s) / 2, uk = 0.55 * s, us = Math.min(56, 0.64 * s), r = 0.475 * uk;
      e.loops = g(root);
      F.caps(e.loops, K.x, K.y, 'Which loop fits which residue', { fill: INK.type2 });
      const y1 = K.y + 18 + r, y2 = y1 + r + 19, base = y2 + 10 + 1.7 * us;
      const fitting = [['T', 'T', 'wide loop', ['on a tall residue']], ['S', 'S', 'close loop', ['on a short one']], ['S', 'T', 'close loop', ['doesn’t fit', 'a tall one']]];
      fitting.forEach(([wants, meets, loop, words], i) => {
        const cx = K.x + s / 2 + i * step, off = wants !== meets, both = g(e.loops);
        wait('loops')(() => { loopFrom(both, { x: cx, y: y1, u: uk, wants, meets, side: false }); loopFrom(both, { x: cx, y: base, u: us, wants, meets, side: true }); });
        names.add(both, { kind: 'key', name: off ? 'A misfit' : wants === 'T' ? 'A wide loop' : 'A close loop', gloss: off ? 'A close loop can’t go down over a tall residue: it holds the receptor off.' : wants === 'T' ? 'Its deep notch takes a tall residue.' : 'Its shallow notch comes down on a short residue.', fill: ROLE.gold.text });
        F.text(e.loops, cx, y2, loop, 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
        F.lines(e.loops, cx, base + 9, words, 'fk-gloss', { anchor: 'middle', fill: off ? ROLE.hot.text : INK.type2 });
        if (off) F.verdictMark(e.loops, { x: cx + 0.62 * us, y: base - 1.02 * us, kind: 'no', s: 15, color: ROLE.hot.text, w: 2.4 });
      });
    }

    // ---- the notes
    e.notes = NOTES.map((n) => F.lines(root, G.notes.x, G.notes.y, F.wrap(n, G.notes.chars), 'fk-note', { fill: INK.type3 }));

    // ---- the grid (drawn last: its cells are buttons after the named parts in the Tab order)
    drawGrid(e, root, G, wait);
    return e;
  }

  /** the groove from the side, cut along its peptide: each residue under itself in the view from above */
  function drawAlong(e, root, G, wait, wall) {
    const A = G.along, u = G.u, grp = g(root, { transform: `translate(${fx(G.gx)} ${fx(A.y)})` }), far = g(grp, { opacity: 0.5, transform: shift((ALONG.wall + 1.05) * u) }), cuts = g(grp), peps = g(grp), X = (i) => (i - 5) * u;
    g(far, { transform: wall.getAttribute('transform') }).append(...[...wall.children].map((q) => q.cloneNode(true)));   // (the upper wall, as it stands behind the peptide)
    e.along.grp = grp;
    for (const who of WHO) {
      const q = e.along.cut[who] = g(cuts);
      wait(`cut-${who}`)(() => cutAlong(q, { u, who }));
      names.add(q, { kind: 'along', name: `${PEOPLE[who].name}’s groove, cut lengthwise`, gloss: 'The floor under the peptide, with the two pockets sunk in it.', fill: ROLE.self.text });
      const own = e.along.SELF[who] = g(peps);
      wait(`ss-${who}`)(() => peptideAlong(own, { u, anchors: PEOPLE[who].self, face: FACE.self, role: 'pep' }));
      names.add(own, { kind: 'along', name: 'Self peptide, from the side', gloss: 'Its two anchors sit down in the pockets.', fill: ROLE.pep.text });
    }
    for (const pid of VIRAL) {
      const q = e.along.V[pid] = g(peps);
      wait(`sv-${pid}`)(() => peptideAlong(q, { u, anchors: PEPS[pid].anchors, face: FACE[PEPS[pid].face], role: 'hot' }));
      names.add(q, { kind: 'along', name: `Viral peptide ${PEPS[pid].name}, from the side`, gloss: 'Its anchors point down into the pockets; its face, residues 4 to 6, points up at the T cell.', fill: ROLE.hot.text });
    }
    const labs = g(grp, { style: 'pointer-events:none' }), said = e.along.words = g(labs), y = A.row - A.y, t = (x, words, anchor = 'middle') => F.text(said, x, y, words, 'fk-gloss', { anchor, fill: INK.type });
    F.caps(labs, A.title - G.gx, G.short ? y - 20 : y, 'From the side', { fill: INK.type2 });
    if (G.short) { t(X(2), 'anchor, down'); t(X(5), 'face, up'); t(X(9), 'anchor, down'); }
    else { t(A.down - G.gx, G.name === 'desktop' ? 'anchor, down in its pocket' : 'anchor, down', 'start'); t(A.up - G.gx, 'face, up toward the T cell'); t(X(9), 'anchor, down'); }
  }

  function drawSide(e, root, G, wait) {
    const C = G.sec, grp = g(root, { transform: `translate(${fx(C.x)} ${fx(C.y)})` });
    const side = dockingSide(grp, { us: C.us, when: wait('side') });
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
      tcr[tid] = side.tcr(tid, wait(tid));
      tcr[tid].grp.setAttribute('data-ppg', `side-${tid}`);
      names.add(tcr[tid].grp, { kind: 'side', name: `${TCELLS[tid].name}’s receptor, from the side`, gloss: 'Its two halves, side by side. Each loop (orange) is cut to the residue it reads: a deep notch for a tall one. Where all fit, it seats.', fill: F.tone('cd8').text });
    }
    // the title; beside it what the two parts of the receptor are; and under each contact its name and whether it fits
    const labs = g(grp, { style: 'pointer-events:none' });
    const title = F.lines(labs, C.title[0] - C.x, C.title[1] - C.y, Array(G.short ? 1 : 3).fill(''), 'fk-caps', { fill: INK.type2, lh: 18 });
    const parts = g(labs);
    if (C.side) F.labels([
      [parts, { x: C.side - C.x, y: -2.32 * C.us, name: 'Receptor', gloss: ['its two halves'], fill: F.tone('cd8').text, to: [2.62 * C.us, -2.1 * C.us] }],
      [parts, { x: C.side - C.x, y: -1.28 * C.us, name: 'Loops', gloss: ['shaped to what', 'they touch'], fill: ROLE.gold.text, to: [2.5 * C.us, -1.36 * C.us] }],
    ]);
    const marks = COLS.map((c, ci) => {
      // the mark before its name, or over it where the three stand close
      const m = { yes: g(labs), no: g(labs) }, big = G.name === 'desktop', x = c.cx * C.us * (big ? 1.2 : 1), y = SIDE_G.low * C.us + (big ? 20 : 36);
      const t = F.text(labs, x + (big ? 10 : 0), y, CONTACT[ci], big ? 'fk-name' : 'fk-gloss', { anchor: 'middle', fill: INK.type });
      const at = big ? [x - (t.getComputedTextLength() || 84) / 2 - 4, y - 5] : [x, y - 21];
      for (const kind of ['yes', 'no']) F.verdictMark(m[kind], { x: at[0], y: at[1], kind, s: 13, color: kind === 'yes' ? INK.type : ROLE.hot.text, w: 2.1 });
      return m;
    });
    e.SEC = { grp, ridge, face, tcr, title, parts, marks, us: C.us };
  }

  /** the platform's own parts, named for whoever's groove it is now */
  function namePlatform(pf, whose) {
    names.add(pf.sheet, { kind: 'groove', name: () => `${whose()}’s class I groove`, gloss: 'MHC class I seen from above: a β-sheet floor between two α-helix walls. It is loaded with a peptide in the ER, then carried to the cell surface.', fill: ROLE.self.text });
    pf.walls.forEach((q) => names.add(q, { kind: 'wall', name: 'Groove wall', gloss: 'An α helix. The two walls hold the peptide between them; the top of each carries the ridge.', fill: ROLE.self.text }));
  }
  /** a person's pockets and ridge on a platform, named → [the four groups] */
  function namePerson(pf, who, tag, when) {
    const P = PEOPLE[who], pockets = pf.pockets(who, when), ridge = pf.ridge(who, when);
    pockets.forEach((q, k) => q.setAttribute('data-ppg', `pocket-${tag}-${k}`));
    ridge.forEach((q, k) => q.setAttribute('data-ppg', `ridge-${tag}-${k}`));
    pockets.forEach((q, k) => names.add(q, { kind: 'pocket', name: `Pocket under residue ${k ? 9 : 2}: ${POCKET[P.pockets[k]].word}`, gloss: `A recess in the floor that holds an anchor shaped as ${POCKET[P.pockets[k]].takes}. ${P.name}’s HLA type sets its shape.`, fill: ROLE.self.text }));
    ridge.forEach((q) => names.add(q, { kind: 'ridge', name: `${P.name}’s ridge`, gloss: 'Two residues on top of the wall, tall (larger) or short, that differ between HLA types. The T-cell receptor touches them as well as the peptide.', fill: ROLE.self.text }));
    return [...pockets, ...ridge];
  }

  function drawGrid(e, root, G, wait) {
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
    const y0 = R.y + R.head, x0 = R.x + R.hw, mw = R.cw - 12, mh = mw * 0.4;
    WHO.forEach((who, j) => {
      const cx = x0 + j * R.cw + R.cw / 2;
      F.text(grp, cx, y0 - mh - 11, PEOPLE[who].name, 'fk-name', { anchor: 'middle', fill: INK.type });
      const mini = g(grp);
      wait('grid')(() => F.grooveMini(mini, { x: cx, y: y0 - mh / 2 - 4, w: mw, h: mh, pockets: PEOPLE[who].pockets }));
    });
    e.rowHead = {};
    ROWS.forEach((rid, i) => {
      const my = y0 + i * R.rh + R.rh / 2;
      for (const pid of rid === 'p1' ? ['p1', 'p1s'] : [rid]) {
        const h = g(grp);
        F.text(h, R.x, my - 3, PEPS[pid].name, 'fk-name', { fill: ROLE.hot.text });
        wait('grid')(() => F.peptideMini(h, { px0: R.x + 7, px1: R.x + R.hw - 18, y: my + 10, u: G.short ? 13.5 : 15.5, anchors: PEPS[pid].anchors, seated: false }));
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
          const my = y + R.rh / 2;
          F.verdictMark(lay, { x: x + R.cw / 2, y: my - 9, kind: VERDICT[o], s: 14, color: o === 'not' ? INK.type3 : INK.type, w: 2 });
          F.text(lay, x + R.cw / 2, my + 14, CELL_WORD[o], 'fk-gloss', { anchor: 'middle', fill: o === 'not' ? INK.type3 : INK.type });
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
    const parts = [P.name, `${short ? '' : 'viral '}peptide ${pn}`];
    if (Lk.step >= 1) parts.push(short ? `T cell ${TCELLS[Lk.tid].name}` : `${TCELLS[Lk.tid].name}, ${owner(Lk.tid)}’s T cell`);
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
      const n = Lk.fit.filter(Boolean).length, count = `${n} of 3 contacts ${n === 1 ? 'fits' : 'fit'}`;
      const ls = E.G.short ? [`From the side · ${count}`] : ['The same,', 'from the side', count];
      [...E.SEC.title.children].forEach((ts, i) => { ts.textContent = ls[i]; });
    }
  }

  // ---------------------------------------------------------------- poses
  const vPose = (pose) => {
    const u = E.G.u, dy = LANE_DY * u;
    if (pose === 'seat') return 'translate(0 0) rotate(0) scale(1)';
    if (pose === 'raised') return `translate(0 ${fx(-0.09 * u)}) rotate(0) scale(1.04)`;
    if (pose === 'entry') return `translate(0 ${fx(dy)}) rotate(0) scale(1)`;
    return `translate(0 ${fx(dy)}) rotate(${OUT_TURN}) scale(1)`;   // out: lifted out, over the pockets it missed
  };
  const fpPose = (pose) => {
    const u = E.G.u;
    if (pose === 'dock') return 'translate(0 0) scale(1)';
    if (pose === 'lift') return `translate(${fx(-0.09 * u)} ${fx(-0.13 * u)}) scale(1.03)`;
    return `translate(${fx(-0.34 * u)} ${fx(-0.44 * u)}) scale(1.12)`;    // hover: on its way in or out
  };
  /** the loops on the face, in the receptor's own frame (Q to a residue): with it, or undoing its lift, so that they stay on a face that fits */
  const reachPose = (on) => (on ? `translate(${fx((0.09 * Q) / 1.03, 3)} ${fx((0.13 * Q) / 1.03, 3)}) scale(${fx(1 / 1.03, 4)})` : AT_REST);
  const reaches = (Lk) => Lk.fp === 'lift' && Lk.fit[1];
  /** the side view's receptor: its rest (or, hover: high above it) and each tab's reach */
  const sidePoseOf = (Lk) => sidePose(Lk.fit, E.SEC.us);
  const sideAt = (Lk, hover = false) => shift(-(sidePoseOf(Lk).lift + (hover ? 0.5 * E.SEC.us : 0)));

  /** the peptide in the view from the side: seated, resting on the rims (its anchor misfits), or still above them */
  const alongPose = (pose) => shift(-{ seat: 0, rest: 0.58, entry: 0.78 }[pose] * E.G.u);

  /** [element, opacity] for every part a look sets by opacity alone */
  function plain(Lk) {
    const out = [];
    WHO.forEach((w) => E.grooves[w].forEach((q) => out.push([q, w === Lk.person ? 1 : 0])));
    // loading, and a release, happen in the ER; only a displayed peptide meets its T cell at the surface.
    // "Ben and Chen join" goes once Chen's T cell is in the case.
    out.push([E.place[0], inER(Lk) ? 1 : 0], [E.place[1], inER(Lk) ? 0 : 1], [E.people, Lk.step === 0 || (Lk.step === 1 && Lk.tid === 't1') ? 1 : 0]);
    for (const k of Object.keys(E.out)) out.push([E.out[k].grp, k === Lk.out ? 1 : 0]);
    out.push([E.key, Lk.key ? 1 : 0], [E.loops, Lk.loops ? 1 : 0], [E.grid, Lk.grid ? 1 : 0], [E.gridNote, Lk.grid ? 1 : 0]);
    out.push([E.notes[0], Lk.step === 0 ? 1 : 0], [E.notes[1], Lk.step === 0 ? 0 : 1]);
    out.push([E.lane, Lk.disp ? 0 : 1]);
    for (const tid of ['t1', 't2']) {
      out.push([E.gridTitle[tid], tid === Lk.tid ? 1 : 0], [E.tcell[tid].icon, Lk.fp && tid === Lk.tid ? 1 : 0], [E.tcell[tid].also, Lk.fp && tid === Lk.tid ? 1 : 0]);
      WHO.forEach((w) => out.push([E.tcell[tid].lab[w], Lk.fp && tid === Lk.tid && w === Lk.person ? 1 : 0]));
    }
    out.push([E.anat, Lk.anat ? 1 : 0], [E.along.grp, Lk.anat ? 1 : 0]);
    WHO.forEach((w) => out.push([E.along.cut[w], w === Lk.person ? 1 : 0]));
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
  const flowed = () => [[E.key, 'f'], [E.loops, 'f'], [E.grid, 'f'], [E.gridNote, E.G.grid.noteX ? 'f' : null], [E.notes[0], 'n'], [E.notes[1], 'n']].filter((x) => x[1]);

  /** what a look shows, by the names its parts wait under */
  const partsOf = (Lk) => [`who-${Lk.person}`, Lk.pid, Lk.self && `self-${Lk.self}`, Lk.contacts && 'side', Lk.contacts && Lk.tid, Lk.loops && 'loops', Lk.cmp && 'cmp', Lk.grid && 'grid', Lk.anat && `cut-${Lk.person}`, Lk.anat && `sv-${Lk.pid}`, Lk.anat && Lk.self && `ss-${Lk.self}`].filter(Boolean);
  /** land on a look at once */
  function apply(Lk) {
    E.need(partsOf(Lk));
    writeTexts(Lk);
    F.setAlpha(E.head, 1);
    F.setAlpha(E.outGloss, 1);
    F.setAlpha(E.SEC.title, 1);
    F.setAlpha(E.SEC.parts, 1);
    F.setAlpha(E.along.words, 1);
    for (const [node, a] of plain(Lk)) F.setAlpha(node, a);
    for (const pid of VIRAL) {
      const V = E.V[pid], on = pid === Lk.pid;
      V.wrap.setAttribute('transform', vPose(on ? Lk.vpose : 'entry'));
      F.setAlpha(V.wrap, on ? 1 : 0);
      V.marks.forEach((by) => Object.entries(by).forEach(([w, m]) => F.setAlpha(m, on && !Lk.disp && w === Lk.person ? 1 : 0)));
      V.shades.forEach((sh) => F.setAlpha(sh, on && Lk.vpose === 'seat' ? 1 : 0));
      F.setAlpha(E.along.V[pid], on && Lk.vpose === 'seat' ? 1 : 0);
      E.along.V[pid].setAttribute('transform', alongPose('seat'));
    }
    WHO.forEach((w) => { F.setAlpha(E.SELF[w], Lk.self === w ? 1 : 0); F.setAlpha(E.along.SELF[w], Lk.self === w ? 1 : 0); });
    WHO.forEach((w) => { E.SELF[w].setAttribute('transform', 'translate(0 0) scale(1)'); E.along.SELF[w].setAttribute('transform', alongPose('seat')); });
    const SP = sidePoseOf(Lk);
    for (const tid of ['t1', 't2']) {
      const on = Lk.fp && tid === Lk.tid;
      E.FP[tid].wrap.setAttribute('transform', fpPose(on ? Lk.fp : 'hover'));
      F.setAlpha(E.FP[tid].wrap, on ? 1 : 0);
      F.setAlpha(E.FP[tid].shadow, on && Lk.fp === 'dock' ? 0 : 1);
      E.FP[tid].reach.forEach((q) => q.setAttribute('transform', reachPose(on && reaches(Lk))));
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
    E.need(partsOf(B));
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
      if (reaches(A)) E.FP[A.tid].reach.forEach((q) => tl.to(q, { attr: { transform: reachPose(false) }, duration: 0.3, ease: MOVE }, 0));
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
      V.marks.forEach((by) => Object.values(by).forEach((m) => F.fade(tl, m, 0, 0, { dur: 0.2, ease: FADE })));
      if (A.self) F.fade(tl, [E.SELF[A.self], E.along.SELF[A.self]], 0, t * 0.5, { dur: 0.35, ease: FADE });
      F.fade(tl, E.along.V[A.pid], 0, t * 0.5, { dur: 0.35, ease: FADE });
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
        F.fade(tl, [E.V.p1.wrap, E.along.V.p1], 0, t, { dur: 0.5, ease: FADE });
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
        // the same from the side, where its anchors go down into the pockets or rest on their rims
        const down = E.along.V[B.pid];
        tl.set(down, { attr: { transform: alongPose('entry') } }, t);
        F.fade(tl, down, 1, t, { dur: 0.3, ease: FADE });
        tl.to(down, { attr: { transform: alongPose(B.vpose === 'out' ? 'rest' : 'seat') }, duration: 0.6, ease: MOVE }, t + 0.2);
        t += 0.8;
      }
      if (B.vpose === 'out') {
        V.shades.forEach((sh) => F.fade(tl, sh, 0, t, { dur: 0.15, ease: FADE }));
        if (morph) tl.to(V.wrap, { attr: { transform: vPose('raised') }, duration: 0.25, ease: MOVE }, t);
        tl.to(V.wrap, { attr: { transform: vPose('out') }, duration: 0.65, ease: MOVE }, t + 0.45);
        V.marks.forEach((by) => { if (by[B.person]) F.fade(tl, by[B.person], 1, t + 0.95, { dur: 0.3, ease: FADE }); });
        const SW = E.SELF[B.self], under = E.along.V[B.pid], own = E.along.SELF[B.self];
        F.fade(tl, under, 0, t + 0.4, { dur: 0.35, ease: FADE });
        tl.set(own, { attr: { transform: alongPose('rest') } }, t + 0.7);
        F.fade(tl, own, 1, t + 0.75, { dur: 0.4, ease: FADE });
        tl.to(own, { attr: { transform: alongPose('seat') }, duration: 0.45, ease: MOVE }, t + 0.75);
        tl.set(SW, { attr: { transform: 'translate(0 0) scale(1.08)' } }, t + 0.7);
        F.fade(tl, SW, 1, t + 0.75, { dur: 0.4, ease: FADE });
        tl.to(SW, { attr: { transform: 'translate(0 0) scale(1)' }, duration: 0.45, ease: MOVE }, t + 0.75);
        t += 1.25;
      }
      tEnd = t;
    } else if (A.self !== B.self) {
      if (A.self) F.fade(tl, [E.SELF[A.self], E.along.SELF[A.self]], 0, 0, { dur: 0.35, ease: FADE });
      if (B.self) F.fade(tl, [E.SELF[B.self], E.along.SELF[B.self]], 1, 0.2, { dur: 0.4, ease: FADE });
    }
    // the place: a new trial loads in the ER; a displayed peptide then meets its T cell at the surface,
    // so the header moves there only when the receptor comes down
    const handled = new Set(E.place), marksIn = [];
    if (retry && !morph) FACES.forEach((f) => handled.add(E.SEC.face[f]));
    const [erA, erB] = [inER(A), inER(B)];
    const placeTo = (er, at) => { F.fade(tl, E.place[er ? 1 : 0], 0, at, { dur: 0.3, ease: FADE }); F.fade(tl, E.place[er ? 0 : 1], 1, at + 0.05, { dur: 0.45, ease: FADE }); };
    if ((retry || morph) && !erB) { if (!erA) placeTo(true, 0.1); placeTo(false, tEnd); }
    else if (erA !== erB) placeTo(erB, 0.1);
    // 3 · the receptor comes down: it seats, or it is held off (a contact that fits still reaches down)
    for (const tid of ['t1', 't2']) {
      const on = B.fp && tid === B.tid, was = A.fp && tid === A.tid, T = E.tcell[tid];
      handled.add(T.icon); handled.add(T.also); WHO.forEach((w) => handled.add(T.lab[w]));
      // a new trial clears the lane for the peptide; the T cell comes back with its receptor (and the
      // label for the groove it is tried in: a new person is always a new trial)
      const leave = was && (!on || retry), come = on && (!was || retry);
      if (leave) { F.fade(tl, T.icon, 0, 0, { dur: 0.3, ease: FADE }); F.fade(tl, [T.lab[A.person], T.also], 0, 0, { dur: 0.25, ease: FADE }); }
      if (come) { F.fade(tl, T.icon, 1, tEnd, { dur: 0.4, ease: FADE }); F.fade(tl, [T.lab[B.person], T.also], 1, tEnd + 0.3, { dur: 0.4, ease: FADE }); }
    }
    // the view along the groove is there while a peptide is tried in it; the docking's comes in with its receptor, and goes with it
    handled.add(E.along.grp);
    if (retry && B.anat) { if (A.anat) F.fade(tl, E.along.words, 0, 0, { dur: 0.25, ease: FADE }); else tl.set(E.along.words, { autoAlpha: 0 }, 0); F.fade(tl, E.along.words, 1, tEnd - 0.2, { dur: 0.4, ease: FADE }); }
    if (B.anat !== A.anat) F.fade(tl, E.along.grp, B.anat ? 1 : 0, B.anat ? 0.4 : Math.max(0, tEnd - 0.5), { dur: 0.35, ease: FADE });
    handled.add(E.SEC.grp);
    if (B.contacts && !A.contacts) F.fade(tl, E.SEC.grp, 1, Math.max(0, tEnd - 0.25), { dur: 0.4, ease: FADE });
    else if (!B.contacts && A.contacts) F.fade(tl, E.SEC.grp, 0, 0.3, { dur: 0.35, ease: FADE });
    if (B.fp && fpChange) {
      // the last trial's marks go with it; the new ones come when this one has settled
      if (A.contacts) E.SEC.marks.forEach((m, k) => { for (const [node, a1] of [[m.yes, B.fit[k]], [m.no, !B.fit[k]]]) { handled.add(node); F.fade(tl, node, 0, 0, { dur: 0.25, ease: FADE }); if (a1) marksIn.push(node); } });
      if (A.contacts) F.fade(tl, E.SEC.parts, 0, 0, { dur: 0.25, ease: FADE }); else tl.set(E.SEC.parts, { autoAlpha: 0 }, 0);
      F.fade(tl, E.SEC.parts, 1, tEnd + 0.6, { dur: 0.35, ease: FADE });
      const W = E.FP[B.tid].wrap, shade = E.FP[B.tid].shadow, SW = E.SEC.tcr[B.tid], SP = sidePoseOf(B);
      tl.set(W, { attr: { transform: fpPose('hover') } }, tEnd);
      E.FP[B.tid].reach.forEach((q) => tl.set(q, { attr: { transform: reachPose(false) } }, tEnd));
      tl.set(shade, { autoAlpha: 1 }, tEnd);
      F.fade(tl, shade, 0, tEnd + 0.2, { dur: 0.4, ease: FADE });
      F.fade(tl, W, 1, tEnd, { dur: 0.35, ease: FADE });
      tl.to(W, { attr: { transform: fpPose('dock') }, duration: 0.6, ease: MOVE }, tEnd);
      tl.set(SW.grp, { attr: { transform: sideAt(B, true) } }, tEnd);
      SW.tabs.forEach((q) => tl.set(q, { attr: { transform: shift(0) } }, tEnd));
      F.fade(tl, SW.grp, 1, tEnd, { dur: 0.35, ease: FADE });
      tl.to(SW.grp, { attr: { transform: sideAt(B) }, duration: 0.6, ease: MOVE }, tEnd);
      tEnd += 0.65;
      if (B.fp === 'lift') {
        tl.to(W, { attr: { transform: fpPose('lift') }, duration: 0.5, ease: MOVE }, tEnd + 0.25);
        if (reaches(B)) E.FP[B.tid].reach.forEach((q) => tl.to(q, { attr: { transform: reachPose(true) }, duration: 0.5, ease: MOVE }, tEnd + 0.25));
        F.fade(tl, shade, 1, tEnd + 0.25, { dur: 0.4, ease: FADE });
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
    marksIn.forEach((node) => F.fade(tl, node, 1, tIn, { dur: 0.35, ease: FADE }));
    const target = new Map(plain(B));
    for (const node of worded()) {
      const a1 = target.get(node) ?? 1, a0 = before.get(node) ?? alphaOf(node);
      target.delete(node);
      if (a1 > 0) { F.setAlpha(node, 0); F.fade(tl, node, a1, node === E.head ? 0.05 : tIn, { dur: 0.4, ease: FADE }); }
      else if (a0 > 0) F.fade(tl, node, 0, 0, { dur: 0.25, ease: FADE });
    }
    // the last verdict goes as the trial starts and the new one comes when it resolves; the layout's parts change at once
    const verdicts = new Set(Object.values(E.out).map((o) => o.grp)), late = new Set([...verdicts, ...Object.values(E.rowHead), ...E.SEC.marks.flatMap((m) => [m.yes, m.no])]);
    for (const c of Object.values(E.cells)) for (const lay of Object.values(c.layers)) late.add(lay);
    const early = new Set([...WHO.flatMap((w) => E.grooves[w]), ...WHO.map((w) => E.SEC.ridge[w]), ...FACES.map((f) => E.SEC.face[f]), ...Object.values(E.cells).map((c) => c.sel), ...WHO.map((w) => E.along.cut[w]), ...E.place, E.people, E.key, E.loops, E.grid, E.gridNote, ...Object.values(E.gridTitle), ...E.notes]);
    for (const [node, a1] of target) {
      const a0 = before.get(node) ?? 0;
      if (handled.has(node) || Math.abs(a1 - a0) < 1e-3) continue;
      if (late.has(node)) { F.fade(tl, node, a1, verdicts.has(node) && a1 < a0 ? 0.05 : tIn, { dur: 0.35, ease: FADE }); continue; }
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
    draw: (root, L) => { trial?.kill(); trial = null; rest?.cancel(); E = draw(root, L); shownLook = null; apply(look(S)); rest = F.later(() => { const done = E.rest(); if (done) names.sync(); return done; }); },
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
    destroy() { rest?.cancel(); finishTrial(); names.hide(); ctl.remove(); },
  };
}
