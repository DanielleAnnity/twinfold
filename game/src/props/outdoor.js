// Outdoor things: boats and buoys (each sitting in its own ripples and reflection), crates and barrels, paper lanterns, flag bunting, a lantern
// string, balloons, a campfire and a backpack. Strings of many small parts (flags, lanterns,
// balloons) change one part at a time, so their differences point at a single spot.
import { alpha, circle, fillInk, glow, line, oval, pen, poly, rect, shade, sheen, strokeInk } from '../art/pen.js';
import { drawIcon } from './buildings.js';

export const PARTY_COLOURS = ['#e0466a', '#f2c14e', '#4fa3d1', '#6cc070', '#a77bd6', '#f08a3c'];

/** Change the colour of one of the parts listed in v[key]; `spot(i, v)` says where part i shows. */
function partColourDetail(key, spot, subtle, radius) {
  return {
    key,
    subtle,
    apply(v, rng) {
      const cols = v[key].slice();
      const i = rng.int(0, cols.length - 1);
      const choices = PARTY_COLOURS.filter((c) => c !== cols[i]);
      cols[i] = rng.pick(choices);
      const [x, y] = spot(i, v);
      return { v: { ...v, [key]: cols }, at: [x, y, radius] };
    },
  };
}

function sagY(x, half, sag) {
  const t = x / half;
  return sag * (1 - t * t);
}

function paperLantern(ctx, x, y, r, colour, lit) {
  if (lit) glow(ctx, x, y, r * 2.6, colour, 0.45);
  oval(ctx, x, y, r, r * 1.15);
  fillInk(ctx, colour, 1.4);
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.45, r * 1.12, 0, 0, Math.PI * 2);
  strokeInk(ctx, 1, alpha(pen.ink, 0.45));
  rect(ctx, x - r * 0.5, y - r * 1.3, r, r * 0.3, 1);
  fillInk(ctx, '#3b2a2a', 1);
  rect(ctx, x - r * 0.5, y + r * 1.0, r, r * 0.3, 1);
  fillInk(ctx, '#3b2a2a', 1);
}

/** The water a float sits in: its colour mirrored faintly under it and a few ripples at the waterline. */
function waterline(ctx, halfW, colour) {
  oval(ctx, 0, 7, halfW * 0.85, 7);
  ctx.fillStyle = alpha(colour, 0.3);
  ctx.fill();
  const ripples = [[-1.1, -0.55, 3], [0.5, 1.12, 6], [-0.35, 0.3, 12]];
  for (const [a, b, y] of ripples) line(ctx, [halfW * a, y, halfW * b, y], 2.2, 'rgba(255,255,255,0.6)');
}

