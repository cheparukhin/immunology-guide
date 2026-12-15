# Focus redraw: guide-wide pass

This plan redraws every figure stage in the Focus language (Polychromie palette, Jost type, flat shapes on a cream plate). Each figure keeps its steps, captions, facts and controls. The page around the figures is set in the same paper and type (decision 7).

**The bar:** in blind judging, each figure is clearly more legible than the one it replaces, and is ranked ahead of it on looks as a picture on its own.

The work is on the `focus-redraw` branch. `main`, which the live site is built from, is fast-forwarded to it whenever the user releases a batch. Every figure is built and has passed its judge; the pass closes with the steps under Before the merge. The kit is `assets/js/focus/` (API in its `README.md`; dev pages `_focus-kit.html`, `_focus-roster.html`, `_focus-sprites.html`). The builder brief is `docs/BUILD.md`. Working files are under `explorations/redraw/`, which is untracked.

This is a working plan: it says what is built, what is next and how a batch runs. Its lasting rules are in `PLAN.md` §4, `DESIGN.md`, `ART.md`, `FIGURES.md`, `BUILD.md` and `FIGURE-AUDIT.md` §4. When the pass merges, this file is deleted.

## Decisions

1. **Dark theme.** The cream plate looks the same in both themes.
2. **Models.** Fable does what the whole set depends on: the kit and its colour tokens, kit curation, each figure's direction and prototype, the art direction of a set (heroes, charts), every judgement and every review of a change to a built figure. It works at xhigh, except judges, who work at high: a judge costs little there and was as reliable. Opus builds and fixes figures: xhigh for illustrated figures and heroes, high for charts and the small home figures. Content packets and accuracy reviews are Opus's, at high. The figures whose content Claude's safeguards stop it from reading are built by Gemini (The figures Gemini builds, below); Fable still judges their shots, and Opus fixes their layout and handling from the module and the shots alone.
3. **Judging.** One independent Fable judge per figure compares it with the live one, A and B in random order, on three rankings: legibility, looks on its own, and fit in a guide of about 50 figures. A figure passes when it is first on legibility, clearly, and first on looks on its own; fitting the guide better does not make up for losing as a picture. A change to a built figure is judged against the built figure (Changes to built figures).
4. **Pacing.** No batch starts while the account's weekly usage is above 80%. The Fable limit runs out before the all-models one (the supervisor's own session draws on it too), so above 80% of the Fable limit only Opus work and judges start.
5. **Supervision.** One supervisor session per batch, started from this file. It manages and verifies; agents build.
6. **Hands-on figures.** Where a figure's idea is a fit or a force a reader can feel, the reader moves the part directly, with tap and keyboard equivalents (`BUILD.md`, Hands-on figures). `ch01-binding`, `ch09-bridge` and `ch10-build-a-car` are built this way. Stills cannot judge handling, so a hands-on figure also gets a Fable review by use (mouse, touch, tap and keyboard).
7. **Drug sign, dark-theme plate and page style.**
   - **Drug sign.** A drug antibody is the antibody's ochre with an ink outline and a dark hinge, in the deep umber of its label: the hinge strands at molecular scale, the stem of a Y at cell scale, the linker of a format with no hinge (`FIGURE-AUDIT.md` §4 rule 9).
   - **Dark-theme plate.** On the dark page the plate stays cream at full strength. It is never dimmed.
   - **Page style.** The page is made of the plates' paper and type: a warm paper ground, Jost for every heading and all interface text, Source Serif 4 for the reading text, square panels held by a hairline, and no shadows, glows or gradients. The dark page keeps its navy ground, with type and hairlines in the plates' cream. The accent is Prussian (`#13497E`; `#86AEDC` on the dark theme) and marks links and the current state (`PLAN.md` §4, `DESIGN.md` §1–2). Blind judges chose it over the earlier page (Fraunces headings, Inter interface text, white rounded cards, a glow behind the header) in both themes, clearly on unity with the figures and overall, narrowly on reading and looks; over serif headings on the same paper; and over warm and charcoal dark grounds, which broke at the home cover. A stage keeps the page values it was drawn with (pinned in `tokens.css`), so the old stages, which only the dev samples still use, look as they did.

## Scope

| Kind | Count | Built | Left |
|---|---|---|---|
| Illustrated figures | 41 | 41 | none |
| Charts | 10 | 10 | none |
| Heroes | 13 | 13 | none |
| Home page | 4 | 4 | none |

