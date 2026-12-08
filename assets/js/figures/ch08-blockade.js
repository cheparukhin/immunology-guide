// ch08-blockade · Figure 8.1 "Blocking PD-1 or PD-L1", on the Focus kit (assets/js/focus/).
//
// The whole stage is the gap between a killer T cell (pale-blue band, top) and a cancer cell (plum
// wash, bottom), drawn at molecular scale. One T-cell receptor (TCR, with CD3) reads a neoantigen on
// MHC class I; PD-1–PD-L1 pairs (4 on desktop, 2 on tablets and phones) stand around it. Each contact
// sends its signal up its own tail as a chip: "+" for recognition, "−" for a brake. The tally counts
// the chips and the activity bar shows what they add up to (resting → held back → attacking, with the
// level needed to kill at the start of "attacking": killing needs less signal than proliferation, so
// the scale names no division zone). A drug IgG caps PD-1 or PD-L1, its Fc lying in the cleft clear
// of both membranes; the partner slides aside and pales, the brake chips go out, the bar climbs past
// the kill line and the granules dock and release their payload. Without the neoantigen the groove
// holds grey self peptides, the receptor lifts off and the "+" goes out. PD-1 signals only while the
// TCR does, so the brakes stay bound but their chips go hollow: engaged, nothing to hold back.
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
const LIFT = 0.8;    // nm the TCR draws back when there is nothing in the groove to fit
// The anti-PD-1 IgG lies on its side in the cleft (hinge angles: 0 up, 90 right): the Fabs open
// toward the pair, Fab1 on PD-1's face and Fab2 under it, where PD-L1 would stand; the Fc points away
// along the cleft, clear of both membranes. A slot's side (+1: the antibody left of the pair, -1:
// mirrored left to right) puts each Fc outward, away from the TCR; the displaced partner slides the
// other way. Anti-PD-L1 is the same antibody mirrored across the cleft.
const AB = { fab1: 60, fab2: 120, fc: 270 };

// ------------------------------------------------------------------ layouts (1 unit = 1 px)
const LAYOUTS = { desktop: { w: 1152, h: 644 }, tablet: { w: 600, h: 610 }, compact: { w: 328, h: 584 } };
function geom(name) {
  if (name === 'compact') {
    return {
      narrow: true, pad: 16, s: 5.6, xT: 164, slots: [78, 250], side: [1, -1], yT: 262, chipR: 9, chipDy: 28,
      bar: { x: 16, y: 44, w: 296, h: 14 }, tally: { x: 16, y: 106, rows: true },
      capsT: [16, 154], ly: -68, cy: 34, ny: 90, capsC: 142, notes: [[16, 166, 'Not to scale; illustrative.'], [16, 184, 'Tap a molecule to name its parts.']],
      granRest: [[236, 150, 7.5], [262, 144, 6], [256, 166, 6.5], [284, 158, 5], [222, 168, 5]],
      granDock: 39, payS: 0.58,
    };
  }
  if (name === 'tablet') {
    return {
      narrow: true, pad: 24, s: 9, xT: 300, slots: [145, 455], side: [1, -1], yT: 300, chipR: 10, chipDy: 32,
      bar: { x: 24, y: 52, w: 552, h: 16 }, tally: { x: 24, y: 134, rows: false, step: 212 },
      capsT: [24, 180], ly: -76, cy: 42, ny: 42, capsC: 108, notes: [[576, 108, 'Not to scale; illustrative. Tap a molecule to name its parts.', 'end']],
      granRest: [[470, 166, 11], [505, 156, 9], [498, 186, 9.5], [534, 174, 7.5], [452, 190, 7.5]],
      granDock: 63, payS: 0.9,
    };
  }
  return {
    narrow: false, s: 11, xT: 546, slots: [145, 352, 740, 947], side: [1, 1, -1, -1], yT: 286, chipR: 11, chipDy: 40,
    bar: { x: 652, y: 56, w: 460, h: 16 }, tally: { x: 652, y: 132, rows: false, step: 186 },
    capsT: [24, 34], capsC: [24, 622], notes: [[1128, 622, 'Not to scale; illustrative. Hover over a molecule to name its parts.', 'end']],
    granRest: [[372, 92, 12], [414, 80, 10], [410, 120, 13], [452, 100, 9], [364, 132, 9]],
    granDock: 84, payS: 1.1,
  };
}

