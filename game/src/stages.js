// The campaign: three sets of four scenes, one of each theme per set. Each later set packs the
// scenes fuller, hides more differences and leans on the sly ones, with less time for each.
// Plain data: puzzle.js turns a stage into a scene and its differences.

export const SETS = [
  { name: 'Morning Stroll', level: 'EASY', colour: '#ffe08a', blurb: 'Plain changes to warm up' },
  { name: 'Golden Hour', level: 'MEDIUM', colour: '#ffb070', blurb: 'Busier scenes, slyer changes' },
  { name: 'Night Owl', level: 'HARD', colour: '#b9a8ff', blurb: 'Tiny details, tight clock' },
];

export const STAGES = [
  { set: 0, theme: 'harbor', seed: 101, diffs: 5, time: 90 },
  { set: 0, theme: 'cafe', seed: 202, diffs: 5, time: 90 },
  { set: 0, theme: 'market', seed: 303, diffs: 6, time: 100 },
  { set: 0, theme: 'forest', seed: 404, diffs: 6, time: 100 },
  { set: 1, theme: 'cafe', seed: 505, diffs: 7, time: 100 },
  { set: 1, theme: 'harbor', seed: 606, diffs: 7, time: 100 },
  { set: 1, theme: 'forest', seed: 707, diffs: 7, time: 95 },
  { set: 1, theme: 'market', seed: 808, diffs: 8, time: 105 },
  { set: 2, theme: 'market', seed: 909, diffs: 8, time: 100 },
  { set: 2, theme: 'forest', seed: 1010, diffs: 8, time: 95 },
  { set: 2, theme: 'harbor', seed: 1111, diffs: 9, time: 105 },
  { set: 2, theme: 'cafe', seed: 1212, diffs: 9, time: 100 },
].map((stage, index, all) => {
  const set = SETS[stage.set];
  return { ...stage, index, of: all.length, tier: stage.set, setName: set.name, level: set.level, levelColour: set.colour };
});
