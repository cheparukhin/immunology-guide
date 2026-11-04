// ch05-kill · Figure 5.2 "How a killer T cell kills", on the Focus kit (assets/js/focus/).
//
// The guide's kill grammar (FIGURE-AUDIT §2 E, §4 rule 6): one contact at two scales. The cell-scale
// scene is one group under a camera: cell steps (1, 3, 6, 7, 8) draw it large, with a column that
// names each part where it acts and counts the outcome; loupe steps (2, 4, 5) shrink the killer and
// its target to a small, pale view beside one large loupe on the contact, the only place molecules,
// perforin and granzymes appear. The killer docks on top of its target, so the cell-scale contact and
// the loupe (T cell above the cleft, target below) face the same way.
//   1 patrol       the killer touches two body cells (self peptides only) and reaches its target
//   2 match        loupe: the TCR head to head on the foreign peptide in MHC I, CD8 on α3; ~3 of
//                  many thousands of MHC I are enough (an illustrative tally)
//   3 seal, aim    the killer spreads flat against the target over the three foreign peptides (now in
//                  the cleft, between the ring's bridges); its centrosome swings to the contact and the
//                  granules follow; the contact face-on (a ring need not be complete to kill)
//   4 fire         loupe: a granule fuses beside the receptors, inside the ring (the membrane bends up
//                  into its wall, open to the cleft); perforin binds, gathers into a ring and inserts as
//                  a pore; the clock starts at 0 s
//   5 enter        loupe: the ring inserts as a second pore; granzymes pass through; the first pore
//                  reseals (≤ 80 s) while the later one is still open, a granzyme in it
//   6 apoptosis    the target rounds up and breaks into fragments; a macrophage engulfs them; the
//                  killer, intact, is still in contact
//   7 move on      the killer detaches and docks on its next target (real rates, sourced)
//   8 ripples      during that contact it secretes IFN-γ, densest at its edge; hours later
//                  neighbours show more MHC I and PD-L1
// Phones: the loupe replaces the cells; "Show the cells" peeks back.
// Captions are the draft's steps (content/drafts/05-t-cells.md), through the site stepper. Hover, tap
// or keyboard names any part (F.namer). Nothing moves on its own; reduced motion lands on end states.
//
// Parts the kit lacks are drawn below with its grammar, as separate functions for kit curation:
// dockedKiller (dock and flatten), centrosome, adhesionPair (LFA-1–ICAM-1 at nm scale), cutMembrane +
// poreSide (a perforin pore in side view), bilayer + omega (a membrane bent into a fused granule),
// fragment (an apoptotic body), engulfed (the fragment inside a macrophage, where the kit's `engulfed`
// disc reads as a second nucleus), faceOn (the
// synapse seen face-on), hud (an in-stage clock: ctx.ui.clock is an HTML pill the audit can't see).
import * as F from '../focus/index.js';

const ID = 'ch05-kill';
const { INK, ROLE, SYN } = F;
const D2R = Math.PI / 180;
const fx = F.fx;

// ------------------------------------------------------------------ layouts (1 unit = 1 px)
const LAYOUTS = { desktop: { w: 1152, h: 660 }, tablet: { w: 600, h: 820 }, compact: { w: 328, h: 800 } };

// the scene, in scene units (drawn at the close-up's scale): T1 the first target, T2 the next one,
// B body cells, M the macrophage. Desktop and tablet share one arrangement; phones are portrait.
const R1 = 140, R2 = 124, RK = 62;
const GAP = 16, DOCK = 0.98;   // the docked killer: its cleft (scene units) and its centre's distance from the contact (× RK)
const SCENE = {
  wide: {
    T1: [0, 0, R1], T2: [500, -330, R2], dock2: 200,
    B: [[-560, 130, 112, 6, 4], [-430, -390, 104, 6, 5], [440, 300, 106, 7, 9]],
    M: [-240, 250, 165], Mfrom: [-560, 640], K0: [-720, -96], probes: [[0, -78], [1, 82]],
  },
  tall: {
    T1: [0, 0, R1], T2: [236, -486, R2], dock2: 150,
    B: [[-300, -390, 100, 6, 5], [290, 310, 100, 7, 9]],
    M: [-250, 250, 140], Mfrom: [-480, 560], K0: [-320, -150], probes: [[0, 86]],
  },
};
// per layout: the arrangement, cameras ([tx, ty, s]: stage = t + s × scene), the loupe, text places
function geom(name) {
  if (name === 'compact') {
    return {
      name, A: SCENE.tall, phone: true, replace: true,
      cam: { wide: [160, 300, 0.34], close: [164, 300, 0.6], mid: [226, 250, 0.44], small: [164, 300, 0.4], peek: [166, 496, 0.37] },
      lp: { cx: 164, cy: 292, r: 148 }, s2: 5.1, s4: 3.75,
      tag: [316, 22], hud: [10, 40], key: { x: 16, y: 470, chars: 34 }, below: 462,
      peek: [268, 46],
    };
  }
  if (name === 'tablet') {
    return {
      name, A: SCENE.wide, phone: true, replace: false,
      cam: { wide: [334, 336, 0.39], close: [200, 372, 0.8], mid: [400, 250, 0.5], small: [98, 340, 0.3] },
      lp: { cx: 386, cy: 316, r: 196 }, s2: 6.7, s4: 4.95,
      tag: [584, 26], hud: [16, 22], key: { x: 24, y: 560, chars: 34, cols: 2, colW: 280 }, below: 550,
    };
  }
  return {
    name, A: SCENE.wide, phone: false, replace: false,
    cam: { wide: [460, 395, 0.55], close: [470, 409, 1.1], mid: [505, 280, 0.75], small: [150, 376, 0.42] },
    lp: { cx: 615, cy: 345, r: 262 }, s2: 9, s4: 6.8,
    tag: [1128, 34], hud: [24, 22], col: 900,
  };
}
const CAM = ['wide', 'small', 'close', 'small', 'small', 'mid', 'wide', 'wide'];   // per step
const camStr = ([tx, ty, s]) => `translate(${fx(tx)} ${fx(ty)}) scale(${fx(s)})`;
const toStage = ([tx, ty, s], [x, y]) => [tx + s * x, ty + s * y];

// reader-facing words that change with the target (captions live in the draft)
const TXT = {
  virus: {
    target: 'Infected cell', pep: 'Viral peptide on MHC I', pepGloss: 'a piece of a viral protein', hotPin: 'MHC I + viral peptide',
    hotGloss: 'only on infected cells', next: 'another infected cell', frag: ['contents, virions too,', 'stay inside'],
    targetCard: 'A body cell making virus. A few of its MHC I show viral peptides, among many thousands of its own.',
  },
  cancer: {
    target: 'Cancer cell', pep: 'Mutant peptide on MHC I', pepGloss: 'from a mutated protein', hotPin: 'MHC I + mutant peptide',
    hotGloss: 'only on the cancer cell', next: 'another cancer cell', frag: ['contents stay inside'],
    targetCard: 'A few of its MHC I show mutant peptides (neoantigens), among many thousands of its own.',
  },
};
const CLOCK = ['0 s', '≤ 80 s: pores reseal', '≤ 2 min: target rounds up', 'Later'];

const CSS = `
[data-figure="${ID}"] .kl-labs { transition: opacity 0.2s ease-out; }
[data-figure="${ID}"] .kl-labs.is-off { opacity: 0; }
[data-figure="${ID}"] .kl-scene-outer, [data-figure="${ID}"] .kl-lp-outer { transition: opacity 0.45s ease, visibility 0.45s; }
[data-figure="${ID}"] .kl-closeup .kl-scene-outer { opacity: 0; visibility: hidden; }
[data-figure="${ID}"] .kl-closeup.kl-peek .kl-scene-outer { opacity: 1; visibility: visible; }
[data-figure="${ID}"] .kl-peek .kl-lp-outer { opacity: 0; visibility: hidden; }
[data-figure="${ID}"] .kl-peekbtn { cursor: pointer; }
[data-figure="${ID}"] .kl-peekbtn:focus { outline: none; }
[data-figure="${ID}"] .kl-peekbtn:focus-visible .kl-peek-frame { stroke: var(--fk-type, #1d1c1a); stroke-width: 2; }
[data-figure="${ID}"] .kl-peek-t2, [data-figure="${ID}"] .kl-peek .kl-peek-t1 { display: none; }
[data-figure="${ID}"] .kl-peek .kl-peek-t2 { display: inline; }
@media (prefers-reduced-motion: reduce) {
  [data-figure="${ID}"] .kl-labs, [data-figure="${ID}"] .kl-scene-outer, [data-figure="${ID}"] .kl-lp-outer { transition: none; }
}
`;
function injectCSS() {
  if (document.getElementById(`${ID}-css`)) return;
  const st = document.createElement('style');
  st.id = `${ID}-css`;
  st.textContent = CSS;
  document.head.append(st);
}

// ================================================================== parts the kit lacks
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

/** a bilayer along any centreline (pts: a dense polyline), in the kit membrane's grammar: a core band,
 *  a row of heads on each face and their tails. Kit request: membrane() along a path. */