const CSS = `
[data-figure="${ID}"] .bk-cap { min-height: 3.2em; }
[data-figure="${ID}"] .bk-labels { transition: opacity 0.2s ease-out; }
[data-figure="${ID}"] .bk-labels.is-off { opacity: 0; }
@media (prefers-reduced-motion: reduce) { [data-figure="${ID}"] .bk-labels { transition: none; } }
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

// ------------------------------------------------------------------ name cards (hover, tap, keyboard)
// Short: a name and two or three lines. State-dependent lines are read when the card opens.
const NAMES = {
  tcr: (s) => ['T-cell receptor', `Chains α and β; six loops at the tip read the peptide together with its MHC. ${s.shown ? 'Here it fits the neoantigen and sends a “+” signal.' : 'Here it finds no neoantigen: no signal.'}`],
  mhc: (s) => ['MHC class I', `The cancer cell’s display molecule: a groove that holds a short peptide. ${s.shown ? 'Here a neoantigen, a mutated peptide only the cancer makes.' : 'Here only self peptides, from normal proteins.'}`],
  pd1: (s) => ['PD-1', `A brake receptor. Bound by PD-L1 while the receptor signals, it sends a “−” that damps the “+”. ${s.drug === 'pd1' ? 'Here the drug covers it.' : s.drug === 'pdl1' ? 'Here its partner is covered.' : s.shown ? '' : 'Here bound, with nothing to hold back.'}`],
  pdl1: (s) => ['PD-L1', `PD-1’s partner. Many cancer cells display it, often in response to interferon-gamma from attacking T cells. ${s.drug === 'pdl1' ? 'Here the drug covers it.' : s.drug === 'pd1' ? 'Here PD-1 is covered.' : ''}`],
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

  // while a name card is open, the figure's own labels step back
  const names = F.namer(ctx, { onChange: (rec) => V.labs?.classList.toggle('is-off', !!rec) });
  await F.focusStage(ctx, {
    layouts: LAYOUTS,
    names,
    svg: { interactive: true, label: 'Figure 8.1: the gap between a killer T cell and a cancer cell' },
    draw(root, L) { draw(root, L); },
  });

  // ---------------------------------------------------------------- draw (once per layout)
  function draw(root, L) {
    const G = geom(L.name);
    const { s, xT, yT } = G;
    const th = F.SYN.th * s;
    const yTf = yT + th / 2, yCf = yTf + F.SYN.gap * s, yC = yCf + th / 2;
    const yChip = yT - th / 2 - G.chipDy;
    const D = 4 * s;   // how far a displaced partner slides
    V = { ready: false, G, L, slots: [], labels: [], D };

    // cells: the T cell's interior, the cleft, the cancer cell's interior (edge to edge of the plate)
    const tT = F.tone('cd8', 'subject'), tC = F.tone('cancer', 'subject');
    const x0 = L.x0, wAll = L.x1 - L.x0;
    F.el('rect', { x: x0, y: 0, width: wAll, height: yT, fill: tT.wash }, root);
    F.el('rect', { x: x0, y: yT, width: wAll, height: yC - yT, fill: INK.paper }, root);
    F.el('rect', { x: x0, y: yC, width: wAll, height: L.h - yC, fill: tC.wash }, root);
    F.membrane(root, x0, L.x1, yT, th, F.membraneTone('cd8', 'subject'));
    F.membrane(root, x0, L.x1, yC, th, F.membraneTone('cancer', 'subject'));

    const mol = F.g(root), drugs = F.g(root), sig = F.g(root), gran = F.g(root), read = F.g(root), labs = F.g(root, { class: 'bk-labels', style: 'pointer-events:none' });
    V.labs = labs;

    // the recognition pair: MHC I twice (self peptides under, neoantigen over, for the crossfade), TCR
    const mhcW = F.g(mol, { 'data-hit': 'mhc' });
    F.mhc1(mhcW, { x: xT, y: yCf, s, dir: -1, peptide: 'self', labels: false });
    const mhcNeoW = F.g(mhcW);
    const mhcNeo = F.mhc1(mhcNeoW, { x: xT, y: yCf, s, dir: -1, peptide: 'neo', labels: false });
    // the TCR draws back (the kit's lift: a looser reach, tails unchanged) while the neoantigen fades
    const tcrW = F.g(mol, { 'data-hit': 'tcr' });
    const tcr = F.tcr(tcrW, { x: xT, y: yTf, s, dir: 1, labels: false });
    V.tcr = tcr; V.tcrLift = 0;
    const fit = F.g(mol);   // open contact marks where the loops meet the raised residue
    for (const dx of [-0.55, 0.55]) F.contact(fit, mhcNeo.at.top[0] + dx * s, mhcNeo.at.top[1] - 0.15 * s, Math.max(2.2, 0.32 * s), { lw: 1.2 });
    V.mhcNeoW = mhcNeoW; V.fit = fit;

    // the brake pairs, each with both drugs ready (shown by the springs)
    G.slots.forEach((x, k) => {
      const pd1W = F.g(mol, { 'data-hit': 'pd1' }), pdl1W = F.g(mol, { 'data-hit': 'pdl1' });
      const pd1 = F.pd1(pd1W, { x, y: yTf, s, dir: 1, labels: false });
      const pdl1 = F.pdl1(pdl1W, { x, y: yCf, s, dir: -1, labels: false });
      const bond = F.g(mol);
      for (const dx of [-0.6, 0.6]) F.contact(bond, x + dx * s, pd1.at.face[1], Math.max(2.2, 0.3 * s), { lw: 1.2 });
      // anti-PD-1 on its side below PD-1's face (mirrored left to right on a side -1 slot);
      // anti-PD-L1 the mirror image across the cleft
      const A = G.side[k] > 0 ? AB : F.iggMirror(AB, 'side');
      const abAW = F.g(drugs, { 'data-hit': 'drugA' });
      const abA = F.igg(abAW, { tip: pd1.at.face, s, k: 0.6, ...A, variant: 'drug', labels: false });
      const abBW = F.g(drugs, { 'data-hit': 'drugB' });
      const abB = F.igg(abBW, { tip: pdl1.at.face, s, k: 0.6, ...F.iggMirror(A), variant: 'drug', labels: false });
      // the brake signal: a rise from the tail and a chip, sent (on), engaged but silent, or off
      const chipW = F.g(sig);
      const on = F.g(chipW);
      riser(on, x, yT - th / 2 - 2, yChip + G.chipR + 2, ROLE.brake.lit, s);
      F.chip(on, { x, y: yChip, r: G.chipR, sign: -1, state: 'on' });
      const silent = F.chip(chipW, { x, y: yChip, r: G.chipR, sign: -1, state: 'silent' });
      const off = F.chip(chipW, { x, y: yChip, r: G.chipR, sign: -1, state: 'off' });
      V.slots.push({ x, k, sd: G.side[k], pd1W, pdl1W, pd1, pdl1, bond, abAW, abBW, abA, abB, chipW, on, silent, off });
    });

    // the recognition signal
    const goW = F.g(sig);
    V.goOn = F.g(goW);
    riser(V.goOn, xT, yT - th / 2 - 2, yChip + G.chipR + 2, ROLE.go.lit, s);
    F.chip(V.goOn, { x: xT, y: yChip, r: G.chipR, sign: 1, state: 'on' });
    V.goOff = F.chip(goW, { x: xT, y: yChip, r: G.chipR, sign: 1, state: 'off' });

    // granules: pale while held back, deep as they travel to the contact and dock; the payload crosses
    const pale = { lit: mix(ROLE.pay.lit, INK.plate, 0.62), sh: mix(ROLE.pay.sh, INK.plate, 0.62), line: mix(ROLE.pay.line, INK.plate, 0.6) };
    const yIn = yT - th / 2 + 2, u = s / 11;
    const dock = [[xT - G.granDock, yIn], [xT + G.granDock, yIn], [xT - G.granDock - 30 * u, yIn - 16 * u], [xT + G.granDock + 34 * u, yIn - 18 * u], [xT - G.granDock + 24 * u, yIn - 30 * u]];
    V.gran = G.granRest.map(([gx, gy, r], i) => {
      const w = F.g(gran, { 'data-hit': 'gran' });
      F.solid(w, F.circleD(0, 0, r), pale, { size: 2 * r });
      const deep = F.g(w);
      F.solid(deep, F.circleD(0, 0, r), 'pay', { size: 2 * r });
      const end = [dock[i][0], dock[i][1] - r];
      const dome = i < 2 ? F.granule(gran, { x: dock[i][0], y: dock[i][1], r: r * 1.15, docked: true, dir: 1 }) : null;
      return { w, deep, from: [gx, gy], to: end, dome };
    });
    // the payload: trails of perforin rods and granzyme diamonds, stacked until they reach the cancer cell
    const trail = 88 * G.payS, top = yTf + 10 * u;
    const rows = Math.ceil((yCf - 8 - top) / trail);
    V.payload = [];
    for (let j = 0; j < rows; j++) for (const sd of [-1, 1]) {
      const pg = F.payload(gran, { x: xT + sd * G.granDock + (j % 2 ? 5 : 0) * u, y: top + j * trail, s: G.payS, dir: 1 });
      V.payload.push({ pg, j });
    }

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
    // the cells' names and the notes stay when a name card opens; the leadered labels step back
    const fixed = F.g(root, { style: 'pointer-events:none' });
    F.caps(fixed, ...G.capsT, 'Killer T cell', { fill: tT.text });
    const capsC = G.narrow ? [G.pad, yC + G.capsC] : G.capsC;
    F.caps(fixed, ...capsC, 'Cancer cell', { fill: tC.text });
    for (const [nx, ny, t, anchor] of G.notes) F.note(fixed, nx, G.narrow ? yC + ny : ny, t, { anchor });
    const a = (v) => c01(v.capA), b = (v) => c01(v.capB), n = (v) => c01(v.neo), atk = (v) => c01(v.attack);
    const none = (v) => (1 - a(v)) * (1 - b(v));
    const slideA = (sl) => (v) => [sl.sd * D * slideOf(v.capA, sl.k), 0];   // PD-L1 aside (anti-PD-1)
    const slideB = (sl) => (v) => [sl.sd * D * slideOf(v.capB, sl.k), 0];   // PD-1 aside (anti-PD-L1)
    const pepAt = [mhcNeo.at.peptide[0][0] - 0.45 * s, mhcNeo.at.peptide[0][1]];
    const betaAt = [tcr.at.beta[0] + 1.25 * s, tcr.at.beta[1]];
    const tcrMove = (v) => [0, -LIFT * s * (1 - n(v))];

    if (!G.narrow) {
      // the last pair is named from its inner side: PD-1 in the T cell's band, PD-L1 in the cancer
      // cell's (the partner slides inward, so the leaders keep clear of the chips); its antibody is
      // named from the outer side, in the cancer cell's band
      const right = V.slots[V.slots.length - 1];
      const lx = right.x - 84, ly = yT - th / 2 - 64, cy = yC + 34;
      const inner = (sl, y) => [sl.x - 1.25 * s, y];
      for (const [gl, f] of [['brake receptor', none], ['covered by the drug', a], ['nothing to bind', b]]) {
        addLabel(labs, { x: lx + 7, y: ly, anchor: 'end', name: 'PD-1', gloss: gl, fill: ROLE.ink.text, at: inner(right, right.pd1.at.igv[1]), from: [lx, ly + 26], op: f, move: slideB(right) });
      }
      for (const [gl, f] of [['PD-1’s partner', none], ['nothing to bind', a], ['covered by the drug', b]]) {
        addLabel(labs, { x: lx + 7, y: cy, anchor: 'end', name: 'PD-L1', gloss: gl, fill: ROLE.pdl1.text, at: inner(right, right.pdl1.at.igc[1]), from: [lx, cy - 18], op: f, move: slideA(right) });
      }
      addLabel(labs, { x: 1128, y: cy, anchor: 'end', name: 'Anti-PD-1 drug', gloss: 'an antibody that covers PD-1', fill: ROLE.drug.text, at: right.abA.at.hinge, op: a });
      addLabel(labs, { x: 1128, y: cy, anchor: 'end', name: 'Anti-PD-L1 drug', gloss: 'an antibody that covers PD-L1', fill: ROLE.drug.text, at: right.abB.at.hinge, op: b });
      addLabel(labs, { x: xT + 46, y: yT - th / 2 - 100, name: 'T-cell receptor', gloss: 'recognizes the neoantigen', fill: ROLE.ink.text, at: betaAt, op: n, move: tcrMove });
      addLabel(labs, { x: xT + 46, y: yT - th / 2 - 100, name: 'T-cell receptor', gloss: 'finds nothing to recognize', fill: ROLE.ink.text, at: betaAt, op: (v) => 1 - n(v), move: tcrMove });
      const nx = xT - 52, ny = yC + 34;   // the leader rises between the payload and MHC
      addLabel(labs, { x: nx, y: ny, anchor: 'end', name: 'Neoantigen', gloss: ['a mutated peptide,', 'shown on MHC class I'], fill: ROLE.hot.text, at: pepAt, via: [[nx + 6, pepAt[1]]], op: n });
      addLabel(labs, { x: nx, y: ny, anchor: 'end', name: 'Self peptides only', gloss: ['no neoantigen', 'on display'], fill: ROLE.pep.text, at: pepAt, via: [[nx + 6, pepAt[1]]], op: (v) => 1 - n(v) });
      const g0 = V.gran[0];
      addLabel(labs, { x: G.granRest[4][0] - 22, y: G.granRest[0][1] + 2, anchor: 'end', name: 'Granules', gloss: 'held back', fill: INK.type3, op: (v) => 1 - atk(v) });
      addLabel(labs, { x: xT - G.granDock - 30, y: yT - th / 2 - 100, anchor: 'end', name: 'Granules released', gloss: ['their toxins cross', 'to the cancer cell'], fill: ROLE.pay.text, at: [g0.to[0] - 4, g0.to[1] - 2], op: atk });
    } else {
      // two pairs: PD-1 and PD-L1 named on the left pair, the drug on the right one
      const s0 = V.slots[0], s1 = V.slots[1], P = G.pad, W = L.w;
      const ly = yT - th / 2 + G.ly;
      // PD-1's leader reaches its domain from above right; once anti-PD-L1 has slid it inward, past
      // the drug's free arm, it reaches the stalk from above left (clear of the chip and the granules)
      const pd1Side = [s0.x + 1.25 * s, s0.pd1.at.igv[1] - 0.8 * s], pd1Stalk = [s0.x, s0.pd1.at.igv[1] - 3.3 * s];
      for (const [gl, f, at, from] of [['brake receptor', none, pd1Side, [P + 90, ly + 24]], ['covered by the drug', a, pd1Side, [P + 90, ly + 24]], ['nothing to bind', b, pd1Stalk, [P + 28, ly + 26]]]) {
        addLabel(labs, { x: P, y: ly, name: 'PD-1', gloss: gl, fill: ROLE.ink.text, at, from, op: f, move: slideB(s0) });
      }
      addLabel(labs, { x: xT + 26, y: ly, name: 'T-cell receptor', gloss: 'reads the neoantigen', fill: ROLE.ink.text, at: betaAt, op: n, move: tcrMove });
      addLabel(labs, { x: xT + 26, y: ly, name: 'T-cell receptor', gloss: 'finds nothing to read', fill: ROLE.ink.text, at: betaAt, op: (v) => 1 - n(v), move: tcrMove });
      const cy = yC + G.cy;
      for (const [gl, f] of [['PD-1’s partner', none], ['nothing to bind', a], ['covered by the drug', b]]) {
        addLabel(labs, { x: P, y: cy, name: 'PD-L1', gloss: gl, fill: ROLE.pdl1.text, at: [s0.x - 1.25 * s, s0.pdl1.at.igc[1] + 0.6 * s], from: [P + 40, cy - 18], op: f, move: slideA(s0) });
      }
      addLabel(labs, { x: W - P, y: cy, anchor: 'end', name: 'Anti-PD-1 drug', gloss: 'covers PD-1', fill: ROLE.drug.text, at: s1.abA.at.hinge, op: a });
      addLabel(labs, { x: W - P, y: cy, anchor: 'end', name: 'Anti-PD-L1 drug', gloss: 'covers PD-L1', fill: ROLE.drug.text, at: s1.abB.at.hinge, op: b });
      const ny = yC + G.ny, vx = xT - 4.5 * s;   // the leader rises between the payload and MHC
      addLabel(labs, { x: xT, y: ny, anchor: 'middle', name: 'Neoantigen', gloss: 'a mutated peptide on MHC', fill: ROLE.hot.text, at: pepAt, via: [[vx, pepAt[1]]], op: n, from: [vx, ny - 18] });
      addLabel(labs, { x: xT, y: ny, anchor: 'middle', name: 'Self peptides only', gloss: 'no neoantigen on display', fill: ROLE.pep.text, at: pepAt, via: [[vx, pepAt[1]]], op: (v) => 1 - n(v), from: [vx, ny - 18] });
    }

    // ---------------------------------------------------------- names (tap, hover, keyboard)
    const nameOf = (kind, fill) => ({ kind, fill, name: () => NAMES[kind](state)[0], gloss: () => NAMES[kind](state)[1] });
    names.add(tcrW, nameOf('tcr', ROLE.ink.text));
    names.add(mhcW, nameOf('mhc', ROLE.self.text));
    V.slots.forEach((sl) => {
      names.add(sl.pd1W, nameOf('pd1', ROLE.ink.text));
      names.add(sl.pdl1W, nameOf('pdl1', ROLE.pdl1.text));
      names.add(sl.abAW, nameOf('drugA', ROLE.drug.text));
      names.add(sl.abBW, nameOf('drugB', ROLE.drug.text));
    });
    V.gran.forEach((q) => names.add(q.w, nameOf('gran', ROLE.pay.text)));

    V.ready = true;
    render(now());
  }

  // a short rise from a receptor's tail into the cell, ending under its chip
  function riser(p, x, y0, y1, color, s) {
    F.arrow(p, [[x, y0], [x, y1]], { color, w: Math.max(1.4, 0.16 * s), head: Math.max(4, 0.42 * s), solidHead: true });
  }

  // per-slot progress of a drug spring: each slot lags the one before it a little; the partner's slide
  // keeps the spring's overshoot past 1
  function stag(x, k) { const n = V.slots.length; return Math.max(0, (x - k * STAG) / (1 - STAG * (n - 1))); }
  function slideOf(x, k) { const u = stag(x, k); return u > 1 ? u : smooth(seg(u, 0.15, 0.8)); }

  function addLabel(p, { x, y, name, gloss, anchor = 'start', fill, at = null, via = null, op: f, move = null, from = null }) {
    const lb = F.label(p, { x, y, name, gloss, anchor, fill, to: at, via, from });
    V.labels.push({ lb, at, via, f, move });
  }

  // ---------------------------------------------------------------- render (every spring frame)
  function render(v) {
    const { D, slots } = V;
    const n = c01(v.neo);
    const ns = smooth(seg(n, 0.3, 0.8));   // a bound brake signals only while the TCR does
    let engaged = 0, braking = 0;
    for (const sl of slots) {
      const ua = stag(v.capA, sl.k), ub = stag(v.capB, sl.k);
      const dxA = sl.sd * D * slideOf(v.capA, sl.k), dxB = sl.sd * D * slideOf(v.capB, sl.k);
      // the drug comes in, the partner gives way and pales, and the contact breaks half way
      shift(sl.pdl1W, dxA); op(sl.pdl1W, 1 - 0.58 * seg(ua, 0.15, 0.7));
      shift(sl.pd1W, dxB); op(sl.pd1W, 1 - 0.58 * seg(ub, 0.15, 0.7));
      const ta = seg(ua, 0, 0.75), tb = seg(ub, 0, 0.75);
      // each antibody drifts in along the cleft from its outer side
      shift(sl.abAW, -sl.sd * D * (1 - ta), 0.4 * D * (1 - ta)); op(sl.abAW, ta);
      shift(sl.abBW, -sl.sd * D * (1 - tb), -0.4 * D * (1 - tb)); op(sl.abBW, tb);
      const e = (1 - seg(ua, 0.25, 0.5)) * (1 - seg(ub, 0.25, 0.5));
      op(sl.bond, e);
      shift(sl.chipW, dxB);
      op(sl.on, e * ns); op(sl.silent, e * (1 - ns)); op(sl.off, 1 - e);
      if (e > 0.5) { engaged++; if (n > 0.5) braking++; }
    }
    op(V.mhcNeoW, n);
    const lift = LIFT * (1 - n);
    if (Math.abs(lift - V.tcrLift) > 0.004) { V.tcr.setLift(lift); V.tcrLift = lift; }
    op(V.fit, seg(n, 0.6, 1));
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
    // granules: travel, deepen, dock; payload crosses
    const k = v.attack;
    V.gran.forEach((q, i) => {
      const u = smooth(seg(k, i * 0.05, 0.7 + i * 0.05));
      const x = F.lerp(q.from[0], q.to[0], u), y = F.lerp(q.from[1], q.to[1], u);
      q.w.setAttribute('transform', `translate(${F.fx(x)},${F.fx(y)})`);
      op(q.deep, seg(k, 0.02, 0.4));
      if (q.dome) { const d = seg(k, 0.78, 0.95); op(q.dome, d); op(q.w, 1 - d); }
    });
    V.payload.forEach(({ pg, j }) => { const tt = seg(k, 0.8 + j * 0.07, 1); op(pg, tt); shift(pg, 0, -14 * (1 - tt)); });
    // labels and their leaders
    for (const l of V.labels) {
      const o = smooth(seg(l.f(v), 0.45, 0.95));   // variants hand over: the old text leaves before the new arrives
      op(l.lb.grp, o);
      if (l.at && l.move && o > 0.01) {
        const [dx, dy] = l.move(v);
        l.lb.retarget([l.at[0] + dx, l.at[1] + dy], { via: l.via || [] });
      }
    }
  }

  // ---------------------------------------------------------------- state changes
  function go(next) {
    Object.assign(state, next);
    setCaption();
    names.hide();
    for (const t of timers) clearTimeout(t);
    timers = [];
    const later = (ms, fn) => { if (ctx.reducedMotion) fn(); else timers.push(setTimeout(fn, ms)); };
    S.to('capA', state.drug === 'pd1' ? 1 : 0);
    S.to('capB', state.drug === 'pdl1' ? 1 : 0);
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
