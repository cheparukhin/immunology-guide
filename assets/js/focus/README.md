# Focus kit

One kit for the three Focus figures (`ch07-tme`, `ch05-thymus`, `ch08-blockade`). It unifies round 5's `glyphs.js`, `svg.js` and `motion.js` (`round5/f-focus/js/`) with the shapes the three from-scratch prototypes drew separately (`round6/proto-scratch/*/js/`), on the whole-guide palette (`round6/palette-test/`). SVG, plus a canvas for crowds (`sprites.js`, which paints the kit's own SVG glyphs into bitmaps); no dependencies. The dev page `_focus-kit.html` (repo root; scripts in `dev/`) demonstrates every feature below on a live stage and draws every glyph and readout.

```js
// assets/js/figures/<id>.js
import * as F from '../focus/index.js';

export default async function mount(fig, ctx) {
  const st = await F.focusStage(ctx, {
    layouts: { desktop: { w: 1152, h: 720 }, tablet: { w: 600, h: 640 }, compact: { w: 328, h: 900 } },
    draw(root, L) { /* L.name: 'desktop' | 'tablet' | 'compact'; draw the whole scene into root */ },
  });
  return {};
}
```

## Conventions

- **1 user unit = 1 CSS px, at the narrowest stage a layout serves.** A wide figure's stage is 1152 px from a 1280 px viewport up, 715 at a 768 tablet, 358 at a 390 phone and 328 at a 360 phone (a figure with a side info card is narrower: measure it). So design `desktop` 1152 wide, `tablet` 600 wide and `compact` 328 wide. Then the default pick never draws a layout below scale 1, so the type classes are the smallest rendered sizes, all 12 px or more (a compact layout drawn wider than 328 shrinks on a 360 phone). The site's `.t-*` classes scale with `--u`; don't use them inside a Focus stage.
- **Which layout, and how it fits** (`pickLayout`, the default `pick`):
  - compact (or the narrowest layout) when the site's frame says compact (stage < 600 px);
  - otherwise the widest other layout whose design width (or its `from`) the stage reaches;
  - otherwise compact. So a figure with no tablet layout shows compact on tablets rather than a shrunken desktop.

  The picked layout grows with its stage up to `max` (default `FIT.max` = 1.5), then stays at that scale, centred on the plate. The kit sets the stage's aspect to the fitted shape on every layout or width change. Fills that should reach the plate's edges (cytoplasm washes, membranes) draw from `L.x0` to `L.x1`, which cover the widest plate the layout can be centred on. With `setAspect: false` the module owns the aspect, the viewBox stays the design box, and nothing is centred.
- **Write `layouts` as a literal** of `{ w: N, h: N }` entries, which may also carry numeric `from` and `max` (`const LAYOUTS = { … }` or `layouts: { … }`): the site build reads it to reserve the stage's shape before mount: `desktop` (by name; else the first entry that isn't `compact`) on wide stages, `tablet` on stages 600–1151 px wide, `compact` on narrow ones. `tools/measure-figures.mjs` then records the exact mounted shapes. A computed entry (`w: W * 2`) makes the build fall back to 16:10. Above `w × max` a layout's shape widens with its stage (it stops scaling, so its height stays `h × max`); the tablet reserve is capped there, so it holds across the whole band (a `max` set after the literal is not seen: the build assumes `FIT.max`).
- **Colour is inline.** Drawing functions take a role name (`'ink'`, `'hot'`, ...), a `tone()` object or any `{ lit, sh, line }`. Text colour is set as an inline `style` fill, because the site's `.fig svg text { fill }` would beat a `fill` attribute. CSS (`assets/css/figures.css`) supplies only the plate, the frame and the type classes.
- **Value rule.** Cells and pathogens take `emph: 'subject' | 'context' | 'faint'` and draw it in their tone. Molecules take `emph` too, as opacity (`EMPH`: 1, 0.5, 0.26), or an explicit `opacity`. In each state the subject is deep and saturated and the context is pale. Cells are told apart by silhouette and nucleus, never by colour alone (`_focus-roster.html` shows each one).
- **Light** comes from the upper left on every solid (`LIGHT`). Facet depth is 8.5 % of the smaller dimension, clamped to 1.4–8 px. Nothing in the kit uses gradients, blur, glow, filters or noise.
- **Ids.** `focusStage` stamps its root `data-fk-ids="<figure-id>-fk-1"`. Every clip path drawn under that root takes a stable, page-unique id from it. Draw into the root, or into groups already attached to it.
- **Fonts.** `focusStage` waits for Jost before the first draw, so labels are measured in the right face.

## API

