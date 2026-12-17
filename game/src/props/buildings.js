// Built props: houses, a lighthouse, market stalls, tents, lamps, signs and shelves. Same shape
// as every prop table: size, colourable, flips, details (each switch with how subtle it is and the
// local circle where it shows) and draw.
import { alpha, circle, fillInk, glow, line, oval, pen, poly, rect, shade, sheen, starPath, strokeInk } from '../art/pen.js';

const PANE_DAY = '#a9d3ec';
const PANE_LIT = '#ffd96a';

function windowPane(ctx, x, y, w, h, lit) {
  rect(ctx, x, y, w, h, 2);
  fillInk(ctx, lit ? PANE_LIT : PANE_DAY, 1.6);
  line(ctx, [x + w / 2, y, x + w / 2, y + h], 1.2);
  line(ctx, [x, y + h / 2, x + w, y + h / 2], 1.2);
  if (!lit) {
    poly(ctx, [x + 2, y + h - 3, x + w * 0.45, y + 2, x + w * 0.6, y + 2, x + 2, y + h * 0.8]);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fill();
  }
}

/** A little icon (fish, cup, star, heart, moon) centred at (x, y), about 2r across. */
export function drawIcon(ctx, icon, x, y, r, colour) {
  ctx.save();
  ctx.translate(x, y);
  if (icon === 'fish') {
    oval(ctx, -r * 0.15, 0, r * 0.7, r * 0.42);
    fillInk(ctx, colour, 1.3);
    poly(ctx, [r * 0.45, 0, r, -r * 0.45, r, r * 0.45]);
    fillInk(ctx, colour, 1.3);
    circle(ctx, -r * 0.5, -r * 0.08, r * 0.09);
    ctx.fillStyle = pen.ink;
    ctx.fill();
  } else if (icon === 'cup') {
    rect(ctx, -r * 0.6, -r * 0.45, r * 1.0, r * 0.95, r * 0.15);
    fillInk(ctx, colour, 1.3);
    ctx.beginPath();
    ctx.arc(r * 0.45, 0, r * 0.28, -Math.PI / 2, Math.PI / 2);
    strokeInk(ctx, 1.6);
    line(ctx, [-r * 0.3, -r * 0.7, -r * 0.2, -r * 0.95], 1.2);
    line(ctx, [0, -r * 0.7, 0.1 * r, -r * 0.95], 1.2);
  } else if (icon === 'star') {
    starPath(ctx, 0, 0, r * 0.95, r * 0.42);
    fillInk(ctx, colour, 1.3);
  } else if (icon === 'heart') {
    ctx.beginPath();
    ctx.moveTo(0, r * 0.8);
    ctx.bezierCurveTo(-r * 1.2, -r * 0.1, -r * 0.6, -r * 1.0, 0, -r * 0.35);
    ctx.bezierCurveTo(r * 0.6, -r * 1.0, r * 1.2, -r * 0.1, 0, r * 0.8);
    ctx.closePath();
    fillInk(ctx, colour, 1.3);
  } else {
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.8, Math.PI * 0.3, Math.PI * 1.7);
    ctx.arc(r * 0.35, -r * 0.1, r * 0.6, Math.PI * 1.55, Math.PI * 0.45, true);
    ctx.closePath();
    fillInk(ctx, colour, 1.3);
  }
  ctx.restore();
}

