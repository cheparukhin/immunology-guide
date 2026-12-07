// home-hero (Focus): the cover of the guide, the plate behind and beside the title on the home page.
//
// A tissue at night, flat: the guide's one deep plate. Sand body cells recede in three planes (the
// near cells, one mid cell with a T cell of its own, one far cell cut by a corner); each near or mid
// cell displays its own fragments on MHC class I holders: small round beads. Killer T cells check them
// by contact, pressing a square cup (the T-cell receptor) on each bead; a cup closes only on a fragment
// that fits it, so on a bead it stops on the crown with its arms pushed wide open, nearly flat, far
// from the holder, and the T cell moves on. One plum cancer cell, the subject, a step lighter than the
// quieted sand cells, displays mostly its own round beads and three square, unfamiliar fragments:
// there a cup closes all the way down onto the holder, and the recognition ring (cream, heavy: the T
// cell's own line vanishes on this ground) marks the contact. Then the killer flattens on its target,
// its granules gather at the contact and two fuse with the membrane, releasing their contents as a
// few dots that cross the gap inside the ring; it lets go whole, with four granules of six, and the
// cancer cell shrinks, blebs and breaks into membrane-wrapped remains while the patrol goes on. Only
// the T cells and the cancer cell change. The three cells are named in the name weight, the two
// fragments a step lighter.
//
// Five moments, in order (the states file reaches each one by name):
//   0 patrol-hunter-approaches  1 still-recognition (the key picture, the share card)
//   2 recognition-ring  3 kill-apoptosis  4 clearance-fade
// Motion (FIGURE-AUDIT §4 F, the cover's one exception): when the cover first comes into view it plays
// once from 0 to 1 (3 s). Play (the button, or a tap on the plate) runs 1 to 4 (10 s); the button
// pauses it, and at the end reads Replay, which runs 0 to 4. Reduced motion shows the still, and each
// press cuts to the next moment. Nothing runs off-screen.
//
// The picture is a function of one number, the story's time t (0..4): render(t) poses every part, so a
// still, a cut and a frame of the play are the same drawing.
//
// Parts drawn here that the kit lacks (kit requests): the deep ground and its planes (toward, inkOn),
// the dock of a square cup on a holder (dock, holder, the receptor), a killer T cell that can be posed
// frame by frame (tRig), and a play timeline. Copied unchanged from built figures, each marked with its
// source: ch04-hero's body cell, ch08-hero's cancer cell, ch05-kill's docked killer.
import * as F from '../focus/index.js';

const { HERO, refine, lift } = F;
const D2R = Math.PI / 180;
const fx = (v) => Math.round(v * 100) / 100;
const lerp = (a, b, k) => a + (b - a) * k;
const angDiffDeg = (a, b) => ((((a - b) % 360) + 540) % 360) - 180;
const lerpAng = (a, b, k) => a + angDiffDeg(b, a) * k;

const LAYOUTS = {
  desktop: { w: 1152, h: 680, from: 940, max: 1.2 },
  tablet: { w: 600, h: 760, max: 1.25 },
  compact: { w: 328, h: 760, max: 1.5 },
};
const STATES = ['patrol-hunter-approaches', 'still-recognition', 'recognition-ring', 'kill-apoptosis', 'clearance-fade'];
const SEG = [3, 3.3, 3.3, 3.4];          // seconds from each moment to the next
const SAY = [
  'A killer T cell crawls on to the next cell it will touch, a cancer cell; another presses on a healthy cell’s own fragment and cannot close on it.',
  'The T cell’s receptor has closed on an unfamiliar fragment displayed by the cancer cell.',
  'The T cell presses flat on the cancer cell and releases the contents of its granules into the gap at the contact.',
  'The T cell lets go unharmed. The cancer cell shrinks and dies by apoptosis.',
  'The cancer cell has broken into remains. The T cell checks the next cell and moves on.',
];

// ================================================================== the ground and its planes
const night = F.HERO.ground.deep;   // the T cell ink's hue at OKLab lightness 0.275 (home.css paints the plate in it before mount)
/** every ink in node moved t of the way to the ground (OKLab): a plane of depth, tone on tone at t near 1 */
function toward(node, ground, t, { keep = 0, hue = 1, skip = null } = {}) {
  const hex = /^#[0-9a-f]{6}$/i, G = F.oklab(ground);
  for (const n of node.querySelectorAll('[fill], [stroke]')) {
    if (n.closest('clipPath') || (skip && n.closest(skip))) continue;
    for (const k of ['fill', 'stroke']) {
      const v = n.getAttribute(k);
      if (!v || !hex.test(v)) continue;
      const c = F.oklab(v), tt = Math.max(0, t - keep * Math.abs(c[0] - G[0]));
      n.setAttribute(k, F.fromOklab([c[0] + (G[0] - c[0]) * tt, c[1] + (G[1] - c[1]) * tt * hue, c[2] + (G[2] - c[2]) * tt * hue]));
    }
  }
  return node;
}
/** a colour made legible on the deep ground: lifted in lightness until it reaches `min` contrast */
function inkOn(hex, ground, min = 7) {
  let [L, a, b] = F.oklab(hex);
  for (let i = 0; i < 80; i++) { const c = F.fromOklab([L, a, b]); if (F.contrast(c, ground) >= min) return c; L += 0.01; }
  return F.fromOklab([L, a, b]);
}
// names: light tints at 7:1 on the ground; the healthy cell's a sand, not near-white, so that it does not
// outshine the names of the event
const NAME_INK = (entity) => inkOn(entity === 'healthy' ? F.tone('healthy').nuc : F.mix(entity === 'virus' ? F.ROLE.virus.lit : F.tone(entity).lit, F.INK.white, 0.25), night, 7);
const LEAD_INK = F.mix(F.INK.frame, night, 0.12);
const RING_INK = F.INK.paper;
const SPILL = F.mix(F.ROLE.pay.lit, F.INK.white, 0.42);       // granule contents, on the deep gap
const STALK = F.tone('cd8').lit;                               // the receptor's stalk (the ink stalk vanishes on this ground)

// the fragments: the cell's own a small clean sand bead (the healthy cell's own hue), the unfamiliar one a
// vermilion square
const sandAt = (L, k) => { const [, a, b] = F.oklab(F.tone('healthy').nuc); return F.fromOklab([L, a * k, b * k]); };
const OWN = { lit: sandAt(0.8, 1.25), sh: sandAt(0.74, 1.3), line: F.mix(F.ROLE.self.line, F.tone('healthy').nuc, 0.3) };
// what is not the event steps back: the near healthy cells' bodies and the T cells checking them
const QUIET = { cell: 0.18, t: 0.18 };
const OTHER = { lit: F.ROLE.hot.lit, sh: F.ROLE.hot.sh, line: F.ROLE.hot.line };
// the dying cell's condensed chromatin in a deep plum, not near-black
const PLUM_COND = { lit: F.tone('cancer').nuc, sh: F.tone('cancer').nucSh };

// ================================================================== copied parts
// ---- from ch04-hero.js (unchanged): fuller, outline, edgeOf, bodyCell
/** a tone in its own hue with more colour in it, dL lighter: the body cell's nucleus, so that it is not a grey disc */
const fuller = (hex, k = 1.9, dL = -0.03) => { const [L, a, b] = F.oklab(hex); return F.fromOklab([L + dL, a * k, b * k]); };
/** a body cell's outline as a radial function: an oval leaning along s.tilt, with low lobes */
const outline = (r, s) => (t) => r * (1 + s.e * Math.cos(2 * (t - s.tilt * D2R))) * s.lobes.reduce((m, [k, a, p]) => m * (1 + a * Math.sin(k * t + p)), 1);
/** edge(deg, out) on a radial outline: the point out px outside the membrane at screen angle deg, and the normal there */
function edgeOf(cx, cy, R) {
  return (deg, out = 0) => {
    const t = deg * D2R, r = R(t), e = 1e-3, dr = (R(t + e) - R(t - e)) / (2 * e);
    const tx = dr * Math.cos(t) - r * Math.sin(t), ty = dr * Math.sin(t) + r * Math.cos(t);
    const m = Math.hypot(tx, ty) || 1, nx = ty / m, ny = -tx / m;
    return [cx + r * Math.cos(t) + nx * out, cy + r * Math.sin(t) + ny * out, Math.atan2(ny, nx) / D2R];
  };
}
/**
 * a body cell in the hero's dress: its outline as one fine contour, its nucleus off-centre in its own
 * hue with more colour, no nucleolus; buff (given more of its own colour, lift) unless it is scenery
 */
