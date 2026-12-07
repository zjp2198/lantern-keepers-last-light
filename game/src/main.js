// main.js: the boot. Sets up the canvas, runs the loop, wires the mouse
// and keyboard, and — when the page opens with ?shot=name — stages one
// fixed scene for a screenshot instead of playing.

import { VIEW } from './config.js';
import { freshState } from './state.js';
import { render } from './render.js';
import { handleClick, handleKey, handleMove, handleRightClick, updateWalking } from './input.js';
import { updateDialogue } from './dialogue.js';
import { stageShot } from './shots.js';
import { audioContext, playThunder } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

let state = freshState();
let mouse = null;
let frozenTime = null; // in shot mode, the clock stands still
let lastFrame = 0;
let thunderIn = 9000 + Math.random() * 8000;

// Read-only handle for play-testing: window.__game.state is the live game.
window.__game = { get state() { return state; } };

// A screenshot URL stages one fixed scene through the real game logic:
//   ?shot=cover | dialogue | lantern | ending
// The staged frame is the game itself, a moment a player can really reach.
const shot = new URLSearchParams(window.location.search).get('shot');
const shotMode = Boolean(shot);

/** Fit the 1280x720 canvas into the window, keeping its shape. In shot
 * mode the backing store is still 1280x720, but the style stays exact. */
function fitCanvas() {
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  if (shotMode) {
    canvas.style.width = '1280px';
    canvas.style.height = '720px';
    return;
  }
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}

/** Canvas point for a mouse event, in game coordinates. */
function toGamePoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
  };
}

/** Start a fresh game, keeping the canvas where it is. */
function restart() {
  state = freshState();
  frozenTime = null;
}

function frame(now) {
  const dtMs = Math.min(50, lastFrame === 0 ? 16 : now - lastFrame);
  lastFrame = now;
  // In shot mode the clock is frozen: the same URL always draws the same frame.
  const t = frozenTime ?? now;
  if (!state.started) state.elapsedMs = 0;
  else state.elapsedMs += dtMs;

  updateWalking(state, dtMs);
  updateDialogue(state, dtMs);

  // Thunder rolls under the storm, now and then.
  if (state.started && frozenTime === null) {
    thunderIn -= dtMs;
    if (thunderIn <= 0) {
      playThunder();
      thunderIn = 12000 + Math.random() * 10000;
    }
  }

  // The lamplight eases toward where the story says it should be.
  const target = state.flags.lanternLit || state.flags.lampLit ? 1 : 0;
  state.lamplight += (target - state.lamplight) * 0.02;

  render(ctx, state, t, mouse);
  if (state.dialogue) {
    status.textContent = `${state.dialogue.speaker}: ${state.dialogue.text}`;
  }
  requestAnimationFrame(frame);
}

canvas.addEventListener('mousemove', (event) => {
  mouse = toGamePoint(event);
  handleMove(state, mouse.x, mouse.y);
  canvas.style.cursor = state.hovered || state.hoveredItem ? 'pointer' : 'default';
});
canvas.addEventListener('mouseleave', () => {
  mouse = null;
  state.hovered = null;
});
canvas.addEventListener('click', (event) => {
  audioContext();
  const point = toGamePoint(event);
  if (!state.started) {
    state.started = true;
    state.startedAt = state.elapsedMs;
    return;
  }
  handleClick(state, point.x, point.y);
});
canvas.addEventListener('contextmenu', (event) => {
  event.preventDefault();
  handleRightClick(state);
});
window.addEventListener('keydown', (event) => {
  if (event.key === 'm' || event.key === 'M' || event.key === 'Escape') handleKey(state, event.key, restart);
  if ((event.key === 'r' || event.key === 'R') && state.solved) restart();
});
window.addEventListener('resize', fitCanvas);

fitCanvas();

if (shotMode) {
  // Screenshots keep the canvas exactly 1280x720, no letterbox.
  frozenTime = stageShot(shot, state);
  state.started = true;
  state.startedAt = 0;
  state.elapsedMs = frozenTime;
  render(ctx, state, frozenTime, null);
} else {
  requestAnimationFrame(frame);
}