export const OUTDOOR_PROPS = {
  sailboat: {
    size: [160, 160],
    colorable: true,
    flips: true,
    details: [
      { key: 'flag', values: [true, false], subtle: 2, at: [8, -154, 13] },
      { key: 'stripes', values: [0, 1, 2], subtle: 2, at: [26, -84, 28] },
      { key: 'ports', values: [2, 3], subtle: 3, at: [-6, -16, 22] },
    ],
    draw(ctx, p) {
      waterline(ctx, 64, p.c);
      // Rigging from the masthead to bow and stern, behind the sails.
      line(ctx, [0, -150, -66, -32], 1.2, alpha(pen.ink, 0.55));
      line(ctx, [0, -150, 68, -32], 1.2, alpha(pen.ink, 0.55));
      line(ctx, [0, -32, 0, -150], 3);
      if (p.v.flag) {
        poly(ctx, [0, -150, 20, -154, 0, -159]);
        fillInk(ctx, p.c, 1.3);
      }
      poly(ctx, [4, -144, 4, -38, 62, -38]);
      fillInk(ctx, p.c2);
      ctx.save();
      poly(ctx, [4, -144, 4, -38, 62, -38]);
      ctx.clip();
      ctx.fillStyle = p.c;
      for (let i = 0; i < p.v.stripes; i += 1) ctx.fillRect(0, -70 - i * 26, 70, 9);
      // The belly of the sail: shade along the mast, a sheen across the middle.
      ctx.fillStyle = 'rgba(40,30,60,0.1)';
      ctx.fillRect(4, -146, 9, 110);
      line(ctx, [16, -112, 22, -70, 34, -46], 3, 'rgba(255,255,255,0.45)');
      ctx.restore();
      poly(ctx, [4, -144, 4, -38, 62, -38]);
      strokeInk(ctx);
      poly(ctx, [-4, -128, -4, -38, -48, -38]);
      fillInk(ctx, shade(p.c2, -0.08));
      poly(ctx, [-72, -32, 72, -32, 54, 0, -58, 0]);
      fillInk(ctx, p.c);
      poly(ctx, [-62, -7, 58, -7, 54, -1, -58, -1]);
      ctx.fillStyle = 'rgba(20,20,50,0.18)';
      ctx.fill();
      line(ctx, [-68, -24, 68, -24], 2.5, '#fbf4e4');
      const ports = p.v.ports === 3 ? [-30, -6, 18] : [-18, 6];
      for (const px of ports) {
        circle(ctx, px, -13, 4.2);
        fillInk(ctx, '#cfe8f4', 1.3);
      }
    },
  },

  rowboat: {
    size: [100, 36],
    colorable: true,
    // No mirror: the hull reads the same either way round, so a flipped rowboat is no fair change.
    flips: false,
    details: [{ key: 'oars', values: [true, false], subtle: 2, at: [0, -20, 30] }],
    draw(ctx, p) {
      waterline(ctx, 46, p.c);
      if (p.v.oars) {
        line(ctx, [-30, -22, -46, 2], 3.5);
        line(ctx, [-30, -22, -46, 2], 2, '#c8955e');
        line(ctx, [28, -22, 46, 2], 3.5);
        line(ctx, [28, -22, 46, 2], 2, '#c8955e');
      }
      ctx.beginPath();
      ctx.moveTo(-48, -22);
      ctx.lineTo(48, -22);
      ctx.quadraticCurveTo(40, 0, 0, 0);
      ctx.quadraticCurveTo(-40, 0, -48, -22);
      ctx.closePath();
      fillInk(ctx, p.c);
      oval(ctx, 0, -22, 44, 5);
      fillInk(ctx, shade(p.c, -0.35), 1.4);
      line(ctx, [-40, -12, 40, -12], 1.2, alpha('#ffffff', 0.5));
    },
  },

  buoy: {
    size: [34, 56],
    colorable: true,
    details: [{ key: 'light', values: [true, false], subtle: 3, at: [0, -50, 9] }],
    draw(ctx, p) {
      waterline(ctx, 16, p.c);
      if (p.v.light) {
        glow(ctx, 0, -50, 18, '#fff08a', 0.7);
        circle(ctx, 0, -50, 4);
        fillInk(ctx, '#fff08a', 1.2);
      }
      line(ctx, [0, -38, 0, -46], 2);
      poly(ctx, [-16, 0, -10, -38, 10, -38, 16, 0]);
      fillInk(ctx, p.c);
      rect(ctx, -14, -24, 28, 9);
      fillInk(ctx, '#fbf4e4', 1.3);
      sheen(ctx, -5, -30, 3, 6, 0.3);
    },
  },

  crate: {
    size: [60, 54],
    colorable: false,
    flips: true,
    details: [
      { key: 'label', values: ['fish', 'star', 'none'], subtle: 2, at: [0, -26, 16] },
      { key: 'brace', values: [true, false], subtle: 3, at: [0, -26, 26] },
    ],
    draw(ctx, p) {
      rect(ctx, -28, -52, 56, 52, 2);
      fillInk(ctx, p.c);
      line(ctx, [-28, -35, 28, -35], 1.2, alpha(pen.ink, 0.45));
      line(ctx, [-28, -18, 28, -18], 1.2, alpha(pen.ink, 0.45));
      if (p.v.brace) line(ctx, [-22, -8, 22, -44], 4, shade(p.c, -0.25));
      const frame = shade(p.c, -0.18);
      for (const [x, y, w, h] of [[-28, -52, 56, 7], [-28, -7, 56, 7], [-28, -52, 7, 52], [21, -52, 7, 52]]) {
        rect(ctx, x, y, w, h);
        ctx.fillStyle = frame;
        ctx.fill();
      }
      line(ctx, [-26, -50, 26, -50], 1.6, 'rgba(255,240,210,0.55)');
      for (const [x, y] of [[-24.5, -48.5], [24.5, -48.5], [-24.5, -3.5], [24.5, -3.5]]) {
        circle(ctx, x, y, 1.7);
        ctx.fillStyle = alpha(pen.ink, 0.7);
        ctx.fill();
      }
      rect(ctx, -28, -52, 56, 52, 2);
      strokeInk(ctx);
      if (p.v.label !== 'none') drawIcon(ctx, p.v.label, 0, -27, 11, '#e9d2a8');
    },
  },

  barrel: {
    size: [48, 60],
    colorable: false,
    details: [{ key: 'hoops', values: [2, 3], subtle: 3, at: [0, -30, 20] }],
    draw(ctx, p) {
      ctx.beginPath();
      ctx.moveTo(-18, 0);
      ctx.quadraticCurveTo(-26, -30, -18, -60);
      ctx.lineTo(18, -60);
      ctx.quadraticCurveTo(26, -30, 18, 0);
      ctx.closePath();
      fillInk(ctx, p.c);
      line(ctx, [-6, -58, -7, -2], 1, alpha(pen.ink, 0.35));
      line(ctx, [7, -58, 8, -2], 1, alpha(pen.ink, 0.35));
      const hoops = p.v.hoops === 3 ? [-12, -30, -48] : [-14, -46];
      for (const hy of hoops) line(ctx, [-23, hy, 23, hy], 3, '#3d3a40');
      oval(ctx, 0, -60, 18, 4);
      fillInk(ctx, shade(p.c, 0.15), 1.4);
    },
  },

  lantern: {
    size: [40, 70],
    colorable: true,
    details: [
      { key: 'tassel', values: [true, false], subtle: 3, at: [0, -6, 10] },
      { key: 'mark', values: [true, false], subtle: 2, at: [0, -38, 12] },
    ],
    draw(ctx, p) {
      line(ctx, [0, -64, 0, -64 - p.v.cord], 1.4);
      paperLantern(ctx, 0, -38, 18, p.c, true);
      if (p.v.mark) {
        circle(ctx, 0, -38, 7);
        fillInk(ctx, '#fff4d6', 1.2);
        circle(ctx, 0, -38, 2.5);
        ctx.fillStyle = p.c;
        ctx.fill();
      }
      if (p.v.tassel) {
        line(ctx, [0, -16, 0, -10], 1.4);
        poly(ctx, [-3, -10, 3, -10, 5, 0, -5, 0]);
        fillInk(ctx, '#f2c14e', 1);
      }
    },
  },

  bunting: {
    size: [250, 50],
    colorable: false,
    details: [partColourDetail('cols', (i, v) => {
      const n = v.cols.length;
      const x = -110 + (220 * (i + 0.5)) / n;
      return [x, -44 + sagY(x, 125, 16) + 12];
    }, 2, 16)],
    draw(ctx, p) {
      const n = p.v.cols.length;
      ctx.beginPath();
      for (let x = -125; x <= 125; x += 5) {
        const y = -44 + sagY(x, 125, 16);
        if (x === -125) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      strokeInk(ctx, 1.6);
      for (let i = 0; i < n; i += 1) {
        const x = -110 + (220 * (i + 0.5)) / n;
        const y = -44 + sagY(x, 125, 16);
        poly(ctx, [x - 10, y, x + 10, y, x, y + 22]);
        fillInk(ctx, p.v.cols[i], 1.4);
      }
    },
  },

  lanternString: {
    size: [300, 80],
    colorable: false,
    details: [partColourDetail('cols', (i, v) => {
      const n = v.cols.length;
      const x = -130 + (260 * (i + 0.5)) / n;
      return [x, -70 + sagY(x, 150, 26) + 22];
    }, 2, 16)],
    draw(ctx, p) {
      const n = p.v.cols.length;
      ctx.beginPath();
      for (let x = -150; x <= 150; x += 5) {
        const y = -70 + sagY(x, 150, 26);
        if (x === -150) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      strokeInk(ctx, 1.6);
      for (let i = 0; i < n; i += 1) {
        const x = -130 + (260 * (i + 0.5)) / n;
        const y = -70 + sagY(x, 150, 26);
        line(ctx, [x, y, x, y + 8], 1.2);
        paperLantern(ctx, x, y + 22, 11, p.v.cols[i], true);
      }
    },
  },

  balloons: {
    size: [80, 140],
    colorable: false,
    flips: true,
    details: [partColourDetail('cols', (i) => [[-18, -118], [16, -124], [0, -98], [-26, -92], [24, -96]][i], 2, 16)],
    draw(ctx, p) {
      const spots = [[-18, -118], [16, -124], [0, -98], [-26, -92], [24, -96]];
      for (let i = 0; i < p.v.cols.length; i += 1) {
        const [bx, by] = spots[i];
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(bx * 0.3, by * 0.5, bx, by + 16);
        strokeInk(ctx, 1);
      }
      for (let i = 0; i < p.v.cols.length; i += 1) {
        const [bx, by] = spots[i];
        oval(ctx, bx, by, 13, 16);
        fillInk(ctx, p.v.cols[i], 1.5);
        sheen(ctx, bx - 5, by - 6, 4, 6, 0.4);
        poly(ctx, [bx - 3, by + 18, bx + 3, by + 18, bx, by + 15]);
        fillInk(ctx, p.v.cols[i], 1);
      }
    },
  },

  campfire: {
    size: [76, 72],
    colorable: false,
    details: [
      { key: 'lit', values: [true, false], subtle: 2, at: [0, -32, 22] },
      { key: 'stick', values: [true, false], subtle: 3, at: [30, -40, 13] },
    ],
    draw(ctx, p) {
      if (p.v.lit) glow(ctx, 0, -28, 90, '#ffb347', 0.45);
      for (const [sx, sr] of [[-30, 7], [-17, 8], [0, 8.5], [17, 8], [30, 7]]) {
        oval(ctx, sx, -4, sr, sr * 0.7);
        fillInk(ctx, '#8d8f99', 1.4);
      }
      line(ctx, [-24, -6, 22, -20], 7);
      line(ctx, [-24, -6, 22, -20], 4, '#8a5a36');
      line(ctx, [24, -6, -22, -20], 7);
      line(ctx, [24, -6, -22, -20], 4, '#9b6a42');
      if (p.v.lit) {
        ctx.beginPath();
        ctx.moveTo(-18, -14);
        ctx.quadraticCurveTo(-22, -40, -4, -62);
        ctx.quadraticCurveTo(0, -44, 8, -52);
        ctx.quadraticCurveTo(22, -34, 18, -14);
        ctx.closePath();
        fillInk(ctx, '#f47a2a', 1.6);
        ctx.beginPath();
        ctx.moveTo(-9, -14);
        ctx.quadraticCurveTo(-10, -32, 0, -44);
        ctx.quadraticCurveTo(12, -30, 9, -14);
        ctx.closePath();
        ctx.fillStyle = '#ffd84a';
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(0, -18);
        ctx.bezierCurveTo(-10, -30, 10, -40, 0, -56);
        strokeInk(ctx, 4, 'rgba(200,200,210,0.6)');
      }
      if (p.v.stick) {
        line(ctx, [44, -6, 24, -44], 2.6);
        line(ctx, [44, -6, 24, -44], 1.2, '#b07a4a');
        rect(ctx, 20, -52, 9, 11, 3);
        fillInk(ctx, '#fff8ec', 1.2);
      }
    },
  },

  backpack: {
    size: [50, 64],
    colorable: true,
    flips: true,
    details: [
      { key: 'roll', values: [true, false], subtle: 2, at: [0, -60, 14] },
      { key: 'patch', values: [true, false], subtle: 3, at: [0, -24, 9] },
    ],
    draw(ctx, p) {
      rect(ctx, -20, -54, 40, 54, 10);
      fillInk(ctx, p.c);
      rect(ctx, -20, -54, 40, 22, 10);
      fillInk(ctx, shade(p.c, -0.18));
      rect(ctx, -12, -30, 24, 22, 5);
      fillInk(ctx, shade(p.c, 0.12), 1.5);
      if (p.v.patch) {
        circle(ctx, 0, -20, 5);
        fillInk(ctx, '#f2c14e', 1.1);
      }
      if (p.v.roll) {
        oval(ctx, 0, -58, 20, 6);
        fillInk(ctx, '#6aa4c8', 1.5);
        line(ctx, [-12, -63, -12, -53], 1.4);
        line(ctx, [12, -63, 12, -53], 1.4);
      }
    },
  },
};
