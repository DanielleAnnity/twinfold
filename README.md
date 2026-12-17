# twinfold

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/DanielleAnnity/twinfold/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/DanielleAnnity/twinfold/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

**Twinfold** is a spot the difference game for desktop browsers. Two pictures sit side by side;
click every place where they differ before the clock runs dry.

![Twinfold: a harbour hunt in progress](screenshots/1-hunt.jpg)

- **Four hand-built little worlds**: Gull Bay (a sunny harbour), Crumb & Kettle (a café),
  Lantern Row (a night market) and Fernhollow Camp (a forest clearing at dusk). Every picture is
  drawn in code from about forty props (boats, lighthouses, lanterns, cats, cakes, owls...), so
  there are no image files at all.
- **Twelve stages in three sets** that get harder: fuller scenes, more differences (5 up to 9),
  and more of the sly ones (a clock's hour hand, one fruit fewer, a tucked tail) in less time.
- **Fair differences**: each candidate change is painted and compared with the original pixel by
  pixel. A change is only used if you can see it (nothing covers it), it is small enough to point
  at, and it does not overlap another difference. The click area fits what actually changed.
- **Varied sets**: no more than a third of a stage's differences are plain recolours or vanished
  things, at most two of any other kind (a flipped prop, a missing porthole, a changed label...),
  and at most two changes to the same sort of prop.
- **A fresh hunt every retry**: the scene stays the same, but the differences are drawn again.
- **Endless Hunt**: one clock carried from scene to scene. Every find adds seconds, every clear
  adds more, and the scenes keep getting busier and slyer while a find buys less time. The best
  run is kept on the map.
- **Feel**: a ring with a tick draws itself onto each find in both pictures, with gold sparks, a chime
  that climbs with your combo, and points that grow while you keep finding. A miss costs 5 seconds
  and shakes the picture. Under 15 seconds the clock turns red and ticks.
- **Hints and the lens**: three hints per stage show a ring roughly where to look, never centred
  on the answer and leaning into the picture so it stays in frame (each costs points and a star). When time runs out, dashed rings show what was
  still hiding before the result card comes up. The lens (Z, or hold the right mouse button) magnifies the same spot in both
  pictures.
- Keyboard play: arrows/WASD aim, Enter/Space taps, Tab switches picture, H hint, P/Esc pause,
  M sound. All sound and music are synthesised with Web Audio.

## Run it

```sh
node serve.ts            # then open http://localhost:8080 in Chrome
```

Hand-in (what the make.fun grader runs):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are staged by the game itself (`?shot=hunt|night|map|clear|endless`) and captured with
`node tools/capture.mjs --shots shots.json --out screenshots` (headless Chrome, no dependencies).

## Code map

| File | Job |
| --- | --- |
| `game/src/main.js` | boot, the frame loop, screenshot mode |
| `game/src/game.js` | screen state machine: map, hunt, scene break, pause, result |
| `game/src/round.js` | rules: clock, taps, combos, hints, score, stars |
| `game/src/endless.js` | Endless Hunt: its scenes, time rewards and the run's result |
| `game/src/stages.js` | the twelve stages in three sets and their difficulty |
| `game/src/puzzle.js` | a stage made ready: its scene laid out, its differences chosen |
| `game/src/differences.js` | picks visible, fair differences by pixel comparison |
| `game/src/scenes/*.js` | the four themes (`index.js` lists them): layout and backdrop |
| `game/src/props/*.js` | the drawn props and what each may change |
| `game/src/board.js`, `markers.js`, `effects.js` | pictures, rings, hint, lens, sparks |
| `game/src/hud.js`, `screens.js`, `ui.js` | clock, counter, buttons, menus |
| `game/src/audio.js`, `input.js`, `view.js`, `storage.js` | sound, controls, scaling, saves |

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