### Stage and tokens
| Call | What |
|---|---|
| `await focusStage(ctx, { layouts, draw, onLayout?, pick?, setAspect = true, svg?, names? })` | Creates the root `<svg class="fk-svg">`, picks and fits a layout (Conventions), and calls `draw(root, L, st)` with `L = { name, w, h, x0, x1, scale }`. Redraws (cleared root, same ids) when the layout changes, then calls `onLayout(L)`; a width change within one layout only refits it. Layouts: `{ w, h, from?, max? }`. `pick({ width, compact, layouts })` overrides the choice. `svg: { interactive: true, label }` for a stage with keyboard-reachable hit targets (the default root is `aria-hidden`). `names`: a `namer()`, mounted on the root, cleared before each draw and synced after (it makes the root interactive). Returns `{ root, layout, view, redraw(), audit() }`; `view` is the visible box and current scale `{ x0, x1, w, h, s, name }`. |
| `pickLayout(layouts, { width, compact })`, `FIT` | The default pick, and the fitting defaults (`max` 1.5). |
| `INK` | Stock and shared inks: `paper` (loupe interiors, the cleft), `plate`, `frame`, `type`, `type2`, `type3`, `lead`, `cond` (condensed nucleus), `coil`. |
| `PALETTE`, `ramp(keyOrHex)` | Whole-guide anchors (all of `palette.json`, including `mastGranule`, `b7`, `danger`, `payload`, `linker`, `mouse`), and their `{ wash, body, mid, rim }` (palette-test's `ramp()`). Aliases: `helper`, `regulatory`, `b`/`plasma`, `splinter` (the payload umber). |
| `ROLE` | Molecular roles `{ lit, sh, line, text }`. `ink` (TCR β, PD-1), `tint` (TCR α), `rcpt` (CD3, co-receptors as context), `corec` (a co-receptor that is the subject), `self` (MHC), `pep` (self peptide), `hot` (neoantigen, insulin), `gold` (CDR loops), `pay` (granules, perforin, granzymes), `pdl1` (light carmine), `brake` (inhibitory signal), `go` (activating signal), `plum` (other cancer-cell molecules), `drug`/`drugL` (drug IgG heavy and light chains, ink outline), `ab`/`abL` (natural antibody), `cond`, `paper`, `none` (no binding: neglect). From palette anchors: `cd28` (viridian), `b7` (pale mint), `antigen` (lavender), `alarm` (danger signals and stress ligands: pale gold), `warhead` (an ADC's payload), `linker` (ADC linkers, CAR hinges), `virus` (vermilion), `granM` (mast-cell granules), `cd79` (Igα/Igβ). `dev/palcheck.js` scores the roles that share scenes. |
| `tone(entity, emph)` | `{ lit, sh, line, nuc, nucSh, text, wash }` for a cell: `cd8`, `cd4`, `treg`, `thymocyte`, `bCell`, `nk`, `cancer`, `healthy` (or `self`), `tam`, `macrophage`, `mdsc`, `dc`, `neutrophil`, `mast`, `fibroblast`, `endothelium`, `rbc`, `platelet`, `bacteria`, `virus` or any palette key. `text` is at least 4.6:1 on the plate. `wash` is the cytoplasm for molecular bands. |
| `membraneTone(entity, emph)` | `{ head, core, tail }` for `membrane()`. |
| `TYPE` | Sizes: name 15, gloss 13, caps 12, head 17, readout 40, domain 12; the name-to-gloss step 17 and the gloss line step 16. |
| `mix`, `contrast`, `textOn(hex, bg, 4.6)` | Colour helpers (`textOn` darkens a colour until it is legible). |
| `EMPH`, `emphOpacity(emph, opacity)` | The value rule as opacity, for molecules and marks. |

### Grammar (`glyphs.js`)
| Call | What |
|---|---|
| `solid(p, d, role, { size, e, line, lw, rot, evenodd })` | Any closed shape as a shade body with its lit face moved toward the light and clipped inside it. `line: true` draws the role's contour. `rot`: the rotation of the frame it sits in. Returns `{ grp, set(d), recolor(role) }`. |
| `dot(p, x, y, r, role)` | A cheap faceted disc (no clip path), for many dots. |
| `igDomain(p, { cx, cy, w, h, role, label, rot, turn })` | Ig domain, 2.5 × 4.1 nm, corners 40 % of its width. `rot` turns it in place; `turn` corrects light and label for a rotated parent. |
| `loopPath`, `loopHead`, `loop(p, d, sw, chain)` | CDR loop: an omega cased in its chain's colour with an ochre core. |
| `helix(p, x0, x1, y, d, { role, outline })` | Rod with coil stripes. |
| `membrane(p, x0, x1, y, th, membraneTone(...))` | Bilayer at molecular scale. |
| `arcMembrane(p, cx, cy, rad, a0, a1, th, membraneTone(...))` | The same bilayer bent round an arc (centre, centre-line radius, screen degrees a0 to a1): a cell's edge curving away from a contact, so a drug's Fc has room beyond it. |
| `cellBody(p, d, tone, { lw })` | A cell's body and membrane at cell scale: a cased line when `lw` ≥ 3. |
| `contact(p, x, y, r)` · `chain(p, x1, y1, x2, y2, color, w)` | Open contact circle (open = contact); a chain segment. |

### Molecules (`molecules.js`)
Common options: `{ x, y, s = 10, dir, th, tm = true, labels = 'auto', emph, opacity }`. `(x, y)` is the foot, where the molecule leaves its membrane's outer face. `s` is px per nm. `dir` is `+1` for a molecule growing down from the cell above and `-1` for one growing up from the cell below. Place the two membranes' outer faces **`SYN.gap * s`** apart (18 nm; membrane `SYN.th` = 2.2 nm): `synapseBands(s)` gives that synapse centred on y = 0 (a loupe's local units) as `{ th, yT, yB, yTf, yBf, yChip }`: the two membranes' centre lines (for `membrane()`), their outer faces (the feet: `dir: 1` from `yTf`, `-1` from `yBf`) and the signal-chip row inside the T cell. Then the TCR's loops reach the peptide, PD-1 meets PD-L1, CD8 reaches α3 and CD4 reaches β2. Domain names appear when a domain is at least 30 px wide. Each call returns `{ grp, at }`, where `at` holds named points for leaders.

| Call | Architecture | `at` |
|---|---|---|
| `tcr({ cd3 = true, lift = 0 })` | α (tint) and β (ink), each C + V, three CDR loops per chain. CD3: εγ and δε beside it, ζζ inside. `lift` (nm) shortens its reach, for a loose fit. Also returns `outer` (both chains' domains and loops, the part outside the cell) and `setLift(nm)`, which moves `outer` and stretches the stalks without a redraw, so the fit can be tweened; `at` follows the current lift. | `foot, alpha, beta, ca, cb, loops[6], tip, contacts[2], cd3, cd3R` |
| `mhc1({ peptide: 'self' \| 'neo' \| 'foreign' \| 'none', up })` | α3 (anchored), β2m beside it, the α1–α2 floor, the far helix, the peptide and the near helix. `neo` raises one residue toward the receptor. `none` only inside the ER. | `foot, a3, a3Side, b2m, floor, groove, peptide[], top, contacts[2]` |
| `mhc2({ peptide })` | α2 and β2 (both anchored), and an open groove whose longer peptide hangs out at both ends. | `a2, b2, b2Side, groove, peptide[], top` |
| `cd8({ beside: mhc1, role })` | αβ: two long stalks with IgV heads at α3's height; `beside` stands it against α3. | `head, headSide, stalk` |
| `cd4({ beside: mhc2 \| to: [x, y], role })` | D4 to D1 in a straight rod, D1 against β2. | `d[4]` (D1 first), `d1, mid` |
| `pd1()` · `pdl1()` | PD-1: one IgV on a long stalk. PD-L1: IgC by the membrane, IgV on top (light carmine). | `igv, side, face, contacts[2]` · `igc, igv, side, face, contacts[2]` |
| `b7()` | CD80 / CD86 on the antigen-presenting cell: IgC and IgV, PD-L1's architecture, in pale mint. | `igc, igv, side, face, contacts[2]` |
| `cd28()` · `ctla4()` | Each a disulfide-linked pair of single IgV domains on splayed stalks; their faces meet B7. CD28 in viridian (the go co-receptor), CTLA-4 in the T cell's ink (a brake). Put the `+` or `−` chip at `at.tail`. | `igv, igv2, face, tail, contacts[2]` |
| `igg({ at \| tip, fab1, fab2, fc, variant: 'drug' \| 'antibody', k = 0.6 })` | Two Fab arms (VH-CH1 beside VL-CL, the light chain outside) and the Fc (CH2-CH3 ×2), joined at the hinge. Angles are compass degrees. `tip` puts Fab 1's end on a point, such as `pd1.at.face`. | `hinge, tip1, tip2, fcEnd, fab1, fab2, fc` |
| `iggMirror({ fab1, fab2, fc }, axis = 'gap')` | The angles of an `igg` reflected across the cleft (`a → 180 − a`) or left to right (`'side'`, `a → −a`): `igg({ tip: pdl1.at.face, ...iggMirror(A) })` mirrors `igg({ tip: pd1.at.face, ...A })`. | — |
| `adc({ dar = 4, ...igg })` | A drug IgG carrying `dar` warheads (umber hexagons) on grey linkers. | `igg`'s, `payloads[]` |
| `bcr({ k = 0.8, arms = 34 })` | A natural antibody anchored by its heavy chains' tails, arms out, with Igα / Igβ (single domains, deep ochre) beside it. | `igg`'s, `foot, iga, igb` |
| `car({ costim: '41bb' \| 'cd28' \| null })` | scFv (VH beside VL under an arching linker; drug sand, ink outline) on a grey hinge; inside the cell a co-stimulatory domain (4-1BB hexagon or CD28 block, viridian) and CD3ζ with three ITAMs. | `foot, scfv, tip, side, costim, cd3z` |
| `antigen({ shape: 'circle' \| 'diamond' \| 'square' \| 'triangle' })` | A surface target on a stalk; the head's shape is its identity (HER2 diamond, a generic target circle). | `foot, head, face` |
| `engager(p, { top, bot, s })` | A T-cell engager: two scFvs in tandem (VH beside VL, drug sand, ink outline) on a short grey linker, floating in the cleft: the upper face meets CD3ε at `top` (near a `tcr()`'s `at.cd3R`), the lower one the target at `bot` (an `antigen()`'s `at.face`). No foot. `engagerBridge` is the same molecule at cell scale. | `upper, lower, mid` |
| `proteasome(p, { x, y, s = 4, ang, caps })` | Side view: four stacked rings (α outer, β inner with the cutting sites) capped by the regulatory particles. Centred. | `centre, mouth, exit` |
| `receptor({ profile })` · `ligand({ profile, fit })` | The shape-fit teaching pair: an ink receptor with a socket (`notch`, `round`, `triangle`, `step`) and a vermilion ligand whose plug matches; `fit: 0` holds it lifted. | `foot, socket, head` · `ligand` |
| `peptide(p, { x0, x1, y, r, n, kind, up, dir })` | Bead string, for use outside an MHC. | `beads, top` |

### Cells (`cells.js`)
Each call returns `{ grp, x, y, r, edge(deg, out) → [x, y, normalDeg], at }`; cells that draw pins also return them as one group, `pins`, so a figure can fade them. `edge` places pins, contacts and leaders on the outline; angles are screen degrees (0 east, 90 south). Defaults: `context` for `regT`, `macrophage`, `tam`, `mdsc`, `dendritic`, `fibroblast` and `vessel`, `subject` for the rest. An apoptotic cell recedes one step below the emphasis asked for.

| Call | Sign |
|---|---|
| `tCell({ kind: 'cd8' \| 'cd4' \| 'treg', state, granules = 'auto', foxp3 = 'auto', pd1 = 8, car, polarity, ang })` | Lymphocyte, nearly all nucleus. `state`: `resting`; `naive` (the nucleus fills it); `activated` (a blast crawling toward `polarity`, nucleus behind, granules massed in front); `memory` (a hairline ring outside the membrane, the guide's memory sign); `exhausted` (drained of colour, PD-1 pins all round, no granules); `dividing` (pinched in two along `ang`, default −30°, a nucleus in each half: the dividing cancer cell's grammar in the T cell's tone; 2.2 r long and about 1.05 r wide, so pass a larger `r` than the cells around it; `at.halves` holds both daughters, `{ x, y, r, nuc, nr }` (centre, half-width, nucleus centre and radius), first the one toward `ang` + 180°, for marks or granules on either). Killer T cells from r = 20 carry lytic granules (payload green), the cue that tells them from helpers; regulatory T cells from r = 14 carry FOXP3 as dark marks on the chromatin. `car` adds CAR pins. |
| `killerT()` · `helperT()` · `regT()` · `carT()` | `tCell` as a killer (Prussian blue), helper (cerulean), regulatory (slate violet) or CAR T cell. |
| `bCell({ state: 'resting' \| 'memory' \| 'activated', bcr = 'auto' })` | Ochre lymphocyte whose receptors are antibodies (BCR pins: Ys, arms out). `memory`: the hairline ring. |
| `plasmaCell({ ang, secreting })` | An oval with the nucleus pushed to one end, clock-face chromatin, a pale Golgi zone and stacked rough ER; antibodies leaving it. |
| `nkCell()` | Larger granular lymphocyte in orange ochre: an indented nucleus and big payload-green granules. |
| `thymocyte({ lineage: 'dp' \| 'cd4' \| 'cd8', state: 'alive' \| 'dying', pins: [deg] \| true })` | Developing T cell. `dp` uses the immune wash with an ink membrane. `dying` gives a condensed nucleus. `pins` adds receptor pins with ochre cups (returned as `pins`). |
| `cancerCell({ seed, state: 'alive' \| 'apoptotic' \| 'dividing', mhc, neo = true })` | Irregular plum cell with a large nucleus. Apoptotic: shrunken, with a broken-up condensed nucleus and blebs. Dividing: pinched in two, a nucleus in each half. `mhc`: MHC I pins, every third a neoantigen; a cell hiding from T cells has none. |
| `healthyCell({ sides, state: 'healthy' \| 'infected' \| 'stressed' \| 'apoptotic', mhc })` | A sand body cell: rounded polygon, round central nucleus with a nucleolus, MHC I pins with self peptides. Infected: vermilion virions inside and viral peptides on most pins. Stressed: stress-ligand pins among the MHC. Apoptotic: as the cancer cell's. |
| `macrophage({ kind: 'm1' \| 'tam', engulfed })` · `tam()` | Kidney nucleus and vacuoles. The fighting macrophage is ruffled all round; the tumour-associated one is smoother, drawn out and has more vacuoles. `engulfed` puts a dead cell inside, as an apoptotic body in a phagosome (a pale vacuole ringed in the macrophage's line): `true` draws a large one and pushes the nucleus aside; `{ deg, size = 0.14, entity = 'healthy', seed }` draws a small one (radius `size` × r) at half the radius along `deg`, beside the usual nucleus. Returns it as `engulfed` (its group, to fade in) and its centre as `at.engulfed`. |
| `apoptoticBody({ r, entity, chromatin = 1, virion, lw = 1.6 })` | A fragment of a cell that died by apoptosis: a membrane-wrapped blob in the dead cell's tone holding condensed chromatin (0–2 pieces) and, with `virion`, a finished virion. |
| `dendritic({ arms, state: 'mature' \| 'immature', pins })` | A star of processes (English green): long and thin when mature, short and thick with vacuoles when immature. `pins` (mature): MHC II with foreign peptide and B7. |
| `neutrophil({ lobes = 3, state: 'resting' \| 'crawling', polarity })` · `mastCell({ release })` | Pale rose, a nucleus of three to five lobes joined by strands, fine granules; crawling: drawn out, a ruffled front and a knob behind. Rose lilac packed with indigo granules round a round nucleus. |
| `mdsc()` · `fibroblast({ len, w, ang })` | Horseshoe nucleus (olive). A spindle; `subject` for a barrier-building fibroblast. |
| `redBloodCell({ view: 'face' \| 'side' })` · `platelet({ state })` | Oxide-red disc with no nucleus, paler centre (face) or biconcave profile (side). A small grey fragment with granules; `activated` is spiky. |
| `corticalEpi({ reach, arms, ang, pins })` | Branched epithelial cell with MHC pins; its processes hold thymocytes (`at.tips`). |
| `medullaryEpi({ rx, ry, aire, aireR = 5.2, pins: [{ deg, role }] })` | Oval epithelial cell; AIRE as dark marks on the chromatin (`at.aire`), organ peptides on pins (`at.pins`). Returns the AIRE marks as `aire`, the pins as `pins` and each pin as `pinList[i]`, so AIRE can be switched off by fading them. |
| `vessel({ rx, ry, wall, rbc })` | Cross-section: a wall of flattened endothelial cells and a lumen with red blood cells, each disc in two flat zones. |

### Places (`places.js`)
The lymph node at three scales, and vessels along their length. All but the sign are ground (`fk-ground`): names and cells may sit on them.

| Call | What |
|---|---|
| `lymphNode(p, { cx, cy, rx, ry, hilum = 0, emph = 'context', lw = 2, core = [0.82, 0.8], follicles = [], fr = 0.2 })` | The node seen whole, at cell scale: a bean-shaped capsule in the lymph wash, pressed in at the hilum (where lymph leaves; `hilum` is the side it faces, screen degrees, 0 right), over a paler core, the T-cell zone (`core`: its size as fractions of `rx`, `ry`; `null` for none). `follicles` (degrees) adds B-cell follicles, pale ochre discs of radius `fr` × the smaller radius just under the capsule. `subject` deepens the capsule line, `faint` pales the wash. Returns `{ grp, inside(x, y, m), rim(deg), hilum: [x, y], follicles: [{ x, y, r }] }`; `inside` tests that a point is `m` px within the capsule (to place a crowd), `rim` gives a point on the capsule. |
| `lymphNodeInterior(p, { x, y, w, h, rx, seed = 3 })` | Inside the node, as the ground of a scene set there: a rounded box of lymph wash with a fine reticular network. Returns `{ grp }`. |
| `lymphNodeIcon(p, { x, y, rx = 30, ry = 21, on = true, hilum, dc = true, cells = 0 })` | The node as a place sign (a route map, a key, a cycle): the capsule's bean, small, holding a resident dendritic cell (`dc`) or up to 3 T-cell dots (`cells`). `on: false` pales it while another place is the subject. A mark, not ground. Returns `{ grp, rim(deg), hilum }`. |
| `vesselAlong(p, { c, w, kind: 'lymph' \| 'blood', emph = 'context', valves = [], blind = false, rbc = [], seed })` | A vessel seen along its length (`vessel()` is the cross-section), `w` px wide on a curve `c = spline(points)` (svg.js: a Catmull-Rom curve sampled by arc length, `{ pts, at(t) → [x, y, deg], len }`). `lymph`: a pale lymph lumen between walls of flat endothelial cells, valve leaflets pointing downstream at `valves` (t, 0..1 along `c`), a blind, rounded start in the tissue (`blind`). `blood`: a venule's thicker wall and red blood cells in profile at `rbc` (t). The lumen is ground. Returns `{ grp, at(t) }`, for cells travelling in it. |

### Pathogens (`pathogens.js`) and compartments (`organelles.js`)
Same return as cells. `bacterium({ len, w, ang, shape: 'rod' \| 'coccus', flagella })`: yellow green, a cased wall, the nucleoid as a dark loop, a whip-like flagellum. `virus({ r, spikes })`: vermilion, an icosahedral capsid seen as a hexagon inside a spiked envelope. `splinter({ len, w, ang })`: a tapered shard with its grain. `endosome({ r, cargo, tagged, host })`: a membrane bubble of swallowed pieces, `tagged` of them vermilion tumour protein. `lysosome({ r, host })`. `er({ w, h, sacs, host })`: stacked sacs of rough ER with ribosomes on their faces. `host` is the cell's entity (its tone).

### Marks (`marks.js`)
Pins put the molecular fit on a cell outline: `{ x, y, ang }` with `ang` from `edge()`; each returns `{ grp, tip, head? }`.
- `mhcPin({ role: 'pep' | 'hot' })`: a stalk and its peptide bead. `tcrPin`: an ink stalk with an ochre cup. `pd1Pin`: an ink square head.
- `pdl1Pin` and `b7Pin`: a short stalk and two stacked domains (IgC, IgV), carmine or mint. A stack, never a bead, so they never read as MHC pins.
- `stressPin`: a flat, empty pale-gold platform (MICA, for NK cells). `bcrPin`: a Y anchored by its stem, arms out. `carPin`: an scFv (two sand blocks) on a grey hinge. `antigenPin({ shape })`: a lavender head whose shape is its identity.
- `shapeD(shape, x, y, r, ang = -90)`: the path of a head shape, its point facing `ang`: `circle`, `square`, `diamond`, `triangle`, `star` (five points) or `pentagon`. The six are also the clone keys (rule 13: a receptor and the peptide it fits share one shape; draw a key with `solid(p, shapeD(...), 'gold')`).
- `yPin({ variant: 'drug' | 'antibody' })`: an antibody bound by its arms, the Fc pointing out.
- `engagerBridge({ x1, y1, x2, y2, h = 7 })`: a T-cell engager at cell scale, two scFv blocks on a grey linker from the T cell's membrane `(x1, y1)` to the target's `(x2, y2)` (no MHC between them).

Exhaustion (chapter 5's vocabulary; `ch05-exhaustion` keys them, `ch08-two-brakes` reuses them): `toxMark({ x, y, r })`, TOX, three paper squares on the chromatin of every exhausted-family cell; `tcf1Mark({ x, y, r })`, TCF1, a paper diamond on the chromatin of the stem-like reserve; for both, `(x, y)` is the nucleus (`at.nucleus`, or a dividing cell's `at.halves[i].nuc`) and `r` the cell's radius (a daughter's half-width). `lockMark({ x, y, k = 5.5 })`, the padlock "terminal (TCF1 lost)", sits just outside the membrane (`edge(deg, k + 3)`, in a gap between PD-1 pins), `k` about 0.27 of the cell's radius. Each returns its group.

Verdicts: `verdictMark({ x, y, kind: 'yes' | 'partial' | 'no', s = 10, color, w = 1.8 })` draws ✓, ≈ or ✕ as a path, `s` px across (rule 10: never a font glyph), in ink with ✕ in type-3 unless `color` says otherwise (white on a verdict disc). Returns the path.

Signals: `chip({ sign, state, color })`, `state` `'on'` (a filled ± disc), `'silent'` (a hollow ring with its sign in the signal's colour: a brake engaged but sending nothing) or `'off'` (an empty dashed ring: no signal, blocked; no other kit mark is a dashed ring); `on: true | false` still works. `sign: 0` is unsigned, a molecule engaged but sending neither (CTLA-4 holding B7): the same ring with no sign, in `color` (default the T cell's ink). `recognition(p, { x, y, r, line, lw, chip, chipR, ang })`: the recognition ring (FIGURE-AUDIT §4 rule 5), a hairline ring in the recognizing cell's line colour (`line`: its entity, default `'cd8'`, or a colour) round a TCR–MHC or CAR–antigen contact, with the "+" chip beside it at `ang` (default −45°, upper right; `chip: false` leaves it out, for a thumbnail); returns `{ grp, ring, chip, place(ang) }`, and `place` moves the chip round the ring without a redraw. `arrow(p, pts)`.

The killer's payload: `granule({ docked })` (a docked granule is a dome on the membrane opening into the cleft), `perforin`, `granzyme`, `payload` (rods and diamonds crossing the cleft), `pore({ r, n })` (a perforin pore from above).

Messengers and the tumour's surroundings: `cytokine({ from })` (a dot in the sender's colour), `ifng`, `ifn1({ r, ang, from = 'healthy' })` (type I interferon: a rounded rhombus, a four-helix bundle, in its sender's line; not a dot, not a dimer), `tgfb`, `danger` (a pale-gold four-point star), `lactate({ n })` (plum dots), `adenosine` (a dark triangle), `lowOxygen({ pts | x, y, r, compact })` (a regular stipple of fine dots over the region far from the blood supply, or a stippled disc for a key icon; flat, unoutlined, and marked as ground for the audit) and `collagen({ dense })` (wavy fibres).

### Dev pages (`dev/`)
`_focus-roster.html` (repo root) draws every entity above at subject, context and faint emphasis, labelled with its call; `?labels=0` draws the same tiles numbered, for blind naming. It runs the label audit, checks that each glyph stays in its slot, and shows `dev/palcheck.js`: a port of the palette test's `palcheck.py` run on the kit's tokens, with the scenes and roles the roster added (`node -e "import('./assets/js/focus/dev/palcheck.js').then((m) => m.printReport())"`). A new tone passes it before it lands in `tokens.js`.

### Loupe, labels, audit
| Call | What |
|---|---|
| `loupe(p, { cx, cy, r, from: { x, y, r }, k, layout })` | Source ring, two outer tangents, a clipped paper window (ground for the audit), a rim, and a `labels` layer on top. Draw into `inner` in local units: centre (0, 0), rim at `R = r / k`. `k` scales facets and contours too: for molecules keep `k = 1` and draw at a larger `s`. Never put text in `inner` (it would scale): `lp.label({ at: [lx, ly], off, ...label options })` sets a label at a fixed px offset from the mapped point, with a leader to it; `lp.badge([lx, ly], n, { off, fill })` sets a numbered disc. `off` is `[dx, dy]` or one per layout (`{ desktop: [..], compact: [..] }`, read with `layout`). `map(lx, ly)` gives the stage point. |
| `label(p, { x, y, name, gloss, anchor, fill, to, via, from, dot, measure })` | Name (15 px 600, in `tone(...).text`) over glosses (13 px). One leader per target in `to`. Each leader leaves the side of the block that faces its target (`leaderFrom`), or goes through `via`, and ends on a dot. `to` may be a function of the measured box, `(box) => point`. `measure: true` measures and removes the block. Returns `{ grp, id, box, leaders, retarget(to, { via, i }) }`; `retarget` moves leader `i` to a new target and re-attaches its start, e.g. each frame while its target moves. |
| `measureLabel(p, opts)` · `leaderFrom(box, t)` | The box a label would take, drawing nothing; where its leader to `t` would start. |
| `nearestTarget(box, targets, { blockers, from, others = 4 })` · `nearestClear(targets, opts)` | Of several targets `[x, y, r]` (every killer T cell, say), the one nearest the label whose straight leader crosses no blocker `[x, y, r]` and no other target larger than `others`; falls back to the nearest. Returns `{ point, target, clear }` with `point` on the target's rim. `nearestClear` is the same as a `to` for `label()`. |
| `text`, `lines`, `caps`, `note`, `leader`, `badge`, `key`, `wrap` | Text with tspans, multi-line blocks, tracked capitals, the italic note, a bare leader, numbered discs (`fk-badge`), a numbered key with wrapped glosses (phone loupes), and line breaking. |
| `clock(p, { x, y, value })` | An in-stage clock HUD: the clock sign and the value in tabular `fk-name` type, `(x, y)` the sign's left edge on the value's baseline. Returns `{ grp, text, set(value) }` (`set` writes only a change, so a frame loop may call it). Drawn in the stage, so the audit reads it and it never covers a card; `ctx.ui.clock` is an HTML pill over the stage (the namer keeps cards off it). |
| `audit(root?, { min = 12, art = true })` | Measured in the page, at the stage's current width (parts scrolled off-screen count too). Reports `small` (text under 12 px), `overlaps`, `offStage`, `crossings` (leaders of two labels), `throughText` (a leader through another label's text) and `onArt`: text on drawn art (a membrane, a molecule, a cell body, a mark, a readout), tested shape by shape at sample points of the text. Ground does not count: large fills (12 % of the frame's area and 20 % of its smaller side, or a band across 60 % of its width at least 48 units deep; the frame is the loupe for art inside one), the loupe window, and anything with `class="fk-ground"` or `data-fk-ground` (mark region fills that carry their names, such as a cortex). Nor does the text's own label, badge disc or name card. `fk-dom` and `data-fk-ok` text is exempt; `fk-halo` text on art is listed as `haloOnArt`, for review. Text under an open name card is hidden and skipped. `domains` lists domain names. `ok` is true when the six checks are empty. Given an element with no `svg.fk-svg`, it audits that element's svgs. `window.__fk.audit()` runs it from the console; `tools/shot.mjs` runs it on every Focus figure. |

### Readouts (`readouts.js`)
| Call | What |
|---|---|
Each readout is drawn once and then set in place. `set` writes attributes at once and animates nothing: drive it from a spring (`settle`) or a stepper tween.

| Call | What |
|---|---|
| `tally(p, { x, y, groups: [{ n, role }], cols \| rows, cell, gap, shape: 'tile' \| 'dot', order: 'row' \| 'col' })` | One mark per item, groups in sequence (`role: 'empty'` gives an open tile or ring). `band(i)` returns a group's box, for brackets and counts. `set(n)` gives the first group `n` and the second the rest; `set([n0, n1, …])` re-counts every group (the total stays). `set(i, role, { ring })` sets one mark's role (`null` keeps it) and a ring round it (`true`: the hot ring, a colour, or `false`). `mark(i)` returns its parts. |
| `dial(p, { cx, cy, r, w, zones: [{ key, value, role, name, gloss }], needle, active, title, labels: 'arc' \| 'legend' \| false, readout, unit })` | A semicircle whose arcs are `value / sum` of 180°, so 79 · 3 · 18 % are drawn as 79 · 3 · 18 % arcs. Inactive zones recede; `setActive(key \| null)` changes which. Arc labels stack in side columns; the smaller zone moves and gets a leader. `zones[key]` (or `zone(key)`) is `{ arc, label, a0, a1, mid, out, on }`. With a `needle` (0..1 along the scale), `needle.set(t)` turns it; or tween `needle.grp` with `{ rotation: needle.angle(t), svgOrigin: needle.origin }` (one or the other per needle). `needle.tip(t)` is its tip. |
| `bar(p, { x, y, w, h, zones: [{ to, name }], level, threshold: { at, label }, role, title, floor })` | Threshold bar: zones in steps of immune wash, a fill to `level`, a rule at the threshold and a marker under the level. The zone holding the level is named in bold. `floor: 0.06` (or `{ to, name }`) adds an open paper zone from 0 under the first named zone, for "nothing yet". `set(level, { role })` moves the fill and marker, re-bolds the zone and can recolour the fill (e.g. a `mix()` toward the payload near the threshold). `tween(tl, level, at, { duration = DUR.move, ease = EASE.move, role })` does the same on a stepper timeline: attribute tweens, with the bold moving half-way, so seeks and jumps land on it (set it in `reset()`, tween it in the steps). Also `at(level)`, `levelAt` and `level` (both as of the last `set`), `zoneOf(level)`, `zones`. |

### Motion (`motion.js`)
`Spring(x, f, z)` with `.to()`, `.snap()`, `.step(dt)`, `.settled()`. `settle(ctx, { name: Spring }, render)` runs springs on `ctx.loop` only while one moves, then stops. Its `.to(name, target)` follows a drag or a click; under reduced motion it snaps and renders once. `springEase(z)` is a GSAP ease for stepper steps (`ease: F.springEase(0.8)`). It reaches exactly 1 at the tween's end; 0.7 overshoots about 5 %. Also `springStep`, `seg`, `smooth`. Nothing starts on import, and there is no ambient motion.

For timelines: `EASE.move` (`springEase(0.8)`, about 1.5 % overshoot) for positions and turns, `EASE.fade` (`springEase(1)`) for opacity, and `DUR` (`move` 0.9 s, `fade` 0.45, `quick` 0.25). `fade(tl, el, v, at, dur | { dur, ease })` tweens `autoAlpha` to `v`, and decides when it plays: GSAP reads the start value at the tween's first render, so an element already at `v` then holds still. So it is safe in a stepper, whose steps are all built from the reset state (a step still fades out what an earlier step showed), and in a timeline built from what is on screen (kill the previous one first); `el` may be an array or `null`. `move(tl, el, vars, at)` is `tl.to` with the move duration and ease. `setAlpha(el, o)` writes the state `autoAlpha` writes, for spring renders, so `fade()` and the audit read both alike.

### Naming (`name.js`)
`const names = F.namer(ctx, { onChange, chars, order })`, passed to `focusStage({ names })`. Inside `draw()`, register each entity: `names.add(node, { kind, name, gloss, fill, label, at, pad })`. `name` and `gloss` may be functions, read when the card opens (state-dependent text). A mouse hover previews; a tap or click pins (again to unpin); Tab reaches one entity of each `kind` (the first visible one), focus previews and announces it, Enter or Space pins; Escape, a tap elsewhere or leaving clears. The entity gets a ring (a circle, or a rounded box for long shapes) and a paper card with a hairline frame, placed beside it inside the visible plate and off the figure's HTML overlays (the HUD's `ctx.tag` and `ctx.ui.clock` pills, `.fig__layer` labels), with a short leader. `order` sets the Tab order by kind: an array, or a function `() => kinds` read as Tab moves (say, the step's subjects). The kinds listed come first, in that order, then the rest in document (drawing) order, which would otherwise put the ground's context cells first; Tab into the figure lands on the first stop, Shift+Tab on the last, and both leave the figure after the end. `pad` adds an invisible hit area round thin molecules (at least `minHit` 24 px across). The hit pad and the ring fit what is shown inside the entity's node now, with its children where they have moved and without its hidden parts (a named wrapper whose living and dead looks cross-fade, a cell that crawls inside it): `sync()` refits every pad, opening a card refits its ring. An entity that is not shown (display none, visibility hidden, or opacity under 0.05, on it or an ancestor) answers nothing: its hit pad takes `pointer-events: visible`, so it follows visibility, and `show()` refuses it. Registered entities get the class `fk-hit` (the pointer cursor, from `figures.css`). Call `names.sync()` after a state change that shows or hides entities, so the keyboard stops follow; in a stepper, call `names.syncAfter(stepper)` from its `onChange`, which syncs once the stepper's timeline comes to rest on the step (animated, jumped or under reduced motion). `names.pinned` is true while the open card was pinned (a tap, click or Enter), false for a hover or focus preview. `onChange(rec | null)` runs when a card opens, closes, or turns from a preview into a pinned card (or back), e.g. to fade the figure's own labels. While a card is open its layer (`.fk-card`) carries `data-fk-for` (the entity's `data-fk-name`) and, when pinned, `data-fk-pinned`; `tools/shot.mjs` reads them.

The card is drawn in the stage, not in the site popover (`ctx.tooltip`). The popover is page chrome: it takes the page theme (a dark card over a cream plate on a dark page), the page's type, and it sits outside the SVG, so it escapes the plate, misses stage-cropped shots and is not audited. The card keeps the plate the same in both themes, uses the stage's type and units, stays inside the plate and is audited like any label. Its cost is length: a name and one to three short gloss lines. Longer explanations belong in the caption or an info card.

### Canvas sprites (`sprites.js`)
Crowds of 150 cells or more go on a canvas (`docs/PLAN.md` §5), drawn with the kit's own glyphs. `crowd` and the parts below are in `F` (or import them from `../focus/sprites.js`). Each kind is drawn once into a hidden SVG, read back as canvas operations (`Path2D` shapes, fills, strokes, clip paths, group opacity composited as one layer) and painted into one bitmap per kind, variant, direction and emphasis at the stage's density (`devicePixelRatio`, capped at 2), made on first use and remade when the scale changes. A frame is one `drawImage` per cell at a whole device pixel, so a still crowd is as crisp as the SVG. Bitmaps are never rotated, so the light stays upper left: a shape with a direction is pre-drawn in `dirs` directions. Text is not drawn on sprites.

```js
const names = F.namer(ctx);
const cr = F.crowd(ctx, { names, onFrame: step, ground: (p, L) => { /* kit art under the crowd */ }, kinds: {
  cd8: { draw: F.killerT, opts: { r: 9 }, variants: 2, name: 'Killer T cell', gloss: 'Kills infected cells', fill: F.tone('cd8').text },
  act: { draw: F.tCell, opts: { r: 9, kind: 'cd8', state: 'activated' }, dirs: 8, name: 'Activated killer T cell' },
} });
const st = await F.focusStage(ctx, { layouts, names, draw(root, L) { /* SVG art, labels */ cr.layout(root, L, agents); } });
// agents: [{ kind: 'cd8', x, y, e: 1, v: 0, dir: 0, alpha: 1 }] in root units; move them in step(dt), then cr.wake()
```

| Call | What |
|---|---|
| `crowd(ctx, { kinds, names, ground, onFrame, minHit = 24, maxDpr = 2 })` | `kinds`: `{ key: { draw, opts, variants = 1, seeds, dirs = 0, dirKey = 'polarity', emph, name, gloss, fill, label } }`; `draw` is any kit glyph `(parent, opts)`; `emph` limits the looks pre-drawn (default `subject`, `context`, `faint`). `ground(p, L)`: kit art painted under the crowd. `onFrame(dt)`: the figure's step; return `true` while anything moves; `dt === null` means jump to the end state. |
| `layout(root, L, agents)` | Call inside `focusStage`'s `draw()`. The first call puts the canvas under the root SVG, so labels, cards and the few subject cells drawn as SVG stay on top. |
| Agents | The figure's own objects: `kind`, `x`, `y` (root units), `e` (emphasis: 0 faint, 1 context, 2 subject; a fraction cross-fades the two looks, so the value rule can change on a spring), `v` (variant), `dir` (deg, for `dirs`), `alpha`, `hidden`, `scale`. |
| `draw()` · `wake()` · `sleep()` | Draw once; run `onFrame` and draw on `ctx.loop` until `onFrame` returns false (under reduced motion: `onFrame(null)`, then one draw). Nothing is drawn or stepped while the canvas is off-screen or the tab hidden; a wake or draw asked for then happens when it is back. |
| `hit(x, y)` · `at(event)` | The agent whose hit circle (its radius, at least `minHit` px across) holds a root point, nearest first, from the positions of the last draw; a pointer event's root point. |
| Naming | With `names`, crowd cells are named like SVG entities: hover previews, a tap pins (again to unpin), and one keyboard stop per kind (an invisible proxy in the root) whose arrow keys move to the nearest cell of that kind in that direction. The ring and card follow a moving cell. |
| `glyph(draw, opts)` · `raster(gl, S)` · `paintOps(g, ops)` | The parts: a glyph's canvas operations and padded box (plus its `r` and `at`), a bitmap at `S` device px per unit, and painting the operations into any 2D context. |
| `stats` | `frames`, `drawMs`, `stepMs`, `lastDraw`, `skipped`, `glyphs`, `buildMs`, `bitmaps`, `rasterMs`. |

The label audit sees only the SVG: keep labels clear of the crowd by placing it round them (the dev page leaves their box empty). `_focus-sprites.html` (repo root; `dev/sprites-demo.js`) shows 420 lymphocytes in five kinds under three SVG dendritic cells: a drag pushes cells aside and each springs back, the Subject control cross-fades the value rule, and Measure runs a scripted drag and reports frame times. In headless Chromium on the development Mac it holds 60 fps with about 0.75 ms of work per frame at dpr 2 (step 0.5, draw 0.25), and 60 fps with about 3 ms under 4× CPU throttling (`tools/out/phase0/sprites/run.mjs`).

### Heroes (`hero.js`)
A chapter hero is one still picture of the chapter's idea: one subject, deep and saturated, and a little pale context on the cream plate, with no text and no controls (`aria-hidden`). The page's CSS decides its shape and the same module draws all three: the **lens** beside the title on wide pages, the 2:1 **band** under it on narrower ones, and the **thumb**, the 88–124 px disc in the previous chapter's Next card. It is drawn at 1 unit = 1 CSS px and redrawn on every size change, so strokes and facets keep the kit's sizes. Nothing moves on its own. A hero may have one reader gesture: hovering or tapping the plate (or hovering or focusing the Next card) drives springs, and leaving returns to the key picture. The hero calls are in `F` (or import them from `../focus/hero.js`); `ch04-hero.js` is the reference.

| Call | What |
|---|---|
| `await focusHero(ctx, { compose, act, focus, seed })` | `compose(h)` draws the picture into `h.back`, `h.main` and `h.front` (h: the frame below plus `root`, `rng`, `reduced`) and returns what `act` needs. `act: { springs, rest(h), target(p, h, drawn), render(values, h, drawn) }`: `rest` is the key picture (also what reduced motion and leaving give); `target` maps a pointer `p` (`[x, y]` px, or `null` when the reader engages without a point) to spring targets. The springs run on `ctx.loop` (paused off-screen) and snap under reduced motion. Returns `{ root, frame, redraw(), engage(p), rest() }`. |
| `heroFrame(w, h, { focus })` | `{ tier, W, H, cx, cy, R, su, ox, oy, P(u, v), S(u), inside(x, y, m), dist(x, y) }`. `su` is the subject scale (`HERO.su`: the lens radius, 0.72 × the band's height, 1.35 × a thumb's radius); compose in su units with `P` and `S`. `focus` (su units, or `{ lens, band, thumb }`) is the point the frame centres on; the band takes only its x. `dist` is the distance inside the frame edge. |
| `HERO` | `thumb` (200 px: smaller discs are thumbs), `band` (aspect from which a frame is a band), `su`, and `R`: cell radii in su (lymphocyte 0.16, body cell 0.38, cancer cell 0.4, dendritic cell and macrophage 0.46 ...), so every hero has the same scale. |
| `scatter(h, { n, r, keepOut, gap, seed, cut, rim })` | Context cells for the edges: up to `n` discs (radii `r`, su) clear of `keepOut` (`[[u, v, r]]`, su: the subject and its rest pose), allowed to run off the plate by `cut` of their radius, so the context reads as tissue that goes on. |
| `unwrap(from, to)` | The angle equal to `to` nearest `from`, for angle springs. |

Rules: keep the subject and its gesture whole inside the frame in every tier (`dist`); in a thumb, drop detail (fewer context cells, no small signs). Context at `faint` emphasis keeps the subject first. The kit listens on the hero's own stage (on the Next card's link in a thumb) and tests whether the pointer is on the plate; in a chapter hero, `layout.css` lifts a Focus lens above the title block so that its stage takes the pointer.

## With the site's stepper and controls

`draw()` builds the scene; the stepper's `enter(tl)` tweens elements it drew. On a layout change `focusStage` clears and redraws the root, so the old timeline points at removed elements. Keep references to the elements a step animates in module variables that `draw()` refills, make the stepper's `reset()` put them in their before-step-1 state, and rebuild it from `onLayout`:

```js
let stepper;
const names = F.namer(ctx);
const st = await F.focusStage(ctx, { layouts, names, draw, onLayout: () => stepper?.rebuild() });
stepper = ctx.ui.stepper({ steps: [...], reset() { /* set the drawn elements to step 0 */ }, onChange: () => names.syncAfter(stepper) });
```

Steps ease with `F.EASE.move` (`tl.to(el, { ..., ease: F.EASE.move })`) and fade with `F.fade(tl, el, v, at)`, so step changes are spring-damped, and reduced motion lands on end states (the stepper's own rule). Use `tl.to`/`fromTo`/`set` only (FIGURES.md §5). Controls come from `ctx.ui` (`segmented`, `toggle`, `button`) and keep the site's look.

## Decisions the three figures share

- **Cancer cells are plum** (whole-guide `cancer`), pale as context. The TME prototype drew them in self neutrals.
- **PD-L1 is light carmine** (`ROLE.pdl1`), the guide's brake family, with the brake signal in carmine. The blockade prototype drew PD-L1 in the cancer cell's plum. The drug (sand, ink outline) stays apart from both, and from PD-L1 pins on cancer cells.
- **PD-1 and the TCR β chain are Prussian ink**, TCR α is the steel tint, and CDR loops are ochre. A subject killer T cell is the tint with an ink nucleus and membrane.
- **The drug IgG uses `k = 0.6`.** At `k = 1` (the same Ig domain as every other molecule) an IgG is about 15 nm across and fills the 18-nm cleft. 0.6 fits it beside its target; the figure's "Not to scale" covers the break.
- **Dial arcs match their values.** The thymus prototype's fixed arcs (0.44 / 0.18 / 0.38) are gone. The binding dial's Weak zone is now the 3 % sliver it is, the same in the steps and the run, and `labels: 'arc'` gives its label a leader.
- **Domain names** are 12 px and appear only when a domain is at least 30 px wide; `labels: false` hides them. Greek letters come from Didact Gothic.
