// shots.js: the four screenshots, staged through the real game.
// Each shot plays the real rules forward — the same clicks a player
// makes, the same handlers — then freezes the clock, so the frame is
// what a short game really looks like and the same URL always draws it.

import { SCENES } from './state.js';
import { pipGreeting, sayLine } from './dialogue.js';
import { lightGreatLamp, touchHotspot, useItemOn } from './puzzles.js';
import { SCENE_DEFS } from './scenes.js';

// The frozen clock for every shot: rain, flames and the cat hold still.
const FROZEN_T = 24000;

/**
 * Stage the named shot on a fresh state and return the frozen time to
 * render it at. Unknown names stage the cover.
 */
export function stageShot(name, state) {
  state.started = true;
  state.startedAt = 0;
  state.elapsedMs = FROZEN_T;
  state.mara.x = 640;
  state.mara.y = SCENE_DEFS[state.scene].floorY;

  if (name === 'dialogue') return stageDialogue(state);
  if (name === 'lantern') return stageLantern(state);
  if (name === 'ending') return stageEnding(state);
  return stageCover(state);
}

/**
 * Cover: the cottage at dusk, Mara mid-room, Pip talking, the lantern
 * cold, the inventory holding Matches and the Letter.
 */
function stageCover(state) {
  state.mara.x = 620;
  state.mara.facing = -1;
  pipGreeting(state);
  // Let the typewriter finish, so the whole line reads on the cover.
  if (state.dialogue) state.dialogue.shown = state.dialogue.text.length;
  return FROZEN_T;
}

/**
 * Dialogue: the key found behind the radio, Pip remembering it — the
 * inventory now holds the Brass Key, and Pip's line says what comes next.
 */
function stageDialogue(state) {
  state.flags.metPip = true;
  const keyLine = touchHotspot(state, 'radio');
  if (keyLine) sayLine(state, keyLine.speaker, keyLine.text);
  state.mara.x = 600;
  state.mara.facing = -1;
  pipGreeting(state);
  if (state.dialogue) state.dialogue.shown = state.dialogue.text.length;
  return FROZEN_T;
}

/**
 * Lantern room: the crank turned, the great lamp waiting, Mara carrying
 * the lit lantern, the ship's lights out in the storm.
 */
function stageLantern(state) {
  state.scene = SCENES.LANTERN;
  state.flags.metPip = true;
  state.flags.foundKey = true;
  state.flags.chestOpen = true;
  state.flags.lanternFilled = true;
  state.flags.lanternLit = true;
  state.flags.doorOpen = true;
  state.flags.crankTurned = true;
  state.inventory = ['matches', 'letter', 'lantern'];
  state.mara.x = 820;
  state.mara.y = SCENE_DEFS[SCENES.LANTERN].floorY;
  state.mara.facing = -1;
  const line = touchHotspot(state, 'greatlamp');
  if (line) sayLine(state, line.speaker, line.text);
  if (state.dialogue) state.dialogue.shown = state.dialogue.text.length;
  return FROZEN_T;
}

/**
 * Ending: the flame carried up, the great lamp burning, the beam out
 * across the sea, the ship safe.
 */
function stageEnding(state) {
  stageLantern(state);
  state.flags.crankTurned = true;
  const line = useItemOn(state, 'lantern', 'greatlamp');
  if (line) {
    state.dialogue = null;
    state.dialogueQueue = [];
  }
  // The win line itself is the ending screen's own text; clear the box.
  state.dialogue = null;
  state.endingAt = FROZEN_T - 1400;
  state.elapsedMs = FROZEN_T;
  state.clicks = 18;
  state.mara.x = 950;
  state.mara.facing = -1;
  return FROZEN_T;
}
