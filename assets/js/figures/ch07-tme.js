// ch07-tme · Figure 7.4, "Inside the tumor microenvironment", on the Focus kit (assets/js/focus/).
//
// One tumor in cross-section (28 cancer cells packed in a nest, connective tissue round it with fibroblasts, a
// blood vessel and a dendritic cell), beside a panel that shows why each profile behaves as it does: a
// loupe on the place the mechanism lives, a one-line statement and a 28-tile readout.
//   Profiles   Inflamed / Excluded / Desert: the same tumor. Inflamed: killer T cells lie among pale
//              cancer cells, and PD-L1 brakes stand all over the cells near a T cell that has found its
//              target (interferon-gamma raises PD-L1 on nearby cells). Excluded: a dark woven collagen
//              wall closes round the nest, the T cells pressed on its outer face. Desert: the cancer
//              cells alone, deep and unbroken.
//   Drug       "Add anti-PD-1": drug antibodies leave the vessel and cap PD-1 on every T cell;
//              the freed T cells kill the cancer cells they touch (10 / 28, 1 / 28, 0 / 28). Reset.
//   Escape routes (optional layer): five chips; each lights one group in the section (a veil of the
//              plate's own colour lies over the rest) and puts its card and a key in the panel.
//   Identify   tap (or hover, with a mouse) any cell: a ring and a name card (F.namer); one
//              keyboard stop per cell type, Enter/Space pins; Escape clears.
// Captions are the draft's steps (content/drafts/07-escape.md): the three profiles, then the drug in
// each. The escape-route cards and the panel's statements are the content facts stated in the
// draft block's spec.
// Motion is reader-triggered: one GSAP timeline per change, positions on a spring ease, fades
// on a critically damped one. Reduced motion lands on the end state at once.
import * as F from '../focus/index.js';

const ID = 'ch07-tme';
const MODES = ['inflamed', 'excluded', 'desert'];
const MODE_LABEL = { inflamed: 'Inflamed', excluded: 'Excluded', desert: 'Desert' };

// Writer's text (verbatim).
const CHIPS = [
  { value: 'hiding', label: 'Hiding', card: 'Some cancer cells stop displaying MHC class I, so killer T cells cannot detect them. NK cells, which detect missing MHC class I, can still kill some of them.' },
  { value: 'brakes', label: 'Brakes', card: 'Cancer cells and macrophages express PD-L1, which inhibits T cells that express PD-1. Much of it appears only after T cells arrive and secrete interferon-gamma, so brakes are often a sign that an attack was underway.' },
  { value: 'guards', label: 'Suppressor cells', card: 'Regulatory T cells, myeloid-derived suppressor cells (MDSCs) and wound-healing macrophages suppress the immune response. Regulatory T cells and wound-healing macrophages are doing their normal jobs; MDSCs are mostly immature neutrophils and monocytes that the tumor’s signals turn suppressive. The tumor exploits them all.' },
  { value: 'walls', label: 'Barriers', card: 'Cancer-associated fibroblasts deposit dense collagen, and TGF-β helps keep T\u00A0cells out. In excluded tumors, T\u00A0cells pile up at these barriers.' },
  { value: 'air', label: 'Suppressive molecules', card: 'Low oxygen, lactic acid, adenosine and TGF-β make the tumor a hostile place for T cells.' },
];
const DEAF_NOTE = 'The sixth escape route, ignoring interferon, happens inside cancer cells and can’t be seen at this scale.';
const OUTCOME = {
  inflamed: { kind: 'partial', label: 'Partial response' },
  excluded: { kind: 'no', label: 'Little response' },
  desert: { kind: 'no', label: 'No response' },
};
// Tap identification: name and role (the live figure's text, made state-aware for T and cancer cells).
const WHO = {
  tcell: { name: 'Killer T cell', role: 'Searching for its target peptide.' },
  tcellBraked: { name: 'Killer T cell', role: 'Recognizes the cancer cell it touches, but PD-L1 brakes it.' },
  tcellFreed: { name: 'Killer T cell', role: 'Its PD-1 is capped by the drug, so it kills again.' },
  tcellStuck: { name: 'Killer T cell', role: 'Held back by the collagen barrier.' },
  treg: { name: 'Regulatory T cell', role: 'Suppresses nearby killer T cells.' },
  tam: { name: 'Tumor-associated macrophage', role: 'Helps the tumor build vessels and suppress immune attack.' },
  mdsc: { name: 'MDSC', role: 'Myeloid-derived suppressor cell. Starves and suppresses T cells.' },
  fibro: { name: 'Cancer-associated fibroblast', role: 'Builds the collagen barrier.' },
  dc: { name: 'Dendritic cell', role: 'Takes up antigen and carries it to a lymph node.' },
  vessel: { name: 'Blood vessel', role: 'Brings T cells and drugs into the tumor.' },
  cancer: { name: 'Cancer cell', role: 'Presents peptides from its own proteins, some of them mutated, on MHC class I.' },
  hider: { name: 'Hiding cancer cell', role: 'Has stopped displaying MHC class I, so killer T cells cannot detect it.' },
  dead: { name: 'Destroyed cancer cell', role: 'Killed by a killer T cell once the drug released its brake.' },
};

const EASE_MOVE = F.EASE.move;   // positions: a little overshoot, settles at the end
const EASE_FADE = F.EASE.fade;   // fades: critically damped, no overshoot
// loose collagen in the stroma, [from angle, to angle, from depth, to depth (0: the nest's rim, 1: the slice's), width,
// fibres]; the ones with `true` lie clear of the barrier, and stay when it closes
const BUNDLES = [[-0.62, 0.1, 0.62, 0.3, 20, 3], [0.02, 0.62, 0.72, 0.62, 18, 3], [0.36, 0.98, 0.3, 0.42, 16, 2], [0.86, 1.62, 0.76, 0.6, 22, 3, true], [1.36, 1.98, 0.3, 0.36, 18, 3], [1.8, 2.52, 0.72, 0.66, 20, 3, true], [2.24, 2.66, 0.28, 0.38, 14, 2], [2.98, 3.56, 0.72, 0.62, 20, 3, true], [3.2, 3.86, 0.24, 0.3, 16, 2], [3.72, 4.42, 0.62, 0.72, 22, 3], [4.16, 4.74, 0.3, 0.36, 18, 3]];
const VEIL = 0.66;               // how far an escape route pales what it leaves unlit
// the cancer cells' fill: a step deeper from profile to profile, within one contour, so that it stays the same tumor;
// a destroyed cell is no deeper than a living one, and is told by its shape
const NEST_EMPH = { inflamed: 0.5, excluded: 0.68, desert: 0.85 }, DEAD_EMPH = 0.7;
const SHOWN_EMPH = 0.4;          // the cells that display class I, while the hiding ones among them are the subject
const NEST_INK = F.inkAt(0.7);
// the way each T cell's clear cytoplasm and granules face (deg), so that no two neighbours are alike
const HOF = [-150, -80, 160, -118, 118, -35, -172, 70, -95, 20, -140, -60, 145, -110, 95];
// the section's layers, back to front
const LAYERS = ['stroma', 'pale', 'rim', 'loose', 'fib', 'wall', 'fibWall', 'fibX', 'vessel', 'dc', 'bed', 'nest', 'guests', 'tamX', 'guardX', 'pins', 'hide', 'tgf', 'air', 'tcell', 'over', 'free'];
// what each escape route lights
const LIT = { hiding: ['nest', 'hide'], brakes: ['pins', 'tcell', 'tamX'], guards: ['tamX', 'guardX'], walls: ['rim', 'loose', 'wall', 'fibX', 'fibWall', 'over', 'tgf'], air: ['air', 'tgf', 'vessel'] };

// ======================================================================= the tissue (tissue units)
// Centre (0, 0): the nest of cancer cells inside nestR, the collagen wall of the excluded profile on its rim, the
// stroma out to outR, with the blood vessel in it at the upper right. All three profiles are the same 28 cells and
// the same few guests; where T cells lie among them the cells make room, and where none do they close up. The regulatory
// T cells come by the same way as the killers: where those are held out or have not come in, so are they.
const TAU = Math.PI * 2;
const NEST = 232, WALL = 50, OUT = 346, VA = -1.1;
const turnTo = (a, b) => ((((b - a) % TAU) + 3 * Math.PI) % TAU) - Math.PI;   // from angle a to b, -PI to PI
const angGap = (a, b) => Math.abs(turnTo(a, b));
const nestR = (a) => NEST * (1 + 0.042 * Math.sin(3 * a + 1.1) + 0.026 * Math.sin(5 * a + 2.3));
const wallR = (a) => nestR(a) + 2 + WALL;   // the wall's outer face
const outR = (a) => OUT * (1 + 0.016 * Math.sin(3 * a + 0.6) + 0.012 * Math.sin(5 * a + 2.9) + 0.007 * Math.sin(11 * a)) + 32 * Math.exp(-((angGap(a, VA) / 0.5) ** 2));
const at = (a, r) => ({ x: Math.cos(a) * r, y: Math.sin(a) * r });
const VES = { ...at(VA, 324), rx: 42, ry: 33 };
const TR = 18.5, POCKET = 27;   // a killer T cell, and the room it takes among the cancer cells

const MODEL = buildModel();

