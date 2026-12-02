// ch07-hero (Focus): surveillance and escape in one picture. A small cluster of two cancer cells in
// tissue. One displays MHC class I, mostly with its own peptides (umber) and a few neoantigens
// (vermilion), and a killer T cell is docked on one neoantigen, with the recognition ring and the
// activating "+" at the contact. Its neighbour has lost MHC class I altogether (no pins at all: a
// shuttered window is absent MHC, FIGURE-AUDIT §4 rule 3), so the T cell beside it has nothing to read:
// that cell is the one that escapes, and the subject (deep); the cell being read is context (pale), its
// neoantigens at full strength. The still is the whole picture; nothing moves on its own.
//
// The reader's gesture (focusHero act): move the pointer round the cluster, or tap beside it, and the
// T cell travels over the cluster's surface, docking only on a neoantigen and standing off everywhere
// else, the hidden cell included; focus or hover on the Next card sends it over to the hidden cell,
// which it passes without docking. Leaving brings it back to its contact. Reduced motion jumps.
// Decorative (aria-hidden): the chapter's subtitle says what it shows.
import * as F from '../focus/index.js';
import { focusHero, scatter, unwrap, HERO } from '../focus/hero.js';

const D2R = Math.PI / 180;
const SEP = 0.86;                       // su: centre to centre of the two cancer cells
const VIS = [-SEP / 2, 0.2];            // su: the cell that displays MHC class I
const HID = [SEP / 2, 0.2];             // su: the cell that has lost it
// MHC class I round the displaying cell (deg from its centre; none where it presses on its
// neighbour); three of the nine hold a neoantigen. The first is the contact in the key picture; the
// second is in the T cell's reach in the lens.
const PINS = [-50, -90, -122, -154, 174, 142, 110, 78, 46];
const HOT = [-50, -90, 142];
const PASS = -62;                       // deg from the hidden cell's centre: where the Next card sends the T cell
const NEAR = 0.16;                      // su, along the path: how near a neoantigen's contact the T cell docks on it

export default async function mount(fig, ctx) {
  const springs = { th: new F.Spring(-90 * D2R, 0.9, 0.88) };
  let restTh = -90 * D2R;
  await focusHero(ctx, {
    seed: 7,
    // centre on the cluster and the T cell above it (the band takes x only); the thumb on the hidden
    // cell and its T cell, which is all a small disc holds whole
    focus: { lens: [0, 0.06], band: [0, 0], thumb: [0.28, -0.01] },
    compose(h) {
      // the contact moves with the frame: a T cell at rest stays on it
      const d = compose(h), atRest = Math.abs(angDiff(springs.th.t / D2R, restTh / D2R)) < 0.01;
      restTh = d.restDeg * D2R;
      if (atRest) springs.th.snap(unwrap(springs.th.x, restTh));
      return d;
    },
    act: {
      springs,
      rest: () => ({ th: unwrap(springs.th.x, restTh) }),
      target(p, h, d) {
        if (!d.path) return {};
        // the T cell follows the pointer round the cluster (with no pointer, it goes to the hidden cell)
        let a = p ? Math.atan2(p[1] - d.C[1], p[0] - d.C[0]) / D2R : d.passDeg;
        // and stays whole on the plate: from a point where it would be cut, back toward its rest
        const dev = angDiff(a, d.restDeg), sgn = Math.sign(dev) || 1;
        let k = Math.abs(dev);
        while (k > 0 && !whole(h, d, d.restDeg + sgn * k)) k -= 1;
        a = d.restDeg + sgn * Math.max(0, k);
        // near a neoantigen it docks on it, never left half-docked; elsewhere it stands off
        a = d.hot.find((c) => c.ok && arc(d, c, a) < h.S(NEAR))?.th ?? a;
        return { th: unwrap(springs.th.x, a * D2R) };
      },
      render,
    },
  });
  return {};
}

const angDiff = (a, b) => ((((a - b) % 360) + 540) % 360) - 180;
/** the distance along the T cell's path from path angle deg to contact c */
const arc = (d, c, deg) => Math.abs(angDiff(deg, c.th)) * D2R * Math.hypot(c.D[0] - d.C[0], c.D[1] - d.C[1]);
const fx = (v) => Math.round(v * 100) / 100;

