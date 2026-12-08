// ch09-wiring · Figure 9.2 "When blocking the receptor stops working", on the Focus kit.
//
// One route, from the cancer cell's surface to its nucleus, at molecular scale: a pair of EGFR
// receptors on the membrane (the guide's one bespoke receptor, FIGURE-AUDIT §4 rule 4), a run along
// the membrane's inner face to KRAS, relay proteins (two drawn, for a longer chain), a gene in the nucleus. Each link is a viridian
// arrow when the signal passes and a hairline when it does not, so every state shows where the signal
// starts; each part of the route is deep while it signals and pale while silent (the receptors'
// kinases, KRAS, the relays), and the "+" chip at the gene is filled (on) or a dashed ring (off).
//
//   a  normal, no drug    a growth factor sits in each receptor's cup, the receptors pair, KRAS's lever
//                         stands up, every link is lit: signal to divide
//   b  normal + drug      cetuximab's tip fills each cup (Fc away); the growth factors wait outside
//                         behind a carmine ⊣, the receptors part, their kinases pale, the lever folds
//                         down, every link goes dark
//   c  mutant, no drug    as a, the receptor end at full strength (it still signals), but a vermilion
//                         segment of KRAS's own hinge props the lever up: stuck on
//   d  mutant + drug      above the membrane exactly as b (the drug present and blocking), the kinases
//                         pale, yet three arrows start at KRAS
//
// The lever stands for KRAS's switch regions, the vermilion hinge segment for the mutation (one changed
// amino acid) that removes its off-step; KRAS is drawn no larger than one kinase lobe.
//
// Captions are the draft's steps (content/drafts/09-antibodies.md), one per state: a, b, c, d.
// Everything every state can show is drawn once per layout; springs (F.settle) drive the change, the
// links switching one by one downstream, and reduced motion lands on the end state. Hover, tap or
// keyboard names each part (F.namer).
//
// Parts the kit lacks, drawn here in its grammar (kit requests): egfr, growthFactor, kras, relay,
// nucleusEnvelope, link, mouseTips; blockMark is copied unchanged from ch04-mhc1-pathway.
import * as F from '../focus/index.js';

const ID = 'ch09-wiring';
const { INK, ROLE, IG, g, el, fx, polar, polyD, rrect, circleD, solid, mix, ramp } = F;
const c01 = (v) => F.clamp(v, 0, 1);
const { seg, smooth, lerp } = F;
const op = (node, o) => F.setAlpha(node, o);
const shift = (node, dx, dy = 0) => node.setAttribute('transform', `translate(${fx(dx)},${fx(dy)})`);
const ang2 = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / F.D2R;

const LAYOUTS = { desktop: { w: 1152, h: 720 }, tablet: { w: 600, h: 660 }, compact: { w: 328, h: 620 } };
const NOTE = 'Simplified: real cells have several parallel chains';

// The growth factor's own token: the activating anchor (viridian), a round head on a short tail.
const GF_ROLE = ROLE.cd28;
// Cetuximab's mouse-derived variable domains (the `mouse` anchor, hatched, FIGURE-AUDIT §4 rule 9): one
// light slate for VH and VL, hatched in the anchor's own rim, so the tips read as one quiet part of the
// drug and never outweigh the receptor they cover.
const MOUSE = (() => { const R = ramp('mouse'); return { lit: mix(R.body, R.mid, 0.45), sh: mix(R.body, R.mid, 0.8), line: INK.type, hatch: R.rim, text: F.textOn(R.rim) }; })();
// KRAS's lever: the body's plum, a step lighter, so the moving part reads apart from the body.
const LEVER = { lit: mix(ROLE.plum.lit, INK.white, 0.3), sh: mix(ROLE.plum.lit, INK.white, 0.12), line: ROLE.plum.line };
const AB = { fab1: -135, fab2: -19, fc: 103 };   // a right-hand antibody's angles (compass); mirrored on the left

// ------------------------------------------------------------------ geometry per layout (1 unit = 1 px)
// leverOn / leverOff: the lever's angle (compass from the hinge, 0 = right, 90 = down) when on and off;
// hang: KRAS's extra drop below the inner face (in nm), so the raised lever clears the membrane;
// free: growth factors loose in the fluid outside ([x, y, tail angle]), where the plate has room
function geom(name) {
  if (name === 'compact') {
    return {
      s: 7.3, apex: [150, 246], rad: 1500, gap: 11, sw: 2.8, head: 8,
      krasX: 248, ks: 1.0, leverOn: -18, leverOff: 92, hang: 0.8, relayR: 17, relays: [[290, 398, -24], [214, 454, -24]],
      nuc: { cx: 164, cy: 836, r: 316 }, gene: { x: 108, y: 550, w: 100, h: 22 }, chipOut: [236, 550, 16],
      outcome: [158, 583, 'middle'], free: [],
    };
  }
  if (name === 'tablet') {
    return {
      s: 8.5, apex: [196, 272], rad: 2800, gap: 13, sw: 3, head: 9,
      krasX: 372, ks: 1.0, leverOn: -20, leverOff: 92, hang: 0.8, relayR: 20, relays: [[456, 372, 28], [512, 450, 28]],
      nuc: { cx: 520, cy: 862, r: 330 }, gene: { x: 430, y: 578, w: 116, h: 24 }, chipOut: [574, 578, 17],
      outcome: [492, 624, 'middle'], free: [[466, 112, -35], [566, 152, -160]],
    };
  }
  return {
    s: 14, apex: [318, 350], rad: 6000, gap: 24, sw: 4.4, head: 12, big: true,
    krasX: 552, ks: 1.0, leverOn: -22, leverOff: 92, hang: 0.85, relayR: 28, relays: [[760, 462, 24], [900, 490, 28]],
    nuc: { cx: 1124, cy: 1024, r: 520 }, gene: { x: 890, y: 624, w: 160, h: 30 }, chipOut: [1092, 624, 21],
    outcome: [970, 684, 'middle'], nucCaps: [742, 702, 'start'], relayL: [760, 530, 'middle'],
    free: [[770, 250, -150], [905, 140, -40], [1010, 285, -165]],
  };
}

// ------------------------------------------------------------------ parts (kit requests)
/**
 * EGFR. (x, y): the foot on the membrane's outer face; it grows up. side +1: its cup faces right (the
 * right-hand receptor of a pair), -1 left. th: the membrane's thickness (px). The pair stands back to
 * back. → { grp, outer, kin, at: { cup, cupAng, kinase, kinaseOut, kinaseEnd, flank, top } }
 */
