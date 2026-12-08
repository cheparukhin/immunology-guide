// ch11-hero (Focus): a vaccine at work, in one picture. A dendritic cell, the largest shape, in its
// green on the warm ground (a step lighter than a subject: the platform the event happens on), has
// matured: its processes are long and thin. Vaccine particles drift beside it, each a grey lipid sphere
// (drawn far larger than its 0.1 µm) carrying a strand of mRNA in vermilion. It has taken two in, each
// closed in an endosome, the membrane it was swallowed in. The earlier one is still shut; the later has
// broken open and its strand lies free in the cytoplasm by the nucleus, where ribosomes read it: the mRNA
// route, not the swallowed protein's. And the cell shows what the strand made: in the notches between
// its processes, MHC molecules hold vermilion peptides, the vaccine's target, ready for T cells, with B7
// beside them, the co-stimulation a matured cell adds. One colour runs from the strand to the peptide. Body cells of the tissue stand behind, on the far plane, cut
// by the plate. The still is the whole picture; nothing moves on its own.
//
// The reader's gesture (focusHero act): the story is one progress q, from an immature cell (short,
// thick processes round a fuller body, nothing on display) with the particles still outside, to the
// key picture. Moving the pointer from the particles toward the cell carries them in: each presses a
// pit into the membrane, sinks into it and is closed in, inside an endosome; then the cell matures, its
// processes drawing out, the later endosome breaks open and lets its strand out to the nucleus, and only
// then do its MHC molecules come up with the vaccine's peptides, and B7 with them. Entering the plate,
// or hovering or focusing the Next card, replays it: a quick rewind, then the uptake and the maturation
// again. Leaving returns to the key picture; reduced motion jumps. Decorative (aria-hidden): the
// chapter's subtitle says what it shows.
//
// Drawn locally in the kit's grammar (kit requests): the vaccine particle (a lipid nanoparticle: a
// solid in the linker's grey carrying an mRNA strand in the `hot` role), which the kit lacks; and the
// dendritic cell's maturation, by reshaping the kit cell's body path between the kit's immature and
// mature outlines (its radial functions, repeated here) with a pit where a particle enters:
// dendritic() draws one fixed state.
import * as F from '../focus/index.js';
import { focusHero, refine, lift, HERO } from '../focus/hero.js';

const D2R = Math.PI / 180;
const ARMS = 5;
// Per tier, in su from the dendritic cell's centre (angles: screen degrees, 0 east, 90 south):
//   seed   turns the cell's processes (the kit's seed): a notch faces where the particles come from
//   focus  the point the frame centres on
//   nuc    the nucleus moved off-centre, away from the notch ([du, dv] × r, scale k)
//   take   the particles it has taken in: `at` their place inside ([deg, × r]), `from` where
//          the particle waits before the gesture ([u, v] su), `in` the angle it enters by
//   free   particles that stay outside: [u, v] su
//   esc    the particle whose endosome breaks open (index in take) and where its strand lies free
//          ([u, v] × r, beside the nucleus), and how much larger it is drawn there, uncoiled
//   pins   MHC with the vaccine's peptides, on the outline (deg); one the plate would cut is left out
//   b7     which of the pins are B7 instead (deg)
//   far    body cells on the far plane: [angle, share of the way to the edge] (h.rim), seed
//   rp     a particle's radius; pr a peptide bead's
const TIERS = {
  lens: {
    seed: 216, focus: [0.3, -0.25], nuc: [-0.22, 0.2, 0.66],
    take: [
      { at: [-12, 0.46], from: [0.43, -0.42], in: -42 },
      { at: [-84, 0.44], from: [0.65, -0.35], in: -50 },
    ],
    esc: { i: 1, at: [-0.05, -0.19], grow: 0.7 },
    free: [[0.37, -0.6], [0.68, -0.55], [0.42, -0.95], [0.93, -0.38], [0.75, -0.83], [1.07, -0.62]],
    pins: [-124, -108, 20, 34, 94, 106, 168], b7: [-108, 34, 106],
    far: [[-128, 1, 3], [34, 1.02, 7], [104, 1, 4]],
    rp: 0.042, pr: 0.034,
  },
  band: {
    seed: 216, focus: [0.5, -0.25], nuc: [-0.22, 0.2, 0.66],
    take: [
      { at: [-12, 0.46], from: [0.4, -0.43], in: -42 },
      { at: [-84, 0.44], from: [0.62, -0.32], in: -50 },
    ],
    esc: { i: 1, at: [-0.05, -0.19], grow: 0.7 },
    free: [[0.34, -0.62], [0.72, -0.5], [1.02, -0.3], [1.12, -0.62], [1.36, -0.36], [1.6, -0.56]],
    pins: [-124, -108, 20, 34, 94, 106, 168], b7: [-108, 34, 106],
    far: [[-168, 1, 3], [12, 1, 7], [52, 1, 5]],
    rp: 0.048, pr: 0.036,
  },
  thumb: {
    seed: 216, focus: [0.26, -0.22], nuc: [-0.22, 0.2, 0.66],
    take: [{ at: [-20, 0.44], from: [0.44, -0.44], in: -45 }],
    esc: { i: 0, at: [0.24, 0.17], grow: 0 },
    free: [[0.73, -0.42]],
    pins: [-120, 22, 38], b7: [38],
    far: [],
    rp: 0.085, pr: 0.046,
  },
};
// the story along q: each particle's window (a stagger), the maturation, the pins coming up
const TAKE = { first: 0.02, every: 0.12, len: 0.3 };
const MATURE = [0.4, 0.84];
const ESC = [0.48, 0.66];                        // the later endosome breaks and its strand goes out
const ESC_GAP = 130;                             // the opening in its membrane at the end (deg)
const PINS = { first: 0.66, len: 0.2 };          // the pins' stagger ends at q = 1, however many there are

