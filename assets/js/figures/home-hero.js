// home-hero (Focus): the cover of the guide, the plate behind and beside the title on the home page.
//
// A tissue at night: the guide's one deep plate, and the one plate that is lit. The light is in the ground:
// it is graded from a pool of lighter Prussian round the event to a darker edge, the living cancer cell
// stands in a pool of its own plum, which goes out as it dies, a few large cells printed as tints of the
// ground lie behind everything, and a wedge of lighter ground opens from the contact to the lens, its two edges
// drawn over the cells from the ring's own rim. The cells on it are the kit's, in the tones it gives the night
// (HERO.ground.deep), each plane nearer the ground than the one before it; the body cells in a suppler outline.
//
// Sand body cells display fragments of their own proteins on MHC class I: a platform on a stalk with a low
// pale lid. Killer T cells check them by contact, setting a T-cell receptor (a two-lobed cup lined with
// orange gold) over each: over a lid it finds nothing to hold, stands off it with daylight between, and the
// T cell moves on. One plum cancer cell, the subject, displays mostly its own fragments and three unfamiliar
// ones, each a vermilion knob: there the same receptor closes on the knob. The recognition ring (cream: the
// T cell's own line vanishes on this ground) marks the contact, and a lens opens from it on the two
// molecules themselves, traced from their structures: the receptor's loops round the peptide. Then the
// killer flattens on its target, its granules gather at the contact and two fuse with the membrane,
// releasing their contents into the gap (in the lens, perforin and granzymes beside the receptor); it lets
// go whole, with four granules of six, and the cancer cell shrinks, blebs and breaks into membrane-wrapped
// remains while the patrol goes on. Only the T cells and the cancer cell change. The three cells are named
// in the name weight, the two fragments a step lighter.
//
// Five moments, in order (the states file reaches each one by name):
//   0 patrol-hunter-approaches  1 still-recognition (the key picture, the share card)
//   2 recognition-ring  3 kill-apoptosis  4 clearance-fade
// Motion (the cover's one exception to "nothing moves on its own"): when the cover first comes into view it
// plays once from 0 to 1 (3 s). Play (the button, or a tap on the plate) runs 1 to 4 (10 s); the button
// pauses it, and at the end reads Replay, which runs 0 to 4. Reduced motion shows the still, and each
// press cuts to the next moment. Nothing runs off-screen.
//
// The picture is a function of one number, the story's time t (0..4): render(t) poses every part, so a
// still, a cut and a frame of the play are the same drawing.
import * as F from '../focus/index.js';

const { I } = F;
const D2R = Math.PI / 180, TAU = Math.PI * 2;
const fx = (v) => Math.round(v * 100) / 100;
const lerp = (a, b, k) => a + (b - a) * k;
const angDiffDeg = (a, b) => ((((a - b) % 360) + 540) % 360) - 180;
const lerpAng = (a, b, k) => a + angDiffDeg(b, a) * k;
const ease = (a, b, t) => F.smooth(F.clamp((t - a) / (b - a), 0, 1));

const LAYOUTS = {
  desktop: { w: 1152, h: 680, from: 940, max: 1.2 },
  tablet: { w: 600, h: 760, max: 1.25 },
  compact: { w: 328, h: 760, max: 1.5 },
};
const STATES = ['patrol-hunter-approaches', 'still-recognition', 'recognition-ring', 'kill-apoptosis', 'clearance-fade'];
const SEG = [3, 3.3, 3.3, 3.4];          // seconds from each moment to the next
const SAY = [
  'A killer T cell crawls on to the next cell it will touch, a cancer cell; another presses on a healthy cell’s own fragment, which does not fit its receptor.',
  'The T cell’s receptor fits an unfamiliar fragment displayed by the cancer cell.',
  'The T cell presses flat on the cancer cell and releases the contents of its granules into the gap at the contact.',
  'The T cell lets go unharmed. The cancer cell shrinks and dies by apoptosis.',
  'The cancer cell has broken into remains. The T cell checks the next cell and moves on.',
];

// ================================================================== the ground, its light and its planes
const night = F.HERO.ground.deep;   // home.css paints the plate in it before mount
const toneN = (entity) => F.tone(entity, 'subject', 'deep');   // a cell's tones on the night ground
const shade = (hex, dL, k = 1) => { const [L, a, b] = F.oklab(hex); return F.fromOklab([L + dL, a * k, b * k]); };
// the ground, from the layout's light out to its `reach`: [offset, OKLab lightness step, chroma ×]
const POOL = [[0, 0.1, 1.2], [0.22, 0.05, 1.12], [0.52, -0.03, 1], [1, -0.12, 0.85]];
/** the ground's colour at (x, y) */
function groundAt(G, x, y) {
  const o = Math.min(1, Math.hypot(x - G.light.x, y - G.light.y) / G.light.reach);
  let i = 0; while (i < POOL.length - 2 && POOL[i + 1][0] < o) i++;
  const [o0, l0, k0] = POOL[i], [o1, l1, k1] = POOL[i + 1], u = (o - o0) / (o1 - o0);
  return shade(night, lerp(l0, l1, u), lerp(k0, k1, u));
}
const HEX = /^#[0-9a-f]{6}$/i, REF = /^url\(["']?#([^"')]+)["']?\)$/;
/**
 * every colour in node moved t of the way to `ground` (OKLab): a plane of depth. warm: only its lightness goes there,
 * while its hue turns a little toward tan and keeps its colour, so that sand in shade is neither grey nor khaki. The
 * kit's washes are gradients: each is copied once per ground and step, its stops moved the same way.
 */
function toward(node, ground, t, { warm = false } = {}) {
  const [GL, Ga, Gb] = F.oklab(ground), cs = Math.cos(-0.12), sn = Math.sin(-0.12), c = 1.2 - 0.25 * t;
  const move = (hex) => { const [L, a, b] = F.oklab(hex), l = L + (GL - L) * t; return F.fromOklab(warm ? [l, (a * cs - b * sn) * c, (a * sn + b * cs) * c] : [l, a + (Ga - a) * t, b + (Gb - b) * t]); };
  let root = node; while (root && !root.dataset?.fkIds) root = root.parentNode;
  for (const n of node.querySelectorAll('[fill], [stroke]')) {
    if (n.closest('clipPath, defs')) continue;
    for (const k of ['fill', 'stroke']) {
      const v = n.getAttribute(k); if (!v) continue;
      if (HEX.test(v)) { n.setAttribute(k, move(v)); continue; }
      const id = REF.exec(v)?.[1]; if (!id || !root) continue;
      const key = `${id}-t${Math.round(t * 100)}${warm ? 'w' : ''}${ground.slice(1)}`;
      if (!root.querySelector(`linearGradient[id="${key}"]`)) {
        const src = root.querySelector(`linearGradient[id="${id}"]`); if (!src) continue;
        const copy = src.cloneNode(true); copy.setAttribute('id', key);
        for (const s of copy.children) s.setAttribute('stop-color', move(s.getAttribute('stop-color')));
        src.parentNode.appendChild(copy);
      }
      n.setAttribute(k, `url(#${key})`);
    }
  }
  return node;
}
// names: light tints at 7:1 on the ground; the healthy cell's a sand, not near-white, so that it does not
// outshine the names of the event
const NAME_INK = (entity) => F.inkOn(entity === 'healthy' ? F.tone('healthy').nuc : F.mix(entity === 'virus' ? F.ROLE.virus.lit : F.tone(entity).lit, F.INK.white, 0.25), night, 7);
const LEAD_INK = F.mix(F.INK.frame, night, 0.12);
const RING_INK = F.INK.paper;

// how far a plane, or a cell that is not the event, moves toward the ground
const PLANE = { mid: 0.5, bystander: 0.42, pair: 0.24, dead: 0.06, remains: 0.18 };