function egfr(p, { x, y, s, side = 1, th, role = 'plum' }) {
  const grp = g(p), R = F.roleOf(role), lw = 1.3;
  const outer = g(grp), kin = g(grp);
  const X = (n) => x + side * n * s, Y = (u) => y - u * s;
  // the chain through the membrane, and the short stretch to the kinase
  F.chain(outer, X(0.35), Y(1.5), X(0.35), y + th + 1.0 * s, R.sh, 0.62 * s);
  // lower lobe (domain IV), set a little outward, so a pair meets at the upper lobes
  solid(outer, rrect(X(0.35), Y(3.7), 3.7 * s, 5.4 * s, 1.7 * s), role, { size: 3.7 * s, line: true, lw });
  // upper lobe (domains I–III): the cup on the outer shoulder is where I and III clamp the growth
  // factor; II, on the inner side, is where the pair touches
  const c = [2.15, 10.75], r = 1.62;
  const x0 = -2.4, x1 = 2.4, u0 = 5.9, u1 = 11.4, cr = 1.9;
  const uA = c[1] - Math.sqrt(r * r - (x1 - c[0]) ** 2), xB = c[0] - Math.sqrt(r * r - (u1 - c[1]) ** 2);
  const P = (n, u) => `${fx(X(n))},${fx(Y(u))}`;
  const A = (rr, sw, n, u) => `A${fx(rr * s)},${fx(rr * s)} 0 0 ${side > 0 ? sw : 1 - sw} ${P(n, u)}`;
  const d = `M${P(x0 + cr, u0)}L${P(x1 - cr, u0)}${A(cr, 0, x1, u0 + cr)}L${P(x1, uA)}${A(r, 1, xB, u1)}L${P(x0 + cr, u1)}${A(cr, 0, x0, u1 - cr)}L${P(x0, u0 + cr)}${A(cr, 0, x0 + cr, u0)}Z`;
  solid(outer, d, role, { size: 4.8 * s, line: true, lw });
  // the kinase inside the cell: a small lobe over a larger one
  const ky = y + th + 0.9 * s, kx = X(0.1);
  solid(kin, rrect(kx, ky + 4.0 * s, 4.5 * s, 3.9 * s, 1.7 * s), role, { size: 3.9 * s, line: true, lw });
  solid(kin, rrect(X(0.3), ky + 1.35 * s, 3.4 * s, 2.9 * s, 1.3 * s), role, { size: 2.9 * s, line: true, lw });
  return {
    grp, outer, kin,
    at: { cup: [X(c[0]), Y(c[1])], cupAng: side > 0 ? -45 : -135, kinase: [kx, ky + 3 * s], kinaseOut: [kx + side * 2.25 * s, ky + 4.0 * s], kinaseEnd: [kx, ky + 5.95 * s], flank: [X(2.2), Y(4)], top: [x, Y(u1)] },
  };
}

/** growth factor: a round head at (0, 0) with a short tail along 0°; rotate `tail` to point it */
function growthFactor(p, { s }) {
  const grp = g(p), r = 1.5 * s;
  const tail = g(grp);
  F.chain(tail, 0, 0, r * 1.55, 0, GF_ROLE.line, 0.95 * s);
  F.chain(tail, 0, 0, r * 1.55, 0, GF_ROLE.sh, 0.95 * s - 2.4);
  solid(grp, circleD(0, 0, r), GF_ROLE, { size: 2 * r, line: true, lw: 1.3 });
  return { grp, tail, r };
}

/**
 * KRAS, a switch hanging from the membrane's inner face by its lipid anchor: a body and a lever hinged
 * at its upper right corner. The lever folds down against the body (off) or swings up (on); the
 * mutant's joint is recoloured vermilion (the mutation), so the lever stays up.
 * (x, y): where the anchor meets the inner face; hang: the anchor's extra length (nm). Size: no larger
 * than one EGFR kinase lobe.
 */
