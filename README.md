# The Night Mail Twins

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/hioraeriska/nightmail-twins-spot16/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/hioraeriska/nightmail-twins-spot16/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

A spot-the-difference mystery in a midnight sorting office. Every sack
has a twin: as sealed, and after one of eight sorters re-sealed it in
the dark. Stamp the twelve slips in every sack, read the evidence
ledger, and name the sorter whose signature the slips carry.

- **72 sacks** — eight halls (parcel hall, letter gallery, telegram
  room, stamp vault, customs shed, airmail loft, register office,
  dead-letter cellar) across nine nights.
- **864 slips** in twelve kinds: recoloured, taken away, shrunk, one
  extra, turned round, shifted, count off by one, relabelled, swapped,
  mirrored, postmark missing, seal broken.
- **8 sorters**, each with a signature pair of slip kinds and their own
  words in the ledger; pips fill as you stamp, a correct accusation
  pays +400.
- **Brass loupe** (2.4×), hint reticle, streak scoring, false-stamp
  penalty, and a train countdown.
- Mouse: click either twin. Keyboard: arrows move the reticle, Enter
  stamps, H hint, L loupe, N next sack, 1–8 accuse.

Static files, no network: open `game/index.html` in desktop Chrome.
`main.ts` (Node 22) copies `game/` and `screenshots/` to
`MAKEFUN_OUTPUT_DIR` (default `/output`) and writes `dossier.json` via
the kit's `vendor/makefun-game.ts`.
