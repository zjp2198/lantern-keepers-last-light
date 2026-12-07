// state.js: the whole game state in one object, and the fresh game it
// starts from. Nothing here touches the screen; render.js reads it.

export const SCENES = { COTTAGE: 'cottage', LANTERN: 'lantern' };

/** A fresh game: Mara in the cottage, the lamp dark, the ship coming in. */
export function freshState() {
  return {
    scene: SCENES.COTTAGE,
    started: false, // the title screen shows until the first click
    startedAt: 0, // set by main.js on the first frame
    elapsedMs: 0,
    clicks: 0,
    solved: false,
    endingAt: 0,

    // Where Mara stands, and where she is walking to (null: standing).
    mara: { x: 640, y: 592, facing: 1, walkingTo: null, bob: 0 },

    // The story flags. Pip the cat remembers what Mara has done, and his
    // lines change with them; the puzzles read the same flags.
    flags: {
      metPip: false,
      foundKey: false,
      chestOpen: false,
      hasOil: false,
      lanternFilled: false,
      lanternLit: false,
      doorOpen: false,
      crankTurned: false,
      lampLit: false,
      askedStorm: false,
      askedShip: false,
    },

    // What Mara carries. Two objects from the start, as the game promises.
    inventory: ['matches', 'letter'],
    selectedItem: null, // the item the player picked up to use on something

    // The dialogue line on screen, or null when nobody is speaking.
    dialogue: null, // { speaker, text, choices?, untilMs }
    dialogueQueue: [],

    // The hotspot under the mouse, for the cursor label.
    hovered: null,

    // A short toast under the scene ("The chest is locked.") for dead ends.
    toast: null, // { text, untilMs }

    // Storm and lamp light, 0..1, eased toward their targets each frame.
    storm: 1,
    lamplight: 0,
  };
}

/** True once the great lamp burns and the ship is safe. */
export function isWon(state) {
  return state.flags.lampLit;
}

/** The minutes and seconds the player took, for the ending screen. */
export function playTime(state) {
  const ms = Math.max(0, state.elapsedMs - state.startedAt);
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}
