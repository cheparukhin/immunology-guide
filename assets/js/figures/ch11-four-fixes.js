// ch11-four-fixes · Figure 11.2 "Four weak links", on the Focus kit (assets/js/focus/).
//
// Interactive switchboard for the four-weak-links framework (not a quantitative model):
// four two-position switches (Target · Alarm · Tumor at vaccination · Brakes) and two presets
// drive two linked places on one Focus cream plate above a hairline-separated readout band:
//   LEFT / TOP    Lymph node: priming (dendritic cell presenting self peptide or neoantigen on
//                 MHC-I to naive CD8 T cells; weak alarm -> sparse B7 & anergic 'off' cells;
//                 strong alarm -> mature DC, B7/CD28, '+' signal 2, division and armed exit)
//   RIGHT / BOT   Tumor: the attack (large growing mass with bare MHC-less hiding cells, or
//                 6 scattered cells after surgery; PD-1/PD-L1 braking vs anti-PD-1 release)
//   BOTTOM        T cells primed (8-dot tally), Affinity (MHC-I/TCR + Low/High), Vaccine effect
//                 (cartoon) (verdict disc + verbatim tier text); on compact the verdict comes first
//
// Model parity: P = target + alarm, K = size + brakes, tier = min(P, K), primed = 1 / 3 / 3 / 8.
// Every entity is named on hover, tap or keyboard with F.namer(). Places, bridge arrow and
// readout labels remain anchored across transitions; controls animate calmly on F.EASE and snap
// under reduced motion or when off-screen.
import * as F from '../focus/index.js';
import { STATUS } from './shared/cycle-data.js';

const ID = 'ch11-four-fixes';
const { INK, ROLE, el, g, fx, polar, tone } = F;

const LAYOUTS = {
  desktop: { w: 1152, h: 652 },
  tablet: { w: 600, h: 752 },
  compact: { w: 328, h: 728 },
};

// ------------------------------------------------------------------ verbatim copy (synced with 11-vaccines.md)
const SWITCHES = [
  {
    id: 'target', label: 'Target',
    opts: ['Tumor-associated antigen', 'Tumor mutations (neoantigens)'],
    caps: [
      'T cells that recognize proteins the body already makes are rarer and usually bind with lower affinity; many of the highest-affinity ones were removed by negative selection in the thymus.',
      'The mutation is new to the body, so T cells that bind it with high affinity were never deleted.',
    ],
  },
  {
    id: 'alarm', label: 'Alarm',
    opts: ['Weak', 'Strong'],
    caps: [
      'Without a strong danger signal, dendritic cells give T cells signal 1 but not signal 2. Few T cells multiply.',
      'A strong adjuvant fully activates the dendritic cells, and matching T cells multiply.',
    ],
  },
  {
    id: 'size', label: 'Tumor at vaccination',
    opts: ['Large, spread', 'Microscopic, after surgery'],
    caps: [
      'Billions of cancer cells, many of them able to hide: the newly primed T cells are outnumbered.',
      'After surgery, only scattered cancer cells remain, and the T cells can outnumber them.',
    ],
  },
  {
    id: 'brakes', label: 'Brakes',
    opts: ['On', 'Released (anti-PD-1)'],
    caps: [
      'Cancer cells express PD-L1, which binds the PD-1 brake on T cells and inhibits them.',
      'Anti-PD-1 antibodies block the brake, and the T cells keep killing.',
    ],
  },
];

const TIERS = [
  { kind: 'no', text: 'Little or no effect' },
  { kind: 'partial', text: 'A response, no clear benefit' },
  { kind: 'yes', text: 'The combination now in trials: early results suggest fewer relapses than anti-PD-1 alone, but this is not yet proven.' },
];

const PRESETS = [
  {
    id: 'A', label: 'A typical 1990s vaccine', cfg: [0, 0, 0, 0],
    caption: 'Peptides from normal proteins, a mild adjuvant, and patients with advanced disease. In one large tally of such trials, fewer than 3 in 100 patients saw their tumors shrink.',
  },
  {
    id: 'B', label: 'Personal mRNA vaccine + anti-PD-1 after surgery', cfg: [1, 1, 1, 1],
    // Last sentence imported verbatim from shared/cycle-data.js STATUS (FIGURE-AUDIT §7.2).
    caption: `Neoantigens, mRNA, microscopic disease after surgery and released brakes. In a 157-patient melanoma trial, relapses were less common with the vaccine than with anti-PD-1 alone, a borderline result. ${STATUS['mrna-vaccine'].text}.`,
  },
];

const DISCLAIMER = 'A cartoon of a framework, not a simulation of any real trial. Anti-PD-1 after surgery lowers the risk of relapse on its own; trials measure what a vaccine adds. Real outcomes depend on many more factors.';

// ------------------------------------------------------------------ rule helpers
const scoreP = (c) => c[0] + c[1];
const scoreK = (c) => c[2] + c[3];
const tierOf = (c) => Math.min(scoreP(c), scoreK(c));
const primedOf = (c) => [[1, 3], [3, 8]][c[0]][c[1]];

