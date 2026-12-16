// Indoor things for the café: jars, books, a wall clock, framed pictures, potted plants, cups, a
// teapot, cakes, chairs, a round table and a chalk menu board.
import { alpha, circle, fillInk, line, oval, pen, poly, rect, shade, sheen, strokeInk } from '../art/pen.js';
import { drawIcon } from './buildings.js';

const BOOK_COLOURS = ['#c0533f', '#3f6fa8', '#e2b23c', '#4f8a52', '#8a5aa8', '#d9776a'];
const BOOK_HEIGHTS = [44, 38, 48, 40, 46];

function drawArt(ctx, art) {
  if (art === 'hills') {
    rect(ctx, -26, -58, 52, 36);
    ctx.fillStyle = '#bfe3f2';
    ctx.fill();
    poly(ctx, [-26, -22, -10, -44, 4, -30, 14, -40, 26, -24, 26, -22]);
    ctx.fillStyle = '#6cb46a';
    ctx.fill();
  } else if (art === 'sun') {
    rect(ctx, -26, -58, 52, 36);
    ctx.fillStyle = '#ffe2b8';
    ctx.fill();
    circle(ctx, 0, -40, 9);
    ctx.fillStyle = '#f28c28';
    ctx.fill();
    ctx.fillStyle = '#e06a4a';
    ctx.fillRect(-26, -30, 52, 8);
  } else if (art === 'boat') {
    rect(ctx, -26, -58, 52, 36);
    ctx.fillStyle = '#cfe9f5';
    ctx.fill();
    ctx.fillStyle = '#4fa3d1';
    ctx.fillRect(-26, -30, 52, 8);
    poly(ctx, [-2, -52, -2, -34, 12, -34]);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    poly(ctx, [-12, -34, 14, -34, 10, -29, -8, -29]);
    ctx.fillStyle = '#c0533f';
    ctx.fill();
  } else {
    rect(ctx, -26, -58, 52, 36);
    ctx.fillStyle = '#f7dde3';
    ctx.fill();
    drawIcon(ctx, 'heart', 0, -40, 11, '#e0466a');
  }
}

