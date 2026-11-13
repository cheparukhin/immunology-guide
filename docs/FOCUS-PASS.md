# Focus redraw: guide-wide pass

This plan redraws every figure stage in the Focus language (Polychromie palette, Jost type, flat shapes on a cream plate). Each figure keeps its steps, captions, facts and controls.

**The bar:** the three pilots (Figures 5.1, 7.4 and 8.1) met it, and every figure must too. A figure is more legible than the live one, clearly, in blind judging.

The evidence lives in `explorations/round6/focus-build/` (`NOTES.md`), which is untracked. The kit is `assets/js/focus/` (API: its `README.md`; dev pages `_focus-kit.html`, `_focus-roster.html`, `_focus-sprites.html`), and the builder brief is `docs/BUILD.md`.

This is a working plan. When the pass merges, its lasting rules will already be in `PLAN.md` §4, `DESIGN.md`, `ART.md`, `FIGURES.md`, `BUILD.md` and `FIGURE-AUDIT.md` §4, and this file is deleted.

## Decisions

Each has a default, which applies unless changed:

1. **Branch.** All work goes on a `focus-redraw` branch, merged once every figure passes. The alternative, merging chapter by chapter, would leave the live site in two styles for weeks.
2. **Dark theme.** The cream plates look the same in both themes, as dark stages do today. A dark Focus variant would double the palette and judging work.
3. **Models and effort.** Opus builds and fixes figures: xhigh for illustrated figures, heroes and the home-page hero; high for charts and the small home figures. Fable does the work the whole set depends on or that sets a direction: the shared kit and its colour tokens (kit curation included), each figure's direction (its staging spec and the prototype drawn to it: tried in batch 7, and recommended as the rule under Budget), and sketches of a new look or interaction before Opus builds it out. Fable at high judges every figure and reviews every change to a built figure. Content packets, which are extraction, stay with Opus.
4. **Judging.** Every figure is judged against the live one by one independent judge, A and B in random order, on three rankings: legibility, looks on its own, and fit in a guide of about 50 figures. (Batch 1 judged every figure with a swapped pair; batches 2 and 3 judged one figure each; through batch 6 looks was one ranking.) A change to a figure that is already built is judged against the built figure instead (Changes to built figures).
5. **Pacing.** No new batch starts while the account's weekly usage is above 80%, so other projects keep headroom.
6. **Supervision.** One supervisor session per batch, started from this file and the batch notes in `explorations/redraw/_scripts/`, so its context stays small.
7. **Hands-on figures.** Where a figure's idea is a fit or a force a reader can feel, the build lets the reader move the part directly (drag it into place and let go), beside the figure's controls and with keyboard and touch equivalents. `ch01-binding` (batch 7) was the first. A Fable review by use (mouse, touch, tap and keyboard) found the treatment worth giving to `ch09-bridge` and `ch10-build-a-car` on these terms: the reader's try is staged where they acted (the rest of the stage still and pale, the result timed or counted beside the part); the difference is felt during the gesture (a pull toward a fit, resistance on the way out), not only reported after it; a drop is forgiving (the nearest free target within half a pitch) and a miss says why on the stage; a named piece waits on a bench with a results row per kind; on touch a close-up shows what the finger covers; tap-then-tap and the keyboard do everything the drag does, each with its own instructions. Stills cannot judge this, so a hands-on figure gets that review by use beside its blind judge. The handling is local to `ch01-binding` and moves into the kit as one module before the next hands-on figure (Kit backlog).
8. **Drug sign, dark-theme plate, page accent and control type.** Mock-ups of the options are in `explorations/redraw/_mocks/` (untracked). Until one is chosen the current rules stand: `FIGURE-AUDIT.md` §4 rule 9, decision 2 above, and `PLAN.md` §4. The drug sign is settled before batch 8, the first with a drug figure.

## Scope

| Kind | Count | Modules | Treatment |
|---|---|---|---|
| Illustrated figures | 38 | listed under Batches | redraw from scratch |
| Charts | 10 | `ch01-census`, `ch03-numbers`, `ch06-antigen-kinds`, `ch06-tmb`, `ch07-evidence`, `ch08-tail`, `ch08-side-effects`, `ch11-hpv`, `ch12-ctdna`, `int-timeline` | restyle through `shared/chart.js` and the chart tokens, checked one by one; `ch06-antigen-kinds` draws cells, so its packet decides whether it needs a redraw |
| Heroes | 13 | `ch01-hero` … `ch12-hero`, `int-hero` (each is placed twice and built once) | redraw on the kit's `hero.js`; `ch04-hero` was its prototype |
| Home page | 4 | `home-hero`, `home-big-idea`, `home-vignette`, `home-window` | redraw |
| Pilots | 3 | `ch05-thymus`, `ch07-tme`, `ch08-blockade` | ported in Phase 0 |

