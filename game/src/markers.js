// The marks drawn on the pictures: the ring and tick on each found difference (drawn on with a
// little overshoot the moment it is found), the pulsing hint ring, and the dashed rings that show
// the differences still hidden when the time runs out.
import { circle } from './art/pen.js';
import { COLOURS } from './config.js';

function easeOutBack(t) {
  const c = 1.9;
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
}

/** A found difference's ring; `age` is seconds since it was found. */
export function drawFoundMarker(ctx, d, age) {
  const draw = Math.min(1, age / 0.3);
  const grow = Math.min(1, age / 0.42);
  const r = Math.max(20, d.r * 0.92) * (0.7 + 0.3 * easeOutBack(grow));
  const sweep = Math.PI * 2 * draw;
  const start = -Math.PI / 2;
  ctx.save();
  if (age < 1.2) {
    const glowAlpha = 0.35 * (1 - age / 1.2);
    circle(ctx, d.x, d.y, r + 10);
    ctx.fillStyle = `rgba(54,214,138,${glowAlpha})`;
    ctx.fill();
  }
  ctx.lineCap = 'round';
  for (const [w, colour] of [[10, 'rgba(15,40,30,0.9)'], [6, COLOURS.found], [2, 'rgba(255,255,255,0.9)']]) {
    ctx.beginPath();
    ctx.arc(d.x, d.y, r, start, start + sweep);
    ctx.lineWidth = w;
    ctx.strokeStyle = colour;
    ctx.stroke();
  }
  if (draw >= 1) {
    const bx = d.x + r * 0.72;
    const by = d.y - r * 0.72;
    const pop = Math.min(1, (age - 0.3) / 0.15);
    const br = 15 * easeOutBack(Math.max(0.01, pop));
    circle(ctx, bx, by, br + 2);
    ctx.fillStyle = 'rgba(15,40,30,0.9)';
    ctx.fill();
    circle(ctx, bx, by, br);
    ctx.fillStyle = COLOURS.found;
    ctx.fill();
    ctx.lineWidth = 3.6;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(bx - br * 0.45, by + br * 0.02);
    ctx.lineTo(bx - br * 0.1, by + br * 0.38);
    ctx.lineTo(bx + br * 0.5, by - br * 0.35);
    ctx.stroke();
  }
  if (age < SPARK_LIFE) drawSparks(ctx, d.x, d.y, r, age);
  ctx.restore();
}

const SPARK_LIFE = 1.1;
const SPARK_ANGLES = [-2.5, -0.35, 1.0, 2.35];

/** Four gold sparks that flare round a ring just found and fade as it settles. */
function drawSparks(ctx, x, y, r, age) {
  const life = age / SPARK_LIFE;
  const size = 11 * Math.sin(Math.PI * Math.min(1, life * 1.3));
  if (size <= 0.5) return;
  SPARK_ANGLES.forEach((a, i) => {
    const out = r + 12 + 10 * life;
    const sx = x + Math.cos(a) * out;
    const sy = y + Math.sin(a) * out;
    const s = size * (i % 2 ? 0.75 : 1);
    ctx.beginPath();
    for (let k = 0; k < 8; k += 1) {
      const ang = (k / 8) * Math.PI * 2 - Math.PI / 2;
      const rad = k % 2 ? s * 0.32 : s;
      ctx.lineTo(sx + Math.cos(ang) * rad, sy + Math.sin(ang) * rad);
    }
    ctx.closePath();
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(60,35,5,0.75)';
    ctx.stroke();
    ctx.fillStyle = '#ffd54a';
    ctx.fill();
  });
}

/** The hint ring: a warm dashed circle that breathes, closing in on where to look. */
export function drawHint(ctx, hint, clock) {
  const t = clock - hint.from;
  const settle = Math.min(1, t / 0.6);
  const r = hint.r * (1.9 - 0.9 * settle) + Math.sin(t * 5) * 5;
  const fade = Math.min(1, (hint.until - clock) / 0.6);
  ctx.save();
  ctx.globalAlpha = Math.max(0, fade);
  circle(ctx, hint.x, hint.y, r);
  ctx.fillStyle = 'rgba(255,207,74,0.13)';
  ctx.fill();
  ctx.setLineDash([12, 9]);
  ctx.lineDashOffset = -t * 30;
  for (const [w, colour] of [[7, 'rgba(40,25,10,0.75)'], [4, COLOURS.hint]]) {
    ctx.lineWidth = w;
    ctx.strokeStyle = colour;
    ctx.beginPath();
    ctx.arc(hint.x, hint.y, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

/** A difference left unfound when time ran out: an orange dashed ring that fades in. */
export function drawMissedMarker(ctx, d, age) {
  ctx.save();
  ctx.globalAlpha = Math.min(1, age / 0.5);
  ctx.setLineDash([8, 7]);
  for (const [w, colour] of [[8, 'rgba(40,15,10,0.8)'], [4, '#ff9f43']]) {
    ctx.lineWidth = w;
    ctx.strokeStyle = colour;
    ctx.beginPath();
    ctx.arc(d.x, d.y, Math.max(20, d.r * 0.92), 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

/** The keyboard/mouse aim mark: a crosshair, solid in the picture being pointed at, ghosted in the other. */
export function drawCrosshair(ctx, x, y, ghost) {
  ctx.save();
  ctx.globalAlpha = ghost ? 0.55 : 1;
  for (const [w, colour] of [[5, 'rgba(20,12,30,0.8)'], [2.2, ghost ? '#7fd8ff' : '#ffffff']]) {
    ctx.lineWidth = w;
    ctx.strokeStyle = colour;
    ctx.beginPath();
    ctx.arc(x, y, 14, 0, Math.PI * 2);
    ctx.moveTo(x - 22, y);
    ctx.lineTo(x - 8, y);
    ctx.moveTo(x + 8, y);
    ctx.lineTo(x + 22, y);
    ctx.moveTo(x, y - 22);
    ctx.lineTo(x, y - 8);
    ctx.moveTo(x, y + 8);
    ctx.lineTo(x, y + 22);
    ctx.stroke();
  }
  ctx.restore();
}
