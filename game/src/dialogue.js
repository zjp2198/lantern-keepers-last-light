// dialogue.js: what Pip the cat and Mara say, and how a line appears.
// Pip remembers what Mara has done: his lines change with the story flags,
// and his choices open only the questions Mara has not asked yet.

import { DIALOGUE_HOLD_MS } from './config.js';

/** The dialogue box for the scene Mara is standing in: in the cottage it
 * hangs over the empty wall, so Mara, Pip and the hotspots stay visible
 * beneath it; in the lantern room it sits low on the left, clear of the
 * great lamp and the crank. */
export function dialogueBoxFor(state) {
  if (state.scene === 'lantern') return { x: 90, y: 452, w: 540, h: 150 };
  return { x: 300, y: 56, w: 540, h: 150 };
}

/** Put a line on screen, spoken by `speaker`, for a while. */
export function sayLine(state, speaker, text, choices) {
  state.dialogue = {
    speaker,
    text,
    choices: choices ?? null,
    shown: 0, // characters revealed by the typewriter
    untilMs: state.elapsedMs + DIALOGUE_HOLD_MS,
  };
}

/** Queue a line to follow the one on screen. */
export function queueLine(state, speaker, text, choices) {
  state.dialogueQueue.push({ speaker, text, choices: choices ?? null });
}

/** Advance the typewriter and retire finished lines. Call once a frame. */
export function updateDialogue(state, dtMs) {
  const d = state.dialogue;
  if (!d) {
    const next = state.dialogueQueue.shift();
    if (next) sayLine(state, next.speaker, next.text, next.choices);
    return;
  }
  // Reveal about 45 characters a second; a click finishes the line at once.
  d.shown = Math.min(d.text.length, d.shown + (dtMs / 1000) * 45);
  const fullyShown = d.shown >= d.text.length;
  if (fullyShown && !d.choices && state.elapsedMs > d.untilMs) {
    state.dialogue = null;
  }
}

/** Finish the line on screen at once (the player clicked through it). */
export function finishLine(state) {
  const d = state.dialogue;
  if (!d) return false;
  if (d.shown < d.text.length) {
    d.shown = d.text.length;
    return true;
  }
  if (!d.choices) state.dialogue = null;
  return true;
}

/**
 * Pip's greeting when Mara clicks him. The first meeting sets the quest;
 * later meetings remember where she is in it, and offer the questions she
 * has not asked yet.
 */
export function pipGreeting(state) {
  const f = state.flags;
  if (!f.metPip) {
    f.metPip = true;
    sayLine(state, 'Pip', 'Mrrp. The light’s out, Mara, and the Meridian Star is coming in blind. The oil’s in the chest. The key sleeps where the music sleeps.', pipChoices(state));
    return;
  }
  if (f.lampLit) {
    sayLine(state, 'Pip', 'Purr. The beam is out, the ship is safe, and I am still the cleverest cat on this rock. You may feed me now.');
    return;
  }
  if (f.lanternLit) {
    sayLine(state, 'Pip', 'You’ve got the flame, Mara. Up the stair, quick — the storm won’t wait for the polite version of this.');
    return;
  }
  if (f.chestOpen) {
    sayLine(state, 'Pip', 'Oil in hand, good. The lantern drinks it, then a match, then up. I’ll mind the rug while you save the ship.');
    return;
  }
  if (f.foundKey) {
    sayLine(state, 'Pip', 'The key! Open the chest, get the oil. I would help, but I have no thumbs and this rug is very warm.');
    return;
  }
  sayLine(state, 'Pip', 'Still no key? Where the music sleeps, Mara. The radio. I told you twice — cats never repeat themselves a third time.', pipChoices(state));
}

/** The questions Mara can still ask Pip, each once. */
export function pipChoices(state) {
  const f = state.flags;
  const choices = [];
  if (!f.askedStorm) {
    choices.push({
      label: 'How bad is the storm?',
      apply(s) {
        s.flags.askedStorm = true;
        queueLine(s, 'Pip', 'Bad enough that the gulls are walking. The Meridian Star will be on the rocks by midnight without our light.');
        queueLine(s, 'Mara', 'Then we’d better hurry.');
      },
    });
  }
  if (!f.askedShip) {
    choices.push({
      label: 'Who is aboard the Meridian Star?',
      apply(s) {
        s.flags.askedShip = true;
        queueLine(s, 'Pip', 'Forty souls and a cargo of winter oranges. The captain once gave me a fish. A whole fish. We do not let her down.');
        queueLine(s, 'Mara', 'A whole fish. Right — the light goes back on tonight.');
      },
    });
  }
  if (choices.length === 0) return null;
  return choices;
}

/** The letter's text, read aloud when Mara clicks it in the inventory. */
export const LETTER_TEXT =
  '“A lamp is a promise,” Ansel wrote. “When the storm takes the light, ' +
  'the oil sleeps in the chest, the key sleeps where the music sleeps, ' +
  'and the flame goes up the stair in your own two hands. — Ansel”';
