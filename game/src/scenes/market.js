// Lantern Row: a night market. A violet sky with the moon and bright stars over dark rooftops,
// strings of paper lanterns, three striped stalls, and crates, balloons and a cat on the street.
import { alpha, circle, fillInk, oval, poly, rect } from '../art/pen.js';
import { paintOrder, place, SCENE_H, SCENE_W, spread } from './compose.js';
import { PARTY_COLOURS } from '../props/outdoor.js';

const STREET_TOP = 404;

export const market = {
  id: 'market',
  name: 'Lantern Row',
  ink: '#1c1330',
  colours: ['#e0466a', '#3f8fd1', '#f2c14e', '#5ab86b', '#a77bd6', '#f08a3c', '#45c2c2'],

  compose(rng, tier) {
    const pal = this.colours;
    const props = [];
    const moonX = rng.range(60, 556);
    props.push(place(rng, 'moon', moonX, rng.range(90, 120), 1, { z: 0, c: '#fff2c4' }));
    const starXs = spread(rng, 4 + tier, 30, 586, 20).filter((x) => Math.abs(x - moonX) > 50);
    for (const x of starXs) props.push(place(rng, 'star', x, rng.range(30, 200), rng.range(0.8, 1.2), { z: 0, c: rng.pick(['#fff4c2', '#ffe08a', '#d9f0ff']) }));

    const strings = tier >= 1 ? [[308, 132], [300, 204]] : [[308, 150]];
    for (const [x, y] of strings) {
      const cols = [];
      for (let i = 0; i < 7; i += 1) cols.push(rng.pick(PARTY_COLOURS));
      props.push(place(rng, 'lanternString', x + rng.range(-10, 10), y, 1.04, { z: 4, v: { cols } }));
    }

    spread(rng, 3, 20, 596, 6).sort((a, b) => a - b).forEach((x) => {
      props.push(place(rng, 'stall', x, rng.range(452, 470), 0.86, { z: 2, c: rng.pick(pal), c2: rng.pick(['#9c6a42', '#b5794a', '#7a5236']) }));
    });

    const street = ['crate', 'barrel', 'cat', 'sign', 'balloons'];
    if (tier >= 1) street.push('crate');
    if (tier >= 2) street.push('lampPost');
    const xs = spread(rng, street.length, 26, 590, 10);
    street.forEach((type, i) => {
      const x = xs[i];
      const y = rng.range(512, 552);
      if (type === 'crate') props.push(place(rng, type, x, y, 0.85, { z: 3, c: rng.pick(['#b5794a', '#c08a55']) }));
      else if (type === 'barrel') props.push(place(rng, type, x, y, 0.85, { z: 3, c: '#8a5a36' }));
      else if (type === 'cat') props.push(place(rng, type, x, y, 0.95, { z: 3, c: rng.pick(['#f2a65a', '#f4efe6', '#8d8f99']) }));
      else if (type === 'sign') props.push(place(rng, type, x, y, 0.9, { z: 3, c: rng.pick(pal) }));
      else if (type === 'lampPost') props.push(place(rng, type, x, y, 1.0, { z: 3, c2: rng.pick(pal), v: { lit: true } }));
      else {
        const cols = [];
        for (let k = 0; k < 5; k += 1) cols.push(rng.pick(PARTY_COLOURS));
        props.push(place(rng, 'balloons', x, y, 0.95, { z: 3, v: { cols } }));
      }
    });
    if (tier >= 1) {
      for (const x of spread(rng, 2, 80, 536, 40)) {
        const y = rng.range(250, 290);
        props.push(place(rng, 'lantern', x, y, 0.9, { z: 1, c: rng.pick(PARTY_COLOURS), v: { cord: y / 0.9 } }));
      }
    }

    const roofs = [];
    let rx = -10;
    while (rx < SCENE_W) {
      const w = rng.range(70, 120);
      const top = rng.range(230, 300);
      const wins = [];
      for (let k = 0; k < 4; k += 1) if (rng.chance(0.6)) wins.push([rx + 12 + rng.range(0, w - 30), top + 22 + rng.range(0, 60)]);
      roofs.push({ x: rx, w, top, peak: rng.chance(0.5), wins });
      rx += w - 4;
    }
    const dust = [];
    for (let i = 0; i < 70; i += 1) dust.push([rng.range(0, SCENE_W), rng.range(0, 250), rng.range(0.6, 1.5)]);
    return { backdrop: { roofs, dust }, props: paintOrder(props) };
  },

  drawBackdrop(ctx, b) {
    const sky = ctx.createLinearGradient(0, 0, 0, STREET_TOP);
    sky.addColorStop(0, '#16163f');
    sky.addColorStop(0.6, '#3a2a68');
    sky.addColorStop(1, '#8a4f86');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, SCENE_W, STREET_TOP);
    ctx.fillStyle = alpha('#ffffff', 0.7);
    for (const [x, y, r] of b.dust) {
      circle(ctx, x, y, r);
      ctx.fill();
    }
    for (const roof of b.roofs) {
      ctx.beginPath();
      if (roof.peak) {
        ctx.moveTo(roof.x, roof.top + 18);
        ctx.lineTo(roof.x + roof.w / 2, roof.top - 10);
        ctx.lineTo(roof.x + roof.w, roof.top + 18);
      } else {
        ctx.moveTo(roof.x, roof.top);
        ctx.lineTo(roof.x + roof.w, roof.top);
      }
      ctx.lineTo(roof.x + roof.w, STREET_TOP);
      ctx.lineTo(roof.x, STREET_TOP);
      ctx.closePath();
      fillInk(ctx, '#2b2452', 1.5);
      for (const [wx, wy] of roof.wins) {
        rect(ctx, wx, wy, 12, 16, 2);
        ctx.fillStyle = '#ffcf6a';
        ctx.fill();
      }
    }
    const street = ctx.createLinearGradient(0, STREET_TOP, 0, SCENE_H);
    street.addColorStop(0, '#54406a');
    street.addColorStop(1, '#3a2c4c');
    ctx.fillStyle = street;
    ctx.fillRect(0, STREET_TOP, SCENE_W, SCENE_H - STREET_TOP);
    ctx.fillStyle = alpha('#ffffff', 0.07);
    for (let row = 0, y = STREET_TOP + 10; y < SCENE_H; row += 1, y += 14 + row * 2) {
      for (let x = (row % 2) * 18; x < SCENE_W; x += 36) {
        oval(ctx, x, y, 15, 5 + row * 0.6);
        ctx.fill();
      }
    }
    poly(ctx, [0, STREET_TOP, SCENE_W, STREET_TOP, SCENE_W, STREET_TOP + 4, 0, STREET_TOP + 4]);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fill();
  },
};