function compose(h) {
  const rc = h.S(HERO.R.cancer), rt = h.S(HERO.R.lymphocyte);
  const pinLen = Math.max(3.5, rc * 0.18), pr = Math.max(2, rc * 0.1);
  const tLen = Math.max(3, rt * 0.26), cup = pr * 1.25;
  const reach = pinLen + pr - 0.6 + tLen + cup * 0.55;          // from the membrane to the T cell's edge, docked
  const stand = pr * 1.4;                                       // the gap it keeps where it finds nothing
  const [vx, vy] = h.P(...VIS), [hx, hy] = h.P(...HID);

  // context: body cells of the surrounding tissue, faint and cut by the plate (tissue that goes on).
  // They keep clear of the cluster and of the T cell's place at rest; the gesture may pass over them.
  const restU = F.polar(VIS[0], VIS[1], HERO.R.cancer + (reach + rt) / h.su, PINS[0]);
  const keepOut = [[...VIS, HERO.R.cancer + 0.2], [...HID, HERO.R.cancer + 0.08], [...restU, (rt + tLen + cup) / h.su + 0.06]];
  const n = h.thumb ? 2 : h.band ? 6 : 7;
  for (const [i, c] of scatter(h, { n, r: h.thumb ? [0.22, 0.26] : [0.24, 0.3], keepOut, seed: 7, cut: 0.6 }).entries()) {
    const cell = F.healthyCell(h.back, { x: c.x, y: c.y, r: c.r, sides: 5 + (i % 3), seed: 21 + i, emph: 'faint', mhc: h.thumb ? 0 : 5 });
    cell.pins?.setAttribute('opacity', String(F.EMPH.context));
  }

  // the cluster: the cell that has lost MHC class I (bare) and the one that displays it
  const hid = F.cancerCell(h.main, { x: hx, y: hy, r: rc, seed: 11, emph: 'subject' });
  const vis = F.cancerCell(h.main, { x: vx, y: vy, r: rc, seed: 9, emph: 'context' });
  const pinG = F.g(h.main, { class: 'ch7h-mhc' });
  const pins = PINS.map((deg) => {
    const [px, py, nd] = vis.edge(deg, 0.4);
    const hot = HOT.includes(deg);
    const m = F.mhcPin(pinG, { x: px, y: py, ang: nd, len: pinLen, r: pr, role: hot ? 'hot' : 'pep' });
    if (!hot) m.grp.setAttribute('opacity', String(F.EMPH.context));
    return { deg, hot, nd, foot: [px, py], head: m.head };
  });

  // the T cell's path round the cluster: its centre where it stands off each cell (off the displaying
  // cell's pins, off the bare cell's membrane by the same gap), the outer one seen from the cluster's
  // midpoint, with the notch between the cells rounded
  const C = [(vx + hx) / 2, (vy + hy) / 2];
  const offV = reach + rt + stand, offH = tLen + cup * 0.55 + rt + stand;
  const path = outline(C, [ring(vis, offV), ring(hid, offH)]);

  // the contacts: where the T cell's centre sits docked on each neoantigen
  const hot = pins.filter((p) => p.hot).map((p) => {
    const D = [p.foot[0] + Math.cos(p.nd * D2R) * (reach + rt), p.foot[1] + Math.sin(p.nd * D2R) * (reach + rt)];
    return { ...p, D, th: Math.atan2(D[1] - C[1], D[0] - C[0]) / D2R };
  });
  const restDeg = hot[0].th;
  const pp = hid.edge(PASS, offH);
  const passDeg = Math.atan2(pp[1] - C[1], pp[0] - C[0]) / D2R;

  // the killer T cell: its body never turns (the light stays upper left); only its receptors do
  const tG = F.g(h.main, { class: 'ch7h-t' });
  F.killerT(tG, { x: 0, y: 0, r: rt, seed: 2 });
  const tcrG = F.g(tG);
  for (let k = 0; k < 5; k++) {
    const a = 180 + (k * 360) / 5;                      // pin 0 faces the cell it reads (west in tcrG)
    const [px, py] = F.polar(0, 0, rt - 0.6, a);
    F.tcrPin(tcrG, { x: px, y: py, ang: a, len: tLen, cup });
  }

  // recognition at the contact, in the killer's line colour, with the activating "+" (none in a thumb)
  const rec = F.recognition(h.front, { x: 0, y: 0, r: cup * 1.75, line: 'cd8', lw: Math.max(1.4, rt * 0.05), chip: !h.thumb, chipR: Math.max(6, rt * 0.2) });
  const d = { C, path, hot, restDeg, passDeg, tG, tcrG, rec, rt, tcr: tLen + cup };
  for (const c of hot) c.ok = whole(h, d, c.th);
  return d;
}

