// The campaign: three sets of four scenes, one of each theme per set. Each later set packs the
// scenes fuller, hides more differences and leans on the sly ones, with less time for each.
import { cafe } from './scenes/cafe.js';
import { forest } from './scenes/forest.js';
import { harbor } from './scenes/harbor.js';
import { market } from './scenes/market.js';
import { createRandom, mixSeed } from './random.js';
import { buildPuzzle } from './differences.js';

export const THEMES = { harbor, cafe, market, forest };

export const SETS = [
  { name: 'Morning Stroll', blurb: 'Plain changes to warm up' },
  { name: 'Golden Hour', blurb: 'Busier scenes, slyer changes' },
  { name: 'Night Owl', blurb: 'Tiny details, tight clock' },
];

export const STAGES = [
  { set: 0, theme: 'harbor', seed: 101, diffs: 5, time: 90 },
  { set: 0, theme: 'cafe', seed: 202, diffs: 5, time: 90 },
  { set: 0, theme: 'market', seed: 303, diffs: 6, time: 100 },
  { set: 0, theme: 'forest', seed: 404, diffs: 6, time: 100 },
  { set: 1, theme: 'cafe', seed: 505, diffs: 7, time: 100 },
  { set: 1, theme: 'harbor', seed: 606, diffs: 7, time: 100 },
  { set: 1, theme: 'forest', seed: 707, diffs: 7, time: 95 },
  { set: 1, theme: 'market', seed: 808, diffs: 8, time: 105 },
  { set: 2, theme: 'market', seed: 909, diffs: 8, time: 100 },
  { set: 2, theme: 'forest', seed: 1010, diffs: 8, time: 95 },
  { set: 2, theme: 'harbor', seed: 1111, diffs: 9, time: 105 },
  { set: 2, theme: 'cafe', seed: 1212, diffs: 9, time: 100 },
].map((stage, index) => ({ ...stage, index, tier: stage.set }));

/** The scene of a stage: always the same layout for the same stage. */
export function stageScene(stage) {
  const theme = THEMES[stage.theme];
  return { theme, scene: theme.compose(createRandom(stage.seed), stage.tier) };
}

/**
 * A stage ready to play: its scene and a set of differences. `attempt` varies the differences, so
 * a retry is a fresh hunt in the same place rather than a memory test.
 */
export function prepareStage(stage, attempt = 0) {
  const { theme, scene } = stageScene(stage);
  const puzzle = buildPuzzle(theme, scene, stage.diffs, stage.tier, createRandom(mixSeed(stage.seed, attempt)));
  return { stage, theme, backdrop: scene.backdrop, ...puzzle };
}
