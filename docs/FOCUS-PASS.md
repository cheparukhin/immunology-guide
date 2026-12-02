# Focus redraw: guide-wide pass

This plan redraws every figure stage in the Focus language (Polychromie palette, Jost type, flat shapes on a cream plate). Each figure keeps its steps, captions, facts and controls.

**The bar:** in blind judging, each figure is clearly more legible than the one it replaces, and is ranked ahead of it on looks as a picture on its own.

The work is on the `focus-redraw` branch, merged once every figure passes. The kit is `assets/js/focus/` (API in its `README.md`; dev pages `_focus-kit.html`, `_focus-roster.html`, `_focus-sprites.html`). The builder brief is `docs/BUILD.md`. Working files are under `explorations/redraw/`, which is untracked.

This is a working plan: it says what is built, what is next and how a batch runs. Its lasting rules are in `PLAN.md` §4, `DESIGN.md`, `ART.md`, `FIGURES.md`, `BUILD.md` and `FIGURE-AUDIT.md` §4. When the pass merges, this file is deleted.

## Decisions

1. **Dark theme.** The cream plate looks the same in both themes.
2. **Models.** Fable does what the whole set depends on: the kit and its colour tokens, kit curation, each figure's direction and prototype, the art direction of a set (heroes, charts), every judgement and every review of a change to a built figure. It works at xhigh, except judges, who work at high: a judge costs little there and was as reliable. Opus builds and fixes figures: xhigh for illustrated figures and heroes, high for charts and the small home figures. Content packets and accuracy reviews are Opus's, at high.
3. **Judging.** One independent Fable judge per figure compares it with the live one, A and B in random order, on three rankings: legibility, looks on its own, and fit in a guide of about 50 figures. A figure passes when it is first on legibility, clearly, and first on looks on its own; fitting the guide better does not make up for losing as a picture. A change to a built figure is judged against the built figure (Changes to built figures).
4. **Pacing.** No batch starts while the account's weekly usage is above 80%. The Fable limit runs out before the all-models one (the supervisor's own session draws on it too), so above 80% of the Fable limit only Opus work and judges start.
5. **Supervision.** One supervisor session per batch, started from this file. It manages and verifies; agents build.
6. **Hands-on figures.** Where a figure's idea is a fit or a force a reader can feel, the reader moves the part directly, with tap and keyboard equivalents (`BUILD.md`, Hands-on figures). `ch01-binding` is built this way; `ch09-bridge` and `ch10-build-a-car` are next. Stills cannot judge handling, so a hands-on figure also gets a Fable review by use (mouse, touch, tap and keyboard).
7. **Drug sign, dark-theme plate, page accent and control type.**
   - **Drug sign.** A drug antibody is the antibody's ochre with an ink outline and a dark hinge, in the deep umber of its label: the hinge strands at molecular scale, the stem of a Y at cell scale, the linker of a format with no hinge (`FIGURE-AUDIT.md` §4 rule 9).
   - **Dark-theme plate.** On the dark page the plate stays cream at full strength. It is never dimmed.
   - **Accent and control type.** The page accent is Prussian (`#13497E`; `#86AEDC` on the dark theme). A figure's label and controls are set in Jost, the kit's type, so a figure and its controls read as one object (`PLAN.md` §4, `DESIGN.md` §2).

## Scope

| Kind | Count | Built | Left |
|---|---|---|---|
| Illustrated figures | 41 | 32 | `ch06-typo-to-target`, `ch09-bridge`, `ch10-build-a-car`, `ch10-logic-gates`, `ch10-journey`, `ch10-crs`, `ch11-four-fixes`, `ch11-personal-vaccine`, `ch11-oncolytic` |
| Charts | 10 | 8 | `int-timeline` (five lanes: it needs its own direction), `ch06-antigen-kinds` (it draws cells: a full redraw) |
| Heroes | 13 | 13 | none |
| Home page | 4 | 0 | `home-hero`, `home-big-idea`, `home-vignette`, `home-window` |

