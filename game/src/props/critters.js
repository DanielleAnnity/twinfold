// Animals that live in the scenes: a cat, a fox, an owl, fish and a duck. Their detail switches
// are the small, fair kind of difference: a tail tucked, a collar, an eye closed.
import { circle, fillInk, line, oval, pen, poly, shade, sheen, strokeInk } from '../art/pen.js';

function eye(ctx, x, y, open, r = 2.4) {
  if (open) {
    circle(ctx, x, y, r);
    ctx.fillStyle = pen.ink;
    ctx.fill();
    circle(ctx, x - r * 0.35, y - r * 0.35, r * 0.35);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(x, y - 1, r * 1.2, 0.2, Math.PI - 0.2);
    strokeInk(ctx, 1.4);
  }
}

export const CRITTER_PROPS = {
  cat: {
    size: [60, 64],
    colorable: true,
    flips: true,
    details: [
      { key: 'tail', values: ['up', 'wrap'], subtle: 2, at: [-22, -30, 18] },
      { key: 'patch', values: [true, false], subtle: 3, at: [10, -50, 9] },
      { key: 'awake', values: [true, false], subtle: 3, at: [5, -50, 12] },
      { key: 'collar', values: [true, false], subtle: 2, at: [4, -36, 11] },
    ],
    draw(ctx, p) {
      const body = p.c;
      if (p.v.tail === 'up') {
        ctx.beginPath();
        ctx.moveTo(-14, -8);
        ctx.bezierCurveTo(-40, -10, -34, -44, -24, -52);
        strokeInk(ctx, 9);
        ctx.beginPath();
        ctx.moveTo(-14, -8);
        ctx.bezierCurveTo(-40, -10, -34, -44, -24, -52);
        strokeInk(ctx, 5.5, body);
      }
      oval(ctx, 0, -22, 19, 22);
      fillInk(ctx, body);
      oval(ctx, 4, -14, 9, 12);
      ctx.fillStyle = shade(body, 0.35);
      ctx.fill();
      if (p.v.tail === 'wrap') {
        ctx.beginPath();
        ctx.moveTo(-16, -6);
        ctx.bezierCurveTo(-10, 4, 16, 2, 22, -6);
        strokeInk(ctx, 9);
        ctx.beginPath();
        ctx.moveTo(-16, -6);
        ctx.bezierCurveTo(-10, 4, 16, 2, 22, -6);
        strokeInk(ctx, 5.5, body);
      }
      poly(ctx, [-8, -56, -10, -72, 2, -62]);
      fillInk(ctx, body);
      poly(ctx, [10, -62, 20, -72, 18, -55]);
      fillInk(ctx, body);
      circle(ctx, 5, -50, 15);
      fillInk(ctx, body);
      if (p.v.patch) {
        oval(ctx, 10, -52, 6, 5);
        ctx.fillStyle = shade(body, -0.45);
        ctx.fill();
      }
      eye(ctx, 0, -51, p.v.awake);
      eye(ctx, 10, -51, p.v.awake);
      poly(ctx, [3.5, -45, 6.5, -45, 5, -43]);
      ctx.fillStyle = '#e46f86';
      ctx.fill();
      line(ctx, [14, -45, 24, -47], 0.9);
      line(ctx, [14, -43, 24, -42], 0.9);
      if (p.v.collar) {
        ctx.beginPath();
        ctx.ellipse(5, -37, 11, 3, 0, 0, Math.PI);
        strokeInk(ctx, 3.5, '#d8384f');
        circle(ctx, 5, -33, 2.6);
        fillInk(ctx, '#f6c843', 1);
      }
    },
  },

  fox: {
    size: [88, 66],
    colorable: false,
    flips: true,
    details: [
      { key: 'tip', values: [true, false], subtle: 2, at: [-34, -18, 13] },
      { key: 'scarf', values: [true, false], subtle: 2, at: [14, -40, 13] },
      { key: 'awake', values: [true, false], subtle: 3, at: [22, -54, 10] },
    ],
    draw(ctx, p) {
      const fur = '#e8823a';
      ctx.beginPath();
      ctx.moveTo(-6, -8);
      ctx.bezierCurveTo(-40, -2, -50, -26, -32, -30);
      ctx.bezierCurveTo(-26, -18, -16, -18, -4, -20);
      ctx.closePath();
      fillInk(ctx, fur);
      if (p.v.tip) {
        ctx.beginPath();
        ctx.moveTo(-32, -30);
        ctx.bezierCurveTo(-44, -26, -42, -12, -30, -10);
        ctx.quadraticCurveTo(-32, -20, -26, -26);
        ctx.closePath();
        fillInk(ctx, '#fbf4e4', 1.4);
      }
      oval(ctx, 4, -22, 18, 22);
      fillInk(ctx, fur);
      oval(ctx, 12, -20, 8, 14);
      ctx.fillStyle = '#fbf4e4';
      ctx.fill();
      poly(ctx, [10, -58, 12, -74, 22, -62]);
      fillInk(ctx, fur);
      poly(ctx, [24, -62, 32, -74, 32, -58]);
      fillInk(ctx, fur);
      poly(ctx, [12, -70, 12, -74, 15, -69]);
      ctx.fillStyle = pen.ink;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(8, -52);
      ctx.quadraticCurveTo(12, -66, 26, -62);
      ctx.quadraticCurveTo(34, -58, 44, -48);
      ctx.quadraticCurveTo(30, -40, 14, -42);
      ctx.closePath();
      fillInk(ctx, fur);
      ctx.beginPath();
      ctx.moveTo(26, -46);
      ctx.quadraticCurveTo(36, -44, 44, -48);
      ctx.quadraticCurveTo(34, -40, 22, -42);
      ctx.closePath();
      ctx.fillStyle = '#fbf4e4';
      ctx.fill();
      circle(ctx, 44, -48, 2.4);
      ctx.fillStyle = pen.ink;
      ctx.fill();
      eye(ctx, 24, -54, p.v.awake, 2.2);
      if (p.v.scarf) {
        ctx.beginPath();
        ctx.ellipse(12, -40, 13, 4, 0.1, 0, Math.PI * 2);
        fillInk(ctx, '#3e8fb0', 1.5);
        poly(ctx, [4, -40, 0, -24, 8, -26, 10, -38]);
        fillInk(ctx, '#3e8fb0', 1.5);
      }
    },
  },

  owl: {
    size: [48, 62],
    colorable: true,
    details: [
      { key: 'awake', values: [true, false], subtle: 2, at: [0, -40, 16] },
      { key: 'tufts', values: [true, false], subtle: 3, at: [0, -58, 14] },
    ],
    draw(ctx, p) {
      if (p.v.tufts) {
        poly(ctx, [-16, -48, -18, -62, -8, -52]);
        fillInk(ctx, p.c);
        poly(ctx, [16, -48, 18, -62, 8, -52]);
        fillInk(ctx, p.c);
      }
      oval(ctx, 0, -28, 20, 28);
      fillInk(ctx, p.c);
      oval(ctx, 0, -18, 12, 15);
      ctx.fillStyle = shade(p.c, 0.4);
      ctx.fill();
      for (const [vx, vy] of [[-5, -22], [5, -22], [0, -14], [-5, -8], [5, -8]]) {
        line(ctx, [vx - 2, vy - 2, vx, vy, vx + 2, vy - 2], 1, shade(p.c, -0.3));
      }
      for (const ex of [-8, 8]) {
        circle(ctx, ex, -40, 7.5);
        fillInk(ctx, p.v.awake ? '#ffd84a' : shade(p.c, 0.2), 1.4);
        if (p.v.awake) {
          circle(ctx, ex, -40, 3.4);
          ctx.fillStyle = pen.ink;
          ctx.fill();
        } else {
          line(ctx, [ex - 5, -40, ex + 5, -40], 1.4);
        }
      }
      poly(ctx, [-3, -34, 3, -34, 0, -29]);
      fillInk(ctx, '#f2a03d', 1);
      for (const fx of [-6, 6]) line(ctx, [fx - 3, 0, fx, -3, fx + 3, 0], 1.6, '#f2a03d');
    },
  },

  fish: {
    size: [56, 30],
    colorable: true,
    flips: true,
    details: [
      { key: 'stripes', values: [0, 1, 2], subtle: 3, at: [2, -15, 14] },
      { key: 'fin', values: [true, false], subtle: 3, at: [0, -26, 10] },
    ],
    draw(ctx, p) {
      poly(ctx, [-18, -15, -28, -26, -28, -4]);
      fillInk(ctx, shade(p.c, -0.15));
      if (p.v.fin) {
        poly(ctx, [-6, -22, 4, -30, 8, -21]);
        fillInk(ctx, shade(p.c, -0.15), 1.4);
      }
      oval(ctx, 2, -15, 22, 11);
      fillInk(ctx, p.c);
      ctx.save();
      oval(ctx, 2, -15, 22, 11);
      ctx.clip();
      ctx.fillStyle = p.c2;
      for (let i = 0; i < p.v.stripes; i += 1) ctx.fillRect(-6 + i * 10, -28, 5, 30);
      ctx.restore();
      oval(ctx, 2, -15, 22, 11);
      strokeInk(ctx);
      sheen(ctx, 4, -21, 9, 3, 0.35);
      circle(ctx, 14, -17, 3);
      fillInk(ctx, '#ffffff', 1);
      circle(ctx, 14.8, -17, 1.4);
      ctx.fillStyle = pen.ink;
      ctx.fill();
    },
  },

  duck: {
    size: [52, 42],
    colorable: false,
    flips: true,
    details: [
      { key: 'bow', values: [true, false], subtle: 3, at: [10, -34, 9] },
      { key: 'duckling', values: [true, false], subtle: 2, at: [-30, -8, 12] },
    ],
    draw(ctx, p) {
      if (p.v.duckling) {
        oval(ctx, -30, -6, 8, 5);
        fillInk(ctx, '#ffe066', 1.4);
        circle(ctx, -26, -12, 4.5);
        fillInk(ctx, '#ffe066', 1.4);
        poly(ctx, [-22, -12, -18, -11, -22, -10]);
        fillInk(ctx, '#f2a03d', 0.8);
      }
      ctx.beginPath();
      ctx.moveTo(-22, -12);
      ctx.quadraticCurveTo(-24, 0, 0, 0);
      ctx.quadraticCurveTo(22, 0, 18, -14);
      ctx.quadraticCurveTo(0, -18, -22, -12);
      ctx.closePath();
      fillInk(ctx, '#fbfbf6');
      ctx.beginPath();
      ctx.moveTo(-10, -10);
      ctx.quadraticCurveTo(-2, -16, 8, -9);
      strokeInk(ctx, 1.4);
      circle(ctx, 12, -26, 9);
      fillInk(ctx, '#fbfbf6');
      poly(ctx, [19, -27, 28, -25, 19, -22]);
      fillInk(ctx, '#f2a03d', 1.3);
      circle(ctx, 14, -28, 1.6);
      ctx.fillStyle = pen.ink;
      ctx.fill();
      if (p.v.bow) {
        poly(ctx, [10, -35, 4, -39, 4, -31]);
        fillInk(ctx, '#e0466a', 1.1);
        poly(ctx, [10, -35, 16, -39, 16, -31]);
        fillInk(ctx, '#e0466a', 1.1);
      }
    },
  },
};
