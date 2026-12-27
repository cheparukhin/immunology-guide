// ch07-hero (Focus): surveillance and escape in one picture. Two cancer cells of one small cluster,
// alike in everything but their display, on the warm ground of the tissue. One displays MHC class I,
// mostly with its own peptides (grey) and a few neoantigens (a grey peptide with one vermilion bead raised
// from it: one letter of it has changed), and a killer T cell is docked
// on one neoantigen, with the recognition ring round the contact. Its neighbour has lost MHC class I
// altogether (no pins at all: a shuttered window is absent MHC, FIGURE-AUDIT §4 rule 3): the T cell
// beside it, a free receptor turned its way, has nothing to read there. One cell is seen, the other is
// not. Body cells of the tissue stand behind, on the far plane. The still is the whole picture; nothing
// moves on its own.
//
// The T cell's inside says what it is doing: docked, its granules lie between its nucleus and the contact; on
// the move, or standing off, they trail behind the nucleus.
//
// The reader's gesture (focusHero act): move the pointer round the cluster, or tap beside it, and the
// T cell travels over the cluster's surface, docking only on a neoantigen and standing off everywhere
// else, the bare cell included; focus or hover on the Next card sends it over to the bare cell, which
// it passes without docking. Leaving brings it back to its contact. Reduced motion jumps.
// Decorative (aria-hidden): the chapter's subtitle says what it shows.
import * as F from '../focus/index.js';
import { focusHero, refine, lift, unwrap, HERO } from '../focus/hero.js';

const D2R = Math.PI / 180;
const NEAR = 0.16;                  // su, along the path: how near a neoantigen's contact the T cell docks on it
// the dock, in su: drawn large, so that the fit reads without a sign (FIGURE-AUDIT §6, Signs): an MHC
// pin's stalk and its peptide; the T cell's receptor cup is 1.25 × the peptide
const DOCK = { len: 0.068, r: 0.039 };
const ROOT = 3.4;                   // px of a receptor's stalk under the T cell's contour
const STEP = 8;                     // deg the T cell turns before its receptors are drawn afresh, lit from the upper left
// OKLab L: the cancer cells' step above a subject's tone: enough to keep the T cell the picture's dark, and still well off the ground
const PLATFORM = 0.025;
// Per tier (su from the scene origin; angles in screen degrees, 0 east, 90 south):
//   k      the cells' scale, × HERO.R. The thumb draws them smaller (the dock keeps its size), so that
//          both cancer cells and the T cell are whole in it.
//   kt     the T cell's scale, when not k: a little larger, so that it holds its own beside the cluster
//   km     the pins' scale, when not 1
//   vis    the cancer cell that displays MHC class I: centre, seed, nucleus offset (× its radius)
//   hid    the one that has lost it, drawn alike
//   pins   MHC class I round the displaying cell: [deg from its centre, tilt off its membrane's normal, its stalk's
//          length × DOCK.len], unevenly spaced, no two standing alike; none where it presses on its neighbour,
//          none where the plate would cut it. One that holds a neoantigen stands straight: the T cell docks on it
//   hot    which of them hold a neoantigen, a few of the cell's MHC class I: the first is the contact
//          in the key picture, on the displaying cell's free top, so that the T cell plainly reads it
//   tcr    the T cell's other receptors, three at most, at three quarters of the docked one's size
//          (deg from it): the first held out to the bare cell's nearest surface
//   pass   where the Next card (or keyboard focus) sends the T cell: deg from the bare cell's centre
//   round  how far clockwise from its rest the T cell goes (deg from the cluster's middle), if not all the way: short of
//          the far cells
//   far    body cells of the tissue on the far plane: [angle, share of the way to the edge (h.rim), seed]
//   focus  the point the frame centres on
const TIERS = {
  lens: {
    k: 1, kt: 1.12,
    vis: { at: [-0.38, 0.06], seed: 36, nuc: [-0.2, 0.16] },
    hid: { at: [0.37, 0.16], seed: 20, nuc: [0.2, 0.12] },
    pins: [[-94], [-46], [-141, -8, 1.12], [178, 7, 0.88], [146, -6, 1.06], [97, 9, 0.94]],
    hot: [-94, -46],
    tcr: [-54, 84, 178],
    pass: -78,
    far: [[-56, 1.11, 33], [60, 0.96, 35], [130, 1.1, 31]],
    focus: [-0.06, -0.2],
  },
  band: {
    k: 0.8, kt: 0.96, km: 1.05,
    vis: { at: [-0.32, 0.04], seed: 36, nuc: [-0.2, 0.16] },
    hid: { at: [0.32, 0.06], seed: 20, nuc: [0.2, 0.12] },
    pins: [[-94], [-48, 8, 1.08], [-145, -7, 0.92], [178], [143, 8, 1.06]],
    hot: [-94, 178],
    tcr: [-54, 84, 178],
    pass: -78, round: 90,
    far: [[180, 1.02, 31], [-14, 1.06, 33], [16, 1.08, 35]],
    focus: [-0.04, -0.248],
  },
  thumb: {
    k: 0.68, kt: 0.86, km: 1.2,
    vis: { at: [-0.275, 0.14], seed: 36, nuc: [-0.2, 0.16] },
    hid: { at: [0.265, 0.22], seed: 20, nuc: [0.2, 0.12] },
    pins: [[-100], [-150, -6, 1.06], [170, 8, 0.9]],
    hot: [-100],
    tcr: [-56, 90],
    pass: -82,
    far: [],
    focus: [-0.06, -0.05],
  },
};

