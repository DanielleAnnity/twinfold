// The play screen's frame around the two pictures: the stage title, the draining clock bar and the
// score along the top; the differences-left counter with a pip per difference, the hint button
// and the miss count, loupe and pause along the bottom.
import { COLOURS, ENDLESS, RULES } from './config.js';
import { remaining } from './round.js';
import { bulbIcon, button, card, clockIcon, clockText, fitSize, lensIcon, text } from './ui.js';

function stageTitle(stage, themeName) {
  return stage.endless ? `Endless  ·  ${themeName}` : `Stage ${stage.index + 1}/${stage.of}  ·  ${themeName}`;
}

/** Under the title: the stage's difficulty as a coloured chip, then its set and difference count. */
function drawStageInfo(ctx, stage, count) {
  if (stage.endless) {
    text(ctx, `Scene ${stage.scene + 1}  ·  ${count} differences  ·  +${stage.findBonus}s a find`, 26, 70, { size: 17, colour: COLOURS.muted, weight: 'normal' });
    return;
  }
  const w = 24 + stage.level.length * 11;
  ctx.beginPath();
  ctx.roundRect(24, 57, w, 26, 13);
  ctx.fillStyle = stage.levelColour;
  ctx.fill();
  text(ctx, stage.level, 24 + w / 2, 71, { size: 15, align: 'center', colour: '#241c35' });
  text(ctx, `${stage.setName}  ·  ${count} differences`, 34 + w, 70, { size: 17, colour: COLOURS.muted, weight: 'normal' });
}

export function drawTopBar(ctx, round, themeName, now) {
  const stage = round.stage;
  const title = stageTitle(stage, themeName);
  // Long theme names shrink to keep clear of the clock.
  text(ctx, title, 24, 36, { size: fitSize(ctx, title, 28, 400), outline: 5 });
  drawStageInfo(ctx, stage, round.diffs.length);

  const urgent = round.time <= RULES.urgentSeconds && !round.over;
  const colour = urgent ? COLOURS.timerUrgent : COLOURS.timer;
  const pulse = urgent ? 1 + 0.08 * Math.max(0, Math.sin(now * 10)) : 1;
  const barX = 486;
  const barW = 330;
  clockIcon(ctx, 458, 50, 17 * pulse, colour);
  ctx.beginPath();
  ctx.roundRect(barX, 37, barW, 26, 13);
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fill();
  const fill = Math.min(1, Math.max(0, round.time / round.timeTotal));
  const fillW = (barW - 6) * fill;
  if (fillW > 0.5) {
    ctx.beginPath();
    ctx.roundRect(barX + 3, 40, fillW, 20, Math.min(10, fillW / 2));
    ctx.fillStyle = colour;
    ctx.fill();
    if (fillW > 16) {
      ctx.beginPath();
      ctx.roundRect(barX + 8, 43, fillW - 10, 5, 2.5);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fill();
    }
  }
  ctx.save();
  ctx.translate(878, 50);
  ctx.scale(pulse, pulse);
  text(ctx, clockText(round.time), 0, 2, { size: 34, align: 'center', colour: urgent ? COLOURS.timerUrgent : COLOURS.text, outline: 6 });
  ctx.restore();

  text(ctx, 'SCORE', 1256, 28, { size: 15, align: 'right', colour: COLOURS.muted });
  text(ctx, round.score.toLocaleString('en-US'), 1256, 62, { size: 36, align: 'right', outline: 6 });
  const comboLive = round.combo >= 2 && round.clock - round.lastFindAt < RULES.comboWindow;
  if (comboLive) {
    const left = 1 - (round.clock - round.lastFindAt) / RULES.comboWindow;
    card(ctx, 962, 30, 140, 40, { fill: '#ff8f3c', r: 20, edge: 'rgba(255,255,255,0.5)' });
    text(ctx, `COMBO ×${round.combo}`, 1032, 50, { size: 21, align: 'center', colour: '#2a1406' });
    ctx.beginPath();
    ctx.roundRect(976, 74, 112 * left, 5, 3);
    ctx.fillStyle = '#ff8f3c';
    ctx.fill();
  }
}

