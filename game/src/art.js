// art.js: the painted look. Every background and object is drawn in code —
// layered gradients, seeded stone and wood, rain, lamplight — so the game
// ships no image files and every screenshot is a render of this code.

import { PALETTE, RAIN_COUNT, VIEW } from './config.js';
import { mulberry32 } from './random.js';

// A small seeded noise tile, drawn faintly over a scene for a painted grain.
let grainTile = null;
export function grain(ctx, seed = 7) {
  if (!grainTile) {
    grainTile = document.createElement('canvas');
    grainTile.width = 160;
    grainTile.height = 160;
    const g = grainTile.getContext('2d');
    const rng = mulberry32(seed);
    for (let i = 0; i < 900; i += 1) {
      const v = Math.floor(rng() * 255);
      g.fillStyle = `rgba(${v},${v},${v},0.05)`;
      g.fillRect(Math.floor(rng() * 160), Math.floor(rng() * 160), 2, 2);
    }
  }
  ctx.save();
  ctx.globalAlpha = 0.5;
  const pattern = ctx.createPattern(grainTile, 'repeat');
  ctx.fillStyle = pattern;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.restore();
}

/** A soft radial glow, the game's one warm light against the storm. */
export function glow(ctx, x, y, radius, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
}

/** A candle flame: a teardrop that leans and flickers with time `t`. */
export function flame(ctx, x, y, scale, t) {
  const flick = Math.sin(t * 0.011 + x) * 0.12 + Math.sin(t * 0.023) * 0.06;
  const w = 9 * scale;
  const h = 24 * scale;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(flick * 0.4);
  const g = ctx.createLinearGradient(0, 0, 0, -h);
  g.addColorStop(0, '#ff7a2f');
  g.addColorStop(0.55, '#ffb347');
  g.addColorStop(1, '#fff3c4');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, -h);
  ctx.bezierCurveTo(w, -h * 0.55, w * 0.8, 0, 0, 0);
  ctx.bezierCurveTo(-w * 0.8, 0, -w, -h * 0.55, 0, -h);
  ctx.fill();
  ctx.restore();
}

/** A stone wall: a dark gradient, then seeded stones with soft mortar. */
export function stoneWall(ctx, seed, top, bottom) {
  const g = ctx.createLinearGradient(0, top, 0, bottom);
  g.addColorStop(0, PALETTE.wallStone);
  g.addColorStop(1, PALETTE.wallStoneDark);
  ctx.fillStyle = g;
  ctx.fillRect(0, top, VIEW.width, bottom - top);
  const rng = mulberry32(seed);
  const rows = 7;
  const rowH = (bottom - top) / rows;
  for (let r = 0; r < rows; r += 1) {
    let x = -((r % 2) * 60);
    while (x < VIEW.width) {
      const w = 90 + rng() * 90;
      const shade = 38 + Math.floor(rng() * 26);
      ctx.fillStyle = `rgb(${shade + 8},${shade + 10},${shade + 18})`;
      roundRect(ctx, x + 3, top + r * rowH + 3, w - 6, rowH - 6, 10);
      ctx.fill();
      x += w;
    }
  }
}

/** A wooden plank floor with grain lines. */
export function woodFloor(ctx, seed, top) {
  const rng = mulberry32(seed);
  const g = ctx.createLinearGradient(0, top, 0, VIEW.height);
  g.addColorStop(0, PALETTE.wood);
  g.addColorStop(1, PALETTE.woodDark);
  ctx.fillStyle = g;
  ctx.fillRect(0, top, VIEW.width, VIEW.height - top);
  for (let p = 0; p < 5; p += 1) {
    const y = top + (p * (VIEW.height - top)) / 5;
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW.width, y);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,220,170,0.08)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 6; i += 1) {
      const gy = y + 6 + rng() * ((VIEW.height - top) / 5 - 12);
      ctx.beginPath();
      ctx.moveTo(rng() * 300, gy);
      ctx.bezierCurveTo(400, gy + 3, 800, gy - 3, VIEW.width, gy);
      ctx.stroke();
    }
  }
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, top, VIEW.width, 4);
}