**Two kinds of figure won't fit the measured hour per figure:**
- **Canvas figures,** which draw their crowds with the kit's `crowd()` (`sprites.js`): `ch04-lymph-node-search`, `ch06-clonal-evolution`, `ch06-antigen-kinds`, `ch07-immunoediting`, `ch10-crs`, `ch11-oncolytic`, `home-hero`.
- **The largest modules:** `ch01-scale` (1,856 lines) and `ch06-clonal-evolution` (1,722).

## Phase 0: foundation (once, on the branch)

**Kit** in `assets/js/focus/`, moved from `explorations/round6/focus-build/assets/js/focus/`:
- **The roster:** the guide's cell types, pathogens, compartments, molecule families and cell-scale signs, each at subject, context and faint emphasis on the roster sheet (`_focus-roster.html`), with the palette test ported as `dev/palcheck.js`. Parts it defers (clone keys, DNA and RNA, TAP, PAMPs, TLRs, NK receptors, Fas, BiTE) are added by the first batch that needs them, at kit curation.
- **Canvas sprites** for crowds, drawn with the same flat glyphs (`sprites.js`, `_focus-sprites.html`).
- **The hero kit** (`hero.js`), prototyped on `ch04-hero`.
- **What the pilot builders asked for:** tablet layouts (`desktop` 1152, `tablet` 600, `compact` 328), settable `dial`, `bar` and `tally`, a leader-target chooser (`nearestClear`), a naming helper (`namer()`), an animatable `tcr` lift (`setLift`), loupe labels at fixed pixel offsets, two-domain PD-L1 and B7 pins, and a silent chip.
- **Audit:** run at 768 px too, and `onArt` catches text on membranes, molecules and cells.

**Site:**
- Jost and Didact Gothic (with their OFL texts) are in `assets/fonts/`, declared in `fonts.css`.
- `tokens.css` holds the plate inks (`--fk-*`, `--font-focus`) and the Focus entity palette, scoped to `.fig[data-stage="focus"]` so figures not yet redrawn keep theirs.
- `figures.css` has the plate, the hairline frame, the `fk-*` type classes, and page tokens fixed to their light values on the plate.
- The build takes `stage: focus` and the front matter key `hero_stage:`, and reserves a Focus module's shape from its `layouts`.
- Charts take the plate's print inks and Jost through the chart tokens and `figures.css`.

**Pilots:**
- The three modules are ported into `assets/js/figures/`, with their states files in `tools/states/<id>.json`.
- Their caption and accuracy changes are in the `:::figure` blocks in `content/drafts/NN-*.md`, not in JS strings. Pages are built from the drafts by `tools/build-content.mjs`.
- The three pages are rebuilt.

**Documents, amended in place:**
- `aggregate/FIGURE-AUDIT.md` §4 is binding. It keeps its content rules:
  - a hidden cell shows no MHC cups, rather than empty cups on its surface;
  - the recognition ring;
  - attrition is shown in the scene;
  - real numbers are kept apart from stylized ones.

  The style rules are restated for Focus, as are §3 (shared parts) and §6 (heroes).
- `BUILD.md` is the Focus builder brief, adapted from the pilot workflow prompts.
- `PLAN.md` §4, `DESIGN.md` §2 and §8, `ART.md` (which points to the kit reference), and `FIGURES.md` where `ctx` and the stage contract changed.

**Tools:** `tools/shot.mjs` has the tablet viewport (768 × 1024; `--viewport all` is desktop, tablet and mobile), named states (`--states`, `--state`), `--crop figure|stage`, a compare mode against `main` (`--compare [ref]`), and the kit's label audit on every Focus figure.

**Gate:** the three ported figures pass the audit in the real chapter pages, at 390, 768 and 1440 px, in both themes, and the roster sheet reads cleanly. Run `codex-review` on the kit and the ports, then commit.

## Per-figure pipeline

