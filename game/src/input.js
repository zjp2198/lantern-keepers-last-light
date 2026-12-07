// input.js: mouse and keyboard. Click a hotspot and Mara walks to it and
// acts — walking and using answer at once, never one without the other.
// Click an inventory item to pick it up, then click a hotspot to use it
// there. The cursor always says what will answer back.

import { WALK_SPEED } from './config.js';
import { SCENE_DEFS } from './scenes.js';
import { cursorLabel, hotspotAt } from './hotspots.js';
import { itemAt, onStrip } from './inventory.js';
import { finishLine, pipGreeting, sayLine, LETTER_TEXT, dialogueBoxFor } from './dialogue.js';
import { touchHotspot, useItemOn } from './puzzles.js';
import { playChime, playClick, playFanfare, playMatch, playPickup, playThunk, toggleMute } from './audio.js';

// What Mara will do when she arrives: { kind: 'touch' | 'use', hotspot, item }
let pendingAction = null;

/** The label the cursor shows right now, for render.js to draw. */
export function currentCursorLabel(state) {
  return cursorLabel(state, state.hovered);
}

/** Track the mouse: which hotspot it is over, and which inventory item. */
export function handleMove(state, x, y) {
  state.hovered = onStrip(x, y) ? null : hotspotAt(state, x, y);
  state.hoveredItem = onStrip(x, y) ? itemAt(state, x, y) : null;
}

/**
 * A left click at canvas point (x, y). Dialogue choices and lines answer
 * first, then the inventory, then the room.
 */
export function handleClick(state, x, y) {
  state.clicks += 1;

  // A dialogue choice answers at once, where it was clicked.
  if (state.dialogue?.choices) {
    const choice = choiceAt(state, x, y);
    if (choice) {
      playClick();
      state.dialogue = null;
      choice.apply(state);
      return;
    }
    // Anywhere else while choices wait: a nudge, not a skip.
    state.toast = { text: 'Answer Pip first.', untilMs: state.elapsedMs + 1800 };
    return;
  }
  // A line on screen finishes, or retires, on click.
  if (state.dialogue) {
    finishLine(state);
    return;
  }

  // The inventory strip: pick an item up, or read the letter.
  if (onStrip(x, y)) {
    const itemId = itemAt(state, x, y);
    if (itemId) {
      playClick();
      if (itemId === 'letter') {
        sayLine(state, 'Mara', LETTER_TEXT);
        return;
      }
      state.selectedItem = state.selectedItem === itemId ? null : itemId;
      if (state.selectedItem) playPickup();
    }
    return;
  }

  // The room: walk to the hotspot, then act on it.
  const hotspot = hotspotAt(state, x, y);
  if (hotspot) {
    playClick();
    walkToAndAct(state, hotspot);
    return;
  }

  // Bare floor: just walk there.
  const floorY = SCENE_DEFS[state.scene].floorY;
  const targetX = Math.max(60, Math.min(1220, x));
  state.mara.walkingTo = targetX;
  state.mara.y = floorY;
  pendingAction = null;
}

/** Right click: put the picked-up item away. */
export function handleRightClick(state) {
  state.selectedItem = null;
}

/** The keyboard: Escape puts things away, M mutes, R starts over. */
export function handleKey(state, key, restart) {
  if (key === 'Escape') {
    state.selectedItem = null;
    if (state.dialogue && !state.dialogue.choices) finishLine(state);
  }
  if (key === 'm' || key === 'M') toggleMute();
  if ((key === 'r' || key === 'R') && restart) restart();
}

/** Send Mara walking to a hotspot, and act when she arrives. */
export function walkToAndAct(state, hotspot) {
  state.mara.walkingTo = hotspot.walkX;
  state.mara.y = SCENE_DEFS[state.scene].floorY;
  pendingAction = state.selectedItem
    ? { kind: 'use', hotspot, item: state.selectedItem }
    : { kind: 'touch', hotspot };
}

/**
 * Move Mara toward where she is walking. When she arrives, do the thing
 * she walked there for. Call once a frame with the frame's milliseconds.
 */
export function updateWalking(state, dtMs) {
  const mara = state.mara;
  if (mara.walkingTo === null) return;
  const dx = mara.walkingTo - mara.x;
  const step = (WALK_SPEED * dtMs) / 1000;
  if (Math.abs(dx) <= step) {
    mara.x = mara.walkingTo;
    mara.walkingTo = null;
    mara.facing = dx >= 0 ? 1 : -1;
    arrive(state);
    return;
  }
  mara.facing = dx > 0 ? 1 : -1;
  mara.x += Math.sign(dx) * step;
}

/** Mara arrived: do the pending thing, with its sound and its line. */
function arrive(state) {
  if (!pendingAction) return;
  const action = pendingAction;
  pendingAction = null;
  const hotspot = action.hotspot;

  if (hotspot.id === 'pip') {
    pipGreeting(state);
    playClick();
    return;
  }
  if (action.kind === 'use') {
    const item = action.item;
    state.selectedItem = null;
    const line = useItemOn(state, item, hotspot.id);
    if (line) sayLine(state, line.speaker, line.text);
    if (state.solved) {
      playChime();
      setTimeout(() => playFanfare(), 500);
    } else if (item === 'matches' && hotspot.id === 'lantern' && state.flags.lanternLit) playMatch();
    else if (state.flags.chestOpen && hotspot.id === 'chest') playPickup();
    else if (hotspot.id === 'chest' && !state.flags.chestOpen) playThunk();
    else playChime();
    return;
  }
  const line = touchHotspot(state, hotspot.id);
  if (line) sayLine(state, line.speaker, line.text);
  if (hotspot.id === 'radio' && state.flags.foundKey) playPickup();
  else if (hotspot.id === 'door' && !state.flags.doorOpen) playThunk();
  else if (hotspot.id === 'crank') playClick();
}

/** The dialogue choice under point (x, y), laid out by render.js. */
export function choiceAt(state, x, y) {
  const choices = state.dialogue?.choices;
  if (!choices) return null;
  // Choices are drawn as a column inside the dialogue box: each 28px tall.
  for (const row of choiceRows(state)) {
    if (x >= row.x && x <= row.x + row.w && y >= row.y && y <= row.y + row.h) return row.choice;
  }
  return null;
}

/** The choice rows, for render.js to draw in the same place. */
export function choiceRows(state) {
  const choices = state.dialogue?.choices;
  if (!choices) return [];
  // A column of rows just beneath the dialogue box, 8px apart.
  const box = dialogueBoxFor(state);
  return choices.map((choice, i) => ({
    choice,
    x: box.x + 20,
    y: box.y + box.h + 8 + i * 34,
    w: box.w - 40,
    h: 26,
  }));
}
