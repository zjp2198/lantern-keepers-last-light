// render.js: one frame of the game, drawn in order — the painted scene,
// the hotspots breathing under the mouse, Mara and Pip, the inventory
// strip, the dialogue line, and the title and ending screens.

import { PALETTE, VIEW } from './config.js';
import { SCENE_DEFS } from './scenes.js';
import { SCENES, isWon, playTime } from './state.js';
import { drawMara, drawPip } from './characters.js';
import { drawInventory } from './inventory.js';
import { dialogueBoxFor } from './dialogue.js';
import { choiceRows, currentCursorLabel } from './input.js';
import { hotspotGlow } from './hotspots.js';
import { glow } from './art.js';

/**
 * Draw the whole game at time `t` (ms). `mouse` is the cursor's canvas
 * point, or null when it is off the game.
 */
export function render(ctx, state, t, mouse) {
  const scene = SCENE_DEFS[state.scene];
  scene.paint(ctx, state, t);

  // Hotspot glows: the one under the mouse bright, the rest breathing.
  for (const h of scene.hotspots) {
    const alpha = hotspotGlow(state, h, t);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = PALETTE.hotspotRing;
    ctx.lineWidth = state.hovered === h ? 3 : 2;
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(h.x + 4, h.y + 4, h.w - 8, h.h - 8);
    ctx.restore();
  }

  // Pip, asleep on his rug until Mara speaks to him.
  if (state.scene === SCENES.COTTAGE) {
    const awake = state.dialogue?.speaker === 'Pip';
    drawPip(ctx, 960, 606, awake, t);
  }

  // Mara, walking or standing, lantern in hand when she carries it.
  const carrying = state.inventory.includes('lantern');
  drawMara(ctx, state.mara.x, state.mara.y, state.mara.facing, state.mara.walkingTo !== null, t, carrying);

  // A lit lantern in Mara's hand lights the floor around her.
  if (carrying) glow(ctx, state.mara.x, state.mara.y - 60, 120, PALETTE.lampGlow, 0.25);

  drawInventory(ctx, state, state.hoveredItem ?? null);
  drawDialogue(ctx, state, t);
  drawToast(ctx, state);
  drawCursorLabel(ctx, state, mouse);

  if (isWon(state)) drawEnding(ctx, state, t);
  if (!state.started) drawTitle(ctx, state, t);
}

/** The dialogue box: speaker, typewriter line, and Pip's choices. */
function drawDialogue(ctx, state, t) {
  const d = state.dialogue;
  if (!d) return;
  const box = dialogueBoxFor(state);
  ctx.fillStyle = PALETTE.dialogueBg;
  ctx.fillRect(box.x, box.y, box.w, box.h);
  ctx.strokeStyle = PALETTE.dialogueEdge;
  ctx.lineWidth = 2;
  ctx.strokeRect(box.x, box.y, box.w, box.h);

  ctx.fillStyle = '#ffd27a';
  ctx.font = 'small-caps bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(d.speaker, box.x + 24, box.y + 30);

  // The line, wrapped, revealed a character at a time. With choices
  // waiting, the line takes two rows so the choices fit below it.
  const shown = d.text.slice(0, Math.floor(d.shown));
  ctx.fillStyle = '#f3e5c3';
  ctx.font = '19px Georgia, serif';
  const lines = wrapText(ctx, shown, box.w - 48).slice(0, d.choices ? 2 : 3);
  lines.forEach((line, i) => {
    ctx.fillText(line, box.x + 24, box.y + 62 + i * 26);
  });

  // Pip's choices, when he is waiting for an answer.
  if (d.choices) {
    for (const row of choiceRows(state)) {
      ctx.fillStyle = 'rgba(242,193,78,0.14)';
      ctx.fillRect(row.x, row.y, row.w, row.h);
      ctx.strokeStyle = PALETTE.brass;
      ctx.lineWidth = 1;
      ctx.strokeRect(row.x, row.y, row.w, row.h);
      ctx.fillStyle = '#ffe9a8';
      ctx.font = '16px Georgia, serif';
      ctx.fillText(`› ${row.choice.label}`, row.x + 12, row.y + 19);
    }
  } else if (d.shown >= d.text.length) {
    ctx.fillStyle = 'rgba(243,229,195,0.6)';
    ctx.font = 'italic 13px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('click to continue', box.x + box.w - 16, box.y + box.h - 12);
  }
}

