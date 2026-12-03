// Focus kit: one import for a figure module.
//   import * as F from '../focus/index.js';      (from assets/js/figures/<id>.js)
// API and conventions: README.md in this folder.
// The drawing modules (glyphs, molecules, groove, cells, marks, pathogens, organelles, places, dna), the canvas sprites and
// the hero frame are re-exported whole, so what they add is in F at once; the stage, type, readout,
// naming, audit and motion modules are listed by name, and those names win any clash (there is none
// today: keep every exported name unique across the kit).
export * from './svg.js';
export * from './tokens.js';
export * from './glyphs.js';
export * from './molecules.js';
export * from './groove.js';
export * from './cells.js';
export * from './marks.js';
export * from './pathogens.js';
export * from './organelles.js';
export * from './places.js';
export * from './dna.js';
export * from './sprites.js';
export * from './hero.js';
export { loupe, magnifier } from './loupe.js';
export { text, lines, caps, note, clock, leader, label, labels, labelBatch, measureLabel, leaderFrom, nearestTarget, nearestClear, badge, key, wrap } from './labels.js';
export { audit } from './audit.js';
export { tally, dial, bar } from './readouts.js';
export { Spring, springStep, springEase, seg, smooth, settle, EASE, DUR, fade, move, setAlpha, setAutoAlpha, readTransforms, later } from './motion.js';
export { focusStage, pickLayout, fontsReady, FIT } from './stage.js';
export { namer } from './name.js';