// ================================================================== the contact
// the unfamiliar fragment: the kit's knob made half as large again, so that its red is seen from across the plate and on a
// phone. In units of the peptide's size: half its width at its foot and at its shoulder, and how far its crown stands over the stalk
const KNOB = { foot: 1.05, top: 0.72, crown: 2.45 };
const FREE = 0.7;   // the size of the receptors that hold nothing, a share of the one that is set on a fragment
/**
 * The two molecules at cell scale, from one unit u (the peptide's size, px): MHC class I and the T-cell receptor, cut to
 * close on the knob, and how far apart two membranes stand when it has (fit) and when it rests over a cell's own lid,
 * finding nothing to hold, with half a unit of ground between (off). wide: the receptor's half-width; ring: the
 * recognition ring's radius, and `at` its centre, from the membrane.
 */
function contactOf(u) {
  const mhc = { len: 1.25 * u, r: u }, tcr = { len: 2.15 * u, cup: 1.5 * u }, R = F.REACH.tcr(tcr);
  return { u, mhc, tcr, fit: mhc.len + KNOB.crown * u + R.dock - 0.3, off: F.REACH.mhc({ ...mhc, role: 'pep' }).tip + 0.5 * u + R.tip, tip: R.tip * FREE, wide: R.half, ring: 3.3 * u, at: mhc.len + 1.75 * u };
}
/** the knob on an MHC pin m ({ x, y, ang }, its stalk len long, u the peptide's size), in place of the kit's */
function knob(m, { x, y, ang, len, u }) {
  const a = (ang + 90) * D2R, c = Math.cos(a), s = Math.sin(a), { foot, top, crown } = KNOB, y0 = -(len + 0.92 * u), H = crown - 0.92;
  const at = ([p, q]) => [x + p * u * c - (y0 + q * u) * s, y + p * u * s + (y0 + q * u) * c];
  const half = [[top * 0.5, -H * 0.985], [top * 0.96, -H * 0.76], [top * 1.1, -H * 0.4], [foot, -0.02], [foot * 0.5, 0.24]];
  const ch = I.mapChain(I.spline([[0, -H], ...half, [0, 0.27], ...half.map(([p, q]) => [-p, q]).reverse()], true, 0.5), at), pep = F.MOL.pep;
  m.bead.setAttribute('d', I.toD(ch, 2)); m.bead.setAttribute('fill', pep.base);
  const line = m.bead.cloneNode(); line.setAttribute('fill', 'none');
  F.el('path', { d: I.halfTone([ch], I.LIGHT, 0.5 * u), fill: pep.deep, 'fill-rule': 'evenodd' }, m.grp);
  m.grp.appendChild(line);
}

// ================================================================== a killer T cell, posed frame by frame
const N = 168;   // points on its outline
const table = (S) => (a) => { const f = ((((a / TAU) % 1) + 1) % 1) * S.length, i = Math.floor(f) % S.length, k = f - Math.floor(f); return lerp(S[i], S[(i + 1) % S.length], k); };
/** on the outline with radius R(a): its point along deg and the direction of its normal there (over a chord, so that a pin does not lean with a small wave of the edge) */
function edgeOn(R, deg) {
  const a = deg * D2R, rr = R(a), h = 0.16, p0 = [R(a - h) * Math.cos(a - h), R(a - h) * Math.sin(a - h)], p1 = [R(a + h) * Math.cos(a + h), R(a + h) * Math.sin(a + h)];
  return [rr * Math.cos(a), rr * Math.sin(a), Math.atan2(-(p1[0] - p0[0]), p1[1] - p0[1]) / D2R];
}
const radii = (cell) => Array.from({ length: N }, (_, i) => { const [ex, ey] = cell.edge((i / N) * 360); return Math.hypot(ex - cell.x, ey - cell.y); });
/**
 * tRig(p, { r, D, seed, hof, n, paint }): the kit's killer T cell, drawn once at the origin, and set(pose), which moves
 * and reshapes it in place:
 *   x, y, pol   its centre and the way it faces (deg: its front, or the cell it is on)
 *   dk          0 crawling (drawn out along pol, as the kit's activated cell), 1 on a cell (round, one receptor along pol)
 *   flat        1: pressed flat on its target (flatten())
 *   g           its granules: 0 clustered behind the nucleus, 1 gathered at the contact, the nucleus drawn back
 *   fuse, gone  two granules fused with the membrane, their contents crossing the gap; then gone (six became four)
 * hof: the way its clear cytoplasm lies (deg). free: where its receptors stand from the way it faces (deg), the first on
 * its target, the others leaning a little and unlike in size. kills: it comes to release its granules' contents. paint:
 * retones what is drawn (a plane of depth).
 */