function buildModel() {
  const rand = F.rng(7);
  const base = [];
  for (let i = 0; i < 28; i++) {
    const rr = 205 * Math.sqrt((i + 0.5) / 28), a = i * 2.39996 + 0.4;
    base.push({ kind: 'cancer', i, ...at(a, rr), w: 0.9 + rand() * 0.17 });
  }
  const guests = [
    { kind: 'tam', i: 0, x: 128, y: 124, r: 38, pin: true },
    { kind: 'treg', i: 1, x: -64, y: -176, r: 21, pin: true },
    { kind: 'mdsc', i: 2, x: 189, y: -62, r: 22, pin: true },
    { kind: 'treg', i: 3, x: 6, y: 184, r: 21, pin: true },
  ];
  const seeds = [[-186, -96], [-52, -62], [84, -162], [112, -30], [-20, 40], [-104, 112], [66, 66], [186, 40], [-196, 6], [66, 168]];
  const pockets = seeds.map(([x, y], i) => ({ kind: 'pocket', i, x, y, r: POCKET }));
  // the cancer cells' radius that fills what the others leave, a little more than round cells can: they press flat
  const within = guests.filter((g) => g.kind !== 'treg');   // those that lie in the nest where no T cell gets in
  const fill = (cells, others) => { const room = (0.95 * Math.PI * NEST * NEST - others.reduce((q, o) => q + Math.PI * o.r * o.r, 0)) / cells.reduce((q, c) => q + Math.PI * c.w * c.w, 0); for (const c of cells) c.r = c.w * Math.sqrt(room); };
  // push apart, keep inside the nest, and hold each linked pair (a T cell and its target) in touch
  const ease = (B, steps, links = []) => {
    for (let it = 0; it < steps; it++) {
      for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
        const p = B[i], q = B[j], dx = q.x - p.x, dy = q.y - p.y, m = (p.r + q.r) * 0.97, dd = dx * dx + dy * dy;
        if (dd >= m * m) continue;
        const d = Math.sqrt(dd) || 0.01;
        const o = (m - d) / 2, ux = dx / d, uy = dy / d, wp = p.pin ? 0 : q.pin ? 2 : 1, wq = q.pin ? 0 : p.pin ? 2 : 1;
        p.x -= ux * o * wp; p.y -= uy * o * wp; q.x += ux * o * wq; q.y += uy * o * wq;
      }
      for (const [p, q] of links) {
        const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 0.01, m = (p.r + q.r) * 0.97;
        if (d > m) { const o = ((d - m) / d) * 0.4; if (!p.pin) { p.x += dx * o; p.y += dy * o; } if (!q.pin) { q.x -= dx * o; q.y -= dy * o; } }
      }
      for (const b of B) { if (b.pin) continue; const d = Math.hypot(b.x, b.y), lim = nestR(Math.atan2(b.y, b.x)) - b.r * 0.95; if (d > lim) { b.x *= lim / d; b.y *= lim / d; } }
    }
  };

  // ---- inflamed: ten T cells among the cancer cells, each with a target of its own
  const inC = base.map((c) => ({ ...c })), inP = pockets.map((p) => ({ ...p }));
  fill(inC, [...guests, ...inP]);
  ease([...inC, ...guests, ...inP], 150);
  const tgt = new Map(), taken = new Set();
  for (const [p, c] of inP.flatMap((p) => inC.map((c) => [p, c, Math.hypot(p.x - c.x, p.y - c.y) - c.r])).sort((u, v) => u[2] - v[2])) if (!tgt.has(p.i) && !taken.has(c.i)) { tgt.set(p.i, c.i); taken.add(c.i); }
  ease([...inC, ...guests, ...inP], 90, inP.map((p) => [p, inC[tgt.get(p.i)]]));
  // a T cell in its pocket stands against its target's flat face
  const touch = (p, c) => { const dx = p.x - c.x, dy = p.y - c.y, d = Math.hypot(dx, dy), k = ((d * c.r) / (c.r + p.r) + 2 + TR) / d; return { x: c.x + dx * k, y: c.y + dy * k }; };
  const homes = inP.map((p) => touch(p, inC[tgt.get(p.i)]));

  // ---- excluded: one of them stays in (it alone can kill); desert: none. The cancer cells close up.
  const toward = at(VA, 1), insideI = inP.filter((p) => Math.hypot(p.x, p.y) < 165).sort((p, q) => (q.x * toward.x + q.y * toward.y) - (p.x * toward.x + p.y * toward.y))[0].i;
  const exC = inC.map((c) => ({ ...c })), exP = [{ ...inP[insideI], pin: true }];
  fill(exC, [...within, ...exP]);
  ease([...exC, ...within, ...exP], 150, [[exP[0], exC[tgt.get(insideI)]]]);
  const deC = exC.map((c) => ({ ...c }));
  fill(deC, within);
  ease([...deC, ...within], 90);
  // guests: those in the nest; out: those in the stroma
  const layout = { inflamed: { cancers: inC, pockets: inP, guests, out: [] }, excluded: { cancers: exC, pockets: exP, guests: within, out: [] }, desert: { cancers: deC, pockets: [], guests: within, out: [] } };

  // three hiding cells, spread round the nest, none of them a T cell's target
  const hiders = new Set();
  for (const want of [-2.5, 0.35, 2.3]) {
    const c = inC.filter((q) => !taken.has(q.i) && !hiders.has(q.i) && Math.hypot(q.x, q.y) > 60)
      .sort((p, q) => angGap(Math.atan2(p.y, p.x), want) - angGap(Math.atan2(q.y, q.x), want))[0];
    if (c) hiders.add(c.i);
  }

  // ---- killer T cell actors and their pose in each profile ({ x, y, o }: o = 0 parks it in the vessel)
  const park = { x: VES.x, y: VES.y, o: 0 };
  const actors = homes.map((home, i) => ({ i, tgt: tgt.get(i), home, poses: {} }));
  for (const [k, s] of [-0.3, 0.29].entries()) actors.push({ i: 10 + k, tgt: null, home: at(VA + s, nestR(VA + s) + (k ? 62 : 74)), poses: {} });
  for (let k = 0; k < 3; k++) actors.push({ i: 12 + k, tgt: null, home: null, poses: {} });
  const inside = actors[insideI];
  // the barrier: T cells pressed against the wall's outer face, thickest beside the vessel they came from
  const rs = F.rng(23);
  const spots = [[0.27, 0], [0.4, 0], [0.53, 0], [0.71, 0], [0.84, 0], [1.1, 0], [1.42, 0], [0.335, 1], [-0.26, 0], [-0.385, 0], [-0.52, 0], [-0.75, 0], [-1.02, 0], [-0.45, 1]].map(([d, row]) => {
    const a = VA + d + (rs() - 0.5) * 0.02;
    return { ...at(a, wallR(a) + TR - 5 + row * 31 + (rs() - 0.5) * 5), a };
  });
  const free = spots.slice();
  for (const A of actors) {
    if (A === inside) continue;
    const from = A.home || VES;
    free.sort((p, q) => Math.hypot(p.x - from.x, p.y - from.y) - Math.hypot(q.x - from.x, q.y - from.y));
    A.poses.excluded = { ...free.shift(), o: 1 };
  }
  inside.poses.excluded = { ...touch(exP[0], exC[inside.tgt]), o: 1 };
  for (const A of actors) {
    A.poses.inflamed = A.home ? { ...A.home, o: 1 } : { ...park };
    A.poses.desert = A.i === 10 || A.i === 11 ? { ...A.home, o: 1 } : { ...park };
  }
  const kills = { inflamed: new Set(actors.slice(0, 10).map((A) => A.tgt)), excluded: new Set([inside.tgt]), desert: new Set() };

  // the angle a = 0..360 round a cell where something standing on it has most room: from its neighbours, from T cells
  // and from the cells it must not seem to belong to; out: how far past the nest's rim it may reach
  const angles = (mode, i, n, sep, { reach = 12, keepOff = null, out = 14 } = {}) => {
    const { cancers } = layout[mode], c = cancers[i], cand = [], gap = (o) => Math.sqrt((o.x - c.x) ** 2 + (o.y - c.y) ** 2);
    const ts = actors.map((A) => A.poses[mode]).filter((q) => q.o && gap(q) < 120);
    const near = [...cancers, ...layout[mode].guests].filter((o) => o !== c && gap(o) < 130).map((o) => ({ ...o, a: Math.atan2(o.y - c.y, o.x - c.x), face: (gap(o) * c.r) / (c.r + o.r), off: keepOff && o.kind === 'cancer' && keepOff.has(o.i) ? 16 : 0 }));
    for (let k = 0; k < 48; k++) {
      const a = (k / 48) * TAU + (i % 5) * 0.025;
      let edge = c.r * 1.12, cl = 1e9;
      for (const o of near) { const cs = Math.cos(a - o.a); if (cs > 0.05) edge = Math.min(edge, o.face / cs); }
      for (const q of [0.5, 1]) {
        const tx = c.x + Math.cos(a) * (edge + reach * q), ty = c.y + Math.sin(a) * (edge + reach * q);
        cl = Math.min(cl, (nestR(Math.atan2(ty, tx)) + out - Math.hypot(tx, ty)) * 0.8);
        for (const o of near) cl = Math.min(cl, Math.sqrt((o.x - tx) ** 2 + (o.y - ty) ** 2) - o.r - o.off);
        for (const t of ts) cl = Math.min(cl, Math.sqrt((t.x - tx) ** 2 + (t.y - ty) ** 2) - TR - 6);
      }
      cand.push({ a, cl });
    }
    cand.sort((p, q) => q.cl - p.cl);
    const got = [];
    for (let f = 1; got.length < n && f > 0.4; f -= 0.15) for (const q of cand) if (got.length < n && got.every((g) => angGap(g, q.a) >= sep * F.D2R * f)) got.push(q.a);
    return got.map((a) => a / F.D2R);
  };
  // PD-L1: a T cell that has found its target secretes interferon-gamma, which raises PD-L1 all over the cancer cells
  // near it: its target (four pins) and a few close neighbours (two), not the hiding cells
  const nearOf = (mode, ts, n) => layout[mode].cancers.filter((c) => !taken.has(c.i) && !hiders.has(c.i))
    .map((c) => ({ i: c.i, gap: Math.min(...ts.map((t) => Math.hypot(t.x - c.x, t.y - c.y) - c.r - TR)) }))
    .filter((q) => q.gap < 26).sort((p, q) => p.gap - q.gap).slice(0, n).map((q) => q.i);
  const nearEx = nearOf('excluded', [inside.poses.excluded], 2);
  const pinsOn = { inflamed: new Set([...kills.inflamed, ...nearOf('inflamed', homes, 5)]), excluded: new Set([inside.tgt, ...nearEx]), desert: new Set() };
  const pinAng = {};
  for (const m of MODES) pinAng[m] = new Map([...pinsOn[m]].map((i) => [i, angles(m, i, taken.has(i) ? 4 : 2, taken.has(i) ? 62 : 120, { out: m === 'excluded' ? -4 : 14 })]));
  // class I on the cells that still display it, kept off the hiding cells, which must be seen to carry none
  const mhcAng = (m) => new Map(inC.filter((c) => !hiders.has(c.i)).map((c) => [c.i, angles(m, c.i, 3, 90, { keepOff: hiders, out: m === 'excluded' ? -4 : 14 })]));

  // the drug's caps on each T cell, two where there is room for both: aimed where their stems meet no other cell, cap or
  // fibre of the wall
  const caps = {};
  for (const m of MODES) {
    const ts = actors.filter((A) => A.poses[m].o), put = [];
    caps[m] = new Map(ts.map((A) => {
      const p = A.poses[m], face = A.tgt != null && (m === 'inflamed' || A === inside) ? Math.atan2(layout[m].cancers[A.tgt].y - p.y, layout[m].cancers[A.tgt].x - p.x) : null, cand = [];
      const body = (a) => [[TR + 4, 6], [TR + 4, -6], [TR + 9, 0], [TR + 17, 0]].map(([u, v]) => [p.x + Math.cos(a) * u - Math.sin(a) * v, p.y + Math.sin(a) * u + Math.cos(a) * v]);
      for (let k = 0; k < 36; k++) {
        const a = (k / 36) * TAU;
        let cl = 14;
        for (const [x, y] of body(a)) {
          for (const B of ts) if (B !== A) cl = Math.min(cl, Math.hypot(B.poses[m].x - x, B.poses[m].y - y) - TR - 3);
          for (const q of put) cl = Math.min(cl, Math.hypot(q[0] - x, q[1] - y) - 9);
          cl = Math.min(cl, Math.hypot(VES.x - x, VES.y - y) - VES.rx - 2);
          if (m === 'excluded' && A !== inside) cl = Math.min(cl, Math.hypot(x, y) - wallR(Math.atan2(y, x)) - 2);
        }
        if (face != null && angGap(a, face) < 1.2) cl -= 40;
        cand.push({ a, cl });
      }
      cand.sort((u, v) => v.cl - u.cl);
      const one = cand[0], two = cand.find((q) => angGap(q.a, one.a) > 1.75) || cand[1];
      const on = two.cl > -3 ? [one, two] : [one];
      for (const q of on) put.push(...body(q.a));
      return [A.i, on.map((q) => q.a / F.D2R)];
    }));
  }

  // PD-1 on each T cell (the brakes route), three where they have most room: apart, off the T cell's target, clear of the
  // PD-L1 that stands about it
  const knobs = {};
  for (const m of MODES) {
    const ts = actors.filter((A) => A.poses[m].o), heads = [...pinAng[m]].flatMap(([i, angs]) => { const c = layout[m].cancers[i]; return angs.map((d) => [c.x + Math.cos(d * F.D2R) * (c.r * 1.1 + 7), c.y + Math.sin(d * F.D2R) * (c.r * 1.1 + 7)]); });
    knobs[m] = new Map(ts.map((A) => {
      const p = A.poses[m], got = [], cand = Array.from({ length: 36 }, (_, k) => {
        const a = (k / 36) * TAU + A.i * 0.4, x = p.x + Math.cos(a) * (TR + 7), y = p.y + Math.sin(a) * (TR + 7);
        let cl = 9;
        for (const B of ts) if (B !== A) cl = Math.min(cl, Math.hypot(B.poses[m].x - x, B.poses[m].y - y) - TR - 4);
        for (const h of heads) cl = Math.min(cl, Math.hypot(h[0] - x, h[1] - y) - 8);
        for (const c of [...layout[m].cancers, ...layout[m].guests]) cl = Math.min(cl, Math.hypot(c.x - x, c.y - y) - c.r);
        return { a, cl };
      }).sort((u, v) => v.cl - u.cl);
      for (let f = 1; got.length < 3 && f > 0.3; f -= 0.2) for (const q of cand) if (got.length < 3 && got.every((g) => angGap(g, q.a) >= 1.7 * f)) got.push(q.a);
      return [A.i, got.map((a) => a / F.D2R)];
    }));
  }

  // ---- the stroma: fibroblasts loose in it, others in the wall; a dendritic cell; TGF-beta
  const fr = F.rng(11), dc = { kind: 'dc', ...at(2.76, 311), r: 14 };
  const spindle = (a, r, len, i, slim = 0.19, tilt = 0.4) => ({ i, ...at(a, r), ang: (a + Math.PI / 2 + (fr() - 0.5) * tilt) / F.D2R, len, w: len * slim });
  const fibs = {
    loose: [-0.32, 0.12, 0.52, 0.98, 1.36, 1.8, 2.12, -2.98, -2.63, -1.98].map((a, i) => spindle(a, nestR(a) + (outR(a) - nestR(a)) * [0.42, 0.66, 0.34, 0.6][i % 4], 50 + fr() * 16, i)),
    wall: Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * TAU + 0.15 + fr() * 0.24; return spindle(a, nestR(a) + 2 + WALL * (i % 2 ? 0.34 : 0.62), 74 + fr() * 16, 20 + i, 0.125, 0.16); }),
  };
  const clear = (q, list, d) => list.every((o) => Math.hypot(o.x - q.x, o.y - q.y) > d);
  const tgf = { loose: [], wall: [] }, rt = F.rng(41);
  for (const key of ['loose', 'wall']) {
    const T = actors.map((A) => A.poses[key === 'wall' ? 'excluded' : 'inflamed']).filter((q) => q.o);
    for (let i = 0; i < 24; i++) for (let k = 0; k < 14; k++) {
      const a = ((i + rt()) / 24) * TAU, r = key === 'wall' ? nestR(a) + 8 + rt() * (WALL - 12) : nestR(a) + 16 + rt() * (outR(a) - nestR(a) - 32), q = { ...at(a, r), rot: rt() * 360 };
      if (clear(q, T, TR + 12) && clear(q, [VES], 54) && clear(q, [dc], 32) && clear(q, tgf[key], 26) && clear(q, fibs[key], 25)) { tgf[key].push(q); break; }
    }
  }
  // drug antibodies that find nothing to bind (desert)
  const loose = [[-0.12, 0.6], [0.72, 0.55], [1.6, 0.42], [2.5, 0.62], [-2.72, 0.5], [-1.72, 0.6]].map(([a, t]) => ({ ...at(a, nestR(a) + (outR(a) - nestR(a)) * t), rot: (a * 97) % 360 }));
  // the two regulatory T cells outside: beyond the wall, at the ends of the killers' heap; in the loose stroma, where it leaves room
  const tregs = guests.filter((g) => g.kind === 'treg'), out = (g, a, r) => ({ ...g, ...at(a, r), pin: false });
  layout.excluded.out = tregs.map((g, i) => { const a = i ? 0.6 : -2.42; return out(g, a, wallR(a) + g.r + 5); });
  layout.desert.out = tregs.map((g, i) => {
    const mid = i ? -0.5 : -2.3, others = [...tgf.loose.map((q) => [q, 4]), ...fibs.loose.map((q) => [q, 20]), ...loose.map((q) => [q, 10]), ...actors.map((A) => A.poses.desert).filter((q) => q.o).map((q) => [q, TR]), [VES, VES.rx]];
    let best = null;
    for (let u = -4; u <= 4; u++) for (let v = 0; v < 5; v++) {
      const a = mid + u * 0.035, q = at(a, nestR(a) + (outR(a) - nestR(a)) * (0.36 + v * 0.06)), cl = Math.min(...others.map(([o, r]) => Math.hypot(o.x - q.x, o.y - q.y) - r));
      if (!best || cl > best.cl) best = { ...q, cl };
    }
    return { ...g, x: best.x, y: best.y, pin: false };
  });
  return { layout, hiders, fibs, tgf, dc, actors, inside, kills, pinsOn, pinAng, mhcAng, caps, knobs, loose };
}

// ======================================================================= layouts (1 unit = 1 px)
// Desktop: the section on the left, the panel (loupe, statement, readout) on the right. Tablet: the same, the readout under
// the section. Compact (phone): the section, then the panel under it. The top right corner is the stamps'. `small` sets the cell-scale sizes, the
// short labels and the loupe's label offsets (tablet and compact share them); `side` puts the panel
// beside the section, joined to the loupe's source by its tangents.
const LAYOUTS = { desktop: { w: 1152, h: 680 }, tablet: { w: 600, h: 470 }, compact: { w: 328, h: 756 } };
const SMALL = { tR: 7.4, pin: { len: 3.6, r: 2 }, pd1: { len: 2.7, r: 1.7 }, yL: 7.4, mhc: { len: 3, r: 1.8 }, tile: { cell: 8.5, gap: 2.4 } };
function geometry(L) {
  if (L.name === 'compact') {
    return {
      ...SMALL, small: true, side: false, k: 0.4, cx: 153, cy: 168,
      box: { x0: 0, y0: 0, x1: 328, y1: 312 },
      panel: { x0: 12, x1: 316, cx: 164, head: 330, foot: 704, loupe: { cx: 164, cy: 476, r: 132 }, stmt: 632 },
      read: { x0: 12, x1: 316, y: 704 },
      slots: { tl: { x: 8, y: 16, anchor: 'start' }, two: { x: 320, y: 306, anchor: 'end' } },
      notes: [[8, 306, 'Tap a cell to name it']],
      wrap: { stmt: 47, card: 41 },
    };
  }
  if (L.name === 'tablet') {
    return {
      ...SMALL, small: true, side: true, k: 0.39, cx: 145, cy: 196, tile: { cell: 7, gap: 2 },
      box: { x0: 0, y0: 0, x1: 290, y1: 350 },
      panel: { x0: 304, x1: 588, cx: 446, head: 66, foot: 462, loupe: { cx: 446, cy: 224, r: 132 }, stmt: 394 },
      read: { x0: 12, x1: 286, y: 388 },
      slots: { tl: { x: 12, y: 24, anchor: 'start' }, two: { x: 278, y: 24, anchor: 'end' } },
      notes: [[12, 454, 'Tap or point at any cell to name it']],
      wrap: { stmt: 47, card: 40 },
    };
  }
  return {
    small: false, side: true, k: 0.875, cx: 344, cy: 342, tR: 16.2, pin: { len: 6.4, r: 3.4 }, pd1: { len: 4.8, r: 2.9 }, yL: 12.6, mhc: { len: 5, r: 2.6 },
    box: { x0: 0, y0: 0, x1: 668, y1: 680 },
    panel: { x0: 690, x1: 1124, cx: 907, head: 40, foot: 574, loupe: { cx: 907, cy: 262, r: 196 }, stmt: 504 },
    read: { x0: 690, x1: 1124, y: 574 },
    slots: { tl: { x: 24, y: 40, anchor: 'start' }, tr: { x: 578, y: 40, anchor: 'start' }, bl: { x: 24, y: 600, anchor: 'start' } },
    notes: [[24, 666, 'Tap or point at any cell to name it']],
    wrap: { stmt: 62, card: 54, gloss: 46 },
  };
}

