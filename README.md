# The Lighthouse Keeper's Last Night

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Tienne0809/point-and-click-game-entry/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Tienne0809/point-and-click-game-entry/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

A complete point and click game, played with keyboard and mouse, in a single
painted scene: the lamp room of a lighthouse on the worst night of the storm.

Mara the keeper has one night to save the freighter *Marisol*. Look through
the brass telescope to spot the ship, open the locked sea-chest with the brass
key, read the old keeper's logbook, oil the great lamp — and light the beacon
before the ship hits the rocks.

## How to play

- **Click a hotspot** to inspect it: the brass telescope, the locked sea-chest,
  the great lamp. Hotspots are numbered and glow gold.
- **Click an inventory item, then a hotspot**, to use it: the brass key opens
  the chest, the oil can fuels the lamp.
- **Click the floor** to walk Mara there.
- **Keyboard:** `1` / `2` select inventory items, `Tab` cycles hotspots,
  `Enter` uses the focused one, `Esc` puts an item away, `R` starts a new
  night from the ending.

## Run it

No build step, no network request: every script, image and sound is a file
under `game/` or drawn and synthesised in code.

```sh
node serve.ts
# open http://localhost:8080
```

Screenshots in `screenshots/` are real renders of the game's own code in a
browser (`?shot=start|play|end&seed=1`); the first by name is the cover.
