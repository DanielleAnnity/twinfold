// Fits the fixed 1280x800 view into the window (letterboxed, sharp on high-density screens) and
// converts between page coordinates and view coordinates.
import { VIEW } from './config.js';

export function createView(canvas) {
  const fit = { scale: 1, x: 0, y: 0, dpr: 1 };

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    fit.dpr = dpr;
    fit.scale = Math.min(w / VIEW.width, h / VIEW.height);
    fit.x = (w - VIEW.width * fit.scale) / 2;
    fit.y = (h - VIEW.height * fit.scale) / 2;
  }
  resize();

  return {
    fit,
    resize,
    /** Device pixels per view pixel: the density pictures are painted at. */
    get density() {
      return fit.scale * fit.dpr;
    },
    /** Clear the canvas and set the transform so drawing is in view coordinates. */
    begin(ctx) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#120e1c';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(fit.scale * fit.dpr, 0, 0, fit.scale * fit.dpr, fit.x * fit.dpr, fit.y * fit.dpr);
    },
    toView(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      return [(clientX - rect.left - fit.x) / fit.scale, (clientY - rect.top - fit.y) / fit.scale];
    },
  };
}
