// The painter: every pixel of the lighthouse lamp room is drawn on one canvas
// — storm sky and sea through the arched windows, rain, the brass telescope,
// the locked sea-chest, the great lamp, Mara the keeper, and the dialogue and
// inventory bars. No image, font or sound is ever loaded from a file.

import { FIELD, FONT, HOTSPOTS, ITEMS, PALETTE, TASKS, UI_FONT } from './config.js';
import { SCREEN_END, SCREEN_TITLE, taskStates } from './state.js';

/** Seeded rain: the same seed and clock always draw the same drops. */
function rainDrops(seed, t, count) {
  const drops = [];
  let s = seed;
  const next = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  for (let i = 0; i < count; i += 1) {
    const x = next() * FIELD.width;
    const y = ((next() * FIELD.height + t * 420) % (FIELD.height + 40)) - 20;
    drops.push({ x, y, len: 14 + next() * 18, fast: next() > 0.7 });
  }
  return drops;
}

/** The storm outside: bruised sky, a low sun-line, black sea, rain. */
export function drawStormSky(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, 470);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.55, PALETTE.skyMid);
  sky.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, FIELD.width, 470);
  // A torn band of storm light on the horizon.
  ctx.fillStyle = 'rgba(233, 178, 106, 0.5)';
  ctx.fillRect(0, 428, FIELD.width, 10);
  ctx.fillStyle = 'rgba(233, 178, 106, 0.25)';
  ctx.fillRect(0, 438, FIELD.width, 22);
  // The sea, with long rolling swells.
  const sea = ctx.createLinearGradient(0, 460, 0, 560);
  sea.addColorStop(0, '#2c4266');
  sea.addColorStop(1, PALETTE.sea);
  ctx.fillStyle = sea;
  ctx.fillRect(0, 460, FIELD.width, 100);
  ctx.strokeStyle = 'rgba(214, 228, 245, 0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row += 1) {
    ctx.beginPath();
    for (let x = 0; x <= FIELD.width; x += 32) {
      const y = 478 + row * 18 + Math.sin((x + t * 60 + row * 90) * 0.012) * 5;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // The freighter Marisol, a small dark hull with two lights, once spotted.
  // She sits inside the right-hand window's arch (950..1170).
  ctx.fillStyle = '#10141c';
  ctx.fillRect(985, 452, 120, 14);
  ctx.fillRect(1010, 438, 34, 14);
  ctx.fillStyle = '#ffd76a';
  ctx.fillRect(1017, 442, 4, 4);
  ctx.fillRect(1053, 442, 4, 4);
  // Rain over everything outside.
  ctx.strokeStyle = 'rgba(200, 215, 235, 0.4)';
  ctx.lineWidth = 1;
  for (const drop of rainDrops(7, t, 90)) {
    ctx.beginPath();
    ctx.moveTo(drop.x, drop.y);
    ctx.lineTo(drop.x - 4, drop.y + drop.len);
    ctx.stroke();
  }
}

/** One arched window's subpath, added to the path already begun by the caller. */
export function windowPath(ctx, wx) {
  ctx.moveTo(wx, 470);
  ctx.lineTo(wx, 140);
  ctx.quadraticCurveTo(wx + 110, 40, wx + 220, 140);
  ctx.lineTo(wx + 220, 470);
  ctx.closePath();
}

