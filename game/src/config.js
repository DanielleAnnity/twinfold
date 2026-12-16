// Every layout number and tuning value in one place. The screen is a fixed 1280x800 logical view
// the renderer scales to the window; the two pictures sit side by side in it.

export const VIEW = { width: 1280, height: 800 };

/** The scene space every theme draws in, in pixels: one panel's picture, drawn 1:1. */
export const SCENE_W = 616;
export const SCENE_H = 560;

/** Where each picture sits in the view. */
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

/** Endless Hunt: one clock carried from scene to scene, topped up by every find and every clear. */
export const ENDLESS = {
  startTime: 60,
  /** The most the clock can hold, and the length of its bar. */
  maxTime: 99,
  /** Seconds a find adds in the first scenes; it drops by one every `findBonusStep` scenes. */
  findBonus: 5,
  findBonusMin: 2,
  findBonusStep: 3,
  clearBonus: 10,
  /** Points for clearing scene n are this times n. */
  clearPoints: 150,
  /** Hints for the whole run, not each scene. */
  hints: 3,
  /** Seconds the "scene clear" banner shows before the next scene is dealt. */
  sceneBreak: 1.8,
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
