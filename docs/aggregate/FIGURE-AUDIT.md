# The figures as a set

What each figure owns, what its parts and signs mean, and what it must say honestly. The set is **68 figures**: the 51 numbered figures of §1, 13 chapter heroes and the home page's four (the cover and the vignettes, §6; `home-big-idea` and `home-window` follow §4 like any figure). Each figure's full spec is its `:::figure` block in `content/drafts/`. Where this document and a spec conflict on **look, vocabulary or shared code**, this document wins; on **science or reader-facing text**, the spec wins unless §7 says otherwise.

How the guide looks is `docs/PLAN.md` §4; how a figure is made and judged is `docs/BUILD.md`.

---

## 1. Inventory

| id | ch | kind | learning goal (one line) |
|---|---|---|---|
| ch01-scale | 1 | explorer | Feel the ladder from hand to amino acid |
| ch01-gene-to-protein | 1 | stepper + sandbox | DNA → mRNA → protein; one letter can be silent, swap, sickle or stop |
| ch01-binding | 1 | sim, hands-on | Fit sets dwell time; occupancy = affinity × amount |
| ch01-census | 1 | chart | 1.8 trillion cells: where, which, how heavy |
| ch02-pattern-recognition | 2 | explorer | Sensors detect classes of danger, by location, and set the alarm |
| ch02-inflammation | 2 | stepper | Four signs by mechanism; roll → stick → squeeze |
| ch02-nk-missing-self | 2 | explorer | NK cells weigh inhibitory against activating signals; an empty window exposes a cell |
| ch02-macrophage-spectrum | 2 | explorer | Fight ↔ repair continuum; tumors push toward repair |
| ch03-vdj | 3 | sim | Random V(D)J + seams → vast variety, much waste |
| ch03-numbers | 3 | chart | Possible receptors ≫ present receptors |
| ch03-clonal-selection | 3 | stepper | Select, copy, contract, remember; memory is specific |
| ch03-antibody | 3 | explorer | Tips bind, Fc recruits; four jobs |
| ch04-mhc1-pathway | 4 | stepper | Every cell displays fragments; viruses and mutations change the display |
| ch04-peptide-plus-groove | 4 | explorer | The TCR reads peptide plus groove; HLA differs by person |
| ch04-cross-presentation | 4 | stepper | DCs route eaten tumor material onto class I |
| ch04-lymph-node-search | 4 | sim | Many brief random contacts find a 1-in-10⁵ match |
| ch04-three-signals | 4 | explorer | Signal 1 alone = anergy; 1+2 activates; 3 instructs |
| ch05-thymus | 5 | sim | Selection by strength of binding; ~3% survive; AIRE |
| ch05-kill | 5 | stepper | Contact kill: recognize, seal, perforate, self-destruct, move on |
| ch05-brakes | 5 | stepper | CTLA-4 caps priming, PD-1 dampens tissue attack; knockouts → autoimmunity |
| ch05-exhaustion | 5 | sim | Chronic antigen → TOX exhaustion; the stem-like reserve answers PD-1 release |
| ch05-whole-team | 5 | stepper | One infection in order: innate holds the line and licenses the adaptive branch, which takes about a week; die-off, then memory |
| ch06-clonal-evolution | 6 | sim | Mutation + selection; drivers pile up; trunk vs branch |
| ch06-antigen-kinds | 6 | explorer, chart | Every tumor target is a trade-off |
| ch06-typo-to-target | 6 | stepper | Five hurdles; inherited HLA decides display |
| ch06-tmb | 6 | chart | Burden spans >1,000×; sun/tobacco; MMR ≈ ×11 |
| ch07-evidence | 7 | chart | Immunosuppression raises infection-driven cancers |
| ch07-immunoediting | 7 | sim | T-cell pressure selects hidden cells: the three Es |
| ch07-cycle | 7 | explorer | 7 steps; any break stalls; therapies repair or skip |
| ch07-tme | 7 | explorer | Inflamed / excluded / desert; PD-1 blockers help mainly inflamed |
| int-timeline | int | explorer, chart | Decades of near-silence, then a burst after 2010 |
| ch08-blockade | 8 | explorer | The drug covers one partner of the pair; recognition still required |
| ch08-two-brakes | 8 | stepper | Anti-CTLA-4 widens priming; anti-PD-1 refreshes tumor T cells |
| ch08-tail | 8 | chart | A durable tail, not a shifted median |
| ch08-side-effects | 8 | explorer, chart | irAEs can hit any organ; rates by drug; glands often permanent |
| ch09-humanization | 9 | explorer | The grip lives in 6 loops; the frame is swapped; names record it |
| ch09-wiring | 9 | explorer | Blocking EGFR fails when KRAS is stuck on |
| ch09-adc | 9 | stepper | Bind → internalize → release → kill; bystander effect |
| ch09-bridge | 9 | sim, hands-on | Engagers make any T cell a killer; TCR-based ones need HLA |
| ch10-build-a-car | 10 | explorer, hands-on | Signal 2 in the tail = persistence |
| ch10-journey | 10 | stepper | Vein to vein in ~3 weeks; expansion happens inside the patient |
| ch10-crs | 10 | sim | Host macrophages make the fever; IL-6R block spares the therapy |
| ch10-logic-gates | 10 | sim | AND logic buys safety and costs escape |
| ch11-hpv | 11 | chart | Vaccination cut cervical cancer; earlier is better |
| ch11-four-fixes | 11 | explorer | A vaccine needs four links at once |
| ch11-personal-vaccine | 11 | explorer | Choose by fit, standing out, clonality |
| ch11-oncolytic | 11 | sim | The virus bursts alarm-deaf cells → in-situ vaccine |
| ch12-resistance | 12 | explorer | Resistance = distinct breaks; anti-PD-1 fixes one |
| ch12-combinations | 12 | sim | Repair the broken step; side effects cost |
| ch12-neoadjuvant | 12 | stepper | A tumor in place primes more clones |
| ch12-ctdna | 12 | chart | ctDNA sees relapse months before scans, above a floor |