| Step | Who | Output |
|---|---|---|
| 1. Content packet | Opus, medium | `explorations/redraw/<id>/CONTENT.md`: steps, verbatim captions, facts, controls and states, taken from the draft's `:::figure` block, the surrounding prose and the live module. Design-neutral; plus the states file `tools/states/<id>.json` |
| 1a. Direction | Fable | a short staging spec from the packet and the live shots: the subject of each state, what the picture must show for the state's outcome, what stays on the stage (`BUILD.md`, Words on the stage), and the layout idea per width. The prototype and the build work to it |
| 2. Prototype | Fable, the same agent as the direction (batch 7's trial; Opus at medium before it) | static key states at desktop and phone width, drawn to the direction, so the direction is tested by drawing it; a new interaction is sketched working. It sets the staging the build inherits |
| 3. Early accuracy read | Opus, immunologist | the packet's facts, the direction's rulings and the prototype's staging checked against the chapter, so content errors are fixed before any code exists. The supervisor rules on its items at the end of the direction, which the builder follows |
| 3a. Check | supervisor | compared with the live shots, state by state: wherever the live figure makes a mechanism physical (a part that visibly fits or fails), the prototype shows it at least as directly, as a shape rather than a label. A note that cuts a view names what carries that view's mechanism. One redo if the staging is weak |
| 4. Build | Opus, xhigh | `assets/js/figures/<id>.js` on the kit, per `docs/BUILD.md` and the direction; shots, compare shots against `main`, audit |
| 5. Accuracy review | Opus, immunologist | `explorations/redraw/<id>/ACCURACY.md` |
| 6. Fix | Opus, xhigh; a fresh agent unless the builder is still warm (idle under five minutes) | given the module's path, the numbered review items and the states to reshoot: fixes in the module; caption changes in the draft; only the states a fix touches are reshot |
| 7. Verify | supervisor | the checks under "Done for a figure" below |
| 8. Judge | one Fable judge (high), A/B order random | every figure, per decision 4 (three rankings); launched only after step 7; each version's shots go with its own captions (the live one's from `main`'s draft, or from its module where the draft has none). A hands-on figure also gets a Fable review by use (decision 7) |
| 9. Polish | Opus, xhigh; a fresh agent, as in step 6 | when the judge's legibility margin is short of "clearly": one pass on the judge's points, step 7 again, then a fresh judge. After a clear verdict, a pass on the judge's concrete flaws is optional and short: about five points at most. A longer list, or a recomposed layout, is a second build pass and costs like one (batch 7: 60 to 85 minutes each) |

**Done for a figure:**
- the audit passes at 390, 768 and 1440 px in both themes;
- `tools/stepper-check.mjs` and `tools/check.mjs` are clean, and the console has no errors;
- every control has been tested with real clicks;
- every review item is applied, or rejected with a reason;
- the captions match the draft;
- the supervisor has looked at every key state, at phone width too, and agrees with the builder's "shown, not told" line for each (`BUILD.md`, Verify step 3);
- in greyscale at thumbnail size the subject of each key state can still be pointed to, and a state whose on-stage `words` (the audit's count) is far above the set's has a reason (`BUILD.md`, Words on the stage).

## Batches

Three figures run in parallel per batch, which is the measured unit. After each batch:
1. **Kit curation:** parts that recur move into the kit, every figure built so far is reshot to catch regressions, and the set sheet (`node tools/set-sheet.mjs`, colour and greyscale) is compared with the last one.
2. `codex-review`.
3. One commit on the branch.
4. Merge `main` into the branch.
5. Check usage before the next launch.

**Kit backlog** (asked for by builders; an item lands at the curation before the first batch that needs it, then leaves this list):
- **The receptor on the class I groove** (`ch04-peptide-plus-groove`): `tcrTop` (the receptor's diagonal footprint on a `grooveTop`) and `contactSide` (its three contacts from the side). Wanted by `ch06-typo-to-target`.
- **Tumour cells with neoantigen pins** (`ch07-immunoediting`): 0–4 pins on MHC class I, a hidden (hatched) look, a dividing form, and `cancerCell({ state: 'dividing', ang })`; a cell bursting, with debris shards (`ch04-cross-presentation`). Wanted by `ch06-clonal-evolution`, `ch06-antigen-kinds` and `ch11-oncolytic`.
- **Antigen processing** (`ch04-mhc1-pathway`): TAP with a viral plug, a cytosolic peptidase, fragments as bead strings, and the ER lumen. Wanted by `ch06-typo-to-target`.
- **Crowd tools** (`ch07-immunoediting`, `ch04-lymph-node-search`, `ch03-clonal-selection`): several crowd kinds named under one keyboard stop, with the name and gloss read per cell, including kinds that appear after `layout()`, and `names.remove(rec)`; keep-out masks that hold the crowd clear of labels; a placement check that covers the canvas ground and crowd. Wanted by `ch03-clonal-selection` and `ch06-clonal-evolution`.
- **Small parts:** a hatch fill, a share meter and a movable loupe source (`ch07-immunoediting`); a cytokine receptor, an anergy pause badge and the signal 3 cytokine mark (`ch04-three-signals`); a pause ring and a skipped-time mark (`ch04-lymph-node-search`); a loupe and magnifier connector that also works in column layouts (`ch04-mhc1-pathway`, `ch04-cross-presentation`); a seek-safe `drive()` and `resample()` for motion.js (`ch04-cross-presentation`).
- **Antibody parts** (`ch03-antibody`): CDR loops on `igg`, paired hinge strands joined by disulfide bonds (`igg({ hinge: 'paired' })`; the kit's merged strand reads as one chain), a single heavy or light chain, the Fc receptor, complement (C1q, C3b, the pore) and a viral spike. Wanted by `ch09-humanization` and `ch09-adc`.
- **Gene-expression parts** (`ch01-gene-to-protein`, on the kit's `dna.js`): a base tile with a shaped end (A a point and T or U its notch, G a knob and C its socket), a strand with the break mark (`dna.js` keeps its slashes private), a nuclear envelope with a pore, the ribosome's two subunits, tRNA, the release factor, the RNA polymerase clamp, amino-acid beads by class (their ± must stay apart from the signal chips), hemoglobin (one molecule, a fiber, molecules apart), a folded chain, a developing red cell, a sickled cell, and an in-stage choice card. Wanted by `ch06-typo-to-target`.
- **Macrophage parts** (`ch02-macrophage-spectrum`): `macrophage({ s })`, a continuous morph from the fight form to the repair form with an engulfing cup and phagosomes that hold a bacterium or its pieces; a blind-ended capillary sprout that grows; an MHC class II pin; an `apoptoticBody` with three chromatin fragments; a CSF-1 mark; interpolation between two `tone()`s. The `tam` and `neutrophil` tones are too close to share a scene at one emphasis (add the scene to `dev/palcheck.js`).
- **Shape fit and hands-on** (`ch01-binding`): a `ligand` that moves and morphs between a full knob, a half knob and a flat face; charge marks as bare strokes; the receptor's inner tail with its chip and a "bound for" bar; and the hands-on handling as one module (drag, tap-then-tap and keyboard on one piece, a staged try, a forgiving drop, a live close-up, scroll lock on the piece alone; decision 7). Wanted by `ch09-bridge` and `ch10-build-a-car`.
- **Receptor sockets** (`ch03-clonal-selection`): a receptor tip with a recess of its clone key's shape, a keyed epitope, and an antibody whose tips are sockets, for any figure that shows selection by fit.
- **Lymph node fixes** (`ch03-clonal-selection`): `lymphNode`'s inside test should follow the bean outline, not an ellipse, and follicles bulge past the capsule when `fr` is above about 0.2.
- **Chapter 2 parts** (`ch02-pattern-recognition`, `ch02-inflammation`, `ch02-nk-missing-self`): the pattern-recognition sensors with token-shaped recesses (TLR, the ATP channel, RIG-I, cGAS and cGAMP, NLRP3, STING) and their tokens; layered epidermis, a small artery, capillary and venule wall with junctions, a nerve ending, selectin, PSGL-1, ICAM-1, integrins open and bent, a squeezing neutrophil, a spent mast cell, a closed lymph-capillary end with flap junctions; the KIR, NKG2D and MICA, a beam balance, and a docked NK cell (also drawn in `ch03-antibody`). Wanted by `ch11-oncolytic` (the sensors and interferons) and `ch10-crs` (the leaky vessel wall).
- **Namer issues:** a hit pad is its entity's bounding box, so a long diagonal shape or a wrapper round spread pins takes taps meant for its neighbours (`ch02-macrophage-spectrum`); a name card's hit pad over a seated peptide blocks the pockets under it, and the browser's focus outline on an SVG group includes its hidden children (`ch04-peptide-plus-groove`); a card picks its spot before it is pulled inside the stage, so it can land on the stage tags (`ch04-cross-presentation`, `ch04-lymph-node-search`).

- **Emphasis gaps** (the retrofits of `ch02-nk-missing-self` and `ch05-exhaustion`; the colour pass): an emphasis option on `chip()`; `vessel()` draws its red cells at subject inside a context vessel; the dashed "off" ring and a dying cell are too weak to show an absence; `marks.js` keeps the old healthy-cell line colour; `ch07-tme` and `ch05-thymus` hard-code colours that should follow the tokens.
- **Name cards:** an option on `namer()` to keep a card clear of given boxes (`ch05-exhaustion` moves its mark names out of a card's way locally).
- **Phone-only states:** `ch05-kill` and `ch08-two-brakes` have states that cannot run at desktop width; give them the states-file key `"viewports"` (`tools/README.md`) at the next curation, so their desktop runs report ok.

**Order:** the chapters around the pilots come first, because the kit already has their vocabulary. Then chapters 4 → 1, which extend the kit from molecules out to the cell roster. Then the rest.

| Batch | Figures |
|---|---|
| 1 (calibration, all judged) | `ch05-kill`, `ch05-brakes`, `ch08-two-brakes` |
| 2 | `ch05-exhaustion`, `ch05-whole-team`, `ch07-cycle` |
| 3 | `ch07-immunoediting`, `ch04-peptide-plus-groove`, `ch04-three-signals` |
| 4 | `ch04-mhc1-pathway`, `ch04-cross-presentation`, `ch04-lymph-node-search` |
| 5 | `ch03-antibody`, `ch03-vdj`, `ch03-clonal-selection` |
| 6 | `ch02-pattern-recognition`, `ch02-inflammation`, `ch02-nk-missing-self` |
| 7 | `ch02-macrophage-spectrum`, `ch01-gene-to-protein`, `ch01-binding` |
| 8 | `ch01-scale`, `ch06-typo-to-target`, `ch09-humanization` |
| 9 | `ch06-clonal-evolution`, `ch09-wiring`, `ch09-adc` |
| 10 | `ch09-bridge`, `ch10-build-a-car`, `ch10-logic-gates` |
| 11 | `ch10-journey`, `ch10-crs`, `ch11-four-fixes` |
| 12 | `ch11-personal-vaccine`, `ch11-oncolytic`, `ch12-resistance` |
| 13 | `ch12-combinations`, `ch12-neoadjuvant` |
| 14–15 | heroes |
| 16 | charts |
| 17 | home page |

**Prose colour pass:** once a chapter's figures are done, one agent updates that chapter's draft. The drafts name colours about 450 times, and those names must match the new palette.

**Before the merge:**
- move the Focus palette from `.fig[data-stage="focus"]` to `:root` in `tokens.css` (its comment says how);
- full-site QA with `tools/check.mjs` and shots of every page in both themes;
- one blind judge pair on a sample of figures across the chapters;
- the documents checked against what was built.

## Changes to built figures

A built figure changes after its batch in two ways: a kit-wide change (colour tokens, a shared part), or a retrofit of its own staging (`BUILD.md`, Retrofitting a built figure). Either is judged against the built figure, not the live one.

| Step | Who | Output |
|---|---|---|
| 1. Baseline | supervisor | every state of every affected figure, shot before the change (stage crop, desktop and phone, light) |
| 2. Change | Opus, xhigh, for a retrofit; Fable for a kit-wide change | on its own worktree branch; for a kit-wide colour change, screened first with the label audit and `dev/palcheck.js`, whose tone checks score the drawn `tone()` values per scene |
| 3. Review | Fable, high, at the same time as step 4 | a retrofit: a ledger of every on-stage sentence (kept, shortened, moved, cut), meaning, rules, behaviour and code. A kit change: the diff, with separation and contrast numbers before and after. The reviewer is handed the diff and the builder's own list of moved and cut text, reads only `BUILD.md` (Rules, Retrofitting) and `FIGURE-AUDIT.md` §4 beyond them, and runs the audit and the controls itself |
| 4. Judge | Fable, high, blind | new against built on the same named states, A and B in random order, each with its own captions; the three rankings of decision 4. A kit-wide change: three or four figures per judge, plus one judge on the two set sheets |
| 5. Polish | Opus, xhigh; a fresh agent unless the builder is still warm (idle under five minutes) | one pass on the judge's and the reviewer's points, sent as one numbered list. The message says to expect exactly one pass and to reshoot only the states it touches until the final run for the judges |
| 6. Second judge | a fresh judge, order swapped | whenever the first verdict was against the change, or for it only narrowly, on legibility |

**Pass rule:** a change is merged only if, after the polish, no judge ranks the built figure ahead on legibility. If the second judge still does, the change is dropped or goes to a decision.

**Retrofit candidates,** from the set sheet and the colour pass: figures that draw nearly everything at subject, or whose context outweighs their subject: `ch03-antibody` (after decision 8, since the antibody's own tone is part of it), `ch04-three-signals`, `ch05-thymus`, `ch07-cycle` (its overview). A retrofit starts from a Fable direction (decision 3), as a new figure does: `ch05-exhaustion` took five builder passes without one, and passed once its function tables and release tally were kept as pictures and its cells held one size and one tone per state.

## Stop rules

- **A judged figure that is not clearly more legible than the live one:** stop, find out why, and fix the process before the next batch. The figure gets step 9; if the fresh judge still isn't clear, the pass stops for a decision.
- **Weekly usage above the pacing threshold:** start no new batch. A batch cut off by the limit resumes from the workflow cache.
- **After batch 1:** re-estimate the budget from the usage before and after the batch, and report it before batch 2.

## Budget

Shares of one weekly limit (all models).

**The measured anchors:**
- Phase 0 used about 15% of a weekly limit.
- Batch 1 used about 20%: three figures through the whole pipeline (packets, prototypes with one redo, xhigh builds, accuracy reviews, fixes, a polish pass on the judges' points), six judges, supervision and `codex-review`.
- Batch 2 used about 12.5%: packets and prototypes (about 3.5%), then three xhigh builds, accuracy reviews, fixes and one judge pair (about 9%), with supervision. No prototype needed a redo.
- Batch 3 used about 8% after its packets and prototypes (prepared the week before): three xhigh builds, accuracy reviews, fixes and one judge pair (about 7%), then a polish pass and a fresh judge pair for the figure judged short of "clearly" (about 1%).
- Batch 4 used about 10% after its packets and prototypes: three xhigh builds (5 h, 75 min and 2¼ h), accuracy reviews, fixes and one judge per figure. That figure includes another session's polish of four figures run at the same time, so batch 4's own share was somewhat less. All three judges found the build clearly more legible, and none needed a polish pass.
- Batch 5 used about 9%: packets and prototypes (about 1.5%), three xhigh builds of 2–3.5 h with accuracy reviews, fixes and one judge each (about 7%), and a short polish pass on the judges' concrete points (about 1%). All three judges found the build clearly more legible and clearly better looking.
- Batch 6 used about 8%: three xhigh builds of 3–5 h with accuracy reviews, fixes and one judge each, and a short polish pass on the judges' points. All three judges found the build clearly more legible and narrowly better looking. Batch 7's packets and prototypes (about 1.5%) ran at the end of the same week.
- Batch 7 used about 13% by the usage readings, with its supervisor and a one-item kit curation (about 0.5%) included; its packets (and Opus prototypes that the trial replaced) ran the week before. By agent spend on one price basis it cost a quarter more per figure than batch 6: Fable directions with prototypes 7%, the early accuracy read 1%, three xhigh builds of 71 to 78 minutes 40%, accuracy reviews and fixes 14%, four judges and a review by use 4%, and three polish passes 31%. All three judges found the build clearly more legible, narrowly better looking and clearly the better fit, and a second judge of `ch02-macrophage-spectrum` on phones alone agreed on legibility after its phone layout was recomposed.
- After each batch, the checks, `codex-review` and their fixes used about 2%. The kit curation after batch 1 used about 2%; the one after batch 2 used about 10% (eleven items, a chart port, the cycle data and a ten-figure regression at three widths); the two before batches 4 and 5, of two items each, about 1% or less.
- Each build took 1 h 50 min to 3 h 30 min. The pilots took about an hour, with two layouts and two audit widths; the builds now have three layouts, four audit widths and both themes.
- The set review used about 27%: the set-level tools (about 2%), a kit-wide colour change with its review and two rounds of judging (about 7%), four retrofits, each with a review, two judges and a polish pass (about 3.5% each; `ch05-exhaustion` needed three more passes before it was merged), and mock-ups for decision 8 (about 1.5%).
- Where the batches' spend went (batches 1–6, by price): builds 54%, fixes 20%, prototypes 6%, packets 4%, accuracy reviews 3%, judges 2%, with the supervisor session about 9% on top. About a quarter of it was context re-read after waits longer than five minutes, which `BUILD.md` (Work cheaply) now rules out.

From batch 4 each figure gets one judge (a Fable judge costs about the same as an Opus one did: under 0.1% of a weekly limit). That puts a batch at about 12–14%, or about 4–4.5% per figure, before its checks and curation.

**The batch 7 trial: Fable directions and prototypes.** Compared with batch 6 on the same price basis (agent transcripts, `explorations/redraw/_scripts/prof.py`):
- **Cost.** A Fable direction with its prototype took 20 to 25 minutes and cost about half again what an Opus prototype did (about 3% of a figure more). Up to the first verdict a batch 7 figure cost about an eighth less than a batch 6 one, but that saving is the four-minute wait rule (batch 6 lost about a third of its build and fix spend to context re-read after long waits; batch 7 lost none). With those re-reads taken out, batch 7's builds cost about a quarter more than batch 6's, for larger figures (a simulation with a hands-on part, and the guide's largest stepper), and took half the time.
- **Polish rounds.** One per figure in both batches. Batch 7's were longer (six, six and twelve points against two each) and are why its figures cost more in total: a phone layout recomposed, and the hands-on try restaged after its review.
- **Judge margins.** The same as batch 6's: legibility clearly, looks narrowly, for all three.
- **What the direction changed.** Each first prototype had a staging fault that a judge would have marked down (a subject that did not lead, a fit shown only in a loupe, a different picture per state); each Fable prototype removed it before any code, and the early accuracy read then caught three errors on paper (PD-L1 drawn against the slider, a transcription bubble over the whole gene, look-alikes shown as fully making up for fit). No prototype needed a redo and no builder departed from its direction's staging.
- **Recommendation.** Keep both as the rule, written and drawn by one Fable agent: the direction is cheap, and it moves the staging decisions and the accuracy rulings ahead of the build. It did not lower the cost of a figure or lengthen a judge's margin in this batch, so it is kept for what it prevents, not for a saving. What it leaves open is the phone and tablet: two of three directions drew one phone state and no tablet, and the judges' main flaws were on phones. A direction should draw every key state at phone width, and the supervisor's check should weigh the phone as it does the desktop.

| Item | Share | Basis |
|---|---|---|
| Phase 0 | 15% | measured |
| Batch 1 (3 figures) | 20% | measured |
| Batches 2–13 (35 illustrated figures) | 140–170% | batch 2, with a margin |
| Canvas figures and the largest modules (6 of the 35) | 15–25% | estimate: about half again on their builds |
| Heroes (13) | 20–30% | estimate, scaled by batch 1's overrun on the old estimates |
| Charts (10) and home page (4) | 15–25% | estimate, scaled the same way |
| Prose colour pass | 3–5% | estimate |
| Retrofits of built figures (four candidates) | 12–16% | measured: about 3.5% each |
| Checks, kit curation and regression shots (11 more rounds) | 40–90% | measured: about 2% of checks plus 2–10% of curation per round |
| Before the merge (QA, judge sample, documents) | 5–8% | estimate |
| **Total** | **about 290–410%** | |

That is about **2.9–4.1 weekly limits**, or roughly four more weeks at the 80% pacing threshold. Curation is the swing item: keeping each round to the parts the next batch needs keeps it near the low end.

## Risks

- **The live-site accuracy fixes** (a separate task on `main`) touch the three pilot modules and their drafts. When merging `main` into the branch, keep the Focus modules and the drafts' new captions.
- **Kit changes can break built figures.** The regression reshoot after each batch catches this.
- **Consistency across about 40 builders.** It rests on:
  - one builder brief;
  - the rule that the kit comes first: no local copies of a part the kit has;
  - kit curation after each batch;
  - the supervisor looking at every figure.
- **The branch drifts from `main`** while the prose is still being edited. Merging `main` after each batch keeps the drift small.
