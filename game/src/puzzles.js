// puzzles.js: the puzzle chain. Every puzzle is solved from the story, not
// by combining everything with everything: each step has one right tool,
// and a wrong tool gets a story answer instead of silence.
//
//   radio  -> Brass Key      (the key sleeps where the music sleeps)
//   key    -> Oil Can        (the chest opens)
//   oil    -> lantern filled (the lamp drinks)
//   matches -> lantern lit   (the flame)
//   lantern -> great lamp    (the light goes home)

import { SCENES } from './state.js';

export const ITEMS = {
  matches: { id: 'matches', name: 'Matches', blurb: 'A box of matches, half gone.' },
  letter: { id: 'letter', name: "Keeper's Letter", blurb: 'The old keeper’s last letter.' },
  key: { id: 'key', name: 'Brass Key', blurb: 'Small, brass, warm from the radio.' },
  oil: { id: 'oil', name: 'Oil Can', blurb: 'Lamp oil, smelling of the sea.' },
  lantern: { id: 'lantern', name: 'Lit Lantern', blurb: 'The brass lantern, burning gold.' },
};

/** Give Mara an item she does not already carry. */
export function giveItem(state, itemId) {
  if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
}

/** Take an item out of the inventory. */
export function takeItem(state, itemId) {
  state.inventory = state.inventory.filter((id) => id !== itemId);
}

/**
 * Use `itemId` on hotspot `hotspotId`. Returns the line Mara or Pip says
 * about it, and applies the story change when the pairing is the right one.
 * A wrong pairing still answers, in character, and changes nothing.
 */
export function useItemOn(state, itemId, hotspotId) {
  const say = (speaker, text) => ({ speaker, text });
  const f = state.flags;

  if (hotspotId === 'radio' && itemId === 'matches') {
    return say('Mara', 'No need to burn the radio. The key is behind it, Pip says — let me look.');
  }
  if (hotspotId === 'chest') {
    if (itemId === 'key' && !f.chestOpen) {
      f.chestOpen = true;
      f.hasOil = true;
      giveItem(state, 'oil');
      takeItem(state, 'key');
      return say('Mara', 'The key turns. Inside: the oil can, and the old keeper’s spare wick. The lamp can drink again.');
    }
    if (f.chestOpen) return say('Mara', 'The chest stands open, empty but for dust and the smell of oil.');
    return say('Mara', 'Locked. The key has to be somewhere in this room.');
  }
  if (hotspotId === 'lantern') {
    if (itemId === 'oil' && !f.lanternFilled) {
      f.lanternFilled = true;
      takeItem(state, 'oil');
      return say('Mara', 'Oil glugs into the brass lantern. One flame and it will burn.');
    }
    if (itemId === 'matches' && f.lanternFilled && !f.lanternLit) {
      f.lanternLit = true;
      f.doorOpen = true;
      return say('Mara', 'The match catches — and the lantern wakes, gold against the storm. The tower door clicks open.');
    }
    if (itemId === 'matches' && !f.lanternFilled) {
      return say('Mara', 'A dry lantern won’t catch. It needs oil first.');
    }
    if (f.lanternLit) return say('Mara', 'The lantern burns steady. Time to carry its light upstairs.');
    return say('Mara', 'The lantern is empty and cold.');
  }
  if (hotspotId === 'greatlamp') {
    if (itemId === 'lantern' && !f.lampLit) {
      takeItem(state, 'lantern');
      return lightGreatLamp(state);
    }
    if (itemId === 'matches' && !f.lampLit) {
      return say('Mara', 'A match is nothing against that great glass. The flame has to come from the lantern.');
    }
    if (f.lampLit) return say('Mara', 'The great lamp turns, and its beam walks the sea like a slow lighthouse heart.');
    return say('Mara', 'The great lamp waits for a real flame.');
  }
  if (hotspotId === 'door' && itemId === 'letter') {
    return say('Mara', 'The letter won’t open it. Only lamplight opens this door — the old keeper’s rule.');
  }
  return say('Mara', 'That won’t work here.');
}

/**
 * What happens when Mara reaches a hotspot and uses her hands on it, with
 * no item selected. Returns a dialogue line, or null when the hotspot
 * needs an item and says so through the toast instead.
 */
export function touchHotspot(state, hotspotId) {
  const say = (speaker, text) => ({ speaker, text });
  const f = state.flags;

  switch (hotspotId) {
    case 'radio': {
      if (!f.foundKey) {
        f.foundKey = true;
        giveItem(state, 'key');
        return say('Mara', 'Behind the radio, where the music sleeps — a brass key, still warm. Pip was right.');
      }
      return say('Mara', 'The radio hums a thin tune against the storm. The key is already in my pocket.');
    }
    case 'chest': {
      if (f.chestOpen) return say('Mara', 'Empty now, but it kept the oil safe through three storms.');
      return say('Mara', 'Locked fast. The key must be somewhere in this room — Pip, where does the music sleep?');
    }
    case 'lantern': {
      if (f.lanternLit) {
        if (!state.inventory.includes('lantern')) {
          giveItem(state, 'lantern');
          return say('Mara', 'I lift the lantern by its handle. Warm, gold, alive — up the stair it goes.');
        }
        return say('Mara', 'The lantern burns steady in my hand. Upstairs, Mara. The ship won’t wait.');
      }
      if (f.lanternFilled) return say('Mara', 'Filled and waiting. One match.');
      return say('Mara', 'The brass lantern, cold and dry. It needs oil before it can hold a flame.');
    }
    case 'window':
      return say('Mara', 'Rain hammers the glass. Out there, somewhere past the rocks, the Meridian Star is coming in blind.');
    case 'fireplace':
      return say('Mara', 'The fire died hours ago. No warmth to spare tonight — the lamp gets it all.');
    case 'door': {
      if (f.doorOpen) {
        state.scene = SCENES.LANTERN;
        state.mara.x = 640;
        state.mara.walkingTo = null;
        return say('Mara', 'Up the winding stair, the great lamp waiting in the dark.');
      }
      return say('Mara', 'The tower door is shut fast. The old keeper’s rule: no light below, no going up.');
    }
    case 'pip':
      return null; // dialogue.js answers for the cat
    case 'greatlamp': {
      if (f.lampLit) return say('Mara', 'The great lamp turns, and its beam walks the sea like a slow lighthouse heart.');
      return say('Mara', 'The great lamp, dark as a held breath. It needs the lantern’s flame — use the lit lantern on it.');
    }
    case 'crank': {
      if (f.lampLit) return say('Mara', 'The lens is turning on its own now, oiled by the light.');
      f.crankTurned = true;
      return say('Mara', 'The crank turns, stiff, then smooth — the lens wakes and begins to turn.');
    }
    case 'portrait':
      return say('Mara', 'Old Keeper Ansel, who kept this light for forty years. “A lamp is a promise,” he wrote. I intend to keep it.');
    case 'seawindow':
      return say('Mara', 'The sea is black glass and white teeth. Somewhere out there the Meridian Star is feeling for the rocks.');
    }
  return null;
}

/**
 * Mara carries the lit lantern upstairs and touches the great lamp: the
 * transfer. Called when she reaches the great lamp with the lantern lit.
 */
export function lightGreatLamp(state) {
  const f = state.flags;
  if (!f.lanternLit || f.lampLit) return null;
  f.lampLit = true;
  state.solved = true;
  state.endingAt = state.elapsedMs;
  return {
    speaker: 'Mara',
    text: 'The flame leaps from the little lantern to the great lamp — and the beam opens across the sea like a road of gold.',
  };
}
