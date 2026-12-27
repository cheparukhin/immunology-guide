// home-vignette (Focus): the emblem beside each Part's header on the home page. One module, drawn three
// times (fig-data `variant`), each a chapter opener in miniature (FIGURE-AUDIT §6, thumb tier): the warm
// ground, bare, the kit's own cells cut by the disc's edge where they are large, no text, no sign, and nothing
// that moves. Decorative (aria-hidden): the Part's header says what it shows. At 112 px an emblem holds one
// relation a reader could point at and three things at most. The relation is the subject: what meets is drawn
// large, in full colour, the receptor's cup more than half as wide as its T cell, the foreign peptide in it a
// vermilion knob, the body's own a pale lid lying flat, a cancer cell's that lid with one vermilion bead on it. The
// cells that hold it are a step quieter (HUSH). The three share one size of pin.
//   defenders  Part I, recognition. A mature dendritic cell, its processes run off the plate, holds a foreign
//              peptide up to a T cell, whose one receptor has closed on it: a resting one, not armed yet, so it
//              carries no granules (they are Part III's).
//   enemy      Part II, a near-self cell out of control. A cancer cell bulges out of the tissue it belongs to,
//              between two body cells, its nucleus swollen, a daughter heaped on its shoulder. Self still
//              stands on it beside the one peptide that is not.
//   tide       Part III, the brake released: step 3 of the big-idea figure above, the same contact seen the same
//              way. A killer T cell sits on the cancer cell's mutated peptide, its granules at the contact; a drug
//              antibody holds its PD-1; the cancer cell is dying, shrunken from its neighbours, its nucleus in pieces.
import * as F from '../focus/index.js';

const { focusHero, HERO } = F;

// ------------------------------------------------------------------ the shared measures
const PIN = 0.1;                         // a peptide pin's size, su
const HUSH = 0.74;                       // the emphasis of the cells beside what meets on them
/** the receptor that closes on a peptide of size r, as in home-big-idea.js */
const tcr = (r) => ({ pin: 'tcr', cup: 1.2 * r, len: 1.5 * r });
/** how a kit cell of radius r px is drawn here: with an opener's chromatin, its contour in one weight */
const look = (r) => ({ r, level: 'M', lw: HERO.line(r * 1.5) });

export default async function mount(fig, ctx) {
  const key = VARIANTS[ctx.data?.variant] ? ctx.data.variant : 'defenders', v = VARIANTS[key];
  // The page mounts this figure three times under one id. ctx.uid() looks for a clash among element
  // ids, but the kit stamps its id base as data-fk-ids, so all three roots would get the same base and
  // their clip paths the same ids (each instance then clipped by the first one's shapes). Local
  // fallback (request to the runtime's owner): give each root a base of its own.
  const own = (base) => { let out = `${base}-${key}`; for (let j = 2; document.querySelector(`[data-fk-ids="${out}"]`); j++) out = `${base}-${key}-${j}`; return out; };
  const hctx = Object.create(ctx, { uid: { value: (kind) => (kind === 'fk' ? own(ctx.uid(kind)) : ctx.uid(kind)) } });
  await focusHero(hctx, { seed: 3, ground: 'warm', compose: v });
  return {};
}
/** a T cell (`t`: its state) held to a drawn cell along `ang`, one receptor closed on its peptide `off` px along the contact (kind: a foreign peptide, 'neo', or a cancer cell's mutated one, 'mut'; stalk: its pin's, in its size) */
const onTarget = (p, b, { ang, r, pin, kind = 'neo', off = 0, stalk = 0.42, seed = 5, t }) => F.dock(p, { a: { draw: F.killerT, seed, emph: HUSH, ...t, ...look(r) }, b, ang, press: 0.14, pairs: [{ a: { ...tcr(pin), emph: 'subject' }, b: { pin: kind, r: pin, len: stalk * pin, emph: 'subject' }, off }] });
/** a peptide on a cell at deg, the cell's own or (mut) a mutated one */
const shown = (p, cell, deg, r, mut = false) => { const [x, y, n] = cell.edge(deg, 0); return (mut ? F.mutPin : F.mhcPin)(p, { x, y, ang: n, r, len: 0.6 * r }); };

