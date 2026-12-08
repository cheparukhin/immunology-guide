// home-big-idea · "The big idea in 30 seconds" (index.html): self, altered self and immunotherapy.
//
// One killer T cell checks a row of cells by touch. Its contact is drawn as the cover draws it: the
// T-cell receptor an ochre cup on a stalk, MHC class I a pale holder whose socket carries the peptide,
// and the cup's arms resting on the holder's rims either side of it ("this peptide, in this groove").
// A round self peptide sits low in the socket and half-fills the closed cup: a loose fit, and the T cell
// moves on. The unfamiliar peptide, a vermilion square as on the cover, fills it flush: recognition, the
// ring and "+". Beside it PD-1 meets PD-L1: "−", the brake. A drug antibody covers PD-1; two granules
// dock at the contact and release their contents into the gap; the cancer cell dies and the T cell
// lets go (FIGURE-AUDIT §4 rules 3, 5, 6, 7, 9, 10).
//   step 1  the patrol: three healthy cells, every peptide self; the T cell checks each and moves on
//   step 2  the camera follows it to the next cell, a cancer cell, among healthy neighbours:
//           recognition, then the brake
//   step 3  an antibody covers PD-1; two granules release their contents at the contact; the cancer
//           cell dies; the T cell lets go
// The scene is one world drawn once; from step 2 a camera shows it closer (GEO z), so the neighbour the
// T cell has just checked stays in view beside the cancer cell. The T cell (three receptors, three PD-1,
// six granules) is the same in every state. Nothing moves on its own; reduced motion lands on end
// states. Every part is named on hover, tap or keyboard (F.namer).
import * as F from '../focus/index.js';

const { INK, ROLE } = F;
const D2R = Math.PI / 180;

const ID = 'home-big-idea';
// while a name card is open, the stage's own labels make way for it (the tags stay)
const CSS = `[data-figure="${ID}"] .hb-labels.hb-off { opacity: 0 !important; }`;

const LAYOUTS = {
  desktop: { w: 1152, h: 680 },
  mid: { w: 880, h: 560 },
  tablet: { w: 600, h: 600 },
  compact: { w: 328, h: 580 },
};

// World measures (step 1's view is the world itself). rt, rh, rc: the T cell, healthy and cancer cells;
// u, us: the dock unit at the contact and on the cells' displays; row, ry: the healthy cells of step 1;
// gap: from the last of them to the cancer cell, and from it to the next healthy cell; z, at: from step
// 2 the camera's scale and where the cancer cell's centre stands on the plate; peak: how high the
// receptor rises between cells; count: step 1's tally, where the T cell never is (desktop and mid: under
// the row, on the baseline of the cells' name, since the T cell sets out from the plate's top left).
const GEO = {
  desktop: { rt: 56, rh: 96, rc: 124, u: 18, us: 10, row: [176, 480, 784], ry: 432, gap: 160, z: 1.25, at: [598, 462], peak: 76, tag: [1128, 34], count: [40, 580], side: 'wide' },
  tablet: { rt: 40, rh: 56, rc: 88, u: 12, us: 7, row: [74, 226, 378], ry: 410, gap: 80, z: 1.38, at: [300, 392], peak: 60, tag: [584, 28], count: [16, 62], side: 'narrow' },
  compact: { rt: 40, rh: 80, rc: 94, u: 12, us: 6.6, row: [164], ry: 396, gap: 150, z: 1, at: [164, 368], peak: 0, tag: [316, 22], side: 'compact' },
};
/** the desktop staging at scale f, moved down by dy: the mid layout */
function scaled(G, f, dy, extra) {
  const out = { ...G, ...extra };
  for (const k of ['rt', 'rh', 'rc', 'u', 'us', 'gap', 'peak']) out[k] = G[k] * f;
  out.row = G.row.map((x) => x * f);
  out.ry = G.ry * f + dy;
  out.at = [G.at[0] * f, G.at[1] * f + dy];
  return out;
}
GEO.mid = scaled(GEO.desktop, 0.764, 20, { tag: [858, 30], count: [28, 475] });

/** the measures of the contact parts and pins, from the layout's units */
function sizes(G) {
  const { u, us, rt } = G;
  const gr = Math.max(4.4, rt * 0.13);
  return {
    D: dock(u), Ds: dock(us), Dt: dock(0.5 * u),
    hs: 0.4 * u, hss: 0.4 * us,           // the holders' stalks
    tLen: 0.9 * u,                       // the receptor's stalk
    D0: 2.25 * u,                        // the receptor's and PD-1's offsets either side of the cells' axis
    rp: 0.5 * u, rl: 0.42 * u, lenL: 1.2 * u,  // PD-1's head, PD-L1's domains and stalk
    rps: 0.32 * u, rls: 0.34 * us / 0.62, lenLs: 0.7 * us / 0.62,
    chip: Math.max(8, 0.6 * u), ring: 1.95 * u,
    gr, dr: gr * 1.45,                   // a granule, and a docked one's dome
    ysz: 0.9 * u, yszS: 0.62 * u, slide: 0.7 * u, lean: 32,
  };
}

const NAMES = {
  tcell: ['Killer T cell', ['a CD8 T cell: it kills cells', 'whose peptides its receptor fits']],
  receptor: ['T-cell receptor', ['reads a peptide and the MHC', 'molecule holding it']],
  self: ['Self peptide', ['a fragment of the cell’s own', 'protein, held by MHC class I']],
  hot: ['Unfamiliar peptide', ['made from a mutated protein,', 'held by MHC class I']],
  healthy: ['Healthy cell', ['displays only self peptides']],
  cancer: ['Cancer cell', ['mostly self peptides, a few', 'unfamiliar ones; PD-L1 too']],
  dying: ['Dying cancer cell', ['apoptosis: it shrinks', 'and breaks apart']],
  pd1: ['PD-1', ['an inhibitory receptor on', 'the T cell: a brake']],
  pdl1: ['PD-L1', ['on the cancer cell; it binds', 'PD-1 and holds the attack back']],
  granule: ['Lytic granule', ['holds perforin and granzymes,', 'released at the contact to kill']],
  drug: ['Anti-PD-1 antibody', ['a checkpoint inhibitor: it covers', 'PD-1, so PD-L1 cannot bind']],
  plus: ['Recognition (+)', ['the receptor binds the unfamiliar', 'peptide: an activating signal']],
  minus: ['Inhibitory signal (−)', ['PD-L1 bound to PD-1', 'holds the attack back']],
};
const ORDER = ['tcell', 'receptor', 'self', 'hot', 'plus', 'pd1', 'pdl1', 'minus', 'drug', 'granule', 'healthy', 'cancer', 'dying'];

