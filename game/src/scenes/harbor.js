// Gull Bay: a sunny harbour. Sky with sun, clouds and gulls; a lighthouse on one side and a hill
// of houses on the other; boats, buoys and ducks on the water; crates and a lamp on the pier.
import { alpha, fillInk, line, mix, oval, poly, rect, shade } from '../art/pen.js';
import { paintOrder, place, SCENE_H, SCENE_W, spread } from './compose.js';

const HORIZON = 300;
const PIER_TOP = 494;
const HOUSE_WALLS = ['#f6e7c8', '#f2c6b4', '#cfe3ef', '#f7d6e0', '#e6f0d0'];
const HOUSE_ROOFS = ['#c0533f', '#3f6fa8', '#5a7d4f', '#8a5aa8', '#d98a3c'];

function hillTop(x, cx) {
  const t = (x - cx) / 270;
  return HORIZON + 10 - 62 * Math.max(0, 1 - t * t);
}

export const harbor = {
  id: 'harbor',
  name: 'Gull Bay',
  ink: '#273449',
  colours: ['#e05a47', '#3f7fbf', '#f2b84b', '#5aa36b', '#8a6fc0', '#f08fa8', '#2f9e9e'],

  compose(rng, tier) {
    const lightLeft = rng.chance(0.5);
    const side = (x) => (lightLeft ? x : SCENE_W - x);
    const hillX = side(470);
    const pal = this.colours;
    const props = [];

    const sunX = side(rng.range(380, 520));
    props.push(place(rng, 'sun', sunX, rng.range(120, 150), 1, { z: 0, c: '#ffcf3f' }));
    for (const x of spread(rng, 2 + (tier > 0 ? 1 : 0), 50, 566, 30)) {
      props.push(place(rng, 'cloud', x, rng.range(70, 190), rng.range(0.7, 1.0), { z: 0, c: '#ffffff' }));
    }
    for (const x of spread(rng, 3 + tier, 40, 576, 25)) {
      props.push(place(rng, 'gull', x, rng.range(60, 250), rng.range(0.8, 1.1), { z: 1 }));
    }
    props.push(place(rng, 'lighthouse', side(74), HORIZON + 24, 1.15, { z: 1, c: rng.pick(['#d8443a', '#2f6fb0', '#2f9e7e']) }));

    const houses = 3 + (tier >= 2 ? 1 : 0);
    const walls = rng.shuffle(HOUSE_WALLS);
    const roofs = rng.shuffle(HOUSE_ROOFS);
    spread(rng, houses, hillX - 165, hillX + 165, 8).forEach((x, i) => {
      props.push(place(rng, 'house', x, hillTop(x, hillX) + 8, rng.range(0.6, 0.72), { z: 1, c: walls[i], c2: roofs[i] }));
    });
    props.push(place(rng, 'pine', hillX + (lightLeft ? 1 : -1) * rng.range(-200, -180), hillTop(hillX - 190, hillX) + 6, 0.5, { z: 1, c: '#4f8f5a' }));
    // The slope under the houses: bushes and flowers down to the water's edge.
    const slope = ['bush', 'flower', 'bush', 'flower'];
    if (tier >= 1) slope.push('bush');
    spread(rng, slope.length, Math.max(18, hillX - 236), Math.min(SCENE_W - 18, hillX + 236), 12).forEach((x, i) => {
      const y = Math.min(HORIZON + 8, hillTop(x, hillX) + rng.range(26, 34));
      if (slope[i] === 'bush') props.push(place(rng, 'bush', x, y, 0.46, { z: 1, c: rng.pick(['#5a9c54', '#4f8f5a', '#6aa85a']) }));
      else props.push(place(rng, 'flower', x, y, 0.62, { z: 1, c: rng.pick(['#e05a47', '#f08fa8', '#f2b84b', '#8a6fc0']) }));
    });

    const sea = ['sailboat', 'sailboat', 'rowboat', 'buoy', 'buoy', 'duck'];
    if (tier >= 1) sea.push('fish', 'buoy');
    if (tier >= 2) sea.push('duck');
    // The two sailboats take slots well apart so their sails never cross; the rest fill in around them.
    const seaXs = spread(rng, sea.length, 150 - (lightLeft ? 0 : 110), 576 - (lightLeft ? 0 : 110), 12).sort((a, b) => a - b);
    // The leaping fish takes the middle slot, between the boats and clear of both hulls.
    const smallCraft = rng.shuffle(sea.filter((type) => type !== 'sailboat' && type !== 'fish'));
    const boatSlots = [1, seaXs.length - 2];
    const fishSlot = sea.includes('fish') ? Math.floor(seaXs.length / 2) : -1;
    const slotType = (i) => (boatSlots.includes(i) ? 'sailboat' : i === fishSlot ? 'fish' : smallCraft.pop());
    seaXs.map((x, i) => slotType(i)).forEach((type, i) => {
      const x = seaXs[i];
      if (type === 'sailboat') props.push(place(rng, type, x, rng.range(380, 430), rng.range(0.72, 0.86), { z: 2, c: rng.pick(pal), c2: rng.pick(['#fbf4e4', '#ffffff', '#f4e1c1']) }));
      else if (type === 'rowboat') props.push(place(rng, type, x, rng.range(450, 476), 0.8, { z: 2, c: rng.pick(pal) }));
      else if (type === 'buoy') props.push(place(rng, type, x, rng.range(350, 470), 0.75, { z: 2, c: rng.pick(['#e05a47', '#f2b84b', '#e05a47']) }));
      else if (type === 'duck') props.push(place(rng, type, x, rng.range(420, 478), 0.85, { z: 2 }));
      else props.push(place(rng, 'fish', x, rng.range(350, 400), 0.8, { z: 2, rot: rng.range(-0.6, -0.3), c: '#f2a03d', c2: '#fbf4e4' }));
    });
    if (tier >= 1) props.push(place(rng, 'kite', side(rng.range(200, 330)), 280, 0.8, { z: 1, c: rng.pick(pal), c2: rng.pick(pal) }));

    const pier = ['crate', 'crate', 'barrel', 'lampPost', 'cat', 'plantPot'];
    if (tier >= 1) pier.push('sign');
    if (tier >= 2) pier.push('barrel');
    const pierXs = spread(rng, pier.length, 30, 586, 10);
    pier.forEach((type, i) => {
      const x = pierXs[i];
      const y = rng.range(526, 552);
      if (type === 'crate') props.push(place(rng, type, x, y, 0.95, { z: 3, c: rng.pick(['#c08a55', '#b5794a', '#cf9b62']) }));
      else if (type === 'barrel') props.push(place(rng, type, x, y, 0.95, { z: 3, c: '#9c6a42' }));
      else if (type === 'lampPost') props.push(place(rng, type, x, y, 1.0, { z: 3, c2: rng.pick(pal) }));
      else if (type === 'cat') props.push(place(rng, type, x, y, 0.95, { z: 3, c: rng.pick(['#f2a65a', '#8d8f99', '#f4efe6', '#4a4048']) }));
      else if (type === 'plantPot') props.push(place(rng, type, x, y, 0.62, { z: 3, c: rng.pick(['#c96a46', '#3f7fbf', '#e8e2d4']), c2: rng.pick(pal) }));
      else props.push(place(rng, type, x, y, 0.9, { z: 3, c: rng.pick(pal) }));
    });

    const waves = [];
    for (let y = HORIZON + 12; y < PIER_TOP - 6; y += 10 + (y - HORIZON) * 0.08) {
      for (let k = 0; k < 4; k += 1) waves.push([rng.range(0, SCENE_W), y, rng.range(10, 26) * (1 + (y - HORIZON) / 200)]);
    }
    const ridge = [];
    for (let i = 0; i <= 12; i += 1) ridge.push(rng.range(0, 1));
    return { backdrop: { hillX, sunX, waves, ridge }, props: paintOrder(props) };
  },

  drawBackdrop(ctx, b) {
    const sky = ctx.createLinearGradient(0, 0, 0, HORIZON);
    sky.addColorStop(0, '#86cdef');
    sky.addColorStop(0.65, '#cdebf3');
    sky.addColorStop(1, '#ffe3bb');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, SCENE_W, HORIZON + 2);

    for (const [colour, base, rise] of [['#b8c9de', HORIZON - 26, 46], ['#9db5cf', HORIZON - 8, 34]]) {
      ctx.beginPath();
      ctx.moveTo(0, HORIZON + 2);
      b.ridge.forEach((r, i) => ctx.lineTo((i / 12) * SCENE_W, base - rise * (0.35 + 0.65 * r)));
      ctx.lineTo(SCENE_W, HORIZON + 2);
      ctx.closePath();
      ctx.fillStyle = colour;
      ctx.fill();
    }

    const sea = ctx.createLinearGradient(0, HORIZON, 0, SCENE_H);
    sea.addColorStop(0, '#62c3d6');
    sea.addColorStop(1, '#2a7fa3');
    ctx.fillStyle = sea;
    ctx.fillRect(0, HORIZON, SCENE_W, SCENE_H - HORIZON);
    ctx.fillStyle = 'rgba(255,236,170,0.62)';
    for (let i = 0; i < 12; i += 1) {
      const y = HORIZON + 8 + i * 13;
      for (const k of [-1, 1]) {
        oval(ctx, b.sunX + Math.sin(i * 2.1) * 16 + k * (14 + i * 2.2), y, 15 - i * 0.6, 2.2);
        ctx.fill();
      }
    }
    for (const [x, y, len] of b.waves) line(ctx, [x - len / 2, y, x, y - 2.5, x + len / 2, y], 1.6, 'rgba(255,255,255,0.55)');

    ctx.beginPath();
    ctx.moveTo(b.hillX - 280, HORIZON + 12);
    for (let x = b.hillX - 280; x <= b.hillX + 280; x += 8) ctx.lineTo(x, hillTop(x, b.hillX));
    ctx.lineTo(b.hillX + 280, HORIZON + 12);
    ctx.closePath();
    fillInk(ctx, '#86c27a', 2);
    ctx.beginPath();
    ctx.moveTo(b.hillX - 120, HORIZON + 10);
    ctx.quadraticCurveTo(b.hillX - 20, HORIZON - 20, b.hillX + 40, HORIZON - 48);
    ctx.strokeStyle = alpha('#f4e1b0', 0.8);
    ctx.lineWidth = 5;
    ctx.stroke();

    rect(ctx, -4, PIER_TOP, SCENE_W + 8, SCENE_H - PIER_TOP + 4);
    fillInk(ctx, '#c48d5c', 2);
    for (let y = PIER_TOP + 13; y < SCENE_H; y += 13) line(ctx, [0, y, SCENE_W, y], 1.2, alpha('#5a3a24', 0.35));
    for (let y = PIER_TOP, row = 0; y < SCENE_H; y += 13, row += 1) {
      for (let x = (row % 2) * 40; x < SCENE_W; x += 80) line(ctx, [x, y, x, y + 13], 1, alpha('#5a3a24', 0.3));
    }
    rect(ctx, -4, PIER_TOP, SCENE_W + 8, 6);
    ctx.fillStyle = shade('#c48d5c', 0.2);
    ctx.fill();
    for (let x = 20; x < SCENE_W; x += 116) {
      rect(ctx, x - 5, PIER_TOP - 30, 10, 36, 2);
      fillInk(ctx, mix('#8a5a36', '#c48d5c', 0.2), 1.6);
      if (x + 116 < SCENE_W + 40) {
        ctx.beginPath();
        ctx.moveTo(x + 5, PIER_TOP - 24);
        ctx.quadraticCurveTo(x + 58, PIER_TOP - 6, x + 111, PIER_TOP - 24);
        ctx.strokeStyle = '#7a5a3a';
        ctx.lineWidth = 2.4;
        ctx.stroke();
      }
    }
    poly(ctx, [0, PIER_TOP - 2, SCENE_W, PIER_TOP - 2, SCENE_W, PIER_TOP + 2, 0, PIER_TOP + 2]);
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.fill();
  },
};