Every built figure, hero and chart passed its blind comparison with the live one (decision 3) after its last change. Charts are restyled to the Charts passage of `FIGURE-AUDIT.md` §4, with `ch07-evidence` and `ch08-tail` as references; heroes are built to §6, with `ch01-hero` and `ch05-hero` as references.

**Set aside for the user: ten figures the model's safety filter stops.** Agents on Opus 5.5 that read these figures' content are stopped by its safeguards ("biology-research-adjacent work"), and automatic model switching is off: the nine illustrated figures left, and `ch06-antigen-kinds`. Their work is not retried or done another way until the user says how to proceed. `ch06-typo-to-target`, `ch09-bridge` and `ch11-four-fixes` have a states file and live shots but no packet; Chapter 10's four were not attempted (the chapter has tripped the filter before). The prose colour pass of Chapters 10 and 11 waits for the same reason. Builders, reviewers and judges were not stopped on any other figure, hero or chart of Chapters 6, 9, 10, 11 and 12.

Two kinds of figure cost about half again as much to build: canvas figures, which draw their crowds with the kit's `crowd()` (`ch10-crs`, `ch11-oncolytic`, `home-hero`, `ch06-antigen-kinds`), and the largest modules.

## What is next

1. **Directions for the six figures with packets** (`explorations/redraw/<id>/CONTENT.md`, states files and live shots exist): the four home-page figures and `int-timeline`. The home page is hand-written (`index.html`), so each builder also edits its figure's markup there.
2. **Kit curation** of the parts batch 8, the heroes and the charts drew locally (Kit backlog).
3. **`codex-review`** of everything since the tag `batch8-base`, from a detached worktree.
4. **Retrofits and kit faults** (Changes to built figures).
5. **The ten set-aside figures,** once the user has decided.
6. **Before the merge** (below).

## Batches

Three figures per batch, built in parallel; two or three batches may run side by side, since a workflow runs six agents at a time. Batches 1–7 built 21 figures three at a time; batch 8 built eight at once (`ch01-scale`, `ch06-clonal-evolution`, `ch09-humanization`, `ch09-adc`, `ch09-wiring`, `ch12-resistance`, `ch12-neoadjuvant`, `ch12-combinations`).

