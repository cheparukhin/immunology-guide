# tools/: dev-only build & QA

Nothing here ships with the site. The repository is served as it is: plain HTML, CSS and ES modules, no build step (publishing compresses the scripts of its copy: minify-site.sh). These tools generate chapter pages from drafts and check the result. Every tool starts its **own** static server on a free port, so any number can be started at the same time; two browsers run at once on this machine and the other tools wait their turn (`lib/browser.mjs`; `SO_BROWSER_SLOTS` changes the number, 0 lifts the limit). `cloud.py` runs the same tools on Modal and leaves this machine free.

Setup (once): `cd tools && npm install && npx playwright install chromium`. The audit's browser pass (`site-audit.mjs browsers`) also needs `npx playwright install webkit firefox`; without them it warns that the engine could not be launched and tests nothing.
If Playwright's Chromium is missing (its cache under `~/Library/Caches/ms-playwright` was cleared), the tools fall back to the system's Google Chrome and say so on stderr (`lib/browser.mjs`); `SO_BROWSER_CHANNEL=chrome` picks it outright. Shots from the two browsers differ by a few antialiased pixels, so both sides of a byte-for-byte comparison must come from the same one.
Run everything **from the repo root**.

**Reports.** `shot.mjs`, `check.mjs`, `stepper-check.mjs` and `measure-figures.mjs` write their full report to a file and print a short summary: one line with ok or NOT OK, the counts that matter for the tool and the report's path, then, only when something failed, a line per failure (at most 20, then "and N more"). The failure lines name what to look up in the report. Reports go to `tools/out/reports/` (`shot.mjs` with `--out <dir>`: that directory, beside its shots). Each is named after its tool (and figure) and ends in `-<YYYYMMDD-HHMMSS>-<pid>`, the time the file was created and the process id; it is created exclusively, so concurrent runs never overwrite one another. `shot.mjs` and `check.mjs` write theirs when the run ends; `stepper-check.mjs` and `measure-figures.mjs` create theirs when the run starts and add each line as they go, so a run stopped part-way leaves the lines up to that point, without the closing line a finished run writes. `--json` prints the full report on stdout instead and writes no file: JSON from `shot.mjs` and `check.mjs`, plain text from `stepper-check.mjs` and `measure-figures.mjs`. Exit codes are the same either way.

## cloud.py: the browser tools on Modal

```bash
tools/cloud.py shot --figure ch05-thymus --states tools/states/ch05-thymus.json --viewport desktop,mobile --crop stage --out some/dir
tools/cloud.py --ref a5513d5 shot --figure ch05-thymus --out some/dir       # the site as of a commit
tools/cloud.py --include some/page.html shot --page some/page.html          # a page outside the site's own files
tools/cloud.py check
tools/cloud.py batch jobs.txt                                               # many runs in one call, one command a line
tools/cloud.py --cost
```

The first word is the tool, the rest its own options. The working tree goes along, the shots and reports come back to where the tool would have put them, and the exit code is the tool's. A `shot` run is split over containers by viewport, theme and twelve states at a time, one report per part: one state takes about 10 seconds, 90 shots about 40, and 1,000 shots cost about five cents. `--compare` and `--write` do not run there: shoot the old side with `--ref`, write pages locally.

To keep this machine free, the last commit is sent once and each call sends only the files that differ from it; at most `SO_CLOUD_CLIENTS` calls (default 12) run here at once and the others wait. For many figures use one `batch` call, not many small ones. Each run is counted in `tools/out/cloud-ledger.jsonl`. A file saved while the tree is being packed only makes it pack again. Past `SO_CLOUD_BUDGET` dollars (default 25), or once Modal bills more than `SO_CLOUD_PAID` dollars (default 0: only its free credit), nothing runs and the exit code is 3; `SO_CLOUD_LOCAL=1` runs the tool on this machine instead. When Modal cannot be reached the tool runs here. It needs `uv` and a signed-in Modal account. Once, and after a change to `cloud.py` or `package.json`: `modal deploy tools/cloud.py`.

## build-content.mjs: drafts → pages

