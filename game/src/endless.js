// Endless Hunt, the mode beside the campaign: scene after scene on one clock. Every find tops the
// clock up, every clear tops it up more, and the run ends when it runs dry. Later scenes are busier
// and slyer and a find buys less time, so the pressure builds the longer a run lasts. Rules only:
// game.js draws it and screens.js shows the run's result.
import { ENDLESS } from './config.js';
import { addTime, createRound } from './round.js';
import { prepareStage } from './puzzle.js';
import { mixSeed } from './random.js';

const THEME_CYCLE = ['harbor', 'cafe', 'market', 'forest'];

export function createRun(seed) {
  return { seed, start: seed % THEME_CYCLE.length, scene: 0, score: 0, finds: 0, misses: 0, hintsLeft: ENDLESS.hints, time: ENDLESS.startTime };
}

/**
 * Scene n of a run: the themes in turn from the run's starting one, a fresh layout every scene,
 * one more difference every second scene, the slyer tiers as the run goes on, and fewer seconds
 * for each find every few scenes.
 */
export function endlessStage(run, n) {
  const tier = Math.min(2, Math.floor(n / 2));
  return {
    index: -1,
    endless: true,
    scene: n,
    set: tier,
    tier,
    theme: THEME_CYCLE[(run.start + n) % THEME_CYCLE.length],
    seed: mixSeed(run.seed, n),
    diffs: Math.min(9, 5 + Math.floor(n / 2)),
    time: ENDLESS.startTime,
    findBonus: Math.max(ENDLESS.findBonusMin, ENDLESS.findBonus - Math.floor(n / ENDLESS.findBonusStep)),
  };
}

/** Deal the run's current scene: a fresh layout and differences, and a round on the run's clock. */
export function dealScene(run) {
  const prepared = prepareStage(endlessStage(run, run.scene));
  const round = createRound(prepared, { time: run.time, timeTotal: ENDLESS.maxTime });
  round.score = run.score;
  round.hintsLeft = run.hintsLeft;
  return { prepared, round };
}

/** A find in the run: returns the seconds it put on the clock. */
export function rewardFind(run, round) {
  run.finds += 1;
  return addTime(round, round.stage.findBonus, ENDLESS.maxTime);
}

/** The scene is clear: add the clear bonus, bank the round into the run and move it on. */
export function closeScene(run, round) {
  const seconds = addTime(round, ENDLESS.clearBonus, ENDLESS.maxTime);
  const points = ENDLESS.clearPoints * (run.scene + 1);
  round.score += points;
  run.score = round.score;
  run.time = round.time;
  run.hintsLeft = round.hintsLeft;
  run.misses += round.misses;
  run.scene += 1;
  return { seconds, points };
}

/** The clock ran dry: the run's result card. */
export function endRun(run, round) {
  run.score = round.score;
  run.misses += round.misses;
  return { endless: true, cleared: false, scenes: run.scene, finds: run.finds, misses: run.misses, score: run.score };
}