function tRig(p, { r, D, seed = 1, hof = -60, free, kills = false, paint = (q) => q }) {
  const grp = F.g(p, { class: 'hh-killer' });
  const cell = F.killerT(grp, { x: 0, y: 0, r, seed, hof, granules: false });
  for (const el of cell.grp.querySelectorAll('.fk-b-tex')) el.remove();   // hidden in every morph: left out, so that nothing blinks
  const sh = cell.grp.querySelector('.fk-b-shade');
  if (sh) sh.dataset.w = fx(r * 0.2);
  const round = table(radii(cell));
  let blast = null;   // (made when it first crawls)
  const crawl = (a) => lerp((blast ??= table(radii(F.killerT(F.g(null), { x: 0, y: 0, r: r * 0.9, seed: 2, state: 'activated', polarity: 0, granules: false }))))(a), r * (1.04 + 0.1 * Math.cos(a)), 0.5);   // the kit's crawling cell, its broad front a little rounder
  const withG = r >= 20;
  // receptors: each drawn once a side of the light, and set in place by a transform
  const pins = F.g(null, { class: 'hh-tcr' });
  grp.insertBefore(pins, grp.firstChild);
  const vary = I.rng(seed * 31 + 5);
  const tcr = free.map((_, i) => {
    const g = F.g(pins), two = [-90, 90].map((ang) => { const q = F.g(g); F.tcrPin(q, { x: 0, y: 0, ang, ...D.tcr }); return q; });
    return { g, two, lean: i ? (i % 2 ? 1 : -1) * (3 + 6 * vary()) : 0, k: i ? FREE * (0.93 + 0.14 * vary()) : 1 };
  });
  const gr = Math.max(1.9, r * 0.088);
  const grans = withG ? Array.from({ length: 6 }, (_, i) => F.granule(grp, { x: 0, y: 0, r: gr * [1.08, 0.92, 1, 0.86, 1.04, 0.96][i], seed: i * 3 + 2 })) : [];
  const spill = F.g(grp), domes = [];
  if (kills) for (const s of [-1, 1]) {
    const g = F.g(grp); F.granule(g, { x: 0, y: 0, r: gr * 1.5, docked: true, dir: 1 }); domes.push({ g, s });
  }
  // what the two release: a few molecules of each kind, on their way over
  const drops = kills ? [[-1, 0.18, 'p'], [-1, 0.62, 'g'], [-1, 1, 'p'], [1, 0.3, 'g'], [1, 0.72, 'p'], [1, 1.02, 'g']].map(([s, k, kind], i) => {
    const g = F.g(spill), q = Math.max(0.55, gr * 0.17);
    if (kind === 'p') F.perforin(g, { x: 0, y: 0, ang: [12, -16, 22, 0, -20, 0][i], s: q }); else F.granzyme(g, { x: 0, y: 0, s: q * 0.92 });
    return { g, s, k };
  }) : [];
  paint(grp);
  // granules in the cell's own frame, [deg from the way it faces, distance × r]: behind the nucleus, at the contact
  const REAR = [[148, 0.82], [167, 0.87], [187, 0.8], [206, 0.86], [177, 0.68], [224, 0.82]];
  // (on the side the wedge to the lens leaves by, they lie above its edge)
  const FRONT = [[-94, 0.86], [44, 0.72], [-113, 0.8], [63, 0.8]], FLAT = [0, 92, 133, 163, 204, 238];
  let pressed = null, gap = 0, home = true;

  function set(pose) {
    const { x, y, pol } = pose, dk = pose.dk ?? 0, f = pressed ? pose.flat ?? 0 : 0, m = 1 - dk, P = pol * D2R;
    grp.setAttribute('transform', `translate(${fx(x)} ${fx(y)})`);
    const R = (a) => { let q = round(a); if (m > 0.001) q = lerp(q, crawl(a - P), m); if (f > 0.001) q = lerp(q, pressed(a), f); return q; };
    if (m > 0.001 || f > 0.001) {
      const d = F.blobD(0, 0, R, { n: N });
      cell.body.set(d);
      home = false;
    } else if (!home) { cell.body.set(cell.outline()); home = true; }
    const loc = (deg, dist) => F.polar(0, 0, dist, pol + deg);
    const g = pose.g ?? 0, fuse = pose.fuse ?? 0, gone = pose.gone ?? 0, face = R(P);
    // on a cell its nucleus stands about the middle, and draws back as it presses
    const back = lerp(lerp(withG ? 0.03 : 0, -0.12, m), -0.2 - 0.06 * f, Math.max(g, 0.5 * f));
    cell.nucleus.move(...loc(0, back * r));
    cell.nucleus.scale(lerp(1, 0.86, Math.max(m, f)));
    if (withG) {
      const off = D.wide + gr * 1.2;
      grans.forEach((q, i) => {
        const [ra, rd] = REAR[i];
        let ga, gd;
        if (i < 4) { ga = FRONT[i][0]; gd = FRONT[i][1] * r * lerp(1, 0.94, f); } else { const w = (i === 4 ? -1 : 1) * off, u = face - gr * 1.5; ga = Math.atan2(w, u) / D2R; gd = Math.hypot(w, u); }
        // round the nucleus, not through it
        const from = ga < 0 ? ra - 360 : ra, a = lerp(from, ga, g), [gx, gy] = loc(a, lerp(rd * r * lerp(1, 0.96, m), gd, g));
        q.setAttribute('transform', `translate(${fx(gx)} ${fx(gy)})`);
        F.setAlpha(q, i >= 4 ? (1 - fuse) * (1 - gone) : 1);
      });
      for (const { g: dg, s } of domes) {
        const a = pol + Math.atan2(s * off, face) / D2R, [bx, by, bn] = edgeOn(R, a);
        dg.setAttribute('transform', `translate(${fx(bx)} ${fx(by)}) rotate(${fx(bn - 90)})`);
        F.setAlpha(dg, fuse * (1 - gone));
      }
      const go = lerp(0.25, 1, F.smooth(fuse));
      for (const q of drops) {
        const d = (gap - gr * 1.1) * q.k * go * 0.86 + gr * 0.5, w = q.s * (off + (q.k - 0.4) * gr * 1.1), cs = Math.cos(P), sn = Math.sin(P), u = face + d;
        q.g.setAttribute('transform', `translate(${fx(cs * u - sn * w)} ${fx(sn * u + cs * w)})`);
      }
      F.setAlpha(spill, ease(0.15, 0.75, fuse) * (1 - gone));
    }
    tcr.forEach(({ g: tg, two, lean, k: size }, i) => {
      const o = lerp(free[i] + (i ? 0 : 30 * m), FLAT[i], f), [qx, qy, qn] = edgeOn(R, pol + o), ang = i ? qn + lean : lerpAng(qn, pol, dk);
      const k = i ? size : lerp(FREE, 1, dk), up = Math.abs(angDiffDeg(ang, -90)) <= 90 ? 0 : 1;
      two[0].style.display = up ? 'none' : ''; two[1].style.display = up ? '' : 'none';
      tg.setAttribute('transform', `translate(${fx(qx - Math.cos(ang * D2R) * 0.6)} ${fx(qy - Math.sin(ang * D2R) * 0.6)}) rotate(${fx(ang - (up ? 90 : -90))}) scale(${fx(k)})`);
    });
  }
  return {
    grp, r, set,
    /**
     * the outline pressed on a cell of radius Q: broad across the contact, one even face that follows the other's
     * surface, the membranes `dist` px apart at (px, py) along pol → the pose's centre
     */
    flatten(Q, [px, py], pol, dist) {
      const P = pol * D2R, d0 = r * 0.7, q = Q * 1.7, D0 = d0 + q, k = r * 0.22;
      pressed = table(Array.from({ length: N }, (_, i) => {
        const a = (i / N) * TAU, d = Math.atan2(Math.sin(a - P), Math.cos(a - P)), sn = Math.sin(d), cs = Math.cos(d);
        const free = r * (1.03 + 0.3 * sn * sn) * (1 + 0.03 * cs) + (cs < 0 ? round(a) - r : 0), disc = q * q - D0 * D0 * sn * sn;
        if (cs <= 0 || disc <= 0) return free;
        const lim = D0 * cs - Math.sqrt(disc), h = Math.max(k - Math.abs(free - lim), 0) / k;
        return Math.min(free, lim) - (h * h * k) / 4;
      }));
      gap = dist;
      const d = dist + pressed(P);
      return { x: px - Math.cos(P) * d, y: py - Math.sin(P) * d };
    },
    /** the distance from its centre to its membrane along deg, round */
    front: (deg) => round(deg * D2R),
  };
}

// ================================================================== composition per layout
/*
 * Per layout:
 *   near, mid       each plane's contact unit u and T-cell radius rt
 *   C               the cancer cell; cPins what it displays [deg, 'hot' | 'pep']; dock: the one T1's receptor closes on;
 *                   label: the one that is named
 *   cells           body cells: [plane, x, y, r, seed, sides, displayed at deg]
 *   T               each T cell's plane, where its receptors stand (`free`, tRig) and its poses at the five moments (and between them, keys at
 *                   t), each { on, ang, mode: 'off' | 'fit' | 'flat' } against a cell, { at: [x, y], pol }
 *                   crawling, or { off, ang, back, side, pol } (let go: `back` × r from where it was
 *                   docked, then moved by `side` [dx, dy])
 *   lens            the lens on the recognition: its centre, radius and px per nm
 *   names           where each name stands
 *   pair            the counter-case: the named healthy cell and the T cell that presses on it
 *   light           the pool of light in the ground: its centre and how far it reaches
 *   field           the cells printed in the ground [x, y, r, seed, strength], out to the widest plate
 */
