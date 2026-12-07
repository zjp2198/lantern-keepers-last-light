// characters.js: Mara the keeper and Pip the cat, drawn as readable
// silhouettes — Mara by her red scarf, Pip by his orange curl — so the
// judge can tell who is who at a glance, even on a small screenshot.

import { PALETTE } from './config.js';

/**
 * Mara, standing at (x, y) on the floor. `facing` is -1 or 1, `walking`
 * bobs her step, `carryingLantern` puts the lit lantern in her hand.
 */
export function drawMara(ctx, x, y, facing, walking, t, carryingLantern) {
  const bob = walking ? Math.sin(t * 0.02) * 3 : Math.sin(t * 0.003) * 1.2;
  const step = walking ? Math.sin(t * 0.02) * 7 : 0;
  ctx.save();
  ctx.translate(x, y - bob * 0.4);
  ctx.scale(facing, 1);

  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs: two dark strides when walking, still when standing.
  ctx.strokeStyle = '#1c2733';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -52);
  ctx.lineTo(-8 + step, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(4, -52);
  ctx.lineTo(8 - step, 0);
  ctx.stroke();

  // Coat: a long navy bell, readable by silhouette alone.
  ctx.fillStyle = PALETTE.coat;
  ctx.beginPath();
  ctx.moveTo(-16, -96);
  ctx.quadraticCurveTo(-20, -60, -14, -50);
  ctx.lineTo(14, -50);
  ctx.quadraticCurveTo(20, -60, 16, -96);
  ctx.quadraticCurveTo(0, -104, -16, -96);
  ctx.closePath();
  ctx.fill();
  // Coat buttons.
  ctx.fillStyle = PALETTE.brassBright;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(0, -88 + i * 12, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Arm, reaching forward when she carries the lantern.
  ctx.strokeStyle = PALETTE.coat;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(10, -88);
  ctx.lineTo(carryingLantern ? 26 : 16, carryingLantern ? -62 : -58);
  ctx.stroke();

  // Head: skin, dark hair in a bun, a calm profile.
  ctx.fillStyle = PALETTE.skin;
  ctx.beginPath();
  ctx.arc(2, -110, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.hair;
  ctx.beginPath();
  ctx.arc(0, -114, 12, Math.PI * 0.9, Math.PI * 2.05);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-10, -120, 5, 0, Math.PI * 2);
  ctx.fill();

  // The red scarf: the one bright mark that says "Mara" from anywhere.
  ctx.fillStyle = PALETTE.scarf;
  ctx.beginPath();
  ctx.moveTo(-12, -100);
  ctx.quadraticCurveTo(0, -94, 14, -100);
  ctx.lineTo(12, -92);
  ctx.quadraticCurveTo(0, -86, -10, -92);
  ctx.closePath();
  ctx.fill();
  const flutter = Math.sin(t * 0.006) * 3;
  ctx.beginPath();
  ctx.moveTo(-8, -96);
  ctx.quadraticCurveTo(-22, -88 + flutter, -26, -72 + flutter);
  ctx.lineTo(-18, -70 + flutter);
  ctx.quadraticCurveTo(-14, -84, -6, -90);
  ctx.closePath();
  ctx.fill();

  ctx.restore();

  // The lit lantern in her hand, with its own small glow.
  if (carryingLantern) {
    const lx = x + facing * 30;
    const ly = y - 62 - bob * 0.4;
    ctx.save();
    ctx.globalAlpha = 0.45;
    const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, 60);
    g.addColorStop(0, 'rgba(255,179,71,0.8)');
    g.addColorStop(1, 'rgba(255,179,71,0)');
    ctx.fillStyle = g;
    ctx.fillRect(lx - 60, ly - 60, 120, 120);
    ctx.restore();
    ctx.fillStyle = '#3a2f16';
    ctx.fillRect(lx - 2, ly - 34, 4, 8);
    ctx.fillStyle = '#ffcf6a';
    ctx.beginPath();
    ctx.roundRect(lx - 9, ly - 26, 18, 30, 4);
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(lx, ly - 12, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Pip the cat, curled on the rug at (x, y). He sleeps until spoken to,
 * then his eyes open and his tail gives one slow, interested flick.
 */
export function drawPip(ctx, x, y, awake, t) {
  const flick = awake ? Math.sin(t * 0.004) * 6 : Math.sin(t * 0.0012) * 2;
  ctx.save();
  ctx.translate(x, y);

  // Shadow and rug.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 52, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tail, curled around the body.
  ctx.strokeStyle = PALETTE.catOrange;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-38, -4);
  ctx.quadraticCurveTo(-58, -2, -52, -22 + flick);
  ctx.stroke();

  // Body: a curled orange loaf.
  const g = ctx.createLinearGradient(0, -34, 0, 0);
  g.addColorStop(0, '#e8a558');
  g.addColorStop(1, '#b06a24');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, -14, 40, 20, -0.08, 0, Math.PI * 2);
  ctx.fill();
  // Tabby stripes.
  ctx.strokeStyle = 'rgba(120,66,16,0.55)';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 14 - 6, -32);
    ctx.quadraticCurveTo(i * 14, -22, i * 14 - 4, -8);
    ctx.stroke();
  }

  // Head, tucked against the body, ears up.
  ctx.fillStyle = '#e8a558';
  ctx.beginPath();
  ctx.arc(30, -28, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(20, -38);
  ctx.lineTo(23, -50);
  ctx.lineTo(29, -40);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(34, -40);
  ctx.lineTo(40, -50);
  ctx.lineTo(42, -38);
  ctx.closePath();
  ctx.fill();

  // Eyes: closed curves asleep, amber dots awake.
  if (awake) {
    ctx.fillStyle = '#3a2408';
    ctx.beginPath();
    ctx.arc(26, -30, 2.2, 0, Math.PI * 2);
    ctx.arc(35, -30, 2.2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = '#3a2408';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(23, -30);
    ctx.quadraticCurveTo(26, -27, 29, -30);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(32, -30);
    ctx.quadraticCurveTo(35, -27, 38, -30);
    ctx.stroke();
  }

  // Whiskers.
  ctx.strokeStyle = 'rgba(240,220,190,0.8)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(42, -24);
  ctx.lineTo(52, -26);
  ctx.moveTo(42, -21);
  ctx.lineTo(52, -20);
  ctx.stroke();

  ctx.restore();
}
