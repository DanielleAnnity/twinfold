// Short-lived visual feedback: sparkle bursts and ripples where a difference is found (in both
// pictures), a red cross and a shake where a tap misses, and floating score text. Positions of
// picture effects are in scene pixels; popups are in view pixels.
import { circle, starPath } from './art/pen.js';
import { COLOURS, FONT } from './config.js';

const SPARKS = ['#ffcf4a', '#36d68a', '#ffffff', '#7fd8ff', '#ff8fb1'];

export function createEffects(rng) {
  let sparks = [];
  let ripples = [];
  let crosses = [];
  let popups = [];
  let shake = { panel: -1, time: 0 };

  return {
    /** A find: sparks fly out of (x, y) in both pictures and a ring ripples outward. */
    found(x, y, r) {
      for (let i = 0; i < 18; i += 1) {
        const a = rng.range(0, Math.PI * 2);
        const speed = rng.range(90, 260);
        sparks.push({ x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 60, life: rng.range(0.5, 0.9), age: 0, size: rng.range(3, 6.5), colour: rng.pick(SPARKS), spin: rng.range(-6, 6) });
      }
      ripples.push({ x, y, r, age: 0, life: 0.6 });
    },
    /** A miss in picture `panel` at scene point (x, y). */
    missed(panel, x, y) {
      crosses.push({ panel, x, y, age: 0, life: 0.9 });
      shake = { panel, time: 0.3 };
    },
    /** Floating text at a view point. */
    /** Floating text in view space; it drifts up `rise` pixels as it fades. */
    popup(x, y, text, colour = COLOURS.text, size = 26, rise = 50) {
      popups.push({ x, y, text, colour, size, rise, age: 0, life: 1.1 });
    },
    update(dt) {
      for (const s of sparks) {
        s.age += dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy += 380 * dt;
        s.vx *= 1 - 1.8 * dt;
      }
      sparks = sparks.filter((s) => s.age < s.life);
      for (const list of [ripples, crosses, popups]) for (const e of list) e.age += dt;
      ripples = ripples.filter((e) => e.age < e.life);
      crosses = crosses.filter((e) => e.age < e.life);
      popups = popups.filter((e) => e.age < e.life);
      shake.time = Math.max(0, shake.time - dt);
    },
    /** How far picture `panel` is shaken right now, in pixels. */
    shakeOffset(panel) {
      if (shake.panel !== panel || shake.time <= 0) return [0, 0];
      const k = shake.time / 0.3;
      return [Math.sin(shake.time * 90) * 7 * k, Math.cos(shake.time * 70) * 2 * k];
    },
    /** Effects that belong in a picture; ctx is already in that picture's scene space. */
    drawInPicture(ctx, panel) {
      for (const e of ripples) {
        const t = e.age / e.life;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r * (1 + t * 1.2), 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,255,255,${0.8 * (1 - t)})`;
        ctx.lineWidth = 5 * (1 - t) + 1;
        ctx.stroke();
      }
      for (const s of sparks) {
        const fade = 1 - s.age / s.life;
        ctx.save();
        ctx.globalAlpha = Math.min(1, fade * 1.4);
        ctx.translate(s.x, s.y);
        ctx.rotate(s.age * s.spin);
        starPath(ctx, 0, 0, s.size, s.size * 0.45, 4);
        ctx.fillStyle = s.colour;
        ctx.fill();
        ctx.restore();
      }
      for (const e of crosses) {
        if (e.panel !== panel) continue;
        const t = e.age / e.life;
        const k = 1 - t;
        const size = 16 + 6 * Math.min(1, e.age * 8);
        ctx.save();
        ctx.globalAlpha = Math.min(1, k * 1.6);
        circle(ctx, e.x, e.y, size + 6);
        ctx.fillStyle = 'rgba(255,90,95,0.25)';
        ctx.fill();
        ctx.lineCap = 'round';
        for (const [w, colour] of [[9, '#2a1020'], [5, COLOURS.miss]]) {
          ctx.lineWidth = w;
          ctx.strokeStyle = colour;
          ctx.beginPath();
          ctx.moveTo(e.x - size * 0.6, e.y - size * 0.6);
          ctx.lineTo(e.x + size * 0.6, e.y + size * 0.6);
          ctx.moveTo(e.x + size * 0.6, e.y - size * 0.6);
          ctx.lineTo(e.x - size * 0.6, e.y + size * 0.6);
          ctx.stroke();
        }
        ctx.restore();
      }
    },
    /** Popups, drawn over everything in view space. */
    drawInView(ctx) {
      for (const e of popups) {
        const t = e.age / e.life;
        ctx.save();
        ctx.globalAlpha = t < 0.75 ? 1 : 1 - (t - 0.75) / 0.25;
        ctx.font = `bold ${e.size}px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const y = e.y - e.rise * Math.sqrt(t);
        const pop = 1 + 0.35 * Math.max(0, 1 - e.age * 6);
        ctx.translate(e.x, y);
        ctx.scale(pop, pop);
        ctx.lineWidth = 6;
        ctx.strokeStyle = 'rgba(20,12,30,0.85)';
        ctx.strokeText(e.text, 0, 0);
        ctx.fillStyle = e.colour;
        ctx.fillText(e.text, 0, 0);
        ctx.restore();
      }
    },
    clear() {
      sparks = [];
      ripples = [];
      crosses = [];
      popups = [];
      shake = { panel: -1, time: 0 };
    },
  };
}
