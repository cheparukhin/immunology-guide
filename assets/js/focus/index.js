//# allFunctionsCalledOnLoad
// Focus kit: one import for a figure module.
//   import * as F from '../focus/index.js';      (from assets/js/figures/<id>.js)
// API and conventions: README.md in this folder.
// The drawing modules (glyphs, molecules, proteins, groove, cells, bodies, marks, contact, pathogens, organelles, places, tissue, dna), the canvas sprites and
// the hero frame are re-exported whole, so what they add is in F at once; the stage, type, readout,
// naming, audit and motion modules are listed by name, and those names win any clash (there is none
// today: keep every exported name unique across the kit).
// The pen (ink.js) comes as one namespace, F.I: its fx, rng, polar and spline are its own, not svg.js's. The traced
// shapes (shapes.js) are not re-exported: the module that draws molecules imports them.
export * as I from './ink.js';
export * from './svg.js';
export * from './tokens.js';
export * from './glyphs.js';
export * from './molecules.js';
export * from './proteins.js';
export * from './groove.js';
export * from './cells.js';
export * from './bodies.js';
export * from './marks.js';
export * from './contact.js';
export * from './pathogens.js';
export * from './organelles.js';
export * from './places.js';
export * from './tissue.js';
export * from './dna.js';
export * from './sprites.js';
export * from './hero.js';
export { loupe, magnifier } from './loupe.js';
export { text, lines, caps, note, clock, leader, label, labels, labelBatch, measureLabel, leaderFrom, nearestTarget, nearestClear, badge, key, wrap } from './labels.js';
export { audit } from './audit.js';
export { tally, dial, bar } from './readouts.js';
export { Spring, springStep, springEase, seg, smooth, settle, EASE, DUR, fade, move, setAlpha, setAutoAlpha, readTransforms, later, breathe } from './motion.js';
export { focusStage, pickLayout, fontsReady, FIT } from './stage.js';
export { namer } from './name.js';
