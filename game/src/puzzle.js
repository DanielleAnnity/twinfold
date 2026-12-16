// A stage made ready to play: its theme's scene laid out from the stage's seed, then a set of
// differences chosen on it (differences.js). The layout is always the same for a stage; the
// differences change with each attempt.
import { buildPuzzle } from './differences.js';
import { THEMES } from './scenes/index.js';
import { createRandom, mixSeed } from './random.js';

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
