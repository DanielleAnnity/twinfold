// Growing and natural props: pines, fruit trees, bushes, flowers, mushrooms, rocks, stumps and
// grass. A detail with an apply() function makes a counted change (one fruit more or fewer) and
// says where that one change shows.
import { alpha, circle, fillInk, line, oval, pen, poly, rect, shade, sheen, strokeInk } from '../art/pen.js';
import { blobUnion } from './sky.js';

const FRUIT_SPOTS = [[-30, -96], [22, -118], [34, -84], [-8, -128], [-40, -122], [4, -92], [-18, -108]];
const SPOT_SPOTS = [[-10, -30, 4], [8, -34, 3.2], [-2, -40, 3], [14, -26, 2.6], [-16, -24, 2.4]];

/** A ±1 change of a count held in v[key], kept within [min, max], shown at spots[index]. */
function countDetail(key, min, max, spots, subtle, radius) {
  return {
    key,
    subtle,
    apply(v, rng) {
      const n = v[key];
      const up = n >= max ? false : n <= min ? true : rng.chance(0.5);
      const next = up ? n + 1 : n - 1;
      const changed = spots[up ? n : n - 1];
      return { v: { ...v, [key]: next }, at: [changed[0], changed[1], radius] };
    },
  };
}

export const NATURE_PROPS = {
  pine: {
    size: [80, 152],
    colorable: true,
    details: [
      { key: 'tiers', values: [3, 4], subtle: 2, at: [0, -92, 34] },
      { key: 'cones', values: [true, false], subtle: 3, at: [16, -46, 12] },
    ],
    draw(ctx, p) {
      rect(ctx, -6, -22, 12, 22, 2);
      fillInk(ctx, '#6b4630');
      const n = p.v.tiers;
      const span = 132 / n;
      for (let i = 0; i < n; i += 1) {
        const base = -16 - i * span;
        const half = 38 - i * (22 / n);
        const top = base - span * 1.6;
        poly(ctx, [-half, base, 0, top, half, base]);
        fillInk(ctx, p.c);
        poly(ctx, [0, top, half, base, 0, base]);
        ctx.fillStyle = 'rgba(0,0,0,0.13)';
        ctx.fill();
      }
      if (p.v.cones) {
        for (const [cx, cy] of [[14, -44], [20, -50]]) {
          oval(ctx, cx, cy, 3, 4.5);
          fillInk(ctx, '#8a5a32', 1.2);
        }
      }
    },
  },

  fruitTree: {
    size: [120, 162],
    colorable: false,
    flips: true,
    details: [
      countDetail('fruits', 3, 7, FRUIT_SPOTS, 3, 14),
      { key: 'nest', values: [true, false], subtle: 3, at: [30, -60, 14] },
    ],
    draw(ctx, p) {
      poly(ctx, [-9, 0, -6, -70, 6, -70, 10, 0]);
      fillInk(ctx, '#7a4f33');
      line(ctx, [2, -56, 26, -70], 4, pen.ink);
      line(ctx, [2, -56, 26, -70], 2, '#7a4f33');
      if (p.v.nest) {
        oval(ctx, 30, -64, 10, 5);
        fillInk(ctx, '#a0703f', 1.4);
        for (const ex of [26, 31]) {
          circle(ctx, ex, -68, 2.6);
          fillInk(ctx, '#bfe1f0', 1);
        }
      }
      blobUnion(ctx, [[-34, -104, 30], [0, -126, 36], [32, -102, 30], [-8, -94, 30], [16, -84, 22], [-30, -128, 20]], p.c);
      sheen(ctx, -16, -136, 18, 8, 0.18);
      for (let i = 0; i < p.v.fruits; i += 1) {
        const [fx, fy] = FRUIT_SPOTS[i];
        circle(ctx, fx, fy, 6);
        fillInk(ctx, p.c2, 1.3);
        circle(ctx, fx - 2, fy - 2, 1.6);
        ctx.fillStyle = 'rgba(255,255,255,0.7)';
        ctx.fill();
      }
    },
  },

  bush: {
    size: [88, 50],
    colorable: true,
    details: [{ key: 'berries', values: [true, false], subtle: 2, at: [0, -26, 28] }],
    draw(ctx, p) {
      blobUnion(ctx, [[-26, -18, 20], [0, -30, 24], [26, -18, 20], [0, -12, 40, 12]], p.c);
      sheen(ctx, -8, -40, 12, 5, 0.2);
      if (p.v.berries) {
        for (const [bx, by] of [[-24, -22], [-8, -36], [12, -26], [28, -18], [2, -16]]) {
          circle(ctx, bx, by, 3.4);
          fillInk(ctx, '#d6334f', 1);
        }
      }
    },
  },

  flower: {
    size: [26, 52],
    colorable: true,
    details: [{ key: 'petals', values: [5, 6], subtle: 3, at: [0, -42, 12] }],
    draw(ctx, p) {
      line(ctx, [0, 0, 0, -38], 2, '#3f7d3c');
      oval(ctx, 6, -16, 7, 3, -0.5);
      fillInk(ctx, '#57a04d', 1.2);
      const n = p.v.petals;
      for (let i = 0; i < n; i += 1) {
        const a = (i / n) * Math.PI * 2;
        oval(ctx, Math.cos(a) * 7, -42 + Math.sin(a) * 7, 5.5, 4, a);
        fillInk(ctx, p.c, 1.2);
      }
      circle(ctx, 0, -42, 4);
      fillInk(ctx, '#ffd23f', 1.2);
    },
  },

  mushroom: {
    size: [46, 48],
    colorable: true,
    flips: true,
    details: [countDetail('spots', 1, 5, SPOT_SPOTS, 3, 10)],
    draw(ctx, p) {
      rect(ctx, -7, -24, 14, 24, 5);
      fillInk(ctx, '#f3e6cf');
      ctx.beginPath();
      ctx.moveTo(-22, -20);
      ctx.bezierCurveTo(-22, -48, 22, -48, 22, -20);
      ctx.closePath();
      fillInk(ctx, p.c);
      for (let i = 0; i < p.v.spots; i += 1) {
        const [sx, sy, sr] = SPOT_SPOTS[i];
        circle(ctx, sx, sy, sr);
        ctx.fillStyle = '#fff7ea';
        ctx.fill();
      }
    },
  },

  rock: {
    size: [78, 44],
    colorable: false,
    flips: true,
    details: [{ key: 'moss', values: [true, false], subtle: 3, at: [-10, -34, 18] }],
    draw(ctx, p) {
      poly(ctx, [-38, 0, -32, -24, -12, -40, 14, -38, 34, -22, 38, 0]);
      fillInk(ctx, p.c);
      poly(ctx, [14, -38, 34, -22, 38, 0, 10, 0]);
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      ctx.fill();
      line(ctx, [4, -30, 10, -18, 6, -10], 1.2, alpha(pen.ink, 0.6));
      if (p.v.moss) {
        ctx.beginPath();
        ctx.moveTo(-30, -26);
        ctx.quadraticCurveTo(-20, -44, 0, -40);
        ctx.quadraticCurveTo(8, -32, -4, -30);
        ctx.quadraticCurveTo(-18, -24, -30, -26);
        ctx.closePath();
        fillInk(ctx, '#7cbf5a', 1.2);
      }
    },
  },

  stump: {
    size: [64, 40],
    colorable: false,
    flips: true,
    details: [{ key: 'axe', values: [true, false], subtle: 2, at: [12, -40, 16] }],
    draw(ctx, p) {
      rect(ctx, -24, -28, 48, 28, 4);
      fillInk(ctx, '#7a5236');
      line(ctx, [-12, -24, -14, -4], 1.2, alpha(pen.ink, 0.5));
      line(ctx, [10, -22, 12, -6], 1.2, alpha(pen.ink, 0.5));
      oval(ctx, 0, -28, 24, 7);
      fillInk(ctx, '#d9b07a');
      oval(ctx, 0, -28, 12, 3.5);
      strokeInk(ctx, 1, alpha(pen.ink, 0.5));
      if (p.v.axe) {
        line(ctx, [4, -30, 22, -52], 3.5);
        line(ctx, [4, -30, 22, -52], 2, '#a06b3c');
        poly(ctx, [16, -48, 26, -60, 30, -50, 22, -44]);
        fillInk(ctx, '#b8c2cc', 1.3);
      }
    },
  },

  grass: {
    size: [40, 30],
    colorable: false,
    flips: true,
    details: [],
    draw(ctx, p) {
      ctx.fillStyle = p.c;
      for (const [x, h, lean] of [[-14, 18, -6], [-6, 28, -2], [2, 24, 4], [10, 30, 6], [16, 16, 10]]) {
        ctx.beginPath();
        ctx.moveTo(x - 3, 0);
        ctx.quadraticCurveTo(x, -h * 0.6, x + lean, -h);
        ctx.quadraticCurveTo(x + 1, -h * 0.5, x + 3, 0);
        ctx.closePath();
        fillInk(ctx, shade(p.c, (x % 3) * 0.05), 1);
      }
    },
  },
};