function bodyCell(p, { x, y, r, shape, nuc: [nu, nv, nk, nt], lw, buff = false }) {
  const t = F.tone('healthy'), R = outline(r, shape);
  const grp = F.g(p, { class: 'fk-healthy' });
  F.cellBody(grp, F.blobD(x, y, R, { n: 144 }), t, { size: 2 * r, lw });
  if (buff) lift({ grp }, -0.015, 1.8);
  const nr = r * 0.3 * nk, NR = (q) => nr * (1 + 0.09 * Math.cos(2 * (q - nt * D2R))) * (1 + 0.025 * Math.sin(3 * q + 1));
  F.solid(grp, F.blobD(x + nu * r, y + nv * r, NR, { n: 72 }), { lit: fuller(t.nuc), sh: fuller(t.nucSh) }, { size: 2 * nr, line: F.mix(t.line, t.nuc, 0.4), lw: 1 });
  return { grp, x, y, r, edge: edgeOf(x, y, R) };
}

// ---- from ch08-hero.js (unchanged): cancer
/** a cancer cell: one fine contour, its nucleus at `nuc` (× r) from the centre, off it */
function cancer(p, x, y, r, seed, nuc) {
  const cell = F.cancerCell(p, { x, y, r, seed, emph: 'subject' });
  const [nx, ny] = cell.at.nucleus;
  return refine(cell, { lw: HERO.line(r), nucleus: { at: [nuc[0] - (nx - x) / cell.r, nuc[1] - (ny - y) / cell.r], k: 0.86 } });
}

// ---- from ch05-kill.js (unchanged): softMin, angDiff, rayToCell, dockedKiller (GAP: its default cleft)
const GAP = 16;
const softMin = (a, b, k = 4) => (b === Infinity ? a : -k * Math.log(Math.exp(-a / k) + Math.exp(-b / k)));
const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
/** distance along the ray from (x, y) at angle a (rad) to the outline of cell `on`, or Infinity */
function rayToCell(x, y, a, on, max) {
  const inside = (d) => {
    const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
    const deg = Math.atan2(py - on.y, px - on.x) / D2R;
    const [ex, ey] = on.edge(deg);
    return Math.hypot(px - on.x, py - on.y) < Math.hypot(ex - on.x, ey - on.y);
  };
  let lo = null;
  for (let d = 0; d <= max; d += max / 40) if (inside(d)) { lo = d; break; }
  if (lo === null) return Infinity;
  let a0 = Math.max(0, lo - max / 40), a1 = lo;
  for (let i = 0; i < 18; i++) { const m = (a0 + a1) / 2; if (inside(m)) a1 = m; else a0 = m; }
  return a1;
}
/**
 * dockedKiller(p, { x, y, r, on, pol, gap, emph }): an activated killer T cell pressed flat against
 * the cell `on` (a kit cell with x, y, edge): its outline follows the target's surface `gap` px away,
 * so the contact is a broad, flattened face (the seal); its nucleus sits behind, away from the target.
 * pol: the direction (deg) from the killer's centre toward the target. Kit request: tCell({ state:
 * 'docked', on }). → { grp, x, y, r, edge(deg), face: [left, right] (the flattened face's ends) }
 */
function dockedKiller(p, { x, y, r, on, pol, gap = GAP, emph = 'subject' }) {
  const t = F.tone('cd8', emph), grp = F.g(p, { class: 'fk-killer-t fk-t-docked' });
  const P = pol * D2R;
  // spread sideways along the target and pressed flat against it: wide across the contact, short along it
  const base = (a) => { const d = angDiff(a, P); return r * (1.12 + 0.42 * Math.sin(d) ** 2) * (1 + 0.06 * Math.cos(d)) + r * 0.12 * Math.exp(-Math.pow(angDiff(a, P + Math.PI) / 0.5, 2)); };
  const n = 120, sample = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * Math.PI, b = base(a), s = rayToCell(x, y, a, on, b * 1.5);
    sample.push({ a, b, s: s === Infinity ? Infinity : s - gap });
  }
  const R = (a) => {
    const i = Math.round((((a / (2 * Math.PI)) % 1) + 1) % 1 * n) % n;
    return softMin(sample[i].b, sample[i].s);
  };
  F.cellBody(grp, F.blobD(x, y, R, { n }), t, { size: 2.4 * r, lw: r >= 22 ? 3.4 : Math.max(1.6, r * 0.15) });
  const nc = [x - Math.cos(P) * r * 0.42, y - Math.sin(P) * r * 0.42];
  F.solid(grp, F.circleD(nc[0], nc[1], r * 0.52), { lit: t.nuc, sh: t.nucSh }, { size: r });
  // the flattened face: the run of angles where the target's surface, not the round body, bounds it
  const flat = sample.filter((q) => q.s < q.b - 1).map((q) => angDiff(q.a, P));
  const lo = Math.min(...flat), hi = Math.max(...flat);
  const end = (da) => { const a = P + da, rr = R(a); return [x + Math.cos(a) * rr, y + Math.sin(a) * rr]; };
  const edge = (deg) => { const a = deg * D2R, rr = R(a); return [x + Math.cos(a) * rr, y + Math.sin(a) * rr, deg]; };
  return { grp, x, y, r, edge, face: [end(lo), end(hi)], faceDist: R(P), at: { nucleus: nc } };
}

// ================================================================== the dock (local: kit request)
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

/** an MHC class I holder at the membrane point (x, y), facing ang, holding a round bead ('r') or a square ('s') → { grp, head } */
function holder(p, { x, y, ang, D, kind = 'r' }) {
  const grp = F.g(p, { class: 'hh-holder' }), n = [Math.cos(ang * D2R), Math.sin(ang * D2R)], tg = [-n[1], n[0]];
  const pt = (u, w) => [x + n[0] * u + tg[0] * w, y + n[1] * u + tg[1] * w];
  const { wf, wo, wi, top, floor, lw } = D;
  const block = [pt(-0.6, -wf), pt(top, -wo), pt(top, -wi), pt(floor, -wi), pt(floor, wi), pt(top, wi), pt(top, wo), pt(-0.6, wf)];
  F.solid(grp, F.polyD(block, true), 'self', { size: 2 * wo, line: true, lw });
  let head;
  if (kind === 's') {
    head = pt(D.headS, 0);
    const c = [pt(D.headS - D.sq, -D.sq), pt(D.headS - D.sq, D.sq), pt(D.headS + D.sq, D.sq), pt(D.headS + D.sq, -D.sq)];
    F.solid(grp, F.polyD(c, true), OTHER, { size: 2 * D.sq, e: Math.max(1, D.u * 0.2), line: true, lw });
  } else {
    head = pt(D.headR, 0);
    F.solid(grp, F.circleD(head[0], head[1], D.rb), OWN, { size: 2 * D.rb, e: Math.max(1, D.u * 0.2), line: true, lw });
  }
  return { grp, head, kind, ang };
}

// ================================================================== a killer T cell, posed frame by frame (local: kit request)
/**
 * tRig(p, { r, D, tLen, rec }) draws an activated killer T cell once and returns set(pose), which
 * moves and reshapes it in place (the kit's grammar: cellBody, solid; the light stays upper left):
 *   x, y, pol   its centre and the way it faces (deg: its front, or the cell it presses on)
 *   dk          0 crawling (receptors spread round it), 1 docked (one receptor along pol, full size)
 *   close       the docked receptor's cup: 0 open (on a bead, or crawling), 1 closed over a square
 *   flat, Rf    0 round (the kit's crawling outline), 1 the outline Rf (pressed flat on a target)
 *   g           its granules: 0 clustered behind the nucleus (not aimed at anything), 1 gathered at the face
 *   fuse, gone  two granules fused with the membrane as domes open to the gap, their contents dots
 *               crossing it; then gone (six granules became four)
 *   len         the docked receptor's stalk, × tLen
 * Its outline is the kit's killerT({ state: 'activated' }) outline, read from the kit once.
 */
