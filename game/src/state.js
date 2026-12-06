// The game state machine for The Lighthouse Keeper's Last Night.
// One room, one night, one puzzle chain: spot the ship through the telescope,
// open the sea-chest with the brass key, read the keeper's log, oil the great
// lamp, then light the beacon. Every action is a pure function of the state,
// so the screenshot stager can drive the same actions a player would.

import { HOTSPOTS, ITEMS } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

/** A fresh state: Mara the keeper, lamp cold, chest locked, ship unseen. */
export function createGame() {
  return {
    screen: SCREEN_TITLE,
    dialogue: 'The storm is coming. The light must burn tonight, or the freighter will hit the rocks.',
    speaker: 'MARA',
    seenShip: false,
    chestOpen: false,
    logRead: false,
    lampLit: false,
    beaconLit: false,
    selectedItem: null,
    focusedHotspot: 0,
    hoverHotspot: null,
    clicks: 0,
    startedAt: 0,
    finishedSeconds: 0,
    maraX: 430,
    maraTargetX: 430,
    maraFacing: 1,
    rainSeed: 7,
  };
}

/** The three task checkmarks the tracker shows, in order. */
export function taskStates(game) {
  return [game.seenShip, game.chestOpen, game.lampLit];
}

/** What the telescope shows, and what Mara says about it. */
export function inspectTelescope(game) {
  if (!game.seenShip) {
    game.seenShip = true;
    game.dialogue = 'A freighter, lights flickering — the Marisol, off course and heading for the rocks!';
    game.speaker = 'MARA';
  } else if (!game.beaconLit) {
    game.dialogue = 'The Marisol is still out there, fighting the storm. She needs the light.';
    game.speaker = 'MARA';
  } else {
    game.dialogue = 'Through the glass: the Marisol turning away, safe. Her lights dip twice — thank you.';
    game.speaker = 'MARA';
  }
}

/** The sea-chest: locked until the brass key opens it, then it holds the log. */
export function inspectChest(game) {
  if (!game.chestOpen) {
    if (game.selectedItem === 'key') {
      game.chestOpen = true;
      game.selectedItem = null;
      game.dialogue = 'The key turns! Inside: the old keeper’s logbook, and a tin of lamp wicks.';
      game.speaker = 'MARA';
    } else {
      game.dialogue = 'Locked tight. The brass key on my belt should fit — select it, then click the chest.';
      game.speaker = 'MARA';
    }
  } else if (!game.logRead) {
    game.logRead = true;
    game.dialogue = 'The log reads: “Oil the lamp, trim the wick, and the old glass catches fast. Never let it go dark.”';
    game.speaker = 'THE LOGBOOK';
  } else {
    game.dialogue = 'The logbook, the wicks, a spare flint. Everything a keeper needs — except a lit lamp.';
    game.speaker = 'MARA';
  }
}

/** The great lamp: cold until oiled, and the beacon only after the log is read. */
export function inspectLamp(game) {
  if (!game.lampLit) {
    if (game.selectedItem === 'oil') {
      game.lampLit = true;
      game.selectedItem = null;
      game.dialogue = 'Oil glugs into the reservoir. The wick drinks it up — now the lamp only needs a flame.';
      game.speaker = 'MARA';
    } else {
      game.dialogue = 'Cold glass, empty reservoir. The lamp needs oil — select the oil can, then click the lamp.';
      game.speaker = 'MARA';
    }
  } else if (!game.logRead) {
    game.dialogue = 'The lamp is oiled and ready — but the old keeper’s log may say how the wick catches.';
    game.speaker = 'MARA';
  } else if (!game.beaconLit) {
    lightBeacon(game);
  } else {
    game.dialogue = 'The beam sweeps the storm, steady as a heartbeat. This is what a lighthouse is for.';
    game.speaker = 'MARA';
  }
}

/** The win: the beacon lights, the ship turns, the night is won. */
export function lightBeacon(game) {
  game.beaconLit = true;
  game.screen = SCREEN_END;
  game.finishedSeconds = game.startedAt > 0 ? Math.max(1, Math.round((Date.now() - game.startedAt) / 1000)) : 0;
  game.dialogue = 'The beam catches — and out in the storm, the Marisol turns for open water.';
  game.speaker = 'MARA';
}

/** Route a click on a hotspot through the state machine. */
export function activateHotspot(game, id) {
  game.clicks += 1;
  game.hoverHotspot = null;
  if (id === 'telescope') inspectTelescope(game);
  else if (id === 'chest') inspectChest(game);
  else if (id === 'lamp') inspectLamp(game);
}

/** Route a click on an inventory slot: select it, or put it back. */
export function activateInventory(game, id) {
  game.clicks += 1;
  game.selectedItem = game.selectedItem === id ? null : id;
  const item = ITEMS.find((entry) => entry.id === id);
  game.dialogue = game.selectedItem
    ? `${item.name} in hand — now click what it belongs to. (${item.hint}.)`
    : `${item.name} back on my belt.`;
  game.speaker = 'MARA';
}

/** Clicking the floor walks Mara there; she is the character you steer. */
export function walkMaraTo(game, x) {
  game.maraTargetX = Math.max(180, Math.min(1120, x));
  game.maraFacing = game.maraTargetX >= game.maraX ? 1 : -1;
}

/** Advance Mara's walk a fixed step; rain and flame flicker read the clock, not this. */
export function stepGame(game, dt) {
  const speed = 260;
  const dx = game.maraTargetX - game.maraX;
  if (Math.abs(dx) > 1) game.maraX += Math.sign(dx) * Math.min(Math.abs(dx), speed * dt);
}

/** Start a fresh night from the title screen. */
export function startGame(game) {
  const fresh = createGame();
  fresh.screen = SCREEN_PLAY;
  fresh.startedAt = Date.now();
  fresh.dialogue = 'First: look through the telescope. A keeper always knows what is out there.';
  fresh.speaker = 'MARA';
  Object.assign(game, fresh);
}

/** The hotspot under a scene point, or null when the click lands on empty floor. */
export function hotspotAt(x, y) {
  for (const spot of HOTSPOTS) {
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) return spot.id;
  }
  return null;
}

/** The inventory item under a strip point, or null. Slots match drawInventoryStrip. */
export function inventoryAt(x, y) {
  if (y < 648 || y > 708) return null;
  if (x >= 600 && x <= 696) return 'key';
  if (x >= 710 && x <= 806) return 'oil';
  return null;
}
