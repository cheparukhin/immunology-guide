# Builder brief (read before building any figure)

You are building one figure of "Self & Other", an illustrated, interactive guide to immunology and cancer immunotherapy for curious, engineer-minded adults with no biology training (`docs/PLAN.md`). Every figure is drawn in the **Focus** language: flat shapes with one step of form shading, the Polychromie palette and Jost type, on a cream plate with a hairline frame. A figure teaches one idea, correctly, and must be clearly more legible than the figure it replaces.

## Read first
1. `docs/PLAN.md` §1 (audience) and §4 (art direction), and `docs/STYLE.md` (language: it governs every word on a stage and in a caption).
2. `docs/aggregate/FIGURE-AUDIT.md`. **§4 is binding** and overrides individual specs. §2 says which figure owns which idea, §3 lists the shared parts, §7 the honesty red flags.
3. `assets/js/focus/README.md`, in full: its conventions, the API, "With the site's stepper and controls", and the decisions the figures share. Then the dev pages at the repo root: `_focus-kit.html` (every glyph, readout and helper on a live stage), `_focus-roster.html` (every entity at subject, context and faint emphasis) and `_focus-sprites.html` (canvas crowds).
4. `docs/FIGURES.md` (the module contract, `ctx`, the stepper) and `docs/DESIGN.md` §8.
5. Your figure's `:::figure <id>` block in `content/drafts/NN-*.md` (title, goal, spec, steps, data, alt) **and the chapter text around it**, so the figure matches the narrative. Then the figure's working files in `explorations/redraw/<id>/`: `CONTENT.md` (the steps, captions, facts, controls and states) and `DIRECTION.md` (the staging of each state and the layout per width, with the supervisor's rulings at its end, which override the text above them). Build to the direction.
6. The figure on `main` (`git show main:assets/js/figures/<id>.js`, and its page), only to learn its behaviour: what each step and control does and how it uses `ctx`. Don't copy its drawing or layout.
7. The reference Focus figures: `ch08-blockade` (controls) and `ch05-kill` (a stepper); `ch04-hero` for a hero; `ch01-binding` for a hands-on figure.

## Rules
- **Parity.** Every step, control, caption and fact of the figure on `main` works in yours, including any tap or hover identification and every readout. Stage the "why" in the picture: show the mechanism, count the outcome, and name what changed where it changed.
- **What you own:** `assets/js/figures/<id>.js`, `tools/states/<id>.json`, and your figure's `:::figure` block in the draft (nothing else in the draft). Never edit the kit, shared CSS, shared modules, other figures or generated HTML pages. If you need a change elsewhere, write a local fallback in your module and list the request in your report.
- **Imports:** `../focus/index.js` (crowds and heroes included), the modules in `./shared/` that a Focus figure uses as they are (`chart.js`, `unit-grid.js`, `cycle-data.js`, the seeded helpers in `agents.js`; `docs/shared/README.md`), GSAP through `ctx.gsap`, and `ctx`. Nothing from `../art/`. No new dependencies.
- **The kit comes first.** If the kit has a part, use it as it is: no local copy, no restyle. A part it lacks is drawn in your module with the kit's grammar (`solid`, `ROLE`, `tone()`, the value rule) and listed in your report as a kit request.
- **Captions live in the draft.** They reach the module as `ctx.steps` and appear verbatim; no caption or step text in JS strings. A caption or accuracy change goes into the `:::figure` block, then `node tools/build-content.mjs --only NN`.
- **The value rule.** One subject per state, deep and saturated; context pale; few objects. The subject leads: it is the largest or the deepest thing on the stage, and a reader who sees the state in greyscale at thumbnail size can still point to it. Draw what is acting at `subject` and what is idle at `context` or `faint`; where an absence decides the outcome, label it where it is ("No MHC class I").
- **Words on the stage.** The stage holds the words a state needs, and the picture carries the rest. Keep on the stage:
  - names where the reader's eye already is, set on the part itself, not in a legend;
  - the words that say what a part does or reads, where the picture alone does not show it ("reads MHC class I", "pauses, then moves on");
  - counts, and the rule a readout depends on ("each outweighs one activating signal");
  - every readout that changes with the step or the reader's input, and any table or tally that draws the figure's comparison;
  - the name of each mark in every state where the mark shows;
  - the one line that states the outcome.

  Send to the caption: method notes, the assumptions behind a calculation, and caveats true of the whole figure (the required stage tags stay: FIGURE-AUDIT §4 rules 17 and 19). Cut what repeats the caption. Name the rest on hover, tap or keyboard with `namer()` (a name and one to three short gloss lines); a judge and a first-time reader see only the stage and the caption, so nothing the state depends on may live only on a card. Gloss every technical term. The audit reports each state's `words`; half of the built states carry about 70 words or fewer on a desktop stage and 60 on a phone, and a state far above that needs a reason. A lower count is not a goal in itself: legibility is.
- **Layouts.** Design `desktop` 1152 units wide, `tablet` 600 and `compact` 328, at 1 unit = 1 CSS px. Write them as a literal of `{ w, h }` entries (numeric `from` and `max` are fine): the build reads `desktop`, `tablet` and `compact` from it to reserve the stage's shape at each width. The compact layout fits in about 1.3 phone screens.
- **Text** is at least 12 px rendered at every width from 360 to 1600 px, in the kit's `fk-*` classes (not the site's `.t-*`). No label on drawn art, no overlaps, no crossing leaders. Mark region fills that carry their own names (a cortex, a lumen) with `fk-ground`.
- **One sign, one meaning** (FIGURE-AUDIT §4 rule 10): within a figure, no mark stands for two things.
- **Motion.** Nothing moves on its own: no `ctx.ambient`, no idle loops. Steps run through `ctx.ui.stepper` and ease with `F.EASE.move` and `F.fade`; controls drive springs with `F.settle`. Reduced motion lands on end states. Nothing runs off-screen: give `ctx.track` one handle for the figure's lifetime that pauses, resumes and stops whichever timeline is current, never each new timeline (the runtime keeps every handle and resumes killed timelines), and land a scene on its end state when `!ctx.visible`. Controls that change the scene stay disabled until the stage has drawn.
- **Hands-on figures** (`FOCUS-PASS.md`, decision 6). Where the direction lets the reader move a part into place, the part waits on a bench, named, with a row for each result. While the reader's try runs, the rest of the stage is still and pale and the try is timed or counted where they acted. The fit is felt during the gesture: a pull toward a target that fits, none toward one that does not, resistance on the way out. A drop seats in the nearest free target within half a pitch, and a miss says why on the stage. On touch the part rides above the finger, the page does not scroll while it is held, and a close-up shows what the finger covers. Tap-then-tap and the keyboard do everything the drag does, each input with its own instructions, and `ctx.announce` reports each event once. Test it with real mouse, touch, tap and key input, with motion and under reduced motion (`ch01-binding` is the reference).
- **Performance:** up to about 60 SVG cells on a stage; a crowd (about 150 moving cells or more) goes on canvas with the kit's `crowd()`. 60 fps on a laptop.
- **Accessibility:** controls from `ctx.ui`, keyboard-operable; tap targets for controls at least 44 px; `ctx.announce` for changes the screen does not say; never meaning by colour alone.
- **Honesty.** Invented or stylized quantities carry an on-stage "Illustrative" tag (§4 rules 17 and 19); real data shows its source line.
- **Conflicts.** If the spec conflicts with §4, follow §4 and say so in your report. If the spec is scientifically doubtful or infeasible, keep the learning goal, simplify honestly, and report it.