function tRig(p, { r, D, tLen, rec = true }) {
  const t = F.tone('cd8'), grp = F.g(p, { class: 'hh-killer fk-killer-t' });
  const probe = F.killerT(F.g(null), { x: 0, y: 0, r, state: 'activated', polarity: 0, seed: 2, granules: false });
  const N = 120, R0 = Array.from({ length: N }, (_, i) => { const [ex, ey] = probe.edge((i / N) * 360, 0); return Math.hypot(ex, ey); });
  const Rc = (a) => { const f = ((((a / (2 * Math.PI)) % 1) + 1) % 1) * N, i = Math.floor(f) % N, k = f - Math.floor(f); return lerp(R0[i], R0[(i + 1) % N], k); };
  const body = F.cellBody(grp, F.circleD(0, 0, r), t, { size: 2.4 * r, lw: HERO.line(r) });
  const nuc = F.solid(grp, F.circleD(0, 0, r * 0.56), { lit: t.nuc, sh: t.nucSh }, { size: r });
  const gr = Math.max(1.6, r * 0.1), withG = r >= 20;
  const grans = withG ? Array.from({ length: 6 }, () => F.solid(grp, F.circleD(0, 0, gr), 'pay', { size: 2 * gr, e: Math.max(1, gr * 0.34) })) : [];
  // the two that fuse: domes on the membrane, and their contents released into the gap: three dots
  // each, in the granules' own hue, that start at the dome, swell on the way to the target and stop a
  // dot's width short of its membrane (FIGURE-AUDIT §6, dots that travel)
  const dr = gr * 1.45, domes = [], spill = [];
  const spillR = [0.44, 0.58, 0.72].map((k) => Math.max(1.3, gr * k));
  let gapLen = 0;
  if (withG) for (let s = 0; s < 2; s++) {
    const sp = F.g(grp);
    const dots = spillR.map((r) => F.el('circle', { cx: 0, cy: 0, r: fx(r), fill: SPILL }, sp));
    spill.push({ g: sp, dots });
    const dg = F.g(grp);
    const dm = F.solid(dg, `M${-dr},0A${dr},${dr} 0 0 1 ${dr},0Z`, 'pay', { size: dr, e: Math.max(1.2, dr * 0.12) });
    domes.push({ g: dg, solid: dm });
  }
  const tcr = rec ? [0, 1, 2].map(() => {
    const g = F.g(grp, { class: 'hh-tcr' });
    const line = F.el('line', { stroke: STALK, 'stroke-width': fx(Math.max(1.4, D.u * 0.3)), 'stroke-linecap': 'butt' }, g);
    const cup = F.el('path', { fill: 'none', stroke: F.ROLE.gold.lit, 'stroke-width': fx(D.cw), 'stroke-linejoin': 'miter', 'stroke-linecap': 'butt' }, g);
    return { g, line, cup };
  }) : [];
  // granule spots in the cell's own frame, [along pol, across] × r: behind the nucleus (the uropod) and at the face
  const REAR = [[-1.0, -0.27], [-1.03, 0.0], [-0.99, 0.27], [-1.22, -0.13], [-1.22, 0.14], [-0.9, 0.44]];
  const FREE = [-34, 108, 236], DOCKED = [0, 112, 238], FLATSIDE = [118, 242];
  let Rf = null;

  function outlineAt(pose) {
    const P = pose.pol * D2R, f = Rf ? pose.flat : 0;
    return (a) => (f > 0 ? lerp(Rc(a - P), Rf(a), f) : Rc(a - P));
  }
  function edgeAt(R, deg, out = 0) {
    const a = deg * D2R, rr = R(a), e = 1e-3, d = (R(a + e) - R(a - e)) / (2 * e);
    const tx = d * Math.cos(a) - rr * Math.sin(a), ty = d * Math.sin(a) + rr * Math.cos(a);
    const m = Math.hypot(tx, ty) || 1, nx = ty / m, ny = -tx / m;
    return [rr * Math.cos(a) + nx * out, rr * Math.sin(a) + ny * out, Math.atan2(ny, nx) / D2R];
  }
  // the cup: its base across the stalk's end, its arms leaning out by `open` degrees (0: closed, parallel)
  function cup(rc, x, y, ang, len, k, open) {
    const [x2, y2] = F.polar(x, y, len, ang), half = D.half * k, arm = D.arm * k;
    const a1 = F.polar(x2, y2, half, ang - 90), a2 = F.polar(x2, y2, half, ang + 90);
    const c1 = F.polar(a1[0], a1[1], arm, ang - open), c2 = F.polar(a2[0], a2[1], arm, ang + open);
    rc.line.setAttribute('x1', fx(x)); rc.line.setAttribute('y1', fx(y)); rc.line.setAttribute('x2', fx(x2)); rc.line.setAttribute('y2', fx(y2));
    rc.line.setAttribute('stroke-width', fx(Math.max(1.4, D.u * 0.3 * k)));
    rc.cup.setAttribute('d', F.polyD([c1, a1, a2, c2]));
    rc.cup.setAttribute('stroke-width', fx(Math.max(1.5, D.cw * k)));
  }
  function set(pose) {
    const { x, y, pol } = pose, dk = pose.dk ?? 0, f = Rf ? pose.flat ?? 0 : 0;
    grp.setAttribute('transform', `translate(${fx(x)} ${fx(y)})`);
    const R = outlineAt({ pol, flat: f });
    body.set(F.blobD(0, 0, R, { n: N }));
    const P = pol * D2R, cs = Math.cos(P), sn = Math.sin(P);
    const loc = (u, w) => [cs * u - sn * w, sn * u + cs * w];
    const [ncx, ncy] = loc(-r * lerp(0.32, 0.42, f), 0);
    nuc.set(F.circleD(ncx, ncy, r * lerp(0.56, 0.52, f)));
    if (withG) {
      const face = R(P), g = pose.g ?? 0, fuse = pose.fuse ?? 0, gone = pose.gone ?? 0;
      // at the face: four waiting behind it, two at the membrane on either side of the docked receptor
      const off = D.half + D.cw / 2 + dr * 0.92;
      const FRONT = [[face - 3.6 * gr, -1.25 * gr], [face - 3.6 * gr, 1.25 * gr], [face - 5.8 * gr, -0.2 * gr], [face - 5.6 * gr, 2.3 * gr], [face - gr * 1.1, -off], [face - gr * 1.1, off]];
      grans.forEach((sd, i) => {
        const [ru, rw] = REAR[i], [fu, fw] = FRONT[i];
        const [gx, gy] = loc(lerp(ru * r, fu, g), lerp(rw * r, fw, g));
        sd.set(F.circleD(gx, gy, gr));
        F.setAlpha(sd.grp, i >= 4 ? Math.max(0, 1 - fuse) * (1 - gone) : 1);
      });
      for (let s = 0; s < 2; s++) {
        const w = (s ? 1 : -1) * off, [bx, by] = loc(face - 0.4, w);
        domes[s].g.setAttribute('transform', `translate(${fx(bx)} ${fx(by)}) rotate(${fx(pol - 90)})`);
        F.setAlpha(domes[s].g, fuse * (1 - gone));
        // contents: the dots in a row from the dome toward the target, leaning a little away from the
        // receptor; the first clear of the dome, the last a dot's width short of the target's membrane
        const sg = s ? 1 : -1, lean = Math.tan(13 * D2R) * sg, go = lerp(0.45, 1, F.smooth(fuse));
        const d0 = dr + spillR[0] + 0.8, d2 = Math.max(d0 + 2, gapLen - 3 * spillR[2]);
        spill[s].dots.forEach((c, j) => {
          const d = lerp(d0, d2, j / 2) * go;
          const [cx, cy] = loc(face - 0.4 + d, w + lean * d);
          c.setAttribute('cx', fx(cx)); c.setAttribute('cy', fx(cy));
        });
        F.setAlpha(spill[s].g, F.smooth(F.clamp((fuse - 0.15) / 0.6, 0, 1)) * (1 - gone));
      }
    }
    if (rec) {
      const len0 = tLen * (pose.len ?? 1);
      tcr.forEach((rc, i) => {
        const o = f > 0.001 && i ? lerp(lerp(FREE[i], DOCKED[i], dk), FLATSIDE[i - 1], f) : lerp(FREE[i], DOCKED[i], dk);
        const [qx, qy, qn] = edgeAt(R, pol + o, -0.6);
        if (i === 0) {
          const ang = lerpAng(qn, pol, dk), k = lerp(0.74, 1, dk), len = lerp(tLen * 0.8, len0, dk);
          cup(rc, qx, qy, ang, len, k, lerp(D.open, D.openOff, dk) * (1 - (pose.close ?? 0)));
        } else cup(rc, qx, qy, qn, tLen * lerp(0.8, 1.2, f), 0.74, D.open);
      });
    }
  }
  return {
    grp, r, set,
    /**
     * the outline pressed on a target `gap` px away: sampled from ch05-kill's dockedKiller, posed at
     * (x, y). It is given the target's outline grown by the dock's height and its own cleft (GAP), so
     * every ray from the killer finds the surface within its reach.
     */
    flatten(on, x, y, pol, gap) {
      const proxy = { x: on.x, y: on.y, edge: (deg) => on.edge(deg, gap - GAP) };
      const k = dockedKiller(F.g(null), { x, y, r, on: proxy, pol, gap: GAP });
      const S = Array.from({ length: N }, (_, i) => { const [ex, ey] = k.edge((i / N) * 360); return Math.hypot(ex - x, ey - y); });
      Rf = (a) => { const f = ((((a / (2 * Math.PI)) % 1) + 1) % 1) * N, i = Math.floor(f) % N, q = f - Math.floor(f); return lerp(S[i], S[(i + 1) % N], q); };
      gapLen = gap;
      return Rf(pol * D2R);
    },
    /** the distance from its centre to its front, crawling */
    front: Rc(0),
  };
}

