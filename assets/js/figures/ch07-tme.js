// ch07-tme · Figure 7.4, "Inside the tumor microenvironment", on the Focus kit (assets/js/focus/).
//
// One tumor in cross-section (28 cancer cells in a nest, a ring of stroma with fibroblasts and
// collagen, a blood vessel), beside a panel that shows why each profile behaves as it does: a
// loupe on the place the mechanism lives, a one-line statement and a 28-tile readout.
//   Profiles   Inflamed / Excluded / Desert: the same seeded tumor; T cells move, the barrier
//              thickens, PD-L1 brakes appear all over the cancer cells near a T cell that has
//              found its target (interferon-gamma raises PD-L1 on nearby cells).
//   Drug       "Add a PD-1 blocker": drug antibodies leave the vessel and cap PD-1 on every T cell;
//              the freed T cells kill the cancer cells they touch (10 / 28, 1 / 28, 0 / 28). Reset.
//   Escape routes (optional layer): five chips; each lights one group in the section and puts
//              its card and a key in the panel.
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
  { value: 'guards', label: 'Suppressor cells', card: 'Regulatory T cells, myeloid-derived suppressor cells (MDSCs) and wound-healing macrophages suppress the immune response. Regulatory T cells and wound-healing macrophages are doing their normal jobs; MDSCs are immature white blood cells that the bone marrow releases in large numbers during cancer. The tumor exploits them all.' },
  { value: 'walls', label: 'Barriers', card: 'Cancer-associated fibroblasts deposit dense collagen, and TGF-β helps keep T cells out. In excluded tumors, T cells pile up at these barriers.' },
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
const DIM = 0.26;                       // what an escape route leaves unlit

// ======================================================================= the tissue (tissue units)
// Centre (0, 0); the nest of cancer cells inside NEST, the stroma ring out to OUT. The vessel sits
// in the ring at the lower left. The same seeded layout serves every profile.
const NEST = 250, OUT = 338;
const nestR = (a) => NEST * (1 + 0.045 * Math.sin(3 * a + 1.1) + 0.03 * Math.sin(5 * a + 2.3));
const outR = (a) => OUT * (1 + 0.035 * Math.sin(3 * a + 0.6) + 0.025 * Math.sin(4 * a + 2.9));
const VA = 2.42;
const VES = { x: Math.cos(VA) * 292, y: Math.sin(VA) * 292, rx: 46, ry: 36 };

const MODEL = buildModel();