/** The storm, clipped so it only shows through the three arched windows. */
export function drawStormInWindows(ctx, t) {
  ctx.save();
  ctx.beginPath();
  for (const wx of [150, 560, 950]) windowPath(ctx, wx);
  ctx.clip();
  drawStormSky(ctx, t);
  ctx.restore();
  // Brass trim around each arch.
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 6;
  for (const wx of [150, 560, 950]) {
    ctx.beginPath();
    windowPath(ctx, wx);
    ctx.stroke();
  }
}
/** Stone walls, wooden floor and the arched window frames of the lamp room. */
export function drawLampRoom(ctx) {
  ctx.fillStyle = PALETTE.wall;
  ctx.fillRect(0, 0, FIELD.width, 560);
  ctx.fillStyle = PALETTE.wallDark;
  ctx.fillRect(0, 0, 90, 560);
  ctx.fillRect(1190, 0, 90, 560);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let y = 0; y < 560; y += 56) {
    ctx.fillRect(0, y, FIELD.width, 2);
  }
  // Arched window openings onto the storm: dark glass until the storm is painted in.
  for (const wx of [150, 560, 950]) {
    ctx.fillStyle = '#141a26';
    ctx.beginPath();
    windowPath(ctx, wx);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.floor;
  ctx.fillRect(0, 560, FIELD.width, 160);
  ctx.fillStyle = PALETTE.floorDark;
  for (let y = 584; y < 720; y += 34) ctx.fillRect(0, y, FIELD.width, 3);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, 556, FIELD.width, 6);
}