// ================================================================== composition per layout
// shapes: ch04-hero's FAR_CELL outlines and nuclei [u, v, size, tilt]
const SHAPES = [
  { e: 0.08, tilt: 20, lobes: [[3, 0.05, 2.6], [2, 0.03, 0.7], [5, 0.02, 1.3]] },
  { e: 0.1, tilt: -60, lobes: [[3, 0.045, 5.1], [4, 0.025, 3.3], [5, 0.015, 0.2]] },
  { e: 0.07, tilt: 75, lobes: [[3, 0.04, 1.8], [2, 0.04, 4.6], [5, 0.02, 2.8]] },
  { e: 0.07, tilt: -25, lobes: [[3, 0.035, 0.4], [2, 0.02, 2.2], [5, 0.012, 4.1]] },
];
const NUCS = [[-0.26, 0.2, 0.92, -30], [0.22, 0.18, 0.88, 40], [-0.14, -0.24, 0.9, 10], [0.24, -0.16, 0.86, -60]];
const PLANE_T = { mid: 0.44, far: 0.8 };       // how far a plane's inks move toward the ground

/*
 * Per layout:
 *   near, mid, far  each plane's dock unit u, T-cell radius rt and receptor stalk tLen
 *   C               the cancer cell; cPins its holders [deg, 's' square | 'r' round]; dock the one T1 closes on
 *   cells           body cells: [plane, x, y, r, shape, holder angles]
 *   T               each T cell's plane and its poses at the five moments (and between them, keys at
 *                   t), each { on, ang, mode: 'off' | 'fit' | 'flat' } against a cell, { at: [x, y], pol }
 *                   crawling, or { off, ang, back, side, pol } (let go: `back` × r from where it was
 *                   docked, then moved by `side` [dx, dy])
 *   names           where each name stands (see place())
 */
const GEO = {
  desktop: {
    near: { u: 10.5, rt: 40, tLen: 12 }, mid: { u: 6.4, rt: 24, tLen: 7 }, far: { u: 4, rt: 15, tLen: 4.5 },
    C: { x: 850, y: 372, r: 100, seed: 5, nuc: [0.2, 0.16] },
    cPins: [[-152, 's'], [-114, 'r'], [-62, 'r'], [-8, 'r'], [30, 's'], [84, 'r'], [138, 's'], [174, 'r']],
    dock: -152, label: 30,
    cells: {
      H1: ['near', 1046, 138, 66, 3, [170, -128, -40, 40]],
      H2: ['near', 1150, 500, 84, 0, [-150, 160, 128]],
      H3: ['near', 660, 672, 72, 1, [-150, -100, -48]],
      M1: ['mid', 440, 54, 42, 2, [-20, 30, 120, 200]],
      F2: ['far', 34, 648, 38, 0, []],
    },
    T: {
      T1: { plane: 'near', keys: [
        [0, { at: [664, 196], pol: 38 }], [0.36, { on: 'C', ang: -114, mode: 'off' }], [0.48, { on: 'C', ang: -114, mode: 'off' }],
        [0.8, { on: 'C', ang: -152, mode: 'off' }], [0.93, { on: 'C', ang: -152, mode: 'fit' }],
        [1.05, { on: 'C', ang: -152, mode: 'fit' }], [1.45, { on: 'C', ang: -152, mode: 'flat' }],
        [2.08, { on: 'C', ang: -152, mode: 'flat' }], [2.55, { off: 'C', ang: -152, back: 0.5, side: [-24, 44], pol: 100 }],
        [3.1, { off: 'C', ang: -152, back: 0.5, side: [-24, 44], pol: 100 }], [3.85, { on: 'H3', ang: -100, mode: 'off' }],
      ] },
      // it stays pressed on H1's own fragment, its cup open, from first to last: the counter-case stands
      // beside the event throughout, and no T cell crosses a name on its way elsewhere
      T2: { plane: 'near', keys: [
        [0, { on: 'H1', ang: 170, mode: 'off' }], [4, { on: 'H1', ang: 170, mode: 'off' }],
      ] },
      T3: { plane: 'mid', keys: [
        [0, { at: [534, 132], pol: 200 }], [0.15, { at: [534, 132], pol: 200 }], [0.8, { on: 'M1', ang: 30, mode: 'off' }],
        [1.2, { on: 'M1', ang: 30, mode: 'off' }], [1.8, { on: 'M1', ang: -20, mode: 'off' }],
        [2.2, { on: 'M1', ang: -20, mode: 'off' }], [2.85, { at: [590, 108], pol: 20 }],
        [3.2, { at: [590, 108], pol: 20 }], [3.85, { on: 'M1', ang: 30, mode: 'off' }],
      ] },
    },
    names: {
      cls: 'fk-name', lh: 18,
      T1: { dx: -4, dy: -12, anchor: 'middle' },
      healthy: { at: [1050, 226], anchor: 'middle', own: { pin: ['H1', -128], at: [-38, -24], anchor: 'end' } },
      cancer: { dy: 30, anchor: 'middle' },
      other: { at: [32, 46], anchor: 'start' },
      remains: { at: [0, -80], anchor: 'middle' },
    },
  },
  // the scene in a band 600 × 400 over the words (from y 424)
  tablet: {
    near: { u: 7, rt: 26, tLen: 8 }, mid: { u: 4.6, rt: 17, tLen: 5 }, far: { u: 3, rt: 11, tLen: 3.5 },
    C: { x: 336, y: 226, r: 66, seed: 5, nuc: [0.2, 0.16] },
    cPins: [[-152, 's'], [-114, 'r'], [-62, 'r'], [-8, 'r'], [30, 's'], [84, 'r'], [138, 's'], [174, 'r']],
    dock: -152, label: 30,
    cells: {
      H1: ['near', 486, 74, 44, 3, [170, -128, -30, 35]],
      H2: ['near', 600, 318, 56, 0, [-150, 160, 136]],
      H3: ['near', 70, 330, 48, 1, [-120, -70, -22, 30]],
      M1: ['mid', 92, 72, 30, 2, [-20, 30, 85, 150]],
      F2: ['far', 8, 196, 26, 0, []],
    },
    T: {
      T1: { plane: 'near', keys: [
        [0, { at: [244, 104], pol: 40 }], [0.36, { on: 'C', ang: -114, mode: 'off' }], [0.48, { on: 'C', ang: -114, mode: 'off' }],
        [0.8, { on: 'C', ang: -152, mode: 'off' }], [0.93, { on: 'C', ang: -152, mode: 'fit' }],
        [1.05, { on: 'C', ang: -152, mode: 'fit' }], [1.45, { on: 'C', ang: -152, mode: 'flat' }],
        [2.08, { on: 'C', ang: -152, mode: 'flat' }], [2.55, { off: 'C', ang: -152, back: 0.5, pol: 140 }],
        [3.1, { off: 'C', ang: -152, back: 0.5, pol: 140 }], [3.85, { on: 'H3', ang: -22, mode: 'off' }],
      ] },
      T2: { plane: 'near', keys: [
        [0, { on: 'H1', ang: 170, mode: 'off' }], [4, { on: 'H1', ang: 170, mode: 'off' }],
      ] },
      T3: { plane: 'mid', keys: [
        [0, { at: [168, 40], pol: 160 }], [0.15, { at: [168, 40], pol: 160 }], [0.8, { on: 'M1', ang: -20, mode: 'off' }],
        [1.2, { on: 'M1', ang: -20, mode: 'off' }], [1.8, { on: 'M1', ang: 30, mode: 'off' }],
        [2.2, { on: 'M1', ang: 30, mode: 'off' }], [2.85, { at: [170, 64], pol: 0 }],
        [3.2, { at: [170, 64], pol: 0 }], [3.85, { on: 'M1', ang: -20, mode: 'off' }],
      ] },
    },
    names: {
      cls: 'fk-name', lh: 18,
      T1: { dx: -4, dy: -8, anchor: 'middle' },
      healthy: { at: [488, 136], anchor: 'middle', own: { pin: ['H1', -128], at: [-30, -14], anchor: 'end' } },
      cancer: { dy: 22, anchor: 'middle' },
      other: { at: [26, 36], anchor: 'start' },
      remains: { at: [0, -58], anchor: 'middle' },
    },
  },
  // the scene in y 0–372 over the words (from y 392), composed for the phone's shape: the healthy check at
  // the top right (H1 whole, named, its fragment named where T2 presses on it), the dock below at the
  // left of the cancer cell, a healthy cell cut by the left edge for T1's next check, a mid and a far
  // cell for depth, nothing piled at the top left
  compact: {
    near: { u: 6.4, rt: 24, tLen: 7 }, mid: { u: 4.2, rt: 16, tLen: 5 }, far: { u: 3, rt: 11, tLen: 3.5 },
    C: { x: 214, y: 250, r: 58, seed: 5, nuc: [0.2, 0.16] },
    cPins: [[-152, 's'], [-114, 'r'], [-62, 'r'], [-8, 'r'], [30, 's'], [84, 'r'], [138, 's'], [174, 'r']],
    dock: -152, label: 30,
    cells: {
      H1: ['near', 252, 84, 38, 3, [180, -70, -10, 50]],
      H2: ['near', 8, 344, 46, 0, [-74, -30, 20]],
      M1: ['mid', 6, 34, 26, 2, [20, 75]],
      F2: ['far', 330, 188, 22, 2, []],
    },
    T: {
      T1: { plane: 'near', keys: [
        [0, { at: [72, 156], pol: 40 }], [0.2, { at: [72, 156], pol: 40 }], [0.55, { on: 'C', ang: 174, mode: 'off' }],
        [0.66, { on: 'C', ang: 174, mode: 'off' }], [0.86, { on: 'C', ang: -152, mode: 'off' }], [0.93, { on: 'C', ang: -152, mode: 'fit' }],
        [1.05, { on: 'C', ang: -152, mode: 'fit' }], [1.45, { on: 'C', ang: -152, mode: 'flat' }],
        [2.08, { on: 'C', ang: -152, mode: 'flat' }], [2.55, { off: 'C', ang: -152, back: 0.5, side: [-8, 10], pol: 112 }],
        [3.1, { off: 'C', ang: -152, back: 0.5, side: [-8, 10], pol: 112 }], [3.85, { on: 'H2', ang: -30, mode: 'off' }],
      ] },
      T2: { plane: 'near', keys: [
        [0, { on: 'H1', ang: 180, mode: 'off' }], [4, { on: 'H1', ang: 180, mode: 'off' }],
      ] },
    },
    names: {
      cls: 'fk-gloss', lh: 15,
      T1: { dx: 2, dy: -7, anchor: 'middle' },
      // the whole healthy cell is named; its fragment is named where T2's cup presses on it
      healthy: { at: [256, 145], anchor: 'middle', own: { pin: ['H1', 180], at: [0, -44], anchor: 'middle', to: [0.45, -0.9] } },
      cancer: { dx: -10, dy: 20, anchor: 'middle' },
      other: { at: [50, 46], anchor: 'end' },
      remains: { at: [0, -52], anchor: 'middle' },
    },
  },
};