**Running a batch** (the supervisor):
1. Check usage (decision 4).
2. Merge `main` into the branch. Where `main` changed a figure that is already redrawn, keep the Focus module and carry the fact or caption change into its draft block.
3. Curate the kit for this batch: the parts its directions name. Fable does it. A part is copied into the kit as its figure draws it; the figure is switched to the kit's part only if every one of its shots stays byte-identical (`cmp`; shots do not vary between runs), and otherwise keeps its own copy. A part whose look changes is a change to built figures (below).
4. Run the per-figure pipeline for the three figures.
5. For each figure: `tools/measure-figures.mjs` and a page rebuild, an entry in `tools/states/_sheet.json`, the "Done for a figure" checks, and the set sheet (`node tools/set-sheet.mjs`, colour and greyscale) compared with the last one.
6. Commit, one commit per logical change, staging only the batch's own files. Never commit `explorations/` or `docs/aggregate/book-compare/`. Nothing is pushed unless the user asks.
7. Run `codex-review` from a detached worktree (`git worktree add --detach <dir> HEAD`; the untracked `explorations/` is over its file limit in the main checkout), with `--base` at the commit before the batch. Commit the fixes.
8. Amend this file: Scope, What is next, the kit backlog (builders' requests), and Budget if the batch's cost departed from it.

**Agents:**
- Pass model and effort on every agent call.
- An agent in a worktree starts from `main` without `tools/node_modules` or `explorations/`: have it reset to `focus-redraw`, symlink `tools/node_modules` from the main checkout, and use `explorations/` by absolute path. Bring its commits over by cherry-pick.
- No agent waits more than four minutes on one command (`BUILD.md`, Work cheaply).
- A fix or polish goes to a fresh agent as one numbered list, with the module's path and the states to reshoot. It is told to expect one pass.

**Working files** (untracked): `explorations/redraw/<id>/` holds a figure's `CONTENT.md`, `DIRECTION.md`, prototype, accuracy reviews and judge folders. `explorations/redraw/_scripts/` holds the last batch's workflow scripts to adapt (`b8-focus-packets-*.js`, `b8-focus-directions.js`, `b8-focus-build.js`, `b8-focus-polish-8.js`, `b8-focus-heroes-*.js`, `b8-focus-charts.js`, `b8-focus-prose-colours.js`), `judge-prep.py` (builds a blind A/B folder from any two sets of shots and records the order in `explorations/redraw/_order/`), `wf-summary.py` (a workflow's verdicts in build and live terms) and `prof.py` (cost per agent from transcripts). Shots go under `tools/out/`.

**Prose colour pass:** once a chapter's figures are built, one agent corrects every place where the chapter's text names a colour or an effect the redrawn figures no longer show. It is done for every chapter except 10 and 11, and found three places in all; a chapter is passed again only if a later figure changes what its text describes.

**Before the merge:**
- move the Focus palette from `.fig[data-stage="focus"]` to `:root` in `tokens.css` (its comment says how), and the control type from `.fig[data-stage="focus"]` to `.fig` in `figures.css`;
- full-site QA with `tools/check.mjs` and shots of every page in both themes, with Playwright's own Chromium installed (`tools/README.md`: the tools fall back to the system Chrome, whose shots differ by a few pixels);
- one blind judge pair on a sample of figures across the chapters;
- the documents checked against what was built.

## Per-figure pipeline

| Step | Who | Output |
|---|---|---|
| 1. Content packet | Opus, medium | `CONTENT.md`: steps, verbatim captions, facts, controls and states, from the draft's `:::figure` block, the prose around it and the live module. Design-neutral. Also the states file `tools/states/<id>.json` |
| 2. Direction and prototype | Fable, xhigh, one agent | `DIRECTION.md`: the subject of each state, what the picture must show for the state's outcome, what stays on the stage (`BUILD.md`, Words on the stage) and the layout per width. The prototype draws every key state to it as static pictures, at desktop and phone width; a new interaction is sketched working |
| 3. Early accuracy read | Opus, as an immunologist | the packet's facts and the direction and prototype checked against the chapter, before any code. The supervisor rules on each item at the end of `DIRECTION.md`; the builder follows the rulings |
| 4. Check | supervisor, and a blind Fable judge of the prototype's stills against the live shots | state by state, phone as closely as desktop: wherever the live figure makes a mechanism physical (a part that visibly fits or fails), the prototype shows it at least as directly, as a shape and not a label; and the prototype is the better-looking picture, with room round its subject. The judge's flaws go to the builder. One redo if the staging is weak or the looks are behind |
| 5. Build | Opus, xhigh | `assets/js/figures/<id>.js` on the kit, per `BUILD.md` and the direction; shots, compare shots against `main`, audit |
| 6. Accuracy review | Opus, as an immunologist | `ACCURACY.md`: numbered MUST-FIX and SHOULD-FIX items |
| 7. Fix | Opus, xhigh | the review's items applied in the module; caption changes in the draft; only the states a fix touches are reshot |
| 8. Verify | supervisor | "Done for a figure", below |
| 9. Judge | Fable, high | decision 3, after step 8. Each version's shots go with its own captions (the live one's from `main`'s draft, or from its module where the draft has none). A hands-on figure also gets its review by use (decision 6) |
| 10. Polish | Opus, xhigh | if legibility is short of "clearly" or looks is not first: one pass on the judge's points, step 8 again, then a fresh judge. After a clear verdict, a pass on the judge's concrete flaws is optional and takes five points at most; a longer list or a recomposed layout costs as much as a build |

**Done for a figure:**
- the audit passes at 360, 390, 768 and 1440 px on every state in the light theme, and on three states in the dark theme (the plate is the same in both);
- `tools/stepper-check.mjs` and `tools/check.mjs` are clean, and the console has no errors;
- every control has been tested with real input;
- every review item is applied, or rejected with a reason;
- the captions match the draft;
- the supervisor has looked at every key state, at phone width too, and agrees with the builder's "shown, not told" line for each (`BUILD.md`, Verify step 3);
- in greyscale at thumbnail size the subject of each key state can still be pointed to, and a state whose on-stage `words` count is far above the set's has a reason (`BUILD.md`, Words on the stage).

## Kit backlog

Parts that builders drew locally and asked for. An item moves into the kit at the curation before the first batch that wants it, then leaves this list.

- **The receptor on the class I groove** (`ch04-peptide-plus-groove`): `tcrTop` (the receptor's diagonal footprint on a `grooveTop`) and `contactSide` (its three contacts from the side). Wanted by `ch06-typo-to-target`.
- **Antigen processing** (`ch04-mhc1-pathway`): TAP with a viral plug, a cytosolic peptidase, fragments as bead strings, and the ER lumen. Wanted by `ch06-typo-to-target`.
- **Gene-expression parts** (`ch01-gene-to-protein`, on the kit's `dna.js`): a base tile with a shaped end (A a point and T or U its notch, G a knob and C its socket), a strand with the break mark (`dna.js` keeps its slashes private), a nuclear envelope with a pore, the ribosome's two subunits, tRNA, the release factor, the RNA polymerase clamp, amino-acid beads by class (their ± must stay apart from the signal chips), hemoglobin (one molecule, a fiber, molecules apart), a folded chain, a developing red cell, a sickled cell, and an in-stage choice card. Wanted by `ch06-typo-to-target`.
- **Antibody parts** (`ch03-antibody`): CDR loops on `igg`, paired hinge strands joined by disulfide bonds (`igg({ hinge: 'paired' })`; the kit's merged strand reads as one chain), a single heavy or light chain, the Fc receptor, complement (C1q, C3b, the pore) and a viral spike. Wanted by `ch09-humanization` and `ch09-adc`.
- **Tumour cells with neoantigen pins** (`ch07-immunoediting`): 0–4 pins on MHC class I, a hidden (hatched) look, a dividing form, and `cancerCell({ state: 'dividing', ang })`; a cell bursting, with debris shards (`ch04-cross-presentation`). Wanted by `ch06-clonal-evolution`, `ch06-antigen-kinds` and `ch11-oncolytic`.
- **Crowd tools** (`ch07-immunoediting`, `ch04-lymph-node-search`, `ch03-clonal-selection`): several crowd kinds named under one keyboard stop, with the name and gloss read per cell, including kinds that appear after `layout()`, and `names.remove(rec)`; keep-out masks that hold the crowd clear of labels; a placement check that covers the canvas ground and crowd. Wanted by `ch06-clonal-evolution`.
- **Shape fit and hands-on** (`ch01-binding`): a `ligand` that moves and morphs between a full knob, a half knob and a flat face; charge marks as bare strokes; the receptor's inner tail with its chip and a "bound for" bar; and the hands-on handling as one module (drag, tap-then-tap and keyboard on one piece, a staged try, a forgiving drop, a live close-up, scroll lock on the piece alone). Wanted by `ch09-bridge` and `ch10-build-a-car`.
- **Chapter 2 parts** (`ch02-pattern-recognition`, `ch02-inflammation`, `ch02-nk-missing-self`): the pattern-recognition sensors with token-shaped recesses (TLR, the ATP channel, RIG-I, cGAS and cGAMP, NLRP3, STING) and their tokens; layered epidermis, a small artery, capillary and venule wall with junctions, a nerve ending, selectin, PSGL-1, ICAM-1, integrins open and bent, a squeezing neutrophil, a spent mast cell, a closed lymph-capillary end with flap junctions; the KIR, NKG2D and MICA, a beam balance, and a docked NK cell (also drawn in `ch03-antibody`). Wanted by `ch11-oncolytic` (the sensors and interferons) and `ch10-crs` (the leaky vessel wall).
- **Macrophage parts** (`ch02-macrophage-spectrum`): `macrophage({ s })`, a continuous morph from the fight form to the repair form with an engulfing cup and phagosomes that hold a bacterium or its pieces; a blind-ended capillary sprout that grows; an MHC class II pin; an `apoptoticBody` with three chromatin fragments; a CSF-1 mark; interpolation between two `tone()`s. The `tam` and `neutrophil` tones are too close to share a scene at one emphasis (add the scene to `dev/palcheck.js`).
- **Receptor sockets** (`ch03-clonal-selection`): a receptor tip with a recess of its clone key's shape, a keyed epitope, and an antibody whose tips are sockets, for any figure that shows selection by fit.
- **Small parts:** a hatch fill, a share meter and a movable loupe source (`ch07-immunoediting`); a cytokine receptor, an anergy pause badge and the signal 3 cytokine mark (`ch04-three-signals`); a pause ring and a skipped-time mark (`ch04-lymph-node-search`); a loupe and magnifier connector that also works in column layouts (`ch04-mhc1-pathway`, `ch04-cross-presentation`); a seek-safe `drive()` and `resample()` for `motion.js` (`ch04-cross-presentation`).
- **Chapter 9 parts** (`ch09-wiring`, `ch09-adc`, `ch09-humanization`): EGFR, a growth factor, KRAS as a switch, relay proteins, a nuclear envelope and `blockMark`; an `adc()` with hinge or lysine sites, cleavable or plain linkers and up to eight payloads, a free payload, a protease, a lysosome, and an apoptotic cell that holds on a light ground; an origin per domain on `igg` (the `mouse` tone and hatch), short CDR loop sets, a word meter, and `ch03-antibody`'s paired hinge reconciled with the dark hinge. Wanted by `ch09-bridge`.
- **Scale parts** (`ch01-scale`): an enveloped virus without a capsid (club spikes, RNA granules), a hand and a finger, a skin-section mosaic, a bead field for amino acids, the ruler and the next-view frame; options on `tCell` (nucleus fraction, microvilli when large) and `bacterium` (envelope width), and a `yPin` bound by one arm tip.
- **Tissue and clones** (`ch06-clonal-evolution`, `ch06-hero`): a lining cell seen obliquely and in profile, a basement membrane with a breach, a share bar; `cancerCell({ hue, hatch })`, a dividing cell with a progress setting and a furrow, a tiled epithelium whose cells deform; `crowd` passing the agent to its name and gloss functions. Wanted by `ch06-typo-to-target` and `ch06-antigen-kinds`.
- **Cycle and resistance parts** (`ch12-combinations`, `ch12-resistance`, `ch12-neoadjuvant`): `link`, `spur`, `wallArc`, `wallRing`, a docked T cell and cancer cell pair, the interferon receptor with its JAK seats, a STAT mark, an NK pin, a capsule, a tilde verdict mark; clone locks and keyed peptide pins (also drawn in `ch08-two-brakes`), a removed site, a cut vessel, a time strip; `cycle-data.js` to take the new profile labels and mechanisms.
- **Hero parts** (the heroes): `rot` on `receptor()` and `ligand()`; an engulfing macrophage; a B-cell receptor socket; a dividing lymphocyte and a dividing CAR T cell that can be tweened; `healthyCell` with virions that can be placed, an outline option and a rotation; a lipid nanoparticle; a continuous maturity for `dendritic()`; a T cell squeezing through a wall gap and a `vessel()` with an opened junction; a streptococcus chain; `lw` and `nucleus` options on the cell factories (a hero's `refine` rewrites their DOM); the hero's ground as the stage background before mount; the two grounds in `dev/palcheck.js`.
- **Chart parts** (the charts): a helper for powers of ten (Jost lacks ⁰ and ⁴–⁹); an emphasis option in `unit-grid.js`; in `chart.js`'s `textBlock`, bold runs, no break at a non-breaking space, a link kept with the punctuation after it, and a cursor rule that skips text; a body map and a band meter (`ch08-side-effects`).

Faults to fix in the kit or the built figures:
- **Lymph node:** `lymphNode`'s inside test should follow the bean outline, not an ellipse, and follicles bulge past the capsule when `fr` is above about 0.2.
- **Namer:** a hit pad is its entity's bounding box, so a long diagonal shape or a wrapper round spread pins takes taps meant for its neighbours (`ch02-macrophage-spectrum`); a name card's hit pad over a seated peptide blocks the pockets under it, and the browser's focus outline on an SVG group includes its hidden children (`ch04-peptide-plus-groove`); a card picks its spot before it is pulled inside the stage, so it can land on the stage tags (`ch04-cross-presentation`, `ch04-lymph-node-search`); `namer()` needs an option to keep a card clear of given boxes (`ch05-exhaustion` moves its mark names out of a card's way locally).
- **Emphasis:** `chip()` has no emphasis option; `vessel()` draws its red cells at subject inside a context vessel; the dashed "off" ring and a dying cell are too weak to show an absence; `marks.js` keeps the old healthy-cell line colour; `ch07-tme` and `ch05-thymus` hard-code colours that should follow the tokens.
- **Drug labels:** a drug label's leader should end on the drug sign (rule 9): in `ch08-blockade`, `ch08-two-brakes`, `ch07-cycle` and `ch07-tme` it ends on the Fc or beside the molecule. `ch03-antibody`'s note under the controls and its name card describe a drug antibody as sand with an ink outline; both should name the dark hinge.
- **Namer, nested and hidden entities:** an outer entity's pad covers named entities nested in it, and a fully hidden entity keeps a stale pad (`ch12-neoadjuvant`, `ch06-clonal-evolution`).
- **Cells:** lytic granules sit at the leading edge of a crawling killer (`tCell({ state: 'activated' })`; wanted: `granules: 'rear'`); `killerT` draws granules only from a radius of 20; `macrophage()`'s row of vacuoles over the nucleus reads as a face; a coccus's three-lobed nucleoid reads as a triangle when small; `dendritic({ pins: true })` adds MHC class II, which reads as class I; `adc()` stops at six payloads; the shading of `receptor()` and `ligand()` turns with their rotation.
- **Tones:** the `tam` tone sits close to the neutrophils', and a judge read the tumour-associated macrophage of `ch02-macrophage-spectrum` as another kind of cell. It is a kit-wide colour change (Changes to built figures).
- **Controls:** the shared segmented control is 40 px high; a phone wants 44.

## Changes to built figures

A built figure changes in two ways: a kit-wide change (colour tokens, a shared part), or a retrofit of its own staging (`BUILD.md`, Retrofitting a built figure). Either is judged against the built figure, not the live one.

| Step | Who | Output |
|---|---|---|
| 1. Baseline | supervisor | every state of every affected figure, shot before the change (stage crop, desktop and phone, light), and the set sheet |
| 2. Change | Opus, xhigh, for a retrofit; Fable for a kit-wide change | on its own worktree branch. A retrofit starts from a Fable direction, as a new figure does. A kit-wide colour change is screened first with the label audit and `dev/palcheck.js` |
| 3. Review | Fable, high, alongside step 4 | a retrofit: a ledger of every on-stage sentence (kept, shortened, moved, cut), meaning, rules, behaviour and code. A kit change: the diff, with separation and contrast numbers before and after where colour changed. The reviewer gets the diff and the builder's list of moved and cut text, reads `BUILD.md` (Rules, Retrofitting) and `FIGURE-AUDIT.md` §4, and runs the audit and the controls itself |
| 4. Judge | Fable, high, blind | new against built on the same named states, each with its own captions, on the three rankings of decision 3. A kit-wide change: three or four figures per judge, plus one judge on the two set sheets. A part moved into the kit unchanged needs no judge: the reshoot must match the baseline |
| 5. Polish | Opus, xhigh | one pass on the judge's and the reviewer's points |
| 6. Second judge | a fresh judge, order swapped | whenever the first verdict on legibility was against the change, or for it only narrowly |

**Pass rule:** a change is merged only if, after the polish, no judge ranks the built figure ahead on legibility. If the second judge still does, the change is dropped or goes to the user.

**Retrofit candidates** (figures that draw nearly everything at subject, or whose context outweighs their subject): `ch03-antibody`, `ch04-three-signals`, `ch05-thymus`, `ch07-cycle` (its overview).

## Stop rules

- **A judged figure misses the bar** (not clearly more legible than the live one, or behind it on looks): it gets step 10. If the fresh judge still puts it short, Fable writes a new direction for the states that lost and the figure is rebuilt once; if that fails too, the figure is set aside for the user and the cause is fixed in the process before the next batch.
- **Weekly usage is above 80%:** no new batch starts. A batch cut off by the limit resumes from the workflow cache.

## Budget

Shares of one weekly limit (all models), measured on the batches built so far.

| Item | Share |
|---|---|
| A batch of three figures, with supervision and its checks | 9–13% |
| One figure in that batch | 3–4.5% |
| A kit curation | about 1% for one or two items; 10% for eleven with a ten-figure regression |
| A retrofit, with its review, two judges and a polish | about 3.5% |
| A kit-wide colour change, with its review and two rounds of judging | about 7% |
| A judge | under 0.1% |

Within a batch, builds take 40–55% of the spend, accuracy reviews and fixes 15–25%, the packet, direction, prototype and early read about 10%, and judges under 5%. Polish is the swing item: about 5% for two points per figure, 30% for lists of six to twelve. A build takes about 75 minutes when no agent waits past four minutes; a context re-read after a longer wait cost earlier batches about a quarter of their spend.

**Measured on batch 8's day** (one supervisor session; the two limits moved from 12% and 22% to 70% and 83%): eight directions with prototypes, eight builds with their reviews, fixes, one or two polish passes and judges, thirteen heroes and eight charts with their art direction, the drug-sign change, one retrofit, nineteen packets and the colour pass took about 58% of the all-models limit and about 61% of the Fable limit. A direction with its prototype is about 3–4% of the Fable limit; an art-direction pass for a set (heroes, charts, the drug sign) about 5–6%; a judge at high about 0.2%. A hero is about 0.5% of the all-models limit to build, and a chart restyle with its review, fix and judge about 1%.

**What remains** (estimates, shares of one weekly all-models limit):

| Item | Share |
|---|---|
| Home page (4) and `int-timeline`: directions, builds, polish | 15–20% |
| Kit curation of batch 8's, the heroes' and the charts' parts | 5–10% |
| `codex-review` fixes | 2–4% |
| Retrofits (four candidates) and the `tam` tone | 15–20% |
| The ten set-aside figures, if they can be built | 35–45% |
| Before the merge | 5–8% |
| **Total** | **about 45–60% without the set-aside figures, 80–105% with them** |

## Risks

- **Kit changes can break built figures.** The reshoot at each curation catches this.
- **Consistency across about 40 builders** rests on one builder brief, the rule that the kit comes first, curation before each batch, and the supervisor looking at every figure.
- **The branch drifts from `main`** while the prose and the live figures are still being edited. `main` has not been merged into the branch yet; merging before each batch keeps the drift small.