/** The great lamp on its pedestal: cold grey glass, or warm flame and beam. */
export function drawGreatLamp(ctx, game, t) {
  const cx = 640;
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(cx - 70, 470, 140, 24);
  ctx.fillRect(cx - 46, 494, 92, 66);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(cx - 58, 410, 116, 60);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(cx - 58, 410, 116, 8);
  ctx.fillRect(cx - 58, 462, 116, 8);
  // Glass panels.
  ctx.fillStyle = game.lampLit ? PALETTE.lampGlass : '#6b7280';
  ctx.beginPath();
  ctx.moveTo(cx - 52, 410);
  ctx.lineTo(cx - 34, 330);
  ctx.lineTo(cx + 34, 330);
  ctx.lineTo(cx + 52, 410);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, 330);
  ctx.lineTo(cx, 410);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - 52, 370);
  ctx.lineTo(cx + 52, 370);
  ctx.stroke();
  if (game.lampLit) {
    // Flame with a slow flicker, and the beam sweeping the storm.
    const flick = Math.sin(t * 7) * 4 + Math.sin(t * 13) * 2;
    const glow = ctx.createRadialGradient(cx, 380, 4, cx, 380, 130);
    glow.addColorStop(0, 'rgba(255, 190, 80, 0.55)');
    glow.addColorStop(1, 'rgba(255, 190, 80, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 140, 240, 280, 280);
    ctx.fillStyle = PALETTE.flame;
    ctx.beginPath();
    ctx.ellipse(cx, 378 + flick * 0.4, 13, 26 + flick, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.flameCore;
    ctx.beginPath();
    ctx.ellipse(cx, 384, 6, 13 + flick * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    if (game.beaconLit) {
      const angle = -0.5 + Math.sin(t * 0.5) * 0.35;
      ctx.save();
      ctx.translate(cx, 370);
      ctx.rotate(angle);
      ctx.fillStyle = PALETTE.beam;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(560, -90);
      ctx.lineTo(560, 90);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  } else {
    ctx.fillStyle = '#4b5563';
    ctx.font = `600 13px ${UI_FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('COLD — NO OIL', cx, 300);
  }
  // Brass crown and finial.
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.moveTo(cx - 40, 330);
  ctx.lineTo(cx - 28, 300);
  ctx.lineTo(cx + 28, 300);
  ctx.lineTo(cx + 40, 330);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, 292, 8, 0, Math.PI * 2);
  ctx.fill();
}

/** The brass telescope on its tripod, aimed out of the right window. */
export function drawTelescope(ctx, game, t) {
  ctx.strokeStyle = '#5a4632';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(1090, 460);
  ctx.lineTo(1060, 560);
  ctx.moveTo(1090, 460);
  ctx.lineTo(1120, 560);
  ctx.moveTo(1090, 460);
  ctx.lineTo(1090, 560);
  ctx.stroke();
  ctx.save();
  ctx.translate(1090, 400);
  ctx.rotate(-0.5 + (game.seenShip ? 0.06 : 0));
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(-90, -16, 150, 32);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(-100, -20, 22, 40);
  ctx.fillStyle = '#2c3e57';
  ctx.beginPath();
  ctx.arc(62, 0, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9fc3e8';
  ctx.beginPath();
  ctx.arc(62, 0, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (game.seenShip) {
    ctx.fillStyle = 'rgba(255, 215, 106, 0.9)';
    ctx.font = `600 13px ${UI_FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('THE MARISOL — SPOTTED', 1090, 245);
  }
}

/** The sea-chest: banded oak, locked, or open with the logbook showing. */
export function drawSeaChest(ctx, game) {
  const x = 120;
  const y = 470;
  ctx.fillStyle = '#6b4a26';
  ctx.fillRect(x, y, 220, 100);
  ctx.fillStyle = '#7d5730';
  ctx.fillRect(x, y, 220, 26);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(x + 24, y, 14, 100);
  ctx.fillRect(x + 182, y, 14, 100);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(x + 100, y + 8, 20, 26);
  if (game.chestOpen) {
    ctx.fillStyle = '#3a2c1c';
    ctx.fillRect(x + 8, y + 30, 204, 20);
    ctx.fillStyle = PALETTE.parchment;
    ctx.fillRect(x + 60, y - 8, 100, 34);
    ctx.strokeStyle = '#8a6d3b';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 60, y - 8, 100, 34);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `13px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('THE LOGBOOK', x + 110, y + 14);
    if (game.logRead) {
      ctx.fillStyle = 'rgba(255, 215, 106, 0.9)';
      ctx.font = `600 12px ${UI_FONT}`;
      ctx.fillText('READ ✓', x + 110, y - 16);
    }
  } else {
    ctx.fillStyle = '#2b2118';
    ctx.beginPath();
    ctx.arc(x + 110, y + 22, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.font = `600 12px ${UI_FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('LOCKED', x + 110, y + 118);
  }
}

/** Mara the keeper: oilskin coat, brass lantern, hair in the wind. */
export function drawMara(ctx, game, t) {
  const x = game.maraX;
  const bob = Math.sin(t * 2) * 1.5;
  const walk = Math.abs(game.maraTargetX - game.maraX) > 2 ? Math.sin(t * 10) * 3 : 0;
  ctx.save();
  ctx.translate(x, 0);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 556, 46, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  // Coat.
  ctx.fillStyle = '#7a2e2e';
  ctx.beginPath();
  ctx.moveTo(-26, 556);
  ctx.lineTo(-18, 452 + bob);
  ctx.lineTo(18, 452 + bob);
  ctx.lineTo(26, 556);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5e2222';
  ctx.fillRect(-26, 500, 52, 8);
  // Head and hair.
  ctx.fillStyle = '#e8b98d';
  ctx.beginPath();
  ctx.arc(0, 428 + bob, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2418';
  ctx.beginPath();
  ctx.arc(0, 422 + bob, 21, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-21, 422 + bob, 8, 26);
  // Arm holding the lantern out.
  ctx.strokeStyle = '#7a2e2e';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(8 * game.maraFacing, 470 + bob);
  ctx.lineTo(34 * game.maraFacing, 492 + bob + walk);
  ctx.stroke();
  // Brass lantern with a small warm flame.
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(30 * game.maraFacing - 8, 486 + bob + walk, 16, 22);
  ctx.fillStyle = PALETTE.flame;
  ctx.beginPath();
  ctx.arc(30 * game.maraFacing, 497 + bob + walk, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** A hotspot's pulsing gold frame, number badge and label. */
export function drawHotspotFrames(ctx, game, t) {
  const pulse = 0.55 + Math.sin(t * 3) * 0.25;
  HOTSPOTS.forEach((spot, index) => {
    const active = game.hoverHotspot === spot.id || game.focusedHotspot === index;
    ctx.save();
    ctx.strokeStyle = active ? PALETTE.hotspot : `rgba(255, 215, 106, ${pulse})`;
    ctx.lineWidth = active ? 4 : 2.5;
    ctx.setLineDash([10, 7]);
    ctx.strokeRect(spot.x, spot.y, spot.w, spot.h);
    ctx.setLineDash([]);
    // Number badge.
    ctx.fillStyle = active ? PALETTE.hotspot : 'rgba(20, 16, 10, 0.8)';
    ctx.beginPath();
    ctx.arc(spot.x + 16, spot.y + 16, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = active ? '#2b2118' : PALETTE.hotspot;
    ctx.font = `700 14px ${UI_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(index + 1), spot.x + 16, spot.y + 17);
    ctx.textBaseline = 'alphabetic';
    // Label plate under the frame.
    ctx.fillStyle = 'rgba(20, 16, 10, 0.78)';
    ctx.font = `600 13px ${UI_FONT}`;
    const labelWidth = ctx.measureText(spot.label).width + 22;
    ctx.fillRect(spot.x + spot.w / 2 - labelWidth / 2, spot.y + spot.h + 6, labelWidth, 24);
    ctx.fillStyle = PALETTE.text;
    ctx.fillText(spot.label, spot.x + spot.w / 2, spot.y + spot.h + 23);
    ctx.restore();
  });
}

/** The objective tracker across the top: three tasks, checked as they land. */
export function drawObjectiveTracker(ctx, game) {
  ctx.fillStyle = 'rgba(20, 16, 10, 0.72)';
  ctx.fillRect(0, 0, FIELD.width, 44);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `700 15px ${UI_FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('THE LIGHTHOUSE KEEPER’S LAST NIGHT', 18, 28);
  const states = taskStates(game);
  let x = 560;
  TASKS.forEach((task, index) => {
    const done = states[index];
    ctx.fillStyle = done ? '#8fd694' : PALETTE.muted;
    ctx.font = `600 13px ${UI_FONT}`;
    const mark = done ? '✓ ' : '○ ';
    ctx.fillText(mark + task, x, 28);
    x += ctx.measureText(mark + task).width + 28;
  });
}

/** The dialogue bar: who speaks, and the line itself. */
export function drawDialogueBar(ctx, game) {
  ctx.fillStyle = PALETTE.parchment;
  ctx.fillRect(40, 596, 1200, 44);
  ctx.fillStyle = PALETTE.parchmentDark;
  ctx.fillRect(40, 596, 1200, 4);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `700 13px ${UI_FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText(game.speaker, 58, 613);
  ctx.font = `italic 17px ${FONT}`;
  ctx.fillText(game.dialogue, 58, 634);
}

/** The inventory strip: two painted objects, click to select, keys 1 and 2. */
export function drawInventoryStrip(ctx, game) {
  ctx.fillStyle = 'rgba(20, 16, 10, 0.8)';
  ctx.fillRect(430, 648, 420, 60);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `700 12px ${UI_FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 446, 668);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `12px ${UI_FONT}`;
  ctx.fillText('click item, then hotspot', 446, 688);
  ITEMS.forEach((item, index) => {
    const x = 600 + index * 110;
    const selected = game.selectedItem === item.id;
    ctx.fillStyle = selected ? 'rgba(255, 215, 106, 0.35)' : 'rgba(255,255,255,0.07)';
    ctx.strokeStyle = selected ? PALETTE.hotspot : 'rgba(255,255,255,0.3)';
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.beginPath();
    ctx.roundRect(x, 652, 96, 52, 8);
    ctx.fill();
    ctx.stroke();
    if (item.id === 'key') drawBrassKeyIcon(ctx, x + 48, 668);
    else drawOilCanIcon(ctx, x + 48, 668);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `600 12px ${UI_FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(item.name, x + 48, 698);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `11px ${UI_FONT}`;
    ctx.fillText(`[${index + 1}]`, x + 86, 662);
  });
}

/** The brass key, drawn small for the inventory slot. */
export function drawBrassKeyIcon(ctx, x, y) {
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x, y - 6, 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x, y + 2);
  ctx.lineTo(x, y + 14);
  ctx.moveTo(x, y + 10);
  ctx.lineTo(x + 8, y + 10);
  ctx.moveTo(x, y + 14);
  ctx.lineTo(x + 8, y + 14);
  ctx.stroke();
}

/** The oil can, drawn small for the inventory slot. */
export function drawOilCanIcon(ctx, x, y) {
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(x - 10, y - 8, 20, 18);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(x - 10, y + 10, 20, 4);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 10, y - 4);
  ctx.lineTo(x + 18, y - 12);
  ctx.stroke();
}

/** The title screen over the painted room — the bars stay uncovered. */
export function drawTitleScreen(ctx, game, t) {
  ctx.fillStyle = 'rgba(10, 12, 22, 0.55)';
  ctx.fillRect(0, 44, FIELD.width, 552);
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = `700 54px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('The Lighthouse Keeper’s', FIELD.width / 2, 250);
  ctx.fillText('Last Night', FIELD.width / 2, 315);
  ctx.fillStyle = PALETTE.hotspot;
  ctx.font = `italic 20px ${FONT}`;
  ctx.fillText('One storm. One lamp. One ship that must not hit the rocks.', FIELD.width / 2, 360);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `600 17px ${UI_FONT}`;
  const blink = 0.6 + Math.sin(t * 4) * 0.4;
  ctx.globalAlpha = blink;
  ctx.fillText('— Click anywhere to begin —', FIELD.width / 2, 420);
  ctx.globalAlpha = 1;
  ctx.font = `14px ${UI_FONT}`;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText('Click hotspots to inspect them · Click an inventory item, then a hotspot, to use it', FIELD.width / 2, 470);
  ctx.fillText('Keys: 1 / 2 select items · Tab cycles hotspots · Enter uses · Esc puts an item away', FIELD.width / 2, 494);
}

/** The ending: the beam is lit, the ship turns, the night is won. */
export function drawEndScreen(ctx, game) {
  ctx.fillStyle = 'rgba(10, 14, 8, 0.6)';
  ctx.fillRect(0, 44, FIELD.width, 552);
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = `700 48px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('THE LIGHT BURNS', FIELD.width / 2, 250);
  ctx.fillStyle = PALETTE.hotspot;
  ctx.font = `italic 21px ${FONT}`;
  ctx.fillText('The Marisol turns for open water. Dawn will find the light still burning.', FIELD.width / 2, 300);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `600 17px ${UI_FONT}`;
  const minutes = Math.floor(game.finishedSeconds / 60);
  const seconds = game.finishedSeconds % 60;
  ctx.fillText(`Finished in ${minutes}:${String(seconds).padStart(2, '0')} · ${game.clicks} clicks`, FIELD.width / 2, 350);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `14px ${UI_FONT}`;
  ctx.fillText('Press R to keep another night — the storm never really ends.', FIELD.width / 2, 395);
}

/** Paint one whole frame: room, storm, hotspots, Mara, bars, and any overlay. */
export function drawFrame(ctx, game, t) {
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  drawLampRoom(ctx);
  drawStormInWindows(ctx, t);
  // The storm shows through the window arches; the room frames it.
  drawGreatLamp(ctx, game, t);
  drawTelescope(ctx, game, t);
  drawSeaChest(ctx, game);
  drawMara(ctx, game, t);
  drawHotspotFrames(ctx, game, t);
  drawObjectiveTracker(ctx, game);
  drawDialogueBar(ctx, game);
  drawInventoryStrip(ctx, game);
  if (game.screen === SCREEN_TITLE) drawTitleScreen(ctx, game, t);
  else if (game.screen === SCREEN_END) drawEndScreen(ctx, game);
}
