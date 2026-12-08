# Figure audit: the whole set

Art direction and interaction-design decisions for all **51 figures** (the 50 in `all-figure-specs.md` and ch05-whole-team, specified in its draft), the 13 chapter heroes, and the home page's four figures: the cover and the vignettes (§6), and home-big-idea and home-window, which follow §4 like any figure. That makes 68 in all. Where this document conflicts with a figure spec on **look, vocabulary, shared code or build grouping**, this document wins. Where it conflicts on **science or reader-facing text**, the spec wins unless §7 says otherwise. Builders still use the writers' captions verbatim.

Effort units: S = 1, M = 2, L = 3, XL = 5. The 50 figures of `all-figure-specs.md` total about 151 units; ch05-whole-team is not rated.

---

## 1. Inventory

Risk tags: **Sci** = scientific accuracy, **Mob** = phone layout, **Perf** = performance, **Load** = cognitive overload.

| id | ch | kind | learning goal (one line) | cx | main risks |
|---|---|---|---|---|---|
| ch01-scale | 1 | explorer | Feel the ladder from hand to amino acid | XL | Perf: 8 nested, scaled scenes; much bespoke art (hand, skin, spike beads); Mob: label thinning |
| ch01-gene-to-protein | 1 | stepper + sandbox | DNA → mRNA → protein; one letter can be silent, swap, sickle or stop | XL | Mob: 27-tile strip, popover → sheet; Sci: exact genetic code; Load: sandbox chips |
| ch01-binding | 1 | sim | Fit sets dwell time; occupancy = affinity × amount | M | Sci: hit the tuning targets numerically |
| ch01-census | 1 | chart | 1.8 trillion cells: where, which, how heavy | L | Mob: 184 squares + labels; mast-cell hue missing |
| ch02-pattern-recognition | 2 | explorer | Sensors detect classes of danger, by location, and set the alarm | XL | Load: 8 sensors × 5 suspects + names toggle; Mob: sensor labels; Sci: fixed locations |
| ch02-inflammation | 2 | stepper | Four signs by mechanism; roll → stick → squeeze | XL | Perf: flowing blood + 9 states; mast cell not in library |
| ch02-nk-missing-self | 2 | explorer | NK cells weigh stop vs go; an empty window exposes a cell | L | Sci: model needs an on-screen "simplified" tag |
| ch02-macrophage-spectrum | 2 | explorer | Fight ↔ repair continuum; tumors push toward repair | M | Art: continuous morph not supported yet |
| ch03-vdj | 3 | sim | Random V(D)J + seams → vast variety, much waste | XL | Load: 3-stage disclosure; Mob: 40 V tiles; overlaps ch03-numbers |
| ch03-numbers | 3 | chart | Possible receptors ≫ present receptors | M | Mob: tall log ladder |
| ch03-clonal-selection | 3 | stepper | Select, copy, contract, remember; memory is specific | XL | Perf: ~420 canvas agents + live chart; Sci: three data sources in one figure |
| ch03-antibody | 3 | explorer | Tips bind, Fc recruits; four jobs | XL | 9 mini-scenes (5 modes × with/without); Mob: vertical re-layout |
| ch04-mhc1-pathway | 4 | stepper | Every cell displays fragments; viruses and mutations change the display | L | 6 steps × 4 scenario rebuilds; Mob: portrait pipeline |
| ch04-peptide-plus-groove | 4 | explorer | The TCR reads peptide plus groove; HLA differs by person | L | Sci: exact truth table; custom groove art; Mob: grid |
| ch04-cross-presentation | 4 | stepper | DCs route eaten tumor material onto class I | S | Sci: route B starts in the bubble |
| ch04-lymph-node-search | 4 | sim | Many brief random contacts find a 1-in-10⁵ match | M | Sci: no homing; Perf: 400 agents |
| ch04-three-signals | 4 | explorer | Signal 1 alone = anergy; 1+2 activates; 3 briefs | L | Load: toggles, presets, memory strip, sequel |
| ch05-thymus | 5 | sim | Grip-dial selection; ~3% graduate; AIRE | XL | Load; Perf: 1,000-candidate run; needs body map |
| ch05-kill | 5 | stepper | Contact kill: recognize, seal, perforate, self-destruct, move on | L | Mob: lens replaces main view; the canonical kill (sets the grammar) |
| ch05-brakes | 5 | explorer | CTLA-4 caps priming, PD-1 dampens tissue attack; knockouts → autoimmunity | XL | Load: 2 scenes × scrubber × knockout; overlap with ch08 |
| ch05-exhaustion | 5 | sim | Chronic antigen → TOX exhaustion; the stem-like reserve answers PD-1 release | XL | Load; chart inside the scene; overlap with ch08-two-brakes |
| ch05-whole-team | 5 | stepper | One infection in order: innate holds the line and licenses the adaptive branch, which takes about a week; die-off, then memory | — | Mob: the route map restacks on tablets and phones |
| ch06-clonal-evolution | 6 | sim | Mutation + selection; drivers pile up; trunk vs branch | XL | Sci/Perf: tuning; 1,200-site canvas + live tree; Mob: tree |
| ch06-antigen-kinds | 6 | explorer | Every tumor target is a trade-off | M | Mob: chip tray + card |
| ch06-typo-to-target | 6 | stepper | Five gates; inherited HLA decides display | L | Sci: HLA constraints; Load: Part B |
| ch06-tmb | 6 | chart | Burden spans >1,000×; sun/tobacco; MMR ≈ ×11 | L | Mob: 29 rows on a log axis |
| ch07-evidence | 7 | chart | Immunosuppression raises infection-driven cancers | M | low |
| ch07-immunoediting | 7 | sim | T-cell pressure selects hidden cells: the three Es | XL | Sci: tuning targets; Perf: 600 cells; charts inside the scene |
| ch07-cycle | 7 | explorer | 7 steps; any break stalls; therapies repair or skip | L | Shared wheel API; Mob: node labels |
| ch07-tme | 7 | explorer | Inflamed / excluded / desert; PD-1 blockers help mainly inflamed | L | Perf: ~60 SVG cells; Load: secondary layer |
| int-timeline | int | explorer | Decades of near-silence, then a burst after 2010 | L | Mob: separate vertical layout; marker collisions |
| ch08-blockade | 8 | explorer | The drug covers one partner of the handshake; recognition still required | M | Vocab: off-palette PD-1/PD-L1 |
| ch08-two-brakes | 8 | stepper | Anti-CTLA-4 widens priming; anti-PD-1 refreshes tumor T cells | L | Overlap with ch05; Mob: panel tabs |
| ch08-tail | 8 | chart | A durable tail, not a shifted median | M | Sci: smoothed curves; footnote must stay visible |
| ch08-side-effects | 8 | explorer | irAEs can hit any organ; rates by drug; glands often permanent | M | Mob: 13 hotspots crowd the head/neck |
| ch09-humanization | 9 | explorer | The grip lives in 6 loops; the frame is swapped; names record it | M | 12-domain antibody art |
| ch09-wiring | 9 | explorer | Blocking EGFR fails when KRAS is stuck on | S | low |
| ch09-adc | 9 | stepper | Bind → swallow → release → kill; bystander effect | M | Sci: bystander overstated; payload glyph clash |
| ch09-bridge | 9 | sim | Engagers make any T cell a killer; TCR-based ones need HLA | M | Perf: canvas, ~50 agents |
| ch10-build-a-car | 10 | explorer | Signal 2 in the tail = persistence | M | low |
| ch10-journey | 10 | stepper | Vein to vein in ~3 weeks; expansion happens inside the patient | L | 9 bespoke vignettes; Mob: vertical |
| ch10-crs | 10 | sim | Host macrophages make the fever; IL-6R block spares the therapy | M | Sci: curve offsets; chart inside the scene |
| ch10-logic-gates | 10 | sim | AND logic buys safety and costs escape | M | Sci: illustrative tag missing |
| ch11-hpv | 11 | chart | Vaccination cut cervical cancer; earlier is better | M | low |
| ch11-four-fixes | 11 | explorer | A vaccine needs four links at once | L | Load: 4 switches × 2 scenes |
| ch11-personal-vaccine | 11 | explorer | Choose by fit, standing out, clonality | L | Load; Mob: 8 cards |
| ch11-oncolytic | 11 | sim | The virus bursts alarm-deaf cells → in-situ vaccine | L | Counters look like data |
| ch12-resistance | 12 | explorer | Resistance = distinct breaks; anti-PD-1 fixes one | XL | 7 vignettes; Mob: very long stack |
| ch12-combinations | 12 | sim | Repair the broken step; side effects cost | L | Mob; model sanity checks |
| ch12-neoadjuvant | 12 | stepper | A tumor in place primes more clones | L | Two synced lanes; Mob: lane toggle |
| ch12-ctdna | 12 | chart | ctDNA sees relapse months before scans, above a floor | M | 2025–26 card facts |

