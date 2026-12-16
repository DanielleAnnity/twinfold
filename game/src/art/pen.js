// Drawing helpers every prop and backdrop shares: colour maths, path shapes and the one outline
// ("ink") colour a scene is inked in. A prop draws in its own local space: origin at its bottom
// centre, y growing upward as negative numbers, one unit one scene pixel at scale 1.

/** The current scene's outline colour and width, set by the painter before a scene is drawn. */
export const pen = { ink: '#2a2233', line: 2 };

const TAU = Math.PI * 2;

function parseHex(hex) {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const n = Number.parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function toHex(r, g, b) {
  const c = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`;
}

/** Blend two hex colours: t = 0 gives a, t = 1 gives b. */
export function mix(a, b, t) {
  const x = parseHex(a);
  const y = parseHex(b);
  return toHex(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t);
}

/** Lighten (amount > 0, toward white) or darken (amount < 0, toward the ink) a hex colour. */
export function shade(hex, amount) {
  return amount >= 0 ? mix(hex, '#ffffff', amount) : mix(hex, '#1b1424', -amount);
}

/** A hex colour with an alpha, as an rgba() string. */
export function alpha(hex, a) {
  const [r, g, b] = parseHex(hex);
  return `rgba(${r},${g},${b},${a})`;
}

/** Fill the current path, then ink its outline (lineWidth 0 skips the outline). */
export function fillInk(ctx, fill, lineWidth = pen.line) {
  ctx.fillStyle = fill;
  ctx.fill();
  if (lineWidth > 0) {
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = pen.ink;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
  }
}

/** Ink the current path's outline only. */
export function strokeInk(ctx, lineWidth = pen.line, colour = pen.ink) {
  ctx.lineWidth = lineWidth;
  ctx.strokeStyle = colour;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
}

export function rect(ctx, x, y, w, h, r = 0) {
  ctx.beginPath();
  if (r > 0) ctx.roundRect(x, y, w, h, r);
  else ctx.rect(x, y, w, h);
}

export function oval(ctx, x, y, rx, ry, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rotation, 0, TAU);
}

export function circle(ctx, x, y, r) {
  oval(ctx, x, y, r, r);
}

/** A closed polygon through flat [x0, y0, x1, y1, ...] points. */
export function poly(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  ctx.closePath();
}

/** An open line through flat points, inked. */
export function line(ctx, points, lineWidth = pen.line, colour = pen.ink) {
  ctx.beginPath();
  ctx.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  strokeInk(ctx, lineWidth, colour);
}

/** The soft contact shadow under a standing prop. */
export function groundShadow(ctx, width, strength = 0.2) {
  oval(ctx, 0, 0, width / 2, Math.max(3, width / 9));
  ctx.fillStyle = `rgba(20,10,35,${strength})`;
  ctx.fill();
}

/** A five-pointed star centred at (x, y). */
export function starPath(ctx, x, y, outer, inner = outer * 0.45, points = 5) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i += 1) {
    const r = i % 2 === 0 ? outer : inner;
    const a = -Math.PI / 2 + (i * Math.PI) / points;
    if (i === 0) ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    else ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  ctx.closePath();
}

/** A soft round glow (lamps, the sun, fireflies), drawn additively-looking with a radial gradient. */
export function glow(ctx, x, y, r, colour, strength = 0.55) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, alpha(colour, strength));
  g.addColorStop(1, alpha(colour, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

/** A highlight sheen: a pale, half-transparent oval on the lit side of a shape. */
export function sheen(ctx, x, y, rx, ry, a = 0.35) {
  oval(ctx, x, y, rx, ry, -0.5);
  ctx.fillStyle = `rgba(255,255,255,${a})`;
  ctx.fill();
}
