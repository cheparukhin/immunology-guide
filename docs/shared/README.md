# Shared figure components: API docs

The modules in `assets/js/figures/shared/`, one doc per component. Drawing for Focus figures is shared through the kit (`assets/js/focus/README.md`), so the last column says what a Focus figure uses:

| File | Component | In a Focus figure |
|---|---|---|
| `chart.md` | `shared/chart.js` (scales, axes, lines, bars, bands, thresholds, rows, cursor) | used as is, on the plate |
| `unit-grid.md` | `shared/unit-grid.js` | charts use it; illustrated figures count with the kit's `tally` |
| `cell-actions.md` | `shared/cell-actions.js` (stepper-safe dock / recognize / kill / divide / emit …) | its grammar (FIGURE-AUDIT §4 rule 6), built from kit cells and the kit's motion (`move`, `fade`, `EASE`) |
| `agents.md` | `shared/agents.js` (canvas crowds) | its seeded helpers (`rng`, `fixedStep`, `rateToP`, `spatialHash`, `walk`, `relax`); crowds are drawn with the kit's `crowd()` |
| `activity-meter.md` | `shared/activity-meter.js` | the kit's `bar` and `dial` |
| `synapse.md` | `shared/synapse.js` | the kit's molecules, placed `SYN.gap` apart |
| `cycle-wheel.md` | `shared/cycle-wheel.js` + `shared/cycle-data.js` | `cycle-data.js` as is (its STATUS strings are the single source); the wheel drawn with the kit |
| `hero-kit.md` | `shared/hero-kit.js` | the kit's `hero.js` |
| (none) | `shared/exhaustion-marks.js` (the brake badge and TOX tag of the dark-stage exhaustion figures) | the kit's chips and marks |

Each doc gives exact signatures first, then a minimal example (15 lines at most) that runs inside a figure's `mount(fig, ctx)`, then stepper-safety notes, theme handling (light or dark stage) and reduced-motion behavior. The `ctx` and `ctx.ui` API is in `docs/FIGURES.md`.
