# Focus redraw: guide-wide pass

This plan redraws every figure stage in the Focus language (Polychromie palette, Jost type, flat shapes on a cream plate). Each figure keeps its steps, captions, facts and controls.

**The bar:** in blind judging, each figure is clearly more legible than the one it replaces, and is ranked ahead of it on looks as a picture on its own.

The work is on the `focus-redraw` branch, merged once every figure passes. The kit is `assets/js/focus/` (API in its `README.md`; dev pages `_focus-kit.html`, `_focus-roster.html`, `_focus-sprites.html`). The builder brief is `docs/BUILD.md`. Working files are under `explorations/redraw/`, which is untracked.

This is a working plan: it says what is built, what is next and how a batch runs. Its lasting rules are in `PLAN.md` §4, `DESIGN.md`, `ART.md`, `FIGURES.md`, `BUILD.md` and `FIGURE-AUDIT.md` §4. When the pass merges, this file is deleted.

## Decisions

1. **Dark theme.** The cream plate looks the same in both themes.
2. **Models.** Fable, at xhigh, does what the whole set depends on: the kit and its colour tokens, kit curation, each figure's direction and prototype, every judgement and every review of a change to a built figure. Opus builds and fixes figures: xhigh for illustrated figures and heroes, high for charts and the small home figures. Content packets and accuracy reviews are Opus's, at high.
3. **Judging.** One independent Fable judge per figure compares it with the live one, A and B in random order, on three rankings: legibility, looks on its own, and fit in a guide of about 50 figures. A figure passes when it is first on legibility, clearly, and first on looks on its own; fitting the guide better does not make up for losing as a picture. A change to a built figure is judged against the built figure (Changes to built figures).
4. **Pacing.** No batch starts while the account's weekly usage is above 80%.
5. **Supervision.** One supervisor session per batch, started from this file. It manages and verifies; agents build.
6. **Hands-on figures.** Where a figure's idea is a fit or a force a reader can feel, the reader moves the part directly, with tap and keyboard equivalents (`BUILD.md`, Hands-on figures). `ch01-binding` is built this way; `ch09-bridge` and `ch10-build-a-car` are next. Stills cannot judge handling, so a hands-on figure also gets a Fable review by use (mouse, touch, tap and keyboard).
7. **Drug sign, dark-theme plate, page accent and control type.**
   - **Drug sign.** A drug antibody is the antibody's ochre with an ink outline and a dark hinge, in the deep umber of its label: the hinge strands at molecular scale, the stem of a Y at cell scale, the linker of a format with no hinge (`FIGURE-AUDIT.md` §4 rule 9).
   - **Dark-theme plate.** On the dark page the plate stays cream at full strength. It is never dimmed.
   - **Accent and control type.** The page accent is Prussian (`#13497E`; `#86AEDC` on the dark theme). A figure's label and controls are set in Jost, the kit's type, so a figure and its controls read as one object (`PLAN.md` §4, `DESIGN.md` §2).

## Scope

| Kind | Count | Modules | Treatment |
|---|---|---|---|
| Illustrated figures | 41 | the Batches table, plus the three pilots (`ch05-thymus`, `ch07-tme`, `ch08-blockade`) | redrawn from scratch |
| Charts | 10 | `ch01-census`, `ch03-numbers`, `ch06-antigen-kinds`, `ch06-tmb`, `ch07-evidence`, `ch08-tail`, `ch08-side-effects`, `ch11-hpv`, `ch12-ctdna`, `int-timeline` | restyled through `shared/chart.js` and the chart tokens, checked one by one; `ch06-antigen-kinds` draws cells, so its packet decides whether it needs a redraw |
| Heroes | 13 | `ch01-hero` … `ch12-hero`, `int-hero` (each placed twice, built once) | redrawn on the kit's `hero.js`; `ch04-hero` is built |
| Home page | 4 | `home-hero`, `home-big-idea`, `home-vignette`, `home-window` | redrawn |

Two kinds of figure cost about half again as much to build:
- **Canvas figures,** which draw their crowds with the kit's `crowd()`: `ch06-clonal-evolution`, `ch06-antigen-kinds`, `ch10-crs`, `ch11-oncolytic`, `home-hero`.
- **The largest modules:** `ch01-scale` and `ch06-clonal-evolution`.

## Batches

Three figures per batch, built in parallel; two batches may run side by side. Content packets and live shots exist for every figure of batches 8–13 outside Chapter 10 (`explorations/redraw/<id>/`).

| Batch | Figures | |
|---|---|---|
| 1 | `ch05-kill`, `ch05-brakes`, `ch08-two-brakes` | built |
| 2 | `ch05-exhaustion`, `ch05-whole-team`, `ch07-cycle` | built |
| 3 | `ch07-immunoediting`, `ch04-peptide-plus-groove`, `ch04-three-signals` | built |
| 4 | `ch04-mhc1-pathway`, `ch04-cross-presentation`, `ch04-lymph-node-search` | built |
| 5 | `ch03-antibody`, `ch03-vdj`, `ch03-clonal-selection` | built |
| 6 | `ch02-pattern-recognition`, `ch02-inflammation`, `ch02-nk-missing-self` | built |
| 7 | `ch02-macrophage-spectrum`, `ch01-gene-to-protein`, `ch01-binding` | built |
| 8 | `ch01-scale`, `ch06-typo-to-target`, `ch09-humanization` | next |
| 9 | `ch06-clonal-evolution`, `ch09-wiring`, `ch09-adc` | |
| 10 | `ch09-bridge`, `ch10-build-a-car`, `ch10-logic-gates` | |
| 11 | `ch10-journey`, `ch10-crs`, `ch11-four-fixes` | |
| 12 | `ch11-personal-vaccine`, `ch11-oncolytic`, `ch12-resistance` | |
| 13 | `ch12-combinations`, `ch12-neoadjuvant` | |
| 14–15 | heroes | |
| 16 | charts | |
| 17 | home page | |