// ------------------------------------------------------------------ I · the defenders
const I = { dc: { at: [-0.38, 0.36], r: 0.38, seed: 1, arms: 5 }, ang: -42, t: { r: 0.27 } };
function defenders(h) {
  const { S } = h, r = S(PIN);
  const dc = F.dendritic(h.back, { x: h.cx + S(I.dc.at[0]), y: h.cy + S(I.dc.at[1]), seed: I.dc.seed, arms: I.dc.arms, emph: HUSH, ...look(S(I.dc.r)) });
  onTarget(h.main, dc, { ang: I.ang, r: S(I.t.r), pin: r, stalk: 0.8, t: { state: 'resting', granules: false } });
}

// ------------------------------------------------------------------ II · the enemy within
const II = {
  c: { at: [0.04, 0.24], r: 0.4, seed: 3 },
  bud: { at: [-0.27, -0.22], r: 0.22, seed: 6 },                         // its daughter, heaped on its shoulder
  body: [[-0.74, 0.45, 0.44, 8, 0.31], [0.82, 0.5, 0.44, 14, -0.42]],     // the two body cells: [u, v, r, seed, its nucleus toward the middle]
  hot: -72, self: -29,
};
function enemy(h) {
  const { S } = h, r = S(PIN), at = ([u, v]) => ({ x: h.cx + S(u), y: h.cy + S(v) }), pins = F.g(h.main);
  const T = HERO.tone('healthy'), c = F.cancerCell(h.main, { ...at(II.c.at), emph: HUSH, seed: II.c.seed, ...look(S(II.c.r)), nucleus: { k: 1.12 } });
  for (const [u, v, k, seed, du] of II.body) {
    const q = F.healthyCell(h.back, { ...at([u, v]), emph: HUSH, seed, on: c, gap: 1.4, ...look(S(k)), nucleus: { at: [du, -0.04] } });
    q.body.recolor({ lit: F.mix(T.lit, T.sh, 0.8), sh: F.mix(T.sh, T.line, 0.16) });
  }
  F.cancerCell(h.main, { ...at(II.bud.at), emph: HUSH, seed: II.bud.seed, on: c, gap: 1.2, ...look(S(II.bud.r)), nucleus: { k: 1.1 } });
  shown(pins, c, II.hot, r, true);
  shown(pins, c, II.self, r);
}

// ------------------------------------------------------------------ III · turning the tide
const III = {
  c: { at: [-0.02, 0.52], r: 0.4, seed: 5, blebs: [[-28, 0.24], [14, 0.16], [52, 0.26], [100, 0.17], [150, 0.27], [196, 0.18], [222, 0.12]], fragments: [[-0.24, -0.1, 0.27], [0.27, -0.27, 0.13], [0.34, 0.14, 0.18], [-0.04, 0.34, 0.11]], bodies: [] },
  t: { r: 0.28 },
  y: { deg: 34, size: 0.125 },             // the drug on the T cell: where, and its size (su)
};
function tide(h) {
  const { S } = h, r = S(PIN), C = III.c, rt = S(III.t.r);
  const dying = F.dyingCell(h.back, { x: h.cx + S(C.at[0]), y: h.cy + S(C.at[1]), entity: 'cancer', emph: HUSH, seed: C.seed, rot: 60, shrink: 0.84, blebs: C.blebs, fragments: C.fragments, bodies: C.bodies, ...look(S(C.r)) });
  const D = onTarget(h.main, dying, { ang: -90, r: rt, pin: r, kind: 'mut', stalk: 0.15, off: -0.38 * rt, t: { state: 'activated', granules: true } }), t = D.a;
  const [x, y, n] = t.edge(III.y.deg, 0), pd = F.pd1Pin(t.pins, { x, y, ang: n, len: 0.8 * r, r: 0.66 * r });
  F.yPin(h.front, { x, y, ang: n, tip: pd.tip, size: S(III.y.size), lobed: true });
}

const VARIANTS = { defenders, enemy, tide };
