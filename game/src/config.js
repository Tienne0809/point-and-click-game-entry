// Every tuning number and colour for The Lighthouse Keeper's Last Night.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** Fixed simulation step, in seconds: 60 updates a second whatever the display rate. */
export const STEP = 1 / 60;

/** Hotspot rectangles in the 1280x720 scene, with the item each one wants. */
export const HOTSPOTS = [
  { id: 'telescope', label: 'Brass Telescope', x: 1010, y: 250, w: 150, h: 210, wants: null },
  { id: 'chest', label: 'Locked Sea-Chest', x: 120, y: 470, w: 220, h: 130, wants: 'key' },
  { id: 'lamp', label: 'The Great Lamp', x: 560, y: 150, w: 160, h: 260, wants: 'oil' },
];

/** Inventory items, in strip order. Keys 1 and 2 select them. */
export const ITEMS = [
  { id: 'key', name: 'Brass Key', hint: 'Opens the sea-chest' },
  { id: 'oil', name: 'Oil Can', hint: 'Fuels the great lamp' },
];

/** The three tasks the objective tracker shows, in order. */
export const TASKS = ['Spot the ship', 'Open the sea-chest', 'Light the great lamp'];

export const PALETTE = {
  skyTop: '#1a2340',
  skyMid: '#3a4a6b',
  skyLow: '#c97e4a',
  sea: '#22344f',
  wall: '#4a3826',
  wallDark: '#33261a',
  floor: '#5a4128',
  floorDark: '#46321f',
  brass: '#c9a227',
  brassDark: '#8a6d1f',
  lampGlass: '#e8dcc0',
  flame: '#ffb347',
  flameCore: '#fff3c4',
  beam: 'rgba(255, 214, 130, 0.35)',
  parchment: '#efe3c2',
  parchmentDark: '#d9c69a',
  ink: '#2b2118',
  text: '#f2ead8',
  muted: '#b8a888',
  hotspot: '#ffd76a',
  danger: '#e5534b',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Local-storage key for the best (fastest) finish, this browser only. */
export const BEST_KEY = 'lighthouse-keeper.best-seconds';