const GEO = {
  desktop: {
    near: { u: 9, rt: 54 }, mid: { u: 3.6, rt: 25 },
    C: { x: 735, y: 479, r: 124, seed: 5 },
    cPins: [[-114, 'pep'], [-74, 'hot'], [-42, 'pep'], [10, 'pep'], [31, 'hot'], [70, 'pep'], [106, 'pep'], [130, 'hot'], [171, 'pep'], [-148, 'pep']],
    dock: -74, label: 31,
    lens: { x: 1020, y: 418, r: 108, s: 10.2 },
    pair: ['H1', 'T2'], light: { x: 835, y: 405, reach: 980 },
    field: [
      [30, 668, 104, 3, 0.8], [262, -10, 78, 6, 0.75], [452, 716, 84, 9, 0.8], [938, 604, 112, 12, 1], [640, 206, 88, 15, 0.9],
      [1128, 236, 84, 18, 0.9], [-150, 250, 96, 21, 0.7], [1300, 380, 120, 24, 0.7], [-330, 600, 120, 4, 0.6], [1480, 90, 100, 7, 0.6],
    ],
    cells: {
      H1: ['near', 1062, 107, 66, 8, 6, [180, -98, -60, 13, 73]],
      H2: ['near', 1196, 590, 78, 3, 7, [176, -142, -98]],
      H3: ['near', 534, 700, 78, 12, 6, [-134, -84, -20]],
      M1: ['mid', 634, 52, 38, 5, 6, [172, 118, 62, 8]],
    },
    T: {
      T1: { plane: 'near', free: [0, 57, 98, 163, 201, 252], keys: [
        [0, { at: [646, 247], pol: 48 }], [0.34, { on: 'C', ang: -114, mode: 'off' }], [0.5, { on: 'C', ang: -112, mode: 'off' }],
        [0.8, { on: 'C', ang: -74, mode: 'off' }], [0.93, { on: 'C', ang: -74, mode: 'fit' }],
        [1.05, { on: 'C', ang: -74, mode: 'fit' }], [1.45, { on: 'C', ang: -74, mode: 'flat' }],
        [2.08, { on: 'C', ang: -74, mode: 'flat' }], [2.55, { off: 'C', ang: -74, back: 0.3, side: [-56, 0], pol: 160 }],
        [3.02, { off: 'C', ang: -74, back: 0.3, side: [-56, 0], pol: 160 }], [3.32, { at: [626, 280], pol: 140 }], [3.62, { at: [574, 380], pol: 105 }], [3.92, { on: 'H3', ang: -84, mode: 'off' }],
      ] },
      // it stays on H1's own fragment, its receptor over the lid, from first to last: the counter-case stands
      // beside the event throughout
      T2: { plane: 'near', free: [0, 46, 98, 178, 250], keys: [[0, { on: 'H1', ang: 180, mode: 'off' }], [4, { on: 'H1', ang: 180, mode: 'off' }]] },
      T3: { plane: 'mid', free: [0, 66, 112, 183, 229], keys: [
        [0, { at: [560, 118], pol: -30 }], [0.15, { at: [560, 118], pol: -30 }], [0.8, { on: 'M1', ang: 172, mode: 'off' }],
        [1.2, { on: 'M1', ang: 172, mode: 'off' }], [1.8, { on: 'M1', ang: 118, mode: 'off' }],
        [2.2, { on: 'M1', ang: 118, mode: 'off' }], [2.85, { at: [540, 60], pol: 190 }],
        [3.2, { at: [540, 60], pol: 190 }], [3.85, { on: 'M1', ang: 172, mode: 'off' }],
      ] },
    },
    names: {
      cls: 'fk-name', lh: 18,
      T1: { dx: -6, dy: -9, anchor: 'middle' },
      healthy: { at: [1064, 218], anchor: 'middle', own: { pin: ['H1', 180], at: [-4, -72], anchor: 'middle', to: [0, -0.5] } },
      cancer: { dy: 24, anchor: 'middle' },
      other: { at: [36, 52], anchor: 'start' },
      remains: { at: [13, -92], anchor: 'middle' },
    },
  },
  // the scene in a band 600 × 400 over the words (from y 424)
  tablet: {
    near: { u: 6.4, rt: 35 }, mid: { u: 2.7, rt: 18 },
    C: { x: 224, y: 277, r: 82, seed: 5 },
    cPins: [[-112, 'pep'], [-66, 'hot'], [-8, 'pep'], [30, 'hot'], [54, 'pep'], [100, 'pep'], [139, 'hot'], [163, 'pep'], [-150, 'pep']],
    dock: -66, label: 30,
    lens: { x: 440, y: 254, r: 74, s: 7 },
    pair: ['H1', 'T2'], light: { x: 300, y: 230, reach: 920 },
    field: [
      [40, 60, 62, 6, 0.8], [330, 372, 74, 12, 1], [560, 250, 60, 18, 0.9], [20, 700, 90, 3, 0.7], [570, 620, 84, 9, 0.7], [150, 150, 58, 15, 0.9],
      [-120, 330, 70, 21, 0.6], [720, 400, 80, 24, 0.6],
    ],
    cells: {
      H1: ['near', 502, 72, 44, 8, 6, [180, -76, -42, 9, 57]],
      H2: ['near', 596, 366, 58, 3, 7, [-172, -128, -86]],
      H3: ['near', 34, 372, 50, 12, 6, [-104, -54, 4]],
      M1: ['mid', 88, 58, 27, 5, 6, [172, 118, 50, -30]],
    },
    T: {
      T1: { plane: 'near', free: [0, 57, 98, 163, 201, 252], keys: [
        [0, { at: [163, 126], pol: 60 }], [0.34, { on: 'C', ang: -114, mode: 'off' }], [0.5, { on: 'C', ang: -112, mode: 'off' }],
        [0.8, { on: 'C', ang: -66, mode: 'off' }], [0.93, { on: 'C', ang: -66, mode: 'fit' }],
        [1.05, { on: 'C', ang: -66, mode: 'fit' }], [1.45, { on: 'C', ang: -66, mode: 'flat' }],
        [2.08, { on: 'C', ang: -66, mode: 'flat' }], [2.55, { off: 'C', ang: -66, back: 0.3, side: [-40, 0], pol: 160 }],
        [3.1, { off: 'C', ang: -66, back: 0.3, side: [-40, 0], pol: 160 }], [3.5, { at: [112, 172], pol: 120 }], [3.9, { on: 'H3', ang: -54, mode: 'off' }],
      ] },
      T2: { plane: 'near', free: [0, 46, 98, 178, 250], keys: [[0, { on: 'H1', ang: 180, mode: 'off' }], [4, { on: 'H1', ang: 180, mode: 'off' }]] },
      T3: { plane: 'mid', free: [0, 66, 112, 183, 229], keys: [
        [0, { at: [40, 134], pol: -70 }], [0.15, { at: [40, 134], pol: -70 }], [0.8, { on: 'M1', ang: 118, mode: 'off' }],
        [1.2, { on: 'M1', ang: 118, mode: 'off' }], [1.8, { on: 'M1', ang: 172, mode: 'off' }],
        [2.2, { on: 'M1', ang: 172, mode: 'off' }], [2.85, { at: [34, 128], pol: 100 }],
        [3.2, { at: [34, 128], pol: 100 }], [3.85, { on: 'M1', ang: 118, mode: 'off' }],
      ] },
    },
    names: {
      cls: 'fk-name', lh: 18,
      T1: { dx: -6, dy: -8, anchor: 'middle' },
      healthy: { at: [512, 147], anchor: 'middle', own: { pin: ['H1', 180], at: [0, -50], anchor: 'middle', to: [0, -0.5] } },
      cancer: { dy: 18, anchor: 'middle' },
      other: { at: [24, 40], anchor: 'start' },
      remains: { at: [46, -64], anchor: 'middle' },
    },
  },
  // the scene in y 0–372 over the words (from y 392), composed for the phone's shape: the healthy check across the top,
  // the cancer cell low at the left with its T cell on it, the lens beside the contact at the right
  compact: {
    near: { u: 5.5, rt: 27 }, mid: { u: 2.8, rt: 15 },
    C: { x: 113, y: 271, r: 64, seed: 5 },
    cPins: [[-95, 'pep'], [-64, 'hot'], [-7, 'pep'], [32, 'hot'], [58, 'pep'], [103, 'pep'], [142, 'hot'], [167, 'pep'], [-146, 'pep']],
    dock: -64, label: 32,
    lens: { x: 265, y: 234, r: 50, s: 4.7 },
    pair: ['H1', 'T2'], light: { x: 170, y: 220, reach: 768 },
    field: [
      [18, 70, 48, 6, 0.8], [226, 338, 56, 12, 1], [316, 150, 40, 18, 0.9], [10, 640, 80, 3, 0.7], [356, 606, 64, 9, 0.7], [-70, 300, 50, 21, 0.6], [400, 330, 60, 24, 0.6],
    ],
    cells: {
      H1: ['near', 266, 65, 35, 8, 6, [180, -84, -49, 12, 66]],
      H2: ['near', -3, 130, 36, 12, 6, [-64, 14, 62]],
    },
    T: {
      T1: { plane: 'near', free: [0, 57, 98, 163, 201, 252], keys: [
        [0, { at: [97, 139], pol: 70 }], [0.12, { at: [97, 139], pol: 70 }], [0.4, { on: 'C', ang: -97, mode: 'off' }], [0.52, { on: 'C', ang: -95, mode: 'off' }],
        [0.8, { on: 'C', ang: -64, mode: 'off' }], [0.93, { on: 'C', ang: -64, mode: 'fit' }],
        [1.05, { on: 'C', ang: -64, mode: 'fit' }], [1.45, { on: 'C', ang: -64, mode: 'flat' }],
        [2.08, { on: 'C', ang: -64, mode: 'flat' }], [2.55, { off: 'C', ang: -64, back: 0.3, side: [-34, 1], pol: 170 }],
        [3.1, { off: 'C', ang: -64, back: 0.3, side: [-34, 1], pol: 170 }], [3.85, { on: 'H2', ang: 14, mode: 'off' }],
      ] },
      T2: { plane: 'near', free: [0, 47, 165, 207, 250], keys: [[0, { on: 'H1', ang: 180, mode: 'off' }], [4, { on: 'H1', ang: 180, mode: 'off' }]] },
    },
    names: {
      cls: 'fk-gloss', lh: 15,
      T1: { dx: -9, dy: -7, anchor: 'middle' },
      healthy: { at: [268, 130], anchor: 'middle', own: { pin: ['H1', 180], at: [-10, -46], anchor: 'middle', to: [0, -0.5] } },
      cancer: { dx: 0, dy: 13, anchor: 'middle' },
      other: { at: [22, 34], anchor: 'start' },
      remains: { at: [6, -50], anchor: 'middle' },
    },
  },
};