---

## 2. Who owns which idea

Figures that touch the same ground are kept apart by the question each answers, and share parts so that readers see one story.

**A. Brakes** (ch04-three-signals, ch05-brakes, ch05-exhaustion, ch08-blockade, ch08-two-brakes; also ch07-tme, ch11-four-fixes, ch12-resistance).
- **ch05-brakes** owns *why brakes exist and how they work*, with no drugs: a stepper with a knockout toggle for each scene.
- **ch05-exhaustion** owns *the stem-like reserve*: a deterministic, keyframed model.
- **ch08-blockade** owns *the molecular act of blocking*.
- **ch08-two-brakes** owns *where each drug acts, and what the combination costs*. Its tumor uses ch05-exhaustion's stem-like/terminal vocabulary verbatim and teaches nothing new about exhaustion.
- **ch04-three-signals** stops at activation; one line under its outcome points on: "The brake that follows → Chapter 5."

**B. Cancer-immunity cycle** (ch07-cycle, ch12-resistance, ch12-combinations). One data module, `shared/cycle-data.js` (STEPS, THERAPIES, MECHANISMS, PROFILES, STATUS), and one wheel, drawn with the kit.
- ch07-cycle *teaches* the steps: the wheel leads its overview, a step's own scene leads the rest.
- ch12-resistance *diagnoses*: one large scene shows one break; the wheel is a small locator beside it.
- ch12-combinations *treats*, the only figure in which the reader prescribes: the tumor leads, inside the ring.

The combination profiles are the same tumors under the same names: A "Inflamed but braked" is the chip Brake on; B "Excluded"; C "Desert (cold)" is Idle dendritic cells; D "Inflamed but hidden (MHC loss)" is Shop window shut.

**C. Tumor neighborhood** (ch07-tme, ch12-resistance, ch11-four-fixes, ch12-combinations). Each figure draws its own scene from the kit. ch12-resistance's "Excluded" must look like ch07-tme's.

**D. Lymph node and clonal expansion.** ch03-clonal-selection = selection, expansion and memory as a population over time; ch04-lymph-node-search = the search problem (rate and odds); ch12-neoadjuvant = clone breadth depends on the antigen supply; ch11-oncolytic = the tumor as its own vaccine. All use one lymph node (§4 rule 14), one division (`dividingCell`) and the clone key (rule 13). ch11-oncolytic and ch12-neoadjuvant tell the same story, tumor → DC → node → T cell → distant site, with the same path.

**E. Contact and kill.** One grammar (§4 rule 6); ch05-kill is the reference.

