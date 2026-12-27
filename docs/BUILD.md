# Drawing a figure: the working guide

For whoever draws, recomposes or mends a figure of "Self & Other", and for whoever has it judged. A figure teaches one idea, correctly, in a picture you would sign. How it should look is `docs/PLAN.md` §4.

## Read first
1. `docs/PLAN.md` §1 (audience) and §4 (art direction), and `docs/STYLE.md`, which governs every word on a stage and in a caption.
2. `docs/aggregate/FIGURE-AUDIT.md`: **§4 is binding** and overrides individual specs; §2 says which figure owns which idea; §7 lists the honesty points to hold.
3. `assets/js/focus/README.md`: Conventions, the sections for the parts you need, "With the site's stepper and controls" and "Decisions the figures share". Then the dev pages `_focus-roster.html` (everything the kit draws) and `_focus-kit.html` (its options and working features).
4. `docs/FIGURES.md` (the module contract, `ctx`, the stepper) and `docs/DESIGN.md` §8 (type in the stage).
5. The figure's `:::figure <id>` block in `content/drafts/NN-*.md` (title, goal, spec, steps, data, alt) **and the chapter text around it**.
6. The best plates of the set, as pictures and as code: `ch05-kill` (a stepper with one contact at two scales), `ch08-blockade` (a molecular plate with controls), `ch07-tme` (tissue), `ch03-antibody` (molecules), `ch07-evidence` and `ch08-tail` (charts), `ch01-hero` and `ch05-hero` (heroes), `ch01-binding` (hands-on).

**Some figures are drawn from the module and the shots alone.** Claude's safeguards stop agents that hold the text of Chapters 10 and 11 and of `ch06-typo-to-target`, `ch06-antigen-kinds` and `ch09-bridge`. Whoever works on those figures, or judges them, does not open the draft, the page's HTML or a review of it; the module, its states file and the shots are enough for drawing, layout and handling. A change to their text goes to someone who can hold it, a section at a time.

## A new figure
1. Put a `:::figure <id>` block where the chapter needs it (format: `docs/PLAN.md` §6; fields: `docs/FIGURES.md` §2). The id is `chNN-<name>` (`int-<name>` in the interlude); the build numbers the figures in page order.
2. Write `assets/js/figures/<id>.js` from the quick start in `docs/FIGURES.md` §1, and run `node tools/build-content.mjs --only NN`: the page finds the module by its id.
3. Write `tools/states/<id>.json` as the states take shape.
4. Enter it in the set: a row in FIGURE-AUDIT §1 and the count above it, its question in §2 if another figure touches the same ground, and its key state in `tools/states/_sheet.json`.

It has no older side to be compared with: its judge sets it beside the best plates.

## Rules
- **Nothing is lost.** When a figure is redrawn, every step, control, readout, name, caption, note and fact still works or is still stated: on the stage, on demand or in the caption. No statement claims more, less or something else than before, and nothing that carries a number moves. Numbers and claims change only with a source.
- **What you own:** `assets/js/figures/<id>.js`, `tools/states/<id>.json` and the figure's `:::figure` block (for a new figure, its entries in the set too). Never edit the kit, shared CSS, shared modules, other figures or the generated pages: write a local fallback and ask for the change in your report.
- **Imports:** `../focus/index.js`; from `./shared/`, `chart.js`, `unit-grid.js`, `cycle-data.js` and the seeded helpers of `agents.js` (`docs/shared/README.md`); GSAP through `ctx.gsap`; and `ctx`. Nothing from `../art/`. No new dependencies.
- **The kit comes first.** If it has a part, use it as it is and delete your own drawing of it. What it lacks is drawn in its hand: `ink.js` for the line, `tokens.js` for every colour (no hex values in a module), an outline from the thing itself and not a rounded rectangle.
- **Captions live in the draft.** They reach the module as `ctx.steps` and appear verbatim; no caption text in JS strings. Change the `:::figure` block, then `node tools/build-content.mjs --only NN`. When a drawing changes, its caption, alt text and spec, and any word in the chapter that names a shape or a colour, must still be true.
- **Words on the stage.** The picture carries the point; the stage keeps only the words a state needs:
  - the name of each mark that shows, set on or beside the part itself, not in a legend;
  - what a part does or reads, where the picture alone does not show it ("reads MHC class I");
  - counts, the rule a readout depends on, and every readout that changes with the step or the reader's input;
  - the one line that states the outcome.

  Method notes, assumptions and caveats true of the whole figure go to the caption (the stage tags stay: FIGURE-AUDIT §4 rules 17 and 19). The rest is named on hover, tap or keyboard with `namer()`, one to three short gloss lines; nothing a state depends on may live only on a card. Gloss every technical term. The audit reports each state's `words`: about 70 on a desktop stage and 60 on a phone is usual, and a state far above that needs a reason.
