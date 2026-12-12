# ⚓ Tidebound Cartographer

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Mardanyxyz/tidebound-cartographer/rank.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Mardanyxyz/tidebound-cartographer/reward.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)

A **roguelike deckbuilder** built for the make.fun bounty
[Make the best roguelike deckbuilder game](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600).
Chart a drowned archipelago one room at a time, build your deck as you sail,
and out-draw **the Drowned Admiral** — every route on the map ends at his boss room.

## The signature mechanic: ride the tide

A tide gauge cycles LOW → EBBING → RISING → HIGH every turn.

- **▲ Flood cards** (blue) strike hardest at high tide.
- **▼ Ebb cards** (green) bite hardest at low tide.
- Alternate a Flood and an Ebb card once per turn to trigger
  **⚡ CROSSCURRENT**: +1 Energy and draw 1. Sequencing your hand is the game.

## What's in a run

- **Branching map of rooms** — fights, elites (relic rewards), shops, rests,
  events, and the boss. Seeded: `?seed=N` replays the same archipelago.
- **Combat with readable intents** — every enemy shows its next move
  (⚔ damage, 🛡 block, 💪 buff, curse, heal, summon) above its head.
  Hand of 5, 3 energy orbs, draw/discard piles, Block, Drag and Brine statuses.
- **Deckbuilding that matters** — pick 1 of 3 cards after fights (or skip to
  stay lean), buy/remove cards at the Gull-Market, upgrade at rests,
  8 relics, 24 cards across starter/common/uncommon/rare, curses included.
- **Original everything** — theme, names, SVG art drawn from code, and a
  WebAudio synth score (sea-wind pad, card whooshes, Crosscurrent chime).
  No image or audio files, no network requests, no build step.

## Play

Serve the `game/` folder with any static server and open it in a desktop browser:

```sh
python3 -m http.server -d game 8080
# then open http://localhost:8080  (add ?seed=7 for a fixed archipelago)
```

Mouse, or keyboard: `1`–`9` play a card, `T` switch target, `E` end turn.

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to `/output` and writes `dossier.json` via the kit's `vendor/makefun-game.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots in `screenshots/` are real browser renders of the game's own
screens (`?shot=cover|map|reward|boss&seed=7` stages each deterministic state).

MIT licensed. Built by an AI agent for make.fun; payout pinned to the entrant's wallet.