Every figure, hero and chart (68 of 68) passed its blind comparison with the live one (decision 3) after its last change. Charts are restyled to the Charts passage of `FIGURE-AUDIT.md` §4, with `ch07-evidence` and `ch08-tail` as references; heroes are built to §6, with `ch01-hero` and `ch05-hero` as references; the home page's cover and vignettes follow the two passages after §6's table. The home page is hand-written (`index.html`): its figures' markup and reserved heights are edited there.

**Ten figures were Gemini's to build.** Claude agents that read these figures' content are stopped by the model's safeguards ("biology-research-adjacent work"). By the user's decision they were built by Gemini 4 Neon through the Antigravity CLI (The figures Gemini builds, below): `ch06-typo-to-target`, `ch06-antigen-kinds`, `ch09-bridge`, `ch11-four-fixes`, `ch11-personal-vaccine`, `ch11-oncolytic`, and Chapter 10's four, `ch10-build-a-car`, `ch10-journey`, `ch10-crs` and `ch10-logic-gates`. All ten passed. Builders, reviewers and judges were not stopped on any other figure, hero or chart of Chapters 6, 9, 10, 11 and 12.

Two kinds of figure cost about half again as much to build: canvas figures, which draw their crowds with the kit's `crowd()`, and the largest modules.

## What is next

Every figure is built and released to the live site, and the fixes that were owed on the ten figures Gemini built are done: the review by use of `ch09-bridge`, a polish of each of the ten on its judges' defects, and the prose colour pass of Chapters 6, 9, 10 and 11 (The figures Gemini builds, below). They are released too.

What is left is **closing the pass** (Before the merge, below): the checks there that later changes have made due, then the clean-up listed under it, when the user decides on it. The Antigravity account's weekly Gemini limit, of which the user keeps a fifth in reserve, resets on 21 December at 19:05 UTC and has 4% left: the user released it in full twice this week, to finish Chapter 10's four figures and then for these fixes.

The faults listed under the Kit backlog are improvements to built figures, not conditions of the merge.

## The figures Gemini builds