// ================================================================== mood (prototype switch: ?mood=a|b|c)
const MOODS = {
  a: { field: true, dark: 0.05, quiet: 0.34 },
  b: { field: true, grade: true, halo: true, quiet: 0.34 },
  c: { field: true, grade: true, halo: true, blur: true, bokeh: true, quiet: 0.4, fewNames: true },
  d: { field: 'navy', grade: true, halo: true, quiet: 0.3 },
  e: { field: 'lit', grade: 'contact', halo: { r: 1.2, blur: 0.4, a: 0.6, shift: 0.14 }, quiet: 0.25 },
};
const MOOD = MOODS[new URLSearchParams(globalThis.location?.search || '').get('mood')] || null;
const shade = (hex, dL, k = 1) => { const [L, a, b] = F.oklab(hex); return F.fromOklab([L + dL, a * k, b * k]); };
/**
 * the far field: many small body cells and a few T cells, tone on tone, in two planes behind the scene.
 * Placed by rejection: clear of the near cells' middles and of one another; sparser and dimmer under the words.
 */
function field(layers, L, G, navy = false, seed = 7) {
  const rnd = F.rng(seed), k = G.near.rt / 40, placed = [];
  const near = [[G.C.x, G.C.y, G.C.r], ...Object.values(G.cells).map(([, x, y, r]) => [x, y, r])];
  const compact = L.name !== 'desktop';
  const words = compact ? (x, y) => y > L.h * (navy ? 0.47 : 0.5) : (x, y) => x < (navy ? 620 : 560) && y > (navy ? 100 : 130) && y < (navy ? 590 : 560);
  const CLEAR = compact ? { far: [1.7, 1.25], deep: [1.2, 1.05], dust: [1.1, 1.0] } : { far: [2.3, 1.5], deep: [2.1, 1.3], dust: [1.25, 1.05] };   // × r round the cancer cell, round a near cell
  const put = (plane, n, [r0, r1], gap, [t0, t1]) => {
    for (let i = 0, tries = 0; i < n && tries < 1500; tries++) {
      const r = lerp(r0, r1, rnd()) * k, x = lerp(L.x0 - r * 0.4, L.x1 + r * 0.4, rnd()), y = compact && rnd() < 0.7 ? lerp(-r * 0.4, L.h * 0.52, rnd()) : lerp(-r * 0.4, L.h + r * 0.4, rnd());
      const w = words(x, y);
      if (w && (navy || plane === 'far' || rnd() < 0.5)) continue;
      if (near.some(([nx, ny, nr], j) => Math.hypot(x - nx, y - ny) < nr * CLEAR[plane][j ? 1 : 0] + r)) continue;
      if (placed.some(([px, py, pr]) => Math.hypot(x - px, y - py) < pr + r + gap * k)) continue;
      placed.push([x, y, r]);
      const g = F.g(layers[plane === 'dust' ? 'deep' : plane]);
      const blue = !navy && rnd() < 0.2;
      if (blue) F.killerT(g, { x, y, r: r * 0.62, state: 'activated', polarity: rnd() * 360, seed: 2 + i, granules: false });
      else { const sh = Math.floor(rnd() * 4); bodyCell(g, { x, y, r, shape: SHAPES[sh], nuc: NUCS[sh], lw: 1, buff: true }); }
      const t = lerp(t0, t1, rnd());
      if (navy) toward(g, night, lerp(0.86, 0.93, (t - t0) / (t1 - t0 || 1)) + (plane === 'far' ? -0.03 : 0), { hue: 1.12 });
      else toward(g, night, (blue ? t - 0.2 : t) + (w ? 0.07 : 0), { keep: 0.1, hue: blue ? 0.4 : 0.5 });
      g.classList.add('hh-fieldcell');
      i++;
    }
  };
  if (navy) { put('far', compact ? 4 : 9, [26, 38], compact ? 12 : 26, [0, 1]); put('deep', compact ? 9 : 18, [13, 21], compact ? 8 : 18, [0, 1]); return; }
  put('far', compact ? 3 : 8, [24, 32], compact ? 14 : 30, [0.68, 0.76]);
  put('deep', compact ? 16 : 28, [12, 19], compact ? 8 : 16, [0.78, 0.85]);
  put('dust', compact ? 24 : 44, [6, 9.5], compact ? 6 : 10, [0.87, 0.92]);
}

// the ground's light: a pool round the contact, falling to a darker edge. [offset, OKLab lightness step, chroma ×]
const POOL = [[0, 0.09, 1.2], [0.2, 0.04, 1.1], [0.5, -0.03, 1], [1, -0.12, 0.85]];
function groundAt(pool, x, y) {
  const d = F.clamp(Math.hypot(x - pool.x, y - pool.y) / pool.r, 0, 1);
  let i = 0;
  while (i < POOL.length - 2 && POOL[i + 1][0] < d) i++;
  const [o0, l0, k0] = POOL[i], [o1, l1, k1] = POOL[i + 1], u = (d - o0) / (o1 - o0);
  return shade(night, lerp(l0, l1, u), lerp(k0, k1, u));
}
/**
 * the far field, lit by the pool: three planes of body cells behind the scene, each a tint of the ground
 * where it stands, a step lighter near the contact and nearly gone at the plate's edges. Smaller is
 * farther and dimmer; a nearer plane may overlap a farther one. None stands under the words.
 */