export default async function mount(fig, ctx) {
  // th: where round the cluster it is; way: which way round it is going (1: clockwise), so which side its granules trail on
  const springs = { th: new F.Spring(-90 * D2R, 0.9, 0.88), way: new F.Spring(1, 1.6, 1) };
  const going = (th) => { const t = unwrap(springs.th.x, th), d = t - springs.th.x; return { way: Math.abs(d) > 0.04 ? Math.sign(d) : springs.way.t, th: t }; };
  let restTh = -90 * D2R;
  await focusHero(ctx, {
    seed: 7,
    ground: 'warm',
    focus: { lens: TIERS.lens.focus, band: TIERS.band.focus, thumb: TIERS.thumb.focus },
    compose(h) {
      // the contact moves with the frame: a T cell at rest stays on it
      const d = compose(h), atRest = Math.abs(angDiff(springs.th.t / D2R, restTh / D2R)) < 0.01;
      restTh = d.restDeg * D2R;
      if (atRest) springs.th.snap(unwrap(springs.th.x, restTh));
      return d;
    },
    act: {
      springs,
      rest: () => going(restTh),
      target(p, h, d) {
        if (!d.path) return {};
        // the T cell follows the pointer round the cluster (with no pointer, it goes to the bare cell)
        let a = p ? Math.atan2(p[1] - d.C[1], p[0] - d.C[0]) / D2R : d.passDeg;
        // and stays whole on the plate, and clear of the far cells: from a point past that, back toward its rest
        const dev = angDiff(a, d.restDeg), sgn = Math.sign(dev) || 1;
        let k = Math.min(Math.abs(dev), sgn > 0 ? d.round : 180);
        while (k > 0 && !whole(h, d, d.restDeg + sgn * k)) k -= 1;
        a = d.restDeg + sgn * Math.max(0, k);
        // near a neoantigen it docks on it, never left half-docked; elsewhere it stands off
        a = d.hot.find((c) => c.ok && arc(d, c, a) < h.S(NEAR))?.th ?? a;
        return going(a * D2R);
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

/** a cancer cell of the cluster: one fine contour, its nucleus at `nuc` (× r) from the centre, off it; `on`: the cell it is pressed against */
function cancer(p, h, c, r, on = null) {
  const [x, y] = h.P(...c.at);
  const cell = lift(F.cancerCell(p, { x, y, r, seed: c.seed, emph: 'subject', on, gap: 0.8, ...(h.thumb ? { level: 'M' } : {}) }), PLATFORM, 1.1);
  const [nx, ny] = cell.at.nucleus;
  return refine(cell, { lw: HERO.line(r), nucleus: { at: [c.nuc[0] - (nx - x) / cell.r, c.nuc[1] - (ny - y) / cell.r], k: 0.88 } });
}

function compose(h) {
  const T = TIERS[h.tier];
  const rc = h.S(HERO.R.cancer * T.k), rt = h.S(HERO.R.lymphocyte * (T.kt ?? T.k));
  const pinLen = Math.max(4, h.S(DOCK.len * (T.km ?? 1))), pr = Math.max(2.4, h.S(DOCK.r * (T.km ?? 1)));
  const tLen = Math.max(3, rt * 0.32), cup = pr * 1.25;
  // from the membrane to the T cell's edge, docked: the changed bead's crown on the floor of the receptor's notch
  const reach = F.REACH.mut({ len: pinLen, r: pr }).dock + F.REACH.tcr({ len: tLen, cup }).dock - 0.4;
  const stand = pr * 1.4;                                       // the gap it keeps where it finds nothing

  // the cluster: two cancer cells alike, a step lighter than a subject, so that the T cell is the picture's
  // dark; the bare one is pressed against the other
  const pinG = F.g(h.main, { class: 'ch7h-mhc' });              // (behind the cells: a pin's foot goes in under the contour)
  const vis = cancer(h.main, h, T.vis, rc);
  const hid = cancer(h.main, h, T.hid, rc, vis);
  const pins = T.pins.map(([deg, tilt = 0, k = 1]) => {
    const [px, py, nd] = vis.edge(deg, 0.4), hot = T.hot.includes(deg);
    const at = { x: px, y: py, ang: nd + tilt, len: pinLen * k, r: pr }, m = hot ? F.mutPin(pinG, at) : F.mhcPin(pinG, { ...at, role: 'pep' });
    return { deg, hot, nd, foot: [px, py], head: m.head };
  });

  // the T cell's path round the cluster: its centre where it stands off each cell (off the displaying
  // cell's pins, off the bare cell's membrane by the same gap), the outer one seen from the cluster's
  // midpoint, with the notch between the cells rounded
  const C = [(vis.x + hid.x) / 2, (vis.y + hid.y) / 2];
  const offV = reach + rt + stand, offH = tLen + cup + rt + stand * 0.6;
  // (and wide of the pins that hold the cell's own peptides: a cup's width of clear air, so that it never seems about to dock on one)
  const own = pins.filter((p) => !p.hot).map((p) => halo(p.head, rt + tLen + cup * 3));
  const cells = [ring(vis, offV), ring(hid, offH)], path = { ...outline(C, cells), rho: outline(C, [...cells, ...own]).rho };   // (it faces the cells, not the pins)

  // the contacts: where the T cell's centre sits docked on each neoantigen; the first is the rest
  const hot = T.hot.map((deg) => pins.find((p) => p.deg === deg)).map((p) => {
    const D = [p.foot[0] + Math.cos(p.nd * D2R) * (reach + rt), p.foot[1] + Math.sin(p.nd * D2R) * (reach + rt)];
    return { ...p, D, th: Math.atan2(D[1] - C[1], D[0] - C[0]) / D2R };
  });
  const restDeg = hot[0].th;
  const pp = hid.edge(T.pass, offH);
  const passDeg = Math.atan2(pp[1] - C[1], pp[0] - C[0]) / D2R;

  // the killer T cell: its receptors turn with it, its body stays and only its inside turns the way it goes; render()
  // draws both, so that the light is upper left on them wherever it is. The docked receptor faces the cell it reads,
  // the others are three quarters its size; their stalks go in under the contour.
  const tG = F.g(h.main, { class: 'ch7h-t' }), tcrG = F.g(tG), bodyG = F.g(tG), nd0 = hot[0].nd;
  const receptors = (turn) => {
    tcrG.replaceChildren();
    for (const o of [0, ...T.tcr]) {
      const a = nd0 + turn + 180 + o, [px, py] = F.polar(0, 0, rt - 0.6 - ROOT, a);
      F.tcrPin(tcrG, { x: px, y: py, ang: a, len: (o ? tLen * 0.8 : tLen) + ROOT, cup: o ? cup * 0.74 : cup });
    }
  };

  // recognition at the contact, in the killer's line colour: the ring alone (no "+" chip in a picture
  // without text)
  const rec = F.recognition(h.front, { x: 0, y: 0, r: cup * 2.1, line: 'cd8', lw: Math.max(1.3, rt * 0.045), chip: false });

  // the far plane: body cells of the tissue round the cluster, cut by the plate (tissue that goes on);
  // focusHero prints them in the ground's colour. Each carries a few MHC class I pins with their own
  // peptides, as every healthy nucleated cell does, on the side that faces the cluster and clear of
  // the plate's edge and of the subject (the T cell wherever its travel takes it, the cluster's cells and their pins): a cell with no pins
  // in this picture is one that has lost them.
  const d = { C, path, rt, restDeg, out: tLen * 0.8 + cup, round: T.round ?? 180 };
  const travel = [...hot.map((c) => c.D), ...Array.from({ length: 90 }, (_, i) => i * 4).filter((t) => whole(h, d, t) && angDiff(t, restDeg) <= d.round).map((t) => pathAt(d, t))];
  const near = (x, y) => travel.some(([tx, ty]) => Math.hypot(x - tx, y - ty) < rt + d.out + pr * 2)
    || [vis, hid].some((c) => Math.hypot(x - c.x, y - c.y) < c.r * 1.08 + pr * 2) || pins.some((p) => Math.hypot(x - p.head[0], y - p.head[1]) < pr * 7);
  const rb = h.S(HERO.R.body * 0.92), farAt = T.far.map(([deg, k]) => h.rim(deg, k)), tips = [];
  for (const [i, [, , seed]] of T.far.entries()) {
    const [x, y] = farAt[i], farPins = F.g(h.far);
    const cell = refine(F.healthyCell(h.far, { x, y, r: rb, sides: 12, seed }), { lw: HERO.line(rb), nucleus: { at: [0.12, -0.1], k: 0.9 } });
    const inward = Math.atan2(h.cy - y, h.cx - x) / D2R;
    let n = 0, last = [];
    for (const o of [9, -28, 24, 36, 47, -63, 84, -98, 118, -131]) {
      const [px, py, nd] = cell.edge(inward + o, 0.4);
      const [tx, ty] = F.polar(px, py, pinLen * 0.85 + pr * 1.7, nd);
      if (n === 3 || h.dist(tx, ty) < pr * 2 || near(tx, ty) || last.some((q) => Math.abs(q - o) < 30)
        || farAt.some(([fx0, fy0], j) => j !== i && Math.hypot(tx - fx0, ty - fy0) < rb * 1.1)
        || tips.some(([qx, qy]) => Math.hypot(tx - qx, ty - qy) < pr * 5)) continue;
      F.mhcPin(farPins, { x: px, y: py, ang: nd + (n % 2 ? 7 : -6), len: pinLen * 0.85, r: pr * 0.85, role: 'pep' });
      n += 1; last.push(o); tips.push([tx, ty]);
    }
  }

  Object.assign(d, { hot, nd0, passDeg, tG, bodyG, tcrG, receptors, rec, granules: !h.thumb });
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

/** a circle of radius r round a point, as ring() gives a cell's */
const halo = ([x, y], r) => Array.from({ length: 90 }, (_, i) => { const c = Math.cos(i * 4 * D2R), s = Math.sin(i * 4 * D2R); return [x + c * r, y + s * r, c, s]; });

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
// whole: the T cell and the receptor it turns outward (0.8 of the docked one's stalk, its cup
// three quarters of the docked one's) stay a few px inside the frame
const whole = (h, d, deg) => { const [x, y] = pathAt(d, deg); return h.dist(x, y) >= d.rt + d.out + 3; };

function render({ th, way }, h, d) {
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
  // its receptors, drawn afresh for every few degrees it has turned, and turned by the rest
  const turn = Math.round((nd - d.nd0) / STEP) * STEP;
  if (turn !== d.tcrG.turn) { d.tcrG.turn = turn; d.receptors(turn); }
  d.tcrG.setAttribute('transform', `rotate(${fx(nd - d.nd0 - turn)})`);
  // its granules: at the contact while it is docked, else trailing on the side it comes from (the kit keeps each
  // drawing's geometry, so the cell is drawn again only when its inside has turned by a step)
  const hof = Math.round((nd + 180 + 90 * way * (1 - lean)) / 6) * 6;
  if (hof !== d.bodyG.hof) {
    d.bodyG.hof = hof;
    d.bodyG.replaceChildren();
    F.killerT(d.bodyG, { x: 0, y: 0, r: d.rt, seed: 2, level: 'M', granules: d.granules, hof: ((hof % 360) + 360) % 360, lw: HERO.line(d.rt) });
  }
  // the ring sits on that neoantigen's head, and shows only while the T cell is docked on it
  const on = F.smooth(Math.max(0, (lean - 0.6) / 0.4));
  d.rec.grp.setAttribute('transform', `translate(${fx(c.head[0])} ${fx(c.head[1])})`);
  F.setAlpha(d.rec.grp, on);
}
