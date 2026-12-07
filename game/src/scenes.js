// scenes.js: the two rooms of the game — the keeper's cottage below and
// the lantern room above — each with its painted background and its
// hotspots: where they are, what they are called, and where Mara walks to.

import { PALETTE, VIEW } from './config.js';
import { SCENES } from './state.js';
import {
  drawChest, drawFireplace, drawGreatLamp, drawLantern, drawPortrait,
  drawRadio, drawTowerDoor, flame, glow, grain, rain, roundRect,
  stoneWall, stormSea, woodFloor,
} from './art.js';

/**
 * A hotspot: the rectangle the mouse tests, the label the cursor shows,
 * and the spot on the floor Mara walks to before she acts.
 */
function hotspot(id, x, y, w, h, label, verb, walkX) {
  return { id, x, y, w, h, label, verb, walkX };
}

// ---------------------------------------------------------------- cottage

function paintCottage(ctx, state, t) {
  const f = state.flags;
  // The room is cold and blue until the lantern is lit, then warm.
  const warmth = f.lanternLit ? 1 : 0;
  stoneWall(ctx, 5, 0, 592);
  woodFloor(ctx, 6, 592);

  // Ceiling beam the lantern hangs from.
  ctx.fillStyle = '#241a10';
  ctx.fillRect(0, 52, VIEW.width, 16);

  // The round window: storm sea, rain, and — once the lamp burns — the
  // ship's lights glinting through the dark.
  ctx.save();
  ctx.beginPath();
  ctx.arc(210, 220, 110, 0, Math.PI * 2);
  ctx.clip();
  stormSea(ctx, 100, 110, 220, 220, t, true);
  rain(ctx, 100, 110, 220, 220, t, 11);
  ctx.restore();
  ctx.strokeStyle = '#1c1a16';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(210, 220, 110, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(210, 110);
  ctx.lineTo(210, 330);
  ctx.moveTo(100, 220);
  ctx.lineTo(320, 220);
  ctx.stroke();
  // A flash of lightning, now and then, lights the whole window.
  const flash = Math.sin(t * 0.00021) > 0.985 ? 0.25 : 0;
  if (flash) {
    ctx.save();
    ctx.globalAlpha = flash;
    ctx.fillStyle = '#cfe4ff';
    ctx.beginPath();
    ctx.arc(210, 220, 108, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // The cold fireplace under the window.
  drawFireplace(ctx, 120, 400, 200, 190);

  // The rug Pip sleeps on.
  ctx.fillStyle = '#7a2e2e';
  ctx.beginPath();
  ctx.ellipse(960, 612, 130, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(960, 612, 108, 17, 0, 0, Math.PI * 2);
  ctx.stroke();

  // The radio's desk, the chest, the hanging lantern, the tower door.
  drawRadio(ctx, 440, 470, 150, 84);
  drawChest(ctx, 650, 500, 200, 92, f.chestOpen);
  drawLantern(ctx, 900, 250, f.lanternLit, t);
  drawTowerDoor(ctx, 1110, 200, 130, 392, f.doorOpen);

  // Warmth: when the lantern burns, the whole room leans gold.
  if (warmth) {
    ctx.save();
    ctx.globalAlpha = 0.12;
    const g = ctx.createRadialGradient(900, 250, 0, 900, 250, 700);
    g.addColorStop(0, '#ffb347');
    g.addColorStop(1, 'rgba(255,179,71,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.restore();
  }

  grain(ctx, 7);
}

const COTTAGE_HOTSPOTS = [
  hotspot('window', 100, 110, 220, 220, 'Round Window', 'Look at', 300),
  hotspot('fireplace', 120, 400, 200, 192, 'Fireplace', 'Look at', 220),
  hotspot('radio', 426, 420, 178, 140, 'Radio', 'Look at', 515),
  hotspot('chest', 650, 500, 200, 92, 'Sea-Chest', 'Open', 750),
  hotspot('lantern', 860, 150, 80, 190, 'Brass Lantern', 'Use', 900),
  hotspot('pip', 900, 556, 120, 70, 'Pip the cat', 'Talk to', 880),
  hotspot('door', 1110, 200, 130, 392, 'Tower Door', 'Open', 1060),
];

// ---------------------------------------------------------------- lantern room

function paintLanternRoom(ctx, state, t) {
  const f = state.flags;
  stoneWall(ctx, 9, 0, 600);
  woodFloor(ctx, 10, 600);

  // The great round window: the whole storm sea, the ship out there.
  ctx.save();
  ctx.beginPath();
  ctx.arc(640, 260, 190, 0, Math.PI * 2);
  ctx.clip();
  stormSea(ctx, 450, 70, 380, 380, t, true);
  rain(ctx, 450, 70, 380, 380, t, 13);
  ctx.restore();
  ctx.strokeStyle = '#1c1a16';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(640, 260, 190, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 5;
  for (let i = 0; i < 3; i += 1) {
    const a = (i * Math.PI) / 3;
    ctx.beginPath();
    ctx.moveTo(640 - Math.cos(a) * 190, 260 - Math.sin(a) * 190);
    ctx.lineTo(640 + Math.cos(a) * 190, 260 + Math.sin(a) * 190);
    ctx.stroke();
  }

  // One small side window for depth, on the right; the left wall holds
  // Ansel's portrait instead.
  const sx = 1100;
  ctx.save();
  ctx.beginPath();
  ctx.arc(sx, 240, 62, 0, Math.PI * 2);
  ctx.clip();
  stormSea(ctx, sx - 62, 178, 124, 124, t, false);
  ctx.restore();
  ctx.strokeStyle = '#1c1a16';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(sx, 240, 62, 0, Math.PI * 2);
  ctx.stroke();

  // Ansel's portrait on the left wall.
  drawPortrait(ctx, 90, 130, 110, 150);

  // The great lamp, centre stage, and its crank on the right.
  drawGreatLamp(ctx, 640, 330, f.lampLit, f.crankTurned, t);
  // Crank.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(1010, 470, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 6;
  const crankAngle = f.crankTurned ? t * 0.0004 : 0.6;
  ctx.beginPath();
  ctx.moveTo(1010, 470);
  ctx.lineTo(1010 + Math.cos(crankAngle) * 40, 470 + Math.sin(crankAngle) * 40);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(1010 + Math.cos(crankAngle) * 40, 470 + Math.sin(crankAngle) * 40, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9a86a';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('crank', 1010, 520);

  // When the lamp burns, its beam paints the floor gold.
  if (f.lampLit) {
    ctx.save();
    ctx.globalAlpha = 0.14;
    const g = ctx.createLinearGradient(640, 200, 640, 720);
    g.addColorStop(0, '#ffd27a');
    g.addColorStop(1, 'rgba(255,210,120,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.restore();
  }

  grain(ctx, 9);
}

const LANTERN_HOTSPOTS = [
  hotspot('seawindow', 450, 70, 380, 380, 'Storm Window', 'Look at', 640),
  hotspot('portrait', 84, 124, 122, 190, 'Old Keeper Ansel', 'Look at', 220),
  hotspot('greatlamp', 540, 210, 200, 240, 'Great Lamp', 'Use', 640),
  hotspot('crank', 960, 420, 100, 100, 'Lens Crank', 'Turn', 940),
];

export const SCENE_DEFS = {
  [SCENES.COTTAGE]: { paint: paintCottage, hotspots: COTTAGE_HOTSPOTS, floorY: 592 },
  [SCENES.LANTERN]: { paint: paintLanternRoom, hotspots: LANTERN_HOTSPOTS, floorY: 600 },
};