// ======================================================================= module
export default async function mount(fig, ctx) {
  injectCSS();
  const { gsap, h } = ctx;
  ctx.tag('Not to scale');
  ctx.tag('Illustrative');

  // ---- state (survives redraws)
  const S = { mode: 'inflamed', drug: false, focus: null };
  let count = 0;               // cancer cells destroyed, as shown
  let tl = null;               // the running transition
  let away = false;
  let D = null;                // the drawn scene (refs into the SVG)
  // name cards: naming a cell (a tap, click or Enter: a pinned card, not a hover preview) leaves an escape route
  let keepCard = false;
  const names = F.namer(ctx, {
    onChange(rec) {
      stepBack(!!rec);
      if (rec && S.focus && names.pinned) { keepCard = true; chips.set(null); setFocus(null); keepCard = false; }
    },
  });

  // ---- controls: profile switch + hint above the stage
  const top = h('div', { class: 'tme-top' });
  ctx.stage.before(top);
  const seg = ctx.ui.segmented({
    label: 'Tumor immune profile', hideLabel: true, parent: top, value: S.mode,
    options: MODES.map((m) => ({ value: m, label: MODE_LABEL[m] })),
    onChange: (v) => setMode(v),
  });
  top.append(h('span', { class: 'tme-top__hint' }, 'Switch profiles, then try the drug in each.'));


  // ---- controls: drug, reset, outcome badge; captions; escape routes
  const row = h('div', { class: 'tme-row' });
  ctx.controls.append(row);
  const drugBtn = ctx.ui.button({ label: 'Add anti-PD-1', parent: row, onClick: () => runDrug() });
  drugBtn.el.classList.add('tme-drug');
  drugBtn.el.prepend(drugIcon());
  const resetBtn = ctx.ui.button({ label: 'Reset', icon: 'reset', variant: 'ghost', parent: row, onClick: () => reset() });
  const badgeBox = h('span', { class: 'tme-badge' });
  row.append(badgeBox);
  const killLive = h('span', { class: 'visually-hidden', 'aria-live': 'polite' });
  row.append(killLive);

  const capBox = h('div', { class: 'tme-caps' });
  const capLive = h('span', { class: 'visually-hidden', 'aria-live': 'polite' });
  ctx.controls.append(capBox, capLive);
  const capEls = [0, 1, 2, 3, 4, 5].map((i) => {
    const html = ctx.steps[i]?.html || '';
    const el = h('p', { class: 'tme-cap', html: i < 3 ? html.replace(/^(\w+\.)/, '<b>$1</b>') : `<span class="k">With anti-PD-1 · ${MODE_LABEL[MODES[i - 3]]}</span>${html}` });
    capBox.append(el);
    return el;
  });
  let capShown = -1;

  const who = h('div', { class: 'tme-who' });
  const bodyId = ctx.uid('who');
  const whoBtn = h('button', {
    type: 'button', class: 'tme-who__toggle', 'aria-expanded': 'false', 'aria-controls': bodyId,
    html: '<span>Escape routes</span><span class="tme-who__sub">optional layer</span><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  });
  const whoBody = h('div', { class: 'tme-who__body', id: bodyId, hidden: true });
  who.append(whoBtn, whoBody);
  ctx.controls.append(who);
  const chips = ctx.ui.chips({
    label: 'Show one escape route', hideLabel: true, parent: whoBody,
    options: CHIPS.map((c) => ({ value: c.value, label: c.label })),
    onChange: (v) => setFocus(v),
  });
  whoBody.append(h('p', { class: 'tme-note' }, DEAF_NOTE));
  ctx.on(whoBtn, 'click', () => {
    const open = whoBtn.getAttribute('aria-expanded') !== 'true';
    whoBtn.setAttribute('aria-expanded', String(open));
    whoBody.hidden = !open;
    if (!open && S.focus) { chips.set(null); setFocus(null); }
  });

  // ---- off-screen: pause the running transition
  ctx.track({
    pause() { away = true; tl?.pause(); },
    resume() { away = false; if (tl && tl.progress() < 1 && !ctx.reducedMotion) tl.play(); },
    stop() { tl?.kill(); tl = null; },
  });

  // =================================================================== drawing
  function draw(rootEl, L) {
    tl?.kill(); tl = null;
    const G = geometry(L);
    const P = (x, y) => [G.cx + x * G.k, G.cy + y * G.k];
    const lay = (name, parent = rootEl) => F.g(parent, { class: `tme-${name}` });
    D?.later?.cancel();
    D = { L, G, P, root: rootEl, small: [], layer: {}, nest: {}, mhc: {}, guard: {}, actors: [], loose: [], views: {}, labels: {} };

    // ---------------- section: its layers back to front; an escape route lifts the ones it lights above the veil
    const sec = lay('section');
    const Ly = D.layer;
    for (const n of LAYERS) Ly[n] = lay(n, sec);
    D.veil = F.el('rect', { x: G.box.x0, y: G.box.y0, width: G.box.x1 - G.box.x0, height: G.box.y1 - G.box.y0, fill: F.INK.plate, opacity: VEIL, class: 'fk-ground', 'pointer-events': 'none' }, F.g(sec, { class: 'tme-veil' })).parentNode;
    D.sec = sec;
    const ring = (R, n = 120) => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, r = R(a); return P(Math.cos(a) * r, Math.sin(a) * r); });
    D.nestPts = ring(nestR, 96);

    // the stroma: a slice of connective tissue, with loose bundles of collagen running round the nest
    F.el('path', { d: F.polyD(ring(outR), true), fill: F.mix(F.GROUND.stroma, F.COLLAGEN.base, 0.16), stroke: F.mix(F.COLLAGEN.base, F.COLLAGEN.deep, 0.45), 'stroke-width': 1, class: 'fk-ground', 'data-fk-ground': '' }, Ly.stroma);
    // (within the barrier's profile a step paler, so that the T cells piled on the wall are the darkest thing on it)
    F.el('path', { d: F.polyD(ring((a) => outR(a) - 1.5), true), fill: F.mix(F.GROUND.stroma, F.PAPER, 0.45), class: 'fk-ground', 'data-fk-ground': '' }, Ly.pale);
    for (const [a0, a1, t0, t1, w, n, stays] of BUNDLES) {
      const pts = Array.from({ length: 24 }, (_, i) => { const k = i / 23, a = a0 + (a1 - a0) * k, r = nestR(a) + (outR(a) - nestR(a)) * (t0 + (t1 - t0) * k); return P(Math.cos(a) * r, Math.sin(a) * r); });
      F.collagenBand(stays ? Ly.rim : Ly.loose, { pts, width: w * G.k, n: G.small ? Math.min(n, 2) : n, ground: false, seed: Math.round(40 + a0 * 10), emph: 0.7 });
    }

    // the fibroblasts loose in it
    D.spindles = (parent, list, emph, tone = null) => { for (const f of list) { const [x, y] = P(f.x, f.y); hitGroup(parent, 'fibro', f, (gg) => { const cell = F.fibroblast(gg, { x, y, len: f.len * G.k, w: Math.max(4.4, f.w * G.k), ang: f.ang, seed: f.i + 1, emph }); if (tone) cell.recolor(tone); }); } };
    D.spindles(Ly.fib, MODEL.fibs.loose, 'context');
    // the blood vessel and the dendritic cell
    {
      const [x, y] = P(VES.x, VES.y);
      hitGroup(Ly.vessel, 'vessel', VES, (gg) => F.vessel(gg, { x, y, rx: VES.rx * G.k, ry: VES.ry * G.k, wall: Math.max(4.6, 10 * G.k), rbc: 3, seed: 5, emph: 0.75 }));
    }
    {
      const [x, y] = P(MODEL.dc.x, MODEL.dc.y);
      hitGroup(Ly.dc, 'dc', MODEL.dc, (gg) => F.dendritic(gg, { x, y, r: MODEL.dc.r * G.k, arms: 5, seed: 3 }));
    }
    // the cells of the profile shown; the other two profiles' and the wall are drawn when first wanted
    nestOf(S.mode);

    // killer T cells: one group per actor, drawn at (0, 0) and moved by transform, with the drug's caps on it
    for (const A of MODEL.actors) {
      const grp = F.g(Ly.tcell, { 'data-kind': 'tcell', 'data-ref': `t${A.i}` });
      const pd1 = F.g(grp), cell = F.killerT(grp, { x: 0, y: 0, r: G.tR, seed: A.i + 2, hof: HOF[A.i % HOF.length], nucleus: { tone: T_NUC } });
      const caps = [0, 1].map(() => { const c = F.g(grp); drugMark(c, G.yL); return { grp: c, q: { x: 0, y: 0, a: 0 } }; });
      const E = { A, grp, cell, pd1, knobs: {}, caps, q: { x: 0, y: 0, o: 0 } };
      D.actors[A.i] = E;
      const here = () => [G.cx + E.q.x * G.k, G.cy + E.q.y * G.k, G.tR];
      D.small.push({ rec: names.add(grp, { kind: 'tcell', name: () => whoOf('tcell', A).name, gloss: () => whoOf('tcell', A).role, at: here }), at: here, on: () => E.q.o > 0.5 });
    }
    // drug antibodies with nothing to bind (desert)
    for (const l of MODEL.loose) {
      const c = F.g(Ly.free);
      drugMark(c, G.yL);
      D.loose.push({ grp: c, l, q: { x: 0, y: 0, a: 0 } });
    }

    // ---------------- section labels, per state
    const lab = lay('labels');
    buildSectionLabels(lab, G, P);

    // ---------------- panel: one view per state, and the readout
    const panel = lay('panel');
    buildViews(F.g(panel), G, P, L);
    D.read = buildReadout(panel, G);
    // notes
    const notes = lay('notes');
    for (const [x, y, t, anchor] of G.notes) F.note(notes, x, y, t, { anchor });
    notes.style.pointerEvents = 'none';
    lab.style.pointerEvents = 'none';
    panel.style.pointerEvents = 'none';

    snapTo();
    // what the other profiles and the drug show, ahead of the click, in idle moments
    const ahead = [() => viewOf('contactDrug'), () => nestOf('excluded'), wallOf, () => viewOf('barrier'), () => nestOf('desert'), () => viewOf('empty'), () => viewOf('barrierDrug'), () => viewOf('emptyDrug')];
    D.later = F.later(() => { ahead.shift()(); return !ahead.length; });
  }

  /**
   * The nest of a profile, drawn once: its ground, its 28 cancer cells pressed against one another and against the
   * guests and T cells among them, the guests, and the PD-L1 pins, each in a layer of its own, to be lit alone.
   */
  function nestOf(mode) {
    if (D.nest[mode]) return D.nest[mode];
    const { G, P, layer: Ly } = D, lay = MODEL.layout[mode], emph = NEST_EMPH[mode];
    const spot = (b) => { const [x, y] = P(b.x, b.y); return { x, y, r: b.r * G.k }; };
    // its ground: the tumor's tint, close about the cells; within the barrier, all that the wall encloses
    const bed = F.g(Ly.bed);
    const inner = (b) => nestR(Math.atan2(b.y, b.x)) - Math.hypot(b.x, b.y) > b.r + 22;
    F.el('path', { d: mode === 'excluded' ? F.polyD(D.nestPts, true) : [...lay.cancers, ...lay.guests, ...lay.pockets].map((b) => { const q = spot(b); return F.circleD(q.x, q.y, q.r * (inner(b) ? 1.32 : b.kind === 'cancer' ? 0.9 : 0.6)); }).join(''), fill: F.GROUND.tumour, class: 'fk-ground', 'data-fk-ground': '' }, bed);
    const N = D.nest[mode] = { bed, cells: F.g(Ly.nest), guests: F.g(Ly.guests), pinG: F.g(Ly.pins), alive: [], dead: [], pins: [], heads: [], at: [], places: [] };
    const drawn = F.tumourNest(N.cells, { pts: D.nestPts, cells: lay.cancers.map(spot), special: [...lay.guests, ...lay.pockets].map(spot), cell: 34 * G.k, seed: 3, emph, draw: 'cells', ground: false, grow: 1.16, gap: G.small ? 0.8 : 1.6 });
    N.nucleate = drawn.nucleate;
    drawn.cells.forEach((c, i) => {
      const kind = MODEL.hiders.has(i) ? 'hider' : 'cancer', grp = c.handle.grp;
      grp.setAttribute('data-kind', kind); grp.setAttribute('data-ref', `c${i}`);
      N.at[i] = c; N.alive[i] = grp;
      c.handle.body.recolor({ ink: NEST_INK });
      const who = { kind, name: () => whoOf(kind, i).name, gloss: () => whoOf(kind, i).role, at: () => [c.x, c.y, c.r * 0.9] };
      names.add(grp, who);
      // the same cell destroyed, crossfaded with it
      if (MODEL.kills[mode].has(i)) { const X = F.cancerCell(N.cells, { x: c.x, y: c.y, r: c.r * 0.96, seed: c.seed, state: 'apoptotic', emph: DEAD_EMPH }); X.body.recolor({ ink: NEST_INK }); N.dead[i] = X.grp; N.dead[i].setAttribute('data-kind', kind); F.setAutoAlpha(N.dead[i], 0); names.add(N.dead[i], who); }
    });
    N.places = drawn.places;
    N.stand = [...lay.guests.map((g, j) => [g, N.places[j]]), ...lay.out.map((g) => [g, spot(g)])];   // every guest and its place
    for (const [g, q] of N.stand) { const rec = hitGroup(N.guests, g.kind, g, (gg) => drawGuest(gg, g, q, 'context', N, N.pinG)); if (g.kind !== 'tam') D.small.push({ rec, at: () => [q.x, q.y], on: () => mode === S.mode }); }
    for (const [i, angs] of MODEL.pinAng[mode]) {
      const grp = F.g(N.pinG);
      N.heads[i] = angs.map((deg) => { const [x, y] = N.at[i].handle.edge(deg, -0.6); return F.pdl1Pin(grp, { x, y, ang: deg, ...G.pin }).head; });
      N.pins[i] = grp;
    }
    if (mode !== S.mode) for (const q of [N.bed, N.cells, N.guests, N.pinG]) F.setAutoAlpha(q, 0);
    return N;
  }
  /** the barrier: collagen woven close round the nest in four courses over their own shade, and a few outer strands that
   *  run over the T cells caught in it */
  function wallOf() {
    if (D.walled) return;
    D.walled = true;
    const { G, P, layer: Ly } = D, band = (R) => F.polyD(Array.from({ length: 96 }, (_, i) => { const a = (i / 96) * TAU, r = R(a); return P(Math.cos(a) * r, Math.sin(a) * r); }), true);
    F.el('path', { d: band((a) => wallR(a) - 4) + band((a) => nestR(a) - 1), fill: F.mix(F.COLLAGEN.deep, F.COLLAGEN.core, 0.35), 'fill-rule': 'evenodd', class: 'fk-ground', 'data-fk-ground': '' }, Ly.wall);
    for (const [gap, width, seed] of [[-3, 27, 4], [24, 28, 21], [16, 28, 13], [7, 28, 30]]) F.collagenWall(Ly.wall, { pts: D.nestPts, gap: gap * G.k, width: width * G.k, dense: true, ground: false, fibroblasts: 0, seed });
    for (const [d0, d1, r0, r1, n] of [[0.2, 0.6, 0, 5, 1], [0.5, 0.95, 4, -4, 1], [0.99, 1.5, -5, 1, 1], [-0.6, -0.2, 4, -1, 1], [-1.12, -0.68, -4, 3, 1]]) {
      const pts = Array.from({ length: 20 }, (_, i) => { const k = i / 19, a = VA + d0 + (d1 - d0) * k, q = at(a, wallR(a) + r0 + (r1 - r0) * k); return P(q.x, q.y); });
      F.collagenBand(Ly.over, { pts, width: 24 * G.k, n, dense: true, ground: false, seed: Math.round(60 + d0 * 10) });
    }
    D.spindles(Ly.fibWall, MODEL.fibs.wall, 'subject', WALL_FIBRO);
  }
  /** the loose fibroblasts as the barriers route's subject */
  function fibXOf() { if (!D.layer.fibX.firstChild) D.spindles(D.layer.fibX, MODEL.fibs.loose, 'subject'); }
  /** TGF-beta (barriers, suppressive molecules): where it lies in the wall, and in the loose stroma */
  function tgfOf() {
    if (D.tgf) return;
    const { G, P } = D;
    D.tgf = {};
    for (const key of ['loose', 'wall']) {
      const grp = D.tgf[key] = F.g(D.layer.tgf);
      for (const q of MODEL.tgf[key]) { const [x, y] = P(q.x, q.y); F.tgfb(grp, { x, y, a: G.small ? 2 : 3.6, ang: q.rot }); }
    }
  }
  /** suppressive molecules: the low-oxygen core (far from the vessel), lactic acid and adenosine */
  function airOf() {
    if (D.aired) return;
    D.aired = true;
    const { G, P, layer: Ly } = D, core = at(VA + Math.PI, 62), coreR = (a) => 142 * (1 + 0.08 * Math.sin(3 * a + 0.4));
    F.lowOxygen(Ly.air, { pts: Array.from({ length: 72 }, (_, i) => { const a = (i / 72) * TAU; return P(core.x + coreR(a) * Math.cos(a), core.y + coreR(a) * Math.sin(a)); }), compact: G.small });
    const rr = F.rng(17), put = [];
    for (let i = 0; i < 400 && put.length < 32; i++) {
      const q = at(rr() * TAU, Math.sqrt(rr()) * 204);
      if (put.some((o) => Math.hypot(o.x - q.x, o.y - q.y) < 40)) continue;
      const [x, y] = P(q.x, q.y);
      if (put.length % 2) F.lactate(Ly.air, { x, y, r: G.small ? 2.7 : 5.2 });
      else F.adenosine(Ly.air, { x, y, a: G.small ? 3.7 : 6.8, rot: put.length * 41 });
      put.push(q);
    }
  }
  /** a suppressor cell in its place in the nest, pressed by its neighbours; the macrophage reaches between them and carries
   *  PD-L1 (drawn into `pins`) */
  function drawGuest(gg, g, place, emph, N, pins) {
    const G = D.G, o = { x: place.x, y: place.y, flat: place.flat, emph };
    if (g.kind === 'tam') {
      const keep = [-128, -72, 168], r = g.r * G.k * 1.06, cell = tumourMacrophage(gg, { ...o, r, reach: reachOf(place, r, N, keep) });
      for (const deg of keep) { const [x, y] = cell.edge(deg, -0.6); F.pdl1Pin(pins, { x, y, ang: deg, ...G.pin }); }
    } else if (g.kind === 'treg') F.regT(gg, { ...o, r: Math.max(G.tR, g.r * G.k * 0.94), seed: g.i + 1 });
    else F.mdsc(gg, { ...o, r: Math.max(G.tR, g.r * G.k * 0.94), seed: 3 });
  }
  /** where a cell pressed among others can put out two processes: the directions (deg) with most room beyond its faces,
   *  apart from each other and from `keep` */
  function reachOf(place, r, N, keep) {
    const cand = Array.from({ length: 72 }, (_, k) => {
      const deg = k * 5, a = deg * F.D2R;
      let lim = r * 1.05, cl = 1e9;
      for (const f of place.flat || []) { const c = Math.cos(a - f.ang * F.D2R); if (c > 0.05) lim = Math.min(lim, f.d / c); }
      const x = place.x + Math.cos(a) * (lim + r * 0.26), y = place.y + Math.sin(a) * (lim + r * 0.26);
      for (const c of N.at) cl = Math.min(cl, Math.hypot(c.x - x, c.y - y) - c.r);
      for (const q of N.places) if (q !== place) cl = Math.min(cl, Math.hypot(q.x - x, q.y - y) - q.r);
      if (keep.some((q) => angGap(q * F.D2R, a) < 0.5)) cl -= 1e3;
      return { deg, a, cl };
    }).sort((p, q) => q.cl - p.cl);
    return [cand[0], cand.find((q) => angGap(q.a, cand[0].a) > 1.2)].map((q) => q.deg);
  }
  /** the suppressor cells of a profile as an escape route's subject, drawn when first lit */
  function guardsOf(mode) {
    if (D.guard[mode]) return D.guard[mode];
    const N = nestOf(mode), X = D.guard[mode] = { tam: F.g(D.layer.tamX), small: F.g(D.layer.guardX) };
    for (const [g, q] of N.stand) hitGroup(g.kind === 'tam' ? X.tam : X.small, g.kind, g, (gg) => drawGuest(gg, g, q, 'subject', N, gg));
    return X;
  }
  /** what the hiding route shows on a profile's nest, drawn when first lit: class I on every cancer cell that still
   *  displays it (a destroyed cell no longer displays anything), and the hiding cells, bare and deep among pale ones */
  function hideOf(mode) {
    if (D.mhc[mode]) return D.mhc[mode];
    const G = D.G, N = nestOf(mode), X = D.mhc[mode] = { grp: F.g(D.layer.hide), parts: [] };
    const again = (i, emph) => {
      const c = N.at[i], grp = F.g(X.grp), kind = MODEL.hiders.has(i) ? 'hider' : 'cancer', cell = F.cancerCell(grp, { x: c.x, y: c.y, r: c.r, seed: c.seed, flat: c.flat, nucleus: c.nucleus, emph, level: emph === 'subject' ? null : 'S' });
      N.nucleate(emph !== 'subject' && c.kind === 'odd' ? { ...c, r: 20 } : c, cell, emph);   // (the pale ones without their chromatin)
      if (emph !== 'subject') cell.body.recolor({ ink: NEST_INK });
      grp.setAttribute('data-kind', kind);
      names.add(grp, { kind, name: () => whoOf(kind, i).name, gloss: () => whoOf(kind, i).role, at: () => [c.x, c.y, c.r * 0.9] });
      return grp;
    };
    const shown = N.at.map((c, i) => i).filter((i) => !MODEL.hiders.has(i));
    for (const i of shown) X.parts[i] = [again(i, SHOWN_EMPH)];
    for (const i of MODEL.hiders) again(i, 'subject');
    for (const [i, angs] of MODEL.mhcAng(mode)) {
      const grp = F.g(X.grp);
      X.parts[i].push(grp);
      angs.forEach((deg, j) => { const [x, y] = N.at[i].handle.edge(deg, -0.6); F.mhcPin(grp, { x, y, ang: deg, ...G.mhc, role: (i + j) % 3 ? 'pep' : 'hot' }); });
    }
    return X;
  }

  /** PD-1 on the T cells of a profile (the brakes route), drawn when first lit */
  function knobsOf(mode) {
    for (const E of D.actors) {
      const at = MODEL.knobs[mode].get(E.A.i);
      if (!at || E.knobs[mode]) continue;
      const grp = E.knobs[mode] = F.g(E.pd1);
      for (const deg of at) { const [x, y, n] = E.cell.edge(deg, -0.6); F.pd1Pin(grp, { x, y, ang: n, ...D.G.pd1 }); }
    }
  }

  /** a group that a tap, hover or keyboard names (F.namer); fill(g) draws into it. → its record */
  function hitGroup(parent, kind, ref, fill) {
    const grp = F.g(parent, { 'data-kind': kind });
    fill(grp);
    return names.add(grp, { kind, name: () => whoOf(kind, ref).name, gloss: () => whoOf(kind, ref).role });
  }
  /** while a name card is open, a section label whose leader would run on under it steps back whole */
  function stepBack(open) {
    if (!D?.labels) return;
    const p = open ? D.root.querySelector('.fk-card-plate')?.getBBox() : null, under = (w) => {
      const n = w.getTotalLength();
      for (let i = 0; i <= 40; i++) { const q = w.getPointAtLength((n * i) / 40); if (q.x > p.x && q.x < p.x + p.width && q.y > p.y && q.y < p.y + p.height) return true; }
      return false;
    };
    for (const grp of Object.values(D.labels)) for (const lb of grp.querySelectorAll('.fk-label')) { const w = lb.querySelector('.fk-lead'); lb.style.visibility = p && w && under(w) ? 'hidden' : ''; }
  }
  /** a fingertip names the nearest small cell within TOUCH screen px of it: the lymphocytes and the MDSC lie packed against
   *  cancer cells several times their size, of which there are always others to tap */
  const TOUCH = 20;
  function touchSmall(e) {
    const m = e.pointerType === 'touch' || (e.pointerType !== 'mouse' && matchMedia('(pointer: coarse)').matches) ? st.root.getScreenCTM() : null;
    if (!m) return;
    let best = null;
    for (const q of D.small) {
      if (!q.on() || !names.records.includes(q.rec)) continue;
      const [x, y] = q.at(), d = Math.hypot(m.a * x + m.c * y + m.e - e.clientX, m.b * x + m.d * y + m.f - e.clientY);
      if (d <= TOUCH && (!best || d < best.d)) best = { rec: q.rec, d };
    }
    if (!best) return;
    e.stopPropagation();
    if (names.current === best.rec && names.pinned) names.hide(); else names.show(best.rec, { pin: true, say: true });
  }

  // ---------------- labels on the section (only the ones a state needs)
  // Each label sits in a corner of the section box and points at the nearest thing it names whose
  // leader crosses no other cell, so its leader stays short.
  function buildSectionLabels(parent, G, P) {
    // candidate targets (px), each as [x, y, r]
    const pose = (A, mode) => P(A.poses[mode].x, A.poses[mode].y);
    const tCells = (mode) => MODEL.actors.filter((A) => A.poses[mode].o && (mode !== 'excluded' || A !== MODEL.inside) && (mode !== 'inflamed' || A.tgt != null)).map((A) => [...pose(A, mode), G.tR * 0.72]);
    const allT = (mode) => MODEL.actors.filter((A) => A.poses[mode].o).map((A) => [...pose(A, mode), G.tR * 1.1]);
    const cellsAt = (mode, k, keep = () => true) => MODEL.layout[mode].cancers.filter((c) => keep(c.i)).map((c) => [...P(c.x, c.y), c.r * G.k * k]);
    const heads = [...MODEL.pinsOn.inflamed].flatMap((i) => nestOf('inflamed').heads[i]).map(([x, y]) => [x, y, 0]);
    const dead = (mode) => cellsAt(mode, 0.5, (i) => MODEL.kills[mode].has(i));
    const alive = cellsAt('desert', 0.7);
    // the drug's antibodies: a leader stops just short of one, without a dot, which would hide half of it
    const yR = G.yL * 0.6 + 1.5, caps = MODEL.actors.slice(0, 10).flatMap((A) => MODEL.caps.inflamed.get(A.i).map((_, j) => { const [hx, hy] = capPose(A, 'inflamed', j), [x, y] = pose(A, 'inflamed'); return [x + hx, y + hy, yR]; }));
    const wall = Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * TAU, q = at(a, nestR(a) + 2 + WALL * 0.62); return [...P(q.x, q.y), 0]; });
    const loose = MODEL.loose.map((l) => [...P(l.x, l.y), yR]);
    // a leader should not run across another cell it does not name: skip targets whose straight
    // leader passes over a guest, the vessel, the dendritic cell or, in the barrier, a T cell
    const blockersOf = (mode) => [...[...MODEL.layout[mode].guests, ...MODEL.layout[mode].out].map((c) => [...P(c.x, c.y), c.r * G.k]), [...P(MODEL.dc.x, MODEL.dc.y), MODEL.dc.r * G.k * 1.6], [...P(VES.x, VES.y), VES.rx * G.k], ...MODEL.fibs.loose.map((f) => [...P(f.x, f.y), 8 * G.k])];
    // the nearest target whose straight leader crosses no other cell (F.nearestClear)
    const T = (list, more = [], mode = 'inflamed') => F.nearestClear(list, { blockers: [...blockersOf(mode), ...more] });
    const held = tCells('excluded').map(([x, y, r]) => [x, y, r * 1.6]);
    const cd8 = F.tone('cd8').text, brake = F.ROLE.brake.text, drug = F.ROLE.drug.text, ecmInk = F.INK2, cancer = F.tone('cancer').text;
    const specs = G.small ? {
      inflamed: [['tl', 'Killer T cells', null, cd8, T(tCells('inflamed'))], ['two', 'PD-L1 brakes', null, brake, T(heads, allT('inflamed'))]],
      'inflamed-drug': [['tl', 'Drug antibodies', null, drug, T(caps, [...allT('inflamed').map(([x, y, r]) => [x, y, r * 0.8]), ...cellsAt('inflamed', 0.8)]), false], ['two', 'Destroyed cells', null, F.INK.cond, T(dead('inflamed'))]],
      excluded: [['tl', 'Collagen barrier', null, ecmInk, T(wall, held, 'excluded')], ['two', 'Killer T cells', null, cd8, T(tCells('excluded'), [], 'excluded')]],
      'excluded-drug': [['tl', 'Barrier intact', null, ecmInk, T(wall, held, 'excluded')], ['two', 'Capped T cells', null, cd8, T(tCells('excluded'), [], 'excluded')]],
      desert: [['tl', 'Killer T cells', null, cd8, T(tCells('desert'), [], 'desert')], ['two', 'Cancer cells', null, cancer, T(alive, [], 'desert')]],   // (the T cells lie at the top)
      'desert-drug': [['tl', 'Cancer cells', null, cancer, T(alive, [], 'desert')], ['two', 'Unbound drug', null, drug, T(loose, allT('desert'), 'desert'), false]],
    } : {
      inflamed: [['tl', 'Killer T cells', ['inside, among the', 'cancer cells'], cd8, T(tCells('inflamed'))], ['bl', 'PD-L1 brakes', ['on cancer cells', 'near T cells'], brake, T(heads, allT('inflamed'))]],
      'inflamed-drug': [['tl', 'Drug antibodies', ['cap PD-1 on every', 'killer T cell'], drug, T(caps, [...allT('inflamed').map(([x, y, r]) => [x, y, r * 0.8]), ...cellsAt('inflamed', 0.8)]), false], ['bl', 'Destroyed cancer cells', ['the ten that had a', 'T cell beside them'], F.INK.cond, T(dead('inflamed'))]],
      excluded: [['tl', 'Killer T cells', ['stuck at the barrier'], cd8, T(tCells('excluded'), [], 'excluded')], ['bl', 'Collagen barrier', ['laid down by fibroblasts', 'around the tumor'], ecmInk, T(wall, held, 'excluded')]],
      'excluded-drug': [['tl', 'Killer T cells', ['PD-1 capped, but', 'still held back'], cd8, T(tCells('excluded'), [], 'excluded')], ['bl', 'Collagen barrier', ['still in place'], ecmInk, T(wall, held, 'excluded')]],
      desert: [['tl', 'Cancer cells', ['no killer T cells', 'among them'], cancer, T(alive, [], 'desert')], ['tr', 'Killer T cells', ['two, near the', 'blood vessel'], cd8, T(tCells('desert'), [], 'desert')]],
      'desert-drug': [['tl', 'Cancer cells', ['still untouched'], cancer, T(alive, [], 'desert')], ['bl', 'Drug antibodies', ['almost no T cells', 'to bind'], drug, T(loose, [], 'desert'), false]],
    };
    const slots = G.slots;
    const items = [];   // drawn together, measured in one pass (F.labels)
    for (const [key, list] of Object.entries(specs)) {
      const grp = F.g(parent);
      D.labels[key] = grp;
      for (const [slot, name, gloss, fill, to, dot] of list) {
        const s0 = slots[slot];
        items.push([grp, { x: s0.x, y: s0.y, name, gloss: gloss || [], anchor: s0.anchor, fill, to, dot }]);
      }
    }
    F.labels(items);
  }

  /** a cap's pose in its actor's frame (px): [x, y, ang] for cap j in a profile */
  function capPose(A, mode, j) {
    const G = D.G, on = MODEL.caps[mode].get(A.i) || [-60, 120], a = on[j] ?? on[0], [x, y] = F.polar(0, 0, capAt(G.tR, G.yL), a);
    return [x, y, a];
  }

  // ---------------- the panel views (loupe + statement, or an escape-route card and key), each drawn when first wanted
  function buildViews(parent, G, P, L) {
    const Pn = G.panel;
    const view = (key) => { const v = F.g(parent, { class: `tme-view tme-view--${key}` }); D.views[key] = v; return v; };
    D.viewMaker = {};
    // on a phone the loupe sits under the section, without connectors: the header names the ring
    const head = (v, str) => F.caps(v, Pn.cx, Pn.head, G.side ? str : str.replace(/^(One|The) (\w+)/, 'The circled $2'), { anchor: 'middle', fill: F.INK.type2 });
    const statement = (v, name, gloss, fill) => labB.add(v, { x: Pn.x0, y: Pn.stmt, name, gloss: F.wrap(gloss, G.wrap.stmt), fill });
    const LP = Pn.loupe;
    const src = sources(G, P);
    const mk = (key, title, drawFn, stmt) => { D.viewMaker[key] = () => {
      labB = F.labelBatch();   // the view's statement and loupe labels, measured in one pass at its end
      const v = view(key);
      head(v, title);
      const lp = F.loupe(v, { cx: LP.cx, cy: LP.cy, r: LP.r, from: src[key], connector: G.side, layout: L.name });
      drawFn(lp, F.g(v), G);
      statement(v, ...stmt);
      labB.end(); labB = null;
    }; };
    mk('contact', 'One contact, magnified', loupeContact, ['PD-1 bound to PD-L1 is a brake', 'The T cell recognizes its target, but its granules mostly stay inside: few or no kills.', F.ROLE.brake.text]);
    mk('contactDrug', 'One contact, magnified', loupeContactDrug, ['Brake released: killing resumes', 'PD-1 is capped, so PD-L1 has nothing to bind. A granule empties onto the cancer cell.', F.ROLE.pay.text]);
    mk('barrier', 'The barrier, magnified', (lp, labs, g) => loupeBarrier(lp, labs, g, false), ['Collagen keeps the T cells out', 'Killer T cells pile up at the barrier; the cancer cells inside rarely meet them.', F.INK2]);
    mk('barrierDrug', 'The barrier, magnified', (lp, labs, g) => loupeBarrier(lp, labs, g, true), ['Brakes released, barrier intact', 'The drug reaches the T cells at the barrier, but it does not clear the collagen.', F.INK2]);
    mk('empty', 'The tumor surface, magnified', (lp, labs, g) => loupeEmpty(lp, labs, g, false), ['Almost no T cells arrived', 'The cancer cells may display mutated peptides, but almost no killer T cell comes to read them.', F.tone('cancer').text]);
    mk('emptyDrug', 'The tumor surface, magnified', (lp, labs, g) => loupeEmpty(lp, labs, g, true), ['Little for the drug to act on', 'The drug frees T cells from their brakes, and there are almost none here.', F.ROLE.drug.text]);
    for (const c of CHIPS) D.viewMaker[`route-${c.value}`] = () => buildRouteView(view(`route-${c.value}`), c, G);
  }
  /** a panel view, drawn (hidden) when first wanted */
  function viewOf(key) { if (!D.views[key]) { D.viewMaker[key](); setO(D.views[key], 0); } }

  /** where each loupe's source ring sits in the section */
  function sources(G, P) {
    const rng = G.small ? [14, 15, 14] : [27, 33, 27];
    // the contact: the T cell and cancer cell nearest the panel
    const pairs = MODEL.actors.slice(0, 10).map((A) => ({ A, c: MODEL.layout.inflamed.cancers[A.tgt] }));
    const score = G.side ? (q) => q.A.home.x - Math.abs(q.A.home.y - 20) * 0.4 : (q) => q.A.home.y + q.A.home.x * 0.3;
    const best = pairs.sort((p, q) => score(q) - score(p))[0], bx = best.c.x - best.A.home.x, by = best.c.y - best.A.home.y, bd = Math.hypot(bx, by);
    const mid = P(best.A.home.x + (bx / bd) * TR * 0.7, best.A.home.y + (by / bd) * TR * 0.7);
    const contact = { x: mid[0], y: mid[1], r: rng[0] };
    // the barrier: a T cell held at it on the panel's side, the wall, and the first cancer cells behind
    const held = MODEL.actors.filter((A) => A !== MODEL.inside).map((A) => A.poses.excluded).sort((p, q) => angGap(p.a, -0.42) - angGap(q.a, -0.42))[0];
    const bq = at(held.a, nestR(held.a) + 33), bp = P(bq.x, bq.y);
    const barrier = { x: bp[0], y: bp[1], r: rng[1] };
    // the surface: a cancer cell on the edge of the nest nearest the panel
    const edge = MODEL.layout.desert.cancers.slice().sort((p, q) => (G.side ? q.x - p.x : q.y - p.y + (q.x - p.x) * 0.2))[0];
    const ea = Math.atan2(edge.y, edge.x), eq = at(ea, nestR(ea) - 4), ep = P(eq.x, eq.y);
    const empty = { x: ep[0], y: ep[1], r: rng[2] };
    return { contact, contactDrug: contact, barrier, barrierDrug: barrier, empty, emptyDrug: empty };
  }

  // ---- loupe contents, in px about the lens's centre: molecules at the same number of nm across the lens in every
  // layout (48), so their places are given in nm; a label's offsets are px, one pair per layout ([desktop, small]).
  const NM = 48;
  let labB = null;   // a view's label batch (F.labelBatch), while it is drawn
  const pick = (G, pair) => (G.small ? pair[1] : pair[0]);
  /** a label at px offset `d` (a pair per layout; null leaves it out) from the point q of the lens */
  function pl(lp, labs, G, q, d, o) {
    const off = pick(G, d);
    if (!off) return null;
    const [x, y] = lp.map(q[0] + off[0], q[1] + off[1]);
    return labB.add(labs, { x, y, ...o });
  }
  /** a cell's name in capitals, on its cytoplasm */
  const cellName = (lp, labs, q, str, entity, anchor = 'middle') => { const [x, y] = lp.map(q[0], q[1]); return F.caps(labs, x, y, str, { anchor, fill: F.tone(entity).text }); };
  /** the same in the small lens, where capitals would not fit */
  const smallName = (lp, labs, G, q, str, entity) => pl(lp, labs, G, q, [null, [0, 0]], { gloss: str, anchor: 'middle', glossFill: F.tone(entity).text });
  /** the ground of a contact, its cleft a little below the middle so that the T cell's side has room */
  function contactOf(lp, top, down = 0) {
    const r = lp.R, s = (2 * r) / NM;
    return { s, r, C: F.contactGround(lp.inner, { box: [-r, -r, r, r], s, top, bottom: 'cancer', round: r, y: r > 150 ? 0.055 * r : down, wave: 0.35 * s, cleft: top ? null : F.mix(F.GROUND.stroma, F.INK.paper, 0.35) }) };
  }

  function loupeContact(lp, labs, G) {
    const { s, r, C } = contactOf(lp, 'cd8', 0.03 * lp.R), p = lp.inner;
    const xr = -9.8 * s, xp = (G.small ? 3.7 : 4.6) * s, xi = (G.small ? 20 : 15.2) * s;
    F.mhc1(p, { ...C.foot('bottom', xr), s, peptide: 'neo', labels: false });
    F.tcr(p, { ...C.foot('top', xr), s, labels: false });
    const pd = F.pd1(p, { ...C.foot('top', xp), s, labels: false }), li = F.pdl1(p, { ...C.foot('bottom', xp), s, labels: false });
    // the brake signal inside the T cell
    F.chip(p, { x: xp, y: C.at(xp).yChip + (G.small ? 3 : 0), r: 1.1 * s, sign: -1 });
    // granules, held back: deep in the T cell; in the small lens beside the brake's sign
    const gran = G.small ? [[40.5, -84, 8], [57, -86, 6.8]] : [[-24.5, -133, 14.3], [4.9, -141.7, 11.8]];
    gran.forEach(([x, y, q], i) => F.granule(p, { x, y, r: q, seed: i ? 8 : 3 }));
    // interferon-gamma crossing the cleft to the cancer cell
    const y0 = C.at(xi).yTf, y1 = C.at(xi).yBf;
    F.arrow(p, [[xi, y0 + 1.2 * s], [xi, y1 - 0.9 * s]], { color: F.INK.lead, w: 1, head: 6 });
    for (const [dx, k] of G.small ? [[0.6, 0.36], [-0.7, 0.57], [0.5, 0.78]] : [[-0.7, 0.2], [0.8, 0.45], [-0.5, 0.7]]) F.ifng(p, { x: xi + dx * s, y: y0 + (y1 - y0) * k, r: 0.82 * s });
    // labels (in the small lens a cell's name is one line of its own colour, and interferon-gamma's stands in the cleft)
    if (!G.small) { cellName(lp, labs, [0, -r + 28], 'Killer T cell', 'cd8'); cellName(lp, labs, [0, r - 16], 'Cancer cell', 'cancer'); }
    else { smallName(lp, labs, G, [-22, -0.86 * r], 'T cell', 'cd8'); smallName(lp, labs, G, [10.6 * s, C.yB + C.th / 2 + 15], 'cancer cell', 'cancer'); }
    const yl = C.yT - C.th / 2;
    pl(lp, labs, G, [xr, yl], [[-5, -21], [3, -14.5]], { gloss: 'T-cell receptor', anchor: 'middle' });
    pl(lp, labs, G, [xi, G.small ? y0 : yl], [[-14, -10], [-5, 17]], { gloss: 'interferon-γ', anchor: G.small ? 'end' : 'middle' });
    if (G.small) pl(lp, labs, G, [24, -99], [null, [0, 0]], { gloss: 'granules held back', anchor: 'middle' });
    else pl(lp, labs, G, [24.5, -139], [[0, -8], null], { gloss: ['granules,', 'held back'] });
    pl(lp, labs, G, pd.at.side, [[14, 0], [10, 6]], { name: 'PD-1', fill: F.ROLE.ink.text });
    pl(lp, labs, G, li.at.igc, [[24, 8], [17, 8]], { name: 'PD-L1', fill: F.ROLE.brake.text });
    pl(lp, labs, G, [xr, C.yB + C.th / 2], [[8, 17], [24, 15]], { gloss: ['mutated peptide', 'on MHC class I'], anchor: 'middle', glossFill: F.ROLE.hot.text });
  }

  function loupeContactDrug(lp, labs, G) {
    const r = lp.R, s = (2 * r) / NM, p = lp.inner, box = [-r, -r, r, r];
    // the cleft lies low, so that a granule fused with the T cell's membrane has room above it
    const y = (G.small ? 0.07 : 0.1) * r, C = F.contactGround(p, { box, s, top: 'cd8', bottom: 'cancer', round: r, y }), th = C.th;
    const xr = -13.4 * s, xg = (G.small ? 0.1 : 1.6) * s, xl = 5 * s, xp = 12 * s;
    const sac = F.fusedGranule(p, { band: C.top, x: xg, rx: 3.3 * s, ry: 2.2 * s, open: 3.3 * s, neck: 0.06 * th, held: 6, s: 0.25 * s, run: 15.4 * s, spread: 2 * s, lane: [xg - 4 * s, xl - 1.4 * s] });
    F.mhc1(p, { x: xr, y: C.yBf, dir: -1, s, peptide: 'neo', labels: false });
    F.tcr(p, { x: xr, y: C.yTf, dir: 1, s, labels: false });
    // PD-L1 left unbound; PD-1 capped by the drug antibody
    const li = F.pdl1(p, { x: xl, y: C.yBf, dir: -1, s, flip: true, labels: false });
    const pd = F.pd1(p, { x: xp, y: C.yTf, dir: 1, s, flip: true, labels: false });
    const ab = F.igg(p, { on: pd, s, labels: false });
    if (!G.small) { cellName(lp, labs, [-0.752 * r, -0.6 * r], 'Killer T cell', 'cd8', 'start'); cellName(lp, labs, [0, r - 16], 'Cancer cell', 'cancer'); }
    else { smallName(lp, labs, G, [-10.7 * s, -0.7 * r], 'T cell', 'cd8'); smallName(lp, labs, G, [10.4 * s, C.yB + th / 2 + 15], 'cancer cell', 'cancer'); }
    const yl = C.yT - th / 2, yb = C.yB + th / 2;
    if (!G.small) labB.add(labs, { x: G.panel.x1, y: G.panel.loupe.cy - 0.86 * r, name: 'Granule', gloss: ['empties'], anchor: 'end', fill: F.ROLE.pay.text, to: lp.map(...sac.near(r, -0.9 * r)) });
    pl(lp, labs, G, [xp, yl], [[13, -25], [-3, -23]], { name: 'PD-1', gloss: 'capped', anchor: 'middle', fill: F.ROLE.ink.text });
    pl(lp, labs, G, [xl, yb], [[16, 18], null], { name: 'PD-L1', gloss: 'unbound', anchor: 'middle', fill: F.ROLE.brake.text });
    if (G.small) pl(lp, labs, G, li.at.igc, [null, [14, 12]], { name: 'PD-L1', fill: F.ROLE.brake.text });
    pl(lp, labs, G, [xl, yb], [[-30, 17], [-23, 15]], { gloss: ['perforin,', 'granzymes'], anchor: 'end', glossFill: F.ROLE.pay.text });
    drugName(lp, labs, G, 'anti-PD-1', ab, 'fab2');
  }
  /** the drug's name outside the lens, at its lower right, tied to the end of the antibody that faces it */
  function drugName(lp, labs, G, gloss, ab, end) {
    const gl = [].concat(gloss), y = G.panel.loupe.cy + lp.R - (G.small ? 14 : 18) - (gl.length - 1) * 16;
    labB.add(labs, { x: G.panel.x1, y, name: 'Drug', gloss: gl, anchor: 'end', fill: F.ROLE.drug.text, to: lp.map(...ab.at[end]) });
  }

  function loupeBarrier(lp, labs, G, drug) {
    const p = lp.inner, r = lp.R, u = r / 100;
    // outside (above): the stroma; the wall, woven; inside (below): the nest, cell to cell
    F.el('rect', { x: -r, y: -r, width: 2 * r, height: 2 * r, fill: F.mix(F.GROUND.stroma, F.COLLAGEN.base, 0.16), class: 'fk-ground' }, p);
    // the wall arches as the rim of the nest does: its middle line lies at mid(x)
    const mid = (x) => (2 + 13 * (x / 100) ** 2), wh = 44, slope = (x) => Math.atan((26 * x) / 10000) / F.D2R;
    const line = Array.from({ length: 31 }, (_, i) => { const x = -112 + (224 * i) / 30; return [x, mid(x)]; }), px = ([x, y]) => [x * u, y * u];
    F.tumourNest(p, { pts: [...line.map(([x, y]) => px([x, y + wh / 2 - 5])), px([118, 124]), px([-118, 124])], cell: 22 * u, seed: 11, emph: 0.8, draw: 'cells', dividing: 0 });
    F.collagenBand(p, { pts: line.map(px), width: wh * u, scale: 1.9 * (r / 196), dense: true, seed: 6 });
    F.fibroblast(p, { x: -46 * u, y: (mid(-46) + 8) * u, len: 62 * u, w: 12 * u, ang: slope(-46), seed: 2, emph: 'subject' });
    F.fibroblast(p, { x: 54 * u, y: (mid(54) + 1) * u, len: 56 * u, w: 11.5 * u, ang: slope(54) - 3, seed: 7, emph: 'subject' });
    const free = (x, y, ang) => F.tgfb(p, { x: x * u, y: y * u, a: 2.3 * u, ang });
    for (const [x, dy, a] of [[-84, -5, 20], [2, 11, -30], [86, 8, 60], [16, -13, 75]]) free(x, mid(x) + dy, a);
    // killer T cells crowded on the wall's outer face, flat where they rest on it and on one another; with the drug, a cap
    // on each whose outer face is in sight
    const crowd = (G.small ? [[-27, 0, 14.6, -140, -120], [1.5, 0, 15.4, null, 165], [30, 0, 14.4, -40, -50], [-12, 1, 14.2, -112, -160], [16, 1, 14.6, -62, -85]]
      : [[-37, 0, 14.5, -140, -120], [-9.5, 0, 15.5, null, 170], [19, 0, 14.6, null, -70], [46.5, 0, 14.6, -58, 35], [-23, 1, 14.2, -120, -165], [6.5, 1, 14.8, -84, -100], [33, 1, 14, -52, 140]])
      .map(([x, row, q, cap, hof]) => ({ x, y: mid(x) - wh / 2 - q + 1.5 - row * 25, row, q, cap, hof }));
    crowd.forEach((c, i) => {
      const { x, y, q } = c, flat = crowd.flatMap((o) => { const d = Math.hypot(o.x - x, o.y - y); return o !== c && d < (q + o.q) * 1.06 ? [{ ang: Math.atan2(o.y - y, o.x - x) / F.D2R, d: ((d * q) / (q + o.q) - 0.5) * u }] : []; });
      if (!c.row) flat.push({ ang: 90 + slope(x), d: (q + 0.6) * u });
      const t = F.killerT(p, { x: x * u, y: y * u, r: q * 1.06 * u, seed: i + 3, flat, hof: c.hof });
      if (drug && c.cap != null) { const L = G.small ? 11 : 16.5, [hx, hy] = F.polar(x * u, y * u, capAt(q * 1.06 * u, L), c.cap); drugMark(F.g(p, { transform: `translate(${F.fx(hx)} ${F.fx(hy)}) rotate(${c.cap})` }), L); }
    });
    cellName(lp, labs, [0, -r + (drug ? 22 : 30)], 'Killer T cells', 'cd8');
    // the names stand clear of the drawing, each tied to its part
    const nm = (q, d, str, to, anchor) => pl(lp, labs, G, [q[0] * u, q[1] * u], d, { gloss: str, to: to && lp.map(to[0] * u, to[1] * u), anchor });
    nm([-87, -37], [[0, 0], [-1, 0]], 'collagen', [-74, mid(-74) - 13], 'start');
    nm([92, -25], [[0, 0], [-1, 0]], 'fibroblast', [71, mid(71) + 1], 'end');
    // (TGF-beta is free between the cells too: its name stands beside one)
    free(-70, -61, 0);
    nm([-63, -61], [[2, 4], [1, 4]], 'TGF-β', null, 'start');
    const [ex, ey] = [G.panel.x1, G.panel.loupe.cy + r + (G.small ? 6 : -4)];
    F.caps(labs, ex, ey, 'Cancer cells', { anchor: 'end', fill: F.tone('cancer').text });
    F.leader(labs, [[ex - (G.small ? 40 : 44), ey - 13], lp.map(52 * u, 58 * u)]);
  }

  function loupeEmpty(lp, labs, G, drug) {
    const { s, r, C } = contactOf(lp, null), p = lp.inner;
    // the peptides the cancer cell displays, one of them mutated, held out to nobody
    const xs = G.small ? [[-13.2, -5], [-3.4, 2], [7.4, -3]] : [[-14.8, -5], [-5.2, 2], [3.6, -3], [13.9, 6]];   // nm, and how far each leans
    xs.forEach(([x, lean], i) => { const q = C.foot('bottom', x * s); F.mhc1(F.g(p, { transform: `rotate(${lean} ${F.fx(q.x)} ${F.fx(q.y)})` }), { ...q, s, peptide: i === 1 ? 'neo' : 'self', labels: false }); });
    const ab = drug ? F.igg(p, { at: G.small ? [13.6 * s, -5 * s] : [12.6 * s, -10.4 * s], s, k: 0.6, fab1: -40, fab2: 44, fc: 176, variant: 'drug', labels: false }) : null;
    if (G.small) smallName(lp, labs, G, [-4, r - 13], 'cancer cell', 'cancer'); else cellName(lp, labs, [0, r - 16], 'Cancer cell', 'cancer');
    pl(lp, labs, G, [(drug ? -5 : 0) * s, -0.5 * r], [[0, 0], [0, 0]], { name: 'No killer T cell', gloss: ['nothing reads', 'the peptides'], anchor: 'middle', fill: F.tone('cd8').text });
    pl(lp, labs, G, [-5.2 * s, C.yB + C.th / 2], [[-10, 17], [-8, 15]], { gloss: ['mutated peptide', 'on MHC class I'], anchor: 'middle', glossFill: F.ROLE.hot.text });
    pl(lp, labs, G, [(G.small ? 7.4 : 9.1) * s, C.yB + C.th / 2], [[0, 17], [2, 15]], { gloss: G.small ? ['self', 'peptide'] : 'self peptides', anchor: 'middle' });
    if (drug && G.small) drugName(lp, labs, G, ['no T cell', 'here to bind'], ab, 'fcEnd');
    else if (drug) pl(lp, labs, G, ab.at.fcEnd, [[0, 20], null], { name: 'Drug', gloss: 'no T cell here to bind', anchor: 'middle', fill: F.ROLE.drug.text });
  }

  // ---- an escape route: its card and a key of what it lights in the section, drawn at a scale
  // where the marks read. Beside the section the block sits centred between the header and the readout; on a phone the card
  // stands under its header, and the key fills what is left above the readout, its icons as large as fit
  function buildRouteView(v, chip, G) {
    const Pn = G.panel, C = G.small, phone = C && !G.side;
    const title = F.caps(v, Pn.x0, Pn.head, `Escape route · ${chip.label}`, { fill: F.INK.type2 }), wide = title.getBBox().width;
    if (wide > Pn.x1 - Pn.x0) title.setAttribute('x', F.fx(Pn.x1 - wide));   // the longest starts a little to the left, on a tablet
    const lh = C ? 19 : 23, card = F.wrap(chip.card, G.wrap.card);
    const rows = routeKey(chip.value), few = rows.length < 3, sum = (list) => list.reduce((p, q) => p + q, 0);
    // the key at an icon scale: the glosses take the width the icons leave
    const keyAt = (s) => {
      const iconW = 49 * s - (C ? 2.5 : 0), gloss = rows.map((r) => F.wrap(r.gloss, C ? Math.floor((Pn.x1 - Pn.x0 - iconW) / 5.6) : G.wrap.gloss));
      return { s, iconW, gloss, rowH: gloss.map((gl) => Math.max((few ? 48 : 36) * s, 17 + gl.length * 16)) };
    };
    let K = keyAt(phone ? (few ? 1.8 : 1.35) : C ? 0.95 : few ? 1.85 : 1.6), gapCard = C ? 18 : 34, gapRow = C ? 10 : 20, y;
    if (phone) {
      y = Pn.head + 30;
      const room = Pn.foot - 30 - (y + (card.length - 1) * lh), free = () => room - sum(K.rowH) - gapCard - gapRow * (rows.length - 1);
      while (K.s > 0.95 && free() < 0) K = keyAt(Math.max(0.95, K.s - 0.05));
      const more = Math.max(0, free()) / rows.length;
      gapCard += Math.min(28, more); gapRow += Math.min(20, more);
    } else y = Math.max(Pn.head + (C ? 32 : 48), (Pn.head + Pn.foot) / 2 - (card.length * lh + gapCard + sum(K.rowH) + gapRow * (rows.length - 1)) / 2 + (C ? 4 : 8));
    const { s, iconW, rowH } = K;
    F.lines(v, Pn.x0, y, card, C ? 'fk-body' : 'fk-body-l', { lh, fill: F.INK.type });
    y += (card.length - 1) * lh + gapCard;
    const B = F.labelBatch();   // the rows' labels measured in one pass
    rows.forEach((r, i) => {
      const gl = K.gloss[i], textH = 17 + gl.length * 16, mid = y + rowH[i] / 2;
      r.icon(v, Pn.x0 + iconW / 2 - (C ? 6 : 10), mid, s);
      B.add(v, { x: Pn.x0 + iconW, y: mid - textH / 2 + 12, name: r.name, gloss: gl, fill: r.fill || F.INK.type });
      y += rowH[i] + gapRow;
    });
    B.end();
  }
  const TGF_TEXT = F.tone('mdsc', 'subject').text;   // olive, the suppressive molecules' and the suppressor cell's
  const tgfIcon = (p, x, y, s) => { F.tgfb(p, { x: x - 5 * s, y: y + 8 * s, a: 4.2 * s, ang: -14 }); F.tgfb(p, { x: x + 5 * s, y: y - 9 * s, a: 3.8 * s, ang: 16 }); };
  function routeKey(route) {
    const cell = (fn) => (p, x, y, s) => fn(p, x, y, s);
    switch (route) {
      case 'hiding': return [
        { name: 'Displays MHC class I', gloss: 'its own peptides, some mutated (red): killer T cells can detect it', icon: cell((p, x, y, s) => { const c = F.cancerCell(p, { x, y, r: 14.5 * s, seed: 4, emph: 0.5 }); [-90, -18, 54, 126, 198].forEach((deg, i) => { const [px, py, n] = c.edge(deg, -0.4); F.mhcPin(p, { x: px, y: py, ang: n, len: 3.6 * s, r: 2 * s, role: i % 3 === 1 ? 'hot' : 'pep' }); }); }) },
        { name: 'Hiding cancer cell', gloss: 'no MHC class I: killer T cells miss it', fill: F.tone('cancer').text, icon: cell((p, x, y, s) => F.cancerCell(p, { x, y, r: 14.5 * s, seed: 9, emph: 'subject' })) },
      ];
      case 'brakes': return [
        { name: 'PD-L1', gloss: 'on cancer cells and macrophages', fill: F.ROLE.brake.text, icon: cell((p, x, y, s) => { const c = F.cancerCell(p, { x, y, r: 13.5 * s, seed: 6, emph: 0.5 }); for (const deg of [-90, -30, 30, 90, 150, 210]) { const [px, py, n] = c.edge(deg, -0.4); F.pdl1Pin(p, { x: px, y: py, ang: n, len: 4 * s, r: 2.8 * s }); } }) },
        { name: 'Killer T cells', gloss: 'carry PD-1, the receptor PD-L1 binds', fill: F.tone('cd8').text, icon: cell((p, x, y, s) => { const t = F.killerT(p, { x, y, r: 13 * s, seed: 2 }); for (const a of [-70, -10, 50, 110, 170, 230]) { const [px, py, n] = t.edge(a, 0); F.pd1Pin(p, { x: px, y: py, ang: n, len: 5 * s, r: 2.6 * s }); } }) },
      ];
      case 'guards': return [
        { name: 'Regulatory T cell', gloss: 'suppresses nearby killer T cells', fill: F.tone('treg', 'subject').text, icon: cell((p, x, y, s) => F.regT(p, { x, y, r: 13.5 * s, emph: 'subject' })) },
        { name: 'MDSC', gloss: 'myeloid-derived suppressor cell; starves and suppresses T cells', fill: F.tone('mdsc', 'subject').text, icon: cell((p, x, y, s) => F.mdsc(p, { x, y, r: 14 * s, emph: 'subject' })) },
        { name: 'Tumor-associated macrophage', gloss: 'often in a wound-healing state; helps the tumor build vessels', fill: F.tone('macrophage', 'subject').text, icon: cell((p, x, y, s) => tumourMacrophage(p, { x: x - s, y, r: 15.5 * s, reach: [-38, 118], emph: 'subject' })) },
      ];
      case 'walls': return [
        { name: 'Cancer-associated fibroblasts', gloss: 'deposit the collagen', fill: F.INK2, icon: cell((p, x, y, s) => F.fibroblast(p, { x, y, len: 42 * s, w: 10 * s, ang: -20, emph: 'subject' })) },
        { name: 'Collagen', gloss: 'fibers around the tumor', fill: F.INK2, icon: cell((p, x, y, s) => F.collagenBand(p, { x0: x - 20 * s, y0: y, x1: x + 20 * s, y1: y, width: 20 * s, n: 4, wave: 5 * s, dense: true, ground: false, seed: 3 })) },
        { name: 'TGF-β', gloss: 'transforming growth factor beta; drives fibroblasts to lay down collagen and also suppresses T\u00A0cells', fill: TGF_TEXT, icon: cell((p, x, y, s) => tgfIcon(p, x, y, s)) },
      ];
      default: return [
        { name: 'Low oxygen', gloss: 'the dotted zone, far from the blood vessel', icon: cell((p, x, y, s) => F.lowOxygen(p, { x, y, r: 14 * s })) },
        { name: 'Lactic acid', gloss: 'an acid that cancer cells release', fill: F.ROLE.plum.text, icon: cell((p, x, y, s) => { F.lactate(p, { x: x - 6 * s, y: y - 5 * s, r: 4.6 * s }); F.lactate(F.g(p, { transform: `rotate(75 ${F.fx(x + 6 * s)} ${F.fx(y + 6 * s)})` }), { x: x + 6 * s, y: y + 6 * s, r: 4.6 * s }); }) },
        { name: 'Adenosine', gloss: 'a signal that slows T cells down', fill: F.INK.cond, icon: cell((p, x, y, s) => F.adenosine(p, { x, y, a: 8.8 * s, rot: -14 })) },
        { name: 'TGF-β', gloss: 'transforming growth factor beta, a signal that suppresses T cells', fill: TGF_TEXT, icon: cell((p, x, y, s) => tgfIcon(p, x, y, s)) },
      ];
    }
  }

  // ---------------- readout: cancer cells destroyed, with one tile per cancer cell
  function buildReadout(parent, G) {
    const { x0, x1, y } = G.read, grp = F.g(parent, { class: 'tme-read' });
    F.caps(grp, x0, y, 'Cancer cells destroyed', { fill: F.INK.type2 });
    const num = G.small
      ? F.text(grp, x1, y + 38, '', 'fk-read fk-num', { anchor: 'end' })
      : F.text(grp, x0, y + 46, '', 'fk-read fk-num');
    const t = G.small ? { x: x0, y: y + 12, ...G.tile } : { x: x0 + 168, y: y + 14, cell: 12, gap: 3 };
    const tiles = F.tally(grp, { ...t, cols: 14, groups: [{ n: 0, role: 'cond' }, { n: 28, role: 'empty' }] });
    const set = (n) => { num.textContent = `${n} / 28`; tiles.set(n); };
    set(0);
    return { set };
  }

  // =================================================================== state → picture
  const viewKey = (s) => (s.focus ? `route-${s.focus}` : `${{ inflamed: 'contact', excluded: 'barrier', desert: 'empty' }[s.mode]}${s.drug ? 'Drug' : ''}`);
  const labelKey = (s) => (s.focus ? null : `${s.mode}${s.drug ? '-drug' : ''}`);

  function targets(s) {
    const ex = s.mode === 'excluded', kills = s.drug ? MODEL.kills[s.mode] : new Set(), lit = (n) => !!s.focus && LIT[s.focus].includes(n);
    const layer = Object.fromEntries(LAYERS.map((n) => [n, 1]));
    for (const n of ['pale', 'wall', 'fibWall', 'over']) layer[n] = ex ? 1 : 0;
    if (s.focus === 'hiding') layer.pins = 0;   // (class I alone stands on the cells, or its pins and PD-L1's read as one kind)
    layer.loose = ex ? 0 : 1; layer.fib = ex || lit('fibX') ? 0 : 1; layer.fibX = !ex && lit('fibX') ? 1 : 0;
    for (const n of ['tamX', 'guardX', 'hide', 'tgf', 'air']) layer[n] = lit(n) ? 1 : 0;
    return {
      layer, veil: s.focus ? 1 : 0, kills,
      pins: new Set([...MODEL.pinsOn[s.mode]].filter((i) => !kills.has(i))),
      T: MODEL.actors.map((A) => A.poses[s.mode]),
      caps: MODEL.actors.map((A) => (s.drug && A.poses[s.mode].o ? MODEL.caps[s.mode].get(A.i).length : 0)),   // how many each shows
      loose: s.drug && s.mode === 'desert' ? 1 : 0,
      pd1: s.focus === 'brakes' && !s.drug ? 1 : 0,   // with the drug, its caps stand there instead
      view: viewKey(s),
      labels: labelKey(s),
      count: kills.size,
    };
  }
  /** what a state needs that is drawn only when first wanted: its profile's nest, its panel view, a route's own cells and marks */
  function drawFor(s) {
    nestOf(s.mode);
    if (s.mode === 'excluded') wallOf();
    viewOf(viewKey(s));
    if (s.focus === 'hiding') hideOf(s.mode);
    if (s.focus === 'walls' || s.focus === 'air') tgfOf();
    if (s.focus === 'air') airOf();
    if (s.focus === 'walls') fibXOf();
    if (s.focus === 'brakes' || s.focus === 'guards') guardsOf(s.mode);
    if (s.focus === 'brakes' && !s.drug) knobsOf(s.mode);
    for (const E of D.actors) for (const m of MODES) if (E.knobs[m]) setO(E.knobs[m], m === s.mode ? 1 : 0);
    for (const m of MODES) {   // these stand on the profile shown
      const on = m === s.mode ? 1 : 0;
      if (D.mhc[m]) setO(D.mhc[m].grp, on);
      if (D.guard[m]) { setO(D.guard[m].tam, on); setO(D.guard[m].small, on); }
    }
    if (D.tgf) { setO(D.tgf.wall, s.mode === 'excluded' ? 1 : 0); setO(D.tgf.loose, s.mode === 'excluded' ? 0 : 1); }
  }
  /** the layers in their order, those that the route lights above the veil; the one that holds the keyboard's focus stays
   *  where it is and the others move about it, or it would lose the focus */
  function stack(focus) {
    const lit = focus ? LIT[focus] : [], of = (on) => LAYERS.filter((n) => lit.includes(n) === on).map((n) => D.layer[n]);
    const order = [...of(false), D.veil, ...of(true)], k = order.findIndex((el) => el.contains(document.activeElement));
    order.forEach((el, i) => { if (i < k) D.sec.insertBefore(el, order[k]); else if (i > k) D.sec.append(el); });
  }
  /** a nest's cells and pins set to a state at once (a profile that is about to appear) */
  function setNest(N, tg) {
    N.alive.forEach((el, i) => { setO(el, tg.kills.has(i) ? 0 : 1); if (N.dead[i]) setO(N.dead[i], tg.kills.has(i) ? 1 : 0); if (N.pins[i]) setO(N.pins[i], tg.pins.has(i) ? 1 : 0); });
  }

  const opNow = (el) => { const v = el.style.opacity; return v === '' ? 1 : parseFloat(v); };
  const setO = (el, v) => F.setAutoAlpha(el, v);   // gsap.set's autoAlpha, without its read of the current value
  function fade(T, el, v, pos, dur = 0.5) {
    if (!el) return;
    if (Math.abs(opNow(el) - v) < 1e-3 && (v > 0 || el.style.visibility === 'hidden')) return;
    T.to(el, { autoAlpha: v, duration: dur, ease: EASE_FADE }, pos);
  }
  const paintActor = (E) => { E.grp.setAttribute('transform', `translate(${F.fx(D.G.cx + E.q.x * D.G.k)},${F.fx(D.G.cy + E.q.y * D.G.k)})`); E.grp.style.opacity = E.q.o; E.grp.style.visibility = E.q.o < 0.01 ? 'hidden' : ''; };
  const paintCap = (c) => c.grp.setAttribute('transform', `translate(${F.fx(c.q.x)},${F.fx(c.q.y)}) rotate(${F.fx(c.q.a)})`);
  const paintLoose = (l) => l.grp.setAttribute('transform', `translate(${F.fx(D.G.cx + l.q.x * D.G.k)},${F.fx(D.G.cy + l.q.y * D.G.k)}) rotate(${F.fx(l.q.a)})`);

  /** jump to the current state (after a redraw) */
  function snapTo() {
    drawFor(S);
    const tg = targets(S);
    for (const [n, v] of Object.entries(tg.layer)) setO(D.layer[n], v);
    stack(S.focus);
    setO(D.veil, tg.veil);
    for (const m of MODES) if (D.nest[m]) { const N = D.nest[m], on = m === S.mode ? 1 : 0; for (const q of [N.bed, N.cells, N.guests, N.pinG]) setO(q, on); if (on) setNest(N, tg); }
    D.mhc[S.mode]?.parts.forEach((els, i) => els.forEach((el) => setO(el, tg.kills.has(i) ? 0 : 1)));
    MODEL.actors.forEach((A, i) => {
      const E = D.actors[i];
      Object.assign(E.q, tg.T[i]);
      paintActor(E);
      setO(E.pd1, tg.pd1);
      E.caps.forEach((c, j) => { const [x, y, a] = capPose(A, S.mode, j); Object.assign(c.q, { x, y, a }); paintCap(c); setO(c.grp, j < tg.caps[i] ? 1 : 0); });
    });
    D.loose.forEach((l) => { Object.assign(l.q, { x: l.l.x, y: l.l.y, a: l.l.rot }); paintLoose(l); setO(l.grp, tg.loose); });
    for (const [k, v] of Object.entries(D.views)) setO(v, k === tg.view ? 1 : 0);
    for (const [k, v] of Object.entries(D.labels)) setO(v, k === tg.labels ? 1 : 0);
    count = tg.count;
    D.read.set(count);
  }

  /** animate from what is on screen to state s (profile switch, reset, focus) */
  function transition(s) {
    tl?.kill();
    const prev = { ...S };
    Object.assign(S, s);
    if (!keepCard) names.hide();
    const tg = targets(S);
    const T = gsap.timeline({ paused: true });
    const moving = prev.mode !== S.mode;
    drawFor(S);
    // words out first
    for (const [k, v] of Object.entries(D.labels)) if (k !== tg.labels) fade(T, v, 0, 0, 0.25);
    for (const [k, v] of Object.entries(D.views)) if (k !== tg.view) fade(T, v, 0, 0, 0.35);
    // the veil and what the route lifts above it (the order is put back once the veil has gone)
    if (S.focus) stack(S.focus);
    fade(T, D.veil, tg.veil, 0.05, 0.6);
    if (!S.focus && prev.focus) T.call(() => stack(null), null, 0.66);
    for (const [n, v] of Object.entries(tg.layer)) fade(T, D.layer[n], v, 0.05, n === 'wall' || n === 'fibWall' || n === 'over' ? 0.9 : 0.6);
    // the nest: the cells close up or make room as one profile's nest dissolves into the next; drug things leave, the
    // destroyed cells come back
    const N = nestOf(S.mode);
    for (const m of MODES) if (D.nest[m]) {
      const M = D.nest[m], on = m === S.mode;
      if (on && opNow(M.cells) < 0.01) setNest(M, { ...tg, pins: new Set() });
      for (const q of [M.bed, M.cells, M.guests]) fade(T, q, on ? 1 : 0, on ? 0.05 : 0.3, 0.6);
      fade(T, M.pinG, on ? 1 : 0, on ? 0.05 : 0, on ? 0.6 : 0.3);
    }
    N.alive.forEach((el, i) => { fade(T, el, tg.kills.has(i) ? 0 : 1, 0.1, 0.6); fade(T, N.dead[i], tg.kills.has(i) ? 1 : 0, 0.1, 0.6); });
    D.mhc[S.mode]?.parts.forEach((els, i) => els.forEach((el) => fade(T, el, tg.kills.has(i) ? 0 : 1, 0.1, 0.6)));
    // (a drug run cut short leaves antibodies mid-flight: those that stay land on their places)
    D.loose.forEach((l) => {
      fade(T, l.grp, tg.loose, 0, 0.4);
      if (tg.loose && Math.hypot(l.q.x - l.l.x, l.q.y - l.l.y) > 0.5) T.to(l.q, { x: l.l.x, y: l.l.y, a: l.l.rot, duration: 0.6, ease: EASE_MOVE, onUpdate: () => paintLoose(l) }, 0);
    });
    // T cells move (spring), appearing at or vanishing into the vessel
    const dur = moving ? 1.35 : 0.6;
    let end = 0.4;
    MODEL.actors.forEach((A, i) => {
      const E = D.actors[i], to = tg.T[i];
      fade(T, E.pd1, tg.pd1, tg.pd1 ? 0.2 : 0, 0.4);
      E.caps.forEach((c, j) => {
        fade(T, c.grp, j < tg.caps[i] ? 1 : 0, 0, 0.35);
        const [x, y, a] = capPose(A, S.mode, j);
        if (j >= tg.caps[i]) T.call(() => { Object.assign(c.q, { x, y, a }); paintCap(c); }, null, 0.4);   // re-aimed while hidden
        else if (Math.hypot(c.q.x - x, c.q.y - y) > 0.5 || Math.abs(c.q.a - a) > 0.5) T.to(c.q, { x, y, a, duration: 0.6, ease: EASE_MOVE, onUpdate: () => paintCap(c) }, 0);
      });
      const st = 0.08 + (i % 7) * 0.035;
      if (E.q.o < 0.01 && to.o > 0) { E.q.x = VES.x; E.q.y = VES.y; }
      if (Math.hypot(E.q.x - to.x, E.q.y - to.y) > 0.5) {
        T.to(E.q, { x: to.x, y: to.y, duration: dur, ease: EASE_MOVE, onUpdate: () => paintActor(E) }, st);
        end = Math.max(end, st + dur);
      }
      if (Math.abs(E.q.o - to.o) > 1e-3) T.to(E.q, { o: to.o, duration: to.o ? 0.45 : 0.4, ease: EASE_FADE, onUpdate: () => paintActor(E) }, to.o ? st : st + dur - 0.4);
    });
    // PD-L1 appears after the T cells arrive (their interferon-gamma makes nearby cancer cells raise it)
    N.pins.forEach((el, i) => {
      if (tg.pins.has(i)) fade(T, el, 1, moving ? end - 0.25 + (i % 5) * 0.06 : 0.2, 0.5);
      else fade(T, el, 0, 0, 0.3);
    });
    // words in
    const inAt = moving ? Math.max(0.5, end - 0.3) : 0.3;
    if (tg.labels) fade(T, D.labels[tg.labels], 1, inAt, 0.45);
    fade(T, D.views[tg.view], 1, moving ? 0.45 : 0.3, 0.55);
    T.call(() => { count = tg.count; D.read.set(count); names.sync(); }, null, 0.05);
    run(T);
  }

  /** the drug run: antibodies leave the vessel, cap PD-1, freed T cells kill what they touch */
  function drugRun() {
    // land a profile transition still in flight on its end state: the drug run starts from it
    if (tl) { const t = tl; tl = null; t.progress(1); t.kill(); }
    S.drug = true;
    names.hide();
    drawFor(S);
    const tg = targets(S);
    const T = gsap.timeline({ paused: true });
    const G = D.G;
    for (const v of Object.values(D.labels)) fade(T, v, 0, 0, 0.25);
    // caps: from the vessel, in each T cell's own frame
    let capped = 0.6;
    let j = 0;
    MODEL.actors.forEach((A, i) => {
      const E = D.actors[i];
      fade(T, E.pd1, 0, 0.3, 0.4);
      if (!tg.caps[i]) return;
      E.caps.forEach((c, n) => {
        if (n >= tg.caps[i]) return;
        const [x, y, a] = capPose(A, S.mode, n);
        const fx0 = (VES.x - E.q.x) * G.k + (n ? 8 : -8), fy0 = (VES.y - E.q.y) * G.k + (n ? -6 : 6);
        const t0 = 0.15 + j * 0.035;
        T.set(c.q, { x: fx0, y: fy0, a: a - 140, onComplete: () => paintCap(c) }, 0);
        T.call(() => paintCap(c), null, 0);
        T.set(c.grp, { autoAlpha: 0 }, 0);
        T.to(c.grp, { autoAlpha: 1, duration: 0.25, ease: EASE_FADE }, t0);
        const d = Math.min(1.6, 0.9 + Math.hypot(fx0 - x, fy0 - y) / 700);
        T.to(c.q, { x, y, a, duration: d, ease: EASE_MOVE, onUpdate: () => paintCap(c) }, t0);
        capped = Math.max(capped, t0 + d * 0.8);
        j++;
      });
    });
    // desert: the rest drift in and find nothing to bind
    D.loose.forEach((l, n) => {
      if (!tg.loose) return;
      const t0 = 0.2 + n * 0.08;
      T.set(l.q, { x: VES.x, y: VES.y, a: l.l.rot - 120 }, 0);
      T.call(() => paintLoose(l), null, 0);
      T.set(l.grp, { autoAlpha: 0 }, 0);
      T.to(l.grp, { autoAlpha: 1, duration: 0.3, ease: EASE_FADE }, t0);
      T.to(l.q, { x: l.l.x, y: l.l.y, a: l.l.rot, duration: 1.5, ease: EASE_MOVE, onUpdate: () => paintLoose(l) }, t0);
      capped = Math.max(capped, t0 + 1.2);
    });
    // the loupe and the statement change once PD-1 is capped
    for (const [k, v] of Object.entries(D.views)) if (k !== tg.view) fade(T, v, 0, capped - 0.2, 0.35);
    fade(T, D.views[tg.view], 1, capped, 0.6);
    // kills, one after another; the counter follows
    const order = [...MODEL.kills[S.mode]], N = nestOf(S.mode), X = D.mhc[S.mode];
    let n = 0;
    order.forEach((ci, k) => {
      const t0 = capped + 0.35 + k * 0.2;
      fade(T, N.pins[ci], 0, t0, 0.3);
      fade(T, N.alive[ci], 0, t0 + 0.1, 0.55);
      fade(T, N.dead[ci], 1, t0 + 0.1, 0.55);
      X?.parts[ci]?.forEach((el) => fade(T, el, 0, t0 + 0.1, 0.4));
      T.call(() => { n += 1; count = n; D.read.set(count); }, null, t0 + 0.35);
    });
    const done = capped + 0.6 + order.length * 0.2;
    if (tg.labels) fade(T, D.labels[tg.labels], 1, done, 0.45);
    T.call(() => { count = tg.count; D.read.set(count); names.sync(); killLive.textContent = `Cancer cells destroyed: ${count} of 28.`; }, null, done + 0.05);
    run(T);
  }

  function run(T) {
    tl = T;
    if (ctx.reducedMotion) { tl = null; T.progress(1); T.kill(); names.sync(); return; }
    T.eventCallback('onComplete', () => { if (tl === T) tl = null; names.sync(); });
    if (away) T.pause(); else T.play(0);
  }

  // =================================================================== controls
  function setMode(next) {
    if (next === S.mode && !S.drug) return;
    transition({ mode: next, drug: false });
    seg.set(S.mode);
    paintControls();
  }
  function runDrug() {
    if (S.drug) return;
    drugRun();
    paintControls();
  }
  function reset() {
    if (!S.drug) { paintControls(); return; }
    transition({ drug: false });
    paintControls();
  }
  function setFocus(v) {
    transition({ focus: v || null });
    const c = CHIPS.find((x) => x.value === S.focus);
    if (c) ctx.announce(`Escape route, ${c.label}: ${c.card}`);
  }
  function paintControls() {
    drugBtn.disabled = S.drug;
    drugBtn.label = S.drug ? 'Anti-PD-1 added' : 'Add anti-PD-1';
    if (!drugBtn.el.querySelector('.tme-ab')) drugBtn.el.prepend(drugIcon());
    resetBtn.disabled = !S.drug;
    badgeBox.innerHTML = S.drug ? ctx.ui.badgeHTML(OUTCOME[S.mode].kind, OUTCOME[S.mode].label) : '';
    const m = MODES.indexOf(S.mode);
    const ci = S.drug ? 3 + m : m;
    capEls.forEach((el, i) => el.classList.toggle('is-on', i === ci));
    if (capShown !== -1 && capShown !== ci) capLive.textContent = capEls[ci].textContent;
    capShown = ci;
  }

  // =================================================================== identification
  /** the name card's text for a cell, by kind and state (T cells and cancer cells change with it) */
  function whoOf(kind, ref) {
    if (kind === 'tcell') {
      const A = ref;
      if (S.mode === 'excluded' && A !== MODEL.inside) return WHO.tcellStuck;
      const touching = A.tgt != null && (S.mode === 'inflamed' || A === MODEL.inside);
      if (touching) return S.drug ? WHO.tcellFreed : WHO.tcellBraked;
      return WHO.tcell;
    }
    if (kind === 'cancer' || kind === 'hider') {
      if (S.drug && MODEL.kills[S.mode].has(ref)) return WHO.dead;
      return WHO[kind];
    }
    return WHO[kind] || WHO.cancer;
  }

  // ---- the stage (drawn last, once every helper above exists)
  const st = await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'A tumor in cross-section: cancer cells, killer T cells and other cells, with a magnified view of one place' },
    draw: (r, L) => { draw(r, L); },
  });
  ctx.on(st.root, 'click', touchSmall, { capture: true });

  paintControls();
  return { destroy() { tl?.kill(); tl = null; D?.later?.cancel(); names.hide(); } };
}

