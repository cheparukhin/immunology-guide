// ch06-hero (Focus): cancer as evolution within one body, in one picture. Among the body's own cells
// (pale, faint: tissue that goes on past the plate) one cancer cell is pinched in two. Its daughters are
// a shade apart in hue, and the second carries a hatch (FIGURE-AUDIT §4 rule 15: a subclone is never told
// by colour alone): each copy of the genome brings a few new mutations. The dividing cell is larger than
// its neighbours and has already crowded them out of their places. The still is the whole picture;
// nothing moves on its own.
//
// The reader's gesture (focusHero act): hover or tap the plate, or hover or focus the Next card, and the
// division completes: the waist closes, the two daughters part, round up and grow, and shoulder the
// healthy cells round them aside. Leaving returns to the key picture. Reduced motion jumps. Decorative
// (aria-hidden): the chapter's subtitle says what it shows.
//
// Drawn locally in the kit's grammar (solid faces, the cancer tone, a 1.8 px membrane, the kit's
// nucleus): the dividing cancer cell, as two lobes of one field so that its waist can close and the
// daughters part on a spring, with a tone per daughter. The kit's cancerCell({ state: 'dividing' }) is
// a fixed pinch in one tone.
import * as F from '../focus/index.js';
import { focusHero, HERO } from '../focus/hero.js';

const D2R = Math.PI / 180;
const AXIS = { lens: -32, band: -14, thumb: -32 };   // deg (screen): the division axis, daughter A to daughter B
const RD = HERO.R.cancer * 0.78;    // su: a daughter's radius (half a cancer cell's volume)
const KEY = { s: 1.07, k: 1.6, g: 1 };   // the key picture: lobe centres ±s rd apart, field reach k rd, size g
const END = { s: 1.28, k: 1.12, g: 1.14 };   // divided: parted, rounded up and grown
const RAYS = 96;                    // outline samples per daughter
const SHIFT = -18;                  // deg of OKLab hue: daughter B, a shade apart (rule 15: ≤ 25°)

export default async function mount(fig, ctx) {
  const springs = { u: new F.Spring(0, 0.55, 0.85) };
  await focusHero(ctx, {
    seed: 6,
    compose,
    act: { springs, rest: () => ({ u: 0 }), target: () => ({ u: 1 }), render },
  });
  return {};
}

/** a tone turned by deg of OKLab hue, at the same lightness and chroma */
function turned(t, deg) {
  const c = Math.cos(deg * D2R), s = Math.sin(deg * D2R);
  const rot = (hex) => { const [L, a, b] = F.oklab(hex); return F.fromOklab([L, a * c - b * s, a * s + b * c]); };
  return { lit: rot(t.lit), sh: rot(t.sh), line: rot(t.line), nuc: rot(t.nuc), nucSh: rot(t.nucSh) };
}

/** the two lobes at gesture progress u: centres, radius, field reach, wobble phases. The waist closes
 *  first (about u = 0.4); then the daughters part, grow and push */
function lobesAt(d, u) {
  const v = Math.max(-0.2, Math.min(1.15, u)), w = v < 0 ? v : v * v;
  const s = F.lerp(KEY.s, d.s1, w) * d.rd, g = F.lerp(KEY.g, d.g1, Math.max(0, w)), k = F.lerp(KEY.k, END.k, Math.max(0, Math.min(1, v)));
  const r = d.rd * g, ax = Math.atan2(d.ax[1], d.ax[0]);
  // each daughter a little drawn out along the axis, and irregular as a cancer cell is
  return {
    k,
    L: [-1, 1].map((sg, i) => ({ x: d.cx + sg * s * d.ax[0], y: d.cy + sg * s * d.ax[1], rd: r, R: r * k, p1: ax + (i ? 0.3 : -0.25), p2: i ? 0.9 : 2.6 })),
  };
}
const wob = (L, a) => 1 + 0.035 * Math.cos(2 * (a - L.p1)) + 0.02 * Math.sin(3 * a + L.p2);
/** the cell's field: each lobe a soft disc (its own outline at rd alone); the cell is where it reaches T */
function field(L, x, y) {
  let f = 0;
  for (const o of L) {
    const dx = x - o.x, dy = y - o.y, d2 = dx * dx + dy * dy, w = wob(o, Math.atan2(dy, dx)), R2 = o.R * o.R * w * w;
    if (d2 < R2) { const q = 1 - d2 / R2; f += q * q * q; }
  }
  return f;
}

/**
 * The outline of the dividing cell: per daughter, its arc of membrane (from the waist round its far side
 * back to the waist, or closed once the two have parted) and the waist's two ends, if any.
 */
