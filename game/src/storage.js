// Progress kept between visits in this browser: best stars and score per stage, the best Endless
// Hunt run, and whether the sound is on. Storage can be off (private windows); progress then lasts this visit only.
import { SAVE_KEY } from './config.js';
import { STAGES } from './stages.js';

export function emptyProgress() {
  return { stars: STAGES.map(() => 0), best: STAGES.map(() => 0), endless: { scenes: 0, score: 0 }, muted: false };
}

export function loadProgress() {
  const fresh = emptyProgress();
  try {
    const saved = JSON.parse(window.localStorage.getItem(SAVE_KEY) ?? 'null');
    if (!saved) return fresh;
    return {
      stars: fresh.stars.map((_, i) => Number(saved.stars?.[i]) || 0),
      best: fresh.best.map((_, i) => Number(saved.best?.[i]) || 0),
      endless: { scenes: Number(saved.endless?.scenes) || 0, score: Number(saved.endless?.score) || 0 },
      muted: saved.muted === true,
    };
  } catch {
    return fresh;
  }
}

export function saveProgress(progress) {
  // A screenshot stage plays on throwaway progress: it must never overwrite a player's save.
  if (progress.transient) return;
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

/** Record a finished Endless Hunt run; the best run (by score) is kept whole. Returns true for a new best. */
export function recordRun(progress, run) {
  const best = run.score > progress.endless.score;
  if (best) {
    progress.endless = { scenes: run.scenes, score: run.score };
    saveProgress(progress);
  }
  return best;
}
