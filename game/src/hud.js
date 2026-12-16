// The play screen's frame around the two pictures: the stage title, the draining clock bar and the
// score along the top; the differences-left counter with a pip per difference, the hint button
// and the miss count, loupe and pause along the bottom.
import { COLOURS, RULES } from './config.js';
import { SETS } from './stages.js';
import { remaining } from './round.js';
import { bulbIcon, button, card, clockIcon, clockText, lensIcon, text } from './ui.js';

function themeTitle(stage, themeName) {
  return `Stage ${stage.index + 1}  ·  ${themeName}`;
}

export function drawTopBar(ctx, round, themeName, now) {
  const stage = round.stage;
  text(ctx, themeTitle(stage, themeName), 24, 36, { size: 28, outline: 5 });
  text(ctx, `${SETS[stage.set].name}  ·  ${round.diffs.length} differences`, 26, 70, { size: 17, colour: COLOURS.muted, weight: 'normal' });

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
  const fill = Math.max(0, round.time / round.timeTotal);
  if (fill > 0) {
    ctx.beginPath();
    ctx.roundRect(barX + 3, 40, Math.max(20, (barW - 6) * fill), 20, 10);
    ctx.fillStyle = colour;
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(barX + 8, 43, Math.max(10, (barW - 16) * fill), 5, 3);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fill();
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
  text(ctx, 'DIFFERENCES LEFT', cx - 236, 708, { size: 15, colour: COLOURS.muted });
  text(ctx, String(left), cx - 196, 752, { size: 56, align: 'center', colour: left === 0 ? COLOURS.found : COLOURS.text, outline: 6 });
  text(ctx, `of ${total}`, cx - 196, 776, { size: 14, align: 'center', colour: COLOURS.muted, weight: 'normal' });
  const pipGap = Math.min(40, 330 / total);
  const startX = cx - 130 + pipGap / 2;
  round.diffs.forEach((d, i) => {
    const x = startX + i * pipGap;
    const y = 744;
    ctx.beginPath();
    ctx.arc(x, y, 13, 0, Math.PI * 2);
    if (d.found) {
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
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
      text(ctx, '?', x, y + 1, { size: 15, align: 'center', colour: 'rgba(255,255,255,0.55)' });
    }
  });

  card(ctx, 16, 684, 300, 100, { r: 22 });
  buttons.push({ id: 'hint', x: 16, y: 684, w: 300, h: 100 });
  const canHint = round.hintsLeft > 0 && !round.hint && !round.over;
  bulbIcon(ctx, 62, 734, 30, canHint);
  text(ctx, 'HINT', 104, 716, { size: 26, colour: canHint ? COLOURS.text : COLOURS.muted });
  text(ctx, `press H  ·  −${RULES.hintCost} pts`, 104, 746, { size: 15, colour: COLOURS.muted, weight: 'normal' });
  for (let i = 0; i < RULES.hintsPerStage; i += 1) bulbIcon(ctx, 112 + i * 24, 770, 10, i < round.hintsLeft);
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
