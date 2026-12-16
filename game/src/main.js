// Boot and the one loop: read input, step the game, draw it. ?shot=hunt|night|map|clear stages a
// screenshot scene instead (silent, no input), paints it and sets window.__shotReady.
import { createGame } from './game.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createView } from './view.js';
import { emptyProgress, loadProgress } from './storage.js';
import { stageShot, silentAudio } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
const view = createView(canvas);
const shot = new URLSearchParams(window.location.search).get('shot');

const progress = shot ? { ...emptyProgress(), transient: true } : loadProgress();
const audio = shot ? silentAudio : createAudio();
audio.setMuted(progress.muted);
const game = createGame({
  audio,
  progress,
  announce: (message) => {
    status.textContent = message;
  },
});
game.setDensity(view.density);
game.makeThumbnails();

function runShot() {
  const { now } = stageShot(shot, game);
  let painted = 0;
  function paint() {
    view.begin(ctx);
    game.render(ctx, now);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, view.toView);
  window.addEventListener('resize', () => {
    view.resize();
    game.setDensity(view.density);
  });
  // Leaving the tab pauses a hunt rather than letting the clock run unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) game.pause();
  });
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    for (const e of input.take()) {
      if (e.type !== 'move') audio.unlock();
      game.handle(e);
    }
    game.state.lensHeld = input.pointer.lens;
    game.update(dt, input);
    view.begin(ctx);
    game.render(ctx, now / 1000);
    canvas.style.cursor = input.pointer.active ? game.cursorAt(input.pointer.x, input.pointer.y) : 'default';
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (shot) runShot();
else runGame();