/** Rain streaks inside a rectangle, a deterministic function of time `t`. */
export function rain(ctx, x, y, w, h, t, seed = 11) {
  const rng = mulberry32(seed);
  const drops = [];
  for (let i = 0; i < RAIN_COUNT; i += 1) {
    drops.push({ x: rng() * w, y: rng() * h, len: 10 + rng() * 14, speed: 0.35 + rng() * 0.3 });
  }
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.strokeStyle = 'rgba(180,210,240,0.5)';
  ctx.lineWidth = 1.5;
  for (const d of drops) {
    const yy = (d.y + t * d.speed) % h;
    const xx = d.x - ((t * d.speed * 0.18) % (w + 40));
    ctx.beginPath();
    ctx.moveTo(x + xx, y + yy);
    ctx.lineTo(x + xx - 3, y + yy + d.len);
    ctx.stroke();
  }
  ctx.restore();
}

/** The storm sea through a window: dark waves, white teeth, a far light. */
export function stormSea(ctx, x, y, w, h, t, showShip) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#0a1626');
  g.addColorStop(0.55, PALETTE.stormSea);
  g.addColorStop(1, '#0d2036');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  // Moonlit wave lines, drifting with time.
  ctx.strokeStyle = 'rgba(140,180,220,0.28)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 5; row += 1) {
    const wy = y + h * 0.45 + row * ((h * 0.55) / 5);
    const drift = ((t * 0.02 + row * 137) % 240) - 120;
    ctx.beginPath();
    for (let px = x - 120; px <= x + w + 120; px += 24) {
      const yy = wy + Math.sin((px + drift) * 0.03 + row) * 4;
      if (px === x - 120) ctx.moveTo(px, yy);
      else ctx.lineTo(px, yy);
    }
    ctx.stroke();
  }
  // Whitecaps.
  ctx.fillStyle = 'rgba(220,235,250,0.5)';
  const rng = mulberry32(23);
  for (let i = 0; i < 14; i += 1) {
    const cx = x + rng() * w;
    const cy = y + h * 0.5 + rng() * h * 0.45;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 8 + rng() * 14, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (showShip) {
    // The Meridian Star: a small dark hull with three warm lights, far out.
    const sx = x + w * 0.62;
    const sy = y + h * 0.62 + Math.sin(t * 0.0012) * 3;
    ctx.fillStyle = '#05080f';
    ctx.beginPath();
    ctx.moveTo(sx - 34, sy);
    ctx.lineTo(sx + 34, sy);
    ctx.lineTo(sx + 26, sy + 10);
    ctx.lineTo(sx - 26, sy + 10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#05080f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx, sy - 26);
    ctx.stroke();
    for (let i = -1; i <= 1; i += 1) {
      glow(ctx, sx + i * 18, sy - 4, 12, '#ffd27a', 0.9);
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.arc(sx + i * 18, sy - 4, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** A rounded rectangle path, for stones, chests and the like. */
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** The hanging brass lantern: dark and cold, or lit and gold. */
export function drawLantern(ctx, x, y, lit, t) {
  // Chain from the ceiling beam.
  ctx.strokeStyle = '#1c1a16';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, 60);
  ctx.lineTo(x, y - 46);
  ctx.stroke();
  if (lit) glow(ctx, x, y, 190, PALETTE.lampGlow, 0.5);
  // Brass cap and base.
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.moveTo(x - 16, y - 46);
  ctx.lineTo(x + 16, y - 46);
  ctx.lineTo(x + 10, y - 34);
  ctx.lineTo(x - 10, y - 34);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brassDark ?? '#8a6a25';
  ctx.beginPath();
  ctx.moveTo(x - 18, y + 34);
  ctx.lineTo(x + 18, y + 34);
  ctx.lineTo(x + 12, y + 44);
  ctx.lineTo(x - 12, y + 44);
  ctx.closePath();
  ctx.fill();
  // Glass: dark blue when cold, warm gold when lit.
  const g = ctx.createLinearGradient(x - 16, y - 34, x + 16, y + 34);
  if (lit) {
    g.addColorStop(0, '#ffe9a8');
    g.addColorStop(1, '#ff9a3c');
  } else {
    g.addColorStop(0, '#1d2c40');
    g.addColorStop(1, '#0e1826');
  }
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x - 16, y - 34);
  ctx.lineTo(x + 16, y - 34);
  ctx.lineTo(x + 18, y + 34);
  ctx.lineTo(x - 18, y + 34);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3a2f16';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y - 34);
  ctx.lineTo(x, y + 34);
  ctx.stroke();
  if (lit) flame(ctx, x, y + 12, 0.9, t);
}

/** The locked sea-chest, its brass bands and keyhole. */
export function drawChest(ctx, x, y, w, h, open) {
  ctx.fillStyle = PALETTE.woodDark;
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.wood;
  roundRect(ctx, x + 4, y + 4, w - 8, h * 0.45, 6);
  ctx.fill();
  // Brass bands.
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(x + w * 0.18, y, 10, h);
  ctx.fillRect(x + w * 0.76, y, 10, h);
  // Lid: open or shut.
  if (open) {
    ctx.save();
    ctx.translate(x + 4, y + 4);
    ctx.rotate(-0.9);
    ctx.fillStyle = PALETTE.woodLight;
    roundRect(ctx, 0, -h * 0.42, w - 8, h * 0.45, 6);
    ctx.fill();
    ctx.restore();
    glow(ctx, x + w / 2, y + h * 0.4, 60, '#ffd27a', 0.35);
  } else {
    ctx.fillStyle = PALETTE.brassBright;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h * 0.52, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c1a16';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h * 0.52, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The radio on its little desk, with a dial that glows faintly. */
export function drawRadio(ctx, x, y, w, h) {
  // Desk.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x - 14, y + h - 8, w + 28, 10);
  ctx.fillRect(x + 8, y + h + 2, 8, 64);
  ctx.fillRect(x + w - 16, y + h + 2, 8, 64);
  // Cabinet.
  ctx.fillStyle = '#5a3a22';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.fillStyle = '#7a5230';
  roundRect(ctx, x + 6, y + 6, w - 12, h - 12, 6);
  ctx.fill();
  // Speaker grille.
  ctx.fillStyle = '#2e1d10';
  ctx.beginPath();
  ctx.arc(x + w * 0.3, y + h * 0.5, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,170,0.25)';
  ctx.lineWidth = 1;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.arc(x + w * 0.3, y + h * 0.5, 6 + Math.abs(i) * 5, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Dial, faintly lit.
  ctx.fillStyle = '#f3e5c3';
  roundRect(ctx, x + w * 0.58, y + h * 0.28, w * 0.32, h * 0.44, 4);
  ctx.fill();
  ctx.strokeStyle = '#8a6a25';
  ctx.beginPath();
  ctx.moveTo(x + w * 0.62, y + h * 0.5);
  ctx.lineTo(x + w * 0.86, y + h * 0.5);
  ctx.stroke();
  // Aerial.
  ctx.strokeStyle = '#c8c8c8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.8, y);
  ctx.lineTo(x + w * 1.05, y - 52);
  ctx.stroke();
}

/** The cold fireplace: dark mouth, a few grey stones, no fire. */
export function drawFireplace(ctx, x, y, w, h) {
  ctx.fillStyle = '#24262e';
  roundRect(ctx, x, y, w, h, 6);
  ctx.fill();
  ctx.fillStyle = '#101018';
  roundRect(ctx, x + 18, y + h * 0.35, w - 36, h * 0.6, 4);
  ctx.fill();
  // Grey ash and two dead logs.
  ctx.fillStyle = '#4a4a48';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.5, y + h * 0.88, w * 0.32, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#241a10';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.3, y + h * 0.85);
  ctx.lineTo(x + w * 0.7, y + h * 0.78);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + w * 0.32, y + h * 0.78);
  ctx.lineTo(x + w * 0.68, y + h * 0.86);
  ctx.stroke();
  // Mantel with a candle, unlit.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x - 8, y - 12, w + 16, 14);
  ctx.fillStyle = '#e8ddc0';
  ctx.fillRect(x + w * 0.68, y - 34, 8, 22);
}

/** The tower door: tall, arched, brass-handled, shut or open. */
export function drawTowerDoor(ctx, x, y, w, h, open) {
  ctx.fillStyle = '#241a10';
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 70);
  ctx.quadraticCurveTo(x + w / 2, y - 30, x + w, y + 70);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
  if (open) {
    // Warm stair light spills out of the open door.
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, '#ffca6a');
    g.addColorStop(1, '#7a4a12');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x + 14, y + h);
    ctx.lineTo(x + 14, y + 78);
    ctx.quadraticCurveTo(x + w / 2, y + 6, x + w - 14, y + 78);
    ctx.lineTo(x + w - 14, y + h);
    ctx.closePath();
    ctx.fill();
    glow(ctx, x + w / 2, y + h * 0.6, 130, PALETTE.lampGlow, 0.4);
    return;
  }
  ctx.fillStyle = PALETTE.wood;
  ctx.beginPath();
  ctx.moveTo(x + 10, y + h);
  ctx.lineTo(x + 10, y + 74);
  ctx.quadraticCurveTo(x + w / 2, y - 14, x + w - 10, y + 74);
  ctx.lineTo(x + w - 10, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 10 + (i * (w - 20)) / 4, y + 60);
    ctx.lineTo(x + 10 + (i * (w - 20)) / 4, y + h);
    ctx.stroke();
  }
  // Brass handle and keyhole.
  ctx.fillStyle = PALETTE.brassBright;
  ctx.beginPath();
  ctx.arc(x + w - 30, y + h * 0.55, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1a16';
  ctx.beginPath();
  ctx.arc(x + w - 30, y + h * 0.55 + 26, 3.5, 0, Math.PI * 2);
  ctx.fill();
}

/** The great lamp of the lantern room: brass, glass, dark until lit. */
export function drawGreatLamp(ctx, x, y, lit, crankTurned, t) {
  if (lit) glow(ctx, x, y, 330, PALETTE.lampGlow, 0.55);
  // Pedestal.
  ctx.fillStyle = '#1e2126';
  ctx.fillRect(x - 90, y + 120, 180, 26);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(x - 70, y + 96, 140, 26);
  // Glass housing.
  const g = ctx.createLinearGradient(x - 80, y - 90, x + 80, y + 100);
  if (lit) {
    g.addColorStop(0, '#fff3c4');
    g.addColorStop(0.5, '#ffcf6a');
    g.addColorStop(1, '#ff8a2a');
  } else {
    // Unlit, the glass is a pale steel blue, so the lamp still reads
    // against the dark sea in the window behind it.
    g.addColorStop(0, '#4a6a8a');
    g.addColorStop(1, '#1d3247');
  }
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x - 78, y + 96);
  ctx.lineTo(x - 62, y - 70);
  ctx.quadraticCurveTo(x, y - 108, x + 62, y - 70);
  ctx.lineTo(x + 78, y + 96);
  ctx.closePath();
  ctx.fill();
  // Lens ribs.
  ctx.strokeStyle = lit ? 'rgba(120,60,0,0.5)' : 'rgba(220,235,250,0.5)';
  ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + i * 26, y - 84);
    ctx.lineTo(x + i * 34, y + 92);
    ctx.stroke();
  }
  // A brass outline, so the lamp's shape holds against any background.
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x - 78, y + 96);
  ctx.lineTo(x - 62, y - 70);
  ctx.quadraticCurveTo(x, y - 108, x + 62, y - 70);
  ctx.lineTo(x + 78, y + 96);
  ctx.closePath();
  ctx.stroke();
  // Brass cap.
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.moveTo(x - 66, y - 70);
  ctx.quadraticCurveTo(x, y - 118, x + 66, y - 70);
  ctx.lineTo(x + 52, y - 52);
  ctx.quadraticCurveTo(x, y - 92, x - 52, y - 52);
  ctx.closePath();
  ctx.fill();
  if (lit) {
    flame(ctx, x, y + 30, 2.2, t);
    // The beam: a wide shaft of light out to sea, sweeping slowly.
    const sweep = Math.sin(t * 0.00035) * 0.35;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-Math.PI / 2 + sweep);
    const beam = ctx.createLinearGradient(0, 0, 0, -640);
    beam.addColorStop(0, 'rgba(255,220,140,0.55)');
    beam.addColorStop(1, 'rgba(255,220,140,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(-26, -40);
    ctx.lineTo(26, -40);
    ctx.lineTo(150, -640);
    ctx.lineTo(-150, -640);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

/** Old Keeper Ansel's portrait: a kind face in a brass frame. */
export function drawPortrait(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.brass;
  roundRect(ctx, x - 6, y - 6, w + 12, h + 12, 4);
  ctx.fill();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#2c3a4a');
  g.addColorStop(1, '#141d29');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  // Head and beard.
  ctx.fillStyle = '#d9b48f';
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h * 0.36, w * 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e8e8';
  ctx.beginPath();
  ctx.moveTo(x + w * 0.32, y + h * 0.42);
  ctx.quadraticCurveTo(x + w / 2, y + h * 0.85, x + w * 0.68, y + h * 0.42);
  ctx.quadraticCurveTo(x + w / 2, y + h * 0.55, x + w * 0.32, y + h * 0.42);
  ctx.fill();
  // Cap and coat.
  ctx.fillStyle = '#1e2c3e';
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h * 0.3, w * 0.21, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x + w * 0.22, y + h * 0.68, w * 0.56, h * 0.32);
  ctx.fillStyle = '#c9a86a';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Ansel', x + w / 2, y + h + 26);
}