/** The bottom bar; adds the hint, loupe and pause buttons to `buttons`. */
export function drawBottomBar(ctx, round, buttons, { loupe, focus }) {
  const left = remaining(round);
  const total = round.diffs.length;
  const cx = 640;
  card(ctx, cx - 250, 684, 500, 100, { r: 22 });
  const done = left === 0;
  const tone = done ? COLOURS.found : COLOURS.accent;
  text(ctx, String(left), cx - 194, 734, { size: 68, align: 'right', colour: tone, outline: 7 });
  text(ctx, 'LEFT', cx - 186, 746, { size: 30, colour: tone, outline: 5 });
  text(ctx, `${total - left} of ${total} found`, cx - 92, 708, { size: 16, colour: COLOURS.muted });
  const pipGap = Math.min(36, 300 / total);
  const startX = cx - 92 + 13;
  // Found ones fill from the left, so the row reads as progress.
  round.diffs.forEach((_, i) => {
    const x = startX + i * pipGap;
    const y = 750;
    ctx.beginPath();
    ctx.arc(x, y, 13, 0, Math.PI * 2);
    if (i < total - left) {
      ctx.fillStyle = COLOURS.found;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(x - 6, y);
      ctx.lineTo(x - 1.5, y + 5);
      ctx.lineTo(x + 6.5, y - 5);
      ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
      text(ctx, '?', x, y + 1, { size: 15, align: 'center', colour: 'rgba(255,255,255,0.85)' });
    }
  });

  card(ctx, 16, 684, 300, 100, { r: 22 });
  buttons.push({ id: 'hint', x: 16, y: 684, w: 300, h: 100 });
  const canHint = round.hintsLeft > 0 && !round.hint && !round.over;
  bulbIcon(ctx, 62, 734, 30, canHint);
  text(ctx, 'HINT', 104, 716, { size: 26, colour: canHint ? COLOURS.text : COLOURS.muted });
  const hintNote = round.stage.endless ? `press H  ·  ${ENDLESS.hints} per run` : `press H  ·  −${RULES.hintCost} pts`;
  text(ctx, hintNote, 104, 746, { size: 15, colour: COLOURS.muted, weight: 'normal' });
  const hints = round.stage.endless ? ENDLESS.hints : RULES.hintsPerStage;
  for (let i = 0; i < hints; i += 1) bulbIcon(ctx, 112 + i * 24, 770, 10, i < round.hintsLeft);
  if (focus === 'hint') {
    ctx.beginPath();
    ctx.roundRect(16, 684, 300, 100, 22);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
  }

  card(ctx, 964, 684, 300, 100, { r: 22 });
  text(ctx, 'MISSES', 990, 710, { size: 15, colour: COLOURS.muted });
  text(ctx, String(round.misses), 990, 750, { size: 36, colour: round.misses > 0 ? COLOURS.miss : COLOURS.text });
  text(ctx, `−${RULES.missPenalty}s each`, 990, 776, { size: 13, colour: COLOURS.muted, weight: 'normal' });
  buttons.push({ id: 'loupe', x: 1082, y: 700, w: 80, h: 68 });
  ctx.beginPath();
  ctx.roundRect(1082, 700, 80, 68, 16);
  ctx.fillStyle = loupe ? '#2f7f6f' : 'rgba(0,0,0,0.3)';
  ctx.fill();
  lensIcon(ctx, 1122, 726, 22, loupe ? '#bff7e9' : COLOURS.muted);
  text(ctx, 'Z lens', 1122, 756, { size: 13, align: 'center', colour: loupe ? '#bff7e9' : COLOURS.muted });
  button(ctx, buttons, 'pause', 'II', 1174, 700, 74, 68, { size: 24, focused: focus === 'pause' });
}
