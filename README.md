# SALTROAD — 9 towns, 1 courier, 2.4 km of coast

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/hopeteex-boop/saltroad/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/hopeteex-boop/saltroad/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

An open-world mail run across one continuous coast: 9 named towns
(Brinewick to Dunefall), a lighthouse, windmill, pier, shrine, station
and Post Oak — every landmark a real delivery stop. Cross the world on
foot or by bicycle, collect parcels at post offices, and choose your
route each time: the scenic coast road west, or the quicker inland
lanes east. Nine deliveries walk you through the whole map; 24 hidden
stamps reward leaving the road.

## Play

Serve the folder and open the game:

    node serve.ts
    # then open http://localhost:8080

Or open `game/index.html` in a desktop browser. No build step, no network.

- WASD / arrows: move · SHIFT: hurry (stamina)
- E: ride the bicycle / hop off and park it (sand slows the bike)
- T: talk to townsfolk (route tips, stamp hints)
- M: world map — towns, landmarks, your route
- ENTER: start the mail run

## Layout

- `game/src/world.js` — towns, landmarks, both road networks, seeded scatter, NPC lines
- `game/src/quests.js` — the nine-delivery mailbag chain and task-card objectives
- `game/src/render.js` — terrain, towns, landmarks, courier + bicycle, HUD, minimap, world map
- `game/src/main.js` — game loop, movement, bike, talk, collect/deliver, screenshot staging
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to `/output`
  and writes the dossier with `vendor/makefun-game.ts`

MIT licensed. Original idea, art, names and sounds; no commercial game copied.

<sub>Entered on [make.fun](https://make.fun/bounty/best-open-world-game-20261224-0000?ref=atsjrtvt) with ref=atsjrtvt.</sub>