const GOLDEN = 137.508 * (Math.PI / 180);
const ang = (ax, ay, bx, by) => (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
const angDiff = (a, b) => Math.abs((((a - b) + 540) % 360) - 180);

// ------------------------------------------------------------------ figure CSS (controls & captions)
const CSS = `
[data-figure="${ID}"] .ff-scene-labs { transition: opacity 0.2s ease-out; }
[data-figure="${ID}"] .fk-svg.ff-card-open .ff-scene-labs { opacity: 0; }
@media (prefers-reduced-motion: reduce) {
  [data-figure="${ID}"] .ff-scene-labs { transition: none; }
}
[data-figure="${ID}"] .ff-caps { flex: 1 1 100%; display: grid; max-width: var(--measure); }
[data-figure="${ID}"] .ff-cap {
  grid-area: 1 / 1; margin: 0; align-self: start;
  font-family: var(--font-body); font-size: var(--text-sm); line-height: 1.55; color: var(--ink-2);
  visibility: hidden; opacity: 0;
  transition: opacity var(--dur-3) var(--ease-out), visibility 0s linear var(--dur-3);
}
[data-figure="${ID}"] .ff-cap.is-on {
  visibility: visible; opacity: 1;
  transition: opacity var(--dur-3) var(--ease-out), visibility 0s;
}
[data-figure="${ID}"] .ff-cap .k,
[data-figure="${ID}"] .ff-preset-cap .k {
  display: block; margin-bottom: 0.2rem;
  font-family: var(--font-ui); font-size: var(--text-2xs); font-weight: 650;
  letter-spacing: var(--tracking-caps); text-transform: uppercase; color: var(--accent);
}
[data-figure="${ID}"] .ff-cap .hint { font-family: var(--font-ui); font-size: var(--text-xs); color: var(--ink-3); }
[data-figure="${ID}"] .ff-preset-cap {
  flex: 1 1 100%; margin: 0; max-width: var(--measure);
  padding: 0.7rem 0.95rem; border-radius: var(--r-md);
  background: var(--paper-2); border: 1px solid var(--rule);
  font-family: var(--font-body); font-size: var(--text-sm); line-height: 1.55; color: var(--ink-2);
}
[data-figure="${ID}"] .ff-preset-cap[hidden] { display: none; }
[data-figure="${ID}"] .ff-switches {
  flex: 1 1 100%; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--s-3);
}
[data-figure="${ID}"] .ff-sw {
  min-width: 0; padding: 0.6rem 0.65rem 0.7rem;
  border: 1px solid var(--rule); border-radius: var(--r-md); background: var(--surface);
}
[data-figure="${ID}"] .ff-sw .chips__label {
  display: flex; align-items: center; gap: 0.4rem; margin: 0 0 0.45rem;
  font-family: var(--font-ui); font-size: var(--text-2xs); font-weight: 650;
  letter-spacing: var(--tracking-caps); text-transform: uppercase; color: var(--ink-3);
}
[data-figure="${ID}"] .ff-sw .chips__label .n { color: var(--accent); }
[data-figure="${ID}"] .ff-sw .chips__tray { display: grid; grid-template-rows: auto auto; gap: 4px; }
[data-figure="${ID}"] .ff-sw .chip {
  width: 100%; justify-content: flex-start; border-radius: var(--r-sm);
  min-height: 2.75rem; padding: 0.35rem 0.6rem;
  font-family: var(--font-ui); font-size: var(--text-xs); line-height: 1.25;
}
[data-figure="${ID}"] .ff-sw .chip::before {
  content: ""; flex-shrink: 0; width: 0.8rem; height: 0.8rem; border-radius: 50%;
  box-shadow: inset 0 0 0 1.5px var(--ink-3);
}
[data-figure="${ID}"] .ff-sw .chip[aria-pressed="true"]::before {
  box-shadow: inset 0 0 0 1.5px var(--accent), inset 0 0 0 4px var(--surface);
  background: var(--accent);
}
[data-figure="${ID}"] .ff-presets {
  flex: 1 1 100%; display: flex; flex-wrap: wrap; align-items: center; gap: var(--s-2) var(--s-3);
}
[data-figure="${ID}"] .ff-presets__k {
  font-family: var(--font-ui); font-size: var(--text-xs); font-weight: 600; color: var(--ink-3);
}
[data-figure="${ID}"] .ff-presets .btn {
  height: auto; min-height: var(--btn-h); padding-block: 0.35rem;
  white-space: normal; text-align: left; font-family: var(--font-ui);
}
[data-figure="${ID}"] .ff-presets .btn .tag { font-weight: 700; color: var(--accent); margin-right: 0.35rem; }
[data-figure="${ID}"] .ff-disc {
  flex: 1 1 100%; margin: 0; max-width: var(--measure);
  font-family: var(--font-ui); font-size: var(--text-xs); line-height: 1.5; color: var(--ink-3);
}
@container fig (max-width: 899.98px) {
  [data-figure="${ID}"] .ff-switches { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@container fig (max-width: 599.98px) {
  [data-figure="${ID}"] .ff-switches { gap: var(--s-2); }
  [data-figure="${ID}"] .ff-sw { padding: 0.5rem 0.5rem 0.55rem; }
}
`;

function injectCSS() {
  if (document.getElementById(`${ID}-style`)) return;
  const s = document.createElement('style');
  s.id = `${ID}-style`;
  s.textContent = CSS;
  document.head.append(s);
}

// ------------------------------------------------------------------ local kit-grammar parts (kit requests)
/** pale cancer wash ground for the tumor field (shared pattern from ch08-two-brakes) */
function tumourField(p, { x, y, w, h, rx }) {
  const grp = g(p, { class: 'fk-ground', 'data-fk-ground': '' });
  el('rect', { x, y, width: w, height: h, rx, fill: tone('cancer').wash, 'data-fk-ground': '' }, grp);
  return grp;
}

/** CD28 (role 'cd28') dimer pin at cell scale (shared pattern from ch08-two-brakes) */
function pairPin(p, { x, y, a = null, len = null, to = null, role = 'cd28', hr = 2.4, opacity = 1 }) {
  const grp = g(p, opacity < 1 ? { opacity } : {});
  const aa = a ?? ang(x, y, to[0], to[1]);
  const L = len ?? Math.hypot(to[0] - x, to[1] - y);
  const R = ROLE[role];
  const [sx, sy] = polar(x, y, L * 0.5, aa);
  el('line', { x1: x, y1: y, x2: sx, y2: sy, stroke: R.line, 'stroke-width': 1.5 }, grp);
  for (const sg of [-1, 1]) {
    const [hx, hy] = polar(sx, sy, Math.max(1.5, L * 0.5 - hr * 0.2), aa + sg * 26);
    el('line', { x1: sx, y1: sy, x2: hx, y2: hy, stroke: R.line, 'stroke-width': 1.3 }, grp);
    F.dot(grp, hx, hy, hr, role);
  }
  return { grp, tip: polar(x, y, L + hr, aa) };
}

/** verdict disc: ✓ ≈ ✕ in white on green, slate or carmine (shared pattern from ch12-combinations) */
function verdictDisc(p, x, y, kind, r = 12) {
  const grp = g(p, { class: 'fk-verdict' });
  el('circle', { cx: x, cy: y, r, fill: kind === 'yes' ? ROLE.go.lit : kind === 'no' ? ROLE.brake.lit : INK.type2 }, grp);
  F.verdictMark(grp, { x, y, kind, s: r, color: INK.white, w: 2.1 });
  return grp;
}

/** ghosted '+' badge where the viridian '+' sits when signal 2 is present (dashed 'off' ring + faint '+') */
function ghostPlusChip(p, { x, y, r = 8 }) {
  const grp = g(p, { class: 'fk-ghost-plus' });
  F.chip(grp, { x, y, r, sign: 1, state: 'off' });
  const a = r * 0.48;
  const w = Math.max(1.5, r * 0.21);
  el('line', { x1: x - a, y1: y, x2: x + a, y2: y, stroke: ROLE.go.lit, 'stroke-width': w, opacity: 0.48 }, grp);
  el('line', { x1: x, y1: y - a, x2: x, y2: y + a, stroke: ROLE.go.lit, 'stroke-width': w, opacity: 0.48 }, grp);
  return grp;
}

/** enlarged horizontal MHC-I (left) + TCR (right) molecular icon for the Affinity readout.
 *  High affinity: raised vermilion square neoantigen met flush by deep TCR + crisp recognition ring.
 *  Low affinity: flat sand self peptide met loosely (lifted) by muted TCR, no ring. */
function affinityGlyph(p, { x, y, s = 3.8, high = false }) {
  const grp = g(p, { class: 'fk-affinity-glyph' });
  const inner = g(grp, { transform: `translate(${fx(x)},${fx(y)}) rotate(90)` });
  const half = (F.SYN.gap / 2) * s;
  F.mhc1(inner, {
    x: 0, y: half, s, dir: -1, tm: false, labels: false,
    peptide: high ? 'neo' : 'self',
    shape: high ? 'square' : 'circle',
    emph: high ? 'subject' : 'context',
  });
  F.tcr(inner, {
    x: 0, y: -half, s, dir: 1, cd3: false, tm: false, labels: false,
    lift: high ? 0 : 0.38,
    emph: high ? 'subject' : 'context',
  });
  if (high) {
    F.recognition(grp, { x: x - 0.8 * s, y, r: 4.5 * s, line: 'cd8', lw: 1.6, chip: false });
  }
  return grp;
}

// ------------------------------------------------------------------ leaders that end beside what they name
/** a mark a leader names, as points and segments padded by r (a ring or chip: its centre and radius) */
const ringMark = (x, y, r) => ({ c: [x, y], pts: [[x, y]], segs: [], r });
/** the same for a yPin (from its hinge and stem tip: the stem, the two arms, the stroke) */
function yMark(pin) {
  const [hx, hy] = pin.at.hinge;
  const [tx, ty] = pin.at.tip;
  const L = Math.hypot(tx - hx, ty - hy) || 1;
  const s = L / 7;
  const ux = (tx - hx) / L;
  const uy = (ty - hy) / L;
  const arm = (k) => [hx - 6 * s * ux - k * 5.5 * s * uy, hy - 6 * s * uy + k * 5.5 * s * ux];
  const pts = [[hx, hy], [tx, ty], arm(1), arm(-1)];
  return { c: [hx + 0.5 * s * ux, hy + 0.5 * s * uy], pts, segs: pts.slice(1).map((q) => [pts[0], q]), r: 2.3 * s };
}
const segDist = (a, b, c) => {
  const vx = b[0] - a[0];
  const vy = b[1] - a[1];
  const t = Math.min(1, Math.max(0, ((c[0] - a[0]) * vx + (c[1] - a[1]) * vy) / (vx * vx + vy * vy || 1)));
  return Math.hypot(a[0] + vx * t - c[0], a[1] + vy * t - c[1]);
};
const markDist = (m, q) => (m.segs.length
  ? Math.min(...m.segs.map(([a, b]) => segDist(a, b, q)))
  : Math.hypot(q[0] - m.c[0], q[1] - m.c[1])) - m.r;

/** where a leader to t leaves its label: F.leaderFrom, except that a leader going up out of the block
 *  starts just above the name's capitals, so that the stub joins its label */
function leaderStart(box, t) {
  const s = F.leaderFrom(box, t);
  return s[1] === box.y0 - 4 ? [s[0], box.nameY - 14] : s;
}

/** a label whose leader ends just outside the mark it names (its dot never covers the mark), on the
 *  first side, from the one facing the label and then `angles`, whose straight run is clear of the mark
 *  and of the cells in `blockers` ([x, y, r]); if none is, on the side facing the label (on a ring's rim
 *  with `rim`, which leaves what the ring holds in view) */
function labelBeside(p, o, m, { blockers = [], angles = [], gap = 4.5, clear = 4, minLen = 12, rim = false } = {}) {
  const box = F.measureLabel(p, o);
  const s0 = F.leaderFrom(box, m.c);
  const tries = [ang(m.c[0], m.c[1], s0[0], s0[1]), ...angles];
  const endAt = (a, off = gap) => {
    const ux = Math.cos((a * Math.PI) / 180);
    const uy = Math.sin((a * Math.PI) / 180);
    const ext = Math.max(...m.pts.map(([x, y]) => (x - m.c[0]) * ux + (y - m.c[1]) * uy)) + m.r + off;
    return [m.c[0] + ux * ext, m.c[1] + uy * ext];
  };
  const clearRun = (s, t) => {
    if (Math.hypot(t[0] - s[0], t[1] - s[1]) < minLen) return false;
    for (let i = 0; i <= 24; i++) {
      const q = [s[0] + ((t[0] - s[0]) * i) / 24, s[1] + ((t[1] - s[1]) * i) / 24];
      if (markDist(m, q) < gap - 0.5) return false;
      if (blockers.some(([bx, by, br]) => Math.hypot(q[0] - bx, q[1] - by) < br + clear)) return false;
    }
    return true;
  };
  for (const a of tries) {
    const t = endAt(a);
    const s = leaderStart(box, t);
    if (clearRun(s, t)) return F.label(p, { ...o, to: t, from: s });
  }
  const t = endAt(tries[0], rim ? 0 : gap);
  return F.label(p, { ...o, to: t, from: leaderStart(box, t) });
}

/** a point inside a cell's body, k of the way from its centre to its outline at `deg`: a leader's dot
 *  there reads as the leader's end, not as one of the cell's own knobbed pins */
const inside = (cell, deg, k = 0.55) => {
  const [ex, ey] = cell.edge(deg);
  return [cell.x + (ex - cell.x) * k, cell.y + (ey - cell.y) * k];
};
/** F.label with its leader joined to the block (see leaderStart), unless it runs through `via` */
function labelTo(p, o) {
  if (o.via) return F.label(p, o);
  return F.label(p, { ...o, from: leaderStart(F.measureLabel(p, o), o.to) });
}

// ------------------------------------------------------------------ shared scene primitives
/** docked naive CD8 T cell on the dendritic cell along radial angle `deg`.
 *  `costim`: 'full' (strong alarm: B7/CD28 + solid '+' chip), 'sparse' (weak alarm weakly-primed:
 *  muted B7/CD28, no solid '+'), or 'none' (anergic: faint cell, faint signal-1 ring, ghosted '+'). */
function dockNaiveT(art, fxLayer, dc, deg, {
  rT, neo, costim, chipAngle, b7Side, compact, reg,
}) {
  const anergic = costim === 'none';
  const pinLen = compact ? 6.5 : 9;
  const pepR = compact ? 3.2 : 4.2;
  const tcrLen = compact ? 6.5 : 8.8;
  const cup = compact ? 3.1 : 4.1;

  const [mx, my] = dc.edge(deg);
  const mhcWrap = g(art);
  const mhc = F.mhcPin(mhcWrap, {
    x: mx, y: my, ang: deg, len: pinLen, r: pepR,
    role: neo ? 'hot' : 'pep',
    shape: neo ? 'square' : 'circle',
  });
  reg(mhcWrap, {
    kind: 'mhc',
    name: neo ? 'MHC class I with neoantigen' : 'MHC class I with self peptide',
    gloss: neo
      ? 'A mutated peptide unique to the tumor; T cells that bind it with high affinity were never deleted in the thymus.'
      : 'A peptide from a normal protein; surviving T cells bind it weakly because high-affinity ones were deleted in the thymus.',
    fill: neo ? ROLE.hot.text : ROLE.self.text,
  });

  // Loose vs snug contact spacing (visible at cell scale, matching the Affinity glyph)
  const contactGap = neo ? 0.2 : (compact ? 2.4 : 3.4);
  const reach = pinLen + pepR * 1.85 + tcrLen + cup + contactGap + rT;
  const [tx, ty] = polar(mx, my, reach, deg);
  const faceDeg = deg + 180;

  const cellEmph = anergic ? 'faint' : neo ? 'subject' : 'context';
  const cellOp = anergic ? 0.68 : 1;
  const tWrap = g(art);
  const tc = F.tCell(tWrap, {
    x: tx, y: ty, r: rT, kind: 'cd8',
    state: costim === 'full' ? 'resting' : 'naive',
    emph: cellEmph, opacity: cellOp, granules: false,
  });

  const [rx, ry] = tc.edge(faceDeg);
  const distToHead = Math.hypot(mhc.head[0] - rx, mhc.head[1] - ry);
  const tcrG = g(tWrap, !neo || anergic ? { opacity: anergic ? 0.55 : 0.68 } : {});
  F.tcrPin(tcrG, {
    x: rx, y: ry, ang: ang(rx, ry, mhc.head[0], mhc.head[1]),
    len: Math.max(3.5, distToHead - cup * (neo ? 1.05 : 1.38)), cup,
  });

  reg(tWrap, anergic
    ? {
      kind: 'anergic-t',
      name: 'Anergic T cell',
      gloss: 'Received signal 1 (peptide–MHC) without signal 2 (B7), so it stalls instead of multiplying.',
      fill: INK.type2,
    }
    : {
      kind: 'docked-t',
      name: neo ? 'High-affinity matching T cell' : 'Low-affinity matching T cell',
      gloss: costim === 'full'
        ? 'Receives both signal 1 (peptide in MHC) and signal 2 (B7), triggering clonal expansion.'
        : 'Receives signal 1 and sparse B7 under a weak alarm, so few T cells leave and they do not multiply.',
      fill: tone('cd8').text,
    });

  // Signal 1 recognition ring: crisp for high-affinity active, muted for low-affinity, faint on anergic cells
  const ringR = anergic ? (compact ? 6.0 : 8.2) : neo ? (compact ? 6.6 : 9.0) : (compact ? 6.2 : 8.4);
  if (anergic) {
    el('circle', {
      cx: mhc.head[0], cy: mhc.head[1], r: ringR,
      fill: 'none', stroke: tone('cd8', 'context').line, 'stroke-width': 1.1, opacity: 0.42,
    }, fxLayer);
  } else if (neo) {
    F.recognition(fxLayer, { x: mhc.head[0], y: mhc.head[1], r: ringR, line: 'cd8', lw: 1.5, chip: false });
  } else {
    el('circle', {
      cx: mhc.head[0], cy: mhc.head[1], r: ringR,
      fill: 'none', stroke: tone('cd8', 'context').line, 'stroke-width': 1.2, opacity: 0.48,
    }, fxLayer);
  }

  // Costimulation (B7/CD28) & signal-2 chip position (identical slot for mature '+' and weak ghosted '+')
  const chipR = compact ? 6.2 : 8.2;
  const chipPos = polar(tx, ty, rT + chipR + (compact ? 3 : 4.2), chipAngle);

  if (costim === 'full' || costim === 'sparse') {
    const b7Deg = deg + b7Side * (compact ? 11 : 12);
    const [bx, by] = dc.edge(b7Deg);
    const b7Wrap = g(art, costim === 'sparse' ? { opacity: 0.62 } : {});
    const b7 = F.b7Pin(b7Wrap, {
      x: bx, y: by, ang: deg,
      len: compact ? 5.2 : 7.5, r: compact ? 2.1 : 2.8,
    });
    const [cx, cy] = tc.edge(ang(tx, ty, b7.tip[0], b7.tip[1]));
    pairPin(b7Wrap, {
      x: cx, y: cy, to: b7.tip, role: 'cd28',
      hr: compact ? 1.7 : 2.2, opacity: costim === 'sparse' ? 0.7 : 1,
    });
    reg(b7Wrap, {
      kind: 'b7',
      name: costim === 'full' ? 'B7 and CD28 (signal 2)' : 'Sparse B7 (weak signal 2)',
      gloss: costim === 'full'
        ? 'Mature dendritic cells raise B7 to engage CD28 on T cells, delivering activating signal 2 (+).'
        : 'Without a strong adjuvant, immature dendritic cells display little B7, limiting T-cell expansion.',
      fill: ROLE.go.text,
    });
    if (costim === 'full') {
      const chipWrap = g(fxLayer);
      F.chip(chipWrap, { x: chipPos[0], y: chipPos[1], r: chipR, sign: 1, state: 'on' });
      reg(chipWrap, {
        kind: 'b7',
        name: 'Signal 2 (+)',
        gloss: 'Costimulation through B7 and CD28 activates the T cell to divide into many copies.',
        fill: ROLE.go.text,
      });
    }
  } else {
    const ghostWrap = g(fxLayer);
    ghostPlusChip(ghostWrap, { x: chipPos[0], y: chipPos[1], r: chipR });
    reg(ghostWrap, {
      kind: 'no-sig2',
      name: 'No signal 2',
      gloss: 'No B7/CD28 costimulation reaches this T cell; signal 1 alone pushes it into anergy.',
      fill: INK.type2,
    });
  }

  return { tc, mhc, chipPos, chipR, ringR, tWrap };
}

/** draws a T cell interacting with a target cancer cell in the tumor panel.
 *  role:
 *    'kill'         actively killing an MHC-I+ cell (MHC-I aligned in TCR cup, forward granules, ring; anti-PD-1 if released, no brake if PD-L1-negative)
 *    'brake'        docked on an MHC-I+ PD-L1+ cell (MHC-I aligned in TCR cup; flank PD-1 meets flank PD-L1 + carmine '−' chip; dimmed/resting)
 *    'probe-hiding' stalled unpolarized standoff at a bare MHC-less cell (no aimed granules, no MHC-I, no PD-L1 in TCR cup; outward anti-PD-1)
 *    'probe-weak'   unpolarized standoff beside an intact MHC-I+ cell (weak priming / low affinity; outward anti-PD-1) */
function drawAttacker(art, fxLayer, {
  tx, ty, rT, targetCell, role, neo, strong, released, compact, side = 1, pdOff = 56, reg,
}) {
  const faceDeg = ang(tx, ty, targetCell.x, targetCell.y);
  const targetOutDeg = ang(targetCell.x, targetCell.y, tx, ty);
  const isKill = role === 'kill';
  const isBrake = role === 'brake';
  const isHiding = role === 'probe-hiding';

  const tcrLen = compact ? 5.2 : 7.4;
  const cup = compact ? 2.7 : 3.5;

  // Aligned MHC-I–peptide on target cell whenever the target carries MHC-I (kill, brake, probe-weak)
  let mhcContact = null;
  if (!isHiding) {
    const [mx, my] = targetCell.edge(targetOutDeg);
    const mLen = compact ? 4.4 : 6.2;
    const mR = compact ? 2.5 : 3.4;
    const mhcG = g(art);
    mhcContact = F.mhcPin(mhcG, {
      x: mx, y: my, ang: targetOutDeg, len: mLen, r: mR,
      role: neo ? 'hot' : 'pep', shape: neo ? 'square' : 'circle',
    });
  }

  // T-cell body state & granules (strictly consistent across strong vs weak alarm, and unpolarized on MHC-less cells!)
  const cellState = isKill ? 'activated' : 'resting';
  const cellEmph = isBrake
    ? 'context'
    : (neo && strong) ? 'subject' : 'context';
  const wantGranules = isBrake ? false : isKill ? true : strong;

  const tWrap = g(art);
  const tc = F.tCell(tWrap, {
    x: tx, y: ty, r: rT, kind: 'cd8',
    state: cellState,
    polarity: faceDeg,
    emph: cellEmph,
    granules: wantGranules,
    opacity: isBrake ? 0.86 : 1,
  });

  // TCR pin facing the target (flush to aligned MHC-I peptide when recognized/docked; open at standoff when hiding)
  const [rx, ry] = tc.edge(faceDeg);
  let len = tcrLen;
  if (mhcContact) {
    const d = Math.hypot(mhcContact.head[0] - rx, mhcContact.head[1] - ry);
    len = Math.max(3.2, Math.min(tcrLen + 3.5, d - cup * (neo ? 1.05 : 1.3)));
  }
  const tcrG = g(tWrap, !neo || isBrake ? { opacity: 0.72 } : {});
  const tcr = F.tcrPin(tcrG, { x: rx, y: ry, ang: faceDeg, len, cup });

  if (isKill) {
    const ringAt = mhcContact ? mhcContact.head : tcr.tip;
    if (neo) {
      F.recognition(fxLayer, { x: ringAt[0], y: ringAt[1], r: compact ? 6.0 : 8.4, line: 'cd8', lw: 1.5, chip: false });
    } else {
      el('circle', {
        cx: ringAt[0], cy: ringAt[1], r: compact ? 5.6 : 7.8,
        fill: 'none', stroke: tone('cd8', 'context').line, 'stroke-width': 1.2, opacity: 0.52,
      }, fxLayer);
    }
  }

  // Name the T cell
  reg(tWrap, isKill
    ? {
      kind: 'killer-t',
      name: neo ? 'Armed killer T cell' : 'Low-affinity killer T cell',
      gloss: 'Recognizes the peptide on MHC class I and moves its cytotoxic granules to the contact to trigger apoptosis.',
      fill: tone('cd8').text,
    }
    : isBrake
      ? {
        kind: 'braked-t',
        name: 'Halted killer T cell',
        gloss: 'Its TCR recognized the peptide on MHC class I, but PD-1 bound PD-L1 on the cancer cell and inhibited killing.',
        fill: INK.type2,
      }
      : {
        kind: 'probing-t',
        name: isHiding ? (strong ? 'Stalled killer T cell' : 'Stalled T cell') : 'Probing T cell',
        gloss: isHiding
          ? (strong
            ? 'Cannot recognize a cancer cell with no MHC class I, so its cytotoxic granules do not move to the contact.'
            : 'Cannot recognize a cancer cell with no MHC class I, so it stalls without engaging.')
          : !strong
            ? (!neo
              ? 'Low-affinity binding and weak priming without full signal 2 leave this T cell poorly armed even with PD-1 blocked.'
              : 'Weak priming without full signal 2 leaves this T cell poorly armed even with PD-1 blocked.')
            : 'Low-affinity self-peptide binding fails to trigger killing reliably at every contact, and too few cells arrive.',
        fill: tone('cd8').text,
      });

  // Flank PD-1 pin (never in the TCR cup!)
  const pdDeg = faceDeg + side * pdOff;
  const [px, py, pn] = tc.edge(pdDeg);
  const pdLen = compact ? 4.8 : 6.8;
  const pdWrap = g(art);
  const pd = F.pd1Pin(pdWrap, { x: px, y: py, ang: pn, len: pdLen, r: compact ? 2.0 : 2.6 });

  let drugPin = null;
  let minusAt = null;

  if (isBrake) {
    // Flank PD-L1 pin emerging from cancer cell's flank to meet PD-1's tip (never in TCR cup!)
    const cDeg = ang(targetCell.x, targetCell.y, pd.tip[0], pd.tip[1]);
    const [cx, cy] = targetCell.edge(cDeg);
    const pdlAng = ang(cx, cy, pd.tip[0], pd.tip[1]);
    const pdlDist = Math.hypot(pd.tip[0] - cx, pd.tip[1] - cy);
    const pdlWrap = g(art);
    F.pdl1Pin(pdlWrap, { x: cx, y: cy, ang: pdlAng, len: Math.max(3.6, Math.min(8, pdlDist * 0.5)), r: compact ? 2.2 : 2.7 });
    minusAt = polar(px, py, compact ? 9.5 : 13, pn + side * 30);
    const chipWrap = g(fxLayer);
    F.chip(chipWrap, { x: minusAt[0], y: minusAt[1], r: compact ? 6.2 : 8.0, sign: -1, state: 'on' });
    reg(chipWrap, {
      kind: 'brake',
      name: 'PD-1 / PD-L1 brake (−)',
      gloss: 'PD-L1 on the cancer cell engages PD-1 on the T cell and sends an inhibitory signal that halts attack.',
      fill: ROLE.brake.text,
    });
  } else if (released) {
    const drugWrap = g(art);
    drugPin = F.yPin(drugWrap, {
      tip: pd.tip, ang: pn, size: compact ? 6.8 : 9.0, variant: 'drug', arm: side > 0 ? 1 : 2,
    });
    reg(drugWrap, {
      kind: 'drug',
      name: 'Anti-PD-1 antibody',
      gloss: 'Binds PD-1 on the T cell so PD-L1 cannot engage it; the brake is blocked.',
      fill: ROLE.drug.text,
    });
  }

  return { tc, tWrap, pd, drugPin, minusAt, tcr, mhcContact };
}

/** adds clean, readable MHC-I and/or flank PD-L1 surface pins around a live cancer cell */
function dressCancerPins(art, cell, { mhcAngles = [], pdl1Angles = [], neo, compact }) {
  const mLen = compact ? 4.4 : 6.2;
  const mR = compact ? 2.5 : 3.4;
  const pLen = compact ? 4.6 : 6.2;
  const pR = compact ? 2.1 : 2.6;
  for (const d of mhcAngles) {
    const [x, y, n] = cell.edge(d);
    F.mhcPin(art, { x, y, ang: n, len: mLen, r: mR, role: neo ? 'hot' : 'pep', shape: neo ? 'square' : 'circle' });
  }
  for (const d of pdl1Angles) {
    const [x, y, n] = cell.edge(d);
    F.pdl1Pin(art, { x, y, ang: n, len: pLen, r: pR });
  }
}

/** builds a solid large tumor cluster: organic inner spiral core + evenly spaced outer rim */
function buildLargeTumor(cx, cy, { nCore, nRim, coreStep, rimRx, rimRy, rBase, seed0 = 400 }) {
  const core = [];
  for (let i = 0; i < nCore; i++) {
    const rr = coreStep * Math.sqrt(i + 0.35);
    const th = i * GOLDEN + 0.35;
    const x = cx + Math.cos(th) * rr * 1.06;
    const y = cy + Math.sin(th) * rr * 0.94;
    core.push({ i, x, y, r: rBase - 0.5 + ((i * 5) % 3) * 0.6, seed: seed0 + i, isRim: false });
  }
  const rim = [];
  for (let k = 0; k < nRim; k++) {
    const baseDeg = -180 + (k + 0.5) * (360 / nRim);
    const jitter = (((k * 17) % 5) - 2) * 1.2;
    const rad = (baseDeg + jitter) * (Math.PI / 180);
    const rScale = 0.97 + ((k * 7) % 3) * 0.03;
    const x = cx + Math.cos(rad) * rimRx * rScale;
    const y = cy + Math.sin(rad) * rimRy * rScale;
    const outDeg = Math.atan2(y - cy, x - cx) * (180 / Math.PI);
    rim.push({ i: nCore + k, x, y, r: rBase + ((k * 3) % 3) * 0.65, seed: seed0 + nCore + k, isRim: true, outDeg });
  }
  const pickAtAngles = (degs, exclude = new Set()) => {
    const used = new Set(exclude);
    const out = [];
    for (const targetA of degs) {
      let best = null, bestD = Infinity;
      for (const c of rim) {
        if (used.has(c.i)) continue;
        const d = angDiff(c.outDeg, targetA);
        if (d < bestD) { bestD = d; best = c; }
      }
      if (best) { used.add(best.i); out.push(best); }
    }
    return out;
  };
  return { core, rim, pickAtAngles };
}

/** lifts an MHC-less hiding cancer cell into a clearly distinct bare dusty-plum tone */
function makeHidingTone(cell) {
  return F.lift(cell, 0.145, 0.52);
}

/** subtle previous-extent contour showing that a tier-0 mass is visibly expanding outward */
function drawGrowthContour(p, cx, cy, rx, ry) {
  el('ellipse', {
    cx: fx(cx), cy: fx(cy), rx: fx(rx), ry: fx(ry),
    fill: 'none', stroke: tone('cancer', 'context').line,
    'stroke-width': 1.4, 'stroke-dasharray': '2.5 4.5', opacity: 0.72,
    class: 'fk-ground', 'data-fk-ground': '',
  }, p);
}

// ------------------------------------------------------------------ layout geometry tables
function layoutGeom(name) {
  if (name === 'desktop') {
    return {
      name, compact: false, pad: 32,
      node: { cx: 220, cy: 278, rx: 192, ry: 204, hilum: 0, dcX: 124, dcY: 278, dcR: [35, 38], rT: 15, rDiv: 16.5, rExit: 13.5, rNaive: 9.5 },
      bridge: { pts: [[422, 278], [502, 278]], labelAt: [462, 265], anchor: 'middle' },
      tumor: { x: 516, y: 48, w: 604, h: 456, rx: 24, cx: 874, cy: 282, nCore: 22, nRim: 16, coreStep: 15, rimRx: 98, rimRy: 86, rBase: 17, rT: 15.5, rMicroC: 22, rMicroT: 16.5 },
      readout: {
        ruleY: 520,
        tallyCap: [32, 548], tallyAt: [32, 568], tallyCell: 24, tallyGap: 6,
        affCap: [306, 548], affGlyph: [362, 586, 4.1], affText: [428, 592, 'fk-head'],
        outCap: [516, 548], outDisc: [530, 586, 13], outText: [554, 582, 592, 68, 'fk-name', 21],
      },
      caps: {
        node: [32, 32], tumor: [516, 32], illus: [1120, 32], headerH: 46,
      },
    };
  }
  if (name === 'tablet') {
    return {
      name, compact: false, pad: 20,
      node: { cx: 300, cy: 158, rx: 276, ry: 104, hilum: 90, dcX: 136, dcY: 158, dcR: [23, 25], rT: 10.2, rDiv: 13, rExit: 10.5, rNaive: 8 },
      bridge: { pts: [[300, 268], [300, 312]], labelAt: [314, 298], anchor: 'start' },
      tumor: { x: 20, y: 326, w: 560, h: 274, rx: 20, cx: 342, cy: 462, nCore: 18, nRim: 14, coreStep: 11, rimRx: 64, rimRy: 56, rBase: 12.5, rT: 11.5, rMicroC: 17, rMicroT: 12 },
      readout: {
        ruleY: 614,
        tallyCap: [20, 638], tallyAt: [20, 654], tallyCell: 20, tallyGap: 5,
        affCap: [312, 638], affGlyph: [364, 668, 3.4], affText: [418, 674, 'fk-head'],
        outCap: [20, 702], outDisc: [33, 728, 12], outText: [54, 723, 733, 68, 'fk-name', 19],
      },
      caps: {
        node: [20, 24], tumor: [20, 316], illus: [580, 24], headerH: 36,
      },
    };
  }
  return {
    name: 'compact', compact: true, pad: 14,
    node: { cx: 164, cy: 144, rx: 150, ry: 84, hilum: 90, dcX: 76, dcY: 144, dcR: [20, 22], rT: 9.2, rDiv: 11, rExit: 9, rNaive: 7 },
    bridge: { pts: [[164, 232], [164, 284]], labelAt: [176, 276], anchor: 'start' },
    tumor: { x: 14, y: 306, w: 300, h: 248, rx: 18, cx: 174, cy: 436, nCore: 14, nRim: 12, coreStep: 9.8, rimRx: 47, rimRy: 43, rBase: 10, rT: 9.2, rMicroC: 14.5, rMicroT: 9.8 },
    // compact: the verdict comes first under the rule (its heading at one place in every state) and
    // the tally row closes the plate; the gap above the tally row is sized for the three-line verdict
    readout: {
      ruleY: 564,
      outCap: [14, 586], outDisc: [26, 614, 11.5], outText: [44, 610, 619, 45, 'fk-zone is-on', 18],
      tallyCap: [14, 678], tallyAt: [14, 692], tallyCell: 17, tallyGap: 4,
      affCap: [192, 678], affGlyph: [228, 703, 2.7], affText: [274, 708, 'fk-name'],
    },
    caps: {
      node: [14, 20], tumor: [14, 298], illus: [314, 20], headerH: 30,
    },
  };
}

// ------------------------------------------------------------------ LYMPH NODE SCENE (all 4 priming states × 3 layouts)
function drawNodeScene(parent, G, cfg, reg) {
  const [TARGET, ALARM] = cfg;
  const NEO = !!TARGET;
  const STRONG = !!ALARM;
  const PRIMED = primedOf(cfg);
  const { node: N, bridge: B, compact } = G;

  const art = g(parent);
  const fxLayer = g(parent);
  const labs = g(parent, { class: 'ff-scene-labs', style: 'pointer-events:none' });
  const exitGroup = g(art);

  // Background unmatched naive T cells: context emphasis so they hold clearly in greyscale
  let naivePts;
  if (G.name === 'desktop') {
    naivePts = NEO
      ? [[302, 118], [340, 138], [368, 170], [384, 206], [374, 362], [358, 396], [296, 444], [234, 458]]
      : [[302, 118], [340, 138], [368, 170], [384, 206], [326, 188], [374, 360], [360, 394], [298, 444], [236, 458], [342, 330]];
  } else if (G.name === 'tablet') {
    naivePts = NEO
      ? [[342, 78], [398, 82], [452, 94], [496, 114], [528, 148], [516, 184], [486, 152], [446, 128]]
      : [[338, 78], [394, 82], [448, 94], [492, 114], [526, 148], [516, 184], [482, 152], [438, 126], [392, 114], [462, 178]];
  } else {
    naivePts = NEO
      ? [[196, 80], [236, 88], [268, 108], [286, 138], [272, 170]]
      : [[196, 80], [236, 88], [268, 108], [286, 138], [244, 122], [274, 172], [244, 194]];
  }
  const cellsHere = naivePts.map(([nx, ny]) => [nx, ny, N.rNaive]); // what the scene's leaders must clear
  for (const [nx, ny] of naivePts) {
    const nw = g(art);
    F.tCell(nw, { x: nx, y: ny, r: N.rNaive, kind: 'cd8', state: 'naive', emph: 'context', granules: false, opacity: 0.85 });
    reg(nw, {
      kind: 'naive-t',
      name: 'Unmatched naive T cell',
      gloss: 'Its T-cell receptor does not fit this peptide, so it stays quiet in the lymph node.',
      fill: INK.type2,
    });
  }

  // Dendritic cell (seed 28: arms at 35°, 107°, 179°, -109°, -37°)
  const dcWrap = g(art);
  const dcR = STRONG ? N.dcR[1] : N.dcR[0];
  const dc = F.dendritic(dcWrap, {
    x: N.dcX, y: N.dcY, r: dcR, arms: 5, seed: 28,
    state: STRONG ? 'mature' : 'immature',
    emph: STRONG ? 'subject' : 'context',
  });
  reg(dcWrap, {
    kind: 'dc',
    name: STRONG ? 'Mature dendritic cell' : 'Immature dendritic cell',
    gloss: STRONG
      ? 'Activated by a strong alarm: displays vaccine peptides on MHC class I and raises B7 (signal 2).'
      : 'Weak danger signal: presents peptide on MHC class I with little B7, so few T cells multiply.',
    fill: tone('dc').text,
  });

  if (STRONG) {
    const freeB7 = NEO ? [-144, 144] : [-144, 144, -76, 76];
    for (const a of freeB7) {
      const [bx, by, bn] = dc.edge(a);
      F.b7Pin(art, { x: bx, y: by, ang: bn, len: compact ? 5.2 : 7.2, r: compact ? 2.1 : 2.8 });
    }
  }

  // Docked T cells (radial rays with zero converging chips or crossing leaders)
  const dockSpec = NEO
    ? (G.name === 'desktop'
      ? [
        { deg: -72, chipAngle: -32, b7Side: 1 },
        { deg: -22, chipAngle: -68, b7Side: -1 },
        { deg: 22, chipAngle: 68, b7Side: 1 },
        { deg: 72, chipAngle: 32, b7Side: -1 },
      ]
      : [
        { deg: -64, chipAngle: -24, b7Side: 1 },
        { deg: -20, chipAngle: -62, b7Side: -1 },
        { deg: 20, chipAngle: 62, b7Side: 1 },
        { deg: 64, chipAngle: 24, b7Side: -1 },
      ])
    : [
      { deg: -24, chipAngle: -72, b7Side: -1 },
      { deg: 24, chipAngle: 72, b7Side: 1 },
    ];

  const docked = dockSpec.map((sp, idx) => {
    let costim;
    if (STRONG) costim = 'full';
    else if (NEO) costim = (idx === 0 || idx === 3) ? 'none' : 'sparse'; // 2/4 anergic, 2/4 sparse B7
    else costim = idx === 1 ? 'none' : 'sparse'; // 1/2 anergic, 1/2 sparse B7
    return dockNaiveT(art, fxLayer, dc, sp.deg, {
      rT: N.rT, neo: NEO, costim, chipAngle: sp.chipAngle, b7Side: sp.b7Side, compact, reg,
    });
  });

  // Dividing (STRONG only!) and exiting primed T cells
  const addDiv = (x, y, a, emph) => {
    const dw = g(exitGroup);
    F.tCell(dw, { x, y, r: N.rDiv, kind: 'cd8', state: 'dividing', ang: a, emph });
    cellsHere.push([x, y, N.rDiv * 1.3]);
    reg(dw, {
      kind: 'dividing-t',
      name: 'Dividing T cell',
      gloss: 'Activated by both signal 1 and signal 2; multiplying into a clone of killer T cells.',
      fill: tone('cd8').text,
    });
  };
  const addExit = (x, y, pol, emph, granules) => {
    const ew = g(exitGroup);
    F.tCell(ew, { x, y, r: N.rExit, kind: 'cd8', state: 'activated', polarity: pol, emph, granules });
    cellsHere.push([x, y, N.rExit * 1.2]);
    reg(ew, {
      kind: 'primed-t',
      name: STRONG ? 'Primed killer T cell' : 'Weakly primed T cell',
      gloss: STRONG
        ? 'Carries cytotoxic granules and leaves the lymph node to travel to the tumor.'
        : granules
          ? 'Received sparse B7 under a weak alarm: carries cytotoxic granules but leaves without clonal expansion.'
          : 'Leaves the lymph node poorly armed and without clonal expansion under a weak alarm.',
      fill: tone('cd8').text,
    });
  };

  if (G.name === 'desktop') {
    if (PRIMED === 1) {
      addExit(350, 278, 0, 'context', false);
    } else if (PRIMED === 3 && STRONG) {
      addDiv(284, 248, -18, 'context');
      addExit(354, 294, 0, 'context', 'rear');
    } else if (PRIMED === 3 && !STRONG) {
      // [1,0]: NO division; 2 sparse-B7-primed cells carry rear granules + 1 unarmed T cell
      addExit(300, 238, 8, 'context', 'rear');
      addExit(352, 278, 0, 'context', false);
      addExit(300, 318, -8, 'context', 'rear');
    } else {
      addDiv(282, 222, -24, 'subject');
      addDiv(282, 334, 24, 'subject');
      for (const [lx, ly, pol] of [[338, 246, 12], [366, 268, 4], [366, 296, -4], [338, 318, -12]]) {
        addExit(lx, ly, pol, 'subject', 'rear');
      }
    }
  } else if (G.name === 'tablet') {
    if (PRIMED === 1) {
      addExit(300, 218, 90, 'context', false);
    } else if (PRIMED === 3 && STRONG) {
      addDiv(284, 152, 24, 'context');
      addExit(308, 218, 90, 'context', 'rear');
    } else if (PRIMED === 3 && !STRONG) {
      addExit(276, 174, 65, 'context', 'rear');
      addExit(324, 152, 90, 'context', false);
      addExit(316, 192, 90, 'context', 'rear');
    } else {
      addDiv(282, 134, 18, 'subject');
      addDiv(352, 162, 34, 'subject');
      for (const [lx, ly, pol] of [[266, 208, 80], [298, 222, 90], [332, 216, 108], [368, 204, 120]]) {
        addExit(lx, ly, pol, 'subject', 'rear');
      }
    }
  } else {
    // compact: keep dividing/exiting cells cleanly inside y = 104..202
    if (PRIMED === 1) {
      addExit(192, 186, 95, 'context', false);
    } else if (PRIMED === 3 && STRONG) {
      addDiv(186, 138, 22, 'context');
      addExit(182, 192, 95, 'context', 'rear');
    } else if (PRIMED === 3 && !STRONG) {
      // [1,0]: NO division on compact either (MUST-FIX 4!); 2 sparse-B7-primed cells carry rear granules + 1 unarmed
      addExit(182, 124, 72, 'context', 'rear');
      addExit(212, 156, 95, 'context', false);
      addExit(178, 192, 95, 'context', 'rear');
    } else {
      addDiv(182, 120, 18, 'subject');
      addDiv(214, 158, 34, 'subject');
      for (const [lx, ly, pol] of [[162, 196, 85], [190, 196, 95], [220, 188, 115], [244, 146, 125]]) {
        addExit(lx, ly, pol, 'subject', 'rear');
      }
    }
  }

  // Labels inside the lymph node (MHC label points directly to a DOCKED MHC–TCR contact: MUST-FIX 3!)
  const dcTop = dc.edge(-108);
  const bottomDocked = docked[docked.length - 1];
  // the MHC and No-signal-2 leaders end beside the ring or chip they name, clear of the cells
  const blockers = [
    ...cellsHere,
    [dc.x, dc.y, dcR * 1.15],
    // the dendritic cell's arms, as runs of small discs out to each tip
    ...dc.at.tips.flatMap(([ax, ay]) => [0.5, 0.58, 0.66, 0.74, 0.82, 0.9, 0.97]
      .map((f) => [dc.x + (ax - dc.x) * f, dc.y + (ay - dc.y) * f, dcR * (STRONG ? 0.19 : 0.3)])),
    ...docked.map((d) => [d.tc.x, d.tc.y, d.tc.r * 1.1]),
    ...docked.filter((d) => d !== bottomDocked).flatMap((d) => [[d.mhc.head[0], d.mhc.head[1], d.ringR], [d.chipPos[0], d.chipPos[1], d.chipR]]),
  ];
  const ringOf = (d) => ringMark(d.mhc.head[0], d.mhc.head[1], d.ringR);
  const chipOf = (d) => ringMark(d.chipPos[0], d.chipPos[1], d.chipR);
  const mhcSides = {
    blockers: [...blockers, [bottomDocked.chipPos[0], bottomDocked.chipPos[1], bottomDocked.chipR]],
    angles: [120, 60, 135, 45, 150, 30, 180, 0], clear: 2.5, rim: true,
  };
  const sig2Sides = {
    blockers: [...blockers, [bottomDocked.mhc.head[0], bottomDocked.mhc.head[1], bottomDocked.ringR]],
    angles: [45, 90, 0, 135], clear: 2.5, rim: true,
  };

  if (G.name === 'desktop') {
    F.label(labs, {
      x: 122, y: 128,
      name: STRONG ? 'Mature dendritic cell' : 'Immature dendritic cell',
      gloss: STRONG ? ['B7: signal 2 (+)'] : ['weak alarm: sparse B7'],
      fill: tone('dc').text,
      to: [dcTop[0], dcTop[1]],
    });
    labelBeside(labs, {
      x: 118, y: 414,
      name: NEO ? 'Neoantigen in MHC' : 'Self peptide in MHC',
      gloss: NEO ? ['high TCR affinity'] : ['low TCR affinity'],
      fill: NEO ? ROLE.hot.text : ROLE.self.text,
    }, ringOf(bottomDocked), mhcSides);
    if (!STRONG) {
      labelBeside(labs, {
        x: 228, y: 374,
        name: 'No signal 2',
        gloss: ['stalls; few multiply'],
        fill: INK.type2,
      }, chipOf(bottomDocked), sig2Sides);
    }
  } else if (G.name === 'tablet') {
    F.label(labs, {
      x: 20, y: 44,
      name: STRONG ? 'Mature dendritic cell' : 'Immature dendritic cell',
      gloss: STRONG ? ['signal 2 (+)'] : ['sparse B7'],
      fill: tone('dc').text,
      to: [dcTop[0], dcTop[1]],
    });
    labelBeside(labs, {
      x: 20, y: 266,
      name: NEO ? 'Neoantigen in MHC' : 'Self peptide in MHC',
      gloss: NEO ? ['high TCR affinity'] : ['low TCR affinity'],
      fill: NEO ? ROLE.hot.text : ROLE.self.text,
    }, ringOf(bottomDocked), mhcSides);
    if (!STRONG) {
      labelBeside(labs, {
        x: 358, y: 214,
        name: 'No signal 2',
        gloss: ['stalls; few multiply'],
        fill: INK.type2,
      }, chipOf(bottomDocked), sig2Sides);
    }
  } else {
    // compact: DC label cleanly above upper-left curve; MHC & No signal 2 below lower curves (zero rim or cell touch!)
    F.label(labs, {
      x: 14, y: 40,
      name: STRONG ? 'Mature dendritic cell' : 'Immature dendritic cell',
      gloss: STRONG ? ['signal 2 (+)'] : ['sparse B7'],
      fill: tone('dc').text,
      to: [dcTop[0], dcTop[1]],
    });
    labelBeside(labs, {
      x: 14, y: 252,
      name: NEO ? 'Neoantigen in MHC' : 'Self peptide in MHC',
      fill: NEO ? ROLE.hot.text : ROLE.self.text,
    }, ringOf(bottomDocked), mhcSides);
    if (!STRONG) {
      labelBeside(labs, {
        x: 314, y: 252, anchor: 'end',
        name: 'No signal 2',
        fill: INK.type2,
      }, chipOf(bottomDocked), sig2Sides);
    }
  }

  // Bridge count text (consistent with granules: 'killers' when mature DC, 'T cell(s)' when weak alarm!)
  const flowStr = PRIMED === 1 ? '1 T cell' : STRONG ? `${PRIMED} killers` : `${PRIMED} T cells`;
  F.text(labs, B.labelAt[0], B.labelAt[1], flowStr, 'fk-name', {
    anchor: B.anchor,
    fill: (NEO && STRONG) ? tone('cd8').text : INK.type2,
  });

  return { exitGroup, docked };
}

// ------------------------------------------------------------------ TUMOR SCENE (all 16 states × 3 layouts)
function drawTumorScene(parent, G, cfg, reg) {
  const [TARGET, ALARM, SIZE, BRAKES] = cfg;
  const NEO = !!TARGET;
  const STRONG = !!ALARM;
  const MICRO = !!SIZE;
  const RELEASED = !!BRAKES;
  const TIER = tierOf(cfg);
  const PRIMED = primedOf(cfg);
  const { tumor: TM, compact } = G;

  const art = g(parent);
  const fxLayer = g(parent);
  const labs = g(parent, { class: 'ff-scene-labs', style: 'pointer-events:none' });
  const attackersGroup = g(art);

  if (!MICRO) {
    // ==================== LARGE TUMOR ====================
    const T = buildLargeTumor(TM.cx, TM.cy, {
      nCore: TM.nCore, nRim: TM.nRim, coreStep: TM.coreStep,
      rimRx: TM.rimRx, rimRy: TM.rimRy, rBase: TM.rBase,
    });
    const { core, rim, pickAtAngles } = T;

    // Attack angles along the left crescent (8 slots for PRIMED = 8, subsets for 1 or 3)
    const attackAngles = compact
      ? [-100, -124, -148, -172, 162, 138, 114, 90]
      : [-102, -126, -150, -174, 162, 138, 114, 90];
    const attackTargets = pickAtAngles(attackAngles);

    // Dividing rim cells when TIER === 0 (more dividing cells + previous-extent contour: Flaw A3!)
    const divAngles = G.name === 'desktop'
      ? [-58, -24, 10, 44, 76]
      : G.name === 'tablet'
        ? [-48, -12, 24, 58]
        : [-36, 10, 56];
    const divTargets = TIER === 0 ? pickAtAngles(divAngles, new Set(attackTargets.map((c) => c.i))) : [];
    const divSet = new Set(divTargets.map((c) => c.i));

    const chosen = PRIMED === 1
      ? [RELEASED ? attackTargets[3] : attackTargets[2]]
      : PRIMED === 3
        ? (RELEASED
          ? [attackTargets[1], attackTargets[3], attackTargets[5]]
          : [attackTargets[1], attackTargets[2], attackTargets[5]])
        : attackTargets;
    const chosenSet = new Set(chosen.map((c) => c.i));

    // Kill and hide assignment (pre-existing MHC-I loss in the large tumor across both Brakes states):
    // - Inner core cells, topBare, and unattacked non-dividing left-arc rim cells are always bare MHC-less
    //   (keeping attackTargets[2] MHC-I+ across both brake states so flipping Brakes never strips MHC-I).
    // - Braked (!RELEASED): EVERY attacked rim cell carries MHC-I + flank PD-L1 (zero MHC-less braked contacts).
    // - Released (RELEASED):
    //     TIER >= 1: 2 separated edge cells killed (attackTargets[2] & [5] for 8; chosen[0] & [2] for 3);
    //                remaining attacked rim cells are bare MHC-less hiding cells.
    //     TIER === 0 ([0,0,0,1]): attacked cell (attackTargets[3]) is bare MHC-less; 0 kills; mass divides.
    const killSet = new Set();
    const hideSet = new Set();
    let bareShowcase = null;

    if (RELEASED) {
      if (TIER >= 1) {
        if (PRIMED === 8) {
          killSet.add(attackTargets[2].i);
          killSet.add(attackTargets[5].i);
        } else {
          killSet.add(chosen[0].i);
          killSet.add(chosen[2].i);
        }
      }
      for (const c of chosen) if (!killSet.has(c.i)) hideSet.add(c.i);
    }
    const persistentMhcSlot = attackTargets[2].i;
    for (const c of rim) {
      const isBrakedTarget = !RELEASED && chosenSet.has(c.i);
      const keepMhcSlot = c.i === persistentMhcSlot && !killSet.has(c.i);
      if (!isBrakedTarget && !keepMhcSlot && !killSet.has(c.i) && !divSet.has(c.i) && (c.outDeg > 78 || c.outDeg < -55)) {
        hideSet.add(c.i);
      }
    }
    const topBare = pickAtAngles([-68], new Set([...killSet, ...divSet, ...chosenSet]))[0];
    if (topBare) {
      hideSet.add(topBare.i);
      bareShowcase = topBare;
    }

    // Core cells: always bare MHC-less hiding cells in the large tumor (both Brakes: On and Released)
    for (const c of core) {
      const cw = g(art);
      const cell = F.cancerCell(cw, { x: c.x, y: c.y, r: c.r, seed: c.seed, emph: 'subject' });
      makeHidingTone(cell);
      reg(cw, {
        kind: 'cancer-hiding',
        name: 'Hiding cancer cell (no MHC class I)',
        gloss: 'Core and evading cells have lost MHC class I, hiding their peptides from killer T cells.',
        fill: tone('cancer').text,
      });
    }

    // Previous-extent contour behind protruding dividing rim cells (TIER === 0 growth visual: Flaw A3!)
    if (TIER === 0) {
      drawGrowthContour(art, TM.cx, TM.cy, TM.rimRx * 0.96, TM.rimRy * 0.96);
    }

    // Rim cells
    const drawn = new Map();
    const visibleRimPins = new Set(
      pickAtAngles(
        RELEASED ? [-36, 0, 38, 70] : [-44, 0, 44],
        new Set([...divSet, ...killSet, ...hideSet, ...chosenSet, persistentMhcSlot]),
      ).map((c) => c.i),
    );
    for (const c of rim) {
      const isDiv = divSet.has(c.i);
      const isKill = killSet.has(c.i);
      const isHiding = hideSet.has(c.i);
      const state = isKill ? 'apoptotic' : isDiv ? 'dividing' : 'alive';
      const [px, py] = isDiv
        ? polar(c.x, c.y, compact ? 9 : 13, c.outDeg)
        : isKill
          ? polar(c.x, c.y, compact ? 4 : 6, c.outDeg)
          : [c.x, c.y];
      const cw = g(art);
      const cell = F.cancerCell(cw, {
        x: px, y: py,
        r: c.r + (isDiv ? (compact ? 1.2 : 2) : isKill ? (compact ? 1.6 : 2.4) : 0),
        seed: c.seed, state, emph: 'subject',
      });
      if (isHiding) makeHidingTone(cell);
      drawn.set(c.i, { cell, x: px, y: py, r: c.r, isHiding });

      // Calm, clean surface pins: ONLY on selected unattacked MHC+ rim cells (retain PD-L1 under anti-PD-1!)
      if (state === 'alive' && !isHiding && !chosenSet.has(c.i) && visibleRimPins.has(c.i)) {
        dressCancerPins(cw, cell, {
          mhcAngles: [c.outDeg],
          pdl1Angles: [c.outDeg + 24],
          neo: NEO, compact,
        });
      }

      reg(cw, isKill
        ? {
          kind: 'cancer-killed',
          name: 'Apoptotic cancer cell',
          gloss: 'Recognized on the tumor edge and killed by apoptosis (programmed cell death).',
          fill: tone('cancer').text,
        }
        : isDiv
          ? {
            kind: 'cancer-dividing',
            name: 'Dividing cancer cell',
            gloss: 'With T cells stalled or outnumbered, cancer cells keep dividing and expanding the tumor.',
            fill: tone('cancer').text,
          }
          : isHiding
            ? {
              kind: 'cancer-hiding',
              name: 'Hiding cancer cell (no MHC class I)',
              gloss: 'Carries no MHC class I on its surface, so killer T cells cannot recognize or kill it.',
              fill: tone('cancer').text,
            }
            : {
              kind: 'cancer',
              name: 'MHC-positive cancer cell',
              gloss: 'Displays tumor peptides on MHC class I and PD-L1 on its surface.',
              fill: tone('cancer').text,
            });
    }

    // Attacking / braked / stalled T cells
    const rT = TM.rT;
    const attackers = chosen.map((c, idx) => {
      const rec = drawn.get(c.i);
      const isKill = killSet.has(c.i);
      const isHiding = hideSet.has(c.i);
      const role = isKill ? 'kill' : !RELEASED ? 'brake' : 'probe-hiding';
      const standDist = rec.r + rT + (isKill ? (compact ? 10 : 14) : !RELEASED ? (compact ? 10.5 : 14.5) : (compact ? 14 : 21));
      const [tx, ty] = polar(rec.x, rec.y, standDist, c.outDeg);
      const side = PRIMED === 1
        ? -1
        : RELEASED
          ? (PRIMED === 3 ? (compact && idx === 2 ? -1 : idx <= 1 ? -1 : 1) : (idx <= Math.floor(chosen.length * 0.65) ? -1 : 1))
          : -1;
      const att = drawAttacker(attackersGroup, fxLayer, {
        tx, ty, rT, targetCell: rec.cell, role, neo: NEO, strong: STRONG, released: RELEASED, compact,
        side, pdOff: RELEASED ? 130 : 48, reg,
      });
      return { ...att, c, rec, isKill, isHiding };
    });

    // Leaders end beside the marks they name and keep clear of the cells
    const tumSides = {
      blockers: [
        ...core.map((c) => [c.x, c.y, c.r]),
        ...[...drawn.values()].map((d) => [d.x, d.y, d.r]),
        ...attackers.map((a) => [a.tc.x, a.tc.y, a.tc.r * (a.isKill ? 1.3 : 1.1)]),
      ],
      angles: [180, -90, -135, -45, 0],
    };

    // Labels on Large Tumor (clean, minimal, non-crossing)
    if (!RELEASED) {
      const topA = PRIMED === 1
        ? attackers[0]
        : PRIMED === 3
          ? (compact ? attackers[0] : attackers[1])
          : (attackers[2] || attackers[0]);
      if (G.name === 'desktop') {
        labelBeside(labs, {
          x: 538, y: PRIMED === 1 ? 150 : 102,
          name: 'PD-1 / PD-L1 brake',
          gloss: [PRIMED === 1 ? 'halts T cell' : `halts all ${PRIMED}`],
          fill: ROLE.brake.text,
        }, ringMark(topA.minusAt[0], topA.minusAt[1], compact ? 6.2 : 8.0), tumSides);
      } else if (G.name === 'tablet') {
        labelBeside(labs, {
          x: 34, y: 356,
          name: 'PD-1 / PD-L1 brake',
          gloss: [PRIMED === 1 ? 'halts T cell' : `halts all ${PRIMED}`],
          fill: ROLE.brake.text,
        }, ringMark(topA.minusAt[0], topA.minusAt[1], compact ? 6.2 : 8.0), tumSides);
      } else {
        labelBeside(labs, {
          x: 24, y: 326,
          name: 'PD-1 / PD-L1 brake',
          gloss: [PRIMED === 1 ? 'halts T cell' : `halts all ${PRIMED}`],
          fill: ROLE.brake.text,
        }, ringMark(topA.minusAt[0], topA.minusAt[1], compact ? 6.2 : 8.0), tumSides);
      }
    } else {
      const topA = PRIMED === 8 ? attackers[1] : attackers[0];
      const killedLow = attackers.find((a) => a.isKill && a.rec.y >= TM.cy) || attackers.find((a) => a.isKill);
      const evadingAtt = attackers.find((a) => a.isHiding);
      const bareCell = bareShowcase || evadingAtt?.c;

      if (G.name === 'desktop') {
        labelBeside(labs, {
          x: 538, y: 98,
          name: 'Anti-PD-1',
          gloss: ['blocks PD-1 brake'],
          fill: ROLE.drug.text,
        }, yMark(topA.drugPin), tumSides);
        if (killedLow) {
          // Route cleanly through the wide open gap between the 162° and 138° killers to the apoptotic cell!
          F.label(labs, {
            x: 538, y: 454,
            name: '2 killed',
            gloss: ['edge only'],
            fill: tone('cd8').text,
            via: [[740, 362]],
            to: inside(killedLow.rec.cell, 150, 0.7),
          });
        }
        if (bareCell) {
          const pt = drawn.get(bareCell.i).cell.edge(-55);
          F.label(labs, {
            x: 1096, y: 98, anchor: 'end',
            name: 'No MHC class I',
            gloss: ['hides from T cells'],
            fill: tone('cancer').text,
            to: [pt[0], pt[1]],
          });
        }
      } else if (G.name === 'tablet') {
        labelBeside(labs, {
          x: 34, y: 356,
          name: 'Anti-PD-1',
          gloss: ['blocks PD-1 brake'],
          fill: ROLE.drug.text,
        }, yMark(topA.drugPin), tumSides);
        if (killedLow) {
          F.label(labs, {
            x: 34, y: 562,
            name: '2 killed',
            gloss: ['edge only'],
            fill: tone('cd8').text,
            via: [[266, 562]],
            to: inside(killedLow.rec.cell, 55, 0.7),
          });
        }
        if (bareCell) {
          const pt = drawn.get(bareCell.i).cell.edge(-55);
          F.label(labs, {
            x: 564, y: 356, anchor: 'end',
            name: 'No MHC class I',
            gloss: ['hides from T cells'],
            fill: tone('cancer').text,
            to: [pt[0], pt[1]],
          });
        }
      } else {
        labelBeside(labs, {
          x: 24, y: 326,
          name: 'Anti-PD-1',
          gloss: ['blocks brake'],
          fill: ROLE.drug.text,
        }, yMark(topA.drugPin), tumSides);
        if (killedLow) {
          F.label(labs, {
            x: 24, y: 538,
            name: '2 killed (edge)',
            fill: tone('cd8').text,
            via: [[160, 534]],
            to: inside(killedLow.rec.cell, 50, 0.7),
          });
        }
        if (bareCell) {
          const pt = drawn.get(bareCell.i).cell.edge(-55);
          F.label(labs, {
            x: 304, y: 326, anchor: 'end',
            name: 'No MHC class I',
            fill: tone('cancer').text,
            to: [pt[0], pt[1]],
          });
        }
      }
    }

    if (TIER === 0 && divTargets.length) {
      const topDiv = divTargets[0];
      // a label under the tumor names its lowest dividing cell, so that its leader stays short and clear
      const botDiv = divTargets.reduce((a, b) => (drawn.get(b.i).y > drawn.get(a.i).y ? b : a));
      if (G.name === 'desktop') {
        const useBot = RELEASED;
        const divCell = drawn.get((useBot ? botDiv : topDiv).i).cell;
        const pt = useBot ? inside(divCell, 55) : divCell.edge(-35);
        labelTo(labs, {
          x: 1096, y: useBot ? 454 : 102, anchor: 'end',
          name: 'Tumor keeps growing',
          gloss: ['dividing cancer cells'],
          fill: tone('cancer').text,
          to: [pt[0], pt[1]],
        });
      } else if (G.name === 'tablet') {
        const useBot = RELEASED;
        const divCell = drawn.get((useBot ? botDiv : topDiv).i).cell;
        const pt = useBot ? inside(divCell, 55) : divCell.edge(-35);
        labelTo(labs, {
          x: 564, y: useBot ? 562 : 356, anchor: 'end',
          name: 'Tumor keeps growing',
          gloss: ['dividing cells'],
          fill: tone('cancer').text,
          to: [pt[0], pt[1]],
        });
      } else {
        const pt = inside(drawn.get(botDiv.i).cell, 55);
        labelTo(labs, {
          x: 304, y: 538, anchor: 'end',
          name: 'Tumor keeps growing',
          fill: tone('cancer').text,
          to: [pt[0], pt[1]],
        });
      }
    }
  } else {
    // ==================== MICROSCOPIC TUMOR AFTER SURGERY (6 scattered cells) ====================
    // Column-major order on all 3 layouts so cells[0] & cells[1] are always top-left & bottom-left
    // (clean vertical leader from "2/5 of 6 killed") and cells[5] is always bottom-right ("1 survivor").
    let spots;
    if (G.name === 'desktop') {
      spots = [
        [676, 174], [674, 358], [848, 206], [860, 378], [1018, 162], [1038, 336],
      ];
    } else if (G.name === 'tablet') {
      spots = [
        [208, 412], [210, 502], [358, 416], [362, 506], [496, 404], [508, 496],
      ];
    } else {
      spots = [
        [82, 402], [88, 486], [178, 392], [182, 482], [260, 408], [262, 492],
      ];
    }

    const rC = TM.rMicroC;
    const kills = TIER === 2 ? 5 : TIER === 1 ? 2 : 0;
    // Ruling 1: omit budding in [0,0,1,1] (anti-PD-1 active after surgery -> 6 intact, no dividing)
    const budInMicro = TIER === 0 && !RELEASED;

    const cells = spots.map(([x, y], i) => {
      const dead = i < kills;
      const div = budInMicro && (i === 3 || i === 5);
      const state = dead ? 'apoptotic' : div ? 'dividing' : 'alive';
      const cw = g(art);
      const cell = F.cancerCell(cw, { x, y, r: rC, seed: 460 + i, state, emph: 'subject' });
      const omitPdl1 = !RELEASED && TIER === 1 && i < 2; // MUST-FIX 5: 2 killed cells in [*,*,1,0] lack PD-L1
      if (state === 'alive') {
        dressCancerPins(cw, cell, {
          mhcAngles: [-30, 95],
          pdl1Angles: omitPdl1 ? [] : [30],
          neo: NEO, compact,
        });
      }
      reg(cw, dead
        ? {
          kind: 'cancer-killed',
          name: 'Apoptotic cancer cell',
          gloss: omitPdl1
            ? 'This residual cell lacked PD-L1, so the arriving T cell killed it by apoptosis.'
            : 'Killed by a T cell through apoptosis (programmed cell death).',
          fill: tone('cancer').text,
        }
        : div
          ? {
            kind: 'cancer-dividing',
            name: 'Dividing cancer cell',
            gloss: 'With the sole T cell halted by PD-L1, residual cancer cells divide.',
            fill: tone('cancer').text,
          }
          : {
            kind: 'cancer',
            name: i === 5 && kills === 5 ? 'Surviving cancer cell' : 'Residual cancer cell',
            gloss: 'A cancer cell left behind after surgery, displaying MHC class I and PD-L1.',
            fill: tone('cancer').text,
          });
      return { i, x, y, r: rC, cell, dead, div };
    });

    // Attacker placement plans (strictly satisfying MUST-FIX 5 for [*,*,1,0]!)
    const rT = TM.rMicroT;
    const plans = [];
    if (PRIMED === 1) {
      plans.push({
        ci: 0, phi: compact ? -132 : 178,
        role: RELEASED ? 'probe-weak' : 'brake',
        side: compact ? 1 : -1, pdOff: RELEASED ? 115 : 52,
      });
    } else if (PRIMED === 3) {
      // 2 killers kill cells 0 & 1 (no PD-L1 / no '-' brake when !RELEASED: MUST-FIX 5!);
      // 3rd T cell is halted ('brake') on PD-L1+ cell 2 when !RELEASED, or probes cell 2 when RELEASED.
      plans.push({ ci: 0, phi: compact ? -125 : 175, role: 'kill', side: compact ? 1 : -1, pdOff: 64 });
      plans.push({ ci: 1, phi: compact ? -125 : 170, role: 'kill', side: 1, pdOff: 64 });
      plans.push({
        ci: 2, phi: compact ? -96 : 175,
        role: RELEASED ? 'probe-weak' : 'brake',
        side: compact ? 1 : -1, pdOff: RELEASED ? 68 : 50,
      });
    } else if (!RELEASED) {
      // [1,1,1,0]: MUST-FIX 5 -> 2 killers kill PD-L1-negative cells 0 & 1 (NO '-' brake);
      // remaining 6 T cells are HALTED ('brake' with '-') across the 4 surviving PD-L1+ cells (2, 3, 4, 5)!
      if (compact) {
        plans.push({ ci: 0, phi: -120, role: 'kill', side: 1, pdOff: 62 });
        plans.push({ ci: 1, phi: -122, role: 'kill', side: 1, pdOff: 62 });
        plans.push({ ci: 2, phi: -96, role: 'brake', side: 1, pdOff: 48 });
        plans.push({ ci: 3, phi: -126, role: 'brake', side: 1, pdOff: 48 });
        plans.push({ ci: 3, phi: -46, role: 'brake', side: -1, pdOff: 48 });
        plans.push({ ci: 4, phi: -126, role: 'brake', side: 1, pdOff: 48 });
        plans.push({ ci: 4, phi: -44, role: 'brake', side: -1, pdOff: 48 });
        plans.push({ ci: 5, phi: -116, role: 'brake', side: 1, pdOff: 48 });
      } else {
        plans.push({ ci: 0, phi: 176, role: 'kill', side: -1, pdOff: 64 });
        plans.push({ ci: 1, phi: 172, role: 'kill', side: 1, pdOff: 64 });
        plans.push({ ci: 2, phi: -150, role: 'brake', side: -1, pdOff: 48 });
        plans.push({ ci: 2, phi: 142, role: 'brake', side: 1, pdOff: 48 });
        plans.push({ ci: 3, phi: -152, role: 'brake', side: -1, pdOff: 48 });
        plans.push({ ci: 3, phi: 142, role: 'brake', side: 1, pdOff: 48 });
        plans.push({ ci: 4, phi: 186, role: 'brake', side: -1, pdOff: 48 });
        plans.push({ ci: 5, phi: 178, role: 'brake', side: -1, pdOff: 48 });
      }
    } else {
      // [1,1,1,1] (preset-b-mrna-pd1): 8 armed killers with anti-PD-1 clear 5 of 6 cells (leaving cell 5 intact!)
      if (compact) {
        plans.push({ ci: 0, phi: -128, role: 'kill', side: 1, pdOff: 64 });
        plans.push({ ci: 0, phi: -46, role: 'kill', side: -1, pdOff: 64 });
        plans.push({ ci: 1, phi: -122, role: 'kill', side: 1, pdOff: 64 });
        plans.push({ ci: 2, phi: -94, role: 'kill', side: 1, pdOff: 64 });
        plans.push({ ci: 3, phi: -126, role: 'kill', side: 1, pdOff: 64 });
        plans.push({ ci: 3, phi: -44, role: 'kill', side: -1, pdOff: 64 });
        plans.push({ ci: 4, phi: -126, role: 'kill', side: 1, pdOff: 64 });
        plans.push({ ci: 4, phi: -44, role: 'kill', side: -1, pdOff: 64 });
      } else {
        plans.push({ ci: 0, phi: -156, role: 'kill', side: -1, pdOff: 66 });
        plans.push({ ci: 0, phi: 132, role: 'kill', side: 1, pdOff: 66 });
        plans.push({ ci: 1, phi: -160, role: 'kill', side: -1, pdOff: 66 });
        plans.push({ ci: 1, phi: 130, role: 'kill', side: 1, pdOff: 66 });
        plans.push({ ci: 2, phi: 184, role: 'kill', side: -1, pdOff: 66 });
        plans.push({ ci: 3, phi: -162, role: 'kill', side: -1, pdOff: 66 });
        plans.push({ ci: 3, phi: 126, role: 'kill', side: 1, pdOff: 66 });
        plans.push({ ci: 4, phi: 190, role: 'kill', side: -1, pdOff: 66 });
      }
    }

    const attackers = plans.map((pl) => {
      const target = cells[pl.ci];
      const dist = target.r + rT + (pl.role === 'kill' ? (compact ? 9 : 13.5) : (compact ? 11 : 16));
      const [tx, ty] = polar(target.x, target.y, dist, pl.phi);
      const att = drawAttacker(attackersGroup, fxLayer, {
        tx, ty, rT, targetCell: target.cell, role: pl.role, neo: NEO, strong: STRONG,
        released: RELEASED, compact, side: pl.side, pdOff: pl.pdOff, reg,
      });
      return { ...att, pl, target };
    });

    // Leaders end beside the marks they name and keep clear of the cells
    const tumSides = {
      blockers: [
        ...cells.map((c) => [c.x, c.y, c.r * 1.1]),
        ...attackers.map((a) => [a.tc.x, a.tc.y, a.tc.r * (a.pl.role === 'kill' ? 1.3 : 1.1)]),
      ],
      angles: [180, -90, -135, -45, 0],
    };

    // Labels on Microscopic Tumor
    const brakedAtt = attackers.find((a) => a.pl.role === 'brake');
    const drugAtt = attackers.find((a) => a.drugPin);

    if (RELEASED && drugAtt) {
      labelBeside(labs, {
        x: G.name === 'desktop' ? 538 : G.name === 'tablet' ? 34 : 24,
        y: G.name === 'desktop' ? 92 : G.name === 'tablet' ? 354 : 326,
        name: 'Anti-PD-1',
        gloss: [compact ? 'blocks brake' : 'blocks PD-1 brake'],
        fill: ROLE.drug.text,
      }, yMark(drugAtt.drugPin), tumSides);
    } else if (!RELEASED && brakedAtt) {
      const nBraked = attackers.filter((a) => a.pl.role === 'brake').length;
      labelBeside(labs, {
        x: G.name === 'desktop' ? 538 : G.name === 'tablet' ? 34 : 24,
        y: G.name === 'desktop' ? 92 : G.name === 'tablet' ? 354 : 326,
        name: 'PD-1 / PD-L1 brake',
        gloss: [
          PRIMED === 1
            ? 'halts T cell'
            : nBraked === 1
              ? (compact ? 'halts 1 T cell' : 'halts 1 on a cell with PD-L1')
              : (compact ? `halts ${nBraked} T cells` : `halts ${nBraked} on cells with PD-L1`),
        ],
        fill: ROLE.brake.text,
      }, ringMark(brakedAtt.minusAt[0], brakedAtt.minusAt[1], compact ? 6.2 : 8.0), tumSides);
    }

    if (kills > 0) {
      const deadC = cells[1];
      labelTo(labs, {
        x: G.name === 'desktop' ? 626 : G.name === 'tablet' ? 34 : 24,
        y: G.name === 'desktop' ? 462 : G.name === 'tablet' ? 566 : 538,
        name: `${kills} of 6 killed`,
        gloss: compact ? [] : [kills === 2 ? '4 cancer cells remain' : 'most residual cells killed'],
        fill: tone('cd8').text,
        via: G.name === 'tablet' ? [[228, 566]] : null,
        to: inside(deadC.cell, compact ? 100 : 60, 0.7),
      });
    } else if (budInMicro) {
      const divC = cells[5];
      const pt = inside(divC.cell, 60);
      labelTo(labs, {
        x: G.name === 'desktop' ? 1096 : G.name === 'tablet' ? 564 : 304,
        y: G.name === 'desktop' ? 454 : G.name === 'tablet' ? 566 : 538,
        anchor: 'end',
        name: 'Tumor keeps growing',
        gloss: compact ? [] : ['dividing cancer cells'],
        fill: tone('cancer').text,
        to: [pt[0], pt[1]],
      });
    } else {
      // [0,0,1,1]: 6 intact, no budding (Ruling 1)
      const intactC = cells[5];
      const pt = inside(intactC.cell, 45);
      labelTo(labs, {
        x: G.name === 'desktop' ? 1096 : G.name === 'tablet' ? 564 : 304,
        y: G.name === 'desktop' ? 454 : G.name === 'tablet' ? 566 : 538,
        anchor: 'end',
        name: '6 intact',
        gloss: compact ? [] : ['weak priming'],
        fill: tone('cancer').text,
        to: [pt[0], pt[1]],
      });
    }

    if (kills === 5) {
      const surv = cells[5];
      const pt = inside(surv.cell, 45);
      labelTo(labs, {
        x: G.name === 'desktop' ? 1096 : G.name === 'tablet' ? 564 : 304,
        y: G.name === 'desktop' ? 454 : G.name === 'tablet' ? 566 : 538,
        anchor: 'end',
        name: '1 survivor',
        gloss: compact ? [] : ['not all cleared'],
        fill: tone('cancer').text,
        to: [pt[0], pt[1]],
      });
    }
  }

  return { attackersGroup };
}

// ------------------------------------------------------------------ READOUT VALUES
function drawReadoutValues(parent, G, cfg) {
  const NEO = !!cfg[0];
  const TIER = tierOf(cfg);
  const R = G.readout;
  const Tv = TIERS[TIER];

  // Affinity glyph + Low/High
  affinityGlyph(parent, { x: R.affGlyph[0], y: R.affGlyph[1], s: R.affGlyph[2], high: NEO });
  F.text(parent, R.affText[0], R.affText[1], NEO ? 'High' : 'Low', R.affText[2], {
    fill: NEO ? tone('cd8').text : INK.type2,
  });

  // Vaccine effect (cartoon) disc + wrapped verbatim tier text
  verdictDisc(parent, R.outDisc[0], R.outDisc[1], Tv.kind, R.outDisc[2]);
  const tierLines = F.wrap(Tv.text, R.outText[3]);
  const yText = tierLines.length > 1 ? R.outText[1] : R.outText[2];
  F.lines(parent, R.outText[0], yText, tierLines, R.outText[4], { lh: R.outText[5], fill: INK.type });
}

// ------------------------------------------------------------------ MOUNT
export default async function mount(fig, ctx) {
  injectCSS();
  const { gsap, h } = ctx;

  let cfg = [0, 0, 0, 0];
  let V = null; // current stage hosts & metadata for active layout
  let nodeEntries = [];
  let tumorEntries = [];

  // Single ctx.track handle for the figure's lifetime (FIGURES.md §8)
  const player = (() => {
    let tl = null;
    let away = false;
    ctx.track({
      pause() { away = true; if (tl) tl.pause(); },
      resume() { away = false; if (tl && tl.progress() < 1 && !ctx.reducedMotion) tl.play(); },
      stop() { if (tl) { tl.kill(); tl = null; } },
    });
    return {
      finish() {
        if (tl) {
          const t = tl;
          tl = null;
          t.progress(1);
          t.kill();
        }
      },
      play(next) {
        this.finish();
        if (ctx.reducedMotion || !ctx.visible || away) {
          next.progress(1);
          next.kill();
          return;
        }
        tl = next;
        tl.play(0);
      },
    };
  })();

  const names = F.namer(ctx, {
    onChange: (rec) => {
      if (V?.root) V.root.classList.toggle('ff-card-open', !!rec);
    },
    order: () => [
      'dc', 'mhc', 'docked-t', 'anergic-t', 'b7', 'no-sig2', 'dividing-t', 'primed-t',
      'killer-t', 'braked-t', 'probing-t', 'drug', 'brake',
      'cancer-killed', 'cancer-hiding', 'cancer-dividing', 'cancer', 'naive-t',
    ],
    keepOut: () => V?.keepOut || [],
  });

  function rebindNames() {
    if (!V?.root) return;
    // Remove any stale card layer or hitpads before cleanly re-registering current active entities
    V.root.querySelectorAll(':scope > .fk-card').forEach((n) => n.remove());
    V.root.querySelectorAll('.fk-hitpad').forEach((n) => n.remove());
    V.root.classList.remove('ff-card-open');
    names.reset();
    for (const [node, spec] of [...nodeEntries, ...tumorEntries]) {
      if (node.isConnected) names.add(node, spec);
    }
    names.sync();
  }

  function updateTally(c) {
    if (!V?.tally) return;
    const n = primedOf(c);
    const role = c[0] ? 'ink' : 'tint';
    V.tally.set([n, 8 - n]);
    // Update filled dot role colour to match affinity (Prussian ink vs muted tint)
    for (let i = 0; i < 8; i++) {
      V.tally.set(i, i < n ? role : 'empty');
    }
  }

  function drawFixed(root, L) {
    const G = layoutGeom(L.name);
    const { node: N, bridge: B, tumor: TM, readout: R, caps: C } = G;

    const fixed = g(root);
    const nodeHost = g(root, { class: 'ff-node-host' });
    const tumorHost = g(root, { class: 'ff-tumor-host' });
    const readoutHost = g(root, { class: 'ff-readout-host' });

    // Panel caps & Illustrative tag (keepOut keeps name cards clear of caps & readouts)
    const cNode = F.caps(fixed, C.node[0], C.node[1], 'Lymph node: priming', { fill: tone('lymph').text });
    const cTum = F.caps(fixed, C.tumor[0], C.tumor[1], 'Tumor: the attack', { fill: tone('cancer').text });
    const cIll = F.caps(fixed, C.illus[0], C.illus[1], 'Illustrative', { anchor: 'end', fill: INK.type2 });

    // Fixed places & centre arrow
    F.lymphNode(fixed, {
      cx: N.cx, cy: N.cy, rx: N.rx, ry: N.ry, hilum: N.hilum,
      emph: 'context', lw: 1.8, core: [0.83, 0.80], follicles: [],
    });
    F.arrow(fixed, B.pts, { color: INK.type2, w: G.compact ? 1.6 : 1.8, head: G.compact ? 7 : 8, solidHead: true });
    tumourField(fixed, { x: TM.x, y: TM.y, w: TM.w, h: TM.h, rx: TM.rx });

    // Fixed readout band structure & persistent tally
    el('line', { x1: G.pad, y1: R.ruleY, x2: L.w - G.pad, y2: R.ruleY, stroke: INK.frame, 'stroke-width': 1 }, fixed);
    F.caps(fixed, R.tallyCap[0], R.tallyCap[1], 'T cells primed', { fill: INK.type2 });
    const tally = F.tally(fixed, {
      x: R.tallyAt[0], y: R.tallyAt[1],
      groups: [{ n: primedOf(cfg), role: cfg[0] ? 'ink' : 'tint' }, { n: 8 - primedOf(cfg), role: 'empty' }],
      cols: 8, cell: R.tallyCell, gap: R.tallyGap, shape: 'dot',
    });
    F.caps(fixed, R.affCap[0], R.affCap[1], 'Affinity', { fill: INK.type2 });
    F.caps(fixed, R.outCap[0], R.outCap[1], 'Vaccine effect (cartoon)', { fill: INK.type2 });

    const keepOut = [
      [0, 0, L.w, C.headerH],
      cNode, cTum, cIll,
      [0, R.ruleY, L.w, L.h - R.ruleY],
    ];

    V = {
      root, L, G, fixed, nodeHost, tumorHost, readoutHost, tally, keepOut,
      nodeKey: null,
    };

    // Initial synchronous draw at current cfg
    renderState(cfg, { animate: false });
  }

  function renderState(nextCfg, { animate = true } = {}) {
    if (!V) return;
    player.finish();
    names.hide();

    const { G, nodeHost, tumorHost, readoutHost } = V;
    const nextNodeKey = `${nextCfg[0]}-${nextCfg[1]}`;
    const needNode = !V.nodeKey || V.nodeKey !== nextNodeKey;

    const oldLayers = [];
    let newNodeLayer = null;
    let newNodeInfo = null;
    if (needNode) {
      for (const ch of [...nodeHost.children]) oldLayers.push(ch);
      nodeEntries = [];
      newNodeLayer = g(nodeHost);
      newNodeInfo = drawNodeScene(newNodeLayer, G, nextCfg, (node, spec) => nodeEntries.push([node, spec]));
      V.nodeKey = nextNodeKey;
    }

    for (const ch of [...tumorHost.children]) oldLayers.push(ch);
    tumorEntries = [];
    const newTumorLayer = g(tumorHost);
    const newTumorInfo = drawTumorScene(newTumorLayer, G, nextCfg, (node, spec) => tumorEntries.push([node, spec]));

    for (const ch of [...readoutHost.children]) oldLayers.push(ch);
    const newReadoutLayer = g(readoutHost);
    drawReadoutValues(newReadoutLayer, G, nextCfg);
    updateTally(nextCfg);

    if (!animate || !oldLayers.length || ctx.reducedMotion || !ctx.visible) {
      for (const o of oldLayers) o.remove();
      rebindNames();
      return;
    }

    const tl = gsap.timeline({ paused: true });
    for (const o of oldLayers) o.style.pointerEvents = 'none';
    tl.to(oldLayers, { autoAlpha: 0, duration: F.DUR.quick, ease: F.EASE.fade }, 0);

    const entering = needNode ? [newNodeLayer, newTumorLayer, newReadoutLayer] : [newTumorLayer, newReadoutLayer];
    tl.fromTo(entering, { autoAlpha: 0 }, { autoAlpha: 1, duration: F.DUR.fade, ease: F.EASE.fade }, 0.06);

    // Subtle directional motion on exiting primed cells & arriving tumor attackers
    if (newNodeInfo?.exitGroup) {
      const dx = G.name === 'desktop' ? -18 : 0;
      const dy = G.name === 'desktop' ? 0 : -14;
      tl.fromTo(newNodeInfo.exitGroup,
        { x: dx, y: dy },
        { x: 0, y: 0, duration: F.DUR.move * 0.72, ease: F.EASE.move, clearProps: 'transform' },
        0.08,
      );
    }
    if (newTumorInfo?.attackersGroup) {
      const dx = G.name === 'compact' ? 0 : -14;
      const dy = G.name === 'compact' ? -12 : 0;
      tl.fromTo(newTumorInfo.attackersGroup,
        { x: dx, y: dy },
        { x: 0, y: 0, duration: F.DUR.move * 0.72, ease: F.EASE.move, clearProps: 'transform' },
        0.1,
      );
    }

    tl.eventCallback('onComplete', () => {
      for (const o of oldLayers) o.remove();
      rebindNames();
    });

    player.play(tl);
  }

  // Mount Focus stage before enabling interactive controls
  await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'Figure 11.2: Lymph node priming and tumor attack scenes with four vaccine switches' },
    draw(root, L) {
      player.finish();
      drawFixed(root, L);
    },
  });

  // ------------------------------------------------------------------ controls & captions (parity with live)
  const capBox = h('div', { class: 'ff-caps' });
  const capLive = h('span', { class: 'visually-hidden', 'aria-live': 'polite' });
  ctx.controls.append(capBox, capLive);

  const capEls = new Map();
  const addCap = (key, html) => {
    const p = h('p', { class: 'ff-cap', html });
    capBox.append(p);
    capEls.set(key, p);
  };
  addCap('start', '<span class="k">Starting point: the settings of a typical 1990s vaccine</span><span class="hint">Flip any switch to see what it changes, or try a preset below.</span>');
  addCap('none', '');
  SWITCHES.forEach((S, i) => S.opts.forEach((o, v) => addCap(`sw${i}-${v}`, `<span class="k">${S.label}: ${o}</span>${S.caps[v]}`)));

  let presetCap = null;
  const showCap = (key, announce = true) => {
    for (const [k, node] of capEls) node.classList.toggle('is-on', k === key);
    if (presetCap && key !== 'none') presetCap.hidden = true;
    if (announce && capEls.get(key)?.textContent) capLive.textContent = capEls.get(key).textContent;
  };
  showCap('start', false);

  function announceOutcome(c) {
    const n = primedOf(c);
    const aff = c[0] ? 'High' : 'Low';
    const tierText = TIERS[tierOf(c)].text;
    ctx.announce(`T cells primed: ${n} of 8. Affinity: ${aff}. Vaccine effect: ${tierText}`);
  }

  function applyConfig(next, { caption = null } = {}) {
    const same = next.every((v, i) => v === cfg[i]);
    cfg = next.slice();
    if (!same) {
      renderState(cfg, { animate: true });
      announceOutcome(cfg);
    }
    if (caption?.preset) {
      showCap('none', false);
      presetCap.innerHTML = `<span class="k">Preset ${caption.preset.id} · ${caption.preset.label}</span>${caption.preset.caption}`;
      presetCap.hidden = false;
      capLive.textContent = presetCap.textContent;
    } else if (caption?.sw != null) {
      showCap(`sw${caption.sw}-${cfg[caption.sw]}`);
    }
  }

  const swBox = h('div', { class: 'ff-switches' });
  ctx.controls.append(swBox);
  const switches = SWITCHES.map((S, i) => {
    const box = h('div', { class: 'ff-sw' });
    swBox.append(box);
    const ch = ctx.ui.chips({
      label: S.label, parent: box, required: true, value: 0,
      options: S.opts.map((o, j) => ({ value: j, label: o })),
      onChange: (v) => {
        const next = cfg.slice();
        next[i] = v;
        applyConfig(next, { caption: { sw: i } });
      },
    });
    const lab = ch.el.querySelector('.chips__label');
    lab.prepend(h('span', { class: 'n', 'aria-hidden': 'true' }, String(i + 1)));
    return ch;
  });

  const pre = h('div', { class: 'ff-presets' }, h('span', { class: 'ff-presets__k' }, 'Presets'));
  ctx.controls.append(pre);
  PRESETS.forEach((P) => {
    const b = ctx.ui.button({
      label: P.label, parent: pre,
      onClick: () => {
        switches.forEach((s, i) => s.set(P.cfg[i]));
        applyConfig(P.cfg, { caption: { preset: P } });
      },
    });
    b.el.querySelector('.btn__text').prepend(h('span', { class: 'tag', 'aria-hidden': 'true' }, P.id));
  });

  presetCap = h('p', { class: 'ff-preset-cap', hidden: true });
  ctx.controls.append(presetCap);
  ctx.controls.append(h('p', { class: 'ff-disc' }, DISCLAIMER));

  return {
    destroy() {
      player.finish();
      names.hide();
    },
  };
}