// ======================================================================= helpers
// a killer T cell's nucleus here, a step deeper than the kit's, so that the T cells hold against the wall and the nest
const T_NUC = (() => { const n = F.cellSet('cd8').nuc; return { lit: F.mix(n.base, n.deep, 0.6), sh: F.mix(n.deep, n.core, 0.45) }; })();
// a fibroblast in the wall: paler than the fibres round it, its nucleus deep, its contour the wall's own dark brown
const WALL_FIBRO = { lit: F.mix(F.FIBRO.cyt.paper, F.FIBRO.cyt.base, 0.42), sh: F.FIBRO.cyt.base, nuc: F.mix(F.COLLAGEN.core, F.PEN, 0.2), nucSh: F.mix(F.COLLAGEN.core, F.PEN, 0.45), ink: F.mix(F.COLLAGEN.core, F.PEN, 0.45) };

/** how far from a cell's middle (radius R) the hinge of an antibody of length L stands when its two arms end on the membrane */
const capAt = (R, L) => Math.sqrt(R * R - (0.42 * L) ** 2) + 0.44 * L;
/**
 * The drug antibody at the section's scale: the loupe's own made small, three gold lobes (the arms back toward the cell,
 * their light chains paler and their ends orange; the stem out along +x) on a dark hinge at the origin. L: its length.
 */