function litField(layers, L, G, pool, seed = 7) {
  const rnd = F.rng(seed), k = G.near.rt / 40, placed = [];
  const near = [[G.C.x, G.C.y, G.C.r], ...Object.values(G.cells).map(([, x, y, r]) => [x, y, r])];
  const compact = L.name !== 'desktop';
  const words = compact ? (x, y) => y > L.h * 0.47 : (x, y) => x < 620 && y > 100 && y < 590;
  //            n (desktop, compact)  r        gap   clear × r (cancer, near)  t (dark, lit)
  const PLANES = [
    ['deepest', compact ? 14 : 22, [9, 13], 12, [1.9, 1.2], [0.965, 0.91]],
    ['deep', compact ? 10 : 16, [15, 22], 16, [2.1, 1.3], [0.95, 0.86]],
    ['far', compact ? 4 : 9, [27, 39], 24, [2.3, 1.5], [0.93, 0.8]],
  ];
  PLANES.forEach(([plane, n, [r0, r1], gap, clear, [tDark, tLit]], pi) => {
    for (let i = 0, tries = 0; i < n && tries < 1500; tries++) {
      const r = lerp(r0, r1, rnd()) * k, x = lerp(L.x0 - r * 0.4, L.x1 + r * 0.4, rnd());
      const y = compact && rnd() < 0.7 ? lerp(-r * 0.4, L.h * 0.5, rnd()) : lerp(-r * 0.4, L.h + r * 0.4, rnd());
      if (words(x, y)) continue;
      if (near.some(([nx, ny, nr], j) => Math.hypot(x - nx, y - ny) < nr * clear[j ? 1 : 0] * (compact ? 0.82 : 1) + r)) continue;
      if (placed.some(([px, py, pr, pp]) => Math.hypot(x - px, y - py) < (pp === pi ? pr + r + gap * (compact ? 0.5 : 1) * k : 0.9 * (pr + r)))) continue;
      placed.push([x, y, r, pi]);
      const g = F.g(layers[plane], { class: 'hh-fieldcell' }), sh = Math.floor(rnd() * 4);
      bodyCell(g, { x, y, r, shape: SHAPES[sh], nuc: NUCS[sh], lw: 1, buff: true });
      const lit = 1 - F.clamp(Math.hypot(x - pool.x, y - pool.y) / (pool.r * 0.6), 0, 1);
      toward(g, groundAt(pool, x, y), lerp(tDark, tLit, lit), { hue: 0.94 });
      i++;
    }
  });
}

// ================================================================== the figure
export default async function mount(fig, ctx) {
  let S = null;           // the scene drawn for the current layout
  let T = ctx.reducedMotion ? 1 : 0;   // the story's time
  let tl = null, userPaused = false;
  const P = { t: T };

  function draw(root, L) {
    const G = GEO[L.name] || GEO.desktop;
    S = build(root, L, G);
    render(S, T);
  }

  await F.focusStage(ctx, { layouts: LAYOUTS, draw });

  // ---------------------------------------------------------------- play
  const btn = ctx.ui.playPause({
    parent: ctx.stage, iconOnly: true, small: true, playing: false,
    labels: { play: 'Play the animation', pause: 'Pause the animation' },
    onChange: (on) => press(on),
  });
  btn.el.classList.add('home-hero__toggle');
  const replayIcon = ctx.ui.button({ label: 'Replay the animation', icon: 'replay', iconOnly: true, parent: null }).el.innerHTML;
  function paintButton() {
    if (tl && !tl.paused() && tl.progress() < 1) return btn.set(true);
    btn.set(false);
    if (T >= 4 - 1e-6 && !(tl && tl.paused())) { btn.el.innerHTML = replayIcon; btn.el.setAttribute('aria-label', 'Replay the animation'); }
  }
  function stopTl() { if (tl) { tl.kill(); tl = null; } }
  function cut(k) { stopTl(); T = P.t = k; render(S, T); paintButton(); }
  function run(from, to) {
    stopTl();
    T = P.t = from;
    render(S, T);
    if (!ctx.visible) { cut(to); return; }
    tl = ctx.gsap.timeline({ onComplete: () => { tl = null; paintButton(); if (T >= 4 - 1e-6) ctx.announce(SAY[4]); } });
    for (let k = Math.floor(from); k < to; k++) {
      const a = Math.max(from, k), b = Math.min(to, k + 1);
      tl.to(P, { t: b, duration: SEG[k] * (b - a), ease: 'none', onUpdate: () => { T = P.t; render(S, T); } });
    }
    paintButton();
  }
  function press(on) {
    if (ctx.reducedMotion) {
      const next = T >= 4 - 1e-6 ? 0 : Math.floor(T + 1e-6) + 1;
      cut(next);
      ctx.announce(SAY[next]);
      return;
    }
    if (on) {
      userPaused = false;
      if (tl && tl.paused()) { tl.resume(); paintButton(); ctx.announce('Playing'); return; }
      if (T >= 4 - 1e-6) run(0, 4);
      else run(T, T < 1 ? 1 : 4);
      ctx.announce('Playing');
    } else {
      userPaused = true;
      tl?.pause();
      paintButton();
      ctx.announce('Paused');
    }
  }
  // a tap on the plate is the button (the button repaints its icon on a click, so ask the event's
  // path, not the target, whether the click came through it)
  ctx.on(ctx.stage, 'click', (e) => { if (e.composedPath().some((n) => n.tagName === 'BUTTON' || n.tagName === 'A')) return; btn.el.click(); });
  ctx.track({
    pause() { if (tl && !tl.paused()) tl.pause(); },
    resume() { if (tl && !userPaused && tl.paused()) tl.resume(); },
    stop() { stopTl(); },
  });
  const mq = matchMedia('(prefers-reduced-motion: reduce)');
  ctx.on(mq, 'change', () => { if (mq.matches && tl) cut(Math.min(4, Math.ceil(T - 1e-6))); });
  // on arrival, once: the patrol comes upon the cancer cell and the cup closes
  if (!ctx.reducedMotion) ctx.onceVisible(() => { if (!tl && T < 1) run(T, 1); });
  else paintButton();

  // the states file reaches each moment by name (tools/states/home-hero.json)
  fig.__hh = {
    show(name) { const k = STATES.indexOf(name); if (k >= 0) { userPaused = false; cut(k); } },
    at(t) { cut(F.clamp(t, 0, 4)); },
    pauseAt(t) { userPaused = true; run(Math.floor(t), Math.min(4, Math.floor(t) + 1)); tl?.pause(); if (tl) { tl.progress((t - Math.floor(t))); T = P.t; render(S, T); } paintButton(); },
  };

  return {
    destroy() { stopTl(); delete fig.__hh; },
  };
}