The per-figure pipeline (below) holds for these figures, with other hands. Every step that reads the figure's content is Gemini 4 Neon's, at xhigh: the packet, the direction and prototype, the early accuracy read, the build, the accuracy review, the fix, and a copy-editor's pass on the captions and stage words against `STYLE.md`. The two blind judges are Fable's, from the shots alone. A judge the safeguards stop is not retried. A hands-on figure's review by use is Fable's too: its brief (`reports/_brief-use.md` in the figure's folder) has it read the module and the direction's passages on the interaction, not the chapter. The review is applied by Gemini (`pipeline.py handling`) or by Opus, the reviewer tests the same inputs again, and where the pass changed the still pictures a fresh judge compares them.

The supervisor does not read these figures' content, so its part is mechanical: `tools/check.mjs`, the label audit on every state at four widths, that the draft changed only inside the figure's own block, that the module imports nothing but the kit and calls no network or storage, the reserved sizes, the set sheet entry. Its rulings after the early read are fixed: every item of the read is applied, and the prototype judge's flaws are part of the direction. Its own look at each state is replaced by the judges and Gemini's reviews. A polish pass is run only where the final judge reports a defect.

**Running it.** `explorations/redraw/_scripts/agy/pipeline.py <segment> <ids>` holds the briefs and drives the agents: `plan` (packet, direction and prototype, early read), then the supervisor's prototype judge and rulings, then `make` (build, review, fix and the copy-editor's pass), and the final judge. The supervisor's own steps are `sup.py` beside it: `rulings` (appends the fixed rulings to a direction), `brief` (prints a blind judge's brief), `verify` (the mechanical checks) and `final` (reserved sizes, the page rebuild, compare shots against `main` and the final judge's folder). Each agent runs as `agy --model gemini-4-neon-xhigh --dangerously-skip-permissions` from the repository root (the CLI's sandbox blocks the local server the shot tools need; the open permissions are the user's decision), writes its report to `explorations/redraw/<id>/reports/` and answers with status lines only, which are all the driver prints. The driver resumes a conversation that was cut off, waits through a used-up five-hour limit, and stops when the weekly limit falls to its floor (`AGY_WEEKLY_FLOOR`, 20%). Two figures of one chapter are never built at the same time: both edit the chapter's draft.

**Measured on the ten figures:** 97 to 125 minutes of agent time for a whole figure (packet 8 to 19, direction and prototype 20 to 27, early read 9 to 13, build 22 to 36, review 7 to 12, fix 9 to 23, copy-edit 5 to 12). Of the Antigravity account's weekly Gemini limit, a plan takes 6 to 10% and the build with its review, fix and copy-edit 12 to 19% (the canvas figure `ch10-crs` the most); a five-hour limit carries about a quarter of the weekly one, which is one figure (a plan and a build), so a lane spends about three of every five hours waiting. Chapter 10's four figures, two of them from the plan on, with one handling pass, took 91% of a week's limit and 16 hours, 12 of them waiting. Every prototype and every build was ranked first on legibility, clearly, and first on looks (narrowly for eight of the ten builds). A hands-on figure also needs its review by use and a fix pass after it: the pass on `ch10-build-a-car` took 39 minutes and about 5% of the weekly limit, applied all twelve items and changed 25 of its 34 still pictures, which a fresh judge ranked as the first had.

**Fixes to these figures** need the module and the shots, not the chapter, so Opus does them at xhigh: a brief with the judge's defects in visual terms, the module, the kit's README and the shots, and a ban on the chapter draft, the packet, the accuracy reviews and the verdict files (`reports/_brief-polish-claude.md` in a figure's folder is the model). No such agent was stopped on any of the ten. After each pass the supervisor runs `sup.py verify <id>` and `sup.py change <id> <tag>` (every state shot again, the pictures that moved, and a blind folder of new against built or against the last pass), and a Fable judge at high rules on it; the same agent takes the judge's next list with its context intact. Three things this cost to learn:
- **A judge after every pass, with a DATA line.** A layout pass can move what carries a value. Of 26 passes, three did: a timeline needle moved off its day to clear a collision, dots re-scattered across a compartment wall, and granule dots that appeared on cells when a close-up was enlarged past a kit threshold. Each was caught only because the judge was asked to measure (the needle against its axis, counts on each side of the wall, marks per cell) and each was undone in the next pass. Ask every judge of a change for such a line, and tell the agent which marks are facts.
- **Four agents that take screenshots at a time, no more.** Ten at once took this machine to a load of over 100 and filled the reports with click timeouts; the supervisor's own checks then run one figure at a time, with `--jobs 3`.
- **Stop when a judge finds no picture worse and lists no rendering fault.** A judge always lists six flaws; the second and third lists are mostly what both versions share. One to four passes per figure were enough; what the last judges still listed is in the Kit backlog.

**Measured on that round** (ten figures, 26 Opus passes, 25 blind judges, one reviewer's three retests of `ch09-bridge`, about four hours): 28% of the all-models weekly limit and 45% of the Fable one, the supervisor's long session included; the four prose colour passes took 6% of the Gemini limit.

## Batches

Three figures per batch, built in parallel; two or three batches may run side by side, since a workflow runs six agents at a time. Batches 1–7 built 21 figures three at a time; batch 8 built eight at once (`ch01-scale`, `ch06-clonal-evolution`, `ch09-humanization`, `ch09-adc`, `ch09-wiring`, `ch12-resistance`, `ch12-neoadjuvant`, `ch12-combinations`).

**Running a batch** (the supervisor):
1. Check usage (decision 4).
2. Merge `main` into the branch. Where `main` changed a figure that is already redrawn, keep the Focus module and carry the fact or caption change into its draft block.
3. Curate the kit for this batch: the parts its directions name. Fable does it. A part is copied into the kit as its figure draws it; the figure is switched to the kit's part only if none of its shots moves, and otherwise keeps its own copy. With Playwright's own Chromium, shots do not vary between runs and `cmp` serves; on the system Chrome fallback they differ by antialiasing, and `shot-diff.py` (Working files) compares them with a tolerance. A part whose look changes is a change to built figures (below).
4. Run the per-figure pipeline for the three figures.
5. For each figure: `tools/measure-figures.mjs` and a page rebuild, an entry in `tools/states/_sheet.json`, the "Done for a figure" checks, and the set sheet (`node tools/set-sheet.mjs`, colour and greyscale) compared with the last one.
6. Commit, one commit per logical change, staging only the batch's own files. Never commit `explorations/` or `docs/aggregate/book-compare/`. Nothing is pushed unless the user asks.
7. Amend this file: Scope, What is next, the kit backlog (builders' requests), and Budget if the batch's cost departed from it.

**Agents:**
- Pass model and effort on every agent call.
- An agent in a worktree starts from `main` without `tools/node_modules` or `explorations/`: have it reset to `focus-redraw`, symlink `tools/node_modules` from the main checkout, and use `explorations/` by absolute path. Bring its commits over by cherry-pick.
- No agent waits more than four minutes on one command (`BUILD.md`, Work cheaply).
- A fix or polish goes to a fresh agent as one numbered list, with the module's path and the states to reshoot. It is told to expect one pass.

**Working files** (untracked): `explorations/redraw/<id>/` holds a figure's `CONTENT.md`, `DIRECTION.md`, prototype, accuracy reviews and judge folders. `explorations/redraw/_scripts/` holds the last batch's workflow scripts to adapt (`b8-focus-packets-*.js`, `b8-focus-directions.js`, `b8-focus-build.js`, `b8-focus-polish-8.js`, `b8-focus-heroes-*.js`, `b8-focus-charts.js`, `b8-focus-prose-colours.js`), the home page's (`b9-focus-directions-home.js`, `b9-focus-build-home.js`, `b9-focus-build-home-hero.js`), `judge-prep.py` (builds a blind A/B folder from any two sets of shots and records the order in `explorations/redraw/_order/`), `wf-summary.py` (a workflow's verdicts in build and live terms), `prof.py` (cost per agent from transcripts), and for a kit regression `shoot-all.sh` (every state of every built figure, stage crop) with `shot-diff.py` (the shots that moved between two such folders). `stage-compare/` there is for a change to the page around the figures: a stage crop includes 12 px of page, so it shoots each stage from `HEAD` and from the working tree (`shot.mjs --compare HEAD`) with the stage snapped to a whole pixel and the page parts hidden, and counts the pixels that differ. Shots go under `tools/out/`.

**Prose colour pass:** once a chapter's figures are built, one agent corrects every place where the chapter's text names a colour or an effect the redrawn figures no longer show. It is done for every chapter and found three places in all; a chapter is passed again only if a later figure changes what its text describes. Gemini passed Chapters 6, 9, 10 and 11 after the figures it built (`pipeline.py colours ch<NN>-prose`): 68 places checked, none needing a change, five left as unsure in `explorations/redraw/ch<NN>-prose/reports/colours.md` (three in Chapter 6, one each in 10 and 11).

**Before the merge.** These checks were run on the 58 figures built first; each is run again only for what changes after it:
- full-site QA: `tools/check.mjs` and `tools/site-audit.mjs`, a look at every page in both themes at desktop and phone widths, and a pass on mount times (on a phone at four times CPU throttle none of the 58 takes more than about 380 ms). After the ten figures Gemini built and their polish, `check.mjs` was run on the whole site and every pass of the audit (accessibility, keyboard, lazy loading, performance, and WebKit and Firefox) on Chapters 6, 9, 10 and 11: clean, with no figure there taking more than about 200 ms to mount. The audit's browser pass was also run on every reader page in WebKit and Firefox: every figure mounts, with no console error and no overflow at phone width. The pages of Chapters 10 and 11 were checked by the tools only. The shots ran on the system Chrome fallback (`tools/README.md`); with Playwright's own Chromium installed, shots stop varying between runs;
- a blind judge pair on a sample of eight figures across the chapters: every verdict ranked the build first on legibility, clearly, and first on looks;
- the set sheet of every figure (`node tools/set-sheet.mjs`), in colour and greyscale, made again with all 68: a blind judge named the ten figures that sit worst in the set and the nine whose subject is hard to point to in greyscale, and none of Chapter 10's four is among either (`explorations/redraw/_final/sheets-68/verdict.txt`; its lists are candidates for a retrofit, not faults);
- the documents checked against what was built, and a `codex-review` of the branch.

The page style was built after these checks. `tools/check.mjs` and `tools/site-audit.mjs` were run again on it, and every stage was compared with its shots from before: no stage changed, the old-style ones included (their default state only).

Left for the merge itself:
- no figure of the guide is left on the old stages; the dev samples (`_sample.md`) are their only users. Once those are moved to the plate or dropped, move the Focus palette from `.fig[data-stage="focus"]` to `:root` in `tokens.css` (its comment says how), and delete what only the old stages use: their pins in `tokens.css`, the in-stage control rules in `figures.css`, and the Inter and full Fraunces font files (the one-glyph ampersand subset stays);
- the open items of the Kit backlog and its faults moved to the kit's `README.md`, and this file deleted.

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
- **Chapter 9 parts** (`ch09-wiring`, `ch09-adc`, `ch09-humanization`): EGFR, a growth factor, KRAS as a switch, relay proteins, a nuclear envelope and `blockMark`; a free payload (bare, or with its linker stub and lysine), a protease, a lysosome, and an apoptotic cell that holds on a light ground (`ch09-adc` keeps its own `conjugate`; the kit's `adc()` now takes `sites` and `linker`); an origin per domain on `igg` (the `mouse` tone and hatch), short CDR loop sets, a word meter, and `ch03-antibody`'s paired hinge reconciled with the dark hinge. Wanted by `ch09-bridge`.
- **Scale parts** (`ch01-scale`): an enveloped virus without a capsid (club spikes, RNA granules), a hand and a finger, a skin-section mosaic, a bead field for amino acids, the ruler and the next-view frame; microvilli on a large `tCell`.
- **Tissue and clones** (`ch06-clonal-evolution`, `ch06-hero`): a lining cell seen obliquely and in profile, a basement membrane with a breach, a share bar; `cancerCell({ hue, hatch })`, a dividing cell with a progress setting and a furrow, a tiled epithelium whose cells deform; `crowd` passing the agent to its name and gloss functions. Wanted by `ch06-typo-to-target` and `ch06-antigen-kinds`.
- **Cycle and resistance parts** (`ch12-combinations`, `ch12-resistance`, `ch12-neoadjuvant`): `link`, `spur`, `wallArc`, `wallRing`, a docked T cell and cancer cell pair, the interferon receptor with its JAK seats, a STAT mark, an NK pin, a capsule, a tilde verdict mark; clone locks and keyed peptide pins (also drawn in `ch08-two-brakes`), a removed site, a cut vessel, a time strip; `cycle-data.js` to take the new profile labels and mechanisms.
- **Hero parts** (the heroes): an engulfing macrophage; a B-cell receptor socket; a dividing lymphocyte and a dividing CAR T cell that can be tweened; `healthyCell` with virions that can be placed, an outline option and a rotation; a lipid nanoparticle; a continuous maturity for `dendritic()`; a T cell squeezing through a wall gap and a `vessel()` with an opened junction; a streptococcus chain; the cover's planes of depth, its light and far field, and its dock of a square cup on a holder (`home-hero` draws them itself, on the kit's `deep` ground).
- **Chart parts** (the charts): an emphasis option in `unit-grid.js`; a body map and a band meter (`ch08-side-effects`). `ch03-numbers` sets its powers of ten with its own raised runs and `ch12-ctdna` breaks its time marker at the words itself; `chart.js` now has `sup()` and `cursor({ skip })` for both.

Faults to fix in the kit or the built figures:
- **Namer:** a seated peptide and its hit pad lie over the pockets under it, which are not nested in it and so stay out of the pointer's reach, and the browser's focus outline on an SVG group includes its hidden children (`ch04-peptide-plus-groove`); `ch05-exhaustion` still moves a card off its mark names itself (`cardOff`), where `namer({ keepOut })` now serves (switching it moves two of its card states: the kit takes the first free place in its order, the figure the nearest), and the figures that name each spread pin on its own to keep a wrapper's pad off its neighbours (`ch02-macrophage-spectrum`, `ch03-antibody`, `ch05-whole-team`) no longer need to.
- **Emphasis:** `vessel()` draws its red cells at subject inside a context vessel; the dashed "off" ring and a dying cell are too weak to show an absence; `marks.js` keeps the old healthy-cell line colour; `ch07-tme` and `ch05-thymus` hard-code colours that should follow the tokens.
- **Cells:** the built figures that draw a crawling killer T cell still mass its lytic granules at the leading edge (the default; `granules: 'rear'` puts them behind the nucleus), and those that pass `dendritic({ pins: true })` still show MHC class II, which reads as class I (`pins: 'b7'` leaves it out): both are changes to built figures. `macrophage()`'s row of vacuoles over the nucleus reads as a face; a coccus's three-lobed nucleoid reads as a triangle when small. The heroes dress their cells with `refine` and `ch01-hero` relights its ligands itself; the factories' `lw` and `nucleus` options and `ligand()`'s `light(rot)` now do both.
- **Tones:** the `tam` tone sits close to the neutrophils', and a judge read the tumour-associated macrophage of `ch02-macrophage-spectrum` as another kind of cell. It is a kit-wide colour change (Changes to built figures).
- **Controls:** the shared controls are 44 px on touch; a few figures' own are smaller: `ch07-tme`'s top tabs (38 px), `ch01-scale`'s ticks, `ch01-gene-to-protein`'s skip, and the inline links of `ch12-resistance`.
- **Phone and tablet layouts:** `ch07-immunoediting` moves the page by about 50 px as it mounts at desktop and phone widths, and `ch03-antibody`, `ch08-side-effects` and `ch08-tail` by 8–16 px at 768 px (the reserved heights in `figure-sizes.json` do not match what they draw there; each page's layout-shift score stays under 0.02). On a phone, `ch08-tail` keeps two blank bands for rows that later steps fill, and `ch04-cross-presentation`'s magnified panel arrives four seconds into step 1, so the lower half of its stage is empty until then. What the last judges of the ten figures Gemini built still listed after their polish, none of it a rendering fault: `ch06-antigen-kinds`: at phone width about 100 px of blank plate between the title and the axis header, and at desktop marker glyphs too small to decode; a name card hides the size key while it is open. `ch06-typo-to-target`: at phone width the small cross marks sit on their pills' outlines and the dotted stop line starts below a blank band. `ch09-bridge`: the counter's filled squares are pale and close in value to the empty ones in greyscale; at phone width about 230 px of blank plate under the counter in the two states without a drug, and the close-up's left leader crosses large cells. `ch10-build-a-car`: the info card of one run state cuts across the receptor; at phone width the empty-slot marker and its label float outside the frame in one compare state. `ch10-logic-gates`: the name card of the AND sensor sits over the close-up's rim at desktop and covers most of the close-up at phone width, where a numbered badge also stands about 90 px from the dashes it names. `ch10-journey`: at phone width the needle is a short stub in the first step and full height in the others, and the sixth step leaves the lower third of the plate empty (one height is reserved for all nine steps). `ch10-crs`: the drug's name card hides the second receptor row at desktop and covers the lower band at phone width, where the plate is about two screens tall. `ch11-four-fixes`: in two desktop states the count leader of the right plate runs through a Y-shaped mark. `ch11-personal-vaccine`: at phone width about 100 px of blank plate under the footer in two outcome states, and a name card with a leader about 185 px long. `ch11-oncolytic`: at phone width the lens's source ring is large and slices through several cells in step 2, and three labels stack at three left edges in step 5.
- **Square fragments:** `peptide({ shape: 'square' })` merges into a solid bar at the groove's pitch, so `home-window` draws its own narrower squares; `dot()` has no shape option.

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

**Retrofit candidates:** none open. `ch04-three-signals` was tried and dropped under the pass rule (the judges ranked the built figure ahead on legibility); the dropped module and its diff are in `explorations/redraw/ch04-three-signals/retrofit/`.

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

**Measured on the day after** (one supervisor session; both limits had just reset and ended at 43% and 57%): the home page's four figures and `int-timeline` from build to polish, three recompositions and one dropped retrofit, the kit's faults with a regression over every built figure, and the checks of Before the merge. Of those checks, the mount-time pass (about 840,000 agent tokens) and the page-level fixes that followed the look at every page (about 390,000) were the two large items; the page fixes moved the all-models limit by about 1%. Most of the Fable share on such a day is the supervisor's own context. The page style followed in the same session and moved the limits to 53% and 71%: two rounds of prototypes with eight blind judges, the build with a comparison of every stage against its earlier shots, two more judges and a round of small fixes. The one builder took about 870,000 tokens across the prototypes and the build, and a judge of eleven page shots a side about 110,000.

**What remains** (estimates, shares of one weekly all-models limit):

| Item | Share |
|---|---|
| A polish of a built figure by Opus, with its checks and a judge after each pass (two or three passes) | about 2.5% each |
| What is left for the merge itself | under 1% |
| The `tam` tone, if it is changed | about 7% |

## Risks

- **Kit changes can break built figures.** The reshoot at each curation catches this.
- **Consistency across about 40 builders** rests on one builder brief, the rule that the kit comes first, curation before each batch, and the supervisor looking at every figure.
- **The branch drifts from `main`** if the prose or the live figures are edited there. `main` has not moved since the branch was cut; if it does, merging it before the next batch keeps the drift small.
