// The Lantern Keeper's Last Light — a point and click game.
// config.js: every number the game agrees on, in one place.

export const VIEW = { width: 1280, height: 720 };

// The floor line Mara walks on in each scene, and how fast she walks.
export const FLOOR = { cottage: 592, lantern: 600 };
export const WALK_SPEED = 260; // pixels per second

// The palette: a cold storm blue against one warm amber light.
export const PALETTE = {
  nightSky: '#0d1b2e',
  stormSea: '#12283d',
  wallStone: '#3a3f4a',
  wallStoneDark: '#2c303a',
  wood: '#6b4a2f',
  woodDark: '#4a3220',
  woodLight: '#8a6844',
  brass: '#d9a441',
  brassBright: '#f2c14e',
  brassDark: '#8a6a25',
  lampGlow: '#ffb347',
  ember: '#ff7a2f',
  parchment: '#f3e5c3',
  ink: '#2b2118',
  dialogueBg: 'rgba(16, 20, 32, 0.92)',
  dialogueEdge: '#d9a441',
  inventoryBg: 'rgba(16, 20, 32, 0.88)',
  hotspotRing: 'rgba(242, 193, 78, 0.95)',
  scarf: '#c0392b',
  coat: '#27364d',
  skin: '#e8b98d',
  hair: '#3b2a1e',
  catOrange: '#d98a3d',
};

// How long a line of dialogue stays up before the game moves on, in ms.
export const DIALOGUE_HOLD_MS = 4200;

// Rain: how many drops fall in the storm outside.
export const RAIN_COUNT = 90;

// The four screenshots the maker takes, and the states that stage them.
export const SHOTS = ['cover', 'dialogue', 'lantern', 'ending'];
