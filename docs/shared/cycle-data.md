# `shared/cycle-data.js`: the cancer-immunity cycle's data

The seven-step cycle (Chen & Mellman 2013), as data shared by the figures that show it (FIGURE-AUDIT §2B, §3): `ch07-cycle` *learns* the steps, `ch12-resistance` *diagnoses*, `ch12-combinations` *treats*, and `int-timeline` reads its STATUS strings. Each figure draws the wheel with the Focus kit.

```js
import { STEPS, THERAPIES, FAMILIES, MECHANISMS, PROFILES, TRAY, STATUS, CHAPTERS,
         step, therapy, mechanism, profile, statusOf, chapterLink, richText, plainText,
         therapyPreview, PD1_RINGS, evaluateCombination, statesFromStrengths } from './shared/cycle-data.js';
```

`cycle-data.js` is the **single source of truth** for step names, therapy mappings and every "approved / in trials / company-reported" phrase. Never retype these strings in a figure: import them.

All arrays are frozen. Step numbers are **1-based** everywhere. Text marked `[[term|explanation]]` is rich text: render with `richText()` (dotted-underline term + tooltip) or strip with `plainText()`.

### 1. `STEPS` (7) and `step(n | id)`

```js
{ n: 1, id: 'release', short: 'Release', name: 'Release of cancer antigens',
  location: 'tumor' | 'tumor-node' | 'node' | 'blood', where: 'Tumor',          // where = display string
  what: 'Cancer cells die and spill …',  breaks: 'Some tumors have few … [[a low mutation count|…]] …',
  escapes: ['Hide'],                      // Chapter 7 escape routes that break or weaken this step
  chapter: 7 }
```
Ids are stable: `release, presentation, priming, trafficking, infiltration, recognition, killing`. `what` / `breaks` are the Chapter 7 spec text, verbatim.

`BANDS`: `[{ id: 'tumor', label: 'Tumor', from: 3.5, to: 8 }, { id: 'node', label: 'Lymph node', from: 1, to: 2.5 }, { id: 'blood', label: 'Blood', from: 2.5, to: 3.5 }]` in *positions* (step k sits at position k − 1; 7 ≡ 0).

### 2. `STATUS`: one string per claim

`STATUS[key] = { tag, text, chapter }`: `tag` is a short label for chips and badges, `text` the full status line. **Copy them verbatim** (FIGURE-AUDIT §7, points 1 and 2).

| key | `tag` | used by |
|---|---|---|
| `mrna-vaccine` | "Clinical trial, not yet approved" | int-timeline, ch06-antigen-kinds, ch07-cycle, ch11-four-fixes, ch11-personal-vaccine, ch12-combinations (real-world card: `STATUS['mrna-vaccine'].text + ' (Chapter 11).'`). `text`: "A personalized mRNA vaccine added to pembrolizumab after surgery reduced recurrences in a phase 3 melanoma trial (2026): at two years 82% of patients were alive without a recurrence, versus 70% on pembrolizumab alone; not yet approved" |
| `satri-cel` | "Approved in China, June 2026" | `text` (lower-case start, for embedding): "approved in China (June 2026) for Claudin18.2-positive advanced stomach cancer — the first CAR-T approved for a solid tumor". Used inside `STATUS['car-t'].text` |
| one key per therapy (`radiation`, `vaccine`, `anti-pd1`, `tgfb-block`, `car-t` …) | e.g. "Approved", "One approved in China, 2026", "Failed in phase 3" | ch07-cycle chips, ch12 tray |

`STATUS.vaccine.text` and `STATUS['car-t'].text` are **composed** from those two claim strings, so each claim exists once. `statusOf(therapyOrId)` → the STATUS entry for a therapy.

### 3. `THERAPIES` (15), `therapy(id)` and `FAMILIES`

```js
{ id: 'car-t', label: 'CAR-T cells', ch07: true, family: 'byo',
  acts: [],             // main sites (full gold ring)
  also: [],             // secondary sites (thin gold ring): anti-PD-1 → also: [3]
  skips: [1, 2, 3],     // steps it makes unnecessary
  replaces: [6],        // steps it performs by an engineered route (no MHC display needed)
  entersAt: 4,          // where its ready-made killers join the cycle (null if none)
  how: 'Ready-made T cells with a synthetic receptor …',          // one-line how (ch07 spec, verbatim)
  bypass: 'CAR-T cells are ready-made killers that join the cycle at step 4. They still have to travel, get in and kill.',
  status: 'car-t',      // STATUS key
  chapters: [10] }
```
Rule (checked at load): no therapy skips or replaces steps 4, 5 or 7.

**Anti-PD-1 / PD-L1**: `acts: [7]` (killing, main: Chen & Mellman place it there), `also: [3]` (refuels priming/expansion from the stem-like reserve in lymph nodes and blood). Anti-CTLA-4 stays `acts: [3]`. `PD1_RINGS` = `{ acts: [7], also: [3] }` for ch12-resistance's switch. Ids: `radiation, chemo-icd, oncolytic, vaccine, innate-agonist, anti-ctla4, il2, anti-vegf, tgfb-block, anti-pd1, anti-lag3, ido-inhib, car-t, til-tcrt, bispecific`. `ch07: true` marks the seven Chapter 7 chips.

`FAMILIES` (Chapter 7 tray order): `start` "Start the cycle" (radiation, vaccine) · `brakes` "Release the brakes" (anti-ctla4, anti-pd1) · `walls` "Lower the walls" (tgfb-block) · `byo` "Ready-made or redirected killers" (car-t, bispecific).

