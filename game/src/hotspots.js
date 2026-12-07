// hotspots.js: finding the hotspot under the mouse, and the words the
// cursor shows for it — the cursor always says what will answer back.

import { SCENE_DEFS } from './scenes.js';

/** The hotspots of the scene Mara is standing in. */
export function currentHotspots(state) {
  return SCENE_DEFS[state.scene].hotspots;
}

/** The hotspot under point (x, y), or null. Last listed wins the overlap. */
export function hotspotAt(state, x, y) {
  let found = null;
  for (const h of currentHotspots(state)) {
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) found = h;
  }
  return found;
}

/**
 * The cursor label for a hotspot: the verb, the name, and — when Mara is
 * holding an item — what that item will do there.
 */
export function cursorLabel(state, hotspot) {
  if (!hotspot) return null;
  if (state.selectedItem) {
    const itemName = { matches: 'Matches', letter: 'Letter', key: 'Brass Key', oil: 'Oil Can', lantern: 'Lit Lantern' }[state.selectedItem];
    return `Use ${itemName} on ${hotspot.label}`;
  }
  return `${hotspot.verb} ${hotspot.label}`;
}

/**
 * How strongly a hotspot glows: the one under the mouse glows bright,
 * the rest breathe faintly, so the scene always shows what can be used.
 */
export function hotspotGlow(state, hotspot, t) {
  const breathing = 0.22 + Math.sin(t * 0.002 + hotspot.x) * 0.08;
  if (state.hovered === hotspot) return 0.85;
  return breathing;
}