function kras(p, pm, { x, y, s, hang = 0 }) {
  const grp = g(p), mut = g(pm), R = ROLE.plum, lw = 1.3;
  const bw = 4.2 * s, bh = 3.6 * s, cx = x, cy = y + (1.15 + hang) * s + bh / 2;
  // the lipid anchor: a short zigzag from the inner face down to the body's top
  const top = y - 0.5 * s, bot = cy - bh / 2 + 2, span = bot - top;
  const zz = [[x, bot], [x - 0.3 * s, bot - span * 0.22], [x + 0.3 * s, bot - span * 0.42], [x - 0.3 * s, bot - span * 0.62], [x + 0.22 * s, bot - span * 0.8], [x, top]];
  const anchor = el('path', { d: polyD(zz), fill: 'none', stroke: R.line, 'stroke-width': Math.max(1.6, 0.28 * s), 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, grp);
  const hx = cx + bw / 2 - 0.1 * s, hy = cy - bh / 2 + 0.75 * s;
  const len = 4.0 * s, tk = 1.4 * s;
  const body = solid(grp, rrect(cx, cy, bw, bh, 1.4 * s), R, { size: bh, line: true, lw });
  // the lever, drawn pointing down from the hinge (folded); rotated about the hinge by render
  const lever = g(grp);
  const lx = hx + tk / 2 - 0.05 * s, ly = hy + len / 2 - tk * 0.4;
  solid(lever, rrect(lx, ly, tk, len, tk / 2), LEVER, { size: tk, line: R.line, lw });
  el('circle', { cx: hx + tk / 2, cy: hy + tk * 0.1, r: Math.max(2, 0.26 * s), fill: R.line }, grp);
  // the mutation, drawn over KRAS in its own layer (named apart): no added shape, the joint itself
  // recoloured: the body's corner and the lever's root, inside one disc round the hinge, in vermilion,
  // so the joint reads as one rigid piece that holds the lever out
  const rc = 1.9 * s;
  const cid = F.uid(pm, 'kc'), cp = el('clipPath', { id: cid }, mut);
  el('path', { d: circleD(hx + tk / 2, hy + tk * 0.1, rc) }, cp);
  const corner = g(mut, { 'clip-path': `url(#${cid})` });
  solid(corner, rrect(cx, cy, bw, bh, 1.4 * s), 'hot', { size: bh, line: true, lw });
  const root = g(mut);
  const rootClip = g(root, { 'clip-path': `url(#${cid})` });
  solid(rootClip, rrect(lx, ly, tk, len, tk / 2), 'hot', { size: tk, line: ROLE.hot.line, lw });
  el('circle', { cx: hx + tk / 2, cy: hy + tk * 0.1, r: Math.max(2, 0.26 * s), fill: ROLE.hot.line }, mut);
  // the mutation's own hit area for its name card (a clipped group's box would cover all of KRAS)
  const hit = g(pm);
  el('circle', { cx: hx + tk / 2, cy: hy + tk * 0.1, r: rc * 0.85, fill: 'none' }, hit);
  const at = {
    body: [cx, cy], bw, bh, hinge: [hx, hy], len, tk,
    left: [cx - bw / 2, cy], top: [cx, cy - bh / 2], bottom: [cx, cy + bh / 2],
    tip: (a) => polar(hx + tk / 2, hy, len - tk * 0.15, a),
    joint: [hx + tk / 2, hy + tk * 0.1, rc],
    box: { x0: cx - bw / 2, x1: cx + bw / 2 + tk, y0: y, y1: cy + bh / 2 },
  };
  return { grp, mut, hit, body: body.grp, anchor, lever, root, at };
}

/** relay protein: a two-lobed kinase centred on (x, y), r its half-height */
function relay(p, { x, y, r, ang = 28, role = 'plum' }) {
  const grp = g(p);
  const inner = g(grp, { transform: `rotate(${fx(ang)} ${fx(x)} ${fx(y)})` });
  solid(inner, rrect(x, y - r * 0.62, r * 1.5, r * 1.0, r * 0.45), role, { size: r, line: true, lw: 1.3, rot: ang });
  solid(inner, rrect(x, y + r * 0.38, r * 1.9, r * 1.3, r * 0.6), role, { size: r * 1.3, line: true, lw: 1.3, rot: ang });
  return { grp, at: { c: [x, y], r } };
}

/**
 * The nucleus as ground: a disc in the cancer cell's pale nucleus tone, bounded by its envelope, two
 * membranes drawn as a cased line broken by pores at `pores` (screen deg).
 */
function nucleusEnvelope(p, { cx, cy, r, a0 = 180, a1 = 360, pores = [], fill, line, gap = 3.2, w = 7 }) {
  const grp = g(p);
  el('path', { d: circleD(cx, cy, r), fill, class: 'fk-ground' }, grp);
  const stops = [a0, ...pores.flatMap((a) => [a - gap, a + gap]), a1];
  for (let i = 0; i < stops.length; i += 2) {
    const A = polar(cx, cy, r, stops[i]), B = polar(cx, cy, r, stops[i + 1]);
    const d = `M${fx(A[0])},${fx(A[1])}A${fx(r)},${fx(r)} 0 0 1 ${fx(B[0])},${fx(B[1])}`;
    el('path', { d, fill: 'none', stroke: line, 'stroke-width': w }, grp);
    el('path', { d, fill: 'none', stroke: fill, 'stroke-width': w * 0.37 }, grp);
  }
  return grp;
}

/** one link of the route through pts: a hairline (silent) and a viridian arrow (passing), to cross-fade */
function link(p, pts, ptsOff, { w, head }) {
  const off = F.arrow(p, ptsOff || pts, { color: INK.lead, w: 1.1, head: 5 });
  const on = g(p);
  const end = pts[pts.length - 1], prev = pts[pts.length - 2], a = ang2(prev, end);
  const stop = polar(end[0], end[1], head * 0.8, a + 180);
  el('path', { d: polyD([...pts.slice(0, -1), stop]), fill: 'none', stroke: ROLE.go.lit, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, on);
  el('path', { d: polyD([polar(end[0], end[1], head * 1.25, a + 152), end, polar(end[0], end[1], head * 1.25, a - 152)], true), fill: ROLE.go.lit, stroke: ROLE.go.lit, 'stroke-width': 1, 'stroke-linejoin': 'round' }, on);
  return { on, off };
}

/** ⊣, a blocked step (copied unchanged from ch04-mhc1-pathway's blockMark; kit request) */
function blockMark(p, { x, y, ang = 0, len = 20, bar = 16 }) {
  const grp = g(p, ang ? { transform: `rotate(${ang} ${fx(x)} ${fx(y)})` } : {});
  const c = ROLE.brake.lit;
  el('line', { x1: x - len, y1: y, x2: x, y2: y, stroke: c, 'stroke-width': 2.4, 'stroke-linecap': 'round' }, grp);
  el('line', { x1: x, y1: y - bar / 2, x2: x, y2: y + bar / 2, stroke: c, 'stroke-width': 3, 'stroke-linecap': 'round' }, grp);
  return grp;
}

/** a chimeric antibody's mouse-derived variable domains (VH and VL of both Fabs), over a kit igg */
function mouseTips(p, { hinge, s, k = 0.6, fabs = [] }) {
  const grp = g(p);
  const w = IG.w * k * s, h = IG.h * k * s, gp = IG.gap * s, off = 1.0 * s, lat = w / 2 + 0.08 * s;
  for (const a of fabs) {
    const pg = g(grp, { transform: `translate(${fx(hinge[0])},${fx(hinge[1])}) rotate(${fx(a)})` });
    for (const cx of [-lat, lat]) {
      const cy = -(off + h / 2 + (h + gp));
      F.igDomain(pg, { cx, cy, w, h, role: MOUSE, line: true, lw: Math.max(1, Math.min(1.5, 0.1 * s)), turn: a });
      const id = F.uid(p, 'mh'), cp = el('clipPath', { id }, pg);
      el('path', { d: rrect(cx, cy, w - 1.6, h - 1.6, w * 0.36) }, cp);
      let d = '';
      for (let t = -h; t < h; t += 5) d += `M${fx(cx - w)},${fx(cy + t + w)}L${fx(cx + w)},${fx(cy + t - w)}`;
      el('path', { d, fill: 'none', stroke: MOUSE.hatch, 'stroke-width': 1, opacity: 0.6, 'clip-path': `url(#${id})` }, pg);
    }
  }
  return grp;
}

// ------------------------------------------------------------------ name cards (hover, tap, keyboard)
const NAMES = {
  gf: () => ['Growth factor', 'A small protein of the EGF family; tumors often make their own. One binds each receptor.'],
  egfr: (s) => ['EGFR', `Epidermal growth factor receptor. ${s.drug ? 'With its cup covered, it stays apart from its partner and sends nothing.' : 'Bound by a growth factor, two receptors pair.'}`],
  kin: (s) => ['Kinase domains', `EGFR’s working part inside the cell. ${s.drug ? 'Apart, they stay silent.' : 'Paired, the two kinases switch each other on and start the signal.'}`],
  drug: () => ['Cetuximab (the drug)', 'An antibody against EGFR. It binds over the site where the growth factor would bind, and keeps the receptors apart.'],
  mouse: () => ['Mouse variable domains', 'Cetuximab is chimeric: these variable domains (hatched) come from a mouse antibody; the rest is human.'],
  kras: (s) => (s.mutant ? ['Mutant KRAS', 'Stuck on: it passes the signal on whatever the receptor does.']
    : ['KRAS', `A switch on the membrane’s inner face, on only while the receptor feeds it a signal (through adaptors not drawn). ${s.drug ? 'Here it is off.' : 'Here it is on.'}`]),
  mutation: () => ['The mutation', 'One changed building block (most often at position 12) stops KRAS from switching itself off.'],
  relay: () => ['Relay proteins', 'Further links in the chain (in reality RAF, MEK and ERK) that carry the signal into the nucleus.'],
  gene: (s) => ['Genes for division', `${runs(s) ? 'The signal reaches them, they are expressed and the cell divides.' : 'No signal reaches them: they stay silent.'}`],
};
const runs = (s) => s.mutant || !s.drug;

const CSS = `
[data-figure="${ID}"] .wi-cap { min-height: 3.2em; }
[data-figure="${ID}"] .wi-labels { transition: opacity 0.2s ease-out; }
[data-figure="${ID}"] .wi-labels.is-off { opacity: 0; }
[data-figure="${ID}"] .wi-kras { display: inline-flex; flex-wrap: wrap; align-items: center; gap: var(--s-2) var(--s-4); transition: opacity 0.6s ease, transform 0.6s ease; }
[data-figure="${ID}"] .wi-kras[hidden] { display: none; }
[data-figure="${ID}"] .wi-kras.is-new { opacity: 0; transform: translateY(4px); }
[data-figure="${ID}"] .wi-prompt { margin: 0; font-family: var(--font-ui); font-size: var(--text-sm); color: var(--ink-2); }
[data-figure="${ID}"] .wi-prompt::before { content: "→ "; color: var(--accent); }
@media (prefers-reduced-motion: reduce) { [data-figure="${ID}"] .wi-labels, [data-figure="${ID}"] .wi-kras { transition: none; } }
`;
function injectCSS() {
  if (document.getElementById(`${ID}-css`)) return;
  const st = document.createElement('style');
  st.id = `${ID}-css`;
  st.textContent = CSS;
  document.head.append(st);
}

// label weights (0..1) from the springs
const W = {
  rx: (v) => 1 - c01(v.drug), blocked: (v) => c01(v.drug),
  kOn: (v) => (1 - c01(v.mut)) * c01(v.k), kOff: (v) => (1 - c01(v.mut)) * (1 - c01(v.k)),
  mutC: (v) => c01(v.mut) * (1 - c01(v.drug)), mutD: (v) => c01(v.mut) * c01(v.drug),
  run: (v) => c01(v.l2), idle: (v) => 1 - c01(v.l2), out: (v) => c01(v.out), noOut: (v) => 1 - c01(v.out),
};
const unwrap = (from, to) => { let d = to - from; while (d > 180) d -= 360; while (d < -180) d += 360; return from + d; };

// caption index (ctx.steps) for a state: a, b, c, d
const captionIndex = (s) => (s.mutant ? 2 : 0) + (s.drug ? 1 : 0);

export default async function mount(fig, ctx) {
  injectCSS();
  const state = { drug: false, mutant: false };
  let V = { ready: false };
  let timers = [];

  const capP = ctx.h('p', { class: 'wi-cap', 'aria-live': 'polite' });
  ctx.caption.append(capP);
  if ((ctx.steps?.length || 0) < 4) console.warn(`[figure ${ID}] expects 4 captions in the draft's steps, got ${ctx.steps?.length || 0}`);
  const setCaption = () => { capP.innerHTML = ctx.steps?.[captionIndex(state)]?.html || ''; };
  setCaption();
  ctx.tag('Illustrative');
  ctx.tag('Not to scale');

  // springs: drug (antibodies on, receptors apart), mut (the mutant hinge), k (KRAS's lever out),
  // l1..l4 (the links: receptor → KRAS, KRAS → relay, relay → relay, relay → gene), out (the gene's chip)
  const springs = {
    drug: new F.Spring(0, 1.25, 0.86), mut: new F.Spring(0, 1.5, 0.9), k: new F.Spring(1, 1.7, 0.72),
    l1: new F.Spring(1, 2.6, 1), l2: new F.Spring(1, 2.6, 1), l3: new F.Spring(1, 2.6, 1), l4: new F.Spring(1, 2.6, 1), out: new F.Spring(1, 2.2, 1),
  };
  const now = () => Object.fromEntries(Object.entries(springs).map(([k, s]) => [k, s.x]));
  const S = F.settle(ctx, springs, (v) => { if (V.ready) render(v); });

  const names = F.namer(ctx, {
    onChange: (rec) => V.labs?.classList.toggle('is-off', !!rec),
    order: ['gf', 'egfr', 'kin', 'drug', 'mouse', 'kras', 'mutation', 'relay', 'gene'],
  });
  await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'Figure 9.2: from the EGFR receptors on a cancer cell to a gene in its nucleus' },
    draw(root, L) { draw(root, L); },
  });

  // ---------------------------------------------------------------- draw (once per layout)
  function draw(root, L) {
    const G = geom(L.name), { s } = G, [ax, ay] = G.apex, th = 2.2 * s, W = L.w, H = L.h;
    V = { ready: false, G, L, labels: [] };
    const ro = G.rad + th / 2, ri = G.rad - th / 2, cyc = ay + ro;
    const yOut = (x) => cyc - Math.sqrt(ro * ro - (x - ax) ** 2), yIn = (x) => cyc - Math.sqrt(ri * ri - (x - ax) ** 2);
    const aOf = (x) => -90 + Math.asin((x - ax) / G.rad) / F.D2R;
    const cancer = F.tone('cancer', 'subject'), cctx = F.tone('cancer', 'context');

    // ground: the cytoplasm under the membrane, the nucleus, the membrane
    const pts = []; for (let x = L.x0 - 40; x <= L.x1 + 40; x += 20) pts.push([x, yIn(x) - th / 2]);
    el('path', { d: polyD([...pts, [L.x1 + 40, H + 40], [L.x0 - 40, H + 40]], true), fill: cancer.wash, class: 'fk-ground' }, root);
    const nucFill = mix(cancer.wash, cctx.nuc, 0.34);
    const relays = G.relays;
    const geneIn = [G.gene.x + G.gene.w * 0.5, G.gene.y - G.gene.h / 2 - 6];
    const r2 = [relays[1][0], relays[1][1]];
    let poreA = -90;
    for (let t = 0; t <= 1; t += 0.004) {
      const x = lerp(r2[0], geneIn[0], t), y = lerp(r2[1], geneIn[1], t);
      if (Math.hypot(x - G.nuc.cx, y - G.nuc.cy) <= G.nuc.r) { poreA = Math.atan2(y - G.nuc.cy, x - G.nuc.cx) / F.D2R; break; }
    }
    nucleusEnvelope(root, { cx: G.nuc.cx, cy: G.nuc.cy, r: G.nuc.r, a0: 180, a1: 360, pores: [poreA], fill: nucFill, line: cctx.line, gap: L.name === 'desktop' ? 2.6 : 3.2, w: L.name === 'compact' ? 6 : 7 });
    F.arcMembrane(root, ax, cyc, G.rad, aOf(L.x0 - 40), aOf(L.x1 + 40), th, F.membraneTone('cancer', 'subject'));

    const route = g(root), mol = g(root), marks = g(root);
    const labs = g(root, { class: 'wi-labels', style: 'pointer-events:none' });
    V.labs = labs;
    V.fixed = g(root, { style: 'pointer-events:none' });   // region names and the note stay when a card opens

    // ---- receptors, each with its growth factor; the drug and the block on the flanks
    const d0 = 2.4 * s;
    V.rec = [-1, 1].map((side) => {
      const wrapR = g(mol);
      const x = ax + side * d0;
      const R = egfr(wrapR, { x, y: yOut(x), s, side, th });
      R.outer.setAttribute('data-hit', 'egfr');
      R.kin.setAttribute('data-hit', 'kin');
      return { side, wrap: wrapR, R };
    });
    V.gf = V.rec.map(({ side, R }) => {
      const wrapG = g(mol, { 'data-hit': 'gf' });
      const gf = growthFactor(wrapG, { s });
      // seated: the head in the cup (paired receptor); shut out: beside the parted receptor's flank
      const cup = R.at.cup, seatAng = R.at.cupAng;
      const fl = [R.at.flank[0] + side * (G.gap + 3.9 * s), R.at.flank[1] - 0.4 * s];
      const cupApart = [cup[0] + side * G.gap, cup[1]];
      const toCup = ang2(fl, cupApart);
      // shut out, the tail still points up and outward, away from the membrane (a free protein, not a
      // marker tethered to the cell surface)
      return { side, wrap: wrapG, gf, from: cup, to: fl, a0: seatAng, a1: side > 0 ? -60 : -120, toCup, cupApart };
    });
    // more growth factor loose in the fluid, where the plate has room: present in every state, so with
    // the drug on it is plain that the factor is still there and only its seat is covered; idle, so
    // at context
    V.free = G.free.map(([x, y, a]) => {
      const wrapF = g(mol, { 'data-hit': 'gf', transform: `translate(${fx(x)},${fx(y)})` });
      const gf = growthFactor(wrapF, { s });
      gf.tail.setAttribute('transform', `rotate(${fx(a)})`);
      op(wrapF, 0.8);
      return { wrap: wrapF };
    });
    const abL = g(mol), tipsL = g(mol);
    V.ab = V.rec.map(({ side, R }, i) => {
      const wrapA = g(abL, { 'data-hit': 'drug' });
      const cupApart = V.gf[i].cupApart;
      const A = { fab1: side * AB.fab1, fab2: side * AB.fab2, fc: side * AB.fc };
      const tip = polar(cupApart[0], cupApart[1], -0.55 * s, R.at.cupAng);
      const m = F.igg(wrapA, { tip, s, k: 0.6, ...A, variant: 'drug', labels: false });
      const tipsW = g(tipsL, { 'data-hit': 'mouse' });
      mouseTips(tipsW, { hinge: m.at.hinge, s, fabs: [A.fab1, A.fab2] });
      return { side, wrap: wrapA, m, tipsW, A };
    });
    V.blocks = V.gf.map((q) => {
      const b = polar(q.to[0], q.to[1], q.gf.r + 4 + 2.1 * s, q.toCup);
      return blockMark(marks, { x: b[0], y: b[1], ang: fx(q.toCup), len: 2.1 * s, bar: 1.6 * s });
    });

    // ---- the receptors' signal: the first link runs from the right-hand kinase along the inner face to
    // KRAS (its tail follows the kinase as the receptors part)
    const K = kras(mol, marks, { x: G.krasX, y: yIn(G.krasX), s: s * G.ks, hang: G.hang || 0 });
    K.grp.setAttribute('data-hit', 'kras');
    K.hit.setAttribute('data-hit', 'mutation');
    V.K = K;
    const kOut = V.rec[1].R.at.kinaseOut, kEnd = V.rec[1].R.at.kinaseEnd;
    const below = [ax, kEnd[1] + 18];   // a reference point under the kinases, for the compact labels
    const kIn = [K.at.left[0] - 6, K.at.left[1]];
    const pad = Math.max(5, 0.45 * s);
    const lk = { w: G.sw, head: G.head };
    V.links = [link(route, [[kOut[0] + pad, kOut[1]], kIn], [[kOut[0] + G.gap + pad, kOut[1]], kIn], lk)];

    // ---- relays, the gene, the outcome
    V.rel = relays.map(([x, y, a]) => { const w = g(mol, { 'data-hit': 'relay' }); relay(w, { x, y, r: G.relayR, ang: a }); return { wrap: w, c: [x, y] }; });
    const edge = (a, b, pad) => polar(a[0], a[1], pad, ang2(a, b));
    const c1 = V.rel[0].c, c2 = V.rel[1].c, rr = G.relayR * 1.3;
    const tipOn = K.at.tip(G.leverOn), tipOff = [K.at.box.x1 + 2, K.at.body[1] + K.at.bh * 0.1];
    V.links.push(link(route, [polar(tipOn[0], tipOn[1], 5, ang2(tipOn, c1)), edge(c1, tipOn, rr + 3)], [tipOff, edge(c1, tipOff, rr + 3)], lk));
    V.links.push(link(route, [edge(c1, c2, rr + 2), edge(c2, c1, rr + 3)], null, lk));
    V.links.push(link(route, [edge(c2, geneIn, rr + 2), geneIn], null, lk));

    const geneW = g(mol, { 'data-hit': 'gene' });
    const gOn = g(geneW), gOff = g(geneW);
    F.geneRow(gOn, { x: G.gene.x, y: G.gene.y, w: G.gene.w, parts: [{ w: 1 }, { w: 3, tone: F.segmentTone('cancer', 'subject') }, { w: 1 }], h: G.gene.h, th: 7, over: 10 });
    F.geneRow(gOff, { x: G.gene.x, y: G.gene.y, w: G.gene.w, parts: [{ w: 1 }, { w: 3, tone: F.segmentTone('cancer', 'faint') }, { w: 1 }], h: G.gene.h, th: 7, over: 10 });
    V.gene = { on: gOn, off: gOff };
    const [ox, oy, orr] = G.chipOut;
    V.chipOut = { on: F.chip(marks, { x: ox, y: oy, r: orr, sign: 1, state: 'on' }), off: F.chip(marks, { x: ox, y: oy, r: orr, sign: 1, state: 'off' }) };

    // the mutation is named apart from KRAS (the recoloured joint)
    V.Z = { ax, ay, yIn, yOut, below, kIn, tipOn, c1, c2, geneIn };
    (L.name === 'compact' ? labelsCompact : L.name === 'tablet' ? labelsTablet : labelsDesktop)(labs, root);

    // ---------------------------------------------------------- names
    const nameOf = (kind, fill) => ({ kind, fill, name: () => NAMES[kind](state)[0], gloss: () => NAMES[kind](state)[1] });
    [...V.gf, ...V.free].forEach((q) => names.add(q.wrap, nameOf('gf', GF_ROLE.text)));
    V.rec.forEach((r) => { names.add(r.R.outer, nameOf('egfr', ROLE.plum.text)); names.add(r.R.kin, nameOf('kin', ROLE.plum.text)); });
    V.ab.forEach((a) => { names.add(a.wrap, nameOf('drug', ROLE.drug.text)); names.add(a.tipsW, nameOf('mouse', MOUSE.text)); });
    names.add(K.grp, nameOf('kras', ROLE.plum.text));
    names.add(K.hit, { ...nameOf('mutation', ROLE.hot.text), at: () => K.at.joint });
    V.rel.forEach((r) => names.add(r.wrap, nameOf('relay', ROLE.plum.text)));
    names.add(geneW, nameOf('gene', ROLE.plum.text));

    V.ready = true;
    render(now());
  }

  // ---------------------------------------------------------------- labels
  // On the desktop plate the labels are a step larger (names 17 px, glosses 15 px, the outcome 21 px):
  // the kit's own classes one size up, so the words hold their own beside parts drawn at 14 px per nm.
  function addLabel(p, opts, f) {
    let grp;
    if (V.G.big) {
      const { x, y, name, gloss = [], anchor = 'start', fill = INK.type } = opts;
      grp = g(p, { class: 'fk-label' });
      if (name) F.text(grp, x, y, name, 'fk-head', { anchor, fill });
      if (gloss.length) F.lines(grp, x, y + (name ? 21 : 0), gloss, 'fk-body', { anchor, fill: INK.type2, lh: 19 });
    } else grp = F.label(p, { ...opts }).grp;
    V.labels.push({ grp, f });
    return grp;
  }
  function addText(p, x, y, str, cls, fill, f, anchor = 'start', size = null) {
    const t = F.text(p, x, y, str, cls, { fill, anchor, attrs: size ? { style: `fill:${fill};font-size:${size}px` } : {} });
    const w = g(p); w.append(t);
    V.labels.push({ grp: w, f });
    return w;
  }

  function commonLabels(p, { kras, relayL, outcome, egfr, gfL, drugL, blockedL, blockedR, caps, glossOne = false }) {
    const plum = ROLE.plum.text, go = ROLE.go.text, gfT = GF_ROLE.text;
    // growth factors
    if (gfL.split) {
      // two lines of name, for a narrow flank: "Growth" over "factor", then the gloss
      for (const [o, gl, f] of [[gfL.seated, gfL.seatedGloss, W.rx], [gfL.out, null, W.blocked]]) {
        const w = g(p);
        F.text(w, o.x, o.y, 'Growth', 'fk-name', { fill: gfT, anchor: o.anchor });
        F.label(w, { x: o.x, y: o.y + 17, name: 'factor', gloss: gl || [], fill: gfT, anchor: o.anchor });
        V.labels.push({ grp: w, f });
      }
    } else {
      addLabel(p, { ...gfL.seated, name: 'Growth factor', gloss: gfL.seatedGloss ?? ['bound to the receptor'], fill: gfT }, W.rx);
      addLabel(p, { ...gfL.out, name: 'Growth factor', fill: gfT }, W.blocked);
    }
    const nameCls = V.G.big ? 'fk-head' : 'fk-name';
    addText(p, blockedL.x, blockedL.y, 'Blocked', nameCls, ROLE.brake.text, W.blocked, blockedL.anchor);
    addText(p, blockedR.x, blockedR.y, 'Blocked', nameCls, ROLE.brake.text, W.blocked, blockedR.anchor);
    // EGFR
    addLabel(p, { ...egfr, name: 'EGFR', gloss: glossOne ? ['paired, signaling'] : ['growth receptors,', 'paired and signaling'], fill: plum }, W.rx);
    addLabel(p, { ...egfr, name: 'EGFR', gloss: glossOne ? ['apart, silent'] : ['growth receptors,', 'apart and silent'], fill: plum }, W.blocked);
    // the drug
    addLabel(p, { ...drugL, name: 'Cetuximab', gloss: drugL.gloss }, W.blocked);
    // KRAS
    addLabel(p, { ...kras, name: 'KRAS', gloss: kras.on, fill: plum }, W.kOn);
    addLabel(p, { ...kras, name: 'KRAS', gloss: kras.off, fill: plum }, W.kOff);
    addLabel(p, { ...kras, name: 'Mutant KRAS', gloss: kras.c, fill: ROLE.hot.text }, W.mutC);
    addLabel(p, { ...kras, name: 'Mutant KRAS', gloss: kras.d, fill: ROLE.hot.text }, W.mutD);
    // relays
    addLabel(p, { ...relayL, name: 'Relay proteins', gloss: ['pass the signal on'], fill: plum }, W.run);
    addLabel(p, { ...relayL, name: 'Relay proteins', gloss: ['no signal'], fill: plum }, W.idle);
    // the outcome
    const oSize = V.G.big ? 21 : null;
    addText(p, outcome.x, outcome.y, 'Signal to divide', outcome.cls || 'fk-head', go, W.out, outcome.anchor, oSize);
    addText(p, outcome.x, outcome.y, 'No signal to divide', outcome.cls || 'fk-head', INK.type3, W.noOut, outcome.anchor, oSize);
    for (const [x, y, str, anchor] of caps) F.caps(V.fixed, x, y, str, { anchor });
  }

  function labelsDesktop(p) {
    const { G, L, Z, K } = V, H = L.h;
    const gl = V.gf[0], gr = V.gf[1];
    const kb = K.at.box;
    const kinL = V.rec[0].R.at.kinase;
    F.note(V.fixed, 28, H - 26, NOTE);
    commonLabels(p, {
      gfL: { seated: { x: gl.from[0] - 44, y: gl.from[1] - 4, anchor: 'end' }, out: { x: gl.to[0] - 30, y: gl.to[1] - 8, anchor: 'end' } },
      blockedL: { x: gl.to[0] - 30, y: gl.to[1] + 14, anchor: 'end' },
      blockedR: { x: gr.to[0] + 30, y: gr.to[1] + 6, anchor: 'start' },
      egfr: { x: kinL[0] - 66, y: kinL[1] - 4, anchor: 'end' },
      drugL: { x: V.ab[1].m.at.fcEnd[0] + 22, y: V.ab[1].m.at.fcEnd[1] - 6, anchor: 'start', fill: ROLE.drug.text, gloss: ['an antibody drug that covers', 'the growth factor’s binding site'] },
      kras: { x: kb.x0 + 10, y: kb.y1 + 34, anchor: 'end', on: ['a switch, held on', 'by the receptor’s signal'], off: ['a switch: off'], c: ['stuck on, whatever', 'the receptor does'], d: ['stuck on: the signal', 'starts here'] },
      relayL: { x: G.relayL[0], y: G.relayL[1], anchor: G.relayL[2] },
      outcome: { x: G.outcome[0], y: G.outcome[1], anchor: G.outcome[2] },
      caps: [[28, 40, 'Outside the cell'], [28, H - 52, 'Inside the cancer cell'], [G.nucCaps[0], G.nucCaps[1], 'Nucleus', G.nucCaps[2]]],
    });
  }

  function labelsTablet(p) {
    const { G, L, Z, K } = V, H = L.h;
    const gl = V.gf[0], gr = V.gf[1];
    const kb = K.at.box;
    const kinL = V.rec[0].R.at.kinase;
    F.note(V.fixed, 20, 546, NOTE);
    commonLabels(p, {
      glossOne: true,
      gfL: { seated: { x: gr.from[0] + gr.gf.r + 16, y: gr.from[1] - 2, anchor: 'start' }, seatedGloss: ['bound to the receptor'], out: { x: gr.to[0] + gr.gf.r + 14, y: gr.to[1] - 8, anchor: 'start' } },
      blockedL: { x: gl.to[0] - gl.gf.r - 14, y: gl.to[1] + 6, anchor: 'end' },
      blockedR: { x: gr.to[0] + gr.gf.r + 14, y: gr.to[1] + 13, anchor: 'start' },
      egfr: { x: kinL[0] - 40, y: kinL[1] - 2, anchor: 'end' },
      drugL: { x: V.ab[1].m.at.fcEnd[0] + 16, y: V.ab[1].m.at.fcEnd[1] - 4, anchor: 'start', fill: ROLE.drug.text, gloss: ['covers the growth', 'factor’s binding site'] },
      kras: { x: kb.x0 + 4, y: kb.y1 + 30, anchor: 'end', on: ['a switch: on'], off: ['a switch: off'], c: ['stuck on'], d: ['stuck on: the', 'signal starts here'] },
      relayL: { x: Z.c2[0] - 36, y: Z.c2[1] + 2, anchor: 'end' },
      outcome: { x: G.outcome[0], y: G.outcome[1], anchor: G.outcome[2] },
      caps: [[20, 32, 'Outside the cell'], [20, 522, 'Inside the cancer cell'], [304, H - 16, 'Nucleus']],
    });
  }

  function labelsCompact(p) {
    const { G, L, Z, K } = V, H = L.h, Wd = L.w;
    const gl = V.gf[0], gr = V.gf[1];
    const kb = K.at.box;
    const kinL = V.rec[0].R.at.kinase;
    // the note is a caveat on the chain: inside the cell, one line across the foot of the nucleus
    F.note(V.fixed, Wd / 2, H - 13, NOTE, { anchor: 'middle' });
    commonLabels(p, {
      glossOne: true,
      gfL: { split: true, seated: { x: gr.from[0] + gr.gf.r + 14, y: gr.from[1] - 14, anchor: 'start' }, seatedGloss: ['bound'], out: { x: gr.to[0] + gr.gf.r + 8, y: gr.to[1] - 22, anchor: 'start' } },
      blockedL: { x: gl.to[0] - gl.gf.r - 8, y: gl.to[1] + 6, anchor: 'end' },
      blockedR: { x: gr.to[0] + gr.gf.r + 8, y: gr.to[1] + 29, anchor: 'start' },
      egfr: { x: 14, y: kinL[1] - 4, anchor: 'start' },
      drugL: { x: Z.ax, y: Z.ay - 140, anchor: 'middle', fill: ROLE.drug.text, gloss: ['the drug'] },
      // KRAS's name stands right under it, below the chip's run and left of the lever's link, so no
      // leader joins the two links there
      kras: { x: K.at.body[0] + 14, y: Z.below[1] + 22, anchor: 'end', on: ['a switch: on'], off: ['a switch: off'], c: ['stuck on'], d: ['stuck on: the', 'signal starts here'] },
      relayL: { x: Z.c2[0] - 32, y: Z.c2[1] - 2, anchor: 'end' },
      outcome: { x: G.outcome[0], y: G.outcome[1], anchor: G.outcome[2] },
      caps: [[14, 26, 'Outside the cell'], [14, Z.below[1] + 96, 'Inside the cell'], [Wd - 14, G.outcome[1], 'Nucleus', 'end']],
    });
  }

  // ---------------------------------------------------------------- render (every spring frame)
  function render(v) {
    const { G, K } = V, s = G.s;
    const dr = c01(v.drug), mu = c01(v.mut), kk = v.k;
    const ls = [v.l1, v.l2, v.l3, v.l4].map(c01);
    // the receptors part as the antibodies come in; their kinases (the inside half) pale while silent,
    // in b and d alike, so above KRAS the two drug states are the same picture
    const part = smooth(seg(dr, 0.25, 0.85));
    V.rec.forEach((r) => { shift(r.wrap, r.side * G.gap * part); op(r.R.kin, 0.5 + 0.5 * ls[0]); });
    // growth factors leave the cup for the flank
    V.gf.forEach((q) => {
      const t = smooth(seg(dr, 0.05, 0.7));
      const x = lerp(q.from[0], q.to[0], t), y = lerp(q.from[1], q.to[1], t) - Math.sin(t * Math.PI) * 1.2 * s;
      q.wrap.setAttribute('transform', `translate(${fx(x)},${fx(y)})`);
      q.gf.tail.setAttribute('transform', `rotate(${fx(lerp(q.a0, unwrap(q.a0, q.a1), t))})`);
    });
    // the antibodies slide in from outside and fade up; the drug and its block stay at full strength
    // with mutant KRAS too: present and working, only no longer deciding the outcome
    V.ab.forEach((a) => {
      const t = seg(dr, 0, 0.6), e = 1 - smooth(t);
      for (const w of [a.wrap, a.tipsW]) { shift(w, a.side * 3.5 * s * e, -3.5 * s * e); op(w, smooth(t)); }
    });
    V.blocks.forEach((b) => op(b, smooth(seg(dr, 0.7, 1))));
    // KRAS: the lever's angle (folded down off, up on), the mutant joint; context while off
    const a = lerp(G.leverOff, G.leverOn, kk);
    const [hx, hy] = K.at.hinge;
    const rot = `rotate(${fx(a - 90)} ${fx(hx)} ${fx(hy)})`;
    K.lever.setAttribute('transform', rot);
    K.root.setAttribute('transform', rot);
    op(K.mut, mu);
    op(K.hit, mu > 0.5 ? 1 : 0);
    op(K.grp, 0.5 + 0.5 * c01(Math.max(kk, mu)));
    // the links
    V.links.forEach((lk, i) => { op(lk.on, ls[i]); op(lk.off, 1 - ls[i]); });
    // relays and gene: deep while the signal passes
    V.rel.forEach((r, i) => op(r.wrap, 0.5 + 0.5 * ls[i + 1]));
    const o = c01(v.out);
    op(V.gene.on, o); op(V.gene.off, 1 - o);
    op(V.chipOut.on, o); op(V.chipOut.off, 1 - o);
    // labels: the old text leaves before the new arrives
    for (const l of V.labels) op(l.grp, smooth(seg(l.f(v), 0.45, 0.95)));
  }

  // ---------------------------------------------------------------- state changes
  function clearTimers() { for (const t of timers) clearTimeout(t.id); timers = []; }
  const announce = () => ctx.announce(runs(state) ? 'The signal reaches the gene: signal to divide.' : 'No signal reaches the gene: no signal to divide.');
  /** land on the end state at once: pending steps run, the springs snap, the names follow */
  function flush() {
    const ts = timers; timers = [];
    for (const t of ts) { clearTimeout(t.id); t.fn(); }
    S.snap();
    names.sync();
  }
  function go(next) {
    const was = { ...state };
    Object.assign(state, next);
    setCaption();
    names.hide();
    clearTimers();
    const run = runs(state), rx = !state.drug;
    const steps = [];
    const later = (ms, fn) => steps.push([ms, fn]);
    // upstream first: the drug and the mutation, then the links one by one downstream
    later(0, () => { S.to('drug', state.drug ? 1 : 0); S.to('mut', state.mutant ? 1 : 0); });
    const t0 = state.drug !== was.drug ? (state.drug ? 650 : 250) : 0;
    later(t0, () => S.to('l1', rx ? 1 : 0));
    const t1 = t0 + (state.mutant !== was.mutant ? 450 : 300);
    later(t1, () => S.to('k', run ? 1 : 0));
    later(t1 + 260, () => S.to('l2', run ? 1 : 0));
    later(t1 + 460, () => S.to('l3', run ? 1 : 0));
    later(t1 + 660, () => S.to('l4', run ? 1 : 0));
    later(t1 + 860, () => { S.to('out', run ? 1 : 0); announce(); });
    later(t1 + 1500, () => names.sync());
    for (const [ms, fn] of steps) {
      if (!ms) { fn(); continue; }
      const t = { fn };
      t.id = setTimeout(() => { timers = timers.filter((x) => x !== t); fn(); }, ms);
      timers.push(t);
    }
    // reduced motion, or off screen: the end state at once
    if (ctx.reducedMotion || !ctx.visible) flush();
  }
  // one handle for the figure's lifetime: off screen, a change in progress lands on its end state
  ctx.track({ pause() { if (timers.length) flush(); }, resume() {}, stop() { clearTimers(); } });

  // ---------------------------------------------------------------- controls (after the first draw)
  let revealed = false;
  const krasWrap = ctx.h('div', { class: 'wi-kras', hidden: true });
  const prompt = ctx.h('p', { class: 'wi-prompt' }, 'Now try a tumor whose KRAS is mutated.');
  ctx.ui.toggle({
    label: 'Add cetuximab',
    onChange: (on) => {
      go({ drug: on });
      if (on && !revealed) {
        revealed = true;
        krasWrap.hidden = false;
        krasWrap.classList.add('is-new');
        requestAnimationFrame(() => requestAnimationFrame(() => krasWrap.classList.remove('is-new')));
      }
    },
  });
  ctx.controls.append(krasWrap);
  ctx.ui.segmented({
    label: 'Tumor’s KRAS',
    parent: krasWrap,
    value: 'normal',
    options: [{ value: 'normal', label: 'Normal' }, { value: 'mutant', label: 'Mutant' }],
    onChange: (val) => { prompt.remove(); go({ mutant: val === 'mutant' }); },
  });
  krasWrap.append(prompt);

  return {
    destroy() { clearTimers(); S.loop?.pause?.(); names.hide(); },
  };
}