export default async function mount(fig, ctx) {
  // a: fast, b: slow; q = 1 − a + b. Rest (a = b = 0) is the key picture. Engaging sends a to 1 and b
  // to the pointer's progress (1 without a point): q rewinds quickly, then follows b back up.
  const springs = { a: new F.Spring(0, 4, 1), b: new F.Spring(0, 0.42, 1) };
  await focusHero(ctx, {
    seed: 11,
    ground: 'warm',
    focus: { lens: TIERS.lens.focus, band: TIERS.band.focus, thumb: TIERS.thumb.focus },
    compose,
    act: {
      springs,
      rest: () => ({ a: 0, b: 0 }),
      target: (p, h, d) => ({ a: 1, b: p && d.A ? along(p, d.A, d.B) : 1 }),
      render,
    },
  });
  return {};
}

const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const dot2 = (a, b) => a[0] * b[0] + a[1] * b[1];
/** the story's progress at a pointer: how far it is along the line from the particles to the cell */
const along = (p, a, b) => { const ab = sub(b, a); return F.clamp(dot2(sub(p, a), ab) / (dot2(ab, ab) || 1), 0, 1); };
const angDiff = (a, b) => ((((a - b) % 360) + 540) % 360) - 180;
const fx = (v) => Math.round(v * 100) / 100;
/** a circle's arc from deg a0 clockwise to a1 (screen degrees), open */
const arcD = (x, y, r, a0, a1) => {
  const [x0, y0] = F.polar(x, y, r, a0), [x1, y1] = F.polar(x, y, r, a1);
  return `M${fx(x0)},${fx(y0)}A${fx(r)},${fx(r)} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${fx(x1)},${fx(y1)}`;
};

// the kit's dendritic outline, as radial functions of the screen angle (rad): mature (long thin
// processes) and immature (short thick ones round a fuller body); dendritic() in cells.js
const phase = (seed) => F.rng(seed * 977 + 1)() * 2;
const lobe = (a, ph, k) => Math.pow((Math.cos(ARMS * (a + ph)) + 1) / 2, k);
const outline = (r, ph, m, pits) => (a) => {
  let R = F.lerp(r * (1 + 0.42 * lobe(a, ph, 2.2)), r * (0.7 + 1.3 * lobe(a, ph, 6)), m);
  for (const p of pits) if (p.d > 0) { const u = angDiff(a / D2R, p.deg) / p.w; R -= p.d * Math.exp(-u * u); }
  return R;
};
/** a point on a radial outline at deg, `out` px along its normal, and the normal (deg) */
function edgeOf(cx, cy, R, deg, out = 0) {
  const t = deg * D2R, r = R(t), e = 1e-3, dr = (R(t + e) - R(t - e)) / (2 * e);
  const tx = dr * Math.cos(t) - r * Math.sin(t), ty = dr * Math.sin(t) + r * Math.cos(t);
  const m = Math.hypot(tx, ty) || 1, nx = ty / m, ny = -tx / m;
  return [cx + r * Math.cos(t) + nx * out, cy + r * Math.sin(t) + ny * out, Math.atan2(ny, nx) / D2R];
}

