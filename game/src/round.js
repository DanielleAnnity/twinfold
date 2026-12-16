// The rules of one hunt, with no drawing in it: the clock, taps that find a difference or miss,
// combos, hints, the score and the stars. Times are in seconds of play (paused time not counted).
import { RULES } from './config.js';

export function createRound(prepared) {
  const { stage, diffs } = prepared;
  return {
    stage,
    diffs: diffs.map((d) => ({ ...d, found: false, foundAt: 0 })),
    time: stage.time,
    timeTotal: stage.time,
    clock: 0,
    misses: 0,
    hintsLeft: RULES.hintsPerStage,
    hintsUsed: 0,
    hint: null,
    score: 0,
    combo: 0,
    bestCombo: 0,
    lastFindAt: -Infinity,
    lastMissAt: -Infinity,
    over: false,
  };
}

export function remaining(round) {
  return round.diffs.filter((d) => !d.found).length;
}

/** Which difference, found or not, contains the scene point; the nearest centre wins. */
function diffAt(round, x, y) {
  let best = null;
  let bestDistance = Infinity;
  for (const d of round.diffs) {
    const distance = Math.hypot(d.x - x, d.y - y);
    if (distance <= d.r && distance < bestDistance) {
      best = d;
      bestDistance = distance;
    }
  }
  return best;
}

/**
 * A tap at scene point (x, y) in either picture. Returns what happened:
 * { type: 'find', diff, points, combo, cleared } | { type: 'again', diff } | { type: 'miss', penalty } | { type: 'ignored' }.
 */
export function tap(round, x, y) {
  if (round.over) return { type: 'ignored' };
  const d = diffAt(round, x, y);
  if (d && d.found) return { type: 'again', diff: d };
  if (d) {
    d.found = true;
    d.foundAt = round.clock;
    round.combo = round.clock - round.lastFindAt <= RULES.comboWindow ? round.combo + 1 : 1;
    round.bestCombo = Math.max(round.bestCombo, round.combo);
    round.lastFindAt = round.clock;
    const points = RULES.findPoints + RULES.comboStep * (round.combo - 1);
    round.score += points;
    if (round.hint && round.hint.diff === d) round.hint = null;
    const cleared = remaining(round) === 0;
    if (cleared) round.over = true;
    return { type: 'find', diff: d, points, combo: round.combo, cleared };
  }
  if (round.clock - round.lastMissAt < RULES.missCooldown) return { type: 'ignored' };
  round.lastMissAt = round.clock;
  round.misses += 1;
  round.combo = 0;
  const penalty = Math.min(RULES.missPenalty, round.time);
  round.time -= penalty;
  return { type: 'miss', penalty };
}

/** Run the clock forward; returns 'timeout' on the step the time runs out. */
export function advance(round, dt) {
  if (round.over) return null;
  round.clock += dt;
  round.time = Math.max(0, round.time - dt);
  if (round.hint && round.clock > round.hint.until) round.hint = null;
  if (round.time <= 0) {
    round.over = true;
    return 'timeout';
  }
  return null;
}

/**
 * Spend a hint: a ring around an unfound difference, its centre nudged off the difference so it
 * shows where to look, not exactly what to tap. Returns the hint or null when none is left.
 */
export function useHint(round, rng) {
  if (round.over || round.hintsLeft <= 0 || round.hint) return null;
  const open = round.diffs.filter((d) => !d.found);
  if (open.length === 0) return null;
  const diff = rng.pick(open);
  const angle = rng.range(0, Math.PI * 2);
  const nudge = rng.range(10, 28);
  round.hint = { diff, x: diff.x + Math.cos(angle) * nudge, y: diff.y + Math.sin(angle) * nudge, r: diff.r + 46, from: round.clock, until: round.clock + RULES.hintSeconds };
  round.hintsLeft -= 1;
  round.hintsUsed += 1;
  return round.hint;
}

/** The end-of-stage tally: bonuses, the total and 1 to 3 stars (0 when the time ran out). */
export function tally(round) {
  const cleared = remaining(round) === 0;
  const timeBonus = cleared ? Math.round(round.time) * RULES.timeBonusPerSecond : 0;
  const flawless = cleared && round.misses === 0 ? RULES.flawlessBonus : 0;
  const hintCost = round.hintsUsed * RULES.hintCost;
  const total = Math.max(0, round.score + timeBonus + flawless - hintCost);
  let stars = 0;
  if (cleared) {
    stars = 3;
    if (round.hintsUsed > 0) stars -= 1;
    if (round.misses > 2) stars -= 1;
    if (round.time / round.timeTotal < 0.2) stars -= 1;
    stars = Math.max(1, stars);
  }
  return { cleared, finds: round.score, timeBonus, flawless, hintCost, total, stars };
}