- **Layouts.** `desktop` 1152 units wide, `tablet` 600 and `compact` 328, at 1 unit = 1 CSS px, written as a literal of `{ w, h }` entries (`docs/FIGURES.md` §9). Each is composed for its own shape. The compact layout fits in about 1.3 phone screens.
- **Motion** follows FIGURE-AUDIT §4 F, built as `docs/FIGURES.md` §8 says.
- **Hands-on figures** (`ch01-binding`, `ch09-bridge`, `ch10-build-a-car`). Where the idea is a fit or a force a reader can feel, the reader moves the part. It waits on a bench, named. While the try runs, the rest of the stage is still and pale. The fit is felt during the gesture: a pull toward a target that fits, none toward one that does not, resistance on the way out. A drop seats in the nearest free target within half a pitch, and a miss says why on the stage. On touch the part rides above the finger, the page does not scroll while it is held, and a close-up shows what the finger covers. Tap-then-tap and the keyboard do everything the drag does, and `ctx.announce` reports each event once.
- **Performance.** Up to about 60 SVG cells on a stage; a crowd of about 150 moving cells or more goes on canvas with the kit's `crowd()`. 60 fps on a laptop. A redraw may not add more than about half to the time a figure takes to mount (`tools/profile-mount.mjs`).
- **Accessibility.** Controls from `ctx.ui`, keyboard-operable, at least 44 px on touch; a part of the drawing that can be tapped has a 40 px hit area; never meaning by colour alone.
- **Conflicts.** If the spec conflicts with FIGURE-AUDIT §4, follow §4. If it is scientifically doubtful, keep the learning goal, simplify honestly and report it.

## Work like this
1. **Decide the picture before you touch code.** Look at every present state, then write down the one subject of each, where the eye goes first and second, and what is quieted or dropped. Where the composition is at fault, recompose; a patch does not lift a weak plate.
2. **Draw, shoot, look, correct.** Make large changes, then look. Look at whole states at full size, at details with `--dpr 2`, and at each key state in greyscale at a third of the size: can you still point to its subject?
   ```bash
   tools/cloud.py shot --figure <id> --states tools/states/<id>.json --state a,b --viewport desktop,mobile --crop stage --out <dir>
   ffmpeg -i <shot>.png -vf "scale=iw/3:-1,format=gray" <small>.png
   ```
   Shots run on Modal, so that this machine stays free. Make few calls that each do much (`tools/README.md`, cloud.py).
3. **Ask of each key state what the picture shows, without reading a word, about why its outcome happens:** a shape that fits or does not, a count, a thing that moved. If the honest answer is "the label says so", the state is not done.
4. **Go through the next section** before you hand in.

## What judges catch
The same faults come back in figure after figure. Check each in every state, on the phone too.

- **Touching means binding.** Nothing touches what it does not bind, in any state or mid-gesture, and what binds visibly meets its partner by the right end. A free receptor's mouth stays clear of drifting molecules. A brake that touches nothing brakes nothing.
- **Leftover signs.** Receptor tips, antigens and drugs at pin size are the last things to stay geometric: no hard-edged square, diamond or star, no Y of three strokes, no flat disc hung on a modelled protein, no padlock or token on a cell, no rounded card for a tissue. If small cells lose their shading on a phone, draw them larger.
- **The same thing drawn twice.** One membrane, one red cell, one lymph node, one MHC, one peptide code across the whole guide. A structure also keeps its size, colour and place from one state to the next, and in a lens looks as it does at its source.
- **Stamped rows.** Even pitch, one angle, identical outlines: vary them. What a readout counts stays countable: pins and cells do not hide one another and stand in the readout's order.
- **Numbers that disagree with their picture:** a tally beside a different count, a bar beside another percentage, a label nearer another curve's point than its own.
- **Accidental faces.** A leader's dot in the middle of a small round body makes an eye: end it on the rim. Three pale dots over a dark pad make a face, a wedge-shaped tear a mouth, two receptors level at a cell's sides a figure with arms.
- **Leaders and lens lines.** A leader ends on the thing it names, never on bare ground, and crosses no subject and no word. A lens's two lines start at the dashed ring round its source and run over ground, never through a cell or a nucleus.
- **Unnamed marks.** Every mark is named where it stands, at every width: a key that only the phone or only the desktop has is a missing key. An abbreviation nobody has introduced is an unnamed mark.
- **Alive or dead** is told by tone as well as by shape. A docked killer's granules gather at the contact; a crawling one's trail behind its nucleus.
- **Phones and tablets.** No bare band over 60 px inside or under the plate; one height across the states of a stepped figure; nothing important cropped to a sliver or hard against the frame; clear air between molecules in a row; two labels never read as one block.
- **Cards** do not cover the part they talk about, and hide only the labels they lie on.

## Verify
1. The states file covers every state: each step, each control setting, a naming card, and the moves back (format: `tools/README.md`, States files). Shoot them all, in the cloud:
   ```bash
   tools/cloud.py shot --figure <id> --states tools/states/<id>.json --viewport all,small --theme light --crop figure,stage --out <dir>
   tools/cloud.py shot --figure <id> --states tools/states/<id>.json --viewport all,small --theme dark --state <first>,<a naming card>,<last> --out <dir>/dark
   ```
   The plate is the same in both themes, so the dark run only checks the figure's chrome. Every shot runs the kit's label audit, and the summary line must say `ok`. **Look at every shot.**
