// Progress kept between visits in this browser: best stars and score per stage, and whether the
// sound is on. Storage can be off (private windows); progress then lasts this visit only.
import { SAVE_KEY } from './config.js';
import { STAGES } from './stages.js';

export function emptyProgress() {
  return { stars: STAGES.map(() => 0), best: STAGES.map(() => 0), muted: false };
}

export function loadProgress() {
  const fresh = emptyProgress();
  try {
    const saved = JSON.parse(window.localStorage.getItem(SAVE_KEY) ?? 'null');
    if (!saved) return fresh;
    return {
      stars: fresh.stars.map((_, i) => Number(saved.stars?.[i]) || 0),
      best: fresh.best.map((_, i) => Number(saved.best?.[i]) || 0),
      muted: saved.muted === true,
    };
  } catch {
    return fresh;
  }
}

export function saveProgress(progress) {
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
  } catch {
    // Nowhere to keep it: fine for this visit.
  }
}

/** Record a finished stage; returns true when the score is a new best. */
export function recordResult(progress, index, result) {
  const best = result.total > progress.best[index];
  progress.stars[index] = Math.max(progress.stars[index], result.stars);
  if (best) progress.best[index] = result.total;
  saveProgress(progress);
  return best;
}
