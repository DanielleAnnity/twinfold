// The screens around the hunt: the title with its stage map (a card per scene with a thumbnail,
// stars won and a lock) and the Endless Hunt button, the pause cover, the banner between Endless
// scenes, and the result cards after a stage or a run. Each draw function adds its buttons to
// `buttons` for clicks.
import { COLOURS, ENDLESS } from './config.js';
import { SETS, STAGES } from './stages.js';
import { button, card, clockIcon, lockIcon, starIcon, text } from './ui.js';

const GRID = { x: 238, y: 168, w: 246, h: 176, gapX: 14, gapY: 20 };

export function stageCardRect(index) {
  const row = Math.floor(index / 4);
  const col = index % 4;
  return { x: GRID.x + col * (GRID.w + GRID.gapX), y: GRID.y + row * (GRID.h + GRID.gapY), w: GRID.w, h: GRID.h };
}

function logo(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.08);
  ctx.beginPath();
  ctx.roundRect(-30, -26, 40, 44, 8);
  ctx.fillStyle = '#4fd1c5';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#1f1a2e';
  ctx.stroke();
  ctx.rotate(0.16);
  ctx.beginPath();
  ctx.roundRect(-6, -22, 40, 44, 8);
  ctx.fillStyle = COLOURS.accent;
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(14, 0, 9, 0, Math.PI * 2);
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#1f1a2e';
  ctx.stroke();
  ctx.restore();
}

/**
 * The title and stage map. `cards[i]` is stage i's { thumb, name, focusY } (its thumbnail, theme
 * name and how far down the thumbnail looks); `progress.stars[i]` its best stars; `focus` the
 * focused card or 'endless'.
 */
export function drawTitle(ctx, buttons, { cards, progress, focus, muted, now }) {
  logo(ctx, 478, 62);
  text(ctx, 'Twinfold', 540, 64, { size: 70, outline: 10, colour: '#fff6dc' });
  text(ctx, 'spot the difference across four little worlds', 668, 128, { size: 19, colour: COLOURS.muted, weight: 'normal', align: 'center' });
  const totalStars = progress.stars.reduce((a, b) => a + b, 0);
  starIcon(ctx, 52, 56, 16, true);
  text(ctx, `${totalStars} / ${STAGES.length * 3}`, 74, 57, { size: 24 });
  text(ctx, 'stars won', 36, 90, { size: 15, colour: COLOURS.muted, weight: 'normal' });
  endlessButton(ctx, buttons, progress.endless, focus === 'endless', now);

  SETS.forEach((set, row) => drawSetLabel(ctx, set, row, GRID.y + row * (GRID.h + GRID.gapY)));

  STAGES.forEach((stage, i) => {
    const r = stageCardRect(i);
    const locked = !isUnlocked(progress, i);
    const focused = focus === i;
    const lift = focused ? -4 - Math.sin(now * 4) * 1.5 : 0;
    card(ctx, r.x, r.y + lift, r.w, r.h, { r: 14, fill: focused ? '#40365f' : COLOURS.card, edge: focused ? '#ffffff' : 'rgba(255,255,255,0.12)' });
    buttons.push({ id: `stage:${i}`, x: r.x, y: r.y, w: r.w, h: r.h });
    const { thumb, name, focusY } = cards[i] ?? {};
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(r.x + 8, r.y + 8 + lift, r.w - 16, 116, 10);
    ctx.clip();
    if (thumb) {
      const scale = (r.w - 16) / thumb.width;
      const h = thumb.height * scale;
      ctx.drawImage(thumb, r.x + 8, r.y + 8 + lift - (h - 116) * focusY, r.w - 16, h);
    }
    if (locked) {
      ctx.fillStyle = 'rgba(25,20,40,0.72)';
      ctx.fillRect(r.x, r.y + lift, r.w, 132);
    }
    ctx.restore();
    if (locked) lockIcon(ctx, r.x + r.w / 2, r.y + 62 + lift, 22);
    text(ctx, `${i + 1}`, r.x + 24, r.y + 151 + lift, { size: 22, colour: COLOURS.accent, align: 'center' });
    text(ctx, name ?? '', r.x + 44, r.y + 151 + lift, { size: 16, colour: locked ? COLOURS.muted : COLOURS.text });
    for (let k = 0; k < 3; k += 1) starIcon(ctx, r.x + r.w - 50 + k * 18, r.y + 150 + lift, 8, k < progress.stars[i]);
  });

  text(ctx, 'Click a scene, or arrows + Enter  ·  find every change before the clock runs dry  ·  M sound ' + (muted ? 'off' : 'on'), 640, 776, { size: 16, align: 'center', colour: COLOURS.muted, weight: 'normal' });
}

const SET_COLOURS = ['#ffe08a', '#ffb070', '#b9a8ff'];

