// The game's state machine: the title map, a hunt in play, the pause cover and the result card.
// It owns the current stage, its two painted pictures and the round, turns input events into
// moves (tap a picture, ask a hint, pause, pick a stage) and draws whichever screen is up.
import { PANELS, RULES } from './config.js';
import { createEffects } from './effects.js';
import { createRandom } from './random.js';
import { STAGES, prepareStage, stageScene } from './stages.js';
import { advance, createRound, remaining, tally, tap, useHint } from './round.js';
import { paintToCanvas } from './painter.js';
import { drawBackground, drawBoard, pictureAt } from './board.js';
import { drawBottomBar, drawTopBar } from './hud.js';
import { drawPause, drawResult, drawTitle, isUnlocked } from './screens.js';
import { recordResult, saveProgress } from './storage.js';
import { buttonAt } from './ui.js';
import { SCENE_H, SCENE_W } from './scenes/compose.js';

const AIM_SPEED = 340;
const PAUSE_BUTTONS = ['resume', 'retry', 'menu'];

export function createGame({ audio, progress, announce = () => {} }) {
  const g = {
    screen: 'title',
    progress,
    focus: 0,
    stageIndex: 0,
    attempts: STAGES.map(() => 0),
    prepared: null,
    pictures: null,
    round: null,
    effects: createEffects(createRandom(99)),
    hintRng: createRandom(7),
    aim: { panel: 0, x: SCENE_W / 2, y: SCENE_H / 2, show: false, keyboard: false },
    loupe: false,
    reveal: -1,
    result: null,
    resultAge: 0,
    newBest: false,
    thumbs: [],
    buttons: [],
    lastTick: -1,
    density: 1,
  };

  function paintPictures() {
    const p = g.prepared;
    g.pictures = [paintToCanvas(p.theme, p.backdrop, p.left, g.density), paintToCanvas(p.theme, p.backdrop, p.right, g.density)];
  }

  function resultButtons() {
    return g.result.cleared && g.stageIndex + 1 < STAGES.length ? ['next', 'retry', 'menu'] : ['retry', 'menu'];
  }

  const game = {
    state: g,

    makeThumbnails() {
      g.thumbs = STAGES.map((stage) => {
        const { theme, scene } = stageScene(stage);
        return paintToCanvas(theme, scene.backdrop, scene.props, 0.6);
      });
    },

    setDensity(density) {
      if (Math.abs(density - g.density) < 0.01) return;
      g.density = density;
      if (g.prepared) paintPictures();
    },

    startStage(index) {
      g.stageIndex = index;
      const attempt = g.attempts[index];
      g.attempts[index] += 1;
      g.prepared = prepareStage(STAGES[index], attempt);
      paintPictures();
      g.round = createRound(g.prepared);
      g.effects.clear();
      g.reveal = -1;
      g.result = null;
      g.loupe = false;
      g.lastTick = -1;
      g.aim = { panel: 0, x: SCENE_W / 2, y: SCENE_H / 2, show: false, keyboard: false };
      g.screen = 'play';
      audio.startMusic(g.prepared.theme.id);
      announce(`Stage ${index + 1}, ${g.prepared.theme.name}. Find ${g.round.diffs.length} differences.`);
    },

    /** A tap on picture `panel` at scene point (x, y). */
    tapPicture(panel, x, y) {
      const r = g.round;
      const outcome = tap(r, x, y);
      const P = PANELS[panel];
      if (outcome.type === 'find') {
        const d = outcome.diff;
        g.effects.found(d.x, d.y, d.r);
        g.effects.popup(P.x + d.x, P.y + d.y - d.r - 12, `+${outcome.points}`, '#bff7d9', 26);
        if (outcome.combo >= 2) g.effects.popup(P.x + d.x, P.y + d.y - d.r - 44, `Combo ×${outcome.combo}!`, '#ffb070', 22);
        audio.find(outcome.combo);
        announce(`Found one. ${remaining(r)} left.`);
        if (outcome.cleared) game.finish();
      } else if (outcome.type === 'miss') {
        g.effects.missed(panel, x, y);
        g.effects.popup(878, 96, `−${Math.ceil(outcome.penalty)}s`, '#ff8a8e', 24);
        audio.miss();
      }
      return outcome;
    },

    hint() {
      const h = useHint(g.round, g.hintRng);
      if (h) {
        audio.hint();
        announce('Hint: look inside the yellow ring.');
      }
      return h;
    },

    finish() {
      const r = g.round;
      g.result = tally(r);
      g.resultAge = 0;
      g.newBest = g.result.cleared ? recordResult(g.progress, g.stageIndex, g.result) : false;
      g.screen = 'result';
      g.focus = resultButtons()[0];
      g.loupe = false;
      if (g.result.cleared) audio.clear();
      else {
        g.reveal = 0;
        audio.timeout();
      }
      announce(g.result.cleared ? `Scene clear. ${g.result.stars} stars, ${g.result.total} points.` : "Time's up.");
    },

    pause() {
      if (g.screen !== 'play') return;
      g.screen = 'paused';
      g.focus = 'resume';
      announce('Paused.');
    },

    act(id) {
      audio.click();
      if (id === 'resume') g.screen = 'play';
      else if (id === 'retry') game.startStage(g.stageIndex);
      else if (id === 'next') game.startStage(Math.min(STAGES.length - 1, g.stageIndex + 1));
      else if (id === 'menu') {
        audio.stopMusic();
        g.screen = 'title';
        g.focus = g.stageIndex;
      } else if (id === 'hint') game.hint();
      else if (id === 'loupe') g.loupe = !g.loupe;
      else if (id === 'pause') game.pause();
      else if (id.startsWith('stage:')) {
        const index = Number(id.slice(6));
        if (isUnlocked(g.progress, index)) game.startStage(index);
        else {
          g.focus = index;
          audio.miss();
        }
      }
    },

    toggleMute() {
      g.progress.muted = !g.progress.muted;
      audio.setMuted(g.progress.muted);
      saveProgress(g.progress);
    },

    handle(e) {
      if (e.type === 'key' && e.action === 'mute') {
        game.toggleMute();
        return;
      }
      if (g.screen === 'title') game.handleTitle(e);
      else if (g.screen === 'play') game.handlePlay(e);
      else if (g.screen === 'paused') game.handleMenu(e, PAUSE_BUTTONS, () => {
        g.screen = 'play';
      });
      else if (g.screen === 'result') game.handleResult(e);
    },

    handleTitle(e) {
      if (e.type === 'tap') {
        const b = buttonAt(g.buttons, e.x, e.y);
        if (b) game.act(b.id);
      } else if (e.type === 'move') {
        const b = buttonAt(g.buttons, e.x, e.y);
        if (b && b.id.startsWith('stage:')) g.focus = Number(b.id.slice(6));
      } else if (e.type === 'key') {
        const step = { left: -1, right: 1, up: -4, down: 4 }[e.action];
        if (step) g.focus = Math.max(0, Math.min(STAGES.length - 1, g.focus + step));
        else if (e.action === 'confirm') game.act(`stage:${g.focus}`);
      }
    },

    handlePlay(e) {
      if (e.type === 'tap') {
        const b = buttonAt(g.buttons, e.x, e.y);
        if (b) {
          game.act(b.id);
          return;
        }
        const spot = pictureAt(e.x, e.y);
        if (spot) game.tapPicture(spot.panel, spot.x, spot.y);
      } else if (e.type === 'move') {
        const spot = pictureAt(e.x, e.y);
        if (spot) g.aim = { panel: spot.panel, x: spot.x, y: spot.y, show: true, keyboard: false };
        else if (!g.aim.keyboard) g.aim.show = false;
      } else if (e.type === 'key') {
        if (e.action === 'confirm') {
          if (!g.aim.show) g.aim = { ...g.aim, show: true, keyboard: true };
          else game.tapPicture(g.aim.panel, g.aim.x, g.aim.y);
        } else if (e.action === 'hint') game.hint();
        else if (e.action === 'pause' || e.action === 'back') game.pause();
        else if (e.action === 'loupe') g.loupe = !g.loupe;
        else if (e.action === 'switch') g.aim = { ...g.aim, panel: 1 - g.aim.panel, show: true, keyboard: true };
        else if (['left', 'right', 'up', 'down'].includes(e.action)) g.aim = { ...g.aim, show: true, keyboard: true };
      }
    },

    handleMenu(e, ids, onBack) {
      if (e.type === 'tap') {
        const b = buttonAt(g.buttons, e.x, e.y);
        if (b) game.act(b.id);
      } else if (e.type === 'move') {
        const b = buttonAt(g.buttons, e.x, e.y);
        if (b && ids.includes(b.id)) g.focus = b.id;
      } else if (e.type === 'key') {
        const i = Math.max(0, ids.indexOf(g.focus));
        if (e.action === 'up' || e.action === 'left') g.focus = ids[(i + ids.length - 1) % ids.length];
        else if (e.action === 'down' || e.action === 'right') g.focus = ids[(i + 1) % ids.length];
        else if (e.action === 'confirm') game.act(ids[i]);
        else if (e.action === 'back' || e.action === 'pause') onBack();
        else if (e.action === 'retry') game.act('retry');
      }
    },

    handleResult(e) {
      if (e.type === 'key' && e.action === 'next' && resultButtons().includes('next')) {
        game.act('next');
        return;
      }
      game.handleMenu(e, resultButtons(), () => game.act('menu'));
    },

    update(dt, input) {
      if (g.screen === 'play') {
        const dx = (input.isHeld('right') ? 1 : 0) - (input.isHeld('left') ? 1 : 0);
        const dy = (input.isHeld('down') ? 1 : 0) - (input.isHeld('up') ? 1 : 0);
        if (dx || dy) {
          g.aim.x = Math.max(4, Math.min(SCENE_W - 4, g.aim.x + dx * AIM_SPEED * dt));
          g.aim.y = Math.max(4, Math.min(SCENE_H - 4, g.aim.y + dy * AIM_SPEED * dt));
        }
        if (advance(g.round, dt) === 'timeout') game.finish();
        const left = Math.ceil(g.round.time);
        if (left <= RULES.urgentSeconds && left !== g.lastTick && !g.round.over) {
          g.lastTick = left;
          audio.tick();
        }
      } else if (g.screen === 'result') {
        g.resultAge += dt;
        g.round.clock += dt;
        if (g.reveal >= 0) g.reveal += dt;
      }
      if (g.screen !== 'paused') g.effects.update(dt);
    },

    render(ctx, now) {
      g.buttons = [];
      drawBackground(ctx, now);
      if (g.screen === 'title') {
        drawTitle(ctx, g.buttons, { thumbs: g.thumbs, progress: g.progress, focus: g.focus, muted: g.progress.muted, now });
        return;
      }
      const r = g.round;
      drawTopBar(ctx, r, g.prepared.theme.name, now);
      const playing = g.screen === 'play';
      const loupe = playing && (g.loupe || g.lensHeld === true);
      const aim = playing ? g.aim : { ...g.aim, show: false };
      drawBoard(ctx, { pictures: g.pictures, round: r, effects: g.effects, aim, loupe, reveal: g.reveal, hidden: g.screen === 'paused' });
      drawBottomBar(ctx, r, g.buttons, { loupe, focus: null });
      g.effects.drawInView(ctx);
      if (g.screen === 'paused') {
        g.buttons = [];
        drawPause(ctx, g.buttons, g.focus);
      } else if (g.screen === 'result') {
        g.buttons = [];
        drawResult(ctx, g.buttons, { result: g.result, age: g.resultAge, best: g.newBest, hasNext: g.stageIndex + 1 < STAGES.length, focus: g.focus });
      }
    },

    /** The CSS cursor for a view point: a pointer over buttons, a crosshair over the pictures. */
    cursorAt(x, y) {
      if (buttonAt(g.buttons, x, y)) return 'pointer';
      if (g.screen === 'play' && pictureAt(x, y)) return 'crosshair';
      return 'default';
    },
  };
  return game;
}