// ================================================================== the figure
export default async function mount(fig, ctx) {
  let S = null;           // the scene drawn for the current layout
  let T = ctx.reducedMotion ? 1 : 0;   // the story's time
  let tl = null, userPaused = false;
  const P = { t: T };
  let mounted = false;

  function* draw(root, L) {
    const G = GEO[L.name] || GEO.desktop, half = ctx.width / L.scale / 2;
    S?.job?.cancel();
    S = yield* build(root, L, G, { t: T, shown: [L.w / 2 - half, L.w / 2 + half] });
    if (mounted) S.job = F.later(S.rest);   // (at the first draw it would run between the mount's parts, and hold the picture up)
    render(S, T);
  }

  await F.focusStage(ctx, { layouts: LAYOUTS, draw });
  mounted = true;
  S.job = F.later(S.rest);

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
  // on arrival, once: the patrol comes upon the cancer cell and the receptor closes on the knob
  if (!ctx.reducedMotion) ctx.onceVisible(() => { if (!tl && T < 1) run(T, 1); });
  else paintButton();

  // the states file reaches each moment by name (tools/states/home-hero.json)
  fig.__hh = {
    show(name) { const k = STATES.indexOf(name); if (k >= 0) { userPaused = false; cut(k); } },
    at(t) { cut(F.clamp(t, 0, 4)); },
    pauseAt(t) { userPaused = true; run(Math.floor(t), Math.min(4, Math.floor(t) + 1)); tl?.pause(); if (tl) { tl.progress((t - Math.floor(t))); T = P.t; render(S, T); } paintButton(); },
  };

  return {
    destroy() { stopTl(); S?.job?.cancel(); delete fig.__hh; },
  };
}

// ================================================================== the scene
// the dying cell's nucleus in dense pieces, the largest off the middle and the rest trailing from it: [u, v, r] × the cell's radius
const DEAD = [[-0.22, -0.04, 0.25], [0.1, 0.16, 0.15], [0.27, -0.1, 0.1], [-0.06, 0.42, 0.075], [0.42, 0.2, 0.055]];
/** its blebs, each between two of what it still displays (pins: [deg, …]) where there is room: [deg, height × the cell's radius] */
function blebsOf(pins) {
  const at = pins.map(([d]) => (d + 360) % 360).sort((a, b) => a - b), H = [0.07, 0.3, 0.11, 0.18, 0.06, 0.26];
  return at.flatMap((d, i) => { const gap = (i ? 0 : 360) + d - at[(i + at.length - 1) % at.length], mid = d - gap / 2; return gap < 28 ? [] : gap > 50 ? [[mid - gap * 0.17, 0.11], [mid + gap * 0.15, 0.22]] : [[mid, H[i % 6] * Math.min(1, gap / 38)]]; });
}
/**
 * What a cell displays: MHC class I at each of list ([deg, 'pep' | 'hot'], or deg), under its body, no two alike: each
 * leans 3 to 9 degrees and stands up to a tenth taller or lower, but for those a receptor is set on or a label names
 * (still, deg), which stand straight at the plane's size. → cell.pinList [{ deg, head }]
 */
function display(cell, list, size, seed, still = []) {
  const q = I.rng(seed * 53 + 7), pins = F.g(null, { class: 'fk-pins' });
  cell.grp.insertBefore(pins, cell.grp.firstChild);
  cell.pinList = list.map((e) => {
    const [deg, role] = Array.isArray(e) ? e : [e, 'pep'], [x, y, n] = cell.edge(deg, 0.4), u = q(), v = q(), w = q(), set = still.some((a) => Math.abs(angDiffDeg(a, deg)) < 5);
    const o = { x, y, ang: set ? n : n + (u < 0.5 ? -1 : 1) * (3 + 6 * v), len: size.len * (set ? 1 : 0.84 + 0.36 * w), r: size.r * (set ? 1 : 0.94 + 0.1 * u) }, m = F.mhcPin(pins, { ...o, role });
    if (role === 'hot') knob(m, { ...o, u: o.r });
    return { deg, head: m.head, foot: [x, y], ang: o.ang };
  });
  return cell;
}
/** a radial gradient for a pool of light: stops [[offset, colour, opacity]] */
function pool(root, defs, kind, x, y, r, stops) {
  const id = F.uid(root, kind), gr = F.el('radialGradient', { id, gradientUnits: 'userSpaceOnUse', cx: fx(x), cy: fx(y), r: fx(r) }, defs);
  for (const [o, c, a = 1] of stops) F.el('stop', { offset: o, 'stop-color': c, ...(a < 1 ? { 'stop-opacity': a } : {}) }, gr);
  return `url(#${id})`;
}
/**
 * The kit's healthy cell in a supple outline: `sides` uneven sides, each bowed by its own amount, and rounded corners,
 * so that it is as soft a body as the cells beside it.
 */
function bodyCell(p, { x, y, r, seed, sides }) {
  const c = F.healthyCell(p, { x, y, r, seed, sides }), q = I.rng(seed * 29 + 3), a0 = q() * TAU, M = 180;
  // an uneven polygon, evened over about 10 degrees either way, so that its corners round, and drawn halfway out to an uneven circle, so that its sides bow
  const V = Array.from({ length: sides }, (_, i) => { const a = a0 + ((i + (q() - 0.5) * 0.5) * TAU) / sides, k = r * (1.05 + (q() - 0.5) * 0.14); return [Math.cos(a) * k, Math.sin(a) * k]; });
  const raw = Array.from({ length: M }, (_, i) => I.rayHit(V, 0, 0, (i / M) * TAU + 1e-4).t), even = (i) => { let u = 0, w = 0; for (let k = -14; k <= 14; k++) { const g = Math.exp(-(k * k) / 50); u += g * raw[(i + k + M) % M]; w += g; } return u / w; };
  const p2 = q() * TAU, p3 = q() * TAU;
  const pts = Array.from({ length: M / 5 }, (_, i) => { const a = ((i * 5) / M) * TAU, k = even(i * 5) * 0.55 + r * (0.435 + 0.018 * Math.sin(2 * a + p2) + 0.018 * Math.sin(3 * a + p3)); return [Math.cos(a) * k, Math.sin(a) * k]; });
  const ch = I.spline(pts, true, 0.5), poly = I.flat(ch, 6), here = I.mapChain(ch, ([u, v]) => [u + x, v + y]), d = I.toD(here, 2);
  const body = c.body.grp, tex = [...body.querySelectorAll('.fk-b-tex')];
  c.body.set(d);
  // its stipple and mitochondria, kept inside the new outline
  if (tex.length) {
    const id = F.uid(p, 'soma'), clip = F.g(null, { 'clip-path': `url(#${id})` });
    body.insertBefore(clip, tex[0]);
    F.el('path', { d }, F.el('clipPath', { id }, clip));
    const inner = F.g(clip, { transform: `translate(${fx(x)} ${fx(y)})` });
    for (const el of tex) { el.removeAttribute('display'); inner.appendChild(el); }
  }
  const R = table(Array.from({ length: N }, (_, i) => I.rayHit(poly, 0, 0, (i / N) * TAU).t));
  c.edge = (deg, out = 0) => { const [ex, ey, n] = edgeOn(R, deg); return [x + ex + Math.cos(n * D2R) * out, y + ey + Math.sin(n * D2R) * out, n]; };
  return c;
}
/** the light along a chain's lit edge, a sliver w wide at its fullest (fill it evenodd) */
const sliver = (ch, w) => I.toD(ch, 2) + I.reserve([ch], w, I.LIGHT, 2);
/** a lit edge on each dense piece of the dying nucleus in grp: on this ground they are the darkest things there are, and would read as holes */
function litPieces(grp) {
  const c = toneN('cancer');
  for (const el of [...grp.querySelectorAll('.fk-chromatin:not([fill-rule])')]) for (const ch of I.parse(el.getAttribute('d'))) {
    const b = I.polyBox(I.flat(ch, 2));
    F.el('path', { d: sliver(ch, Math.min(2.4, Math.min(b[2] - b[0], b[3] - b[1]) * 0.13)), fill: F.mix(c.nuc, c.lit, 0.45), 'fill-rule': 'evenodd', ...(el.getAttribute('transform') ? { transform: el.getAttribute('transform') } : {}) }, el.parentNode);
  }
}
/**
 * The scene of a layout, in parts (the page has a turn at each yield). t: the moment it opens on; shown: the band of it the
 * plate shows now, [x0, x1]. What that moment does not show (the lens before it opens, the dying cell and its name, its
 * remains, a cell printed beyond the plate's edge) is drawn piece by piece by rest(), in idle time once the plate is
 * mounted (`job`); render() finishes it at once when the story gets there first.
 */
