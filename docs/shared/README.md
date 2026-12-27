# Shared figure components: API docs

The modules in `assets/js/figures/shared/`, one doc per component. The guide's figures share their drawing through the kit (`assets/js/focus/README.md`), so the last column says what such a figure uses. `cell-actions`, `activity-meter`, `synapse` and the sprites and effects of `agents` draw with the art library and serve only the dev samples:

| File | Component | In a figure of the guide |
|---|---|---|
| `chart.md` | `shared/chart.js` (scales, axes, lines, bars, bands, thresholds, rows, cursor) | used as is, on the plate |
| `unit-grid.md` | `shared/unit-grid.js` | charts use it; illustrated figures count with the kit's `tally` |
| `cell-actions.md` | `shared/cell-actions.js` (stepper-safe dock / recognize / kill / divide / emit …) | its grammar (FIGURE-AUDIT §4 rule 6), built from kit cells and the kit's motion (`move`, `fade`, `EASE`) |
| `agents.md` | `shared/agents.js` (canvas crowds) | its seeded helpers (`rng`, `fixedStep`, `rateToP`, `spatialHash`, `walk`, `relax`); crowds are drawn with the kit's `crowd()` |
| `activity-meter.md` | `shared/activity-meter.js` | the kit's `bar` and `dial` |
| `synapse.md` | `shared/synapse.js` | the kit's molecules, placed `SYN.gap` apart |
| `cycle-data.md` | `shared/cycle-data.js` (the cancer-immunity cycle's steps, therapies and status strings) | used as is (its STATUS strings are the single source); the wheel is drawn with the kit |

Each doc gives exact signatures first, then a minimal example (15 lines at most) that runs inside a figure's `mount(fig, ctx)`, then stepper-safety notes, theme handling (light or dark stage) and reduced-motion behavior. The `ctx` and `ctx.ui` API is in `docs/FIGURES.md`.
