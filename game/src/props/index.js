// The prop catalogue: every prop type by name, gathered from the themed tables, and the one
// function that draws a placed prop in scene space (position, scale, mirror and tilt).
import { BUILDING_PROPS } from './buildings.js';
import { CRITTER_PROPS } from './critters.js';
import { INDOOR_PROPS } from './indoor.js';
import { NATURE_PROPS } from './nature.js';
import { OUTDOOR_PROPS } from './outdoor.js';
import { SKY_PROPS } from './sky.js';

export const PROPS = {
  ...SKY_PROPS,
  ...BUILDING_PROPS,
  ...NATURE_PROPS,
  ...CRITTER_PROPS,
  ...OUTDOOR_PROPS,
  ...INDOOR_PROPS,
};

/** Draw one placed prop: p = { type, x, y, s, flip, rot, c, c2, v, hidden }. */
export function drawProp(ctx, p) {
  if (p.hidden) return;
  const spec = PROPS[p.type];
  if (!spec) throw new Error(`unknown prop ${p.type}`);
  ctx.save();
  ctx.translate(p.x, p.y);
  if (p.rot) ctx.rotate(p.rot);
  ctx.scale(p.flip ? -p.s : p.s, p.s);
  spec.draw(ctx, p);
  ctx.restore();
}
