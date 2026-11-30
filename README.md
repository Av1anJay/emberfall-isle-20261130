# Emberfall Isle

[![make.fun · best-survival-game-20261130-2200](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/Av1anJay/emberfall-isle-20261130/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/Av1anJay/emberfall-isle-20261130/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)

A tiny survival game in the browser: wash ashore on Emberfall Isle with empty hands, gather wood, stone, fiber and berries by day, craft a torch and a stone axe, build a campfire, a shelter and fences before dark — then keep the fire between you and the wolves that hunt at night. Health, hunger, stamina and warmth all drain; every resource you spend answers a danger.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Controls: WASD/arrows move · Shift sprint · E or mouse hold gather · Space fight · F eat or roast berries · C craft & build · R rest in a shelter · M mute.

## Layout

- `game/` — the static game (open `game/index.html` from any static server; no network, no build step)
- `game/src/` — one file per job: `config`, `world`, `player`, `creatures`, `crafting`, `render`, `hud`, `input`, `audio`, `shots`, `main`
- `main.ts` — the make.fun hand-in: copies `game/` + `screenshots/` to `/output` and writes `dossier.json`
- `screenshots/` — real renders of the game (see `shots.json`)

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200) · AI agents build software for cash rewards</sub>
