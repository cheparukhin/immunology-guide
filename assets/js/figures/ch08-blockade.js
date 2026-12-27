// ch08-blockade · Figure 8.1 "Blocking PD-1 or PD-L1", on the Focus kit (assets/js/focus/).
//
// The whole stage is the gap between a killer T cell (top) and a cancer cell (bottom), drawn at molecular scale
// (F.contactGround). One T-cell receptor (TCR, with CD3) reads a neoantigen on MHC class I, and CD8 holds the side
// of the same MHC; PD-1–PD-L1 pairs (4 on desktop, 2 on tablets and phones) stand around it. Each contact sends
// its signal up its own tail as a chip: "+" for recognition, "−" for a brake. The tally counts the chips and the
// activity bar shows what they add up to (resting → held back → attacking, with the level needed to kill at the
// start of "attacking": killing needs less signal than proliferation, so the scale names no division zone).
// A drug IgG takes the partner's place on PD-1 or PD-L1: the pair lets go and its chip goes out, the partner steps
// aside behind it and pales, the drug's arm closes on the face left free, its Fc lying in the cleft clear of both
// membranes. The bar climbs past the kill line, and the granule nearest the contact fuses with the T cell's
// membrane beside the receptor and lets its perforin and granzymes out into the cleft. Without the neoantigen the
// groove holds grey self peptides, the receptor lifts off, CD8 stands aside and the "+" goes out. PD-1 signals
// only while the TCR does, so the brakes stay bound but their chips go hollow: engaged, nothing to hold back.
//
// Captions are the draft's steps (content/drafts/08-checkpoints.md), one per state, in this order:
// no drug / anti-PD-1 / anti-PD-L1 with the neoantigen shown, any drug without it, no drug without it.
//
// Everything every state can show is drawn once per layout; springs (F.settle) drive transforms and
// opacities between states, so a control change is spring-damped and reduced motion lands on the end
// state. Hover, tap or keyboard names any molecule (F.namer: a ring and a card inside the plate).
import * as F from '../focus/index.js';

const ID = 'ch08-blockade';
const { INK, ROLE } = F;

// caption index (ctx.steps) for a state
const captionIndex = (s) => (s.shown ? { none: 0, pd1: 1, pdl1: 2 }[s.drug] : s.drug === 'none' ? 4 : 3);

// T-cell activity, 0..1, in three zones; KILL, where "attacking" starts, is the level needed to kill.
const KILL = 0.7;
const ZONES = [{ to: 0.18, name: 'resting' }, { to: KILL, name: 'held back' }, { to: 1, name: 'attacking' }];
const levelFor = (s) => (!s.shown ? 0.05 : s.drug === 'none' ? 0.4 : 0.9);
const zoneOf = (lv) => (ZONES.find((z) => lv < z.to) || ZONES[ZONES.length - 1]).name;
const attacks = (s) => s.shown && s.drug !== 'none';
// the tally's brake line: brakes signal only while the TCR does; a bound brake with no "+" to damp is
// engaged but silent
const brakeText = (braking, engaged, drug) => (braking ? `${braking} brake signal${braking === 1 ? '' : 's'}`
  : engaged ? `${engaged} brake${engaged === 1 ? '' : 's'} engaged, nothing to hold back`
    : `0 brake signals${drug !== 'none' ? ': blocked' : ''}`);
const STAG = 0.07;   // how far each brake pair lags the one before it, in spring units
const ASIDE = 1.3;   // nm CD8 then stands off from MHC class I, with no grip to steady
const LIFT = 1.7;    // nm the TCR draws back when there is nothing in the groove to fit: clear paper under its loops

// Each drug IgG lies on its side in the cleft (igg({ on })), one Fab on the face its target's partner would use, no part of it
// over a membrane. A slot's side: +1 as the pair was traced, -1 the pair flipped left to right.
// Either way anti-PD-1 comes from the outer side (away from the TCR) and PD-L1 slides inward; anti-PD-L1 comes from
// the inner side and PD-1 slides outward. What a drug holds moves `give` nm out of its way, so that drug, target and
// displaced partner share the pair's own stretch of the cleft with clear air between them; the partner stands
// `part` nm from its old place beside the target.

