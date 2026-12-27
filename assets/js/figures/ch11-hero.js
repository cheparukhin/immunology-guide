// ch11-hero (Focus): a vaccine at work, in one picture. A dendritic cell, the largest shape, in its
// green on the warm ground (a step lighter than a subject: the platform the event happens on), has
// matured: its processes are long and thin. Vaccine particles drift beside it, each a small ball of lipid (drawn far
// larger than its 0.1 µm) cut open on the side it turns to us, a strand of mRNA in vermilion folded on itself inside; no two
// are turned alike. It has taken two in, each
// closed in an endosome, the membrane it was swallowed in. The earlier one is still shut; the later has
// broken open: a few lipids of its particle lie in it, and its strand, its tail still inside, lies free in the
// cytoplasm by the nucleus, where ribosomes read it: the mRNA
// route, not the swallowed protein's. And the cell shows what the strand made: between its processes
// MHC molecules hold vermilion peptides, the vaccine's target, ready for T cells, with B7
// beside them, the co-stimulation a matured cell adds. One colour runs from the strand to the peptide.
// Body cells of the tissue stand behind, on the far plane, cut by the plate. The still is the whole
// picture; nothing moves on its own.
//
// The reader's gesture (focusHero act): the story is one progress q, from an immature cell (short,
// blunt processes round a fuller body, vacuoles in it, nothing on display) with the particles still
// outside, to the key picture. Moving the pointer from the particles toward the cell carries them in: each
// presses a pit into the membrane, sinks into it and is closed in, inside an endosome; then the cell matures, its
// body drawing in as its processes grow out of it (one outline all the way), the later endosome breaks open, its
// particle falls apart at that moment, and its strand goes out to the nucleus, and only then do its MHC molecules come up with the vaccine's peptides, and B7 with them. Entering the
// plate, or hovering or focusing the Next card, replays it: a quick rewind, then the uptake and the maturation
// again. Leaving returns to the key picture; reduced motion jumps. Decorative (aria-hidden): the
// chapter's subtitle says what it shows.
import * as F from '../focus/index.js';
import { focusHero, refine, lift, HERO } from '../focus/hero.js';

const D2R = Math.PI / 180;
// Per tier, in su from the dendritic cell's centre (angles: screen degrees, 0 east, 90 south):
//   focus  the point the frame centres on
//   take   the particles it has taken in: `at` their place inside, `from` where the particle waits before
//          the gesture, `in` the angle it enters by; the last one's endosome is the one that breaks open
//   mrna   where that one's strand lies free, by the nucleus: its middle, its length, the way it runs (deg)
//   free   particles that stay outside
//   pins   MHC with the vaccine's peptides, on the outline (deg); one the plate would cut is left out
//   b7     B7 beside them (deg)
//   far    body cells on the far plane: [angle, share of the way to the edge] (h.rim), seed
//   rp     a particle's radius; pr a peptide's
const TIERS = {
  lens: {
    focus: [0.22, -0.16],
    take: [
      { at: [0.2, 0.06], from: [0.1, -0.63], in: -76 },
      { at: [0.105, -0.17], from: [0.64, -0.54], in: -54 },
    ],
    mrna: [-0.095, -0.155, 0.34, -8],
    free: [[0.22, -0.95], [0.56, -0.84], [0.33, -0.7], [0.86, -0.68], [1.04, -0.36]],
    pins: [-88, 4, 146], b7: [-64, 24, 130],
    far: [[-140, 1, 3], [28, 1.02, 7], [104, 1.04, 4]],
    rp: 0.084, pr: 0.036,
  },
  band: {
    focus: [0.5, -0.27],
    take: [
      { at: [0.2, 0.06], from: [0.1, -0.63], in: -76 },
      { at: [0.105, -0.17], from: [0.5, -0.57], in: -56 },
    ],
    mrna: [-0.095, -0.155, 0.34, -8],
    free: [[0.3, -0.76], [0.7, -0.72], [0.98, -0.42], [1.1, -0.76], [1.36, -0.5], [1.62, -0.7]],
    pins: [-88, 4, 146], b7: [-64, 24, 130],
    far: [[-168, 1, 3], [12, 1, 7], [52, 1, 5]],
    rp: 0.084, pr: 0.038,
  },
  thumb: {
    focus: [0.26, -0.26],
    take: [{ at: [0.13, -0.115], from: [0.36, -0.56], in: -58 }],
    mrna: [-0.065, -0.145, 0.34, -10],
    free: [[0.42, -0.68], [0.78, -0.54]],
    pins: [-88, 6], b7: [28],
    far: [],
    rp: 0.1, pr: 0.046,
  },
};
const SEED = 263;                                // a dendritic cell with one wide notch, open to the upper right
const NUC = { at: [-0.17, 0.19], k: 0.7 };      // its nucleus, away from that notch
// the story along q: each particle's window (a stagger), the maturation, the pins coming up
const TAKE = { first: 0.02, every: 0.12, len: 0.3 };
const MATURE = [0.4, 0.78];
const ESC = [0.52, 0.72];                        // the later endosome breaks and its strand goes out
const ESC_GAP = 104;                             // the opening in its membrane at the end (deg)
const SPILL = 0.3;                               // the share of the escape at which it is open, and the particle inside falls apart
const PINS = { first: 0.76, len: 0.16 };         // the pins' stagger ends at q = 1, however many there are
const SEEDS = [2, 8, 7, 15, 12, 18], IN = [6, 4];   // the particles' seeds, outside and taken in: the way each is turned, and its strand's folds
const VACUOLES = [[0.06, 0.33, 0.055], [-0.15, 0.36, 0.026], [-0.17, -0.37, 0.036], [0.35, -0.04, 0.03]];   // what the immature cell has drunk in: [u, v, r] (su)
const BUD = 0.36;                                // the processes' size at the start of the maturation, still inside the body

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

