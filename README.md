# lantern-keepers-last-light

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/zjp2198/lantern-keepers-last-light/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/zjp2198/lantern-keepers-last-light/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**The Lantern Keeper's Last Light** — a complete point and click story, made for the [make.fun best point and click game bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

The storm took the lighthouse light, and the *Meridian Star* is coming in blind. You are Mara, keeper of the Grey Gull light, on the worst night of the year. Talk to Pip the cat — he remembers everything — find the key where the music sleeps, feed the brass lantern, and carry its flame up the winding stair before the ship reaches the rocks.

## How to play

Open `game/index.html` in a desktop browser (or `node serve.ts` and visit http://localhost:8080). No network, no build step, no install.

- **Click a hotspot** — Mara walks to it and acts. The cursor always says what will answer back.
- **Click an inventory item** to pick it up, then click a hotspot to use it there. Right-click puts it away.
- **Click Pip** to talk. He remembers what you have done, and his answers change with it.
- **Click the letter** in your inventory to read the old keeper's last words.
- `M` mutes, `Esc` puts things away, `R` starts over after the ending.

The puzzles are solved from the story, not by combining everything with everything: the radio hides the key, the key opens the chest, the oil feeds the lantern, a match wakes it, and the lantern's flame wakes the great lamp.

## What is in here

- `game/` — the playable game as static files: `index.html` and its ES modules under `game/src/`, one file per job (`scenes`, `art`, `characters`, `dialogue`, `inventory`, `puzzles`, `hotspots`, `input`, `render`, `audio`, `state`, `config`, `random`, `shots`). All art and sound are drawn and synthesized in code; the game loads nothing from the network.
- `game/src/shots.js` — the four screenshots, staged through the real game logic (`?shot=cover|dialogue|lantern|ending`): each one plays the real rules forward from a fresh game and freezes the clock, so every shot is a moment a player can really reach.
- `screenshots/` — the four screenshots, real renders of the game's own code in headless Chrome.
- `main.ts` — the entrypoint: copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored `vendor/makefun-game.ts`.
- `serve.ts` — a tiny static server for local playtesting.

## Screenshots

1. `1-cover.jpg` — the cottage at dusk: Pip talking, the lantern cold, Mara's pockets holding Matches and the Keeper's Letter.
2. `2-dialogue.jpg` — the brass key found behind the radio; Pip remembering it.
3. `3-lantern.jpg` — the lantern room: the crank turned, the great lamp waiting for the flame.
4. `4-ending.jpg` — the beam is out across the sea, and the *Meridian Star* is safe.

## License

MIT — see [LICENSE](LICENSE).