/** A short toast under the scene, for dead ends and nudges. */
function drawToast(ctx, state) {
  const toast = state.toast;
  if (!toast || state.elapsedMs > toast.untilMs) return;
  ctx.font = 'italic 17px Georgia, serif';
  const w = ctx.measureText(toast.text).width + 32;
  const x = (VIEW.width - w) / 2;
  const y = 400;
  ctx.fillStyle = 'rgba(16,20,32,0.88)';
  ctx.fillRect(x, y, w, 34);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, 34);
  ctx.fillStyle = '#f3e5c3';
  ctx.textAlign = 'center';
  ctx.fillText(toast.text, VIEW.width / 2, y + 23);
}

/** The cursor label: what the thing under the mouse will do. */
function drawCursorLabel(ctx, state, mouse) {
  if (!mouse) return;
  const label = currentCursorLabel(state);
  const shown = state.hoveredItem
    ? { matches: 'Matches', letter: 'Letter', key: 'Brass Key', oil: 'Oil Can', lantern: 'Lit Lantern' }[state.hoveredItem]
    : label;
  if (!shown) return;
  ctx.font = 'bold 15px Georgia, serif';
  const w = ctx.measureText(shown).width + 20;
  const x = Math.max(8, Math.min(VIEW.width - w - 8, mouse.x + 14));
  const y = Math.max(8, mouse.y - 34);
  ctx.fillStyle = 'rgba(16,20,32,0.92)';
  ctx.fillRect(x, y, w, 26);
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, 26);
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'left';
  ctx.fillText(shown, x + 10, y + 18);
}

/** The title screen, over the cottage, until the first click. */
function drawTitle(ctx, state, t) {
  ctx.fillStyle = 'rgba(8,12,22,0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f3e5c3';
  ctx.font = 'small-caps bold 26px Georgia, serif';
  ctx.fillText('a point and click story', VIEW.width / 2, 210);
  ctx.fillStyle = '#ffd27a';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('The Lantern Keeper’s', VIEW.width / 2, 290);
  ctx.fillText('Last Light', VIEW.width / 2, 360);
  ctx.fillStyle = '#c9b896';
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText('The storm took the light. The Meridian Star is coming in blind.', VIEW.width / 2, 420);
  ctx.fillText('Find the key, feed the lamp, and carry its flame up the stair.', VIEW.width / 2, 452);
  const pulse = 0.6 + Math.sin(t * 0.004) * 0.4;
  ctx.fillStyle = `rgba(255,210,120,${pulse})`;
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('— click anywhere to begin —', VIEW.width / 2, 530);
  ctx.fillStyle = 'rgba(201,184,150,0.8)';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Mouse to play · M to mute · R to start over', VIEW.width / 2, 580);
}

/** The ending: the beam is out, the ship is safe, the light kept. */
function drawEnding(ctx, state, t) {
  const since = Math.min(1, (state.elapsedMs - state.endingAt) / 1500);
  ctx.fillStyle = `rgba(8,12,22,${0.55 * since})`;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = `rgba(255,210,120,${since})`;
  ctx.font = 'bold 52px Georgia, serif';
  ctx.fillText('The light is back.', VIEW.width / 2, 300);
  ctx.fillStyle = `rgba(243,229,195,${since})`;
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('The Meridian Star finds her way home, past the rocks, past the storm.', VIEW.width / 2, 350);
  ctx.fillText('Forty souls, a cargo of winter oranges, and one whole fish for Pip.', VIEW.width / 2, 384);
  ctx.font = '19px Georgia, serif';
  ctx.fillText(`Finished in ${playTime(state)} · ${state.clicks} clicks`, VIEW.width / 2, 440);
  const pulse = 0.6 + Math.sin(t * 0.004) * 0.4;
  ctx.fillStyle = `rgba(255,210,120,${pulse * since})`;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('— press R to play again —', VIEW.width / 2, 500);
}

/** Wrap `text` to lines that fit `maxWidth`, keeping words whole. */
function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
}