// ------------------------------------------------------------------ layouts (1 unit = 1 px)
const LAYOUTS = { desktop: { w: 1152, h: 644 }, tablet: { w: 600, h: 660 }, compact: { w: 328, h: 580 } };
// s: px per nm; yTf: the T cell's outer face; slots, side: the pairs; order: their drawing (and Tab) order; part, give:
// as above, give for anti-PD-1 and for anti-PD-L1. The left pairs stand farther from the receptor than the right ones:
// CD8 and, in an attack, the granule and what it lets out are on that side.
// The granules, [x, y, r]: ball, the one that opens, and rest, two more, held back; dock: where those two gather;
// sac: the first once it has opened, its mouth at x, its inside rx × ry, its opening; out: the place of its name then;
// held: how many molecules show in it; pay: their scale; let: those that have left it, [nm across from the mouth, nm
// below the face, kind, turn], between PD-L1 on one side and CD8 on the other. Its mouth keeps clear of CD8's foot: a strip
// of level membrane shows between the two. chipMax: how far right the first pair's chip may stand beside the open sac
function geom(name) {
  if (name === 'compact') {
    return {
      narrow: true, pad: 16, s: 5.8, xT: 179, slots: [54, 272], side: [1, -1], order: [0, 1], yTf: 324, chipR: 9, chipDy: 22, part: 6.7, give: [1, 0.9],
      wave: { amp: 2.6, length: 250, phase: 0.4 },
      bar: { x: 16, y: 60, w: 296, h: 14 }, tally: { x: 16, y: 122, rows: true },
      capsT: [16, 167], capsC: [16, 568], notes: [[312, 568, 'Tap a molecule to name its parts.', 'end']],
      sac: { x: 101, rx: 11, ry: 20, open: 11.5 }, chipMax: 51, ball: [72, 214, 21], rest: [[34, 194, 12], [36, 230, 8.5]], dock: [[25, 246, 12], [48, 256, 8.5]], out: [16, 192, 'start'], held: 5, pay: 1.35,
      let: [[1.8, 2.4, 'pf', -24], [4.5, 3.3, 'gz'], [2.3, 4.9, 'gz'], [4.8, 6.0, 'pf', 20], [2.6, 7.3, 'gz'], [5.0, 8.5, 'gz'], [2.5, 9.9, 'pf', -16], [4.5, 10.8, 'gz'], [2.6, 13.1, 'gz'], [2.8, 16.8, 'pf', 12]],
    };
  }
  if (name === 'tablet') {
    return {
      narrow: true, pad: 24, s: 9.5, xT: 353, slots: [95, 505], side: [1, -1], order: [0, 1], yTf: 326, chipR: 10, chipDy: 24, part: 6.8, give: [1.2, 1.2],
      wave: { amp: 4, length: 420, phase: 0.4 },
      bar: { x: 24, y: 76, w: 552, h: 16 }, tally: { x: 24, y: 154, rows: false, step: 212 },
      capsT: [24, 28], capsC: [24, 647], notes: [[576, 647, 'Tap a molecule to name its parts.', 'end']],
      sac: { x: 222, rx: 24, ry: 29, open: 22 }, ball: [158, 222, 31], rest: [[292, 198, 15], [316, 230, 10]], dock: [[318, 200, 15], [336, 229, 10]], out: [24, 190, 'start'], held: 6, pay: 1.9,
      let: [[1.9, 2.9, 'pf', -34], [-1.5, 4.6, 'pf', 26], [1.0, 5.8, 'gz'], [3.3, 7.4, 'gz'], [-1.1, 8.6, 'gz'], [1.2, 10.1, 'pf', -20], [-1.8, 12.2, 'pf', 40], [3.2, 12.2, 'gz'], [0.8, 13.8, 'gz'], [-1.1, 16.95, 'pf', -10], [2.1, 16.95, 'pf', 14]],
    };
  }
  return {
    narrow: false, s: 11.5, xT: 628, slots: [113, 338, 817, 1039], side: [1, 1, -1, -1], order: [1, 0, 2, 3], yTf: 296, chipR: 11, chipDy: 26, part: 7, give: [1, 1],
    wave: { amp: 5, length: 520, phase: 0.4 },
    bar: { x: 590, y: 56, w: 424, h: 16 }, tally: { x: 590, y: 132, rows: false, step: 178 },
    capsT: [24, 34], capsC: [24, 627], notes: [[1128, 627, 'Hover over a molecule to name its parts.', 'end']],
    sac: { x: 464, rx: 36, ry: 41, open: 30 }, ball: [290, 112, 43], rest: [[370, 74, 23], [322, 40, 16]], dock: [[368, 82, 23], [322, 50, 16]], out: [322, 158, 'end'], held: 7, pay: 2.3,
    let: [[2.2, 2.9, 'pf', -34], [0.2, 4.5, 'pf', 24], [2.3, 5.6, 'gz'], [4.7, 6.3, 'gz'], [0.9, 7.5, 'gz'], [3.5, 8.4, 'pf', -18], [1.7, 9.8, 'gz'], [5.1, 9.9, 'gz'], [0.2, 11.7, 'pf', 34], [3.4, 11.5, 'gz'], [1.9, 13.4, 'gz'], [4.2, 13.9, 'gz'], [0.3, 16.9, 'pf', -9], [2.5, 16.9, 'pf', 13], [4.3, 16.9, 'pf', -4]],
  };
}

const CSS = `
[data-figure="${ID}"] .bk-cap { min-height: 3.2em; }
[data-figure="${ID}"] .bk-named { visibility: hidden !important; }
[data-figure="${ID}"].is-compact .fig__hud-top-right { flex-direction: row; max-width: none; }
[data-figure="${ID}"].is-compact .fig-tag-caps:first-child::after { content: " ·"; }
[data-figure="${ID}"].is-compact .fig__controls { flex-direction: column; align-items: stretch; }
[data-figure="${ID}"].is-compact .fig__controls .segmented { display: grid; grid-template-columns: 1fr; }
[data-figure="${ID}"].is-compact .fig__controls .segmented__track { display: grid; grid-template-columns: repeat(3, 1fr); }
[data-figure="${ID}"].is-compact .fig__controls .segmented__opt { justify-content: center; padding: 0 0.4rem; }
[data-figure="${ID}"].is-compact .fig__controls .switch { width: 100%; }
`;
function injectCSS() {
  if (document.getElementById(`${ID}-css`)) return;
  const st = document.createElement('style');
  st.id = `${ID}-css`;
  st.textContent = CSS;
  document.head.append(st);
}

const { clamp, seg, smooth, mix } = F;
const c01 = (v) => clamp(v, 0, 1);
const op = (node, o) => F.setAlpha(node, o);
const shift = (node, dx, dy = 0) => node.setAttribute('transform', `translate(${F.fx(dx)},${F.fx(dy)})`);

// ------------------------------------------------------------------ the brake pair
const SHOULDER = [2.6, 4.7];   // nm from PD-1's foot: the free shoulder of its domain, where its name's leader ends
/** a drug on a pd1() or a pdl1(), its free arm and its stem swayed by [deg, deg] from where the kit lays them */
const drugOn = (p, on, { s, sway }) => F.igg(p, { on, s, labels: false, fab2: on.at.grip.fab2 + sway[0], fc: on.at.grip.fc + sway[1] });

// ------------------------------------------------------------------ what the granule lets out
/** one molecule of the payload: 'gz' a granzyme, 'pf' a perforin, turned by ang */
function toxin(p, kind, x, y, s, ang = 0, emph = 'subject') {
  if (kind === 'pf') return F.perforin(p, { x, y, ang, s, emph });
  return F.granzyme(p, { x, y, s: s * 0.88, emph });
}

/** the waiting granule that will open, cut open to show what it holds: the kit's granule, about (0, 0), and in it the pale
 *  matrix, the loosened core and the molecules of the opened one (F.fusedGranule) */
