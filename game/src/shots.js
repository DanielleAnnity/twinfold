// The screenshot scenes behind ?shot=hunt|night|map|clear|endless. Each one plays a real stage
// forward with the game's own rules (taps on chosen differences at chosen moments, a hint, a
// miss, the loupe) and freezes it mid-hunt, so a screenshot is a true frame of the game and the
// same every time it is staged. Progress here is throwaway: it never touches a player's save.
import { STAGES } from './stages.js';

/** Stage the named scene; returns the animation clock to draw it at. */
export function stageShot(name, game) {
  const scene = Object.hasOwn(SHOTS, name) ? SHOTS[name] : SHOTS.hunt;
  return { now: scene(game) };
}

/** An audio stand-in that plays nothing: screenshots are silent. */
export const silentAudio = new Proxy({}, { get: () => () => {} });

const SHOTS = {
  /**
   * The cover: a harbour hunt in its last seconds, three of seven found in three corners of the
   * picture, the third just now for a combo, and the clock gone red.
   */
  hunt(game) {
    game.startStage(5);
    const r = game.state.round;
    playFor(game, 44);
    tapDifference(game, diffNear(r, 'mirror', 160, 380), 0);
    playFor(game, 39.5);
    tapDifference(game, diffNear(r, 'gone', 70, 500), 1);
    playFor(game, 3.2);
    tapDifference(game, diffNear(r, 'duckling', 360, 430), 0);
    playFor(game, 0.38);
    return 3.2;
  },

  /** The night market, late in a hard stage: the clock urgent, a hint ring and the loupe on the moon. */
  night(game) {
    game.startStage(8);
    const r = game.state.round;
    const order = ['cols', 'goods', 'tail', 'mark', 'gone'];
    [3, 9, 6, 11, 8].forEach((wait, k) => {
      playFor(game, wait);
      tapDifference(game, kindAt(r, order[k]), k % 2);
    });
    playFor(game, 18);
    game.tapPicture(0, 300, 330);
    playFor(game, 27);
    game.hint();
    playFor(game, 2.4);
    const open = r.diffs.filter((d) => !d.found && d !== r.hint?.diff);
    const target = open.find((d) => d.kind === 'phase') ?? open[0];
    game.state.loupe = true;
    game.state.aim = { panel: 0, x: target.x + 6, y: Math.min(target.y, 560 - 96), show: true, keyboard: false };
    return 7.9;
  },

  /** The stage map, part way through the campaign. */
  map(game) {
    const stars = [3, 3, 2, 3, 3, 2, 3, 2, 1, 0, 0, 0];
    stars.forEach((s, i) => {
      game.state.progress.stars[i] = s;
    });
    game.state.progress.endless = { scenes: 6, score: 7450 };
    game.state.focus = 9;
    return 0.6;
  },

  /** A forest stage cleared: every ring on, three stars on the result card. */
  clear(game) {
    game.startStage(3);
    const total = STAGES[3].diffs;
    for (let k = 0; k < total; k += 1) {
      playFor(game, 4 + k * 1.5);
      tapDifference(game, k, k % 2);
    }
    playFor(game, 1.6);
    return 5;
  },

  /** Endless Hunt, two scenes into a run: the clock carried over and topped up by a find. */
  endless(game) {
    game.startEndless(20261216);
    const first = game.state.round.diffs.length;
    for (let k = 0; k < first; k += 1) {
      playFor(game, 3 + k);
      tapDifference(game, k, k % 2);
    }
    playFor(game, 2);
    [4, 6, 2.5].forEach((wait, k) => {
      playFor(game, wait);
      tapDifference(game, k, (k + 1) % 2);
    });
    playFor(game, 0.3);
    return 2;
  },
};

const STEP = 1 / 60;
const NO_INPUT = { isHeld: () => false };

/** Run the game forward `seconds` of play in fixed steps, as the real loop would. */
function playFor(game, seconds) {
  for (let t = 0; t < seconds; t += STEP) game.update(STEP, NO_INPUT);
}

/** Tap the centre of difference n on picture `panel`. */
function tapDifference(game, n, panel = 1) {
  const d = game.state.round.diffs[n];
  return game.tapPicture(panel, d.x, d.y);
}

/** The index of the open difference of a kind nearest (x, y): a staged find in a chosen spot. */
function diffNear(round, kind, x, y) {
  let best = -1;
  round.diffs.forEach((d, n) => {
    if (d.kind !== kind || d.found) return;
    if (best < 0 || Math.hypot(d.x - x, d.y - y) < Math.hypot(round.diffs[best].x - x, round.diffs[best].y - y)) best = n;
  });
  if (best < 0) throw new Error(`no ${kind} difference to stage`);
  return best;
}

/** The index of the stage's first difference of a kind (a staged shot picks its finds by kind). */
function kindAt(round, kind) {
  const n = round.diffs.findIndex((d) => d.kind === kind && !d.found);
  if (n < 0) throw new Error(`no ${kind} difference to stage`);
  return n;
}