// ------------------------------------------------------------------ geometry helpers
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];

// shared with ch12-resistance.js (copied unchanged; kit requests)
/** the point on a cell's outline whose offset from the axis through o along unit u is d (toward +n) */
function edgeAt(cell, o, u, d, base) {
  let a = base;
  for (let i = 0; i < 14; i++) {
    const [x, y] = cell.edge(a, 0);
    const off = (x - o[0]) * -u[1] + (y - o[1]) * u[0];
    const rr = Math.hypot(x - cell.x, y - cell.y) || 1;
    let t = -Math.sin(a * D2R) * -u[1] + Math.cos(a * D2R) * u[0];
    if (Math.abs(t) < 0.25) t = t < 0 ? -0.25 : 0.25;
    a += ((d - off) / (rr * t)) / D2R;
  }
  return cell.edge(a, 0);
}
/** a docked granule turned to open toward deg */
function docked(p, x, y, r, deg) {
  const w = F.g(p, { transform: `rotate(${F.fx(deg - 90)} ${F.fx(x)} ${F.fx(y)})` });
  F.granule(w, { x, y, r, docked: true, dir: 1 });
  return w;
}
/** a subject cell finished with one fine contour (the kit's refine), and its nucleus, where it is one disc,
 *  set smaller and off-centre: nuc = [du, dv, k] */
const fine = (cell, nuc = null) => F.refine(cell, { lw: F.HERO.line(cell.r), nucleus: nuc ? { at: [nuc[0], nuc[1]], k: nuc[2] } : null });
/** the drug Y (the kit's yPin, its dark stem the drug sign) with a finer ink casing, so the sand arms
 *  read light beside the cells */
function drugY(p, o) {
  const y = F.yPin(p, o), s = (o.size ?? 7) / 7;
  y.grp.firstElementChild?.setAttribute('stroke-width', F.fx(2.4 * s + 1.7));
  return y;
}

// from home-hero.js (unchanged): dock
/**
 * The dock's measures in px from its unit u, along the membrane's normal from the holder's foot (0).
 * The holder (MHC class I) is a squat block with a socket in its top; a fragment sits in the socket.
 *   wf, wo       the block's half-width at its foot and at its top; top its height; wi the socket's
 *                inner half-width, floor its floor
 *   sq, headS    the square's half-side and its centre (it stands on the socket's floor)
 *   rb, headR    the round bead's radius (wider than the whole cup) and its centre: it rests on the
 *                socket's rim
 *   cw, half     the cup's stroke and centre-line half-width; its inner edges line up with the socket's
 *   arm          the cup's depth from its base's centre line to the arms' tips
 *   open         how far (deg) each arm leans out on a receptor that is touching nothing
 *   openOff      how far each arm is pushed out while the cup presses on a bead: wide, nearly flat, so
 *                that a cup that has not closed cannot be taken for one that has (a cup closes only on
 *                a fragment that fits it)
 *   cupFit       where the cup's base stands when it has closed over a square: its arms' tips on the
 *                socket's rim, so cup and holder enclose the square
 *   cupOff       where it stands when it presses on a bead: its base on the bead's crown, its arms
 *                still open, clear of the bead, far from the rim (touching, unable to close)
 *   ring         the recognition ring's radius round the square
 */
function dock(u) {
  const sq = 0.8 * u, wi = sq + 0.07 * u, wo = wi + 0.3 * u, wf = 0.6 * u;
  const top = 1.05 * u, floor = top - 0.5 * u, headS = floor + sq;
  const rb = 1.0 * u, h = Math.sqrt(rb * rb - wi * wi), headR = top + h;
  const cw = 0.3 * u, half = wi + cw / 2;
  const cupFit = headS + sq + 0.07 * u + cw / 2, arm = cupFit - top;
  const cupOff = headR + rb + cw / 2 - 0.03 * u;
  return { u, sq, wi, wo, wf, top, floor, headS, rb, headR, cw, half, arm, open: 40, openOff: 68, cupFit, cupOff, lw: Math.max(0.7, Math.min(1, u * 0.09)), ring: 3.2 * u };
}

// ------------------------------------------------------------------ local parts (kit requests)
// the cup's fine contour: a deep ochre, so the ochre band reads on the cream plate
const CUP_LINE = F.mix(ROLE.gold.text, ROLE.gold.line, 0.25);
// a self peptide's bead here is smaller than the cover's: it sits in the socket and half-fills the cup
const BEAD = 0.5;

/** a band of half-width h along the polyline pts, with mitred corners: a closed path */
function band(pts, h) {
  const nrm = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
  const L = [], R = [], N = pts.length;
  for (let i = 0; i < N; i++) {
    let n;
    if (i === 0) n = nrm(pts[0], pts[1]);
    else if (i === N - 1) n = nrm(pts[N - 2], pts[N - 1]);
    else {
      const a = nrm(pts[i - 1], pts[i]), b = nrm(pts[i], pts[i + 1]), m = [a[0] + b[0], a[1] + b[1]], ml = Math.hypot(m[0], m[1]) || 1;
      const c = (m[0] * a[0] + m[1] * a[1]) / ml;
      n = [m[0] / ml / c, m[1] / ml / c];
    }
    L.push([pts[i][0] + n[0] * h, pts[i][1] + n[1] * h]);
    R.push([pts[i][0] - n[0] * h, pts[i][1] - n[1] * h]);
  }
  return F.polyD([...L, ...R.reverse()], true);
}

/**
 * The T-cell receptor: an ink stalk and the cover's square-cornered cup (home-hero.js tRig), an ochre U
 * with a fine contour. (x, y) its foot on the membrane, ang outward, len the stalk, D the dock, open the
 * arms' lean (deg; 0 closed, the arms parallel). → { grp, base (the cup base's centre), tips: [the arm at
 * ang − 90, the arm at ang + 90] (for ang 90: right, left) }
 */
function receptor(p, { x, y, ang, len, D, open = 0 }) {
  const grp = F.g(p, { class: 'hb-tcr' });
  const base = F.polar(x, y, len, ang);
  const a1 = F.polar(base[0], base[1], D.half, ang - 90), a2 = F.polar(base[0], base[1], D.half, ang + 90);
  const c1 = F.polar(a1[0], a1[1], D.arm, ang - open), c2 = F.polar(a2[0], a2[1], D.arm, ang + open);
  F.el('line', { x1: F.fx(x), y1: F.fx(y), x2: F.fx(base[0]), y2: F.fx(base[1]), stroke: ROLE.ink.lit, 'stroke-width': F.fx(Math.max(1.4, D.u * 0.24)), 'stroke-linecap': 'butt' }, grp);
  F.solid(grp, band([c1, a1, a2, c2], D.cw / 2), 'gold', { size: D.cw * 2, line: CUP_LINE, lw: D.lw });
  return { grp, base, tips: [c1, c2] };
}