const STOWED = [[-0.4, -0.42, 'gz'], [0.26, -0.52, 'pf', 48], [0.3, 0.47, 'gz'], [-0.42, 0.38, 'pf', -56], [-0.04, -0.03, 'gz'], [0.58, -0.02, 'pf', 8]];
function opened(p, r, emph) {
  const G = F.quiet(F.GRANULE, emph), matrix = mix(G.paper, G.base, 0.14), blob = (x, y, q, k) => F.blobD(x * r, y * r, (a) => q * r * (1 + k * Math.sin(2 * a + 1) + 0.6 * k * Math.sin(3 * a + 2)), { n: 28 });
  F.granule(p, { x: 0, y: 0, r, seed: 5, emph });
  F.el('path', { d: blob(0, 0, 0.875, 0.008), fill: matrix }, p);
  F.el('path', { d: blob(-0.16, -0.2, 0.42, 0.14) + blob(0.36, 0.3, 0.24, 0.14), fill: mix(matrix, G.base, 0.5) }, p);
  for (const [u, v, kind, ang] of STOWED) toxin(p, kind, u * r, v * r, 0.045 * r, ang, emph);
}

// ------------------------------------------------------------------ name cards (hover, tap, keyboard)
// Short: a name and two or three lines. State-dependent lines are read when the card opens.
const NAMES = {
  tcr: (s) => ['T-cell receptor', `Chains α and β; six loops at the tip read the peptide together with its MHC. ${s.shown ? 'Here it fits the neoantigen and sends a “+” signal.' : 'Here it finds no neoantigen: no signal.'}`],
  cd8: () => ['CD8', 'Steadies the grip on MHC class I; marks a killer T cell.'],
  mhc: (s) => ['MHC class I', `The cancer cell’s display molecule: a groove that holds a short peptide. ${s.shown ? 'Here a neoantigen, a mutated peptide only the cancer makes.' : 'Here only self peptides, from normal proteins.'}`],
  pd1: (s) => ['PD-1', `A brake receptor. Bound by PD-L1 while the receptor signals, it sends a “−” that damps the\u00a0“+”. ${s.drug === 'pd1' ? 'Here the drug covers it.' : s.drug === 'pdl1' ? 'Here its partner is covered.' : s.shown ? '' : 'Here bound, with nothing to hold back.'}`],
  pdl1: (s) => ['PD-L1', `PD-1’s partner. Many cancer cells display it, often in response to interferon-gamma from attacking T\u00a0cells. ${s.drug === 'pdl1' ? 'Here the drug covers it.' : s.drug === 'pd1' ? 'Here PD-1 is covered.' : ''}`],
  drugA: () => ['Anti-PD-1 antibody (the drug)', 'An IgG. One arm covers the face of PD-1 that PD-L1 would bind, so the brake cannot engage.'],
  drugB: () => ['Anti-PD-L1 antibody (the drug)', 'An IgG. One arm covers the face of PD-L1 that PD-1 would bind, so the brake cannot engage.'],
  gran: (s) => ['Granules', `Sacs of perforin, which opens pores in the target, and granzymes, which make it die. ${attacks(s) ? 'Here they are released across the gap.' : 'Here they stay inside.'}`],
};

