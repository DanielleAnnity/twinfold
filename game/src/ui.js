// Interface drawing kit shared by the HUD and the menus: text, rounded cards, buttons (which also
// record where they are, for clicks and keyboard focus) and the small icons (star, bulb, clock,
// lens, lock).
import { circle, starPath } from './art/pen.js';
import { COLOURS, FONT } from './config.js';

export function text(ctx, str, x, y, { size = 20, colour = COLOURS.text, align = 'left', weight = 'bold', outline = 0, base = 'middle' } = {}) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = base;
  if (outline > 0) {
    ctx.lineJoin = 'round';
    ctx.lineWidth = outline;
    ctx.strokeStyle = 'rgba(20,12,30,0.9)';
    ctx.strokeText(str, x, y);
  }
  ctx.fillStyle = colour;
  ctx.fillText(str, x, y);
}

/** The largest size, up to `size`, at which `str` fits in `maxW` pixels. */
export function fitSize(ctx, str, size, maxW, weight = 'bold') {
  ctx.font = `${weight} ${size}px ${FONT}`;
  const w = ctx.measureText(str).width;
  return w <= maxW ? size : Math.floor((size * maxW) / w);
}

export function card(ctx, x, y, w, h, { fill = COLOURS.card, edge = 'rgba(255,255,255,0.12)', r = 16, shadow = true } = {}) {
  if (shadow) {
    ctx.beginPath();
    ctx.roundRect(x + 4, y + 6, w, h, r);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fill();
  }
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = edge;
  ctx.stroke();
}

/** Draw a button and add it to `buttons` (id, rect) for hit tests; `focused` draws the focus ring. */
export function button(ctx, buttons, id, label, x, y, w, h, { primary = false, focused = false, size = 22 } = {}) {
  buttons.push({ id, x, y, w, h });
  ctx.beginPath();
  ctx.roundRect(x, y + 4, w, h, h / 2);
  ctx.fillStyle = primary ? '#b8860b' : 'rgba(0,0,0,0.4)';
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, h / 2);
  ctx.fillStyle = primary ? COLOURS.accent : '#4a3f6b';
  ctx.fill();
  if (focused) {
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
  }
  text(ctx, label, x + w / 2, y + h / 2 + 1, { size, align: 'center', colour: primary ? '#2a1c08' : COLOURS.text });
}

export function starIcon(ctx, x, y, r, filled) {
  starPath(ctx, x, y, r, r * 0.48);
  ctx.fillStyle = filled ? COLOURS.accent : 'rgba(255,255,255,0.12)';
  ctx.fill();
  ctx.lineWidth = Math.max(1.5, r * 0.14);
  ctx.strokeStyle = filled ? '#7a4c00' : 'rgba(255,255,255,0.35)';
  ctx.stroke();
}

export function bulbIcon(ctx, x, y, r, lit) {
  circle(ctx, x, y - r * 0.15, r * 0.7);
  ctx.fillStyle = lit ? COLOURS.accent : 'rgba(255,255,255,0.15)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = lit ? '#7a4c00' : 'rgba(255,255,255,0.35)';
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(x - r * 0.32, y + r * 0.45, r * 0.64, r * 0.4, 2);
  ctx.fillStyle = lit ? '#cfc6e0' : 'rgba(255,255,255,0.15)';
  ctx.fill();
}

export function clockIcon(ctx, x, y, r, colour) {
  circle(ctx, x, y, r);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = colour;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - r * 0.6);
  ctx.moveTo(x, y);
  ctx.lineTo(x + r * 0.45, y + r * 0.2);
  ctx.stroke();
}

export function lensIcon(ctx, x, y, r, colour) {
  ctx.lineWidth = 3;
  ctx.strokeStyle = colour;
  ctx.beginPath();
  ctx.arc(x - r * 0.15, y - r * 0.15, r * 0.6, 0, Math.PI * 2);
  ctx.moveTo(x + r * 0.28, y + r * 0.28);
  ctx.lineTo(x + r * 0.8, y + r * 0.8);
  ctx.stroke();
}

export function lockIcon(ctx, x, y, r) {
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = '#cfc6e0';
  ctx.beginPath();
  ctx.arc(x, y - r * 0.2, r * 0.45, Math.PI, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(x - r * 0.65, y - r * 0.2, r * 1.3, r * 1.0, 4);
  ctx.fillStyle = '#cfc6e0';
  ctx.fill();
}

/** Seconds as m:ss. */
export function clockText(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** Is the view point (x, y) inside a button's rect? Returns the button or null. */
export function buttonAt(buttons, x, y) {
  return buttons.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) ?? null;
}
