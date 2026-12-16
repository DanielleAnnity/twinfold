// Crumb & Kettle: a cosy café. Striped wallpaper, a curtained window onto a sunny hill, shelves of
// jars and books, a wall clock and pictures, pendant lamps, tables laid with cakes and teapots,
// chairs, a chalk menu board, plants and the café cat.
import { alpha, circle, fillInk, line, oval, rect, shade } from '../art/pen.js';
import { paintOrder, place, SCENE_H, SCENE_W, spread } from './compose.js';
import { PARTY_COLOURS } from '../props/outdoor.js';

const FLOOR_TOP = 420;
const WAINSCOT_TOP = 362;
const WINDOW = { x: 206, y: 44, w: 204, h: 190 };
const WALLS = [['#f4dcb4', '#ecc999'], ['#d3e8df', '#bdd9cd'], ['#f6d7d2', '#eec2bb']];
const JAR_FILLS = ['#e05a47', '#f2b84b', '#8a6fc0', '#5aa36b', '#f08fa8', '#c58a4a'];

export const cafe = {
  id: 'cafe',
  name: 'Crumb & Kettle',
  /** How far down the stage-map thumbnail looks: the tables and the cat sit low in the room. */
  thumbFocus: 0.85,
  ink: '#43281f',
  colours: ['#e05a47', '#3f7fbf', '#f2b84b', '#5aa36b', '#8a6fc0', '#f08fa8', '#6cc4c0'],

  compose(rng, tier) {
    const flip = rng.chance(0.5);
    const side = (x) => (flip ? SCENE_W - x : x);
    const pal = this.colours;
    const props = [];

    const shelfItems = (x0, y, count) => {
      props.push(place(rng, 'shelf', (x0 + x0 + 200) / 2, y, 1, { z: 1, c: '#a8744c' }));
      spread(rng, count, x0 + 14, x0 + 186, 4).forEach((x) => {
        const kind = rng.pick(['jar', 'jar', 'books', 'cup', 'plantPot']);
        const top = y - 10;
        if (kind === 'jar') props.push(place(rng, 'jar', x, top, rng.range(0.85, 1.0), { z: 2, c: rng.pick(JAR_FILLS), c2: rng.pick(pal) }));
        else if (kind === 'books') props.push(place(rng, 'books', x, top, 0.8, { z: 2, v: { n: rng.int(3, 4), shift: rng.int(0, 5) } }));
        else if (kind === 'cup') props.push(place(rng, 'cup', x, top, 0.9, { z: 2, c: rng.pick(pal) }));
        else props.push(place(rng, 'plantPot', x, top, 0.62, { z: 2, c: '#d7764a', c2: rng.pick(PARTY_COLOURS) }));
      });
    };

    const leftDecor = rng.pick(['clock', 'frame']);
    if (leftDecor === 'clock') props.push(place(rng, 'clock', side(96), 160, 1.05, { z: 1, c: rng.pick(['#8a5a3c', '#3f6fa8', '#c0533f']) }));
    else props.push(place(rng, 'frame', side(96), 170, 1.05, { z: 1, c: rng.pick(['#c9963c', '#8a5a3c']) }));
    shelfItems(flip ? SCENE_W - 200 : 0, 290, 3 + (tier >= 1 ? 1 : 0));
    shelfItems(flip ? 0 : SCENE_W - 200, 150, 3 + (tier >= 2 ? 1 : 0));
    props.push(place(rng, leftDecor === 'clock' ? 'frame' : 'clock', side(520), 300, 0.95, { z: 1, c: leftDecor === 'clock' ? '#c9963c' : '#3f6fa8' }));
    if (tier >= 1) props.push(place(rng, 'frame', side(310), 330, 0.7, { z: 1, c: '#8a5a3c' }));

    const cols = [];
    for (let i = 0; i < 6; i += 1) cols.push(rng.pick(PARTY_COLOURS));
    props.push(place(rng, 'bunting', 308, 78, 0.95, { z: 5, v: { cols } }));
    for (const x of [side(150), side(470)]) {
      const y = rng.range(84, 104);
      props.push(place(rng, 'pendant', x, y, 0.9, { z: 5, c: rng.pick(['#2f6f6a', '#c0533f', '#3f6fa8', '#e2b23c']), v: { cord: y / 0.9 } }));
    }

    const tables = [side(rng.range(140, 170)), side(rng.range(430, 460))];
    tables.forEach((tx, i) => {
      const ty = rng.range(498, 520);
      const ts = 0.95;
      props.push(place(rng, 'chair', tx + (i === 0 ? -64 : 64) * (flip ? -1 : 1), ty - 14, 0.9, { z: 3, c: '#b07a4f', c2: rng.pick(pal), flip: (i === 0) !== flip }));
      props.push(place(rng, 'table', tx, ty, ts, { z: 3, c: rng.pick(['#f5efe3', '#f2c6c0', '#cfe3ef']) }));
      const top = ty - 70 * ts;
      const items = rng.shuffle(['cup', 'teapot', 'cake', 'cup']).slice(0, tier >= 2 ? 3 : 2);
      spread(rng, items.length, tx - 56, tx + 56, 3).forEach((x, k) => {
        const kind = items[k];
        if (kind === 'cup') props.push(place(rng, 'cup', x, top, 0.85, { z: 4, c: rng.pick(pal) }));
        else if (kind === 'teapot') props.push(place(rng, 'teapot', x, top, 0.8, { z: 4, c: rng.pick(pal) }));
        else props.push(place(rng, 'cake', x, top, 0.8, { z: 4, c: rng.pick(['#f08fa8', '#f5efe3', '#8a5a3c', '#f2b84b']) }));
      });
    });
    props.push(place(rng, 'menuBoard', side(300), 548, 0.85, { z: 3 }));
    props.push(place(rng, 'plantPot', side(36), 556, 1.25, { z: 4, c: '#d7764a', c2: rng.pick(PARTY_COLOURS) }));
    props.push(place(rng, 'cat', side(rng.range(240, 250)), 556, 1.0, { z: 4, c: rng.pick(['#f2a65a', '#8d8f99', '#f4efe6']) }));
    if (tier >= 1) props.push(place(rng, 'plantPot', side(586), 556, 1.1, { z: 4, c: '#5c8fbf', c2: rng.pick(PARTY_COLOURS) }));

    const wall = rng.pick(WALLS);
    return { backdrop: { wall, curtain: rng.pick(['#c0533f', '#3f6fa8', '#5a7d4f']), rugX: tables[rng.int(0, 1)] }, props: paintOrder(props) };
  },

  drawBackdrop(ctx, b) {
    ctx.fillStyle = b.wall[0];
    ctx.fillRect(0, 0, SCENE_W, WAINSCOT_TOP);
    ctx.fillStyle = b.wall[1];
    for (let x = 0; x < SCENE_W; x += 34) ctx.fillRect(x, 0, 12, WAINSCOT_TOP);
    ctx.fillStyle = alpha('#ffffff', 0.5);
    for (let y = 18; y < WAINSCOT_TOP; y += 34) {
      for (let x = 23; x < SCENE_W; x += 34) {
        circle(ctx, x, y + ((x / 34) % 2) * 17, 2);
        ctx.fill();
      }
    }

    const { x, y, w, h } = WINDOW;
    const outside = ctx.createLinearGradient(0, y, 0, y + h);
    outside.addColorStop(0, '#8fd3f0');
    outside.addColorStop(1, '#e6f6f8');
    ctx.fillStyle = outside;
    ctx.fillRect(x, y, w, h);
    ctx.beginPath();
    ctx.moveTo(x, y + h * 0.72);
    ctx.quadraticCurveTo(x + w * 0.4, y + h * 0.5, x + w, y + h * 0.66);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fillStyle = '#8ccf7e';
    ctx.fill();
    circle(ctx, x + w * 0.72, y + h * 0.5, 22);
    ctx.fillStyle = '#5aa35a';
    ctx.fill();
    rect(ctx, x + w * 0.72 - 3, y + h * 0.55, 6, 22);
    ctx.fillStyle = '#7a4f33';
    ctx.fill();
    rect(ctx, x, y, w, h, 2);
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#8a5a3c';
    ctx.stroke();
    line(ctx, [x + w / 2, y, x + w / 2, y + h], 6, '#8a5a3c');
    line(ctx, [x, y + h / 2, x + w, y + h / 2], 6, '#8a5a3c');
    rect(ctx, x - 14, y + h + 2, w + 28, 12, 3);
    fillInk(ctx, '#a8744c');
    for (const [cx, dir] of [[x - 8, 1], [x + w + 8, -1]]) {
      ctx.beginPath();
      ctx.moveTo(cx - dir * 20, y - 14);
      ctx.lineTo(cx + dir * 34, y - 14);
      ctx.quadraticCurveTo(cx + dir * 10, y + h * 0.5, cx + dir * 22, y + h + 4);
      ctx.lineTo(cx - dir * 20, y + h + 4);
      ctx.closePath();
      fillInk(ctx, b.curtain);
      line(ctx, [cx, y - 8, cx + dir * 4, y + h], 1.2, alpha('#000000', 0.18));
      line(ctx, [cx + dir * 12, y - 8, cx + dir * 12, y + h * 0.6], 1.2, alpha('#000000', 0.18));
    }
    rect(ctx, x - 40, y - 20, w + 80, 8, 4);
    fillInk(ctx, '#6d4a35');

    rect(ctx, -4, WAINSCOT_TOP, SCENE_W + 8, FLOOR_TOP - WAINSCOT_TOP);
    fillInk(ctx, '#9a6a48');
    for (let px = 10; px < SCENE_W; px += 76) {
      rect(ctx, px, WAINSCOT_TOP + 10, 62, FLOOR_TOP - WAINSCOT_TOP - 20, 3);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = alpha('#3b2418', 0.45);
      ctx.stroke();
    }
    rect(ctx, -4, WAINSCOT_TOP - 6, SCENE_W + 8, 8, 2);
    fillInk(ctx, '#7a4f33');

    const tile = 44;
    for (let row = 0; FLOOR_TOP + row * 28 < SCENE_H; row += 1) {
      for (let col = -1; col * tile < SCENE_W; col += 1) {
        ctx.fillStyle = (row + col) % 2 === 0 ? '#ead9bf' : '#d2b994';
        ctx.fillRect(col * tile + (row % 2) * 0, FLOOR_TOP + row * 28, tile, 28);
      }
    }
    line(ctx, [0, FLOOR_TOP, SCENE_W, FLOOR_TOP], 2.5);
    oval(ctx, b.rugX, 540, 130, 22);
    fillInk(ctx, shade(b.curtain, 0.35), 1.6);
    oval(ctx, b.rugX, 540, 108, 15);
    ctx.lineWidth = 2;
    ctx.strokeStyle = alpha('#ffffff', 0.6);
    ctx.setLineDash([6, 6]);
    ctx.stroke();
    ctx.setLineDash([]);
  },
};
