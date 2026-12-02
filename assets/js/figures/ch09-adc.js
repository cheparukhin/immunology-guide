// ch09-adc · Figure "Anatomy of an antibody–drug conjugate", on the Focus kit (assets/js/focus/).
//
// Steps 1–4 are one fixed cut-away: the cancer cell as a pale plum dome under the cream plate, the
// drug's route drawn down through it. Nothing pans or zooms; a small whole cell, top left, is the same
// cell from outside, and it is what dies.
//   1 bind     the ADC (trastuzumab deruxtecan) caps one HER2 head with one arm tip, Fc away; its eight
//              payload hexagons ring the hinge on short cleavable linkers, still tied on
//   2 swallow  HER2 and the ADC sink as one rigid group into an endosome, a closed ring of the cell's
//              own bilayer; on wide stages the membrane folds in elsewhere round an idle HER2 (the
//              cell does this all the time); a lysosome waits
//   3 release  the lysosome merges in; proteases cut the eight linkers; the antibody pales; eight
//              hexagons lie loose, two already in the cytoplasm
//   4 kill     the hexagons reach the nucleus, now deep: its DNA is broken at three gaps, a hexagon
//              wedged in a topoisomerase I clamp at each; the small cell turns apoptotic
//   5 patch    seven cells: three HER2-rich, two HER2-low, one HER2-0 among the rich ones, one HER2-0
//              two cell-widths away. Living cells are deep, dead ones pale and shrunken, pins kept.
//              T-DXd: bare hexagons in every cluster cell, thinning out short of the far cell, and a
//              loupe at a membrane shows them crossing; one cell lives. T-DM1: each hexagon keeps a
//              stub of linker and the antibody's lysine (an ochre bead), stays in the cell that took
//              it in; only the rich cells die; four live.
// Captions are the draft's steps (content/drafts/09-antibodies.md), through the site stepper. The Drug
// switch and Play appear at step 5 and rebuild the same seven places. Hover, tap or keyboard names any
// part (F.namer). Nothing moves on its own; reduced motion lands on end states.
//
// Parts the kit lacks are drawn below with its grammar, as separate functions for kit curation
// (kit requests): conjugate (an ADC with T-DXd's eight payloads in a collar at the hinge on cleavable
// linkers, or T-DM1's four scattered on plain ones; the kit's adc() stops at six), warhead (a free
// payload hexagon, bare or with T-DM1's stub and lysine), protease, clamp (topoisomerase I on DNA),
// thread (the kit's DNA ribbon along a curve), her2 (antigen() stood along a curved membrane's normal),
// and bilayer + omega, copied unchanged from ch05-kill.js (a membrane along a path; a membrane folded
// round a pocket).
import * as F from '../focus/index.js';

const ID = 'ch09-adc';
const { INK, ROLE } = F;
const D2R = Math.PI / 180;
const fx = F.fx;

// ------------------------------------------------------------------ layouts (1 unit = 1 px)
const LAYOUTS = { desktop: { w: 1152, h: 680 }, tablet: { w: 600, h: 640 }, compact: { w: 328, h: 700 } };

// steps 1–4: the cut-away. C, R: the dome (the cell's membrane, centre line); sA: HER2's px per nm;
// s: the ADC's; alpha: half the angle between its arms; her2: idle HER2 (deg from the top); bind: where
// the ADC binds; pit: the second pair's pocket (wide stages); endo/lyso0/nuc: [x, y, r]; phi: where
// HER2's foot sits on the endosome (screen deg from its centre); cell: the small whole cell.
const ROUTE = {
  desktop: {
    C: [576, 940], R: 684, sA: 8, s: 15, alpha: 48, span: 62, her2: [-37, -27, 22.5, 31, 39], bind: -12,
    pit: { a: 13.5, neck: 30, rf: 15 },
    endo: [424, 482], comp: 14, phi: 100, lyso0: [600, 612, 36], nuc: [950, 530, 112], cell: [88, 96, 44], dnaW: 8,
    loose: [[-0.56, -0.5], [0.12, -0.72], [0.66, -0.36], [-0.72, 0.12], [-0.44, 0.6], [0.36, 0.64]], out: [[1.26, 0.06], [1.5, 0.4]],
    way: [[0.34, -0.06], [0.56, 0.12], [0.76, -0.04]], inNuc: [[-0.18, -0.16], [0.5, 0.36]],
  },
  tablet: {
    C: [300, 700], R: 440, sA: 6.8, s: 10.5, alpha: 48, span: 64, her2: [-42, -30, 24, 35], bind: -8, pit: null,
    endo: [196, 416], comp: 13, phi: 100, lyso0: [334, 540, 28], nuc: [470, 506, 94], cell: [52, 62, 30], dnaW: 7,
    loose: [[-0.56, -0.5], [0.12, -0.72], [0.66, -0.36], [-0.72, 0.12], [-0.44, 0.6], [0.36, 0.64]], out: [[1.2, 0.1], [1.36, 0.46]],
    way: [[0.36, 0.0], [0.58, 0.16], [0.76, 0.02]], inNuc: [[-0.2, -0.2], [0.46, 0.4]],
  },
  compact: {
    C: [164, 654], R: 460, sA: 5.8, s: 9.6, alpha: 48, span: 40, her2: [-15.5], bind: 6, pit: null,
    endo: [124, 336], comp: 12, phi: 100, lyso0: [272, 350, 24], nuc: [222, 582, 92], cell: [34, 64, 22], dnaW: 6,
    loose: [[-0.56, -0.5], [0.12, -0.72], [0.66, -0.36], [-0.72, 0.12], [-0.62, 0.44], [0.36, 0.64]], out: [[1.06, 0.78], [0.6, 1.3]],
    way: [[0.22, -0.02], [0.42, 0.04], [0.62, -0.03]], inNuc: [[-0.36, -0.12], [0.34, 0.02]],
  },
};

// step 5: the patch. r: a cell's radius; cells: [x, y, kind] (rich, low, zero, far); icon: the drug's
// key (its hinge) and s; name: [x, y]; loupe: [x, y, r]; src: [x, y, r] on the near HER2-0 cell's border
// the cluster: a middle HER2-rich cell, two more rich to its left above and below, two HER2-low to its
// right, the HER2-0 cell on the left among the rich ones; d: centre to centre
const cluster = ([cx, cy], d) => [[cx, cy, 'rich'], [cx - d / 2, cy - d * 0.866, 'rich'], [cx - d / 2, cy + d * 0.866, 'rich'],
  [cx + d / 2, cy - d * 0.866, 'low'], [cx + d / 2, cy + d * 0.866, 'low'], [cx - d, cy, 'zero']];
function patchGeo(o) {
  const cells = [...cluster(o.c, 2 * o.r + 8), [...o.far, 'far']];
  const [z, bl] = [cells[5], cells[2]];
  return { ...o, cells, src: [(z[0] + bl[0]) / 2, (z[1] + bl[1]) / 2, o.r * 0.24] };
}
const PATCH = {
  desktop: patchGeo({ r: 62, hex: 7, pin: 6, mid: 0, c: [632, 352], far: [1072, 418], icon: [92, 104, 9.2], name: [168, 96], line: [40, 278], loupe: [178, 476, 124], lpS: 8.4, lpGap: 40 }),
  tablet: patchGeo({ r: 44, hex: 5.8, pin: 4.8, mid: 0, c: [374, 272], far: [548, 580], icon: [58, 74, 7.4], name: [114, 66], line: [232, 520], loupe: [124, 512, 90], lpS: 6.6, lpGap: 30 }),
  compact: patchGeo({ r: 37, hex: 5.2, pin: 4.4, mid: 0, c: [234, 250], far: [276, 541], icon: [38, 62, 5.6], name: [82, 52], line: [16, 604], loupe: [122, 476, 94], lpS: 6.2, lpGap: 28 }),
};

// ------------------------------------------------------------------ words
const NOTE_MASS = 'A payload molecule is a few hundred times lighter than the antibody.';
const NOTE_5 = 'Not shown: payload that leaks into the blood or is taken up by healthy organs, the main source of side effects such as lung inflammation.';
const DRUGS = {
  tdxd: { name: 'T-DXd', gloss: ['≈8 payloads, each on a', 'linker that can be cut'], line: 'Freed payload crosses membranes', lineG: [], aria: 'Trastuzumab deruxtecan',
    lineN: { tablet: ['Freed payload', ['crosses membranes']], compact: ['Freed payload', ['crosses membranes']] } },
  tdm1: { name: 'T-DM1', gloss: ['≈3.5 payloads on average,', 'on linkers that cannot be cut'], line: 'Freed payload cannot cross', lineG: ['it keeps the linker and one amino', 'acid, which is charged'], aria: 'Trastuzumab emtansine',
    lineN: { tablet: ['Freed payload cannot cross', ['it keeps the linker and one', 'amino acid, which is charged']], compact: ['Freed payload', ['cannot cross: it keeps', 'the linker and one amino', 'acid, which is charged']] } },
};
// outcome words per cell kind and drug
const OUTCOME = {
  tdxd: { rich: ['Much HER2', 'dies'], low: ['A little HER2', 'dies'], zero: ['No HER2', 'dies all the same'], far: ['No HER2', 'out of reach: survives'] },
  tdm1: { rich: ['Much HER2', 'dies'], low: ['A little HER2', 'survives: too little drug gets in'], zero: ['No HER2', 'no drug gets in: survives'], far: ['No HER2', 'survives'] },
};
const DEAD_OP = 0.5;   // a dead cell's body, so its condensed nucleus never reads as payload
const dies = (drug, kind) => kind === 'rich' || (drug === 'tdxd' && kind !== 'far');

