// Turns one scene into a puzzle: picks the changes that make the two pictures differ, and the
// circle on the picture where each change can be tapped. Every candidate change is painted and
// compared with the untouched picture pixel by pixel, so a difference is only kept when it is
// visible (not hidden behind another prop), compact enough to point at, and clear of the others.
// The circle is then fitted to the pixels that really changed.
import { SCENE_H, SCENE_W } from './config.js';
import { paintScene } from './painter.js';
import { PROPS } from './props/index.js';

/**
 * Build the puzzle: { left, right, diffs } where left and right are the two prop lists and each
 * diff is { x, y, r, kind, subtle, side } in scene pixels (side: which picture holds the change).
 * A first pass keeps the set varied (see `fitsVariety`); if that leaves it short, a second pass
 * fills the rest from whatever passes the visibility checks.
 */
export function buildPuzzle(theme, scene, count, tier, rng) {
  const canvas = probeCanvas();
  const base = paintProbe(canvas, theme, scene.backdrop, scene.props);
  const candidates = [];
  scene.props.forEach((p, index) => {
    for (const change of changesFor(p, theme, rng)) candidates.push({ ...change, index, type: p.type });
  });
  const order = weightedOrder(candidates, tier, rng);
  const chosen = [];
  const used = new Set();
  const rejected = new Set();
  for (const varied of [true, false]) {
    for (const cand of order) {
      if (chosen.length >= count) break;
      if (used.has(cand.index) || rejected.has(cand)) continue;
      if (varied && !fitsVariety(chosen, cand, count)) continue;
      const diff = measureChange(canvas, base, theme, scene, cand);
      if (!diff || chosen.some((d) => Math.hypot(d.x - diff.x, d.y - diff.y) < d.r + diff.r + MIN_GAP)) {
        rejected.add(cand);
        continue;
      }
      used.add(cand.index);
      chosen.push({ ...diff, side: rng.chance(0.5) ? 1 : 0 });
    }
  }
  const left = scene.props.slice();
  const right = scene.props.slice();
  for (const d of chosen) (d.side === 0 ? left : right)[d.index] = d.changed;
  const diffs = chosen.map(({ x, y, r, kind, subtle, side }) => ({ x, y, r, kind, subtle, side }));
  return { left, right, diffs };
}

/**
 * Whether a change keeps the set varied: no more than a third of it plain recolours or vanished
 * props, no more than two of any other kind of change, and no more than two changes to the same
 * sort of prop (two gulls, never three).
 */
function fitsVariety(chosen, cand, count) {
  const sameKind = chosen.filter((d) => d.kind === cand.kind).length;
  const sameType = chosen.filter((d) => d.type === cand.type).length;
  const kindCap = cand.kind === 'colour' || cand.kind === 'gone' ? Math.max(1, Math.floor(count / 3)) : 2;
  return sameKind < kindCap && sameType < 2;
}

/**
 * Paint the scene with one change and compare it with the untouched one: the change as a
 * difference { x, y, r, kind, subtle, type, index, changed }, or null when it barely shows, is
 * too big to point at, or sits on the picture's edge.
 */
function measureChange(canvas, base, theme, scene, cand) {
  const trial = scene.props.slice();
  trial[cand.index] = cand.apply(scene.props[cand.index]);
  const box = changedBox(base, paintProbe(canvas, theme, scene.backdrop, trial), canvas.width);
  if (box.count < MIN_CHANGED_PIXELS) return null;
  const x = (box.x0 + box.x1) / 2;
  const y = (box.y0 + box.y1) / 2;
  const r = Math.max(MIN_RADIUS, Math.hypot(box.x1 - box.x0, box.y1 - box.y0) / 2 + 6);
  if (r > MAX_RADIUS) return null;
  if (x - r * 0.5 < EDGE || y - r * 0.5 < EDGE || x + r * 0.5 > SCENE_W - EDGE || y + r * 0.5 > SCENE_H - EDGE) return null;
  return { x, y, r, kind: cand.kind, subtle: cand.subtle, type: cand.type, index: cand.index, changed: trial[cand.index] };
}