// ================================================================== the scene
function build(root, L, G) {
  const M = MOOD || {};
  F.el('rect', { x: fx(L.x0), y: 0, width: fx(L.x1 - L.x0), height: L.h, fill: M.dark ? shade(night, -M.dark) : night, 'data-layer': 'ground', 'data-fk-ground': '', class: 'fk-ground' }, root);
  const defs = F.el('defs', {}, root), idp = 'hh' + Math.round(L.w) + '-';
  const pc = M.grade === 'contact' ? F.polar(G.C.x, G.C.y, G.C.r * 1.08, G.dock) : [G.C.x, G.C.y];
  const pool = { x: pc[0], y: pc[1], r: Math.max(L.x1 - L.x0, L.h) * 0.72 };
  if (M.grade) {
    const gr = F.el('radialGradient', { id: idp + 'pool', gradientUnits: 'userSpaceOnUse', cx: fx(pool.x), cy: fx(pool.y), r: fx(pool.r) }, defs);
    for (const [o, dL, k] of POOL) F.el('stop', { offset: o, 'stop-color': shade(night, dL, k) }, gr);
    F.el('rect', { x: fx(L.x0), y: 0, width: fx(L.x1 - L.x0), height: L.h, fill: `url(#${idp}pool)` }, root);
  }
  if (M.blur || M.halo) {
    for (const [id, sd] of [['b1', 0.9], ['b2', 2.2], ['b3', 16], ['halo', G.C.r * (M.halo.blur ?? 0.3)]]) {
      const f = F.el('filter', { id: idp + id, x: '-60%', y: '-60%', width: '220%', height: '220%' }, defs);
      F.el('feGaussianBlur', { stdDeviation: fx(sd * (id === 'halo' ? 1 : G.near.rt / 40)) }, f);
    }
  }
  const back = { deepest: F.g(root, { class: 'hh-deepest' }), deep: F.g(root, { class: 'hh-deep' }), far: F.g(root, { class: 'hh-far' }) };
  if (M.bokeh) {
    const rnd = F.rng(11), bk = F.g(root, { class: 'hh-bokeh', filter: `url(#${idp}b3)`, opacity: 0.07 });
    for (let i = 0; i < (L.name === 'desktop' ? 5 : 3); i++) F.el('circle', { cx: fx(lerp(L.x0, L.x1, rnd())), cy: fx(lerp(0, L.h, rnd())), r: fx(lerp(50, 105, rnd()) * G.near.rt / 40), fill: F.tone('healthy').lit }, bk);
  }
  if (M.field === 'lit') litField(back, L, G, pool);
  else if (M.field) field(back, L, G, M.field === 'navy');
  if (M.blur) { back.deep.setAttribute('filter', `url(#${idp}b2)`); back.far.setAttribute('filter', `url(#${idp}b1)`); }
  const layer = { far: F.g(back.far), mid: F.g(root, { class: 'hh-mid' }), near: F.g(root, { class: 'hh-near' }) };
  const tLayer = { far: F.g(root, { class: 'hh-far-t' }), mid: F.g(root, { class: 'hh-mid-t' }) };
  const cLayer = F.g(root, { class: 'hh-cancer' });
  const tNear = F.g(root, { class: 'hh-near-t' });
  const front = F.g(root), words = F.g(root, { class: 'hh-names' });
  const D = { near: dock(G.near.u), mid: dock(G.mid.u), far: dock(G.far.u) };

  // ---- body cells, three planes; each near or mid one displays its own round fragments
  const cells = {}, pins = {};
  for (const [id, [plane, x, y, r, shape, angs]] of Object.entries(G.cells)) {
    const c = bodyCell(layer[plane], { x, y, r, shape: SHAPES[shape % 4], nuc: NUCS[shape % 4], lw: HERO.line(r), buff: true });
    cells[id] = { ...c, plane };
    pins[id] = angs.map((a) => { const [px, py, nd] = c.edge(a, 0.4); return holder(layer[plane], { x: px, y: py, ang: nd, D: D[plane], kind: 'r' }); });
  }

  // ---- the cancer cell: alive (mostly its own round fragments, three squares), dying, remains
  const C = G.C, DN = D.near;
  const aliveG = F.g(cLayer, { class: 'hh-alive' });
  if (M.halo) {
    const hs = M.halo.shift ?? 0, [hx, hy] = F.polar(C.x, C.y, C.r * hs, G.dock);
    F.el('circle', { cx: fx(hx), cy: fx(hy), r: fx(C.r * (M.halo.r ?? 1.3)), fill: shade(F.tone('cancer').lit, 0.06, 1.25), opacity: M.halo.a ?? 0.6, filter: `url(#${idp}halo)`, class: 'hh-halo' }, aliveG);
  }
  // the subject a step lighter than a platform cell, so that on the deep ground it leads the sand cells
  const cc = lift(cancer(aliveG, C.x, C.y, C.r, C.seed, C.nuc), 0.11, 1);
  const cPins = G.cPins.map(([a, kind]) => { const [px, py, nd] = cc.edge(a, 0.4); return holder(aliveG, { x: px, y: py, ang: nd, D: DN, kind }); });
  cells.C = { ...cc, plane: 'near' };
  const dyingG = F.g(cLayer, { class: 'hh-dying' });
  const kD = 0.75;
  const dead = refine(F.cancerCell(dyingG, { x: C.x, y: C.y, r: (C.r * kD) / 0.8, seed: C.seed, state: 'apoptotic', emph: 'subject' }), { lw: HERO.line(C.r) });
  plum(dead.grp);
  toward(dead.grp, night, 0.1, { hue: 0.3 });
  // it keeps its holders, pale, until it is cleared
  const deadPinG = F.g(dyingG);
  const deadPins = G.cPins.map(([a, kind]) => { const [px, py, nd] = dead.edge(a, 0.4); return holder(deadPinG, { x: px, y: py, ang: nd, D: DN, kind }); });
  toward(deadPinG, F.tone('cancer', 'context').sh, 0.5);
  const remG = F.g(cLayer, { class: 'hh-remains' });
  const k = C.r / 100;
  for (const [dx, dy, r, ch] of [[-34, -4, 30, 1], [32, 26, 23, 1], [12, -46, 16, 0], [-12, 50, 12, 0]]) {
    F.apoptoticBody(remG, { x: C.x + dx * k, y: C.y + dy * k, r: Math.max(3.5, r * k), entity: 'cancer', emph: 'context', seed: r, chromatin: ch, lw: 1.1 });
  }
  plum(remG);
  toward(remG, night, 0.3, { hue: 0.4 });

  // ---- T cells
  const tL = { near: tNear, mid: tLayer.mid, far: tLayer.far };
  const T = {};
  for (const [id, spec] of Object.entries(G.T)) {
    const pl = G[spec.plane];
    T[id] = { rig: tRig(tL[spec.plane], { r: pl.rt, D: D[spec.plane], tLen: pl.tLen, rec: spec.plane !== 'far' }), spec, pl, D: D[spec.plane] };
  }
  // T1 pressed flat on the cancer cell: the outline ch05-kill's dockedKiller gives it there
  const t1 = T.T1, [fpx, fpy, fnd] = cc.edge(G.dock, 0.4);
  const gapF = DN.cupFit + t1.pl.tLen * 0.55;
  const dist = gapF + t1.pl.rt * 0.85;
  const flatC = [fpx + Math.cos(fnd * D2R) * dist, fpy + Math.sin(fnd * D2R) * dist];
  const faceF = t1.rig.flatten(cc, flatC[0], flatC[1], fnd + 180, gapF);
  t1.flat = { x: flatC[0], y: flatC[1], pol: fnd + 180, len: (dist - faceF + 0.6 - DN.cupFit) / t1.pl.tLen };

  // ---- the ring round the contact (cream: on this ground the T cell's own line would vanish)
  const ringAt = cPins[G.cPins.findIndex(([a]) => a === G.dock)].head;
  const ring = F.recognition(front, { x: ringAt[0], y: ringAt[1], r: DN.ring, line: RING_INK, lw: Math.max(1.8, G.near.u * 0.27), chip: false });

  // planes
  toward(layer.far, night, PLANE_T.far, { keep: 0.12 });
  toward(tLayer.far, night, PLANE_T.far, { keep: 0.12 });
  toward(layer.mid, night, PLANE_T.mid, { hue: 0.45 });
  toward(tLayer.mid, night, PLANE_T.mid, { hue: 0.45 });
  toward(layer.near, night, 0.08, { hue: 0 });
  for (const c of Object.values(cells)) if (c.plane === 'near' && c !== cells.C) toward(c.grp, night, M.quiet ?? QUIET.cell, { hue: 0 });
  for (const [id, t] of Object.entries(T)) if (id !== 'T1' && t.spec.plane === 'near') toward(t.rig.grp, night, M.quiet ? M.quiet * 0.8 : QUIET.t, { hue: 0.3, skip: '.hh-tcr' });

  const scene = { L, G, cells, pins, C, cc, cPins, deadPins, dead, aliveG, dyingG, remG, T, ring, ringAt, D, words };
  scene.names = names(scene);
  // a far cell never stands under a name: drop the ones a name crosses at any of the five moments
  if (M.field) {
    const fieldCells = [...root.querySelectorAll('.hh-fieldcell')];
    for (let t = 0; t <= 4.001; t += 0.125) {
      render(scene, t);
      const boxes = [...words.querySelectorAll('text, path')].filter((n) => n.getClientRects().length).map((n) => n.getBoundingClientRect());
      for (const c of fieldCells) {
        if (!c.isConnected) continue;
        const b = c.getBoundingClientRect(), m = 8;
        if (boxes.some((q) => b.left < q.right + m && b.right > q.left - m && b.top < q.bottom + m && b.bottom > q.top - m)) c.remove();
      }
    }
  }
  return scene;
}

/** the dying cell's condensed chromatin in deep plum */
function plum(node) {
  const map = { [F.INK.cond.toLowerCase()]: PLUM_COND.lit, [F.INK.condSh.toLowerCase()]: PLUM_COND.sh };
  for (const n of node.querySelectorAll('[fill]')) { const v = n.getAttribute('fill')?.toLowerCase(); if (map[v]) n.setAttribute('fill', map[v]); }
}