/** a cancer cell dying by apoptosis that holds on the cream: the kit's apoptotic cell at DEAD_OP (its
 *  condensed nucleus stays grey, never read as payload) laid on an opaque pale-plum body, with a firm
 *  outline between the two, so the blebs read as pale bubbles on the edge. Kit request: an apoptotic
 *  cell that holds on a light ground. */
function deadCell(p, o) {
  const base = F.g(p);
  const cc = F.cancerCell(F.g(p, { opacity: DEAD_OP }), { ...o, state: 'apoptotic' });
  // three of the kit's five blebs, spread round the rim (its children: body, three chromatin pieces,
  // five blebs): enough to read as blebbing, few enough to keep a cluster calm. Kit request: a bleb count.
  const kids = [...cc.grp.children];
  if (kids.length === 9) [kids[5], kids[7]].forEach((k) => k.remove());
  const d = F.polyD(Array.from({ length: 120 }, (_, i) => cc.edge(i * 3, 0).slice(0, 2)), true);
  F.el('path', { d, fill: F.tone('cancer', 'context').lit }, base);
  F.el('path', { d, fill: 'none', stroke: F.tone('cancer', 'subject').line, 'stroke-width': 1.8, 'stroke-linejoin': 'round' }, base);
  return cc;
}

// ================================================================== parts the kit lacks
/** a bilayer along any centreline (pts: a dense polyline), in the kit membrane's grammar: a core band,
 *  a row of heads on each face and their tails. Kit request: membrane() along a path.
 *  Copied unchanged from ch05-kill.js. */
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
 *  the granule open to the cleft. → { pts, neck: half the opening between the two walls' centres }
 *  Copied unchanged from ch05-kill.js. */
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

const vec = (a) => [Math.sin(a * D2R), -Math.cos(a * D2R)];   // compass degrees → unit vector
const hexD = (x, y, r) => F.polyD(Array.from({ length: 6 }, (_, i) => F.polar(x, y, r, i * 60)), true);

/** one payload molecule: the kit's warhead hexagon. stub (screen deg): T-DM1's released form, which keeps
 *  its linker and the antibody's lysine (an ochre bead in the drug's sand, ink outline). halo: a paper
 *  ring that keeps it legible on a deep ground. Kit request. */
function warhead(p, x, y, r, { stub = null, halo = false } = {}) {
  const grp = F.g(p, { class: 'fk-payload' });
  if (halo) F.el('path', { d: hexD(x, y, r), fill: INK.paper, stroke: INK.paper, 'stroke-width': Math.max(3, r * 0.55), 'stroke-linejoin': 'round' }, grp);
  if (stub != null) {
    const L = r * 1.35, [ax, ay] = F.polar(x, y, r * 0.8, stub), [bx, by] = F.polar(x, y, r + L, stub), br = Math.max(2.2, r * 0.42);
    F.el('line', { x1: ax, y1: ay, x2: bx, y2: by, stroke: ROLE.linker.line, 'stroke-width': Math.max(1.5, r * 0.3), 'stroke-linecap': 'round' }, grp);
    F.solid(grp, F.circleD(bx, by, br), 'drug', { size: 2 * br, line: true, lw: 1 });
  }
  F.solid(grp, hexD(x, y, r), 'warhead', { size: 2 * r, e: Math.max(0.8, r * 0.22) });
  return grp;
}

/**
 * An antibody–drug conjugate: the kit's drug IgG (its knot on the hinge) carrying its payloads where
 * each drug carries them. 'tdxd': eight, on short cleavable linkers in a collar at the hinge (the
 * interchain cysteines: the heavy–light pairs at each Fab's base and the heavy–heavy pairs in the
 * hinge), four in each wedge between an arm and the Fc, each with its cleavable joint; none between
 * the arms, where they would sit level with the variable domains. 'tdm1': four of an
 * average 3.5, on plain linkers scattered over the constant domains (lysines). cut: T-DXd's linkers
 * cleaved (stubs; the hexagons are drawn free by the figure). Options as igg().
 * → { grp, ab, links, hexG, pay: [{ c, ang, joint }], hr }. Kit request (adc() stops at six, on the Fc).
 */
function conjugate(p, { drug = 'tdxd', cut = false, emph = null, opacity = null, share = [4, 0], ...o } = {}) {
  const op = opacity ?? (emph ? F.EMPH[emph] : null);
  const grp = F.g(p, op != null && op < 1 ? { opacity: op } : {});
  const links = F.g(grp);
  const ab = F.igg(grp, { ...o, variant: 'drug', labels: false });
  const hexG = F.g(grp);
  const s = o.s ?? 10, k = o.k ?? 0.6, H = ab.at.hinge;
  const hr = 0.8 * s * k + 1.2, lw = Math.max(1.1, 0.2 * s * k);
  const halfW = F.IG.w * k * s + 0.08 * s;   // half the width of an arm (both chains)
  const pay = [];
  const { fab1 = -58, fab2 = 58, fc = 180 } = o;
  if (drug === 'tdxd') {
    // share: [in each wedge between an arm and the Fc, in the wedge between the arms]
    const rho = 4.15 * s;
    const block = Math.asin(Math.min(1, (halfW + hr + 0.12 * s) / rho)) / D2R;
    const norm = (a) => ((a % 360) + 360) % 360;
    const cw = (a, b) => norm(b - a);   // clockwise sweep from a to b
    const wedge = (a, b, n) => {
      if (!n) return;
      if (cw(a, b) > 180) [a, b] = [b, a];
      const lo = a + block, span = cw(a, b) - 2 * block;
      for (let j = 0; j < n; j++) {
        const ang = n === 1 ? lo + span / 2 : lo + (span * j) / (n - 1), v = vec(ang);
        const A = [H[0] + v[0] * 0.95 * s, H[1] + v[1] * 0.95 * s], C = [H[0] + v[0] * rho, H[1] + v[1] * rho];
        const B = [C[0] - v[0] * hr * 0.9, C[1] - v[1] * hr * 0.9], M = [A[0] + (B[0] - A[0]) * 0.58, A[1] + (B[1] - A[1]) * 0.58];
        const jr = Math.max(1.6, lw * 1.05);
        if (cut) F.chain(links, A[0], A[1], M[0] - v[0] * jr, M[1] - v[1] * jr, ROLE.linker.line, lw);
        else {
          F.chain(links, A[0], A[1], B[0], B[1], ROLE.linker.line, lw);
          F.el('circle', { cx: M[0], cy: M[1], r: jr, fill: INK.paper, stroke: ROLE.linker.line, 'stroke-width': Math.max(0.9, lw * 0.6) }, links);
          warhead(hexG, C[0], C[1], hr);
        }
        pay.push({ c: C, ang, joint: M });
      }
    };
    wedge(fab1, fc, share[0]);
    wedge(fab2, fc, share[0]);
    wedge(fab1, fab2, share[1]);
  } else {
    // lysines: an arm's light chain at CL, the other arm's heavy chain at CH1, the Fc at CH2 and CH3
    const h = F.IG.h * k * s, off = s;
    const spots = [[fab1, off + h * 0.5, 1], [fab2, off + h * 0.55, 1], [fc, off + h * 0.6, -1], [fc, off + h * 1.55, 1]];
    for (const [a, dist, side] of spots) {
      const v = vec(a), nrm = [-v[1] * side, v[0] * side];
      // the outer side of an arm faces away from the other arm
      const other = a === fab1 ? fab2 : fab1, vo = vec(other);
      const sg = a === fc ? 1 : (nrm[0] * vo[0] + nrm[1] * vo[1] > 0 ? -1 : 1);
      const n = [nrm[0] * sg, nrm[1] * sg];
      const P = [H[0] + v[0] * dist, H[1] + v[1] * dist];
      const A = [P[0] + n[0] * (halfW - 0.1 * s), P[1] + n[1] * (halfW - 0.1 * s)];
      const C = [A[0] + n[0] * (hr * 2.1), A[1] + n[1] * (hr * 2.1)];
      F.chain(links, A[0], A[1], C[0] - n[0] * hr * 0.8, C[1] - n[1] * hr * 0.8, ROLE.linker.line, lw * 1.5);
      warhead(hexG, C[0], C[1], hr);
      pay.push({ c: C, ang: Math.atan2(n[1], n[0]) / D2R });
    }
  }
  return { grp, ab, links, hexG, pay, hr };
}

/** a lysosomal protease: a disc with an open jaw, facing ang (screen deg). Kit request. */
function protease(p, x, y, r, ang = 0) {
  const pts = [];
  for (let a = 28; a <= 332; a += 8) pts.push(F.polar(x, y, r, ang + a));
  pts.push([x - Math.cos(ang * D2R) * r * 0.1, y - Math.sin(ang * D2R) * r * 0.1]);
  const grp = F.g(p, { class: 'fk-protease' });
  F.solid(grp, F.polyD(pts, true), 'plum', { size: 2 * r, line: true, lw: 1.1 });
  return grp;
}

/** topoisomerase I clamped on the DNA where it has cut one strand: a pale C round the ribbon, open toward
 *  ang (screen deg), on a deep nucleus. Kit request. */
function clamp(p, x, y, r, ang = -90) {
  const grp = F.g(p, { class: 'fk-clamp' });
  const [x0, y0] = F.polar(x, y, r, ang + 44), [x1, y1] = F.polar(x, y, r, ang + 316);
  const d = `M${fx(x0)},${fx(y0)}A${fx(r)},${fx(r)} 0 1 1 ${fx(x1)},${fx(y1)}`;
  const w = r * 0.62;
  F.el('path', { d, fill: 'none', stroke: INK.paper, 'stroke-width': w + 4.4, 'stroke-linecap': 'round' }, grp);
  F.el('path', { d, fill: 'none', stroke: ROLE.plum.line, 'stroke-width': w + 2, 'stroke-linecap': 'round' }, grp);
  F.el('path', { d, fill: 'none', stroke: F.mix(ROLE.plum.lit, INK.paper, 0.62), 'stroke-width': w - 0.4, 'stroke-linecap': 'round' }, grp);
  return grp;
}

/** DNA along any polyline: the kit's ribbon (a pale band between two hairlines). Kit request. */
function thread(p, pts, th = 7) {
  const grp = F.g(p, { class: 'fk-dna' }), d = F.polyD(pts);
  F.el('path', { d, fill: 'none', stroke: F.DNA.ribbon.line, 'stroke-width': th + 2.2, 'stroke-linecap': 'butt', 'stroke-linejoin': 'round' }, grp);
  F.el('path', { d, fill: 'none', stroke: F.DNA.ribbon.fill, 'stroke-width': th, 'stroke-linecap': 'butt', 'stroke-linejoin': 'round' }, grp);
  return grp;
}

/** HER2 on a curved membrane: the kit's antigen() with its diamond head, stood along the local normal
 *  (tilt: compass deg from up), foot on the membrane's outer face. Kit request. */
function her2(p, foot, tilt, s, o = {}) {
  const rot = F.g(p, { transform: `rotate(${fx(tilt)} ${fx(foot[0])} ${fx(foot[1])})` });
  F.antigen(rot, { x: foot[0], y: foot[1], s, dir: -1, shape: 'diamond', labels: false, ...o });
  return rot;
}

// how far a payload hexagon reaches past its centre, plus a margin, at the route's scale
const hexReach = (G) => 0.8 * G.s * 0.6 + 1.2 + 4;
// a point turned by deg (screen, clockwise) about the origin, then moved by t
const place = ([x, y], t, deg) => { const c = Math.cos(deg * D2R), sn = Math.sin(deg * D2R); return [t[0] + x * c - y * sn, t[1] + x * sn + y * c]; };
const trStr = (t, deg) => `translate(${fx(t[0])} ${fx(t[1])}) rotate(${fx(deg)})`;
const tlStr = (t, k = 1) => `translate(${fx(t[0])} ${fx(t[1])}) scale(${fx(k)})`;

// ================================================================== the figure
export default async function mount(fig, ctx) {
  const gsap = ctx.gsap;
  let drug = 'tdxd';
  let stepper = null;
  let E = null;   // what draw() made for the current layout
  let st = null;
  const names = F.namer(ctx, { order: () => ORDER[stepNow()], onChange: (rec) => st?.root.classList.toggle('adc-named', !!rec) });
  const stepNow = () => (stepper ? stepper.index : 0);
  const ORDER = [
    ['adc', 'payload', 'her2', 'linker', 'fc', 'cell', 'membrane', 'nucleus'],
    ['endosome', 'adc', 'her2', 'lysosome', 'pocket', 'cell', 'nucleus'],
    ['lysosome', 'protease', 'payload', 'adc', 'cell', 'nucleus'],
    ['nucleus', 'topo', 'dna', 'payload', 'cell'],
    ['drug', 'rich', 'low', 'zero', 'far', 'payload', 'loupe'],
  ];

  // ---------------------------------------------------------------- the cut-away (steps 1–4)
  function drawRoute(root, L) {
    const G = ROUTE[L.name], wide = L.name === 'desktop';
    const A = {};
    const th = F.SYN.th * G.sA;
    const tC = F.tone('cancer', 'context'), mt = F.membraneTone('cancer', 'context');
    const [cx, cy] = G.C;
    const onDome = (deg, rho = G.R + th / 2) => F.polar(cx, cy, rho, -90 + deg);
    A.grp = F.g(root, { class: 'adc-route' });
    const back = F.g(A.grp), mid = F.g(A.grp), front = F.g(A.grp);
    A.back = back; A.mid = mid;

    // the cell: its inside as a wash, its membrane as a dome with HER2 standing on it
    const cid = F.uid(root, 'clip');
    const cp = F.el('clipPath', { id: cid }, back);
    F.el('rect', { x: L.x0 - 2, y: 0, width: L.x1 - L.x0 + 4, height: L.h }, cp);
    const clip = F.g(back, { 'clip-path': `url(#${cid})` });
    F.el('circle', { cx, cy, r: G.R, fill: F.mix(tC.wash, INK.plate, 0.2), class: 'fk-ground' }, clip);
    const arcPts = (a0, a1) => { const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 0.5)), q = []; for (let i = 0; i <= n; i++) q.push(onDome(a0 + ((a1 - a0) * i) / n, G.R)); return q; };
    // wide enough to leave the stage on both sides
    const spanX = Math.min(89, Math.asin(Math.min(1, (Math.max(cx - L.x0, L.x1 - cx) + 40) / G.R)) / D2R);
    A.domeFlat = F.g(clip, { class: 'adc-dome' });
    bilayer(A.domeFlat, arcPts(-spanX, spanX), th, mt);
    names.add(A.domeFlat, { kind: 'membrane', name: 'Cell membrane', fill: tC.text === INK.type3 ? F.tone('cancer').text : tC.text, gloss: 'The cancer cell’s surface: a lipid bilayer with HER2 standing in it.', pad: 6 });

    // idle HER2
    A.her2Idle = F.g(mid);
    for (const d of G.her2) her2(A.her2Idle, onDome(d), d, G.sA, { emph: 'context' });
    names.add(A.her2Idle, { kind: 'her2', name: 'HER2', fill: ROLE.antigen.text, gloss: 'A growth-factor receptor. Some breast and stomach cancers carry very many copies.' });

    // the nucleus: faint, its DNA one unbroken thread; deep in step 4, broken where the payload sits
    const [nx, ny, nr] = G.nuc;
    const tF = F.tone('cancer', 'faint'), tS = F.tone('cancer', 'subject');
    // idle until step 4: light, so it never outweighs the drug's route
    A.nucFaint = F.g(mid);
    F.solid(A.nucFaint, F.circleD(nx, ny, nr), { lit: F.mix(tF.nuc, tC.wash, 0.62), sh: F.mix(tF.nucSh, tC.wash, 0.62) }, { size: 2 * nr, line: F.mix(tF.line, tC.wash, 0.35), lw: 1.2 });
    A.nucDeep = F.g(mid);
    F.solid(A.nucDeep, F.circleD(nx, ny, nr), { lit: tS.nuc, sh: tS.nucSh }, { size: 2 * nr, line: tS.line, lw: 1.6 });
    const sp = F.spline([[-0.74, -0.36], [-0.22, -0.58], [0.4, -0.44], [0.62, -0.04], [0.18, 0.18], [-0.42, 0.12], [-0.66, 0.44], [-0.1, 0.68], [0.5, 0.56]].map(([u, v]) => [nx + u * nr, ny + v * nr]), 160);
    const along = (a, b) => { const q = []; for (let i = 0; i <= 48; i++) { const [x, y] = sp.at(a + ((b - a) * i) / 48); q.push([x, y]); } return q; };
    A.dnaWhole = F.g(A.nucFaint, { opacity: 0.45 });
    thread(A.dnaWhole, along(0, 1), G.dnaW);
    A.dnaBroken = F.g(A.nucDeep);
    const gapT = (G.dnaW * 2.6) / sp.len, breaks = [0.2, 0.52, 0.84], jam = [];
    let t0 = 0;
    for (const t of breaks) { thread(A.dnaBroken, along(t0, t - gapT), G.dnaW); const [x, y, deg] = sp.at(t - gapT * 0.62); jam.push([x, y, deg]); t0 = t + gapT; }
    thread(A.dnaBroken, along(t0, 1), G.dnaW);
    names.add(A.nucFaint, { kind: 'nucleus', name: 'Nucleus', fill: F.tone('cancer').text, gloss: 'It holds the cell’s DNA.' });
    names.add(A.nucDeep, { kind: 'nucleus', name: 'Nucleus', fill: F.tone('cancer').text, gloss: 'Its DNA is broken where the payload has jammed topoisomerase I.' });

    // the ADC and its HER2 as one pair, drawn about HER2's foot pointing up (local frame)
    const hexR = 0.8 * G.s * 0.6 + 1.2;
    // tilt: the turn the pair will stand at on the stage; the antibody is drawn upright there, its Fc
    // straight up, the right arm's tip on HER2's head
    function pair(p, { emph = null, cuttable = true, tilt = 0 } = {}) {
      const P = { grp: F.g(p, { class: 'adc-pair' }) };
      P.her2 = F.g(P.grp);
      F.antigen(P.her2, { x: 0, y: 0, s: G.sA, dir: -1, shape: 'diamond', labels: false, emph: emph || undefined });
      const face = [0, -(5.9 + 1.7 * 1.25) * G.sA];
      P.adcWrap = F.g(P.grp);
      const pose = { tip: face, s: G.s, fab1: 180 - G.alpha - tilt, fab2: 180 + G.alpha - tilt, fc: -tilt };
      P.intact = conjugate(P.adcWrap, { ...pose, emph });
      if (cuttable) { P.cutWrap = F.g(P.adcWrap); P.cut = conjugate(P.cutWrap, { ...pose, cut: true, opacity: 0.4 }); }
      P.face = face;
      const at = P.intact.ab.at;
      P.at = at;
      // the pair's middle: the box round HER2's foot, both arm tips, the Fc's end and the payload
      const key = [[0, 0], face, at.tip2, at.fcEnd, ...P.intact.pay.map((q) => q.c)];
      const xs = key.map((q) => q[0]), ys = key.map((q) => q[1]);
      P.mid = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
      P.key = key;
      return P;
    }
    // the bound pair: in step 1 on the dome; from step 2, moved (not turned) into the endosome
    const bindFoot = onDome(G.bind), bindTilt = G.bind;
    A.pair = pair(F.g(front), { tilt: bindTilt });
    const P1 = A.pair;
    const toBind0 = (q) => place(q, bindFoot, bindTilt);
    const midB = toBind0(P1.mid), keyB = P1.key.map(toBind0);
    const [ex, ey] = G.endo;
    const dFoot = Math.hypot(midB[0] - bindFoot[0], midB[1] - bindFoot[1]);
    const dMax = Math.max(...keyB.slice(1).map((q) => Math.hypot(q[0] - midB[0], q[1] - midB[1]))) + hexReach(G);
    const lum = Math.max(dFoot, dMax + 4), er = lum + th / 2;
    const uF = [(midB[0] - bindFoot[0]) / dFoot, (midB[1] - bindFoot[1]) / dFoot];
    // HER2's foot on the endosome's inner face; the endosome's centre where the direction asks
    const cE = [ex, ey];
    const fE = [cE[0] - uF[0] * lum, cE[1] - uF[1] * lum];
    const endoTilt = bindTilt;
    A.tBind = trStr(bindFoot, bindTilt);
    A.tEndo = trStr(fE, endoTilt);
    const toEndo = (q) => place(q, fE, endoTilt);
    G.endoR = er;
    P1.intact.grp.setAttribute('data-adc', 'adc');
    names.add(P1.intact.grp, { kind: 'adc', name: 'Antibody–drug conjugate', fill: ROLE.knot.text, gloss: () => (stepNow() >= 2 ? 'Trastuzumab, a HER2 antibody, now being digested in the lysosome; its linkers are cut.' : 'Trastuzumab, a HER2 antibody, carrying eight payload molecules on linkers. Its dark hinge marks it as a drug.') });
    names.add(P1.cut.grp, { kind: 'adc', name: 'The antibody, digested', fill: ROLE.knot.text, gloss: 'Proteases have cut its linkers; they go on to digest the antibody itself.' });
    names.add(P1.intact.hexG, { kind: 'payload', name: 'Payload (deruxtecan)', fill: ROLE.warhead.text, gloss: 'Eight molecules of a topoisomerase I inhibitor, harmless while they stay tied on.', pad: 4 });
    names.add(P1.intact.links, { kind: 'linker', name: 'Linker', fill: INK.type2, gloss: 'It ties a payload to the antibody, stable in the blood. Lysosomal proteases cut it at the joint.', pad: 6 });
    const fcPart = P1.intact.ab.grp.lastElementChild;   // igg draws the Fc last
    if (fcPart) names.add(fcPart, { kind: 'fc', name: 'Fc region', fill: ROLE.knot.text, gloss: 'The antibody’s constant stem. It points away from the cell.' });
    names.add(P1.her2, { kind: 'her2', name: 'HER2', fill: ROLE.antigen.text, gloss: () => (stepNow() === 0 ? 'One arm tip of the antibody binds its head.' : 'Taken in with the drug still bound.') });

    // the ADC arrives from above in step 1 (pair frame)
    A.arrive = place([0, -60], [0, 0], -bindTilt);

    // the endosome: a closed ring of the cell's own membrane, plate-cream inside
    A.endo = F.g(mid);
    F.el('circle', { cx: ex, cy: ey, r: er, fill: INK.plate }, A.endo);
    F.arcMembrane(A.endo, ex, ey, er, 0, 359.9, th, F.membraneTone('cancer', 'subject'));
    A.endoAt = [ex, ey, er];
    names.add(A.endo, { kind: 'endosome', name: 'Endosome', fill: F.tone('cancer').text, gloss: 'A closed pocket of the cell’s own membrane, pinched off with HER2 and the drug inside.' });

    // the lysosome, waiting in step 2
    const [lx, ly, lr] = G.lyso0;
    A.lyso = F.g(mid);
    const lyIn = F.g(A.lyso);
    F.lysosome(lyIn, { x: lx, y: ly, r: lr, host: 'cancer', emph: 'context' });
    names.add(A.lyso, { kind: 'lysosome', name: 'Lysosome', fill: F.tone('cancer').text, gloss: 'An acidic compartment full of proteases, enzymes that digest what the cell takes in.' });

    // the fused compartment: larger, acidic, HER2's foot still on its inner face
    const compR = er + G.comp, lumC = compR - th / 2;
    const kc = [fE[0] + uF[0] * lumC, fE[1] + uF[1] * lumC];
    G.compR = compR;
    A.comp = F.g(back);
    F.el('circle', { cx: kc[0], cy: kc[1], r: compR, fill: F.mix(tS.nuc, INK.paper, 0.7), class: 'fk-ground' }, A.comp);
    F.arcMembrane(A.comp, kc[0], kc[1], compR, 0, 359.9, th, F.membraneTone('cancer', 'subject'));
    names.add(A.comp, { kind: 'lysosome', name: 'Lysosome', fill: F.tone('cancer').text, gloss: 'The endosome has fused with it: acidic, full of proteases.' });
    A.comp.__c = kc;

    // proteases at two cut linkers, a third free (pair frame), in step 3
    A.prot = F.g(P1.grp);
    const pr = G.s * 0.85;
    const pays = P1.intact.pay;
    A.protAt = [];
    // each sits on the cut end of an inner spoke of the collar, out along the spoke where its hexagon
    // was, its jaw on the stub: clear of the arm and the Fc on either side
    for (const i of [1, 6]) {
      const q = pays[i], v = vec(q.ang);
      const pc = [q.joint[0] + v[0] * pr * 1.25, q.joint[1] + v[1] * pr * 1.25];
      protease(A.prot, pc[0], pc[1], pr, Math.atan2(-v[1], -v[0]) / D2R);
      A.protAt.push(toEndo(pc));
    }
    const p3 = [P1.mid[0] - 48 * G.s / 13, P1.mid[1] + 70 * G.s / 13];
    protease(A.prot, p3[0], p3[1], pr, -30);
    A.protAt.push(toEndo(p3));
    names.add(A.prot, { kind: 'protease', name: 'Protease', fill: F.tone('cancer').text, gloss: 'An enzyme that cuts proteins. Here it cleaves T-DXd’s linkers, then digests the antibody.' });

    // free payload: eight hexagons, at the linkers' ends in step 2, loose in step 3, at the nucleus in 4
    A.hex = F.g(A.grp);
    A.hexes = [];
    const spoke = pays.map((q) => toEndo(q.c));
    const loose = [...G.loose.map(([u, v]) => [kc[0] + u * compR, kc[1] + v * compR]), ...G.out.map(([u, v]) => [kc[0] + u * compR, kc[1] + v * compR])];
    const wayPts = G.way.map(([t, o]) => [kc[0] + (nx - kc[0]) * t - (ny - kc[1]) * o, kc[1] + (ny - kc[1]) * t + (nx - kc[0]) * o]);
    const nucPts = [...jam.map(([x, y]) => [x, y]), ...G.inNuc.map(([u, v]) => [nx + u * nr, ny + v * nr]), ...wayPts];
    // match each spoke to a loose place, and each loose place to a place at the nucleus, by angle
    const order = spoke.map((q, i) => i).sort((a, b) => Math.atan2(spoke[a][1] - kc[1], spoke[a][0] - kc[0]) - Math.atan2(spoke[b][1] - kc[1], spoke[b][0] - kc[0]));
    const looseOrder = loose.map((q, i) => i).sort((a, b) => Math.atan2(loose[a][1] - kc[1], loose[a][0] - kc[0]) - Math.atan2(loose[b][1] - kc[1], loose[b][0] - kc[0]));
    const nearNuc = loose.map((q, i) => i).sort((a, b) => Math.hypot(loose[b][0] - nx, loose[b][1] - ny) - Math.hypot(loose[a][0] - nx, loose[a][1] - ny));
    for (let k = 0; k < 8; k++) {
      const si = order[k], li = looseOrder[k];
      const rank = nearNuc.indexOf(li);   // the hexagons nearest the nucleus go furthest
      const g = F.g(A.hex, { transform: `translate(${fx(spoke[si][0])} ${fx(spoke[si][1])})` });
      warhead(g, 0, 0, hexR, { halo: true });
      A.hexes.push({ g, spoke: spoke[si], loose: loose[li], nuc: nucPts[7 - rank] });
    }
    names.add(A.hex, { kind: 'payload', name: 'Payload, set free', fill: ROLE.warhead.text, gloss: () => (stepNow() >= 3 ? 'Deruxtecan. Wedged into topoisomerase I, it stops the enzyme resealing the DNA it has cut.' : 'Deruxtecan. It crosses membranes, so it leaves the lysosome for the cytoplasm.'), pad: 4 });

    // the clamps (topoisomerase I) on the broken DNA, drawn over the thread
    A.clamps = F.g(A.nucDeep);
    jam.forEach(([x, y, deg]) => clamp(A.clamps, x, y, hexR * 1.75, deg + 90));
    A.clamps.setAttribute('data-adc', 'topo');
    names.add(A.clamps, { kind: 'topo', name: 'Topoisomerase I', fill: F.tone('cancer').text, gloss: 'An enzyme that cuts one DNA strand to relieve twisting, then reseals it. Jammed, it leaves breaks.', pad: 4 });
    names.add(A.dnaBroken, { kind: 'dna', name: 'DNA, broken', fill: INK.type2, gloss: 'Breaks build up where the jammed enzyme meets the copying of DNA.', pad: 6 });

    // on wide stages, a second pair in an open pocket (step 2): the membrane folding in round another
    // HER2 with a drug bound, as it does all the time; the endosome's twin, its neck still open. The
    // HER2 that stood there in step 1 sinks with it.
    if (G.pit) {
      const Pt = G.pit, rf = Pt.rf, dx = Pt.neck + rf, a = Pt.a * D2R;
      // the pair, drawn upright at the pocket's turn, and the ring that holds it as the endosome holds its own
      const P2 = pair(F.g(mid), { emph: 'context', cuttable: false, tilt: Pt.a });
      const mid2 = place(P2.mid, [0, 0], Pt.a), dF2 = Math.hypot(...mid2);
      const dM2 = Math.max(...P2.key.slice(1).map((q) => { const w = place(q, [0, 0], Pt.a); return Math.hypot(w[0] - mid2[0], w[1] - mid2[1]); })) + hexReach(G);
      const lum2 = Math.max(dF2, dM2 + 4), rg = lum2 + th / 2;
      const dc = rf + Math.sqrt((rg + rf) ** 2 - dx ** 2);   // the pocket's centre, below the dome line
      const om = omega(-dx, dx, 0, 0, -dc, rg, rf);
      // a rigid frame at the pocket (x along the dome, y outward), bent onto the dome near its line
      const T = [Math.cos(a), Math.sin(a)], N = [Math.sin(a), -Math.cos(a)], D0 = onDome(Pt.a, G.R);
      const map = ([x, y]) => { const k = Math.max(0, Math.min(1, 1 + y / 40)), yy = y - (k * x * x) / (2 * G.R); return [D0[0] + x * T[0] + yy * N[0], D0[1] + x * T[1] + yy * N[1]]; };
      const w0 = dx / G.R / D2R;
      const pts = [...arcPts(-spanX, Pt.a - w0), ...om.pts.slice(1, -1).map(map), ...arcPts(Pt.a + w0, spanX)];
      A.domePit = F.g(clip, { class: 'adc-dome' });
      bilayer(A.domePit, pts, th, mt);
      A.pit = F.g(mid);
      A.pit.append(P2.grp.parentNode);
      const cP = map([0, -dc]), uP = [mid2[0] / dF2, mid2[1] / dF2];
      P2.grp.setAttribute('transform', trStr([cP[0] - uP[0] * lum2, cP[1] - uP[1] * lum2], Pt.a));
      A.pitIdle = F.g(mid);
      her2(A.pitIdle, onDome(Pt.a), Pt.a, G.sA, { emph: 'context' });
      A.pitAt = map([rg * Math.cos(50 * D2R), -dc + rg * Math.sin(50 * D2R)]);
      names.add(A.pit, { kind: 'pocket', name: 'The membrane folding in', fill: F.tone('cancer').text, gloss: 'The cell draws in patches of its membrane all the time, with whatever stands on them: here another HER2, its drug bound.' });
    }

    // the small whole cell: alive and pale, then apoptotic; it glides into the patch in step 5
    const [sx, sy, sr] = G.cell;
    A.cellMove = F.g(front, { transform: tlStr([sx, sy]) });
    A.cellAlive = F.g(A.cellMove);
    A.cellDead = F.g(A.cellMove);
    smallCell(A.cellAlive, sr, 'alive', 'context');
    smallCell(A.cellDead, sr, 'apoptotic', 'subject');
    A.cellAt = [sx, sy, sr];
    names.add(A.cellMove, { kind: 'cell', name: 'Cancer cell', fill: F.tone('cancer').text, gloss: () => (stepNow() >= 3 ? 'Dying by apoptosis: it shrinks, blebs and breaks into membrane-wrapped pieces. Nothing bursts.' : 'The whole cell, rich in HER2. The picture below is its edge, close up.') });

    A.th = th; A.G = G; A.wide = wide; A.kc = kc; A.fE = fE; A.endoTilt = endoTilt; A.jam = jam; A.hexR = hexR;
    A.bindFoot = bindFoot; A.lyc = [lx, ly];
    return A;
  }

  // the HER2-rich cancer cell at cell scale: seed 5, six HER2 pins (kept on the dead cell)
  const PIN_DEGS = [-70, -10, 50, 110, 170, 230];
  function smallCell(p, r, state, emph) {
    const c = state === 'apoptotic' ? deadCell(p, { x: 0, y: 0, r, seed: 5, emph }) : F.cancerCell(p, { x: 0, y: 0, r, seed: 5, state, emph });
    const pins = F.g(p);
    const pr = Math.max(2.6, r * 0.095), len = r * 0.16;
    for (const d of PIN_DEGS) { const [px, py, a] = c.edge(d, 0.4); F.antigenPin(pins, { x: px, y: py, ang: a, len, r: pr, shape: 'diamond' }); }
    return c;
  }

  // ---------------------------------------------------------------- the patch (step 5)
  function drawPatch(root, L) {
    const G = PATCH[L.name], R = G.r, dxd = drug === 'tdxd';
    const B = { cells: [] };
    B.grp = F.g(root, { class: 'adc-patch' });
    const cellsG = F.g(B.grp), hexOwn = F.g(B.grp), hexSpread = F.g(B.grp), labs = F.g(F.g(B.grp, { class: 'adc-words' }));
    B.hexOwn = hexOwn; B.hexSpread = hexSpread;
    const pr = G.pin, len = R * 0.16;
    G.cells.forEach(([x, y, kind], i) => {
      const dead = dies(drug, kind);
      const c = { kind, dead, x, y, i };
      c.wrap = F.g(cellsG);
      const seed = i === G.mid ? 5 : 3 + i * 2;
      const n = kind === 'rich' ? 6 : kind === 'low' ? 2 : 0;
      const degs = i === G.mid ? PIN_DEGS : kind === 'rich' ? Array.from({ length: 6 }, (_, j) => j * 60 + i * 13) : kind === 'low' ? [-80 + i * 20, 100 + i * 20] : [];
      for (const st of dead ? ['alive', 'apoptotic'] : ['alive']) {
        const sg = F.g(c.wrap);
        // a dead cell is pale but firm-edged: its condensed nucleus recedes, so the payload in it reads apart
        const o = { x, y, r: R, seed, emph: 'subject' };
        const cc = st === 'apoptotic' ? deadCell(sg, o) : F.cancerCell(sg, { ...o, state: st });
        const pins = F.g(sg);
        for (let j = 0; j < n; j++) { const [px, py, a] = cc.edge(degs[j], 0.4); F.antigenPin(pins, { x: px, y: py, ang: a, len, r: pr, shape: 'diamond' }); }
        if (st === 'alive') { c.alive = sg; c.R = (deg) => cc.edge(deg, 0); c.nuc = cc.at.nucleus; } else c.deadG = sg;
      }
      c.wrap.setAttribute('data-adc', kind);
      names.add(c.wrap, {
        kind, fill: F.tone('cancer').text,
        name: { rich: 'HER2-rich cancer cell', low: 'HER2-low cancer cell', zero: 'Cancer cell with no HER2', far: 'Cancer cell with no HER2' }[kind],
        gloss: () => cellGloss(kind),
      });
      B.cells.push(c);
    });
    // payload: where it ended up (u, v in cell radii); own: in the cells that took the drug in; spread:
    // crossing membranes, in the cells it reached, and thinning out toward the far cell
    const hx = (p, x, y, stub) => warhead(p, x, y, G.hex, stub == null ? {} : { stub });
    const inCell = (p, c, list, stubs) => list.forEach(([u, v, a]) => hx(p, c.x + u * R * 0.78, c.y + v * R * 0.78, stubs ? a : null));
    const [c0, c1, c2, c3, c4, c5, c6] = B.cells;
    // payload per cell follows the drug's load: T-DXd (≈8 per antibody) leaves four or five in each rich
    // cell, T-DM1 (≈3.5) two or three; both leave fewer in the low cells. Every place keeps clear of
    // the dead cell's condensed nucleus (the kit's three discs, fixed about the centre) and its rim.
    if (dxd) {
      const five = [[0, -0.6], [0.56, -0.2], [0.44, 0.44], [-0.17, 0.65], [-0.62, 0.18]];
      const four = [[0.02, -0.6], [0.58, -0.12], [0.22, 0.6], [-0.6, 0.3]];
      inCell(hexOwn, c0, five);
      inCell(hexOwn, c1, four);
      inCell(hexOwn, c2, [five[0], five[1], five[2], five[4]]);
      for (const c of [c3, c4]) inCell(hexOwn, c, [[0.5, -0.36], [-0.5, 0.4]]);
      inCell(hexSpread, c5, [[0.3, -0.48], [-0.56, 0.3]]);
      const mid = (p, q, t = 0.5, o = 0) => [p.x + (q.x - p.x) * t - (q.y - p.y) * o, p.y + (q.y - p.y) * t + (q.x - p.x) * o];
      for (const [p, q, t, o] of [[c1, c5, 0.5, 0.08], [c2, c5, 0.5, -0.08], [c0, c3, 0.5, 0.1], [c0, c4, 0.5, -0.1]]) { const [x, y] = mid(p, q, t, o); hx(hexSpread, x, y); }
      // a trail from the cluster's edge toward the far cell, stopping well short of it
      const from = c4, dir = [c6.x - from.x, c6.y - from.y], dl = Math.hypot(...dir);
      const u = [dir[0] / dl, dir[1] / dl], n = [-u[1], u[0]];
      for (const [d, o] of [[R * 1.32, -0.12 * R], [R * 1.95, 0.16 * R]]) hx(hexSpread, from.x + u[0] * d + n[0] * o, from.y + u[1] * d + n[1] * o);
    } else {
      // each stub runs along the cell's rim, so its bead stays well inside
      const three = [[0.44, -0.36, 51], [-0.46, 0.32, 55], [-0.1, -0.62, 160]];
      inCell(hexOwn, c0, three, true);
      inCell(hexOwn, c1, three.slice(0, 2), true);
      inCell(hexOwn, c2, [[0.48, -0.3, 70], [-0.52, 0.26, 40], [0.05, -0.62, 170]], true);
      // a low cell lives: its one payload sits in the cytoplasm across from the nucleus, stub along the rim
      for (const c of [c3, c4]) {
        let d = [c.x - c.nuc[0], c.y - c.nuc[1]], dl = Math.hypot(...d);
        if (dl < 1) { d = [0.6, 0.5]; dl = Math.hypot(...d); }
        const u = [d[0] / dl, d[1] / dl];
        hx(hexOwn, c.x + u[0] * R * 0.66, c.y + u[1] * R * 0.66, Math.atan2(u[1], u[0]) / D2R + 90);
      }
    }
    names.add(hexOwn, { kind: 'payload', name: dxd ? 'Payload (deruxtecan)' : 'Payload (DM1, with its linker)', fill: ROLE.warhead.text, gloss: dxd ? 'Freed inside the cells that took the drug in.' : 'It keeps the linker and a lysine (the bead), which is charged: it stays in the cell that took it in.', pad: 3 });
    if (dxd) names.add(hexSpread, { kind: 'payload', name: 'Payload, crossing over', fill: ROLE.warhead.text, gloss: 'It crosses membranes into nearby cells, and thins out with distance.', pad: 3 });

    // the drug's key
    const [ix, iy, is] = G.icon;
    B.key = F.g(B.grp);
    conjugate(B.key, { at: [ix, iy], s: is, drug, fab1: -36, fab2: 36, fc: 180 });
    const D = DRUGS[drug];
    F.label(F.g(B.key, { class: 'adc-words' }), { x: G.name[0], y: G.name[1], name: D.name, nameCls: 'fk-head', gloss: D.gloss, fill: ROLE.knot.text });
    names.add(B.key, { kind: 'drug', name: D.aria, fill: ROLE.knot.text, gloss: dxd ? 'Trastuzumab carrying deruxtecan on cleavable linkers, about eight per antibody.' : 'Trastuzumab carrying DM1 on linkers that cannot be cut, about 3.5 per antibody.' });

    // the loupe: where a HER2-rich cell touches its HER2-0 neighbour
    const [lx, ly, lr] = G.loupe;
    B.loupe = F.g(B.grp);
    const lp = F.loupe(B.loupe, { cx: lx, cy: ly, r: lr, from: { x: G.src[0], y: G.src[1], r: G.src[2] }, k: 1, layout: L.name });
    const In = lp.inner, Rr = lr, s = G.lpS, th = F.SYN.th * s, gap = G.lpGap;
    const yB = gap / 2 + th / 2, yT = -gap / 2 - th / 2;
    const wash = F.tone('cancer', 'subject').wash;
    F.el('rect', { x: -Rr, y: yB, width: 2 * Rr, height: Rr, fill: wash, class: 'fk-ground' }, In);
    F.el('rect', { x: -Rr, y: -Rr, width: 2 * Rr, height: Rr + yT, fill: wash, class: 'fk-ground' }, In);
    F.membrane(In, -Rr, Rr, yB, th, F.membraneTone('cancer', 'subject'));
    F.membrane(In, -Rr, Rr, yT, th, F.membraneTone('cancer', 'subject'));
    const hr = G.hex * 1.45, sc = lr / 124, mB = gap / 2 + th, mT = -gap / 2 - th;
    if (dxd) {
      // in the HER2-rich cell, half through its membrane, in the gap, half through the neighbour's, beyond
      const nb = L.name === 'compact' ? 10 : 20;   // how far past the neighbour's membrane its two sit
      [[-62, mB + 24], [34, mB + 32], [74, yB], [-18, 0], [-58, yT], [36, mT - nb - 2], [-80, mT - nb + 2]]
        .forEach(([x, y]) => warhead(In, x * sc, y * (y > yB || y < yT ? sc : 1), hr));
    } else {
      // scattered in the HER2-rich cell's cytoplasm, none crossing: each stands short of the membrane,
      // its stub pointing sideways or down, so the bead (the charge) is never stuck to the bilayer
      [[-66, 22, 155], [-6, 32, 15], [60, 20, 30]]
        .forEach(([x, d, a]) => warhead(In, x * sc, mB + d * sc, hr, { stub: a }));
    }
    const caT = F.tone('cancer').text;
    lp.labels.classList.add('adc-words');
    F.caps(lp.labels, lx, ly - Rr + Rr * (L.name === 'compact' ? 0.5 : 0.4), 'Neighbor, no HER2', { anchor: 'middle', fill: caT });
    F.caps(lp.labels, lx, ly + Rr - Rr * 0.19, 'HER2-rich cell', { anchor: 'middle', fill: caT });
    B.loupe.setAttribute('data-adc', 'loupe');
    names.add(B.loupe, { kind: 'loupe', name: 'Two membranes, close up', fill: caT, gloss: dxd ? 'Deruxtecan passes out of the HER2-rich cell and into its neighbor.' : 'DM1, with its charged linker and lysine, cannot pass the membrane.' });

    // words: the loupe's line, and each kind's outcome
    B.labs = labs;
    const ln = L.name === 'desktop' ? [D.line, D.lineG] : D.lineN[L.name];
    F.label(labs, { x: G.line[0], y: G.line[1], name: ln[0], gloss: ln[1], fill: ROLE.warhead.text });
    placeOutcomes(labs, L, G, B);
    return B;
  }

  function cellGloss(kind) {
    const o = OUTCOME[drug][kind];
    const pins = { rich: 'Six HER2 shown: it takes in much of the drug.', low: 'Two HER2 shown: it takes in a little.', zero: 'No HER2: no drug binds it.', far: 'No HER2, and two cell-widths from the nearest drug-loaded cell.' }[kind];
    return `${pins} ${o[1][0].toUpperCase()}${o[1].slice(1)}.`;
  }

  function placeOutcomes(labs, L, G, B) {
    const o = OUTCOME[drug], [c0, c1, c2, c3, c4, c5, c6] = B.cells, R = G.r;
    const rim = (c, deg, out = 3) => { const k = c.dead ? 0.8 : 1; return F.polar(c.x, c.y, R * k * 1.05 + out, deg); };
    const fill = F.tone('cancer').text, hf = ROLE.antigen.text;
    if (L.name === 'desktop') {
      F.label(labs, { x: 500, y: 112, name: o.rich[0], gloss: [o.rich[1]], anchor: 'end', fill: hf, to: rim(c1, -120, 14) });
      F.label(labs, { x: 800, y: 150, name: o.low[0], gloss: drug === 'tdm1' ? ['survives: too little', 'drug gets in'] : [o.low[1]], fill: hf, to: rim(c3, -40, 14) });
      F.label(labs, { x: 400, y: 214, name: o.zero[0], gloss: [o.zero[1]], anchor: 'end', fill, to: rim(c5, -135) });
      F.label(labs, { x: c6.x, y: c6.y + R + 40, name: o.far[0], gloss: [o.far[1]], anchor: 'middle', fill });
    } else if (L.name === 'tablet') {
      F.label(labs, { x: 272, y: 132, name: o.rich[0], gloss: [o.rich[1]], anchor: 'end', fill: hf, to: rim(c1, -150, 10) });
      F.label(labs, { x: 476, y: 132, name: o.low[0], gloss: drug === 'tdm1' ? ['survives: too little', 'drug gets in'] : [o.low[1]], fill: hf, to: rim(c3, -40, 10) });
      F.label(labs, { x: 222, y: 246, name: o.zero[0], gloss: drug === 'tdm1' ? ['no drug gets in:', 'survives'] : ['dies all the same'], anchor: 'end', fill, to: rim(c5, -160) });
      F.label(labs, { x: 590, y: c6.y - R - 34, name: o.far[0], gloss: drug === 'tdm1' ? ['survives'] : ['out of reach: survives'], anchor: 'end', fill });
    } else {
      F.label(labs, { x: 316, y: 104, name: o.low[0], gloss: drug === 'tdm1' ? ['survives: too little gets in'] : [o.low[1]], anchor: 'end', fill: hf, to: rim(c3, -70, 8) });
      F.label(labs, { x: 16, y: 168, name: o.rich[0], gloss: [o.rich[1]], fill: hf, to: rim(c1, -170, 8) });
      F.label(labs, { x: 16, y: 242, name: o.zero[0], gloss: drug === 'tdm1' ? ['survives'] : ['dies all', 'the same'], fill, to: rim(c5, 180) });
      F.label(labs, { x: 312, y: c6.y + R + 28, name: o.far[0], gloss: drug === 'tdm1' ? ['survives'] : ['out of reach: survives'], anchor: 'end', fill });
    }
  }

  // ---------------------------------------------------------------- the words of steps 1–4
  function routeLabels(root, L, A) {
    const G = A.G, wide = L.name === 'desktop', cmp = L.name === 'compact';
    const caT = F.tone('cancer').text;
    // every word on the stage sits in an .adc-words group, which fades while a name card is open
    const words = F.g(root, { class: 'adc-words' });
    const labs = [0, 1, 2, 3].map(() => F.g(words, { class: 'adc-labs' }));
    const common = F.g(words);
    const [sx, sy, sr] = A.cellAt;
    // the small cell's name, on every step 1–4; its gloss changes at step 4
    const cn = cmp ? [12, sy + sr + 26] : wide ? [sx - sr + 2, sy + sr + 30] : [sx + sr + 16, sy - 4];
    F.caps(common, cn[0], cn[1], 'Cancer cell', { fill: caT });
    const g13 = F.g(common), g4 = F.g(common);
    F.text(g13, cn[0], cn[1] + 17, cmp ? 'below: its edge' : 'below: its edge, close up', 'fk-gloss', { fill: INK.type2 });
    F.text(g4, cn[0], cn[1] + 33, 'dies by apoptosis', 'fk-gloss', { fill: INK.type2 });
    const [nx, ny, nr] = G.nuc;
    if (cmp) F.caps(common, 16, L.h - 16, 'Nucleus', { fill: caT });
    else F.caps(common, nx, Math.min(L.h - 14, ny + nr + 24), 'Nucleus', { anchor: 'middle', fill: caT });
    A.common = common; A.g13 = g13; A.g4 = g4;

    const P1 = A.pair, toBind = (q) => place(q, A.bindFoot, G.bind), toEndo = (q) => place(q, A.fE, A.endoTilt);
    const pays = P1.intact.pay, at = P1.at, hr = A.hexR;
    // step 1: payload, ADC, HER2
    {
      const right = pays.map((q) => toBind(q.c)).sort((u, v) => v[0] - u[0]);
      const hd = toBind([0, -5.9 * G.sA]);
      if (wide) {
        F.label(labs[0], { x: 600, y: 70, name: 'Antibody–drug conjugate', gloss: ['an antibody that carries a drug'], fill: ROLE.knot.text, to: toBind([at.fcEnd[0] + 12, at.fcEnd[1] + 22]) });
        F.label(labs[0], { x: 600, y: 134, name: 'Payload', gloss: ['eight drug molecules, each', 'tied on by a linker'], fill: ROLE.warhead.text, to: [right[0][0] + hr + 1, right[0][1]] });
        F.label(labs[0], { x: 382, y: 252, name: 'HER2', gloss: ['one arm tip binds it'], anchor: 'end', fill: ROLE.antigen.text, to: [hd[0] - 15, hd[1] + 4] });
      } else if (!cmp) {
        F.label(labs[0], { x: 330, y: 96, name: 'Antibody–drug conjugate', gloss: ['an antibody that carries a drug'], fill: ROLE.knot.text, to: toBind([at.fcEnd[0] + 10, at.fcEnd[1] + 18]) });
        F.label(labs[0], { x: 330, y: 156, name: 'Payload', gloss: ['eight drug molecules, each', 'tied on by a linker'], fill: ROLE.warhead.text, to: [right[0][0] + hr + 1, right[0][1]] });
        F.label(labs[0], { x: 330, y: 224, name: 'HER2', gloss: ['one arm tip binds it'], fill: ROLE.antigen.text, to: [hd[0] + 13, hd[1] + 2] });
      } else {
        F.label(labs[0], { x: 16, y: 26, name: 'Antibody–drug conjugate', fill: ROLE.knot.text, to: toBind([at.fcEnd[0] - 10, at.fcEnd[1] + 16]) });
        F.label(labs[0], { x: 244, y: 80, name: 'Payload', gloss: ['eight, each', 'on a linker'], fill: ROLE.warhead.text, to: [right[0][0] + hr + 1, right[0][1]] });
        F.label(labs[0], { x: 244, y: 144, name: 'HER2', gloss: ['one arm tip', 'binds it'], fill: ROLE.antigen.text, to: [hd[0] + 11, hd[1] + 2] });
      }
    }
    // step 2: endosome, the pocket (wide), lysosome
    {
      const [ex, ey, er] = A.endoAt, [lx, ly, lr] = G.lyso0;
      if (wide) {
        F.label(labs[1], { x: 130, y: 512, name: 'Endosome', gloss: ['a closed pocket of the', 'cell’s own membrane'], fill: caT, to: F.polar(ex, ey, er + A.th / 2, 160) });
        if (A.pitAt) F.label(labs[1], { x: 790, y: 176, name: 'The membrane folds in', gloss: ['and pinches off, all the time'], fill: caT, to: A.pitAt });
        F.label(labs[1], { x: lx + lr + 16, y: ly - 2, name: 'Lysosome', gloss: ['digests what the cell takes in'], fill: caT });
      } else if (!cmp) {
        F.label(labs[1], { x: 24, y: 572, name: 'Endosome', gloss: ['a closed pocket of the', 'cell’s own membrane'], fill: caT, to: F.polar(ex, ey, er + A.th / 2, 128) });
        F.label(labs[1], { x: lx, y: ly + lr + 26, name: 'Lysosome', gloss: ['digests what the cell takes in'], anchor: 'middle', fill: caT });
      } else {
        F.label(labs[1], { x: 16, y: 450, name: 'Endosome', gloss: ['a closed pocket of', 'the cell’s membrane'], fill: caT, to: F.polar(ex, ey, er + A.th / 2, 122) });
        F.label(labs[1], { x: 312, y: ly + lr + 24, name: 'Lysosome', gloss: ['digests what the', 'cell takes in'], anchor: 'end', fill: caT, to: F.polar(lx, ly, lr + 3, 90) });
      }
    }
    // step 3: lysosome, protease, payload
    {
      const kc = A.kc, R3 = G.compR + A.th / 2;
      const outs = A.hexes.map((h) => h.loose).sort((u, v) => Math.hypot(v[0] - kc[0], v[1] - kc[1]) - Math.hypot(u[0] - kc[0], u[1] - kc[1]));
      const far = outs[0];
      const protFree = toEndo([P1.mid[0] - 48 * G.s / 13, P1.mid[1] + 70 * G.s / 13]);
      if (wide) {
        F.label(labs[2], { x: 110, y: 560, name: 'Lysosome', gloss: ['acidic, full of', 'proteases'], fill: caT, to: F.polar(kc[0], kc[1], R3, 160) });
        F.label(labs[2], { x: 650, y: 630, name: 'Protease', gloss: ['cuts each linker'], fill: caT, to: [protFree[0] + 6, protFree[1] + 8] });
        F.label(labs[2], { x: 624, y: 404, name: 'Payload, set free', gloss: ['all eight are loose'], fill: ROLE.warhead.text, to: [far[0] - hr * 1.2, far[1] - hr * 1.1] });
      } else if (!cmp) {
        F.label(labs[2], { x: 24, y: 572, name: 'Lysosome', gloss: ['acidic, full of', 'proteases'], fill: caT, to: F.polar(kc[0], kc[1], R3, 128) });
        F.label(labs[2], { x: 196, y: 600, name: 'Protease', gloss: ['cuts each linker'], fill: caT, to: [protFree[0] + 4, protFree[1] + 8] });
        F.label(labs[2], { x: 330, y: 304, name: 'Payload, set free', gloss: ['all eight are loose'], fill: ROLE.warhead.text, to: [far[0] + hr * 0.6, far[1] - hr * 1.1] });
      } else {
        F.label(labs[2], { x: 16, y: 462, name: 'Lysosome', gloss: ['acidic, full of', 'proteases'], fill: caT, to: F.polar(kc[0], kc[1], R3, 122) });
        F.label(labs[2], { x: 312, y: 268, name: 'Protease', gloss: ['cuts each', 'linker'], anchor: 'end', fill: caT, to: (() => { const q = [...A.protAt].sort((u, v) => (v[0] - v[1]) - (u[0] - u[1]))[0]; return [q[0] + A.G.s * 0.7, q[1] - A.G.s * 0.3]; })() });
        F.label(labs[2], { x: 16, y: 530, name: 'Payload, set free', gloss: ['all eight', 'are loose'], fill: ROLE.warhead.text, to: [far[0] - hr * 1.2, far[1] + hr * 0.6] });
      }
    }
    // step 4: DNA breaks
    {
      const j = A.jam[1];
      if (wide) F.label(labs[3], { x: 548, y: 606, name: 'DNA breaks', gloss: ['payload jams the enzyme that', 'cuts and reseals DNA'], fill: ROLE.warhead.text, to: [j[0] - hr * 2.4, j[1] + 4] });
      else if (!cmp) F.label(labs[3], { x: 24, y: 580, name: 'DNA breaks', gloss: ['payload jams the enzyme', 'that cuts and reseals DNA'], fill: ROLE.warhead.text, to: [A.jam[0][0] - hr * 2.4, A.jam[0][1] + 2] });
      else F.label(labs[3], { x: 16, y: 476, name: 'DNA breaks', gloss: ['payload jams the', 'enzyme that cuts', 'and reseals DNA'], fill: ROLE.warhead.text, to: [A.jam[0][0] - hr * 2.2, A.jam[0][1] - hr * 0.6] });
    }
    return labs;
  }

  // ---------------------------------------------------------------- draw
  function draw(root, L) {
    const A = drawRoute(root, L);
    const B = drawPatch(root, L);
    A.labs = routeLabels(root, L, A);
    // the patch's middle cell is where the small cell lands
    const Gp = PATCH[L.name];
    const m = Gp.cells[Gp.mid];
    A.cellTo = tlStr([m[0], m[1]], Gp.r / A.cellAt[2]);
    E = { L, A, B };
  }

  // ---------------------------------------------------------------- state before step 1
  const set = (el, v) => { if (el) gsap.set(el, v); };
  const show = (el, o) => { if (el) F.setAlpha(el, o); };
  function reset() {
    if (!E) return;
    const { A, B } = E;
    show([A.grp, A.back, A.mid, A.pair.grp, A.cellMove, A.pair.intact.hexG, A.her2Idle], 1);
    set(A.pair.grp, { attr: { transform: A.tBind } });
    set(A.pair.adcWrap, { attr: { transform: `translate(${fx(A.arrive[0])} ${fx(A.arrive[1])})` } });
    show(A.pair.adcWrap, 0);
    show(A.pair.intact.grp, 1);
    show(A.pair.cutWrap, 0);
    set(A.pair.her2, { opacity: 1 });
    show(A.prot, 0);
    show([A.endo, A.lyso, A.comp, A.hex, A.nucDeep, A.pit].filter(Boolean), 0);
    show([A.domeFlat, A.nucFaint], 1);
    if (A.domePit) { show(A.domePit, 0); show(A.pitIdle, 1); }
    set(A.lyso, { attr: { transform: 'translate(0 0) scale(1)' } });
    A.hexes.forEach((h) => set(h.g, { attr: { transform: `translate(${fx(h.spoke[0])} ${fx(h.spoke[1])})` } }));
    show(A.cellAlive, 1);
    show(A.cellDead, 0);
    set(A.cellMove, { attr: { transform: tlStr(A.cellAt) } });
    show(A.labs, 0);
    show(A.common, 1);
    show(A.g13, 1);
    show(A.g4, 0);
    // the patch
    show(B.grp, 0);
    B.cells.forEach((c) => { show(c.alive, c.i === PATCH[E.L.name].mid ? 0 : 1); if (c.deadG) show(c.deadG, c.i === PATCH[E.L.name].mid ? 1 : 0); show(c.wrap, 0); });
    show([B.hexOwn, B.hexSpread, B.key, B.loupe, B.labs], 0);
  }

  // ---------------------------------------------------------------- the steps
  const MV = F.EASE.move;
  function enterStep(tl, i) {
    if (!E) return;
    const { A, B } = E;
    switch (i) {
      case 0: {
        // the ADC arrives and caps one HER2 head
        F.fade(tl, A.pair.adcWrap, 1, 0, 0.5);
        tl.to(A.pair.adcWrap, { attr: { transform: 'translate(0 0)' }, duration: 1.0, ease: MV }, 0);
        F.fade(tl, A.labs[0], 1, 0.7, 0.5);
        break;
      }
      case 1: {
        // HER2 and the ADC sink as one group into an endosome; a lysosome waits
        F.fade(tl, A.labs[0], 0, 0, 0.3);
        tl.to(A.pair.grp, { attr: { transform: A.tEndo }, duration: 1.2, ease: MV }, 0.1);
        F.fade(tl, A.endo, 1, 0.7, 0.6);
        F.fade(tl, A.lyso, 1, 0.5, 0.6);
        if (A.domePit) { F.fade(tl, A.domePit, 1, 0.3, 0.6); F.fade(tl, A.domeFlat, 0, 0.6, 0.4); F.fade(tl, A.pit, 1, 0.3, 0.6); F.fade(tl, A.pitIdle, 0, 0.5, 0.4); }
        F.fade(tl, A.labs[1], 1, 1.2, 0.5);
        break;
      }
      case 2: {
        // the lysosome merges in; the linkers are cut; the payload leaves its spokes
        F.fade(tl, A.labs[1], 0, 0, 0.3);
        if (A.domePit) { F.fade(tl, A.domeFlat, 1, 0, 0.4); F.fade(tl, A.domePit, 0, 0.3, 0.4); F.fade(tl, A.pit, 0, 0, 0.5); F.fade(tl, A.pitIdle, 1, 0.2, 0.5); }
        const kc = A.kc;
        tl.to(A.lyso, { attr: { transform: `translate(${fx(kc[0] - A.lyc[0])} ${fx(kc[1] - A.lyc[1])}) scale(1)` }, duration: 0.9, ease: MV }, 0);
        F.fade(tl, A.lyso, 0, 0.6, 0.4);
        F.fade(tl, A.comp, 1, 0.5, 0.6);
        F.fade(tl, A.endo, 0, 0.8, 0.4);
        F.fade(tl, A.prot, 1, 0.9, 0.4);
        tl.set(A.hex, { autoAlpha: 1 }, 1.3);
        tl.set(A.pair.intact.hexG, { autoAlpha: 0 }, 1.3);
        F.fade(tl, A.pair.cutWrap, 1, 1.3, 0.4);
        F.fade(tl, A.pair.intact.grp, 0, 1.4, 0.4);
        tl.to(A.pair.her2, { opacity: 0.45, duration: 0.5, ease: F.EASE.fade }, 1.3);
        A.hexes.forEach((h, k) => tl.to(h.g, { attr: { transform: `translate(${fx(h.loose[0])} ${fx(h.loose[1])})` }, duration: 1.0, ease: MV }, 1.4 + k * 0.04));
        F.fade(tl, A.labs[2], 1, 2.0, 0.5);
        break;
      }
      case 3: {
        // the payload reaches the nucleus; the DNA breaks; the cell dies
        F.fade(tl, A.labs[2], 0, 0, 0.3);
        F.fade(tl, A.prot, 0, 0, 0.4);
        tl.to(A.comp, { opacity: 0.5, duration: 0.6, ease: F.EASE.fade }, 0.1);
        tl.to(A.pair.cutWrap, { opacity: 0.55, duration: 0.6, ease: F.EASE.fade }, 0.1);
        tl.to(A.pair.her2, { opacity: 0.18, duration: 0.6, ease: F.EASE.fade }, 0.1);
        A.hexes.forEach((h, k) => tl.to(h.g, { attr: { transform: `translate(${fx(h.nuc[0])} ${fx(h.nuc[1])})` }, duration: 1.1, ease: MV }, 0.1 + k * 0.05));
        F.fade(tl, A.nucDeep, 1, 0.9, 0.6);
        F.fade(tl, A.nucFaint, 0, 1.3, 0.4);
        F.fade(tl, A.cellDead, 1, 1.4, 0.6);
        F.fade(tl, A.cellAlive, 0, 1.7, 0.4);
        F.fade(tl, A.g4, 1, 1.6, 0.4);
        F.fade(tl, A.labs[3], 1, 1.8, 0.5);
        break;
      }
      case 4: {
        // the cut-away fades; the small cell glides in as the middle rich cell of the patch
        F.fade(tl, [A.labs[3], A.common], 0, 0, 0.3);
        F.fade(tl, [A.hex, A.back, A.mid, A.pair.grp], 0, 0, 0.5);
        tl.to(A.cellMove, { attr: { transform: A.cellTo }, duration: 1.1, ease: MV }, 0.2);
        F.fade(tl, B.grp, 1, 0.6, 0.01);
        const mid = PATCH[E.L.name].mid;
        B.cells.forEach((c) => { F.fade(tl, c.wrap, 1, c.i === mid ? 1.25 : 0.7, c.i === mid ? 0.01 : 0.5); });
        F.fade(tl, A.cellMove, 0, 1.3, 0.2);
        F.fade(tl, B.key, 1, 0.9, 0.5);
        F.fade(tl, B.hexOwn, 1, 1.4, 0.5);
        F.fade(tl, B.hexSpread, 1, 2.0, 0.6);
        B.cells.forEach((c) => { if (c.dead && c.i !== mid) { F.fade(tl, c.deadG, 1, 2.6, 0.6); F.fade(tl, c.alive, 0, 2.9, 0.4); } });
        F.fade(tl, B.loupe, 1, 2.2, 0.6);
        F.fade(tl, B.labs, 1, 3.0, 0.6);
        break;
      }
      default: break;
    }
  }

  // ---------------------------------------------------------------- stage, stepper, controls
  ctx.tag('Not to scale');
  ctx.tag('Illustrative');
  st = await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'Anatomy of an antibody–drug conjugate' },
    draw: (root, L) => draw(root, L),
    onLayout: () => { names.hide(); stepper?.rebuild(); names.sync(); },
  });

  if ((ctx.steps?.length || 0) < 5) console.warn(`[figure ${ID}] expects 5 captions in the draft's steps, got ${ctx.steps?.length || 0}`);

  // notes under the caption: the payload's mass (always), what step 5 leaves out
  const notes = ctx.h('div', { class: 'adc-notes' },
    ctx.h('p', null, NOTE_MASS),
    ctx.h('p', { class: 'adc-n5', hidden: true }, NOTE_5));
  ctx.caption.append(notes);
  const note5 = notes.querySelector('.adc-n5');
  injectCSS();

  const free = ctx.h('div', { class: 'adc-free', hidden: true });
  const replay = () => { if (!stepper) return; names.hide(); stepper.go(3, { instant: true }); stepper.go(4); };

  stepper = ctx.ui.stepper({
    steps: Array.from({ length: 5 }, (_, i) => ({ enter: (tl) => enterStep(tl, i) })),
    reset,
    defaults: { duration: 0.9, ease: MV },
    onChange(i) {
      names.hide();
      free.hidden = i !== 4;
      note5.hidden = i !== 4;
      names.syncAfter(stepper);
    },
  });

  ctx.ui.segmented({
    label: 'Drug', parent: free, value: drug,
    options: [{ value: 'tdxd', label: 'T-DXd' }, { value: 'tdm1', label: 'T-DM1' }],
    onChange: (v) => {
      drug = v;
      names.hide();
      st.redraw();
      stepper.rebuild();
      names.syncAfter(stepper);
      if (!ctx.reducedMotion) replay();
      ctx.announce(`${DRUGS[v].aria} selected. ${v === 'tdxd' ? 'Its payload crosses into nearby cells: every cell in the cluster dies, even the one with no HER2; the cell out of reach survives.' : 'Its payload stays in the cell that took it in: only the HER2-rich cells die.'}`);
    },
  });
  ctx.ui.button({ label: 'Play', icon: 'play', variant: 'ghost', parent: free, onClick: replay });
  ctx.controls.append(free);

  function injectCSS() {
    if (document.getElementById(`${ID}-style`)) return;
    const s = document.createElement('style');
    s.id = `${ID}-style`;
    s.textContent = `
[data-figure="${ID}"] .adc-notes { margin: 0; font-family: var(--font-ui); font-size: var(--text-xs); color: var(--ink-3); }
[data-figure="${ID}"] .adc-notes p { margin: 0.35em 0 0; }
[data-figure="${ID}"] .adc-notes .adc-n5[hidden] { display: none; }
[data-figure="${ID}"] .adc-free { display: inline-flex; flex-wrap: wrap; align-items: center; gap: var(--s-2) var(--s-4); }
[data-figure="${ID}"] .adc-free[hidden] { display: none; }
[data-figure="${ID}"] .adc-words { transition: opacity 0.2s; }
[data-figure="${ID}"] .adc-named .adc-words { opacity: 0; }
`;
    document.head.append(s);
  }

  return {
    destroy() { names.hide(); notes.remove(); },
  };
}
