# Brain Clash archive

One JSON file per day the game was live, plus Dec 15 as `draft-pending` (PR #224, not live yet). Data only: nothing here is loaded by the game.

- `days/YYYY-MM-DD.json` — the fully resolved day. EN and ES content for each of the 5 categories as the game resolved it (questions, answers, accept lists, hints, explanations, pins with coordinates, Time Warp events with years), the format or clue style of each slot, the pool list and index it came from, and `source`.
- `index.json` — every day with a one-line summary per category.

## Fields

- `status`: `live` or `draft-pending`.
- `source` (day): `pinned` if `DAY_OVERRIDES` pins World Rush / Time Warp / Spotlight for that date, otherwise `rotation` (the old rotation: Oct 23 – Nov 11 and Nov 13). Each category also has its own `source`, `via` (`DAY_OVERRIDES`, `frozen-schedule`, `fresh-queue`) and `poolList`/`poolIndex`. A category on a pinned day can still be `rotation` (Word Nerd on Dec 12–14: deliberately unpinned because the rotation already scheduled the approved set).
- `categories.spotlight.questions[]`: `style` is one of reveal-ladder, career-path, either-or-pair, order, team-path-order, match, multiple-choice, typed-answer, bracket, guess.
- `categories.thinkFast`: `format` is `part1+part2` (riddle / sequence / guesstimate + a game), `game-only`, or `pool-brain-benders` (old). Part 2 `plan` holds the game settings from the code (Memory Match, Reaction Tap and Path Recall boards are generated from the day key, so they are reproducible and not stored).
- `confidence` and `notes`: see below.

## Reconstruction confidence

Each day was resolved by loading the game's own scripts (`content.js`, `content.es.js`, `app.js`, ...) in a sandbox and calling its day resolver (`tools/archive-build.js`). For Oct 27 – Dec 14 the pool indexes were also re-resolved with the code as it stood at the end of each day (ET) and all matched. Oct 23–26 pre-date the first commit, so they are `confidence: "medium"`. Six days had Spotlight text edited in place after they aired; the archive holds the latest text.

## Regenerate

```
node tools/archive-build.js --to 2026-12-14        # live days from main
node tools/archive-build.js --root <checkout of dec15-day> --from 2026-12-15 --to 2026-12-15 --status draft-pending --no-index
node tools/archive-build.js --index-only
node tools/archive-docs.js                          # refresh the recent-run table and used lists in docs/current-format.md
node tools/archive.test.js
```

When PR #224 merges, rebuild Dec 15 with `--status live` and add Dec 16 onward the same way.