/**
 * MHC class I: the cover's holder (home-hero.js), a squat pale block whose socket carries the peptide,
 * here on a short stalk so that it stands upright wherever it meets the membrane. kind 's': the
 * unfamiliar peptide, a vermilion square standing on the socket's floor, half of it proud; 'r': a self
 * peptide, a bead smaller than the square, resting on the floor. (x, y) the foot, ang outward, hs the
 * stalk. → { grp, head (the peptide's centre), rim (the socket's mouth), side (the square's outer face) }
 */
function holder(p, { x, y, ang, D, hs, kind = 'r' }) {
  const grp = F.g(p, { class: 'hb-mhc' });
  const n = [Math.cos(ang * D2R), Math.sin(ang * D2R)], tg = [-n[1], n[0]];
  const pt = (s, w) => [x + n[0] * (hs + s) + tg[0] * w, y + n[1] * (hs + s) + tg[1] * w];
  const { wf, wo, wi, top, floor, lw } = D;
  if (hs > 0.5) {
    const e = pt(0.6, 0);
    F.el('line', { x1: F.fx(x), y1: F.fx(y), x2: F.fx(e[0]), y2: F.fx(e[1]), stroke: ROLE.self.line, 'stroke-width': F.fx(Math.max(1.2, D.u * 0.17)), 'stroke-linecap': 'round' }, grp);
  }
  const block = [pt(-0.6, -wf), pt(top, -wo), pt(top, -wi), pt(floor, -wi), pt(floor, wi), pt(top, wi), pt(top, wo), pt(-0.6, wf)];
  F.solid(grp, F.polyD(block, true), 'self', { size: 2 * wo, line: true, lw });
  let head;
  if (kind === 's') {
    head = pt(D.headS, 0);
    const c = [pt(D.headS - D.sq, -D.sq), pt(D.headS - D.sq, D.sq), pt(D.headS + D.sq, D.sq), pt(D.headS + D.sq, -D.sq)];
    F.solid(grp, F.polyD(c, true), 'hot', { size: 2 * D.sq, e: Math.max(1, D.u * 0.2), line: true, lw });
  } else {
    const rb = BEAD * D.u;
    head = pt(floor + rb, 0);
    F.solid(grp, F.circleD(head[0], head[1], rb), 'pep', { size: 2 * rb, e: Math.max(1, D.u * 0.2), line: true, lw });
  }
  return { grp, head, rim: pt(top, 0), side: pt(D.headS, D.sq), top: pt(D.headS + D.sq, 0) };
}