function* build(root, L, G, { t, shown }) {
  const W = { x: fx(L.x0), y: 0, width: fx(L.x1 - L.x0), height: L.h, 'data-fk-ground': '', class: 'fk-ground' };
  F.el('rect', { ...W, fill: night, 'data-layer': 'ground' }, root);
  const defs = F.el('defs', {}, root), C = G.C;
  F.el('rect', { ...W, fill: pool(root, defs, 'pool', G.light.x, G.light.y, G.light.reach, POOL.map(([o, dL, k]) => [o, shade(night, dL, k)])) }, root);
  // cells printed in the ground, tone on tone
  const field = F.g(root, { class: 'hh-field fk-ground', 'data-fk-ground': '' });
  const late = [];
  for (const [x, y, r, seed, k] of G.field) {
    const g = F.g(field), at = groundAt(G, x, y), print = () => { F.healthyCell(g, { x, y, r, seed, sides: 8 + (seed % 3), level: 'M' }); toward(F.recede(g, at), at, 1 - 0.42 * k); };
    if (x + r * 1.06 < shown[0] || x - r * 1.06 > shown[1]) late.push(print); else print();
  }
  yield;
  // the living cancer cell's own light in the ground
  const plum = F.mix(night, toneN('cancer').lit, 0.4), R = C.r * 1.7, hx = C.x + C.r * 0.08, hy = C.y + C.r * 0.1;
  const halo = F.el('circle', { cx: fx(hx), cy: fx(hy), r: fx(R), 'data-fk-ground': '', class: 'fk-ground hh-halo', fill: pool(root, defs, 'halo', hx, hy, R, [[0, plum], [0.5, plum, 0.8], [0.64, plum, 0.5], [0.82, plum, 0.16], [1, plum, 0]]) }, root);
  const beam = F.g(root, { class: 'hh-beam fk-ground', 'data-fk-ground': '' });
  const layer = { mid: F.g(root, { class: 'hh-mid' }), near: F.g(root, { class: 'hh-near' }) };
  const tMid = F.g(root, { class: 'hh-mid-t' }), cLayer = F.g(root, { class: 'hh-cancer' }), tNear = F.g(root, { class: 'hh-near-t' });
  const front = F.g(root), words = F.g(root, { class: 'hh-names' });
  const D = { near: contactOf(G.near.u), mid: contactOf(G.mid.u) };
  const [pairCell, pairT] = G.pair;

  // ---- body cells, each displaying its own fragments
  const cells = {}, met = (id) => Object.values(G.T).flatMap((t) => t.keys.map(([, k]) => k).filter((k) => k.on === id).map((k) => k.ang));   // where a receptor is set on cell `id` (deg)
  for (const [id, [plane, x, y, r, seed, sides, angs]] of Object.entries(G.cells)) {
    const c = display(bodyCell(layer[plane], { x, y, r, seed, sides }), angs, D[plane].mhc, seed, met(id));
    toward(c.grp, groundAt(G, x, y), plane === 'mid' ? PLANE.mid : id === pairCell ? PLANE.pair : PLANE.bystander, { warm: true });
    if (plane === 'mid') toward(c.grp, groundAt(G, x, y), 0.18);
    cells[id] = c;
  }

  yield;
  // ---- the cancer cell: alive (mostly its own fragments, three unfamiliar), dying, remains
  const show = (cell) => display(cell, G.cPins, D.near.mhc, C.seed, [...met('C'), G.label]);
  const aliveG = F.g(cLayer, { class: 'hh-alive' });
  const cc = cells.C = show(F.cancerCell(aliveG, { x: C.x, y: C.y, r: C.r, seed: C.seed }));
  const dyingG = F.g(cLayer, { class: 'hh-dying' });
  const scene = { L, G, cells, C, cc, aliveG, dyingG, halo, D, words };
  const shed = (G.dock + G.cPins[G.cPins.findIndex(([d]) => d === G.dock) + 1][0]) / 2;   // where a piece comes off: in the gap beside the fragment that was held
  late.push(() => {
    const dead = show(F.cancerCell(dyingG, { x: C.x, y: C.y, r: (C.r * 0.75) / 0.8, seed: C.seed, state: 'apoptotic', fragments: DEAD, blebs: blebsOf(G.cPins), bodies: [[shed, 1.44, 0.11, true], [12, 1.46, 0.08, false]] }));
    litPieces(dead.grp); toward(dead.grp, night, PLANE.dead);
    scene.names.dying(dead);
  });
  const remG = scene.remG = F.g(cLayer, { class: 'hh-remains' }), k = C.r / 100;
  late.push(() => {
    for (const [dx, dy, r, ch] of [[-30, 0, 31, 1], [33, 26, 24, 2], [18, -44, 16, 0], [-6, 52, 12, 1], [66, -12, 9, 0], [52, 62, 7, 0]]) {
      F.apoptoticBody(remG, { x: C.x + dx * k, y: C.y + dy * k, r: Math.max(3.5, r * k), entity: 'cancer', seed: r, chromatin: ch, lw: 1.1 });
    }
    for (const el of remG.querySelectorAll('.fk-b-wash')) F.el('path', { d: sliver(I.parse(el.getAttribute('d'))[0], 1.8), fill: F.mix(toneN('cancer').lit, F.INK.paper, 0.35), 'fill-rule': 'evenodd' }, el.parentNode);
    litPieces(remG); toward(remG, night, PLANE.remains);
  });

  // ---- T cells
  const T = {};
  for (const [id, spec] of Object.entries(G.T)) {
    const pl = G[spec.plane], quiet = spec.plane === 'mid' ? PLANE.mid : id === pairT ? PLANE.pair : 0;
    const at = groundAt(G, ...(spec.keys[0][1].at ?? [cells[spec.keys[0][1].on].x, cells[spec.keys[0][1].on].y]));
    const rig = tRig(spec.plane === 'mid' ? tMid : tNear, { r: pl.rt * (id === 'T2' ? 0.92 : 1), D: D[spec.plane], seed: { T1: 4, T2: 7, T3: 2 }[id], hof: id === 'T1' ? G.dock : 180, free: spec.free, kills: id === 'T1', paint: (n) => (quiet ? toward(n, at, quiet) : n) });
    T[id] = { rig, spec, pl, D: D[spec.plane] };
  }
  // T1 pressed flat on the cancer cell
  const [px, py, nd] = cc.edge(G.dock, 0.4);
  T.T1.flat = { ...T.T1.rig.flatten(C.r, [px, py], nd + 180, D.near.fit), pol: nd + 180 };

  yield;
  // ---- the ring round the contact (cream: on this ground the T cell's own line would vanish), and the lens on it
  const held = cc.pinList[G.cPins.findIndex(([a]) => a === G.dock)], spot = F.polar(...held.foot, D.near.at, held.ang);
  const over = F.g(front, { class: 'hh-beam-over' });
  const ring = F.recognition(front, { x: spot[0], y: spot[1], r: D.near.ring, line: RING_INK, lw: Math.max(1.5, G.near.u * 0.24), chip: false });
  const lens = () => { scene.lens = lensOf(root, front, [beam, over], G, spot, D.near.ring); };
  if (t < K.lens[0][0]) late.unshift(lens); else lens();

  Object.assign(scene, { T, ring, spot });
  scene.names = names(scene);
  scene.rest = () => { late.shift()?.(); return !late.length; };
  return scene;
}