**Running a batch** (the supervisor):
1. Check usage (decision 4).
2. Merge `main` into the branch. Where `main` changed a figure that is already redrawn, keep the Focus module and carry the fact or caption change into its draft block.
3. Curate the kit for this batch: the parts its directions name. Fable does it. A part is copied into the kit as its figure draws it; the figure is switched to the kit's part only if every one of its shots stays byte-identical (`cmp`; shots do not vary between runs), and otherwise keeps its own copy. A part whose look changes is a change to built figures (below).
4. Run the per-figure pipeline for the three figures.
5. For each figure: `tools/measure-figures.mjs` and a page rebuild, an entry in `tools/states/_sheet.json`, the "Done for a figure" checks, and the set sheet (`node tools/set-sheet.mjs`, colour and greyscale) compared with the last one.
6. Commit, one commit per logical change, staging only the batch's own files. Never commit `explorations/` or `docs/aggregate/book-compare/`. Nothing is pushed unless the user asks.
7. Run `codex-review` from a detached worktree (`git worktree add --detach <dir> HEAD`; the untracked `explorations/` is over its file limit in the main checkout), with `--base` at the commit before the batch. Commit the fixes.
8. Amend this file: the Batches table, the kit backlog (builders' requests), and Budget if the batch's cost departed from it.

**Agents:**
- Pass model and effort on every agent call.
- An agent in a worktree starts from `main` without `tools/node_modules` or `explorations/`: have it reset to `focus-redraw`, symlink `tools/node_modules` from the main checkout, and use `explorations/` by absolute path. Bring its commits over by cherry-pick.
- No agent waits more than four minutes on one command (`BUILD.md`, Work cheaply).
- A fix or polish goes to a fresh agent as one numbered list, with the module's path and the states to reshoot. It is told to expect one pass.

**Working files** (untracked): `explorations/redraw/<id>/` holds a figure's `CONTENT.md`, `DIRECTION.md`, prototype, accuracy reviews and judge folders. `explorations/redraw/_scripts/` holds the last batch's workflow scripts (`batch7-directions.js`, `batch7-build.js`) to adapt, `judge7-prep.py` (builds a blind A/B folder and records the order in `explorations/redraw/_order/`) and `prof.py` (cost per agent from transcripts). Shots go under `tools/out/`.

**Prose colour pass:** once a chapter's figures are built, one agent updates the colour names in that chapter's draft to the new palette.

**Before the merge:**
- move the Focus palette from `.fig[data-stage="focus"]` to `:root` in `tokens.css` (its comment says how), and the control type from `.fig[data-stage="focus"]` to `.fig` in `figures.css`;
- full-site QA with `tools/check.mjs` and shots of every page in both themes;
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
| 9. Judge | Fable, xhigh | decision 3, after step 8. Each version's shots go with its own captions (the live one's from `main`'s draft, or from its module where the draft has none). A hands-on figure also gets its review by use (decision 6) |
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

Faults to fix in the kit or the built figures:
- **Lymph node:** `lymphNode`'s inside test should follow the bean outline, not an ellipse, and follicles bulge past the capsule when `fr` is above about 0.2.
- **Namer:** a hit pad is its entity's bounding box, so a long diagonal shape or a wrapper round spread pins takes taps meant for its neighbours (`ch02-macrophage-spectrum`); a name card's hit pad over a seated peptide blocks the pockets under it, and the browser's focus outline on an SVG group includes its hidden children (`ch04-peptide-plus-groove`); a card picks its spot before it is pulled inside the stage, so it can land on the stage tags (`ch04-cross-presentation`, `ch04-lymph-node-search`); `namer()` needs an option to keep a card clear of given boxes (`ch05-exhaustion` moves its mark names out of a card's way locally).
- **Emphasis:** `chip()` has no emphasis option; `vessel()` draws its red cells at subject inside a context vessel; the dashed "off" ring and a dying cell are too weak to show an absence; `marks.js` keeps the old healthy-cell line colour; `ch07-tme` and `ch05-thymus` hard-code colours that should follow the tokens.
- **Drug labels:** a drug label's leader should end on the drug sign (rule 9): in `ch08-blockade`, `ch08-two-brakes`, `ch07-cycle` and `ch07-tme` it ends on the Fc or beside the molecule. `ch03-antibody`'s note under the controls and its name card describe a drug antibody as sand with an ink outline; both should name the dark hinge.
- **`ch02-macrophage-spectrum` on phones:** the "Helper T cell" label under its cell reads as a row heading, and the tumour signals sit far from the cancer cell.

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

**What remains** (estimates):

| Item | Share |
|---|---|
| Batches 8–13 (17 figures) | 70–80% |
| Canvas figures and the largest modules among them (4) | 5–10% more |
| Kit curation (about 9 rounds) | 10–50% |
| Heroes (12) | 20–30% |
| Charts (10) and home page (4) | 15–25% |
| Prose colour pass | 3–5% |
| Retrofits (four candidates) | 12–16% |
| Before the merge | 5–8% |
| **Total** | **about 140–225%** |

Curation is the widest range: keeping each round to the parts the next batch wants keeps it near the low end.

## Risks

- **Kit changes can break built figures.** The reshoot at each curation catches this.
- **Consistency across about 40 builders** rests on one builder brief, the rule that the kit comes first, curation before each batch, and the supervisor looking at every figure.
- **The branch drifts from `main`** while the prose and the live figures are still being edited. `main` has not been merged into the branch yet; merging before each batch keeps the drift small.
