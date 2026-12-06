// The screenshot scenes behind ?shot=start|play|end. Each one drives the real
// state machine through the same actions a player would take, from a fresh
// night, so every frame is what the game really looks like at that moment and
// the same seed always gives the same frame. The clock is frozen per scene so
// rain, flicker and the beam never drift between runs.

import { SCREEN_END, SCREEN_PLAY, SCREEN_TITLE, activateHotspot, activateInventory, createGame } from './state.js';

/** Frozen clock seconds per scene: the rain and the flame always sit still. */
export const SHOT_TIME = { start: 4.2, play: 9.6, end: 14.8 };

/**
 * Set `game` to the named scene (start, play or end; any other name is start)
 * and return the screen to draw and the frozen clock for it.
 */
export function stageShot(name, game) {
  const fresh = createGame();
  Object.assign(game, fresh);
  if (name === 'play') {
    game.screen = SCREEN_PLAY;
    game.startedAt = Date.now();
    activateHotspot(game, 'telescope');
    activateInventory(game, 'key');
    activateHotspot(game, 'chest');
    activateHotspot(game, 'chest');
    activateInventory(game, 'oil');
    activateHotspot(game, 'lamp');
    game.dialogue = 'The lamp burns! Now light the beacon — click the great lamp.';
    game.speaker = 'MARA';
    return { screen: SCREEN_PLAY, time: SHOT_TIME.play };
  }
  if (name === 'end') {
    game.screen = SCREEN_PLAY;
    game.startedAt = Date.now() - 241000;
    activateHotspot(game, 'telescope');
    activateInventory(game, 'key');
    activateHotspot(game, 'chest');
    activateHotspot(game, 'chest');
    activateInventory(game, 'oil');
    activateHotspot(game, 'lamp');
    activateHotspot(game, 'lamp');
    game.finishedSeconds = 241;
    return { screen: SCREEN_END, time: SHOT_TIME.end };
  }
  game.screen = SCREEN_TITLE;
  return { screen: SCREEN_TITLE, time: SHOT_TIME.start };
}