Chapter links (`chapters`): Ch 8 checkpoints (anti-CTLA-4, anti-PD-1, anti-LAG-3, IDO) · Ch 9 T-cell engagers · Ch 10 CAR-T, TIL/TCR-T · Ch 11 vaccines, oncolytic viruses · Ch 12 radiation, chemotherapy, innate stimulants (STING), IL-2, anti-VEGF, TGF-β blockers. `CHAPTERS[n]` → `{ n, href: '08-checkpoints.html', label: 'Chapter 8' }`; `chapterLink(n)` → `'→ Chapter 8'` HTML anchor string.

### 4. `therapyPreview(therapyId)` (Chapter 7 "Where Part III treatments act", display only)

Never computes an outcome (only ch12-combinations prescribes). Returns
```js
{ therapy,                       // the THERAPIES entry
  states,                        // engineered killers: skipped 1–3 ("not needed"), replaced 6 with tag "no MHC needed"; else []
  rings: { acts: [...], also: [...], entersAt: [...] },   // the step rings a figure draws for the therapy on its wheel
  line,                          // "<label>: <how>", or the `bypass` text for engineered killers
  detail,                        // "It acts mainly at step 7, Killing, and also at step 3, Priming." / "Still needed: 4 Trafficking, 5 Infiltration and 7 Killing."
  needs }                        // engineered killers: steps they still need ([4, 5, 7]; TIL/TCR-T [4, 5, 6, 7])
```

### 5. `MECHANISMS` (7, ch12-resistance chips) and `mechanism(id)`

```js
{ id: 'excluded', n: 5, title: 'Excluded', subtitle: 'Stroma keeps T cells at the edge',
  states: [{ step: 5, state: 'broken' }, { step: 4, state: 'weak' }],
  halo: null,                                     // host-factors: { dense: [2, 3], faint: [6] }
  pd1: { outcome: 'no', text: '✕ Not fixed — T cells still can’t get in', label: 'Not fixed — T cells still can’t get in', states: [...] },
                                                  // outcome: 'yes' | 'partial' | 'no' | 'varies' (ctx.ui.badge kinds); text = with glyph, label = without
  icon: 'shield',                                 // suggested ctx.iconSVG / icon() name (minus, x, padlock, bolt, shield, layers, tilde)
  ch07: 'Build walls', tme: 'excluded', profile: 'B', chapter: 12 }
```
Ids in chip order: `brake-on, nothing-new, shop-window, deaf, excluded, no-scouts, host` (titles and badge strings are the round-2 ch12-resistance spec's, verbatim; badge 6 is `'partial'` "≈ A little help at most — …"). `pd1.states` is the wheel state with the anti-PD-1 switch on (e.g. `brake-on` → step 7 `'repaired'`; `no-scouts` → step 7 weak with a higher `strength`); add the rings from `PD1_RINGS`.

### 6. `PROFILES` (A–D) and `TRAY` (7 tiles), ch12-combinations

```js
{ id: 'A', label: 'Inflamed but braked', term: 'Inflamed', mechanism: 'brake-on',
  strengths: [0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.2], description: 'T cells are inside and recognize the tumor, but PD-L1 brakes them.' }
```
B "Excluded" (mechanism `excluded`), C "Desert (cold)" (`no-scouts`), D "Inflamed but hidden (MHC loss)" (`shop-window`); labels and descriptions are the round-2 ch12-combinations spec's, verbatim. Show the mechanism's icon (A ↔ Brake on, B ↔ Excluded, C ↔ No scouts, D ↔ Shop window shut; FIGURE-AUDIT §2B).

```js
{ id: 'engineered', n: 6, label: 'Engineered killers', subtitle: 'CAR-T cells, T-cell engagers',
  therapies: ['car-t', 'bispecific'], add: {}, side: 2,
  acts: [], also: [], skips: [1, 2, 3], replaces: [6], entersAt: [4] }      // derived from THERAPIES
```
`add` = `{ step: delta }` (the spec's model numbers, exactly); `acts` / `also` / `skips` / `replaces` / `entersAt` are **derived from THERAPIES**, so the two chapters cannot disagree (e.g. the anti-PD-1 tile rings 6 and 7, thin-rings 3, but only adds to s7; the IDO tile rings 7 and adds nothing). `trayTile(id)` looks one up.

### 7. Model helpers

```js
evaluateCombination(profileId, tileIds) → {
  strengths,            // 7 numbers, capped at 1, rounded to 2 decimals; skipped / replaced = 1
  states,               // each step's state for the wheel (statesFromStrengths)
  control,              // min over steps
  tier: 'growing' | 'partial' | 'strong',      // < 0.40 | 0.40–0.69 | ≥ 0.70
  limiting,             // first step (clockwise from 1) at the minimum
  sideEffects, sideTier: 'manageable' | 'substantial' | 'too-much',   // ≤ 2 | 2.5–4 | > 4
  rings: { acts: [{ step, count }], also: [...], entersAt: [...] } }

statesFromStrengths(strengths, { skips = [], replaces = [] }) → [{ step, state, strength }]
```
All the spec's sanity checks hold (A + anti-PD-1 → strong; B never reaches strong; D + engineered killers + anti-PD-1 → strong 0.80; IDO adds nothing …); `selfTest()` asserts them (and the Chapter 7 preview mappings) and returns `[]` when all pass: `node -e "import('./assets/js/figures/shared/cycle-data.js').then(m => console.log(m.selfTest()))"`.

### 8. Text helpers

```js
richText('Walls. … the signal [[TGF-β|A scarring signal …]] helps …') → [{ text }, { term: 'TGF-β', note: 'A scarring signal …' }, { text }]
plainText(str) → string without markup (for aria-labels)
```