**Mix:** 12 steppers, 12 simulations, 20 explorers, 7 charts. Ten of the 51 are drawn as charts (§4, Charts): the seven charts, int-timeline, ch06-antigen-kinds and ch08-side-effects. Every stage is the Focus plate (§4 rule 1), except the ten figures not yet redrawn (`PLAN.md` §4, Figure stages).

---

## 2. Overlaps and decisions

**A. Brakes cluster** (ch04-three-signals sequel, ch05-brakes, ch05-kill step 8, ch05-exhaustion, ch08-blockade, ch08-two-brakes, ch07-tme drug, ch11-four-fixes, ch12-resistance chip 1). Decision: **differentiate, with shared parts.** Each figure owns one question:
- **ch05-brakes** owns *why brakes exist and how they work*, with no drugs. It is rebuilt as a **stepper** (its 6 captions already exist) with a knockout toggle per scene. The free 0–72 h and 0–48 h scrubbers are dropped (XL → L).
- **ch05-exhaustion** owns *the stem-like reserve*. Implement it as deterministic keyframed populations (not a stochastic sim): XL → L.
- **ch08-blockade** owns *the molecular act of blocking*. It is the only drug close-up.
- **ch08-two-brakes** owns *where each drug acts, and what the combination costs*. Its tumor panel reuses ch05-exhaustion's stem-like/terminal vocabulary verbatim and teaches nothing new about exhaustion. The same task builds both, so they match.
- **ch04-three-signals:** **cut the "Then what?" CTLA-4 sequel** (ch05-brakes scene 1 owns it) and the memory strip. Keep one line under the outcome readout: "The brake that follows → Chapter 5."
- The spec's request to build ch05-brakes scenes "for reuse by ch08-two-brakes" is **void**: the two scenes differ, and coupling them would serialize the build.

**B. Cancer-immunity cycle** (ch07-cycle, ch12-resistance, ch12-combinations). Decision: **shared component + differentiate.** All three draw the wheel with the kit and share one data module, `shared/cycle-data.js`: STEPS, THERAPIES, MECHANISMS (resistance chips) and PROFILES (combination profiles). Roles:
- ch07 *learns* the steps (wheel-led).
- ch12-resistance *diagnoses*. It is led by its vignette; the wheel is a compact locator about 40% wide, with no tour.
- ch12-combinations *treats*. It is led by the wheel, with strength bars, meters and a tray.

Combination profiles A–D show the matching resistance chip's icon and the canonical ch07 term as a subtitle: A "Inflamed but braked" ↔ Brake on; B "Walled off (excluded)"; C "Cold desert"; D "Invisible to killer T cells" ↔ Shop window shut. Readers should see one story told three ways. One agent builds both ch12 figures.

