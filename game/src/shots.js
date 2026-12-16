// The screenshot scenes behind ?shot=hunt|night|map|clear. Each one plays a real stage forward
// with the game's own rules (taps on chosen differences at chosen moments, a hint, a miss, the
// loupe) and freezes it mid-hunt, so a screenshot is a true frame of the game and the same every
// time it is staged.
import { STAGES } from './stages.js';

const STEP = 1 / 60;

/** An audio stand-in that plays nothing: screenshots are silent. */
export const silentAudio = new Proxy({}, { get: () => () => {} });

const NO_INPUT = { isHeld: () => false };

function play(game, seconds) {
  for (let t = 0; t < seconds; t += STEP) game.update(STEP, NO_INPUT);
}

function find(game, n, panel = 1) {
  const d = game.state.round.diffs[n];
  return game.tapPicture(panel, d.x, d.y);
}

const SHOTS = {
  /** The cover: a harbour hunt in full swing, three of seven found, the third just now. */
  hunt(game) {
    game.startStage(5);
    play(game, 9);
    find(game, 0, 0);
    play(game, 12);
    find(game, 2);
    play(game, 3.5);
    find(game, 4, 0);
    play(game, 0.28);
    const d = game.state.round.diffs[1];
    game.state.aim = { panel: 1, x: d.x + 70, y: d.y - 40, show: true, keyboard: true };
    return 3.2;
  },
  /** The night market, late in a hard stage: the clock urgent, a hint ring and the loupe out. */
  night(game) {
    game.startStage(8);
    [3, 9, 6, 11, 8].forEach((wait, k) => {
      play(game, wait);
      find(game, k, k % 2);
    });
    play(game, 18);
    const r = game.state.round;
    game.tapPicture(0, 300, 470);
    play(game, 23);
    game.hint();
    play(game, 2.4);
    const open = r.diffs.filter((d) => !d.found);
    const target = open.find((d) => d !== r.hint?.diff) ?? open[0];
    game.tapPicture(1, Math.min(600, target.x + 120), Math.max(20, target.y - 90));
    play(game, 0.2);
    game.state.loupe = true;
    game.state.aim = { panel: 0, x: target.x + 8, y: target.y + 4, show: true, keyboard: false };
    return 7.9;
  },
  /** The stage map, part way through the campaign. */
  map(game) {
    const stars = [3, 3, 2, 3, 3, 2, 1, 0, 0, 0, 0, 0];
    stars.forEach((s, i) => {
      game.state.progress.stars[i] = s;
    });
    game.state.focus = 7;
    return 0.6;
  },
  /** A forest stage cleared: every ring on, three stars on the result card. */
  clear(game) {
    game.startStage(3);
    const total = STAGES[3].diffs;
    for (let k = 0; k < total; k += 1) {
      play(game, 4 + k * 1.5);
      find(game, k, k % 2);
    }
    play(game, 1.6);
    return 5;
  },
};

/** Stage the named scene; returns the animation clock to draw it at. */
export function stageShot(name, game) {
  const scene = SHOTS[name] ?? SHOTS.hunt;
  return { now: scene(game) };
}
