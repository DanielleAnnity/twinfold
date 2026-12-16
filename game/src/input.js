// Mouse and keyboard, turned into a queue of plain events in view coordinates: taps, pointer
// moves, and named key actions. Arrow keys and WASD are also readable as held directions, which
// move the keyboard crosshair.
const KEY_ACTIONS = {
  Enter: 'confirm',
  ' ': 'confirm',
  h: 'hint',
  p: 'pause',
  Escape: 'back',
  m: 'mute',
  z: 'loupe',
  r: 'retry',
  n: 'next',
  Tab: 'switch',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down',
  a: 'left',
  d: 'right',
  w: 'up',
  s: 'down',
};

/** The action of a key; letters match in either case, so Shift or Caps Lock changes nothing. */
function actionOf(key) {
  return KEY_ACTIONS[key] ?? (key.length === 1 ? KEY_ACTIONS[key.toLowerCase()] : undefined);
}

export function createInput(canvas, toView) {
  const events = [];
  const held = new Set();
  const pointer = { x: -1, y: -1, active: false, lens: false };

  canvas.addEventListener('pointermove', (e) => {
    const [x, y] = toView(e.clientX, e.clientY);
    pointer.x = x;
    pointer.y = y;
    pointer.active = true;
    events.push({ type: 'move', x, y });
  });
  canvas.addEventListener('pointerleave', () => {
    pointer.active = false;
  });
  canvas.addEventListener('pointerdown', (e) => {
    const [x, y] = toView(e.clientX, e.clientY);
    pointer.x = x;
    pointer.y = y;
    pointer.active = true;
    if (e.button === 2) pointer.lens = true;
    else if (e.button === 0) events.push({ type: 'tap', x, y });
  });
  window.addEventListener('pointerup', (e) => {
    if (e.button === 2) pointer.lens = false;
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('keydown', (e) => {
    const action = actionOf(e.key);
    if (!action) return;
    e.preventDefault();
    held.add(action);
    if (!e.repeat || ['left', 'right', 'up', 'down'].includes(action)) events.push({ type: 'key', action, shift: e.shiftKey });
  });
  window.addEventListener('keyup', (e) => {
    const action = actionOf(e.key);
    if (action) held.delete(action);
  });
  window.addEventListener('blur', () => held.clear());

  return {
    pointer,
    /** Every event since the last call, oldest first. */
    take() {
      return events.splice(0, events.length);
    },
    isHeld(action) {
      return held.has(action);
    },
  };
}