function outline({ L, k }) {
  const T = Math.pow(1 - 1 / (k * k), 3);
  const [A, B] = L, dx = B.x - A.x, dy = B.y - A.y, D = Math.hypot(dx, dy), ux = dx / D, uy = dy / D;
  const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2, nx = -uy, ny = ux;
  // the waist: where the field still reaches T along the plane between the daughters
  const on = (y) => field(L, mx + nx * y, my + ny * y) >= T;
  let waist = null;
  if (on(0)) {
    const end = (sg) => { let lo = 0, hi = sg * 2 * A.rd; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (on(m)) lo = m; else hi = m; } return [mx + nx * lo, my + ny * lo]; };
    waist = [end(1), end(-1)];
  }
  const arcs = L.map((o, i) => {
    const sx = i ? -ux : ux, sy = i ? -uy : uy, a0 = Math.atan2(sy, sx), step = o.rd / 12;
    const pts = [];
    for (let j = 0; j < RAYS; j++) {
      const a = a0 + (j / RAYS) * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), dot = c * sx + s * sy;
      const rMax = waist && dot > 1e-6 ? D / 2 / dot : 3 * o.rd;
      const inside = (r) => field(L, o.x + c * r, o.y + s * r) >= T;
      let lo = 0, hi = step;
      while (hi < rMax && inside(hi)) { lo = hi; hi += step; }
      if (hi >= rMax) { if (inside(rMax)) { pts.push(null); continue; } hi = rMax; }   // on the waist's plane: not membrane
      for (let b = 0; b < 12; b++) { const m = (lo + hi) / 2; if (inside(m)) lo = m; else hi = m; }
      pts.push([o.x + c * lo, o.y + s * lo]);
    }
    if (!waist) return pts.filter(Boolean);
    const i0 = pts.findIndex(Boolean), i1 = pts.length - 1 - [...pts].reverse().findIndex(Boolean);
    const arc = pts.slice(i0, i1 + 1).filter(Boolean);
    // start and end on the waist's ends, the nearer one first
    const near = Math.hypot(arc[0][0] - waist[0][0], arc[0][1] - waist[0][1]) < Math.hypot(arc[0][0] - waist[1][0], arc[0][1] - waist[1][1]);
    return near ? [waist[0], ...arc, waist[1]] : [waist[1], ...arc, waist[0]];
  });
  return { arcs, joined: !!waist };
}

/** seeds whose healthyCell hexagon has a flat side facing deg (and every 60° from it), so the cells pack */
function level(deg) {
  const out = [];
  for (let sd = 1; out.length < 6 && sd < 4000; sd++) {
    const rot = F.rng(sd * 113 + 5)() * 180, off = ((((rot - deg) % 60) + 90) % 60) - 30;
    if (Math.abs(off) < 2) out.push(sd);
  }
  return out;
}

/**
 * The sheet's give: each healthy cell is drawn back toward its place in the lining (home) but kept off the
 * cancer cell's lobes and off its neighbours, so a cell pressed by the cancer cell presses on the next
 * (positions in px, in place).
 */
function relax(cells, pos, L, gap, iters) {
  for (let it = 0; it < iters; it++) {
    for (let i = 0; i < cells.length; i++) { const p = pos[i], o = cells[i].home; p[0] += (o[0] - p[0]) * 0.12; p[1] += (o[1] - p[1]) * 0.12; }
    for (let i = 0; i < cells.length; i++) {
      const p = pos[i];
      for (const o of L) {
        const dx = p[0] - o.x, dy = p[1] - o.y, d = Math.hypot(dx, dy) || 1, m = o.rd * 1.04 + cells[i].r * 0.95 + gap * 0.3;
        if (d < m) { p[0] = o.x + (dx / d) * m; p[1] = o.y + (dy / d) * m; }
      }
    }
    for (let i = 0; i < cells.length; i++) for (let j = i + 1; j < cells.length; j++) {
      const a = pos[i], b = pos[j], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, m = cells[i].cr + cells[j].cr + gap;
      if (d < m) { const e = (m - d) / 2 / d; a[0] -= dx * e; a[1] -= dy * e; b[0] += dx * e; b[1] += dy * e; }
    }
  }
}