**F. MHC display** (ch04-mhc1-pathway, ch04-peptide-plus-groove, ch06-typo-to-target, ch09-bridge, ch11-personal-vaccine, ch02-nk-missing-self). `mhc1` with its peptide kinds from the side, `grooveTop` from above. The fourth hurdle of ch06-typo-to-target is ch04-peptide-plus-groove applied to a real patient.

**G. Choosing targets.** ch06-antigen-kinds = the trade-off map; ch06-typo-to-target = the hurdles for one mutation; ch06-tmb = counts, not targets; ch11-personal-vaccine = choosing plus clonality. ch11-personal-vaccine's family tree is ch06-clonal-evolution's: a thick labeled trunk, branches turned in hue with letters and patterns.

**H. Library size.** ch03-vdj counts "Heavy-chain choices: ≈40 × 23 × 6 = 5,520" and its live tallies; the orders of magnitude belong to ch03-numbers.

**I. Antibody anatomy.** Every antibody is the kit's `igg` (12 domains): ch01-scale, ch03-antibody, ch09-humanization, ch09-adc.

**J. Weakest-link models** (ch11-four-fixes, ch12-combinations, ch12-resistance). One outcome vocabulary: ✕ / ≈ / ✓ / ~ with words (§4 rule 10).

**K. Bodies.** ch08-side-effects draws a person, an anatomical plate with its 13 organs; the knockouts of ch05-brakes are mice, so it draws a mouse.

**L. "Out of 100".** One readout, the kit's `tally`; a chart uses `shared/unit-grid.js`.

---

## 3. Shared parts

- **Drawing** is shared through the kit, `assets/js/focus/` (its `README.md`). A figure never draws its own copy of a part the kit has. A prop that one figure needs is drawn in its module in the kit's hand and moves into the kit when a second figure needs it.
- **Logic, data and charts** are shared through `assets/js/figures/shared/`: `chart.js`, `unit-grid.js`, `cycle-data.js` and the seeded helpers of `agents.js` (`docs/shared/README.md`).
- **Controls and stage chrome** come from `ctx.ui` and `ctx.tag` (`docs/FIGURES.md` §6–6b): chips, `infoCard` (in place of any "bottom sheet"), badges, icons.
- **Figure CSS** goes inside the module, as one `<style>` scoped by `[data-figure="id"]`.

---

## 4. Visual-vocabulary rules (everywhere, no exceptions)

These rules say what the parts and signs mean and when to use them. The look itself is `PLAN.md` §4. How each part is drawn, and the decisions figures share about drawing and composing them, are in the kit's `README.md`. Where a rule names a part (`mhc1`, `chip`, `tally` …), it is the kit's.

**Style.**
- **A. The hand** is the kit's, on every stage (`PLAN.md` §4). No glow, blur, noise, fog, vignettes or shadows; the one light is the cover's (§6).
- **B. The value rule.** One subject per state, deep and saturated; context pale (`emph: 'context'`); background faint. To point at something, make it the subject. Never add a hue, a glow or a flash. Draw only the objects the state needs.
- **C. Architecture.** Molecules are drawn by their domains and chains at nm scale (`s` px per nm, membranes `SYN.gap` apart in a contact), and as the kit's pins at cell scale. Cells are told apart by outline and nucleus as well as colour. No faces or eyes on cells.
- **D. Colour** is the kit's (`PALETTE`, `ROLE`, `tone()`; `--c-*` for a figure's HTML chrome). No hex values in a figure, no new hue for an existing entity, no meaning carried by colour alone. A new tone passes `dev/palcheck.js` before it enters the kit.
- **E. Type** is Jost, with Greek from Didact Gothic, in the kit's `fk-*` classes: 12 px rendered at every page width from 360 to 1600 px, 11 only where a phone has no room for it. Labels never overlap each other, never sit on drawn art, and their leaders never cross: the kit's audit checks all of this.
- **F. Motion is the reader's.** Nothing moves on its own: no ambient loops, breathing or drift. The exceptions play once, when the figure first scrolls into view: a stepper's first step, and the cover's patrol up to the recognition (§6). A step or control change moves on springs (`EASE`, `settle`), and reduced motion lands on the end state. Nothing flashes.

**Vocabulary.**