function buildModel() {
  const rand = F.rng(7);
  const B = [];
  for (let i = 0; i < 28; i++) {
    const rr = 222 * Math.sqrt((i + 0.5) / 28), a = i * 2.39996 + 0.4;
    B.push({ kind: 'cancer', i, x: rr * Math.cos(a), y: rr * Math.sin(a), r: 33 + rand() * 4.5, seed: 3 + i * 7 });
  }
  B.push({ kind: 'tam', x: 150, y: 128, r: 31, pin: true });
  B.push({ kind: 'treg', x: -40, y: -205, r: 15.5, pin: true });
  B.push({ kind: 'mdsc', x: 205, y: -95, r: 16, pin: true });
  B.push({ kind: 'treg', x: 30, y: 196, r: 15.5, pin: true });
  const seeds = [[-150, -60], [-60, -95], [60, -150], [120, -40], [-20, 30], [-110, 90], [80, 70], [175, 30], [-200, 40], [-10, 160]];
  for (const [x, y] of seeds) B.push({ kind: 'tcell', x, y, r: 16 });
  // relax: push apart, keep inside the nest; each T cell settles against a cancer cell of its own
  const attract = (it) => {
    for (const t of B.filter((q) => q.kind === 'tcell')) {
      if (t.tgt === undefined || it % 50 === 0) {
        let best = null, bd = 1e9;
        for (const c of B) if (c.kind === 'cancer' && !B.some((o) => o !== t && o.tgt === c)) { const d = Math.hypot(c.x - t.x, c.y - t.y) - c.r; if (d < bd) { bd = d; best = c; } }
        t.tgt = best;
      }
      const c = t.tgt, dx = t.x - c.x, dy = t.y - c.y, d = Math.hypot(dx, dy), want = c.r + t.r + 7;
      t.x = c.x + (dx / d) * (d + (want - d) * 0.3); t.y = c.y + (dy / d) * (d + (want - d) * 0.3);
    }
  };
  for (let it = 0; it < 600; it++) {
    if (it > 100 && it < 560) attract(it);
    for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
      const a = B[i], b = B[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01;
      const m = a.r + b.r + (a.kind === 'tcell' || b.kind === 'tcell' ? 7 : 5);
      if (d < m) {
        const o = (m - d) / 2, ux = dx / d, uy = dy / d;
        const wa = a.pin ? 0 : b.pin ? 2 : 1, wb = b.pin ? 0 : a.pin ? 2 : 1;
        a.x -= ux * o * wa; a.y -= uy * o * wa; b.x += ux * o * wb; b.y += uy * o * wb;
      }
    }
    for (const b of B) { if (b.pin) continue; const a = Math.atan2(b.y, b.x), d = Math.hypot(b.x, b.y), lim = nestR(a) - b.r - 6; if (d > lim) { b.x *= lim / d; b.y *= lim / d; } }
  }
  const cancers = B.filter((b) => b.kind === 'cancer');
  const nestT = B.filter((b) => b.kind === 'tcell');
  const ctxCells = B.filter((b) => b.pin);
  const targeted = new Set(nestT.map((t) => t.tgt.i));
  // three hiding cells, spread round the nest, none of them a T cell's target
  const hiders = new Set();
  for (const want of [-1.9, 0.75, 2.75]) {
    const c = cancers.filter((q) => !targeted.has(q.i) && !hiders.has(q.i) && Math.hypot(q.x, q.y) > 70)
      .sort((p, q) => angGap(Math.atan2(p.y, p.x), want) - angGap(Math.atan2(q.y, q.x), want))[0];
    if (c) hiders.add(c.i);
  }
  // stroma: fibroblasts (the excluded barrier holds all 22; the other profiles every other one)
  const fr = F.rng(11), fibs = [];
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2 + 0.2 + fr() * 0.12;
    const near = Math.abs(((a - VA + Math.PI * 3) % (Math.PI * 2)) - Math.PI) < 0.24;
    const t = 0.35 + (i % 2) * 0.3, rr = nestR(a) + (outR(a) - nestR(a)) * t;
    const f = { i, x: rr * Math.cos(a), y: rr * Math.sin(a), ang: (a + Math.PI / 2 + (fr() - 0.5) * 0.35) / F.D2R, len: 50 + fr() * 14, w: 11, base: i % 2 === 0 };
    if (!near) fibs.push(f);
  }
  const fibres = { light: [0.14, 0.52, 0.88].map((t, k) => ({ t, ph: k * 1.7, amp: 2.4 })), dense: Array.from({ length: 9 }, (_, k) => ({ t: 0.1 + (0.8 * k) / 8, ph: fr() * 6, amp: 2 + fr() * 2.4 })) };
  const dc = { kind: 'dc', x: Math.cos(-2.45) * 296, y: Math.sin(-2.45) * 296, r: 15 };

  // ---- killer T cell actors and their pose in each profile ({ x, y, o }: o = 0 parks it in the vessel)
  const park = { x: VES.x, y: VES.y, o: 0 };
  const actors = [];
  nestT.forEach((t, i) => actors.push({ i, tgt: t.tgt.i, home: { x: t.x, y: t.y }, poses: {} }));
  const stromaT = [VA - 0.3, VA + 0.29].map((a) => ({ x: Math.cos(a) * 298, y: Math.sin(a) * 298 }));
  stromaT.forEach((p, k) => actors.push({ i: 10 + k, tgt: null, home: p, poses: {} }));
  for (let k = 0; k < 3; k++) actors.push({ i: 12 + k, tgt: null, home: null, poses: {} });
  // excluded: the nest T cell nearest the vessel side of the nest stays in; it alone can kill
  const vx = Math.cos(VA), vy = Math.sin(VA);
  const inside = actors.slice(0, 10).sort((p, q) => (q.home.x * vx + q.home.y * vy) - (p.home.x * vx + p.home.y * vy))[0];
  const spots = [];
  const rs = F.rng(23);
  [-0.95, -0.62, -0.32, -0.08, 0.16, 0.4, 0.66, 0.92, 1.2, -1.28, 1.52, -1.62, 1.86, -1.95].forEach((s, k) => {
    const a = VA + s * 0.56, row = k % 3 === 2 ? 1 : 0;
    const rr = nestR(a) + 44 + row * 32 + rs() * 6;
    spots.push({ x: rr * Math.cos(a), y: rr * Math.sin(a), a });
  });
  // assign the barrier spots: nearest first, the parked actors last (they come from the vessel)
  const free = spots.slice();
  const movers = actors.filter((a) => a !== inside);
  for (const A of movers) {
    const from = A.home || VES;
    free.sort((p, q) => Math.hypot(p.x - from.x, p.y - from.y) - Math.hypot(q.x - from.x, q.y - from.y));
    A.poses.excluded = { ...free.shift(), o: 1 };
  }
  inside.poses.excluded = { ...inside.home, o: 1 };
  for (const A of actors) {
    A.poses.inflamed = A.home && A.i < 12 ? { ...A.home, o: 1 } : { ...park };
    A.poses.desert = A.i === 10 || A.i === 11 ? { ...A.home, o: 1 } : { ...park };
  }
  const kills = { inflamed: new Set(actors.slice(0, 10).map((a) => a.tgt)), excluded: new Set([inside.tgt]), desert: new Set() };
  // PD-L1: a T cell that has found its target secretes interferon-gamma, which raises PD-L1 all over
  // the cancer cells near it: its target and a few close neighbours (not the hiding cells). In
  // excluded only the inside T cell does this. Targets carry four pins, neighbours two.
  const insideT = nestT[inside.i];
  const nearOf = (ts) => cancers.filter((c) => !targeted.has(c.i) && !hiders.has(c.i))
    .map((c) => ({ i: c.i, gap: Math.min(...ts.map((t) => Math.hypot(t.x - c.x, t.y - c.y) - c.r - t.r)) }))
    .filter((q) => q.gap < 24).sort((p, q) => p.gap - q.gap).map((q) => q.i);
  const nearEx = nearOf([insideT]).slice(0, 2);
  const nearIn = new Set([...nearOf(nestT).slice(0, 3), ...nearEx]);
  const pinsOn = { inflamed: new Set([...kills.inflamed, ...nearIn]), excluded: new Set([inside.tgt, ...nearEx]), desert: new Set() };
  // each pinned cell's pin angles (screen degrees), spread round the cell into the gaps between its
  // neighbours, so no pin hides under a T cell or runs out of the nest
  const pinAng = new Map();
  const bodies = [...cancers, ...ctxCells, ...nestT];
  for (const i of pinsOn.inflamed) {
    const c = cancers[i], n = targeted.has(i) ? 4 : 2, sep = (n === 4 ? 64 : 125) * F.D2R;
    const cand = [];
    for (let k = 0; k < 48; k++) {
      const a = (k / 48) * Math.PI * 2 + (c.seed % 5) * 0.025;
      let cl = 1e9;
      for (const reach of [7, 15]) {
        const tx = c.x + Math.cos(a) * (c.r + reach), ty = c.y + Math.sin(a) * (c.r + reach);
        cl = Math.min(cl, nestR(Math.atan2(ty, tx)) - 4 - Math.hypot(tx, ty));
        for (const b of bodies) if (b !== c) cl = Math.min(cl, Math.hypot(b.x - tx, b.y - ty) - b.r - (b.kind === 'tcell' ? 6 : 0));
      }
      cand.push({ a, cl });
    }
    cand.sort((p, q) => q.cl - p.cl);
    const got = [];
    for (let f = 1; got.length < n && f > 0.4; f -= 0.15) for (const q of cand) if (got.length < n && got.every((a) => angGap(a, q.a) >= sep * f)) got.push(q.a);
    pinAng.set(i, got.map((a) => a / F.D2R));
  }
  // drug antibodies that find nothing to bind (desert)
  const loose = [[-0.4, 300], [0.5, 285], [1.75, 302], [-1.35, 292], [-2.2, 255], [2.95, 262]].map(([a, rr]) => ({ x: Math.cos(a) * rr, y: Math.sin(a) * rr, rot: (a * 97) % 360 }));
  return { cancers, nestT, ctxCells, hiders, fibs, fibres, dc, actors, inside, kills, pinsOn, pinAng, loose };
}
function angGap(a, b) { return Math.abs(((((b - a) % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI)) - Math.PI); }

// ======================================================================= layouts (1 unit = 1 px)
// Desktop and tablet: the section on the left, the panel (loupe, statement, readout) on the right.
// Compact (phone): the section, then the panel under it. `small` sets the cell-scale sizes, the
// short labels and the loupe's label offsets (tablet and compact share them); `side` puts the panel
// beside the section, joined to the loupe's source by its tangents.
const LAYOUTS = { desktop: { w: 1152, h: 680 }, tablet: { w: 600, h: 520 }, compact: { w: 328, h: 732 } };
const SMALL = { tR: 7.4, pin: { len: 4.2, r: 2.2 }, yS: 5.2, mhc: { len: 3.4, r: 1.9 }, tile: { cell: 8.5, gap: 2.4 } };
function geometry(L) {
  if (L.name === 'compact') {
    return {
      ...SMALL, small: true, side: false, k: 0.41, cx: 164, cy: 152,
      box: { x0: 0, y0: 0, x1: 328, y1: 302 },
      panel: { x0: 12, x1: 316, cx: 164, head: 318, loupe: { cx: 164, cy: 464, r: 132 }, stmt: 620, read: 680 },
      slots: { tl: { x: 8, y: 16, anchor: 'start' }, tr: { x: 320, y: 16, anchor: 'end' } },
      notes: [[8, 296, 'Tap a cell to name it'], [320, 296, 'Not to scale; illustrative', 'end']],
      wrap: { stmt: 46, card: 41, gloss: 34 },
    };
  }
  if (L.name === 'tablet') {
    return {
      ...SMALL, small: true, side: true, k: 0.39, cx: 145, cy: 200, tile: { cell: 7.5, gap: 2 },
      box: { x0: 0, y0: 0, x1: 290, y1: 520 },
      panel: { x0: 304, x1: 588, cx: 446, head: 24, loupe: { cx: 446, cy: 188, r: 132 }, stmt: 356, read: 456 },
      slots: { tl: { x: 8, y: 20, anchor: 'start' }, tr: { x: 284, y: 20, anchor: 'end' } },
      notes: [[8, 490, 'Tap or point at any cell to name it'], [8, 508, 'Not to scale; illustrative']],
      wrap: { stmt: 42, card: 38, gloss: 31 },
    };
  }
  return {
    small: false, side: true, k: 0.875, cx: 336, cy: 340, tR: 14.5, pin: { len: 7, r: 3 }, yS: 8.5, mhc: { len: 5.5, r: 2.6 },
    box: { x0: 0, y0: 0, x1: 668, y1: 680 },
    panel: { x0: 690, x1: 1124, cx: 907, head: 40, loupe: { cx: 907, cy: 262, r: 196 }, stmt: 504, read: 574 },
    slots: { tl: { x: 24, y: 40, anchor: 'start' }, bl: { x: 24, y: 600, anchor: 'start' } },
    notes: [[24, 666, 'Tap or point at any cell to name it'], [1124, 666, 'Not to scale; illustrative', 'end']],
    wrap: { stmt: 62, card: 54, gloss: 46 },
  };
}

// ======================================================================= module
export default async function mount(fig, ctx) {
  injectCSS();
  const { gsap, h } = ctx;

  // ---- state (survives redraws)
  const S = { mode: 'inflamed', drug: false, focus: null };
  let count = 0;               // cancer cells destroyed, as shown
  let tl = null;               // the running transition
  let away = false;
  let D = null;                // the drawn scene (refs into the SVG)
  // name cards: while one is open the section's labels step back; naming a cell (a tap, click or
  // Enter: a pinned card, not a hover preview) leaves an escape route
  let keepCard = false;
  const names = F.namer(ctx, {
    onChange(rec) {
      D?.labelLayer.classList.toggle('is-off', !!rec);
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
  const drugBtn = ctx.ui.button({ label: 'Add a PD-1 blocker', parent: row, onClick: () => runDrug() });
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
    const el = h('p', { class: 'tme-cap', html: i < 3 ? html.replace(/^(\w+\.)/, '<b>$1</b>') : `<span class="k">With a PD-1 blocker · ${MODE_LABEL[MODES[i - 3]]}</span>${html}` });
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
    D = { L, G, P, root: rootEl, layer: {}, cancer: [], pins: [], pinTips: [], mhc: [], actors: [], loose: [], views: {}, labels: {} };

    // ---------------- section
    const sec = lay('section');
    const Ly = D.layer;
    Ly.ecm = lay('ecm', sec);
    Ly.dense = lay('dense', sec);
    Ly.nest = lay('nest', sec);
    Ly.fibro = lay('fibro', sec);
    Ly.vessel = lay('vessel', sec);
    Ly.dc = lay('dc', sec);
    Ly.treg = lay('treg', sec);
    Ly.mdsc = lay('mdsc', sec);
    Ly.tam = lay('tam', sec);
    Ly.cancer = lay('cancer', sec);
    Ly.hide = lay('hide', sec);
    Ly.pins = lay('pins', sec);
    Ly.tgf = lay('tgf', sec);
    Ly.air = lay('air', sec);
    Ly.tcell = lay('tcells', sec);
    Ly.free = lay('free', sec);

    // stroma: the ECM disc and its collagen; the dense barrier collagen in its own layer
    const ecm = F.ramp('ecm');
    F.solid(Ly.ecm, polarD(P, outR, 96), { lit: F.mix(ecm.wash, F.INK.paper, 0.25), sh: F.mix(ecm.wash, ecm.body, 0.32), line: F.mix(ecm.rim, F.INK.plate, 0.35) }, { size: 600, line: true, lw: 1.3, e: G.small ? 3 : 6 });
    const ring = (f, color, w, parent) => {
      const pts = [];
      for (let i = 0; i <= 260; i++) { const a = (i / 260) * Math.PI * 2, r0 = nestR(a) + (outR(a) - nestR(a)) * f.t + f.amp * Math.sin(a * 38 + f.ph); pts.push(P(r0 * Math.cos(a), r0 * Math.sin(a))); }
      F.el('path', { d: F.polyD(pts, true), fill: 'none', stroke: color, 'stroke-width': w }, parent);
    };
    for (const f of MODEL.fibres.light) ring(f, F.mix(ecm.mid, ecm.body, 0.15), G.small ? 1 : 1.4, Ly.ecm);
    for (const f of MODEL.fibres.dense) ring(f, F.mix(ecm.rim, ecm.mid, 0.2), G.small ? 1.4 : 2.4, Ly.dense);
    F.el('path', { d: polarD(P, (a) => nestR(a) + 3, 96), fill: 'none', stroke: F.mix(ecm.rim, F.INK.type2, 0.3), 'stroke-width': G.small ? 1.4 : 2.2 }, Ly.dense);
    // the nest
    F.solid(Ly.nest, polarD(P, nestR, 96), { lit: F.INK.paper, sh: F.mix(F.INK.paper, '#efe5ea', 0.6), line: F.mix(ecm.rim, F.INK.plate, 0.5) }, { size: 500, line: true, lw: 1, e: G.small ? 2 : 4 });

    // fibroblasts: context everywhere; in the excluded barrier the extra ones and a deep overlay
    // (fibCtx: the context fibroblasts; fibX: the same ones deep, for the barrier; fibXX: the extra ones
    // only the excluded barrier holds)
    Ly.fibCtx = F.g(Ly.fibro); Ly.fibX = F.g(Ly.fibro); Ly.fibXX = F.g(Ly.fibro);
    for (const f of MODEL.fibs) {
      const [x, y] = P(f.x, f.y);
      const o = { x, y, len: f.len * G.k, w: Math.max(4.6, f.w * G.k), ang: f.ang };
      if (f.base) hitGroup(Ly.fibCtx, 'fibro', f, (gg) => F.fibroblast(gg, { ...o, emph: 'context' }));
      hitGroup(f.base ? Ly.fibX : Ly.fibXX, 'fibro', f, (gg) => F.fibroblast(gg, { ...o, emph: 'subject' }));
    }
    // the blood vessel
    {
      const [x, y] = P(VES.x, VES.y);
      hitGroup(Ly.vessel, 'vessel', VES, (gg) => F.vessel(gg, { x, y, rx: VES.rx * G.k, ry: VES.ry * G.k, wall: Math.max(5, 11 * G.k), rbc: 3, seed: 5 }));
    }
    // context cells
    {
      const [x, y] = P(MODEL.dc.x, MODEL.dc.y);
      hitGroup(Ly.dc, 'dc', MODEL.dc, (gg) => F.dendritic(gg, { x, y, r: MODEL.dc.r * G.k, arms: 5, seed: 3 }));
    }
    for (const c of MODEL.ctxCells) {
      const [x, y] = P(c.x, c.y), r = c.r * G.k;
      if (c.kind === 'tam') {
        hitGroup(Ly.tam, 'tam', c, (gg) => {
          const cell = F.tam(gg, { x, y, r, seed: 4 });
          for (const deg of [-130, -98, 165]) { const [px, py, n] = cell.edge(deg, 0.5); F.pdl1Pin(gg, { x: px, y: py, ang: n, ...G.pin }); }
        });
      } else if (c.kind === 'treg') hitGroup(Ly.treg, 'treg', c, (gg) => F.regT(gg, { x, y, r: Math.max(G.tR * 0.95, r) }));
      else hitGroup(Ly.mdsc, 'mdsc', c, (gg) => F.mdsc(gg, { x, y, r: Math.max(G.tR, r) }));
    }

    // cancer cells: alive and destroyed drawn on top of each other, crossfaded
    for (const c of MODEL.cancers) {
      const [x, y] = P(c.x, c.y), r = c.r * G.k;
      const kind = MODEL.hiders.has(c.i) ? 'hider' : 'cancer';
      const grp = F.g(Ly.cancer, { 'data-kind': kind, 'data-ref': `c${c.i}` });
      const alive = F.g(grp), dead = F.g(grp);
      const cell = F.cancerCell(alive, { x, y, r, seed: c.seed, emph: 'context' });
      F.cancerCell(dead, { x, y, r, seed: c.seed, state: 'apoptotic', emph: 'context' });
      D.cancer[c.i] = { c, grp, alive, dead, cell, x, y, r };
      names.add(grp, { kind, name: () => whoOf(kind, c.i).name, gloss: () => whoOf(kind, c.i).role, at: () => [x, y, r] });
    }
    // hiding layer: MHC class I pins on every cancer cell that still displays it; rings on the hiders
    for (const c of MODEL.cancers) {
      const E = D.cancer[c.i];
      if (MODEL.hiders.has(c.i)) {
        F.el('circle', { cx: E.x, cy: E.y, r: E.r + (G.small ? 3.5 : 6), fill: 'none', stroke: F.INK.type, 'stroke-width': G.small ? 1.2 : 1.6, 'stroke-dasharray': G.small ? '3 2.5' : '5 4' }, Ly.hide);
      } else {
        const a0 = (c.seed * 37) % 90, grp = F.g(Ly.hide);
        for (let j = 0; j < 4; j++) { const [px, py, n] = E.cell.edge(a0 + j * 90, 0.4); F.mhcPin(grp, { x: px, y: py, ang: n, len: G.mhc.len, r: G.mhc.r, role: (c.i + j) % 3 ? 'pep' : 'hot' }); }
        D.mhc[c.i] = grp;    // a destroyed cell no longer displays anything
      }
    }
    // PD-L1 pins all over the cancer cells near a T cell (angles from MODEL.pinAng)
    for (const [i, angs] of MODEL.pinAng) {
      const E = D.cancer[i], grp = F.g(Ly.pins);
      D.pinTips[i] = angs.map((deg) => { const [px, py, n] = E.cell.edge(deg, 0.4); return F.pdl1Pin(grp, { x: px, y: py, ang: n, ...G.pin }).tip; });
      D.pins[i] = grp;
    }
    // TGF-beta in the stroma (barriers, suppressive molecules)
    {
      const rr = F.rng(41);
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * Math.PI * 2 + rr() * 0.2, t = 0.2 + rr() * 0.6, r0 = nestR(a) + (outR(a) - nestR(a)) * t;
        const [x, y] = P(r0 * Math.cos(a), r0 * Math.sin(a));
        F.tgfb(Ly.tgf, { x, y, a: G.small ? 1.9 : 3.2 });
      }
    }
    // suppressive molecules: the low-oxygen core (far from the vessel), lactic acid and adenosine
    {
      const core = { x: -Math.cos(VA) * 70, y: -Math.sin(VA) * 70 };
      const coreR = (a) => 150 * (1 + 0.08 * Math.sin(3 * a + 0.4));
      const pts = [];
      for (let i = 0; i < 96; i++) { const a = (i / 96) * Math.PI * 2; pts.push(P(core.x + coreR(a) * Math.cos(a), core.y + coreR(a) * Math.sin(a))); }
      F.lowOxygen(Ly.air, { pts, compact: G.small });
      const rr = F.rng(17);
      for (let i = 0; i < 34; i++) {
        const a = rr() * Math.PI * 2, d = Math.sqrt(rr()) * 205;
        const [x, y] = P(Math.cos(a) * d, Math.sin(a) * d);
        if (i % 2) F.lactate(Ly.air, { x, y, r: G.small ? 2 : 3.4 });
        else F.adenosine(Ly.air, { x, y, a: G.small ? 2.6 : 4.4 });
      }
      D.core = core;
    }
    // killer T cells: one group per actor, drawn at (0, 0) and moved by transform; drug caps inside,
    // each on a halo in the stroma's tone, so its dark stem stands clear of the collagen behind it
    const capHalo = F.mix(ecm.wash, F.INK.paper, 0.25), ys = G.yS / 7, haloW = 4.6 * ys + (G.small ? 2.4 : 4);
    for (const A of MODEL.actors) {
      const grp = F.g(Ly.tcell, { 'data-kind': 'tcell', 'data-ref': `t${A.i}` });
      const cell = F.killerT(grp, { x: 0, y: 0, r: G.tR });
      const caps = [0, 1].map(() => {
        const c = F.g(grp);
        F.el('path', { d: `M0,0H${F.fx(7 * ys)}M0,0L${F.fx(-6 * ys)},${F.fx(-5.5 * ys)}M0,0L${F.fx(-6 * ys)},${F.fx(5.5 * ys)}`, fill: 'none', stroke: capHalo, 'stroke-width': F.fx(haloW), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, c);
        F.yPin(c, { x: 0, y: 0, ang: 0, size: G.yS });
        return { grp: c, q: { x: 0, y: 0, a: 0 } };
      });
      const E = { A, grp, cell, caps, q: { x: 0, y: 0, o: 0 } };
      D.actors[A.i] = E;
      names.add(grp, { kind: 'tcell', name: () => whoOf('tcell', A).name, gloss: () => whoOf('tcell', A).role, at: () => [G.cx + E.q.x * G.k, G.cy + E.q.y * G.k, G.tR] });
    }
    // drug antibodies with nothing to bind (desert)
    for (const l of MODEL.loose) {
      const c = F.g(Ly.free);
      F.yPin(c, { x: 0, y: 0, ang: 0, size: G.yS });
      D.loose.push({ grp: c, l, q: { x: 0, y: 0, a: 0 } });
    }

    // ---------------- section labels, per state
    const lab = lay('labels');
    D.labelLayer = lab;
    buildSectionLabels(lab, G, P);

    // ---------------- panel: one view per state, and the readout
    const panel = lay('panel');
    buildViews(panel, G, P, L);
    D.read = buildReadout(panel, G);
    // notes
    const notes = lay('notes');
    for (const [x, y, t, anchor] of G.notes) F.note(notes, x, y, t, { anchor });
    notes.style.pointerEvents = 'none';
    lab.style.pointerEvents = 'none';
    panel.style.pointerEvents = 'none';

    snapTo();
  }

  /** a group that a tap, hover or keyboard names (F.namer); fill(g) draws into it */
  function hitGroup(parent, kind, ref, fill) {
    const grp = F.g(parent, { 'data-kind': kind });
    fill(grp);
    names.add(grp, { kind, name: () => whoOf(kind, ref).name, gloss: () => whoOf(kind, ref).role });
    return grp;
  }

  // ---------------- labels on the section (only the ones a state needs)
  // Each label sits in a corner of the section box and points at the nearest thing it names whose
  // leader crosses no other cell, so its leader stays short.
  function buildSectionLabels(parent, G, P) {
    // candidate targets (px), each as [x, y, r]
    const tCells = (mode) => MODEL.actors.filter((A) => A.poses[mode].o && (mode !== 'excluded' || A !== MODEL.inside)).map((A) => [...P(A.poses[mode].x, A.poses[mode].y), G.tR + 2]);
    const pinTips = [...MODEL.pinsOn.inflamed].flatMap((i) => D.pinTips[i]).map(([x, y]) => [x, y, G.pin.r + 1]);
    const dead = (mode) => [...MODEL.kills[mode]].map((i) => [D.cancer[i].x, D.cancer[i].y, D.cancer[i].r * 0.55]);
    const alive = MODEL.cancers.map((c) => [D.cancer[c.i].x, D.cancer[c.i].y, D.cancer[c.i].r * 0.7]);
    const caps = MODEL.actors.slice(0, 10).map((A) => { const [hx, hy, a] = capPose(A, 'inflamed', 0); const [x, y] = P(A.poses.inflamed.x, A.poses.inflamed.y); return [...F.polar(x + hx, y + hy, G.yS * 0.5, a), 2]; });
    const ring = Array.from({ length: 36 }, (_, i) => { const a = (i / 36) * Math.PI * 2, r0 = nestR(a) + (outR(a) - nestR(a)) * 0.55; return [...P(r0 * Math.cos(a), r0 * Math.sin(a)), 0]; });
    const loose = MODEL.loose.map((l) => [...F.polar(...P(l.x, l.y), G.yS * 0.5, l.rot), 2]);
    // a leader should not run across another cell it does not name: skip targets whose straight
    // leader passes over a context cell, the vessel or another T cell
    const blockers = [...MODEL.ctxCells.map((c) => [...P(c.x, c.y), c.r * G.k + 3]), [...P(MODEL.dc.x, MODEL.dc.y), MODEL.dc.r * G.k * 1.6], [...P(VES.x, VES.y), VES.rx * G.k]];
    // the nearest target whose straight leader crosses no other cell (F.nearestClear)
    const T = (list) => F.nearestClear(list, { blockers });
    const cd8 = F.tone('cd8').text, brake = F.ROLE.brake.text, drug = F.ROLE.drug.text, ecmInk = '#5d5148', cancer = F.tone('cancer').text;
    const specs = G.small ? {
      inflamed: [['tl', 'Killer T cells', null, cd8, T(tCells('inflamed'))], ['tr', 'PD-L1 brakes', null, brake, T(pinTips)]],
      'inflamed-drug': [['tl', 'Drug antibodies', null, drug, T(caps)], ['tr', 'Destroyed cells', null, F.INK.cond, T(dead('inflamed'))]],
      excluded: [['tl', 'Killer T cells', null, cd8, T(tCells('excluded'))], ['tr', 'Collagen barrier', null, ecmInk, T(ring)]],
      'excluded-drug': [['tl', 'Capped T cells', null, cd8, T(tCells('excluded'))], ['tr', 'Barrier intact', null, ecmInk, T(ring)]],
      desert: [['tl', 'Killer T cells', null, cd8, T(tCells('desert'))], ['tr', 'Cancer cells', null, cancer, T(alive)]],
      'desert-drug': [['tl', 'Unbound drug', null, drug, T(loose)], ['tr', 'Cancer cells', null, cancer, T(alive)]],
    } : {
      inflamed: [['tl', 'Killer T cells', ['inside, among the', 'cancer cells'], cd8, T(tCells('inflamed'))], ['bl', 'PD-L1 brakes', ['on cancer cells', 'near T cells'], brake, T(pinTips)]],
      'inflamed-drug': [['tl', 'Drug antibodies', ['cap PD-1 on every', 'killer T cell'], drug, T(caps)], ['bl', 'Destroyed cancer cells', ['the ten that had a', 'T cell beside them'], F.INK.cond, T(dead('inflamed'))]],
      excluded: [['tl', 'Collagen barrier', ['laid down by fibroblasts', 'round the tumor'], ecmInk, T(ring)], ['bl', 'Killer T cells', ['stuck in the barrier'], cd8, T(tCells('excluded'))]],
      'excluded-drug': [['tl', 'Collagen barrier', ['still in place'], ecmInk, T(ring)], ['bl', 'Killer T cells', ['PD-1 capped, but', 'still held back'], cd8, T(tCells('excluded'))]],
      desert: [['tl', 'Cancer cells', ['no killer T cells', 'among them'], cancer, T(alive)], ['bl', 'Killer T cells', ['two, near the', 'blood vessel'], cd8, T(tCells('desert'))]],
      'desert-drug': [['tl', 'Cancer cells', ['still untouched'], cancer, T(alive)], ['bl', 'Drug antibodies', ['almost no T cells', 'to bind'], drug, T(loose)]],
    };
    const slots = G.slots;
    const items = [];   // drawn together, measured in one pass (F.labels)
    for (const [key, list] of Object.entries(specs)) {
      const grp = F.g(parent);
      D.labels[key] = grp;
      for (const [slot, name, gloss, fill, to] of list) {
        const s0 = slots[slot];
        items.push([grp, { x: s0.x, y: s0.y, name, gloss: gloss || [], anchor: s0.anchor, fill, to }]);
      }
    }
    F.labels(items);
  }

  /** a cap's pose in its actor's frame (px): [x, y, ang] for cap j in a profile */
  function capPose(A, mode, j) {
    const G = D.G, p = A.poses[mode];
    let face;
    if (A.tgt != null && (mode === 'inflamed' || A === MODEL.inside)) { const c = MODEL.cancers[A.tgt]; face = Math.atan2(c.y - p.y, c.x - p.x) / F.D2R; }
    else face = Math.atan2(-p.y, -p.x) / F.D2R;
    // at the barrier the cells sit in a chain along the fibres: one cap faces the tumor and one the
    // stroma, across the fibres, so no stem lies along a fibre or meets a neighbour's
    const held = mode === 'excluded' && A !== MODEL.inside;
    const a = held ? face + (j ? 180 : 0) : face + (j ? -112 : 112);
    const [x, y] = F.polar(0, 0, G.tR + G.yS * 0.9, a);
    return [x, y, a];
  }

  // ---------------- the panel views (loupe + statement, or an escape-route card and key)
  function buildViews(parent, G, P, L) {
    const Pn = G.panel;
    const view = (key) => { const v = F.g(parent, { class: `tme-view tme-view--${key}` }); D.views[key] = v; return v; };
    // on a phone the loupe sits under the section, without connectors: the header names the ring
    const head = (v, str) => F.caps(v, Pn.cx, Pn.head, G.side ? str : str.replace(/^(One|The) (\w+)/, 'The circled $2'), { anchor: 'middle', fill: F.INK.type2 });
    const statement = (v, name, gloss, fill) => labB.add(v, { x: Pn.x0, y: Pn.stmt, name, gloss: F.wrap(gloss, G.wrap.stmt), fill });
    const LP = Pn.loupe;
    const src = sources(G, P);
    labB = F.labelBatch();   // the views' statements and loupe labels, measured in one pass at the end
    const mk = (key, title, drawFn, stmt) => {
      const v = view(key);
      head(v, title);
      const lp = F.loupe(v, { cx: LP.cx, cy: LP.cy, r: LP.r, from: src[key], k: LP.r / 180, connector: G.side, layout: L.name });
      const labs = F.g(v);
      drawFn(lp.inner, labs, lp.map, G);
      statement(v, ...stmt);
    };
    mk('contact', 'One contact, magnified', loupeContact, ['PD-1 bound to PD-L1 is a brake', 'The T cell recognizes its target, but its granules mostly stay inside: few or no kills.', F.ROLE.brake.text]);
    mk('contactDrug', 'One contact, magnified', loupeContactDrug, ['Brake released: killing resumes', 'PD-1 is capped, so PD-L1 has nothing to bind. A granule empties onto the cancer cell.', F.ROLE.pay.text]);
    mk('barrier', 'The barrier, magnified', (inner, labs, map, g) => loupeBarrier(inner, labs, map, g, false), ['Collagen keeps the T cells out', 'Killer T cells pile up at the barrier; the cancer cells inside rarely meet them.', '#5d5148']);
    mk('barrierDrug', 'The barrier, magnified', (inner, labs, map, g) => loupeBarrier(inner, labs, map, g, true), ['Brakes released, barrier intact', 'The drug reaches the T cells at the barrier, but it does not clear the collagen.', '#5d5148']);
    mk('empty', 'The tumor surface, magnified', (inner, labs, map, g) => loupeEmpty(inner, labs, map, g, false), ['Almost no T cells arrived', 'The cancer cells may display mutated peptides, but almost no killer T cell comes to read them.', F.tone('cancer').text]);
    mk('emptyDrug', 'The tumor surface, magnified', (inner, labs, map, g) => loupeEmpty(inner, labs, map, g, true), ['Little for the drug to act on', 'The drug frees T cells from their brakes, and there are almost none here.', F.ROLE.drug.text]);
    for (const c of CHIPS) buildRouteView(view(`route-${c.value}`), c, G);
    labB.end(); labB = null;
  }

  /** where each loupe's source ring sits in the section */
  function sources(G, P) {
    const k = G.k;
    // the contact: the T cell–cancer cell pair nearest the panel
    const pairs = MODEL.actors.slice(0, 10).map((A) => ({ A, c: MODEL.cancers[A.tgt] }));
    const score = !G.side ? (q) => q.A.home.y + q.A.home.x * 0.3 : (q) => q.A.home.x - Math.abs(q.A.home.y - 20) * 0.4;
    const best = pairs.sort((a, b) => score(b) - score(a))[0];
    const mid = P((best.A.home.x * 1.6 + best.c.x) / 2.6, (best.A.home.y * 1.6 + best.c.y) / 2.6);
    const contact = { x: mid[0], y: mid[1], r: G.small ? 13 : 24 };
    // the barrier: the excluded T cells nearest the panel
    const ex = MODEL.actors.filter((A) => A.poses.excluded.o && A !== MODEL.inside).map((A) => A.poses.excluded);
    const exBest = ex.sort((a, b) => (!G.side ? b.y - a.y : b.x - a.x))[0];
    const a = Math.atan2(exBest.y, exBest.x), rb = nestR(a) + 18;
    const bp = P(rb * Math.cos(a), rb * Math.sin(a));
    const barrier = { x: bp[0], y: bp[1], r: G.small ? 15 : 30 };
    // the surface: a cancer cell on the edge of the nest nearest the panel
    const edge = MODEL.cancers.slice().sort((p, q) => (!G.side ? q.y - p.y + (q.x - p.x) * 0.2 : q.x - p.x))[0];
    const ea = Math.atan2(edge.y, edge.x);
    const ep = P(edge.x + Math.cos(ea) * edge.r * 0.8, edge.y + Math.sin(ea) * edge.r * 0.8);
    const empty = { x: ep[0], y: ep[1], r: G.small ? 13 : 24 };
    void k;
    return { contact, contactDrug: contact, barrier, barrierDrug: barrier, empty, emptyDrug: empty };
  }

  // ---- loupe contents. Local units: centre (0, 0), rim at 180; molecules at s = 7.5 px per nm, so
  // the two membranes' outer faces sit SYN.gap * s = 135 apart (y = -67.5 and +67.5).
  const LS = 7.5, FACE = (F.SYN.gap * LS) / 2, MEM = F.SYN.th * LS;
  function synapseBands(inner, top = 'cd8') {
    if (top) F.el('rect', { x: -200, y: -200, width: 400, height: 200 - FACE - MEM, fill: F.tone(top).wash }, inner);
    F.el('rect', { x: -200, y: FACE + MEM, width: 400, height: 200 - FACE - MEM, fill: F.tone('cancer').wash }, inner);
    if (top) F.membrane(inner, -200, 200, -FACE - MEM / 2, MEM, F.membraneTone(top));
    F.membrane(inner, -200, 200, FACE + MEM / 2, MEM, F.membraneTone('cancer'));
  }
  // Loupe labels sit at fixed pixel offsets from the loupe's centre, one set per layout ([desktop,
  // compact]; null leaves a label out of that layout), so 13-15 px text never crowds the drawing,
  // which scales with the loupe. Molecule positions are in local units.
  const pick2 = (G, pair) => (G.small ? pair[1] : pair[0]);
  let labB = null;   // buildViews' label batch (F.labelBatch), while it draws
  function pl(labs, G, pair, o) {
    const d = pick2(G, pair);
    if (!d) return null;
    const LP = G.panel.loupe;
    return (labB ? labB.add(labs, { x: LP.cx + d[0], y: LP.cy + d[1], ...o }) : F.label(labs, { x: LP.cx + d[0], y: LP.cy + d[1], ...o }));
  }
  function pcaps(labs, G, pair, str, fill, anchor) {
    const d = pick2(G, pair);
    if (!d) return;
    const LP = G.panel.loupe;
    F.caps(labs, LP.cx + d[0], LP.cy + d[1], str, { anchor, fill });
  }
  const T_CAPS = [[-136, -132], null], C_CAPS = [[136, 128], null];

  function loupeContact(inner, labs, map, G) {
    synapseBands(inner);
    const tx = -70;
    F.tcr(inner, { x: tx, y: -FACE, s: LS, dir: 1, cd3: false, labels: false });
    F.mhc1(inner, { x: tx, y: FACE, s: LS, dir: -1, peptide: 'neo', labels: false });
    for (const x of [10, 46]) { F.pd1(inner, { x, y: -FACE, s: LS, dir: 1, labels: false }); F.pdl1(inner, { x, y: FACE, s: LS, dir: -1, labels: false }); }
    // the brake signal inside the T cell
    F.chip(inner, { x: 28, y: -FACE - MEM - 10, r: 8.5, sign: -1 });
    // granules, held back deep in the T cell
    F.granule(inner, { x: -14, y: -128, r: 11 });
    F.granule(inner, { x: 8, y: -141, r: 10 });
    // interferon-gamma crossing the cleft to the cancer cell
    const ix = 120;
    F.el('path', { d: `M${ix},${-FACE + 4}C${ix + 6},-20 ${ix - 8},20 ${ix},${FACE - 4}`, fill: 'none', stroke: F.ROLE.tint.sh, 'stroke-width': 1.3, 'stroke-dasharray': '3 3' }, inner);
    F.el('path', { d: `M${ix - 5},${FACE - 12}L${ix},${FACE - 3}L${ix + 5},${FACE - 12}`, fill: 'none', stroke: F.ROLE.tint.sh, 'stroke-width': 1.5 }, inner);
    F.ifng(inner, { x: ix + 1, y: -30, r: 5 });
    F.ifng(inner, { x: ix - 1, y: 14, r: 5 });
    // labels
    pcaps(labs, G, T_CAPS, 'Killer T cell', F.tone('cd8').text, 'start');
    pcaps(labs, G, C_CAPS, 'Cancer cell', F.tone('cancer').text, 'end');
    pl(labs, G, [[-76, -97], [-53, -68]], { gloss: 'T-cell receptor', anchor: 'middle' });
    pl(labs, G, [[160, -97], [104, -68]], { gloss: 'interferon-γ', anchor: 'end' });
    pl(labs, G, [[28, -140], null], { gloss: ['granules,', 'held back'] });
    pl(labs, G, [[66, -32], [44, -22]], { name: 'PD-1', fill: F.ROLE.ink.text });
    pl(labs, G, [[66, 46], [44, 34]], { name: 'PD-L1', fill: F.ROLE.brake.text });
    pl(labs, G, [[-76, 109], [-92, 79]], { gloss: ['mutated peptide', 'on MHC class I'], anchor: G.small ? 'start' : 'middle', glossFill: F.ROLE.hot.text });
  }

  function loupeContactDrug(inner, labs, map, G) {
    synapseBands(inner);
    const tx = -96;
    F.tcr(inner, { x: tx, y: -FACE, s: LS, dir: 1, cd3: false, labels: false });
    F.mhc1(inner, { x: tx, y: FACE, s: LS, dir: -1, peptide: 'neo', labels: false });
    // the granule fused with the membrane, its payload crossing the cleft
    F.granule(inner, { x: -46, y: -FACE - 2, r: 14, docked: true, dir: 1 });
    F.payload(inner, { x: -46, y: -FACE + 10, s: 0.95, dir: 1 });
    // PD-L1 left unbound; PD-1 capped by the drug antibody
    F.pdl1(inner, { x: 2, y: FACE, s: LS, dir: -1, labels: false });
    const pd = F.pd1(inner, { x: 56, y: -FACE, s: LS, dir: 1, labels: false });
    const ab = F.igg(inner, { tip: pd.at.face, s: LS, k: 0.6, fab1: -58, fab2: 34, fc: 128, variant: 'drug', labels: false });
    pcaps(labs, G, T_CAPS, 'Killer T cell', F.tone('cd8').text, 'start');
    pcaps(labs, G, [[136, 128], null], 'Cancer cell', F.tone('cancer').text, 'end');
    pl(labs, G, [[-28, -114], null], { gloss: ['granule', 'empties'], glossFill: F.ROLE.pay.text });
    pl(labs, G, [[61, -117], [42, -86]], { name: 'PD-1', gloss: 'capped', anchor: 'middle', fill: F.ROLE.ink.text });
    // the leader ends on the dark hinge, the drug sign; on desktop it comes in from the right, between
    // the arm and the Fc, so it crosses no domain
    pl(labs, G, [[150, -117], [94, 79]], { name: 'Drug', gloss: 'anti-PD-1', anchor: 'end', fill: F.ROLE.drug.text, to: map(...ab.at.hinge), via: G.small ? undefined : [map(ab.at.hinge[0] + 44, ab.at.hinge[1] - 4)] });
    pl(labs, G, [[3, 109], null], { name: 'PD-L1', gloss: 'unbound', anchor: 'middle', fill: F.ROLE.brake.text });
    pl(labs, G, [[-34, 109], [-26, 79]], { gloss: ['perforin,', 'granzymes'], anchor: 'end', glossFill: F.ROLE.pay.text });
  }

  function loupeBarrier(inner, labs, map, G, drug) {
    const ecm = F.ramp('ecm');
    // outside (top: stroma), the barrier band, inside (bottom: the nest)
    F.el('rect', { x: -200, y: -200, width: 400, height: 170, fill: F.mix(ecm.wash, F.INK.paper, 0.2) }, inner);
    F.el('rect', { x: -200, y: -30, width: 400, height: 72, fill: F.mix(ecm.wash, ecm.body, 0.4) }, inner);
    F.collagen(inner, { x0: -200, y0: 6, x1: 200, y1: 6, n: 7, gap: 9, amp: 3.2, wave: 13, dense: true });
    F.fibroblast(inner, { x: -64, y: 4, len: 116, w: 24, ang: 2, emph: 'subject' });
    F.fibroblast(inner, { x: 84, y: 10, len: 104, w: 22, ang: -3, emph: 'subject' });
    for (const [x, y] of [[-140, -12], [10, 24], [148, -8], [-10, -16]]) F.tgfb(inner, { x, y, a: 3.4 });
    // killer T cells piled against the outer face
    // with the drug, one cap per cell, each aimed into free space: no two stems meet, none leaves the rim
    const tc = [[-132, -62, -100], [-78, -60, -70], [-24, -61, -90], [30, -60, -90], [84, -62, -112], [138, -63, -84], [-106, -110, -55], [106, -111, -125]];
    for (const [x, y, a] of tc) {
      const t = F.killerT(inner, { x, y, r: 25 });
      if (drug) { const [px, py] = t.edge(a, 0); const [hx, hy] = F.polar(px, py, 8, a); F.yPin(inner, { x: hx, y: hy, ang: a, size: 9.5 }); }
    }
    // cancer cells inside, untouched
    for (const [x, y, s] of [[-104, 98, 11], [0, 104, 12], [104, 96, 13]]) F.cancerCell(inner, { x, y, r: 46, seed: s, emph: 'context' });
    pcaps(labs, G, [[0, -164], [0, -116]], 'Killer T cells', F.tone('cd8').text, 'middle');
    pcaps(labs, G, [[0, 178], [0, 124]], 'Cancer cells', F.tone('cancer').text, 'middle');
    const hl = (pair, str, anchor = 'middle') => { const d = pick2(G, pair), LP = G.panel.loupe; F.text(labs, LP.cx + d[0], LP.cy + d[1], str, 'fk-gloss fk-halo', { anchor, fill: '#4a3f37' }); };
    hl([[-70, 9], [-48, 7]], 'fibroblast');
    hl([[91, 16], [64, 12]], 'fibroblast');
    hl([[-176, 41], [-124, 31]], 'collagen', 'start');
    hl([[176, 41], [124, 31]], 'TGF-β', 'end');
  }

  function loupeEmpty(inner, labs, map, G, drug) {
    const ecm = F.ramp('ecm');
    F.el('rect', { x: -200, y: -200, width: 400, height: 200 - FACE, fill: F.mix(ecm.wash, F.INK.paper, 0.35) }, inner);
    synapseBands(inner, null);
    // (on a phone the right MHC sits further left, so the drug's two-line gloss clears it)
    for (const x of [-70, G.small ? 12 : 40]) F.mhc1(inner, { x, y: FACE, s: LS, dir: -1, peptide: 'neo', labels: false });
    // where a killer T cell would be: an empty outline
    F.el('circle', { cx: -10, cy: -96, r: 78, fill: 'none', stroke: F.INK.lead, 'stroke-width': 1.4, 'stroke-dasharray': '5 4' }, inner);
    const ab = drug ? F.igg(inner, { at: [112, -76], s: LS, k: 0.6, fab1: -40, fab2: 44, fc: 176, variant: 'drug', labels: false }) : null;
    pcaps(labs, G, C_CAPS, 'Cancer cell', F.tone('cancer').text, 'end');
    pl(labs, G, [[-11, -111], [-8, -80]], { name: 'No killer T cell', gloss: ['nothing reads', 'the peptides'], anchor: 'middle', fill: F.tone('cd8').text });
    pl(labs, G, [[-76, 109], [-92, 79]], { gloss: ['mutated peptide', 'on MHC class I'], anchor: G.small ? 'start' : 'middle', glossFill: F.ROLE.hot.text });
    // the leader ends on the dark hinge, coming in from the right, between the arm and the Fc
    if (drug) pl(labs, G, [[170, 8], [122, 4]], { name: 'Drug', gloss: G.small ? ['no T cell', 'here to bind'] : ['no T cell here', 'to bind'], anchor: 'end', fill: F.ROLE.drug.text, to: map(...ab.at.hinge), via: [map(ab.at.hinge[0] + 28, ab.at.hinge[1] + 10)] });
  }

  // ---- an escape route: its card and a key of what it lights in the section, drawn at a scale
  // where the marks read (on desktop the block sits centred between the header and the readout)
  function buildRouteView(v, chip, G) {
    const Pn = G.panel, C = G.small;
    F.caps(v, Pn.cx, Pn.head, `Escape route · ${chip.label}`, { anchor: 'middle', fill: F.INK.type2 });
    const lh = C ? 19 : 23, card = F.wrap(chip.card, G.wrap.card);
    const rows = routeKey(chip.value), s = C ? 0.95 : 1.6, iconW = C ? 42 : 78, glN = G.wrap.gloss;
    const rowH = rows.map((r) => Math.max(36 * s, 17 + F.wrap(r.gloss, glN).length * 16));
    const gapCard = C ? 18 : 34, gapRow = C ? 10 : 20;
    const blockH = card.length * lh + gapCard + rowH.reduce((p, q) => p + q, 0) + gapRow * (rows.length - 1);
    let y = Math.max(Pn.head + (C ? 32 : 48), (Pn.head + Pn.read) / 2 - blockH / 2 + (C ? 4 : 8));
    F.lines(v, Pn.x0, y, card, C ? 'fk-body' : 'fk-body-l', { lh, fill: F.INK.type });
    y += (card.length - 1) * lh + gapCard;
    const B = F.labelBatch();   // the rows' labels measured in one pass
    rows.forEach((r, i) => {
      const gl = F.wrap(r.gloss, glN), textH = 17 + gl.length * 16, mid = y + rowH[i] / 2;
      r.icon(v, Pn.x0 + iconW / 2 - (C ? 6 : 10), mid, s);
      B.add(v, { x: Pn.x0 + iconW, y: mid - textH / 2 + 12, name: r.name, gloss: gl, fill: r.fill || F.INK.type });
      y += rowH[i] + gapRow;
    });
    B.end();
  }
  function routeKey(route) {
    const cell = (fn) => (p, x, y, s) => fn(p, x, y, s);
    switch (route) {
      case 'hiding': return [
        { name: 'Displays MHC class I', gloss: 'its own peptides, some mutated (red): killer T cells can detect it', icon: cell((p, x, y, s) => { const c = F.cancerCell(p, { x, y, r: 15 * s, seed: 4, emph: 'context' }); for (const a of [-90, 0, 90, 180]) { const [px, py, n] = c.edge(a, 0.4); F.mhcPin(p, { x: px, y: py, ang: n, len: 4.6 * s, r: 2.4 * s, role: a === 0 ? 'hot' : 'pep' }); } }) },
        { name: 'Hiding cancer cell', gloss: 'no MHC class I: killer T cells miss it', fill: F.tone('cancer').text, icon: cell((p, x, y, s) => { F.cancerCell(p, { x, y, r: 15 * s, seed: 9, emph: 'context' }); F.el('circle', { cx: x, cy: y, r: 20 * s, fill: 'none', stroke: F.INK.type, 'stroke-width': 1.4, 'stroke-dasharray': '4 3' }, p); }) },
      ];
      case 'brakes': return [
        { name: 'PD-L1', gloss: 'on cancer cells and macrophages', fill: F.ROLE.brake.text, icon: cell((p, x, y, s) => { for (const dx of [-8.5, 0, 8.5]) F.pdl1Pin(p, { x: x + dx * s, y: y + 9 * s, ang: -90, len: 9 * s, r: 3.2 * s }); }) },
        { name: 'Killer T cells', gloss: 'carry PD-1, the receptor PD-L1 binds', fill: F.tone('cd8').text, icon: cell((p, x, y, s) => { const t = F.killerT(p, { x, y, r: 13 * s }); for (const a of [-60, 0, 60]) { const [px, py, n] = t.edge(a, 0); F.pd1Pin(p, { x: px, y: py, ang: n, len: 5 * s, r: 2.4 * s }); } }) },
      ];
      case 'guards': return [
        { name: 'Regulatory T cell', gloss: 'suppresses nearby killer T cells', fill: F.tone('treg', 'subject').text, icon: cell((p, x, y, s) => F.regT(p, { x, y, r: 13 * s })) },
        { name: 'MDSC', gloss: 'myeloid-derived suppressor cell; starves and suppresses T cells', fill: F.tone('mdsc', 'subject').text, icon: cell((p, x, y, s) => F.mdsc(p, { x, y, r: 13 * s })) },
        { name: 'Tumor-associated macrophage', gloss: 'often in a wound-healing state; helps the tumor build vessels', fill: F.tone('tam', 'subject').text, icon: cell((p, x, y, s) => F.tam(p, { x, y, r: 15 * s, seed: 4 })) },
      ];
      case 'walls': return [
        { name: 'Cancer-associated fibroblasts', gloss: 'deposit the collagen', fill: '#5d5148', icon: cell((p, x, y, s) => F.fibroblast(p, { x, y, len: 38 * s, w: 10 * s, ang: -20, emph: 'subject' })) },
        { name: 'Collagen', gloss: 'dense fibres round the tumor', fill: '#5d5148', icon: cell((p, x, y, s) => F.collagen(p, { x0: x - 17 * s, y0: y, x1: x + 17 * s, y1: y, n: 3, gap: 6 * s, amp: 2 * s, wave: 6 * s, dense: true })) },
        { name: 'TGF-β', gloss: 'transforming growth factor beta; drives fibroblasts to lay down collagen and also suppresses T cells', fill: '#4a4d05', icon: cell((p, x, y, s) => F.tgfb(p, { x, y, a: 4 * s })) },
      ];
      default: return [
        { name: 'Low oxygen', gloss: 'the dotted zone, far from the blood vessel', icon: cell((p, x, y, s) => F.lowOxygen(p, { x, y, r: 13 * s })) },
        { name: 'Lactic acid', gloss: 'an acid that cancer cells release', fill: F.ROLE.plum.text, icon: cell((p, x, y, s) => F.lactate(p, { x, y, r: 3.4 * s, n: 3 })) },
        { name: 'Adenosine', gloss: 'a signal that slows T cells down', fill: F.INK.cond, icon: cell((p, x, y, s) => { F.adenosine(p, { x: x - 5 * s, y: y + 3 * s, a: 4.4 * s }); F.adenosine(p, { x: x + 6 * s, y: y - 4 * s, a: 4.4 * s }); }) },
        { name: 'TGF-β', gloss: 'transforming growth factor beta, a signal that suppresses T cells', fill: '#4a4d05', icon: cell((p, x, y, s) => F.tgfb(p, { x, y, a: 4 * s })) },
      ];
    }
  }

  // ---------------- readout: cancer cells destroyed, with one tile per cancer cell
  function buildReadout(parent, G) {
    const Pn = G.panel, grp = F.g(parent, { class: 'tme-read' });
    const y = Pn.read;
    F.caps(grp, Pn.x0, y, 'Cancer cells destroyed', { fill: F.INK.type2 });
    const num = G.small
      ? F.text(grp, Pn.x1, y + 38, '', 'fk-read fk-num', { anchor: 'end' })
      : F.text(grp, Pn.x0, y + 46, '', 'fk-read fk-num');
    const t = G.small ? { x: Pn.x0, y: y + 12, ...G.tile } : { x: Pn.x0 + 168, y: y + 14, cell: 12, gap: 3 };
    const tiles = F.tally(grp, { ...t, cols: 14, groups: [{ n: 0, role: 'cond' }, { n: 28, role: 'empty' }] });
    const set = (n) => { num.textContent = `${n} / 28`; tiles.set(n); };
    set(0);
    return { set };
  }

  // =================================================================== state → picture
  const viewKey = (s) => (s.focus ? `route-${s.focus}` : `${{ inflamed: 'contact', excluded: 'barrier', desert: 'empty' }[s.mode]}${s.drug ? 'Drug' : ''}`);
  const labelKey = (s) => (s.focus ? null : `${s.mode}${s.drug ? '-drug' : ''}`);
  const LIT = { hiding: ['cancer', 'hide'], brakes: ['pins', 'tcell', 'tam'], guards: ['treg', 'mdsc', 'tam'], walls: ['ecm', 'dense', 'fibro', 'tgf'], air: ['air', 'tgf', 'vessel'] };
  const BASE_LAYERS = ['ecm', 'dense', 'nest', 'fibro', 'vessel', 'dc', 'treg', 'mdsc', 'tam', 'cancer', 'pins', 'tcell', 'free'];
  const OVERLAYS = ['hide', 'tgf', 'air'];

  function targets(s) {
    const ex = s.mode === 'excluded';
    const kills = s.drug ? MODEL.kills[s.mode] : new Set();
    const lit = s.focus ? new Set(LIT[s.focus]) : null;
    const layer = {};
    for (const n of BASE_LAYERS) layer[n] = lit ? (lit.has(n) ? 1 : DIM) : 1;
    if (!lit || !lit.has('cancer')) layer.cancer *= ex ? 0.55 : 1;
    layer.nest = lit ? (lit.has('cancer') ? 1 : 0.6) : 1;
    layer.dense = (ex ? 1 : 0) * (lit ? (lit.has('dense') ? 1 : DIM) : 1);
    for (const n of OVERLAYS) layer[n] = lit && lit.has(n) ? 1 : 0;
    return {
      layer,
      fibX: ex || s.focus === 'walls' ? 1 : 0,
      fibXX: ex ? 1 : 0,
      fibCtx: ex || s.focus === 'walls' ? 0 : 1,
      dead: MODEL.cancers.map((c) => (kills.has(c.i) ? 1 : 0)),
      pins: MODEL.cancers.map((c) => (MODEL.pinsOn[s.mode].has(c.i) && !kills.has(c.i) ? 1 : 0)),
      T: MODEL.actors.map((A) => A.poses[s.mode]),
      caps: MODEL.actors.map((A) => (s.drug && A.poses[s.mode].o ? 1 : 0)),
      loose: s.drug && s.mode === 'desert' ? 1 : 0,
      view: viewKey(s),
      labels: labelKey(s),
      count: kills.size,
    };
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
    const tg = targets(S);
    for (const [n, v] of Object.entries(tg.layer)) setO(D.layer[n], v);
    setO(D.layer.fibX, tg.fibX); setO(D.layer.fibXX, tg.fibXX); setO(D.layer.fibCtx, tg.fibCtx);
    MODEL.cancers.forEach((c, i) => { setO(D.cancer[i].dead, tg.dead[i]); setO(D.cancer[i].alive, 1 - tg.dead[i]); if (D.pins[i]) setO(D.pins[i], tg.pins[i]); if (D.mhc[i]) setO(D.mhc[i], 1 - tg.dead[i]); });
    MODEL.actors.forEach((A, i) => {
      const E = D.actors[i];
      Object.assign(E.q, tg.T[i]);
      paintActor(E);
      E.caps.forEach((c, j) => { const [x, y, a] = capPose(A, S.mode, j); Object.assign(c.q, { x, y, a }); paintCap(c); setO(c.grp, tg.caps[i]); });
    });
    D.loose.forEach((l) => { Object.assign(l.q, { x: l.l.x, y: l.l.y, a: l.l.rot }); paintLoose(l); setO(l.grp, tg.loose ? 0.85 : 0); });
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
    // words out first
    for (const [k, v] of Object.entries(D.labels)) if (k !== tg.labels) fade(T, v, 0, 0, 0.25);
    for (const [k, v] of Object.entries(D.views)) if (k !== tg.view) fade(T, v, 0, 0, 0.35);
    // layers
    for (const [n, v] of Object.entries(tg.layer)) fade(T, D.layer[n], v, 0.05, 0.6);
    fade(T, D.layer.fibX, tg.fibX, 0.15, 0.9); fade(T, D.layer.fibXX, tg.fibXX, 0.15, 0.9); fade(T, D.layer.fibCtx, tg.fibCtx, 0.15, 0.9);
    // drug things leave, the destroyed cells come back
    MODEL.cancers.forEach((c, i) => { fade(T, D.cancer[i].dead, tg.dead[i], 0.1, 0.6); fade(T, D.cancer[i].alive, 1 - tg.dead[i], 0.1, 0.6); fade(T, D.mhc[i], 1 - tg.dead[i], 0.1, 0.6); });
    // (a drug run cut short leaves antibodies mid-flight: those that stay land on their places)
    D.loose.forEach((l) => {
      fade(T, l.grp, tg.loose ? 0.85 : 0, 0, 0.4);
      if (tg.loose && Math.hypot(l.q.x - l.l.x, l.q.y - l.l.y) > 0.5) T.to(l.q, { x: l.l.x, y: l.l.y, a: l.l.rot, duration: 0.6, ease: EASE_MOVE, onUpdate: () => paintLoose(l) }, 0);
    });
    // T cells move (spring), appearing at or vanishing into the vessel
    const dur = moving ? 1.35 : 0.6;
    let end = 0.4;
    MODEL.actors.forEach((A, i) => {
      const E = D.actors[i], to = tg.T[i];
      E.caps.forEach((c, j) => {
        fade(T, c.grp, tg.caps[i], 0, 0.35);
        const [x, y, a] = capPose(A, S.mode, j);
        if (!tg.caps[i]) T.call(() => { Object.assign(c.q, { x, y, a }); paintCap(c); }, null, 0.4);   // re-aimed while hidden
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
    MODEL.cancers.forEach((c, i) => {
      if (!D.pins[i]) return;
      if (tg.pins[i]) fade(T, D.pins[i], 1, moving ? end - 0.25 + (i % 5) * 0.06 : 0.2, 0.5);
      else fade(T, D.pins[i], 0, 0, 0.3);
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
    const tg = targets(S);
    const T = gsap.timeline({ paused: true });
    const G = D.G;
    for (const v of Object.values(D.labels)) fade(T, v, 0, 0, 0.25);
    // caps: from the vessel, in each T cell's own frame
    let capped = 0.6;
    let j = 0;
    MODEL.actors.forEach((A, i) => {
      const E = D.actors[i];
      if (!tg.caps[i]) return;
      E.caps.forEach((c, n) => {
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
      T.to(l.grp, { autoAlpha: 0.85, duration: 0.3, ease: EASE_FADE }, t0);
      T.to(l.q, { x: l.l.x, y: l.l.y, a: l.l.rot, duration: 1.5, ease: EASE_MOVE, onUpdate: () => paintLoose(l) }, t0);
      capped = Math.max(capped, t0 + 1.2);
    });
    // the loupe and the statement change once PD-1 is capped
    for (const [k, v] of Object.entries(D.views)) if (k !== tg.view) fade(T, v, 0, capped - 0.2, 0.35);
    fade(T, D.views[tg.view], 1, capped, 0.6);
    // kills, one after another; the counter follows
    const order = [...MODEL.kills[S.mode]];
    let n = 0;
    order.forEach((ci, k) => {
      const at = capped + 0.35 + k * 0.2;
      fade(T, D.pins[ci], 0, at, 0.3);
      fade(T, D.cancer[ci].alive, 0, at + 0.1, 0.55);
      fade(T, D.cancer[ci].dead, 1, at + 0.1, 0.55);
      fade(T, D.mhc[ci], 0, at + 0.1, 0.4);
      T.call(() => { n += 1; count = n; D.read.set(count); }, null, at + 0.35);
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
    drugBtn.label = S.drug ? 'PD-1 blocker added' : 'Add a PD-1 blocker';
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
  void st;

  paintControls();
  return { destroy() { tl?.kill(); tl = null; names.hide(); } };
}

// ======================================================================= helpers
function polarD(P, R, n) {
  const pts = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, r = R(a); pts.push(P(r * Math.cos(a), r * Math.sin(a))); }
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let d = `M${F.fx(mid(pts[n - 1], pts[0])[0])},${F.fx(mid(pts[n - 1], pts[0])[1])}`;
  for (let i = 0; i < n; i++) { const q = mid(pts[i], pts[(i + 1) % n]); d += `Q${F.fx(pts[i][0])},${F.fx(pts[i][1])} ${F.fx(q[0])},${F.fx(q[1])}`; }
  return `${d}Z`;
}
function drugIcon() {
  const ns = 'http://www.w3.org/2000/svg';
  const s = document.createElementNS(ns, 'svg');
  s.setAttribute('viewBox', '-9 -9 18 18'); s.setAttribute('class', 'tme-ab'); s.setAttribute('aria-hidden', 'true');
  s.innerHTML = '<path d="M0,7V0M0,0L-5.5,-6M0,0L5.5,-6" fill="none" stroke="#1d1c1a" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M0,7V0M0,0L-5.5,-6M0,0L5.5,-6" fill="none" stroke="#edb87a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>';
  return s;
}

const CSS = `
[data-figure="${ID}"] .tme-top { display: flex; flex-wrap: wrap; align-items: center; gap: var(--s-2) var(--s-4); margin: 0 0 var(--s-3); }
[data-figure="${ID}"] .tme-top .segmented__opt { font-size: var(--text-ui); padding-inline: 1.15rem; height: 2.4rem; }
[data-figure="${ID}"] .tme-top__hint { font-family: var(--font-ui); font-size: var(--text-xs); color: var(--ink-3); }
[data-figure="${ID}"] .fk-svg [data-kind]:focus { outline: none; }
[data-figure="${ID}"] .fk-svg [data-kind]:focus-visible { outline: 2px solid var(--fk-type); outline-offset: 2px; }
[data-figure="${ID}"] .fk-svg .tme-labels { transition: opacity 0.2s ease-out; }
[data-figure="${ID}"] .fk-svg .tme-labels.is-off { opacity: 0; }
@media (prefers-reduced-motion: reduce) { [data-figure="${ID}"] .fk-svg .tme-labels { transition: none; } }
[data-figure="${ID}"] .tme-row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--s-2) var(--s-3); flex: 1 1 100%; }
[data-figure="${ID}"] .tme-drug { background: #edb87a; border-color: #1d1c1a; color: #1d1c1a; font-weight: 640; }
[data-figure="${ID}"] .tme-drug:hover:not(:disabled) { background: #f2c690; }
[data-figure="${ID}"] .tme-drug .tme-ab { width: 1.15rem; height: 1.15rem; flex-shrink: 0; }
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