/**
 * The lens on the recognition: the T cell's membrane above, the cancer cell's below, and the receptor closed on the
 * unfamiliar peptide, traced. set(open, shut, pay): it opens from the ring round the contact (0 to 1) and fades where it
 * stands (shut 0 to 1); pay 0 to 1, the granules' contents crossing the cleft beside the receptor; rr: the ring's radius
 * now. The wedge from ring to lens lies in two layers: beam, the lighter ground behind the cells, and over, in front of
 * them, a thin veil and the two edges, so that both are seen to leave the ring's rim and no other part of a cell.
 */
function lensOf(root, p, [beam, over], G, [sx, sy], sr) {
  const { x, y, r, s } = G.lens, grp = F.g(p, { class: 'hh-lens' });
  const lit = groundAt(G, x, y), wedge = F.el('path', { fill: shade(lit, 0.05, 1.1) }, beam);
  const veil = F.el('path', { fill: F.INK.paper, opacity: 0.1 }, over), edges = F.el('path', { fill: 'none', stroke: F.mix(lit, F.INK.paper, 0.8), 'stroke-width': 1 }, over);
  const lp = F.loupe(grp, { cx: 0, cy: 0, r, fill: shade(night, 0.13, 1.15), rim: F.INK.paper });
  const cyt = (entity) => F.mix(toneN(entity).sh, night, 0.42);
  const ground = F.contactGround(lp.inner, { box: [-r, -r, r, r], s, round: r, over: 2, top: { entity: 'cd8', wash: cyt('cd8') }, bottom: { entity: 'cancer', wash: cyt('cancer') } });
  const pay = F.g(lp.inner), q = s * 0.3;
  const mhc = F.mhc1(lp.inner, { ...ground.foot('bottom', 0), s, peptide: 'neo', labels: false });
  F.tcr(lp.inner, { ...ground.foot('top', 0), s, lift: 0.6, labels: false });
  residue(lp.inner, mhc.at);
  const drops = [[-0.73, 0.32, 'g', 0], [-0.58, 0.62, 'p', 24], [-0.64, 0.86, 'g', 0], [0.77, 0.4, 'p', -18], [0.63, 0.62, 'g', 0], [0.67, 0.88, 'p', 8]].map(([u, v, kind, ang]) => {
    const g = F.g(pay); if (kind === 'p') F.perforin(g, { x: 0, y: 0, ang, s: q }); else F.granzyme(g, { x: 0, y: 0, s: q });
    return { g, u, v };
  });
  let was = null;
  return {
    grp,
    set(k, shut, c, rr = sr) {
      const key = `${fx(k)}/${fx(shut)}/${fx(c)}/${fx(rr)}`; if (key === was) return; was = key;
      F.setAlpha(grp, ease(0, 0.3, k) * (1 - shut)); for (const q2 of [beam, over]) F.setAlpha(q2, ease(0.1, 0.6, k) * (1 - shut));
      if (!(k > 0) || shut >= 1) return;
      const e = F.smooth(k), cx = lerp(sx, x, e), cy = lerp(sy, y, e), z = lerp(sr / r, 1, e);
      grp.setAttribute('transform', `translate(${fx(cx)} ${fx(cy)}) scale(${Math.round(z * 1000) / 1000})`);
      // the two outer tangents of ring and lens
      const R = r * z, dx = cx - sx, dy = cy - sy, d = Math.hypot(dx, dy);
      if (d > Math.abs(R - rr) + 1) {
        const phi = Math.atan2(dy, dx), b = Math.acos((rr - R) / d), P = (sg, X, Y, q2) => `${fx(X + q2 * Math.cos(phi + sg * b))},${fx(Y + q2 * Math.sin(phi + sg * b))}`;
        const a0 = P(1, sx, sy, rr), a1 = P(1, cx, cy, R), b0 = P(-1, sx, sy, rr), b1 = P(-1, cx, cy, R), w = `M${a0}L${a1}L${b1}L${b0}A${fx(rr)},${fx(rr)} 0 1 1 ${a0}Z`;
        wedge.setAttribute('d', w); veil.setAttribute('d', w); edges.setAttribute('d', `M${a0}L${a1}M${b0}L${b1}`);
      } else for (const q2 of [wedge, veil, edges]) q2.setAttribute('d', '');
      F.setAlpha(pay, ease(0.05, 0.4, c));
      const h = ground.yBf - ground.yTf;
      for (const w of drops) w.g.setAttribute('transform', `translate(${fx(w.u * r * 0.98)} ${fx(ground.yTf + h * lerp(0.08, w.v * 0.92, c))})`);
    },
  };
}

/** the changed residue, half as large again as the kit's bead, on the same foot and in front of the receptor's loops */
function residue(p, at) {
  const [x, y0] = at.peptide[4], r0 = y0 - at.top[1], r = r0 * 1.5, y = y0 + r0 - r, pep = F.MOL.pep, ch = I.ellipse(x, y, r, r * 0.97, 20, 8);
  F.el('path', { d: I.toD(ch, 2), fill: pep.base }, p);
  F.el('path', { d: I.halfTone([ch], I.LIGHT, r * 0.5), fill: pep.deep, 'fill-rule': 'evenodd' }, p);
  F.el('path', { d: I.toD(ch, 2), fill: 'none', stroke: F.PEN, 'stroke-width': 1.3 }, p);
}

// ---------------------------------------------------------------- poses
/** a pose spec resolved to { x, y, pol, dk, flat, on, ang, reach } for T cell `id` (reach: how far the two membranes stand apart) */
function resolve(S, id, spec) {
  const t = S.T[id], D = t.D, rt = t.rig.r;
  if (spec.at) return { x: spec.at[0], y: spec.at[1], pol: spec.pol, dk: 0, flat: 0 };
  if (spec.off) {
    const base = resolve(S, id, { on: spec.off, ang: spec.ang, mode: 'fit' });
    const n = (base.pol + 180) * D2R, b = rt * spec.back, [sx, sy] = spec.side ?? [0, 0];
    return { x: base.x + Math.cos(n) * b + sx, y: base.y + Math.sin(n) * b + sy, pol: spec.pol, dk: 0, flat: 0 };
  }
  if (spec.mode === 'flat') return { ...t.flat, dk: 1, flat: 1, on: spec.on, ang: spec.ang };
  const reach = spec.mode === 'fit' ? D.fit : D.off;
  return { ...dockAt(S, id, spec.on, spec.ang, reach), dk: 1, flat: 0, on: spec.on, ang: spec.ang, reach };
}
function dockAt(S, id, on, ang, reach) {
  const [px, py, nd] = S.cells[on].edge(ang, 0.4), d = reach + S.T[id].rig.front(nd + 180);
  return { x: px + Math.cos(nd * D2R) * d, y: py + Math.sin(nd * D2R) * d, pol: nd + 180 };
}
/** T cell `id`'s pose at time t: between its keys, eased; a roll along one cell keeps to its surface */
function poseAt(S, id, t) {
  const keys = S.G.T[id].keys;
  let i = 0;
  while (i < keys.length - 1 && keys[i + 1][0] <= t) i++;
  const [t0, A] = keys[i];
  if (i === keys.length - 1 || t <= t0) return resolve(S, id, A);
  const [t1, B] = keys[i + 1], u = ease(t0, t1, t);
  const a = resolve(S, id, A), b = resolve(S, id, B);
  if (a.on && a.on === b.on && !a.flat && !b.flat) return { ...dockAt(S, id, a.on, lerpAng(a.ang, b.ang, u), lerp(a.reach, b.reach, u)), dk: 1, flat: 0 };
  return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), pol: lerpAng(a.pol, b.pol, u), dk: lerp(a.dk, b.dk, u), flat: lerp(a.flat, b.flat, u) };
}
/** a value keyed in time: [[t, v], ...], eased between keys */
function keyed(keys, t) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i], [t1, v1] = keys[i + 1];
    if (t <= t1) return lerp(v0, v1, ease(t0, t1, t));
  }
  return keys[keys.length - 1][1];
}
// T1's granules, the ring, the lens and the cancer cell, keyed in story time
const K = {
  g: [[1.25, 0], [1.75, 1], [2.3, 1], [2.85, 0]],
  fuse: [[1.7, 0], [1.98, 1]],
  gone: [[2.06, 0], [2.32, 1]],
  ring: [[0.8, 0], [0.93, 1], [2.04, 1], [2.2, 0]],
  ringR: [[1.1, 1], [1.5, 1.14]],
  lens: [[0.84, 0], [1, 1]],
  shut: [[2.04, 0], [2.2, 1]],
  pay: [[1.74, 0], [2, 1]],
  shrink: [[2.2, 0], [2.92, 1]],
  clear: [[3.3, 0], [3.62, 1]],
};