/** a cell's outline as a radial function of the angle (rad) about (cx, cy), from a polygon round that point */
function radial(poly, cx, cy, n = 180) {
  const tab = Float64Array.from({ length: n }, (_, i) => F.I.rayHit(poly, cx, cy, (i / n) * 2 * Math.PI).t);
  return (a) => { const u = ((((a * n) / (2 * Math.PI)) % n) + n) % n, i = Math.floor(u), f = u - i; return tab[i] * (1 - f) + tab[(i + 1) % n] * f; };
}
/**
 * a sliver along points: w wide at its fullest and drawn out to nothing at both ends; side 0: centred on them, 1 or -1: all
 * of it to that side (path data to fill)
 */
function sliver(pts, w, side = 0) {
  const n = pts.length - 1, row = (k) => pts.map(([x, y], i) => {
    const [ax, ay] = pts[Math.max(0, i - 1)], [bx, by] = pts[Math.min(n, i + 1)], l = Math.hypot(bx - ax, by - ay) || 1, d = w * k * Math.sin((Math.PI * i) / n) ** 0.7;
    return [x + ((by - ay) / l) * d, y - ((bx - ax) / l) * d];
  });
  return F.I.toD(F.I.spline([...row(side ? 0 : 0.5), ...row(side || -0.5).reverse()], true), 2);
}
/**
 * The light on the mature cell, redrawn for a hero. What the kit draws to tell its processes and its veil apart in a small cell
 * crosses the whole body in one this large: here each highlight begins where its process leaves the body, and the veil, the
 * broad lobe on the left, is as green as the rest, lit along one edge and shaded along the other.
 * form: the cell's shading, about its centre; root: how far from it the processes begin → { skin, bed, mito }: the light and
 * shade, the stipple, and the mitochondria, each in a group
 */