/** A set's label left of its row: the difficulty as a chip with rising bars, then what it holds. */
function drawSetLabel(ctx, set, row, y) {
  const colour = SET_COLOURS[row];
  ctx.beginPath();
  ctx.roundRect(30, y + 14, 112, 34, 17);
  ctx.fillStyle = colour;
  ctx.fill();
  text(ctx, set.level, 86, y + 32, { size: 19, align: 'center', colour: '#241c35' });
  for (let k = 0; k < 3; k += 1) {
    const h = 10 + k * 7;
    ctx.beginPath();
    ctx.roundRect(156 + k * 12, y + 44 - h, 8, h, 2);
    ctx.fillStyle = k <= row ? colour : 'rgba(255,255,255,0.16)';
    ctx.fill();
  }
  const counts = STAGES.filter((s) => s.set === row).map((s) => s.diffs);
  text(ctx, set.name, 32, y + 76, { size: 22, colour: '#fff6dc' });
  text(ctx, `${Math.min(...counts)}–${Math.max(...counts)} differences`, 32, y + 104, { size: 17, colour });
  text(ctx, set.blurb, 32, y + 128, { size: 14, colour: COLOURS.muted, weight: 'normal' });
}

/** The Endless Hunt button, top right of the map, with the best run so far. */
function endlessButton(ctx, buttons, best, focused, now) {
  const x = 1000;
  const y = 22;
  const w = 256;
  const h = 86;
  const lift = focused ? -3 - Math.sin(now * 4) * 1.5 : 0;
  card(ctx, x, y + lift, w, h, { r: 18, fill: focused ? '#7a3f2a' : '#5b2f2a', edge: focused ? '#ffffff' : 'rgba(255,176,112,0.6)' });
  buttons.push({ id: 'endless', x, y, w, h });
  clockIcon(ctx, x + 36, y + 43 + lift, 18, '#ffb070');
  text(ctx, 'Endless Hunt', x + 64, y + 30 + lift, { size: 23, colour: '#fff6dc' });
  text(ctx, 'one clock, scene after scene', x + 64, y + 54 + lift, { size: 13, colour: '#ffd2ad', weight: 'normal' });
  const record = best.score > 0 ? `best: ${plural(best.scenes, 'scene')} · ${best.score.toLocaleString('en-US')}` : 'every find buys time';
  text(ctx, record, x + 64, y + 72 + lift, { size: 13, colour: '#ffb070' });
}

function plural(n, word) {
  return `${n} ${word}${n === 1 ? '' : 's'}`;
}

export function isUnlocked(progress, index) {
  return index === 0 || progress.stars[index - 1] > 0 || progress.stars[index] > 0;
}

/** The pause cover: the pictures are hidden while paused, so a pause is no free look. */
export function drawPause(ctx, buttons, focus) {
  ctx.fillStyle = 'rgba(16,12,26,0.78)';
  ctx.fillRect(0, 0, 1280, 800);
  card(ctx, 440, 230, 400, 330, { r: 24 });
  text(ctx, 'Paused', 640, 290, { size: 48, align: 'center', outline: 8 });
  text(ctx, 'The clock waits for you.', 640, 332, { size: 17, align: 'center', colour: COLOURS.muted, weight: 'normal' });
  button(ctx, buttons, 'resume', 'Resume', 520, 366, 240, 52, { primary: true, focused: focus === 'resume' });
  button(ctx, buttons, 'retry', 'Restart', 520, 426, 240, 48, { focused: focus === 'retry' });
  button(ctx, buttons, 'menu', 'Stage map', 520, 484, 240, 48, { focused: focus === 'menu' });
}