export const BUILDING_PROPS = {
  house: {
    size: [100, 118],
    colorable: true,
    flips: true,
    details: [
      { key: 'chimney', values: [true, false], subtle: 2, at: [26, -100, 16] },
      { key: 'lit', values: [true, false], subtle: 2, at: [-20, -46, 14] },
      { key: 'attic', values: [true, false], subtle: 3, at: [0, -86, 10] },
      { key: 'door', values: ['#7a4b33', '#3f6fa8', '#c0533f', '#3f7d4e'], subtle: 2, at: [22, -18, 16] },
      { key: 'box', values: [true, false], subtle: 3, at: [-20, -31, 14] },
    ],
    draw(ctx, p) {
      if (p.v.chimney) {
        circle(ctx, 30, -118, 6);
        ctx.fillStyle = 'rgba(235,235,240,0.8)';
        ctx.fill();
        circle(ctx, 36, -128, 8);
        ctx.fill();
        rect(ctx, 20, -108, 13, 26);
        fillInk(ctx, shade(p.c2, -0.2));
      }
      rect(ctx, -40, -72, 80, 72);
      fillInk(ctx, p.c);
      rect(ctx, -40, -72, 80, 10);
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      ctx.fill();
      poly(ctx, [-50, -68, 0, -114, 50, -68]);
      fillInk(ctx, p.c2);
      line(ctx, [-26, -80, 26, -80], 1.2, alpha(pen.ink, 0.5));
      line(ctx, [-14, -92, 14, -92], 1.2, alpha(pen.ink, 0.5));
      if (p.v.attic) {
        circle(ctx, 0, -86, 6);
        fillInk(ctx, p.v.lit ? PANE_LIT : PANE_DAY, 1.4);
      }
      windowPane(ctx, -31, -58, 22, 22, p.v.lit);
      if (p.v.box) {
        rect(ctx, -33, -35, 26, 6, 1);
        fillInk(ctx, '#8a5a3c', 1.2);
        for (const fx of [-28, -20, -12]) {
          circle(ctx, fx, -37, 3);
          fillInk(ctx, '#f06a8a', 1);
        }
      }
      rect(ctx, 12, -40, 20, 40, 3);
      fillInk(ctx, p.v.door);
      circle(ctx, 28, -20, 1.8);
      ctx.fillStyle = '#ffe27a';
      ctx.fill();
    },
  },

  lighthouse: {
    size: [80, 222],
    colorable: true,
    details: [
      { key: 'bands', values: [3, 4], subtle: 2, at: [0, -88, 40] },
      { key: 'lit', values: [true, false], subtle: 2, at: [0, -178, 20] },
      { key: 'window', values: [true, false], subtle: 3, at: [0, -122, 10] },
    ],
    draw(ctx, p) {
      if (p.v.lit) {
        glow(ctx, 0, -178, 60, '#fff3a0', 0.6);
        poly(ctx, [0, -184, -150, -214, -150, -150]);
        ctx.fillStyle = 'rgba(255,240,170,0.22)';
        ctx.fill();
      }
      poly(ctx, [-40, 0, -34, -14, -12, -22, 18, -20, 36, -10, 40, 0]);
      fillInk(ctx, '#7d8796');
      // Rocks at the foot and the surf breaking round them.
      for (const [rx, ry, rr] of [[-30, -4, 9], [28, -3, 10], [-12, -2, 7]]) {
        oval(ctx, rx, ry, rr, rr * 0.7);
        fillInk(ctx, '#646d7c', 1.4);
      }
      line(ctx, [-50, 2, -42, -2, -34, 2, -26, -1], 2.2, 'rgba(255,255,255,0.85)');
      line(ctx, [22, -1, 30, 2, 38, -2, 48, 2], 2.2, 'rgba(255,255,255,0.85)');
      const tower = () => poly(ctx, [-25, -16, -16, -162, 16, -162, 25, -16]);
      tower();
      fillInk(ctx, '#f7f3ec');
      ctx.save();
      tower();
      ctx.clip();
      const n = p.v.bands;
      const step = 146 / n;
      ctx.fillStyle = p.c;
      for (let i = 0; i < n; i += 1) {
        const top = -16 - step * (i + 0.5) - 9;
        ctx.fillRect(-30, top, 60, 18);
      }
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      ctx.fillRect(6, -170, 30, 160);
      ctx.restore();
      tower();
      strokeInk(ctx);
      rect(ctx, -7, -36, 14, 20, 6);
      fillInk(ctx, '#4b3a3a', 1.5);
      if (p.v.window) {
        rect(ctx, -4, -128, 8, 12, 3);
        fillInk(ctx, '#4b6a8a', 1.4);
      }
      rect(ctx, -24, -170, 48, 8, 2);
      fillInk(ctx, '#3d4656');
      rect(ctx, -14, -192, 28, 22, 2);
      fillInk(ctx, p.v.lit ? '#ffe680' : '#a8c8e0');
      line(ctx, [0, -192, 0, -170], 1.2);
      ctx.beginPath();
      ctx.arc(0, -192, 18, Math.PI, 0);
      ctx.closePath();
      fillInk(ctx, p.c);
      circle(ctx, 0, -212, 3.5);
      fillInk(ctx, '#3d4656', 1.2);
    },
  },

  stall: {
    size: [164, 168],
    colorable: true,
    details: [
      { key: 'goods', values: ['fruit', 'fish', 'cups'], subtle: 2, at: [0, -64, 34] },
      { key: 'stripes', values: [5, 6], subtle: 3, at: [0, -128, 46] },
      { key: 'bell', values: [true, false], subtle: 3, at: [-56, -100, 12] },
    ],
    draw(ctx, p) {
      rect(ctx, -72, -140, 8, 140);
      fillInk(ctx, '#6d4a35');
      rect(ctx, 64, -140, 8, 140);
      fillInk(ctx, '#6d4a35');
      rect(ctx, -66, -100, 132, 44);
      ctx.fillStyle = 'rgba(30,15,40,0.35)';
      ctx.fill();
      if (p.v.goods === 'fruit') {
        const cols = ['#f28c28', '#e94b3c', '#f5c542'];
        for (let r = 0; r < 2; r += 1) {
          for (let i = 0; i < 6 - r; i += 1) {
            circle(ctx, -50 + i * 20 + r * 10, -64 - r * 12, 8);
            fillInk(ctx, cols[(i + r) % 3], 1.4);
          }
        }
      } else if (p.v.goods === 'fish') {
        for (let i = 0; i < 4; i += 1) drawIcon(ctx, 'fish', -42 + i * 28, -66, 13, i % 2 ? '#8fb8d8' : '#b7cfe0');
      } else {
        for (let i = 0; i < 4; i += 1) drawIcon(ctx, 'cup', -44 + i * 29, -68, 10, ['#f2efe6', '#e0795e', '#7fb7a4', '#f2efe6'][i]);
      }
      rect(ctx, -76, -56, 152, 56, 3);
      fillInk(ctx, p.c2);
      line(ctx, [-76, -38, 76, -38], 1.2, alpha(pen.ink, 0.45));
      line(ctx, [-76, -20, 76, -20], 1.2, alpha(pen.ink, 0.45));
      const n = p.v.stripes;
      const w = 172 / n;
      for (let i = 0; i < n; i += 1) {
        const x = -86 + i * w;
        ctx.beginPath();
        ctx.moveTo(x, -150);
        ctx.lineTo(x + w, -150);
        ctx.lineTo(x + w, -122);
        ctx.arc(x + w / 2, -122, w / 2, 0, Math.PI);
        ctx.closePath();
        fillInk(ctx, i % 2 === 0 ? p.c : '#fbf4e4', 1.6);
      }
      rect(ctx, -90, -158, 180, 10, 3);
      fillInk(ctx, shade(p.c, -0.25));
      if (p.v.bell) {
        line(ctx, [-56, -114, -56, -106], 1.2);
        ctx.beginPath();
        ctx.moveTo(-63, -94);
        ctx.quadraticCurveTo(-63, -106, -56, -106);
        ctx.quadraticCurveTo(-49, -106, -49, -94);
        ctx.closePath();
        fillInk(ctx, '#f2c14e', 1.4);
      }
    },
  },

  tent: {
    size: [160, 116],
    colorable: true,
    flips: true,
    details: [
      { key: 'flag', values: [true, false], subtle: 2, at: [10, -112, 16] },
      { key: 'stripe', values: [true, false], subtle: 2, at: [-20, -28, 22] },
      { key: 'open', values: [true, false], subtle: 2, at: [0, -28, 22] },
    ],
    draw(ctx, p) {
      line(ctx, [-74, 0, -90, 4], 1.2);
      line(ctx, [74, 0, 90, 4], 1.2);
      line(ctx, [0, -100, 0, -114], 2);
      if (p.v.flag) {
        poly(ctx, [0, -114, 18, -109, 0, -104]);
        fillInk(ctx, p.c2, 1.4);
      }
      poly(ctx, [-76, 0, 0, -100, 76, 0]);
      fillInk(ctx, p.c);
      poly(ctx, [0, -100, 76, 0, 0, 0]);
      ctx.fillStyle = 'rgba(0,0,0,0.14)';
      ctx.fill();
      if (p.v.stripe) {
        ctx.save();
        poly(ctx, [-76, 0, 0, -100, 76, 0]);
        ctx.clip();
        ctx.fillStyle = p.c2;
        ctx.fillRect(-80, -30, 160, 9);
        ctx.restore();
      }
      poly(ctx, [-76, 0, 0, -100, 76, 0]);
      strokeInk(ctx);
      if (p.v.open) {
        poly(ctx, [-20, 0, 0, -58, 20, 0]);
        fillInk(ctx, '#2a2238', 1.6);
        poly(ctx, [-20, 0, 0, -58, -30, 0]);
        fillInk(ctx, shade(p.c, 0.15), 1.6);
      } else {
        line(ctx, [0, -58, 0, 0], 1.6);
        circle(ctx, 0, -30, 2);
        ctx.fillStyle = pen.ink;
        ctx.fill();
      }
    },
  },

  lampPost: {
    size: [40, 162],
    colorable: false,
    flips: true,
    details: [
      { key: 'lit', values: [true, false], subtle: 2, at: [0, -146, 14] },
      { key: 'banner', values: [true, false], subtle: 2, at: [12, -112, 16] },
    ],
    draw(ctx, p) {
      if (p.v.lit) glow(ctx, 0, -146, 52, '#ffe28a', 0.55);
      rect(ctx, -9, -10, 18, 10, 2);
      fillInk(ctx, '#2f3b4a');
      rect(ctx, -3, -136, 6, 128);
      fillInk(ctx, '#3a4859');
      if (p.v.banner) {
        line(ctx, [3, -126, 22, -126], 2);
        poly(ctx, [6, -124, 22, -124, 22, -100, 14, -106, 6, -100]);
        fillInk(ctx, p.c2, 1.4);
      }
      poly(ctx, [-10, -136, 10, -136, 7, -156, -7, -156]);
      fillInk(ctx, p.v.lit ? '#fff0a8' : '#c9d4de', 1.6);
      poly(ctx, [-12, -156, 12, -156, 0, -164]);
      fillInk(ctx, '#2f3b4a', 1.6);
    },
  },

  sign: {
    size: [76, 104],
    colorable: true,
    flips: true,
    details: [{ key: 'icon', values: ['fish', 'cup', 'star', 'heart', 'moon'], subtle: 2, at: [0, -78, 22] }],
    draw(ctx, p) {
      rect(ctx, -4, -60, 8, 60);
      fillInk(ctx, '#6d4a35');
      rect(ctx, -34, -100, 68, 46, 8);
      fillInk(ctx, p.c);
      rect(ctx, -28, -94, 56, 34, 6);
      strokeInk(ctx, 1.2, alpha('#ffffff', 0.6));
      drawIcon(ctx, p.v.icon, 0, -77, 13, '#fbf4e4');
    },
  },

  shelf: {
    size: [200, 16],
    fixed: true,
    draw(ctx, p) {
      poly(ctx, [-80, -4, -80, 14, -68, -4]);
      fillInk(ctx, shade(p.c, -0.2), 1.4);
      poly(ctx, [80, -4, 80, 14, 68, -4]);
      fillInk(ctx, shade(p.c, -0.2), 1.4);
      rect(ctx, -100, -10, 200, 10, 2);
      fillInk(ctx, p.c);
      sheen(ctx, -40, -7, 40, 2, 0.25);
    },
  },

  pendant: {
    size: [60, 52],
    colorable: true,
    details: [{ key: 'lit', values: [true, false], subtle: 2, at: [0, -8, 14] }],
    draw(ctx, p) {
      line(ctx, [0, -40, 0, -40 - p.v.cord], 1.6);
      if (p.v.lit) glow(ctx, 0, -4, 70, '#ffe7a0', 0.5);
      circle(ctx, 0, -10, 8);
      fillInk(ctx, p.v.lit ? '#fff2b8' : '#d8d2c8', 1.4);
      ctx.beginPath();
      ctx.moveTo(-28, -14);
      ctx.quadraticCurveTo(-24, -40, 0, -42);
      ctx.quadraticCurveTo(24, -40, 28, -14);
      ctx.closePath();
      fillInk(ctx, p.c);
      sheen(ctx, -10, -32, 8, 4, 0.35);
    },
  },
};