function relight(form, root) {
  const kids = [...form.children], skin = F.g(form), bed = F.g(form), mito = F.g(form), veil = form.querySelector('.fk-veil'), lit = kids.find((el) => el.getAttribute('fill') === 'none' && el.getAttribute('stroke'));
  const shade = form.querySelector('.fk-b-shade'), folds = veil?.nextElementSibling, heart = kids[0] !== shade ? kids[0] : null, light = [];
  for (const el of kids) (el === shade || el === folds ? skin : el.classList.contains('fk-mito') ? mito : bed).append(el);
  for (const el of [veil, heart, lit]) el?.remove();
  if (!lit) return { skin, bed, mito };
  const w = +lit.getAttribute('stroke-width') * 1.25, far = (p) => Math.hypot(...p);
  for (const ch of F.I.parse(lit.getAttribute('d'))) {
    const pts = [ch.p, ...ch.segs.map((q) => q.slice(4))], i = pts.findIndex((p) => far(p) > root);
    if (i < 0 || pts.length - i < 3) continue;
    if (i > 0) { const [a, b] = [pts[i - 1], pts[i]], t = (root - far(a)) / (far(b) - far(a)); pts.splice(0, i, [F.lerp(a[0], b[0], t), F.lerp(a[1], b[1], t)]); }
    light.push(sliver(pts, w));
  }
  // the shade along each process, its two sides as drawn (the last piece is the body's own): drawn out from farther out, so that no two cross in the middle of the cell
  const parts = F.I.parse(shade.getAttribute('d')), belly = parts.pop();
  shade.setAttribute('d', parts.map((ch) => {
    const P = [ch.p, ...ch.segs.map((q) => q.slice(4))], n = P.length >> 1, rim = P.slice(0, n), deep = P.slice(n, 2 * n).reverse(), i0 = rim.findIndex((p) => far(p) > root * 0.7);
    if (i0 < 0 || n - i0 < 3) return '';
    const back = deep.slice(i0).map(([x, y], i) => { const [a, b] = rim[i0 + i], k = [0, 0.55, 0.88][i] ?? 1; return [F.lerp(a, x, k), F.lerp(b, y, k)]; });
    return F.I.toD(F.I.spline([...rim.slice(i0), ...back.reverse()], true), 1);
  }).join('') + F.I.toD(belly, 1));
  const area = (P) => Math.abs(F.I.polyArea(P)), lobe = veil ? F.I.parse(veil.getAttribute('d')).map((ch) => F.I.flat(ch, 3)).sort((a, b) => area(b) - area(a))[0] : null;
  if (lobe) {
    // its free edge, in order, and how far each place on it is turned to the light
    const n = lobe.length, sg = F.I.polyArea(lobe) > 0 ? 1 : -1, i0 = lobe.reduce((m, p, i) => (far(p) < far(lobe[m]) ? i : m), 0);
    const edge = lobe.map((_, i) => { const p = lobe[(i0 + i) % n], a = lobe[(i0 + i + n - 1) % n], b = lobe[(i0 + i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; const o = [(sg * (b[1] - a[1])) / l, (-sg * (b[0] - a[0])) / l]; return { p, o, k: dot2(o, F.I.LIGHT) }; });
    const stretch = (is, from = root) => edge.reduce((runs, q) => { if (far(q.p) > from && is(q.k)) runs.at(-1).push(q); else if (runs.at(-1).length) runs.push([]); return runs; }, [[]]).sort((a, b) => b.length - a.length)[0];
    const up = stretch((k) => k > 0.25), down = stretch((k) => k > -0.3 && k < 0.22, root * 1.14), long = (r) => r.length > 3 && far(sub(r[0].p, r.at(-1).p)) > root * 0.15;
    if (long(up)) light.push(sliver(up.map((q) => q.p), w));
    // (the sheet's edge is drawn a little inside the contour: the shade starts at the contour itself, and ends where the process beside it crosses)
    if (long(down)) shade.setAttribute('d', shade.getAttribute('d') + sliver(down.map(({ p, o }) => [p[0] + o[0] * 3, p[1] + o[1] * 3]), w * 3, -sg));
    // (of the veils' folds only this one's, and quieter)
    folds.setAttribute('d', (folds.getAttribute('d').match(/M[^M]+/g) || []).filter((d) => { const v = d.match(/-?[\d.]+/g).map(Number); return F.I.inPoly(lobe, v[2], v[3]); }).join(''));
    folds.setAttribute('opacity', 0.4);
  }
  F.el('path', { d: light.join(''), fill: lit.getAttribute('stroke'), opacity: 0.8 }, skin);
  return { skin, bed, mito };
}

function compose(h) {
  const T = TIERS[h.tier], rd = h.S(HERO.R.dc);
  const [cx, cy] = h.P(0, 0);
  const su = ([u, v]) => h.P(u, v);
  const rp = h.S(T.rp);

  // the far plane: body cells of the tissue where the vaccine went in
  for (const [deg, k, seed] of T.far) {
    const [x, y] = h.rim(deg, k);
    refine(F.healthyCell(h.far, { x, y, r: h.S(HERO.R.body), seed }), { nucleus: { at: [0.12, -0.1] } });
  }

  // the dendritic cell, the scene's largest shape, twice: mature, the key picture's, and immature (seen only in the
  // gesture; drawn about the origin of its own group, over the mature one's body and under its nucleus). Its nucleus is off-centre, away from the notch the particles come
  // in by (a disc centred in the cell reads as an eye).
  const dress = (cell) => refine(lift(cell), { lw: HERO.line(rd), nucleus: NUC });
  const dc = dress(F.dendritic(h.main, { x: cx, y: cy, r: rd, seed: SEED, state: 'mature', emph: 'subject' }));
  // what the maturation reshapes: the mature cell's pieces (its body first, then its processes and veils) and the
  // light drawn on them; the two bodies as radial functions
  const home = dc.outline(), pieces = F.I.parse(home), form = dc.grp.querySelector(':scope > .fk-form');
  const youngG = F.g(dc.grp, { transform: `translate(${fx(cx)} ${fx(cy)})` }), cytG = F.g(dc.grp, { transform: `translate(${fx(cx)} ${fx(cy)})` });
  dc.grp.insertBefore(youngG, form); dc.grp.insertBefore(cytG, form);
  const young = dress(F.dendritic(youngG, { x: 0, y: 0, r: rd, seed: SEED, state: 'immature', emph: 'subject' }));
  young.nucleus.grp.style.display = 'none';   // (one nucleus, the mature cell's, from the first pose to the last)
  // what lies in the immature body, its mitochondria, stipple and vacuoles (clear of the nucleus and of where the
  // endosomes come to rest): in a group of its own, which its outline clips, pressed in or not
  const clipId = `${h.root.dataset.fkIds}-ch11h`, clip = F.el('path', { d: young.outline() }, F.el('clipPath', { id: clipId }, cytG)), cyt = F.g(cytG, { 'clip-path': `url(#${clipId})` });
  const SKIN = ['fk-pen', 'fk-b-paper', 'fk-b-wash', 'fk-b-shade'], vac = young.body.grp.querySelector('.fk-vacuoles');
  for (const el of [...young.body.grp.children]) if (!SKIN.some((k) => el.classList.contains(k)) && el !== vac) cyt.append(el);
  vac.setAttribute('d', VACUOLES.map(([u, v, q]) => F.circleD(h.S(u), h.S(v), h.S(q))).join('')); cyt.append(vac);
  // one wash for both, the light on it from the upper left
  const washOf = (cell) => cell.body.grp.querySelector('.fk-b-wash'); washOf(dc).setAttribute('fill', washOf(young).getAttribute('fill'));
  if (h.thumb) for (const el of form.querySelectorAll('.fk-mito')) el.remove();   // (at a thumbnail's size a mitochondrion is a speck)
  const ends = dc.at.ends.map(([x, y]) => [Math.atan2(y - cy, x - cx), Math.hypot(x - cx, y - cy)]);
  const grow = { young, youngG, cyt, clip, dc, home, pieces, form, ...relight(form, rd * 0.92), shade: dc.body.grp.querySelector('.fk-b-shade'), ends, rd, R0: radial(young.poly(), 0, 0), R1: radial(F.I.flat(pieces[0], 3), cx, cy) };

  // what it shows: MHC molecules between its processes holding the vaccine's peptides (vermilion), and B7
  const pinLen = Math.max(4, h.S(0.066)), pr = Math.max(2.4, h.S(T.pr));
  const pinG = F.g(h.main, { class: 'ch11h-pins' });
  h.main.insertBefore(pinG, dc.grp);   // (behind the cell: a stalk leaves the membrane from under its line)
  const pins = [...T.pins.map((deg) => [deg, 0]), ...T.b7.map((deg) => [deg, 1])].filter(([deg]) => h.dist(...dc.edge(deg, pinLen + 2 * pr)) > 4 && h.dist(...dc.edge(deg, 0)) > 4).map(([deg, b7]) => {
    const [x, y, ang] = dc.edge(deg, 0.4), grp = F.g(pinG);
    if (b7) F.b7Pin(grp, { x, y, ang, len: pinLen, r: pr * 0.86 });
    else F.mhcPin(grp, { x, y, ang, len: pinLen, r: pr, role: 'hot' });
    return { grp, x, y };
  });

  // what it took in: particles inside, each in an endosome (the membrane it was closed in by)
  const inG = F.g(h.front, { class: 'ch11h-in' });
  const take = T.take.map((L, i) => {
    const E = su(L.at), re = rp * 1.24, eg = F.g(inG);
    const en = F.endosome(eg, { x: E[0], y: E[1], r: re, cargo: 0, host: 'dc', seed: 5 + i });
    const pg = F.g(inG);
    F.lipidNanoparticle(pg, { r: rp, seed: IN[i], simple: h.thumb });
    const t = { eg, pg, E, re, S: su(L.from), inDeg: L.in, i };
    if (i === T.take.length - 1) {
      // the endosome that breaks open: its membrane is redrawn as an arc whose opening faces where the strand goes;
      // the strand, uncoiled, is its own group, about its own middle, with the ribosomes that read it
      const [mu, mv, ml, ma] = T.mrna, len = h.S(ml);
      t.F = su([mu, mv]);
      t.lumen = en.lumen; t.mem = en.membrane; t.memD = t.mem.map((m) => m.getAttribute('d'));
      t.outDeg = Math.atan2(t.F[1] - E[1], t.F[0] - E[0]) / D2R;
      // what is left of its particle: a stretch of its shell and a few loose lipids
      const hb = F.lipidHeadR(rp) * 1.25, far = t.outDeg + 180;
      t.left = F.g(inG);
      F.lipidHeads(t.left, [...[-46, -28, -10, 8, 26].map((o) => F.polar(0, 0, rp * 0.74, far + o + 12)), ...(h.thumb ? [] : [[70, 0.62], [96, 0.38], [-88, 0.5], [-70, 0.78], [150, 0.3]]).map(([o, k]) => F.polar(0, 0, rp * k, far + o))], hb);
      // its strand, as thick as it lies in a particle: a loose wave whose tail curls in the opened endosome, a cap at the other end
      t.sg = F.g(inG);
      const w = F.mrnaWidth(rp), run = Array.from({ length: 21 }, (_, i) => { const q = i / 20; return [(0.5 - q) * len, len * 0.075 * Math.sin(q * 12.4 + 0.5) * (0.75 + 0.5 * q)]; }), tail = [[0.505, 0.085], [0.565, 0.045], [0.555, -0.02]].map(([u, v]) => [u * len, v * len]);
      const [ca, sa] = [Math.cos(ma * D2R), Math.sin(ma * D2R)], pts = [...tail, ...run].map(([u, v]) => [u * ca - v * sa, u * sa + v * ca]);
      F.mrnaRope(t.sg, pts, { w, cap: true });
      t.ribo = (h.thumb ? [] : [0.62, 0.3]).map((q) => { const [x, y] = pts[3 + Math.round(q * 20)], g = F.g(t.sg); F.ribosome(g, { x: 0, y: 0, r: Math.max(3.4, len * 0.078), ang: ma }); return { g, x, y }; });
    }
    return t;
  });

  // particles that stay outside, the same in every pose
  const outG = F.g(h.front, { class: 'ch11h-out' });
  T.free.forEach((L, i) => { const [x, y] = su(L); F.lipidNanoparticle(outG, { x, y, r: rp, seed: SEEDS[i % SEEDS.length], simple: h.thumb }); });

  // the gesture's line: from the particles to the cell
  const A = [...T.free, ...T.take.map((L) => L.from)].map(su).reduce((a, p) => (Math.hypot(p[0] - cx, p[1] - cy) > Math.hypot(a[0] - cx, a[1] - cy) ? p : a));
  return { cx, cy, rp, grow, pins, take, A, B: [cx, cy] };
}

/** the cell at maturity m (0 to 1), with pits [{ deg, d (px deep), w (deg wide) }] pressed into the immature one: one body at every m */
function shape({ young, youngG, cyt, clip, dc, home, pieces, form, skin, bed, mito, shade, ends, rd, R0, R1 }, cx, cy, m, pits) {
  const show = (el, on) => { el.style.display = on ? '' : 'none'; };
  show(dc.body.grp, m > 0); show(youngG, m <= 0); show(form, m > 0);
  // what lies in the immature cell goes as the mature one's comes up
  const old = 1 - F.seg(m, 0.1, 0.5); show(cyt, old > 0); F.setAlpha(cyt, old);
  if (m <= 0) {
    // still immature: the cell as the kit draws it, or with a pit pressed into it
    const d = pits.length ? F.blobD(0, 0, (a) => pits.reduce((R, p) => R - p.d * Math.exp(-(Math.abs(angDiff(a / D2R, p.deg) / p.w) ** 3)), R0(a)), { n: 180 }) : young.outline();
    young.body.set(d); clip.setAttribute('d', d);
    return;
  }
  if (m >= 1) { dc.body.set(home); form.setAttribute('transform', `translate(${fx(cx)} ${fx(cy)})`); for (const el of [skin, bed, mito]) F.setAlpha(el, 1); return; }
  // maturing: its body is drawn from the immature one's outline to its own while its processes, grown from buds inside
  // it, come out, each from a broad foot that thins as it lengthens; the light on them comes up with them
  const e = F.smooth(F.seg(m, 0, 0.96)), k = F.lerp(BUD, 1, e), mid = (a) => F.lerp(R0(a), R1(a), e), foot = 1 - F.smooth(F.seg(e, 0.5, 1));
  const feet = ends.map(([a, L]) => [a, Math.min(0.34 * rd, 0.62 * (k * L - mid(a) + 0.12 * rd)) * foot]).filter((q) => q[1] > 0);
  const R = (a) => mid(a) + feet.reduce((u, [b, up]) => Math.max(u, up * Math.exp(-((angDiff((a - b) / D2R, 0) / 17) ** 2))), 0);
  dc.body.set(F.blobD(cx, cy, R, { n: 140 }) + F.I.chainsD(pieces.map((ch) => F.I.mapChain(ch, ([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k])), 1));
  if (old > 0) clip.setAttribute('d', F.blobD(0, 0, R, { n: 90 }));
  form.removeAttribute('display');
  form.setAttribute('transform', `translate(${fx(cx)} ${fx(cy)}) scale(${k.toFixed(3)})`);
  const lit = F.seg(m, 0.45, 0.85);
  F.setAlpha(skin, lit); F.setAlpha(bed, F.seg(m, 0.3, 0.7)); F.setAlpha(mito, F.seg(m, 0.8, 1)); shade.setAttribute('opacity', fx(0.6 * (1 - lit)));
}

function render({ a, b }, h, d) {
  if (!d.grow) return;
  const q = F.clamp(1 - a + b, 0, 1);
  const m = F.seg(q, MATURE[0], MATURE[1]);
  const { cx, cy, rp } = d, gap = Math.max(1, rp * 0.12);

  // each particle: drifts to the membrane, presses a pit into it, sinks in and is closed in (its
  // endosome), then moves to its place inside
  const pits = [];
  for (const t of d.take) {
    const w0 = TAKE.first + t.i * TAKE.every, u = F.seg(q, w0, w0 + TAKE.len);
    const Rm = d.grow.R0(t.inDeg * D2R);
    const touch = F.polar(cx, cy, Rm + rp + gap, t.inDeg), inside = F.polar(cx, cy, Rm - rp * 1.24 - gap * 2, t.inDeg);
    let x, y, ves = 0;   // ves: its endosome, once the membrane has closed over it
    if (u < 0.5) {
      const v = F.smooth(u / 0.5);
      [x, y] = [F.lerp(t.S[0], touch[0], v), F.lerp(t.S[1], touch[1], v)];
    } else if (u < 0.8) {
      const v = (u - 0.5) / 0.3;
      [x, y] = [F.lerp(touch[0], inside[0], F.smooth(v)), F.lerp(touch[1], inside[1], F.smooth(v))];
      // the pit: as deep as the particle has sunk, closing over it as it goes under
      pits.push({ deg: t.inDeg, d: (2 * rp + 4 * gap) * Math.sin(Math.PI * Math.min(1, v * 1.05)), w: (rp * 1.3) / Math.max(1, Rm - rp) / D2R });
      ves = F.seg(v, 0.92, 1);
    } else {
      const v = F.smooth((u - 0.8) / 0.2);
      [x, y] = [F.lerp(inside[0], t.E[0], v), F.lerp(inside[1], t.E[1], v)];
      ves = 1;
    }
    t.pg.setAttribute('transform', `translate(${fx(x)} ${fx(y)})`);
    t.eg.setAttribute('transform', `translate(${fx(x - t.E[0])} ${fx(y - t.E[1])})`);
    F.setAlpha(t.eg, ves);
    if (t.sg) {
      // the escape: the membrane parts towards the nucleus, the lipid is spent, the strand goes out and uncoils, and
      // ribosomes settle on it
      const e = F.smooth(F.seg(q, ESC[0], ESC[1])), open = F.seg(e, 0, SPILL) * ESC_GAP;
      const dm = open < 1 ? null : arcD(t.E[0], t.E[1], t.re, t.outDeg + open / 2, t.outDeg - open / 2 + 360);
      t.mem.forEach((el, k) => { el.setAttribute('d', dm || t.memD[k]); el.setAttribute('stroke-linecap', 'round'); });
      // (at one moment its particle falls apart: until then the particle, from then on what is left of it and its strand)
      const spilt = e > SPILL, g = F.seg(e, SPILL, 1);
      t.pg.style.display = spilt ? 'none' : ''; t.left.style.display = t.sg.style.display = spilt ? '' : 'none';
      t.left.setAttribute('transform', `translate(${fx(x)} ${fx(y)})`);
      t.lumen.setAttribute('opacity', fx(1 - 0.5 * e));
      t.sg.setAttribute('transform', `translate(${fx(F.lerp(x, t.F[0], g))} ${fx(F.lerp(y, t.F[1], g))}) scale(${fx(F.lerp(0.45, 1, g))})`);
      t.ribo.forEach(({ g: grp, x: rx, y: ry }, i) => {
        const v = F.smooth(F.seg(q, ESC[1] - 0.02 + i * 0.03, ESC[1] + 0.06 + i * 0.03));
        grp.style.display = v > 0.02 ? '' : 'none'; grp.setAttribute('transform', `translate(${fx(rx)} ${fx(ry)}) scale(${fx(v)})`);
      });
    }
  }
  shape(d.grow, cx, cy, m, pits);

  // the pins come up from the membrane, one after another, once the cell has matured
  d.pins.forEach((pn, i) => {
    const w0 = PINS.first + (i * (1 - PINS.first - PINS.len)) / Math.max(1, d.pins.length - 1), g = F.smooth(F.seg(q, w0, w0 + PINS.len));
    pn.grp.setAttribute('transform', g >= 1 ? '' : `translate(${fx(pn.x)} ${fx(pn.y)}) scale(${fx(Math.max(0.001, g))}) translate(${fx(-pn.x)} ${fx(-pn.y)})`);
    F.setAlpha(pn.grp, g > 0.02 ? 1 : 0);
  });
}