/** The result card: `result` is round.js's tally; `age` seconds since the stage ended. */
export function drawResult(ctx, buttons, { result, age, best, hasNext, focus }) {
  const cleared = result.cleared;
  const top = cleared ? 196 : 452;
  const h = cleared ? 372 : 330;
  ctx.fillStyle = cleared ? 'rgba(16,12,26,0.3)' : 'rgba(16,12,26,0.25)';
  ctx.fillRect(0, 0, 1280, 800);
  card(ctx, 380, top, 520, h, { r: 26 });
  text(ctx, cleared ? 'Scene clear!' : "Time's up!", 640, top + 52, { size: 46, align: 'center', outline: 8, colour: cleared ? '#fff6dc' : '#ffb38a' });
  if (cleared) {
    for (let k = 0; k < 3; k += 1) {
      const t = Math.max(0, Math.min(1, (age - 0.25 - k * 0.22) / 0.25));
      const pop = t < 1 ? 0.4 + t * 0.9 : 1;
      starIcon(ctx, 568 + k * 72, top + 118 + (k === 1 ? -10 : 0), 28 * (k < result.stars ? pop : 1), k < result.stars && t > 0);
    }
    if (result.lost.length > 0) text(ctx, `A star off for ${result.lost.join(', ')}`, 640, top + 152, { size: 13, align: 'center', colour: COLOURS.muted, weight: 'normal' });
  } else {
    text(ctx, 'The rings show what was still hiding.', 640, top + 100, { size: 18, align: 'center', colour: COLOURS.muted, weight: 'normal' });
  }
  const lines = [['Finds and combos', `+${result.finds}`], ['Time left', `+${result.timeBonus}`], ['No misses', `+${result.flawless}`], ['Hints', `−${result.hintCost}`]];
  let y = top + (cleared ? 170 : 136);
  for (const [label, value] of lines) {
    text(ctx, label, 470, y, { size: 18, colour: COLOURS.muted, weight: 'normal' });
    text(ctx, value, 810, y, { size: 18, align: 'right' });
    y += 26;
  }
  text(ctx, 'Total', 470, y + 10, { size: 24 });
  text(ctx, result.total.toLocaleString('en-US'), 810, y + 10, { size: 28, align: 'right', colour: COLOURS.accent });
  if (best) text(ctx, 'New best!', 640, y + 10, { size: 18, align: 'center', colour: COLOURS.found });
  const by = top + h - 70;
  if (cleared && hasNext) {
    button(ctx, buttons, 'next', 'Next scene', 410, by, 190, 50, { primary: true, focused: focus === 'next' });
    button(ctx, buttons, 'retry', 'New hunt', 612, by, 140, 50, { focused: focus === 'retry' });
    button(ctx, buttons, 'menu', 'Map', 764, by, 110, 50, { focused: focus === 'menu' });
  } else {
    button(ctx, buttons, 'retry', cleared ? 'New hunt' : 'Try again', 440, by, 220, 50, { primary: true, focused: focus === 'retry' });
    button(ctx, buttons, 'menu', 'Stage map', 676, by, 170, 50, { focused: focus === 'menu' });
  }
}

/** The banner between Endless scenes: the scene just cleared and what it put on the clock. */
export function drawSceneBreak(ctx, { scene, bonus, age }) {
  const t = Math.min(1, age / 0.25);
  const pop = 0.7 + 0.3 * (1 - (1 - t) ** 3);
  ctx.fillStyle = `rgba(16,12,26,${0.35 * t})`;
  ctx.fillRect(0, 0, 1280, 800);
  ctx.save();
  ctx.translate(640, 370);
  ctx.scale(pop, pop);
  ctx.globalAlpha = t;
  card(ctx, -230, -78, 460, 156, { r: 26 });
  text(ctx, `Scene ${scene} clear!`, 0, -32, { size: 40, align: 'center', outline: 8, colour: '#fff6dc' });
  text(ctx, `+${Math.round(bonus.seconds)}s on the clock  ·  +${bonus.points} pts`, 0, 14, { size: 21, align: 'center', colour: COLOURS.found });
  text(ctx, 'Next scene coming up…', 0, 48, { size: 16, align: 'center', colour: COLOURS.muted, weight: 'normal' });
  const left = Math.max(0, 1 - age / ENDLESS.sceneBreak);
  ctx.beginPath();
  ctx.roundRect(-150, 64, 300 * left, 5, 3);
  ctx.fillStyle = COLOURS.accent;
  ctx.fill();
  ctx.restore();
}

/** The card after an Endless run: how far it got, the score, and a new run or the map. */
export function drawRunResult(ctx, buttons, { result, age, best, focus }) {
  const top = 430;
  const h = 352;
  ctx.fillStyle = 'rgba(16,12,26,0.25)';
  ctx.fillRect(0, 0, 1280, 800);
  card(ctx, 380, top, 520, h, { r: 26 });
  text(ctx, 'Run over!', 640, top + 50, { size: 46, align: 'center', outline: 8, colour: '#ffb38a' });
  text(ctx, 'The rings show what was still hiding.', 640, top + 94, { size: 17, align: 'center', colour: COLOURS.muted, weight: 'normal' });
  const shown = Math.min(1, age / 0.8);
  const lines = [['Scenes cleared', String(result.scenes)], ['Differences found', String(result.finds)], ['Misses', String(result.misses)]];
  let y = top + 132;
  for (const [label, value] of lines) {
    text(ctx, label, 470, y, { size: 18, colour: COLOURS.muted, weight: 'normal' });
    text(ctx, value, 810, y, { size: 18, align: 'right' });
    y += 28;
  }
  text(ctx, 'Score', 470, y + 12, { size: 24 });
  text(ctx, Math.round(result.score * shown).toLocaleString('en-US'), 810, y + 12, { size: 28, align: 'right', colour: COLOURS.accent });
  if (best) text(ctx, 'New best!', 640, y + 12, { size: 18, align: 'center', colour: COLOURS.found });
  const by = top + h - 72;
  button(ctx, buttons, 'retry', 'New run', 440, by, 220, 50, { primary: true, focused: focus === 'retry' });
  button(ctx, buttons, 'menu', 'Stage map', 676, by, 170, 50, { focused: focus === 'menu' });
}