1. **Stages.** One stage everywhere: the plate (`stage: focus`), cream with square corners and a hairline frame, identical in both page themes (a hero's is filled with a ground colour: §6). No panels of another stage inside it. A chart inside an illustrated figure is drawn on the same plate with `chart.js`.
2. **Cells** come from the kit's factories in their own tones. A tumour-associated macrophage is `tam()`, never labelled "M2". Activated T cells are drawn only when activated; naive cells never patrol tissue. An exhausted cell is `tCell({ state: 'exhausted' })`; one worn out for good shows it in its nucleus and in words.
3. **MHC-I + peptide** is `mhc1({ peptide })` at molecular scale and `mhcPin` at cell scale. The peptide's colour is what it is: the body's own grey, a foreign one vermilion, a neoantigen grey with one vermilion bead, a self protein that marks a tumour plum. At pin size a neoantigen and a foreign peptide are the same vermilion knob, so where the difference matters show the peptide in a lens. **A shuttered window is absent MHC, never empty cups on the surface:** a cell hiding from T cells is drawn with no MHC pins.
4. **Surface antigens** (CAR, antibody and engager targets) are `antigen()` on a stalk, or `antigenPin` at cell scale; the head's shape is the identity: a round dome for a generic target, two different heads for the two markers of ch10-logic-gates, and HER2, where it is named, as its own rounded domains on a stem. Peptides never stand on stalks, and antigens never sit in MHC.
5. **Recognition:** the TCR meets MHC-I head to head, its loops on the peptide. The contact reads without a sign; the recognition ring, a hairline in the T cell's line colour round it, marks the event where it is the point of the state, with an activating "+" chip where the signal matters. Only recognition pairs (TCR–MHC, CAR–antigen) get the ring. CD4 cells read `mhc2`.
6. **Kill grammar** (ch05-kill is the reference): dock and flatten → granules gather at the contact and dock (`granule({ docked })`) → in a lens, a granule opens into the closed cleft (`fusedGranule`) and perforin and granzymes cross it → the target turns apoptotic (shrunken, blebbed, its nucleus condensed and broken) → the killer detaches intact → optionally, a macrophage clears up. NK cells use the same grammar in their own tone. In crowds the target shrinks and fades. Never an explosion, never engulfing.
7. **PD-1 / PD-L1:** `pd1` **on T cells only**; `pdl1` on tumour, myeloid or tissue cells; `pd1Pin` and `pdl1Pin` (two stacked domains, so that it never reads as MHC) at cell scale. An engaged pair has its faces in contact and one "−" chip on the T cell's side; a PD-1 that touches no PD-L1 carries none. **⊣ never stands for PD-L1.**
8. **CD28 / CTLA-4 / B7:** `cd28` ("+"), `ctla4` (a brake: it takes B7 from CD28, so it carries the unsigned chip, or none), `b7` (**no sign**: the "+" belongs to CD28). CTLA-4 appears only on activated T cells and Tregs.
9. **Drug antibodies** are `igg({ variant: 'drug' })`, at `k = 0.6` beside the target, and `yPin` at cell scale. They carry **the drug sign, a dark hinge**: flat, in the deep umber of the drug's label, on every format: the hinge strands at molecular scale, the joint of a small Y, the linker of a T-cell engager (`engager`, `engagerBridge`). It tells a drug from a natural antibody in colour and in greyscale, and a drug label's leader ends on it. One drawn without the kit's parts carries it too (`drugHinge`). The body's colours stay free for what a figure shows there: mouse-derived parts take the `mouse` slate plus a hatch; a bispecific is one antibody with two different arms. An arm's tip sits on the target's face, the Fc pointing away. Drug antibodies never kill and never sit on a cell type their target isn't on. **Natural antibodies** are `variant: 'antibody'`, their hinge pale. **ADC payloads** are the `adc` warheads, dark umber on slate linkers. **A CAR is a receptor, not a drug antibody:** a gold scFv on a slate hinge, no drug sign; its tail is `car({ costim })`, the 4-1BB or CD28 domain, then CD3ζ with three ITAMs.
10. **Signals and outcomes.** One sign, one meaning: within a figure no mark stands for two things. Activating is a "+" chip (viridian), inhibitory a "−" chip (deep carmine), each small and only at the contact or tail it belongs to. A chip is `'on'` (filled: signalling), `'silent'` (a hollow ring with its sign: engaged, sending nothing) or `'off'` (an empty dashed ring: no signal). The only other dashed ring is the one round a lens's source, which two lines tie to its window. ✓ = passes or recognized; ✕ = fails or dies; ≈ = partial; ~ = varies; ⊣ (carmine) = a blocked step or gate.
11. **Danger:** dying or burst cells release `danger` crumbs (full yellow). An alarmed DC is `dendritic({ state: 'mature' })`; a quiet one is `'immature'`. In ch02, molecular DAMPs keep their specific tokens.
12. **Cytokines** are dots in the **sender's** colour (`cytokine({ from })`): IL-6 from macrophages, IL-12 from dendritic cells. **Interferons have their own sign, never a plain dot:** IFN-γ is `ifng`, and the type I interferons of ch02 and ch11-oncolytic share `ifn1`.
13. **Clone identity** is the outline of the hollow in the receptor's tip (`clonePin`), cut to match the knob on its antigen (`keyPin`; on a pathogen's own protein, `cloneKey`): one of the kit's six uneven clone keys, never a geometric shape. A T cell's receptor is a blue cup lined in orange gold; a B cell's or an antibody's arm is ochre with an orange-gold tip. No loose token lies on or beside a cell; in a readout or key a small drawn receptor head may stand for the clone. ch12-neoadjuvant's three clones are `finger`, `slab` and `bulb`, their antigens in the `hot` role.
14. **Lymph nodes:** one node, seen whole (`lymphNode`), from inside (`lymphNodeInterior`) or as a place sign (`lymphNodeIcon`). Label "LYMPH NODE" in `fk-caps`.
15. **Subclones** are the cancer cell turned by at most ±25° of hue and a step of lightness (`cancerCell({ clone })`), **always** with a pattern or a letter.
16. **Time and phase:** a HUD at the top left (the kit's `clock()`): a clock sign plus a phrase or a value in tabular figures. Compressed time always says "Time compressed". Day counters never run backward. Phases are labelled bands behind charts and grouped step dots in steppers.
17. **Stage tags:** "Not to scale", "Illustrative", "Time compressed", stacked small capitals at the top right (`ctx.tag`), only those that are needed, two as a rule. Any figure with invented quantities carries "Illustrative".
18. **"Most fail":** show attrition *in the scene* (fragments fade, cells fall away), then show the endpoint as a count (`tally`). **Never a funnel with per-stage numbers** unless every stage is measured. A demo ratio ("1 in 400") always sits beside the real one on screen.
19. **Real vs stylized numbers:** real data never shares a readout with a teaching model's output. Real data carries a visible source line (12 px, `--fg-3`) and per-mark source details. Teaching-model outputs are words, meters or tiers labelled "Illustrative, not measured", **never percentages**. A sim counter that looks like data gets an "Illustrative" tag beside it.
20. **Chart colour:** data series use the five series inks `--chart-1…5` in order, not entity colours: 1 Prussian (the subject), 2 green, 3 ochre, 4 vermilion, 5 deep umber. Each is at least 3:1 on the plate. A series takes its ink together with the line style and mark shape of its place (`SERIES` in `chart.js`: solid heavy and a filled circle; solid and a square; long dash and a triangle; short dash and a diamond; dotted and a ring), so no two series differ by hue alone. Marks that carry data but are not the subject take `--chart-context`; `--chart-muted` is for furniture only, such as ghost marks. A series that *is* an entity (T-cell counts, immune cell types, cancer DNA) takes the entity's tone in place of the ink of its place and keeps that place's line style and shape; no series ink of a nearby hue stands beside it. Text is never set in ochre or green (they fail 4.5:1): names and values are ink, type-2 or type-3, and only the subject's own name may take the subject's colour.
21. **Guided-then-free:** every explorer with Back/Next runs through `ctx.ui.stepper` and ends by unlocking all controls. There are no hand-rolled steppers.
22. **Names:** plain names on the stage; any entity a reader may ask about is named on hover, tap or keyboard with the kit's `namer()`. A technical term is always glossed. A name is one to four words; what else stays on the stage is in `BUILD.md` (Words on the stage).

**Charts.** The ten chart figures (the seven charts of §1, `int-timeline`, `ch06-antigen-kinds` and `ch08-side-effects`) are drawn on the plate with `shared/chart.js` in its plate style (API: `docs/shared/chart.md`) inside the kit's `focusStage`, so the label audit reads them. `ch07-evidence` (rows on a log scale) and `ch08-tail` (lines over time) are the references.

- **One subject.** The series or group the finding is about is drawn heaviest and in the first ink; the rest is context, in umber. A second ink appears only for a second series of equal standing (rule 20).
- **The finding, top left.** One line states what this state of the chart shows ("The biggest rises are mostly in cancers linked to infections"): `headline()`, swapped per step, two lines reserved on the phone. The unit is written out once, under the finding or as a small-caps axis title. No text is rotated.
- **Names on the marks.** Row names beside their rows, series names at the line ends, values beside the marks in tabular figures at every width, each nearer its own mark than any other. No legend box; a short key of mark shapes stands in the plate only where shape, not position, carries a meaning. Small drawings from the kit may stand for the things counted.
- **A quiet axis.** Hairline gridlines at labelled values, one baseline, tick labels in type-2, no frame. A heavier rule marks a reference value alone (1×, the median) and carries its name.
- **Marks** take the measures in `MARK`; a figure sets no ink or measure of its own. A mark on a ratio or difference scale has a stem from the reference value, so the change is a length. A band is one flat tone (`C.band`); nothing is filled under a line. A published value, one read off a curve and one between published points are drawn as different marks.
- **Reading and selecting.** A mouse hover previews a row and leaving clears it; a click, a tap or Enter pins it (`rows({ hoverSelects: 'preview' })`), as the kit's naming does. The selected row stands on a flat band with its range drawn on the mark. Details are set in the plate's right column on the desktop layout and in `ctx.ui.infoCard` under the stage on narrower ones. A time marker is a hairline with a grip and its time on top, and a ringed dot with the value where it crosses each line. A published point is named with its value and source through `namer()` (rule 19).
- **The foot of the plate** holds the footnotes a chart must always show, then the source line (`sourceLine()`). A note on how the data were chosen goes to the figure's `caption:` in the draft.
- **Layouts.** Margins 36, 20 and 14 units. Desktop: the plot takes about two thirds, the details or readouts the right column. Tablet: the plot at full width, readouts under it in two columns. Phone: the plot, the per-series readout, any unit grid, then the foot, within about 1.3 screens. Text that shows in some states only is set where its absence leaves no hole.
- **Motion** (rule F). A step fades with `F.fade`, moves with `F.EASE.move` and draws a line in once (`line.drawIn`).

---

## 5. Decisions for single figures

- **ch01-gene-to-protein:** the sandbox chips are the primary path; free tapping of letters is secondary.
- **ch02-pattern-recognition:** tap and keyboard only, no dragging; sensor names are numbered badges on every screen size, with the names in a key.
- **ch12-resistance:** Host factors is a static trio; Nothing new to see is a short sequence that does not loop.

**Ideas without a figure of their own.** CD4 helpers: the ch05 hero and ch05-whole-team. Biomarkers (ch08): the text links back to ch06-tmb. Naked antibody mechanisms (ch09): ch03-antibody's "Target: cancer cell" toggle. Oncogene vs tumor suppressor: text, with ch09-wiring showing "stuck on".

---

## 6. Heroes, cover and vignettes

**Common spec** (the kit's `hero.js`; `ch01-hero` and `ch05-hero` are the references). A hero is one still picture of the chapter's idea, composed as a poster and not as a diagram on blank paper: a flat ground that is a colour, large shapes with colour in them, a few saturated accents, and depth from overlap and cropping. Its cells and molecules are the kit's, in the fuller tones the kit gives a hero.

- **One event.** The picture shows one event, found at once in every shape and in greyscale at 200 px. It is built in four planes, back to front: the ground, a far plane of scenery, the subject, and its accents.
- **Ground.** One flat colour (`focusHero({ ground })`), the same in all three shapes and in both page themes. `warm` (sand) goes under a subject whose largest shape is cool: blue, green, violet or plum. `cool` (the lymph's blue) goes under one whose largest shape is warm or pale: a sand body cell, an ochre B cell, an orange macrophage. The largest shape must read against the ground by its fill with its outline hidden: at least 0.04 apart in OKLab lightness, or of the opposite colour temperature.
- **Large shapes carry colour.** No large shape is the colour of the page round the picture, or it reads as a hole in the ground: a pale cell is given more of its own colour (`lift(cell, -0.015, 1.8)`). A platform cell, the large cell the event happens on, is drawn a step lighter than a subject in its own hue (`lift`), so that the cells on it stay the picture's darks. `faint` is not used in a hero.
- **Far plane.** Scenery that only sets the place is drawn with the kit's factories into `h.far`, which the kit prints in the ground's own colour, a few steps deeper (`recede`). Two or three cells in the lens and in the band, none in the thumb, at the subject's scale (`HERO.R`), placed by hand (`h.rim`), not spaced evenly round the edge. Each is cut decisively by the edge, with about half of it showing, or stands whole with air round it; never a sliver (`CROP`). The subject's large shapes may overlap far cells; molecules and signal dots keep off them, or they read as lying inside a cell.
- **Nuclei** sit off-centre. A disc centred in a disc reads as a target, one with a dot in its middle as an eye.
- **Line.** One fine contour per cell, `HERO.line(r)`. A hairline part that carries the picture (a receptor's stalk) is thickened until it holds in the thumb.
- **Signs.** No text and no interface glyphs: no "+" or "−" chip, verdict mark, arrow or dashed ring; no pattern on a subclone, which needs a key. The recognition ring (§4 rule 5) is the one sign kept, without its chip (`recognition({ chip: false })`), and the dock under it is drawn large enough to read without it. The cell's other receptors are smaller, three at most, so that the contact leads. A fit of two shapes is shown square on, upright on the page.
- **Accents.** Two or three saturated accents, small and at full strength: vermilion for what is recognized, the gold of receptor cups, payload green. Molecules of one kind are one colour at one strength. Dots that travel (cytokines) start on the sender's membrane, swell or close up on the way and stop short of the receiver's, so that a still shows which way they go.
- **The counter-case.** Where the idea is a fit, a misfit stands beside it, a clear gap between the two (none in the thumb, where it would read as bound). Where a signal adds to a recognition, the recognition is shown.
- **Three shapes, each composed.** CSS decides the shape and one module draws all three: the lens beside the title on wide pages, the 2:1 band under it on narrower ones, and the thumb in the previous chapter's Next card. Each has its own positions; none is a crop of another. Lens: the event in the middle half, off the centre; the largest shape may run off the plate where the gesture never goes, never through its nucleus. Band: the parts spread along the width, and nothing stands within 8 px of the top or bottom edge unless the edge cuts it. Thumb: the event only, with fewer receptors and dots. The subject and its gesture stay whole inside the frame in every shape.
- No text, no controls, `aria-hidden`. The draft's front matter sets `hero_stage: focus`.
- Nothing moves on its own. A hero may have one reader gesture (hovering or tapping the plate, or hovering or focusing the Next card) that moves the scene on springs; leaving returns to the key picture, which is also what reduced motion shows. A gesture never shows a cause that is not there: receptors that bind independently are shown binding independently.
- No hero repeats the cover's patrol and kill.

| Page | Ground | Key picture | What a gesture may play |
|---|---|---|---|
| ch01 | cool | A body cell rising from below with receptors on its surface; one fitting molecule docked upright at the top, a second on its way into the next receptor, and one of another shape hanging off a pocket it cannot enter. | Molecules docking, each in its own receptor while those already docked stay; all that the reader brought in let go on leaving. |
| ch02 | cool | A macrophage closing two arms of its membrane round a bacterium, with one it took earlier whole inside it and one in pieces; a neutrophil crawls past. | The cup closing round the bacterium. |
| ch03 | cool | B cells whose receptors have pockets of different shapes; an antigen seated in the one it fits, and that cell multiplied into a small clone with the same pocket. | The antigen finding its B cell, which divides. |
| ch04 | cool | An infected body cell, virions and peptides inside it, displays MHC class I, mostly with its own peptides and three viral ones. A killer T cell is docked on one viral peptide, with the recognition ring. | Moving the pointer round the cell rolls the T cell along it: it stands off the cell's own peptides and docks only on a viral one. |
| ch05 | warm | A helper T cell and a killer T cell docked on one dendritic cell, each on its own peptide–MHC with its own ring; cytokine dots in the helper's colour reach the killer, which has switched on. | The helper's signal reaching the killer, which activates. |
| ch06 | warm | In a lining of body cells seen from above, one cancer cell pinched in two, its daughters a shade apart, the neighbours pressed and bent round it. | The division. |
| ch07 | warm | Two cancer cells side by side: a killer T cell is docked on a neoantigen of one; the other shows no MHC. | The T cell checking the cells and passing the bare one. |
| interlude | warm | The history's three turns over a tumour: Coley's bacteria bound to nothing, drug antibodies on their antigens, a CAR T cell docked. | The turns arriving in order. |
| ch08 | warm | A killer T cell docked on a cancer cell and switched on, its granules massed at the contact; drug antibodies cap its PD-1, and PD-L1 stands free. | The drug arriving, PD-1 letting go of PD-L1, and the T cell turning from held back to attacking. |
| ch09 | warm | Drug antibodies hold a cancer cell's antigens by the ends of their arms; on its other side an engager, bound to a target of its own, holds a killer T cell by CD3. | The engager bringing the T cell in. |
| ch10 | warm | A CAR T cell bound to a cancer cell's antigen, beside its daughter: it has divided. | The binding, then the division. |
| ch11 | warm | A dendritic cell that has taken up vaccine particles and matured: long processes, and the vaccine's peptides in its MHC. | The uptake and the maturation. |
| ch12 | warm | Killer T cells leave a vessel in single file, one squeezing through its wall, and the first pushes in at the edge of a packed tumour nest: a cold tumour turning hot. | The file moving on, one cell after another. |

**The cover** (`home-hero`) is the header of the home page and owns the patrol and the kill. It is drawn in the heroes' language on the guide's one deep plate: deep Prussian, a tissue at night. Body cells in three planes show fragments of their own, low pale lids; a killer T cell's two-lobed receptor stands off such a lid with daylight between. One cancer cell, the subject, also shows a few unfamiliar fragments, vermilion knobs: there the same receptor closes, inside a thin cream recognition ring, and a lens opens from the contact on the two molecules themselves. In the kill the T cell flattens on its target, granules open into the contact, and it lets go whole while the cancer cell shrinks and breaks up. The cover is also the one plate that is lit, so that it draws the eye before it is read. The light is in the ground only: graded from a pool of lighter Prussian round the event to a darker edge, with a pool of plum round the living cancer cell that goes out as it dies, and a few large cells as tints of the ground behind everything, clear of the title and every name. It is the one hero that carries words: it names its cells and fragments. It plays patrol to recognition once when it comes into view and has a Play control for the kill and the clearing; reduced motion shows the still and steps by cuts. Its still is the site's share card (`tools/make-images.mjs`).

**The vignettes** (`home-vignette`), in the headers of the home page's three Parts, are three small heroes on the warm ground, each one relation and at most three things, without text, sign or motion: a dendritic cell holding a foreign peptide up to a T cell whose receptor has closed on it; a cancer cell and its daughter bulging out between body cells; a killer T cell, a drug antibody on its PD-1, on a cancer cell that is breaking up.

---

## 7. Honesty points to hold

1. **ch07-cycle THERAPIES, car-t status:** "approved in China (June 2026)", a regular approval, not a conditional one.
2. **One string per recent claim.** Every mention of the personalized mRNA vaccine's phase 3 result (int-timeline, ch06-antigen-kinds, ch07-cycle, ch11-four-fixes, ch11-personal-vaccine, ch12-combinations) says that it came after surgery, gives 82% against 70% at two years, and says "not yet approved". These strings live in `cycle-data.js` STATUS and are imported or copied verbatim. They change there, with a source, and nowhere else.
3. **Stylized numbers carry "Illustrative":** the counters of ch11-oncolytic, the meters of ch10-logic-gates, ch02-nk-missing-self, and ch05-thymus, where the tag stays visible during the AIRE-off run.
4. **ch03-clonal-selection mixes three sources** (B-cell field, mouse CD8 counts, human antibody timing). The disclosure stands *on the stage* under the chart, not only in a caption, and the count is titled "Killer T cells in mice (measured)".
5. **ch09-adc:** the bystander effect has a reach. Under T-DXd, a HER2-0 cell that touches no dying cell survives.
6. **ch10-logic-gates:** "Attack A" killing *every* healthy lung cell needs the "Illustrative" tag; on-target/off-tumor harm depends on how much antigen the cells carry.
7. **ch12-neoadjuvant step 6:** the relapse lane says "one possible course" on the stage.
8. **ch08-blockade:** the gauge always reaches "killing" with a drug. Keep the "Illustrative" tag visible and never animate a kill without a displayed neoantigen.
9. **Light-chain choices** are "≈325" in both ch03-vdj and ch03-numbers.
10. **ch08-tail:** the smoothing footnote and the "earlier trial" note remain visible on phones, not collapsed.