// ---------------------------------------------------------------- poses
/** a pose spec resolved to { x, y, pol, dk, flat, on, ang, reach } for T cell `id` */
function resolve(S, id, spec) {
  const t = S.T[id], D = t.D, rt = t.pl.rt, front = t.rig.front;
  if (spec.at) return { x: spec.at[0], y: spec.at[1], pol: spec.pol, dk: 0, flat: 0, close: 0 };
  if (spec.off) {
    const base = resolve(S, id, { on: spec.off, ang: spec.ang, mode: 'fit' });
    const n = (base.pol + 180) * D2R, b = rt * spec.back, [sx, sy] = spec.side ?? [0, 0];
    return { x: base.x + Math.cos(n) * b + sx, y: base.y + Math.sin(n) * b + sy, pol: spec.pol, dk: 0, flat: 0, close: 0 };
  }
  if (spec.mode === 'flat') { const f = t.flat; return { x: f.x, y: f.y, pol: f.pol, dk: 1, flat: 1, close: 1, len: f.len, on: spec.on, ang: spec.ang }; }
  const fit = spec.mode === 'fit', reach = fit ? D.cupFit : D.cupOff;
  return { ...dockAt(S, spec.on, spec.ang, reach, t.pl.tLen, front), dk: 1, flat: 0, close: fit ? 1 : 0, on: spec.on, ang: spec.ang, reach };
}
function dockAt(S, on, ang, reach, tLen, front) {
  const [px, py, nd] = S.cells[on].edge(ang, 0.4), d = reach + tLen + front - 0.6;
  return { x: px + Math.cos(nd * D2R) * d, y: py + Math.sin(nd * D2R) * d, pol: nd + 180 };
}
/** T cell `id`'s pose at time t: between its keys, eased; a roll along one cell keeps to its surface */
function poseAt(S, id, t) {
  const keys = S.G.T[id].keys;
  let i = 0;
  while (i < keys.length - 1 && keys[i + 1][0] <= t) i++;
  const [t0, A] = keys[i];
  if (i === keys.length - 1 || t <= t0) return resolve(S, id, A);
  const [t1, B] = keys[i + 1], u = F.smooth(F.clamp((t - t0) / (t1 - t0), 0, 1));
  const a = resolve(S, id, A), b = resolve(S, id, B);
  if (a.on && a.on === b.on && !a.flat && !b.flat) {
    const tt = S.T[id];
    return { ...dockAt(S, a.on, lerpAng(a.ang, b.ang, u), lerp(a.reach, b.reach, u), tt.pl.tLen, tt.rig.front), dk: 1, flat: 0, close: lerp(a.close, b.close, u) };
  }
  return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), pol: lerpAng(a.pol, b.pol, u), dk: lerp(a.dk, b.dk, u), flat: lerp(a.flat, b.flat, u), close: lerp(a.close, b.close, u), len: lerp(a.len ?? 1, b.len ?? 1, u) };
}
/** a value keyed in time: [[t, v], ...], eased between keys */
function keyed(keys, t) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i], [t1, v1] = keys[i + 1];
    if (t <= t1) return lerp(v0, v1, F.smooth(F.clamp((t - t0) / (t1 - t0), 0, 1)));
  }
  return keys[keys.length - 1][1];
}
// T1's granules and the ring, keyed in story time
const K = {
  g: [[1.25, 0], [1.75, 1], [2.3, 1], [2.85, 0]],
  fuse: [[1.7, 0], [1.98, 1]],
  gone: [[2.06, 0], [2.32, 1]],
  ring: [[0.86, 0], [1, 1], [2.04, 1], [2.2, 0]],
  ringR: [[1.1, 1], [1.5, 1.14]],
  shrink: [[2.2, 0], [2.92, 1]],
  clear: [[3.3, 0], [3.62, 1]],
};

// ---------------------------------------------------------------- names
function names(S) {
  const { G, words } = S, N = G.names, cls = N.cls;
  const mk = (parent, x, y, name, entity, o = {}) => {
    const lab = F.label(parent, { x, y, name, fill: NAME_INK(entity), nameCls: cls, ...o });
    for (const l of lab.leaders) { l.path.style.stroke = LEAD_INK; l.dot?.setAttribute('fill', LEAD_INK); }
    if (o.weight) for (const tx of lab.grp.querySelectorAll('text')) tx.style.fontWeight = o.weight;
    return lab;
  };
  const two = (parent, x, y, a, b, entity, o = {}) => {
    const g = F.g(parent);
    mk(g, x, y, a, entity, o);
    const second = F.text(g, x, y + N.lh, b, cls, { anchor: o.anchor || 'start', fill: NAME_INK(entity) });
    if (o.weight) second.style.fontWeight = o.weight;
    return g;
  };
  const out = {};
  // the three cells are named in the name weight; the two fragments at the same size (so they stay
  // 12 px where the desktop layout is drawn smallest) in the gloss weight, a step lighter
  const frag = { weight: 450 };
  // the killer T cell's name rides above it
  out.t1 = F.g(words);
  out.t1Lab = mk(out.t1, 0, 0, 'Killer T cell', 'cd8', { anchor: N.T1.anchor });
  // the healthy cell and its own fragment
  const H = N.healthy;
  out.healthy = F.g(words);
  mk(out.healthy, H.at[0], H.at[1], 'Healthy cell', 'healthy', { anchor: H.anchor });
  if (H.own) {
    const pin = S.pins[H.own.pin[0]].find((q, i) => G.cells[H.own.pin[0]][5][i] === H.own.pin[1]);
    const [bx, by] = pin.head, D = S.D.near, [tu, tv] = H.own.to ?? [-0.72, -0.72];
    if (!MOOD?.fewNames) mk(words, bx + H.own.at[0], by + H.own.at[1], 'Own fragment', 'healthy', { ...frag, anchor: H.own.anchor, to: [bx + D.rb * tu, by + D.rb * tv] });
  }
  // the cancer cell, alive and dying
  out.cancer = F.g(words);
  mk(out.cancer, 0, 0, 'Cancer cell', 'cancer', { anchor: N.cancer.anchor });
  const li = G.cPins.findIndex(([a]) => a === G.label);
  const sqA = S.cPins[li].head, sqD = S.deadPins[li].head, D = S.D.near;
  out.otherA = two(words, sqA[0] + N.other.at[0], sqA[1] + N.other.at[1], 'Unfamiliar', 'fragment', 'virus', { ...frag, anchor: N.other.anchor, to: [sqA[0] + D.sq * 0.7, sqA[1] + D.sq * 0.9] });
  out.otherD = two(words, sqA[0] + N.other.at[0], sqA[1] + N.other.at[1], 'Unfamiliar', 'fragment', 'virus', { ...frag, anchor: N.other.anchor, to: [sqD[0] + D.sq * 0.7, sqD[1] + D.sq * 0.9] });
  if (MOOD?.fewNames) { out.otherA.style.display = 'none'; out.otherD.style.display = 'none'; }
  out.remains = F.g(words);
  mk(out.remains, S.C.x + N.remains.at[0], S.C.y + N.remains.at[1], 'Remains of the cancer cell', 'cancer', { anchor: N.remains.anchor });
  return out;
}

// ---------------------------------------------------------------- render
/** every part posed at story time t (0..4) */
function render(S, t) {
  if (!S) return;
  const { C, D, names: N, G } = S, DN = D.near;
  let p1 = null;
  for (const id of Object.keys(S.T)) {
    const pose = poseAt(S, id, t);
    if (id === 'T1') { p1 = pose; Object.assign(pose, { g: keyed(K.g, t), fuse: keyed(K.fuse, t), gone: keyed(K.gone, t) }); }
    S.T[id].rig.set(pose);
  }
  // the ring round the contact: it widens as the contact spreads
  F.setAlpha(S.ring.grp, keyed(K.ring, t));
  S.ring.ring.setAttribute('r', fx(DN.ring * keyed(K.ringR, t)));
  // the cancer cell: alive, shrinking into the dying cell, then its remains
  // it shrinks whole first, then takes the dying look (blebs, broken nucleus, pale) in a short cross-fade
  const sh = keyed(K.shrink, t), cl = keyed(K.clear, t), s = lerp(1, 0.75, F.smooth(F.clamp(sh / 0.7, 0, 1)));
  S.aliveG.setAttribute('transform', `translate(${fx(C.x)} ${fx(C.y)}) scale(${fx(s)}) translate(${fx(-C.x)} ${fx(-C.y)})`);
  F.setAlpha(S.aliveG, 1 - F.smooth(F.clamp((sh - 0.62) / 0.38, 0, 1)));
  F.setAlpha(S.dyingG, F.smooth(F.clamp((sh - 0.55) / 0.35, 0, 1)) * (1 - cl));
  F.setAlpha(S.remG, cl);
  // names follow their parts
  const t1 = S.T.T1, NT = G.names.T1;
  const top = p1.y - t1.pl.rt * 1.32 - t1.pl.tLen * 0.8 - t1.D.arm * 0.74;
  N.t1.setAttribute('transform', `translate(${fx(p1.x + NT.dx)} ${fx(top + NT.dy)})`);
  const cy = C.y + C.r * s + DN.headR + DN.rb + G.names.cancer.dy;
  N.cancer.setAttribute('transform', `translate(${fx(C.x + (G.names.cancer.dx ?? 0))} ${fx(cy)})`);
  F.setAlpha(N.cancer, 1 - cl);
  F.setAlpha(N.otherA, 1 - F.smooth(F.clamp(sh / 0.6, 0, 1)));
  F.setAlpha(N.otherD, F.smooth(F.clamp((sh - 0.4) / 0.6, 0, 1)) * (1 - cl));
  F.setAlpha(N.remains, cl);
  if (G.names.healthy.yield) F.setAlpha(N.healthy, keyed(G.names.healthy.yield, t));
}