**C. Tumor neighborhood** (ch07-tme, ch12-resistance vignettes 1/5/6, ch11-four-fixes tumor panel, ch12-combinations). Decision: **differentiate, no shared scene module.** A shared scene would serialize ch07 → ch12, so each figure draws its own scene from the kit. The vocabulary rules in §4 keep them consistent. ch12-resistance vignette 5 must look like ch07-tme "Excluded", and vignette 6 (left half) like "Desert".

**D. Lymph node + clonal expansion** (ch03-clonal-selection, ch04-lymph-node-search, ch04-three-signals, ch05-brakes knockout, ch08-two-brakes, ch11-four-fixes, ch11-oncolytic, ch12-neoadjuvant). Decision: **shared kit parts, differentiated goals:**
- ch03 = selection, expansion and memory as a population over time.
- ch04-search = the search problem (rate and odds).
- ch12-neoadjuvant = clone breadth depends on the antigen supply.
- ch11-oncolytic = the tumor as its own vaccine.

All of them use one lymph-node interior (§4 rule 14), one division move for "photocopying", and the clone key (rule 13), all kit parts. ch11-oncolytic and ch12-neoadjuvant tell the same tumor → DC → node → T cell → distant-site story. One agent builds both, with the same path and lane grammar.

**E. Contact and kill** (ch05-kill canonical; ch02-nk, ch03-antibody ADCC, ch04-mhc1 recognition, ch06-typo recognition, ch07-tme, ch08-*, ch09-bridge, ch10-*, ch11-*, ch12-*). Decision: **one grammar** (§4 rule 6), built from kit parts: SVG for scenes, the kit's canvas `crowd()` for crowds. ch05-kill is the reference.

**F. MHC display** (ch04-mhc1-pathway, ch04-peptide-plus-groove, ch06-typo-to-target, ch09-bridge "other HLA", ch11-personal-vaccine shop windows, ch02-nk window slider). Decision: **shared kit parts:** `mhc1` with its peptide variants, and a groove close-up with pockets. ch04-peptide-plus-groove and ch06-typo-to-target are one task, because typo-to-target's step 4 is peptide-plus-groove applied to a real patient.

**G. Choosing targets** (ch06-antigen-kinds, ch06-typo-to-target, ch06-tmb, ch11-personal-vaccine). Decision: **differentiate:** kinds = trade-off map; typo = gates for one mutation; tmb = counts, not targets; personal-vaccine = choosing plus clonality. ch11-personal-vaccine's tree **must copy ch06-clonal-evolution's tree style**: a thick labeled "trunk", hue-shifted branches with letter labels and hatches. ch06-antigen-kinds and ch11-personal-vaccine are one task.

**H. Library size** (ch03-vdj counter panel vs ch03-numbers ladder). Decision: **trim the VDJ counter** to "Heavy-chain choices: ≈40 × 23 × 6 = 5,520" plus the live tallies, and add "How big is the library? ↓". The ladder owns the orders of magnitude. Same task.

**I. Antibody anatomy** (ch01-scale stops 6–7, ch03-antibody, ch09-humanization, ch09-adc). Decision: **shared kit part.** Every antibody is the kit's `igg` (12 domains). ch03-antibody and ch09-humanization are one task.

**J. Weakest-link models** (ch11-four-fixes min(P,K); ch12-combinations min over steps; ch12-resistance outcome badge). Decision: **one outcome vocabulary**, the foundation badge ✕ / ≈ / ✓ / ~. ch11-four-fixes tiers become ✕ "Little or no effect", ≈ "A response, no clear benefit" and ✓ (tier 2 text verbatim), replacing ○ ◐ ●.

**K. Body map** (ch05-brakes knockout, ch08-side-effects). Decision: **one drawing.** Each figure draws its own body map, to the same drawing; a shared kit part would replace both.

**L. Unit grids / "out of 100"** (ch01-census, ch05-thymus, ch06-typo scoreboard, ch08-tail, ch11-hpv, ch11-four-fixes dots). Decision: **one readout**, the kit's `tally`.

---

## 3. Shared parts

Drawing is shared through the **Focus kit**, `assets/js/focus/` (API: its `README.md`; dev pages `_focus-kit.html`, `_focus-roster.html` and `_focus-sprites.html`). Logic, data and charts are shared through `assets/js/figures/shared/` (APIs in `docs/shared/`), and controls through `ctx.ui` (`docs/FIGURES.md`). **The kit comes first:** a figure never draws its own copy of a part the kit has. A part the kit lacks gets a local fallback and a request to the kit owner, and moves into the kit when a second figure needs it.

| Need | Part | Used by |
|---|---|---|
| Cells, pathogens, compartments, molecules, pins and signs | the kit's roster: `cells.js`, `pathogens.js`, `organelles.js`, `molecules.js`, `marks.js` | every illustrated figure |
| Stage, layouts, labels, loupes, the label audit | `focusStage`, `labels.js`, `loupe.js`, `audit.js` | every figure |
| Naming on hover, tap and keyboard | `namer()` | every illustrated figure (§4 rule 22) |
| Readouts on illustrated figures | `dial`, `bar`, `tally` | the "out of 100" figures (§2L), the activity readouts of ch05-brakes, ch08-blockade, ch08-two-brakes, ch10-build-a-car, ch10-logic-gates, ch11-four-fixes, ch12-resistance, ch12-combinations |
| Motion | `Spring`, `settle`, `EASE`, `DUR`, `fade`, `move` | every figure that moves |
| Crowds on canvas (about 150 moving cells or more; `BUILD.md`, Performance) | the kit's `crowd()` (`sprites.js`), drawn with the same glyphs | the crowd simulations: ch03-clonal-selection, ch04-lymph-node-search, ch06-clonal-evolution, ch07-immunoediting |
| Seeded simulation logic | `shared/agents.js`: `rng`, `fixedStep`, `rateToP`, `spatialHash`, `walk`, `relax` | the simulations |
| Heroes | `focusHero`, `heroFrame`, `HERO`, `refine`, `lift`, `recede`, `scatter` (`hero.js`) | 13 heroes |
| The cancer-immunity cycle | `shared/cycle-data.js` (the wheel is drawn with the kit): STEPS, THERAPIES, MECHANISMS, PROFILES, and STATUS, the single source for every "approved / in trials / company-reported" phrase | ch07-cycle, int-timeline, ch12-resistance, ch12-combinations |
| Charts and their unit grids | `shared/chart.js`, `shared/unit-grid.js`, on the plate | the 10 charts |
| Controls and stage chrome | `ctx.ui.chips`, `ctx.ui.infoCard` (replaces every "bottom sheet" in the specs), `ctx.ui.badge`, `ctx.tag`, `ctx.ui.clock`, icons | about 30 figures |