// ================================================================== mount
export default async function mount(fig, ctx) {
  const { gsap, h } = ctx;
  if (!document.getElementById(`${ID}-style`)) document.head.append(h('style', { id: `${ID}-style`, html: CSS }));
  let E = null;          // what draw() drew for the current layout
  let stepper = null;
  const names = F.namer(ctx, { chars: 36, order: ORDER, onChange: (rec) => E?.labs.classList.toggle('hb-off', !!rec) });
  const set = (el, v) => { if (el) gsap.set(el, v); };
  const show = (els, v) => { for (const el of [els].flat(3)) if (el) F.setAutoAlpha(el, v); };
  const nm = (node, key, extra = {}) => { names.add(node, { kind: key, name: NAMES[key][0], gloss: NAMES[key][1], fill: extra.fill || INK.type, ...extra }); node.setAttribute('data-hb', key); return node; };

  // ---------------------------------------------------------------- draw (one layout)
  function draw(root, L) {
    const G = { ...(GEO[L.name] || GEO.desktop) }, S = sizes(G), C = G.side === 'compact';
    const { D, Ds, Dt } = S;
    // the world, under the camera; the tags and labels stand on the plate
    const cam = F.g(root, { class: 'hb-cam' });
    const ly = { back: F.g(cam), row: F.g(cam), cancer: F.g(cam), marks: F.g(cam), t: F.g(cam), front: F.g(cam), spill: F.g(cam), tags: F.g(root), labs: F.g(root, { class: 'hb-labels' }) };
    const out = { G, S, labs: ly.labs };
    G.cx = G.row[G.row.length - 1] + G.rh + G.gap + G.rc;
    G.cy = G.ry - G.rh + G.rc;
    // the camera from step 2: world → plate
    const M2 = (q) => [G.z * (q[0] - G.cx) + G.at[0], G.z * (q[1] - G.cy) + G.at[1]];

    // the tags: "Time compressed" joins from step 3 (FIGURE-AUDIT §4 rules 16, 17)
    out.tagA = F.note(ly.tags, G.tag[0], G.tag[1], 'Not to scale', { anchor: 'end' });
    out.tagB = F.note(ly.tags, G.tag[0], G.tag[1], 'Not to scale · Time compressed', { anchor: 'end' });

    // ---- the killer T cell, drawn once about (0, 0) and moved as a whole
    const tG = F.g(ly.t);
    const tBody = nm(F.g(tG), 'tcell', { fill: F.tone('cd8').text });
    const T = fine(F.tCell(tBody, { x: 0, y: 0, r: G.rt, kind: 'cd8', state: 'activated', polarity: 90, granules: false }), [0, 0, 0.86]);
    const o0 = [0, 0], u = [0, 1];
    const pT = (d) => edgeAt(T, o0, u, d, 90);
    // its contact receptor, left of the axis (+d is to the left), and the contact PD-1, right of it
    const fT = pT(S.D0);
    const cupW = nm(F.g(tG, { 'data-hb-at': 'contact' }), 'receptor', { fill: ROLE.ink.text });
    const cup = receptor(cupW, { x: fT[0], y: fT[1], ang: 90, len: S.tLen, D });
    const rimLocal = cup.tips[0][1];                       // where the arms' tips are, below the T cell's centre
    // the other receptors and PD-1, at the T cell's sides and top: the same molecules, smaller, free
    for (const a of [194, 346]) {
      const [x, y, na] = T.edge(a, 0);
      receptor(nm(F.g(tG), 'receptor', { fill: ROLE.ink.text }), { x, y, ang: na, len: 0.75 * S.tLen, D: Dt, open: Dt.open });
    }
    const upper = [], lenS = 0.9 * S.tLen;
    for (const a of [236, 304]) {
      const [x, y, na] = T.edge(a, 0);
      const pw = nm(F.g(tG), 'pd1', { fill: ROLE.ink.text });
      F.pd1Pin(pw, { x, y, ang: na, len: lenS, r: S.rps });
      const yw = nm(F.g(tG), 'drug', { fill: ROLE.drug.text });
      const [hx, hy] = F.polar(x, y, lenS + S.yszS, na);
      drugY(yw, { x: hx, y: hy, ang: na, size: S.yszS });
      upper.push({ yw, ang: na });
    }
    const fP = pT(-S.D0);

    // ---- the cancer cell: alive, and dead (apoptotic), both about (cx, cy); a healthy neighbour beyond it
    const cWrap = F.g(ly.cancer);
    const nbW = F.g(cWrap);
    const pinsC = [];
    const liveW = nm(F.g(cWrap), 'cancer', { fill: F.tone('cancer').text });
    const live = fine(F.cancerCell(liveW, { x: G.cx, y: G.cy, r: G.rc, seed: 3 }), [0.07, 0.1, 0.84]);
    const deadW = nm(F.g(cWrap), 'dying', { fill: F.tone('cancer').text });
    // it shrinks toward the contact; drawn lighter, so its broken nucleus does not outweigh the T cell
    const dead = fine(F.cancerCell(deadW, { x: G.cx, y: G.cy - 0.12 * G.rc, r: G.rc, seed: 3, state: 'apoptotic', opacity: 0.62 }));
    const oc = [G.cx, 0];
    const pinOn = (cell, d) => edgeAt(cell, oc, u, d, 270);
    // the contact holder (the unfamiliar peptide), upright, left of the axis
    const hC0 = pinOn(live, S.D0), hC1 = pinOn(dead, S.D0);
    // drawn in front of the T cell, so the receptor's hit pad does not cover the peptide inside its cup;
    // it moves with the cancer cell
    const holdF = F.g(ly.front);
    const holdW = nm(F.g(holdF, { 'data-hb-at': 'contact' }), 'hot', { fill: ROLE.hot.text });
    const holdC = holder(holdW, { x: hC0[0], y: hC0[1], ang: 270, D, hs: S.hs, kind: 's' });
    const dHold = [hC1[0] - hC0[0], hC1[1] - hC0[1]];
    pinsC.push({ w: holdW, d: dHold, o: 0.8 });

    // ---- where the T cell docks on the cancer cell: its cup's arms on the holder's rims
    const tDock = [G.cx, holdC.rim[1] - rimLocal];
    const fPw = add(tDock, fP);
    const apr = 0.5 * G.rt;                                 // the approach height, before it docks
    const tAppr = [tDock[0], tDock[1] - apr];
    const lift = 0.3 * G.rt;                                 // where it stands once it lets go
    const tLift = [tDock[0], tDock[1] - lift];

    // PD-L1 at the contact, right of the axis, and the contact PD-1 above it: one length in every state,
    // the pair spanning the gap the receptor and holder span (FIGURE-AUDIT §4 rule 7)
    const lC0 = pinOn(live, -S.D0), lC1 = pinOn(dead, -S.D0);
    const pdl1W = nm(F.g(cWrap, { 'data-hb-at': 'contact' }), 'pdl1', { fill: ROLE.brake.text });
    const pdl1 = F.pdl1Pin(pdl1W, { x: lC0[0], y: lC0[1], ang: 270, len: S.lenL, r: S.rl });
    pinsC.push({ w: pdl1W, d: [lC1[0] - lC0[0], lC1[1] - lC0[1]], o: 0.8 });
    const faceY = pdl1.tip[1];                              // PD-L1's face, where PD-1's meets it
    const lenP = Math.max(0.5 * S.tLen, faceY - fPw[1] - S.rp);
    const pdW = nm(F.g(tG, { 'data-hb-at': 'contact' }), 'pd1', { fill: ROLE.ink.text });
    const pdArm = F.g(pdW);
    F.pd1Pin(pdArm, { x: fP[0], y: fP[1], ang: 90, len: lenP, r: S.rp });
    // the antibody that will cover it, drawn where it binds once PD-1 has leaned away
    const yC = nm(F.g(tG, { 'data-hb-at': 'contact' }), 'drug', { fill: ROLE.drug.text });
    const hingeC = F.polar(fP[0], fP[1], lenP + S.ysz, S.lean);
    const yPinC = drugY(yC, { x: hingeC[0], y: hingeC[1], ang: S.lean, size: S.ysz });
    // before the brake PD-L1 stands further out on the membrane, upright to it, and slides in along it
    // (lateral diffusion) until it stands under PD-1: { x, y, rotation } keyframes about its foot
    const slide = { x: [], y: [], rotation: [] };
    for (let i = 0; i <= 8; i++) {
      const t = i / 8, [x, y, na] = pinOn(live, -S.D0 - S.slide * (1 - t));
      slide.x.push(x - lC0[0]); slide.y.push(y - lC0[1]);
      slide.rotation.push((((na - 270) % 360 + 540) % 360 - 180) * (1 - t));
    }
    // the rest of its display, large enough to read: mostly self, one more unfamiliar peptide, PD-L1
    const disp = [[336, 'self'], [352, 'pdl1'], [24, 'hot'], [58, 'self'], [92, 'self'], [126, 'pdl1'], [160, 'self'], [196, 'self']];
    for (const [a, kind] of disp) {
      const [x, y, na] = live.edge(a, 0.4), [x1, y1] = dead.edge(a, 0.4);
      const w = nm(F.g(cWrap), kind, { fill: kind === 'hot' ? ROLE.hot.text : kind === 'pdl1' ? ROLE.brake.text : ROLE.self.text });
      if (kind === 'pdl1') F.pdl1Pin(w, { x, y, ang: na, len: S.lenLs, r: S.rls });
      else holder(w, { x, y, ang: na, D: Ds, hs: S.hss, kind: kind === 'hot' ? 's' : 'r' });
      pinsC.push({ w, d: [x1 - x, y1 - y] });
    }
    // the next healthy cell along the row, beyond the cancer cell
    const nb = { x: G.cx + G.rc + G.gap + G.rh, y: G.ry };
    const nbCell = fine(F.healthyCell(nm(F.g(nbW), 'healthy', { fill: F.tone('healthy').text }), { x: nb.x, y: nb.y, r: G.rh, seed: 20, sides: 6 }));
    for (const a of [200, 250, 300, 160, 120]) {
      const [px, py, na] = nbCell.edge(a, 0.4);
      holder(nm(F.g(nbW), 'self', { fill: ROLE.self.text }), { x: px, y: py, ang: na, D: Ds, hs: S.hss });
    }

    // ---- the marks at the contact (world): the recognition ring with its "+", and the brake's "−"
    const ringG = F.g(ly.marks);
    const ringAt = holdC.head;
    const rec = F.recognition(ringG, { x: ringAt[0], y: ringAt[1], r: S.ring, chipR: S.chip, ang: 180, gap: 4 });
    nm(rec.chip, 'plus', { fill: ROLE.go.text });
    const plusAt = [ringAt[0] - S.ring - 4 - S.chip, ringAt[1]];
    const headE = [fPw[0], fPw[1] + lenP];
    const minusAt = [fPw[0] + S.rp + S.chip + 5, headE[1]];
    const minusG = nm(F.g(ly.marks), 'minus', { fill: ROLE.brake.text });
    F.chip(minusG, { x: minusAt[0], y: minusAt[1], r: S.chip, sign: -1, state: 'on' });

    // ---- six granules: three each side at rest. In step 3 two move to the contact, between the
    // receptor and PD-1 (the release site beside the receptors), and dock there as domes; the other four
    // mass behind them
    const loc = (ax, la) => [-la * G.rt, ax * G.rt];
    const rest = [[-0.5, 0.8], [-0.1, 0.92], [0.3, 0.84], [-0.5, -0.8], [-0.1, -0.92], [0.3, -0.84]].map(([a, b]) => loc(a, b));
    const dx0 = S.dr + 0.12 * G.u;
    const site = [pT(dx0), pT(-dx0)].map(([x, y]) => [x, y - 0.4]);
    const fwd = [loc(0.36, 0.46), loc(0.6, 0.24), [site[0][0], site[0][1] - S.dr * 0.6], loc(0.36, -0.46), loc(0.6, -0.24), [site[1][0], site[1][1] - S.dr * 0.6]];
    const grs = rest.map(([x, y]) => {
      const w = nm(F.g(tG), 'granule', { fill: ROLE.pay.text });
      F.granule(w, { x, y, r: S.gr });
      return w;
    });
    const domes = site.map(([x, y]) => nm(docked(tG, x, y, S.dr, 90), 'granule', { fill: ROLE.pay.text }));
    const grTo = grs.map((_, i) => [fwd[i][0] - rest[i][0], fwd[i][1] - rest[i][1]]);
    // their contents, released into the gap (home-hero.js's release): three dots from each dome, in the
    // granules' own colour, swelling on the way and stopping a dot's width short of the cancer cell
    const spillR = [0.5, 0.64, 0.78].map((k) => Math.max(1.4, S.gr * k));
    const spill = site.map(([x, y], s) => {
      const top = add(tDock, [x, y]);
      const [, yM] = pinOn(dead, -x);
      const d0 = S.dr * 0.55 + spillR[0], d2 = Math.max(d0 + 6, yM - top[1] - 1.4 * spillR[2] - 2);
      const lean = Math.tan(5 * D2R) * (s ? 1 : -1);
      const g = nm(F.g(ly.spill), 'granule', { fill: ROLE.pay.text });
      const dots = spillR.map((r, j) => {
        const d = d0 + (d2 - d0) * (j / 2);
        const c = F.el('circle', { cx: F.fx(top[0] + lean * d), cy: F.fx(top[1] + d), r: F.fx(r), fill: ROLE.pay.lit }, g);
        return { c, from: [-lean * (d - d0 * 0.4), -(d - d0 * 0.4)] };
      });
      return { g, dots };
    });

    // ---- step 1: the healthy cells and the patrol
    const rowW = F.g(ly.row);
    const cells = G.row.map((x, i) => {
      const w = F.g(rowW);
      const c = fine(F.healthyCell(nm(F.g(w), 'healthy', { fill: F.tone('healthy').text }), { x, y: G.ry, r: G.rh, seed: 8 + i * 3, sides: 6 }));
      for (const a of [326, 30, 90, 150, 214]) {
        const [px, py, na] = c.edge(a, 0.4);
        holder(nm(F.g(w), 'self', { fill: ROLE.self.text }), { x: px, y: py, ang: na, D: Ds, hs: S.hss });
      }
      // the pin it touches: drawn at the contact's scale, upright, at the cell's top
      const [qx, qy] = edgeAt(c, [x, 0], u, 0, 270);
      const hh = holder(nm(F.g(w), 'self', { fill: ROLE.self.text }), { x: qx, y: qy, ang: 270, D, hs: S.hs });
      return { c, h: hh, x, w };
    });
    // the T cell at each cell it checks: its cup's arms on that cell's holder
    const dockOn = (hh) => [hh.rim[0] + S.D0, hh.rim[1] - rimLocal];
    const tS1 = dockOn(cells[cells.length - 1].h);
    // its route: the receptor's cup from the left, down to each cell's holder and up again
    const tip = cells.map((q) => q.h.rim);
    const top = Math.min(...tip.map((q) => q[1])) - G.peak;
    const hops = [];
    if (C) {
      const q = tip[0];
      hops.push([[-24, q[1] - 150], [60, q[1] - 158], [q[0] - 34, q[1] - 96], [q[0] - 6, q[1] - 30], q]);
    } else {
      const s0 = [-30, top + 18];
      hops.push([s0, [tip[0][0] - 96, top + 4], [tip[0][0] - 26, tip[0][1] - 44], tip[0]]);
      for (let i = 1; i < tip.length; i++) {
        const a = tip[i - 1], b = tip[i], mx = (a[0] + b[0]) / 2;
        hops.push([a, [a[0] + 22, a[1] - 46], [mx, top], [b[0] - 22, b[1] - 46], b]);
      }
    }
    const pathG = F.g(ly.back);
    const hopPaths = hops.map((pts) => {
      const sp = F.spline(pts, 60);
      // the dotted route stops above the cup, so no dot shows inside it
      const end = pts[pts.length - 1], drawn = sp.pts.filter((q) => Math.hypot(q[0] - end[0], q[1] - end[1]) > D.arm + D.cw + 3);
      F.el('path', { d: F.polyD(drawn), fill: 'none', stroke: INK.type3, 'stroke-width': 2.4, 'stroke-dasharray': '0.1 8', 'stroke-linecap': 'round' }, pathG);
      return { sp, el: pathG.lastElementChild };
    });
    // where it goes next: an arrow from its body
    const [ax0, ay0] = add(tS1, T.edge(334, 10).slice(0, 2));
    const arrow = F.arrow(ly.back, [[ax0, ay0], [ax0 + (C ? 44 : 72), ay0 - (C ? 30 : 46)]], { color: INK.type3, w: 1.6, head: 8 });

    // ---- labels
    const labsS = buildLabels(ly.labs, {
      G, S, C, T, M2, tS1, tDock, tLift, cells, holdC, dHold, plusAt, minusAt, fP, fPw, headE, lenP, pdl1, live, dead, rest, site, spill, cup,
      yStem: add(tLift, yPinC.at.stem),
    });

    E = {
      ...out, G, S, C, cam, tG, tS1, tDock, tAppr, tLift, cells, rowW, cWrap: [cWrap, holdF], liveW, deadW, nbW, pinsC, ringG, minusG, pathG, hopPaths, arrow,
      pdArm, fP, pdl1W, lC0, slide, upper, yC, grs, grTo, domes, spill, labsS, tip, rimLocal,
    };
    // the cancer cell must be off the plate in step 1: where it is not, it slides in from beyond the
    // plate's right edge as the camera follows the T cell
    E.cancerFrom = Math.max(0, L.x1 + 14 - (G.cx - G.rc - 3 * G.us));
    reset();
  }

  // ---------------------------------------------------------------- labels, per layout
  function buildLabels(p, q) {
    const { G, S, C, M2 } = q;
    const out = {};
    const lab = (o) => F.label(F.g(p), o).grp;
    const tx = (e) => F.tone(e).text;
    const n = G.side === 'narrow', z = G.z;
    const T2 = M2(q.tDock), TL = M2(q.tLift);
    const plus = M2(q.plusAt), minus = M2(q.minusAt), sq = M2(q.holdC.head);
    const rim = M2(q.holdC.rim);
    const hb = M2(add(q.holdC.rim, [-(S.D.wo - 0.3 * (S.D.wo - S.D.wf)) + 1, S.D.top * 0.3]));   // the holder's left face
    const pdl1L = M2(add(q.pdl1.head, [S.rl * 0.95 + 1, S.rl * 0.3]));
    const pd1R = M2([q.fPw[0] + S.rp * 0.2, q.fPw[1] + q.lenP * 0.45]);
    const gran = M2(add(q.tDock, q.rest[4]));                                       // a right-hand granule at rest
    const dome = M2(add(q.tLift, [q.site[1][0], q.site[1][1] - 0.45 * S.dr]));      // the right-hand dome, once it has let go
    const domeL = M2(add(q.tLift, [q.site[0][0], q.site[0][1] - 0.45 * S.dr]));     // and the left-hand one
    const sqD = M2(add(add(q.holdC.head, q.dHold), [-S.D.sq * 0.5, 0]));
    if (C) {
      // ---- phone: names on top, the signs in the T cell's flanks, the outcome under the cell.
      // Step 1 shows the one cell it is touching, so no count: the plate has room for no other
      const cupL = add(q.cup.tips[1], q.tS1);
      const pd1S1 = [q.tS1[0] + q.fP[0] + S.rp + 1, q.tS1[1] + q.fP[1] + q.lenP];
      out.s1 = [
        lab({ x: 164, y: q.tS1[1] - G.rt * 1.2 - 40, name: 'Killer T cell', anchor: 'middle', fill: tx('cd8') }),
        lab({ x: 12, y: cupL[1] - 70, name: 'Loose fit', gloss: ['a self peptide', 'only half-fills', 'its receptor:', 'it moves on'], fill: INK.type, to: [cupL[0] - S.D.cw, cupL[1] - S.D.arm * 0.5] }),
        lab({ x: 318, y: pd1S1[1] + 30, name: 'PD-1', gloss: ['a brake on', 'the T cell'], anchor: 'end', fill: ROLE.ink.text, to: pd1S1 }),
        lab({ x: 164, y: G.ry + G.rh + 58, name: 'Healthy cell', gloss: ['displays only self peptides,', 'held by MHC class I'], anchor: 'middle', fill: tx('healthy') }),
      ];
      out.count = [];
      const yF = plus[1] - 84, rT = G.rt * 1.2;
      out.s2 = [
        lab({ x: 164, y: T2[1] - rT - 52, name: 'Killer T cell', gloss: ['its granules stay back'], anchor: 'middle', fill: tx('cd8'), to: gran }),
        lab({ x: 10, y: yF, name: 'Fits: +', gloss: ['an unfamiliar', 'peptide fills', 'the receptor'], fill: ROLE.go.text, to: [plus[0] - S.chip - 3, plus[1] - 2] }),
        lab({ x: 10, y: plus[1] + 36, name: 'MHC class I', gloss: ['holds it'], fill: ROLE.self.text, to: hb }),
        lab({ x: 318, y: yF, name: 'Brake: −', gloss: ['PD-L1 on the', 'cancer cell', 'binds PD-1'], anchor: 'end', fill: ROLE.brake.text, to: [minus[0] + S.chip * 0.72, minus[1] - S.chip * 0.72] }),
        lab({ x: 164, y: G.at[1] + G.rc + 50, name: 'Cancer cell', gloss: ['recognized, yet it survives'], anchor: 'middle', fill: tx('cancer') }),
      ];
      out.s3 = [
        // on the left, so its leader reaches the released granule past the nucleus
        lab({ x: 10, y: TL[1] - rT - 20, name: 'Killer T cell', gloss: ['released its', 'granules, let go'], fill: tx('cd8'), to: domeL }),
        lab({ x: 10, y: yF + 6, name: 'Its target', gloss: ['the unfamiliar', 'peptide it', 'recognized'], fill: ROLE.hot.text, to: [sqD[0] - S.D.sq * 0.4, sqD[1]] }),
        lab({ x: 318, y: yF, name: 'Brake off', gloss: ['an antibody', 'covers PD-1'], anchor: 'end', fill: ROLE.drug.text, to: M2(q.yStem) }),
        lab({ x: 164, y: G.at[1] + G.rc * 0.8 + 44, name: 'The cancer cell dies', gloss: ['killed by the T cell,', 'not by the antibody'], anchor: 'middle', fill: tx('cancer') }),
      ];
      return out;
    }
    // ---- desktop, mid and tablet: step 1 in the world's own coordinates
    const last = q.cells[q.cells.length - 1];
    const T1 = q.tS1;
    const rT = G.rt * 1.2;                                   // the activated T cell's outline is about 1.2 r
    const fitX = T1[0] + q.fP[0] + S.rp + (n ? 18 : 40);
    const fitTo = add(q.cup.tips[0], [T1[0] + S.D.cw * 0.9, T1[1] - S.D.arm * 0.35]);
    const pd1S1 = [T1[0] + q.fP[0] + S.rp + 1, T1[1] + q.fP[1] + q.lenP * 0.7];
    out.s1 = [
      lab({ x: T1[0] - rT - 26, y: T1[1] - rT * 0.95, name: 'Killer T cell', anchor: 'end', fill: tx('cd8'), to: add(T1, q.T.edge(222, 4).slice(0, 2)) }),
      lab(n
        ? { x: fitX, y: last.h.rim[1] + 34, name: 'Loose fit', gloss: ['a self peptide', 'only half-fills', 'its receptor:', 'it moves on'], fill: INK.type, to: fitTo }
        : { x: fitX, y: last.h.rim[1] + 40, name: 'Loose fit', gloss: ['a self peptide only half-fills', 'its receptor: it moves on'], fill: INK.type, to: fitTo }),
      lab({ x: fitX + (n ? 0 : 6), y: T1[1] + (n ? rT * 0.62 : -14), name: 'PD-1', gloss: [n ? 'the T cell’s brake' : 'a brake on the T cell'], fill: ROLE.ink.text, to: pd1S1 }),
      lab({ x: q.cells[1].x, y: G.ry + G.rh + 52, name: 'Healthy cells', gloss: ['display only self peptides,', 'held by MHC class I'], anchor: 'middle', fill: tx('healthy') }),
    ];
    out.count = [0, 1, 2, 3].map((k) => lab({ x: G.count[0], y: G.count[1], name: `Checked: ${k}`, gloss: ['recognized: 0'], fill: INK.type }));
    // ---- steps 2 and 3, through the camera: two label columns either side of the pair
    const rTz = rT * z;
    const xl = plus[0] - S.chip * z - (n ? 14 : 22);         // the left column's right edge
    const xr = minus[0] + S.chip * z + (n ? 16 : 26);        // the right column's left edge
    out.s2 = [
      lab({ x: xr, y: T2[1] - rTz * 0.95, name: 'Killer T cell', gloss: ['its granules stay back'], fill: tx('cd8'), to: gran }),
      lab({ x: xl, y: plus[1] + 5, name: 'Unfamiliar peptide', gloss: ['fills the receptor: +'], anchor: 'end', fill: ROLE.hot.text, to: [plus[0] - S.chip * z - 3, plus[1]] }),
      lab({ x: xl - (n ? 26 : 0), y: rim[1] + (n ? 40 : 54), name: 'MHC class I', gloss: ['holds it'], anchor: 'end', fill: ROLE.self.text, to: hb }),
      lab({ x: xr, y: minus[1] - S.chip * z - (n ? 34 : 40), name: 'PD-1', gloss: [n ? 'the T cell’s brake' : 'a brake on the T cell'], fill: ROLE.ink.text, to: pd1R }),
      lab({ x: xr, y: minus[1] + S.chip * z + (n ? 10 : 22), name: 'PD-L1 binds PD-1', gloss: ['the brake: −'], fill: ROLE.brake.text, to: pdl1L }),
      lab({ x: xl - (n ? 4 : 0), y: G.at[1] + G.rc * z * (n ? 0.78 : 0.62), name: 'Cancer cell', gloss: ['recognized, yet it survives'], anchor: 'end', fill: tx('cancer'), to: M2(q.live.edge(143, 3).slice(0, 2)) }),
    ];
    out.s3 = [
      lab({ x: xr, y: TL[1] - rTz * 0.55, name: 'Killer T cell', gloss: [n ? 'released its granules,' : 'released its granules, let go', ...(n ? ['let go'] : [])], fill: tx('cd8'), to: dome }),
      lab({ x: xr, y: M2(q.yStem)[1] + (n ? 40 : 46), name: n ? 'Antibody on PD-1' : 'Antibody covers PD-1', gloss: ['PD-L1 cannot bind:', 'the brake is off'], fill: ROLE.drug.text, to: M2(q.yStem) }),
      lab({ x: xl, y: sqD[1] + 5, name: 'Unfamiliar peptide', gloss: ['what it recognized'], anchor: 'end', fill: ROLE.hot.text, to: [sqD[0] - S.D.sq * z * 0.6, sqD[1]] }),
      lab({ x: xl - (n ? 4 : 0), y: G.at[1] + G.rc * z * (n ? 0.62 : 0.46), name: 'The cancer cell dies', gloss: ['killed by the T cell,', 'not by the antibody'], anchor: 'end', fill: tx('cancer'), to: M2(q.dead.edge(150, 3).slice(0, 2)) }),
    ];
    return out;
  }

  // ---------------------------------------------------------------- the state before step 1
  function reset() {
    if (!E) return;
    set(E.cam, { x: 0, y: 0, scale: 1, svgOrigin: '0 0' });
    const first = E.hopPaths[0].sp.pts[0];
    set(E.tG, { x: first[0] + E.S.D0, y: first[1] - E.rimLocal });
    E.cells.forEach((c) => show(c.w, 1));
    set(E.cWrap, { x: E.cancerFrom });
    show([E.liveW, E.nbW], 1);
    show(E.cWrap, 0);                 // off the plate until the camera reaches it: nothing there to name
    show(E.deadW, 0);
    for (const q of E.pinsC) { set(q.w, { x: 0, y: 0 }); show(q.w, 1); }
    // the contact PD-L1 further out on the membrane, where it waits until step 2's brake
    set(E.pdl1W, { x: E.slide.x[0], y: E.slide.y[0], rotation: E.slide.rotation[0], svgOrigin: `${E.lC0[0]} ${E.lC0[1]}` });
    show(E.hopPaths.map((hp) => hp.el), 0);
    show(E.arrow, 0);
    show([E.ringG, E.minusG], 0);
    // the contact PD-1 upright
    set(E.pdArm, { rotation: 0, svgOrigin: `${E.fP[0]} ${E.fP[1]}` });
    show([E.yC, ...E.upper.map((q) => q.yw)], 0);
    E.grs.forEach((g) => { set(g, { x: 0, y: 0 }); show(g, 1); });
    show(E.domes, 0);
    for (const s of E.spill) { show(s.g, 0); s.dots.forEach((d) => set(d.c, { x: 0, y: 0, scale: 1 })); }
    show([...E.labsS.s1, ...E.labsS.s2, ...E.labsS.s3, ...E.labsS.count], 0);
    show(E.labsS.count[0], 1);
    show(E.tagA, 1);
    show(E.tagB, 0);
  }

  // ---------------------------------------------------------------- the steps
  const MV = F.EASE.move;
  const along = (tl, sp, at, dur) => {
    const pts = sp.pts;
    tl.to(E.tG, { keyframes: { x: pts.map((q) => q[0] + E.S.D0), y: pts.map((q) => q[1] - E.rimLocal), easeEach: 'none' }, duration: dur, ease: 'sine.inOut' }, at);
  };
  const tTo = (tl, pt, at, dur = 0.9, ease = MV) => tl.to(E.tG, { x: pt[0], y: pt[1], duration: dur, ease }, at);

  function enterStep(tl, i) {
    if (!E) return;
    const L = E.labsS, G = E.G;
    switch (i) {
      case 0: { // the patrol: check each cell, find only self, move on
        let t = 0.2;
        E.hopPaths.forEach((hp, k) => {
          const dur = k === 0 ? 1.3 : 1.5;
          along(tl, hp.sp, t, dur);
          F.fade(tl, hp.el, 1, t + dur * 0.3, dur * 0.6);
          t += dur;
          // it touches: the count goes up (the phone has no count)
          if (L.count.length) {
            // one count leaves before the next arrives, so the two never show at once
            F.fade(tl, L.count[k], 0, t, 0.12);
            F.fade(tl, L.count[k + 1], 1, t + 0.12, 0.13);
          }
          t += 0.45;
        });
        F.fade(tl, E.arrow, 1, t - 0.2, 0.4);
        F.fade(tl, L.s1, 1, t - 0.1, 0.5);
        break;
      }
      case 1: { // the camera follows it to the next cell, a cancer cell: recognition, then the brake
        F.fade(tl, [...L.s1, ...L.count.slice(3), E.arrow], 0, 0, 0.3);
        F.fade(tl, E.hopPaths.map((hp) => hp.el), 0, 0.1, 0.4);
        tTo(tl, [E.tS1[0], E.tS1[1] - G.rt * 0.5], 0.15, 0.5, 'sine.inOut');
        // the camera moves in and along; the cells it has passed leave, the one it has just checked stays
        // beside the cancer cell as context
        const cx = G.at[0] - G.z * G.cx, cy = G.at[1] - G.z * G.cy;
        tl.to(E.cam, { x: cx, y: cy, scale: G.z, svgOrigin: '0 0', duration: 1.7, ease: MV }, 0.45);
        E.cells.forEach((c, k) => F.fade(tl, c.w, k === E.cells.length - 1 ? 0.42 : 0, 0.6, 0.9));
        F.fade(tl, E.cWrap, 1, 0.45, 0.3);
        tl.to(E.cWrap, { x: 0, duration: 1.7, ease: MV }, 0.45);
        F.fade(tl, E.nbW, 0.42, 0.6, 0.9);
        tTo(tl, E.tAppr, 0.55, 1.55);
        // it docks: the square fills the cup; the ring and "+"
        tTo(tl, E.tDock, 2.2, 0.6, 'sine.out');
        F.fade(tl, E.ringG, 1, 2.75, 0.4);
        F.fade(tl, [L.s2[1], L.s2[2]], 1, 2.9, 0.45);
        // PD-L1 slides along the membrane until it meets PD-1 face to face: the brake, "−"
        tl.to(E.pdl1W, { keyframes: { ...E.slide, easeEach: 'none' }, duration: 0.8, ease: MV }, 3.2);
        F.fade(tl, E.minusG, 1, 3.95, 0.35);
        F.fade(tl, [L.s2[3], L.s2[4]], 1, 4.1, 0.45);
        F.fade(tl, [L.s2[0], L.s2[5]], 1, 4.4, 0.45);
        break;
      }
      case 2: { // an antibody covers PD-1; the granules release at the contact; the cell dies; the T cell lets go
        F.fade(tl, L.s2, 0, 0, 0.3);
        F.fade(tl, E.tagB, 1, 0.1, 0.35);
        F.fade(tl, E.tagA, 0, 0.25, 0.3);
        // antibodies arrive from the upper right onto the free PD-1
        const off = { x: G.rt * 0.7, y: -G.rt * 0.7 };
        E.upper.forEach((q, k) => {
          tl.fromTo(q.yw, { x: off.x, y: off.y }, { x: 0, y: 0, duration: 0.8, ease: MV }, 0.3 + k * 0.15);
          F.fade(tl, q.yw, 1, 0.3 + k * 0.15, 0.4);
        });
        // the contact PD-1 lets go of PD-L1 and leans away; the antibody covers it; "−" is gone
        tl.to(E.pdArm, { rotation: E.S.lean - 90, svgOrigin: `${E.fP[0]} ${E.fP[1]}`, duration: 0.7, ease: MV }, 1.2);
        F.fade(tl, E.minusG, 0, 1.2, 0.4);
        tl.fromTo(E.yC, { x: off.x, y: off.y }, { x: 0, y: 0, duration: 0.8, ease: MV }, 1.5);
        F.fade(tl, E.yC, 1, 1.5, 0.4);
        // the granules move to the contact: two dock there, four behind them
        E.grs.forEach((g, k) => tl.to(g, { x: E.grTo[k][0], y: E.grTo[k][1], duration: 0.8, ease: MV }, 2.3 + k * 0.05));
        F.fade(tl, [E.grs[2], E.grs[5]], 0, 3.05, 0.25);
        F.fade(tl, E.domes, 1, 3.0, 0.25);
        // they release their contents into the gap, toward the cancer cell
        E.spill.forEach((s, k) => {
          F.fade(tl, s.g, 1, 3.3 + k * 0.08, 0.2);
          s.dots.forEach((d, j) => tl.fromTo(d.c, { x: d.from[0], y: d.from[1], scale: 0.4, svgOrigin: `${d.c.getAttribute('cx')} ${d.c.getAttribute('cy')}` }, { x: 0, y: 0, scale: 1, duration: 0.55 + j * 0.12, ease: 'sine.out' }, 3.3 + k * 0.08));
        });
        // the cancer cell dies by apoptosis
        F.fade(tl, E.deadW, 1, 3.95, 0.7);
        F.fade(tl, E.liveW, 0, 4.25, 0.6);
        E.pinsC.forEach((q) => {
          tl.to(q.w, { x: q.d[0], y: q.d[1], duration: 0.8, ease: MV }, 3.95);
          tl.to(q.w, { autoAlpha: q.o ?? 0.5, duration: 0.6, ease: F.EASE.fade }, 4.05);
        });
        // the T cell lets go, intact; the "+" ends with the contact
        tTo(tl, E.tLift, 4.75, 0.8);
        F.fade(tl, E.ringG, 0, 4.75, 0.35);
        F.fade(tl, L.s3, 1, 5.35, 0.5);
        break;
      }
      default: break;
    }
  }

  // ---------------------------------------------------------------- stage and stepper
  const st = await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'Self, altered self and immunotherapy' },
    draw: (root, L) => draw(root, L),
    onLayout: () => { names.hide(); stepper?.rebuild(); names.sync(); },
  });
  void st;

  stepper = ctx.ui.stepper({
    steps: Array.from({ length: 3 }, (_, i) => ({ enter: (tl) => enterStep(tl, i) })),
    reset,
    defaults: { duration: 0.9, ease: MV },
    onChange() {
      names.hide();
      names.syncAfter(stepper);
    },
  });

  return {
    destroy() { names.hide(); },
  };
}