// the vaccine particle: a lipid nanoparticle, a grey sphere (made, not grown: no cell's colour) that
// carries one strand of mRNA, in the vermilion of what it encodes
const LNP = (() => { const r = F.ramp('linker'); return { lit: F.mix(r.body, r.mid, 0.35), sh: r.mid, line: r.rim }; })();
function particle(p, rp, withStrand = true) {
  const grp = F.g(p);
  F.solid(grp, F.circleD(0, 0, rp), LNP, { size: 2 * rp, line: true, lw: Math.max(0.9, rp * 0.09) });
  if (withStrand) strand(grp, rp);
  return grp;
}
/** the mRNA strand a particle carries, centred on the origin (scaled to its particle) */
function strand(p, rp) {
  const grp = F.g(p);
  const s = rp * 0.5;
  F.el('path', {
    d: `M${fx(-1.05 * s)},${fx(0.35 * s)}C${fx(-0.6 * s)},${fx(-0.9 * s)} ${fx(-0.1 * s)},${fx(0.9 * s)} ${fx(0.3 * s)},${fx(-0.15 * s)}S${fx(0.95 * s)},${fx(-0.55 * s)} ${fx(1.1 * s)},${fx(0.2 * s)}`,
    fill: 'none', stroke: F.ROLE.hot.lit, 'stroke-width': fx(Math.max(1.3, rp * 0.24)), 'stroke-linecap': 'round',
  }, grp);
  return grp;
}

function compose(h) {
  const T = TIERS[h.tier], rd = h.S(HERO.R.dc), ph = phase(T.seed);
  const [cx, cy] = h.P(0, 0);
  const at = ([deg, k]) => F.polar(cx, cy, k * rd, deg);
  const su = ([u, v]) => h.P(u, v);
  const rp = h.S(T.rp);

  // the far plane: body cells of the tissue where the vaccine went in
  for (const [deg, k, seed] of T.far) {
    const [x, y] = h.rim(deg, k);
    refine(F.healthyCell(h.far, { x, y, r: h.S(HERO.R.body), seed }), { nucleus: { at: [0.12, -0.1] } });
  }

  // the dendritic cell, in its own deep green: the scene's largest shape. Its nucleus is off-centre,
  // away from the notch the particles came in by (a disc centred in the cell reads as an eye).
  const dc = refine(lift(F.dendritic(h.main, { x: cx, y: cy, r: rd, seed: T.seed, state: 'mature', emph: 'subject' })), { lw: HERO.line(rd), nucleus: { at: T.nuc.slice(0, 2), k: T.nuc[2] } });
  const bodyPaths = [...dc.grp.firstElementChild.querySelectorAll('path')];
  const body0 = bodyPaths[0].getAttribute('d');

  // what it shows: MHC molecules on its processes holding the vaccine's peptides (vermilion)
  const pinLen = Math.max(4, h.S(0.07)), pr = Math.max(2.4, h.S(T.pr));
  const pinG = F.g(h.main, { class: 'ch11h-pins' });
  const pins = T.pins.filter((deg) => h.dist(...dc.edge(deg, pinLen + 2 * pr)) > 4 && h.dist(...dc.edge(deg, 0)) > 4).map((deg) => {
    const [x, y, n] = dc.edge(deg, 0.4);
    const grp = F.g(pinG);
    if (T.b7.includes(deg)) F.b7Pin(grp, { x, y, ang: n, len: pinLen, r: pr * 0.9 });
    else F.mhcPin(grp, { x, y, ang: n, len: pinLen, r: pr, role: 'hot' });
    return { grp, deg, x, y };
  });

  // what it took in: particles inside, each in an endosome (the membrane it was closed in by)
  const inG = F.g(h.front, { class: 'ch11h-in' });
  const take = T.take.map((L, i) => {
    const E = at(L.at), re = rp * 1.32;
    const eg = F.g(inG);
    const en = F.endosome(eg, { x: E[0], y: E[1], r: re, cargo: 0, host: 'dc', seed: 5 + i });
    const pg = F.g(inG);
    const opens = T.esc && T.esc.i === i;
    particle(pg, rp, !opens);
    const t = { eg, pg, E, re, S: su(L.from), inDeg: L.in, i };
    if (opens) {
      // the endosome that breaks open: its membrane (the kit's two cased lines) is redrawn as an arc
      // whose opening faces where the strand goes; the strand is its own group
      [t.fill, ...t.mem] = en.grp.querySelectorAll('path');
      t.memD = t.mem.map((m) => m.getAttribute('d'));
      t.sg = F.g(inG);
      strand(t.sg, rp);
      t.F = [cx + T.esc.at[0] * rd, cy + T.esc.at[1] * rd];
      t.grow = T.esc.grow;
      t.outDeg = Math.atan2(t.F[1] - E[1], t.F[0] - E[0]) / D2R;
    }
    return t;
  });

  // particles that stay outside, the same in every pose
  const outG = F.g(h.front, { class: 'ch11h-out' });
  for (const L of T.free) { const [x, y] = su(L); particle(F.g(outG, { transform: `translate(${fx(x)} ${fx(y)})` }), rp); }

  // the gesture's line: from the particles to the cell
  const A = [...T.free, ...T.take.map((L) => L.from)].map(su).reduce((a, p) => (Math.hypot(p[0] - cx, p[1] - cy) > Math.hypot(a[0] - cx, a[1] - cy) ? p : a));
  return { cx, cy, rd, rp, ph, bodyPaths, body0, pins, take, A, B: [cx, cy] };
}

