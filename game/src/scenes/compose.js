// Shared tools the theme composers use to lay a scene out: placing a prop with random detail
// switches, spreading props along a band without bunching, and sorting into paint order.
import { PROPS } from '../props/index.js';

/** The scene space every theme draws in, in pixels: one panel's picture. */
export const SCENE_W = 616;
export const SCENE_H = 560;

/**
 * A placed prop. Detail switches with a value list start at a random value unless opts.v gives
 * one; counted details (apply functions) must be given in opts.v.
 */
export function place(rng, type, x, y, s, opts = {}) {
  const spec = PROPS[type];
  const v = {};
  for (const d of spec.details ?? []) if (d.values) v[d.key] = rng.pick(d.values);
  return {
    type,
    x: Math.round(x),
    y: Math.round(y),
    s,
    z: opts.z ?? 2,
    flip: opts.flip ?? (spec.flips ? rng.chance(0.5) : false),
    rot: opts.rot ?? 0,
    c: opts.c ?? '#888888',
    c2: opts.c2 ?? '#ffffff',
    v: { ...v, ...(opts.v ?? {}) },
    hidden: false,
  };
}

/** n x-positions spread over [x0, x1], each nudged by up to ±jitter, in random order. */
export function spread(rng, n, x0, x1, jitter = 0) {
  const step = (x1 - x0) / n;
  const xs = [];
  for (let i = 0; i < n; i += 1) xs.push(x0 + step * (i + 0.5) + rng.range(-jitter, jitter));
  return rng.shuffle(xs);
}

/** Paint order: by layer (z), then farther (smaller y) first; stable for equal keys. */
export function paintOrder(props) {
  return props
    .map((p, i) => ({ p, i }))
    .sort((a, b) => a.p.z - b.p.z || a.p.y - b.p.y || a.i - b.i)
    .map((e) => e.p);
}

/** n distinct picks from a list. */
export function pickSome(rng, list, n) {
  return rng.shuffle(list).slice(0, n);
}
