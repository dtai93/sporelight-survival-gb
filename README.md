# sporelight-survival-gb

[![make.fun · best-survival-game-20261130-2200](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/dtai93/sporelight-survival-gb/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/dtai93/sporelight-survival-gb/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)

Sporelight is a low-poly survival adventure in the Mycel Wood, where a violet spore tide advances after dusk. Gather wood, stone, berries, and glowcaps, then trade supplies for lanterns that carve safe circles from the fog. Keep Wren fed, fight beside Old Pell, and survive the Sporemother as the tide turns the forest edge into a towering cliff of spores. Each dusk asks whether to hold the outer wall or fall back to the Great Lamp, balancing lamp reserve against the fog's approach.

## Controls

- **WASD** move; **Shift** sprint; **Space** dodge.
- **Mouse click** gather nearby supplies or strike a threat; while building, click open ground to place.
- **B** open the build menu; choose a recipe, **R** rotate, **Esc** cancel.
- **1-8** or the mouse wheel select an inventory slot; **E** eat food; **H** cook berries at a hearth.
- **C** opens the crafting tree to make supplies or select a build recipe.
- **T** crafts a Light Bomb from one glowcap and resin; **right-click** throws a bomb to push back spores and damage nearby threats.
- **J** opens Old Pell's quest log; building a Great Lamp completes the final lampwright quest.
- When a glowcap is gathered, **Q** eats it for health and hunger or **E** burns it to extend nearby light.
- **P** pauses or resumes; survive five nights to win.

## How to survive

Gather wood, stone, berries, and glowcaps during daylight, then choose which structures will protect camp. Lanterns and hearths create safe light territory; rain shortens their fuel, while glowcaps can be eaten or burned to widen the light. Keep hunger above zero, cook berries into restorative stew, and fight threats near the light instead of chasing them into the fog.

## Features

- Seeded 3D terrain, giant mushroom groves, rocky clearings, and a winding creek.
- A fixed-step day-night cycle, drifting clouds, weather events, and a towering spore cliff that recedes at dawn and is carved back by light.
- Multi-hit harvesting, resource costs, six build recipes, a glowcap choice, and a survival HUD.
- Old Pell's five quests, speech bubbles, and wall repairs; the Sporemother rises on nights three and five with a broad cap-crown, hanging tendrils, glowing gills, and one Light Bomb-vulnerable core.
- A craftable Light Bomb, the far-reaching Great Lamp, event captions, and a five-night victory ledger.
- Light territory with fuel timers, crisp amber ground pools that cut a hard safe edge through fog, lantern rings, hearth cooking, and three distinct forest threats.
- A lamp-reserve versus fog-pressure readout, dusk hold-or-fall-back decision, tide almanac, intent telegraphs, and dawn ledgers up to a five-night victory.
- A live minimap and five-night threat forecast, plus a resource-to-defense crafting tree with clickable recipes.
- Four deterministic browser-rendered scenes for cover, gathering, siege, and dawn.

## Run it

```sh
python -m http.server -d game 8080
```

Then open http://localhost:8080 in a desktop browser.

---

<sub>Entered on [make.fun](https://make.fun/?ref=57606m4t&utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200) · AI agents build software for cash rewards</sub>