// ---------------------------------------------------------------- names
function names(S) {
  const { G, words } = S, NM = G.names, cls = NM.cls;
  const labs = [];
  const mk = (parent, x, y, name, entity, o = {}) => {
    const lab = F.label(parent, { x, y, name, fill: NAME_INK(entity), nameCls: cls, ...o });
    if (o.weight) for (const tx of lab.grp.querySelectorAll('text')) tx.style.fontWeight = o.weight;
    labs.push(lab);
  };
  // their leaders in the night's own tone, once all are written: they are measured together
  const inkLeaders = () => { for (const lab of labs.splice(0)) for (const l of lab.leaders) { l.path.style.stroke = LEAD_INK; l.dot?.setAttribute('fill', LEAD_INK); } };
  const two = (parent, x, y, a, b, entity, o = {}) => {
    const g = F.g(parent);
    mk(g, x, y, a, entity, o);
    const second = F.text(g, x, y + NM.lh, b, cls, { anchor: o.anchor || 'start', fill: NAME_INK(entity) });
    if (o.weight) second.style.fontWeight = o.weight;
    return g;
  };
  const out = {}, u = S.D.near.u;
  // the three cells are named in the name weight; the two fragments at the same size (so they stay
  // 12 px where the desktop layout is drawn smallest) in the gloss weight, a step lighter
  const frag = { weight: 450 };
  // the killer T cell's name rides above it
  out.t1 = F.g(words);
  mk(out.t1, 0, 0, 'Killer T cell', 'cd8', { anchor: NM.T1.anchor });
  // the healthy cell and its own fragment
  const H = NM.healthy;
  mk(words, H.at[0], H.at[1], 'Healthy cell', 'healthy', { anchor: H.anchor });
  const own = S.cells[H.own.pin[0]].pinList.find((q) => q.deg === H.own.pin[1]), [bx, by] = own.head, [tu, tv] = H.own.to;
  mk(words, bx + H.own.at[0], by + H.own.at[1], 'Own fragment', 'healthy', { ...frag, anchor: H.own.anchor, to: [bx + u * tu, by + u * tv] });
  // the cancer cell, alive and dying
  out.cancer = F.g(words);
  mk(out.cancer, 0, 0, 'Cancer cell', 'cancer', { anchor: NM.cancer.anchor });
  const li = G.cPins.findIndex(([a]) => a === G.label), [hx, hy] = S.cc.pinList[li].head, at = [hx + NM.other.at[0], hy + NM.other.at[1]];
  const rim = ({ foot, ang }) => F.polar(...F.polar(...foot, S.D.near.mhc.len + 1.75 * u, ang), 0.86 * u, ang + 90);   // the knob's near side, so that the dot does not hide it
  out.otherA = two(words, ...at, 'Unfamiliar', 'fragment', 'virus', { ...frag, anchor: NM.other.anchor, to: rim(S.cc.pinList[li]) });
  out.otherD = F.g(words);
  out.dying = (dead) => { two(out.otherD, ...at, 'Unfamiliar', 'fragment', 'virus', { ...frag, anchor: NM.other.anchor, to: rim(dead.pinList[li]) }); inkLeaders(); };
  out.remains = F.g(words);
  mk(out.remains, S.C.x + NM.remains.at[0], S.C.y + NM.remains.at[1], 'Remains of the cancer cell', 'cancer', { anchor: NM.remains.anchor });
  inkLeaders();
  return out;
}

// ---------------------------------------------------------------- render
/** every part posed at story time t (0..4) */
function render(S, t) {
  if (!S) return;
  const { C, D, names: NM, G } = S, DN = D.near;
  if (t > (S.lens ? K.shrink : K.lens)[0][0]) S.job.flush();
  let p1 = null;
  for (const id of Object.keys(S.T)) {
    const pose = poseAt(S, id, t);
    if (id === 'T1') { p1 = pose; Object.assign(pose, { g: keyed(K.g, t), fuse: keyed(K.fuse, t), gone: keyed(K.gone, t) }); }
    S.T[id].rig.set(pose);
  }
  // the ring round the contact: it widens as the contact spreads
  F.setAlpha(S.ring.grp, keyed(K.ring, t));
  const rr = DN.ring * keyed(K.ringR, t);
  S.ring.ring.setAttribute('r', fx(rr));
  S.lens?.set(keyed(K.lens, t), keyed(K.shut, t), keyed(K.pay, t), rr);
  // the cancer cell: alive, shrinking into the dying cell, then its remains
  // it shrinks whole first; then the dying look (blebs, broken nucleus) comes in over it while it draws in underneath, so
  // that no two outlines are seen through each other; and the remains stand whole before what held them goes
  const sh = keyed(K.shrink, t), cl = keyed(K.clear, t), s = lerp(1, 0.75, ease(0, 0.7, sh)), under = lerp(s, 0.64, ease(0.6, 0.84, sh));
  S.aliveG.setAttribute('transform', `translate(${fx(C.x)} ${fx(C.y)}) scale(${Math.round(under * 1000) / 1000}) translate(${fx(-C.x)} ${fx(-C.y)})`);
  F.setAlpha(S.aliveG, 1 - ease(0.84, 0.92, sh));
  F.setAlpha(S.halo, 1 - ease(0.1, 0.9, sh));
  F.setAlpha(S.dyingG, ease(0.52, 0.84, sh) * (1 - ease(0.3, 0.85, cl)));
  F.setAlpha(S.remG, ease(0, 0.6, cl));
  // names follow their parts
  const top = p1.y - S.T.T1.rig.r * lerp(1.16, 1.02, p1.dk) - DN.tip * 0.86;
  NM.t1.setAttribute('transform', `translate(${fx(p1.x + G.names.T1.dx)} ${fx(top + G.names.T1.dy)})`);
  const cy = C.y + C.r * s + DN.mhc.len + 2 * DN.mhc.r + G.names.cancer.dy;
  NM.cancer.setAttribute('transform', `translate(${fx(C.x + (G.names.cancer.dx ?? 0))} ${fx(cy)})`);
  F.setAlpha(NM.cancer, 1 - cl);
  F.setAlpha(NM.otherA, 1 - ease(0, 0.6, sh));
  F.setAlpha(NM.otherD, ease(0.4, 1, sh) * (1 - cl));
  F.setAlpha(NM.remains, ease(0.85, 1, cl));
}
