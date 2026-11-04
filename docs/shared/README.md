# Shared figure components: API docs

Each platform task that builds a shared component in `assets/js/figures/shared/` publishes its API here, one file per component. Drawing for Focus figures is shared through the kit instead (`assets/js/focus/README.md`), so the last column says what a Focus figure uses:

| File | Component | Owner | In a Focus figure |
|---|---|---|---|
| `chart.md` | `shared/chart.js` (scales, axes, lines, bars, bands, thresholds, rows, cursor) | P3 | used as is, on the plate |
| `unit-grid.md` | `shared/unit-grid.js` | P3 | charts use it; illustrated figures count with the kit's `tally` |
| `cell-actions.md` | `shared/cell-actions.js` (stepper-safe dock / recognize / kill / divide / emit …) | P4 | its grammar (FIGURE-AUDIT §4 rule 6), built from kit cells and the kit's motion (`move`, `fade`, `EASE`) |
| `agents.md` | `shared/agents.js` (canvas crowds) | P4 | its seeded helpers (`rng`, `fixedStep`, `rateToP`, `spatialHash`, `walk`, `relax`); crowds are drawn with the kit's `crowd()` |
| `activity-meter.md` | `shared/activity-meter.js` | P4 | the kit's `bar` and `dial` |
| `synapse.md` | `shared/synapse.js` | P4 | the kit's molecules, placed `SYN.gap` apart |
| `cycle-wheel.md` | `shared/cycle-wheel.js` + `shared/cycle-data.js` | P5 | `cycle-data.js` as is (its STATUS strings are the single source); the wheel drawn in Focus |
| `hero-kit.md` | `shared/hero-kit.js` | H | the kit's `hero.js` |

Conventions for these docs: exact signatures first, then a minimal example (≤ 15 lines) that runs inside a figure `mount(fig, ctx)`, then stepper-safety notes, theme handling (light vs dark stage) and reduced-motion behavior. The `ctx` / `ctx.ui` API itself is documented in `docs/FIGURES.md` (owned by the foundation).