## Verify (loop until it is right)
1. Rebuild the page: `node tools/build-content.mjs --only NN` (safe to run concurrently).
2. Write or extend `tools/states/<id>.json` so it covers every state: each step, each control setting, a naming card, and the moves back. The format is in `tools/README.md` (States files).
3. Shoot every state at 1440, 768 and 390 px, and at 360, as the whole figure and as the stage alone, in one run (the stage crops land in `<dir>/stage/`):
   ```bash
   node tools/shot.mjs --figure <id> --states tools/states/<id>.json --viewport all,small --theme light --crop figure,stage --out tools/out/<dir>
   node tools/shot.mjs --figure <id> --states tools/states/<id>.json --viewport all,small --theme dark --state <first>,<a naming card>,<last> --out tools/out/<dir>/dark
   ```
   The plate is the same in both themes, so the dark run takes three states and checks the figure's chrome. The light run takes two to three minutes; start it in the background (`run_in_background`) and go on working until it reports.
   Every shot runs the kit's label audit, and the summary line of both commands must say `ok`, not `NOT OK`. For the details of a failure, run `window.__fk.audit()` in the page. **Look at every shot**, as an art director and as a scientist: does each state teach its point at a glance? Look at each key state in greyscale and at thumbnail size too: can you still point to its subject? For each key state, write one line on what the picture shows, without reading any text, about why its outcome happens: a shape that fits or doesn't, a count, a thing that moved. If the honest answer is "the label (or checklist) says so", the state isn't done. Where the figure on `main` makes a mechanism physical (a part that visibly fits or fails), yours must show that mechanism at least as directly.
