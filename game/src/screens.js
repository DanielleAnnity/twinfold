// The screens around the hunt: the title with its stage map (a card per scene with a thumbnail,
// stars won and a lock), the pause cover, and the result card after a stage (stars, the score
// tally, next / retry / menu). Each draw function adds its buttons to `buttons` for clicks.
import { COLOURS } from './config.js';
import { SETS, STAGES, THEMES } from './stages.js';
import { button, card, lockIcon, starIcon, text } from './ui.js';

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

/** The title and stage map. `progress.stars[i]` is the best stars of stage i; `focus` the focused card. */
export function drawTitle(ctx, buttons, { thumbs, progress, focus, muted, now }) {
  logo(ctx, 478, 62);
  text(ctx, 'Twinfold', 540, 64, { size: 70, outline: 10, colour: '#fff6dc' });
  text(ctx, 'spot the difference across four little worlds', 668, 128, { size: 19, colour: COLOURS.muted, weight: 'normal', align: 'center' });
  const totalStars = progress.stars.reduce((a, b) => a + b, 0);
  starIcon(ctx, 1150, 54, 16, true);
  text(ctx, `${totalStars} / ${STAGES.length * 3}`, 1172, 55, { size: 24 });

  SETS.forEach((set, row) => {
    const y = GRID.y + row * (GRID.h + GRID.gapY);
    text(ctx, set.name, 36, y + 40, { size: 25, colour: ['#ffe08a', '#ffb070', '#b9a8ff'][row] });
    text(ctx, set.blurb, 36, y + 70, { size: 15, colour: COLOURS.muted, weight: 'normal' });
    const first = STAGES.find((s) => s.set === row);
    text(ctx, `${first.diffs}–${first.diffs + 1} differences`, 36, y + 96, { size: 15, colour: COLOURS.muted, weight: 'normal' });
  });

  STAGES.forEach((stage, i) => {
    const r = stageCardRect(i);
    const locked = !isUnlocked(progress, i);
    const focused = focus === i;
    const lift = focused ? -4 - Math.sin(now * 4) * 1.5 : 0;
    card(ctx, r.x, r.y + lift, r.w, r.h, { r: 14, fill: focused ? '#40365f' : COLOURS.card, edge: focused ? '#ffffff' : 'rgba(255,255,255,0.12)' });
    buttons.push({ id: `stage:${i}`, x: r.x, y: r.y, w: r.w, h: r.h });
    const thumb = thumbs[i];
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(r.x + 8, r.y + 8 + lift, r.w - 16, 116, 10);
    ctx.clip();
    if (thumb) {
      const scale = (r.w - 16) / thumb.width;
      const h = thumb.height * scale;
      ctx.drawImage(thumb, r.x + 8, r.y + 8 + lift - (h - 116) * 0.45, r.w - 16, h);
    }
    if (locked) {
      ctx.fillStyle = 'rgba(25,20,40,0.72)';
      ctx.fillRect(r.x, r.y + lift, r.w, 132);
    }
    ctx.restore();
    if (locked) lockIcon(ctx, r.x + r.w / 2, r.y + 62 + lift, 22);
    text(ctx, `${i + 1}`, r.x + 24, r.y + 151 + lift, { size: 22, colour: COLOURS.accent, align: 'center' });
    text(ctx, THEMES[stage.theme].name, r.x + 44, r.y + 151 + lift, { size: 16, colour: locked ? COLOURS.muted : COLOURS.text });
    for (let k = 0; k < 3; k += 1) starIcon(ctx, r.x + r.w - 50 + k * 18, r.y + 150 + lift, 8, k < progress.stars[i]);
  });

  text(ctx, 'Click a scene, or arrows + Enter  ·  find every change before the clock runs dry  ·  M sound ' + (muted ? 'off' : 'on'), 640, 776, { size: 16, align: 'center', colour: COLOURS.muted, weight: 'normal' });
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
  ctx.fillStyle = cleared ? 'rgba(16,12,26,0.45)' : 'rgba(16,12,26,0.25)';
  ctx.fillRect(0, 0, 1280, 800);
  card(ctx, 380, top, 520, h, { r: 26 });
  text(ctx, cleared ? 'Scene clear!' : "Time's up!", 640, top + 52, { size: 46, align: 'center', outline: 8, colour: cleared ? '#fff6dc' : '#ffb38a' });
  if (cleared) {
    for (let k = 0; k < 3; k += 1) {
      const t = Math.max(0, Math.min(1, (age - 0.25 - k * 0.22) / 0.25));
      const pop = t < 1 ? 0.4 + t * 0.9 : 1;
      starIcon(ctx, 568 + k * 72, top + 118 + (k === 1 ? -10 : 0), 28 * (k < result.stars ? pop : 1), k < result.stars && t > 0);
    }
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