2. Test every control with real clicks, taps, drags and keys, with motion on and under reduced motion. Every control is reachable by keyboard with a visible focus ring. The console stays clean.
3. `tools/cloud.py stepper-check --page NN-slug.html --figure <id>`, and again with `--viewport mobile`; then `tools/cloud.py check NN-slug.html`.
4. When the layout is final, reserve its space: `tools/cloud.py measure-figures NN-slug.html`, then `node tools/build-content.mjs --only NN`.

Scratch files go under `tools/out/`, which git ignores. The tools print a short summary and write the full report to a file: read only the fields you need from it.

## Report
What was redrawn or recomposed; each point you were given, done, done another way or not done, with the reason; stage heights that changed; words that are no longer true, with the new wording; kit requests; the checks and their results; what is left.

## Judging and mending
A picture is judged from its shots by someone who did not draw it.

1. **Accuracy.** An immunologist's read of every state, picture and words, against the chapter and its sources. Errors are inherited: a redrawn figure carries over what the old one had wrong unless someone looks. Every MUST and SHOULD is applied, or answered with a reason.
2. **Blind comparison.** The judge gets two folders, A and B, the same states under the same names at desktop and phone, in random order (the old side: `tools/cloud.py --ref <commit> shot …`). It looks at the key state and at least five others at full size and small in grey, says what each shows before reading a label, and ranks A and B on legibility, beauty and truth: clearly, narrowly or even. Then it lists B's faults, each with the state, what is wrong and what to do: a **must** would mislead or put off a careful reader, a **should** is taste. No quota: an empty list is a good answer. It also names what is strongest in B, to keep, and what A did better, to win back. Where marks carry values, ask it to measure them: a layout change moves data more often than its author notices.
3. **Mending.** Every must is fixed, and the shoulds the illustrator agrees with; where the judge is wrong, the report says why. What nobody faulted is not redrawn.
4. **Check.** A fresh eye says of each must whether it is fixed, better or not fixed, and looks once at every other state for what the mending broke. Two rounds of mending at most.

**A figure is done** when the judge would print it beside the best plates and no longer lists a must. A change that a judge ranks behind on legibility goes back, however pretty it is. A hands-on figure is also reviewed by use (mouse, touch, tap and keyboard): stills cannot show handling.

**The whole set is judged as one book,** once every figure stands on its own; single judging never finds what this does (one molecule drawn three ways, a brake touching nothing, one thing in two colours). Lay the key states out side by side with `tools/set-sheet.mjs`, in colour and in grey, at desktop and phone width (`tools/states/_sheet.json` names each figure's key state). Six readers each take the whole set, or a range of chapters, through one lens: an art director, two immunologists, a newcomer, a phone reader, and one for the figures drawn from the module and the shots alone. Each names the best and the weakest plates, says why, and answers one question: would you publish this? Then settle the rules the set breaks (they go to the kit's README), put one drawing of each thing in the kit, recompose the weakest plates, mend the rest, and read the set again.

**End with a last list** that holds only what misleads a reader: a wrong number, a leader on the wrong thing, a false contact. Without that limit checking never ends.

## Changing the kit
A kit change reaches every figure. Shoot every state of the figures that use the part before and after, and look at whatever moved. A part whose look changes is judged like a figure; a colour change first passes the label audit and `dev/palcheck.js`. Tell illustrators at work that the kit may be broken for a minute.

## Charts
A chart follows everything above, with these differences:
- It is drawn with `shared/chart.js` in its plate style, `chartRoot(root, { plate: true })`, inside `focusStage` (API: `docs/shared/chart.md` §0a). The rules are FIGURE-AUDIT §4 rule 20 and Charts.
- The states file covers each step, each control setting, a selected row or series, a named point and the moves back.
- A restyle moves no value: the data block is copied from the draft and checked against it.

## Running many figures at once
- One illustrator per figure, or per pair that shares its subject; two never edit one chapter's draft at the same time. The illustrator works at xhigh effort; the judge at high, on another model, so that the eye is not the hand's own.
- Give each a packet: the figure's faults, the standard to reach, the kit parts to adopt, and where its shots go. Send a mending list as one numbered list, expected to take one pass.
- Agents cost this machine little; browsers cost it a great deal. All shots go through `tools/cloud.py`.
- No agent waits more than about four minutes on one command, since its whole context is read again after five idle minutes: run longer work in the background.
- No batch starts while the account's weekly usage is above 80%, unless the user lifts the limit.
- An agent in its own worktree starts from `main` without `tools/node_modules` or `explorations/`: name the commit to start from and link them from the main checkout.
- Commit one logical change at a time, only your own files. A push to `main` publishes the site, so it waits for the user's word.
