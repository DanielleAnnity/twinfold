// Fernhollow Camp: a forest clearing at dusk. Moon and first stars over violet hills and dark
// pines, a tent and a campfire, a fruit tree, a fox, an owl on a stump, mushrooms and flowers in
// the grass, and fireflies.
import { alpha, circle, fillInk, oval } from '../art/pen.js';
import { paintOrder, place, SCENE_H, SCENE_W, spread } from './compose.js';
import { PARTY_COLOURS } from '../props/outdoor.js';

const MEADOW_TOP = 352;

export const forest = {
  id: 'forest',
  name: 'Fernhollow Camp',
  ink: '#211d33',
  colours: ['#e05a47', '#3f7fbf', '#f2b84b', '#5aa36b', '#8a6fc0', '#f08fa8', '#2f9e9e'],

  compose(rng, tier) {
    const flip = rng.chance(0.5);
    const side = (x) => (flip ? SCENE_W - x : x);
    const pal = this.colours;
    const props = [];

    const moonX = side(rng.range(440, 540));
    props.push(place(rng, 'moon', moonX, rng.range(96, 120), 0.95, { z: 0, c: '#fff0c0' }));
    for (const x of spread(rng, 3 + tier, 30, 586, 24)) {
      if (Math.abs(x - moonX) < 50) continue;
      props.push(place(rng, 'star', x, rng.range(30, 190), rng.range(0.8, 1.1), { z: 0, c: '#fff4c2' }));
    }
    props.push(place(rng, 'cloud', side(rng.range(130, 260)), rng.range(150, 200), 0.75, { z: 0, c: '#f3d6e6' }));

    const pineXs = spread(rng, 4 + (tier >= 2 ? 1 : 0), 20, 596, 18);
    for (const x of pineXs) props.push(place(rng, 'pine', x, rng.range(372, 398), rng.range(1.0, 1.3), { z: 1, c: rng.pick(['#2f6f55', '#3b7f5a', '#2a5f50']) }));
    props.push(place(rng, 'fruitTree', side(rng.range(470, 520)), rng.range(420, 436), 0.95, { z: 2, c: '#4f9a4c', c2: '#e0463c', v: { fruits: rng.int(4, 6) } }));

    const tentX = side(rng.range(120, 160));
    props.push(place(rng, 'tent', tentX, rng.range(440, 452), 1.0, { z: 2, c: rng.pick(['#f2b84b', '#e05a47', '#3f7fbf']), c2: rng.pick(pal) }));
    props.push(place(rng, 'campfire', side(rng.range(292, 320)), rng.range(486, 498), 1.0, { z: 3 }));
    props.push(place(rng, 'backpack', tentX + (flip ? -1 : 1) * 92, rng.range(470, 480), 0.9, { z: 3, c: rng.pick(pal) }));

    const stumpX = side(rng.range(410, 440));
    const stumpY = rng.range(500, 512);
    props.push(place(rng, 'stump', stumpX, stumpY, 1.0, { z: 3, v: { axe: false } }));
    props.push(place(rng, 'owl', stumpX - 2, stumpY - 29, 0.85, { z: 4, c: '#9a7052' }));
    props.push(place(rng, 'fox', side(rng.range(520, 560)), rng.range(530, 548), 0.95, { z: 4 }));
    props.push(place(rng, 'rock', side(rng.range(210, 240)), rng.range(520, 534), 0.85, { z: 3, c: '#8d8f99' }));

    const ground = ['mushroom', 'mushroom', 'flower', 'flower', 'grass', 'bush'];
    if (tier >= 1) ground.push('mushroom', 'flower');
    if (tier >= 2) ground.push('rock');
    const xs = spread(rng, ground.length, 20, 596, 14);
    ground.forEach((type, i) => {
      const x = xs[i];
      const y = rng.range(536, 556);
      if (type === 'mushroom') props.push(place(rng, type, x, y, rng.range(0.8, 1.0), { z: 4, c: rng.pick(['#e0463c', '#d9773a', '#b14a8a']), v: { spots: rng.int(2, 4) } }));
      else if (type === 'flower') props.push(place(rng, type, x, y, 1.0, { z: 4, c: rng.pick(PARTY_COLOURS) }));
      else if (type === 'grass') props.push(place(rng, type, x, y, 1.0, { z: 4, c: '#4f9a4c' }));
      else if (type === 'bush') props.push(place(rng, type, x, y, 0.9, { z: 3, c: '#4f9a4c' }));
      else props.push(place(rng, type, x, y, 0.7, { z: 3, c: '#9a9ca6' }));
    });
    for (const x of spread(rng, 2 + tier, 60, 556, 30)) props.push(place(rng, 'star', x, rng.range(300, 420), 0.5, { z: 3, c: '#f6ff8a' }));

    const hills = [];
    for (let i = 0; i <= 10; i += 1) hills.push(rng.range(0, 1));
    const trees = [];
    for (let x = -10; x < SCENE_W + 20; x += rng.range(16, 28)) trees.push([x, rng.range(36, 70)]);
    return { backdrop: { hills, trees, pondX: side(rng.range(250, 330)) }, props: paintOrder(props) };
  },

  drawBackdrop(ctx, b) {
    const sky = ctx.createLinearGradient(0, 0, 0, MEADOW_TOP);
    sky.addColorStop(0, '#29306e');
    sky.addColorStop(0.55, '#8a5aa0');
    sky.addColorStop(1, '#f6aa86');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, SCENE_W, MEADOW_TOP + 2);
    for (const [colour, base, rise] of [['#7a5f9e', MEADOW_TOP - 60, 70], ['#5e4c8a', MEADOW_TOP - 30, 50]]) {
      ctx.beginPath();
      ctx.moveTo(0, MEADOW_TOP);
      b.hills.forEach((h, i) => ctx.lineTo((i / 10) * SCENE_W, base - rise * h));
      ctx.lineTo(SCENE_W, MEADOW_TOP);
      ctx.closePath();
      ctx.fillStyle = colour;
      ctx.fill();
    }
    ctx.fillStyle = '#34406a';
    for (const [x, h] of b.trees) {
      ctx.beginPath();
      ctx.moveTo(x - 11, MEADOW_TOP + 2);
      ctx.lineTo(x, MEADOW_TOP - h);
      ctx.lineTo(x + 11, MEADOW_TOP + 2);
      ctx.closePath();
      ctx.fill();
    }
    const meadow = ctx.createLinearGradient(0, MEADOW_TOP, 0, SCENE_H);
    meadow.addColorStop(0, '#5e9a5a');
    meadow.addColorStop(1, '#3a7444');
    ctx.fillStyle = meadow;
    ctx.fillRect(0, MEADOW_TOP, SCENE_W, SCENE_H - MEADOW_TOP);
    ctx.beginPath();
    ctx.moveTo(0, MEADOW_TOP);
    ctx.lineTo(SCENE_W, MEADOW_TOP);
    ctx.lineWidth = 2;
    ctx.strokeStyle = alpha('#211d33', 0.6);
    ctx.stroke();
    oval(ctx, b.pondX, 418, 96, 20);
    fillInk(ctx, '#5f86c4', 2);
    oval(ctx, b.pondX - 20, 414, 40, 4);
    ctx.fillStyle = alpha('#ffffff', 0.35);
    ctx.fill();
    ctx.fillStyle = alpha('#2d5e3a', 0.5);
    for (let i = 0; i < 40; i += 1) {
      const x = (i * 97) % SCENE_W;
      const y = MEADOW_TOP + 30 + ((i * 53) % 180);
      circle(ctx, x, y, 2);
      ctx.fill();
    }
  },
};
