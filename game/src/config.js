// Every layout number and tuning value in one place. The screen is a fixed 1280x800 logical view
// the renderer scales to the window; the two pictures sit side by side in it.

export const VIEW = { width: 1280, height: 800 };

/** Where each picture sits in the view (scene space is 616 x 560, drawn 1:1). */
export const PANELS = [
  { x: 16, y: 106 },
  { x: 648, y: 106 },
];

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

export const RULES = {
  /** Seconds taken off the clock for a tap on no difference. */
  missPenalty: 5,
  /** Taps closer together than this (seconds) after a miss are ignored, so a spray of clicks costs once. */
  missCooldown: 0.45,
  findPoints: 100,
  /** Finds within this many seconds of the last one build a combo. */
  comboWindow: 6,
  comboStep: 50,
  hintsPerStage: 3,
  hintSeconds: 5,
  /** Points a hint costs at the end, so a hint is a trade, not a free find. */
  hintCost: 75,
  timeBonusPerSecond: 10,
  flawlessBonus: 300,
  /** The clock turns urgent (red, ticking) at this many seconds left. */
  urgentSeconds: 15,
};

export const COLOURS = {
  backdrop: '#1f1a2e',
  backdrop2: '#2c2442',
  panelFrame: '#fbf4e4',
  text: '#fbf4e4',
  muted: '#b9aecf',
  accent: '#ffcf4a',
  found: '#36d68a',
  miss: '#ff5a5f',
  hint: '#ffcf4a',
  timer: '#4fd1c5',
  timerUrgent: '#ff5a5f',
  card: '#332a4d',
};

/** localStorage key for progress (stars and best scores per stage, sound on or off). */
export const SAVE_KEY = 'twinfold.progress.v1';