/** a cell's outline pushed out by `off` along its normals: [[x, y, nx, ny], ...] */
function ring(cell, off) {
  return Array.from({ length: 180 }, (_, i) => {
    const [x, y, nd] = cell.edge(i * 2, off);
    return [x, y, Math.cos(nd * D2R), Math.sin(nd * D2R)];
  });
}

/** the outermost crossing of each ray from C (1° apart) with the rings, smoothed over ±6°:
 *  { rho[360], nx[360], ny[360] } */
function outline(C, rings) {
  const rho = new Float64Array(360), nx = new Float64Array(360), ny = new Float64Array(360);
  for (let t = 0; t < 360; t++) {
    const ux = Math.cos(t * D2R), uy = Math.sin(t * D2R);
    let best = 0, bn = [ux, uy];
    for (const rg of rings) {
      for (let i = 0; i < rg.length; i++) {
        const a = rg[i], b = rg[(i + 1) % rg.length];
        const dx = b[0] - a[0], dy = b[1] - a[1], den = ux * dy - uy * dx;
        if (Math.abs(den) < 1e-9) continue;
        const wx = a[0] - C[0], wy = a[1] - C[1];
        const s = (wx * uy - wy * ux) / den, r = (wx * dy - wy * dx) / den;
        if (s < 0 || s > 1 || r <= best) continue;
        best = r; bn = [a[2] + (b[2] - a[2]) * s, a[3] + (b[3] - a[3]) * s];
      }
    }
    rho[t] = best; nx[t] = bn[0]; ny[t] = bn[1];
  }
  const W = 6, out = { rho: new Float64Array(360), nx: new Float64Array(360), ny: new Float64Array(360) };
  for (let t = 0; t < 360; t++) {
    let r = 0, x = 0, y = 0;
    for (let k = -W; k <= W; k++) { const j = (t + k + 360) % 360; r += rho[j]; x += nx[j]; y += ny[j]; }
    out.rho[t] = r / (2 * W + 1); out.nx[t] = x; out.ny[t] = y;
  }
  return out;
}

/** the T cell's centre and the direction it faces (deg, outward from the cell it reads) at path angle deg */
function pathAt(d, deg) {
  const t = ((deg % 360) + 360) % 360, i = Math.floor(t), f = t - i, j = (i + 1) % 360;
  const r = d.path.rho[i] * (1 - f) + d.path.rho[j] * f;
  const nx = d.path.nx[i] * (1 - f) + d.path.nx[j] * f, ny = d.path.ny[i] * (1 - f) + d.path.ny[j] * f;
  return [d.C[0] + Math.cos(deg * D2R) * r, d.C[1] + Math.sin(deg * D2R) * r, Math.atan2(ny, nx) / D2R];
}
const whole = (h, d, deg) => { const [x, y] = pathAt(d, deg); return h.dist(x, y) >= d.rt + d.tcr * 0.7; };

function render({ th }, h, d) {
  if (!d.path) return;
  const deg = th / D2R;
  const [px, py, pn] = pathAt(d, deg);
  // the nearest neoantigen contact along the path; the T cell leans in onto it as it comes near, and
  // docks there
  const c = d.hot.reduce((a, b) => (arc(d, a, deg) <= arc(d, b, deg) ? a : b));
  const lean = F.smooth(Math.max(0, 1 - arc(d, c, deg) / h.S(NEAR)));
  const x = px + (c.D[0] - px) * lean, y = py + (c.D[1] - py) * lean;
  const nd = pn + angDiff(c.nd, pn) * lean;
  d.tG.setAttribute('transform', `translate(${fx(x)} ${fx(y)})`);
  d.tcrG.setAttribute('transform', `rotate(${fx(nd)})`);
  // the ring sits on that neoantigen's head, and shows only while the T cell is docked on it
  const on = F.smooth(Math.max(0, (lean - 0.6) / 0.4));
  d.rec.grp.setAttribute('transform', `translate(${fx(c.head[0])} ${fx(c.head[1])})`);
  F.setAlpha(d.rec.grp, on);
  if (d.rec.chip) {
    // the "+" beside the ring along the membrane, on the side nearer the top of the plate
    const hnx = Math.cos(c.nd * D2R), hny = Math.sin(c.nd * D2R);
    let tx = -hny, ty = hnx;
    if (ty > 0) { tx = -tx; ty = -ty; }
    d.rec.place(Math.atan2(ty, tx) / D2R);
  }
}