**Single-use props** (hand, fingerprint, ribosome, selectins/integrins, complement and MAC pore, Fc receptor, EGFR, test tube, culture vessel, apheresis machine, anti-drug antibody) may be drawn locally in the figure with the kit's grammar (`solid`, `ROLE`, `tone()`, the value rule). Anything used in **two or more figures** belongs in the kit.

**File contention:** figure CSS goes inside the module, as one `<style>` scoped by `[data-figure="id"]`. No figure task creates `assets/css/chapters/chNN.css`, because several tasks share each chapter.

---

## 4. Visual-vocabulary rules (everywhere, no exceptions)

Every figure, chart and hero is drawn in the **Focus** language with the kit in `assets/js/focus/`. Its `README.md` is the API reference and says how each part is drawn; these rules say what the parts mean and when to use them. Where a rule names a part (`mhc1`, `chip`, `tally` …), it is the kit's.

**Style.**
- **A. Flat shapes, one step of form shading.** Every solid has a lit face and a shade, lit from the upper left (the kit's `solid()`), and nothing else: no glow, blur, gradients, noise, fog, grain, vignettes or shadows. The one exception is the light on the cover (§6).
- **B. The value rule.** One subject per state, deep and saturated; context pale (`emph: 'context'`); background faint. To point at something, make it the subject. Never add a hue, a glow or a flash. Draw only the objects the state needs.
- **C. Architecture.** Molecules are drawn by their domains and chains at nm scale (`s` px per nm, membranes `SYN.gap` apart in a synapse), and as the kit's pins at cell scale. Cells are told apart by silhouette and nucleus as well as colour. No faces or eyes on cells.
- **D. Colour is the palette** (Polychromie: the kit's `PALETTE`, `ROLE` and `tone()`; `--c-*` for a figure's HTML chrome). No hex values in a figure, no new hue for an existing entity, and no meaning carried by colour alone: every distinction also has a shape, a sign, a label or a position. A new tone passes the kit's palette check (`dev/palcheck.js`) before it enters the kit.
- **E. Type** is Jost, with Greek from Didact Gothic, in the kit's `fk-*` classes. Rendered text is at least 12 px at every page width from 360 to 1600 px. Labels never overlap each other, never sit on drawn art, and their leaders never cross: the kit's audit checks all of this.
- **F. Motion is the reader's.** Nothing moves on its own: no ambient loops, breathing or drift. The exceptions play once, when the figure first scrolls into view: a stepper's first step, and the cover's patrol up to the recognition (§6). A step or control change moves on springs (`EASE`, `settle`), and reduced motion lands on the end state. Nothing flashes.

**Vocabulary.**

1. **Stages.** One stage everywhere: the Focus plate (`stage: focus`), cream with square corners and a hairline frame, identical in both page themes (a hero's plate is filled with a flat ground colour, and the home page's cover is the guide's one deep plate: §6). No panels of another stage inside it. The charts inside ch03-clonal-selection, ch05-exhaustion, ch07-immunoediting, ch10-crs and ch10-logic-gates are drawn on the same plate with `chart.js`, whose tokens take the plate's print inks.
2. **Cells** come from the kit's factories in their palette tones. Red blood cells are `redBloodCell`; the mast cell is `mastCell`. TAMs are `tam()`, never labelled "M2". Exhausted cells are `tCell({ state: 'exhausted' })`. Activated T cells are drawn only when activated (naive cells never patrol tissue).
3. **MHC-I + peptide** is `mhc1({ peptide })` at molecular scale and `mhcPin` at cell scale. Peptide colour is status: a self peptide takes the `pep` role, and any foreign or neo peptide the `hot` role (vermilion). ch04-mhc1-pathway, which contrasts virus with mutation side by side, tells the two apart with origin icons. **A shuttered window is absent MHC, never empty cups on the surface:** a cell hiding from T cells is drawn with no MHC pins. Show a peptide at molecular scale or in a loupe whenever its identity matters.
4. **Surface antigens** (CAR, antibody and engager targets) are `antigen()` on a stalk, or `antigenPin` at cell scale; the head's shape is the identity. HER2 is a diamond; a generic CAR or engager target is a circle; logic-gate A is a square, B a triangle. Peptides never stand on stalks, and antigens never sit in MHC. EGFR is the only bespoke receptor (ch09-wiring).
5. **Recognition:** the TCR meets MHC-I head to head (its CDR loops on the peptide), then the recognition ring appears: a hairline ring in the T cell's line colour round the contact, with an activating "+" chip beside it (a hero shows the ring alone: §6). Only recognition pairs (TCR–MHC, CAR–antigen) get the ring. CD4 cells read `mhc2`.
6. **Kill grammar** (ch05-kill is the reference): dock and flatten → granules move to the contact and dock (`granule({ docked })`) → perforin and granzymes cross the cleft (`payload`, `pore`) only at lens scale → the target turns apoptotic (shrunken, blebbed, its nucleus condensed and broken: `state: 'apoptotic'`) → the killer detaches intact → optionally, a macrophage clears up. NK cells use the same grammar in their own tone. In crowds the target shrinks and fades. Never an explosion, never engulfing. Every "brief flash" in the specs (ch07-tme, ch08-blockade) becomes a recognition ring.
7. **PD-1 / PD-L1:** `pd1` (Prussian ink, one IgV on a long stalk) **on T cells only**; `pdl1` (light carmine, IgC under IgV) on tumour, myeloid or tissue cells. At cell scale they are `pd1Pin` (a square head) and `pdl1Pin` (a stack of two domains, never a bead, so it never reads as MHC). An engaged pair has its faces in contact and one "−" chip on the T cell's side. **⊣ never stands for PD-L1.**
8. **CD28 / CTLA-4 / B7:** `cd28` (viridian, "+"), `ctla4` (the T cell's ink, a brake, "−"), `b7` (pale mint, **no sign**: the "+" belongs to CD28). CTLA-4 appears only on activated T cells and Tregs.
9. **Drug antibodies** are `igg({ variant: 'drug' })`, at `k = 0.6` beside the target, and `yPin` at cell scale: the antibody's ochre body with an ink outline and **the drug sign, a dark hinge**: the hinge is drawn flat in the deep umber of the drug's label, never black. The sign is part of the molecule, so the Y stays a Y and nothing reads as a bead or a cargo set on it. At molecular scale it is the fork of strands that joins arms and stem, drawn thick; at cell scale, where a Y is too small to show a hinge, the whole stem is drawn dark; a T-cell engager (`engager`, `engagerBridge`), which has no hinge, carries it as its linker, and an antibody–drug conjugate as its hinge. It tells a drug from a natural antibody at a glance on a Y 10 px tall, in colour, in greyscale and under deuteranopia. A drug antibody drawn without the kit's parts carries it too (`drugHinge`), and a drug label's leader ends on the sign. The body's colours stay free for what a figure shows there: mouse-derived parts take the `mouse` tone plus a hatch, and a bispecific is one antibody with two different arms. One arm tip sits on the target's face, Fc pointing away. Drug antibodies never kill and never sit on a cell type their target isn't on. **Natural antibodies** are `variant: 'antibody'`: an umber outline and a pale hinge. **ADC payloads** are the `adc` warheads (umber hexagons on grey linkers), never four-point stars, which are danger signals. **A CAR is a receptor, not a drug antibody:** its scFv is ochre with an ink outline and carries no drug sign; its tail is `car({ costim })`: the 4-1BB hexagon or the CD28 block, then CD3ζ with three ITAMs.
10. **Signals and outcomes.** One sign, one meaning. Activating is a "+" chip (viridian), inhibitory a "−" chip (carmine). A chip is `'on'` (filled: signalling), `'silent'` (a hollow ring with its sign: engaged, sending nothing) or `'off'` (an empty dashed ring: no signal, blocked or nothing bound); no other mark in the same figure uses a dashed ring. ✓ = passes or recognized; ✕ = fails or dies (ch05-thymus "deleted" uses ✕, not "−"); ≈ = partial; ~ = varies; ⊣ (carmine) = a blocked step or gate.
11. **Danger:** dying or burst cells release `danger` stars (pale gold). An alarmed DC is `dendritic({ state: 'mature' })`; a quiet one is `'immature'`. In ch02, molecular DAMPs keep their specific tokens.
12. **Cytokines** are dots in the **sender's** colour (`cytokine({ from })`): IL-6 from macrophages, IL-12 from dendritic cells. **Interferons have their own sign, never a plain dot:** IFN-γ is `ifng` (a dimer in the T cell's tint), and the type I interferons of ch02 and ch11-oncolytic share one sign.
13. **Clone identity** is a key on the TCR tip, matched by the same key on its antigen; it replaces stripe, dot and chevron patterns. ch12-neoadjuvant uses named triangle, star and diamond keys, with matching glyphs in the `hot` role.
14. **Lymph nodes:** one interior scene and one map icon, shared by every figure that shows a node. Label "LYMPH NODE" in `fk-caps`.
15. **Subclones** take the cancer tone shifted by at most ±25° of hue, **always** with a letter or hatch.
16. **Time and phase:** a HUD at the top left (`ctx.ui.clock`): a clock icon plus a phrase or a value in tabular figures. Compressed time always says "Time compressed". Day counters never run backward. Phases are labelled bands behind charts and grouped step dots in steppers.
17. **Stage tags:** "Not to scale", "Illustrative", "Time compressed", top right (`ctx.tag`), two at most. Any figure with invented quantities carries "Illustrative".
18. **"Most fail":** show attrition *in the scene* (fragments fade, cells fall away), then show the endpoint as a count (`tally`). **Never a funnel with per-stage numbers** unless every stage is measured. A demo ratio ("1 in 400") always sits beside the real one on screen.
19. **Real vs stylized numbers:** real data never shares a readout with a teaching model's output. Real data carries a visible source line (12 px, `--fg-3`) and per-mark source details. Teaching-model outputs are words, meters or tiers labelled "Illustrative, not measured", **never percentages**. A sim counter that looks like data (ch11-oncolytic) gets an "Illustrative" tag beside it.
20. **Chart colour:** data series use the five series inks `--chart-1…5` in order, not entity colours: 1 Prussian (the subject), 2 green, 3 ochre, 4 vermilion, 5 deep umber. Each is at least 3:1 on the plate. Plum is not a series ink: it is the cancer entity's. A series takes its ink together with the line style and mark shape of its place (`SERIES` in `chart.js`: solid heavy and a filled circle; solid and a square; long dash and a triangle; short dash and a diamond; dotted and a ring), so no two series differ by hue alone: under deuteranopia green falls in with umber and vermilion with green, and in greyscale green, vermilion and umber are one value. Marks that carry data but are not the subject take `--chart-context` (3.3:1); `--chart-muted` (2.3:1) is for furniture only, such as ghost marks. A series that *is* an entity (T-cell counts, cancer DNA) takes the entity's deep tone (`C.stroke(name)`) in place of the ink of its place and keeps that place's line style and shape; no series ink of a nearby hue stands beside it. Text is never set in ochre or green (they fail 4.5:1): names and values are ink, type-2 or type-3, and only the subject's own name may take the subject's Prussian.
21. **Guided-then-free:** every explorer with Back/Next runs through `ctx.ui.stepper` and ends by unlocking all controls. There are no hand-rolled steppers.
22. **Names:** plain names on the stage; any entity a reader may ask about is named on hover, tap or keyboard with the kit's `namer()` (a name and one to three short gloss lines, in the stage). A technical term is always glossed. A name is one to four words; what else stays on the stage is in `BUILD.md` (Words on the stage).

**Charts.** The ten chart figures are drawn on the plate with `shared/chart.js` in its plate style (`chartRoot(root, { plate: true })`; API in `docs/shared/chart.md`) inside the kit's `focusStage`, so the label audit reads them. `ch07-evidence` (rows on a log scale) and `ch08-tail` (lines over time) are the references.

- **One subject.** The series or group the finding is about is drawn in the first ink and heaviest; the rest is context, in umber. A second ink appears only for a second series of equal standing (rule 20).
- **The finding, top left.** One line states what this state of the chart shows ("The biggest rises are mostly in cancers linked to infections"): `headline()`, swapped per step, two lines reserved on the phone. The unit is written out once, under the finding or as a small-caps axis title ("times as common as in the general population"). No text is rotated.
- **Names on the marks.** Row names beside their rows, series names at the line ends, values beside the marks in tabular figures (`ck-val`) at every width. No legend box; a short key of mark shapes stands in the plate only where shape, not position, carries a meaning.
- **A quiet axis.** Hairline gridlines at labelled values, one baseline, tick labels in type-2, no frame. A heavier rule marks a reference value alone (1×, the median) and carries its name.
- **Marks** take the measures in `MARK`: lines 3.4 (subject), 2.2 (other series), 1.6 (context); points of radius 5.5 and 4.5, published points 3.4 with a ring of the plate's colour; stems 2.2 (subject) and 1.4 (context); bars 16 thick, square-ended, 10 apart. A figure sets no ink or measure of its own. A mark on a ratio or difference scale has a stem from the reference value, so the change is a length. A band is one flat tone (`C.band`); nothing is filled under a line. An "out of 100" in a chart is `shared/unit-grid.js` in the series ink (people as its `person` shape; five rows of twenty on the phone); the illustrated figures keep the kit's `tally` (§2L).
- **Reading and selecting.** A mouse hover previews a row and leaving clears it; a click, a tap or Enter pins it (`rows({ hoverSelects: 'preview' })`), as the kit's naming does. The selected row stands on a flat band with its range drawn on the mark; keyboard focus is a 2 px ink outline. Details are set in the plate's right column on the desktop layout and in `ctx.ui.infoCard` under the stage on narrower ones. A time marker is a hairline with a grip and its time on top, and a ringed dot with the value where it crosses each line. A published point is named with its value and source through `namer()` (rule 19).
- **The foot of the plate** holds the footnotes a chart must always show, then the source line (`sourceLine()`, 12 px, type-3). A note on how the data were chosen goes to the figure's `caption:` in the draft.
- **Layouts.** Margins 36, 20 and 14 units. Desktop: the plot takes about two thirds, the details or readouts the right column. Tablet: the plot at full width, readouts under it in two columns. Phone: the plot, the per-series readout, any unit grid, then the foot, within about 1.3 screens. Text that shows in some states only is set where its absence leaves no hole: in a band of the plot, in a slot another text fills until then, or last in the foot.
- **Motion** (rule F). A step fades with `F.fade`, moves with `F.EASE.move` and draws a line in once (`line.drawIn`). Where a spec asks for a pulse, the marks arrive in order and stay.
- **Numbers.** A restyle moves no value: the data block is copied from the draft and checked against it.

---

## 5. Diversity and pacing

**Kinds:** a good mix. In reading order there is no run of more than two steppers or two simulations. The one repetition is four explorers in a row (ch07-cycle, ch07-tme, int-timeline, ch08-blockade), but they are visually unlike each other (wheel, tissue, timeline, molecules), so it is acceptable. The real repetition is **guided Back/Next in about 22 figures**. Rule 21 makes it predictable instead of tiresome: short guided paths, then free play.

**Weight is front-loaded.** Part I carries 9 of the 13 XL figures. ch05 (thymus, kill, brakes, exhaustion) and ch03 (vdj, clonal-selection, antibody) are the heaviest chapters; Part III chapters are lighter. Reductions decided above or here:
- ch05-brakes becomes a stepper; ch05-exhaustion is keyframed; ch04-three-signals loses its sequel and memory strip.
- **ch02-pattern-recognition:** cut drag-and-drop (tap and keyboard only); show sensor names as numbered badges on every screen size, with the names in the legend.
- **ch12-resistance:** vignette 7 (host factors) becomes a static icon trio; vignette 2 (nothing new to see) becomes a short non-looping sequence; XL → L.
- **ch05-thymus:** at most 20 animated foreground cells during the run; the rest are canvas dots.
- **ch01-gene-to-protein:** the sandbox chips are the primary path; free tapping of letters is secondary.

**Ideas without a figure:**
- *CD4 helpers* (ch05 "The conductors"): covered by the ch05 hero (§6). No new interactive.
- *Biomarkers* (ch08): link back to ch06-tmb; no new figure.
- *Naked antibody mechanisms in ch09:* ch03-antibody's "Target: cancer cell" toggle covers them; ch09 text links to it.
- *Oncogene vs tumor suppressor:* stays in text; ch09-wiring later shows "stuck on".

**The set is the 51 figures of §1.** **No cuts are required.** If the schedule slips, cut in this order:
1. ch02-macrophage-spectrum: the text plus ch07-tme's TAMs carry the idea.
2. ch03-numbers: becomes a static ladder.
3. ch12-ctdna's blood-sample panel: drop it and keep the chart.

---

## 6. Chapter hero vignettes

**Common spec** (the kit's `hero.js`; `ch01-hero` and `ch05-hero` are the references). A hero is one still picture of the chapter's idea, composed as a poster and not as a diagram on blank paper: a ground that is a colour, large shapes with colour in them, a few saturated accents, and depth from overlap and cropping. It stays inside the Focus language (§4 A–F): everything is flat.

- **One event.** The picture shows one event, found at once in every shape and in greyscale at 200 px. It is built in four planes, back to front: the ground, a far plane of scenery, the subject, and its accents.
- **Ground.** The plate is filled with one flat colour (`focusHero({ ground })`), the same in all three shapes and in both page themes; the shape and the hairline frame stay the page's. `warm` (sand: the plate's own hue, a step deeper) goes under a subject whose largest shape is cool: blue, green, violet or plum. `cool` (the lymph's blue) goes under one whose largest shape is warm or pale: a sand body cell, an ochre B cell, a coral macrophage. The test is that the largest shape reads against the ground by its fill with its outline hidden: at least 0.04 apart in OKLab lightness, or of the opposite colour temperature.
- **Large shapes carry colour.** Every cell that takes part is drawn at `subject` emphasis. `faint` is not used in a hero: it was made to recede into cream, and a cell the colour of the page is carried by its outline alone. No large shape is the colour of the page round the picture, or it reads as a hole in the ground: a pale cell (a sand body cell) is given more of its own colour (`lift(cell, -0.015, 1.8)`: buff). A platform cell, the large cell the event happens on (a dendritic cell under two T cells, a tumour nest), is drawn a step lighter than a subject in its own hue (`lift`), so that it carries the picture's colour while the cells on it stay the picture's darks.
- **Far plane.** Scenery that only sets the place (neighbouring body cells, the other lymphocytes of a node) is drawn with the kit's factories into `h.far`, which the kit prints in the ground's own colour, a few steps deeper, tone on tone (`recede`). Two or three cells in the lens and in the band, none in the thumb, at the subject's scale (`HERO.R`), placed by hand (`h.rim`), not spaced evenly round the edge. A far cell's nucleus is small and off-centre: a disc centred in a disc reads as a target. Each is cut decisively by the edge, with about half of it showing, or stands whole with air round it; never a sliver, and never a cell the edge only nicks (`CROP`). The subject's large shapes may overlap far cells, which gives depth; molecules and signal dots keep off them, or they read as lying inside a cell.
- **Nuclei.** No disc with a dot in the middle of a round cell: it reads as an eye. A body cell's nucleus sits off-centre, without its nucleolus, in the cell's own hue with more colour in it, not grey (`refine`).
- **Line.** One fine contour per cell, `HERO.line(r)` (1 to 1.4 px), never the cased double line (`refine({ lw })`). A hairline part that carries the picture (a receptor's stalk) is thickened until it holds in the thumb.
- **Signs.** No text and no interface glyphs: no "+" or "−" chip, verdict mark, arrow or dashed ring. The recognition ring (§4 rule 5) is the one sign kept, without its chip (`recognition({ chip: false })`), and the dock under it is drawn large enough to read without it: the peptide bead at least 0.035 su in radius in its receptor's cup, and the cell's other receptors about three quarters of that size, three at most, so that the contact leads. A fit of two shapes (a plug in a notch) is shown square on, upright on the page: turned 45° it reads as two diamonds.
- **Accents.** Two or three saturated accents, small and at full strength: vermilion for what is recognized, the ochre of receptor cups, payload green. Molecules of one kind are one colour at one strength, and where they are free they keep the pose of the docked one within a small turn: a paler copy, or one turned upside down, reads as another kind. Dots that travel (cytokines) start on the sender's membrane, swell on the way and stop a dot's width short of the receiver's membrane, so that a still shows which way they go and none reads as a bleb on the cell.
- **The counter-case.** Where the idea is a fit, a misfit stands beside it (ch01: a molecule with another plug, in a neutral colour, askew against a receptor and a hairline off it; none in the thumb, where it would read as bound). Where a signal adds to a recognition, the recognition is shown (ch05: the killer's own ring).
- **Three shapes, each composed.** CSS decides the shape and one module draws all three: the lens beside the title on wide pages, the 2:1 band under it on narrower ones, and the thumb in the previous chapter's Next card. Each has its own positions (a table per tier in the module); none is a crop of another. Lens: the event in the middle half, off the centre; the largest shape may run off the plate where the gesture never goes, cut decisively and never through its nucleus. Band: the parts spread along the width, and nothing stands within 8 px of the top or bottom edge unless the edge cuts it. Thumb: the event only (the large cell, the actors, one accent), with fewer receptors and dots. The subject and its gesture stay whole inside the frame in every tier; a part the thumb has no room for waits beyond the edge and comes in on the gesture.
- **Scale.** Cell sizes come from the shared table `HERO.R`, so every hero has the same scale.
- No text, no controls, `aria-hidden`. The draft's front matter sets `hero_stage: focus`.
- Nothing moves on its own. A hero may have one reader gesture (hovering or tapping the plate, or hovering or focusing the Next card) that moves the scene on springs; leaving returns to the key picture, which is also what reduced motion shows. A gesture never shows a cause that is not there: receptors that bind independently are shown binding independently.
- No hero repeats the home hero's patrol-and-kill.

| Page | Ground | Key picture | What a gesture may play |
|---|---|---|---|
| ch01 | cool | A body cell at the centre, with receptors on its surface; a few ligands nearby, one docked in its receptor (at the top of the cell, upright) and one on its way into the next; one or two molecules with another plug, one askew against a receptor, unseated. | Ligands docking, each in its own receptor while those already docked stay; all that the reader brought in let go on leaving. |
| ch02 | cool | A macrophage engulfing a bacterium, with a neutrophil crawling past. | The macrophage reaching for the bacterium. |
| ch03 | cool | B cells, each with a different receptor-tip key; one has bound an antigen that fits its key and divided into a small clone with identical keys. | The fitting antigen finding its B cell, which divides. |
| ch04 | cool | An infected body cell displays MHC class I, mostly with its own peptides and three viral ones. A killer T cell is docked on one viral peptide, with the recognition ring. | Moving the pointer round the cell rolls the T cell along it: it stands off the cell's own peptides and docks only on a viral one. |
| ch05 | warm | A helper T cell and a killer T cell docked on one dendritic cell, each on its own peptide–MHC with its own recognition ring; cytokine dots in the helper's tone reach the killer, which has switched on (the activated form) and still holds its contact. | The helper's signal reaching the killer, which activates. |
| ch06 | warm | Among healthy body cells, one cancer cell pinched in two; its daughters, a shade apart in hue, push the healthy neighbours aside. | The division. |
| ch07 | warm | A killer T cell beside a small cancer cluster; one cancer cell shows no MHC, and the T cell passes it by. | The T cell checking the cells and passing the hidden one. |
| interlude | warm | The history's three turns: a bacterium (Coley), a drug antibody, a CAR T cell. | Moving from one to the next. |
| ch08 | warm | A T cell docked to a cancer cell, its PD-1 bound to PD-L1; drug antibodies cap PD-1, and the T cell is the subject, its granules polarized toward the cancer cell. | The drug arriving and the T cell turning from held back to attacking. |
| ch09 | warm | Drug antibodies bound tips-first to a cancer cell's surface antigens; one bispecific bridges a T cell to it. | The bispecific bringing the T cell in. |
| ch10 | warm | A CAR T cell bound to a cancer cell's antigen, beside its daughter: it has divided. | The binding, then the division. |
| ch11 | warm | A dendritic cell that has taken up vaccine particles and matured: long dendrites, and the vaccine's peptides in its MHC. | The uptake and the maturation. |
| ch12 | warm | At the edge of a cold tumour nest, T cells leave a vessel and enter the nest: a cold tumour turning hot. | T cells entering one by one. |

**The cover** (`home-hero`) is the header of the home page and owns the patrol and the kill. It is drawn in the heroes' language at the size of a page header, on the guide's one deep plate: deep Prussian, a tissue at night, with four or five body cells in three planes, the near and mid ones showing round fragments of their own, killer T cells whose square cups stand on those fragments, which are too wide to go into a cup, and stay empty, and one cancer cell that shows a few square fragments, where the same cup goes down over a square onto the holder inside the recognition ring (a thin cream ring, no larger than the contact needs). "Own fragment" names the bead a cup is standing on. It is also the one plate that is lit, so that it draws the eye before it is read: the ground is graded from a pool of lighter Prussian behind the cancer cell to a darker edge; the living cancer cell stands in a soft halo of its own plum, which goes out as the cell dies; and behind the scene a far field of body cells stands as tints of the ground, clear of the title, the words and every name at every moment. The light is in the ground only: every shape of the scene stays flat, the named healthy cell and the T cell on it are quieted less than the bystanders, and nothing else on the site takes a gradient or a glow (the chapter heroes stay on flat grounds). It is the one hero that carries words (it names its cells on the plate). It plays patrol to recognition once when it comes into view and has a Play control for the kill and the clearing; reduced motion shows the still and steps by cuts. Its still is the site's share card (`tools/make-images.mjs`).

**The vignettes** (`home-vignette`) in the headers of the home page's three Parts are three small heroes on one warm ground: a cast of three defenders, with no docking and no ring; a cancer cell and its daughter among lining cells; a T cell with a drug on it beside a cancer cell that is breaking up.

---

## 7. Scientific and honesty red flags

1. **ch07-cycle THERAPIES, car-t status:** "first solid-tumor approval (stomach cancer, China, 2026)" must read "approved in China (June 2026)" — **supervisor-verified: a regular NMPA approval, not conditional** (CARsgen release; OncLive).
2. **One string per recent claim.** Every mention of the personalized mRNA vaccine's phase 3 result (int-timeline, ch07-cycle, ch11-four-fixes, ch12-combinations) says "company-reported" and "not yet approved". These strings live in `cycle-data.js` STATUS, and the others copy them verbatim. The IMvigor011 "FDA approval May 2026" in the ch12-ctdna card and the satri-cel claim must be re-verified against their sources before ship. Builders do not edit them.
3. **Unlabeled stylized numbers.** Add an "Illustrative" tag to:
   - ch11-oncolytic counters (25 → 5, 12 → 9);
   - ch10-logic-gates meters;
   - ch02-nk-missing-self ("Simplified model");
   - ch05-thymus, where the "Illustrative" subtitle must stay visible during the AIRE-off run.
4. **ch03-clonal-selection mixes three sources** (B-cell field, mouse CD8 counts, human antibody timing). The disclosure sentence must sit *on the stage* under the chart, not only in a caption, and the top panel is titled "Killer T cells in mice (measured)".
5. **ch09-adc:** "all or nearly all 7 die" overstates the bystander effect. Under T-DXd, one HER2-0 cell that touches no dying cell survives.
6. **ch10-logic-gates:** "Attack A" killing *every* healthy lung cell needs the "Illustrative" tag; on-target/off-tumor harm depends on how much antigen the cells carry.
7. **ch12-neoadjuvant step 6:** the deterministic relapse lane gets an on-stage tag "one possible course", alongside the caption's hedging.
8. **ch08-blockade:** the gauge always reaches "killing" with a drug. Keep the "Illustrative" tag visible and never animate a kill without displayed neoantigen (as specced).
9. **ch03-vdj and ch03-numbers disagree on light-chain choices (320 vs 325).** Use "≈325" in both.
10. **ch08-tail:** the smoothing footnote and "earlier trial" note must remain visible on phones, not collapsed.
11. **Checked and fine:** ch06-typo-to-target's "1.6%" (Parkhurst 2019, confirmed against the PubMed abstract, doi:10.1158/2159-8290.CD-18-1494); the ch06-tmb ratios (≈150×, ≈11×, ≈37×); the ch08-tail decline rates; the ch08-side-effects death ratios; the int-timeline milestone count (28).