export const INDOOR_PROPS = {
  jar: {
    size: [38, 52],
    colorable: true,
    details: [
      { key: 'fill', values: [0.4, 0.85], subtle: 2, at: [0, -22, 16] },
      { key: 'label', values: [true, false], subtle: 3, at: [0, -22, 10] },
    ],
    draw(ctx, p) {
      rect(ctx, -16, -42, 32, 42, 7);
      ctx.fillStyle = 'rgba(220,240,250,0.55)';
      ctx.fill();
      ctx.save();
      rect(ctx, -16, -42, 32, 42, 7);
      ctx.clip();
      const h = 40 * p.v.fill;
      ctx.fillStyle = p.c;
      ctx.fillRect(-16, -h, 32, h);
      ctx.restore();
      rect(ctx, -16, -42, 32, 42, 7);
      strokeInk(ctx);
      sheen(ctx, -9, -30, 3, 9, 0.5);
      if (p.v.label) {
        rect(ctx, -11, -27, 22, 12, 2);
        fillInk(ctx, '#fbf4e4', 1.1);
      }
      rect(ctx, -14, -50, 28, 9, 2);
      fillInk(ctx, p.c2);
    },
  },

  books: {
    size: [70, 50],
    colorable: false,
    details: [{
      key: 'n',
      subtle: 2,
      apply(v, rng) {
        const up = v.n >= 5 ? false : v.n <= 2 ? true : rng.chance(0.5);
        const changed = up ? v.n : v.n - 1;
        return { v: { ...v, n: up ? v.n + 1 : v.n - 1 }, at: [-26 + changed * 13, -22, 12] };
      },
    }],
    draw(ctx, p) {
      for (let i = 0; i < p.v.n; i += 1) {
        const h = BOOK_HEIGHTS[(i + p.v.shift) % BOOK_HEIGHTS.length];
        const x = -32 + i * 13;
        rect(ctx, x, -h, 12, h, 1.5);
        fillInk(ctx, BOOK_COLOURS[(i + p.v.shift) % BOOK_COLOURS.length], 1.4);
        line(ctx, [x + 2, -h + 7, x + 10, -h + 7], 1.2, alpha('#ffffff', 0.6));
      }
    },
  },

  clock: {
    size: [66, 66],
    colorable: true,
    details: [{ key: 'hour', values: [2, 4, 8, 10], subtle: 2, at: [0, -33, 26] }],
    draw(ctx, p) {
      circle(ctx, 0, -33, 30);
      fillInk(ctx, p.c);
      circle(ctx, 0, -33, 24);
      fillInk(ctx, '#fbf6ea', 1.4);
      for (let i = 0; i < 12; i += 1) {
        const a = (i / 12) * Math.PI * 2;
        const r1 = i % 3 === 0 ? 17 : 20;
        line(ctx, [Math.cos(a) * r1, -33 + Math.sin(a) * r1, Math.cos(a) * 22, -33 + Math.sin(a) * 22], i % 3 === 0 ? 2 : 1.1);
      }
      const ha = ((p.v.hour % 12) / 12) * Math.PI * 2 - Math.PI / 2;
      line(ctx, [0, -33, Math.cos(ha) * 12, -33 + Math.sin(ha) * 12], 3);
      line(ctx, [0, -33, 0, -51], 2);
      circle(ctx, 0, -33, 2.5);
      ctx.fillStyle = '#c0533f';
      ctx.fill();
    },
  },

  frame: {
    size: [84, 74],
    colorable: true,
    details: [
      { key: 'art', values: ['hills', 'sun', 'boat', 'heart'], subtle: 2, at: [0, -40, 26] },
      { key: 'tilt', values: [0, 0.1], subtle: 3, at: [0, -40, 34] },
    ],
    draw(ctx, p) {
      ctx.save();
      ctx.translate(0, -40);
      ctx.rotate(p.v.tilt);
      ctx.translate(0, 40);
      line(ctx, [-20, -74, 0, -86, 20, -74], 1.2);
      rect(ctx, -38, -74, 76, 68, 3);
      fillInk(ctx, p.c);
      drawArt(ctx, p.v.art);
      rect(ctx, -26, -58, 52, 36);
      strokeInk(ctx, 1.4);
      ctx.restore();
    },
  },

  plantPot: {
    size: [60, 92],
    colorable: false,
    details: [
      { key: 'leaves', values: [3, 5], subtle: 3, at: [0, -56, 24] },
      { key: 'bloom', values: [true, false], subtle: 2, at: [0, -84, 12] },
    ],
    draw(ctx, p) {
      const n = p.v.leaves;
      for (let i = 0; i < n; i += 1) {
        const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.55;
        ctx.save();
        ctx.translate(0, -30);
        ctx.rotate(a + Math.PI / 2);
        oval(ctx, 0, -24, 9, 22);
        fillInk(ctx, i % 2 ? '#4f9a4c' : '#5fb35a', 1.5);
        line(ctx, [0, -4, 0, -40], 1, alpha(pen.ink, 0.4));
        ctx.restore();
      }
      if (p.v.bloom) {
        for (let i = 0; i < 5; i += 1) {
          const a = (i / 5) * Math.PI * 2;
          circle(ctx, Math.cos(a) * 5, -84 + Math.sin(a) * 5, 4.5);
          fillInk(ctx, p.c2, 1);
        }
        circle(ctx, 0, -84, 3);
        fillInk(ctx, '#ffd23f', 1);
      }
      poly(ctx, [-20, -34, 20, -34, 15, 0, -15, 0]);
      fillInk(ctx, p.c);
      rect(ctx, -23, -38, 46, 9, 2);
      fillInk(ctx, shade(p.c, 0.1));
    },
  },

  cup: {
    size: [40, 38],
    colorable: true,
    flips: true,
    details: [{ key: 'steam', values: [true, false], subtle: 2, at: [-2, -42, 12] }],
    draw(ctx, p) {
      oval(ctx, 0, -2, 19, 4);
      fillInk(ctx, '#fbf6ea', 1.4);
      ctx.beginPath();
      ctx.arc(12, -14, 7, -Math.PI / 2, Math.PI / 2);
      strokeInk(ctx, 5);
      ctx.beginPath();
      ctx.arc(12, -14, 7, -Math.PI / 2, Math.PI / 2);
      strokeInk(ctx, 2.6, p.c);
      rect(ctx, -12, -24, 24, 22, 4);
      fillInk(ctx, p.c);
      sheen(ctx, -6, -16, 2.5, 5, 0.35);
      if (p.v.steam) {
        for (const sx of [-5, 3]) {
          ctx.beginPath();
          ctx.moveTo(sx, -28);
          ctx.bezierCurveTo(sx - 5, -34, sx + 5, -40, sx, -48);
          strokeInk(ctx, 2, 'rgba(255,255,255,0.85)');
        }
      }
    },
  },

  teapot: {
    size: [70, 54],
    colorable: true,
    flips: true,
    details: [{ key: 'dots', values: [true, false], subtle: 3, at: [0, -22, 16] }],
    draw(ctx, p) {
      ctx.beginPath();
      ctx.moveTo(16, -18);
      ctx.quadraticCurveTo(30, -20, 34, -36);
      ctx.lineTo(28, -36);
      ctx.quadraticCurveTo(26, -26, 14, -26);
      ctx.closePath();
      fillInk(ctx, p.c, 1.6);
      ctx.beginPath();
      ctx.arc(-22, -24, 10, Math.PI * 0.5, Math.PI * 1.5);
      strokeInk(ctx, 5.5);
      ctx.beginPath();
      ctx.arc(-22, -24, 10, Math.PI * 0.5, Math.PI * 1.5);
      strokeInk(ctx, 3, p.c);
      oval(ctx, 0, -20, 22, 19);
      fillInk(ctx, p.c);
      if (p.v.dots) {
        ctx.fillStyle = '#fbf6ea';
        for (const [dx, dy] of [[-10, -24], [2, -14], [10, -28], [-4, -32], [12, -14]]) {
          circle(ctx, dx, dy, 2.4);
          ctx.fill();
        }
      }
      oval(ctx, 0, -38, 12, 4);
      fillInk(ctx, shade(p.c, -0.15), 1.4);
      circle(ctx, 0, -44, 3.5);
      fillInk(ctx, shade(p.c, -0.15), 1.4);
      sheen(ctx, -10, -28, 5, 8, 0.35);
    },
  },

  cake: {
    size: [64, 64],
    colorable: true,
    details: [
      { key: 'cherry', values: [true, false], subtle: 2, at: [0, -50, 10] },
      { key: 'candles', values: [1, 2], subtle: 2, at: [12, -52, 13] },
    ],
    draw(ctx, p) {
      oval(ctx, 0, -2, 30, 5);
      fillInk(ctx, '#fbf6ea', 1.4);
      rect(ctx, -24, -38, 48, 34, 4);
      fillInk(ctx, '#f3d9a4');
      rect(ctx, -24, -24, 48, 5);
      ctx.fillStyle = p.c;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-25, -40);
      ctx.lineTo(25, -40);
      ctx.lineTo(25, -32);
      for (let x = 25; x >= -25; x -= 10) ctx.quadraticCurveTo(x - 2.5, -24, x - 5, -32);
      ctx.closePath();
      fillInk(ctx, p.c, 1.6);
      const candles = p.v.candles === 2 ? [-12, 12] : [-12];
      for (const cx of candles) {
        rect(ctx, cx - 2, -54, 4, 14, 1);
        fillInk(ctx, '#7fb7e6', 1.1);
        oval(ctx, cx, -58, 2.4, 4);
        fillInk(ctx, '#ffcf4a', 0.9);
      }
      if (p.v.cherry) {
        circle(ctx, 0, -45, 5);
        fillInk(ctx, '#d8243f', 1.3);
        line(ctx, [0, -50, 4, -56], 1.2);
      }
    },
  },

  chair: {
    size: [64, 100],
    colorable: true,
    flips: true,
    details: [
      { key: 'heart', values: [true, false], subtle: 3, at: [0, -80, 9] },
      { key: 'cushion', values: [true, false], subtle: 2, at: [0, -46, 20] },
    ],
    draw(ctx, p) {
      const wood = p.c;
      rect(ctx, -24, -98, 6, 98, 2);
      fillInk(ctx, shade(wood, -0.1));
      rect(ctx, 18, -98, 6, 98, 2);
      fillInk(ctx, shade(wood, -0.1));
      rect(ctx, -24, -96, 48, 30, 6);
      fillInk(ctx, wood);
      if (p.v.heart) drawIcon(ctx, 'heart', 0, -81, 7, '#3b2a2a');
      rect(ctx, -28, -44, 56, 8, 2);
      fillInk(ctx, wood);
      if (p.v.cushion) {
        rect(ctx, -24, -52, 48, 9, 4);
        fillInk(ctx, p.c2, 1.5);
      }
      rect(ctx, -26, -36, 6, 36, 2);
      fillInk(ctx, shade(wood, -0.2));
      rect(ctx, 20, -36, 6, 36, 2);
      fillInk(ctx, shade(wood, -0.2));
    },
  },

  table: {
    size: [150, 76],
    colorable: true,
    keep: true,
    details: [{ key: 'check', values: [true, false], subtle: 2, at: [-40, -58, 18] }],
    draw(ctx, p) {
      rect(ctx, -6, -60, 12, 56, 2);
      fillInk(ctx, '#5a4034');
      oval(ctx, 0, -3, 30, 5);
      fillInk(ctx, '#5a4034');
      ctx.beginPath();
      ctx.moveTo(-72, -70);
      ctx.lineTo(72, -70);
      ctx.lineTo(66, -44);
      ctx.quadraticCurveTo(0, -36, -66, -44);
      ctx.closePath();
      fillInk(ctx, p.c);
      if (p.v.check) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(-72, -70);
        ctx.lineTo(72, -70);
        ctx.lineTo(66, -44);
        ctx.quadraticCurveTo(0, -36, -66, -44);
        ctx.closePath();
        ctx.clip();
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        for (let x = -72; x < 72; x += 16) ctx.fillRect(x, -72, 8, 40);
        ctx.restore();
      }
      oval(ctx, 0, -70, 72, 8);
      fillInk(ctx, shade(p.c, 0.18));
    },
  },

  menuBoard: {
    size: [84, 124],
    colorable: false,
    flips: true,
    details: [
      { key: 'icon', values: ['cup', 'heart', 'star'], subtle: 2, at: [0, -96, 14] },
      { key: 'lines', values: [2, 3], subtle: 3, at: [0, -64, 22] },
    ],
    draw(ctx, p) {
      line(ctx, [-30, 0, -20, -118], 4, '#6d4a35');
      line(ctx, [30, 0, 20, -118], 4, '#6d4a35');
      rect(ctx, -34, -118, 68, 82, 4);
      fillInk(ctx, '#8a5a3c');
      rect(ctx, -28, -112, 56, 70, 2);
      fillInk(ctx, '#2f4a3e', 1.4);
      drawIcon(ctx, p.v.icon, 0, -96, 9, '#f6f1e4');
      for (let i = 0; i < p.v.lines; i += 1) {
        const y = -78 + i * 11;
        ctx.beginPath();
        ctx.moveTo(-20, y);
        for (let x = -20; x <= 20; x += 5) ctx.lineTo(x, y + (x % 10 === 0 ? -2 : 2));
        strokeInk(ctx, 1.4, 'rgba(246,241,228,0.85)');
      }
    },
  },
};
