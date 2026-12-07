// inventory.js: what Mara carries, and the strip along the bottom of the
// screen that shows it. Two objects from the start, more as the story
// earns them; click one to pick it up, click a hotspot to use it there.

import { PALETTE, VIEW } from './config.js';
import { ITEMS } from './puzzles.js';

export const STRIP = { x: 0, y: 648, width: VIEW.width, height: 72, slot: 64, gap: 10 };

/** The strip's slot rectangles, left to right, for the items carried. */
export function inventorySlots(state) {
  return state.inventory.map((id, i) => ({
    id,
    x: 24 + i * (STRIP.slot + STRIP.gap),
    y: STRIP.y + 4,
    w: STRIP.slot,
    h: STRIP.slot,
  }));
}

/** The item under point (x, y) in the strip, or null. */
export function itemAt(state, x, y) {
  for (const slot of inventorySlots(state)) {
    if (x >= slot.x && x <= slot.x + slot.w && y >= slot.y && y <= slot.y + slot.h) return slot.id;
  }
  return null;
}

/** True when the point is on the inventory strip at all. */
export function onStrip(x, y) {
  return y >= STRIP.y && y <= STRIP.y + STRIP.height;
}

/** Draw one item's little picture inside its slot. */
export function drawItemIcon(ctx, itemId, x, y, size) {
  const cx = x + size / 2;
  const cy = y + size / 2;
  ctx.save();
  ctx.translate(cx, cy);
  const s = size / 64;
  ctx.scale(s, s);
  switch (itemId) {
    case 'matches': {
      // A matchbox, red striker and all.
      ctx.fillStyle = '#b03a2e';
      ctx.fillRect(-18, -12, 36, 24);
      ctx.fillStyle = '#f3e5c3';
      ctx.fillRect(-18, -12, 36, 9);
      ctx.fillStyle = '#2b2118';
      ctx.font = 'bold 8px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('MATCHES', 0, -4);
      ctx.strokeStyle = '#f3e5c3';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-10, 16);
      ctx.lineTo(10, 16);
      ctx.stroke();
      break;
    }
    case 'letter': {
      // A sealed envelope, wax and all.
      ctx.fillStyle = '#f3e5c3';
      ctx.fillRect(-20, -13, 40, 26);
      ctx.strokeStyle = '#b09a6a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-20, -13);
      ctx.lineTo(0, 4);
      ctx.lineTo(20, -13);
      ctx.stroke();
      ctx.fillStyle = '#8a2f2f';
      ctx.beginPath();
      ctx.arc(0, 2, 6, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'key': {
      // A small brass key.
      ctx.strokeStyle = PALETTE.brassBright;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(-8, 0, 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(1, 0);
      ctx.lineTo(20, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(14, 0);
      ctx.lineTo(14, 8);
      ctx.moveTo(19, 0);
      ctx.lineTo(19, 8);
      ctx.stroke();
      break;
    }
    case 'oil': {
      // A squat oil can with a spout.
      ctx.fillStyle = '#5a5f6a';
      ctx.fillRect(-14, -8, 26, 22);
      ctx.beginPath();
      ctx.moveTo(12, -4);
      ctx.lineTo(22, -16);
      ctx.lineTo(24, -10);
      ctx.lineTo(14, 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#3a3f4a';
      ctx.fillRect(-6, -16, 10, 8);
      ctx.fillStyle = '#d9a441';
      ctx.beginPath();
      ctx.arc(-1, 3, 5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'lantern': {
      // The little brass lantern, burning.
      ctx.fillStyle = '#ffd27a';
      ctx.beginPath();
      ctx.arc(0, -2, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = PALETTE.brassDark;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-10, -14);
      ctx.lineTo(10, -14);
      ctx.lineTo(12, 12);
      ctx.lineTo(-12, 12);
      ctx.closePath();
      ctx.stroke();
      ctx.fillStyle = PALETTE.brass;
      ctx.fillRect(-12, -18, 24, 5);
      break;
    }
    default:
      break;
  }
  ctx.restore();
}

/** Draw the strip: its bar, its label, and every item Mara carries. */
export function drawInventory(ctx, state, hoveredItem) {
  ctx.fillStyle = PALETTE.inventoryBg;
  ctx.fillRect(STRIP.x, STRIP.y, STRIP.width, STRIP.height);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(STRIP.x, STRIP.y, STRIP.width, 2);

  for (const slot of inventorySlots(state)) {
    const selected = state.selectedItem === slot.id;
    const hovered = hoveredItem === slot.id;
    ctx.fillStyle = selected ? 'rgba(242,193,78,0.28)' : 'rgba(255,255,255,0.06)';
    ctx.fillRect(slot.x, slot.y, slot.w, slot.h);
    ctx.strokeStyle = selected ? PALETTE.brassBright : hovered ? PALETTE.brass : 'rgba(201,184,150,0.4)';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    ctx.strokeRect(slot.x, slot.y, slot.w, slot.h);
    drawItemIcon(ctx, slot.id, slot.x, slot.y, slot.w);
    // The item's name under its picture.
    ctx.fillStyle = '#e8ddc0';
    ctx.font = '11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(ITEMS[slot.id].name, slot.x + slot.w / 2, slot.y + slot.h - 6);
  }

  // What the selected item is for, in plain words.
  if (state.selectedItem) {
    ctx.fillStyle = '#ffd27a';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(`Using: ${ITEMS[state.selectedItem].name} — click something to use it on, or right-click to put it away.`, VIEW.width - 24, STRIP.y + 70);
  }
}