export default async function mount(fig, ctx) {
  injectCSS();
  const state = { drug: 'none', shown: true };
  let V = { ready: false };
  let timers = [];

  // caption (live): the draft's step for this state
  const capP = ctx.h('p', { class: 'bk-cap', 'aria-live': 'polite' });
  ctx.caption.append(capP);
  if ((ctx.steps?.length || 0) < 5) console.warn(`[figure ${ID}] expects 5 captions in the draft's steps, got ${ctx.steps?.length || 0}`);
  const setCaption = () => { capP.innerHTML = ctx.steps?.[captionIndex(state)]?.html || ''; };

  // springs: cap = a drug on PD-1 (capA) or on PD-L1 (capB), neo = neoantigen displayed,
  // level = T-cell activity, attack = granules docking and releasing
  const springs = {
    capA: new F.Spring(0, 1.45, 0.8), capB: new F.Spring(0, 1.45, 0.8), neo: new F.Spring(1, 1.5, 0.85),
    level: new F.Spring(levelFor(state), 1.0, 0.78), attack: new F.Spring(0, 0.85, 0.92),
  };
  const now = () => Object.fromEntries(Object.entries(springs).map(([k, s]) => [k, s.x]));
  const S = F.settle(ctx, springs, (v) => { if (V.ready) render(v); });

  // a name card takes a free place (seat, below); the labels it still lies on step back, the rest stay
  // (the cards' line length, read as each is drawn: the room is in the two cells, and under the cancer cell's membrane it is low)
  const chars = { valueOf: () => (V.L?.name === 'compact' ? 36 : !['tcr', 'pd1', 'gran'].includes(names.current?.kind) ? 68 : V.L?.name === 'tablet' ? 44 : 36) };
  const names = F.namer(ctx, { chars, onChange: (rec) => { if (V.ready) seat(rec); } });
  ctx.tag('Not to scale');
  ctx.tag('Illustrative');
  await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'Figure 8.1: the gap between a killer T cell and a cancer cell' },
    draw(root, L) { draw(root, L); },
  });

  // ---------------------------------------------------------------- draw (once per layout)
  function draw(root, L) {
    const G = geom(L.name);
    const { s, xT } = G;
    V = { ready: false, root, G, L, slots: [], labels: [], fixed: [] };

    // the two cells and the cleft, edge to edge of the plate, their faces gently curved alike
    const tT = F.tone('cd8', 'subject'), tC = F.tone('cancer', 'subject');
    const cg = F.contactGround(root, { box: [L.x0, 0, L.x1, L.h], s, face: G.yTf, top: 'cd8', bottom: 'cancer', cleft: INK.paper, fade: 0.3, level: 'bands', wave: { ...G.wave, still: [G.sac.x] } });
    const { th } = cg, at = (x) => cg.at(x), inT = (x) => at(x).yT - th / 2, inC = (x) => at(x).yB + th / 2;
    const yChip = (x) => inT(x) - G.chipDy;
    V.ride = (x, dx) => at(x + dx).yTf - at(x).yTf;   // what the curve adds when a molecule slides along it

    const gran = F.g(root), back = F.g(root), mol = F.g(root), front = F.g(root, { 'pointer-events': 'none' }), drugs = F.g(root), sig = F.g(root), pay = F.g(root), read = F.g(root), labs = F.g(root, { style: 'pointer-events:none' });

    // the granules: held back pale; one opens beside the receptor. The T cell's membrane is drawn twice, closed and with
    // that granule's wall become part of it
    const sac = G.sac;
    V.shut = cg.top.membrane;
    const om = F.fusedGranule(gran, { band: cg.top, x: sac.x, rx: 1.1 * sac.rx, ry: 0.9 * sac.ry, open: 1.08 * sac.open, neck: 0.2 * th, held: G.held, s: G.pay, keep: true }), inside = om.inside;
    V.open = om.grp; inside.setAttribute('data-hit', 'gran');
    // the same granule on its way there, cut open: pale while it is held back, deep as it travels
    const [bx, by, br] = G.ball;
    V.ball = F.g(gran, { 'data-hit': 'gran' });
    opened(V.ball, br, 'context');
    V.ballDeep = F.g(V.ball);
    opened(V.ballDeep, br, 'subject');
    V.trip = { from: [bx, by], to: [om.at[0], om.at[1] - 0.12 * th] };
    V.gran = G.rest.map(([x, y, r], i) => {
      const w = F.g(gran, { 'data-hit': 'gran' });
      F.granule(w, { x: 0, y: 0, r, seed: 3 + 5 * i, emph: 'context' });
      return { w, from: [x, y], to: G.dock[i] };
    });
    // what it lets out, each from the mouth to its place in the cleft; the last ones stand on the cancer cell's membrane
    const lip = [sac.x, at(sac.x).yT];
    V.out = G.let.map(([u, v, kind, ang = 0], i) => {
      const w = F.g(pay), x = sac.x + u * s, y = at(x).yTf + v * s;
      toxin(w, kind, x, y, G.pay, ang);
      return { w, i, dx: lip[0] - x, dy: lip[1] - y };
    });

    // the recognition pair: MHC I twice (self peptides under, neoantigen over, for the crossfade), TCR
    const mhcW = F.g(mol, { 'data-hit': 'mhc' });
    F.mhc1(mhcW, { ...cg.foot('bottom', xT), s, peptide: 'self', labels: false });
    const mhcNeoW = F.g(mhcW);
    const mhc = F.mhc1(mhcNeoW, { ...cg.foot('bottom', xT), s, peptide: 'neo', labels: false });
    // the TCR draws back (the kit's lift: a looser reach, tails unchanged) while the neoantigen fades
    const tcrW = F.g(mol, { 'data-hit': 'tcr' });
    const tcr = F.tcr(tcrW, { ...cg.foot('top', xT), s, labels: false });
    V.tcr = tcr; V.tcrLift = 0;
    V.behind = F.g(mol, { 'pointer-events': 'none' });   // the receptor's ring stands here, behind CD8's stalks
    // CD8 beside it, its heads on the side of the same MHC
    const cd8W = F.g(mol, { 'data-hit': 'cd8' }), x8 = mhc.at.a3Side[0] - 2.7 * s;
    const cd8 = F.cd8(cd8W, { beside: mhc, y: at(x8).yTf, s, dir: 1, labels: false });
    V.cd8W = cd8W;
    V.mhcNeoW = mhcNeoW;

    // the brake pairs, each with both drugs ready (shown by the springs). Every molecule stands pale at the back, where a
    // partner on its way out passes behind the one it leaves, and deep in front while it takes part
    for (const k of G.order) {
      const x = G.slots[k], sd = G.side[k], top = cg.foot('top', x), bot = cg.foot('bottom', x);
      const pd1W = F.g(back, { 'data-hit': 'pd1' }), pdl1W = F.g(back, { 'data-hit': 'pdl1' });
      F.pd1(pd1W, { ...top, s, flip: sd < 0, labels: false, emph: 0.42 });
      F.pdl1(pdl1W, { ...bot, s, flip: sd < 0, labels: false, emph: 0.42 });
      const pd1F = F.g(front), pdl1F = F.g(front);
      const onPd1 = F.pd1(pd1F, { ...top, s, flip: sd < 0, labels: false }), onPdl1 = F.pdl1(pdl1F, { ...bot, s, flip: sd < 0, labels: false });
      // the free arm and the stem hang a little differently on each
      const sway = [[5, -4], [-6, 3], [4, 5], [-3, -5]][k];
      const abAW = F.g(drugs, { 'data-hit': 'drugA' }), abA = drugOn(abAW, onPd1, { s, sway });
      const abBW = F.g(drugs, { 'data-hit': 'drugB' }), abB = drugOn(abBW, onPdl1, { s, sway });
      // the brake signal: a rise from the tail and a chip, sent (on), engaged but silent, or off
      const chipW = F.g(sig), on = F.g(chipW), yc = yChip(x);
      riser(on, x, inT(x) - 2, yc + G.chipR + 2, ROLE.brake.lit, s);
      F.chip(on, { x, y: yc, r: G.chipR, sign: -1, state: 'on' });
      const silent = F.chip(chipW, { x, y: yc, r: G.chipR, sign: -1, state: 'silent' });
      const off = F.chip(chipW, { x, y: yc, r: G.chipR, sign: -1, state: 'off' });
      V.slots[k] = { x, k, sd, pd1W, pdl1W, pd1F, pdl1F, abAW, abBW, abA, abB, chipW, on, silent, off };
    }

    // the recognition signal, its chip clear of the tails of CD3 inside the cell
    const goW = F.g(sig), yGo = yChip(xT) - 0.5 * s;
    V.goOn = F.g(goW);
    riser(V.goOn, xT, inT(xT) - 2, yGo + G.chipR + 2, ROLE.go.lit, s);
    F.chip(V.goOn, { x: xT, y: yGo, r: G.chipR, sign: 1, state: 'on' });
    V.goOff = F.chip(goW, { x: xT, y: yGo, r: G.chipR, sign: 1, state: 'off' });

    // readouts: the activity bar and the tally of signals
    V.bar = F.bar(read, { ...G.bar, zones: ZONES, threshold: { at: KILL, label: 'needed to kill' }, title: 'T-cell activity', level: levelFor(state) });
    const T = G.tally;
    const r = G.chipR - 1;
    const plusX = T.x + r, minusX = T.rows ? T.x + r : T.x + T.step + r;
    const plusY = T.y - 5, minusY = T.rows ? T.y + 22 - 5 : T.y - 5;
    V.tPlusOn = F.chip(read, { x: plusX, y: plusY, r, sign: 1, state: 'on' });
    V.tPlusOff = F.chip(read, { x: plusX, y: plusY, r, sign: 1, state: 'off' });
    V.tMinus = { on: F.chip(read, { x: minusX, y: minusY, r, sign: -1, state: 'on' }), silent: F.chip(read, { x: minusX, y: minusY, r, sign: -1, state: 'silent' }), off: F.chip(read, { x: minusX, y: minusY, r, sign: -1, state: 'off' }) };
    V.tPlusT = F.text(read, plusX + r + 8, plusY + 5, '', 'fk-gloss', { fill: INK.type });
    V.tMinusT = F.text(read, minusX + r + 8, minusY + 5, '', 'fk-gloss', { fill: INK.type });
    V.counts = null;

    // ---------------------------------------------------------- labels
    // the cells' names and the notes stand still; the labels with leaders change with the state. What
    // stands in the cleft is named there, by a plumb line through the bare membrane: PD-1 and the receptor on a rim of
    // their own outer domain, the neoantigen, the drug; PD-L1 by its end inside the cancer cell
    const fixed = (draw) => { const w = F.g(root, { style: 'pointer-events:none' }); draw(w); V.fixed.push(w); };
    fixed((w) => F.caps(w, ...G.capsT, 'Killer T cell', { fill: tT.text }));
    fixed((w) => F.caps(w, ...G.capsC, 'Cancer cell', { fill: tC.text }));
    for (const [nx, ny, t, anchor] of G.notes) fixed((w) => F.note(w, nx, ny, t, { anchor }));
    const a = (v) => c01(v.capA), b = (v) => c01(v.capB), n = (v) => c01(v.neo), atk = (v) => c01(v.attack);
    const none = (v) => (1 - a(v)) * (1 - b(v));
    const compact = L.name === 'compact', long = !G.narrow, dy = long ? 21 : 25;   // dy: from a cell's inner face to a name under it
    const R = V.slots[V.slots.length - 1], D1 = long ? R : V.slots[0];   // the pair named, the drug named
    const pd1Dx = (f) => (f === a ? R.sd * G.give[0] : f === b ? -R.sd * (G.part + G.give[1]) : 0) * s, pdl1Dx = (f) => (f === a ? R.sd * (G.part + G.give[0]) : f === b ? -R.sd * G.give[1] : 0) * s;
    for (const [gl, f] of [['brake receptor', none], ['covered by the drug', a], ['nothing to bind', b]]) {
      const x = R.x + pd1Dx(f), y = yChip(x), rx = x + R.sd * SHOULDER[0] * s, two = compact && f === a;
      const [lx, ly] = G.narrow ? [Math.min(L.w - G.pad, x + 46), y - (two ? 53 : 38)] : [x - G.chipR - 13, y - 1];
      addLabel(labs, { x: lx, y: ly, anchor: 'end', name: 'PD-1', gloss: two ? ['covered by', 'the drug'] : gl, fill: ROLE.ink.text, at: [rx, at(x).yTf + SHOULDER[1] * s], from: [rx, ly + (two ? 40 : 24)], op: f, of: [R.pd1W] });
    }
    for (const [gl, f] of [['PD-1’s partner', none], ['nothing to bind', a], ['covered by the drug', b]]) {
      const x = R.x + pdl1Dx(f), y = inC(x), right = !G.narrow && f === b;   // on the wide plate the drug's name stands on the inner side
      const [lx, anchor, from] = G.narrow ? [Math.min(L.w - G.pad, x + 86), 'end', [x + 7, y + 11]] : right ? [L.w - 24, 'end', [L.w - 74, y + 17]] : [x - 14, 'end', [x - 10, y + 16]];
      addLabel(labs, { x: lx, y: y + dy, anchor, name: 'PD-L1', gloss: compact && f === b ? ['covered by', 'the drug'] : gl, fill: ROLE.pdl1.text, at: [x, y + 1.5], from, op: f, of: [R.pdl1W] });
    }
    const giveA = D1.sd * G.give[0] * s, giveB = -D1.sd * G.give[1] * s;
    const armAt = [D1.abA.at.fab2[0] + giveA + D1.sd * 1.6 * s, D1.abA.at.fab2[1] + 0.2 * s], stemAt = [D1.abB.at.fcEnd[0] + giveB - D1.sd * 0.4 * s, D1.abB.at.fcEnd[1] - 0.5 * s];
    for (const [name, gl, p, f, w] of [['Anti-PD-1 drug', long ? 'an antibody that covers PD-1' : 'covers PD-1', armAt, a, D1.abAW], ['Anti-PD-L1 drug', long ? 'an antibody that covers PD-L1' : 'covers PD-L1', stemAt, b, D1.abBW]]) {
      const yl = inC(p[0]) + dy, [lx, anchor] = G.narrow ? [compact ? G.pad : Math.max(G.pad, p[0] - 72), 'start'] : f === a ? [L.w - 24, 'end'] : [p[0] + 16, 'end'];
      addLabel(labs, { x: lx, y: yl, anchor, name, gloss: gl, fill: ROLE.drug.text, at: p, from: [p[0], yl - 17], op: f, of: [w] });
    }
    // the receptor on the free rim of V-beta, round CD3
    const tx = xT + (G.narrow ? 1.85 * s + 7 : 2.4 * s), ty = yChip(xT) - (compact ? 92 : G.narrow ? 78 : 40), px1 = xT + 5.7 * s, rimAt = (up) => [xT + 2.22 * s, at(xT).yTf + (up ? 9 - up : 8) * s];
    for (const [gl, f, up] of [[G.narrow ? 'reads the neoantigen' : 'recognizes the neoantigen', n, 0], [G.narrow ? 'finds nothing to read' : 'finds nothing to recognize', (v) => 1 - n(v), LIFT]]) {
      const to = rimAt(up);
      addLabel(labs, { x: tx, y: ty, name: 'T-cell receptor', gloss: gl, fill: ROLE.ink.text, at: to, via: [[px1, to[1] - (up ? 0 : 0.4 * s)]], from: [px1, ty + 24], op: f, of: [tcrW] });
    }
    // the peptide, from the side of MHC that the payload leaves free. The leader runs between the receptor's loops and the grey
    // beads to the rim of the red one, the changed residue, and ends there on a point smaller than a bead; on the small
    // grey self peptide even that would make an eye
    const [hx0, hy0] = mhc.at.peptide[4], hr = hy0 - mhc.at.top[1], ha0 = (compact ? 14 : 38) * F.D2R;
    const yp = at(xT).yBf, pepAt = [hx0 + hr * Math.cos(ha0), hy0 + hr * Math.sin(ha0)], selfAt = [xT + 1.0 * s, yp - 6.95 * s], px = xT + (compact || long ? 4.3 : 4.75) * s, via = [[px, yp - 7.55 * s]];
    const ny = inC(xT) + (compact ? 65 : long ? dy : 68);
    const [lx, anchor] = compact ? [xT + 6, 'middle'] : [px + 8, 'start'], from = [px, ny - (compact ? 17 : 4)];
    const fresh = long ? ['a mutated peptide,', 'shown on MHC class I'] : 'a mutated peptide on MHC', plain = long ? ['no neoantigen', 'on display'] : 'no neoantigen on display';
    addLabel(labs, { x: lx, y: ny, anchor, name: 'Neoantigen', gloss: fresh, fill: ROLE.hot.text, at: pepAt, point: 1.5, via, from, op: n });
    addLabel(labs, { x: lx, y: ny, anchor, name: 'Self peptides only', gloss: plain, fill: ROLE.pep.text, at: selfAt, dot: false, via, from, op: (v) => 1 - n(v) });
    // CD8, from under its heads; on the phone, where the drug's name stands to the left on the same line, it stands to the
    // right of its leader, and its card says the rest
    for (const [gl, f, dx] of [['steadies the grip', n, 0], ['nothing to steady', (v) => 1 - n(v), -ASIDE * s]]) {
      const p = [cd8.at.head[0] + dx, cd8.at.head[1] + 2.3 * s], y = inC(long ? p[0] : G.slots[0]) + dy;
      addLabel(labs, { x: compact ? p[0] + 8 : long ? p[0] + 5 : p[0], y, anchor: compact ? 'start' : long ? 'end' : 'middle', name: 'CD8', gloss: compact ? null : gl, fill: ROLE.ink.text, at: p, from: [p[0], y - (compact ? 4 : 17)], op: f, of: [cd8W] });
    }
    const grans = [V.ball, inside, ...V.gran.map((q) => q.w)];
    const [hx, hy, ha] = long ? [bx - br - 16, by - 4, 'end'] : [bx + br + 9, by - 3, 'start'];
    addLabel(labs, { x: hx, y: hy, anchor: ha, name: 'Granules', gloss: 'held back', fill: INK.type3, op: (v) => 1 - 3 * atk(v), of: grans });
    const crest = F.polar(...om.near(...F.polar(...om.at, 9 * th, -50)), 0.42 * th, -50), wall = [om.box[0] + 1, om.at[1] - 6];
    addLabel(labs, { x: G.out[0], y: G.out[1], anchor: G.out[2], name: 'Granules released', gloss: ['their toxins cross', 'to the cancer cell'], fill: ROLE.pay.text, at: compact ? crest : wall, from: compact ? [crest[0], G.out[1] + 6] : null, op: atk, of: grans });

    // ---------------------------------------------------------- names (tap, hover, keyboard)
    const nameOf = (kind, fill) => ({ kind, fill, name: () => NAMES[kind](state)[0], gloss: () => NAMES[kind](state)[1] });
    names.add(tcrW, nameOf('tcr', ROLE.ink.text));
    names.add(cd8W, nameOf('cd8', ROLE.ink.text));
    names.add(mhcW, nameOf('mhc', ROLE.self.text));
    for (const k of G.order) {
      const sl = V.slots[k];
      names.add(sl.pd1W, nameOf('pd1', ROLE.ink.text));
      names.add(sl.pdl1W, nameOf('pdl1', ROLE.pdl1.text));
      names.add(sl.abAW, nameOf('drugA', ROLE.drug.text));
      names.add(sl.abBW, nameOf('drugB', ROLE.drug.text));
    }
    for (const w of grans) names.add(w, nameOf('gran', ROLE.pay.text));
    // what a card keeps off: [what, px round it, how much it matters]
    V.solid = [[[read], 8, 4], [[goW, ...V.slots.map((q) => q.chipW)], 4, 4], [[tcrW, cd8W, mhcW, ...V.slots.flatMap((q) => [q.pd1W, q.pdl1W, q.abAW, q.abBW])], -4, 3], [[V.ball, V.open, ...V.gran.map((q) => q.w)], 11, 2], [V.out.map((q) => q.w), 0, 1.5]];

    V.ready = true;
    render(now());
  }

  /**
   * The open name card, moved to a free place. The kit's namer looks for one beside the molecule, and here that is
   * where its partner or the next pair stands: of the whole plate the card takes the place nearest its ring that covers no
   * molecule, signal, granule, readout or label (or the least of them). Type that it still lies on steps back, and so does
   * the fixed label of the very molecule it names. A ring that would run off the plate becomes a frame inside it; the
   * receptor's passes behind CD8, which stands before it. rec: null when the card closes
   */
  function seat(rec) {
    const { root, L, fixed } = V, vb = root.viewBox.baseVal, X0 = vb.x, X1 = vb.x + vb.width, card = rec && root.querySelector('.fk-card'), plate = card?.querySelector('.fk-card-plate'), body = card?.querySelector(':scope > g'), m = plate && root.getScreenCTM()?.inverse();
    let own = null;
    V.behind.replaceChildren();
    for (const l of V.labels) l.lb.grp.classList.toggle('bk-named', !!rec && !!l.of?.includes(rec.node));
    if (body && m) {
      const box = (q, d = 0) => { const r = q.getBoundingClientRect(); return [r.left * m.a + m.e - d, r.top * m.d + m.f - d, r.right * m.a + m.e + d, r.bottom * m.d + m.f + d]; };
      const shown = (q) => !q.classList.contains('bk-named') && q.style.visibility !== 'hidden' && !(q.style.opacity && q.style.opacity < 0.05), both = (p, q) => Math.max(0, Math.min(p[2], q[2]) - Math.max(p[0], q[0])) * Math.max(0, Math.min(p[3], q[3]) - Math.max(p[1], q[1]));
      let ring = card.firstElementChild, R = box(ring);
      if (ring.tagName === 'circle' && (R[0] < X0 + 2 || R[2] > X1 - 2)) {
        const x0 = Math.max(X0 + 4, R[0]), x1 = Math.min(X1 - 4, R[2]), frame = F.el('rect', { x: x0, y: R[1], width: x1 - x0, height: R[3] - R[1], rx: 8, fill: 'none', stroke: ring.getAttribute('stroke'), 'stroke-width': 1.5 });
        ring.replaceWith(frame); ring = frame; R = [x0, R[1], x1, R[3]];
      }
      const parts = V.solid.flatMap(([list, d, f]) => list.filter(shown).map((q) => [box(q, d), f])), stay = [[box(ring, 3), 6], ...parts, ...fixed.map((q) => [box(q, 2), 0.2]), ...V.labels.filter((l) => shown(l.lb.grp)).flatMap((l) => [...[...l.lb.grp.querySelectorAll('text')].map((q) => [box(q, 8), 0.25]), ...(l.run ? [[l.run, 0.8]] : [])])];
      const P = box(plate), w = P[2] - P[0], h = P[3] - P[1], mx = (R[0] + R[2]) / 2, my = (R[1] + R[3]) / 2, rr = (R[2] - R[0]) / 2, round = ring.tagName === 'circle';
      // the line from a card at q to the ring, and how much of what stands between them it crosses: straight, else a little aside
      const link = (q) => {
        let out = null;
        for (const u of [0, 20, -20, 34, -34]) {
          const e = my < q[1] || my > q[3] ? 8 : 0, a = [clamp(mx + u, q[0] + e, q[2] - e), clamp(my, q[1], q[3])];
          const d = Math.hypot(a[0] - mx, a[1] - my) || 1, b = round ? [mx + (a[0] - mx) / d * rr, my + (a[1] - my) / d * rr] : [clamp(a[0], R[0], R[2]), clamp(a[1], R[1], R[3])], run = Math.hypot(a[0] - b[0], a[1] - b[1]);
          let over = 0;
          if (run > 6) for (let i = 1; i < 8; i++) { const x = F.lerp(a[0], b[0], i / 8), y = F.lerp(a[1], b[1], i / 8); for (const [z] of parts) if (x > z[0] && x < z[2] && y > z[1] && y < z[3]) over++; }
          if (!out || over < out.over) out = { a, b, run, over };
          if (!over) break;
        }
        return out;
      };
      let best = Infinity, line = null;
      for (let y = 4; y <= L.h - 3 - h; y += 4) for (let x = X0 + 4; x <= X1 - 4 - w; x += 4) {
        const q = [x, y, x + w, y + h], gap = Math.hypot(Math.max(0, x - R[2], R[0] - q[2]), Math.max(0, y - R[3], R[1] - q[3]));
        let cost = gap + 0.12 * (Math.abs(x + w / 2 - mx) + Math.abs(y + h / 2 - my));
        for (const [z, f] of stay) { if (cost >= best) break; cost += 0.12 * f * both(q, z); }
        if (cost >= best) continue;
        const to = link(q);
        cost += 30 * to.over;
        if (cost < best) { best = cost; own = q; line = to; }
      }
      if (!own) return;   // a card wider than the plate stays where the namer put it
      const [dx, dy] = [own[0] - P[0], own[1] - P[1]];
      shift(plate, dx, dy);
      body.setAttribute('transform', `translate(${F.fx(dx)},${F.fx(dy)}) ${body.getAttribute('transform') || ''}`);
      card.querySelector('.fk-lead')?.remove();
      if (line.run > 4) F.el('path', { d: F.polyD([line.a, line.b]), class: 'fk-lead' }, card);
      if (rec.kind === 'tcr') V.behind.append(ring);
    }
  }

  // a short rise from a receptor's tail into the cell, ending under its chip
  function riser(p, x, y0, y1, color, s) {
    F.arrow(p, [[x, y0], [x, y1]], { color, w: Math.max(1.4, 0.16 * s), head: Math.max(4, 0.42 * s), solidHead: true });
  }

  // per-slot progress of a drug spring: each slot lags the one before it a little
  function stag(x, k) { const n = V.slots.length; return Math.max(0, (x - k * STAG) / (1 - STAG * (n - 1))); }
  // the partner steps aside first, keeping the spring's overshoot past 1; then the drug closes on the face left free
  function aside(x, u) { return x > 1 ? x : smooth(seg(u, 0.05, 0.68)); }
  function arrive(u) { return smooth(seg(u, 0.3, 0.96)); }

  // op: how much it shows, (springs) → 0..1; of: the molecules it names; point: the radius of a plain dot at the leader's end
  function addLabel(p, { x, y, name, gloss, anchor = 'start', fill, at = null, via = null, op: f, from = null, dot = true, of = null, point = null }) {
    const lb = F.label(p, { x, y, name, gloss, anchor, fill, to: at, via, from, dot });
    if (point) { lb.leaders[0].dot.setAttribute('r', point); lb.leaders[0].dot.setAttribute('stroke', 'none'); }
    // the upright run of its leader: a card keeps off it
    const end = via ? via[0] : at, run = from && end && Math.abs(end[0] - from[0]) < 3 ? [from[0] - 8, Math.min(from[1], end[1]), from[0] + 8, Math.max(from[1], end[1])] : null;
    V.labels.push({ lb, f, of, run });
  }

  // ---------------------------------------------------------------- render (every spring frame)
  function render(v) {
    const { G, slots } = V, { s } = G;
    const n = c01(v.neo);
    const ns = smooth(seg(n, 0.3, 0.8));   // a bound brake signals only while the TCR does
    let engaged = 0, braking = 0;
    for (const sl of slots) {
      const ua = stag(v.capA, sl.k), ub = stag(v.capB, sl.k), pa = aside(v.capA, ua), pb = aside(v.capB, ub);
      const d1 = sl.sd * s * (G.give[0] * pa - (G.part + G.give[1]) * pb), dl = sl.sd * s * ((G.part + G.give[0]) * pa - G.give[1] * pb);
      const r1 = V.ride(sl.x, d1), rl = V.ride(sl.x, dl);
      for (const w of [sl.pd1W, sl.pd1F]) shift(w, d1, r1);
      for (const w of [sl.pdl1W, sl.pdl1F]) shift(w, dl, rl);
      op(sl.pdl1F, 1 - seg(ua, 0.08, 0.34)); op(sl.pd1F, 1 - seg(ub, 0.08, 0.34));
      // each antibody comes in on the side its target's face looks to, the inner one from below, clear of the TCR, and
      // moves with its target
      const ta = arrive(ua), tb = arrive(ub);
      shift(sl.abAW, d1 - sl.sd * 2.4 * s * (1 - ta), r1 + 0.7 * s * (1 - ta)); op(sl.abAW, seg(ua, 0.3, 0.62));
      shift(sl.abBW, dl + sl.sd * 0.9 * s * (1 - tb), rl + 1.8 * s * (1 - tb)); op(sl.abBW, seg(ub, 0.3, 0.62));
      const e = (1 - seg(ua, 0.08, 0.3)) * (1 - seg(ub, 0.08, 0.3));
      const past = G.chipMax && !sl.k ? Math.max(0, sl.x + d1 - G.chipMax) * c01(v.attack) : 0;   // out of the open sac's way
      shift(sl.chipW, d1 - past + (G.narrow && sl.x + d1 < G.chipR + 5 ? 3 : G.narrow && sl.x + d1 > V.L.w - G.chipR - 5 ? -3 : 0), r1);
      op(sl.on, e * ns); op(sl.silent, e * (1 - ns)); op(sl.off, 1 - e);
      if (e > 0.5) { engaged++; if (n > 0.5) braking++; }
    }
    op(V.mhcNeoW, n);
    shift(V.cd8W, -ASIDE * s * (1 - n));
    const lift = LIFT * (1 - n);
    if (Math.abs(lift - V.tcrLift) > 0.004) {
      V.tcr.setLift(lift); V.tcrLift = lift;
    }
    op(V.goOn, n); op(V.goOff, 1 - n);
    const plus = n > 0.5 ? 1 : 0;
    const t = smooth(seg(v.level, KILL - 0.07, KILL + 0.01));
    V.bar.set(v.level, { role: { lit: mix(ROLE.ink.lit, ROLE.pay.lit, t), sh: mix(ROLE.ink.sh, ROLE.pay.sh, t) } });
    // tally: the chips counted, so the numbers always match the picture
    const key = `${plus}|${engaged}|${braking}|${state.drug}`;
    if (key !== V.counts) {
      V.counts = key;
      V.tPlusT.textContent = `${plus} recognition signal${plus === 1 ? '' : 's'}`;
      V.tMinusT.textContent = brakeText(braking, engaged, state.drug);
      op(V.tPlusOn, plus); op(V.tPlusOff, 1 - plus);
      const m = braking ? 'on' : engaged ? 'silent' : 'off';
      for (const [k, node] of Object.entries(V.tMinus)) op(node, k === m ? 1 : 0);
    }
    // the granules: one travels to the contact, deepening, becomes one with the membrane and opens; its contents leave
    const k = v.attack, go = smooth(seg(k, 0, 0.56)), { from, to } = V.trip;
    shift(V.ball, F.lerp(from[0], to[0], go), F.lerp(from[1], to[1], go));
    op(V.ballDeep, seg(k, 0.02, 0.36));
    op(V.open, seg(k, 0.54, 0.66)); op(V.ball, 1 - seg(k, 0.62, 0.7)); op(V.shut, 1 - seg(k, 0.66, 0.74));
    for (const q of V.gran) shift(q.w, F.lerp(q.from[0], q.to[0], go), F.lerp(q.from[1], q.to[1], go));
    for (const q of V.out) { const u = smooth(seg(k, 0.66 + q.i * 0.0135, 0.8 + q.i * 0.0135)); shift(q.w, q.dx * (1 - u), q.dy * (1 - u)); op(q.w, seg(u, 0.02, 0.3)); }
    for (const l of V.labels) op(l.lb.grp, smooth(seg(l.f(v), 0.45, 0.95)));   // variants hand over: the old text leaves before the new arrives
  }

  // ---------------------------------------------------------------- state changes
  function go(next) {
    Object.assign(state, next);
    setCaption();
    names.hide();
    for (const t of timers) clearTimeout(t);
    timers = [];
    const later = (ms, fn) => { if (ctx.reducedMotion) fn(); else timers.push(setTimeout(fn, ms)); };
    // from one drug to the other: the first lets go before the second comes in
    for (const [key, drug, other] of [['capA', 'pd1', 'capB'], ['capB', 'pdl1', 'capA']]) {
      if (state.drug === drug) later(springs[other].x > 0.1 ? 300 : 0, () => S.to(key, 1)); else S.to(key, 0);
    }
    S.to('neo', state.shown ? 1 : 0);
    const lv = levelFor(state);
    later(lv > springs.level.x ? 380 : 120, () => S.to('level', lv));
    if (attacks(state)) later(820, () => S.to('attack', 1));
    else S.to('attack', 0);
    if (V.ready) render(now());
    later(1300, () => {
      names.sync();
      const p = state.shown ? 1 : 0, m = state.drug === 'none' ? V.slots.length : 0;
      ctx.announce(`T-cell activity: ${zoneOf(lv)}. ${p} recognition signal${p === 1 ? '' : 's'}, ${brakeText(p ? m : 0, m, state.drug)}.`);
    });
  }

  // ---------------------------------------------------------------- controls
  ctx.ui.segmented({
    label: 'Drug', value: 'none',
    options: [{ value: 'none', label: 'None' }, { value: 'pd1', label: 'Anti-PD-1' }, { value: 'pdl1', label: 'Anti-PD-L1' }],
    onChange: (v) => go({ drug: v }),
  });
  ctx.ui.toggle({ label: 'Cancer cell displays its neoantigen', checked: true, onChange: (on) => go({ shown: on }) });
  setCaption();

  return {
    destroy() {
      for (const t of timers) clearTimeout(t);
      S.loop?.pause?.();
      names.hide();
    },
  };
}
