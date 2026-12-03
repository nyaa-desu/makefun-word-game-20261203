# LADDERLIGHT: climb Bramblewick Lighthouse one letter at a time — 7 floors, 41 rungs, 911 words, hints, streaks, daily puzzle

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/nyaa-desu/makefun-word-game-20261203/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/nyaa-desu/makefun-word-game-20261203/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Old Bram the lighthouse keeper must relight the lamp before dawn. Climb all
7 floors of Bramblewick Lighthouse by changing **exactly one letter per rung**
to turn the start word into the target word — COLD → CORD → WORD → WORM →
WARM. A wrong rung burns lamp oil; hints from Pip the cat cost oil too. Chain
good rungs for bonus points, keep your streak alive, and light the lantern
room on floor 7 (SHIP → PORT) before the oil runs dry.

## The twist

Every rung is a word, and every floor is a ladder with a shortest path hidden
in a 911-word list. There is no single right answer — any valid one-letter
change climbs. The puzzle is finding the path that spends the least oil.

## How to play

- **Type** letters, **ENTER** to climb a rung, **BACKSPACE** to fix it.
- **H** — Pip hints the next letter of the shortest path (−12 oil).
- Wrong rung −8 oil. Good rung +2 oil. Floor lit +10 oil and a time bonus.
- Mouse works too: click the on-screen keyboard and the buttons.
- **D** on the title screen switches to the **daily puzzle** — one ladder a
  day, the same for everyone.
- **R** on the end screen climbs again.

## Play it

Serve `game/` with any static server and open `index.html` — no install, no
network. Locally: `node serve.ts`, then open http://localhost:8080.

Staged screenshots: `?shot=start|play|climax|end` (with `&seed=1`).

## Files

- `game/` — the game: `index.html` plus `src/` (one job per file: `config`,
  `words`, `ladder`, `input`, `render`, `audio`, `shots`, `main`).
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `/output/dossier.json` (Node 22, stdlib only).
- `screenshots/` — 4 real renders: climax cover, title, mid-game, end screen.
- `vendor/makefun-game.ts` — the dossier library, unchanged from the kit.
- `serve.ts` — a tiny local static server for development.
