// Draws the play area: the backdrop behind everything, then both pictures in their frames with
// what sits on them (found rings, the hint, the time-up reveal, sparks and crosses, the aim
// crosshair mirrored into the other picture, and the loupe that magnifies the same spot in both).
import { COLOURS, PANELS, VIEW } from './config.js';
import { drawCrosshair, drawFoundMarker, drawHint, drawMissedMarker } from './markers.js';
import { SCENE_H, SCENE_W } from './scenes/compose.js';

const LOUPE_RADIUS = 92;
const LOUPE_ZOOM = 2.2;

export function drawBackground(ctx, now) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, COLOURS.backdrop2);
  g.addColorStop(1, COLOURS.backdrop);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = 'rgba(255,255,255,0.035)';
  for (let y = 0; y < VIEW.height; y += 40) {
    for (let x = (y / 40) % 2 === 0 ? 0 : 20; x < VIEW.width; x += 40) {
      ctx.beginPath();
      ctx.arc(x + Math.sin(now * 0.3 + y) * 2, y, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function frame(ctx, x, y) {
  ctx.beginPath();
  ctx.roundRect(x - 6, y - 6 + 6, SCENE_W + 12, SCENE_H + 12, 16);
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(x - 6, y - 6, SCENE_W + 12, SCENE_H + 12, 16);
  ctx.fillStyle = COLOURS.panelFrame;
  ctx.fill();
}

function drawLoupe(ctx, picture, panel, ax, ay) {
  const cx = panel.x + ax;
  const cy = panel.y + ay;
  const k = picture.width / SCENE_W;
  const half = LOUPE_RADIUS / LOUPE_ZOOM;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, LOUPE_RADIUS, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fill();
  ctx.clip();
  ctx.drawImage(picture, (ax - half) * k, (ay - half) * k, half * 2 * k, half * 2 * k, cx - LOUPE_RADIUS, cy - LOUPE_RADIUS, LOUPE_RADIUS * 2, LOUPE_RADIUS * 2);
  const shine = ctx.createLinearGradient(cx - LOUPE_RADIUS, cy - LOUPE_RADIUS, cx + LOUPE_RADIUS, cy + LOUPE_RADIUS);
  shine.addColorStop(0, 'rgba(255,255,255,0.22)');
  shine.addColorStop(0.4, 'rgba(255,255,255,0)');
  ctx.fillStyle = shine;
  ctx.fillRect(cx - LOUPE_RADIUS, cy - LOUPE_RADIUS, LOUPE_RADIUS * 2, LOUPE_RADIUS * 2);
  ctx.restore();
  for (const [w, colour] of [[12, '#2a2036'], [6, '#d9c38f']]) {
    ctx.beginPath();
    ctx.arc(cx, cy, LOUPE_RADIUS, 0, Math.PI * 2);
    ctx.lineWidth = w;
    ctx.strokeStyle = colour;
    ctx.stroke();
  }
}

/**
 * Both pictures and everything on them. `play` holds: pictures (two canvases), round, effects,
 * aim ({ panel, x, y, show, keyboard }), loupe (bool), reveal (seconds since time ran out, or -1),
 * hidden (pause cover).
 */
export function drawBoard(ctx, play) {
  const { pictures, round, effects, aim, loupe, reveal, hidden } = play;
  PANELS.forEach((panel, i) => {
    frame(ctx, panel.x, panel.y);
    const [sx, sy] = effects.shakeOffset(i);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(panel.x, panel.y, SCENE_W, SCENE_H, 10);
    ctx.clip();
    if (hidden) {
      ctx.fillStyle = '#2c2442';
      ctx.fillRect(panel.x, panel.y, SCENE_W, SCENE_H);
      ctx.restore();
      return;
    }
    ctx.translate(panel.x + sx, panel.y + sy);
    ctx.drawImage(pictures[i], 0, 0, SCENE_W, SCENE_H);
    round.diffs.forEach((d, n) => {
      if (d.found) drawFoundMarker(ctx, d, round.clock - d.foundAt, n + 1);
      else if (reveal >= 0) drawMissedMarker(ctx, d, reveal);
    });
    if (round.hint) drawHint(ctx, round.hint, round.clock);
    effects.drawInPicture(ctx, i);
    if (aim.show && !loupe) drawCrosshair(ctx, aim.x, aim.y, aim.panel !== i || !aim.keyboard);
    ctx.restore();
    if (loupe && aim.show) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(panel.x, panel.y, SCENE_W, SCENE_H, 10);
      ctx.clip();
      drawLoupe(ctx, pictures[i], panel, aim.x, aim.y);
      ctx.restore();
    }
  });
}

/** Which picture (0 or 1) and scene point a view point falls on, or null. */
export function pictureAt(x, y) {
  for (let i = 0; i < PANELS.length; i += 1) {
    const sx = x - PANELS[i].x;
    const sy = y - PANELS[i].y;
    if (sx >= 0 && sy >= 0 && sx < SCENE_W && sy < SCENE_H) return { panel: i, x: sx, y: sy };
  }
  return null;
}