function bilayer(p, pts, th, tone) {
  const grp = F.g(p, { class: 'fk-bilayer' });
  const r = th * 0.14, step = 2 * r * 1.22, off = th / 2 - r, tlen = (th - 2 * r) / 2 - r * 0.55;
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${fx(x)},${fx(y)}`).join('');
  F.el('path', { d, fill: 'none', stroke: tone.core, 'stroke-width': fx(th - 2 * r), 'stroke-linejoin': 'round' }, grp);
  const nrm = pts.map((_, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L];
  });
  let tl = '', hd = '';
  for (const sg of [-1, 1]) {
    const q = pts.map(([x, y], i) => [x + sg * off * nrm[i][0], y + sg * off * nrm[i][1]]);
    let acc = 0, next = 0;
    for (let i = 1; i < q.length; i++) {
      const seg = Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]);
      while (next <= acc + seg) {
        const u = seg ? (next - acc) / seg : 0, n = nrm[i];
        const hx = q[i - 1][0] + (q[i][0] - q[i - 1][0]) * u, hy = q[i - 1][1] + (q[i][1] - q[i - 1][1]) * u;
        hd += F.circleD(hx, hy, r);
        for (const sx of [-0.32, 0.32]) {
          const bx = hx - n[1] * sx * r - sg * n[0] * r * 0.6, by = hy + n[0] * sx * r - sg * n[1] * r * 0.6;
          tl += `M${fx(bx)},${fx(by)}l${fx(-sg * n[0] * tlen)},${fx(-sg * n[1] * tlen)}`;
        }
        next += step;
      }
      acc += seg;
    }
  }
  F.el('path', { d: tl, fill: 'none', stroke: tone.tail, 'stroke-width': Math.max(0.7, r * 0.22) }, grp);
  F.el('path', { d: hd, fill: tone.head }, grp);
  return grp;
}
/** the centreline of a membrane (y, from x0 to x1) that a granule (centre cx, cy; radius Rg) has fused
 *  with: the bilayer bends up through a fillet of radius rf into the granule's wall and back, leaving
 *  the granule open to the cleft. → { pts, neck: half the opening between the two walls' centres } */
function omega(x0, x1, y, cx, cy, Rg, rf) {
  const fy = y - rf, dx = Math.sqrt((Rg + rf) ** 2 - (cy - fy) ** 2), phi = Math.atan2(cy - fy, dx);
  const pts = [[x0, y]];
  const arc = (ox, oy, rr, a0, a1, n) => { for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; pts.push([ox + rr * Math.cos(a), oy + rr * Math.sin(a)]); } };
  arc(cx - dx, fy, rf, Math.PI / 2, phi, 14);
  arc(cx, cy, Rg, Math.PI + phi, 2 * Math.PI - phi, 60);
  arc(cx + dx, fy, rf, Math.PI - phi, Math.PI / 2, 14);
  pts.push([x1, y]);
  return { pts, neck: dx - rf, fy };
}

/** the centrosome at cell scale: a dark core and a star of microtubules (a hairline, the killer's ink) */
function centrosome(p, { r = 16, ink = ROLE.ink.line }) {
  const grp = F.g(p, { class: 'fk-centrosome' });
  let d = '';
  for (let i = 0; i < 12; i++) {
    const a = i * 30 + (i % 2) * 9, L = r * (i % 3 === 0 ? 1 : i % 3 === 1 ? 0.72 : 0.86);
    const [x1, y1] = F.polar(0, 0, r * 0.22, a), [x2, y2] = F.polar(0, 0, L, a);
    d += `M${fx(x1)},${fx(y1)}L${fx(x2)},${fx(y2)}`;
  }
  F.el('path', { d, fill: 'none', stroke: ink, 'stroke-width': Math.max(0.9, r * 0.07), 'stroke-linecap': 'round', opacity: 0.85 }, grp);
  F.solid(grp, F.circleD(0, 0, r * 0.2), 'cond', { size: r * 0.4, e: 1 });
  return grp;
}

/** LFA-1 (an integrin on the T cell) gripping ICAM-1 (on the target) across the cleft, at nm scale:
 *  one cut edge of the adhesion ring. yA: the T cell's outer face; yB: the target's; s px per nm. */
function adhesionPair(p, { x, yA, yB, s, opacity = null }) {
  const grp = F.g(p, opacity != null ? { opacity } : {});
  const mid = (yA + yB) / 2;
  for (const dx of [-0.9, 0.9]) F.el('line', { x1: x + dx * s, y1: yA - 1.2 * s, x2: x + dx * 0.7 * s, y2: mid - 2.6 * s, stroke: ROLE.rcpt.line, 'stroke-width': Math.max(1.6, 0.55 * s) }, grp);
  F.solid(grp, F.rrect(x, mid - 1.4 * s, 4.2 * s, 2.8 * s, 1.1 * s), 'rcpt', { size: 3 * s, line: true, lw: 1 });
  const n = 3, dh = (yB - mid) / n;
  for (let i = 0; i < n; i++) F.solid(grp, F.rrect(x, yB - dh * (i + 0.5), 2.2 * s, dh - 0.4 * s, 0.9 * s), 'linker', { size: 2.2 * s, line: true, lw: 1 });
  return { grp, head: [x, mid - 1.4 * s], icam: [x, yB - dh * 1.5] };
}

/** a bilayer from x0 to x1 with openings gaps [[centre, width]], as kit membrane segments */
function cutMembrane(p, x0, x1, y, th, mt, gaps) {
  const grp = F.g(p);
  let a = x0;
  for (const [c, w] of [...gaps].sort((u, v) => u[0] - v[0])) { if (c - w / 2 > a) F.membrane(grp, a, c - w / 2, y, th, mt); a = c + w / 2; }
  if (x1 > a) F.membrane(grp, a, x1, y, th, mt);
  return grp;
}
/** a perforin pore in side view: the ring's near wall lines both edges of the opening in the bilayer
 *  (y: the membrane's centre, th: its thickness, w: the opening, sp: perforin's scale) */
function poreSide(p, { x, y, th, w, sp }) {
  const grp = F.g(p, { class: 'fk-pore-side' });
  const rodH = 11 * sp, top = y - th / 2 - rodH * 0.35;
  for (const sg of [-1, 1]) for (const k of [0, 1]) F.perforin(grp, { x: x + sg * (w / 2 + (k + 0.5) * 3.8 * sp), y: top + rodH / 2, s: sp });
  return { grp, top, mouth: [x, top + 2] };
}

/** an apoptotic body: a membrane-wrapped fragment of the dead cell holding condensed chromatin (and,
 *  virion: true, a finished virion: apoptosis stops new virus, it does not dismantle finished ones) */
function fragment(p, { x, y, r, entity = 'healthy', emph = 'subject', seed = 1, chromatin = 1, virion = false }) {
  const q = F.rng(seed * 31 + 3), ph = q() * 6;
  const t = F.tone(entity, emph), grp = F.g(p, { class: 'fk-fragment' });
  F.cellBody(grp, F.blobD(x, y, (a) => r * (1 + 0.06 * Math.sin(3 * a + ph))), t, { size: 2 * r, lw: 1.6 });
  for (let i = 0; i < chromatin; i++) {
    const [cx, cy] = F.polar(x, y, chromatin > 1 ? r * 0.3 : r * 0.08, ph * 60 + i * 140);
    F.solid(grp, F.circleD(cx, cy, r * (chromatin > 1 ? 0.24 : 0.32)), 'cond', { size: r * 0.6, e: 1.4 });
  }
  if (virion) {
    const [vx, vy] = F.polar(x, y, r * 0.48, ph * 60 + 200), vr = Math.max(2.6, r * 0.2);
    F.solid(grp, F.polyD(Array.from({ length: 6 }, (_, i) => F.polar(vx, vy, vr, i * 60 + 30)), true), 'virus', { size: 2 * vr, e: 1 });
  }
  return { grp, x, y, r };
}
/** a fragment the macrophage has engulfed: the apoptotic-body sign inside a phagosome (a hairline ring
 *  in the macrophage's line). Kit request: macrophage({ engulfed }) should draw this. */
function engulfed(p, { x, y, r, mac, entity, seed }) {
  const grp = F.g(p, { class: 'fk-phagosome' });
  F.el('circle', { cx: x, cy: y, r: r * 1.22, fill: F.mix(F.tone('macrophage', 'subject').lit, INK.white, 0.35), stroke: F.tone('macrophage', 'subject').line, 'stroke-width': 1.1 }, grp);
  fragment(grp, { x, y, r, entity, seed, chromatin: 1, emph: 'context' });
  return grp;
}

/** the immunological synapse seen face-on: the receptor cluster in the centre, the release site beside
 *  it, the adhesion ring round both (patchy: a full ring needs ~10 matches, ~3 can kill) */
function faceOn(p, { x, y, R }) {
  const grp = F.g(p, { class: 'fk-synapse-face' });
  F.solid(grp, F.circleD(x, y, R), F.tone('cd8', 'faint'), { size: 2 * R, line: F.tone('cd8', 'subject').line, lw: 1.2 });
  const ring = F.g(grp), core = F.g(grp);
  const q = F.rng(17);
  for (let i = 0; i < 20; i++) {
    const a = -100 + i * 15.5 + (q() - 0.5) * 6;
    if (a > 150 && a < 200) continue;   // a gap: the ring is not yet complete
    const [px, py] = F.polar(x, y, R * (0.74 + (q() - 0.5) * 0.08), a);
    F.dot(ring, px, py, Math.max(3, R * 0.08), 'rcpt');
    F.el('circle', { cx: px, cy: py, r: Math.max(3, R * 0.08), fill: 'none', stroke: ROLE.rcpt.line, 'stroke-width': 1.1 }, ring);
  }
  const cx = x + R * 0.08, cy = y + R * 0.04;
  for (const [u, v, hot] of [[0, 0, 1], [-0.16, -0.1, 0], [0.14, -0.14, 1], [0.18, 0.08, 0], [-0.04, 0.17, 1], [-0.2, 0.1, 0]]) {
    F.dot(core, cx + u * R, cy + v * R, R * 0.07, hot ? 'hot' : 'ink');
  }
  const site = [x - R * 0.36, y + R * 0.24];
  F.granule(grp, { x: site[0], y: site[1], r: R * 0.12 });
  return { grp, ring, core: [cx, cy], site, ringAt: F.polar(x, y, R * 0.74, -40), R };
}

/** the clock HUD: icon, the title in caps, one value line per phase, notes (all pre-drawn, faded) */
function hud(p, { x, y, title, values, notes }) {
  const grp = F.g(p, { class: 'fk-hud' });
  F.el('circle', { cx: x + 12, cy: y + 12, r: 11, fill: 'none', stroke: INK.type2, 'stroke-width': 1.5 }, grp);
  F.el('path', { d: `M${x + 12},${y + 5}V${y + 12}L${x + 17.5},${y + 15.5}`, fill: 'none', stroke: INK.type2, 'stroke-width': 1.5, 'stroke-linecap': 'round' }, grp);
  F.caps(grp, x + 32, y + 9, title, { fill: INK.type2 });
  const vals = values.map((v) => F.text(grp, x + 32, y + 32, v, 'fk-head', { fill: INK.type }));
  const nts = notes.map((ls) => F.lines(grp, x + 32, y + 51, ls, 'fk-note', { fill: INK.type3 }));
  return { grp, vals, notes: nts };
}

// a curved route from a to b (stage px) that stops `stop` short of b; bend: the arc's rise
function routeArc(a, b, stop, bend = 0.2, n = 18) {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(dx, dy) || 1;
  const c = [(a[0] + b[0]) / 2 + (dy / L) * L * bend, (a[1] + b[1]) / 2 - (dx / L) * L * bend];
  const pt = (t) => [(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]];
  const out = [];
  for (let i = 0; i <= n; i++) { const q = pt(i / n); if (Math.hypot(q[0] - b[0], q[1] - b[1]) < stop) break; if (i === 0 || Math.hypot(q[0] - a[0], q[1] - a[1]) > stop * 0.8) out.push(q); }
  return out.length >= 2 ? out : [a, pt(0.5)];
}

// MHC class I pins round a cell: n pins from angle a0, none within `skip` of the contact, `hot` ones
// carrying the foreign peptide. Smaller than the kit's default pins, which grow with the cell.
function pinsOn(p, cell, { n, a0 = -80, hot = [], skip = null, k = 1 }) {
  const grp = F.g(p, { class: 'fk-pins' }), list = [];
  const len = cell.r * 0.13 * k, pr = cell.r * 0.064 * k;
  for (let i = 0; i < n; i++) {
    const deg = a0 + (i * 360) / n;
    if (skip && Math.abs(angDiff(deg * D2R, skip[0] * D2R)) < skip[1] * D2R) continue;
    const [px, py, a] = cell.edge(deg, 0.4);
    const pin = F.mhcPin(grp, { x: px, y: py, ang: a, len, r: pr, role: hot.includes(i) ? 'hot' : 'pep' });
    list.push({ ...pin, deg, hot: hot.includes(i), base: [px, py] });
  }
  return { grp, list };
}
function pdl1On(p, cell, { degs, k = 1 }) {
  const grp = F.g(p, { class: 'fk-pdl1' }), list = [];
  for (const deg of degs) { const [px, py, a] = cell.edge(deg, 0.4); list.push(F.pdl1Pin(grp, { x: px, y: py, ang: a, len: cell.r * 0.12 * k, r: cell.r * 0.05 * k })); }
  return { grp, list };
}

// ================================================================== the figure
export default async function mount(fig, ctx) {
  injectCSS();
  const gsap = ctx.gsap;
  let mode = 'virus';
  let E = null;          // what draw() made, for reset() and the steps
  let stepper = null;
  let st = null;

  const names = F.namer(ctx, { onChange: (rec) => { for (const l of E?.labRoots || []) l.classList.toggle('is-off', !!rec); } });
  const set = (el, vars) => { if (el && (!Array.isArray(el) || el.length)) gsap.set(el, vars); };
  const show = (els, v) => set(els, { autoAlpha: v });

  // ---------------------------------------------------------------- drawing
  function draw(root, L) {
    const G = geom(L.name), T = TXT[mode], A = G.A, cancer = mode === 'cancer';
    const tgtEnt = cancer ? 'cancer' : 'healthy';
    E = { G, L, T, root, labs: [], labRoots: [] };
    root.classList.toggle('kl-closeup', false);

    // --- the scene under its camera
    const sceneOuter = F.g(root, { class: 'kl-scene-outer' });
    const cam = F.g(sceneOuter, { transform: camStr(G.cam.wide) });
    E.cam = cam;
    const back = F.g(cam), mid = F.g(cam), front = F.g(cam), over = F.g(cam);
    E.periph = [];

    // body cells (context; subject versions for step 8, when they respond), each with its own pins
    E.B = A.B.map(([x, y, r, sides, seed]) => {
      const wrap = F.g(back);
      const ctxV = F.healthyCell(F.g(wrap), { x, y, r, sides, seed, emph: 'context' });
      const subV = F.healthyCell(F.g(wrap), { x, y, r, sides, seed, emph: 'subject' });
      const pinsA = pinsOn(wrap, ctxV, { n: 6, a0: -75 });
      const pinsB = pinsOn(wrap, ctxV, { n: 6, a0: -45 });
      const pd = pdl1On(wrap, ctxV, { degs: [-128, -22, 58, 152].map((d) => d + seed * 7) });
      names.add(wrap, { kind: 'body', name: 'Body cell', fill: F.tone('healthy').text, gloss: () => (stepNow() === 7 ? 'Interferon-gamma has reached it: over hours, it comes to show more MHC I and PD-L1.' : 'It shows only self peptides on its MHC I, so the killer passes it by.') });
      E.periph.push(wrap);
      return { wrap, ctx: ctxV.grp.parentNode, sub: subV.grp.parentNode, cell: ctxV, pinsB: pinsB.grp, pd: pd.grp, x, y, r };
    });

    // the next target (context until step 7)
    const [t2x, t2y, t2r] = A.T2;
    const mkTarget = (pp, x, y, r, emph, seed) => (cancer ? F.cancerCell(pp, { x, y, r, seed, emph, mhc: 0 }) : F.healthyCell(pp, { x, y, r, sides: 7, seed, state: 'infected', emph, mhc: 0 }));
    const t2wrap = F.g(back);
    const t2c = mkTarget(F.g(t2wrap), t2x, t2y, t2r, 'faint', cancer ? 5 : 7);
    const t2s = mkTarget(F.g(t2wrap), t2x, t2y, t2r, 'subject', cancer ? 5 : 7);
    const t2dockDeg = A.dock2;
    const t2pins = pinsOn(t2wrap, t2s, { n: 12, a0: -70, hot: [2, 7, 10], skip: [t2dockDeg, 26] });
    const t2pinsB = pinsOn(t2wrap, t2s, { n: 6, a0: -40, skip: [t2dockDeg, 30] });
    const t2pd = pdl1On(t2wrap, t2s, { degs: [-100, -10, 80].map((d) => d + 4) });
    names.add(t2wrap, { kind: 'next', name: () => (stepNow() >= 6 ? 'Next target' : T.target), fill: F.tone(tgtEnt).text, gloss: T.targetCard });
    E.periph.push(t2wrap);
    Object.assign(E, { t2wrap, t2c: t2c.grp.parentNode, t2s: t2s.grp.parentNode, t2pins: t2pins.grp, t2pinsB: t2pinsB.grp, t2pd: t2pd.grp });

    // the first target: alive, rounding up (the kit's apoptotic cell), then fragments
    const [t1x, t1y, t1r] = A.T1;
    const t1wrap = F.g(mid);
    const t1 = mkTarget(F.g(t1wrap), t1x, t1y, t1r, 'subject', cancer ? 3 : 78);
    // the contact: the middle of the flat side nearest the top
    let dockDeg = 270, best = Infinity;
    for (let d = 255; d <= 285; d += 1) { const [ex, ey] = t1.edge(d); const rr = Math.hypot(ex - t1x, ey - t1y); if (rr < best) { best = rr; dockDeg = d; } }
    // self pins all round; the three foreign ones at the contact, where the killer docks on them
    const t1pins = pinsOn(t1wrap, t1, { n: 14, a0: dockDeg + 180, skip: [dockDeg, 40] });
    const t1hot = F.g(t1wrap, { class: 'fk-pins' });
    for (const da of [-28, 0, 28]) { const [px, py, a] = t1.edge(dockDeg + da, 0.4); F.mhcPin(t1hot, { x: px, y: py, ang: a, len: t1.r * 0.13, r: t1.r * 0.064, role: 'hot' }); }
    const t1alive = F.g(t1wrap);
    t1alive.append(t1.grp.parentNode, t1pins.grp, t1hot);
    names.add(t1alive, { kind: 'target', name: T.target, fill: F.tone(tgtEnt).text, gloss: T.targetCard });
    const t1dead = F.g(t1wrap);
    const dead = cancer ? F.cancerCell(t1dead, { x: t1x, y: t1y, r: t1r, seed: 3, state: 'apoptotic', emph: 'subject' })
      : F.healthyCell(t1dead, { x: t1x, y: t1y, r: t1r, sides: 7, seed: 78, state: 'apoptotic', emph: 'subject' });
    names.add(t1dead, { kind: 'dying', name: 'Dying target', gloss: 'Its own apoptosis program is running: it rounds up, its surface blebs and its nucleus breaks up.' });
    E.t1 = t1; E.t1alive = t1alive; E.t1dead = t1dead; E.t1hot = t1hot;
    const deadTop = dead.edge(dockDeg);

    // the macrophage (step 6 on): subject while it clears up, context after
    const [mx, my, mr] = A.M;
    const macWrap = F.g(mid, { 'data-kl': 'mac' });
    const macS = F.macrophage(F.g(macWrap), { x: mx, y: my, r: mr, emph: 'subject', seed: 2 });
    const macC = F.macrophage(F.g(macWrap), { x: mx, y: my, r: mr, emph: 'context', seed: 2 });
    // the engulfed fragment: on the side that faces the target, clear of the nucleus and vacuoles
    const toT1 = Math.atan2(t1y - my, t1x - mx) / D2R;
    const [ex, ey] = F.polar(mx, my, mr * 0.5, toT1 + 22);
    const eng = engulfed(F.g(macWrap), { x: ex, y: ey, r: mr * 0.14, mac: macS, entity: tgtEnt, seed: 9 });
    names.add(macWrap, { kind: 'mac', name: 'Macrophage', fill: F.tone('macrophage').text, gloss: 'It engulfs the fragments. Eating apoptotic cells causes no inflammation.' });
    Object.assign(E, { macWrap, macS: macS.grp.parentNode, macC: macC.grp.parentNode, eng, mac: macS });

    // the fragments, where the target died; one is held at the macrophage's edge
    // the top one sits where the rounded-up cell met the killer, which is still in contact through step 6
    const nT = deadTop[2] * D2R, rTop = 26;
    const fr = [[-10, 22, 46, 2, 2, false], [60, -40, 32, 1, 1, true], [-68, -36, 30, 3, 1, false], [64, 54, 28, 4, 1, false], [-58, 70, 25, 5, 0, false], [8, 96, 21, 6, 1, false],
      [deadTop[0] - Math.cos(nT) * (rTop + 1) - t1x, deadTop[1] - Math.sin(nT) * (rTop + 1) - t1y, rTop, 7, 1, false]];
    const fragG = F.g(mid);
    const frags = fr.map(([dx, dy, r, sd, ch, v]) => fragment(fragG, { x: t1x + dx, y: t1y + dy, r, seed: sd, chromatin: ch, virion: v && !cancer, entity: tgtEnt }));
    const [hx, hy] = macS.edge(toT1, 0);
    const held = fragment(fragG, { x: hx + Math.cos(toT1 * D2R) * 20, y: hy + Math.sin(toT1 * D2R) * 20, r: 20, seed: 8, entity: tgtEnt });
    // one more, already inside: it starts here and moves in during step 6
    const goer = fragment(F.g(mid), { x: t1x - 96, y: t1y + 30, r: mr * 0.14, seed: 9, entity: tgtEnt });
    names.add(fragG, { kind: 'frag', name: 'Apoptotic fragments', gloss: cancer ? 'Membrane-wrapped pieces of the dead cell. Nothing spills out.' : 'Membrane-wrapped pieces of the dead cell; finished virions stay inside. Nothing spills out.' });
    Object.assign(E, { fragG, frags, held, goer, goerTo: [ex - (t1x - 96), ey - (t1y + 30)] });

    // --- the killer: one wrapper moved along its route; bodies cross-faded at each pose
    const n1 = t1.edge(dockDeg);
    const nrm = n1[2] * D2R;
    const contact = [n1[0], n1[1]];
    const at = (d) => [contact[0] + Math.cos(nrm) * d, contact[1] + Math.sin(nrm) * d];
    const touchT1 = at(RK * 1.42), dockT1 = at(RK * DOCK);
    // step 6: still in contact with the rounded-up (shrunken) cell, no longer pressed flat
    const kD = [deadTop[0] + Math.cos(deadTop[2] * D2R) * RK * 1.42, deadTop[1] + Math.sin(deadTop[2] * D2R) * RK * 1.42];
    const c2 = t2s.edge(t2dockDeg), n2 = c2[2] * D2R;
    const touchT2 = [c2[0] + Math.cos(n2) * RK * 1.42, c2[1] + Math.sin(n2) * RK * 1.42];
    const dockT2 = [c2[0] + Math.cos(n2) * RK * DOCK, c2[1] + Math.sin(n2) * RK * DOCK];
    const probes = A.probes.map(([bi, deg]) => { const B = E.B[bi].cell; const [px, py, a] = B.edge(deg); return [px + Math.cos(a * D2R) * RK * 1.32, py + Math.sin(a * D2R) * RK * 1.32]; });
    const route = [A.K0, ...probes, touchT1];
    const kWrap = F.g(front, { class: 'kl-killer' });
    const polT1 = (n1[2] + 180) % 360, polT2 = (c2[2] + 180) % 360;
    const toT2 = Math.atan2(touchT2[1] - touchT1[1], touchT2[0] - touchT1[0]) / D2R;
    const body = (fn) => { const w = F.g(kWrap); fn(w); return w; };
    const bPatrol = body((w) => F.tCell(w, { x: 0, y: 0, r: RK, kind: 'cd8', state: 'activated', polarity: -8 }));
    let touchBody = null;
    const bTouch = body((w) => { touchBody = F.tCell(w, { x: 0, y: 0, r: RK, kind: 'cd8', state: 'activated', polarity: polT1, granules: false }); });
    const bDock = body((w) => { const g2 = F.g(w, { transform: `translate(${fx(-dockT1[0])},${fx(-dockT1[1])})` }); E.dk1 = dockedKiller(g2, { x: dockT1[0], y: dockT1[1], r: RK, on: t1, pol: polT1 }); });
    const bLeave = body((w) => F.tCell(w, { x: 0, y: 0, r: RK, kind: 'cd8', state: 'activated', polarity: toT2, granules: false }));
    const bDock2 = body((w) => { const g2 = F.g(w, { transform: `translate(${fx(-dockT2[0])},${fx(-dockT2[1])})` }); E.dk2 = dockedKiller(g2, { x: dockT2[0], y: dockT2[1], r: RK, on: t2s, pol: polT2 }); });
    const kBodies = [bPatrol, bTouch, bDock, bLeave, bDock2];
    // inside: the centrosome and eight granules, in poses relative to the killer's centre
    const inner = F.g(kWrap);
    const cs = F.g(inner);
    centrosome(cs, { r: RK * 0.3 });
    const grs = Array.from({ length: 8 }, () => { const gg = F.g(inner); F.granule(gg, { x: 0, y: 0, r: RK * 0.1 }); return gg; });
    const along = (dir, u, v) => { const a = dir * D2R; return [Math.cos(a) * u - Math.sin(a) * v, Math.sin(a) * u + Math.cos(a) * v]; };
    const scat = [[0.58, -0.55], [0.82, -0.12], [0.8, 0.32], [0.5, 0.62], [-0.12, 0.88], [-0.1, -0.9], [0.62, 0.05], [0.3, -0.24]];
    // the cluster at the synapse, as [depth behind the flattened face, sideways] (× RK)
    const clus = [[0.5, 0.36], [0.28, 0.46], [0.19, -0.2], [0.19, -0.44], [0.46, -0.6], [0.64, -0.26], [0.64, 0.16], [0.34, 0.14]];
    const pose = (dir, kind, face = 0) => ({
      cs: kind === 'scat' ? along(dir, -0.75 * RK, 0.42 * RK) : along(dir, face - 0.36 * RK, 0),
      gr: kind === 'scat' ? scat.map(([u, v]) => along(dir, u * RK, v * RK)) : clus.map(([u, v]) => along(dir, face - u * RK, v * RK)),
    });
    // the dock poses sit in each docked killer's frame: its centre is the dock point, the wrapper's is too
    const P = { scat: pose(polT1, 'scat'), dock: pose(polT1, 'clus', E.dk1.faceDist - 2), leave: pose(toT2, 'scat'), dock2: pose(polT2, 'clus', E.dk2.faceDist - 2) };
    names.add(inner, { kind: 'granules', name: 'Centrosome and granules', fill: F.tone('cd8').text, gloss: 'The centrosome is the hub of the microtubules; the granules, sacs of perforin and granzymes, travel along them.' });
    for (const b of kBodies) names.add(b, { kind: 'killer', name: 'Killer T cell', fill: F.tone('cd8').text, gloss: () => (stepNow() >= 5 ? 'Unharmed: perforin spares the killer, and it moves on to its next target.' : 'An activated CD8 T cell. It kills cells that show its peptide on MHC class I.') });
    // the two granules that fuse with the membrane in step 4, as domes on the flattened face, beside
    // the matches (the receptors are left of centre, the release site right of it)
    const faceIn = E.dk1.faceDist - 1.7;
    const domes = [0.2, 0.42].map((v) => { const [dx, dy] = along(polT1, faceIn, -v * RK); const gg = F.g(kWrap); F.granule(gg, { x: dx, y: dy, r: RK * 0.12, docked: true, dir: 1 }); return gg; });
    // the contact in section: the three matches under the face (MHC I with the foreign peptide, the
    // receptors' partners) and the adhesion ring's bridges across the cleft at both ends of the face
    const faceDeg = E.dk1.face.map(([fx0, fy0]) => angDiff(Math.atan2(fy0 - t1y, fx0 - t1x), dockDeg * D2R) / D2R);
    const span = Math.min(...faceDeg.map(Math.abs));
    const bridges = F.g(front), bridgePts = [];
    for (const sg of [-1, 1]) for (const k of [0, 1]) {
      const [px, py, a] = t1.edge(dockDeg + sg * (span - 2.5 - k * 4.5), 0);
      const n = a * D2R, cx = px + Math.cos(n) * GAP / 2, cy = py + Math.sin(n) * GAP / 2;
      F.solid(bridges, F.rrect(cx, cy, 3.4, GAP + 2, 1.4), 'rcpt', { size: 3.4, e: 0.8, line: ROLE.rcpt.line, lw: 0.8, rot: a + 90, attrs: { transform: `rotate(${fx(a + 90)} ${fx(cx)} ${fx(cy)})` } });
      bridgePts.push([cx, cy]);
    }
    names.add(bridges, { kind: 'ring', name: 'Adhesion ring', gloss: 'LFA-1 on the T cell gripping ICAM-1 on the target, all around the contact: it seals the cleft.', pad: 10 });
    const cleftG = F.g(front);
    for (const da of [-8, -2, 4]) { const [px, py, a] = t1.edge(dockDeg + da, 0.4); F.mhcPin(cleftG, { x: px, y: py, ang: a, len: GAP * 0.3, r: GAP * 0.27, role: 'hot' }); }
    names.add(cleftG, { kind: 'cleftHot', name: T.hotPin, fill: ROLE.hot.text, gloss: 'Under the contact, bound by the killer’s receptors.', pad: 8 });
    Object.assign(E, { kWrap, kBodies, bPatrol, bTouch, bDock, bLeave, bDock2, touchBody, inner, cs, grs, domes, bridges, bridgePts, cleftG, P, route, touchT1, dockT1, kD, touchT2, dockT2, contact, dockDeg });

    // IFN-gamma dimers (step 8), spreading from the killer on its second target. Each dimer is named on
    // its own: one named group would lay a hit pad over the whole tissue
    const ifnG = F.g(over);
    E.ifn = [];
    // dense at the killer's edge, sparser with distance: ring 0 hugs its outline, the rest are circles
    // whose spacing grows faster than their radius
    const src = dockT2, dk2 = E.dk2;
    const blockers = [...A.B.map(([x, y, r]) => [x, y, r + 22]), [t2x, t2y, t2r + 22], [t1x, t1y, t1r * 0.9], [mx, my, mr + 10]];
    const inKiller = (x, y, m) => { const [ex, ey] = dk2.edge(Math.atan2(y - src[1], x - src[0]) / D2R); return Math.hypot(x - src[0], y - src[1]) < Math.hypot(ex - src[0], ey - src[1]) + m; };
    const keep = ifnKeep(L.name);
    const ifnName = { kind: 'ifn', name: 'Interferon-gamma', fill: F.tone('cd8').text, gloss: 'A cytokine the killer secretes while it is in contact. It spreads widely through the tissue.' };
    const rings = [[0, 9], [2.3, 9], [3.3, 9], [4.6, 9], [6.2, 9], [8.2, 10], [10.6, 10], [13.4, 11]];
    rings.forEach(([k, n], ring) => {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 360 + ring * 23 + (ring ? 0 : 10);
        let x, y;
        if (!ring) { const [ex, ey] = dk2.edge(a); const L0 = Math.hypot(ex - src[0], ey - src[1]) || 1; [x, y] = [ex + ((ex - src[0]) / L0) * 22, ey + ((ey - src[1]) / L0) * 22]; } else [x, y] = F.polar(src[0], src[1], k * RK + (i % 2) * 18, a);
        if (blockers.some(([bx, by, br]) => Math.hypot(x - bx, y - by) < br) || inKiller(x, y, 14)) continue;
        const [sx, sy] = toStage(G.cam.wide, [x, y]);
        if (sx < 14 || sx > (G.col ? G.col - 70 : L.w - 14) || sy < 52 || sy > (G.below ? G.below - 20 : L.h - 14)) continue;
        if (keep.some(([x0, y0, x1, y1]) => sx > x0 && sx < x1 && sy > y0 && sy < y1)) continue;
        const dg = F.g(ifnG);
        F.ifng(dg, { x, y, r: 9 });
        names.add(dg, ifnName);
        E.ifn.push({ g: dg, d: [src[0] - x, src[1] - y], ring, at: [sx, sy] });
      }
    });
    E.ifnG = ifnG;

    // --- the loupe (loupe steps); its labels go with it, so the phone peek hides both
    const lpOuter = F.g(root, { class: 'kl-lp-outer' });
    const lpFade = F.g(lpOuter);
    const sc = toStage(G.cam.small, contact);
    const lp = F.loupe(lpFade, { cx: G.lp.cx, cy: G.lp.cy, r: G.lp.r, from: G.replace ? null : { x: sc[0], y: sc[1], r: 12 }, k: 1, layout: L.name });
    E.lp = lp; E.lpFade = lpFade;
    E.c2 = match(lp, G, T, cancer);
    E.c4 = synapse(lp, G, cancer);

    // --- labels, per step
    const labRoot = F.g(root, { class: 'kl-labs' });
    const lpLabRoot = F.g(lpOuter, { class: 'kl-labs' });
    E.labRoots = [labRoot, lpLabRoot];
    for (let i = 0; i < 8; i++) E.labs.push(F.g(CAM[i] === 'small' ? lpLabRoot : labRoot));
    drawLabels(E, G, T, cancer, tgtEnt);

    // --- the HUD and the stage tags
    const hudG = F.g(root);
    E.hud = hud(hudG, { x: G.hud[0], y: G.hud[1], title: G.phone && L.name === 'compact' ? 'Since pores opened' : 'Time since pores opened', values: CLOCK, notes: [['Pores open as soon as ~30 s', 'after the T cell’s calcium signal'], ['Repair begins within ~20 s']] });
    E.tagA = F.note(root, G.tag[0], G.tag[1], 'Not to scale', { anchor: 'end' });
    E.tagB = F.note(root, G.tag[0], G.tag[1], 'Not to scale · Time compressed', { anchor: 'end' });

    // --- the phone's peek button (loupe steps): a thumbnail of the two cells
    E.peek = null;
    if (G.replace) E.peek = peekButton(root, G.peek);
    syncPeek();
    // the kit numbers labels from one page-wide counter (labels.js), so their ids depend on which figure
    // drew first; renumber them per figure, in drawing order (kit request: ids from the root, like uid())
    const ids = new Map();
    for (const n of root.querySelectorAll('[data-fk-label]')) {
      const o = n.getAttribute('data-fk-label');
      if (!ids.has(o)) ids.set(o, `${ID}-l${ids.size + 1}`);
      n.setAttribute('data-fk-label', ids.get(o));
    }
  }

  // ---------------------------------------------------------------- the loupe's two views
  // step 2: the match. TCR head to head on the foreign peptide; CD8 on α3; self MHCs either side.
  function match(lp, G, T, cancer) {
    const I = lp.inner, R = lp.R, s = G.s2, th = SYN.th * s;
    const grp = F.g(I);
    const yT = -(SYN.gap * s) / 2 - th / 2, yTf = yT + th / 2, yCf = yTf + SYN.gap * s, yC = yCf + th / 2;
    const tgt = cancer ? 'cancer' : 'healthy';
    F.el('rect', { x: -R, y: -R, width: 2 * R, height: R + yT, fill: F.tone('cd8').wash, class: 'fk-ground' }, grp);
    F.el('rect', { x: -R, y: yC, width: 2 * R, height: R - yC, fill: F.tone(tgt).wash, class: 'fk-ground' }, grp);
    F.membrane(grp, -R, R, yT, th, F.membraneTone('cd8', 'subject'));
    F.membrane(grp, -R, R, yC, th, F.membraneTone(tgt, 'subject'));
    const selfs = [];
    for (const x of [-0.69 * R, 0.69 * R]) {
      const sg = F.g(grp);
      F.tcr(sg, { x, y: yTf, s, dir: 1, labels: false, emph: 'context', lift: 3 });
      selfs.push({ g: sg, m: F.mhc1(sg, { x, y: yCf, s, dir: -1, peptide: 'self', labels: false, emph: 'context' }) });
    }
    const x0 = 0.04 * R;
    const mg = F.g(grp), tg = F.g(grp, { 'data-kl': 'tcr' }), c8g = F.g(grp);
    const m = F.mhc1(mg, { x: x0, y: yCf, s, dir: -1, peptide: 'foreign', labels: false });
    const tc = F.tcr(tg, { x: x0, y: yTf, s, dir: 1, labels: false });
    // the fit as attributes to tween (setLift() is a call, which a stepper's seek would skip):
    // the receptor's outer part and its two stalks, lifted 2.4 nm off the peptide and seated
    const lines = [...tg.querySelectorAll('line')];
    const snap = () => ({ outer: tc.outer.getAttribute('transform'), y2: lines.map((l) => l.getAttribute('y2')) });
    tc.setLift(2.4); const up = snap();
    tc.setLift(0); const down = snap();
    const fit = { outer: tc.outer, up: up.outer, down: down.outer, lines: lines.map((l, k) => ({ l, up: up.y2[k], down: down.y2[k] })).filter((q) => q.up !== q.down) };
    const c8 = F.cd8(c8g, { beside: m, y: yTf, s, dir: 1, labels: false });
    const pk = m.at.peptide[Math.floor(m.at.peptide.length / 2)] || m.at.groove;
    const rec = F.recognition(grp, { x: pk[0], y: pk[1] - 4, r: Math.max(18, 4.9 * s), line: 'cd8', ang: 12, chipR: Math.max(8, 1.2 * s) });
    names.add(tg, { kind: 'tcr', name: 'T-cell receptor', fill: ROLE.ink.text, gloss: 'Chains α and β; six loops at its tip read the peptide together with its MHC.', pad: 6 });
    names.add(mg, { kind: 'mhcHot', name: T.pep, fill: ROLE.hot.text, gloss: 'The match: the receptor fits this peptide in this MHC.', pad: 6 });
    names.add(c8g, { kind: 'cd8', name: 'CD8', fill: ROLE.ink.text, gloss: 'The co-receptor. It grips the side (α3) of the same MHC I and steadies the contact.', pad: 6 });
    for (const q of selfs) names.add(q.g, { kind: 'mhcSelf', name: 'Self peptide on MHC I', gloss: 'From the cell’s own proteins: the receptor does not fit, so it reads nothing.', pad: 6 });
    return { grp, tc, m, c8, pk, rec, selfs, yTf, yCf, yC, s, fit };
  }

  // steps 4–5: the synapse at work. All x in nm from the loupe's centre; s px per nm.
  function synapse(lp, G, cancer) {
    const I = lp.inner, R = lp.R, s = G.s4;
    const grp = F.g(I);
    const th = SYN.th * s, yT = -(SYN.gap * s) / 2 - th / 2 - 0.04 * R, yTf = yT + th / 2, yCf = yTf + SYN.gap * s, yC = yCf + th / 2, sp = s * 0.42;
    const X = (nm) => nm * s;
    const tgt = cancer ? 'cancer' : 'healthy';
    const mtT = F.membraneTone('cd8', 'subject'), mtC = F.membraneTone(tgt, 'subject');
    F.el('rect', { x: -R, y: -R, width: 2 * R, height: R + yT, fill: F.tone('cd8').wash, class: 'fk-ground' }, grp);
    F.el('rect', { x: -R, y: yC, width: 2 * R, height: R - yC, fill: F.tone(tgt).wash, class: 'fk-ground' }, grp);
    const xG = X(-6.5), gr = 4.6 * s, xP = X(26.5), xB = X(13), wP = 5.2 * s;
    // the fused granule: the T cell's membrane bends up into the granule's wall, open to the cleft
    const cyG = yT - gr * 1.05, om = omega(-R, R, yT, xG, cyG, gr, th * 0.65);
    const pale = F.mix(ROLE.pay.lit, INK.paper, 0.8);
    // the T cell's membrane: whole, then fused with the granule
    const memT0 = F.membrane(F.g(grp), -R, R, yT, th, mtT);
    const lumen = F.g(grp);
    F.el('path', { d: F.circleD(xG, cyG, gr), fill: pale }, lumen);
    F.el('rect', { x: xG - om.neck, y: cyG, width: 2 * om.neck, height: om.fy - cyG, fill: pale }, lumen);
    const memT1 = bilayer(grp, om.pts, th, mtT);
    // the target's membrane: whole, then opened by pore A, by A and B (step 5), then B alone (A resealed)
    const memC0 = F.membrane(F.g(grp), -R, R, yC, th, mtC);
    const cut = (xs) => {
      const g0 = F.g(grp);
      cutMembrane(g0, -R, R, yC, th, mtC, xs.map((x) => [x, wP + 7.6 * sp]));
      for (const x of xs) F.el('rect', { x: x - wP / 2, y: yCf - 1, width: wP, height: th + 2, fill: F.tone(tgt).wash }, g0);
      return g0;
    };
    const memC1 = cut([xP]), memC2 = cut([xP, xB]), memC3 = cut([xB]);
    // the adhesion ring, cut in section at both edges
    const adG = F.g(grp);
    const ad = [-35, 35].map((nm) => adhesionPair(adG, { x: X(nm), yA: yTf, yB: yCf, s, opacity: 0.92 }));
    // the receptor cluster (context here)
    const rcG = F.g(grp);
    F.tcr(rcG, { x: X(-24), y: yTf, s, dir: 1, labels: false, emph: 'context' });
    const rm = F.mhc1(rcG, { x: X(-24), y: yCf, s, dir: -1, peptide: 'foreign', labels: false, emph: 'context' });
    F.cd8(rcG, { beside: rm, y: yTf, s, dir: 1, labels: false, emph: 'context', role: 'rcpt' });
    // granules: two more inside, and the one that fuses (a sphere, then open to the cleft)
    const back2 = F.g(grp, { opacity: 0.5 });
    F.granule(back2, { x: xG - 8 * s, y: yT - 11 * s, r: gr * 0.8 });
    F.granule(back2, { x: xG + 6 * s, y: yT - 14 * s, r: gr * 0.7 });
    const sphere = F.g(grp);
    F.granule(sphere, { x: xG, y: cyG, r: gr + th * 0.25 });
    // what is still inside the fused granule: a perforin in it and a granzyme leaving through its mouth
    const still = F.g(grp);
    F.perforin(still, { x: xG + 1.4 * s, y: cyG - 0.6 * s, ang: 24, s: sp });
    F.granzyme(still, { x: xG - 0.3 * s, y: yT + th * 0.3, s: sp * 0.85 });
    // step 5: the path granzymes take through the pore still open (B); drawn under them
    const path = F.g(grp);
    F.arrow(path, [[xB - 3 * s, yCf - 6 * s], [xB, yCf - 2 * s], [xB, yC + th], [xB + 2 * s, yC + 6.5 * s]], { color: INK.lead, w: 1.1, head: 6 });
    // released into the cleft: free perforin rods and granzyme diamonds (each in its own group)
    const mouth = [xG, yTf + 2];
    const free = [[-9, 4.5, 'gz'], [-4, 7, 'pf', 18], [-11, 11, 'gz'], [-1.5, 12.5, 'gz'], [-7, 14.6, 'pf', -12], [1, 4.2, 'gz'], [-4.5, 10.8, 'gz']];
    const gzs = [], pfs = [];
    for (const [nx, ny, k, a] of free) {
      const px = X(nx), py = yTf + ny * s, gg = F.g(grp);
      if (k === 'gz') { F.granzyme(gg, { x: px, y: py, s: sp * 0.85 }); gzs.push({ g: gg, at: [px, py] }); } else { F.perforin(gg, { x: px, y: py, ang: a, s: sp }); pfs.push({ g: gg, at: [px, py] }); }
    }
    // perforin on the target: 1 single molecules bind, 2 they gather into a ring (B), 3 a ring inserts (A)
    const rodH = 11 * sp, onY = yCf - rodH / 2;
    const b1 = F.g(grp), b1x = [X(4), X(7.5)];
    for (const bx of b1x) F.perforin(b1, { x: bx, y: onY, s: sp });
    const b2 = F.g(grp), b2x = [];
    for (let i = 0; i < 5; i++) { const bx = xB + (i - 2) * 3.5 * sp; b2x.push(bx); F.perforin(F.g(b2, { opacity: i % 2 ? 0.72 : 1 }), { x: bx, y: onY, s: sp }); }
    const poreG = F.g(grp), poreGB = F.g(grp);
    poreSide(poreG, { x: xP, y: yC, th, w: wP, sp });
    poreSide(poreGB, { x: xB, y: yC, th, w: wP, sp });
    // step 5: where three granzymes go: through A before it reseals, through B, and into B
    const inside = [[xP - 1.2 * s, yC + 9 * s], [xB + 4.5 * s, yC + 14 * s]], inB = [xB, yC];
    const below = yC + th / 2 + 16;
    names.add(adG, { kind: 'lfa', name: 'LFA-1 and ICAM-1', gloss: 'The adhesion ring, in section: LFA-1 on the T cell grips ICAM-1 on the target. In life it spans a wider gap than the receptor.', pad: 6 });
    names.add(rcG, { kind: 'rc', name: 'Receptor cluster', fill: ROLE.ink.text, gloss: 'T-cell receptors bound to peptide on MHC I, with CD8, in the middle of the contact.', pad: 6 });
    for (const q of [lumen, still]) names.add(q, { kind: 'gran', name: 'Granule', fill: ROLE.pay.text, gloss: 'Fused with the T cell’s membrane beside the receptors, inside the ring: it opens into the cleft and its contents leave.', pad: 6 });
    names.add(sphere, { kind: 'gran', name: 'Granule', fill: ROLE.pay.text, gloss: 'A sac of perforin and granzymes, about to fuse with the membrane.', pad: 6 });
    for (const q of [b1, b2]) names.add(q, { kind: 'pf', name: 'Perforin', fill: ROLE.pay.text, gloss: 'Binds the target’s membrane as single molecules, gathers into a ring of about 20–24 and inserts as a pore.', pad: 8 });
    for (const q of [poreG, poreGB]) names.add(q, { kind: 'pore', name: 'Perforin pore', fill: ROLE.pay.text, gloss: 'An opening through the target’s membrane, lined by perforin.', pad: 8 });
    for (const q of gzs) names.add(q.g, { kind: 'gz', name: 'Granzymes', fill: ROLE.pay.text, gloss: 'Proteases: enzymes that cut other proteins. Inside the target they switch on its apoptosis program.', pad: 8 });
    return {
      grp, memT0, memT1, memC0, memC1, memC2, memC3, adG, ad, rcG, back2, sphere, fused: [lumen, still], gzs, pfs, mouth, b1, b2, poreG, poreGB, inside, inB, path,
      granule: [xG + gr * 0.62, cyG - gr * 0.62], b1at: [(b1x[0] + b1x[1]) / 2, below], b2at: [xB, below], poreAt: [xP, below],
      xP, xB, yC, yCf, th, s, sp,
    };
  }

  // ---------------------------------------------------------------- the phone's peek button
  function peekButton(root, [x, y]) {
    const btn = F.g(root, { class: 'kl-peekbtn', role: 'button', tabindex: '0', 'aria-label': 'Show the cells', 'aria-pressed': 'false' });
    const size = 48;
    F.el('rect', { x: x - 2, y: y - 2, width: size + 4, height: size + 4, fill: 'transparent' }, btn);
    F.el('rect', { x, y, width: size, height: size, rx: 8, fill: INK.paper, stroke: INK.lead, 'stroke-width': 1.2, class: 'kl-peek-frame' }, btn);
    const thumb = F.g(btn);
    const cx = x + size / 2, cy = y + size / 2;
    if (mode === 'cancer') F.cancerCell(thumb, { x: cx, y: cy + 8, r: 13, seed: 3 });
    else F.healthyCell(thumb, { x: cx, y: cy + 8, r: 13, sides: 7, seed: 6, state: 'infected' });
    F.tCell(thumb, { x: cx, y: cy - 12, r: 8, kind: 'cd8', state: 'resting' });
    const t1 = F.caps(btn, x - 8, y + 29, 'Cells', { anchor: 'end', fill: INK.type2 });
    t1.classList.add('kl-peek-t1');
    const t2 = F.caps(btn, x - 8, y + 29, 'Close-up', { anchor: 'end', fill: INK.type2 });
    t2.classList.add('kl-peek-t2');
    ctx.on(btn, 'click', (e) => { e.stopPropagation(); togglePeek(); });
    ctx.on(btn, 'keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); togglePeek(); } });
    return btn;
  }
  let peeking = false;
  function syncPeek() {
    const root = st?.root || E?.root;
    root?.classList.toggle('kl-peek', peeking);
    if (E?.peek) {
      E.peek.setAttribute('aria-pressed', String(peeking));
      E.peek.setAttribute('aria-label', peeking ? 'Back to the close-up' : 'Show the cells');
    }
  }
  function togglePeek(on = !peeking) {
    peeking = on;
    names.hide();
    syncPeek();
    if (ctx.reducedMotion) names.sync(); // no transition runs, so no transitionend will sync
    ctx.announce(on ? 'Showing the cells' : 'Showing the close-up');
  }

  // ---------------------------------------------------------------- labels (drawn hidden; steps fade them)
  function drawLabels(E, G, T, cancer, tgtEnt) {
    const { lp, c2, c4, labs, L } = E;
    const cam = (i) => G.cam[CAM[i]];
    const S = (i, pt) => toStage(cam(i), pt);
    const KT = F.tone('cd8').text, pay = ROLE.pay.text, tgtText = F.tone(tgtEnt).text;
    const B = E.B, A = G.A;
    const keyRows = (p, x, y, items, o = {}) => {
      if (!G.key.cols) return F.key(p, x, y, items, { chars: G.key.chars, gap: 6, ...o });
      const half = Math.ceil(items.length / 2);
      const y1 = F.key(p, x, y, items.slice(0, half), { chars: G.key.chars, gap: 6 });
      const y2 = F.key(p, x + G.key.colW, y, items.slice(half).map((it, k) => ({ ...it, n: it.n ?? half + k + 1 })), { chars: G.key.chars, gap: 6 });
      return Math.max(y1, y2);
    };
    const badge = (p, pt, n, fill, off = [0, 0]) => F.badge(p, pt[0] + off[0], pt[1] + off[1], n, { fill });
    // the parts of the killer and the targets on stage, per camera
    const t1Edge = (i, deg, out = 0) => S(i, E.t1.edge(deg, out));
    const kAt = (i, pos, off = [0, 0]) => S(i, [pos[0] + off[0], pos[1] + off[1]]);

    // ---- step 1: patrol
    {
      const p = labs[0], i = 0;
      const b0 = B[0], b1 = B[1];
      const bEdge = (b, deg) => S(i, b.cell.edge(deg, 2));
      if (!G.phone) {
        F.label(p, { x: 40, y: 330, name: 'Body cells', gloss: ['self peptides only:', 'it checks, then moves on'], fill: INK.type, to: [bEdge(b1, 120), bEdge(b0, -120)] });
        F.label(p, { x: 556, y: 452, name: T.target, gloss: [cancer ? 'a few mutant peptides' : 'a few viral peptides'], fill: tgtText, to: t1Edge(i, 25, 3) });
        F.label(p, { x: 520, y: 104, name: 'Killer T cell', gloss: ['checks each cell’s MHC I'], fill: KT, to: kAt(i, E.touchT1, [RK * 0.5, -RK * 0.8]) });
        legend(p, G.col - 40, 196);
      } else {
        const items = [
          { name: 'Killer T cell', gloss: 'checks each cell’s MHC I', fill: ROLE.ink.lit },
          { name: 'Body cells', gloss: 'self peptides only: it moves on', fill: INK.type2 },
          { name: T.target, gloss: cancer ? 'a few mutant peptides' : 'a few viral peptides', fill: tgtText },
        ];
        badge(p, kAt(i, E.touchT1, [-RK * 1.3, -RK * 0.6]), 1, ROLE.ink.lit);
        badge(p, bEdge(G.name === 'compact' ? B[0] : b1, G.name === 'compact' ? -30 : 10), 2, INK.type2, [12, 0]);
        if (G.name !== 'compact') badge(p, bEdge(b0, -20), 2, INK.type2, [12, 0]);
        badge(p, t1Edge(i, 20, 4), 3, tgtText, [12, 0]);
        const y = keyRows(p, G.key.x, G.key.y, items);
        legend(p, G.key.x, y + 10, true);
      }
    }
    // the pin legend: what the killer reads
    function legend(p, x, y, narrow = false) {
      F.caps(p, x, y, 'What the killer reads', { fill: INK.type2 });
      const rows = [['pep', 'MHC I + self peptide', 'on every cell'], ['hot', T.hotPin, T.hotGloss]];
      rows.forEach(([role, name, gl], k) => {
        const yy = y + 34 + k * (narrow ? 46 : 52);
        F.mhcPin(p, { x: x + 4, y: yy + 10, ang: -90, len: 12, r: 7, role });
        F.el('line', { x1: x - 4, y1: yy + 10, x2: x + 12, y2: yy + 10, stroke: INK.lead, 'stroke-width': 1.4 }, p);
        F.label(p, { x: x + 26, y: yy - 2, name, gloss: [gl], fill: role === 'hot' ? ROLE.hot.text : INK.type });
      });
      F.note(p, x, y + 34 + 2 * (narrow ? 46 : 52) - 6, 'A real cell shows many thousands');
    }

    // ---- step 2: the match (loupe)
    {
      const p = labs[1];
      const sm = (pt) => toStage(G.cam.small, pt);
      if (!G.replace) {
        const top = sm([E.touchT1[0], E.touchT1[1] - RK * 1.55]), bot = sm([E.t1.x, E.t1.y + E.t1.r]);
        F.caps(p, top[0], top[1] - 6, 'Killer T cell', { anchor: 'middle', fill: KT });
        F.caps(p, bot[0], bot[1] + 26, T.target, { anchor: 'middle', fill: tgtText });
      }
      const R = lp.R;
      F.caps(p, G.lp.cx, G.lp.cy - G.lp.r + (G.phone ? 30 : 44), 'Killer T cell', { anchor: 'middle', fill: KT });
      F.caps(p, G.lp.cx, G.lp.cy + G.lp.r - (G.phone ? 18 : 30), T.target, { anchor: 'middle', fill: tgtText });
      const tcAt = [c2.tc.at.cb[0] + 3 * c2.s, c2.tc.at.cb[1] + 2.4 * c2.s];
      const selfAt = [c2.selfs[0].m.at.groove[0] + 0.4 * c2.s, c2.selfs[0].m.at.groove[1] + 3.6 * c2.s];
      // CD8's head (its two domains) sits between α3 and the cleft's left: name it from below, where
      // nothing else stands, so the leader cannot read as pointing at α3
      const c8h = c2.c8.at.head, c8a = [c8h[0] - 1.35 * c2.s, c8h[1] + 1.2 * c2.s];
      if (!G.phone) {
        const x = G.col;
        F.label(p, { x, y: 150, name: 'T-cell receptor', gloss: ['fits the peptide'], fill: ROLE.ink.text, to: lp.map(...tcAt) });
        F.label(p, { x, y: 236, name: T.pep, gloss: [T.pepGloss], fill: ROLE.hot.text, to: lp.map(c2.pk[0] + 2.4 * c2.s, c2.pk[1] + 0.2 * c2.s) });
        F.label(p, { x: G.lp.cx - 0.36 * R, y: G.lp.cy + 0.54 * R, name: 'CD8', gloss: ['grips the side of', 'the same MHC I'], fill: ROLE.ink.text, to: lp.map(...c8a) });
        F.label(p, { x: G.lp.cx - 0.83 * R, y: G.lp.cy + 0.54 * R, name: 'Self peptides', gloss: ['no fit: passed over'], fill: INK.type, to: lp.map(...selfAt) });
        readout(p, x, 360, 30, 6);
      } else {
        badge(p, lp.map(...tcAt), 1, ROLE.ink.lit, [16, -10]);
        badge(p, lp.map(c2.pk[0], c2.pk[1]), 2, ROLE.hot.lit, [-30, -4]);
        badge(p, lp.map(c8h[0] - 2.6 * c2.s, c8h[1]), 3, ROLE.ink.lit, [-11, 0]);
        badge(p, lp.map(...selfAt), 4, INK.type2, [0, 16]);
        const items = [
          { name: 'T-cell receptor', gloss: 'fits the peptide', fill: ROLE.ink.lit },
          { name: T.pep, gloss: T.pepGloss, fill: ROLE.hot.lit },
          { name: 'CD8', gloss: 'grips the side of the same MHC I', fill: ROLE.ink.lit },
          { name: 'Self peptides', gloss: 'no fit: passed over', fill: INK.type2 },
        ];
        const ky = G.key.y + (G.replace ? 0 : 0);
        const y = keyRows(p, G.key.x, ky, items);
        readout(p, G.key.x, y + 14, 30, G.name === 'compact' ? 6 : 7);
      }
    }
    function readout(p, x, y, cols, cell) {
      F.caps(p, x, y, 'Enough to kill', { fill: INK.type2 });
      F.text(p, x, y + 46, '~3', 'fk-read', { fill: ROLE.hot.text });
      F.lines(p, x + 66, y + 22, ['matches, among many', 'thousands of MHC I'], 'fk-gloss', { fill: INK.type2 });
      const total = cols * 6;
      F.tally(p, { x, y: y + 66, groups: [{ n: 3, role: 'hot' }, { n: total - 3, role: 'pep' }], cols, cell, gap: 1.6, shape: 'dot' });
      F.note(p, x, y + 66 + 6 * (cell + 1.6) + 16, `Illustrative: 3 in ${total} drawn`);
    }

    // ---- step 3: seal and aim (close-up)
    {
      const p = labs[2], i = 2;
      const kk = cam(i)[2];
      const ringAt = S(i, E.bridgePts[0]);
      const csAt = S(i, [E.dockT1[0] + E.P.dock.cs[0], E.dockT1[1] + E.P.dock.cs[1]]);
      const grL = S(i, [E.dockT1[0] + E.P.dock.gr[1][0], E.dockT1[1] + E.P.dock.gr[1][1]]);
      const grR = S(i, [E.dockT1[0] + E.P.dock.gr[4][0], E.dockT1[1] + E.P.dock.gr[4][1]]);
      const fo = G.phone ? null : faceOn(p, { x: 940, y: 300, R: 76 });
      if (!G.phone) {
        F.label(p, { x: 40, y: 172, name: 'Granules', gloss: ['follow it there'], fill: pay, to: [grL[0] - RK * 0.1 * kk, grL[1]] });
        F.label(p, { x: 40, y: 280, name: 'Centrosome', gloss: ['turns to the contact'], fill: KT, to: [csAt[0] - 2, csAt[1] + 12] });
        F.label(p, { x: 40, y: 380, name: 'Adhesion ring', gloss: ['seals a narrow cleft:', 'the synapse'], fill: INK.type, to: [ringAt[0] - 2, ringAt[1] + 2] });
        F.caps(p, 850, 176, 'The contact, face-on', { fill: INK.type2 });
        F.label(p, { x: 1032, y: 244, name: 'Ring', gloss: ['LFA-1 gripping', 'ICAM-1'], fill: INK.type, to: F.polar(940, 300, 76 * 0.74 + 7, -30).slice(0, 2) });
        F.label(p, { x: 850, y: 430, name: 'Release site', gloss: ['beside them'], fill: pay, to: [fo.site[0] - 2, fo.site[1] + 8] });
        F.label(p, { x: 990, y: 430, name: 'Receptors', gloss: ['in the center'], fill: ROLE.ink.text, to: [fo.core[0] + 6, fo.core[1] + 9] });
        F.lines(p, 850, 500, ['~3 matches can kill;', 'a full ring takes ~10'], 'fk-note', { fill: INK.type3, lh: 17 });
        names.add(fo.grp, { kind: 'face', name: 'The synapse, face-on', gloss: 'Receptors bound to peptide–MHC in the center, granules released beside them, the adhesion ring around both.' });
      } else {
        // the badges sit on their parts: the ring's left bridge, the centrosome's core, the cluster's edge
        badge(p, ringAt, 1, INK.type2, [-13, 3]);
        badge(p, csAt, 2, ROLE.ink.lit, [-(0.3 * RK * kk + 8), -2]);
        badge(p, grR, 3, ROLE.pay.lit, [0.1 * RK * kk + 10, 0]);
        const items = [
          { name: 'Adhesion ring', gloss: 'seals a narrow cleft: the synapse', fill: INK.type2 },
          { name: 'Centrosome', gloss: 'turns to the contact', fill: ROLE.ink.lit },
          { name: 'Granules', gloss: 'follow it there', fill: ROLE.pay.lit },
        ];
        const y = keyRows(p, G.key.x, G.key.y, items);
        const tab = G.name === 'tablet', R = tab ? 64 : 54;
        const fx0 = tab ? 482 : G.key.x + R + 2, fy = tab ? 236 : y + 34 + R;
        const f2 = faceOn(p, { x: fx0, y: fy, R });
        F.caps(p, tab ? 418 : G.key.x, tab ? 150 : y + 8, 'The contact, face-on', { fill: INK.type2 });
        if (tab) {
          const lx = 418, ly = fy + R + 40;
          F.label(p, { x: lx + 100, y: ly, name: 'Receptors', gloss: ['in the center'], fill: ROLE.ink.text, to: [f2.core[0] + 6, f2.core[1] + 8] });
          F.label(p, { x: lx, y: ly, name: 'Release site', gloss: ['beside them'], fill: pay, to: [f2.site[0] - 2, f2.site[1] + 8] });
          F.label(p, { x: lx, y: ly + 58, name: 'Ring', gloss: ['LFA-1 gripping ICAM-1'], fill: INK.type, to: F.polar(fx0, fy, R * 0.74 + 5, 133).slice(0, 2), via: [[lx - 12, fy + R * 0.86]] });
          F.lines(p, lx, ly + 118, ['~3 matches can kill;', 'a full ring takes ~10'], 'fk-note', { fill: INK.type3, lh: 17 });
        } else {
          const lx = fx0 + R + 22;
          F.label(p, { x: lx, y: fy - 50, name: 'Receptors', gloss: ['in the center'], fill: ROLE.ink.text, to: [f2.core[0] + 6, f2.core[1]] });
          F.label(p, { x: lx, y: fy - 2, name: 'Release site', gloss: ['beside them'], fill: pay, to: [f2.site[0] + 6, f2.site[1] + 4] });
          F.label(p, { x: lx, y: fy + 46, name: 'Ring', gloss: ['LFA-1 gripping ICAM-1'], fill: INK.type, to: F.polar(fx0, fy, R * 0.74 + 5, 26).slice(0, 2) });
          F.lines(p, G.key.x, fy + R + 24, ['~3 matches can kill;', 'a full ring takes ~10'], 'fk-note', { fill: INK.type3, lh: 17 });
        }
        names.add(f2.grp, { kind: 'face', name: 'The synapse, face-on', gloss: 'Receptors in the center, granules released beside them, the adhesion ring of LFA-1 and ICAM-1 around both.' });
      }
    }

    // ---- step 4: fire (loupe)
    {
      const p = labs[3];
      if (!G.replace) {
        const top = toStage(G.cam.small, [E.dockT1[0], E.dockT1[1] - RK * 1.3]), bot = toStage(G.cam.small, [E.t1.x, E.t1.y + E.t1.r]);
        F.caps(p, top[0], top[1] - 8, 'Killer T cell', { anchor: 'middle', fill: KT });
        F.caps(p, bot[0], bot[1] + 26, T.target, { anchor: 'middle', fill: tgtText });
      }
      F.caps(p, G.lp.cx, G.lp.cy - G.lp.r + (G.phone ? 30 : 44), 'Killer T cell', { anchor: 'middle', fill: KT });
      F.caps(p, G.lp.cx, G.lp.cy + G.lp.r - (G.phone ? 18 : 30), T.target, { anchor: 'middle', fill: tgtText });
      const beats = [[c4.b1at, 'Perforin binds', 'single molecules'], [c4.b2at, 'Gathers into a ring', 'on the target’s membrane'], [c4.poreAt, 'Inserts: a pore', 'through the membrane']];
      if (!G.phone) {
        const x = G.col;
        F.label(p, { x, y: 120, name: 'Granule fuses', gloss: ['beside the receptors,', 'inside the ring'], fill: pay, to: lp.map(c4.granule[0] + 12, c4.granule[1] - 12) });
        F.label(p, { x, y: 222, name: 'Granzymes', gloss: ['released into the cleft'], fill: pay, to: lp.map(c4.gzs[3].at[0] + 6, c4.gzs[3].at[1]) });
        beats.forEach(([pt], k) => lp.badge(pt, k + 1, { off: [0, 0], fill: ROLE.pay.lit, parent: p }));
        F.key(p, x, 318, beats.map(([, name, gl]) => ({ name, gloss: gl, fill: ROLE.pay.lit })), { chars: 26 });
        F.label(p, { x, y: 470, name: 'Adhesion ring', gloss: ['seals the cleft'], fill: INK.type, to: lp.map(c4.ad[1].head[0] + 14, c4.ad[1].head[1]) });
        const ix = 940, iy = 590;
        const pr = F.pore(p, { x: ix, y: iy, r: 34, n: 22 });
        names.add(pr, { kind: 'poreTop', name: 'A pore from above', fill: ROLE.pay.text, gloss: 'A ring of about 20–24 perforin molecules around an open channel.' });
        F.label(p, { x: ix + 46, y: iy - 8, name: 'From above', gloss: ['~20–24 perforins'], fill: INK.type });
      } else {
        const items = [
          { name: 'Granule fuses', gloss: 'beside the receptors, inside the ring', fill: ROLE.pay.lit },
          ...beats.map(([, name, gl]) => ({ name, gloss: gl, fill: ROLE.pay.lit })),
          { name: 'Adhesion ring', gloss: 'seals the cleft', fill: INK.type2 },
        ];
        lp.badge(c4.granule, 1, { off: [17, 11], fill: ROLE.pay.lit, parent: p });
        beats.forEach(([pt], k) => lp.badge(pt, k + 2, { off: [0, 0], fill: ROLE.pay.lit, parent: p }));
        lp.badge(c4.ad[0].head, 5, { off: [14, -40], fill: INK.type2, parent: p });
        const y = keyRows(p, G.key.x, G.key.y, items);
        const pr = F.pore(p, { x: G.key.x + 36, y: y + 30, r: 26, n: 22 });
        names.add(pr, { kind: 'poreTop', name: 'A pore from above', fill: ROLE.pay.text, gloss: 'A ring of about 20–24 perforin molecules around an open channel.' });
        F.label(p, { x: G.key.x + 74, y: y + 26, name: 'A pore from above', gloss: ['~20–24 perforins'], fill: INK.type });
      }
    }

    // ---- step 5: enter (loupe)
    {
      const p = labs[4];
      if (!G.replace) {
        const top = toStage(G.cam.small, [E.dockT1[0], E.dockT1[1] - RK * 1.3]), bot = toStage(G.cam.small, [E.t1.x, E.t1.y + E.t1.r]);
        F.caps(p, top[0], top[1] - 8, 'Killer T cell', { anchor: 'middle', fill: KT });
        F.caps(p, bot[0], bot[1] + 26, T.target, { anchor: 'middle', fill: tgtText });
      }
      F.caps(p, G.lp.cx, G.lp.cy - G.lp.r + (G.phone ? 30 : 44), 'Killer T cell', { anchor: 'middle', fill: KT });
      F.caps(p, G.lp.cx, G.lp.cy + G.lp.r - (G.phone ? 18 : 30), T.target, { anchor: 'middle', fill: tgtText });
      // pore B still open with a granzyme in it; pore A (step 4's) resealed; granzymes inside
      const gzA = 5 * c4.sp * 0.85;
      const openAt = [c4.inB[0] + gzA * 0.7, c4.inB[1]], shutAt = [c4.xP + 2.5 * c4.s, c4.yC], inAt = [c4.inside[0][0] + gzA * 0.7, c4.inside[0][1]];
      if (!G.phone) {
        const x = G.col;
        F.label(p, { x, y: 236, name: 'Pore still open', gloss: ['granzymes pass through'], fill: pay, to: lp.map(...openAt) });
        F.label(p, { x, y: 322, name: 'Pore repaired', gloss: ['the membrane reseals'], fill: INK.type, to: lp.map(...shutAt) });
        F.label(p, { x, y: 420, name: 'Granzymes inside', gloss: ['entered before repair;', 'they cut the target’s proteins'], fill: pay, to: lp.map(...inAt) });
      } else {
        lp.badge(c4.inB, 1, { off: [-22, -16], fill: ROLE.pay.lit, parent: p });
        lp.badge(shutAt, 2, { off: [-4, -20], fill: INK.type2, parent: p });
        lp.badge(inAt, 3, { off: [14, 4], fill: ROLE.pay.lit, parent: p });
        keyRows(p, G.key.x, G.key.y, [
          { name: 'Pore still open', gloss: 'granzymes pass through', fill: ROLE.pay.lit },
          { name: 'Pore repaired', gloss: 'the membrane reseals', fill: INK.type2 },
          { name: 'Granzymes inside', gloss: 'entered before repair; they cut the target’s proteins', fill: ROLE.pay.lit },
        ]);
      }
    }

    // ---- step 6: apoptosis, cleared (mid)
    {
      const p = labs[5], i = 5;
      const fr = E.frags[2];
      const frAt = S(i, [fr.x - fr.r * 0.7, fr.y - fr.r * 0.7]);
      const mAt = S(i, E.mac.edge(200, 2));
      const ke = E.touchBody.edge(-28), kAt6 = S(i, [E.kD[0] + ke[0], E.kD[1] + ke[1]]);
      if (!G.phone) {
        F.label(p, { x: 620, y: 200, name: 'Membrane-wrapped fragments', gloss: T.frag, fill: INK.type, to: S(i, [E.frags[1].x + 20, E.frags[1].y - 22]) });
        F.label(p, { x: 40, y: 410, name: 'Macrophage', gloss: ['engulfs them:', 'no inflammation'], fill: F.tone('macrophage').text, to: mAt });
        F.label(p, { x: 620, y: 110, name: 'Killer T cell', gloss: ['unharmed, still in contact'], fill: KT, to: kAt6 });
        strip(p, 872, 330, 110, 28);
      } else {
        badge(p, frAt, 1, INK.type2, [-14, -14]);
        badge(p, mAt, 2, F.tone('macrophage').text, [-14, 0]);
        badge(p, kAt6, 3, ROLE.ink.lit, [10, -6]);
        const y = keyRows(p, G.key.x, G.key.y, [
          { name: 'Membrane-wrapped fragments', gloss: T.frag.join(' '), fill: INK.type2 },
          { name: 'Macrophage', gloss: 'engulfs them: no inflammation', fill: F.tone('macrophage').text },
          { name: 'Killer T cell', gloss: 'unharmed, still in contact', fill: ROLE.ink.lit },
        ]);
        strip(p, G.key.x + 34, y + 58, G.name === 'compact' ? 102 : 150, 24);
      }
      void fr;
    }
    function strip(p, x0, y, dx, r) {
      const xs = [x0, x0 + dx, x0 + 2 * dx];
      F.caps(p, x0 - r - 4, y - r - 22, 'The target’s own program', { fill: INK.type2 });
      const a = cancer ? F.cancerCell(p, { x: xs[0], y, r, seed: 3, emph: 'context' }) : F.healthyCell(p, { x: xs[0], y, r, sides: 7, seed: 6, state: 'infected', emph: 'context' });
      const b = cancer ? F.cancerCell(p, { x: xs[1], y, r, seed: 3, state: 'apoptotic', emph: 'subject' }) : F.healthyCell(p, { x: xs[1], y, r, sides: 7, seed: 6, state: 'apoptotic', emph: 'subject' });
      for (const [u, v, rr] of [[-0.34, -0.22, 0.36], [0.38, -0.12, 0.3], [0.02, 0.42, 0.28]]) fragment(p, { x: xs[2] + u * r * 1.2, y: y + v * r * 1.2, r: rr * r, chromatin: 1, entity: tgtEnt });
      for (let k = 0; k < 2; k++) F.arrow(p, [[xs[k] + r + 8, y], [xs[k + 1] - r - 8, y]], { color: INK.lead, w: 1, head: 5 });
      ['Program on', 'Rounds up', 'Fragments'].forEach((s, k) => F.text(p, xs[k], y + r + 24, s, 'fk-gloss', { anchor: 'middle', fill: INK.type2 }));
      void a; void b;
    }

    // ---- step 7: release, the next target (wide)
    {
      const p = labs[6], i = 6;
      const kEnd = S(i, [E.dockT2[0], E.dockT2[1] - RK * 1.1]);
      const t2At = S(i, E.t2wrap ? [A.T2[0] + A.T2[2] * 0.7, A.T2[1] + A.T2[2] * 0.72] : [0, 0]);
      const rt = F.g(p);
      F.arrow(rt, routeArc(S(i, E.kD), S(i, E.dockT2), RK * 1.45 * cam(i)[2], 0.22), { color: INK.lead, w: 1.2, head: 7 });
      if (!G.phone) {
        F.label(p, { x: 330, y: 92, name: 'Killer T cell', gloss: ['unharmed, on to its', 'next target'], fill: KT, to: [kEnd[0] - 28, kEnd[1] + 6] });
        F.label(p, { x: 690, y: 330, name: 'Next target', gloss: [T.next], fill: tgtText, to: t2At });
        realRates(p, G.col - 40, 200, 26);
      } else {
        badge(p, kEnd, 1, ROLE.ink.lit, [-26, -10]);
        badge(p, t2At, 2, tgtText, [12, 4]);
        const y = keyRows(p, G.key.x, G.key.y, [
          { name: 'Killer T cell', gloss: 'unharmed, on to its next target', fill: ROLE.ink.lit },
          { name: 'Next target', gloss: T.next, fill: tgtText },
        ]);
        realRates(p, G.key.x, y + 16, G.name === 'compact' ? 38 : 60);
      }
    }
    function realRates(p, x, y, chars) {
      F.caps(p, x, y, 'In living mice, roughly', { fill: INK.type2 });
      F.text(p, x, y + 46, '2–16', 'fk-read', { fill: ROLE.ink.text });
      F.lines(p, x + 112, y + 22, ['kills per T cell', 'per day'], 'fk-gloss', { fill: INK.type2 });
      const ls = F.wrap('often in brief, moving contacts; tough targets often need several T cells', chars);
      F.lines(p, x, y + 76, ls, 'fk-gloss', { fill: INK.type2 });
      F.note(p, x, y + 76 + ls.length * 16 + 10, 'Source: Halle et al. 2016');
    }

    // ---- step 8: ripples (wide)
    {
      const p = labs[7], i = 7;
      // the label names a dimer at the killer's edge, up and left of it, where the release shows
      const kS = toStage(G.cam.wide, E.dockT2), ksc = G.cam.wide[2], tg = [kS[0] - 1.9 * RK * ksc, kS[1] - 1.2 * RK * ksc];
      const near = E.ifn.filter((q) => q.ring === 0);
      const ifnPick = (near.length ? near : E.ifn).slice().sort((u, v) => Math.hypot(u.at[0] - tg[0], u.at[1] - tg[1]) - Math.hypot(v.at[0] - tg[0], v.at[1] - tg[1]))[0];
      const ifnAt = ifnPick ? ifnPick.at : [0, 0];
      if (!G.phone) {
        const lab = ifnLabel(L.name);
        F.label(p, { x: lab[0], y: lab[1], name: 'Interferon-gamma', gloss: ['secreted during contact,', 'spreads widely'], fill: KT, to: [ifnAt[0] + 10, ifnAt[1]] });
        neighbour(p, 880, 300, 46, 172);
      } else {
        badge(p, ifnAt, 1, ROLE.tint.lit, [0, -18]);
        const y = keyRows(p, G.key.x, G.key.y, [{ name: 'Interferon-gamma', gloss: 'secreted during contact, spreads widely', fill: ROLE.tint.lit }]);
        neighbour(p, G.key.x + 46, y + 92, 38, G.name === 'compact' ? 150 : 160, G.name === 'compact' ? 'below' : 'side');
      }
      void i;
    }
    function neighbour(p, bx, y0, r, gap, how = 'col') {
      const narrow = how !== 'col';
      const ax = bx + gap;
      F.caps(p, bx - r, y0 - r - (narrow ? 52 : 140), 'One neighbor', { fill: INK.type2 });
      const before = F.healthyCell(p, { x: bx, y: y0, r, sides: 6, seed: 2, emph: 'context' });
      pinsOn(p, before, { n: 6, a0: -75, k: 1.5 });
      const after = F.healthyCell(p, { x: ax, y: y0, r, sides: 6, seed: 2, emph: 'subject' });
      const pa = pinsOn(p, after, { n: 6, a0: -75, k: 1.5 });
      const pb = pinsOn(p, after, { n: 6, a0: -45, k: 1.5 });
      const pd = pdl1On(p, after, { degs: [-128, -22, 58, 152], k: 1.5 });
      void pa;
      F.arrow(p, [[bx + r + 14, y0], [ax - r - 14, y0]], { color: INK.lead, w: 1.3, head: 7 });
      const ty = narrow ? y0 - r - 20 : y0 + r + 30;
      F.text(p, bx, ty, 'Before', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
      F.text(p, ax, ty, 'Hours later', 'fk-gloss', { anchor: 'middle', fill: INK.type2 });
      if (!narrow) {
        F.label(p, { x: bx - r, y: y0 - r - 96, name: 'More MHC I', gloss: ['more on display'], fill: INK.type, to: pb.list[5].head });
        F.label(p, { x: bx - r, y: y0 + r + 76, name: 'PD-L1', gloss: ['the ligand of', 'a T-cell brake'], fill: ROLE.pdl1.text, to: pd.list[3].head });
        F.text(p, bx - r, y0 + r + 170, 'MHC I', 'fk-gloss', { fill: INK.type2 });
        F.text(p, bx - r + 100, y0 + r + 170, '6 → 12', 'fk-name', { fill: INK.type });
        F.text(p, bx - r, y0 + r + 196, 'PD-L1', 'fk-gloss', { fill: INK.type2 });
        F.text(p, bx - r + 100, y0 + r + 196, '0 → 4', 'fk-name', { fill: ROLE.pdl1.text });
        F.note(p, bx - r, y0 + r + 224, 'Illustrative counts');
      } else if (how === 'side') {
        const lx = ax + r + 40;
        F.label(p, { x: lx, y: y0 - 34, name: 'More MHC I', gloss: ['6 → 12: more on display'], fill: INK.type, to: pb.list[0].head });
        F.label(p, { x: lx, y: y0 + 24, name: 'PD-L1', gloss: ['0 → 4: the ligand of a T-cell brake'], fill: ROLE.pdl1.text, to: pd.list[2].head });
        F.note(p, lx, y0 + 76, 'Illustrative counts');
      } else {
        const ly = y0 + r + 44;
        F.label(p, { x: bx - r, y: ly, name: 'More MHC I', gloss: ['6 → 12'], fill: INK.type, to: pb.list[3].head });
        F.label(p, { x: ax - 4, y: ly, name: 'PD-L1', gloss: ['0 → 4: the ligand', 'of a T-cell brake'], fill: ROLE.pdl1.text, to: pd.list[2].head });
        F.note(p, bx - r, ly + 52, 'Illustrative counts');
      }
      names.add(after.grp, { kind: 'after', name: 'A neighbor, hours later', gloss: 'After IFN-γ reaches it, it shows more MHC I, and PD-L1, which can hold back T cells through their PD-1 brake.' });
    }
  }
  // where IFN-gamma keeps clear (stage boxes for labels) and which dimer its label points at
  function ifnKeep(name) {
    if (name === 'desktop') return [[300, 70, 520, 140], [20, 20, 330, 140]];
    return [];
  }
  function ifnLabel(name) { return name === 'desktop' ? [330, 92] : [0, 0]; }

  // ---------------------------------------------------------------- state before step 1
  function reset() {
    if (!E) return;
    const { G, c2, c4 } = E;
    set(E.cam, { attr: { transform: camStr(G.cam.wide) } });
    show(E.periph, 1);
    show([E.B.map((b) => b.ctx), E.t2c].flat(), 1);
    show([E.B.map((b) => b.sub), E.B.map((b) => b.pinsB), E.B.map((b) => b.pd), E.t2s, E.t2pinsB, E.t2pd].flat(), 0);
    show(E.t2pins, 0.45);
    show([E.t1alive, E.t1hot], 1);
    show([E.t1dead, E.fragG, E.goer.grp, E.macWrap, E.macC], 0);
    show(E.macS, 1);
    show(E.eng, 0);
    set(E.goer.grp, { x: 0, y: 0 });
    set(E.macWrap, { x: E.G.A.Mfrom[0] - E.G.A.M[0], y: E.G.A.Mfrom[1] - E.G.A.M[1] });
    set(E.fragG, { opacity: 0, visibility: 'hidden' });
    // killer
    set(E.kWrap, { x: E.route[0][0], y: E.route[0][1] });
    show(E.kBodies, 0);
    show(E.bPatrol, 1);
    show([E.inner, ...E.domes, E.bridges, E.cleftG], 0);
    set(E.cs, { x: E.P.scat.cs[0], y: E.P.scat.cs[1] });
    E.grs.forEach((g, k) => { set(g, { x: E.P.scat.gr[k][0], y: E.P.scat.gr[k][1] }); show(g, 1); });
    // IFN-gamma: the group too, so its hit pad (it spans the tissue) answers nothing before step 8
    show(E.ifnG, 0);
    E.ifn.forEach((q) => { set(q.g, { x: q.d[0], y: q.d[1] }); show(q.g, 0); });
    // the loupe
    show(E.lpFade, 0);
    set(E.lpFade, { scale: 0.94, svgOrigin: `${G.lp.cx} ${G.lp.cy}` });
    show([c2.grp, c4.grp], 0);
    set(c2.fit.outer, { attr: { transform: c2.fit.up } });
    for (const q of c2.fit.lines) set(q.l, { attr: { y2: q.up } });
    show(c2.rec.grp, 0);
    show([c4.memT1, c4.memC1, c4.memC2, c4.memC3, ...c4.fused, c4.b1, c4.b2, c4.poreG, c4.poreGB, c4.path], 0);
    show([c4.memT0, c4.memC0, c4.sphere, c4.adG, c4.rcG, c4.back2], 1);
    set(c4.sphere, { y: -c4.th * 1.2 });
    for (const q of [...c4.gzs, ...c4.pfs]) { set(q.g, { x: c4.mouth[0] - q.at[0], y: c4.mouth[1] - q.at[1] }); show(q.g, 0); }
    // labels, HUD, tags
    show(E.labs, 0);
    show([E.hud.grp, ...E.hud.vals, ...E.hud.notes], 0);
    show(E.tagA, 1);
    show(E.tagB, 0);
    if (E.peek) show(E.peek, 0);
  }

  // ---------------------------------------------------------------- the steps
  const MV = F.EASE.move;
  // the camera for a step; on phones the loupe replaces the cells, which keep the tissue view for the peek,
  // as wide as the stage allows and centred in the space below the clock
  const camOf = (key) => (key === 'small' && E.G.replace ? 'peek' : key);
  const camTo = (tl, key, at, dur = 1.1) => {
    const k = camOf(key);
    tl.to(E.cam, { attr: { transform: camStr(E.G.cam[k]) }, duration: dur, ease: MV }, at);
    const all = k === 'wide' || k === 'peek';
    F.fade(tl, E.periph, all ? 1 : 0, all ? at + dur * 0.4 : at - 0.1, 0.5);
  };
  const kTo = (tl, pt, at, dur = 1.1) => tl.to(E.kWrap, { x: pt[0], y: pt[1], duration: dur, ease: MV }, at);
  const poseTo = (tl, P, at, dur = 0.9, stagger = 0) => {
    tl.to(E.cs, { x: P.cs[0], y: P.cs[1], duration: dur, ease: MV }, at);
    E.grs.forEach((g, k) => tl.to(g, { x: P.gr[k][0], y: P.gr[k][1], duration: dur, ease: MV }, at + stagger * k));
  };
  const xfade = (tl, from, to, at, dur = 0.4) => { F.fade(tl, to, 1, at, dur); F.fade(tl, from, 0, at + dur * 0.6, dur); };
  const clockTo = (tl, k, at) => { E.hud.vals.forEach((v, j) => F.fade(tl, v, j === k ? 1 : 0, at, 0.3)); };

  function enterStep(tl, i) {
    if (!E) return;
    const { G, c2, c4, labs } = E;
    const loupeIn = (at) => {
      F.fade(tl, E.lpFade, 1, at, 0.5);
      tl.to(E.lpFade, { scale: 1, svgOrigin: `${G.lp.cx} ${G.lp.cy}`, duration: 0.8, ease: MV }, at);
    };
    const loupeOut = (at) => {
      F.fade(tl, E.lpFade, 0, at, 0.4);
      tl.to(E.lpFade, { scale: 0.94, svgOrigin: `${G.lp.cx} ${G.lp.cy}`, duration: 0.5, ease: MV }, at);
    };
    switch (i) {
      case 0: { // patrol: touch two body cells, move on, reach the target
        const [k0, ...rest] = E.route;
        void k0;
        let t = 0.2;
        rest.forEach((pt, k) => { kTo(tl, pt, t, k === rest.length - 1 ? 1.4 : 1.1); t += k === rest.length - 1 ? 1.4 : 1.5; });
        xfade(tl, E.bPatrol, E.bTouch, t - 0.4, 0.45);
        F.fade(tl, E.inner, 1, t - 0.3, 0.45);
        F.fade(tl, labs[0], 1, t, 0.5);
        break;
      }
      case 1: { // the match, in the loupe
        F.fade(tl, labs[0], 0, 0, 0.35);
        camTo(tl, 'small', 0.2);
        F.fade(tl, c2.grp, 1, 0.6, 0.01);
        loupeIn(0.8);
        tl.to(c2.fit.outer, { attr: { transform: c2.fit.down }, duration: 1.0, ease: MV }, 1.5);
        for (const q of c2.fit.lines) tl.to(q.l, { attr: { y2: q.down }, duration: 1.0, ease: MV }, 1.5);
        F.fade(tl, c2.rec.grp, 1, 2.4, 0.4);
        F.fade(tl, labs[1], 1, 2.5, 0.5);
        if (E.peek) F.fade(tl, E.peek, 1, 1.2, 0.4);
        break;
      }
      case 2: { // seal and aim
        F.fade(tl, labs[1], 0, 0, 0.35);
        if (E.peek) F.fade(tl, E.peek, 0, 0, 0.3);
        loupeOut(0.05);
        F.fade(tl, c2.grp, 0, 0.5, 0.01);
        camTo(tl, 'close', 0.3, 1.2);
        kTo(tl, E.dockT1, 1.4, 0.8);
        xfade(tl, E.bTouch, E.bDock, 1.45, 0.45);
        // spread flat over the matches: they are now under the contact, between the ring's bridges
        F.fade(tl, E.t1hot, 0, 1.6, 0.4);
        F.fade(tl, [E.bridges, E.cleftG], 1, 2.0, 0.4);
        tl.to(E.cs, { keyframes: [
          { x: E.P.scat.cs[0] - RK * 0.78, y: (E.P.scat.cs[1] + E.P.dock.cs[1]) / 2, duration: 0.6, ease: 'sine.inOut' },
          { x: E.P.dock.cs[0], y: E.P.dock.cs[1], duration: 0.7, ease: MV },
        ] }, 2.2);
        E.grs.forEach((g, k) => tl.to(g, { x: E.P.dock.gr[k][0], y: E.P.dock.gr[k][1], duration: 1.0, ease: MV }, 2.9 + k * 0.06));
        F.fade(tl, labs[2], 1, 2.5, 0.5);
        break;
      }
      case 3: { // fire
        F.fade(tl, labs[2], 0, 0, 0.35);
        F.fade(tl, [E.bridges, E.cleftG], 0, 0.1, 0.35);
        camTo(tl, 'small', 0.15);
        F.fade(tl, c4.grp, 1, 0.5, 0.01);
        loupeIn(0.7);
        if (E.peek) F.fade(tl, E.peek, 1, 1.0, 0.4);
        xfade(tl, E.tagA, E.tagB, 0.2, 0.35);
        // at cell scale, two granules dock at the face
        xfade(tl, [E.grs[2], E.grs[3]], E.domes, 1.2, 0.3);
        // in the loupe: the granule fuses, its contents enter the cleft, perforin builds a pore
        tl.to(c4.sphere, { y: 0, duration: 0.6, ease: MV }, 1.3);
        xfade(tl, c4.sphere, c4.fused, 1.85, 0.3);
        xfade(tl, c4.memT0, c4.memT1, 1.85, 0.3);
        [...c4.gzs, ...c4.pfs].forEach((q, k) => {
          F.fade(tl, q.g, 1, 2.15 + k * 0.05, 0.2);
          tl.to(q.g, { x: 0, y: 0, duration: 0.8, ease: MV }, 2.15 + k * 0.05);
        });
        F.fade(tl, c4.b1, 1, 2.9, 0.35);
        F.fade(tl, c4.b2, 1, 3.2, 0.35);
        xfade(tl, c4.memC0, c4.memC1, 3.5, 0.3);
        F.fade(tl, c4.poreG, 1, 3.5, 0.35);
        F.fade(tl, E.hud.grp, 1, 3.6, 0.4);
        clockTo(tl, 0, 3.6);
        F.fade(tl, E.hud.notes[0], 1, 3.6, 0.4);
        F.fade(tl, labs[3], 1, 3.3, 0.5);
        break;
      }
      case 4: { // granzymes enter through the pores; the first pore reseals, a later one is still open
        F.fade(tl, labs[3], 0, 0, 0.35);
        F.fade(tl, c4.b1, 0, 0.1, 0.4);
        // the gathering ring (B) inserts as a second pore
        xfade(tl, c4.b2, c4.poreGB, 0.3, 0.35);
        xfade(tl, c4.memC1, c4.memC2, 0.3, 0.3);
        const [g0, g1, g2] = [c4.gzs[0], c4.gzs[4], c4.gzs[2]];
        const through = (q, x, to, at) => tl.to(q.g, { keyframes: [
          { x: x - q.at[0], y: c4.yCf - 2 * c4.s - q.at[1], duration: 0.7, ease: 'sine.inOut' },
          { x: x - q.at[0], y: c4.yC + c4.th - q.at[1], duration: 0.45, ease: 'none' },
          { x: to[0] - q.at[0], y: to[1] - q.at[1], duration: 0.6, ease: MV },
        ] }, at);
        through(g0, c4.xP, c4.inside[0], 0.5);
        through(g1, c4.xB, c4.inside[1], 0.9);
        tl.to(g2.g, { keyframes: [
          { x: c4.xB - g2.at[0], y: c4.yCf - 2 * c4.s - g2.at[1], duration: 0.7, ease: 'sine.inOut' },
          { x: c4.inB[0] - g2.at[0], y: c4.inB[1] - g2.at[1], duration: 0.5, ease: MV },
        ] }, 1.3);
        F.fade(tl, c4.path, 1, 1.8, 0.4);
        // pore A, open since 0 s, reseals
        xfade(tl, c4.memC2, c4.memC3, 2.4, 0.35);
        F.fade(tl, c4.poreG, 0, 2.4, 0.4);
        clockTo(tl, 1, 2.5);
        F.fade(tl, E.hud.notes[0], 0, 2.4, 0.3);
        F.fade(tl, E.hud.notes[1], 1, 2.6, 0.3);
        F.fade(tl, labs[4], 1, 2.6, 0.5);
        break;
      }
      case 5: { // apoptosis; a macrophage clears up. The killer stays in contact until step 7
        F.fade(tl, labs[4], 0, 0, 0.35);
        if (E.peek) F.fade(tl, E.peek, 0, 0, 0.3);
        F.fade(tl, E.hud.notes[1], 0, 0, 0.3);
        loupeOut(0.05);
        F.fade(tl, c4.grp, 0, 0.5, 0.01);
        camTo(tl, 'mid', 0.3, 1.2);
        // the two fused granules are spent; the other six disperse. As the target rounds up, the
        // killer is no longer pressed flat, but it still touches it
        F.fade(tl, E.domes, 0, 0.6, 0.3);
        kTo(tl, E.kD, 1.6, 0.6);
        xfade(tl, E.bDock, E.bTouch, 1.6, 0.6);
        poseTo(tl, E.P.scat, 2.0, 0.9, 0.04);
        // the target's own program: it rounds up, then breaks into fragments
        clockTo(tl, 2, 1.5);
        xfade(tl, E.t1alive, E.t1dead, 1.6, 0.6);
        clockTo(tl, 3, 3.1);
        xfade(tl, E.t1dead, [E.fragG, E.goer.grp], 3.0, 0.6);
        // the macrophage comes and engulfs one; the next is at its edge
        F.fade(tl, E.macWrap, 1, 2.4, 0.5);
        tl.to(E.macWrap, { x: 0, y: 0, duration: 1.4, ease: MV }, 2.4);
        tl.to(E.goer.grp, { x: E.goerTo[0], y: E.goerTo[1], duration: 0.9, ease: MV }, 3.9);
        xfade(tl, E.goer.grp, E.eng, 4.6, 0.3);
        F.fade(tl, labs[5], 1, 4.3, 0.5);
        break;
      }
      case 6: { // the killer detaches, intact, and moves on to its next target
        F.fade(tl, labs[5], 0, 0, 0.35);
        F.fade(tl, E.hud.grp, 0, 0, 0.35);
        camTo(tl, 'wide', 0.2, 1.1);
        xfade(tl, E.macS, E.macC, 0.6, 0.45);
        tl.to(E.fragG, { opacity: 0.6, duration: 0.5, ease: 'power1.inOut' }, 0.6);
        tl.to(E.eng, { opacity: 0.6, duration: 0.5, ease: 'power1.inOut' }, 0.6);
        xfade(tl, E.bTouch, E.bLeave, 0.9, 0.4);
        poseTo(tl, E.P.leave, 0.9, 0.7);
        const via = [(E.kD[0] + E.touchT2[0]) / 2, Math.min(E.kD[1], E.touchT2[1]) - RK * 0.6];
        tl.to(E.kWrap, { keyframes: [
          { x: via[0], y: via[1], duration: 0.9, ease: 'sine.inOut' },
          { x: E.touchT2[0], y: E.touchT2[1], duration: 0.9, ease: MV },
        ] }, 1.2);
        xfade(tl, E.t2c, E.t2s, 2.0, 0.4);
        F.fade(tl, E.t2pins, 1, 2.0, 0.4);
        kTo(tl, E.dockT2, 3.0, 0.6);
        xfade(tl, E.bLeave, E.bDock2, 3.0, 0.4);
        poseTo(tl, E.P.dock2, 3.0, 0.7, 0.04);
        F.fade(tl, labs[6], 1, 3.2, 0.5);
        break;
      }
      case 7: { // IFN-gamma during the contact; neighbours respond
        F.fade(tl, labs[6], 0, 0, 0.35);
        F.fade(tl, E.ifnG, 1, 0.25, 0.01);
        E.ifn.forEach((q, k) => {
          const t0 = 0.3 + q.ring * 0.08 + (k % 3) * 0.04;
          F.fade(tl, q.g, 1, t0, 0.3);
          tl.to(q.g, { x: 0, y: 0, duration: 0.7 + q.ring * 0.16, ease: 'power2.out' }, t0);
        });
        const src = E.dockT2;
        const order = [...E.B.map((b) => ({ b, d: Math.hypot(b.x - src[0], b.y - src[1]) })), { b: null, d: 0 }].sort((u, v) => u.d - v.d);
        const far = Math.max(...order.map((o) => o.d)) || 1;
        order.forEach(({ b, d }) => {
          const t = 1.2 + (d / far) * 1.0;
          if (b) { xfade(tl, b.ctx, b.sub, t, 0.4); F.fade(tl, b.pinsB, 1, t + 0.1, 0.5); F.fade(tl, b.pd, 1, t + 1.1, 0.5); }
          else { F.fade(tl, E.t2pinsB, 1, t + 0.1, 0.5); F.fade(tl, E.t2pd, 1, t + 1.1, 0.5); }
        });
        F.fade(tl, labs[7], 1, 2.4, 0.5);
        break;
      }
      default: break;
    }
  }

  // ---------------------------------------------------------------- stage, stepper, controls
  const stepNow = () => (stepper ? stepper.index : 0);
  st = await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'How a killer T cell kills' },
    draw: (root, L) => draw(root, L),
    onLayout: () => { names.hide(); peeking = false; syncPeek(); stepper?.rebuild(); applyIndex(stepper?.index ?? 0); names.sync(); },
  });

  function applyIndex(i) {
    const loupe = CAM[i] === 'small';
    st.root.classList.toggle('kl-closeup', !!E?.G.replace && loupe);
  }
  // on phones the cells fade out behind the close-up by a CSS transition: once it ends, the keyboard
  // stops follow what is shown
  ctx.on(st.root, 'transitionend', (e) => { if (e.target.classList?.contains('kl-scene-outer') || e.target.classList?.contains('kl-lp-outer')) names.sync(); });

  stepper = ctx.ui.stepper({
    steps: Array.from({ length: 8 }, (_, i) => ({ enter: (tl) => enterStep(tl, i) })),
    reset,
    defaults: { duration: 0.9, ease: MV },
    onChange(i) {
      names.hide();
      peeking = false;
      syncPeek();
      applyIndex(i);
      names.syncAfter(stepper);
    },
  });

  ctx.ui.button({
    label: 'Replay', icon: 'replay', variant: 'ghost', small: true,
    onClick: () => {
      const i = stepper.index;
      if (i > 0) { stepper.go(i - 1, { instant: true }); stepper.next(); return; }
      const tl = stepper.timeline;
      const t0 = tl.labels['s0:start'] ?? 0, t1 = tl.labels.s0;
      tl.seek(t0, true);
      if (ctx.reducedMotion) tl.seek(t1, true);
      else gsap.to(tl, { time: t1, duration: t1 - t0, ease: 'none', overwrite: true });
    },
  });
  ctx.ui.segmented({
    label: 'Target',
    options: [
      { value: 'virus', label: 'Virus-infected cell', color: ctx.colors.healthy },
      { value: 'cancer', label: 'Cancer cell', color: ctx.colors.cancer },
    ],
    value: mode,
    onChange: (v) => {
      mode = v;
      names.hide();
      peeking = false;
      st.redraw();
      syncPeek();
      stepper.rebuild();
      applyIndex(stepper.index);
      names.syncAfter(stepper);
      ctx.announce(v === 'virus' ? 'Target: a virus-infected cell' : 'Target: a cancer cell');
    },
  });

  return {
    destroy() { names.hide(); },
  };
}