function compose(h) {
  const ang = AXIS[h.tier] * D2R, [cx, cy] = h.P(0, 0);
  // the thumb draws the whole picture at 0.9 scale, and its daughters part without growing: the dividing
  // cell is long, and the small disc keeps it whole
  const sc = h.thumb ? 0.9 : 1;
  const d = { cx, cy, ax: [Math.cos(ang), Math.sin(ang)], rd: h.S(RD * sc), s1: END.s, g1: h.thumb ? 1 : END.g };
  // the daughters, parted and grown (with the spring's overshoot), stay whole inside the frame
  const whole = (s1) => lobesAt({ ...d, s1 }, 1.06).L.every((o) => h.dist(o.x, o.y) >= o.rd * 1.12 + (h.thumb ? 4 : 2));
  while (d.s1 > KEY.s + 0.05 && !whole(d.s1)) d.s1 -= 0.01;

  // context: the body's own cells, a lining of hexagonal cells side to side (an epithelium), anchored on the
  // cancer cell and cut by the plate: tissue that goes on. The cancer cell arose from the cell at the
  // origin and, growing, has pushed the sheet apart round it.
  const key = lobesAt(d, 0).L, a = h.S(0.62 * sc), th = 12, gap = Math.max(3, h.S(0.03));
  const e1 = F.polar(0, 0, a, th), e2 = F.polar(0, 0, a, th + 60), r0 = (a - gap) / 1.89;
  const seeds = level(th + 30);
  const n = Math.ceil(Math.max(h.W, h.H) / a) + 1, cells = [], pos = [];
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
    const q = F.rng(4001 + (i + 40) * 97 + (j + 40) * 13);
    const r = r0 * (0.97 + 0.03 * q()), x = cx + i * e1[0] + j * e2[0] + (q() - 0.5) * 0.04 * a, y = cy + i * e1[1] + j * e2[1] + (q() - 0.5) * 0.04 * a;
    if ((!i && !j) || h.dist(x, y) < -2.6 * r) continue;
    cells.push({ r, cr: r * 0.935, seed: seeds[Math.floor(q() * seeds.length)], home: [x, y] });
    pos.push([x, y]);
  }
  for (let k = 1; k <= 20; k++) relax(cells, pos, key.map((o) => ({ ...o, x: F.lerp(cx, o.x, k / 20), y: F.lerp(cy, o.y, k / 20), rd: o.rd * F.lerp(0.4, 1, k / 20) })), gap, 10);
  relax(cells, pos, key, gap, 120);
  const tissue = cells.map((c, i) => {
    // drawn where it shows (the thumb keeps fewer, larger slivers); the rest still pass on a push
    const shown = h.dist(...pos[i]) >= -(h.thumb ? 0.3 : 0.92) * c.r;
    const grp = shown ? F.g(h.back, { class: 'ch6h-tissue' }) : null;
    if (grp) F.healthyCell(grp, { x: 0, y: 0, r: c.r, sides: 6, seed: c.seed, emph: 'faint' });
    return { ...c, grp, base: pos[i] };
  });

  // the subject: one cancer cell pinched in two, its daughters a shade apart in hue, the second hatched
  const tA = F.tone('cancer'), tB = turned(tA, SHIFT), size = 2 * d.rd;
  const G = F.g(h.main, { class: 'ch6h-cancer' });
  const fillA = F.solid(G, '', tA, { size }), fillB = F.solid(G, '', tB, { size });
  const clipId = F.uid(G, 'hb'), clip = F.el('path', {}, F.el('clipPath', { id: clipId }, G));
  const hatchG = F.g(F.g(G, { 'clip-path': `url(#${clipId})`, class: 'ch6h-hatch' }));
  const sp = Math.max(h.thumb ? 3.4 : 4.5, d.rd * 0.14), ext = d.rd * 1.6;
  let hd = '';
  for (let o = -2 * ext; o <= 2 * ext; o += sp) hd += `M${F.fx(o - ext)},${F.fx(-ext)}L${F.fx(o + ext)},${F.fx(ext)}`;
  F.el('path', { d: hd, fill: 'none', stroke: tB.line, 'stroke-width': Math.max(0.9, d.rd * 0.018), opacity: 0.3 }, hatchG);
  const nuc = [tA, tB].map((t) => {
    const grp = F.g(G), nr = d.rd * 0.46;
    F.solid(grp, F.circleD(0, 0, nr), { lit: t.nuc, sh: t.nucSh }, { size: 2 * nr, line: F.mix(t.line, t.nuc, 0.45), lw: 1 });
    return grp;
  });
  const mem = [tA, tB].map((t) => F.el('path', { fill: 'none', stroke: t.line, 'stroke-width': 1.8, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, G));
  return { ...d, G, fillA, fillB, clip, hatchG, nuc, mem, tissue, gap };
}

function render({ u }, h, d) {
  if (!d.G) return;
  const lo = lobesAt(d, u), [A, B] = lo.L, { arcs, joined } = outline(lo);
  // daughter A's fill runs under B's half while they are joined, so no seam of plate shows between them
  d.fillA.set(F.polyD(joined ? [...arcs[0], ...(near(arcs[0].at(-1), arcs[1][0]) ? arcs[1] : [...arcs[1]].reverse())] : arcs[0], true));
  const bD = F.polyD(arcs[1], true);
  d.fillB.set(bD);
  d.clip.setAttribute('d', bD);
  d.hatchG.setAttribute('transform', `translate(${F.fx(B.x)} ${F.fx(B.y)})`);
  // the nuclei sit toward each daughter's far pole
  [A, B].forEach((o, i) => {
    const sg = i ? 1 : -1, off = o.rd * 0.1;
    d.nuc[i].setAttribute('transform', `translate(${F.fx(o.x + sg * d.ax[0] * off)} ${F.fx(o.y + sg * d.ax[1] * off)})`);
    d.mem[i].setAttribute('d', F.polyD(arcs[i], !joined));
  });
  // the healthy cells round it are shouldered aside, from where they stood in the key picture
  const pos = d.tissue.map((c) => [...c.base]);
  relax(d.tissue, pos, lo.L, d.gap, 14);
  d.tissue.forEach((c, i) => c.grp?.setAttribute('transform', `translate(${F.fx(pos[i][0])} ${F.fx(pos[i][1])})`));
}
const near = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-6;
