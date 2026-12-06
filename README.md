# Warung Kopi Senja — a point-and-click tale

[![make.fun bounty](https://img.shields.io/badge/make.fun-bounty-blue)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

Sari runs her late grandmother's warung kopi on a cliff road above the sea.
Tonight the night bus comes at nine — and the hanging lantern is dark. Light
it, or the bus will pass in the dark and Pak Darma will miss his daughter's
wedding in the next town.

A complete, original point-and-click adventure that plays offline in a desktop
browser from its own files:

- **Click to walk** — Sari walks to whatever you click, then answers it.
- **A puzzle chain from the story** — warm milk moves the cat, the cat frees
  the kerosene, the kerosene fills the lantern, a match lights it.
- **An NPC who remembers** — Pak Darma's lines change with everything you
  have already done.
- **A painted dusk scene** — indigo sky, teal sea, striped awning, brass
  kettle steaming, and one lantern that has to burn.
- **Dialogue, inventory and sound** — a dialogue bar with a typewriter line,
  an inventory strip, and every sound synthesised live with WebAudio.
- **A real ending** — light the lantern and the night bus rolls in, headlights
  first, to stop at your door.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

Click to walk and to use things. Click an inventory item to pick it up, then
click the world to use it there. Space closes a dialogue line. The fewest
steps to light the lantern are remembered in your browser.

## How it is built

- `game/index.html` — the page; `game/src/main.js` boots the loop.
- `game/src/world.js` — rules and state: walking, inventory, the puzzle chain.
- `game/src/render.js` — every pixel, painted on canvas; no image files.
- `game/src/dialogue.js` — every line anyone says.
- `game/src/input.js` — mouse, touch and keyboard.
- `game/src/audio.js` — WebAudio sounds, synthesised, no audio files.
- `game/src/shots.js` — the `?shot=` scenes the screenshots are taken from.
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the kit's library.

## Entry

Made for the make.fun bounty
[Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
($100, 50 places paid). MIT licensed.
