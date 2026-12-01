# Mossbell Valley

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/LRH985621/best-gardening-game/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/LRH985621/best-gardening-game/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

An original gardening game for the [Make the best gardening game](https://make.fun/c/best-gardening-game-20261201-2200) bounty. You are the keeper of Mossbell Valley, a misty valley garden. Plant, water and harvest through 4 seasons of 10 days, sell at the market stall, finish 12 garden contracts, and keep the valley alive for the full 40-day year.

## How to play

- **Mouse** — click a seed in the pouch, then a bed to plant; click beds with the selected tool
- **1 / 2 / 3 / 4** — Trowel / Watering Can / Hoe / Basket
- **SPACE** — end the day (crops grow overnight; rain waters free)
- **S** — seed shop & market · **O** — orders board · **A** — crop almanac
- **P** — pause · **M** — mute · **R** — start a new year (after year-end)

## What is inside

- **12 crops**, each with its own grow time (2–8 days), yield, price and recognisable art at 4 growth stages: Mossbell, Sunpetal, Moonmelon, Ember Pepper, Frost Turnip, Glowcap Mushroom, Honey Bean, Cloudberry, Iron Pumpkin, Star Carrot, Dew Lettuce, Thunder Corn
- **16 beds, expandable to 24** — each tracks crop, growth, soil moisture (0–100, dries daily) and fertilizer; water and soil carry between days
- **4 seasons × 10 days = 40-day year** — in-season crops sell for DOUBLE; some crops refuse to grow out of season; a season calendar is always on screen
- **Economy**: coins, a seed shop, a market stall with daily drifting prices, seed + harvest inventories always visible
- **12 garden contracts** on the orders board (deliver N of a crop before its season ends) with coin + medal-point rewards
- **6 tool & bed upgrades**: Brass Can Mk II, Terrace Beds (+8), Mist Sprinkler, Compost Bin, Fertilizer Sack, Lucky Basket
- **7 medals + best-harvest records**, persisted in localStorage
- **Weather** (sunny / cloudy / rain — rain waters every bed +40 free), **weeds and pests** to clear with the hoe, **spoiled crops** that rot when overwatered (compost them into fertilizer)
- **Feel**: planting, watering and harvesting answer at once, water droplets, harvest sparkles, floating coin text, a clean day summary every evening, a season-change card, and a year-end score
- **Zero network**: all art is hand-drawn Canvas 2D, all sound is synthesized WebAudio, system fonts only

## Run it

Serve `game/` with any static server and open `game/index.html` in a desktop browser, for example:

```sh
cd game && python3 -m http.server 8080
```

## Layout

- `game/index.html` — the page
- `game/src/config.js` — all tuning: crops, seasons, orders, upgrades, medals, weather
- `game/src/input.js` — keyboard + mouse
- `game/src/audio.js` — synthesized sound effects and music
- `game/src/crops.js` — crop definitions + growth-stage art
- `game/src/garden.js` — beds, soil, water, growth logic
- `game/src/economy.js` — coins, shop, market, inventory
- `game/src/orders.js` — garden contracts
- `game/src/weather.js` — weather + pests/weeds icons
- `game/src/particles.js` — particles, floating texts, screen shake
- `game/src/render.js` — all drawing: valley, beds, overlays
- `game/src/hud.js` — top bar, season calendar, sidebar, seed pouch
- `game/src/storage.js` — medals and records (localStorage, try/catch)
- `game/src/shots.js` — deterministic `?shot=` staging for screenshots
- `game/src/main.js` — main loop and state machine
- `main.ts` — copies `game/` and `screenshots/` to the output directory and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

## License

MIT — see `LICENSE`.