function drugMark(p, L) {
  const lobe = (deg, len, w) => { const c = Math.cos(deg * F.D2R), n = Math.sin(deg * F.D2R); return (pts) => F.I.toD(F.I.spline(pts.map(([u, v]) => [(u * len * c - v * w * n) * L, (u * len * n + v * w * c) * L]), true, 0.5), 2); };
  const whole = [[0.06, -0.3], [0.3, -0.86], [0.55, -0.74], [0.8, -1], [1, -0.55], [1, 0.55], [0.8, 1], [0.55, 0.74], [0.3, 0.86], [0.06, 0.3]];
  const outer = [[0.2, 0.1], [0.5, 0.05], [0.8, 0.05], [0.9, 0.5], [0.8, 0.95], [0.55, 0.7], [0.3, 0.8]], end = [[0.84, -0.8], [1, -0.55], [1, 0.55], [0.84, 0.8], [0.88, 0]];
  const arms = [[136, -1], [-136, 1]].map(([deg, sd]) => { const at = lobe(deg, 0.61, 0.16); return { at, sd }; }), fc = lobe(0, 0.54, 0.175);
  const grp = F.g(p, { class: 'fk-pin' }), all = arms.map((a) => a.at(whole)).join('') + fc(whole), M = F.MOL, small = L < 10;
  F.el('path', { d: all, fill: F.PEN, stroke: F.PEN, 'stroke-width': small ? 1 : 1.5, 'stroke-linejoin': 'round', class: 'fk-pen' }, grp);
  F.el('path', { d: all, fill: M.heavy.base }, grp);
  F.el('path', { d: arms.map((a) => a.at(outer.map(([u, v]) => [u, v * a.sd]))).join(''), fill: M.light.base }, grp);
  if (!small) F.el('path', { d: arms.map((a) => a.at(end)).join(''), fill: M.cdr.base }, grp);
  F.el('circle', { cx: 0, cy: 0, r: F.fx(Math.max(0.95, 0.1 * L)), fill: F.ROLE.knot.lit, class: 'fk-knot' }, grp);
  return grp;
}
/** the tumor-associated macrophage: the kit's, in a macrophage's own orange (its mood does not change who it is) */
const MAC = F.cellSet('macrophage');
function tumourMacrophage(p, { emph = 'context', ...o }) {
  const cell = F.tam(p, { ...o, emph, seed: 4 }), c = F.quiet(MAC.cyt, emph), n = F.quiet(MAC.nuc, emph);
  cell.recolor({ lit: c.base, sh: F.mix(c.base, c.deep, 0.6), nuc: n.base, nucSh: n.deep });
  for (const v of cell.grp.querySelectorAll('.fk-vacuoles')) { v.setAttribute('fill', c.paper); v.setAttribute('stroke', c.core); }
  return cell;
}
/** the drug's sign on its button: the kit's antibody, its hinge dark */
function drugIcon() {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '-10 -11 20 22'); s.setAttribute('class', 'tme-ab'); s.setAttribute('aria-hidden', 'true');
  F.yPin(s, { x: 0, y: -0.6, ang: 90, size: 9.6, lobed: true });
  return s;
}

