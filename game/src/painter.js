// Paints a scene's picture onto a canvas: the theme's backdrop, then every prop in paint order.
// Each panel's picture is painted once into its own offscreen canvas (at the screen's pixel
// density) and copied to the screen every frame, so a busy scene costs nothing to show.
import { pen } from './art/pen.js';
import { drawProp } from './props/index.js';
import { SCENE_H, SCENE_W } from './scenes/compose.js';

/** Draw the whole picture in scene space (616 x 560) on ctx. */
export function paintScene(ctx, theme, backdrop, props) {
  pen.ink = theme.ink;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, SCENE_W, SCENE_H);
  ctx.clip();
  theme.drawBackdrop(ctx, backdrop);
  for (const p of props) drawProp(ctx, p);
  ctx.restore();
}

/** A canvas holding the picture at `scale` device pixels per scene pixel. */
export function paintToCanvas(theme, backdrop, props, scale) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(SCENE_W * scale));
  canvas.height = Math.max(1, Math.round(SCENE_H * scale));
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  paintScene(ctx, theme, backdrop, props);
  return canvas;
}