/** The probe pictures are painted at half size: plenty to see a change, four times cheaper. */
const PROBE = 0.5;
const MIN_CHANGED_PIXELS = 30;
const MAX_RADIUS = 78;
const MIN_RADIUS = 24;
const MIN_GAP = 18;
const EDGE = 10;

/** How much each subtlety (1 plain, 2 fair, 3 sly) is wanted at each difficulty tier. */
const TIER_WEIGHTS = [
  { 1: 3, 2: 3, 3: 0.6 },
  { 1: 1.4, 2: 3, 3: 2.2 },
  { 1: 0.5, 2: 2.4, 3: 3.6 },
];

function colourDistance(a, b) {
  const pa = Number.parseInt(a.slice(1), 16);
  const pb = Number.parseInt(b.slice(1), 16);
  const d = (s) => ((pa >> s) & 255) - ((pb >> s) & 255);
  return Math.sqrt(d(16) ** 2 + d(8) ** 2 + d(0) ** 2);
}

/** Every change one prop allows: { subtle, kind, apply(prop) -> changed copy }. */
function changesFor(p, theme, rng) {
  const spec = PROPS[p.type];
  if (spec.fixed) return [];
  const [w, h] = spec.size;
  const area = w * h * p.s * p.s;
  const out = [];
  if (!spec.keep) out.push({ kind: 'gone', subtle: area > 6000 ? 1 : area > 1800 ? 2 : 3, apply: (q) => ({ ...q, hidden: true }) });
  if (spec.colorable) {
    const options = theme.colours.filter((c) => colourDistance(c, p.c) > 110);
    if (options.length > 0) {
      const colour = rng.pick(options);
      out.push({ kind: 'colour', subtle: area > 5000 ? 1 : 2, apply: (q) => ({ ...q, c: colour }) });
    }
  }
  if (spec.flips) out.push({ kind: 'mirror', subtle: 2, apply: (q) => ({ ...q, flip: !q.flip }) });
  for (const d of spec.details ?? []) {
    if (d.apply) {
      out.push({ kind: d.key, subtle: d.subtle, apply: (q) => ({ ...q, v: d.apply(q.v, rng).v }) });
    } else {
      const others = d.values.filter((v) => v !== p.v[d.key]);
      if (others.length === 0) continue;
      const value = rng.pick(others);
      out.push({ kind: d.key, subtle: d.subtle, apply: (q) => ({ ...q, v: { ...q.v, [d.key]: value } }) });
    }
  }
  return out;
}

function probeCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(SCENE_W * PROBE);
  canvas.height = Math.round(SCENE_H * PROBE);
  return canvas;
}

function paintProbe(canvas, theme, backdrop, props) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.setTransform(PROBE, 0, 0, PROBE, 0, 0);
  ctx.clearRect(0, 0, SCENE_W, SCENE_H);
  paintScene(ctx, theme, backdrop, props);
  return ctx.getImageData(0, 0, canvas.width, canvas.height).data;
}

/** The box (in scene pixels) of the pixels that differ between two probe pictures, and how many. */
function changedBox(a, b, width) {
  let count = 0;
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (let i = 0; i < a.length; i += 4) {
    const d = Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
    if (d < 70) continue;
    count += 1;
    const px = (i / 4) % width;
    const py = Math.floor(i / 4 / width);
    if (px < x0) x0 = px;
    if (px > x1) x1 = px;
    if (py < y0) y0 = py;
    if (py > y1) y1 = py;
  }
  return { count, x0: x0 / PROBE, y0: y0 / PROBE, x1: (x1 + 1) / PROBE, y1: (y1 + 1) / PROBE };
}

function weightedOrder(candidates, tier, rng) {
  const weights = TIER_WEIGHTS[Math.min(tier, TIER_WEIGHTS.length - 1)];
  return candidates
    .map((c) => ({ c, key: Math.pow(rng.next(), 1 / Math.max(0.01, weights[c.subtle] ?? 1)) }))
    .sort((a, b) => b.key - a.key)
    .map((e) => e.c);
}