const CSS = `
[data-figure="${ID}"] .tme-top { display: flex; flex-wrap: wrap; align-items: center; gap: var(--s-2) var(--s-4); margin: 0 0 var(--s-3); }
[data-figure="${ID}"] .tme-top .segmented__opt { font-size: var(--text-ui); padding-inline: 1.15rem; height: 2.4rem; }
[data-figure="${ID}"] .tme-top__hint { font-family: var(--font-ui); font-size: var(--text-xs); color: var(--ink-3); }
[data-figure="${ID}"] .fk-svg [data-kind]:focus { outline: none; }
[data-figure="${ID}"] .tme-row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--s-2) var(--s-3); flex: 1 1 100%; }
[data-figure="${ID}"] .tme-drug { background: ${F.mix(F.MOL.light.base, F.PAPER, 0.25)}; border-color: ${F.PEN}; color: ${F.INK.type}; font-weight: 640; }
[data-figure="${ID}"] .tme-drug:hover:not(:disabled) { background: ${F.mix(F.MOL.light.base, F.MOL.heavy.base, 0.15)}; }
[data-figure="${ID}"] .tme-drug .tme-ab { width: 1.3rem; height: 1.4rem; flex-shrink: 0; }
[data-figure="${ID}"] .tme-badge:empty { display: none; }
[data-figure="${ID}"] .tme-badge { display: inline-flex; }
[data-figure="${ID}"] .tme-caps { flex: 1 1 100%; display: grid; max-width: var(--measure); }
[data-figure="${ID}"] .tme-cap { grid-area: 1 / 1; margin: 0; font-family: var(--font-body); font-size: var(--text-sm); line-height: 1.55; color: var(--ink-2); visibility: hidden; opacity: 0; transition: opacity var(--dur-3) var(--ease-out), visibility 0s linear var(--dur-3); }
[data-figure="${ID}"] .tme-cap.is-on { visibility: visible; opacity: 1; transition: opacity var(--dur-3) var(--ease-out), visibility 0s; }
[data-figure="${ID}"] .tme-cap b { font-family: var(--font-ui); font-weight: 650; color: var(--ink); }
[data-figure="${ID}"] .tme-cap .k { display: block; margin-bottom: 0.2rem; font-family: var(--font-ui); font-size: var(--text-2xs); font-weight: 650; letter-spacing: var(--tracking-caps); text-transform: uppercase; color: var(--accent); }
[data-figure="${ID}"] .tme-who { flex: 1 1 100%; display: grid; gap: var(--s-3); padding-top: var(--s-3); border-top: 1px solid var(--rule); }
[data-figure="${ID}"] .tme-who__toggle { all: unset; box-sizing: border-box; display: inline-flex; align-items: center; gap: 0.5rem; justify-self: start; min-height: 2.75rem; padding: 0.2rem 0.5rem; margin: -0.2rem -0.5rem; border-radius: var(--r-sm); cursor: pointer; font-family: var(--font-ui); font-size: var(--text-ui); font-weight: 620; color: var(--ink); }
[data-figure="${ID}"] .tme-who__toggle:hover { background: var(--paper-2); }
[data-figure="${ID}"] .tme-who__toggle:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
[data-figure="${ID}"] .tme-who__toggle .ico { width: 1.1rem; height: 1.1rem; color: var(--ink-3); transition: transform var(--dur-2); }
[data-figure="${ID}"] .tme-who__toggle[aria-expanded="true"] .ico { transform: rotate(180deg); }
[data-figure="${ID}"] .tme-who__sub { font-weight: 450; color: var(--ink-3); font-size: var(--text-xs); }
[data-figure="${ID}"] .tme-who__body[hidden] { display: none; }
[data-figure="${ID}"] .tme-who__body { display: grid; gap: var(--s-2); }
[data-figure="${ID}"] .tme-note { margin: 0; font-family: var(--font-ui); font-size: var(--text-xs); color: var(--ink-3); }
@container fig (max-width: 599.98px) {
  [data-figure="${ID}"] .tme-top .segmented { width: 100%; }
  [data-figure="${ID}"] .tme-top .segmented__track { width: 100%; }
  [data-figure="${ID}"] .tme-top .segmented__opt { flex: 1 1 0; justify-content: center; padding-inline: 0.4rem; }
  [data-figure="${ID}"] .tme-top__hint { display: none; }
}
`;
function injectCSS() {
  if (document.getElementById(`${ID}-style`)) return;
  const s = document.createElement('style');
  s.id = `${ID}-style`;
  s.textContent = CSS;
  document.head.append(s);
}