function render({ a, b }, h, d) {
  if (!d.bodyPaths) return;
  const q = F.clamp(1 - a + b, 0, 1);
  const m = F.smooth(F.seg(q, MATURE[0], MATURE[1]));
  const { cx, cy, rd, rp } = d;
  const gap = Math.max(1, rp * 0.12);

  // each particle: drifts to the membrane, presses a pit into it, sinks in and is closed in (its
  // endosome), then moves to its place inside
  const pits = [];
  const poses = d.take.map((t) => {
    const w0 = TAKE.first + t.i * TAKE.every, u = F.seg(q, w0, w0 + TAKE.len);
    return { t, u };
  });
  // the outline without pits, for where each particle meets the membrane
  const R0 = outline(rd, d.ph, m, []);
  for (const { t, u } of poses) {
    const Rm = R0(t.inDeg * D2R);
    const touch = F.polar(cx, cy, Rm + rp + gap, t.inDeg), inside = F.polar(cx, cy, Rm - rp - gap * 2, t.inDeg);
    let x, y, ves = 0;   // ves: its endosome, once the membrane has closed over it
    if (u < 0.5) {
      const v = F.smooth(u / 0.5);
      [x, y] = [F.lerp(t.S[0], touch[0], v), F.lerp(t.S[1], touch[1], v)];
    } else if (u < 0.8) {
      const v = (u - 0.5) / 0.3;
      [x, y] = [F.lerp(touch[0], inside[0], F.smooth(v)), F.lerp(touch[1], inside[1], F.smooth(v))];
      // the pit: as deep as the particle has sunk, closing over it as it goes under
      pits.push({ deg: t.inDeg, d: (2 * rp + 3 * gap) * Math.sin(Math.PI * v), w: (rp * 1.25) / Math.max(1, Rm) / D2R });
      ves = F.seg(v, 0.7, 1);
    } else {
      const v = F.smooth((u - 0.8) / 0.2);
      [x, y] = [F.lerp(inside[0], t.E[0], v), F.lerp(inside[1], t.E[1], v)];
      ves = 1;
    }
    t.pg.setAttribute('transform', `translate(${fx(x)} ${fx(y)})`);
    t.eg.setAttribute('transform', `translate(${fx(x - t.E[0])} ${fx(y - t.E[1])})`);
    F.setAlpha(t.eg, ves);
    if (t.sg) {
      // the escape: the membrane parts towards the nucleus, the lipid is spent, the strand goes out
      const e = F.smooth(F.seg(q, ESC[0], ESC[1]));
      const gap = e * ESC_GAP;
      const dm = gap < 1 ? null : arcD(t.E[0], t.E[1], t.re, t.outDeg + gap / 2, t.outDeg - gap / 2 + 360);
      t.mem.forEach((m, k) => m.setAttribute('d', dm || t.memD[k]));
      F.setAlpha(t.pg, 1 - F.seg(e, 0, 0.6));
      t.fill.setAttribute('opacity', fx(1 - 0.75 * e));
      // out of its particle the strand uncoils: drawn larger, lying free by the nucleus
      const sx = F.lerp(x, t.F[0], e), sy = F.lerp(y, t.F[1], e);
      t.sg.setAttribute('transform', `translate(${fx(sx)} ${fx(sy)}) rotate(${fx(e * -20)}) scale(${fx(1 + t.grow * e)})`);
    }
  }

  // the body: the kit's mature outline in the key picture, else the reshaped one
  const dd = m >= 1 && !pits.length ? d.body0 : F.blobD(cx, cy, outline(rd, d.ph, m, pits), { n: 120 });
  for (const p of d.bodyPaths) p.setAttribute('d', dd);

  // the pins come up from the membrane, one after another, once the cell has matured
  const R1 = outline(rd, d.ph, m, []);
  d.pins.forEach((pn, i) => {
    const w0 = PINS.first + (i * (1 - PINS.first - PINS.len)) / Math.max(1, d.pins.length - 1), g = F.smooth(F.seg(q, w0, w0 + PINS.len));
    const [x, y] = m >= 1 ? [pn.x, pn.y] : edgeOf(cx, cy, R1, pn.deg, 0.4);
    pn.grp.setAttribute('transform', g >= 1 && m >= 1 ? '' : `translate(${fx(x)} ${fx(y)}) scale(${fx(Math.max(0.001, g))}) translate(${fx(-pn.x)} ${fx(-pn.y)})`);
    F.setAlpha(pn.grp, g > 0.02 ? 1 : 0);
  });
}
