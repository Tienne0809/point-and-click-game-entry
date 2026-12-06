// Boot and the one loop: the canvas is scaled to the window, input is read
// every frame, Mara walks in fixed 1/60 s steps, and the renderer paints what
// is there. The game moves between three screens: title, play and end.
//
// ?seed=N fixes the rain. ?shot=start|play|end (with &seed=N) stages that scene
// instead of running the loop, paints it twice and sets window.__shotReady for
// a screenshot. Mouse: click a hotspot to inspect it, click an inventory item
// then a hotspot to use it, click the floor to walk Mara there. Keyboard: 1/2
// select items, Tab cycles hotspots, Enter uses the focused one, Esc puts an
// item away, R starts a new night from the end screen.

import { BEST_KEY, FIELD, HOTSPOTS, STEP } from './config.js';
import { SCREEN_END, SCREEN_PLAY, SCREEN_TITLE, activateHotspot, activateInventory, createGame, hotspotAt, inventoryAt, startGame, stepGame, walkMaraTo } from './state.js';
import { drawFrame } from './render.js';
import { stageShot } from './shots.js';
import { ensureAudio, playChime, playClick, playHorn } from './audio.js';

/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 7;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
const game = createGame();
game.rainSeed = seed;

/** Fit the 1280x720 scene into the window, letterboxed, at device pixels. */
function fitCanvas() {
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(FIELD.width * scale * ratio);
  canvas.height = Math.round(FIELD.height * scale * ratio);
  canvas.style.width = `${Math.round(FIELD.width * scale)}px`;
  canvas.style.height = `${Math.round(FIELD.height * scale)}px`;
  ctx.setTransform(canvas.width / FIELD.width, 0, 0, canvas.height / FIELD.height, 0, 0);
}

/** A scene point from a mouse event, undoing the canvas fit. */
function scenePoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
    y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
  };
}

/** Screen readers (and anyone watching the page's text) hear the dialogue. */
function announce(message) {
  status.textContent = message;
}

/** A click on a hotspot: inspect it, or use the selected item on it. */
function clickHotspot(id) {
  const before = game.chestOpen + game.lampLit + game.beaconLit;
  activateHotspot(game, id);
  const after = game.chestOpen + game.lampLit + game.beaconLit;
  if (game.beaconLit) playHorn();
  else if (after > before) playChime();
  else playClick();
  announce(`${game.speaker}: ${game.dialogue}`);
  if (game.screen === SCREEN_END) saveBest();
}

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest() {
  try {
    const best = readBest();
    if (best === 0 || game.finishedSeconds < best) {
      window.localStorage.setItem(BEST_KEY, String(game.finishedSeconds));
    }
  } catch {
    // Storage can be off (private windows): the best time then lasts one visit.
  }
}

/** A click anywhere: title starts, end restarts, play routes to hotspot/item/floor. */
function clickAt(point) {
  ensureAudio();
  if (game.screen === SCREEN_TITLE) {
    startGame(game);
    playClick();
    announce(`${game.speaker}: ${game.dialogue}`);
    return;
  }
  if (game.screen === SCREEN_END) {
    startGame(game);
    playClick();
    return;
  }
  const item = inventoryAt(point.x, point.y);
  if (item) {
    activateInventory(game, item);
    playClick();
    announce(`${game.speaker}: ${game.dialogue}`);
    return;
  }
  const spot = hotspotAt(point.x, point.y);
  if (spot) {
    clickHotspot(spot);
    return;
  }
  if (point.y < 590) {
    walkMaraTo(game, point.x);
    playClick();
  }
}

/** The focused hotspot, for Tab cycling and Enter. */
function focusedSpot() {
  return HOTSPOTS[game.focusedHotspot % HOTSPOTS.length];
}

function runShot(name) {
  const scene = stageShot(name, game);
  let painted = 0;
  function paint() {
    drawFrame(ctx, game, scene.time);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let accumulator = 0;
  let last = performance.now();
  let elapsed = 0;

  canvas.addEventListener('click', (event) => clickAt(scenePoint(event)));
  canvas.addEventListener('mousemove', (event) => {
    const point = scenePoint(event);
    const spot = hotspotAt(point.x, point.y);
    game.hoverHotspot = spot;
    canvas.style.cursor = spot || inventoryAt(point.x, point.y) ? 'pointer' : 'default';
  });
  window.addEventListener('keydown', (event) => {
    if (game.screen === SCREEN_END && (event.key === 'r' || event.key === 'R')) {
      startGame(game);
      return;
    }
    if (game.screen !== SCREEN_PLAY) return;
    if (event.key === '1' || event.key === '2') {
      activateInventory(game, event.key === '1' ? 'key' : 'oil');
      playClick();
      announce(`${game.speaker}: ${game.dialogue}`);
    } else if (event.key === 'Tab') {
      event.preventDefault();
      game.focusedHotspot = (game.focusedHotspot + 1) % HOTSPOTS.length;
      const spot = focusedSpot();
      game.dialogue = `${spot.label} — press Enter to inspect it.`;
      game.speaker = 'MARA';
      announce(game.dialogue);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      clickHotspot(focusedSpot().id);
    } else if (event.key === 'Escape') {
      game.selectedItem = null;
      game.dialogue = 'Hands empty. The night is cold, but the lamp room is mine.';
      game.speaker = 'MARA';
    }
  });
  window.addEventListener('resize', fitCanvas);

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    accumulator += dt;
    elapsed += dt;
    while (accumulator >= STEP) {
      stepGame(game, STEP);
      accumulator -= STEP;
    }
    drawFrame(ctx, game, elapsed);
  }

  announce('The Lighthouse Keeper’s Last Night. Click to begin.');
  fitCanvas();
  requestAnimationFrame(frame);
}

fitCanvas();
if (shot) runShot(shot);
else runGame();
