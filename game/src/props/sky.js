// Props that hang in the sky: sun, moon, clouds, gulls, stars and kites. Each entry gives its size
// (local units, origin bottom centre), whether a colour change or a mirror flip may mark a
// difference, its detail switches (what a subtle difference may change, and where that shows) and
// its draw function.
import { circle, fillInk, glow, line, oval, pen, poly, sheen, shade, starPath, strokeInk } from '../art/pen.js';

/** Stroke every shape wide, then fill them all: one inked outline around a union of blobs. */
export function blobUnion(ctx, blobs, fill, lineWidth = pen.line) {
  ctx.lineWidth = lineWidth * 2;
  ctx.strokeStyle = pen.ink;
  for (const [x, y, rx, ry] of blobs) {
    oval(ctx, x, y, rx, ry ?? rx);
    ctx.stroke();
  }
  ctx.fillStyle = fill;
  for (const [x, y, rx, ry] of blobs) {
    oval(ctx, x, y, rx, ry ?? rx);
    ctx.fill();
  }
}

function crescentPath(ctx, cx, cy, r, bite) {
  const d = r * bite;
  const h = Math.sqrt(r * r - (d * d) / 4);
  const a = Math.atan2(h, d / 2);
  ctx.beginPath();
  ctx.arc(cx, cy, r, a, Math.PI * 2 - a, false);
  ctx.arc(cx + d, cy, r, a - Math.PI, Math.PI - a, true);
  ctx.closePath();
}

export const SKY_PROPS = {
  sun: {
    size: [96, 96],
    colorable: false,
    details: [{ key: 'rays', values: [true, false], subtle: 2, at: [0, -48, 46] }],
    draw(ctx, p) {
      const cy = -48;
      glow(ctx, 0, cy, 80, '#fff1a8', 0.7);
      if (p.v.rays) {
        ctx.fillStyle = shade(p.c, 0.25);
        for (let i = 0; i < 12; i += 1) {
          const a = (i / 12) * Math.PI * 2;
          const ca = Math.cos(a);
          const sa = Math.sin(a);
          poly(ctx, [ca * 34 - sa * 6, cy + sa * 34 + ca * 6, ca * 48, cy + sa * 48, ca * 34 + sa * 6, cy + sa * 34 - ca * 6]);
          fillInk(ctx, shade(p.c, 0.25), 1.5);
        }
      }
      circle(ctx, 0, cy, 30);
      fillInk(ctx, p.c);
      sheen(ctx, -11, cy - 11, 11, 7, 0.45);
    },
  },

  moon: {
    size: [80, 80],
    colorable: false,
    details: [
      { key: 'phase', values: ['crescent', 'full'], subtle: 2, at: [0, -40, 40] },
      { key: 'craters', values: [2, 3], subtle: 3, at: [-6, -40, 26] },
    ],
    draw(ctx, p) {
      const cy = -40;
      glow(ctx, 0, cy, 70, '#fff6d0', 0.35);
      if (p.v.phase === 'full') circle(ctx, 0, cy, 30);
      else crescentPath(ctx, 0, cy, 30, 0.85);
      fillInk(ctx, p.c);
      const spots = [[-14, cy - 6, 5], [-8, cy + 12, 4], [-20, cy + 6, 3]];
      ctx.fillStyle = shade(p.c, -0.12);
      for (let i = 0; i < p.v.craters; i += 1) {
        circle(ctx, spots[i][0], spots[i][1], spots[i][2]);
        ctx.fill();
      }
    },
  },

  cloud: {
    size: [130, 60],
    colorable: false,
    details: [{ key: 'puffs', values: [3, 4], subtle: 2, at: [0, -30, 50] }],
    draw(ctx, p) {
      const blobs = p.v.puffs === 4
        ? [[-40, -18, 22], [-14, -32, 26], [16, -30, 24], [42, -18, 20], [0, -12, 56, 12]]
        : [[-34, -18, 22], [-4, -32, 28], [32, -18, 22], [0, -12, 50, 12]];
      blobUnion(ctx, blobs, p.c, 1.5);
      ctx.fillStyle = 'rgba(120,140,180,0.18)';
      oval(ctx, 0, -8, 46, 6);
      ctx.fill();
    },
  },

  gull: {
    size: [48, 26],
    colorable: false,
    flips: true,
    details: [{ key: 'up', values: [true, false], subtle: 2, at: [0, -13, 22] }],
    draw(ctx, p) {
      const wing = p.v.up ? -22 : -4;
      poly(ctx, [-2, -12, -14, wing, -24, wing + 6, -10, -8]);
      fillInk(ctx, '#e9eef5', 1.5);
      oval(ctx, 0, -10, 13, 5.5);
      fillInk(ctx, '#ffffff', 1.5);
      poly(ctx, [2, -12, 14, wing, 24, wing + 6, 10, -8]);
      fillInk(ctx, '#f5f8fb', 1.5);
      circle(ctx, 11, -12, 4.5);
      fillInk(ctx, '#ffffff', 1.5);
      poly(ctx, [15, -13, 21, -11.5, 15, -10]);
      fillInk(ctx, '#f2a03d', 1);
      circle(ctx, 12, -13, 1);
      ctx.fillStyle = pen.ink;
      ctx.fill();
    },
  },

  star: {
    size: [20, 20],
    colorable: false,
    details: [],
    draw(ctx, p) {
      glow(ctx, 0, -10, 18, p.c, 0.5);
      starPath(ctx, 0, -10, 9, 4);
      fillInk(ctx, p.c, 1.2);
    },
  },

  kite: {
    size: [60, 140],
    colorable: true,
    flips: true,
    details: [
      { key: 'bows', values: [2, 3], subtle: 3, at: [10, -40, 30] },
      { key: 'eye', values: [true, false], subtle: 2, at: [0, -110, 14] },
    ],
    draw(ctx, p) {
      ctx.beginPath();
      ctx.moveTo(0, -84);
      ctx.bezierCurveTo(14, -64, -10, -40, 10, -18);
      ctx.bezierCurveTo(18, -8, 8, -2, 12, 0);
      strokeInk(ctx, 1.4);
      const bows = [[6, -64], [8, -42], [12, -18]];
      for (let i = 0; i < p.v.bows; i += 1) {
        const [bx, by] = bows[i];
        poly(ctx, [bx, by, bx - 8, by - 5, bx - 8, by + 5]);
        fillInk(ctx, p.c2, 1.2);
        poly(ctx, [bx, by, bx + 8, by - 5, bx + 8, by + 5]);
        fillInk(ctx, p.c2, 1.2);
      }
      poly(ctx, [0, -140, 24, -108, 0, -84, -24, -108]);
      fillInk(ctx, p.c);
      poly(ctx, [0, -140, 24, -108, 0, -108]);
      ctx.fillStyle = shade(p.c, 0.3);
      ctx.fill();
      poly(ctx, [0, -84, -24, -108, 0, -108]);
      ctx.fillStyle = shade(p.c, -0.15);
      ctx.fill();
      line(ctx, [0, -140, 0, -84], 1.2);
      line(ctx, [-24, -108, 24, -108], 1.2);
      if (p.v.eye) {
        circle(ctx, 0, -110, 6);
        fillInk(ctx, '#ffffff', 1.2);
        circle(ctx, 1, -110, 2.6);
        ctx.fillStyle = pen.ink;
        ctx.fill();
      }
    },
  },
};