4. Compare with `main`: the same command with `--compare`. These pairs are what the judges see.
5. Test every control with real clicks, taps and keys, with motion on (`--motion`), then under reduced motion. Every control is reachable by keyboard with a visible focus ring (`node tools/shot.mjs --page NN-slug.html --figure <id> --focus next --key ArrowRight --times 2`). The console stays clean.
6. Steppers: `node tools/stepper-check.mjs --page NN-slug.html --figure <id>`, and again with `--viewport mobile`. Then `node tools/check.mjs NN-slug.html`, with no errors.
7. When the layout is final, reserve its space: `node tools/measure-figures.mjs NN-slug.html && node tools/build-content.mjs --only NN`.

Scratch files go under `tools/out/`, which is git-ignored.

**Work cheaply.** `shot.mjs`, `check.mjs`, `stepper-check.mjs` and `measure-figures.mjs` write their full report to a file and print a short summary with its path; when something fails, read only the fields you need from that report, never all of it, and leave `--json` (the report on stdout) to scripts. Never block for more than about four minutes on one command (an agent's context is re-read in full after five idle minutes): run anything longer than a minute in the background and keep working, or wait in steps of four minutes at most with a progress check between them. `shot.mjs` shoots states in parallel, so run one `shot.mjs` at a time. After a fix, reshoot the states the fix touched (`--state a,b`); shoot the whole set once, at the end.

## Charts
A chart figure follows everything above, with these differences:
- It is drawn with `shared/chart.js` in its plate style, `chartRoot(root, { plate: true })`, inside `focusStage` (`docs/shared/chart.md` §0a). Read `FIGURE-AUDIT.md` §4, rule 20 and "Charts", and the two reference modules: `ch07-evidence.js` (rows) and `ch08-tail.js` (lines over time).
- Colour comes from `SERIES` and the `C` tokens, sizes from `MARK`: no ink or measure of your own. The subject takes series 1; the rest is `C.context` unless it is a second subject.
- The stage states the finding (`headline()`), names its marks and their values, and ends in the footnotes and the source line (`sourceLine()`). No legend box, no `chartFrame`, no HTML inside the stage.
- The data block is copied from the draft. Check every plotted value against it; a restyle moves none.
- The states file covers each step, each control setting, a selected row or series, a named point and the moves back. Use selectors that exist on `main` too, so that `--compare main` shoots the same states.

## Fixing an accuracy review
Apply every MUST-FIX and SHOULD-FIX item, picture and labels alike; caption changes go into the draft. If you think an item is wrong, say why instead of applying it. Then repeat the verify loop on the changed states.

## Retrofitting a built figure
A built Focus figure is recomposed when the set sheet (`node tools/set-sheet.mjs`, colour and greyscale) or a judge shows that its subject does not lead, or that its stage carries prose the caption should. A retrofit changes staging: scale, position, emphasis, what is labelled and where text stands. It keeps the figure's content, mechanism drawings, steps, controls and behaviour, and it changes no colour tokens.
- **Nothing is lost.** Every step, control, readout, identification and fact of the built figure still works or is still stated: on the stage, on demand, or in the caption. Text may move or be shortened; no statement may claim more, less or something else than before. List every sentence moved or cut in the report.
- **Keep every state name** in the states file, since the judges compare the same named states before and after.
- **Each layout is designed for its own shape.** A route or flow drawn on the desktop stage must still be right at every bend on the tablet and the phone: it starts and ends where the thing it shows starts and ends, and never crosses itself.
- The same rules, ownership and verify loop apply as for a new figure. The retrofit is then reviewed and judged against the built figure (`docs/FOCUS-PASS.md`, Changes to built figures).

## Final report (under 250 words)
- What you built: the files, the module's line count, and the time taken.
- The states file and the shot folders.
- The checks: the audit at every width in both themes, `stepper-check`, `check.mjs`, the console, and the controls tested.
- The "shown, not told" line for each key state.
- Caption changes made in the draft, and any deviation from the spec or from the figure on `main`, with the reason.
- For a fix pass: each review item and what you did about it.
- Kit requests (parts you drew locally) and requests to other owners.
- Known issues.
