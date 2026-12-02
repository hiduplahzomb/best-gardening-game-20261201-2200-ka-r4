# Dew Valley: 21-Day Harvest Festival — 7 Crops, 5 Tools, 4 Seasons, Rain-Watered Gardens

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200/hiduplahzomb/best-gardening-game-20261201-2200-ka-r4/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200/hiduplahzomb/best-gardening-game-20261201-2200-ka-r4/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

An original 2D gardening game for the make.fun competition **Make the best gardening game**
($100, 1st place $20). You are Mira, keeper of the garden in **Dew Valley** — a misty
valley where seven magical crops grow through four seasons. Harvest as much as you can
before the **Harvest Festival** arrives on day 21, when sell prices double.

## How to play

- **Hoe** wild soil (tool 1), **plant** the selected seed (tool 2), **water** (tool 3),
  **harvest** ready crops (tool 4), spread **compost** to restore soil (tool 5).
- Click a plot to use the active tool, or press **1–5** to switch tools.
- Press **Space** or click **END DAY**: crops grow overnight when watered,
  water runs down, empty rested soil regains fertility.
- **Rain** (a chance every night) waters every plot for free.
- **Sell harvest** in the basket for coins, then buy new seeds at the Seed Shop.
- Seven crops with different grow times and prices: Lightning Radish (2 days, cheap),
  Dew Lettuce, Orange Carrot, Sweet Strawberry, Purple Eggplant, Fire Chili, up to
  Giant Pumpkin (7 days, priciest). Each season has a favorite crop that grows
  2x faster — and some crops won't grow in the wrong season.
- A 28-day season calendar is on screen, with the Harvest Festival countdown.

## Running it

Open it through a static server (the game needs no build and no network):

```sh
node serve.ts
# then open http://localhost:8080 in desktop Chrome
```

or any static server from the `game/` folder:

```sh
python3 -m http.server 8080 --directory game
```

## Staged screenshots

Add `?shot=1` to `?shot=4` to the address to see a staged garden state:
1 = cover (day 21, full garden ready to harvest),
2 = mid-spring (day 13, full garden at mixed growth stages, 6 plots ready to harvest),
3 = Festival sale moment (day 21, full frame — the basket is still full and the coin count still sits at 186, caught just before the sale, with the on-screen message showing the harvest is worth 908 coins once SELL ALL is pressed thanks to the x2 Festival bonus),
4 = summer harvest (day 55, 12 plots READY, rain-watered, full frame with top bar and side panel).

## Code structure

- `game/index.html` — game page (1280x720 canvas)
- `game/src/crops.js` — crop and season definitions
- `game/src/state.js` — garden state and day-turn rules
- `game/src/render.js` — 2D canvas drawing (crops, beds, interface)
- `game/src/input.js` — mouse and keyboard input
- `game/src/sound.js` — synthesized WebAudio sounds (no sound files)
- `game/src/shots.js` — staged states for screenshots
- `game/src/main.js` — main module that starts the game
- `main.ts` — submission program (copies `game/` + `screenshots/`, writes `dossier.json`)
- `serve.ts` — small static server for local testing

All art is drawn with 2D canvas and all sounds are synthesized with WebAudio —
no images, sounds, fonts, or libraries from the internet. License: MIT.