```bash
node tools/build-content.mjs                 # every draft in content/drafts/
node tools/build-content.mjs --only 04       # one chapter (prefix or id; comma list ok: --only 04,05)
node tools/build-content.mjs --only _sample  # the sample page (_sample.html)
node tools/build-content.mjs --check         # parse and report problems, write nothing
node tools/build-content.mjs --only 04 --preview   # writes _preview-04-presentation.html instead of the real page
node tools/build-content.mjs --glossary-report     # + docs/reviews/glossary-conflicts.md
```

* Output: `<file>.html` at the repo root (file name from `assets/data/chapters.json`), plus `assets/data/glossary.json`, `assets/data/sources.json`, and the generated pages `glossary.html`, `sources.html` and `_dev.html` (build status: every page and figure id, module present or missing). All of these are regenerated from **all** drafts on every run, even with `--only`.
* Glossary: `content/glossary.md` (same `- id | Term | Definition` lines) is the canonical glossary, and its entries win. Ids it doesn't list use the earliest chapter's draft definition. "Introduced in…" points to the first chapter that uses `{{id}}`. Each run prints a one-line conflict count; `--glossary-report` writes `docs/reviews/glossary-conflicts.md` (every conflicting id, all variants with their drafts, first use, plus undefined and unused ids).
* Drafts named `_*.md` are dev samples. They get a page, but stay out of the site glossary/sources (their terms are embedded in the page).
* Writes are atomic and skipped when unchanged; re-running is idempotent.
* Warnings to act on: undefined glossary terms, citations without a source, figures without alt text, quiz options without explanations, unknown directives. Duplicate glossary ids are listed once per chapter.
* House style applied by the build: a citation marker always follows `. , ; :` ("you.¹", even if the draft wrote "you¹."). Quiz options are shuffled with a fixed seed (page id + question text), so the drafted order doesn't matter and the order never changes between builds. A warning appears when the key is the longest option in more than half of a page's questions.
* Chapter hero: one caps line over the title from `assets/data/chapters.json` (the Part, then the chapter's label: "Part I · The Immune System · Chapter 3"), the title, the subtitle as the dek, and the reading time and figure count.
* Chapter end: Next card (from the next draft's frontmatter: title, first sentence of `subtitle`, `reading_time`, `hero`), then the collapsed Sources, then the pager (Previous only, on the text column). The last chapter gets the end-of-book panel, with text from its frontmatter `coda:`.
* Per-chapter CSS for prose: create `assets/css/chapters/chNN.css`, then re-run the build so the page links it. Figure CSS goes in the figure's module.
* Stages: a `:::figure` block's `stage:` is `focus` (the plate: every figure of the guide), `light` or `dark` (the default; dev samples). Chapter heroes take theirs from the frontmatter `hero_stage:` (default `dark`), in the chapter hero and in the previous chapter's Next card; a hero `:::figure` block's own `stage:` wins.
* Reserved shape before mount (no layout shift): the build reads it from the measurements, the module or the draft, in the order given in `docs/FIGURES.md` §9.
* Delete `_preview-*.html` files when you're done (`tools/check.mjs` ignores them).

## shot.mjs: screenshots + diagnostics

```bash
node tools/shot.mjs --page _sample.html                                   # desktop, light, viewport shot
node tools/shot.mjs --page _sample.html --viewport desktop,mobile --theme light,dark --full
node tools/shot.mjs --page _sample.html --figure demo-stepper             # one figure, scrolled in, mounted
node tools/shot.mjs --page _sample.html --figure demo-stepper --click next --times 4 --wait 5000
node tools/shot.mjs --page _sample.html --figure demo-sim --reduced-motion
node tools/shot.mjs --page _sample.html --viewport mobile --tap "a.term[data-term=chemokine]"     # touch
node tools/shot.mjs --page _sample.html --hover "a.term[data-term=phagocytosis]" --scroll "#how-a-macrophage-eats"
node tools/shot.mjs --page _sample.html --click "[data-menu-toggle]" --viewport mobile             # chapter menu
node tools/shot.mjs --page _sample.html --figure demo-stepper --focus next --key ArrowRight --times 2
node tools/shot.mjs --page _sample.html --selector ".quiz" --click ".quiz__option[data-correct=false]"
node tools/shot.mjs --page _sample.html --eval "document.querySelector('.deep-dive').open = true" --selector ".deep-dive"
node tools/shot.mjs --figure ch05-thymus --states tools/states/ch05-thymus.json --viewport all --theme light,dark   # named states
node tools/shot.mjs --figure ch05-thymus --states tools/states/ch05-thymus.json --state run-1000 --crop stage
node tools/shot.mjs --figure ch04-mhc1-pathway --compare --viewport all --theme light,dark                   # this checkout vs main
node tools/shot.mjs --help
```

| Option | |
|---|---|
| `--page <file>` | page under the repo root (or positional). Default: the page holding `--figure`, else `index.html` |
| `--viewport` | `desktop` 1440×900 · `laptop` 1280×800 · `tablet` 768×1024 · `mobile` 390×844 (touch, 2×) · `small` 360×740 · `WxH` · `all` (= desktop, tablet, mobile). Comma list allowed |
| `--theme` | `light` / `dark` (emulates the OS preference). Comma list allowed |
| `--full` | full-page shot (scrolls first so lazy figures mount) |
| `--figure <id>` / `--selector <css>` | element shot (fixed header/TOC hidden during capture) |
| `--crop figure\|stage` | with `--figure`: the whole `<figure>` (default) or the stage alone, each plus 12 px. `--crop figure,stage` takes both in one run; the stage crops go to `<out>/stage/` under the same file names |
| `--jobs N` | with `--states`: the states are shot in chunks of four, up to N chunks at once, each in its own browser context (default 8, fewer on a small machine; 1 shoots them one after another). The shots are the same either way. All eight runs of a 35-state figure, both crops, take about three minutes |
| `--states <file.json>`, `--state a,b` | with `--figure`: shoot named states (below); `--state` picks some |
| `--compare [ref]` | shoot the same page, figure and states from git `ref` too (default `main`), side by side (below) |
| `--motion` | with `--states`/`--compare`: keep motion on for all of them (they emulate reduced motion by default, so stills are stable and step changes land on their end state; a state with `"motion": true` is shot in motion anyway, unless `--reduced-motion` is given) |
| `--click <css>` / `--tap <css>` / `--key <key>` + `--times N` | act N times, one screenshot after each (`-00` is before). The figure/selector is re-centered before every action and capture, so it stays "visible" (animations keep running) across the whole run. `next`, `prev`, `play` are shortcuts for the stepper of `--figure`. With `--figure`, `--click`/`--tap`/`--focus` selectors are looked up **inside that figure** (e.g. `--focus svg`) |
| `--wait <ms>` | settle time before each shot (default 500; 1800 with `--figure`) |
| `--scroll <css or px>`, `--hover <css>`, `--focus <css>`, `--eval <js>` | prepare the shot |
| `--reduced-motion`, `--dpr N`, `--out <dir>` (shots and report; default `tools/out/`, the report in `tools/out/reports/`), `--name <prefix>`, `--no-shot`, `--json` | |

The report is `tools/out/reports/shot-<figure id, --name or page>-<YYYYMMDD-HHMMSS>-<pid>.json` (with `--out <dir>`, in `<dir>`). Its summary line counts the runs (viewport × theme × target) and how many are not ok, the states, the shots, the states skipped by their `"viewports"`, the audits that pass (an audit that did not run, its module not loaded, is counted apart: `audit ok 6/8 · 2 not run`), the failed setups (a state whose figure was missing, failed or timed out before any action ran) and the failed actions. Then come the failure lines, `<runs> · <state or shot>: <what failed>`: run-level problems first (a run that could not finish, page error, console error, failed request, overflow, a figure that failed to mount; no state), then failed setups (`setup failed: figure timeout`), then audit failures (`audit small 1, overlaps 1`: the checks that found something, with their counts), then failed actions (the action's message), each group in the states' order. The same failure in several runs is one line naming them all: `mobile light`, or `desktop, tablet × light, dark` for each of those viewports in each of those themes. The JSON report (one object per viewport × theme × target, an array when there are several) includes `consoleErrors`, `consoleWarnings`, `pageErrors`, `failedRequests`, `overflow` (`detected`, document width, the elements sticking out), `figures` (`mounted`, `failed` with error, `pending`), `screenshots`, `problems` (states actions that failed), `audit` and `ok` (true when all of these are clean). Open the PNGs to review them; `tools/out/` is scratch space. Exit code 1 only when a run could not finish.

**Focus label audit.** For a figure on a Focus stage (`data-stage="focus"`), every shot also runs the kit's audit (`assets/js/focus/audit.js`, measured in the page) on its stage: `audit.<figure id>.<state or shot>` holds `texts`, `min` (smallest rendered px), `small` (text under 12 px), `overlaps`, `offStage`, `crossings` (leaders crossing), `throughText` (a leader through another label), `onArt` (text on drawn art), `haloOnArt` (haloed text on art, for review), `domains` (domain names, for review) and `ok`, then the text load, for review (it never changes `ok`): `words` (words of visible text on the stage, leaving out an open name card and domain names), `blocks` (separate text blocks: labels, headings, notes, readout captions, numbered badges, HUD tags), `domainWords` and `blockTexts` (each block's text with its word count). `words` is the number to compare across figures; `blocks` is approximate, so check it against `blockTexts`. The leaders are for review too: `leaders` (how many), `leaderEnds` (each label with what its leader lands on), `leaderBare` (leaders that end on bare ground) and `leaderThrough` (leaders that cross a drawn thing other than the one they name). These see a canvas crowd too: an end on one of its cells reads `crowd (cd8)`, on a vessel or another thing painted with it `the crowd's canvas #766b61`, and one on the painted tissue between them is bare; the other checks do not. The counting, grouping and leader rules are in the header of `assets/js/focus/audit.js`. In named shots (`--states`, `--compare`) the mouse moves to the page corner before the figure is recentred and before the audit, and a name card left open by a hover is cleared; a pinned card (a tap, click or Enter among the state's actions) and a keyboard-focus preview are part of the state and stay. Without `--figure`, every Focus figure on the page is audited once, under `page`. The checks read only the kit's `svg.fk-svg` (the text load also counts the stage's HTML tags and clock pills); a Focus stage drawn without the kit reports `texts: 0` and a note.

**States files** (`--states`): a JSON array (or `{ "states": [...] }`) of `{ "name": "excluded", "actions": [ ... ], "wait": 1200 }`. Every state starts from a fresh page load; actions run in order, each with its own `"wait"` (ms after it, default 400); `wait` on the state is the settle before the shot (default 800). Names are `[A-Za-z0-9_.-]`. `"viewports": ["mobile", "small"]` on a state shoots it only at those viewports (by `--viewport` name) and skips it elsewhere, with no shot and no problem: this is how a state built on a phone-only control keeps desktop and tablet runs from failing. `"motion": true` on a state shoots it with motion on, while the others in the file stay still: use it for what a figure shows only while it plays (a simulation's search, its pause, its end), and leave its `wait` and pauses long enough for the moment meant. How far a simulation has run by then depends on the machine, so two such shots are not compared byte for byte. The report names these states in `motionStates`. Actions, all scoped to the figure:

| Action | |
|---|---|
| `{ "click": "Excluded" }` | a control by exact accessible name, or exact visible text. If none is visible, collapsed disclosures (`aria-expanded="false"`) are opened (noted in `problems`) and controls whose name contains the text are accepted |
| `{ "tap": "Excluded" }` | the same control, tapped (touch viewports) |
| `{ "selector": ".tme-who__toggle" }` | click a CSS selector at its centre; `"at": [0.5, 0.15]` clicks at that fraction of its box instead (a part with other named parts over its middle) |
| `{ "step": 4 }` / `{ "next": 2 }` | go to stepper step 4 (1-based) / press Next twice, with the Next/Previous buttons (they exist at every width) |
| `{ "key": "ArrowRight", "focus": "svg", "times": 2 }` | press a key, after focusing a selector |
| `{ "hover": "[data-hit=pd1]" }` | hover a selector (its effects that last; a hover preview card is cleared before the shot: click to pin one) |
| `{ "eval": "fig.querySelector('…').click()" }` | JS in the page; `fig` is the `<figure>` |
| `{ "pause": 800 }` | just wait |

Examples: `tools/states/*.json`. Files are named `<id>-<state>-<viewport>-<theme>.png`.

**Compare** (`--compare [ref]`): `git archive <ref>` is extracted to `tools/out/compare/<ref>-<sha>/` (reused until the ref moves; no worktree, the checkout is untouched) and served on a second port. The same page (or the page holding `--figure` in each tree), figure and states are shot from both, as `<id>-<state>-<branch|main>-<viewport>-<theme>.png` (state `default` for a plain shot, `00`, `01`… for `--click` runs; a ref other than `main` is named after itself). The ref holds only committed work, so `--compare main` on `main` itself shows your uncommitted changes against the last commit. Pixel-identical pairs mean nothing visible changed: `cmp a.png b.png`.

## set-sheet.mjs: the figures side by side

```bash
node tools/set-sheet.mjs                                   # shoot each key state, desktop, 5 columns
node tools/set-sheet.mjs --viewport mobile --cols 7
node tools/set-sheet.mjs --from some/dir --out some/dir/sheets   # shots that exist already
```
A contact sheet of the guide's figures, one key state each, so the set can be read at a glance: how dark and how large each figure's subject is beside the others. The state for each figure comes from `tools/states/_sheet.json` (`{ "<figure id>": "<state name>" }`, in sheet order): a state with the mechanism in full view, not an empty first step or a naming card. The map runs in guide order: the home page, then each chapter (the interlude between chapters 7 and 8), its hero first. A figure with no states file (a chapter hero) takes the entry `"default"`: its plain shot, `<page>-<id>-<viewport>-light.png`, what `node tools/shot.mjs --figure <id> --crop stage --out <dir>/<id>` writes (with `--from`, the newest such file; without, shot that way); its report's problems, error, or the figure failing to mount flag it. A built figure (a `tools/states/<id>.json`) without an entry is skipped with a note.

| Option | |
|---|---|
| `--from <dir>` | lay out shots that already exist, `<dir>/<id>/<id>-<state>-<viewport>-light.png`: what `node tools/shot.mjs --figure <id> --states tools/states/<id>.json --crop stage --out <dir>/<id>` writes. The reports that command leaves in `<dir>/<id>/` (and a `summary.json` saved there from its `--json` output) flag states whose actions failed: for each state, the newest report that shot it or lists a problem with it, so a run that failed before its shot (`figure timeout`) leaves the older shot flagged. Without `--from`, each state is shot through `shot.mjs` (stage crop, light theme) into `<out>/set-sheet/<id>/` |
| `--viewport` | `desktop` (default) or `mobile` |
| `--cols N` | columns (default 5) |
| `--out <dir>` | output directory (default `tools/out/`) |

It writes `set-sheet-<viewport>-colour.png` and `set-sheet-<viewport>-grey.png`, the same sheet through a CSS `grayscale(1)` filter (luminance only). Each cell is the stage shot scaled to the column width (440 px desktop, 230 px mobile) with its aspect kept and nothing cropped, captioned with the figure id and state; rows align at the top. An entry with no shot keeps its place as an empty outlined cell, and a state whose actions failed is laid out as it stopped, marked in its caption. The JSON summary lists the cells, the notes and the files, with `ok: false` (and exit code 1) when a figure was skipped, a shot is missing or an action failed.

## measure-figures.mjs: reserve figure space (no layout shift)

```bash
node tools/measure-figures.mjs                 # every page
node tools/measure-figures.mjs 05-t-cells.html # one page, then: node tools/build-content.mjs --only 05
```
For each mounted figure, at 1440, 768 and 390 px wide, it records the stage aspect and how much the figure grows below its stage on mount (and, at 1440, the width an info card beside the stage takes; the 768 values are used for Focus figures only), in `assets/data/figure-sizes.json` (merged, atomic). The build reserves exactly that before the module loads, so the page doesn't jump as figures lazy-load. Re-run it after a figure's layout changes. The report, `tools/out/reports/measure-figures-<YYYYMMDD-HHMMSS>-<pid>.txt`, has a line per page measured, added as each page is done; the summary counts the pages and the figures measured. If a page cannot be measured, the run stops there and writes nothing to `figure-sizes.json`: the summary names the page and the error, and the error's stack follows on stderr.

## stepper-check.mjs: stepper state consistency

```bash
node tools/stepper-check.mjs --page _sample.html --figure demo-stepper [--viewport mobile] [--speed 20]
```
`--speed` is GSAP's time scale during the check (default 20, so steps play twenty times faster). Mounts every figure on the page first (so the page stops growing), re-centers the figure before each action, and clicks programmatically (works on phones where dots are hidden). Steps through with Next to record a reference state per step, then checks that Back, dot jumps in a scrambled order, rapid clicking, and reduced-motion jumps all land in exactly the same state (every attribute inside the stage, rounded; idle loops registered with `ctx.ambient` are ignored). If a figure only builds a stepper under reduced motion (a continuous sim otherwise, e.g. ch11-oncolytic), it checks Next against dot jumps there. Exit code 1 if anything disagrees. The report, `tools/out/reports/stepper-check-<id>-<viewport>-<YYYYMMDD-HHMMSS>-<pid>.txt`, has a line per path checked, added as each is checked, with up to six differing attributes under each that disagrees; the summary counts the steps, the paths that agree and the problems, and names each problem.

## check.mjs: site-wide checker

```bash
node tools/check.mjs                       # every page at the root (except _preview-*)
node tools/check.mjs _sample.html 04-presentation.html
node tools/check.mjs --quiet               # the report lists only pages with problems
node tools/check.mjs --strict              # warnings fail too
node tools/check.mjs --pending-ok          # unbuilt figure modules are warnings, not errors
node tools/check.mjs --json                # the report as JSON, on stdout
```
The report, `tools/out/reports/check-<YYYYMMDD-HHMMSS>-<pid>.txt`, lists each page with its errors and warnings; the summary counts pages, errors and warnings, and when the run fails, lists each error (with `--strict`, each warning too) with its page. Each page is loaded at 390px with all figures force-mounted. Errors: console/page errors, failed requests, horizontal overflow at 390px, figures that fail to mount, a hero whose plate (painted before it mounts) is not the colour of the ground it draws, figure modules not built yet (one line per page; a warning with `--pending-ok`), figures without fallback text, broken internal links and anchors, `data-term` ids missing from `glossary.json`, `<img>` without alt, duplicate ids. Warnings: console warnings, links to pages listed in `chapters.json` that aren't built yet, unlinked per-chapter CSS. Exit code 1 on errors.

## vendor.mjs: refresh vendored assets

```bash
node tools/vendor.mjs
```
Copies the variable fonts (Fraunces, Source Serif 4, Inter; latin + latin-ext) into `assets/fonts/`, and GSAP's ES-module build (minified per file) into `assets/vendor/gsap/`, regenerating `assets/vendor/gsap/index.js`. Only needed after upgrading the npm packages.

## minify-site.sh: smaller code for readers

```bash
tools/minify-site.sh <copy of the site>
```
Strips comments and shortens names in every script of an assembled copy of the site, in place; paths and exports stay, nothing is bundled, so the repository is served as it is and readers get about a third less code. The publishing workflow (`.github/workflows/pages.yml`) runs it on `_site`; it refuses to run on the repository. Each script also gets the first line `//# allFunctionsCalledOnLoad`, which has Chrome compile a figure's code while it loads, off the main thread (the kit's files carry it in the repository too). After a change to it, test the result as readers get it: check and shoot a minified copy.

## site-audit.mjs: site-level QA (accessibility, browsers, performance, hosting)

```bash
node tools/site-audit.mjs axe        [pages…]   # axe-core (WCAG 2.2 AA + best practice), light+dark × desktop+390px, figures mounted
node tools/site-audit.mjs keyboard   [pages…]   # Tab order, visible focus, skip link, theme/chapter menus, popovers, quiz, Go deeper, stepper
node tools/site-audit.mjs browsers   [pages…] [--browsers webkit,firefox,chromium]   # console errors, figures mount, 390px overflow, fonts, API support
node tools/site-audit.mjs perf       [pages…] [--throttle 4]   # bytes (raw + gzip), FCP/LCP/CLS, script time, long tasks while scrolling, slowest figure mounts
node tools/site-audit.mjs lazy       [pages…]   # no figure module fetched before it nears the viewport; idle rAF/s when no figure is on screen
node tools/site-audit.mjs motion     [pages…]   # prefers-reduced-motion: every visible figure is still (no rAF loop, no CSS animation)
node tools/site-audit.mjs subpath    [pages…]   # copies the site to <tmp>/site/sub/dir/, serves the parent: pages, figures, fonts, glossary + menu fetches
node tools/site-audit.mjs file       [pages…]   # file:// shows figure descriptions and quiz explanations (no dead buttons)
node tools/site-audit.mjs meta                  # lang, title, description, Open Graph/Twitter, icons, theme-color; dev pages unlinked + noindex
node tools/site-audit.mjs all  [--json out.json] [--quiet]
```
Default pages are the reader-facing ones (chapters.json pages + extras); dev pages are only audited when named. Under `all`, pages are measured in parallel and a mount time can read a quarter high; before acting on one, run `perf` on that page alone. Findings in shared code are errors; findings inside a figure are listed by figure id (warnings). Exit code 1 on errors. `npm install` in `tools/` brings `@axe-core/playwright`; the extra engines need `npx playwright install webkit firefox`. An engine that cannot start is skipped with a warning. The figure loader records `loadMs`/`mountMs` per figure in `window.__so.figures()`, which `perf` uses.

## profile-mount.mjs: where a figure's mount spends its time

```bash
node tools/profile-mount.mjs ch05-kill                                      # desktop, CPU slowed four times, median of three mounts
node tools/profile-mount.mjs ch05-kill ch08-tail --viewport mobile --runs 5 --top 30
node tools/profile-mount.mjs ch05-kill --in figures/                        # only the functions of the figure's own module
node tools/profile-mount.mjs ch05-kill --against explorations/x/before      # the same with the files under that folder laid over the site
```
Each figure is mounted alone on a fresh page, its modules already fetched and nothing else mounted, so its time is that of a cold start: the longest task (what holds up scrolling), the mount from start to end (with the turns a mount in parts gives the page), how long the main thread was busy until a second after it, the style and layout work forced inside it, and the elements made. One more mount under V8's profiler gives the self time by file and the functions with the most, each with its self and total time; what the browser does itself (`setAttribute`, `getBBox`, a forced layout) has the functions that called for it. A read of a box or a computed style after a write shows as the self time of the function that reads.

| Option | |
|---|---|
| `--viewport`, `--throttle N` | as `shot.mjs`; how many times slower the CPU (default 4) |
| `--runs N` | mounts the medians are taken from (default 3) |
| `--top N`, `--in <part of a path>` | how many functions are listed (default 15; 0: no profile), and from which files |
| `--against <dir>` | mounts both versions in turn, in one browser, and prints both: the files that exist under `<dir>` (`<dir>/assets/js/…`) are served in place of the site's. A cloud machine is up to a fifth faster or slower than the next, so compare two versions this way and not in two runs. It also says whether both draw the same markup under reduced motion, or where they first part |
| `--out <dir>` | also saves `<id>-<viewport>.cpuprofile`, which the Performance panel of Chrome's DevTools opens |
| `--json` | the numbers alone |

Exit code 1 if a figure is on no page or does not mount.

## make-images.mjs: share card and PNG icons

```bash
node tools/make-images.mjs            # assets/img/share-card.jpg (1200×630), favicon-32.png, apple-touch-icon.png
tools/cloud.py make-images            # the same three files, made on Modal
```
The share card is the live home hero (its reduced-motion still: a killer T cell meeting the cancer cell) with the title and tagline, no chrome. Icons are rendered from `assets/img/favicon.svg` (the brand mark). Re-run after a brand or home-hero change. Social sites need absolute image URLs: set `site.url` in `assets/data/chapters.json` (e.g. `"https://example.org/self-and-other/"`) and rebuild; the build then also writes `canonical`, `og:url` and `sitemap.xml` (reader pages only). The shared `<head>` block (icons, theme colors, social cards, theme boot script) lives in `tools/lib/template.mjs`; the build copies it into the hand-written `index.html` and `about.html` between `<!-- head:start -->` and `<!-- head:end -->`.

## Fonts

Jost (`jost-latin-wght-normal.woff2`, variable weight, latin) and Didact Gothic (`didact-gothic-greek-400-normal.woff2`, Greek only, through `unicode-range`) set the site's headings and interface text and the type inside Focus stages (`--font-focus`, `fonts.css`); every page preloads Jost, with Source Serif 4 roman and italic (the dek under each page's title is italic, and a late italic would reflow the hero): `page()` in `lib/template.mjs`; `index.html` and `about.html` by hand. Their OFL texts are beside them (`OFL-jost.txt`, `OFL-didact-gothic.txt`); `vendor.mjs` doesn't manage them.

`assets/fonts/` holds the variable woff2 files from `vendor.mjs` plus one hand-made subset, `fraunces-amp-italic.woff2`: the italic swash ampersand of the wordmark and the cover title, so no page downloads the 146 KB italic face for it. Fraunces and Inter otherwise serve only the dark and light stages of the dev samples. After upgrading Fraunces, regenerate the subset (fontTools: `pip install fonttools brotli`):
```bash
pyftsubset assets/fonts/fraunces-latin-italic.woff2 --unicodes=U+0026 --layout-features='*' --flavor=woff2 --output-file=assets/fonts/fraunces-amp-italic.woff2
```

## Preview and deploy

The site is plain static files with relative paths: no build step at serve time, no server configuration, no `robots.txt` needed (dev pages carry `<meta name="robots" content="noindex">` and nothing reader-facing links to them).

* **Preview** from the repo root (ES modules don't load from `file://`; opened that way, pages fall back to text descriptions of the figures):
  ```bash
  python3 -m http.server 8000        # → http://localhost:8000/
  npx serve .                        # or any static server
  ```
* **Deploy** to any static host (GitHub Pages, Netlify, Cloudflare Pages, S3, a plain web server), at the domain root or under a subpath (`/repo/` works as is). Before deploying: set `site.url` in `assets/data/chapters.json` and run `node tools/build-content.mjs`. The repo's own deploy is `.github/workflows/pages.yml`: its `rsync` exclude list defines the published files, and `minify-site.sh` compresses the scripts of the copy. For another host, do the same and also exclude untracked local folders (`explorations/`).
  Let the host gzip/brotli text files. Nothing is fingerprinted, so cache HTML, `assets/js/` and `assets/data/` briefly (or revalidate) and `assets/fonts/`, `assets/img/` and `assets/vendor/` for long.

## Files
```
tools/
  build-content.mjs   drafts → pages, glossary.json, sources.json
  cloud.py            the browser tools on Modal
  shot.mjs            screenshots + diagnostics, states, Focus label audit and text load, compare with main
  set-sheet.mjs       contact sheet of the figures (one key state each), colour and greyscale
  states/             a states file per figure (<id>.json); _sheet.json: set-sheet.mjs's key states
  check.mjs           site-wide checks
  stepper-check.mjs   stepper consistency
  measure-figures.mjs mounted figure sizes → assets/data/figure-sizes.json
  site-audit.mjs      site-level QA: axe, keyboard, WebKit/Firefox, performance, lazy loading, reduced motion, subpath, file://, metadata
  profile-mount.mjs   what a figure's mount spends its time on, two versions side by side
  make-images.mjs     share card (1200×630) + PNG icons from the live site
  vendor.mjs          fonts + GSAP vendoring
  reading-copy.py     drafts → docs/aggregate/book-reading-copy*.md (git-ignored)
  amass.sh            Amass REST helper for fact checks (PLAN §2)
  minify-site.sh      compresses the scripts of an assembled copy of the site
  stage-artifact.sh   packages the site as a Claude Artifact
  lib/template.mjs    page shell (header, footer, <head>); shared by the build
  lib/browser.mjs     the tools' browser: Playwright's Chromium, else the system Chrome
  lib/server.mjs      ephemeral static server, viewports, probes
  lib/site-pages.mjs  the list of site pages, shared by the tools
  lib/report.mjs      report files and summaries of shot, check, stepper-check and measure-figures
  out/                screenshots (scratch); out/reports/: the QA tools' reports; out/compare/: git-archive trees for shot.mjs --compare; out/set-sheet/: set-sheet.mjs's shots
```
